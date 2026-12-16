import * as T from 'three';
import { canvas, textureFor, randomStream } from './kit.js';
import { makeLift } from './museum.js';

// Warm wooden columns, globe pendants, linked round stools and the tiled
// terrazzo are based on the school's South Gate dining hall. Floors share
// circulation but have distinct food, menus, table groups and noticeboards.
const PI=Math.PI, R=PI/2, TWO=2*PI, W=22, D=33.6, H=3.8;
const bone='#f7f4e9', pearl='#e2e3db', graphite='#354043', iron='#56666b';
const steel='#a8b2b4', steelLight='#e0e5e3', steelBlue='#82939a';
const honey='#d6ab71', wood='#e9c99b', oak='#9c6e47', ink='#304345';
const dark='#24343b', jade='#1e756d', ochre='#b15635', berry='#a84135';
const glass='#689094', milk='#fff5d7', brass='#d5a05d';
const both=[-1,1];
export const foodLevels=['一楼食堂','二楼食堂','三楼食堂','图书馆 · 自习与借阅','体操馆 · 健美操房'];
// The upper halls are a shorter slice of the same building. Keep the shaft
// at the same offset from the entrance and split every piece of wall trim.
const liftX=4.25;
export const foyerSpans=halfWidth=>[[-halfWidth,liftX-1.68],[liftX+1.68,halfWidth]];
export function foodLift(k,floor,depth,height){
  const z=depth/2-.35;
  const lift=makeLift(k,floor,liftX,z,{title:'食堂 · 图书馆',levels:foodLevels,height});
  return {lift,stairs:lift.inside.slice(0,2),d:depth+5};
}
// Move the counters slightly west to leave a real walk-through into the
// preparation aisle on the right. The same offsets drive the queue rails.
const hatchCenter=-.416;
const terminals=[-8.25,-4.95,-1.65,1.65,4.95,8.25].map(x=>x+hatchCenter);
const columns=[-5.22,5.22], bays=[-8.4,-3.15,2.1,7.35,12.6];
const notes=[
  '想吃红烧肉！','炒粉能不能再辣点','蒸蛋超好吃','少一点点油','祝大家一模都顺利','阿姨辛苦啦','今天的黄瓜很脆','求加一勺酸豆角','多来点花菜','下次还有凉面吗','玉米汤好喝','爱吃酸菜肉丝粉','想吃糖醋里脊','今天也要光盘','周五记得喝汤','粉不要葱，谢谢'
];
const menu=[
  [
    ['自选小炒','辣椒炒肉','清炒莴笋','番茄鸡蛋'],
    ['营养套餐','豆豉蒸鱼','烧汁土豆','香干肉丝'],
    ['家常湘味','农家小炒','肉末茄子','手撕包菜'],
    ['米饭套餐','红烧排骨','杏鲍菇片','蒜蓉青菜'],
    ['清淡蒸菜','香菇蒸鸡','虾仁蒸蛋','清蒸南瓜'],
    ['汤粥杂粮','紫菜蛋汤','玉米杂粮','红豆小米粥']
  ],[
    ['暖心靓汤','冬瓜排骨汤','海带肉片汤','玉米龙骨汤'],
    ['少油少盐','芙蓉蒸蛋','百合西芹','豉汁蒸排骨'],
    ['长沙米粉','原汤肉丝','红烧牛肉','酸菜肉末'],
    ['特色盖码','青椒牛肉','鱼香肉丝','番茄鸡蛋'],
    ['鲜汤面食','香菇鸡丁面','雪里红肉丝','排骨汤面'],
    ['饺子馄饨','香菇猪肉饺','三鲜水饺','紫菜鲜肉馄饨']
  ],[
    ['现磨豆浆','原味豆浆','红枣豆浆','热牛奶'],
    ['手作面点','鲜肉包','奶黄小馒头','香葱花卷'],
    ['特色蒸饭','香芋蒸排骨','土豆蒸肉','豉汁蒸鸡'],
    ['风味拌粉','猪油干拌粉','酱香肉末粉','榨菜肉丝粉'],
    ['郡园小碗','水煮肉片','肉末豆腐','蒜香西蓝花'],
    ['时令水果','冰糖橙','苹果','小番茄']
  ]
];
const soups=['清润冬瓜','莲子山药','海带肉片','香甜玉米','萝卜排骨'];
const storage=['干货','调料','杂粮','米面','餐具','香料'];

