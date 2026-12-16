import {schoolTour} from './tour.js';
import {showcase} from './trailer.js';
import {dormTour} from './dorm.js';

window.prepareRecording=({take,fps,total,seconds,full})=>{
  const {g,hud}=window,W=innerWidth,H=innerHeight,dt=1/fps;
  const view=document.getElementById('view'),ui=document.getElementById('hud');
  const movie=document.createElement('canvas');movie.width=W;movie.height=H;
  const ctx=movie.getContext('2d',{alpha:false});
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=(t,l,h)=>{const q=clamp((t-l)/(h-l));return q*q*(3-2*q)};
  const round=x=>Math.round(x*1000)/1000;
  const Q=Math.PI/2;
  let current=0,clock=0;
  const issues=[],fx=[],samples=[];
  // Route the game's actual WebAudio nodes through an offline sample clock.
  const offline=new OfflineAudioContext(1,48000*seconds,48000);
  const proxy=new Proxy(offline,{get(obj,key){
    if(key==='currentTime')return clock/fps;
    if(key==='resume')return ()=>Promise.resolve();
    const x=Reflect.get(obj,key,obj);return typeof x==='function'?x.bind(obj):x;
  }});
  const native=window.AudioContext;
  window.AudioContext=function(){return proxy};
  try{g.audio.wake()}finally{window.AudioContext=native}
  if(!g.audio.ctx)throw Error('Audio initialization failed');
  // Leave the radio switch on. The encoder mixes its lossless master
  // separately, so only the sound effects feed this offline recording.
  g.audio.radio.disconnect();
  g.audio.wake=()=>{};
  const cue=g.audio.fx.bind(g.audio);
  g.audio.fx=e=>{fx.push([clock,e]);cue(e)};
  g.prefs.quality=2;resizeGame();
  const clean=()=>{g.resetNotes();g.helpLeft=0;g.black=0;g.fixedTime=true;g.pin=null;g.route=[]};
  const place=(x,z,yaw,pitch=.09,first=false,feet=undefined)=>{
    Object.assign(g.p,{x,z,yaw,feet,vx:0,vz:0,vy:0,y:0,ground:true,speed:0,lean:0,steer:0,mode:'foot'});
    g.view.reset(yaw);g.view.first=first;g.view.pitch=pitch;g.view.zoom=1;
    g.updateFocus(true);
  };
  const walk=(x,z,velocity=4.2,vary=false)=>{
    const dx=x-g.p.x-.057*g.p.vx,dz=z-g.p.z-.057*g.p.vz,length=Math.hypot(dx,dz);
    if(length<.008)return {};
    const s=Math.sin(g.view.yaw),c=Math.cos(g.view.yaw);
    const sprint=velocity>4.2,base=sprint?7.7:4.2;
    const speed=clamp(length/(vary?.45:.337),0,Math.min(1,velocity/base)),k=speed/length;
    return {right:(dx*c+dz*s)*k,forward:(dx*s-dz*c)*k,sprint};
  };
  const env={g,hud,ctx,W,H,dt,Q,clamp,ease,round,clean,place,walk,issues,fx};
  const takeFrame=({walk:schoolTour,trailer:showcase,dorm:dormTour})[take](env);
  window.nextFrames=({stop,from,to,stride,fast})=>{
    const jpg=[];
    for(;current<stop;current++){
      const n=clock=current;
      const info=takeFrame(n,n/fps)??{};
      const rendering=!fast&&n>=from&&n<to&&(n%stride===0||n===total-1);
      if(rendering){
        g.draw(dt);hud.paint(g.t);
        ctx.drawImage(view,0,0,W,H);
        ctx.drawImage(ui,0,0,W,H);
        if(info.overlay)info.overlay();
        jpg.push([n,movie.toDataURL('image/jpeg',full?.983:.913).split(',')[1]]);
      }else{
        if(g.screen==='play'&&!g.look&&!g.hoops&&!g.ping&&!(g.transition?.ride||g.liftView>0))g.view.follow(g,dt,g.frameInput||{});
        g.audio.tick(g,dt);
      }
      const p=g.p,v=g.view;
      const floor=g.floor(p.x,p.z);
      if(![p.x,p.z,p.y,p.speed,floor,v.yaw].every(Number.isFinite))throw Error('Invalid pose at '+n);
      if(n%3===0||info.sample)samples.push([n,g.place,...[p.x,p.z,floor,p.speed,v.yaw,v.depth].map(round),
        g.focus?.label,g.screen,g.transition?.ride?.display,g.hero.root.visible,info.tag||'']);
    }
    return jpg;
  };
  window.recordingReport=async()=>{
    clock=total;
    const b=(await offline.startRendering()).getChannelData(0);
    const c=new Int16Array(b.length);
    let peak=0;
    for(let i=0;i<b.length;i++){peak=Math.max(peak,Math.abs(b[i]));c[i]=Math.round(clamp(b[i],-1,1)*32767)}
    const u=new Uint8Array(c.buffer);let binary='';
    for(let i=0;i<u.length;i+=32768)binary+=String.fromCharCode(...u.subarray(i,i+32768));
    return {sound:btoa(binary),samples,peak,fx,issues,seconds,fps,total};
  };
  return [take,W,H,view.width,view.height,ui.width,ui.height];
};
