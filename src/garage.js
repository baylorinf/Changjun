import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas, textureFor, randomStream } from './kit.js';
import { createCar } from './vehicles.js';
import { tableTennis } from './gym.js';

// B1 connects the avenue and the west side of the athletics field. The
// converted practice room and sheltered sprint lanes are based on reports
// of the main campus. Bay numbers and structural details are interpretive.
// Both doors are georeferenced to the same origin as the surface campus.
const PI=Math.PI, Q=PI/2, sides=[-1,1];
const chalk='#e6e9df', plaster='#d5ddd9', steel='#67777c', chrome='#b1bec0',
  petrol='#146562', teal='#318b83', saffron='#ffb42e', ink='#263746', red='#bc4435',
  band='#187c85', marine='#14527a', enamel='#f0efdd', pipe='#a6332b';
const height=3.78, ceiling=3.87;
const south={x:0,z:8,yaw:0,len:27,end:36,name:'院士路',room:'南口'};
const west={x:-30.5,z:-51,yaw:-Q,len:20,end:26,name:'体育馆',room:'西口'};

// Short transition slopes prevent an abrupt pitch change at the ramp feet.
function climb(t,n){
  const e=1.6;
  const s=height/(n-e);
  if(t<=0)return 0;
  if(t>=n)return height;
  if(t<e)return t*s*t/(2*e);
  if(t>n-e)return height-(n-t)*s*(n-t)/(2*e);
  return s*(t-e*.5);
}
export function garageHeight(x,z){
  if(z>south.z)return climb(z-south.z,south.len);
  if(x<west.x&&z<-46.36)return climb(west.x-x,west.len);
  return 0;
}
export function garagePitch(x,z,yaw,span=1.4){
  const dx=Math.sin(yaw)*span*.5,dz=-Math.cos(yaw)*span*.5;
  return Math.atan((garageHeight(x+dx,z+dz)-garageHeight(x-dx,z-dz))/span);
}

