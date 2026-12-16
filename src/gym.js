import * as T from 'three';
import {canvas, textureFor, randomStream} from './kit.js';
import {makeLift} from './museum.js';

// 图强体育馆. The rooms are loaded independently, with their own exit and lift.
// The training hall and the gym use different flooring, ceiling and wall systems.
const pi=Math.PI, half=pi/2, sides=[-1,1];
const bone='#fbfaf0', ink='#273347', chrome='#9cadb8', chalk='#fefdee';
const red='#b82b26', gold='#fcbc44', navy='#163861';
const courtX=8.45;
const names=['','体育馆大厅','乒乓球房','羽毛球 · 篮球馆'];
const liftX=3.6,liftReveal=2.188;

function art(c,w,h,W,H){
  c.scale(w/W,h/H);
  c.lineJoin='round';c.lineCap='round';c.textBaseline='middle';
  const fill=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  const line=(color,t,...points)=>{
    c.strokeStyle=color;c.lineWidth=t;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  };
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()};
  const word=(x,y,size,str,color=bone,align='center',font='"Microsoft YaHei",sans-serif',weight=800)=>{
    c.textAlign=align;c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.fillText(str,x,y);
  };
  return {fill,line,dot,word};
}

// Bright ceiling panels share one unlit mesh even inside local transforms.
function ceilingLights(k) {
  const faces=[];
  return {
    panel(x,y,z,w,d){
      const matrix=k.getMatrix();
      for(const [a,b] of [[-1,-1],[1,1],[-1,1],[-1,-1],[1,-1],[1,1]]){
        const p=new T.Vector3(x+a*w/2,y,z+b*d/2).applyMatrix4(matrix);
        faces.push(p.x,p.y,p.z);
      }
    },
    bake(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(faces,3));
      const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:'#faffff'}));
      mesh.name='顶灯';k.add(mesh);
    }
  };
}
function pane(k,x,y,z,w,h,opacity=.18,ry=0) {
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhongMaterial({
    color:'#bfe9fd',specular:'#fff',shininess:45,side:T.DoubleSide,
    transparent:true,opacity,depthWrite:false
  }));
  mesh.position.set(x,y,z);mesh.rotation.y=ry;k.add(mesh);
}
function luminous(k,x,y,z,w,h,draw,res=1024) {
  const map=textureFor(canvas(res,Math.round(res*h/w),draw));
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  mesh.position.set(x,y,z);k.add(mesh);
}

// The soft contact shading on the floors is baked into the finish. This keeps
// tables, open benches and casters grounded when dynamic shadows are disabled.
function contact(c,x,y,w,h,amount=.35) {
  c.save();c.translate(x,y);c.scale(w*.5,h*.5);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(20,20,35,'+amount+')');
  g.addColorStop(.53,'rgba(18,25,39,'+amount*.61+')');
  g.addColorStop(1,'rgba(18,25,39,0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function paintedLines(c) {
  const line=(...pts)=>{c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()};
  const ring=(x,z,r,a=0,b=pi*2)=>{c.beginPath();c.arc(x,z,r,a,b);c.stroke()};
  c.lineJoin='round';
  for(const hand of sides) {
    c.save();c.translate(hand*courtX,0);
    c.strokeStyle=hand===1?'rgba(164,76,39,.59)':'#fffdf5';c.lineWidth=.052;
    c.strokeRect(-7.5,-14,15,28);line(-7.66,0,7.66,0);ring(0,0,1.8);
    for(const end of sides) {
      c.save();c.scale(1,end);
      c.strokeRect(-2.45,-14,4.9,5.8);ring(0,-8.2,1.8,0,pi);
      c.setLineDash([.28,.21]);ring(0,-8.2,1.8,pi,2*pi);c.setLineDash([]);
      ring(0,-12.425,1.25,0,pi);
      const a=Math.acos(6.6/6.75),z=-12.425+Math.sin(a)*6.75;
      ring(0,-12.425,6.75,a,pi-a);
      for(const u of sides){
        line(u*6.6,-14,u*6.6,z);line(u*1.25,-12.425,u*1.25,-12.8);
        for(const offset of [1.75,2.6,3,3.85,4.7])line(u*2.45,-14+offset,u*2.57,-14+offset);
      }
      c.restore();
    }
    c.restore();
  }
  for(const z of [-11.1,-3.7,3.7,11.1]){
    c.save();c.translate(courtX,z);c.strokeStyle='#fffdf8';c.lineWidth=.046;
    c.strokeRect(-6.7,-3.05,13.4,6.1);
    for(const s of sides) {
      line(-6.7,s*2.59,6.7,s*2.59);
      line(s*5.94,-3.05,s*5.94,3.05);line(s*1.98,-3.05,s*1.98,3.05);
      line(s*1.98,0,s*6.7,0);
    }
    c.restore();
  }
}
function floorSurface(k,f,w,d){
  const rand=randomStream(1904+f),size=f===3?2048:1536;
  const map=textureFor(canvas(size,size,(c,W,H)=>{
    c.scale(W/w,H/d);c.translate(w/2,d/2);
    if(f===3) {
      c.fillStyle='#b07b46';c.fillRect(-w/2,-d/2,w,d);
      for(let z=-d/2;z<d/2;z+=.118) {
        for(let x=-w/2-rand()*2;x<w/2;){
          const len=.94+rand()*1.26,l=rand()*16;
          c.fillStyle='rgb('+(210+l)+','+(156+l)+','+(90+l)+')';
          c.fillRect(x,z,len-.007,.115);
          c.fillStyle='rgba(255,255,205,.31)';c.fillRect(x,z,len,.009);
          for(let i=0;i<4;i++){
            c.fillStyle=rand()>.5?'rgba(242,224,195,.12)':'rgba(134,71,33,.15)';
            c.fillRect(x+rand()*len*.31,z+.01+rand()*.09,len*(.2+rand()*.48),rand()*.016);
          }
          x+=len;
        }
      }
      for(const side of sides){
        c.fillStyle='#979895';c.fillRect(-w/2,side>0?d/2-1.18:-d/2,w,1.18);
        c.fillRect(side>0?w/2-1.28:-w/2,-d/2,1.28,d);
      }
      paintedLines(c);
      for(let i=0;i<1150;i++){
        c.beginPath();c.arc((rand()-.5)*33,(rand()-.5)*31,rand()*.22+.02,0,.86);
        c.strokeStyle=rand()>.5?'rgba(240,212,160,.19)':'rgba(56,44,19,.15)';
        c.lineWidth=.01+.02*rand();c.stroke();
      }
      for(const z of [-11.1,-3.7,3.7,11.1])contact(c,courtX,z,.7,8,.14);
    } else if(f===2){
      c.fillStyle='#4982ab';c.fillRect(-w/2,-d/2,w,d);
      for(let i=-w/2;i<w/2;i+=1.5){
        c.fillStyle='rgba(84,167,193,'+rand()*.145+')';c.fillRect(i,-d/2,1.5,d);
        c.fillStyle='#417997';c.fillRect(i,-d/2,.012,d);
      }
      for(let i=0;i<2200;i++) {
        c.fillStyle=i%2?'#b8dcff22':'#33547f33';
        c.fillRect(rand()*w-w/2,rand()*d-d/2,.075*rand(),.022);
      }
      for(let j=0;j<8;j++)for(let i=-2;i<=2;i++){
        const x=w*((j+.5)/8-.5),z=i*d/5;
        const light=c.createRadialGradient(x,z,0,x,z,3.51);
        light.addColorStop(0,'#acd9ef1d');light.addColorStop(1,'#acd9ef00');
        c.fillStyle=light;c.fillRect(x-3.51,z-3.51,7.02,7.02);
      }
    } else {
      c.fillStyle='#948676';c.fillRect(-w/2,-d/2,w,d);
      for(let i=-w/2;i<w/2;i+=.8)for(let j=-d/2;j<d/2;j+=.8){
        const l=rand()*9;
        c.fillStyle='rgb('+(192+l)+','+(187+l)+','+(176+l)+')';c.fillRect(i,j,.791,.791);
        c.fillStyle='#f8f1df99';c.fillRect(i,j,.79,.012);
      }
      for(let i=0;i<35500;i++){
        c.fillStyle=i%3?'#faedd839':'#77584a38';
        c.fillRect((rand()-.5)*w,(rand()-.5)*d,.02*rand()+.006,.018*rand()+.006);
      }
      for(const side of sides){
        const x0=side>0?6:-w/2, x1=x0+12;
        c.fillStyle='#a46e48';c.fillRect(x0,-12,12,24);
        for(let x=x0;x<x1;x+=.16){
          for(let z=-12-rand();z<12;z+=1.45){
            const l=rand()*17;
            c.fillStyle='rgb('+(202+l)+','+(158+l)+','+(109+l)+')';
            c.fillRect(x,z,.154,1.441);
            c.fillStyle='rgba(239,216,177,.18)';c.fillRect(x+.009,z,.022,1.4);
          }
        }
      }
      for(const s of sides){
        c.fillStyle='#4d5c60';c.fillRect(s*2.55-.105,-d/2,.21,d);
        c.fillStyle='#d6ae60';c.fillRect(s*2.55-.015,-d/2,.03,d);
      }
    }
    for(const o of k.obstacles){
      if(o.bottom>.05||o.top<.1)continue;
      const a=o.x2-o.x1,b=o.z2-o.z1,scale=f===2?.84:1;
      contact(c,o.x,o.z,(a+.8)*1.45,(b+.8)*1.45,.34*scale);
      contact(c,o.x,o.z,a*1.45+.18,b*1.45+.18,.24*scale);
    }
    for(let i=0;i<24;i++){
      c.strokeStyle='rgba(31,27,40,'+(.08/(i+1)**.65)+')';c.lineWidth=.06*(i+1);c.strokeRect(-w/2,-d/2,w,d);
    }
  }));
  map.anisotropy=8;
  const material=new T.MeshLambertMaterial({map});
  if(f!==2){
    // Analytic broad reflections in the varnish. Project a mirrored view ray
    // onto the walls, display and light grid without re-rendering the world.
    material.customProgramCacheKey=()=>'gym-floor-'+f;
    material.onBeforeCompile=s=>{
      s.uniforms.hall={value:new T.Vector3(w/2,f===3?10.2:3.95,d/2)};
      s.fragmentShader='uniform vec3 hall;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
        'vec3 floorPos = vec3(2.*vMapUv.x-1.,0.,1.-2.*vMapUv.y)*hall;',
        'vec3 ray = normalize((floorPos-cameraPosition)*vec3(1.,-1.,1.));',
        'vec3 span = (hall-sign(ray)*floorPos)/max(abs(ray),vec3(.0001));',
        'float hit = min(span.x,min(span.y,span.z));',
        'vec3 pt = floorPos+hit*ray;',
        'vec3 tint = mix(vec3(.38,.21,.14),vec3(.62,.72,.78),smoothstep(1.65,5.5,pt.y));',
        'float shine = pow(1.-ray.y,2.)*.235+.035;',
        'if (span.y==hit) {',
        '  vec2 cell=fract(pt.xz/'+(f===3?'vec2(4.4,5.)':'vec2(3.2,3.2)')+'+.5)-.5;',
        '  float lit=exp(-dot(cell,cell*vec2(170.,28.)));',
        '  float falloff=min(hall.x-abs(pt.x),hall.z-abs(pt.z));',
        '  tint = mix(tint,vec3(.29,.30,.32)+vec3(.81,.96,1.)*lit*.98,smoothstep(0.,3.,falloff));',
        '} else if (span.z==hit && pt.z<0.) {',
        '  vec2 frame=abs(pt.xy-vec2(0.,'+(f===3?'2.88':'1.85')+'));',
        '  float display=(1.-smoothstep(3.7,4.9,frame.x))*(1.-smoothstep(1.7,2.46,frame.y));',
        '  tint=mix(tint,'+(f===3?'vec3(.09,.33,.74)':'vec3(.53,.15,.065)')+',display);',
        '  float shade=smoothstep(3.5,4.65,pt.y)*(1.-smoothstep(2.,3.2,abs(abs(pt.x)-8.65)));',
        '  tint=mix(tint,vec3(.015,.094,.071),shade);',
        '}',
        'outgoingLight=mix(outgoingLight,tint,shine);',
        '#include <opaque_fragment>'
      ].join('\n'));
    };
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w+.08,d+.08),material);
  mesh.rotation.x=-half;mesh.receiveShadow=true;mesh.name=names[f]+'地面';k.add(mesh);
}


