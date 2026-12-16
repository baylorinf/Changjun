import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {randomStream,makeKit} from './kit.js';
import {makeLift} from './museum.js';
import {windowViews} from './windowViews.js';

// The campus plan labels both buildings as six beds per room. The newer block
// has individual loft beds with study cabinets and the older block has bunks.
const PI=Math.PI, Q=PI/2, both=[-1,1], H=3.42, W=40, entryZ=1.5;
const paper='#fff8df', chalk='#fffdf0', pencil='#2a434b', midnight='#183257';
const oak='#c68c57', maple='#ecbd84', edge='#845836', steel='#718691';
const indigo='#346490', sky='#7fa9cc', mist='#d9e7e2', brass='#deb16e';
const bindings=['#c65739','#4b967f','#3984a9','#254661','#f4b444','#d6e8d6','#f1cf9b','#785153'];
const linen=['#8fb8da','#9bb3d0','#6d98c3','#93b8cf','#739497'];
const bagColors=['#e3ad4e','#547da4','#b86750','#365268','#5e887f','#916f86'];
const whiteType={bg:null,fg:paper,weight:700,pad:.03};
const inkType={...whiteType,fg:pencil};
const label=(ctx,str,x,y,size,color,align='left',font='Microsoft YaHei',weight=700)=>{
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.font=weight+' '+size+'px "'+font+'",sans-serif';ctx.fillText(str,x,y);
};
function tilePattern(old=false,wet=false,shaded=false) {
  return (c,w,h)=>{
    const rng=randomStream(41);
    const nx=wet?12:8,nz=Math.round(nx*h/w),dx=w/nx,dz=h/nz;
    c.fillStyle=wet?'#839a9f':'#b1b0a7';c.fillRect(0,0,w,h);
    for(let row=0;row<nz;row++)for(let col=0;col<nx;col++) {
      const n=Math.floor(rng()*10);
      c.fillStyle=wet?'rgb('+(151+n)+','+(183+n)+','+(184+n)+')':
        old?'rgb('+(201+n)+','+(192+n)+','+(172+n)+')':'rgb('+(213+n)+','+(214+n)+','+(204+n)+')';
      c.fillRect(dx*col+.9,dz*row+.9,dx-1.1,dz-1.1);
      c.fillStyle='rgba(255,255,230,.4)';c.fillRect(dx*col+1,dz*row+1,dx-1.5,1);
    }
    for(let i=0;i<w*h*.018;i++){
      c.fillStyle=rng()<.5?'rgba(85,71,56,.16)':'rgba(248,250,244,.36)';
      c.fillRect(rng()*w,rng()*h,rng()*1.6+.35,rng()*1.2+.36);
    }
    if(!shaded)return;
    const g=c.createLinearGradient(0,0,w,0);
    g.addColorStop(0,'rgba(46,61,69,.28)');g.addColorStop(.14,'rgba(75,81,71,.025)');
    g.addColorStop(.87,'rgba(73,82,81,.02)');g.addColorStop(1,'rgba(39,56,59,.24)');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  };
}
function bedding(c,w,h) {
  c.fillStyle='#c7dcef';c.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=15){
    c.fillStyle='#628fb6';c.fillRect(x,0,3,h);
    c.fillStyle='#fdf9e7';c.fillRect(x+6,0,4,h);
  }
  const gloss=c.createLinearGradient(0,0,0,h);
  gloss.addColorStop(0,'rgba(41,60,84,.2)');gloss.addColorStop(.65,'rgba(247,248,236,.09)');
  gloss.addColorStop(1,'rgba(36,52,67,.13)');c.fillStyle=gloss;c.fillRect(0,0,w,h);
}

function timetable(c,w,h) {
  c.scale(w/780,h/436);c.fillStyle='#f6edd1';c.fillRect(0,0,780,436);
  c.fillStyle='#124e58';c.fillRect(0,0,780,93);
  label(c,'郡园生活栏',27,47,49,'#fcf8de');
  label(c,'本周值日安排',744,55,26,'#f7ca7f','right');
  const controls=['一','二','三','四','五','六','日'];
  const sections=['地面清洁','桌面整理','清倒纸篓','门窗检查'];
  for(let i=0;i<7;i++){
    c.fillStyle=i>4?'#edb973':'#a6cbbd';c.fillRect(205+i*78,114,73,55);
    label(c,controls[i],241+i*78,142,26,pencil,'center');
  }
  for(let j=0;j<4;j++){
    c.fillStyle=j%2?'#ecdfc0':'#fff8db';c.fillRect(24,177+j*49,728,47);
    label(c,sections[j],49,203+j*49,24,pencil);
    for(let i=0;i<7;i++)label(c,String(1+(i+2*j)%6),241+78*i,203+j*49,24,pencil,'center');
  }
  label(c,'关灯前，记得给窗台上的绿萝浇水。',33,403,24,'#a6553e');
}
function notes(c,w,h) {
  c.scale(w/310,h/370);
  c.fillStyle='#fffbe7';c.fillRect(0,0,310,370);
  c.fillStyle='#0e7681';c.fillRect(0,0,310,70);
  label(c,'寝室公约',155,37,36,chalk,'center');
  ['床铺整齐  被褥叠好','书本入架  桌面整洁','随手关灯  节约用水','午休熄灯  轻声慢行'].forEach((t,i)=>{
    label(c,t,155,111+i*56,25,pencil,'center');
    c.fillStyle='#b7c5c1';c.fillRect(26,135+i*56,258,2);
  });
  label(c,'长郡中学  学生公寓',154,335,21,'#428290','center');
}
function paperSlips(c,w,h) {
  c.fillStyle='#fffdf5';c.fillRect(0,0,w,h);
  label(c,'本周小记',w*.08,h*.18,w*.139,'#7a4331','left','KaiTi');
  for(let j=0;j<6;j++){
    c.fillStyle='#a2b8c4';c.fillRect(w*.08,h*(.32+j*.104),w*.84,1.45);
    c.fillStyle='#547997';c.fillRect(w*.085,h*(.36+j*.104),w*(.35+(j%3)*.15),3.1);
  }
}
function shelfArt(c,w,h) {
  c.fillStyle='#dccea1';c.fillRect(0,0,w,h);
  const random=randomStream(58);
  for(let i=0;i<13;i++){
    let x=i*w/13,ew=w/13-1,y=h*(.05+random()*.17);
    c.fillStyle=bindings[i%8];c.fillRect(x,y,ew,h-y);
    c.fillStyle=paper;c.fillRect(x+ew*.22,y+h*.077,ew*.56,h*.27);
    c.fillRect(x,h*.86,ew,h*.025);
  }
}
function slat(c,w,h){
  const rng=randomStream(143);
  const grain=c.createLinearGradient(0,0,w,0);
  grain.addColorStop(0,'#c38858');grain.addColorStop(.18,'#deb080');
  grain.addColorStop(.77,'#e6b677');grain.addColorStop(1,'#c69266');
  c.fillStyle=grain;c.fillRect(0,0,w,h);
  for(let i=0;i<75;i++){
    const x=rng()*w,curve=(rng()-.5)*w*.133;
    c.strokeStyle=i%2?'rgba(141,85,37,.095)':'rgba(255,213,140,.22)';
    c.lineWidth=rng()*1.31;c.beginPath();c.moveTo(x,0);
    c.bezierCurveTo(x+curve,h*.34,x-curve*.4,h*.666,x,h);c.stroke();
  }
}
function slipArt(n){
  const entries=[
    ['明天跑操','记得喊我','✓  ✓  ✓  ✓  ✓'],
    ['小吃街','糖油坨坨','沿路往南走'],
    ['院士路','香樟叶','秋天见'],
    ['合唱排练','先把校歌','唱整齐'],
    ['周记','澄池里的鱼','下页续'],
    ['起床闹钟','两个都要开','双保险'],
    ['第六圈','快了四秒','再接再厉'],
    ['毕业留言','放学后','校门口等你'],
    ['今天有风','别忘了收','晾着的校服'],
    ['图书馆','借书到期','周五前归还'],
    ['球赛报名','缺个后卫','下课去球场'],
    ['天台的云','铅笔不够蓝','带盒彩铅']
  ][n];
  return (c,w,h)=>{
    c.scale(w/240,h/240);c.fillStyle='#ffed97';c.fillRect(0,0,240,240);
    for(let j=0;j<3;j++){
      c.fillStyle='#dbbf67';c.fillRect(18,98+j*57,211,1.3);
      label(c,entries[j],21,68+j*56,j===0?37:31,j===0?'#8d312d':'#345478','left','KaiTi');
    }
  };
}
function ceramic(c,w,h){
  c.fillStyle='#99b0b3';c.fillRect(0,0,w,h);
  const rows=12,cols=Math.max(1,Math.round(rows*w/h)),dw=w/cols,dh=h/rows;
  const rng=randomStream(177);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    c.fillStyle=j===7?'#78a5a5':j<7?['#e4efeb','#d8ece7','#e1edea'][Math.floor(rng()*3)]:
      ['#aececb','#afc8c9','#a9c6c2'][Math.floor(rng()*3)];
    c.fillRect(i*dw+.7,j*dh+.7,dw-1.4,dh-1.4);
  }
}

