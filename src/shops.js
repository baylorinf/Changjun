import * as T from 'three';
import { SHOPS } from './street.js';
import { createBike } from './vehicles.js';
import { randomStream } from './kit.js';

// Interiors are interpreted spaces. Facade/name/style IDs belong to the street.
// The playable aisles, the menu artwork and the pickup points share the same plan.
const PI=Math.PI, Q=PI/2, TAU=PI*2, sides=[-1,1];
const {sin,cos,abs,floor,min,max}=Math;
const iron='#304047', coal='#243439', steel='#97acaf', chrome='#d1dada';
const red='#ba3925', orange='#df8140', yellow='#f3bf50', gold='#de9339', green='#35675b';
const wood='#b77948', darkWood='#613f31', oak='#d7a46b', clay='#955238', milk='#fff5de', paper='#f4eddc';
const pencil=['#344e6c','#c75349','#347c89','#edaa46','#64a681','#ef826d','#aa7ba7'];
const wrapping=['#e9d3a0','#d85c46','#e7a646','#619b89','#517eab','#c59087','#d2d8bf','#765a88'];
const number='"Bahnschrift","Arial",sans-serif';
const songs='"STXingkai","华文行楷","KaiTi","Microsoft YaHei",sans-serif';
const sans='"Microsoft YaHei","PingFang SC",sans-serif';
const kinds=['sweet','fruit','noodle','fry','noodle','soy','stationery','tea','griddle','books','mart','roll','photo','noodle','rice','bike','fry','bloom','bread','print'];
// A given store type can have several doors in the street scene. Show the
// opposing row of its alley location, without repeating the active fascia.
const opposing=[
  [10,5,12],[3,2,6],[1,9,0],[13,5,1],[2,7,9],[9,0,2],[1,9,0],[3,17,10],[11,16,1],[2,6,10],
  [1,9,0],[0,2,8],[9,0,2],[5,1,9],[13,3,17],[17,9,12],[0,2,8],[14,11,7],[4,17,15],[16,12,15]
];
const menus=[
  ['糖油坨坨 5/串','小碗装 9','桂花凉粉 6','糖油粑粑 6','冰梅汁 4','大碗装 15'],
  ['紫苏桃姜 8','杨梅荔枝 10','酸萝卜 5','脆藕片 8','冰镇梅子 6','桃姜汁 5'],
  ['招牌凉面 8','麻辣香干 6','拍黄瓜 5','凉粉 5','刮凉粉 6','海带丝 5'],
  ['炸牛奶 4','炸香干 2','里脊肉 3','炸年糕 2','藕片 2','小香肠 3'],
  ['肉丝粉 10','牛腩粉 16','酸辣鸡杂 12','三鲜粉 13','荷包蛋 2','干豆角 1'],
  ['原味豆花 5','红糖豆花 6','芋圆豆花 9','冰豆浆 4','桂花豆花 8','花生碎 1'],
  null,
  ['手打柠檬 9','茉莉绿茶 7','冰橙茶 11','乌龙柠檬 10','青提冰茶 12','红茶 6'],
  ['酸豆角 6','牛肉苕皮 10','加萝卜干 1','泡菜苕皮 7','加芝士 2','双拼 10'],
  null,null,
  ['卤肉卷 8','卤牛肉卷 12','卤藕卷 6','香干 3','加鸡蛋 2','加脆皮 1'],
  null,
  ['猪油拌粉 7','凉面 7','猪油拌面 7','酱油蛋 2','加肉码 5','酸辣萝卜 3'],
  ['小钵子甜酒 5','红糖冰粉 7','桂花凉粉 6','红豆小圆子 8','椰奶西米露 9','芋圆甜酒 8'],
  null,
  ['香酥鸡排 12','甘梅地瓜 7','鸡柳 8','薯条 6','鸡米花 8','盐酥鸡 12'],
];
const tales=[
  ['数数竹签上的坨坨','一串七粒，金灿灿的糖衣还在冒小泡。老板把第一串搁上了沥油架。','翻看取餐牌','你拿到十七号。前面十六号的同学说，他也刚刚放学。'],
  ['看看紫苏缸','桃子和姜丝浸得透红，夹子一碰缸沿就叮的一声。','闻闻桃子香','冰柜一开，紫苏的香气直往外冒。今天多放了几片姜。'],
  ['看看今天的凉菜','花生碎、榨菜末和翠绿的葱花挤在一起。老板多舀了一小勺红油。','找一双筷子','一桌同学约好再加一份香干，吃完就赶回教室。'],
  ['挑一串炸炸','今天最后两串炸牛奶还在篮子里。熟客都知道，外脆里软的时候最好吃。','看看辣椒罐','一只罐子写着微辣，另一只也写着微辣。老板说，左边的更辣。'],
  ['听老板报单','“一碗圆粉，一碗扁粉，肉丝的加个蛋！”门口响起了熟悉的吆喝声。','挑碟小菜','剁辣椒、酸豆角和萝卜干各占一格，旁边还剩半碟花生米。'],
  ['看看豆花桶','木桶边沿积了一圈小水珠。刚盛好的豆花晃了两下，又平了。','看看配料','一小勺红糖浆顺着瓷碗边滑下去，最上面撒了一撮桂花。'],
  null,
  ['听听手打柠檬','捣冰的节奏听起来像运动会的鼓点。柜台上的柠檬刚切开。','看看杯签','杯签上画着一只熊猫。旁边有人写了四个字，明天加油。'],
  ['看看铁板','薄薄的苕皮鼓起一只小泡，又被铲子轻轻压了回去。','挑一份小料','有人在点单纸上给萝卜干画了三颗星。'],
  null,null,
  ['看师傅卷饼','饼皮里排着黄瓜丝、脆皮和卤肉。师傅卷了两下就塞进了纸套。','看看卤味盘','花椒和八角的香味从锅边飘过来。隔壁的同学正纠结加蛋还是加脆皮。'],
  null,
  ['听拌粉声','筷子一挑，猪油和酱油就裹匀了。熟客朝厨房喊了一声“多把葱！”','看看桌面','搪瓷碗边印着一朵红花，碗底留了两颗葱花。'],
  ['看看小钵子','一排白瓷小钵里浮着米粒，桂花香很淡。','看看冷柜','今天的冰粉多加了一层碎冰，柜门上凝着一层雾。'],
  null,
  ['看看撒料台','孜然、椒盐和甘梅粉各装一罐。最右边那一罐快见底了。','看看纸袋','炸鸡袋上印着三只小鸡。一张放学后的涂鸦把它们都画成了戴眼镜的学霸。']
];

function text(c,txt,x,y,px,color,font=sans,weight=700,align='center',maxWidth=3000) {
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
  c.font=weight+' '+px+'px '+font;c.fillText(txt,x,y,maxWidth);
}
function stroke(c,x1,y1,x2,y2,width,color) {
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
}
function fill(c,x,y,w,h,color) {c.fillStyle=color;c.fillRect(x,y,w,h)}
function disc(c,x,y,r,color) {c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function drawing(w,h,paint) {
  return (c,width,height)=>{c.save();c.scale(width/w,height/h);paint(c);c.restore()};
}
function glaze(k){
  const faces=[];
  return {
    pane(x,y,z,w,h,ry=0,rx=0){
      const m=k.getMatrix();const p=new T.Vector3();
      const quat=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0,'YXZ'));
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
        p.set(a*w/2,b*h/2,0).applyQuaternion(quat).add(new T.Vector3(x,y,z)).applyMatrix4(m);
        faces.push(...p.toArray());
      }
    },
    finish(){
      if(!faces.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(faces,3));g.computeVertexNormals();
      const m=new T.MeshBasicMaterial({color:'#a4d9e5',transparent:true,opacity:.11,depthWrite:false,side:T.DoubleSide});
      m.forceSinglePass=true;k.add(new T.Mesh(g,m));
    }
  };
}
// Floor grain, grout, scuffs, sunlight, and the soft footprints of all fittings.
function finishFloor(s){
  const {k,w,d,timber,seed,brand}=s,random=randomStream(8920+seed);
  const ground=(c,W,H)=>{
    c.save();c.scale(W/w,H/d);c.translate(w/2,d/2);
    const dx=timber?.185:.48,dz=timber?1.18:.48;
    fill(c,-w/2,-d/2,w,d,timber?'#835339':'#a29782');
    for(let x=-w*.5;x<w*.5;x+=dx){
      for(let z=-d*.5-(timber?random()*dz:0);z<d*.5;z+=dz){
        const b=floor(random()*15);
        fill(c,x+.002,z+.002,dx-.005,dz-.005,timber?
          'rgb('+(b+181)+','+(b+132)+','+(b+86)+')':
          'rgb('+(b+205)+','+(b+201)+','+(b+185)+')');
        stroke(c,x+.004,z,x+.004,z+dz,.005,'#ffffff51');
        if(timber)for(let n=0;n<12;n++){
          const tx=x+random()*dx,tz=z+random()*dz*.8;
          stroke(c,tx,tz,tx+.009*random(),tz+random()*.35,.003,'#4f251623');
        }
      }
    }
    for(let i=0;i<21000;i++){
      fill(c,(random()-.5)*w,(random()-.5)*d,random()*.024+.002,.008,i%2?'#1110201b':'#ffe9b734');
    }
    for(let i=-1;i<=1;i++){
      const x=i*.99+.1;
      c.save();c.transform(1,0,-.38,1,x,d/2);
      const g=c.createLinearGradient(0,-4.1,0,0);
      g.addColorStop(0,'#f9d28800');g.addColorStop(.63,'#ffefb450');g.addColorStop(1,'#fff2c491');
      fill(c,-.458,-3.94,.934,3.915,g);c.restore();
    }
    for(const o of k.obstacles){
      if(o.bottom>.14)continue;
      const x=o.x1,z=o.z1,l=o.x2-o.x1,b=o.z2-o.z1;
      for(let i=1;i<=12;i++){
        const t=i*.014;
        fill(c,x-t,z-t,l+2*t,b+2*t,'#3a271c08');
      }
    }
    c.save();c.translate(0,d/2-.53);c.rotate(PI);
    fill(c,-.89,-.34,1.78,.68,'#5e4033');
    fill(c,-.85,-.3,1.70,.60,brand);
    text(c,'欢 迎 光 临',0,0,.231,milk,sans,800,'center',1.39);
    c.restore();c.restore();
  };
  k.sign(0,.004,0,w,d,ground,{rx:-Q,res:1024});
}
function frontage(s) {
  const {k,x,z,id,brand,accent,pane}=s;
  const {box,cyl,sign,beam,local,rect}=k;
  const edge=z-.035;
  rect(0,z,s.w+.19,.15,3.6);
  box(0,3.04,z,s.w+.14,.98,.18,paper);
  box(0,2.567,edge-.038,s.w,.091,.194,iron);
  for(const dir of sides){
    const span=x-1.25;
    const cx=dir*(1.23+span/2);
    box(cx,.298,edge,span,.595,.16,brand);
    box(cx,.61,edge,span,.053,.20,oak);
    box(cx,1.57,edge,.053,1.92,.084,iron);
    pane(cx,1.57,edge,span,1.94);
    box(dir*1.226,1.29,edge,.074,2.58,.125,iron);
    box(dir*.602,.055,edge,1.185,.103,.075,steel);
    box(dir*.023,1.28,edge,.039,2.56,.063,iron);
    pane(dir*.615,1.3,edge,1.178,2.44);
    box(dir*.598,1.153,edge-.017,1.14,.086,.051,brand);
    for(const y of [.82,1.33])box(dir*.107,y,edge-.061,.039,.04,.12,chrome);
    cyl(dir*.107,1.08,edge-.12,.02,.02,.6,chrome);
    sign(dir*.104,1.573,edge-.073,.136,.184,'推',{fg:coal,bg:paper,ry:PI,res:96});
    box(dir*(x-.37),1.58,edge-.08,.08,2,.068,iron);
  }
  box(0,2.81,edge-.1,1.2,.326,.15,'#364a43');
  sign(0,2.81,edge-.18,1.153,.288,'安全出口',{bg:'#137651',fg:'#dffff5',border:'#dffff5',tracking:.18,ry:PI,res:256});
  for(let i=-4;i<=4;i++)box(.51*i,2.565,edge+.53,.506,.13,1.1,i%2?paper:accent);
  // A shallow parallel shophouse across the street behind the glass.
  local(0,0,z+9.39,PI,()=>{
    box(0,-.083,5,54,.136,10,'#797c80');
    box(0,.04,.935,45,.127,1.87,'#bdaf9a');
    box(0,6,-1,44,12,2,'#e8c491');
    for(let j=-3;j<=3;j++){
      const u=j*5.358;
      const [name,,bg,fg]=SHOPS[opposing[id][j+1]??((id+10+j)%SHOPS.length)];
      box(u,1.32,.11,4.978,2.37,.256,'#526970');
      box(u,1.17,.32,.085,2.54,.18,iron);
      sign(u,2.995,.18,5.24,.874,name,{fg,bg,res:320,tracking:.14});
      box(u,2.38,.635,5.18,.108,1.34,bg,0,.126);
      for(let a=-1;a<=1;a++){
        box(u+1.6*a,4.67,.06,1.28,1.63,.166,'#6f95a5');
        box(u+1.6*a,4.67,.16,.076,1.633,.08,milk);
        box(u+1.6*a,3.87,.185,1.51,.068,.39,paper);
      }
      box(u,3.46,.161,5.351,.128,.377,paper);
      box(u,1.53,.596,2.91,.17,.87,bg);
      box(u,.763,.594,2.85,1.365,.81,oak);
      if(abs(j)<2){
        for(let p=-2;p<=2;p++){
          const off=u+.513*p;
          box(off,1.799,.651,.358,.348,.296,[paper,brand,steel,green,oak][p+2]);
          box(off,2.005,.651,.363,.067,.309,coal);
          box(off,1.804,.804,.222,.108,.012,paper);
        }
        box(u,1.255,1.011,2.799,.073,.052,brand);
        box(u,.227,1.011,2.799,.089,.052,darkWood);
        for(let p=0;p<11;p++)box(u-2.27+p*.452,2.203,1.302,.446,.188,.032,p%2?bg:paper);
      }
      if(j%2===0){
        cyl(u+1.988,1.356,2,.069,.076,2.76,wood);
        for(let n=0;n<7;n++)k.ball(u+1.986+cos(n*1.94)*.58,2.6+.63*sin(n*.96),2+sin(n*1.97)*.71,.84,.77,.70,n%2?'#77a556':'#467753',1);
      }
    }
    for(let j=0;j<14;j++){
      const a=j/14,b=a+1/14;
      beam(-16+32*a,4.3-4*a*(1-a),3.82,-16+32*b,4.3-4*b*(1-b),3.82,.012,iron,5);
    }
  });
}
function architecture(s) {
  const {k,w,d,x,z,timber,brand,accent,id}=s;
  const {box,sign,rect,local,cyl,beam}=k;
  box(0,-.078,0,w+.19,.156,d+.19,'#baa37f');
  box(0,3.622,0,w+.19,.147,d+.19,'#f1e8d4');
  rect(0,0,w+.19,d+.19,.144,3.546);
  for(let i=0;i<3;i++){
    const a=i===0?0:i===1?Q:-Q,span=i===0?w:d;
    local(i===0?0:(i===1?-x:x),0,i===0?-z:0,a,()=>{
      box(0,1.782,-.077,span+.198,3.564,.154,s.walls);
      rect(0,-.077,span+.198,.156,3.75);
      box(0,.55,.011,span,1.092,.023,s.wainscot);
      box(0,.092,.04,span,.181,.084,timber?darkWood:iron);
      box(0,1.117,.031,span,.061,.063,timber?wood:steel);
      box(0,3.452,.036,span,.207,.078,timber?darkWood:paper);
      if(timber){
        for(let j=-span*.49;j<span*.5;j+=.181)box(j,.636,.023,.01,.9,.011,'#a17650');
      }else{
        for(let j=-span*.49;j<span*.5;j+=.28)box(j,.635,.023,.007,.89,.009,'#e5ddcb');
        for(let j=0;j<5;j++)box(0,.255+j*.183,.024,span,.008,.011,'#e5ddcb');
      }
    });
  }
  frontage(s);
  for(const dir of sides){
    box(dir*x*.737,3.494,0,.079,.065,d,s.wainscot);
    for(let j=-1;j<=1;j++){
      const u=dir*x*(timber&&j===-1?.697:.57),v=z*j*.59;
      if(timber&&j===-1){
        beam(u,3.545,v,u,2.939,v,.016,iron);
        cyl(u,2.816,v,.078,.217,.24,brand,20);
        cyl(u,2.69,v,.224,.225,.03,darkWood,20);
        cyl(u,2.655,v,.203,.163,.044,'#ffdfa5',20);
      }else{
        box(u,3.455,v,1.374,.119,.316,iron);
        box(u,3.413,v,1.35,.1,.30,'#dfded4');
        for(const a of sides)box(u,3.354,v+.070*a,1.251,.037,.072,'#ffffe6');
      }
    }
  }
  // Recessed return grille and surface-mounted air conditioner.
  local(x-.044,0,1.6,-Q,()=>{
    box(0,2.941,.103,1.06,.343,.253,'#fcf7e7');
    box(0,2.851,.236,.955,.078,.018,iron);
    box(0,2.83,.263,.96,.022,.074,'#bfcbca',0,-.3);
    box(.455,2.98,.24,.055,.023,.013,'#58bca7');
    for(let j=0;j<4;j++)box(0,3.028+j*.016,.236,.926,.006,.011,'#cfc9bb');
    beam(.454,2.996,.121,.97,2.996,.121,.035,paper);
    beam(.97,2.996,.121,.97,3.531,.121,.035,paper);
  });
  for(const [u,v,y,color,power] of [[0,-z*.475,2.59,'#ffe8b8',10],[x*.38,z*.27,2.68,'#fff2d9',8]]){
    const a=new T.PointLight(color,power,6.3,1.75);
    a.position.set(u,y,v);k.add(a);
  }
}


