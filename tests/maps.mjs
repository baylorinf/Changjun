// node tests/maps.mjs · Exercise floor plans through the game input handlers.
import assert from 'node:assert/strict';
import {rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch} from '../tools/browser.mjs';
import {pack} from '../tools/build.mjs';

function checkMaps(){
  const {g,hud,activate,advance,resizeGame}=window;
  const {atlas}=hud;
  g.audio.wake=()=>{};
  g.audio.music=g.audio.sound=false;
  g.start(true);hud.touch=false;resizeGame();
  let plans=0,hits=0,pins=0,warps=0;
  function check(ok,message){
    if(!ok)throw Error(message+' at '+g.place+' · '+g.screen+' · '+(hud.selected()?.name||''));
  }
  function visit(pair,f){
    const stair=atlas.level(pair,f).points.find(q=>q.icon==='stairs'&&q.idx===pair);
    g.travel(stair);advance(.9);
    check(atlas.current===atlas.level(pair,f),'Wrong starting floor');
  }
  function select(q){
    activate('KeyM');activate('Numpad'+(q.f+1));
    const index=hud.mapList().indexOf(q);
    check(index>=0,'Missing destination '+q.name);
    for(let i=0;i<index;i++)activate('ArrowDown');
    check(hud.selected()===q,'Cannot select '+q.name);
  }
  for(const pair of [0,2])for(let f=0;f<6;f++){
    visit(pair,f?0:5);
    const here=atlas.current,level=atlas.level(pair,f);
    const points=level.points.filter(q=>q.action==='walk');
    const {x,z}=g.p;
    activate('KeyM');activate('Digit'+(f+1));hud.paint(g.t);
    check(hud.mapLevel===level&&atlas.view.level===level&&atlas.current===here,'Wrong preview');
    check(level.taps.length===2&&level.rooms.length>0&&level.stairs.length>0,'Incomplete plan');
    for(const room of level.rooms)check(level.labels.some(a=>a.room===room),'Missing '+room.name);
    const list=hud.mapList();
    for(const p of atlas.pins){
      check(list.includes(p.obj)&&atlas.hit(p.x,p.y)===p.obj,'Unselectable pin '+p.obj.name);
      hits++;
    }
    const {X,Y,s}=atlas.view;
    for(const a of level.labels){
      const b=a.bounds,u=b?b.x+b.w/2:a.x,v=b?b.z+b.d/2:a.z;
      check(atlas.hit(X+u*s,Y+v*s)===a.q,'Wrong hit region for '+a.q.name);
    }
    activate('Numpad'+(here.f+1));hud.paint(g.t);
    check(hud.mapLevel===here&&atlas.view.level===here,'Current floor lost');
    activate('KeyM');plans++;

    // Navigation should leave the player in place and guide them to the
    // stairs, even if the selected room is directly overhead.
    for(const q of points){
      select(q);activate('Enter');
      check(g.pin===q&&g.screen==='play'&&!g.transition&&!g.room,'Cannot pin '+q.name);
      check(atlas.current===here&&g.p.x===x&&g.p.z===z,'Pin moved player');
      check(g.floorHint&&g.route.length>1&&atlas.guide?.f===here.f,'No stair guidance to '+q.name);
      activate('KeyM');activate('Digit'+(f+1));
      check(hud.selected()===q,'Pin not retained for '+q.name);
      activate('Enter');
      check(!g.pin&&!g.floorHint&&!g.route.length,'Route not cleared');
      pins++;
    }
    for(const q of points){
      select(q);activate('KeyF');advance(.9);
      check(g.screen==='play'&&!g.room&&!g.transition&&atlas.current===level,'Wrong floor for '+q.name);
      check(Math.hypot(g.p.x-q.x,g.p.z-q.z)<1,'Wrong arrival point for '+q.name);
      warps++;
    }
  }
  visit(2,4);
  return {plans,hits,pins,warps};
}

