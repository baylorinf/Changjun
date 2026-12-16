import * as T from 'three';
// Main-campus teaching courts. The west passages rise with the ground between
// the wings. Long facade/glass repeats are drawn into the kit's shared atlas.
import {randomStream,canvas,textureFor} from './kit.js';
import {insignia} from './gate.js';
import {crestWall} from './landing.js';
import {firstCourt,upperCourt} from './teachingGarden.js';
import {heightAt} from './terrain.js';
import {createLiveClasses} from './liveClasses.js';
import {createGroupOffice} from './groupOffice.js';
import {buildSharedWings} from './sharedWing.js';
import {academicBases,staircase,drawStair,registerSolids,schoolPlan} from './schoolSteps.js';

const pi=Math.PI,half=pi/2,step=3.8,top=6*step;
const plaster='#efeade',porcelain='#edece3',chalk='#faf7eb',stone='#b6b9b6',lintel='#c2c7c4';
const metal='#364754',alloy='#8e9da3',dark='#243849',blue='#24537a';
const titles=['抱朴楼','笃实楼','沉勇楼','弘毅楼'];

function gradient(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((s,n)=>g.addColorStop(n/(colors.length-1),s));
  return g;
}

// A dim room, the folds of blue curtains, and the reflected courtyard outside.
// Uprights, glazing bars, balcony reveals and sills are separate geometry.
function glazing(n){
  return (c,w,h)=>{
    const rnd=randomStream(1946+n), shade=n===4;
    c.scale(w/400,h/258);
    const fill=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
    fill(0,0,400,258,gradient(c,0,0,5,265,shade?['#1d303d','#374b54','#223c4b']:['#263447','#4d6d88','#355064']));
    for(let j=0;j<3;j++){
      const x=60+j*121+23*rnd();
      fill(x,17,4,208,'#1b314243');
      fill(x+3,80,102,134,'#728d9d28');
      fill(x,216,115,8,'#11243d4d');
    }
    fill(0,0,400,24,'#16243359');
    for(const d of [-1,1]){
      c.save();
      if(d<0){c.translate(400,0);c.scale(-1,1)}
      const end=n===3?194:9+107*rnd(),sheen=rnd();
      for(let j=0;j<end;j+=11){
        const bottom=245-6*rnd(),darken=shade?.24:.5;
        c.globalAlpha=darken+(sheen*.16);
        c.fillStyle=gradient(c,j,0,j+12,0,['#506777','#738c9e','#bac3ba','#516b7b']);
        c.beginPath();c.moveTo(j,3);c.lineTo(j+15,3);c.lineTo(j+12,bottom);c.lineTo(j-5,bottom);c.fill();
      }
      c.restore();
    }
    fill(0,0,400,258,gradient(c,0,0,32,213,shade?['#405b7029','#405b7000']:['#6393b7ad','#83a6b42f']));
    if(n<2){
      for(let i=0;i<47;i++){
        let x=rnd()*500-50,y=173+rnd()*101+Math.sin(x*.04)*19;
        c.fillStyle=i%2?'#1932332a':'#304b431f';
        c.beginPath();c.ellipse(x,y,11+rnd()*43,6+rnd()*21,rnd(),0,pi*2);c.fill();
      }
    }
    c.fillStyle='#c0d8ef11';c.beginPath();c.moveTo(240,0);c.lineTo(373,0);c.lineTo(87,258);c.lineTo(0,258);c.fill();
    for(let i=0;i<2;i++)fill(i*174+40,37,98,2,'#f9f9d957');
    fill(0,0,400,16,gradient(c,0,0,0,16,['#10273391','#20364600']));
    fill(0,0,7,258,'#17283e54');fill(0,248,400,10,'#24313e31');
  };
}
const windows=Array.from({length:5},(_,i)=>glazing(i));
function tileFinish(base,cols,rows){
  return (c,w,h)=>{
    const rnd=randomStream(911),a=w/cols,b=h/rows;
    c.fillStyle=base;c.fillRect(0,0,w,h);
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=i*a,y=j*b;
      c.fillStyle=rnd()<.53?'#fff8de15':'#54453507';c.fillRect(x,y,a,b);
      c.fillStyle='#443d3427';c.fillRect(x,y,a,1.05);c.fillRect(x,y,1.05,b);
      c.fillStyle='#ffffed77';c.fillRect(x+.9,y+.9,a-.9,.85);
    }
    for(let i=0;i<1200;i++){c.fillStyle=i%2?'#fffdee24':'#2c31300e';c.fillRect(rnd()*w,rnd()*h,1.5,1.5)}
  };
}
const tile=tileFinish('#ece8d9',22,16),stoneTile=tileFinish('#b5b4ab',8,6);
function screen(c,w,h){
  c.fillStyle=gradient(c,0,0,0,h,['#c9cfd0','#ebeeea','#d9dfdf']);c.fillRect(0,0,w,h);
  const cols=46,rows=17;
  for(let i=0;i<=cols;i++)for(let j=0;j<rows;j++){
    const x=(i+(j%2)*.5)*w/cols,y=(j+.5)*h/rows;
    c.fillStyle='#f8f9f2';c.beginPath();c.arc(x+.45,y+.82,2.07,0,pi*2);c.fill();
    c.fillStyle='#778695';c.beginPath();c.arc(x,y,1.9,0,pi*2);c.fill();
  }
  for(let j=0;j<6;j++){c.fillStyle='#b3bec047';c.fillRect(0,j*h/6,w,1.38)}
}
function notice(c,w,h){
  const rnd=randomStream(1904);
  c.fillStyle='#225a78';c.fillRect(0,0,w,h);
  c.fillStyle='#fdf4cc';c.textAlign='center';c.font='bold '+h*.113+'px "Microsoft YaHei"';
  c.fillText('郡 园 快 讯',w*.5,h*.142);
  c.fillStyle='#d5e2dc';c.fillRect(w*.017,h*.192,w*.966,h*.78);
  for(let i=0;i<5;i++){
    const x=w*(.035+.19*i),y=h*(.228+.018*rnd());
    c.fillStyle=['#faf8e7','#fefdf6','#fff4cd','#fffef3','#f9e6c7'][i];c.fillRect(x,y,w*.168,h*.674);
    c.fillStyle=i%2?'#a23327':'#335b75';c.fillRect(x+w*.014,y+h*.048,w*.14,h*.039);
    for(let j=0;j<15;j++){
      c.fillStyle='#536a75';c.fillRect(x+w*.016,y+h*(.123+j*.033),w*(.091+rnd()*.043),h*.008);
    }
    if(i%2===0){c.fillStyle='#6d9cb4';c.fillRect(x+w*.019,y+h*.19,w*.123,h*.17)}
  }
}
function bay(k,u,y,z,w,h,id=1,mullions=3){
  const {box,sign}=k;
  box(u,y,z+.036,w+.114,h+.153,.09,metal);
  sign(u,y,z+.086,w,h,windows[id],{res:id===4?166:224});
  box(u,y+h*.244,z+.103,w,.052,.055,alloy);
  for(let n=1;n<mullions;n++)box(u+w*(n/mullions-.5),y,z+.112,.046,h,.061,n%2?metal:alloy);
  box(u,y-h/2-.087,z+.072,w+.24,.139,.386,lintel);
  box(u,y-h/2-.165,z+.068,w+.06,.047,.161,'#8e9693');
}
// Painted soffit and shallow arch under the older south wing.
export function arch(k,u,w){
  const {box}=k,n=13;
  for(let j=0;j<n;j++){
    const x=-w/2+w*(j+.5)/n,t=2*x/w;
    const y=2.263+.854*Math.sqrt(1-t*t);
    const slope=-1.708*t/(w*Math.sqrt(1-t*t));
    box(u+x,(y+3.757)/2,-.158,w/n+.015,3.758-y,.236,plaster);
    box(u+x,y-.029,-.159,Math.hypot(w/n,slope*w/n)+.034,.151,.358,porcelain,0,0,Math.atan(slope));
  }
}
// Storeys wrap around the west landing instead of ending with square corners.
// Dushi's five straight bays meet a square double return into Baopu.
// The upper floors project over the original ground-floor wash arcade.
const towerEdge=-24.4,returnDepth=4.5,returnLength=4;
function secondGallery(k,len,f,count,pitch=0,openTop=false){
  const {box,cyl}=k,angle=Math.atan(pitch),width=Math.hypot(1,pitch)*len;
  const strip=(y,z,h,d,c,pad=.08)=>box(0,y,z,width+pad,h,d,c,0,0,angle);
  // One uninterrupted pale slab and coping, including the two short legs.
  strip(.376,-.057,1.302,.232,'#e5e9ed',.14);
  strip(-.232,-.149,.172,.439,'#dfe5e9',.135);
  strip(-.303,-.153,.058,.477,'#f3f4f1',.14);
  strip(1.052,-.053,.109,.345,'#f6f7f5',.22);
  strip(.986,.046,.043,.109,'#aebdc5',.13);
  if(f===5){
    for(const y of [1.141,1.532,1.893])strip(y,-.05,.052,.066,'#384452');
    const n=Math.round(len/.237);
    for(let i=0;i<n;i++){
      const u=len*((i+.5)/n-.5);
      box(u,1.51+u*pitch,-.053,.027,.757,.042,'#485666');
    }
  }
  for(let i=0;i<count;i++){
    const x=-len*.5+(i+.5)*len/count,h=x*pitch;
    if(f<5){
      box(x,h+3.534,-1.411,1.129,.109,.272,'#859598');
      k.lamp(x,h+3.469,-1.411,1.086,.041,.22,'#fff8de');
    }
    if(f===5&&openTop)continue;
    // The post at the start of each bay sits just behind the coping.
    const u=x-len/(2*count)+.272;
    cyl(u,1.801+u*pitch,-.32,.265,.265,3.641,'#3278ba',16);
    cyl(u,.096+u*pitch,-.32,.274,.274,.194,'#225786',14);
  }
}
function secondRoof(k,b){
  const {box,beam,cyl,add}=k,west=b.x-b.w*.5,len=towerEdge-west,mid=(towerEdge+west)*.5;
  const north=b.z-b.d*.5,edge=b.z+b.d*.5-2.77,d=edge-north,z=(edge+north)*.5;
  box(mid,top-.116,z,len,.254,d,'#dddeda');
  box(mid,top+.051,z,len-.134,.088,d-.127,'#827e78');
  for(let i=1;i<7;i++)box(west+len*i/7,top+.104,z,.109,.026,d-.187,'#726e68');
  for(const v of [north+.094,edge-.102]){
    box(mid,top+.331,v,len,.53,.196,'#c7c9c5');
    box(mid,top+.62,v,len+.018,.075,.239,'#e2e6e6');
  }
  box(west+.065,top+.319,z,.19,.622,d,'#dddeda');
  for(const v of [north+1.198,north+1.492]){
    beam(west+.506,top+.315,v,towerEdge-.256,top+.315,v,.073,'#b1b5b4');
    for(let i=0;i<7;i++)box(west+.806+i*5.337,top+.173,v,.174,.171,.257,'#aaa7a0');
  }
  // Shallow barrel canopy. The clear skin, curved ribs, channel and ties
  // are distinct so both the roof view and the view from below read well.
  const pos=[],indices=[],parts=8,bays=Math.round(len/.958);
  const point=(x,i)=>{
    const t=i/parts;
    return [x,top-.319+.516*Math.sin(pi*t)-.106*t,edge-.069+t*4.225];
  };
  for(let i=0;i<=parts;i++){
    const a=point(west,i),b=point(towerEdge,i);
    pos.push(...a,...b);
    if(i){
      const j=2*i;indices.push(j-2,j,j+1,j-2,j+1,j-1);
    }
    if(i===0||i===parts||i===4)beam(...a,...b,i===4?.029:.058,'#818d95');
  }
  const skin=new T.BufferGeometry();
  skin.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  skin.setIndex(indices);skin.computeVertexNormals();
  const panel=new T.Mesh(skin,new T.MeshPhongMaterial({color:0xc3d1d9,side:T.DoubleSide,
    transparent:true,depthWrite:false,opacity:.74,specular:0x879297,shininess:27}));
  panel.name='笃实楼 · 弧面雨棚';add(panel);
  for(let j=0;j<=bays;j++){
    const x=west+j*len/bays;
    for(let i=1;i<=parts;i++)beam(...point(x,i-1),...point(x,i),.029,'#949da3',5);
    if(j%4===0){
      beam(x,top-.542,edge,x,top-.542,edge+3.909,.049,alloy);
      for(const i of [0,2,4,6])beam(x,top-.542,edge+i*.528,...point(x,i),.034,alloy);
    }
  }
  box(mid,top-.441,edge+4.151,len,.134,.117,'#d9dfe1');
  box(mid,top-.522,edge+4.147,len,.043,.127,'#647786');
  // Small parabolic dish on a braced rooftop mast.
  const x=west+len*.523,v=edge-1.45;
  box(x,top+.204,v,1.12,.224,1.068,'#adaea9');
  cyl(x,top+.812,v,.052,.071,1.102,metal,10);
  for(const s of [-1,1])beam(x+s*.423,top+.315,v-.383,x,top+.894,v,.028,alloy);
  const profile=Array.from({length:7},(_,i)=>new T.Vector2(i*.142,(i/6)**2*.245));
  const dish=new T.Mesh(new T.LatheGeometry(profile,28),
    new T.MeshLambertMaterial({color:0xe8eae7,side:T.DoubleSide}));
  dish.position.set(x,top+1.313,v);dish.rotation.set(.767,0,-.383);
  dish.name='笃实楼 · 屋顶天线';
  const tip=dish.localToWorld(new T.Vector3(0,.846,0));
  for(let j=0;j<3;j++){
    const a=2*pi*j/3,base=dish.localToWorld(new T.Vector3(.791*Math.sin(a),.209,.791*Math.cos(a)));
    beam(...base.toArray(),...tip.toArray(),.015,metal,5);
  }
  cyl(...tip.toArray(),.072,.058,.113,'#8a8a7d',8);add(dish);
}

