import {clamp,dist,point,angleTo,front} from './physics.js';

export const chapters=[
  ['巷子里开场','去糖油坨坨摊，拿电台的录音笔','滋啦一声，刚出锅。回一教，看看讲台上那盘磁带。'],
  ['最后一节课','从院士路进一教，去 102 教室讲台取磁带','录下了下课铃。还差一声篮球入网的响动。'],
  ['空心入网','到篮球场投进一球','中了！现在，去田径场收一段三百米的风声。'],
  ['追风三百米','在蓝色跑道完成一圈计时挑战','过了终点。去老校门后面，录下澄池的水声。'],
  ['池畔回声','到澄池东岸观鱼台采集水声','水声收到了。还差地下球室的最后一个回合。'],
  ['地下回合','从院士路尽头下坡，在地下乒乓球室打一场','这一段够用啦。带上录音，回到长郡校门。'],
  ['郡园电台','回到南门口校门，送出今晚的节目','铃声、欢呼和车铃一起响起来。明天放学，还是老地方。']
];
export const outfits=['熊猫服','夏季校服','冬季校服'];
export const album=[
  [-2.65,63.77,'一条上坡路','巷子往上走，抬头就看得见校名。'],
  [-14.49,5.14,'学院街','放学的人群在两条老街的转角散开。'],
  [-14.66,-20.38,'去上课','穿过院士路的树影，往左就是一教。'],
  [-38,-32.47,'觉园','两栋教学楼之间，藏着一片竹影。'],
  [1.28,-69.2,'院士路','傍晚的第一盏灯，亮在香樟树下。'],
  [-37.1,-119.4,'球场的风','记住最后一球落地的声音。'],
  [-60.37,-162.02,'老校门','门前的石板路，走过了一届又一届。'],
  [-98,-161.75,'澄池','在桥上停一会儿，看树影落到水里。'],
  [-41.84,-223.56,'图强','每到放学，球馆里才热闹起来。'],
  [-2.7,-247.18,'蓝色弯道','跑过北弯道，抬头看长沙的天际线。'],
  [82.12,79.94,'夜游','晚风从江那头吹过来。'],
  [-99.68,52.2,'城南旧巷','巷口的灯一亮，总有人在等你回家。']
].map(([x,z,name,text],index)=>({x,z,name,text,index,label:'收下明信片',action:'card',icon:'card',r:1.8}));

