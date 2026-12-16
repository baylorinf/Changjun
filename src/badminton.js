import * as T from 'three';
import {createPerson} from './people.js';

// The west baseline is behind the player. All the physics, guides and poses
// use a frame where local +X is screen-right and +Z is towards that baseline.
const {PI, sin, cos, atan2, sqrt, abs, min, max, hypot, exp} = Math;
const TAU=2*PI, STEP=1/180, GRAVITY=9.81, DRAG=.151, CORK=.013;
const FLOOR=.021, WIDTH=2.59, LENGTH=6.70, SERVICE=1.98, NETH=1.524;
const EARLY=.525, LATE=.105, SERVE=.308;
const clamp=(x,a=0,b=1)=>max(a,min(x,b));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const up=V(0,1), down=V(0,-1), unitZ=V(0,0,1);

// Integrate the shuttle with quadratic air resistance. Splitting gravity on
// either side of the drag step captures the steep drop after a high clear.
function fly(b,dt){
  const gy=GRAVITY*.5*dt, mid=b.vy-gy;
  const s=1/(1+DRAG*hypot(b.vx,mid,b.vz)*dt);
  const u=dt*(1+s)*.5;
  b.x+=b.vx*u;
  b.y+=mid*u;
  b.z+=b.vz*u;
  b.vx*=s;
  b.vy=mid*s-gy;
  b.vz*=s;
}

function distanceToGround(height,vertical,speed){
  const b={x:0,y:height,z:0,vx:speed,vy:vertical,vz:0};
  for(let j=0;j<240;j++){
    const x=b.x,y=b.y;
    fly(b,1/90);
    if(b.y<=CORK)return lerp(x,b.x,(y-CORK)/(y-b.y));
  }
  return b.x;
}

// Solve only the initial velocity. Thereafter the shuttle is in free flight,
// including during the opponent's approach and the end of a missed swing.
function launch(b,x,z,vy){
  const dx=x-b.x,dz=z-b.z,range=hypot(dx,dz);
  let lo=0,hi=68;
  for(let j=0;j<14;j++){
    const mid=(lo+hi)*.5;
    if(distanceToGround(b.y,vy,mid)<range)lo=mid;
    else hi=mid;
  }
  const speed=(lo+hi)*.5/range;
  b.vx=dx*speed;
  b.vy=vy;
  b.vz=dz*speed;
}
function predict(ball,side,now){
  const b={...ball};
  let crest=b.y,net=0,contact;
  for(let j=0;j<540;j++){
    const oldZ=b.z,oldY=b.y;
    fly(b,STEP);
    now+=STEP;
    crest=max(crest,b.y);
    if(oldZ*side<0&&b.z*side>=0)net=lerp(oldY,b.y,-oldZ/(b.z-oldZ));
    const volley=clamp(crest-.48,.89,1.98);
    if(!contact&&b.z*side>.77&&b.vy<0&&b.y<=volley)contact={...b,side,at:now};
    if(b.y<=CORK)break;
  }
  contact??={...b,side,at:now};
  contact.landing={x:b.x,z:b.z,at:now};
  contact.net=net;
  const reverse=contact.x*side<-.46;
  contact.footX=clamp(contact.x-(reverse?-.31:.32)*side,-2.56,2.56);
  contact.footZ=side*clamp(abs(contact.z)+(contact.y>1.65?.39:.59),1.12,6.43);
  return contact;
}