// Shared small-scale fittings. Local +Z always faces the customer.
function pos(k,x,y,z,heading='流 水 号') {
  const {box,sign}=k;
  box(x,y+.049,z,.364,.097,.30,iron);
  box(x,y+.138,z-.014,.083,.143,.08,coal);
  box(x,y+.264,z,.407,.249,.065,iron,0,-.11);
  sign(x,y+.267,z+.038,.371,.204,drawing(240,120,c=>{
    fill(c,0,0,240,120,'#213a44');
    fill(c,9,10,222,23,'#448583');text(c,heading,54,22,16,'#e5edc9');
    text(c,'017',182,71,62,'#fce373',number);
    for(let i=0;i<3;i++)fill(c,11,49+i*18,53+17*(i%2),7,'#cad3c5');
  }),{res:192,rx:-.11});
  box(x+.31,y+.081,z,.159,.162,.18,steel);
  box(x+.31,y+.155,z+.06,.139,.044,.023,coal);
  box(x+.31,y+.211,z+.088,.118,.105,.01,paper,0,-.19);
  for(let n=0;n<3;n++)box(x+.31,y+.205+n*.017,z+.099-.0032*n,.079,.005,.004,slateLine);
}
const slateLine='#87928a';
function cabinet(k,x,z,w,h,d,body,top,split=2) {
  const {box,rect}=k;
  box(x,.084,z,w-.067,.14,d-.092,'#584438');
  box(x,h*.5+.036,z,w,h-.112,d,body);
  box(x,h-.03,z,w+.064,.06,d+.073,top);
  box(x,h-.084,z+d*.5+.026,w+.031,.043,.038,darkWood);
  for(let i=0;i<split;i++){
    const u=x+(i-(split-1)*.5)*w/split,front=z+d*.5+.01;
    box(u,h*.5+.009,front,w/split-.036,h-.25,.016,body);
    box(u,h-.197,front+.023,min(.191,w/split*.33),.019,.029,chrome);
    if(i<split-1)box(u+w/split*.5,h*.5+.015,front,.011,h-.24,.013,darkWood);
  }
  rect(x,z,w+.031,d+.025,h);
}
function stool(k,x,z,tint=red,h=.461,r=.194) {
  const {cyl,beam,circle}=k;
  cyl(x,h-.028,z,r,r-.006,.055,tint,16);
  cyl(x,h-.067,z,r-.012,r-.012,.029,darkWood,12);
  for(const a of sides)for(const b of sides){
    beam(x+a*.128,.022,z+b*.128,x+a*.094,h-.05,z+b*.094,.021,iron,6);
    beam(x+a*.128,.128,z+b*.128,x-a*.128,.128,z+b*.128,.012,steel,6);
  }
  circle(x,z,r,h);
}
function porcelain(k,x,y,z,color=milk,filled=true,r=.118) {
  k.cyl(x,y+.021,z,r*.564,r*.486,.039,color,17);
  k.cyl(x,y+.073,z,r,r*.55,.093,color,17);
  k.cyl(x,y+.119,z,r*1.028,r,.01,'#345d72',17);
  k.cyl(x,y+.125,z,r*.946,r*.948,.005,filled?'#dfab70':'#dedad0',17);
  if(filled)for(let j=0;j<7;j++){
    const a=j*2.399;
    k.ball(x+cos(a)*r*.591,y+.132,z+sin(a)*r*.594,.023,.014,.015,
      ['#f9df94','#86a94b','#893c24'][j%3]);
  }
}
function drink(k,x,y,z,tint,flavor,large=false) {
  const {cyl,box}=k;
  const h=large?.211:.154,r=large?.053:.039;
  cyl(x,y+h/2,z,r,r*.879,h,tint,10);
  cyl(x,y+h*.54,z,r*1.01,r,.056,flavor,10);
  cyl(x,y+h+.015,z,r*.511,r,.031,tint,10);
  cyl(x,y+h+.037,z,r*.537,r*.538,.016,flavor,10);
  box(x,y+h*.56,z+r,.027,.031,.008,milk);
}
function refrigerator(s,x,z,a=0,double=false) {
  const {k,pane}=s, {local,box,sign,rect}=k;
  const w=double?1.622:.822;
  local(x,0,z,a,()=>{
    box(0,1.055,-.287,w,2.11,.066,steel);
    box(0,.119,0,w,.217,.709,coal);
    box(0,1.977,0,w,.297,.728,iron);
    sign(0,1.976,.371,w-.04,.231,double?'冷 藏 饮 料':'冰 镇',{bg:'#1e7391',fg:'#f8f7e9',tracking:.17,res:192});
    for(const dir of sides){
      box(dir*(w*.5-.028),1.027,0,.058,1.69,.696,steel);
      box(dir*(w*.5-.057),1.014,.224,.031,1.58,.044,'#daf9ff');
      if(double)box(.015*dir,1.027,.322,.03,1.69,.053,iron);
      if(dir===1||double)box((double?.065:w*.5-.109)*dir,1.006,.375,.028,.471,.047,iron);
    }
    for(let j=0;j<4;j++)box(0,.052+.044*j,.358,w-.113,.014,.016,'#879d9c');
    for(let n=0;n<5;n++){
      const y=.241+n*.311;
      box(0,y,.015,w-.106,.027,.54,'#d5dfd9');
      box(0,y+.01,.28,w-.122,.041,.022,chrome);
      for(let j=0;j<(double?12:6);j++){
        const t=(j-((double?12:6)-1)*.5)*.113;
        const base=['#96c2d6','#f9c65a','#4d362c','#8aca94','#edebcf'][(n+floor(j/3))%5];
        const label=['#2c86a1','#ee8319','#bc3a2b','#25794e','#469491'][(n+floor(j/3))%5];
        drink(k,t,y+.017,.16,base,label,true);
        box(t,y-.004,.296,.065,.027,.008,n%3===0?'#fadd72':'#e5f1ef');
        k.cyl(t,y+.122,.034,.053,.048,.221,base,8);
      }
    }
    pane(0,1.015,.33,w-.062,1.62);
    rect(0,0,w,.731,2.11);
  });
}
function rack(s,x,z,a,w,h,n,type,populate) {
  const {k}=s,{local,box,rect}=k;
  const body=type==='wood'?wood:type==='black'?iron:steel;
  const board=type==='wood'?oak:type==='black'?'#505c61':'#e0dfd0';
  local(x,0,z,a,()=>{
    box(0,h*.5,-.204,w,h,.074,type==='wood'?darkWood:body);
    for(const dir of sides)box(dir*(w/2-.029),h*.5,0,.058,h,.462,body);
    for(let i=0;i<=n;i++){
      const y=.13+i*(h-.15)/n;
      box(0,y,0,w,.051,.473,board);
      box(0,y-.03,.23,w,.045,.036,body);
      if(i<n)populate(i,y+.027,w-.123,(h-.15)/n-.06);
    }
    rect(0,0,w,.489,h);
  });
}
function fan(s,x,y,z,a) {
  const {k}=s;
  k.local(x,y,z,a,()=>{
    const {cyl,box,beam}=k;
    box(0,0,.06,.156,.414,.122,iron);
    beam(0,-.075,.072,0,0,.283,.032,steel);
    cyl(0,0,.245,.082,.082,.211,iron,12,0,Q);
    cyl(0,0,.383,.057,.057,.044,milk,16,0,Q);
    const hub=new T.Group(),bladeGeo=new T.SphereGeometry(1,9,5),mat=new T.MeshLambertMaterial({color:'#83b4b9'});
    for(let i=0;i<3;i++){
      const t=i*TAU/3,blade=new T.Mesh(bladeGeo,mat);
      blade.position.set(.128*cos(t),.128*sin(t),0);
      blade.rotation.set(.22,0,t,'ZXY');blade.scale.set(.12,.052,.016);hub.add(blade);
    }
    hub.position.z=.314;k.add(hub);k.anim(t=>{hub.rotation.z=t*7.4});
    for(let i=0;i<24;i++){
      const t=i*TAU/24,u=(i+1)*TAU/24;
      beam(.262*cos(t),.262*sin(t),.344,.262*cos(u),.262*sin(u),.344,.009,steel,5);
      if(i%2===0)beam(.048*cos(t),.048*sin(t),.391,.261*cos(t),.261*sin(t),.344,.0045,steel,5);
    }
  });
}
function steam(k,x,y,z) {
  const count=19,geo=new T.BufferGeometry(),v=new Float32Array(count*3);
  const random=randomStream(141),seeds=new Float32Array(count);
  for(let n=0;n<count;n++){
    const a=random()*TAU;
    v[3*n]=x+cos(a)*.16;v[3*n+1]=y;v[3*n+2]=z+sin(a)*.16;
    seeds[n]=random();
  }
  geo.setAttribute('position',new T.BufferAttribute(v,3));
  geo.setAttribute('seed',new T.BufferAttribute(seeds,1));
  const material=new T.ShaderMaterial({
    uniforms:{t:{value:0},px:{value:660}},depthWrite:false,transparent:true,
    vertexShader:'attribute float seed;uniform float t;uniform float px;varying float fade;void main(){'+
    'float a=fract(seed+t*(.47+seed*.15));vec3 p=position;p.y+=.63*a;p.x+=.063*sin(a*3.7+seed*5.0)*a;'+
    'vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(180.,px*(.16+a*.31)/max(.1,-mv.z));fade=.205*sin(3.1416*a);}',
    fragmentShader:'varying float fade;void main(){vec2 p=gl_PointCoord-.5;float a=max(0.,1.-4.*dot(p,p));gl_FragColor=vec4(1.,.96,.89,fade*a*a);}'
  });
  const cloud=new T.Points(geo,material),size=new T.Vector2();
  cloud.onBeforeRender=(r,_,cam)=>{material.uniforms.px.value=r.getDrawingBufferSize(size).y*cam.projectionMatrix.elements[5]*.5};
  k.add(cloud);k.anim(t=>{material.uniforms.t.value=t});
}
function post(s,x,y,z,ry,title,subtitle='南门口',art='town',W=.872,H=1.27) {
  const {k,id,accent,brand}=s;
  k.local(x,y,z,ry,()=>{
    k.box(0,0,.036,W+.078,H+.08,.06,darkWood);
    k.sign(0,0,.069,W,H,drawing(480,642,c=>{
      fill(c,0,0,480,642,'#fff1d2');
      const bg=art==='peach'?'#e08984':art==='lime'?'#84ac59':art==='bread'?'#d87f46':art==='town'?'#318a90':brand;
      fill(c,16,16,448,424,bg);disc(c,326,148,93,'#fcde8f');
      if(art==='town'){
        for(let i=0;i<12;i++){
          const h=60+80*(sin(i*5.8+id)*.5+.5);
          fill(c,16+i*37,400-h,38,h,'#457377');
        }
        fill(c,71,167,52,228,'#215365');fill(c,88,113,29,74,'#215365');fill(c,133,213,41,179,'#215365');
        for(let j=0;j<10;j++)stroke(c,75,177+j*14,118,177+j*14,4,'#6b9da0');
        fill(c,16,369,448,67,'#1e414d');
        for(let j=0;j<8;j++)stroke(c,27+j*54,390,57+j*54,390,3,'#edcf83');
        stroke(c,22,366,459,366,10,'#ec8844');
        for(let j=0;j<9;j++)stroke(c,35+j*50,343,35+j*50,369,5,'#dc8050');
      }else if(art==='peach'){
        c.fillStyle='#d64a46';c.beginPath();c.ellipse(212,277,139,122,.27,0,TAU);c.fill();
        disc(c,287,277,113,'#f7b890');disc(c,210,284,108,'#ffcea1');
        c.fillStyle='#5b7049';c.beginPath();c.ellipse(178,154,84,33,.57,0,TAU);c.fill();
        stroke(c,239,207,261,120,10,'#694a34');
      }else if(art==='lime'){
        for(let i=0;i<3;i++){
          const u=160+i*65,v=255+i*22,r=113;
          disc(c,u,v,r,'#eff1a3');disc(c,u,v,r*.86,'#f5d548');
          for(let j=0;j<8;j++)stroke(c,u,v,u+cos(j*.786)*r*.85,v+sin(j*.786)*r*.85,6,'#fff4bc');
        }
      }else if(art==='skewers'){
        for(let j=0;j<3;j++){
          c.save();c.translate(93+j*115,198+j%2*32);c.rotate(-.395);
          stroke(c,0,-144,0,193,12,'#f6c574');
          for(let q=0;q<4;q++){
            const v=-126+63*q;
            fill(c,-38,v,74,53,['#f3ab35','#bc4b20','#749350','#df7135'][(q+j)%4]);
            stroke(c,-29,v+8,28,v+12,6,'#ffcd82');
          }
          c.restore();
        }
      }else if(art==='wrap'){
        c.save();c.translate(224,219);c.rotate(.581);
        fill(c,-96,-88,192,257,'#dfa249');
        fill(c,-83,-88,161,266,'#ffd295');
        for(let i=0;i<5;i++)disc(c,-60+i*29,-102+(i%2)*18,46,i%2?'#7b963c':'#b6592d');
        for(let j=0;j<9;j++)stroke(c,-55+14*j,-30,-48+14*j,-135+27*sin(j*2.41),12,j%2?green:orange);
        fill(c,-99,-42,198,198,'#ffdeb0');
        fill(c,-101,4,203,135,red);text(c,'现 卷',0,71,62,milk,songs,500);
        c.restore();
      }else if(art==='chicken'||art==='griddle'){
        disc(c,230,230,179,'#f6bf78');disc(c,230,230,165,'#fff6d8');
        for(let j=0;j<3;j++){
          c.save();c.translate(234,153+j*77);c.rotate(j*.22-.21);
          const fry=art==='chicken';
          fill(c,-119,-33,243,72,fry?'#d67821':'#bd522b');
          for(let q=0;q<17;q++){
            const u=-98+q*12.6,v=23*cos(q*2.761+j);
            if(fry)disc(c,u,v,q%4===0?10:7,q%2?'#ee9c42':'#ffc65a');
            else fill(c,u,v,16,12,q%2?gold:green);
          }
          c.restore();
        }
      }else if(art==='dessert'){
        disc(c,232,252,169,green);disc(c,232,252,144,milk);
        for(let j=0;j<33;j++){
          const t=2.357*j,r=115*Math.sqrt(j/33);
          const u=234+r*cos(t),v=251+r*sin(t);
          disc(c,u,v,13,[gold,'#bb6c63','#e5b2a1','#fee1aa'][j%4]);
        }
        stroke(c,294,182,418,67,17,'#af6b46');disc(c,291,188,31,'#af6b46');
      }else if(art==='bread'){
        c.save();c.translate(247,244);c.rotate(-.61);fill(c,-131,-70,262,140,'#e2ab57');
        for(let i=0;i<2;i++)disc(c,131*(i*2-1),0,70,'#e2ab57');
        for(let j=-2;j<=2;j++)stroke(c,j*60-26,28,j*60+26,-28,20,'#fff0bc');
        c.restore();
      }else if(art==='sweet'){
        for(let j=0;j<3;j++){
          c.save();c.translate(120+j*117,177+j%2*76);c.rotate(j*.13-.13);
          stroke(c,0,-80,0,188,6,'#ffe3ad');
          for(let i=-3;i<=3;i++){disc(c,0,i*39,22,'#ed7c25');disc(c,-7,i*39-7,7,'#ffe985')}
          c.restore();
        }
      }else {
        disc(c,225,275,151,'#f6d593');disc(c,225,275,134,'#fcf7e9');disc(c,225,275,119,'#bf612e');
        for(let i=0;i<31;i++){
          const a=i*2.37,r=99*Math.sqrt(i/31),u=225+cos(a)*r,v=275+sin(a)*r;
          disc(c,u,v,11+i%3*4,[gold,'#6e993c','#f5d28d','#873b29'][i%4]);
        }
        for(let i=0;i<2;i++)stroke(c,265+22*i,257,383+38*i,49,9,'#342825');
      }
      text(c,title,240,505,65,coal,songs,800,'center',410);
      text(c,subtitle,240,587,29,red,sans,800,'center',394);
      stroke(c,55,555,425,555,3,accent);
    }),{res:384});
  });
}