const filename=join(tmpdir(),`changjun-maps-${process.pid}.html`);
const {browser,page:blank,errors}=await launch({quiet:true});
try{
  await blank.close();
  const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const file=await pack({dev:true,filename});
  await page.goto(pathToFileURL(file).href+'?manual',{timeout:180000});
  await page.waitForFunction(()=>window.ready||window.failed,undefined,{timeout:150000});
  assert.ok(await page.evaluate(()=>window.ready),await page.evaluate(()=>window.failed));
  const result=await page.evaluate(checkMaps);
  assert.equal(result.plans,12);
  assert.ok(result.hits>=result.pins&&result.pins>0&&result.warps===result.pins);

  // Check actual keyboard, mouse and touch events, including CSS scaling.
  async function point(action,arg,touch=false){
    const {x,y}=await page.evaluate(([action,arg])=>{
      hud.paint(g.t);
      let x,y;
      if(action==='label'){
        const a=hud.mapLevel.labels.find(a=>arg==='wc'?a.q.icon==='wc':
          arg==='office'?a.room?.office:a.room&&!a.room.office&&a.q.idx===3);
        const v=hud.atlas.view;
        x=v.X+a.x*v.s;y=v.Y+a.z*v.s;
      }else{
        const b=hud.targets.find(o=>o.action===action&&(arg==null||o.arg===arg));
        x=b.x+b.w/2;y=b.y+b.h/2;
      }
      const rect=hud.canvas.getBoundingClientRect();
      return {x:rect.left+x/hud.W*rect.width,y:rect.top+y/hud.H*rect.height};
    },[action,arg]);
    if(touch)await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
  }
  const key=k=>page.keyboard.press(k);
  const selected=()=>page.evaluate(()=>{
    hud.paint(g.t);
    const q=hud.selected();
    return [hud.atlas.view.level?.f,q.idx,q.x,q.z];
  });
  const arrived=()=>page.evaluate(()=>{
    advance(.9);
    return [g.screen,g.schoolArea?.f,g.p.x,g.p.z,!!g.pin];
  });
  await key('m');await key('6');await point('label','class');
  const classroom=await selected();
  assert.deepEqual(classroom.slice(0,2),[5,3]);
  await key('Tab');assert.equal((await selected())[0],undefined);
  await key('Tab');assert.deepEqual(await selected(),classroom);
  await point('mapLevel',2);await point('label','office');
  const office=await selected();
  assert.equal(office[0],2);
  await key('f');assert.deepEqual(await arrived(),['play',2,office[2],office[3],false]);

  await page.setViewportSize({width:844,height:390});
  await page.evaluate(()=>{hud.touch=true;resizeGame()});
  const tap=(action,arg)=>point(action,arg,true);
  await tap('touch','KeyM');await tap('mapLevel',0);await tap('label','wc');
  await tap('navigate');
  assert.deepEqual(await page.evaluate(()=>[g.screen,g.schoolArea.f,g.pin?.f,g.pin?.icon,!!g.floorHint]),['play',2,0,'wc',true]);
  await tap('touch','KeyM');await tap('mapLevel',1);await tap('label','class');
  const target=await selected();
  assert.deepEqual(target.slice(0,2),[1,3]);
  await tap('warp');assert.deepEqual(await arrived(),['play',1,target[2],target[3],false]);
  // Verify that no interior exit is hidden by an outdated tag list. In
  // particular, clicking the arch side of the science hall must not select
  // the first item (the main door).
  await page.setViewportSize({width:1366,height:768});
  const portals=await page.evaluate(()=>{
    hud.touch=false;resizeGame();
    g.enter(g.doors.find(d=>d.id==='science'));
    advance(.9);activate('KeyM');hud.paint(g.t);
    const rect=hud.canvas.getBoundingClientRect();
    return hud.atlas.pins.filter(p=>p.obj.action==='exit').map(({x,y,obj})=>[
      obj.via.tag,rect.left+x/hud.W*rect.width,rect.top+y/hud.H*rect.height
    ]);
  });
  assert.deepEqual(portals.map(p=>p[0]).sort(),['arch','garden','main']);
  for(const [name,x,y] of portals){
    await page.mouse.click(x,y);
    assert.equal(await page.evaluate(()=>hud.selected()?.via?.tag),name);
    await key('Enter');
    assert.equal(await page.evaluate(()=>g.pin?.via?.tag),name);
    await key('m');
    await page.evaluate(()=>hud.paint(g.t));
  }
  assert.deepEqual(errors,[]);
  console.log('Floor maps, Tab, keyboard, mouse and touch passed',result);
}finally{
  await browser.close();
  await rm(filename,{force:true});
}
