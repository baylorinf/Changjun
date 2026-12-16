import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import { randomStream, canvas, textureFor } from './kit.js';
import { foodLift, foyerSpans } from './canteen.js';

const TAU=2*Math.PI, Q=Math.PI/2, sides=[-1,1];
const oak='#c68e5e',ash='#ddac76',birch='#edc18b',brass='#b78642';
const ink='#264449',paint='#f5eedb',trim='#92b2ad',dark='#283e44';
const marine='#23617a',emerald='#146561',slate='#50686d',card='#fffbe6';
const cloth=['#3d7784','#bb5c43','#e3ad4a','#697794','#add0c9','#e3ce9b','#6d8070','#412e30'];
const sans='"Microsoft YaHei","PingFang SC",sans-serif',kai='"KaiTi","STKaiti","SimSun",serif',script='"STXingkai","KaiTi","STKaiti",serif';
const subjects=[
  ['I 2','中国文学','长郡文选|边城|从文家书|楚辞|海滨故人|古文观止|诗经|聊斋志异|城南旧事|红楼梦|湘行散记|宋词三百首|水浒传|呐喊|呼兰河传|世说新语'],
  ['I 1','世界文学','夜莺|瓦尔登湖|森林报|昆虫记|飘|双城记|飞鸟集|格列佛游记|简爱|神曲|仲夏夜之梦|堂吉诃德|战争与和平|格林童话|安娜卡列尼娜'],
  ['K','历史地理','史记|长沙旧影|湖南通史|大汉王朝|故都行纪|五溪风物|湘江史话|古都长沙|岳麓书院|中国山川|徐霞客游记|古城寻踪|舆地纪胜|水经注|汉书'],
  ['B','哲学心理','心理学概论|庄子|伦理学|论语集注|我的情绪|道德经|心灵与自然|生活哲学|心理学史|周易|墨子|孟子|哲学的故事|理想国'],
  ['N–Q','自然科学','几何原本|代数入门|群论|折纸中的数学|地球简史|物种起源|数学史话|星图|天文观测|分子世界|植物图鉴|算法与逻辑|大气与海洋|概率论'],
  ['J','艺术欣赏','美术简史|浮世绘|印象色彩|书法的故事|建筑之美|白描入门|国画|艺海拾贝|篆刻图谱|素描基础|古典音乐|青铜器|雕塑艺术|戏剧选读']
];
const covers=[
  ['澄池','文学社作品选','#285a5a','#8ebeb4','#ffd69a'],
  ['星城','街巷地理志','#213f60','#557e98','#f8ad67'],
  ['觉园','校园通讯','#b74935','#d68d47','#fae7af'],
  ['观星','天文社手记','#244969','#43547a','#c9eceb'],
  ['湘水','山川考察笔记','#295c6c','#689da4','#eceac1'],
  ['回声','郡园音乐季','#7a483d','#c87949','#f4d8a0']
];
// Paint in fixed design coordinates. The kit handles resolution and atlas packing.
function illustration(W,H,draw){
  return (c,w,h)=>{
    c.save(); c.scale(w/W,h/H); c.textBaseline='middle';
    const rect=(x,y,dx,dy,color)=>{c.fillStyle=color;c.fillRect(x,y,dx,dy)};
    const line=(xy,color,weight=2)=>{
      c.strokeStyle=color;c.lineWidth=weight;c.beginPath();
      for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
      c.stroke();
    };
    const text=(x,y,str,size,color=ink,font=sans,weight=500,align='left')=>{
      c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px '+font;c.fillText(str,x,y);
    };
    const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
    draw({c,rect,line,text,dot});c.restore();
  };
}
const coverArt=covers.map(([title,sub,bg,mid,accent],i)=>illustration(240,320,({c,rect,text,dot,line})=>{
  rect(0,0,240,320,bg);
  text(24,28,'长 沙 市 长 郡 中 学',11,accent,sans,600);
  text(19,88,title,74,card,script,700);
  text(27,141,sub,18,accent,kai,700);
  dot(156,210,45,accent);
  for(let j=0;j<3;j++){
    c.fillStyle=[mid,bg,mid][j];c.beginPath();
    for(let x=0;x<=240;x+=4)c.lineTo(x,205+j*34+15*Math.sin(x*.035+i*3+j*1.47)+6*Math.cos(x*.09));
    c.lineTo(240,320);c.lineTo(0,320);c.fill();
  }
  if(i===1||i===2)for(let j=0;j<10;j++)rect(20*j,220-(j*17)%56,17,50+(j*17)%56,mid);
  if(i===3)for(let j=0;j<41;j++)dot((j*113)%240,154+(j*23)%68,1.4,card);
  line([11,0,11,320],'#10182659',3);
  rect(20,292,49,13,card);
  for(let j=0;j<16;j++)rect(23+j*2.8,294,1+j%2,9,ink);
  text(220,296,'郡 园',14,card,kai,800,'right');
}));
const jacket=['#f9e6b1','#de623d','#f8efd5','#efb750','#318487','#e6be8b','#f7efdb','#6da49c','#dddbc4','#a14c39','#234258','#e9d098','#df7962','#f5ecd9','#6594a0','#eee7d3','#6b5454'];
const grainArt=illustration(960,320,({c,rect,line})=>{
  const r=randomStream(726);
  rect(0,0,960,320,'#e7ba87');
  for(let i=0;i<230;i++){
    const x0=1170*r()-240,y=320*r(),len=120+448*r(),a=1+r()*4.1;
    const coords=[];
    for(let x=x0;x<x0+len;x+=7)coords.push(x,y+Math.sin(x*.013+y*.149)*a);
    line(coords,i%3===0?'#fffac523':'#76503714',.226+r()*1.17);
  }
  for(const [x0,dy,rot] of [[79,143,.02],[693,218,-.05]]){
    c.strokeStyle='#904f3415';
    for(let j=0;j<6;j++){
      c.lineWidth=.75;c.beginPath();c.ellipse(x0,dy,4+j*6,.5+j*.96,rot,0,TAU);c.stroke();
    }
  }
  rect(0,0,960,2,'#ffc978');line([0,318,960,318],'#a96b404d',1);
});
// The atlas and the paper surfaces are driven by the same book dimensions.
function rowArt(type,seed){
  const rand=randomStream(700*type+seed+431),names=subjects[type][2].split('|'),books=[];
  let x0=0;
  while(x0<980){
    let w=22+Math.floor(rand()*29);
    if(980-x0-w<20)w=980-x0;
    const h=Math.floor(177+rand()*72),y=262-h,idx=Math.floor(rand()*jacket.length);
    const name=names[Math.floor(rand()*names.length)],bands=rand()<.48,double=rand()<.36;
    const font=rand()>.2?kai:sans,serial=Math.floor(rand()*789)+100;
    books.push({x:x0,w,h,y,idx,name,bands,double,font,serial});
    x0+=w;
  }
  const art=illustration(980,263,({c,rect,text,dot,line})=>{
    for(const {x,w,h,y,idx,name,bands,double,font,serial} of books){
      const fg=[1,4,9,10,16].includes(idx)?'#ffedc6':'#273e42',fs=Math.min(22,w*.77);
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
      rect(x,y,w,h,jacket[idx]);
      if(bands)rect(x,y+5,w,4,fg);
      if(double){rect(x,y+12,w,1.6,fg);rect(x,y+16,w,1.6,fg)}
      for(let j=0;j<name.length;j++)text(x+w*.5,y+31+j*Math.min(fs*1.03,(h-92)/Math.max(1,name.length-1)),name[j],fs,fg,font,700,'center');
      dot(x+w/2,205,4,fg);
      rect(x,215,w,31,'#fbedd6');rect(x,215,w,5,cloth[type]);
      text(x+w/2,229,subjects[type][0],10,ink,sans,600,'center');
      text(x+w/2,239,String(serial),9,ink,sans,500,'center');
      const g=c.createLinearGradient(x,0,x+w,0);
      g.addColorStop(0,'#100d134f');g.addColorStop(.18,'#fffcdf33');g.addColorStop(.64,'#17132604');g.addColorStop(1,'#23142187');
      rect(x,y,w,h,g);
      line([x,y,x+w,y],'#fff8dd9a',2);rect(x+w-2,y,2,h,'#27191384');
      c.restore();
    }
  });
  return {art,books};
}
const bookRows=subjects.map((s,i)=>[rowArt(i,31),rowArt(i,53),rowArt(i,134)]);
function booksOnShelf(k,cx,y,z,w,type,idx,accent){
  const {box,plane,sign,rand}=k,{art,books}=bookRows[type][idx];
  const left=cx-w/2,unit=w/980,mid=z-.087;
  box(cx,y+.085,z-.094,w,.17,.172,'#776254');
  sign(cx,y+.131,z,w,.262,art,{bg:null,res:612});
  let last=.165,color;
  for(const b of books){
    const x=left+b.x*unit,t=b.w*unit,h=(263-b.y)*.262/263;
    const side=jacket[b.idx];
    plane(x+t/2,y+h,mid,t,.174,b.idx%3===0?'#d9b991':'#eed2a9',0,-Q);
    if(Math.abs(h-last)>.003)plane(x,y+(h+last)*.5,mid,.174,Math.abs(h-last),h>last?side:color,h>last?-Q:Q);
    last=h;color=side;
  }
  plane(cx+w/2,y+(last+.165)*.5,mid,.174,last-.165,color,Q);
  if(!accent)return;
  const b=books[Math.floor((.21+.46*rand())*books.length)];
  const u=left+(b.x+b.w*.5)*unit,thick=b.w*unit;
  const h=b.h*.262/263;
  box(u,y+h*.5,z+.011,thick,h,.03,jacket[b.idx]);
  sign(u,y+h*.584,z+.0269,thick*.95,h*.715,b.name,{vertical:true,fg:paint,bg:emerald,res:119,pad:.19});
  plane(u,y+.029,z+.027,thick,.018,'#f6e2bc');
}
const leaflets=Array.from({length:3},(_,id)=>illustration(360,480,({c,rect,line,text})=>{
  rect(0,0,360,480,'#fff8e3');
  rect(0,0,17,480,'#eee3c7');rect(25,381,300,1,trim);
  text(47,44,['今日自习清单','解析几何 · 椭圆','觉园短讯'][id],24,ink,kai,800);
  line([44,70,329,70],emerald,3);
  if(id===0){
    ['整理数学错题','读《边城》三章','物理实验笔记','写一段湘江的黄昏','记得还书'].forEach((v,i)=>{
      const y=111+i*51;
      rect(47,y-8,16,16,marine);rect(49,y-6,12,12,'#faf8e7');
      if(i<2)line([47,y,54,y+5,68,y-11],'#b3472f',3);
      text(83,y,v,18,marine,kai,700);line([45,y+21,318,y+21],trim,1);
    });
  }else if(id===1){
    text(43,97,'x²/a² + y²/b² = 1',19,marine,sans,600);
    c.strokeStyle=marine;c.lineWidth=3;c.beginPath();c.ellipse(180,233,105,71,0,0,TAU);c.stroke();
    line([39,233,321,233],ink);line([180,143,180,331],ink);line([104,233,221,167,256,233],'#b34b39',3);
    text(43,362,'|PF₁| + |PF₂| = 2a',18,marine);
  }else{
    const notes=['午后的铃声从院士路传来，','窗外树叶的影子在课桌上','一点点挪动。','  有人收起画笔，有人把','刚读完的书翻回扉页。','  在这一页留下今天的日期，','明天再来。'];
    notes.forEach((s,j)=>text(44,106+j*32,s,18,ink,kai,500));
    line([44,341,326,341],trim,1);
    text(217,358,'觉园记者站',14,emerald,kai,700);
  }
  text(324,436,'长郡  ·  朴实沉毅',15,emerald,kai,600,'right');
}));
const readerArt=illustration(720,432,({rect,text,line,dot})=>{
  rect(0,0,720,432,'#ebf2ee');rect(0,0,720,74,'#245760');
  text(32,39,'长郡中学图书馆     /     馆藏检索',27,card,sans,700);
  text(36,121,'书名、作者或索书号',22,ink);
  rect(34,155,660,51,'#fff');rect(591,155,103,51,emerald);text(619,181,'查找',22,paint);
  line([34,219,695,219],'#9ebbb8');
  ['湘行散记     I ２    ０１ 架','文学名著导读','科普与探索'].forEach((t,i)=>{
    dot(43,263+i*55,6,['#246d65','#c17740','#315572'][i]);
    text(64,264+i*55,t,23,ink);text(600,264+i*55,'在  馆',19,emerald);
  });
});
const keys=illustration(840,286,({rect,text})=>{
  rect(0,0,840,286,'#233537');
  const rows=['1234567890-=','QWERTYUIOP[]','ASDFGHJKL;','ZXCVBNM,./'];
  function key(x,y,w,s){
    rect(x,y,w,45,'#141e21');rect(x,y,w,41,'#596664');rect(x+3,y+2,w-6,35,'#354445');
    text(x+w/2,y+18,s,17,'#eef0e2',sans,500,'center');
  }
  for(let j=0;j<4;j++){
    const left=59+j*12,y=10+j*54;
    key(10,y,left-15,['~','⇥','⇪','⇧'][j]);
    rows[j].split('').forEach((s,i)=>key(left+i*42,y,39,s));
    const x=left+42*rows[j].length;
    key(x,y,634-x,j===2?'↵':j===0?'⌫':'⇧');
    for(let i=0;i<3;i++)key(670+i*53,y,48,['789','456','123','0.+'][j][i]);
  }
  key(10,226,75,'Ctrl');key(91,226,66,'Alt');key(164,226,290,'');
  key(460,226,73,'Alt');key(539,226,95,'Ctrl');
});
const outlet=illustration(260,92,({rect,dot,line})=>{
  rect(0,0,260,92,'#405759');
  for(const x of [62,188]){
    rect(x-41,10,82,72,'#e4ddcd');rect(x-4,21,8,17,dark);
    line([x-22,53,x-13,65],dark,7);line([x+22,53,x+13,65],dark,7);
  }
  dot(244,21,5,'#90c76d');
});
const gallery=illustration(1200,450,({c,rect,dot,text,line})=>{
  const r=randomStream(411);
  rect(0,0,1200,450,'#cfdee0');dot(804,165,100,'#f8b35b');
  for(let j=0;j<4;j++){
    c.fillStyle=['#8faeab','#578988','#316a69','#1a5054'][j];
    c.beginPath();for(let i=0;i<=1200;i+=6)c.lineTo(i,154+j*49+35*Math.sin(j*8+i*.009)+24*Math.cos(i*(.019+j*.002))+9*r());
    c.lineTo(1200,450);c.lineTo(0,450);c.fill();
  }
  rect(0,343,1200,109,'#74a9aa');
  for(let i=0;i<123;i++)rect(1200*r(),349+95*r(),12+51*r(),1+2*r(),i%3?'#acccbc':'#faf2c7');
  for(let i=0;i<9;i++){
    const x=900+32*i,h=[62,85,67,120,171,151,72,106,79][i];
    rect(x,343-h,29,h,'#234957');for(let y=351-h;y<342;y+=7)rect(x+6,y,19,2,'#457483');
  }
  for(let j=0;j<4;j++){const x=554+j*40,y=66+j*j*3;line([x-11,y,x,y+7,x+14,y-4],ink,3)}
  text(66,88,'湘 江 之 畔',62,'#1a4248',script,700);
  text(72,153,'澄池文学社    ·    郡园读书会',30,ink,kai,700);
  rect(447,52,42,55,'#be4226');text(468,78,'郡',27,'#fae6b9',kai,700,'center');
});
const clockArt=illustration(300,300,({dot,line,text})=>{
  dot(150,150,144,ink);dot(150,150,131,'#fff6dc');
  for(let j=0;j<60;j++){
    const a=TAU*j/60,r=j%5===0?110:119;
    line([150+Math.cos(a)*r,150+Math.sin(a)*r,150+Math.cos(a)*125,150+Math.sin(a)*125],ink,j%5===0?4:2);
  }
  for(let i=1;i<=12;i++){const a=i*Math.PI/6;text(150+Math.sin(a)*91,150-Math.cos(a)*91,''+i,22,ink,sans,700,'center')}
  line([150,150,170,213],ink,10);line([150,150,108,237],ink,6);line([150,150,208,60],'#bb4335',3);dot(150,150,9,ink);
});
const notice=illustration(780,420,({rect,text,line,dot})=>{
  rect(0,0,780,420,'#235654');text(30,48,'郡 园   /   读 者 留 言',34,card,kai,700);
  line([26,84,754,84],'#c8ddc6',2);
  const notes=[['本周共读','借到《边城》啦','周五带来交换'],['想看新书','心理学和天文','可以多添几本吗'],['失物招领','窗边拾到书签','请来服务台领取'],['阅读征稿','写给长郡的一页','投给澄池文学社']];
  notes.forEach((g,i)=>{
    const x=29+i*184,y=109+(i%3)*8;
    rect(x+5,y+7,163,246,'#1b4646');rect(x,y,163,246,['#f5daa2','#c5e1db','#f0b3a4','#f9e9c2'][i]);
    dot(x+79,y+8,6,'#ad4736');text(x+14,y+51,g[0],25,ink,kai,700);
    for(let j=0;j<2;j++)text(x+14,y+106+j*28,g[j+1],18,ink,kai,600);
    line([x+17,y+185,x+144,y+185],trim);
    text(x+17,y+211,['高一','高二','值日生','编辑部'][i],16,ink,kai,700);
    if(i===1){
      rect(x+72,y+196,74,56,emerald);text(x+109,y+218,'四楼 B 类',15,card,sans,700,'center');
    }
  });
});
const findingAid=illustration(1296,528,({rect,line,text,dot})=>{
  rect(0,0,1296,528,'#f7efd7');rect(0,0,1296,96,emerald);
  text(45,48,'长郡中学图书馆',42,card,kai,700);
  text(1256,50,'四 层   /   开 架 借 阅',27,card,sans,600,'right');
  text(47,158,'借阅指引',31,emerald,sans,700);
  ['在服务台的电脑上检索书名，记下索书号。','根据书架侧面的分类标识找到相应书架。','凭借阅证在服务台办理借阅手续。','归还时，请将图书放进服务台旁的还书箱。'].forEach((s,i)=>{
    const y=220+i*56;
    dot(63,y,15,emerald);text(63,y,String(i+1),19,card,sans,700,'center');
    text(92,y,s,24,ink,kai,600);
  });
  line([653,143,653,414],trim,2);
  text(713,158,'馆藏分类',31,emerald,sans,700);
  [0,1,2,3,4,5].forEach((type,i)=>{
    const x=713+(i%2)*264,y=223+Math.floor(i/2)*73;
    rect(x,y-22,85,45,i%2?marine:emerald);
    text(x+42.5,y,subjects[type][0],23,card,sans,700,'center');
    text(x+102,y,subjects[type][1],26,ink,kai,600);
  });
  line([40,438,1257,438],trim,1.5);
  text(45,475,'自习区在书架后方，靠窗也有独立阅览座位。',22,marine,sans,600);
  text(1251,475,'朴   实   沉   毅',26,emerald,kai,700,'right');
});

