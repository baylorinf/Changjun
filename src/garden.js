import * as T from 'three';
import {randomStream,canvas} from './kit.js';
import {bridgeX,bridgeZ,halfSpan,halfWidth,archHeight,stoneAxis,stepsStart,stepsEnd} from './gardenHeight.js';

const {PI,sin,cos,sqrt,abs,min,max,hypot} = Math;
const TAU=2*PI, Q=PI/2;
const Z=-162, WATER=.018, POND=-103.46, LONG=20.27;
const GATE=-70, SCROLL=-82.045, PAVILION=-101.707, PAV_Z=-167.507;
const sides=[-1,1];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(a,b,c)=>min(c,max(a,b));

// Cross sections traced in the direction from the old wall to the arch.
// The west reach is wider. A peninsula carries the pavilion, and a short
// boarded landing clips the north-east corner of the smaller east reach.
const sections=[
  [-123.73,-162.04,-162.04],[-123.31,-163.65,-160.29],[-122.55,-164.4,-159.61],
  [-120.88,-165.43,-158.45],[-118.76,-166.63,-157.36],[-116.8,-166.33,-157.75],
  [-114.15,-166.31,-157.46],[-110.86,-166.58,-156.94],[-108.44,-166.34,-157.21],
  [-106.4,-165.89,-157.16],[-104.65,-165.58,-157.37],[-102.76,-165.45,-157.18],
  [-100.94,-165.74,-157.56],[-99.36,-166.29,-157.48],[-98,-166.4,-157.53],
  [-96.64,-166.34,-157.55],[-94.94,-166.1,-157.87],[-93.44,-166.31,-158.46],
  [-91.1,-165.94,-158.86],[-88.45,-166.49,-158.34],[-86.63,-165.98,-158.52],
  [-85.26,-165.77,-159.11],[-84.04,-165.1,-159.87],[-83.42,-163.78,-161.27],
  [-83.19,-162.67,-162.67]
];
function bankAt(x,side) {
  const col=side>0?2:1;
  let i=0;
  while(i+2<sections.length && x>sections[i+1][0])i++;
  const a=sections[i],b=sections[i+1],p=sections[max(i-1,0)],q=sections[min(i+2,sections.length-1)];
  const span=b[0]-a[0],t=clamp(0,(x-a[0])/span,1);
  const m=span*(b[col]-p[col])/(b[0]-p[0]),n=span*(q[col]-a[col])/(q[0]-a[0]);
  return mix(a[col],b[col],t*t*(3-2*t))+t*(1-t)*(m*(1-t)-n*t);
}
function bank(t,spread=0,y=WATER) {
  const x=POND+LONG*cos(t);
  const sign=sin(t)<0?-1:1, dz=bankAt(x+.077,sign)-bankAt(x-.077,sign);
  const r=spread*sign/hypot(.154,dz);
  return [x-r*dz,y,bankAt(x,sign)+r*.154];
}

// A tiny triangle builder for curved tile roofs, timber and the stonework.
function faces() {
  const points=[], colors=[], cache=new Map();
  function tri(a,b,c,tint) {
    points.push(...a,...b,...c);
    if(!cache.has(tint))cache.set(tint,new T.Color(tint).toArray());
    const color=cache.get(tint);
    colors.push(...color,...color,...color);
  }
  function quad(a,b,c,d,tint) {tri(a,b,c,tint); tri(a,c,d,tint)}
  function geometry() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  function build(k,name,shadow=true) {
    const o=new T.Mesh(geometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    o.name=name;
    o.castShadow=shadow;
    o.receiveShadow=true;
    return k.add(o);
  }
  return {tri,quad,geometry,build};
}

// One generated mineral texture is used across granite, the limestone
// outcrop, and the worn paving. Stones have split edges instead of a row of
// identical round pebbles. World units keep the grain size constant.
function surfaceTexture(style) {
  const random=randomStream(style==='stone'?1249:849),dim=512;
  const sheet=canvas(dim,dim,(c,w,h)=>{
    c.fillStyle=style==='stone'?'#e6e5e3':'#efe4dc';
    c.fillRect(0,0,w,h);
    const img=c.getImageData(0,0,w,h),p=img.data;
    const span=style==='stone'?31:10;
    for(let k=0;k<p.length;k+=4) {
      const v=(random()+random()+random()-1.5)*span;
      for(let i=0;i<3;i++)p[k+i]+=v;
    }
    c.putImageData(img,0,0);
    for(let i=0;i<(style==='stone'?690:2300);i++) {
      const u=random()*w,v=random()*h;
      const shade=random()<.58?'59,54,49':'255,255,255';
      if(style==='stone') {
        const r=.5+random()**5*16,grad=c.createRadialGradient(u,v,0,u,v,r);
        grad.addColorStop(0,'rgba('+shade+','+(.031+random()*.109)+')');
        grad.addColorStop(1,'rgba('+shade+',0)');
        c.fillStyle=grad;c.fillRect(u-r,v-r,2*r,2*r);
      } else {
        const l=12+random()**2*174;
        c.beginPath();c.moveTo(u,v);
        c.quadraticCurveTo(u-l*.45,v+sin(v*.203)*3,u-l,v+random()*2-.99);
        c.strokeStyle='rgba('+shade+','+(.06+random()*.22)+')';
        c.lineWidth=.4+random()*1.34;c.stroke();
      }
    }
  });
  const t=new T.CanvasTexture(sheet);
  t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;
  return t;
}

function textured(k,name,layer,style='stone') {
  const g=layer.geometry(),p=g.attributes.position,n=g.attributes.normal,uv=[];
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=abs(n.getX(i)),b=abs(n.getY(i)),c=abs(n.getZ(i));
    if(style==='wood') {
      const cross=abs(x-bridgeX)<halfWidth+.2 && z>-167 && z<-156;
      uv.push((cross||c>a?x:z)*.395,(b>.6?(cross||c>a?z:x):y)*.839);
    } else uv.push((a>c&&a>b?z:x)*.691,(b>a&&b>c?z:y)*.691);
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.MeshLambertMaterial({map:surfaceTexture(style),vertexColors:true,side:T.DoubleSide});
  const o=k.add(new T.Mesh(g,m));
  o.name=name;o.castShadow=true;o.receiveShadow=true;
  return o;
}

// The reconstructed school gate has a single arched lintel. Its inscription
// reads right-to-left. Draw it on both faces following the tangent of the arch.
function oldGate(k,stone) {
  const unitScale=.815, pale='#f9f7ed', gray='#eeeae0', trim='#d8d9d1', seam='#b2b6b6';
  const rise=x=>1.055*(1-(x/2.93)**2);
  const letters=(ctx,w,h)=>{
    const unit=w/5.86;
    ctx.scale(unit,h/2.12);
    ctx.font='bold '+Math.round(.558*unit)+'px "STKaiti","KaiTi","Microsoft YaHei"';
    ctx.textBaseline='middle'; ctx.textAlign='center';
    for(const [i,ch] of Array.from('長沙府中學堂').entries()){
      const x=(2.5-i)*.799;
      ctx.save();
      ctx.translate(2.93+x,1.58-rise(x));
      ctx.rotate(Math.atan(2.06*x/2.93**2));
      ctx.scale(1/unit,1/unit);
      ctx.fillStyle='#6d6e6c'; ctx.fillText(ch,.019*unit,.022*unit);
      ctx.fillStyle='#edf0df'; ctx.fillText(ch,-.008*unit,-.009*unit);
      ctx.fillStyle='#dddcd3'; ctx.fillText(ch,0,0);
      ctx.restore();
    }
  };
  function block(u,v,w,h,width,topWidth,depth,tint) {
    const pt=(x,y,z)=>[GATE+z*unitScale,y*unitScale,Z-(u+x)*unitScale];
    const bottom=[],top=[];
    for(const [dx,dz] of [[-1,-1],[-1,1],[1,1],[1,-1]]) {
      bottom.push(pt(dx*w*.5,v,dz*h*.5));
      top.push(pt(dx*width*.5,v+depth,dz*topWidth*.5));
    }
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      stone.quad(bottom[i],bottom[j],top[j],top[i],tint);
    }
    stone.quad(...top,tint);
    stone.quad(...bottom,tint);
  }
  k.rect(GATE,Z,.4,5.86*unitScale,2.1*unitScale,3.56*unitScale);
  for(const side of sides) {
    const x=3.26*side;
    k.rect(GATE,Z-x*unitScale,.885*unitScale,.847*unitScale,6.3*unitScale);
    block(x,0,.757,.757,.757,.757,4.89,seam);
    for(let j=0;j<5;j++)block(x,j,.769,.77,.769,.77,.987,j%2?gray:pale);
    for(const [v,a,b,h,c] of [[0,.851,.851,.846,gray],[.846,.882,.882,.05,trim],
            [.896,.882,.778,.08,pale],[3.963,.876,.876,.163,gray],[4.434,.89,.89,.158,gray],
            [4.592,.878,1.042,.208,trim],[4.8,1.158,1.158,.166,pale],[4.965,.941,.376,.344,gray],
            [5.309,.376,.376,.26,trim],[5.569,.641,.317,.727,gray]])
      block(x,v,a,a,b,b,h,c);
    k.sign(GATE+side*.241*unitScale,4.626*unitScale,Z,5.86*unitScale,2.12*unitScale,letters,
      {res:1024,bg:null,ry:side>0?Q:-Q});
  }
  const arch=(x,b,d)=>[GATE+d*unitScale,(3.565+rise(x)+b)*unitScale,Z-x*unitScale];
  // Slightly recessed joints between the radial limestone sections.
  for(const s of sides)for(const q of [-2.415,-1.593,-.799,0,.799,1.593,2.415]){
    const border=(x,h)=>arch(x*(1+h*.063),h,s*.228);
    stone.quad(border(q-.006,.006),border(q+.006,.006),border(q+.006,.987),border(q-.006,.987),'#b1b2ad');
  }
  for(let i=0;i<32;i++) {
    const a=(i-16)*.182,b=a+.182;
    for(const s of sides) {
      const d=s*.225;
      stone.quad(arch(a,0,d),arch(b,0,d),arch(b,.958,d),arch(a,.958,d),gray);
      stone.quad(arch(a,.958,d),arch(b,.958,d),arch(b,.992,d),arch(a,.992,d),pale);
    }
    for(const y of [0,.992])stone.quad(arch(a,y,-.226),arch(a,y,.226),arch(b,y,.226),arch(b,y,-.226),trim);
  }
}

const teak='#823f2a', iron='#4c3026', beamRed='#9f512f', cedar='#bd8052';
const plankTints=['#cc7a5c','#c16b55','#b8604a','#ce7966','#bc735a','#bc6e53'];