// Batch the luminous faces and the small amber and green indicator lamps.
function lightBank(k) {
  const positions=[],colors=[];
  function tile(x,y,z,w,d,color,rx=-Q,ry=0) {
    const M=k.getMatrix().multiply(new T.Matrix4().makeTranslation(x,y,z))
      .multiply(new T.Matrix4().makeRotationY(ry))
      .multiply(new T.Matrix4().makeRotationX(rx));
    const rgb=new T.Color(color);
    for(const [a,b] of [[-1,1],[1,1],[-1,-1],[-1,-1],[1,1],[1,-1]]){
      const p=new T.Vector3(a*w*.5,b*d*.5,0).applyMatrix4(M);
      positions.push(p.x,p.y,p.z);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  function lamp(x,y,z,angle=0,wide=false){
    k.local(x,y,z,angle,()=>{
      k.box(0,.055,0,wide?2.28:1.77,.11,wide?.41:.24,'#8f9e9d');
      k.box(0,.008,0,wide?2.25:1.76,.048,wide?.394:.232,plaster);
      for(const s of sides){
        k.box(.63*s,.192,0,.025,.32,.035,steel);
        const h=(wide?.096:.054)*s;
        tile(0,-.017,h,wide?2.14:1.68,wide?.156:.078,wide?'#ecfffa':'#dcf3ff');
      }
    });
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const panel=new T.Mesh(g,m);
    panel.name='地下活动中心 · 灯带';
    k.add(panel);
    k.anim(t=>m.color.setScalar(.977+.019*Math.cos(t*1.34)));
  }
  return {tile,lamp,finish};
}

function roadArrow(k,x,z,angle=0){
  k.local(x,0,z,angle,()=>{
    k.patch(0,.144,.25,2.723,enamel,.018);
    for(const s of sides)k.patch(s*.27,-.875,.228,1.22,enamel,.019,.543*s);
  });
}
function wayfinding(k,x,z,angle,label,back,w=4.65) {
  k.local(x,0,z,angle,()=>{
    for(const s of sides)k.box(s*w*.41,3.49,0,.033,.76,.042,steel);
    k.box(0,2.973,0,w,.565,.137,ink);
    for(const s of sides) {
      const t=s>0?label:back;
      if(t)k.sign(0,2.973,s*.071,w-.034,.516,t,
        {ry:s<0?PI:0,fg:'#f5fff7',bg:t.includes('乒')?'#18557b':'#166864',pad:.162,res:640,tracking:.056});
    }
  });
}
function hazard(c,w,h){
  c.fillStyle='#273435';c.fillRect(0,0,w,h);c.fillStyle='#efb244';
  for(let i=-1;i<=4;i++){
    c.beginPath();c.moveTo(0,h*i*.25);c.lineTo(w,h*(i*.25-.129));
    c.lineTo(w,h*(i*.25-.005));c.lineTo(0,h*(i*.25+.124));c.fill();
  }
}
function mirror(k,x,z,a){
  k.local(x,0,z,a,()=>{
    k.box(0,2.29,-.033,.082,.47,.18,steel);
    k.cyl(0,2.38,0,.422,.422,.08,'#ee8636',24,0,Q);
    k.cyl(0,2.38,.052,.384,.384,.053,'#263a42',24,0,Q);
    k.sign(0,2.38,.083,.748,.748,mirrorArt,{bg:null,res:256});
  });
}
function mirrorArt(c,w,h){
  c.translate(w*.5,h*.5);c.scale(w*.5,h*.5);
  c.beginPath();c.arc(0,0,1,0,2*PI);c.clip();
  const g=c.createLinearGradient(0,-1,0,1);
  g.addColorStop(0,'#697477');g.addColorStop(.48,'#a6baba');
  g.addColorStop(.52,'#9eaaa3');g.addColorStop(1,'#354149');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);
  for(const s of sides){
    c.fillStyle='#376967';
    c.beginPath();c.moveTo(0,-.06);c.lineTo(s*1.2,-.166);c.lineTo(s*1.2,.42);c.lineTo(0,.052);c.fill();
    c.fillStyle='#eff3e5';
    c.beginPath();c.moveTo(.03*s,.075);c.lineTo(.956*s,.92);c.lineTo(s*.79,.96);c.fill();
    c.fillStyle='#d3e0dc';c.fillRect(s*.528-.052,-.47,.104,.745);
    c.fillStyle='#d8a332';c.fillRect(s*.528-.052,-.025,.104,.27);
  }
  c.fillStyle='#dffffe';for(let i=0;i<4;i++)c.fillRect(-.066*(i+1),-.04-.065*i*i,.132*(i+1),.017+i*.011);
  const v=c.createRadialGradient(0,0,0,0,0,1);
  v.addColorStop(0,'rgba(255,255,255,.43)');v.addColorStop(.72,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(15,26,35,.35)');
  c.fillStyle=v;c.fillRect(-1,-1,2,2);
}
function drain(k,z,width=8.9,y=.012) {
  k.patch(0,z,width,.317,'#293438',y);
  k.patch(0,z,width,.273,'#5d6969',y+.001);
  for(const v of [-1,1])k.patch(0,z+v*.121,width,.019,'#b6c1be',y+.002);
  const n=Math.floor(width/.073);
  for(let i=0;i<n;i++)k.patch(-width*.5+(i+.5)*width/n,z,.04,.198,ink,y+.003);
}

function portalView(k,d){
  // Daylight at the open mouth, with a few distant campus details visible
  // across the lip. The transition happens before the player reaches it.
  const y=height,t=d.end;
  k.rect(0,t+.11,9.16,.18,10);
  k.local(0,y,0,0,()=>{
    k.patch(0,t+6.75,37,13.5,'#b8b9ac',-.009);
    const gym=d===west;
    k.local(0,0,t+12.1,PI,()=>{
      k.box(0,6.38,0,37,12.76,.64,gym?'#dbdfd7':'#f2f0df');
      for(let i=-6;i<=6;i++){
        for(let j=0;j<3;j++){
          k.box(i*2.24,2.2+3.63*j,.38,1.97,2.09,.16,j%2===0?'#6498b1':'#9bc5d3');
          k.box(i*2.24,2.2+3.63*j,.49,.066,2.09,.043,plaster);
          k.box(i*2.24,2.64+3.63*j,.49,1.97,.058,.049,plaster);
        }
      }
      for(let j=0;j<3;j++)k.box(0,3.4+j*3.63,.46,37,.18,.47,marine);
      k.box(0,1.651,.786,6.602,3.303,.412,'#335572');
      for(let n=-3;n<=3;n++)k.box(n*1.034,1.668,1.014,.082,3.216,.054,chrome);
      k.box(0,3.322,1.714,8.53,.234,2.882,'#e3e2d3');
      k.sign(0,3.428,3.189,4.67,.569,gym?'图强体育馆':'院士路',
        {bg:marine,fg:chalk,tracking:.177,res:512});
      for(const s of sides){
        k.box(s*7,.28,4.24,9.19,.56,1.45,'#a7a797');
        k.shrub(s*7,4.24,9,1.38,.89,.57,2);
        k.tree(s*4.51,6.1,8.22,0);
        k.box(s*14.477,5.119,4.735,1,10.282,13.897,plaster);
        k.box(s*14.07,2.842,4.735,.451,1.628,13.897,marine);
      }
    });
  });
}
function ramp(k,lights,d){
  const {box,patch,plane,rect,local,beam,sign}=k;
  const {len:n,end}=d;
  const f=t=>climb(t,n);
  const cuts=[0,.4,.8,1.2,1.6,n-1.6,n-1.2,n-.8,n-.4,n,end];
  const tilt=t=>Math.atan((f(t+.04)-f(t-.04))/.08);
  local(d.x,0,d.z,d.yaw,()=>{
    const panelStart=d===west?8.25:12.6;
    const spans=[...cuts,panelStart].sort((a,b)=>a-b);
    for(let i=1;i<spans.length;i++){
      const a=spans[i-1],b=spans[i],t=(a+b)*.5,h=(f(a)+f(b))*.5;
      const pitch=-Math.atan2(f(b)-f(a),b-a);
      const l=Math.hypot(b-a,f(b)-f(a));
      // Concrete deck, rubberized running surface and lane lines.
      box(0,h-.136,t,9.1,.26,l+.036,'#717a78',0,pitch);
      plane(0,h,t,8.88,l,'#687372',0,pitch-Q);
      for(const s of sides){
        plane(s*2.03,h+.002,t,3.82,l,'#626968',0,pitch-Q);
        plane(s*.068,h+.009,t,.071,l,saffron,0,pitch-Q);
        plane(s*3.84,h+.009,t,.09,l,chalk,0,pitch-Q);
        box(s*4.24,h+.074,t,.53,.17,l+.014,'#939a97',0,pitch);
        box(s*4.27,h+.169,t,.534,.035,l+.025,'#c4cdbe',0,pitch);
        const H=3.704;
        box(s*4.63,h+H*.498,t,.26,H+.24,l+.043,plaster,0,pitch);
        box(s*4.471,h+.24,t,.066,.53,l+.029,steel,0,pitch);
        box(s*4.465,h+1.07,t,.071,1.08,l+.007,teal,0,pitch);
        box(s*4.474,h+1.76,t,.064,.083,l+.012,petrol,0,pitch);
        box(s*4.61,h+H,t,.316,.116,l+.012,steel,0,pitch);
      }
      box(0,h+3.703,t,9.2,.231,l+.043,plaster,0,pitch);
      for(const s of sides){
        const x=3.164*s;
        beam(x,f(a)+3.299,a,x,f(b)+3.299,b,.063,pipe,8);
        beam(x+s*.241,f(a)+3.299,a,x+s*.241,f(b)+3.299,b,.049,steel,8);
      }
    }
    for(const s of sides){
      rect(s*4.29,end*.5,.574,end,10);
      for(let i=0;i<end-.3;i+=1.26){
        const l=Math.min(end-i,1.26);
        box(s*3.998,f(i+l*.5)+.083,i+l*.5,.054,.144,l+.007,i%2.52<1.25?ink:saffron,0,-tilt(i+l*.5));
      }
      for(let j=0;j<n-4;j+=2.28){
        const z=j+2.1,y=f(z);
        k.local(s*4.407,y+1.079,z,-s*Q,()=>{
          for(const u of sides)box(0,u*.149,0,.12,.529,.016,enamel,0,0,-.77*s*u);
        });
      }
    }
    for(let t=1.54;t<n-1.24;t+=.197){
      // Shallow perimeter ribbing keeps the deck visibly non-slip.
      for(const s of sides){
        const z=t+.18;
        plane(2*s,f(z)+.005,z,3.49,.037,'#84908c',0,-Q-tilt(z));
      }
    }
    for(let z=.981;z<end-.38;z+=3.427){
      const y=f(z);
      box(0,y+3.578,z,9.1,.247,.302,chrome);
      for(const s of sides){
        box(3.284*s,y+3.198,z,.654,.045,.075,steel);
        for(const q of sides)box(3.284*s+q*.291,y+3.381,z,.027,.423,.034,steel);
        if(Math.abs(z-panelStart)>1.1)lights.lamp(s*1.746,y+3.123,z);
      }
    }
    const p=panelStart,u=f(p);
    box(0,u+3.199,p,9.38,.833,.55,'#22527d');
    sign(0,u+3.202,p+.282,5.217,.61,'B1    地下车库   ↓',{bg:'#22527d',fg:enamel,res:512,tracking:.047});
    sign(0,u+3.202,p-.282,5.217,.61,'出口    '+d.name+'   ↑',{bg:'#22527d',fg:enamel,res:512,tracking:.047,ry:PI});
    for(const s of sides){
      box(s*4.387,u+1.64,p,.284,3.28,.49,plaster);
      sign(s*4.387,u+1.04,p-.249,.276,1.5,hazard,{res:160,ry:PI});
      sign(s*4.387,u+1.04,p+.249,.276,1.5,hazard,{res:160});
    }
    drain(k,.47,7.97,f(.47)+.014);
    drain(k,n+1,7.94,height+.012);
    for(const s of sides){
      const x=2.014*s;
      for(let i=0;i<7;i++){
        const start=x-1.913+i*.548;
        box(start+.264,height+.026,n+1.889,.538,.058,.27,i%2?saffron:ink);
      }
      roadArrowOnPlateau(s,x,n+3.88);
    }
    function roadArrowOnPlateau(s,x,z){
      local(x,height,z,s>0?0:PI,()=>roadArrow(k,0,0));
    }
    const lamp=new T.PointLight('#fff1ce',21.6,14,1.83);
    lamp.position.set(0,height+2.64,end-1.432);
    k.add(lamp);
    portalView(k,d);
  });
}


// Large-scale painted concrete, old tyre marks and light pools share a UV
// sheet. The narrow glints from fluorescent lights move with the camera.
function epoxy(k) {
  const random=randomStream(42413);
  const surface=canvas(1792,2048,(c,w,h)=>{
    const rect=(x,z,dx,dz,col)=>{c.fillStyle=col;c.fillRect(x,z,dx,dz);};
    const halo=(x,z,a,b,col,alpha)=>{
      c.save();c.translate(x,z);c.scale(a,b);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba('+col+','+alpha+')');g.addColorStop(1,'rgba('+col+',0)');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    };
    c.scale(w/51.5,h/63.5);c.translate(30.5,55.5);
    rect(-30.5,-55.5,51.5,63.5,'#707c7d');
    for(const z of [-53.2,-39.65,-9.75,4.45]){
      rect(-20.43,z-2.655,33.89,5.31,'#64827e');
    }
    for(let n=0;n<460;n++){
      halo(random()*52-31,random()*64-56,random()*3+.12,random()*3+.12,
        n%2?'29,38,51':'210,210,189',random()*.11);
    }
    for(let i=0;i<18;i++){
      const z=i*4.48-55.4;
      rect(-30.5,z,51.5,.016,'rgba(31,48,56,.37)');
      rect(-30.5,z+.016,51.5,.013,'rgba(184,194,186,.21)');
    }
    for(let i=0;i<12;i++)rect(i*5.84-30.38,-55.5,.014,63.5,'rgba(31,48,57,.38)');
    for(const z of [-52,-46,-40,-9,-2.5,4.6]){
      for(let i=-3;i<=2;i++)halo(i*8,z,5.9,4.8,'213,245,246',.33);
    }
    for(const x of [-25.5,17.3])for(let z=-40;z<-10;z+=6)
      halo(x,z,4.34,5.2,'222,250,251',.33);
    for(const z of [-9.3,-46.5,-39.5,4.4]) {
      for(let j=0;j<34;j++){
        const x=random()*33-20.5;
        halo(x,z,random()*.35+.22,2.81,'32,42,50',.093);
      }
    }
    for(const s of sides){
      for(let j=0;j<8;j++){
        c.beginPath();c.moveTo(s*1.02+(random()-.5)*.94,8);
        c.bezierCurveTo(s*1.12,.37,4.85*s,-2.13+s*.4,13.16*s,-2.5+s*.93+random()*.41);
        c.strokeStyle='rgba(28,40,48,.045)';c.lineWidth=.34;c.stroke();
      }
      for(const x of [-25.5,17.3]){
        rect(x+.762*s,-37,.19,24,'rgba(30,42,48,.052)');
        rect(x+2.722*s,-37,.23,24,'rgba(30,42,48,.045)');
      }
      rect(s>0?20.8:-30.5,-55.5,.2,63.5,'#555f60');
      rect(-30.5,s>0?7.8:-55.5,51.5,.2,'#555f60');
    }
    for(const [x,z] of [[0,8],[-30.4,-51]])halo(x,z,5,5,'251,229,176',.32);
    const pix=c.getImageData(0,0,w,h);
    for(let i=0;i<pix.data.length;i+=4){
      const a=(random()+random()-1)*10;
      pix.data[i]+=a;pix.data[i+1]+=a;pix.data[i+2]+=a;
    }
    c.putImageData(pix,0,0);
  });
  const m=new T.MeshPhongMaterial({map:textureFor(surface),specular:0x242c31,shininess:24});
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 garagePos;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ngaragePos=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 garagePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
      'vec3 q=garagePos-cameraPosition;',
      'vec2 hit=garagePos.xz+q.xz*3.171/max(.18,-q.y);',
      'vec2 diff=abs(mod(hit+vec2(4.,3.),vec2(8.,6.))-vec2(4.,3.));',
      'if(hit.y < -12.5 && hit.y > -38.) diff=diff.yx;',
      'vec2 sdist=max(vec2(0.),diff-vec2(.86,.11));',
      'float fade=1.-smoothstep(11.,27.,length(q));',
      'outgoingLight+=vec3(.045,.063,.07)*fade*exp(-dot(sdist,sdist)*3.);',
      '#include <opaque_fragment>'
    ].join('\n'));
  };
  m.customProgramCacheKey=()=> 'b1-polish-1';
  const floor=new T.Mesh(new T.PlaneGeometry(51.5,63.5),m);
  floor.name='B1 · 车道地坪';
  floor.rotation.x=-Q;
  floor.position.set(-4.75,0,-23.75);
  floor.receiveShadow=true;
  k.add(floor);
}

