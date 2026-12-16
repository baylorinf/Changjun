import * as T from 'three';
import { randomStream } from './kit.js';
import { createCar } from './vehicles.js';

const P=Math.PI;
const brush='"STXingkai","华文行楷","STKaiti","KaiTi","Microsoft YaHei",serif';
const ink='#272d55';

// Seal, step motif and 1904, drawn in the same coordinates for the gate and the school tower.
export function insignia(c,w){
  c.save();
  c.scale(w/454,w/454);
  c.translate(227,227);
  function disc(radius,fill){
    c.beginPath();c.arc(0,0,radius,0,P*2);c.fillStyle=fill;c.fill();
  }
  function arcType(text,r,from,to,direction=1){
    for(let i=0;i<text.length;i++) {
      const a=from+(to-from)*i/(text.length-1);
      c.save();c.rotate(a);c.fillText(text[i],0,direction*r);c.restore();
    }
  }
  disc(226,'#f5f2e9');disc(222,ink);disc(217,'#fffdf7');
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='900 46px "Arial Black", "Arial", sans-serif';
  arcType('CHANGJUN HIGH SCHOOL',184,-1.819,1.822,-1);
  c.font='700 51px '+brush;
  arcType('樸實沉毅',186,.794,-.787);
  disc(153,ink);
  c.save();
  c.beginPath();c.arc(0,0,151,0,P*2);c.clip();
  c.fillStyle='#ed8b3c';
  c.fillRect(-153,-153,159,103);
  c.fillRect(0,-153,153,72);
  c.fillRect(-153,-64,48,166);
  c.fillRect(-112,-50,54,56);
  // Hand-cut strokes, open at the ends, with the long and short parts of the seal interlocked.
  const rand=randomStream(863);
  c.strokeStyle='#fffef9';c.lineCap='square';c.lineJoin='round';
  function seal(width,...coords){
    c.lineWidth=width;
    c.beginPath();
    let [a,b]=coords;c.moveTo(a,b);
    for(let i=2;i<coords.length;i+=2){
      const x=coords[i],y=coords[i+1],n=Math.ceil(Math.hypot(x-a,y-b)/3.25);
      for(let j=1;j<=n;j++) c.lineTo(a+(x-a)*j/n+rand()*1.9-.95,b+(y-b)*j/n+rand()*1.7-.85);
      a=x;b=y;
    }
    c.stroke();
  }
  seal(7,-115,-47,-61,-47,-62,11,-122,10);
  seal(8,-105,-44,-105,-6,-115,106);
  seal(6,-124,-21,-50,-19);
  seal(7,-96,40,-96,113,-64,116,-64,29);
  seal(6,-95,43,-65,44);
  seal(7,-30,44,-46,27,-46,-48,-5,-48,-18,-24,-42,4,-32,9,-8,33,-8,43,-34,67,-34,86,-12,157);
  seal(9,2,33,8,-118);
  seal(6,1,-118,90,-120);
  seal(6,7,-101,113,-102);
  seal(7,7,-79,126,-83);
  seal(7,7,-57,131,-61);
  seal(8,-1,38,42,39,42,-35,104,-35,106,86);
  c.fillStyle='#fffef9';c.font='900 31px "Arial Black", Arial, sans-serif';
  c.fillText('1904',46,110);
  c.restore();
  c.restore();
}

// Brush silhouettes for the four raised gilt characters. Units are local to each glyph.
const nameArt=[
  // 長
  'M44 16 Q57 3 64 6 Q70 8 69 14 Q65 21 49 20 L42 21 Z '+
  'M35 21 Q43 20 48 28 L46 37 Q60 30 64 33 Q69 37 59 42 L46 48 L45 52 Q61 46 65 46 Q72 52 59 57 L46 63 L46 66 Q63 60 72 57 Q80 56 79 64 Q75 68 60 71 L39 78 Q28 82 23 85 Q16 85 13 79 Q11 75 19 74 L34 70 Q35 39 32 27 Q32 23 35 21 Z '+
  'M34 76 L49 74 Q41 91 42 96 Q46 98 58 84 L65 87 Q51 108 40 111 Q31 109 32 103 Q36 93 34 76 Z '+
  'M50 75 Q57 74 61 78 Q73 69 76 74 Q79 79 68 82 Q87 87 87 97 Q82 103 72 94 Q63 86 51 81 Z',
  // 郡
  'M17 27 Q23 27 41 15 Q49 9 56 15 Q56 19 52 22 L43 28 L49 32 Q47 38 42 40 L45 44 Q40 48 30 50 L42 51 Q43 54 40 56 L28 62 Q15 80 2 90 Q1 85 19 63 L12 63 Q11 57 20 55 L24 53 Q26 46 18 51 L10 54 Q9 47 27 41 L30 33 Q21 36 17 27 Z '+
  'M26 66 L40 60 Q52 54 53 65 Q50 72 49 78 L43 82 Q39 80 33 83 Q27 83 26 72 Z M34 70 L35 76 L41 73 L44 66 Z '+
  'M60 31 Q66 27 76 21 Q88 15 89 25 L75 44 Q96 51 94 62 Q93 72 83 70 Q76 69 72 65 Q87 65 84 58 Q82 53 69 46 L76 30 L64 41 Q62 55 64 81 Q64 105 56 115 Q54 116 55 107 Q54 95 54 62 Q51 39 60 31 Z',
  // 中
  'M37 17 Q34 5 46 8 Q55 10 54 18 L52 33 Q70 29 80 30 Q96 36 82 46 Q71 52 66 58 L68 61 Q69 68 51 68 Q50 108 44 113 Q37 106 38 72 Q24 74 22 68 Q12 75 10 59 Q6 43 10 37 Q13 31 19 39 L39 35 Z '+
  'M23 50 Q23 54 26 63 L38 60 L38 45 Z M52 43 L51 57 L58 54 L70 40 Z',
  // 學
  'M15 40 Q12 29 20 25 Q24 24 22 33 L20 39 Q26 38 28 33 L34 37 Q47 30 53 26 L68 11 Q70 6 80 10 Q85 14 72 23 L53 36 Q80 27 85 31 Q89 37 78 43 L66 54 Q75 40 70 42 L46 52 Q32 57 26 63 L13 71 Q8 71 9 63 Q14 54 29 46 L22 44 Q10 51 15 40 Z '+
  'M28 20 Q31 16 37 21 L41 27 L34 30 Z M45 28 Q41 23 47 21 L51 26 Z '+
  'M34 64 Q56 51 59 55 Q66 58 51 70 Q64 67 72 66 Q78 66 76 73 Q73 77 55 79 Q61 95 52 108 Q45 117 32 111 L22 104 Q40 107 44 99 Q47 92 43 83 L24 87 Q17 88 16 82 L22 78 L40 73 L44 64 Q31 73 31 68 Z'
];
const glyphs=nameArt.map(shape=>function(c,w,h) {
  c.save();
  c.scale(w/100,h/120);
  const path=new Path2D(shape);
  c.shadowColor='#211914';c.shadowBlur=2;c.shadowOffsetY=3;
  c.fillStyle='#442e1f';c.translate(1.7,4.1);c.fill(path,'evenodd');
  c.shadowColor='transparent';
  for(let j=0;j<5;j++) {
    c.translate(-.34,-.82);c.fillStyle=j<2?'#71471c':'#bc822d';c.fill(path,'evenodd');
  }
  const g=c.createLinearGradient(30,0,70,120);
  g.addColorStop(0,'#ffefb9');g.addColorStop(.27,'#ffdf80');g.addColorStop(.45,'#fff8ce');
  g.addColorStop(.68,'#f0bf5f');g.addColorStop(.83,'#ffd775');g.addColorStop(1,'#ffea9e');
  c.fillStyle=g;c.fill(path,'evenodd');
  c.lineJoin='round';c.lineWidth=.47;c.strokeStyle='#ffeab4';c.stroke(path);
  c.globalCompositeOperation='destination-out';
  c.lineWidth=1.88;c.strokeStyle='#000000e0';c.stroke(path);
  c.restore();
});