// Local snack counters, tasting tables, toppings and open preparation areas.
function menu(s) {
  const {k,id,brand,ink,accent,name,kind,z}=s;
  const chalk=kind==='noodle'||kind==='griddle'||kind==='rice';
  const w=s.w-1.13,bg=chalk?'#224642':brand,fg=chalk?'#ffedbc':ink;
  if(kind==='fry'||kind==='griddle'){
    // Keep the lettering to the right of the extractor from the entrance.
    k.box(1.619,2.647,-z+.106,2.748,1.216,.19,coal);
    k.sign(1.619,2.647,-z+.206,2.694,1.152,drawing(880,370,c=>{
      fill(c,0,0,880,370,bg);
      c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(10,10,860,350);
      text(c,name,440,72,82,fg,songs,500);
      stroke(c,37,131,844,131,3,accent);
      menus[id].forEach((line,i)=>{
        const [dish,price]=line.split(' '),u=47+411*(i%2),v=172+70*floor(i/2);
        text(c,dish,u,v,42,fg,sans,700,'left',256);
        text(c,price,u+348,v,51,fg,number,700,'right',75);
      });
    }),{res:768});
    for(let j=0;j<4;j++){
      const u=-2.493+j*.591;
      k.box(u,2.626,-z+.095,.491,1.122,.142,wood);
      k.sign(u,2.63,-z+.174,.465,1.097,['现','点','现','做'][j],{bg,fg,border:accent,weight:600,font:'KaiTi',res:128});
    }
    return;
  }
  k.box(0,2.641,-z+.105,w+.105,1.243,.194,coal);
  k.sign(0,2.641,-z+.211,w,1.154,drawing(1480,320,c=>{
    fill(c,0,0,1480,320,bg);
    for(const j of [1,2]){
      c.strokeStyle=j===1?fg:accent;c.lineWidth=4-j;
      c.strokeRect(8*j,8*j,1480-16*j,320-16*j);
    }
    text(c,name,246,123,88,fg,songs,500,'center',389);
    text(c,SHOPS[id][1],245,231,33,fg,sans,700,'center',300);
    stroke(c,85,184,400,184,3,accent);
    stroke(c,466,45,466,275,3,fg);
    menus[id].forEach((line,i)=>{
      const [dish,price]=line.split(' ');
      const x=516+475*(i%2),y=72+floor(i/2)*88;
      text(c,dish,x,y,46,fg,sans,700,'left',260);
      text(c,price,x+389,y,55,fg,number,900,'right',100);
      for(let v=x+279;v<x+315;v+=11)disc(c,v,y+11,2,fg);
    });
  }),{res:1280});
}
function tray(k,x,y,z,w,d,tint) {
  k.box(x,y+.05,z,w,.089,d,steel);
  k.box(x,y+.093,z,w+.021,.022,d+.019,chrome);
  k.box(x,y+.105,z,w-.025,.011,d-.025,tint);
}
function skewer(k,x,y,z,a,sugar,count=7) {
  const da=cos(a),db=sin(a);
  k.beam(x,y,z,x+.04*db,y+.48*da,z+.48*db,.006,'#e9bc71',6);
  for(let t=0;t<count;t++){
    const l=.122+t*.05,u=x+.083*db*l,h=y+da*l,v=z+db*l;
    if(sugar){
      k.ball(u,h,v,.027,.028,.0274,t%2?'#c86a21':'#e08425',1);
      k.ball(u-.009,h+.012,v+.019,.009,.009,.009,'#ffc972');
    }else if(t%2) k.ball(u,h,v,.036,.046,.032,'#b84e33');
    else k.box(u,h,v,.058,.05,.031,t%4?'#e9ba68':'#639c46',.54,-a);
  }
}
function sugared(s,x,y,z){
  const {k,rand}=s,{box,beam,cyl,ball}=k;
  box(x,y+.059,z,.973,.118,.659,iron);
  cyl(x,y+.206,z,.389,.284,.253,'#39342c',32);
  cyl(x,y+.334,z,.406,.409,.039,steel,32);
  cyl(x,y+.357,z,.38,.38,.011,'#713219',32);
  for(let i=0;i<49;i++){
    const f=2.4*i,r=Math.sqrt(i/49)*.334;
    const tx=x+cos(f)*r,tz=z+sin(f)*r;
    ball(tx,y+.381,tz,.035,.033,.034,i%2===1?'#cc681f':'#be481e',1);
    ball(tx-.009,y+.403,tz+.014,.013,.009,.014,'#ffd591');
    ball(tx+.021,y+.358,tz+.048,.01,.006,.01,'#d78b46');
  }
  for(const dir of sides){
    beam(x+dir*.359,y+.291,z-.072,x+dir*.475,y+.36,z-.077,.014,coal);
    beam(x+dir*.359,y+.291,z+.072,x+dir*.475,y+.36,z+.077,.014,coal);
    beam(x+dir*.475,y+.36,z-.077,x+dir*.475,y+.36,z+.077,.018,coal);
  }
  beam(x-.13,y+.401,z-.06,x-.248,y+.674,z-.35,.024,oak);
  box(x-.162,y+.468,z-.147,.082,.036,.272,steel,-.4,.71);
  steam(k,x,y+.417,z);
  tray(k,x+1.058,y,z,.755,.659,'#c7b591');
  for(let i=0;i<12;i++){
    skewer(k,x+.742+i*.052,y+.144+rand()*.014,z-.2,Q-.061,true);
  }
  for(let i=0;i<3;i++){
    const px=x+.86+.166*i;
    cyl(px,y+.232,z-.302,.059,.05,.233,milk,14);
    for(let j=0;j<3;j++)skewer(k,px-.039+.036*j,y+.21,z-.315+.027*j,(j-.8)*.125,true);
  }
}
function wok(s,x,y,z) {
  const {k,id,kind}=s,{box,cyl,beam}=k;
  if(kind==='noodle'){
    if(id===2){
      // Cold noodles in a wide mixing bowl alongside a cucumber board.
      cyl(x-.026,y+.128,z,.288,.152,.236,steel,21);
      cyl(x-.026,y+.248,z,.297,.294,.022,chrome,21);
      cyl(x-.026,y+.262,z,.268,.266,.013,'#d9a555',21);
      for(let j=0;j<6;j++){
        const r=.101+.025*j;
        for(let n=0;n<14;n++){
          const a=TAU*n/14,b=TAU*(n+1)/14;
          beam(x-.026+r*cos(a),y+.279+.026*sin(a*3+j),z+r*sin(a),x-.026+r*cos(b),y+.279+.026*sin(b*3+j),z+r*sin(b),.009,j%2?'#ffe8a2':'#f5d47b',5);
        }
      }
      for(let n=0;n<23;n++){
        const a=n*2.399;
        k.ball(x-.01+.142*cos(a),y+.297,z+.129*sin(a),.029,.023,.017,n%2?'#678648':red);
      }
      for(const a of sides)beam(x-.108+a*.024,y+.279,z-.075,x-.294+a*.036,y+.617,z-.23,.011,wood);
    }else for(const t of [-1,1]){
      const u=x+.198*t;
      const h=id===13?.235:.369;
      cyl(u,y+h*.5,z,.179,.17,h,id===13?iron:chrome,19);
      cyl(u,y+h,z,.192,.192,.026,'#8d9d9c',20);
      cyl(u,y+h+.017,z,.17,.172,.017,t===1?'#d1ba89':'#874c2d',20);
      beam(u-.053,y+h+.017,z,u+.097,y+h+.224,z-.156,.014,iron);
      for(const dir of sides)box(u+.166*dir,y+h-.042,z,.09,.035,.115,steel);
      for(let n=0;n<13;n++)k.ball(u+.122*sin(2.391*n),y+h+.03,z+.119*cos(2.391*n),.023,.013,.019,t===1?green:clay);
      steam(k,u,y+h+.036,z);
    }
    for(let i=0;i<3;i++){
      const u=x+.66+i*.31;
      for(let n=0;n<3+i;n++)porcelain(k,u,y+n*.044,z-.125,paper,false,.136);
      porcelain(k,u,y,z+.186,paper,true,.113);
    }
  }else if(kind==='griddle'||kind==='roll'){
    box(x,y+.062,z,1.123,.132,.72,steel);
    box(x,y+.137,z,1.028,.031,.689,kind==='griddle'?coal:oak);
    for(let i=-1;i<=1;i++){
      if(kind==='griddle'){
        box(x+.313*i,y+.162,z,.267,.023,.497,'#bd6032');
        for(let j=0;j<12;j++)k.ball(x+.31*i+.021*sin(j),y+.186,z-.185+.033*j,.053,.014,.023,j%2?'#d59a51':'#79a248');
      }else{
        cyl(x+.303*i,y+.157,z,.144,.144,.016,'#f2d195',16);
        if(i===0){
          cyl(x,y+.224,z,.067,.071,.299,'#d8a457',15,0,Q);
          cyl(x,y+.224,z+.154,.06,.059,.017,'#fae5a2',13,0,Q);
          for(let j=0;j<7;j++)k.ball(x+.037*cos(j),y+.222+.039*sin(j),z+.167,.019,.016,.02,j%2?green:clay);
          box(x,y+.296,z,.056,.012,.281,'#e9bd7d');
        }else for(let j=0;j<22;j++){
          const u=x+.296*i+.056*cos(j*2.41),v=z+.088*sin(j*2.403);
          if(j%2)k.ball(u,y+.182+.023*sin(j*1.8),v,.024,.024,.033,j%3?'#905035':'#b7704d');
          else box(u,y+.189,v,.016,.019,.102,j%4?'#66883d':'#9bb744',sin(j)*.39);
        }
      }
    }
    for(let i=0;i<3;i++) {
      const u=x+.726+i*.288;
      tray(k,u,y,z-.12,.261,.391,[red,'#90b448',gold][i]);
      for(let j=0;j<13;j++)k.ball(u+.081*sin(j*2.26),y+.115,z-.12+.129*cos(j),.038,.024,.038,[orange,'#84a455',oak][i]);
    }
    if(id===8)steam(k,x,y+.169,z);
    else for(let i=0;i<4;i++)k.beam(x+.735,y+.029,z+.13+i*.048,x+1.409,y+.029,z+.13+i*.048,.023,'#e7bd7e');
  }else{
    tray(k,x,y,z,.708,.593,'#773f20');
    for(let t=0;t<2;t++){
      const u=x-.155+.322*t;
      for(let i=0;i<8;i++){
        box(u-.13+.037*i,y+.156,z,.012,.115,.442,chrome);
        box(u,y+.143,z-.192+i*.055,.276,.107,.007,steel);
      }
      for(let a=0;a<3;a++)k.ball(u,y+.206,z-.113+.115*a,.133,.045,.066,a%2?gold:orange,1);
      beam(u,y+.154,z-.14,u,y+.44,z-.4,.013,iron);
    }
    steam(k,x,y+.208,z);
    tray(k,x+1.043,y,z,.91,.687,'#bba77c');
    if(id===16){
      for(let i=0;i<4;i++){
        const u=x+.86+.36*(i%2),v=z-.162+floor(i/2)*.304;
        k.ball(u,y+.158,v,.159,.057,.128,orange,1);
        for(let j=0;j<32;j++)k.ball(u+.117*sin(j*2.49),y+.198,v+.09*cos(j),.022,.015,.018,[gold,'#ecae4e','#cb782b'][j%3]);
      }
    }else for(let i=0;i<11;i++)skewer(k,x+.65+.073*i,y+.142,z-.265,Q-.13,false,5);
    for(let i=0;i<3;i++){
      const u=x+.645+i*.169;
      cyl(u,y+.228,z-.31,.069,.065,.216,'#dbc6a2',12);
      cyl(u,y+.345,z-.31,.071,.073,.04,[red,green,yellow][i],12);
    }
  }
}
function chilled(s,x,y,z) {
  const {k,kind}=s,{box,cyl,beam,ball}=k;
  if(kind==='fruit'){
    for(let j=0;j<4;j++){
      const u=x-.195+j*.434;
      const tone=['#a83856','#cb624a','#c27e5c','#9c365d'][j];
      cyl(u,y+.223,z,.174,.167,.428,tone,18);
      cyl(u,y+.041,z,.176,.177,.046,chrome,18);
      cyl(u,y+.477,z,.137,.175,.089,'#f0bf8e',18);
      cyl(u,y+.536,z,.145,.143,.052,red,16);
      cyl(u,y+.581,z,.061,.068,.048,clay,16);
      for(let i=0;i<7;i++)ball(u+.134*sin(i*2.83),y+.092+i*.047,z+.111+.036*cos(i),.046,.028,.038,i%2?'#fcaa77':'#8e3650');
      k.sign(u,y+.285,z+.182,.239,.119,['紫苏','桃姜','萝卜','杨梅'][j],{fg:darkWood,bg:'#f2d59b',font:'KaiTi',res:120});
    }
    tray(k,x+1.587,y,z,.493,.691,'#ccb590');
    for(let i=0;i<26;i++)ball(x+1.59+.157*sin(i*2.395),y+.187+.043*sin(i*1.41),z+.21*cos(i*2.47),.071,.066,.072,i%2?'#f8c88a':'#fa9981',1);
  }else if(kind==='tea'){
    for(let j=0;j<3;j++){
      const u=x-.143+.339*j;
      cyl(u,y+.292,z,.144,.146,.569,['#c5964a','#ab7147','#b24128'][j],19);
      cyl(u,y+.598,z,.145,.145,.072,chrome,19);
      cyl(u,y+.041,z,.154,.154,.077,iron,18);
      cyl(u,y+.666,z,.046,.056,.06,coal,9);
      box(u,y+.145,z+.157,.034,.076,.103,iron);
      k.sign(u,y+.388,z+.149,.215,.113,['茉莉','乌龙','红茶'][j],{bg:milk,fg:green,res:112});
    }
    tray(k,x+1.17,y,z,.721,.617,green);
    for(let i=0;i<20;i++){
      const tx=x+1.185+.249*cos(i*2.39),tz=z+.192*sin(i*.762);
      ball(tx,y+.189+.07*cos(i*1.491),tz,.073,.068,.056,i%3?yellow:'#94bd43',1);
    }
    for(let i=0;i<6;i++)cyl(x+1.56,y+.104+i*.038,z+.018,.083,.061,.173,milk,14);
  }else{
    cyl(x,y+.198,z,.317,.291,.39,kind==='soy'?wood:steel,23);
    for(const h of [.078,.334])cyl(x,y+h,z,.32,.32,.026,iron,22);
    cyl(x,y+.403,z,.303,.304,.022,kind==='soy'?'#ffefd1':'#fff5ee',22);
    beam(x+.07,y+.419,z,x+.161,y+.636,z-.231,.019,darkWood);
    for(let i=0;i<8;i++){
      const u=x+.647+(i%4)*.294,v=z-.164+floor(i/4)*.309;
      porcelain(k,u,y,v,i%3?paper:'#d3dedb',false,.126);
      cyl(u,y+.13,v,.115,.115,.006,milk,16);
      for(let j=0;j<5;j++)ball(u+.061*sin(j*1.68),y+.136,v+.062*cos(j),.016,.009,.019,j%3?yellow:clay);
    }
    if(kind==='soy')steam(k,x,y+.41,z);
  }
}
function dining(s) {
  const {k,x,z,id,kind,brand,accent}=s;
  const {box,cyl,beam,local,rect}=k;
  const eatIn=['noodle','soy','rice'].includes(kind);
  for(const side of sides){
    const X=side*(x-.535);
    if(eatIn){
      // The tables by the west wall start one place further south. This
      // leaves a clear path around the counter into the working kitchen.
      local(X,0,side<0?1.343:.614,-side*Q,()=>{
        for(let i=0;i<2;i++){
          const u=(i*2-1)*1.129;
          box(u,.766,0,1.403,.075,.824,oak);
          for(const a of sides)for(const b of sides)box(u+.569*a,.38,.292*b,.058,.76,.057,iron);
          rect(u,0,1.407,.83,.81);
          for(const t of sides)stool(k,u+.347*t,.745,kind==='noodle'?red:brand);
          porcelain(k,u-.303,.801,.089,paper,true,.122);
          if(i===1)porcelain(k,u+.324,.802,.069,paper,true,.122);
          for(const t of sides)beam(u-.512+t*.012,.834,.196,u-.19+t*.012,.952,-.008,.007,wood);
          cyl(u+.355,.884,-.226,.056,.048,.161,red,14);
          for(let n=0;n<9;n++){
            beam(u+.354,.87,-.224,u+.354+.068*cos(n),1.108+.023*sin(n),-.224+.056*sin(n),.006,oak);
          }
          box(u-.06,.855,-.209,.21,.117,.143,chrome);
          box(u-.06,.941,-.209,.113,.084,.027,paper,0,.16);
          cyl(u+.146,.861,-.214,.057,.052,.123,'#b43e20');
          cyl(u+.146,.929,-.214,.058,.06,.013,steel);
        }
      });
    }else if(side===1){
      local(x-.326,0,.542,-Q,()=>{
        const len=3.42;
        box(0,1.014,0,len,.074,.56,oak);
        rect(0,0,len,.574,1.06);
        for(let n=-1;n<=1;n++){
          box(n*1.373,.56,-.113,.069,.916,.114,iron);
          beam(n*1.373,.58,-.142,n*1.373,.962,.179,.021,iron);
          stool(k,n*1.054,.616,accent,.691);
          if(n===-1)drink(k,n*1.054,1.054,.082,'#d28746',brand,true);
          if(n===0)box(.132,1.12,-.023,.21,.139,.144,paper);
        }
      });
    }else{
      local(-x+.393,0,.635,Q,()=>pickupCounter(s));
      refrigerator(s,-x+.461,z-.84,Q);
    }
  }
  const style=({0:'sweet',1:'peach',3:'skewers',5:'dessert',7:'lime',8:'griddle',11:'wrap',14:'dessert',16:'chicken'})[id]||'plate';
  post(s,-x,1.967,.331,Q,s.name,id===0?'一 串 七 粒':SHOPS[id][1],style,1.111,1.507);
  post(s,x,1.946,-.685,-Q,'登仁桥','从 南 门 口 到 郡 园','town',.9,1.309);
  sideTrim(s);
}
function kitchen(s) {
  const {k,id,x,z,w,kind,brand,accent,ink}=s;
  const {box,cyl,sign,local,rect}=k;
  const bar=-z+2.374;
  const sweet=['soy','rice','fruit','tea'].includes(kind);
  menu(s);
  const W=w-1.12;
  cabinet(k,.41,bar,W,.921,.895,brand,sweet?oak:chrome,4);
  const sx=.407;
  box(sx,.499,bar+.464,W-.079,.678,.08,brand);
  for(let i=0;i<2;i++)box(sx,.207+i*.576,bar+.514,W-.121,.022,.024,accent);
  sign(sx,.502,bar+.509,W-.34,.489,s.name,{fg:ink,bg:brand,tracking:.36,font:'STXingkai',weight:500,res:896});
  pos(k,sx-W*.5+.358,.921,bar+.076,'取 餐 号');
  if(kind==='sweet')sugared(s,-.377,.921,bar);
  else if(sweet)chilled(s,-.467,.921,bar);
  else wok(s,-.374,.921,bar);
  counterDetail(s,bar);
  for(let n=0;n<5;n++){
    const u=x-.36-.015*n;
    box(u,1.009+.044*n,bar+.053,.246,.161,.19,n%2?oak:'#cb9358');
  }
  if(!sweet&&id!==0){
    // Leave the serving end of the case open for the attendant.
    const span=W-2.105,center=-.076;
    for(const v of sides)cyl(center+v*span*.5,1.266,bar+.393,.018,.018,.707,steel);
    s.pane(center,1.301,bar+.405,span,.617);
    box(center,1.635,bar+.273,span+.045,.045,.31,steel);
  }else if(!s.timber){
    for(const d of sides){
      const u=d*2.029;
      cyl(u,2.926,bar,.013,.013,1.217,coal);
      cyl(u,2.365,bar,.084,.214,.254,id===0?red:brand,21);
      cyl(u,2.233,bar,.215,.215,.028,gold,21);
      cyl(u,2.177,bar,.082,.039,.076,milk,12);
    }
  }
  cabinet(k,.344,-z+.369,w-1.069,.872,.639,steel,chrome,6);
  box(0,1.69,-z+.132,w-.304,.062,.271,sweet?wood:steel);
  for(let i=0;i<11;i++){
    const u=-x+.469+i*(w-.96)/10;
    const shade=[clay,'#cb973f',green,'#a04b2d','#826141'][i%5];
    cyl(u,1.833,-z+.141,.092,.092,.22,shade,14);
    cyl(u,1.958,-z+.141,.096,.096,.041,sweet?oak:iron,14);
    sign(u,1.847,-z+.238,.12,.078,(sweet?['糖','蜜','果','茶']:['盐','辣','椒','油'])[i%4],{bg:paper,fg:darkWood,res:64});
  }
  for(let i=0;i<3;i++){
    const u=-x+1.34+i*.481;
    cyl(u,1.047,-z+.355,.211,.21,.345,sweet?oak:steel,18);
    cyl(u,1.221,-z+.355,.22,.223,.037,chrome,18);
    cyl(u,1.269,-z+.355,.064,.069,.079,iron,9);
  }
  const tap=x-1.04;
  box(tap,.888,-z+.374,1.09,.026,.529,iron);
  box(tap,.913,-z+.362,1.034,.025,.481,'#84989c');
  cyl(tap,1.121,-z+.12,.025,.025,.412,chrome);
  box(tap,1.309,-z+.231,.058,.049,.23,chrome);
  const ticket='#fff9de';
  for(let i=0;i<4;i++){
    const u=.532+i*.211;
    box(u,1.482,-z+.19,.173,.299,.011,ticket,0,0,.042*sin(i));
    box(u,1.615,-z+.193,.063,.066,.027,red);
    for(let n=0;n<3;n++)box(u,1.491-.042*n,-z+.197,.117-n*.02,.009,.009,iron);
  }
  fan(s,-x+.026,2.619,-2.02,Q);
  counterStaff(s,2.444,bar-.895,-.4);
  dining(s);
  const [a,b,c,d]=tales[id];
  s.interact(.004,bar+1.313,a,b);
  if(['noodle','soy','rice'].includes(kind)){
    s.interact(1.792,3.084,c,d);
    s.npcs.push([-1.067,-.417,-.22],[1.11,.027,.312]);
  }else{
    s.interact(-1.947,1.286,c,d);
    s.npcs.push([-1.44,-.474,-.037],[1.054,-.194,.459]);
  }
}