// Facing the interior along local +Z.
function frame(k,x,y,z,w,h,t,d,c) {
  for(const side of sides){
    k.box(x+side*(w-t)/2,y,z,t,h,d,c);
    k.box(x,y+side*(h-t)/2,z,w-2*t,t,d,c);
  }
}
function exitDoor(k,x,z,wide=true){
  const w=wide?2.4:1.86,h=wide?2.45:2.3;
  k.box(x,h/2,z,w+.19,h+.13,.16,'#6b7778');
  for(const side of sides){
    const a=x+side*w*.25;
    k.box(a,h/2,z+.088,w*.5-.019,h,.04,wide?'#dae4df':'#9abaaf');
    k.box(a,.134,z+.12,w*.5-.02,.26,.025,chrome);
    frame(k,a,h*.72,z+.132,w*.5-.27,h*.32,.052,.03,chrome);
    k.plane(a,h*.72,z+.127,w*.5-.306,h*.32-.06,'#587985');
    k.box(a,1.03,z+.169,w*.42,.066,.068,'#526271');
    k.box(x+side*.17,1.16,z+.193,.029,.31,.045,'#e3e4df');
    k.box(a+side*.21,h-.054,z+.179,.24,.069,.056,chrome);
  }
  k.box(x,h+.25,z+.055,.68,.27,.117,'#223831');
  luminous(k,x,h+.25,z+.116,.615,.22,(c,W,H)=>{
    const {fill,line,dot,word}=art(c,W,H,300,108);
    fill(0,0,300,108,'#00704a');word(179,55,47,'安全出口','#d8ffd9');
    dot(45,22,9,bone);line(bone,9,15,49,28,35,43,36,56,49,70,50);
    line(bone,10,43,35,32,59,55,65,59,87);line(bone,9,32,59,25,76,13,83);
  },256);
  k.rect(x,z+.03,w+.19,.28,h+.11);
}
function wayfinding(c,W,H){
  const {fill,word}=art(c,W,H,260,520);
  fill(0,0,260,520,'#edeee9');fill(0,0,260,105,navy);
  word(130,56,31,'图强体育馆');
  for(let i=0;i<3;i++){
    const y=168+116*i;
    fill(14,y-33,62,66,['#b54439','#216b8e','#37786f'][i]);
    word(45,y+1,41,3-i);word(89,y,22,names[3-i],navy,'left');fill(12,y+55,236,1,chrome);
  }
}
// The right edge of the foyer is a partition at x=6. Keep the whole landing
// between that return and the exit, including the full slide of each leaf.
function walls(k,f,w,d,h){
  const plaster=f===1?'#ebeae1':'#d7d1c3';
  function pane(left,right){
    const span=right-left,mid=(left+right)*.5;
    k.box(mid,h/2,-.127,span,h,.254,plaster);
    k.rect(mid,-.04,span,.26,h);
    k.box(mid,.07,.031,span,.14,.082,f===3?'#78533b':'#566568');
    if(f===1){
      k.box(mid,.52,.016,span,.75,.045,'#d5cbb9');
      k.box(mid,.93,.04,span,.07,.075,'#866a50');
      for(let i=left+.11;i<right;i+=1.6)k.box(i,.518,.047,.014,.74,.012,'#c0b29c');
      return;
    }
    const n=Math.ceil(span/(f===2?2:2.5)),pitch=span/n;
    for(let i=0;i<n;i++){
      const x=left+(i+.5)*pitch;
      if(f===2){
        k.sign(x,2,.012,pitch,3.98,laminate,{res:512});
      }else{
        k.sign(x,1.7,.015,pitch,3.3,oakSlats,{res:512});
        k.sign(x,5.68,.012,pitch,4.66,whiteSlats,{res:576});
        k.sign(x,10.34,.012,pitch,4.66,whiteSlats,{res:576});
      }
    }
    if(f===3)k.box(mid,3.35,.026,span,.037,.04,'#936f51');
  }
  for(const [x,z,a,len] of [[0,-d/2,0,w],[0,d/2,pi,w],[-w/2,0,half,d],[w/2,0,-half,d]]){
    k.local(x,0,z,a,()=>{
      if(a!==pi){pane(-len*.5-.125,len*.5+.125);return}
      pane(-len*.5-.125,-liftX-liftReveal);
      pane(-liftX+liftReveal,len*.5+.125);
      // Carry the acoustic lining across the top of the opening. The 3F
      // sports hall is much taller than the enclosed entry below its windows.
      k.box(-liftX,(h+3.70)/2,-.127,liftReveal*2,h-3.70,.254,plaster);
      k.rect(-liftX,-.04,liftReveal*2,.26,h-3.70,3.70);
      k.box(-liftX,3.734,.125,4.452,.051,.171,chrome);
      if(f===3)for(const s of sides){
        k.sign(-liftX+s*liftReveal/2,5.89,.012,liftReveal,4.26,whiteSlats,{res:576});
        k.sign(-liftX+s*liftReveal/2,10.34,.012,liftReveal,4.66,whiteSlats,{res:576});
      }
    });
  }
  k.local(0,0,d/2,pi,()=>exitDoor(k,0,.026));
}
function laminate(c,w,h){
  const rand=randomStream(83);
  c.fillStyle='#e8cdb0';c.fillRect(0,0,w,h);
  for(let i=0;i<850;i++){
    c.fillStyle=rand()<.5?'#ffe8d429':'#8d642612';
    c.fillRect(rand()*w*.5,rand()*h,rand()*w,rand()*1.38);
  }
  c.fillStyle='#ba987d';c.fillRect(0,0,1.7,h);
  for(let i=0;i<=5;i++)c.fillRect(0,h*i/5,w,1.4);
}
function acoustic(c,w,h,dark){
  const rand=randomStream(190);
  c.fillStyle=dark?'#d1a268':'#edeae0';c.fillRect(0,0,w,h);
  const n=Math.round(w/h*(dark?132:186));
  for(let i=0;i<n;i++){
    const x=i*w/n;
    c.fillStyle=dark?'#674927ac':'#64605c79';c.fillRect(x,0,.86,h);
    c.fillStyle=dark?'#fff3bb73':'#fff8e3b0';c.fillRect(x+1,0,.78,h);
    c.fillStyle='rgba(121,80,52,'+rand()*.13+')';c.fillRect(x+1,0,w/n-.8,h);
  }
  c.fillStyle=dark?'#724a29':'#b9b3a7';c.fillRect(0,0,1.24,h);c.fillRect(0,0,w,1.36);
}
function whiteSlats(c,w,h){acoustic(c,w,h,false)}
function oakSlats(c,w,h){acoustic(c,w,h,true)}

function clock(k,x,y,z,r){
  k.cyl(x,y,z,r,r,.084,ink,36,0,half);
  k.sign(x,y,z+.046,1.95*r,1.95*r,(c,w,h)=>{
    const {line,dot,word}=art(c,w,h,300,300);
    dot(150,150,150,'#aebac1');dot(150,150,143,bone);
    for(let i=0;i<60;i++){
      const x=Math.sin(i*pi/30),y=-Math.cos(i*pi/30),v=i%5?128:120;
      line(ink,i%5?1.6:4.4,150+x*136,150+y*136,150+x*v,150+y*v);
      if(!(i%5))word(150+x*103,150+y*103,24,i/5||12,ink);
    }
    line(ink,8,150,150,164,225);line(ink,6,150,150,51,207);dot(150,150,8,ink);
  },{bg:null,res:384});
  const arm=new T.Mesh(new T.BoxGeometry(r*.018,r*1.08,.007).translate(0,r*.34,0),new T.MeshBasicMaterial({color:red}));
  arm.position.set(x,y,z+.056);k.add(arm);k.anim(t=>{arm.rotation.z=-Math.floor(t)*pi/30});
}

function curtains(k,x,y,z,w,h,deepBlue=false){
  const col=deepBlue?['#163553','#224563','#346084']:['#123832','#184740','#236052'];
  k.box(x,y,z,w,h,.096,col[0]);
  const n=Math.ceil(w/.166),step=w/n;
  for(let i=0;i<n;i++){
    const a=x-w/2+step*(i+.5),flounce=Math.sin(i*.51)*.019;
    k.box(a-step*.12,y+flounce,z+.083,step*.76,h+flounce,.09,col[i%3?1:2],-.53);
    k.box(a+step*.19,y+flounce,z+.085,step*.47,h+flounce,.075,col[0],.61);
  }
  k.box(x,y+h/2+.03,z+.047,w+.14,.074,.205,chrome);
  k.box(x,y+h/2+.055,z+.157,w+.15,.023,.036,bone);
}
function airUnit(k,x,z){
  k.box(x,.975,z,.65,1.95,.48,bone);
  k.box(x,.105,z,.669,.21,.525,'#cbcfc7');
  k.box(x,1.548,z+.245,.536,.582,.025,'#5c6a74');
  for(let i=0;i<13;i++)k.box(x,1.293+.043*i,z+.279,.534,.025,.065,'#bdc6c5',0,-.34);
  for(let i=0;i<26;i++)k.box(x,.29+.019*i,z+.247,.513,.008,.018,'#b8bfbd');
  k.box(x,1.12,z+.267,.168,.051,.029,ink);
  k.box(x+.052,1.12,z+.284,.03,.016,.012,'#67d584');
  k.beam(x+.26,.28,z,x+.47,.28,z-.08,.029,bone);
  k.beam(x+.47,.28,z-.08,x+.47,.04,z-.08,.029,bone);
  k.rect(x,z,.67,.55,1.95);
}
function water(k,x,y,z,color='#2c78b8'){
  k.cyl(x,y+.086,z,.039,.039,.17,'#c7e5ea',10);
  k.cyl(x,y+.181,z,.016,.039,.026,'#e6f3f1',10);
  k.cyl(x,y+.202,z,.018,.018,.025,color,10);
  k.cyl(x,y+.087,z,.04,.04,.064,color,10);
  k.cyl(x,y+.094,z,.041,.041,.014,bone,10);
}