function text(c,s,x,y,size,color='#183a36',weight=700,align='left',face='Microsoft YaHei'){
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
  c.font=weight+' '+size+'px "'+face+'","Microsoft YaHei",sans-serif';c.fillText(s,x,y);
}
function tile(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TWO);c.fill();
}
function artwork(w,h,fn){
  return (c,W,H)=>{c.save();c.scale(W/w,H/h);fn(c);c.restore()};
}
function radial(c,x,y,w,h,inner,outer){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,inner);g.addColorStop(1,outer);
  tile(c,-1,-1,2,2,g);c.restore();
}
const patterns={
  grain:artwork(768,256,c=>{
    const r=randomStream(41);
    tile(c,0,0,768,256,'#efd6a7');
    for(let j=0;j<3;j++){
      const y=j*86;
      tile(c,0,y,768,85,j===1?'#edd2a4':'#f3dfb7');
      for(let i=0;i<70;i++){
        c.beginPath();const row=y+r()*86;
        c.moveTo(-2,row);c.bezierCurveTo(127,row+r()*5,473,row+r()*3,768,row-1);
        c.lineWidth=.4+r();c.strokeStyle=r()<.5?'#bf774d20':'#ffffea44';c.stroke();
      }
    }
    for(const side of both){
      const x=side===1?701:17;
      tile(c,x,side===1?12:213,49,29,'#fcf0c8');
      text(c,'光 盘',x+24,side===1?27:228,15,berry,700,'center');
    }
  }),
  grille:artwork(256,144,c=>{
    tile(c,0,0,256,144,'#e4e4dd');
    for(let i=0;i<8;i++)tile(c,15,13+15.4*i,226,8,i===0?'#8b948d':'#617172');
    for(let i=1;i<=2;i++)tile(c,i*82,12,5,120,'#dfe3dd');
  }),
  wallSconce:artwork(128,320,c=>{
    tile(c,0,0,128,320,'#d2a76d');
    for(let y=59;y<320;y++){
      const w=9+.36*(y-59);
      const g=c.createLinearGradient(64-w,0,64+w,0);
      const a=.91*(1-(y-59)/260)**2;
      g.addColorStop(0,'rgba(255,241,155,0)');
      g.addColorStop(.5,'rgba(255,249,174,'+a+')');
      g.addColorStop(1,'rgba(255,232,155,0)');tile(c,0,y,128,1,g);
    }
    radial(c,64,60,53,64,'#fff1a68f','#fbeaaa00');
    tile(c,0,233,128,2,'#c2915e');
  }),
  signExit:artwork(360,100,c=>{
    tile(c,0,0,360,100,'#057756');tile(c,5,5,350,90,'#d6ffe5');tile(c,9,9,342,82,'#057756');
    text(c,'出口',183,51,64,'#f0fff7',800,'center');
    text(c,'↙',57,48,57,'#f0fff7',800,'center');text(c,'↘',305,48,57,'#f0fff7',800,'center');
  }),
  card:artwork(160,160,c=>{
    tile(c,0,0,160,160,'#253640');tile(c,11,12,138,48,'#98c8a9');
    text(c,'请 刷 卡',80,35,28,'#105544',900,'center');
    for(let j=0;j<3;j++){
      c.strokeStyle='#f0f2df';c.lineWidth=4;c.beginPath();c.arc(77,124,17+11*j,3.97,5.44);c.stroke();
    }
    tile(c,59,119,38,20,'#e6b54b');tile(c,59,123,38,3,'#273844');
  }),
  sink:artwork(512,128,c=>{
    tile(c,0,0,512,128,'#dcf0ee');tile(c,0,122,512,6,jade);
    for(let j=0;j<6;j++){
      const x=42+85*j;
      dot(c,x,47,34,'#3d8e87');dot(c,x,47,30,'#f7efcb');
      c.save();c.translate(x,46);c.rotate(.42-j*.16);
      for(const side of both){
        c.save();c.scale(side,1);c.rotate(.3*side);
        tile(c,1,-8,15,21,'#e99f6a');
        for(let i=0;i<4;i++)tile(c,i*4+1,-15-(i%2)*3,3,12,'#dd985f');
        c.restore();
      }
      c.restore();text(c,['掌心','手背','指缝','指背','拇指','指尖'][j],x,101,20,jade,700,'center');
    }
  }),
  tileWall:artwork(720,480,c=>{
    const r=randomStream(9123);tile(c,0,0,720,480,'#bdc5c2');
    for(let i=0;i<6;i++)for(let j=0;j<8;j++)tile(c,120*i+1,j*60+1,118,58,r()<.4?'#f8f8f0':'#eef2f2');
  }),
  reflector:artwork(512,320,c=>{
    const g=c.createLinearGradient(0,0,0,320);g.addColorStop(0,'#98adab');g.addColorStop(.5,'#dde2d3');g.addColorStop(1,'#d0d2ba');
    tile(c,0,0,512,320,g);
    c.save();c.transform(1,0,-.47,1,0,0);
    for(const x of [150,176,300,410,502])tile(c,x,0,x===300?76:17,320,'#ffffff35');c.restore();
  }),
  riceNoodles:artwork(256,256,c=>{
    const r=randomStream(902);
    c.translate(128,128);
    dot(c,0,0,127,'#b3672a');
    dot(c,0,0,122,'#e59f48');
    for(let i=0;i<35;i++){
      c.save();c.rotate(i*2.71);c.translate(7+r()*57,0);
      c.beginPath();c.ellipse(0,0,21+r()*27,26+r()*46,r()*PI,r()*.9,3.8+r()*2.18);
      c.strokeStyle='#c98946';c.lineWidth=10;c.stroke();
      c.strokeStyle=i%3?'#fff0c5':'#fffae3';c.lineWidth=6;c.stroke();c.restore();
    }
    for(let i=0;i<62;i++){
      c.rotate(2.4);const u=9+r()*94;
      dot(c,u,0,5+r()*4,i%4?'#4d8339':'#b52f12');
      dot(c,u,0,3,i%4?'#b3c96a':'#fda348');
    }
  }),
  opposite:artwork(384,252,c=>{
    const g=c.createLinearGradient(0,0,0,252);
    g.addColorStop(0,'#41768c');g.addColorStop(1,'#77a9b4');
    tile(c,0,0,384,252,'#adc2c8');
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const x=i*127+5,y=j===0?5:60;
      tile(c,x,y,119,j===0?49:186,g);
      tile(c,x,y,119,4,'#295e70');
      tile(c,x,y,6,j===0?49:186,'#5b8088');
    }
    c.transform(1,0,-.47,1,0,0);
    tile(c,115,0,61,252,'#d9f3fa2b');tile(c,181,0,13,252,'#d9f3fa2b');
  }),
};
function menuPanel(item,accent,index,isSoup){
  return artwork(640,215,c=>{
    tile(c,0,0,640,215,'#fff3d4');
    tile(c,0,0,640,93,accent);tile(c,0,89,640,5,'#e5bf80');
    dot(c,55,45,36,'#fff5dc');text(c,String(index+1),55,48,46,accent,900,'center','Bahnschrift');
    text(c,item[0],119,47,53,milk,800);
    text(c,isSoup?'本周汤品':'今日供应',599,49,28,'#ffe7ac',700,'right');
    for(let i=0;i<3;i++){
      if(i>0)tile(c,i*211,120,2,66,'#ddc7a5');
      text(c,item[i+1],106+211*i,152,31,'#4c4a38',700,'center');
    }
    tile(c,0,209,640,6,accent);
  });
}
function noteWall(level){
  return artwork(1080,475,c=>{
    const r=randomStream(level+159);
    tile(c,0,0,1080,475,'#f7ecc6');
    tile(c,0,0,1080,91,'#1e625d');tile(c,0,87,1080,4,'#ecb257');
    text(c,'食堂意见墙',35,46,54,milk);
    text(c,'想吃什么，写下来吧',1040,48,34,'#f5dbac',500,'right','KaiTi');
    const tint=['#ffcc8c','#f4db8c','#c2dccf','#f7b7a3','#c0dce7'];
    for(let i=0;i<16;i++){
      const x=83+131*(i%8),y=189+178*Math.floor(i/8),a=(r()-.5)*.13;
      c.save();c.translate(x,y);c.rotate(a);
      tile(c,-60,-69,127,150,'#845a3d33');tile(c,-61,-74,123,149,tint[(i+level)%5]);
      dot(c,0,-62,5,berry);const str=notes[(i+level*4)%notes.length];
      for(let j=0;j<str.length;j+=4)text(c,str.slice(j,j+4),0,(j/4-1)*29+3,24,'#483632',600,'center','KaiTi');
      if(i%4===0)text(c,'收到啦',9,50,21,'#ac4236',600,'center','KaiTi');
      c.restore();
    }
  });
}
function weekly(level) {
  return artwork(760,480,c=>{
    tile(c,0,0,760,480,'#fffbec');
    tile(c,0,0,760,89,'#2b7266');text(c,level===2?'本周暖心汤谱':'带量食谱公示',29,45,46,milk);
    text(c,level+' 楼',712,45,35,'#e6d393',700,'right');
    const extras=['小炒肉  ·  包菜','蒸鸡  ·  蒜蓉油麦菜','豉汁鱼  ·  西芹','花菜肉片  ·  蒸蛋','红烧排骨  ·  南瓜'];
    for(let r=0;r<5;r++){
      const y=r*65+98;if(!(r%2))tile(c,10,y,740,63,'#efe8d3');
      text(c,'周'+'一二三四五'[r],41,y+32,32,ochre);
      text(c,level===2?soups[r]+'汤':extras[(r+level)%5],172,y+32,31,ink,600);
      text(c,level===2?'高三专享':'米饭 150 克',710,y+32,29,ink,600,'right');
    }
    text(c,'珍惜粮食   按需取餐   厉行节约',380,451,28,jade,800,'center');
  });
}
function watchClocks(c,w,h){
  c.scale(w/256,h/256);dot(c,128,128,126,ink);dot(c,128,128,119,'#fff7dd');
  c.translate(128,128);
  for(let i=1;i<=12;i++){
    const a=i*PI/6;
    text(c,String(i),93*Math.sin(a),-93*Math.cos(a)+3,24,ink,600,'center','Bahnschrift');
  }
  for(const [a,d,col,q] of [[5.61*PI/6,58,ink,8],[PI*1.2,86,'#b54b38',5]]){
    c.save();c.rotate(a);tile(c,-q/2,-d,q,d+8,col);c.restore();
  }
  dot(c,0,0,6,ink);
}


// The floor texture is one packed light map. The table footprints, stools and
// pendant reflections stay aligned when the seating layout changes upstairs.
function floorMap(k,tables){
  const tex=canvas(1408,2150,(c,w,h)=>{
    const rand=randomStream(699);
    const size=1.05*64;
    for(let row=0;row<=32;row++)for(let column=0;column<=21;column++){
      const tan=(row+column)%2,px=column*size,py=row*size;
      const col=tan?['#d9b790','#deba95','#d9bc99']:['#b58679','#ac857b','#bb9386'];
      tile(c,px,py,size+.25,size+.25,'#837367');
      tile(c,px+.8,py+.8,size-1.3,size-1.3,col[Math.floor(rand()*col.length)]);
      tile(c,px+.76,py+.85,size-1.13,.7,'#fff3cc87');
    }
    const pix=c.getImageData(0,0,w,h),p=pix.data;
    for(let i=0;i<p.length;i+=4){
      const tileNoise=(rand()+rand()-1)*19;
      p[i]+=tileNoise;p[i+1]+=tileNoise;p[i+2]+=tileNoise;
    }
    c.putImageData(pix,0,0);
    for(let i=0;i<138000;i++){
      c.fillStyle=['#f8dda044','#72665c55','#6056537a','#fffbea9a'][i%4];
      c.fillRect(rand()*w,rand()*h,.67+rand()*2.2,.51+rand()*1.8);
    }
    c.translate(w/2,h/2);c.scale(w/W,h/D);
    const smudge=(x,z,a,b)=>radial(c,x,z,a,b,'#2a192074','#2a192000');
    for(const z of bays){
      for(let x=-7.84;x<8;x+=5.23)radial(c,x,z,3.76,3.23,'#fff1c380','#ffefcc00');
      for(const x of columns)smudge(x,z,1.1,1.08);
    }
    for(const {x,z,n,rot} of tables){
      c.save();c.translate(x,z);c.rotate(-rot);
      smudge(0,0,.44*n+1,1.44);
      for(const s of both){
        for(let j=0;j<n;j++){
          const b=(j-(n-1)/2)*.632;
          smudge(b,s*.62,.285,.25);
          smudge(b,s*.62,.15,.117);
        }
      }
      c.restore();
    }
    for(const s of both){
      for(let i=0;i<10;i++){
        const x=s*(10.2+i*.1);
        tile(c,x,-16.8,.1,33.6,'rgba(58,37,26,'+(.03+.026*i)+')');
        tile(c,-11,s*(16.04+i*.08),22,.082,'rgba(58,37,26,'+(.02+.027*i)+')');
      }
      for(const z of [-9,-4.5,0,4.5,9])radial(c,s*10,z,2.8,2.3,'#fffce55e','#e9fffb00');
    }
    for(let i=0;i<9;i++)tile(c,-11,-13.4+.14*i,22,.149,'rgba(34,27,20,'+(.34-.037*i)+')');
    for(const x of terminals)radial(c,x,-12.67,1.3,.72,'#ffffff55','#fff4c500');
    // The preparation aisle switches to smaller anti-slip tiles with a slim
    // drain running along the wash benches.
    tile(c,-11,-16.8,22,3.362,'#909a96');
    for(let j=0;j<7;j++)for(let i=0;i<44;i++){
      const x=i*.5-11,z=j*.48-16.8;
      tile(c,x,z,.48,.457,rand()<.55?'#bdc2bb':'#b6beb9');
      for(let a=0;a<7;a++)tile(c,x+rand()*.46,z+rand()*.44,.023,.026,'#878c8a5e');
    }
    tile(c,-10.391,-15.716,19.812,.139,'#667574');
    for(let n=0;n<278;n++)tile(c,-10.38+.071*n,-15.709,.044,.121,'#9faeac');
    for(const x of terminals){
      smudge(x,-13.906,2.42,.566);smudge(x,-15.939,2.27,.41);
      radial(c,x,-14.896,1.614,.71,'#fcfffa35','#fcfffa00');
    }
    // Soft daylight is broken by the window frames across the west aisle.
    for(let j=0;j<5;j++){
      c.save();c.translate(-10.71,(j-2)*4.515);c.transform(.79,-.69,0,1,0,0);
      for(let n=0;n<4;n++){
        const v=(n-2)*1.126;
        for(const [start,len] of [[1.1,1.29],[2.51,.385]]){
          tile(c,start,v,len,1.024,'#fff8ce37');
          tile(c,start-.044,v-.028,len+.097,1.08,'#fffce217');
        }
      }
      c.restore();
    }
  });
  const m=new T.Mesh(new T.PlaneGeometry(W+.002,D+.002),new T.MeshLambertMaterial({map:textureFor(tex),emissive:0x120a08}));
  m.rotation.x=-R;m.position.y=.001;m.receiveShadow=true;m.name='餐厅 · 拼色水磨石';k.add(m);
}

