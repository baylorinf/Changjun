import * as T from 'three';
import {randomStream,canvas,textureFor} from './kit.js';

const PI=Math.PI,half=PI/2;
const paper='#fffbed',steel='#575e67',ink='#233449',blue='#164482',tile='#f1e4c8',frame='#3d4650';
const hand='"STXingkai","KaiTi",serif',kai='"KaiTi",serif',sans='"Microsoft YaHei",sans-serif';
const palette=['#eb997b','#efc773','#8ac8c3','#7da9bc','#7d9cc8','#907aab','#d78370','#5c8577','#9cae85'];
const deskXs=[1.012,1.676,3.124,3.788];
const dark='#313b43',trim='#b7bec0';
const fabric=['#434b66','#42506c','#1c2e45','#95644e','#748c80','#736775','#d1ceba'];
const subjects=['数学','语文','物理','英语','地理','生物'];
const courses=['函数的图像与导数','诗歌里的空间','匀速圆周运动','Writing a letter','河流地貌的发育','绿色植物的光合作用'];
const themes=['#136590','#ac4c32','#306a79','#515889','#528359','#418e77'];
const byVariant=(fn,count=6)=>Array.from({length:count},(_,i)=>(c,w,h)=>fn(c,w,h,i));

function art(c,w,h,W,H){
  c.scale(w/W,h/H);
  c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';
  const paint=(x,y,dx,dy,color)=>{c.fillStyle=color;c.fillRect(x,y,dx,dy)};
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const line=(points,color,weight=3)=>{
    c.lineWidth=weight;c.strokeStyle=color;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  };
  const text=(x,y,str,size,color,font=sans,align='left',weight=600,limit=Infinity)=>{
    c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px '+font;if(Number.isFinite(limit))c.fillText(str,x,y,limit);else c.fillText(str,x,y);
  };
  return {paint,dot,line,text};
}