function roof(k,b,idx) {
  const {x,z,w,d}=b,{box,cyl}=k;
  if(idx===1)return secondRoof(k,b);
  if(idx>=2){
    // In the aerial view both teaching blocks have a continuous flat dark
    // roof. A compact hatch sits at the rear, clear of the south cornice.
    const west=x-w*.5,east=idx===2?x+w*.5:-75,span=east-west,m=(west+east)*.5;
    box(m,top-.108,z,span+.108,.233,d+.06,'#e7e8e2');
    box(m,top+.042,z,span-.127,.081,d-.14,'#66676a');
    for(let i=0;i<6;i++)box(m,top+.087,z-4.465+1.779*i,span-.319,.012,.044,'#686a6b');
    box(m,top+.282,z-d*.5+.076,span,.585,.201,'#bfc0b9');
    box(m,top+.623,z-d*.5+.076,span+.02,.119,.244,'#dee2dc');
    for(const s of [-1,1]){
      box(m+s*(span*.5-.113),top+.346,z,.231,.738,d,'#e3e5e4');
      box(m+s*(span*.5-.113),top+.748,z,.266,.081,d+.025,'#f0f0ee');
    }
    const u=idx===2?east-2.269:west+2.538;
    box(u,top+.473,z-3.925,3.974,.904,3.62,'#d1d2ce');
    box(u,top+.951,z-3.925,4.031,.155,3.731,'#e0ded6');
    box(u,top+1.052,z-3.925,3.598,.074,3.363,'#757473');
    for(let n=0;n<3;n++){
      const X=u+(n-1)*.421;
      cyl(X,top+.299,z-1.587,.066,.074,.461,'#a8acac',8);
      cyl(X,top+.546,z-1.587,.102,.106,.081,'#d5d2c9',8);
    }
    return;
  }
  const span=w,mid=x;
  box(mid,top-.082,z,span+.41,.25,d+.51,plaster);
  box(mid,top+.111,z,span+.46,.169,d+.496,lintel);
  box(mid,top+.227,z,span-.143,.095,d-.18,'#899395');
  for(const s of [-1,1]){
    box(mid,top+.583,z+s*(d*.5-.111),span,.792,.202,porcelain);
    box(mid,top+.977,z+s*(d*.5-.111),span+.047,.096,.356,lintel);
    box(mid+s*(span*.5-.101),top+.574,z,.202,.799,d,porcelain);
    box(mid+s*(span*.5-.101),top+.982,z,.343,.095,d+.052,lintel);
  }
  // Baopu's overrun, vents and drain caps.
  const xx=mid-span*.209;
  box(xx,top+1.481,z,5.944,2.527,d*.43,plaster);
  box(xx,top+2.817,z,6.287,.173,d*.43+.298,lintel);
  for(let j=0;j<3;j++){
    const q=xx+4.396+2.077*j;
    box(q,top+.591,z,1.65,.59,1.374,alloy);
    box(q,top+1.007,z,1.697,.293,1.592,'#c1c7c2');
    cyl(q,top+1.215,z,.562,.59,.149,'#5f737b',14);
  }
}



// The courtyard wings are hollow. A single translucent batch covers their
// physically framed openings so the view crosses interior and opposite windows.
function glazingBatch(k,datum,opacity=.251){
  const p=[],uv=[],tex=textureFor(canvas(256,176,(c,w,h)=>{
    const rnd=randomStream(9331);
    c.fillStyle=gradient(c,23,0,11,h,opacity>.4?['#162535','#2d5174','#18384a']:['#b9d7ef','#91b4c7','#36586a']);c.fillRect(0,0,w,h);
    for(let i=0;i<138;i++){
      const x=w*rnd(),y=h*(.61+rnd()*.49)+Math.sin(x*.04)*18;
      c.fillStyle=i%2?'#122f3c4d':'#354c474e';
      c.beginPath();c.ellipse(x,y,rnd()*23+3,rnd()*19,0,0,pi*2);c.fill();
    }
    for(let i=0;i<2;i++){
      c.save();c.translate(i*23,0);c.fillStyle='#f9fcf81e';c.beginPath();c.moveTo(183,0);c.lineTo(i?206:192,0);
      c.lineTo(i?40:26,h);c.lineTo(17,h);c.fill();c.restore();
    }
  }));
  const pane=(x,y,z,w,h)=>{
    const matrix=k.getMatrix(),v=new T.Vector3();
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      v.set(x+w*(a-.5),y+h*(b-.5),z).applyMatrix4(matrix);
      p.push(v.x,v.y+datum,v.z);uv.push(a,b);
    }
  };
  pane.finish=()=>{
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const material=new T.MeshBasicMaterial({map:tex,transparent:true,opacity,side:T.DoubleSide,depthWrite:false});
    material.forceSinglePass=true;
    const glass=new T.Mesh(geometry,material);glass.name='教学楼窗玻璃';k.add(glass);
    k.anim(()=>{material.opacity=opacity*(1-.752*(k.night||0))});
  };
  return pane;
}