function windows(k,tier){
  const {box,beam,local,tree,sign,plane,rect}=k;
  for(const s of both){
    local(s*11,0,0,-s*R,()=>{
      box(0,.508,0,33.6,1.01,.214,pearl);rect(0,0,33.6,.25,H);
      box(0,.131,.112,33.6,.255,.043,iron);
      box(0,1.055,.12,33.6,.083,.316,wood);
      box(0,3.37,0,33.6,.882,.217,bone);
      for(const side of both)box(side*14.15,1.92,0,5.33,2.16,.218,pearl);
      // Extruded frames and a deep sill leave a genuine view toward the trees.
      for(let j=0;j<5;j++){
        const x=(j-2)*4.515;
        for(const y of [1.14,2.52,2.94])box(x,y,0,4.61,.064,.156,iron);
        for(let n=0;n<5;n++)box(x+(n-2)*1.126,2.042,.005,.054,1.793,.123,'#536368');
        for(const t of both) {
          box(x+t*1.118,1.865,.076,.026,.144,.036,'#b6bfc2');
          box(x+t*2.25,1.94,.106,.342,2.97,.415,bone);
          box(x+t*2.25,.514,.313,.342,1.026,.027,'#ba9668');
          box(x+t*2.25,.11,.33,.36,.22,.043,iron);
        }
        if(j%2!==0){
          box(x,3.358,.227,1.31,.4,.322,'#e5e6dc');
          sign(x,3.341,.397,1.15,.233,patterns.grille,{res:194});
        }
        for(let i=0;i<2;i++){
          const offset=(i-.5)*1.123;
          box(x+offset,2.989,.087,1.119,.068,.053,'#60747a');
        }
      }
      const apron= tier===1?-.76:-2.81;
      box(0,apron-.21,-7.1,50,.26,16,'#9a9d84');
      box(0,1,-20,58,34,.8,'#ebdcc3');
      for(let level=-1;level<4;level++){
        const y=level*3.67+.61;
        box(0,y+2.49,-19.42,58,1.16,.41,'#ded5c1');
        box(0,y+1.88,-19.35,58,.17,.46,'#5588a4');
        for(let i=-8;i<=8;i++)sign(i*3.16,y+.83,-19.53,2.82,2,patterns.opposite,{res:240});
      }
      box(0,.564,-1.23,34,.129,.25,steel);
      for(let i=-40;i<=40;i++)plane(i*.4,.16,-1.23,.04,.75,iron);
      if(tier===1){
        for(let i=-18;i<=18;i++)plane(i*.86,.228,-6,.096,2.86,iron);
        box(0,1.541,-6,38,.07,.074,steelBlue);
      }
      // Trees are planted several metres below the sill on upper floors.
      for(let i=-2;i<=2;i++)local(i*5.9,-(tier-1)*2.81-.52,-7.4+(i%2)*2.14,0,()=>{
        tree(0,0,6.14+(i+2)%3*.83,Math.abs(i)%3);
      });
      for(const a of both){
        box(a*22,3.14,-9,.7,16,20,'#d5d8c7');
        beam(a*12.25,0,-3.9,a*12.25,7,-3.9,.082,slateColor(a));
      }
    });
  }
  function slateColor(a){return a>0?'#74808b':'#7d8786'}
}

// Lit surfaces are combined into one unlit mesh so the lamps stay visible
// against a real ceiling without keeping dozens of lights active.
function luminous(k) {
  const pos=[],col=[];
  const tri=(p,q,r,c)=>{
    const {r:cr,g,b}=new T.Color(c);
    pos.push(...p,...q,...r);col.push(cr,g,b,cr,g,b,cr,g,b);
  };
  const strip=(x,y,z,w,d,c)=>{
    const p=[x-w*.5,y,z-d*.5],q=[x+w*.5,y,z-d*.5],r=[x+w*.5,y,z+d*.5],s=[x-w*.5,y,z+d*.5];
    tri(p,q,r,c);tri(r,s,p,c);
  };
  const lamp=(x,y,z,r)=>{
    for(let i=0;i<16;i++){
      const j=TWO*i/16,t=TWO*(i+1)/16;
      tri([x,y,z],[x+Math.cos(j)*r,y,z+Math.sin(j)*r],[x+Math.cos(t)*r,y,z+Math.sin(t)*r],'#fff5c6');
    }
  };
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    m.name='餐厅 · 暖光灯槽';k.add(m);
  }
  return {strip,lamp,finish};
}
function ceiling(k,l){
  const {box,cyl,rect,sign,local}=k;
  box(0,H+.09,0,W+.27,.182,D+.26,bone);
  rect(0,0,W,D,.25,H);
  for(const x of [-10.54,-5.22,0,5.22,10.54]){
    box(x,H-.161,0,.334,.337,D,pearl);
    box(x,H-.314,0,.397,.086,D,'#fff1d4');
  }
  for(const z of bays){
    box(0,H-.162,z,W,.354,.355,pearl);
    box(0,H-.331,z,W,.076,.434,'#fff1d4');
    for(const x of columns){
      box(x,1.72,z,.638,3.46,.638,'#d2a76d');
      rect(x,z,.655,.655,H);
      box(x,.13,z,.689,.26,.689,iron);
      box(x,3.37,z,.727,.19,.727,oak);
      for(const t of both){
        for(const s of both)box(x+t*.309,1.845,z+s*.309,.051,3.276,.051,graphite);
      }
      for(let a=0;a<4;a++)local(x,0,z,a*R,()=>{
        sign(0,2.39,.323,.579,1.51,patterns.wallSconce,{res:192});
        box(0,2.97,.379,.073,.166,.103,graphite);
        cyl(0,2.927,.464,.058,.058,.233,graphite,10);
        cyl(0,2.821,.465,.052,.052,.036,'#fff8c0',10);
        box(0,1.113,.324,.584,.012,.012,oak);
      });
    }
  }
  for(let n=0;n<6;n++){
    const z=n*5.25-11.02;
    for(const x of [-7.85,-2.61,2.61,7.85]){
      if(n<5){
        for(const s of both){
          box(x+s*2.199,3.651,z,.135,.112,4.54,'#f6e9c9');
          box(x,3.651,z+s*2.205,4.41,.112,.135,'#f6e9c9');
          l.strip(x+s*2.199,3.587,z,.092,4.45,'#ffe8aa');
          l.strip(x,3.587,z+s*2.203,4.42,.096,'#fff3bb');
        }
      }
      if(n%2===0)sign(x+1.32,3.785,z,1.06,.575,patterns.grille,{rx:R,res:196});
      cyl(x,3.748,z,.086,.099,.088,iron,12);
      cyl(x,3.497,z,.013,.013,.54,graphite,6);
      cyl(x,3.268,z,.07,.08,.109,graphite,12);
      cyl(x,3.172,z,.079,.218,.122,'#283337',16);
      cyl(x,3.067,z,.218,.244,.095,'#242e30',16);
      cyl(x,3.012,z,.244,.248,.026,brass,16);
      l.lamp(x,2.996,z,.232);
    }
  }
  for(const x of terminals)l.strip(x,3.78,-14.87,1.31,.69,'#fffef2');
}