function gradient(c,x,y,X,Y,colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function ellipse(c,x,y,a,b,tint){
  c.save();c.translate(x,y);c.scale(a,b);
  const g=c.createRadialGradient(0,0,.12,0,0,1);
  g.addColorStop(0,tint);g.addColorStop(1,'rgba(55,48,61,0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

// The same fine aggregate and chalk dust are used on many surfaces.
// Render tiny irregular chips once, rather than submitting half a million
// canvas primitives while entering the campus.
const grains={};
function flecks(c,w,h,stone=false){
  const kind=stone?'terrazzo':'chalk',edge=227;
  const tile=grains[kind]??=canvas(edge,edge,(ctx)=>{
    const seed=randomStream(stone?80:2701);
    const pixels=ctx.createImageData(edge,edge);
    const palette=stone
      ?[0x7f594995,0x7b6f6881,0xe0b8997f,0xf1d5af97,0x77555076,0xffecca96,0xf2ece47e]
      :[0x15393e31,0xd7e9d821];
    const count=stone?5325:2063;
    for(let i=0;i<count;i++){
      const x=seed()*edge|0,y=seed()*edge|0,color=palette[i%palette.length];
      const rows=1+(seed()>.46),cols=1+(seed()>.42);
      for(let a=0;a<rows;a++)for(let b=0;b<cols;b++){
        const p=4*(((y+a)%edge)*edge+(x+b)%edge);
        pixels.data[p]=color>>>24;
        pixels.data[p+1]=color>>>16&255;
        pixels.data[p+2]=color>>>8&255;
        pixels.data[p+3]=(color&255)*(.57+.43*seed());
      }
    }
    ctx.putImageData(pixels,0,0);
  });
  c.save();c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,w,h);c.restore();
}

// Draw a paired sliding chalkboard. Small irregularities make the strokes read as chalk up close.
const boards=byVariant((c,w,h,id)=>{
  const right=id>=6,subject=id%6,rng=randomStream(2701+id);
  const {paint,line,text,dot}=art(c,w,h,800,480);
  const white='#f0f4df',gold='#ffdd87',pink='#ffa095',mint='#a5e6e5';
  paint(0,0,800,480,gradient(c,15,0,130,480,['#498a85','#2e6662','#265b58','#1c4747']));
  for(let x=0;x<800;x+=21)line([x,0,x,480],'#101f2b4b',.84);
  for(let y=0;y<480;y+=21)line([0,y,800,y],'#101f2b4b',.84);
  for(let j=0;j<120;j++){
    const X=rng()*880-80,Y=rng()*580-50;
    line([X,Y,X+34+rng()*50,Y+rng()*85-20,X+150,Y+10],rng()<.6?'#bdd9c909':'#122b350b',16+rng()*48);
  }
  function chalk(x,y,s,size=36,col=white){
    c.save();c.translate(x,y);c.rotate(-.009+rng()*.017);
    for(const ch of s){
      const latin=ch.charCodeAt(0)<240;
      c.save();c.rotate((rng()-.5)*.074);
      c.globalAlpha=.84+rng()*.16;
      c.scale(1,.952+rng()*.096);
      text(0,(rng()-.5)*4,ch,size,col,latin?'Georgia,serif':hand,'left',latin?400:500);
      const advance=c.measureText(ch).width;c.restore();c.translate(advance+(latin?.6:1),0);
    }
    c.restore();
  }
  const lefts=[
    ['导数的几何意义','曲线 y = x² 上一点 P (1, 1)','求过 P 点的切线方程','解   f ′(x) = 2x','k = f ′(1) = 2','y − 1 = 2(x − 1)'],
    ['沁园春 · 长沙','独立寒秋，湘江北去。','时令    地点    环境','远    山林    万山红遍','近    江面    百舸争流','仰    长空    鹰击长空'],
    ['向心加速度','半径 r     周期 T','线速度   v = 2πr / T','角速度   ω = 2π / T','向心力的方向','始终指向圆心'],
    ['English revision','1.  Read the passage again.','2.  List the main ideas.','3.  Join the sentences.','4.  Check the verb forms.','Task   Write to a friend.'],
    ['河流的侵蚀与堆积','上游    下切侵蚀','中游    侧向侵蚀','山前    冲积扇','河口    三角洲','讨论   凹岸与凸岸'],
    ['叶绿体的结构','外膜   内膜   基质','类囊体    基粒','吸收光能    合成有机物','实验   观察叶绿体','材料   新鲜绿叶']
  ];
  const rights=[
    ['切线方程','y = 2x − 1','课后练习   第 5、7 题'],
    ['意象与动静','山林    江水    飞鹰    游鱼','背诵上阕   整理课堂笔记'],
    ['向心力','F = mv² / r','推导   F = mω²r'],
    ['After school','Dear Ming,','See you at the school gate!'],
    ['湘江北去','水流速度与泥沙沉积','在图上标出河流流向'],
    ['实验记录','调节光圈   移动玻片','绘制细胞结构简图']
  ];
  if(!right){
    const a=lefts[subject];
    chalk(52,72,a[0],43,gold);line([52,103,367+rng()*72,100],gold,2.4);
    for(let i=1;i<6;i++)chalk(65,120+i*54,a[i],subject===3?32:36,i===4?mint:white);
  }else{
    const a=rights[subject];
    chalk(34,64,a[0],39,mint);chalk(35,130,a[1],38,white);chalk(43,404,a[2],33,gold);
    if(subject===0){
      line([256,295,636,295,625,287,635,295,624,302],white,2.4);
      line([388,365,388,38,381,48,388,38,395,50],white,2.5);
      const path=[];for(let i=-18;i<=18;i++)path.push(388+8*i,295-.707*i*i);
      line(path,mint,3.9);line([388,365.7,572,40.5],gold,3.6);
      c.setLineDash([6,9]);line([388,224.3,468,224.3,468,295],white,2);c.setLineDash([]);
      dot(468,224.3,6,pink);chalk(484,238,'P (1,1)',27,pink);
      chalk(618,320,'x',25);chalk(407,52,'y',25);chalk(365,315,'O',22);
    }else if(subject===2){
      c.strokeStyle=white;c.lineWidth=2.8;c.beginPath();c.arc(437,216,115,0,PI*2);c.stroke();
      line([552,216,439,216,456,206,439,216,454,229],pink,3);line([552,216,552,85,541,102,552,85,562,102],mint,3);
      dot(552,216,8,gold);dot(437,216,4,white);chalk(564,85,'v');chalk(422,246,'O');chalk(480,186,'F',28,pink);
    }else if(subject===3){
      chalk(61,196,'How have you been?',34);
      chalk(62,272,'Yours,',33,mint);chalk(119,316,'Chen',35);
      line([435,254,687,183,607,328,559,269,435,254,685,184,535,271,533,313,571,285],mint);
    }else if(subject===4){
      for(const dy of [-22,22]){
        c.beginPath();c.moveTo(67,262+dy);c.bezierCurveTo(168,408+dy,234,113+dy,360,253+dy);
        c.bezierCurveTo(474,382+dy,498,188+dy,710,222+dy);c.strokeStyle=mint;c.lineWidth=4;c.stroke();
      }
      chalk(244,287,'凸岸',28);chalk(413,369,'凹岸',28,gold);
      line([260,268,262,242],white,2);line([441,345,434,323],gold,2);
    }else if(subject===5){
      for(let i=0;i<2;i++){c.beginPath();c.ellipse(500,259,172-i*11,89-i*10,-.06,0,PI*2);c.lineWidth=3;c.strokeStyle=white;c.stroke()}
      for(let x=399;x<637;x+=68)for(let y=239;y<284;y+=9)line([x,y,x+36,y-4],mint,4);
      line([526,254,697,180],pink);
    }else{
      for(let i=0;i<2;i++)line([53,310+i*8,150,220,176,253,218,212,326,316,422,286,477,305,589,240,700,304],mint,2.3);
      for(let i=0;i<6;i++)line([70+i*45,331+i*6,447+i*46,328+i*6],white,1.8);
      line([565,319,634,319,614,338,583,338,563,318,589,326,613,313,591,261,590,316],gold);
    }
    dot(773,23,9,'#ffb444');dot(746,22,8,'#7cbded');
  }
  flecks(c,800,480);
},12);

const screenArt=byVariant((c,w,h,id)=>{
  const {paint,line,text,dot}=art(c,w,h,960,540);
  const accent=themes[id],pale='#e0eced',fg='#2a3e51';
  paint(0,0,960,540,gradient(c,0,0,820,410,['#fffcf6','#f0f5f5','#e0e9f2']));
  paint(0,0,960,32,accent);paint(50,74,10,47,accent);
  text(20,17,'长郡中学  /  '+subjects[id],16,'#fff');
  text(940,17,'课堂笔记',15,paper,sans,'right');
  text(79,97,courses[id],42,accent);
  const subtopics=[
    ['由割线到切线','观察图中点 P 的位置','切线斜率怎样随横坐标变化？'],
    ['登高远眺','由远及近，俯仰之间','找出诗句里写景的动词。'],
    ['速度的方向','轨迹的切向与法向','匀速圆周运动是变速运动吗？'],
    ['A letter to a friend','Describe your school.','What is your favourite spot?'],
    ['河谷的演变','认识河流侵蚀地貌','观察两岸地形的差异。'],
    ['叶片的结构','光能如何被捕获？','观察不同植物叶片的颜色。']
  ][id];
  text(57,205,subtopics[0],31,fg);text(56,261,subtopics[1],24,fg);
  paint(53,326,397,75,pale);text(66,364,subtopics[2],22,accent);
  if(id===0){
    for(let x=533;x<904;x+=31)line([x,125,x,436],'#dae5ed',1);
    for(let y=126;y<437;y+=31)line([502,y,901,y],'#dae5ed',1);
    line([502,350,907,350,892,342,907,350,892,358],fg);line([698,437,698,125,690,140,698,125,706,140],fg);
    let curve=[];for(let x=-40;x<=40;x++)curve.push(698+x*3,350-x*x*.132);
    line(curve,accent,5);line([683,429.2,850,135.28],'#dc7157',4);
    dot(758,297.2,7,'#cc4a3c');text(778,307,'P',26,fg);text(648,168,'y = x²',24,accent,'Georgia');
  }else if(id===2){
    c.strokeStyle=accent;c.lineWidth=5;c.beginPath();c.arc(676,289,127,0,PI*2);c.stroke();
    dot(676,289,7,fg);line([803,289,678,289,694,282,678,289,694,296],'#e7613c',5);
    line([803,289,803,130,794,144,803,130,813,144],fg,5);dot(803,289,10,accent);
    text(676,313,'O',20,fg);text(824,134,'v',25,fg);text(727,264,'F',25,'#e7613c');
  }else if(id===3){
    c.save();c.translate(706,276);c.rotate(-.085);
    paint(-174,-101,354,224,'#a5b3c5');paint(-178,-107,354,224,'#fff9ed');
    for(let j=0;j<17;j++){
      const x=-177+21*j;
      for(const y of [-106,108])line([x,y+7,x+6,y],j%2?'#d16460':accent,5);
    }
    paint(87,-83,61,72,'#78ada8');dot(117,-55,19,'#f0cf85');text(117,-25,'POST',10,paper,sans,'center');
    text(-103,-29,'Dear Ming,',26,fg,'Georgia');text(-103,16,'Greetings from Changsha!',20,accent,'Georgia');
    for(let i=0;i<2;i++)line([-103,49+i*23,88-i*43,49+i*23],'#99a6af',2);
    c.restore();
  }else if(id===4){
    paint(500,137,394,287,'#cfddbd');
    for(const [width,col] of [[113,'#b4cfa1'],[78,'#e7d9b0'],[58,'#83bece']]){
      c.beginPath();c.moveTo(530,386);c.bezierCurveTo(560,347,552,175,642,201);
      c.bezierCurveTo(725,231,650,371,734,366);c.bezierCurveTo(831,362,771,187,862,172);
      c.strokeStyle=col;c.lineWidth=width;c.stroke();
    }
    line([656,239,679,308,685,295,679,308,665,299],paper,5);
    text(516,179,'凹岸',23,fg);line([560,187,580,201],fg,2);text(755,305,'凸岸',23,fg);
    line([761,310,744,325],fg,2);
  }else if(id===5){
    for(let i=0;i<3;i++){
      c.save();c.translate(573+i*102,265+24*(i%2));c.rotate((i-1)*.53);
      c.beginPath();c.moveTo(0,130);c.quadraticCurveTo(116,30,0,-114);c.quadraticCurveTo(-116,30,0,130);
      c.fillStyle=['#509965','#85b969','#31846d'][i];c.fill();
      line([0,141,0,-85],paper,3.5);
      for(let j=0;j<5;j++){let y=80-j*25;line([-37,y-37,0,y,40,y-41],paper,2)}
      c.restore();
    }
  }else{
    const r=randomStream(201);
    dot(754,203,62,'#ffc989');
    for(let i=0;i<3;i++){
      c.fillStyle=['#b2cfc2','#77ac9d','#497f83'][i];c.beginPath();c.moveTo(508,403);
      for(let x=508;x<900;x+=12)c.lineTo(x,237+i*50+Math.sin(x*.033+i)*23+r()*11);
      c.lineTo(893,403);c.fill();
    }
    paint(508,357,385,67,'#83b8d3');
    for(let i=0;i<22;i++){const x=520+302*r(),y=362+r()*56;line([x,y,x+10+50*r(),y],'#d9ebed',1.8)}
    for(let i=0;i<2;i++){const x=640+i*106,y=376+i*27;line([x-25,y,x+25,y,x+12,y+8,x-15,y+8,x-24,y,x,y,x,y-47,x+16,y-7,x,y-6],paper,3)}
  }
  paint(49,480,860,2,'#bdcbd0');text(48,500,'长郡中学     '+subjects[id]+'课堂',14,fg);text(900,500,'课中研讨',14,accent,sans,'right');
  paint(0,521,960,19,'#405066');for(let i=0;i<8;i++)dot(21+22*i,530,5,palette[i]);
});

function flag(c,w,h){
  c.scale(w/30,h/20);c.fillStyle='#ec1826';c.fillRect(0,0,30,20);
  function star(x,y,r,a){
    c.beginPath();c.fillStyle='#ffe43c';
    for(let i=0;i<10;i++){
      const t=a+i*PI/5,R=r*(i%2?.381966:1);c.lineTo(x+R*Math.cos(t),y+R*Math.sin(t));
    }c.closePath();c.fill();
  }
  star(5,5,3,-half);
  for(const [x,y] of [[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-y,5-x));
}

const clocks=byVariant((c,w,h,id)=>{
  const {paint,line,dot,text}=art(c,w,h,300,234);
  paint(0,0,300,234,gradient(c,0,0,300,234,['#573529','#ae7764','#62372e']));
  paint(11,11,278,212,'#222322');
  for(let n=0;n<60;n++){
    const a=n*PI/30,s=Math.sin(a),v=-Math.cos(a);
    const m=Math.min(125/Math.abs(s),92/Math.abs(v));
    if(n%5===0)text(150+s*(m-13),119+v*(m-13),n/5||12,29,'#f3f2d8','Bahnschrift, sans-serif','center');
    else line([150+s*m,117+v*m,150+s*(m-5),117+v*(m-5)],'#dbc5a8',1.6);
  }
  const minutes=21+(id*5)%36;
  const handAt=(d,len,width,col)=>line([150,117,150+len*Math.sin(d),117-len*Math.cos(d)],col,width);
  handAt((17+minutes/60)*PI/6,54,8,paper);handAt(minutes*PI/30,74,5,paper);handAt(4.83+id*.215,68,2,'#f16a4b');dot(150,117,6,'#c59d62');
  paint(11,11,278,212,gradient(c,0,0,47,203,['#ffffff49','#ffffff00','#ffffff18']));
});

function roller(c,w,h){
  const {paint,text,line,dot}=art(c,w,h,512,300);
  paint(0,0,512,300,gradient(c,0,0,512,0,['#c8c6bb','#faf8ef','#ebeae2','#d5d4cb']));
  for(let i=0;i<300;i+=3)line([0,i,512,i],'#35475c0e',.7);
  c.globalAlpha=.23;
  text(255,151,'長 郡 中 学',49,'#555e65',hand,'center',400);
  text(255,193,'CHANGJUN HIGH SCHOOL',13,'#435262',sans,'center');
  for(let i=0;i<3;i++){
    c.strokeStyle='#536775';c.lineWidth=2;c.beginPath();c.arc(256,82,32-i*4,0,Math.PI*2);c.stroke();
  }
  text(256,82,'郡',32,'#536775',hand,'center');dot(256,29,1,'#a5a5a5');
}

function tileFinish(c,w,h){
  const {paint,line}=art(c,w,h,600,480);
  paint(0,0,600,480,gradient(c,0,0,0,480,['#bfbcae','#f6ebd2','#f7ead1','#f4e7d1','#d9c8ae']));
  for(let i=0;i<=600;i+=150){
    line([i,0,i,480],'#a7998777',1);line([i+1,0,i+1,480],'#ffffffbb',1);
  }
  for(let i=0;i<=480;i+=60){
    line([0,i,600,i],'#998e7e77',1);line([0,i+1,600,i+1],'#fff9e0',1.1);
  }
}


// Reserve the back aisle even in the narrow third-block bays. Keep the
// seats, their contact shadows and the walking solids on the same pitch.
const rowZ=i=>-3.04+i*.94;
// Baopu 102 in the Hunan Normal University workshop photograph. In the
// centre two banks face each other. The other rows sit along the windows,
// with a continuous aisle on either side of the central tables.
const workshopRows=[];
for(const s of [-1,1])for(let n=0;n<3;n++){
  const x=s*[.244,2.041,3.862][n],a=s*half;
  workshopRows.push({x,a,dx:.397*Math.sin(a),first:[-1.83,-2.714,-2.382][n],count:[6,9,8][n]});
}
const floorArt=byVariant((c,w,h,layout)=>{
  const {paint,line}=art(c,w,h,1000,1200);
  paint(0,0,1000,1200,layout===2?'#bd9f89':'#c2a297');
  if(layout!==2){
    paint(0,0,1000,43,'#94aa91');paint(0,1157,1000,43,'#94aa91');
    paint(0,0,53,1200,'#91aa96');paint(947,0,53,1200,'#91aa96');
    for(const x of [53,947])line([x,0,x,1200],'#6d6658',1.76);
    for(const y of [43,1157])line([0,y,1000,y],'#6d6658',1.76);
  }
  flecks(c,1000,1200,true);
  for(let n=0;n<=1200;n+=120){
    line([n,0,n,1200],'#8765558f',1.3);line([0,n,1000,n],'#80645498',1.3);
  }
  for(const d of [-1,1]){
    if(layout<2)for(let j=0;j<7;j++){
      const z=600+100*rowZ(j);
      for(const x of deskXs){
        const X=500+100*x*d;
        ellipse(c,X,z,52,62,'#3b343b72');ellipse(c,X,z+46,39,39,'#3028388c');
        for(const side of [-1,1])ellipse(c,X+side*26,z,14,34,'#271b257d');
      }
    }
    ellipse(c,500+482*d,533,74,860,'#2e283e57');
  }
  if(layout>=2)for(const a of workshopRows)for(let j=0;j<a.count;j++){
    const x=500+100*a.x,z=600+100*(a.first+.647*j);
    ellipse(c,x,z,57,52,'#31293983');
    ellipse(c,x+a.dx*100,z,38,34,'#37253091');
    for(const s of [-1,1])ellipse(c,x,z+26*s,30,10,'#251b2977');
  }
  ellipse(c,502,91,314,77,'#241b2490');
  ellipse(c,502,27,620,84,'#2a253d88');
  ellipse(c,502,1192,661,129,'#28183e90');
  {
    c.save();
    if(layout!==0){c.translate(1000,0);c.scale(-1,1)}
    c.save();c.transform(1,-.34,0,1,0,239);
    for(let i=0;i<3;i++){
      const y=62+372*i;
      for(let j=0;j<4;j++){
        const x0=453+i*30;
        const s=gradient(c,x0,0,905,0,['#ffdf9b00','#ffcc7655','#ffe7b17a','#ffdd930e']);
        paint(x0,y+j*72,558,65,s);
      }
    }
    c.restore();
    c.restore();
  }
},3);

function bulletin(c,w,h){
  const {paint,dot,text,line}=art(c,w,h,760,460);
  const rng=randomStream(867),night='#1a4358';
  paint(0,0,760,460,'#e8c994');
  for(let i=0;i<4500;i++)dot(rng()*760,rng()*460,rng()*1.7,'#8b541539');
  paint(0,0,760,80,'#23658a');
  text(25,41,'教学研讨',44,paper,hand);
  text(734,48,'抱朴楼  102',25,'#cef6ff',sans,'right');
  function pin(x,y,width,height,angle,title,color,lines){
    c.save();c.translate(x,y);c.rotate(angle);
    paint(4,5,width,height,'#65504488');paint(0,0,width,height,paper);
    paint(0,0,width,48,color);text(width/2,25,title,22,paper,sans,'center');
    dot(width/2,5,7,'#b15343');dot(width/2-2,3,3,'#ffa691');
    lines.forEach((s,i)=>{
      const y=73+i*33;
      text(15,y,s,18,night);
      line([10,y+15,width-10,y+15],'#b1bdbe',1);
    });
    c.restore();
  }
  pin(19,119,202,280,-.04,'课后答疑','#b95240',['周一    数学','周二    语文','周三    英语','周四    物理','周五    化学','地点    教室门口']);
  pin(249,106,216,317,.042,'集体备课','#288171',['教材研读','课堂导入','史料与问题','学生讨论','分组磨课','课后交流']);
  pin(486,125,245,215,-.052,'温馨提示','#3d5d99',['离场请整理桌椅','书本资料随身带走','最后检查门窗','及时关闭空调和灯']);
  paint(502,350,219,80,'#fbeb88');
  text(612,390,'高一历史组',30,'#b14a39',hand,'center');
  dot(614,356,6,'#4d83bb');
}

function rearMural(c,w,h){
  const {paint,line,text,dot}=art(c,w,h,800,460);
  paint(0,0,800,460,'#305d58');
  const rand=randomStream(92);
  for(let i=0;i<80;i++)dot(rand()*800,rand()*460,rand()*2+1,'#d9eabd88');
  const sea='#aee9e1',gold='#fbe28b';
  line([0,323,72,276,135,296,216,255,286,316,401,292,548,225,703,273,800,216],sea,4);
  line([0,342,97,313,203,326,306,354,442,310,545,291,654,317,797,253],sea,4);
  for(let i=0;i<14;i++){
    const x=rand()*765,y=350+70*rand();line([x,y,x+rand()*90,y],sea,2);
  }
  dot(631,155,55,gold);
  line([51,211,107,197,124,180,177,180,197,203,328,203],paper,3);
  text(53,72,'澄池文学社',36,sea,hand);
  text(48,141,'寄给六月的信',71,paper,hand);
  text(770,57,'征 稿',33,gold,sans,'right');
  line([444,349,531,397,596,346,444,349,550,369,589,349,488,376,483,317,535,334,489,350],gold,5);
  text(61,393,'在郡园，写下你的夏天。',31,gold,hand);
}

function notebook(c,w,h){
  const {paint,text,line}=art(c,w,h,300,220);
  paint(0,0,300,220,'#fff9df');paint(145,0,10,220,'#ded5b7');
  for(const x of [8,161]){
    for(let j=0;j<10;j++)line([x,43+j*17,x+129,43+j*17],'#b7ced7',1);
    line([x,25,x+129,25],'#e29c92',1.3);
  }
  text(11,18,'错题整理',13,'#425367',hand);
  text(14,38,'f (x) = x² + 1',11,blue);
  text(14,57,'f ′ (x) = 2x',11,blue);
  line([17,139,119,139,114,135],steel,1.5);
  line([69,157,69,78,66,83],steel,1.5);
  c.beginPath();c.moveTo(27,85);c.quadraticCurveTo(69,167,111,85);
  c.strokeStyle=blue;c.lineWidth=2;c.stroke();
  text(169,18,'明天',13,blue,hand);
  text(168,38,'借书   练球   值日',11,blue,hand);
  line([175,115,253,76,226,152,209,122,175,115,252,76,206,119,207,139,217,133],blue,2);
}
function timetable(c,w,h){
  const {paint,line,text}=art(c,w,h,460,346);
  paint(0,0,460,346,paper);paint(0,0,460,48,'#27547b');
  text(230,26,'本 周 课 程 表',27,paper,sans,'center');
  const cells=['一二三四五','数语英物语','英数化数外','语物数政数','体化地英体','物英语生物','化地生语化','班体物史自'];
  for(let i=0;i<cells.length;i++){
    const y=70+i*34;
    if(i%2)paint(12,y-17,436,34,'#dee9e5');
    line([12,y+17,448,y+17],'#84979e',1);
    text(41,y,i===0?'节次':String(i),15,'#57717d',sans,'center');
    for(let j=0;j<5;j++){
      const x=70+j*75;
      line([x,y-17,x,y+17],'#84979e',1);
      text(x+37,y,i===0?'周'+cells[i][j]:cells[i][j],17,i===0?'#ba5039':'#2b485a',sans,'center');
    }
  }
}
const notes=byVariant((c,w,h,id)=>{
  const {paint,text,line,dot}=art(c,w,h,220,302);
  const r=randomStream(id+3681);
  const col=themes[id];
  paint(0,0,220,302,'#faf6e9');
  text(110,22,subjects[id]+'   阶段练习',15,'#314359',sans,'center');
  line([12,37,206,37],col,2);
  const ys=[47,137,219];
  ys.forEach((y,i)=>{
    text(14,y+5,(i+1)+'.',10,'#24303e');
    for(let j=0;j<5;j++){
      const n=j===4?10+Math.floor(r()*11):26;
      for(let t=0;t<n;t++){
        const x=29+6.7*t,m=3.8+r()*1.7;
        line([x,y+3+8*j,x+m,y+3+8*j],'#484b4c',r()*2+.5);
        line([x,y+6+8*j,x+m*r(),y+6+8*j],'#494349',r()*1.3+.42);
      }
    }
    for(let n=0;n<14;n++)line([36+n*8,y+52+r()*10,37+n*8,y+57,39+n*8,y+53+r()*13,41+n*8,y+54],'#384163',.7);
    if(r()>.25)line([151,y+58,159,y+65,172,y+47],'#ad3927',2);
    dot(192,y+52,2,'#b53f31');
  });
});
const covers=byVariant((c,w,h,id)=>{
  const {paint,text,line,dot}=art(c,w,h,200,277);
  const color=themes[id];paint(0,0,200,277,color);paint(9,0,3,277,'#ffffff64');
  text(25,34,'普通高中教科书',11,paper);text(25,74,subjects[id],34,paper,kai);
  text(26,105,'必修   第一册',12,paper);
  dot(124,183,45,'#ffffff46');dot(80,174,38,'#ffe38d55');
  line([11,211,61,165,81,189,144,133,197,203],paper,2);
  line([32,229,172,229],paper,1);
  text(102,249,'课 堂 笔 记',11,paper,sans,'center');
});
function timer(c,w,h){
  const {paint,text,dot}=art(c,w,h,150,104);
  paint(0,0,150,104,'#efefe7');paint(8,6,134,66,'#afd1bf');
  text(133,23,'17  48  24',21,'#1b302e','Consolas','right');
  text(134,51,'0:30 00',33,'#223833','Consolas','right');
  for(let i=0;i<5;i++)dot(23+26*i,87,9,steel);
}
function reward(c,w,h){
  const {paint,line,text}=art(c,w,h,409,300);
  paint(0,0,409,300,'#e9c485');paint(12,11,385,278,'#fff0c7');
  for(let n=0;n<3;n++){
    const p=13+n*5;
    c.lineWidth=2;c.strokeStyle='#bc6840';c.strokeRect(p,p,409-2*p,300-2*p);
  }
  text(205,64,'奖   状',47,'#bd372c',kai,'center');text(59,123,'在郡园艺术节中荣获',19,'#472f22');
  text(204,172,'优秀集体奖',34,'#a83b2f',kai,'center');
  text(344,245,'长郡中学',16,'#662e2a',sans,'right');
  c.beginPath();c.arc(313,230,34,0,PI*2);c.strokeStyle='#ae2829';c.stroke();
  line([90,213,320,213],'#be875a',1);
}
function chalkFestival(c,w,h){
  const {paint,dot,line,text}=art(c,w,h,1210,385),r=randomStream(2216);
  paint(0,0,1210,385,gradient(c,0,0,0,385,['#3e7566','#224f49','#225248']));
  const gold='#ffda80',mint='#abf4e1';
  for(let i=0;i<50;i++)dot(r()*1210,r()*370,1+r()*2,i%2?mint:paper);
  for(const x of [60,198,333,907,1030,1147]){
    line([x,0,x,43],paper,2.2);dot(x,59,17,'#f5a760');dot(x,59,11,gold);
  }
  text(607,87,'郡 园 广 播 站',82,gold,hand,'center',500);
  text(608,183,'今日点歌',42,paper,hand,'center');
  text(607,256,'《长郡中学校歌》',52,mint,hand,'center');
  for(let i=0;i<5;i++){
    c.beginPath();c.moveTo(0,340+i*11);c.bezierCurveTo(372,169+i*20,825,496+i*6,1210,281+i*12);
    c.strokeStyle=paper;c.lineWidth=1.9;c.stroke();
  }
  for(const x of [173,280,909,1064]){
    const y=201+r()*73;line([x,y-9,x,y-90,x+30,y-69],mint,5.1);dot(x-10,y-9,11,gold);
  }
}
function grille(c,w,h){
  const {paint,dot}=art(c,w,h,176,160);
  paint(0,0,176,160,'#303438');
  for(let i=6;i<174;i+=7)for(let j=6;j<156;j+=7)dot(i,j,2.2,'#161d23');
  paint(68,136,41,11,'#a2aba4');paint(70,138,37,5,'#363d42');
}
function drawPanorama(c,w,h){
  const {paint,line,dot}=art(c,w,h,2048,824),rng=randomStream(67521);
  paint(0,0,2048,824,gradient(c,0,0,0,824,['#76c4ef','#d3edf9','#fff8e3','#a6bb98']));
  for(let i=0;i<36;i++){
    const x=i*60-40,y=169+rng()*130,H=809-y;
    paint(x,y,60+60*rng(),H,['#aac2cb','#92afc1','#a3becd'][i%3]);
    for(let j=1;j<10;j++)paint(x+13,y+j*13,19,5,'#bdd1d9');
  }
  for(let n=0;n<3;n++){
    const ox=-135+n*791,y=n===1?265:326;
    paint(ox,y,706,710,'#eee4d1');paint(ox-11,y-18,730,21,'#7790a2');
    for(let i=0;i<5;i++){
      const h=y+23+91*i;
      paint(ox+13,h,680,52,'#5290af');
      for(let j=0;j<11;j++){
        const x=ox+24+j*61;
        paint(x,h+2,45,49,rng()>.52?'#4f6d80':'#63879d');
        paint(x+23,h,2,49,'#b9c5c3');paint(x,h+17,45,2,'#a5b8bf');
        if((j+i)%4===2)paint(x+44,h+22,19,13,'#f7e8d9');
      }
      paint(ox-2,h+54,710,9,'#faffee');paint(ox,h+64,706,7,'#bdc3bc');
    }
  }
  for(let i=0;i<11;i++){
    const x=i*203+60*rng(),y=278+rng()*269;
    line([x,830,x+7,y+30,x-21,y-34],'#676746',14);
    for(let j=0;j<18;j++){
      const X=x+(rng()-.5)*271,Y=y+180*rng()-66;
      line([x,y+203,X,Y],'#656841',5);
      dot(X,Y,44+rng()*37,'#385e46');
      for(let a=0;a<64;a++){
        const px=X+105*rng()-53,py=Y+103*rng()-66;
        dot(px,py,rng()*19+4,py<Y-28?['#88b55b','#b5d66b','#93be58'][a%3]:['#438052','#569752','#648e48','#759e4a'][a%4]);
      }
    }
  }
  paint(0,0,2048,824,'#e7faff23');
}

// The exterior is a virtual courtyard several metres beyond the window. Project
// view rays onto it to preserve motion parallax without adding geometry outside.
let courtyardMap;
function courtyard(k,variant){
  const map=courtyardMap??=textureFor(canvas(1536,618,drawPanorama));
  map.wrapS=T.RepeatWrapping;
  const shader=new T.ShaderMaterial({
    uniforms:{pan:{value:map},shift:{value:(variant%6)*.151}},
    vertexShader:'varying vec3 p;varying vec3 eye;void main(){p=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:[
      'varying vec3 p; varying vec3 eye; uniform sampler2D pan;uniform float shift;',
      'void main(){vec3 ray=p-eye;vec2 u=p.xy+8.*ray.xy/max(.2,-ray.z);',
      'vec2 coord=u*vec2(.028,.052)+vec2(.47+shift,.516);',
      'vec3 color=texture2D(pan,vec2(coord.x,clamp(coord.y,.005,.995))).rgb;',
      'color+=.09*vec3(.7,.82,1.)*smoothstep(.25,.95,coord.y);gl_FragColor=vec4(color,1.);',
      '#include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
  const view=new T.Mesh(new T.PlaneGeometry(11.21,2.26),shader);
  view.position.set(4.987,2.096,0);view.rotation.y=-half;k.add(view);
}


// Batch the actual moulded seat backs, rounded desk edges, tubular frames,
// and baskets as identical mesh instances. The paper and personal items vary.
function furnitureGeometry(chair,isBlue){
  const positions=[],normals=[],colors=[];
  const face=new T.Color(isBlue?(chair?'#2870a2':'#328195'):'#d99456');
  const brighter=face.clone().multiplyScalar(1.23);
  const shade=face.clone().multiplyScalar(.71);
  const tube='#c6c9c1',stand='#aeb4b4';
  function emit(geom,color){
    const p=geom.attributes.position,n=geom.attributes.normal,index=geom.index;
    const tint=new T.Color(color);
    for(let i=0;i<(index?.count??p.count);i++){
      const j=index?index.array[i]:i;
      positions.push(p.getX(j),p.getY(j),p.getZ(j));
      normals.push(n.getX(j),n.getY(j),n.getZ(j));
      const occ=.85+.15*Math.min(1,p.getY(j)*2);
      colors.push(tint.r*occ,tint.g*occ,tint.b*occ);
    }
    geom.dispose();
  }
  function block(x,y,z,w,h,d,color){
    emit(new T.BoxGeometry(w,h,d).translate(x,y,z),color);
  }
  function rounded(path,x,y,w,h,r){
    path.moveTo(x+r,y);path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r);
    path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    path.lineTo(x+r,y+h);path.quadraticCurveTo(x,y+h,x,y+h-r);
    path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y);
    return path;
  }
  function plank(w,d,t,r,x,y,z,color){
    const shape=rounded(new T.Shape(),-w/2,-d/2,w,d,r);
    emit(new T.ExtrudeGeometry(shape,{depth:t-.01,bevelEnabled:true,bevelSegments:1,bevelSize:.004,bevelThickness:.005,curveSegments:1})
      .rotateX(-half).translate(x,y-t/2+.005,z),color);
  }
  function curved(points,radius,color){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),false,'catmullrom',.28);
    emit(new T.TubeGeometry(curve,points.length+1,radius,5,false),color);
  }
  if(chair){
    plank(.391,.377,.044,.048,0,.452,0,face);
    block(0,.424,.007,.32,.028,.284,shade);
    const outline=rounded(new T.Shape(),-.202,.565,.404,.351,.052);
    for(let i=0;i<4;i++){
      const len=i===0||i===3?.263:.308;
      outline.holes.push(rounded(new T.Path(),-len*.5,.629+i*.071,len,.014,.005));
    }
    const back=new T.ExtrudeGeometry(outline,{depth:.031,bevelEnabled:false,curveSegments:2});
    const pos=back.attributes.position;
    for(let n=0;n<pos.count;n++){
      const x=pos.getX(n),y=pos.getY(n);
      pos.setZ(n,pos.getZ(n)+.181+(y-.47)*.137-.79*x*x);
    }
    back.computeVertexNormals();emit(back,face);
    for(const s of [-1,1]){
      const x=s*.17;
      curved([[x,.414,-.157],[x,.374,-.117],[x,.285,.036],[x,.10,.181],[x,.04,.162],[x,.038,-.184]],.016,stand);
      curved([[x,.041,.177],[x,.043,-.142],[x,.067,-.175],[x,.148,-.104],[x,.329,.102],[x,.415,.134]],.015,tube);
      curved([[x,.443,-.085],[x,.409,.102],[x,.411,.172],[x,.513,.187],[x,.703,.191]],.014,stand);
      block(x,.643,.193,.039,.182,.049,shade);
      block(x,.025,-.153,.044,.044,.085,dark);
      block(x,.025,.144,.041,.044,.079,dark);
      block(x,.127,-.01,.013,.012,.32,stand);
    }
    block(0,.127,.138,.327,.011,.013,stand);
    block(0,.127,-.162,.327,.011,.013,stand);
    for(let n=-4;n<=4;n++)block(n*.037,.121,-.01,.007,.009,.294,'#949b9d');
    block(0,.207,.139,.344,.012,.014,stand);
    for(const z of [-.162,.139])for(let n=-4;n<=4;n++)
      block(n*.037,.168,z,.007,.083,.007,'#949b9d');
    block(0,.207,-.162,.343,.01,.014,stand);
  }else{
    plank(.628,.454,.041,.029,0,.768,0,face);
    for(const d of [-1,1])block(0,.7884,d*.203,.54,.007,.013,brighter);
    // Deep plastic drawer has a true opening on the student's side.
    block(0,.658,-.188,.565,.16,.031,face);
    block(0,.579,-.005,.54,.035,.384,shade);
    block(0,.598,-.005,.527,.01,.357,'#5c5b66');
    block(0,.737,-.005,.582,.02,.419,shade);
    block(0,.427,-.089,.531,.087,.029,stand);
    for(const s of [-1,1]){
      const x=.263*s;
      block(x,.662,-.005,.036,.163,.392,face);
      block(s*.287,.669,.046,.013,.052,.061,shade);
      block(s*.306,.645,.045,.044,.01,.012,stand);
      block(s*.323,.663,.045,.012,.045,.012,stand);
      for(const d of [-1,1])block(x,.024,d*.176,.053,.044,.074,steel);
      curved([[x,.578,-.05],[x,.463,-.075],[x,.155,-.172],[x,.067,-.169],[x,.044,-.123],[x,.042,.187]],.018,stand);
      curved([[x,.578,-.025],[x,.49,.033],[x,.202,.14],[x,.08,.178],[x,.043,.113]],.017,tube);
      block(x,.505,-.022,.073,.108,.089,'#8a959d');
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeBoundingSphere();return geometry;
}
const meshStore=new Map();
function furniture(k,blue,count=56){
  const id=blue?1:0;
  if(!meshStore.has(id))meshStore.set(id,[furnitureGeometry(false,blue),furnitureGeometry(true,blue)]);
  const shapes=meshStore.get(id);
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const desks=new T.InstancedMesh(shapes[0],material,count),chairs=new T.InstancedMesh(shapes[1],material,count);
  desks.name='郡园课桌';chairs.name='弯管椅与椅下书篮';
  for(const f of [desks,chairs]){f.castShadow=true;f.receiveShadow=true;k.add(f)}
  const m=new T.Matrix4();
  return (i,x,z,dx,dz,a,angle=0)=>{
    desks.setMatrixAt(i,m.makeRotationY(angle).setPosition(x,0,z));
    chairs.setMatrixAt(i,m.makeRotationY(a).setPosition(x+dx,0,z+dz));
  };
}
function textbook(k,x,y,z,a,id,cover=false){
  const color=themes[id];
  k.box(x,y+.011,z,.203,.022,.266,'#f6f1df',a);
  k.box(x,y+.023,z,.21,.004,.272,color,a);
  if(cover)k.sign(x,y+.0263,z,.21,.271,covers[id],{ry:a,rx:-half,res:128});
}
function bottle(k,x,y,z,rng){
  const steelBottle=rng()<.57;
  const color=steelBottle?palette[rng()*palette.length|0]:'#c3d6dc';
  const H=.156+rng()*.046;
  k.cyl(x,y+H*.5,z,.034,.035,H,color,9);
  if(steelBottle){
    k.cyl(x,y+H+.008,z,.035,.035,.016,'#bfcccf',9);
    k.cyl(x,y+H+.034,z,.035,.036,.038,color,9);
    k.box(x,y+H+.03,z+.035,.017,.027,.009,'#faf7ee');
  }else{
    k.cyl(x,y+H+.017,z,.015,.033,.035,color,9);
    k.cyl(x,y+H+.043,z,.018,.016,.021,'#e0503b',8);
    k.cyl(x,y+H*.5,z,.036,.036,.076,rng()<.5?'#589db7':'#cb5545',9);
    k.cyl(x,y+H*.48,z,.037,.037,.024,paper,9);
  }
}

function schoolbag(k,x,y,z,angle,color){
  k.local(x,y,z,angle,()=>{
    k.box(0,.178,0,.294,.294,.159,color);
    k.ball(0,.307,0,.169,.094,.093,color,1);
    k.box(0,.114,.083,.255,.139,.075,color);
    k.box(0,.172,.124,.215,.012,.01,ink);
    k.box(.078,.15,.133,.012,.043,.009,'#cfd3cb');
    k.box(-.069,.098,.125,.069,.054,.012,'#c1a680');
    k.box(0,.408,0,.12,.018,.02,ink);
    for(const s of [-1,1]){
      k.box(s*.052,.382,0,.019,.057,.02,ink);
      k.beam(.089*s,.34,-.054,.153*s,.154,-.135,.018,ink,5);
      k.beam(.153*s,.154,-.135,.127*s,.044,-.071,.014,ink,5);
    }
  });
}

function desks(k,variant,baopu,modern){
  const rnd=randomStream(9081+variant*128),{box,sign,rect,cyl}=k;
  const install=furniture(k,modern||!baopu&&!!(variant%2));
  const xs=deskXs;
  let i=0;
  for(const d of [-1,1]){
    for(let row=0;row<7;row++)for(let column=0;column<4;column++){
      const x=d*xs[column],z=rowZ(row),dx=(rnd()-.5)*.053,dz=.371+rnd()*.043,a=(rnd()-.5)*.13;
      install(i++,x,z,dx,dz,a);
      const topic=(variant+Math.floor(rnd()*6))%6;
      // Exercise books with a few loose sheets protruding from individual trays.
      if(rnd()>.15){
        box(x,.624,z,.407,.047,.289,palette[rnd()*9|0],.018);
        box(x+.033,.656,z+.027,.347,.022,.335,'#eadfcb',-.035);
        if(rnd()>.37)box(x-.04,.676,z+.043,.282,.025,.295,themes[topic],.063);
      }
      if(rnd()>.48){
        box(x+dx,.164,z+dz,.232,.067,.282,paintBag(rnd),a);
        box(x+dx,.204,z+dz,.21,.03,.27,'#f0f0df',a-.043);
      }
      const choice=rnd(),bookCount=choice<.2?0:choice>.9?8:1+Math.floor(rnd()*5);
      const sw=rnd()>.52?1:-1;
      const bx=x+sw*.18,bz=z-.053;
      for(let n=0;n<bookCount;n++){
        const id=(n+topic)%6;
        textbook(k,bx+(rnd()-.5)*.018,.79+n*.025,bz+(rnd()-.5)*.013,(rnd()-.5)*.23,id,n===bookCount-1);
      }
      if(rnd()<.66){
        const A=(rnd()-.5)*.176,J=x-sw*(bookCount?.128:.021);
        box(J,.793,z+.036,.221,.005,.3,'#eee9dc',A);
        sign(J,.798,z+.036,.218,.296,notes[topic],{rx:-half,ry:A,res:128});
        box(J,.806,z+.078,.137,.008,.009,rnd()>.3?ink:'#d85649',A+.731);
      }else if(rnd()>.47)textbook(k,x-sw*.13,.791,z+.04,rnd()*.23,variant%6,true);
      const cupX=x-.244*sw;
      if(rnd()>.54)bottle(k,cupX,.79,z-.149,rnd);
      else if(rnd()>.75){
        box(cupX+sw*.022,.835,z-.161,.112,.084,.022,paper,0,-.26);
        sign(cupX+sw*.022,.837,z-.147,.108,.079,timer,{rx:-.26,res:100});
        box(cupX+sw*.022,.829,z-.191,.07,.081,.013,trim,0,.47);
      }
      if(rnd()>.71){
        const xx=x+sw*.158;
        box(xx,.818,z+.146,.185,.054,.062,paintBag(rnd),.069);
        box(xx,.846,z+.15,.157,.005,.008,steel,.069);
      }
      if(rnd()>.85&&row<6){
        k.local(x+dx,0,z+dz,a,()=>{
          box(-.023,.899,.225,.326,.072,.092,paper,.01,.07);
          box(-.022,.757,.264,.321,.257,.045,'#283d58',0,.081);
          box(-.022,.811,.298,.297,.076,.01,paper,0,.08);
          box(-.023,.689,.295,.273,.008,.012,paper,.01,.08);
        });
      }else if(rnd()>.81){
        // Bags tucked under the seat or hung over the rear rail.
        if(row===6)schoolbag(k,x+dx,.463,z+dz+.331,a,paintBag(rnd));
        else schoolbag(k,x,.062,z+.063,a,paintBag(rnd));
      }
      if((i+variant)%13===4){
        const xx=x+Math.sign(d)*.295;
        box(xx,.465,z+.016,.025,.274,.235,'#dde6e8');
        for(let l=0;l<4;l++)box(xx+d*.015,.384+.052*l,z+.01,.007,.011,.211,'#7d9fba');
        box(xx,.617,z+.041,.021,.048,.037,'#566476');
      }
    }
    for(const c of [0,2]){
      const x=d*(xs[c]+xs[c+1])*.5;
      rect(x,rowZ(3)+.267,(xs[c+1]-xs[c])+.639,6.66,1.025);
    }
  }
}
function paintBag(rnd){return fabric[Math.floor(rnd()*fabric.length)]}


function succulent(k,x,y,z,style){
  const color=['#e4d4b1','#84cdbe','#b77753','#e5e9e5'][style%4];
  k.cyl(x,y+.061,z,.1,.07,.122,color,10);
  k.cyl(x,y+.124,z,.105,.105,.019,color,10);
  k.cyl(x,y+.135,z,.096,.087,.009,'#6f5940',10);
  for(let i=0;i<8;i++){
    const a=i*2.4+style*.5,d=.072-i*.007;
    const X=x+d*Math.sin(a),Z=z+d*Math.cos(a);
    k.ball(X,y+.159+.012*i,Z,.044,.044+.008*i,.035,['#608865','#88a769','#9abb80','#99bc95'][i%4]);
  }
}
// The 2022 Hunan Normal University field notes identify the workshop in
// Baopu 102. The seating and chalkboards below depict that seminar setup.
function woodPanels(c,w,h){
  const count=Math.max(1,Math.round(w/h*1.25)),rnd=randomStream(1898);
  const {paint,line}=art(c,w,h,100*count,110);
  const W=count*100;
  paint(0,0,W,110,gradient(c,0,0,0,110,['#b17b4b','#d7a66b','#c38d53','#b0804f']));
  for(let i=0;i<count*84;i++){
    const x=rnd()*W;
    line([x,0,x+.17,36,x-.03,66,x+.35,110],i%2?'#713d1719':'#fff3cb1e',.25+rnd()*1.5);
  }
  for(let i=1;i<count;i++)line([i*100,0,i*100,110],'#60422f9e',.71);
  line([0,83,W,83],'#60422f89',.69);
}

const meetingNotes=byVariant((c,w,h,id)=>{
  const {paint,line,text,dot}=art(c,w,h,840,468);
  const rng=randomStream(216+id);
  paint(0,0,840,468,gradient(c,0,0,28,468,['#8dc5b8','#397d73','#225853','#204a49']));
  for(let j=0;j<80;j++){
    const x=rng()*960-120,y=rng()*490;
    line([x,y,x+122+rng()*45,y-6+rng()*40],j%3?'#dcf7df09':'#112c280a',25+rng()*26);
  }
  for(const x of [165,584]){
    const glow=c.createRadialGradient(x,0,6,x,0,236);
    glow.addColorStop(0,'#fffce086');glow.addColorStop(1,'#e1fffc00');
    paint(x-240,0,480,240,glow);
  }
  const chalk=(x,y,s,size,color='#e4f1d9',a=-.014)=>{
    c.save();c.translate(x,y);c.rotate(a);
    for(const ch of s){
      c.save();c.rotate((rng()-.5)*.142);c.globalAlpha=.814+rng()*.16;
      c.scale(1,.985+rng()*.03);
      text(0,(rng()-.5)*.08*size,ch,size,color,hand,'left',400);
      const d=c.measureText(ch).width;c.restore();c.translate(d*1.023,0);
    }
    c.restore();
  };
  if(id===0){
    chalk(112,238,'备 课 会',151,'#e7fbf0',-.038);
    line([450,366,580,363],'#e0f3e8',2);
    chalk(582,365,'高一历史组',37,'#edf9e6');
  }else{
    chalk(54,112,'研讨安排',41);
    const lines=['1  教材研读  ·  单元线索与重点','2  课例交流  ·  如何读懂一则史料','3  小组磨课  ·  从设问到课堂讨论','4  课后整理听课记录，互相交流'];
    lines.forEach((s,i)=>chalk(61+rng()*6,167+47*i,s,31,'#e5f1e0',.001-rng()*.018));
    chalk(58,387,'离开教室请带好资料，关好门窗。',29,'#e4f1d9');
  }
  flecks(c,840,468);
},2);

function meetingBoard(k){
  const {box,sign,cyl,rect,beam}=k;
  const r=randomStream(9231);
  box(0,1.933,-5.782,9.58,1.891,.023,'#f8f6e9');
  sign(0,.51,-5.764,9.58,.91,woodPanels,{res:896});
  box(0,.979,-5.744,9.57,.038,.072,'#523e35');
  box(0,1.828,-5.69,6.341,1.783,.113,'#495156');
  box(0,1.837,-5.625,1.835,1.675,.016,'#161d24');
  for(const d of [-1,1]){
    box(1.616*d,1.832,-5.597,3.143,1.784,.122,'#c2c4ba');
    sign(1.616*d,1.832,-5.528,3.085,1.726,meetingNotes[d===1?1:0],{res:968});
    box(1.616*d,.949,-5.491,3.149,.041,.17,'#aab5af');
    box(1.616*d,.977,-5.405,3.138,.03,.021,trim);
    for(let n=0;n<5;n++)box(d*(2.492-.102*n),.98,-5.5+r()*.055,.074,.017,.019,[paper,'#eed7bd','#eca9aa'][n%3],.16*n);
    box(d*.937,1.014,-5.442,.204,.079,.088,'#3d5c77');
    box(d*.937,1.055,-5.442,.196,.022,.084,'#c0dbeb');
    box(d*2.827,2.967,-5.663,.352,.335,.216,'#2a303e');
    sign(d*2.827,2.967,-5.553,.349,.33,grille,{res:128});
    box(d*2.101,2.952,-5.754,1.519,.022,.037,'#bdbbad');
  }
  box(0,3.28,-5.769,.978,.661,.046,'#aa3330');
  sign(0,3.28,-5.74,.963,.642,flag,{res:256});
  [-2.102,-1.122,1.122,2.102].forEach((x,i)=>{
    sign(x+.021,3.258,-5.781,.72,.702,'朴实沉毅'[i],{bg:null,fg:'#7e8180',font:'STXingkai',weight:500,pad:0,res:216});
    sign(x,3.277,-5.755,.72,.702,'朴实沉毅'[i],{bg:null,fg:'#102047',font:'STXingkai',weight:500,pad:0,res:216});
  });
  box(-2.094,2.921,-5.656,.544,.456,.093,'#744633');
  sign(-2.094,2.921,-5.603,.539,.447,clocks[0],{res:256});
  for(const [x,y,last] of [[-4.053,2.538,'事'],[-3.601,1.974,'毕']]){
    sign(x,y,-5.758,.327,.367,'今日',{font:'STXingkai',fg:'#923330',vertical:true,bg:null,weight:500,pad:0,res:134});
    sign(x,y-.381,-5.757,.458,.466,last,{font:'STXingkai',fg:'#923330',bg:null,weight:500,pad:0,res:176});
  }
  box(-3.431,3.047,-5.697,.384,.241,.152,'#f1eddd');
  box(-3.426,3.043,-5.61,.146,.029,.022,'#aca99f');
  beam(-3.258,3.048,-5.712,-3.116,2.985,-5.69,.009,steel);
  beam(-3.116,2.985,-5.69,-3,3.04,-5.703,.009,steel);
  box(3.971,1.946,-5.706,.405,.479,.137,'#aeaaa1');
  box(3.971,1.946,-5.618,.34,.409,.04,'#d5cdbc');
  for(const x of [-.075,0,.075])box(3.971+x,1.946,-5.588,.048,.084,.029,'#545353');
  // Nested sky-blue stools sit immediately to the right of the green board.
  for(let i=0;i<12;i++){
    const y=.33+.066*i,d=.325+.001*(11-i);
    box(3.388,y,-5.164,d,.059,d,'#4d9bdd');
    box(3.388,y-.019,-4.999,d+.012,.028,.027,'#3f7ebe');
    if(i<11)for(const s of [-1,1])box(3.388+.13*s,y+.044,-5.06,.052,.048,.134,'#478ac7');
    else box(3.388,y+.033,-5.164,.079,.01,.029,'#3879ae');
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=3.388+.133*sx,z=-5.164+.133*sz;
    box(x,.164,z,.058,.328,.062,'#3d83c6');
    box(x,.301,z,.081,.057,.077,'#457ca9');
  }
  rect(3.388,-5.164,.361,.357,1.118);
  // Keep the exposed left corner of the lectern clear for the recorder.
  box(0,.446,-4.979,1.638,.884,.6,'#d7a169');
  box(0,.067,-4.979,1.668,.087,.625,'#986d44');
  sign(0,.475,-4.674,1.62,.749,woodPanels,{res:352});
  box(0,.882,-4.979,1.713,.109,.679,'#bd8350');
  box(0,.948,-4.979,1.747,.036,.685,'#dfac74');
  box(0,.989,-5.306,1.739,.049,.032,'#c59256');
  for(const d of [-1,1])box(d*.851,.991,-4.979,.041,.053,.654,'#c59256');
  for(let n=0;n<4;n++)textbook(k,.57,.968+n*.025,-5.081,-.031+n*.023,n+1,n===3);
  box(.087,1.035,-5.045,.264,.134,.099,'#d7dddd');
  box(.087,1.114,-5.045,.254,.022,.097,'#7ca0b7');
  cyl(.305,1.051,-4.785,.043,.041,.172,'#edf2df',9);
  cyl(.305,1.146,-4.785,.019,.016,.022,'#94aaa6',9);
  box(.318,1.166,-4.785,.06,.013,.02,paper);
  rect(0,-4.979,1.755,.709,1.169);
}

function meetingDesks(k){
  const rnd=randomStream(2110),{box,sign,rect,local}=k;
  const n=workshopRows.reduce((n,row)=>n+row.count,0),seat=furniture(k,false,n);
  let i=0;
  for(const row of workshopRows){
    const {x,dx,a,count,first}=row;
    for(let j=0;j<count;j++){
      const z=first+.647*j;
      seat(i++,x,z,dx,(rnd()-.5)*.041,a+(rnd()-.5)*.12,a);
      if(Math.abs(x)<1&&j!==1)continue;
      local(x,0,z,a,()=>{
        if(rnd()<.67){
          const angle=(rnd()-.5)*.216;
          box(-.017,.793,.032,.331,.006,.233,'#ded4c0',angle);
          sign(-.017,.797,.032,.327,.232,notebook,{rx:-half,ry:angle,res:112});
          box(.049,.807,.075,.125,.01,.012,rnd()<.73?ink:blue,angle+.409);
        }else if(rnd()<.55)textbook(k,.073,.792,.023,.032+rnd()*.163,1,true);
        if(rnd()<.43)bottle(k,-.217,.79,-.124,rnd);
        else if(rnd()<.31){
          k.cyl(.21,.845,-.104,.038,.031,.105,paper,9);
          k.cyl(.21,.896,-.104,.035,.03,.005,'#947158',9);
        }
        if(rnd()<.27){
          box(.102,.618,.039,.265,.023,.247,'#f5eee2');
          box(.118,.641,.051,.221,.021,.266,paintBag(rnd));
        }
      });
    }
    rect(x+dx*.577,first+.647*(count-1)*.5,.903,count*.647-.008,1.016);
  }
}

const wallCards=byVariant((c,w,h,side)=>{
  const {paint,line,text}=art(c,w,h,320,423);
  paint(0,0,320,423,'#263852');paint(6,6,308,411,'#fffbec');
  if(!side){
    paint(17,19,71,15,'#b62d20');
    text(160,99,'社会主义核心价值观',28,'#be3324',kai,'center');
    ['富强  民主  文明  和谐','自由  平等  公正  法治','爱国  敬业  诚信  友善'].forEach((v,i)=>text(160,182+i*50,v,21,'#7f4e39',kai,'center'));
  }else{
    text(160,62,'中小学生守则',27,ink,kai,'center');
    ['爱党爱国爱人民','好学多问肯钻研','勤劳笃行乐奉献','明礼守法讲美德','孝亲尊师善待人','诚实守信有担当','自强自律健身心','珍爱生命保安全','勤俭节约护家园'].forEach((s,i)=>{
      const y=109+i*29;
      text(67,y,(i+1)+'.    '+s,18,'#4b493e',kai);
      line([57,y+13,251,y+13],'#cbc7bc',.65);
    });
  }
  paint(5,369,310,48,'#233f72');text(160,394,'长 沙 市 长 郡 中 学',17,paper,sans,'center');
},2);

const rollerLengths=[.34,.75,.61,1.057,.58,.29,.914,.53,.68];
// Use the same heights for each half of each blind in both detail levels.
export function rollerDrop(i,side,variant,corridor,baopu,seminar){
  if(seminar)return corridor?.112:1.42+(i%2)*.279;
  const n=2*i+variant+(side>0?1:0)+(corridor?0:3);
  return rollerLengths[n%rollerLengths.length]*(baopu&&corridor?.3:1);
}
function windows(k,dir,variant,baopu,seminar){
  const {box,cyl,sign,rect,local}=k;
  const corridor=dir===-1;
  const ranges=corridor?[[-5.8,-4.825],[-3.175,3.725],[5.375,5.8]]:[[-5.8,5.8]];
  const bays=corridor?[[-1.485,2.95],[2.016,2.95]]:[[-3.76,3.12],[0,3.12],[3.76,3.12]];
  const color='#e5ddc6';
  // Local x is horizontal along the window, positive z faces into the classroom.
  local(dir*4.9,0,0,-dir*half,()=>{
    for(const [u,v] of ranges){
      const x=dir*(u+v)/2,w=v-u;
      rect(x,0,w,.2,3.8);
      box(x,.51,0,w,1.02,.2,tile);
      box(x,3.504,0,w,.592,.2,porcelain);
      box(x,.06,.114,w,.115,.032,'#765e51');
      sign(x,.567,.102,w,.895,tileFinish,{res:w>7?768:384});
      box(x,1.009,.038,w,.048,.271,'#ae9d87');
      if(seminar){
        sign(x,.529,.139,w,.907,woodPanels,{res:w>4?768:192});
        box(x,.978,.137,w,.032,.046,'#594637');
      }
      let prev=u;
      for(const [center,width] of bays.filter(([z])=>z>=u&&z<=v)){
        const a=center-width/2;
        if(a>prev){
          const xx=dir*(a+prev)/2;
          box(xx,2.116,0,a-prev,2.212,.2,tile);
          sign(xx,2.117,.103,a-prev,2.174,tileFinish,{res:256});
        }
        prev=center+width/2;
      }
      if(v>prev){
        const xx=dir*(v+prev)/2;
        box(xx,2.116,0,v-prev,2.212,.2,tile);
        sign(xx,2.117,.103,v-prev,2.174,tileFinish,{res:256});
      }
    }
    if(corridor){
      for(const z of [-4,4.55]){
        const x=-z;
        box(x,3.175,0,1.65,.052,.189,frame);box(x,3.496,0,1.65,.604,.2,porcelain);
        const lintel=seminar?2.623:2.346;
        box(x,lintel,0,1.65,.058,.195,frame);
        if(seminar){
          for(let i=0;i<8;i++)box(x+(i-3.5)*.20,2.902,0,.016,.514,.018,frame);
        }else{
          // Upper ventilation grille with a row of diamond motifs.
          for(const y of [2.611,2.901])box(x,y,0,1.65,.019,.023,frame);
          for(let i=0;i<9;i++){
            const u=x+(i-4)*.181;
            box(u,2.497,0,.016,.257,.018,frame);
            box(u,3.033,0,.016,.263,.018,frame);
            for(const dx of [-1,1])for(const dy of [-1,1])
              k.beam(u,2.756+dy*.146,0,u+dx*.09,2.756,0,.007,frame,5);
          }
        }
        for(const s of [-1,1]){
          box(x+.85*s,1.603,0,.049,3.206,.199,frame);
          box(x+.873*s,1.605,.108,.074,3.20,.023,'#6c7a7e');
        }
        rect(x,0,1.65,.202,3.8-lintel+.032,lintel-.028);
        // Six stamped panels and the narrow lever seen in the December 2025
        // classroom photograph. Both leaves stay swung into the classroom.
        const s=Math.sign(z),pivot=x+s*.817,height=lintel-.046;
        local(pivot,0,0,s*(seminar?.274:.074),()=>{
          const X=0;
          const face=seminar?'#986842':'#41657b',rim=seminar?'#bb8a59':'#6e8a98';
          const shade=seminar?'#614027':'#294454',depth=.809;
          box(X,.014+height*.5,.429,.056,height,depth,face);
          const panels=seminar?[[.478,.669],[1.291,.668],[2.096,.663]]:[[.335,.397],[1.173,.984],[1.984,.269]];
          for(const [y,H] of panels){
            for(const z of seminar?[.427]:[.247,.588]){
              const w=seminar?.624:.261;
              box(X,y,z,.063,H,w,shade);
              box(X,y-.004,z-.004,.068,H-.037,w-.038,rim);
              box(X,y+.006,z,.072,H-.069,w-.069,face);
            }
          }
          box(X,height-.018,.426,.063,.021,.795,rim);
          box(X,.043,.429,.064,.044,.797,shade);
          for(const y of [.234,1.221,height-.221]){
            cyl(X+s*.031,y,.074,.014,.014,.136,steel,8);
            for(const d of [-1,1])cyl(X+s*.031,y+d*.066,.074,.016,.016,.016,trim,8);
          }
          box(X,1.068,.754,.083,.213,.071,steel);
          for(const d of [-1,1]){
            const x0=X+d*.068;
            cyl(x0,1.112,.754,.023,.023,.067,trim,10,0,0,half);
            box(X+d*.107,1.112,.693,.021,.024,.144,trim);
            cyl(X+d*.047,1.027,.754,.016,.016,.015,dark,9,0,0,half);
          }
          for(let j=0;j<3;j++)rect(X,.181+j*.256,.084,.266,height);
        });
      }
      if(seminar){
        ['静能生慧','勤能补拙'].forEach((s,i)=>sign(-.371+i*.174,2.158,.127,.164,.778,s,{fg:'#192440',font:'STXingkai',vertical:true,bg:null,pad:.042,res:192}));
      }else{
        sign(-.281,2.273,.129,.49,.673,wallCards[1],{res:351});
        sign(5.281,2.231,.122,.661,.871,wallCards[0],{res:377});
      }
    }
    for(let i=0;i<bays.length;i++){
      const [z,w]=bays[i];
      local(z*dir,0,0,0,()=>{
        box(0,3.197,.001,w,.063,.138,frame);
        box(0,1.067,.006,w,.072,.151,frame);
        box(0,1.563,.016,w,.082,.12,frame);
        box(0,2.779,.004,w,.051,.108,frame);
        for(const side of [-1,1]){
          box(side*(w*.5-.026),2.123,.006,.052,2.193,.139,frame);
          box(side*(w*.253),2.168,.017,.044,1.207,.09,frame);
        }
        box(0,2.119,.017,.071,2.102,.116,frame);
        box(-.021,2.121,.081,.014,2.099,.014,'#889295');
        box(.787,2.037,.078,.028,.151,.062,steel);
        box(.788,1.982,.123,.026,.064,.043,'#a6a8a2');
        // Independent half-width fabric rollers, as in the Changjun classrooms.
        for(const side of [-1,1]){
          const cx=side*w*.246,span=w*.488;
          const drop=rollerDrop(i,side,variant,corridor,baopu,seminar);
          cyl(cx,3.203,.133,.046,.046,span,'#e6e4d9',8,0,0,half);
          for(const d of [-1,1])box(cx+d*(span/2-.025),3.199,.136,.019,.115,.108,frame);
          box(cx,3.14-drop/2,.113,span-.02,drop,.016,'#e7e6da');
          if(drop>.46)sign(cx,3.14-drop/2,.124,span-.028,drop,roller,{res:320});
          box(cx,3.144-drop,.12,span,.027,.041,'#cee0e0');
          const px=cx+side*(span/2-.012);
          box(px,2.39,.116,.007,1.53,.01,'#eeead9');
          box(px-.009*side,2.39,.126,.006,1.53,.01,'#c9c0b0');
          cyl(px,1.635,.121,.011,.011,.042,trim,6);
        }
        if(!seminar&&(i+variant)%2===0){
          box(.813,1.038,.157,.73,.051,.147,color);
          succulent(k,.63,1.065,.139,i+variant);succulent(k,.93,1.065,.139,2+i+variant);
        }
      });
    }
    if(!corridor&&baopu&&!seminar){
      sign(1.88,2.223,.129,.519,.694,wallCards[0],{res:256});
      sign(-1.88,2.25,.129,.518,.559,timetable,{res:256});
    }else if(!corridor&&!baopu){
      const poems=[['不敢高声语','恐惊读书人'],['纸上得来终觉浅','绝知此事要躬行']];
      for(const side of [-1,1]){
        const words=poems[side>0?0:1];
        for(let i=0;i<2;i++){
          sign(side*1.88+.125-i*.25,2.186,.119,.224,1.445,words[i],
            {fg:'#153d82',font:'STXingkai',weight:500,vertical:true,tracking:.065,pad:.03,bg:null,res:384});
        }
      }
    }
  });
}

const porcelain='#f9f6e8';
function shell(k,variant,view,baopu,seminar,reversed,glass){
  const {box,sign,rect}=k;
  sign(0,0,0,9.986,11.986,floorArt[seminar?2:reversed?1:0],{rx:-half,ry:reversed?PI:0,res:1000});
  box(0,1.9,-5.9,10,3.8,.2,porcelain);rect(0,-5.9,10,.2,3.8);
  sign(0,1.513,-5.796,9.59,2.985,tileFinish,{res:640});
  box(0,.057,-5.77,9.598,.112,.055,'#705849');
  box(0,1.9,5.9,10,3.8,.2,porcelain);rect(0,5.9,10,.2,3.8);
  sign(0,1.515,5.796,9.59,2.985,tileFinish,{ry:PI,res:640});
  box(0,.068,5.77,9.598,.129,.051,'#705849');
  if(view)courtyard(k,variant);
  windows(k,-1,variant,baopu,seminar);windows(k,1,variant,baopu,seminar);
  box(0,3.755,0,9.61,.089,11.61,'#f6f7ef');
  for(const z of [-3.482,.235,3.881]){
    box(0,3.634,z,9.618,.157,.244,'#f0efe8');
    box(0,3.557,z,9.626,.013,.255,'#d7d8cf');
  }
  if(!glass)return;
  // Subtle pane reflections do not block the exterior light.
  const panes=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    color:'#c0e0ef',transparent:true,opacity:.104,depthWrite:false,side:T.DoubleSide
  }),5);
  let n=0;
  for(const d of [-1,1]){
    const a=d===-1?[-1.485,2.016]:[-3.76,0,3.76];
    for(const z of a)panes.setMatrixAt(n++,new T.Matrix4().makeRotationY(half).scale(new T.Vector3(a.length===2?2.95:3.12,2.11,1)).setPosition(d*4.87,2.115,z));
  }
  k.add(panes);
}