function trainingFloor(c,w,h,rand){
  const sc=w/20.08,border=h*.5+9.42*sc;
  c.save();c.beginPath();c.rect(0,0,w,border);c.clip();
  c.fillStyle='#c9895c';c.fillRect(0,0,w,border);
  // Staggered maple slats run past the ten-metre routine square.
  for(let j=0;j<border;j+=6){
    for(let i=-70*rand();i<w;){
      const n=rand(),width=59+rand()*76;
      c.fillStyle='rgb('+Math.round(224+n*17)+','+Math.round(174+26*n)+','+Math.round(114+n*35)+')';
      c.fillRect(i,j,width-.24,5.8);
      for(let k=0;k<4;k++){
        c.fillStyle=rand()>.4?'#a7663314':'#fff7d638';
        c.fillRect(i+width*.22*rand(),j+.3+rand()*4.5,width*(.34+rand()*.41),.4+rand()*.4);
      }
      i+=width;
    }
  }
  c.translate(w*.5,h*.5-4.6*sc);c.scale(sc,sc);
  c.fillStyle='#ffffff16';c.fillRect(-5,-5,10,10);
  c.strokeStyle='#3b7395';c.lineWidth=.09;c.strokeRect(-5.08,-5.08,10.16,10.16);
  c.strokeStyle='#fffbe8';c.lineWidth=.052;c.strokeRect(-5,-5,10,10);
  c.fillStyle='#bc443b';
  for(const [x,z] of [[0,0],[-2.6,2.6],[2.6,2.6],[-2.6,-2.6],[2.6,-2.6]]){
    c.fillRect(x-.14,z-.024,.28,.048);c.fillRect(x-.024,z-.14,.048,.28);
  }
  for(const s of sides){
    c.fillStyle='#226286';c.fillRect(-5.132,5.19*s-.038,10.264,.076);
    for(let i=-4;i<=4;i+=2){c.fillStyle='#fff7dc';c.fillRect(i-.02,5.12*s-.105,.04,.21)}
  }
  c.restore();
}
function floorTexture(gym,obstacles){
  return textureFor(canvas(768,1152,(c,w,h)=>{
    const rand=randomStream(451);
    c.fillStyle='#a4aaa3';c.fillRect(0,0,w,h);
    for(let j=0;j<36;j++)for(let i=0;i<24;i++){
      const n=Math.floor(rand()*9);
      c.fillStyle='rgb('+(209+n)+','+(206+n)+','+(191+n)+')';
      c.fillRect(i*32+.45,j*32+.45,31.2,31.2);
      c.fillStyle='#fffbe363';c.fillRect(i*32+1,j*32+1,30,1);
    }
    for(let i=0;i<21000;i++){
      c.fillStyle=rand()>.5?'#9d8c761f':'#eee7d466';
      c.fillRect(rand()*w,rand()*h,1.5*rand(),1.6*rand());
    }
    for(const y of [23,h-29]){
      c.fillStyle='#907e63';c.fillRect(0,y,w,5);
      c.fillStyle='#61584b';c.fillRect(0,y+9,w,1.4);
    }
    for(const x of [23,w-28,318,446]){
      c.fillStyle=gym?'#7e9b90':'#bb9454';c.fillRect(x,25,4,h-50);
      c.fillStyle='#616b5f';c.fillRect(x+5,25,1,h-50);
    }
    if(gym)trainingFloor(c,w,h,rand);
    for(let j=0;j<6;j++){
      const y=96+j*192;
      for(const side of sides) {
        const x=side<0?0:w;
        const g=c.createRadialGradient(x,y,12,x,y,175);
        g.addColorStop(0,'#ffe4a7b3');g.addColorStop(1,'#f4cf9300');
        c.fillStyle=g;c.fillRect(0,y-165,w,330);
      }
    }
    for(let i=0;i<19;i++){
      const k=(1-i/19)**2;
      c.strokeStyle='rgba(34,47,40,'+.093*k+')';c.lineWidth=1.2;c.strokeRect(i,i,w-2*i,h-2*i);
    }
    // Paint soft contact darkening once, even when real-time shadows are off.
    const sc=w/20.08;
    c.save();c.translate(w*.5,h*.5);c.scale(sc,sc);
    for(const p of obstacles){
      if(p.top>4||p.bottom>.04)continue;
      const width=p.x2-p.x1,depth=p.z2-p.z1,solid=p.top>1.04;
      c.fillStyle=solid?'#251818':'#30241c';
      for(let i=0;i<10;i++){
        const e=(i/10)**1.5*(solid?.42:.35)-(solid?.036:.054);
        c.globalAlpha=(1-.086*i)*(solid?.061:.04);
        c.beginPath();
        if(p.r)c.arc(p.x,p.z,p.r+e,0,TAU);
        else c.roundRect(p.x1-e,p.z1-e,width+2*e,depth+2*e,Math.max(0,.047+e));
        c.fill();
      }
    }
    c.restore();
  }));
}
function windowLight(k,gym){
  const geo=new T.PlaneGeometry(20.08,30.08);
  const plane=new T.Mesh(geo,new T.MeshLambertMaterial({map:floorTexture(gym,k.obstacles)}));
  plane.rotation.x=-Q;plane.receiveShadow=true;k.add(plane);
  const shafts=textureFor(canvas(768,1152,(c,w,h)=>{
    const sun=c.createLinearGradient(0,0,233,0);
    sun.addColorStop(0,'#ffe8b67b');sun.addColorStop(.7,'#fff4be4d');sun.addColorStop(1,'#f3dba400');
    c.setTransform(1,-.37,0,1,0,0);
    for(let j=0;j<7;j++)for(let i=0;i<4;i++){
      const y=29+192*j+35.3*i;
      c.fillStyle=sun;c.fillRect(0,y,217,32.7);
      c.clearRect(68,y,4,33);c.clearRect(179,y,4,33);
    }
  }));
  const light=new T.Mesh(geo,new T.MeshBasicMaterial({map:shafts,transparent:true,depthWrite:false,opacity:.79}));
  light.rotation.x=-Q;light.position.y=.005;light.renderOrder=1;k.add(light);
}
function skyline(k,floor) {
  const {box,plane,local,ball}=k,r=randomStream(991);
  const backdrop=textureFor(canvas(1536,384,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#82b4d6');grad.addColorStop(.38,'#c5e1ec');grad.addColorStop(.51,'#f8e2bd');grad.addColorStop(1,'#8fb0a9');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<125;i++){
      const x=Math.floor(r()*w),y=135+Math.round(r()*75),size=17+Math.round(r()*34);
      const fill=['#bfced0','#a9bfca','#ccd6db'][i%3];
      c.fillStyle=fill;c.fillRect(x,y,size,h-y);c.fillRect(x+size*.17,y-4,size*.32,5);
      c.fillStyle='#92a2ae80';c.fillRect(x,y,size*.19,h-y);
      for(let j=y+5;j<260;j+=5){
        c.fillStyle='#d5dcda';c.fillRect(x+1,j,size-2,1);
        for(let k=2;k<size-5;k+=5) {
          c.fillStyle=(i+j+k)%7?'#8097a480':'#f5deb8ac';c.fillRect(x+k,j+1.5,3,2.65);
        }
      }
    }
  }));
  const g=new T.PlaneGeometry(200,92),m=new T.MeshBasicMaterial({map:backdrop});
  for(const s of sides){
    const far=new T.Mesh(g,m);far.position.set(s*39,4,0);far.rotation.y=-s*Q;k.add(far);
    local(s*27,-(floor-4)*2.9,-4,-s*Q,()=>{
      for(let j=-1;j<=1;j++){
        const x=22.6*j,y=-.25+r()*2.1;
        box(x,y-8,-.35,21,23,1,'#dddfd6');box(x,y+3.6,.3,21.3,.23,.7,'#6094aa');
        box(x+4,y+4.6,-.35,5,2,1,'#dfe3d6');
        box(x+4,y+5.636,-.35,5.16,.129,1.24,'#5e8c9c');
        for(let u=0;u<3;u++){
          box(x-2-u*1.76,y+4.07,-.118,1.47,.89,.73,'#c7ccc1');
          box(x-2-u*1.76,y+4.26,.258,1.33,.176,.059,'#65848e');
        }
        for(let f=0;f<4;f++) {
          const y1=y-3.1*f;
          box(x,y1+2.88,.38,21,.26,.78,'#c0cccb');
          box(x,y1+1.34,.25,20.53,1.98,.35,'#608da4');
          box(x,y1+1.84,.5,20.53,.085,.087,'#b3c6c9');
          for(let j=-4;j<=4;j++){
            box(x+2.17*j,y1+1.34,.47,.12,2.01,.12,'#d6e5e2');
            plane(x+2.17*j+1.03,y1+1.42,.451,1.83,1.66,r()>.6?'#7fa3b0':'#acc3c9');
          }
        }
      }
      for(let i=0;i<35;i++){
        const x=r()*50-25,y=r()*2.5-.84,z=6+r()*2;
        ball(x,y-1.7,z,3,2.11,2.6,i%2?'#88a657':'#659264',1);
        ball(x-.21,y-.7,z,2.03,1.34,1.6,i%3?'#afbc66':'#a2b55f');
      }
    });
  }
}
function windowBay(k,x,z,s,i){
  const {box,local,beam}=k;
  local(x,0,z,-s*Q,()=>{
    box(0,.419,0,5,.839,.26,'#e4dbbd');box(0,3.676,0,5,.592,.26,paint);
    box(0,.074,.166,5,.146,.081,slate);box(0,.885,.148,4.33,.114,.46,'#e8dcc0');
    for(const sign of sides){
      box(sign*2.312,2.07,0,.376,4.14,.33,paint);
      box(sign*2.132,2.12,.149,.067,2.51,.118,slate);
    }
    for(let j=-1;j<=1;j++)box(j*1.05,2.12,.08,.063,2.519,.131,'#5f7e87');
    for(const h of [.924,1.19,2.84,3.33])box(0,h,.1,4.27,.069,.14,'#577c8a');
    for(let j=-1;j<=1;j++)box(j*.998,1.684,.181,.068,.201,.049,dark);
    box(0,3.361,.24,4.48,.128,.18,'#969a89');
    const length=.23+.099*((i+1+s)%4);
    box(0,3.31-length*.5,.211,4.252,length,.046,'#dbd7bc');
    box(0,3.294-length,.224,4.25,.042,.067,'#678f96');
    for(let j=1;j<4;j++)box(0,3.285-.042*j,.248,4.25,.009,.014,'#c1bfa8');
    beam(2.13,3.37,.267,2.13,1.69,.267,.009,'#7f877d',5);
    box(2.13,1.642,.267,.05,.12,.04,slate);
  });
}
// One emissive draw call covers all the pendant lamps and study lights.
function lightStrips(k){
  const lamps=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({color:0xfff4cc}),38);
  lamps.count=0;k.add(lamps);
  const strip=new T.Object3D();strip.rotation.x=Q;
  return (x,y,z,w,d)=>{
    strip.position.set(x,y,z);strip.scale.set(w,d,1);strip.updateMatrix();
    lamps.setMatrixAt(lamps.count++,k.getMatrix().multiply(strip.matrix));
  };
}
function ceiling(k,gym,glow){
  const {box,beam}=k;
  box(0,4.09,0,20.37,.26,30.37,'#f9f4e4');
  for(let i=-9;i<=9;i++)box(i,3.947,0,.011,.022,30,'#c1c5b7');
  for(let j=-14;j<=14;j++)box(0,3.948,j,20,.025,.013,'#bcbfac');
  for(let i=-2;i<=2;i++)box(0,3.826,5*i,20,.24,.259,paint);
  for(const x of [-7.5,-4,0,4,7.5])for(let j=0;j<6;j++){
    const z=-12.5+5*j;
    if(x===0&&j%3===1){
      box(x,3.868,z,1.04,.224,1.04,'#eeebdc');
      for(let i=0;i<7;i++){
        const w=1.002-.12*i;
        box(x,3.757-i*.012,z,w,.026,w,i%2?'#989d93':'#e1e0d3');
      }
      continue;
    }
    const a=x===0?Q:0,h=gym?3.697:3.39;
    for(const s of sides)beam(x+.622*s*Math.sin(a),3.95,z+.622*s*Math.cos(a),x+.622*s*Math.sin(a),h,z+.622*s*Math.cos(a),.011,slate,5);
    box(x,h,z,.245,.105,1.71,gym?'#81929b':'#a9ada1',a);
    const axis=x===0;
    for(const s of sides)box(x+(axis?0:.06*s),h-.057,z+(axis?.06*s:0),.094,.036,1.59,'#fffee6',a);
    glow(x,h-.078,z,axis?1.63:.199,axis?.199:1.63);
  }
}
function foyer(k,floor) {
  const {box,local,sign}=k;
  local(0,0,14.86,Math.PI,()=>{
    for(const s of sides){
      const x=s*.61;
      box(x,1.24,.068,1.228,2.476,.147,'#476372');
      box(x,1.48,.14,1.068,1.707,.059,'#8cabb0');
      box(x,.431,.162,1.086,.156,.048,'#86a5a5');
      box(x,1.34,.194,1.061,.104,.03,'#b5ccbf');
      box(s*.151,1.17,.231,.037,.374,.088,'#f0e0b1');
      for(const y of [1.04,1.31])box(s*.151,y,.219,.044,.054,.142,'#bda57d');
    }
    box(0,2.571,.102,2.63,.107,.25,slate);
    sign(0,2.864,.169,1.133,.294,'安全出口',{bg:'#117959',fg:'#e7ffdd',border:'#ceefcf',pad:.134,res:256});
    sign(4.4,1.843,.178,3.77,1.992,floor===5?practicePlan:notice,{res:810});
    box(4.4,1.84,.077,3.929,2.14,.16,oak);
    sign(4.4,3.244,.164,2.226,.431,floor===5?'五楼  体操馆':'四楼  图书馆',{bg:'#305659',fg:'#fff2d5',pad:.166,res:318});
    sign(4.4,.515,.161,1.87,.397,floor===5?'请 换 鞋':'保持安静',{bg:null,fg:dark,tracking:.205,res:240});
  });
}
function shell(k,gym,glow){
  const {box,rect,sign}=k;
  skyline(k,gym?5:4);
  for(const s of sides){
    rect(10*s,0,.66,30.3,4.5);
    for(const [a,b] of s===1?foyerSpans(10.15):[[-10.15,10.15]]){
      const x=(a+b)/2,w=b-a;
      rect(x,s*15,w,.37,4.5);
      box(x,2,s*15,w,4,.259,paint);
      box(x,.098,s*14.824,w,.194,.099,'#686f64');
      box(x,1.05,s*14.845,w,.072,.105,'#d1b995');
    }
    for(let i=0;i<6;i++)windowBay(k,10*s,-12.5+5*i,s,i);
  }
  ceiling(k,gym,glow);foyer(k,gym?5:4);
  if(gym)return;
  box(0,1.9,-14.76,8.41,3.76,.2,'#a3754e');
  for(let i=-28;i<=28;i++)box(i*.143,1.902,-14.609,.102,3.754,.099,i%3===0?ash:oak);
  box(0,1.992,-14.532,5.9,2.31,.152,slate);
  box(0,1.992,-14.433,5.78,2.211,.066,birch);
  sign(0,1.992,-14.388,5.642,2.112,gallery,{res:1140});
  for(const s of sides){
    sign(6.975*s,2.85,-14.751,4.42,.63,s<0?'静 心 自 习':'阅 读 时 光',{bg:null,font:'STXingkai',fg:emerald,pad:.03,tracking:.25,res:412});
    box(6.977*s,2.316,-14.747,3.35,.022,.14,brass);
  }
}



