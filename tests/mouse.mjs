// Exercise the actual entry point with a virtual mouse, never a held mouse button.
import assert from 'node:assert/strict';
import {rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {launch} from '../tools/browser.mjs';
import {pack} from '../tools/build.mjs';

const file=join(tmpdir(),'changjun-mouse-'+process.pid+'.html');
const {browser,page,open,errors}=await launch({width:960,height:540,quiet:true});
try{
  await open(await pack({dev:true,filename:file}),'');
  const key=k=>page.keyboard.press(k);
  const state=()=>page.evaluate(()=>({
    screen:g.screen,cursor:getComputedStyle(hud.canvas).cursor,
    locked:document.pointerLockElement===hud.canvas,
    yaw:g.view.yaw,pitch:g.view.pitch,first:g.view.first
  }));
  const locks=[];
  async function expect(screen){
    await page.waitForFunction(s=>{
      if(g.screen!==s)return false;
      const hidden=!!document.pointerLockElement||getComputedStyle(hud.canvas).cursor==='none';
      return hidden===(s==='play');
    },screen,{timeout:5000}).catch(async error=>{throw Error(screen+' expected, got '+JSON.stringify(await state()),{cause:error})});
  }
  async function click(action,index){
    const [x,y]=await page.evaluate(([a,i])=>{
      hud.paint(g.t);
      const t=hud.targets.find(q=>q.action===a&&q.arg===i);
      const r=hud.canvas.getBoundingClientRect();
      return [r.left+r.width*(t.x+t.w/2)/hud.W,r.top+r.height*(t.y+t.h/2)/hud.H];
    },[action,index]);
    await page.mouse.click(x,y);
  }
  async function move(screen){
    await expect(screen);
    await page.mouse.move(448,260);
    const a=await state();
    await page.mouse.move(488,276,{steps:3});
    const b=await state();
    if(screen==='play'){
      locks.push(b.locked);
      assert.ok(b.yaw>a.yaw&&b.pitch>a.pitch,'Free mouse movement should rotate the camera '+JSON.stringify({a,b}));
    }else{
      assert.equal(b.yaw,a.yaw);
      assert.equal(b.pitch,a.pitch);
    }
  }
  await expect('title');
  await key('Enter');await move('play');
  await key('v');assert.equal((await state()).first,true);
  await move('play');
  await key('m');await move('map');
  await key('m');await move('play');
  await key('Escape');await move('pause');
  await click('pause',0);await move('play');
  await key('Escape');await expect('pause');
  await click('pause',6);await expect('title');
  await click('title',1);await move('play');
  assert.equal(await page.evaluate(()=>g.free),true);

  // Shorten only the approach to the lift. E opens the real floor selector.
  await page.evaluate(()=>{
    g.enter(g.doors.find(d=>d.id==='dorm1'));
    advance(.9);
    const [x,z]=g.room.lifts[0].inside;
    Object.assign(g.p,{x,z});g.updateFocus(true);
  });
  await key('e');await move('floors');
  await key('Enter');await expect('play');
  await page.waitForFunction(()=>!g.transition&&!(g.liftView>0));
  await move('play');
  assert.deepEqual(errors,[]);
  console.log('Mouse look, V, map, pause, both starts and floor selection passed', {locks});
}finally{
  await browser.close();
  await rm(file,{force:true});
}