function archedRoof(k,lights){
  const steel='#d5d6c9',shadow='#81888b',width=38.1;
  const crown=x=>12.57-.0102*x*x;
  // White acoustic rafts, slender steel web trusses and longitudinal bracing.
  for(let i=0;i<34;i++){
    const x=(i-16.5)*width/34,y=crown(x),slope=-.0204*x;
    const pitch=Math.atan(slope),span=width/34/Math.cos(pitch);
    k.local(x,y,0,half,()=>{
      k.plane(0,0,0,36.09,span+.018,'#858787',0,half-pitch);
      k.plane(0,-.076,0,36.08,span*.535,'#f1f1e6',0,half-pitch);
    });
    if(i%2===0)k.box(x,y-.167,0,.074,.115,36,steel);
  }
  for(let row=-4;row<=4;row++){
    const z=row*4.18;
    for(let i=0;i<=16;i++){
      const x=-19+i*38/16,y=crown(x),next=x+38/16;
      k.box(x,y-1.254,z,.172,.147,.23,shadow);
      if(i<16){
        k.beam(x,y-1.23,z,next,crown(next)-1.23,z,.048,steel,6);
        for(const s of sides){
          const a=z+s*.57;
          k.beam(x,y-.216,a,next,crown(next)-.216,a,.05,steel,6);
          k.beam(x,y-1.23,z,x,y-.216,a,.032,steel,5);
          k.beam(x,y-1.23,z,next,crown(next)-.216,a,.031,steel,5);
        }
      }
      if(row<4&&i%2===0)k.beam(x,y-1.23,z,x,y-1.23,z+4.18,.035,steel,6);
    }
    if(row%2===0)continue;
    for(let i=-3;i<=3;i++){
      const x=i*4.4,y=crown(x)-1.46;
      k.beam(x,y+.12,z,x,y-.48,z,.027,shadow);
      k.cyl(x,y-.48,z,.125,.267,.18,'#455664');
      k.cyl(x,y-.575,z,.262,.244,.05,chrome);
      lights.panel(x,y-.604,z,.343,.343);
    }
  }
  for(const z of [-16.82,-12.35,1.4]){
    const count=z===-16.82?14:18,span=count*.98;
    const y=z===-16.82?7.51:9.3,shade='#2d3138';
    for(const v of [0,.188])k.box(0,y+v,z,span+.04,.04,.048,shade);
    for(let i=0;i<=count;i++){
      const x=-span/2+i*.98;
      k.box(x,y+.091,z,.032,.207,.032,shade);
      if(i%6===0 || i===count){
        k.beam(x,y+.15,z,x,crown(x)-.1,z,.021,shade);
        k.box(x,y+.36,z,.58,.22,.31,shade);
      }
      if(i===count)break;
      const X=x+.49;
      k.box(X,y-.108,z,.175,.19,.126,shade);
      k.cyl(X,y-.255,z+.04,.095,.118,.251,shade,10,0,-.34);
      k.cyl(X,y-.382,z+.086,.092,.091,.027,'#788ba0',10,0,-.34);
      if(i%4===1){
        k.box(X+.42,y-.239,z,.29,.366,.294,shade,0,-.32);
        k.box(X+.42,y-.431,z+.061,.249,.043,.236,'#b2bec4',0,-.32);
      }
    }
  }
}
function scoreboard(c,W,H){
  const {fill,line,word}=art(c,W,H,1400,740);
  const g=c.createLinearGradient(0,0,1250,700);
  g.addColorStop(0,'#133859');g.addColorStop(.62,'#072649');g.addColorStop(1,'#12395d');
  fill(0,0,1400,740,g);
  for(let i=0;i<14;i++)line('#5795b722',5,i*134-300,740,i*134+120,0);
  fill(0,0,1400,102,'#146a8b');word(700,54,52,'长 郡 中 学    ·    篮 球 训 练 赛');
  fill(36,143,371,95,'#992f36');fill(993,143,371,95,'#1c65b0');
  word(221,192,55,'红  队');word(1178,192,55,'蓝  队');
  for(const x of [36,993]){
    fill(x,254,371,242,'#071722');
    for(let j=0;j<5;j++)fill(x+34+j*65,542,43,23,j<(x===36?2:3)?'#ffb638':'#3f5164');
  }
  word(221,384,220,'46','#ffcf58');word(1178,384,220,'44','#ffcf58');
  word(700,207,54,'第 四 节','#9fe1f8');
  fill(444,267,512,200,'#061627');word(700,374,155,'02:29','#78ffab');
  word(700,548,48,'暂   停','#f0f6ff');
  fill(0,619,1400,121,'#12334a');word(700,679,45,'朴  实  沉  毅','#fce3a0');
  for(let i=0;i<740;i+=5)fill(0,i,1400,1,'#07121e4a');
}
function endWall(k,end){
  k.local(0,0,18*end,end===1?pi:0,()=>{
    for(const s of sides){
      const x=s*8.96;
      k.box(x,6.17,.056,5.77,5.23,.074,'#807b70');
      for(const y of [4.88,7.48])curtains(k,x,y,.206,5.54,2.47);
      k.box(x,6.17,.395,5.72,.061,.075,'#d2bb95');
      k.box(x,3.54,.102,5.83,.073,.222,'#b6a382');
      // A hanging cluster on a canted yoke.
      for(let i=0;i<4;i++){
        k.box(s*13.46,7.61-.39*i,.484+.068*i,.67,.392,.62,'#24282c',0,.12+.041*i);
        k.box(s*13.46,7.603-.39*i,.798+.068*i,.59,.303,.031,'#3b454e',0,.12+.041*i);
      }
      k.box(s*13.46,8.1,.298,.18,.92,.092,'#454b54');
    }
    if(end===-1){
      k.box(0,2.928,.147,8.47,4.85,.204,'#e6dacc');
      k.box(0,2.89,.277,8.14,4.58,.143,ink);
      luminous(k,0,2.89,.357,7.99,4.415,scoreboard,1280);
      k.box(0,.35,.208,8.2,.45,.334,'#795137');
      k.rect(0,.183,8.5,.395,5.36);
      k.box(0,6.162,.374,12.6,1.013,.043,'#922824');
      k.sign(0,6.164,.402,12.56,.99,'长沙市长郡中学校园篮球联赛',{bg:'#ca3428',fg:'#fff7df',tracking:.38,res:1200});
      for(const x of [-4.56,4.56]) {
        k.box(x,1.372,.193,.712,2.58,.181,'#987752');
        k.box(x,1.37,.291,.633,2.457,.046,'#b78555');
        k.box(x,1.098,.331,.099,.252,.07,'#bdc7c3');
      }
    } else {
      k.sign(0,6.48,.107,11.67,1.21,'朴 实 沉 毅',{font:'STXingkai',bg:null,fg:'#a92121',tracking:.41,res:1024});
      clock(k,0,4.46,.137,.66);
      k.sign(0,3.088,.075,1.81,.239,'图 强 体 育 馆',{bg:null,fg:ink,res:256});
      k.box(3.52,1.74,.098,2.44,1.44,.136,'#a59172');
      k.sign(3.52,1.74,.175,2.34,1.34,practiceBoard,{res:640});
    }
  });
}
function practiceBoard(c,w,h){
  const {fill,word,line,dot}=art(c,w,h,720,410);
  fill(0,0,720,410,'#205249');
  word(360,48,42,'半场配合   ·   底线穿插',bone);
  line('#a9b9ad',2,28,81,692,81);
  line(bone,3,45,354,45,116,403,116,403,354,45,354);
  line(bone,3,164,116,164,257,282,257,282,116);
  c.strokeStyle=bone;c.lineWidth=3;
  c.beginPath();c.arc(223,157,149,0,pi);c.stroke();
  c.beginPath();c.arc(223,257,42,0,pi*2);c.stroke();
  for(const [x,y,n] of [[224,317,1],[379,169,2],[69,148,3],[292,251,4],[172,194,5]]){
    dot(x,y,14,'#ffdc6d');word(x,y+1,19,n,navy);
  }
  c.setLineDash([10,8]);line('#f8d4cc',4,223,308,337,217,369,179);c.setLineDash([]);
  line('#f8d4cc',4,355,181,369,179,371,194);line('#f8d4cc',4,82,148,274,151,260,137);
  word(552,144,29,'先拉开，再切入','#ffc77b');
  word(552,220,29,'接球先看篮筐',bone);
  word(552,296,29,'传球后别停下',bone);
}
function basket(k,x,end){
  // The pivot of the blue mobile support is well behind the baseline.
  k.local(x,0,end*12.425,end>0?pi:0,()=>{
    const blue='#2a4668',arm='#a8c7d8',pad='#193457',white='#e3e7e5';
    k.box(0,.292,-4.036,1.498,.441,2.04,blue);
    k.box(0,.527,-4.03,1.49,.063,2.02,'#365576');
    for(const side of sides){
      for(const z of [-3.33,-4.78]){
        k.cyl(.64*side,.092,z,.086,.086,.109,ink,10,0,0,half);
        k.cyl(.695*side,.092,z,.045,.045,.027,chrome,10,0,0,half);
      }
      k.box(.674*side,.462,-4.13,.067,.852,1.56,pad,0,.055);
      k.beam(.448*side,.59,-4.68,.448*side,2.244,-3.18,.067,arm);
      k.beam(.448*side,.55,-4.18,.448*side,2.39,-3.15,.054,white);
      k.box(.4*side,1.4,-3.217,.122,1.918,.137,arm);
    }
    k.box(0,1.212,-3.09,.917,2.375,.58,pad);
    k.box(0,1.2,-2.789,.874,2.31,.034,blue);
    k.box(0,2.401,-3.09,.888,.092,.531,'#436186');
    k.sign(0,1.671,-2.766,.313,1.218,'长郡中学',{vertical:true,bg:null,fg:bone,res:384});
    k.sign(0,.548,-2.764,.422,.21,'图　强',{bg:null,fg:'#b8cfe3',res:140});
    for(const s of sides){
      const a=.274*s;
      k.beam(a,2.362,-3.202,a,3.094,-1.902,.076,arm,6);
      k.beam(a,2.65,-3.17,a,3.223,-1.902,.079,arm,6);
      k.beam(a,3.094,-1.902,a,3.046,-.413,.068,arm,6);
      k.beam(a,3.223,-1.902,a,3.203,-.408,.067,arm,6);
      for(let i=0;i<5;i++){
        const z=-3.132+i*.247,y=2.416+i*.132;
        k.beam(a,y,z,a,y+.255,z,.036,arm,5);
      }
      k.beam(a,3.205,-1.64,s*.757,3.787,-.441,.031,white);
      k.beam(a,3.205,-1.22,s*.787,3.17,-.441,.031,white);
    }
    k.box(0,3.16,-.526,.684,.251,.227,arm);
    k.box(0,3.13,-.367,.228,.179,.081,'#e27330');
    k.box(0,3.05,-.28,.18,.042,.168,'#cc5826');
    pane(k,0,3.425,-.379,1.769,1.014,.23);
    frame(k,0,3.425,-.375,1.8,1.05,.039,.063,white);
    frame(k,0,3.275,-.336,.59,.45,.04,.022,bone);
    k.box(0,2.905,-.375,1.86,.087,.093,pad);
    for(const s of sides)k.box(s*.887,3.111,-.375,.091,.419,.108,pad);
    k.box(0,4.209,-.62,.063,.793,.072,arm);
    k.box(0,4.52,-.618,.571,.41,.172,blue);
    k.sign(0,4.52,-.528,.496,.348,'24',{bg:'#172434',fg:'#ffac42',font:'Consolas',res:160});
    const xyz=(i,j)=>[Math.sin(i*pi/8)*[.226,.164,.128,.132][j],3.05-[0,.114,.226,.402][j],Math.cos(i*pi/8)*[.226,.164,.128,.132][j]];
    for(let i=0;i<16;i++){
      k.beam(...xyz(i,0),...xyz(i+1,0),.013,'#e45418',7);
      for(let j=0;j<3;j++){
        k.beam(...xyz(i,j),...xyz(i+.5,j+1),.0048,chalk,4);
        k.beam(...xyz(i,j),...xyz(i-.5,j+1),.0048,chalk,4);
      }
    }
    k.rect(0,-4.01,1.54,2.141,1.01);k.rect(0,-3.096,.956,.617,2.45);
    k.rect(0,-1.81,.71,2.42,.78,2.416);
    k.rect(0,-.38,1.91,.182,1.05,2.87);
  });
}


