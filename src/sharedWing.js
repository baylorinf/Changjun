import * as T from 'three';
import {makeKit,randomStream} from './kit.js';
import {heightAt} from './terrain.js';
import {buildWashSuite,washOffset} from './washrooms.js';

const pi=Math.PI,Q=pi/2,STEP=3.8;
const porcelain='#edf0ee',aluminum='#90a2ae',frame='#43586b',teal='#255d6d',indigo='#317abb';
const upperThick=.206;
const ochre=(c,w,h)=>{
  const rnd=randomStream(444);
  c.fillStyle='#b7a88c';c.fillRect(0,0,w,h);
  const nx=14,ny=5;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const q=Math.floor(rnd()*7);
    c.fillStyle='rgb('+(238-q)+','+(222-q)+','+(185-q)+')';
    c.fillRect(i*w/nx+.44,j*h/ny+.44,w/nx-.88,h/ny-.88);
  }
  const fade=c.createLinearGradient(0,0,0,h);
  for(const [p,a] of [[0,.18],[.23,.012],[.86,.011],[1,.15]])fade.addColorStop(p,'rgba(73,59,48,'+a+')');
  c.fillStyle=fade;c.fillRect(0,0,w,h);
};
const plans=[
  {idx:1,south:-26,north:-46,left:-53.098,right:-50,west:-61.058,mid:-35.24,
   from:-52.25,to:-50,axis:-51.61,low:heightAt(0,-25.4)+.03,high:heightAt(0,-58)+.03,level:-.443},
  {idx:3,south:-117,north:-138,left:-131.99,right:-129.28,west:-138.952,mid:-127.5,
   from:-131.1,to:-130.4,axis:-130.61,low:.03,high:.03,level:.03}
];
// The inter-building height change is not the rise to the storey above.
// Leave the long central landing level so both sets of cubicles and both
// door thresholds stand on the same floor, even at Jueyuan.
function treads(p){
  if(p.idx===3)return [{z1:p.north,z2:p.south,h:p.level}];
  const edges=[p.south];
  const values=[p.low];
  for(let i=0;i<6;i++){
    edges.push(-27.041-.349*i);
    values.push(p.low+(p.level-p.low)*(i+1)/6);
  }
  for(let i=0;i<2;i++){
    edges.push(-40.698-.373*i);
    values.push(p.level+(p.high-p.level)*(i+1)/2);
  }
  edges.push(p.north);
  return values.map((h,i)=>({z2:edges[i],z1:edges[i+1],h}));
}
function speckle(c,w,h){
  const r=randomStream(4530);
  c.fillStyle='#c5bab0';c.fillRect(0,0,w,h);
  for(let i=0;i<5400;i++){
    c.fillStyle=['#55596065','#ebe8e4cc','#a089795a','#93645450'][i%4];
    c.fillRect(r()*w,r()*h,.65+r()*1.1,.67+r()*1.05);
  }
  for(let i=0;i<=6;i++){
    c.fillStyle='#907f77';c.fillRect(i*w/6,0,.74,h);
    if(i<3)c.fillRect(0,i*h/2,w,.74);
  }
  const shade=c.createLinearGradient(0,0,w,0);
  for(const [a,b] of [[0,.17],[.11,0],[.88,0],[1,.12]])shade.addColorStop(a,'rgba(31,46,63,'+b+')');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
}
function tile(c,w,h){
  c.fillStyle='#b4c0c3';c.fillRect(0,0,w,h);
  const r=randomStream(843);
  for(let i=0;i<7;i++)for(let j=0;j<10;j++){
    const X=i*w/7,Y=j*h/10,a=230-Math.floor(5*r());
    c.fillStyle='rgb('+a+','+(a+5)+','+a+')';c.fillRect(X+.5,Y+.6,w/7-1,h/10-1);
    c.fillStyle='#ffffff96';c.fillRect(X+.5,Y+.6,w/7-1,.71);
  }
}
function panel(k,x,z){
  const {box}=k;
  box(x,3.445,z,1.125,.106,.326,'#879193');
  k.lamp(x,3.384,z,1.057,.044,.298,'#fffcec');
  box(x,3.36,z,.921,.017,.015,'#c6cfce');
}