function plant(k,x,z,h=.89){
  const {ball,cyl,beam,circle,rand}=k;
  circle(x,z,.223,h+.03);
  cyl(x,.035,z,.216,.219,.063,'#807b67',12);
  cyl(x,.226,z,.257,.189,.369,'#e7dbc2',14);
  cyl(x,.407,z,.276,.267,.067,'#b6c3aa',14);
  cyl(x,.447,z,.237,.233,.024,'#55493b',14);
  for(let i=0;i<19;i++){
    const a=2.4*i,v=(i+.6)/19,r=(.12+.20*(1-v))*(.64+.38*rand());
    const y=.503+v*(h-.509),u=x+r*Math.cos(a),z1=z+r*Math.sin(a);
    beam(x,.448,z,u,y,z1,.009,'#55763e',5);
    const colors=['#498356','#589757','#91b75b','#80a651'];
    ball(u,y,z1,.086,.038,.143,colors[i%4]);
    if(i%2===0)ball((u+x)*.5,(y+.49)*.5,(z1+z)*.5,.106,.059,.112,'#699842');
  }
}
function stacks(k,x,y,z,n,a=0){
  const {box,rand}=k;
  for(let j=0;j<n;j++){
    const t=.026+rand()*.012,b=a+(rand()-.5)*.24,v=cloth[(j+3*n)%cloth.length];
    box(x,y+.004,z,.176,.007,.242,v,b);
    box(x,y+t*.5,z,.166,t-.004,.231,card,b);
    box(x,y+t+.001,z,.176,.006,.242,v,b);
    if(j===n-1)k.sign(x,y+t+.0047,z,.171,.233,coverArt[(j+3*n)%6],{rx:-Q,ry:b,res:170});
    y+=t+.006;
  }
}
function journal(k,x,y,z,i=0,mini=false){
  const {box,sign}=k;
  const f=mini?.72:1;
  box(x,y+.011,z,.28*f,.023,.187*f,covers[i][2]);
  box(x,y+.213*f,z-.032*f,.249*f,.331*f,.037*f,covers[i][2],0,-.205);
  sign(x,y+.217*f,z-.011*f,.236*f,.314*f,coverArt[i],{rx:-.205,res:225});
  box(x,y+.03*f,z+.042*f,.276*f,.032,.031,oak);
}
function shelf(k,x,z,n,type,rot=0,bays=5,low=false,wall=false){
  const {box,local,rect,rand,sign}=k, ht=low?3:6;
  const w=bays*.96,depth=wall?.314:.608,h=.157+ht*.311;
  local(x,0,z,rot,()=>{
    rect(0,0,w+.134,depth+.095,h);
    box(0,.06,0,w,.119,depth-.028,'#6e4b31');
    box(0,h*.52,wall?-.14:0,w,h-.19,.043,'#594237');
    box(0,h+.025,0,w+.105,.082,depth+.061,ash);
    box(0,h-.034,0,w+.08,.054,depth+.05,'#935f40');
    for(let i=0;i<=ht;i++){
      const cy=.149+i*.311;
      box(0,cy,0,w+.043,.031,depth,ash);
      for(const s of wall?[1]:sides)box(0,cy,s*(depth*.5-.006),w+.044,.027,.022,'#c19a67');
    }
    for(let i=0;i<=bays;i++){
      const u=(i-bays*.5)*.96;
      box(u,h*.5,0,.053,h-.03,depth+.019,i===0||i===bays?oak:'#b27b52');
      for(const s of wall?[1]:sides)box(u,h*.51,s*(depth*.5+.016),.019,h-.078,.033,birch);
    }
    for(let i=0;i<bays;i++){
      const x=.96*(i-(bays-1)/2);
      for(const s of wall?[1]:sides){
        local(x,0,0,s===-1?Math.PI:0,()=>{
          for(let j=0;j<ht;j++){
            const bottom=.166+j*.311,idx=(i+j+n+(s===1?0:1))%3;
            const z=depth*.5-.03-rand()*.024;
            const gap=(n+i*5+j*7+s)%7===0&&j===ht-1,missing=j<ht-1&&rand()<.13;
            if(gap){
              journal(k,-.127,bottom,z-.092,(n+i)%6,true);
              stacks(k,.229,bottom,z-.087,4);
              continue;
            }
            const l=missing?.626:.891;
            booksOnShelf(k,missing?-.137:0,bottom,z,l,type,idx,(j+i)%3===0);
            if(missing){
              const col=cloth[(n+j)%8];
              box(.224,bottom+.122,z-.093,.046,.244,.194,col,0,0,-.27);
              box(.281,bottom+.12,z-.088,.043,.254,.188,birch,0,0,-.23);
              box(.386,bottom+.055,z-.093,.012,.125,.141,slate);
            }
          }
        });
      }
    }
    for(const s of sides){
      local(s*(w/2+.045),0,0,s*Q,()=>{
        if(wall)return;
        box(0,h*.5,0,depth+.071,h,.072,oak);
        box(0,h*.5,.044,depth-.052,h-.14,.022,'#d6a475');
        if(low)return;
        box(0,h-.366,.061,.438,.54,.043,emerald);
        sign(0,h-.266,.089,.375,.209,subjects[type][0],{bg:null,fg:card,pad:.061,res:170});
        sign(0,h-.484,.089,.41,.147,subjects[type][1],{bg:null,fg:card,pad:.05,res:194});
        box(0,h-.679,.083,.392,.014,.03,'#f2cc82');
        box(0,.261,.061,.421,.189,.023,brass);
        sign(0,.261,.077,.358,.141,'书架 '+String(n).padStart(2,'0'),{bg:null,fg:'#fff1cb',pad:.07,res:120});
      });
    }
  });
}
function studentSeat(k,x,z,a,muted=false){
  const {box,plane,local}=k;
  local(x,0,z,a,()=>{
    const col=muted?'#699c98':'#b68154';
    box(0,.445,0,.421,.066,.418,col);
    box(0,.82,.221,.433,.259,.05,col,0,.07);
    box(0,.946,.232,.439,.034,.057,muted?emerald:oak,0,.07);
    for(const s of sides){
      const w=.166*s;
      box(w,.227,-.157,.033,.459,.034,slate,0,.108);
      box(w,.403,.178,.032,.786,.033,slate,0,.059);
      box(w,.405,-.008,.041,.04,.377,slate);
      for(const t of sides)box(w,.024,.179*t,.04,.048,.042,dark);
      for(const h of [.766,.882])plane(w,h,.248+(h-.82)*.07,.015,.015,slate,0,.07);
    }
    box(0,.866,.228,.117,.026,.057,muted?'#4c7c77':'#95623d',0,.07);
  });
}
function openNotes(k,x,z,a=0,id=0){
  const {sign,local,box}=k;
  local(x,.79,z,a,()=>{
    box(0,.01,0,.435,.022,.293,id===0?marine:brass);
    for(const s of sides){
      box(s*.106,.034,0,.211,.026,.281,card,0,0,.037*s);
      sign(s*.106,.052,0,.205,.274,leaflets[(id+(s===1?1:0))%3],{rx:-Q,res:330});
    }
    box(.253,.016,0,.014,.016,.157,dark,.1);
    box(.259,.019,.058,.019,.016,.056,'#59998c',.1);
    box(-.193,.052,-.15,.035,.008,.083,'#d87d46');
  });
}
function waterBottle(k,x,z,col){
  const {cyl,box}=k;
  cyl(x,.89,z,.039,.042,.199,col,8);
  cyl(x,.992,z,.041,.044,.025,'#e3dfc8',8);
  cyl(x,1.023,z,.037,.04,.042,slate,8);
  box(x+.044,.986,z,.011,.082,.034,slate);
}
function table(k,x,z,glow,idx=0,long=false){
  const {box,rect,local,rand}=k;
  const width=long?3.52:2.83,count=long?4:3,depth=1.107,study=!!glow;
  local(x,0,z,0,()=>{
    rect(0,0,width+.055,depth+.027,.804);
    box(0,.744,0,width,.086,depth,oak);
    box(0,.779,0,width+.008,.019,depth+.009,birch);
    k.sign(0,.7897,0,width-.024,depth-.009,grainArt,{rx:-Q,res:590});
    box(0,.665,0,width-.173,.095,depth-.147,'#996541');
    for(const s of sides){
      box(0,.116,.314*s,width-.32,.056,.049,'#557574');
      for(const t of sides)box(t*(width*.5-.124),.344,.413*s,.062,.678,.062,slate);
    }
    if(study){
      box(0,.939,0,width-.047,.304,.037,'#95b5ab');
      box(0,1.104,0,width-.039,.044,.05,emerald);
      for(const side of sides){
        box(side*(width/2-.21),1.126,0,.033,.682,.034,slate);
        box(side*(width/2-.21),.82,0,.143,.072,.073,slate);
      }
      box(0,1.453,0,width-.227,.091,.186,'#2e766f');
      box(0,1.405,0,width-.253,.036,.157,'#fff3b2');
      glow(0,1.386,0,width-.253,.157);
      for(const s of sides)for(let i=-1;i<=1;i+=2){
        const xx=i*width*.18;
        box(xx,.866,s*.038,.24,.087,.052,slate);
        k.sign(xx,.866,s*.066,.226,.08,outlet,{ry:s<0?Math.PI:0,res:154});
      }
      for(let j=1;j<count;j++)box((j/count-.5)*width,.904,0,.023,.234,depth-.037,'#b3bda6');
    }
    for(let i=0;i<count;i++)for(const s of sides) {
      const xx=(i-(count-1)/2)*width/count,zz=s*(.73+rand()*.111);
      const occupied=((i+1)*3+idx+(s===1?5:4))%7;
      const a=(rand()-.5)*.33+(s<0?Math.PI:0);
      studentSeat(k,xx,zz,a,study);
      rect(xx,zz,.484,.495,.96);
      if(occupied<=2){
        openNotes(k,xx,s*.31,a,occupied);
        if(occupied===0)waterBottle(k,xx-.308,.21*s,cloth[idx%7]);
      }else if(occupied===3)stacks(k,xx,.79,.27*s,2+idx%3,a);
      else if(occupied===4&&idx%2===1)waterBottle(k,xx+.284,.16*s,'#e4c980');
    }
  });
}
function caseDisplay(k,x,z,a,short=false){
  const {box,rect,sign,local}=k;
  local(x,0,z,a,()=>{
    const width=short?1.82:2.51;
    box(0,.13,0,width,.25,.548,oak);box(0,.042,0,width-.123,.084,.488,'#78533e');
    box(0,.821,-.128,width,1.389,.215,ash);
    for(const s of sides)box((width*.5-.025)*s,.805,.004,.063,1.433,.544,oak);
    for(let i=0;i<3;i++){
      const h=i*.413+.254;
      box(0,h,0,width-.051,.032,.46,ash);
      for(let j=0;j<6;j++)journal(k,(j-2.5)*(width-.09)/6,h+.021,.123,(i+j)%6);
      box(0,h+.042,.239,width-.044,.052,.019,brass);
    }
    box(0,1.633,-.058,width,.264,.154,emerald);
    sign(0,1.638,.028,width-.426,.186,short?'郡园新刊':'本月荐读',{bg:null,fg:card,pad:.092,tracking:.232,res:257});
    rect(0,0,width+.042,.625,1.77);
  });
}