export function buildShop(k,floor=1,variant=0) {
  const id=Number.isInteger(variant)&&variant>=0&&variant<SHOPS.length?variant:0;
  const [name,,brand,ink,accent]=SHOPS[id];
  const kind=kinds[id];
  const timber=['fruit','soy','rice','tea','books','bloom','bread'].includes(kind);
  const w=kind==='mart'?7.6:kind==='books'?7.4:kind==='bike'?6.8:kind==='stationery'?6.5:6.2;
  const d=kind==='mart'?10.3:kind==='books'?9.8:kind==='print'||kind==='photo'?9.2:8.6;
  const spots=[],npcs=[],glass=glaze(k),seed=id*41+368,rand=randomStream(seed);
  const walls=timber?'#f3dfbe':kind==='photo'?'#e6e3e1':kind==='bike'?'#d4d7d5':'#f1ebdb';
  const wainscot=timber?'#bd8b59':[green,'#ae5845','#698990','#69978d'][id%4];
  const store={
    k,w,d,x:w/2,z:d/2,id,kind,seed,rand,name:name.replaceAll(' ',''),brand,accent,ink,timber,walls,wainscot,
    npcs,spots,pane:glass.pane,interact(x,z,label,text){spots.push({x,z,label,text})}
  };
  architecture(store);
  switch(kind){
    case 'stationery': case 'books': case 'mart': merchandise(store);break;
    case 'print': case 'photo': printing(store);break;
    case 'bike': cycleWorks(store);break;
    case 'bloom': florist(store);break;
    case 'bread': bakery(store);break;
    default:kitchen(store);
  }
  finishFloor(store);glass.finish();
  return {w,d,spawn:[0,d/2-3.28,0],exit:[0,d/2-.737],stairs:null,npcs,spots};
}


// Small shops with a clear middle aisle, narrower aisles on both sides,
// double-sided centre fixtures and a separate back counter.
const titles=['湘江小记','古文百篇','作文素材','山水诗选','阅读周刊','几何笔记','英语听读','地理图册','阅读手账','物理实验','散文选','数学习题'];
const packs=['米饼','鸡蛋卷','海苔','小麻花','鲜奶','原味','酸梅','米脆','饼干','红茶','酸奶','烤肉味'];
const papers=['活页本','方格本','速写本','便签','笔记本','错题本','单词卡','横线本','记事本','日程本','草稿本','作文本'];
function cover(s,index){
  const stationery=s.kind==='stationery',mart=s.kind==='mart';
  const shade=wrapping[index%wrapping.length];
  return drawing(160,220,c=>{
    fill(c,0,0,160,220,shade);
    if(mart){
      fill(c,0,8,160,5,'#ffe48f');
      disc(c,80,125,55,milk);
      if([4,9,10].includes(index)){
        fill(c,55,93,52,66,index===9?'#a4501e':'#78a7b8');
        fill(c,61,97,42,58,index===9?'#da8643':paper);
        stroke(c,86,105,112,68,7,'#975038');
        text(c,index===9?'茶':'乳',82,131,25,iron,songs);
      }else if(index===2){
        for(let j=0;j<4;j++){
          const x=47+j*17;
          fill(c,x,92+j*3,15,56,'#244a3f');
          for(let t=0;t<4;t++)disc(c,x+6,100+t*15,2,'#dce29c');
        }
      }else if(index===1||index===3){
        for(let j=0;j<3;j++){
          const u=44+16*j;
          stroke(c,u,154,u+38,97,14,orange);
          stroke(c,u+3,154,u+41,97,8,gold);
        }
      }else if(index===6){
        for(let j=0;j<5;j++)disc(c,79+27*cos(j*2.4),133+21*sin(j*2.4),19,j%2?'#903053':'#a84454');
        stroke(c,62,88,91,99,11,green);
      }else{
        for(let j=0;j<6;j++){
          const u=82+31*cos(j*2.399),v=126+33*sin(j*2.399);
          disc(c,u,v,16,index%2?'#bd5635':gold);
          disc(c,u-5,v-3,6,'#f6d58b');
        }
      }
      text(c,packs[index],80,46,36,milk,songs,700);
      fill(c,0,192,160,18,'#ffe48f');
      text(c,'净含量  60 克',80,202,12,darkWood);
    }else if(stationery){
      fill(c,8,7,144,206,milk);
      for(let i=1;i<7;i++)stroke(c,15,99+i*14,143,99+i*14,1,shade);
      fill(c,8,35,144,56,shade);
      text(c,papers[index],79,64,31,milk,sans,700);
      text(c,'姓名',40,133,13,iron);
      text(c,'班级',40,161,13,iron);
    }else{
      const palette=['#3c5866','#225952','#6a2e28','#4f4b6b'];
      fill(c,0,0,160,220,palette[index%4]);disc(c,122,96,25,'#ffe79c');
      for(let i=0;i<20;i++){
        const dx=8*i,y=120+26*cos((i+index)*.276);
        fill(c,dx,y,9,220-y,shade);
        fill(c,dx,162+8*sin(i*.382+index),9,57,milk);
      }
      text(c,titles[index],80,48,32,milk,songs,500);
      text(c,'青  年  读  本',80,196,10,darkWood);
    }
  });
}
function stock(s,row,y,w,h,featured,index) {
  const {k,kind,rand}=s,{box,sign,cyl}=k;
  const books=kind==='books',mart=kind==='mart';
  // Occasional breaks in a run of spines leave room for face-out covers.
  if(books&&!featured){
    let x=-w/2;
    for(let n=0;x<w/2-.042;n++){
      const width=min(.031+rand()*.037,w/2-x-.005);
      const tall=(.669+rand()*.307)*h;
      const u=x+width*.5,v=.147+rand()*.036;
      const c=wrapping[(n%6+index*3+floor(n/9))%wrapping.length];
      box(u,y+tall*.5,v-.102,width,tall,.209,c);
      box(u,y+tall-.006,v-.096,width-.008,.003,.187,paper);
      if(n%3!==0)box(u,y+.043,v+.005,.74*width,.018,.006,paper);
      if(n%4===1)sign(u,y+tall*.621,v+.0058,width*.879,tall*.62,titles[(n+index)%12],{vertical:true,bg:c,fg:milk,res:64});
      x+=width+.004;
    }
  }else if(!mart&&!books&&featured&&row%2){
    // Clear holders of loose pens in colour order. Each has a sample card.
    const capacity=floor(w/.174);
    for(let j=0;j<capacity;j++){
      const u=(j-(capacity-1)*.5)*w/capacity;
      const shade=pencil[(j+index)%pencil.length];
      box(u,y+.06,.058,.143,.113,.196,paper);
      box(u,y+.086,.167,.143,.031,.018,shade);
      for(let n=0;n<7;n++){
        const a=u-.051+.017*n,v=.092-(n%3)*.039,ink=n%3===0?steel:shade;
        const t=.182+rand()*.029;
        box(a,y+t-.082,v,.014,.161,.016,ink,0,0,.052*(n-3));
        box(a+.0033*(n-3),y+t+.005,v,.016,.029,.017,shade);
      }
      sign(u,y+.04,.161,.115,.046,j%2?'0.38':'0.5',{bg:paper,fg:iron,res:48});
    }
  }else{
    const qty=max(3,floor(w/(mart?.161:.218)));
    for(let i=0;i<qty;i++){
      const item=(index+row*2+floor(i/2))%12,shade=wrapping[item%8];
      const span=w/qty,u=(i-(qty-1)*.5)*span;
      const tall=min(h*.91,(mart?.218:.286))*(.93+.07*rand());
      const sw=span*(.86+.07*rand()),face=.18-rand()*.033;
      if(!books&&!mart&&!featured&&row%2){
        const n=3+floor(rand()*4);
        for(let j=0;j<n;j++){
          const d=(j+1)*.024;
          box(u,y+d-.011,.035,sw,.022,.231,j%2?shade:paper);
          box(u,y+d-.011,.156,sw,.014,.009,'#e8dcc3');
        }
        box(u,y+n*.024+.02,.055,.118,.03,.086,shade);
      }else{
        box(u,y+tall/2,face-.131,sw*.971,tall*.967,.226,books?'#e0d3b7':shade);
        box(u,y+tall/2,face-.013,sw,tall,.027,shade);
        sign(u,y+tall/2,face+.002,sw,tall,s.covers[item],{res:96});
        if(mart){
          for(const d of sides)box(u,y+tall*.5+d*(tall*.5-.005),face-.017,sw+.006,.011,.041,shade);
        }else{
          box(u-sw/2+.005,y+tall/2,face-.121,.009,tall,.224,shade);
        }
      }
    }
  }
  if(!books){
    for(let j=0;j<floor(w/.36);j++){
      const u=-w/2+.201+j*.359;
      sign(u,y-.055,.252,.133,.047,['¥ 3.50','¥ 2.00','¥ 6.00','¥ 5.00'][(j+index)%4],{bg:row%2?yellow:paper,fg:red,res:64});
    }
  }
}
function letterBox(s,x,y,z,w,h,a,line,body=s.brand,ink=s.ink,tracking=.135){
  s.k.local(x,y,z,a,()=>{
    s.k.box(0,0,0,w,h,.068,body);
    s.k.sign(0,0,.036,w-.049,h-.028,line,{bg:body,fg:ink,tracking,res:min(640,Math.ceil(280*w))});
  });
}
function tableLight(k,x,y,z,tint){
  const {cyl,beam}=k;
  cyl(x,y+.022,z,.11,.118,.044,iron,18);
  beam(x,y+.038,z,x+.113,y+.263,z,.013,steel);
  beam(x+.113,y+.263,z,x-.056,y+.473,z,.014,iron);
  cyl(x-.056,y+.419,z,.06,.15,.147,tint,20);
  cyl(x-.056,y+.347,z,.139,.132,.025,'#ffecb6',20);
}
function snackRoller(s,x,y,z) {
  const {k}=s,{box,cyl}=k;
  box(x,y+.087,z,.659,.172,.435,steel);
  box(x,y+.094,z+.22,.625,.128,.026,coal);
  for(let i=0;i<4;i++)cyl(x+.09*i-.11,y+.091,z+.246,.03,.03,.039,i?steel:red,9,0,Q);
  for(const a of sides)for(const b of sides)box(x+a*.307,y+.283,z+b*.198,.033,.384,.024,steel);
  box(x,y+.476,z,.668,.096,.439,red);
  k.sign(x,y+.471,z+.224,.47,.08,'香 肠  3 元',{bg:red,fg:milk,res:128});
  for(let i=0;i<7;i++){
    const v=z-.15+i*.05;
    cyl(x,y+.193,v,.023,.023,.597,chrome,10,0,0,Q);
    if(i!==6)for(const a of sides){
      cyl(x+a*.115,y+.226,v+.025,.021,.02,.206,i%3?red:clay,9,0,0,Q);
      for(const b of sides)k.ball(x+a*.115+b*.1,y+.226,v+.025,.016,.022,.021,i%3?red:clay);
    }
  }
  s.pane(x,y+.30,z+.207,.6,.25);
}
function merchandise(s){
  const {k,x,z,kind,brand,accent,ink,rand}=s;
  const {box,cyl,beam,local,sign}=k;
  const books=kind==='books',mart=kind==='mart',stationery=kind==='stationery';
  const type=books?'wood':mart?'black':'metal';
  const departments=books?['小说','文史','随笔','科学','艺术','期刊','名著','地理','诗歌','外语','新书','教辅']:
    mart?['饼干','糖果','点心','膨化','速食','休闲','早餐','坚果','果干','零食','新品','特惠']:
    ['文具袋','本册','绘画','中性笔','作业本','活页夹','便签','彩铅','文具盒','自动笔','笔芯','手账'];
  const width=books||mart?1.172:1.031,offset=.37;
  const bar=-z+1.294;
  s.covers=Array.from({length:12},(_,i)=>cover(s,i));
  for(const dir of sides){
    const a=-dir*Q,bodyX=dir*(x-.337);
    for(let j=0;j<3;j++){
      const id=(dir>0?3:0)+j;
      const t=.121+(j-1)*1.732;
      rack(s,bodyX,t,a,1.716,2.14,6,type,(i,y,w,h)=>stock(s,i,y,w,h,i===(j+3)||(!books&&j===1),id));
      letterBox(s,bodyX-dir*.231,2.225,t,1.717,.222,a,departments[id],brand,ink);
      if(!books){
        for(let i=0;i<3;i++){
          const cx=dir*(x-.334),cz=t+(i-1)*.461;
          box(cx,2.41,cz,.364,.491,.438,oak);
          box(cx,2.41,cz,.368,.492,.07,'#d3a96b');
          box(cx-dir*.184,2.432,cz+.084,.01,.075,.125,paper);
        }
      }
    }
    for(const side of sides){
      const index=(dir<0?6:8)+(side<0?0:1);
      rack(s,dir*width+side*.23,offset,side*Q,2.771,1.387,4,type,(i,y,w,h)=>stock(s,i,y,w,h,(i+index)%3!==0||stationery,index));
    }
    const tag=departments[dir>0?11:10];
    for(const end of sides){
      const v=offset+end*1.405;
      box(dir*width,.749,v,.947,1.333,.041,books?wood:brand);
      letterBox(s,dir*width,1.249,v+end*.06,.912,.239,end>0?0:PI,tag,accent,coal);
    }
    local(dir*width,0,offset+1.444,0,()=>{
      for(let i=0;i<3;i++){
        const y=.174+i*.313;
        box(0,y,.092,.912,.032,.224,books?oak:chrome);
        for(let j=-1;j<=1;j++){
          const id=(9+j+3*i)%12,u=j*.263;
          if(stationery&&dir<0){
            box(u,y+.145,.108,.205,.247,.143,wrapping[(id+1)%8]);
            for(let n=-3;n<=3;n++){
              const tint=n%3===0?iron:n%3===1?red:'#2678ad';
              box(u+n*.021,y+.169,.188,.014,.166,.016,tint);
              box(u+n*.021,y+.251,.188,.016,.031,.019,steel);
            }
            sign(u,y+.094,.202,.19,.057,['0.38 mm','0.5 mm','0.7 mm'][j+1],{bg:milk,fg:iron,res:72});
          }else{
            box(u,y+.145,.108,.205,.247,.143,wrapping[id%8]);
            sign(u,y+.145,.183,.203,.246,s.covers[id],{res:96});
          }
        }
        box(0,y+.047,.204,.903,.032,.019,books?wood:accent);
      }
    });
  }
  // Hooks of small bags above the stationery shelves.
  if(stationery){
    for(const dir of sides)local(dir*width,0,offset,dir*Q,()=>{
      box(0,1.601,0,2.68,.414,.043,'#6d9098');
      for(let j=0;j<12;j++){
        const u=(j-5.5)*.214;
        for(const a of sides){
          beam(u,1.761,a*.018,u,1.761,a*.234,.009,steel);
          const shade=pencil[(j+dir+7)%7];
          box(u,1.635,a*.141,.178,.237,.041,shade);
          box(u,1.713,a*.168,.174,.038,.017,paper);
          for(let i=0;i<3;i++)box(u+(i-1)*.046,1.613,a*.164,.021,.123,.027,i===1?yellow:paper);
        }
      }
    });
  }
  // In the narrow stationery shop every accessible wall is used for stock.
  if(mart){
    refrigerator(s,-x+.479,-z+.983,Q,true);
    refrigerator(s,x-1.027,-z+.447,0,true);
    letterBox(s,0,2.596,-z+.096,5.764,.614,0,'朝夕便利    ·    全天营业');
    letterBox(s,.57,1.757,-z+.131,2.629,.499,0,'现烤香肠  热豆浆  饭团',accent,coal);
  }else{
    const line=books?'壹 玖 零 肆   南 门 书 店':'桥 边 文 具';
    letterBox(s,0,2.686,-z+.092,5.35,.617,0,line);
    rack(s,-x+.337,-z+.913,Q,1.536,2.182,6,type,(i,y,w,h)=>stock(s,i,y,w,h,i===4,i));
    rack(s,x-1.057,-z+.345,0,1.814,2.182,6,type,(i,y,w,h)=>stock(s,i,y,w,h,i===4,i));
    post(s,0,1.5,-z+.024,0,books?'湘江小记':'南门口',books?'新 书  上 架':'郡 园  手 账','town',1.179,1.55);
  }
  // Till notices mark the aisle behind the register without blocking it.
  const slips=books?['代订图书','新书预告','读书会']:mart?['热食供应','营业时间','今日特价']:['团购登记','新货到店','试笔纸'];
  local(-1.58,0,-z+.083,0,()=>{
    box(0,1.681,.019,1.364,.981,.064,'#9f6d47');
    slips.forEach((label,i)=>{
      const u=(i-1)*.402,v=1.727-.074*(i%2);
      box(u,v,.071,.355,.517,.043,i===2?'#f3d58b':paper);
      sign(u,v+.137,.097,.304,.104,label,{bg:i===2?'#f3d58b':paper,fg:iron,res:112});
      for(let t=0;t<4;t++)box(u,v+.027-.048*t,.098,.259-(t%2)*.052,.012,.009,slateLine);
      cyl(u,v+.224,.107,.019,.018,.021,red,9,0,Q);
    });
  });
  cabinet(k,0,bar,3.37,.938,.668,brand,books?oak:paper,4);
  pos(k,-.461,.94,bar);
  letterBox(s,0,.487,bar+.388,3.277,.542,0,books?'收 银  ·  订 书':mart?'欢 迎 光 临':'收 银  ·  试 笔');
  if(mart)snackRoller(s,1.079,.947,bar);else{
    tableLight(k,1.352,.944,bar,brand);
    for(let i=0;i<3;i++){
      const u=.457+i*.201;
      for(let j=0;j<5+i;j++){
        const y=.958+j*.026;
        box(u,y,bar,.175,.026,.242,wrapping[(i+j)%8],rand()*.05);
        box(u,y,bar+.001,.169,.017,.245,paper);
      }
    }
  }
  const sheet=books?'书签':mart?'小票':'试笔';
  box(-1.053,.951,bar+.076,.411,.014,.261,milk);
  sign(-1.053,.961,bar+.076,.41,.26,drawing(260,168,c=>{
    fill(c,0,0,260,168,paper);
    text(c,sheet,132,25,31,iron,songs);
    for(let i=0;i<24;i++)stroke(c,25+8.1*i,93+36*cos(i*1.88),33+8.1*i,93+36*cos((i+1)*1.88),2.8,i%4?iron:red);
  }),{rx:-Q,res:144});
  cyl(-1.444,1.008,bar,.073,.061,.138,accent);
  for(let j=0;j<11;j++)beam(-1.441+.036*cos(j),.984,bar+.039*sin(j),-1.441+.068*cos(j),1.162+rand()*.056,bar+.07*sin(j),.006,pencil[j%7],5);
  const wallX=x-.42;
  if(books){
    local(-wallX,0,3.462,Q,()=>{
      cabinet(k,0,0,1.411,.794,.527,wood,oak);
      tableLight(k,.451,.8,0,brand);
      for(const dir of sides){
        box(dir*.112,.821,.008,.214,.047,.286,paper,0,0,dir*.108);
        for(let t=0;t<9;t++)box(dir*.116,.849,.111-t*.025,.142,.004,.004,iron,0,0,dir*.108);
      }
      stool(k,-.049,.792,brand);
    });
    post(s,-x,1.982,3.509,Q,'晚自习前','给 自 己 留 一 页','town');
    s.interact(-2.158,2.697,'翻翻桌上的书','一张旧车票夹在书里。铅笔画的星号旁，有人写了句“下次读到这儿”。');
    s.interact(.012,-2.721,'挑一张书签','纸盒里摆着一排剪成梧桐叶的书签，叶脉上抄着两行小诗。');
  }else if(mart){
    refrigerator(s,-wallX,3.581,Q,true);
    refrigerator(s,wallX,3.581,-Q,true);
    s.interact(-2.587,3.296,'拉开冰柜','一股冷气涌出来。刚刚跑完步的同学把汽水贴在脑门上，舒服得眯起了眼。');
    s.interact(.779,bar+1.033,'看看烤肠机','烤肠滚过一圈又一圈。边上的纸牌写着，番茄酱和孜然粉自己加。');
  }else{
    for(const side of sides)rack(s,side*wallX,3.276,-side*Q,1.183,1.651,4,type,(i,y,w,h)=>stock(s,i,y,w,h,true,7));
    s.interact(-1.037,bar+.997,'在纸上试笔','你在纸角划了两道蓝线。最中间那支黑笔已经在试笔纸上画完了一整座爱晚亭。');
    s.interact(2.138,3.027,'选一盒笔芯','同桌托你买黑色零点五。转身才发现，盒背还印了张小小的课程表。');
  }
  s.npcs.push([books?.934:stationery?.832:-1.143,bar+.931,0],[-(x-.995),-.286,-Q]);
}