// The face uses a fine painted atlas. A matching strip along each contour
// provides real gilded returns, including the counters inside 郡 and 中.
const glyphWidths=[.79,.866,.766,.895];
function raisedEdges(k,cy) {
  const xyz=[],rgb=[],indices=[];
  const dark=new T.Color('#88531e'),bright=new T.Color('#e7b952');
  nameArt.forEach((shape,index)=>{
    const tokens=shape.match(/[MLQZ]|[0-9]+/g);
    let at=0;
    const n=()=>Number(tokens[at++]);
    const x=()=>(index-1.5)*1.768+(n()*.01-.5)*glyphWidths[index];
    const y=()=>cy+(.5-n()/120)*1.023;
    let path;
    while(at<tokens.length){
      const token=tokens[at++];
      if(token==='M'){
        path=new T.Path();path.moveTo(x(),y());
      }else if(token==='L')path.lineTo(x(),y());
      else if(token==='Q')path.quadraticCurveTo(x(),y(),x(),y());
      else if(token==='Z'){
        path.closePath();
        const points=path.getPoints(6);
        for(let i=1;i<points.length;i++) {
          const a=points[i-1],b=points[i];
          if(a.distanceToSquared(b)<1e-9)continue;
          const p=xyz.length/3;
          xyz.push(a.x,a.y,1.106,b.x,b.y,1.106,b.x,b.y,1.157,a.x,a.y,1.157);
          for(const col of [dark,dark,bright,bright])rgb.push(col.r,col.g,col.b);
          indices.push(p,p+1,p+2,p,p+2,p+3);
        }
      }
    }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const metal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const edge=new T.Mesh(geo,metal);
  edge.name='校名金属侧边';edge.castShadow=true;edge.receiveShadow=true;
  k.level(0,()=>k.add(edge));
  k.anim(()=>metal.emissive.setRGB(.132,.048,.003).multiplyScalar(k.night||0));
}

function graniteBalls(k,positions){
  const rand=randomStream(276),size=160;
  const grain=new Uint8Array(4*size*size);
  for(let i=0;i<grain.length;i+=4){
    const n=Math.round(142+(rand()+rand()-1)*66+(rand()<.09?-76:0));
    grain[i]=n;grain[i+1]=n+3;grain[i+2]=n+4;grain[i+3]=255;
  }
  const map=new T.DataTexture(grain,size,size,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.colorSpace=T.SRGBColorSpace;map.repeat.set(2,1);map.needsUpdate=true;
  const stone=new T.MeshPhongMaterial({map,specular:0x777571,shininess:29});
  const balls=new T.InstancedMesh(new T.SphereGeometry(.213,20,14),stone,positions.length);
  const matrix=new T.Matrix4();
  positions.forEach(([x,z],i)=>{
    matrix.makeRotationY(2.13*i);matrix.setPosition(x,k.heightAt(x,z)+.296,z);
    balls.setMatrixAt(i,matrix);
  });
  balls.name='门前花岗岩石球';balls.castShadow=true;balls.receiveShadow=true;
  k.add(balls);
}

function dressedStone(cols,rows,seed=13,lintel=false) {
  return (c,w,h)=>{
    const rand=randomStream(seed);
    const tw=w/cols,th=h/rows;
    c.fillStyle='#343742';c.fillRect(0,0,w,h);
    for(let iy=0;iy<rows;iy++)for(let ix=0;ix<cols;ix++){
      const x=ix*tw,y=iy*th;
      const v=Math.floor(79+rand()*23);
      c.fillStyle='rgb('+v+','+(v+7)+','+(v+16)+')';
      c.fillRect(x+.26,y+.26,tw-.4,th-.42);
      c.fillStyle='#d8e1f322';
      c.fillRect(x+.32,y+.54,tw-.5,1.12);
      c.fillStyle='#22243016';c.fillRect(x+.23,y+1,.83,th-2);
      for(let j=0;j<4;j++){
        const sx=x+rand()*tw,sy=y+rand()*th,rad=rand()*th*.58;
        const fade=c.createRadialGradient(sx,sy,0,sx,sy,rad);
        fade.addColorStop(0,j%2?'#818b992d':'#34333e21');fade.addColorStop(1,'#71757a00');
        c.fillStyle=fade;c.fillRect(x,y,tw,th);
      }
    }
    // Pale vein lines and the darker water staining beneath the drip edge.
    if(lintel){
      for(let i=0;i<520;i++){
        const u=rand()*w,len=rand()*.84*h;
        const wisp=c.createLinearGradient(u,0,u,len+.01);
        wisp.addColorStop(0,rand()>.4?'#27344521':'#abbac32b');
        wisp.addColorStop(1,'#4f5b6300');
        c.fillStyle=wisp;c.fillRect(u,0,.7+rand()*4,len);
      }
      c.fillStyle='#bbc8d039';c.fillRect(0,0,w,1.5);
      c.fillStyle='#1e283a43';c.fillRect(0,h-1.2,w,1.2);
    }
    const img=c.getImageData(0,0,w,h),a=img.data;
    for(let i=0;i<a.length;i+=4){
      const n=(rand()+rand()-1)*25+(rand()<.013?31:0);
      a[i]+=n;a[i+1]+=n;a[i+2]+=n;
    }
    c.putImageData(img,0,0);
    if(!lintel){
      const shade=c.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#11152099');shade.addColorStop(.17,'#272d3604');
      shade.addColorStop(.89,'#11151d00');shade.addColorStop(1,'#13172440');
      c.fillStyle=shade;c.fillRect(0,0,w,h);
    }
  };
}
function scroll(text) {
  return (c,w,h)=>{
    const rand=randomStream(721);
    c.fillStyle='#922a1c';c.fillRect(0,0,w,h);
    for(let i=0;i<w;i++){
      c.fillStyle=i%2?'#4d070929':'#eb805332';
      c.fillRect(i,0,1,rand()*.76*h+.24*h);
    }
    c.strokeStyle='#f5a96077';c.lineWidth=w*.016;
    c.strokeRect(w*.048,w*.048,w*.904,h-w*.096);
    c.font='900 '+w*.83+'px '+brush;
    c.textBaseline='middle';c.textAlign='center';
    [...text].forEach((l,i)=>{
      const y=h*(.15+i*.238);
      c.fillStyle='#5a100e';c.fillText(l,w*.54,y+.02*w);
      c.fillStyle='#ffdf76';c.fillText(l,w*.50,y);
    });
  };
}

// The pennants and lanterns in festival and exam photographs are absent in
// the August 2026 oblique views. Only the roof sockets remain year round.
function gateCapping(k,h){
  const {box,cyl}=k;
  box(0,h-.016,.095,24.856,.067,2.021,'#3f4751');
  box(-2.77,h-.016,-3.42,19.332,.067,5.179,'#49525c');
  for(const z of [-.47,.79])box(0,h+.024,z,24.785,.025,.039,'#69808d');
  for(let i=0;i<8;i++){
    const x=(i-3.5)*1.52;
    cyl(x,h+.028,-.04,.048,.058,.051,'#737b7f',8);
    cyl(x,h+.057,-.04,.031,.031,.009,'#2f353a',8);
  }
}
const frame='#536270',dark='#2d3c45';
function swingGate(k,s,px){
  const {box,cyl,rect,sign,local}=k;
  const x=s*(px-.444),z=.265;
  box(x,.756,z,.242,1.51,.424,frame);
  box(x,1.515,z,.254,.038,.435,'#87909b');
  box(x,.752,z+.215,.207,1.45,.011,'#65717b');
  for(const y of [.194,1.304])cyl(x,y,z-.173,.061,.061,.21,'#263443',8);
  sign(x,1.274,z+.232,.12,.12,insignia,{bg:null,res:80});
  sign(x,1.129,z+.231,.178,.064,'长郡中学',{bg:null,fg:'#f5f3e8',pad:.01,res:100});
  // Both leaves are folded into the portal. The outlined diamond clusters are welded into the uprights.
  local(x,-.002,z-.145,s*P*.5,()=>{
    const l=3.63;
    for(const y of [.179,1.388])box(l*s*.5,y,0,l,.118,.122,frame);
    for(let i=0;i<=25;i++){
      const edge=i===0||i===25||i===12;
      box(s*(.035+i*(l-.07)/25),.780,0,edge?.069:.027,1.188,edge?.126:.038,edge?frame:'#798389');
    }
    const len=.174;
    for(const u of [.86,2.68]){
      for(const [dx,dy] of [[-1,0],[1,0],[0,1],[0,-1]]){
        const cx=s*(u+dx*.322),y=.784+dy*.284;
        for(const tx of [-1,1])for(const ty of [-1,1]) {
          box(cx+tx*len/2,y+ty*len/2,.029,len*Math.SQRT2,.032,.044,'#929ea3',0,0,-tx*ty*P/4);
        }
      }
    }
    for(const u of [.48,3.46]){
      box(s*u,.127,0,.146,.129,.12,dark);
      cyl(s*u,.087,0,.076,.076,.132,'#232831',10,0,P/2);
    }
  });
  rect(x,z-1.809,.254,4.04,1.52);
}
function sideGate(k,s){
  const {box,beam,cyl,rect}=k;
  const x=s*4.53,z=.221,span=1.746,n=9,h=1.322;
  for(let i=0;i<=n;i++){
    const a=x+s*span*i/n,b=a+s*span/n;
    for(const dz of [-.109,.109])box(a,h*.53,z+dz,.035,h*.89,.044,'#2a343d');
    box(a,1.322,z,.039,.058,.28,'#4b565e');
    box(a,.166,z,.045,.082,.26,dark);
    if(i<n)for(const y of [.164,.641]){
      beam(a,y,z+.139,b,y+.61,z+.139,.0187,'#495961',5);
      beam(a,y+.61,z+.154,b,y,z+.154,.0187,'#303942',5);
      cyl((a+b)/2,y+.305,z+.177,.027,.027,.036,'#a4abac',7,0,P/2);
    }
    if(i%2===0)cyl(a,.091,z,.073,.073,.188,'#282a33',10,0,P/2);
  }
  rect(x+s*span*.5,z,span+.07,.38,1.355);
}

function visitorBoards(k) {
  const {box,beam,sign,rect}=k;
  for(let i=0;i<2;i++){
    const x=-7.46+.663*i,z=1.332;
    for(const a of [-1,1]){
      const u=x+a*.30;
      beam(u,.04,z+.176,u,.971,z-.101,.019,'#a8a7a3');
      beam(u,.04,z-.265,u,.971,z-.101,.019,'#80868c');
      box(u,.048,z-.033,.039,.038,.57,'#595c61');
    }
    box(x,.569,z,.602,.825,.042,'#8c9293',0,-.29);
    const poster=(c,w,h)=>{
      c.fillStyle=i?'#ebece7':'#376c95';c.fillRect(0,0,w,h);
      c.fillStyle=i?'#245583':'#39779e';c.fillRect(0,0,w,h*.181);
      c.fillStyle='#fffce8';c.font='bold '+w*.121+'px "Microsoft YaHei"';
      c.textAlign='center';c.textBaseline='middle';c.fillText(i?'文明校园':'公 告',w*.5,h*.091);
      if(i) {
        for(let q=0;q<9;q++){
          const a=w*((q%3)*.317+.181),b=h*(.31+.246*Math.floor(q/3));
          c.lineWidth=w*.017;c.strokeStyle='#ad3028';
          c.beginPath();c.arc(a,b,w*.105,0,2*P);c.stroke();
          c.fillStyle='#374d61';c.font='bold '+w*.104+'px "Microsoft YaHei"';
          c.fillText('烟宠车噪酒火跑球食'[q],a,b);
          c.beginPath();c.moveTo(a-w*.07,b-w*.069);c.lineTo(a+w*.07,b+w*.069);c.stroke();
        }
      }else{
        c.fillStyle='#ffffff';
        c.font='bold '+w*.069+'px "Microsoft YaHei"';
        ['为营造良好的校园环境','请大家遵守校园秩序','爱护草木，文明出行','车辆入校请慢行','保持安静，感谢配合','长沙市长郡中学'].forEach((line,i)=>{
          c.fillText(line,w*(i===5?.64:.5),h*(.268+.119*i+(i===5?.039:0)));
        });
      }
    };
    sign(x,.579,z+.031,.578,.78,poster,{res:320,rx:-.29});
    rect(x,z,.63,.469,1.01);
  }
}

// Both side bays share the heavy surround. The small sliding windows sit deep
// behind the comb of piers, exposed mainly to someone walking under the roof.
function sideBays(k) {
  const {box,local,sign,rect,plane}=k;
  const trim='#51606b',post='#283840';
  const facing=dressedStone(7,11,418);
  function windowPane(c,w,h){
    const rand=randomStream(74);
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#182d42');g.addColorStop(.4,'#2c465d');g.addColorStop(1,'#425561');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#344856';c.fillRect(0,.772*h,w,h*.228);
    for(let i=0;i<5;i++){
      const x=w*(.105+i*.197);
      c.fillStyle='#4f6067';c.fillRect(x-.074*w,h*.08,w*.142,h*.56);
      c.fillStyle='#344956';c.fillRect(x-.062*w,h*.096,w*.12,h*.53);
      for(let j=0;j<3;j++){
        const y=(j*.166+.158)*h;
        for(let f=0;f<7;f++){
          const b=(.092+rand()*.051)*h;
          c.fillStyle=['#566269','#4d6b74','#516471','#47515b','#776957'][Math.floor(rand()*5)];
          c.fillRect(x+(.0151*f-.055)*w,y+h*.147-b,.0145*w,b);
        }
        c.fillStyle='#5a6d74';c.fillRect(x-.059*w,y+h*.144,w*.119,.017*h);
      }
    }
    c.fillStyle='#263c47';c.fillRect(0,.873*h,w,h*.049);
    c.fillStyle='#778b921f';c.beginPath();c.moveTo(w*.2,0);c.lineTo(w*.82,0);
    c.lineTo(w*.54,h);c.lineTo(0,h);c.closePath();c.fill();
    c.fillStyle='#f4e2b766';
    c.fillRect(.108*w,.085*h,.205*w,.021*h);
    c.fillRect(.614*w,.085*h,.219*w,.021*h);
  }
  for(const s of [-1,1])local(5.83*s,0,-2.82,-s*P/2,()=>{
    box(0,2.755,-.075,5.85,5.51,.166,trim);
    rect(0,-.075,5.85,.169,5.55);
    sign(0,2.755,.016,5.842,5.504,facing,{res:496});
    box(0,.19,.041,5.82,.32,.077,'#4a5058');
    box(0,1.901,.056,4.522,1.913,.096,post);
    sign(0,1.918,.119,4.393,1.717,windowPane,{res:452});
    for(let i=-3;i<=3;i++)box(i*.733,1.909,.129,.044,1.786,.051,trim);
    for(const y of [1.032,2.323,2.798])box(0,y,.14,4.444,.049,.051,'#77848a');
    box(0,.986,.18,4.67,.113,.347,'#92999b');
    rect(0,.18,4.67,.35,.115,.929);
    box(0,2.885,.12,4.67,.124,.22,'#343e48');
    box(0,3.222,.107,4.686,.488,.19,'#324352');
    box(0,3.47,.122,4.672,.042,.205,'#64747f');
    sign(0,3.206,.207,4.556,.388,s>0?'校园服务':'来访登记',
      {res:396,bg:'#1c3751',fg:'#eff1e8',tracking:.251});
    box(0,4.31,.042,4.482,.668,.064,'#313f48');
    for(let j=-3;j<=3;j++) {
      const u=j*.627;
      plane(u,4.31,.082,.586,.558,j%3?'#374f5f':'#2c414e');
      for(const e of [-1,1])box(u+e*.311,4.31,.081,.021,.606,.033,'#55646c');
    }
    for(const u of [-1.367,1.367]) {
      box(u,4.808,.071,.73,.063,.112,'#797f7e');
      box(u,4.786,.102,.667,.041,.105,'#d7d8c4');
    }
  });
}
function forecourt(c,w,h) {
  const rand=randomStream(9005);
  const grains=c.createImageData(w,h);
  for(let i=0;i<grains.data.length;i+=4){
    const n=143+(rand()+rand()-1)*27;
    grains.data[i]=n+2;grains.data[i+1]=n;grains.data[i+2]=n-1;grains.data[i+3]=255;
  }
  c.putImageData(grains,0,0);
  for(let i=0;i<210;i++){
    const x=rand()*w,y=rand()*h,r=.7+rand()*.19*h;
    const fade=c.createRadialGradient(x,y,0,x,y,r);
    fade.addColorStop(0,i%2?'#4a452e12':'#d5c69d0e');fade.addColorStop(1,'#78746d00');
    c.fillStyle=fade;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<27;i++) {
    const x=rand()*w,y=rand()*h;
    c.beginPath();c.moveTo(x,y);
    for(let j=1;j<=7;j++)c.lineTo(x+j*5+rand()*5,y+j*4+rand()*6);
    c.lineWidth=.5;c.strokeStyle='rgba(64,64,62,.3)';c.stroke();
  }
  // Patch repairs and wheel marks on the tarmac in the two parking bays.
  for(const [x,y] of [[.076,.528],[.183,.528],[.812,.779],[.94,.749],[.866,.841]]){
    for(let i=0;i<11;i++){
      const u=(x+rand()*.041-.021)*w,v=(y+rand()*.127-.058)*h,r=(.008+rand()*.043)*h;
      const stain=c.createRadialGradient(u,v,0,u,v,r);
      stain.addColorStop(0,'#483e341b');stain.addColorStop(1,'#27282700');
      c.fillStyle=stain;c.fillRect(u-r,v-r,2*r,2*r);
    }
  }
  // Leave a narrow tile border round the service corners of the forecourt.
  c.globalCompositeOperation='destination-out';
  for(const s of [-1,1]){
    c.save();
    if(s>0){c.translate(w,0);c.scale(-1,1)}
    c.beginPath();c.moveTo(0,0);c.lineTo(w*.204,0);
    c.bezierCurveTo(w*.183,h*.132,w*.115,h*.172,0,h*.168);
    c.closePath();c.fillStyle='#000';c.fill();c.restore();
  }
}


function kerbDetails(k,lights) {
  const {beam,box,cyl,circle,level,sign}=k;
  // The concrete utility pole is on the left in both the wide view and the
  // June 9, 2026 photograph looking past the tea shop.
  const x=-12.719,z=2.263;
  level(z,()=>{
    cyl(x,4.852,z,.116,.172,9.69,'#aeaaa4',13);
    cyl(x-21,4.978,z,.122,.183,9.956,'#adaca9',11);
    cyl(x,.194,z,.188,.195,.308,'#6c7274',11);
    for(let i=0;i<3;i++){
      const y=6.854+i*1.122;
      cyl(x,y,z,.158,.158,.091,'#53565a',10);
      box(x-21,y+.46,z,.083,.059,2.717,'#474c51',0,-.18);
      box(x,y,z,.085,.069,1.41,'#54575b');
      for(const s of [-1,1]){
        const zz=z+s*.592;
        cyl(x,y+.094,zz,.024,.025,.164,'#292e38',7);
        for(let h=0;h<3;h++)cyl(x,y+.082+h*.037,zz,.055,.059,.022,'#635b50',7);
        const endY=y+.46+s*.23,dx=-21,dz=s*.67;
        cyl(x+dx,endY+.091,zz+dz,.046,.027,.196,'#615952',6);
        for(let j=0;j<7;j++){
          const a=j/7,b=(j+1)/7;
          const wire=u=>y+.179+(endY-y)*u-3.6*u*(1-u);
          beam(x+dx*a,wire(a),zz+dz*a,x+dx*b,wire(b),zz+dz*b,.0115,'#41424a',5);
        }
      }
    }
    for(const y of [2.496,4.184,5.884,8.691])cyl(x,y,z,.158,.159,.036,'#6a6762',9);
    cyl(x,9.667,z,.135,.13,.09,'#77787e',10);
    beam(x,9.716,z,x,9.807,z,.022,'#585b5d',6);
    cyl(x,9.796,z,.094,.103,.045,'#6d726c',7);

  });
  circle(x,z,.169,9.64);
  circle(x-21,z,.184,9.92);

  // A single pale street lamp and the red turn restriction stand at the opposite edge.
  const a=12.906,b=2.082;
  level(b,()=>{
    cyl(a,4.306,b,.049,.085,8.608,'#cccfc9',12);
    cyl(a,.56,b,.089,.13,1.03,'#a6aaa6',10);
    beam(a,8.52,b,a+.268,8.797,b,.042,'#e2dfd7');
    beam(a+.268,8.797,b,a+.576,8.818,b,.047,'#dbddd6');
    box(a+.683,8.803,b,.526,.117,.241,'#6d777d',0,0,-.061);
    box(a+.682,8.744,b,.413,.042,.219,'#ebe9d2');
    const noTurn=(c,w,h)=>{
      c.scale(w/128,h/128);
      c.beginPath();c.arc(64,64,62,0,2*P);
      c.fillStyle='#ac3327';c.fill();
      c.beginPath();c.arc(64,64,51,0,2*P);c.fillStyle='#fffbef';c.fill();
      c.strokeStyle='#23262d';c.lineWidth=10;
      c.beginPath();c.moveTo(87,94);c.lineTo(87,53);c.arc(65,53,22,0,-P,true);c.lineTo(43,73);c.stroke();
      c.beginPath();c.moveTo(25,67);c.lineTo(43,94);c.lineTo(61,67);c.fillStyle='#23262d';c.fill();
      c.beginPath();c.moveTo(25,25);c.lineTo(104,104);c.lineWidth=9;c.strokeStyle='#ac3327';c.stroke();
    };
    cyl(a,2.566,b+.091,.421,.421,.049,'#899096',24,0,P/2);
    sign(a,2.566,b+.13,.852,.852,noTurn,{res:192,bg:null});
  });
  circle(a,b,.099,8.695);

  // Warm pools under the recessed lights after sunset, all in one additive draw call.
  const pos=[],uv=[],idx=[];
  function quad(x,y,z,w,d,alpha){
    const n=pos.length/3;
    for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      const xx=x+u*w*.5,zz=z+v*d*.5;
      pos.push(xx,y+k.heightAt(xx,zz),zz);
      uv.push(u,v,alpha);
    }
    idx.push(n,n+1,n+2,n,n+2,n+3);
  }
  for(const [x,y,z] of lights){
    quad(x,y-.007,z,.244,.244,1.09);
    quad(x,y-.009,z,.86,.86,.266);
    quad(x,.049,z,2.634,2.597,.066);
  }
  quad(a+.614,8.717,b,.949,.638,.944);
  quad(a,.047,b,6.21,5.173,.136);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('spill',new T.Float32BufferAttribute(uv,3));
  geo.setIndex(idx);
  const intensity={value:0};
  const glow=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{intensity},
    vertexShader:'attribute vec3 spill; varying vec3 falloff; void main(){falloff=spill;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 falloff;uniform float intensity;void main(){float a=max(0.,1.-dot(falloff.xy,falloff.xy));gl_FragColor=vec4(1.,.789,.54,a*a*intensity*falloff.z);}'
  }));
  glow.visible=false;k.add(glow);
  k.anim(()=>{intensity.value=k.night||0;glow.visible=intensity.value>.035});
}