function wall(k,x,z,width,angle,accent=band) {
  const {box,rect,local}=k;
  local(x,0,z,angle,()=>{
    box(0,ceiling*.5,-.107,width,ceiling,.222,plaster);
    box(0,.17,.013,width,.34,.04,'#515e62');
    box(0,.925,.007,width,1.174,.031,accent);
    box(0,1.64,.006,width,.085,.03,accent);
    rect(0,-.084,width,.24,ceiling);
    const n=Math.round(width/5.2);
    for(let i=1;i<n;i++)box((i/n-.5)*width,1.935,.019,.019,3.87,.017,'#86938d');
    box(0,3.67,.018,width,.337,.041,'#acb5af');
  });
}

function post(k,x,z,a) {
  k.local(x,0,z,a,()=>{
    k.box(0,1.9,0,.521,3.8,.521,plaster);
    k.box(0,1.171,0,.54,2.342,.54,band);
    k.box(0,.813,0,.563,1.626,.563,saffron);
    k.box(0,.166,0,.595,.332,.595,ink);
    k.box(0,3.45,0,.655,.67,.655,chrome);
    k.rect(0,0,.57,.57,3.8);
    k.patch(0,0,.88,.88,'#4b625f',.017);
    for(let j=0;j<4;j++) k.local(0,0,0,j*Q,()=>{
      k.sign(0,2.024,.272,.472,.537,'B1',{fg:chalk,bg:null,font:'Bahnschrift',res:128});
      k.sign(0,.923,.284,.52,1.074,hazard,{res:192});
    });
  });
}