// Comfortable rounded profiles on bedding, school bags, desks, and appliances.
// One vertex-colour draw call per collection of rounded furniture.
function upholstered(k) {
  const pos=[],nor=[],col=[],cache=new Map(),v=new T.Vector3(),n=new T.Vector3();
  const normalMat=new T.Matrix3(),tone=new T.Color(),m=new T.Matrix4();
  function soft(x,y,z,w,h,d,r,color,ry=0,rz=0) {
    const key=[w,h,d,r].join(',');
    if(!cache.has(key))cache.set(key,new RoundedBoxGeometry(w,h,d,1,r));
    const {position,normal}=cache.get(key).attributes;
    m.makeRotationFromEuler(new T.Euler(0,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(k.getMatrix());
    normalMat.getNormalMatrix(m);tone.set(color);
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(m);n.fromBufferAttribute(normal,i).applyMatrix3(normalMat);
      pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);
      const s=.94+.06*n.y;
      col.push(tone.r*s,tone.g*s,tone.b*s);
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
    mesh.castShadow=mesh.receiveShadow=true;mesh.name='床褥、织品与圆角家具';k.add(mesh);
    for(const geometry of cache.values())geometry.dispose();
  }
  return {soft,finish};
}
function roomPalette(old){
  return old?
    {wall:'#efe8d8',skirt:'#abc7bd',door:'#456c69',trim:'#7ba596',frame:'#465e5e',wood:'#be8d58',beam:'#e0d6ba'}:
    {wall:'#f6efdf',skirt:'#c2d7e1',door:'#28587d',trim:'#80adc3',frame:'#43596e',wood:'#e7b575',beam:'#dddacc'};
}
// Room numbers run clockwise around the new block and along a single
// corridor in the older one. Each tuple is an open door and its orientation.
function plan(old){
  const rooms=[];
  for(let i=0;i<8;i++)rooms.push([-17.5+5*i,old?1.5:-13,0]);
  if(!old){
    for(let i=0;i<4;i++)rooms.push([10,-7.5+5*i,-Q]);
    for(const x of [17.5,12.5,7.5,-7.5,-12.5,-17.5])rooms.push([x,13,PI]);
    for(let i=0;i<4;i++)rooms.push([-10,7.5-5*i,Q]);
  }
  return rooms;
}
function directory(old,floor,colors){
  return (c,w,h)=>{
    c.scale(w/960,h/530);
    c.fillStyle='#f5eed8';c.fillRect(0,0,960,530);
    c.fillStyle=colors.door;c.fillRect(0,0,960,82);
    label(c,old?'学生宿舍    楼层索引':'学生公寓    楼层索引',31,44,36,paper);
    label(c,floor+' 层',922,44,38,paper,'right');
    const key=(x,y,b,d,name,color=colors.trim,ink=midnight)=>{
      c.fillStyle=color;c.fillRect(x-b/2,y-d/2,b,d);
      label(c,name,x,y+1,23,ink,'center');
    };
    function row(y,nums){
      nums.forEach((num,i)=>{
        if(num)key(98+i*109,y,104,64,String(floor*100+num));
      });
    }
    row(old?178:138,[1,2,3,4,5,6,7,8]);
    if(old){
      key(226,346,219,67,'洗衣房','#e6c580');
      key(400,346,117,67,'楼梯',colors.door,paper);
      key(573,346,135,67,'值班室','#edc88e');
      key(747,346,187,67,'自习区','#a9cda7');
      label(c,'走   廊',476,261,23,colors.door,'center');
      label(c,'▲    入口',474,452,25,'#af4d3f','center');
    }else{
      for(let j=0;j<4;j++){
        key(151,213+j*52,206,47,String(floor*100+22-j));
        key(809,213+j*52,206,47,String(floor*100+9+j));
      }
      row(431,[18,17,16,0,0,15,14,13]);
      key(404,286,145,67,'洗衣房','#e6c580');
      key(556,286,145,67,'自习区','#a9cda7');
      key(410,412,77,31,'2 号梯',colors.door,paper);
      key(410,448,77,31,'1 号梯',colors.door,paper);
      key(550,431,77,64,'值班室','#edc88e');
      label(c,'▲    入口',474,495,24,'#af4d3f','center');
    }
  };
}
function mural(c,w,h){
  c.scale(w/940,h/520);
  const g=c.createLinearGradient(0,0,0,520);
  g.addColorStop(0,'#86bfd7');g.addColorStop(.51,'#ffe0ac');g.addColorStop(1,'#e4dec6');
  c.fillStyle=g;c.fillRect(0,0,940,520);
  c.fillStyle='#ffefb8';c.beginPath();c.arc(702,179,92,0,2*PI);c.fill();
  const rng=randomStream(1904);
  for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(0,437);
    for(let i=0;i<=48;i++)c.lineTo(20*i,233+j*57+Math.sin(i*.29+j*.7)*35+rng()*20);
    c.lineTo(960,501);c.lineTo(0,501);c.closePath();
    c.fillStyle=['#b3bcac','#729894','#47766d'][j];c.fill();
  }
  c.fillStyle='#78aab4';c.fillRect(0,367,940,153);
  for(let i=0;i<80;i++){
    c.fillStyle=i%2?'#a2c5c2':'#f8dcab';c.fillRect(rng()*955,374+rng()*154,rng()*51+6,2);
  }
  // The Xiang River, the Yuelu ridgeline and the uphill approach form a collage.
  const shape=(color,...points)=>{
    c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  };
  shape('#466b5a',940,328,575,349,316,520,940,520);
  shape('#759463',940,363,611,357,373,520,940,520);
  for(const [x,y,r] of [[608,344,44],[883,327,61],[545,368,59],[924,383,72],[489,435,65]]){
    c.fillStyle='#2e514d';c.fillRect(x-4,y-9,8,r+9);
    for(let i=0;i<21;i++){
      c.fillStyle=['#527553','#587f5c','#43715d','#305d52'][Math.floor(i/6)];
      c.beginPath();c.arc(x+r*(rng()-.5),y+r*(i/28-.4),r*(rng()*.24+.35),0,PI*2);c.fill();
    }
  }
  shape('#e3ce99',657,391,804,391,904,520,421,520);
  shape('#bd9870',662,396,798,396,863,520,462,520);
  for(const y of [407,422,444,476]){
    const d=y-396;
    shape('#d4b487',662-d*1.61,y,798+d*.52,y,799+d*.52,y+2,659-d*1.61,y+2);
  }
  c.fillStyle='#274b54';c.fillRect(640,274,15,132);c.fillRect(804,274,15,132);
  c.fillRect(632,398,31,12);c.fillRect(796,398,31,12);
  c.fillRect(593,272,277,21);c.fillRect(559,243,349,33);
  for(let i=0;i<22;i++){c.fillStyle='#b57a48';c.fillRect(612+i*11,270,5,25)}
  label(c,'长  郡  中  学',733,260,19,'#ffe7b4','center','KaiTi');
  label(c,'朴 实 沉 毅',53,121,72,'#173d4d','left','KaiTi');
  label(c,'长郡中学    郡园印象',59,190,24,'#254959');
}

// Reuse furniture buffers between rooms. The door, walls, windows, signs
// and all collision volumes stay in place independent of the camera.
class Furniture extends T.LOD {
  constructor(fine,coarse){
    super();
    this.name='寝室家具';
    this.view=new T.Vector3();
    if(!fine)return; // THREE.Object3D.clone supplies the levels in LOD.copy.
    this.addLevel(fine,0);this.addLevel(coarse,12);
    coarse.visible=false;
  }
  update(camera){
    const p=this.view.setFromMatrixPosition(camera.matrixWorld);
    this.worldToLocal(p);
    const x=Math.abs(p.x),z=p.z-entryZ;
    const inside=z<0&&z> -10.2&&x<2.56;
    const fine=inside||(z>=-.13&&z<9.95&&x<3.55+z*.18);
    this.levels[0].object.visible=fine;
    this.levels[1].object.visible=!fine&&z>=-.05;
  }
}
const unitX=index=>16+84*index;
const dormLevels=Array.from({length:12},(_,j)=>j?(j+1)+'01 — '+(j+1)+'22 寝室':'门厅 · 值班室');

// The dormitory visit photos show brushed grey suspended ceiling panels,
// dark frames, a tan tile dado and a noticeboard opposite the lifts.
function lobbyTiles(c,w,h){
  const rand=randomStream(1967),s=w/16;
  c.fillStyle='#827f7b';c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const n=167+Math.floor(rand()*11);
    c.fillStyle='rgb('+(n+1)+','+n+','+(n-3)+')';
    c.fillRect(i*s+.68,j*s+.68,s-.84,s-.84);
    c.fillStyle='#f5eee344';c.fillRect(i*s+.77,j*s+.67,s-.88,.96);
  }
  for(let i=0;i<17010;i++){
    c.fillStyle=rand()<.52?'#24242421':'#fffbed35';
    c.fillRect(rand()*w,rand()*h,.61+1.52*rand(),.52+1.03*rand());
  }
  for(const x of [.31,.68]){
    c.fillStyle='#686966';c.fillRect(w*x,0,w*.005,h);
    c.fillStyle='#cdcfc2';c.fillRect(w*(x-.003),0,w*.0017,h);
  }
  const g=c.createLinearGradient(.28*w,0,.701*w,0);
  for(const [x,v] of [[0,'#26221b53'],[.2,'#40434118'],[.39,'#fffef831'],[.56,'#fffefc42'],[.86,'#a4a29f17'],[1,'#44434228']])g.addColorStop(x,v);
  c.fillStyle=g;c.fillRect(0,0,w,h);
}
function dormSoffit(c,w,h){
  c.fillStyle='#363637';c.fillRect(0,0,w,h);
  const rand=randomStream(326);
  const strip=w/4,row=h/11;
  for(let i=0;i<4;i++)for(let j=0;j<11;j++){
    const x=i*strip,z=j*row,n=114+Math.floor(8*rand());
    c.fillStyle='rgb('+n+','+(n+1)+','+(n+3)+')';
    c.fillRect(x+1,z+.75,strip-1.46,row-1.46);
    c.fillStyle='#c8c8ca66';c.fillRect(x+1,z+.74,strip-1.99,.88);
    c.fillStyle='#d8d6d3a0';c.fillRect(x+1,z+.72,.83,row-1.46);
  }
  for(let i=0;i<1200;i++){
    c.fillStyle=i%2?'#17171c05':'#fff9e805';
    c.fillRect(rand()*w,0,.35+rand(),h);
  }
  for(const x of [.12,.58,.86]){
    const g=c.createLinearGradient(w*(x-.115),0,w*(x+.115),0);
    g.addColorStop(0,'#fbf9eb00');g.addColorStop(.45,'#fbf9eb44');g.addColorStop(1,'#fbf9eb00');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  }
}
function dutyBoard(c,w,h){
  c.scale(w/770,h/298);
  c.fillStyle='#295349';c.fillRect(0,0,770,298);
  const rnd=randomStream(433);
  for(let i=0;i<2800;i++){
    c.fillStyle=i%2?'#f4eab517':'#202b240e';
    c.fillRect(770*rnd(),298*rnd(),.8+rnd()*3.2,.5+rnd()*.9);
  }
  label(c,'本 周 值 日',193,40,34,'#fbf5bb','center','KaiTi');
  label(c,'公 寓 小 贴 士',568,40,33,'#ffccca','center','KaiTi');
  for(const y of [78,137,196,255]){
    c.fillStyle='#f2f1d3ab';c.fillRect(22,y,330,2);
  }
  for(const x of [22,128,239,351,381]){
    c.fillStyle='#e7efc4bb';c.fillRect(x,x===381?19:78,2,x===381?256:177);
  }
  for(const [j,items] of [['区域','白天','晚间'],['自习区','一组','二组'],['走廊','三组','四组']].entries()){
    for(let i=0;i<3;i++)label(c,items[i],74+i*111,109+j*59,25,j?'#f9faeb':'#f2c8b8','center','KaiTi');
  }
  for(const [j,msg] of ['记得带好水杯和校牌','阳台晾晒的衣物要收好','晚自习回来后请放轻脚步'].entries()){
    label(c,'✧',414,106+j*58,23,'#fbdba4','center');
    label(c,msg,436,107+j*58,25,j===2?'#fde4a3':'#fcf8e9','left','KaiTi');
  }
}