// The close model is shared by every storey. Thin highlights and running
// water stay separate from the world batches so that only one tap can run.
function suiteModel(){
  const k=makeKit(new T.Scene(),3402,{terrain:false});
  buildWashSuite(k,panel);
  const root=k.finish();
  root.name='西连廊 · 洗手间内景';
  root.traverse(o=>{o.castShadow=false});
  // The long shot keeps a real gap into a low-detail tiled room. From
  // across the court the mirrors and partitions remain visible through it.
  const far=makeKit(new T.Scene(),3478,{terrain:false}),{box}=far;
  for(const s of [-1,1]){
    const c=washOffset*s;
    box(-3.933,.001,c,7.825,.012,4.605,'#a5b3b2');
    box(-7.78,1.856,c,.11,3.69,4.645,'#cbd2ce');
    box(-7.708,2.713,c,.036,1.06,3.716,'#849eac');
    for(let j=0;j<6;j++)box(-7.654,2.286+j*.166,c,.066,.059,3.757,'#b5bdbf');
    for(const t of [-1,1]){
      box(-3.926,1.877,c+2.283*t,7.826,3.758,.107,'#d3dad5');
      box(-5.19,1.18,c+1.408*t,5.064,2.131,1.425,t===1&&s===1?'#b5c4c8':'#5b8e92');
    }
    box(-1.283,1.74,c-2.112,2.018,1.13,.141,'#94b4be');
    box(-1.278,.426,c-1.862,2.11,.834,.659,'#b2bfba');
    for(const t of [-1,1])box(-1.278+t*.538,.907,c-1.81,.572,.131,.418,'#e8eae7');
    box(-1.264,.263,c+1.738,1.747,.479,.893,'#b4c2bd');
    box(-1.649,1.017,c+1.997,.054,1.571,.078,'#6d9184',.21);
  }
  const proxy=far.finish();proxy.traverse(o=>{o.castShadow=false});
  return {root,proxy,obstacles:k.obstacles};
}
// A floor plate hides the adjacent rooms vertically. Weight the vertical
// distance to avoid drawing six sets of taps and ceramics on a landing.
class SuiteLOD extends T.LOD {
  update(camera){
    const {elements:c}=camera.matrixWorld,{elements:m}=this.matrixWorld;
    const dx=c[12]-m[12],dy=Math.max(0,Math.abs(c[13]-m[13])-1.819);
    const dz=Math.max(0,Math.abs(c[14]-m[14])-3.742);
    const near=this.levels[0].object,far=this.levels[1].object;
    const distance=near.visible?16:14.8;
    near.visible=dx>-5.8&&dx*dx+dy*dy*81+dz*dz<distance*distance;
    far.visible=!near.visible;
  }
}
function placeSuite(k,p,f,model,spots){
  const x=p.left,z=p.mid,y=p.level+f*STEP;
  const scale=(p.left-p.west)/7.96;
  const taps=[{left:0},{left:0}],nozzles=[];
  const detail=model.root.clone(true);
  detail.traverse(o=>{
    const i=o.userData.suiteTap;
    if(i!==undefined)nozzles.push([o,taps[i]]);
  });
  const lod=new SuiteLOD();
  lod.name=(p.idx===1?'一二':'三四')+'教 · '+(f+1)+'F 公共盥洗区';
  lod.position.set(x-3.971*scale,y+1.679,z);
  detail.position.set(3.971*scale,-1.679,0);
  detail.scale.set(scale,1,1);
  lod.addLevel(detail,0);
  const proxy=model.proxy.clone(true);
  proxy.position.copy(detail.position);proxy.scale.copy(detail.scale);
  lod.addLevel(proxy,14.8);
  k.root.add(lod);
  for(const o of model.obstacles){
    k.obstacles.push({...o,x:x+o.x*scale,z:z+o.z,x1:x+o.x1*scale,x2:x+o.x2*scale,
      z1:o.z1+z,z2:o.z2+z,bottom:y+o.bottom,top:y+Math.min(STEP,o.top),absolute:true});
  }
  k.anim((time,dt)=>{
    for(const tap of taps)if(tap.left>0)tap.left=Math.max(0,tap.left-dt);
    for(const [o,tap] of nozzles){
      o.visible=tap.left>0;
      if(o.visible)o.scale.y=.94+.065*Math.cos(time*36);
    }
  });
  const targets=[];
  for(const [i,tap] of taps.entries()){
    const d=z+(i?-washOffset:washOffset),gender=i?'女':'男';
    const spot={name:gender+'洗手间',label:'洗手',r:1.127,icon:'wc',action:'wash',tap,
      x:x-1.346*scale,y,z:d-.947,idx:p.idx,f};
    spots.push(spot);targets.push({...spot,door:{x,y,z:d}});
  }
  return targets;
}