function ducts(k,lights) {
  const {box,beam,local}=k;
  box(-4.75,ceiling+.15,-23.75,51.94,.3,63.8,'#d8dcd7');
  for(const x of [-20.59,-12.45,-3.77,3.77,13.5]){
    box(x,3.763,-23.75,.415,.24,63.5,'#b3c0bd');
  }
  for(let i=0;i<9;i++){
    const z=-54+i*7.29;
    box(-4.75,3.749,z,51.44,.286,.523,'#b5c1bf');
    box(-4.75,3.601,z,51.44,.046,.555,chrome);
  }
  function serviceRun(x,z,a,len,ac){
    local(x,0,z,a,()=>{
      const p=[[-.136,.059,pipe],[.052,.085,'#8b362d'],[.271,.035,'#376581']];
      if(ac){
        box(.98,3.294,0,.834,.382,len,'#adb6b1');
        box(.98,3.089,0,.88,.051,len,'#9eaba8');
      }
      for(const [dx,r,c] of p)beam(dx,3.433,-len*.5,dx,3.433,len*.5,r,c,9);
      const n=Math.round(len/3.36);
      for(let i=0;i<n;i++){
        const v=((i+.5)/n-.5)*len;
        box(-.272,3.531,v,.037,.525,.047,steel);
        box(.434,3.531,v,.037,.525,.047,steel);
        box(.081,3.295,v,.769,.042,.085,steel);
        for(const [dx,r] of p)beam(dx,3.433,v-.053,dx,3.433,v+.053,r+.009,steel,7);
        if(ac){
          box(.98,3.285,v,.867,.427,.062,steel);
          box(1.448,3.48,v,.041,.791,.054,steel);
          if(i%2){
            box(.98,3.051,v+.778,.704,.063,.746,'#d0d6cd');
            for(let j=0;j<9;j++)box(.98,3.013,v+.49+.068*j,.594,.031,.034,ink);
          }
        }
      }
    });
  }
  for(const z of [-54.7,-38,-11.94,6.72])serviceRun(-4.75,z,Q,51.43,z===6.72||z===-38);
  serviceRun(-29.35,-23.75,0,61.76,true);
  serviceRun(19.45,-23.75,0,61.76,true);
  for(const z of [-52,-46,-40,-9,-2.5,4.6]){
    for(let i=-3;i<=2;i++)lights.lamp(i*8,3.211,z,0);
  }
  for(const x of [-25.5,17.3])for(let z=-40;z<-10;z+=6)lights.lamp(x,3.212,z,Q);
}

function wayWalls(k){
  wall(k,-4.75,-55.5,51.94,0);
  wall(k,21,-23.75,63.71,-Q);
  wall(k,-30.5,-19.25,54.5,Q);
  wall(k,-17.5,8,26,PI);
  wall(k,12.75,8,16.5,PI);
  const arrow=(x,z,q,t,w=5.4)=>k.local(x,0,z,q,()=>{
    k.sign(0,2.307,.046,w,.985,t,{bg:null,fg:'#17636a',weight:900,res:512,tracking:.15});
    for(const s of sides)for(let m=0;m<3;m++)k.box(s*(w*.5+.44+m*.226),.925,.037,.123,.813,.021,enamel,0,0,s*.32);
  });
  arrow(-30.5,-2.5,Q,'体育馆出口  →',6.49);
  arrow(21,-2.5,-Q,'院士路出口  →',6.49);
  arrow(-25.5,-55.5,0,'← 西口');
  arrow(17.3,-55.5,0,'← 西口');
  arrow(-25.5,8,PI,'← 南口');
  arrow(17.3,8,PI,'南口 →',5.3);
  arrow(0,-55.5,0,'地下停车场   B1',7.77);
  arrow(21,-24,-Q,'B1  东侧车道',7.77);
  arrow(-30.5,-24,Q,'B1  西侧车道',7.77);
  mirror(k,-29.91,7.034,3*Q*.5);
  mirror(k,-20.94,-46.093,-Q*.5);
  mirror(k,20.372,-54.71,-Q*.5);
  mirror(k,20.392,7.32,-Q*1.5);
}

function numbers(n){
  return String(n).padStart(2,'0');
}
// Parked models are rigid. Merge matching parts and clone their materials so
// unloading the basement cannot free any materials retained by street cars.
function parkedCars(k){
  const groups=new Map();
  function addCar(color,id){
    const car=createCar({color,variant:1});
    car.root.rotation.y=id%4===0?0:PI;
    car.root.position.y=.016;
    car.root.updateMatrixWorld(true);
    const transform=k.getMatrix();
    car.root.traverse(obj=>{
      if(!obj.isMesh||obj.name==='lettering')return;
      const key=obj.name==='wheel'?'trim':obj.name;
      if(!groups.has(key))groups.set(key,{obj,geometry:[]});
      const M=transform.clone().multiply(obj.matrixWorld);
      const g=obj.geometry.clone().applyMatrix4(M);
      if(M.determinant()<0){
        const a=g.index.array;
        for(let i=0;i<a.length;i+=3){const v=a[i+1];a[i+1]=a[i+2];a[i+2]=v;}
      }
      groups.get(key).geometry.push(g);
    });
    for(const s of sides){
      k.sign(0,.437,s*1.949,.439,.14,'湘A·J'+String(1200+id*173),
        {ry:s>0?0:PI,bg:'#194c92',border:'#e4f0ee',fg:chalk,pad:.119,res:160});
    }
  }
  function finish(){
    for(const [name,{obj,geometry}] of groups){
      const mat=obj.material.clone();
      mat.onBeforeCompile=obj.material.onBeforeCompile;
      const mesh=new T.Mesh(mergeGeometries(geometry),mat);
      mesh.name='停放车辆 · '+name;
      mesh.castShadow=obj.castShadow;
      mesh.receiveShadow=obj.receiveShadow;
      mesh.renderOrder=obj.renderOrder;
      k.add(mesh);
    }
    groups.clear();
  }
  return {addCar,finish};
}
function parking(k,lights) {
  const {local,patch,rect,box,sign}=k;
  let ix=0;
  const vacant=[];
  const cars=parkedCars(k);
  const parked=[
    [1,'#d3d9da'],[5,'#2e4b67'],[9,'#a43938'],[12,'#353d47'],
    [21,'#9faead'],[28,'#ebeede']
  ];
  function bay(x,z,north){
    const id=++ix;
    const car=parked.find(v=>v[0]===id);
    const name=numbers(id);
    const a=north?0:PI;
    local(x,0,z,a,()=>{
      for(const s of sides){
        patch(s*1.338,0,.081,5.28,chalk,.014);
        patch(s*1.034,2.601,.612,.079,chalk,.016);
        box(s*.618,.049,-1.56,.426,.098,.173,ink);
        box(s*.618,.1,-1.56,.234,.016,.156,saffron);
      }
      patch(0,-2.61,2.745,.07,chalk,.014);
      sign(0,.016,2.295,1.087,.436,name,{bg:null,fg:enamel,font:'Bahnschrift',pad:.013,rx:-Q,res:128});
      box(0,3.095,2.454,.434,.148,.25,ink);
      box(0,3.404,2.451,.077,.523,.065,steel);
      lights.tile(0,3.095,2.585,.356,.091,car?'#f45338':'#3cf2a3',0);
      if(car) {
        cars.addCar(car[1],id);
        rect(0,0,1.729,3.861,1.43);
      }
    });
    if(!car)vacant.push({x,z,yaw:north?0:PI,id:name});
  }
  for(const z of [-9.767,4.473]) {
    for(const x of [-13.805,-11.045,-8.285,-5.525,5.525,8.285,11.045])bay(x,z,z<0);
  }
  for(const z of [-52.164,-40.28]) {
    for(let i=0;i<10;i++)bay(-15.407+i*2.76,z,z<-46);
  }
  for(const x of [-15.638,-3.759,3.759,12.874]){
    for(const z of [-7.405,2.114])post(k,x,z,0);
  }
  for(const x of [-17.293,-8.507,-.227,11.4]) {
    for(const z of [-49.816,-42.632])post(k,x,z,0);
  }
  cars.finish();
  return vacant;
}

