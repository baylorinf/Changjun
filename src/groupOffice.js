// Shared teaching offices. The 2017 Rednet photographs show the long blue
// curtains, banks of mahogany cupboards, correction stacks and suspended lights.
// Exact desk positions and department labels are inferred for the game.
import * as T from 'three';
import {makeKit,randomStream} from './kit.js';

const pi=Math.PI,half=pi*.5,depth=9.16;
const ivory='#f7f3e6',plaster='#f7f8f4',cream='#e5d6bd',steel='#99a6a9',chrome='#cfdbdc';
const trim='#40505c',iron='#344052',ink='#222b37',mahogany='#672b24',rose='#883f34',redwood='#793629';
const blue='#305782',jade='#2e7269',khaki='#aa7559',brass='#d2ad6d';
const subjects=['语文','数学','英语','物理','历史','地理'];
const papers=['#eee9dd','#e8dcb9','#f5edda','#d7e6e4','#d6ddeb','#b5cede','#f4d8b5'];
const jackets=['#a14235','#ed9b53','#f4e3a6','#5090b4','#477a62','#b090be','#739bac','#b37963'];
const departments=['#235877','#2b6e66','#7a5540','#574a72'];

function desks(wide){
  const places=[];
  for(const s of [-1,1]){
    if(!wide){
      for(const j of [0,1,2])places.push([s*1.911,-2.775-j*2.243,j*2+(s===-1?1:0)]);
    }else{
      for(const j of [0,1])for(const i of [0,1])places.push([s*(1.724+i*1.623),-2.918-j*3.411,i*4+j*2+(s===-1?1:0)]);
    }
  }
  return places;
}

function templates(world){
  // Each variant occupies its own 42 m cell in the kit. The three rows share
  // the same atlas and are separated into the shell, furniture and proxy.
  const source=makeKit(new T.Scene(),20261217,{terrain:false});
  const day={value:0}, table=[];
  for(const [n,w] of [6.38,8.69].entries()){
    const dx=21+42*n,wide=!!n;
    const part={w,cases:[new T.Group(),new T.Group(),new T.Group()],cuts:[]};
    table.push(part);
    for(let row=0;row<3;row++){
      const dz=21+42*row,start=source.obstacles.length;
      source.local(dx,0,dz,0,()=>{
        if(row===0)officeShell(source,w,wide);
        else furniture(source,w,wide,row===2);
      });
      if(row!==2)for(const q of source.obstacles.slice(start)){
        part.cuts.push({x1:q.x1-dx,x2:q.x2-dx,z1:q.z1-dz,z2:q.z2-dz,bottom:q.bottom,top:q.top});
      }
    }
  }
  const done=new Set(),base=source.finish();
  for(const node of [...base.children]){
    const pos=node.geometry.boundingSphere.center,idx=Math.floor(pos.x/42),row=Math.floor(pos.z/42);
    node.geometry.translate(-21-idx*42,0,-21-row*42);
    node.geometry.computeBoundingSphere();
    node.name=['办公室 · 窗框','办公室 · 办公用品','办公室 · 远景'][row];
    node.castShadow=row===0&&node.castShadow;
    const m=node.material;
    if(!done.has(m)){
      done.add(m);
      m.onBeforeCompile=s=>{
        s.uniforms.night=day;
        s.vertexShader='varying float ceiling;\n'+s.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nceiling=step(3.0,position.y)*step(normal.y,-0.91);');
        s.fragmentShader='varying float ceiling;uniform float night;\n'+s.fragmentShader.replace(
          '#include <opaque_fragment>',
          'outgoingLight+=diffuseColor.rgb*(.12+.44*night);outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(.81,.824,.828),ceiling*.92);\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey=()=> 'office-fittings';
    }
    table[idx].cases[row].add(node);
  }
  world.anim(()=>{day.value=world.night||0;});
  return table;
}

export function createGroupOffice(k){
  const spots=[],rooms=[],panes=[],drawables=[],spinners=[];
  let shared;
  function build(spec){
    shared??=templates(k);
    const {idx,f,i=0,x,z,w,d,y,dir}=spec,wide=w>7.82;
    const part=shared[+wide],scale=w/part.w,sz=d/depth;
    const title=spec.title||(idx===2?'年级办公室':idx===3&&f===4?'高三理综组办公室':subjects[(idx+f)%6]+'组办公室');
    const tag='一二三四'[idx]+'教 · '+(f+1)+'F '+title;
    const at=(u,v)=>({x:x+dir*scale*u,y,z:z+dir*sz*v});
    const room={...spec,name:tag,office:true,doors:[at(0,0)],center:at(0,-4.71)};
    rooms.push(room);
    const parent=new T.Group(),[shell,near,far]=part.cases.map(q=>q.clone());
    parent.name=tag;parent.position.set(x,y,z);parent.rotation.y=dir===1?0:pi;
    parent.scale.set(scale,1,sz);parent.add(shell,near,far);near.visible=false;
    k.root.add(parent);
    dress(k,parent,part.w,near,panes,spinners);
    drawables.push({near,far,x,z:z-dir*d*.5,y,w:w*.5,d:d*.5});
    for(const o of part.cuts){
      const a=at(o.x1,o.z1),b=at(o.x2,o.z2);
      k.obstacles.push({absolute:true,x:(a.x+b.x)/2,z:(a.z+b.z)/2,
        x1:Math.min(a.x,b.x),x2:Math.max(a.x,b.x),z1:Math.min(a.z,b.z),z2:Math.max(a.z,b.z),
        bottom:y+o.bottom,top:y+Math.min(3.756,o.top)});
    }
    k.level(-76,()=>k.local(x,y,z,dir===1?0:pi,()=>{
      k.sign(0,2.887,.081,1.851,.359,title,{fg:ivory,bg:departments[idx],res:372,tracking:.129});
      for(const s of [-1,1])k.sign(-1.186*scale+s*.043,2.484,.351,.59,.236,'办公室',
        {ry:s*half,fg:ivory,bg:departments[idx],res:174});
    }));
    spots.push({...at(0,-7.427),name:tag+' · 备课资料',label:'翻阅备课资料',icon:'i',
      text:officeNotes[(idx*2+f)%officeNotes.length],action:'read',r:1.28,
      uid:'school'+(idx+1)+'/'+(f+1)+'/office/'+i});
    return room;
  }
  function update(camera,p,y){
    const eye=camera.position;
    for(const q of drawables){
      const dx=Math.max(0,Math.abs(eye.x-q.x)-q.w),dz=Math.max(0,Math.abs(eye.z-q.z)-q.d);
      const dy=Math.max(0,Math.abs(eye.y-q.y-1.9)-1.9);
      const live=dx*dx+dz*dz+(dy*3.72)**2<(q.near.visible?100:72)
        ||(Math.abs(p.x-q.x)<q.w+.85&&Math.abs(p.z-q.z)<q.d+1.7&&Math.abs(y-q.y)<1.73);
      q.near.visible=live;q.far.visible=!live;
    }
  }
  k.anim(t=>{
    for(const [fan,near,speed] of spinners)if(near.visible)fan.rotation.y=t*speed;
  });
  return {build,update,spots,rooms};
}

const officeNotes=[
  '听课本上夹着一片银杏叶。翻到下周的那页，三道例题旁边各圈出了一种不同的讲法。',
  '窗台下叠着刚收齐的周练。老师在最后一张上写着“这个解法，明天给全班讲讲”。',
  '今天的答疑名单边上，三个人名被红笔圈在一起。旁边补了一句“晚自习前来走廊画图”。',
  '备课纸的背面画着接力棒交接的站位，下面是一串运动会报名项目。',
  '校本教研记录的最后一行写着“试试换个问法”。纸上还压着一枚没来得及收的回形针。',
  '夹板里放着一张上周的值日表，最后一格用蓝笔补了几个字——记得给花浇水。'
];


function draw(c,w,h,W,H){
  c.scale(w/W,h/H);
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round';
  return {
    rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)},
    line(points,color,size=1){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.lineWidth=size;c.strokeStyle=color;c.stroke();
    },
    text(str,x,y,size,fill,face='Microsoft YaHei',weight=700){
      c.font=weight+' '+size+'px "'+face+'",sans-serif';c.fillStyle=fill;c.fillText(str,x,y);
    },
    dot(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=fill;c.fill()}
  };
}

