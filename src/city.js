import {randomStream} from './kit.js';

const half=Math.PI/2;
const palettes=[
  ['#ccae93','#d9bd9f','#6e798b','#4a5869'],
  ['#bcb9aa','#e5dec9','#486d7f','#33475a'],
  ['#91a6aa','#dce4df','#4d6476','#324457'],
  ['#c99670','#eab990','#5a6464','#414b51'],
  ['#d8d4c3','#ede4d3','#4f95aa','#405971']
];
const roofs=['#857970','#a35f53','#998270','#84847e'];
const names=['城南  书局','拾光放映','星沙百货','坡子街茶馆','南门口生鲜','湘江照相馆','潇湘影城','街角米粉','朱记小馆','星城咖啡','老长沙口味虾','山水商厦','橘子汽水','潭州车行'];
export const streets=[
  [0,11,188,11],[-125,11,62,11],[102,-99,11,368],[-102,47.5,11,75],
  [0,82,194,11],[-154,-134,11,300],[-26,-280,251,11],
  [-107,-42,80,8],[-102,-34.7,8,81.4],[67,-85,8,183],
];

function facade(j) {
  const p=palettes[j];
  const random=randomStream(j+694);
  return (c,w,h)=>{
    c.fillStyle=p[0];c.fillRect(0,0,w,h);
    const city=j===2||j===4;
    const cols=city?10:5,rows=city?9:6;
    const ww=w/cols,hh=h/rows;
    for(let a=0;a<rows;a++){
      const y=a*hh;
      c.fillStyle='rgba(54,41,39,.27)';c.fillRect(0,y,w,hh*.068);
      c.fillStyle=p[1];c.fillRect(0,y,w,hh*.027);
      for(let n=0;n<cols;n++){
        const x=n*ww,fill=random();
        c.fillStyle=p[2];c.fillRect(x+.075*ww,y+.138*hh,.85*ww,.65*hh);
        c.fillStyle=fill>.948?'#f8cc82':p[3];c.fillRect(x+.107*ww,y+.173*hh,.789*ww,.575*hh);
        c.fillStyle=fill>.835?'rgba(227,201,165,.40)':'rgba(169,200,216,.23)';
        c.beginPath();c.moveTo(x+ww*.11,y+hh*.25);c.lineTo(x+ww*.89,y+hh*.22);c.lineTo(x+ww*.108,y+hh*.58);c.fill();
        c.fillStyle=p[1];c.fillRect(x+.5*ww,y+.115*hh,ww*.027,hh*.68);
        c.fillRect(x+.085*ww,y+.271*hh,ww*.835,.024*hh);
        c.fillRect(x+.038*ww,y+.79*hh,.93*ww,.044*hh);
        if(!city&&random()<.31){
          c.fillStyle='#a09a88';c.fillRect(x+ww*.557,y+hh*.618,ww*.45,hh*.298);
          c.fillStyle='#c9c9b8';c.fillRect(x+ww*.58,y+hh*.62,ww*.39,hh*.24);
          c.fillStyle='#6c7a7b';c.beginPath();c.arc(x+ww*.726,y+hh*.741,.09*hh,0,7);c.fill();
        }
      }
    }
  };
}
export const cityBlocks=[];
export const cityDoors=[];