const displayMaps=[];
// Classroom materials visibly pinned to a corkboard at the rear of the
// room in the 2024 CCNU practicum photographs. Use original classroom work.
function corkBoard(c,w,h){
  const {paint,dot,line,text}=art(c,w,h,1176,348),rng=randomStream(517);
  paint(0,0,1176,348,'#b7865f');
  for(let j=0;j<13532;j++)dot(rng()*1176,rng()*348,.28+rng()*1.38,rng()>.5?'#32201655':'#ffdd9a88');
  text(564,36,'郡 园    ·    这 一 周',34,'#f8f2cb',hand,'center');
  for(let j=0;j<3;j++){
    const x=21+j*106,y=60+rng()*11;
    paint(x+3,y+4,97,141,'#75523599');
    paint(x,y,97,141,paper);
    for(let i=0;i<12;i++)line([x+6,y+22+i*9,x+89,y+22+i*9],'#655e5a55',.84);
    for(let i=0;i<6;i++)line([x+8+i*16,y+22,x+8+i*16,y+121],'#60556169',.76);
    text(x+49,y+12,['课程表','值日表','答疑安排'][j],12,ink,sans,'center');
    for(let i=0;i<46;i++)paint(x+10+(i%5)*16,y+24+(i/5|0)*9,rng()*9+4,3,'#3644559e');
    dot(x+47,y+4,3.4,'#c22f2a');
  }
  for(let i=0;i<12;i++){
    const x=805+(i%4)*86+rng()*8,y=43+(i/4|0)*91+rng()*11;
    c.save();c.translate(x,y);c.rotate((rng()-.5)*.287);
    paint(3,4,77,74,'#79533491');paint(0,0,77,74,['#cce8dd','#fffbe9','#f1eef3'][i%3]);
    paint(5,6,67,49,gradient(c,0,6,0,54,['#89b2c6','#e5e9d8','#9cb379']));
    for(let j=0;j<9;j++){
      const X=8+j*7;
      dot(X,23+rng()*9,3.5,'#483d37');
      paint(X-3,30,6,12,rng()>.42?'#324959':'#e2e2d2');
      paint(X-2.5,42,5,10,'#3b4658');
    }
    line([12,64,56,64],'#465467ab',2);dot(36,3,3,'#c33131');c.restore();
  }
  c.save();c.translate(352,77);c.rotate(-.017);
  paint(4,4,424,223,'#71443789');paint(0,0,424,223,'#dee8da');
  for(let i=0;i<9;i++)line([i*51+8,8,i*51+8,213],'#7995ab66',1);
  for(let i=0;i<5;i++)line([8,i*49+11,416,i*49+11],'#7995ab66',1);
  text(209,26,'湘江两岸',23,ink,hand,'center');
  line([75,219,87,189,130,159,134,135,181,118,255,111,312,81,339,31,350,6],'#85afc8',22);
  line([82,219,89,192,134,162,137,138,183,123,259,114,313,82,345,32,351,7],'#b3d5db',4);
  for(const [x,y,s] of [[73,114,'岳麓山'],[180,80,'橘子洲'],[261,153,'天心阁'],[199,171,'长郡']]){
    dot(x,y,4.4,'#a53737');text(x+7,y,s,14,'#32443b',kai);
  }
  for(const x of [11,413])dot(x,8,4,'#94362f');
  c.restore();
  for(let j=0;j<6;j++){
    const x=22+j*51,y=244+rng()*15;
    paint(x+2,y+2,47,49,'#794334a1');paint(x,y,47,49,['#ffe997','#f7bd96','#d7ee9f','#ffd4b7'][j%4]);
    for(let i=0;i<4;i++)paint(x+6,y+9+i*7,16+rng()*17,2,'#564e4a7a');
  }
}

