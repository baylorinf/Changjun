// node tests/rides.mjs — replay the trailer inputs through the live game at 60 Hz.
import {readFile} from 'node:fs/promises';
import {pack} from '../tools/build.mjs';
import {launch} from '../tools/browser.mjs';

const tape=JSON.parse(await readFile(new URL('../tools/reel/controls.json',import.meta.url),'utf8'));
const file=await pack({dev:true,filename:'.work/vehicles/test-rides.html'});
const {browser,page,open,errors}=await launch({width:640,height:360,quiet:true});
try{
  await open(file,'?manual');
  const result=await page.evaluate(rides,tape);
  if(errors.length)throw Error(errors.join('\n'));
  console.log('PASS · 城南环线 34/34 · 登仁桥巷 → 院士路 → 地下停车场 B1',result);
}finally{await browser.close()}

function rides({car,bike}){
  const {g,activate}=window,dt=1/60;
  let stage='city',frame=0,trafficGap=Infinity,gate=false,avenue=false;
  const height=()=>g.floor(g.p.x,g.p.z);
  function check(ok,reason){
    if(!ok)throw Error(`${stage} frame ${frame} at ${g.p.x.toFixed(2)},${g.p.z.toFixed(2)}: ${reason}`);
  }
  function tick(u={}){
    g.step(dt,u);
    g.view.follow(g,dt,g.frameInput||u);
    if(!g.room)g.crowd.tick(g.t,dt,g.p,g.k.night,g.prefs.quality);
  }
  function transition(){
    for(let i=0;i<60&&g.transition;i++)tick();
    check(!g.transition,'transition did not finish');
  }
  // NPC cars are visual actors. Check both oriented car bodies independently of static solids.
  function traffic(p){
    for(const o of g.crowd.cars){
      const x=o.x-p.x,z=o.z-p.z;
      if(!o.slot||Math.hypot(x,z)>5)continue;
      const a=p.yaw,b=-o.slot.model.root.rotation.y;
      const extent=t=>.87*Math.abs(Math.cos(t))+1.95*Math.abs(Math.sin(t));
      const gap=t=>Math.abs(Math.cos(t)*x+Math.sin(t)*z)-extent(t-a)-extent(t-b);
      trafficGap=Math.min(trafficGap,Math.max(gap(a),gap(b),gap(a+Math.PI/2),gap(b+Math.PI/2)));
      check(trafficGap>0,`traffic overlap with car ${o.i}`);
    }
  }
  function drive(u){
    const p=g.p,{x,z,yaw}=p,car=stage==='city',floor=height();
    frame++;tick(u);
    check(p.mode===(car?'car':'bike')&&g.screen==='play'&&!g.transition,'ride interrupted');
    check(Math.hypot(p.x-x-p.vx*dt,p.z-z-p.vz*dt)<1e-6,'vehicle struck a solid');
    check(Math.hypot(p.x-x,p.z-z)<.55&&Math.abs(height()-floor)<.25,'position jumped');
    check(g.view.depth>(car?6:4),'chase camera obstructed');
    // Probe the front, centre and rear at the midpoint and end of each physics step.
    const off=car?1.06:.53,r=car?.874:.383;
    for(const t of [.5,1])for(const d of [-off,0,off]){
      const a=yaw+t*(p.yaw-yaw);
      check(g.space.clear(x+t*(p.x-x)+d*Math.sin(a),z+t*(p.z-z)-d*Math.cos(a),r,1.78),'body overlaps a solid');
    }
    if(car)traffic(p);
    if(stage==='bike'){
      gate||=Math.abs(p.z)<.2&&Math.abs(p.x)<2;
      avenue||=g.place==='院士路';
    }
  }
  function replay(tape){
    check(tape.dt===dt,'unexpected simulation rate');
    for(let i=0;i<tape.countdownFrames;i++)tick();
    for(const [v,n] of tape.commands){
      const u={forward:v%3-1,right:Math.floor(v/3)%3-1,sprint:!!(Math.floor(v/9)%2),jumpHeld:v>=18};
      for(let i=0;i<n;i++)drive(u);
    }
  }

  g.start(true);
  g.travel(g.places.extras[0]);transition();tick();
  activate('KeyE');
  const race=g.race,cash=g.status.cash;
  check(race?.city&&race.points.length===34,'city race did not start');
  replay(car);
  check(!g.race&&race.index===34&&g.p.x>race.start.x,'missed a checkpoint or finish line');
  check(g.status.cash===cash+28&&g.saved.best.car===race.time,'reward or best time missing');
  check(Number.isFinite(trafficGap),'no passing traffic tested');

  stage='bike';frame=0;g.start(true);activate('KeyF');
  const bottom=height();
  replay(bike);
  check(gate&&avenue&&height()-bottom>4,'bike did not climb through the gate and avenue');
  check(g.focus?.door?.id==='garage'&&Math.abs(g.p.speed)<.1,'bike did not stop at B1 entrance');
  stage='garage';frame=0;activate('KeyE');transition();
  check(g.room?.garage&&g.p.mode==='bike','bike did not enter the garage');
  const ramp=height(),entry=g.p.z;
  for(let i=0;i<189;i++)drive({forward:1});
  for(let i=0;i<83;i++)drive({jumpHeld:true});
  check(ramp-height()>3&&entry-g.p.z>25&&Math.abs(g.p.speed)<.1,'bike did not brake at bottom of ramp');
  return {raceSeconds:+race.time.toFixed(3),trafficGap:+trafficGap.toFixed(3),garageDescent:+(ramp-height()).toFixed(2)};
}
