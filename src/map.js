import {blocks} from './campus.js';
import {cityBlocks} from './city.js';
import {annexBlocks} from './annex.js';
import {clamp,dist} from './physics.js';
import {canvas} from './kit.js';
import {schoolNames as wingName,stepPoint} from './schoolSteps.js';

const ink='#0f1927',yellow='#ffcc49',mint='#6ae6ca';
const scale=6;
export const mapBounds={x:-171,z:-297,w:296,d:397};
const b=mapBounds;
const area=(c,x,z,w,d,color)=>{c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d)};
function path(c,nodes,color,width){
  if(nodes.length<2)return;
  c.lineWidth=width;c.strokeStyle=color;
  c.beginPath();
  for(let i=0;i<nodes.length;i++){
    let p=nodes[i];i?c.lineTo(p.x,p.z):c.moveTo(p.x,p.z);
  }
  c.stroke();
}
function disc(c,x,y,r,fill,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
const dotColor=q=>({food:'#eb9966',shop:'#859caf',ball:'#ff8c53',card:'#71d6ed',door:'#85c2ca',park:'#55bdf4',story:yellow,flag:'#e682ce',music:'#e692b4',camera:'#dcd3ce',i:'#efd376',exit:'#50d99b',stairs:'#79c6f5',wc:'#d59cfc'}[q.icon]||mint);
const drawPlayer=(c,x,z,yaw,s)=>{
  c.save();c.translate(x,z);c.rotate(yaw);c.scale(s,s);
  c.beginPath();c.moveTo(0,-10.4);c.lineTo(7.7,8.1);c.lineTo(0,4.67);c.lineTo(-7.7,8.1);c.closePath();
  c.strokeStyle='#09161d';c.lineWidth=4;c.lineJoin='round';c.stroke();c.fillStyle='#fbf9e9';c.fill();
  c.restore();
};

function topography(g){
  return canvas(b.w*scale,b.d*scale,(c)=>{
    c.scale(scale,scale);c.translate(-b.x,-b.z);
    c.fillStyle='#263544';c.fillRect(b.x,b.z,b.w,b.d);
    c.fillStyle='#435761';c.beginPath();
    for(const [x,z] of [[-64,0],[44,0],[44,-62],[36,-62],[36,-269],[-141,-269],[-141,-96],[-107,-96],[-107,-76],[-64,-76]])c.lineTo(x,z);
    c.closePath();c.fill();
    const road='#88999e';
    for(const [x,z,w,d] of [[0,40,9.8,83],[-78.2,10.5,156,7],[53,13,103,7],[-102,47,10,72],[102,-99,12,373],[-153,-134,11.8,302],[-26,-280,256,10.5],[-.5,82,204,11],[-108,-42,82,8],[-102,-32,8,85],[67,-83,8,185]])area(c,x,z,w,d,road);
    for(const [x,z,w,d] of cityBlocks)area(c,x,z,w,d,'#132331');
    for(const s of [-1,1])area(c,s*26.6,46.4,43,56,'#1a2a39');
    area(c,-.22,-59,10.8,119,'#a8aeaa');
    area(c,-18,-119,56,8,'#9fa8a7');area(c,-45.1,-185,7.1,140,'#9fa8a7');
    area(c,-16.29,-20,21,4,'#889c9a');
    // Leave the paved path around each bed and show the opening at the stone.
    for(const [i,x,z,w,d] of [[0,-37.64,-36,18.26,9.86],[1,-110.856,-127.291,27.64,9.14]]) {
      area(c,x,z,w+6.7,d+8.1,'#657978');
      c.beginPath();
      if(i)c.roundRect(x-w/2,z-d/2,w,d,2.06);
      else c.ellipse(x,z,w/2,d/2,0,0,Math.PI*2);
      c.fillStyle='#31715e';c.fill();
      c.strokeStyle='#559170';c.lineWidth=.4;c.stroke();
      const trees=i?[[-10.92,-.75,2.46],[-6.98,.56,2.73],[-3.41,.72,2.2],[3.87,-.64,2.73],[7.24,-2.07,1.28]]:
        [[-5.96,-.78,2.41],[5.85,-1.64,2.44],[-3.91,.86,1.62],[3.8,.73,1.63]];
      for(const [u,v,r] of trees)disc(c,x+u,z+v,r,'#285b4f','#4a8c6a',.27);
      if(i)area(c,x+10.86,z,.82,3.17,'#919d92');
      else{
        area(c,x,z-1.93,9.04,.54,'#b6ae91');
        for(let j=0;j<7;j++)area(c,x-.3,z+4.55-j*.46,1.29,.32,'#afaf98');
      }
    }
    area(c,-29,-97,42,35,'#327c99');
    area(c,-69.5,-95.5,32,38,'#3d82a3');area(c,-96.25,-84.5,21.5,16,'#3d82a3');
    area(c,-69.5,-118.3,32,7.6,'#98a5ab');
    for(const x of [-80.5,-73.5,-66.5,-59.5])area(c,x,-118.3,1.52,2.74,'#2d618c');
    c.strokeStyle='#86bed0';c.lineWidth=.39;
    for(const x of [-77.5,-61.5])for(let i=0;i<5;i++){
      const z=-110.7+i*7.6;
      c.strokeRect(x-6.7,z-3.05,13.4,6.1);area(c,x,z,.36,6.1,'#275774');
    }
    for(let i=0;i<3;i++){
      const x=-103.42+i*7.16;
      c.strokeRect(x-3.05,-91.2,6.1,13.4);area(c,x,-84.5,6.1,.36,'#275774');
    }
    for(const x of [-18,-37.6]){
      c.strokeStyle='#87ae9e';c.lineWidth=.6;c.strokeRect(x-8.55,-111.73,17.1,29.01);
      c.strokeRect(x-8.55,-97.2,17.1,.21);c.beginPath();c.arc(x,-97.2,2.7,0,Math.PI*2);c.stroke();
    }
    c.beginPath();c.ellipse(-103.46,-162,20.32,4.92,0,0,Math.PI*2);
    c.fillStyle='#367d9a';c.fill();c.lineWidth=.69;c.strokeStyle='#224754';c.stroke();
    area(c,-98,-161.73,2.8,10.5,'#bda17d');area(c,-85.4,-162.25,4.3,5.44,'#bda17d');
    disc(c,-101.7,-167.5,1.65,'#795947','#bda17d',.52);
    for(let i=0;i<10;i++)disc(c,-115.82+i*.252+.61*Math.sin(i*Math.PI/9),-166.65+1.05*i,.418,'#c7cabd');
    area(c,-70,-162,1.1,11,'#eee1c7');
    for(const [x,z,w,d] of blocks.concat(annexBlocks)){
      area(c,x,z,w,d,'#192c3e');
      area(c,x,z,w-.64,d-.64,'#263d51');
      area(c,x,z-d/2+.26,w,.44,'#607884');
    }
    for(const a of g.k.school?.stairs||[])if(!a.minF){
      area(c,a.x,a.z-a.dir*a.run*.5,a.w,a.run,'#568ba5');
      for(let i=1;i<6;i++)area(c,a.x,a.z-a.dir*a.run*i/6,a.w,.27,'#a1d0df');
    }
    for(const r of g.k.school?.rooms||[])if(!r.f){
      area(c,r.x,r.z+r.dir*1.38,r.w,2.71,'#487070');
      for(const d of r.doors)area(c,d.x,d.z,1.29,1.28,mint);
    }
    for(const r of [29,27.6,26.2,24.8,23.4,22,20.6]){
      c.beginPath();c.arc(-3,-231,r,Math.PI,2*Math.PI);c.arc(-3,-163,r,0,Math.PI);c.closePath();
      c.fillStyle=r>21?'#356b91':'#3c7b60';c.fill();
      c.strokeStyle='#6993af';c.lineWidth=.32;c.stroke();
    }
    c.strokeStyle='#829f90';c.lineWidth=.66;c.strokeRect(-22.6,-234.2,39.2,74.2);
    c.strokeRect(-22.6,-197,39.2,.1);c.strokeRect(-11.5,-234,17,6);c.strokeRect(-11.5,-166,17,6);
    c.beginPath();c.arc(-3,-197,5.2,0,Math.PI*2);c.stroke();
    for(let i=0;i<14;i++)for(let s of [-1,1])disc(c,s*5.76,-9.8-i*7.61,1.48,'#33584b');
    for(const {x,z} of g.places.doorSpots.filter(q=>q.icon==='park'))area(c,x,z,7.6,4.5,'#1e374e');
    for(let i=-1;i<=1;i+=2)area(c,i*8.6,-2,5.34,7,'#263d51');
  });
}

function floorPlan(room){
  const {w,d}=room.data;
  const w0=Math.ceil(w/2+2),h0=Math.ceil(d/2+2);
  const s=clamp(Math.ceil(832/(w0*2)),5,32);
  return {x:-w0,z:-h0,w:w0*2,d:h0*2,img:canvas(w0*2*s,h0*2*s,(c)=>{
    c.scale(s,s);c.translate(w0,h0);
    area(c,0,0,w0*2,h0*2,'#374956');
    const {obstacles}=room.k;
    for(const o of obstacles){
      if(o.top<.1||o.bottom>1.78)continue;
      const color=o.top>2.42?'#0d1f30':o.top>1.1?'#647987':'#82959e';
      area(c,o.x,o.z,o.x2-o.x1,o.z2-o.z1,color);
    }
  })};
}

const wing=i=>'一二三四'[i]+'教';
const numberOf=r=>(r.f+1)*100+r.i+1;
const sideOf=r=>r.dir===1?0:Math.PI;
const gardenOf=(g,pair)=>g.places.extras.find(q=>q.action===(pair?'minyuan':'jueyuan'));
const groupOf=idx=>idx&2;
const planBounds=[{x:-64,z:-63,w:54,d:54},null,{x:-143,z:-155,w:73,d:55}];
const inside=(a,p)=>p.x>=a.x&&p.z>=a.z&&p.x<=a.x+a.w&&p.z<=a.z+a.d;

// One plan spans both wings. The room doors and the landing outside each
// stair are the same world coordinates used by the walk controller.
function makeLevel(g,pair,f){
  const data=g.k.school;
  const same=o=>groupOf(o.idx)===pair&&o.f===f;
  const rooms=data.rooms.filter(same);
  const stairs=data.stairs.filter(a=>groupOf(a.idx)===pair&&a.minF<=f&&a.maxF>=f);
  const link=data.links.find(same);
  const taps=link?.taps||[];
  const surfaces=data.surfaces.filter(same);
  const bounds=planBounds[pair],points=[],labels=[];
  for(const a of stairs){
    const {x,z,idx,dir,run}=a;
    const suffix=a.side==='east'?'东':'西';
    const q={...stepPoint(a,f,f===a.maxF),action:'walk',icon:'stairs',name:wing(idx)+' · '+suffix+'楼梯',
      label:wingName[idx]+' '+(f+1)+'F  ·  沿台阶'+(f===a.minF?'上楼':f===a.maxF?'下楼':'上下楼')};
    points.push(q);
    labels.push({q,x,z:z-dir*(run+.43),text:f===a.minF?'上楼':f===a.maxF?'下楼':'楼梯',color:'#9bddfc',
      bounds:{x:x-a.w/2,z:Math.min(z,z-dir*(run+a.land)),w:a.w,d:run+a.land}});
  }
  for(const tap of taps){
    const {x,y,z,idx,name}=tap;
    const q={action:'walk',icon:'wc',x,y,z,f,idx,name:'共用'+name,yaw:0,label:'在西侧连廊，走近洗手台按 E 洗手'};
    points.push(q);
    const w=pair?6.96:7.95;
    labels.push({q,x:x-3.15,z:tap.door.z,text:name[0]+'卫',color:'#e2bcff',
      bounds:{x:tap.door.x-w,z:tap.door.z-2.325,w,d:4.65}});
  }
  for(const r of rooms){
    const {x,y,z,idx,dir,d,name,office}=r;
    const q={action:'walk',icon:'door',name,x:r.doors[0].x,y,z:z-dir*.65,idx,f,
      yaw:sideOf(r),label:wingName[idx]+' '+(f+1)+'F  ·  沿走廊可直接进'+(office?'办公室':'教室')};
    points.push(q);
    labels.push({q,x,z:z-dir*d*.5,text:office?'办公室':String(numberOf(r)),room:r});
  }
  const garden=gardenOf(g,pair);
  if(f===0){
    points.push(garden,...g.places.doorSpots.filter(o=>o.action==='walk'&&o.icon==='door'&&groupOf(o.idx)===pair));
  }
  return {bounds,pair,f,rooms,stairs,link,taps,surfaces,points,labels,garden};
}

// The map is rasterized once per visited floor, not once per frame. Low
// furniture is lighter than the walls. Doorways remain visible on the plan.
function paintLevel(g,l){
  const {x,z,w,d}=l.bounds;
  const dpi=11;
  return canvas(w*dpi,d*dpi,c=>{
    c.scale(dpi,dpi);c.translate(-x,-z);
    const walkable='#4c676e',room='#354b5c',wall='#142a39';
    for(const a of l.surfaces){
      area(c,(a.x1+a.x2)/2,(a.z1+a.z2)/2,a.x2-a.x1,a.z2-a.z1,walkable);
    }
    for(const r of l.rooms){
      area(c,r.x,r.z+r.dir*1.39,r.w,2.8,walkable);
      area(c,r.x,r.z-r.dir*r.d*.5,r.w,r.d,room);
    }
    if(l.link){
      const points=l.link.path;
      c.lineCap='round';c.lineJoin='round';
      path(c,points,'#607d7b',2.22);
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        if(Math.abs(a.y-b.y)>.06)area(c,b.x,b.z,2,.11,'#9fc2bb');
      }
      for(const a of l.labels)if(a.q.icon==='wc'){
        const {x,z,w,d}=a.bounds;
        area(c,x+w/2,z+d/2,w,d,'#63587a');
      }
    }
    const rect=(o,tint)=>o.r?disc(c,o.x,o.z,o.r,tint):area(c,o.x,o.z,
      Math.max(o.x2-o.x1,.192),Math.max(o.z2-o.z1,.192),tint);
    const solids=[];
    for(const o of g.k.obstacles){
      if(o.cameraOnly||!o.absolute||!inside(l.bounds,o))continue;
      const a=l.surfaces.find(s=>o.x>=s.x1-.1&&o.x<=s.x2+.1&&o.z>=s.z1-.1&&o.z<=s.z2+.1);
      if(!a)continue;
      const y=a.height?a.height(o.x,o.z):a.y;
      if(o.top<y+.11||o.bottom>y+1.74)continue;
      if(o.top>y+2.08||o.r)solids.push(o);
      else rect(o,o.top>y+1.2?'#2b414e':'#748992');
    }
    for(const o of solids)rect(o,wall);
    for(const r of l.rooms)for(const door of r.doors){
      area(c,door.x,door.z,1.29,.63,walkable);
      area(c,door.x,door.z,1.14,.232,'#9efdda');
    }
    for(const s of l.stairs){
      const {x,z,dir,w,run}=s;
      area(c,x,z-dir*(run*.5+.65),w+.21,run+1.43,wall);
      area(c,x,z-dir*(run+.632),w-.19,1.16,'#5c89a2');
      for(const k of [-1,1]){
        const u=x+dir*k*w*.25,up=k<0;
        if(up?l.f>=s.maxF:l.f<=s.minF)continue;
        area(c,u,z-dir*run*.5,w*.5-.147,run,'#5287a7');
        for(let j=1;j<10;j++)area(c,u,z-dir*j*run/10,w*.5-.161,.085,'#80a9bc');
        const sign=dir*k,t=z-dir*run*.5;
        path(c,[{x:u,z:t-sign*.94},{x:u,z:t+sign*.94}],'#daf3fb',.15);
        path(c,[{x:u-.46,z:t+sign*.46},{x:u,z:t+sign*1.018},{x:u+.46,z:t+sign*.46}],'#daf3fb',.154);
      }
    }
  });
}

