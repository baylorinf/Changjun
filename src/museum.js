import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { blocks } from './campus.js';
import { insignia } from './gate.js';
import { canvas, randomStream, textureFor } from './kit.js';

// Changjun's collection is photographed with suspended white panels, blue and
// orange captions, black track lights and shallow, warm-lit glass cases.
// All illustrations and keepsakes below are newly drawn for this exhibition.
const PI = Math.PI, Q = PI / 2, halfW = 10.95, halfD = 8.45, ceiling = 3.72;
const paper = '#fffdf3', ink = '#20354d', marine = '#174e84', amber = '#dd8027';
const iron = '#35424c', slate = '#516270', white = '#faf9f4', wood = '#a26d4c';
const silver = '#c3c7c5', bark = '#704830', brass = '#d29a45';
const sides = [-1, 1];
const type = '"Microsoft YaHei", "PingFang SC", sans-serif';
const brush = '"STXingkai", "KaiTi", "STKaiti", ' + type;
const serif = '"STSong", "SimSun", ' + type;
const numerals = '"Bahnschrift", "Arial", sans-serif';

function artwork(w,h,paint) {
  return (c,width,height)=>{
    c.save(); c.scale(width/w,height/h); paint(c,w,h); c.restore();
  };
}
function text(c,s,x,y,size,fill=ink,font=type,weight=600,align='left',width=4000){
  c.fillStyle=fill;c.font=weight+' '+size+'px '+font;
  c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,width);
}
function line(c,pts,w,col) {
  c.beginPath();c.moveTo(...pts[0]);
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(c,x,y,a,b,col){
  c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=col;c.fill();
}
function fade(c,x,y,r,tone){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,tone);g.addColorStop(1,'rgba(255,251,232,0)');
  fill(c,g,x-r,y-r,2*r,2*r);
}

// Small framed duotone drawings on the history boards, from the campus's two
// gates to the pond and the little pavilion beyond the willows.
function etching(c,x,y,w,h,scene=0,aged=false){
  const rnd=randomStream(183+scene);
  c.save();c.translate(x,y);c.scale(w/640,h/350);
  c.beginPath();c.rect(0,0,640,350);c.clip();
  const palette=aged?['#f8edd4','#d0c4ab','#99886d','#746551','#4b4339','#fff4cf','#a79975']:
    ['#d4eaff','#9eb2b4','#56836c','#305d60','#233e55','#fff5db','#a4bd69'];
  const [sky,haze,leaf,deep,dark,light,lime]=palette;
  const air=c.createLinearGradient(0,0,0,255);
  air.addColorStop(0,aged?'#b3a88e':'#6198c0');air.addColorStop(1,sky);
  fill(c,air,0,0,640,350);
  for(let i=0;i<36;i++)oval(c,rnd()*660,rnd()*126,23+77*rnd(),4+rnd()*10,'#fff5dc33');
  const ground=scene===1?224:259;
  fill(c,haze,0,ground,640,350);
  for(let i=0;i<12;i++){
    const xx=i*60-47,yy=75+59*rnd(),ww=91;
    fill(c,rnd()<.5?light:haze,xx,yy,ww,ground-yy);
    fill(c,deep,xx-1,yy-4,ww+2,4);
    for(let f=0;f<5;f++)for(let u=0;u<5;u++){
      const t=yy+11+f*26;if(t>ground-15)continue;
      fill(c,rnd()>.6?haze:dark,xx+7+16*u,t,11,15);
      fill(c,sky,xx+8+16*u,t+1,4,10);
    }
  }
  function tree(a,b,diameter) {
    const q=diameter;
    line(c,[[a,b],[a-1,b-q*.49],[a+3,b-q]],q*.054,dark);
    for(let i=0;i<13;i++){
      const px=a+(rnd()-.5)*q*.89,py=b-(.55+.52*rnd())*q;
      line(c,[[a,b-.28*q],[px,py]],q*.019,dark);
      oval(c,px,py,q*(.1+.19*rnd()),q*(.09+rnd()*.12),rnd()<.5?deep:leaf);
      for(let n=0;n<12;n++){
        const u=(rnd()-.5)*.43*q,v=(rnd()-.6)*.29*q;
        oval(c,px+u,py+v,q*(.012+.046*rnd()),q*.017,v>0?deep:rnd()>.63?lime:leaf);
      }
    }
  }
  if(scene===0||scene===1){
    for(let i=0;i<14;i++)tree(i*52,ground+5,65+136*rnd());
    for(let i=0;i<6;i++)tree(rnd()*660,ground,92+rnd()*63);
    fill(c,aged?'#b5a580':'#649a94',0,ground+1,640,350-ground);
    for(let i=0;i<513;i++){
      const u=rnd()*640,v=ground+rnd()*(350-ground);
      fill(c,rnd()<.6?deep:sky,u,v,rnd()*24,.3+1.3*rnd());
    }
    for(let i=0;i<3;i++){
      const a=i?462+(i-1)*51:151;
      for(let j=0;j<46;j++){
        const u=a+(rnd()-.5)*120;
        line(c,[[u,101],[u+4,126],[u+(rnd()-.5)*22,158+rnd()*83]],.4+rnd()*2.9,j%2?lime:leaf);
      }
    }
    for(let i=-1;i<=1;i++)fill(c,dark,319+47*i,149,7,86);
    fill(c,dark,263,231,122,8);
    c.beginPath();c.moveTo(242,134);c.quadraticCurveTo(274,158,322,99);
    c.quadraticCurveTo(375,155,406,134);c.lineTo(381,153);c.lineTo(261,153);
    c.fillStyle=dark;c.fill();
    for(const s of sides)line(c,[[322,102],[322+s*19,127],[322+s*50,148]],2,haze);
    line(c,[[322,102],[322,91]],4,dark);
    for(let i=0;i<8;i++)oval(c,58+i*17,246+(i%3)*5,9,4,i%2?haze:light);
    for(let i=0;i<12;i++){
      const u=404+i*13,rise=13*Math.sin(i*PI/11);
      fill(c,aged?'#654f40':'#8c4832',u,242-rise,2.5,16);
      fill(c,aged?'#654f40':'#8c4832',u,245-rise,15,2.5);
      fill(c,aged?'#654f40':'#8c4832',u,257-rise,15,3.5);
    }
    for(let i=0;i<40;i++)tree(rnd()*640,281,18+rnd()*24);
    if(!scene){
      fill(c,haze,0,284,640,66);
      for(let i=-7;i<=7;i++)line(c,[[320+i*38,284],[320+i*65,350]],1,'#7b777275');
      for(let i=0;i<4;i++)fill(c,'#7b777275',0,292+i*17,640,1);
      for(const a of [159,481]){
        fill(c,dark,a-22,78,43,233);fill(c,'#bcb6aa',a-21,75,36,231);
        fill(c,haze,a-23,82,46,34);fill(c,dark,a-28,77,56,5);
        fill(c,haze,a-27,260,53,47);fill(c,dark,a-28,259,56,3);
        c.beginPath();c.moveTo(a-25,77);c.lineTo(a-6,34);c.lineTo(a+6,34);c.lineTo(a+25,77);c.fillStyle=haze;c.fill();
      }
      c.beginPath();c.moveTo(175,92);c.quadraticCurveTo(320,3,465,92);c.lineTo(465,139);c.quadraticCurveTo(320,49,175,139);
      c.fillStyle=aged?'#cec2aa':'#b6c4cd';c.fill();c.lineWidth=2;c.strokeStyle=deep;c.stroke();
      [...'堂學中府沙長'].forEach((s,i)=>{
        c.save();c.translate(210+i*44,70+Math.pow(i-2.5,2)*4.25);
        c.rotate((i-2.5)*.18);text(c,s,0,0,29,dark,brush,500,'center');c.restore();
      });
    }
  }else{
    c.beginPath();c.moveTo(286,244);c.lineTo(352,244);c.lineTo(663,350);c.lineTo(-25,350);c.fillStyle=aged?'#8c8068':'#626d76';c.fill();
    line(c,[[320,350],[320,244]],2,light);
    for(let i=6;i>=0;i--)for(const s of sides){
      tree(320+s*(80+25*(6-i)),258+i*.3+13/(i+.25),82+21*(6-i));
    }
    if(scene===3){
      for(const s of sides){
        line(c,[[320+35*s,245],[320+315*s,350]],3,light);
        for(let n=0;n<7;n++){
          const scale=.17+n*.118,base=246+n*n*1.84;
          const a=320+s*(51+n*n*6.9);
          fill(c,aged?dark:'#86493b',a-9*scale,base-34*scale,18*scale,34*scale);
          fill(c,brass,a-4*scale,base-23*scale,8*scale,8*scale);
          oval(c,a,base-38*scale,10*scale,6*scale,aged?deep:'#605646');
          oval(c,a,base-46*scale,5.6*scale,7*scale,aged?deep:'#605646');
        }
      }
    }
    if(scene===2){
      fill(c,dark,64,101,515,55);
      for(const a of [88,478]){
        fill(c,dark,a,156,76,145);
        for(let i=0;i<6;i++)fill(c,'#dfdcdc18',a,156+i*23,76,1);
      }
      for(const a of [172,181,190,201,226,408,431,442,454,465])fill(c,dark,a,150,6,147);
      for(let i=0;i<76;i++)fill(c,aged?'#9b754e':'#b5834d',164+4.1*i,155,2,15+Math.sin(i/30)*3);
      for(const a of [216,420]){
        fill(c,aged?deep:'#af3025',a,176,14,91);
        text(c,'郡',a+7,195,11,light,brush,700,'center');
      }
      for(let i=0;i<8;i++){
        fill(c,dark,176+i*42,74,2,27);
        c.beginPath();c.moveTo(176+i*42,75);c.lineTo(158+i*42,90);c.lineTo(176+i*42,92);c.fillStyle=aged?haze:'#bf3432';c.fill();
      }
      [...'長郡中學'].forEach((s,i)=>text(c,s,250+i*47,131,33,'#f5d48b',brush,700,'center'));
    }
  }
  for(let j=0;j<3600;j++)fill(c,rnd()>.5?'#fff7df25':'#15100d21',rnd()*640,rnd()*350,.56+rnd()*1.7,.6+rnd());
  c.restore();
}

const FRONT=artwork(1530,545,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fbfbfa');g.addColorStop(.76,'#f1f3f1');g.addColorStop(1,'#dadcdd');fill(c,g,0,0,w,h);
  c.save();c.globalAlpha=.22;
  for(let j=0;j<3;j++)etching(c,510*j,192,510,322,j===0?1:j===2?2:3,true);
  c.restore();
  const mask=c.createLinearGradient(0,180,0,540);mask.addColorStop(0,'#f7f7f6');mask.addColorStop(.73,'#f5f3ee42');mask.addColorStop(1,'#e5e4df11');
  fill(c,mask,0,150,w,390);
  for(const x of [220,760,1290])fade(c,x,10,340,'#fffff9ed');
  text(c,'一 九 〇 四',w*.5,85,31,'#8e663d',serif,800,'center');
  for(const x of [414,910])fill(c,'#c3a366',x,85,206,2);
  c.shadowColor='#213a563e';c.shadowOffsetY=4;c.shadowBlur=3;
  text(c,'长郡中学校史馆',w*.5,212,136,'#153f63',brush,500,'center',1370);
  c.shadowColor='transparent';
  text(c,'朴  实  沉  毅',w*.5,329,46,'#90562f',brush,500,'center');
  fill(c,'#183e61',0,509,w,35);fill(c,'#da9138',0,505,w,4);
});
const panels=[
  ['1904','长沙府中学堂','清末的长沙，第一所府立中学开学。','从这里出发，一座学堂与一座城市的故事慢慢展开。',0],
  ['1912','湖南长郡公立中学校','府制废除，十二州县驻省中学合入。','“长郡”从此写进校名，校歌也在这一年诞生。',3],
  ['1984','重回长郡','校名几经更易，一度称长沙市第二中学。','这一年，长沙市长郡中学的校名恢复了。',2],
  ['2014','澄池畔的老校门','建校一百一十周年，旧匾重立澄池畔。','沿着石拱从右向左，读出“長沙府中學堂”。',0],
  ['2024','百廿相聚','校友从各地重返学院街。','穿过熟悉的校门，沿着院士路再走一遍。',3],
  ['郡园','澄池文学社','校园里的故事，收进一本《澄池》。','教室里没有讲完的话，留在下一期的稿纸上。',1]
];
function board(idx) {
  return artwork(908,560,(c,w,h)=>{
    const [date,name,one,two,scene]=panels[idx],accent=idx%2?amber:marine;
    fill(c,'#f6f6f2',0,0,w,h);fill(c,accent,0,0,w,8);
    fade(c,162,20,312,'#fffaf4d0');fade(c,707,62,292,'#ffffffc2');
    text(c,date,50,85,80,accent,idx===5?brush:numerals,700);
    text(c,name,248,83,41,ink,serif,800,'left',615);
    fill(c,'#c8c6be',49,138,803,2);fill(c,accent,49,136,84,5);
    etching(c,50,189,409,237,scene,idx<3);
    fill(c,accent,50,426,409,33);
    text(c,['老门石刻','院士路','新校门','石拱与垂柳','归来','澄池一角'][idx],64,444,19,paper,type,500);
    // Wrap the actual descriptive captions to a short, legible measure.
    let row=0;
    for(const s of [one,two]) {
      const a=Array.from(s);
      while(a.length) {
        const n=a.length<=15?a.length:14;
        text(c,a.splice(0,n).join(''),497,212+row*43,25,'#243f54',type,500,'left',360);
        row++;
      }
      row+=.41;
    }
    fill(c,'#d5d7d4',52,504,805,1);
    text(c,'校 史 陈 列',53,531,16,'#647686',type,600);
    text(c,'0'+(idx+1),848,529,20,accent,numerals,600,'right');
  });
}
const documentLabels=['录取通知书','初中毕业证书','高中毕业证书','学期成绩通知单','校史资料','澄池'];
function pageDesign(i) {
  return artwork(320,443,(c,w,h)=>{
    fill(c,['#f6e3bb','#e2ca96','#eedaab','#f5e4c7','#a57d5a','#e7f0e9'][i],0,0,w,h);
    if(i===5){
      etching(c,0,161,w,240,1);fill(c,marine,0,401,w,42);
      text(c,'澄池',160,79,97,marine,brush,500,'center');
      text(c,'长郡中学澄池文学社',160,421,15,white,type,500,'center');return;
    }
    const tone=i===4?'#f9e4b1':'#864b3b';
    for(let j=0;j<2;j++){
      c.strokeStyle=tone;c.lineWidth=j?1:3;
      const m=13+j*5;c.strokeRect(m,m,w-m*2,h-m*2);
    }
    if(i===4) {
      text(c,'校史资料',160,167,53,paper,serif,600,'center');
      text(c,'一九〇四',160,239,26,paper,serif,500,'center');return;
    }
    text(c,'长沙市第二中学',160,61,21,tone,serif,700,'center');
    text(c,documentLabels[i],160,113,34,tone,serif,800,'center',265);
    if(i===3){
      for(let j=0;j<5;j++)fill(c,tone,34+j*63,147,1,180);
      for(let j=0;j<=8;j++)fill(c,tone,34,147+j*22.5,252,1);
      ['语文','数学','外语','物理','化学','历史','地理'].forEach((s,j)=>text(c,s,65,180+j*22.5,15,tone,serif,500,'center'));
    } else {
      for(let j=0;j<6;j++)fill(c,'#a68162',46,j*28+187,j===5?116:218,1);
      text(c,'入学年月',49,179,12,tone,serif,500);
      text(c,'学校寄语',49,235,12,tone,serif,500);
    }
    const year=i===1?'一九六一年':i===2?'一九六四年':'档案图样';
    text(c,year,211,373,16,tone,serif,500,'center');
  });
}


// Shared translucent glazing, with a grazing-angle highlight and subdued
// reflections of the ceiling strips. All windows and case lids share one draw.
function makeDetails(k) {
  const translucent=[],emissive=[];
  function plate(a,x,y,z,w,h,ry=0,rx=0,col='#ffecc1') {
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ'));
    m.setPosition(x,y,z).premultiply(k.getMatrix());
    const p=[[-1,1],[-1,-1],[1,-1],[1,1]].map(([u,v])=>new T.Vector3(u*w/2,v*h/2,0).applyMatrix4(m));
    for(const i of [0,1,2,2,3,0])a.push(...p[i].toArray(),...new T.Color(col).toArray());
  }
  function finish(){
    for(const data of [translucent,emissive]){
      if(!data.length)continue;
      const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(data),6);
      geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
      geo.setAttribute('color',new T.InterleavedBufferAttribute(buf,3,3));geo.computeVertexNormals();
      const glow=data===emissive;
      const mat=glow?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}):
        new T.ShaderMaterial({
          transparent:true,depthWrite:false,side:T.DoubleSide,
          vertexShader:'varying vec3 n; varying vec3 p; void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:[
            'varying vec3 n; varying vec3 p; void main(){',
            'vec3 look=normalize(cameraPosition-p);vec3 norm=normalize(n);',
            'float fresnel=pow(1.-abs(dot(look,norm)),2.);',
            'vec3 r=reflect(-look,norm);float strip=0.;',
            'if(r.y>.1){vec2 uv=p.xz+r.xz*((3.55-p.y)/r.y);',
            'vec2 delta=abs(fract(uv/vec2(3.58,4.23)+.5)-.5);',
            'strip=1.-smoothstep(.002,.032,min(delta.x,delta.y));}',
            'float opacity=.055+.28*fresnel+strip*.13;',
            'gl_FragColor=vec4(mix(vec3(.58,.825,.93),vec3(1.,.985,.93),strip),opacity);',
            '#include <colorspace_fragment>','}'
          ].join('\n')
        });
      const obj=k.add(new T.Mesh(geo,mat));
      obj.applyMatrix4(k.getMatrix().invert());obj.name=glow?'校史馆 · 灯带':'校史馆 · 玻璃';
      if(!glow)obj.renderOrder=3;
    }
  }
  return {
    pane:(...v)=>plate(translucent,...v),
    light:(...v)=>plate(emissive,...v),
    finish
  };
}

