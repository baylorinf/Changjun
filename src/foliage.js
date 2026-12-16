import * as T from 'three';

const { cos, sin, PI, sqrt, floor, max, min } = Math;
const tau = PI*2, golden = 2.3999632297;
const vector = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
const clamp = a => max(0,min(1,a));
const ring = (a,y,r) => vector(cos(a)*r,y,sin(a)*r);
const offset = (p,a,y,r) => ring(a,y,r).add(p);
const swatches = [
  ['#2a614f','#5d9c49','#a6cf43','#d8e663'],
  ['#275748','#388c50','#80b649','#c6dd4d'],
  ['#255e53','#418b60','#79bd5a','#bfdb61'],
  ['#5a6033','#9b952a','#f3ae2a','#ffde66']
].map(row=>row.map(hex=>new T.Color(hex)));
const hedges=[
  ['#184834','#327239','#6b9d39','#aecc52'],
  ['#195143','#317044','#548948','#80ac4b'],
  ['#205539','#448139','#68983c','#9fbb46']
].map(row=>row.map(hex=>new T.Color(hex)));
const petalLight=['#cfbfbf','#f6dddd','#fffdfa','#ffffff'].map(hex=>new T.Color(hex));

function stream(seed){
  let x = seed|0 || 1;
  return ()=>{x ^= x<<13; x ^= x>>>17; x ^= x<<5; return (x>>>0)/4294967296;};
}

function paint(w,h,draw) {
  const e = document.createElement('canvas');
  e.width=w;e.height=h;
  draw(e.getContext('2d'),w,h);
  const t = new T.CanvasTexture(e);
  t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=2;
  return t;
}

function blossoms(c,red){
  const rand=stream(red?4187:982);
  const count=red?6:9;
  for(let j=0;j<count;j++){
    const a=j*golden, r=sqrt(j/count)*88;
    c.save();c.translate(cos(a)*r,sin(a)*r);
    const s=(red?29:19)+rand()*9;
    const blades=red?5:9;
    c.rotate(rand()*tau); c.scale(s,s*(.77+rand()*.23));
    for(let m=0;m<blades;m++){
      c.rotate(tau/blades);
      const q=red ? .65:.27;
      c.fillStyle=red?(m%2?'#f55354':'#ea3833'):(m%2?'#ffc02a':'#ffde58');
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(.42,-q,1.1,-q*.92,.95,-.05);
      c.bezierCurveTo(1.08,q*.69,.61,q,0,0);c.fill();
      c.fillStyle=red?'#b5212a':'#e88218';
      c.beginPath();c.moveTo(0,0);c.lineTo(.55,-q*.19);c.lineTo(.27,q*.27);c.fill();
    }
    c.fillStyle=red?'#ffd575':'#ff8c18';
    c.beginPath();c.arc(0,0,.208,0,tau);c.fill();c.restore();
  }
}