// A small coloured mesh builder keeps the racket, strings and overgrip in
// one draw. Coordinates are actual equipment dimensions, in metres.
function gearMesh(){
  const pos=[],idx=[],rgb=[],c=new T.Color();
  const point=(x,y,z,color)=>{
    c.set(color);pos.push(x,y,z);rgb.push(c.r,c.g,c.b);
    return pos.length/3-1;
  };
  const quad=(a,b,c,d)=>idx.push(a,b,d,b,c,d);
  function band(n,rows,surface,wrap=true){
    let last;
    for(let i=0;i<=rows;i++){
      const ring=[];
      for(let j=0;j<n;j++)ring.push(point(...surface(i,j)));
      if(i)for(let j=0;j<n-(wrap?0:1);j++){
        const k=(j+1)%n;
        quad(last[j],last[k],ring[k],ring[j]);
      }
      last=ring;
    }
  }
  function wire(a,b,r,color,n=6){
    const v=b.clone().sub(a).normalize();
    const e=V().crossVectors(v,abs(v.y)<.8?up:unitZ).normalize();
    const f=V().crossVectors(v,e);
    band(n,1,(i,j)=>{
      const p=i?b:a,t=TAU*j/n,x=r*cos(t),y=r*sin(t);
      return [p.x+e.x*x+f.x*y,p.y+e.y*x+f.y*y,p.z+e.z*x+f.z*y,color];
    });
  }
  function finish(){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geom.setIndex(idx);geom.computeVertexNormals();
    return geom;
  }
  return {wire,band,finish};
}
const HEAD=.466, TILT=-.40;
const grip=V(-.032,-.069,0);
const blade=V(0,0,-HEAD).applyAxisAngle(V(1),TILT).add(grip);
const racketLength=blade.length(),axisGrip=blade.clone().normalize();
function racketGeometry(own){
  const {wire,band,finish}=gearMesh();
  const carbon=0x162735,lace=0xe2eee7, trim=own?0xffb124:0xff674c;
  const paint=own?0x22d4c3:0xb1edfa;
  const profile=[
    [.086,0,trim],[.086,.017,trim],[.081,.018,carbon],[.072,.0157,carbon],
    [-.084,.014,carbon],[-.091,.014,trim],[-.099,.0138,trim],[-.116,.011,paint],
    [-.13,.0042,carbon],[-.292,.0046,carbon],[-.31,.0046,paint],[-.32,.005,trim],
    [-.331,.005,carbon],[-.346,.007,carbon],[-.351,.007,trim]
  ];
  band(16,profile.length-1,(i,j)=>{
    const [z,r,c]=profile[i],t=TAU*j/16;
    return [r*cos(t),r*sin(t),z,c];
  });
  band(2,144,(i,j)=>{
    const t=TAU*i/12,h=.0159-i*.000009;
    return [cos(t)*h,sin(t)*h,.073-i*.00107-j*.0022,0x52626c];
  },false);
  const A=.099,B=.127;
  band(10,76,(i,j)=>{
    const t=TAU*i/76,a=TAU*j/10,r=.0059*cos(a);
    const c=(i>=12&&i<=23)||(i>=53&&i<=64)?carbon:i%19<3?trim:paint;
    return [.007*sin(a),sin(t)*(A+r),-HEAD+cos(t)*(B+r),c];
  });
  // Crosses and mains, including the short strings near the T-joint.
  for(let j=-9;j<=9;j++){
    const y=j*.0099,z=B*sqrt(1-(y/A)**2);
    wire(V(0,y,-HEAD+z),V(0,y,-HEAD-z),.00102,lace,4);
  }
  for(let j=-11;j<=11;j++){
    const z=j*.01045,y=A*sqrt(1-(z/B)**2);
    wire(V(.0009,-y,-HEAD+z),V(.0009,y,-HEAD+z),.00101,lace,4);
  }
  for(let s of [-1,1])wire(V(0,0,-.327),V(0,s*.025,-.344),.0039,trim);
  return finish();
}
function shuttleGeometry(){
  const {wire,band,finish}=gearMesh();
  const white=0xfff6de,blue=0x1e4362;
  const profile=[[-.013,0,white],[-.012,.005,white],[-.01,.0085,white],[-.006,.0116,white],
    [0,.013,white],[.007,.013,white],[.0072,.0134,blue],[.0125,.0134,blue],
    [.0126,.0134,0xfee660],[.014,.0134,0xfee660],[.014,0,white]];
  band(24,profile.length-1,(i,j)=>{
    const [y,r,c]=profile[i],t=-TAU*j/24;
    return [r*cos(t),y,r*sin(t),c];
  });
  for(let j=0;j<16;j++){
    const a=TAU*j/16;
    const feather=(h,w=0)=>{
      const t=a+.201*h;
      const r=.0108+.0222*h+.28*w;
      return V(cos(t)*r-sin(t)*w,.013+h*.067,sin(t)*r+cos(t)*w);
    };
    wire(feather(0),feather(.968),.00092,0xffeccc,5);
    const edge=[[.38,.00036],[.47,.0039],[.64,.00565],[.91,.00664],[.975,.00545],[1,.0016]];
    band(3,edge.length-1,(i,k)=>{
      const p=feather(edge[i][0],edge[i][1]*(k-1));
      return [p.x,p.y,p.z,k===0?0xc4d9d6:0xfff9e7];
    },false);
  }
  for(const u of [.21,.328]){
    const r=.012+.022*u;
    band(32,1,(i,j)=>[r*cos(j*TAU/32),.013+.067*u+i*.00155,r*sin(j*TAU/32),0xf7ebc9]);
  }
  return finish();
}

