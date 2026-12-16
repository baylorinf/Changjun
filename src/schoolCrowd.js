import * as T from 'three';
import {canvas,textureFor,contactShadow,randomStream} from './kit.js';
import {angleTo,clamp,wrap,approach} from './physics.js';
import {createPerson} from './people.js';

const half=Math.PI*.5,turn=Math.PI*2;
const answers=[
  ['整理笔记的同学','最后一问画条辅助线就出来了。等我把图补完，借你看。'],
  ['靠窗的同学','你有红笔吗？我想把这一步圈出来，第二遍又算错了。'],
  ['课代表','交完作业的先走吧，我再等两本。'],
  ['同桌','你听，楼下又有人在拍球了。写完这两行我也下去。'],
  ['值日生','靠窗那排我擦过了，走的时候帮我关一下风扇吧。'],
  ['前排的同学','老师刚刚讲了第二种解法，还没擦，快看黑板！']
];
const voices=[
  ['抱书的同学','等我背完这一段。你把书拿着，我卡住了就提醒我一个字。'],
  ['隔壁班同学','放学了还在找我呀？走，去吃碗粉。'],
  ['校队的同学','拍子在我书包里。地下球室见，输了的那个捡球。'],
  ['同学','你也听见了吗？刚才广播里那首歌是我们班点的。'],
  ['值日生','等我一下，黑板擦洗完就走。'],
  ['同学','今天的云好漂亮。要不要去澄池边上看晚霞？'],
  ['篮球队员','他们已经在球场了。你去喊人，我去拿球！'],
  ['广播站的同学','下次想听什么歌？写在这张纸上就行。']
];