function gradient(c,x,y,dx,dy,...colors){
  const g=c.createLinearGradient(x,y,x+dx,y+dy);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}

function cladding(c,w,h){
  const rand=randomStream(473),W=1280,H=168,{rect}=draw(c,w,h,W,H);
  rect(0,0,W,H,'#c8af8d');
  for(let j=0;j<4;j++)for(let i=0;i<16;i++){
    rect(i*80+.45,j*42+.5,79.2,41.15,'#ffefcf');
    rect(i*80+1.7,j*42+1.5,77.2,39.2,'rgba(125,114,106,'+(.019+rand()*.069)+')');
  }
  rect(0,0,W,H,gradient(c,0,0,0,H,'#3b394819','#899aa009','#fffdf018','#3c3b462c'));
}

function workBook(c,w,h){
  const {rect,line,text,dot}=draw(c,w,h,580,390),r=randomStream(92);
  rect(0,0,580,390,'#fffdee');rect(263,0,55,390,gradient(c,263,0,55,0,'#dbcaa611','#a5907581','#dbcaa617'));
  for(const x of [0,289]){
    for(let j=0;j<11;j++)line([x+14,76+j*27,x+271,76+j*27],'#acbebe',1.1);
    line([x+14,52,x+271,52],'#7c999f',2);
  }
  text('抛物线的焦点',142,31,25,'#343e4b','KaiTi');
  text('另解',412,35,23,'#b94b39','KaiTi');
  text('y² = 2px     (p > 0)',145,93,22,'#365877','Georgia');
  line([95,296,95,122,89,134,95,122,101,134],'#345d82',2);
  line([27,204,244,204,232,199,244,204,232,209],'#345d82',2);
  const path=[];
  for(let i=-82;i<=82;i+=2)path.push(95+i*i/64,204+i);
  line(path,'#244d73',2.8);dot(111,204,4,'#bc4628');text('F',120,192,17,'#934936');
  line([79,122,79,291],'#b53f31',2);
  for(let n=0;n<9;n++){
    const p=[];
    for(let x=309;x<510+r()*41;x+=3)p.push(x,95+n*27+(r()-.5)*10+Math.sin(x*.3)*4);
    line(p,n%3===2?'#b24c35':'#314566',2.2);
  }
  for(const y of [86,201,285])line([492,y,500,y+16,549,y-19],'#bf4334',3.4);
  text('焦准距等于 p',131,341,23,'#b24836','KaiTi');
  text('记得检验！',481,350,23,'#b24836','KaiTi');
}

function documentScreen(c,w,h){
  const {rect,line,text}=draw(c,w,h,450,273);
  rect(0,0,450,273,'#c6d4db');rect(0,0,450,27,'#2d659d');
  rect(87,33,279,245,'#fdfef7');text('长郡中学  集体备课',226,61,19,'#315171');
  for(let i=0;i<9;i++)line([109,92+i*20,i%3===2?291:345,92+i*20],'#8b9bad',4);
  rect(0,254,450,19,'#3f4c5d');
  for(let i=0;i<6;i++)rect(10+i*23,258,12,11,['#66b3da','#fcd183','#f5e8d4'][i%3]);
}

