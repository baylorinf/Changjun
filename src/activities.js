import * as T from 'three';
import {contactShadow,canvas,textureFor} from './kit.js';
import {clamp,dist,approach,axis} from './physics.js';
import {getBallPosition} from './people.js';
import {floorAt,heightAt} from './terrain.js';

function basketball(){
  const tex=textureFor(canvas(512,256,(c,w,h)=>{
    c.fillStyle='#e17b3d';c.fillRect(0,0,w,h);
    c.fillStyle='rgba(76,28,8,.24)';
    for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=3){
      c.beginPath();c.arc(i+(j%2)*1.5,j,1,0,Math.PI*2);c.fill();
    }
    c.strokeStyle='#3f2a23';c.lineWidth=4;
    for(const s of [-1,1]){
      c.beginPath();for(let x=0;x<=w;x++)c.lineTo(x,h*.5+s*(Math.cos(x/w*Math.PI*4)*42+66));c.stroke();
    }
    c.fillStyle='#302520';c.fillRect(0,126,512,4);
    for(let x of [0,128,256,384,512])c.fillRect(x-2,0,4,h);
  }));
  const ball=new T.Mesh(new T.SphereGeometry(.121,28,18),new T.MeshStandardMaterial({map:tex,roughness:.88}));
  ball.castShadow=true;ball.receiveShadow=true;
  return ball;
}

export function createHoops(spot,g){
  const scene=g.scene,p=g.p;
  const ball=basketball(),shadow=contactShadow(.48,.41,.72);
  const [x,y,z]=spot.basket,origin=[spot.x,spot.z];
  const y0=g.floor(...origin)+.037;
  scene.add(ball,shadow);
  let elapsed=0,phase=0,aim=0,good=false,start=null,end=null,value=-1,shot=0,done=false;
  const cycles=g.room?1.15:1.08;
  const point=new T.Vector3();
  function set(b){
    ball.position.copy(b);
    shadow.position.set(b.x,y0+.047,b.z);shadow.scale.setScalar(clamp((b.y-y0)*.28+.57,.5,1.5));
  }
  function update(dt,fire){
    elapsed+=dt;
    if(phase===0){
      aim=.5-.5*Math.cos(elapsed*Math.PI*cycles);
      if(fire&&elapsed>.14){
        phase=1;elapsed=0;value=aim;good=Math.abs(value-.61)<=.13;
      }
    }
    shot=phase===0?0:clamp(elapsed/1.23,0,1.32);
    const b=getBallPosition(Math.min(.72,shot));
    const hand=axis(spot.yaw||0,b.x,-b.z);
    point.set(spot.x+hand.x,y0+b.y,spot.z+hand.z);
    if(shot<=.72){
      set(point);return;
    }
    let t=elapsed-.72*1.23;
    if(!start){
      const shift=axis(spot.yaw||0,good?0:(value>.61?.47:-.42),good?0:-.25);
      start=point.clone();end=new T.Vector3(x+shift.x,y,z+shift.z);
      g.audio.fx('jump');
    }
    const T0=.938;
    if(t<=T0){
      const f=t/T0;
      point.lerpVectors(start,end,f);point.y+=4*1.562*f*(1-f);ball.rotation.x=-t*10.4;
    }else{
      if(phase===1){
        phase=2;g.audio.fx(good?'score':'miss');
        if(good)g.status.successes++;else g.status.misses++;
      }
      const u=t-T0;
      const v=good?-5.621:1.39,offset=good?.03:(value>.61?.47:-.47),rise=good?0:.088;
      const delta=end.y-y0-.121+rise;
      const fall=(v+Math.sqrt(v*v+2*14.5*delta))/14.5;
      let height=delta+v*u-7.25*u*u;
      if(u>=fall){
        if(phase===2){g.audio.fx('ball');phase=3}
        height=Math.max(0,(u-fall)*(4.51-7.25*(u-fall)));
      }
      const roll=axis(spot.yaw||0,offset*u,-(good?.11:1.55)*u);
      point.set(end.x+roll.x,y0+.121+height,end.z+roll.z);
      if(u>1.475)done=true;
    }
    ball.rotation.z=t*3.06;set(point);
  }
  update(0,false);
  return {update,get hud(){return {aim:value<0?aim:value,fired:phase>0,result:phase>1,good,shot,done}},
    dispose(){
      ball.removeFromParent();ball.material.map.dispose();ball.material.dispose();ball.geometry.dispose();
      shadow.removeFromParent();shadow.geometry.dispose();shadow.material.dispose();
    }
  };
}