function centralBoard(c,w,h){
  const rnd=randomStream(257),{paint,line,text}=art(c,w,h,722,440);
  paint(0,0,722,440,gradient(c,15,0,130,440,['#488983','#306660','#245a56','#1b4446']));
  for(let i=0;i<84;i++){
    const x=rnd()*708,y=rnd()*424;
    line([x-111,y,x-87,y+11,x,y-6],i%2?'#c8dbca09':'#182e3811',rnd()*34+12);
  }
  for(const [i,s] of ['二次函数的图像与性质','y = ax² + bx + c    (a ≠ 0)','对称轴   x = − b / 2a','①  a > 0     开口向上','②  a < 0     开口向下'].entries()){
    c.save();c.translate(36,57+i*64);c.rotate((rnd()-.5)*.018);
    text(0,0,s,i?27:34,i===0?'#f8edb6':'#d9eee2',hand);c.restore();
  }
  line([374,285,688,285,677,278],'#f5f0d3',2);
  line([510,389,510,82,505,91],'#f4eecf',2);
  const points=[];
  for(let i=-18;i<=18;i++)points.push(537+i*6,340-i*i*.645);
  line(points,'#e8f0d1',2.46);
  line([537,337,537,286],'#ede5ad',1.84);
  text(670,307,'x',21,paper,hand);text(492,89,'y',26,paper,hand);
}