function flecks(c,w,h){
  const rnd=randomStream(104);
  c.fillStyle='#968880';c.fillRect(0,0,w,h);
  for(let i=0;i<6400;i++){
    c.fillStyle=['#d9c9ae','#b0a89d','#6a6663','#927964','#d5c4ae'][i%5];
    c.fillRect(rnd()*w,rnd()*h,.4+rnd()*2.3,.5+rnd()*1.2);
  }
  c.strokeStyle='#f3dfc6';c.lineWidth=6;c.strokeRect(12,12,w-24,h-24);
  c.strokeStyle='#6c645e';c.lineWidth=2;c.strokeRect(20,20,w-40,h-40);
}
function cylinderColumn(k,x,z,h=3.756,r=.251,solid=true){
  const {cyl,circle}=k;
  cyl(x,h*.5-.042,z,r,r,h+.094,porcelain,15);
  cyl(x,.109,z,r+.047,r+.049,.232,'#879190',15);
  cyl(x,.247,z,r+.052,r+.052,.041,'#adb2ae',15);
  cyl(x,h-.116,z,r+.108,r+.027,.251,plaster,15);
  if(solid)circle(x,z,r+.021,h);
}
function bluePost(k,x,z,solid=false){
  const {cyl,circle}=k;
  cyl(x,1.723,z,.219,.219,3.488,'#125d96',18);
  cyl(x,.048,z,.23,.23,.091,'#164a6c',16);
  if(solid)circle(x,z,.227,3.59);
}
function entryGlass(k,pane,open=false){
  const {box,sign,beam,rect}=k,cold='#355565',trim='#718796';
  const span=4.2;
  for(const d of [-1,1]){
    const u=d*(span*.5-.056);
    box(u,1.569,0,.118,3.156,.198,cold);
    box(u,1.569,.114,.08,3.152,.037,trim);
    box(d*1.16,1.27,0,.116,2.48,.148,cold);
    if(!open)box(d*.052,1.262,.068,.088,2.46,.105,cold);
    for(const px of open?[d*1.61]:[d*.609,d*1.61]){
      const a=Math.abs(px)>.9?.794:1.013;
      box(px,.101,.04,a,.191,.099,trim);
      box(px,.219,.056,a,.037,.135,cold);
      box(px,1.568,.054,a,.072,.127,'#9cacaf');
    }
    box(d*1.619,.421,.026,.822,.592,.068,'#aabec4');
    // Hold both leaves open at the teaching blocks' through passages.
    k.local(open?d*1.104:0,0,open?.083:0,open?d*half:0,()=>{
      box(d*.633,.419,.079,1.033,.592,.058,'#98abb7');
      box(d*.625,2.379,.069,1.102,.089,.109,trim);
      if(open){
        for(const side of [-1,1])box(d*(.609+side*.484),1.202,.051,.073,2.414,.118,cold);
        box(d*.609,1.568,.054,1.013,.072,.127,'#9cacaf');
        box(d*.609,.773,.056,1.013,.062,.137,trim);
        pane(d*.609,1.608,.025,.91,1.534);
      }
      for(const t of [-1,1]){
        const x=d*(open?.966:.193);
        beam(x,.925,t*.193,x,1.503,t*.193,.023,'#cad5d5',8);
        for(const y of [.941,1.455])beam(x,y,.046,x,y,t*.193,.018,alloy,7);
      }
      sign(d*.717,1.568,.127,.714,.077,'长 郡 中 学',{fg:'#244566',pad:.048,bg:null,res:158});
    });
    if(open){
      pane(d*1.61,1.568,.02,.932,1.79);
      box(d*1.61,.768,0,.932,.098,.22,cold);
      rect(d*1.612,0,.999,.228,3.139);
      rect(d*1.152,-.535,.158,1.124,2.449);
    }
    if(!open){
      box(d*1.619,1.433,.085,.233,.311,.037,cold);
      sign(d*1.619,1.433,.119,.223,.296,'推',{bg:'#28536a',fg:'#fffbe8',pad:.162,res:80});
    }
    box(d*.684,2.794,0,.065,.69,.172,cold);
  }
  for(const t of open?[2.458,3.086]:[.768,2.458,3.086])box(0,t,0,span,.098,.22,cold);
  if(open)pane(0,2.773,.021,span,.631);
  else pane(0,1.581,.021,span,3.133);
  box(0,.031,0,span+.092,.031,.302,alloy);
  if(!open)rect(0,0,span,.228,3.139);
}
function buildingTitle(k,idx,z,y=3.382){
  const {sign,box}=k;
  box(0,y,z,4.865,.643,.184,'#3c525e');
  box(0,y-.304,z+.102,4.852,.026,.058,'#afc2c6');
  box(0,y+.307,z+.102,4.852,.031,.063,'#b5bec4');
  sign(0,y,z+.112,3.867,.567,titles[idx],{bg:null,fg:'#f5f0d9',font:'STXingkai',weight:400,pad:.004,tracking:.472,res:492});
}
function spotlight(k,x,y,z,r=.117){
  k.cyl(x,y,z,r+.024,r+.023,.073,alloy,10);
  k.lamp(x,y-.042,z,r,.028,r,'#fff5ca',true);
}
function entranceA(k,pane){
  const {box,local,rect,sign,beam}=k;
  local(-22,0,-20,half,()=>{
    // Approach is uphill. The four broad treads stop at the level landing.
    box(0,-.527,-5.545,11.988,1.098,11.089,stone);
    box(0,.014,-1.879,6.306,.034,3.796,'#c4b5a1');
    sign(0,.038,-1.872,5.663,3.594,flecks,{rx:-half,res:461});
    for(let i=0;i<4;i++){
      const y=.035-.076*(i+1),z=.342+i*.697,tilt=.0111*(i+1);
      box(0,y-.42,z,5.407,.836,.702,'#b1aba2',0,0,tilt);
      box(0,y-.027,z+.018,5.456,.071,.728,'#ccc6b8',0,0,tilt);
      for(let n=0;n<3;n++)box(0,y+.012,z+.19+n*.052,5.405,.011,.024,'#8b8a81',0,0,tilt);
      for(const s of [-1,1])box(s*2.776,y+.017+s*2.776*tilt,z,.204,.292,.724,'#a6aaa0');
    }
    for(const s of [-1,1]){
      const slope=(.304-s*.123)/2.791;
      for(const z of [.345,2.46]){
        beam(s*2.776,-.167,z,s*2.776,.897-z*slope,z,.034,metal);
        beam(s*2.776,.142-z*slope,z,s*2.776,.871-z*slope,z,.038,'#c3c8be');
      }
      for(const y of [.461,.913])beam(s*2.776,y,.026,s*2.776,y-slope*2.791,2.791,.039,alloy,9);
      rect(s*2.776,1.373,.239,2.799,1.013);
      // Through arcade on the east end of I. Keep a clear north–south line
      // between the inner doors and the columns facing the avenue.
      pier(k,s*2.94,-.266,3.772,.449);
      pier(k,s*5.679,-.267,3.772,.552);
      box(s*4.414,3.493,-.263,2.803,.477,.495,'#d3d9d6');
      box(s*4.414,3.224,-.263,2.813,.087,.521,'#a4afb1');
      box(s*4.525,1.902,-3.688,2.976,3.791,.232,plaster);
      rect(s*4.525,-3.704,2.976,.238,3.744);
      box(s*4.525,.586,-3.55,2.966,1.175,.071,'#ddd0b3');
      sign(s*4.525,.577,-3.497,2.944,1.113,tile,{res:267});
      box(s*4.525,.091,-3.498,2.967,.164,.089,'#897a68');
      if(s>0){
        box(4.552,2.127,-3.536,2.162,1.29,.118,alloy);
        sign(4.552,2.127,-3.454,2.067,1.195,notice,{res:369});
      }else{
        for(let j=-3;j<=3;j++)box(-4.541+j*.352,2.302,-3.478,.289,1.885,.091,j%2?'#8b7563':'#a38b73');
      }
      box(s*2.612,1.836,-3.686,1.026,3.667,.242,plaster);
      rect(s*2.661,-3.663,1.085,.286,3.714);
      box(s*2.628,1.815,-3.535,.823,3.565,.102,'#79624f');
      for(let i=-4;i<=4;i++)box(s*2.612+i*.084,1.823,-3.453,.054,3.541,.066,i%2?'#99816a':'#8a6f58');
      for(let j=0;j<3;j++)spotlight(k,s*1.361,3.574,-.519-j*1.301);
      for(const u of [3.516,5.041])spotlight(k,s*u,3.572,-1.963);
      box(s*5.679,1.898,.074,.461,2.129,.089,'#536375');
      sign(s*5.679,1.898,.128,.414,2.033,s<0?'朴实沉毅':'第一教学楼',{font:'KaiTi',fg:'#f9f5e9',bg:null,weight:400,vertical:true,pad:.026,tracking:.16,res:340});
    }
    box(0,.019,-1.908,11.962,.029,3.373,'#ab9d8c');
    for(const s of [-1,1])sign(s*4.674,.038,-1.898,2.501,3.11,flecks,{rx:-half,res:255});
    box(0,3.718,-1.847,11.976,.153,3.773,porcelain);
    // The short southern stair meets the slope beside the museum, while
    // the north end continues level into the courtyard.
    local(-6,0,-2.05,-half,()=>{
      const rise=(.035+k.heightAt(0,-25.4)-k.heightAt(0,-10))/10;
      for(let i=0;i<10;i++){
        const z=i*.4+.2,grade=k.heightAt(0,-14+z)-k.heightAt(0,-25.4);
        const y=.035+(grade-.035)*(z*.25);
        box(0,y-.554,z,3.073,1.094,.406,'#a7aaa5');
        box(0,y-.03,z+.013,3.087,.064,.42,'#cbc8bc');
        box(0,y+.005,z+.154,3.059,.013,.047,'#868c8a');
        for(const a of [-1,1])box(a*1.571,y+.003,z,.164,.258,.417,'#a4aaa8');
      }
      for(const a of [-1,1]){
        const u=a*1.565;
        for(const v of [.072,1.316,2.633,3.954])beam(u,-v*rise*2.5,v,u,.906-v*rise*2.5,v,.032,alloy,8);
        for(const h of [.422,.936])beam(u,h,0,u,h-rise*10,4,.04,'#879ba4',9);
        rect(u,2,.167,4.022,1.037);
      }
    });
    box(6.547,-.052,-2.05,1.137,.237,3.053,'#c5c0b4',0,0,.066);
    box(0,3.734,-1.789,6.29,.147,4.986,'#ded6c5');
    box(0,3.24,.173,6.326,.715,.446,'#415361');
    buildingTitle(k,0,.411,3.264);
    box(0,3.668,.419,6.611,.214,.711,'#a6abad');
    for(let i=-6;i<=6;i++)box(i*.468,2.847,.145,.056,.061,.472,'#929ea2');
    box(0,3.441,-3.669,4.214,.608,.249,porcelain);
    local(0,.013,-3.696,0,()=>entryGlass(k,pane,true));
    // The last two metres of this hall turn directly into Baopu's gallery.
    box(0,.011,-7.77,11.916,.04,7.966,'#d8c5a8');
    sign(0,.044,-7.62,8.341,7.498,flecks,{rx:-half,res:306});
    rect(0,-11.048,8.744,.412,3.69);
    for(const s of [-1,1]) rect(s*3.68,-10.422,.92,.772,1.238);
    // Same oak wall, school seal and light panel as the playable lobby.
    for(let j=-22;j<=22;j++)box(j*.193,1.841,-11.236,.172,3.684,.139,j%2?'#bd895d':'#b68056');
    box(0,1.927,-11.068,6.662,2.839,.174,'#624637');
    box(0,1.925,-10.953,6.585,2.761,.083,'#f2e7cf');
    sign(0,2.836,-10.901,.818,.818,insignia,{bg:null,res:238});
    sign(0,1.978,-10.899,5.024,.934,'朴 实 沉 毅',{fg:'#2b3c48',bg:null,font:'STXingkai',tracking:.117,res:419});
    sign(0,.979,-10.901,2.882,.271,'长沙市长郡中学',{fg:'#955341',bg:null,font:'KaiTi',res:285});
    for(const s of [-1,1]){
      cylinderColumn(k,s*2.915,-7.203,3.728,.292,true);
      for(let j=0;j<4;j++)spotlight(k,s*1.037,3.565,-4.671-j*1.853);
      k.cyl(s*3.681,.284,-10.419,.341,.261,.562,'#774730',12);
      for(let i=-2;i<=2;i++)k.ball(s*3.681+.159*i,.823+.164*(2-Math.abs(i)),-10.412,.211,.371,.238,i%2?'#436a4d':'#597b45');
    }
  });
}