function pavilion(k,tiles,boards) {
  const {local,box,cyl,ball,beam,circle,rect,sign}=k;
  const slate='#373f4d',step=PI/3,r=1.238,span=r*.5,ap=r*cos(step/2);
  local(PAVILION,0,PAV_Z,PI,()=>{
    // Planks are cropped exactly to the hexagon. It has an unbroken
    // end trim and a narrower hexagonal slatted tea table.
    const deck=(r,height,stepCount,tones)=>{
      const flat=r*cos(step*.5);
      const point=(u,v)=>[PAVILION+u*(r-abs(v)/sqrt(3)),height,PAV_Z+v];
      for(let j=0;j<stepCount;j++){
        const v=mix(-flat,flat,j/stepCount)+.0021;
        const w=mix(-flat,flat,(j+1)/stepCount)-.0021;
        boards.quad(point(-1,v),point(-1,w),point(1,w),point(1,v),tones[j%tones.length]);
        for(const side of sides) {
          const a=point(side,v),b=point(side,w);
          boards.quad(a,b,[b[0],height-.047,b[2]],[a[0],height-.047,a[2]],'#995e38');
        }
      }
      for(let i=0;i<6;i++){
        const p=(j,d)=>[PAVILION+cos(j*step)*(r-d),height+.003,PAV_Z+sin(j*step)*(r-d)];
        boards.quad(p(i,0),p(i,.035),p(i+1,.035),p(i+1,0),'#99572d');
      }
    };
    cyl(0,.014,0,1.579,1.581,.049,iron,6,step/2);
    deck(1.588,.054,22,['#c88a56','#cc9057','#d3975a','#c68851']);
    deck(.411,.856,8,['#ad6f42','#b47942','#b47540']);

    for(let i=0;i<6;i++) {
      const a=i*step+step/2,b=i*step;
      const x=sin(a)*r,z=cos(a)*r;
      circle(x,z,.115,2.491);
      cyl(x,.13,z,.145,.158,.154,'#b3b3ae',12);
      cyl(x,.073,z,.171,.173,.036,'#aba89f',12);
      cyl(x,1.299,z,.098,.117,2.229,teak,12);
      cyl(x,2.294,z,.153,.112,.168,iron,10);
      local(0,0,0,b,()=>{
        box(0,2.327,ap,2*span+.093,.143,.126,iron);
        box(0,2.405,ap,2*span+.164,.055,.198,teak);
        box(0,2.448,ap,2*span+.22,.058,.302,iron);
        for(const s of sides) {
          beam(s*span,2.076,ap,s*(span-.327),2.297,ap,.05,teak);
          beam(s*span,2.159,ap,s*(span-.261),2.307,ap,.027,iron);
          box(s*span,2.419,ap+.107,.26,.09,.32,beamRed);
        }
        for(let j=-4;j<=4;j++)box(j*.146,2.453,ap+.11,.083,.062,.241,teak);
        if(i===0||i===2)return;
        // Low, inward-facing benches follow four faces of the hexagon.
        const radius=ap-.103;
        box(0,.46,radius,2*span-.069,.071,.37,teak);
        for(let j=-1;j<=1;j++)box(0,.509,radius+.116*j,2*span-.089,.032,.109,cedar);
        box(0,.995,ap+.106,2*span,.072,.119,beamRed);
        for(let n=-3;n<=3;n++) {
          box(n*.155,.767,ap+.041,.046,.473,.049,teak,0,.291);
        }
        for(const s of sides)box(s*.472,.244,radius,.08,.398,.099,teak);
        for(let n=-2;n<=2;n++)circle(n*.196,radius,.174,.985);
      });
      beam(x,2.408,z,0,2.909,0,.063,iron);
    }
    rect(0,0,3.45,3.25,1.46,2.328);
    cyl(0,3.053,0,.112,.225,.196,slate,12);
    for(const y of [3.091,3.158])cyl(0,y,0,.147,.152,.038,'#596172',12);
    cyl(0,3.22,0,.04,.099,.13,slate,10);
    ball(0,3.309,0,.086,.086,.086,'#343f49',1);
    cyl(0,.813,0,.41,.41,.052,teak,6,step/2);

    for(let i=0;i<6;i++) {
      const a=step*(i+.5);
      cyl(sin(a)*.319,.421,cos(a)*.319,.038,.032,.749,teak,7);
    }
    circle(0,0,.383,.86);
    const plaque='#343332',ink='#abb7a9';
    box(0,2.184,ap+.053,1.131,.299,.063,plaque);
    sign(0,2.176,ap+.088,1.051,.204,'揽玉亭',
      {font:'STXingkai',fg:ink,bg:null,tracking:.437,weight:500,pad:.018,res:384});
    // The left panel is badly weathered. Keep the visible characters and
    // imitate the damaged paint instead of completing it with guessed text.
    for(const side of sides) {
      const x=side*span;
      box(x,1.23,ap+.109,.209,1.63,.042,plaque);
      sign(x,1.24,ap+.133,.188,1.531,(c,w,h)=>{
        c.textAlign='center';c.textBaseline='middle';
        c.font='500 '+w*.91+'px "STXingkai","STKaiti","KaiTi"';
        c.fillStyle=ink;
        Array.from(side>0?'临水观天地':'凭栏   ').forEach((ch,i)=>c.fillText(ch,w*.5,(i+.5)*h/5));
        const rand=randomStream(side+467);
        if(side<0)for(let i=0;i<310;i++) {
          const y=(rand()*.62+.38)*h,x=(rand()*.64+.18)*w;
          c.fillStyle=rand()<.53?'rgba(218,220,198,.27)':'rgba(79,70,62,.73)';
          c.fillRect(x,y,rand()*w*.152,rand()*w*.08);
        }
      },{bg:null,res:512});
    }
  });

  // Six tile fans, each with a sweep up to the corner and a round tile end.
  const roof=(side,u,t,dy=0)=>{
    const a=(side+.5)*step,b=a+step,rad=.097+t*1.493;
    const lift=.111*t**4*abs(2*u-1)**3;
    return [PAVILION+rad*mix(sin(a),sin(b),u),2.514+.575*(1-t)**1.49+lift+dy,
            PAV_Z+rad*mix(cos(a),cos(b),u)];
  };
  for(let side=0;side<6;side++)for(let j=0;j<6;j++){
    const a=j/6,b=(j+1)/6;
    beam(...roof(side,0,a,.056),...roof(side,0,b,.056),.066,slate,6);
    beam(...roof(side,0,a,.114),...roof(side,0,b,.114),.02,'#6c7382',5);
    for(let m=0;m<11;m++) {
      const u=m/11,v=(m+1)/11;
      tiles.quad(roof(side,u,a),roof(side,u,b),roof(side,v,b),roof(side,v,a),
        ['#51596a','#4b5564','#4e596e'][m%3]);
      if(j!==0) {
        const seam=(u+v)/2;
        tiles.quad(roof(side,seam-.021,a),roof(side,seam-.021,b),roof(side,seam,b,.042),roof(side,seam,a,.042),'#728096');
        tiles.quad(roof(side,seam,a,.042),roof(side,seam,b,.042),roof(side,seam+.021,b),roof(side,seam+.021,a),'#353b4e');
      }
      if(j===5) {
        tiles.quad(roof(side,u,1),roof(side,v,1),roof(side,v,1,-.083),roof(side,u,1,-.083),slate);
        // Round tile ends with a small raised petal rosette. The centre
        // stands proud of the dark annular lip.
        const phi=(side+1)*step,dx=sin(phi),dz=cos(phi);
        const [u1,y1,v1]=roof(side,(u+v)/2,1,-.027);
        const at=(u,y,d)=>[u1+dx*d+dz*u,y1+y,v1+dz*d-dx*u];
        beam(...at(0,0,-.074),...at(0,0,.047),.063,'#323947',12);
        beam(...at(0,0,.047),...at(0,0,.056),.053,'#68758a',12);
        beam(...at(0,0,.056),...at(0,0,.059),.046,'#3f4959',12);
        for(let l=0;l<6;l++){
          const a=l*PI/3;
          const tip=(r,q,depth)=>at(r*cos(q),r*sin(q),depth);
          tiles.quad(tip(.008,a,.061),tip(.024,a-.477,.064),tip(.042,a,.064),tip(.024,a+.477,.064),'#8794a3');
        }
      }
    }
    if(j===5) {
      const tip=roof(side,0,1,.078),a=(side+.5)*step;
      const at=(dx,dy)=>[tip[0]+sin(a)*dx,tip[1]+dy,tip[2]+cos(a)*dx];
      beam(...tip,...at(.086,.07),.056,slate,6);
      beam(...at(.086,.07),...at(.135,.228),.052,slate,6);
    }
  }
}

// These are independent crossings. The short observatory on the east bank
// never continues to the pavilion. The west crossing consists of flat stones.
const northEnd=bridgeZ-halfSpan, southEnd=bridgeZ+halfSpan;
const boardwalks=[
  [bridgeX-halfWidth,bridgeX+halfWidth,northEnd,southEnd],
  [-91.05,-87.04,-167.3,-161.24],
  [-87.04,-82.81,-165.81,-163.52]
];
const onDeck=(x,z,pad=.31)=>boardwalks.some(([a,b,c,d])=>
  x>=a-pad&&x<=b+pad&&z>=c-pad&&z<=d+pad);
const stepsLow=-117.17,stepsHigh=-112.21;
const ledge=(x,z)=>onDeck(x,z,.18)||abs(x-stoneAxis(z))<.89;
const tint=(palette,random)=>palette[Math.floor(random()*palette.length)];

// Small worn spots are concentrated along the line where feet meet the deck.
// Use a local coordinate for grain so that the handrail follows the camber.
function decking(k,boards) {
  const g=boards.geometry(),a=g.attributes,p=a.position,n=a.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i+=3) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    let vertical=abs(n.getY(i))<.45,spanX=0,spanY=0,spanZ=0;
    for(let j=i+1;j<i+3;j++){
      spanX=max(spanX,abs(p.getX(j)-x));spanY=max(spanY,abs(p.getY(j)-y));spanZ=max(spanZ,abs(p.getZ(j)-z));
    }
    const centreZ=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
    const shift=!vertical&&abs(x-bridgeX)<1.413
      ? .412*sin(Math.floor(69*(centreZ-northEnd)/(southEnd-northEnd))*2.497) : 0;
    for(let j=i;j<i+3;j++) {
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const upright=vertical&&spanY>max(spanX,spanZ);
      uv[2*j]=(upright?y:spanX>spanZ?x:z)*.447+shift;
      uv[2*j+1]=(upright?(abs(n.getX(i))>abs(n.getZ(i))?z:x):vertical?y:spanX>spanZ?z:x)*.892+shift*.431;
    }
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  const map=surfaceTexture('wood');
  const material=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.00057,vertexColors:true,
    side:T.DoubleSide,shininess:22,specular:0x262223});
  material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 pathPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npathPoint=position;');
    s.fragmentShader='varying vec3 pathPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
      'vec2 coords=pathPoint.xz+vec2(98.,161.75);',
      'float centre=1.-smoothstep(.48,1.222,abs(coords.x));',
      'float walk=1.-smoothstep(3.91,5.28,abs(coords.y));',
      'float blend=1.-smoothstep(.0,.81,abs(pathPoint.y-.511));',
      'float fill=smoothstep(.53,.884,texture2D(map, vMapUv).g);',
      'float fleck=smoothstep(.68,.91,texture2D(map,vMapUv*2.672+vec2(.9,.61)).r);',
      'float traffic=walk*centre*blend;',
      'float band=.391+.242*sin(4.73*coords.y-.32*coords.x)+.144*sin(coords.y*9.94+coords.x*6.24);',
      'float wear=clamp(traffic*(band+.301+sin(coords.y)*.344)*.63*fill*fleck,0.,.78);',
      'float stains=.47+.229*cos(coords.y*7.3+sin(coords.x*5.31))+.261*cos(coords.x*6.07-coords.y*2.96);',
      'vec3 tone=mix(vec3(1.17,1.10,1.03),vec3(1.57,1.36,1.33),stains*traffic);',
      'float value=max(.006,outgoingLight.r);',
      'outgoingLight=mix(outgoingLight*tone,vec3(.982,.825,.703)*min(1.1,value*3.86),wear);',
      '#include <opaque_fragment>'
    ].join('\n'));
  };
  const m=k.add(new T.Mesh(g,material));m.name='澄池 · 木桥和临水平台';
  m.castShadow=true;m.receiveShadow=true;
}