function louver(k,x,y,z,w,side){
  const {local,box}=k;
  local(x,y,z,side*Q,()=>{
    box(0,1.976,.015,w+.1,1.847,.102,'#777f85');
    box(0,1.97,.084,w,1.769,.078,'#354a5c');
    for(let i=0;i<7;i++)box(0,1.232+.251*i,.182,w-.065,.146,.155,'#adbdc5',0,-.22);
    box(0,1.071,.142,w+.217,.094,.381,'#bfc9ca');
    for(const v of [-1,1])box(v*w/2,1.972,.15,.068,1.808,.177,'#9ba5a7');
  });
}
function wayfinder(k,x,y,z,idx,f){
  const {local,box,sign,cyl}=k;
  const firstPair=idx===1;
  local(x,y,z,Q,()=>{
    box(0,2.64,.784,.097,.436,1.168,teal);
    box(0,2.873,.784,.136,.05,1.205,'#94a89e');
    for(const s of [-1,1]){
      sign(s*.051,2.643,.785,1.102,.375,'洗手间  WC',{ry:s*Q,bg:null,fg:'#f9ffef',pad:.04,res:268});
      if(f!==5||!firstPair)cyl(0,3.216,.786+s*.385,.022,.022,.695,frame,6);
    }
    if(firstPair&&f===5)box(0,2.763,.155,.117,.251,.311,frame);
    box(0,1.724,.093,.716,.924,.139,'#76858b');
    sign(0,1.72,.165,.665,.876,(f+1)+'F',{fg:'#fff9e8',bg:'#27637b',res:154,pad:.142});
    box(0,1.219,.093,.721,.041,.147,'#ffbe71');
    // Facing the west wall puts the south end (+z, 一教/三教) on the left.
    box(0,.986,.043,1.319,.243,.055,'#76858b');
    sign(0,.986,.074,1.293,.216,firstPair?'← 一教    二教 →':'← 三教    四教 →',{bg:'#e9f2ed',fg:'#196475',pad:.089,res:374});
  });
}
function washFront(k,p,y,f){
  const {box,local,sign}=k,left=p.left,mid=p.mid;
  for(const s of [-1,1]){
    const az=mid+washOffset*s,female=s<0;
    const tint=female?'#9a646f':'#316987';
    local(left,y,az,Q,()=>{
      // The dark rebate abuts the open doorway, with no collision across it.
      for(const d of [-1,1]){
        box(d*1.62,1.853,.025,1.472,3.702,.135,'#dce6e0');
        sign(d*1.623,1.822,.104,1.437,3.626,tile,{res:272});
        box(d*.923,1.289,.117,.081,2.578,.138,'#90a7a7');
        box(d*1.607,.085,.115,1.353,.163,.084,'#859392');
      }
      box(0,3.089,.086,1.83,1.065,.094,porcelain);
      box(0,2.557,.119,1.926,.087,.176,'#779495');
      box(0,2.93,.168,1.569,.564,.071,tint);
      sign(0,2.935,.209,1.536,.492,female?'女洗手间   WOMEN':'男洗手间    MEN',{res:342,fg:'#fffdf2',bg:tint,pad:.085});
      box(s*1.557,1.826,.139,.472,.618,.057,tint);
      sign(s*1.555,1.831,.17,.461,.605,female?'女':'男',{fg:'#fffdf0',bg:tint,res:128});
    });
  }
  wayfinder(k,left+.078,y,mid,p.idx,f);
}
function envelope(k,p,y,f){
  const {box,rect}=k;
  const {south,north,west,left,mid,idx}=p;
  const span=south-north,middle=(south+north)*.5;
  const x0=west-.013,w=left-west,xc=(left+west)/2;
  box(x0,y+1.91,middle,.109,3.799,span,'#e7eae9');
  rect(x0,middle,.117,span,3.79,y);
  box(x0-.071,y+3.6,middle,.167,.231,span,'#cfd7d9');
  box(x0-.117,y+3.469,middle,.137,.058,span,'#b1bbbd');
  // Ventilation grilles repeat along the street side of the service block.
  for(let i=0;i<5;i++)louver(k,x0-.063,y,mid+(i-2)*3.711,2.96,-1);
  const z0=mid-washOffset-2.35,z1=mid+washOffset+2.35;
  for(const [a,b] of [[north,z0],[z1,south]]){
    const width=w-(idx===3?.613:0),len=b-a;
    box(west+width/2,y+1.842,(a+b)/2,width,3.762,len,'#e4e8e4');
    rect(west+width/2,(a+b)/2,width,len,3.788,y);
    const x=west+width;
    louver(k,x,y,(a+b)/2,Math.min(3.814,len-.624),1);
    box(x+.046,y+.201,(a+b)/2,.074,.422,len,'#b6bebb');
    box(x+.059,y+.436,(a+b)/2,.122,.054,len,'#c5cbc8');
    box(x+.127,y+3.365,(a+b)/2,.248,.145,len,'#cbd1cf');
    box(x+.246,y+3.308,(a+b)/2,.052,.084,len,'#98a4aa');
    if(idx===1&&b===south){
      k.sign(x+.058,y+.775,south-3.917,1.064,.241,'小心台阶',{ry:Q,fg:'#59462c',bg:'#f4d688',res:239,pad:.148});
    }
  }
  box(xc,y-.118,middle,w,.235,span,'#d7dedd');
  // Backing boards behind the louvres finish the corridor from either end.
  for(const s of [-1,1]){
    const z=s===1?south-.044:north+.044;
    box(xc-.44,y+1.68,z,w-.903,3.41,.141,'#e4e9e9');
    box(xc-.439,y+.284,z+.071*s,w-.911,.511,.063,'#b7c0c3');
  }
  washFront(k,p,y,f);
}

