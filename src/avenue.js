import * as T from 'three';
import { canvas, textureFor, randomStream } from './kit.js';
import { gradeBreaks } from './terrain.js';

const { sin, cos, PI, floor } = Math;
const half = PI * .5, tau = PI * 2;
const roadX = -.62, edgeW = -4.7, edgeE = 3.46;
const white = '#e4e1d6', ink = '#28323a', granite = '#b8b7ad', gold = '#e0bd79';
const paint = (c, fill, x, y, w, h) => { c.fillStyle = fill; c.fillRect(x,y,w,h) };

function text(c, value, x, y, size, fill, family = 'Microsoft YaHei', weight = 600) {
  c.fillStyle=fill;
  c.font=weight+' '+size+'px "'+family+'", "Microsoft YaHei", sans-serif';
  c.textBaseline='middle'; c.textAlign='center';
  c.fillText(value,x,y);
}

function column(c, chars, x, y, size, step, color, font = 'KaiTi') {
  Array.from(chars).forEach((ch,j)=>text(c,ch,x,y+step*j,size,color,font));
}

// The middle of the road is sun-bleached. Patches of repaired asphalt and
// faint parallel tyre tracks continue through the bend in the longitudinal grade.
function roadSurface(k) {
  const rand=randomStream(8124);
  const strip=canvas(768,1536,(c,w,h)=>{
    paint(c,'#787778',0,0,w,h);
    for(let i=0;i<165;i++) {
      const x=rand()*w,y=rand()*h;
      const r=rand()*111+30;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,rand()>.5?'#fff1d70b':'#19172214');
      g.addColorStop(1,'#60606000');
      paint(c,g,x-r,y-r,r*2,r*2);
    }
    for(const at of [.02,.15,.35,.65,.85,.98]){
      for(let j=0;j<32;j++){
        const width=13+rand()*24,height=32+rand()*380;
        const a=at*w+rand()*19-10, b=rand()*h-height*.6;
        const g=c.createLinearGradient(a-width,b,a+width,b);
        g.addColorStop(0,'#3c364300');g.addColorStop(.5,'#3837440d');g.addColorStop(1,'#3c364300');
        paint(c,g,a-width,b,width*2,height);
      }
    }
    for(const x of [10,w-21])paint(c,'#e9e4d9',x,0,11,h);
    paint(c,'#e9bc68',w*.5-6.5,0,13,h);
    // Dust, worn road paint and fine aggregate also appear on the markings.
    const img=c.getImageData(0,0,w,h),p=img.data;
    for(let i=0;i<p.length;i+=4){
      const stone=(rand()+rand()-1)*46;
      const flash=rand()>.988?(rand()>.5?51:-40):0;
      const fleck=p[i]>180&&rand()>.923?-73:0;
      for(let j=0;j<3;j++)p[i+j]+=stone+flash+fleck;
    }
    c.putImageData(img,0,0);
    for(let j=0;j<75;j++) {
      c.fillStyle=['#b3914e','#8c744c','#c5ac57','#808242','#675843'][j%5];
      c.beginPath();
      c.ellipse((rand()>.5?w:0)+(rand()-.5)*109,rand()*h,1+rand()*1.8,3+rand()*2,rand()*tau,0,tau);
      c.fill();
    }
  });
  // The strip has its own continuous UVs, so neither the paint nor the grain
  // restarts at the two changes of grade.
  const stations=[-6,...gradeBreaks.filter(z=>z< -6&&z> -115.2).sort((a,b)=>b-a),-115.2];
  const pos=[],uv=[],idx=[];
  for(const [i,z] of stations.entries()){
    for(const [s,x] of [edgeW,edgeE].entries()){
      pos.push(x,.021+k.heightAt(x,z),z);
      uv.push(s,(-z-6)/16.32);
    }
    const a=2*i;
    if(i)idx.push(a-2,a-1,a, a,a-1,a+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const road=new T.Mesh(g,new T.MeshLambertMaterial({map:textureFor(strip,true)}));
  road.name='院士路 · 坡道';road.receiveShadow=true;
  k.add(road);
}

function manhole(c,w,h){
  c.translate(w*.5,h*.5);
  for(const [r,color] of [[.498,'#454342'],[.48,'#918c82'],[.46,'#383639'],[.444,'#65605c']]){
    c.beginPath();c.arc(0,0,w*r,0,tau);c.fillStyle=color;c.fill();
  }
  c.save();c.clip();c.rotate(.79);
  for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
    const x=i*w*.069,y=j*h*.069;
    paint(c,'#373336',x,y,w*.049,w*.052);paint(c,'#807970',x,y,w*.049,w*.041);
  }
  c.restore();
  c.beginPath();c.arc(0,0,w*.275,0,tau);c.fillStyle='#524e49';c.fill();
  c.strokeStyle='#949180'; c.lineWidth=w*.014;c.stroke();
  text(c,'雨 水',0,0,w*.14,'#b7aaa0');
  for(const s of [-1,1])paint(c,'#2c2926',w*(s*.348-.021),-h*.04,w*.04,h*.08);
}

function speedTable(k,x,z,width) {
  // The black and ochre modular strips indicated on the school plan are
  // low enough to cross on a bicycle. They have no upright collision box.
  const w=width/15;
  for(let i=-7;i<=7;i++){
    const u=x+i*w,color=i%2?'#383c3d':'#e2aa37';
    k.box(u,.04,z,w-.008,.043,.158,color);
    for(const s of [-1,1]){
      k.box(u,.037,z+s*.122,w-.008,.019,.111,color,0,s*.341);
      k.cyl(u+s*w*.317,.061,z,.017,.017,.004,'#514c44',7);
      k.patch(u+s*w*.17,z,.017,.113,i%2?'#54595a':'#f2c85e',.064);
    }
  }
}

function laneDetails(k) {
  const { patch, sign, box, asphalt }=k;
  roadSurface(k);
  // Keep the east-west junction and the route past the field continuous.
  asphalt(-10.6,-119,76.2,7.6,.014);
  asphalt(-45.05,-189.65,7.3,134,.013);
  for(const x of [-48.53,-41.57]){
    for(const [a,b] of [[123.1,153.5],[169,190],[202.5,221.5],[232.5,256.2]]){
      patch(x,-(a+b)*.5,.088,b-a,'#e6e3cd',.026);
    }
  }
  // Follow the marked curve from the avenue to the west side of the track.
  const stripe='#dbb567',r=3.8,n=16;
  patch(-45.05,-189.65,.113,133.7,stripe,.025);
  patch(-22.835,-119,36.83,.113,stripe,.025);
  for(let j=0;j<n;j++){
    const a=(j+.5)*half/n,d=r*half/n+.01;
    patch(roadX-r+cos(a)*r,-115.2-sin(a)*r,.115,d,stripe,.025,a);
    patch(-41.25-sin(a)*r,-122.8+cos(a)*r,.115,d,stripe,.025,half-a);
  }
  for(const z of [-132.4,-176.41,-211.79])speedTable(k,-45.05,z,6.465);
  for(const z of [-50.6,-98.71])speedTable(k,roadX,z,7.37);
  for(const [x,a] of [[1.40,0],[-2.66,PI]]){
    k.local(x,0,-10.72,a,()=>{
      patch(0,.16,.211,2.39,'#e9e7d8',.039);
      for(const s of [-1,1])patch(.258*s,-.706,.173,1.13,'#e9e7d8',.04,.594*s);
    });
  }
  for(const z of [-19.45,-26.35,-33.25])patch(roadX,z,7.42,.112,white,.036);
  for(const [x,z] of [[.282,-22.34],[-2.4,-54.6],[.73,-86.82],[-11.1,-117.88],[-46.41,-179.07]]) {
    sign(x,.037,z,.761,.761,manhole,{bg:null,rx:-half,ry:.242,res:192});
  }
  // Grates are flush with the street. At the gate a single trench collects
  // the runoff from the steepest part of the avenue.
  patch(roadX,-6.38,8.15,.327,'#313636',.039);
  for(let j=0;j<109;j++)patch(edgeW+.038+j*.075,-6.38,.035,.302,'#9d9d94',.045);
  for(const z of [-6.54,-6.22])patch(roadX,z,8.15,.042,granite,.047);
  for(const side of [-1,1]){
    const x=side===1?edgeE:edgeW;
    for(const z of [-16.67,-38.51,-62.8,-79.2,-104.8]){
      patch(x-side*.247,z,.38,.691,'#393c38',.039);
      for(let i=-4;i<=4;i++)patch(x-side*.247,z+.075*i,.372,.031,'#868786',.043);
    }
  }
  // A short strip of darker stone takes up the transition to the gate tiles.
  box(roadX,.015,-6.097,8.16,.036,.19,'#aba89e');
}