function hatch(k){
  const {patch}=k;
  const x=.036,z=3.508,w=12.444,d=4.825,col='#e0ac42',y=.039;
  for(const s of [-1,1]) {
    patch(x+s*w*.5,z,.107,d+.094,col,y);
    patch(x,z+s*d*.5,w,.102,col,y);
    // The lines continue under the granite balls to the folding side bays.
    for(let b=-7.86;b<(w+d)/2;b+=1.31){
      const lo=Math.max(-w*.5,b-d*.5),hi=Math.min(w*.5,b+d*.5);
      if(hi-lo<.06)continue;
      const u=.5*(lo+hi);
      patch(x+u,z+s*(u-b),(hi-lo)*Math.SQRT2,.095,'#e3af48',y,-s*P/4);
    }
  }
}

// At the T-junction, the crossing on Dengrenqiao Alley is set back from
// the yellow box. The smaller return runs across the narrower east lane.
function crossings(k){
  const {patch,box}=k,rand=randomStream(2146);
  function faded(x,z,w,d,y){
    patch(x,z,w,d,'#e6e4d9',y);
    for(let j=0;j<26;j++){
      const sx=.015+rand()*.063,sz=.023+rand()*.127;
      const u=(rand()-.5)*(w-sx),v=(rand()-.5)*(d-sz);
      patch(x+u,z+v,sx,sz,rand()>.57?'#b9b9af':'#c9c8c0',y+.003,rand()*.36);
    }
  }
  for(let i=-5;i<=5;i++){
    const x=.022+i*.739,z=13.51+.018*i;
    faded(x,z,.384,3.447,.033);
  }
  for(let i=-2;i<=2;i++)faded(6.61,13.946+i*.802,2.379,.346,.035);
  // Low-profile yellow ribs at the head of the slope, with gaps at the
  // drainage grates. No upright barrier through the rider's path.
  for(let j=-7;j<=7;j++){
    const x=j*.496,z=18.061,core=j%2?'#f2b941':'#32373c';
    box(x,.024,z,.491,.025,.187,core);
    for(const s of [-1,1]){
      box(x,.026,z+s*.145,.49,.018,.12,core,0,s*.155);
      box(x,.043,z+s*.072,.423,.008,.015,j%2?'#d99a2d':'#242a32');
    }
    for(const t of [-1,1])patch(x+t*.17,z,.036,.036,'#999692',.046);
  }
  for(let s of [-1,1]){
    patch(s*3.727,18.061,.164,.325,'#e5ac44',.029);
    patch(s*3.887,18.061,.112,.255,'#363940',.029);
  }
}
function roadside(k){
  const {box,cyl,circle,rect,beam,local,patch}=k;
  const oxide='#c94030',enamel='#f1efe0',iron='#3a434e',alum='#9ba7ad';
  function marker(x,z,short=false){
    const h=short?.557:.782;
    cyl(x,.037,z,.138,.147,.052,iron,10);
    cyl(x,.094,z,.075,.103,.082,oxide,10);
    cyl(x,h*.5+.053,z,.052,.068,h-.099,oxide,10);
    for(const m of [.433,.753])cyl(x,m*h,z,.07-m*.015,.073-m*.015,.112,enamel,10);
    cyl(x,h,z,.049,.056,.055,oxide,10);
    cyl(x,h+.031,z,.044,.05,.013,'#96352e',10);
    for(let i=0;i<3;i++){
      const u=x+.111*Math.cos(i*P*2/3),v=z+.111*Math.sin(i*P*2/3);
      cyl(u,.066,v,.012,.012,.011,alum,5);
    }
    circle(x,z,.096,h+.026);
  }
  function cone(x,z){
    box(x,.051,z,.371,.042,.371,'#30343c',.093);
    cyl(x,.09,z,.154,.19,.058,iron,8,.093);
    cyl(x,.395,z,.031,.145,.589,'#da4a2e',13);
    for(const [m,r] of [[.287,.11],[.511,.068]])cyl(x,m,z,r-.007,r+.013,.103,'#fff7db',13);
    cyl(x,.687,z,.029,.029,.016,'#744332',10);
    circle(x,z,.144,.695);
  }
  for(const s of [-1,1]){
    marker(s*3.827,1.011,true);
    marker(s*5.833,1.452);
    cone(s*6.768,3.784);
  }
  marker(6.445,5.263);marker(6.767,7.093);
  // Short mobile rails stand off the centre line and leave the gate open.
  for(const s of [-1,1]){
    local(s*5.72,.028,2.467,-s*.4,()=>{
      for(const u of [-.671,.671]){
        box(0,.044,u,.451,.056,.082,iron);
        for(const a of [-.149,.149])beam(a,.05,u,0,.381,u,.016,iron);
        cyl(0,.49,u,.022,.022,.951,iron,8);
        cyl(0,.867,u,.026,.026,.156,'#e6aa3e',8);
      }
      for(const y of [.292,.913]){
        box(0,y,0,.05,.053,1.373,iron);
        for(let i=-2;i<=2;i++)box(0,y,i*.279,.055,.057,.113,'#eeb13d');
      }
      for(let i=-4;i<=4;i++)box(0,.614,i*.137,.018,.568,.023,'#48535a');
      rect(0,0,.089,1.406,.976);
    });
  }
  const x=-9.46,z=4.713;
  const parked=createCar({color:'#ebedea',variant:1});
  parked.root.name='学院街 · 白色小车';
  parked.root.rotation.y=-1.51;
  parked.root.position.set(x,k.heightAt(x,z)+.041,z);
  parked.root.scale.setScalar(.936);k.add(parked.root);
  rect(x,z,4.132,1.676,1.365);
  const patchInk='#d3d1c2';
  for(const [x1,z1,w] of [[-9.455,5.899,4.981],[9.494,7.917,5.787]]){
    patch(x1,z1,w,.063,patchInk,.037);
    for(const s of [-1,1])patch(x1+s*w/2,z1-.281,.065,.606,patchInk,.037);
  }
}

