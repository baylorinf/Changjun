import * as T from 'three';
import {randomStream} from './kit.js';

const Q=Math.PI/2, pi=Math.PI;
const china='#f7f7ed',steel='#9ba8ac',satin='#b7c3c4',graphite='#414d58',grout='#9faeac',deep='#316264';
const w=4.66,depth=7.93;
const paintTile=(cols,rows,ground)=>(c,W,H)=>{
  const r=randomStream(cols*183+rows),u=W/cols,v=H/rows;
  c.fillStyle=ground?'#818d88':'#a8b2af';c.fillRect(0,0,W,H);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const m=(ground?181:237)-Math.floor(r()*(ground?10:6));
    c.fillStyle='rgb('+(m-4)+','+(m+1)+','+(m-3)+')';
    c.fillRect(u*i+.59,v*j+.6,u-1.01,v-1.02);
    c.fillStyle='#f8fffeac';c.fillRect(u*i+.62,v*j+.58,u-1.2,.75);
    c.fillStyle='#63737217';c.fillRect(u*i+.62,v*j+v-1.67,u-1.2,.83);
    if(ground)for(let k=0;k<44;k++){
      c.fillStyle=k%2?'#4756571c':'#eef0cd75';
      c.fillRect(i*u+u*r(),j*v+v*r(),.89,1.11);
    }
  }
  const edge=c.createLinearGradient(0,0,W,0);
  for(const [stop,alpha] of [[0,.17],[.06,0],[.94,0],[1,.17]])edge.addColorStop(stop,'rgba(36,48,55,'+alpha+')');
  c.fillStyle=edge;c.fillRect(0,0,W,H);
  const vert=c.createLinearGradient(0,0,0,H);
  for(const [s,a] of [[0,.13],[.07,.012],[.73,0],[1,.23]])vert.addColorStop(s,'rgba(40,49,60,'+a+')');
  c.fillStyle=vert;c.fillRect(0,0,W,H);
};
const wall=paintTile(13,12,false),end=paintTile(8,12,false),floor=paintTile(15,25,true),jambTile=paintTile(3,10,false);
function drain(k,x,z){
  k.box(x,.012,z,.183,.012,.181,satin);
  k.cyl(x,.021,z,.077,.072,.01,graphite,22);
  for(let i=-3;i<4;i++)k.box(x,.028,z+i*.02,Math.sqrt(.16*.16-(i*.04)**2),.007,.009,satin);
}
function bib(k,x,y,z){
  const {cyl,beam}=k;
  cyl(x,y+.077,z,.04,.056,.157,steel);
  cyl(x,y+.115,z,.066,.066,.02,'#d4d8d6');
  cyl(x,y+.17,z,.036,.04,.064,'#b2c2c5');
  beam(x-.05,y+.182,z,x+.053,y+.182,z,.011,steel,10);
  cyl(x,y+.205,z,.018,.019,.009,'#20759f');
  beam(x,y+.116,z,x,y+.116,z+.103,.021,steel,12);
  beam(x,y+.116,z+.103,x,y+.099,z+.136,.021,satin,12);
  beam(x,y+.099,z+.136,x,y+.048,z+.149,.019,steel,12);
  cyl(x,y+.048,z+.149,.025,.026,.021,graphite,12);
}
// A recessed round china bowl with a visibly hollow interior and rounded rim.
function bowl(k,x,y,z,r,d,h){
  if(k.ceramic)k.ceramic(x,y,z,r,h,d);
  else{
    const b=chinaBowl();
    b.scale.set(r,h,d);b.position.set(x,y,z);k.add(b);
  }
  k.cyl(x,y+.199*h,z,.032,.032,.006,graphite,18);
  k.cyl(x,y+.208*h+.003,z,.023,.023,.003,steel,16);
}
function chinaBowl(){
  const rim=[[.008,-.011],[.565,-.046],[.87,-.024],[.975,.68],[1,.969],[.971,1.036],[.912,1.032],[.866,.938],[.798,.51],[.584,.276],[.29,.192],[.001,.185]];
  return new T.Mesh(new T.LatheGeometry(rim.map(([a,b])=>new T.Vector2(a,b)),28),
    new T.MeshPhongMaterial({color:0xf2f6f2,shininess:46,specular:0x8b9495}));
}
function basin(k,run){
  const {box,sign,cyl,rect,beam}=k;
  box(0,.411,.31,2.084,.755,.589,'#bfcac5');
  box(0,.053,.299,2.144,.103,.603,'#556868');
  box(0,.781,.35,2.19,.123,.706,'#adb8b4');
  box(0,.812,.351,2.198,.068,.722,'#c6d0cc');
  box(0,.91,.046,2.2,.164,.08,satin);
  box(0,1.714,.059,2.057,1.163,.073,steel);
  for(const i of [-1,1]){
    const u=.535*i;
    box(u*.945,1.72,.102,.989,1.102,.029,'#9db9c3');
    sign(u*.945,1.72,.121,.981,1.084,(c,W,H)=>{
      c.fillStyle='#a5c1cc';c.fillRect(0,0,W,H);
      c.fillStyle='#c6d9df';c.beginPath();c.moveTo(0,.62*H);c.lineTo(W*.4,0);c.lineTo(W*.77,0);c.lineTo(W*.148,H);c.lineTo(0,H);c.fill();
      c.fillStyle='#d7e4e53f';c.fillRect(0,H*.58,W,H*.06);
    },{res:189});
    bowl(k,u,.836,.403,.298,.227,.115);
    bib(k,u,.926,.133);
    const stream=new T.Mesh(new T.CylinderGeometry(.009,.016,.119,9),new T.MeshBasicMaterial({color:0xb2e8fb,transparent:true,opacity:.75,depthWrite:false}));
    stream.position.set(u,.915,.285);
    stream.visible=false;
    k.add(stream);run.push(stream);
    beam(u,.836,.107,u,.966,.121,.026,satin);
  }
  box(0,1.274,.202,.206,.358,.164,china);box(0,1.325,.288,.165,.117,.01,'#7cbfc3');
  box(0,1.155,.29,.17,.045,.011,'#316375');cyl(0,1.081,.214,.024,.018,.052,steel);
  sign(0,2.566,.016,1.935,.24,'节约用水   随手关好水龙头',{fg:deep,bg:null,res:432});
  rect(0,.369,2.209,.76,1.052);
}
function mopSink(k){
  const {box,cyl,beam,rect,sign}=k;
  const tone='#b8bfb5';
  box(0,.071,.451,1.763,.135,.884,tone);
  box(0,.129,.438,1.544,.022,.716,'#869791');
  for(const j of [-1,1]){
    box(.797*j,.243,.424,.112,.444,.87,'#ccd1c7');
    box(.797*j,.478,.424,.123,.041,.873,china);
    for(let v=0;v<3;v++)box(.857*j,.112+v*.122,.424,.007,.008,.871,grout);
  }
  box(0,.214,.856,1.689,.393,.107,'#bec8c3');
  box(0,.421,.859,1.717,.041,.119,china);
  for(let i=-3;i<=3;i++)box(i*.244,.232,.915,.009,.354,.009,grout);
  box(0,.198,.914,1.685,.009,.011,grout);
  cyl(.361,.143,.522,.075,.077,.01,steel);
  beam(.31,.569,.066,.31,.845,.066,.024,steel);
  bib(k,.31,.798,.083);
  box(0,1.478,.061,1.573,.079,.079,'#74878b');
  sign(0,1.967,.033,.788,.213,'拖 把 池',{res:218,fg:'#315962',bg:'#d9e8e4'});
  const rand=randomStream(204);
  for(let i=0;i<2;i++){
    const x=-.534+i*.377;
    beam(x,.396,.47,x-.032,1.708,.078,.024,i?'#5eaba7':'#c4a066',12);
    beam(x,.338,.494,x,.564,.416,.031,'#426570',12);
    cyl(x,.339,.492,.062,.102,.104,'#56988c',13);
    for(let j=0;j<21;j++){
      const a=j*2.4,r=.078+rand()*.092;
      beam(x+Math.sin(a)*.055,.327,.492+Math.cos(a)*.054,x+r*Math.sin(a),.166+rand()*.035,.492+Math.cos(a)*r,.018,j%2?'#ebe1bd':'#afa990',5);
    }
    box(x-.024,1.478,.124,.112,.063,.083,steel);
  }
  rect(0,.453,1.781,.953,.53);
}
function stalls(k,side){
  const {local,box,cyl,rect,beam}=k;
  // The doors fold into the empty stalls. The open width is included in collision testing.
  local(2.219*side,0,-5.194,-side*Q,()=>{
    const color='#5b8d90',length=5.024;
    box(0,2.201,1.51,length,.077,.072,steel);
    for(let i=0;i<=4;i++){
      const u=(i-2)*1.256;
      box(u,1.142,.764,.055,2.077,1.498,color);
      rect(u,.764,.057,1.5,2.209);
      box(u,1.183,1.503,.165,2.133,.081,'#50757a');
      box(u,.089,1.491,.064,.178,.065,steel);
      for(const y of [.421,1.82])box(u,y,1.534,.064,.108,.047,satin);
      if(i===4)break;
      const mx=u+.628;
      box(u+.159,1.155,.937,.045,2.014,1.041,'#7ba6a3',-.125);
      box(u+.209,1.051,.493,.08,.047,.105,steel);
      rect(u+.13,.931,.163,1.094,2.118);
      box(mx,.557,.087,.49,.449,.183,china);
      box(mx,.805,.12,.528,.047,.218,'#deddd7');
      cyl(mx,.836,.126,.031,.03,.018,steel,14);
      beam(mx,.191,.157,mx,.34,.157,.043,steel);
      box(mx,.069,.539,.491,.124,.637,china);
      bowl(k,mx,.083,.623,.254,.338,.237);
      rect(mx,.462,.511,.873,.793);
      box(u+1.158,1.073,.781,.13,.183,.201,steel);
      box(u+1.14,.947,.781,.047,.102,.163,china);
    }
  });
}
function urinals(k){
  const {box,cyl,beam,rect,local,ball}=k;
  local(-2.198,0,-5.132,Q,()=>{
    box(0,.05,.307,5.075,.086,.654,'#a4aba4');
    for(let i=-2;i<=2;i++){
      const x=i*.972;
      box(x,.794,.122,.426,.921,.196,china);
      for(const s of [-1,1]){
        box(x+s*.19,.835,.214,.072,.683,.128,china);
        ball(x+s*.167,1.156,.169,.087,.093,.102,china,1);
        box(x+s*.196,.628,.301,.062,.416,.201,china,0,.403);
      }
      box(x,.919,.236,.314,.532,.039,'#dde7e1');
      box(x,.867,.257,.256,.411,.019,'#cfdbd8');
      box(x,1.105,.259,.113,.075,.026,steel);box(x,1.106,.274,.055,.029,.01,graphite);
      box(x,.281,.198,.272,.292,.252,'#e2e7db');
      bowl(k,x,.298,.316,.245,.246,.198);
      cyl(x,1.424,.062,.026,.026,.384,steel,10);
      beam(x-.034,1.396,.071,x+.044,1.396,.071,.05,satin,11);
      if(i===2)break;
      box(x+.486,.949,.328,.037,1.43,.662,'#ccdbd5');
      box(x+.486,.949,.654,.048,1.441,.032,satin);
      box(x+.486,.177,.549,.048,.318,.048,steel);
    }
    rect(0,.344,4.81,.688,1.575);
  });
}
function washroom(k,female,flow,light,shared=false){
  const {box,sign,local,cyl,rect,beam}=k;
  const trim=female?'#9e6b70':'#316785';
  sign(0,.006,-depth/2,w,depth,floor,{rx:-Q,res:724});
  box(0,shared?3.655:3.873,-depth/2,w,.149,depth,'#eceeea');
  for(const dir of [-1,1]){
    box(dir*2.279,1.898,-depth/2,.099,3.796,depth,china);
    rect(dir*2.279,-depth/2,.103,depth);
    sign(dir*2.226,1.89,-depth/2,depth,3.746,wall,{ry:-dir*Q,res:635});
    box(dir*2.205,.083,-depth/2,.046,.156,depth-.031,grout);
    box(dir*2.206,2.864,-depth/2,.037,.071,depth-.033,'#88a5a4');
    box(dir*1.604,1.899,.026,1.445,3.795,.146,china);
    box(dir*.923,1.302,.061,.084,2.644,.168,steel);
    rect(dir*1.604,.013,1.456,.182);
    if(!shared)sign(dir*1.589,1.751,.106,1.301,3.406,jambTile,{res:248});
  }
  box(0,3.183,0,1.824,1.224,.138,china);
  box(0,2.59,.028,1.925,.096,.216,steel);
  rect(0,.032,1.918,.23,1.231,2.542);
  if(!shared){
    box(0,2.93,.13,1.549,.534,.095,graphite);
    sign(0,2.933,.182,1.523,.513,female?'女洗手间    WOMEN':'男洗手间    MEN',{res:360,fg:china,bg:trim,pad:.072});
    sign(1.357,1.721,.114,.472,.626,female?'女':'男',{fg:china,bg:trim,res:156});
  }
  box(0,1.898,-7.883,w,3.796,.122,china);rect(0,-7.883,w,.124);
  sign(0,1.891,-7.819,4.451,3.764,end,{res:460});
  box(0,.079,-7.785,4.39,.152,.057,grout);
  box(0,2.805,-7.747,3.834,1.24,.116,'#739096');
  box(0,2.796,-7.678,3.732,1.152,.023,'#cadfdf');
  for(let j=0;j<8;j++)box(0,2.268+j*.155,-7.62,3.736,.065,.116,'#a3b7bc',0,-.173);
  for(let j=-2;j<=2;j++)box(j*.928,2.809,-7.635,.059,1.212,.184,satin);
  box(0,2.166,-7.68,3.936,.084,.295,'#8b9997');
  for(const z of [-1.216,-4.13,-6.748])light(k,0,z);
  local(-2.197,0,-1.321,Q,()=>mopSink(k));
  local(2.191,0,-1.335,-Q,()=>basin(k,flow));
  drain(k,-.944,-2.173);drain(k,.189,-7.322);
  // Sink-side turn leads to four recessed cubicles. The opposing bank is
  // fitted out separately rather than mirroring the complete entrance.
  stalls(k,1);
  if(female)stalls(k,-1);
  else{
    urinals(k);
    box(-1.671,1.169,-2.608,1.093,2.13,.055,'#6e9698');
    rect(-1.671,-2.608,1.104,.058,2.261);
    box(-1.149,1.183,-2.608,.061,2.229,.077,steel);
  }
}
// Built once. The two connectors on all six floors share the same fixtures,
// UV atlas and ceramic mesh. The caller gives each pair its own tap timers.
export const washOffset=2.354;
export function buildWashSuite(k,light){
  const items=[],water=[[],[]];
  const fixtureKit={...k,ceramic(x,y,z,sx,sy,sz){
    const m=k.getMatrix().multiply(new T.Matrix4().makeTranslation(x,y,z));
    items.push(m.scale(new T.Vector3(sx,sy,sz)));
  }};
  for(let i=0;i<2;i++){
    k.local(0,0,i?-washOffset:washOffset,Q,()=>washroom(fixtureKit,i===1,water[i],light,true));
    water[i].forEach(o=>{o.userData.suiteTap=i});
  }
  const {geometry,material}=chinaBowl(),batch=new T.InstancedMesh(geometry,material,items.length);
  items.forEach((m,i)=>batch.setMatrixAt(i,m));
  batch.name='共用洗手间 · 陶瓷洁具';
  k.add(batch);
}
export function washLink(k,wing,v,data,light){
  const {box,sign,rect,local}=k;
  const dir=v===0?-1:1,mouth=-wing-8.238,mz=dir*2.125,fz=mz-dir*4.704;
  const middle=(mz+fz)/2;
  data.w=Math.max(data.w,2*wing+32.72);
  data.washroom=[mouth-1.35,mz-.889];
  data.washroomAlt=[mouth-1.35,fz-.889];
  data.washroomSpawn=[mouth+1.138,mz,-Q];
  data.washroomPortal=[mouth+.93,middle];
  data.taps=[];
  local(mouth,0,middle,0,()=>{
    sign(1.109,.007,0,2.25,9.379,floor,{rx:-Q,res:527});
    box(1.109,3.875,0,2.247,.15,9.394,china);
    for(const side of [-1,1]){
      box(1.11,1.895,side*4.645,2.248,3.79,.146,china);
      sign(1.109,1.889,side*4.564,2.213,3.678,end,{ry:side===1?pi:0,res:326});
      rect(1.11,side*4.645,2.249,.151);
      light(k,1.1,side*2.168);
    }
    // Close the short return past the stairwell jamb.
    box(2.158,1.89,dir*4.018,.164,3.78,1.27,china);
    rect(2.158,dir*4.018,.172,1.27);
    box(.038,1.895,0,.164,3.784,.112,china);
    rect(.038,0,.17,.119);
    box(2.136,1.895,-dir*1.598,.151,3.791,6.159,china);
    rect(2.136,-dir*1.598,.164,6.162);
    sign(2.053,1.714,-dir*2.352,1.64,.318,'保持清洁   文明如厕',{fg:deep,bg:null,res:278,ry:-Q});
    sign(1.055,1.921,-dir*4.547,1.287,.337,'洗手间  /  WC',{fg:china,bg:deep,res:288,ry:dir>0?0:pi});
  });
  for(const [i,z] of [mz,fz].entries()){
    const water=[];
    local(mouth,0,z,Q,()=>washroom(k,!!i,water,light));
    const taps={left:0};data.taps.push(taps);
    k.anim((t,dt)=>{
      if(taps.left>0)taps.left=Math.max(0,taps.left-dt);
      for(let j=0;j<water.length;j++){
        const stream=water[j];
        stream.visible=taps.left>0;
        if(stream.visible)stream.scale.y=.89+Math.cos(t*34+j)*.086;
      }
    });
  }
}