function markings(k){
  const {patch,sign}=k;
  for(const z of [-46.22,-2.641]){
    for(const s of sides){
      patch(-4.43,z+s*3.109,47.58,.083,chalk,.015);
      for(const x of [-11.84,8.21])roadArrow(k,x,z+s*1.555,-s*Q);
    }
    for(let x=-18.66;x<13;x+=3.97)patch(x,z,2.13,.101,saffron,.014);
  }
  for(const x of [-25.5,17.281]){
    for(const s of sides){
      patch(x+3.102*s,-24.4,.081,35.419,chalk,.015);
      for(const z of [-32.596,-16.126])roadArrow(k,x+1.583*s,z,s>0?0:PI);
    }
    for(let z=-39.216;z<-10;z+=3.979)patch(x,z,.104,2.127,saffron,.015);
    sign(x+1.583,.018,-26,.98,3.646,'慢行',{vertical:true,rx:-Q,bg:null,fg:enamel,res:256});
    sign(x-1.583,.018,-23.8,.98,3.646,'慢行',{vertical:true,rx:-Q,ry:PI,bg:null,fg:enamel,res:256});
  }
  for(let i=0;i<10;i++)patch(-1.71,-5.13+.967*i,2.4,.436,enamel,.021);
  patch(-1.71,-8.711,2.395,6.137,'#428e82',.018);
  for(const s of sides)patch(-1.71+s*1.21,-8.711,.065,6.137,enamel,.019);
  roadArrow(k,1.717,3.749,0);
  wayfinding(k,0,-5.26,0,'←  西口    乒乓球场  ↑','院士路出口    ↑');
  wayfinding(k,-25.5,-12.53,0,'↑   体育馆出口','院士路出口    ←');
  wayfinding(k,-25.5,-40,0,'←  体育馆出口','院士路出口    ↑');
  wayfinding(k,17.279,-13,0,'↑  体育馆出口','院士路出口    →');
  wayfinding(k,17.279,-39,0,'←  体育馆出口','院士路出口    ↑');
  wayfinding(k,-19.51,-46.295,Q,'体育馆出口    ↑','南口   ↑');
}


function elevator(k,lights){
  k.local(-18,0,-10.46,0,()=>{
    k.box(0,1.919,-1.287,4.614,3.838,2.69,plaster);
    k.rect(0,-1.205,4.61,2.868,3.87);
    k.box(0,.161,.081,4.637,.322,.128,steel);
    k.box(0,1.278,.121,2.439,2.559,.24,ink);
    for(const s of sides){
      k.box(1.13*s,1.261,.188,.161,2.53,.209,steel);
      k.box(.505*s,1.18,.235,.997,2.36,.048,chrome);
      k.box(.502*s,1.02,.267,.995,.108,.021,teal);
      k.box(.507*s,1.112,.267,.989,.026,.016,ink);
    }
    k.box(0,2.459,.239,2.166,.137,.087,'#98a8a7');
    k.box(0,2.823,.104,.717,.324,.148,ink);
    k.sign(0,2.82,.183,.638,.277,'▲  B1',{fg:'#ffa656',bg:null,font:'Bahnschrift',res:128});
    k.box(1.466,1.276,.167,.227,.497,.122,steel);
    k.cyl(1.466,1.269,.246,.058,.058,.048,ink,14,0,Q);
    lights.tile(1.466,1.269,.274,.074,.078,'#96f6dc',0);
    k.sign(-1.795,1.966,.073,.654,.281,'电梯',{fg:chalk,bg:petrol,tracking:.15,res:160});
    k.patch(0,.535,2.12,.64,chrome,.014);
    k.patch(0,1.179,2.566,.068,saffron,.015);
    for(const s of sides){
      k.box(1.744*s,.428,.579,.115,.856,.115,saffron);
      k.box(1.744*s,.681,.579,.117,.119,.117,ink);
      k.circle(1.744*s,.579,.099,.89);
    }
  });
}