const officeArt=['集体备课安排','周教学计划'].map((name,i)=>(c,w,h)=>{
  const {rect,text,line}=draw(c,w,h,446,359),ink=['#316286','#267277'][i];
  rect(0,0,446,359,'#fffcec');
  rect(0,0,446,71,ink);text(name,223,37,35,'#fffff3');
  for(let j=0;j<8;j++){
    if(!(j%2))rect(13,82+j*32,420,32,'#e1e9e4');
    const titles=['周一','周二','周三','周四','周五','专题','组会','答疑'];
    const topic=['单元设计','试卷分析','学生反馈','作业研讨','教学小结','校本教研','听课记录','走廊值班'];
    text(titles[j],54,98+j*32,19,ink);
    text(topic[(i+j)%8],165,98+j*32,19,iron,'KaiTi');
    text(['备课室','年级组','会议室'][(j+2*i)%3],280,98+j*32,18,iron,'KaiTi');
    line([347,101+j*32,413,101+j*32],'#80949a',2.4);
  }
});


function staffBoard(c,w,h){
  const {rect,text,dot,line}=draw(c,w,h,612,342),r=randomStream(96);
  rect(0,0,612,342,'#b69062');
  for(let j=0;j<6600;j++)rect(r()*612,r()*342,r()*2,2,j%2?'#48221037':'#f9d59d5e');
  for(let i=0;i<4;i++){
    c.save();
    c.translate(i*147+91,37+r()*39);
    c.rotate(i%2?.064:-.047);
    rect(-65,3,139,211,'#472b1e88');rect(-67,0,138,211,ivory);
    text(['巡课安排','教研组计划','听课记录','运动会报名'][i],1,26,14,ink);
    for(let j=0;j<10;j++){
      const y=46+j*16;
      line([-57,y,60,y],'#adbdb7');
      for(let k=0;k<3;k++)rect(k*37-54,y+5,14+r()*14,4,'#74878b');
    }
    for(let j=0;j<=3;j++)line([-57+j*39,46,-57+j*39,190],'#b9bfc1');
    dot(0,5,4,'#982f23');c.restore();
  }
  for(let i=0;i<3;i++){
    c.save();c.translate(105+i*188,220+i%2*23);c.rotate(i===1?-.13:.116);
    rect(-64,3,139,71,'#58332967');rect(-67,0,139,71,['#eef1a2','#c3e3e4','#f4d293'][i]);
    text(['晚自习答疑','周五前上交','周三教研'][i],3,32,18,'#49312a','KaiTi');
    line([-47,49,49,48],'#a55d49',2);dot(12,5,4,blue);c.restore();
  }
}
const lantern=(c,w,h)=>{
  const {rect}=draw(c,w,h,320,94);rect(0,0,320,94,'#b0babf');
  for(let j=0;j<3;j++)rect(4,5+j*30,312,26,'#fdfdfc');
  for(let i=0;i<14;i++)rect(6+23*i,0,2,94,'#ebedeb');
};
const roller=(c,w,h)=>{
  const r=randomStream(613);
  for(let i=0;i<w;i++){
    const x=i/w;
    const a=1+.21*Math.sin(2*pi*9*x+.286*Math.cos(63*x))+.08*Math.cos(174*x);
    c.fillStyle='rgb('+Math.floor(48*a)+','+Math.floor(91*a)+','+Math.floor(145*a)+')';c.fillRect(i,0,1,h);
  }
  for(let i=0;i<h;i+=4){c.fillStyle='rgba(239,251,252,'+(.131*r())+')';c.fillRect(0,i,w,1)}
  for(const b of [0,.98]){c.fillStyle='#182b5799';c.fillRect(0,h*b,w,2)}
  c.fillStyle=gradient(c,0,0,0,h,'#11234d92','#2849880a','#91b1cb53','#1f477929','#1f376382');
  c.fillRect(0,0,w,h);
};
const grain=[0,1].map(id=>(c,w,h)=>{
  const r=randomStream(5190+id);
  const base=id?'#71332a':'#854037';c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let i=0;i<407;i++){
    const x=r()*w,bend=(r()-.5)*w*.09;
    c.strokeStyle=i%3?'rgba(47,5,6,'+(.104*r())+')':'rgba(236,159,88,'+(.27*r())+')';
    c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+bend,h*.37,x-bend,h*.68,x,h);c.stroke();
  }
  c.fillStyle=gradient(c,0,0,w,0,'#30151a55','#fae3d31a','#50150c13','#32151459');c.fillRect(0,0,w,h);
});
function face(c,w,h){
  const {rect,text,line,dot}=draw(c,w,h,128,128);
  rect(0,0,128,128,'#2b313b');
  for(let j=1;j<=12;j++){
    text(j+'',64+Math.sin(j*pi/6)*48,65-Math.cos(j*pi/6)*48,15,ivory,'Arial',500);
  }
  line([43,42,64,64,87,81],ivory,4);line([55,97,64,64],'#dc3e3a',2);dot(64,64,4,'#eece89');
}
const floorFinishes=[false,true].map(wide=>(c,W,H)=>{
  const r=randomStream(9310),cols=wide?11:8;
  const color=['#cec6b4','#d7d1bf'];
  c.fillStyle='#aea696';c.fillRect(0,0,W,H);
  for(let i=0;i<cols;i++)for(let j=0;j<12;j++){
    c.fillStyle=color[(i+j)%2];c.fillRect(i*W/cols+.4,j*H/12+.4,W/cols-.8,H/12-.8);
  }
  for(let i=0;i<19800;i++){
    c.fillStyle=i%2?'#fff9db42':'#6959432b';c.fillRect(W*r(),H*r(),.42+r()*1.6,.61+r());
  }
  for(const a of [0,1]){
    c.fillStyle=gradient(c,a*W,0,(1-2*a)*W*.125,0,'#160e1d87','#160e1d27','#160e1d00');c.fillRect(0,0,W,H);
    c.fillStyle=gradient(c,0,a*H,0,(1-2*a)*H*.128,'#160e1d87','#160e1d26','#160e1d00');c.fillRect(0,0,W,H);
  }
  const shadow=(x,z,w,d,a=1)=>{
    c.save();c.translate((x/(wide?8.69:6.38)+.5)*W,(z/depth+1)*H);
    c.scale(W*w/(wide?8.69:6.38),H*d/depth);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#271c25ce');g.addColorStop(.41,'#291c216b');g.addColorStop(1,'#271c2100');
    c.globalAlpha=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  };
  for(const [x,z] of desks(wide)){
    shadow(x,z,1.42,.971);shadow(x-.095,z+.702,.59,.469);
  }
  shadow(0,-8.62,1.89,.883);
});