function stand(k,side){
  k.local(19*side,0,0,-side*half,()=>{
    k.box(0,3.416,1.31,35.98,.318,2.65,'#e5e3d9');
    k.box(0,3.21,2.566,35.95,.415,.215,'#e2d7c6');
    k.box(0,3.588,2.588,35.93,.158,.134,'#4b5c5e');
    k.rect(0,3*.44,35.95,2.72,1.63,3.04);
    for(let i=-13;i<=13;i++){
      const x=i*1.03;
      k.box(x,4.149,2.57,.039,1.052,.042,'#353e46');
      for(let n=1;n<5;n++)k.box(x+.206*n,4.118,2.57,.018,.96,.027,'#344047');
    }
    k.box(.46,4.682,2.575,27.96,.071,.086,'#803922');
    k.box(.46,4.526,2.57,27.96,.034,.032,'#344047');
    k.box(.46,4.271,2.57,27.96,.032,.034,'#344047');
    k.box(.46,3.819,2.57,27.96,.025,.034,'#344047');
    for(const sign of sides){
      const x=sign*6.65;
      // Retracted hardwood bleachers below the permanent gallery.
      for(let i=0;i<5;i++){
        const h=(i+1)*.326,z=2.012-.366*i;
        k.box(x,h/2,z,9.42,h,.361,i%2?'#c59754':'#d9aa5d');
        k.box(x,h-.023,z,9.48,.079,.413,'#e9bf77');
        k.box(x,h-.064,z+.187,9.45,.025,.025,'#856139');
        for(let j=-3;j<4;j++)k.box(x+j*1.29,h-.185,z+.182,.014,.237,.019,'#a2753d');
      }
      k.rect(x,1.129,9.51,2.257,1.64);
      for(let tier=0;tier<2;tier++){
        const y=3.609+tier*.33,z=1.66-tier*.841;
        k.box(x,y-.16,z,10.58,.32,.842,'#a29d93');
        k.box(x,y+.15,z,10.08,.083,.095,'#364048');
        for(let j=0;j<18;j++){
          const u=x+(j-8.5)*.55,col=j%5===1?'#c55e2c':'#df7636';
          k.box(u,y+.235,z,.068,.323,.071,'#475155');
          k.box(u,y+.428,z,.473,.084,.421,col);
          k.box(u,y+.595,z-.219,.475,.384,.069,col,0,-.141);
          k.box(u,y+.798,z-.25,.438,.053,.087,col);
          k.box(u,y+.687,z-.188,.196,.027,.022,'#9b4624');
        }
      }
    }
    for(const x of [-12.1,-7.05,-1.302,1.297,7.09,12.1]){
      k.box(x,5.668,.244,.383,4.626,.422,'#deddd1');
      k.box(x,1.62,.177,.348,3.24,.301,'#c69e68');
    }
    for(const x of [-9.58,-4.23,4.23,9.58]){
      k.box(x,5.683,.121,4.68,2.949,.148,'#63767f');
      k.box(x,5.66,.214,4.541,2.814,.069,'#98aeb3');
      for(let i=-2;i<=2;i++)k.box(x+i*.919,5.66,.266,.047,2.949,.065,'#d4d7ce');
      k.box(x,6.229,.286,4.555,.049,.061,bone);
      for(let i=0;i<7;i++)k.box(x,6.145-i*.236,.263,4.47,.112,.065,'#8098a1',0,-.43);
    }
    for(const x of [-14.64,0,14.64]){
      exitDoor(k,x,.038,false);
      if(x===0)continue;
      if(side*x<0){
        // The corner audio booth looks down on both courts.
        k.local(x,3.536,.082,0,()=>{
          k.box(0,1.228,1.224,4.032,2.493,2.382,'#e4dcca');
          k.box(0,1.55,2.428,3.73,1.571,.054,'#567584');
          k.box(0,1.38,2.465,3.64,1.16,.017,'#889b9b');
          k.box(-.48,1.299,2.48,.887,.931,.017,'#33434b');
          k.box(-.48,1.053,2.498,.611,.417,.017,'#14202a');
          k.box(-.48,1.036,2.516,.571,.379,.012,'#375674');
          k.box(.962,1.26,2.494,1.331,.051,.037,'#afc4c3',0,0,.36);
          k.box(0,1.799,2.491,3.7,.063,.043,bone);
          for(let j=-2;j<=2;j++)k.box(j*.909,1.551,2.501,.061,1.643,.08,bone);
          frame(k,0,1.548,2.529,3.79,1.657,.058,.062,bone);
          k.sign(0,.393,2.451,.73,.232,'音控室',{bg:'#d37770',fg:bone,res:256});
          for(const t of sides) {
            k.box(t*2.018,1.542,1.31,.025,1.493,1.884,'#78939d');
            k.box(t*2.04,1.542,1.31,.07,1.493,.064,bone);
          }
        });
      }else{
        k.box(x,4.897,.176,3.27,2.55,.218,'#c3cfcd');
        for(let i=0;i<15;i++)k.box(x,4.91+i*.072,.301,2.802,.036,.048,'#78898e');
        k.box(x,4.446,.311,2.72,.045,.034,'#81939b');
      }
    }
    k.box(0,7.331,.737,35.56,.748,1.174,'#c2c7c2');
    for(let i=-5;i<6;i++){
      const x=i*3.14;
      k.box(x,7.35,.781,.072,.804,1.226,'#839399');
      k.box(x+1.24,7.26,1.348,1.811,.301,.039,'#4d5961');
      for(let j=0;j<4;j++)k.box(x+1.24,7.161+j*.064,1.375,1.81,.022,.034,'#acb6b5');
    }
    airUnit(k,-13.08,.332);airUnit(k,13.08,.332);airUnit(k,12.25,.332);
  });
}
function net(k,w,h,y,pitch){
  const cols=Math.round(w/pitch),rows=Math.round(h/pitch);
  const map=textureFor(canvas(cols*5,rows*5,(c,W,H)=>{
    c.fillStyle='#27384c';
    for(let i=0;i<W;i+=5)c.fillRect(i,0,1,H);
    for(let j=0;j<H;j+=5)c.fillRect(0,j,W,1);
  }));
  const fabric=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.89,forceSinglePass:true
  }));
  fabric.position.y=y;
  k.add(fabric);
}
function badminton(k,z) {
  k.local(courtX,0,z,half,()=>{
    for(const s of sides){
      const x=s*3.05;
      k.box(x,.077,0,.436,.15,.395,'#28496e');
      k.box(x,.171,0,.28,.042,.278,'#2d5b8a');
      k.cyl(x,.82,0,.026,.029,1.483,'#44719a',8);
      k.cyl(x,1.536,0,.039,.039,.063,bone,9);
      k.beam(x,.49,0,x+s*.2,.103,0,.018,chrome,6);
    }
    net(k,6.087,.741,1.166,.024);
    k.box(0,1.528,0,6.136,.041,.022,bone);
    k.box(0,.795,0,6.093,.022,.014,ink);
    k.rect(0,0,6.452,.182,1.56);
  });
}
function basketball(k,x,y,z){
  // Raised black seams over a burnt orange pebbled ball.
  const r=.121;
  k.ball(x,y,z,r,r,r,'#ce622e',2);
  for(let i=0;i<12;i++){
    const a=i*pi/6,b=(i+1)*pi/6;
    for(const axis of [0,1]){
      const point=u=>axis?[x+r*Math.cos(u),y+r*Math.sin(u),z]:[x,y+r*Math.sin(u),z+r*Math.cos(u)];
      k.beam(...point(a),...point(b),.0035,'#543930',4);
    }
    for(const s of sides) {
      const q=u=>[x+r*Math.cos(u)*.855,y+r*.52*s,z+r*Math.sin(u)*.855];
      k.beam(...q(a),...q(b),.0031,'#633526',4);
    }
  }
}
function rack(k,x,z){
  k.local(x,0,z,half,()=>{
    for(const s of sides)for(const t of sides){
      const X=.729*s,Z=.177*t;
      k.cyl(X,.053,Z,.046,.046,.052,ink,8,0,0,half);
      k.box(X,.63,Z,.035,1.083,.034,chrome);
    }
    for(let i=0;i<3;i++){
      const y=.23+i*.34;
      for(const s of sides)k.box(0,y,.084*s,1.45,.034,.028,chrome);
      for(const s of sides)k.box(.726*s,y,0,.028,.035,.382,chrome);
      for(let j=0;j<5-i;j++)basketball(k,(j-2)*.272,y+.103,0);
    }
    k.box(0,1.18,0,1.5,.041,.426,'#315579');
    k.rect(0,0,1.523,.457,1.19);
  });
}
function stool(k,x,z){
  k.box(x,.381,z,.347,.059,.332,'#246dc3');
  for(const a of sides)for(const b of sides)k.box(x+a*.149,.177,z+b*.136,.052,.36,.056,'#2765ae',0,-b*.092,a*.088);
  for(const a of sides){
    k.box(x+a*.134,.263,z,.035,.119,.252,'#2459a0');
    k.box(x,.263,z+a*.135,.266,.119,.041,'#2867b3');
  }
  k.rect(x,z,.355,.358,.394);
}
function gymCourt(k,lights){
  const w=38,d=36;
  walls(k,3,w,d,12.67);archedRoof(k,lights);
  for(const side of sides){
    endWall(k,side);stand(k,side);
    for(const x of [-courtX,courtX])basket(k,x,side);
  }
  for(const z of [-11.1,-3.7,3.7,11.1])badminton(k,z);
  rack(k,-16.38,1.205);stool(k,-16.392,2.52);stool(k,-16.41,3.241);
  water(k,-16.392,.412,2.52);water(k,-16.38,.412,3.241,'#c74731');
  basketball(k,-15.031,.124,-11.227);
  basketball(k,-7.524,.124,10.884);
  k.box(-16.793,.068,-12.074,.79,.136,.571,'#97bdc9');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)water(k,-17.065+i*.136,.136,-12.223+j*.147);
  k.rect(-16.793,-12.074,.8,.59,.347);
  floorSurface(k,3,w,d);
  return {w,d,npcs:[[-11.2,3.3,2.17],[-6.68,5.21,-.97],[-10.5,-8.84,.87],[-16.31,-.61,.02],
    [4.3,-3.8,half],[12.43,-4.12,-half],[4.25,4.48,half],[12.1,4.15,-half]],
    spots:[
      {x:-3.54,z:16.84,label:'看底线战术图',text:'先拉开，再切入。球传出去就沿着底线跑，接到回传的时候，篮筐就在眼前了。'},
      {x:0,z:-16.48,label:'看记分屏',text:'第四节只差两分。暂停的哨声一响，连隔壁羽毛球场的人都扭过头来看比分。'},
      {x:-15.49,z:1.43,label:'看看女篮的球架',text:'橘色篮球已经磨浅了一圈，手指搭在球缝上刚刚好。球架旁的小蓝凳上还留着半瓶水。'}
    ]};
}
export function buildGym(k,floor=1,variant=0) {
  const lights=ceilingLights(k);
  const room=floor===3?gymCourt(k,lights):floor===2?tableHall(k,lights):gymLobby(k,lights);
  lights.bake();
  const z=room.d/2;
  const lift=makeLift(k,floor,liftX,z-.035,{title:'图强体育馆',levels:names.slice(1)});
  // Room extents are centred on the original court. Include the complete
  // cabin behind the south wall in the navigation and map bounds.
  return {...room,d:room.d+5.5,spawn:[0,z-3.5,0],exit:[0,z-1.065],lift,stairs:lift.inside.slice(0,2)};
}


function bat(k,x,y,z,a,up){
  k.local(x,y,z,a,()=>{
    k.cyl(0,.005,0,.078,.078,.011,'#dab581',20);
    k.cyl(0,.012,0,.077,.077,.005,up?'#c92420':'#24313d',20);
    k.box(0,.01,.104,.029,.017,.128,'#b88a63');
    k.box(0,.018,.108,.019,.003,.113,'#e6bb6f');
    k.box(0,.02,.114,.007,.002,.094,navy);
  });
}

// Shared by the upstairs team and the open practice area on the lower level.
// A clear competition table is 2.74 by 1.525 m. Its long axis is local Z.
export function tableTennis(k,x,z,empty=false){
  k.local(x,0,z,0,()=>{
    const trim='#e8efee',leg='#273d54',support='#cbdb3d';
    k.box(0,.743,0,1.525,.034,2.74,'#1350a0');
    k.box(0,.696,0,1.519,.062,2.732,'#c2d3dc');
    k.box(0,.68,0,1.521,.012,2.734,'#44617b');
    k.patch(0,0,.003,2.729,bone,.761);
    for(const s of sides){
      k.patch(.7525*s,0,.02,2.74,trim,.7612);
      k.patch(0,1.36*s,1.49,.02,trim,.7612);
      k.box(.762*s,.704,.41*s,.004,.032,.194,red);
      k.box(0,.7,s*1.368,.213,.039,.008,'#b52428');
      k.box(.893*s,.811,0,.023,.208,.024,leg);
      k.box(.826*s,.737,0,.175,.032,.023,leg);
      k.box(.785*s,.704,0,.031,.078,.025,'#364557');
      k.cyl(.893*s,.914,0,.016,.016,.016,trim,8);
      k.box(.557*s,.625,0,.057,.068,2.452,leg);
      for(const t of sides){
        const u=s*.565,v=.717*t;
        k.box(u,.359,v,.065,.788,.092,leg,0,.761*t);
        k.box(u,.359,v,.065,.771,.065,leg,0,-.755*t);
        k.box(u+s*.035,.359,v,.01,.78,.045,support,0,.761*t);
        k.cyl(u+s*.054,.359,v,.043,.043,.031,chrome,10,0,0,half);
        k.box(u,.101,v,.088,.052,.784,leg);
        for(const dz of [-.31,.31]){
          k.cyl(u,.054,v+dz,.044,.044,.044,ink,8,0,0,half);
          k.cyl(u+s*.022,.054,v+dz,.022,.022,.017,chrome,8,0,0,half);
        }
      }
      k.box(0,.602,1.051*s,1.211,.049,.059,leg);
      k.box(0,.112,.406*s,1.146,.053,.048,leg);
    }
    net(k,1.83,.1525,.83625,.012);
    k.box(0,.905,0,1.83,.015,.011,bone);
    k.box(0,.767,0,1.818,.009,.008,navy);
    k.rect(0,0,1.525,2.74,.77);
    if(!empty) {
      bat(k,.357,.762,1.027,.64,true);
      bat(k,-.129,.762,-1.191,2.6,false);
      k.ball(-.299,.782,.901,.02,.02,.02,bone,1);
      k.ball(-.351,.782,.972,.02,.02,.02,bone,1);
    }
  });
}