// Both sides of a folded workbook, including its spine and page edges, use
// a single draw and one shared page atlas.
function workbook(){
  const map=textureFor(canvas(512,512,c=>{
    c.fillStyle='#fff9e6';c.fillRect(0,0,512,512);
    c.fillStyle='#367c90';c.fillRect(0,256,512,256);
    c.fillStyle='#e2b04a';c.fillRect(0,458,512,28);
    c.fillStyle='#fffaea';c.fillRect(219,256,12,256);
    c.font='bold 38px sans-serif';c.fillText('数 学',62,360);
    c.font='16px sans-serif';c.fillText('课 堂 练 习',63,399);
    c.fillRect(404,409,60,28);
    const rand=randomStream(41);
    for(const x of [22,277]){
      c.fillStyle='#315771';c.fillRect(x,22,79,7);
      for(let j=0;j<13;j++){
        c.fillStyle=j===5?'#b6473f':'#4b5e6c';
        for(let i=0;i<21;i++)if(rand()>.13)c.fillRect(x+i*10,40+j*15,7,4+rand()*3);
      }
      c.fillStyle='#fff9e6';c.fillRect(x+57,117,104,68);
      c.strokeStyle='#244567';c.lineWidth=2;
      c.beginPath();c.moveTo(x+70,175);c.lineTo(x+127,125);c.lineTo(x+144,175);c.closePath();c.stroke();
      c.strokeStyle='#b6473f';c.beginPath();c.moveTo(x+127,125);c.lineTo(x+127,175);c.stroke();
    }
  }));
  const pos=[],uv=[];
  function quad(a,b,c,d,u,v,U,V){
    pos.push(...a,...b,...c,...a,...c,...d);
    uv.push(u,v,U,v,U,V,u,v,U,V,u,V);
  }
  for(const s of [-1,1]){
    const a=[0,0,.112],b=[s*.17,.025,.112],c=[s*.17,.025,-.112],d=[0,0,-.112];
    const [A,B,C,D]=[a,b,c,d].map(([x,y,z])=>[x,y-.014,z]);
    quad(a,b,c,d,.5,.505,.5+s*.498,1);
    quad(A,B,C,D,.5,.005,.5-s*.498,.497);
    for(const [i,j,k,l] of [[a,b,B,A],[b,c,C,B],[c,d,D,C]])quad(i,j,k,l,.01,.52,.02,.54);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return new T.Mesh(geo,new T.MeshLambertMaterial({map,side:T.DoubleSide}));
}

// The local x axis runs along the gallery and z=0 is the classroom wall.
// Coordinates here match the seat centres in classroom.js and liveClasses.js.
// Keep the four styles without backpacks for the moulded chair backs.
const seated=[2,5,4,7],uniform=[0,2,0,1,2,1,0,0];
function plan(school,space){
  const floors=new Map();
  for(const room of school.rooms){
    if(room.office)continue;
    const {idx,f,i,x,z,y,w,d,dir}=room;
    const key=idx*10+f;
    if(!floors.has(key))floors.set(key,{idx,f,y,z,dir,left:Infinity,right:-Infinity,people:[]});
    const floor=floors.get(key);
    floor.left=Math.min(floor.left,x-w*.5);
    floor.right=Math.max(floor.right,x+w*.5);
    const seed=(idx+1)*3571+f*641+i*113;
    const random=randomStream(seed);
    const X=u=>x+dir*u*w/12,Z=v=>z+dir*v*d/10;
    const seminar=!idx&&!f&&i===1;
    function add(px,pz,yaw,kind,variant,study=null){
      const sit=!!study?.seat,inside=kind==='class',id=floor.people.length;
      const line=sit?answers[(seed+id)%answers.length]:kind==='read'?voices[0]:voices[1+(seed+id)%7];
      floor.people.push({
        x:px,z:pz,homeX:px,homeZ:pz,y,yaw,heading:yaw,kind,variant,study,
        h:sit?1:.926+random()*.101,outfit:uniform[variant],wave:0,school:true,
        say:line,inside,room,bias:random()*31,phase:random()*turn,last:-99
      });
    }
    const choice=(f+i+idx*2)%4;
    if(seminar){
      // 102 has long inward-facing rows, with the middle aisle left open.
      for(const [side,j] of [[1,1],[-1,4],[1,6]]){
        add(X(2.714-.647*j),Z(-5+side*2.438),dir*side>0?0:Math.PI,'class',
          seated[(j+1)%4],{seat:.535,top:.813,reach:.307});
      }
    }else{
      const r=idx===1?-1:1;
      for(let j=0;j<(choice===1?4:3);j++){
        const row=(i+f+3*j+idx)%7;
        const col=[1.012,-3.124,-1.676,3.788][(j+choice)%4];
        add(X(r*(3.04-.94*row-.411)),Z(-5+col),half*r*dir,'class',
          seated[(choice+j)%4],{seat:.536,top:.817,reach:.331*w/12});
      }
      // The workbook is always on the rightmost of the three answer desks.
      if(choice!==3||idx===0){
        const j=idx<2?0:2;
        add(X(-1.878+j*.909+.016),Z((idx<2?.611:.364+j*.019)+.52),dir>0?-.033:Math.PI-.033,
          'desk',seated[(choice+2)%4],{seat:.556,top:.842,reach:.393*d/10});
      }
    }
    // Alternate the students in the conversation so neither looks like
    // their neighbour at the answer desk.
    const neighbour=seated[(choice+2)%4];
    const v=[0,1,3,6][(seed+2*f)%4];
    if(choice===0||choice===3||seminar){
      const centre=X(seminar?-.93:1.93);
      for(const s of [-1,1]){
        const px=centre+s*.557,pz=z+dir*(s<0?.686:.794);
        const friend=seated[(choice+1)%4];
        if(space.clear(px,pz,.337,1.8,y))
          add(px,pz,angleTo(-s,dir*(s<0?.23:.031)),'chat',s<0?v:friend);
      }
    }else if(choice===1||idx<2){
      const px=X(2.055),pz=z+dir*.741;
      const reader=(i+f)%2?v:(neighbour+3)%8;
      if(space.clear(px,pz,.342,1.8,y))add(px,pz,angleTo(-.538,dir),'read',reader,{});
    }
  }
  for(const floor of floors.values()){
    const {left,right,z,dir,y,idx,f,people}=floor;
    const lane=z+dir*1.804;
    // Stay on the uninterrupted strip in front of the classroom doors.
    // Never cross the foot of a stair, the linking passage or a landing.
    let start=null;
    for(let x=left+.7;x<right-.35;x+=.3){
      if(x<right-.7&&space.clear(x,lane,.348,1.84,y)){
        start??=x;continue;
      }
      if(start!==null&&x-start>6.5){
        const stop=x-.36,len=stop-start,n=len>29?2:1;
        for(let k=0;k<n;k++){
          const lo=start+k*len/n+.49,hi=start+(k+1)*len/n-.49;
          const variant=(f*5+idx+3*k+1)%8;
          const sign=(k+idx+f)%2?1:-1;
          const u=((f*5+idx*11+k*13)%17+2)/21;
          people.push({x:lo+(hi-lo)*u,z:lane,homeZ:lane,y,lo,hi,dir,sign,
            yaw:half*sign,heading:half*sign,phase:variant,kind:'walk',
            h:.931+variant*.012,variant,outfit:uniform[variant],bias:variant*1.31,
            say:voices[1+(variant+idx)%7],school:true,wave:0,last:-99});
        }
      }
      start=null;
    }
  }
  return [...floors.values()];
}

function move(a,dt,p,d,space){
  const stop=a.wave>0||d<1.67;
  a.speed=approach(a.speed||0,stop||a.wait>0?0:1.12+a.variant*.036,8,dt);
  if(a.wait>0)a.wait-=dt;
  const step=a.speed*dt*a.sign;
  a.x=clamp(a.x+step,a.lo,a.hi);
  if(a.x===a.hi&&a.sign>0||a.x===a.lo&&a.sign<0){
    a.sign*=-1;a.wait=.78;a.speed=0;
  }
  a.yaw=a.sign*half;a.phase+=a.speed*dt*turn/1.55;
  // Yield towards the parapet instead of obstructing a player in the lane.
  const side=d<1.74?(a.homeZ-p.z)*a.dir<-.18?-.44:.537:0;
  const z=approach(a.z,a.homeZ+side*a.dir,10,dt);
  if(space.clear(a.x,z,.304,1.81,a.y))a.z=z;
}

// Let the player pass even when they walk right alongside the windows.
// The desk rows are already solid, so seated students never need to move.
function stepAside(a,dt,p,space){
  const dx=p.x-a.homeX,dz=(p.z-a.homeZ)*a.room.dir;
  const distance=Math.hypot(dx,dz);
  const r=clamp((1.08-distance)*2.15,0,1);
  const x=a.homeX+(dz>.24?(dx>0?-.451:.451):0)*r;
  const z=a.homeZ+(dz>.24?-.147:.648)*r*a.room.dir;
  const nextX=approach(a.x,x,12,dt),nextZ=approach(a.z,z,12,dt);
  if(space.clear(nextX,nextZ,.322,1.8,a.y)){a.x=nextX;a.z=nextZ}
}

// At a column the preferred side step can be too narrow for two sets of
// shoulders. Pick the nearest free point around the runner, never moving
// the player or pushing a classmate out of the gallery.
function separate(a,p,floor,space){
  const dx=a.x-p.x,dz=a.z-p.z,r=.565;
  if(dx*dx+dz*dz>=r*r)return;
  const start=Math.atan2(dz,dx);
  for(let i=0;i<16;i++){
    const angle=start+(i%2?i+1:-i)*Math.PI/16;
    const x=p.x+r*Math.cos(angle),z=p.z+r*Math.sin(angle);
    if(Math.abs(z-a.homeZ)>.755)continue;
    if(a.kind==='walk'?x<a.lo||x>a.hi:Math.abs(x-a.homeX)>.781)continue;
    if(!space.clear(x,z,.303,1.8,a.y))continue;
    if(floor.people.some(b=>b!==a&&(b.x-x)**2+(b.z-z)**2<.36))continue;
    a.x=x;a.z=z;return;
  }
}

export function makeSchoolCrowd(scene,school,space){
  const floors=plan(school,space),pool=[],root=new T.Group(),visible=[];
  const frustum=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere();
  let book,pen;
  root.name='郡园课间';scene.add(root);
  function borrow(a){
    let slot=pool.find(s=>!s.actor&&s.variant===a.variant);
    if(!slot){
      const model=createPerson({variant:a.variant,outfit:a.outfit,distance:Infinity});
      const shadow=contactShadow(.97,.73);
      shadow.position.y=.023;
      model.root.add(shadow);
      slot={model,shadow,body:model.root.getObjectByName('tracksuit'),variant:a.variant};pool.push(slot);
    }
    slot.actor=a;a.slot=slot;a.last=-99;
    const obj=slot.model.root;
    obj.scale.setScalar(a.h);
    if(a.kind==='read'){
      book??=workbook();
      slot.book??=book.clone();
      a.study.book=slot.book;
      obj.add(slot.book);
    }
    if(a.kind==='desk'){
      pen??=new T.Mesh(new T.CylinderGeometry(.005,.003,.143,7).translate(0,.0715,0),
        new T.MeshLambertMaterial({color:0x345985}));
      slot.pen??=pen.clone();
      a.study.pen=slot.pen;obj.add(slot.pen);
    }
    root.add(obj);
  }
  function update(t,dt,p,area,quality=1,camera){
    const y=p.feet??area?.y??0,eye=camera?.position||p;
    const far=quality===0?24:quality===1?32:39;
    const count=quality===0?9:quality===1?13:16;
    if(camera){
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    }
    let nearest=null,near=2.05;
    visible.length=0;
    for(const floor of floors){
      if(Math.abs(floor.y-y)>2.17||p.x<floor.left-far||p.x>floor.right+far||Math.abs(floor.z-p.z)>far)continue;
      for(const a of floor.people){
        const d=Math.hypot(a.x-p.x,a.z-p.z);
        if(d>far)continue;
        if(a.kind==='walk')move(a,dt,p,d,space);
        else if(!a.study?.seat&&d<2.25)stepAside(a,dt,p,space);
        if(d<.93&&!a.study?.seat&&Math.abs(y-a.y)<1.38)separate(a,p,floor,space);
        a.wave=Math.max(0,a.wave-dt);
        if(a.inside&&Math.abs(eye.x-a.room.x)>a.room.w*.5+3.15)continue;
        if(d<near&&area&&!area.stairs&&area.idx===floor.idx&&area.f===floor.f&&p.mode==='foot'){
          const r=a.room;
          const inside=r&&(p.z-r.z)*r.dir<0&&Math.abs(p.x-r.x)<r.w*.5;
          if(!!a.inside===!!inside&&space.camera({x:p.x,z:p.z,y:y+1.47},
            {x:a.x,z:a.z,y:a.y+(a.study?.seat?1.17:1.47)})===1){nearest=a;near=d}
        }
        const camD=Math.hypot(a.x-eye.x,a.z-eye.z);
        if(camera){
          bounds.center.set(a.x,a.y+.851,a.z);bounds.radius=1.08;
          if(!frustum.intersectsSphere(bounds)||camD<.32)continue;
        }
        a.distance=camD;
        a.score=camD+(a.slot?-.76:0);
        visible.push(a);
      }
    }
    visible.sort((a,b)=>a.score-b.score);
    if(visible.length>count)visible.length=count;
    for(const s of pool){
      const a=s.actor;
      if(!a||visible.includes(a))continue;
      if(a.kind==='read'){s.book.removeFromParent();a.study.book=null}
      if(a.kind==='desk'){s.pen.removeFromParent();a.study.pen=null}
      s.model.root.removeFromParent();s.actor=a.slot=null;
    }
    for(const a of visible){
      if(!a.slot)borrow(a);
      const {model}=a.slot,obj=model.root,d=a.distance;
      // Indoors the chairs and tables already occlude the ground. Keep
      // moving shadows in the sunlit portion of the gallery nearest us.
      a.slot.shadow.visible=!a.study?.seat&&d<16;
      a.slot.body.castShadow=!a.study?.seat&&quality>0&&d<(quality===1?10:17);
      if(a.study?.pen)a.study.pen.visible=d<5.6;
      const face=a.wave>0&&!a.study?angleTo(p.x-a.x,p.z-a.z):a.yaw;
      a.heading+=wrap(face-a.heading)*(1-Math.exp(-7*dt));
      obj.position.set(a.x,a.y+.013,a.z);obj.rotation.y=-a.heading;
      if(t-a.last>(d>21?.107:d>11?.054:d>6?.031:0)||t<a.last){
        a.last=t;
        // One speaker gestures as their partner listens. Use the outside
        // arm to avoid the windowsill on either side of the courtyard.
        const side=a.kind==='chat'?Math.sign(a.yaw)*a.room.dir:0;
        const gesture=side?side*clamp((Math.sin(t*1.37+a.room.x)*side-.13)*1.61,0,1):0;
        const lod=quality===0?2.89:quality===1?2.01:1.58;
        model.pose({distance:d*lod,time:t+a.bias,speed:a.speed,phase:a.phase,
          wave:a.wave>.1?1:0,gesture,turn:Math.sin(.85*t+a.bias)*.124,study:a.study});
      }
    }
    return nearest;
  }
  return update;
}