function crossings(k,boards,random) {
  const {box,rect}=k;
  function slat(x,y,z,u,v,w,width,height,color) {
    const length=hypot(x-u,z-w);
    if(length<.003)return;
    const dx=(u-x)/length,dz=(w-z)/length;
    const top=(t,r,h)=>[mix(x,u,t)+dz*r,mix(y,v,t)+h,mix(z,w,t)-dx*r];
    const d=width/2,e=height/2;
    const f=(t,s,h)=>top(t,s*d,h*e);
    const l=new T.Color(color);
    for(const side of sides){
      boards.quad(f(0,side,-1),f(1,side,-1),f(1,side,1),f(0,side,1),color);
      boards.quad(f(0,-1,side),f(1,-1,side),f(1,1,side),f(0,1,side),l.clone().multiplyScalar(side>0?1.26:.769).getHex());
    }
    for(const t of [0,1])boards.quad(f(t,-1,-1),f(t,1,-1),f(t,1,1),f(t,-1,1),color);
  }
  const caps=new Set();
  function railing(a,b,c,d,humps=false,n=2) {
    const y=z=>(humps?archHeight(z):0)+.047;
    const span=hypot(c-a,d-b)/n;
    for(let i=0;i<=n;i++) {
      const x=mix(a,c,i/n),z=mix(b,d,i/n),base=y(z),id=x.toFixed(2)+'/'+z.toFixed(2);
      if(!caps.has(id)) {
        caps.add(id);
        const edge=(s,t,h,r)=>[x+s*r,base+h,z+t*r];
        const layers=[[0,.080],[.109,.080],[.119,.076],[.662,.076],[.671,.078],[.862,.078],[.875,.069]];
        const paints=['#71311d','#65351e','#aa5837','#824232','#a05334','#bd6c50'];
        for(let j=1;j<layers.length;j++)for(const s of sides) {
          const low=layers[j-1],hi=layers[j],p=paints[j-1];
          boards.quad(edge(s,-1,...low),edge(s,1,...low),edge(s,1,...hi),edge(s,-1,...hi),p);
          boards.quad(edge(-1,s,...low),edge(1,s,...low),edge(1,s,...hi),edge(-1,s,...hi),p);
        }
        boards.quad(edge(-1,-1,.875,.069),edge(1,-1,.875,.069),edge(1,1,.875,.069),edge(-1,1,.875,.069),'#c97855');
        if(humps)for(const h of [.113,.611]){
          k.cyl(x,base+h,z,.013,.013,.165,'#71402f',8,0,0,Q);
          k.cyl(x,base+h,z,.0073,.0073,.168,'#b69670',6,0,0,Q);
        }
      }
      if(i===n)break;
      const u=x+(c-a)/n,v=z+(d-b)/n,hh=y(v);
      const px=(x+u)*.5,pz=(z+v)*.5,mid=y(pz);
      rect(px,pz,abs(u-x)+.143,abs(v-z)+.143,max(base,hh)+.871);
      for(const [p,w,h,col] of [[.051,.112,.092,'#8c4630'],[.633,.099,.089,'#b25c40'],[.683,.104,.013,'#ca7655']]) {
        slat(x,base+p,z,px,mid+p,pz,w,h,col);
        slat(px,mid+p,pz,u,hh+p,v,w,h,col);
      }
      if(span>1) {
        slat(x,base+.077,z,px,mid+.629,pz,.074,.073,'#b16142');
        slat(u,hh+.077,v,px,mid+.629,pz,.074,.073,'#aa5839');
        box(px,mid+.343,pz,.079,.551,.082,'#91462c');
      }
    }
  }
  for(const s of sides) {
    const x=bridgeX+s*(halfWidth-.081);
    railing(x,northEnd,x,southEnd,true,4);
    // Three pairs of pale piers distinguish the arch from the flat landing.
    for(const m of [-1,0,1]) {
      const z=bridgeZ+m*halfSpan*.45,h=archHeight(z);
      box(x-s*.248,h*.5,z,.311,h,.298,'#938e81');
      box(x-s*.248,h-.13,z,.39,.118,.398,'#a29f91');
      box(x-s*.248,.082,z,.322,.113,.306,'#706f61');
    }
    for(let j=0;j<18;j++) {
      const z=mix(northEnd,southEnd,j/18),v=mix(northEnd,southEnd,(j+1)/18);
      slat(x,archHeight(z)-.05,z,x,archHeight(v)-.05,v,.161,.099,'#8d4632');
      slat(x,archHeight(z)-.128,z,x,archHeight(v)-.128,v,.148,.065,'#b9b5ad');
    }
  }
  const partCount=69;
  for(let j=0;j<partCount;j++) {
    const a=mix(northEnd,southEnd,j/partCount),b=mix(northEnd,southEnd,(j+1)/partCount);
    const p=(s,z,h=0)=>[bridgeX+s*halfWidth,archHeight(z)+.049+h,z];
    const color=tint(plankTints,random);
    // Offset half-joints and a few scuffed boards on the traffic line.
    const t=j%7===3?.33:j%4===1?-.228:0;
    for(const [l,r] of (j%2&&!t? [[-1,1]]:[[-1,t-.0021],[t+.0021,1]]))
      boards.quad(p(l,a+.003),p(l,b-.003),p(r,b-.003),p(r,a+.003),
        random()<.13?'#d38e70':color);
    boards.quad(p(-1,a,-.015),p(-1,b,-.015),p(1,b,-.015),p(1,a,-.015),iron);
    for(const s of sides)
      boards.quad(p(s,a),p(s,a,-.059),p(s,b,-.059),p(s,b),'#9c5135');
    for(const s of sides) {
      const x=s*(.78+random()*.056);
      boards.quad(p(x-.005,a+.061,.002),p(x-.005,a+.079,.002),p(x+.005,a+.079,.002),p(x+.005,a+.061,.002),'#513d31');
      boards.quad(p(x-.002,a+.065,.0023),p(x-.002,a+.071,.0023),p(x+.002,a+.071,.0023),p(x+.002,a+.065,.0023),'#c8b583');
    }
    boards.quad(p(-1,a+.003,.001),p(-1,a+.006,.001),p(1,a+.006,.001),p(1,a+.003,.001),'#dea981');
    const worn=j%7===5||j%11===2;
    if(worn)for(let m=0;m<11;m++){
      const l=random()*.881-.563,r=l+.063+random()*.214,v=a+.015+.113*random();
      boards.quad(p(l,v,.001),p(l,v+.006,.001),p(r,v+.006,.001),p(r,v,.001),'#d4aa82');
    }
    if(j%9===2) {
      const u=random()*1.58-.751;
      boards.tri(p(u-.009,a+.022,.003),p(u-.015,a+.088,.004),p(u+.011,a+.069,.005),'#b0af60');
      boards.tri(p(u-.009,a+.022,.003),p(u+.011,a+.069,.005),p(u+.016,a+.118,.006),'#dfb75a');
    }
  }
  for(const [a,b,n,s] of boardwalks.slice(1)) {
    const span=b-a,d=s-n;
    box((a+b)/2,.022,(n+s)/2,span,.037,d,iron);
    const count=Math.ceil(span/.148);
    for(let j=0;j<count;j++) {
      const x=mix(a,b,j/count)+.002,u=mix(a,b,(j+1)/count)-.002;
      boards.quad([x,.048,n],[x,.048,s],[u,.048,s],[u,.048,n],tint(plankTints,random));
    }
  }
  railing(-90.97,-167.25,-90.97,-161.317,false,3);
  railing(-90.97,-161.317,-87.12,-161.317,false,2);
  railing(-87.12,-161.317,-87.12,-163.59,false,1);
  railing(-87.12,-163.59,-82.91,-163.59);
  railing(-87.12,-165.74,-83.21,-165.74);
  railing(-87.12,-167.25,-87.12,-165.74,false,1);
  for(const [x,z,w,d] of [[-90.687,-164.24,.447,5.43],[-89.019,-161.583,2.787,.407]]) {
    for(let i=-1;i<=1;i++)box(x+(w<d?.132*i:0),.451,z+(w>d?.132*i:0),w<d?.124:w,.079,w>d?.124:d,
      ['#a35c43','#9b563b','#aa6248'][i+1]);
    for(const i of [-1,0,1])box(x+w*.376*i,.241,z+d*.376*i,.156,.406,.139,teak);
    rect(x,z,w,d,.505);
  }
}

function waterCollisions(k) {
  const cuts=[POND-LONG,POND+LONG,stepsLow,stepsHigh,...boardwalks.flatMap(d=>d.slice(0,2))];
  cuts.sort((a,b)=>a-b);
  const fill=(a,b,n,s)=>{
    if(s<=n||b<=a)return;
    k.rect((a+b)/2,(n+s)/2,b-a+.003,s-n,.28);
    k.obstacles.at(-1).water=true;
  };
  for(let j=0;j<cuts.length-1;j++) {
    const a=cuts[j],b=min(cuts[j+1],POND+LONG);
    if(a>=b||a===stepsLow)continue;
    const deck=boardwalks.find(([l,r])=>(a+b)/2>=l&&(a+b)/2<=r);
    const n=Math.ceil((b-a)/.384);
    for(let i=0;i<n;i++) {
      const x=mix(a,b,i/n),u=mix(a,b,(i+1)/n);
      const top=min(bankAt(x,-1),bankAt(u,-1))-.066;
      const bottom=max(bankAt(x,1),bankAt(u,1))+.066;
      if(deck) {
        fill(x,u,top,min(bottom,deck[2]));
        fill(x,u,max(top,deck[3]),bottom);
      } else fill(x,u,top,bottom);
    }
  }
  // Allow small feet to stay on the curving centreline rather than making
  // each slight seam in the run of stepping stones a new obstacle.
  const n=40;
  for(let i=0;i<n;i++) {
    const z=mix(stepsStart,stepsEnd,i/n),v=mix(stepsStart,stepsEnd,(i+1)/n);
    const x=stoneAxis((z+v)*.5);
    fill(stepsLow,x-.594,z,v);
    fill(x+.594,stepsHigh,z,v);
  }
}

// Weathered crusts over narrower seams. A stepping stone keeps a level
// walking line but the rest of its outline is individually chipped.
function rock(layer,random,x,z,rx,rz,h,kind='shore',y=.001) {
  const step=kind==='step',peak=kind==='peak',fine=rx>.395;
  const n=step?32:peak?14:fine?12:8, shape=step?.7+.28*random():.59+.37*random();
  const phase=random()*TAU,warpA=random()*TAU,warpB=random()*TAU;
  const tilt=step?.018:peak?.172:.12;
  const driftX=rx*(random()-.5)*tilt*2.6,driftZ=rz*(random()-.5)*tilt*3;
  const shear=step?(random()-.5)*.227:random()*.38-.19;
  const scale=step?.064:peak?.22:.146;
  const rim=Array.from({length:n},(_,i)=>{
    const theta=(i+(random()-.5)*.67)*TAU/n+phase;
    const r=1+scale*(sin(3*theta+warpA)*.67+.51*sin(5*theta+warpB)+.33*cos(8*theta+warpA)+random()-.61);
    const dx=cos(theta), dz=sin(theta);
    return [rx*r*(Math.sign(dx)*abs(dx)**shape+shear*dz),rz*r*Math.sign(dz)*abs(dz)**shape,
      (sin(theta*2+warpB)+.64*random()-.32)*tilt+.36*tilt*cos(theta+phase)];
  });
  const ledgeHeight=.333+random()*.311;
  const levels=step?
    [[0,.775,.37],[.32,.789,.42],[.52,.946,.62],[.678,1,.77],[.868,1,.73],[.982,.967,.92],[1,.857,.984],[1,.65,1],[1,.382,.987]]:
    peak?[[0,.962,.59],[.17,1,.62],[.31,.864,.81],[.36,.956,.73],[.51,.817,.75],[.69,.742,.908],[.72,.79,.667],[.867,.655,.851],[1,.41,.998]]:
    [[0,.868,.392],[.178,.912,.537],[ledgeHeight-.083,.813,.638],[ledgeHeight,1,.78],
      [.817,.993,.808],[.952,.716,.95],[1,.424,.996]];
  const c=step?['#cacac8','#c6c5c2','#ccc9bf','#c7c7c4']:
    peak?['#a3a4a0','#b1b0a7','#adaba3','#9b9d9e','#b6b8b3']:['#b2aea2','#c5c2b4','#c0bcb2','#b1afac','#bdbcad','#a8aaa4'];
  const stone=tint(c,random),base=new T.Color(stone),temp=new T.Color();
  const shade=(v)=>temp.copy(base).multiplyScalar(v).getHex();
  let last;
  for(let j=0;j<levels.length;j++) {
    const [t,r,m]=levels[j];
    const ring=rim.map(([dx,dz,d])=>{
      const k=r*(1+scale*(random()-.5)*(step?.54:.944));
      const ydev=step&&j>=5 ? (random()-.5)*(j>6?.009:.018) : h*tilt*.57*(random()-.5);
      return [x+dx*k+driftX*t,y+h*t*(1+d*r)+ydev,z+dz*k+driftZ*t];
    });
    if(last)for(let i=0;i<n;i++) {
      const l=(i+1)%n;
      const dark=step?(j>6?.024:.166):.222;
      const value=m*(1+(random()-.5)*dark);
      layer.quad(last[i],last[l],ring[l],ring[i],shade(value));
    }
    last=ring;
  }
  const centre=[x+driftX,y+h,z+driftZ];
  for(let i=0;i<n;i++)layer.tri(last[i],last[(i+1)%n],centre,shade(step?1:1+random()*.04));
}

// Mottled granite and exposed bedding planes. The UVs remain world-scale
// on both horizontal walking surfaces and the steep garden outcrop.
function splitStone(k,layer){
  const g=layer.geometry(),p=g.attributes.position,n=g.attributes.normal;
  const uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i+=3){
    const a=abs(n.getX(i)),b=abs(n.getY(i)),c=abs(n.getZ(i));
    const floor=b>max(a,c),side=a>c;
    for(let j=i;j<i+3;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      uv[j*2]=(floor||!side?x:z)*.641+(floor?z*.104:y*.208);
      uv[j*2+1]=(floor?z:y)*.681+(floor?x*-.129:(x+z)*.208);
    }
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  const rng=randomStream(6209),dim=768;
  const image=canvas(dim,dim,(c,w,h)=>{
    const pixels=c.getImageData(0,0,w,h),A=pixels.data;
    const strata=new Float32Array(w*h);
    for(let octave=0;octave<8;octave++){
      const m=3<<octave,amplitude=[34,32,31,29,36,59,86,86][octave];
      const seeds=Float32Array.from({length:m*m},()=>rng()-.5);
      for(let j=0;j<h;j++) {
        const z=j*m/h,iz=z|0,zk=iz*m,zl=((iz+1)%m)*m,fz=z-iz;
        for(let i=0;i<w;i++){
          const x=i*m/w,ix=x|0,u=(ix+1)%m,fx=x-ix;
          strata[j*w+i]+=amplitude*mix(mix(seeds[zk+ix],seeds[zk+u],fx),mix(seeds[zl+ix],seeds[zl+u],fx),fz);
        }
      }
    }
    for(let i=0;i<w*h;i++){
      const darkness=185+strata[i]+(rng()-.5)*82;
      A[i*4]=darkness+3;A[i*4+1]=darkness+2;A[i*4+2]=darkness;A[i*4+3]=255;
    }
    c.putImageData(pixels,0,0);
    for(let i=0;i<52;i++){
      let x=rng()*w,y=rng()*h;
      const a=rng()*TAU,l=rng()**2*166+18;
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<13;j++){
        x+=cos(a+(rng()-.5)*1.74)*l/13;
        y+=sin(a+(rng()-.5)*1.74)*l/13;
        c.lineTo(x,y);
      }
      c.lineWidth=.66+rng()*2.64;
      c.strokeStyle='rgba(46,40,36,.338)';c.stroke();
      c.lineWidth=.472;c.strokeStyle='rgba(9,13,8,.559)';c.stroke();
    }
    for(let i=0;i<8507;i++){
      c.fillStyle=i%4?'rgba(255,252,241,.36)':'rgba(18,25,12,.54)';
      c.beginPath();c.ellipse(w*rng(),h*rng(),1+2.76*rng(),.55+1.069*rng(),TAU*rng(),0,TAU);c.fill();
    }
  });
  const map=new T.CanvasTexture(image);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,map,bumpMap:map,
    bumpScale:.00266,specular:0x171817,shininess:19});
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 mineral;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmineral=position;');
    s.fragmentShader='varying vec3 mineral;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
      'float t=smoothstep(.017,.093,mineral.y); outgoingLight*=mix(vec3(.417,.433,.294),vec3(1.44,1.44,1.45),t); \n#include <opaque_fragment>');
  };
  const mesh=k.add(new T.Mesh(g,mat));
  mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='澄池 · 汀步与假山';
}