function tileCeiling(k,lights,w,d,tableRoom) {
  const h=4.1;
  // The ceiling is a bank of diffuse light sources. Keep its suspended
  // grid out of the sun shadow map so the lamps do not darken the tables.
  const trim=[];
  const piece=(x,y,z,w,h,d,color)=>trim.push({x,y,z,w,h,d,color});
  k.plane(0,h,0,w,d,bone,0,half);
  const nx=Math.round(w/1.2),nz=Math.round(d/.6);
  for(let i=1;i<nx;i++)piece((i/nx-.5)*w,h-.017,0,.022,.03,d,'#b9c3c5');
  for(let i=1;i<nz;i++)piece(0,h-.017,(i/nz-.5)*d,w,.03,.022,'#c0cbca');
  const spans=tableRoom?4:3;
  for(let i=0;i<spans;i++) {
    const x=w*((i+.5)/spans-.5);
    piece(x,h-.178,0,.39,.412,d,'#f4f4ed');
    piece(x,h-.414,0,.438,.048,d,'#cfdbdc');
    for(const z of [-d/3,0,d/3]) {
      piece(x,h-.493,z,.288,.079,.296,chrome);
      piece(x,h-.571,z,.18,.122,.18,bone);
    }
  }
  for(let i=-2;i<=2;i++) {
    const z=i*d/5;
    for(let j=0;j<(tableRoom?8:6);j++) {
      const x=w*((j+.5)/(tableRoom?8:6)-.5);
      piece(x,h-.116,z,.542,.182,2.576,'#b2bbbb');
      piece(x,h-.206,z,.501,.026,2.502,'#e7e6d9');
      for(const v of sides)lights.panel(x+v*.123,h-.223,z,.19,2.421);
      if(j%3===0) {
        piece(x,h-.058,z+1.862,.834,.078,.836,'#819293');
        for(let p=0;p<5;p++)frameOnRoof(piece,x,h-.103-p*.013,z+1.862,.809-p*.141);
      }
    }
  }
  if(tableRoom)for(const z of [-8.68,0,8.68]){
    piece(0,3.937,z,w,.259,.327,'#dce2df');
    piece(0,3.794,z,w,.058,.362,'#b7c3c5');
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),trim.length);
  const matrix=new T.Matrix4(),col=new T.Color();
  trim.forEach(({x,y,z,w,h,d,color},index)=>{
    mesh.setMatrixAt(index,matrix.makeScale(w,h,d).setPosition(x,y,z));
    mesh.setColorAt(index,col.set(color));
  });
  mesh.name='吸音顶棚与灯槽';k.add(mesh);
}
function frameOnRoof(piece,x,y,z,span){
  for(const side of sides){
    piece(x+side*span/2,y,z,.05,.021,span+.047,'#e2e6e3');
    piece(x,y,z+side*span/2,span-.043,.021,.05,'#e2e6e3');
  }
}
function courtWindow(c,w,h,index=0){
  const {fill,dot,line}=art(c,w,h,740,480),rand=randomStream(33751+index*661);
  if(index===1){c.translate(740,0);c.scale(-1,1)}
  const g=c.createLinearGradient(0,0,0,470);
  g.addColorStop(0,'#8fc5d9');g.addColorStop(.52,'#e5eedc');g.addColorStop(1,'#94a79e');
  fill(0,0,740,480,g);
  for(let i=0;i<14;i++){
    const x=i*62-80,y=85+rand()*143;
    fill(x,y,92,412,'#9fb6bb');
    for(let j=0;j<7;j++)fill(x+3,y+15+j*28,57,13,'#bed1cb');
  }
  fill(390,167,350,335,'#c3c8ba');fill(380,162,360,13,'#cf8164');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=401+i*89,y=189+j*83;
    fill(x,y,71,64,'#dce0ce');fill(x+2,y+4,67,57,'#81a4ae');
    fill(x+22,y+4,3,57,bone);fill(x+44,y+4,3,57,bone);fill(x+2,y+24,67,3,bone);
  }
  const trees=[[[-25,270],[327,300],[679,427],[211,182]],[[122,168],[314,116],[610,368]],
    [[10,300],[297,403],[554,286],[742,97]]][index];
  for(const [x,y] of trees){
    line('#747865',24,x+30,501,x+12,y+90,x-48,y-17);
    line('#747865',12,x+12,y+110,x+64,y-55);
    for(let i=0;i<850;i++){
      const u=rand()*pi*2,r=Math.sqrt(rand()),a=x+Math.cos(u)*r*164,b=y+Math.sin(u)*r*146;
      if(i<200)dot(a,b,25,'#4a7662');
      dot(a,b,8+rand()*10,b<y-36?['#adc760','#b7cb75','#8fb165'][i%3]:['#6b9160','#719969','#537f63'][i%3]);
    }
  }
  for(let i=0;i<38;i++)dot(rand()*740,rand()*480,rand()*21,'#fff5bb48');
  fill(0,0,740,480,'#dbf2fc27');
}
const windowArt=[courtWindow,(c,w,h)=>courtWindow(c,w,h,1),(c,w,h)=>courtWindow(c,w,h,2)];
function windowUnit(k,x,z,w,hasCurtain){
  k.local(x,0,z,0,()=>{
    const h=2.676,y=2.095;
    k.box(0,y,.061,w,h,.106,'#8196a2');
    const p=k.getMatrix().elements;
    const view=Math.abs(Math.round(p[14]/5)+Math.round(p[12]/7))%3;
    k.sign(0,y,.119,w-.039,h-.061,windowArt[view],{res:608});
    frame(k,0,y,.156,w,h,.077,.107,'#e4ece8');
    k.box(0,y+.542,.214,w,.062,.116,'#d3ddd7');
    for(const u of [-.252,0,.252])k.box(w*u,y,.177,.059,h,.111,'#d6e2db');
    k.box(0,.739,.169,w+.121,.069,.342,'#bac7bf');
    for(const h of [.968,1.4]){
      k.box(0,h,.252,w,.042,.04,'#728a96');
      for(const v of sides)k.box(v*(w/2-.057),h,.156,.054,.053,.227,chrome);
    }
    if(hasCurtain) {
      for(const side of sides)curtains(k,side*w*.339,1.93,.36,w*.34,3.598,true);
      curtains(k,0,3.457,.326,w,.601,true);
    }
  });
}
function bag(k,x,y,z,c){
  k.box(x,y+.124,z,.356,.246,.193,c);
  k.box(x,y+.269,z,.322,.055,.176,c);
  k.box(x,y+.085,z+.113,.268,.124,.056,ink);
  k.box(x,y+.157,z+.135,.252,.013,.014,'#c6ced0');
  for(const s of sides)k.box(x+s*.132,y+.178,z+.094,.026,.221,.041,ink);
  for(const s of sides)k.box(x+s*.052,y+.31,z,.014,.082,.019,ink);
  k.box(x,y+.35,z,.117,.019,.022,ink);
}
function cubbies(k,x,z) {
  k.local(x,0,z,0,()=>{
    k.box(0,1.156,.064,2.44,2.312,.094,'#8f5c37');
    for(let i=-2;i<=2;i++)k.box(i*.591,1.156,.252,.062,2.312,.49,'#cd9259');
    for(let j=0;j<5;j++){
      const y=.082+j*.554;
      k.box(0,y,.26,2.418,.046,.508,'#e4ad6e');
      if(j===4)break;
      for(let i=0;i<4;i++){
        const a=(i-1.5)*.591,n=Math.floor(k.rand()*7);
        if(n<3)bag(k,a,y+.023,.297,['#436d8a','#ad4741','#394f66'][n]);
        else if(n===3){
          water(k,a-.112,y+.023,.37);water(k,a+.068,y+.023,.37,'#b24738');
        } else if(n===4){
          for(let m=0;m<3;m++)k.box(a,y+.048+m*.046,.276,.404,.044,.319,[bone,'#7eadd1','#f5dbb8'][m]);
        } else if(n===5) {
          k.box(a,y+.109,.267,.417,.171,.365,'#9fcedf');
          k.box(a,y+.197,.268,.428,.027,.372,'#d6e6e8');
          k.box(a,y+.132,.453,.168,.038,.013,bone);
        }
      }
    }
    k.rect(0,.24,2.453,.53,2.336);
  });
}
function divider(k,x,z,length=2.31,ry=half){
  k.local(x,0,z,ry,()=>{
    k.box(0,.392,0,length,.654,.031,'#204785');
    k.box(0,.725,0,length+.038,.028,.048,'#203650');
    for(const s of sides){
      k.box(length*.5*s,.371,0,.028,.712,.039,'#2b394c');
      k.box(length*.5*s,.029,0,.051,.054,.381,'#223449');
    }
    k.sign(0,.428,.019,length*.66,.246,'长沙市长郡中学',{bg:null,fg:'#dde8f4',tracking:.156,res:384});
    k.sign(0,.428,-.019,length*.66,.246,'长沙市长郡中学',{bg:null,fg:'#dde8f4',tracking:.156,res:384,ry:pi});
    k.rect(0,0,length+.06,.119,.746);
  });
}
function ballCart(k,x,z){
  const rand=k.rand;
  k.local(x,0,z,0,()=>{
    for(const a of sides)for(const b of sides){
      k.cyl(.318*a,.045,.209*b,.043,.043,.04,ink,8,0,0,half);
      k.box(.318*a,.491,.209*b,.029,.823,.029,chrome);
      k.beam(.318*a,.118,.209*b,-.318*a,.669,.209*b,.014,chrome);
    }
    k.box(0,.645,0,.637,.074,.429,'#245693');
    for(const s of sides){
      k.box(0,.768,.213*s,.668,.239,.034,'#3974ac');
      k.box(.316*s,.766,0,.034,.248,.413,'#336797');
      k.box(0,.887,s*.213,.674,.031,.039,'#e3e6da');
    }
    k.box(0,.842,0,.574,.061,.389,bone);
    for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
      const a=i*.044,b=j*.043,s=.033*(1-i*i/42-j*j/20);
      k.ball(a,.878+s+rand()*.016,b,.021,.021,.021,rand()>.07?bone:'#f4a440',0);
    }
    k.rect(0,0,.684,.481,.925);
  });
}
function flipBoard(k,x,z,a=0){
  k.local(x,0,z,a,()=>{
    k.box(0,.748,0,.621,.076,.359,'#24436b');
    for(const s of sides) {
      k.box(.236*s,.36,0,.039,.708,.042,chrome);
      k.box(.236*s,.032,0,.064,.064,.341,ink);
    }
    k.box(0,.901,0,.547,.222,.11,ink);
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.129;
      k.box(u,.894,.062,.12,.188,.023,i>1?'#144588':'#a3312e');
      k.sign(u,.894,.076,.102,.168,[0,9,1,0][i],{bg:null,fg:bone,res:96});
      k.cyl(u,1.002,.032,.017,.017,.071,chrome,8,0,0,half);
    }
    k.rect(0,0,.639,.392,1.041);
  });
}