// Low red paving at the west edge, taller pale curbing on the eastern planted
// bank. Break both at entrances, including the paths to class and the courts.
function curb(k,x,a,b,h=.22,w=.146) {
  const span=b-a,n=Math.ceil(span/.94);
  for(let i=0;i<n;i++){
    const z=-a-(i+.5)*span/n;
    const shade=['#bdbab0','#b5b2aa','#c4c0b3','#b8b6b1'][(i*17+floor(a))%4];
    k.box(x,h*.5,z,w,h,span/n-.006,shade);
    k.box(x,h+.009,z,w-.012,.021,span/n-.009,'#dad4c6');
  }
}

function bricks(c,w,h){
  const rnd=randomStream(831);
  const cols=10, rows=20;
  paint(c,'#805d53',0,0,w,h);
  for(let i=-1;i<=cols;i++)for(let j=0;j<rows;j++){
    const x=(i+.5*(j%2))*w/cols,y=j*h/rows;
    const lum=floor(rnd()*17);
    paint(c,'rgb('+(144+lum)+','+(83+lum)+','+(65+lum)+')',x+.66,y+.65,w/cols-1.25,h/rows-1.3);
    paint(c,'#deb5a242',x+1,y+1,w/cols-2,1);
  }
  for(let n=0;n<900;n++)paint(c,'#40282350',rnd()*w,rnd()*h,rnd()*1.9,rnd()*2.2);
}

// The tree wells are cut into the west pavement. The strips of soil are
// deliberately separate so that the walkways into the buildings stay clear.
function borders(k) {
  const {box,patch,rect,sign,tree,shrub}=k;
  const west=[[7.4,8.72],[11.7,16.62],[23,42],[42,57.8],[63,69.1],[73.9,76],[76,92.4],[101.6,114.2]];
  // A level curb cut, aligned with the entrance of the history gallery.
  for(let i=0;i<6;i++){
    const x=-5.022-i*.731;
    box(x,.033,-10.21,.727,.072,2.975,'#bdb5a5');
    box(x,.074,-10.21,.724,.012,2.962,i%2?'#c9c2b3':'#c5beaf');
  }
  const east=[[7.45,12.72],[21.45,42],[42,44.7],[53.3,58.7],[62.53,76],[76,80.6],[89.7,105.5],[109.3,114.22]];
  for(const [a,b] of west){
    const z=-(a+b)*.5,depth=b-a;
    curb(k,-4.779,a,b,.132);
    box(-5.635,.067,z,1.58,.134,depth,'#875947');
    const sections=Math.ceil(depth/1.94);
    for(let j=0;j<sections;j++){
      sign(-5.63,.142,-a-(j+.5)*depth/sections,1.545,depth/sections+.001,bricks,{rx:-half,res:256});
    }
    box(-7.18,.063,z,1.54,.127,depth,'#4d5634');
    shrub?.(-7.21,z,1.35,depth-.17,.406,.106);
    rect(-7.20,z,1.36,depth,.54);
    curb(k,-7.948,a,b,.138,.102);
    if(a!==42&&a!==76)box(-5.634,.061,-a,1.57,.134,.091,'#aaa499');
    if(b!==42&&b!==76)box(-5.634,.061,-b,1.57,.134,.091,'#aaa499');
  }
  for(const [a,b] of east){
    const z=-(a+b)*.5,depth=b-a;
    const width=a>=62&&b<=106?1.365:a>105?2.565:2.695;
    const x=edgeE+.15+width/2;
    curb(k,edgeE+.076,a,b,.242);
    box(x,.119,z,width,.237,depth,'#3d5831');
    shrub?.(x,z,width-.077,depth-.15,.343,.213);
    rect(x,z,width-.072,depth,.54);
    if(width>1.7) {
      curb(k,x+width*.5,a,b,.22,.104);
      shrub?.(x+.788,z,.575,depth-.34,.46,.232,a===21.45||a===109.3?2:1);
    }
    const x0=x-.068;
    if(a!==42&&a!==76)box(x0,.126,-a,width+.14,.252,.128,granite);
    if(b!==42&&b!==76)box(x0,.126,-b,width+.14,.252,.128,granite);
  }
  // Taller, staggered crowns interlock over the street. The trunk and
  // branch generator leans toward the middle only in this part of campus.
  const trunkW=[13.03,16.04,25.64,33.53,41.3,49.32,56.82,65.08,74.83,82.16,90.33,104.01,112.16];
  const trunkE=[10.89,23.52,31.36,39.09,44.06,54.63,63.71,70.18,78.17,91.53,99.82,111.11];
  const rand=randomStream(387);
  for(const side of [-1,1]){
    const line=side<0?trunkW:trunkE;
    for(const [i,u] of line.entries()){
      const h=10.24+rand()*2.01;
      const x=side<0?-5.615-.17*rand():u>62&&u<106?4.227:(u===23.52?5.01:4.52)+rand()*.406;
      tree(x,-u,h,[1,2,0,1,1,2,0][(i+(side<0?0:2))%7]);
      if(side===1)continue;
      patch(x,-u,.93,.95,'#554a39',.153);
      for(const s of [-1,1]){
        box(x+s*.485,.157,-u,.049,.036,1.008,'#988b79');
        box(x,.157,-u+s*.483,1.006,.036,.049,'#b8ac95');
      }
    }
  }
  // The western lane bordering the running track is separate from the avenue.
  for(const u of [126.4,148,171.73,207,221,241])for(const s of [-1,1]){
    const x=s===1?-39.5:-50.15;
    if(s===-1&&u===171.73)continue;
    tree(x,-u,8.34+rand()*1.77,floor(u)%3);
    box(x,.077,-u,1.32,.151,1.32,'#b6b1a9');
    box(x,.157,-u,1.18,.065,1.18,'#53613a');
    shrub?.(x,-u,1.03,1.01,.242,.197);
    rect(x,-u,1.22,1.22,.424);
  }
}