function reeds(grass,random,x,z,w,h,n=18) {
  for(let i=0;i<n;i++) {
    const a=2.3999*i,b=cos(a),c=sin(a),height=h*(.55+.63*random());
    const reach=w*(.29+.94*random()),stem=reach*.33;
    const r=(.012+.021*random())*min(1.32,h*2.59),tint=['#78914a','#9ca64b','#89a442','#667f3b'][i%4];
    const p=(d,m,k)=>[x+b*d+c*k*r,.021+height*m,z+c*d-b*k*r];
    grass.quad(p(stem,0,1),p(stem,0,-1),p(reach*.643,.78,-.682),p(reach*.643,.78,.682),tint);
    grass.tri(p(reach*.643,.78,.682),p(reach*.643,.78,-.682),p(reach,.976-.28*random(),0),tint);
  }
}

function shore(k,stone,green,random) {
  const {circle}=k;
  for(let side of sides) {
    for(let j=0;j<120;j++) {
      const a=side*PI*j/120,b=side*PI*(j+1)/120;
      const depth=j=>1.68+.45*sin(j*.293)+.22*cos(j*.47);
      const [x,,z]=bank(a);
      if(ledge(x,z))continue;
      for(const [r1,r2,y,c] of [[.015,.379,.021,'#615f45'],[.379,.88,.019,'#5a673b'],[.88,1,.017,'#667343']]) {
        green.quad(bank(a,r1*depth(j),y),bank(b,r1*depth(j+1),y),bank(b,r2*depth(j+1),y),bank(a,r2*depth(j),y),c);
      }
    }
    // The garden paths sit back from the irregular limestone revetment.
    let x=POND-LONG+.091;
    while(x<POND+LONG) {
      const z=bankAt(x,side);
      const w=.307+.51*random();
      if(!ledge(x,z)&&!onDeck(x,z,.61)) {
        const h=.128+.221*random()+(random()<.115?.32:0),u=x,v=z+side*(.09+random()*.13);
        rock(stone,random,u,v,w,.33+.217*random(),h);
        if(h>.391)circle(u,v,min(.401,w*.606),h);
        if(random()>.41)rock(stone,random,u+.4*w,z-.173*side,.311,.21,.11+random()*.109);
        if(random()<.54)reeds(green,random,u,v+side*.33,.372,.339+random()*.35);
        if(random()<.19) {
          rock(stone,random,x+w*.44,z+.331*side,.361,.216,.31+random()*.359);
          reeds(green,random,x+.231,z+.341*side,.48,.754);
        }
      }
      x+=w*(1.05+random()*.55);
    }
  }
  const spacing=(stepsEnd-stepsStart)/11;
  for(let j=0;j<=11;j++) {
    const z=stepsStart+spacing*j,x=stoneAxis(z)+.071*sin(j*1.82);
    const y=j===0||j===11?.071:.134+.024*cos(j*1.612);
    rock(stone,random,x,z,.635+.103*random(),.356+.061*random(),y,'step');
  }
  // Tuck irregular rubble beneath the larger, flat stones.
  for(let j=0;j<154;j++){
    const x=mix(POND-LONG+.375,POND+LONG-.113,random());
    const side=j%2?1:-1,z=bankAt(x,side)+side*(random()*.594-.254);
    if(ledge(x,z)||onDeck(x,z,.631))continue;
    const w=.135+.232*random(),h=.105+.191*random();
    rock(stone,random,x,z,w,w*(.531+.311*random()),h);
  }
  for(const [x,z,w,d,h] of [[-114.893,-157.536,.514,.25,.346],[-114.714,-157.871,.41,.287,.25],
   [-115.218,-157.474,.437,.404,.203],[-113.308,-157.267,.324,.374,.204],[-113.793,-166.229,.741,.441,.489],
   [-112.865,-166.112,.564,.411,.318],[-103.221,-165.589,.593,.441,.369],[-101.936,-165.491,.592,.451,.213]]){
    rock(stone,random,x,z,w,d,h);
  }
  for(const [x,z] of [[-92.7,-165.68],[-103.869,-165.17],[-91.92,-158.89],[-108.29,-157.74],
      [-116.611,-166.28],[-121.23,-164.93],[-106.38,-165.53],[-85.064,-166.495]]) {
    rock(stone,random,x,z,.586,.438,.581,'peak');
    circle(x,z,.336,.534);
    reeds(green,random,x+.233,z,.38,.547);
  }
}

function westGarden(k,stone,green,random) {
  const {box,local,sign,rect,circle,tree,shrub}=k;
  // The tall, cleft outcrop screens the monument on the west wall.
  for(const [x,z,w,d,h] of [[-125.24,-159.31,1.18,.91,4.23],[-124.79,-160.22,.891,.68,2.88],
      [-125.41,-160.17,.562,.61,2.09],[-124.9,-158.53,.729,.56,1.48],[-124.383,-161.18,.489,.592,1.53],
      [-124.13,-159.42,.568,.664,2.087],[-123.56,-160.37,.491,.647,.78],[-125.5,-161.98,.72,.463,.751],
      [-123.08,-160.92,.825,.383,.617],[-126.12,-158.1,.84,.759,.871],[-123.65,-157.82,.733,.479,.81]]) {
    circle(x,z,min(w,d)*.872,h);
    rock(stone,random,x,z,w,d,h,'peak');
    for(let i=0;i<5;i++) {
      const a=2.4*i, u=x+cos(a)*w*.711,v=z+sin(a)*d*.682;
      rock(stone,random,u,v,w*(.22+random()*.171),d*(.21+random()*.31),h*(.238+random()*.488),'peak');
      if(i%2===0)reeds(green,random,u,v,.38,.543);
    }
  }
  for(const [x,z,w,d,h,y] of [[-125.153,-158.47,1.68,.92,1.54,.02],[-124.32,-159.16,.74,.81,1.03,.721],
       [-125.52,-160.64,.984,.932,.731,.293],[-124.638,-161.68,1.278,.923,.791,.028]])
    shrub(x,z,w,d,h,y);
  for(const [x,z,w,d] of [[-125.2,-159.58,4.68,4.17],[-127.637,-158.96,2.86,2.638],
      [-128.824,-166.919,4.069,2.2],[-122.372,-158.188,2.757,1.747]]) {
    const base=[x,.014,z],edge=t=>{
      const r=.49+.079*sin(t*3+z)+.038*cos(t*5);
      return [x+w*r*cos(t),.012,z+d*r*sin(t)];
    };
    for(let j=0;j<25;j++)green.tri(base,edge(j*TAU/25),edge((j+1)*TAU/25),'#666945');
    for(let i=0;i<28;i++) {
      const a=i*2.4,r=.449+.137*random(),u=x+cos(a)*w*r,v=z+sin(a)*d*r;
      reeds(green,random,u,v,.258,.236+random()*.287,9);
    }
  }
  shrub(-128.53,-158.56,2.973,1.087,.743);
  shrub(-128.884,-167.563,3.796,1.158,.705);
  tree(-128.346,-159.83,8.712,1);
  tree(-129.147,-166.611,8.431,1);
  // East-facing granite enclosure, 2.40 x 1.70 m with a 1.30 m marker.
  local(-131.44,0,-163.22,Q,()=>{
    rect(0,0,8.63,.37,2.82);
    box(0,1.388,0,8.64,2.776,.349,'#848584');
    for(let j=0;j<4;j++)for(let i=0;i<9;i++)
      box((i-4)*.954,.332+j*.657,.155,.941,.646,.084,['#aca9a1','#b6b6ad','#bbb8b4'][(j+i)%3]);
    box(0,2.637,.033,8.779,.109,.423,'#9a9b93');
    box(0,2.755,.029,8.723,.144,.391,'#93948b');
    sign(0,1.694,.202,8.51,1.631,(c,w,h)=>{
      const r=randomStream(324);
      c.fillStyle='#b8b7af';c.fillRect(0,0,w,h);
      for(let i=1;i<9;i++) {
        c.fillStyle='rgba(67,68,64,.31)';c.fillRect(w*i/9,0,2,h);
        c.fillStyle='rgba(241,237,228,.43)';c.fillRect(w*i/9+2,0,2,h);
      }
      for(let i=0;i<18026;i++) {
        const x=w*r(),y=h*r();
        c.fillStyle=i%2?'rgba(37,34,28,.17)':'rgba(253,245,228,.21)';
        c.fillRect(x,y,.3+3.52*r(),.7+2.91*r());
      }
      for(let i=0;i<320;i++) {
        const x=w*r(),y=h*r()*.26,depth=r()**3*h;
        const grad=c.createLinearGradient(x,y,x,y+depth+.01);
        grad.addColorStop(0,'rgba(23,27,23,.23)');
        grad.addColorStop(1,'rgba(24,32,29,0)');
        c.fillStyle=grad;
        c.fillRect(x,y,3+r()*14,depth);
      }
      const outline=(x,y)=>{
        c.strokeStyle='rgba(93,88,84,.73)';c.lineWidth=7;c.stroke();
        c.translate(x+1,y+2);c.strokeStyle='rgba(230,229,220,.75)';c.lineWidth=5;c.stroke();
        c.translate(-x-1,-y-2);
      };
      for(let j=0;j<9;j++) {
        const x=j*w/8,y=h*(.357+r()*.381);
        c.beginPath();c.moveTo(x-158,h);
        for(let l=-12;l<=12;l++)c.lineTo(x+l*12,y+Math.abs(l)*11+r()*16);
        outline(0,4);
      }
      for(let i=0;i<37;i++) {
        const u=w*r(),v=h*r()*.343;
        c.beginPath();c.moveTo(u-52,v);
        c.bezierCurveTo(u-18,v+17,u-34,v-21,u,v-15);
        c.bezierCurveTo(u+40,v-6,u+32,v+12,u+71,v-4);
        outline(-2,-1);
      }
      for(let n=0;n<6;n++) {
        c.beginPath();c.moveTo(w*.32+n*8,h);
        c.bezierCurveTo(w*.64,h*.72,w*.295,h*.47,w*.506+n*7,0);outline(2,2);
      }
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(w*.5,h*.357,114+i*9,104+i*6,0,0,TAU);outline(1,2);
      }
      for(const [u,v] of [[.137,.227],[.352,.52],[.591,.288],[.752,.646]]) {
        const a=u*w,b=v*h;
        c.fillStyle='#b6b6b2';c.fillRect(a,b,154,70);
        c.beginPath();c.rect(a,b,154,70);outline(-3,-3);
        c.fillStyle='rgba(40,37,32,.67)';
        for(let n=0;n<3;n++)for(let m=0;m<10;m++)for(let j=0;j<4;j++) {
          c.fillRect(a+13+m*12+r()*6,b+14+n*15+r()*6,2+r()*5,1+r()*2);
        }
      }
    },{bg:null,res:1536});
    const base=1.411;
    rect(0,base,1.74,2.4,1);
    for(let i=0;i<2;i++)box(0,.173+i*.348,base,1.71,.341,2.399,i?'#b5b0a2':'#aba69b');
    const mound=(u,v)=>{
      const t=clamp(0,(1-u*u)*(1-v*v),1);
      return [-131.44+base+v*1.152,.697+.363*t**.647,-163.22+u*.787];
    };
    for(let i=0;i<10;i++)for(let j=0;j<10;j++) {
      const u=i*.2-1,v=j*.2-1;
      stone.quad(mound(u,v),mound(u+.2,v),mound(u+.2,v+.2),mound(u,v+.2),'#bbab86');
    }
    box(0,.654,base+1.279,.34,1.3,.148,'#cdcabf');
    sign(0,.691,base+1.362,.237,1.134,'漢忠臣韓玄之墓',
      {font:'KaiTi',bg:null,fg:'#914733',vertical:true,tracking:.188,res:448});
    for(const y of [.824,2.554])box(0,y,.207,8.609,.055,.094,'#adaba5');
    for(const s of sides) {
      shrub(s*3.509,.85,1.2,.858,1.143);
      shrub(s*3.596,.428,.712,.494,2.26);
    }
  });
}