// Two print shops. In one the back room is a small ID studio. The other
// has a run of duplicators, a binding press and a large-format paper feed.
function copier(k,x,z,a,trim){
  const {box,sign,cyl,local,rect}=k;
  local(x,0,z,a,()=>{
    const body='#e0e5e2';
    box(0,.416,0,.827,.762,.721,body);
    for(const dir of sides)for(const b of sides)cyl(dir*.326,.062,b*.278,.048,.048,.069,coal,9,0,Q);
    box(0,.493,.361,.749,.539,.012,steel);
    for(let j=0;j<3;j++){
      const y=.301+j*.173;
      box(0,y,.385,.732,.152,.046,body);
      box(0,y+.018,.408,.24,.027,.021,iron);
      sign(-.281,y-.009,.411,.079,.039,j?'A4':'A3',{bg:milk,fg:iron,res:48});
    }
    box(0,.924,-.274,.809,.343,.221,steel);
    box(0,.806,.042,.756,.039,.589,coal);
    box(0,.809,.061,.371,.059,.514,paper,.051);
    box(.31,.925,0,.217,.289,.693,body);
    box(.335,.968,.355,.113,.192,.034,trim);
    box(.334,.971,.374,.046,.027,.007,'#43c892');
    box(.001,1.096,.012,.891,.126,.804,body);
    box(.006,1.177,-.008,.827,.036,.707,coal);
    box(.021,1.239,-.01,.779,.108,.703,body);
    for(let j=0;j<9;j++)box(-.199,1.308,-.265+j*.063,.196,.014,.014,steel);
    box(.251,1.388,-.023,.269,.175,.621,steel);
    box(.018,1.353,-.022,.409,.024,.426,iron,0,0,.039);
    box(.019,1.379,-.022,.365,.035,.391,paper,0,0,.039);
    box(.223,1.219,.425,.316,.215,.071,iron,0,-.4);
    sign(.223,1.239,.457,.251,.156,drawing(200,128,c=>{
      fill(c,0,0,200,128,'#1e5067');
      text(c,'复印',47,33,27,milk);text(c,'01',160,32,29,yellow,number);
      for(let j=0;j<3;j++)fill(c,12+61*j,67,54,49,j===2?'#658e71':steel);
    }),{rx:-.4,res:128});
    rect(0,.04,.938,.932,1.47);
  });
}
function deskComputer(k,x,y,z,photo){
  const {box,sign,ball}=k;
  box(x,y+.018,z,.277,.036,.196,iron);
  box(x,y+.106,z-.033,.079,.181,.041,coal);
  box(x,y+.285,z,.619,.36,.058,coal);
  sign(x,y+.289,z+.031,.596,.313,drawing(520,280,c=>{
    fill(c,0,0,520,280,'#29394b');fill(c,3,4,515,23,'#667585');
    text(c,photo?'校园照片  ·  预览':'社团招新  ·  双面打印',104,16,15,milk);
    fill(c,0,240,520,40,'#192634');
    for(let i=0;i<7;i++)fill(c,23+i*34,252,19,18,pencil[i]);
    for(let i=0;i<7;i++)fill(c,18,38+28*i,17,17,'#86939e');
    if(photo){
      fill(c,58,43,309,187,'#649ca5');disc(c,301,95,28,'#ffe1a4');
      fill(c,58,171,309,59,'#507853');
      fill(c,90,115,212,78,clay);
      for(let i=0;i<10;i++)for(let j=0;j<3;j++)fill(c,95+21*i,124+21*j,13,14,'#dde7dd');
      for(let j=0;j<6;j++)disc(c,118+39*j,183,23,j%2?'#316458':'#255848');
    }else{
      fill(c,136,38,147,193,milk);
      text(c,'社团招新',209,66,27,iron);
      fill(c,149,94,119,55,orange);
      for(let j=0;j<5;j++)fill(c,149,163+j*11,83+29*(j%2),6,green);
    }
    for(let j=0;j<8;j++)fill(c,388,47+j*23,36+(j%4)*21,9,j%3?steel:green);
  }),{res:300});
  box(x,y+.019,z+.264,.441,.033,.163,iron);
  for(let j=0;j<4;j++)for(let i=0;i<12;i++)box(x+(i-5.5)*.035,y+.039,z+.214+.032*j,.031,.015,.027,(j+i)%8?steel:paper);
  ball(x+.325,y+.022,z+.28,.037,.026,.069,coal,1);
}
function paperRack(s,x,z,a,w,h=2.1) {
  rack(s,x,z,a,w,h,5,'metal',(i,y,width,top)=>{
    const n=floor(width/.36);
    for(let t=0;t<n;t++){
      const u=(t-(n-1)*.5)*width/n;
      if(i>=3){
        for(let j=-2;j<=2;j++){
          const ink=pencil[(j+2+t+i)%7];
          s.k.box(u+.061*j,y+.143,0,.057,.286,.278,ink);
          s.k.box(u+.061*j,y+.195,.141,.042,.134,.009,paper);
          s.k.cyl(u+.061*j,y+.07,.147,.013,.013,.013,iron,8,0,Q);
        }
      }else{
        for(let j=0;j<3+i;j++){
          const v=y+.028+.054*j;
          s.k.box(u,v,0,.315,.051,.284,milk);
          s.k.box(u,v,.144,.11,.047,.019,pencil[(t+i)%7]);
          s.k.sign(u,v,.155,.093,.041,i%2?'80 g':'A4',{bg:null,fg:paper,res:48});
        }
      }
    }
  });
}
function tripod(k,x,z,h,r){
  for(let j=0;j<3;j++){
    const a=j*TAU/3-.2;
    k.beam(x,.67,z,x+r*cos(a),.044,z+r*sin(a),.019,iron,7);
    k.beam(x,.335,z,x+.61*r*cos(a),.289,z+.61*r*sin(a),.008,steel,6);
    k.cyl(x+r*cos(a),.034,z+r*sin(a),.027,.029,.064,coal);
  }
  k.cyl(x,.697,z,.027,.027,.779,steel);
  k.cyl(x,h*.5+.523,z,.019,.019,h-1.036,iron);
  k.cyl(x,1.072,z,.041,.041,.057,coal);
  k.circle(x,z,r,h+.21);
}
function studio(s){
  const {k,x,z}=s,{box,cyl,beam,local,sign,rect}=k;
  const u=-.638,v=-z+.56;
  // Suspended seamless rolls continue onto the floor below the portrait stool.
  for(const dir of sides){
    cyl(u+dir*1.519,1.462,v,.025,.028,2.923,iron);
    box(u+dir*1.519,.063,v,.361,.084,.596,iron);
    box(u+dir*1.519,2.847,v,.076,.054,.732,steel);
  }
  ['#ad433e',paper,'#4386be'].forEach((col,j)=>{
    cyl(u,2.843,v-.236+j*.228,.089,.089,3.14,col,18,0,0,Q);
  });
  box(u,1.449,v+.294,2.952,2.76,.019,'#4386be');
  box(u,.083,v+.356,2.953,.207,.021,'#4386be',0,-.823);
  box(u,.012,v+.951,2.953,.011,1.089,'#4386be');
  rect(u,v+.068,3.297,.498,2.953);
  stool(k,u,v+1.092,coal,.567,.206);
  for(const dir of sides){
    const cx=u+dir*1.739,cz=v+2.01;
    tripod(k,cx,cz,1.733,.311);
    local(cx,1.733,cz,-dir*Q*1.296,()=>{
      box(0,0,-.091,.191,.157,.31,coal);
      cyl(0,0,.118,.47,.085,.353,iron,8,0,Q);
      cyl(0,0,.299,.449,.463,.032,'#fffce8',8,0,Q);
      for(let n=0;n<8;n++){
        const a=n*TAU/8;
        beam(cos(a)*.072,sin(a)*.072,-.054,cos(a)*.472,sin(a)*.472,.297,.006,coal,5);
      }
      box(0,.039,-.254,.125,.038,.011,'#82b297');
    });
  }
  tripod(k,u,-.534,1.394,.296);
  local(u,1.447,-.534,PI,()=>{
    box(0,0,0,.242,.155,.123,coal);
    box(-.083,.006,.021,.078,.185,.121,iron);
    box(0,.094,0,.081,.049,.108,coal);
    for(let i=0;i<5;i++)cyl(.026,0,.072+.038*i,.073,.072,.036,i===1?red:i%2?iron:coal,18,0,Q);
    cyl(.026,0,.251,.066,.069,.018,'#336789',18,0,Q);
    box(0,0,-.065,.142,.104,.017,'#4889bd');
    for(let i=0;i<3;i++)cyl(.095,.043-.038*i,-.066,.009,.009,.018,steel,8,0,Q);
    cyl(-.091,.107,0,.024,.023,.018,red);
  });
  paperRack(s,x-.378,-z+1.138,-Q,1.748);
  letterBox(s,-.62,3.191,-z+.169,3.793,.326,0,'证 件 照    ·    即 拍 即 取');
  sign(u,.023,v+1.478,.414,.122,'请 坐',{bg:'#38709e',fg:milk,rx:-Q,res:128});
  s.interact(u+.767,v+1.375,'理理衣领','蓝底幕布前有张圆凳。你刚坐稳，就听见一声“来，看镜头，笑一笑”。');
  s.interact(1.544,1.192,'看一版小照片','相纸还带着热气。一排蓝底的一寸照，第二张的刘海翘了起来。');
  s.npcs.push([.92,.017,.64],[-1.468,1.744,-Q]);
}
function printerWorks(s){
  const {k,x,z}=s,{local,box,cyl,beam,sign,rect}=k;
  for(let i=0;i<3;i++)copier(k,-1.071+i*1.135,-z+.878,0,i===1?orange:green);
  // Wide paper rolls for the plotter are stored vertically beside it.
  for(let j=-2;j<=2;j++){
    const u=-2.356+j*.217,h=1.297+.25*cos(j*2.41);
    cyl(u,h*.5,-z+.688,.099,.099,h,j%2?paper:'#cba370',12);
    cyl(u,h+.02,-z+.688,.052,.052,.043,oak,12);
    cyl(u,h+.043,-z+.688,.038,.038,.004,darkWood,12);
  }
  box(-2.333,.248,-z+.685,1.271,.49,.979,iron);
  rect(-2.333,-z+.685,1.271,.979,1.541);
  letterBox(s,0,2.797,-z+.106,5.114,.58,0,'图 文 快 印    ·    装 订');
  letterBox(s,0,2.154,-z+.136,4.562,.398,0,'黑白彩印   双面复印   海报展板',paper,iron);
  paperRack(s,x-.356,-z+1.473,-Q,2.458);
  // A roll plotter with an untrimmed colour proof.
  local(-x+.653,0,-2.389,Q,()=>{
    for(const d of sides){
      box(d*.791,.464,0,.092,.851,.129,iron);
      box(d*.791,.073,0,.105,.084,.713,steel);
      box(d*.795,1.013,.067,.236,.394,.682,steel);
      for(const b of sides)cyl(d*.795,.047,b*.335,.039,.039,.098,coal,8,0,0,Q);
    }
    box(0,1.063,.095,1.521,.318,.524,iron);
    box(0,1.178,.135,1.343,.072,.434,paper);
    cyl(0,.816,.218,.081,.081,1.46,milk,16,0,0,Q);
    box(0,.676,.342,1.339,.584,.037,paper);
    sign(0,.679,.363,1.316,.562,drawing(640,280,c=>{
      fill(c,0,0,640,280,'#fbecd3');
      disc(c,108,137,90,orange);
      for(let i=0;i<5;i++)stroke(c,14,152+17*i,201,152+17*i,12,green);
      text(c,'校 园 艺 术 节',422,111,42,iron);
      text(c,'社 团 联 合 展 演',424,189,27,red);
    }),{res:432});
    rect(0,0,1.849,.865,1.264);
  });
  cabinet(k,-.932,-1.26,1.942,.866,.923,steel,paper);
  box(-1.325,.901,-1.294,.92,.069,.528,coal);
  box(-1.325,.951,-1.296,.436,.072,.315,paper);
  box(-1.325,1.012,-1.521,.841,.238,.113,s.brand);
  for(let i=0;i<20;i++)box(-1.749+i*.044,.95,-1.411,.023,.07,.086,steel);
  for(const a of sides)beam(-1.325+a*.375,.92,-1.546,-1.325+a*.375,1.239,-1.319,.014,iron);
  beam(-1.708,1.239,-1.319,-.942,1.239,-1.319,.029,red);
  for(let i=0;i<3;i++)box(-.368,.9+.046*i,-1.325,.244,.036,.374,wrapping[i]);
  s.interact(-1.006,-.251,'看看装订样本','社团画册刚压好封面。翻到最后一页，竟然有一整张留白给大家签名。');
  s.interact(1.13,-2.604,'听打印机出纸','机子响了一阵又安静下来。今天印的最后一张是运动会的接力名单。');
  s.npcs.push([1.547,.267,Q],[-1.516,1.649,-Q]);
}
function printing(s){
  const {k,x,z,kind,brand}=s,{local,cyl,box,sign}=k,photo=kind==='photo';
  if(photo)studio(s);else printerWorks(s);
  // Collection bench with separate workstations for preview and payment.
  local(x-.513,0,.831,-Q,()=>{
    cabinet(k,.027,0,3.426,.839,.794,brand,oak,5);
    deskComputer(k,.168,.842,-.126,photo);
    pos(k,.999,.841,0,'取 件 号');
    for(let i=0;i<6;i++){
      const t=-1.377+.311*(i%3),v=i<3?-.197:.147;
      box(t,.885,v,.269,.084,.246,milk);
      box(t,.927,v,.27,.005,.068,wrapping[i]);
    }
    for(let i=0;i<7;i++){
      const u=.995-i*.343;
      box(u,1.819,-.45,.304,.456,.039,iron);
      box(u,1.821,-.424,.276,.416,.027,paper);
      for(let j=0;j<2;j++)for(let n=0;n<2;n++){
        const t=u+(n-.5)*.126,y=1.819+(j-.5)*.19;
        box(t,y,-.405,.112,.161,.019,['#3587ac',red,green][i%3]);
        box(t,y-.033,-.389,.082,.008,.01,paper);
        box(t,y-.054,-.389,.064,.008,.01,paper);
      }
    }
    letterBox(s,0,2.386,-.419,3.273,.373,0,photo?'选 片   取 照':'文 件 预 览   取 稿');
  });
  copier(k,-x+.577,1.375,Q,brand);
  copier(k,-x+.577,2.463,Q,green);
  post(s,-x,2.139,1.077,Q,'郡园印象','一 起 走 过 南 门 口','town',.748,1.019);
  post(s,-x,2.124,2.328,Q,photo?'旅行相册':'社团海报',photo?'定 格 长 沙':'校 园 艺 术 节','sweet',.742,1.019);
  if(!photo)paperRack(s,-x+.348,3.716,Q,1.193,1.838);
  fan(s,-x+.028,2.827,-.25,Q);
}