function strokePlayer(c,x,y,scale,color,accent,phase){
  c.save();c.translate(x,y);c.scale(scale*(phase%2?-1:1),scale);
  c.lineCap='round';c.lineJoin='round';
  function l(t,...p){
    c.beginPath();c.lineWidth=t;c.strokeStyle=color;
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
  }
  function d(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=fill;c.fill()}
  const kick=[.06,.21,.42,-.41,-.13,-.51][phase%6];
  d(7+11*kick,-71,13,color);
  l(23,-4,-45,-15,-9);l(23,-15,-9,1,-35);
  l(13,-16,-8,-43,17,-65,50);l(9,-71,52,-55,52);
  l(15,-7,-6,27,12,41+kick*13,48);l(9,38+kick*13,49,55+kick*13,50);
  l(11,-6,-45,-38,-42-27*kick,-58,-61-40*kick);
  l(11,3,-42,36,-27+12*kick,56,-48+52*kick);
  l(3,56,-48+52*kick,68,-55+56*kick);
  d(73,-59+59*kick,11,accent);
  d(97,-76+48*kick,4,bone);
  c.restore();
}
function championCard(i){
  return (c,w,h)=>{
    const {line,dot,fill,word}=art(c,w,h,280,374);
    const main=['#b02f32','#216387','#214f65','#bc482a','#275b87','#195967'][i];
    fill(0,0,280,374,bone);
    fill(9,9,262,257,main);
    for(let k=0;k<6;k++)line('#e2e8d522',8,14,243-k*22,265,121-k*22);
    strokePlayer(c,140,172,1.15,bone,'#f7ad4f',i);
    dot(140,258,33,'#d37c24');dot(140,258,28,'#ffcf64');
    word(140,258,37,'★','#c78931');
    word(140,317,27,['男子单打','女子单打','男子双打','女子双打','男子团体','女子团体'][i],main);
    line('#dbc08c',3,69,348,211,348);
  };
}
function champions(k,z){
  k.local(0,0,z,0,()=>{
    k.box(0,2.02,.092,10.89,2.777,.147,'#855c3f');
    k.box(0,2.02,.174,10.82,2.699,.057,'#8b252d');
    k.sign(0,3.038,.213,6.439,.49,'长郡中学乒乓球队    冠军墙',{bg:null,fg:'#ffd781',tracking:.23,res:884});
    for(const s of sides){
      k.box(4.341*s,3.052,.228,1.342,.017,.015,gold);
      k.box(4.341*s,2.997,.228,1.342,.013,.015,gold);
    }
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.643;
      k.box(x,1.795,.226,1.275,1.736,.056,'#b27939');
      frame(k,x,1.793,.264,1.274,1.721,.042,.019,'#f7cf7e');
      k.sign(x,1.799,.267,1.19,1.638,championCard(i),{res:384});
    }
    k.box(0,.649,.161,10.924,.052,.347,'#b88c57');
    k.rect(0,.168,10.89,.353,3.439);
  });
}
function drills(c,w,h){
  const {word,line,fill,dot}=art(c,w,h,590,650);
  fill(0,0,590,650,'#f5f5e8');fill(0,0,590,113,'#205275');
  word(295,56,45,'乒乓球队训练安排');
  word(295,162,35,'17:40 — 20:10','#a7312c');
  for(let j=0;j<4;j++){
    const y=231+65*j;
    fill(34,y-22,50,42,navy);word(59,y+1,27,j+1);
    word(109,y,29,['准备活动     步法热身','基本技术     左推右攻','多球练习     发球抢攻','队内对抗     赛后拉伸'][j],ink,'left');
    line('#cbbfb1',2,35,y+32,560,y+32);
  }
  fill(25,493,540,134,'#e0e9e8');
  for(let i=0;i<5;i++)dot(67+i*114,596,9,i===2?red:navy);
  word(295,543,34,'读好书，打好球','#a23a35');
}
function tableHall(k,lights){
  const w=43,d=24;
  walls(k,2,w,d,4.16);tileCeiling(k,lights,w,d,true);
  champions(k,-12);
  for(const side of sides){
    const a=side*8.913;
    curtains(k,a,1.997,-11.832,5.467,3.428,true);
    const name=side===1?'武术房':'体能训练区';
    studioPartition(k,side,14,[[-6.315,name],[6.315,name]]);
    k.local(side*14,0,0,-side*half,()=>{
      for(const x of [-9.657,-3.35,3.35,9.657])curtains(k,x,1.913,.383,Math.abs(x)>6?4.105:3.102,3.484,true);
      for(const x of [-7.74,-1.665,1.665,7.74]){
        k.box(x,1.978,.22,.419,3.956,.493,'#dfbd99');
        k.box(x,.147,.265,.463,.287,.483,'#827569');
        k.rect(x,.22,.469,.584,3.981);
      }
      cubbies(k,0,.156);
    });
    k.local(side*21.5,0,0,-side*half,()=>{
      for(const x of [-8.956,-3.023,3.023,8.956])windowUnit(k,x,0,5.012,false);
    });
    k.local(side*9.92,0,12,pi,()=>curtains(k,0,1.92,.235,6.648,3.361,true));
    airUnit(k,side*12.548,-11.518);
    k.box(side*12.618,.241,8.631,.511,.113,2.92,'#c1925e');
    for(const p of sides)k.box(side*12.618,.119,8.631+p*1.22,.416,.229,.085,'#5a6d78');
    k.rect(side*12.618,8.631,.525,2.94,.325);
    bag(k,side*12.618,.3,9.534,'#345872');
    water(k,side*12.618,.3,8.961);
  }
  k.local(0,0,12,pi,()=>{
    clock(k,0,3.306,.132,.386);
    k.box(3.697,1.913,.077,1.788,2.03,.115,'#7d5942');
    k.sign(3.697,1.913,.142,1.697,1.941,drills,{res:640});
  });
  for(const x of [-9.32,-3.2,3.2,9.32])for(const z of [-7.55,0,7.55]){
    tableTennis(k,x,z,(x===-3.2&&z===0)||(x===3.2&&z!==7.55)||x===-9.32);
  }
  for(const x of [-6.35,6.35]){
    for(const z of [-9.08,-6.5,-1.3,1.3,6.5,9.08])divider(k,x,z);
  }
  for(const z of [-3.83,3.83]){
    for(const x of [-10.56,-8.05,2.02,4.58,8.05,10.56])divider(k,x,z,2.345,0);
  }
  flipBoard(k,-6.68,-.1,half-.26);flipBoard(k,6.846,6.99,-half);
  ballCart(k,-10.874,-1.37);ballCart(k,1.593,-.931);
  stool(k,1.687,.083);stool(k,-11.193,1.198);
  for(let i=0;i<22;i++){
    const x=i%2?1.2+k.rand()*.76:-11.68-k.rand()*.745;
    k.ball(x,.021,1.49-k.rand()*4.91,.02,.02,.02,i%9?bone:'#e89b38',1);
  }
  trainingWings(k);
  floorSurface(k,2,w,d);
  return {w,d,npcs:[[-9.1,-2.337,pi],[-9.837,2.589,.16],[3.235,-2.312,pi],[3.476,2.147,0],
    [9.09,4.98,pi],[9.54,9.694,0],[-8.92,-9.855,pi]],
    spots:[
      {x:0,z:-10.941,label:'看冠军墙',text:'队员们也叫它“目标墙”。每天下午五点四十，换上球衣，就从这里开始两个半小时的训练。'},
      {x:-3.7,z:10.886,label:'看训练安排',text:'左推右攻，多球，最后打队内赛。教练还在最下面补了一行字，“读好书，打好球”。'},
      {x:1.394,z:-1.974,label:'看多球练习车',text:'一车白色小球里混了几颗橙色的。教练站在台边连续供球，一眨眼地上就滚得到处都是。'},
      {x:17.72,z:-9.34,label:'看看武术房',text:'镜子前这片地毯上，能看见反复练习留下的印记。大课间的《武之魂》，全校都会。'}
    ]};
}


function interiorWall(k,x,z,w,finish='#eceae0'){
  k.box(x,2.05,z,w,4.122,.219,finish);
  k.box(x,.095,z,w,.19,.251,'#687378');
  k.box(x,1.037,z,w,.084,.257,'#aa805f');
  k.box(x,.61,z,w,.779,.239,'#dcc7a5');
  k.box(x,3.937,z,w,.244,.266,'#d2d9d4');
  k.rect(x,z,w,.239,4.117);
}
function openEntry(k,x,name){
  const w=2.186,h=2.532;
  k.box(x,3.31,0,w,1.578,.219,'#eeeae0');
  k.rect(x,0,w,.23,1.58,2.521);
  k.box(x,h-.034,0,w,.103,.36,'#84634a');
  k.box(x,.01,0,w,.02,.41,'#ac9e86');
  for(const s of sides){
    k.box(x+s*(w/2-.057),1.274,0,.113,2.548,.371,'#805a43');
    k.box(x+s*(w/2-.057),1.255,.193,.068,2.51,.016,'#ad7955');
    k.rect(x+s*(w/2-.057),0,.123,.364,2.55);
  }
  k.box(x,2.943,.151,1.884,.413,.091,'#bf9f6e');
  k.sign(x,2.943,.205,1.821,.351,name,{bg:'#164b64',fg:bone,pad:.162,tracking:.173,res:384});
}
function studioPartition(k,side,x,entries){
  k.local(x*side,0,0,-side*half,()=>{
    let left=-12;
    const doors=entries.map(([z,title])=>[z*side,title]).sort((a,b)=>a[0]-b[0]);
    for(const [u,name] of doors){
      const w=u-1.092-left;interiorWall(k,left+w/2,0,w);
      openEntry(k,u,name);left=u+1.092;
    }
    interiorWall(k,(left+12)/2,0,12-left);
  });
}
function plant(k,x,z,size=1){
  k.cyl(x,.224*size,z,.247*size,.174*size,.448*size,'#a15b38',12);
  k.cyl(x,.427*size,z,.26*size,.26*size,.068*size,'#d89564',12);
  k.cyl(x,.466*size,z,.211*size,.209*size,.017*size,'#594536',12);
  for(let j=0;j<19;j++){
    const a=j*2.4,r=(.09+.34*k.rand())*size,y=(.92+k.rand()*.84)*size-r;
    const u=x+r*Math.cos(a),v=z+r*Math.sin(a);
    k.beam(x,.437*size,z,u,y,v,.012*size,'#466944',4);
    k.ball(u,y,v,.113*size,.269*size,.126*size,['#54844e','#386744','#96ae58','#5c8c53'][j%4],0);
  }
  k.circle(x,z,.34*size,1.5*size);
}
function bench(k,x,z,ry,width=2.58){
  k.local(x,0,z,ry,()=>{
    for(let j=-2;j<=2;j++){
      k.box(0,.468,.107*j,width,.071,.098,'#ba7e47');
      k.box(0,.503,.107*j,width-.02,.013,.091,'#dfa968');
    }
    for(const side of sides) {
      const x=side*width*.371;
      k.box(x,.242,0,.059,.46,.058,'#516576');
      k.box(x,.041,0,.095,.082,.63,'#516576');
      k.box(x,.409,0,.086,.069,.556,'#627584');
    }
    k.box(0,.217,0,width*.74,.037,.038,chrome);
    k.rect(0,0,width,.59,.528);
  });
}
function trophy(k,x,y,z,h,i){
  const highlight=i%3?'#ffe68e':'#f0f3e9',base=i%3?'#e9a038':'#b3c6ce';
  const band=i%3?'#b97725':'#7c939e';
  k.local(x,y,z,0,()=>{
    k.box(0,h*.093,0,h*.531,h*.184,h*.423,'#582e27');
    k.box(0,h*.203,0,h*.572,h*.046,h*.45,band);
    k.box(0,h*.091,h*.216,h*.394,h*.111,h*.021,highlight);
    k.cyl(0,h*.289,0,h*.067,h*.217,h*.132,base,14);
    k.cyl(0,h*.373,0,h*.074,h*.051,h*.153,highlight,14);
    k.cyl(0,h*.531,0,h*.212,h*.067,h*.172,base,14);
    k.cyl(0,h*.695,0,h*.276,h*.217,h*.181,base,14);
    k.cyl(0,h*.787,0,h*.302,h*.276,h*.04,highlight,14);
    if(i%2){
      k.cyl(0,h*.846,0,h*.075,h*.25,h*.077,base,14);
      k.ball(0,h*.96,0,h*.083,h*.084,h*.083,highlight,1);
    }else{
      k.cyl(0,h*.816,0,h*.252,h*.242,h*.014,band,14);
    }
    for(const s of sides){
      const p=[[.229,.745],[.358,.823],[.414,.758],[.35,.592],[.146,.478]];
      for(let n=1;n<p.length;n++)k.beam(s*p[n-1][0]*h,p[n-1][1]*h,0,s*p[n][0]*h,p[n][1]*h,0,h*.024,highlight,5);
      k.box(.334*s*h,.556*h,.019*h,h*.061,h*.392,h*.024,s===1?'#b52226':'#306797',0,0,s*.126);
    }
  });
}
function displayCase(k,x,z,lights,side){
  k.local(x,0,z,0,()=>{
    const span=3.41;
    k.box(0,1.532,.218,span,2.895,.421,'#6d453a');
    k.box(0,1.693,.443,span-.15,2.029,.041,'#862c30');
    k.box(0,.344,.452,span,.673,.88,'#785040');
    k.box(0,.135,.461,span+.12,.16,.929,'#694235');
    k.box(0,2.823,.481,span+.122,.277,.987,'#694235');
    k.sign(0,2.818,.981,2.452,.224,side>0?'体 艺 风 采':'竞 技 荣 誉',{bg:null,fg:'#ffda77',tracking:.134,res:288});
    for(let j=-2;j<=2;j++)k.box(j*.814,1.691,.463,.058,2.071,.926,'#ad885e');
    for(let j=0;j<=3;j++){
      const y=.67+.671*j;
      k.box(0,y,.456,span,.038,.894,'#be9165');
      k.box(0,y,.911,span,.037,.037,'#cfab74');
      if(j===3)break;
      for(let i=0;i<4;i++){
        const X=(i-1.5)*.815;
        lights.panel(X,y+.645,.666,.58,.111);
        if(j===1&&(i+side+2)%2===0){
          for(let g=-1;g<=1;g++){
            const a=X+g*.199;
            k.box(a+.034,y+.423,.497,.041,.362,.025,red,0,0,-.169);
            k.box(a-.034,y+.423,.497,.041,.362,.025,'#265fa8',0,0,.169);
            k.cyl(a,y+.211,.527,.087,.087,.029,'#ffce5b',16,0,half);
            k.cyl(a,y+.211,.546,.071,.071,.011,'#cb832d',16,0,half);
            k.sign(a,y+.21,.555,.103,.103,'★',{bg:null,fg:'#fff2aa',res:64});
          }
        }else{
          const n=(i+j*4)*side;
          trophy(k,X,y+.023,.684,.416+k.rand()*.166,n);
          k.sign(X,y+.072,.809,.142,.03,['田径','女篮','武术','乒乓球','健美操'][Math.abs(n)%5],
            {bg:'#fff2bf',fg:'#744726',res:96});
        }
      }
    }
    for(let j=-1;j<=1;j++){
      k.box(j*1.069,.413,.897,1.032,.428,.038,'#906048');
      k.box(j*1.069,.557,.946,.223,.032,.047,'#e5b66e');
    }
    pane(k,0,1.687,.953,span-.065,2.016,.118);
    k.rect(0,.449,span+.112,.993,2.996);
  });
}
function motto(c,w,h) {
  const {word,fill,line,dot}=art(c,w,h,1000,606);
  const g=c.createLinearGradient(0,0,920,648);
  g.addColorStop(0,'#771926');g.addColorStop(.6,'#ad1d22');g.addColorStop(1,'#811c2c');
  fill(0,0,1000,606,g);
  for(let i=0;i<45;i++)line('#ffd98329',2,-80,370+i*7,119,400+i*6,626,295+i*6,842,344+i*5,1090,175+i*6);
  for(const x of [80,920])line('#f0c989',2,x,59,x,547);
  word(500,105,40,'长 沙 市 长 郡 中 学','#f7ddb0');
  word(500,257,121,'图 强 体 育 馆','#ffedbf','center','"STXingkai","KaiTi",serif');
  line('#d9b67c',2,179,374,442,374);line('#d9b67c',2,558,374,821,374);
  for(let n=0;n<3;n++)dot(480+n*20,374,5,'#ffcf77');
  word(500,466,50,'朴 实 沉 毅','#ffdf99');
}
function musicStaff(c,w,h){
  const {line,fill,dot,word}=art(c,w,h,368,255);
  fill(0,0,368,255,'#fff9e5');
  word(184,23,18,'合 唱 练 习',ink);
  for(let y=57;y<240;y+=67){
    for(let j=0;j<5;j++)line('#5b5555',1.3,18,y+j*6.5,350,y+j*6.5);
    for(let n=0;n<16;n++){
      const x=n*20+28,b=y+12+Math.round(Math.sin(n+y*.32)*4)*3.25;
      dot(x,b,3.9,ink);line(ink,1.8,x+3,b,x+3,b-21);
      if(n%4===3)line(ink,1.4,x+12,y,x+12,y+26);
    }
  }
}
function piano(k,x,z,a){
  k.local(x,0,z,a,()=>{
    const shell='#242734',edge='#363b47',brass='#c8a463';
    k.box(0,.663,-.104,1.56,1.226,.39,shell);
    k.box(0,1.284,-.087,1.62,.056,.471,edge);
    k.box(0,.684,.125,1.572,.086,.423,shell);
    k.box(0,.064,.032,1.54,.081,.633,edge);
    k.box(0,.962,.092,1.479,.307,.071,edge);
    k.box(0,.811,.186,1.4,.019,.069,brass);
    for(let i=0;i<52;i++){
      const x=-.682+i*.0265;
      k.box(x,.746,.216,.025,.039,.189,bone);
      if(i!==51&&![1,4].includes(i%7)) k.box(x+.013,.779,.181,.015,.028,.116,'#151b2a');
    }
    for(const s of sides){
      k.box(s*.75,.42,.238,.087,.619,.075,shell);
      k.box(s*.75,.768,.213,.083,.117,.277,edge);
      k.box(s*.75,.111,.237,.096,.042,.09,brass);
    }
    for(let i=-1;i<=1;i++)k.box(i*.061,.134,.174,.033,.018,.152,brass);
    k.sign(0,1.074,.172,.48,.33,musicStaff,{res:384,rx:-.108});
    k.box(0,.518,.803,.754,.069,.352,ink);
    for(const s of sides)for(const t of sides)k.box(.331*s,.25,.803+.124*t,.039,.499,.039,shell);
    k.rect(0,0,1.626,.688,1.315);
    k.rect(0,.803,.77,.379,.551);
  });
}
function musicStand(k,x,z,angle,hasMusic){
  k.local(x,0,z,angle,()=>{
    k.cyl(0,.657,0,.012,.018,1.07,'#3b424e',8);
    k.cyl(0,.55,0,.026,.026,.063,ink,8);
    for(let j=0;j<3;j++)k.beam(0,.169,0,.259*Math.cos(j*pi*2/3),.013,.259*Math.sin(j*pi*2/3),.013,ink,5);
    k.box(0,1.195,0,.522,.334,.023,ink,0,-.296);
    k.box(0,1.048,.094,.531,.026,.102,'#394553',0,-.296);
    if(hasMusic)k.sign(0,1.218,.021,.457,.306,musicStaff,{rx:-.296,res:384});
    k.rect(0,0,.522,.336,1.379);
  });
}
function foldingChair(k,x,z,a){
  k.local(x,0,z,a,()=>{
    for(const side of sides){
      k.beam(side*.201,.023,.224,side*.201,.821,-.224,.017,chrome);
      k.beam(side*.201,.023,-.238,side*.201,.413,.181,.017,chrome);
      k.box(side*.201,.016,-.232,.048,.032,.056,ink);
      k.box(side*.201,.016,.224,.048,.032,.056,ink);
    }
    k.box(0,.445,0,.46,.062,.424,'#285586');
    k.box(0,.751,-.215,.474,.264,.048,'#2c628b',0,-.141);
    k.box(0,.813,-.209,.199,.039,.039,'#1d3f56');
    k.rect(0,0,.472,.526,.901);
  });
}


