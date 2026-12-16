import * as T from 'three';
import {heightAt as mapHeight,gradeBreaks} from './terrain.js';
import {makeFoliage} from './foliage.js';

const PI=Math.PI, halfPI=PI/2;
const up=new T.Vector3(0,1,0);
export function randomStream(seed=1904){
  let state=seed|0;
  return () => {
    let v=state=state+0x6D2B79F5|0;
    v=Math.imul(v^v>>>15,v|1);
    v^=v+Math.imul(v^v>>>7,v|61);
    return ((v^v>>>14)>>>0)/4294967296;
  };
}

export function canvas(width,height,draw) {
  const el=document.createElement('canvas');
  el.width=width; el.height=height;
  draw?.(el.getContext('2d'),width,height);
  return el;
}
export function textureFor(el,repeat=false){
  const t=new T.CanvasTexture(el);
  t.colorSpace=T.SRGBColorSpace;
  if(repeat) t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;
  return t;
}

const mats={};
export function surfaceMaterial(style) {
  if(mats[style]) return mats[style];
  const isStone=style==='stone',rand=randomStream(2277);
  const tile=canvas(1024,1024,(c,w,h)=>{
    c.fillStyle=isStone?'#89898a':'#535865'; c.fillRect(0,0,w,h);
    if(isStone){
      for(let j=0;j<16;j++)for(let i=-1;i<=8;i++){
        const x=i*128+(j%2)*64,y=j*64,l=Math.round(rand()*11);
        c.fillStyle='rgb('+(186+l)+','+(183+l)+','+(174+l)+')';
        c.fillRect(x+1,y+1,127,63);
        c.fillStyle='rgba(255,250,225,.48)'; c.fillRect(x+1,y+1,127,1);
        c.fillStyle='rgba(54,58,58,.1)'; c.fillRect(x+1,y+63,127,1);
      }
    }
    const data=c.getImageData(0,0,w,h),p=data.data;
    for(let i=0;i<p.length;i+=4) {
      const l=(rand()+rand()-1)*(isStone?10:32);
      p[i]+=l; p[i+1]+=l; p[i+2]+=l;
    }
    c.putImageData(data,0,0);
    for(let i=0;i<120;i++){
      const x=rand()*1024,y=rand()*1024,r=rand()*112+18;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,rand()<.5?'rgba(24,24,26,.07)':'rgba(254,238,208,.035)');
      g.addColorStop(1,'rgba(120,120,120,0)');
      c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
    }
  });
  return mats[style]=new T.MeshLambertMaterial({map:textureFor(tile,true),vertexColors:true});
}
let shadowMat;
export function contactShadow(width=1.1,depth=.8, strength=1) {
  if(!shadowMat) shadowMat=new T.MeshBasicMaterial({
    map:textureFor(canvas(128,128,(c)=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'rgba(19,18,35,.48)');
      g.addColorStop(.4,'rgba(24,24,39,.31)');
      g.addColorStop(1,'rgba(26,22,33,0)');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    })),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  });
  const m=strength===1?shadowMat:shadowMat.clone();
  m.opacity=strength;
  const o=new T.Mesh(new T.PlaneGeometry(width,depth),m);
  o.rotation.x=-halfPI;o.position.y=.057;
  return o;
}

