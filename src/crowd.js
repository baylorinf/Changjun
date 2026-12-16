import * as T from 'three';
import {randomStream,contactShadow} from './kit.js';
import {createPerson} from './people.js';
import {createCar} from './vehicles.js';
import {floorAt,incline} from './terrain.js';
import {point,dist,angleTo,wrap,clamp,approach,front} from './physics.js';

const talk=[
 ['去院士路走一圈？','沿树荫走到头，左转就能看见操场。'],
 ['你看过澄池的鱼没？','老校门后面。别急着过桥，先去木平台上看看。'],
 ['要跑一圈吗？','蓝色跑道是三百米的。最后一个弯道要留点力气！'],
 ['食堂见！','我吃粉，码子和酸豆角都多加一点。'],
 ['郡园电台今天要播什么？','找齐放学后的声音，给今晚的节目做个开头吧。'],
 ['下课还来一局？','乒乓球拍我带了，去地下球室打五分。'],
 ['今天的晚霞真好看。','我想在老校门前再拍一张。'],
 ['还记得第一天来报到吗？','我拖着箱子上这个坡，到了校门口都没力气说话了。'],
 ['车铃借我听一下。','像小时候旧单车上的那个。'],
 ['卷子在讲台上。','最后一道题我有思路了，等你回来对答案。'],
 ['好香啊！','这一锅糖油坨坨才起锅，里面还烫着。'],
 ['图书馆还开着。','四楼可以借书，也能自习。翻书声音小点哦。']
];
const pairs=[
  [-2.38,26.71,-2.99,27.35], [2.89,43.32,2.61,44.33],
  [-2.73,53.23,-3.13,54.09],[3.13,26.1,3.41,27.04],
  [-2.92,-10.35,-3.66,-9.62],[1.03,-35.6,1.96,-35.22],
  [-3.38,-74.57,-2.83,-75.44],[-2.89,-98.63,-3.51,-99.44],
  [-16.21,-20.27,-15.92,-19.3],[-20.18,-31.6,-20.71,-32.47],
  [-38,-43.42,-39,-43.76],[-11.63,-99.4,-11.48,-98.47],
  [-26,-109,-25.3,-108.3],[-33.5,-90,-33.25,-91],
  [-52.06,-143.5,-51,-143],[-64.9,-159.14,-65.45,-158.25],
  [-90,-165,-89.18,-165.44],[-53.14,-192.82,-52.14,-192.17],
  [-43.35,-224.12,-43.55,-225.1],[4.72,-153.56,5.69,-153.28],
  [-14.38,-168.93,-13.32,-168.23],[-2.36,-185,-1.3,-185.3],
  [-11.28,-217.44,-10.28,-218.16],[-27.6,11.5,-27.95,12.46],
  [23,13.4,24,13.5],[13,79,13.47,80.04]
];
const walkers=[
  [-1.76,70,-1.76,4,3], [1.55,4,1.55,68,3],
  [-.99,-3,-.99,-111,4],[1.32,-112,1.32,-5,4],
  [-2.58,-16,-2.58,-109,4],[.19,-6,.19,-88,3],
  [-44.88,-121,-44.88,-251,4],[-45.97,-249,-45.97,-128,3],
  [-19.15,-20,1.74,-20,1],[-43,-118,2.55,-118,3],
  [-68,-163,-48,-163,1],[-44,-199,-89,-199,2],
  [-3,18,-3,69,2],[-3,9,-89,9,3],[7.34,13.9,86.58,13.9,3]
];

function routeAt(route,s){
  let i=0;
  while(i<route.nodes.length-2&&route.dists[i+1]<s)i++;
  const a=route.nodes[i],b=route.nodes[i+1],v=clamp((s-route.dists[i])/(route.dists[i+1]-route.dists[i]+.00001),0,1);
  return {x:a.x+(b.x-a.x)*v,z:a.z+(b.z-a.z)*v};
}
function prepare(nodes){
  const dists=[0];
  for(let i=1;i<nodes.length;i++)dists.push(dists[i-1]+dist(nodes[i-1],nodes[i]));
  return {nodes,dists,len:dists.at(-1)};
}