function officeShell(k,w,wide){
  const {box,sign,rect}=k,a=w*.5,d=depth;
  sign(0,.011,-d*.5,w-.03,d-.023,floorFinishes[+wide],{rx:-half,res:699});
  box(0,3.579,-d*.5,w-.02,.078,d-.027,plaster);
  for(const s of [-1,1]){
    box(s*(a-.073),1.827,-d*.5,.143,3.728,d-.034,plaster);
    box(s*(a-.148),1.318,-d*.5,.031,2.575,d-.17,cream);
    box(s*(a-.166),.085,-d*.5,.044,.166,d-.137,'#9c826d');
    rect(s*(a-.076),-d*.5,.165,d,3.743);
    const middle=(a+1.008)/2,sidelight=a-1.008;
    box(s*middle,.514,-.103,sidelight,1.04,.207,cream);
    box(s*middle,3.249,-.103,sidelight,.931,.207,plaster);
    sign(s*middle,.526,.005,sidelight-.012,.924,cladding,{res:323});
    box(s*middle,.101,.023,sidelight,.182,.066,'#817875');
    box(s*middle,1.04,-.062,sidelight,.074,.381,'#e8e7d9');
    for(const y of [1.111,2.238,2.769])box(s*middle,y,-.081,sidelight,.046,.106,trim);
    for(let j=0;j<=3;j++){
      const x=1.011+j*(sidelight-.103)/3;
      box(s*x,1.941,-.087,.042,1.681,.094,trim);
    }
    box(s*(a-.134),1.881,-.103,.211,3.72,.208,ivory);
    rect(s*middle,-.102,sidelight,.215,3.725);
    box(1.017*s,1.301,-.036,.139,2.615,.208,trim);
    const x=s*1.021;
    box(x,1.262,-.584,.068,2.512,.974,rose);
    box(x+s*.006,.784,-.587,.108,1.293,.812,redwood);
    box(x,1.938,-.587,.112,.754,.703,'#71909c');
    box(x,1.026,-.966,.181,.219,.044,steel);
    box(x,1.099,-.887,.224,.038,.191,chrome);
    rect(x,-.592,.178,1.046,2.554);
  }
  box(0,3.145,-.095,2.067,1.252,.207,plaster);
  box(0,2.532,-.057,2.168,.135,.228,trim);rect(0,-.057,2.014,.206,1.212,2.513);
  box(0,2.891,.041,1.928,.415,.066,steel);
  box(-1.186,2.484,.351,.077,.281,.623,trim);
  box(0,.018,-.056,1.906,.028,.243,steel);
  box(0,.533,-d+.11,w,1.064,.207,cream);
  box(0,3.454,-d+.11,w,.58,.217,plaster);
  rect(0,-d+.107,w,.218,3.728);
  box(0,1.042,-d+.083,w,.074,.433,'#e6dfd0');
  box(0,.102,-d+.214,w,.181,.077,'#978573');
  const n=wide?4:3,cell=(w-.424)/n;
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*cell;
    for(const y of [1.111,2.591,3.156])box(x,y,-d+.108,cell,.053,.091,trim);
    box(x,1.863,-d+.069,.058,1.533,.087,trim);
    box(x,2.866,-d+.111,.052,.577,.109,trim);
    for(const s of [-1,1]){
      box(x+s*(cell/2-.029),2.127,-d+.114,.065,2.178,.104,trim);
      const shade=(i===0&&s===-1)||(i===n-1&&s===1)?.48:i%2?.226:.168;
      const v=x+s*(cell/2-cell*shade/2);
      box(v,2.105,-d+.267,cell*shade,2.18,.083,'#325987');
      sign(v,2.114,-d+.319,cell*shade,2.165,roller,{res:416});
      const pleats=Math.max(4,Math.ceil(cell*shade/.132));
      for(let q=0;q<pleats;q++){
        const u=v+cell*shade*((q+.316)/pleats-.5),depth=q%2?.042:.055;
        box(u,2.128,-d+.334,.048,2.159,depth,'#2b538a',.178);
        box(u+.017,2.119,-d+.342,.016,2.169,depth,'#4776a8',.024);
      }
      sign(v,2.114,-d+.221,cell*shade,2.165,roller,{res:256,ry:pi});
    }
  }
  for(const s of [-1,1])box(s*(a-.105),2.128,-d+.103,.224,2.167,.209,cream);
  box(0,3.252,-d+.264,w-.24,.08,.087,chrome);
  for(const j of [0,1,2]){
    const z=-1.362-j*3.021;
    for(const s of [-1,1]){
      const x=s*w*.276;
      box(x,3.11,z,1.313,.094,.416,steel);
      box(x,3.057,z,1.217,.046,.362,'#fffee3');
      sign(x,3.028,z,1.214,.362,lantern,{rx:half,res:242});
      for(const a of [-1,1])box(x+a*.498,3.369,z,.023,.445,.023,'#cebfa3');
    }
  }
}