function floorTile(k,office,f=0){
  // Bake contact shading into a single terrazzo sheet. Walls and cabinets use
  // the same footprint list as collision, so their shadows stay registered.
  const footprints=k.obstacles.filter(o=>o.bottom<.17&&o.top>.32&&o.top<3.83);
  const map=artwork(2190,1690,(c,w,h)=>{
    const rnd=randomStream(1904);
    fill(c,office?'#cbc8bd':'#b3b7b7',0,0,w,h);
    for(let ix=0;ix<28;ix++)for(let iz=0;iz<22;iz++) {
      const xx=ix*80-25,zz=iz*80-35;
      const r=Math.floor(10*rnd());
      fill(c,office?'rgb('+(208+r)+','+(205+r)+','+(196+r)+')':'rgb('+(186+r)+','+(191+r)+','+(195+r)+')',xx,zz,79,79);
      fill(c,'rgba(255,255,255,.35)',xx,zz,79,.83);
    }
    // The foyer photo has square ivory stone panels edged with russet marble.
    if(office&&f<=3){
      const half=f===1?367:136;
      const brown=c.createLinearGradient(0,0,w,h);
      brown.addColorStop(0,'#bb8e67');brown.addColorStop(.52,'#a27854');brown.addColorStop(1,'#d6b28c');
      for(const s of sides){
        const x=w*.5+s*half;
        fill(c,brown,x-7,0,14,h);
        fill(c,'#795940',x-8,0,1.4,h);fill(c,'#795940',x+7,0,1.4,h);
        fill(c,'#ba9968',x-s*12,0,2,h);
      }
      for(const z of (f===1?[-6.92,-1.29,4.62,7.712]:[-6.99,-1.689,1.03,4.101,7.709])){
        const y=h*.5+z*100;
        fill(c,brown,0,y-7,w,14);
        fill(c,'#7e593f',0,y-7,w,1.16);fill(c,'#72543c',0,y+6,w,1.16);
        for(const s of sides){
          const x=w*.5+s*half;
          fill(c,'#744e32',x-12,y-12,24,24);fill(c,'#e4d1ac',x-9,y-9,18,18);
          c.save();c.translate(x,y);c.rotate(.25*PI);fill(c,brown,-6,-6,12,12);c.restore();
        }
      }
    }
    for(let i=0;i<17300;i++) {
      fill(c,i%3?'#1f303713':'#ffffff42',rnd()*w,rnd()*h,.35+1.35*rnd(),.4+1.14*rnd());
    }
    const edging=office?'#92857a':'#606b75';
    for(const inset of [48,54]){
      c.strokeStyle=edging;c.lineWidth=inset===48?4:1.4;
      c.strokeRect(inset,inset,w-2*inset,h-2*inset);
    }
    if(!office){
      for(const x of [-9,-4.8,0,4.8,9])for(const z of [-6,-1,4])
        fade(c,w*.5+100*x,h*.5+100*z,246,'rgba(255,247,216,.39)');
    } else {
      for(const x of [-8,-5,-2,2,5,8])fade(c,w*.5+100*x,252,325,'rgba(255,249,220,.72)');
    }
    // Graduate the whole contact shadow, including the area between the legs
    // of tables and chairs. The silhouettes of individual wheels stay visible.
    for(const o of footprints) {
      const ox=o.x1*100+w*.5,oz=o.z1*100+h*.5,dw=(o.x2-o.x1)*100,dd=(o.z2-o.z1)*100;
      const rounded=o.r||Math.max(dw,dd)<95,open=o.top<1.2;
      if(rounded){
        c.save();c.translate(ox+dw/2,oz+dd/2);
        c.scale(dw*.7+6,dd*.7+6);
        const g=c.createRadialGradient(0,0,.05,0,0,1);
        g.addColorStop(0,'rgba(28,34,41,.36)');g.addColorStop(.44,'rgba(33,40,47,.27)');g.addColorStop(1,'rgba(42,46,53,0)');
        fill(c,g,-1,-1,2,2);c.restore();
      }else{
        c.fillStyle=open?'#18232c09':'#18232c0e';
        for(let n=0;n<12;n++){
          const pad=(n-2)*(open?2.93:2.05);
          if(dw+2*pad<=0||dd+2*pad<=0)continue;
          c.beginPath();c.roundRect(ox-pad,oz-pad,dw+pad*2,dd+pad*2,Math.max(2,6+pad));c.fill();
        }
      }
    }
  });
  k.sign(0,.004,0,21.92,16.92,map,{res:1664,rx:-Q});
}

function potted(k,x,z,h=1.27){
  const {cyl,beam,circle,rand}=k;
  circle(x,z,.26,h*.89);
  cyl(x,.051,z,.256,.228,.07,'#9b9686',16);
  cyl(x,.259,z,.283,.197,.413,'#eceee8',16);
  cyl(x,.46,z,.292,.291,.05,'#879c9d',16);
  cyl(x,.488,z,.267,.267,.019,'#524033',14);
  const verts=[],tints=[];
  for(let i=0;i<31;i++){
    const a=i*2.39996,u=Math.cos(a),v=Math.sin(a),s=i/30;
    const l=.027+.206*s,dx=.182+.249*s,dy=(h-.49)*(.87-.62*s)+.177*rand();
    const tip=.274-.56*s,span=.055+.037*rand();
    const tint=new T.Color(['#51925b','#648b45','#2e6c4c','#72a550','#438657'][i%5]);
    beam(x+u*l*.48,.482,z+v*l*.48,x+u*l,.48+dy,z+v*l,.006,'#61884b',5);
    const profile=(t,edge)=>{
      const width=span*edge*Math.pow(Math.sin(PI*t),.75);
      return [x+u*(l+t*dx)-v*width,.48+dy+t*tip+.146*Math.sin(PI*t)-Math.abs(width)*.41,z+v*(l+t*dx)+u*width];
    };
    for(let n=0;n<6;n++)for(const edge of sides){
      const t=n/6,r=(n+1)/6;
      const mid=profile(t,0),end=profile(r,0),a=profile(t,edge),b=profile(r,edge);
      const color=tint.clone().multiplyScalar((.66+t*.46)*(edge<0?.86:1)).toArray();
      for(const p of [mid,a,b,mid,b,end]){verts.push(...p);tints.push(...color)}
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.computeVertexNormals();
  const plant=k.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  plant.name='盆栽 · 绿叶';
}


const elevatorX=-6.55,elevatorZ=7.65,carWidth=3.02,carDepth=2.652;
const creamStone=artwork(304,630,(c,w,h)=>{
  const rnd=randomStream(324);
  fill(c,'#e3d2b6',0,0,w,h);
  for(let n=0;n<180;n++){
    const x=rnd()*w,y=rnd()*h;
    fade(c,x,y,rnd()*96+21,n%2?'#fff7ea19':'#8a5c3213');
  }
  for(let j=0;j<17;j++){
    const y=rnd()*h;
    let d=0;const p=[];
    for(let n=0;n<50;n++){
      d=(d+(rnd()-.45)*11)*.94;
      p.push([n*7,y-n*.69+d]);
    }
    line(c,p,2.1,'#fffcf32b');line(c,p,.8,'#956c4421');
  }
  for(let i=0;i<10000;i++)fill(c,i%3?'#fff5da36':'#7651311f',rnd()*w,rnd()*h,1.1,.87);
});
const levelNames=['来访大厅','教研办公室','校史资料室','教学研讨会议室','小组研讨室','报告厅'];

// A satin finish shared by both moving door leaves, the car's side skins and
// the steel surrounds. The highlights follow the viewer and the ceiling lamps.
function brushedSteel(){
  return new T.ShaderMaterial({
    vertexShader:[
      'varying vec3 n; varying vec3 p;',
      'void main(){ p=(modelMatrix*vec4(position,1.)).xyz;',
      'n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 n; varying vec3 p;',
      'void main(){ vec3 eye=normalize(cameraPosition-p);vec3 N=normalize(n);vec3 r=reflect(-eye,N);',
      'float side=abs(N.x); float ray=mix(r.x,r.z,side);',
      'float broad=.5+.5*cos(ray*6.25+1.2);',
      'float lamp=pow(max(0.,cos(7.2*ray-.26)),13.);',
      'float grain=fract(sin(dot(floor(vec2(p.y*1300.,(p.x+p.z)*3.)),vec2(12.9898,78.233)))*43758.545);',
      'float floorFade=smoothstep(.02,.87,p.y);float upper=smoothstep(1.45,2.38,p.y);',
      'vec3 steel=mix(vec3(.18,.215,.25),vec3(.43,.484,.50),broad);',
      'steel+=vec3(.2,.215,.22)*lamp+vec3(.035)*(grain-.5);',
      'steel*=.60+.34*floorFade+.15*upper; steel+=.052*pow(1.-abs(dot(eye,N)),2.);',
      'gl_FragColor=vec4(steel,1.);',
      '#include <colorspace_fragment>','}'
    ].join('\n')
  });
}

function floorIndicator(f,total,to=f){
  return artwork(320,108,(c,w,h)=>{
    fill(c,'#101f24',0,0,w,h);
    for(let i=0;i<46;i++)for(let j=0;j<14;j++)oval(c,6+i*6.8,8+j*7,1.1,1.1,'#294046');
    c.shadowBlur=8;c.shadowColor='#f8ba56';
    text(c,String(f),134,57,86,'#ffdb76',numerals,600,'center');
    const up=f===to?f!==total:f<to;
    for(let i=0;i<3;i++)line(c,[[38,up?48+i*16:29+i*16],[61,up?24+i*16:53+i*16],[84,up?48+i*16:29+i*16]],7,'#ffdc72');
    c.shadowBlur=0;
    text(c,'楼',201,61,33,'#f4e8b4',type,500,'center');
    const step=Math.min(14,78/total);
    for(let j=0;j<total;j++)fill(c,j===f-1?'#ffce6b':'#446066',264,85-j*step,27,step*.54);
  });
}

function floorIndex(f,title,levels){
  return artwork(410,690,(c,w,h)=>{
    fill(c,'#e5e9e4',0,0,w,h);
    fill(c,'#23455a',0,0,w,120);
    text(c,title,32,47,40,white,serif,700,'left',342);
    text(c,'楼 层 索 引',34,92,18,'#ccdadc',type,500);
    fill(c,'#bf9858',0,119,w,5);
    const step=Math.min(119,510/levels.length);
    for(let i=0;i<levels.length;i++){
      const y=125+(i+.5)*step,n=levels.length-i,active=f===n;
      if(active){fill(c,'#284f69',0,y-.49*step,w,.98*step);fill(c,'#dfa947',0,y-.49*step,10,.98*step)}
      text(c,String(n)+'F',35,y,Math.min(38,step*.57),active?'#ffdb87':'#284963',numerals,600);
      text(c,levels[n-1],126,y+1,Math.min(28,step*.55),active?white:'#334756',type,500,'left',265);
      fill(c,'#b0bbba',29,y+.5*step,351,1);
    }
    text(c,'长 沙 市 长 郡 中 学',205,660,17,'#4b636c',serif,500,'center');
  });
}

const carFloor=artwork(624,539,(c,w,h)=>{
  const rnd=randomStream(9735);
  fill(c,'#d6d1c4',0,0,w,h);
  for(let n=0;n<3300;n++)fill(c,n%2?'#53504415':'#ffffff33',rnd()*w,rnd()*h,.84+rnd()*1.61,1.4+rnd());
  for(const m of [6,21,29]){
    c.lineWidth=m===6?12:m===21?4:2;
    c.strokeStyle=m===21?'#a98252':'#49585e';c.strokeRect(m,m,w-2*m,h-2*m);
  }
  for(const x of [43,w-43])for(const y of [43,h-43]){
    c.save();c.translate(x,y);c.rotate(PI*.25);
    fill(c,'#94754a',-11,-11,22,22);fill(c,'#2a454f',-6,-6,12,12);c.restore();
  }
  const shadow=c.createRadialGradient(w*.5,h*.5,112,w*.5,h*.5,381);
  shadow.addColorStop(0,'#ffffff22');shadow.addColorStop(1,'#2238426b');fill(c,shadow,0,0,w,h);
});

// (x,z) is the sill centre. Allow 4.45 m across, 2.75 m into local +Z
// behind the threshold, and .34 m of trim in the lobby. Keep a wall opening
// of 3.32 m or place the complete car inside the room. ry uses k.local axes.
// levels holds the human-readable floor names, ordered from the bottom up.
export function makeLift(k,f,x,z,{ry=0,title='办公楼',levels=levelNames,height=3.72,nearWidth=2.894,nearDepth=3.333,details=null}={}){
  const e=details||makeDetails(k),total=levels.length;
  const h=Math.max(3,height),header=Math.min(1,(h-2.61)/.9);
  let cx,cz,cs,sn;
  const {box,cyl,rect,beam,local,sign}=k;
  const steel=brushedSteel(),leaves=[],colliders=[];
  const steelBox=new T.BoxGeometry();
  const indicator=floorIndicator(f,total),index=floorIndex(f,title,levels);
  let mirror=null,amount=0,progress=0,linger=0;
  let displayed=0,destination=0,buttonLight;
  const keys=[],dynamic=typeof document!=='undefined';
  // The fixed landing sign stays with its storey. Only the two cabin displays
  // and the directory travel with the rider, sharing the same live LED texture.
  const leds=dynamic?textureFor(canvas(320,108)):null;
  const guide=dynamic?textureFor(canvas(350,590)):null;
  function carSign(u,y,v,w,h,map,art){
    if(!map)return sign(u,y,v,w,h,art,{res:320});
    const screen=k.add(new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false})));
    screen.position.set(u,y,v);screen.name=map===leds?'电梯 · 楼层显示':'电梯 · 轿厢内导览';
  }
  function showFloor(current,to=current){
    const n=Math.min(total,Math.max(1,Math.round(current)));
    const target=Math.min(total,Math.max(1,Math.round(to)));
    if(n===displayed&&target===destination)return;
    if(leds){
      const paint=(map,art)=>{
        const img=map.image;
        art(img.getContext('2d'),img.width,img.height);
        map.needsUpdate=true;
      };
      paint(leds,floorIndicator(n,total,target));
      if(n!==displayed)paint(guide,floorIndex(n,title,levels));
    }
    displayed=n;
    destination=target;
    const key=keys[target-1];
    if(key)buttonLight.position.set(key[0],key[1],0);
  }
  function metal(x,y,z,w,h,d){
    const panel=new T.Mesh(steelBox,steel);
    panel.position.set(x,y,z);panel.scale.set(w,h,d);
    panel.name='拉丝不锈钢';k.add(panel);return panel;
  }
  // The local positive Z direction is from the lobby into the car.
  local(x,0,z,ry,()=>{
    const m=k.getMatrix().elements;
    cx=m[12];cz=m[14];cs=m[0];sn=m[8];
    // Fully enclosed sill, side walls and overhead beam.
    box(0,.003,1.337,carWidth+.055,.025,carDepth+.04,slate);
    sign(0,.017,1.367,2.942,2.472,carFloor,{res:544,rx:-Q});
    box(0,.019,.002,2.181,.027,.296,'#bdc5c4');
    for(let j=-3;j<=3;j++)box(0,.034,j*.032,2.061,.005,.012,slate);
    box(0,1.41,carDepth,carWidth+.29,2.82,.159,slate);
    rect(0,carDepth,carWidth+.29,.159,2.82);
    box(0,2.812,1.347,carWidth+.227,.155,2.891,iron);
    rect(0,1.347,carWidth+.227,2.891,.155,2.735);
    box(0,1.291+h*.5,-.026,4.441,h-2.582,.254,'#e3dacc');
    box(0,1.431+h*.5,.765,4.441,h-2.862,.18,'#e9e1d4');
    rect(0,.332,4.445,.982,h-2.561,2.561);
    box(0,2.548,0,2.32,.138,.379,'#b1b7b6');
    box(0,2.469,0,2.091,.035,.263,slate);
    for(const s of sides){
      const xx=1.607*s;
      box(xx,1.296,-.092,1.185,2.592,.174,'#d9d2c1');
      box(xx,1.292,-.184,1.161,2.533,.037,'#dfd9cd');
      if(details)sign(xx,1.402,-.204,1.154,2.34,creamStone,{ry:PI,res:390});
      box(xx,.116,-.21,1.151,.222,.04,slate);
      for(let y=.55;y<2.58;y+=.612)box(xx,y,-.209,1.117,.007,.018,'#bdb7ac');
      box(s*2.172,h*.5,-.12,.058,h-.037,.181,iron);
      box(s*1.052,1.261,-.116,.124,2.513,.226,'#b6bfbf');
      box(s*1.011,1.258,-.233,.036,2.511,.034,'#e0e5e3');
      box(s*1.007,1.241,.109,.054,2.478,.093,iron);
      box(s*1.252,1.315,.139,.455,2.615,.067,'#aeb7b8');
      box(s*1.282,.119,.175,.491,.184,.027,slate);
      box(s*1.887,h*.5,.386,.664,h,.957,'#d7d1c6');
      rect(s*1.603,.313,1.219,1.029,h);
      rect(s*1.273,.175,.56,.082,2.661);
      // Register the entire swept strip in the physics grid, even when
      // the jamb sits across a cell boundary. Initially park the collider
      // above head height so a route through the idle door is available.
      const leaf=metal(s*.5,1.248,.042,.994,2.422,.073);
      leaf.name=s<0?'电梯 · 左门':'电梯 · 右门';
      const edge=new T.Mesh(steelBox,new T.MeshLambertMaterial({color:0x3b4e55}));
      // The two rubber seals overlap by a few millimetres when fully closed.
      edge.position.set(-s*.496,0,0);edge.scale.set(.026,1.003,s===1?1.068:1.056);leaf.add(edge);leaves.push(leaf);
      rect(s*1.013,.042,2.022,.077,.08,2.493);
      colliders.push(k.obstacles[k.obstacles.length-1]);
      // Side walls, narrow vertical trim strips and a continuous handrail.
      box(s*1.574,1.387,1.362,.142,2.774,2.652,slate);
      rect(s*1.554,1.358,.254,2.687,2.801);
      metal(s*1.487,1.382,1.382,.045,2.663,2.416);
      for(const z of [.178,.854,1.671,2.509]){
        box(s*1.451,1.365,z,.031,2.684,.025,'#67797e');
        box(s*1.438,1.368,z,.017,2.569,.009,'#e6eaea');
      }
      box(s*1.45,.121,1.347,.053,.192,2.424,'#586672');
      box(s*1.447,2.601,1.331,.048,.109,2.447,'#d3dbd8');
      beam(s*1.347,.898,.997,s*1.347,.898,2.367,.031,'#dde3df',12);
      for(const z of [1.045,2.29])beam(s*1.479,.898,z,s*1.347,.898,z,.017,slate);
      box(s*1.398,1.346,2.505,.037,2.373,.033,iron);
      e.light(s*1.384,1.339,2.484,.032,2.267,0,0,'#fffce0');
    }
    // Exterior direction indicator, backlit call buttons and floor index.
    const displayY=2.611+.292*Math.max(.76,header);
    box(0,displayY,-.171,.865,.319,.091,iron);
    sign(0,displayY,-.221,.78,.263,indicator,{ry:PI,res:292});
    if(h>3.18){
      const y=2.622+.618*header;
      box(0,y,-.161,1.622,.202,.037,'#324d5c');
      sign(0,y,-.183,1.581,.141,title+'  ·  电 梯',{bg:null,fg:white,res:292,ry:PI});
    }
    box(1.664,1.697,-.233,.918,1.508,.071,'#5a6b73');
    sign(1.664,1.698,-.273,.862,1.452,index,{ry:PI,res:448});
    box(-1.532,1.297,-.229,.297,.611,.072,'#7b888b');
    box(-1.532,1.297,-.271,.266,.58,.015,'#d3dcdb');
    for(const dir of sides){
      const y=1.31+dir*.118;
      cyl(-1.532,y,-.299,.084,.084,.045,slate,20,0,Q);
      cyl(-1.532,y,-.324,.068,.068,.017,silver,20,0,Q);
      sign(-1.532,y,-.336,.106,.106,dir>0?'▲':'▼',{ry:PI,bg:null,fg:dir===(f===total?-1:1)?'#ce6626':ink,res:96});
    }
    sign(-1.531,1.971,-.214,.688,.384,String(f)+'F',{bg:null,fg:'#29475e',font:'Bahnschrift',res:208,ry:PI});
    // Car controls on the entrance return wall. The opposite wall carries
    // the same floor index as the lobby, so either turn has a clear reference.
    for(const s of sides){
      local(s*1.432,0,.519,-s*Q,()=>{
        if(s===-1){
          box(0,1.527,.009,.575,.985,.024,iron);
          carSign(0,1.527,.026,.542,.91,guide,index);return;
        }
        box(0,1.308,.009,.456,1.479,.033,iron);
        box(0,1.309,.032,.43,1.444,.022,'#a3b1b4');
        carSign(0,1.858,.046,.36,.121,leds,indicator);
        for(let i=0;i<5;i++)for(let j=0;j<3;j++)cyl(.043*(i-2),1.681+.023*j,.055,.005,.005,.021,slate,7,0,Q);
        const cols=total<=6?2:3,rows=Math.ceil(total/cols);
        const spacing=Math.min(.183,.625/rows),size=Math.min(1,.72*spacing/.128,cols===3?.757:1);
        for(let i=0;i<total;i++){
          const u=(i%cols-(cols-1)*.5)*(cols===2?.192:.13);
          const y=1.253+(Math.floor(i/cols)-(rows-1)*.5)*spacing;
          keys.push([u,y]);
          cyl(u,y,.055,.077*size,.077*size,.03,iron,22,0,Q);
          cyl(u,y,.074,.061*size,.06*size,.016,'#e2e4df',18,0,Q);
          sign(u,y,.086,.091*size,.084*size,String(i+1),{bg:null,fg:ink,res:82});
          for(let n=0;n<=i;n++)cyl(u+(n%4-1.5)*.012,y-size*(.083-.011*Math.floor(n/4)),.049,.003,.003,.009,slate,6,0,Q);
        }
        buttonLight=k.add(new T.Group());buttonLight.name='电梯 · 选层灯';
        for(const [r,z,color] of [[.077,.0715,0xfda937],[.061,.084,0xffdc82]]){
          const disk=new T.Mesh(new T.CircleGeometry(r*size,24),new T.MeshBasicMaterial({color,toneMapped:false}));
          disk.position.z=z;buttonLight.add(disk);
        }
        for(const q of sides){
          cyl(q*.096,.841,.06,.071,.071,.037,slate,18,0,Q);
          sign(q*.096,.845,.084,.108,.067,q===1?'▶◀':'◀▶',{bg:null,fg:paper,res:96});
        }
        cyl(0,.674,.057,.048,.048,.026,'#b5513f',16,0,Q);
      });
    }
    // The real-time rear mirror renders only while the cabin is in use.
    // Its own render target is released with the room's normal material pass.
    box(0,1.64,2.527,2.636,1.729,.068,iron);
    const glass=new Reflector(new T.PlaneGeometry(2.544,1.594),{
      textureWidth:640,textureHeight:384,clipBias:.0025,multisample:0,color:0xb0babe
    });
    glass.getRenderTarget().texture.type=T.UnsignedByteType;
    glass.camera.userData.isReflectorCamera=true;
    const reflect=glass.onBeforeRender;
    glass.onBeforeRender=function(renderer,scene,camera){
      if(!camera.userData?.isReflectorCamera)reflect.call(this,renderer,scene,camera);
    };
    glass.position.set(0,1.646,2.485);glass.rotation.y=PI;glass.name='电梯 · 镜钢背板';
    glass.material.addEventListener('dispose',()=>glass.getRenderTarget().dispose());
    glass.visible=false;mirror=k.add(glass);
    metal(0,.419,2.53,2.814,.83,.054);
    box(0,.135,2.487,2.863,.222,.049,slate);
    beam(-1.265,.897,2.397,1.265,.897,2.397,.032,'#e8edee',14);
    for(const s of sides)beam(s*1.081,.897,2.397,s*1.081,.897,2.524,.022,iron);
    rect(0,2.548,2.965,.264,2.733);
    box(0,2.593,.141,2.956,.245,.15,slate);
    carSign(0,2.564,.222,.419,.141,leds,indicator);
    box(0,2.684,1.381,2.929,.07,2.387,'#9ea8a6');
    for(const s of sides){
      box(s*.797,2.638,1.392,1.049,.032,1.965,'#566771');
      e.light(s*.797,2.615,1.393,.987,1.872,0,Q,'#fff9df');
      for(let j=0;j<8;j++)box(s*.796,2.607,.604+j*.221,.965,.014,.009,'#bcc3ba');
      for(let j=0;j<6;j++)box(s*.127,2.623,.864+j*.145,.112,.053,.029,slate);
    }
    box(0,2.629,1.93,.417,.053,.161,'#6b7478');
  });
  if(!details)e.finish();
  showFloor(f);
  const inside=[cx+1.31*sn,cz+1.31*cs,Math.atan2(-sn,cs)];
  const lateral=p=>(p.x-cx)*cs-(p.z-cz)*sn;
  const depth=p=>(p.x-cx)*sn+(p.z-cz)*cs;
  const inCar=p=>!!p&&Math.abs(lateral(p))<1.353&&depth(p)>.344&&depth(p)<2.421;
  const hw=Math.abs(cs)*.498+Math.abs(sn)*.0385,hd=Math.abs(sn)*.498+Math.abs(cs)*.0385;
  // Retract the two collision ranges when the lift is idle. Route planning
  // can then cross the automatic threshold before a player walks up to it.
  function setOpening(a,occupied,near){
    amount=a;
    mirror.visible=occupied||a>.01;
    for(let i=0;i<2;i++){
      const side=sides[i],o=colliders[i];
      leaves[i].position.x=side*(.5+a*1.026);
      const t=side*(.5+(near?a:1)*1.026);
      o.x=cx+cs*t+sn*.042;o.z=cz-sn*t+cs*.042;
      o.x1=o.x-hw;o.x2=o.x+hw;o.z1=o.z-hd;o.z2=o.z+hd;
      o.bottom=0;o.top=2.445;
    }
    return a;
  }
  return {
    inside,threshold:[cx,cz],
    isInside:inCar,
    indicator:showFloor,
    get opening(){return amount},
    reset(open=false){
      showFloor(f);
      progress=open?1:0;linger=open?.83:0;
      return setOpening(progress,false,false);
    },
    update(p,dt,closing=false){
      const dx=Math.abs(lateral(p)),dz=depth(p);
      const occupied=inCar(p),crossing=dx<1.267&&Math.abs(dz-.042)<.417;
      const near=occupied||crossing||(dx<nearWidth&&dz> -nearDepth&&dz<.425);
      if(near&&!closing)linger=1.087;else linger=Math.max(0,linger-dt);
      const open=crossing||(!closing&&(near||linger>0));
      progress=Math.max(0,Math.min(1,progress+dt*(open?2.14:-2.44)));
      if(crossing)progress=Math.max(progress,.84);
      return setOpening(progress*progress*(3-2*progress),occupied,near||closing);
    }
  };
}


