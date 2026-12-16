import * as T from 'three';
import {canvas,randomStream,textureFor} from './kit.js';

// The two ground-level views used for the stones are the 长沙晚报 feature
// of June 2025 (觉园) and the school photo essay of Dec 2015 (敏园).
// Placement follows the two open courts in the enrolment plan, adjusted
// for the crowns in the Aug 2025 overhead view. Distances are estimates.
const {sin,cos,PI,abs,sqrt,pow,hypot,max,min,floor}=Math,TAU=PI*2,half=PI/2;
const clamp=x=>min(1,max(0,x));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const radial=(a,r,h=0)=>V(cos(a)*r,h,sin(a)*r);
const to=(v,u,t)=>v.clone().lerp(u,t);
const palette=(...colors)=>colors.map(hex=>new T.Color(hex));
const green=palette('#374f29','#3b562b','#537f36','#74973c','#7d983e','#81a344');
const bamboo=palette('#394623','#63743b','#6c7b44','#70854b','#668038','#778d46');
const cherry=palette('#3c5031','#4c6c35','#456f34','#688d45','#709949','#90a544');
const privet=palette('#49572b','#52682b','#668331','#7e9e38','#8ba747','#9cbb4e');
const myrtle=palette('#413533','#523b32','#624335','#694f3c','#82604b','#937361');
const bush=palette('#30452d','#344e2c','#445c37','#496641','#5b7843','#789559');
const lowGrass=palette('#224633','#326048','#38714d','#428258','#48895e','#679349');
const lawn=palette('#354a35','#475f42','#547250','#607d59','#719356','#83a15e');
const windflowers=palette('#794b4e','#975d6e','#c1788a','#cf8290','#e3a2a3','#efbbba');
const rockBrown=palette('#9f8b69','#bca780','#ccb394','#d5c2a0','#dfcda7','#efe1cd');
const rockGrey=palette('#64635f','#767974','#878885','#a3a59e','#b9b9b3','#cecac4');
const young=palette('#21472b','#285338','#37623c','#417345','#508859','#69954f');
const pale=new T.Color('#e7d9ba');
const bark=new T.Color('#5c4d3b');
const mix=(swatch,t)=>{const u=clamp(t)*(swatch.length-1),i=floor(u);return swatch[i].clone().lerp(swatch[min(i+1,swatch.length-1)],u-i)};

// An original small foliage atlas. Keep contrast within each blade as well
// as across the crown, so the clumps remain legible when seen from above.
function foliageArt(ctx){
  const r=randomStream(4488);
  function blade(x,y,dx,dy,radius){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
    const h=hypot(dx,dy),bend=(r()-.5)*radius,l=round(172+r()*78);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(h*.32,bend-radius,h,bend);
    ctx.quadraticCurveTo(h*.47,bend+radius,0,0);ctx.fillStyle=shade(l);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(h*.46,bend*.97,h,bend);
    ctx.quadraticCurveTo(h*.47,bend+radius,0,0);
    ctx.fillStyle='rgba(43,52,50,.22)';ctx.fill();
    ctx.restore();
  }
  function shade(n){return 'rgb('+n+','+n+','+floor(n*.945)+')'}
  function round(t){return Math.round(t)}
  for(let tile=0;tile<16;tile++){
    ctx.save();
    ctx.translate((tile%4)*256,256*floor(tile/4));
    ctx.beginPath();ctx.rect(3,3,250,250);ctx.clip();
    if(tile<4){
      // Slender bamboo and the small pinnate shoots at the foot of the stone.
      const fine=tile<2;
      for(let j=-2;j<=2;j++){
        const reach=136+70*r(),a=j*.472+r()*.13;
        const ex=124+sin(a)*reach*.576,ey=212-cos(a)*reach;
        ctx.strokeStyle='#897f63';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(128,222);ctx.lineTo(ex,ey);ctx.stroke();
        for(let k=0;k<(fine?7:10);k++){
          const t=.28+k*(fine?.1:.069),x=128+(ex-128)*t,y=222+(ey-222)*t;
          for(const s of [-1,1]){
            const dir=a+s*(.6+.69*r()),l=(fine?55:28)*(.58+.5*r());
            blade(x,y,sin(dir)*l,-cos(dir)*l+(fine?k*5:0),fine?7:12);
          }
        }
      }
    }else if(tile<8){
      // Clipped privet, glossy loropetalum and the hanging outer shoots.
      for(let i=0;i<16;i++){
        const a=i*2.39996,reach=51+47*r(),x=128+cos(a)*reach,y=128+sin(a)*reach;
        ctx.strokeStyle='#807951';ctx.lineWidth=1.41;
        ctx.beginPath();ctx.moveTo(121,144);ctx.lineTo(x,y);ctx.stroke();
        for(let j=0;j<8;j++){
          const t=.24+j*.107,angle=a+(j%2?1:-1)*(.57+.701*r());
          blade(121+(x-121)*t,144+(y-144)*t,cos(angle)*(14+16*r()),sin(angle)*(14+16*r()),11+r()*8);
        }
      }
    }else if(tile<12){
      // Liriope. Arches are narrow at the tips and broader at the base.
      for(let j=0;j<59;j++){
        const s=r()<.5?-1:1,x=128+(r()-.5)*60,y=247;
        const dx=99*s*r(),dy=146*r(),h=1.09*(79+r()*157),w=tile===9?4:7+r()*6;
        ctx.fillStyle=shade(round(162+r()*82));
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.45-w,y-h,x+dx,y-dy);
        ctx.quadraticCurveTo(x+dx*.45+w,y-h,x+w*.219,y);ctx.fill();
      }
    }else if(tile===15){
      for(let j=0;j<26;j++){
        const t=sin(j*1.64),a=j*2.4,x=128+cos(a)*t*106,y=124+sin(a)*t*106;
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        for(let i=0;i<5;i++){
          ctx.fillStyle=shade(round(192+63*r()));
          ctx.rotate(TAU/5);ctx.beginPath();ctx.ellipse(10,1,11,6,.07,0,TAU);ctx.fill();
        }
        ctx.fillStyle='#b3a351';ctx.beginPath();ctx.arc(0,0,5,0,TAU);ctx.fill();ctx.restore();
      }
    }else{
      for(let j=0;j<8;j++){
        const a=j*2.399+tile,dir=r()*.84-.42,reach=47+45*r();
        const dx=cos(a)*reach,dy=sin(a)*reach;
        ctx.strokeStyle='#807258';ctx.lineWidth=2.6;
        ctx.beginPath();ctx.moveTo(128,154);ctx.lineTo(128+dx,128+dy);ctx.stroke();
        for(let n=0;n<6;n++){
          const t=.18+n*.16,angle=a+dir+(n%2?-.9:.9);
          blade(128+dx*t,154+(dy-26)*t,32*cos(angle),35*sin(angle),17+8*r());
          blade(128+dx*t,154+(dy-26)*t,27*cos(a),26*sin(a),14+r()*7);
        }
      }
    }
    ctx.restore();
  }
}