function lessonBoard(k,id,variant,baopu,closed,reversed){
  const {box,cyl,beam,sign,rect}=k;
  const aluminum='#c0c8c8',wood='#b27d47';
  // A wall screen between sliding green boards. The metal rails sit proud
  // of the screen, with two chalkboard lights suspended in front.
  box(0,1.74,-5.711,8.81,1.68,.153,'#2c3e47');
  for(const side of [-1,1]){
    const x=side*2.85;
    box(x,1.74,-5.603,3.01,1.671,.104,aluminum);
    sign(x,1.74,-5.544,2.951,1.608,boards[id+(side>0?6:0)],{res:768});
    box(side*4.356,1.74,-5.541,.029,1.67,.036,trim);
    box(side*1.348,1.737,-5.542,.026,1.672,.033,trim);
    for(const y of [1.035,2.44])cyl(side*1.351,y,-5.522,.014,.014,.014,steel,8,0,half);
    box(side*2.852,.899,-5.502,3.084,.045,.177,aluminum);
    box(side*2.852,.935,-5.414,3.08,.031,.019,trim);
    box(x+.186,.953,-5.511,.165,.063,.073,steel);
    box(x+.186,.984,-5.511,.157,.023,.066,'#e0b587');
    for(let n=0;n<6;n++)box(x-.39+n*.098,.936,-5.526,.077,.018,.015,[paper,'#ffffa5','#ffb9be'][n%3],.09*n);
    box(side*2.902,2.797,-5.704,.385,.357,.189,'#323139');
    sign(side*2.902,2.797,-5.603,.38,.349,grille,{res:160});
    box(side*2.902,2.791,-5.69,.44,.035,.064,'#333745');
    for(let q=0;q<2;q++){
      const X=side*(.91+q*.939);
      // Thin cable channel across the ceramic tile join.
      box(X,2.995,-5.766,1.258,.018,.022,trim);
    }
  }
  box(0,1.734,-5.647,2.693,1.644,.082,'#202831');
  if(closed){
    box(0,1.739,-5.572,2.694,1.675,.078,aluminum);
    sign(0,1.74,-5.527,2.66,1.608,centralBoard,{res:771});
    box(0,.899,-5.505,2.707,.044,.182,aluminum);
    box(0,.935,-5.418,2.708,.022,.018,trim);
  }else{
    const map=displayMaps[id]??=textureFor(canvas(768,432,screenArt[id]));
    const display=new T.Mesh(new T.PlaneGeometry(2.6,1.463),new T.MeshBasicMaterial({map,color:'#e5ebf1'}));
    display.position.set(0,1.757,-5.596);k.add(display);
    box(0,.977,-5.59,2.68,.064,.019,'#42474d');
    box(1.169,.981,-5.579,.042,.015,.008,'#65da9f');
  }
  if(baopu){
    box(3.735,2.882,-5.735,.926,.414,.062,'#55211b');
    sign(3.735,2.882,-5.696,.917,.398,'珍惜时间',{bg:'#b2322a',fg:paper,font:'KaiTi',pad:.058,res:192});
  }else{
  box(.472,2.793,-5.749,.54,.425,.085,'#593b32');
  sign(.472,2.793,-5.701,.536,.416,clocks[id],{res:240});
  }
  box(0,3.298,-5.778,.911,.618,.037,'#aa3330');
  sign(0,3.298,-5.755,.899,.599,flag,{res:256});
  const chars='朴实沉毅';
  [-2.368,-1.309,1.309,2.368].forEach((x,i)=>{
    sign(x+.012,3.265,-5.786,.687,.664,chars[i],{bg:null,fg:'#858786',font:'STXingkai',weight:500,pad:0,res:256});
    sign(x,3.286,-5.763,.687,.664,chars[i],{bg:null,fg:'#112c73',font:'STXingkai',weight:500,pad:0,res:256});
  });
  if(!baopu&&variant%3===1)sign(-.672,2.793,-5.777,1.325,.323,'沉浸式学习',{font:'STXingkai',weight:500,bg:paper,tracking:.112,res:320});
  sign(4.614,1.76,-5.774,.285,.583,'值日',{font:'KaiTi',vertical:true,bg:paper,fg:'#a93635',res:128});
  // The low plywood rostrum and its simple light-oak media lectern.
  box(0,.047,-5.151,6.67,.093,1.214,'#966539');
  box(0,.105,-5.151,6.69,.029,1.225,'#e3b784');
  for(let i=0;i<12;i++)box(-3.23+i*.594,.121,-5.151,.009,.003,1.188,'#956535');
  box(0,.518,-4.979,1.637,.799,.608,wood);
  box(0,.168,-4.979,1.693,.117,.637,'#815734');
  box(0,.904,-4.979,1.765,.084,.697,'#916034');
  box(0,.948,-4.979,1.747,.036,.685,'#d39b5a');
  for(let n=0;n<19;n++)box((n-9)*.081,.539,-4.671,.076,.617,.019,n%2?'#c58b4e':'#c99258');
  for(const s of [-1,1]){
    box(s*.769,.527,-4.66,.06,.633,.042,'#946135');
    box(s*.788,.836,-4.638,.035,.057,.015,'#c7c9c5');
  }
  const r=randomStream(2351+variant*23);
  for(let i=0;i<3;i++)textbook(k,-.611,.967+i*.026,-5.143,-.043+i*.015,(id+i)%6,i===2);
  box(.059,.979,-4.905,.446,.028,.184,'#51595f');
  box(.065,.996,-4.91,.346,.01,.109,'#333844');
  for(let j=0;j<3;j++)box(.064,1.004,-4.951+.034*j,.314,.007,.008,'#5f666b');
  bottle(k,.72,.974,-5.06,r);
  for(let j=0;j<2;j++){
    box(.396+j*.112,1.062,-4.903,.097,.182,.092,paper);
    box(.396+j*.112,1.087,-4.855,.091,.056,.006,j?'#40887d':'#ba6353');
  }
  cyl(-.289,.987,-5.133,.055,.06,.026,dark,9);
  beam(-.289,1.002,-5.133,-.267,1.216,-5.13,.008,dark);
  beam(-.267,1.216,-5.13,-.218,1.253,-5.228,.019,dark);
  rect(0,-5,1.777,.721,1.19);
  // The front corner white bookcase has visibly different reference books on each shelf.
  // This bookcase belongs by the outside window, clear of the front door.
  const X=reversed?-3.989:3.989;
  box(X,.654,-5.53,1.186,1.304,.382,'#d9d5bd');
  for(let j=0;j<3;j++){
    const y=.077+j*.392;
    box(X,y+.185,-5.328,1.044,.349,.02,'#754e37');
    for(let n=0;n<15;n++){
      const h=.215+r()*.103;
      const px=X-.458+n*.065;
      box(px,y+h/2+.019,-5.227,.055,h,.186,palette[(id+n+j)%9]);
      box(px,y+.105,-5.125,.041,.037,.03,paper);
    }
  }
  succulent(k,X-.36,1.31,-5.458,1);
  for(let j=0;j<4;j++)textbook(k,X+.276,1.312+j*.025,-5.482,j*.028,(id+j)%6);
  rect(X,-5.39,1.17,.721,1.68);
}