// A square structural pier with a pale stone base and an inset metal joint.
function pier(k,x,z,h,w){
  const {box,rect}=k;
  box(x,h*.5,z,w,h,w,'#e8e9e7');
  box(x,.324,z,w+.034,.809,w+.036,'#bac0c0');
  box(x,.126,z,w+.051,.267,w+.051,'#838f94');
  for(const a of [.273,.751])box(x,a,z,w+.058,.029,w+.061,'#cbd2d2');
  box(x,h-.114,z,w+.049,.167,w+.051,'#d9dddc');
  rect(x,z,w+.054,w+.054,h);
}
function throughGallery(k,pane){
  const {box,local,sign,rect}=k;
  // The short rise matches the adjoining pitches of the lane and court.
  const slope=Math.atan(.012);
  box(0,-.129,0,8.015,.192,12.118,'#a89c8d',0,slope);
  sign(0,-.026,0,6.74,11.999,flecks,{rx:-half+slope,res:486});
  for(let j=-6;j<=6;j++){
    const z=j*.914;
    box(0,-.019-z*.012,z,6.927,.011,.016,'#827e78');
  }
  for(const s of [-1,1]){
    for(const a of [2.676,2.833])box(s*a,-.019,0,.062,.017,12.022,'#e4d8c7',0,slope);
    for(let j=0;j<4;j++){
      const z=-4.36+j*2.91;
      box(s*1.355,3.572,z,.341,.102,1.624,'#b7c5c7');
      k.lamp(s*1.355,3.511,z,.287,.041,1.512,'#f8f8e7');
    }
    local(0,0,s*6,s===1?0:pi,()=>{
      for(const a of [-1,1]){
        pier(k,a*3.396,-.333,3.781,.543);
        box(a*3.392,1.62,-.022,.422,1.046,.062,'#245669');
        sign(a*3.392,1.62,.024,.391,1.012,'二教',{fg:chalk,bg:null,vertical:true,pad:.04,res:189});
      }
      box(0,3.376,-.321,8.001,.689,.666,porcelain);
      box(0,3.116,.508,7.442,.147,1.093,alloy);
      box(0,3.394,.563,7.517,.491,1.097,'#4e5c64');
      buildingTitle(k,1,1.098,3.388);
      for(const a of [-1,1])spotlight(k,a*1.398,3.034,.464);
    });
  }
  // The side gallery turns into the stair at the west edge of the arcade.
  local(-3.083,0,-1.615,half,()=>{
    box(0,1.843,0,7.311,3.719,.189,'#edeae2');
    rect(0,0,7.307,.189,3.731);
    sign(0,1.886,.117,7.292,3.629,tile,{res:370});
    box(0,2.115,.137,2.967,1.349,.137,alloy);
    sign(0,2.115,.214,2.865,1.253,notice,{res:344});
    box(0,3.252,.129,2.922,.387,.112,'#22566b');
    sign(0,3.245,.197,2.878,.31,'教室  ←    楼梯',{bg:null,fg:chalk,res:220});
  });
  local(3.796,0,0,-half,()=>{
    box(0,.462,.009,11.911,1.119,.248,'#dbd3c4');
    for(let j=-2;j<=2;j++)sign(j*2.342,.505,.139,2.329,1.007,tile,{res:251});
    box(0,.049,.156,11.908,.113,.083,'#756e67');
    box(0,1.049,.164,11.952,.041,.087,lintel);
    box(-3.221,2.066,.159,3.946,1.49,.097,alloy);
    sign(-3.221,2.066,.22,3.805,1.394,notice,{res:427});
    rect(0,0,12,.251,3.76);
  });
}
function galleryEntry(k,pane,idx,depth=12){
  const {box,sign,local,rect}=k;
  const through=idx===2;
  box(0,.007,0,7.994,.039,depth+.044,'#ad9e88');
  sign(0,.033,0,6.634,depth-.52,flecks,{rx:-half,res:332});

  for(const s of [-1,1]){
    local(0,0,s*depth*.5,s===1?0:pi,()=>{
      if(s===1&&through){
        // The south gallery meets this open end of the hall at grade.
        // Keep the southwest corner open all the way to the classroom bays.
        box(0,3.549,-.156,8,.297,.315,plaster);
        box(0,3.203,-.197,3.628,.461,.128,'#2c4558');
        sign(0,3.201,-.126,3.514,.433,'沉勇楼    三教',{fg:chalk,bg:null,tracking:.12,res:346});
        for(const x of [-2.842,2.842])bluePost(k,x,-.227,true);
        return;
      }
      if(s===-1&&idx===3){
        box(0,3.528,0,8,.361,.333,plaster);
        return;
      }
      for(const a of [-1,1]){
        box(a*3.042,1.799,-.336,1.902,3.749,.655,porcelain);
        sign(a*3.048,1.823,.015,1.893,3.602,tile,{res:247});
        box(a*3.048,.135,.043,1.921,.261,.139,stone);
        cylinderColumn(k,a*2.896,.872,3.137,.163);
        spotlight(k,a*1.117,2.939,.467,.103);
        rect(a*3.049,-.261,1.89,.636,3.687);
      }
      box(0,3.416,-.305,4.313,.611,.649,porcelain);
      box(0,3.104,.712,6.641,.183,1.689,metal);
      box(0,3.385,.892,6.727,.49,1.477,'#526269');
      buildingTitle(k,idx,1.668,3.389);
      local(0,0,-.594,0,()=>entryGlass(k,pane,true));
      box(0,.024,.226,5.323,.057,1.664,stone);
      box(0,-.091,1.218,5.54,.142,.419,'#b4b7ac');
    });
    for(let j=0;j<4;j++)spotlight(k,s*.901,3.573,depth*(.338-.225*j));
  }
  if(idx===3){
    local(-3.9,0,0,-half,()=>{
      for(const s of [-1,1])frame(k,pane,s*1.5,0,3,true,2);
      rect(0,0,6,.181,3.772);
    });
    box(3.889,1.899,0,.221,3.794,depth,plaster);
    rect(3.892,0,.234,depth,3.782);
  }else{
    box(-3.921,1.891,-1.411,.127,3.776,depth-2.82,plaster);
    rect(3.982,-1.502,.312,depth-3.004,3.8);
    rect(-3.921,-1.411,.134,depth-2.82,3.8);
    box(-3.807,1.773,0,.157,1.758,3.727,metal);
    sign(-3.718,1.774,0,3.543,1.597,notice,{ry:half,res:328});
  }
  if(!through)for(const n of [-1,1])cylinderColumn(k,2.145,n*depth*.196,3.81,.236,true);
}


