import * as T from 'three';
import {createWorld,makeLighting} from './world.js';
import {walkingRoutes,arrivalPoint} from './schoolNavigation.js';
import {schoolNames,stairPose,walkingHeight} from './schoolSteps.js';
import {createPerson} from './people.js';
import {createCar,createBike} from './vehicles.js';
import {createDoors,RoomCache,floorKey} from './rooms.js';
import {garageHeight,garagePitch} from './garage.js';
import {floorAt,incline,heightAt} from './terrain.js';
import {contactShadow} from './kit.js';
import {createPingPong} from './pingpong.js';
import {createBadminton} from './badminton.js';
import {AudioBox} from './audio.js';
import {View,scenic} from './camera.js';
import {createHoops,makeExtras,makeBeacon} from './activities.js';
import {makeCrowd} from './crowd.js';
import {makeSchoolCrowd} from './schoolCrowd.js';
import {chapters,gamePlaces,album,clockWeather,outfits,raceAt,fmtTime,venue} from './routes.js';
import {Space,Navigator,front,axis,dist,point,wrap,angleTo,move,approach,clamp,freshPlayer} from './physics.js';

const PI=Math.PI;
const zeroFloor=()=>0;
const storage='cj.after.school.1';
const blank=()=>({chapter:0,cash:19,cards:[],successes:0,misses:0,best:{},visits:[],won:0,items:[],played:0});
function load(){
  try{return JSON.parse(localStorage.getItem(storage))||{}}catch{return {}}
}
const presets=()=>({...blank(),prefs:{music:true,sound:true,quality:1,outfit:0,showHelp:true}});
function applyPose(p,at){
  p.x=at[0];p.z=at[1];p.yaw=at[2]||0;p.feet=at[3];p.y=p.vx=p.vz=p.vy=p.speed=p.lean=p.steer=0;p.ground=true;p.brake=false;
}
const controls=(type)=>type==='bike'?'单车':type==='car'?'汽车':'步行';
const noControl={forward:0,right:0,sprint:false,jump:false,jumpHeld:false,walk:false,backView:false,panX:0,panY:0};