function equipment(k,variant,baopu,seminar){
  const {box,cyl,anim,add}=k;
  const lamps=[];
  function lamp(x,y,z,width,depth){
    for(const s of [-1,1]){
      const X=x+(width>depth?width*.39*s:0),Z=z+(depth>width?depth*.39*s:0);
      cyl(X,(3.71+y)*.5,Z,.008,.008,3.71-y,trim,6);
      cyl(X,3.694,Z,.029,.026,.036,'#a6afad',7);
    }
    box(x,y,z,width,.053,depth,'#c5cdcd');
    lamps.push(new T.Matrix4().compose(new T.Vector3(x,y-.035,z),new T.Quaternion(),new T.Vector3(width-.042,.017,depth-.03)));
  }
  for(const z of [-2.743,.564,3.456])for(const x of [-2.958,0,2.958]){
    lamp(x,3.269,z,.307,1.39);
  }
  if(baopu)for(const d of [-1,0,1])lamp(d*2.105,2.819,-5.371,1.682,.112);
  else for(const d of [-1,1])lamp(d*1.697,2.859,-5.371,1.655,.118);
  const panels=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:'#fffcef'}),lamps.length);
  lamps.forEach((m,i)=>panels.setMatrixAt(i,m));add(panels);
  const hubs=[];
  for(const z of [-1.128,2.013])for(const x of [0]){
    hubs.push([x,z]);
    cyl(x,3.636,z,.105,.082,.125,'#e3e4dc',11);
    cyl(x,3.388,z,.018,.014,.391,'#848d8b',7);
    cyl(x,3.144,z,.12,.093,.107,'#d5d6c7',14);
    cyl(x,3.102,z,.09,.062,.057,'#babaaa',12);
  }
  const blades=new T.InstancedMesh(new T.BoxGeometry(.667,.018,.117),new T.MeshLambertMaterial({color:'#e4e5d9'}),hubs.length*3);
  const m=new T.Matrix4(),blade=new T.Matrix4().makeRotationX(-.16).setPosition(.403,0,0);
  const spin=t=>{
    for(let n=0;n<hubs.length;n++){
      const [x,z]=hubs[n];
      for(let i=0;i<3;i++){
        m.makeRotationY(i*PI*2/3+t*(1.806+n*.096)+n+variant).setPosition(x,3.137,z).multiply(blade);
        blades.setMatrixAt(n*3+i,m);
      }
    }
    blades.instanceMatrix.needsUpdate=true;
  };
  spin(0);
  blades.boundingSphere=new T.Sphere(new T.Vector3(0,3.14,.56),3.15);add(blades);anim(spin);
  // Wall-mounted air conditioner, conduit and grille.
  k.local(0,0,0,baopu?PI:0,()=>{
  for(const s of [-1,1]){
    const x=4.55,z=s*3.694;
    box(x,3.468,z,.422,.375,1.476,'#e4e9e0');
    box(x-.22,3.39,z,.043,.081,1.387,steel);
    box(x-.24,3.359,z,.106,.019,1.34,'#d7e3dc',0,0,-.156);
    box(x-.218,3.506,z+.443,.048,.051,.18,'#537978');
    box(x+.161,3.548,z+s*.923,.085,.081,.612,'#b7bcbb');
  }
  });
}