function banners(c,w,h,phrase){
  paint(c,'#35407d',0,0,w,h);
  paint(c,'#f5f2e6',w*.039,h*.059,w*.922,h*.886);
  paint(c,'#414d89',w*.095,h*.094,w*.813,h*.004);
  column(c,phrase.slice(0,4),w*.664,h*.225,w*.201,h*.165,'#273356');
  column(c,phrase.slice(4,8),w*.338,h*.312,w*.201,h*.157,'#273356');
  paint(c,'#7978a4',w*.21,h*.89,w*.58,h*.004);
}
const sayings=['朴实沉毅追求卓越','成才之前先学做人','志存高远脚踏实地','明辨笃行博学慎思'].map(p=>(c,w,h)=>banners(c,w,h,p));

function lightPost(k,x,z,i) {
  k.level(z,()=>k.local(x,0,z,0,()=>{
    const {cyl,box,beam,sign,circle}=k;
    const s=x>0?-1:1;
    circle(0,0,.11,4.91);
    cyl(0,2.52,0,.053,.078,5.04,'#323943',10);
    cyl(0,.47,0,.13,.139,.57,ink,10);
    cyl(0,.765,0,.089,.137,.067,'#56606b',10);
    cyl(0,4.982,0,.082,.079,.245,'#636b74',10);
    beam(0,4.76,0,s*.708,5.01,0,.056,'#4e565d',8);
    beam(0,4.317,0,s*.674,4.974,0,.032,'#5b626a',7);
    box(s*1.096,5.051,0,.96,.096,.332,'#a4a5a0',0,0,s*.059);
    box(s*1.127,5.002,0,.797,.057,.273,'#e7e8d8',0,0,s*.059);
    for(const h of [2.55,4.05])box(0,h,0,1.36,.028,.038,'#66696e');
    for(const side of [-1,1]){
      const dx=side*.356;
      box(dx,3.3,0,.556,1.471,.022,'#343d77');
      for(const facing of [-1,1]){
        sign(dx,3.3,facing*.015,.552,1.464,sayings[(i+(side>0?1:0))%4],{ry:facing>0?0:PI,res:288});
      }
    }
  }));
}

function speedSign(k) {
  k.level(-12.14,()=>k.local(3.944,0,-12.14,-.056,()=>{
    const {cyl,sign,box,circle}=k;
    circle(0,0,.106,2.61);
    cyl(0,1.31,0,.042,.057,2.62,'#707a80',10);
    cyl(0,2.51,.023,.36,.36,.065,'#686f79',28,0,half);
    sign(0,2.51,.061,.69,.69,(c,w,h)=>{
      c.beginPath();c.arc(w/2,h/2,.5*w,0,tau);c.fillStyle='#b82c2b';c.fill();
      c.beginPath();c.arc(w/2,h/2,.416*w,0,tau);c.fillStyle='#faf9ee';c.fill();
      text(c,'5',w*.5,h*.51,w*.702,'#262d33','Arial',800);
    },{bg:null,res:192});
    box(0,1.821,.035,.62,.439,.038,'#ccc9ae');
    sign(0,1.82,.061,.607,.431,'慢行',{fg:'#314455',bg:'#f0cb53',border:'#303340',tracking:.09,res:160});
  }));
}