// The 2026 oblique view shows an irregular pale lot on the *street* side of
// the new west hoarding. The remaining shop entrances and alley stay clear.
export function westLots(k) {
  const {sign,box,tree,shrub}=k;
  function surface(seed){
    return (c,w,h)=>{
      const rnd=randomStream(seed);
      c.fillStyle='#b7a28a';c.fillRect(0,0,w,h);
      for(let j=0;j<190;j++){
        const x=w*rnd(),y=h*rnd(),r=9+rnd()*98;
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,['#ece4cda0','#80735580','#adb178aa','#c1ac95ac','#8a8373af'][j%5]);
        g.addColorStop(1,'#cab9a600');
        c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
      }
      c.lineWidth=4.6;c.strokeStyle='#76675861';
      for(const off of [-16,16]){
        c.beginPath();c.moveTo(-4,h*.72+off);
        c.bezierCurveTo(w*.44,h*.39+off,w*.54,h*.73+off,w+5,h*.23+off);c.stroke();
      }
      const cols=['#c8bea48f','#f2e8cdba','#76604d78','#f1e8deae','#6c715756'];
      for(let j=0;j<24000;j++){
        const x=w*rnd(),y=h*rnd(),r=rnd()**4*6+.7;
        c.fillStyle=cols[j%5];
        c.fillRect(x,y,r,.66*r);
      }
    };
  }
  const rand=randomStream(391);
  for(const [x,z,w,d] of [[-119.9,-85.81,24.75,19.06],[-81.11,-61.12,33.17,29.24]]){
    sign(x,.011,z,w,d,surface(Math.round(-x)),{rx:-half,res:864});
    for(let i=0;i<98;i++){
      const px=x+(rand()-.5)*(w-1),pz=z+(rand()-.5)*(d-1);
      box(px,.026,pz,.04+rand()*.28,.024+rand()*.053,.034+rand()*.161,
        ['#b0a594','#c2b09d','#96877c','#d6c6ad','#c19675'][i%5],rand()*6.28);
    }
    for(let i=0;i<9;i++){
      const sw=.48+rand()*1.27,sd=.46+rand()*.94;
      const px=x+(rand()-.5)*(w-2),pz=z+(rand()<.5?-1:1)*(d*.5-.68-rand()*5.1);
      shrub(px,pz,sw,sd,.15+rand()*.26,.039,i%2);
    }
  }
  tree(-115.65,-88.6,8.38,2);
  tree(-86.44,-72.21,7.11,2);
  tree(-69.86,-57.16,10.28,1);
}