// The below-field practice area is open to the structural slab of the
// garage. Mesh enclosure, furniture orientation and raised platforms follow
// first-hand recollection. Spacing is approximate, independently of the
// dedicated team facility upstairs in the gym.
const courtCols=[-12,-8,-4,0,4,8],courtRows=[-22,-28.873];
const chain='#19554b',tube='#297561';
function chainLink(k){
  // A repeated pair of two intertwined wires. Mips preserve wire coverage
  // in distant shots, while the cap, posts and tension rails are geometry.
  const c=canvas(256,256,(ctx,w,h)=>{
    ctx.scale(w/256,h/256);
    const strand=(offset,scale,l,dx,col)=>{
      ctx.beginPath();
      for(let j=-1;j<=2;j++){
        const x=offset+j*128*scale+dx,y=j*128;
        ctx.lineTo(x-11*scale,y-14);
        ctx.quadraticCurveTo(x-2*scale,y-2,x+1*scale,y+4);
        ctx.lineTo(x+10*scale,y+13);
      }
      ctx.lineWidth=l;ctx.lineJoin='round';ctx.strokeStyle=col;ctx.stroke();
    };
    for(const s of sides)for(let i=-2;i<=3;i++){
      const x=256*i;
      strand(x,s,15,0,'#123b33');
      strand(x,s,10,-.5,'#21624a');
      strand(x,s,3.7,-3,'#66a089');
    }
  });
  const mat=new T.MeshLambertMaterial({map:textureFor(c,true),transparent:true,
    side:T.DoubleSide,depthWrite:false,alphaTest:.018});
  mat.forceSinglePass=true;
  const p=[],uv=[];
  function panel(x,z,a,length,low=.088,high=2.553){
    const dx=Math.cos(a)*length*.5,dz=-Math.sin(a)*length*.5;
    for(const [s,h] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
      p.push(x+s*dx,low+h*(high-low),z+s*dz);
      uv.push((s+1)*length/.208,h*(high-low)/.128);
    }
  }
  function span(x,z,a,len){
    const n=Math.max(1,Math.round(len/2.541));
    k.local(x,0,z,a,()=>{
      for(const y of [.09,2.543])k.beam(-len*.5,y,0,len*.5,y,0,.033,chain,8);
      k.beam(-len*.5,1.266,0,len*.5,1.266,0,.007,chain,5);
      k.rect(0,0,len,.344,2.573);
      for(let i=0;i<=n;i++){
        const u=len*(i/n-.5);
        k.cyl(u,1.299,0,.044,.044,2.594,tube,9);
        k.cyl(u,2.613,0,.043,.053,.054,chain,9);
        k.box(u,.041,0,.23,.082,.191,steel);
        for(const h of [.133,1.264,2.496])k.cyl(u,h,0,.054,.054,.058,chain,8);
      }
      for(let i=0;i<n;i++){
        const u=len*((i+.5)/n-.5);
        for(const h of [.089,2.543]){
          k.box(u,h,0,.114,.079,.07,chrome);
          k.box(u+len/n*.33,h,0,.08,.079,.07,steel);
        }
      }
    });
    panel(x,z,a,len);
  }
  function gate(x,z,a,w,main=false){
    k.local(x,0,z,a,()=>{
      for(const s of sides){
        const u=s*w*.5;
        k.cyl(u,1.32,0,.079,.079,2.64,chain,10);
        k.cyl(u,.095,0,.114,.125,.191,steel,9);
        for(const h of [.463,2.064])k.cyl(u+s*.079,h,.06,.042,.042,.128,chrome,8);
        if(main){
          // Both leaves fold clear against the adjoining fence.
          const v=u+s*(w*.25+.087);
          k.box(v,1.223,.139,w*.5,.054,.046,chain);
          for(const t of sides){
            k.box(v+t*(w*.25-.034),1.213,.139,.049,2.266,.046,chain);
            k.box(v,1.221+t*1.11,.139,w*.5,.053,.046,chain);
          }
          k.box(v+s*(w*.25-.085),1.111,.189,.113,.188,.058,steel);
        }
      }
      k.box(0,2.533,0,w,.086,.086,chain);
      if(main){
        k.box(0,2.324,0,1.561,.332,.074,'#d5e2d5');
        k.sign(0,2.324,.039,1.49,.299,'乒乓球场',{bg:'#19594f',fg:chalk,tracking:.164,res:320});
      }
    });
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);mesh.name='乒乓球场 · 菱形铁丝网';k.add(mesh);
  }
  return {span,gate,finish};
}

function practiceShell(k,lights){
  const {box,beam,rect,cyl,local,sign}=k;
  const fence=chainLink(k);
  const left=-14.53,right=10.58,front=-15.03,rear=-32.42;
  const opening=1.31;
  for(const [a,b] of [[left,-opening],[opening,right]]){
    fence.span((a+b)*.5,front,0,b-a);
  }
  fence.gate(0,front,0,opening*2,true);
  fence.span((left+right)*.5,rear,PI,right-left);
  for(const x of [left,right]){
    const z=-25.417,a=x<0?-Q:Q;
    fence.span(x,(front+z+1.08)*.5,a,front-z-1.08);
    fence.span(x,(rear+z-1.08)*.5,a,z-rear-1.08);
    fence.gate(x,z,a,2.16);
  }
  fence.finish();

  function bollard(x,z){
    cyl(x,.431,z,.082,.082,.862,steel,10);
    cyl(x,.042,z,.141,.141,.084,ink,10);
    for(const h of [.586,.718])cyl(x,h,z,.086,.086,.069,saffron,10);
    cyl(x,.862,z,.078,.086,.077,chrome,10);
    k.circle(x,z,.118,.954);
  }
  for(const x of [-2.491,-.804,.804,2.491])bollard(x,-13.358);
  for(const x of [-20.455,13.495]){
    for(let i=0;i<=12;i++)bollard(x,-13.726-i*1.926);
  }
  // Exposed columns, conduits and suspended fittings continue through the
  // cage into the other parking aisles. No artificial walls or glazing.
  for(const x of [-18.016,-10,-2,6,12.762])for(const z of [-16.749,-25.735]){
    const special=x===12.762||x===-18.016;
    local(x,0,z,0,()=>{
      box(0,1.937,0,.501,3.874,.523,'#c8cdbe');
      box(0,3.566,0,.669,.611,.652,'#a4aeab');
      box(0,.091,0,.573,.186,.598,'#747a77');
      box(0,.631,0,.531,.959,.55,'#698878');
      box(0,1.15,0,.532,.052,.555,'#426559');
      if(special){
        for(const s of sides)sign(0,1.888,.264*s,.426,.368,'B1',
          {ry:s>0?0:PI,bg:null,fg:petrol,font:'Bahnschrift',res:96});
      }
      rect(0,0,.539,.565,3.88);
    });
  }
  for(const z of [-16.75,-25.731,-32.863]){
    box(-3.44,3.591,z,34.008,.506,.445,'#aeb7b3');
    for(const [y,r,c,dz] of [[3.236,.084,pipe,.637],[3.236,.046,'#a9b4ae',.414],[3.263,.035,'#637474',-.534]]){
      beam(-20.429,y,z+dz,13.541,y,z+dz,r,c,8);
    }
    for(let i=0;i<9;i++){
      const x=-19.355+i*4;
      box(x,3.404,z+.271,.026,.601,.052,steel);
      box(x,3.404,z+.817,.026,.601,.052,steel);
      box(x,3.126,z+.542,.053,.028,.591,steel);
      box(x+.188,3.056,z+.634,.058,.256,.058,red);
      cyl(x+.188,2.911,z+.634,.067,.072,.044,chrome,7);
    }
  }
  for(const [x,width] of [[-16.09,.79],[11.804,.65]]){
    box(x,3.303,-24.928,width,.391,23.977,'#939f9d');
    for(let i=0;i<=8;i++){
      const z=-13.328-i*2.823;
      box(x,3.305,z,width+.049,.423,.065,steel);
      if(i%2){
        box(x,3.074,z+.81,width-.091,.063,.759,chrome);
        for(let j=0;j<9;j++)box(x,3.036,z+.523+.071*j,width-.183,.037,.032,ink);
      }
    }
  }
  for(const x of courtCols){
    for(const z of [-18.79,-22.465,-26.965,-30.58])lights.lamp(x,3.087,z);
  }
  for(const x of [-18.9,12.843]){
    for(const z of [-19.3,-23.389,-29.726])lights.lamp(x,3.098,z,Q);
  }
  practiceFloor(k);
}