export class Game {
  constructor(film){
    this.film=film;
    this.view=new View();this.camera=this.view.camera;
    this.world=new T.Scene();this.scene=this.world;
    this.saved={...presets(),...load()};this.prefs={...presets().prefs,...this.saved.prefs};
    this.status={...blank(),...this.saved};
    this.audio=new AudioBox(this.prefs);
    this.p=freshPlayer();this.t=0;this.minute=1013;this.weather=.21;this.fixedTime=false;
    this.room=null;this.cache=new RoomCache();this.overlay=null;
    this.screen='load';this.transition=null;this.free=false;this.mission=true;
    this.toast=null;this.dialog=null;this.notice=null;this.focus=null;
    this.pauseIndex=0;this.mapIndex=0;this.route=[];this.routeDue=0;this.pin=null;
    this.race=null;this.hoops=null;this.ping=null;this.photo=null;this.look=null;
    this.impact=0;this.isPhoto=false;this.hideHud=false;this.selection=0;
    this.selectionMode='story';this.bikeTimer=0;this.black=0;
  }
  build(world=createWorld(this.world)){
    const k=this.k=world;
    this.light=makeLighting(this.world,this.film.renderer,k);
    this.outside=new Space(k.obstacles,k.school.floor);this.space=this.outside;
    this.nav=new Navigator(this.outside,.391,undefined,.5);
    this.walkRoute=walkingRoutes(k.school,this.space,this.nav);
    this.streetFloor=(x,z)=>k.school.floor(x,z,this.p.feet);
    this.floor=this.streetFloor;this.pitch=incline;
    this.doors=createDoors();
    this.places=gamePlaces(this.doors,this.space,k.school);
    this.crowd=makeCrowd(this.world,this.space,this.nav);
    this.academicNPCs=makeSchoolCrowd(this.world,k.school,this.outside);
    this.hero=createPerson({hero:true,outfit:this.prefs.outfit});
    this.heroShadow=contactShadow(1.23,.97);
    this.hero.root.add(this.heroShadow);this.world.add(this.hero.root);
    this.vehicles={};
    for(const [type,model,x,z,yaw] of [['bike',createBike({color:'#f9b82c'}),1.246,37.23,.173],['car',createCar({color:'#0da994'}),-12.93,9.75,PI/2]]){
      const v={type,model,x,z,yaw,room:false,phase:.32};
      this.vehicles[type]=v;this.world.add(model.root);
    }
    this.extras=makeExtras(this.world,this.places);
    this.beacon=makeBeacon();
    this.toTitle();
  }
  save(){
    this.prefs.music=this.audio.music;this.prefs.sound=this.audio.sound;
    this.saved={...this.status,prefs:{...this.prefs}};
    try{localStorage.setItem(storage,JSON.stringify(this.saved))}catch{this.unstored=true}
  }
  fx(name){this.audio.fx(name)}
  say(title,text,seconds=4){this.dialog={title,text,left:seconds}}
  notify(text,seconds=2.08,kind='ok'){this.toast={text,left:seconds,life:seconds,kind}}
  banner(title,text,seconds=3){this.notice={title,text,left:seconds,life:seconds}}
  resetNotes(){this.toast=this.dialog=this.notice=null}
  toTitle(){
    this.cancelActivity();this.resetNotes();this.toOutside();this.screen='title';
    this.selection=0;this.view.first=false;this.black=.9;
    this.p=freshPlayer();
    this.pin=null;this.route=[];this.target=null;
    this.p.mode='bike';applyPose(this.p,[-1.84,19.45,.642]);this.p.phase=1.43;
    this.view.reset(0);this.weather=.38;this.minute=1035;this.titleTime=0;
    this.vehicles.car.x=-13.09;this.vehicles.car.z=9.33;this.vehicles.car.room=false;
    this.vehicles.bike.room=false;
  }
  start(free=false){
    this.cancelActivity();this.resetNotes();this.toOutside();
    this.p=freshPlayer();this.prefs.outfit%=3;
    this.free=free;this.screen='play';this.pin=null;this.routeDue=0;
    this.minute=1015;this.weather=clockWeather(this.minute);this.fixedTime=false;
    this.view.reset(0);this.view.first=false;this.view.zoom=1;
    this.autosave=0;this.black=1;this.hideHud=false;this.helpLeft=14;
    Object.assign(this.vehicles.bike,{room:false,x:1.284,z:37.72,yaw:.338});
    Object.assign(this.vehicles.car,{room:false,x:-13.29,z:9.43,yaw:PI/2});
    if(free||this.status.chapter>=chapters.length){
      this.free=true;
      this.banner('自由探索','南门口  /  长郡中学');
      this.say('放学了','按 M 打开地图。教学楼直接走入，其他入口按 E。',6.2);
    }else{
      this.banner('郡园电台','第 '+String(this.status.chapter+1).padStart(2,'0')+' 段  ·  '+chapters[this.status.chapter][0],2.51);
      this.say('电台来信',this.status.chapter===0?'今晚七点零四分，想播一段放学后的长郡。第一站，巷口的糖油坨坨。':chapters[this.status.chapter][1],5.7);
    }
    this.status.played++;this.save();this.fx('start');
    this.updateFocus(true);
  }
  get story(){return !this.free&&this.status.chapter<chapters.length}
  get activity(){return this.ping||this.hoops||this.race}
  get schoolArea(){
    const p=this.p;
    if(this.room||p.mode!=='foot'||!this.k)return null;
    return this.k.school.locate(p.x,p.z,p.feet);
  }
  get place(){
    const a=this.schoolArea;
    if(!a)return venue(this.p,this.room);
    const name=a.link?(a.idx===1?'一二教连廊':'三四教连廊'):schoolNames[a.idx];
    return name+'  '+(a.f+1)+'F'+(a.stairs?' · 楼梯':'');
  }
  get modeText(){return controls(this.p.mode)}
  get objective(){
    if(!this.story)return null;
    if(this.room?.garage&&this.status.chapter===5)return this.room.places.find(q=>q.action==='pingpong');
    if(this.room)return this.room.places.find(q=>q.action==='exit');
    return this.places.objectives[this.status.chapter];
  }
  get priority(){return this.race?.target||this.pin||this.objective}
  get guide(){
    const goal=this.priority;
    return goal&&this.lastTarget===goal&&this.floorHint&&this.route.find(q=>q.f!==undefined)||goal;
  }
  get drive(){return this.room?this.room.garage:!this.schoolArea?.f&&!this.schoolArea?.stairs}
  get activePlaces(){
    if(this.room)return this.story&&this.status.chapter===1?this.room.places:this.room.places.filter(o=>o.action!=='lesson');
    const {objectives,extras,cards,doorSpots}=this.places;
    const a=this.schoolArea;
    const local=a?this.k.school.spots.filter(o=>(o.action!=='lesson'||this.story&&this.status.chapter===1)&&Math.abs(o.y-a.y)<1.65):[];
    return [objectives[2],objectives[3],objectives[4],...extras,...cards.filter(q=>!this.status.cards.includes(q.index)),...doorSpots,...local];
  }
  advance(action){
    if(!this.story||this.objective?.action!==action)return false;
    const id=this.status.chapter++;
    this.status.cash+=id===6?104:8;this.fx('complete');this.pin=null;
    this.banner(id===6?'节目已播出':'录音已收好',chapters[id][0]+'   /   '+(id+1)+' · 07',2.41);
    this.say('郡园电台',chapters[id][2],5.4);
    if(id===6){
      this.minute=1144;this.weather=2;this.fixedTime=true;
      this.free=true;this.audio.music=true;
      if(this.audio.song){
        const ctx=this.audio.ctx;
        const old=this.audio.song,n=ctx.createBufferSource();n.buffer=old.buffer;n.loop=true;n.connect(this.audio.radio);old.stop();n.start();this.audio.song=n;
      }
    }
    this.routeDue=0;this.save();return true;
  }
  toOutside(){
    this.liftView=0;
    this.room=null;this.scene=this.world;this.space=this.outside;this.floor=this.streetFloor;this.pitch=incline;this.p.feet=undefined;
    if(this.hero)this.world.add(this.hero.root);
    this.pin=null;this.focus=null;this.route=[];this.routeDue=0;
  }
  queue(fn,title=''){
    if(this.transition)return;
    this.transition={t:0,fn,title};
    this.look=null;this.dialog=null;
  }
  enter(door,floor=1,switchFloor=false){
    if(this.activity||this.transition)return;
    if(!door)return;
    const garage=door.id.startsWith('garage');
    const liftIndex=switchFloor&&this.room?this.room.lifts.findIndex(l=>l.isInside(this.p)):-1;
    const ride=liftIndex>=0,lift=ride&&this.room.lifts[liftIndex];
    if(this.p.mode!=='foot'&&!garage)this.leaveVehicle(true);
    this.fx(ride?'lift':'open');
    this.liftView=0;
    this.queue(()=>{
      const room=this.cache.get(door,floor);
      this.room=room;this.scene=room.scene;this.space=room.space;
      room.data.bindExterior?.(this);this.p.feet=undefined;
      this.floor=garage?garageHeight:zeroFloor;this.pitch=garage?garagePitch:zeroFloor;
      room.scene.add(this.hero.root);
      this.outdoorDoor=door;
      const spawn=door.id==='garage2'?room.data.spawn2:floor===1&&door.arrival?door.arrival:room.data.spawn;
      const stairs=room.data.stairs;
      let at=spawn;
      for(const car of room.lifts)car.reset(false);
      if(ride&&room.lifts.length){
        this.liftIndex=room.lifts[liftIndex]?liftIndex:0;
        at=room.lifts[this.liftIndex].inside;
        this.liftView=.62;
        this.fx('arrive');
      }else if(switchFloor&&stairs){
        const pos=this.space.freeNear(stairs[0],stairs[1]-.75,.364,0,1.23);
        if(pos)at=[pos.x,pos.z,0];
      }else if(door.tag==='wc'&&room.data.washroomSpawn)at=room.data.washroomSpawn;
      else if(door.id==='scienceGarden'&&floor===1&&room.data.arrivalGarden)at=room.data.arrivalGarden;
      else if(door.id==='scienceArch'&&floor===1&&room.data.arrivalArch)at=room.data.arrivalArch;
      else if(floor===1&&door.secondary&&!door.arrival&&room.data.arrival2)at=room.data.arrival2;
      applyPose(this.p,at);this.view.reset(this.p.yaw,true);
      this.view.zoom=1;
      if(this.p.mode!=='foot')this.vehicles[this.p.mode].room=garage;
      this.pin=null;this.route=[];this.routeDue=0;
      this.focus=null;this.nearby=null;
      const key=floorKey(door,floor);
      if(!this.status.visits.includes(key)){
        this.status.visits.push(key);this.status.cash+=1;this.save();
      }
      this.notify(room.name+'    '+(garage?'B1 双向通行':door.floors.length>1?door.floors[floor-1]:''));
      this.helpLeft=4;
      if(garage&&this.story&&this.status.chapter===5)this.say('郡园电台','到乒乓球室打一场，把最后一段球声录下来。',4.05);
    },garage?'地下停车场':door.name+'  '+floor+'F');
    if(ride){
      this.liftIndex=liftIndex;
      const from=this.room.floor,travel=Math.abs(floor-from);
      applyPose(this.p,lift.inside);
      this.view.reset(this.p.yaw,true);
      this.focus=null;this.frameInput=noControl;
      this.transition.ride={from,to:floor,duration:1.15+.414*travel};
    }
  }
  exit(via){
    if(!this.room)return;
    let d=via?.tag?via:this.outdoorDoor;
    if(this.room.garage)d=this.doors.find(o=>o.id===(via===1?'garage2':'garage'));
    this.fx('open');
    this.queue(()=>{
      const p=this.p;
      this.toOutside();
      if(p.mode!=='foot')this.vehicles[p.mode].room=false;
      const f=front(d.yaw),delta=p.mode==='car'?2.73:.51;
      const q=this.space.freeNear(d.x-f.x*delta,d.z-f.z*delta,p.mode==='car'?1.12:.379,0,3.3)||d;
      applyPose(p,[q.x,q.z,d.yaw+PI]);
      this.view.reset(p.yaw);this.notify('回到'+this.place);
    },'返回校园');
  }
  travel(spot){
    if(!spot||this.activity||this.transition)return;
    if(spot.action!=='walk'&&spot.door&&spot.door.school){
      this.screen='play';this.enter(spot.door);return;
    }
    const exact=spot.action==='walk'?arrivalPoint(this.k.school,this.outside,spot):null;
    if(spot.action==='walk'&&!exact){this.notify('这里太挤，换个地方试试');return}
    this.screen='play';this.queue(()=>{
      if(this.p.mode!=='foot')this.leaveVehicle(true);
      if(this.room)this.toOutside();
      const p=this.p,yaw=spot.yaw||0,f=front(yaw);
      const at=exact||this.space.freeNear(spot.x-f.x*1.29,spot.z-f.z*1.29,.419,0,5)||spot;
      applyPose(p,[at.x,at.z,yaw,at.y]);this.view.reset(yaw);this.pin=null;
      this.notify('已到达  '+(spot.name||this.place));this.fx('mark');this.routeDue=0;
    },spot.name);
  }
  changeOutfit(i=(this.prefs.outfit+1)%3){
    this.prefs.outfit=i;this.hero.setOutfit(i);this.save();
    if(this.screen==='play')this.notify('换上'+outfits[i]);
    this.fx('select');
  }
  callVehicle(type,ride=false){
    if(!this.drive||this.transition||this.activity)return;
    const p=this.p;
    if(p.mode!=='foot')this.leaveVehicle(true);
    const car=type==='car',yaw=this.view.yaw,r=car?1.13:.47;
    const f=front(yaw);
    let at;
    const options=car?[[2.44,1.55],[-2.44,1.55],[0,3.2],[2.74,0],[-2.74,0]]:[[1.17,.61],[-1.17,.61],[0,1.78],[1.51,.76]];
    if(ride)options.unshift([0,0]);
    for(const [x,z] of options){
      const o=axis(yaw,x,z);
      const a=point(o.x+p.x,o.z+p.z);
      if([car?-1.14:-.49,0,car?1.14:.49].every(t=>this.space.clear(a.x+t*f.x,a.z+t*f.z,r))){at=a;break}
    }
    at||=this.space.freeNear(p.x,p.z,car?1.99:.83,car?2.29:1.15,13.5);
    if(!at){this.notify('这里太挤，去开阔的地方叫车');return}
    const v=this.vehicles[type];Object.assign(v,at,{yaw,room:!!this.room,phase:0});
    if(ride){this.board(v);return}
    this.fx(car?'horn':'bell');
    this.notify(controls(type)+'已到  ·  F 上车');
    this.focus=null;
  }
  nearestVehicle(){
    if(!this.drive)return;
    return Object.values(this.vehicles).filter(v=>v.room===!!this.room&&dist(v,this.p)<(v.type==='car'?3.91:2.61)).sort((a,b)=>dist(this.p,a)-dist(this.p,b))[0];
  }
  board(v=this.nearestVehicle()){
    if(!v){this.notify('靠近载具按 F  ·  R 叫单车  ·  G 叫汽车');return}
    this.p.mode=v.type;applyPose(this.p,[v.x,v.z,v.yaw]);
    this.p.phase=v.phase;this.view.reset(v.yaw);
    this.p.energy=1;this.fx(v.type);this.helpLeft=7;
  }
  leaveVehicle(silent=false){
    const p=this.p;if(p.mode==='foot')return;
    const type=p.mode,v=this.vehicles[type],car=type==='car';
    Object.assign(v,{x:p.x,z:p.z,yaw:p.yaw,phase:p.phase,room:!!this.room});
    let pos;
    for(const [side,fwd] of [[-1,0],[1,0],[0,1],[0,-1]]){
      const o=axis(p.yaw,side*(car?1.54:.853),fwd*(car?2.68:1.68));
      if(this.space.clear(p.x+o.x,p.z+o.z,.36)){pos=point(p.x+o.x,p.z+o.z);break}
    }
    pos||=this.space.freeNear(p.x,p.z,.38,car?1.6:.85,2.69)||point(p.x,p.z);
    p.mode='foot';applyPose(p,[pos.x,pos.z,p.yaw]);this.view.reset(p.yaw);
    if(!silent)this.fx(car?'open':'bike');
  }
  toggleVehicle(){
    if(!this.drive||this.activity)return;
    if(this.p.mode!=='foot')this.leaveVehicle();else this.board();
  }
  setClock(){
    const m=this.minute;
    this.minute=m<1000?1010:m<1092?1098:m<1139?1153:942;
    this.fixedTime=true;
    this.notify(this.minute<1000?'午后':this.minute<1092?'放学时分':this.minute<1139?'日落':'夜游郡园');
    this.fx('select');
  }
  openMap(){
    if(this.activity||this.transition)return;
    if(this.screen==='map'){this.screen='play';return}
    this.screen='map';this.mapIndex=0;this.mapPage=0;this.mapHover=null;
    this.fx('select');
  }
  openPause(){
    if(this.transition)return;
    if(this.screen==='play'){this.pauseIndex=0;this.screen='pause'}
    else if(this.screen!=='title'&&this.screen!=='load'){this.screen='play';this.helpLeft=2.6}
    this.fx('select');
  }
  setPin(o){
    const cancel=o===this.pin;
    this.pin=cancel?null:o;this.routeDue=0;this.screen='play';
    this.updateFocus(true);
    if(cancel)this.notify('已取消标记');
    else if(this.pin)this.notify('导航到  '+this.pin.name);
    this.fx('mark');
  }