function checkout(k) {
  const {box,rect,sign,local}=k;
  local(5.046,0,7.38,0,()=>{
    const w=5.46;
    rect(0,0,w,.961,1.165);
    box(0,.514,0,w-.098,1.034,.809,oak);
    box(0,.116,0,w,.16,.828,'#865f42');
    box(0,1.052,0,w+.091,.087,.971,'#f5e5bc');
    for(let i=-28;i<=28;i++)box(i*.093,.621,.403,.066,.784,.064,i%4===0?'#ce9162':ash);
    box(0,.644,.474,2.85,.522,.078,emerald);
    sign(0,.636,.521,2.283,.329,'借 还 服 务 台',{fg:card,bg:null,tracking:.114,pad:.02,res:396});
    box(-2.328,.534,-1.521,.712,1.01,2.49,oak);
    box(-2.328,1.052,-1.521,.826,.087,2.49,'#f5e5bc');rect(-2.328,-1.521,.826,2.49,1.08);
    box(0,1.507,-3.19,w,3.009,.215,'#764e39');
    rect(0,-3.19,w,.215,3.09);
    box(0,1.682,-3.326,4.984,2.092,.115,birch);
    sign(0,1.682,-3.391,4.816,1.977,findingAid,{ry:Math.PI,res:1130});
    box(0,.556,-3.349,5.207,.079,.31,ash);
    for(let i=-22;i<=22;i++)box(i*.119,1.51,-3.061,.087,2.983,.079,i%3===0?oak:ash);
    box(.09,2.141,-2.972,4.63,.942,.168,'#235857');
    sign(.09,2.152,-2.879,4.457,.71,'长郡中学图书馆',{fg:'#fff5d3',bg:null,pad:.046,tracking:.184,font:'STXingkai',res:790});
    sign(.03,1.369,-2.95,3.558,.224,'长 沙  ·  天 心  ·  学 院 街',{fg:ink,bg:null,pad:.011,res:385});
    for(let i=0;i<2;i++){
      const u=i?-1.47:1.33;
      box(u,1.119,-.094,.313,.046,.187,dark);
      box(u,1.265,-.144,.069,.287,.065,slate);
      box(u,1.452,-.111,.593,.389,.063,dark,0,-.084);
      sign(u,1.455,-.073,.548,.332,readerArt,{rx:-.084,res:382});
      box(u,1.109,.24,.431,.028,.161,dark);
      sign(u,1.124,.24,.422,.146,keys,{rx:-Q,res:445});
      box(u+.326,1.097,.208,.175,.003,.191,'#698482');
      k.beam(u+.325,1.116,.189,u+.325,1.116,.251,.031,slate,10);
      k.beam(u+.321,1.144,.198,u+.329,1.144,.198,.008,dark,7);
      for(const d of sides)box(u+.325+.014*d,1.138,.196,.023,.009,.045,'#6c8787',0,-.143);
      k.beam(u+.325,1.105,.169,u+.274,1.101,.045,.003,slate,4);
      k.beam(u+.274,1.101,.045,u+.13,1.106,-.099,.003,slate,4);
      studentSeat(k,u,-2.207,Math.PI-.27*i,true);
      rect(u,-2.207,.525,.579,.968);
    }
    stacks(k,-.658,1.098,.212,3,.19);
    journal(k,2.103,1.098,.11,0);
    box(.129,1.246,.165,.642,.319,.085,brass,0,-.183);
    sign(.129,1.256,.216,.619,.291,'请出示借阅证',{fg:ink,bg:paint,pad:.104,rx:-.183,res:241});
    // Book return on the public side of the counter.
    local(-.039,0,1.18,0,()=>{
      box(1.96,.447,0,.922,.856,.56,'#427775');
      box(1.96,.919,0,.941,.11,.602,'#c19a60');
      box(1.96,.712,.293,.694,.102,.032,dark);
      sign(1.96,.442,.297,.634,.248,'还书箱',{fg:paint,bg:null,tracking:.23,res:192});
      rect(1.96,0,.964,.634,.983);
    });
  });
}
function readingBar(k) {
  const {local,box,rect}=k;
  local(9.14,0,-4.48,-Q,()=>{
    const width=6.64;
    box(0,.744,0,width,.083,.713,oak);
    box(0,.781,0,width+.044,.022,.729,birch);
    rect(0,0,width,.803,.809);
    for(let i=-3;i<=3;i++){
      const x=i*.94;
      if(i%2===0)box(x,.355,0,.076,.701,.554,slate);
      box(x+.452,.993,0,.038,.39,.709,'#94afa9');
      studentSeat(k,x,.567,.067*i,true);
      rect(x,.567,.46,.518,.981);
      if(i%2===0)openNotes(k,x,.016,.139,1);
      else if(i===1)stacks(k,x,.789,0,3,-.15);
    }
  });
}
function lounge(k){
  const {local,box,rect,sign}=k;
  local(8.71,0,6.81,-Q,()=>{
    box(0,.22,-.311,3.807,.345,.863,'#5c8277');
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.883;
      box(x,.417,-.298,.866,.174,.781,'#88a697');
      box(x,.725,-.689,.861,.588,.203,'#709487',0,-.093);
    }
    for(const t of sides)box(t*1.85,.441,-.31,.225,.484,.843,'#527d74');
    rect(0,-.348,3.981,1.035,1.034);
    box(0,.461,1.019,1.893,.078,.681,birch);
    sign(0,.5007,1.019,1.878,.665,grainArt,{rx:-Q,res:500});
    for(const t of sides)box(t*.742,.208,1.019,.084,.417,.589,slate);
    stacks(k,-.415,.5,1.006,2,.14);
    stacks(k,.199,.5,1.052,1,-.4);
    rect(0,1.019,1.961,.746,.523);
  });
}
function directory(k,gym) {
  const {box,sign,beam,rect}=k;
  // The directory is narrow enough to leave a continuous 3 m centre aisle.
  if(!gym)for(const s of sides) {
    const x=s*2.28,z=8.79;
    for(const t of sides)beam(x+.862*t,3.914,z,x+.862*t,3.036,z,.012,'#565e5b',6);
    box(x,2.819,z,2.124,.442,.118,'#245d62');
    const words=s===1?'借还服务   →':'↑   借阅自习';
    sign(x,2.833,z+.067,1.97,.354,words,{bg:null,fg:card,pad:.057,res:322});
    sign(x,2.833,z-.067,1.961,.341,s===1?'←   电梯':'出口   ↑',{bg:null,fg:card,pad:.049,ry:Math.PI,res:259});
    box(x,2.594,z,2.149,.032,.142,'#e2b560');
  }
  sign(0,3.432,14.805,.637,.637,clockArt,{bg:null,ry:Math.PI,res:280});
  for(const s of sides){
    const x=s*8.746,z=13.86;
    box(x,1.101,z,1.69,2.2,1.003,'#9b7550');
    rect(x,z,1.75,1.11,2.27);
    for(let j=0;j<4;j++)for(let t=0;t<5;t++){
      const a=x+.404*(j-1.5),y=.274+t*.413;
      box(a,y,z-.523,.391,.402,.053,(j+t)%2?'#dcb680':'#e2c08f');
      box(a-.117,y-.027,z-.558,.038,.088,.046,ink);
      sign(a+.033,y+.093,z-.556,.147,.074,String(1+j+t*4+(s+1)*10).padStart(2,'0'),{ry:Math.PI,bg:paint,fg:ink,pad:.12,res:53});
    }
    sign(x,2.41,z-.499,1.23,.259,'存 包 柜',{fg:card,bg:emerald,ry:Math.PI,pad:.084,res:197});
  }
}
function lendingHall(k,glow){
  checkout(k);
  let n=0;
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    shelf(k,-2.38-2.442*i,j?-4.45:3.933,++n,i+3*j,Q,6);
  }
  for(const s of sides) {
    shelf(k,s*6.732,-14.473,++n,s===1?4:2,0,5,false,true);
    table(k,s*6.349,-10.695,glow,n,true);
  }
  for(let i=0;i<2;i++){
    shelf(k,2.58+2.71*i,-4.54,++n,4+i,Q,6);
    table(k,3.32+3.73*i,1.365,glow,2+i);
  }
  caseDisplay(k,-4.81,9.713,.083);
  readingBar(k);
  for(const [x,z] of [[-7.03,10.034],[-2.44,9.801],[8.54,7.94],[8.57,-12.8],[-8.913,-12.83],[-2.29,-13.86],[2.29,-13.86]])plant(k,x,z,1.146);
  return {
    npcs:[[-3.534,3.035,1.57],[-5.95,-3.81,-1.57],[5.035,6.08,Math.PI],[3.925,-5.14,1.57],[7.741,-12.65,Math.PI]],
    spots:[
      {x:4.948,z:8.758,label:'查询馆藏',text:'《湘行散记》刚刚归还。顺着天花板下的指示牌，去中国文学书架找找。'},
      {x:-4.811,z:10.898,label:'翻看文学社刊物',text:'《澄池》扉页上夹着一片银杏叶。摊开它，末页画着校门外那条长坡。'},
      {x:-1.372,z:4.285,label:'找一本书',text:'在两排厚书中间找到了《湘行散记》。上次借阅的日期，正好是去年今天。'},
      {x:-5.909,z:-8.898,label:'看自习清单',text:'错题和阅读都打了勾，最后一行的“记得还书”还空着。'}
    ]
  };
}