export function makeExtras(scene,places){
  // The cassette on the teacher's desk serves as a diegetic quest item.
  const cassette=new T.Group();
  const body=new T.Mesh(new T.BoxGeometry(.25,.046,.162),new T.MeshStandardMaterial({color:'#16232b'}));
  cassette.add(body);
  const top=textureFor(canvas(512,320,(c,w,h)=>{
    c.fillStyle='#fdf1d4';c.fillRect(0,0,w,h);c.fillStyle='#da4933';c.fillRect(0,h*.69,w,h*.17);
    c.fillStyle='#263847';c.textAlign='center';c.font='bold 51px "Microsoft YaHei"';c.fillText('郡园电台  19:04',256,66);
    for(const x of [132,380]){
      c.beginPath();c.arc(x,161,61,0,Math.PI*2);c.fill();
      c.strokeStyle='#d3cdb7';c.lineWidth=13;c.beginPath();c.arc(x,161,30,0,Math.PI*2);c.stroke();
    }
  }));
  const cover=new T.Mesh(new T.PlaneGeometry(.229,.146),new T.MeshBasicMaterial({map:top}));
  cover.rotation.x=-Math.PI/2;cover.position.y=.024;cassette.add(cover);
  cassette.rotation.y=-1.343;
  const art=textureFor(canvas(384,256,(c,w,h)=>{
    c.fillStyle='#fff5e1';c.fillRect(0,0,w,h);
    const grd=c.createLinearGradient(0,0,0,220);grd.addColorStop(0,'#2f7485');grd.addColorStop(1,'#ffbd67');
    c.fillStyle=grd;c.fillRect(14,14,356,172);c.fillStyle='#ffdd91';c.beginPath();c.arc(277,98,59,0,Math.PI*2);c.fill();
    c.fillStyle='#114c4f';c.fillRect(29,88,313,31);c.fillRect(47,95,49,91);c.fillRect(272,95,49,91);
    c.fillStyle='#fff4c0';c.font='bold 22px "KaiTi"';c.textAlign='center';c.fillText('長 郡 中 學',183,112);
    c.fillStyle='#253444';c.font='italic 900 29px Arial';c.fillText('C H A N G J U N   /   1 9 0 4',190,233);
  }));
  const m=new T.MeshBasicMaterial({map:art,side:T.DoubleSide});
  const proto=new T.Mesh(new T.PlaneGeometry(.543,.362),m);
  const cards=places.cards.map(o=>{
    const mesh=proto.clone();scene.add(mesh);
    mesh.position.set(o.x,floorAt(o.x,o.z)+.86,o.z);
    return mesh;
  });
  return (t,status,player,room,show=true,recording=true)=>{
    const rec=!room?places.objectives[1]:null;
    if(rec&&status.chapter===1&&recording){
      if(cassette.parent!==scene)scene.add(cassette);
      const [x,y,z]=rec.prop;cassette.position.set(x,y+.028,z);cassette.rotation.y=rec.yaw+.176;
    }else cassette.removeFromParent();
    cards.forEach((mesh,i)=>{
      mesh.visible=show&&!room&&!status.cards.includes(i)&&dist(places.cards[i],player)<26;
      if(mesh.visible){
        mesh.rotation.set(.1,t*1.6+i,.095);
        mesh.position.y=floorAt(...[mesh.position.x,mesh.position.z])+.87+Math.sin(t*2+i)*.103;
      }
    });
  };
}

export function makeBeacon(){
  const root=new T.Group();
  const base=new T.MeshBasicMaterial({color:'#ffbc31',transparent:true,opacity:.87,depthWrite:false,side:T.DoubleSide});
  const pad=new T.Mesh(new T.RingGeometry(.902,1,64),base);pad.rotation.x=-Math.PI/2;pad.position.y=.11;root.add(pad);
  const aura=textureFor(canvas(16,96,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(0,0,w,h);
  }));
  const haze=new T.MeshBasicMaterial({map:aura,color:'#ffcb4a',transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
  const air=new T.Mesh(new T.CylinderGeometry(.98,.98,1,42,1,true),haze);
  root.add(air);
  const arrow=new T.Group();root.add(arrow);
  const black=new T.MeshBasicMaterial({color:'#3d3026'}),gold=new T.MeshBasicMaterial({color:'#ffce47'});
  for(let i of [-1,1])for(const shade of [0,1]){
    const bar=new T.Mesh(new T.BoxGeometry(.364+.04*shade,.108+.033*shade,.133),shade?black:gold);
    bar.rotation.z=i*.586;
    bar.position.set(i*.132,-.022*shade,-.03*shade);
    arrow.add(bar);
  }
  return {root,update(scene,spot,t,hero,ground,yaw){
    if(!spot){root.visible=false;return}
    if(root.parent!==scene)scene.add(root);
    root.visible=true;
    root.position.set(spot.x,ground,spot.z);
    const race=spot.icon==='flag',size=race?clamp((spot.r||4)*.43,1.66,3.8):.838;
    const d=dist(spot,hero);
    pad.scale.setScalar(size);air.scale.set(size,race?2.63:.71,size);
    air.position.y=air.scale.y/2;
    arrow.position.y=(race?3.27:2.41)+Math.sin(t*2.24)*.091;arrow.rotation.y=-yaw;
    arrow.scale.setScalar(clamp(.77+d*.055,.8,3.2));
    const active=d<1.69;
    arrow.visible=!active;
    base.opacity=active?.36:.77;
    haze.opacity=active?.18:race?.74:.38;
  }};
}