function mineral(ctx,w,h,pitted=false){
  const r=randomStream(7147);
  ctx.fillStyle='#faf8f6';ctx.fillRect(0,0,w,h);
  for(let i=0;i<1100;i++){
    const x=r()*w,y=r()*h,d=1+r()**2*55;
    ctx.fillStyle=i%3?'rgba(95,89,71,.079)':'rgba(236,244,225,.08)';
    ctx.beginPath();ctx.ellipse(x,y,d*.62,d,r()*1.2,0,TAU);ctx.fill();
  }
  // Alternate pale ridges and darker pockets on the limestone, and rain
  // streaks on the sandstone. Keep the grain large enough to survive mipmaps.
  const grain=pitted?2240:328;
  for(let j=0;j<grain;j++){
    let x=w*r(),y=h*r();
    const n=pitted?5:25,l=pitted?2.1:8.6;
    const width=.59+pow(r(),3)*(pitted?2.16:5.2);
    const pigment=pitted?(j%5?'#13151938':'#fbfbfcd4'):(j%4?'#5b51450a':'#85400a13');
    for(let i=0;i<n;i++){
      x+=l*(r()-.5);y+=l*r();
      const a=width*(.21+r()*1.04),b=a*(.83+1.17*r());
      ctx.fillStyle=pigment;
      ctx.beginPath();ctx.ellipse((x+w)%w,y%h,a,b,.36*r()-.26,0,TAU);ctx.fill();
    }
  }
  const p=ctx.getImageData(0,0,w,h);
  if(pitted){
    const field=new Float32Array(w*h);
    // Turbulent seams cross the white limestone at several scales.
    // Use a wrapped lattice so that seams continue past the edge of the tile.
    for(let n=8;n<=256;n*=2){
      const noise=Float32Array.from({length:n*n},()=>r()-.5);
      const weight=13+14*Math.log2(n)/8;
      for(let y=0;y<h;y++){
        const v=n*y/h,row=floor(v)*n,next=(row+n)%(n*n),b=v-floor(v);
        for(let x=0;x<w;x++){
          const u=n*x/w,i=floor(u),j=(i+1)%n,a=u-i;
          const near=noise[row+i]*(1-a)+noise[row+j]*a,far=noise[next+i]*(1-a)+noise[next+j]*a;
          field[y*w+x]+=weight*((1-b)*near+b*far);
        }
      }
    }
    for(let i=0;i<field.length;i++){
      const a=field[i]*1.51+10-abs(field[i])*.187;
      p.data[i*4]+=a;p.data[i*4+1]+=a;p.data[i*4+2]+=a;
    }
  }
  for(let i=0;i<p.data.length;i+=4){
    const a=(r()+r()-1)*(pitted?74:39)-(r()>.967?54:0);
    p.data[i]+=a;p.data[i+1]+=a;p.data[i+2]+=a;
  }
  ctx.putImageData(p,0,0);
}
let maps;
function courtMaps(){
  if(!maps)maps={
    foliage:textureFor(canvas(1024,1024,foliageArt)),
    sandstone:textureFor(canvas(512,512,mineral),true),
    limestone:textureFor(canvas(512,512,(...args)=>mineral(...args,true)),true)
  };
  return maps;
}
function meshBuffer(vertexNormals=false){
  const positions=[],normals=[],colors=[],uv=[],index=[],bend=[];
  function point(v,c,s,t,n,flex=0){
    positions.push(v.x,v.y,v.z);
    colors.push(min(1,c.r),min(1,c.g),min(1,c.b));
    uv.push(s,t);
    if(vertexNormals){normals.push(n.x,n.y,n.z);bend.push(flex)}
    return positions.length/3-1;
  }
  function quad(a,b,c,d,color,scale=1){
    const tri=d===a||d===c;
    const ids=(tri?[a,b,c]:[a,b,c,d]).map((v,i)=>point(v,Array.isArray(color)?color[i]:color,
      (v.x+.331*v.z)*scale,(v.y+.679*v.z)*scale));
    index.push(ids[0],ids[1],ids[2]);
    if(!tri)index.push(ids[2],ids[3],ids[0]);
  }
  function mesh(name,material,shadows=true){
    const g=new T.BufferGeometry();
    const attr=(name,data,n)=>g.setAttribute(name,new T.Float32BufferAttribute(data,n));
    attr('position',positions,3);attr('color',colors,3);attr('uv',uv,2);
    g.setIndex(index);
    if(!vertexNormals)g.computeVertexNormals();
    else{attr('normal',normals,3);attr('bend',bend,1)}
    g.computeBoundingSphere();g.boundingSphere.radius+=.09;
    const obj=new T.Mesh(g,material);
    obj.name=name;obj.castShadow=shadows;obj.receiveShadow=true;
    return obj;
  }
  return {point,index,quad,mesh};
}