export function gamePlaces(doors,space,school){
  const doorSpots=doors.map(door=>{
    const garage=door.id.startsWith('garage');
    return {door,x:door.x,z:door.z,yaw:door.yaw,name:door.label||door.name,label:'进入'+(door.label||door.name),action:'enter',r:garage?3.9:door.id==='science'?1.66:door.tag||door.id.startsWith('science')?1.72:door.school?2.65:2.08,
      icon:garage?'park':door.tag==='wc'||door.name.includes('卫生间')?'wc':door.school?'door':door.id.startsWith('city')||door.id.startsWith('frontshop')?'shop':'food'};
  });
  // The four blocks and the shared facilities are waypoints. There is no
  // door action in these volumes. The same coordinates drive the atlas.
  const teaching=[['一教 · 抱朴楼',-24.02,-20,-Math.PI/2],['二教 · 笃实楼',-17,-47.2,0],
    ['三教 · 沉勇楼',-91.77,-116.97,Math.PI],['四教 · 弘毅楼',-85,-148.49,Math.PI]];
  for(const [i,[name,x,z,yaw]] of teaching.entries()){
    const door={id:'school'+(i+1),school:true,name,floors:Array(6).fill('教学区')};
    doorSpots.push({x,z,yaw,y:school.floor(x,z),name,door,icon:'door',f:0,idx:i,action:'walk',label:'可直接走入  ·  楼梯通往六层'});
  }
  for(const link of school.links.filter(o=>!o.f)){
    const idx=link.idx,name=(idx===1?'一二教':'三四教')+'共用洗手间';
    const door={id:'wash'+idx,school:true,tag:'wc',name};
    doorSpots.push({...link.path[Math.floor(link.path.length/2)],name,door,idx,f:0,icon:'wc',action:'walk',yaw:-Math.PI/2,label:'从西侧连廊直接走入'});
  }
  const shop=doorSpots.find(o=>o.door.variant===0&&o.door.id.startsWith('alley')&&Math.abs(o.z-36)<1.2);
  const objectives=[
    {x:shop?.x||3.6,z:shop?.z||36,yaw:Math.PI/2,name:'糖油坨坨',label:'接过录音笔',action:'tape',icon:'story',r:2.58},
    school.spots.find(o=>o.action==='lesson'),
    {x:-18,z:-104.78,yaw:0,basket:[-18,3.06,-109.425],name:'篮球场',label:'罚球挑战',action:'hoops',icon:'ball',r:2.53},
    {x:-29,z:-188,yaw:0,name:'蓝色跑道',label:'开始三百米挑战',action:'track',icon:'flag',r:3.88},
    {x:-89.1,z:-163.4,yaw:-1.53,name:'澄池 · 观鱼台',label:'听一段水声',action:'pond',icon:'music',r:2.53},
    doorSpots.find(o=>o.door.id==='garage'),
    {x:.061,z:4.36,yaw:0,name:'长郡中学',label:'送出电台节目',action:'radio',icon:'story',r:3.67}
  ];
  const extras=[
    {x:-3,z:82,yaw:Math.PI/2,name:'城南环线',label:'开始街道计时赛',action:'city',icon:'flag',r:4.82},
    {x:-61,z:-162,yaw:-Math.PI/2,name:'老校门',label:'看老校门',action:'arch',icon:'camera',r:3.17},
    {x:-.25,z:-56.96,yaw:0,name:'院士路',label:'看院士路',action:'avenue',icon:'camera',r:2.72},
    {x:.24,z:17.82,yaw:0,name:'登仁桥巷',label:'看校门',action:'street',icon:'camera',r:2.82},
    {x:-98,z:-164,yaw:0,name:'澄池 · 木桥',label:'看澄池',action:'bridge',icon:'camera',r:2},
    {x:-65.5,z:-80.3,yaw:Math.PI/2,table:[-61.5,-80.3],name:'羽毛球场',label:'打羽毛球',action:'badminton',icon:'ball',r:2.54},
    ...[-59.5,-66.5,-73.5,-80.5].map((x,i)=>({x,z:-116,yaw:0,table:[x,-118.3],name:'室外乒乓球台'+(i?' '+(i+1):''),label:'打乒乓球',action:'pingpong',icon:'ball',r:1.89,aux:!!i})),
    ...[-178.62,-191.38].map((z,i)=>({x:-55.705,z,yaw:-Math.PI/2,basket:[-60.35,3.05,z],name:'科学馆前坪 · '+(i?'北':'南')+'篮架',label:'练习投篮',action:'hoops',icon:'ball',r:2.036,aux:!!i})),
    {x:-93.72,z:-127.28,yaw:-Math.PI/2,name:'敏园',label:'看敏园',action:'minyuan',icon:'camera',r:1.96},
    {x:-36.81,z:-29.127,yaw:0,name:'觉园',label:'看觉园',action:'jueyuan',icon:'camera',r:1.96}
  ];
  const cards=album.map(q=>({...q,...space.freeNear(q.x,q.z,.475,0,5)}));
  return {doorSpots,objectives,extras,cards};
}

export const lapStart=point(-29,-188);
const lap=[];
for(let z of [-207,-226])lap.push(point(-29,z));
for(let i=1;i<=8;i++)lap.push(point(-3-26*Math.cos(i*Math.PI/8),-231-26*Math.sin(i*Math.PI/8)));
for(let z of [-214,-197,-180,-163])lap.push(point(23,z));
for(let i=1;i<=8;i++)lap.push(point(-3+26*Math.cos(i*Math.PI/8),-163+26*Math.sin(i*Math.PI/8)));
lap.push(lapStart);