// The atlas is generated once. Each tile represents a forked spray of leaves;
// a lighter blade half and the shadow of the blade underneath are painted in.
function leafAtlas(){
  const size=256;
  const painted=paint(size*4,size*4,(c)=>{
    const rand = stream(4331);
    c.lineCap='round';
    for(let j=0;j<16;j++){
      c.save(); c.translate((j%4)*size+size*.5,floor(j/4)*size+size*.5);
      if(j===6||j===7){
        blossoms(c,j===6); c.restore(); continue;
      }
      const shoots=[], n=j<8?13:9;
      const leaf=(x,y,a,l,w,shade)=>{
        c.save();c.translate(x,y);c.rotate(a);
        c.fillStyle='rgb('+shade+','+shade+','+Math.round(shade*.94)+')';
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.42,w,l,0);
        c.quadraticCurveTo(l*.38,-w,0,0);c.fill();
        if(l>12){
          c.fillStyle='rgba(46,53,46,.19)';
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.42,w,l,0);
          c.quadraticCurveTo(l*.4,w*.12,0,0);c.fill();
        }
        c.restore();
      };
      for(let i=0;i<n;i++){
        const a=i*golden+j*.5+(rand()-.5)*.45;
        const r=47+rand()*47,dx=r*cos(a),dy=r*sin(a)*.93;
        const bx=(rand()-.5)*32, by=6+rand()*40;
        c.strokeStyle='#887b52'; c.lineWidth=1.6;
        c.beginPath(); c.moveTo(bx*.2,39); c.lineTo(bx,by); c.lineTo(dx,dy); c.stroke();
        const dir=Math.atan2(dy-by,dx-bx);
        const count=8+floor(rand()*6);
        for(let t=0;t<count;t++){
          const f=t/(count-1), side=t%2?1:-1;
          const x=bx+(dx-bx)*f,y=by+(dy-by)*f;
          const angle=dir+(t===count-1 ? .15:side*(.48+rand()*.9));
          const len=14+rand()*13, lum=174+rand()*53+f*27;
          shoots.push([x,y,angle,len,len*(.38+rand()*.34),floor(lum)]);
          if(j<8&&t%2===0)shoots.push([x,y,angle-.6*side,len*.9,len*.54,floor(lum*.93)]);
        }
      }
      shoots.sort((a,b)=>b[1]-a[1]);
      for(const p of shoots)leaf(...p);
      c.restore();
    }
  });
  // Filling RGB behind transparent texels avoids black outlines when a
  // distant cluster is sampled from a low-resolution mip.
  const img=painted.image.getContext('2d').getImageData(0,0,size*4,size*4);
  const pixels=new Uint8Array(img.data.buffer);
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]!==0)continue;
    const tile=floor(i/4/img.width/size)*4+floor((i/4%img.width)/size);
    pixels[i]=tile===6||tile===7?237:211;
    pixels[i+1]=tile===6?52:212;
    pixels[i+2]=tile===6?49:tile===7?59:192;
  }
  const t=new T.DataTexture(pixels,img.width,img.height,T.RGBAFormat,T.UnsignedByteType);
  t.generateMipmaps=true; t.flipY=true;
  t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter;
  t.anisotropy=2;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;
  painted.dispose();
  return t;
}

function barkAtlas(){
  const bark=paint(256,512,(c,w,h)=>{
    const rand=stream(664);
    c.fillStyle='#ede7de';c.fillRect(0,0,w,h);
    for(let i=0;i<490;i++){
      const x=rand()*w,y=rand()*h,len=3+rand()**2*87;
      c.fillStyle=rand()>.72?'rgba(255,248,242,.54)':'rgba(30,29,48,'+(.06+rand()*.27)+')';
      c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand()-.5)*7,y+len*.65);
      c.lineTo(x+(rand()-.5)*4,y+len);c.lineTo(x-rand()*6,y+len*.3);c.fill();
    }
  });
  bark.wrapS=bark.wrapT=T.RepeatWrapping;
  return bark;
}

function buffers(foliage=false){
  const p=[], n=[], c=[], uv=[], i=[], flex=[];
  const add=(v,b,t,x,y,wind=1)=>{
    const index=p.length/3;
    p.push(v.x,v.y,v.z);n.push(b.x,b.y,b.z);c.push(t.r,t.g,t.b);uv.push(x,y);
    if(foliage)flex.push(wind);
    return index;
  };
  function upload(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(foliage)g.setAttribute('flex',new T.Float32BufferAttribute(flex,1));
    g.setIndex(i);g.computeBoundingSphere();g.boundingSphere.radius+=.21;
    return g;
  }
  return {add,i,upload};
}

function limb(batch,points,radii,colors,sides,seed){
  const yAxis=vector(0,1,0);
  let u=vector(1,0,0);
  let distance=seed;
  for(let j=0;j<points.length;j++){
    const center=points[j];
    const dir=points[min(j+1,points.length-1)].clone().sub(points[max(0,j-1)]).normalize();
    u.addScaledVector(dir,-u.dot(dir));
    if(u.lengthSq()<.0001)u.crossVectors(dir,yAxis);
    u.normalize();
    const v=vector().crossVectors(dir,u).normalize();
    if(j>0)distance+=center.distanceTo(points[j-1]);
    for(let k=0;k<=sides;k++){
      const a=k*tau/sides, bulge=1+.047*cos(a*3+seed);
      const normal=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
      const p=center.clone().addScaledVector(normal,radii[j]*bulge);
      const ix=batch.add(p,normal,colors[j],k/sides,seed+distance*.28);
      if(j>0&&k>0)batch.i.push(ix-sides-2,ix-sides-1,ix-1, ix-sides-1,ix,ix-1);
    }
  }
}

