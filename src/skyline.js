import * as T from 'three';
import {canvas, randomStream, textureFor} from './kit.js';

// Backdrop only. A pair of 1K atlases keeps all the window detail, including the
// evening lights, out of the geometry. Both are drawn locally, once at startup.
function cityMaterial(night, random) {
  const day=canvas(1024,1024),glow=canvas(1024,1024);
  const c=day.getContext('2d'),l=glow.getContext('2d');
  c.fillStyle='#ffffff';c.fillRect(0,0,1024,1024);
  l.fillStyle='#000000';l.fillRect(0,0,1024,1024);
  function facade(x,y,w,h,cols,rows,style) {
    const landmark=style==='ifs',glass=style==='glass'||landmark;
    // Leave padding between atlas regions so the skyline stays clean under mipmapping.
    for(const ctx of [c,l]) {
      ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    }
    const dx=w/cols,dy=h/rows;
    const bg=c.createLinearGradient(0,0,.18*w,h);
    if(landmark) {
      bg.addColorStop(0,'#3d92c4');bg.addColorStop(.18,'#28628b');
      bg.addColorStop(.34,'#a7dbe0');bg.addColorStop(.45,'#658ea5');
      bg.addColorStop(.69,'#1e5380');bg.addColorStop(1,'#233954');
    } else {
      bg.addColorStop(0,glass?'#85bbcc':'#f1eee7');
      bg.addColorStop(.44,glass?'#84a4b2':'#c4c4c0');
      bg.addColorStop(1,glass?'#455a75':'#817f8c');
    }
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    const width=dx*(glass ? .88 : style==='flat' ? .63 : .69);
    const height=dy*(glass ? .85 : style==='flat' ? .51 : .64);
    for(let j=0;j<rows;j++){
      const rowY=j*dy+dy*.08,lig=random();
      for(let i=0;i<cols;i++) {
        const u=i*dx+dx*.08,v=rowY;
        if(!glass&&style==='tile'&&i%4===3)continue;
        if(glass) {
          c.fillStyle=random()>.64?'rgba(253,243,209,.13)':'rgba(27,55,86,.17)';
        } else {
          c.fillStyle=['#51768a','#627781','#8599a7','#638599','#9d9c97'][Math.floor(random()*5)];
        }
        c.fillRect(u,v,width,height);
        if(!glass) {
          c.fillStyle='#37486470';c.fillRect(u,v,width,height*.18);
          c.fillStyle='#f9e8cf93';c.fillRect(u+width*.51,v,.8,height);
          // Slatted shade and an air-conditioning unit under selected windows.
          if(style==='tile'&&(i+j*3)%5===1){
            c.fillStyle='#d4c8bb';c.fillRect(u+width*.27,v+height*.79,width*.77,height*.41);
            c.fillStyle='#555360';c.fillRect(u+width*.42,v+height*.85,width*.27,height*.27);
          }
        }
        if(random()<(glass ? .095 : .22)+lig*(glass ? .25 : .07)) {
          l.fillStyle=random()<.73?'#ffc17d':'#adf1ff';
          l.globalAlpha=.19+random()*.58;
          l.fillRect(u,v,width,height*.82);
        }
      }
      c.fillStyle=glass?'rgba(16,50,75,.43)':'rgba(38,31,59,.29)';
      c.fillRect(0,rowY+height,w,dy*(glass ? .12 : .055));
      if(!glass){
        c.fillStyle='rgba(239,239,240,.68)';
        c.fillRect(0,rowY+height+dy*.055,w,dy*.075);
      }
    }
    // Blade fins break up reflections along the two IFS shafts.
    for(let i=0;i<=cols;i++){
      const strong=i%4===0;
      c.fillStyle=glass?'rgba(39,67,82,.47)':'rgba(105,97,89,.15)';
      c.fillRect(dx*i,0,strong?1.8:.7,h);
      c.fillStyle=glass?'rgba(216,245,253,.78)':'rgba(247,244,228,.4)';
      c.fillRect(dx*i+1,0,strong?1.6:.35,h);
      if(landmark&&strong) {
        l.globalAlpha=.56;l.fillStyle='#75d2ff';l.fillRect(dx*i,0,2,h);
      }
    }
    if(landmark){
      for(const a of [.221,.779]){
        c.fillStyle='#1d4366';c.fillRect(w*a,0,4.7,h);
        c.fillStyle='#cce9fb';c.fillRect(w*a+4.7,0,1.9,h);
        l.globalAlpha=.82;l.fillStyle='#95eaff';l.fillRect(w*a,0,2.7,h);
      }
      const sheen=c.createLinearGradient(0,0,w,0);
      sheen.addColorStop(0,'rgba(255,248,202,.43)');
      sheen.addColorStop(.09,'rgba(255,244,200,.02)');
      sheen.addColorStop(.48,'rgba(40,80,105,.03)');
      sheen.addColorStop(.5,'rgba(6,39,85,.47)');
      sheen.addColorStop(.73,'rgba(45,88,143,.23)');
      sheen.addColorStop(1,'rgba(196,240,255,.22)');
      c.fillStyle=sheen;c.fillRect(0,0,w,h);
      for(const a of rows>80?[.297,.453,.585,.737,.866]:[.536,.9]){
        c.fillStyle='rgba(9,44,65,.62)';c.fillRect(0,(1-a)*h,w,1.26*dy);
        c.fillStyle='#aacdd2';c.fillRect(0,(1-a)*h,w,1.1);
        l.globalAlpha=.63;l.fillStyle='#e4dbac';l.fillRect(0,(1-a)*h,w,2.1);
      }
    }
    c.restore();l.restore();
    return [(x+3)/1024,1-(y+h-3)/1024,(w-6)/1024,(h-6)/1024];
  }
  const high=facade(0,0,256,1024,24,95,'ifs');
  const low=facade(256,0,224,768,20,63,'ifs');
  const tiles=[];
  for(let i=0;i<8;i++){
    tiles.push(facade(512+(i%4)*128,i<4?0:512,128,512,
      [9,8,10,7][i%4],i<4?19:29,['flat','tile','glass','glass'][i%4]));
  }
  const solid=[.33,.10,0,0],light=[];
  for(const [i,col] of ['#f5c592','#6ccfff','#ff644c','#e6fbff'].entries()){
    l.fillStyle=col;l.fillRect(256+56*i,789,56,72);
    light.push([(284+i*56)/1024,1-825/1024,0,0]);
  }
  const mat=new T.MeshBasicMaterial({map:textureFor(day),vertexColors:true,toneMapped:false});
  const lit=textureFor(glow);
  mat.name='长沙 · 幕墙与灯火';
  mat.onBeforeCompile=s=>{
    s.uniforms.uNight=night;s.uniforms.uWindows={value:lit};
    s.fragmentShader='uniform float uNight;\nuniform sampler2D uWindows;\n'+s.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n'+
      'vec3 nightColor = diffuseColor.rgb * vec3(.033,.052,.116) + texture2D(uWindows,vMapUv).rgb;\n'+
      'diffuseColor.rgb = mix(diffuseColor.rgb,nightColor,uNight);'
    );
  };
  mat.addEventListener('dispose',()=>{lit.dispose();mat.map.dispose()});
  return {mat,high,low,tiles,light,solid};
}