function desk(k,x,z,i,wide,far){
  const {box,rect}=k;
  const w=wide?1.57:1.847;
  k.local(x,0,z,0,()=>{
    box(0,.781,0,w,.064,.854,mahogany);
    box(0,.81,0,w-.017,.024,.835,rose);
    box(0,.43,-.38,w-.03,.684,.042,redwood);
    box(w*.5-.23,.404,.006,.461,.711,.803,redwood);
    box(-w*.5+.05,.409,0,.078,.72,.789,redwood);
    box(-.081,.468,.744,.486,.085,.489,ink);
    box(-.081,.753,.968,.465,.556,.072,trim);
    rect(0,0,w,.866,1.297);
    rect(-.081,.745,.594,.6,1.071);
    if(far){
      box(-.114,1.078,-.216,.541,.317,.054,ink);
      box(.435,1.012,-.212,.474,.378,.33,papers[i%papers.length]);
      box(-.555,.939,.177,.304,.233,.371,'#e9dbc5');
      return;
    }
    deskDetails(k,w,i);
  });
}
function furniture(k,w,wide,far){
  const {box,rect}=k;
  for(const [x,z,i] of desks(wide))desk(k,x,z,i,wide,far);
  const left=-w*.5+.476, rear=-depth+.665;
  box(left,1.079,-1.25,.622,2.131,1.807,mahogany);
  rect(left,-1.25,.646,1.825,2.173);
  box(0,.831,rear,2.643,.074,.801,rose);
  rect(0,rear,2.645,.805,.976);
  for(const s of [-1,1])box(s*1.251,.42,rear,.086,.818,.791,mahogany);
  if(!far)roomDetails(k,w);
}
function dress(k,parent,w,near,panes,spinners){
  if(!panes.length){
    const material=new T.MeshBasicMaterial({color:0xbbdbe4,transparent:true,opacity:.127,
      side:T.DoubleSide,depthWrite:false});
    material.forceSinglePass=true;
    const list=[];
    for(const width of [6.38,8.69]){
      const a=width*.5,mid=.5*(1.014+a),side=a-1.029;
      const coords=[];
      for(const [x,y,z,w,h] of [[0,2.121,-depth+.095,width-.411,2.081],
          [mid,1.919,-.046,side,1.708],[-mid,1.919,-.046,side,1.708]]){
        for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])coords.push(x+dx*w*.5,y+dy*h*.5,z);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
      list.push(new T.Mesh(g,material));
    }
    panes.push(...list);
    k.anim(()=>{material.opacity=.13-.094*(k.night||0)});
  }
  parent.add(panes[+(w>8)].clone());
  addFans(near,spinners);
}

const taskSheet=(c,w,h)=>{
  const {line,rect,text}=draw(c,w,h,307,431);
  rect(0,0,307,431,'#fffdf0');
  text('长郡中学 周练反馈',154,36,24,ink,'KaiTi');
  for(let i=0;i<16;i++){
    const y=72+i*21;
    line([25,y,282,y],'#b6bbbf',1);
    if(i%3!==0)line([27,y-8,i%4?212:139,y-8],'#263d5899',3);
    if(i%4===1)line([242,y-11,250,y-5,273,y-22],'#ad362b',4);
  }
  c.beginPath();c.arc(247,51,23,0,pi*2);c.strokeStyle='#ad362b';c.lineWidth=2;c.stroke();
};
const timetable=(c,w,h)=>{
  const {rect,line,text}=draw(c,w,h,640,350);
  rect(0,0,640,350,'#fffdf5');
  text('本周备课安排',320,45,37,jade,'KaiTi');
  line([42,78,597,78],'#95aea4',3);
  ['周三第七节  ·  组内听课','晚自习前半小时  ·  走廊答疑','周五前交齐校本教研记录'].forEach((s,i)=>{
    text(s,317,125+i*75,34,i===1?'#b34937':trim,'KaiTi',400);
  });
};
const phoneKeys=(c,w,h)=>{
  const {rect,text}=draw(c,w,h,117,142);
  rect(0,0,117,142,'#46484e');rect(11,8,95,21,'#9da79d');text('17 : 24',61,19,12,iron,'Arial');
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    rect(10+i*33,36+j*26,30,22,'#838b94');
    text('123456789*0#'[3*j+i],24+i*33,48+j*26,15,plaster,'Arial');
  }
};
const keys=(c,w,h)=>{
  const {rect}=draw(c,w,h,447,150);
  rect(0,0,447,150,'#24323d');
  for(let j=0;j<6;j++)for(let i=0;i<18;i++){
    const u=3+i*24.64,v=j*24.6+2;
    if(j===5&&i>=5&&i<10)continue;
    rect(u,v,j===5&&i===4?145:21,21,j===0?'#56616b':'#414957');
    rect(u+4,v+5,5,2,'#e9e8de');
  }
};
const files=(c,w,h)=>{
  const rnd=randomStream(138),{rect,text}=draw(c,w,h,300,166);
  rect(0,0,300,166,'#816854');
  let x=0,i=0;
  while(x<300){
    const b=14+rnd()*13,top=Math.floor(rnd()*29)+3;
    rect(x,top,b-1.8,166-top,[jade,blue,khaki,'#daa259','#497caa','#a7beb5'][Math.floor(i/2)%6]);
    rect(x+2,top+22,b-5,41,ivory);
    rect(x+3,top+42,b-8,4,iron);
    text((i+1)+'',x+b*.5,top+33,9,iron,'Arial');
    rect(x+2,146,b-5,4,brass);x+=b;i++;
  }
};
function paperStack(k,x,y,z,n,rnd){
  const {box}=k;
  for(let j=0;j<n;j++){
    const u=x+.028*(rnd()-.5),v=z+.033*(rnd()-.5),a=(rnd()-.5)*.261;
    const h=.021+.024*rnd();
    box(u,y+h*.5,v,.242,h,.323,papers[Math.floor(rnd()*papers.length)],a);
    y+=h;
    box(u,y,v,.245,.003,.326,jackets[Math.floor(rnd()*jackets.length)],a);
    y+=.004;
  }
  box(x,y+.013,z,.224,.021,.30,ivory,-.056);
  k.sign(x,y+.025,z,.223,.303,taskSheet,{rx:-half,ry:-.056,res:167});
}
function highlighter(k,x,y,z,a){
  k.local(x,y,z,a,()=>{
    k.cyl(0,.008,0,.007,.007,.153,'#943229',7,0,half);
    k.cyl(0,.008,.056,.009,.009,.042,'#c84935',7,0,half);
    k.cyl(0,.008,-.084,.008,.004,.016,chrome,7,0,half);
  });
}
const leaves=['#427d44','#859c3b','#62984b','#38674a'].map((color,i)=>(c,w,h)=>{
  const {line}=draw(c,w,h,80,120);
  c.fillStyle=gradient(c,0,0,73,16,'#2e5f41',color,'#85a548',color);
  c.beginPath();c.moveTo(40,117);c.bezierCurveTo(-4,90,-11,40,39+i*4,1);
  c.bezierCurveTo(73,21,103,79,40,117);c.fill();
  line([40,116,32+i*2,68,39+i*4,9],'#b3bd76a3',2);
  for(let j=0;j<5;j++){
    const y=44+j*13;
    line([18,y-16,35,y,65,y-26],'#dbdb924d',1.7);
  }
});
function sprig(k,x,y,z,scale,seed){
  const {ball,cyl}=k,rnd=randomStream(seed*49);
  const shade=seed%3===0?'#73b3b1':seed%3===1?'#be7f58':'#f6e7c4',s=scale;
  cyl(x,y+.064*s,z,.114*s,.077*s,.127*s,shade,12);
  cyl(x,y+.125*s,z,.118*s,.122*s,.028*s,shade,12);
  cyl(x,y+.139*s,z,.109*s,.109*s,.005*s,'#493323',12);
  for(let j=0;j<26;j++){
    const a=2.39*j+seed,b=.054*s*(1-j/35),h=.144+j*.0042;
    const length=(.132+rnd()*.055)*s,rx=1.79-j*.052+rnd()*.372;
    const off=b+length*.486*Math.sin(rx);
    k.sign(x+Math.sin(a)*off,y+s*h+Math.cos(rx)*length*.496,z+Math.cos(a)*off,
      length*.517,length,leaves[j%4],{rx,ry:a,rz:rnd()*.411-.211,bg:null,res:82});
    if(j%4===2)k.beam(x,y+.138*s,z,x+Math.sin(a)*b,y+h*s,z+Math.cos(a)*b,.0042*s,'#415f37',5);
  }
  if(seed===7||seed===6){
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.081*s,v=z+Math.cos(i*2.33)*.061*s,h=y+(.471+.139*rnd())*s;
      k.beam(x,y+.147*s,z,u,h,v,.004*s,'#456632',5);
      for(let j=0;j<5;j++){
        const a=j*pi*.4+.211;
        ball(u+Math.sin(a)*.021*s,h+Math.cos(a)*.021*s,v,
          .017*s,.019*s,.008*s,seed===6?'#f7d570':'#ca4639',0,a);
      }
      ball(u,h,v+.011*s,.012*s,.012*s,.011*s,'#f3af36',0);
    }
  }
}