function shell(k,e,f,museum=false){
  const {box,rect,sign,local}=k;
  const h=f===6?4.863:f===4?4.104:ceiling;
  box(0,h+.082,0,22.3,.164,17.3,'#f7f5ec');
  rect(0,0,22.3,17.3,.18,h);
  if(h>ceiling)box(elevatorX,(h+ceiling)*.5,7.614,4.435,h-ceiling,.206,'#e3dacc');
  for(let i=0;i<4;i++){
    const a=i*Q,w=i%2?16.9:21.9,d=i%2?halfW:halfD;
    local(-Math.sin(a)*d,0,-Math.cos(a)*d,a,()=>{
      const ranges=(!museum&&i===2)?
        [[-w*.5-.147,-elevatorX-1.608],[-elevatorX+1.608,w*.5+.147]]:
        [[-w*.5-.147,w*.5+.147]];
      for(const [from,to] of ranges){
        const cx=(from+to)*.5;
        box(cx,h*.5,-.096,to-from,h,.192,'#f9faf8');
        rect(cx,-.096,to-from,.209,h);
        box(cx,.07,.021,to-from,.14,.049,'#62717a');
        box(cx,.158,.02,to-from,.022,.048,'#cdd1d0');
      }
      box(0,h-.074,.13,w,.147,.294,'#d7d7d1');
      box(0,h-.144,.195,w,.041,.195,'#f1f1eb');
      if(i===2||(!museum&&i===0&&f===1)){
        for(const s of sides){
          box(.599*s,1.241,.053,1.2,2.481,.108,iron);
          box(.599*s,1.213,.113,1.064,2.268,.024,'#769098');
          box(.599*s,1.108,.134,1.064,.068,.028,'#edf1e8');
          box(.599*s,.117,.141,1.084,.134,.056,slate);
          box(.156*s,1.161,.229,.036,.872,.041,silver);
          for(const y of [.771,1.54])box(.156*s,y,.172,.028,.035,.105,silver);
          box(1.225*s,1.26,.118,.088,2.521,.182,iron);
          sign(.6*s,1.106,.155,.654,.046,'长 郡 中 学',{bg:null,fg:marine,res:128});
          e.pane(.6*s,1.311,.161,1.056,2.051);
        }
        box(0,2.497,.131,2.533,.101,.21,iron);
        sign(0,museum?2.662:2.779,museum?.261:.035,museum?.862:1.13,museum?.2:.31,'安全出口',{bg:'#087c50',fg:'#f6fff5',border:'#edffea',pad:.148,res:256});
        if(i===0)sign(0,2.155,.169,.918,.255,'北 门',{bg:'#284c61',fg:white,res:236});
        box(-1.66,1.32,.067,.217,.305,.121,'#9e3834');
        box(-1.66,1.36,.137,.109,.137,.021,white);
      }
    });
  }
  if(f===6||f===4)roomCeiling(k,e,h,f===6);
  else for(const x of [-8.49,-3.35,3.35,8.49]){
    for(const z of [-5.42,0,5.42]){
      if(museum){
        for(const s of sides){
          box(x+1.579*s,3.659,z,.077,.096,4.28,'#2e3840');
          box(x,3.66,z+2.112*s,3.22,.101,.067,'#2e3840');
          for(let i=0;i<3;i++){
            const z1=z-1.53+1.528*i, xx=x+1.57*s;
            box(xx,3.558,z1,.064,.152,.056,iron);
            k.cyl(xx+s*.033,3.466,z1,.048,.058,.157,'#43505b',10,0,0,s*.35);
            e.light(xx+s*.059,3.384,z1,.078,.078,0,Q,i%2?'#fff7de':'#fffaf0');
          }
        }
      } else {
        box(x,3.645,z,1.871,.147,.523,'#bbc2c1');
        e.light(x,3.568,z,1.769,.399,0,Q,'#fffaf4');
        for(let n=0;n<6;n++)box(x+(n-2.5)*.28,3.551,z,.012,.027,.385,'#d6dedb');
      }
      box(x,3.71,z+1.15,.637,.025,.485,'#c4c8c6');
      for(let n=0;n<9;n++)box(x,3.69,z+1.15+(n-4)*.047,.531,.024,.015,'#798181');
    }
  }
  const lum=museum?[[0,2.29,-5.37,6],[-2.4,2.12,.61,5]]:
    f===6?[[-3.9,3.125,-5.01,10],[3.66,3.116,-5.007,10]]:[[-5,2.49,-2,8],[5,2.49,-2,8]];
  for(const [x,y,z,intensity] of lum){
    const l=new T.PointLight(museum?0xfff4de:0xfffbf0,intensity,8,1.8);
    l.position.set(x,y,z);k.add(l);
  }
}


// Miniature objects. Local origin is the centre of each plinth or desk.
const pages=Array.from({length:6},(_,i)=>pageDesign(i));
function folder(k,x,y,z,i=4,scale=1,ry=0){
  k.local(x,y,z,ry,()=>{
    const w=.221*scale,d=.306*scale,h=(i<4?.005:.024)*scale;
    k.box(0,h*.5,0,w,h,d,i<4?'#b09468':'#efe3c6');
    if(i>=4)k.box(-.493*w,h*.5,0,.018*scale,h+.001,d+.002,i===4?'#845237':marine);
    k.sign(0,h+.001,0,w,d,pages[i],{res:288,rx:-Q});
  });
}

function camera(k,x,y,z){
  const {box,cyl}=k;
  k.local(x,y,z,-.34,()=>{
    box(0,.095,0,.344,.187,.156,'#383536');
    for(const a of [.012,.17])box(0,a,0,.35,.025,.158,silver);
    box(-.032,.181,0,.139,.067,.115,slate);
    box(-.035,.211,0,.108,.028,.121,silver);
    for(const s of sides)cyl(.121*s,.203,0,.036,.036,.037,iron,14);
    for(const [r,zz,color] of [[.095,.093,silver],[.084,.122,iron],[.085,.15,'#1a252e'],[.084,.173,silver],[.08,.192,'#202830'],[.052,.201,'#1b4656'],[.042,.212,'#273942']]){
      cyl(-.032,.101,zz,r,r,.028,color,20,0,Q);
    }
    cyl(-.048,.119,.227,.012,.012,.004,'#c0dee3',10,0,Q);
    box(.112,.115,.081,.054,.024,.01,brass);
  });
}

function abacus(k,x,y,z){
  const {box,ball,cyl}=k;
  k.local(x,y,z,.106,()=>{
    box(0,.014,0,.601,.026,.31,bark);
    box(0,.03,0,.561,.012,.277,'#4e392e');
    for(const s of sides){
      box(.289*s,.049,0,.023,.088,.31,'#8f4c2d');
      box(0,.049,.145*s,.571,.088,.02,wood);
    }
    box(0,.052,-.043,.569,.079,.017,wood);
    for(let i=0;i<13;i++){
      const xx=.043*(i-6);
      cyl(xx,.06,0,.006,.006,.28,'#d9b690',6,0,Q);
      const n=Math.floor(k.rand()*6);
      for(let j=0;j<7;j++)ball(xx,.06,j<2?-.11+j*.03:-.019+.028*(j-2)+(j-2<n?0:.024),.021,.018,.013,(i+j)%3?'#ad6138':'#8c462d');
    }
  });
}

function bell(k,x,y,z){
  const {cyl,beam,ball,box}=k;
  k.local(x,y,z,.09,()=>{
    for(const s of sides) {
      box(.216*s,.023,0,.075,.046,.271,bark);
      box(.216*s,.27,0,.05,.503,.067,wood);
    }
    box(0,.528,0,.51,.045,.085,bark);
    beam(0,.53,0,0,.412,0,.015,iron);beam(0,.32,0,0,.111,0,.01,brass);
    ball(0,.125,0,.035,.043,.035,brass,1);
    for(const [yy,rt,rb,h,col] of [[.394,.04,.091,.071,'#80523c'],[.29,.088,.122,.148,'#ad783d'],[.19,.122,.152,.057,'#965e35'],[.155,.156,.16,.016,'#d59e5a'],[.34,.095,.099,.015,brass]]){
      cyl(0,yy,0,rt,rb,h,col,22);
    }
    k.sign(0,.262,.117,.081,.076,'郡',{bg:null,fg:'#f7dba0',font:'KaiTi',res:92});
  });
}