function caption(c,text,x,y,size,color='#f4faf3'){
  c.save();
  c.font='bold '+size+'px "Microsoft YaHei",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle='#112331';c.lineWidth=3.44;c.strokeText(text,x,y);
  c.fillStyle=color;c.fillText(text,x,y);
  c.restore();
}

export class Atlas{
  constructor(game){
    this.g=game;this.art=topography(game);
    this.indoor=new WeakMap();
    this.pins=[];
    this.levels=new Map();
  }
  level(pair,f){
    const key=pair*6+f;
    if(!this.levels.has(key))this.levels.set(key,makeLevel(this.g,pair,f));
    return this.levels.get(key);
  }
  get current(){
    const g=this.g,a=g.schoolArea;
    return !g.room&&a&&g.k.school?this.level(groupOf(a.idx),a.f):null;
  }
  get guide(){return this.g.guide}
  localChoices(l=this.current){
    if(!l)return [];
    const g=this.g,idx=g.schoolArea.idx;
    const first=g.priority;
    const here=l===this.current;
    const local=first&&(here&&g.floorHint||l.points.includes(first)||first.action==='lesson'&&l.pair===0&&l.f===0||
      first.f===l.f&&inside(l.bounds,first));
    // On another storey, order classrooms by wing and room number instead
    // of treating a destination directly overhead as the nearest place.
    const weight=here?o=>(o.idx===idx||o.icon==='wc'?0:500)+dist(g.p,o):
      o=>(o.icon==='door'&&!o.door?0:1000)+(o.idx===idx?0:200)+o.x;
    const points=[...l.points].sort((a,b)=>weight(a)-weight(b));
    return local?[first,...points.filter(q=>q!==first)]:points;
  }
  indoorMap(){
    const room=this.g.room;
    if(!this.indoor.has(room))this.indoor.set(room,floorPlan(room));
    return this.indoor.get(room);
  }
  choices(){
    if(this.destinations)return this.destinations;
    const {doorSpots,objectives,extras}=this.g.places;
    const entry=(id)=>doorSpots.find(q=>q.door.id===id);
    const spots=this.g.k.school?[...this.level(0,0).points,...this.level(2,0).points]:[];
    const lesson=spots.find(o=>o.name.includes('102')&&o.idx===0);
    const steps=spots.filter(o=>o.icon==='stairs'&&o.name.includes('西楼梯'));
    return this.destinations=[objectives[6],extras[4],entry('school1'),entry('school2'),extras[3],entry('food'),objectives[2],entry('garage'),
      extras[2],gardenOf(this.g,0),gardenOf(this.g,2),objectives[4],objectives[3],entry('gym'),entry('garage2'),entry('science'),
      entry('history'),entry('office'),entry('school3'),entry('school4'),lesson,entry('dorm1'),entry('dorm2'),extras[0],
      ...extras.slice(5).filter(q=>!q.aux&&!['jueyuan','minyuan'].includes(q.action)),...doorSpots.filter(o=>o.door.tag==='wc'),...steps,
      ...doorSpots.filter(o=>o.door.id.startsWith('annex'))].filter(Boolean);
  }
  base(c,s,outside=false,level=null){
    const g=this.g;
    if(g.room&&!outside){
      const p=this.indoorMap();
      c.drawImage(p.img,p.x,p.z,p.w,p.d);
    }else{
      c.drawImage(this.art,b.x,b.z,b.w,b.d);
      if(level){
        const {x,z,w,d}=level.bounds;
        c.fillStyle='#0f1f3052';c.fillRect(b.x,b.z,b.w,b.d);
        c.drawImage(level.art??=paintLevel(g,level),x,z,w,d);
      }
      if(outside&&g.room||level&&level!==this.current)return;
    }
    const nodes=g.race?[g.p,...g.race.points.slice(g.race.index)]:g.route;
    if(nodes.length>1){
      c.lineCap='round';c.lineJoin='round';
      path(c,nodes,'#4d4659',5.6/s);
      path(c,nodes,g.pin?'#ac92ff':yellow,3.25/s);
    }
  }
  mini(c,x,y,w,h){
    const g=this.g,p=g.p,room=g.room,yaw=g.view.yaw;
    const t=this.guide;
    const l=p.mode==='foot'?this.current:null;
    const s=room?room.garage?2.65:6.6:l?6.84:p.mode==='car'?.998:p.mode==='bike'?1.52:2.23;
    c.save();c.translate(x,y);
    c.shadowColor='#06101999';c.shadowBlur=15;c.shadowOffsetY=4;
    c.fillStyle='#0a1723';c.fillRect(-3,-3,w+6,h+6);c.shadowBlur=0;c.shadowOffsetY=0;
    c.beginPath();c.rect(0,0,w,h);c.clip();
    const cx=w*.5,cy=h*.576;
    c.save();c.translate(cx,cy);c.rotate(-yaw);c.scale(s,s);c.translate(-p.x,-p.z);
    this.base(c,s,false,l);
    const range=Math.hypot(w,h)/s*.71;
    const markers=l?[]:g.activePlaces;
    for(const q of markers){
      if(dist(p,q)>range)continue;
      if(!room&&q.action==='read')continue;
      if(q===t)continue;
      const color=dotColor(q);
      if(q.icon==='food'||q.icon==='shop'){disc(c,q.x,q.z,1.43/s,color);continue}
      if(q.icon==='door'||q.icon==='stairs'||q.icon==='exit')area(c,q.x,q.z,4.3/s,4.3/s,color);
      else disc(c,q.x,q.z,3.065/s,color,ink,1.23/s);
    }
    if(!room&&!l?.f)for(const v of Object.values(g.vehicles))if(!v.room&&p.mode!==v.type)disc(c,v.x,v.z,3.21/s,'#5af7ed',ink,1.21/s);
    c.restore();
    const northX=cx-(cx-13)*Math.sin(yaw),northY=clamp(cy-(cy-13)*Math.cos(yaw),12,h-12);
    if(l){
      // Keep text upright as the camera turns. Don't cover the heading
      // indicator, the selected point or the player while passing a doorway.
      const u=Math.cos(yaw)*s,v=Math.sin(yaw)*s;
      for(const a of l.labels){
        const dx=a.x-p.x,dz=a.z-p.z;
        const X=cx+dx*u+dz*v,Y=cy-dx*v+dz*u;
        if(X<15||X>w-15||Y<9||Y>h-9||Math.hypot(X-cx,Y-cy)<22||Math.hypot(X-northX,Y-northY)<21)continue;
        if(t&&dist(a,t)*s<18)continue;
        caption(c,a.text,X,Y,10.4,a.color);
      }
    }
    if(t){
      const a=t.x-p.x,d=t.z-p.z;
      const X=(a*Math.cos(yaw)+d*Math.sin(yaw))*s,Z=(-a*Math.sin(yaw)+d*Math.cos(yaw))*s;
      let ratio=Math.min(1,(cx-9)/Math.max(.001,Math.abs(X)),((Z>0?h-cy:cy)-9)/Math.max(.001,Math.abs(Z)));
      if(Math.hypot(cx+X*ratio-northX,cy+Z*ratio-northY)<16)
        ratio*=Math.max(.42,1-18/Math.hypot(X*ratio,Z*ratio));
      disc(c,cx+X*ratio,cy+Z*ratio,5.89,g.pin?'#bc92ff':yellow,ink,1.75);
      disc(c,cx+X*ratio,cy+Z*ratio,1.99,ink);
    }
    disc(c,northX,northY,8.49,ink);
    c.font='bold 11px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f7f3de';c.fillText('N',northX,northY+1);
    drawPlayer(c,cx,cy,0,.925);
    c.restore();
    c.fillStyle=ink;c.fillRect(x-3,y+h+1,w+6,8.47);
    c.fillStyle='#4c655b';c.fillRect(x,y+h+2.51,w,4.8);
    c.fillStyle=mint;c.fillRect(x,y+h+2.51,w*p.energy,4.8);
  }
  full(c,x,y,w,h,spot,{outside=false,zoom=1,level=this.current}={}){
    const g=this.g,p=outside&&g.room?g.outdoorDoor:g.p;
    const room=g.room&&!outside;
    const l=outside?null:level,preview=l&&l!==this.current;
    const goal=l&&!preview&&g.floorHint?g.priority:null;
    const marker=goal&&spot===goal?this.guide:spot;
    this.pins=[];
    const bounds=room?this.indoorMap():l?l.bounds:b;
    const s=Math.min(w/(bounds.w+5),h/(bounds.d+5))*zoom;
    const center=(u,v,base,size,pos)=>size*s<v?u+v/2-(base+size/2)*s:clamp(u+v/2-pos*s,u+v-(base+size)*s,u-base*s);
    const X=center(x,w,bounds.x,bounds.w,(marker||p).x),Y=center(y,h,bounds.z,bounds.d,(marker||p).z);
    this.view={x,y,w,h,X,Y,s,room,level:l};
    c.save();
    c.fillStyle='#162533';c.fillRect(x,y,w,h);
    c.beginPath();c.rect(x,y,w,h);c.clip();
    c.save();c.translate(X,Y);c.scale(s,s);
    this.base(c,s,outside,l);
    c.restore();
    const points=l?this.localChoices(l):room?g.activePlaces:
      [...g.places.doorSpots,...g.places.extras,...g.places.cards.filter(q=>!g.status.cards.includes(q.index)),
      ...g.places.objectives.slice(2,5)];
    if(!l&&!room&&zoom>1.8)points.push(...this.choices().filter(o=>o.action==='walk'&&!o.door));
    for(const q of points){
      const pos=q===goal?this.guide:q;
      const a=X+pos.x*s,b=Y+pos.z*s;
      if(a<x||b<y||a>x+w||b>y+h)continue;
      const r=l?4.2:room?5.65:q.icon==='shop'||q.icon==='food'?2.075:q.icon==='door'?4.16:4.81;
      this.pins.push({obj:q,x:a,y:b});
      if(q===spot)continue;
      disc(c,a,b,r,q===g.pin?'#c39df7':dotColor(q),ink,1);
      if(room&&q.icon!=='i'){
        c.save();c.textAlign='center';c.textBaseline='middle';c.font='700 13px "Microsoft YaHei"';
        const y0=b+(q.icon==='wc'?(q.z<0?-16:16):q.action==='exit'?16:-15),label=q.action==='exit'&&q.name.startsWith('离开')?'出口':q.name;
        const x0=clamp(a,x+8+c.measureText(label).width/2,x+w-8-c.measureText(label).width/2);
        c.strokeStyle=ink;c.lineWidth=4;c.strokeText(label,x0,y0);c.fillStyle='#f2f4f5';c.fillText(label,x0,y0);c.restore();
      }
    }
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#edf8ee';c.lineWidth=3.4;c.strokeStyle='#152836';
    if(l){
      const paired=l.pair!==0;
      for(const [xx,zz,idx] of paired?[[-106,-152.81,3],[-112,-102.31,2]]:[[-36,-60.5,1],[-41,-11.29,0]]){
        const active=!preview&&g.schoolArea.idx===idx;
        caption(c,wing(idx)+' · '+wingName[idx],X+xx*s,Y+zz*s,15,active?mint:'#ccdde1');
      }
      const gx=X+(paired?-111:-38)*s,gy=Y+(paired?-127.5:-36)*s;
      caption(c,l.garden.name,gx,gy,16,'#b3f3d1');
      if(!l.f)this.pins.push({obj:l.garden,x:gx,y:gy});
      if(l.taps.length===2){
        const ux=X+(l.taps[0].door.x+4.2)*s,uz=Y+(l.taps[0].door.z+l.taps[1].door.z)*s*.5;
        caption(c,'连廊',ux,uz,12.5,'#a4ead9');
      }
      for(const a of l.labels){
        const u=X+a.x*s,v=Y+a.z*s;
        const near=marker&&dist(a,marker)*s<21?marker:!preview&&dist(a,p)*s<21?p:null;
        const dv=near?(near.z<a.z?18:-18):0;
        this.pins.push({obj:a.q,x:u,y:v+dv});
        caption(c,a.text,u,v+dv,a.room?14:12.4,a.q===spot?yellow:a.color);
      }
    }else if(!room){
      for(const [xx,zz,n] of [[-3,-197,'田径场'],[-72,-229,'体育馆'],[-97,-184,'科学馆'],[-108,-162,'澄池'],[-104,-144,'弘毅楼'],[-112,-127.5,'敏园'],[-111,-111,'沉勇楼'],[-64,-140,'办公楼'],[-29,-97,'篮球场'],[-69.5,-95,'羽毛球场'],[-38,-52,'笃实楼'],[-38,-36,'觉园'],[-41,-20,'抱朴楼'],[16,-85,'食堂'],[26,-49,'宿舍'],[26,-17,'公寓'],[0,-2.8,'校门'],[-24,47,'登仁桥巷'],[-73,9.4,'学院街'],[65,82,'西湖路'],[101,-83,'黄兴南路']]){
        const a=X+xx*s,b=Y+zz*s;c.font='700 12px "Microsoft YaHei"';
        if(wingName.includes(n)){
          const obj=g.places.doorSpots.find(q=>q.action==='walk'&&q.icon==='door'&&q.idx===wingName.indexOf(n));
          this.pins.push({obj,x:a,y:b});
        }
        if(n==='敏园'||n==='觉园'){
          this.pins.push({obj:gardenOf(g,n==='敏园'?2:0),x:a,y:b});
          caption(c,n,a,b,11.5,'#a3eec5');continue;
        }
        const u=n==='校门'&&zoom<2?a-28:a;
        c.strokeText(n,u,b);c.fillText(n,u,b);
      }
    }
    if(marker){
      const a=X+marker.x*s,b=Y+marker.z*s;
      disc(c,a,b,11,'#1723357a',yellow,1.83);
      disc(c,a,b,6.37,yellow,ink,1.733);
    }
    if(!preview)drawPlayer(c,X+p.x*s,Y+p.z*s,g.view.yaw,1.128);
    c.restore();
  }
  hit(x,y){
    const a=this.view;
    if(!a||x<a.x||y<a.y||x>a.x+a.w||y>a.y+a.h)return;
    let n=null,d=13;
    for(const m of this.pins){const len=Math.hypot(m.x-x,m.y-y);if(len<d){d=len;n=m.obj}}
    if(n||this.view?.room)return n;
    if(a.level){
      const X=(x-a.X)/a.s,Z=(y-a.Y)/a.s;
      for(const m of a.level.labels){
        if(m.bounds&&inside(m.bounds,{x:X,z:Z}))return m.q;
        const r=m.room;
        if(r&&Math.abs(X-r.x)<r.w/2&&(r.z-Z)*r.dir>=0&&(r.z-Z)*r.dir<=r.d)return m.q;
      }
      return;
    }
    const q=this.g.outside.freeNear((x-a.X)/a.s,(y-a.Y)/a.s,.56,0,17);
    if(q)return {...q,icon:'pin',name:'自定义目的地'};
  }
}