const displays=[documentScreen,(c,w,h)=>{
  const {line,rect,text}=draw(c,w,h,430,252);
  rect(0,0,430,252,'#d6e4de');
  rect(0,0,430,24,'#418370');
  text('周练反馈',213,13,15,ivory);
  rect(16,31,400,194,'#f7f6f1');
  for(let j=0;j<9;j++){
    line([16,51+j*20,414,51+j*20],'#829796',1);
    for(let x=0;x<4;x++)rect(27+x*60,38+j*20,21+(x+j)%3*11,6,'#759192');
  }
  for(let j=0;j<5;j++)line([16+j*60,31,16+j*60,225],'#829796',1);
  for(let j=0;j<5;j++)rect(266,72+j*25,67+j*13,18,j%2?jade:blue);
  rect(0,230,430,22,trim);
  for(let j=0;j<7;j++)rect(5+j*21,234,13,13,jackets[j]);
},(c,w,h)=>{
  const {rect,text,line}=draw(c,w,h,430,254);
  rect(0,0,430,254,'#e8e3de');
  rect(0,0,430,23,'#b65a38');
  rect(78,36,341,196,ivory);
  for(let i=0;i<3;i++)rect(4,47+i*63,61,44,i===1?'#cfbb82':ivory);
  text('探究与思考',251,81,24,iron,'KaiTi');
  line([137,112,373,112],redwood,2);
  for(let i=0;i<4;i++)rect(151,136+i*17,208-i*14,5,'#97a2a8');
}];
function deskDetails(k,w,i){
  const {box,sign,beam,cyl,ball}=k,rnd=randomStream(941+i*417);
  const right=w*.5-.24;
  for(let j=0;j<3;j++){
    const y=.179+j*.225;
    box(right,y,.421,.42,.213,.034,j===1?rose:redwood);
    box(right,y+.042,.452,.174,.023,.032,'#b7a988');
  }
  const laptop=i%3===0,a=laptop?.224:.115;
  if(!laptop){
    box(-.116,.836,-.206,.276,.024,.197,ink);
    box(-.116,.982,-.245,.062,.289,.061,steel);
    box(-.112,1.078,-.221,.105,.108,.088,trim);
  }
  k.local(-.109,laptop?.971:1.131,laptop?-.042:-.181,0,()=>{
    const W=laptop?.416:.583,H=W*.605;
    box(0,0,0,W,H,.034,ink,-.025,-a);
    sign(0,.002,.022,W-.033,H-.031,displays[i%displays.length],{rx:-a,ry:-.025,res:343});
    box(.019,-H*.5+.003,.039,.053,.009,.013,steel,-.025,-a);
  });
  if(!laptop)beam(-.145,.971,-.224,-.266,.839,-.357,.006,ink,6);
  const keyWidth=laptop?.431:.463;
  box(-.115,.845,.074,keyWidth,.027,.171,laptop?trim:ink,-.032);
  sign(-.115,.859,.074,keyWidth-.015,.158,keys,{rx:-half,ry:-.032,res:198});
  box(.211,.829,.014,.151,.009,.207,i%2?iron:'#667a73',.089);
  ball(.21,.856,.027,.032,.022,.057,ink,1,-.13);
  box(.21,.878,.008,.006,.004,.014,'#a3a9a8');
  const x=right-.015;
  box(x,.835,-.23,.493,.025,.298,trim);
  for(const s of [-1,1])box(x+s*.228,.987,-.23,.013,.303,.27,steel);
  for(let j=0;j<11;j++){
    const x0=x-.195+j*.0364,h=.247+rnd()*.122,v=-.223+.042*(rnd()-.5),color=jackets[(i+j)%jackets.length];
    box(x0,.844+h*.5,v,.034,h,.243,papers[(i+2*j)%papers.length],0,0,j>8?-.043:0);
    box(x0,.844+h*.5,v+.126,.035,h,.014,color,0,0,j>8?-.043:0);
    box(x0,.904,v+.136,.028,.051,.003,ivory);
    box(x0,.984,v+.136,.019,.006,.004,i%2?brass:ivory);
  }
  const pileX=-(w*.5-.177);
  paperStack(k,pileX,.822,.145,4+(i*3)%5,rnd);
  if(i%2===1)sprig(k,pileX,.823,-.245,.821,i+1);
  else{
    cyl(pileX,.883,-.246,.042,.042,.124,'#eee8d8',10);
    for(let j=0;j<7;j++){
      const a=j*.9;
      beam(pileX+.016*Math.cos(a),.90,-.246+.016*Math.sin(a),pileX+.049*Math.cos(a),.996+rnd()*.051,-.246+.049*Math.sin(a),.0058,jackets[j],6);
    }
  }
  if(i%2===0){
    const h=i%4?.167:.221,body=i%4?'#428599':'#c5c4b2';
    cyl(-.411,.822+h*.5,.119,.039,.043,h,body,10);
    cyl(-.411,.829+h,.119,.036,.039,.02,chrome,10);
    cyl(-.411,.857+h,.119,.041,.041,.039,i?ink:jade,10);
    cyl(-.411,.878+h,.119,.031,.031,.004,steel,10);
  }
  if(i%3===0||i===5){
    box(.455,.872,.194,.265,.088,.236,trim,0,.136);
    sign(.508,.932,.193,.141,.176,phoneKeys,{rx:-half+.136,res:121});
    for(const v of [.091,.299])box(.374,.948,v,.094,.069,.071,'#272c33',0,.118);
    box(.374,.968,.193,.059,.051,.177,'#242931',0,.1);
    for(let j=0;j<8;j++)cyl(.372,.893,.31+j*.009,.018,.018,.006,ink,6,0,half);
  }else{
    sign(.493,.825,.185,.372,.259,workBook,{rx:-half,ry:.065,res:267});
    highlighter(k,.542,.828,.186,.531);
  }
  for(let j=0;j<5;j++){
    const a=j*pi*.4,x=-.081+Math.cos(a)*.254,z=.733+Math.sin(a)*.254;
    beam(-.081,.113,.744,x,.081,z,.019,trim,6);
    cyl(x,.047,z,.041,.041,.038,ink,7,0,half);
  }
  cyl(-.081,.282,.744,.032,.031,.355,steel,9);
  cyl(-.081,.162,.744,.052,.054,.184,trim,9);
  for(let j=0;j<13;j++)box(-.081,.569+j*.033,1.005,.413,.007,.013,'#506883');
  for(const s of [-1,1]){
    box(-.081+s*.255,.543,.756,.038,.254,.064,steel);
    box(-.081+s*.255,.668,.736,.066,.042,.291,ink);
  }
}