function equipment(group,players){
  const meshes=[],owned=new Set();
  function mesh(name,geo,material){
    const m=new T.Mesh(geo,material);
    m.name=name;
    group.add(m);
    meshes.push(m);owned.add(geo);owned.add(material);
    return m;
  }
  function flat(color,opacity,top=false){
    return new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,depthTest:!top});
  }
  function ring(name,inner,color,opacity,top=false){
    const m=mesh(name,new T.RingGeometry(inner,1,64),flat(color,opacity,top));
    m.rotation.x=-PI/2;
    return m;
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.465,metalness:.17,side:T.DoubleSide});
  for(const p of players){
    const own=p.s===1;
    p.racket=mesh('碳纤维球拍',racketGeometry(own),mat);
    p.racket.castShadow=true;
    p.racket.position.copy(grip);
    p.b.hand1.add(p.racket);
    p.shadow=ring('移动投影',0,0x09243a,.154);
    p.shadow.scale.set(.38,.212,1);
    p.soles=[0,1].map(()=>{
      const m=ring('球鞋投影',0,0x173352,.263);
      m.scale.set(.084,.157,1);return m;
    });
  }
  const shuttle=mesh('十六羽',shuttleGeometry(),new T.MeshStandardMaterial({
    vertexColors:true,roughness:.73,side:T.DoubleSide,emissive:new T.Color(0xffe8a5),emissiveIntensity:.25
  }));
  shuttle.castShadow=true;
  const edge=ring('羽球轮廓',.82,0x182e4b,.85,true);
  const halo=ring('空中标记',.836,0xffed8b,.97,true);
  halo.renderOrder=12;edge.renderOrder=11;
  const shadow=ring('球影',0,0x10283a,.52);
  const target=ring('落点',.86,0xffca42,.94);
  const bull=ring('落点中心',0,0xffefd3,.67);
  const zone=ring('接球位置',.932,0xffda60,.91);
  const dial=ring('击球时机',.86,0xffefb0,.93);
  const rim=ring('落地涟漪',.925,0xf2ffdd,.89);
  const glint=ring('击球',.87,0xfffdc1,.81);
  const ribbon=new T.BufferGeometry(),colors=[],positions=new Float32Array(9*2*3),indexes=[];
  for(let j=0;j<9;j++){
    const u=j/8;
    for(let i=0;i<2;i++)colors.push(1,.87,.41,.65*(1-u)**1.32);
    const a=2*j;
    if(j)indexes.push(a-2,a-1,a,a,a-1,a+1);
  }
  ribbon.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  ribbon.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  ribbon.setIndex(indexes);
  const trail=mesh('飞行轨迹',ribbon,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false
  }));
  trail.frustumCulled=false;
  const dir=V(),side=V(),tmp=V(),screen=new T.Quaternion();
  const orient=new T.Quaternion(),tumble=new T.Quaternion();
  let strike=-10,drop=-10,spin=0;
  return {
    strike(ball,t){
      strike=t;glint.position.set(ball.x,ball.y,ball.z);
    },
    land(ball,t){
      drop=t;rim.position.set(ball.x,.015,ball.z);
    },
    draw(ball,t,goal,phase,camera,dt){
      const flying=phase==='live',falling=phase==='point';
      const {x,y,z,vx,vy,vz}=ball;
      const eta=goal?goal.at-t:0,ours=goal?.side===1;
      const ready=ours&&eta<=EARLY&&eta>=-LATE;
      const speed=hypot(vx,vy,vz);
      shuttle.position.set(x,y,z);
      if(flying||falling){
        dir.set(-vx,-vy,-vz).normalize();
        if(falling&&y<.025)dir.set(.68,.37,.46).normalize();
      }else dir.set(-.64,1,.27).normalize();
      tumble.setFromUnitVectors(up,dir);
      orient.slerp(tumble,1-exp(-dt*(falling?16:54)));
      spin+=speed*dt*3.01;
      shuttle.quaternion.copy(orient);
      shuttle.rotateY(spin);
      // A thin camera-facing circle leaves the actual shuttle unobscured
      // even over the railings and tree line on the other side of the court.
      screen.copy(group.quaternion).invert().multiply(camera.quaternion);
      const depth=tmp.set(-z+group.position.x,y+FLOOR,x+group.position.z).distanceTo(camera.position);
      const size=max(.072,depth*.0086)*(ready?1.12:1);
      for(const m of [edge,halo]){
        m.visible=flying;
        m.position.copy(shuttle.position).addScaledVector(dir,.021);
        m.quaternion.copy(screen);m.scale.setScalar(size*(m===edge?1.138:1));
      }
      halo.material.color.setHex(ready?0x6affe2:0xffda54);
      shadow.position.set(x,.009,z);
      shadow.material.opacity=.69/(1+y*.53);
      const rad=.042+.029*y;
      shadow.scale.set(rad,rad*.8,1);
      trail.visible=flying;
      if(flying){
        tmp.copy(unitZ).applyQuaternion(screen);
        side.crossVectors(dir,tmp).normalize();
        const length=min(.051,max(0,t-strike)),spread=size*.375;
        for(let j=0;j<=8;j++){
          const u=j/8,h=length*u,w=spread*(1-u*.72);
          for(let i=0;i<2;i++){
            const r=i?w:-w;
            ribbon.attributes.position.setXYZ(j*2+i,x-vx*h+side.x*r,
              y-vy*h-.5*GRAVITY*h*h+side.y*r,z-vz*h+side.z*r);
          }
        }
        ribbon.attributes.position.needsUpdate=true;
      }
      target.visible=bull.visible=flying;
      zone.visible=dial.visible=flying&&ours;
      if(flying){
        target.position.set(goal.landing.x,.011,goal.landing.z);
        bull.position.copy(target.position);bull.scale.setScalar(.051);
        target.scale.setScalar(.099+.126*clamp(goal.landing.at-t));
        target.material.color.setHex(ours?0xffed91:0x8ef5ff);
        if(ours){
          zone.position.set(goal.footX,.011,goal.footZ);
          zone.scale.setScalar(.455);
          dial.position.set(goal.footX,.012,goal.footZ);
          dial.scale.setScalar(.456+.317*clamp(eta,0,1.45));
          dial.material.color.setHex(ready?0x6affe2:0xffda54);
          zone.material.color.setHex(ready?0x6affe2:0xffda54);
          zone.material.opacity=ready?.913:.64;
        }
      }
      const impact=clamp((t-strike)/.163);
      glint.visible=flying&&impact<1;
      glint.quaternion.copy(screen);
      glint.scale.setScalar(.043+.235*impact);
      glint.material.opacity=1-impact;
      const age=clamp((t-drop)/.324);
      rim.visible=age<1;
      rim.scale.setScalar(.042+.393*age);
      rim.material.opacity=1-age;
      for(const p of players){
        p.shadow.position.set(p.x,.006,p.z);
        for(let j=0;j<2;j++){
          const foot=p.b['shoe'+(2*j-1)],m=p.soles[j];
          m.position.set(p.x+p.s*foot.position.x,.007,p.z+p.s*(foot.position.z-.052));
          m.material.opacity=.249*clamp(1-(foot.position.y-.077)*6);
        }
      }
    },
    dispose(){for(const m of meshes)m.removeFromParent();for(const o of owned)o.dispose()}
  };
}