function backWall(k,variant,baopu,seminar,modern){
  const {box,sign,rect,local}=k;
  const rng=randomStream(962+variant);
  local(0,0,5.79,PI,()=>{
    {
      box(0,2.186,.071,4.987,1.472,.118,'#b5bdba');
      sign(0,2.184,.139,4.89,1.388,modern?corkBoard:chalkFestival,{res:modern?1152:896});
      box(0,1.465,.127,4.981,.05,.173,trim);
      if(modern){
        for(let n=-4;n<=4;n++)sign(n*.53,3.181,.022,.498,.351,reward,{res:191});
      }else sign(0,3.212,.022,4.588,.378,'爱生活  善求知  忧天下  有作为',{bg:null,font:'STXingkai',weight:500,fg:blue,res:672});
    }
    for(const s of [-1,1]){
      const x=3.442*s;
      const W=1.592;
      box(x,.632,.224,W,1.263,.382,'#a7afa9');
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        const X=x+(i-1)*(W-.04)/3,Y=.25+j*.392;
        const condition=(i+j+variant+s+1)%5;
        if(condition===2){
          box(X,Y,.433,.482,.366,.036,'#585d56');
          for(let n=-3;n<=3;n++){
            const H=.201+rng()*.118;
            box(X+n*.061,Y-.185+H/2,.491,.052,H,.133,palette[(n+3+i+j)%palette.length]);
            box(X+n*.061,Y-.126,.559,.043,.033,.012,paper);
          }
        }else{
          box(X,Y,.429,(W-.072)/3,.373,.044,condition?'#c7d1cb':'#b6c7c5');
          box(X+.164,Y,.471,.039,.062,.046,steel);
          box(X,Y+.079,.457,.142,.055,.012,paper);
          for(let l=-1;l<=1;l++)box(X,Y-.091+.022*l,.46,.18,.007,.017,'#909b99');
        }
      }
      if(variant%3===0&&s===1)schoolbag(k,x-.38,1.252,.252,.11,ink);
      else succulent(k,x-.442,1.27,.214,(variant+s+2)%4);
      for(let i=0;i<5;i++)textbook(k,x+.339,1.264+i*.025,.235,i*.047,i);
      rect(x,.261,W,.492,1.55);
      box(x,2.223,.044,1.416,.944,.071,'#9c7750');
      sign(x,2.223,.085,1.37,.89,seminar&&s===1?bulletin:s<0?reward:rearMural,{res:448});
    }
    {
      for(let i=0;i<5;i++){
        const x=-1.835+i*.912;
        box(x,.495,.224,.903,.986,.429,'#dbcaac');
        for(let d=0;d<2;d++){
          box(x-.218+d*.438,.512,.459,.431,.899,.033,'#eee2c5');
          box(x-.049+d*.098,.6,.516,.019,.13,.061,steel);
        }
        if(i%2===0){
          for(let n=0;n<3;n++)textbook(k,x-.147,1.004+n*.025,.268,n*.06,n);
          succulent(k,x+.252,1.004,.226,i);
        }
      }
      rect(0,.25,4.58,.51,1.27);
    }
  });
  {
    // A mop rack and waste bin at the rear, to the right of the blackboard.
    for(let i=0;i<2;i++){
      const x=4.269+i*.231;
      k.beam(x,.123,5.266,x-.08,1.66,5.571,.018,'#a3744f',7);
      box(x,.112,5.237,.217,.13,.135,i?'#448ba5':'#a4805a');
      box(x,.044,5.232,.242,.065,.155,'#615146');
    }
    box(4.342,1.347,5.626,.543,.067,.26,'#74939c');
    rect(4.39,5.464,.512,.452,1.633);
    if(baopu)return;
    box(-4.762,1.877,.262,.074,.603,.495,'#5f7a85');
    sign(-4.72,1.877,.262,.456,.537,timetable,{ry:half,res:320});
  }
}

// The Baopu classroom photographs show the corridor on the right when
// facing the front. Rotate the contents but leave both doorways aligned to
// the common hallway. Z=4.55 is Baopu's front door, Z=-4 the back door.
export function buildLessonRoom(k,variant=0,{views=true,building=0,seminar=false,modern=false,glass=true}={}){
  const baopu=building===1||seminar;
  const v=seminar?0:Math.abs(Math.floor(Number(variant)||0));
  const reversed=baopu||building===3||building===4;
  shell(k,v,views,baopu,seminar,reversed,glass);
  k.local(0,0,0,reversed?PI:0,()=>{
    if(seminar){
      meetingBoard(k);
      meetingDesks(k);
    }else{
      const closed=modern&&v%3===0;
      lessonBoard(k,closed?0:v%6,v,baopu,closed,reversed);
      desks(k,v,baopu,modern);
    }
    equipment(k,v,baopu,seminar);
    backWall(k,v,baopu,seminar,modern);
  });
}