export function buildCity(k) {
  cityBlocks.length=0;
  cityDoors.length=0;
  const {ground,rect,box,local,patch,plane,cyl,asphalt,sign,tree,rand}=k;
  const paints=palettes.map((_,i)=>facade(i));
  ground('stone',-30,-97,468,482,-.005);
  const surface=(x,z,w,d,h=.012)=>asphalt(x,z,w,d,h);
  // Ring road, small alleys and the outer rows of blocks are a fictional
  // compression of the district around the surveyed school envelope.
  surface(-122.9,10,57.8,5,.013);
  surface(101.5,-98.7,15,371,.0137);
  surface(-102,49.75,11,76.5,.012);
  surface(-1.25,82,190.5,11,.016);
  surface(-153,-134,12,302,.017);
  surface(-25.5,-280,259,11,.019);
  surface(-107.5,-42,79,8);surface(-102,-34.7,8,81.4,.015);
  surface(67,-88,8,188,.017);
  for(let j=0;j<=40;j++){
    const z=79-8.7*j;
    patch(102,z,.15,4.68,'#ffdd7a',.026);
    if(z<-10)patch(-153,z,.13,4.86,'#fee59a',.026);
    if(z>22)patch(-102,z,.13,4.66,'#fee49a',.026);
    if(z<-2&&z>-179)patch(67,z,.12,4.88,'#eee2b8',.026);
  }
  for(let i=-146;i<96;i+=8) {
    patch(i,-280,4.6,.152,'#eeddae',.025);
    if(i>-95)patch(i,82,4.6,.152,'#fff1cc',.026);
  }
  for(let s of [-1,1]){
    patch(102+s*5.52,-132,.11,267,'#e7dabc',.022);
    patch(-153+s*5.37,-134,.12,266,'#e7dabc',.024);
    patch(s*3.66+67,-84,.11,169,'#eee9d7',.024);
    patch(0,82+s*5.1,172,.13,'#efede4',.025);
    patch(-26,-280+s*4.94,223,.12,'#efede4',.025);
  }
  function block(x,z,w,d,id=1,h=18,retail=0) {
    if(w<2||d<2)return;
    if(z===-305 && Math.abs(x)<50) h=9.5+Math.abs(x)*.11;
    const p=palettes[id];
    box(x,h/2,z,w,h,d,p[0]);rect(x,z,w,d,h);
    cityBlocks.push([x,z,w,d]);
    const index=cityBlocks.length-1;
    const entrance=retail?retail-1:(x<-100?1:x>20?1:0);
    for(let j=0;j<4;j++){
      const a=j*half,L=j%2?d:w,D=j%2?w:d;
      local(x+Math.sin(a)*D/2,0,z+Math.cos(a)*D/2,a,()=>{
        const bay=Math.max(1,Math.round(L/(id===2?25:18)));
        const bw=L/bay;
        const base=(retail||entrance===j)?4.1:.73;
        for(let i=0;i<bay;i++){
          const u=(i-(bay-1)/2)*bw;
          const bands=Math.max(1,Math.round((h-base)/21));
          for(let r=0;r<bands;r++)
            sign(u,base+(h-base)/bands*(r+.5),.052,bw-.26,(h-base)/bands-.06,paints[id],{res:id===2?512:384});
          if(retail){
            box(u,1.56,.105,bw-.47,3.07,.19,'#405969');
            for(let v=0;v<6;v++)box(u+(v-2.5)*(bw-.4)/6,1.55,.263,.102,3.1,.095,'#78898c');
            const n=Math.floor(rand()*names.length);
            box(u,3.45,.31,bw-.085,1.24,.65,['#ad4232','#39586d','#1b6a63','#d88040'][n%4]);
            if(j===entrance) {
              sign(u,3.45,.652,Math.min(8,bw-.49),1.03,names[n],{bg:null,fg:'#ffedd4',tracking:.157,res:320});
              door(u,n,names[n]);
            }
            box(u,2.77,.498,bw-.076,.117,1.12,p[1]);
          }else if(j===entrance&&i===Math.floor(bay/2)){
            door(u,14,'街坊公寓');
            sign(u,3.22,.51,2.78,.58,'街坊公寓  '+(index+1)+' 栋',{bg:'#31596c',fg:'#fff2d8',res:256});
          }
        }
        function door(u,variant,name){
          const p=k.getMatrix();
          const ux=Math.sin(a),uz=Math.cos(a);
          cityDoors.push({x:p.elements[12]+u*uz+ux*2,z:p.elements[14]-u*ux+uz*2,
            yaw:-a,name,variant,index,ux,uz});
          box(u,1.36,.287,2.72,2.72,.209,'#364853');
          for(const t of [-1,1]){
            box(u+t*.648,1.337,.404,1.215,2.582,.059,'#547180');
            box(u+t*.648,1.626,.449,1.185,.067,.054,'#c4c9af');
            box(u+t*.145,1.21,.477,.048,.46,.104,'#ebb963');
          }
          box(u,.076,.617,2.83,.151,.703,'#aaa99b');
        }
      });
    }
    box(x,h+.18,z,w+.44,.41,d+.48,p[1]);
    box(x,h+.431,z,w-.51,.19,d-.54,roofs[id%4]);
    if(rand()<.89)box(x-w*.196,h+1.41,z-d*.2,w*.36,2.07,d*.3,p[0]);
    if(rand()<.4)cyl(x+w*.24,h+2.08,z,1.6,1.65,3.17,'#92928f',10);
  }
  function line(x1,z1,x2,z2,depth,count,commercial=0,tall=0,ceiling=Infinity){
    const dx=(x2-x1)/count,dz=(z2-z1)/count;
    for(let i=0;i<count;i++){
      let id=Math.floor(rand()*5);
      const w=dx?Math.abs(dx)-.35:depth,d=dz?Math.abs(dz)-.35:depth;
      const h=12+Math.floor(rand()*5)*3.16+tall*(10+Math.floor(rand()*5)*4);
      block(x1+dx*(i+.5),z1+dz*(i+.5),w,d,id,Math.min(h,ceiling),commercial);
    }
  }
  // Keep every bay of the two outer rows on the walkable side of the
  // northern and eastern limits, including buildings with two entrances.
  line(-174,-296,-174,43,22,12,2);
  line(-157,34,-138.8,34,26,2,3);
  line(-127,23,-127,86,22,3,2);
  line(-163,-305,118.5,-305,28,10,1,1);
  line(127,-285,127,102,24,15,4);
  line(-143,104,115,104,23,11,3);
  line(-134,-37,-134,1,21,2,2);
  line(-81,-35,-81,2,22,2,4);
  // The adjacent shops open east onto the lane instead of into each other.
  line(-120,-75.8,-120,-50,18,2,2,0,11.7);
  // Reserve the former plots for the sports courts. Preserve subsequent
  // scenery seeds (per plot: three dimensions, four sign choices, two roofs).
  for(let i=0;i<2*(3+4+2);i++)rand();
  block(-137.8,-69,11,39,0,17);
  line(84,-269,84,1,18,10,2,1);
  line(55,-158,55,1,10,6,2);
  line(54,-269,54,-160,31,4,0,1);
  line(41,-155,41,-62,9,4,0);
  line(-126,-269,-126,-210,26,3,0);
  line(-86,-264,-50,-264,12,2);
  // Walls form a ring of solids with an opening the width of the courtyard.
  function wall(x,z,w,d,h=2.39,solid=false){
    box(x,h/2,z,w,h,d,solid?'#b9b9b2':'#c5cac1');rect(x,z,w,d,h);
    box(x,h+.06,z,w+.18,.128,d+.18,'#7a868a');
    box(x,.28,z,w+.135,.56,d+.135,'#818e90');
    const n=Math.floor(Math.max(w,d)/4);
    for(let i=0;i<n;i++) {
      const a=(i+.5)/n-.5;
      box(x+(w>d?a*w:0),h/2,z+(w>d?0:a*d),.47,h+.216,.47,'#aaa9a2');
    }
  }
  wall(-38,0,51.6,.36);wall(-64.02,-38.06,.38,76.12);
  // The new L-shaped west courts meet this older masonry at both ends.
  wall(-124.18,-95.63,33.64,.39);
  wall(-141,-182.2,.37,173.5);wall(-52.42,-268.87,177.6,.39,6,true);
  wall(36.22,-164.91,.51,207.7,5.6,true);wall(40.3,-61,8.65,.42);
  wall(44.38,-30.4,.47,61);wall(28.42,0,31.93,.37,2.7);
  for(const x of [-16,-26,-35.5,-49,-57,14,30,41.65])tree(x,1.87,7+rand()*2.75,Math.floor(rand()*3));
  // Near-field infill on the north side of the stadium, away from the circuit.
  for(let i=0;i<6;i++)if(i!==0&&i!==2)tree(-38.72,-222-8*i,8+rand()*2);
  for(let i=0;i<4;i++)tree(-97-i*8.41,-100,7+rand()*2);
  for(let i=0;i<18;i++) {
    const z=-6-i*14.78;
    tree(-145.5,z,7.2+rand()*3.22,i%4===2?3:1);
    tree(96,z,8.5+rand()*3.21,i%3);
    if(i%2===0)tree(73.61,z,7+i%4);
  }
  for(let j=0;j<=13;j++) {
    const x=-145+j*17;
    if(x>-102)tree(x,90.42,8+rand()*2.56,j%3);
    if(x<-25||x>23)tree(x,-272,7+rand()*2.75,j%3);
  }
  for(const [x,z,a,label] of [[-97.24,4.09,0,'文庙坪'],[93.05,3.35,0,'黄兴南路'],[-97,74.88,Math.PI,'学院街'],[69.2,4.34,0,'南门口'],[-138.56,-273.4,0,'人民西路']]){
    local(x,0,z,a,()=>{
      cyl(0,1.74,0,.045,.066,3.45,'#505866');
      box(0,3.206,0,3.59,.82,.091,'#3e5062');
      sign(0,3.19,.06,3.5,.76,label,{bg:'#1b6695',fg:'#faf6de',border:'#faf4eb',tracking:.36});
    })
  }
  for(const [x,z] of [[-114,4.42],[56,4.52],[-109,18.12],[95,32],[95,69],[-110,38],[-110,67]]){
    k.circle(x,z,.103,6.45);
    cyl(x,3.24,z,.052,.1,6.48,'#495b68',9);
    box(x,6.54,z+.47,.158,.15,1.28,'#384b60');
    box(x,6.46,z+1.03,.413,.136,.75,'#f6d799');
  }
  westLots(k);
}