// The east entrance is set up to be read straight through the arch. One end
// of the bronze slip scroll is rolled up. The white stone stands by the
// southern fork of the footpath, a little behind the scroll.
function memorial(k,stone,grass,random) {
  const {local,sign,rect,cyl,box,circle,shrub}=k;
  const x=-84.747,z=-158.583,angle=Q+.134;
  const profile=[[-.971,.043],[-.965,.568],[-.921,.796],[-.733,1.023],[-.433,1.294],
    [-.219,1.361],[.091,1.387],[.312,1.343],[.511,1.249],[.784,.961],
    [.917,.741],[.951,.247],[.91,.057],[.536,.027]];
  const point=([u,v],d=0)=>[x+cos(angle)*u+sin(angle)*d,v,z-sin(angle)*u+cos(angle)*d];
  for(let i=0;i<profile.length;i++) {
    const a=profile[i],b=profile[(i+1)%profile.length];
    const l=point(a,.326),r=point(b,.326),p=point([a[0]*1.043,a[1]*1.064],-.087),q=point([b[0]*1.043,b[1]*1.064],-.087);
    stone.tri(point([.02,.721],.326),l,r,'#f4f4ed');
    stone.quad(l,r,q,p,['#d6d4ce','#dddddb','#c8cccb'][i%3]);
    stone.tri(p,q,point([.015,.611],-.61),'#c7cbc9');
  }
  local(x,0,z,angle,()=>{
    rect(0,0,1.93,.889,1.423);
    sign(0,.71,.333,2.054,1.401,(c,w,h)=>{
      const r=randomStream(321);
      c.setTransform(w/2.054,0,0,-h/1.401,w*.5,h*.5+.71*h/1.401);
      c.beginPath();for(const [u,v] of profile)c.lineTo(u,v);c.closePath();c.clip();
      const cloud=c.createLinearGradient(0,.11,-.12,1.42);
      cloud.addColorStop(0,'#b9c1b8');cloud.addColorStop(.28,'#e2e1d9');
      cloud.addColorStop(.68,'#e7e9e5');cloud.addColorStop(1,'#ced6d3');
      c.fillStyle=cloud;c.fillRect(-1,0,2,1.45);
      for(const [u,spread] of [[.122,.162],[.442,.045],[-.213,.118],[-.374,.092]]) {
        for(let j=0;j<36;j++) {
          const x=u+(r()-.5)*spread,v=.53+(r()-.5)*.23;
          c.strokeStyle=j%3?'rgba(101,119,132,.104)':'rgba(255,251,238,.339)';
          c.beginPath();c.moveTo(x,1.45);
          c.bezierCurveTo(x-.106,1.047,x-.125,v+.18,x-.341,v);
          c.bezierCurveTo(x-.51,v-.182,x-.627,v-.301,x-.957,v-.406);
          c.lineWidth=.004+r()*spread*.185;c.stroke();
        }
      }
      for(let j=0;j<10003;j++) {
        c.fillStyle=r()<.62?'rgba(57,67,88,.14)':'rgba(255,255,255,.26)';
        c.fillRect(r()*2-1,r()*1.45,.0018+r()*.011,.003);
      }
      c.setTransform(1,0,0,1,0,0);
      c.font='500 '+h*.357+'px "STXingkai","STKaiti","KaiTi"';
      c.textBaseline='middle';c.textAlign='center';
      for(const [glyph,dx,dy,turn] of [['澄',.249,.479,-.074],['池',.642,.511,.073]]) {
        c.save();c.translate(w*dx,h*dy);c.rotate(turn);c.scale(1.167,1);
        c.fillStyle='#f2e9e0';c.fillText(glyph,3,4);
        c.fillStyle='#742f2b';c.fillText(glyph,-2,-3);
        c.fillStyle='#b34339';c.fillText(glyph,0,0);c.restore();
      }
    },{bg:null,res:640});
  });
  for(let i=0;i<65;i++) {
    const u=x+.214+random()*.681,v=z+random()*2.69-1.345;
    reeds(grass,random,u,v,.283,.237+.09*random(),16);
  }
  local(SCROLL,0,Z,Q,()=>{
    const slope=-.961;
    const turn=(x,y,z)=>[x,.693+y*cos(slope)-z*sin(slope),y*sin(slope)+z*cos(slope)];
    box(0,.187,0,2.757,.257,.547,'#5e3f33');
    rect(0,0,3.884,1.772,1.292);
    const colors=['#a05e54','#a55e58','#935754','#93504d','#9e6659'];
    for(let i=0;i<24;i++) {
      const x=(i-11.5)*.136+.11,h=.034*(i/23)**2;
      box(...turn(x,0,h),.133,1.703,.119,colors[i%5],0,slope);
      box(...turn(x-.061,0,h+.057),.008,1.688,.008,'#b5846e',0,slope);
    }
    const scroll=-1.677;
    cyl(...turn(scroll,0,.088),.198,.198,1.773,'#703d31',22,0,slope);
    for(let i=0;i<6;i++) {
      const r=.184-i*.029;
      cyl(...turn(scroll,-.891-i*.004,.088),r,r,.009,i%2?'#663527':'#492c26',22,0,slope);
    }
    // The original slip lettering is worn down. Fine strokes suggest the
    // patina in the recesses without presenting invented commemorative text.
    sign(...turn(.11,0,.103),3.264,1.655,(c,w,h)=>{
      const rand=randomStream(159);
      for(let i=0;i<24;i++) {
        const px=i*w/24,m=w/24,col=c.createLinearGradient(px,0,px+m,0);
        col.addColorStop(0,'#a86d54');col.addColorStop(.074,colors[i%5]);
        col.addColorStop(.742,colors[i%5]);col.addColorStop(.93,'#7a4640');col.addColorStop(.973,'#b99480');col.addColorStop(1,'#4e3432');
        c.fillStyle=col;c.fillRect(px+1,0,m-2,h);
      }
      for(let n=0;n<657;n++) {
        c.fillStyle=n%4?'rgba(41,28,28,.101)':'rgba(242,169,137,.12)';
        c.fillRect(rand()*w,rand()*h,.477+rand(),rand()**2*104);
      }
      for(let i=0;i<24;i++)for(let j=0;j<16;j++) {
        const x=(i+.27)*w/24,y=(j+.21)*h/16;
        for(let q=0;q<8;q++) {
          const sx=rand()*w*.014,sy=rand()*h*.04;
          c.strokeStyle=rand()<.61?'rgba(49,36,33,.688)':'rgba(222,190,155,.47)';
          c.lineWidth=.82+rand()*1.17;
          c.beginPath();c.moveTo(x+sx,y+sy);
          c.lineTo(x+sx+rand()*9-3,y+sy+rand()*8-5);c.stroke();
        }
      }
      for(let q=0;q<6147;q++) {
        c.fillStyle='rgba(228,200,180,'+(.27+rand()*.278)+')';
        c.fillRect(w*rand(),h*rand(),.74+rand()*2,.47+rand()*1.14);
      }
      // Weathering strips along the grain of each slip. The etched writing
      // has largely disappeared on the exposed face of the scroll.
      for(let i=0;i<24;i++){
        const x=(i+.136)*w/24;
        for(let p=0;p<8;p++){
          const u=x+rand()*.028*w,v=h*rand(),length=(.021+rand()**2*.253)*h;
          const light=rand()>.241;
          for(let n=0;n<26;n++) {
            const a=u+h*.004*(rand()-.47),b=v+length*rand();
            c.fillStyle=light?'rgba(237,218,196,'+(.13+rand()*.404)+')':'rgba(36,27,38,.28)';
            c.fillRect(a,b,.68+rand()*1.638,rand()*5.092);
          }
        }
      }
    },{bg:null,rx:slope,res:1024});
    for(let i=0;i<42;i++) {
      const t=i*TAU/42;
      const x=2.273*Math.sign(cos(t))*abs(cos(t))**.673,z=1.066*Math.sign(sin(t))*abs(sin(t))**.717;
      shrub(x,z,.873,.639,.314+random()*.074);
      if(i%2===0&&z<.691)circle(x,z,.226,.467);
    }
  });
}