function makeBatch(art) {
  const pos=[],colors=[],uv=[],index=[];
  const color=new T.Color();
  function quad(a,b,c,d,tint,region=art.solid,shade=1) {
    const i=pos.length/3;
    pos.push(...a,...b,...c,...d);
    const {r,g,b:blue}=color.set(tint);
    colors.push(r*shade,g*shade,blue*shade,r*shade,g*shade,blue*shade,r,g,blue,r,g,blue);
    const [x,y,w,h]=region;
    uv.push(x,y,x+w,y,x+w,y+h,x,y+h);
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  function box(x,y,z,w,h,d,tint,region=art.solid,yaw=0,roof='#b6babc',shade=.76) {
    const ca=Math.cos(yaw),sa=Math.sin(yaw);
    const pt=(u,v,t)=>[x+(u*w*ca+t*d*sa)*.5,v,z+(t*d*ca-u*w*sa)*.5];
    const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
    const floor=corners.map(([u,t])=>pt(u,y,t)),top=corners.map(([u,t])=>pt(u,y+h,t));
    const faceTints=[1,.59,.65,.84];
    for(let i=0;i<4;i++){
      let j=(i+1)%4;
      quad(floor[i],floor[j],top[j],top[i],color.set(tint).multiplyScalar(faceTints[i]),region,shade);
    }
    quad(...top,roof);
  }
  function finish(name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(index);g.computeBoundingSphere();
    const mesh=new T.Mesh(g,art.mat);
    mesh.name=name;mesh.matrixAutoUpdate=false;
    return mesh;
  }
  return {quad,box,finish};
}

function financialSquare(batch,art) {
  const {box}=batch;
  // The primary tower is west of, and nearer than, its companion when viewed
  // from the track. Preserve the 452:315 ratio, with three receding crown tiers.
  // https://www.skyscrapercenter.com/building/id/13144
  // https://www.icswb.com/h/153/20240717/880514.html
  const yaw=.16,ca=Math.cos(yaw),sa=Math.sin(yaw);
  function tower(x,z,h,width,depth,skin,tiers) {
    const point=(u,y,v)=>[x+ca*u+sa*v,y,z+ca*v-sa*u];
    let base=0;
    for(const [to,u,v,s] of tiers){
      const w=width*s,d=depth*s;
      const [px,,pz]=point(u,base,v);
      const uv=[skin[0],skin[1]+base/h*skin[3],skin[2],skin[3]*(to-base/h)];
      const y=to*h;
      box(px,base,pz,w,y-base,d,'#f0fbff',uv,yaw,'#566d82',.99);
      for(const side of [-1,1]){
        for (const t of [-1,1]) {
          const [ax,,az]=point(u+side*(.5*w-.135),base,v+t*(.5*d-.135));
          box(ax,base,az,.39,y-base,.39,side>0?'#a1c4cf':'#f1ebcb',art.light[1],yaw);
        }
      }
      box(px,y-.36,pz,w+.42,.36,d+.42,'#e2eeee',art.light[3],yaw);
      base=y;
    }
    const [,u,v,s]=tiers.at(-1);
    const [ax,,az]=point(u,h,v);
    box(ax,h,az,width*s*.58,.52,depth*s*.57,'#385874',art.solid,yaw);
    for(const side of [-1,1]){
      const [bx,,bz]=point(u+side*width*s*.41,h,v);
      box(bx,h,bz,.23,1.32,.23,'#95b9c6',art.solid,yaw);
      box(bx,h+1.32,bz,.55,.58,.55,'#d87e71',art.light[2],yaw);
    }
  }
  tower(-15,-514,155,24,21,art.high,[[.727,0,0,1],[.865,-.86,-.3,.912],[.967,-1.8,-.6,.83],[1,-2.3,-1,.77]]);
  tower(14,-558,108,17.5,18,art.low,[[.938,0,0,1],[1,.4,-.4,.917]]);
  box(0,0,-533,74,14,85,'#c4d3df',art.tiles[3]);
}

function cityBlocks(batch,art,random,axis,side) {
  const {box}=batch;
  const palette=['#ecd3b8','#dfdddd','#d0d6d6','#e9e4cc','#bec6c4','#d9c2bd','#becfdb','#e3c8a1'];
  // Divide the surrounding trapezoids at the corners of the playable district.
  // Stagger the façades to avoid solid rows of towers lining up with sightlines.
  const edge=axis==='x'?(side===1?164:-220):(side===1?151:-326);
  for(let row=0;row<6;row++){
    const offset=[28,74,126,184,252,332][row];
    const band=offset-20;
    const left=(axis==='x'?-326:-220)-band,right=(axis==='x'?151:164)+band;
    let s=left;
    while(s<right-25){
      const w=14+random()*19,d=17+random()*19;
      const u=s+w*.5,v=edge+side*(offset+random()*7);
      const x=axis==='x'?v:u,z=axis==='x'?u:v;
      s+=w+5+random()*12;
      if((Math.abs(x)<47&&z<-486&&z>-590)||Math.hypot(x-367,z-205)<58)continue;
      const glass=random()<(row===0 ? .11 : .29);
      const h0=(14+random()**1.75*(row<1?25:row<2?49:68))*(glass?1.18:1);
      let h=h0;
      if(z<-326&&Math.abs(x+3)<53) h=Math.min(h,11+(-z-326)*.14);
      if(x<-298)h*=.78;
      if(x>164&&z>0&&Math.abs(z-x*.58)<51&&x<369) h=Math.min(h,x*.075);
      const yaw=(axis==='x'?Math.PI/2:0)+(random()-.5)*.17;
      const tint=glass?'#e1f3fa':palette[Math.floor(random()*palette.length)];
      const tile=art.tiles[(glass?2:0)+(h>44?4:0)+(random()<.5?0:1)];
      const frac=Math.max(.27,Math.min(1,h/(h>44?82:51)));
      const uv=[tile[0],tile[1]+tile[3]*(1-frac),tile[2],tile[3]*frac];
      const variant=Math.floor(Math.abs(x*9.4+z*2.7))%6;
      if(variant%2!==0) {uv[0]+=uv[2];uv[2]*=-1}
      box(x,-1.1,z,w,h+1.1,d,tint,uv,yaw,'#aeb5b5',.51);
      box(x,h,z,w+.47,.73,d+.47,glass?'#b3cbd0':'#d7d1c4',art.solid,yaw,'#858894');
      if(random()>.23) {
        box(x,h+.73,z,w*.49,1.65+random()*2.8,d*.43,'#abb2bc',art.solid,yaw);
      }
      if(h>42&&random()>.6) {
        box(x,h+2,z,.46,6,.46,'#8d9aa4');
        box(x,h+8,z,.8,.8,.8,'#df997d',art.light[2]);
      }
      if(glass&&h>50) {
        for(const y of [.33,.67,.93]){
          box(x,y*h,z,w+.31,.79,d+.31,'#8297a5',art.solid,yaw);
        }
      }
      if(row<3){
        const ca=Math.cos(yaw),sa=Math.sin(yaw);
        const trim=glass?'#a1bfce':['#977c69','#c3c4ba','#e6d3bc'][variant%3];
        const bay=(along,base,bw,bh,bd,color,skin=art.solid)=>{
          const out=-side*(d*.5+bd*.5-.25);
          box(x+along*ca+out*sa,base,z-along*sa+out*ca,bw,bh,bd,color,skin,yaw,'#c1c2be');
        };
        if(variant<3){
          const middle=(variant-1)*.312*w;
          bay(middle,.01,w*.19,h+.94,1.34,trim);
          bay(middle,1.2,w*.105,h-1.54,1.93,'#8ea2b4',art.tiles[3]);
          for(const a of [-.455,.455])bay(w*a,0,1.15,h+.49,1.1,trim);
        }else if(!glass){
          for(const a of [-.3,.3]){
            bay(w*a,0,w*.24,h*.93,2.3,tint,[...uv.slice(0,2),uv[2]*.26,uv[3]]);
            bay(w*a,h*.93,w*.25,.6,2.64,trim);
          }
        }else{
          for(const a of [-.491,-.24,.24,.491])bay(w*a,0,.51,h+.7,1.25,'#c2d8df');
          box(x,h+1,z,w*.87,2.7,d*.86,'#5e8391',art.solid,yaw);
        }
        const [a,b,tw,th]=art.tiles[3];
        const lobby=3+variant*.32;
        bay(0,-1.1,w+.33,lobby+1.1,2.62,'#9aabba',[a,b+th*(.11*variant),tw,th*.1]);
        bay(0,lobby,w+.55,.55,3.03,trim);
      }
    }
  }
  const [w,d]=axis==='x'?[380,1240]:[384,380];
  box(axis==='x'?edge+side*190.04:-28,-2,axis==='x'?-87.5:edge+side*190.04,w,1,d,'#707f85',art.solid,0,'#747582');
}

function distantHills(batch) {
  // The Yuelu ridge is west of the river. Its silhouette rises above the lower
  // layers of apartment buildings, with a separate, paler range beyond it.
  for(let layer=0;layer<2;layer++) {
    const ridge=[];
    for(let i=-36;i<=36;i++){
      const z=i*17-100,x=-555-layer*63+22*Math.sin(i*.27);
      const h=34+layer*14+28*Math.exp(-.007*(i-3)**2)+
        12*Math.sin(.34*i+layer)+6*Math.cos(i*.63)+2.1*Math.sin(i*2.31);
      ridge.push([x,h,z]);
    }
    for(let i=1;i<ridge.length;i++){
      const a=ridge[i],b=ridge[i-1];
      batch.quad([a[0]+110,-3,a[2]],[b[0]+110,-3,b[2]],b,a,layer?'#7796aa':'#4c7980');
    }
  }
}

// The wheel at Helong Sports Centre sits above a roof southeast of the school.
// Use a single set of thin quadrilaterals so the spokes stay legible at a distance.
// https://whhlyt.hunan.gov.cn/whhlyt/news/wlyw/201909/t20190910_5480863.html
function starCityEye(batch,art) {
  const {quad,box}=batch;
  const x=367,z=205,y=37,r=26;
  const at=(angle,radius,offset=0)=>{
    const u=radius*Math.cos(angle);
    return [x+u*.539-offset*.842,y+radius*Math.sin(angle),z-u*.842-offset*.539];
  };
  const n=60,span=2*Math.PI/n;
  box(x,0,z,38,10,47,'#dad6cd',art.tiles[2]);
  for(let i=0;i<n;i++){
    const a=i*span,b=a+span;
    quad(at(a,r-1),at(b,r-1),at(b,r),at(a,r),'#dad6cd',art.light[1]);
    quad(at(a-.006,1),at(a+.006,1),at(a+.006,r-.95),at(a-.006,r-.95),'#7f8e9a');
    const [px,py,pz]=at(a,r+.59);
    box(px,py-.57,pz,1.15,1.14,1.26,'#b94c51',art.light[i%3?0:2]);
    quad(at(a,.05,1),at(b,.05,1),at(b,2,1),at(a,2,1),'#dfccbb',art.light[0]);
  }
  for(const u of [-1,1]) {
    const a=1.5*Math.PI+.34*u;
    quad(at(a-.03,29,2),at(Math.PI,.58,2),at(0,.58,2),at(a+.03,29,2),'#d4d1ce');
  }
}

export function buildSkyline(k) {
  const random=randomStream(410000);
  const night={value:k.night??0};
  const art=cityMaterial(night,random);
  for(const axis of ['x','z'])for(const side of [-1,1]){
    const batch=makeBatch(art);
    cityBlocks(batch,art,random,axis,side);
    if(axis==='z'&&side===-1) financialSquare(batch,art);
    if(axis==='x'&&side===-1) distantHills(batch);
    if(axis==='x'&&side===1) starCityEye(batch,art);
    k.add(batch.finish(axis==='x'?(side===1?'芙蓉路 · 星城之眼':'湘江西岸 · 岳麓山'):(side===1?'城南':'五一商圈 · 国金中心')));
  }
  k.anim(()=>{night.value=k.night??0});
}