// Repair shop. Display the same working cycle as the rider's, on a stand.
function wheel(k,x,y,z,r=.348,spokes=false) {
  const {beam,cyl}=k;
  const seg=32;
  for(let i=0;i<seg;i++){
    const a=TAU*i/seg,b=TAU*(i+1)/seg;
    const arc=(radius,girth,paint,edges)=>beam(x+radius*cos(a),y+radius*sin(a),z,x+radius*cos(b),y+radius*sin(b),z,girth,paint,edges);
    arc(r,.029,'#252727',7);
    if(spokes){
      arc(r-.033,.015,steel,6);
      if(i%2===0)beam(x+.043*cos(a+.616),y+.043*sin(a+.616),z+(i%4?-.035:.035),x+(r-.034)*cos(a),y+(r-.034)*sin(a),z,.0029,chrome,4);
    }else if(i%2===0){
      const p=a+.024;
      beam(x+(r+.029)*cos(a),y+(r+.029)*sin(a),z-.012,x+(r+.029)*cos(p),y+(r+.029)*sin(p),z+.012,.0047,iron,4);
    }
  }
  if(spokes){
    cyl(x,y,z,.046,.046,.11,iron,14,0,Q);
    cyl(x,y,z,.017,.017,.153,chrome,12,0,Q);
  }
}
function floorPump(k,x,z){
  const {box,cyl,beam,sign}=k;
  box(x,.044,z,.377,.069,.188,coal);
  cyl(x,.388,z,.044,.053,.638,orange,14);
  cyl(x,.682,z,.054,.054,.071,coal);
  cyl(x,.809,z,.017,.017,.207,steel);
  beam(x-.158,.907,z,x+.158,.907,z,.029,coal,9);
  cyl(x,.176,z+.106,.072,.072,.078,coal,15,0,Q);
  cyl(x,.176,z+.148,.061,.061,.012,milk,15,0,Q);
  beam(x,.176,z+.157,x-.043,.196,z+.157,.004,red,5);
  sign(x,.456,z+.047,.069,.262,'打气',{bg:orange,fg:milk,vertical:true,res:96});
  for(let i=0;i<23;i++){
    const p=t=>[x+.072+.211*sin(PI*t),.106+.829*t-.142*(t**5),z+.049*cos(PI*t)];
    beam(...p(i/23),...p((i+1)/23),.011,iron,5);
  }
  k.rect(x,z,.501,.388,.962);
}
function cycleWorks(s){
  const {k,x,z,w,brand,accent,ink}=s,{box,cyl,beam,ball,local,sign,rect}=k;
  const bike=createBike({color:'#e3a52f'});
  bike.pose({rider:true});
  const rear=bike.root.getObjectByName('rear-wheel');
  if(rear)k.anim(t=>{rear.rotation.x=-t*.847});
  bike.root.rotation.y=-Q;
  bike.root.position.set(.039,.538,-1.371);k.add(bike.root);
  rect(0,-1.39,1.982,.837,1.673);
  const frameY=1.307;
  box(0,.042,-1.504,1.992,.077,.94,'#505957');
  for(const d of sides){
    box(d*.647,.123,-1.43,.099,.095,.728,red);
    beam(d*.649,.172,-1.718,0,.725,-1.748,.029,iron);
    box(d*.969,.087,-1.504,.034,.009,.914,yellow);
  }
  cyl(0,.814,-1.747,.048,.049,1.496,steel);
  box(0,frameY,-1.564,.12,.125,.444,red);
  box(0,frameY,-1.366,.085,.088,.157,iron);
  sign(0,.087,-1.136,.866,.151,'养 护 工 位',{rx:-Q,bg:iron,fg:ink,res:168});
  // Punched tool board and labelled parts drawers, in the colours of the facade.
  cabinet(k,0,-z+.501,w-1.982,.931,.809,brand,steel,5);
  for(let j=-2;j<=2;j++){
    const u=j*.931;
    for(let h=0;h<4;h++){
      const v=.221+h*.173;
      box(u,v,-z+.945,.904,.155,.048,j===1?red:brand);
      box(u,v+.025,-z+.979,.791,.025,.032,steel);
      if(j!==1)box(u-.231,v-.038,-z+.976,.119,.046,.022,paper);
    }
  }
  box(0,1.811,-z+.126,4.79,1.477,.109,coal);
  sign(0,1.814,-z+.185,4.718,1.397,drawing(860,260,c=>{
    fill(c,0,0,860,260,'#3d535e');
    for(let j=0;j<65;j++)for(let i=0;i<19;i++)disc(c,12+j*13,13+i*13,2.5,'#1a2c36');
  }),{res:720});
  for(let j=0;j<9;j++){
    const u=-2.175+.148*j,h=.516-j*.024;
    cyl(u,2.281,-z+.234,.024,.024,.102,steel,7,0,Q);
    box(u,2.244-h*.5,-z+.255,.036,h,.034,chrome);
    for(const d of sides){
      const v=d>0?2.23:2.257-h;
      box(u,v,-z+.25,.09,.05,.039,chrome);
      for(const t of sides)box(u+t*.044,v+d*.034,-z+.255,.022,.068,.033,chrome,0,0,-t*d*.174);
    }
  }
  for(let j=0;j<7;j++){
    const u=-2.095+j*.173;
    cyl(u,1.511,-z+.226,.015,.015,.289,steel,7);
    cyl(u,1.324,-z+.226,.044,.034,.154,j%2?red:gold,8);
  }
  for(let j=-1;j<=1;j++){
    const u=.558+j*.923;
    wheel(k,u,1.961,-z+.264,.348,j===0);
    box(u,2.293,-z+.249,.033,.052,.188,steel);
    sign(u,1.367,-z+.216,.518,.141,['内 胎','轮 组','外 胎'][j+1],{bg:paper,fg:iron,res:128});
  }
  letterBox(s,0,2.924,-z+.124,4.787,.575,0,'东 塘 修 车');
  for(let j=0;j<8;j++){
    const u=1.248+j*.133;
    cyl(u,1.04,-z+.619,.051,.053,.219,j%2?green:orange,10);
    cyl(u,1.163,-z+.619,.029,.042,.043,coal,10);
    cyl(u,1.041,-z+.619,.053,.054,.08,paper,10);
  }
  pos(k,-1.744,.931,-z+.51);
  local(-x+.377,0,.346,Q,()=>{
    rack(s,0,0,0,3.026,1.373,3,'black',(i,y,w,h)=>{
      for(let j=-3;j<=3;j++){
        const u=j*.41;
        if(i===2){
          ball(u,y+.132,.064,.163,.132,.155,pencil[j+3],1);
          cyl(u,y+.052,.064,.166,.164,.036,coal,14);
          for(const d of sides)box(u+.039*d,y+.212,.151,.033,.018,.076,iron,0,.832);
        }else{
          box(u,y+.138,0,.37,.276,.376,wrapping[(i+j+3)%8]);
          box(u,y+.14,.191,.313,.077,.017,paper);
          sign(u,y+.14,.203,.273,.064,i?'脚 踏':'链 条',{bg:paper,fg:iron,res:80});
        }
      }
    });
    for(let j=-1;j<=1;j++){
      wheel(k,j*.919,2.115,.003,.36,true);
      box(j*.919,2.464,-.15,.044,.031,.391,iron);
    }
  });
  local(x-.551,0,-.387,-Q,()=>{
    cabinet(k,0,0,2.271,.879,.738,red,steel,3);
    const c=1.227;
    for(let a=0;a<2;a++)box(0,1.112,.09-.18*a,.051,.471,.04,iron);
    wheel(k,0,c,.017,.312,true);
    for(let t=0;t<5;t++)box(.467+t*.069,1.009,.067,.059,.26,.217,pencil[t]);
    letterBox(s,0,2.007,-.48,2.126,.341,0,'校 圈    补 胎    调 试');
  });
  floorPump(k,2.168,2.151);
  floorPump(k,2.746,2.156);
  letterBox(s,x-.063,1.51,2.256,.989,.346,-Q,'免费打气',paper,red);
  stool(k,-2.451,2.904,red);
  post(s,-x,1.945,2.938,Q,'沿江骑行','南 门 口   去 江 边','town');
  fan(s,x-.074,2.788,-2.425,-Q);
  s.interact(.064,-.429,'看看修车架','黄色单车架在半空。后轮还在慢慢转，飞轮轻轻地咔哒作响。');
  s.interact(1.358,2.043,'借用打气筒','师傅指了指门边。打完气，记得把软管挂回去。');
  s.npcs.push([-1.826,-.629,.998],[2.028,.362,Q]);
}

// Curved, folded petals and veined leaves share one double-sided surface.
function flowerGarden(s){
  const {k,rand}=s,{cyl,ball,beam}=k;
  const points=[],colours=[];
  const flowers=[
    ['向日葵','#ffb922','#ffe078','#583321',15,.093],
    ['洋桔梗','#e88da7','#ffbfbe','#f4db87',7,.058],
    ['小雏菊','#fff7da','#f5ecce','#edaa27',10,.054],
    ['玫瑰','#b72f43','#e85961','#9c293e',7,.062],
    ['郁金香','#f28845','#fda46f','#fa7534',6,.067],
    ['尤加利','#5e8a70','#82ac79','#608163',0,.079],
  ];
  const pencil=new T.Vector3();
  function petal(m,x,y,z,a,r,width,lift,arc,color){
    const shade=new T.Color(color);
    const line=(forward,across,up)=>[x+forward*cos(a)-across*sin(a),y+up,z+forward*sin(a)+across*cos(a)];
    const arr=[line(0,0,0),line(r*.61,0,lift*.52+arc),line(r,0,lift),
      line(r*.39,-width*.77,lift*.3),line(r*.39,width*.77,lift*.3),
      line(r*.838,-width*.752,lift*.8),line(r*.838,width*.752,lift*.8)];
    for(const p of [0,3,1,0,1,4,3,5,1,1,5,2,1,2,6,4,1,6]){
      pencil.fromArray(arr[p]).applyMatrix4(m);
      points.push(pencil.x,pencil.y,pencil.z);
      const v=p===1?1.12:p===0?.72:.965;
      colours.push(shade.r*v,shade.g*v,shade.b*v);
    }
  }
  function bunch(x,y,z,id,n=9,wrapped=false){
    const [label,tint,lighter,disk,count,radius]=flowers[id];
    const m=k.getMatrix(),greenery=id===5,sun=id===0,tulip=id===4;
    const rose=id===3,base=wrapped?.314:.348;
    if(wrapped){
      cyl(x,y+.206,z,.186,.066,.373,'#e6c595',10);
      cyl(x,y+.195,z,.134,.123,.051,red,10);
      for(const dir of sides)ball(x+.061*dir,y+.195,z+.128,.071,.053,.045,red);
    }else{
      cyl(x,y+.17,z,.172,.111,.334,id%2?'#789091':'#e3c090',14);
      cyl(x,y+.33,z,.181,.178,.033,id%2?steel:'#b48d5a',14);
      cyl(x,y+.351,z,.158,.163,.009,'#3e5948',14);
      k.sign(x,y+.208,z+.15,.208,.079,label,{bg:milk,fg:coal,res:96,rx:.14});
    }
    for(let j=0;j<n;j++){
      const a=2.399*j,ring=Math.sqrt(j/n)*.25;
      const u=x+ring*cos(a),v=z+ring*sin(a),h=y+base+.498-.64*ring+rand()*.104;
      const startX=x+ring*.357*cos(a),startZ=z+ring*.357*sin(a);
      beam(startX,y+.219,startZ,u,h,v,sun?.009:.005,green,5);
      const leaves=greenery?7:3;
      for(let i=0;i<leaves;i++){
        const p=.326+i*.56/leaves,dx=startX*(1-p)+u*p,dz=startZ*(1-p)+v*p;
        const leaf=greenery?.087:.111;
        petal(m,dx,(y+.219)*(1-p)+h*p,dz,a+i*2.399,leaf,greenery?.053:.038,.046+rand()*.061,.017,
          greenery?(i%2?tint:lighter):i%2?'#446d43':'#779849');
      }
      if(!greenery){
        for(let i=0;i<count;i++){
          const q=a+TAU*i/count;
          const size=radius*(.892+rand()*.216);
          const rise=(tulip?.079:rose?.047:.013)+sin(q)*radius*.487;
          petal(m,u,h,v,q,size,sun?.019:rose||tulip?.035:.026,rise,.019,i%2?lighter:tint);
          if(rose)petal(m,u,h+.017,v,q+.16,size*.627,.023,rise*.78,.013,tint);
        }
        const r=sun?.048:rose||tulip?.027:.019;
        ball(u,h+.021,v,r,sun?.029:rose?.034:.018,r,disk);
      }
    }
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name='鲜花与枝叶';mesh.castShadow=true;mesh.receiveShadow=true;k.add(mesh);
  }
  return {bunch,finish};
}
function florist(s){
  const {k,x,z,w,brand,ink,accent,rand}=s;
  const {local,box,cyl,beam,sign,rect}=k;
  const {bunch,finish}=flowerGarden(s);
  const counter=-z+1.868;
  cabinet(k,0,counter,3.869,.906,.883,'#6f927f',oak,4);
  letterBox(s,0,.496,counter+.493,3.663,.574,0,'晴 天 花 店',accent,milk);
  pos(k,-1.407,.911,counter);
  bunch(.175,.909,counter+.071,0,7,true);
  bunch(.747,.91,counter+.058,3,8,true);
  tableLight(k,1.494,.908,counter,green);
  // Ribbon spools and kraft wraps in the work area.
  box(0,.909,-z+.279,4.887,.088,.497,wood);
  rect(0,-z+.272,4.861,.512,1.978);
  for(let i=0;i<10;i++){
    const u=-1.804+i*.398;
    for(let j=0;j<2;j++){
      const h=1.223+.464*j;
      cyl(u,h,-z+.244,.148,.146,.311,wrapping[(i+3*j)%8],14,0,0,Q);
      for(const a of sides)cyl(u+a*.149,h,-z+.244,.155,.155,.015,oak,14,0,0,Q);
    }
    box(u,.979,-z+.386,.211,.043,.143,wrapping[i%8]);
  }
  for(let j=0;j<2;j++)beam(-2.063,1.223+j*.464,-z+.244,2.063,1.223+j*.464,-z+.244,.024,steel);
  for(const a of sides)box(2.038*a,1.321,-z+.209,.047,1.156,.412,wood);
  box(0,1.945,-z+.246,4.08,.066,.469,oak);
  sign(0,2.482,-z+.12,3.661,.923,drawing(660,164,c=>{
    fill(c,0,0,660,164,'#f6d6b0');text(c,'今日花信',330,67,58,ink,songs,500);
    text(c,'向 日 葵    洋 桔 梗    玫 瑰    小 雏 菊',326,130,21,accent);
    for(const d of sides){
      const u=330+d*233;
      for(let j=0;j<12;j++)disc(c,u+24*cos(j*TAU/12),64+24*sin(j*TAU/12),11,gold);
      disc(c,u,64,17,darkWood);
    }
  }),{res:480});
  local(-x+.373,0,1.073,Q,()=>{
    for(let j=0;j<2;j++){
      const h=.761-j*.459;
      box(0,h*.5,j*.518,4.01,h,.527,j?wood:darkWood);
      box(0,h,j*.518,4.036,.051,.573,oak);
      rect(0,j*.518,4.042,.565,h+.782);
      for(let i=0;i<7;i++)bunch((i-3)*.561,h+.03,j*.518,(i*5+j*4)%6,8);
    }
  });
  local(x-.432,0,-.633,-Q,()=>{
    for(let j=0;j<5;j++){
      const u=(j-2)*.402;
      const h=.983+rand()*.552;
      cyl(u,h*.5,.05,.149,.142,h,wrapping[j],14);
      cyl(u,h+.041,.05,.071,.076,.084,oak,14);
      cyl(u,h+.083,.05,.051,.057,.009,darkWood,14);
    }
    box(0,.255,.189,2.145,.51,.446,oak);
    for(let j=-4;j<=4;j++)box(j*.235,.256,.418,.054,.497,.022,wood);
    rect(0,.138,2.167,.636,1.544);
    letterBox(s,0,2.035,-.34,2.017,.318,0,'花 束 包 装',accent,milk);
  });
  local(x-.48,0,1.864,-Q,()=>{
    cabinet(k,0,0,1.994,.829,.583,wood,oak);
    box(0,1.651,-.371,1.941,1.283,.095,'#b68e65');
    for(let i=0;i<3;i++)for(let j=0;j<5;j++){
      const u=-.691+.346*j,v=1.316+i*.343;
      const colors=['#fff6d8','#ffdebf','#d3ddd2','#d5e9ec'];
      const msg=['给老师','谢谢你','加油！','好朋友','毕业快乐','明天见'];
      box(u,v,-.31,.27,.231,.025,colors[(i+j)%4]);
      sign(u,v,-.292,.256,.212,msg[(i+j)%6],{bg:colors[(i+j)%4],fg:ink,font:'KaiTi',res:112});
      cyl(u,v+.096,-.284,.013,.013,.019,red,9,0,Q);
    }
    bunch(.601,.832,.023,2,7);
    for(let i=0;i<9;i++)box(-.319,.845+.007*i,.011,.335,.006,.247,wrapping[i%8],rand()*.237);
    tableLight(k,-.787,.83,.035,green);
  });
  // A tall house plant by the window and smaller suspended pots.
  for(const t of sides){
    const u=t*(x-.547);
    bunch(u,.015,z-.715,5,14);
    k.circle(u,z-.715,.341,.861);
    for(let j=0;j<2;j++){
      const v=-.734+j*2.069;
      for(let i=0;i<3;i++){
        const a=TAU*i/3;
        beam(u,3.587,v,u+.152*cos(a),2.005,v+.152*sin(a),.007,wood);
      }
      bunch(u,1.916,v,5,6);
    }
  }
  finish();
  s.interact(.037,counter+1.119,'挑一枝向日葵','花瓣上还挂着细小的水珠。包花的人替你挑了一朵最精神的，扎上墨绿的缎带。');
  s.interact(1.898,1.886,'挑一张小卡片','有人在试写纸上反复写着“谢谢老师”，最后一笔拐成了小小的笑脸。');
  s.npcs.push([-1.287,-.709,-.792],[1.421,-1.197,-.29]);
}