function buildSurface(k,p,f,list,x1,x2,z1,z2,y,{step=false,trim=true,height}={}){
  const w=x2-x1,d=z2-z1,cx=(x1+x2)/2,cz=(z1+z2)/2;
  if(f<6)list.push({idx:p.idx,f,x1,x2,z1,z2,y,...height&&{height}});
  const {box,sign}=k,h=f?upperThick:.734;
  box(cx,y-h*.5-.004,cz,w,h,d,step?'#9b9994':'#dde4e6');
  if(f===6){
    box(cx,y+.001,cz,w,.019,d,'#879295');
    return;
  }
  if(!step){
    const n=Math.max(1,Math.round(d/.944));
    for(let i=0;i<n;i++){
      sign(cx,y+.002,z1+d*(i+.5)/n,w-.008,d/n-.002,speckle,{rx:-Q,res:236});
    }
    if(trim)for(const side of [-1,1]){
      const x=cx+side*(w*.5-.231);
      box(x,y+.005,cz,.081,.006,d,'#4e7165');
      box(x+side*.076,y+.006,cz,.037,.008,d,'#838d83');
    }
  }else{
    box(cx,y-.011,cz,w,.034,d+.004,'#b9b5aa');
    box(cx,y-.015,z2+.001,w,.039,.023,'#dadbd5');
    for(const amount of [.044,.071,.099])box(cx,y+.009,z2-amount,w-.073,.005,.008,'#726b64');
    for(const s of [-1,1])box(cx+s*w*.31,y-.001,cz,.008,.019,d,'#88847f');
  }
}
function returnStrip(k,ax,az,bx,bz,h0,h1,style,barred,collide=true){
  const {local,box,rect}=k;
  const d=Math.hypot(bx-ax,bz-az),a=Math.atan2(az-bz,bx-ax),dh=h1-h0,h=(h0+h1)*.5;
  const len=Math.hypot(d,dh),r=Math.atan2(dh,d),pitch=dh/d;
  local((ax+bx)/2,h,(az+bz)/2,a,()=>{
    const strip=(y,z,ht,t,col,pad=.021)=>{
      if(!dh||ht<.215)return box(0,y,z,len+pad,ht,t,col,0,0,r);
      // Cut the two ends vertically instead of leaving the triangular gaps
      // a tilted box would create where the sloping parapet meets a landing.
      const n=Math.ceil(d/.052);
      for(let j=0;j<n;j++){
        const u=d*((j+.5)/n-.5);
        box(u,y+u*pitch,z,d/n+.003,ht,t,col);
      }
    };
    if(style===0){
      strip(.323,-.046,1.366,.249,'#e5e9ed',.033);
      strip(-.238,-.037,.147,.395,'#d5dce1',.042);
      strip(-.325,-.046,.053,.431,'#f3f6f4',.031);
      strip(.99,.041,.077,.141,'#acbac4');
      strip(1.053,-.042,.104,.351,'#f4f7f7',.044);
      if(barred){
        const n=Math.max(1,Math.round(d/.231));
        for(const v of [1.147,1.553,1.879])strip(v,-.042,.052,.074,'#384856');
        for(let j=0;j<n;j++){
          const u=d*((j+.5)/n-.5);
          box(u,1.49+u*pitch,-.042,.027,.749,.04,'#405664');
        }
      }
    }else{
      const roof=style===2;
      strip(roof?.301:.526,.041,roof?1.407:1.828,.224,'#e9eef0',.041);
      strip(roof?.981:1.435,.041,.072,.247,'#f5f5f2',.045);
      strip(-.322,.041,.097,.277,'#c3cad0');
      if(!roof){
        strip(.493,-.207,.959,.251,'#eddeb7',.036);
        strip(1.053,-.221,.238,.326,'#716e6c',.052);
        strip(1.159,-.222,.022,.357,'#8b8786',.046);
        if(len>2){
          const bays=Math.max(1,Math.round(d/3));
          for(let j=0;j<bays;j++){
            const u=d*((j+.5)/bays-.5);
            k.sign(u,.501,-.336,d/bays,.826,ochre,{ry:pi,res:189});
          }
        }
      }
    }
    if(collide)rect(0,-.063,d,.264,Math.abs(dh)+(style===0?(barred?2.088:1.391):1.785),-.269-Math.abs(dh)/2);
  });
}
function bluePost(k,x,z,y,pale=false){
  const {box,cyl,rect,circle}=k;
  if(pale) {
    box(x,y+1.681,z,.334,3.917,.329,'#e0e5e4');
    box(x,y+.231,z,.383,.632,.381,'#8b9aa4');
    box(x,y+.587,z,.395,.073,.399,'#c3c7c6');
    rect(x,z,.372,.37,3.776,y);
  }else{
    cyl(x,y+1.754,z,.258,.258,3.64,indigo,16);
    cyl(x,y+.107,z,.269,.269,.223,'#215985',14);
    cyl(x,y+3.471,z,.282,.262,.107,'#326e9c',12);
    circle(x,z,.261,3.678,y);
  }
}
function handrail(k,x,z0,z1,y0,y1){
  const {beam,rect}=k;
  const r=(y1-y0)/(z1-z0);
  for(let j=0;j<3;j++){
    const z=z0+(z1-z0)*j/2,y=y0+(z-z0)*r;
    beam(x,y-.144,z,x,y+.898,z,.026,aluminum,8);
  }
  beam(x,y0+.916,z0,x,y1+.916,z1,.039,'#5c696d',10);
  const d=Math.abs(z1-z0);
  rect(x,(z1+z0)*.5,.08,d,Math.abs(y1-y0)+1.189,Math.min(y0,y1)-.156);
}
function jueyuan(k,p,f,surfaces,rows){
  if(f===6)return; // The return above the 6F parapet is open to the sky.
  const base=f*STEP,{left,right,north,south,high,low,level}=p;
  const {box,rect,beam}=k;
  const upper=f>0;
  const wingEast=-46.5,turn=-42;
  for(const [i,{z1,z2,h}] of rows.entries()){
    buildSurface(k,p,f,surfaces,left,right,z1,z2,h+base,{step:i>0&&i!==6&&i!==8});
    if(i===6||i===8){
      box((right+left)/2,h+base-.025,z2-.027,right-left,.044,.105,'#c6c1b0');
      for(const t of [.036,.069,.101])box((right+left)/2,h+base+.008,z2-t,right-left-.104,.006,.009,'#766f62');
    }
  }
  buildSurface(k,p,f,surfaces,right,wingEast,north,turn,high+base,{trim:false});
  for(const [az,bz,ya,yb] of [[south,-27.041,low,low],[-27.041,-29.119,low,level],
     [-29.119,-40.693,level,level],[-40.693,-41.438,level,high],[-41.438,turn,high,high]]){
    if(upper)returnStrip(k,right,az,right,bz,base+ya,base+yb,0,f===5);
  }
  if(upper){
    returnStrip(k,right,turn,wingEast,turn,base+high,base+high,0,f===5);
    returnStrip(k,wingEast,turn,wingEast,north,base+high,base+high,0,f===5);
  }else{
    // Garden-level side opening at the top of the low plinth. One short
    // lateral tread hugs the paved slope below it.
    const z1=-40.517,z2=-37.868,mid=(z1+z2)/2,edge=right+.632;
    const sideY=z=>(heightAt(0,z)+level)*.5+.005;
    const w=edge-right,d=z2-z1;
    box((edge+right)/2,sideY(mid)-.079,mid,w,.158,d,'#bab7a8',0,Math.atan(.0335));
    box(edge-.023,sideY(mid)-.021,mid,.047,.055,d,'#d9d5c4',0,Math.atan(.0335));
    surfaces.push({x1:right,x2:edge,z1,z2,y:sideY(mid),height:(x,z)=>sideY(z),idx:p.idx,f});
    for(const [a,b] of [[-29.09,z2],[z1,turn]]){
      const d=Math.abs(a-b),h=a===z1?high:level;
      box(right-.101,h-.194,(a+b)/2,.291,1.023,d,'#b7bcbb');
      box(right-.104,h+.339,(a+b)/2,.341,.071,d,'#dce1e1');
      rect(right-.092,(a+b)/2,.289,d,1.367,h-.72);
      if(a!==z1){
        for(let n=0;n<5;n++){
          const z=a+(b-a)*(n+.5)/5;
          beam(right-.098,h+.351,z,right-.098,h+.998,z,.023,frame,6);
        }
        beam(right-.098,h+.998,a,right-.098,h+.998,b,.038,frame);
      }
    }
    handrail(k,right-.194,-26.942,-29.125,low,level);
  }
  if(f<5){
    for(const [x,z,dy] of [[right-.294,-26.499,low],[right-.292,-29.657,level],[right-.292,-34.176,level],
       [right-.292,-36.449,level],[right-.296,-41.664,high],[wingEast-.302,-42.279,high]]){
      bluePost(k,x,z,base+dy,!f);
    }
  }
  for(const [z0,z1,y0,y1] of [[-26.913,-29.164,low,level],[-40.441,-41.467,level,high]]){
    handrail(k,left+.151,z0,z1,base+y0,base+y1);
  }
  if(f===5)return;
  k.local(0,base+level,0,0,()=>{
    for(const z of [-30.147,-33.56,-37.032,-39.863])panel(k,(left+right)*.5,z);
  });
  k.local(0,base+high,0,0,()=>panel(k,-48.428,-44.193));
}