// Fifth-floor aerobics hall, with an open access gallery and two side bays.
const ocean='#225778',lake='#3784a8',red='#c74736',grey='#91a8b5';
const practicePlan=illustration(830,438,({rect,line,text,dot})=>{
  rect(0,0,830,438,'#f8f0da');rect(0,0,830,80,ocean);rect(0,76,830,4,red);
  text(30,40,'健美操队   /   训练安排',34,paint,kai,700);
  text(805,42,'长 郡 中 学',22,paint,sans,700,'right');
  text(37,122,'课后训练',26,ocean,sans,700);
  ['队列集合、热身','基本步伐与节奏','成套动作练习','集体拉伸、整理器材'].forEach((str,i)=>{
    const y=177+i*48;
    dot(51,y,14,i===2?red:lake);text(51,y,String(i+1),16,card,sans,700,'center');
    text(81,y,str,22,ink,kai,700);line([34,y+24,380,y+24],trim,1.3);
  });
  line([405,111,405,361],trim,2);
  text(441,122,'五人操   /   队形变化',25,ocean,sans,700);
  for(let i=0;i<2;i++){
    const x=446+i*185,y=167;
    rect(x,y,141,141,'#bed6d7');rect(x+6,y+6,129,129,'#f9f4db');
    const marks=i===0?[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]]:[[0,-1.2],[-1,0],[1,0],[-.57,1],[.57,1]];
    marks.forEach(([a,b],j)=>dot(x+70+a*39,y+70+b*39,8,j?ocean:red));
    text(x+71,341,i===0?'第一组  八拍':'第二组  八拍',19,ink,kai,700,'center');
  }
  line([37,375,793,375],trim,1);
  text(37,402,'入场请换干净的运动鞋，训练后把器材送回原处。',19,ocean,sans,600);
});
const teamArt=illustration(680,470,({c,rect,line,dot,text})=>{
  rect(0,0,680,470,'#205373');
  c.fillStyle='#346e8e';c.beginPath();c.moveTo(25,470);c.lineTo(680,48);c.lineTo(680,470);c.fill();
  for(let i=0;i<9;i++)line([30+i*64,468,466+i*64,185],i%2?'#d6984b':'#84a99d',1.35);
  text(32,58,'精 毅 体 育',56,card,script,700);
  text(37,125,'长郡中学    /    健美操队',25,'#ebd693',sans,700);
  const mascot=(x,y,a,scale,col)=>{
    c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(a);
    c.lineCap='round';c.lineJoin='round';
    dot(0,-93,18,col);
    line([0,-62,0,6],col,29);
    line([-77,-103,0,-57,68,-107],col,14);
    line([0,1,-66,-9,-124,21],col,20);
    line([0,1,44,30,114,22],col,19);
    c.restore();
  };
  mascot(156,308,-.21,.87,'#7eb9bf');mascot(514,243,.23,.89,'#fac06e');
  mascot(335,319,-.05,1.26,'#fff3dc');
  rect(21,418,638,2,'#87bbc0');text(34,442,'朴    实    沉    毅',19,'#f9d798',kai,700);
});
const gymNotice=illustration(660,468,({rect,line,text,dot})=>{
  rect(0,0,660,468,'#f7edcf');rect(0,0,660,82,ocean);
  text(31,41,'进 馆 须 知',33,card,sans,700);
  text(628,42,'体 操 房',26,card,kai,700,'right');
  ['请换上室内运动鞋','随身物品放入存包柜','训练前做好热身','训练结束后，收齐垫子和踏板'].forEach((s,i)=>{
    const y=144+i*77;
    dot(54,y,18,i===0?red:lake);
    text(54,y,''+(i+1),21,card,sans,700,'center');
    text(96,y,s,27,ink,kai,700);line([94,y+29,626,y+29],trim,1);
  });
});
function partition(k){
  const {rect,box,beam,sign,local}=k;
  // The central door and both side entries open into the same training room.
  const z=9.42;
  for(const [x,w] of [[-8.66,2.57],[-3.466,3.933],[3.466,3.933],[8.66,2.57]]){
    box(x,1.96,z,w,3.92,.202,paint);rect(x,z,w,.232,4);
    for(const s of sides){
      box(x,.471,z+s*.114,w,.936,.047,'#92b9c1');
      box(x,.952,z+s*.114,w,.056,.061,ocean);
      box(x,.07,z+s*.143,w,.127,.059,'#385567');
    }
  }
  for(const [x,w,label] of [[-6.4,1.945,'器 材 间'],[0,3,'体 操 房'],[6.4,1.945,'准 备 区']]){
    const main=x===0;
    box(x,3.337,z,w,1.272,.201,paint);
    box(x,2.71,z,w+.146,.104,.283,ocean);
    box(x,3.12,z+.137,w-.08,.506,.079,main?ocean:'#447d93');
    sign(x,3.13,z+.181,w-.202,.389,label,{bg:null,fg:'#fff4d7',tracking:.11,pad:.074,res:317});
    sign(x,2.949,z-.14,main?1.84:1.44,.332,main?'↑  出口  /  电梯':'↑  走廊',{bg:'#26736e',fg:paint,ry:Math.PI,res:230,pad:.103});
    box(x,.009,z,w,.016,.39,'#948f7c');
    for(const s of sides) {
      const post=x+w*.5*s;
      box(post,1.336,z,.109,2.678,.291,ocean);
      box(post-.041*s,1.336,z,.052,2.678,.208,'#a7babb');
      const depth=main?1.368:.874,hinge=post-.045*s;
      const doorZ=z-.171-depth*.5;
      box(hinge,1.301,doorZ,.091,2.596,depth,'#417696');
      box(hinge,1.693,doorZ,.102,1.413,depth-.21,'#7babb8');
      box(hinge,.396,doorZ,.113,.349,depth-.19,'#78a6b3');
      box(hinge,1.556,doorZ,.123,.065,depth-.12,ocean);
      const handleZ=doorZ-depth/2+.168;
      for(const yy of [1.025,1.352])box(hinge-.103*s,yy,handleZ,.124,.037,.042,brass);
      beam(hinge-.154*s,1.02,handleZ,hinge-.154*s,1.35,handleZ,.019,'#d5ba76',8);
      rect(hinge,doorZ,.249,depth+.087,2.64);
    }
  }
  for(const s of sides){
    const x=s*4.12;
    local(x,0,6.964,s*Q,()=>{
      box(0,1.98,0,4.91,3.96,.183,paint);rect(0,0,4.91,.22,4);
      for(const a of sides){
        box(0,.476,.105*a,4.904,.95,.046,'#a3c5cb');
        box(0,.985,.105*a,4.903,.05,.079,ocean);
        box(0,.051,.105*a,4.91,.102,.087,'#476d84');
      }
      box(2.433*s,1.74,0,.136,3.43,.241,ocean);
    });
    box(s*8.487,1.955,4.57,2.645,3.91,.216,paint);
    box(s*8.487,.539,4.432,2.622,1.08,.113,lake);
    rect(s*8.487,4.57,2.68,.344,4);
    box(s*7.164,1.974,4.576,.109,3.95,.254,ocean);
    box(s*5.677,3.476,4.575,3.037,.967,.201,paint);
    sign(s*5.677,3.404,4.455,2.1,.322,s>0?'准备区  ↑':'器材间  ↑',{bg:ocean,fg:card,ry:Math.PI,pad:.108,res:268});
    box(s*3.46,1.91,9.56,2.61,1.825,.127,ocean);
    sign(s*3.46,1.91,9.63,2.51,1.735,s<0?teamArt:gymNotice,{res:625});
    sign(s*8.5,2.052,4.448,2.133,.609,s>0?'热 身 区':'器 材 归 位',{bg:null,fg:ocean,ry:Math.PI,tracking:.09,font:'STXingkai',res:304});
  }
}
function exerciseMirror(k){
  const {box,sign,rect,beam,local}=k;
  const width=13.86;
  box(0,1.914,-14.684,19.76,3.82,.244,'#e8edde');
  box(0,1.47,-14.539,width+.174,2.574,.139,dark);
  // A single reflective plane avoids recursive passes between the mirror panels.
  const geo=new T.PlaneGeometry(width,2.387);
  const mirror=new Reflector(geo,{textureWidth:1152,textureHeight:648,clipBias:.002,color:0xb1b9b4,multisample:2});
  // The lift mirror at the far end of the hall can also face this plane.
  const reflect=mirror.onBeforeRender;
  mirror.camera.userData.isReflectorCamera=true;
  mirror.onBeforeRender=function(renderer,scene,camera,...rest){
    if(!camera.userData.isReflectorCamera)reflect.call(this,renderer,scene,camera,...rest);
  };
  mirror.position.set(0,1.527,-14.462);
  const target=mirror.getRenderTarget();
  target.texture.type=T.UnsignedByteType;
  geo.addEventListener('dispose',()=>target.dispose());
  k.add(mirror);
  for(let i=-5;i<=5;i++) {
    box(i*width/10,1.537,-14.444,.019,2.42,.018,'#a7a5a0');
    for(const h of [.49,2.59])box(i*width/10,h,-14.426,.061,.046,.019,slate);
  }
  for(const h of [.312,2.776])box(0,h,-14.427,width+.195,.09,.121,'#748c97');
  box(0,.152,-14.48,width+.3,.304,.28,ocean);
  box(0,3.299,-14.506,width+.22,.754,.164,ocean);
  sign(0,3.31,-14.414,9.356,.586,'长 郡 中 学 健 美 操 队',{fg:'#fff5d5',bg:null,tracking:.131,font:'STXingkai',res:1048,pad:.067});
  for(const s of sides){
    for(let i=0;i<3;i++)box(s*(5.636+.26*i),3.295,-14.407,.138,.547,.034,i===0?red:'#e8c582',0,0,-s*.49);
    // Wall bars at the two ends of the mirror.
    local(s*8.413,0,-14.188,0,()=>{
      for(const a of sides){
        box(a*1.113,1.489,0,.089,2.915,.148,oak);
        for(const h of [.209,1.41,2.74])box(a*1.113,h,-.194,.098,.084,.385,slate);
      }
      for(let j=0;j<14;j++)beam(-1.1,.23+j*.189,0,1.1,.23+j*.189,0,.021,birch,10);
      for(let j=-1;j<=1;j++)box(.593*j,1.374,0,.065,2.71,.091,ash);
      rect(0,0,2.367,.386,3.04);
    });
  }
  beam(-6.754,1.097,-14.057,6.754,1.097,-14.057,.035,birch,12);
  for(let i=-4;i<=4;i++){
    beam(i*1.653,1.041,-14.057,i*1.653,.922,-14.43,.024,slate,8);
    box(i*1.653,1.061,-14.055,.108,.027,.085,'#7f918b');
  }
  rect(0,-14.288,width+.199,.643,2.9);
}