function athlete(person,s){
  const root=person.root,skin=root.getObjectByName('tracksuit');
  const bones=Object.fromEntries(skin.skeleton.bones.map(b=>[b.name,b]));
  person.pose({sports:true});
  skin.scale.set(1,1,1);
  root.rotation.set(0,s===1?0:PI,0);
  root.scale.set(1,1,1);
  root.visible=true;
  return {person,b:bones,s,x:.72*s,z:3.71*s,vx:0,vz:0,step:0,
    stepX:0,stepZ:0,stroke:null,head:V(),arm:V(),svc:.72*s};
}
const D=V(),P=V(),S=V();
function elbow(target,start,end,l1,l2,x,y,z){
  D.subVectors(end,start);
  const dist=max(.0001,D.length());
  D.divideScalar(dist);
  P.set(x,y,z).addScaledVector(D,-P.dot(D)).normalize();
  const along=(dist*dist+l1*l1-l2*l2)/2/dist;
  target.copy(start).addScaledVector(D,along).addScaledVector(P,sqrt(max(0,l1*l1-along*along)));
}
function orient(a,b){
  a.quaternion.setFromUnitVectors(down,D.subVectors(b.position,a.position).normalize());
}
function place(bone,parent,x,y,z){
  bone.position.set(x,y,z).applyQuaternion(parent.quaternion).add(parent.position);
  bone.quaternion.copy(parent.quaternion);
}
function joint(a,mid,b){
  mid.position.copy(b.position);mid.quaternion.slerpQuaternions(a.quaternion,b.quaternion,.5);
}
function fingers(b,s,grasp){
  const hand=b['hand'+s],first=b['digits'+s],second=b['tips'+s];
  place(first,hand,0,-.067,0);first.rotateZ(-s*.84*grasp);
  place(second,first,0,-.036,0);second.rotateZ(-s*1.11*grasp);
}
const aim=V(),strokeAxis=V(),fore=V(),handAxis=V(),cross=V(),stringNormal=V();
const wristQ=new T.Quaternion(),turn=new T.Quaternion();
function playArm(p,target,wind,high){
  const {arm1:a,forearm1:e,hand1:w,elbow1:m}=p.b;
  // Intersect a sphere about the shoulder with one about the racket head.
  // This keeps the palm on the actual grip and the strings on the shuttle
  // without stretching either sleeve, including on a low backhand.
  D.subVectors(target,a.position);
  const distance=clamp(D.length(),.195,racketLength+.542);
  D.normalize();
  const reach=clamp(.289+distance*.255,.341,.543);
  const along=(reach*reach+distance*distance-racketLength*racketLength)/(2*distance);
  P.set(.19+.47*wind,-.89+.19*high,.42-.33*high);
  P.addScaledVector(D,-P.dot(D)).normalize();
  w.position.copy(a.position).addScaledVector(D,along)
    .addScaledVector(P,sqrt(max(0,reach*reach-along*along)));
  p.head.copy(a.position).addScaledVector(D,distance);
  elbow(e.position,a.position,w.position,.292,.253,.68,-.73,.64);
  orient(a,e);orient(e,w);joint(a,m,e);

  strokeAxis.subVectors(p.head,w.position).normalize();
  wristQ.setFromUnitVectors(axisGrip,strokeAxis);
  fore.subVectors(w.position,e.position).normalize();
  fore.addScaledVector(strokeAxis,-fore.dot(strokeAxis)).normalize();
  handAxis.copy(down).applyQuaternion(wristQ);
  handAxis.addScaledVector(strokeAxis,-handAxis.dot(strokeAxis)).normalize();
  const angle=atan2(cross.crossVectors(handAxis,fore).dot(strokeAxis),fore.dot(handAxis));
  turn.setFromAxisAngle(strokeAxis,angle);
  w.quaternion.copy(turn).multiply(wristQ);
  stringNormal.set(.08,.287-.26*high,-1).applyQuaternion(wristQ.copy(w.quaternion).invert());
  stringNormal.applyAxisAngle(S.set(1,0,0),-TILT);
  p.racket.rotation.set(TILT,0,atan2(stringNormal.y,stringNormal.x),'XYZ');
  fingers(p.b,1,1.078);
}
function stride(ankle,p,s,v,effort,split){
  const q=p.step+(s===1?.5:0);
  const f=q-Math.floor(q+.5),support=.213;
  const t=(f<0?1+f:f)-support;
  const flight=abs(f)>support;
  const lift=flight?sin(PI*t/(1-2*support)):0;
  const stride=flight?f+(f<0?1:0)-smooth(t/(1-2*support)):f;
  const d=1.545*stride*v;
  const pitch=clamp(.20*f*v-.19*lift*v,-.29,.12);
  ankle.position.set(.194*s-p.stepX*d+.034*effort,
    .076+abs(pitch)*.098+lift*v*.083,
    .073*s-p.stepZ*d-.128*effort*s+split*s);
  ankle.rotation.set(pitch,-s*.217-p.stepX*.21*v,0,'YXZ');
}