function cup(k,x,y,z,s=1,colour='#e1b35e'){
  const {box,cyl,beam}=k;
  const shade=colour===silver?'#8b9ca8':'#ae773d';
  k.local(x,y,z,0,()=>{
    box(0,.034*s,0,.269*s,.068*s,.196*s,'#5e382f');
    box(0,.081*s,0,.244*s,.029*s,.167*s,'#503125');
    box(0,.034*s,.099*s,.177*s,.042*s,.006,brass);
    for(const [yy,rt,rb,h,c] of [[.122,.055,.104,.065,shade],[.2,.034,.034,.12,colour],[.247,.065,.053,.04,shade],
      [.298,.108,.043,.079,colour],[.402,.136,.106,.14,colour],[.472,.15,.15,.022,shade],[.485,.13,.13,.005,'#856345']]){
      cyl(0,yy*s,0,rt*s,rb*s,h*s,c,16);
    }
    for(const side of sides){
      const chain=[[.12,.436],[.19,.453],[.206,.401],[.182,.362],[.115,.314]];
      for(let i=1;i<chain.length;i++){
        const [u,v]=chain[i-1],[a,b]=chain[i];
        beam(u*s*side,v*s,0,a*s*side,b*s,0,.013*s,colour,6);
      }
      if(s>1.1)box(.189*s*side,.279*s,.022,.033*s,.27*s,.009,'#b83537',0,0,.17*side);
    }
  });
}

function medal(k,x,y,z,gold=true) {
  const {cyl,box}=k;
  k.local(x,y,z,0,()=>{
    box(0,.153,0,.259,.302,.048,'#7b2830');
    box(0,.149,.027,.228,.281,.017,'#a13038');
    box(0,.014,.115,.259,.028,.177,'#813238');
    box(0,.031,.115,.228,.012,.147,'#ad4146');
    for(const s of sides)box(.037*s,.227,.047,.046,.142,.01,marine,0,0,-.51*s);
    cyl(0,.126,.051,.092,.092,.018,gold?brass:silver,20,0,Q);
    cyl(0,.126,.067,.079,.079,.018,gold?'#ebca81':'#e2e2de',20,0,Q);
    k.sign(0,.128,.079,.097,.096,'郡',{font:'KaiTi',fg:gold?'#916331':'#576573',bg:null,res:90});
  });
}

function museumCase(k,e,w,d,h,glassHeight,accent,label){
  const {box,rect,sign}=k;
  rect(0,0,w,d,h+glassHeight+.03);
  box(0,.061,0,w-.24,.115,d-.187,iron);
  box(0,h*.5+.014,0,w-.137,h-.09,d-.114,'#e5e4dc');
  box(0,h-.081,0,w-.068,.022,d-.062,accent);
  box(0,h-.045,0,w,.068,d,'#a4a89f');
  box(0,h-.007,0,w-.029,.021,d-.029,'#f2dcb7');
  for(const s of sides){
    const dz=(d-.016)*s*.5,x=(w-.017)*s*.5;
    e.pane(0,h+glassHeight*.5,dz,w,glassHeight,s===1?0:PI);
    e.pane(x,h+glassHeight*.5,0,d,glassHeight,Q*s);
    box(0,h+glassHeight,dz,w,.013,.015,'#9cafad');
    box(x,h+glassHeight,0,.012,.014,d,'#9cafad');
    box(0,h+.034,dz,w,.067,.027,'#a59175');
    e.light(0,h+.047,dz-s*.015,w-.048,.036,0,0,'#fff4c8');
    for(const t of sides)box(x,h+glassHeight*.5,dz*t,.018,glassHeight,.019,'#8a9e9b');
  }
  e.pane(0,h+glassHeight,0,w,d,0,-Q);
  box(0,.408,(d-.095)/2,1.56,.255,.03,accent);
  sign(0,.407,(d-.061)/2,1.479,.183,label,{bg:null,fg:paper,tracking:.16,res:384,pad:.127});
}

function wallDisplay(k,e,i){
  const {box,sign,rect}=k,colour=i%2?amber:marine;
  rect(0,.13,4.223,.276,3.4);
  for(const x of [-2.037,-1.338,1.338,2.037]){
    box(x,1.85,.107,.052,3.7,.064,iron);
    for(const yy of [3.349,1.156])box(x,yy,.155,.121,.096,.065,slate);
  }
  box(0,2.159,.16,3.624,2.271,.08,'#aeb6b7');
  box(0,2.158,.205,3.609,2.254,.036,white);
  sign(0,2.158,.225,3.573,2.204,board(i),{res:946});
  box(0,1.271,.252,3.607,.048,.101,'#b3935e');
  e.light(0,1.245,.252,3.502,.089,0,Q,'#fff6b6');
  k.local(0,0,.668,0,()=>{
    museumCase(k,e,4.3,.859,.791,.415,colour,
      ['启蒙教具','弦歌 · 校歌','六十年代的纸页','老校门重立','百廿纪念','《澄池》与社稿'][i]);
    const y=.795;
    for(let j=0;j<5;j++){
      const xx=(j-2)*.768;
      if(i===0&&j===1)abacus(k,xx,y,-.061);
      else if(i===1&&j===3||i===3&&j===0||i===5&&j===3)camera(k,xx,y,-.1);
      else if(i===4&&j===2)medal(k,xx,y,-.125);
      else if(i===3&&j===2||i===4&&j===0||i===5&&j===1) {
        k.box(xx,y+.163,-.127,.557,.321,.035,'#855d42');
        sign(xx,y+.163,-.108,.523,.288,artwork(486,263,(c,w,h)=>etching(c,0,0,w,h,i===3?0:i===4?2:1,i===3)),{res:448});
      }else if(i===1&&j<3){
        k.box(xx,y+.021,0,.356,.037,.459,'#bf9d78');
        sign(xx,y+.041,0,.345,.451,songSheet[j],{res:336,rx:-Q});
      }else{
        const n=i===2?[0,3,1,2,3][j]:i===5||i===4&&j%2?5:4;
        const count=n<4?1:1+(j+i)%3;
        for(let r=0;r<count;r++)folder(k,xx,y+.031*r,-.03,n,1.31,.061*(r-1));
      }
      k.box(xx,y+.022,.279,.253,.041,.071,'#efe4ce');
      const tags=[
        ['书册','木算盘','书册','书册','书册'],
        ['校歌','旋律节选','唱歌课','相机','资料册'],
        ['录取通知书','学期成绩单','初中毕业证','高中毕业证','学期成绩单'],
        ['相机','资料册','校门图','资料册','资料册'],
        ['校门图','《澄池》','纪念章','《澄池》','资料册'],
        ['《澄池》','澄池图','《澄池》','相机','《澄池》']
      ];
      k.sign(xx,y+.044,.279,.247,.064,tags[i][j],{rx:-Q,bg:'#f6e8cb',fg:'#684c33',res:128});
    }
  });
}

const songSheet=[0,1,2].map(i=>artwork(345,451,(c,w,h)=>{
  fill(c,'#e9d4b0',0,0,w,h);
  c.lineWidth=2;c.strokeStyle='#986845';c.strokeRect(13,13,319,425);
  text(c,['长 郡 校 歌','旋 律 节 选','郡 园 弦 歌'][i],172.5,65,32,'#7e443b',brush,700,'center');
  if(i===1){
    // Pitch contours for the first four bars of the game's arrangement.
    text(c,'1 = F      4/4',37,117,20,'#705848',serif);
    ['33212--0','2-5-5-5-','6-532--0','33212320'].forEach((s,row)=>{
      const y=159+row*63;
      fill(c,'#ad9471',31,y+29,283,1);fill(c,'#705848',31,y-5,1,35);
      for(let n=0;n<8;n++){
        const x=50+n*35,t=s[n],level=Number(t);
        text(c,t,x,y+43,16,'#705848',serif,600,'center');
        if(level>0)oval(c,x,y+29-level*5,5,4,'#7e443b');
      }
    });
  }else{
    etching(c,34,129,277,181,i===0?0:3,true);
    text(c,i===0?'一 九 一 二':'长 郡 中 学',172.5,374,24,'#705848',serif,600,'center');
  }
}));


const sandMap=artwork(1070,1455,(c)=>{
  c.scale(5,5);c.translate(157,277);
  fill(c,'#8ab075',-157,-277,214,291);
  const rnd=randomStream(1904);
  for(let i=0;i<1350;i++)oval(c,rnd()*214-157,rnd()*291-277,.4+1.2*rnd(),.6+rnd(),i%2?'#d3d78438':'#36574031');
  function road(pts,w){
    line(c,pts,w+2,'#dfdecc');line(c,pts,w,'#575d63');
    c.setLineDash([3,2]);line(c,pts,.27,'#f5e4bf');c.setLineDash([]);
  }
  road([[0,14],[0,-119]],8.6);
  road([[-45,-258],[-45,-119],[31,-119]],7.6);
  road([[-145,-99],[-53,-99],[-53,-119],[-45,-119]],5);
  road([[-143,-123],[-53,-123],[-53,-108]],4);
  road([[-51,-84],[-51,-70],[1,-70]],4);
  road([[-138,-140],[-139,-205],[-47,-205]],4);
  road([[-82,-197],[-82,-119]],3);
  for(const x of [-38,-18]){
    fill(c,'#b96b4c',x-9,-114,18,34);
    c.strokeStyle=paper;c.lineWidth=.25;c.strokeRect(x-8,-113,16,32);
    line(c,[[x-8,-97],[x+8,-97]],.29,paper);
    c.beginPath();c.arc(x,-97,3.3,0,PI*2);c.stroke();
    for(const z of [-113,-87])c.strokeRect(x-2.7,z,5.4,6);
  }
  for(let i=0;i<=6;i++){
    const radius=29.66-1.22*i;
    c.beginPath();
    c.arc(-3,-231,radius,-PI,0);c.arc(-3,-163,radius,0,PI);
    c.closePath();c.fillStyle=i===6?'#589251':'#467fba';c.fill();
    c.lineWidth=.13;c.strokeStyle='#e7f2ed';c.stroke();
  }
  for(let i=0;i<6;i++)fill(c,'#79ad5d',-22.5,-228+i*10,39,5);
  c.strokeStyle='#f6ffe3';c.lineWidth=.35;c.strokeRect(-22.5,-228,39,62);
  line(c,[[-22.5,-197],[16.5,-197]],.36,paper);
  c.beginPath();c.arc(-3,-197,6.2,0,PI*2);c.stroke();
  for(const z of [-228,-177])c.strokeRect(-14,z,22,11);
  oval(c,-103.46,-162,21.58,5.8,'#f4e2b2');oval(c,-103.46,-162,20.27,4.67,'#5eabb0');
  for(let i=0;i<8;i++)oval(c,-115.9+i*.35,-166+i*1.07,.57,.39,white);
  for(const [x,z,label] of [[-20,-74,'篮球场'],[-3,-211,'运动场'],[-115,-158,'澄池'],[-17,-38,'教学区'],[31,-66,'生活区'],[0,10,'南 门']]){
    text(c,label,x,z,3.75,white,type,700,'center');
  }
  line(c,[[42,-263],[42,-248]],.75,paper);
  line(c,[[40,-258],[42,-264],[44,-258]],.67,paper);
  text(c,'北',42,-244,4,paper,type,700,'center');
});
function campusModel(k,e){
  const {box,ball,cyl,sign,rand}=k;
  museumCase(k,e,3.109,4.172,.773,.548,marine,'学院街 · 郡园沙盘');
  const scale=.013,ground=.826;
  box(0,.798,0,2.85,.049,3.833,bark);
  sign(0,ground,0,214*scale,291*scale,sandMap,{res:1260,rx:-Q});
  const X=x=>(x+50)*scale,Z=z=>(z+131.5)*scale;
  for(const [x,z,w,d,name] of blocks){
    const gym=name==='体育馆',high=name==='学生公寓',museum=name==='校史馆';
    const n=gym?3:high?12:name.includes('食堂')?5:6,pitch=high?.035:.043;
    const width=w*scale,depth=d*scale,xx=X(x),zz=Z(z),top=ground+n*pitch;
    const wall=museum?'#7f929e':'#f7dfb7';
    const trim=museum?'#a4b5be':'#efe6cc';
    box(xx,(top+ground)*.5,zz,width,top-ground,depth,wall);
    for(let j=0;j<n;j++){
      box(xx,ground+pitch*(j+.51),zz,width+.002,pitch*.61,depth+.002,gym?'#427d9e':'#516e7d');
      box(xx,ground+pitch*(j+.925),zz,width+.009,.007,depth+.014,trim);
    }
    for(let j=0;j<=w;j+=5)box(xx-width*.5+j*scale,(top+ground)*.5,zz,.008,top-ground,depth+.009,trim);
    box(xx,top+.008,zz,width+.013,.016,depth+.014,gym?'#5c87a3':museum?'#667986':'#d6cbc1');
    if(w>=15){
      box(xx+.014,top+.033,zz+.012,.083,.039,.055,'#ece2cd');
      box(xx+.014,top+.056,zz+.012,.085,.009,.061,'#7e8c8f');
    }
  }
  for(const s of sides){
    box(X(s*6),ground+.04,Z(0),.03,.08,.074,slate);
    for(let i=0;i<12;i++){
      const x=X(s*6.6),z=Z(-11-i*8.95);
      cyl(x,ground+.042,z,.005,.011,.084,bark,5);
      ball(x,ground+.112,z,.037,.052,.046,i%3?'#547b3b':'#7d9849',1);
    }
  }
  box(X(0),ground+.091,Z(0),.201,.027,.053,slate);
  for(const [x,points] of [[-7.017,[23.58,29.63,36.74,44.33,52.31,63.88,76.39,85.65]],
    [4.581,[26.57,30.06,57.14]],[4.194,[66.13,73.08,96.88]]]){
    for(const z of points){
      box(X(x),ground+.011,Z(-z),.013,.022,.013,'#93483e');
      ball(X(x),ground+.027,Z(-z),.007,.008,.006,'#53452f');
    }
  }
  for(const x of [-38,-18])for(const s of sides){
    const z=-97+s*13.2;
    box(X(x),ground+.022,Z(z),.006,.045,.006,'#3f6891');
    box(X(x),ground+.049,Z(z),.031,.019,.004,paper);
  }
  for(const s of sides)box(X(-3),ground+.018,Z(-197+31*s),.114,.036,.027,white);
  for(const [x,z,dx,dz,n] of [[-39,-128,0,-6,22],[34,-131,0,-6,20],[-142,-111,0,-6,23],[-133,-204,5,0,15],[-86,-156,-3,0,13],[-50,-3,4,0,10]]){
    for(let i=0;i<n;i++)ball(X(x+dx*i),ground+.045,Z(z+dz*i),.029,.043+.03*rand(),.034,i%2?'#789d50':'#678946');
  }
  for(const s of sides) {
    cyl(X(-102.44+s*1.49),ground+.019,Z(-167.21),.003,.003,.038,bark,7);
    box(X(-70+s*2.65),ground+.027,Z(-162),.01,.054,.011,silver);
  }
  for(let j=-4;j<5;j++){
    box(X(-98),ground+.007+.005*(1-(j/4)**2),Z(-161.75+j*1.09),.037,.009,.015,wood);
    box(X(-70+j*.61),ground+.049+.013*(1-(j/4)**2),Z(-162),.009,.013,.013,white);
  }
  cyl(X(-102.44),ground+.045,Z(-167.21),.004,.035,.019,iron,6);
}

function honours(k,e,title){
  const {box,sign,rect}=k;
  rect(0,.511,4.754,.994,3.32);
  box(0,1.591,.118,4.719,3.139,.198,'#93684e');
  box(0,1.678,.219,4.61,2.751,.046,'#b38e65');
  for(let i=-17;i<=17;i++)box(.129*i,1.669,.243,.008,2.734,.01,'#977954');
  for(const s of sides) {
    box(s*2.327,1.583,.491,.093,3.155,.923,'#dfded6');
    box(s*2.326,1.601,.958,.064,3.15,.02,slate);
  }
  box(0,.219,.56,4.656,.419,.785,slate);
  for(const y of [.488,1.299,2.121,2.901]) {
    box(0,y,.591,4.621,.072,.724,'#e9e5d6');
    box(0,y,.948,4.659,.06,.034,'#dab567');
    e.light(0,y-.039,.827,4.467,.071,0,Q,'#fff4d2');
  }
  box(0,3.091,.521,4.743,.291,.929,marine);
  sign(0,3.089,.993,1.808,.179,title,{bg:null,fg:paper,tracking:.3,res:400});
  for(let row=0;row<3;row++){
    const y=[.525,1.336,2.158][row];
    for(let j=-3;j<=3;j++){
      const xx=.626*j;
      if((j+row+3)%3===1)medal(k,xx,y,.451,!!j);
      else cup(k,xx,y,.593,.932+.35*k.rand(),(j+row)%2?'#edbb61':silver);
    }
  }
  for(const x of [-1.541,0,1.541]) {
    e.pane(x,1.689,.982,1.527,2.465);
    for(const s of sides)box(x+.764*s,1.688,.976,.014,2.485,.02,silver);
  }
}

function seat(k,x,z){
  k.local(x,0,z,0,()=>{
    k.rect(0,0,2.676,.746,.49);
    for(const xx of [-.993,.993]){
      k.box(xx,.217,0,.103,.434,.61,iron);
      k.box(xx,.053,0,.146,.101,.695,'#394249');
    }
    k.box(0,.386,0,2.614,.111,.664,bark);
    for(let n=-3;n<4;n++)k.box(0,.456,n*.104,2.671,.054,.096,n%2?'#b57e54':'#c49065');
  });
}

function centrepiece(k,e){
  const {box,sign,rect}=k;
  rect(0,.284,8.097,.62,3.35);
  box(0,1.77,.129,8.43,3.49,.236,'#293c4c');
  for(let i=-42;i<=42;i++)box(i*.099,1.77,.28,.049,3.438,.084,i%3?'#997050':'#ae7d54');
  box(0,1.862,.391,7.993,2.949,.193,'#152c3e');
  box(0,1.862,.492,7.887,2.857,.032,brass);
  sign(0,1.862,.516,7.83,2.789,FRONT,{res:1638});
  box(0,.165,.35,8.319,.325,.614,slate);
  e.light(0,.312,.658,8.14,.022);
}