function lobbyClock(c,w,h){
  c.translate(w/2,h/2);c.scale(w/296,h/296);
  c.fillStyle='#fcfaf2';c.beginPath();c.arc(0,0,147,0,2*PI);c.fill();
  for(let j=0;j<60;j++){
    c.save();c.rotate(j*PI/30);c.fillStyle='#363939';
    c.fillRect(-1.4,-139,2.8,j%5===0?14:7);c.restore();
  }
  for(let j=1;j<=12;j++)label(c,String(j),Math.sin(j*PI/6)*104,-Math.cos(j*PI/6)*104,26,'#202121','center','Arial');
  label(c,'CJ 1904',0,52,11,'#835236','center','Arial');
}

function dormLifts(k,floor,views){
  const {box,sign,cyl,local,rect}=k;
  const x=-2.04,centres=[20.445,15.622],ink='#252728',dust='#d9c5b0';
  // Looking back from the hall, the south car is on the viewer's left.
  const lifts=centres.map((z,i)=>{
    const car=makeLift(k,floor,x,z,{
      ry:-Q,title:'学生公寓 · '+(i+1)+'号',levels:dormLevels,
      height:H,nearWidth:2.12,nearDepth:1.77
    });
    local(x,0,z,-Q,()=>{
      // Recessed black surround, lower stone trim and a second inner jamb.
      box(0,2.554,-.197,2.337,.181,.179,ink);
      box(0,2.651,-.196,2.326,.014,.164,'#545554');
      box(0,2.459,-.157,2.042,.029,.192,'#404547');
      for(const s of both){
        box(s*1.083,1.245,-.171,.166,2.49,.213,ink);
        box(s*1.015,1.228,-.279,.025,2.456,.011,'#484e52');
        box(s*1.021,1.246,-.012,.047,2.496,.141,'#3b4045');
        box(s*1.672,.104,-.229,1.004,.206,.039,'#272931');
        box(s*1.672,.847,-.212,1.002,1.278,.025,dust);
        box(s*1.672,.849,-.227,1.002,.007,.008,'#96775f');
        box(s*1.672,1.517,-.224,1.002,.055,.029,'#624f47');
        box(s*1.672,1.555,-.226,1.002,.014,.028,'#c1a07a');
      }
    });
    return car;
  });
  // Solid returns close the three gaps between the lift housings. At the
  // north corner the return also borders the cross corridor to the dorms.
  for(const [a,b] of [[13.01,15.622-2.202],[15.622+2.202,20.445-2.202],[20.445+2.202,22.924]]){
    const z=(a+b)/2,d=b-a;
    box(-3.376,H/2,z,3.068,H,d,'#ece9dd');rect(-3.376,z,3.068,d,H);
    box(-3.36,.853,z,3.082,1.333,d+.009,dust);
    box(-3.354,1.523,z,3.078,.059,d+.015,'#69524a');
    box(-3.348,.103,z,3.081,.206,d+.028,'#242631');
  }
  box(-3.47,H/2,13.082,2.894,H,.146,'#eee8d7');
  sign(-3.389,1.883,12.999,1.815,.424,'←   电 梯 厅',{bg:'#263b53',fg:paper,ry:PI,res:242});
  // Metal ceiling and recessed fittings are continuous across both bays.
  box(1.529,3.371,17.97,6.778,.147,9.882,'#f1efe8');
  sign(.158,3.291,17.97,3.056,9.878,dormSoffit,{rx:Q,res:768});
  for(const s of both)box(.158+s*1.54,3.285,17.97,.024,.032,9.88,'#4b5257');
  for(const z of [14.02,16.76,19.47,22.155]){
    for(const x of [-1.592,1.982]){
      cyl(x,3.285,z,.122,.105,.036,'#454848',18);
      cyl(x,3.262,z,.092,.088,.018,'#ffffe7',18);
    }
    box(3.514,3.267,z,1.28,.081,.334,'#a4adae');
    box(3.514,3.218,z,1.179,.018,.27,'#fffde6');
  }
  for(const z of [14.371,19.776]){
    cyl(.14,3.274,z,.117,.111,.043,'#e2e2df',19);
    cyl(.14,3.235,z,.094,.084,.034,'#cccac0',19);
    cyl(.14,3.207,z,.078,.072,.023,'#e0e0d7',19);
    cyl(.172,3.192,z,.007,.007,.011,'#d68656',8);
  }
  for(const z of [15.08,20.41]){
    box(.917,3.289,z,.128,.048,.147,'#62666d');
    cyl(.917,3.237,z,.021,.021,.059,'#9b8067',9);
    cyl(.917,3.204,z,.044,.039,.016,'#ae9071',13);
  }
  // A waiting nook opens off the circulation lane by the duty counter.
  local(4.919,0,16.26,-Q,()=>{
    box(0,.843,.043,6.544,1.323,.052,dust);
    box(0,1.524,.054,6.54,.051,.069,'#705644');
    box(0,1.556,.057,6.54,.017,.065,'#cba683');
    box(0,.094,.061,6.541,.177,.07,'#282d36');
    for(let j=-4;j<=4;j++)box(j*.713,.846,.073,.007,1.301,.009,'#826654');
    box(0,.846,.074,6.534,.006,.007,'#a68871');
  });
  // The lift lobby narrows where the tan tiled wall carries the chalkboard.
  local(1.65,0,15.321,-Q,()=>{
    box(0,H/2,0,4.226,H,.152,'#eeeee8');rect(0,0,4.226,.152,H);
    box(0,.84,0,4.236,1.343,.199,dust);
    box(0,.104,0,4.246,.208,.231,'#292d34');
    box(0,1.517,0,4.244,.055,.225,'#624f47');
    box(0,1.555,0,4.241,.014,.22,'#c1a07a');
    for(let j=-2;j<=2;j++)box(j*.704,.849,.101,.008,1.289,.009,'#977f69');
    box(0,.849,.101,4.231,.007,.009,'#ab9279');
    box(.442,1.992,.139,3.061,1.311,.061,'#777971');
    sign(.442,1.992,.174,2.981,1.231,dutyBoard,{res:682});
    box(.442,1.331,.2,3.053,.041,.132,'#abb0a2');
    for(let j=0;j<3;j++)cyl(-.737+j*.193,1.363,.216,.012,.012,.129,j?'#fff1d7':'#eab3aa',7,0,0,Q);
    box(.03,1.378,.212,.181,.058,.087,'#dfc18a');
    box(.03,1.405,.212,.183,.019,.089,'#666355');
    cyl(-1.607,2.168,.131,.26,.26,.108,'#48484b',42,0,Q);
    cyl(-1.607,2.168,.188,.243,.243,.014,'#c6b7a6',42,0,Q);
    sign(-1.607,2.168,.203,.46,.46,lobbyClock,{bg:null,res:236});
    const hand=new T.MeshBasicMaterial({color:0x202121});
    for(const [period,length,width,depth] of [[720,.108,.012,.207],[60,.157,.008,.211]]){
      const shape=new T.PlaneGeometry(width,length+.033).translate(0,(length-.033)/2,0);
      const mesh=k.add(new T.Mesh(shape,hand));
      mesh.position.set(-1.607,2.168,depth);
      const turn=()=>{mesh.rotation.z=-2*PI*views.minute/period};
      turn();k.anim(turn);
    }
    cyl(-1.607,2.168,.216,.014,.014,.008,'#ac551f',15,0,Q);
  });
  // A clear doorway between the counter and board leads to the floor plan.
  for(const z of [17.458,18.733]){
    box(1.662,1.244,z,.239,2.488,.098,'#554138');
    rect(1.662,z,.239,.098,2.488);
  }
  box(1.662,2.507,18.095,.242,.142,1.372,'#534039');
  box(1.662,2.995,18.095,.155,.85,1.354,'#eeeae1');
  rect(1.662,18.095,.239,1.372,.976,2.444);
  sign(1.576,2.872,18.095,.934,.276,'楼层索引',{bg:'#314b5d',fg:paper,ry:-Q,res:172});
  return lifts;
}