// A spatial batch holds geometry references until the final buffer size is known.
// A single aligned allocation per attribute keeps the city cheap to build at startup.
function bake(list,material,uv,heightAt) {
  let n=0,ni=0;
  for(const o of list) {n+=o.g.attributes.position.count; ni+=o.g.index?.count??o.g.attributes.position.count}
  const xyz=new Float32Array(n*3),normal=new Float32Array(n*3);
  const col=new Uint8Array(n*3),tc=uv?new Float32Array(n*2):null;
  const faces=n>65535?new Uint32Array(ni):new Uint16Array(ni);
  let i=0,j=0;
  const nm=new T.Matrix3(),p=new T.Vector3(),no=new T.Vector3();
  for(const o of list){
    const {g,mat,color,tex}=o, a=g.attributes;
    nm.getNormalMatrix(mat);
    const ind=g.index?.array;
    if(ind){for(let k=0;k<ind.length;k++) faces[j++]=ind[k]+i;}
    else for(let k=0;k<a.position.count;k++) faces[j++]=k+i;
    for(let k=0;k<a.position.count;k++,i++) {
      p.fromBufferAttribute(a.position,k).applyMatrix4(mat);
      no.fromBufferAttribute(a.normal,k).applyMatrix3(nm).normalize();
      const rel=p.y;
      p.y+=o.rigidZ===null?heightAt(p.x,p.z):heightAt(p.x,o.rigidZ);
      p.toArray(xyz,3*i);no.toArray(normal,3*i);
      const shade=uv?1:(.93+.07*Math.min(1,rel*.6))*(.94+.06*no.y);
      col[3*i]=Math.round(Math.min(1,color.r*shade)*255);
      col[3*i+1]=Math.round(Math.min(1,color.g*shade)*255);
      col[3*i+2]=Math.round(Math.min(1,color.b*shade)*255);
      if(tc) {
        tc[2*i]=tex[0]+tex[2]*a.uv.getX(k);
        tc[2*i+1]=tex[1]+tex[3]*a.uv.getY(k);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setIndex(new T.BufferAttribute(faces,1));
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('normal',new T.BufferAttribute(normal,3));
  g.setAttribute('color',new T.BufferAttribute(col,3,true));
  if(tc) g.setAttribute('uv',new T.BufferAttribute(tc,2));
  g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;
  return mesh;
}

function drawSign(c,w,h,text,o) {
  if(o.bg!==null){
    c.fillStyle=o.bg??'#ffffff'; c.fillRect(0,0,w,h);
  }
  const side=Math.min(w,h),pad=(o.pad??.1)*side;
  if(o.border) {
    c.lineWidth=side*.028;c.strokeStyle=o.border;c.strokeRect(side*.05,side*.05,w-side*.1,h-side*.1);
  }
  if(typeof text==='function'){text(c,w,h);return;}
  const chars=Array.from(String(text)), fs=120;
  c.font=(o.weight??900)+' '+fs+'px "'+(o.font||'Microsoft YaHei')+'", "Microsoft YaHei", sans-serif';
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=o.fg||'#152d50';
  c.translate(w*.5,h*.5);
  const lettergap=(o.tracking??0)*fs;
  if(o.vertical){
    const total=chars.length*fs+(chars.length-1)*lettergap;
    const size=Math.min((h-pad*2)/total,(w-pad*2)/fs);
    c.scale(size,size);
    chars.forEach((v,i)=>c.fillText(v,0,(i-(chars.length-1)/2)*(fs+lettergap)+fs*.037));
  }else{
    const widths=chars.map(ch=>c.measureText(ch).width);
    const tw=widths.reduce((a,v)=>a+v,0)+Math.max(0,chars.length-1)*lettergap;
    const size=Math.min((w-pad*2)/tw,(h-pad*2)/fs);
    c.scale(size,size);
    let x=-tw/2;
    chars.forEach((v,i)=>{c.fillText(v,x+widths[i]/2,fs*.035);x+=widths[i]+lettergap});
  }
}

export function makeKit(scene,seed=1904,{terrain=true}={}) {
  const heightAt=terrain?mapHeight:()=>0;
  const rand=randomStream(seed),obstacles=[],animations=[];
  const root=new T.Group();root.name='长郡 · 城区';scene.add(root);
  const unitBox=new T.BoxGeometry(),unitPlane=new T.PlaneGeometry(),icos=[],tubes=new Map();
  const white=new T.Color(0xffffff),colors=new Map(),objects=new Map();
  const flat=new T.MeshLambertMaterial({vertexColors:true});
  let transform=new T.Matrix4(),sheets=[], decals=[],finished=false;
  const vect=new T.Vector3(),size=new T.Vector3(),euler=new T.Euler(0,0,0,'YXZ'),quat=new T.Quaternion();
  function matrix(x,y,z,w,h,d,ry=0,rx=0,rz=0){
    quat.setFromEuler(euler.set(rx,ry,rz,'YXZ'));
    return new T.Matrix4().compose(vect.set(x,y,z),quat,size.set(w,h,d)).premultiply(transform);
  }
  function shade(col){
    if(col?.isColor) return col;
    if(!colors.has(col)) colors.set(col,new T.Color(col));
    return colors.get(col);
  }
  let rigidZ=null;
  function record(g,mat,c,material=flat,tex=null,shadow=true,level=rigidZ){
    const v=mat.elements;
    const key=material.id+':'+(shadow?'S':'N')+':'+Math.floor(v[12]/42)+':'+Math.floor(v[14]/42);
    if(!objects.has(key))objects.set(key,{material,list:[],shadow});
    objects.get(key).list.push({g,mat,color:shade(c),tex,rigidZ:level});
  }
  function box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
    if(w<=0||h<=0||d<=0)return;
    record(unitBox,matrix(x,y,z,w,h,d,ry,rx,rz),c);
  }
  // Record the centres before batching, so the night pass can illuminate
  // a staircase from the same physical fixtures that hang above it.
  const fixtures=[];
  let shadeLight;
  function lamp(x,y,z,w,h,d,c,round=false){
    const m=matrix(x,y,z,w,h,d),e=m.elements;
    fixtures.push({x:e[12],y:e[13]+heightAt(e[12],rigidZ??e[14]),z:e[14]});
    if(!shadeLight){
      shadeLight=new T.MeshLambertMaterial({vertexColors:true,emissive:0xfff7e4,emissiveIntensity:.36});
      shadeLight.name='廊灯';
    }
    record(round?tube(1,1,12):unitBox,m,c,shadeLight,null,false);
  }
  function tube(top,bottom,segments) {
    const ratio=bottom?top/bottom:0;
    const k=(bottom?'b':'t')+ratio.toFixed(4)+':'+segments;
    if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(bottom?ratio:1,bottom?1:0,1,segments));
    return tubes.get(k);
  }
  function cyl(x,y,z,t,b,h,c,n=12,ry=0,rx=0,rz=0){
    if(!(t||b)||h<=0)return;
    const s=b||t;
    record(tube(t,b,n),matrix(x,y,z,s,h,s,ry,rx,rz),c);
  }
  function beam(x1,y1,z1,x2,y2,z2,r,c,n=7){
    const v=new T.Vector3(x2-x1,y2-y1,z2-z1),len=v.length();
    if(len<.0001)return;
    const m=new T.Matrix4().compose(vect.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2),quat.setFromUnitVectors(up,v.normalize()),size.set(r,len,r)).premultiply(transform);
    record(tube(1,1,n),m,c);
  }
  function ball(x,y,z,sx,sy,sz,c,detail=0,ry){
    const g=icos[detail]??=new T.IcosahedronGeometry(1,detail);
    const rotation=rand()*6.28;
    record(g,matrix(x,y,z,sx,sy,sz,ry??rotation),c);
  }
  function plane(x,y,z,w,h,c,ry=0,rx=0,rz=0){
    record(unitPlane,matrix(x,y,z,w,h,1,ry,rx,rz),c,flat,null,false);
  }
  function patch(x,z,w,d,c,y=.012,ry=0){
    if(terrain && rigidZ===null && !ry && Math.abs(transform.elements[10]-1)<.0001){
      const z1=z-d/2,z2=z+d/2,origin=transform.elements[14];
      const cut=gradeBreaks.find(b=>b>z1+origin+.001&&b<z2+origin-.001);
      if(cut!==undefined){
        const a=cut-origin;
        patch(x,(z1+a)*.5,w,a-z1,c,y);patch(x,(a+z2)*.5,w,z2-a,c,y);
        return;
      }
    }
    plane(x,y,z,w,d,c,ry,-halfPI);
  }
  function ground(style,x,z,w,d,y=0){
    if(terrain && rigidZ===null&&transform.elements[14]===0){
      const z1=z-d/2,z2=z+d/2;
      const cut=gradeBreaks.find(b=>b>z1+.001&&b<z2-.001);
      if(cut!==undefined){
        ground(style,x,(z1+cut)*.5,w,cut-z1,y);
        ground(style,x,(z2+cut)*.5,w,z2-cut,y);
        return;
      }
    }
    const t=style==='stone'?6.4:7;
    record(unitPlane,matrix(x,y,z,w,d,1,0,-halfPI),white,surfaceMaterial(style),[(x-w/2)/t,(-z-d/2)/t,w/t,d/t],false);
  }
  function asphalt(x,z,w,d,y=.012){ground('asphalt',x,z,w,d,y)}
  function local(x,y,z,ry,fn) {
    const prev=transform;
    transform=matrix(x,y,z,1,1,1,ry);
    try{return fn()}finally{transform=prev}
  }
  function level(z,fn){
    const prev=rigidZ;rigidZ=z;
    try{return fn()}finally{rigidZ=prev}
  }
  function add(o){
    const group=new T.Group();group.applyMatrix4(transform);
    if(rigidZ!==null)group.position.y+=heightAt(0,rigidZ);
    else if(terrain&&group.position.z<-6&&group.position.z> -76) {
      const slope=group.position.z< -42?-.012:-.067;
      const incline=new T.Matrix4().set(1,0,0,0, 0,1,slope,heightAt(0,group.position.z)-slope*group.position.z, 0,0,1,0, 0,0,0,1);
      group.matrix.multiplyMatrices(incline,transform);
      group.matrixAutoUpdate=false;
    }
    group.add(o);root.add(group);return o;
  }
  function anim(fn){animations.push(fn)}
  function rect(x,z,w,d,h=6,bottom=0){
    const m=transform.elements,p=new T.Vector3(x,bottom,z).applyMatrix4(transform);
    const a=(Math.abs(m[0]*w)+Math.abs(m[8]*d))/2, b=(Math.abs(m[2]*w)+Math.abs(m[10]*d))/2;
    obstacles.push({x:p.x,z:p.z,x1:p.x-a,x2:p.x+a,z1:p.z-b,z2:p.z+b,top:p.y+h,bottom:p.y});
  }
  function circle(x,z,r,h=4,bottom=0){
    const p=new T.Vector3(x,bottom,z).applyMatrix4(transform);
    obstacles.push({x:p.x,z:p.z,r,x1:p.x-r,x2:p.x+r,z1:p.z-r,z2:p.z+r,top:p.y+h,bottom:p.y});
  }
  const fnId=new Map(),knownSigns=new Map();
  function sign(x,y,z,w,h,text,o={}) {
    const {rx=0,ry=0,rz=0,...style}=o;
    if(!fnId.has(text))fnId.set(text,fnId.size);
    const key=JSON.stringify([fnId.get(text),+(w/h).toFixed(3),style]);
    let art=knownSigns.get(key);
    if(!art){
      const res=Math.min(2040,Math.ceil(o.res||512)),s=res/Math.max(w,h);
      art={w:Math.max(8,Math.round(w*s)),h:Math.max(8,Math.round(h*s)),text,o};
      knownSigns.set(key,art);
    }
    decals.push({art,m:matrix(x,y,z,w,h,1,ry,rx,rz),level:rigidZ});
  }
  function packSigns(){
    const dim=2048,gap=4;
    for(const a of [...knownSigns.values()].sort((a,b)=>b.h-a.h||b.w-a.w)) {
      const w=a.w+gap*2,h=a.h+gap*2;
      let sheet,row;
      for(const s of sheets){
        row=s.rows.find(r=>r.h>=h&&r.x+w<=dim);
        if(row||s.y+h<=dim){sheet=s;break}
      }
      if(!sheet) {
        const img=canvas(dim,dim), map=textureFor(img);
        const material=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.34,side:T.DoubleSide});
        sheet={img,material,y:0,rows:[]};sheets.push(sheet);
      }
      if(!row){row={x:0,y:sheet.y,h};sheet.rows.push(row);sheet.y+=h}
      const ctx=sheet.img.getContext('2d'),x=row.x+gap,y=row.y+gap;
      const stamp=canvas(a.w,a.h,(c,w,h)=>drawSign(c,w,h,a.text,a.o));
      ctx.drawImage(stamp,x,y);
      a.tex=[(x+.5)/dim,1-(y+a.h-.5)/dim,(a.w-1)/dim,(a.h-1)/dim];
      a.material=sheet.material;
      row.x+=w;
    }
    for(const {art,m,level} of decals) record(unitPlane,m,white,art.material,art.tex,false,level);
    decals=[]; knownSigns.clear();fnId.clear();
  }

  const getMatrix=()=>transform.clone();
  let foliage=null;
  const grove=()=>foliage??=makeFoliage({getMatrix,add,anim,circle,rand,heightAt});
  const tree=(...args)=>grove().tree(...args);
  const shrub=(...args)=>grove().shrub(...args);
  function finish(){
    if(finished)return root;
    finished=true;
    foliage?.finish();packSigns();
    for(const {list,material,shadow} of objects.values()) {
      const mesh=bake(list,material,!!material.map,heightAt);
      mesh.name=shadow?'建筑与植被':material.map?'图案及地面':'饰面';
      mesh.castShadow=shadow;root.add(mesh);
      list.length=0;
    }
    objects.clear();tubes.clear();sheets=[];
    return root;
  }
  return {level,heightAt,box,lamp,fixtures,cyl,beam,ball,plane,patch,ground,asphalt,sign,rect,circle,tree,shrub,rand,local,add,anim,root,obstacles,animations,getMatrix,finish};
}