function eveningLight(k,lamps) {
  // Night glows share one two-dimensional falloff. The pools follow the
  // incline, including the lamp next to each crest, without extra point lights.
  const glow=textureFor(canvas(96,96,(c,w,h)=>{
    const g=c.createRadialGradient(48,48,0,48,48,48);
    for(const [t,alpha] of [[0,1],[.13,.78],[.35,.37],[.62,.14],[1,0]])
      g.addColorStop(t,'rgba(255,232,190,'+alpha+')');
    paint(c,g,0,0,w,h);
  }));
  const opt={map:glow,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:0};
  const fringe=new T.SpriteMaterial(opt);
  const litGround=new T.MeshBasicMaterial(opt);
  const group=new T.Group(),pos=[],uv=[],idx=[];
  for(const [x,z] of lamps){
    const bulb=new T.Sprite(fringe);
    bulb.position.set(x-1.135,4.923+k.heightAt(x,z),z);
    bulb.scale.set(2.251,1.297,1);group.add(bulb);
    const stations=[z+5.26,...gradeBreaks.filter(t=>Math.abs(t-z)<5.26).reverse(),z-5.26];
    for(const [i,v] of stations.entries()){
      const a=pos.length/3;
      for(const side of [-1,1]){
        const u=x-2.14+side*3.72;
        pos.push(u,k.heightAt(u,v)+.06,v);
        uv.push(side<0?0:1,.5+(z-v)/10.52);
      }
      if(i)idx.push(a-2,a-1,a,a,a-1,a+1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);
  group.name='院士路 · 路灯';
  group.add(new T.Mesh(geo,litGround));
  group.visible=false;
  k.add(group);
  k.anim(()=>{
    const amount=k.night||0;
    group.visible=amount>.05;
    litGround.opacity=.108*amount;
    fringe.opacity=.898*amount;
  });
}


const caseTitles=['郡园快讯','社团风采','图书角','田径运动会'];
const flyers=[
  ['郡园剪影','放学后的院士路','青蓝讲堂','校园小记者','本周活动'],
  ['管弦乐团','书画社','天文观测','摄影社','志愿服务'],
  ['本月新书','读书分享会','诗词与远方','借阅须知','自习时间'],
  ['赛程一览','长跑接力','跳高跳远','友谊第一','志愿者招募']
];

const noticeCopy=[
  [
    '放学后，教学楼的倒影在水面轻轻晃动。带上画本，坐在澄池边，画下今天的郡园。',
    '院士路从校门通向田径场。黄线两旁，十四尊铜像立在树下。试着从树荫中抬头，看看夕阳照亮了哪一扇窗。',
    '气象、海洋与我们的生活。观察今天的云层，记下风向，试着为明天作一次预报。',
    '你身边有什么值得记录的故事？一张照片，一段文字，都能留住这段校园时光。记得先征得拍摄对象同意。',
    '沿院士路走到大屏前，再向左看。两座石碑背后，是蓝色的跑道和绿色的球场。'
  ],[
    '从一个音符开始，排练一首完整的曲子。欢迎来听不同乐器如何接过同一段旋律。',
    '窗台的光，走廊的影。带一支铅笔来，练习用线条画出光影的深浅。',
    '入夜后看看天空。找一找北斗七星，在纸上画下星星之间的位置，再标出北方。',
    '这周的主题是树影。沿院士路往返一次，尝试仰拍和俯拍，看看同一棵树能留下多少种模样。',
    '在图书馆整理书架，为运动会准备饮水，向第一次来郡园的同学介绍校园。小事也值得认真做好。'
  ],[
    '今天想读什么？从书架上选出一本没有读过的书，先翻看目录，再从最感兴趣的一页开始。',
    '把最喜欢的一本书带来。只介绍一个人物，留一点悬念，让听众自己去发现结局。',
    '把你喜欢的一句诗写在书签上。读完一本书后，试着把这枚书签送给下一位读者。',
    '请爱护图书，轻拿轻放。暂时不读的书请放在指定位置，方便其他同学查找。',
    '离开座位时，请带走随身物品。合上书本，轻轻推回椅子，给身边的同学留一片安静。'
  ],[
    '短跑、跳远、接力。请参赛同学留意场地安排，提前做好准备，按秩序到检录处集合。',
    '交接棒需要默契。留心队友的节奏，让每一次交棒都顺利衔接。终点见！',
    '起跑、加速、腾空、落地。跑道外的同学也来为每一次跃起加油吧。',
    '记录一次自己的成绩，也为身边的对手鼓掌。越来越好的你，值得每一声喝彩。',
    '协助布置场地，整理比赛记录，为参赛同学指引方向。欢迎加入我们的志愿服务队。'
  ]
];
function posterPicture(c,x,y,w,h,style){
  c.save();c.translate(x,y);c.scale(w,h);
  paint(c,'#86b3c5',0,0,1,1);
  if(style===0){
    paint(c,'#e5ded0',.17,.31,.813,.658);
    for(let n=0;n<2;n++)for(let m=0;m<7;m++)paint(c,'#466172',.213+m*.101,.394+n*.252,.077,.163);
    paint(c,'#709853',0,.921,1,.079);
    for(let m=0;m<6;m++){
      c.fillStyle=m%2?'#448258':'#658d45';c.beginPath();
      c.ellipse(m<3?.107+m*.029:.885-(m-3)*.019,.422+(m%3)*.122,.095,.233,0,0,tau);c.fill();
    }
  }else if(style===1){
    paint(c,'#41977a',0,0,1,1);
    for(const [r,fill] of [[.44,'#3480b1'],[.412,'#ffffff'],[.406,'#4383bf'],[.35,'#ffffff'],[.344,'#3987b6'],[.298,'#f7f8f9'],[.292,'#58a46a']]){
      c.beginPath();c.ellipse(.5,.5,r,r*.807,0,0,tau);c.fillStyle=fill;c.fill();
    }
    c.lineWidth=.01;c.strokeStyle='#d5f7de';c.strokeRect(.281,.364,.438,.272);
  }else if(style===2){
    paint(c,'#21456b',0,0,1,1);
    for(let j=0;j<32;j++){
      const u=.49+.48*sin(73*j),v=.5+.46*cos(11*j);
      paint(c,j%2?'#f9e9be':'#83a9dc',u,v,.012,.016);
    }
    c.beginPath();c.ellipse(.538,.526,.173,.33,.096,0,tau);c.fillStyle='#ffc56c';c.fill();
    c.beginPath();c.ellipse(.538,.526,.337,.145,-.426,0,tau);c.strokeStyle='#eacc9c';c.lineWidth=.03;c.stroke();
  }else{
    paint(c,'#f0c78f',0,0,1,1);
    for(const [j,tint] of ['#b96e56','#287780','#447d58'].entries()){
      const u=.14+j*.041,v=.662-j*.206;
      paint(c,tint,u,v,.672,.191);
      paint(c,'#f9f3dc',u+.041,v+.042,.632,.11);
    }
  }
  c.restore();
}

const caseArt=caseTitles.map((title,i)=>(c,w,h)=>{
  const rand=randomStream(253+i);
  paint(c,'#c7ba9f',0,0,w,h);
  paint(c,'#eee7d6',6,6,w-12,h-12);
  const main=['#943b30','#287b80','#326183','#a74230'][i];
  paint(c,main,8,8,w-16,h*.169);
  text(c,title,w*.134,h*.109,h*.104,'#fff2df','STXingkai');
  text(c,'长 沙 市 长 郡 中 学',w*.848,h*.115,h*.041,'#f7eee1');
  for(let j=0;j<5;j++){
    const x=(.025+.193*j)*w, y=h*(.238+rand()*.046);
    const color=['#fff9dc','#fffdf1','#ebf6f1','#fbf5e5','#fcf5ee'][j];
    paint(c,'#b0aa97',x+3,y+4,.173*w,.663*h);
    paint(c,color,x,y,.174*w,.666*h);
    paint(c,main,x+.017*w,y+.099*h,.137*w,1.5);
    text(c,flyers[i][j],x+.087*w,y+.059*h,h*.047,main);
    const illustration=[[0,-1,2,-1,1],[-1,0,2,0,-1],[3,-1,3,-1,0],[1,1,-1,-1,1]][i][j];
    const illustrated=illustration>=0;
    if(illustrated)posterPicture(c,x+.015*w,y+.124*h,.145*w,.173*h,illustration);
    const chars=Array.from(noticeCopy[i][j]);
    for(const [n,ch] of chars.entries()){
      const u=x+(.015+(n%11)*.01379)*w;
      const v=y+((illustrated?.351:.162)+floor(n/11)*.049)*h;
      text(c,ch,u,v,.0287*h,'#42494c','Microsoft YaHei',500);
    }
    paint(c,main,x+.016*w,y+h*.598,.034*w,.007*h);
    text(c,'长郡中学',x+.126*w,y+.599*h,.0231*h,main);
    paint(c,'#b66358',x+w*.081,y+2,w*.008,h*.012);
  }
  c.beginPath();c.moveTo(.15*w,0);c.lineTo(.415*w,0);c.lineTo(.289*w,h);c.lineTo(.03*w,h);
  c.fillStyle='#d6eeff21';c.fill();
});

function liriope(c,w,h){
  const rand=randomStream(832);
  for(let j=0;j<21;j++){
    const x=rand()*w;
    for(let i=0;i<23;i++){
      const dx=(rand()-.5)*h*.778,y=h*(.04+rand()*.644);
      c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+dx*.54,y-h*.056,x+dx,y);
      c.quadraticCurveTo(x+dx*.49,y+h*.13,x-w*.012,h);
      c.fillStyle=['#1b4e35','#48763d','#3e703e','#7ca54b','#657c3a'][i%5];c.fill();
    }
  }
}

function noticeCase(k,x,z,i){
  // Upright hardwood posts and a glass-fronted notice case on a stone bed.
  const timber='#894024', walnut='#642f21', lip='#ae5f38';
  k.level(z,()=>k.local(x,0,z,-half,()=>{
    const {box,sign,rect}=k;
    box(0,.286,.22,3.75,.423,.781,'#cbc7bb');
    box(0,.494,.22,3.81,.076,.828,'#e2dfd1');
    box(0,.528,.217,3.57,.032,.653,'#584f36');
    for(const u of [-1.752,1.752]) {
      box(u,1.402,0,.176,2.606,.192,timber);
      box(u,2.73,0,.192,.064,.221,walnut);
      box(u,1.57,.102,.117,2.202,.023,lip);
    }
    box(0,1.655,0,3.416,1.886,.143,walnut);
    for(const y of [.78,2.526]){
      box(0,y,.02,3.788,.162,.217,timber);
      box(0,y+.061,.136,3.74,.028,.024,lip);
    }
    box(0,2.688,0,3.88,.105,.316,walnut);
    box(0,2.749,0,3.946,.048,.342,timber);
    box(0,1.639,.098,3.29,1.489,.041,'#e6dac3');
    sign(0,1.641,.125,3.236,1.438,caseArt[i],{res:896});
    for(const s of [-1,1]){
      box(.312*s,1.638,.139,.038,1.503,.046,timber);
      box(.275*s,1.481,.164,.021,.101,.022,'#c2b596');
    }
    for(let j=-5;j<=5;j++)box(.302*j,.639,.015,.098,.326,.151,timber);
    for(let j=-1;j<=1;j++)for(const s of [-1,1]){
      sign(j*1.131,.699,.349+s*.101,1.258,.376,liriope,{bg:null,res:256,ry:s*.109,rx:s*.261});
    }
    rect(0,.171,3.766,.805,2.786);
  }));
}


// One mesh per material for the sculpted pieces. Profiles use elliptical
// sections with their own centres so the forehead, chin and shoulders can be
// shaped independently. Polygon faces are also used for the two stone slabs.
function relief(k, name, shininess, specular, stone=false) {
  const p=[],rgb=[],idx=[],cache=new Map();
  let transform=new T.Matrix4();
  function place(x,y,z,ry=0){
    transform.makeRotationY(ry);
    transform.setPosition(x,y+k.heightAt(x,z),z);
  }
  function point([x,y,z],color){
    const v=new T.Vector3(x,y,z).applyMatrix4(transform);
    p.push(v.x,v.y,v.z);
    if(!cache.has(color))cache.set(color,new T.Color(color));
    const c=cache.get(color);
    rgb.push(c.r,c.g,c.b);
    return p.length/3-1;
  }
  function ring(rows,color,n=15) {
    let base=p.length/3;
    for(const [j,[y,rx,rz,z=0,x=0]] of rows.entries()){
      for(let i=0;i<n;i++){
        const a=tau*i/n;
        point([x+rx*sin(a),y,z+rz*cos(a)],color);
        if(!j)continue;
        const prev=base+(j-1)*n;
        const u=prev+i,v=prev+(i+1)%n;
        idx.push(u,v,u+n,v,v+n,u+n);
      }
    }
    const last=base+n*(rows.length-1);
    for(let m=1;m<n-1;m++)idx.push(base,base+m+1,base+m,last,last+m,last+m+1);
  }
  function facet(coords,color){
    const indexes=coords.map(v=>point(v,color));
    for(let j=1;j<indexes.length-1;j++)idx.push(indexes[0],indexes[j],indexes[j+1]);
  }
  function slab(profile,back,front,color,edge) {
    const face=profile.map(([x,y])=>new T.Vector2(x,y));
    const tris=T.ShapeUtils.triangulateShape(face,[]);
    for(const z of [back,front]){
      const a=profile.map(([x,y])=>point([x,y,z],color));
      for(const [u,v,w] of tris)idx.push(a[u],a[z===front?v:w],a[z===front?w:v]);
    }
    for(const [i,[x,y]] of profile.entries()){
      const [u,v]=profile[(i+1)%profile.length];
      facet([[x,y,back],[u,v,back],[u,v,front],[x,y,front]],edge);
    }
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    const surface=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess,specular});
    if(stone){
      const uv=[];
      for(let j=0;j<p.length;j+=3)uv.push(.478*p[j]+.127*p[j+2],p[j+1]*.503+.131*p[j+2]);
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      surface.map=textureFor(canvas(384,384,weatheredStone),true);
    }
    const mesh=new T.Mesh(geo,surface);
    mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
    k.add(mesh);
  }
  return {place,ring,facet,slab,finish};
}