function northLink(k,p,f,surfaces){
  const {left,right,south,north,mid}=p,{box,rect}=k;
  const y=p.level+STEP*f,turn=north+2.28;
  const dl=.613;
  buildSurface(k,p,f,surfaces,left,right,north,south,y);
  for(const [a,b] of [[north,mid-washOffset-2.35],[mid+washOffset+2.35,south]])
    buildSurface(k,p,f,surfaces,left-dl,left,a,b,y,{trim:false});
  const zCut=turn-north;
  const arc=(u)=>[right+zCut*(1-Math.cos(u)),turn-zCut*Math.sin(u)];
  // The Hongyi end has a curved outside parapet. Its concrete return and
  // the collision arc follow the same centres, not a square hidden blocker.
  if(f>0){
    returnStrip(k,right,south,right,turn,y,y,f===6?2:1,false,f<6);
    for(let j=0;j<10;j++){
      const [a,z]=arc(j*Q/10),[b,t]=arc((j+1)*Q/10);
      const x=(a+b)*.5,v=(z+t)*.5;
      returnStrip(k,a,z,b,t,y,y,f===6?2:1,false,f<6);
      box(x,y-.139,(v+north)*.5,b-a+.032,.248,v-north+.137,'#dfe5e6');
      if(f<6)surfaces.push({x1:a,x2:b,z1:north,z2:z,y,idx:p.idx,f});
    }
  }
  if(f===6)return;
  for(const z of [-119.172,-123.052,-126.424,-131.783,-135.62])bluePost(k,right-(f?.177:.187),z,y,!f);
  if(f){
    // The return stops just east of the passage into the third block.
    returnStrip(k,right,south,-130.13,south,y,y,1,false);
    box(left-dl+.097,y+1.88,north-.003,.197,3.752,.19,porcelain);
    rect(left-dl+.097,north-.003,.197,.19,3.75,y);
  }
  k.local(0,y,0,0,()=>{
    for(const z of [-118.44,-122.048,-125.716,-129.37,-132.896,-136.544])panel(k,left+1.271,z);
  });
}