function practiceFloor(k){
  const image=canvas(1536,1024,(c,w,h)=>{
    const rnd=randomStream(456);
    c.fillStyle='#7e8884';c.fillRect(0,0,w,h);
    c.scale(w/33.77,h/21.61);c.translate(20.344,34.775);
    function falloff(x,z,rx,rz,a,b){
      c.save();c.translate(x,z);c.scale(rx,rz);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,a);g.addColorStop(1,b);
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
    const shade=(x,z,rx,rz,d)=>falloff(x,z,rx,rz,'rgba(10,24,33,'+d+')','rgba(10,24,33,0)');
    for(let i=0;i<320;i++){
      const x=-20.345+rnd()*33.773,z=-34.775+rnd()*21.61;
      if(i%3)shade(x,z,rnd()*1.637,.157+rnd()*1.911,rnd()*.099);
      else falloff(x,z,.23+rnd()*1.57,.041+rnd()*.639,'rgba(209,204,163,.108)','rgba(199,195,159,0)');
    }
    for(let i=0;i<6;i++){
      const x=-19.34+i*6;
      c.fillStyle='rgba(42,55,59,.41)';c.fillRect(x,-34.775,.024,21.609);
      c.fillStyle='rgba(222,239,226,.19)';c.fillRect(x+.024,-34.775,.024,21.609);
    }
    for(let i=0;i<5;i++){
      const z=-34.239+i*5.017;
      c.fillStyle='rgba(42,55,59,.41)';c.fillRect(-20.345,z,33.77,.021);
    }
    // Faint remnants of bay markings under the converted practice area.
    for(let i=0;i<11;i++){
      const x=-15.191+i*2.728;
      c.fillStyle='rgba(224,224,196,.143)';c.fillRect(x,-30.148,.084,4.974);
      c.fillRect(x,-30.148,2.488,.07);
    }
    for(const x of courtCols){
      for(const z of [-18.79,-22.465,-26.965,-30.58]){
        falloff(x,z,3.453,3.437,'rgba(192,235,237,.294)','rgba(171,216,228,0)');
      }
      for(const z of courtRows){
        shade(x,z,1.65,2.351,.57);
        for(const s of sides)for(const t of [-1.03,-.411,.411,1.03])shade(x+s*.565,z+t,.18,.27,.76);
      }
    }
    for(const x of [-18.016,-10,-2,6,12.762])for(const z of [-16.749,-25.735])shade(x,z,.876,.893,.61);
    for(const z of [-15.032,-32.42])shade(-2,z,18.45,.344,.437);
    for(const x of [-14.53,10.58])shade(x,-23.725,.345,12.659,.412);
    for(const x of [-9.351,-4.912,4.249])shade(x,-16.03,2.162,.832,.598);
    for(const [x,z] of [[-3.392,-18.553],[11.505,-24.108],[9.022,-25.275]])shade(x,z,.693,.621,.477);
    for(let i=0;i<350;i++){
      c.strokeStyle='rgba(40,60,69,'+(.095*rnd())+')';
      c.lineWidth=.043;
      const x=-13.31+22.445*rnd(),z=(i%2?-19.833:-24.53)+rnd()-0.5;
      c.beginPath();c.moveTo(x,z);c.lineTo(x+.392*rnd()-.196,z+.32*rnd()-.16);c.stroke();
    }
    const pix=c.getImageData(0,0,w,h);
    for(let i=0;i<pix.data.length;i+=4){
      const n=(rnd()+rnd()-1)*13;
      for(let ncol=0;ncol<3;ncol++)pix.data[i+ncol]+=n;
    }
    c.putImageData(pix,0,0);
  });
  const g=new T.PlaneGeometry(33.77,21.61);
  const m=new T.MeshPhongMaterial({map:textureFor(image),shininess:29,specular:'#1a2629'});
  const mesh=new T.Mesh(g,m);
  mesh.name='地下活动中心 · 旧地坪';
  mesh.position.set(-3.459,.008,-23.97);mesh.rotation.x=-Q;mesh.receiveShadow=true;k.add(mesh);
}

// The drama club used the garage for its rehearsal break in 2024. This
// illustrated notebook is a fictional prop, not a reproduction of a script.
function cover(c,w,h){
  c.scale(w/256,h/362);
  c.fillStyle='#21485c';c.fillRect(0,0,256,362);
  c.fillStyle='#c9bf9c';c.fillRect(18,8,3,346);
  c.fillStyle='#e7e0c7';c.fillRect(157,23,63,191);
  c.strokeStyle='#b94f3c';c.lineWidth=2;c.strokeRect(161,27,55,183);
  c.fillStyle='#253441';c.font='bold 42px "KaiTi","Microsoft YaHei"';c.textAlign='center';
  [...'广陵散'].forEach((v,i)=>c.fillText(v,188,82+49*i));
  c.fillStyle='#e7e0c7';c.font='bold 21px "Microsoft YaHei"';
  c.fillText('随鸢戏剧社',91,302);
  c.font='16px "Microsoft YaHei"';c.fillText('排 练 本',91,329);
  for(let i=0;i<7;i++)c.fillRect(7,26+47*i,15,3);
}
function lane(k,lights) {
  const {box,patch,sign,local,rect}=k;
  // Repeated high platforms alongside the two straight sprint lanes.
  for(let i=0;i<8;i++) {
    const x=-13.051+i*3.146;
    local(x,0,-33.448,0,()=>{
      box(0,.406,0,2.815,.812,1.128,'#9b9e92');
      box(0,.111,0,2.827,.222,1.136,'#747b72');
      box(0,.774,0,2.839,.08,1.151,'#b9b8a6');
      box(0,.839,0,2.869,.061,1.156,'#bbb7a1');
      box(0,.878,0,2.813,.031,1.109,'#787d73');
      box(0,.898,-.501,2.812,.012,.052,'#eac865');
      box(0,.49,-.569,2.319,.017,.011,'#90948a');
      rect(0,0,2.857,1.161,.898);
      for(const s of sides){
        for(let j=0;j<3;j++)box(s*1.29,.188+j*.106,-.572,.135,.052,.024,'#586461');
      }
      patch(0,0,3.071,1.386,'#656d68',.017);
      if(i===1||i===6){
        local(.499,0,-.082,-.17,()=>{
          box(0,.919,0,.279,.038,.398,'#f1eaca');
          box(0,.9,0,.282,.008,.406,'#295477');
          box(0,.943,0,.282,.012,.406,'#24516c');
          sign(0,.95,0,.282,.406,cover,{rx:-Q,ry:PI,res:384});
          k.beam(-.199,.912,-.126,-.218,.912,.044,.009,'#d18b36');
        });
        k.cyl(.177,1.023,.074,.045,.054,.234,'#c5d6ca',9);
        k.cyl(.177,1.165,.074,.039,.041,.052,marine,9);
      }
    });
  }
  const rubber=canvas(256,256,(c,w,h)=>{
    const p=c.createImageData(w,h),r=randomStream(1904);
    for(let i=0;i<p.data.length;i+=4){
      const grain=(r()+r()-1)*31;
      p.data[i]=169+grain;p.data[i+1]=84+grain;p.data[i+2]=77+grain;p.data[i+3]=255;
    }
    c.putImageData(p,0,0);c.fillStyle='rgba(54,36,38,.119)';c.fillRect(0,0,2,h);
  });
  const texture=textureFor(rubber,true);texture.repeat.set(27,2);
  const surface=new T.Mesh(new T.PlaneGeometry(33.61,2.874),new T.MeshLambertMaterial({map:texture}));
  surface.name='室内跑道';surface.rotation.x=-Q;surface.position.set(-3.41,.013,-35.788);k.add(surface);
  for(let i=0;i<2;i++){
    const z=-36.386+1.227*i;
    for(const x of [-16.796,10.195])sign(x,.021,z,.621,.89,String(i+1),
      {bg:null,fg:chalk,rx:-Q,ry:-Q,font:'Bahnschrift',res:128});
  }
  for(let i=0;i<3;i++)patch(-3.41,-37+1.227*i,33.61,.058,enamel,.016);
  for(const x of [-15.623,9.336])patch(x,-35.778,.085,2.481,enamel,.017);
  for(let i=0;i<=24;i++)for(let j=0;j<2;j++){
    patch(-15.618+i,-36.899+j*1.227,.044,i%5===0?.297:.13,enamel,.018);
  }
  for(let i=0;i<5;i++)lights.lamp(-17.15+6.749*i,3.221,-35.613,0,true);
  // Low tubular rails separate the active parking spaces from the runners.
  for(let i=0;i<14;i++){
    const x=-20.347+i*2.573;
    k.cyl(x,.523,-37.244,.037,.037,1.046,steel,9);
    k.cyl(x,.062,-37.244,.098,.098,.124,chrome,9);
  }
  for(const y of [.483,1.023])k.beam(-20.347,y,-37.244,13.103,y,-37.244,.041,steel,8);
  rect(-3.622,-37.244,33.562,.19,1.083);
}