// Original anonymous bronze studies. The varied features are deliberately
// sculpted, with separate folded lapels, collars, rimmed glasses and brows.
function portrait(k,metal,x,z,yaw,i) {
  const {ring,facet}=metal;
  const rnd=randomStream(3031+37*i);
  const bronze=['#665743','#68614c','#605143','#58564a','#6b5e4e'][i%5];
  const coat=['#46483e','#544939','#4e4b3e','#45483f'][i%4];
  const edge='#7f7153',highlight='#928364',dark='#34352d',patina='#435047';
  const width=.258+rnd()*.047, faceW=.099+rnd()*.014;
  const choker=i%5===2;
  const base=1.442;
  metal.place(x,base,z,yaw);
  // A jacket with sloping shoulders and a short plinth below its cut line.
  ring([[0,.157,.116],[.022,.158,.119],[.056,.141,.108],[.087,.165,.117]],dark);
  ring([[.078,.168,.116],[.119,.238,.132],[.202,width,.139,-.005],[.242,width*.941,.128,-.012],
    [.278,width*.691,.112,-.018],[.324,.107,.09,-.012],[.336,.061,.075,-.009]],coat,20);
  ring([[.26,.083,.07,-.011],[.327,.064,.068,-.013],[.434,.071,.073,-.016]],bronze,13);
  if(choker){
    ring([[.295,.098,.089,-.009],[.352,.083,.081,-.009]],edge,16);
  }else{
    facet([[0,.119,.145],[.069,.287,.123],[0,.307,.119],[-.069,.287,.123]],edge);
    facet([[-.016,.135,.149],[.016,.135,.149],[.012,.259,.135],[-.012,.259,.135]],dark);
    facet([[0,.238,.151],[.022,.282,.135],[0,.292,.126],[-.022,.282,.135]],patina);
  }
  for(const s of [-1,1]){
    if(!choker){
      facet([[s*.016,.278,.124],[s*.04,.25,.13],[s*.076,.301,.102],[s*.055,.333,.072]],highlight);
      facet([[s*.016,.114,.142],[s*.131,.245,.119],[s*.111,.258,.12],[s*.075,.305,.093]],bronze);
      facet([[s*.103,.256,.118],[s*.148,.266,.093],[s*.063,.339,.054],[s*.071,.294,.109]],edge);
    }
    facet([[s*.161,.107,.09],[s*(width-.037),.183,.08],[s*(width-.062),.258,.055],
      [s*.178,.235,.099]],coat);
  }
  // Sculpt a jaw that comes forward below the mouth, rather than a sphere.
  const h=.592+rnd()*.032;
  ring([[.354,.035,.039,.048],[.369,faceW*.571,.067,.027],[.406,faceW*.797,.087,.012],
    [.449,faceW*.965,.101,.002],[.477,faceW,.105,-.002],[.498,faceW,.109,-.001],
    [.516,faceW*1.018,.115,-.003],[.55,faceW*.955,.113,-.009],
    [h-.024,.081,.094,-.015],[h,.042,.053,-.021],[h+.007,.018,.019,-.022]],bronze,18);
  const part=i%2===0?1:-1, full=i%4!==2;
  if(full) {
    ring([[.467,faceW*.97,.091,-.032],[.517,faceW*1.053,.118,-.021],[.557,faceW*1.045,.123,-.015],
      [h-.004,faceW*.783,.099,-.014,part*.012],[h+.027,faceW*.36,.044,-.011,part*.021],
      [h+.031,.008,.008,-.011,part*.021]],dark,17);
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.028*part;
      const y0=.557+.012*(.5-rnd());
      facet([[u,y0,.107-6*u*u],[u+.009*part,y0+.003,.107-6*u*u],
        [u+.015*part,h-.018,.073-6*u*u],[u+.006*part,h+.003,.053-6*u*u]],coat);
    }
  }else{
    ring([[.449,faceW*.957,.069,-.047],[.508,faceW*1.012,.084,-.037],[.566,.093,.078,-.043],
      [h-.021,.059,.057,-.042]],coat);
  }
  const noseZ=.137+rnd()*.008;
  ring([[.433,.012,.018,.106],[.444,.022,.022,noseZ-.025],[.458,.015,.019,noseZ-.021],
    [.501,.011,.011,.109],[.513,.015,.009,.101]],edge,8);
  k.level(z,()=>k.local(x,base,z,yaw,()=>{
    const {ball,beam}=k;
    beam(-.022,.414,.102,0,.412,.108,.0025,dark,5);
    beam(0,.412,.108,.023,.415,.102,.0025,dark,5);
    beam(-.016,.404,.101,.015,.404,.102,.0049,edge,5);
    beam(.12,.196,.129,.175,.2,.107,.005,edge,5);
    for(const y of [.13,.205,.268]){
      if(choker||y===.13)ball(0,y,.143-(y-.13)*.12,.009,.009,.004,edge,0);
    }
    for(const s of [-1,1]){
      ball(s*faceW,.456,-.008,.019,.038,.022,bronze,1);
      ball(s*(faceW+.011),.457,-.005,.008,.021,.013,coat,0);
      ball(s*.017,.444,.12,.012,.01,.009,bronze);
      beam(s*.022,.492,.108,s*.042,.496,.102,.0033,dark,6);
      beam(s*.042,.496,.102,s*.061,.49,.087,.0031,dark,6);
      ball(s*.041,.491,.099,.007,.005,.006,dark);
      beam(s*.018,.51,.113,s*.066,.513,.088,.007,coat,6);
      beam(s*.018,.481,.106,s*.054,.482,.09,.003,edge,5);
      if(i%3!==2){
        for(let j=0;j<10;j++){
          const a=j*tau/10,b=a+tau/10;
          beam(s*(.043+.031*cos(a)),.489+.023*sin(a),.12-.008*cos(a),
            s*(.043+.031*cos(b)),.489+.023*sin(b),.12-.008*cos(b),.0026,edge,4);
        }
        beam(s*.074,.49,.112,s*(faceW+.005),.482,-.003,.0029,dark,5);
        beam(0,.493,.126,s*.013,.489,.127,.003,edge,4);
      }
    }
  }));
}