function museumVestibule(k,e){
  const {box,rect,sign,local}=k;
  // Crop the four glazed panels out of one continuous view of the courtyard.
  const view=(x,y,w,h)=>(c,W,H)=>{
    c.save();
    c.translate((.5-(x+2.7)/w)*W,(.5-(3.45-y)/h)*H);
    outlooks[2](c,5.4*W/w,3.45*H/h);
    c.restore();
  };
  // Seen through the glass entrance in the 120th-anniversary alumni visit:
  // narrow black mullions and reading ledge on the left, hanging panels right.
  local(0,0,halfD,PI,()=>{
    box(0,3.119,.125,2.628,.748,.184,'#2b3d4f');
    sign(0,3.193,.225,2.343,.372,'长郡中学校史馆',{bg:null,fg:paper,font:'STXingkai',tracking:.082,res:532});
    sign(0,2.927,.227,2.135,.099,'HISTORY MUSEUM OF CHANGJUN HIGH SCHOOL',{bg:null,fg:white,font:'Arial',res:488});
    for(const s of sides){
      const x=s*1.997;
      box(x,1.794,.081,1.386,3.39,.083,iron);
      sign(s*.599,1.213,.129,1.059,2.263,view(s*.599,1.213,1.059,2.263),{res:365});
      sign(x,1.794,.137,1.29,3.253,view(x,1.794,1.29,3.253),{res:451});
      e.pane(x,1.806,.171,1.308,3.226);
      for(const u of [-.657,0,.657])box(x+u,1.784,.184,.054,3.386,.08,'#344751');
      for(const y of [.189,2.54,3.46])box(x,y,.182,1.393,.071,.085,iron);
    }
  });
  local(-1.799,0,5.965,Q,()=>{
    rect(0,0,4.976,.137,3.675);
    for(let j=-2;j<=2;j++)box(j*1.22,1.795,0,.051,3.592,.074,'#32404b');
    for(const y of [.067,.241,2.575,3.562])box(0,y,0,4.932,.065,.081,iron);
    e.pane(0,1.867,0,4.863,3.411);
    box(0,.9,.267,3.53,.089,.553,white,0,-.154);
    rect(0,.252,3.593,.615,.983);
    for(const x of [-1.464,0,1.464])box(x,.444,.188,.053,.845,.083,iron);
    for(let j=-4;j<=4;j++){
      const x=.373*j;
      box(x,.957,.253,.302,.022,.322,'#e4d2af',0,-.142);
      sign(x,.971,.252,.289,.312,pages[j%2===0?4:5],{res:136,rx:-Q-.142});
    }
  });
  local(1.62,0,5.798,-Q,()=>{
    const width=4.427;
    rect(0,0,width,.161,3.46);
    for(const x of [-2.172,-.017,2.172]){
      box(x,1.699,0,.062,3.398,.091,iron);
      box(x,3.402,0,.079,.026,.122,slate);
    }
    for(const s of sides){
      const x=s*1.091;
      box(x,1.698,0,2.066,2.27,.111,'#e8e9e7');
      box(x,.113,0,2.112,.085,.097,iron);
      box(x,2.827,0,2.085,.043,.124,slate);
      const story=artwork(560,608,(c,w,h)=>{
        fill(c,'#fffdf6',0,0,w,h);fill(c,s<0?amber:marine,0,0,w,8);
        text(c,s<0?'澄池旧匾':'郡园初识',42,66,46,ink,brush,500);
        fill(c,amber,40,111,102,4);
        etching(c,41,151,478,268,s<0?0:3,s<0);
        const rows=s<0?['一百一十周年时，澄池畔重新竖起','“长沙府中学堂”牌匾。']:['从学院街走进南门口校区。','沿院士路，一路都是熟悉的树影。'];
        rows.forEach((v,i)=>text(c,v,43,466+i*43,24,ink,type,500,'left',469));
        text(c,'长沙市长郡中学  ·  校史陈列',43,573,16,marine,type,600);
      });
      for(const side of sides)sign(x,1.688,side*.058,2.031,2.214,story,{res:596,ry:side<0?PI:0});
    }
  });
  for(const x of [-1.335,1.319]){
    box(x,3.644,5.709,.058,.087,5.201,iron);
    for(let j=0;j<4;j++){
      const z=3.868+j*1.266;
      k.cyl(x,3.513,z,.043,.051,.196,iron,10);
      e.light(x,3.408,z,.068,.068,0,Q,'#fff8dc');
    }
  }
}

function gallery(k,e){
  const {local,box,sign}=k;
  museumVestibule(k,e);
  local(0,0,-halfD,0,()=>centrepiece(k,e));
  for(const side of sides){
    local(side*7.072,0,-halfD,0,()=>honours(k,e,side===1?'体艺风采':'学科竞赛'));
    const east=side===1;
    for(let j=0;j<3;j++)local(side*halfW,0,side*(j-1)*5.079,-side*Q,()=>wallDisplay(k,e,j+(east?3:0)));
    seat(k,side*4.014,4.669);
    potted(k,side*10.199,7.734);
    potted(k,side*10.199,-7.735,1.52);
  }
  local(3.591,0,-1.604,0,()=>campusModel(k,e));
  local(-3.785,0,-1.634,0,()=>{
    museumCase(k,e,2.857,1.216,.826,.684,marine,'上课铃 · 旧时课堂');
    bell(k,0,.829,0);abacus(k,-.81,.829,-.086);
    folder(k,.813,.829,-.062,4,1.773,-.21);
    for(const x of [-.84,0,.84]){
      box(x,.859,.411,.293,.053,.11,'#c6af8d');
      sign(x,.89,.411,.274,.092,x<0?'算盘':x===0?'铜铃':'校史资料',{rx:-Q,bg:paper,fg:ink,res:128});
    }
  });
  for(const side of sides)local(side*5.683,0,halfD,PI,()=>{
    box(0,1.863,.06,5.482,2.562,.12,bark);
    box(0,1.863,.128,5.403,2.487,.032,'#f2e8cd');
    sign(0,1.877,.148,5.07,2.226,artwork(1280,566,(c,w,h)=>etching(c,0,0,w,h,side===1?1:0,side<0)),{res:982});
  });
  return {
    npcs:[[-7.973,.251,-Q],[7.867,4.231,Q],[-3.992,-5.407,0],[5.966,-1.269,-Q]],
    spots:[
      {x:-7.984,z:-4.836,label:'读老成绩单',text:'2019 年，一位校友把珍藏了 58 年的一批资料捐给母校。录取通知书、成绩单，还有 1961 年的初中毕业证和 1964 年的高中毕业证，一共 15 件。'},
      {x:-3.786,z:-.084,label:'看看旧式铜铃',text:'想象一下，整座校园只靠一只铜铃报时。那时候的课间，大概也过得飞快。'},
      {x:3.62,z:1.488,label:'看郡园沙盘',text:'从南门沿院士路向前，到篮球场尽头往左拐。找到蓝色跑道了吗？澄池藏在田径场另一侧的教学楼旁。'},
      {x:8.589,z:5.073,label:'翻阅《澄池》',text:'澄池给了文学社一个名字。有人写放学时的学院街，有人把一整个夏天写进了池边的树影里。'}
    ]
  };
}


export function buildMuseum(k,floor=1,variant=0){
  const e=makeDetails(k);
  shell(k,e,1,true);
  const data=gallery(k,e);
  floorTile(k,false);
  e.finish();
  return {w:21.9,d:16.9,spawn:[0,4.96,0],exit:[0,7.34],stairs:null,...data};
}


// Office building. Its public reception, meeting room on the fourth floor
// and large hall on the sixth are documented. Room divisions, interior
// decoration and the study rooms on the other levels are interpretations.
const leather='#414956', seatFabric='#30728a', pear='#b18a68', walnut='#884f37';
// The gallery sits near the gate. Office windows look across the teaching
// blocks or over the track. A different crop is used on every exterior face.
const outlooks=[0,1,2].map(view=>artwork(980,500,(c,w,h)=>{
  const rand=randomStream(176+view);
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#6ba9db');sky.addColorStop(.53,'#d6eced');sky.addColorStop(1,'#c2ddbb');
  fill(c,sky,0,0,w,h);
  for(let i=0;i<28;i++)oval(c,rand()*w,rand()*140,35+90*rand(),6+22*rand(),'#fbfeffe0');
  for(let j=0;j<11;j++){
    const x=j*90-32,y=141-72*rand();
    fill(c,'#b0c3c8',x,y,116,224);
    for(let u=0;u<5;u++)for(let n=0;n<10;n++)fill(c,'#839faa',x+7+16*u,y+8+16*n,9,9);
  }
  const base=[24,138,68][view];
  for(let block=-1;block<=1;block++){
    const x=block*654+view*155-53,y=base+Math.sin(block+view)*18;
    fill(c,'#e6d7b9',x,y,632,417);fill(c,'#5a7f93',x-7,y-5,647,11);
    for(let level=0;level<6;level++){
      const yy=y+11+level*67;
      fill(c,'#849eaa',x,yy,632,48);
      for(let j=0;j<10;j++){
        const u=x+6+62*j;
        fill(c,'#405d6d',u,yy+3,54,37);
        for(let n=0;n<4;n++)fill(c,rand()>.52?'#60859b':'#89a5b3',u+2+n*13,yy+6,11,22);
        fill(c,'#f6edd6',u-5,yy-2,7,62);
      }
      fill(c,'#ebdfcd',x,yy+46,632,13);fill(c,'#789aab',x,yy+58,632,4);
      for(let n=0;n<69;n++)fill(c,'#b6ced2',x+n*9.2,yy+32,1.9,13);
      fill(c,'#c4dbd8',x,yy+31,633,3);
    }
  }
  if(view===1){
    fill(c,'#599762',0,338,w,h-338);
    for(let j=0;j<6;j++){
      fill(c,'#6097c8',0,357+16*j,w,16);fill(c,'#c2e1e5',0,357+16*j,w,1);
    }
  }
  for(let i=0;i<32;i++){
    const x=i*36-14,y=263+61*rand()+129*Math.sin(i*.176+view*.25),r=55+42*rand();
    line(c,[[x-4,531],[x,y+66],[x-23,y+14]],11,'#585d42');
    for(let j=0;j<44;j++){
      const dx=rand()*r*2-r,dy=rand()*r*1.24-.62*r;
      const green=['#5c8049','#56805c','#496d46','#3e684d','#608955'][Math.floor(rand()*5)];
      oval(c,x+dx,y+dy,16+rand()*31,19+rand()*22,green);
      for(let n=0;n<8;n++)oval(c,x+dx+rand()*64-32,y+dy+rand()*39-33,4+rand()*11,5+rand()*5,n%3?'#84aa6599':'#43724691');
    }
  }
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff9e49f');g.addColorStop(.6,'#fffee635');g.addColorStop(1,'#e5ebbf9f');
  fill(c,g,0,0,w,h);
}));
function windowBay(k,e,x,z,ry,width=4.36,offset=0){
  const {box,sign,local}=k;
  local(x,0,z,ry,()=>{
    const y=2.09,h=2.219;
    box(0,y,.048,width+.095,h+.129,.086,iron);
    sign(0,y,.098,width,h,outlooks[ry===0?2:x>0?1:0],{res:796});
    for(const u of [-.5,-.25,0,.25,.5]){
      box(u*width,y,.135,.069,h+.096,.116,'#e8e9df');
      box(u*width+.03,y,.193,.011,h,.009,slate);
    }
    for(const yy of [y-.5*h,y+.5*h,2.648])box(0,yy,.133,width,.071,.114,'#e7e6db');
    e.pane(0,y,.214,width-.051,h-.051);
    box(0,.911,.153,width+.234,.082,.32,'#d4c9b6');
    box(0,3.269,.165,width+.149,.128,.239,'#a4adb0');
    for(let i=0;i<6+offset;i++)box(0,3.138-i*.066,.246,width-.048,.02,.084,'#faf8e9',0,.39);
    for(const s of sides)box(s*(width*.5-.126),2.606,.242,.012,1.187,.012,'#aaafa8');
    for(let i=0;i<6;i++){
      const dx=i*.061;
      box(width*.5-dx,2.089,.311+i%2*.073,.074,2.39,.099,i%2?'#a3b8bf':'#c4d1d2');
    }
  });
}

function meetingSlide(topic,subtitle,scene=1){
  return artwork(1100,430,(c,w,h)=>{
    fill(c,'#fdfcf6',0,0,w,h);
    etching(c,521,0,579,430,scene);
    const g=c.createLinearGradient(400,0,1050,0);
    g.addColorStop(0,'#fdfcf6');g.addColorStop(.3,'#fdfcf6');g.addColorStop(1,'#fdfcf612');fill(c,g,400,0,700,h);
    fill(c,marine,0,0,w,9);fill(c,marine,0,392,w,38);fill(c,amber,0,388,w,5);
    text(c,'长沙市长郡中学',58,66,26,marine,serif,700);
    fill(c,'#d3a662',59,112,99,5);
    text(c,topic,55,195,61,ink,serif,800,'left',632);
    text(c,subtitle,61,298,29,'#37667c',type,500,'left',558);
    text(c,'朴  实  沉  毅',66,411,20,paper,brush,600);
  });
}
function screen(k,e,x,z,w,topic,sub,scene=1){
  const {box,rect,sign}=k,h=Math.min(2.398,w*.391);
  k.local(x,0,z,0,()=>{
    rect(0,.152,w+.262,.348,3.267);
    box(0,1.937,.092,w+.26,h+.237,.183,'#202935');
    box(0,1.937,.191,w+.142,h+.131,.042,'#3f4a54');
    box(0,1.937,.218,w+.107,h+.089,.025,'#121e2a');
    sign(0,1.937,.237,w,h,meetingSlide(topic,sub,scene),{res:1240});
    box(.21*w,1.92-h*.5-.069,.224,.104,.034,.01,'#1c2b34');
    e.light(.21*w,1.92-h*.5-.069,.233,.021,.013,0,0,'#71f299');
    for(const s of sides) {
      const a=(w*.5+.578)*s;
      box(a,2.673,.29,.345,.838,.317,iron);
      box(a,2.678,.458,.316,.789,.024,'#1e2732');
      for(const yy of [2.472,2.892]){
        k.cyl(a,yy,.478,.125,.125,.023,'#42484e',18,0,Q);
        k.cyl(a,yy,.493,.091,.093,.021,'#253545',16,0,Q);
        k.cyl(a,yy,.507,.038,.056,.013,'#3f4a56',12,0,Q);
      }
    }
  });
}

function wallClock(k,x,z,ry){
  const {cyl,box,sign}=k;
  k.local(x,2.62,z,ry,()=>{
    cyl(0,0,.048,.3,.3,.092,walnut,32,0,Q);
    cyl(0,0,.098,.28,.28,.015,brass,32,0,Q);
    cyl(0,0,.116,.266,.266,.021,paper,32,0,Q);
    for(let j=0;j<12;j++){
      const a=j*Q/3,cos=Math.cos(a),sin=Math.sin(a);
      box(.244*sin,.244*cos,.13,.011,.026,.006,bark,0,0,-a);
      sign(.202*sin,.202*cos,.136,.068,.05,j||12,{bg:null,fg:ink,res:64});
    }
    box(.003,.111,.145,.011,.208,.008,iron,0,0,-.04);
    box(-.061,-.03,.154,.017,.141,.009,iron,0,0,-1.19);
    box(.034,-.068,.163,.006,.223,.008,'#8c463b',0,0,.467);
    cyl(0,0,.174,.025,.025,.017,brass,12,0,Q);
  });
}

function tea(k,x,y,z){
  k.local(x,y,z,0,()=>{
    k.cyl(0,.008,0,.084,.066,.015,'#e2dbd2',12);
    k.cyl(0,.071,0,.056,.049,.121,white,14);
    k.cyl(0,.131,0,.061,.06,.018,'#e7e4de',14);
    k.cyl(0,.147,0,.017,.021,.025,white,12);
    k.cyl(0,.076,0,.057,.057,.006,marine,14);
    for(const yy of [.041,.109])k.beam(.044,yy,0,.087,yy,0,.007,white,5);
    k.beam(.087,.041,0,.087,.109,0,.008,white,5);
  });
}
function bottle(k,x,y,z){
  k.cyl(x,y+.086,z,.037,.042,.172,'#aed5dc',10);
  k.cyl(x,y+.187,z,.017,.038,.035,'#e5f3eb',10);
  k.cyl(x,y+.216,z,.02,.02,.026,'#2f7c9a',12);
  k.cyl(x,y+.096,z,.04,.042,.063,'#2780a1',10);
  k.cyl(x,y+.108,z,.041,.041,.011,'#e7f1ee',10);
}
function microphone(k,x,y,z){
  k.local(x,y,z,0,()=>{
    k.box(0,.021,0,.164,.042,.127,iron);
    k.box(.047,.046,.017,.028,.01,.025,'#5eaf89');
    k.beam(0,.031,-.038,0,.301,.028,.01,iron);
    k.beam(0,.301,.028,0,.342,.169,.01,iron);
    k.beam(0,.342,.169,0,.359,.225,.02,'#2a333f');
    k.beam(0,.342,.158,0,.345,.174,.013,'#c94b46');
  });
}