// Several kinds of bread are baked here, plus a separate chilled pastry case.
const breadNames=['牛角包  6','菠萝包  5','红豆面包  4','鲜奶吐司  9','草莓蛋糕  12','黄油餐包  5'];
function pastry(k,x,y,z,style){
  const {ball,cyl,box,beam}=k;
  const crust='#cb7335',pastry='#e39a46',toast='#efb45f';
  if(style===0){
    for(let i=-3;i<=3;i++){
      const u=x+.029*i,v=z+.0061*i*i,dim=.071-.012*abs(i);
      ball(u,y+dim*.804,v,dim*.771,dim*.81,dim,i%2?crust:pastry,1);
      box(u,y+dim*1.555,v,.013,.009,dim*.68,toast,.146*i);
    }
  }else if(style===1){
    cyl(x,y+.035,z,.119,.092,.069,toast,14);
    ball(x,y+.064,z,.123,.073,.119,pastry,1);
    for(const a of sides)for(let j=-1;j<=1;j++){
      const t=.049*j;
      beam(x-.063,y+.115-abs(t)*.13,z+t-a*.037,x+.063,y+.115-abs(t)*.13,z+t+a*.037,.009,toast,6);
    }
  }else if(style===3){
    box(x,y+.072,z,.221,.144,.183,crust);
    for(let j=-2;j<=2;j++){
      ball(x+j*.041,y+.143,z,.053,.062,.093,pastry,1);
      box(x+j*.041,y+.088,z+.093,.037,.139,.011,'#f5d380');
    }
  }else if(style===4){
    cyl(x,y+.083,z,.106,.106,.155,'#f8ddb8',20);
    cyl(x,y+.083,z,.108,.108,.021,'#de7381',20);
    cyl(x,y+.159,z,.111,.108,.014,milk,20);
    for(let j=0;j<7;j++){
      const a=j*TAU/7,u=x+.063*cos(a),v=z+.063*sin(a);
      ball(u,y+.171,v,.031,.036,.031,j%2?milk:red);
      if(!(j%2))ball(u,y+.202,v,.014,.007,.016,green);
    }
  }else{
    const bean=style===2;
    cyl(x,y+.033,z,.109,.084,.066,toast,13);
    ball(x,y+.067,z,.117,.063,.117,bean?crust:pastry,1);
    if(bean)for(let j=0;j<13;j++){
      const a=j*2.399,t=j*.0034;
      ball(x+t*cos(a),y+.127-.143*t,z+t*sin(a),.006,.004,.011,j%5?milk:darkWood);
    }
    else box(x,y+.122,z,.064,.026,.068,'#ffdc79');
  }
}
function pastryCase(s,x,z,a,n,styles,low=false){
  const {k}=s,{local,box,rect,sign}=k;
  local(x,0,z,a,()=>{
    const w=.933*n,h=low?1.091:1.46,top=low?2:3;
    box(0,.213,0,w,.416,.786,wood);
    box(0,.076,0,w+.072,.112,.804,darkWood);
    box(0,.355,.39,w+.049,.043,.069,gold);
    box(0,h,0,w+.063,.071,.839,oak);
    rect(0,0,w+.074,.879,h+.037);
    for(let j=0;j<=n;j++)for(const dir of sides)box((j-n*.5)*.933,h*.5+.197,dir*.372,.037,h-.376,.047,wood);
    for(let m=0;m<top;m++){
      const y=.451+.337*m;
      box(0,y-.036,0,w,.039,.738,oak);
      box(0,y-.026,.349,w,.046,.057,darkWood);
      box(0,y+.227,-.344,w,.025,.056,'#ffdf95');
      for(let j=0;j<n;j++){
        const t=(j-(n-1)*.5)*.933,id=styles[(m*n+j)%styles.length];
        box(t,y,.034,.857,.033,.554,id===4?milk:clay);
        box(t,y+.019,.034,.812,.008,.526,paper);
        for(let p=-1;p<=1;p++)for(const dir of sides)pastry(k,t+p*.266,y+.025,dir*.131+(id===0?-.009:.026),id);
        sign(t,y+.068,.329,.461,.108,breadNames[id],{bg:paper,fg:darkWood,border:wood,res:128});
      }
    }
    for(const d of sides){
      s.pane(0,(h+.356)*.5,.393*d,w-.067,h-.422);
      s.pane(w*.5*d,(h+.356)*.5,0,.754,h-.42,d*Q);
    }
  });
}
function bakery(s){
  const {k,x,z,w,brand,ink}=s;
  const {local,box,beam,cyl,rect,sign}=k;
  const bar=-z+2.338;
  pastryCase(s,.942,bar,0,3,[3,2,0,1,5,3,4,4,2]);
  cabinet(k,-1.321,bar,1.598,.939,.786,brand,oak,2);
  pos(k,-1.564,.943,bar);
  for(let i=0;i<7;i++)box(-.788,.959+i*.028,bar,.368,.027,.282,i%2?oak:clay,i*.012);
  letterBox(s,-1.329,.542,bar+.46,1.46,.517,0,'收 银 台');
  // Stacked deck oven with a warm crumb tray and temperature dials.
  for(let t=0;t<2;t++){
    const u=-2.171+t*1.522;
    box(u,1.044,-z+.543,1.445,2.053,.866,steel);
    box(u,.164,-z+.561,1.489,.238,.929,iron);
    for(let i=0;i<3;i++){
      const yy=.591+i*.578;
      box(u,yy,-z+.996,1.381,.547,.109,iron);
      box(u-.119,yy,-z+1.055,1.068,.351,.021,'#774438');
      box(u-.119,yy-.061,-z+1.073,1.036,.048,.017,'#be7641');
      for(let j=-2;j<=2;j++){
        box(u-.121+j*.184,yy-.041,-z+1.089,.17,.075,.023,gold);
        k.ball(u-.121+j*.184,yy+.004,-z+1.096,.085,.058,.046,orange);
      }
      box(u-.125,yy+.199,-z+1.111,1.067,.031,.071,chrome);
      cyl(u+.536,yy-.113,-z+1.082,.051,.05,.062,steel,14,0,Q);
      sign(u+.54,yy+.081,-z+1.057,.207,.104,i===1?'180°':'160°',{bg:coal,fg:orange,res:96});
    }
    rect(u,-z+.576,1.475,1.123,2.085);
  }
  // Cooling shelf behind the display.
  rack(s,1.589,-z+.429,0,2.128,1.997,5,'wood',(i,y,w,h)=>{
    for(let j=-3;j<=3;j++)pastry(k,j*.267,y,.04,[3,3,1,5,0][i]);
  });
  letterBox(s,0,2.772,-z+.165,w-.822,.691,0,'街 角 面 包 房');
  pastryCase(s,-x+.528,.869,Q,3,[2,1,0,5,1,3],true);
  pastryCase(s,x-.527,-.119,-Q,2,[4,4,1,0,2,5]);
  local(x-.487,0,2.471,-Q,()=>{
    cabinet(k,0,0,1.832,.834,.659,wood,oak);
    for(let j=0;j<10;j++){
      const h=.86+.025*j;
      box(-.442,h,0,.636,.026,.474,clay);
      box(-.442,h+.012,0,.583,.01,.427,paper);
    }
    for(let j=0;j<4;j++){
      const u=.13+.173*j;
      for(const a of sides){
        beam(u,.889,-.201,u+a*.047,.894,.147,.007,chrome);
        box(u+a*.047,.895,.178,.039,.024,.079,steel);
      }
    }
    letterBox(s,0,1.397,-.386,1.578,.3,0,'取 托 盘  和 夹 子',brand,ink);
  });
  post(s,-x,1.968,.752,Q,'刚出炉','鲜 奶 吐 司','bread',1.011,1.163);
  post(s,x,2.059,-.351,-Q,'小麦香','每 天 现 烤','bread',.843,.936);
  local(-x+.574,0,2.932,Q,()=>{
    cyl(0,.296,0,.291,.243,.581,wood,14);
    for(let i=0;i<5;i++)cyl(0,.081+i*.115,0,.249+i*.012,.249+i*.012,.025,darkWood,14);
    for(let j=0;j<9;j++){
      const a=2.399*j,h=.846+.107*sin(a);
      const u=.25*cos(a),v=.25*sin(a);
      beam(u*.396,.377,v*.396,u,h+.366,v,.063,gold,10);
      for(let i=0;i<4;i++)beam(u-.03,h+.024+i*.064,v+.063,u+.036,h+.064+i*.064,v+.063,.009,'#fff0bc',6);
    }
    k.circle(0,0,.371,1.338);
  });
  counterStaff(s,2.449,bar-.889,-.473);
  s.interact(.163,bar+1.158,'闻闻刚出炉的面包','烤盘上的牛角包一层层鼓起来，端出来时还能听见酥皮裂开的轻响。');
  s.interact(1.787,2.649,'取一副面包夹','托盘上垫了张印着麦穗的纸。你决定给同桌带一个红豆面包。');
  s.npcs.push([-1.341,-.432,-.073],[1.495,.383,Q]);
}


// Objects at the second interaction. A meal has a side dish on its table.
// Take-away stalls use a collection counter with different self-service items.
function condimentTray(k,x,y,z,colors) {
  for(let i=0;i<3;i++){
    const u=x+.178*i;
    tray(k,u,y,z,.145,.184,colors[i]);
    for(let j=0;j<11;j++){
      const a=j*2.4;
      k.ball(u+.048*cos(a),y+.119,z+.066*sin(a),.019,.017,.023,j%3===0?gold:colors[i]);
    }
    k.beam(u+.022,y+.118,z-.025,u-.037,y+.243,z-.098,.007,steel,6);
  }
}
function mealDetail(s,x,y,z) {
  const {k,id}=s,{box,beam,cyl,ball}=k;
  k.local(x,y,z,0,()=>{
    if(id===4||id===5){
      condimentTray(k,-.17,0,0,id===4?['#a22f20','#78903c','#f0a552']:['#78382a','#f2ca56','#be776f']);
    }else if(id===2){
      for(let i=0;i<4;i++){
        cyl(-.145+.102*i,.074,0,.047,.041,.145,'#bf5833',9);
        for(let n=0;n<10;n++)beam(-.145+.102*i,.026,0,-.145+.102*i+.041*cos(n),.267+.041*sin(n*4),.041*sin(n),.006,oak,5);
      }
    }else if(id===13){
      porcelain(k,0,.005,0,milk,false,.134);
      for(let i=0;i<7;i++)ball(.092*sin(i*2.391),.131,.089*cos(i*2.41),.019,.009,.013,green);
      for(const dir of sides)beam(-.141,.045,dir*.013,.116,.144,dir*.013,.006,wood);
    }else{
      for(let i=-1;i<=1;i++){
        cyl(.181*i,.038,.015,.079,.055,.078,paper,14);
        cyl(.181*i,.081,.015,.068,.069,.009,'#f2dbb5',14);
        for(let j=0;j<6;j++)ball(.18*i+.052*cos(j*2.99),.091,.015+.038*sin(j),.019,.015,.014,i?milk:'#bd7648');
        beam(.18*i,.089,0,.18*i+.057,.166,-.091,.007,chrome);
      }
      box(0,.021,0,.579,.022,.229,oak);
    }
  });
}
function paperBag(s,x,y,z,art){
  const {k}=s;
  k.box(x,y+.161,z,.271,.319,.158,'#cf9561');
  for(const a of sides)k.beam(x+a*.06,y+.32,z,x+a*.06,y+.409,z,.006,clay);
  k.beam(x-.06,y+.409,z,x+.06,y+.409,z,.006,clay);
  k.sign(x,y+.169,z+.082,.211,.216,art,{res:116});
}
function pickupCounter(s){
  const {k,id,brand,accent,ink}=s,{box,cyl,beam,sign,ball}=k;
  const takeAway=id===16||id===11||id===0;
  const h=id===1?.711:.861;
  cabinet(k,0,0,2.319,h,.545,id===0?wood:brand,takeAway?oak:chrome,3);
  const title=(['取餐号牌','新鲜桃姜','','自助调味','','','','吸管杯套','自选小料','','','今日卤味','','','','','打包自取'])[id];
  letterBox(s,0,.417,.309,2.232,.335,0,title,id===0?red:brand,ink);
  const packet=drawing(248,248,c=>{
    fill(c,0,0,248,248,'#ffebb9');
    if(id===16){
      for(let i=0;i<3;i++){
        const x=53+71*i,v=112-i%2*47;
        disc(c,x,v,32,'#efb339');disc(c,x+21,v+1,7,orange);
        disc(c,x+7,v-3,4,coal);
        c.strokeStyle=iron;c.lineWidth=4;c.beginPath();c.arc(x+7,v-3,12,0,TAU);c.stroke();
        stroke(c,x-6,v+29,x-9,v+44,4,orange);stroke(c,x+5,v+29,x+4,v+44,4,orange);
      }
    }else{
      for(let i=0;i<3;i++){
        const x=67+i*56;stroke(c,x,22,x,170,6,darkWood);
        for(let j=0;j<7;j++)disc(c,x,30+j*19,10,'#dc7e21');
      }
    }
    text(c,s.name,124,207,34,id===0?red:clay,songs,700);
  });
  if(takeAway&&id!==11){
    for(let t=0;t<3;t++)paperBag(s,.216+.313*t,h,.024,packet);
    if(id===0){
      for(let i=0;i<3;i++){
        const u=-.926+.334*i;
        box(u,h+.12,-.018,.289,.232,.068,red);
        sign(u,h+.12,.019,.25,.205,'0'+(17+i),{bg:red,fg:ink,border:gold,res:96});
        box(u,h+.026,0,.313,.051,.214,clay);
      }
    }else{
      for(let i=0;i<3;i++){
        const u=-.913+.34*i,tint=[red,yellow,green][i];
        cyl(u,h+.137,.018,.105,.097,.271,'#e3b774',16);
        cyl(u,h+.296,.018,.101,.109,.054,tint,14);
        sign(u,h+.144,.131,.163,.09,['孜然','甘梅','椒盐'][i],{bg:milk,fg:darkWood,res:96});
        for(let j=0;j<7;j++)cyl(u+.053*cos(j),h+.324,.018+.054*sin(j),.009,.009,.006,coal,6);
      }
    }
  }else if(id===1){
    for(let i=-1;i<=1;i++){
      const u=i*.707;
      box(u,h+.082,0,.647,.162,.487,'#b0713c');
      for(const a of sides)for(let l=0;l<3;l++)box(u,h+.047+.084*l,a*.229,.671,.068,.031,oak);
      for(let j=0;j<23;j++){
        const a=j*2.4,v=.182*sin(a),t=.232*cos(a),off=h+.223+.069*cos(j*1.52);
        ball(u+t,off,v,.081,.074,.075,i===0?'#8e3050':j%3?'#edab86':'#f6956e',1);
        if(j%4===0)ball(u+t+.032,off+.077,v,.043,.014,.026,green);
      }
    }
  }else if(id===7){
    for(let i=-1;i<=1;i++){
      const u=.709*i;
      cyl(u,h+.127,0,.143,.116,.253,green,13);
      if(i===0){
        for(let j=-3;j<=3;j++)box(u+.026*j,h+.224,.005,.027,.286,.143,paper,0,0,-.039*j);
      }else for(let j=0;j<28;j++){
        const a=j*2.4,r=.13*Math.sqrt((j+1)/28);
        beam(u+r*.621*cos(a),h+.069,r*.621*sin(a),u+r*cos(a),h+.356+.053*sin(j*.923),r*sin(a),i===1?.006:.009,yellow,6);
      }
      sign(u,h+.119,.132,.231,.111,['粗吸管','纸巾','细吸管'][i+1],{bg:milk,fg:green,res:96});
    }
    for(const a of sides)for(let i=0;i<7;i++)cyl(a*.342,h+.086+i*.029,.016,.114,.056,.17,milk,14);
      const sticker=drawing(156,131,c=>{
        fill(c,0,0,156,131,paper);
        for(const d of sides)disc(c,78+d*31,24,16,coal);
        disc(c,78,49,41,iron);disc(c,78,49,38,milk);
        for(const d of sides){disc(c,78+d*18,49,12,coal);disc(c,78+d*16,48,4,milk)}
        disc(c,78,65,6,coal);text(c,'明天加油',78,108,25,green);
      });
      for(const a of sides)sign(a*.342,h+.183,.127,.143,.125,sticker,{res:128});
  }else{
    const labels=id===11?['卤蛋','卤藕','卤肉']:id===8?['萝卜','泡菜','豆角']:['微辣','微辣','不辣'];
    const tint=id===11?['#97572e','#cd8949','#834021']:id===8?['#dc8d4d','#a53533','#718238']:['#b74121','#8b2d18','#d6b079'];
    for(let i=0;i<3;i++){
      const u=(i-1)*.711;
      tray(k,u,h,0,.624,.441,tint[i]);
      for(let n=0;n<31;n++){
        const a=2.4*n,r=Math.sqrt(n/31);
        const ax=u+.274*r*cos(a),az=.18*r*sin(a),h0=h+.124+.021*sin(n*2.23);
        if(id===11&&i===1){
          cyl(ax,h0,az,.066,.066,.024,tint[i],12);
          for(let j=0;j<5;j++)cyl(ax+.035*sin(j*1.257),h0+.014,az+.035*cos(j*1.257),.01,.01,.003,clay,6);
        }else ball(ax,h0,az,.05,id===11?.058:.012,.041,n%6?tint[i]:gold,1);
      }
      box(u,h+.174,.248,.339,.154,.018,wood);
      sign(u,h+.176,.259,.312,.134,labels[i],{bg:paper,fg:clay,res:112});
      beam(u+.113,h+.143,-.097,u+.204,h+.372,-.221,.014,steel);
    }
  }
}
function sideTrim(s){
  const {k,x,z,id,kind}=s,{local,cyl,box,beam,sign,rect}=k;
  const a=['noodle','soy','rice'].includes(kind);
  if(a){
    local(x-.516,0,3.283,-Q,()=>{
      cabinet(k,0,0,1.018,.872,.669,steel,paper,2);
      mealDetail(s,0,.871,0);
      if(id===14){
        box(0,1.399,0,1.035,.067,.709,steel);
        for(const u of sides)for(const v of sides)box(.48*u,1.141,.303*v,.031,.51,.036,steel);
        s.pane(0,1.141,.311,.945,.511);
        box(0,1.068,0,.937,.028,.59,chrome);
        for(let j=-1;j<=1;j++)porcelain(k,.273*j,1.083,.118,paper,false,.116);
      }
      letterBox(s,0,.466,.394,.956,.278,0,id===2?'自取餐具':id===14?'冷 藏':id===5?'加 点 甜':id===4?'自选小菜':'餐具回收');
    });
    if(id===2||id===4||id===13){
      // The narrow strip above the tiles carries today's toppings.
      const list=id===4?['肉 丝','牛 腩','鸡 杂','三 鲜']:id===2?['榨 菜','花 生','葱 花','红 油']:['猪 油','拌 粉','加 码','加 葱'];
      local(x-.079,0,1.182,-Q,()=>{
        beam(-.852,2.586,0,.853,2.586,0,.022,darkWood);
        for(let j=0;j<4;j++){
          const u=-.543+j*.37;
          for(const a of sides)beam(u+a*.101,2.583,0,u+a*.101,2.334,.014,.008,wood);
          box(u,1.902,.015,.299,.948,.056,oak);
          sign(u,1.909,.047,.285,.916,list[j],{bg:'#e6b273',fg:darkWood,font:'KaiTi',weight:500,vertical:true,border:clay,res:160});
        }
      });
    }
  }
  // Steel hood and mechanical extractor over the hotter appliances.
  if(kind==='griddle'||kind==='fry'){
    const v=-z+2.315,u=-.771;
    box(u,2.792,v,.481,1.521,.411,steel);
    for(let j=0;j<12;j++)box(u,2.564+j*.081,v,.498,.027,.428,chrome);
    box(u,2.374,v,1.389,.191,.824,steel);
    box(u,2.297,v,1.641,.102,.959,chrome);
    box(u,2.233,v+.017,1.573,.046,.863,coal);
    for(let j=0;j<16;j++)box(u-.699+j*.093,2.201,v+.011,.056,.038,.823,steel,0,0,.28);
    for(let j=0;j<3;j++)cyl(u+.357+j*.097,2.345,v+.491,.028,.029,.025,j===0?red:iron,9,0,Q);
  }
  if([0,3,8,11].includes(id)){
    for(const a of sides){
      const u=(x-.509)*a,v=z-1.183;
      cyl(u,3.199,v,.012,.012,.731,iron,7);
      cyl(u,2.579,v,.219,.221,.427,red,24);
      cyl(u,2.83,v,.094,.22,.087,red,24);
      cyl(u,2.327,v,.22,.091,.092,red,24);
      for(let j=0;j<6;j++)cyl(u,2.353+j*.089,v,.222,.224,.012,j%5?'#9d311d':gold,24);
      cyl(u,2.233,v,.065,.082,.102,gold,12);
      for(let j=0;j<9;j++)beam(u,2.188,v,u+.069*sin(j),2.049+.026*cos(j),v+.063*cos(j),.006,red);
    }
  }
}

