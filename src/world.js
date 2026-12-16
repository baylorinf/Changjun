import * as T from 'three';
import {makeKit,randomStream,canvas,textureFor} from './kit.js';
import {buildCity} from './city.js';
import {buildCampus} from './campus.js';
import {buildGarden} from './garden.js';
import {buildStreet} from './street.js';
import {buildCourts,buildSports} from './sports.js';
import {buildSkyline} from './skyline.js';

export function createWorld(scene){
  const job=constructWorld(scene);
  let stage;
  do{stage=job.next()}while(!stage.done);
  return stage.value;
}

// Yield between independent parts of the build so the browser can paint
// progress and service the window even on a slower laptop.
export function* constructWorld(scene){
  yield [5,'走上登仁桥巷'];
  const k=makeKit(scene,1904);
  k.night=0;
  buildCity(k);
  yield [11,'穿过校门，沿院士路向前'];
  yield* buildCampus(k);
  yield [55,'铺好球场和蓝色跑道'];
  buildCourts(k);
  k.local(-56,0,-123,0,()=>buildSports(k));
  yield [62,'等一阵风吹过澄池'];
  buildGarden(k);
  buildStreet(k);
  buildSkyline(k);
  yield [69,'绘制街景和树影'];
  k.finish();
  const night={value:0};
  const materials=new Set();
  k.root.traverse(o=>{
    if(!o.isMesh||!['建筑与植被','饰面','图案及地面'].includes(o.name)||materials.has(o.material))return;
    materials.add(o.material);
    const m=o.material;
    if(m.name==='廊灯'){
      k.anim(()=>{m.emissiveIntensity=.36+.83*k.night});
      return;
    }
    m.onBeforeCompile=s=>{
      s.uniforms.night=night;
      s.vertexShader='varying vec3 vBlock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBlock=position;');
      s.fragmentShader='varying vec3 vBlock; uniform float night;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 a=diffuseColor.rgb;
        float glass = step(a.r*1.7,a.b)*step(a.g*1.13,a.b)*step(.08,a.b)*step(a.b,.40)*step(.7,vBlock.y);
        if(vBlock.z>-8. || (vBlock.x>-40. && vBlock.z< -130.) || (vBlock.x>=-48. && vBlock.x<=-8. && vBlock.z< -79. && vBlock.z> -115.))glass=0.;
        if(vBlock.x> -108. && vBlock.x< -48. && vBlock.z> -122.5 && vBlock.z< -76. && vBlock.y<2.)glass=0.;
        if(vBlock.x>-73.&&vBlock.x< -69.&&vBlock.z> -200.&&vBlock.z< -170.&&vBlock.y>7.)glass=0.;
        if(vBlock.x>4.45 && vBlock.x<43.52 && vBlock.z> -106.3 && vBlock.z< -.01)glass=0.;
        // Open teaching blocks use actual lamps and occupied rooms. Do not
        // turn the glazed blue tiles, painted columns or signs into windows.
        bool southSchool=vBlock.x>=-62. && vBlock.x<=-9. && vBlock.z>=-61. && vBlock.z<=-10.;
        bool northSchool=vBlock.x>=-139. && vBlock.x<=-74.9 && vBlock.z>=-151. && vBlock.z<=-103.;
        if(southSchool||northSchool)glass=0.;
        vec3 c = floor(vec3(vBlock.x*.264,vBlock.y*.27,vBlock.z*.264));
        float q=fract(sin(dot(c,vec3(12.989,8.233,7.331)))*4375.74);
        // Fill light spilling onto the ceiling, gallery and stair walls.
        float lit=0.;
        if(northSchool){
          float d=min(abs(vBlock.z+139.45),abs(vBlock.z+106.45));
          if(vBlock.x< -127.8)d=min(d,abs(vBlock.x+131.18));
          lit=1.-smoothstep(1.24,3.96,d);
        }
        if(southSchool){
          float d=min(abs(vBlock.z+24.65),abs(vBlock.z+47.42));
          if(vBlock.z<=-44.9)d=min(d,abs(vBlock.x+17.));
          if(vBlock.x< -48.2)d=min(d,abs(vBlock.x+51.6));
          lit=1.-smoothstep(1.53,3.79,d);
        }
        outgoingLight+=a*vec3(.183,.167,.136)*lit*night;
        float win=step(.46,q)*glass*night;
        outgoingLight+=vec3(1.,.58,.19)*win*(.34+.57*q);
        #ifdef USE_MAP
          float level = vBlock.y+2.82+.02*clamp(vBlock.z-1.,0.,10.)+.061*clamp(vBlock.z-11.,0.,62.);
          if(vBlock.z>1.2 && vBlock.z<1.5 && vBlock.x>12.4 && vBlock.x<40.31 && level>3.0 && level<3.9) outgoingLight += a*vec3(.89,.68,.51)*night;
          bool blade = (vBlock.x>4.15 && vBlock.x<5.22 && abs(vBlock.z-32.71)<.24 && level>2.30 && level<5.47)
             ||(vBlock.x>4.15 && vBlock.x<5.22 && abs(vBlock.z-17.68)<.24 && level>3.44 && level<6.48)
             ||(vBlock.x>-5.26 && vBlock.x<-5.10 && vBlock.z>18.35 && vBlock.z<22.56 && level>4.42 && level<6.85);
          if(vBlock.z>12. && vBlock.z<73. && abs(vBlock.x)<94. && ((level>2.77 && level<4.17)||blade))
            outgoingLight += diffuseColor.rgb*vec3(.88,.68,.53)*night;
          if(vBlock.z>0. && vBlock.z<1.85 && abs(vBlock.x)<12.5 && a.r>a.b*1.23)
            outgoingLight+=a*vec3(.85,.65,.47)*night;
        #endif
        #include <opaque_fragment>
      `);
    };
    m.customProgramCacheKey=()=> 'campus-glow';
  });
  k.anim(()=>{night.value=k.night});
  return k;
}

function skyDome(scene){
  const mat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{uTime:{value:0},uNight:{value:0},sunPos:{value:new T.Vector3()},gold:{value:0}},
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position.z=gl_Position.w;}
    `,
    fragmentShader:`
      varying vec3 dir;
      uniform float uTime, uNight, gold;
      uniform vec3 sunPos;
      float rnd(vec2 n){vec3 p=fract(vec3(n.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);
      }
      float fbm(vec2 p){
        float r=0.;float a=.56;
        for(int i=0;i<5;i++){r+=a*noise(p);p=mat2(1.6,1.3,-1.3,1.6)*p+vec2(11.4,37.1);a*=.49;}
        return r;
      }
      void main(){
        vec3 n=normalize(dir);
        float e=max(n.y,0.0),s=max(dot(n,sunPos),0.);
        vec3 hi=mix(vec3(.14,.55,.85),vec3(.21,.46,.73),gold);
        vec3 lo=mix(vec3(.96,.90,.78),vec3(1.,.69,.475),gold);
        vec3 c=mix(lo,hi,pow(smoothstep(0.,.92,e),.43));
        c+=vec3(.34,.195,.105)*pow(s,9.);
        vec2 p=(n.xz/(e+.08))*1.94 + vec2(uTime*.007,-uTime*.004);
        float a=fbm(p*vec2(.7,1.17));
        float cl=smoothstep(.52,.78,a)*smoothstep(.015,.18,e);
        c=mix(c,mix(vec3(.82,.81,.86),vec3(1.,.96,.863),smoothstep(.54,.69,a)),cl*.94);
        c+=vec3(.7,.62,.39)*pow(s,400.)+vec3(1.)*smoothstep(.99947,.99964,s);
        vec3 nt=mix(vec3(.35,.28,.425),vec3(.041,.085,.21),pow(smoothstep(0.,.84,e),.36));
        nt+=cl*vec3(.109,.10,.124);
        float stars=step(.9986,rnd(floor(p*92.)))*smoothstep(.16,.65,e)*(1.-cl);
        nt+=stars*.68;
        gl_FragColor=vec4(pow(mix(c,nt,uNight),vec3(2.2)),1.);
        #include <colorspace_fragment>
      }`
  });
  const dome=new T.Mesh(new T.SphereGeometry(500,32,16),mat);
  dome.frustumCulled=false;dome.renderOrder=-20;
  scene.add(dome);
  return dome;
}
const color=(s)=>new T.Color(s);
const fillDay=color('#ffe4bc'), fillNight=color('#887fa4'), topDay=color('#d6e9ff'), topNight=color('#98b8ff');
const fogDay=color('#c1d7e1'),fogGold=color('#efc696'),fogNight=color('#473f6b');
export function makeLighting(scene,renderer,k){
  scene.fog=new T.FogExp2(0xc1d7e1,.00245);
  const sky=skyDome(scene);
  const fill=new T.HemisphereLight(topDay,fillDay,1.87);
  const sun=new T.DirectionalLight(0xffe6bb,2.44);
  const bounce=new T.DirectionalLight(0xffe1c7,.38);bounce.position.set(25,13,-36);
  sun.castShadow=true;
  scene.add(fill,sun,sun.target,bounce);
  Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:2,far:210});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00023;sun.shadow.normalBias=.036;
  sun.shadow.radius=2;sun.shadow.blurSamples=5;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const rnd=randomStream(103),geo=new T.BufferGeometry();
  const dots=Array.from({length:210},()=>[(rnd()-.5)*42,rnd()*15,(rnd()-.5)*42]).flat();
  geo.setAttribute('position',new T.Float32BufferAttribute(dots,3));
  let dust=new T.Points(geo,new T.PointsMaterial({size:.039,color:0xffef9d,opacity:.51,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  dust.frustumCulled=false;scene.add(dust);
  const base=color('#ffe6c2'),late=color('#ffb876'),moon=color('#9fbaff');
  const u=sky.material.uniforms,sunVec=u.sunPos.value;
  const lamps=[];
  for(let i=0;i<2;i++) {
    const l=new T.PointLight(0xffcc81,0,17,1.58);
    lamps.push(l);scene.add(l);
  }
  // Reuse two nearby light slots, independent of the number of floors.
  // Match the player's level before choosing by horizontal distance.
  function nearby(x,y,z){
    let a=null,b=null,da=76,db=76;
    for(const site of k.fixtures){
      const h=site.y-y;
      if(h<1.29||h>4.56)continue;
      const d=(x-site.x)**2+(z-site.z)**2+2*(h-3.27)**2;
      if(d<da){b=a;db=da;a=site;da=d}
      else if(d<db){b=site;db=d}
    }
    return [a,b];
  }
  return function lightFrame(camera,x,z,time,weather=0,area){
    const ni=k.night=T.MathUtils.clamp(weather-1,0,1);
    const g=Math.min(1,weather);
    sky.position.copy(camera.position);
    u.uTime.value=time;u.uNight.value=ni;u.gold.value=g;
    const h=.94-.55*g+.41*ni;
    sunVec.set(-.76,h,.56).normalize();
    fill.intensity=2.12-.16*g-1.06*ni;
    fill.groundColor.copy(fillDay).lerp(fillNight,ni);
    fill.color.copy(topDay).lerp(topNight,ni);
    sun.color.copy(base).lerp(late,g).lerp(moon,ni);
    sun.intensity=2.4+.28*g-1.78*ni;
    bounce.intensity=.32+.09*g-.16*ni;
    scene.fog.color.copy(fogDay).lerp(fogGold,g).lerp(fogNight,ni);
    scene.fog.density=.00267+.00014*g+.00091*ni;
    sun.target.position.set(Math.round(x*4)/4,area?.y||0,Math.round(z*4)/4);
    sun.position.copy(sun.target.position).addScaledVector(sunVec,93);
    const sources=area&&ni>.08?nearby(x,area.y,z):null;
    for(let i=0;i<2;i++){
      const l=lamps[i];
      l.visible=ni>.08;
      if(!l.visible)continue;
      const site=sources?.[i];
      if(area){
        l.color.setHex(0xfff4e1);l.distance=8.14;
        l.position.set(site?.x??x,(site?.y??area.y+3.182)-.341,site?.z??z);
        l.intensity=ni*(site?7.7:1.38);
      }else{
        l.color.setHex(0xffcc81);l.distance=17;
        l.position.set(x+(i===0?-4.2:4.7),4.2,z+(i===0?-1:4));
        l.intensity=ni*(i===0?19:11);
      }
    }
    dust.position.set(x+Math.sin(time)*.52,.65*Math.cos(time*.7)-.43,z);
    dust.rotation.y=time*.017;
    dust.material.opacity=.42+ni*.39;
  };
}