const fastNotes=artwork(250,309,(c,w,h)=>{
  fill(c,'#fffdf1',0,0,w,h);
  text(c,'研 修 笔 记',125,32,16,ink,serif,600,'center');fill(c,'#b35447',17,53,215,1.7);
  for(let i=0;i<13;i++)fill(c,'#c9d4d2',17,68+i*18,215,1);
  const rnd=randomStream(222);
  for(let i=0;i<6;i++)for(let j=0;j<14;j++){
    const x=19+14*j,y=79+18*i;
    line(c,[[x,y],[x+3,y-rnd()*7],[x+6,y+rnd()*4],[x+11,y-rnd()*3]],1.6,'#567299');
  }
});
function notepad(k,x,y,z,ry=0){
  k.local(x,y,z,ry,()=>{
    k.box(0,.011,0,.233,.022,.286,'#c5b18e');
    k.sign(0,.023,0,.23,.284,fastNotes,{rx:-Q,res:228});
    k.beam(.081,.033,-.076,.037,.033,.092,.006,ink);
    k.beam(.036,.033,.093,.034,.033,.101,.004,brass);
  });
}

function chair(k,x,z,ry,deluxe=false,fabric=seatFabric){
  const {box,cyl,beam}=k;
  k.local(x,0,z,ry,()=>{
    k.rect(0,0,.579,.61,deluxe?1.153:.917);
    if(deluxe){
      cyl(0,.253,0,.044,.054,.384,iron,10);
      for(let j=0;j<5;j++){
        const a=j*2*PI/5,xx=.277*Math.sin(a),zz=.277*Math.cos(a);
        beam(0,.128,0,xx,.069,zz,.027,'#90999c',6);
        cyl(xx,.047,zz,.04,.041,.063,iron,8,a,Q);
      }
      for(const side of sides){
        box(side*.275,.544,0,.028,.231,.057,slate);
        box(side*.275,.659,0,.051,.042,.357,iron);
      }
    } else {
      for(const side of sides)for(const end of sides)box(side*.215,.232,end*.21,.039,.459,.039,slate);
    }
    box(0,.426,0,.531,.073,.483,iron);
    box(0,.482,0,.531,.084,.471,fabric);
    const y=deluxe?.822:.731,h=deluxe?.625:.375;
    box(0,y,.244,.508,h,.08,iron,0,.1);
    box(0,y+.013,.217,.467,h-.012,.106,fabric,0,.098);
    box(0,y-.015,.164,.415,.018,.029,deluxe?'#6c7784':slate,0,.099);
    if(deluxe)box(0,y+.159,.184,.39,.113,.078,fabric,0,.09);
  });
}

function wallPanel(k,x,z,ry,w,h=3.481){
  k.local(x,0,z,ry,()=>{
    k.box(0,h*.5,.064,w,h,.128,'#804f38');
    for(let i=0,n=Math.floor(w/.397);i<n;i++){
      const u=(i+.5)*w/n-w*.5;
      k.box(u,h*.5,.149,w/n-.013,h-.023,.048,i%2?'#ae7651':'#ae7751');
    }
    for(const yy of [.118,h-.109])k.box(0,yy,.182,w,.029,.023,'#d9b075');
  });
}

function shelf(k,e,x,z,ry,w=3.34,archive=false){
  const {box,sign,rand,rect}=k;
  k.local(x,0,z,ry,()=>{
    const tint=archive?'#80909b':'#956142',over=archive?'#ced7d6':'#c0966d';
    rect(0,.286,w,.569,2.583);
    box(0,1.271,.073,w,2.542,.135,tint);
    for(const s of sides)box(s*(w*.5-.025),1.265,.306,.05,2.53,.498,over);
    box(0,.059,.296,w,.11,.506,iron);
    const n=Math.max(2,Math.round(w/1.07)),unit=(w-.061)/n;
    for(let i=0;i<n;i++){
      const xx=unit*(i-(n-1)*.5);
      box(xx, .393,.308,unit-.024,.532,.434,over);
      box(xx,.578,.541,.197,.016,.028,iron);
      box(xx-unit*.5,1.29,.302,.044,2.432,.496,over);
      for(let j=0;j<4;j++){
        const y=.722+j*.434;
        box(xx,y-.027,.304,unit-.005,.05,.492,over);
        const count=archive?7:12;
        const pitch=(unit-.115)/count,part=Math.floor(rand()*3);
        for(let l=0;l<count-part;l++){
          const px=xx+(l-(count-1)*.5)*pitch;
          const d=archive?.341:.304+.06*rand(),h=archive?.363:.27+.114*rand();
          const bm=archive?(l%3?'#ccab7a':'#d6c49a'):[marine,'#8f4742','#516369','#375f63','#cab890','#d1d5ca'][Math.floor(rand()*6)];
          box(px,y+h*.5,.344,pitch-.008,h,d,bm);
          box(px,y+.703*h,.345+.5*d,pitch*.71,.077,.007,'#ede3bf');
          if(archive)sign(px,y+.707*h,.352+.5*d,pitch*.66,.062,String(1904+10*((i*4+j)%12)),{fg:ink,bg:null,res:64});
          else box(px,y+.707*h,.351+.5*d,pitch*.41,.011,.006,ink);
          if(archive)box(px,y+.095,.345+.5*d,pitch*.33,.024,.011,'#6f5237');
        }
      }
      if(archive) {
        e.pane(xx,1.588,.569,unit-.056,1.699);
        box(xx+unit*.5-.082,1.371,.579,.022,.266,.039,silver);
      }
    }
    box(0,2.476,.312,w+.022,.059,.535,over);
    box(0,2.552,.303,w+.053,.104,.551,tint);
    sign(0,2.549,.581,1.351,.08,archive?'分 年 编 目':'教 研 资 料',{bg:null,fg:white,res:256});
  });
}


function workSurface(k,w,d,h=.77,top=pear){
  const {box}=k;
  k.rect(0,0,w,d,h);
  box(0,h-.061,0,w-.052,.06,d-.037,walnut);
  box(0,h-.022,0,w,.044,d,top);
  for(const s of sides){
    box(s*(w-.219)*.5,h*.471,0,.066,h*.929,d-.126,iron);
    box(s*(w-.219)*.5,.047,0,.116,.084,d-.052,'#7b888c');
  }
}
const researchScreen=artwork(430,262,(c,w,h)=>{
  fill(c,'#2f5067',0,0,w,h);fill(c,marine,0,0,w,21);fill(c,'#e1e3dc',0,21,w,16);
  text(c,'长郡中学  ·  资料目录',11,11,10,paper,type,600);
  fill(c,'#cdd4d1',0,38,98,224);
  for(let i=0;i<9;i++){
    fill(c,i%3===1?marine:slate,10,55+i*19,i%3===1?66:53,5);
    fill(c,i%2?'#e8e4d9':white,107,55+i*21,310,20);
    for(let j=0;j<3;j++)fill(c,j===0?marine:'#918572',118+101*j,62+i*21,56+j*4,5);
  }
});
function computer(k,x,y,z,active=true){
  k.local(x,y,z,0,()=>{
    const {box}=k;
    box(0,.014,0,.267,.028,.149,iron);
    box(0,.156,-.034,.067,.273,.055,slate);
    box(0,.343,0,.611,.368,.044,iron);
    box(0,.353,.026,.574,.319,.017,'#2e3d49');
    if(active)k.sign(0,.352,.037,.571,.311,researchScreen,{res:368});
    box(.249,.179,.028,.029,.007,.009,'#b4ecb6');
    box(0,.019,.267,.411,.034,.151,iron);
    for(let i=0;i<6;i++)box(0,.039,.209+.022*i,.383,.011,.016,'#6b7580');
    for(let j=0;j<11;j++)box((j-5)*.034,.046,.266,.006,.005,.135,'#4a5359');
    k.ball(.287,.031,.26,.037,.027,.062,slate,1);
    k.beam(.292,.024,.217,.23,.019,.105,.004,iron,5);
  });
}
function pencils(k,x,y,z){
  k.cyl(x,y+.062,z,.062,.052,.124,slate,10);
  for(let j=0;j<8;j++){
    const u=Math.sin(j*2.34)*.043,v=Math.cos(j*2.34)*.041;
    k.beam(x+u,y+.113,z+v,x+u*1.4,y+.15+.085*k.rand(),z+v*1.4,.006,[brass,marine,'#953735',iron][j%4],6);
  }
}
function cabinet(k,x,z,ry){
  const {box,sign}=k;
  k.local(x,0,z,ry,()=>{
    k.rect(0,0,1.431,.781,1.215);
    box(0,.373,0,1.379,.725,.677,pear);
    box(0,.741,0,1.452,.046,.754,'#e9dac7');
    for(const s of sides){
      box(s*.34,.376,.337,.656,.708,.032,wood);
      box(s*.066,.587,.375,.032,.144,.041,silver);
    }
    box(.146,.907,0,.778,.284,.607,'#d7d9d6');
    box(.146,1.127,-.031,.785,.157,.546,'#e5e6dd');
    box(.143,1.065,.194,.684,.119,.129,slate);
    box(.146,1.215,-.027,.743,.031,.504,'#818f98');
    for(const yy of [.833,.942])box(.161,yy,.31,.471,.067,.016,'#788a94');
    box(-.199,1.148,.254,.123,.074,.097,iron,0,-.22);
    box(-.199,1.162,.299,.096,.045,.013,'#7fa6ad',0,-.22);
    box(.146,1.038,.292,.323,.012,.239,white);
    for(let i=0;i<4;i++)box(-.425,.801+i*.067,-.044,.267,.065,.413,i%2?'#d8d3c9':paper);
    sign(-.437,1.02,.165,.174,.052,'复印纸',{res:128,bg:marine,fg:paper});
  });
}

function desk(k,x,z,ry,reference=false){
  const {box}=k;
  k.local(x,0,z,ry,()=>{
    workSurface(k,2.69,1.06,.767,reference?'#be9470':'#d4b797');
    box(.939,.348,.022,.547,.68,.843,'#d3cfbc');
    for(let j=0;j<3;j++){
      box(.94,.136+.209*j,.444,.521,.191,.032,'#e5e1d0');
      box(.94,.182+.209*j,.479,.222,.027,.059,'#72797d');
    }
    if(reference){
      k.local(-.526,.767,0,.067,()=>{
        const {cyl,beam}=k;
        cyl(0,.022,-.266,.159,.173,.044,iron,12);
        beam(0,.022,-.266,0,.573,-.266,.019,iron);
        beam(0,.573,-.266,.028,.646,.211,.019,slate);
        box(.025,.619,.125,.377,.061,.16,iron);
        box(.024,.578,.13,.315,.029,.112,'#fff6c6');
        folder(k,0,.017,.121,1,1.491,-.062);
      });
      for(let j=0;j<3;j++)folder(k,.389,.767+j*.037,.007,4,1.46,.1-j*.074);
    } else computer(k,-.405,.768,-.189);
    notepad(k,.477,.768,.278,.092);
    pencils(k,.871,.768,-.206);
    tea(k,-.998,.768,.083);
    chair(k,-.309,.993,.095,true,leather);
  });
}

function artworkFrame(k,x,z,ry,scene=0){
  k.local(x,1.932,z,ry,()=>{
    k.box(0,0,.084,2.772,1.611,.119,bark);
    k.box(0,0,.154,2.715,1.557,.04,'#faf3df');
    k.sign(0,0,.176,2.447,1.329,artwork(760,406,(c,w,h)=>etching(c,0,0,w,h,scene,scene===0)),{res:624});
  });
}

function directory(k,x,z,ry,name,entries){
  const sheet=artwork(656,480,(c,w,h)=>{
    fill(c,'#f4efe1',0,0,w,h);fill(c,marine,0,0,w,88);fill(c,amber,0,88,w,5);
    text(c,name,35,46,38,white,serif,700);text(c,'长郡中学',621,46,22,white,type,500,'right');
    const dy=323/entries.length;
    entries.forEach(([title,detail],i)=>{
      const y=129+dy*(i+.42);
      text(c,title,35,y,23,marine,type,700,'left',153);
      text(c,detail,194,y,22,ink,type,500,'left',439);
      fill(c,'#aaa693',32,y+dy*.45,595,1);
    });
  });
  k.local(x,1.877,z,ry,()=>{
    k.box(0,0,.061,3.334,2.452,.122,walnut);
    k.box(0,0,.133,3.259,2.39,.02,brass);
    k.sign(0,0,.148,3.2,2.346,sheet,{res:768});
  });
}

function boardWall(k,x,z,ry,w,label){
  // Glazed partition with a solid dado and a broad frosted ribbon. Keep both
  // faces and the exposed jambs of every doorway finished.
  k.local(x,0,z,ry,()=>{
    const {box,rect}=k;
    rect(0,0,w,.179,ceiling);
    box(0,.468,0,w,.936,.147,'#dbd7cd');
    box(0,.076,0,w,.152,.178,bark);
    box(0,3.273,0,w,.876,.133,'#efede6');
    box(0,1.624,0,w,.158,.042,'#c4cfcf');
    for(const yy of [.921,2.898])box(0,yy,0,w,.086,.168,slate);
    const n=Math.ceil(w/1.763);
    for(let i=0;i<=n;i++)box(-w*.5+w*i/n,1.912,0,.055,2.006,.128,slate);
    if(label){
      box(0,1.631,.057,1.592,.342,.068,marine);
      k.sign(0,1.636,.094,1.531,.223,label,{bg:null,fg:paper,tracking:.1,res:320});
    }
  });
}

function dividedHall(k,e,west,east){
  // The two side rooms open onto the same north-south passage.
  const {box,rect,local}=k;
  corridorLight(k,e);
  for(const s of sides){
    const a=-s*Q,x=1.647*s;
    for(const [z,w] of [[-5.047,6.819],[2.205,2.814]]){
      boardWall(k,x,z,a,w);
      e.pane(x,1.912,z,w-.053,1.93,a);
    }
    const label=s===1?east:west;
    boardWall(k,s*6.314,3.604,0,9.263,label);
    e.pane(s*6.314,1.912,3.604,9.176,1.93);
    local(x,0,-.427,a,()=>{
      box(0,3.197,0,2.57,1.045,.209,'#e8e6e0');
      rect(0,0,2.55,.206,1.05,2.67);
      box(0,2.692,0,2.612,.112,.206,walnut);
      for(const end of sides)box(1.194*end,1.337,0,.103,2.683,.183,walnut);
      box(0,2.962,.131,1.818,.334,.05,marine);
      k.sign(0,2.963,.16,1.711,.211,label,{bg:null,fg:paper,tracking:.13,res:256});
    });
    windowBay(k,e,6.302*s,-halfD,0,6.461);
    seat(k,6.341*s,4.514);
    potted(k,s*9.844,4.779,1.53);
  }
  artworkFrame(k,0,-halfD,0,1);
  wallClock(k,3.138,halfD,PI);
  artworkFrame(k,6.736,halfD,PI,2);
}


// Warm cove lighting and twin downlights over the central walkway.
function corridorLight(k,e){
  const {box,cyl,local}=k;
  for(let i=-1;i<=1;i++)local(0,0,i*4.988,0,()=>{
    box(0,3.689,0,2.072,.051,4.158,'#f1eee8');
    for(const s of sides){
      box(.984*s,3.59,0,.273,.242,4.246,'#ede8dd');
      box(0,3.59,s*1.99,1.707,.242,.269,'#ede8dd');
      e.light(.834*s,3.591,0,.089,3.736,0,Q,'#fff8d9');
      e.light(0,3.59,1.829*s,1.742,.086,0,Q,'#fff8d9');
      for(const z of [-1.427,0,1.427]){
        cyl(1.421*s,3.688,z,.088,.088,.055,'#cbcabf',12);
        e.light(1.421*s,3.658,z,.114,.114,0,Q,'#fffdfa');
      }
    }
    cyl(0,3.637,0,.118,.089,.064,'#bab8ac',12);
  });
}

function reception(k,e){
  const {box,local,sign}=k;
  corridorLight(k,e);
  for(const s of sides){
    const x=elevatorX+2.51*s;
    box(x,1.814,7.983,.573,3.621,1.02,'#c5ac87');
    k.rect(x,7.983,.577,1.031,3.623);
    sign(x,1.911,7.467,.563,3.402,creamStone,{res:388,ry:PI});
    sign(x+.289*s,1.911,7.958,.959,3.401,creamStone,{res:416,ry:Q*s});
    box(x,.092,7.974,.603,.184,1.067,bark);
    for(const y of [.961,1.792,2.652,3.488])box(x,y,7.957,.584,.013,1.017,'#b79774');
  }
  for(const s of sides){
    wallPanel(k,4.483*s,-halfD,0,5.149);
    local(4.483*s,0,-halfD+.194,0,()=>{
    box(0,1.915,.097,4.74,2.486,.179,'#d0b485');
    sign(0,1.915,.189,4.652,2.409,artwork(860,446,(c,w,h)=>{
      fill(c,'#f5f0dc',0,0,w,h);
      c.save();c.globalAlpha=.175;etching(c,0,0,w,462,s===1?1:0,true);c.restore();
      fill(c,'#fff5d7b8',0,0,w,h);
      text(c,s===1?'朴 实 沉 毅':'长 郡 中 学',w/2,193,139,'#803826',brush,500,'center');
      text(c,s===1?'校  训':'一 九 〇 四',w/2,328,32,bark,serif,800,'center');
    }),{res:924});
    e.light(0,3.168,.182,4.667,.03,0,0,'#fff2cf');
    });
  }
  // Free-standing reception counter with return and accessible rear aisle.
  for(const s of sides){
    const x=3.539*s;
    local(x,0,-4.131,0,()=>{
      workSurface(k,4.537,1.043,.799,'#cca575');
      box(0,.549,.427,4.546,1.098,.189,'#996c4e');
      for(let i=0;i<45;i++)box(-2.209+i*.1,.553,.528,.053,.934,.028,'#ba8353');
      box(0,1.101,.386,4.597,.08,.43,'#e7d8bb');
      e.light(0,1.022,.548,4.472,.025,0,0,'#ffecb7');
      box(0,.606,.568,1.992,.418,.056,marine);
      sign(0,.606,.598,1.924,.323,s===1?'咨询服务':'来访登记',{bg:null,fg:white,tracking:.13,res:320});
      local(-.658,.799,-.027,PI,()=>computer(k,0,0,0,false));
      notepad(k,1.286,1.143,.385,.049);pencils(k,1.617,1.144,.404);
      tea(k,-1.762,.802,-.231);
      chair(k,-.578,-1.188,PI-.116,true,leather);
    });
    potted(k,6.527*s,-3.946,1.77);
    windowBay(k,e,halfW*s,-4.942,-Q*s,4.33,1);
    windowBay(k,e,halfW*s,4.886,-Q*s,4.331,0);
    local(8.653*s,0,.821,Q*s,()=>{
      for(const dx of [-.651,0,.651])chair(k,dx,0,0,false,'#414f66');
      local(0,0,-.928,0,()=>workSurface(k,2.137,.61,.476,'#a26f4c'));
    });
    artworkFrame(k,8.737*s,-halfD,0,s===1?2:0);
    potted(k,s*9.874,7.132);
  }
  directory(k,-halfW,.172,Q,'校园导览',[
    ['教学区','一、二教学楼　院士路西侧'],['运动区','沿篮球场前行到田径场'],['科学馆','经过澄池，再往北走'],['校内活动','开放日请留意当日活动安排']
  ]);
  directory(k,halfW,.172,-Q,'参观提示',[
    ['校史馆','请轻声参观，爱护展柜'],['图书馆','读完请把书放回原处'],['教学区','上课时间请保持安静'],['运动区','留意跑道上的同学']
  ]);
  artworkFrame(k,5.82,halfD,PI,1);
  wallClock(k,2.643,halfD,PI);
  return {
    exit2:[0,-7.31],arrival2:[0,-6.46,PI],
    npcs:[[-2.951,-2.91,0],[7.649,-4.732,-Q],[-5.1,2.502,.414]],
    spots:[
      {x:2.527,z:-2.536,label:'看看参观须知',text:'墙上的导览图标着澄池、科学馆和田径场。第一次走院士路，记住篮球场这个转弯处就好。'},
      {x:-9.724,z:.102,label:'读校园导览',text:'沿院士路走到篮球场，再向西。过了操场边的小路，就能在楼间看到一池树影。'}
    ]
  };
}