// The row at the east kerb faces the gate. Some mopeds have a removable
// blue rain hood, with a sprung bow each side and a rolled rear curtain.
function mopedStand(k){
  const {box,cyl,beam,local,rect}=k;
  const tyre='#242932',alloy='#a4aaad',seat='#43464d',frame='#434f59';
  const spots=[
    [7.476,6.528,.097,'#b34234',null],
    [8.517,6.621,.191,'#80878c','#2b629d'],
    [9.608,6.416,.122,'#78adb9','#4c83b4'],
    [10.674,6.498,.177,'#e3dac9',null],
    [11.703,6.395,.043,'#69898c','#2d67a6'],
  ];
  for(const [x,z,yaw,paint,cover] of spots)local(x,.022,z,yaw,()=>{
    rect(0,0,.445,1.49,cover?1.67:1.19);
    for(const axle of [-.55,.54]){
      for(const [r,w,c] of [[.214,.103,tyre],[.146,.113,alloy],[.119,.121,frame],[.054,.153,alloy]]) {
        cyl(0,.215,axle,r,r,w,c,14,0,0,P/2);
      }
      for(let i=0;i<3;i++)box(0,.215,axle,.128,.257,.019,alloy,0,i*P/3);
      for(let i=-2;i<=2;i++){
        const a=i*.382;
        box(0,.215+.24*Math.cos(a),axle+.24*Math.sin(a),.153,.031,.1,paint,0,a);
      }
      for(const s of [-1,1]){
        beam(s*.088,.216,axle,s*.088,.56,axle*.79,.021,alloy);
        beam(s*.088,.383,axle*.9,s*.088,.601,axle*.76,.032,frame);
      }
    }
    box(0,.268,.039,.356,.082,.754,paint);
    box(0,.307,.039,.345,.027,.756,tyre);
    for(const s of [-1,1])beam(0,.244,.15,s*.146,-.004,.235,.014,frame);
    box(0,.476,-.369,.343,.434,.116,paint,0,-.29);
    cyl(0,.617,-.419,.167,.175,.128,paint,12);
    beam(0,.618,-.42,0,.974,-.343,.034,frame);
    cyl(0,.971,-.391,.115,.111,.164,paint,12,0,P/2);
    cyl(0,.973,-.48,.089,.096,.037,alloy,12,0,P/2);
    cyl(0,.973,-.503,.078,.078,.012,'#fcf0d1',12,0,P/2);
    for(const s of [-1,1]){
      beam(0,.978,-.367,s*.316,1.003,-.246,.018,alloy);
      beam(s*.206,.993,-.288,s*.329,1.004,-.242,.025,tyre);
      beam(s*.166,.994,-.311,s*.258,1.153,-.35,.01,frame);
      cyl(s*.268,1.162,-.341,.051,.057,.032,frame,9,0,P/2);
      cyl(s*.268,1.162,-.322,.046,.046,.009,'#a9c2ce',9,0,P/2);
    }
    // Rounded leading and trailing edges on both the cowl and the saddle.
    for(const [y,w,h,d,c] of [[.405,.315,.213,.227,paint],[.561,.366,.19,.35,paint],[.664,.354,.029,.339,tyre],[.719,.359,.091,.339,seat]]){
      box(0,y,.374,w,h,d,c);
      for(const end of [-1,1])cyl(0,y,.374+d*.5*end,w/2,w/2,h,c,12);
    }
    box(0,.537,.743,.178,.058,.046,'#de442d');
    box(0,.439,.738,.162,.093,.03,'#75a37f',0,.196);
    for(const s of [-1,1])beam(s*.156,.573,.535,s*.19,.784,.746,.016,alloy);
    box(0,.787,.679,.417,.038,.234,frame);
    if(!cover){
      const cargo=paint==='#b34234'?'#4d5862':paint;
      box(0,.91,.618,.439,.227,.364,cargo);
      box(0,1.018,.618,.451,.037,.372,tyre);
      box(0,.963,.802,.352,.048,.021,'#b93533');
      box(0,1.045,.618,.419,.027,.336,cargo);
      return;
    }
    const profile=[[-.432,1.011],[-.543,1.518],[-.483,1.619],[-.245,1.68],[.168,1.711],[.564,1.681],[.765,1.594],[.811,1.439],[.735,.811]];
    for(const s of [-1,1])beam(s*.201,1.004,-.318,s*.327,1.01,-.432,.011,frame);
    for(let i=1;i<profile.length;i++){
      const [z1,y1]=profile[i-1],[z2,y2]=profile[i],dz=z2-z1,dy=y2-y1;
      const midY=(y1+y2)*.5,midZ=(z1+z2)*.5,rx=-Math.atan2(dy,dz);
      const cloth=i>1&&i<8;
      for(const s of [-1,1]){
        const u=.327*s;
        beam(u,y1,z1,u,y2,z2,cloth?.012:.01,cloth?'#d4d4bd':alloy,6);
        if(!cloth)box(u,midY,midZ,.019,.063,Math.hypot(dy,dz),cover,0,rx);
      }
      if(cloth)box(0,midY,midZ,.653,.018,Math.hypot(dy,dz)+.006,cover,0,rx);
    }
    beam(-.319,1.426,.812,.319,1.426,.812,.039,cover,8);
    for(const s of [-1,1]){
      box(s*.229,1.415,.813,.04,.095,.082,frame);
      beam(s*.176,.746,.68,s*.326,.818,.736,.012,frame);
    }
  });
}