function borderArt(ctx,w,h){
  const r=randomStream(210);
  ctx.fillStyle='#c8bca3';ctx.fillRect(0,0,w,h);
  const t=ctx.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'rgba(52,56,29,.57)');t.addColorStop(.22,'rgba(119,121,96,.12)');
  t.addColorStop(.71,'rgba(141,131,103,.03)');t.addColorStop(1,'rgba(55,64,31,.58)');
  ctx.fillStyle=t;ctx.fillRect(0,0,w,h);
  for(let i=0;i<850;i++){
    const x=w*r(),y=h*r(),l=h*r()*.495;
    ctx.fillStyle=i%5?'rgba(51,64,24,.07)':'rgba(233,215,187,.21)';
    ctx.fillRect(x,y,1+2*r(),l);
  }
  for(let i=0;i<137;i++){
    const x=w*r(),black=i<89,y=black?0:h;
    const len=h*r()*(black?.62:.25)+.01*h;
    let a=x;
    for(let j=0;j<24;j++){
      a+=(r()-.5)*4;
      const radius=(1-j/24)*(1+7*r()),v=y+(black?1:-1)*j*len/24;
      ctx.fillStyle=i%7?'rgba(45,64,19,.077)':'rgba(24,53,19,.19)';
      ctx.beginPath();ctx.ellipse(a,v,radius,radius*1.7,0,0,TAU);ctx.fill();
    }
  }
}
// Original pen outlines based on the two different hands on the stone.
// The size and position of the weathered characters stay independent of
// installed fonts. Each path occupies a 100 by 100 em.
const brush={
  覺:`M27 12 Q24 21 28 32 L24 35 Q20 25 23 16 Z M33 7 L32 31 L30 32 Q29 12 33 7
  M33 2 L51 14 L48 17 Z M49 0 Q43 13 35 18 Q41 10 45 3 Z
  M33 19 L49 26 L48 28 Z M45 16 Q46 27 34 33 L40 26 L42 17 Z
  M57 3 Q68 -2 68 4 L57 29 L54 32 L63 4 L55 5 Z
  M53 10 Q55 9 56 13 L53 14 Z M50 17 Q55 15 54 20 L50 20 Z
  M4 41 Q49 29 70 29 Q83 28 84 32 Q55 29 10 42 L10 48 Q1 51 4 41
  M36 41 Q55 33 56 39 L53 71 Q50 75 44 71 L48 66 L50 41 L38 43
  L34 54 L33 59 Q44 56 41 60 L33 62 L32 67 Q47 66 40 71 L24 82 L34 70 L29 72 Q29 50 36 41
  M34 53 L40 48 L36 46 Q49 47 38 52 Z
  M41 76 Q40 110 90 84 L97 82 Q98 87 83 93 Q37 110 37 80 Z`,
  園:`M21 15 Q12 44 16 68 Q14 74 10 66 Q9 35 18 16 Z M35 16 Q58 1 75 2
  Q86 1 84 18 Q86 98 58 98 L58 89 Q75 92 75 15 Q78 2 59 8 L33 18 Z
  M43 17 L48 20 L43 33 L53 29 L53 33 L39 39 L56 37 L39 43 L27 45 L24 42 L36 37 L31 34 L33 30 L40 29 Z
  M38 46 L55 38 L44 51 L39 54 L44 50 L30 59 L27 57 Z
  M40 53 L43 55 L43 67 L49 62 L40 71 L38 59 L25 68 Z
  M57 48 L51 56 L56 54 L61 61 Q51 61 50 56 Z M31 73 Q58 66 55 73 Q35 82 27 73 Z`,
  敏:`M13 19 L46 10 L53 14 Q38 20 19 25 Z M36 28 Q9 51 7 63 Q10 44 32 26 Z M47 30
  Q44 44 33 52 L38 49 L35 80 L32 72 L32 61 L19 77 L13 71 L20 60 L8 64 L17 54 L33 49 Z
  M31 38 L36 40 L28 46 L48 43 L50 47 L26 56 Z M31 64 L36 63 L38 69 L31 67 Z
  M83 2 L94 6 L89 13 L70 25 L98 15 Q94 25 73 33 L55 33 Z M94 26 Q74 50 40 74
  L56 53 L74 43 L83 33 Z M56 44 L91 27 L56 48 Z`,
  园:`M21 32 L24 40 Q24 72 28 90 L19 94 Q19 75 13 38 Z M25 26 L66 4 L71 5 L22 31 Z
  M73 3 Q85 4 87 15 Q87 56 96 96 Q83 99 74 87 L80 87 L78 12 Z
  M48 19 L55 21 L51 30 L58 28 L56 34 L40 41 L36 40 L45 33 Z
  M46 37 L64 33 L64 38 Q37 52 28 61 L27 56 L42 45 Z M40 56 L58 47 L67 50
  L62 64 L45 69 L39 66 Z M47 58 L49 65 L59 56 L56 52 Z
  M23 79 L66 72 L73 75 Q62 81 31 85 Z`
};
function inscription(north){
  return (c,w,h)=>{
    const r=randomStream(132);
    c.lineJoin='round';
    for(let j=0;j<2;j++){
      c.save();
      const [x,y,sx,sy]=north?(j?[.467,.421,.45,.528]:[.083,.041,.403,.346])
        :(j?[.547,.206,.412,.773]:[.021,.035,.401,.79]);
      c.translate(w*x,h*y);c.scale(w*sx*.01,h*sy*.01);
      const p=new Path2D(brush[(north?'敏园':'覺園')[j]]);
      if(north){c.strokeStyle='#d7d8d3';c.lineWidth=6;c.stroke(p)}
      c.lineWidth=north?1.9:1.35;c.strokeStyle=north?'#733132':'#99533b';c.stroke(p);
      c.fillStyle=north?'#a72830':'#e9744b';c.fill(p,'evenodd');c.restore();
    }
    if(north){
      c.fillStyle='#8d3036';
      c.fillRect(.213*w,.814*h,.106*w,.122*h);
      c.clearRect(.223*w,.825*h,.076*w,.082*h);
      for(let i=0;i<13;i++)c.fillRect((.221+.064*r())*w,(.82+r()*.068)*h,w*.012,h*.038);
    }
    c.globalCompositeOperation='source-atop';
    for(let i=0;i<7100;i++){
      c.fillStyle=i%3?'#ecce9382':'#4d301c77';c.fillRect(r()*w,r()*h,r()*3+1,r()*3+1);
    }
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<32;i++)c.fillRect(r()*w,r()*h,w*r()*.028+2,1+r()*2);
  };
}
const jue=inscription(false),minStone=inscription(true);