function redGranite(c,w,h) {
  const rand=randomStream(451);
  paint(c,'#874138',0,0,w,h);
  const data=c.getImageData(0,0,w,h);
  for(let i=0;i<data.data.length;i+=4){
    const shade=(rand()+rand()-1)*21+(rand()>.936?38:0)-(rand()>.971?34:0);
    for(let j=0;j<3;j++)data.data[i+j]+=shade;
  }
  c.putImageData(data,0,0);
  paint(c,'#ffc9aa60',0,0,w*.009,h);
  paint(c,'#ffddc766',0,0,w,h*.005);
  paint(c,'#3c242650',w*.98,0,w*.02,h);
}
function nameplate(c,w,h) {
  const g=c.createLinearGradient(0,0,w,h);
  g.addColorStop(0,'#d8b57e');g.addColorStop(.38,'#eed6a8');g.addColorStop(1,'#b68e5e');
  paint(c,g,0,0,w,h);
  c.strokeStyle='#926c47';c.lineWidth=w*.007;c.strokeRect(w*.039,h*.031,w*.922,h*.938);
  text(c,'院士风采',w*.5,h*.144,w*.177,'#4d3c2f','KaiTi');
  text(c,'长郡中学杰出校友',w*.5,h*.285,w*.087,'#463329','KaiTi');
  paint(c,'#a17f5a',w*.12,h*.362,w*.76,h*.004);
  const lines=['郡园大道两旁，十四尊','院士铜像静立于树荫下，','见证一代代长郡学子的','求学时光。'];
  for(let j=0;j<lines.length;j++)
    text(c,lines[j],w*.5,h*(.452+j*.086),w*.079,'#5b4634','KaiTi',500);
  text(c,'朴 实 沉 毅',w*.5,h*.867,w*.087,'#6b4837','KaiTi');
}

function sculptorsWalk(k) {
  const {box,rect,sign,cyl}=k;
  const metal=relief(k,'院士路 · 青铜半身像',23,'#745d43');
  let n=0;
  // The red sidewalk passes in front of the west row. The opposite row sits
  // inside the green strip, ending before the wooden notice cases.
  for(const [x,positions] of [[-7.017,[23.58,29.63,36.74,44.33,52.31,63.88,76.39,85.65]],
    [4.581,[26.57,30.06,57.14]],[4.194,[66.13,73.08,96.88]]]){
    const yaw=x<0?half:-half;
    for(const u of positions){
      const z=-u;
      k.level(z,()=>k.local(x,0,z,yaw,()=>{
        box(0,.213,0,.79,.272,.695,'#533d36');
        box(0,.794,0,.661,1.243,.555,'#874138');
        for(const dir of [-1,1]){
          sign(0,.795,dir*.279,.662,1.24,redGranite,{ry:dir===1?0:PI,res:320});
          sign(dir*.332,.796,0,.555,1.24,redGranite,{ry:dir*half,res:320});
        }
        box(0,1.404,0,.674,.039,.566,'#a35242');
        box(0,1.434,0,.365,.036,.279,'#363932');
        box(0,.943,.291,.374,.505,.028,'#654235');
        sign(0,.943,.31,.354,.48,nameplate,{res:288});
        for(const a of [-1,1])for(const b of [-1,1]){
          cyl(a*.163,.943+b*.224,.312,.0063,.0063,.008,'#95754d',6,0,half);
        }
        rect(0,0,.733,.605,2.097);
      }));
      portrait(k,metal,x,z,yaw+.104*sin(7*n),n);
      n++;
    }
  }
  metal.finish();
}


function weatheredStone(c,w,h) {
  const rand=randomStream(12643);
  paint(c,'#dfebf5',0,0,w,h);
  for(let n=0;n<192;n++){
    const x=w*rand(),y=h*rand(),rx=2+rand()*27,ry=3+rand()*50,a=rand()*.43;
    c.fillStyle=n%2?'#0e243607':'#ffffff38';
    for(const dx of [-w,0,w])for(const dy of [-h,0,h]){
      if(x+dx< -54||x+dx>w+54||y+dy< -54||y+dy>h+54)continue;
      c.beginPath();c.ellipse(x+dx,y+dy,rx,ry,a,0,tau);c.fill();
    }
  }
  const p=c.getImageData(0,0,w,h);
  for(let j=0;j<p.data.length;j+=4){
    const variation=(rand()+rand()-1)*29+(rand()>.94?-27:0);
    for(let channel=0;channel<3;channel++)p.data[j+channel]+=variation;
  }
  c.putImageData(p,0,0);
}

// Hand-cut outer profiles follow the stone and the overlapping pages visible
// in the school history visit. The small lettering is a short original caption.
function inscription(lines,color='#e2c686'){
  return (c,w,h)=>{
    const dx=w/lines.length;
    const step=h/(Math.max(...lines.map(l=>l.length))+.5);
    const fs=Math.min(dx*.792,step*.872);
    for(const [i,line] of lines.entries()){
      column(c,line,w-dx*(i+.5),.8*step,fs,step,color);
    }
  };
}

const foundationShape=[[-.392,0],[.39,.016],[.418,.862],[.223,.987],[-.281,1.162],[-.358,1.141],[-.401,.977]];
function stoneFace(c,w,h){
  const rand=randomStream(924);
  const p=c.createImageData(w,h);
  for(let i=0;i<p.data.length;i+=4){
    const grain=160+(rand()+rand()-1)*44-(rand()>.91?48:0);
    p.data[i]=grain; p.data[i+1]=grain-2;p.data[i+2]=grain-9;p.data[i+3]=255;
  }
  c.putImageData(p,0,0);
  c.globalCompositeOperation='destination-in';
  c.beginPath();
  for(const [x,y] of foundationShape)c.lineTo(w*(x+.401)/.819,h*(1-y/1.162));
  c.closePath();c.fill();c.globalCompositeOperation='source-over';
  for(const pts of [
    [[.068,0],[.169,.201],[.292,.285],[.383,.442],[.692,.827],[.935,1]],
    [[.342,.378],[.611,.457],[.693,.438],[.764,.448],[1,.525]],
    [[0,.906],[.236,.996]],[[.685,.795],[1,.913]]
  ]){
    c.beginPath();
    for(const [x,y] of pts)c.lineTo(x*w,y*h);
    c.strokeStyle='#473e3461';c.lineWidth=w*.013;c.stroke();
    c.strokeStyle='#61584c81';c.lineWidth=w*.006;c.stroke();
  }
  for(const [j,ch] of ['基','石'].entries()){
    text(c,ch,.534*w,(.346+j*.342)*h,.387*w,'#651d19','STXingkai');
    text(c,ch,.529*w,(.338+j*.342)*h,.386*w,'#ad2421','STXingkai');
  }
}