function pose(p,ball,goal,t,holding){
  const {s,b,stroke:sw}=p,root=p.person.root;
  root.position.set(p.x,0,p.z);
  const move=smooth(hypot(p.vx,p.vz)/1.83);
  const breath=sin(t*2.14+s);
  const anticipating=goal?.side===s?smooth((.87-(goal.at-t))/.519):0;
  const hold=holding?(sw?1-smooth((t-sw.start)/.165):1):0;
  aim.set(.358+.075*anticipating,1.464+.109*anticipating+.031*breath,
    -.716+.061*move+.012*breath);
  if(hold)aim.lerp(S.set(.579,1.126,-.667),hold);
  let wind=0,follow=0,strike=0,high=0,effort=0,lean=0,side=1;
  if(sw){
    const dt=t-sw.at,span=max(.017,sw.at-sw.start);
    wind=smooth((t-sw.start)/min(.172,span*.48));
    const forward=smooth(1+dt/min(.15,span*.63));
    follow=smooth(dt/.151);
    const release=1-smooth((dt-.149)/.265);
    strike=wind*release;
    wind*=release*(1-forward);
    follow*=release;
    const h=sw.local||sw.target;
    const x=sw.local?h.x:(h.x-p.x)*s,z=sw.local?h.z:(h.z-p.z)*s;
    high=smooth((h.y-1.287)/.71);
    side=sw.side;
    const reach=lerp(.757,.424,high)*side;
    const bx=lerp(reach,x,forward);
    const by=lerp(lerp(.681,2.037,high),h.y,forward)+.103*high*sin(PI*forward);
    const bz=lerp(.042+high*.169,z,forward);
    P.set(lerp(bx,side===1?-.321:.717,follow),
      lerp(by,1.627-.506*high,follow),lerp(bz,-.781,follow));
    aim.lerp(P,strike);
    lean=clamp(x-.15,-1,1)*strike;
    effort=strike*(1-follow*.55);
  }
  const hips=b.hips,chest=b.chest;
  const swing=(follow-.91*wind)*side;
  for(let j of [-1,1])stride(b['shoe'+j],p,j,move,effort*(1-high),high*(.12*wind-.191*follow));
  hips.position.set(.103*lean+.032*move*p.stepX,
    .856+.005*breath+.016*abs(sin(p.step*TAU))*move+.048*effort*high-.079*effort*(1-high),
    -.047*effort+.052*wind-.042*follow);
  hips.rotation.set(-.056,.237*swing+.087*move*sin(p.step*TAU),-.071*lean,'YXZ');
  for(let j of [-1,1]){
    const thigh=b['thigh'+j],shoe=b['shoe'+j];
    place(thigh,hips,.087*j,0,0);
    const maxY=sqrt(max(.001,.857**2-(thigh.position.x-shoe.position.x)**2-
      (thigh.position.z-shoe.position.z)**2));
    hips.position.y=min(hips.position.y,shoe.position.y+maxY-thigh.position.y+hips.position.y);
  }
  for(let j of [-1,1]){
    const thigh=b['thigh'+j],shin=b['shin'+j],shoe=b['shoe'+j];
    place(thigh,hips,.087*j,0,0);
    elbow(shin.position,thigh.position,shoe.position,.431,.428,.212*j,0,-1);
    orient(thigh,shin);orient(shin,shoe);joint(thigh,b['knee'+j],shin);
  }
  chest.position.copy(hips.position);
  chest.rotation.set(-.238+high*(effort*.229+.124*wind)-.212*follow-.174*(1-high)*effort+.016*breath,
    -.081+.553*swing+.194*(1-side)*effort,-.262*lean-.058*p.stepX*move,'YXZ');
  place(b.head,chest,0,.522,-.007);
  const dz=max(.53,s*(p.z-ball.z));
  b.head.rotation.set(clamp(atan2(ball.y-1.539,dz),-.38,.48),
    clamp(-atan2(s*(ball.x-p.x),dz),-.73,.73),-.078*lean,'YXZ');
  place(b.eyes,b.head,0,.119,-.095);
  b.eyes.scale.y=1-.887*smooth(1-abs((t%3.41)-3.1)/.076);
  place(b.pony,b.head,0,.173,.112);
  b.pony.rotateX(-.084-.178*move+.18*swing);
  for(let j of [-1,1])place(b['arm'+j],chest,.191*j,.423,0);
  playArm(p,aim,wind,high);

  const a=b['arm-1'],e=b['forearm-1'],w=b['hand-1'];
  w.position.set(lerp(-.262-.248*effort, -.192,hold),
    lerp(1.036+.341*high*wind-.118*follow-.068*move+.059*anticipating,1.194,hold),
    lerp(-.356-.147*wind+.187*follow+.084*move,-.49,hold));
  w.position.sub(a.position).clampLength(.084,.543).add(a.position);
  elbow(e.position,a.position,w.position,.292,.253,-.75,-1,.28);
  orient(a,e);orient(e,w);joint(a,b['elbow-1'],e);
  w.rotation.set(1.342-.884*hold,.514+.491*hold,-.21+.186*strike,'YXZ');
  fingers(b,-1,.428+.35*hold);
}