function cello(k,x,z,a){
  k.local(x,0,z,a,()=>{
    const walnut='#8c431b',maple='#b76925';
    k.beam(0,0,0,0,.331,0,.011,ink);
    for(const side of sides)k.beam(0,.263,-.089,side*.229,.013,.022,.014,ink);
    k.ball(0,.363,0,.238,.253,.118,walnut,2);
    k.ball(0,.667,0,.201,.193,.106,maple,2);
    k.box(0,.548,0,.254,.162,.147,walnut);
    k.box(0,.959,0,.065,.844,.046,walnut);
    k.box(0,.981,.064,.059,.728,.047,'#432b26');
    k.box(0,.414,.114,.092,.218,.043,'#412522');
    k.box(0,.523,.131,.156,.03,.022,'#f4ce7b');
    k.ball(0,1.419,.008,.05,.058,.044,walnut,1);
    for(let i=-1.5;i<=1.5;i++){
      k.beam(.009*i,.381,.149,.007*i,1.333,.089,.0024,'#f4daad',4);
      k.cyl(i*.025,1.306+i*.032,0,.013,.012,.094,'#432b26',7,0,0,half);
    }
    k.rect(0,0,.511,.323,1.468);
  });
}
function rehearsals(k){
  // Two rooms linked to the west side of the entrance hall.
  interiorWall(k,-12,0,11.94);
  for(const z of [-8.65,-3.52,3.52,8.65])k.local(-18,0,z,half,()=>windowUnit(k,0,0,4.68,true));
  for(let j=-7;j<=7;j++) {
    const x=-12+.748*j;
    k.box(x,1.972,-11.838,.726,3.65,.271,j%2?'#bd8654':'#d0a269');
    k.box(x,1.972,11.838,.726,3.65,.271,j%2?'#bd8654':'#d0a269');
    for(let i=-2;i<=2;i++){
      k.box(x+i*.121,1.97,-11.695,.027,3.59,.026,'#91643e');
      k.box(x+i*.121,1.97,11.695,.027,3.59,.026,'#91643e');
    }
  }
  k.box(-12,2.99,-11.593,8.11,.699,.155,'#8c2920');
  k.sign(-12,2.99,-11.51,8.05,.579,'长郡中学合唱团',{bg:'#a52624',fg:'#fff5d0',tracking:.448,res:640});
  for(let j=0;j<4;j++){
    const y=(4-j)*.239,z=-10.6+j*.753;
    k.box(-12,y/2,z,8.37,y,.74,'#955c34');
    k.box(-12,y,z,8.406,.067,.774,'#d5a767');
    k.box(-12,y-.089,z+.387,8.421,.033,.033,'#c7ccd0');
    for(let i=-3;i<4;i++)k.box(-12+i*1.15,y-.117,z+.376,.011,.181,.011,'#604a3b');
  }
  k.rect(-12,-9.499,8.468,3.089,1.022);
  for(const x of [-16.3,-7.75]){
    k.box(x,2.201,-11.297,.544,.879,.452,ink);
    for(let i=0;i<2;i++)k.cyl(x,2.04+.386*i,-11.046,.169,.169,.06,'#172438',18,0,half);
  }
  piano(k,-15.272,-3.773,half-.116);
  musicStand(k,-11.927,-5.615,0,true);
  foldingChair(k,-8.057,-1.649,-.51);
  bag(k,-8.045,.481,-1.593,'#a24232');
  k.local(-6.14,0,-8.83,-half,()=>clock(k,0,2.878,.046,.345));
  // Student orchestra. Leave a route through the centre of the seating fan.
  k.sign(-12,2.933,.144,7.237,.56,'器 乐 排 练 厅',{bg:null,fg:'#744737',tracking:.402,res:550});
  for(let tier=0;tier<3;tier++){
    const radius=3.32+tier*1.537,n=4+tier*2;
    for(let i=0;i<n;i++){
      const angle=(i-(n-1)/2)*(.353-tier*.061);
      const x=-12+radius*Math.sin(angle)+Math.sign(angle)*.277,z=1.929+radius*Math.cos(angle);
      foldingChair(k,x,z,pi+angle);
      musicStand(k,x-.606*Math.sin(angle),z-.606*Math.cos(angle),angle,(tier+i)%4!==2);
    }
  }
  musicStand(k,-12,2.134,pi,true);
  cello(k,-15.953,8.264,.42);cello(k,-15.272,8.164,.59);
  for(let i=0;i<3;i++){
    const x=-9.136+i*.824,z=10.415+.131*i,r=.309+i*.036;
    k.cyl(x,.718,z,r,r*.47,.467,'#935732',20);
    k.cyl(x,.974,z,r+.02,r+.014,.068,ink,20);
    k.cyl(x,1.014,z,r,r,.019,bone,20);
    for(let j=0;j<3;j++){
      const a=j*2*pi/3; k.beam(x,.618,z,x+r*Math.cos(a),.027,z+r*Math.sin(a),.022,chrome);
    }
    k.circle(x,z,r+.041,1.058);
  }
  k.local(-12,0,11.622,pi,()=>{
    k.box(0,1.86,.118,4.441,1.548,.177,'#3d6358');
    frame(k,0,1.86,.221,4.52,1.611,.054,.068,'#bab7a3');
    k.sign(0,1.856,.224,4.439,1.515,(c,w,h)=>{
      const {line,dot,word}=art(c,w,h,780,266);
      word(190,45,33,'校歌合奏    ·    分声部',bone);
      for(const y of [93,171]){
        for(let i=0;i<5;i++)line('#aacbc2',1.5,31,y+i*9,750,y+i*9);
        for(let i=0;i<28;i++){
          const x=49+25*i,b=y+18+Math.round(Math.sin(i*.74+y)*3)*4.5;
          dot(x,b,5,bone);line(bone,2,x+4,b,x+4,b-29);
          if(i%4===3)line(bone,2,x+11,y,x+11,y+36);
        }
      }
    },{bg:null,res:768});
  });
}
function mirrorPanel(k,x,z,w){
  k.box(x,1.889,z,w,3.244,.099,'#6d8087');
  k.sign(x,1.891,z+.056,w-.066,3.172,(c,W,H)=>{
    const {fill,line}=art(c,W,H,1200,380);
    const grad=c.createLinearGradient(0,0,62,380);
    grad.addColorStop(0,'#9aaeb4');grad.addColorStop(.327,'#d0d9d1');grad.addColorStop(1,'#aec3c5');
    fill(0,0,1200,380,grad);
    for(let i=-1;i<=12;i++){
      const x=51+i*105;
      fill(x,51,72,244,'#98acb5');
      for(let n=0;n<3;n++)fill(x+2+n*23,55,18,234,'#ced9d5');
      line('#f6ffff4f',39,x-82,369,x+92,1);line('#f8ffff38',15,x-50,369,x+120,1);
    }
    fill(0,289,1200,14,'#89999c');fill(0,303,1200,77,'#b7ae9f');
    for(let i=0;i<5;i++)fill(0,322+i*14,1200,1.55,'#859697');
    fill(0,0,1200,380,'#d9edf557');
  },{res:832});
  const n=Math.round(w/1.174);
  for(let j=1;j<n;j++)k.box(x+w*(j/n-.5),1.888,z+.062,.013,3.181,.018,'#647880');
}
function barre(k,x,z,w){
  for(const h of [.884,1.113]){
    k.beam(x-w/2,h,z,x+w/2,h,z,.028,'#bc874c',10);
    for(let i=-2;i<=2;i++){
      const X=x+i*w*.22;
      k.beam(X,.063,z-.243,X,h,z-.243,.018,chrome);
      k.beam(X,h,z-.247,X,h,z,.022,chrome);
    }
  }
  k.rect(x,z-.116,w,.379,1.167);
}
function danceStudio(k){
  interiorWall(k,12,4.051,11.95);
  mirrorPanel(k,12,-11.759,10.28);barre(k,12,-11.145,10.28);
  for(const z of [-8.64,-3.4,1.381])k.local(18,0,z,-half,()=>windowUnit(k,0,0,4.415,false));
  k.local(18,0,-4.132,-half,()=>barre(k,0,.783,13.53));
  k.local(12,0,3.937,pi,()=>{
    k.sign(0,2.973,.071,5.931,.51,'长郡中学舞蹈团',{fg:'#92341d',bg:null,tracking:.294});
    k.box(0,.467,.398,3.36,.93,.741,'#99643e');
    k.box(0,.971,.398,3.438,.078,.784,'#c49460');
    for(const x of [-1.198,1.198]){
      k.box(x,1.344,.36,.44,.676,.358,ink);
      for(const y of [1.203,1.511])k.cyl(x,y,.561,.135,.135,.069,'#182536',14,0,half);
      k.cyl(x,1.195,.601,.073,.073,.021,chrome,14,0,half);
    }
    k.box(0,1.135,.468,.848,.241,.429,'#424e59');
    for(let i=-3;i<=3;i++)k.cyl(.1*i,1.135,.701,.029,.029,.043,chrome,9,0,half);
    k.rect(0,.419,3.463,.812,1.706);
    for(let i=0;i<8;i++)k.cyl(3.373+i*.213,.488,.491,.094,.094,.97,i%2?'#7876b8':'#619d93');
    k.box(4.135,.168,.497,1.84,.331,.354,'#396679');
    k.rect(4.135,.497,1.862,.394,1.014);
  });
  piano(k,15.87,1.314,pi+.188);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=12+i*2.02,z=-4.307+j*2.482;
    k.patch(x,z,.197,.024,'#eadab5',.013);k.patch(x,z,.024,.192,'#eadab5',.014);
  }
}
function office(k){
  k.local(18,0,8,-half,()=>windowUnit(k,0,0,5.7,false));
  k.local(12,0,11.97,pi,()=>{
    cubbies(k,-3.605,.029);cubbies(k,-1.119,.029);
    for(let i=0;i<4;i++){
      const x=1.522+i*.893;
      k.box(x,1.042,.314,.869,2.084,.58,'#bfc9c7');
      for(let j=0;j<3;j++){
        const y=.394+.656*j;
        k.box(x,y,.615,.817,.618,.05,'#e1e4dc');
        k.box(x,y+.13,.651,.251,.034,.048,'#5e6b77');
        k.box(x,y+.196,.647,.241,.077,.023,chrome);
        k.box(x,y+.196,.662,.199,.034,.009,bone);
      }
      k.rect(x,.309,.87,.671,2.091);
    }
  });
  k.sign(12,2.727,4.206,6.534,.435,'长沙市长郡中学体育教研组',{bg:null,fg:navy,tracking:.26});
  k.sign(8.605,1.848,4.204,1.416,1.592,drills,{res:512});
  clock(k,15.936,2.509,4.226,.285);
  for(const x of [9.354,12.15,14.927]){
    const z=8.109;
    k.box(x,.811,z,2.194,.082,.862,'#b38965');
    k.box(x,.399,z,.073,.761,.699,'#d2d9d7');
    k.box(x,.078,z,1.5,.101,.583,'#636c71');
    k.box(x+.714,.403,z,.568,.749,.71,'#e7e6dc');
    for(let i=-1;i<=1;i++)k.box(x+.714,.414+i*.221,z+.359,.517,.197,.031,'#d1caba');
    k.rect(x,z,2.197,.88,.863);
    k.box(x,1,z,.067,.287,.073,'#484e56');
    k.box(x,1.231,z,.694,.406,.066,'#28333e');
    k.box(x,1.228,z+.039,.653,.368,.025,'#578395');
    k.box(x-.041,.871,z+.297,.451,.035,.159,ink);
    k.box(x-.789,.887,z,.308,.074,.429,bone,.137);
    k.box(x-.787,.927,z,.319,.018,.436,'#577491',.137);
    water(k,x+.777,.86,z,'#c95035');
    foldingChair(k,x+.065,z+.973,pi);
  }
  plant(k,16.84,5.105,1.177);
}
function gymLobby(k,lights){
  const w=36,d=24;
  walls(k,1,w,d,4.153);tileCeiling(k,lights,w,d,false);
  studioPartition(k,-1,6,[[-4.934,'合唱排练厅'],[4.95,'器乐排练厅']]);
  studioPartition(k,1,6,[[-3.548,'舞蹈排练厅'],[6.636,'体育教研组']]);
  rehearsals(k);danceStudio(k);office(k);
  k.box(0,1.942,-11.819,4.344,3.811,.293,'#804035');
  k.box(0,1.916,-11.632,4.19,2.724,.098,'#d8a55e');
  k.sign(0,1.911,-11.573,4.111,2.611,motto,{res:1024});
  k.rect(0,-11.751,4.377,.601,3.881);
  for(const s of sides){
    displayCase(k,s*4.037,-12,lights,s);
    plant(k,s*5.336,-9.531,1.102);plant(k,s*5.281,1.854,1.093);
    bench(k,s*4.782,-.362,half,2.652);
    bench(k,s*4.782,-7.995,half,1.909);
    k.local(5.863*s,0,-.21,-s*half,()=>{
      k.box(0,2.147,.068,2.461,1.475,.113,'#816e58');
      k.sign(0,2.147,.133,2.333,1.381,s===1?practiceBoard:activityPoster,{res:640});
    });
  }
  bag(k,-4.781,.512,.275,'#284e6b');water(k,-4.76,.512,-.613);
  k.local(0,0,12,pi,()=>{
    clock(k,0,3.341,.129,.339);
    k.box(3.484,1.679,.134,1.199,2.112,.145,'#475054');
    k.sign(3.484,1.68,.214,1.114,2.013,wayfinding,{res:448});
  });
  k.patch(0,10.641,3.32,1.734,navy,.016);
  for(const s of sides)k.patch(0,10.641+s*.728,3.106,.037,'#b5c7c9',.019);
  floorSurface(k,1,w,d);
  return {w,d,npcs:[[-1.19,1.858,.782],[-.884,.742,-2.971],[4.189,-3.789,half],[-9.82,-5.171,-.573],[13.998,-4.482,.02]],
    spots:[
      {x:4.08,z:-10.015,label:'看奖杯',text:'田径、乒乓球、女篮、武术、健美操，五支校队的奖杯挤满了柜子。仔细看，奖牌上的绸带已经有些褪色了。'},
      {x:-11.91,z:-4.531,label:'翻合唱谱',text:'谱架上摊着一份校歌的分声部练习谱。有几处换气的位置，被人用铅笔圈了出来。'},
      {x:-14.932,z:9.43,label:'看看大提琴',text:'两把大提琴并排靠在琴架上。谱架上的乐谱还没收，最后一排刚好看得见黑板。'},
      {x:11.82,z:-10.03,label:'到舞蹈房练功',text:'把杆下的地板磨得发亮，身后的十字胶带是排队形的点位。'}
    ]};
}
function activityPoster(c,w,h){
  const {word,line,dot,fill}=art(c,w,h,800,480);
  fill(0,0,800,480,'#f4ead4');
  fill(0,0,800,96,'#275974');word(400,48,42,'精毅体育    ·    选项走班');
  for(const [i,s] of ['篮球','乒乓球','羽毛球','健美操','足球','街舞'].entries()){
    const x=167+(i%3)*230,y=188+Math.floor(i/3)*146;
    const col=i%2?'#ba4c3a':'#246885';
    dot(x,y,53,col);word(x,y,27,s);
  }
  line('#bca477',2,50,408,750,408);
  word(400,442,24,'课前热身   ·   课后整理   ·   器材归位',ink);
}