function foundation(k,stone) {
  const x=-25.27,z=-125.59;
  const {box,sign,rect}=k;
  k.local(x,0,z,0,()=>{
    box(0,.354,0,2.584,.58,1.797,'#414447');
    box(0,.685,0,2.644,.094,1.843,'#64666a');
    box(0,.806,0,1.274,.172,1.002,'#282e35');
    box(0,.897,0,1.303,.048,1.033,'#47494a');
    for(const j of [-1,0,1])box(j*.418,.804,.504,.007,.171,.011,'#5c5953');
    const slope=-.993;
    box(0,.411,1.251,2.66,.921,.105,'#4f525b',0,slope);
    sign(0,.459,1.284,2.515,.793,inscription([
      '长郡中学','三峡基石','文伏波院士','捐赠母校','大江东去','高峡平湖','一石自三峡来',
      '寄意湘江之滨','为学日积','如筑基石','由浅入深','自微至著','心系家国','脚踏实地',
      '百年郡园','弦歌不辍','朴实沉毅','薪火相传'
    ]),{bg:null,res:896,rx:slope});
    box(0,.117,1.049,2.615,.223,.676,'#373d45');
    sign(.0085,1.481,.355,.819,1.162,stoneFace,{bg:null,res:448});
    rect(0,.342,2.635,2.692,1.109);
    rect(0,0,.856,.764,2.126);
  });
  stone.place(x,.9,z);
  stone.slab(foundationShape,
    -.323,.351,'#a49d8e','#898779');
  stone.facet([[-.358,1.141,.353],[-.218,.976,.353],[-.401,.954,.353]],'#878477');
  stone.facet([[.411,.861,.353],[.213,.98,.353],[.372,.717,.353]],'#928e81');
}

function memorial(k,stone) {
  const x=-33.045,z=-125.76;
  const {box,sign,cyl,ball,beam,rect}=k;
  k.local(x,0,z,0,()=>{
    rect(0,.12,7.54,2.88,.386);
    rect(0,0,6.972,1.049,3.8);
    for(let j=0;j<3;j++){
      const h=.148*(j+1),d=3.062-j*.69,w=7.823-j*.163;
      box(0,h-.068,0,w,.136,d,'#5f5d59');
      box(0,h+.007,0,w+.029,.035,d+.041,'#a7a299');
      for(let i=-4;i<=4;i++)box(i*.851,h+.027,d*.5-.164,.009,.006,.341,'#655f58');
    }
    const brass='#c3a766';
    sign(.164,2.832,.215,.676,.72,inscription(['长郡中学','革命英烈碑','永垂不朽'],brass),{bg:null,res:384});
    sign(-2.772,1.548,.114,.736,1.528,inscription(['百年郡园一脉书香','湘水之滨岳麓之阳','群贤辈出志在四方','胸怀天下心系家国','激扬文字风华正茂','砥砺青春一往无前'],brass),{bg:null,res:384});
    sign(1.635,1.089,.34,1.869,1.037,inscription([
      '铭记先烈','寄思郡园','山河有志','风骨长存','一代又一代','长郡学子','追寻先辈足迹','从湘江之畔','向天地远行'
    ],brass),{bg:null,res:512});
    // Relief column with a raised helix, shoulder blocks and stone scrolls.
    const stoneX=-.68,stoneZ=.328;
    for(const [y,rt,rb,h,col] of [
      [.522,.229,.238,.139,'#85837e'],[.619,.213,.236,.062,'#aaa8a1'],
      [.681,.159,.204,.076,'#93908a'],[1.639,.16,.178,1.873,'#a7a39c'],
      [2.588,.195,.157,.089,'#999791'],[2.661,.193,.217,.058,'#aaa69d'],
      [2.724,.146,.168,.074,'#847f79'],[2.771,.137,.172,.048,'#a7a198']
    ])cyl(stoneX,y,stoneZ,rt,rb,h,col,17);
    for(let i=0;i<38;i++){
      const a=.511*i,b=.511*(i+1);
      const y=.738+i*.046;
      beam(stoneX+.171*cos(a),y,stoneZ+.171*sin(a),stoneX+.171*cos(b),y+.046,stoneZ+.171*sin(b),.031,'#8e8b83',6);
    }
    for(const s of [-1,1]){
      beam(stoneX,2.315,.335,stoneX+s*.437,2.315,.335,.069,'#93918a',7);
      for(let i=0;i<9;i++){
        const a=i*.433;
        ball(stoneX+s*(.394+.083*sin(a)),2.402-.092*cos(a),.331,.064,.059,.066,'#a4a39c');
      }
    }
    ball(stoneX,2.833,stoneZ,.103,.113,.094,'#99968e',1);
  });
  stone.place(x,.452,z);
  const cut='#777976';
  stone.slab([[-3.417,0],[-3.245,2.215],[-1.62,2.101],[-.89,0]],-.472,.11,'#92918b',cut);
  stone.slab([[-2.403,2.044],[-.46,3.55],[1.137,1.828],[.874,0],[-1.042,0]],-.465,.129,'#95948e',cut);
  stone.slab([[-1.801,2.44],[.428,3.281],[1.858,0],[-.834,0]],-.36,.168,'#8b8a87',cut);
  stone.slab([[-.208,1.837],[1.22,2.257],[2.235,0],[.487,0]],-.15,.186,'#979590',cut);
  stone.slab([[-.042,1.101],[2.215,2.179],[3.414,0],[.466,0]],-.271,.335,'#93918c',cut);
  stone.slab([[-2.421,2.063],[-2.35,2.114],[-.863,0],[-.977,0]],.11,.171,'#a7a49b',cut);
  stone.slab([[2.179,2.179],[2.243,2.218],[3.495,0],[3.398,0]],.187,.361,'#a8a59b',cut);
}


function cycad(k,leaves,x,z,size,phase) {
  const {cyl}=k;
  cyl(x,.49,z,.142*size,.103*size,.67,'#75563c',9);
  for(let i=0;i<6;i++)cyl(x,.245+i*.094,z,.15*size,.12*size,.079,'#68523b',8,i*.38);
  leaves.place(x,.683,z,phase);
  // Each feathered frond droops with distance from its base; the twin rows
  // of lanceolate leaflets turn outward along the spine.
  for(let j=0;j<17;j++){
    const a=j*2.39996,rr=size*(1-j*.037),rise=size*(.322+j*.053);
    const col=['#225339','#3d6733','#39693e','#557638','#175540'][j%5];
    const point=(t,s=0,d=0)=>{
      const span=t*rr;
      return [cos(a)*span+s*sin(a),t*(rise+.711*size)-t*t*.956*size+d,sin(a)*span-s*cos(a)];
    };
    for(let n=0;n<12;n++){
      const t=n/12,next=(n+1)/12;
      leaves.facet([point(t,-.014),point(t,.014),point(next,.014),point(next,-.014)],'#59713a');
      if(!n)continue;
      const len=(.011+.17*sin(PI*t)**.635)*size;
      for(const s of [-1,1]){
        const tip=point(t+.133,s*len,.034);
        const bend=point(t+.059,s*len*.67,.042);
        leaves.facet([point(t-.04),bend,tip,point(t+.028)],col);
      }
    }
  }
}