function makeLink(p,f,rows,taps){
  const point=(x,z)=>({x,z,y:rows.find(a=>z>=a.z1&&z<=a.z2).h+STEP*f});
  const from=point(p.from,p.south-.38),to=point(p.to,p.north+.38);
  const path=[from];
  const turn=p.idx===3?-134.72:-44.493;
  for(const row of rows){
    if(row.z2-row.z1>1.5)continue;
    path.push(point(p.axis,(row.z1+row.z2)/2));
  }
  for(const t of taps)path.push(point(p.axis,t.door.z));
  if(p.idx===1)path.push(point(p.axis,-29.072),point(p.axis,-41.416),point(p.axis,-43.191));
  path.push(point(p.to,turn),to);
  path.sort((a,b)=>b.z-a.z);
  return {idx:p.idx,f,from,to,path,taps};
}
function endTrim(k,p){
  const {box}=k;
  const {west,north,south,left,mid}=p;
  const width=left-west,xc=(left+west)*.5,d=south-north,zc=(south+north)*.5;
  box(xc,(p.low+p.level-.989)*.5,zc,width+.037,p.level-p.low+.963,d-.026,'#bebfba');
  const roof=p.level+6*STEP;
  box(xc,roof-.047,zc,width+.048,.247,d+.089,'#dce2e2');
  box(xc,roof+.063,zc,width-.313,.031,d-.178,'#8e9595');
  box(west+.029,roof+.276,zc,.195,.606,d+.054,'#cdd4d5');
  box(west+.029,roof+.598,zc,.259,.078,d+.136,'#f6f3e9');
  box(left-.127,roof+.23,zc,.221,.442,d+.035,'#dde1de');
  box(left-.127,roof+.478,zc,.298,.068,d+.118,'#f3f4ef');
  for(const z of [mid-5.568,mid+5.568]){
    const h=roof-p.low;
    k.cyl(west-.164,p.low+h*.5,z,.059,.059,h+.489,'#a2afb7',8);
    for(let j=0;j<6;j++)box(west-.135,p.level+j*STEP+.441,z,.146,.081,.169,'#788d97');
  }
}
export function buildSharedWings(k){
  const spots=[],links=[],surfaces=[],start=k.obstacles.length;
  const model=suiteModel();
  k.level(-76,()=>{
    for(const p of plans){
      const rows=treads(p);
      endTrim(k,p);
      for(let f=0;f<=6;f++){
        if(p.idx===1)jueyuan(k,p,f,surfaces,rows);
        else northLink(k,p,f,surfaces);
        if(f===6)continue;
        const y=p.level+STEP*f;
        envelope(k,p,y,f);
        const taps=placeSuite(k,p,f,model,spots);
        surfaces.push({idx:p.idx,f,x1:p.west,x2:p.left,z1:p.mid-4.709,z2:p.mid+4.709,y});
        links.push(makeLink(p,f,rows,taps));
      }
    }
  });
  // A high follow camera can otherwise pass through the upper deck. Keep
  // these thin slabs out of the player, traffic and route collision tests.
  for(const {x1,x2,z1,z2,y,f,idx} of surfaces){
    const x=(x1+x2)*.5,z=(z1+z2)*.5;
    const slab=t=>k.obstacles.push({x,z,x1,x2,z1,z2,bottom:t-.211,top:t,cameraOnly:true});
    slab(y);
    if(f===5&&(idx===3||x<plans[0].left))slab(y+STEP);
  }
  for(let i=start;i<k.obstacles.length;i++)k.obstacles[i].absolute=true;
  return {spots,links,surfaces};
}