// For a curved cluster, the normal field points out of the cluster. It is
// independent of the card orientation, including when seen from underneath.
function spray(batch,crown,cluster,pos,side,up,tile,tint,light,flex=1){
  const u=(tile%4)*.25,v=.75-floor(tile/4)*.25;
  const amt=.246;
  const cols=tint.length-1;
  let i;
  for(let j=0;j<4;j++){
    const a=(j&1)*2-1,b=(j>>1)*2-1;
    const p=pos.clone().addScaledVector(side,a).addScaledVector(up,b);
    const normal=p.clone().sub(cluster).normalize();
    const outer=p.clone().sub(crown).normalize();
    normal.multiplyScalar(.65).addScaledVector(outer,.35);
    normal.y=normal.y*.68+.67;
    normal.normalize();
    const value=clamp(light+.22*(p.y-pos.y)/up.length()-.067*normal.x+.06*normal.z)*cols;
    const first=floor(value);
    const col=tint[first].clone().lerp(tint[min(first+1,cols)],value-first);
    i=batch.add(p,normal,col,u+.002+(a>0?amt:0),v+.002+(b>0?amt:0),flex);
  }
  batch.i.push(i-3,i-2,i-1, i-1,i-2,i);
}

function makeMaterials(clock) {
  const atlas=leafAtlas();
  const bark=new T.MeshLambertMaterial({vertexColors:true,map:barkAtlas()});
  const leaf=new T.MeshLambertMaterial({map:atlas,vertexColors:true,side:T.DoubleSide,alphaTest:.42});
  const depth=new T.MeshDepthMaterial({map:atlas,depthPacking:T.RGBADepthPacking,alphaTest:.51,side:T.DoubleSide});
  function breeze(shader){
    shader.uniforms.uBreeze=clock;
    shader.vertexShader='uniform float uBreeze; attribute float flex;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
      '#include <begin_vertex>',
      'float wind = uBreeze + .68*position.x + .42*position.z;',
      'float weight = smoothstep(2.,11.,position.y);',
      'transformed.x += flex*(.034+.075*weight) * sin(wind+.41*position.y);',
      'transformed.y += flex*.039*sin(2.5*wind+position.y*3.2);',
      'transformed.z += flex*.046*cos(wind*1.41);'
    ].join('\n'));
  }
  leaf.onBeforeCompile=s=>{
    breeze(s);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;');
  };
  depth.onBeforeCompile=breeze;
  return {bark,leaf,depth};
}