const tints=[
  ['#84605a','#af6938','#be4b2e','#c37737','#599340'],
  ['#486634','#7f983b','#b6be5d','#819f45','#ab422a'],
  ['#deae3e','#ebcf62','#eac455','#f6d777','#ce5637'],
  ['#ecdcbc','#fff8de','#f8edd4','#fce2b4','#f8ecd4'],
  ['#b94c28','#ce6943','#9d482b','#daa039','#6a8d34'],
  ['#808f3d','#aed564','#ddd57b','#539339','#db724e'],
];
function food(k,x,y,z,rx,rz,kind=0,n=14){
  const {ball,rand,box}=k,p=tints[kind%6];
  box(x,y,z,rx*1.96,.03,rz*1.96,p[0]);
  for(let i=0;i<n;i++) {
    const u=(rand()-.5)*1.8,v=(rand()-.5)*1.8;
    const b=.27+.17*rand();
    ball(x+u*rx,y+.018+rand()*.014,z+v*rz,
      rx*b,Math.min(.025,b*rx),rz*b,p[Math.floor(rand()*p.length)]);
  }
}
function bowl(k,x,y,z,size=.145,flavour=0,resting=true){
  const {cyl,ball,beam,rand}=k;
  const h=size*.69;
  cyl(x,y+h/2,z,size,size*.62,h,bone,15);
  cyl(x,y+h,z,size*1.03,size,.012,'#567585',15);
  cyl(x,y+h+.008,z,size*.917,size*.939,.008,flavour===0?'#d39a45':'#e2c072',16);
  if(flavour===1)k.sign(x,y+h+.014,z,size*1.81,size*1.81,patterns.riceNoodles,{bg:null,rx:-R,res:253});
  for(let i=0;i<7;i++){
    const a=rand()*TWO,dist=(.1+rand()*.67)*size;
    ball(x+Math.cos(a)*dist,y+h+.018,z+Math.sin(a)*dist,.021,.014,.016,
      (flavour===1?['#af5527','#6aa347','#964b2a','#bf4c1d','#a75528']:['#d18142','#608f43','#f7dda0','#f8cd67','#f6ecd2'])[i%5]);
  }
  if(flavour===1&&resting)for(const s of both)beam(x-.048,y+h*.81,z,x-.15+s*.011,y+h+.169,z-.02,.0048,'#cdae77',5);
}
function tray(k,x,y,z,flavour,resting=true){
  const {box,beam,ball}=k;
  box(x,y+.014,z,.452,.026,.323,steelBlue);
  box(x,y+.03,z,.438,.016,.312,steelLight);
  for(const s of both){
    box(x+s*.216,y+.04,z,.009,.016,.318,'#eff2e7');
    box(x,y+.04,z+s*.153,.43,.016,.008,'#eff2e7');
  }
  for(let i=0;i<3;i++){
    const fx=x+(.131*(i-1));
    box(fx,y+.039,z-.081,.121,.008,.105,steelBlue);
    food(k,fx,y+.052,z-.081,.057,.047,(i+flavour)%3,6);
  }
  box(x-.052,y+.039,z+.059,.291,.009,.124,steelBlue);
  for(let i=0;i<4;i++)ball(x-.133+.056*i,y+.059,z+.063,.057,.039,.057,'#fffae7',1);
  for(let i=0;i<14;i++)ball(x-.129+.026*(i%7),y+.092,z+.046+.03*Math.floor(i/7),.021,.012,.021,i%3?'#fffbef':'#f5f3e5');
  if(resting)for(const s of both)beam(x+.149+s*.012,y+.056,z-.02,x+.179+s*.012,y+.069,z+.172,.006,'#74502f',5);
}

function placeSetting(n,i){
  const side=i%2===0?1:-1;
  return [side*(n===3?.632:.316),i%4===0?-.181:.181];
}
const paired=new Set([3,12,18]);

function table(k,p,i,tier){
  const {x,z,n,rot}=p;
  const {local,box,rect,cyl,sign,rand,beam}=k;
  local(x,0,z,rot,()=>{
    const w=n*.632+.128;
    rect(0,0,w,1.615,.82);
    box(0,.742,0,w,.052,.828,iron);
    box(0,.775,0,w+.01,.027,.841,wood);
    sign(0,.791,0,w-.007,.832,patterns.grain,{rx:-R,res:460});
    for(const s of both){
      box(0,.661,s*.295,w-.15,.06,.07,steelBlue);
      for(const t of both){
        const px=t*(w/2-.152);
        cyl(px,.349,s*.293,.0345,.0345,.668,steel,8);
        cyl(px,.038,s*.293,.045,.055,.066,graphite,8);
      }
      for(let j=0;j<n;j++){
        const b=(j-(n-1)/2)*.632;
        const shade=tier===3?'#c17047':(j+i)%5===0?'#cd8d60':'#dba170';
        box(b,.214,s*.461,.041,.058,.38,steelBlue);
        box(b,.444,s*.277,.048,.495,.066,steel);
        cyl(b,.207,s*.637,.028,.027,.379,steel,6);
        cyl(b,.022,s*.637,.038,.045,.039,graphite,6);
        box(b,.394,s*.637,.157,.036,.157,iron);
        cyl(b,.428,s*.637,.18,.17,.052,shade,12);
        cyl(b,.461,s*.637,.171,.18,.018,'#edbb82',12);
      }
    }
    if(i%3===0||i%5===1){
      const side=i%2===0?1:-1;
      const [bx,bz]=placeSetting(n,i);
      if(tier===1||i%4===0)local(bx,0,bz,bz<0?PI:0,()=>tray(k,0,.798,0,(i+tier)%3,i%3!==0));
      else bowl(k,bx,.794,bz,.142,1,i%3!==0);
      if(paired.has(i))bowl(k,-bx,.794,-bz,.142,1,false);
      const cup=rand()<.5?'#78aaa4':'#d69d62';
      cyl(bx-side*.39,.911,bz,.048,.05,.231,cup,10);
      cyl(bx-side*.39,1.041,bz,.053,.053,.036,bone,10);
    }
    if(i%4===2&&i%3!==0&&i%5!==1){
      box(.24,.813,.061,.278,.046,.195,bone,0,0,.02);
      box(.24,.837,.061,.281,.008,.2,'#588886');
      box(.205,.844,.04,.155,.008,.048,'#f9e2ab');
      beam(.12,.847,.143,.267,.847,.112,.006,'#3c4b63',5);
      box(-.045,.803,-.021,.086,.013,.058,'#49828e',.22);
      box(-.046,.813,-.024,.067,.007,.023,'#e6d3a1',.22);
    }
    if(i%5===4&&i%3!==0){
      const x=w*.5-.218;
      box(x,.834,0,.148,.088,.122,'#62887c');
      box(x,.892,0,.097,.061,.018,'#fffced',.101,.093,.205);
      cyl(x-.199,.851,0,.043,.043,.122,'#c17952',9);
      cyl(x-.199,.917,0,.046,.044,.012,bone,9);
    }
  });
}