function run(p,vx,vz,accel,dt){
  const ax=vx-p.vx,az=vz-p.vz;
  const k=min(1,accel*dt/max(.001,hypot(ax,az)));
  p.vx+=k*ax;p.vz+=k*az;
  p.x=clamp(p.x+p.vx*dt,-2.86,2.86);
  p.z=p.s*clamp(p.s*(p.z+p.vz*dt),.928,6.78);
  const speed=hypot(p.vx,p.vz);
  p.step+=speed*dt/1.545;
  if(speed>.134){
    p.stepX=lerp(p.stepX,p.vx*p.s/speed,1-exp(-23*dt));
    p.stepZ=lerp(p.stepZ,p.vz*p.s/speed,1-exp(-23*dt));
  }
}
function chase(p,x,z,speed,accel,dt){
  const u=x-p.x,v=z-p.z,d=hypot(u,v);
  const k=min(speed/max(d,.001),sqrt(1.37*accel/max(d,.001)),12);
  run(p,u*k,v*k,accel,dt);
}
function swing(p,t,at,target,right=0,forward=0,quality=1){
  p.stroke={start:t,at,target,right,forward,quality,
    side:(target.x-p.x-p.vx*.11)*p.s<-.126?-1:1,used:false};
}

/** Race to five. The host passes the same controls, effects and lifecycle
 * as its table-tennis game. No input handlers or timers escape this scene. */