function frame(k,pane,u,z,w,inside,idx,recessed=false){
  const {box,cyl}=k;
  const h=2.128,y=2.122;
  box(u,.528,z,w,1.054,.187,recessed?'#968e7e':inside?'#e5d9c1':plaster);
  box(u,3.486,z,w,.625,.193,recessed?'#8e989c':porcelain);
  box(u,.167,z,w,.263,.241,inside?'#baad9a':stone);
  for(const s of [-1,1])box(u+s*(w*.5-.098),y,z,.204,h,.213,recessed?'#a6afb2':plaster);
  const width=w-.399;
  for(let j=-2;j<=2;j++){
    const x=u+j*(width-.041)*.25;
    const short=inside&&Math.abs(j)===1;
    box(x,short?1.916:y,z,j===0?.068:.049,short?1.721:h+.027,.155,metal);
    if(short)box(x,1.762,z+.073,.058,.182,.036,alloy);
  }
  for(const v of (inside?[1.064,2.768,3.168]:[1.064,1.564,2.768,3.168]))box(u,v,z,width,.064,.169,metal);
  box(u,1.01,z,w,.065,.361,lintel);
  pane(u,y,z,width,h);
  if(!inside){
    for(const s of [-1,1]){
      const x=u+s*width*.249,drop=[.566,.478,1.33,.253,.904,.374][(idx+(s===1?1:0))%6];
      cyl(x,3.141,z+.152,.049,.051,width*.47,'#e7e6d8',6,0,0,half);
      box(x,3.098-drop/2,z+.168,width*.465,drop,.02,'#deddd1');
      box(x,3.099-drop,z+.168,width*.471,.046,.063,'#aab1af');
    }
  }
}
function stairGable(k,b,idx,pane){
  const {box,local,sign,beam}=k;
  const {x,z,w,d}=b;
  if(idx===2){
    // A plain white east gable with the corridor bands turning the south
    // corner. The narrow dark end lights are visible beside the columns.
    const edge=x+w*.5,returnDepth=3.051,solid=d-returnDepth;
    local(edge,0,z,half,()=>{
      box(returnDepth*.5,top*.5,-.051,solid,top,.171,'#e7eaec');
      for(let f=0;f<6;f++){
        const h=step*f,u=-d*.5+returnDepth*.5;
        if(f){
          box(u,h+2.461,-.366,returnDepth,2.303,.097,'#536781');
          for(const s of [-1,0,1])box(u+s*1.443,h+2.441,-.289,.079,2.146,.091,'#31516c');
        }
        const base=h+step;
        box(u-.154,base+(f===5?.191:.557),.164,returnDepth+.427,f===5?1.474:1.873,.356,'#edf1f2');
        box(u-.157,base+(f===5?.967:1.536),.168,returnDepth+.445,.072,.381,'#eff3f5');
        box(u-.173,base-.372,.168,returnDepth+.407,.087,.369,'#bec7cc');
        if(f===0)box(u,3.566,-.131,returnDepth,.289,.492,'#d4dad7');
      }
      box(5.877,top*.5,.058,.173,top,.13,'#e0e3e7');
    });
    return;
  }
  local(x+w*.5,0,z,half,()=>{
    const u=idx?-1.184:1.379,span=3.015;
    const h0=idx?0:step;
    for(let f=idx?0:1;f<6;f++){
      const h=step*f;
      local(0,h,0,0,()=>{
        frame(k,pane,u,0,span,true,f);
        for(const s of [-1,1]){
          const l=u+s*span*.5,r=s*d*.5,a=Math.abs(r-l),v=(l+r)*.5;
          box(v,1.9,-.042,a,3.8,.162,plaster);
          sign(v,1.91,.049,a-.032,3.764,f?tile:stoneTile,{res:208});
        }
        box(0,3.739,.063,d,.167,.269,lintel);
        if(idx===0){
          box(0,.521,.112,d,.962,.184,'#376e9b');
          box(0,.987,.232,d,.078,.339,'#d0d7d8');
          box(0,3.382,.238,d,.63,.503,'#ccd1d1');
          for(let j=-1;j<=1;j++)sign(j*4,3.382,.502,3.993,.616,screen,{res:385});
          box(0,3.006,.321,d,.093,.842,'#b5c2c6');
          box(0,3.755,.302,d,.096,.626,'#e0e3e2');
        }
        if(idx){
          box(1.467,2.03,.179,1.22,1.053,.213,'#445c68');
          for(let j=0;j<7;j++)box(1.467,1.603+j*.135,.321,1.242,.062,.162,alloy,0,-.17);
        }
      });
    }
    const v=-3.414;
    box(v,16.081,.499,1.551,6.83,.72,porcelain);
    sign(v,16.081,.891,1.37,6.252,titles[idx],{font:'STXingkai',vertical:true,tracking:.181,bg:null,fg:'#255574',pad:.031,res:551});
    for(const s of [-1,1])box(s*(d/2-.156),(top+h0)*.5,.108,.285,top-h0,.233,porcelain);
    const p=-d*.5+.558;
    beam(p,h0+.028,.259,p,top,.259,.078,'#a3b0af');
    for(let j=idx?0:1;j<6;j++)box(p,step*j+.37,.224,.211,.086,.282,alloy);
  });
}
// Through the 2025 Baopu classroom photograph the upper corridor has a
// capped pale parapet, a dark horizontal section and a framed panel on a pier.
function galleryBoard(c,w,h){
  c.fillStyle='#21446a';c.fillRect(0,0,w,h);
  c.fillStyle='#ece9d8';c.fillRect(.028*w,.022*h,.944*w,.849*h);
  c.fillStyle='#8b3735';c.font='bold '+h*.067+'px KaiTi';c.textAlign='center';
  c.fillText('朴 实 沉 毅',w*.5,h*.148);
  c.strokeStyle='#c3ab81';c.lineWidth=1.5;c.strokeRect(.083*w,.061*h,.834*w,.747*h);
  c.fillStyle=gradient(c,0,0,0,h,['#bdd1d9','#7594a5']);
  c.fillRect(w*.134,h*.206,w*.73,h*.237);
  for(let i=0;i<4;i++){
    c.fillStyle=i%2?'#5d8060':'#c9c6a7';
    c.fillRect(w*(.141+.181*i),h*(.277+.021*i),w*.151,h*(.163-.021*i));
  }
  c.fillStyle='#657486';
  for(let i=0;i<6;i++)c.fillRect(w*.161,h*(.506+.044*i),w*(i==5?.45:.679),h*.011);
  c.fillStyle='#edf1e9';c.font='bold '+h*.053+'px Microsoft YaHei';c.fillText('长沙市长郡中学',w*.5,h*.952);
}
// At 02:01–02:06 of the 2026 campus flight the two southern elevations
// repeat the same two shallow bows. The white face extends below the soffit.
const ochreTile=tileFinish('#eddfb9',8,4);
function twinBand(k,len,idx,roofEdge=false){
  const {box,local,sign}=k;
  const mid=k.getMatrix().elements[12];
  const anchors=(idx===2?[-121.2,-103.55]:[-115.68,-95.796]).map(v=>v-mid);
  const halfChord=3.218,rise=.945;
  const R=(halfChord**2+rise**2)/(2*rise);
  const points=[[-len*.5,.27]];
  for(const x of anchors)for(let j=0;j<=12;j++){
    const a=halfChord*(j/6-1);
    points.push([x+a,.27+rise+Math.sqrt(R*R-a*a)-R]);
  }
  points.push([len*.5,.27]);
  for(let i=0;i<points.length-1;i++){
    const [a,z]=points[i],[b,v]=points[i+1],cx=(a+b)/2,cz=(z+v)/2;
    const w=Math.hypot(b-a,v-z),pitch=-Math.atan2(v-z,b-a);
    if(cz>.273){
      box(cx,-.153,(cz-.15)*.5,b-a+.011,.335,cz+.16,'#e7eaec');
      if(roofEdge)box(cx,.073,(cz-.15)*.5,b-a+.011,.046,cz+.16,'#696b6b');
    }
    local(cx,0,cz,pitch,()=>{
      const he=roofEdge?.978:1.553;
      box(0,(he-.409)*.5,0,w+.068,he+.409,.196,'#ebeff1');
      box(0,he-.036,0,w+.072,.09,.229,'#f3f5f5');
      box(0,-.361,-.034,w+.072,.093,.263,'#c3cbd1');
      if(roofEdge)return;
      const thickness=.267;
      box(0,.493,-.364,w+.051,.959,thickness,'#ecdbb5');
      box(0,1.053,-.379,w+.058,.237,.336,'#736f71');
      if(w>1){
        const n=Math.ceil(w/3.004);
        for(let j=0;j<n;j++)sign(-w*.5+(j+.5)*w/n,.51,-.506,w/n,.836,ochreTile,{ry:pi,res:173});
      }
    });
  }
}
function twinWalk(k,len,lip,f,idx){
  const {box,sign,cyl,local}=k,n=Math.round(len/3.006),stride=len/n;
  const v0=-lip+.345;
  // Lights, the cable tray and the blue downpipes are recessed behind the
  // apron. On the ground floor the full width stays open to the courtyard.
  box(0,3.567,-.066,len,.28,.589,'#d8e0e6');
  box(0,3.376,v0,len,.108,.191,'#cbc0a6');
  box(0,3.326,v0+.096,len,.017,.04,'#9d9381');
  if(f)twinBand(k,len,idx);
  else {
    box(0,-.106,-lip*.5,len,.281,lip,'#99897a');
    box(0,.032,-lip*.5,len,.018,lip,'#b89f8d');
  }
  for(let j=0;j<=n;j++){
    // The first-floor stair and its side passage to the WC share this
    // bay. Keep the blue post on the stair stringer, clear of both paths.
    const offset=idx===2&&j===2?.923:idx===3&&j===1?1.143:0;
    const x=-len*.5+.22+(len-.44)*j/n-(f?0:offset);
    // The open column line, including the blade of the stair roof above.
    bluePost(k,x,-.212,!f);
    box(x,3.587,-lip*.5,.253,.319,lip+.021,'#dae1e6');
    if(j<n){
      const u=-len*.5+(j+.5)*stride;
      spotlight(k,u,3.547,-lip*.5,.165);
      box(u,3.296,v0,.038,.049,.334,'#443e3b');
      box(u,3.48,v0+.164,.028,.397,.024,'#655e58');
      if(!f){
        sign(u,.047,-lip*.5,stride-.019,lip-.044,flecks,{rx:-half,res:265});
        sign(u,3.411,.054,stride-.024,.642,screen,{rx:half,res:218});
      }
      if(j%4===3){
        const a=u+.538;
        cyl(a,1.724,-.038,.054,.054,3.448,'#1d5176',8);
        for(const y of [.239,1.372,2.611,3.301])box(a,y,-.037,.133,.065,.159,'#21496d');
      }
    }
  }
  if(f===5)local(0,step,0,0,()=>twinBand(k,len,idx,true));
}
function walkway(k,len,lip,f,idx){
  if(idx>=2)return twinWalk(k,len,lip,f,idx);
  const {box,sign}=k,n=Math.max(1,Math.round(len/4.06)),stride=len/n;
  const rail='#355064';
  for(let j=0;j<=n;j++){
    const u=-len*.5+.188+j*(len-.376)/n;
    const broad=j>0&&j<n&&(j+idx)%3===1;
    const width=broad?.695:.391;
    if(f){
      box(u,1.891,-.193,width,3.754,.424,'#e0e4e3');
      box(u,1.974,.027,width-.045,3.377,.067,'#dce2e3');
      box(u,3.564,-.172,width+.047,.284,.461,'#e2e6e5');
    }else pier(k,u,-.246,3.764,width);
    if(broad){
      const zp=f?-.441:-width*.5-.286;
      box(u,1.966,zp,.532,.93,.068,'#627485');
      sign(u,1.966,zp-.041,.513,.905,galleryBoard,{ry:pi,res:229});
    }
    if(j<n){
      const v=-len*.5+(j+.5)*stride;
      box(v,3.576,-1.389,1.158,.083,.211,'#adb9ba');
      k.lamp(v,3.526,-1.391,1.094,.047,.149,'#fff2d6');
      if(f){
        for(let i=1;i<4;i++)box(v+stride*(i/4-.5),1.119,-.132,.048,.274,.057,rail);
        box(v,.387,.044,stride-.029,1.002,.076,'#d5dada');
        box(v+stride*.5,.406,.087,.027,1.067,.038,'#afbfc4');
      }
      if(f>0&&(j+3*f)%6===1){
        box(v,.99,-.34,.732,.241,.381,'#a9775f');
        for(const s of [-1,0,1])k.ball(v+s*.214,1.151,-.327,.226,.178,.183,s?'#578044':'#7e993e');
      }
    }
  }
  if(f){
    box(0,.438,-.121,len,.908,.283,'#d6dcdc');
    box(0,.937,-.089,len,.077,.391,'#9aabad');
    box(0,.986,-.091,len,.023,.403,'#e1e8e9');
    box(0,.032,.073,len,.191,.122,'#c1cacc');
    box(0,-.109,.106,len,.067,.176,'#849ba3');
    box(0,1.227,-.137,len,.083,.088,rail);
    box(0,1.275,-.137,len,.018,.091,'#8eaaae');
    box(0,3.535,-.151,len,.286,.335,'#e2e5e3');
  }else{
    box(0,-.11,-lip*.5,len,.263,lip,'#ada296');
    box(0,.028,-lip*.5,len,.019,lip-.057,'#ae9f8e');
    for(let i=0;i<n;i++)sign(-len*.5+(i+.5)*stride,.042,-lip*.5,stride-.018,lip-.046,flecks,{rx:-half,res:285});
    for(const t of [.444,lip-.449])box(0,.047,-t,len,.009,.052,'#e3d3ba');
    box(0,.048,-.275,len,.015,.069,'#706a64');
  }
}
// Low, flat-roofed structure at the north end of Chenyong's east gable.
// Only the envelope is legible from above. The open passage, bench and
// drinking fountains give the small recess a plausible use beside the court.
function eastRecess(k){
  const {local,box,rect,sign,cyl,beam}=k;
  local(-85.125,0,-116.65,0,()=>{
    box(0,.003,0,3.751,.051,3.901,'#b8b8b0');
    sign(0,.038,0,3.717,3.892,flecks,{rx:-half,res:329});
    box(0,3.211,0,3.81,.181,3.948,'#bdbebc');
    box(0,3.311,0,3.767,.046,3.92,'#767578');
    for(const s of [-1,1]){
      box(0,3.378,s*1.878,3.75,.457,.15,'#c8caca');
      box(0,3.631,s*1.878,3.802,.067,.193,'#e1e2e5');
      box(s*1.79,3.378,0,.15,.457,3.903,'#ced0d1');
      box(s*1.79,3.631,0,.186,.067,3.91,'#e7e7e5');
      box(0,2.846,s*1.861,3.738,.607,.197,'#ced1d2');
      for(const t of [-1,1]){
        const x=t*1.373,z=s*1.854;
        box(x,1.277,z,.996,2.555,.182,'#dedfdf');
        box(t*.905,1.277,z,.08,2.595,.228,'#828f96');
        box(x,.095,z,.997,.194,.223,'#9b9e9c');
        rect(x,z,1.051,.216,2.636);
      }
      box(0,2.53,s*1.856,1.888,.058,.226,'#8f9696');
      box(0,.027,s*1.889,1.712,.052,.177,'#929a9b');
      spotlight(k,0,3.071,s*.867,.14);
    }
    // East-facing louvred clerestory.
    local(1.765,0,0,half,()=>{
      box(0,.911,0,3.556,1.826,.184,'#d7dbdd');
      box(0,2.963,0,3.562,.562,.183,'#d7dbdc');
      box(0,2.269,.012,3.569,.895,.086,'#446070');
      for(const x of [-1.639,-.594,.594,1.639])box(x,2.247,.102,.097,.976,.187,'#c4ccce');
      for(let n=0;n<6;n++)box(0,1.92+n*.137,.108,3.55,.066,.13,'#8a989d',0,-.255);
      box(0,1.811,.019,3.581,.088,.332,'#c1c6c4');
      sign(0,.955,-.098,3.49,1.61,tile,{ry:pi,res:246});
      rect(0,0,3.625,.203,3.121);
    });
    local(-1.733,0,0,half,()=>{
      box(-1.29,1.567,-.028,.978,3.143,.151,'#dad9d3');
      rect(-1.29,-.03,.975,.148,3.116);
      sign(0,1.06,.058,3.556,2.099,tile,{res:225});
      box(0,1.867,.116,3.53,.087,.065,'#448889');
      box(0,.439,.377,1.92,.873,.571,'#acbec1');
      box(0,.894,.382,1.968,.075,.665,'#d6deda');
      box(0,1.161,.151,1.933,.511,.109,'#9cabad');
      for(const s of [-1,1]){
        const u=s*.416;
        cyl(u,.934,.417,.222,.192,.036,'#829497',14);
        beam(u,.952,.206,u,1.274,.206,.028,'#ccd1d1');
        beam(u,1.271,.207,u,1.271,.455,.027,'#becbcb');
        beam(u,1.277,.451,u,1.237,.451,.027,'#9ca6aa');
        box(u,1.318,.28,.066,.019,.137,s>0?'#337e9d':'#429188');
      }
      sign(0,1.57,.081,1.191,.185,'节 约 用 水',{fg:'#235b6b',bg:null,res:201});
      rect(0,.387,1.954,.662,1.301);
    });
    for(const s of [-1,1]){
      box(1.406,.227,s*.757,.489,.459,.095,'#637076');
      box(1.595,.638,s*.757,.079,.502,.073,'#617574');
    }
    for(let j=0;j<4;j++)box(1.207+j*.119,.469,0,.102,.057,2.021,'#b2835d');
    for(const h of [.736,.855])box(1.551,h,0,.044,.094,2.022,'#aa7452');
    rect(1.401,0,.518,2.034,.898);
  });
}
// All four blocks are real walkable volumes in the outdoor scene. The
// slab is cut at each switchback, with the west return shared by two wings.
function stairSlab(k,west,east,front,dir,depth,cores,f){
  if(!f)return;
  const h=f*step-.083;
  const slab=(a,b,l,r)=>{
    if(b<=a+.001||r<=l+.001)return;
    k.box((a+b)/2,h,front-dir*(l+r)/2,b-a,.215,r-l,'#e0e0db');
  };
  let x=west;
  for(const s of cores){
    const a=s.x-s.w*.5,b=s.x+s.w*.5;
    slab(x,a,-2.84,depth);
    slab(a,b,-2.84,s.back+.01);
    slab(a,b,s.back+s.run+s.land,depth);
    x=b;
  }
  slab(x,east,-2.84,depth);
}

