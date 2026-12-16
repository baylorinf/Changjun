// Run with node tests/walk.mjs. The dev entry in manual mode renders only at boot.
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {launch} from '../tools/browser.mjs';
import {pack} from '../tools/build.mjs';
import {storyHeight} from '../src/schoolSteps.js';

function tour(height){
  const {g}=window;
  g.start(true);
  const {p}=g,{links,stairs}=g.k.school;
  let stage='open campus',ticks=0,floorChanges=0,crossings=0;
  function check(ok,reason){
    if(!ok)throw Error(`${stage}: ${reason} at (${p.x.toFixed(3)}, ${p.z.toFixed(3)}) y=${g.floor(p.x,p.z).toFixed(3)} ${g.place}`);
  }
  function walk(points,test){
    check(points.length,'no route');
    for(const q of points){
      for(let n=0;;n++){
        const {x,z}=p,y=g.floor(x,z),dx=q.x-x,dz=q.z-z,r=Math.hypot(dx,dz);
        if(r<.032)break;
        check(n<6000,`blocked going to ${q.x},${q.z}`);
        // Slow down near corners to stay between rails even on the tight return.
        const k=Math.min(1/r,4);
        g.step(1/60,{forward:-dz*k,right:dx*k,walk:true});
        ticks++;
        check(!g.room&&!g.transition&&g.scene===g.world&&g.space===g.outside&&g.screen==='play'&&p.ground&&p.mode==='foot','left open world');
        check(Math.hypot(p.x-x,p.z-z)<.031,'horizontal jump');
        const dy=g.floor(p.x,p.z)-y;
        check(Math.abs(dy)<.23,`vertical jump ${dy}`);
        const area=g.schoolArea;
        if(area)check(Math.abs(p.feet-area.y)<.001,'feet lost support');
        test?.(area,dy);
      }
    }
  }
  function route(to,f){
    const {path}=g.walkRoute(p,to,g.schoolArea);
    walk(path,f===undefined?null:a=>check(a?.f===f&&!a.stairs,'lost corridor floor'));
  }
  function landing(s,f,down=false){
    return {x:s.x+s.dir*s.w*(down?.25:-.25),z:s.z+.83*s.dir,y:s.base+f*height};
  }
  function expect(s,f){
    const a=g.schoolArea;
    check(a?.idx===s.idx&&a.f===f&&!a.stairs&&!a.link&&Math.abs(a.y-s.base-height*f)<.01,'wrong landing');
  }
  function climb(s,f,delta){
    stage=`school ${s.idx+1} ${s.side} ${f+1}F -> ${f+1+delta}F`;
    const down=delta<0,start=landing(s,f,down),end=landing(s,f+delta,!down);
    route(start,f);
    expect(s,f);
    const z=s.z-s.dir*(s.run+s.land/2);
    let turn=false;
    walk([{x:start.x,z},{x:end.x,z},end],(a,dy)=>{
      check(a?.idx===s.idx&&(a.f===f||a.f===f+delta)&&dy*delta>=-.001,'wrong floor or direction');
      if(a.stairs)check(a.stair===s,'wrong staircase');
      if(a.landing){
        check(Math.abs(a.y-s.base-height*(f+delta/2))<.001,'incorrect half landing height');
        turn=true;
      }
    });
    check(turn,'missed half landing');
    expect(s,f+delta);
    floorChanges++;
  }
  function cross(s,f){
    const next=stairs.find(t=>t.idx===s.idx+1&&t.side==='west');
    const link=links.find(t=>t.idx===next.idx&&t.f===f);
    stage=`school ${s.idx+1} <-> ${next.idx+1} on ${f+1}F`;
    for(const back of [false,true]){
      const target=back?s:next;
      route(back?link.to:link.from,f);
      walk(back?[...link.path].reverse():link.path,a=>check(a?.link&&a.f===f&&a.idx===next.idx,'lost connecting gallery'));
      route(landing(target,f,f===5),f);
      expect(target,f);
      crossings++;
    }
  }
  check(!g.schoolArea&&!g.room,'expected street spawn');
  check(stairs.length===7&&new Set(stairs.map(s=>s.idx+s.side)).size===7,'expected seven stairs');
  for(const s of stairs){
    stage=`approach school ${s.idx+1} ${s.side}`;
    route(landing(s,0));
    expect(s,0);
    for(let f=0;f<6;f++){
      if(s.idx%2===0&&s.side==='west')cross(s,f);
      if(f<5)climb(s,f,1);
    }
    for(let f=5;f>0;f--)climb(s,f,-1);
  }
  check(floorChanges===70&&crossings===24,'incomplete walk');
  // Drive each route with the same 60 Hz inputs a player would use.
  // No teleports, direct position edits or collision exemptions.
  let guidedChanges=0;
  const find=(idx,f,office=false)=>window.hud.atlas.level(idx&2,f).points.find(q=>
    q.idx===idx&&q.icon==='door'&&!q.door&&q.name.includes('办公室')===office);
  for(const to of [find(2,5),find(3,2,true)||find(3,2),find(0,4),find(1,0)]){
    check(!!to,'missing marked room');
    stage='GPS '+to.name+' '+(to.f+1)+'F';
    g.setPin(to);
    for(let leg=0;leg<15&&g.pin;leg++){
      g.updateFocus(true);
      const a=g.schoolArea;
      const path=g.route.slice();
      const before=a?.f||0;
      const guide=g.guide;
      if(before!==to.f&&g.floorHint){
        check(guide&&guide.f===before,'wrong floor on stair guide');
        check(stairs.some(s=>Math.abs(s.z+s.dir*.83-guide.z)<.01),'guide should be at stair entry');
      }
      walk(path);
      const after=g.schoolArea?.f||0;
      check(Math.abs(after-before)<=1,'skipped a storey');
      if(after!==before)guidedChanges++;
    }
    check(!g.pin&&g.schoolArea?.f===to.f&&Math.hypot(p.x-to.x,p.z-to.z)<.061,'missing GPS arrival');
  }
  check(guidedChanges===18,'incomplete guided ascent/descent');
  return {stairs:stairs.length,floorChanges,crossings,guidedChanges,ticks};
}

const filename=join(tmpdir(),`changjun-walk-${process.pid}.html`);
const {browser,page,open,errors}=await launch({width:640,height:360,quiet:true});
try{
  await open(await pack({dev:true,filename}),'?manual');
  const result=await page.evaluate(tour,storyHeight);
  if(errors.length)throw Error(errors.join('\n'));
  console.log('Open campus walk passed',result);
}finally{
  await browser.close();
  await rm(filename,{force:true});
}