function teachingOffice(k,e){
  dividedHall(k,e,'教研办公室','资料整理室');
  for(const s of sides) {
    const x=6.198*s;
    for(const [z,a] of [[-5.417,0],[.964,PI]])for(const u of [-1.553,1.553]){
      desk(k,x+u,z,a,s===1&&u>0&&a===PI);
    }
    shelf(k,e,halfW*s,-4.889,-Q*s,4.276,s===1);
    shelf(k,e,halfW*s,.626,-Q*s,3.873,s===1);
    cabinet(k,x-1.64*s,-7.75,0);
    potted(k,10.198*s,-7.761,1.411);
    wallClock(k,2.367*s,-halfD,0);
  }
  return {
    npcs:[[-8.936,-4.12,-Q],[8.689,-2.648,.35]],
    spots:[
      {x:-6.253,z:-3.651,label:'看桌上的教研笔记',text:'同一道题有人写了三种解法。第三种旁边打了个小小的星号，留给明天上课时讨论。'},
      {x:4.346,z:-1.591,label:'看看资料整理台',text:'玻璃板下压着一张泛黄的旧证书。台灯的光正好把纸上的折痕照得一清二楚。'},
      {x:4.521,z:-6.705,label:'查看复印机',text:'托盘上还留着最后一页讲义。纸角刚刚卷起来，摸上去还有一点烫。'}
    ]
  };
}

function archiveStudy(k,e){
  dividedHall(k,e,'校史资料室','阅览与整理');
  for(const z of [-5.993,-1.987,1.825])shelf(k,e,-halfW,z,Q,3.307,true);
  for(const x of [-6.878,-3.666]){
    for(const s of sides)shelf(k,e,x,-5.003,s*Q,4.907,true);
    k.local(x,1.899,-2.535,0,()=>{
      k.box(0,0,.026,.733,.252,.044,bark);
      k.sign(0,0,.052,.691,.212,x< -5?'校史编年':'图文资料',{bg:marine,fg:paper,res:160});
    });
  }
  desk(k,-6.116,1.613,PI,true);
  cabinet(k,-3.067,2.861,PI);
  shelf(k,e,halfW,-5.735,-Q,3.823);
  shelf(k,e,halfW,.761,-Q,3.849);
  potted(k,9.837,-7.745,1.46);
  for(const x of [4.17,8.144])desk(k,x,-5.838,0,true);
  k.local(5.882,0,.125,0,()=>{
    workSurface(k,4.455,1.348);
    for(const s of sides)for(const u of [-1.363,0,1.363]){
      chair(k,u,1.177*s,s===1?.02:PI);
      if((u>0)===(s===1))notepad(k,u,.773,.396*s,-.132);
      else folder(k,u,.773,.34*s,u<0?4:5,1.281,s===1?.119:PI-.039);
      bottle(k,u+.316,.771,.336*s);
    }
  });
  return {
    npcs:[[-8.631,-4.323,Q],[8.951,-2.512,PI/2]],
    spots:[
      {x:-5.374,z:-3.073,label:'翻找校史',text:'1904 年的长沙府中学堂，后来几经更名。翻到 1984 年的那一卷，又见到了熟悉的“长郡”两个字。'},
      {x:-6.23,z:-.423,label:'看看整理台',text:'扫描台下的旧纸页已经变脆了。页角贴着一张小条，写着“保留原来的折痕”。'},
      {x:3.067,z:-.103,label:'读一篇校刊',text:'纸页里夹着一片叶子。文章写的是澄池边的柳树，这片叶子却来自一棵香樟。'}
    ]
  };
}

// The fourth-floor public lesson reported by Rednet on 20 April 2019
// included a discussion of university admissions and a role-playing exercise.
// The handwriting and the slide deck here are original classroom props.
const seminarNotes=artwork(1060,581,(c,w,h)=>{
  const blue='#214f8f',red='#b73639',pen='#223943',rnd=randomStream(417);
  fill(c,'#f4f7f1',0,0,w,h);
  for(let i=0;i<70;i++){
    const x=rnd()*w,y=rnd()*h;
    line(c,[[x,y],[x+40+rnd()*160,y-6+rnd()*13]],3+rnd()*12,'#4f849f08');
  }
  function write(str,x,y,s,colour){
    for(const t of str){
      c.save();c.translate(x,y+(rnd()-.5)*s*.084);c.rotate((rnd()-.5)*.125);
      text(c,t,0,0,s,colour,brush,500);c.restore();
      x+=s*(.931+rnd()*.073);
    }
  }
  write('人民代表大会',54,69,58,pen);
  write('国家权力机关',458,66,52,blue);
  write('4月17日',825,74,30,pen);
  line(c,[[58,109],[463,104],[789,109]],3,red);
  write('一、人大代表的职责',60,171,39,blue);
  write('如何当好一名人大代表？',101,235,35,pen);
  write('二、角色扮演',62,324,40,blue);
  write('高校自主招生',109,390,37,pen);
  line(c,[[112,422],[317,416]],3,red);
  write('听一听不同的意见',106,499,38,pen);
  line(c,[[552,153],[558,494]],2,'#92a7b0');
  write('小组讨论',646,185,43,red);
  write('收集意见',672,281,37,pen);
  write('整理建议',671,383,37,pen);
  write('交流发言',672,483,37,pen);
  for(const y of [311,409]){
    line(c,[[750,y],[752,y+33]],3,blue);
    line(c,[[737,y+19],[752,y+33],[764,y+18]],3,blue);
  }
  c.strokeStyle=red;c.lineWidth=3;c.beginPath();c.ellipse(758,484,125,37,-.054,0,2*PI);c.stroke();
  write('3分钟',853,373,28,blue);
});
function seminarBoard(k){
  const {local,rect,box,cyl,beam,sign}=k;
  local(2.11,0,-6.66,-.224,()=>{
    box(0,1.551,0,2.251,1.289,.069,iron);
    sign(0,1.551,.038,2.185,1.207,seminarNotes,{res:931});
    for(const s of sides){
      const x=s*1.157;
      box(x,1.132,0,.064,2.094,.08,silver);
      box(x,.124,0,.071,.079,.619,slate);
      rect(x,0,.083,.617,2.197);
      cyl(x,1.554,0,.067,.067,.134,slate,16,0,0,Q);
      for(const q of sides)cyl(x,.051,q*.243,.051,.051,.044,iron,12,0,0,Q);
      for(const y of [.973,2.121])cyl(s*1.043,y,.049,.027,.027,.021,s===1?'#2d6d94':'#b84534',14,0,Q);
    }
    box(0,.622,0,2.334,.038,.043,slate);
    rect(0,0,2.295,.111,2.208);
    box(0,.893,.057,2.236,.032,.207,silver);
    for(let i=0;i<3;i++){
      const x=.614-i*.236;
      beam(x,.923,.067,x+.149,.923,.067,.014,white,8);
      beam(x,.923,.067,x+.038,.923,.067,.015,[marine,iron,'#ad4032'][i],8);
    }
    box(-.671,.927,.069,.181,.041,.079,marine);
    box(-.671,.947,.069,.175,.017,.078,paper);
  });
}
const seminarLaptop=artwork(520,292,(c,w,h)=>{
  fill(c,'#edeee9',0,0,w,h);fill(c,'#9c3e2f',0,0,w,25);
  text(c,'教学开放日 · 课堂研讨',17,13,13,white,type,600);
  for(let i=0;i<6;i++){
    fill(c,i===1?amber:'#b1bdb9',11,40+40*i,65,37);
    fill(c,white,13,42+40*i,61,33);
    for(let j=0;j<4;j++)fill(c,j===0?marine:'#939f9f',16,47+40*i+j*7,j?40:26,2);
  }
  fill(c,white,95,48,412,225);
  fill(c,marine,95,253,412,20);
  text(c,'课堂研讨',122,89,26,marine,serif,700);
  text(c,'如何当好一名人大代表？',122,131,21,ink,type,500);
  text(c,'小组发言    ·    交流与评议',122,203,15,'#55737f',type,500);
  fill(c,amber,122,163,61,3);
});
function notebook(k,x,y,z,ry=0){
  const {box,sign,local}=k;
  local(x,y,z,ry,()=>{
    box(0,.011,0,.402,.022,.251,'#a1a7a8');
    box(0,.024,.076,.112,.004,.069,'#929b9d');
    box(0,.025,-.033,.356,.005,.142,iron);
    for(let j=0;j<6;j++)for(let i=0;i<14;i++){
      if(j===5&&i>=4&&i<=8)continue;
      box((i-6.5)*.0245,.029,j*.0221-.088,.021,.005,.019,'#58616a');
    }
    box(-.011,.029,.023,.117,.005,.019,slate);
    local(0,.141,-.141,0,()=>{
      box(0,0,0,.405,.247,.013,iron,0,-.174);
      sign(0,-.002,.008,.386,.217,seminarLaptop,{res:336,rx:-.174});
      box(0,0,-.009,.399,.241,.007,'#8f999c',0,-.174);
    });
  });
}
const meetingWood=artwork(362,1112,(c,w,h)=>{
  const rnd=randomStream(617);
  fill(c,'#85452e',0,0,w,h);
  for(let i=0;i<230;i++){
    const x=rnd()*w,y=rnd()*h;
    line(c,[[x,0],[x-1,y*.5],[x+2,y],[x,h]],.5+rnd()*3,i%3?'#32130d16':'#e1a16c17');
  }
  for(const x of [3,358])fill(c,'#b38054',x,0,1.5,h);
  for(let j=1;j<6;j++)fill(c,'#441e19',0,h*j/6,w,1.5);
});
function conference(k,e) {
  const {box,local,sign}=k;
  wallPanel(k,0,-halfD,0,20.987);
  screen(k,e,0,-halfD+.181,6.177,'教学开放日','课堂教学研讨交流',2);
  seminarBoard(k);
  // Lens and rotating cradle above the projection screen.
  local(0,0,-halfD+.327,0,()=>{
    box(0,3.438,.025,.523,.045,.303,iron);
    k.cyl(0,3.509,.044,.165,.158,.111,'#404950',16);
    k.ball(0,3.632,.049,.143,.136,.136,iron,1);
    k.cyl(0,3.629,.164,.081,.079,.111,slate,18,0,Q);
    k.cyl(0,3.629,.223,.058,.051,.014,'#152a3a',18,0,Q);
    e.light(.044,3.647,.235,.014,.011,0,0,'#a3c6cf');
  });
  wallClock(k,7.295,-halfD+.191,0);
  for(const side of sides){
    for(const z of [-5.137,-.588,4.25])windowBay(k,e,halfW*side,z,-Q*side,3.74,2);
    const x=4.666*side;
    local(x,0,-.412,0,()=>{
      workSurface(k,2.49,8.915,.781,walnut);
      sign(0,.782,0,2.483,8.908,meetingWood,{rx:-Q,res:900});
      box(0,.795,0,.499,.028,8.671,'#b99266');
      for(const s of sides){
        for(let i=0;i<6;i++){
          const z=(i-2.5)*1.368;
          chair(k,1.849*s,z,-s*Q,true,leather);
          local(.71*s,0,z,s*Q,()=>{
            box(0,.784,0,.804,.006,.652,'#684737');
            if(i===2&&s===-side||i===4&&s===side)notebook(k,.016,.79,.067,-.061*s);
            else notepad(k,-.057,.789,.105,.021+(i-2.5)*.028);
            microphone(k,-.209,.791,-.208);
            if((i+s*side)%3===0)bottle(k,.268,.791,-.073);
            else tea(k,.268,.791,-.073);
            if(i===3||i===0){
              box(.097,.845,-.203,.252,.12,.018,'#ab3629',0,-.225);
              box(.097,.845,-.246,.252,.12,.018,'#913928',0,.225);
              sign(.097,.846,-.191,.217,.084,i===0?'听课教师':'教研代表',{bg:null,fg:paper,rx:-.225,res:166});
            }
          });
        }
      }
      for(let i=0;i<6;i++){
        const zz=(i-2.5)*1.375;
        box(0,.851,zz,.237,.099,1.217,'#cbad7f');
        for(let n=0;n<9;n++)k.ball((k.rand()-.5)*.13,.904+k.rand()*.044,zz+(n-4)*.122,.107,.061,.112,n%2?'#6d954f':'#49765a');
      }
    });
    potted(k,8.95*side,-7.13,1.628);
    potted(k,9.872*side,7.276,1.42);
    local(5.783*side,0,-6.361,0,()=>{
      workSurface(k,3.177,.871,.796,walnut);
      box(0,.398,.321,3.003,.687,.072,bark);
      for(const s of sides){
        chair(k,.776*s,-.782,PI,true,leather);
        microphone(k,.565*s,.798,.149);
        tea(k,1.184*s,.799,.097);
      }
      notebook(k,.851,.799,-.095,PI);
      notepad(k,-.817,.799,-.137,PI+.051);
      box(0,.953,.317,.614,.307,.063,'#923028');
      sign(0,.956,.351,.557,.253,side===1?'评课组':'主讲教师',{bg:'#ae392c',fg:paper,res:230,tracking:.085});
    });
  }
  artworkFrame(k,6.589,halfD,PI,1);
  return {
    npcs:[[-8.441,2.368,.12],[7.959,-4.011,-1.21]],
    spots:[
      {x:.122,z:-5.906,label:'看研讨会投影',text:'屏幕上是教学开放日的议程。听完公开课，老师们会带着各自的课堂笔记在这里碰面。'},
      {x:2.125,z:-5.614,label:'读白板上的问题',text:'2019 年 4 月 17 日，四楼这堂公开课请同学们扮演人大代表，讨论高校自主招生。你会先听听谁的看法？'},
      {x:4.71,z:5.077,label:'看看会议桌',text:'盖碗和笔记本已经摆好。桌上两排细长的话筒全朝着空椅子，研讨会还没开始。'}
    ]
  };
}


function workshop(k,e){
  const {local,box,sign}=k;
  wallPanel(k,0,-halfD,0,10.776);
  screen(k,e,0,-halfD+.174,5.521,'小组研讨','用一张图讲述郡园的变化',1);
  for(const s of sides){
    for(const z of [-5.557,-.817,4.219])windowBay(k,e,halfW*s,z,-s*Q,3.963,1);
    artworkFrame(k,s*7.821,-halfD,0,s===1?2:0);
    shelf(k,e,s>0?8.633:-2.955,halfD,PI,s>0?2.861:2.221);
    potted(k,s*10.187,-7.734,1.61);
    for(let i=0;i<2;i++){
      const x=s*5.488,z=-4.391+i*6.076;
      local(x,0,z,(s*.104)*(i===0?1:-1),()=>{
        k.circle(0,0,1.235,.771);
        k.cyl(0,.071,0,.481,.56,.112,slate,20);
        k.cyl(0,.412,0,.171,.194,.623,iron,14);
        k.cyl(0,.716,0,1.149,1.142,.055,bark,38);
        k.cyl(0,.753,0,1.217,1.225,.044,'#d2a574',38);
        for(let j=0;j<7;j++){
          const a=j*PI*2/7;
          local(0,0,0,a,()=>{
            chair(k,0,1.686,.03,false,i===0?seatFabric:'#91564d');
            if(j%3)notepad(k,.018,.777,.857,-.053);
            else folder(k,0,.777,.854,j%2===1?5:4,1.2,.063);
            bottle(k,.282,.777,.707);
          });
        }
        box(0,.929,0,.39,.302,.061,marine);
        sign(0,.929,.034,.348,.222,['一组','二组','三组','四组'][i*2+(s===1?1:0)],{bg:null,fg:paper,res:160});
        pencils(k,.294,.778,.023);
      });
    }
  }
  // Two small mobile writing boards at the north end of the room.
  for(const s of sides)local(s*3.589,0,-6.994,-s*.209,()=>{
    k.rect(0,0,1.82,.515,2.207);
    for(const a of sides){
      box(.724*a,1.096,0,.056,2.049,.061,slate);
      box(.724*a,.111,0,.083,.079,.486,slate);
      for(const b of sides)k.cyl(.724*a,.058,.196*b,.051,.051,.073,iron,8,Q,Q);
    }
    box(0,1.436,0,1.835,1.377,.074,silver);
    sign(0,1.442,.044,1.77,1.313,artwork(478,342,(c,w,h)=>{
      fill(c,'#f9f8ed',0,0,w,h);
      text(c,s>0?'采访提纲':'郡园手绘地图',33,49,33,marine,brush,500);
      ['院士路','澄池','篮球场','老校门'].forEach((v,j)=>{
        const px=121+(j%2)*232,py=122+Math.floor(j/2)*131;
        text(c,v,px,py,27,slate,brush,500,'center');
        c.beginPath();c.ellipse(px,py,76,34,-.07,0,PI*2);c.strokeStyle=marine;c.lineWidth=2.3;c.stroke();
      });
      line(c,[[199,125],[264,133]],2,amber);line(c,[[365,158],[358,207]],2,amber);
      line(c,[[126,156],[130,212]],2,amber);
    }),{res:456});
    box(0,.746,.066,1.809,.041,.092,slate);
    box(.381,.784,.079,.16,.033,.028,'#b94935');
  });
  artworkFrame(k,4.114,halfD,PI,1);
  return {
    npcs:[[-1.948,-3.647,Q],[8.829,.279,-2.581]],
    spots:[
      {x:-2.462,z:-5.852,label:'看看手绘地图',text:'图上没有东西南北，只有四个常去的地方。对熟悉郡园的人来说，已经够用了。'},
      {x:3.016,z:2.392,label:'看看小组笔记',text:'“如果明天就毕业，最后想在哪儿拍一张照？”这一组七个人，写了七个不同的答案。'}
    ]
  };
}