// The dining students share the navy shoulders, white panda yoke and blue
// winter shell of the walking students. Their silhouettes and clothes are
// built directly in the seated pose so they cost one extra draw call together.
function dinersAndCrew(k,tables,tier){
  const {local,beam,box,ball,cyl}=k;
  const positions=[],indices=[],colors=[],v=new T.Vector3();
  function profile(rows,color,n=10){
    const m=k.getMatrix(),c=new T.Color(color);
    let start=positions.length/3;
    for(let j=0;j<rows.length;j++){
      const [y,rx,rz,z]=rows[j];
      for(let i=0;i<n;i++){
        const a=TWO*i/n;
        v.set(rx*Math.sin(a),y,z+rz*Math.cos(a)).applyMatrix4(m);
        positions.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);
        if(j===0)continue;
        const p=start+(j-1)*n+i,q=start+(j-1)*n+(i+1)%n;
        indices.push(p,q,p+n,q,q+n,p+n);
      }
    }
    const end=start+(rows.length-1)*n;
    for(let i=1;i<n-1;i++)indices.push(start,start+i+1,start+i,end,end+i,end+i+1);
  }
  function student(id,dir,partner=false){
    const skin=['#f0ad7d','#f9be90','#d89569','#eeb38b'][id%4];
    const hair=['#212334','#272434','#252231','#3e2929'][id%4];
    const navy='#1d3154',pants='#172741',white='#f9faf1',blue='#479cca';
    const summer=id%3===1,winter=id%3===2;
    const sleeve=winter?blue:navy,high=winter?blue:white;
    const width=winter?.19:.171;
    profile([[.477,.129,.084,0],[.509,.157,.112,0],[.635,.152,.095,.008]],pants);
    const shirt=[[.582,.174,.113,.009],[.641,width,.122,.024],[.742,width-.013,.113,.041],[.852,width,.116,.054]];
    const shoulders=[[.95,width+.013,.122,.071],[1.001,width-.02,.094,.083],[1.035,.077,.061,.091]];
    if(winter||summer)profile([...shirt,...shoulders],high);
    else{
      profile(shirt,sleeve);
      profile([[.851,width,.116,.054],...shoulders],high);
    }
    cyl(0,1.03,.089,.081,.091,.043,navy,10);
    cyl(0,1.073,.091,.059,.062,.074,skin,9);
    if(!summer)beam(0,1.019,.164,0,.812,.178,.0045,navy,5);
    cyl(-.092,.931,.18,.022,.022,.008,winter?white:navy,9,0,R);
    cyl(-.092,.931,.186,.013,.013,.005,winter?navy:'#e39d42',8,0,R);
    for(const s of both){
      const x=s*.092,endX=s*.124;
      // Knees tuck under the steel apron. The soles rest on the tile.
      beam(x,.548,.014,endX,.511,.413,.083,pants,8);
      ball(endX,.501,.41,.083,.084,.083,summer?skin:pants);
      beam(endX,.507,.414,x,.09,.393,.053,summer?skin:pants,8);
      if(summer)beam(x,.084,.393,x,.21,.399,.055,white,7);
      local(x,0,0,0,()=>{
        profile([[.01,.058,.114,.451],[.046,.06,.121,.451]],white,8);
        profile([[.044,.059,.116,.451],[.083,.057,.107,.446],[.102,.052,.067,.418]],id%2?navy:'#ddd9c9',8);
        box(0,.094,.479,.086,.012,.036,white);
      });
      // Elbows stay above the table, with the right hand holding chopsticks.
      const ax=.182*s,ex=.241*s,ez=.266,ey=.834;
      ball(ax,.96,.07,.081,.081,.076,summer?navy:high,1);
      beam(ax,.962,.074,s*.216,.89,.175,.071,summer?navy:high,8);
      beam(s*.216,.89,.175,ex,ey,ez,summer?.054:.066,summer?skin:sleeve,8);
      ball(ex,ey,ez,.062,.062,.062,summer?skin:sleeve);
      const hx=s<0?-.105:.212,hz=s<0?.431:.403,hy=s<0?.97+.026*dir:.868;
      beam(ex,ey,ez,hx,hy,hz,summer?.042:.054,summer?skin:sleeve,8);
      ball(hx,hy,hz,.048,.041,.047,skin,1);
      if(s<0)for(const a of both)beam(hx-.077+a*.009,hy+.076,hz-.031,-.014+a*.008,.893,.506,.005,'#a47346',5);
    }
    local(0,0,.092,partner?-.32*dir:.085*dir,()=>{
      profile([[1.061,.037,.043,.029],[1.101,.086,.085,.022],[1.177,.109,.099,.009],
        [1.246,.108,.104,0],[1.291,.089,.079,-.006]],skin,12);
      profile([[1.202,.119,.117,-.012],[1.262,.121,.123,-.015],[1.306,.093,.099,-.018],
        [1.331,.049,.06,-.02],[1.336,.013,.021,-.024]],hair,12);
      if(id%2){
        profile([[1.026,.074,.048,-.093],[1.142,.117,.097,-.073],[1.256,.119,.099,-.046]],hair,10);
        if(id%4===1)beam(0,1.254,-.132,0,1.003,-.18,.041,hair,7);
      }else{
        profile([[1.123,.079,.038,-.068],[1.181,.111,.07,-.052],[1.252,.116,.093,-.034]],hair,10);
      }
      for(const s of both){
        ball(s*.102,1.152,.001,.018,.026,.018,skin);
        ball(s*.043,1.163,.101,.009,.012,.009,hair);
        beam(s*.059,1.188,.096,s*.026,1.187,.108,.004,hair,5);
        ball(s*.099,1.207,.047,.023,.047,.026,hair);
      }
      for(let j=-2;j<=2;j++)ball(j*.034,1.214+j*.006,.087-.01*Math.abs(j),.035,.031,.033,hair);
      ball(0,1.136,.111,.009,.013,.011,skin);
      for(const s of both)beam(s*.019,1.115,.106,0,1.11,.109,.003,'#a55d50',5);
      if(id%4===0){
        for(const s of both){
          for(const y of [1.18,1.146])box(s*.044,y,.114,.067,.006,.005,graphite);
          for(const x of [.012,.077])box(s*x,1.163,.113,.005,.037,.005,graphite);
          beam(s*.076,1.179,.114,s*.111,1.165,.015,.004,graphite,5);
        }
        box(0,1.174,.114,.024,.005,.005,graphite);
      }
    });
  }
  tables.forEach(({x,z,n,rot},i)=>{
    if(i%3!==0)return;
    const [bx,bz]=placeSetting(n,i),s=Math.sign(bz);
    local(x,0,z,rot,()=>{
      local(bx,0,.667*s,s>0?PI:0,()=>student(tier+i/3,s));
      if(paired.has(i))local(-bx,0,-.667*s,s<0?PI:0,()=>student(tier+i/3+5,-s,true));
    });
  });
  terminals.forEach((x,i)=>{
    if((i+tier)%2!==0&&i!==0)return;
    local(x-.136,0,-14.168,.09*(i%3-1),()=>{
      crew(k,i%2===0?'#94bacb':'#f1eddd',i===4?'#e8ac8a':'#e7ba95',profile);
      k.circle(0,0,.266,1.788);
    });
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const group=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  group.name='餐厅 · 午餐时间';group.castShadow=group.receiveShadow=true;k.add(group);
}

function arrangement(tier){
  const tables=[];
  for(const s of both){
    if(tier===3){
      for(const z of [-5.84,-2.28,1.28,4.84,8.4])tables.push({x:2.719*s,z,n:4,rot:0});
      for(const z of [-5.24,-1.75,1.75,5.24,8.73])tables.push({x:7.5*s,z,n:3,rot:R});
    }else{
      for(let j=0;j<6;j++){
        const z=-6.27+j*3.16;
        tables.push({x:s*2.66,z,n:4,rot:0});
        if(tier===2&&(j===0||j===5))continue;
        tables.push({x:s*7.82,z:z+(tier===2?.54:0),n:tier===2?3:4,rot:0});
      }
    }
  }
  return tables;
}

function crew(k,hat,skin,profile){
  const {box,ball,cyl,beam}=k;
  const white='#fbfaf2',tie='#5f9293';
  profile([[.728,.188,.144,-.012],[.801,.208,.141,-.012],[1.076,.179,.128,.003],
    [1.19,.201,.154,.015],[1.29,.191,.129,.026],[1.343,.098,.087,.035]],white,12);
  box(0,1.016,.165,.324,.546,.032,tie);
  box(0,.968,.184,.235,.135,.011,'#548280');
  box(0,1.031,.194,.241,.016,.007,'#cde3d6');
  for(const side of both){
    beam(.105*side,.857,0,side*.122,.102,-.036,.092,'#d7dcd9',8);
    k.local(side*.122,0,0,0,()=>{
      profile([[.009,.073,.136,.012],[.042,.077,.142,.012]],iron,8);
      profile([[.042,.078,.143,.012],[.084,.076,.134,.018],[.129,.065,.094,-.018]],'#e9f2ef',8);
    });
    beam(.111*side,1.322,-.064,.102*side,1.112,-.115,.018,tie,6);
    beam(side*.113,1.317,-.064,side*.11,1.346,.06,.016,tie,6);
    beam(side*.129,1.237,.162,side*.11,1.346,.06,.016,tie);
    ball(side*.185,1.239,.022,.09,.085,.09,white,1);
    beam(side*.195,1.249,.017,side*.301,1.084,.14,.075,white);
    ball(side*.301,1.084,.14,.073,.075,.074,white);
    beam(side*.301,1.084,.14,side*.252,1.027,.344,.069,white);
    ball(side*.252,1.028,.362,.061,.055,.076,'#b3d8e1',1);
  }
  profile([[1.085,.184,.139,.003],[1.141,.193,.147,.007]],tie,12);
  cyl(0,1.354,.031,.065,.071,.145,skin,9);
  profile([[1.38,.062,.061,.048],[1.433,.107,.1,.036],[1.529,.117,.119,.031],[1.615,.112,.098,.019]],skin,12);
  profile([[1.436,.087,.052,-.06],[1.51,.123,.09,-.049],[1.616,.127,.12,-.017]],'#352d32',12);
  profile([[1.57,.139,.145,.013],[1.601,.15,.156,.011],[1.643,.163,.161,.004],
    [1.694,.134,.131,0],[1.719,.06,.072,0]],hat,14);
  cyl(0,1.581,.011,.146,.144,.018,'#d1e0e1',14);
  for(const side of both){
    ball(side*.049,1.525,.142,.009,.011,.009,graphite);
    ball(side*.112,1.499,.023,.018,.027,.018,skin);
    beam(side*.058,1.548,.131,side*.034,1.549,.145,.004,iron,5);
    beam(side*.104,1.475,.126,side*.126,1.521,.022,.006,white,4);
    beam(side*.104,1.417,.126,side*.126,1.521,.022,.006,white,4);
  }
  box(0,1.445,.123,.212,.112,.056,'#a9d9e0');
  box(0,1.495,.152,.204,.011,.008,white);
  box(0,1.425,.153,.194,.011,.008,'#8cbdca');
  beam(.237,1.077,.367,.101,.954,.802,.014,steelLight,8);
  ball(.096,.961,.816,.084,.034,.069,steelLight,1);
}

function counter(k,tier,i,lights,steam){
  const {box,cyl,beam,rect,sign,local}=k;
  const item=menu[tier-1][i],bowlBar=tier===2&&[0,2,4,5].includes(i),drink=tier===3&&i===0;
  const fresh=tier===3&&i===5;
  const accent=[['#9d4931','#255658','#375853','#9b392a','#307561','#705137'],
    ['#b34528','#2e745c','#964125','#254f5e','#8d5539','#2b676a'],
    ['#296465','#98562c','#93573e','#a64b38','#255e57','#466e43']][tier-1][i];
  const x=terminals[i];
  local(x,0,-13.41,0,()=>{
    box(0,.436,0,3.3,.872,1.019,'#abb7b7');
    box(0,.098,.52,3.26,.191,.066,'#67777c');
    box(0,.53,.53,3.238,.605,.047,'#c6cecc');
    for(const s of both){
      box(s*.795,.463,-.517,1.556,.691,.021,'#ced7d5');
      box(s*.642,.721,-.539,.209,.042,.035,iron);
    }
    for(const s of both)box(s*.708,.52,.56,.016,.62,.014,'#8b9b9b');
    box(0,.893,.057,3.305,.11,1.304,steelLight);
    box(0,.886,.695,3.302,.041,.041,steelBlue);
    box(0,.943,.466,3.305,.027,.392,'#e5e8e2');
    box(0,1.862,-.156,3.197,.049,.078,steel);
    box(0,2.293,-.048,3.25,.083,.183,steelLight);
    const sideIndex=i===5?[1,-1]:[-1];
    for(const s of sideIndex){
      box(s*1.65,1.595,-.168,.108,1.418,.267,steel);
      box(s*1.65,1.56,.437,.039,1.372,.047,steelBlue);
      box(s*1.65,2.244,.15,.069,.128,.763,steelLight);
    }
    box(0,2.546,-.164,3.302,.511,.254,bone);
    box(0,3.164,-.04,3.302,1.1,.563,bone);
    box(0,2.784,.386,2.866,1.029,.147,graphite,0,.118);
    sign(0,2.774,.47,2.745,.894,menuPanel(item,accent,i,bowlBar&&i===0),{rx:.118,res:640});
    box(0,2.182,.154,3.172,.093,.64,pearl);
    lights.strip(x,2.123,-13.15,2.875,.341,'#ffecb9');
    box(0,1.854,.443,3.237,.059,.048,steel);
    for(const j of [-1,0,1])box(j*.991,1.582,.409,.022,.499,.026,steel);
    if(!fresh){
      for(let j=0;j<3;j++){
        const px=-.391+.559*j;
        box(px,.965,.071,.542,.046,.396,steelBlue);
        box(px,.991,.071,.506,.036,.356,'#dae0db');
        if(bowlBar&&i===0||drink){
          cyl(px,1.036,.06,.205,.198,.166,steelLight,16);
          cyl(px,1.12,.06,.193,.192,.01,drink?'#f0deb7':'#d1ab5b',16);
          for(let m=0;m<11&&!drink;m++)k.ball(px+.154*Math.cos(m*5.1),1.132,.06+.1*Math.sin(m*2),.032,.014,.026,['#72a453','#f2b84a','#ece0b9'][m%3]);
          beam(px+.144,1.106,.077,px+.233,1.347,.094,.014,iron);
        }else{
          food(k,px,1.003,.072,.207,.14,tier===3&&i===1?3:(i+j+tier)%6,19);
          beam(px+.052,1.025,-.029,px+.192,1.193,-.144,.012,steelLight);
          k.ball(px+.052,1.031,-.029,.054,.012,.038,steelLight,1);
        }
      }
      if(bowlBar){
        bowl(k,-.429,.964,.473,.128,i===2||i===4?1:0);
        for(let j=0;j<5;j++)cyl(.304,1.003+.028*j,.474,.121,.069,.084,pearl,12);
      }else if(!drink)tray(k,.023,.959,.494,i%3);
    }else fruit(k,0,.996,.097,3);
    if(i<5)steam.push([x+.068,1.056,-13.38]);
    for(let n=0;n<6;n++){
      box(-1.157,.961+n*.027,.174,.391,.027,.306,n%2===0?steelBlue:steelLight);
    }
    box(-1.16,1.111,.175,.358,.021,.271,'#d0d7d5');
    // Reader is angled toward the queue.
    cyl(1.253,1.042,.312,.041,.073,.184,iron,8);
    box(1.253,1.227,.322,.309,.277,.126,iron,0,-.31);
    sign(1.253,1.247,.39,.265,.237,patterns.card,{rx:-.31,res:151});
    box(1.045,1.044,.346,.126,.174,.139,steelBlue);
    for(let n=0;n<8;n++)cyl(1.007+n%4*.022,1.159,.313+Math.floor(n/4)*.039,.006,.006,.188+(n%3)*.021,'#c3975f',5);
    if(i===0&&tier===2){
      box(0,1.971,.497,2.433,.341,.047,'#99422a');
      sign(0,1.971,.528,2.401,.327,'高三师生营养靓汤领取处',{bg:'#a83524',fg:'#fff3c1',pad:.099,res:540});
    }else if(i===4&&tier===1){
      sign(-.021,1.966,.508,1.443,.339,'少油少盐专区',{bg:jade,fg:milk,res:293});
    }
    // White tiled wall with stainless work surfaces behind glass.
    sign(0,1.746,-3.232,3.305,3.527,patterns.tileWall,{res:322});
    box(0,.401,-2.873,3.222,.8,.544,steelBlue);
    box(0,.829,-2.849,3.254,.086,.738,steelLight);
    box(0,1.836,-2.944,3.213,.06,.556,steelBlue);
    box(0,2.272,-2.907,3.213,.068,.595,steel);
    for(let j=0;j<3;j++){
      const u=j*.913-.923;
      box(u,.424,-2.593,.845,.659,.061,'#bbcacb');
      box(u,.611,-2.555,.176,.036,.053,iron);
      box(u,1.992,-2.907,.66,.244,.362,j===1?'#bccfcf':pearl);
      box(u,2.123,-2.91,.706,.039,.392,steel);
      sign(u,1.994,-2.711,.231,.098,storage[(i*2+j)%6],{bg:bone,fg:ink,res:96});
      if(j===1&&i%2===0){
        box(u,.876,-2.837,.739,.024,.492,steelBlue);
        box(u,.887,-2.837,.667,.018,.38,'#61737b');
        box(u,.898,-2.837,.59,.012,.302,'#a2b7bc');
        cyl(u,.907,-2.833,.044,.044,.01,iron,9);
        beam(u,.886,-3.091,u,1.238,-3.091,.023,iron);
        beam(u,1.238,-3.091,u,1.238,-2.84,.024,steelLight);
        beam(u,1.238,-2.84,u,1.178,-2.84,.023,iron);
        continue;
      }
      cyl(u,.994,-2.828,.272,.247,.258,steelLight,10);
      cyl(u,1.13,-2.828,.258,.283,.042,steelBlue,10);
      cyl(u,1.181,-2.828,.042,.047,.068,iron,8);
      for(const s of both)box(u+s*.281,1.063,-2.823,.095,.052,.139,iron);
    }
    if(i%2===0){
      sign(-.013,1.541,-3.19,1.167,.281,'蔬菜清洗池',{bg:bone,fg:ink,border:'#426080',res:194});
    }
  });
}


function fruit(k,x,y,z,n){
  const {box,ball,local}=k;
  local(x,y,z,0,()=>{
    for(let i=0;i<n;i++){
      const px=(i-(n-1)/2)*.514,sz=i===2?.038:.057;
      box(px,0,0,.478,.091,.335,'#719875');
      box(px,.052,0,.459,.02,.314,'#d2dbb9');
      for(let m=0;m<12;m++){
        const gx=(m%4-1.5)*.109, gz=(Math.floor(m/4)-1)*.096;
        const hue=['#ecaa3d','#bf4534','#d95027'][i%3];
        ball(px+gx,.077,gz,sz,sz*1.09,sz,hue);
        if(m%3===0)ball(px+gx+.015,.074+sz,gz-.009,.023,.007,.011,'#63904d');
      }
    }
  });
}

// A single translucent mesh for the glazed upper panels and narrow reflections.
function hatchGlass(k){
  const tex=canvas(768,256,(c,w,h)=>{
    tile(c,0,0,w,h,'rgba(126,174,182,.12)');
    c.transform(1,0,-.68,1,0,0);
    for(let x=0;x<1000;x+=256) {
      tile(c,x,0,36,h,'rgba(237,252,247,.16)');
      tile(c,x+41,0,5,h,'rgba(240,255,240,.14)');
    }
  });
  const map=textureFor(tex,true);map.repeat.set(6,1);
  const m=new T.Mesh(new T.PlaneGeometry(19.72,.82), new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  m.name='餐厅 · 玻璃挡板';m.position.set(hatchCenter,1.725,-12.982);k.add(m);
  k.box(hatchCenter,1.322,-12.976,19.72,.029,.046,steel);
}

function warmSteam(k,origins){
  const map=textureFor(canvas(64,64,c=>radial(c,32,32,31,31,'#fffdfc95','#f8f8f800')));
  const size=origins.length*10;
  const geo=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(size*3),3);
  geo.setAttribute('position',p);
  const m=new T.Points(geo,new T.PointsMaterial({map,transparent:true,depthWrite:false,opacity:.41,size:.37}));
  m.name='餐厅 · 热气';m.frustumCulled=false;
  k.add(m);
  const update=t=>{
    for(let i=0;i<size;i++){
      const f=(t*.45+i*.348)%1;
      const [x,y,z]=origins[Math.floor(i/10)];
      p.setXYZ(i,x+Math.sin(i*13.1)*.39+Math.cos(f*5+i)*.08,y+.077+f*.31,z+Math.sin(i*11.4)*.107);
    }
    p.needsUpdate=true;
  };
  update(0);k.anim(update);
}

function servingHall(k,tier,lights,steam){
  const {box,cyl,beam,rect,sign,local}=k;
  rect(0,-16.331,W,.929,2.35);
  rect(0,-16.8,W,.228,H);
  rect(hatchCenter,-13.323,19.846,1.252,H);
  box(0,H/2,-16.8,W,H,.228,pearl);
  box(hatchCenter,3.673,-13.424,19.813,.261,.638,pearl);
  box(-10.649,H/2,-13.35,.657,H,.437,pearl);
  rect(-10.649,-13.35,.657,.437,H);
  sign(-10.613,2.928,-13.109,.466,.466,watchClocks,{bg:null,res:236});
  sign(-10.613,.455,-13.109,.381,.637,patterns.grille,{res:92});
  sign(10.18,1.645,-16.663,1.082,.292,'进场先洗手',{bg:jade,fg:milk,res:202});
  sign(10.18,1.277,-16.663,1.251,.326,patterns.sink,{res:498});
  // Open portal from the dining room to the back of all six serving bays.
  local(10.201,0,-13.24,0,()=>{
    box(0,3.096,0,1.398,1.406,.437,pearl);
    box(0,2.375,0,1.395,.105,.466,steelBlue);
    rect(0,0,1.398,.466,1.489,2.313);
    for(const s of both){
      box(.657*s,1.169,0,.061,2.34,.446,steelBlue);
      rect(.657*s,0,.061,.446,2.336);
    }
    box(0,2.706,.268,1.023,.328,.086,iron);
    sign(0,2.706,.321,.981,.282,'备 餐 区',{bg:jade,fg:bone,res:193});
    sign(0,2.706,-.239,.981,.282,'用 餐 区',{ry:PI,bg:jade,fg:bone,res:193});
    box(0,.013,.118,1.255,.024,.097,steel);
  });
  for(let i=0;i<6;i++)counter(k,tier,i,lights,steam);
  hatchGlass(k);
  for(let i=0;i<=6;i++){
    const x=i*3.3-9.9+hatchCenter;
    rect(x,-11.429,.098,2.44,.917);
    for(const z of [-12.577,-10.276]){
      cyl(x,.051,z,.108,.116,.044,iron,11);
      cyl(x,.473,z,.024,.024,.822,steelLight,8);
      cyl(x,.797,z,.027,.027,.096,'#498179',8);
      cyl(x,.031,z,.118,.119,.047,steel,11);
    }
    for(const y of [.524,.873])beam(x,y,-10.265,x,y,-12.61,.027,steelLight,8);
  }
}

function washArea(k){
  const {box,sign,rect,local,cyl,beam}=k;
  local(-7.393,0,16.602,PI,()=>{
    rect(0,.361,5.118,.769,1.061);
    box(0,.364,.264,5.06,.728,.604,'#a3b1b3');
    box(0,.112,.572,5.026,.204,.064,iron);
    sign(0,1.683,.039,5.092,2.031,patterns.tileWall,{res:410});
    box(0,1.689,.072,4.596,.926,.072,steelBlue);
    sign(0,1.696,.114,4.556,.855,patterns.reflector,{res:454});
    sign(.012,2.427,.071,1.762,.438,patterns.sink,{res:498});
    box(0,.72,.374,5.119,.103,.769,steelLight);
    for(const s of both){
      box(0,.788,.359+s*.32,5.123,.085,.113,steel);
      box(s*2.491,.791,.345,.128,.084,.62,steel);
      box(s*1.592,1.478,.183,.176,.342,.122,'#eff2eb');
      box(s*1.592,1.455,.254,.103,.064,.034,'#8eb098');
      box(s*1.592,1.311,.237,.041,.06,.048,iron);
    }
    for(let i=-2;i<=2;i++){
      const x=i*.959;
      box(x,.773,.348,.817,.021,.399,steelBlue);
      box(x,.784,.348,.73,.012,.314,'#b7c4c6');
      cyl(x,.793,.364,.048,.038,.008,iron,12);
      cyl(x,.81,.155,.063,.076,.091,steelLight,10);
      beam(x,.831,.149,x,1.117,.149,.028,iron,9);
      beam(x,1.117,.149,x,1.117,.342,.025,steelLight,9);
      beam(x,1.117,.342,x,1.044,.342,.025,steel,9);
      beam(x,.957,.149,x+.092,1.008,.139,.021,steelLight,8);
      box(x,.411,.569,.028,.452,.023,'#758388');
    }
  });
}

function reclaim(k){
  const {box,cyl,local,beam,rect,sign}=k;
  local(10.793,0,13.89,-R,()=>{
    rect(0,.337,4.804,.799,1.087);
    box(0,1.978,.14,4.64,.429,.149,ink);
    sign(0,1.982,.228,4.56,.387,'餐 具 回 收    请 将 餐 具 分 类 摆 放',{res:707,bg:jade,fg:bone,pad:.182});
    sign(0,1.34,.077,4.78,.842,patterns.tileWall,{res:480});
    box(0,.792,.334,4.799,.091,.754,steelLight);
    box(0,.427,.287,4.707,.737,.653,steel);
    box(0,.079,.629,4.68,.139,.07,iron);
    for(let i=0;i<4;i++){
      const x=-1.73+i*1.144;
      box(x,.421,.62,1.101,.528,.04,'#819296');
      box(x,.427,.653,1.037,.471,.039,'#dae0de');
      box(x,.594,.68,.22,.032,.025,steelBlue);
      box(x,.855,.369,.94,.05,.573,steelBlue);
      box(x,.884,.369,.876,.016,.507,graphite);
      sign(x,1.433,.093,.692,.202,['筷 勺','剩饭菜','餐 盘','汤 碗'][i],{bg:jade,fg:bone,res:169});
      if(i===0){
        for(const s of both){
          cyl(x+s*.208,.942,.343,.141,.123,.191,'#d7d9d1',9);
          for(let j=0;j<8;j++)beam(x+s*.208,.965,.343,x+s*.209+(j%4-1.5)*.036,1.129+(j%3)*.024,.349+Math.sin(j)*.068,.009,s===1?steelBlue:oak,5);
        }
      }
      if(i===2)for(const s of both)for(let j=0;j<7;j++)box(x+s*.2,.904+j*.027,.36,.373,.027,.341,j%2?steelBlue:steelLight);
      if(i===3)for(const s of both)for(let j=0;j<4;j++)cyl(x+s*.205,.939+.038*j,.376,.143,.084,.095,pearl,12);
    }
  });
  local(8.08,0,16.598,PI,()=>{
    rect(0,.32,2.207,.801,2.21);
    box(0,1.068,.349,2.216,2.062,.598,steelBlue);
    box(0,2.078,.393,2.24,.096,.659,steelLight);
    for(const s of both){
      const x=s*.54;
      box(x,1.066,.646,1.047,1.926,.075,steelLight);
      box(x,1.021,.691,.88,1.448,.056,ink);
      for(let j=0;j<6;j++){
        const y=.389+j*.212;
        box(x,y,.738,.781,.026,.047,steel);
        for(let m=0;m<2;m++){
          box(x,y+.066+m*.057,.745,.702,.04,.027,j%2?'#bbcbd0':'#8eb6c5');
        }
      }
      box(s*.067,1.172,.739,.042,.653,.111,graphite);
      box(x,1.887,.693,.772,.117,.025,iron);
      box(x+.271,1.889,.715,.141,.053,.032,'#76b891');
      sign(x-.123,1.887,.72,.391,.093,'餐具消毒柜',{bg:iron,fg:bone,res:150});
    }
  });
}


function reception(k,tier){
  const {rect,local,box,cyl,beam,sign}=k;
  for(const [a,b] of foyerSpans(W/2)){
    const x=(a+b)/2,w=b-a;
    box(x,H/2,D/2,w,H,.226,pearl);
    rect(x,D/2,w,.25,H);
    box(x,.097,16.674,w,.19,.054,iron);
    box(x,3.034,16.645,w,.091,.129,wood);
  }
  local(0,0,16.559,PI,()=>{
    box(0,1.264,.026,2.622,2.527,.151,graphite);
    box(0,1.219,.093,2.419,2.441,.088,'#799698');
    rect(0,.082,2.622,.221,2.51);
    for(const s of both){
      const x=.605*s;
      sign(x,1.415,.147,1.103,1.955,patterns.reflector,{res:250});
      for(const a of both)box(x+a*.571,1.232,.14,.061,2.409,.091,steelBlue);
      box(x,1.113,.169,1.107,.128,.04,steelBlue);
      box(x,.232,.167,1.104,.409,.059,steel);
      box(x,1.451,.175,1.109,.069,.033,jade);
      for(const y of [.869,1.294])beam(s*.169,y,.155,s*.169,y,.273,.022,steelLight);
      beam(s*.169,.834,.271,s*.169,1.334,.271,.024,steelLight);
      sign(.151*s,1.664,.163,.125,.174,'推',{bg:jade,fg:bone,res:90});
    }
    box(0,2.759,.05,1.016,.316,.157,'#344f4a');
    sign(0,2.76,.137,.981,.284,patterns.signExit,{res:310});
    box(0,.009,.256,2.337,.018,.089,'#919da1');
  });
  // A two-sided blade sign reads correctly when facing either direction.
  for(const s of both)beam(s*1.03,3.666,12.6,s*1.03,3.052,12.6,.013,graphite);
  box(0,2.867,12.6,2.49,.419,.125,jade);
  box(0,2.662,12.6,2.489,.012,.128,brass);
  sign(0,2.867,12.531,2.32,.333,'←  电梯      出口  ↑',{ry:PI,fg:milk,bg:null,res:416});
  sign(0,2.867,12.669,2.32,.333,'↑  取餐区    '+tier+'  楼',{fg:milk,bg:null,res:416});
  local(-3.147,0,16.561,PI,()=>{
    box(0,1.635,.026,2.786,1.799,.108,oak);
    sign(0,1.636,.089,2.717,1.732,weekly(tier),{res:753});
  });
  local(-10.82,0,13.894,R,()=>{
    box(0,1.645,.137,4.452,1.973,.111,oak);
    sign(0,1.644,.202,4.364,1.886,noteWall(tier),{res:1052});
    box(0,.652,.212,4.457,.06,.287,wood);
    rect(0,.164,4.48,.391,2.61);
    for(const x of [-1.611,.814]){
      box(x,.702,.234,.15,.059,.144,'#f2d594');
      cyl(x+.231,.744,.246,.048,.05,.176,steelBlue,8);
      for(let m=0;m<4;m++)beam(x+.215,.772,.256,x+.219+m*.014,.882+.012*m,.241,.006,['#395770',ochre,ink,'#658473'][m],6);
    }
  });
  washArea(k);
  reclaim(k);
}

function seasonings(k,x,z,soup,steam){
  const {local,rect,box,cyl,beam,sign}=k;
  local(x,0,z,0,()=>{
    rect(0,0,2.416,.829,1.15);
    box(0,.417,0,2.328,.836,.762,'#929e9f');
    box(0,.862,0,2.422,.099,.823,steelLight);
    for(const s of both){
      box(0,.422,s*.391,2.263,.612,.031,wood);
      box(0,.405,s*.41,1.73,.253,.022,jade);
      sign(0,.409,s*.432,1.68,.23,soup?'免费例汤  ·  按需取用':'自选配料  ·  少量多次',{bg:jade,fg:milk,ry:s<0?PI:0,res:294});
    }
    if(soup){
      for(const s of both){
        const a=s*.523;
        cyl(a,1.099,0,.287,.276,.368,steel,18);
        cyl(a,1.261,0,.309,.305,.048,steelLight,18);
        cyl(a,1.287,0,.272,.273,.022,s===1?'#daac56':'#98a459',18);
        beam(a+.133,1.295,0,a+.26,1.585,-.04,.014,graphite,8);
        for(let j=0;j<12;j++)k.ball(a+.212*Math.cos(j*2.2),1.298,.141*Math.sin(j*7.1),.043,.013,.031,j%2?'#ebe5a2':'#7e8e48');
        steam.push([x+a,1.289,z]);
      }
    }else{
      for(let j=0;j<4;j++){
        const px=(j-1.5)*.528;
        box(px,.973,0,.489,.142,.464,steelBlue);
        box(px,1.043,0,.464,.021,.449,steelLight);
        food(k,px,1.055,.01,.186,.181,[1,4,2,5][j],17);
        beam(px+.039,1.071,0,px+.158,1.257,.076,.012,iron,8);
        sign(px,1.039,.318,.367,.117,['葱花','剁辣椒','榨菜','酸豆角'][j],{bg:bone,fg:ink,rx:-.273,res:128});
      }
    }
  });
}

export function buildCanteen(k,floor=1,variant=0){
  const tier=Math.max(1,Math.min(3,Math.trunc(floor)||1));
  const tables=arrangement(tier),lights=luminous(k),steam=[];
  floorMap(k,tables);
  windows(k,tier);
  ceiling(k,lights);
  tables.forEach((t,i)=>table(k,t,i,tier));
  dinersAndCrew(k,tables,tier);
  servingHall(k,tier,lights,steam);
  reception(k,tier);
  if(tier===2){
    seasonings(k,-7.817,-6.05,false,steam);
    seasonings(k,7.817,9.655,true,steam);
  }
  warmSteam(k,steam);
  lights.finish();
  for(const [x,z,power] of [[-2.74,-8.454,15],[2.68,7.396,12]]){
    const light=new T.PointLight(0xfff3d2,power,14,2);
    light.position.set(x,2.6,z);k.add(light);
  }
  const main=[
    {x:-1.65,z:-11.98,label:'看看今天的菜',text:'手撕包菜还冒着热气。旁边的同学喊着，阿姨，辣椒炒肉再给我浇点汤汁！'},
    {x:-8.25,z:-11.98,label:'看看领汤窗口',text:'二楼一号窗，高三师生凭领取凭证领汤。周一冬瓜、周二山药、周三海带、周四玉米、周五萝卜。'},
    {x:8.25,z:-11.98,label:'挑个橙子',text:'一筐刚洗好的橙子。剥开一个，连隔壁桌都闻到了甜味。'}
  ][tier-1];
  const plus=[
    {x:4.95,z:-11.98,label:'看看清淡蒸菜',text:'窗口上贴着少油少盐的牌子。刚出锅的蒸蛋轻轻一晃，面上撒着几粒绿葱花。'},
    {x:-1.65,z:-11.98,label:'点碗长沙米粉',text:'原汤肉丝粉，扁粉多放点。再去桌边添一勺酸豆角和剁辣椒。'},
    {x:-4.95,z:-11.98,label:'看面点出笼',text:'热腾腾的花卷一层叠一层。这一笼刚端出来，后面就排上了队。'}
  ][tier-1];
  return {
    w:W,spawn:[0,13.2,0],exit:[0,15.9],...foodLift(k,tier,D,H),
    npcs:[
      [1.65,-11.807,.044],[1.932,-10.67,-.19],[tier===3?4.95:-4.95,-11.71,.014],
      [tier===3?-8.25:8.25,-11.693,-.03],[6.876,11.692,2.573],
      [-7.554,15.26,PI],[-.784,5.031,-1.195],[9.682,-2.249,R]
    ],
    spots:[main,plus,
      {x:-9.58,z:13.762,label:'读食堂意见墙',text:'便签贴了满满一墙。有人写下想吃的菜，旁边多了食堂阿姨回的一句“收到啦”。'},
      {x:-3.147,z:15.55,label:tier===2?'查看本周汤谱':'看看本周食谱',text:tier===2?'周四供应玉米汤。还没到饭点，同桌就提醒我带好领汤凭证。':'食谱按周公示，菜名旁边写着份量。已经有同学把最喜欢的那一天记下来了。'}
    ]
  };
}