function furnish(k,old,floor,unit=-1,views=null){
  const {box,cyl,beam,sign,patch,local,rect}=k;
  const {soft,finish}=upholstered(k);
  const colors=roomPalette(old);
  const {door,trim,wall,frame,wood,skirt}=colors;
  const D=old?17:46;
  const rnd=randomStream(1904+floor*227+Number(old)*611+(unit+1)*547);
  const dry=tilePattern(old),wet=tilePattern(old,true,true);
  const sleepingFloor=tilePattern(old,false,true);
  const sticky=slipArt((floor-1+(old?3:0))%roomNotes.length);
  const floorIndex=directory(old,floor,colors);
  const pick=items=>items[Math.floor(rnd()*items.length)];
  const gray='#b9c3c4';
  function floorPanel(x,z,w,d,texture=dry,y=.007) {
    sign(x,y,z,w,d,texture,{rx:-Q,res:512});
  }
  function divider(x,z,w,d) {
    box(x,H/2,z,w,H,d,wall);rect(x,z,w,d,H);
    box(x,.55,z,w+.025,1.10,d+.025,skirt);
    box(x,1.125,z,w+.029,.034,d+.029,trim);
    box(x,.075,z,w+.045,.15,d+.045,frame);
  }
  function light(x,z,size=1.24,ry=0){
    local(x,H,z,ry,()=>{
      box(0,-.045,0,size+.12,.09,.295,gray);
      box(0,-.097,0,size+.025,.035,.223,chalk);
      for(const a of both)box(0,-.13,a*.064,size,.039,.066,'#fbffe9');
    });
  }
  function windowWall(x,z,span,ry=0,curtain=false) {
    local(x,0,z,ry,()=>{
      const width=span-.34;
      box(0,.468,0,span,.936,.202,skirt);box(0,3.165,0,span,.51,.202,wall);
      box(0,.94,.044,span-.015,.083,.433,chalk);
      box(0,.073,0,span,.146,.235,frame);
      rect(0,0,span,.222,H);
      views.pane(0,1.93,-.042,width+.06,2.12);
      for(const a of both)box(a*(span-.176)/2,1.933,0,.176,2.018,.202,wall);
      for(let i=0;i<=4;i++)box((i/4-.5)*width,1.937,.032,i%2?.038:.059,1.97,.086,frame);
      for(const y of [.992,2.523,2.883])box(0,y,.042,width,.058,.104,frame);
      for(const s of both)box(s*.036,1.688,.099,.031,.186,.048,gray);
      if(curtain){
        beam(-span/2+.05,3.10,.245,span/2-.05,3.10,.245,.023,steel,8);
        for(const s of both)for(let i=0;i<4;i++){
          const dx=s*(span/2-.11-i*.094),v=.026*Math.cos(i*2.4);
          box(dx,1.772,.254+v,.115,2.58+.02*(i%2),.093,i%2?trim:door);
          box(dx,1.338,.308+v,.112,.055,.02,brass);
        }
      }
    });
  }
  function wallAC(x,z,side=0){
    local(x,2.884,z,side,()=>{
      soft(0,0,0,1.07,.31,.26,.046,'#ecefe6');
      box(0,-.079,.13,.947,.061,.02,frame);
      box(0,-.1,.15,.929,.017,.04,gray,0,.43);
      box(.403,.032,.132,.075,.042,.01,'#76b5a9');
      sign(.403,.032,.14,.068,.034,'26',{bg:null,fg:chalk,res:64});
      box(-.355,.022,.134,.14,.016,.01,'#699bab');
      beam(-.5,.085,0,-.902,.085,0,.037,'#d6d6c7',7);
    });
  }
  function vase(x,y,z,size=1){
    cyl(x,y+.094*size,z,.103*size,.075*size,.183*size,oak,9);
    cyl(x,y+.16*size,z,.119*size,.11*size,.036*size,'#d09a70',9);
    cyl(x,y+.183*size,z,.099*size,.099*size,.015*size,edge,9);
    for(let j=0;j<8;j++){
      const a=j*2.4,upper=.12+.22*rnd(), reach=.08+.132*rnd();
      const dx=Math.sin(a)*size*reach,dz=Math.cos(a)*size*reach;
      beam(x,y+.17*size,z,x+dx,y+(.18+upper)*size,z+dz,.009*size,'#4c8256',5);
      k.ball(x+dx*.81,y+(.18+upper*.85)*size,z+dz*.87,size*.064,size*.069,size*.056,
        ['#48825b','#689855','#9eaf51'][j%3],0);
    }
  }
  function bottle(x,y,z,col,cap='#eff2e0'){
    const h=.143+rnd()*.077;
    cyl(x,y+h/2,z,.034,.042,h,col,9);
    cyl(x,y+h+.015,z,.027,.027,.035,cap,8);
    cyl(x,y+h*.43,z,.041,.042,h*.23,'#f3eacb',9);
  }
  function books(x,y,z,n){
    for(let i=0;i<n;i++){
      const bx=x+.036*i,h=.181+rnd()*.092;
      box(bx,y+h/2,z,.032,h,.166,pick(bindings),0,0,i===n-1?-.084:0);
      box(bx,y+.045,z+.087,.023,.024,.004,paper);
    }
  }
  function stool(x,z){
    soft(x,.437,z,.382,.052,.343,.024,wood);
    for(const dx of both)for(const dz of both)box(x+.149*dx,.208,z+dz*.132,.032,.426,.032,steel);
    box(x,.156,z-.132,.303,.028,.03,steel);
    box(x,.156,z+.132,.303,.028,.03,steel);
  }
  function boardingBag(x,y,z,shade){
    soft(x,y+.267,z,.36,.5,.264,.074,shade);
    soft(x,y+.172,z+.122,.312,.202,.086,.036,shade);
    box(x,y+.256,z+.166,.27,.01,.01,midnight);
    box(x,y+.379,z+.132,.121,.047,.013,paper);
    box(x,y+.525,z,.113,.036,.031,midnight);
    for(const dir of both)box(x+dir*.121,y+.231,z-.148,.025,.35,.056,midnight);
  }
  function trunk(x,z) {
    const accent=pick(bagColors);
    soft(x,.35,z,.405,.593,.252,.049,accent);
    box(x,.36,z,.416,.043,.258,midnight);
    for(let i=-2;i<=2;i++)box(x+i*.056,.352,z+.131,.012,.467,.012,accent);
    for(const t of both){
      box(x+t*.101,.73,z,.018,.22,.023,steel);
      cyl(x+t*.135,.061,z,.054,.054,.08,frame,8,0,Q);
    }
    box(x,.85,z,.245,.043,.043,frame);rect(x,z,.413,.266,.872);
  }
  const fans=[];
  function fan(x,z){
    cyl(x,H-.19,z,.028,.026,.39,steel,8);
    cyl(x,H-.385,z,.14,.10,.123,'#eee8d5',12);
    const p=new T.Vector3(x,H-.43,z).applyMatrix4(k.getMatrix());
    fans.push({p,phase:rnd()*4,rate:rnd()>.33?4+rnd():.2});
  }
  function spinFans(){
    const g=new T.BufferGeometry(),v=[];
    for(let i=0;i<3;i++){
      const a=i*2*PI/3;
      const blade=(u,v,w)=>[Math.cos(a)*u-Math.sin(a)*w,v,Math.sin(a)*u+Math.cos(a)*w];
      const points=[blade(.09,-.015,-.051),blade(.67,-.02,-.065),blade(.707,.018,.092),blade(.112,.016,.065)];
      v.push(...points[0],...points[1],...points[2],...points[2],...points[3],...points[0]);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
    const o=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:'#f5eee0',side:T.DoubleSide}),fans.length);
    o.name='寝室 · 吊扇';k.add(o);
    const m=new T.Matrix4();
    function rotate(t){
      for(let i=0;i<fans.length;i++){
        const {p,phase,rate}=fans[i];
        o.setMatrixAt(i,m.makeRotationY(phase-rate*t).setPosition(p));
      }
      o.instanceMatrix.needsUpdate=true;
    }
    rotate(0);k.anim(rotate);
  }


  function quilt(y,shade,head){
    const x=-.56*head;
    soft(x,y+.055,0,.571,.096,.717,.044,shade);
    soft(x+.019*head,y+.13,-.019,.558,.083,.687,.039,shade);
    box(x+.017*head,y+.103,.333,.519,.012,.009,'#6787a4');
    soft(x+.047*head,y+.194,.002,.538,.077,.642,.036,shade);
    box(x+.048*head,y+.181,.324,.473,.014,.011,paper);
    soft(.676*head,y+.072,-.033,.394,.122,.719,.059,'#f6f4df',head*.04);
    box(.676*head,y+.054,.331,.353,.013,.009,'#bccbd3');
  }
  function desk(w,deskColors,open,seat){
    const a=w*.5,top=.761;
    const {outside,inside}=deskColors;
    box(0,top+.038,.05,w,.079,.811,outside);
    box(0,top+.032,.462,w,.045,.025,edge);
    box(0,.895,-.341,w,1.321,.077,inside);
    for(const s of both)box(s*(a-.025),.754,.035,.05,1.5,.82,outside);
    box(0,1.188,-.17,w-.033,.043,.388,outside);
    box(0,1.48,-.17,w,.048,.388,outside);
    box(-a+.414,1.339,-.151,.042,.292,.378,outside);
    if(open){
      books(-a+.06,1.211,-.103,8);
      for(let i=0;i<4;i++)box(a-.222,1.236+i*.044,-.111,.267,.038,.226,pick(bindings),.12*(i%2));
    }else sign(0,1.333,.006,w-.108,.234,shelfArt,{res:194});
    if(rnd()<.65){
      sign(-a*.51,1.006,-.298,.174,.238,paperSlips,{res:104});
      box(-a*.51,1.111,-.282,.049,.019,.009,brass);
    }
    if(seat)stool(.003,.461+rnd()*.101);
    if(rnd()<.78){
      for(let j=0;j<3;j++) {
        const y=.855+j*.033;
        box(-a+.195,y,.21,.225,.032,.286,pick(bindings),.082*(j-1));
        box(-a+.195,y,.351,.207,.022,.009,paper);
      }
      box(-a+.195,.948,.219,.16,.008,.18,'#fffce9',-.12);
      box(-a+.195,.958,.231,.19,.006,.012,midnight,.33);
    }
    if(rnd()<.5){
      bottle(a-.123,.839,.11,pick(bagColors));
    }else{
      cyl(a-.128,.901,.103,.052,.056,.135,pick(bindings),9);
      for(let j=0;j<4;j++)beam(a-.148+.011*j,.96,.106,a-.2+.039*j,1.058+rnd()*.047,.107,
        .0056,pick(bindings),5);
    }
  }
  function cabinet(x,z,w,h,secure=true){
    local(x,0,z,0,()=>{
      box(0,h/2,0,w,h,.791,edge);
      box(0,h/2,.396,w-.033,h-.05,.034,wood);
      sign(0,h/2,.415,w-.052,h-.066,slat,{res:324});
      for(const s of both)box(w*.443,h*(.524+.263*s),.421,.017,.067,.023,steel);
      box(-w*.28,h*.61,.43,.02,.147,.025,pencil);
      if(secure)for(let i=0;i<3;i++)box(0,h*.81+i*.036,.421,w*.37,.014,.016,edge);
      box(0,h*.2,.419,w-.03,.012,.011,edge);
      box(0,h*.129,.431,.114,.021,.028,frame);
    });
  }
  function mattress(y,shade,head,upper){
    box(0,y-.103,0,2.028,.085,1.005,old?'#829997':frame);
    box(0,y-.119,.505,2.015,.032,.012,old?'#c8d7ce':steel);
    soft(0,y-.022,0,1.941,.089,.959,.041,'#c4d6e1');
    sign(0,y+.024,0,1.913,.92,bedding,{rx:-Q,res:252});
    sign(0,y-.017,.483,1.862,.067,bedding,{res:208});
    quilt(y+.024,shade,head);
    if(upper){
      const dark=old?'#456665':frame;
      for(let i=0;i<2;i++)beam(-.885,y+.126+i*.151,.532,.411,y+.126+i*.151,.532,.0177,dark,7);
      for(let i=0;i<5;i++)beam(-.885+i*.324,y-.081,.532,-.885+i*.324,y+.276,.532,.0148,dark,7);
      if(rnd()<.38){
        const c=pick([sky,'#d29784','#79ac9a','#dae5cf','#f3cf89']);
        soft(-.58,y+.113,.558,.292,.356,.056,.019,c);
        for(let i=0;i<2;i++)box(-.58,y-.025+i*.021,.587,.279,.009,.006,paper);
      }
    }
  }
  function bed(number,loft){
    const main=loft?frame:'#54746e', accent=pick(linen),height=loft?1.762:1.586;
    const ht=height+.371;
    for(const a of both)for(const b of both) {
      box(a*.997,ht/2,b*.481,.049,ht,.049,main);
      box(a*.997,.036,b*.481,.063,.07,.063,pencil);
      cyl(a*.997,ht+.004,b*.481,.034,.036,.028,gray,8);
    }
    for(const x of [-.997,.997]){
      for(let j=0;j<2;j++)box(x,height+.136+j*.18,0,.04,.033,.927,main);
      box(x,height+.191,-.102,.04,.275,.023,main);
    }
    mattress(height,accent,number%2?1:-1,true);
    for(const x of [.501,.89])beam(x,.045,.648,x,height+.248,.514,.024,main,8);
    for(let i=0;i<5;i++){
      const r=(i+1)/6;
      box(.695,r*height+.025,.648-.115*r,.424,.048,.104,main);
      box(.695,r*height+.053,.648-.115*r,.366,.009,.077,'#b3beb9');
    }
    box(-.122,height-.103,.527,.215,.09,.015,paper);
    sign(-.122,height-.103,.538,.177,.076,number+' 号',{...inkType,res:96});
    if(loft){
      cabinet(-.67,.035,.58,1.588);
      local(.083,0,0,0,()=>desk(.884,{outside:wood,inside:'#c99a69'},number%2===1,true));
      box(.762,.83,.042,.405,1.574,.781,wood);
      for(let j=0;j<3;j++){
        box(.769,.302+.468*j,.437,.37,.386,.027,'#b78051');
        box(.769,.304+.468*j,.448,.307,.314,.023,'#79573e');
      }
      if(rnd()<.48)boardingBag(-.601,.02,.626,pick(bagColors));
    }else{
      mattress(.503,pick(linen),number%2?-1:1,false);
      // A pair of low storage boxes just beneath the bottom berth.
      for(const s of both){
        box(s*.444,.187,.049,.719,.303,.637,pick(['#9cb5bb','#838d89','#bb926d','#7f979f']));
        box(s*.444,.338,.049,.748,.041,.65,gray);
        box(s*.444,.233,.37,.152,.054,.022,frame);
      }
      box(-.122,.399,.529,.215,.09,.015,paper);
      sign(-.122,.399,.54,.177,.076,(number+1)+' 号',{...inkType,res:96});
      if(rnd()<.59)boardingBag(-.648,.011,.633,pick(bagColors));
    }
    rect(0,.097,2.079,1.271,ht+.03);
  }
  function ironOn(c,w,h){
    c.scale(w/120,h/120);
    c.fillStyle='#ffaf32';c.beginPath();c.arc(57,53,36,0,PI*2);c.fill();
    c.fillStyle='#ec7844';c.beginPath();c.arc(57,53,36,0,PI);c.fill();
    c.strokeStyle=midnight;c.lineWidth=3.4;
    c.beginPath();c.moveTo(26,53);c.lineTo(53,53);c.lineTo(53,38);c.lineTo(91,38);
    c.moveTo(37,56);c.lineTo(37,80);c.lineTo(44,86);c.lineTo(44,56);
    c.moveTo(51,59);c.lineTo(51,74);c.lineTo(63,85);c.lineTo(63,65);c.lineTo(91,65);c.lineTo(91,45);
    c.moveTo(58,58);c.lineTo(83,58);c.lineTo(83,47);c.lineTo(68,47);c.stroke();
    label(c,'长 郡',59,103,20,midnight,'center','KaiTi');
    label(c,'1904',83,80,10,midnight,'center','Arial');
  }
  function laundryShirt(x,y,z,kind,ry=0){
    local(x,y,z,ry,()=>{
      const summer=kind===1,winter=kind===2;
      const upper=winter?'#479cca':chalk,lower=summer?chalk:midnight;
      const sleeve=winter?upper:midnight, rib='#13213a';
      beam(0,0,0,0,-.105,0,.009,steel,6);
      for(const s of both)beam(0,-.08,0,s*.193,-.19,0,.009,steel,6);
      soft(0,-.26,0,.359,.178,.069,.024,upper);
      soft(0,-.492,0,.348,.329,.068,.021,lower);
      soft(0,-.176,.006,.139,summer?.031:.057,.093,.012,rib);
      for(const s of both){
        const a=s*(summer?.433:.208);
        soft(s*.197,-.307,0,.11,.265,.083,.025,kind===0?chalk:sleeve,0,a);
        if(!summer){
          soft(s*.221,-.533,.005,.09,.311,.079,.021,sleeve,0,-.036*s);
          box(s*.216,-.677,.005,.085,.032,.078,rib);
          beam(s*.111,-.507,.033,s*.157,-.566,.033,.006,rib,5);
        }else{
          box(s*.247,-.41,0,.111,.026,.086,rib,0,0,a);
          beam(s*.067,-.187,.027,s*.153,-.223,.027,.017,sleeve,6);
        }
      }
      box(0,-.644,.003,.342,.031,.069,rib);
      if(summer)sign(0,-.381,.036,.19,.19,ironOn,{bg:null,res:112});
      else{
        box(0,winter?-.398:-.255,.036,.009,winter?.444:.18,.008,rib);
        box(.001,-.208,.046,.011,.032,.01,steel);
        sign(.085,-.275,.036,.061,.061,ironOn,{bg:null,res:112});
        if(!winter){
          for(const s of both)for(const dy of [-.386,-.41])
            box(.108*s,dy,0,.122,.009,.071,chalk);
          sign(0,-.4,.038,.086,.041,'长郡',{...whiteType,font:'KaiTi',res:80});
        }
      }
    });
  }
  function washBay(t){
    local(1.834*t,0,-7.144,-Q*t,()=>{
      // Sliding partition is parked at the side of the opening.
      for (const side of both) {
        box(.864*side,1.249,0,.079,2.498,1.091,'#d5e1d7');
        rect(.864*side,0,.079,1.091,2.498);
      }
      sign(0,1.247,-.524,1.652,2.489,ceramic,{res:302});
      box(0,2.539,.527,1.795,.108,.063,door);
      box(0,.032,.527,1.795,.052,.068,trim);
      box(-.613,1.246,.536,.422,2.453,.054,door);
      box(-.613,1.237,.536,.376,2.378,.067,'#c1d7d6');
      box(-.468,1.063,.579,.037,.225,.035,steel);
      rect(-.613,.536,.422,.08,2.453);
      sign(-.611,1.681,.576,.252,.493,'洗漱间',{bg:door,fg:chalk,vertical:true,res:160});
      beam(-.144,.963,-.485,-.144,2.083,-.485,.019,steel,8);
      beam(-.144,2.075,-.485,-.144,2.075,-.233,.019,steel,8);
      cyl(-.144,2.035,-.223,.052,.118,.075,steel,12);
      cyl(-.144,1.999,-.223,.094,.094,.009,'#bdd0cb',12);
      box(-.144,.988,-.471,.233,.076,.093,gray);
      for(const s of both)cyl(-.144+s*.085,.99,-.406,.03,.028,.052,s===1?'#ac5b4a':indigo,9,0,Q);
      box(.488,1.211,-.407,.459,.034,.212,steel);
      bottle(.413,1.23,-.431,'#74b097');
      bottle(.557,1.23,-.392,'#ddb557');
      box(.128,.02,.151,.165,.018,.161,steel);
      for(let i=-1;i<=1;i++)box(.129,.033,.151+.035*i,.103,.01,.015,pencil);
    });
  }
  function basin(x,z,depth,wide) {
    const side=(wide-.506)*.5;
    box(x,.757,z,.509,.029,.372,'#b7cfca');
    for(const s of both){
      box(x+s*(.252+side/2),.783,z,side+.004,.083,depth,chalk);
      box(x,.783,z+s*(depth+.341)*.25,.51,.083,(depth-.341)*.5,chalk);
    }
    cyl(x,.774,z,.023,.022,.007,steel,9);
    cyl(x,.78,z,.013,.013,.007,pencil,9);
    beam(x,.816,z-.221,x,1.036,z-.221,.021,steel,10);
    beam(x,1.035,z-.221,x,1.035,z-.064,.019,steel,10);
    cyl(x,1.012,z-.065,.023,.029,.054,gray,10);
    box(x,1.076,z-.185,.037,.016,.103,gray,0,-.163);
  }
  function washroom(){
    floorPanel(0,-7.318,4.84,2.309,wet,.012);
    windowWall(0,-8.451,5,0);
    for(const s of both){
      divider(1.709*s,-6.11,1.398,.102);
      box(s*1.025,1.241,-6.104,.064,2.481,.179,door);
    }
    box(0,2.936,-6.108,2.088,.97,.152,wall);
    box(0,2.467,-6.108,2.027,.108,.179,door);
    box(0,.019,-6.104,2.035,.037,.174,trim);
  }
  function amenities(room){
    for(const t of old?both:[-1])washBay(t);
    const sinkX=old?0:.59,breadth=old?1.749:2.194;
    local(sinkX,0,-8,0,()=>{
      box(0,.374,0,breadth-.075,.74,.486,'#a1c0c1');
      for(const s of both){
        const c=s*breadth/4;
        basin(c,0,.552,breadth/2);
        box(c,.382,.251,breadth/2-.077,.618,.022,'#bed9d4');
        box(s*.115,.524,.277,.113,.024,.031,steel);
        cyl(c-.292,.894,-.068,.057,.053,.14,s===1?sky:'#d48d70',9);
        beam(c-.294,.954,-.067,c-.325,1.051,-.063,.008,paper,5);
        box(c-.325,1.052,-.063,.023,.043,.018,s===1?steel:indigo);
      }
      bottle(0,.832,.045,'#4ca19b');
      bottle(-breadth*.416,.831,.09,pick(bagColors));
      rect(0,0,breadth,.552,.845);
    });
    beam(-1.216,2.603,-7.293,1.24,2.603,-7.293,.019,'#7f989f',8);
    for(const s of both){
      beam(s*1.204,H,-7.293,s*1.204,2.603,-7.293,.017,steel,8);
      cyl(s*1.204,H-.033,-7.293,.064,.041,.064,gray,10);
    }
    laundryShirt(.662,2.603,-7.292,room%2?1:0,-.31);
    laundryShirt(-.699,2.603,-7.292,room%2?2:1,.46);
    wallAC(0,-5.918,0);
  }
  function roomFront(number){
    for(const s of both){
      const x=s*1.689;
      divider(x,entryZ,1.483,.153);
      box(s*.948,1.316,entryZ,.088,2.632,.254,door);
      box(s*.953,1.331,entryZ+.141,.026,2.664,.026,trim);
    }
    box(0,3.089,entryZ,1.941,.67,.152,wall);
    box(0,2.627,entryZ,1.905,.516,.088,'#71989e');
    box(0,2.368,entryZ,1.99,.106,.225,door);
    box(0,2.901,entryZ,1.99,.065,.226,door);
    box(0,2.642,entryZ,.041,.508,.226,door);
    rect(0,entryZ,1.976,.22,H-2.326,2.326);
    box(0,.017,entryZ,1.92,.024,.204,frame);
    // The open leaf rests against the hall wall, leaving a 1.81 m entry.
    box(1.592,1.144,entryZ+.172,1.222,2.274,.075,door);
    box(1.592,.658,entryZ+.214,1.026,1.101,.017,old?'#649383':'#4b8098');
    box(1.592,1.699,entryZ+.211,.928,.614,.03,frame);
    box(1.592,1.699,entryZ+.233,.85,.53,.024,'#9abec2');
    box(2.015,.99,entryZ+.257,.163,.029,.049,'#cccec9');
    rect(1.592,entryZ+.172,1.214,.074,2.289);
    box(-1.65,2.07,entryZ+.129,.874,.369,.088,door);
    sign(-1.65,2.065,entryZ+.182,.831,.324,String(number),{bg:door,fg:paper,border:paper,res:204,pad:.067,tracking:.12});
    sign(-1.65,1.424,entryZ+.093,.526,.634,notes,{res:236});
    sign(.005,3.036,entryZ+.083,1.02,.195,'高'+['一','二','三'][Math.floor((floor-1)/(old?2:4))%3]+'年级',{...inkType,res:168});
  }
  function fittings(i){
    amenities(i);
    for(const s of both){
      const max=old?(s===1?2:1):3;
      for(let j=0;j<max;j++){
        const num=(s===-1?0:old?2:3)+(old?j*2:j)+1;
        local(1.824*s,0,-.08-j*2.312,-s*Q,()=>bed(num,!old));
      }
      if(old){
        if(s===-1)local(-1.907,0,-2.392,Q,()=>{
          for(const d of both)local(.506*d,0,0,0,()=>desk(.967,{outside:wood,inside:maple},true,true));
          rect(0,.121,2.12,1.287,1.56);
        });
        local(s*1.907,0,-4.749,-s*Q,()=>{
          cabinet(-.767,0,.47,1.86);
          local(.078,0,0,0,()=>desk(1.197,{outside:wood,inside:maple},true,true));
          cabinet(.868,0,.371,1.86);
          rect(0,.121,2.12,1.287,1.89);
          if((floor+i+s)%2===0)boardingBag(.811,.01,.573,pick(bagColors));
        });
      }
    }
  }
  function silhouette(){
    for(const s of both){
      for(let j=0;j<3;j++){
        local(1.824*s,0,-.08-j*2.312,-s*Q,()=>{
          if(old&&(j===2||s===-1&&j===1)){
            box(0,.784,-.124,1.984,1.521,.504,wood);
            box(0,.794,.182,1.989,.082,.46,oak);
            box(0,1.316,.176,1.875,.239,.091,edge);
            return;
          }
          const y=old?1.586:1.762;
          for(const d of both)box(d*.996,y/2+.182,.472,.063,y+.364,.063,frame);
          box(0,y-.075,0,2.047,.161,.988,gray);
          box(-.216,y+.232,.531,1.317,.045,.049,frame);
          box(.671,y+.091,0,.461,.146,.73,paper);
          box(-.606,y+.13,0,.582,.235,.718,sky);
          for(const x of [.526,.899])box(x,.845,.579,.042,1.689,.054,frame);
          for(let n=1;n<=5;n++)box(.711,n*y/6,.582,.426,.038,.063,frame);
          if(old){
            box(0,.455,0,2.016,.157,.984,gray);
            box(-.629,.586,0,.425,.151,.763,paper);
            box(.573,.63,0,.583,.206,.718,sky);
            box(0,.193,.072,1.592,.296,.623,trim);
          }else{
            box(-.666,.788,.023,.586,1.576,.787,wood);
            box(.74,.794,.023,.406,1.588,.782,edge);
            box(.084,.76,.058,.891,.084,.87,wood);
            box(.084,1.07,-.199,.891,1.062,.347,oak);
            box(.06,.416,.521,.38,.076,.377,maple);
          }
        });
      }
    }
    box(old?0:.59,.404,-8,old?1.749:2.194,.81,.538,'#aecac8');
    box(0,2.884,-5.918,1.069,.31,.263,chalk);
    for(const s of both)box(.653*s,2.171,-7.292,.38,.522,.071,s===1?paper:sky);
  }
  function templates(){
    // Keep the models in separate cells of a single kit so they share the
    // same texture atlas and the same graphics resources across 22 rooms.
    const tk=makeKit(new T.Group(),1904+floor,{terrain:false});
    const parts=[0,1,2].map(i=>{
      furnish(tk,old,floor,i);
      const group=new T.Group();
      group.position.set(-unitX(i),0,-12);
      const obstacles=tk.obstacles.filter(o=>Math.abs(o.x-unitX(i))<4);
      return {group,obstacles};
    });
    tk.finish();
    const bb=new T.Box3(),center=new T.Vector3();
    for(const part of [...tk.root.children]){
      bb.setFromObject(part).getCenter(center);
      // Sunlight is blocked by the concrete ceiling. Furniture uses the
      // indoor contact pass instead of duplicating the full shadow draw.
      part.traverse(m=>{if(m.isMesh)m.castShadow=false});
      parts[Math.round((center.x-unitX(0))/84)].group.add(part);
    }
    return parts;
  }
  function room(i,entry,model,low){
    const [x,z,yaw]=entry;
    local(x,0,z,yaw,()=>local(0,0,-entryZ,0,()=>{
      floorPanel(0,-2.283,4.837,7.488,sleepingFloor);
      roomFront(floor*100+i+1);washroom();
      light(0,-.69,1.31,Q);light(0,-4.373,1.31,Q);
      fan(0,-2.417);
      k.add(new Furniture(model.group.clone(),low.group.clone()));
      for(const o of model.obstacles)rect(o.x+model.group.position.x,o.z-12,o.x2-o.x1,o.z2-o.z1,o.top-o.bottom,o.bottom);
      if(i===3)local(1.824,0,-2.392,-Q,()=>{
        const height=old?1.586:1.762;
        sign(.173,height-.146,.555,.224,.224,sticky,{rz:.07,res:208});
        box(.165,height-.046,.571,.088,.022,.011,'#d9b882',0,0,-.045);
      });
      trunk(i%2?-1.299:1.291,1.124);
      box(0,.019,.886,1.24,.019,.561,i%2?trim:'#c5b590');
      for(let j=-3;j<=3;j++)box(0,.034,.892+j*.06,1.173,.007,.011,i%2?'#abcac5':'#a29172');
      box(0,3.299,1.351,4.84,.196,.324,colors.beam);
    }));
  }
  function hallShell(){
    box(0,-.081,0,W+.21,.162,D+.24,'#bbb8a9');
    box(0,H+.089,0,W+.235,.178,D+.308,'#d9d9cb');
    rect(0,0,W+.235,D+.308,.178,H);
    const list=plan(old),models=templates();
    for(let i=0;i<list.length;i++)room(i,list[i],models[(i+floor+Math.floor(i/4))%2],models[2]);
    spinFans();
    for(let i=-4;i<=4;i++){
      divider(i*5,old?-3.482:-17.982,.164,10.106);
      if(!old&&i!==0)divider(i*5,17.982,.164,10.106);
    }
    if(!old)for(const s of both)for(let j=-2;j<=2;j++)divider(s*14.983,5*j,10.104,.164);
  }
  function border(z,w){
    box(0,3.27,z,w,.288,.223,colors.beam);
    patch(0,z,w-.144,.063,door,.017);
    patch(0,z+.092,w-.15,.016,trim,.017);
  }
  function bench(x,z,yaw,width=2.32){
    local(x,0,z,yaw,()=>{
      for(const s of both){
        box(s*(width/2-.182),.267,0,.093,.467,.486,steel);
        box(s*(width/2-.182),.649,-.23,.055,.511,.06,steel);
        box(s*(width/2-.182),.037,0,.241,.039,.54,frame);
      }
      for(let j=-2;j<=2;j++)box(0,.478,j*.092,width,.062,.079,wood);
      for(let j=0;j<3;j++)box(0,.617+j*.106,-.191,width,.088,.052,oak);
      box(0,.962,-.181,width,.046,.069,wood);
      rect(0,0,width,.536,.96);
    });
  }
  function notice(x,z,yaw,art=floorIndex){
    local(x,1.829,z,yaw,()=>{
      box(0,0,0,2.364,1.336,.082,frame);
      box(0,0,.049,2.302,1.272,.024,paper);
      sign(0,0,.068,2.212,1.221,art,{res:art===floorIndex?672:512});
    });
  }
  function guide(x,z,ry,title,back){
    local(x,2.728,z,ry,()=>{
      for(const s of both)box(s*1.093,.422,0,.017,.545,.017,steel);
      box(0,0,0,2.888,.409,.106,door);
      box(0,-.202,.001,2.888,.021,.114,brass);
      sign(0,0,.059,2.698,.316,title,{...whiteType,res:400});
      sign(0,0,-.059,2.698,.316,back,{...whiteType,res:404,ry:PI});
      rect(0,0,2.898,.108,.432,-.214);
    });
  }
  function endWindow(s,z){
    windowWall(20*s,z,old?3.55:3.045,-Q*s,true);
    vase(19.67*s,.985,z+.413,1.031);
    vase(19.36*s,.014,z-1.19,1.673);
    rect(19.36*s,z-1.19,.489,.483,1.13);
  }
  function shortHall(){
    for(let i=0;i<8;i++)floorPanel(-17.5+5*i,4.958,5,6.96);
    for(const s of both){
      endWindow(s,3.288);
      divider(20*s,6.769,.161,3.461);
      divider(10.68*s,8.5,18.674,.175);
      bench(16.117*s,7.903,PI,3.833);
      notice(16.12*s,8.361,PI,s===1?mural:floorIndex);
      vase(18.673*s,.011,7.731,2.462);rect(18.673*s,7.731,.659,.657,1.487);
    }
    divider(-12.509,6.766,.152,3.437);
    border(1.924,W);border(4.694,W);
    for(let j=0;j<8;j++){
      const x=-17.5+j*5;
      light(x,3.365,1.436);light(x,6.654,1.091,Q);
    }
    exit();laundry();stairwell();deskArea();common();
  }
  function atrium(){
    // Perimeter rooms open onto a continuous gallery. The two end halls
    // link both sides even when the central service area is busy.
    for(const z of [-12.54,-10.398,10.395,12.536])border(z,W);
    for(const s of both){
      for(let n=0;n<8;n++){
        const x=-17.5+n*5;
        floorPanel(x,11.5*s,5,3.031);
        light(x,11.51*s,1.346);
      }
      endWindow(s,-11.5);endWindow(s,11.5);
      for(const z of [-7.5,-2.5,2.5,7.5]){
        floorPanel(s*7.5,z,5,5);
        floorPanel(s*2.5,z,5,5);
        light(s*8.413,z,1.418,Q);
        light(s*3.286,z,1.232,Q);
      }
      for(const x of [6.999,9.531])local(x*s,0,0,Q,()=>border(0,20));
      for(const z of [-8.773,-3.701,3.701,8.773]){
        const x=6.424*s;
        box(x,H*.5,z,.336,H,.336,wall);
        box(x,.555,z,.38,1.113,.38,skirt);box(x,.102,z,.413,.205,.413,frame);
        box(x,1.111,z,.389,.029,.389,door);
        rect(x,z,.41,.41,H);
      }
      box(s*6.424,3.243,0,.343,.358,20.032,colors.beam);
      divider(3.18*s,23,3.636,.175);
    }
    floorPanel(0,18,10,10.012,lobbyTiles);
    bench(4.499,14.68,-Q,2.84);
    notice(4.782,17.527,-Q,floorIndex);
    notice(4.782,14.718,-Q,mural);
    vase(4.332,.029,16.395,1.671);rect(4.332,16.395,.522,.522,1.12);
    const lifts=dormLifts(k,floor,views);
    const base=floor*100;
    guide(0,12.098,0,'← '+(base+16)+'–'+(base+22)+'     '+(base+9)+'–'+(base+15)+' →','电 梯     出 口  ↑');
    guide(0,-10.929,0,(base+1)+' – '+(base+8)+'  寝室','自习区   洗衣房  ↑');
    for(const s of both)for(const z of [-10.144,10.144])
      notice(s*14.998,z,z>0?0:PI,s*z>0?mural:floorIndex);
    // Public laundry faces the entrance, next to open reading tables.
    local(-12.48,0,6.869,PI,()=>laundry());
    local(12.632,0,6.869,PI,()=>common());
    divider(.021,.063,.16,3.325);
    divider(.006,-1.631,13.77,.161);
    for(const s of both){
      bench(s*3.311,-2.142,PI,3.804);
      notice(s*3.31,-1.767,PI,s===1?floorIndex:mural);
      vase(5.912*s,.012,-2.341,1.915);rect(5.912*s,-2.341,.66,.67,1.346);
      bench(s*4.767,5.664,-Q*s,2.96);
      bench(s*4.767,-6.418,-Q*s,2.96);
      for(const z of [5.616,-6.422]){
        const x=s*5.589;
        box(x,.317,z,1.022,.624,3.004,'#a7b0ac');
        box(x,.637,z,1.094,.086,3.069,gray);
        box(x,.682,z,.929,.046,2.892,'#6d523f');
        for(let m=-1;m<=1;m++)vase(x,.713,z+.879*m,1.543);
        rect(x,z,1.091,3.068,1.337);
      }
    }
    local(0,0,14.5,0,()=>exit());
    local(-3.539,0,24.74,Q,()=>deskArea());
    light(0,8.211,1.29);
    light(0,4.239,1.323);light(0,-5.817,1.277);
    return lifts;
  }
  function exit(){
    local(0,0,8.469,PI,()=>{
      box(0,1.228,0,2.816,2.456,.209,frame);
      for(const s of both){
        box(.639*s,1.215,.092,1.225,2.227,.094,door);
        box(.639*s,1.441,.16,1.033,1.594,.042,'#7d9c9d');
        box(.639*s,1.441,.184,.987,1.532,.017,'#adcbcd');
        box(.639*s,1.253,.199,.993,.075,.011,paper);
        box(.187*s,1.141,.215,.044,.439,.041,steel);
        box(.639*s,.312,.149,1.046,.33,.021,'#9caaa6');
      }
      rect(0,0,2.834,.236,H);
      box(0,2.927,0,2.843,.995,.176,colors.wall);
      box(0,2.693,.172,1.178,.371,.142,'#305247');
      sign(0,2.693,.25,1.102,.326,'安全出口',{bg:'#037749',fg:'#f1ffe6',border:paper,res:256,pad:.116,tracking:.134});
      box(0,3.1,.191,1.704,.061,.294,'#c7ccc3');
    });
  }
  function washingMachine(x,z,j){
    local(x,0,z,PI,()=>{
      soft(0,.51,0,.811,.991,.719,.058,j===3?'#b3c5c5':'#e6e8e4');
      box(0,.934,.371,.746,.123,.03,'#a6b4b5');
      box(-.241,.932,.39,.171,.073,.016,steel);
      box(.204,.938,.39,.255,.094,.019,midnight);
      sign(.211,.939,.402,.213,.069,j%2?'00:00':'00:24',{fg:'#80e0ba',bg:null,res:96});
      for(let i=0;i<3;i++)box(.142+.074*i,.857,.365,.03,.016,.019,i?'#355364':'#ae5a46');
      cyl(-.068,.94,.401,.046,.047,.061,frame,14,0,Q);
      for(const [radius,depth,color] of [[.302,.363,steel],[.263,.383,'#d8dfdc'],[.228,.397,frame],[.188,.401,'#21465b']]){
        cyl(0,.477,depth,radius,radius,.056,color,24,0,Q);
      }
      if(j%2===0){
        const disc=new T.Mesh(new T.CircleGeometry(.183,20),new T.MeshBasicMaterial({
          map:drum(),transparent:true,depthWrite:false
        }));
        disc.position.set(0,.477,.438);k.add(disc);
        k.anim(t=>{disc.rotation.z=Math.sin(t*.87+j)*3.7});
      }
      box(0,.088,.366,.671,.022,.017,frame);
      rect(0,0,.821,.862,1.004);
    });
  }
  let drumTexture;
  function drum(){
    if(drumTexture)return drumTexture;
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d');
    for(let j=0;j<15;j++){
      const a=j*2.4;
      g.fillStyle=['#47799d','#9cc4cb','#d0e0dd','#9eb5cb'][j%4];
      g.beginPath();g.arc(64+Math.sin(a)*41,64+Math.cos(a)*43,10+(j%3)*4,0,PI*2);g.fill();
    }
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    return drumTexture=t;
  }
  function laundry(){
    divider(-5.68,6.825,.151,3.304);
    divider(-11.46,5.187,1.92,.15);divider(-6.52,5.187,1.657,.15);
    floorPanel(-9.091,6.802,6.623,3.122,wet,.012);
    box(-9.08,2.991,5.187,6.767,.861,.15,wall);
    sign(-8.884,2.956,5.099,2.033,.506,'洗 衣 房',{fg:paper,bg:door,pad:.167,ry:PI,res:320});
    for(let i=0;i<4;i++)washingMachine(-11.626+i*.906,7.833,i);
    box(-10.27,1.067,7.878,3.757,.117,1.026,'#b1babb');
    for(let i=0;i<6;i++)bottle(-11.614+i*.193,1.128,7.844,pick(bagColors));
    sign(-9.697,1.134,7.574,.443,.211,'先拉好拉链',{bg:'#ffe79e',fg:pencil,font:'KaiTi',rx:-Q,ry:PI,res:140});
    for(let i=0;i<3;i++)soft(-9.364+i*.02,1.18+i*.087,7.783,.531,.09,.351,.034,
      ['#9bbcb7','#89a8c8','#f6e1b8'][i]);
    sign(-10.146,1.786,8.359,2.518,.529,'衣物洗净请及时取走',{bg:paper,fg:door,ry:PI,res:448,border:trim});
    box(-7.024,.484,7.746,1.796,.934,.933,'#adc6cb');
    box(-7.024,.929,7.746,1.826,.063,.964,chalk);
    box(-7.024,.962,7.746,1.497,.029,.692,'#729399');
    for(const s of both){
      beam(-7.024+s*.34,.962,8.143,-7.024+s*.34,1.252,8.143,.026,steel);
      beam(-7.024+s*.34,1.252,8.143,-7.024+s*.34,1.252,7.921,.023,steel);
    }
    rect(-7.024,7.746,1.82,.976,1.267);
    beam(-7.971,2.664,7.891,-5.916,2.664,7.891,.027,steel);
    for(const x of [-7.857,-6.031])beam(x,2.669,7.891,x,H,7.891,.016,steel,8);
    for(let i=0;i<4;i++)laundryShirt(-7.693+.476*i,2.664,7.89,(i+1)%3,PI+.594+rnd()*.25);
    sign(-6.54,1.62,5.088,.768,.784,(c,w,h)=>{
      c.fillStyle='#eef1df';c.fillRect(0,0,w,h);
      label(c,'洗衣顺序',w*.5,h*.16,w*.139,door,'center');
      ['①  口袋清空','②  分色洗涤','③  及时晾晒'].forEach((t,i)=>label(c,t,w*.11,h*(.4+.215*i),w*.113,pencil));
    },{ry:PI,res:212});
  }
  function stairwell(){
    local(-3.601,0,5.247,PI,()=>{
      const width=3.786;
      divider(-1.862,-1.646,.167,3.324);
      box(0,3.014,0,width,.818,.132,wall);
      rect(0,0,width,.158,.862,2.568);
      box(0,2.713,.143,width-.071,.245,.17,door);
      sign(0,2.722,.241,2.334,.192,'楼 梯   ↑   ↓',{...whiteType,res:256});
      for(let i=0;i<9;i++){
        const z=-.212-i*.296,y=(i+1)*.167;
        box(.795,y*.5,z,1.556,y,.297,'#979a8c');
        box(.795,y+.018,z,1.589,.042,.302,'#ddd8c8');
        box(.795,y+.042,z+.119,1.551,.009,.047,'#cc9d52');
        if(i%2===0)cyl(.064,y+.435,z,.022,.022,.883,steel,8);
        const v=9-i;
        box(-.79,1.489+.166*v,z,1.522,.182,.307,'#9f9d89');
      }
      box(0,1.441,-2.954,3.548,.242,.772,'#adac98');
      beam(.064,1.044,-.212,.064,2.387,-2.59,.039,edge);
      beam(-.064,2.415,-2.59,-.064,3.798,-.212,.039,edge);
      box(-.79,2.963,-.21,1.568,.872,.219,wall);
      box(-.796,1.61,-.203,1.552,2.145,.122,skirt);
      box(-.798,.298,-.203,1.542,.596,.122,skirt);
      sign(-.796,1.712,-.127,.846,1.029,String(floor)+' F',{bg:door,fg:paper,res:232,border:paper});
      rect(0,-1.68,3.726,3.374,H);
    });
  }
  function lostItems(){
    local(1.329,1.292,1.389,0,()=>{
      // A compact folded umbrella in the lost-property tray.
      cyl(0,.043,0,.033,.047,.288,midnight,10,0,0,Q);
      for(let j=0;j<4;j++){
        cyl(-.092+.056*j,.043,0,.046,.046,.009,sky,10,0,0,Q);
        cyl(-.075+.056*j,.043,0,.045,.045,.006,gray,10,0,0,Q);
      }
      beam(-.142,.043,0,-.182,.043,0,.012,steel);
      beam(.137,.043,0,.198,.043,0,.022,frame);
      box(0,.086,0,.049,.012,.055,indigo);
    });
    const cx=.83,cz=1.394;
    cyl(cx,1.258,cz,.061,.065,.255,'#657d85',13);
    cyl(cx,1.387,cz,.056,.063,.025,paper,13);
    cyl(cx,1.426,cz,.062,.062,.058,'#3a4a52',13);
    box(cx,1.467,cz,.032,.057,.046,pencil);
    sign(cx,1.287,cz+.066,.074,.075,'郡',{fg:paper,bg:'#33515e',font:'KaiTi',res:72});
  }
  function deskArea(){
    local(3.896,0,6.729,PI,()=>{
      // A half-open duty desk facing the dorms, and a cabinet of lost items.
      if(old)divider(-2.039,-.105,.153,3.347);
      else{
        box(-2.039,H/2,-.105,.153,H,3.347,wall);
        rect(-2.039,-.105,.153,3.347,H);
        box(-2.039,.847,-.105,.184,1.334,3.354,'#d9c5b0');
        box(-2.039,.104,-.105,.197,.208,3.365,'#292d34');
        box(-2.039,1.516,-.105,.189,.055,3.355,'#624f47');
        box(-2.039,1.554,-.105,.189,.014,3.355,'#c1a07a');
        box(-2.039,.849,-.105,.188,.008,3.363,'#ab9279');
        for(let j=-2;j<=2;j++)box(-2.039,.85,-.105+j*.67,.187,1.285,.008,'#ab9279');
      }
      box(0,2.99,1.548,4.15,.87,.158,wall);
      sign(0,2.966,1.647,2.125,.474,'生活老师值班室',{bg:door,fg:paper,pad:.102,res:316});
      box(.573,.523,1.432,2.79,1.06,.601,oak);
      box(.57,1.079,1.446,2.897,.106,.716,maple);
      box(.573,.527,1.752,2.66,.795,.041,wood);
      for(let j=-9;j<=9;j++)box(.573+j*.131,.52,1.786,.023,.777,.027,oak);
      sign(.575,.566,1.816,1.365,.345,'失物招领',{fg:pencil,bg:paper,pad:.126,res:256});
      rect(.573,1.422,2.921,.705,1.169);
      box(1.341,1.197,1.378,.47,.134,.303,'#48817b');
      box(1.341,1.271,1.378,.408,.052,.282,'#304f5b');
      lostItems();
      for(let j=0;j<4;j++)box(.266,1.159+j*.025,1.502,.276,.024,.197,pick(bindings),.109*j);
      box(.029,1.232,1.498,.023,.023,.222,midnight,.801);
      vase(-.55,1.118,1.395,.71);
      box(0,.561,-1.168,3.632,1.071,.599,'#b48c5c');rect(0,-1.168,3.65,.626,1.081);
      for(let j=-2;j<=2;j++){
        box(j*.696,.562,-.842,.67,.921,.051,maple);
        box(j*.696+.21,.567,-.801,.032,.164,.039,edge);
      }
      books(-1.451,1.096,-1.101,10);
      box(.815,1.108,-1.003,1.002,.029,.412,frame);
      box(.815,1.254,-1.003,.079,.28,.076,frame);
      box(.815,1.489,-1.003,.701,.401,.068,midnight);
      box(.815,1.489,-.962,.662,.367,.029,'#558697');
      sign(.815,1.489,-.939,.562,.268,'晚归登记',{...whiteType,res:158});
      sign(-.612,2.052,-1.656,1.899,1.067,timetable,{res:398});
      stool(.926,-.269);rect(.926,-.269,.376,.348,.488);
    });
    sign(old?1.627:2.677,old?1.679:2.176,8.393,.347,.591,(c,w,h)=>{
      label(c,String(floor),w*.5,h*.31,w*.704,paper,'center','Arial');
      label(c,'层',w*.5,h*.713,w*.571,paper,'center');
    },{bg:door,ry:PI,res:136});
  }
  function common(){
    local(9.212,0,6.526,PI,()=>{
      sign(-1.302,1.959,-1.839,2.772,1.544,timetable,{res:596});
      box(-1.302,1.959,-1.858,2.879,1.674,.031,edge);
      sign(1.472,2.036,-1.871,1.75,.692,'静心自习',{bg:paper,fg:door,border:trim,res:352,font:'KaiTi',tracking:.116});
      soft(-.107,.791,.272,3.307,.118,1.062,.048,wood);
      for(const a of both)for(const b of both)box(-.107+a*1.432,.367,.272+b*.398,.092,.735,.093,edge);
      rect(-.107,.272,3.305,1.056,.846);
      for(const dx of [-1.13,0,1.13]) {
        stool(dx,.987);rect(dx,.987,.391,.356,.459);
        stool(dx,-.572);rect(dx,-.572,.391,.356,.459);
      }
      for(let i=0;i<4;i++)box(-1.228,.868+i*.043,.424,.28,.039,.206,pick(bindings),.128*i);
      bottle(.962,.856,.269,'#3e8395');
      sign(-.24,.856,.17,.258,.328,paperSlips,{rx:-Q,res:126});
      box(.185,.875,.334,.167,.018,.02,'#286684',.392);
      vase(.221,.856,-.084,.52);
      vase(-2.619,.024,-1.312,2.388);rect(-2.619,-1.312,.651,.629,1.375);
      local(2.861,0,-.629,-Q,()=>{
        box(0,.768,0,1.421,1.536,.49,wood);
        for(let j=0;j<4;j++)sign(0,.238+j*.353,.254,1.291,.287,shelfArt,{res:248});
        rect(0,0,1.43,.512,1.55);
        vase(-.264,1.539,0,.828);
      });
    });
  }
  if(unit!==-1){
    local(unitX(unit),0,12,0,()=>unit===2?silhouette():fittings(unit));
    if(unit!==2)finish();
    return;
  }
  hallShell();
  const lifts=old?shortHall():atrium();
  finish();
  const lamp=new T.PointLight(old?'#ffe5bf':'#e7eeff',old?7.1:4.2,12,1.72);
  lamp.name='走廊灯光';lamp.position.set(old?-2.5:1.982,2.92,old?3.365:16.76);k.add(lamp);
  const lamp2=new T.PointLight('#fff8dc',5.46,8.72,1.53);
  lamp2.position.set(-2.5,2.761,old?-4.37:-18.87);lamp2.name='窗边反光';k.add(lamp2);
  return lifts;
}