// Open shelters on the two shoulders of the intersection. The steel ribs
// carry a shallow barrel roof; the front stays open to the pavements.
function streetShelters(k){
  const {box,beam,circle,rect,local}=k;
  const frame='#64737c',trim='#b1bbbe';
  for(const [x,z] of [[-19.92,3.68],[20.85,3.95]])local(x,0,z,0,()=>{
    const arc=[[-1.05,2.201],[-.75,2.273],[-.338,2.332],[.14,2.349],[.592,2.31],[.905,2.249],[1.05,2.153]];
    for(const u of [-2.652,0,2.652]){
      box(u,1.115,-.796,.085,2.23,.087,frame);
      box(u,.08,-.796,.182,.119,.214,'#384454');
      box(u,.159,-.796,.117,.058,.14,trim);
      circle(u,-.796,.084,2.21);
      beam(u,1.865,-.796,u,2.232,.748,.029,frame);
      for(const side of [-1,1])beam(u,1.877,-.794,u+side*.203,2.207,-.794,.021,frame);
    }
    for(const v of [-.822,.986])box(0,2.152,v,5.724,.097,.071,frame);
    box(0,2.171,1.047,5.735,.061,.083,trim);
    for(let i=1;i<arc.length;i++){
      const [z1,y1]=arc[i-1],[z2,y2]=arc[i],dz=z2-z1,dy=y2-y1;
      const len=Math.hypot(dz,dy),rx=-Math.atan2(dy,dz);
      box(0,(y1+y2)/2,(z1+z2)/2,5.709,.039,len+.004,i%2?'#819098':'#889599',0,rx);
      for(let j=-3;j<=3;j++){
        const u=j*.929;
        box(u,(y1+y2)/2-.013,(z1+z2)/2,.039,.083,len+.012,trim,0,rx);
      }
    }
    rect(0,0,5.712,2.106,.254,2.101);
  });
}