function gardenPlanting(k,stone,green,canopy,random) {
  const {circle,tree,beam,ball,shrub,rect,patch}=k;
  // Continuous clipped mass underneath small leaf sprays. The support stems
  // show through at the bottom of the low hedges along both banks.
  const seeds=randomStream(821044);
  const olive=['#728542','#5c762f','#627d3e','#466032','#76924c'];
  const boxwood=['#5b7541','#536937','#536f39','#486435','#626f42'];
  const copper=['#633f39','#553d37','#5c4740','#675147','#4f4036'];
  function soil(x,z,w,d,top=.0218) {
    // Low planting beds stay level with the pavement. Rounded ends leave
    // a clear strip for the parallel footpaths.
    const long=w>d,l=max(w,d),r=.5*min(w,d),s=l*.5-r;
    const ring=(a,q)=>{
      const u=(cos(a)<0?-s:s)+r*q*cos(a),v=r*q*sin(a);
      return [x+(long?u:v),top,z+(long?v:u)];
    };
    for(let i=0;i<27;i++){
      const a=(i+.07)*TAU/27,b=(i+1.07)*TAU/27;
      green.tri([x,top,z],ring(a,1),ring(b,1),i%2?'#443e28':'#45412c');
      green.quad(ring(a,1),ring(a,1.086),ring(b,1.086),ring(b,1),'#686349');
    }
    if(l>1.41) for(let j=0;j<2*l;j++){
      const q=ring(seeds()*TAU,.777);
      reeds(green,seeds,q[0],q[2],.14,.09+.119*seeds(),7);
    }
  }
  function hedge(x,z,w,d,h=.7,solid=false) {
    if(w>.42&&d>.42&&x< -77.4)soil(x,z,w+.151,d+.056);
    if(d>1.51||h>1.02)shrub(x,z,w,d,h);
    const long=w>d, length=max(w,d),span=min(w,d),scale=min(h,.75);
    const n=Math.ceil(length/(.538*scale));
    for(let j=0;j<n;j++) {
      const v=length*((j+.5)/n-.5),u=(seeds()-.5)*span*.099;
      const px=x+(long?v:u),pz=z+(long?u:v),t=seeds();
      const top=h*(.913+t*.088),cap=min(span*.371,.446);
      const trunk=min(.027,h*.042);
      if(j%2===0)beam(px,.016,pz,px+.044,top*.667,pz-.031,trunk,'#645042',5);
      const sx=long?length*.766/n:span*.361,sz=long?span*.369:length*.766/n;
      if(d<1.55&&h<1.16)ball(px,top*.571,pz,sx,top*.252,sz,tint(boxwood,seeds),0);
      const dx=long?0:span*.254,dz=long?span*.254:0;
      for(const side of sides)canopy.crown(px+dx*side,top*.573,pz+dz*side,cap,tint(boxwood,seeds),false,4);
      canopy.crown(px,top*.863,pz,min(span*.441,.514),tint(olive,seeds),false,4);
    }
    if(solid)rect(x,z,w*.883,d*.873,h*.87);
  }
  function mound(x,z,h,r=.611,palette=boxwood,base=0,wide=1){
    const stem=h*.376;
    if(base<.05)soil(x,z,r*1.62*wide,r*1.62);
    if(base<.05)beam(x,base,z,x+.028,base+stem,z,.036,'#514537',6);
    const y=base+h*.527;
    if(h>=.917&&base<.251)circle(x,z,r*.493,h*.84+base);
    // A compact core fills the deep shade. Fine leaf cards form the silhouette.
    ball(x,y,z,r*.518*wide,h*.298,r*.511,'#354326',1);
    const n=38+Math.floor(r*16);
    for(let i=0;i<n;i++){
      const b=(i+.5)/n,angle=i*2.39996;
      const ring=.74*sqrt(1-(b*1.86-.87)**2);
      const u=x+cos(angle)*ring*wide*r,v=z+sin(angle)*ring*r;
      const t=base+h*(.201+b*.731);
      canopy.crown(u,t,v,r*(.364+seeds()*.108),tint(palette,seeds),false,4);
    }
  }
  function canna(x,z,h){
    const stems=11;
    for(let i=0;i<stems;i++){
      const angle=i*2.3999;
      const dx=cos(angle),dz=sin(angle),r=h*(.155+seeds()*.32);
      const tip=h*(.47+.516*seeds());
      const width=h*(.046+seeds()*.03);
      const p=(t,k)=>[x+dx*(.074+r*t**1.59)+dz*k*width*sin(PI*t),
        .049+tip*t**.77-abs(k)*.022,z+dz*(.074+r*t**1.59)-dx*k*width*sin(PI*t)];
      for(let j=0;j<4;j++){
        const a=j*.25,b=a+.25;
        green.quad(p(a,-1),p(b,-1),p(b,0),p(a,0),i%2?'#74934b':'#709143');
        green.quad(p(a,0),p(b,0),p(b,1),p(a,1),i%2?'#68964c':'#5b7938');
      }
    }
  }
  function fork(x,z,h,colors,rounded=false) {
    const bark='#544739';
    circle(x,z,h*.033,h*.74);
    const p=[x+.171,h*.417,z-.119];
    if(x< -78)soil(x,z,h*.334,h*.301);
    beam(x,.024,z,...p,h*.022,bark,7);
    beam(...p,x-.114,h*.847,z+.048,h*.013,bark,6);
    for(let i=0;i<13;i++) {
      const a=i*2.3999,r=h*(.361-.021*i),u=x+r*cos(a),v=z+r*sin(a),y=h*(.462+.041*i);
      const c=colors[i%colors.length],span=h*(rounded?.222:.214),height=rounded?.248:.146;
      beam(...p,u,y,v,.044,bark,6);
      ball(u,y+.056,v,span*.446,span*height,span*.448,c,1);
      canopy.crown(u,y,v,span,c,!rounded,8);
      for(let j=0;j<8;j++) {
        const phi=j*2.3999+random(),d=span*.682;
        const x1=u+d*cos(phi),z1=v+d*sin(phi),y1=y+random()*.189;
        canopy.crown(x1,y1,z1,span*.627,tint(colors,random),!rounded,5);
      }
    }
  }
  function topiary(x,z,h) {
    const bark='#665c49';
    if(x< -78)soil(x,z,h*.284,h*.239);
    circle(x,z,.185,h);
    beam(x,0,z,x+.13,.42*h,z-.118,.14,bark,9);
    beam(x+.13,.42*h,z-.118,x-.109,h*.94,z,.091,bark,8);
    for(let i=0;i<8;i++) {
      const a=i*2.4,d=(i===7?0:.226-i*.013)*h,span=i===7?.173*h:(.151-.002*i)*h;
      const y=h*(.287+i*.094),u=x+cos(a)*d,v=z+sin(a)*d;
      beam(x,y-.453,z,u,y-.133,v,.069,bark,6);
      beam(u,y-.133,v,u,y,v,.048,bark,6);
      ball(u,y+.092*span,v,span*.71,.236*span,.682*span,'#335139',1);
      for(let n=0;n<13;n++) {
        const b=n*2.4,l=sqrt(random())*.88;
        canopy.crown(u+cos(b)*span*l,y+span*(.266-.299*l),v+sin(b)*span*l,span*.612,
          ['#547644','#456637','#527840','#335b34'][n%4],false,5);
      }
    }
  }
  function path(line,half) {
    const normals=line.map((point,i)=>{
      const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)];
      const length=hypot(b[0]-a[0],b[1]-a[1]);
      return [(b[1]-a[1])/length,(a[0]-b[0])/length];
    });
    for(let i=0;i<line.length-1;i++) {
      const [x,z]=line[i],[u,v]=line[i+1],length=hypot(u-x,v-z),n=Math.ceil(length/.521);
      const a=normals[i],b=normals[i+1];
      const at=(t,w,h=.022)=>[mix(x,u,t)+mix(a[0],b[0],t)*w,h,mix(z,v,t)+mix(a[1],b[1],t)*w];
      for(let j=0;j<n;j++) {
        const l=(j+.012)/n,r=(j+.988)/n;
        for(const side of sides) {
          const edge=half*side;
          stone.quad(at(l,.003*side),at(l,edge),at(r,edge),at(r,.003*side),j%2?'#d7d6d0':'#d9d8d1');
          stone.quad(at(l,edge),at(l,edge+.121*side),at(r,edge+.121*side),at(r,edge),'#a0a5a2');
        }
      }
    }
  }
  // The open lane bends left around the stone; a second lane reaches the
  // observation deck to its right. Keep both long school façades walkable.
  path([[-81.8,-159.43],[-83.05,-157.39],[-85.673,-155.76],[-87.601,-155.58],
       [-90.412,-156.11],[-93.945,-155.14],[-96.35,-155.01],[-98.51,-155.03],
       [-105.15,-154.907],[-111.58,-155.244],[-116.043,-155.097],
       [-121.727,-155.703],[-125.247,-155.456],[-128.017,-156.67]],.688);
  path([[-81.997,-164.925],[-82.993,-166.912],[-85.33,-168.243],[-88.74,-169.018],
       [-93.043,-169.497],[-96.016,-169.724],[-99.72,-169.729],[-104.933,-169.891],
       [-110.75,-169.209],[-115.37,-169.683],[-122.64,-168.819],[-127.57,-167.322]],.729);
  path([[bridgeX,-166.745],[bridgeX,-173.111]],1.392);
  path([[bridgeX,-155.101],[bridgeX,-156.783]],1.351);
  for(let i=0;i<44;i++) {
    const p=(u,r)=>[SCROLL+cos(u)*(1.49+r),.023,Z+sin(u)*(2.642+r)],a=i*TAU/44,b=(i+.987)*TAU/44;
    stone.quad(p(a,.013),p(b,.013),p(b,.222),p(a,.222),'#a5aaa8');
  }

  // Mature symmetrical trees frame the two piers, without crowding the
  // opening itself. The edge is lawn, not a raised stone planting box.
  for(const s of sides) {
    const z=Z+s*6.056;
    patch(GATE-2.778,z,11.883,4.563,'#60743c',.011);
    hedge(GATE-3.626,z-s*1.961,8.807,.739,.808,true);
    hedge(GATE-1.238,z,4.249,3.267,1.408,true);
    fork(GATE-1.927,z+s*.663,5.811,['#2f583e','#376441','#416743','#355736'],true);
    hedge(GATE-7.51,z,3.376,3.576,.812);
    topiary(GATE-6.549,z+s*.481,4.177);
    for(let n=0;n<13;n++) {
      const u=GATE-.7+random()*3.731,v=z+(random()-.5)*3.331;
      reeds(green,random,u,v,.42,.34,15);
    }
    for(let n=0;n<11;n++) {
      const x=GATE+1.742+random()*.728,v=z-s*(.431+1.28*random());
      canopy.crown(x,.257,v,.369,'#536e3b',false,4);
      if(s>0)for(let i=0;i<4;i++)ball(x+random()*.281,.358+random()*.113,v+.091*i,.042,.033,.039,'#bb4937');
    }
  }
  const red=['#733f36','#8c4535','#98563e','#77342e','#854234'];
  const bronze=['#6c6735','#6d6637','#798940','#868842','#757c3e'];
  fork(-85.78,-157.99,3.518,['#81944b','#73893e','#81953b','#6d8141']);
  fork(-92.763,-156.864,4.187,copper);
  fork(-109.54,-168.044,4.151,bronze);
  fork(-120.044,-156.531,3.257,red);
  fork(-86.075,-166.96,2.421,['#524c32','#635133','#80634a','#605037'],true);
  topiary(-88.563,-157.278,5.707);
  topiary(-81.721,-168.166,4.903);
  topiary(-105.142,-168.273,4.678);
  topiary(-121.977,-167.058,3.59);
  for(const [x,z,h,t] of [[-79.35,-156.89,5.32,1],[-84.882,-167.382,5.002,1],
      [-108.21,-156.07,7.481,1],[-123.861,-164.933,6.12,2],
      [-126.859,-166.052,8.45,0],[-105.79,-156.276,9.973,0]])tree(x,z,h,t);
  for(const [x,z,w,d,h,solid] of [
    [-81.31,-167.947,1.931,2.953,.874],[-84.413,-167.118,3.328,1.153,.782],
    [-85.519,-157.082,2.777,1.533,.673],[-88.376,-157.158,2.954,1.406,.811],
    [-91.999,-156.96,3.031,1.128,.606],[-95.238,-156.571,2.178,1.292,.692],
    [-94.062,-167.681,4.118,1.313,.635],[-91.743,-167.641,1.182,.998,.714],
    [-99.935,-167.606,.786,1.138,.713],[-105.883,-167.914,2.783,1.352,.896],
    [-109.677,-167.627,3.444,1.134,.614],[-113.165,-167.571,2.313,.925,.626],
    [-119.073,-167.09,2.996,1.086,.641],[-122.88,-166.091,2.443,1.296,.554],
    [-123.683,-158.259,1.363,1.487,.70],[-120.363,-156.666,4.431,.853,.619],
    [-116.626,-156.347,3.126,.815,.626],[-108.491,-156.067,6.848,.664,.542],
    [-101.895,-156.236,4.534,.693,.621],
    [-88.761,-154.143,6.087,.677,.529],[-94.103,-153.993,4.339,.565,.642],
    [-104.334,-153.941,8.27,.661,.664],[-117.584,-153.983,4.873,.681,.521]
  ])hedge(x,z,w,d,h,solid);
  // The camera aimed over the timber bridge catches the low branches on the
  // left, the pavilion beyond the bank and a clipped evergreen behind the post.
  fork(-101.334,-156.428,4.877,['#576f3a','#6f853f','#536b31','#587638'],true);
  beam(-101.234,2.54,-156.621,-100.939,3.117,-159.926,.059,'#584632',8);
  for(let i=0;i<11;i++) {
    const a=i*2.4;
    canopy.crown(-100.738+.38*cos(a),2.975+sin(a)*.404,-160.446-.683*seeds(),.468,tint(olive,seeds),false,6);
  }
  // Keep the north walk clear between the plantings and the door platform.
  mound(-100.204,-168.347,1.357,.516);
  mound(-94.948,-168.464,1.967,.719);
  mound(-96.03,-168.045,.869,.493);
  mound(-103.964,-167.448,.841,.561);
  topiary(-105.081,-171.241,3.098);
  mound(-106.132,-171.47,1.114,.571);
  hedge(-103.883,-167.928,1.253,.836,.543);
  // The low burgundy plant label uses only a motif, since the wording on
  // the original is below the resolution of the reference photograph.
  const tagX=-103.233,tagZ=-166.083;
  k.cyl(tagX,.337,tagZ,.015,.021,.631,'#6c252a',7);
  k.sign(tagX,.583,tagZ,.561,.384,(c,w,h)=>{
    c.fillStyle='#853040';c.strokeStyle='#d39b88';c.lineWidth=6;
    c.beginPath();c.roundRect(.055*w,.121*h,.89*w,.751*h,57);c.fill();c.stroke();
    c.fillStyle='#d9b79a';
    for(let j=0;j<3 ;j++)for(let i=0;i<9-abs(j-1)*2;i++)
      c.fillRect((i+1.68+abs(j-1))*.086*w,(j+1.56)*.176*h,w*.044,h*.086);
  },{bg:null,res:256,ry:.29});
  // West stepping-stone sightline. The forked trees have natural bark
  // here, unlike the whitewashed trunks along the main avenue.
  fork(-117.841,-167.55,4.527,['#718344','#8e9d47','#68813a','#647b34']);
  fork(-113.307,-167.71,4.719,['#556935','#748839','#66763b','#6e8441'],true);
  mound(-119.48,-167.919,1.564,.823);
  mound(-111.278,-167.832,1.011,.638);
  mound(-113.492,-167.821,.921,.613);
  mound(-118.381,-166.94,.921,.411);
  canna(-118.907,-166.911,1.607);
  canna(-112.641,-157.184,.584);
  hedge(-116.883,-167.331,.869,.519,.514);
  hedge(-113.836,-167.661,2.163,.682,.514);
  hedge(-113.959,-171.015,2.497,.652,.611);
  hedge(-117.248,-171.087,3.198,.774,.563);
  // Darker mass behind the fish pond breaks up views through to the street.
  fork(-127.738,-162.509,8.86,['#47633c','#456b32','#39632e','#415731'],true);
  mound(-126.86,-163.83,1.711,1.023,boxwood,.14);
  mound(-124.971,-157.984,1.834,.971,boxwood,.214);
  mound(-128.45,-165.66,.989,.94);
  for(let i=0;i<17;i++)canopy.crown(-124.807+seeds()*1.131,.517+seeds()*1.47,-158.462+seeds()*1.122,
    .502,tint(olive,seeds),false,5);
  canna(-123.648,-159.781,.72);
  // Mixed maple and broadleaf plantings along the teaching block and gate.
  mound(-91.033,-157.278,1.497,.766,copper);
  mound(-94.687,-156.768,1.396,.782);
  mound(-109.523,-156.051,1.222,.691);
  mound(-105.816,-156.426,1.886,.817);
  for(const [x,z,w] of [[-92.721,-157.342,5.129],[-104.986,-156.453,7.051],
      [-111.346,-156.637,4.768],[-118.067,-156.642,4.33],[-109.711,-167.933,4.723]]){
    hedge(x,z,w,.582,.52);
  }
  mound(-84.37,-167.541,2.13,.873,boxwood,.017);
  mound(-84.961,-166.953,1.419,.721,copper,.281);
  mound(-85.392,-157.663,1.856,1.042,boxwood,.28);
  mound(-79.393,-167.113,2.421,1.167,boxwood,.087);
  mound(-79.289,-156.882,2.246,1.076,boxwood,.123);
  mound(-84.461,-156.703,1.109,.716);
  canna(-83.879,-166.411,1.654);
  canna(-85.018,-159.994,.591);
  for(let j=0;j<31;j++){
    const a=(j+.5)*TAU/31;
    canopy.crown(SCROLL+cos(a)*2.126,.286+seeds()*.027,Z+sin(a)*2.309,.264,tint(olive,seeds),false,5);
  }
  for(const s of sides){
    const z=Z+s*5.311;
    mound(GATE-1.339,z,1.486,.861);
    mound(GATE-4.58,z,1.313,.784);
    mound(GATE-8.769,z,1.639,.971);
  }
  for(const [x,z,h,dir] of [[-89.311,-157.904,7.988,-1.519],[-93.131,-166.746,8.43,1.694],
    [-106.989,-165.984,7.048,.96],[-108.941,-156.724,8.321,-1.429],
    [-112.031,-166.869,8.117,1.632],[-118.292,-156.914,6.88,-.45],
    [-120.947,-165.721,7.811,1.388]])
    willow(k,x,z,h,dir,canopy,random);
}