function practiceProps(k){
  const {box,cyl,ball,rect,sign,beam,local}=k;
  // All twelve tables share the same netting. Bake their local transforms
  // together to avoid a separate material pass for each transparent net.
  const nets=[];
  let meshMaterial;
  const tableKit={...k,add(mesh){
    if(!mesh.isMesh||!mesh.material.transparent||mesh.geometry.type!=='PlaneGeometry'){
      return k.add(mesh);
    }
    mesh.updateMatrix();
    nets.push(mesh.geometry.applyMatrix4(k.getMatrix().multiply(mesh.matrix)));
    meshMaterial??=mesh.material;
    return mesh;
  }};
  for(const x of courtCols)for(const z of courtRows){
    tableTennis(tableKit,x,z,x===0||x===4||x===-8||z===courtRows[1]);
  }
  if(nets.length){
    const net=new T.Mesh(mergeGeometries(nets),meshMaterial);
    net.name='乒乓球场 · 球网';
    k.add(net);
  }
  function bench(x,z,a){
    local(x,0,z,a,()=>{
      for(let i=0;i<4;i++)box(0,.465,-.196+i*.132,2.836,.069,.123,'#be875c');
      for(const s of sides){
        box(s*1.152,.264,0,.073,.511,.423,steel);
        box(s*1.153,.049,0,.237,.093,.492,ink);
      }
      box(0,.358,0,2.538,.081,.084,chrome);
      rect(0,0,2.85,.554,.52);
      cyl(-.395,.646,0,.065,.072,.293,teal,9);
      cyl(-.395,.826,0,.061,.083,.084,ink,9);
      for(let i=0;i<2;i++)box(.351,.514+.033*i,0,.45,.034,.296,i===1?plaster:marine,.263);
    });
  }
  bench(-9.351,-16.03,PI);
  bench(-4.912,-16.03,PI);
  bench(4.249,-16.03,PI);
  // Equipment cage, ball cart, backpacks and a score counter.
  local(-19.648,0,-20.911,Q,()=>{
    box(0,1.091,0,4.681,2.182,.658,chrome);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.763;
      box(x,1.194,.341,.738,1.774,.044,j%2===1?plaster:'#b5cacb');
      for(let i=0;i<4;i++)box(x,1.753+i*.058,.367,.321,.022,.021,steel);
      box(x-.283,1.229,.391,.056,.222,.051,ink);
      sign(x,1.45,.365,.228,.147,numbers(j+1),{fg:chalk,bg:marine,res:64});
    }
    rect(0,0,4.681,.716,2.221);
  });
  function basket(x,z){
    local(x,0,z,0,()=>{
      for(const s of sides){
        for(const j of sides){
          const u=s*.289,v=j*.243;
          beam(u*.89,.772,v,u,.079,-v,.018,steel);
          cyl(u,.064,v,.058,.058,.037,ink,8,0,0,Q);
        }
      }
      box(0,.609,0,.715,.39,.547,marine);
      for(const y of [.429,.787])box(0,y,0,.738,.052,.576,chrome);
      box(0,.801,0,.705,.047,.538,marine);
      sign(0,.641,.279,.582,.19,'练习球',{bg:null,fg:chalk,res:128});
      for(let i=0;i<12;i++)for(let j=0;j<9;j++){
        const a=i*.051-.28,b=j*.053-.213;
        ball(a,.825+k.rand()*.015,b,.023,.023,.023,i%3===0?'#fff9ec':'#fff2d8');
      }
      rect(0,0,.73,.566,.851);
    });
  }
  basket(-3.392,-18.553);
  basket(9.696,-22.768);
  local(9.022,0,-25.275,-.31,()=>{
    box(0,.691,0,.737,.07,.533,'#bb8751');
    for(const s of sides)for(const r of sides)box(.307*s,.343,.19*r,.048,.687,.051,steel);
    box(0,.885,0,.563,.331,.183,ink);
    for(const s of sides)sign(.134*s,.878,.111,.234,.3,s<0?'08':'09',
      {bg:s<0?'#96433a':'#174878',fg:chalk,font:'Bahnschrift',res:128});
    rect(0,0,.737,.533,1.089);
  });
}
export function buildGarage(k,floor=1,variant=0){
  const lights=lightBank(k);
  epoxy(k);
  wayWalls(k);
  ducts(k,lights);
  ramp(k,lights,south);ramp(k,lights,west);
  const bays=parking(k,lights);
  markings(k);
  elevator(k,lights);
  practiceShell(k,lights);
  lane(k,lights);
  practiceProps(k);
  lights.finish();
  return {
    w:116,d:116,driveFloor:true,
    spawn:[0,36,0],exit:[0,40],
    spawn2:[-48,-51,Q],exit2:[-52,-51],
    stairs:[-18,-8.2],table:[0,-22],bays,
    npcs:[[-8.015,-19.45,.042],[-8.116,-24.52,PI],[4.188,-24.386,PI-.12],[5.018,-17.359,-.688]],
    spots:[
      {x:-18.317,z:-21.956,label:'打开器材柜',text:'一摞球拍按编号摆得整整齐齐，还有半箱刚拆封的白球。'},
      {x:-16.861,z:-35.813,label:'站上起跑线',text:'下雨天，地底下也响着跑步声。球从拍子上弹起来，啪的一声，隔着铁丝网都听得清。'},
      {x:8.057,z:-25.311,label:'翻看记分牌',text:'八比九，还差一分就追平了。'},
      {x:6.336,z:-35.063,label:'翻开高台上的排练本',text:'封面上写着《广陵散》。随鸢戏剧社的同学曾趁午休和晚自习后，到地下车库来排这出戏。'}
    ]
  };
}