const ring=[[26,82],[66,82],[94,82],[102,72],[102,33],[102,-11],[102,-54],[102,-100],[102,-142],[102,-186],[102,-224],[102,-266],[95,-280],[55,-280],[14,-280],[-29,-280],[-69,-280],[-108,-280],[-143,-280],[-153,-268],[-153,-220],[-153,-170],[-153,-116],[-153,-64],[-153,-15],[-153,5],[-142,10],[-111,10],[-102,18],[-102,43],[-102,71],[-91,82],[-47,82],[-3,82]].map(([x,z])=>point(x,z));

export function raceAt(spot,mode){
  const city=spot.action==='city';
  let index=0,elapsed=-2.88,last=3;
  const points=city?ring:lap;
  const checkpoints=points.map((p,i)=>({...p,name:i===points.length-1?'终点':'检查点 '+(i+1),icon:'flag'}));
  const key=city?'car':mode==='bike'?'bike':'foot';
  const description=city?'城南环线':mode==='bike'?'单车 · 三百米':'三百米跑';
  return {key,description,city,mode,points:checkpoints,start:spot,
    get time(){return elapsed},get target(){return checkpoints[index]},get index(){return index},
    tick(p,dt,fx){
      elapsed+=dt;
      if(elapsed<0){
        const count=Math.ceil(-elapsed);
        if(last!==count)fx('count');last=count;
        return;
      }
      if(last>0){fx('start');last=0}
      if(dist(p,checkpoints[index])<(city?7.72:5.62)){
        if(++index===checkpoints.length)return true;
        fx('mark');
      }
    }
  }
}

export function venue(p,room){
  if(room)return room.name;
  const {x,z}=p;
  if(z>71)return '西湖路';
  if(z>16&&Math.abs(x)<6.85)return '登仁桥巷';
  if(z>5&&z<16.5)return '学院街';
  if(z>-5.8&&Math.abs(x)<12.5)return '长郡中学';
  if(x>=94)return '黄兴南路';
  if(x< -141||z< -269)return '城南街区';
  if(z< -76.25&&((x>=-107&&x<=-85.5&&z>=-92.7)||(x>=-85.5&&x<=-53.5&&z>=-114.5)))return '羽毛球场';
  if(z<=-114.5&&z>=-122.1&&x>=-85.5&&x<=-53.5)return '室外乒乓球台';
  if(z>-1||x>45||(x>36&&z< -61)||x< -64&&z> -96)return x<0?'西文庙坪':'南门口';
  if(z< -150&&z> -174&&x< -56)return x< -76?'澄池':'老校门';
  if(z<-127&&x>-39)return '田径场';
  if(z< -200&&x< -44)return '图强体育馆';
  if(z< -173&&x< -48)return '科学馆';
  if(x< -88&&x>-129&&z< -117&&z> -138)return '敏园';
  if(z< -128&&x< -78)return '弘毅楼';
  if(z< -97&&x< -80)return '沉勇楼';
  if(z< -115)return x< -40?'办公楼前坪':'运动场';
  if(x< -8&&x> -43&&z< -78)return '篮球场';
  if(x>3&&z< -63)return '食堂';
  if(x>5&&z> -61)return '学生公寓';
  if(x< -19.4&&x> -34&&z> -25.6&&z< -14.5)return '一教 · 门厅';
  if(x< -21&&z> -45&&z< -26)return '觉园';
  if(x< -9&&x> -14.25&&z< -14&&z> -44.71)return '院士路 · 雨廊';
  if(x< -9&&z> -61)return z< -40?'笃实楼':z> -14?'校史馆':'抱朴楼';
  if(x< -9)return '郡园';
  return '院士路';
}

export const fmtTime=seconds=>{
  const t=Math.floor(Math.max(0,seconds)*100+1e-7);
  return String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0');
};
export const clockText=v=>[Math.floor(v/60)%24,Math.floor(v%60)].map(t=>String(t).padStart(2,'0')).join(':');
export const clockWeather=m=>clamp((m-990)/108,0,1)+clamp((m-1098)/42,0,1);
