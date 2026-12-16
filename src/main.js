import {Game} from './game.js';
import {mouseLook} from './mouseLook.js';
import {constructWorld} from './world.js';
import {filmRenderer} from './film.js';
import {Hud} from './hud.js';
import {clamp} from './physics.js';
import {chapters} from './routes.js';

const $=name=>document.getElementById(name);
const screen=$('view'),ui=$('hud'),loading=$('load');
let g,hud,film,mouse,ended=false,manual=false,focusTime=0,dirty=true,inTitle=false;
const prevKeys=new Set(),touchKeys=new Map(),hands=new Map();
let jump=false,pausedAuto=false,scrollTimer=0;
const press=k=>prevKeys.has(k)||Array.from(touchKeys.values()).includes(k);
const range=(i,r)=>r?((i%r)+r)%r:0;
const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const touchOnly=matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0;
function fail(reason){
  if(ended)return;
  ended=true;
  window.failed=String(reason?.stack||reason);
  console.error(reason);
  loading.hidden=true;
  $('fatal').hidden=false;
  $('fatal').textContent='长郡 · 放学后\n\n未能启动三维场景。请使用新版 Chrome 或 Edge，并在设置中启用图形加速。\n\n'+String(reason?.message||reason);
}
function resize(){
  const q=g.prefs.quality,w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  const limit=[1152*648,1760*990,2560*1440][q]||1760*990;
  const dpr=Math.max(1,Math.min(devicePixelRatio||1,2));
  const dp=Math.min(dpr,Math.sqrt(limit/(w*h)));
  g.view.aspect(w/h);
  film.resize(Math.max(2,Math.round(w*dp)),Math.max(2,Math.round(h*dp)),q);
  hud.resize(Math.round(w*dpr),Math.round(h*dpr));dirty=true;
  if(g.screen==='pause'||g.screen==='map'||g.screen==='floors')g.draw(0);
}
function input(){
  const has=k=>Number(press(k));
  const move=hud.joystick;
  const cmd={
    forward:clamp(has('KeyW')-has('KeyS')-(move?.dy||0),-1,1),
    right:clamp(has('KeyD')-has('KeyA')+(move?.dx||0),-1,1),
    sprint:press('ShiftLeft')||press('ShiftRight')||!!move?.fast,
    walk:press('KeyL'),
    backView:press('KeyZ'),jump,jumpHeld:press('Space'),
    panX:has('ArrowRight')-has('ArrowLeft'),panY:has('ArrowDown')-has('ArrowUp')
  };
  jump=false;return cmd;
}
function clearKeys(){
  prevKeys.clear();hands.clear();touchKeys.clear();jump=false;
  if(hud)hud.joystick=null;
}
function full(){
  let p;
  try{
    if(document.fullscreenElement)p=document.exitFullscreen();
    else p=document.documentElement.requestFullscreen({navigationUI:'hide'});
    p?.catch(()=>{g.notify('当前窗口不支持全屏')});
  }catch{g.notify('当前窗口不支持全屏')}
}
function shot(){
  if(g.transition)return;
  const hide=g.hideHud;g.hideHud=true;
  g.draw(0);
  screen.toBlob(b=>{
    if(!b)return;
    const a=document.createElement('a'),temp=URL.createObjectURL(b);
    a.href=temp;a.download='长郡 · '+g.place.replaceAll('/',' ')+ ' '+Date.now()+'.png';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(temp),10000);
    g.fx('photo');g.notify('照片已拍下');
  },'image/png');
  g.hideHud=hide;
}
function pause(){
  inTitle=false;hud.page='pause';g.openPause();clearKeys();
}
function escape(){
  if(g.screen==='pause'&&hud.page==='credits'){go('settings');return}
  if(g.screen==='pause'&&hud.page==='options'){go('back');return}
  if(g.screen==='title')return;
  if(g.screen==='play'&&g.look){g.look=null;g.view.cut=true;return}
  pause();
}
function go(cmd,dir=1){
  const p=g.prefs;
  dirty=true;
  if(cmd==='story'||cmd==='free'){
    if(cmd==='story'&&g.status.chapter===chapters.length)g.status.chapter=0;
    g.start(cmd==='free');inTitle=false;clearKeys();return;
  }
  if(cmd==='outfit'){g.changeOutfit(range(p.outfit+dir,3));return}
  if(cmd==='quality'){p.quality=range(p.quality+dir,3);resize()}
  if(cmd==='music')g.audio.music=!g.audio.music;
  if(cmd==='sound')g.audio.sound=!g.audio.sound;
  if(cmd==='tips')p.showHelp=!p.showHelp;
  if(cmd==='settings'||cmd==='credits'){
    if(g.screen==='title')inTitle=true;
    g.screen='pause';g.pauseIndex=0;hud.page=cmd==='settings'?'options':'credits';clearKeys();
  }
  if(cmd==='back'){
    if(inTitle){g.screen='title';g.selection=3;inTitle=false}else{hud.page='pause';g.pauseIndex=4}
  }
  if(cmd==='resume')pause();
  if(cmd==='map'){
    if(g.activity){g.notify('挑战结束后可查看地图');return}
    g.openMap();hud.mapStart();clearKeys();
  }
  if(cmd==='return'){
    g.screen='play';
    if(g.activity)g.cancelActivity();
    else if(g.room)go('exitNow');
    else g.travel(g.places.objectives[6]);
    clearKeys();
  }
  if(cmd==='home'){g.save();g.toTitle();inTitle=false;clearKeys()}
  if(cmd==='exitNow'&&g.room&&!g.activity){
    g.screen='play';g.exit(g.outdoorDoor?.id==='garage2'?1:0);
  }
  if(cmd==='time')g.setClock();
  if(cmd==='full')full();
  if(cmd==='esc'){escape();return}
  if(cmd==='navigate'){
    const q=hud.selected();if(!q)return;
    if(hud.showCampus&&g.room){go('warp');return}
    g.setPin(q);clearKeys();return;
  }
  if(cmd==='warp'){
    const q=hud.selected();
    if(!q||g.room&&!hud.showCampus)return;
    g.travel(q);clearKeys();return;
  }
  if(cmd==='mapLevel'){
    if(g.screen==='map'&&g.schoolArea){hud.mapStart(dir);g.fx('select')}
    return;
  }
  if(cmd==='changeMap'&&(g.room||g.schoolArea)){
    if(!hud.showCampus)hud.levelIndex=g.mapIndex;
    hud.showCampus=!hud.showCampus;hud.custom=null;hud.zoom=1;
    g.mapIndex=hud.showCampus?0:hud.levelIndex;
  }
  if(cmd==='floor'){
    const n=g.selection+1;
    g.screen='play';clearKeys();
    if(n!==g.room.floor)g.enter(g.outdoorDoor,n,true);
    return;
  }
  if(cmd==='action'){g.action();return}
  if(cmd==='ride'){g.toggleVehicle();return}
  g.fx('select');g.save();
}
function option(i,dir=1){
  const menu=g.screen==='title'?hud.titleOptions():hud.pauseOptions();
  if(menu[i])go(menu[i][2],dir);
}
function indexBy(dir,page=false){
  if(g.screen==='title')g.selection=range(g.selection+dir,hud.titleOptions().length);
  else if(g.screen==='pause')g.pauseIndex=range(g.pauseIndex+dir,hud.pauseOptions().length);
  else if(g.screen==='map'){
    const n=hud.mapList().length;
    g.mapIndex=page?8*range(Math.floor(g.mapIndex/8)+dir,Math.ceil(n/8)):range(g.mapIndex+dir,n);
  }else if(g.screen==='floors')g.selection=range(g.selection+dir,g.room.door.floors.length);
  dirty=true;g.fx('select');
}
function activate(k,repeat=false){
  if(!g||ended||g.transition)return;
  dirty=true;
  g.audio.wake();
  if(k==='F11'&&!repeat){full();return}
  if(k==='Escape'&&!repeat){escape();return}
  if(g.screen!=='play'){
    if(['ArrowDown','KeyS'].includes(k)){indexBy(1);return}
    if(['ArrowUp','KeyW'].includes(k)){indexBy(-1);return}
    if(repeat)return;
    const side=['ArrowLeft','KeyA'].includes(k)?-1:['ArrowRight','KeyD'].includes(k)?1:0;
    const ok=['Enter','NumpadEnter','Space'].includes(k);
    if(g.screen==='title'||g.screen==='pause'){
      const title=g.screen==='title',i=title?g.selection:g.pauseIndex;
      if(ok)option(i);
      else if(side){
        const menu=title?hud.titleOptions():hud.pauseOptions();
        if(['quality','outfit','music','sound','tips','time'].includes(menu[i][2]))option(i,side);
      }
      if(k==='KeyB')go('music');
    } else if(g.screen==='map'){
      if(/^(Digit|Numpad)[1-6]$/.test(k)){go('mapLevel',Number(k.at(-1))-1);return}
      if(side||k==='PageDown'||k==='PageUp')indexBy(side||(k==='PageUp'?-1:1),true);
      if(k==='KeyM'||k==='Backspace')escape();
      if(k==='KeyF')go('warp');
      if(k==='Tab')go('changeMap');
      if(ok||k==='KeyE')go('navigate');
    } else if(g.screen==='floors'){
      if(k==='KeyX')go('exitNow');
      if(ok||k==='KeyE')go('floor');
    }
    return;
  }
  if(repeat)return;
  if(k==='Space'){jump=true;return}
  if(k==='KeyB')go('music');
  if(k==='KeyX'){
    if(g.activity||g.look){g.cancelActivity();g.notify('已返回自由行动');return}
    if(g.room)go('exitNow');
    else if(g.pin){g.pin=null;g.routeDue=0;g.notify('已取消导航')}
    return;
  }
  if(k==='KeyH')g.hideHud=!g.hideHud;
  if(k==='KeyP')shot();
  if(g.ping||g.hoops||g.look)return;
  if(k==='KeyV'){g.view.first=!g.view.first;g.view.cut=true;g.fx('select')}
  if(k==='KeyT')go('time');
  if(k==='KeyC')go('outfit');
  if(k==='KeyQ')g.fx(g.p.mode==='car'?'horn':'bell');
  if(g.activity)return;
  if(k==='KeyM')go('map');
  if(k==='KeyE'||k==='Enter')go('action');
  if(k==='KeyF')go('ride');
  if(k==='KeyR'||k==='KeyG'){
    if(!g.drive)g.notify('到室外或地下车库再叫车');
    else g.callVehicle(k==='KeyG'?'car':'bike');
  }
}
function pointer(q,p){
  if(!q)return;
  const {action:a,arg}=q;
  if(a==='title'||a==='pause'){option(arg);return}
  if(a==='floor'){g.selection=arg;go('floor');return}
  if(a==='mapLevel'){go('mapLevel',arg);return}
  if(a==='loc'){g.mapIndex=arg;g.fx('select');return}
  if(a==='page'){indexBy(arg,true);return}
  if(a==='mapPoint'){
    const o=hud.atlas.hit(p.x,p.y);
    if(!o)return;
    let j=hud.mapList().indexOf(o);
    if(j<0){hud.custom=o;j=0}
    g.mapIndex=j;g.fx('select');return;
  }
  go(a);
}
function dragStick(j,p){
  const x=p.x-j.x,y=p.y-j.y,d=Math.hypot(x,y);
  j.fast=d>96;j.dx=d<8?0:x/Math.max(56,d);j.dy=d<8?0:y/Math.max(56,d);
}
function connect(){
  mouse=mouseLook(ui,g,touchOnly,pause);
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    if(['F5','F12'].includes(e.code))return;
    e.preventDefault();
    if(e.code==='Escape'&&mouse.skipEscape())return;
    if(g.screen==='play')prevKeys.add(e.code);
    activate(e.code,e.repeat);
    mouse.sync(e.isTrusted&&!e.repeat&&e.code!=='Escape');
  });
  addEventListener('keyup',e=>prevKeys.delete(e.code));
  addEventListener('blur',()=>clearKeys());
  document.addEventListener('visibilitychange',()=>{
    clearKeys();
    if(document.hidden){
      pausedAuto=g.screen==='play'&&!g.transition;
      if(pausedAuto)pause();
      g.audio.ctx?.suspend().catch(()=>{});
    }else{
      if(pausedAuto&&g.screen==='pause')g.notify('按 Esc 继续');
      focusTime=0;dirty=true;
    }
    mouse.sync();
  });
  addEventListener('resize',resize);
  addEventListener('fullscreenchange',resize);
  window.addEventListener('pagehide',()=>g.save());
  ui.addEventListener('contextmenu',e=>e.preventDefault());
  // Chromium freezes clientX/Y at the position of a locked mouse, even
  // on the first touchscreen pointerdown. Use the original touch location
  // after unlocking so a tap on the map doesn't become a camera drag.
  let firstTouch=null;
  ui.addEventListener('pointerdown',e=>{
    e.preventDefault();ui.focus({preventScroll:true});g.audio.wake();dirty=true;
    const switching=e.pointerType==='touch'&&document.pointerLockElement===ui;
    mouse.device(e.pointerType);
    if(switching){firstTouch=e.pointerId;return}
    pointerStart(e);
  });
  ui.addEventListener('touchstart',e=>{
    if(firstTouch==null)return;
    const t=e.changedTouches[0],id=firstTouch;
    firstTouch=null;
    if(t)pointerStart({pointerId:id,pointerType:'touch',clientX:t.clientX,clientY:t.clientY});
  },{passive:true});
  function pointerStart(e){
    if(g.transition)return;
    if(mouse.active){
      mouse.sync(e.isTrusted);
      if(e.button===0&&(g.hoops||g.ping))jump=true;
      return;
    }
    if(e.pointerType==='touch'&&!hud.touch){hud.touch=true;resize();hud.paint(performance.now()/1000)}
    const id=e.pointerId,p=hud.toUI(e.clientX,e.clientY),q=hud.hit(p);
    // On hybrid laptops touch may follow a locked mouse. Touch already
    // has implicit capture, and pointer lock can take a tick to release.
    if(e.pointerType==='pen'&&!document.pointerLockElement)ui.setPointerCapture(id);
    if(q?.action==='touch'){
      touchKeys.set(id,q.arg);activate(q.arg);return;
    }
    if(q?.action==='joystick'){
      if(!hud.joystick)hud.joystick={id,...p,dx:0,dy:0};return;
    }
    if(q){pointer(q,p);mouse.sync(e.isTrusted&&e.pointerType==='mouse');return}
    if(g.screen==='play'){
      if(g.hoops||g.ping){jump=true;return}
      hands.set(id,p);ui.style.cursor='grabbing';
    }
  }
  ui.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&mouse.active)return;
    const id=e.pointerId,p=hud.toUI(e.clientX,e.clientY),j=hud.joystick,q=hands.get(id);
    if(j&&j.id===id){dragStick(j,p);return}
    if(q&&g.screen==='play'&&!g.look&&!g.activity?.table){
      g.view.rotate((p.x-q.x)*2.77/Math.min(hud.H,776),(p.y-q.y)*2.16/Math.min(hud.H,776));
      hands.set(id,p);return;
    }
    if(e.pointerType!=='touch'&&!e.buttons){
      const old=g.pauseIndex+' '+g.selection+' '+g.mapIndex;
      hud.hover(p);
      if(old!==g.pauseIndex+' '+g.selection+' '+g.mapIndex)dirty=true;
    }
  });
  const up=e=>{
    const id=e.pointerId;if(id===firstTouch)firstTouch=null;
    hands.delete(id);touchKeys.delete(id);
    if(id===hud.joystick?.id)hud.joystick=null;
    ui.style.cursor=mouse.active?'none':g.screen==='play'?'grab':'default';
  };
  for(const i of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(i,up);
  ui.addEventListener('wheel',e=>{
    e.preventDefault();dirty=true;
    const sign=Math.sign(e.deltaY);
    if(g.screen==='play'&&!g.view.first){g.view.zoom=clamp(g.view.zoom*Math.exp(sign*.103),.591,1.77);return}
    if(g.screen==='map'){
      const p=hud.toUI(e.clientX,e.clientY);
      if(hud.hit(p)?.action==='mapPoint'){hud.zoom=clamp(hud.zoom*Math.exp(-sign*.187),1,4);return}
    }
    if(g.screen!=='play'&&performance.now()-scrollTimer>80){indexBy(sign);scrollTimer=performance.now()}
  },{passive:false});
  screen.addEventListener('webglcontextlost',e=>{e.preventDefault();ended=true;g.save();loading.hidden=false;$('phase').textContent='正在恢复图形设备…'});
  screen.addEventListener('webglcontextrestored',()=>location.reload());
}
function advance(dt,ctl){
  const n=Math.max(1,Math.ceil(dt*60-.00001)),u=ctl||input();
  for(let i=0;i<n;i++)g.step(dt/n,i&&u.jump?{...u,jump:false}:u);
}
function frame(dt=1/60,ctl,show=true){
  advance(dt,ctl);
  if(!show)return;
  g.draw(dt);hud.paint(g.t);
}
let redraw=0;
function loop(now){
  if(ended||manual)return;
  if(!document.hidden){
    mouse.sync();
    const dt=focusTime?clamp((now-focusTime)/1000,0,.094):1/60;focusTime=now;
    const modal=g.screen==='map'||g.screen==='pause'||g.screen==='floors';
    try{
      if(modal&&!dirty&&now-redraw<170){g.audio.tick(g,dt)}
      else{
        if(modal){g.audio.tick(g,dt);hud.paint(now*.001)}
        else frame(dt);
        redraw=now;
      }
      dirty=false;
    }catch(e){fail(e);return}
  }
  requestAnimationFrame(loop);
}
async function boot(){
  await waitFrame();await waitFrame();
  film=filmRenderer(screen);
  const bar=$('loadbar');
  bar.classList.add('active');
  const progress=async(percent,line)=>{
    bar.style.setProperty('--progress',percent+'%');
    $('phase').textContent=line;
    await waitFrame();await waitFrame();
  };
  g=new Game(film);
  const job=constructWorld(g.world);
  let stage=job.next();
  while(!stage.done){
    await progress(...stage.value);
    stage=job.next();
  }
  await progress(84,'同学们陆续来到走廊');
  g.build(stage.value);
  if(touchOnly&&g.status.played===0)g.prefs.quality=0;
  hud=new Hud(ui,g);hud.touch=touchOnly;
  resize();await progress(94,'南门口  ·  郡园电台准备就绪');
  connect();
  if(__DEV__){
    manual=new URLSearchParams(location.search).has('manual');
    Object.assign(window,{g,hud,frame,advance,resizeGame:resize,activate,tickGame:loop});
  }
  g.black=0;g.draw(1/60);hud.paint(0);
  bar.style.setProperty('--progress','100%');
  await waitFrame();loading.hidden=true;ui.focus({preventScroll:true});
  window.ready=true;
  if(!manual)requestAnimationFrame(loop);
}
boot().catch(fail);