function garden(k) {
  const stone=relief(k,'三峡基石与英烈碑',8,'#3b3b37',true);
  const fronds=relief(k,'苏铁',12,'#293722');
  foundation(k,stone);
  memorial(k,stone);
  stone.finish();
  for(const [x,z,w,d,h] of [
    [-25.21,-127.19,7.11,1.357,.589],[-27.68,-125.055,1.977,3.413,.529],
    [-22.79,-125.065,2.17,3.411,.494],[-25.254,-123.557,3.185,.476,.403],
    [-33.043,-127.984,8.91,1.46,.571],[-37.531,-125.853,1.211,3.727,.571],
    [-28.865,-125.992,.972,3.62,.575]
  ]){
    k.box(x,.094,z,w,.183,d,'#475732');
    k.shrub?.(x,z,w-.022,d-.041,h,.141);
    k.rect(x,z,w,d,h+.137);
  }
  cycad(k,fronds,-23.365,-125.71,1.149,.426);
  cycad(k,fronds,-27.261,-126.617,.826,1.383);
  cycad(k,fronds,-37.504,-126.845,1.022,1.008);
  // Garden pockets behind the first stretch of busts.
  for(const [x,z,size] of [[-8.267,-32.728,.944],[-8.571,-45.653,1.077],[-8.503,-55.415,1.121]]){
    k.box(x,.085,z,1.96,.178,2.76,'#505335');
    k.shrub?.(x,z,1.94,2.707,.386,.135);
    k.rect(x,z,1.918,2.745,.566);
    cycad(k,fronds,x,z,size,.616*size);
    k.ball(x-.275,.364,z-.797,.487,.404,.484,'#988a73',1);
    k.ball(x+.321,.488,z+.76,.451,.54,.356,'#aca799',0);
  }
  fronds.finish();
  for(const [x,z] of [[5.729,-24.71],[5.712,-28.93],[5.493,-11.808]]){
    k.ball(x,.361,z,.413,.349,.581,'#b3ae9e',1);
    k.ball(x-.173,.41,z-.444,.286,.28,.439,'#a6a48f',1);
  }
  k.tree(-28.674,-128.29,10.157,3);
}


function displayPage(c,w,h,page){
  const ink=page?'#0d4a64':'#791718';
  const g=c.createLinearGradient(0,0,w*.49,h);
  g.addColorStop(0,page?'#143954':'#9d142a');
  g.addColorStop(.61,page?'#157781':'#dc3d22');
  g.addColorStop(1,page?'#3ba49c':'#ee803e');
  paint(c,g,0,0,w,h);
  for(let i=0;i<3;i++){
    c.fillStyle=i===2?ink:'#ffdfa032';
    c.beginPath();c.moveTo(0,h);
    for(let j=0;j<=54;j++){
      const u=j/54;
      c.lineTo(u*w,(.662+i*.098-.121*u+.064*sin(i+u*6)+.019*cos(j*.96))*h);
    }
    c.lineTo(w,h);c.fill();
  }
  // A silhouette of the school entrance at the foot of the image.
  const u=w*.454,v=h*.692;
  paint(c,'#fff2bbdd',u,v,w*.097,h*.016);
  for(let j=0;j<=5;j++)paint(c,'#fff2bbdd',u+w*[.002,.014,.029,.062,.078,.09][j],v+h*.014,w*.005,h*.049);
  paint(c,'#fff2bbdd',u-w*.009,v+h*.064,w*.116,h*.005);
  text(c,'长 沙 市 长 郡 中 学',.5*w,.15*h,.068*h,'#fff3cc','KaiTi');
  text(c,page?'郡 园 书 声':'朴 实 沉 毅',.5*w,.425*h,.236*h,'#fff7d4','STXingkai');
  text(c,page?'阅 读  ·  从 一 页 书 开 始':'CHANGJUN  HIGH  SCHOOL     ·     1904',w*.5,h*.596,.043*h,'#ffedc7');
  for(let x=0;x<w;x+=4)paint(c,'#261d3625',x,0,1,h);
  for(let y=0;y<h;y+=4)paint(c,'#25122a4a',0,y,w,1);
}

function displayScreen(k) {
  const {box,rect,local,beam,cyl,add,anim}=k;
  k.tree(-6.874,-128.37,11.436,1);
  k.tree(-12.43,-129.314,9.719,0);
  k.box(-6.874,.117,-128.37,1.427,.23,1.418,'#9f9988');
  k.shrub?.(-6.874,-128.37,1.267,1.257,.422,.213);
  k.rect(-6.874,-128.37,1.411,1.418,.611);
  local(-3.65,0,-126.956,0,()=>{
    const y=3.034,w=5.03,h=2.894;
    for(const s of [-1,1]){
      const x=s*1.674;
      box(x,.238,0,.721,.468,.698,'#a8a79e');
      box(x,.475,0,.584,.064,.582,'#575f5e');
      box(x,1.047,0,.341,1.176,.358,'#333d40');
      box(x+.105,1.063,.185,.044,1.103,.019,'#5d6364');
      for(const a of [-1,1])for(const b of [-1,1])
        cyl(x+.246*a,.514,.213*b,.022,.027,.051,'#878989',7);
      rect(x,0,.726,.711,1.987);
      beam(x,1.057,0,s*1.04,1.631,0,.064,'#414946',6);
    }
    box(0,y,0,w,h,.399,'#24292c');
    box(0,y,.212,w-.149,h-.122,.047,'#151b21');
    box(0,y+h*.5,0,w+.062,.093,.483,'#393f45');
    box(0,y-h*.5,0,w+.024,.087,.436,'#2d3436');
    rect(0,0,w,.43,h,1.55);
    // The back faces the track. Break it into ventilated, latched service panels.
    for(let j=-2;j<=2;j++)for(const s of [-1,1]){
      const dx=j*.977,dy=y+.675*s;
      box(dx,dy,-.217,.94,1.311,.061,'#42484a');
      box(dx+.358,dy,-.255,.043,.143,.016,'#6e7777');
      for(let n=0;n<6;n++)box(dx,dy+.363-n*.035,-.255,.429,.014,.024,'#232c2e');
    }
    const pages=[0,1].map(i=>textureFor(canvas(768,432,(c,w,h)=>displayPage(c,w,h,i))));
    const m=new T.MeshBasicMaterial({map:pages[0],toneMapped:false});
    const lcd=new T.Mesh(new T.PlaneGeometry(4.728,2.66),m);
    lcd.name='院士路 · 校园大屏';
    lcd.position.set(0,y,.243);add(lcd);
    let current=0;
    anim(t=>{
      const next=floor(t/11)%2;
      if(next!==current){m.map=pages[next];current=next}
    });
  });
}


export function buildAvenue(k) {
  laneDetails(k);
  borders(k);
  speedSign(k);
  const lamps=[[4.123,-24.37],[4.009,-41.68],[4.135,-57.96],[3.84,-75.77],[3.76,-94.46],[4.44,-113.55]];
  for(const [i,[x,z]] of lamps.entries())lightPost(k,x,z,i);
  eveningLight(k,lamps);
  for(const [i,[x,z]] of [[5.683,-34.514],[5.68,-38.463],[5.769,-42.408],[5.669,-55.83]].entries())noticeCase(k,x,z,i);
  sculptorsWalk(k);
  garden(k);
  displayScreen(k);
}