export function createBadminton({scene,hero,center=[-61.5,-80.3],camera,fx=()=>{}}){
  const [cx,cz]=center;
  const group=new T.Group();
  group.name='郡园羽毛球';
  group.position.set(cx,FLOOR,cz);
  group.rotation.y=-PI*.5;
  scene.add(group);
  const root=hero.root,original=root.parent,backup=[];
  root.traverse(o=>{
    backup.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.visible]);
    if(o.isMesh&&!o.isSkinnedMesh)o.visible=false;
  });
  const us=athlete(hero,1);
  const them=athlete(createPerson({variant:7,outfit:1}),-1);
  const players=[us,them];
  group.add(root,them.person.root);
  const gear=equipment(group,players);
  const b={x:0,y:1,z:0,vx:0,vy:0,vz:0};
  let phase='wait',start=0,now=0,rest=0,removed=false;
  let ours=0,theirs=0,server=us,rally=0,goal=null,serveSide=1;
  let react=0,pace=0,cpuDrift=0,guess=0,missed=false,crossed=false;
  let right=0,forward=0,lastJump=false,lastHeld=false;
  let message='',until=0,seed=1904;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const note=(s,duration)=>{message=s;until=now+duration};
  function setPhase(name){phase=name;start=now}
  function formation(){
    const score=server===us?ours:theirs;
    serveSide=server.s*(score%2?-1:1);
    us.svc=server.s*serveSide*.72;
    them.svc=-us.svc;
    goal=null;missed=false;
  }
  function restBall(){
    const s=server.s,t=phase==='toss'?clamp((now-start)/SERVE):0;
    b.x=server.x+s*lerp(-.193,.136,smooth(t));
    b.y=lerp(1.153,.936,t)+.5*GRAVITY*SERVE**2*t*(1-t);
    b.z=server.z-s*lerp(.554,.69,t);
    b.vx=b.vy=b.vz=0;
  }
  function serve(){
    setPhase('toss');server.vx=server.vz=0;
    swing(server,now,now+SERVE,{x:server.x+server.s*.136,y:.936,z:server.z-server.s*.69},right,forward);
  }
  function award(s,message){
    if(s===1)ours++;else theirs++;
    server=s===1?us:them;
    setPhase('point');
    formation();
    note(message,.974);
    fx(s===1?'score':'miss');
  }

  function hit(p,serving=false){
    const sw=p.stroke,s=p.s,human=p===us;
    sw.local={x:(b.x-p.x)*s,y:b.y,z:(b.z-p.z)*s};
    sw.used=true;
    sw.at=now;
    pose(p,b,goal,now,false);
    const contact=p.head.distanceTo(sw.local);
    if(!serving&&contact>.097){
      missed=true;
      if(human)note('差一点，下次靠近光圈',.464);
      return;
    }
    gear.strike(b,now);
    fx('bat');
    ++rally;
    const q=sw.quality;
    let x,d,vy;
    if(serving){
      x=-serveSide*(.95+random()*.49);
      d=4.317+random()*.507;
      vy=10.512+random();
    }else if(human){
      const wing=abs(sw.right)>.19?Math.sign(sw.right):them.x>.188?-1:them.x<-.188?1:rally%4===1?-1:1;
      const low=sw.forward>.42,clear=sw.forward<-.42;
      const smash=!low&&!clear&&b.y>1.75&&q>.796;
      x=wing*(1.591+.695*q);
      d=low?2.21+.43*random():clear?6.237:smash?4.787:5.436+random()*.589;
      vy=low?4.916:clear?10.48:smash?2.061:6.053+1.883*(1-q);
      if(b.y<1.31)vy=max(vy,7.42);
      note(low?'网前吊球':clear?'高远球':smash?'扣杀！':'斜线回球',.533);
    }else{
      const help=clamp((theirs-ours)/3);
      const wing=random()>.5?1:-1;
      if(rally===2){
        x=clamp(us.x+wing*(.747+random()*.297),-1.544,1.544);
        d=4.521+random()*.486;
        vy=8.156+random()*.44;
      }else{
        const dir=abs(us.x)>.83&&random()>.41?-Math.sign(us.x):wing;
        x=dir*(1.462+random()*.89-.52*help);
        const drop=us.z>3.814&&random()>.568;
        d=drop?2.784:5.098+1.046*random();
        vy=drop?5.789:6.518+random()*2.191+.617*help;
        if(b.y<1.37)vy+=1.741;
      }
    }
    // When pushed into a low lunge, open the racket face to lift the bird
    // across the tape. Net and line faults are still checked in flight.
    for(let pass=0;pass<4;pass++){
      launch(b,x,-s*d,vy);
      goal=predict(b,-s,now);
      if(goal.net>1.661)break;
      vy+=1.115;
    }
    crossed=false;missed=false;setPhase('live');
    if(human){
      const fatigue=clamp((rally-1)/8),chaseTime=clamp((rally-7)/7),lead=clamp((ours-theirs)/4,-1,1);
      react=now+.132+random()*.082+.243*fatigue+.119*chaseTime-.039*lead;
      pace=4.57-2.734*fatigue-.817*chaseTime+.493*lead;
      cpuDrift=(random()-.5)*(.164+.497*fatigue);
      guess=random()-.5;
    }
  }
  function press(){
    if(phase==='wait'&&server===us){serve();return}
    if(phase!=='live'||goal.side!==1||missed)return;
    if(us.stroke&&us.stroke.at>now-.083)return;
    const eta=goal.at-now;
    if(eta>EARLY){
      swing(us,now,now+.095,{x:us.x+.44,y:1.51,z:us.z-.63});
      us.stroke.used=true;
      note('等光圈变绿再挥拍',min(.383,eta-.286));
      return;
    }
    if(eta< -LATE){note('挥拍晚了',.408);return}
    const target={...goal};
    const wait=max(.017,eta);
    if(wait>eta){
      Object.assign(target,b);
      fly(target,wait);
    }
    swing(us,now,now+wait,target,right,forward,clamp(1-abs(eta-.254)/.417,.282,1));
    until=0;
  }

  function move(dt){
    for(const p of players)if(p.stroke&&now-p.stroke.at>.425)p.stroke=null;
    if(phase!=='live'){
      for(const p of players){
        if(phase==='toss'&&p===server)continue;
        chase(p,p.svc,p.s*3.71,3.58,21,dt);
      }
      return;
    }
    const incoming=goal.side===1,armed=us.stroke&&!us.stroke.used;
    if(incoming&&armed){
      // The last split step is assisted. A player far from the predicted
      // contact still has to run, subject to the normal acceleration cap.
      chase(us,goal.footX,goal.footZ,4.89,27,dt);
    }else{
      const horizontal=abs(right)>.05,depth=abs(forward)>.05;
      const v=4.63/max(1,hypot(right,forward));
      const autoX=incoming?clamp((goal.footX-us.x)*2.66,-.549,.549):clamp(-us.x*2.84,-2.456,2.456);
      const autoZ=incoming?clamp((goal.footZ-us.z)*2.34,-.824,.824):clamp((3.711-us.z)*2.71,-2.184,2.184);
      run(us,horizontal?right*v:autoX,depth?-forward*v:autoZ,23,dt);
    }
    if(!incoming&&now>=react){
      chase(them,goal.footX+cpuDrift,goal.footZ,pace,22,dt);
      if(!them.stroke&&goal.at-now<.371)swing(them,now,goal.at,goal);
    }else if(incoming)chase(them,0,-3.72,2.92,19,dt);
    else run(them,guess*1.231,0,17,dt);
  }
  function tick(dt){
    move(dt);
    now+=dt;
    const elapsed=now-start;
    if(phase==='wait'||phase==='toss'){
      if(phase==='wait'&&server===them&&elapsed>=.779)serve();
      restBall();
      if(phase==='toss'&&now-start>=SERVE)hit(server,true);
      return;
    }
    if(phase==='live'){
      const oldY=b.y,oldZ=b.z,receiver=goal.side;
      fly(b,dt);
      if(!crossed&&receiver*b.z>=0){
        crossed=true;
        const h=lerp(oldY,b.y,-oldZ/(b.z-oldZ));
        if(h<=NETH+CORK+.026*(b.x/3.05)**2){
          b.z=0;b.vz*=-.13;b.vy*=.22;
          award(receiver,receiver===1?'对手触网':'回球触网');
          return;
        }
      }
      const p=receiver===1?us:them;
      if(p.stroke&&!p.stroke.used&&now>=p.stroke.at-1e-7)hit(p);
      if(b.y<=CORK){
        b.y=CORK;
        const inside=abs(b.x)<=WIDTH+.018&&abs(b.z)<=LENGTH+.018&&b.z*receiver>0;
        const valid=inside&&(rally!==1||(b.z*receiver>=SERVICE-.019&&b.x*serveSide<=.019));
        const s=valid?-receiver:receiver;
        gear.land(b,now);
        b.vy*= -.23;b.vx*=.317;b.vz*=.317;
        const text=!valid?s===1?'对方出界':'回球出界':s===1?'好球，得分！':
          missed?'再靠近光圈一点':'光圈变绿时按空格';
        award(s,text);
      }
      return;
    }
    if(phase==='point'){
      fly(b,dt);
      if(b.y<CORK){
        b.y=CORK;b.vy*=-.244;b.vx*=.524;b.vz*=.524;
      }
      if(elapsed>=1.083){
        if(ours>=5||theirs>=5)setPhase('done');
        else{setPhase('wait');until=0;rally=0;restBall()}
      }
    }
  }

  const cameraBody=V(.57,3.35,9.44),cameraAim=V(0,1,0);
  function render(dt){
    for(const p of players)pose(p,b,goal,now,(phase==='wait'||phase==='toss')&&server===p);
    const targetHeight=.843+.191*max(0,b.y-2.092);
    const track=goal?.side===1?max(us.z,goal.footZ):us.z;
    const zCam=9.617+.925*max(0,track-3.681)-.407*max(0,3.681-track);
    cameraBody.lerp(S.set(.515+us.x*.713,3.147+.098*max(0,track-3.8),zCam),1-exp(-6.718*dt));
    cameraAim.lerp(S.set(.29*b.x+.244*us.x,targetHeight,.205),1-exp(-8.23*dt));
    const fov=clamp(360/PI*Math.atan(.817/max(.17,camera.aspect)),49.8,82);
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    camera.position.set(cx-cameraBody.z,FLOOR+cameraBody.y,cz+cameraBody.x);
    // Leave room below the player's shoes for the score prompt, while
    // keeping even a high clear inside the top of the frame.
    const tan=Math.tan(fov*PI/360);
    const cy=cameraBody.y,czLocal=cameraBody.z;
    const upper=atan2(-cy,czLocal-us.z-.152)+Math.atan(.651*tan);
    const lower=atan2(b.y+.143-cy,czLocal-b.z)-Math.atan(.901*tan);
    const pitch=atan2(cameraAim.y-cy,czLocal-cameraAim.z);
    const height=cy+(czLocal-cameraAim.z)*Math.tan(max(lower,min(upper,pitch)));
    camera.lookAt(cx-cameraAim.z,FLOOR+height,cz+cameraAim.x);
    gear.draw(b,now,goal,phase,camera,dt);
  }
  function update(dt,time,input={}){
    if(removed)return;
    right=clamp(input.right||0,-1,1);forward=clamp(input.forward||0,-1,1);
    if((input.jump&&!lastJump)||(input.jumpHeld&&!lastHeld))press();
    lastJump=!!input.jump;lastHeld=!!input.jumpHeld;
    dt=clamp(dt,0,.333);
    rest+=dt;
    while(rest>=STEP-1e-9){tick(STEP);rest-=STEP}
    render(dt);
  }
  function hint(){
    if(phase==='done')return ours>theirs?'羽毛球赛胜利':'再来一局吧';
    if(phase==='point'||now<until)return message;
    if(phase==='wait')return server===us?'空格 / 单击发球':'对方发球，准备接球';
    if(phase==='toss')return server===us?'发球过网':'留意落点';
    if(goal.side===-1)return '回到中场，准备接球';
    if(us.stroke&&!us.stroke.used)return '准备击球';
    if(missed||goal.at-now< -LATE)return '准备下一球';
    const dx=goal.footX-us.x,dz=goal.footZ-us.z;
    if(goal.at-now<=EARLY&&hypot(dx,dz)<2.399)return '挥拍！空格 / 单击';
    if(abs(dx)>abs(dz)&&abs(dx)>.75)return dx<0?'A 向左接球':'D 向右接球';
    if(abs(dz)>.728)return dz>0?'S 后退接球':'W 上前接球';
    return '等光圈变绿再挥拍';
  }
  function hud(){return {kind:'badminton',sport:'羽毛球',us:ours,them:theirs,
    tip:hint(),rally,done:phase==='done',won:ours===5}}
  function dispose(){
    if(removed)return;
    removed=true;
    gear.dispose();
    them.person.root.getObjectByName('tracksuit').skeleton.dispose();
    group.removeFromParent();root.removeFromParent();
    if(original)original.add(root);
    hero.pose({sports:false});
    for(const [o,pos,q,scale,visible] of backup){
      o.position.copy(pos);o.quaternion.copy(q);o.scale.copy(scale);o.visible=visible;
    }
    root.updateMatrixWorld(true);
  }
  formation();restBall();render(1);
  return {update,hud,dispose};
}