function matStack(k,x,z,ry=0,count=5){
  const {box,local,rect,beam}=k;
  local(x,0,z,ry,()=>{
    for(let i=0;i<count;i++){
      const y=.072+.146*i,u=.027*Math.sin(i*1.7),v=.024*Math.cos(i*1.5);
      const col=['#3886ad','#e9b148','#408ca8','#3c7192','#ca6347'][i%5];
      box(u,y,v,1.848,.142,1.025,col);
      for(const s of sides){
        box(u,y+.052,v+s*.513,1.806,.009,.009,'#edebd7');
        box(u+s*.926,y+.052,v,.009,.008,1.023,'#d1dad7');
        for(const a of sides)box(u+s*.512,y,v+a*.514,.055,.141,.007,'#225067');
        beam(u-.17,y+.012,v+s*.519,u+.17,y+.012,v+s*.519,.016,'#22455c',5);
      }
    }
    rect(0,0,1.932,1.123,.147*count);
  });
}
function storage(k){
  const {box,cyl,rect,beam,local,sign}=k;
  matStack(k,-8.719,6.392,Q,6);
  matStack(k,-8.666,8.307,Q,4);
  // Exercise balls sit in a tubular rack, behind an open front with two rails.
  local(-5.001,0,6.664,-Q,()=>{
    const ridges=textureFor(canvas(256,256,(c,w,h)=>{
      c.fillStyle='#fafafa';c.fillRect(0,0,w,h);
      for(let i=5;i<h-4;i+=5){
        c.fillStyle='#c7c7c7';c.fillRect(0,i,w,1);
        c.fillStyle='#fff';c.fillRect(0,i+1,w,1);
      }
    }));
    const exerciseBalls=new T.InstancedMesh(new T.SphereGeometry(.381,36,20),new T.MeshLambertMaterial({map:ridges}),6);
    exerciseBalls.count=0;exerciseBalls.castShadow=true;exerciseBalls.receiveShadow=true;k.add(exerciseBalls);
    for(const s of sides)for(const a of sides){
      beam(s*1.32,.061,a*.395,s*1.32,1.889,a*.395,.026,slate,9);
      cyl(s*1.32,.057,a*.395,.058,.062,.102,dark,9);
    }
    for(const y of [.167,1.036]){
      for(const s of sides){
        beam(-1.323,y,.195*s,1.323,y,.195*s,.027,slate,8);
        beam(-1.323,y+.24,.395*s,1.323,y+.24,.395*s,.02,grey,8);
        beam(s*1.32,y,-.395,s*1.32,y,.395,.023,grey,8);
      }
      for(let i=-1;i<=1;i++){
        const index=exerciseBalls.count++,tint=[lake,'#cb6859','#e2c45f','#7aaa88'][i+(y<1?1:2)];
        const matrix=new T.Matrix4().makeRotationZ(.492*Math.sin(i*4+y)).setPosition(i*.828,y+.357,0);
        exerciseBalls.setMatrixAt(index,matrix);exerciseBalls.setColorAt(index,new T.Color(tint));
      }
    }
    box(0,1.969,0,2.717,.195,.867,ocean);
    sign(0,1.971,.438,1.697,.159,'健 身 球   /   归 位 区',{bg:null,fg:paint,pad:.066,res:218});
    rect(0,0,2.79,.871,2.101);
  });
  for(const x of [-8.978,-7.841]){
    beam(x,2.527,4.655,x,2.527,4.957,.032,slate,9);
    for(let j=0;j<4;j++){
      const r=.428+.008*j,y=2.55-r,z=4.741+j*.049;
      const hoop=new T.Mesh(new T.TorusGeometry(r,.0165,6,46),new T.MeshLambertMaterial({color:[ocean,red,'#db9a33',lake][j]}));
      hoop.position.set(x,y,z);hoop.castShadow=true;k.add(hoop);
    }
  }
  // A slotted bin carries rolled practice mats.
  local(-8.697,0,3.601,Q,()=>{
    box(0,.057,0,1.602,.115,.821,slate);
    for(const s of sides){
      box(s*.77,.36,0,.053,.65,.83,grey);
      for(let i=-5;i<=5;i++)box(i*.132,.36,.396*s,.042,.642,.041,grey);
      box(0,.687,s*.395,1.604,.062,.059,slate);
    }
    for(let i=-2;i<=2;i++)for(const s of sides){
      const y=.96+(s>0?0:.15),z=.177*s,col=[lake,'#daa043','#d77a63','#7bb19a','#2e6986'][i+2];
      cyl(i*.285,.11+y*.5,z,.135,.139,y,col,16);
      cyl(i*.285,.118+y,z,.072,.072,.011,ink,16);
      cyl(i*.285,.668,z,.143,.142,.072,dark,16);
    }
    rect(0,0,1.627,.902,1.27);
  });
}
function stepAndBarres(k){
  const {box,beam,local,rect}=k;
  for(const s of sides){
    local(9.515*s,0,-5.074,-s*Q,()=>{
      for(let j=-8;j<=8;j++){
        box(j*.972,.404,0,.953,.797,.197,j%2===0?'#437b98':'#5688a1');
        box(j*.972,.82,0,.957,.059,.195,'#91b0bb');
      }
      for(let j=-4;j<=4;j++){
        const x=j*1.91;
        box(x,.535,.329,.044,1.05,.046,slate);
        box(x,.042,.312,.113,.075,.406,slate);
      }
      beam(-7.75,1.061,.33,7.75,1.061,.33,.036,birch,10);
      rect(0,.13,16.57,.633,1.12);
    });
    for(let i=0;i<4;i++)local(9.564*s,0,-10+5*i,-s*Q,()=>{
      for(let j=-3;j<=3;j++){
        const u=j*.084;
        box(u,2.237,.03+.042*(j%2),.117,2.358,.116,j%2===0?'#688ca4':'#749eb6');
        box(u,1.309,.03+.042*(j%2),.12,.084,.12,'#4c7289');
      }
    });
  }
  // Modular step platforms are stacked clear of the practice square.
  for(let j=0;j<3;j++){
    const x=7.947,z=-3.785+j*1.427;
    for(let i=0;i<4+j;i++){
      const y=.131*i+.093;
      box(x,y,z,.489,.084,1.173,(i+j)%2?'#367898':'#76989f');
      box(x,y+.042,z,.442,.022,1.1,dark);
      for(const a of sides){
        box(x,y-.053,z+a*.39,.413,.078,.237,i%2?'#dd8664':'#f0b554');
        for(let q=-2;q<=2;q++)box(x,y+.056,z+a*.248+q*.043,.418,.009,.011,slate);
      }
    }
    rect(x,z,.59,1.235,.15*(4+j));
  }
}
const loudspeaker=illustration(400,610,({c,rect,dot})=>{
  rect(0,0,400,610,'#1b2933');
  for(const [y,r] of [[151,92],[395,168]]){
    dot(200,y,r,'#4f646d');dot(200,y,r*.963,'#142028');dot(200,y,r*.847,'#354955');
    dot(200,y,r*.687,'#293b42');dot(200,y,r*.359,'#1b2d37');dot(200,y,r*.227,'#344650');
  }
  for(let j=0;j<67;j++)for(let i=0;i<45;i++)dot(i*9+j%2*4.5,j*9,2.1,'#152229a3');
  rect(165,564,70,16,'#b8beb2');rect(177,569,46,5,'#384849');
});
const soundDeck=illustration(740,337,({rect,line,text,dot})=>{
  rect(0,0,740,337,'#1d3140');rect(18,24,703,56,'#38596b');
  text(45,53,'健美操队    /    成套练习',27,card,sans,700);
  text(694,53,'第  03  轨',20,'#83d2de',sans,700,'right');
  text(40,133,'01  :  24',51,'#f8c573',sans,700);
  text(687,134,'八拍循环',30,'#6ccbc6',sans,600,'right');
  for(let j=0;j<97;j++){
    const h=12+58*Math.abs(Math.sin(j*.13)*Math.cos(j*1.39));
    rect(34+6.92*j,228-h*.5,4.3,h,j>46?'#5f8798':'#83dbbb');
  }
  line([35,295,699,295],grey,3);line([38,295,363,295],'#f2b45d',5);dot(363,295,9,card);
});
function soundStation(k){
  const {box,beam,rect,sign,local,cyl,circle}=k;
  for(const s of sides) {
    const x=s*7.61,z=-11.617;
    local(x,0,z,-s*.391,()=>{
      beam(0,.054,0,0,1.328,0,.034,slate,10);
      for(let j=0;j<3;j++){
        const a=TAU*j/3;
        beam(0,.537,0,.451*Math.cos(a),.042,.451*Math.sin(a),.026,dark,8);
      }
      cyl(0,.871,0,.059,.06,.119,dark,10);
      box(0,1.742,0,.481,.742,.44,dark);
      sign(0,1.744,.225,.453,.704,loudspeaker,{res:406});
      box(0,2.138,0,.205,.064,.099,slate);
    });
    circle(x,z,.449,2.188);
  }
  local(7.982,0,-7.637,-Q,()=>{
    rect(0,0,2.385,.866,1.44);
    box(0,.767,0,2.381,.083,.868,birch);
    box(0,.626,-.186,2.195,.202,.381,ash);
    for(const s of sides)box(1.007*s,.371,0,.119,.743,.651,slate);
    box(-.239,.821,-.015,.863,.045,.607,dark);
    box(-.239,1.085,-.275,.864,.533,.042,dark,0,-.154);
    sign(-.239,1.094,-.249,.795,.46,soundDeck,{rx:-.154,res:593});
    sign(-.239,.846,.064,.743,.268,keys,{rx:-Q,res:391});
    box(.764,.868,-.076,.571,.136,.549,'#40596b');
    for(let i=-3;i<=3;i++){
      const x=.764+i*.072;
      box(x,.941,-.016,.013,.015,.227,dark);
      box(x,.959,-.117+.071*((i+5)%3),.056,.031,.03,i%3===0?red:card);
      cyl(x,.965,-.258,.019,.018,.062,i%2?lake:grey,8);
    }
    box(-.932,.836,.073,.186,.064,.291,'#264d66',.158);
    sign(-.932,.871,.073,.162,.259,'训练记录',{bg:paint,fg:ocean,rx:-Q,ry:.158,vertical:true,res:132,pad:.14});
    box(.764,.901,.144,.574,.089,.159,'#40596b');
    const levels=new T.InstancedMesh(new T.PlaneGeometry(.026,.073),new T.MeshBasicMaterial(),7);
    const pulse=new T.Object3D();pulse.rotation.x=-Q;
    for(let j=0;j<7;j++)levels.setColorAt(j,new T.Color(j===6?'#ff735b':'#aafcdf'));
    k.anim(time=>{
      for(let j=0;j<7;j++){
        const h=.14+.84*Math.abs(Math.sin(time*4.45+j*.58));
        pulse.position.set(.554+.07*j,.949,.154+.035*h);pulse.scale.y=h;pulse.updateMatrix();
        levels.setMatrixAt(j,pulse.matrix);
      }
      levels.instanceMatrix.needsUpdate=true;
    });
    k.add(levels);
  });
}
function trainingHall(k){
  partition(k);exerciseMirror(k);stepAndBarres(k);storage(k);soundStation(k);lounge(k);
  matStack(k,-7.879,-5.79,0,4);
  matStack(k,-7.918,-7.68,0,6);
  const {box,rect,local,beam}=k;
  // Stretching mats can be walked over, without blocking either entrance.
  for(const x of [-8.002,-6.47,6.47,8.002]){
    const z=1.474;
    box(x,.012,z,.784,.024,1.907,x>0?'#3e8aa8':'#6d9f9f');
    for(const s of sides)box(x+s*.347,.025,z,.009,.003,1.8,paint);
    for(let i=0;i<20;i++)box(x,.025,z-.855+i*.09,.661,.002,.003,'#78aeb9');
  }
  local(4.652,0,6.785,Q,()=>{
    box(0,.417,0,2.832,.093,.579,birch);
    for(const s of sides)box(1.142*s,.195,0,.065,.389,.509,slate);
    rect(0,0,2.866,.681,.478);
    for(let i=-1;i<=1;i++){
      const x=i*.774;
      box(x,.654,0,.563,.354,.327,i===0?'#ad6650':'#416b86');
      box(x,.661,.167,.457,.198,.059,marine);
      box(x,.771,.201,.466,.021,.027,paint);
      for(const a of sides)beam(x+.14*a,.817,.109,x+.093*a,.932,.047,.014,dark,6);
      beam(x-.093,.932,.047,x+.093,.932,.047,.014,dark,6);
    }
  });
  for(const s of sides)plant(k,8.894*s,10.729,.98);
  return {
    npcs:[[-5.355,11.148,.12],[6.002,6.877,1.46],[-7.48,2.927,-1.57],[6.974,-5.801,1.41],[-2.61,-7.198,0],[2.603,-7.182,0]],
    spots:[
      {x:-4.474,z:13.352,label:'看训练安排',text:'五人操从四角和中间起步，第二个八拍换成箭头。地板上的红色十字是第一组的站位。'},
      {x:6.81,z:-7.597,label:'翻训练记录',text:'第三轨开头的四拍用红笔圈了起来。旁边有人写下“听清鼓点，再一起转身”。'},
      {x:-6.837,z:6.211,label:'看看软垫',text:'垫子整整齐齐叠在架边，脚步声从隔壁传过来。又有一组同学开始排练了。'},
      {x:.153,z:-12.874,label:'照练功镜',text:'两侧的窗户和身后的队友一同映在镜里。趁着音乐还没响，看看自己站直了没有。'}
    ]
  };
}
export function buildLibrary(k,floor=4,variant=0) {
  const gym=floor===5,glow=lightStrips(k);
  shell(k,gym,glow);
  directory(k,gym);
  const detail=gym?trainingHall(k):lendingHall(k,glow);
  const elevator=foodLift(k,floor,30,3.96);
  windowLight(k,gym);
  const a=new T.PointLight(0xffe4b0,11.4,9.6,1.55);
  a.position.set(gym?-3.86:5.1,3.297,gym?2.569:6.63);
  k.add(a);
  const b=new T.PointLight(0xffedd7,13.6,10,1.66);
  b.position.set(.61,3.178,-9.58);
  k.add(b);
  return {w:20,spawn:[0,11.35,0],exit:[0,13.903],...elevator,...detail};
}