export function makeFoliage(k){
  const chunks = new Map();
  const clock = {value:0};
  const {bark,leaf,depth}=makeMaterials(clock);
  k.anim(t=>{clock.value=t*1.17;});
  const barkDark=new T.Color('#544543'),barkMid=new T.Color('#6a5e50'),barkPale=new T.Color('#e6e3d2');
  function chunk(root){
    const key=[floor((root.x+40)/85),floor((root.z+28)/85)].join(',');
    if(!chunks.has(key))chunks.set(key,[buffers(),buffers(true)]);
    return chunks.get(key);
  }
  function shrub(x,z,w=1,d=1,h=.7,y=0,colorIndex=0){
    if(w<=0||d<=0||h<=0)return;
    const world=k.getMatrix(),turn=new T.Quaternion().setFromRotationMatrix(world);
    const origin=vector(x,y,z).applyMatrix4(world);
    const random=stream(Math.round(origin.x*19311)^Math.round(origin.z*824707)^Math.round(y*1021));
    const cols=max(1,Math.round(w/.69)),rows=max(1,Math.round(d/.68));
    const dx=w/cols,dz=d/rows;
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const x0=x-w*.5+dx*(col+.45+.1*random());
      const z0=z-d*.5+dz*(row+.45+.1*random());
      const base=vector(x0,y,z0).applyMatrix4(world);
      base.y+=k.heightAt?.(base.x,base.z)??0;
      const [stems,sprigs]=chunk(base);
      const rise=h*(.87+.13*random());
      const center=offset(base,0,rise*.489,0);
      const tint=hedges[floor(random()*hedges.length)];
      const alpha=random()*tau;
      for(let j=0;j<3;j++){
        const a=alpha+j*tau/3;
        const stem=offset(base,a,-.031,.027);
        const top=offset(base,a,rise*.53,min(dx,dz)*.231);
        limb(stems,[stem,top],[.026,.008],[barkDark,barkMid],3,a);
      }
      for(let j=0;j<35;j++){
        const a=alpha+golden*j, vertical=(j+.5)/35;
        const radius=sqrt(1-(vertical*1.448-.48)**2);
        const position=vector(cos(a)*dx*.417*radius,rise*(vertical*.763+.09),sin(a)*dz*.417*radius);
        const theta=a+.44*(random()-.5);
        const side=vector(-sin(theta)*dx,0,cos(theta)*dz).multiplyScalar(.31+.106*random());
        const pitch=(vertical-.27)*1.39+random()*.496;
        const up=vector(-cos(theta)*dx*sin(pitch),rise*cos(pitch),-sin(theta)*dz*sin(pitch)).multiplyScalar(.29+.074*random());
        position.applyQuaternion(turn).add(base);
        side.applyQuaternion(turn); up.applyQuaternion(turn);
        spray(sprigs,center,center,position,side,up,floor(random()*6),tint,.059+vertical*.594+random()*.133,.18);
        if(!colorIndex||j<12||j%3!==2||random()<.213)continue;
        const flower=position.clone().lerp(center,-.113);
        flower.y+=rise*.014;
        const span=min(dx,dz,h)*(colorIndex===1 ? .192:.161);
        const across=side.clone().setLength(span);
        const towards=up.clone().setLength(span);
        spray(sprigs,center,center,flower,across,towards,colorIndex===1?6:7,petalLight,.71,.186);
      }
    }
  }
  function tree(x,z,h=7,type=0){
    // Preserve the existing seeded region layout outside this component.
    const start=k.rand(), rand=stream(floor(start*0x7fffffff));
    for(let i=1;i<178;i++)k.rand();
    const root=vector(x,0,z).applyMatrix4(k.getMatrix());
    root.y+=k.heightAt?.(root.x,root.z)??0;
    const [wood,leaves]=chunk(root);
    const tint=swatches[type%4]??swatches[0];
    const r=h*(.024+start*.012);
    k.circle(x,z,r*1.15,h*.55);
    const tilt=rand()*tau,sweep=rand()*tau;
    const avenue=root.z < -8 && root.z > -115 && Math.abs(root.x)<7.2;
    const form=stream(floor(start*0x3fffffff));
    const lean=avenue?-Math.sign(root.x)*h*(.13+form()*.087):0;
    const crown=offset(root,tilt,h*.714,h*.051);crown.x+=lean;
    const foot=offset(root,tilt,.17,.02);
    const high=offset(root,tilt,1.03+rand()*.13,.048);
    const tintStart=offset(high,tilt,.024,0);
    const p1=offset(root,tilt,h*(.30+form()*.065),h*.027);p1.x+=lean*.08;
    const p2=offset(p1,tilt+1.59,h*.18,h*.045);p2.x+=lean*.4;
    const p3=crown.clone();p3.y+=h*.08;
    const mid=tintStart.clone().lerp(p1,.61).add(ring(tilt+1.34,.023*r,.31*r));
    const shoulder=p1.clone().lerp(p2,.28).add(ring(tilt,.023*r,.21*r));
    limb(wood,[root,foot,high,tintStart,mid,p1,shoulder,p2,p3],[1.47*r,1.19*r,r,r,r*.891,r*.86,.69*r,r*.43,r*.087],
      [barkPale,barkPale,barkPale,barkDark,barkMid,barkMid,barkDark,barkDark,barkDark],9,sweep);
    for(let j=0;j<4;j++){
      const a=tilt+j*1.59;
      const end=offset(root,a,.03,r*1.99);
      limb(wood,[foot,end],[r*.68,.011],[barkPale,barkPale],4,j);
    }
    const width=h*(.283+rand()*.079);
    const crownNodes=[];
    for(let n=0;n<6;n++){
      const a=sweep+golden*n+rand()*.38;
      const sy=(n%3)*.044, reach=width*(.76+rand()*.37)*(1-sy*2.65);
      const end=offset(crown,a,h*(sy-.133+rand()*.125),reach);
      if(avenue)end.x-=Math.sign(root.x)*.32;
      const from=p1.clone().lerp(p2,(n%3)*.338);
      const bend=from.clone().lerp(end,.51).add(ring(a+1.57,-h*(.014+form()*.05),(rand()-.5)*h*.13));
      const crotch=from.clone().lerp(bend,.43).add(ring(a-.4,h*.018,h*.009));
      const joint=bend.clone().lerp(end,.45).add(ring(a,h*.006,h*.026));
      const b=rand()*.19+.42;
      limb(wood,[from,crotch,bend,joint,end],[r*b,r*.366,r*.253,r*.158,r*.023],
        [barkDark,barkMid,barkMid,barkDark,barkDark],6,n);
      crownNodes.push(end);
      for(const side of [-1,1]){
        const theta=a+side*(.37+rand()*.53);
        const tip=offset(crown,theta,h*(.003+rand()*.151),reach*(.47+rand()*.378));
        const fork=joint.clone().lerp(tip,.49).add(ring(theta,.021*h,.066*h));
        limb(wood,[side===1?joint:bend,fork,tip],[r*.18,r*.101,.009],[barkDark,barkMid,barkDark],4,theta);
        crownNodes.push(tip);
        const twig=offset(joint,theta+side*.48,h*(.026+form()*.047),h*(.071+form()*.047));
        limb(wood,[joint,twig],[r*.092,.007],[barkDark,barkDark],4,theta);
        for(let t=0;t<4;t++){
          const angle=twig.x+golden*t;
          const right=ring(angle,0,h*.061);
          const up=ring(angle+1.5,.045*h,(form()-.5)*h*.105);
          spray(leaves,crown,twig,offset(twig,angle+.43,.011*h,.031*h),right,up,8+floor(form()*8),tint,.079+form()*.27);
        }
      }
    }
    crownNodes.push(offset(crown,tilt,.156*h,h*.052),offset(crown,tilt-PI,.105*h,h*.084));
    for(let j=0;j<crownNodes.length;j++){
      const center=crownNodes[j];
      const span=h*(.139+rand()*.058);
      const baseY=(center.y-root.y)/h;
      const exposure=form()*.209-.058;
      for(let i=0;i<8;i++){
        const a=golden*i+.46*j+tilt+rand()*.3;
        const north=(i+.5)/8*2-1;
        const rad=sqrt(1-north*north);
        const pos=offset(center,a,span*north*.51,span*rad*(i<6 ? .61:.27));
        const angle=a+rand()*.79;
        const side=ring(angle+1.57,0,span*(.67+rand()*.253));
        const pitch=(rand()-.41)*1.99;
        const up=ring(angle,cos(pitch),sin(pitch)).multiplyScalar(span*(.547+rand()*.27));
        up.addScaledVector(side,(rand()-.5)*.29);
        const tile=i<6?8+floor(rand()*8):floor(rand()*6);
        const light=clamp((baseY-.538)*1.89+north*.147+rand()*.155+exposure);
        spray(leaves,crown,center,pos,side,up,tile,tint,light);
      }
    }
  }
  function finish(){
    const group=new T.Group();
    group.name='院士路 · 樟树';
    for(const [wood,leaves] of chunks.values()){
      if(wood.i.length){
        const w=new T.Mesh(wood.upload(),bark);
        w.name='樟树 · 树干';w.castShadow=w.receiveShadow=true;
        w.matrixAutoUpdate=false;group.add(w);
      }
      const l=new T.Mesh(leaves.upload(),leaf);
      l.name='樟树 · 枝叶';
      l.customDepthMaterial=depth;
      l.castShadow=l.receiveShadow=true;
      l.matrixAutoUpdate=false;
      group.add(l);
    }
    chunks.clear();
    k.add(group);
  }
  return {tree,shrub,finish};
}