// Per-species leaf silhouettes keep the fine edges of the canopy without
// making every leaf a separate mesh. The rightmost cards form willow shoots.
function leafSprays(k,clock) {
  const random=randomStream(4618), p=[], uv=[], normal=[], rgb=[], faces=[];
  const sheet=canvas(1024,1024,c=>{
    c.lineCap='round';
    function leaf(x,y,a,size,maple=false){
      c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
      const lum=Math.round(169+random()*86);
      c.fillStyle='rgb('+lum+','+lum+','+lum+')';
      c.beginPath();c.moveTo(0,0);
      if(maple) {
        for(const [u,v] of [[-.09,-.51],[.18,-.24],[.35,-.79],[.414,-.291],
          [1,0],[.414,.291],[.35,.79],[.18,.24],[-.09,.51]])c.lineTo(u,v);
      } else {
        c.quadraticCurveTo(.462,-.279,1,.08);
        c.quadraticCurveTo(.353,.237,0,0);
      }
      c.closePath();c.fill();
      c.fillStyle='rgba(44,53,45,.17)';
      c.beginPath();c.moveTo(0,0);c.lineTo(.873,.031);c.lineTo(.388,.164);c.fill();
      c.restore();
    }
    for(let tile=0;tile<4;tile++) {
      c.save();c.translate(248,126+tile%2*256);
      if(tile>=2)c.translate(0,512);
      c.beginPath();c.rect(-248,-125,497,249);c.clip();
      const maple=tile<=1;
      for(let j=0;j<23;j++) {
        const a=j*2.3999,dx=cos(a)*(91+random()*98),dy=sin(a)*(42+random()*41);
        c.strokeStyle='#8c7c61';c.lineWidth=2;
        c.beginPath();c.moveTo(0,21);c.lineTo(dx,dy);c.stroke();
        for(let n=0;n<13;n++){
          const d=.16+.835*random(),x=dx*d,y=dy*d;
          leaf(x,y,Math.atan2(dy,dx)+(n%2?1:-1)*random()*1.35,maple?18+23*random():27+42*random(),maple);
        }
      }
      c.restore();
    }
    for(let tile=0;tile<4;tile++) {
      c.save();c.translate(576+tile*128,4);
      for(let i=0;i<3;i++) {
        const yEnd=734+random()*274,bend=i*2.2;
        const stalk=y=>sin(y*.008+bend)*8+(i-1)*25;
        c.lineWidth=1.7;c.strokeStyle='#aab49d';
        c.beginPath();c.moveTo(stalk(0),0);
        for(let y=0;y<yEnd;y+=15)c.lineTo(stalk(y),y);
        c.stroke();
        for(let n=0;n<69;n++) {
          const y=(n+random())/70*(yEnd-42);
          c.save();c.translate(stalk(y),y);c.scale(.871,1);
          leaf(0,0,Q+(n%2?-1:1)*(.196+random()*.445),16+random()*21);c.restore();
        }
      }
      c.restore();
    }
  });
  // Keep fine leaves luminous rather than black at the lowest mip levels.
  const pixels=new Uint8Array(sheet.getContext('2d').getImageData(0,0,1024,1024).data.buffer);
  for(let i=0;i<pixels.length;i+=4)if(!pixels[i+3]){
    pixels[i]=208;pixels[i+1]=217;pixels[i+2]=202;
  }
  const texture=new T.DataTexture(pixels,1024,1024);
  texture.colorSpace=T.SRGBColorSpace;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.flipY=true;
  texture.anisotropy=2;
  texture.needsUpdate=true;
  const vertex=(x,y,z,u,v,color,light,nx,nz)=>{
    p.push(x,y,z);uv.push(u,1-v);normal.push(nx,.71,nz);
    rgb.push(color.r*light,color.g*light,color.b*light);
  };
  function crown(x,y,z,span,tint,maple=false,n=6) {
    const color=new T.Color(tint).multiplyScalar(1.11);
    for(let i=0;i<n;i++) {
      const a=i*2.3999+random(),aX=cos(a),aZ=sin(a);
      const u=x+.28*span*aZ,v=z-.28*span*aX;
      const b=random()-.39, h=y+span*b*.40;
      const width=span*(.76+.453*random()),height=width*(maple?.41:.597);
      const tile=(maple?0:2)+Math.floor(2*random());
      const j=p.length/3;
      for(const sx of sides)for(const sy of sides) {
        const dx=aX*width*sx+aZ*b*height*sy, dz=aZ*width*sx-aX*b*height*sy;
        vertex(u+dx,h+height*sy,v+dz,sx<0?.002:.493,(tile+.5-.49*sy)*.25,
          color,1.064+sy*.202,aZ*.363,-aX*.363);
      }
      faces.push(j,j+1,j+2,j+2,j+1,j+3);
    }
  }
  function shoot(x,y,z,length,direction,tint) {
    const j=p.length/3,tile=Math.floor(random()*4),width=.143+random()*.138;
    const dx=cos(direction),dz=sin(direction),color=new T.Color(tint);
    for(let i=0;i<=3;i++) {
      const t=i/3,sway=.079+.52*sin(1.849*t),r=width*(1.21-.59*t);
      for(const side of sides)vertex(x+dx*sway+side*dz*r,y-t*length,z+dz*sway-side*dx*r,
        .5+.125*(tile+.5+.473*side),.005+.986*t,color,1.69-.387*t,dx*.51,dz*.51);
      if(i===0)continue;
      const a=j+2*i;faces.push(a-2,a,a+1,a-2,a+1,a-1);
    }
  }
  function finish() {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(faces);
    const material=new T.MeshLambertMaterial({map:texture,alphaTest:.302,side:T.DoubleSide,vertexColors:true});
    material.onBeforeCompile=s=>{
      s.uniforms.uTime=clock;
      s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float lengthWeight=uv.x>.5 ? .42+1.-uv.y : min(1.,position.y*.092);
        transformed.xz+=vec2(.112,.051)*lengthWeight*sin(uTime*1.88+position.z*.78+position.x*.52+position.y*.69);
      `);
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(length(vViewPosition)<(vMapUv.x>.5?1.394:.32))discard;
      `).replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal*=faceDirection;
      `);
    };
    const leaves=k.add(new T.Mesh(g,material));
    leaves.name='澄池 · 垂柳与红枫';
    leaves.receiveShadow=true;
    leaves.castShadow=true;
    leaves.customDepthMaterial=new T.MeshDepthMaterial({
      alphaTest:.456,map:texture,depthPacking:T.RGBADepthPacking,side:T.DoubleSide
    });
  }
  return {crown,shoot,finish};
}

function willow(k,x,z,h,lean,canopy,random) {
  const {beam,ball,circle}=k;
  if(x< -111.7&&x> -112.2)k.cyl(x+.043,.491,z-lean*.049,.221,.235,.971,'#dedbc8',12);
  const bark='#625040', green=['#527840','#789849','#8ba54b','#94aa51','#688639'];
  circle(x,z,.246,h*.45);
  beam(x,0,z,x+.17,h*.231,z-lean*.178,.214,bark,8);
  beam(x+.17,h*.231,z-lean*.178,x+.29,h*.489,z+lean*.356,.169,bark,8);
  for(let i=0;i<8;i++) {
    const a=i*2.3999,t=i/8, r=(.263-t*.124)*h;
    const u=x+.29+cos(a)*r,v=z+sin(a)*r+.622*lean,y=h*(.637+.249*t);
    beam(x+.29,h*(.339+.095*t),z+lean*.116,u*.7+x*.3,y-.762,v*.7+z*.3,.106,bark,7);
    beam(u*.7+x*.3,y-.762,v*.7+z*.3,u,y,v,.079,bark,7);
    ball(u,y,v,.818,.483,.749,green[Math.min(4,Math.floor(t*4))],1);
    canopy.crown(u,y,v,1.62,green[Math.min(4,Math.floor(t*4))],false,11);
    for(let n=0;n<5;n++){
      const b=n*2.3999+t,br=.93+.333*random();
      const px=u+cos(b)*br,pz=v+sin(b)*br,py=y+.222*random();
      const tint=green[1+Math.floor(random()*3)];
      ball(px,py,pz,.367,.206,.321,tint);
      canopy.crown(px,py,pz,.964,tint);
      for(let f=0;f<8;f++) {
        const q=b+1.12*f, g=py-.092;
        const aboveDeck=onDeck(px,pz,.88)||abs(px-stoneAxis(pz))<.8;
        const length=max(.45,min(py-(aboveDeck?2.627:.101),h*(.305+.546*random())));
        canopy.shoot(px,g,pz,length,q,green[Math.floor(random()*5)]);
      }
    }
  }
}

// Bake only the broad, coloured faces of buildings, foliage and railings into
// one vertically mirrored mesh. The pond needs no second full city render.
function reflectionProxy(root,clock) {
  const scene=new T.Scene();
  const pos=[], rgb=[];
  const lower=Z-27, upper=Z+27;
  root.traverse(o=>{
    if(!(o.isMesh && o.geometry.attributes.color && (!o.material.map||o.name.startsWith("澄池")||o.name.startsWith("樟树")) && !o.isInstancedMesh && !o.material.transparent))return;
    if(o.name==='澄池 · 木桥和临水平台'||o.name==='澄池 · 汀步与假山'){
      // The cross braces and the stone lips are both much thinner than the
      // facade threshold below. Reflect their silhouettes without decimation.
      const wood=o.name.includes('木桥');
      const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
      const obj=new T.Mesh(o.geometry,mat);
      obj.scale.y=-1;obj.position.y=2*WATER;obj.userData.sharedSurface=true;
      scene.add(obj);scene.userData[wood?'timber':'mineral']=mat;
      return;
    }
    if(o.name==='澄池 · 垂柳与红枫') {
      // Use the same cutout geometry for the inverted crown. A solid
      // silhouette would smear the willow strands into a dark rectangle.
      const mat=new T.MeshBasicMaterial({map:o.material.map,alphaTest:.234,side:T.DoubleSide,
        vertexColors:true,color:0xb7b7ab});
      mat.onBeforeCompile=s=>{
        s.uniforms.uTime=clock;
        s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',[
          '#include <begin_vertex>',
          'float w=uv.x>.5 ? .42+1.-uv.y : min(1.,position.y*.092);',
          'transformed.xz+=vec2(.112,.051)*w*sin(uTime*1.88+position.z*.78+position.x*.52+position.y*.69);'
        ].join('\n'));
      };
      const mirrored=new T.Mesh(o.geometry,mat);mirrored.scale.y=-1;mirrored.position.y=2*WATER;
      mirrored.userData.sharedSurface=true;
      scene.add(mirrored);scene.userData.reflectedLeaves=mat;
      return;
    }
    const g=o.geometry, a=g.attributes, p=a.position.array,c=a.color;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const s=g.boundingSphere;
    if(abs(s.center.x-POND)>42+s.radius || abs(s.center.z-Z)>27+s.radius)return;
    const idx=g.index?.array, count=idx?idx.length:a.position.count;
    const normal=a.normal?.array,leaves=o.name.includes("垂柳")||o.name.includes("枝叶");
    for(let i=0;i<count;i+=3) {
      const A=3*(idx?idx[i]:i);
      const x=p[A], y=p[A+1], z=p[A+2];
      if(y<.14||z<lower||z>upper||x<POND-42||x>POND+42)continue;
      const B=3*(idx?idx[i+1]:i+1),C=3*(idx?idx[i+2]:i+2);
      const dx=p[B]-x,dy=p[B+1]-y,dz=p[B+2]-z;
      const ux=p[C]-x,uy=p[C+1]-y,uz=p[C+2]-z;
      const area2=(dy*uz-dz*uy)**2+(dz*ux-dx*uz)**2+(dx*uy-dy*ux)**2;
      const distant=abs(z-Z)>14 || abs(x-POND)>28 || y>10;
      if(area2<(distant?.95:leaves?.379:.015))continue;
      const brightness=leaves?.421:normal ? .64+.46*max(0,normal[A+1]*.82-normal[A]*.45+normal[A+2]*.36):.85;
      pos.push(x,2*WATER-y,z,p[B],2*WATER-p[B+1],p[B+2],p[C],2*WATER-p[C+1],p[C+2]);
      const r=c.getX(A/3)*brightness,b=c.getZ(A/3)*brightness,gc=c.getY(A/3)*brightness;
      rgb.push(r,gc,b,r,gc,b,r,gc,b);
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const proxy=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const afterDark={value:0};
  proxy.material.onBeforeCompile=s=>{
    s.uniforms.uNight=afterDark;
    s.vertexShader='varying vec3 vReflectPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvReflectPos=vec3(position.x,.036-position.y,position.z);');
    s.fragmentShader='varying vec3 vReflectPos; uniform float uNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=floor(vReflectPos*vec3(.264,.27,.264));
      float glow=step(.46,fract(sin(dot(p,vec3(12.989,8.233,7.331)))*4375.74));
      vec3 c=diffuseColor.rgb;
      float gla=step(c.r*1.5,c.b)*step(c.g*1.13,c.b)*step(.065,c.b)*step(c.b,.40)*step(2.,vReflectPos.y);
      outgoingLight*=mix(vec3(1.),vec3(.17,.207,.34),uNight);
      outgoingLight+=vec3(.93,.415,.111)*gla*glow*uNight;
      #include <opaque_fragment>
    `);
  };
  scene.userData.night=afterDark;
  proxy.frustumCulled=false;
  scene.add(proxy);
  scene.background=new T.Color('#c5e1eb');
  return scene;
}

