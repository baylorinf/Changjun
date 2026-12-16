import * as T from 'three';
import {makeKit,contactShadow,surfaceMaterial} from './kit.js';
import {Space} from './physics.js';
import {createPerson} from './people.js';
import {SHOPS,shopDoors} from './street.js';
import {cityDoors} from './city.js';
import {buildCanteen} from './canteen.js';
import {buildLibrary} from './library.js';
import {buildDorm} from './dorm.js';
import {buildMuseum,buildOffice} from './museum.js';
import {buildLabs} from './labs.js';
import {buildGym} from './gym.js';
import {annexDoors} from './annex.js';
import {ramps} from './architecture.js';
import {buildGarage} from './garage.js';
import {buildShop} from './shops.js';
import {buildCityRoom} from './cityRooms.js';
import {archDoor} from './gardenHeight.js';
import {scienceEntry} from './scienceSteps.js';

const half=Math.PI/2;
const dorm=(n)=>Array.from({length:n},(_,i)=>i?'寝室与洗漱区':'寝室与门厅');
const cafeteria=(k,f,v)=>f<4?buildCanteen(k,f,v):buildLibrary(k,f,v);
const gardenPortal={id:'scienceGarden',x:-98,z:-173.351,yaw:0,name:'求真楼 · 木桥侧'};
const archPortal={id:'scienceArch',x:archDoor.x,z:archDoor.z+1.48,yaw:0,name:'求真楼 · 牌坊侧'};

// Door yaw is the direction from the street into the building.
export const schoolDoors=[
  ['dorm1',5.41,-17,half,'学生公寓',buildDorm,0,dorm(12)],
  ['dorm2',7.21,-49,half,'学生宿舍',buildDorm,1,dorm(6)],
  ['food',3.34,-85,half,'食堂 · 图书馆',cafeteria,0,['一楼食堂','二楼食堂','三楼食堂','图书馆 · 自习与借阅','体操馆 · 健美操房']],
  ['office',-64,-129.52,0,'办公楼',buildOffice,0,['来访大厅','教研办公室','校史资料室','教学研讨会议室','小组研讨室','报告厅']],
  ['history',-8.915,-10.21,-half,'校史馆',buildMuseum,0,['校史陈列厅']],
  ['science',scienceEntry.x,scienceEntry.z,scienceEntry.yaw,'科学馆 · 求真楼',buildLabs,0,['科学大厅','阶梯教室','创新实验室','生态标本馆','第四机房','天文地理']],
  ['gym',-54.5,-228,-half,'图强体育馆',buildGym,0,['体育馆大厅','乒乓球房','羽毛球 · 篮球馆']],
  ...ramps.map(({id,x,z,yaw,label})=>[id,x,z,yaw,'地下停车场 · '+label,buildGarage,0,['停车区 · 乒乓球室']]),
].map(([id,x,z,yaw,name,build,variant,floors])=>({id,x,z,yaw,name,build,variant,floors,school:true}));

export function createDoors(){
  const entrance=(d,id,build,variant)=>({...d,id,build,variant,floors:[d.name]});
  const science=schoolDoors.find(d=>d.id==='science');
  const officeNorth={...schoolDoors.find(d=>d.id==='office'),x:-64,z:-150.62,yaw:Math.PI,secondary:true};
  return schoolDoors.concat(annexDoors,officeNorth,
    {...science,...gardenPortal},{...science,...archPortal},
    ...[[16.53,6],[25.5,12],[35.31,19]].map(([x,v],i)=>entrance({x,z:2.42,yaw:0,name:SHOPS[v][0]},'frontshop'+i,buildShop,v)),
    shopDoors.map((d,i)=>entrance(d,'alley'+i,buildShop,d.id)),
    cityDoors.map((d,i)=>entrance(d,'city'+i,buildCityRoom,d.variant))
  );
}

export function fitLights(scene,w,d,isGarage){
  scene.background=new T.Color(isGarage?0x363f49:0xc2dbe3);
  const hemi=new T.HemisphereLight(0xfff5e3,0xf9d7bf,isGarage?1.39:1.82);
  const sun=new T.DirectionalLight(0xffecd5,1.45);
  const fill=new T.DirectionalLight(0xe1efff,.67);
  fill.position.set(4,6,-9);
  sun.position.set(-8,17,9);
  sun.castShadow=true;
  const ext=Math.max(7.8,Math.hypot(w,d)*.53);
  sun.position.setLength(ext*1.62+12);
  Object.assign(sun.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:.3,far:3*ext+18});
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-.00021;sun.shadow.normalBias=.023;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(hemi,sun,sun.target,fill);
}