// A few framed campus sketches for the short return by the stairwells.
// These are drawn into the sign atlas from the same architecture as the map.
function galleryPrint(sunset){
  return (c,w,h)=>{
    const rnd=randomStream(sunset?527:549);
    c.fillStyle='#ece7d9';c.fillRect(0,0,w,h);
    c.save();c.translate(w*.076,h*.084);c.scale(w*.848/400,h*.806/196);
    c.beginPath();c.rect(0,0,400,196);c.clip();
    c.fillStyle=gradient(c,0,0,0,193,sunset?['#7898ac','#eed49a','#eddccc']:['#acd1d9','#eee9cf','#e6cf9e']);
    c.fillRect(0,0,400,196);
    c.fillStyle=sunset?'#f6da89':'#fff9e2';c.beginPath();c.arc(287,41,24,0,pi*2);c.fill();
    for(let j=0;j<3;j++){
      c.fillStyle=['#907a6e48','#536e7d63','#3b646dc9'][j];c.beginPath();c.moveTo(-2,200);
      for(let i=-2;i<416;i+=7)c.lineTo(i,74+Math.sin(i*.033+j*3)*11+Math.cos(i*.057+j*1.1)*6+j*15+rnd()*4);
      c.lineTo(406,202);c.fill();
    }
    c.fillStyle='#4c726e';c.fillRect(0,123,400,100);
    for(let i=0;i<140;i++){
      c.fillStyle=i%2?'#c6daad63':'#628a83';
      c.fillRect(rnd()*400,123+rnd()*72,8+rnd()*64,.25+rnd()*2);
    }
    const dark='#314e54';
    if(!sunset){
      c.fillStyle=dark;
      for(let i=0;i<2;i++){
        const y=55+i*15,s=52+i*17;
        c.beginPath();c.moveTo(137,y-19);c.quadraticCurveTo(137+s*.78,y+8,137+s,y-7);
        c.lineTo(137+s-8,y+4);c.lineTo(137-s+9,y+4);c.lineTo(137-s,y-7);
        c.quadraticCurveTo(137-s*.72,y+6,137,y-19);c.fill();
      }
      for(let i=-2;i<=2;i++)c.fillRect(134+i*24,72,5,47);
      c.fillRect(135,23,4,18);c.fillRect(78,114,120,5);
      c.fillRect(72,119,131,4);c.fillRect(68,123,140,4);
      c.strokeStyle='#c1a277';c.lineWidth=1.7;c.strokeRect(86,103,99,8);
    }else{
      c.lineWidth=4;c.strokeStyle=dark;c.beginPath();c.moveTo(0,131);c.quadraticCurveTo(195,69,400,124);c.stroke();
      c.lineWidth=1.8;c.beginPath();c.moveTo(0,119);c.quadraticCurveTo(195,57,400,112);c.stroke();
      c.fillStyle=dark;
      for(let i=0;i<41;i++){
        const t=i/40;
        c.fillRect(t*400,119-124*t+117*t*t,i%3?1.3:3.25,i%3?13:32);
      }
    }
    for(let j=0;j<42;j++){
      const x=(j%2?401-rnd()*69:rnd()*62),y=32+rnd()*89;
      c.fillStyle=['#294a49c9','#496249ed','#87a05ac2','#a1ad7cd7','#3a645dcc'][j%5];
      c.beginPath();c.arc(x,y,6+rnd()*24,0,pi*2);c.fill();
    }
    c.restore();
    c.fillStyle='#883e31';c.fillRect(.874*w,.707*h,.024*w,.085*h);
    c.fillStyle='#e6c7ae';c.fillRect(.881*w,.72*h,.004*w,.058*h);
    c.fillRect(.876*w,.758*h,.016*w,.008*h);
  };
}
const artPrint=[galleryPrint(false),galleryPrint(true)];
function artFrame(k,x,y,z,w,i){
  const h=w*.541;
  k.box(x,y,z,w,h,.066,'#635045');
  k.sign(x,y,z+.036,w-.081,h-.081,artPrint[i%2],{res:395});
  k.box(x,y-h*.5-.024,z-.013,w,.036,.036,'#b7b0a3');
}
function stairBack(k,left,right,dir,front,depth,pane,idx,open=false,f=0){
  // Chenyong's stair and the shared lavatories are offset by a bay.
  // This is the real level passage beside the steps, on every storey.
  const p=open?right-2.07:right,w=p-left,x=(p+left)/2;
  if(idx!==3)for(const d of [-1,1])frame(k,pane,x+d*w*.25,front-dir*depth,w*.5,false,1);
  if(!open)k.rect(x,front-dir*depth,w,.149,3.736);
  if(open){
    k.rect(x,front-dir*depth,w,.149,3.731);
    const u=(right+p)*.5;
    k.box(u,3.233,front-depth,2.13,1.096,.201,plaster);
    k.box(u,2.948,front-depth+.138,1.704,.337,.126,'#225669');
    k.sign(u,2.951,front-depth+.212,1.647,.302,'四 教   ↑   洗手间',{fg:chalk,bg:null,tracking:.04,res:212});
    k.box(u,2.846,front-.072,1.795,.328,.116,'#225669');
    k.sign(u,2.846,front-.004,1.714,.31,'连廊   ↑   四教',{fg:chalk,bg:null,res:267});
    k.sign(u,2.846,front-.14,1.714,.309,'三教   走廊',{ry:pi,fg:chalk,bg:null,res:220});
    for(const t of [1.93,4.45,7.02])spotlight(k,u,3.514,front-t,.146);
    // The stair stringer forms the west return of this two metre passage.
    // Keep all fittings within the reveal to preserve the two-way route.
    const a=-132.469,b=right-.098,mid=(a+b)*.5,len=depth-.085;
    for(let j=0;j<3;j++){
      k.sign(mid,f?.036:.047,front-.04-len*(j+.5)/3,b-a-.026,len/3-.002,passageFloor,{rx:-half,res:362});
    }
    for(const side of [-1,1]){
      k.local(side<0?a:b,0,front-depth*.5,-side*half,()=>{
        k.box(0,1.84,-.027,len,3.671,.089,'#eae7de');
        k.box(0,.122,.035,len,.224,.071,'#72766f');
        k.box(0,1.269,.031,len,.061,.08,'#a89f8b');
        for(let j=-1;j<=1;j++){
          k.sign(j*len/3,.727,.027,len/3-.007,1.024,ochreTile,{res:268});
          k.box(j*len/3,3.029,.099,.089,.804,.164,'#e1dfd5');
        }
        k.box(0,3.467,.106,len,.114,.223,'#c2c1b9');
        k.box(0,3.401,.183,len,.036,.063,'#a9afa9');
        for(const s of [-1,1]){
          k.box(s*(len*.5-.142),1.69,.046,.19,3.42,.179,plaster);
          k.box(s*(len*.5-.142),.665,.064,.207,1.199,.185,'#d9cbb5');
        }
        if(side>0){
          artFrame(k,-1.457,1.917,.066,1.772,f);
          artFrame(k,1.515,1.917,.066,1.772,f+1);
        }else{
          k.box(-.72,1.872,.061,2.163,.963,.078,'#5c6971');
          k.sign(-.72,1.872,.111,2.089,.896,notice,{res:396});
          k.box(2.815,1.456,.078,.134,.181,.123,'#d5d2bc');
          k.box(2.815,1.457,.142,.103,.107,.026,'#ebeae1');
        }
      });
    }
  }
}
function galleryFloor(k,x1,x2,front,dir,f,idx,depth=2.84){
  const {box,sign,rect}=k;
  const n=Math.max(1,Math.ceil((x2-x1)/3.11)),w=(x2-x1)/n;
  const dark=idx>=2&&(f===1||f>=4);
  const y=f?.031:.049;
  for(let i=0;i<n;i++){
    const x=x1+w*(i+.5);
    sign(x,y,front+dir*depth/2,w-.005,depth-.011,dark?graniteGrid:walkSurface,{rx:-half,res:260});
    if(i%3===1) {
      box(x,3.531,front+dir*1.324,1.074,.097,.237,'#bfbfb8');
      k.lamp(x,3.465,front+dir*1.324,.989,.034,.2,'#ffffe4');
    }
  }
  for(const m of [.129,depth-.526]){
    box((x1+x2)*.5,y+.005,front+dir*m,x2-x1,.011,.046,dark?'#59625e':'#e8dfce');
    box((x1+x2)*.5,y+.006,front+dir*(m+.063),x2-x1,.009,.02,'#686862');
  }
}
function terrazzoGrid(checkered){
  return (c,w,h)=>{
    const random=randomStream(checkered?341:66);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const co=checkered?((i+j)%2?'#a1a6a3':'#d4d2c7'):'#ab8f83';
      c.fillStyle=co;c.fillRect(i*w/8,j*h/8,w/8+.03,h/8+.03);
      if(checkered){c.lineWidth=.9;c.strokeStyle='#6b6968';c.strokeRect(i*w/8,j*h/8,w/8,h/8)}
    }
    for(let i=0;i<8308;i++){
      c.fillStyle=['#faf3df4b','#3337373d','#ffecd337','#8087922a'][i%4];
      c.fillRect(w*random(),h*random(),.55+random()*1.52,.58+random()*1.28);
    }
  };
}
const walkSurface=terrazzoGrid(false),graniteGrid=terrazzoGrid(true);