function auditoriumSeat(k,x,z,i,j){
  const {box,cyl}=k;
  const leather=(i+j)%5?'#26303a':'#2a343e',trim='#3f4b53';
  // The first row has rounded wooden arms. Folded cushions on the remaining
  // rows leave enough room to walk into the middle of each bank of seats.
  box(x,.251,z+.054,.134,.455,.093,iron);
  box(x,.041,z,.298,.077,.333,iron);
  box(x,.641,z+.099,.478,.668,.107,'#263037',0,.077);
  box(x,.646,z+.055,.449,.625,.103,leather,0,.074);
  box(x,.717,z-.002,.358,.316,.054,'#34404a',0,.074);
  box(x,.917,z+.077,.471,.163,.15,leather,0,.11);
  cyl(x,.99,z+.097,.051,.051,.45,leather,9,0,0,Q);
  box(x,.54,z-.095,.425,.29,.108,trim,0,-.284);
  box(x+.244,.407,z-.006,.04,.454,.157,'#683a2a');
  box(x+.244,.657,z-.033,.046,.053,.273,'#935537');
  box(x,.909,z+.162,.139,.039,.011,trim,0,.094);
  if(j===0){
    for(let n=0;n<4;n++){
      const a=Q*n*.25,b=Q*(n+1)*.25;
      k.beam(x+.244,.55+.11*Math.cos(a),z-.081-.113*Math.sin(a),x+.244,.55+.11*Math.cos(b),z-.081-.113*Math.sin(b),.022,walnut,7);
    }
    k.beam(x+.244,.556,z-.194,x+.244,.076,z-.191,.021,walnut,7);
  }
}

function auditorium(k,e){
  const {box,sign,rect,local}=k;
  stageArch(k,e);
  // Honey-coloured stage parquet with a narrow brass floor edging.
  box(0,.034,-7.303,20.997,.066,2.225,'#b18058');
  for(let n=0;n<14;n++){
    const z=-8.31+n*.157;
    for(let j=0;j<8;j++)box((j-3.5)*2.609,.065,z,2.606,.013,.154,['#c48c5d','#ce9664','#c89062'][(n+j)%3]);
  }
  box(0,.038,-6.164,21.045,.076,.109,'#d4ab73');
  lectern(k);


  // Two blocks of 15 chairs in each of 10 rows, separated into groups of 5.
  for(const s of sides)for(let j=0;j<10;j++){
    const zz=-4.825+j*1.192;
    for(let n=0;n<3;n++){
      const x0=1.522+n*2.868;
      rect(s*(x0+1.032),zz+.023,2.591,.364,1.012);
      for(let i=0;i<5;i++)auditoriumSeat(k,s*(x0+i*.516),zz,i,j);
    }
    const x=s*1.217;
    box(x,.492,zz-.018,.077,.473,.344,walnut);
    sign(x-s*.041,.558,zz-.011,.181,.123,String(j+1)+'排',{res:104,bg:marine,fg:paper,ry:-s*Q});
  }
  local(5.811,0,halfD,PI,()=>{
    wallPanel(k,0,0,0,7.19,3.488);
    box(0,1.921,.212,5.907,1.777,.095,'#ede1be');
    sign(0,1.944,.262,5.447,1.341,'朴实沉毅',{font:'STXingkai',weight:500,bg:null,fg:'#8d342a',tracking:.314,res:960});
  });
  return {
    npcs:[[.686,-2.472,.285],[-9.971,3.182,0],[9.906,-5.541,-Q]],
    spots:[
      {x:-3.621,z:-5.794,label:'走近讲台',text:'从这里望下去，十排座椅刚好排到最后一盏灯下。站上台前，先在心里默念一遍开场白吧。'},
      {x:1.413,z:-6.694,label:'看看屏幕',text:'2022 年的奖学金颁奖典礼就在六楼举行。当年有 322 名同学和 22 个集体获得奖学金。'},
      {x:-.448,z:3.273,label:'找个听讲的位置',text:'两侧各十五个座位，中间留出一条宽过道。往前几排，投影上的小字就能看清了。'}
    ]
  };
}

const officeFloors=[reception,teachingOffice,archiveStudy,conference,workshop,auditorium];
export function buildOffice(k,floor=1,variant=0){
  const f=Math.max(1,Math.min(officeFloors.length,Math.floor(floor)));
  const e=makeDetails(k);
  shell(k,e,f);
  const car=makeLift(k,f,elevatorX,elevatorZ,{details:e});
  const data=officeFloors[f-1](k,e);
  floorTile(k,true,f);
  e.finish();
  return {w:21.9,d:20.8,spawn:[0,4.96,0],exit:[0,7.34],stairs:car.inside.slice(0,2),lift:car,...data};
}


// The public 2022 scholarship ceremony photographs show a white coffered
// ceiling, black leather seats, an ivory arch and three synchronized screens.
function roomCeiling(k,e,h,hall){
  const {box,local,beam,cyl}=k;
  const dx=4.192,dz=hall?3.38:3.87;
  for(let j=0;j<4;j++)for(let n=-2;n<=2;n++){
    const x=n*dx,z=hall?-4.974+dz*j:(j-1.5)*dz;
    local(x,0,z,0,()=>{
      const steps=hall?4:2;
      for(let t=0;t<steps;t++){
        const thick=t? .16:.272,rise=(steps-t)*.074+.085;
        const x0=dx*.5-.061-t*.159,z0=dz*.5-.061-t*.159;
        for(const s of sides){
          box(s*x0,h-rise*.5,0,thick,rise,dz-t*.303,t%2?'#e7e7e2':'#f5f4ed');
          box(0,h-rise*.5,z0*s,dx-t*.302,rise,thick,t%2?'#e7e7e2':'#f5f4ed');
        }
      }
      box(0,h-.044,0,1.563,.079,.764,'#a6afb2');
      for(const s of sides) {
        e.light(s*.371,h-.088,0,.712,.637,0,Q,'#fffff5');
        box(.368*s,h-.095,0,.012,.018,.625,'#bdc2c2');
      }
      if(hall)return;
      for(const s of sides)box(1.432*s,h-.051,0,.231,.06,1.117,'#b8bfba');
      for(let u=-4;u<=4;u++)for(const s of sides)box(1.43*s,h-.087,.115*u,.174,.019,.036,slate);
    });
  }
  if(hall){
    for(const side of sides){
      box(0,h-.235,7.575*side,21.888,.473,1.738,'#f9f7ee');
      for(let n=-5;n<=5;n++){
        cyl(n*1.955,h-.483,7.322*side,.119,.109,.037,'#a0aaa9',14);
        e.light(n*1.955,h-.507,7.323*side,.157,.152,0,Q,'#fffbe9');
      }
    }
  }else{
    // Suspended projector, recessed lens, paired cable drops and roof plate.
    local(0,0,-.965,0,()=>{
      box(0,h-.073,0,.389,.139,.319,'#73787a');
      for(const s of sides)beam(s*.114,h-.106,0,s*.114,3.237,0,.024,iron);
      box(0,3.175,0,.614,.12,.412,'#c1c6bd');
      box(0,3.076,0,.665,.196,.475,'#efefeb');
      for(let n=-4;n<=4;n++)box(.16+n*.029,3.079,-.241,.011,.109,.016,slate);
      for(const [z,r,col] of [[-.244,.095,iron],[-.267,.079,'#576575'],[-.285,.057,'#59879c']])cyl(-.143,3.088,z,r,r,.043,col,20,0,Q);
      e.light(-.137,3.095,-.309,.059,.055,0,0,'#fefaff');
      box(0,3.08,.243,.508,.091,.022,'#49575d');
      for(const s of sides)beam(s*.079,3.109,.263,s*.043,3.631,.065,.011,iron);
    });
  }
}

const awardScreen=artwork(1152,648,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w*.81,h);
  grad.addColorStop(0,'#e64d2c');grad.addColorStop(.51,'#f55e2a');grad.addColorStop(1,'#cc301e');
  fill(c,grad,0,0,w,h);
  const rnd=randomStream(1964);
  for(let n=0;n<510;n++)oval(c,w*rnd(),h*rnd(),1+3*rnd(),1+3*rnd(),'#fff7b422');
  c.save();c.translate(531,53);insignia(c,90,90);c.restore();
  for(let i=0;i<21;i++){
    c.beginPath();c.moveTo(0,510+5*i);
    c.bezierCurveTo(260,366+i*17,830,725-7*i,1152,345+12*i);
    c.strokeStyle=i%3?'#fff9ba2a':'#ffeea468';c.lineWidth=i%3?2:3;c.stroke();
  }
  c.shadowColor='#97331d';c.shadowOffsetY=3;c.shadowBlur=5;
  text(c,'长 沙 市 长 郡 中 学',576,194,42,'#fff2c7',brush,500,'center');
  text(c,'奖学金颁奖典礼',576,325,113,'#fff4cc',brush,500,'center',1016);
  text(c,'朴  实  沉  毅',576,478,34,'#fff2c7',serif,700,'center');
  c.shadowBlur=0;c.shadowOffsetY=0;
  for(const x of [230,710])fill(c,'#f5dc94',x,478,212,2);
  text(c,'一 九 〇 四',576,583,25,'#fff3ca',serif,500,'center');
});

function spotBar(k,e,z,h,count,span){
  const {beam,box,cyl}=k;
  beam(-span*.611,h,z,span*.611,h,z,.031,iron,10);
  for(const s of sides)beam(s*span*.441,h,z,s*span*.441,4.476,z,.013,iron);
  for(let j=0;j<count;j++){
    const x=span*(j/(count-1)-.5),angle=(j-(count-1)*.5)*.047;
    k.local(x,h,z,angle,()=>{
      box(0,-.028,0,.051,.098,.073,iron);
      for(const side of sides)beam(side*.104,-.079,0,side*.114,-.234,0,.015,slate,7);
      box(0,-.074,0,.231,.023,.029,slate);
      for(const [y,r,l,col] of [[-.193,.103,.175,silver],[-.289,.098,.052,'#54606c'],[-.319,.115,.034,'#343e48']]){
        cyl(0,y,-.338*(y+.191),r,r,l,col,12,0,-.337);
      }
      e.light(0,-.34,.052,.133,.133,0,Q-.337,'#fff9cd');
    });
  }
}

function stageArch(k,e){
  const {box,cyl,local,sign,rect}=k;
  const pale='#f5eddb',inset='#e3d0ac';
  // A shallow curved proscenium with the black LED ticker above it.
  const shape=new T.Shape();
  shape.moveTo(-5.053,3.14);shape.quadraticCurveTo(0,4.863,5.053,3.14);
  shape.lineTo(5.053,4.374);shape.lineTo(-5.053,4.374);shape.closePath();
  const geom=new T.ExtrudeGeometry(shape,{steps:1,depth:.311,bevelEnabled:false,curveSegments:38});
  const frame=k.add(new T.Mesh(geom,new T.MeshLambertMaterial({color:pale})));
  frame.position.set(0,0,-7.937);frame.name='六楼会议室 · 浅拱舞台';
  box(0,4.179,-7.606,10.244,.358,.128,'#2d3639');
  for(let i=-3;i<=3;i++)box(0,4.179+.039*i,-7.538,10.132,.019,.011,'#526061');
  box(0,2.168,-8.38,21.684,4.339,.128,'#c08968');
  for(let j=-158;j<=158;j++)box(j*.068,2.19,-8.281,.052,4.353,.075,j%3?'#d19a7e':'#ce9879');
  for(const s of sides){
    const x=s*7.789;
    box(s*5.709,2.175,-7.996,1.349,4.347,.797,pale);
    rect(s*5.709,-7.996,1.35,.819,4.347);
    box(s*5.708,3.688,-7.571,.956,.846,.109,inset);
    for(let u=0;u<4;u++)box(s*5.708,3.698,-7.466+.021*u,.837-.142*u,.72-.142*u,.064,u%2?'#e2ccab':'#f2e5c8');
    box(x,2.174,-8.013,2.951,4.354,.726,pale);
    rect(x,-7.971,2.931,.833,4.36);
    box(x,1.394,-7.59,2.666,2.784,.158,inset);
    cyl(x,2.791,-7.594,1.333,1.333,.161,inset,48,0,Q);
    box(x,1.237,-7.47,1.708,.689,.087,'#dbdeda');
    for(let j=-5;j<=5;j++)box(x,1.237+.052*j,-7.418,1.609,.027,.035,'#849196');
    box(x,2.745,-7.39,2.846,1.618,.104,'#30353c');
    sign(x,2.745,-7.324,2.764,1.549,awardScreen,{res:824});
    const speakerX=9.905*s;
    box(speakerX,3.544,-7.836,.559,.849,.507,'#28353d',0,-.116);
    for(let j=0;j<8;j++)box(speakerX,3.255+j*.08,-7.531-j*.008,.461,.034,.03,'#3b454a');
    box(speakerX,1.094,-8.106,1.322,2.053,.268,pale);
    for(const end of sides)box(speakerX+.544*end,1.144,-7.967,.026,1.61,.031,inset);
  }
  box(0,1.893,-8.119,6.077,3.431,.263,'#222d34');
  sign(0,1.895,-7.977,5.948,3.332,awardScreen,{res:1300});
  rect(0,-8.129,6.125,.379,3.603);
  spotBar(k,e,-7.771,3.835,10,5.041);
  spotBar(k,e,-5.245,4.251,8,7.89);
  // Side windows separated by warm sconces, with a line of high transoms.
  for(const s of sides){
    for(let i=0;i<4;i++) {
      const z=(i-1.5)*3.721;
      local(halfW*s,0,z,-Q*s,()=>{
        box(0,2.242,.046,3.174,3.161,.088,'#374752');
        sign(0,2.245,.094,3.013,3.012,outlooks[s>0?1:2],{res:592});
        for(let n=-2;n<=2;n++)box(n*.771,2.246,.14,.056,3.081,.091,'#424f57');
        for(const yy of [.716,2.946,3.748])box(0,yy,.146,3.086,.061,.105,'#3d4a55');
        box(0,.679,.161,3.243,.089,.299,'#ddceb9');
        e.pane(0,2.247,.214,3.064,2.997);
        box(0,3.908,.123,3.328,.217,.267,'#e1d3bb');
      });
    }
    for(let n=-2;n<=2;n++){
      const z=3.721*n;
      local(halfW*s,0,z,-Q*s,()=>{
        box(0,2.182,.071,.523,4.354,.156,'#d9a588');
        box(0,2.46,.159,.262,.589,.213,brass);
        e.light(0,2.46,.272,.217,.534,0,0,'#ffe2a2');
        for(const j of sides)box(0,2.46+.261*j,.249,.276,.051,.102,'#a66a41');
      });
    }
  }
}

function lectern(k){
  const {box,beam,ball,sign}=k;
  k.local(-3.639,.072,-6.899,0,()=>{
    box(0,.512,0,.649,1.018,.506,'#824734');
    box(0,.581,.24,.56,.849,.059,'#884535');
    for(const side of sides)box(.261*side,.546,.274,.018,.797,.021,'#c69360');
    box(0,.054,0,.805,.115,.629,walnut);
    box(0,1.05,0,.879,.094,.638,'#794532');
    sign(0,.626,.279,.427,.427,insignia,{bg:null,res:228});
    microphone(k,-.175,1.113,-.15);microphone(k,.167,1.113,-.15);
    for(let i=0;i<43;i++){
      const a=i*2.4,x=.51*Math.cos(a)*k.rand(),y=1.087+k.rand()*.202,z=.22+.174*Math.sin(a);
      beam(0,1.055,.112,x,y,z,.006,'#57804c',5);
      ball(x,y,z,.124,.055,.076,i%3?'#47834c':'#8aaf4d',0);
      if(i%3===1)continue;
      const col=['#e7b8e2','#fff6ca','#d992b3','#fff7de'][i%4];
      for(let j=0;j<4;j++)ball(x+.041*Math.cos(j*Q),y+.033,z+.039*Math.sin(j*Q),.044,.057,.047,col,0);
      ball(x,y+.082,z,.03,.025,.026,'#efc054',0);
    }
    k.rect(0,0,.93,.688,1.487);
  });
}