// The three rows of granite panels, letter pitch, setback and back columns
// are fitted jointly to the June 2024 frontal and June 2025 wide-angle views.
export function buildGate(k) {
  const {box,rect,sign,cyl,circle,patch}=k;
  const bollards=[];
  const ash='#555f69',wood='#bd8257',gold='#ffdc90';
  const half=12.4,open=7.39,px=4.18,flank=12.035;
  const h=5.735,b=1.475,top=h+b,baseZ=.576;
  const roofArt=dressedStone(28,3,1403,true);
  const jamb=dressedStone(5,11,360);
  const face=dressedStone(1,10,841);
  // The eastern shoulder returns into the existing dormitory wall at x=7.
  box(0,h+b/2,.164,24.8,b,1.866,ash);
  box(-2.77,h+b/2,-3.38,19.26,b,5.228,ash);
  rect(0,.164,24.8,1.868,b,h);
  rect(-2.77,-3.38,19.26,5.23,b,h);
  sign(0,h+b/2,1.104,24.8,b,roofArt,{res:2040});
  sign(-2.77,h+b/2,-6.002,19.26,b,dressedStone(22,3,579,true),{res:1700,ry:P});
  box(0,h-.008,.95,24.8,.028,.291,'#3e444c');
  raisedEdges(k,h+b*.515);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.768;
    sign(x,h+b*.515,1.159,glyphWidths[j],1.023,glyphs[j],{bg:null,res:388});
  }
  // The upper grille rises slightly over the middle of the central drive.
  for(const [z,count,step] of [[.836,79,.185],[-5.82,71,.185]]) {
    const w=count*step;
    box(0,h-.43,z-.109,w,.15,.144,'#945f40');
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*step;
      const l=.87+.159*Math.pow(x/(w*.5),2);
      box(x,h-l*.5-.007,z,.103,l,.168,[wood,'#c7855a','#ce9269','#bd8058'][i%4]);
    }
  }
  // Alternating frosted skylights, recessed luminaires and timber side bays.
  box(0,h-.032,-2.481,13.44,.074,6.485,'#34383f');
  const lights=[];
  for(let i=-3;i<=3;i++){
    const x=i*1.128;
    box(x,h-.09,-2.49,1.087,.066,6.07,'#4d5760');
    if(i%2!==0){
      for(const z of [-.516,-2.49,-4.46]){
        cyl(x,h-.132,z,.108,.108,.039,'#252b35',12);
        cyl(x,h-.157,z,.078,.078,.025,'#fcf5d6',12);
        lights.push([x,h-.172,z]);
      }
    }else{
      for(let j=0;j<3;j++){
        const z=-.54-j*1.94;
        box(x,h-.137,z,.988,.046,1.86,'#283842');
        box(x,h-.171,z,.925,.033,1.785,'#74919d');
      }
    }
  }
  for(const s of [-1,1]){
    const w=flank-open,x=s*(open+w*.5),zmin=s===1?-.742:-5.807;
    const dep=baseZ-zmin,mid=(baseZ+zmin)*.5;
    box(x,h/2,mid,w,h,dep,ash);
    rect(x,mid,w,dep,h);
    sign(x,h/2,baseZ+.006,w,h,jamb,{res:688});
    if(s<0)sign(x,h/2,zmin-.008,w,h,jamb,{res:688,ry:P});
    for(let i=0;i<3;i++){
      const u=s*(7.043-.516*i);
      const front=baseZ-(i+1)*.126;
      const stop=s>0&&i<2?-.76:-5.822;
      box(u,h*.5,(front+stop)*.5,.346,h,front-stop,i%2?'#505861':'#5a646f');
      sign(u,h*.5,front+.009,.347,h,face,{res:392});
      rect(u,(front+stop)*.5,.346,front-stop,h);
      const deep=front-.21;
      box(u+s*.27,h*.5,(deep+stop)*.5,.197,h,deep-stop,'#353d45');
      rect(u+s*.27,(deep+stop)*.5,.2,deep-stop,h);
    }
    for(const z of [.154,-4.79]) {
      box(s*px,h*.5,z,.585,h,.676,ash);rect(s*px,z,.59,.68,h);
      sign(s*px,h*.5,z+.344,.584,h,face,{res:392});
      sign(s*px,h*.5,z-.344,.584,h,face,{res:392,ry:P});
      for(const dir of [-1,1]){
        sign(s*px+dir*.301,h*.5,z,.677,h,face,{res:392,ry:dir*P/2});
      }
    }
    for(let i=0;i<9;i++)box(s*(4.425+i*.183),h-.067,-2.498,.108,.168,6.426,'#865545');
    box(s*px,3.029,.527,.528,2.566,.067,'#63261a');
    sign(s*px,3.03,.57,.516,2.532,scroll(s>0?'長材斯盛':'郡學是興'),{res:608});
    // The panel below the short couplet is ribbed horizontally.
    for(let i=0;i<40;i++){
      const y=.069+i*.041;
      box(s*px,y,.502,.576,.014,.012,'#666f75');
      box(s*px,y-.011,.5,.568,.007,.009,'#464d54');
    }
    swingGate(k,s,px);
    sideGate(k,s);
    // Low stone beds stand into the pavement, no tall boundary or steps in the alley.
    const cx=s*9.971;
    box(cx,.157,1.122,4.052,.304,1.08,'#73777c');
    box(cx,.296,1.122,4.089,.056,1.094,'#a8a9a8');
    box(cx,.333,1.122,3.88,.037,.915,'#514532');
    rect(cx,1.122,4.09,1.105,.63);
    k.shrub(cx,1.122,3.75,.937,.475,.349,0);
    for(const [x,z] of [[4.417,1.546],[5.244,3.079],[5.837,4.669]]){
      cyl(s*x,.055,z,.215,.231,.082,'#75777b',16);
      cyl(s*x,.108,z,.127,.164,.06,'#83878a',16);
      bollards.push([s*x,z]);
      k.rand(); // preserve the shared landscape seed for each stone
      circle(s*x,z,.206,.493);
    }
  }
  // Granite paving laid flush with the drainage channel at the head of the avenue.
  patch(0,-2.494,14.75,6.987,'#8a8c8c',.023);
  for(let i=-7;i<=7;i++)patch(i*.934,-2.484,.012,6.975,'#696e72',.025);
  for(let i=0;i<=9;i++)patch(0,.98-.771*i,14.69,.012,'#71757b',.026);
  sign(0,.023,4.543,24.898,7.086,forecourt,{rx:-P/2,res:1300,bg:null});

  graniteBalls(k,bollards);
  sideBays(k);
  kerbDetails(k,lights);
  hatch(k);
  visitorBoards(k);
  const plaque={fg:gold,font:'KaiTi',bg:'#171f2a',pad:.063,vertical:true,res:716};
  for(const [x,str,opts] of [
    [-7.963,'湖南省示范性普通高级中学',{tracking:.021}],
    [7.938,'長郡教育集團',{tracking:.279}],
    [8.546,'中国共产党长沙市长郡中学委员会',{bg:'#f1eee9',fg:'#b02929',tracking:.013}],
  ]){
    box(x,2.804,baseZ+.047,.569,3.152,.079,'#303339');
    sign(x,2.804,baseZ+.096,.528,3.11,str,{...plaque,...opts});
  }
  cyl(9.784,4.478,baseZ+.056,.573,.573,.101,'#a8b0b3',40,0,P/2);
  sign(9.784,4.478,baseZ+.123,1.114,1.114,insignia,{bg:null,res:396});
  gateCapping(k,top);
  crossings(k);
  roadside(k);
  mopedStand(k);
  streetShelters(k);
}