const roomNotes=[
  '床头的便签写着“明天跑操，记得喊我”。下面有五个同款的对勾。',
  '一张手画的小地图把小吃街圈了起来，旁边画着一根糖油坨坨。',
  '笔记本里夹着一片院士路上捡的香樟叶，叶脉透着浅黄色。',
  '宿舍合唱的声部分好了。最后一行写着“先把校歌唱整齐”。',
  '一本没写完的周记，题目是《我在澄池见过的那条鱼》。',
  '两个室友把闹钟调成了同一时刻，便签上说这是“双保险”。',
  '课表背后记着一串跑道圈速，最后一次比第一次快了四秒。',
  '毕业留言本摊在桌上。最后一页只有一句“放学后，校门口等你”。',
  '风从窗缝里吹进来。有人记得提醒室友，把晾着的校服收进来。',
  '图书馆的还书日期画了个圈，周五前还得把最后一章读完。',
  '班级球赛的报名表只剩一个空位。便签上写着“缺个后卫，下课去球场”。',
  '本子上画了一朵云，旁边写着“铅笔不够蓝，明天带盒彩铅”。'
];
export function buildDorm(k,floor=1,variant=0){
  const old=Number(variant)===1;
  const views=windowViews(k,old
    ?{x:26,z:-49,y:(floor-1)*3.27,scaleX:34/W,scaleZ:15/17}
    :{x:25,z:-17,y:(floor-1)*3.12,ry:-Q,scaleX:32/W,scaleZ:36/46});
  const lifts=furnish(k,old,floor,-1,views);
  const room=floor*100+4;
  return {
    w:W,d:old?17:46,spawn:[0,old?4.85:19.35,0],exit:[0,old?7.47:21.97],
    bindExterior:views.bindExterior,
    stairs:old?[-3.58,4.168]:lifts[0].inside.slice(0,2),
    ...(old?{}:{lifts,lift:lifts[0]}),
    npcs:old?[[-6.749,2.976,Q],[6.35,3.938,-Q],[12.34,-2.716,Q]]:
      [[-7.83,4.883,Q],[7.83,-1.666,-Q],[16.048,-11.57,PI],[1.96,7.4,-Q],[-2.4,-8.2,PI],[-17.5,-18,Q]],
    spots:[
      {x:-2.11,z:old?-2.51:-17.01,label:'读一读 '+room+' 寝室的便签',text:roomNotes[(floor-1+(old?3:0))%roomNotes.length]},
      {x:old?-9.58:-2.9,z:old?6.539:.33,label:'查看洗衣机',text:'洗衣筒还在转。旁边一张便签提醒大家，校服外套的拉链要先拉好。'},
      {x:old?3.227:.821,z:old?4.083:21.455,label:'查看失物招领',text:'一把蓝格子伞和一个落在操场上的水壶，正在等失主来领。'},
      {x:old?10.54:2.092,z:old?7.806:-.937,label:'查看本周值日表',text:'今天最后一项是给窗边绿萝浇水。新长出来的那片叶子比昨天大了一圈。'}
    ]
  };
}