function teachingWing(k,b,idx,school){
  const {x,z,w,d}=b,{level,local,box,rect}=k;
  const dir=idx===0?-1:1,yaw=dir>0?0:pi;
  const west=x-w*.5,east=idx===3?-75:x+w*.5;
  const face=z+dir*d*.5,lip=2.84,depth=d-lip,front=face-dir*lip;
  const floor=academicBases[idx],pane=glazingBatch(k,0,idx===3?.193:idx>=2?.26:.245);
  const cores=[staircase(idx,[-56.56,-56.034,-134.461,-133.1][idx],front)];
  if(idx===1)cores.push(staircase(1,-22.144,front,'east',3.834,1.303));
  if(idx===2)cores.push(staircase(2,-89.141,front,'east',3.366,1.523));
  if(idx===3)cores.push(staircase(3,-78.824,front,'east',3.812));
  school.stairs.push(...cores);
  const before=k.obstacles.length;
  level(-76,()=>local(0,floor,0,0,()=>{
    const roomStart=[-53,-53,-130,-128.551][idx];
    const end=[-34,-24.4,-95.25,-82.449][idx];
    const r=idx===1?-21:east,levelFront=front;
    // Foundation of the filled volumes. The Baopu vestibule and Dushi
    // through passage have their own floor profile against the sloping road.
    const span=(idx===0?end:idx===1?r:east)-west;
    box(west+span/2,-.549,z,span,1.14,d,stone);
    if(idx===0){
      entranceA(k,pane);
      // The north side of the foyer opens directly to the covered walk.
      local(-29.858,0,-14.092,0,()=>{for(const a of [-1,1])frame(k,pane,a*2.098,0,4.211,true,0)});
      rect(-29.808,-14.072,8.49,.213,3.79);
      box(-33.954,1.856,-18.504,.155,3.737,9.118,plaster);
      rect(-33.954,-18.504,.163,9.119,3.74);
      box(-33.622,-.462,z,1,.959,d,stone);
    }
    if(idx===1){
      box(-17,-.703,z,8,1.016,d,stone);
      local(-17,0,z,0,()=>throughGallery(k,pane));
    }
    if(idx===2){
      local(-91.25,0,z,0,()=>galleryEntry(k,pane,idx));
      eastRecess(k);
    }
    if(idx===3){
      // Two independent arches from Chengchi into the open gallery.
      for(const x of [-126,-85])pondDoor(k,pane,x,-150);
      pondSkin(k,pane,west,east,-150);
      fourthReturn(k,pane);
    }
    if(idx===1)crestWall(k,pane);
    else if(idx!==3)stairGable(k,b,idx,pane);
    local(west,0,z,-half,()=>{
      box(0,11.191,.027,d,23.264,.178,plaster);
      rect(0,.025,d,.181,top);
      for(let j=0;j<6;j++){
        const h=step*j;
        const u=dir*4.47;
        local(u,h,-.081,pi,()=>{
          box(0,.639,0,3.041,1.287,.102,'#d7cebc');
          box(0,1.287,.041,3.048,.061,.074,'#988f81');
          box(0,.121,.036,3.048,.179,.071,'#77766f');
          k.sign(0,.756,.055,3.03,1.019,ochreTile,{res:261});
          artFrame(k,.059,1.966,.041,1.731,j+idx);
          for(const s of [-1,1])box(s*1.39,1.68,.073,.096,3.361,.19,'#d5d2c6');
        });
        for(let i=0;i<8;i++)box(-2.796,h+2.09+i*.107,.193,1.549,.065,.149,'#72878e',0,-.196);
        box(0,h+3.744,.128,d,.189,.246,lintel);
      }
    });
    rect(east-.058,z,.169,d,idx===0?top-step:top,idx===0?step:0);
    for(let f=0;f<6;f++){
      const h=f*step,y=floor+h+.03;
      const start=idx===3&&!f?-123.449:roomStart;
      const stop=idx===0&&f?-28:idx===3&&!f?-87.551:end;
      const count=idx===0?2:idx===1?3:idx===2?4:f?4:3;
      const len=(stop-start)/count;
      const main={idx,f,x1:west,x2:east,z1:z-6,z2:z+6,y};
      if(f&&idx===1){
        school.surfaces.push({idx,f,x1:-24.404,x2:-13.056,z1:-46.01,z2:-45.29,y});
        rect(-18.701,-45.214,11.41,.154,3.779,h);
        rect(-18.72,-45.698,11.42,.803,.19,h-.169);
        k.obstacles.at(-1).cameraOnly=true;
        rect(-24.268,-45.578,.316,1.057,3.757,h);
        rect(-13.068,-45.578,.174,1.057,3.757,h);
      }
      if(!f&&idx===1)main.height=(x,z)=>x>-20?heightAt(0,z)+.04:y;
      school.surfaces.push(main);
      stairSlab(k,west,east,levelFront,dir,depth,cores,f);
      if(f) {
        // A thin one-sided camera stop keeps the view below the slab.
        const slabStart=cores[0].x+cores[0].w*.5;
        const slabEnd=cores[1]?cores[1].x-cores[1].w*.5:east;
        rect((slabStart+slabEnd)*.5,z,slabEnd-slabStart,d,.153,h-.179);
        k.obstacles.at(-1).cameraOnly=true;
      }
      local(0,h,0,0,()=>{
        // The old western core joined a solid wall. Here a common walk
        // continues around its side, without a menu or a loading screen.
        stairBack(k,west,roomStart,dir,front,depth,pane,idx,idx===2,f);
        if(idx===1||idx===2&&f||idx===3){
          const a=idx===1&&f?-20.003:idx===1?-21:idx===2?east:east;
          if(a>end)stairBack(k,end,a,dir,front,depth,pane,idx);
        }
        if(!f&&idx===1){
          box(-22.814,3.365,-55.853,3.188,.29,4.21,plaster);
          rect(-22.686,-57.947,3.391,.154,3.719);
        }
        const lo=[-50,-46.5,west,-127][idx],hi=idx===0&&!f?end:idx===1&&!f?-21:idx===1?-24.4:idx===3?-83:east;
        const startGallery=!f?(idx===0||idx===1?-51:idx===3?-129.5:west):lo;
        const size=hi-startGallery;
        local((startGallery+hi)/2,0,face,yaw,()=>{
          if(idx===1&&f)secondGallery(k,size,f,5);
          else walkway(k,size,lip,f,idx);
          if(f)rect(0,-.151,size,.228,1.477);
        });
        if(f) {
          // The left-hand opening of each rail is the actual west link.
          const a=idx===0?-53.62:idx===1?-60:idx===3?-134:west;
          if(a>west){
            box((a+west)/2,.56,face,(a-west),1.092,.144,'#dce3e1');
            box((a+west)/2,1.147,face,(a-west),.084,.187,'#526878');
            rect((a+west)/2,face,a-west,.192,1.27);
          }
        }
        if(idx===3) {
          if(f)rect(-105.75,-149.942,61.5,.194,3.77);
          rect(east-.107,-143.968,.214,d,3.77);
          if(f){
            rect(-79.03,-137.921,8.023,.241,3.799);
            box(-79.03,1.856,-138.131,7.96,3.759,.241,'#d4d8d8');
            for(let i=-2;i<=2;i++)box(-79.03+i*1.435,1.978,-138.272,1.42,1.623,.091,i%2?'#64849d':'#6c899b');
          }
        }
        galleryFloor(k,west,idx===0&&!f?-33.5:idx===1&&!f?-21:east,front,dir,f,idx);
      });
      for(let i=0;i<count;i++){
        const spec={idx,f,i,x:start+(i+.5)*len,z:front,w:len,d:idx===3?depth-.238:depth,y,dir};
        const office=idx===2&&(f===2||f===4)&&i===0;
        local(0,-floor,0,0,()=>{if(office)school.offices.build(spec);else school.live.build(spec)});
      }
      if(f&&(idx===0||idx===1)){
        const a=idx===0?-28:-20.004;
        local(0,-floor,0,0,()=>school.offices.build({idx,f,i:count,x:(a+east)/2,z:front,w:east-a,d:depth,y,dir}));
      }
    }
    roof(k,b,idx);
  }));
  for(let i=before;i<k.obstacles.length;i++) k.obstacles[i].absolute=true;
  registerSolids(k,()=>k.level(-76,()=>cores.forEach(s=>drawStair(k,s))));
  pane.finish();
}
// In the court-facing photographs, the ground-storey wall is a recessed
// row of four-light casements. Its thick stone piers do not continue through
// the thin, alternating pale-orange sun blades above (Aug 2026, photos 4/6/8).
const plinthPlate=tileFinish('#d2cbbd',5,2),pierPlate=tileFinish('#cbc9bf',2,8);
function groundWindow(k,pane,u,w,id,office){
  const {box,sign}=k;
  const masonry='#cfc9bb',trim='#809298',frame='#354f5e';
  const aw=w-.864,h=2.169,y=.849+h*.5,z=-.213;
  box(u,.403,-.123,w,.837,.33,masonry);
  sign(u,.451,.045,w-.012,.724,plinthPlate,{res:316});
  box(u,.063,-.079,w,.131,.295,'#a4a49b');
  box(u,.822,-.043,aw+.161,.086,.332,'#c8c7be');
  box(u,.872,-.049,aw+.083,.023,.306,'#ebe9da');
  box(u,3.269,-.128,w,.598,.313,'#d1d2cc');
  box(u,3.001,-.153,aw+.024,.13,.269,'#989e9c');
  for(const s of [-1,1]){
    const x=u+s*(w*.5-.218);
    box(x,1.968,-.115,.441,2.395,.312,masonry);
    sign(x,1.939,.043,.429,2.24,pierPlate,{res:253});
    box(u+s*(aw*.5+.016),1.917,-.058,.052,2.068,.258,'#b7b7ab');
    box(u+s*(aw*.5-.035),y,z,.087,h,.12,frame);
    box(u+s*(aw*.5-.039),y,z+.068,.044,h,.035,trim);
  }
  for(const y of [.908,2.521,2.977]){
    box(u,y,z,aw,.076,.113,frame);
    box(u,y,z+.06,aw,.033,.019,trim);
  }
  for(let j=-1;j<2;j++){
    const x=u+j*aw*.246;
    box(x,y,z,.063,h,.12,frame);
    box(x,y,z+.065,.036,h,.033,'#b2bec0');
    box(x,1.242,z+.075,.056,.134,.036,alloy);
  }
  for(const s of [-1,1])box(u+s*aw*.236,2.952,z+.072,aw*.414,.037,.039,'#aab5b8');
  if(office){
    box(u,y,z-.054,aw,h,.047,frame);
    sign(u,y,z-.021,aw-.066,h-.039,windows[(id+1)%3],{res:248});
  }else{
    pane(u,y,z-.009,aw-.034,h-.062);
    // Blinds sit behind the glass. Some open wide enough for sight lines
    // through the classroom to the other court.
    const gap=[.42,.98,.89,.91,.54,.45,.79,.99][id%8],drop=.243+.043*(id%4);
    box(u,2.835,-.416,aw+.079,drop,.065,'#879ead');
    for(const s of [-1,1]){
      const x=u+s*aw*(gap*.25+.25),span=aw*(1-gap)*.5;
      box(x,1.895,-.405,span,1.99,.087,'#638092');
      for(let j=1;j<span/.081;j++)box(x-span*.5+j*.081,1.913,-.344,.038,1.909,.026,'#7a97a1');
    }
  }
}
function fanLight(k,u,w,f,id,office,pane){
  const {box,sign}=k;
  const x=u+w*.5,shade=f===1?'#e89554':f===2?'#d6a879':f===3?'#e59859':f===4?'#d59e6a':'#e7b277';
  const fw=w-.088;
  if(office){
    box(u,1.96,-.147,w,2.886,.357,'#364e67');
    sign(u,1.926,.038,fw,2.686,windows[(id+f)%4],{res:205});
  }else{
    // The inner classroom has a separate set of casements. Real rays
    // from the gallery cross both openings to the pond and the willows.
    pane(u,2.104,.032,fw,2.167);
    box(u,3.144,.023,w,.112,.137,'#506673');
  }
  for(const j of [-1,0,1])box(u+j*fw*.5,1.93,.069,.049,2.646,.111,'#344958');
  box(u,2.803,.075,w,.049,.115,'#798795');
  box(x,2.145,.481,.058,2.336,1.033,shade);
  box(x,2.145,1.014,.062,2.344,.041,'#fff4db');
}
function pondSkin(k,pane,left,right,north,office=false){
  const {local,box,sign}=k,len=right-left;
  local((left+right)*.5,0,north,pi,()=>{
    const span=office?4:16,w=len/span;
    const slots=office?[[left,right,4]]:[[left,-128.551,2],[-123.449,-87.551,9],[-82.449,right,2]];
    let j=0;
    for(const [a,b,count] of slots){
      const cell=(b-a)/count;
      for(let n=0;n<count;n++)groundWindow(k,pane,(left+right)*.5-b+(n+.5)*cell,cell,j++,office);
    }
    // The low level has an unbroken white overhang before the first row of
    // perforated aluminium panels. White edging is visible on each orange fin.
    box(0,3.177,.306,len,.304,1.211,'#c8cbc6');
    box(0,3.281,.885,len,.323,.118,'#ecece3');
    box(0,3.109,.894,len,.047,.161,'#b5bbb7');
    for(let f=1;f<6;f++)local(0,f*step,0,0,()=>{
      box(0,3.387,.357,len,.177,1.172,'#d9dad1');
      box(0,3.384,.905,len,.119,.133,lintel);
      box(0,.232,.278,len,1.123,1.131,'#a9b0b3');
      box(0,.342,.857,len,1.344,.097,'#d4d8d6');
      for(let i=0;i<span;i++){
        const u=-len*.5+w*(i+.5);
        for(const s of [-1,1])fanLight(k,u+s*w*.25,w*.5,f,2*i+(s+1)*.5,office,pane);
        sign(u,.363,.918,w-.013,1.279,screen,{res:436});
        box(u+w*.5,.353,.916,.043,1.313,.041,'#e2e4df');
      }
      box(0,1.038,.872,len,.078,.216,'#e8e9e2');
      box(0,.974,.952,len,.039,.042,'#b5c1c3');
      box(0,-.311,.908,len,.068,.129,'#ecece4');
    });
    box(0,top+.16,.403,len,1.357,1.095,'#d4d9d6');
    box(0,top+.903,.401,len,.125,1.173,'#e2e6e1');
  });
}
const passageTile=tileFinish('#eeeae1',6,5);
function passageFloor(c,w,h){
  c.fillStyle='#af9485';c.fillRect(0,0,w,h);
  const rnd=randomStream(718);
  for(let i=0;i<14613;i++){
    c.fillStyle=['#fcf2df94','#49353368','#68585261','#ecdcbf86'][i%4];
    c.fillRect(rnd()*w,rnd()*h,.71+1.87*rnd(),.72+2.22*rnd());
  }
  for(const x of [0,w*.5,w-1]){c.fillStyle='#65493d8d';c.fillRect(x,0,1.5,h)}
  for(let j=0;j<3;j++){
    c.fillStyle='#634d4785';c.fillRect(0,h*j/3,w,1.25);
  }
  for(const t of [0,w*.914]){
    c.fillStyle='#859b8d9b';c.fillRect(t,0,w*.086,h);
    c.fillStyle='#735d50c9';c.fillRect(t? t:w*.086,0,2,h);
  }
  c.fillStyle=gradient(c,0,0,w,0,['#38251f6e','#f5f2d70c','#f2eee02c','#533e3570']);c.fillRect(0,0,w,h);
}
function passagePlanter(k,x,z){
  const {cyl,box,rect}=k;
  cyl(x,.188,z,.247,.165,.369,'#99684d',12);
  cyl(x,.374,z,.27,.266,.091,'#c4936f',12);
  cyl(x,.427,z,.237,.237,.021,'#594734',12);
  rect(x,z,.466,.466,.504);
  for(let j=0;j<15;j++){
    const a=j*2.4,t=.067+j*.021,y=.439+.172*(1-t);
    const h=.552-j*.023,l=Math.hypot(t,h);
    const b=Math.atan2(t,h);
    box(x+t*.5*Math.sin(a),y+h*.5-.086,z+t*.5*Math.cos(a),.113,l,.029,
      ['#597348','#527840','#65873a','#799444'][j%4],a,b);
  }
}
function pondDoor(k,pane,x,north){
  const {local,box,sign,rect,cyl}=k;
  const east=x>-100;
  local(x,0,north,pi,()=>{
    for(const s of [-1,1]){
      box(s*2.329,1.836,-.147,.472,3.715,.423,'#cdcac0');
      sign(s*2.328,1.544,.073,.445,3.054,pierPlate,{res:227});
      box(s*2.324,.119,.011,.499,.228,.328,'#a6a69f');
      box(s*2.113,1.601,-.471,.128,3.211,.62,'#9d9b91');
      rect(s*2.329,-.187,.495,.496,3.693);
      const z=-4.594;
      box(s*2.453,1.836,z,.176,3.686,9.13,'#ede9df');
      box(s*2.341,.099,z,.066,.172,9.126,'#7d8071');
      box(s*2.346,1.518,z,.057,.055,9.127,'#b7b5a7');
      rect(s*2.413,z,.279,9.169,3.65);
      for(let j=0;j<3;j++)sign(s*2.357,.846,-1.53-j*3.041,3.038,1.329,passageTile,{ry:-s*half,res:330});
      if(s===(east?-1:1)){
        box(s*2.301,1.813,-4.489,.103,1.477,2.483,metal);
        sign(s*2.242,1.814,-4.489,2.393,1.398,notice,{ry:-s*half,res:430});
        rect(s*2.302,-4.489,.123,2.484,1.496,1.047);
      }else{
        for(let j=0;j<3;j++){
          const u=-2.667-j*1.918;
          box(s*2.322,1.801,u,.073,1.261,.783,'#a1724c');
          sign(s*2.282,1.81,u,.724,1.183,galleryBoard,{ry:-s*half,res:194});
        }
      }
      passagePlanter(k,s*1.974,-8.511);
    }
    box(0,3.393,-.423,4.336,.646,.848,plaster);
    box(0,.019,-.131,4.262,.051,1.61,lintel);
    box(0,.016,.764,4.339,.042,.226,'#b1b5ac');
    box(0,3.233,.997,3.116,.377,.095,'#314d62');
    sign(0,3.235,1.053,2.952,.342,'四教  ·  弘毅楼',{fg:'#fff4da',bg:null,pad:.04,tracking:.092,res:361});
    const blade=(east?-1:1)*2.337;
    box(blade,2.651,.71,.079,.473,1.408,'#20567b');
    box(blade,2.899,.706,.097,.041,1.446,'#c0c8c8');
    for(const s of [-1,1]){
      sign(blade+s*.043,2.648,.719,1.312,.424,'四 教',{ry:s*half,bg:null,fg:chalk,pad:.026,res:219});
      cyl(blade,3.042,.585+s*.277,.018,.018,.294,metal,6);
    }
    local(0,.009,-.671,0,()=>entryGlass(k,pane,true));
    box(0,.006,-4.894,4.729,.052,8.547,'#ac9284');
    for(let i=0;i<3;i++){
      sign(0,.037,-2.059-i*2.834,4.624,2.833,passageFloor,{rx:-half,res:413});
      spotlight(k,0,3.527,-2.009-i*2.998,.187);
    }
    box(0,3.613,-4.718,4.904,.132,9.314,'#f6f4ed');
    box(0,3.307,-9.069,4.825,.619,.241,'#e6e4dd');
    sign(0,3.303,-9.198,2.434,.328,'↑   澄  池',{bg:'#215953',fg:chalk,ry:pi,res:235});
    sign(0,3.302,-8.938,2.753,.353,east?'楼梯  ←     教室  →':'←  教室     →  楼梯',{fg:'#26566c',bg:null,res:330});
    // The two arcades have no solid collision across either end. Walkers
    // can stay in the outdoor world and continue to the southern court.
  });
}
// A view through the science windows needs the same façade and two openings,
// without the teaching collision volumes, furniture or the other five wings.
// All geometry remains relative to the caller's local transform.
export function hongyiFacade(k){
  const {box,sign,local}=k;
  let serial=0;
  const glass=(x,y,z,w,h)=>{
    box(x,y,z-.043,w,h,.063,'#334c60');
    sign(x,y,z-.008,w,h,windows[serial++%4],{res:190});
  };
  pondSkin(k,glass,-136.5,-75,-150);
  for(const x of [-126,-85])local(x,0,-150,pi,()=>{
    for(const s of [-1,1]){
      box(s*2.329,1.722,-.148,.477,3.486,.418,'#cdcac0');
      box(s*1.624,1.483,-.417,.828,2.937,.125,'#557387');
      box(s*1.214,1.483,-.354,.089,2.944,.118,'#274057');
      box(s*1.638,.401,-.343,.867,.786,.093,'#a8b9bc');
    }
    box(0,1.525,-.802,4.299,3.051,.156,'#273d4b');
    box(0,.027,-.159,4.271,.062,1.777,lintel);
    box(0,3.232,.997,3.113,.377,.094,'#314d62');
    sign(0,3.234,1.053,2.952,.342,'四教  ·  弘毅楼',{fg:'#fff4da',bg:null,pad:.04,tracking:.092,res:204});
  });
  box(-105.75,11.36,-143.8,61.5,22.74,10.981,'#e7e8e3');
}