  startRace(spot){
    const city=spot.action==='city',p=this.p;
    if(city&&p.mode!=='car')this.callVehicle('car',true);
    if(!city&&p.mode==='car')this.leaveVehicle(true);
    if(city&&p.mode!=='car')return;
    applyPose(p,[spot.x,spot.z,spot.yaw]);
    this.view.reset(p.yaw);p.energy=1;
    this.resetNotes();this.race=raceAt(spot,p.mode);
    this.route=[];this.pin=null;this.fx('count');this.helpLeft=0;
  }
  finishRace(){
    const r=this.race;if(!r)return;
    const before=this.status.best[r.key];
    const best=!before||r.time<before;
    if(best)this.status.best[r.key]=r.time;
    this.status.cash+=r.city?28:12;
    this.race=null;this.routeDue=0;
    if(!this.advance(r.city?'city':'track'))this.fx('complete');
    this.banner(best?'个人新纪录':'冲过终点',r.description+'    '+fmtTime(r.time),4);
    this.save();
  }
  startBall(spot){
    if(this.p.mode!=='foot')this.leaveVehicle(true);
    this.resetNotes();applyPose(this.p,[spot.x,spot.z,spot.yaw||0]);this.view.reset(this.p.yaw);
    this.hero.root.visible=true;this.pin=null;
    if(spot.action==='pingpong'||spot.action==='badminton'){
      const game=spot.action==='badminton'?createBadminton:createPingPong;
      this.ping=game({scene:this.scene,hero:this.hero,center:spot.table,camera:this.camera,fx:s=>this.fx(s)});
    }else{this.hoops=createHoops(spot,this)}
    this.fx('start');
  }
  cancelActivity(){
    if(this.ping){this.ping.dispose();this.ping=null}
    if(this.hoops){this.hoops.dispose();this.hoops=null}
    this.look=null;this.race=null;this.endPing=null;
    this.routeDue=0;this.view.reset(this.p.yaw,!!this.room);
    this.focus=null;this.helpLeft=0;
  }
  action(){
    const o=this.focus;
    if(!o||this.activity||this.transition){
      if(!o&&!this.activity)this.notify('靠近门口或标记后再按 E');
      return;
    }
    const p=this.p;
    switch(o.action){
      case 'enter':this.enter(o.door);break;
      case 'exit':this.exit(o.via);break;
      case 'stairs':
        this.screen='floors';this.selection=this.room.floor-1;this.fx('select');break;
      case 'wash':
        if(o.tap&&typeof o.tap==='object')o.tap.left=1.63;
        this.fx('tap');p.energy=1;this.notify('洗好了手   /   体力恢复');break;
      case 'chat':
        if(o.person){o.person.wave=1.43;this.say(o.person.say[0],o.person.say[1],4.32)}
        this.fx('select');break;
      case 'tape':case 'lesson':
        this.advance(o.action);break;
      case 'card':
        if(!this.status.cards.includes(o.index)){
          this.status.cards.push(o.index);this.status.cash+=3;
          this.say('明信片  '+this.status.cards.length+' / '+album.length+'  ·  '+o.name,o.text,4.1);
          this.fx('pickup');this.save();
          if(this.status.cards.length===album.length){this.banner('收集完成','十二张郡园明信片');this.fx('complete')}
        }break;
      case 'read':{
        const newItem=!this.status.items.includes(o.uid);
        if(newItem){this.status.items.push(o.uid);this.status.cash+=2;this.save()}
        this.say(o.label+(newItem?'   +2':' '),o.text||o.label,5.77);
        this.fx(newItem?'pickup':'select');break;
      }
      case 'minyuan':case 'jueyuan':case 'pond':case 'arch':case 'street':case 'avenue':case 'bridge':case 'radio':
        if(this.p.mode!=='foot')this.leaveVehicle(true);
        this.look={...scenic[o.action],t:0,limit:o.action==='radio'?7.4:4.61,title:o.name};
        this.fx('photo');this.advance(o.action);break;
      case 'hoops':case 'pingpong':case 'badminton':this.startBall(o);break;
      case 'track':case 'city':this.startRace(o);break;
    }
  }
  updateFocus(force=false){
    if(this.activity||this.look){this.focus=null;return}
    let nearest=1e5,target=null;
    const p=this.p,goal=this.objective;
    const inspect=(o,bonus=0)=>{
      const d=dist(o,p);
      if(o.action==='walk'||d>o.r)return;
      if(!this.room&&Math.abs((o.y??this.k.school.floor(o.x,o.z))-this.floor(p.x,p.z))>1.44)return;
      if(o.car!=null&&o.action==='stairs'&&!this.room.lifts[o.car].isInside(p))return;
      const score=d/o.r-bonus;
      if(score<nearest){nearest=score;target=o}
    };
    for(const o of this.activePlaces)inspect(o);
    if(goal)inspect(goal,3.21);
    if(!target&&this.nearby&&p.mode==='foot'&&(this.nearby.school||!(this.schoolArea?.f||this.schoolArea?.stairs)))
      target={...this.nearby,person:this.nearby,action:'chat',label:'和同学打招呼',icon:'chat'};
    this.focus=target;
    if(this.pin&&dist(p,this.pin)<(this.room?.93:this.pin.action==='walk'?.82:1.85)&&
      (this.room||(!this.schoolArea?.stairs&&Math.abs((this.pin.y??this.k.school.floor(this.pin.x,this.pin.z))-this.floor(p.x,p.z))<1.37))){
      this.pin=null;this.notify('已到达目的地');this.routeDue=0;
    }
    const to=this.priority;
    if(!to){this.route=[];this.floorHint=null;return}
    if(force||this.t>this.routeDue||to!==this.lastTarget){
      if(this.route.length===0||this.lastTarget!==to||dist(p,this.route[0])>.86||force||this.schoolArea?.stairs){
        const room=this.room;
        if(room&&!room.nav){
          const halfW=room.data.w*.5+1,halfD=room.data.d*.5+1;
          room.nav=new Navigator(this.space,.352,{west:-halfW,east:halfW,north:-halfD,south:halfD},room.garage?.37:.149);
        }
        const result=room?{path:room.nav.path(p,to)}:this.walkRoute(p,to,this.schoolArea);
        const nav=result.path;
        this.floorHint=result.hint||null;
        this.route=nav.length?nav:[point(p.x,p.z),point(to.x,to.z)];
      }
      this.routeDue=this.t+(this.schoolArea?.stairs?.12:.385);this.lastTarget=to;
    }
  }
  updatePlayer(dt,u){
    const p=this.p;
    if(this.ping){
      const ping=this.ping;
      ping.update(dt,this.t,u);
      const hud=ping.hud();
      if(hud.done){
        this.endPing=(this.endPing||0)+dt;
        if(this.endPing>1.28){
          this.cancelActivity();
          const badminton=hud.kind==='badminton';
          if(hud.won){
            if(badminton)this.status.shuttle=(this.status.shuttle||0)+1;else this.status.won++;
            this.status.cash+=18;
          }
          if(badminton||!this.advance('pingpong'))this.fx(hud.won?'complete':'miss');
          this.banner(hud.won?'拿下比赛':'下次再战',(hud.sport||'乒乓球')+'    '+hud.us+'  :  '+hud.them,3.1);this.save();
        }
      }
      return;
    }
    if(this.hoops){
      const game=this.hoops;game.update(dt,u.jump);
      const {good,done}=game.hud;
      if(done){
        this.cancelActivity();
        if(good){this.status.cash+=6;if(!this.advance('hoops'))this.notify('空心入网    +6')}
        else this.notify('差一点，按 E 再试一次',2.83,'warm');
        this.save();
      }
      return;
    }
    if(this.look){
      this.look.t+=dt;
      if(this.look.t>=this.look.limit||this.look.t>.72&&(u.jump||u.forward||u.right))this.look=null;
      return;
    }
    const race=this.race;
    if(!race||race.time>=0){
      if(u.jump&&p.mode==='foot'&&p.ground)this.fx('jump');
      if(!this.room){
        p.feet=this.floor(p.x,p.z);
        const a=this.schoolArea;
        if(a?.stairs)u.stair=true;
      }
      const hit=move(p,this.space,u,dt,this.view.yaw);
      if(!this.room){
        const area=this.schoolArea;
        p.feet=area?.y??undefined;
        if(area&&!area.stairs){
          const key='school'+(area.idx+1)+'/'+(area.f+1);
          if(!this.status.visits.includes(key)){
            this.status.visits.push(key);this.status.cash++;
            if(area.idx===0&&this.story&&this.status.chapter===1)this.say('抱朴楼 · 102','沿着觉园旁的走廊走，磁带放在讲桌上。',4);
          }
        }
      }
      if(hit>3.3&&this.impact<this.t&&p.mode!=='foot'){
        this.fx('impact');this.view.shake=clamp(hit*.006,.024,.118);this.impact=this.t+.45;
      }
      if(this.room?.garage&&p.mode==='car'&&Math.abs(p.speed)>9.8)p.speed=approach(p.speed,9.8,17,dt);
    }
    if(race&&race.tick(p,dt,id=>this.fx(id)))this.finishRace();
    if(!race&&this.room?.garage&&p.mode==='car'&&Math.abs(p.speed)<.36){
      const bays=this.room.data.bays||[];
      const ok=bays.some(b=>Math.hypot(p.x-(b.x??b[0]),p.z-(b.z??b[1]))<1.09);
      if(ok&&!this.status.items.includes('parking')){
        this.status.items.push('parking');this.status.cash+=15;
        this.fx('pickup');this.banner('停得漂亮','地下车库  ·  停车入位    +15');this.save();
      }
    }
    if(!this.fixedTime){
      this.minute+=dt*.344;
      if(this.minute>=1230)this.minute=940;
    }
    this.weather=approach(this.weather,clockWeather(this.minute),3.03,dt);
    this.autosave-=dt;
    if(this.autosave<=0){this.autosave=20;this.save()}
  }
  step(dt,raw={}){
    const u={...noControl,...raw};
    if(this.screen==='title'){this.t+=dt;this.titleTime+=dt;this.black=Math.max(0,this.black-dt*1.23);return}
    if(this.transition){
      const a=this.transition;
      a.t+=dt;
      if(a.ride){
        this.t+=dt;
        const {from,to,duration}=a.ride,progress=clamp((a.t-.5)/(duration-.76),0,1);
        const display=Math.round(from+(to-from)*progress);
        if(display!==a.ride.display){
          a.ride.display=display;
          this.room.lifts[this.liftIndex].indicator?.(display,to);
        }
        for(const lift of this.room.lifts)lift.update(this.p,dt,true);
      }
      if(a.t>=(a.ride?.duration??.19)){
        this.transition=null;this.black=a.ride?0:1;
        a.fn();this.updateFocus(true);
      }
      return;
    }
    if(this.screen!=='play')return;
    this.t+=dt;this.helpLeft=Math.max(0,this.helpLeft-dt);
    this.black=Math.max(0,this.black-2.43*dt);
    for(const k of ['toast','dialog','notice'])if(this[k]&&(this[k].left-=dt)<=0)this[k]=null;
    this.updatePlayer(dt,u);
    if(this.room?.lifts.length){
      for(const lift of this.room.lifts)lift.update(this.p,dt);
      if(this.liftView>0){
        this.liftView-=dt;
        if(this.liftView<=0)this.view.cut=true;
      }
    }
    this.updateFocus();
    this.frameInput=u;
  }
  actors(dt){
    const p=this.p,t=this.t,room=this.room;
    const inGarage=!!room?.garage;
    if(!room){
      this.nearby=this.crowd.tick(t,dt,p,this.k.night,this.prefs.quality);
      this.nearby=this.academicNPCs(t,dt,p,this.schoolArea,this.prefs.quality,this.camera)||this.nearby;
    }else room.tick(t,dt);
    this.extras(t,this.status,p,room,!this.hideHud&&!this.look&&!this.activity&&this.screen==='play',this.story);
    const ride=p.mode==='bike',foot=p.mode==='foot';
    if(!this.ping){
      const area=this.schoolArea;
      const ground=(walkingHeight(area)??this.floor(p.x,p.z))+.038;
      const root=this.hero.root;
      root.position.set(p.x,ground+p.y,p.z);
      root.rotation.set(ride?this.pitch(p.x,p.z,p.yaw):0,-p.yaw,ride?p.lean:0,'YXZ');
      this.heroShadow.visible=foot&&!this.hoops;
      this.heroShadow.position.y=.038-p.y;
      if(this.hoops)root.visible=true;
      this.hero.pose({time:t,dt,speed:Math.abs(p.speed),phase:p.phase,ride,turn:p.lean,
        steer:p.steer,stride:p.stride,stair:stairPose(this.k.school.stairs,area,p,root.position.y),
        sports:!!this.hoops,air:clamp(p.y*2.1,0,1),shoot:this.hoops?.hud.shot||0});
    }
    for(const v of Object.values(this.vehicles)){
      const model=v.model,root=model.root,rider=p.mode===v.type;
      if(rider)Object.assign(v,{x:p.x,z:p.z,yaw:p.yaw,phase:p.phase,room:inGarage});
      const show=(room?inGarage&&v.room:!v.room);
      root.visible=show;
      if(!show)continue;
      if(root.parent!==this.scene)this.scene.add(root);
      const h=room?this.floor(v.x,v.z):this.k.school.floor(v.x,v.z);
      root.position.set(v.x,h+.041,v.z);
      root.rotation.set(this.pitch(v.x,v.z,v.yaw,v.type==='car'?3.12:1.38),-v.yaw,rider?p.lean:0,'YXZ');
      model.pose({time:t,dt,speed:rider?p.speed:0,phase:v.phase,steer:rider?p.steer:0,brake:rider&&p.brake,
        night:inGarage||this.weather>1.24,rider});
    }
  }
  draw(dt=1/60){
    const v=this.view,c=v.camera,p=this.p,title=this.screen==='title';
    if(title){
      const a=this.titleTime,e=Math.cos(a*.181),s=Math.sin(a*.192);
      v.shot([-3.72+.406*s,1.315+.137*e,23.03+.322*e],[-6.216+.25*s,2.761,.93],48.25+.812*s,heightAt,.017);
      this.hero.root.visible=true;
    }else if((this.transition?.ride||this.liftView>0)&&this.room?.lifts[this.liftIndex]){
      const [x,z,yaw]=this.room.lifts[this.liftIndex].inside,dir=front(yaw);
      const vibration=this.transition?.ride?.duration?Math.sin(this.t*19)*.009:0;
      v.shot([x-dir.x*.266,1.587+vibration,z-dir.z*.266],[x+dir.x*1.98,1.418+vibration,z+dir.z*1.98],76,zeroFloor);
      this.hero.root.visible=false;
    }else if(this.look){
      const {eye,at,fov,t}=this.look;
      v.shot([eye[0]+Math.sin(t*.43)*.68,eye[1]+t*.041,eye[2]-.189*t],at,fov-.72*t);
      this.hero.root.visible=this.look.title==='长郡中学';
    }else if(this.hoops){
      const s=this.hoops.hud;
      const offset=axis(p.yaw,.914,-2.92),to=axis(p.yaw,0,3.31);
      v.shot([p.x+offset.x,1.77+s.shot*.33,p.z+offset.z],[p.x+to.x,1.79+s.shot*.7,p.z+to.z],57,this.floor);
    }else if(!this.ping)v.follow(this,dt,this.frameInput||noControl);
    const target=title||this.look||this.ping||this.hoops||this.hideHud||this.transition||this.liftView>0?null:this.guide;
    const y=target?(target.y??(this.room?this.floor(target.x,target.z):this.k.school.floor(target.x,target.z))):0;
    this.beacon.update(this.scene,target,this.t,p,y,v.yaw);
    if(!this.room){
      this.k.school.update(c,p,this.floor(p.x,p.z));
      this.light(c,p.x,p.z,this.t,this.weather,this.schoolArea);
      for(const anim of this.k.animations)anim(this.t,dt);
    }
    this.actors(dt);
    c.updateMatrixWorld();
    this.film.paint(this.scene,c,{time:this.t,weather:this.room?0:this.weather,inside:!!this.room,motion:clamp((Math.abs(p.speed)-8)*.04,0,.93)});
    this.audio.tick(this,dt);
  }
}