function trainingWings(k){
  const x=17.755;
  k.patch(x,0,7.314,24,'#d1ac76',.011);
  for(let j=0;j<=37;j++)k.patch(14.2+j*.191,0,.009,23.997,'#b78656',.013);
  k.patch(x,0,6.295,19.772,'#b13f34',.015);
  k.patch(x,0,6.213,19.692,'#faf7db',.016);
  k.patch(x,0,6.126,19.603,'#3c8574',.017);
  for(let j=-6;j<7;j++){
    k.patch(x,j*1.452,6.115,.009,'#377768',.019);
  }
  for(const s of sides){
    k.patch(x+s*2.895,0,.018,19.312,'#dfe2ba',.02);
    k.patch(x,s*9.632,5.818,.014,'#dfe2ba',.02);
  }
  mirrorPanel(k,x,-11.744,6.25);
  barre(k,x,-11.227,6.243);
  k.local(14.138,0,0,half,()=>{
    mirrorPanel(k,0,.122,9.318);barre(k,0,.647,9.103);
  });
  k.local(x,0,12,pi,()=>{
    k.sign(0,2.94,.08,6.208,.615,'长郡中学武术队',{bg:'#ac2924',fg:'#ffecad',tracking:.414,res:608});
    k.sign(0,1.798,.088,5.246,.727,'习 武 修 身',{bg:null,fg:'#8b2b20',font:'STXingkai',tracking:.59,res:512});
    for(const s of sides){
      for(let i=0;i<6;i++){
        const u=1.954*s+.014*i;
        k.box(u,.072+.13*i,.737,1.919,.117,1.151,i%2?'#2e6a9c':'#4782b1');
        k.box(u,.103+.13*i,1.31,.316,.042,.021,'#1f4e7c');
      }
      k.rect(1.95*s,.747,2,1.181,.805);
    }
  });

  // A separate bay for changing shoes, footwork ladders and agility work.
  k.local(-17.784,0,-12,0,()=>{
    k.sign(0,3.122,.159,5.711,.469,'体 能 训 练 区',{bg:null,fg:navy,tracking:.43});
    for(let n=0;n<12;n++){
      const a=(n-5.5)*.482;
      k.box(a,1.096,.341,.478,2.191,.611,'#8eaab3');
      for(let j=0;j<2;j++){
        const y=.59+j*1.053;
        k.box(a,y,.662,.453,1.029,.043,n%3===2?'#bbd1d8':'#d5e1df');
        for(let g=0;g<4;g++)k.box(a,y+.379-.035*g,.692,.226,.017,.018,'#647983');
        k.box(a+.147,y-.16,.714,.048,.162,.042,ink);
        k.box(a-.086,y+.104,.692,.201,.116,.022,navy);
        k.sign(a-.086,y+.104,.708,.193,.109,String(1+n+j*12).padStart(2,'0'),{bg:null,fg:bone,res:88});
      }
    }
    k.rect(0,.349,5.894,.772,2.211);
  });
  k.local(-14.18,0,0,-half,()=>{
    cubbies(k,-1.356,.08);cubbies(k,1.356,.08);
    k.sign(0,2.827,.139,4.31,.294,'训练结束  ·  器材归位',{bg:null,fg:navy});
  });
  for(const z of [-8.81,8.653]){
    bench(k,-17.725,z,0,4.05);bag(k,-19.112,.513,z,'#2d617c');
    water(k,-16.754,.514,z,'#a54443');
  }
  for(const x of [-19.89,-18.37]){
    for(const s of sides)k.patch(x+s*.311,0,.036,8.473,ink,.012);
    for(let i=-9;i<=9;i++)k.patch(x,i*.459,.681,.083,'#f6d345',.019);
  }
  for(let i=-4;i<=4;i++){
    const x=-16.888+.368*Math.cos(i*pi),z=i*.869;
    k.box(x,.013,z,.244,.026,.238,'#d76124');
    k.cyl(x,.117,z,.021,.095,.188,'#f88a36');
    k.cyl(x,.14,z,.048,.058,.026,bone);
  }
  k.local(-17.715,0,12,pi,()=>{
    k.sign(0,1.933,.116,3.684,2.123,activityPoster,{res:640});
    for(const x of [-2.58,2.58])airUnit(k,x,.445);
  });
}