function planting(k,name,seed,entrance=false){
  const r=randomStream(seed);
  const root=new T.Group();root.name=name;
  const hard=meshBuffer(),soft=meshBuffer(true),floorMesh=meshBuffer(),rocks=entrance?hard:meshBuffer();
  const maps=courtMaps();
  let ground;
  function shade(x,z,width,depth,strength=.46){
    const g=ground.getContext('2d');
    g.save();g.translate(x,z);g.scale(width,depth);
    const shadow=g.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'rgba(29,28,41,'+strength+')');
    shadow.addColorStop(.36,'rgba(31,33,41,'+strength*.73+')');
    shadow.addColorStop(1,'rgba(38,39,43,0)');
    g.fillStyle=shadow;g.fillRect(-1,-1,2,2);g.restore();
  }
  function finish(){
    const clock={value:0};
    k.anim(time=>{clock.value=time});
    const rock=new T.MeshLambertMaterial({map:maps.sandstone,vertexColors:true,side:T.DoubleSide});
    const leaf=new T.MeshLambertMaterial({map:maps.foliage,vertexColors:true,side:T.DoubleSide,alphaTest:.38});
    leaf.color.multiplyScalar(1.49);
    rock.color.multiplyScalar(1.16);
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:maps.foliage,alphaTest:.46,side:T.DoubleSide});
    const wind=shader=>{
      shader.uniforms.gardenTime=clock;
      shader.vertexShader='uniform float gardenTime;attribute float bend;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',[
          '#include <begin_vertex>',
          'float a=.94*gardenTime+position.x*.59 + .36*position.z;',
          'transformed.x+=bend*(.037*sin(a+.56*position.y)+.008*cos(2.41*a));',
          'transformed.z+=bend*.023*cos(a+.4*position.y);',
          'transformed.y+=bend*.018*sin(2.2*a+.34*position.y);'
        ].join('\n'));
    };
    leaf.onBeforeCompile=shader=>{
      wind(shader);
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal*=faceDirection;');
    };
    depth.onBeforeCompile=wind;
    const foliage=soft.mesh(name+' · 枝叶',leaf);
    foliage.customDepthMaterial=depth;
    const grass=new T.MeshLambertMaterial({map:textureFor(ground),vertexColors:true});
    root.add(hard.mesh(name+' · 园景',rock),floorMesh.mesh(name+' · 花径',grass,false),foliage);
    if(rocks!==hard){
      const grey=rock.clone();
      grey.map=maps.limestone;
      root.add(rocks.mesh(name+' · 山石',grey));
    }
    k.add(root);
  }
  function stem(a,b,ra,rb=ra*.68,c=bark,n=5){
    const tangent=b.clone().sub(a).normalize();
    const axis=abs(tangent.x)>.9?V(0,0,1):V(1,0,0);
    const s=V().crossVectors(tangent,axis).normalize(),u=V().crossVectors(tangent,s);
    let p=a.clone().addScaledVector(s,ra),q=b.clone().addScaledVector(s,rb);
    for(let j=1;j<=n;j++){
      const t=TAU*j/n,vec=s.clone().multiplyScalar(cos(t)).addScaledVector(u,sin(t));
      const m=a.clone().addScaledVector(vec,ra),end=b.clone().addScaledVector(vec,rb);
      hard.quad(p,m,end,q,c.clone().multiplyScalar(1+r()*.09),.58);
      p=m;q=end;
    }
  }
  // Plant cards use a common spherical normal field per shoot, avoiding
  // distracting flashing when the face flips as the player passes it.
  function spray(center,p,hx,hy,base,brightness,tile,bend=.2){
    const side=tile%4*.25,top=.75-floor(tile/4)*.25;
    let id;
    for(let n=0;n<4;n++){
      const a=n&1,b=n>>1,p1=p.clone().addScaledVector(hx,a*2-1).addScaledVector(hy,b*2-1);
      const normal=p1.clone().sub(center).normalize();
      normal.y=.63+normal.y*.62;normal.normalize();
      const color=mix(base,brightness+.095*(b*2-1)-normal.x*.11+.051*normal.z);
      id=soft.point(p1,color,side+.002+a*.246,top+.002+b*.246,normal,bend*(.23+.77*b));
    }
    soft.index.push(id-3,id-2,id-1,id-1,id-2,id);
  }
  // The low plants remain fine at foot level without making every leaf
  // an individually animated mesh.
  function lily(x,z,h,count=3,lush=false,tint=lowGrass){
    const y=entrance?.014:.077;
    const p=V(x,y+h*.425,z);
    for(let i=0;i<count;i++){
      const a=2.399*i+x*z*.33+1.7*r(),w=h*(.439+.21*r());
      const pos=to(p,radial(a,.22*h,p.y).add(V(x,0,z)),.7);
      const u=radial(a+half,w),v=radial(a,h*(.155+r()*.39),h*(.366+r()*.13));
      spray(p,pos,u,v,tint,.41+.357*r(),8+floor(4*r()),.19);
    }
    if(!lush)return;
    for(let j=0;j<12;j++){
      const a=j*2.399+r()*.551,reach=h*(.448+r()*.267),height=h*(.291+r()*.662);
      const foot=radial(a,.025,y).add(V(x,0,z));
      const axis=radial(a+half,.005+h*.046),c=mix(tint,.26+.714*r());
      const bend=.821+r()*.541;
      let p=foot.clone().add(axis),q=foot.clone().sub(axis),prev=c.clone().multiplyScalar(.48);
      const n=height>.257?5:3;
      for(let k=1;k<=n;k++){
        const t=k/n;
        const mid=foot.clone().add(radial(a,reach*pow(t,1.571),height*(2.04-bend*t)*t));
        const left=k===n?mid:mid.clone().addScaledVector(axis,1-t*t);
        const right=k===n?mid:mid.clone().addScaledVector(axis,t*t-1);
        const shade=c.clone().multiplyScalar(.48+t*1.08);
        hard.quad(q,p,left,right,[prev,prev,shade,shade]);
        q=right;p=left;prev=shade;
      }
    }
  }
  function cluster(center,rx,ry,rz,scheme,points,swirl=4,spread=.476,rise=0){
    const start=r()*TAU;
    for(let i=0;i<points;i++){
      const a=start+2.39996*i+(.5-r())*.24,t=(i+.52)/points;
      const h=2*t-1,rad=sqrt(1-h*h)*(.88+r()*.155);
      const pos=center.clone().add(V(rx*cos(a)*rad,h*ry,rz*sin(a)*rad));
      const b=a+(.5-r())*.812,w=spread*(.821+.27*r());
      const u=V(-rx*sin(b)*w,0,rz*cos(b)*w);
      const p=.63*h+(r()-.5)*.82,v=V(-rx*cos(b)*sin(p)*w,ry*cos(p)*w,-rz*sin(b)*sin(p)*w);
      const tile=swirl===15?15:swirl+floor(r()*(swirl===12?3:4));
      const light=.128+t*.52+.13*r()+rise;
      spray(center,pos,u,v,scheme,light,tile,swirl===12?.78:.22);
    }
  }
  function topiary(x,z,y,d,h,scheme=bush){
    shade(x,z,1.37*d,1.37*d);
    const base=V(x,.012,z),heart=V(x,y,z),low=to(base,heart,.45);
    stem(base,low,.039,.028);
    for(let i=0;i<6;i++)stem(low,heart.clone().add(radial(i*2.399,d*.77,(r()-.5)*h)),.014,.009,bark,3);
    const nr=max(3,Math.round(d*5));
    for(let j=0;j<nr;j++){
      const a=2.399*j;
      const center=heart.clone().add(radial(a,d*.467,(r()-.5)*h*.28));
      cluster(center,d*.539,h*.864,d*.537,scheme,38,4,.538);
    }
    cluster(heart,d*.719,h*.964,d*.72,scheme,51,4,.57,.07);
  }
  function hedgeLine(points,h,scheme,w=.59){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],n=max(1,Math.round(hypot(x-u,z-v)/(.569*w)));
      for(let j=0;j<n;j++){
        const t=(j+.417)/n,y=h*.5*(.973+r()*.067);
        const p=V(x+(u-x)*t,(entrance?.018:.08)+y,z+(v-z)*t);
        shade(p.x,p.z,w,w,.205);
        cluster(p,w*.471,y,w*.471,scheme,23,4,.681);
      }
    }
  }
  function groundCover(a,b,c,origin,step,tint=lawn){
    // A shared soil layer bakes the short-range shadows even at low quality,
    // where the dynamic shadow map does not resolve the smaller shrubs.
    ground=canvas(Math.round(a*68),Math.round(b*68),(g,w,h)=>{
      const rand=randomStream(seed+21);
      g.fillStyle='#f7f1e2';g.fillRect(0,0,w,h);
      for(let i=0;i<3051;i++){
        g.fillStyle=i%4?'#38442c17':'#63583718';
        const d=2+rand()*8;
        g.beginPath();g.ellipse(rand()*w,rand()*h,d*.7,d,rand()*TAU,0,TAU);g.fill();
      }
      g.translate(w/2,h/2);g.scale(w/(2*a),h/(2*b));g.translate(-origin.x,-origin.z);
    });
    // A clipped paving border with gently varying colour. The raised kerb
    // follows the actual footprint so a slope cannot reveal a floating slab.
    const shape=t=>{
      const power=x=>Math.sign(x)*pow(abs(x),c);
      return V(a*power(cos(t)),entrance?.019:.082,b*power(sin(t))).add(origin);
    };
    const stone=palette('#959080','#aaa797','#c3bba9','#d2cbb9');
    const count=84,points=[],arc=[0];
    for(let i=0;i<=count*7;i++){
      points.push(shape(TAU*i/(count*7)));
      if(i)arc.push(arc[i-1]+points[i].distanceTo(points[i-1]));
    }
    let j=1;
    const edge=Array.from({length:count},(_,i)=>{
      const t=arc.at(-1)*i/count;
      while(arc[j]<t)j++;
      return to(points[j-1],points[j],(t-arc[j-1])/(arc[j]-arc[j-1]));
    });
    const line=edge.map((p,i)=>{
      const v=edge[(i+1)%count].clone().sub(edge[(i+count-1)%count]).normalize();
      return p.clone().addScaledVector(V(v.z,0,-v.x),.101);
    });
    const grass=mix(tint,.612),id=p=>floorMesh.point(p,grass,.5+.5*(p.x-origin.x)/a,.5-.5*(p.z-origin.z)/b);
    const center=id(V(origin.x,entrance?.021:.095,origin.z)),rim=edge.map(id);
    for(let i=0;i<count;i++){
      const j=(i+1)%count,p=edge[i],q=edge[j],left=line[i],right=line[j];
      floorMesh.index.push(center,rim[j],rim[i]);
      for(const w of [p,q,left,right])w.y=entrance&&w.z>0?.03+.103*clamp((abs(w.x+.45)-1.08)/.65):.133;
      const mortar=.009+r()*.008,color=mix(stone,.63+r()*.208);
      const inside=to(p,q,mortar),outside=to(left,right,mortar);
      hard.quad(p,inside,outside,left,mix(stone,.015));
      hard.quad(inside,q,right,outside,color);
      hard.quad(left,right,V(right.x,-.054,right.z),V(left.x,-.054,left.z),color.clone().multiplyScalar(.81));
      const soil=entrance?.017:.077;
      hard.quad(p,q,V(q.x,soil,q.z),V(p.x,soil,p.z),color.clone().multiplyScalar(.636));
    }
    for(let i=-a;i<=a;i+=step)for(let j=-b;j<=b;j+=step){
      const x=i+(r()-.5)*step,z=j+(r()-.5)*step;
      if(pow(abs(x/a),2/c)+pow(abs(z/b),2/c)>.939)continue;
      if(entrance&&z>1.03&&abs(x-stepX((4.553-z)/.436))<.88)continue;
      const height=.121+r()*.133;
      lily(origin.x+x,origin.z+z,height,2,false,tint);
    }
  }
  // Crown spacers from the canopy in the satellite view are only an
  // approximation. Stock camphors and asymmetrical smaller trees alternate.
  function tree(x,z,h,theme){
    k.tree(x,z,h,theme);
    shade(x,z,h*.205,h*.191,.731);
  }
  function plum(x,z,h,width,tint,petals=false,lean=0){
    shade(x,z,width*.72,width*.61,.517);
    const p=V(x,.006,z),a=V(x+.061,.827,z-.026),b=V(x-.119,h*.312,z+.099);
    const q=V(x+lean*.28,h*.47,z-.073),d=V(x+lean*.701,h*.643,z+.065),e=V(x+lean,h*.832,z+.412);
    const trunk=new T.Color('#5d5044'),light=trunk.clone().multiplyScalar(1.29),R=h*.018;
    stem(p,a,R*1.46,R,pale,8);stem(a,b,R,R*.769,trunk,8);stem(b,q,R*.827,R*.71,trunk,8);
    stem(q,d,R*.762,R*.433,light,7);stem(d,e,R*.429,R*.156,trunk,6);
    for(let j=0;j<10;j++){
      const t=j/10,angle=2.399*j+z*.59;
      const origin=j<4?to(b,q,t*2.5):j<8?to(q,d,(j-4)*.25):to(d,e,(j-8)*.5);
      const w=width*(.587+r()*.333)*(1-.385*t);
      const dir=angle+.171,elbow=origin.clone().add(radial(dir,w*.435,h*(.123+r()*.083)));
      const p=origin.clone().add(radial(angle,w,h*(.142+r()*.121)));p.x+=lean*.22;
      const m=to(elbow,p,.65).add(radial(dir+half,w*.097,h*.045));
      stem(origin,elbow,R*.457,R*.287,trunk);
      stem(elbow,m,R*.323,R*.134,light);stem(m,p,R*.133,.0065,trunk,4);
      for(const i of [-1,0,1]){
        const from=to(elbow,m,.351+.51*r());
        const end=p.clone().add(radial(angle+i*half,w*.312,h*(r()-.31)*.134));
        if(i)stem(from,end,R*.132,.007,trunk,4);
        const len=width*(.22+r()*.121);
        cluster(end,len,.95*len,.901*len,tint,23,12,.66);
        if(petals&&r()>.529){
          const tip=end.clone().add(radial(angle,len*.507,len*.241));
          cluster(tip,len*.537,len*.379,len*.571,windflowers,10,15,.627,.18);
        }
      }
    }
  }
  return {r,root,rocks,stem,spray,lily,hedgeLine,topiary,plum,groundCover,tree,shade,finish};
}


