import {buildAvenue} from './avenue.js';
import {buildEast} from './eastbuild.js';
import {buildGate} from './gate.js';
import {teachingExteriors} from './teachingExteriors.js';
import {buildAnnexes} from './annex.js';
import {scienceWing,featureBuildings} from './architecture.js';
import {officeElevation,gymElevation} from './gymElevation.js';

const PI=Math.PI,half=PI/2;
const iron='#374b53';
export const blocks=[
  [-41,-20,38,12,'一教'],[-36,-52,46,12,'二教'],[-55,-36,8,20,''],
  [25,-17,36,32,'学生公寓'],[26,-49,34,15,'公寓'],[16,-85,22,41,'食堂 · 图书馆'],
  [-112,-111,50,12,'三教'],[-106,-144,61,12,'四教'],[-133,-127,7,22,''],
  [-64,-140,22,17,'办公楼'],[-102,-184,56,22,'科学馆'],[-77,-228,44,44,'体育馆'],[-16.16,-10.21,12.21,7.254,'校史馆']
];

function plantBox(k,x,z,w,d,h=.35) {
  const {box,ball,rect,rand}=k;
  box(x,h/2,z,w,h,d,'#989887');
  box(x,h,z,w+.07,.072,d+.07,'#d8ceba');
  box(x,h+.045,z,w-.11,.06,d-.11,'#795b3e');
  if(h>.24)rect(x,z,w,d,h+.39);
  k.shrub(x,z,w-.24,d-.24,.7,h+.08,z< -50?2:1);
}
export function* buildCampus(k) {
  const {rect,circle,tree,box,sign,patch,ball,beam,cyl,local,rand}=k;
  buildGate(k);
  buildAvenue(k);
  yield [18,'连起教学楼、走廊和教室'];
  teachingExteriors(k,blocks);
  yield [43,'点亮办公楼和学生公寓'];
  buildAnnexes(k);
  buildEast(k,blocks);
  officeElevation(k);
  scienceWing(k);gymElevation(k);featureBuildings(k);

  for(let i=0;i<4;i++) {
    const z=-19.98-i*12.99;
    if(i!==0)plantBox(k,-10.44,z,1.295,4.454);
  }
  for(const [x,z,w,d] of [[-31,-10.8,9,1.64],[-51,-10.8,7.2,1.64],[-36.4,-67.9,11.03,1.65],[-72,-131,6,1.29],[-80,-200,9,1.24],[-11,-125,9,1.38]]){
    plantBox(k,x,z,w,d,.32);
  }
  for(const [x,z] of [[-35,-10],[-53,-9],[-15,-28],[-9.493,-43.413],[-12.52,-64.1],[-34,-72],[-43,-71],[-52,-72],[-61,-72],[-96.5,-70],[-110,-84.9],[-52,-87],[-52,-100],[-52,-112],[-82,-123.32],[-62.28,-171.28],[-115,-202],[-123,-201],[-126,-236],[-106,-217],[-17,-129],[-23,-129],[11.67,-126],[23,-125],[-54,-151]]){
    tree(x,z,8+rand()*3,Math.floor(rand()*3));
  }
  for(const [x,z,a] of [[-14.556,-31.41,-half],[-32.75,-66.11,0],[-40,-68,0],[-59,-130,0],[-84,-131,0],[-56.19,-173.6,half],[-75,-201,0],[17,-126,0]]){
    local(x,0,z,a,()=>{
      box(0,.48,0,2.12,.128,.59,'#98593a');
      for(let n=0;n<3;n++)box(0,.688+n*.156,-.268,2.12,.12,.088,'#ae6c41');
      for(const s of [-1,1]){
        box(s*.82,.526,-.29,.099,1.05,.122,iron);
        box(s*.82,.22,.157,.102,.46,.128,iron);
      }
      rect(0,0,2.12,.61,1.072);
    });
  }
  for(const [x,z,a,label] of [[-7.62,-16.73,0,'← 一教     院士路 ↑'],[-7,-62,0,'← 二教     食堂 →'],[-5.7,-109,0,'← 澄池     田径场 ↑'],[-39,-123,half,'← 三教     体育馆 ↑'],[-52.1,-166.47,half,'老校门  ·  澄池'],[-50.2,-194.9,half,'科学馆   /   体育馆']]){
    local(x,0,z,a,()=>{
      cyl(0,1.28,0,.055,.061,2.56,iron);
      box(0,2.26,0,2.49,.58,.123,'#faf3d8');
      sign(0,2.26,.067,2.44,.538,label,{bg:'#075652',fg:'#fbefc9',border:'#dedcc3',pad:.116});
      circle(0,0,.09,2.51);
    });
  }
}