function fourthReturn(k,pane){
  const {box,local,rect}=k,oz0=-148.5,north=-150,east=-75;
  box(east-.13,11.461,-144,.26,22.844,12,plaster);
  box(-79.03,3.791,-139.512,8,.179,2.998,porcelain);
  // The administration return is slightly set back from the classrooms.
  const inset=oz0-north;
  box(east-.012,1.77,(north+oz0)*.5,.195,3.54,inset,'#c2c1b7');
  for(let f=1;f<=6;f++){
    box(east-.011,f*step+.261,north+inset*.5-.513,.207,f===6?1.01:1.413,inset+1.017,'#d0d3d1');
    if(f!==6)box(east-.069,f*step+2.17,north+inset*.5-.53,.199,2.373,inset+.982,'#395365');
  }
  // Short southern return abutting the administrative wing.
  box(-79.043,13.185,-135.001,7.914,19.323,6.021,porcelain);
  rect(-79.043,-135.001,7.914,6.021,top-step,step);
  box(-79.044,top+.465,-135.012,8.118,.898,6.206,porcelain);
  box(-79.044,top+.951,-135.012,8.282,.155,6.37,lintel);
  // The south face, including the round windows, is part of officeElevation.
  {
    const size=5.68;
    local(-83,0,-135,-half,()=>{
      box(0,13.24,.118,size-.377,18.657,.226,'#647885');
      for(let l=0;l<5;l++){
        const y=3.8*(l+1);
        const u=(size-.824)*.25;
        for(const q of [-1,1])bay(k,q*u,y+2.007,.249,u*2-.084,2.642,2,3);
        box(0,y+.181,.289,size,.54,.39,plaster);
      }
      for(const s of [-1,1])box(s*(size*.5-.316),top*.5,.398,.212,top,.334,porcelain);
    });
  }
  local(-79.3,0,-135,0,()=>galleryEntry(k,pane,3,6));
}

export function teachingExteriors(k,blocks){
  const school={live:createLiveClasses(k),offices:createGroupOffice(k),stairs:[],surfaces:[]};
  [0,1,6,7].forEach((n,i)=>{
    const [x,z,w,d]=blocks[n];teachingWing(k,{x,z,w,d},i,school);
  });
  const links=buildSharedWings(k);
  k.school=schoolPlan(school.live,school.offices,links,school.stairs,school.surfaces);
  firstCourt(k);
  upperCourt(k);
}