// Stack the weathered bedding planes independently, leaving the centre of
// each inscribed face planar. Near faces and their shadows share a profile.
function slab(plot,outline,front,depth,color,flat=false){
  const {r,rocks}=plot,n=outline.length;
  const center=outline.reduce((v,[x,y])=>v.add(V(x,y,front)),V()).multiplyScalar(1/n);
  const strips=[1,.933,.49,.057,0].map((p,i)=>outline.map(([x,y])=>{
    const z=front-(1-p)*depth,shape=(i===0||i===4?.908:1);
    return V(center.x+(x-center.x)*shape+.034*(r()-.5),center.y+(y-center.y)*shape+.028*(r()-.5),z+(flat&&i===0?0:(r()-.5)*depth*.116));
  }));
  for(let j=0;j<n;j++){
    const m=(j+1)%n;
    for(let i=0;i<strips.length-1;i++){
      const a=strips[i],b=strips[i+1],c=color.clone().multiplyScalar(.762+.274*r());
      rocks.quad(a[j],a[m],b[m],b[j],c,.78);
    }
    for(let i of [0,4]){
      const p=strips[i],c=center.clone();
      c.z=front-(i?depth:0);
      rocks.quad(c,p[j],p[m],c,color.clone().multiplyScalar(flat?.98:.856+.193*r()),.78);
    }
  }
}
function stone(plot,x,y,z,w,h,d,n,c){
  const {r}=plot,outline=[];
  for(let j=0;j<n;j++){
    const angle=TAU*j/n+.28*r(),scale=.88+.178*r();
    const bias=p=>Math.sign(p)*pow(abs(p),.63);
    outline.push([x+w*.5*scale*bias(cos(angle)),y+h*.5*scale*bias(sin(angle))]);
  }
  slab(plot,outline,z,d,c);
}
function jueStone(k,plot){
  const {r,lily,stem,spray}=plot;
  const stoneAt=(x,y,w,h,front,t)=>stone(plot,x,y,front,w,h,.988,10,mix(rockBrown,t));
  for(const [x,y,w,h,z,t] of [
    [-1.519,.284,.613,.471,-.317,.39],[-1.414,.584,.781,.616,-.444,.489],
    [-1.345,.998,.498,.339,-.457,.515],[-1.326,1.231,.459,.387,-.417,.224],
    [-.974,1.102,.734,1.096,-.464,.68],[-.705,.316,1.124,.619,-.426,.493],
    [.437,.368,1.951,.826,-.478,.771],[.883,1.146,.661,1.57,-.553,.293],
    [1.242,1.023,.625,1.667,-.581,.504],[1.522,.738,.551,1.091,-.429,.505],
    [1.687,.419,.538,.737,-.328,.441],[1.263,.291,.663,.53,-.276,.31],
    [.789,2.146,.539,.73,-.511,.572],[.473,2.467,.624,.351,-.583,.495],
    [.054,2.169,.618,.462,-.573,.501]
  ])stoneAt(x,y,w,h,z,t);
  // Main pale sandstone carrying the weathered red lettering.
  slab(plot,[[-.976,.518],[-.946,1.213],[-.351,1.907],[-.298,2.239],[-.025,2.342],[.601,2.427],[.963,2.189],[.946,1.575],[1.053,1.433],[.968,.618],[.457,.442],[-.148,.534]],-.385,.969,mix(rockBrown,.912),true);
  slab(plot,[[-.225,2.261],[-.208,2.446],[.186,2.546],[.413,2.558],[.581,2.471],[.957,2.417],[.99,2.228],[.568,2.264],[.086,2.231]],-.278,1.02,mix(rockBrown,.505));
  slab(plot,[[-.583,.856],[-.37,1.398],[-.044,1.421],[.364,1.461],[.491,.828],[.387,.756],[-.09,.759],[-.521,.799]],-.312,1.104,mix(rockBrown,.841));
  slab(plot,[[.642,1.27],[.598,1.729],[.651,1.985],[.85,2.053],[1.15,1.754],[1.26,1.441]],-.302,.681,mix(rockBrown,.681));
  stoneAt(1.374,1.524,.631,.916,-.404,.523);
  stoneAt(1.526,1.524,.416,.47,-.286,.399);
  stoneAt(-1.264,1.098,.461,.131,-.246,.142);
  stoneAt(-.819,1.043,.622,.686,-.224,.725);
  stoneAt(-.411,1.722,.522,.797,-.397,.755);
  for(let j=0;j<14;j++){
    const x=-1.754+.275*j;
    stone(plot,x,.188,-.163+r()*.351,.327+r()*.44,.325+r()*.481,.77,8,mix(rockBrown,.269+r()*.506));
  }
  k.sign(.207,1.696,-.378,.792,.374,jue,{bg:null,res:492});
  k.rect(0,-.861,3.624,1.522,2.558);
  // Arching ledges of dark strap-shaped blades frame the base.
  for(let j=0;j<84;j++){
    const x=-1.87+2.464*r();
    lily(x,.021+r()*.697,.247+r()*.212,4,j%6===1);
  }
  // Fine-leaved shrub on the right, open enough to see the lower stones.
  const p=V(1.192,.021,.297);
  for(let j=0;j<24;j++){
    const a=j*2.399,len=.253+.612*r(),h=1.618-.559*len+r()*.286;
    const end=V(1.142+cos(a)*len,h,.218+sin(a)*len*.466);
    const elbow=to(p,end,.491).add(radial(a,.121,-.025));
    stem(p,elbow,.008,.0046,bark,3);
    stem(elbow,end,.005,.0025,bark,3);
    for(let i=0;i<5;i++){
      const around=a+(i%2?1:-1)*(.447+r()*.799);
      const start=to(elbow,end,i/5);
      const v=start.clone().add(radial(around,.087+.113*r(),.069+r()*.116));
      if(i<3)stem(start,v,.0031,.0015,bark,3);
      spray(elbow,v,radial(around+half,.162+r()*.057),radial(around,.191,.083),young,.36+r()*.64,2+i%2,.18);
      spray(elbow,v,radial(around,.174),radial(around+half,.162,.127),young,.46+.38*i/5,3,.2);
    }
  }
}
function bambooGrove(plot,startX,z,w,d,stems,height){
  const {r,stem,spray}=plot;
  for(let j=0;j<stems;j++){
    const x=startX+r()*w,h=height*(.57+.43*r()),a=r()*TAU;
    const start=V(x,.012,z+d*r()),top=start.clone().add(radial(a,h*(.057+.153*r()),h));
    const rod=mix(bamboo,.172+.78*r());
    if(j%9===2)rod.lerp(pale,.571);
    if(j%4===0)rod.lerp(new T.Color('#bda576'),.553);
    const elbow=to(start,top,.476).add(V((r()-.5)*.225,0,.005));
    const R=.009+r()*.015;
    stem(start,elbow,R,R*.841,rod,5);stem(elbow,top,R*.827,.009,rod,5);
    const at=t=>t<.476?to(start,elbow,t/.476):to(elbow,top,(t-.476)/.524);
    if(j%4===2)for(let i=.031;i<.96;i+=.33/h){
      stem(at(i),at(i+.019/h),R*1.105,R*1.126,rod.clone().multiplyScalar(.604),4);
    }
    for(let l=0;l<9;l++){
      const t=(l%7===2?.166:.509)+r()*(l%7===2?.772:.471),angle=a+l*2.398,reach=.167+r()*.227;
      const p=at(t);
      if(l<3){
        const start=at(t-.079);
        stem(start,p.clone().add(radial(angle,reach,.127)),.0031,.0015,bark,3);
      }
      const end=p.clone().add(radial(angle,reach*.51,.121));
      spray(start,end,radial(angle+half,.296+r()*.214),radial(angle,.18+r()*.213,.22),bamboo,.216+.42*t+.33*r(),l%2,.409);
    }
  }
}