function counterDetail(s,bar){
  const {k,id,kind}=s,{local,cyl,box,beam,sign,ball}=k;
  local(1.917,.923,bar,0,()=>{
    if(kind==='tea'){
      // Tea-cup sealer, film roll, clamping ring and a takeaway cup.
      box(0,.045,0,.529,.087,.568,iron);
      box(0,.353,-.202,.492,.64,.16,green);
      box(0,.579,.03,.494,.209,.428,'#36796b');
      box(0,.434,.046,.42,.081,.364,steel);
      cyl(0,.707,-.071,.14,.14,.388,'#d4d5bc',18,0,0,Q);
      for(const a of sides)cyl(.197*a,.707,-.071,.046,.044,.026,coal,12,0,0,Q);
      cyl(0,.136,.089,.142,.144,.095,steel);
      cyl(0,.268,.089,.091,.063,.244,'#e4b044',16);
      cyl(0,.396,.089,.095,.089,.016,milk,16);
      sign(0,.589,.257,.36,.12,'封 口',{bg:coal,fg:yellow,res:96});
      for(const a of sides)box(.178*a,.24,.05,.032,.354,.033,steel);
    }else if(kind==='fruit'||kind==='soy'||kind==='rice'){
      const shade=kind==='fruit'?'#c05b60':kind==='soy'?'#823c29':'#f6f0cf';
      for(let t=-1;t<=1;t++){
        const u=t*.218;
        cyl(u,.152,0,.09,.088,.292,t%2?shade:'#f1ad4d',13);
        cyl(u,.312,0,.093,.092,.036,oak,13);
        sign(u,.173,.097,.123,.096,(kind==='fruit'?['姜','蜜','糖']:['豆','糖','桂'])[t+1],{fg:clay,bg:milk,res:64});
      }
    }else if(kind==='sweet'){
      // Drip rack and an open cup of bamboo picks.
      for(let i=0;i<9;i++)beam(-.333,.071,-.221+i*.056,.333,.071,-.221+i*.056,.008,chrome,6);
      for(const t of sides)beam(.314*t,.053,-.228,.314*t,.053,.232,.014,steel);
      for(let i=0;i<4;i++)skewer(k,-.301+.071*i,.096,-.211,Q-.032,true);
      cyl(.208,.112,-.095,.083,.072,.217,clay,16);
      for(let n=0;n<20;n++)beam(.208,.087,-.095,.208+.098*sin(n*2.399),.506+.044*sin(n),-.095+.089*cos(n*2.399),.004,oak,5);
    }else if(kind==='noodle'){
      condimentTray(k,-.17,0,.172,id===4?[green,'#913412','#f4c98d']:id===2?['#b6743a',green,'#b43017']:[green,'#a2582e',clay]);
      for(let i=0;i<3;i++){
        const u=(i-1)*.249;
        cyl(u,.141,-.164,.109,.106,.267,clay,14);
        cyl(u,.291,-.164,.101,.115,.038,oak,14);
        sign(u,.179,-.051,.143,.112,['葱','辣','醋'][i],{bg:milk,fg:clay,res:72});
      }
    }else{
      box(0,.154,0,.629,.314,.497,steel);
      box(0,.317,0,.659,.039,.522,iron);
      box(0,.348,0,.61,.031,.472,paper);
      for(let j=0;j<4;j++)box(0,.061+j*.034,.251,.515,.018,.016,iron);
      for(let j=-1;j<=1;j++)ball(.158*j,.404,0,.114,.058,.14,j?orange:gold,1);
      sign(0,.225,.256,.438,.102,'保 温',{bg:'#365660',fg:paper,res:96});
    }
  });
}

// A cap and apron, turned up sleeves, and an order slip. Keep the face,
// eyes and writing hand in separate batches for the small idle motions.
function counterStaff(s,x,z,a){
  const {k,id}=s,ink='#172738',cream='#f6edd7',leather='#864932';
  const worker=new T.Group();worker.name='店员';
  const dark=id%3===2;
  const skin=dark?'#c7855b':id%2?'#efad7a':'#d99a70';
  const palm=id%2?'#e6ac7e':'#e4a176';
  const hair=dark?'#402b27':'#322722';
  const apron=[red,green,ink,'#235253','#943f39','#886436'][id%6];
  const shirt=id%3===0?'#eee6d5':id%3===1?'#e0e7e3':'#c9d8da';
  const hat=id%2?apron:shirt;
  const trousers='#334153',slate='#c1cbca';
  const glasses=id%3===2;
  // Keep independently posed pieces in four small local meshes. Making a
  // second world kit here would redraw the full tree atlases per limb.
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const axis=new T.Vector3(0,1,0),quat=new T.Quaternion(),size=new T.Vector3();
  const transform=new T.Matrix4(),center=new T.Vector3(),angles=new T.Euler(0,0,0,'YXZ');
  function batch(x,y,z,paint,parent=worker){
    const positions=[],normals=[],colors=[];
    function collect(g,tint){
      const geo=g.index?g.toNonIndexed():g;
      const color=new T.Color(tint);
      positions.push(...geo.attributes.position.array);
      normals.push(...geo.attributes.normal.array);
      for(let j=0;j<geo.attributes.position.count;j++)colors.push(color.r,color.g,color.b);
    }
    function shape(g,x,y,z,w,h,d,color,ry=0,rx=0,rz=0){
      quat.setFromEuler(angles.set(rx,ry,rz,'YXZ'));
      transform.compose(center.set(x,y,z),quat,size.set(w,h,d));
      collect(g.applyMatrix4(transform),color);
    }
    paint({
      box(...args){shape(new T.BoxGeometry(),...args)},
      cyl(x,y,z,rt,rb,h,color,n=12,ry=0,rx=0,rz=0){
        shape(new T.CylinderGeometry(rt,rb,h,n),x,y,z,1,1,1,color,ry,rx,rz);
      },
      ball(x,y,z,w,h,d,color,detail=0){
        shape(new T.IcosahedronGeometry(1,detail),x,y,z,w,h,d,color);
      },
      beam(x,y,z,u,v,w,r,color,n=7){
        const vec=new T.Vector3(u-x,v-y,w-z),length=vec.length();
        quat.setFromUnitVectors(axis,vec.normalize());
        transform.compose(center.set((x+u)/2,(y+v)/2,(z+w)/2),quat,size.set(1,1,1));
        collect(new T.CylinderGeometry(r,r,length,n).applyMatrix4(transform),color);
      },
      oval(...args){shape(new T.SphereGeometry(1,12,8),...args)}
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const part=new T.Mesh(g,material);
    part.castShadow=true;part.receiveShadow=true;
    part.position.set(x,y,z);parent.add(part);
    return part;
  }
  batch(0,0,0,b=>{
    const {cyl,beam,box,ball}=b;
    for(const side of sides){
      const u=side*.113,v=.017*side;
      cyl(u,.275,v,.085,.068,.423,trousers,10);
      cyl(u,.679,v,.092,.087,.425,trousers,10);
      ball(u,.492,v,.085,.099,.087,trousers,1);
      box(u,.043,v+.049,.154,.049,.256,ink);
      box(u,.088,v+.019,.143,.083,.201,ink);
      ball(u,.071,v+.129,.076,.051,.066,ink,1);
      box(u,.115,v+.072,.088,.016,.067,'#53575a');
    }
    cyl(0,.876,0,.19,.157,.134,trousers,12);
    cyl(0,1.117,0,.186,.174,.411,shirt,14);
    ball(0,1.325,0,.19,.112,.187,shirt,2);
    cyl(0,1.44,-.006,.071,.084,.143,skin,12);
    cyl(0,1.394,-.008,.081,.106,.048,apron,14);
    cyl(0,.894,0,.184,.218,.447,apron,14);
    box(0,1.194,.165,.279,.289,.054,apron);
    box(0,.876,.175,.31,.384,.041,apron);
    box(0,.992,.195,.297,.025,.018,hat);
    for(const side of sides){
      box(side*.102,1.364,.122,.036,.142,.025,apron,0,-.641);
      cyl(side*.104,1.304,.195,.011,.011,.009,gold,8,0,Q);
      const u=side*.185;
      const elbow=side*.253;
      ball(u,1.31,0,.093,.095,.09,shirt,1);
      beam(u,1.329,0,elbow,1.115,.069,.083,shirt,11);
      beam(elbow-side*.008,1.155,.057,elbow,1.109,.071,.077,slate,11);
      beam(elbow,1.107,.071,side*.181,1.076,.294,.056,skin,10);
      ball(elbow,1.099,.068,.057,.059,.055,skin,1);
      ball(side*.184,1.077,.295,.059,.053,.055,palm,1);
    }
    box(.055,1.236,.197,.111,.051,.014,cream);
    for(let j=0;j<3;j++)box(.058,1.249-j*.013,.207,.061-j*.014,.005,.006,apron);
    box(-.064,1.059,.327,.227,.022,.199,leather,0,.18,.014);
    box(-.064,1.074,.327,.203,.013,.186,cream,0,.18,.014);
    box(-.064,1.102,.245,.089,.012,.021,slate,0,.18,.014);
    for(let j=0;j<4;j++)box(-.077,1.098-.0043*j,.258+j*.022,.119-j*.01,.003,.004,ink);
    ball(-.139,1.086,.302,.032,.022,.025,palm);
  });
  const head=batch(0,1.592,.012,b=>{
    const {cyl,ball,box,beam}=b;
    b.oval(0,.002,0,.125,.154,.127,skin);
    b.oval(0,.026,-.038,.129,.154,.121,hair);
    for(const side of sides){
      const u=side*.12;
      ball(u,-.023,.011,.028,.038,.023,skin,1);
      ball(u*.94,.041,.046,.018,.044,.024,hair,1);
      const t=side*.05;
      beam(t-.023,.012,.115,t+.022,.015,.116,.006,hair,7);
      if(glasses){
        for(let j=0;j<12;j++){
          const a=PI*j/6,d=PI*(j+1)/6;
          beam(t+.041*cos(a),-.011+.028*sin(a),.134,t+.041*cos(d),-.011+.028*sin(d),.134,.0035,ink,5);
        }
        beam(u,.018,.005,t+.041*side,-.008,.133,.003,ink);
      }
      beam(u,.001,.018,side*.075,-.048,.124,.005,cream);
    }
    if(glasses)beam(-.014,-.005,.134,.014,-.005,.134,.004,ink);
    // A pleated surgical mask wraps around both cheeks.
    for(const side of sides){
      box(side*.049,-.076,.116,.109,.098,.029,'#c5dfdd',side*.437,.212);
      for(let j=0;j<3;j++)box(side*.049,-.043-j*.032,.135-.006*j,.101,.006,.007,'#e7ebe1',side*.437,.192);
    }
    cyl(0,.112,-.002,.118,.148,.085,hat,16);
    cyl(0,.161,-.004,.054,.118,.044,hat,16);
    cyl(0,.077,-.002,.145,.148,.021,apron,16);
    cyl(0,.072,.108,.128,.127,.018,apron,18);
    cyl(0,.123,.131,.022,.021,.009,gold,10,0,Q);
  });
  const eyes=batch(0,-.011,.122,b=>{
    for(const t of sides){
      b.ball(t*.05,0,0,.014,.011,.008,ink,1);
      b.ball(t*.048,.003,.008,.003,.003,.003,cream);
    }
  },head);
  const hand=batch(.097,1.112,.327,b=>{
    b.beam(.079,-.033,-.044,-.036,.002,0,.035,palm,9);
    b.ball(-.031,0,.005,.039,.034,.039,palm,1);
    b.beam(-.082,-.031,0,.062,.092,.022,.007,ink,7);
    b.beam(.031,.069,.018,.062,.092,.022,.009,red,7);
    for(let j=0;j<3;j++)b.ball(-.051,-.01,.033-.018*j,.021,.011,.016,palm,1);
  });
  worker.position.set(x,0,z);worker.rotation.y=a;
  const phase=id*.739;
  k.add(worker);k.circle(x,z,.278,1.76);
  k.anim(t=>{
    const tick=t+phase,busy=.5+.5*sin(tick*.784);
    head.rotation.x=.027+busy*.225;
    head.rotation.y=-.092+.157*sin(tick*1.093);
    eyes.scale.y=(tick*1.27)%4.411>4.295?.13:1;
    hand.rotation.y=.079*sin(tick*11);
    hand.position.x=.076+.032*sin(tick*2.956)*busy;
  });
}