export function makeCrowd(scene,space,nav){
  const rand=randomStream(1912),people=[],root=new T.Group();
  const cars=[];
  scene.add(root);root.name='放学的人群';
  function add(pos,yaw=0,route=null,s=0,runner=false) {
    if(!pos)return;
    const i=people.length,height=.88+rand()*.16;
    const p={x:pos.x,z:pos.z,yaw,route,s,runner,
      v:route?runner?3.12+rand():1.15+rand()*.36:0,
      phase:rand()*6.28,model:null,h:height,i,bias:rand(),prev:-99,
      outfit:runner?1:(i*13+Math.floor(rand()*6))%3,variant:i%8,
      say:talk[(i*7+3)%talk.length],wave:0};
    people.push(p);
  }
  for(const [x,z,a,b] of pairs){
    const u=space.freeNear(x,z,.364,0,2.3),v=space.freeNear(a,b,.36,0,1.7);
    if(!u||!v||dist(u,v)<.67||dist(u,v)>2.19)continue;
    add(u,angleTo(v.x-u.x,v.z-u.z));add(v,angleTo(u.x-v.x,u.z-v.z));
  }
  for(const [x,z,a,b,n] of walkers){
    let u=space.freeNear(x,z,.52,0,2.45),v=space.freeNear(a,b,.49,0,2.45);
    if(!u||!v)continue;
    let path=nav.path(u,v);if(!path.length)continue;
    const route=prepare(path);
    if(route.len>dist(u,v)*1.6)continue;
    for(let j=0;j<n;j++){
      const s=(j+.37+rand()*.23)/n*route.len,pos=routeAt(route,s),to=routeAt(route,s+.36);
      add(pos,angleTo(to.x-pos.x,to.z-pos.z),route,s);
    }
  }
  for(let j=0;j<6;j++){
    const r=23.4+j%3*1.51,nodes=[];
    for(let i=0;i<=32;i++)nodes.push(point(-3-r*Math.cos(i*Math.PI/32),-231-r*Math.sin(i*Math.PI/32)));
    for(let i=0;i<=32;i++)nodes.push(point(-3+r*Math.cos(i*Math.PI/32),-163+r*Math.sin(i*Math.PI/32)));
    nodes.push(nodes[0]);const path=prepare(nodes);path.loop=true;
    const s=path.len*(j+rand()*.5)/6;
    add(routeAt(path,s),0,path,s,true);
  }
  const pool=[];
  function borrow(p){
    let slot=pool.find(s=>!s.owner&&s.variant===p.variant&&s.outfit===p.outfit);
    if(!slot)slot=pool.find(s=>!s.owner&&s.variant===p.variant);
    if(!slot){
      const model=createPerson({variant:p.variant,outfit:p.outfit,distance:Infinity});
      model.root.add(contactShadow(1.13,.92));
      root.add(model.root);
      slot={model,variant:p.variant,outfit:p.outfit};pool.push(slot);
    }
    if(slot.outfit!==p.outfit){slot.model.setOutfit(p.outfit);slot.outfit=p.outfit}
    slot.owner=p;p.slot=slot;p.model=slot.model;
    p.model.root.scale.setScalar(p.h);p.prev=-99;
  }

  // Rounded corners on the city loop. The pedestrian alley and school stay free of traffic.
  const route=[];
  const corners=[[-102,82],[-102,10],[-153,10],[-153,-280],[102,-280],[102,82]];
  const offset=(a,b,t)=>new T.Vector2(b[0]-a[0],b[1]-a[1]).normalize().multiplyScalar(t).add(new T.Vector2(...a));
  for(let i=0;i<corners.length;i++){
    const cur=corners[i],prev=corners[(i+corners.length-1)%corners.length],next=corners[(i+1)%corners.length];
    const a=offset(cur,prev,6),b=offset(cur,next,6),q=new T.QuadraticBezierCurve(a,new T.Vector2(...cur),b);
    q.getPoints(11).forEach(v=>route.push(point(v.x,v.y)));
  }
  route.push(route[0]);
  const drive=prepare(route),carSlots=[];
  const colors=['#97aebd','#c9ced5','#3b9e98','#497095','#9a5353','#516370','#d0b338'];
  for(let i=0;i<18;i++)cars.push({s:(i+.5)*drive.len/18,v:i%2?8.8:-9.8,i,slot:null,x:0,z:0});
  function traffic(t,dt,p,night){
    for(let a of cars){
      a.s=(a.s+a.v*dt+drive.len)%drive.len;
      let b=routeAt(drive,a.s),f=routeAt(drive,(a.s+Math.sign(a.v)*.65+drive.len)%drive.len);
      let yaw=angleTo(f.x-b.x,f.z-b.z);
      a.x=b.x+Math.cos(yaw)*2.32;a.z=b.z+Math.sin(yaw)*2.32;
      const d=dist(p,a);
      if(d>105){
        if(a.slot){a.slot.model.root.visible=false;a.slot.owner=null;a.slot=null}
        continue;
      }
      if(!a.slot){
        let slot=carSlots.find(s=>!s.owner);
        if(!slot){
          if(carSlots.length>=6)continue;
          slot={model:createCar({variant:carSlots.length%3===2?2:1,color:colors[carSlots.length%colors.length]})};
          root.add(slot.model.root);carSlots.push(slot);
        }
        slot.owner=a;a.slot=slot;
      }
      if(d<7&&d>2){
        const h=front(yaw);
        if((p.x-a.x)*h.x+(p.z-a.z)*h.z>0)a.s=(a.s-a.v*dt+drive.len)%drive.len;
      }
      const m=a.slot.model,obj=m.root;
      obj.visible=d>1.39;
      obj.position.set(a.x,floorAt(a.x,a.z)+.041,a.z);
      obj.rotation.set(incline(a.x,a.z,yaw,3.2),-yaw,0,'YXZ');
      m.pose({time:t,dt,speed:Math.abs(a.v),night,brake:d<7,steer:0});
    }
  }

  function tick(t,dt,p,night,quality=1){
    let nearest,nearD=2.2;
    const far=quality===0?41:quality===1?58:76;
    for(const a of people){
      const d=dist(p,a);
      const route=a.route,v=p.mode==='foot'?.62:1.83;
      const wantStop=(d<v+.96&&!a.runner)||a.wave>0;
      const speed=wantStop?0:a.v;
      if(route&&speed>0){
        a.s=(a.s+speed*dt)%(route.len*(route.loop?1:2));
        const progress=q=>route.loop?q%route.len:(q>route.len?Math.max(0,2*route.len-q):q);
        let target=routeAt(route,progress(a.s)),ahead=routeAt(route,progress(a.s+.42));
        a.x=target.x;a.z=target.z;
        a.yaw+=wrap(angleTo(ahead.x-a.x,ahead.z-a.z)-a.yaw)*(1-Math.exp(-10*dt));
        a.phase+=dt*6.283*speed/(a.runner?2.64:1.55);
      }
      if(d>far+8&&a.slot){a.model.root.visible=false;a.slot.owner=null;a.slot=a.model=null}
      if(d>far){if(a.model)a.model.root.visible=false;continue}
      if(d<nearD&&p.mode==='foot'&&!a.runner){nearD=d;nearest=a}
      if(!a.model)borrow(a);
      const obj=a.model.root;
      if(d<v&&d>.012){
        const push=(v-d)/d;
        a.x+=(a.x-p.x)*push;a.z+=(a.z-p.z)*push;
        space.resolve(a,.285);
      }
      const looking=a.wave>0||wantStop&&a.bias>.42;
      const yaw=looking?angleTo(p.x-a.x,p.z-a.z):a.yaw;
      a.turn=a.turn===undefined?yaw:a.turn+wrap(yaw-a.turn)*(1-Math.exp(-7*dt));
      a.wave=Math.max(0,a.wave-dt);
      obj.visible=d>1.77||p.mode==='foot'||d>v*.86;
      obj.position.set(a.x,floorAt(a.x,a.z)+.034,a.z);
      obj.rotation.y=-a.turn;
      if(t-a.prev>(d>38?.147:d>22?.082:d>12?.032:0)||t<a.prev){
        a.prev=t;
        a.model.pose({distance:d,time:t+a.bias*8,dt:dt||.016,speed,phase:a.phase,wave:a.wave>.1?1:looking?.32:0,turn:Math.sin(t*.85+a.i)*.094});
      }
    }
    traffic(t,dt,p,night);
    return nearest;
  }
  return {root,people,tick,cars,pool};
}