function photocopier(k,w){
  const {box,rect,sign}=k,u=w*.5-.708,z=-.763;
  k.local(u,0,z,pi,()=>{
    box(0,.337,0,.906,.638,.628,redwood);
    rect(0,0,.912,.631,1.098);
    box(0,.672,0,.932,.065,.65,rose);
    box(0,.791,0,.653,.19,.496,'#cdccc2');
    box(0,.942,-.058,.638,.197,.382,trim);
    box(0,1.023,0,.686,.075,.531,'#eeefe5');
    box(0,1.069,-.032,.647,.026,.434,'#a8b6bb');
    box(0,1.105,-.032,.65,.051,.436,plaster);
    box(-.065,.831,.276,.432,.019,.132,ink);
    box(-.05,.886,.214,.307,.014,.238,ivory);
    box(.238,.958,.156,.145,.097,.095,steel,0,-.278);
    box(.217,.974,.209,.069,.048,.011,'#92c8cf',0,-.278);
    for(let i=0;i<3;i++)box(.265+i*.014,.977,.208,.009,.024,.013,i===0?jade:ink);
    sign(-.05,.895,.215,.283,.224,taskSheet,{ry:pi,rx:-half,res:174});
    for(let i=0;i<2;i++)box(0,.244+i*.314,.324,.203,.029,.032,steel);
  });
}
function glazedSink(k,w){
  const {box,rect,cyl,beam}=k;
  k.local(w*.5-.205,0,-1.713,-half,()=>{
    box(0,.798,.242,.694,.141,.491,'#ddddcf');
    box(0,.841,.245,.569,.067,.363,'#8b9b9e');
    for(const s of [-1,1]){
      box(s*.313,.871,.243,.073,.101,.491,plaster);
      box(0,.87,.241+s*.215,.599,.105,.071,plaster);
    }
    box(0,.459,.231,.453,.589,.211,'#cdd1cb');
    cyl(0,.196,.227,.036,.038,.375,chrome);
    cyl(0,1.01,.081,.027,.036,.228,steel);
    beam(0,1.112,.081,0,1.101,.193,.021,chrome);
    cyl(0,1.091,.189,.019,.022,.049,trim);
    box(-.064,1.113,.081,.156,.022,.041,steel);
    box(0,1.798,.015,.743,1.049,.038,steel);
    box(0,1.798,.036,.692,1.001,.011,'#bdcdcb');
    box(.186,1.637,.043,.144,.632,.004,'#deeadf',0,0,-.193);
    rect(0,.241,.702,.506,1.18);
    for(let i=0;i<3;i++){
      const x=.534+i*.192;
      box(x,1.552,.027,.039,.069,.051,steel);
      cyl(x,1.595,.044,.012,.011,.071,'#2b6491',7,0,-.473);
    }
  });
}
function roomDetails(k,w){
  const {box,cyl,beam,rect,sign}=k;
  const a=w*.5,left=-a+.476;
  // Red wood cupboards, each with a label, a handle and two lower drawers.
  k.local(left+.314,0,-1.25,half,()=>{
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.445;
      box(x,1.279,.011,.43,1.625,.041,redwood);
      sign(x,1.279,.034,.426,1.608,grain[j%2],{res:283});
      box(x,1.894,.038,.133,.049,.012,ivory);
      box(x,1.891,.045,.084,.021,.005,steel);
      box(x,.272,.008,.43,.357,.046,rose);
      box(x,.269,.041,.118,.022,.032,chrome);
      cyl(x+(j%2?-.128:.128),.946,.072,.023,.023,.062,chrome,8,0,half);
    }
    box(0,2.182,-.305,1.876,.082,.711,redwood);
    for(let i=0;i<7;i++)box(-.543+i*.082,2.25+i*.013,-.253,.503,.04,.221,i%2?'#a42a2a':'#c73923',.093*i);
    box(.141,2.926,-.417,.483,.478,.083,ink);
    sign(.141,2.926,-.374,.451,.451,face,{res:176});
  });
  // Wall-mounted cooling unit with a slim display and two angled vanes.
  box(0,3.338,-depth+.413,1.536,.412,.366,'#e0e2d8');
  box(0,3.227,-depth+.61,1.339,.068,.049,trim);
  for(const y of [3.207,3.253])box(0,y,-depth+.652,1.392,.019,.059,plaster,0,.212);
  box(.494,3.421,-depth+.606,.19,.061,.025,jade);
  beam(.655,3.378,-depth+.399,1.462,3.382,-depth+.398,.031,ivory);
  // Keep a clear view of the courtyard between the books and the sill.
  const rnd=randomStream(1109);
  for(const s of [-1,1]){
    k.local(s*(a-.621),0,-depth+.749,0,()=>{
      box(0,.868,0,.811,1.712,.451,redwood);
      box(0,1.061,.219,.763,1.263,.058,'#48352b');
      for(const y of [.535,.923,1.313]){
        box(0,y,.268,.824,.039,.247,rose);
        sign(0,y+.188,.356,.754,.338,files,{res:212});
      }
      box(0,.318,.249,.735,.357,.053,rose);
      box(0,.345,.28,.145,.026,.029,chrome);
      rect(0,.102,.814,.702,1.78);
      sprig(k,0,1.735,0,1.338,s+5);
    });
    sprig(k,s*1.099,.872,-8.485,1.326,s+8);
    paperStack(k,s*.749,.87,-8.566,4+(s+1),rnd);
    const x=s*(a-.161);
    if(s>0){
      for(let i=0;i<2;i++){
        const z=-3.267-i*1.511;
        box(x,2.148,z,.058,1.008,1.271,'#977457');
        sign(x-.036,2.15,z,1.202,.949,officeArt[i],{ry:-half,res:351});
      }
    }else{
      box(x,2.048,-4.113,.056,1.202,2.117,'#76523b');
      sign(x+.037,2.05,-4.113,2.073,1.149,staffBoard,{ry:half,res:448});
    }
    box(s*(a-.191),3.32,-depth*.5,.105,.212,depth-.296,ivory);
    box(s*(a-.196),3.208,-depth*.5,.111,.017,depth-.336,'#aa967c');
  }
  for(let j=0;j<4;j++)paperStack(k,(j-1.5)*.295,.87,-8.644,3+j,rnd);
  sign(0,.872,-8.26,.407,.292,workBook,{rx:-half,ry:-.097,res:317});
  highlighter(k,.062,.877,-8.281,.811);
  photocopier(k,w);glazedSink(k,w);
  box(0,2.956,-.264,1.816,.746,.094,steel);
  sign(0,2.956,-.317,1.759,.695,timetable,{ry:pi,res:336});
  for(const z of [-2.934,-6.086]){
    box(0,3.532,z,w-.202,.183,.21,plaster);
    cyl(0,3.276,z,.022,.023,.421,steel,9);
    cyl(0,3.416,z,.039,.083,.084,ivory,12);
    cyl(0,3.066,z,.132,.134,.091,'#b1a08a',14);
    cyl(0,3.01,z,.082,.113,.04,'#e7ceb2',14);
  }
}
// One shared triangle buffer per rotor. Do not animate far offices.
let rotor;
function addFans(near,spinners){
  if(!rotor){
    const vertices=[];
    for(let i=0;i<3;i++){
      const a=2*pi*i/3;
      const p=(x,y)=>[x*Math.cos(a)+y*Math.sin(a),.114*y,y*Math.cos(a)-x*Math.sin(a)];
      const corners=[p(.09,-.039),p(.634,-.076),p(.692,-.059),p(.674,.069),p(.146,.061)];
      for(let j=1;j<=3;j++)vertices.push(...corners[0],...corners[j],...corners[j+1]);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    rotor=new T.Mesh(g,new T.MeshBasicMaterial({color:'#8d846f',side:T.DoubleSide}));
    rotor.name='办公室 · 吊扇';
  }
  for(const z of [-2.934,-6.086]){
    const fan=rotor.clone();fan.position.set(0,3.047,z);near.add(fan);
    spinners.push([fan,near,z<-4?7.5:6.87]);
  }
}