const stepX=i=>sin(i*.651+.046)*.362-.459;
export function firstCourt(k){
  k.local(-37.64,0,-36,0,()=>{
    const plot=planting(k,'觉园',190422,true),{r,lily,groundCover,plum,topiary,hedgeLine}=plot;
    const a=9.13,b=4.93;
    groundCover(a,b,1,V(),.278);
    // Open flagstones from the south edge end in front of the inscription.
    for(let i=0;i<8;i++){
      const z=4.553-i*.436;
      const x=stepX(i);
      k.box(x,.011,z,1.281+r()*.16,.045,.352,i%2?'#bfb8a9':'#b1b09f',(r()-.5)*.14);
    }
    k.box(0,1.203,-1.933,8.943,2.389,.222,'#aba192');
    for(const s of [-1,1])k.sign(0,1.191,-1.933+s*.116,8.965,2.38,borderArt,{ry:s<0?PI:0,res:712});
    k.box(.006,2.436,-1.935,9.102,.104,.299,'#756f5d');
    k.box(.006,.174,-1.935,9.03,.277,.271,'#807564');
    k.rect(0,-1.933,9.035,.298,2.436);
    bambooGrove(plot,-4.289,-1.765,2.847,1.183,68,5.783);
    bambooGrove(plot,-3.974,-3.411,7.96,1.312,49,6.858);
    k.rect(-2.966,-1.115,2.702,1.177,3.472);
    k.rect(.008,-2.836,7.892,1.538,3.779);
    jueStone(k,plot);
    plot.shade(0,-1.243,5.92,2.309,.643);
    plot.tree(-5.963,-.776,9.943,1);
    plot.tree(5.846,-1.635,9.579,2);
    // The flowering branches are visible in the school's 郡园春景 album.
    plum(3.798,.727,5.395,2.638,cherry,true,-1.014);
    plum(-3.91,.864,4.687,2.213,myrtle,false,-.229);
    k.circle(3.798,.727,.127,3.125);k.circle(-3.91,.864,.118,3.126);
    for(const [x,z,w,h,p] of [
      [-7.452,.172,.951,1.067,bush],[-4.992,-2.023,.793,.837,privet],
      [-3.382,1.897,.961,.793,bush],[5.297,.782,.731,.713,bush],[7.479,.047,.878,.775,myrtle],
      [2.378,-.294,.544,.64,bush],[-2.611,.159,.54,.557,young]
    ]){
      topiary(x,z,h,w,h*.798,p);k.circle(x,z,w*.775,h*1.428);
    }
    // Interrupted, twin-colour edging leaves a gap to approach the stone.
    for(const s of [-1,1]){
      const arc=(from,to)=>Array.from({length:16},(_,i)=>{
        const a=from+(to-from)*i/15;
        return [s*8.341*cos(a),4.275*sin(a)];
      });
      hedgeLine(arc(-1.396,-.229),.476,bush,.595);
      hedgeLine(arc(.232,1.318),.443,privet,.611);
      hedgeLine([[4.836*s,1.776],[3.583*s,2.773],[1.969*s,3.032]],.506,myrtle,.523);
      for(let j=0;j<18;j++)lily(s*(1.363+r()*1.442),.423+r()*2.016,.237+r()*.188,3,j%5===0);
      for(let j=0;j<8;j++){
        const x=1.721+j*.874;
        const z=4.744*sqrt(max(0,1-pow((x+.177)/a,2)));
        k.rect(s*x,0,.831,z*2,.501);
      }
    }
    k.rect(.005,-2.774,3.556,3.67,.43);
    plot.finish();
  });
}