export function createRoom(door,floor=1,people=true){
  const scene=new T.Scene(),k=makeKit(scene,1904+floor*407+door.variant*219,{terrain:false});
  k.night=0;
  const data=door.build(k,floor,door.variant);
  k.finish();
  const garage=door.id.startsWith('garage');
  const {w,d,spawn,exit,stairs,npcs=[],spots=[]}=data;
  fitLights(scene,w,d,garage);
  const space=new Space(k.obstacles),locals=[];
  const actors=new T.Group();scene.add(actors);
  if(people)for(let i=0;i<npcs.length;i++){
    const [x,z,yaw]=npcs[i],person=createPerson({outfit:(i+floor)%3,variant:(i+door.variant*3+floor)%8});
    person.root.position.set(x,.036,z);person.root.rotation.y=-yaw;
    person.root.add(contactShadow());actors.add(person.root);
    locals.push(person);
  }
  const places=[
    {x:exit[0],z:exit[1],name:'离开'+door.name,label:'出门',action:'exit',icon:'exit',r:1.73}
  ];
  if(garage){
    Object.assign(places[0],{r:3.75,name:'返回院士路',label:'从院士路驶出',via:0});
    places.push({x:data.exit2[0],z:data.exit2[1],name:'返回体育馆',label:'从体育馆侧驶出',action:'exit',icon:'exit',r:3.75,via:1});
    if(stairs)places.push({x:stairs[0],z:stairs[1],name:'返回地面',label:'乘电梯到院士路',action:'exit',icon:'stairs',r:1.8,via:0});
  }
  if(door.id==='office'&&data.exit2){
    places[0].via={...schoolDoors.find(d=>d.id==='office'),tag:'south'};
    places.push({x:data.exit2[0],z:data.exit2[1],via:{tag:'north',id:'office',x:-64,z:-150.62,yaw:Math.PI},action:'exit',name:'办公楼北门',label:'从北门去老校门',r:1.56,icon:'exit'});
  }
  if(data.exitGarden&&floor===1){
    places[0].via={...schoolDoors.find(d=>d.id==='science'),tag:'main'};
    places[0].name='求真楼正门';places[0].label='走到操场一侧';
    places.push({x:data.exitGarden[0],z:data.exitGarden[1],via:{...gardenPortal,tag:'garden'},action:'exit',icon:'exit',name:'求真楼 · 澄池侧门',label:'走到澄池边',r:1.82});
    if(data.exitArch)places.push({x:data.exitArch[0],z:data.exitArch[1],via:{...archPortal,tag:'arch'},action:'exit',icon:'exit',name:'求真楼 · 牌坊侧门',label:'走到长沙府中学堂旁',r:1.28});
  }
  const lifts=data.lifts??(data.lift?[data.lift]:[]);
  if(stairs&&door.floors.length>1){
    if(lifts.length)lifts.forEach((lift,i)=>{
      const name=lifts.length>1?'电梯 '+(i+1):'电梯';
      places.push({x:lift.inside[0],z:lift.inside[1],car:i,name,label:name+' · 选择楼层',action:'stairs',icon:'stairs',r:1.13});
    });
    else places.push({x:stairs[0],z:stairs[1],name:'楼梯',label:'选择楼层',action:'stairs',icon:'stairs',r:1.86});
  }
  spots.forEach((o,i)=>places.push({name:o.label,...o,uid:floorKey(door,floor)+'/'+i,action:'read',icon:'i',r:1.29}));
  if(door.id==='gym'&&floor===3)places.unshift({x:-8.45,z:-8.2,basket:[-8.45,3.05,-12.425],action:'hoops',icon:'ball',name:'罚球挑战',label:'投篮',r:2.17});
  const table=garage?data.table:(door.id==='gym'&&floor===2?[-3.2,0]:null);
  if(table)places.unshift({x:table[0],z:table[1]+2.3,table,action:'pingpong',icon:'ball',name:'五分乒乓球赛',label:'开始对打',r:1.95});
  let room={
    garage,scene,k,space,door,floor,data,lifts,locals,actors,places,
    name:garage?'地下停车场 · B1':door.floors.length>1?(door.id.startsWith('science')?'科学馆 · 求真楼':door.name)+'  '+floor+'F':door.name,
    tick(t,dt){
      for(let i=0;i<locals.length;i++)locals[i].pose({time:t+i*.91,dt,speed:0,phase:t*2+i,turn:Math.sin(t*.92+i)*.071});
      for(const fn of k.animations)fn(t,dt);
    },
    dispose(){
      const preserve=new Set([surfaceMaterial('stone'),surfaceMaterial('asphalt'),contactShadow().material]);
      const items=new Set();
      scene.traverse(o=>{
        if(o.isInstancedMesh)items.add(o);
        if(o.skeleton)items.add(o.skeleton);
        if(o.geometry)items.add(o.geometry);
        const a=Array.isArray(o.material)?o.material:[o.material];
        for(const m of a)if(m&&!preserve.has(m)){
          items.add(m);
          if(m.map)items.add(m.map);
          if(m.alphaMap)items.add(m.alphaMap);
          if(m.normalMap)items.add(m.normalMap);
        }
        if(o.shadow)items.add(o.shadow);
      });
      items.forEach(o=>o.dispose?.());scene.clear();locals.length=0;
    }
  };
  return room;
}

// Changing the entrance should not duplicate a floor, a souvenir or a reward.
export function floorKey(door,floor){
  const id=door.id.startsWith('garage')?'garage':door.id.startsWith('science')?'science':door.id;
  return id+'/'+floor;
}
export class RoomCache{
  constructor(max=3){this.rooms=new Map();this.max=max}
  get(door,floor){
    const key=floorKey(door,floor),rooms=this.rooms;
    const room=rooms.get(key)||createRoom(door,floor);
    rooms.delete(key);rooms.set(key,room);
    while(rooms.size>this.max){
      const first=rooms.keys().next().value;
      rooms.get(first).dispose();rooms.delete(first);
    }
    return room;
  }
}