function pond(k,clock) {
  const shape=new T.BufferGeometry(),positions=[],depth=[];
  const vertex=(x,c)=>{
    const n=bankAt(x,-1),s=bankAt(x,1);
    positions.push(x,WATER,mix(n,s,c));
    depth.push(min(1, min(c,1-c)*(s-n)*.64));
  };
  const cross=[0,.125,.439,.848,1];
  for(let i=0;i<136;i++){
    const a=POND-LONG+2*LONG*i/136,b=POND-LONG+2*LONG*(i+1)/136;
    for(let j=1;j<cross.length;j++) {
      const lo=cross[j-1],hi=cross[j];
      vertex(a,lo);vertex(a,hi);vertex(b,hi);
      vertex(a,lo);vertex(b,hi);vertex(b,lo);
    }
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  shape.setAttribute('inland',new T.Float32BufferAttribute(depth,1));
  const target=new T.WebGLRenderTarget(640,360);
  const fade={value:0},night={value:0};
  const water=new T.ShaderMaterial({
    name:'澄池 · 风与水',fog:true,side:T.DoubleSide,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime:clock,uReflection:{value:target.texture},uFade:fade,uNight:night},
    vertexShader:`
      #include <common>
      #include <fog_pars_vertex>
      attribute float inland;
      varying vec4 vClip;
      varying vec3 vWorld;
      varying float vDepth;
      void main(){
        vWorld=(modelMatrix*vec4(position,1.)).xyz;
        vec4 mvPosition = viewMatrix * vec4(vWorld,1.);
        vClip=projectionMatrix*mvPosition;
        vDepth=inland;
        gl_Position=vClip;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTime, uFade, uNight;
      uniform sampler2D uReflection;
      varying vec4 vClip;
      varying vec3 vWorld;
      varying float vDepth;
      float ring(vec2 d,float delay) {
        float t=mod(uTime+delay,4.2);
        float radius=length(d);
        float x=radius-t*.49;
        return (1.-smoothstep(.015,.06,abs(x))+.6*(1.-smoothstep(.006,.044,abs(x+.13))))*
          smoothstep(.03,.45,t)*(1.-smoothstep(.79,2.94,t));
      }
      void main() {
        vec2 p=vWorld.xz;
        float t=uTime;
        vec3 view=normalize(cameraPosition-vWorld);
        float rim=pow(1.-clamp(view.y,0.,1.),3.);
        float a=sin(7.8*p.x+2.5*p.y+t*1.15),b=cos(7.1*p.y-1.65*p.x-t*1.62);
        float c=sin(-12.2*p.x+13.4*p.y+1.7*t+b)*cos(6.8*p.x+7.9*p.y-.72*t+a);
        vec2 shift=vec2(.0013*a+.0007*c,.0022*b+.0019*c);
        float ripples=ring(p+vec2(103.7,164.2),.94)+ring(p+vec2(110.7,158.7),1.936)+
          ring(p+vec2(90.1,159.9),3.6)+ring(p+vec2(119.1,163.1),2.63);
        vec2 uv=vClip.xy/vClip.w*.5+.5;
        uv+=shift*(.52+rim*.33+ripples*1.9);
        vec3 reflected=mix(vec3(.54,.67,.71)*(1.-uNight*.86),texture2D(uReflection,clamp(uv,0.,1.)).rgb,uFade);
        vec3 body=mix(vec3(.093,.134,.034),vec3(.101,.154,.036),smoothstep(.0,.52,vDepth));
        float sunny=smoothstep(-.88,.59,sin(.91*p.x+.74*p.y)+.36*sin(2.11*p.y+.882*p.x)+.32*cos(-2.83*p.x+1.45*p.y));
        body+=.004*(a+b+c)+sunny*vec3(.039,.057,.008);
        body*=mix(vec3(1.),vec3(.24,.21,.38),uNight);
        vec3 col=mix(body,reflected*vec3(.704,.813,.655),.246+.455*rim);
        col*=.78+.22*smoothstep(.012,.322,vDepth);
        col*=.33+.67*smoothstep(1.27,2.38,abs(p.x+98.));
        float fleck=smoothstep(1.95,2.85,a+b+c)*(.73+.27*sin(p.x+t));
        col+=vec3(.89,.96,.94)*(.079*fleck+.098*ripples)*(1.-.61*uNight);
        col+=vec3(.021,.036,.018)*(1.-smoothstep(.007,.053,vDepth))*(1.-.64*uNight);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const lake=k.add(new T.Mesh(shape,water));
  lake.name='澄池 · 倒影';
  const location=new T.Vector3(POND,WATER,Z),cam=new T.Vector3();
  let reflected=null;
  lake.onBeforeRender=(renderer,world,camera)=>{
    const d=cam.setFromMatrixPosition(camera.matrixWorld).distanceTo(location);
    fade.value=1-T.MathUtils.smoothstep(d,33,53);
    night.value=k.night||0;
    if(fade.value<=0 || !renderer.isWebGLRenderer)return;
    reflected??=reflectionProxy(k.root,clock);
    reflected.userData.reflectedLeaves?.color.setScalar(.684-.533*night.value);
    reflected.userData.timber?.color.setScalar(.964-.733*night.value);
    reflected.userData.mineral?.color.setScalar(.32-.217*night.value);
    reflected.userData.night.value=night.value;
    if(world.fog)reflected.background.copy(world.fog.color);
    const original=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;
    const reset=renderer.info.autoReset,xr=renderer.xr.enabled;
    try {
      renderer.info.autoReset=false; renderer.xr.enabled=false;
      renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(target);
      renderer.state.buffers.depth.setMask(true);
      if(!renderer.autoClear) renderer.clear();
      renderer.render(reflected,camera);
    } finally {
      renderer.shadowMap.autoUpdate=shadow;
      renderer.info.autoReset=reset;
      renderer.xr.enabled=xr;
      renderer.setRenderTarget(original);
      if(camera.viewport)renderer.state.viewport(camera.viewport);
    }
  };
  water.addEventListener('dispose',()=>{
    target.dispose();
    if(reflected)for(const obj of reflected.children){obj.material.dispose(); if(!obj.userData.sharedSurface)obj.geometry.dispose()}
  });
}

function floatingLeaves(k,clock){
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  material.onBeforeCompile=s=>{
    s.uniforms.uTime=clock;
    s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',[
      '#include <begin_vertex>',
      'float t=.364*uTime+position.z*.58+position.x*.981;',
      'transformed.x+=.111*cos(t)+.054*sin(t*1.82);',
      'transformed.z+=.122*sin(t*.82);'
    ].join('\n'));
  };
  const batch=faces(),rng=randomStream(82061);
  const colours=['#b2ab6a','#859449','#bb9d54','#797e3d','#caba87','#c3b567'];
  for(let i=0;i<171;i++){
    const x=POND+(rng()-.5)*LONG*1.93;
    const z=mix(bankAt(x,-1),bankAt(x,1),.05+rng()*.909);
    if(ledge(x,z))continue;
    const a=rng()*TAU,w=.007+rng()*.011,d=w*(1.944+rng()*1.166);
    const pt=(r,s)=>[x+w*cos(a)*r+d*sin(a)*s,WATER+.005+.003*abs(r),z+w*sin(a)*r-d*cos(a)*s];
    batch.quad(pt(0,-1),pt(-1,-.146),pt(0,1),pt(1,-.147),tint(colours,rng));
  }
  const leaves=k.add(new T.Mesh(batch.geometry(),material));
  leaves.name='澄池 · 随波落叶';
}

function koi(k,clock,random) {
  const shoal=faces();
  const orange='#d8763d',cream='#dac388',wine='#a24b24';
  const sections=[[-.25,.015],[-.146,.039],[-.048,.078],[.047,.09],[.145,.072],[.21,.028],[.219,.006]];
  const point=(i,j)=>[sections[i][0],sections[i][1]*.263*sin(j*PI/4),sections[i][1]*cos(j*PI/4)];
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<8;j++) {
    const tint=i===4?wine:(i===1||i===3&&j<4)?cream:orange;
    shoal.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),tint);
  }
  for(const s of sides) {
    shoal.tri([-.22,0,0],[-.387,.002,s*.084],[-.317,0,0],cream);
    shoal.tri([.059,0,.062*s],[-.063,0,.059*s],[-.03,.003,.131*s],orange);
    shoal.tri([.153,.013,.037*s],[.167,.012,.028*s],[.175,.013,.038*s],'#382c24');
  }
  const places=[[-103.43,-163.87,2.27,.716],[-109,-159,2.58,.797],[-92.62,-161.69,1.045,1.39],[-119.54,-163.55,1.35,.66]];
  const school=[];
  for(const [x,z,a,b] of places)for(let i=0;i<3;i++)school.push({
    x,z,a:a*(.45+random()*.66),b:b*(.55+random()*.75),t:random()*TAU,
    omega:(.24+random()*.183)*(i===0?-1:1),size:.593+random()*.301
  });
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.412,depthWrite:false});
  material.onBeforeCompile=s=>{
    s.uniforms.uTime=clock;
    s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.z+=.102*smoothstep(.0,.38,-position.x)*sin(uTime*8.9+position.x*11.8+instanceMatrix[3].x);
    `);
  };
  const fish=k.add(new T.InstancedMesh(shoal.geometry(),material,school.length));
  fish.name='澄池 · 锦鲤';
  fish.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const dummy=new T.Object3D();
  const swim=time=>{
    material.color.setScalar(.59-.47*(k.night||0));
    for(let i=0;i<school.length;i++) {
      const f=school[i],a=f.t+time*f.omega;
      dummy.position.set(f.x+f.a*cos(a),WATER+.012+i*.0001,f.z+f.b*sin(a));
      dummy.rotation.y=Math.atan2(-f.b*cos(a)*f.omega,-f.a*sin(a)*f.omega);
      dummy.scale.setScalar(f.size);
      dummy.scale.y*=.466;
      dummy.updateMatrix();
      fish.setMatrixAt(i,dummy.matrix);
    }
    fish.instanceMatrix.needsUpdate=true;
  };
  swim(0);
  fish.boundingSphere=new T.Sphere(new T.Vector3(POND,0,Z),LONG+1);
  k.anim(swim);
}



// One low-cost translucent batch keeps the masonry and furniture grounded
// in the shadow between the two tall buildings.
function contactSpots(k,first) {
  const points=[],colors=[],indices=[];
  function spot(x,z,rx,rz,strength,h=.023) {
    const center=points.length/3;
    points.push(x,h,z); colors.push(.012,.014,.026,strength);
    const n=12;
    for(let ring=0;ring<2;ring++) {
      const r=ring===0?.517:1;
      for(let i=0;i<n;i++) {
        const a=TAU*i/n;
        points.push(x+rx*r*cos(a),h,z+rz*r*sin(a));
        colors.push(.012,.014,.026,ring===0?strength*.442:0);
        const j=center+1+i,l=center+1+(i+1)%n;
        if(ring===0)indices.push(center,l,j);
        else indices.push(j,l,l+n,j,l+n,j+n);
      }
    }
  }
  for(let i=first;i<k.obstacles.length;i++) {
    const o=k.obstacles[i];
    if(o.water||o.bottom>.05)continue;
    if(o.r) {
      if(o.r<.113)continue;
      if(o.top<1.4) {
        spot(o.x,o.z,o.r*2.59,o.r*2.51,.333,.029);
        continue;
      }
      spot(o.x,o.z,o.r*4.75,o.r*4.75,.368,abs(o.x-PAVILION)<2.3&&abs(o.z-PAV_Z)<2.2?.056:.026);
    } else {
      const w=o.x2-o.x1,d=o.z2-o.z1;
      if(w<.246||d<.246)continue;
      spot(o.x,o.z,.77*w+.436,.77*d+.436,.419);
    }
  }
  for(const sign of sides) {
    spot(GATE,Z+2.659*sign,1.27,1.14,.346);
    for(const dx of [-4.702,.31])spot(GATE+dx,Z+5.97*sign,4.02,2.014,.292);
  }
  spot(SCROLL,-162,1.77,3.2,.306);
  spot(-84.747,-158.583,1.147,1.494,.338,.03);
  for(const [x,z,rx,rz,s] of [[-98,-161.75,2.986,6.526,.647],[-90,-164.395,2.109,4.833,.439],
      [-85.461,-164.765,3.214,1.968,.51],[-125.25,-159.34,3.923,3.973,.58],
      [-128.66,-163.08,2.338,1.595,.582],[-129.861,-163.332,3.129,3.826,.389],
      [PAVILION,PAV_Z,2.793,2.139,.57],[-85.724,-157.481,3.225,1.721,.4],
      [-91.563,-157.138,4.276,1.876,.416],[-94.071,-167.061,3.488,1.292,.329]])
    spot(x,z,rx,rz,s,.027);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(indices);
  const o=k.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true})));
  o.renderOrder=-2;o.name='澄池 · 林下';
}

export function buildGarden(k) {
  const first=k.obstacles.length;
  const random=randomStream(1935),clock={value:0};
  const stone=faces(),rocks=faces(),grass=faces(),wood=faces(),canopy=leafSprays(k,clock);
  oldGate(k,stone);
  pavilion(k,stone,wood);
  crossings(k,wood,random);
  waterCollisions(k);
  shore(k,rocks,grass,randomStream(47191));
  memorial(k,stone,grass,random);
  westGarden(k,rocks,grass,randomStream(3201));
  gardenPlanting(k,stone,grass,canopy,random);
  splitStone(k,rocks);
  textured(k,'澄池 · 铺地与老门',stone);
  decking(k,wood);
  grass.build(k,'澄池 · 沿岸',false);
  canopy.finish();
  contactSpots(k,first);
  k.anim(t=>{clock.value=t});
  pond(k,clock);
  floatingLeaves(k,clock);
  koi(k,clock,random);
}