function minRock(k,plot){
  const {r,lily}=plot;
  const x=.718,z=12.74;
  // The lettering is offset vertically on a dark, forked limestone boulder.
  const outline=[[-.618,.341],[-.493,.548],[-.599,.981],[-.701,1.201],[-.745,1.471],[-.58,1.535],
    [-.465,1.637],[-.322,1.648],[-.276,1.479],[-.066,1.404],[.138,1.521],[.249,1.48],
    [.341,1.537],[.372,1.651],[.502,1.622],[.545,1.511],[.524,1.311],[.609,1.092],
    [.477,.893],[.438,.602],[.312,.233],[.186,.351],[.019,.172],[-.339,.092],[-.409,.331]];
  const at=row=>row.map(([u,v])=>[x+u,v]);
  slab(plot,at(outline),z,.893,mix(rockGrey,.85),true);
  slab(plot,at([[-.753,1.431],[-.702,1.772],[-.559,1.813],[-.481,1.908],[-.343,1.837],[-.274,1.792],[-.116,1.637],[-.208,1.584],[-.424,1.593]]),z+.114,.74,mix(rockGrey,.721));
  slab(plot,at([[.111,.481],[.156,.936],[.335,1.314],[.398,1.777],[.451,1.81],[.562,1.735],[.524,1.483],[.609,1.382],[.507,1.178],[.564,.811],[.363,.392]]),z+.094,.655,mix(rockGrey,.71));
  slab(plot,at([[.003,1.486],[.114,1.738],[.284,1.723],[.256,1.558],[.297,1.456]]),z-.281,.472,mix(rockGrey,.676));
  slab(plot,at([[-.006,.233],[.185,.442],[.276,.972],[.444,1.096],[.421,.612],[.254,.178],[.143,.342]]),z+.049,.389,mix(rockGrey,.667));
  slab(plot,at([[-.707,1.558],[-.647,1.227],[-.572,.873],[-.405,.737],[-.396,.52],[-.514,.243],[-.606,.338],[-.68,.799]]),z+.046,.641,mix(rockGrey,.482));
  stone(plot,x-.795,.422,z-.281,.688,.653,.919,10,mix(rockGrey,.823));
  stone(plot,x-.997,.274,z-.32,.745,.558,.976,9,mix(rockGrey,.796));
  stone(plot,x+.101,.193,z-.066,.659,.496,.83,10,mix(rockGrey,.556));
  k.sign(x-.185,1.027,z+.007,.614,.807,minStone,{res:425,bg:null});
  k.rect(x-.176,z-.44,1.498,.963,1.718);
  for(let i=0;i<54;i++){
    const a=2.39996*i,len=.738+r()*.628;
    lily(x+cos(a)*len,12.118+sin(a)*len,.381+r()*.257,3,i%5!==0,green);
  }
}
function twistedRibbon(k,plot){
  // The 2015 photograph shows a silver loop behind the clipped shrub.
  // Its invisible reverse follows the same folded strip, with a darker edge.
  const sections=[[-.128,.621,-.091],[.415,1.134,-.286],[.522,1.769,-.311],
    [.071,2.163,-.198],[-.538,2.69,-.079],[-.514,3.287,.211],[-.087,3.414,.129],
    [.22,2.941,-.084],[.076,2.539,-.303],[-.383,2.032,-.172],[-.481,1.552,.231],[-.16,.724,.126]];
  const curve=new T.CatmullRomCurve3(sections.map(([x,y,z])=>V(x+.039,y+.096*(y-.64),z+.427)));
  const n=90,geo=meshBuffer(),white=new T.Color('#d7d8cc'),dark=new T.Color('#747f77');
  let prev;
  for(let i=0;i<=n;i++){
    const t=i/n,v=curve.getPointAt(t),tangent=curve.getTangentAt(t);
    const axis=V().crossVectors(tangent,V(0,0,1)).normalize(),normal=V().crossVectors(axis,tangent);
    const angle=t*PI*1.913+.261;
    const u=axis.clone().multiplyScalar(sin(angle)).addScaledVector(normal,cos(angle)).multiplyScalar(.114-.023*cos(t*TAU));
    const b=axis.clone().multiplyScalar(cos(angle)).addScaledVector(normal,-sin(angle)).multiplyScalar(.023);
    const ring=[v.clone().add(u).add(b),v.clone().add(u).sub(b),v.clone().sub(u).sub(b),v.clone().sub(u).add(b)];
    if(prev)for(let j=0;j<4;j++){
      const m=(j+1)%4;
      const col=(j%2?white:dark).clone().multiplyScalar(.87+.164*cos(i*.321+.71*j));
      geo.quad(prev[j],ring[j],ring[m],prev[m],col);
    }
    prev=ring;
  }
  const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0xffedc3,shininess:28,side:T.DoubleSide});
  plot.root.add(geo.mesh('敏园 · 金属飘带',mat));
  k.box(.038,.202,.409,1.499,.402,1.322,'#797a75');
  k.box(.038,.524,.409,1.325,.264,1.175,'#887967');
  k.box(.038,.68,.409,1.411,.048,1.237,'#b9b4a3');
  k.rect(.038,.426,1.502,1.326,3.77);
}

export function upperCourt(k){
  // Local +Z looks out towards the open end beside the office building.
  k.local(-110.856,0,-127.291,half,()=>{
    const plot=planting(k,'敏园',194611),{r,lily,hedgeLine,topiary,groundCover,plum}=plot;
    const w=4.569,d=13.822;
    groundCover(w,d,.39,V(),.323,lawn);
    minRock(k,plot);
    twistedRibbon(k,plot);
    plot.shade(.038,.41,1.733,1.644,.714);
    plot.shade(.614,12.311,1.761,1.521,.631);
    k.rect(0,0,8.993,23.882,.528);
    k.rect(0,0,7.912,26.281,.48);
    k.rect(0,0,5.213,27.464,.428);
    hedgeLine([[-3.958,10.522],[-4.034,6.644],[-3.972,-5.752],[-3.81,-10.58],[-3.17,-12.369]],.62,bush,.663);
    hedgeLine([[3.696,11.352],[4.036,8.849],[3.995,-9.789],[3.62,-11.57],[2.616,-12.87]],.638,bush,.671);
    hedgeLine([[-3.125,-12.377],[-1.927,-13.028],[1.174,-13.074],[2.638,-12.871]],.524,privet,.673);
    hedgeLine([[2.33,7.92],[1.676,4.737],[1.71,2.286],[2.222,-.449],[1.273,-4.632]],.579,privet,.581);
    hedgeLine([[-2.169,4.276],[-2.635,1.071],[-2.367,-1.627],[-1.977,-4.342],[-1.886,-8.834]],.553,myrtle,.602);
    for(const [x,z,h,theme] of [[.746,-10.917,7.432,1],[-.561,-6.978,8.61,2],[.636,3.874,7.717,1]])plot.tree(x,z,h,theme);
    for(const [x,z,h,w,m,l] of [
      [-1.745,-10.146,5.781,1.733,bush,.722],[1.113,-4.293,7.63,2.027,cherry,.318],
      [-.716,-3.411,6.759,2.019,bush,1.36],[2.071,7.241,5.311,1.922,bush,.299]
    ]){
      plum(x,z,h,w,m,false,l);k.circle(x,z,.17,h*.536);
    }
    for(const [x,z,w,h,c] of [
      [-2.045,8.311,1.313,1.206,myrtle],[-1.218,4.662,.811,.74,bush],
      [2.163,10.112,.867,.638,privet],[2.074,.677,.879,.929,bush],
      [-2.041,-1.271,.736,.738,bush],[2.071,-6.146,.978,.877,myrtle],
      [.518,-12.543,.654,.594,bush],[2.107,-8.795,.81,.944,bush],
      [-2.364,-5.857,.717,.579,privet],[.863,6.564,.541,.537,bush]
    ]){
      topiary(x,z,h,w,h*.749,c);k.circle(x,z,w*.763,h*1.373);
    }
    for(let j=0;j<79;j++){
      const a=j*2.4;
      const x=.136+cos(a)*(1.142+r()*.392),z=.465+sin(a)*(1.373+r()*.479);
      lily(x,z,.354+r()*.247,3,j%7===0,green);
    }
    for(let j=0;j<87;j++){
      const x=(r()-.5)*5.226,z=10.43+r()*2.275;
      lily(x,z,.169+r()*.256,3,j%9===0,lawn);
    }
    plot.finish();
  });
}
