// The science building is loaded one storey at a time. The documented 2F
// lecture hall, science fair, flight trainer and 5F computer room informed
// these interiors. Layouts, diagrams and electronic displays are original.
import * as T from 'three';
import {makeKit, randomStream, canvas, textureFor} from './kit.js';
import {blocks} from './campus.js';
import {makeLift} from './museum.js';
import {buildGarden} from './garden.js';
import {archDoor,bridgeX,scienceSteps} from './gardenHeight.js';
import {hongyiFacade} from './teachingExteriors.js';
import {gymElevation,officeElevation} from './gymElevation.js';

const PI=Math.PI,Q=PI/2,TAU=PI*2;
const {cos,sin,abs}=Math;
const navy='#1c3650', ink='#273642', slate='#516c78', frame='#a0b0b6', white='#f3efe3', paper='#fffaf1';
const brass='#d7a35e', sienna='#ad6540', walnut='#895441', maple='#ddb27b', tea='#187d80', coral='#e25b39';
const fonts='"Microsoft YaHei","PingFang SC",sans-serif';
const levels=['','科学大厅','阶梯教室','创新实验室','生态标本馆','第四机房','天文地理'];
const liftX=-4.8,liftZ=8.956;
const sill=.405,landingY=scienceSteps[scienceSteps.length-1].y+.004;
const mapX=-175+sill-9,archSill=.402;
const archX=mapX-archDoor.z-archSill,archZ=archDoor.x-bridgeX;
const galleryEnd=archZ+2.32;
const colors=['','#276c98','#835434','#107875','#346857','#286eaa','#1c547a'];
const sh=4.44;
const signOpts=(fg,bg,res=256)=>({fg,bg,res,pad:.11});
const sides=[-1,1];
function label(c,t,x,y,size,color,align='left',weight=700,face=fonts) {
  c.fillStyle=color;c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);
}
function line(c,pts,color,w=2,close=false){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();
  pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(close)c.closePath();c.stroke();
}
function polygon(c,pts,color){
  c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
}
function disk(c,x,y,r,fill,stroke=null,width=1){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function gradient(c,x,y,u,v,a,b){
  const g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g;
}
function paint(width,height,fn) {
  return (c,w,h)=>{c.save();c.scale(w/width,h/height);fn(c);c.restore()};
}
function arc(k,cx,cy,cz,rx,ry,r,color,n=28,theta=0,from=0,to=TAU){
  const p=a=>[cx+rx*cos(a)*cos(theta),cy+ry*sin(a),cz+rx*cos(a)*sin(theta)];
  for(let i=0;i<n;i++)k.beam(...p(from+(to-from)*i/n),...p(from+(to-from)*(i+1)/n),r,color,5);
}
function potted(k,x,z,tall=1) {
  const {cyl,ball,beam,rand,circle}=k,vertices=[],colors=[],faces=[];
  // A turned stoneware pot with a rolled lip and dark drainage saucer.
  cyl(x,.016,z,.205,.208,.032,'#9b9484',24);
  cyl(x,.214,z,.235,.173,.376,'#e3dfcd',24);
  cyl(x,.387,z,.237,.236,.011,'#b2a583',24);
  cyl(x,.417,z,.241,.248,.037,white,24);
  cyl(x,.435,z,.218,.216,.018,'#6e5541',24);
  for(let j=0;j<23;j++){
    const a=j*2.4,r=Math.sqrt((j+.5)/23)*.201;
    ball(x+cos(a)*r,.444,z+sin(a)*r,.019,.008,.015,j%3?'#a18769':'#e3d8ba');
  }
  function blade(x,y,z,a,len,tilt,tone){
    const start=vertices.length/3,col=new T.Color(tone);
    for(let i=0;i<=6;i++){
      const t=i/6,w=Math.pow(sin(PI*t),.86)*len*.272;
      const px=x+cos(a)*t*len,pz=z+sin(a)*t*len;
      const height=y+t*len*(tilt-.47*t);
      for(const s of [-1,0,1]){
        vertices.push(px+sin(a)*w*s,height+w*abs(s)*(.19+s*.104),pz-cos(a)*w*s);
        const light=(.67+t*.52)*(s===0?1.34:s===1?.79:1);
        colors.push(col.r*light,col.g*light,col.b*light);
      }
      if(i===0)continue;
      const n=start+i*3;
      faces.push(n-3,n-2,n,n-2,n+1,n,n-2,n-1,n+1,n-1,n+2,n+1);
    }
  }
  for(let j=0;j<11;j++){
    const a=j*2.41,r=.09+rand()*.177,h=.55+tall*(.17+rand()*.78);
    const px=x+r*cos(a),pz=z+r*sin(a);
    beam(x,.426,z,px,h,pz,.009,'#57764b',5);
    for(let i=0;i<6;i++){
      const t=.36+.128*i,theta=a+2.41*i;
      const tint=['#4a8643','#477f59','#31715a','#85a747'][(i+j)%4];
      blade(x+r*t*cos(a),.426+t*(h-.426),z+r*t*sin(a),theta,.164+.067*sin(i*1.6+j*.264),.41+.133*i,tint);
    }
  }
  const leaves=new T.BufferGeometry();
  leaves.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  leaves.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  leaves.setIndex(faces);leaves.computeVertexNormals();
  const crown=new T.Mesh(leaves,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  crown.name='求真楼 · 绿植';crown.receiveShadow=true;crown.castShadow=true;
  k.add(crown);
  circle(x,z,.295,1);
}
function boardFrame(k,x,y,z,w,h,art,color=slate,res=640){
  k.box(x,y,z,w+.11,h+.11,.083,color);
  k.box(x,y,z+.048,w+.032,h+.032,.021,'#c2c8bf');
  k.sign(x,y,z+.064,w,h,art,{res});
}
function stool(k,x,z,tint){
  const {box,cyl}=k;
  for(const a of sides)for(const b of sides)box(x+.154*a,.213,z+.141*b,.036,.422,.036,slate);
  box(x,.137,z,.345,.039,.038,slate);
  cyl(x,.464,z,.227,.227,.082,tint,12);
}
// From the east entrance, -X in the room points south, towards the pond.
// The outer face of the two sets of glass doors is on the axis of the
// arched bridge. Windows across the room face the side of Tuqiang gym.
function campusView(room,floor){
  // Bake the garden in its own campus coordinates. This keeps shadow spots,
  // the reflection pass and the outside collision grid in their own space.
  const outside=new T.Group(),k=makeKit(outside,1904,{terrain:false});
  outside.name='求真楼 · 临池窗景';
  room.local(mapX,-landingY-(floor-1)*3.8,-bridgeX,-Q,()=>{
    k.ground('stone',-97,-200,99,102,.0015);
    buildGarden(k);
    hongyiFacade(k);
    officeElevation(k);
    gymElevation(k);
    // The same planter and individual trees as in campus.js, including the
    // two trees west of the gym that silhouette the arched roof from 2F.
    k.box(-80,.16,-200,9,.32,1.24,'#989887');
    k.box(-80,.32,-200,9.07,.072,1.31,'#d8ceba');
    k.shrub(-80,-200,8.76,1,.7,.40,2);
    for(const [x,z] of [[-115,-202],[-123,-201],[-126,-236],[-106,-217],[-62.28,-171.28]]){
      k.tree(x,z,8+k.rand()*3,Math.floor(k.rand()*3));
    }
    courtyardEdges(k);
    k.finish();
    for(const tick of k.animations)room.anim(tick);
    room.add(outside);
    const pond=outside.getObjectByName('澄池 · 倒影');
    if(pond){
      // A narrow window looks south into the outdoor map. Convert the game
      // camera to that map only for the pond's small reflection texture.
      const reflect=pond.onBeforeRender,fromRoom=room.getMatrix().invert();
      const lens=new T.PerspectiveCamera(),frustum=new T.Frustum(),pv=new T.Matrix4();
      const windows=new T.Box3(new T.Vector3(floor===1?archX-.2:-9.12,.01,-9),
        new T.Vector3(-8.999,3.52,floor===1?galleryEnd:9));
      lens.matrixAutoUpdate=false;
      pond.onBeforeRender=(renderer,scene,camera)=>{
        pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
        if(!frustum.setFromProjectionMatrix(pv).intersectsBox(windows))return;
        lens.projectionMatrix.copy(camera.projectionMatrix);
        lens.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
        lens.matrix.multiplyMatrices(fromRoom,camera.matrixWorld);
        lens.updateMatrixWorld(true);
        reflect.call(pond,renderer,scene,lens);
      };
    }
    outside.traverse(o=>{
      if(o.customDepthMaterial)o.material.addEventListener('dispose',()=>o.customDepthMaterial.dispose());
    });
  });
}

function courtyardEdges(k){
  // The three apartment blocks and perimeter walls west of the gym are
  // visible through the far panes. The footprints follow the outdoor map.
  const {box,patch,local}=k;
  patch(-78,-185,246,263,'#889e7c',-.08);
  for(const [x,z,w,d,h] of [[-141,-182.2,.37,173.5,2.39],[-52.42,-268.87,177.6,.39,6]]){
    box(x,h/2,z,w,h,d,'#c5cac1');
    box(x,h+.056,z,w+.19,.13,d+.19,'#7a868a');
    box(x,.28,z,w+.135,.56,d+.135,'#818e90');
    const n=Math.floor(Math.max(w,d)/4);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5;
      box(x+(w>d?t*w:0),h/2,z+(d>w?t*d:0),.47,h+.22,.47,'#aaa9a2');
    }
  }
  for(let b=0;b<3;b++){
    const z=-210-(b+.5)*59/3,n=[6,5,7][b],h=n*3.11,w=26,d=59/3-.35;
    local(-126,0,z,0,()=>{
      box(0,h/2,0,w,h,d,['#d1c3ac','#d6cfbe','#b7bdba'][b]);
      box(0,h+.164,0,w+.51,.335,d+.51,'#858a8e');
      box(-3.2,h+1.064,-3.52,7.4,2.08,5.7,'#bbc1bc');
      for(const j of [0,1]){
        const L=j?d:w;
        local(j?w*.5:0,0,j?0:d*.5,j*Q,()=>{
          for(let f=0;f<n;f++){
            const y=1.586+f*3.11;
            box(0,y-1.129,.031,L,.169,.225,'#d7d8cf');
            const bays=Math.floor(L/3);
            for(let a=0;a<bays;a++){
              const u=(a+.5-bays*.5)*L/bays;
              box(u,y,.053,1.818,1.783,.131,(a+f)%3?'#536b81':'#435d70');
              box(u,y,.129,.085,1.786,.036,'#d3d8cf');
              box(u,y+.376,.129,1.823,.075,.036,'#d3d8cf');
              if((a+2*f)%4===0)box(u+.649,y-.787,.277,.811,.494,.438,'#afafa4');
            }
          }
        });
      }
    });
  }
  for(const side of sides)for(let j=-5;j<=6;j++){
    const x=-89+j*20.75,h=32.1+7.36*cos(j*3.693+side),z=side===1?-101:-305;
    box(x,h/2,z,20.4,h,12,'#a1b5c2');
    for(let f=0;f<h/3.3-1;f++)box(x,1.7+f*3.3,z-side*6.07,19.52,1.546,.208,'#6f8ca1');
  }
}

function gardenEntry(k){
  const {box,ground,beam,sign,cyl,local}=k;
  const granite='#969d9f',bright='#d9deda',dark='#415159',stone='#b5b0a4';
  const glass=new T.MeshLambertMaterial({color:'#90bbc0',transparent:true,opacity:.136,side:T.DoubleSide,depthWrite:false});
  function pane(x,y,z,w,h){
    const o=new T.Mesh(new T.PlaneGeometry(w,h),glass);
    o.position.set(x,y,z);o.name='求真楼 · 临池玻璃门';k.add(o);
  }
  // Landing, three granite risers, soffit and recessed lamps on the outside.
  for(const {y:h,half:a,edge} of scienceSteps){
    const y=h-landingY,z=sill-edge,w=2*a;
    box(0,y-.075,z/2,w,.15,-z,stone);
    ground('stone',0,z/2,w-.008,-z-.003,y+.002);
    box(0,y-.021,z,w+.026,.039,.041,'#d6d3c8');
    for(let j=-3;j<=3;j++)box(j*.792,y+.005,z+.182,.007,.006,.35,'#867e79');
    for(let j=0;j<3;j++)box(0,y+.007,z+.066+.028*j,w-.236,.008,.009,'#8c8b86');
  }
  // Clip the canopy at the glass plane. Its outer edge remains aligned
  // with the campus model while the sign inside the lobby stays clear.
  const overhang=(x,y,w,h,edge,color)=>box(x,y-landingY,(sill-edge)*.5,w,h,edge-sill,color);
  overhang(0,3.404,10.98,.174,1.851,'#797d7c');
  overhang(0,3.305,10.836,.043,1.8215,'#a4a8a5');
  for(let j=-4;j<=4;j++){
    overhang(j*1.116,3.281,.016,.026,1.847,'#797f80');
    if(!(j%2))cyl(j*1.116,3.274-landingY,sill-1.47,.116,.121,.044,'#f9efcc',18);
  }
  box(0,3.614,-.079,18,1.652,.204,'#eeece4');
  box(0,3.35,.079,18,.126,.151,'#bec5c3');
  box(0,1.425,-.179,.393,2.865,.629,granite);
  box(0,1.439,.143,.388,2.873,.059,'#c9c9c4');
  for(const s of sides){
    const x=1.322*s;
    box(s*3.15,.212-landingY,sill-1.573,.186,.424,2.497,'#96958b');
    box(s*3.15,.443-landingY,sill-1.573,.214,.058,2.53,'#cfcec3');
    box(x,.004,sill-.879,2.09,.016,.433,'#787a72');
    for(let j=0;j<9;j++)box(x,.013,sill-.69-.047*j,2.088,.006,.016,'#a29e95');
    // The pillars match the outside reveal. The two sets of pull bars have
    // metal feet on both sides of the glass and a frosted safety stripe.
    box(s*2.696,1.421,-.287,.614,2.841,1.09,granite);
    box(s*2.695,1.511,.247,.635,3.022,.132,'#d3d4cf');
    box(s*2.699,.175,.321,.632,.349,.04,dark);
    box(s*4.258,1.413,-.044,2.533,2.844,.288,'#f0ede1');
    box(s*4.258,.489,.111,2.536,.979,.092,'#cadcdf');
    box(s*4.258,.985,.151,2.542,.039,.122,'#6c828f');
    box(s*4.258,.079,.16,2.537,.157,.112,'#556973');
    for(let j=0;j<5;j++)box(s*2.695,.539+j*.462,.316,.636,.011,.019,'#b0b4b0');
    box(x,2.595,-.053,2.239,.53,.118,'#415059');
    pane(x,1.009,-.041,2.279,2.036);
    pane(x,2.252,-.041,2.239,.452);
    for(const y of [.041,2.01,2.498])box(x,y,-.026,2.278,.075,.124,granite);
    for(const v of sides){
      const u=x+v*.094;
      box(x+v*.564,1.047,.014,1.106,.091,.036,'#c6e1df');
      box(x+v*.552,.103,.001,1.126,.126,.076,granite);
      box(x+v*.028,1.044,.004,.048,2.035,.084,'#829099');
      box(x+v*.705,1.049,.031,.049,2.028,.083,granite);
      box(x+v*1.108,1.275,-.01,.051,2.55,.126,bright);
      for(const t of sides){
        const z=t*.17;
        for(const y of [.818,1.373])beam(u,y,z,u,y,t*.061,.021,granite,10);
        beam(u,.776,z,u,1.421,z,.019,bright,10);
      }
      for(const j of [-1,0,1])box(x+v*.61+j*.114,1.048,.037,.069,.041,.014,'#629799');
      box(x+v*.48,2.257,.005,.041,.433,.058,granite);
    }
    box(x,1.994,.083,.327,.08,.132,granite);
    box(x,2.771,.057,.954,.303,.127,dark);
    sign(x,2.771,.125,.883,.236,'安全出口',{bg:'#138258',fg:'#f4ffea',tracking:.164,res:244});
    // Tall sidelights flank the solid entrance wall.
    local(s*7.24,0,0,0,()=>{
      box(0,.476,-.017,3.538,.955,.278,'#c8dadb');
      box(0,.071,.119,3.549,.142,.117,'#617581');
      box(0,.989,.063,3.556,.089,.331,'#c5c6c1');
      for(let j=-2;j<=2;j++)box(j*.849,1.974,.006,.066,1.969,.16,'#51636a');
      for(const y of [1.098,2.374,2.87])box(0,y,.016,3.48,.062,.138,'#536b78');
      pane(0,1.943,-.004,3.453,1.939);
    });
  }
  box(0,3.103,.075,1.644,.336,.115,'#314e61');
  sign(0,3.103,.143,1.555,.255,'澄 池   ↑',{bg:null,fg:white,tracking:.255,res:303});
  for(let j=0;j<3;j++)box(0,.01,.071+j*.053,4.862,.019,.017,'#819297');
}

// The entrance beside the old arch is in the projecting eastern wing. The
// short gallery follows the lift shaft then widens at the turn in the facade.
function archGallery(k){
  const {box,rect,local,sign,beam}=k;
  const corner=-85-bridgeX,inner=liftX-2.224,end=galleryEnd;
  const cap=3.14,base='#71818b',wall='#edece4',dado='#c9dce3';
  function run(x,z,a,width){
    local(x,0,z,a,()=>{
      box(0,cap/2,-.09,width,cap,.18,wall);rect(0,-.09,width,.18,cap);
      box(0,.463,.016,width,.926,.035,dado);
      box(0,.938,.026,width,.046,.063,base);
      box(0,.074,.031,width,.148,.071,'#515f6a');
      box(0,cap-.089,.02,width,.107,.077,'#d6d7ce');
    });
  }
  const span=(from,to)=>(from+to)*.5;
  const gallery=span(-9,inner),hallWidth=inner+9;
  run(inner,span(9,end),-Q,end-9);
  // The last bank of windows before the return belongs to the same run as
  // the sidelights in the lobby. Looking through it gives the view of Hongyi
  // and the eastern end of the pond, unobstructed by the turn.
  local(-9,0,span(9,corner),Q,()=>{
    const w=corner-9;
    box(0,.467,-.087,w,.935,.183,dado);rect(0,-.087,w,.183,cap);
    box(0,.074,.019,w,.148,.086,'#515f6a');
    box(0,.947,.02,w,.089,.302,base);
    box(0,cap-.166,-.084,w,.334,.201,wall);
    box(0,cap-.089,.02,w,.107,.077,'#d6d7ce');
    for(let i=-2;i<=2;i++){
      const x=i*(w-.085)*.25;
      box(x,1.914,-.027,.078,2.047,.138,slate);
      box(x+.018,1.914,.041,.02,2.047,.04,'#95a7af');
    }
    for(const y of [1.002,2.374,2.792])box(0,y,-.027,w,.069,.142,slate);
    for(const s of sides){
      box(s*.113,1.723,.074,.024,.287,.042,slate);
      box(s*.093,1.723,.108,.054,.023,.088,slate);
    }
    const pane=new T.Mesh(new T.PlaneGeometry(w,1.838),new T.MeshLambertMaterial({
      color:'#91bcc8',transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide
    }));
    pane.name='求真楼 · 牌坊连廊窗';pane.position.set(0,1.888,-.036);k.add(pane);
  });
  run(span(archX,-9),corner,0,-9-archX);
  run(span(archX,inner),end,PI,inner-archX);
  box(gallery,(sh+2.754)*.5,9.036,hallWidth,sh-2.754,.219,wall);
  rect(gallery,9.036,hallWidth,.22,sh-2.754,2.754);
  box(gallery,2.923,8.875,1.43,.313,.121,navy);
  sign(gallery,2.923,8.807,1.314,.253,'牌坊侧门  ↑',{ry:PI,bg:null,fg:paper,res:252});
  for(const [a,b,start,stop] of [[-9,inner,9,end],[archX,-9,corner,end]]){
    const x=span(a,b),z=span(start,stop),w=b-a,d=stop-start;
    box(x,cap+.09,z,w+.06,.18,d+.04,wall);
    box(x,-.067,z,w,.139,d,'#e5e4dc');
    for(let u=Math.ceil(a/.75)*.75;u<b;u+=.75)box(u,.003,z,.012,.004,d,'#afb3ad');
    for(let v=9.75;v<=stop;v+=.75)if(v>=start)box(x,.003,v,w,.004,.012,'#afb3ad');
    for(let v=start+1.094;v<=stop-.72;v+=2.32){
      box(x,cap-.044,v,.332,.092,1.237,base);
      box(x,cap-.091,v,.289,.021,1.177,'#fffdec');
    }
  }
  for(const x of [-8.785,inner-.215])box(x,.006,11.002,.064,.005,3.993,'#425e73');
  // The door is in the same world position as its exterior counterpart.
  const {w,h,y}=archDoor,half=w/2,transom=2.905-y;
  for(const [a,b] of [[corner,archZ-half],[archZ+half,end]])run(archX,span(a,b),Q,b-a);
  local(archX,0,archZ,Q,()=>{
    box(0,(cap+transom)/2,-.09,w,cap-transom,.18,wall);
    box(0,cap-.089,.02,w,.107,.077,'#d6d7ce');
    rect(0,-.087,w,.174,cap);
    const mat=new T.MeshLambertMaterial({color:'#80afc5',opacity:.103,transparent:true,
      depthWrite:false,side:T.DoubleSide});
    const glass=new T.Mesh(new T.PlaneGeometry(w-.075,transom-.176),mat);
    glass.name='求真楼 · 牌坊侧门';glass.position.set(0,(transom+.166)/2,.031);k.add(glass);
    // Match the two channels, transom and pull bars in gardenElevation().
    const chrome='#c9cbc5',front=1.684-archSill;
    for(const s of sides){
      for(const u of [.041,half-.025])box(s*u,1.499-y,.003,.064,2.841,.093,'#a3abac');
      box(s*.52,.186-y,-.001,.94,.183,.091,'#878e92');
      box(s*.52,1.341-y,.012,.939,.065,.054,'#abbfc2');
      for(const v of [-1,1]){
        for(const j of [1.065,1.617])beam(s*.144,j-y,v*.052,s*.144,j-y,v*.154,.018,chrome,8);
        beam(s*.144,1.019-y,v*.154,s*.144,1.673-y,v*.154,.022,chrome,9);
      }
      box(s*1.251,2.87-y,-.712,.082,.096,1.332,'#898e8f');
      beam(s*1.247,3.265-y,-.279,s*1.247,2.899-y,-1.236,.019,'#939d9e',8);
    }
    for(const j of [.02,h+.007,transom])box(0,j,0,w+.037,.059,.1,'#87979b');
    box(0,transom+.135,.072,.875,.242,.104,slate);
    sign(0,transom+.135,.129,.82,.2,'安全出口',{bg:'#148058',fg:'#fcffeb',tracking:.118,res:184});
    box(0,2.942-y,-.7545,2.896,.081,1.417,'#b7c3c2');
    box(0,2.951-y,archSill-1.868,2.925,.106,.072,'#737e85');
    box(0,.008,.33,w-.075,.012,.527,'#6d777b');
    for(let i=0;i<9;i++)box(0,.016,.105+i*.056,w-.094,.008,.021,'#929b9b');
    box(0,-y*.5,-front*.5,2.74,y,front,'#bcbcb2');
    box(0,-(y+landingY)*.5,-front*.5,2.724,landingY-y,front-.024,'#92958c');
    box(0,-.006,archSill-1.671,2.759,.019,.049,'#dad9cf');
    for(let j=0;j<3;j++)box(0,.001,archSill-1.534+.046*j,2.532,.005,.021,'#757c7a');
  });
  // The two signs face the opposite approaches to the turn.
  box(gallery,1.739,end-.046,1.522,.36,.085,navy);
  sign(gallery,1.739,end-.094,1.406,.281,'牌 坊  →',{ry:PI,bg:null,fg:paper,res:196});
  box(inner-.052,1.709,archZ,.095,.375,1.542,navy);
  sign(inner-.107,1.709,archZ,1.438,.296,'←  科学大厅',{ry:-Q,bg:null,fg:paper,res:224});
}

function hallway(k,floor,shadow) {
  const {box,sign,rect,local}=k;
  const vertical=floor===2,night=floor===6,accent=colors[floor];
  const plaster=vertical?'#f8eee1':night?'#30517d':'#f6f3e8';
  const dado=vertical?'#bf8961':night?'#264364':floor===3?'#b7d7cc':'#c9dce3';
  const dark=night?'#102944':'#70828c';
  const slab=vertical?'#dfc79f':night?'#223657':'#eae9dc';
  const panels=vertical?'#dcb48d':night?'#2d5074':'#e7e7dc';
  const lightEnds=[],panelsY=sh-.134;
  // Continuous floor, walls with skirting, aluminium window rails.
  box(0,-.126,0,18.32,.24,18.32,dado);
  box(0,sh+.11,0,18.35,.22,18.35,slab);
  if(!night)campusView(k,floor);
  if(floor===1)archGallery(k);
  for(const s of sides) {
    // Leave a full-height opening on the south side. The two jambs of
    // makeLift replace the skirting, wall and collision across this bay.
    const runs=s<0?[[-9.15,9.15]]:floor===1?[[liftX+2.19,9.15]]:[[-9.15,liftX-2.19],[liftX+2.19,9.15]];
    for(const [a,b] of runs){
      const x=(a+b)/2,w=b-a;
      box(x,sh/2,s*9.09,w,sh,.18,plaster);
      box(x,.46,s*8.98,w,.92,.06,dado);
      box(x,.956,s*8.966,w,.045,.08,vertical?walnut:dark);
      box(x,.083,s*8.956,w,.166,.084,dark);
      rect(x,s*9.09,w,.18,sh);
    }
    rect(s*9.09,0,.18,18.33,sh);
    local(s*9,0,0,-s*Q,()=>{
      if(s<0&&floor===1)return gardenEntry(k);
      if(night)box(0,sh/2,-.084,18,sh,.169,plaster);
      box(0,.48,-.035,18,.96,.146,dado);
      box(0,.089,.071,18,.178,.075,dark);
      box(0,.991,.038,18,.083,.285,vertical?'#e0c8a8':paper);
      box(0,3.968,-.064,18,.954,.16,plaster);
      for(let i=0;i<4;i++){
        const cx=(i-1.5)*4.5;
        if(!night){
          box(cx,2.953,.006,4.37,.067,.13,'#49617c');
          box(cx,1.091,.025,4.39,.096,.17,'#56728c');
          for(let j=-1;j<=1;j++){
            box(cx+j*1.033,2.272,-.001,.066,2.454,.135,slate);
            box(cx+j*1.033+.03,2.26,.055,.018,2.429,.05,frame);
          }
          const drop=vertical?1.21+i*.07:.31+(i%3)*.173;
          box(cx,3.51-drop/2,.142,4.218,drop,.051,vertical?'#f3e9d1':'#b5c8c9');
          box(cx,3.51-drop,.146,4.218,.046,.068,slate);
          for(let j=0;j<5;j++)box(cx+2.031-(j*.06),2.18,.174,.057,2.354,.105,j%2?'#acbac0':'#869eaa');
        }
      }
      for(let i=-2;i<=2;i++){
        const x=i*4.5;
        box(x,sh/2,.038,.356,sh,.37,vertical?'#c7956f':night?'#143454':'#e2e1d8');
        for(const sx of sides)box(x+sx*.173,sh/2,.233,.024,sh,.05,vertical?'#624c43':dark);
        box(x,.083,.222,.401,.167,.101,dark);
      }
      box(0,3.569,.191,18,.151,.18,vertical?maple:dark);
    });
  }
  // A grid of downstands and flush light strips. In the lecture theatre
  // the slotted timber ceiling alternates with cool rectangular panels.
  for(let i=-3;i<=3;i++){
    const x=i*2.51;
    box(x,panelsY+.06,0,2.472,.104,17.85,panels);
    if(vertical)for(let n=-11;n<=11;n++)
      box(x+n*.106,panelsY-.014,0,.073,.05,17.83,n%2?'#dec8a1':'#ebd9b8');
    for(let n=-2;n<=2;n++){
      const z=n*3.57;
      if(night&&abs(i)<2&&n<2)continue;
      const w=vertical?.43:.236;
      box(x,sh-.211,z,w+.081,.082,1.62,night?'#4e7989':frame);
      lightEnds.push([x,sh-.255,z,w,1.504]);
    }
  }
  for(const z of [-5.31,5.31]){
    box(0,4.195,z,18,.314,.29,night?'#1b334f':white);
    if(vertical)lightEnds.push([0,4.032,z,17.48,.177]);
    for(let i=-2;i<=2;i++){
      const x=i*3.81;
      box(x,4.162,z+.479,1.139,.083,.495,frame);
      for(let j=-3;j<=3;j++)box(x,4.115,z+.479+.061*j,1.06,.013,.026,slate);
    }
  }
  const pos=[];
  for(const [x,y,z,w,d] of lightEnds) {
    const a=x-w*.5,b=x+w*.5,m=z-d*.5,n=z+d*.5;
    pos.push(a,y,m,b,y,m,b,y,n, a,y,m,b,y,n,a,y,n);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  k.add(new T.Mesh(g,new T.MeshBasicMaterial({color:night?'#94cff0':'#fffdf2',side:T.DoubleSide})));
  // Exit and brushed metal lift, both are reached from the rear aisle.
  local(0,0,8.831,PI,()=>{
    box(0,1.245,0,2.69,2.49,.196,slate);
    for(const s of sides) {
      box(s*.612,1.21,.116,1.187,2.398,.087,'#426e80');
      box(s*.61,1.336,.195,1.044,1.759,.041,'#a4c2bf');
      box(s*.61,1.984,.222,1.031,.052,.044,slate);
      box(s*.128,1.112,.316,.04,.541,.038,frame);
      for(const n of sides)box(s*.128,1.118+n*.224,.268,.043,.049,.102,slate);
    }
    box(0,2.737,.083,1.25,.35,.105,slate);
    sign(0,2.737,.142,1.153,.296,'安全出口',{bg:'#0c855d',fg:paper,tracking:.18});
    boardFrame(k,-4.63,1.774,.015,2.92,1.84,paint(720,454,c=>{
      c.fillStyle='#edf3ef';c.fillRect(0,0,720,454);
      c.fillStyle=accent;c.fillRect(0,0,720,104);
      label(c,'科学馆',38,53,48,paper);
      label(c,'楼 层 索 引',670,55,29,paper,'right');
      for(let i=1;i<=6;i++){
        const y=440-55*i;
        if(i===floor){c.fillStyle='#ecbc69';c.fillRect(24,y-1,671,51)}
        label(c,i+' F',52,y+25,30,navy);
        label(c,levels[i],170,y+25,32,navy);
        if(i===floor)label(c,'本层',653,y+25,24,navy,'right');
        line(c,[[35,y+51],[681,y+51]],'#95b3b6');
      }
    }),slate,512);
  });
  rect(0,8.927,2.74,.53,2.5);
  shadow(liftX,8.73,4.45,.39);
  if(floor===1)potted(k,-8.002,galleryEnd-.662);
  else potted(k,-8.233,7.95);
  potted(k,7.95,7.95);
  const lamp=new T.PointLight(night?0x89baff:0xffedcc,night?11:8.45,12,1.62);
  lamp.position.set(-2.51,2.968,-3.57);k.add(lamp);
  const lamp2=new T.PointLight(night?0xffbf6b:0xfff8e8,night?12:9,12,1.71);
  lamp2.position.set(2.51,2.948,3.57);k.add(lamp2);
}
function tiles(k,floor,feet) {
  const theme=['','#e1e4dd','#cbb59c','#d2ded3','#c2cace','#cbdbdd','#273955'][floor];
  const ink=['','#405974','#986750','#6b8784','#6b8c78','#678492','#263e5a'][floor];
  const art=paint(1800,1800,c=>{
    const rand=randomStream(381);
    c.fillStyle=theme;c.fillRect(0,0,1800,1800);
    const tile=floor===4?60:75;
    for(let i=0;i<1800;i+=tile)for(let j=0;j<1800;j+=tile) {
      c.fillStyle='rgba(251,249,220,'+rand()*.114+')';c.fillRect(i+1,j+1,tile-1,tile-1);
      c.strokeStyle='rgba(24,44,53,.27)';c.lineWidth=1.41;c.strokeRect(i,j,tile,tile);
    }
    for(let i=0;i<42000;i++){
      c.fillStyle=i%2?'#43596515':'#f4ead228';
      c.fillRect(rand()*1800,rand()*1800,rand()*2.5,rand()*2.4);
    }
    for(const s of [34,58]){
      c.strokeStyle=ink;c.lineWidth=s===34?12:2.8;c.strokeRect(s,s,1800-2*s,1800-2*s);
    }
    for(const x of [0,1800]){
      c.fillStyle=gradient(c,x,0,x===0?370:1430,0,'#ffedaf78','#fff8d000');
      if(floor!==6)c.fillRect(x===0?0:1430,0,370,1800);
    }
    for(let i=0;i<12;i++){
      c.strokeStyle='#1a31440b';c.lineWidth=6.8;c.strokeRect(i*6,i*6,1800-i*12,1800-i*12);
    }
    for(const [x,z,w,d,amount] of feet)for(let i=0;i<7;i++) {
      const scale=(i+1)*3.5;
      c.fillStyle='rgba(12,29,40,'+amount*(.089-i*.011)+')';
      c.fillRect(900+(x-.5*w)*100-scale,900+(z-.5*d)*100-scale,100*w+scale*2,100*d+scale*2);
    }
  });
  k.sign(0,.003,0,18.04,18.04,art,{rx:-Q,res:1800});
}


// The valley and the Xiang River form one continuous landscape across the
// simulator's three displays. The original illustration has no online assets.
function river(c,w,h,seed=6) {
  const random=randomStream(seed);
  c.fillStyle=gradient(c,0,0,0,h*.56,'#2375ad','#fff5d8');c.fillRect(0,0,w,h);
  disk(c,w*.71,h*.285,h*.089,'#fff1ba');
  for(let i=0;i<27;i++){
    const x=random()*w,y=random()*h*.31;
    c.fillStyle='#fffbed76';c.beginPath();c.ellipse(x,y,h*(.088+random()*.14),h*(.012+random()*.014),-.038,0,TAU);c.fill();
  }
  for(let i=0;i<3;i++){
    const pts=[[0,h]];
    for(let x=0;x<=80;x++)pts.push([x*w/80,(.439+.05*i+.041*cos(x*.25+i)+.043*sin(x*.47+i)+.023*random())*h]);
    polygon(c,[...pts,[w,h]],['#91b6bb','#67959a','#487b80'][i]);
  }
  polygon(c,[[w*.441,h*.53],[w*.509,h*.53],[w*.92,h],[w*.108,h]],'#68b1c9');
  for(let i=0;i<121;i++){
    const j=random(),m=i%2?-1:1;
    const x=(.47+m*(j*.29+.082+random()*.26))*w;
    const y=(.56+j*.5)*h,H=(.05+random()*.182)*h*(.42+j),b=h*(.021+.062*j);
    c.fillStyle=['#5a7a95','#5a8da4','#8ea7ae','#a8846e','#568192'][i%5];c.fillRect(x,y-H,b,H);
    c.fillStyle='#eff5e7a3';c.fillRect(x,y-H,b*.294,H);c.fillRect(x,y-H,b,H*.032);
    for(let n=0;n<6;n++)c.fillRect(x+b*.39,y-H*(.874-.149*n),b*.515,H*.059);
  }
  c.fillStyle='#e6e4d1';c.fillRect(w*.22,h*.736,w*.52,h*.021);
  for(let i=0;i<5;i++)c.fillRect(w*(.277+.095*i),h*.75,w*.008,h*.069);
  for(let i=0;i<13;i++)c.fillRect(w*(.404+random()*.164),h*(.76+random()*.223),w*.013,h*.004);
}
function flightTrainer(k,x,z,shadow){
  const {box,beam,cyl,sign,local,rect}=k;
  local(x,0,z,0,()=>{
    box(0,.085,0,3.66,.17,3.53,slate);box(0,.181,0,3.55,.049,3.4,'#3d4650');
    for(let i=-4;i<=4;i++)box(i*.39,.208,0,.01,.012,3.32,ink);
    for(const a of sides){
      box(a*1.782,.121,0,.064,.085,3.5,brass);
      box(a*1.045,.36,.157,.203,.358,.7,ink);
      box(a*1.045,1.022,.154,.122,1.49,.288,navy);
      cyl(a*1.04,1.63,.159,.178,.178,.23,slate,18,0,0,Q);
      box(a*.474,.574,.45,.119,.707,.662,ink);
      box(a*.476,.929,.395,.164,.114,.778,slate);
      cyl(a*.482,1.038,.072,.029,.052,.196,frame,8);
      k.ball(a*.482,1.133,.072,.053,.057,.067,coral,1);
      box(a*.206,.462,-.549,.201,.074,.33,slate,0,.49);
    }
    // The dark semicircular yoke matches the photographed simulator frame.
    arc(k,0,1.614,.153,1.046,1.063,.085,'#203c60',33,0,0,PI);
    box(0,.44,.61,.786,.437,.717,ink);
    box(0,.672,.615,.81,.19,.679,'#364965');
    box(0,1.206,.929,.838,1.293,.178,'#192f46',0,.142);
    box(0,1.675,.998,.517,.39,.217,'#213248',0,.144);
    for(const a of sides) {
      box(a*.342,1.293,.968,.094,1.047,.221,'#774238',0,.151);
      box(a*.221,1.182,1.038,.074,1.147,.091,coral,0,.139,a*.127);
    }
    box(0,.812,-.488,1.146,.763,.448,'#28303d');
    box(0,1.23,-.501,1.209,.21,.458,'#27313d',0,.135);
    for(let i=-2;i<=2;i++) {
      cyl(i*.199,1.088,-.239,.082,.082,.041,frame,16,0,Q);
      cyl(i*.199,1.088,-.212,.066,.066,.028,navy,16,0,Q);
      for(let j=-3;j<=3;j++){
        const a=j*.72;
        box(i*.199+.053*sin(a),1.088+.053*cos(a),-.196,.004,.012,.007,paper,0,0,-a);
      }
    }
    const needles=movingModel(k,part=>{
      for(let i=-2;i<=2;i++)part('box',i*.199,0,0,.006,.077,.006,'#ef7b4a');
    });
    needles.position.set(0,1.088,-.191);
    const dial=needles.children[0],m=new T.Matrix4();
    k.anim(time=>{
      for(let i=0;i<5;i++){
        const a=(i-2)*.49+.149*cos(time*1.023+i*2.04);
        m.makeRotationZ(-a).scale(new T.Vector3(.006,.054,.006));
        m.setPosition((i-2)*.199+.022*sin(a),.022*cos(a),0);dial.setMatrixAt(i,m);
      }
      dial.instanceMatrix.needsUpdate=true;
    });
    for(let j=-1;j<=1;j++){
      local(j*1.043,0,j===0?-1.47:-1.245,-j*.438,()=>{
        box(0,.741,0,.105,1.088,.089,ink);
        box(0,1.654,0,1.114,.914,.097,ink);
        sign(0,1.653,.052,1.057,.853,paint(450,360,c=>{
          c.save();c.translate(-(j+1)*450,0);river(c,1350,360);c.restore();
          c.strokeStyle='#fafff9cc';c.lineWidth=2;c.strokeRect(17,18,418,324);
          if(j===0){
            disk(c,225,180,35,null,paper,3);
            line(c,[[160,180],[290,180]],paper,2);line(c,[[225,169],[225,198]],paper,2);
            label(c,'湘    江',225,52,16,paper,'center');
          }
        }),{res:448});
      });
    }
    sign(0,.108,1.774,1.29,.127,'模拟飞行体验台',{...signOpts(paper,navy,384),tracking:.31});
    rect(0,0,3.7,3.55,2.4);
  });
  shadow(x,z,3.7,3.55);
}
function exhibit(k,x,z,w,d,title,theme=navy){
  const {box,sign,rect}=k;
  box(x,.095,z,w-.176,.186,d-.145,theme);
  box(x,.465,z,w,.68,d,white);
  box(x,.821,z,w+.068,.064,d+.081,theme);
  box(x,.878,z,w+.077,.067,d+.085,'#d0d9d6');
  sign(x,.512,z+d*.5+.009,w*.79,.342,title,{...signOpts(theme,white,384),tracking:.144});
  rect(x,z,w+.104,d+.1,1.51);
}
function railBridge(k,x,y,z,s) {
  const {box,beam}=k;
  box(x,y,z,s+.158,.084,.797,slate);
  for(const a of sides){
    box(x,y+.045,z+a*.239,s,.01,.019,'#f6f2cf');
    box(x,y+.053,z+a*.317,s,.031,.112,'#bcc5c7');
  }
  for(const a of sides){
    const q=z+a*.357;
    beam(x-s/2,y+.068,q,x+s/2,y+.068,q,.044,'#aa4e33');
    const points=[];
    for(let i=0;i<=12;i++){
      const xx=x+(i/12-.5)*s,yy=y+.097+.831*sin(i*PI/12);
      points.push([xx,yy,q]);
      if(i>0)beam(...points[i-1],...points[i],.046,'#c55338');
      if(i>0&&i<12)beam(xx,y+.073,q,xx,yy,q,.016,'#af5a3c',5);
      if(i%3===0)beam(xx,yy,q,xx,yy,z-a*.357,.019,'#bd5c33');
    }
  }
  for(let j=-3;j<=3;j++)box(x+j*s/7,y+.066,z,.245,.018,.033,'#f8f1c2');
  for(let j=-1;j<=1;j++){
    const u=x+j*.825,v=z+(j?-.153:.153);
    box(u,y+.086,v,.224,.081,.098,[coral,white,brass][j+1]);
    box(u,y+.137,v,.135,.042,.092,navy);
    box(u,y+.163,v,.123,.019,.1,[coral,white,brass][j+1]);
    for(const a of sides)for(const b of sides)k.cyl(u+a*.068,y+.069,v+b*.05,.024,.024,.02,ink,7,0,Q);
  }
  for(let i=0;i<9;i++){
    const u=x+s*(i/8-.5);
    beam(u,y-.029,z-.419,u,y-.029,z+.419,.019,ink,6);
  }
}
function glider(k,x,y,z,s,tint){
  const {box,beam,cyl}=k;
  movingModel(k,p=>{
    p('ball',x,y,z-.091*s,.112*s,.116*s,.758*s,white);
    p('ball',x,y+.082*s,z-.244*s,.091*s,.089*s,.263*s,'#216296');
    p('ball',x,y,z-.801*s,.068*s,.061*s,.073*s,tint);
  });
  cyl(x,y,z+.683*s,.052*s,.093*s,.923*s,white,14,0,Q);
  cyl(x,y,z-.746*s,.058*s,.054*s,.061*s,navy,14,0,Q);
  for(const i of sides){
    box(x+i*.742*s,y+.041*s,z+.057*s,1.436*s,.046*s,.249*s,white,-i*.105,0,i*.05);
    box(x+i*1.236*s,y+.066*s,z+.111*s,.14*s,.052*s,.26*s,tint,-i*.105,0,i*.05);
    box(x+i*1.306*s,y+.069*s,z+.108*s,.043*s,.057*s,.262*s,navy,-i*.105,0,i*.05);
    box(x+i*.93*s,y+.051*s,z+.205*s,.62*s,.022*s,.064*s,'#acbfc4',-i*.105,0,i*.05);
    box(x+i*.213*s,y+.045*s,z+.956*s,.428*s,.042*s,.142*s,tint,-i*.25);
    beam(x+i*.918*s,4.283,z+.109*s,x+i*.918*s,y+.07*s,z+.109*s,.008,frame,5);
  }
  box(x,y+.157*s,z+1.01*s,.057*s,.307*s,.186*s,tint,0,.26);
  beam(x,4.283,z+.873*s,x,y+.099*s,z+.873*s,.008,frame,5);
}
function campusModel(k,x,z,shadow) {
  const {sign,box,local,ball,cyl}=k,m=.01231;
  exhibit(k,x,z,4.067,2.51,'校园建筑模型 · 郡园',navy);
  shadow(x,z,4.102,2.56);
  local(x,.911,z,Q,()=>{
    // Rotate north towards the long end of the table. Positions share the
    // outdoor town's footprints, down to the narrow links between blocks.
    const X=a=>(a+48)*m,Z=b=>(b+123)*m;
    const slab=(u,v,h,w,d,t,col)=>box(X(u),h+t*.5,Z(v),w*m,t,d*m,col);
    box(0,.012,0,2.419,.025,3.966,'#657d69');
    const boundary=Z(1.12),end=1.951;
    box(0,.039,(-end+boundary)*.5,2.368,.032,end+boundary,'#9fb876');
    slab(-.61,-65.441,.055,9.281,133.122,.007,'#767f83');
    // A miniature of the rising street, including the slightly wider
    // paving by the gate piers and neighbouring shopfronts below school.
    const x0=X(-.61),base=Z(34.5),span=base-boundary,grade=.0291;
    const slope=Math.atan2(grade,span),depth=Math.hypot(span,grade);
    box(x0,.04295,(base+boundary)/2,.144,.009,depth,'#696c71',0,slope);
    for(const a of sides){
      box(x0+a*.078,.0464,(base+boundary)/2,.017,.012,depth,'#c1bdac',0,slope);
      box(x0+a*.045,.0477,(base+boundary)/2,.003,.001,depth,'#ddd8bd',0,slope);
      for(let j=0;j<4;j++){
        const v=boundary+.055+j*.1,u=x0+a*.161,y=.059-j*.0072;
        const h=.108+.061*Math.sin(a*1.361+j*1.185)**2;
        box(u,(.027+y+h)*.5,v,.125,y+h-.027,.095,['#bdb8ab','#cfac85','#b4bdc3','#d9c3aa'][j]);
        box(u,y+h+.001,v,.134,.008,.098,'#817568');
        box(u-a*.063,y+.029,v,.02,.024,.08,[coral,tea,navy,sienna][j]);
        for(let n=0;n<3;n++)box(u-a*.063,y+.072,v+.023*(n-1),.006,.027,.015,'#4e6873');
      }
    }
    for(let j=0;j<5;j++){
      const t=(j+.49)/5;
      box(x0,.0627-t*grade,boundary+span*t,.004,.0014,.044,'#f2cd79',0,slope);
    }
    box((x0-1.402)*.5,.038,(end+boundary)*.5,1.184+x0-.219,.024,end-boundary,'#98ac81');
    box((x0+1.402)*.5,.038,(end+boundary)*.5,1.184-x0-.219,.024,end-boundary,'#acaf8e');
    // The blue sports terrace is L-shaped. Each court is a separate surface,
    // so fences, service lines, and the white apron remain visible on approach.
    slab(-34,-118.3,.055,58.1,7.2,.006,'#a0a298');
    slab(-50,-188,.055,5.1,146,.005,'#999d92');
    slab(-94,-203,.055,99.4,7.18,.006,'#9a9d93');
    slab(-69.5,-95.5,.055,32,38,.007,'#6fa6c2');
    slab(-96.25,-84.5,.055,21.5,16,.007,'#6fa6c2');
    slab(-69.5,-118.3,.055,32,7.6,.007,'#dfd4ba');
    const badminton=paint(268,122,c=>{
      c.fillStyle='#3699ce';c.fillRect(0,0,268,122);
      c.strokeStyle='#f8f4dc';c.lineWidth=3;c.strokeRect(1,1,266,120);
      c.strokeRect(1,9,266,104);c.strokeRect(16,1,236,120);
      c.strokeRect(94,1,80,120);
      for(const x of [0,174])line(c,[[x,61],[x+94,61]],paper,2);
    });
    function court(x,z,rot){
      local(X(x),.063,Z(z),rot,()=>{
        sign(0,0,0,13.4*m,6.1*m,badminton,{rx:-Q,res:198});
        box(0,.013,0,.003,.012,6.484*m,'#41596b');
        box(0,.019,0,.003,.0024,6.484*m,'#f2eeda');
      });
    }
    for(const u of [-61.5,-77.5])for(let j=0;j<5;j++)court(u,-110.7+7.6*j,0);
    for(let j=0;j<3;j++)court(-103.5+j*7.15,-84.5,Q);
    for(let j=0;j<4;j++){
      const u=-80.5+j*7;
      slab(u,-118.3,.062,1.27,2.21,.008,slate);
      slab(u,-118.3,.07,1.593,2.825,.003,'#245dcc');
      slab(u,-118.3,.073,1.756,.16,.003,paper);
    }
    const hoops=paint(180,330,c=>{
      c.fillStyle='#40aebc';c.fillRect(0,0,180,330);
      for(const a of [0,1]){
        c.save();c.translate(90,a?305:25);c.scale(1,1-a*2);
        c.fillStyle='#235798';c.fillRect(-24.5,0,49,58);
        c.strokeStyle=white;c.lineWidth=3;c.strokeRect(-24.5,0,49,58);
        disk(c,0,58,18,null,white,2.2);
        c.beginPath();c.arc(0,10,68,0,PI);c.stroke();c.restore();
      }
      c.lineWidth=3;c.strokeRect(15,25,150,280);disk(c,90,165,18,null,white,2.2);
      line(c,[[15,165],[165,165]],paper,3);
    });
    for(const x of [-38,-18]){
      sign(X(x),.062,Z(-97),18*m,33*m,hoops,{rx:-Q,res:244});
      for(const s of sides){
        slab(x,-97+s*14.4,.062,.561,.59,.04,tea);
        slab(x,-97+s*13.7,.097,1.902,.214,.012,paper);
      }
    }
    for(let i=-5;i<6;i++)slab(-.589,-64+i*12,.063,.409,5.53,.002,'#eed393');
    for(const a of sides){
      slab(a*9.541,-2.6,.057,6.112,6.88,.083,'#616a6d');
      for(let i=0;i<13;i++){
        const px=X(a*5.43),pz=Z(-12.48-i*7.245);
        cyl(px,.101,pz,.007,.009,.089,walnut,6);
        ball(px,.149+.007*cos(i),pz,.046,.052,.045,['#4d8541','#588c46','#3f724d'][i%3],1);
      }
    }
    slab(0,-2.6,.137,24.8,7.42,.028,'#576471');
    sign(X(0),.151,Z(1.225),.221,.026,'长郡中学',signOpts('#ffc871','#53616a',162));
    // Blue six-lane oval over the green football pitch.
    sign(X(-3),.061,Z(-197),62.44*m,131.36*m,paint(312,657,c=>{
      c.fillStyle='#95ad69';c.fillRect(0,0,312,657);
      for(let j=0;j<=6;j++){
        const r=147-6*j;
        c.fillStyle=j===6?'#489855':'#246ab9';
        c.beginPath();c.arc(156,158,r,PI,TAU);c.lineTo(156+r,498);
        c.arc(156,498,r,0,PI);c.closePath();c.fill();
        c.strokeStyle='#eaf6ed';c.lineWidth=1.4;c.stroke();
      }
      c.lineWidth=2;c.strokeRect(59,108,194,440);
      line(c,[[59,328],[253,328]],paper,2);disk(c,156,328,39,null,paper,2);
      for(const s of sides)c.strokeRect(99,s===1?108:491,114,57);
    }),{res:392,rx:-Q});
    for(let i=0;i<blocks.length;i++){
      const [a,b,w,d]=blocks[i],small=i===12,connector=!blocks[i][4];
      const stories=[6,6,5,12,6,5,6,6,5,6,6,4,2][i]||5,level=i===3?.0323:.039;
      const base=.059,h=level*stories,trim=[navy,'#2a7da0','#407695',sienna,tea][i%5];
      slab(a,b,base,w,d,h,small?'#ac6d4b':'#f5ecdb');
      slab(a,b,base+h,w+.601,d+.691,.009,trim);
      slab(a,b,base+h+.009,w-.7,d-.952,.009,small?'#604e4c':'#b6c4bf');
      if(!connector&&!small)slab(a+.111*w,b,base+h+.017,w*.191,d*.364,.022,white);
      for(let j=0;j<stories;j++){
        const y=base+j*level+.008;
        for(const s of sides){
          slab(a,b+s*.5*d,y,w-.922,.323,level*.46,trim);
          slab(a+s*.5*w,b,y,.326,d-.946,level*.461,'#4e798d');
        }
      }
      for(let n=1;n<w/4.9;n++){
        const u=a-w*.5+n*4.9;
        for(const s of sides)slab(u,b+s*.5*d,base,.516,.351,h,'#d6e1e0');
      }
    }
    // Rounded projections on the two southern galleries, the blue shaft
    // beside the office and the concrete frames above its recessed windows.
    for(const i of [6,7]){
      const [a,b,w,d]=blocks[i];
      const span=i===7?w-8.14:w,u=a-w*.5;
      for(let j=0;j<6;j++){
        const y=.059+.039*j;
        slab(u+span*.5,b+d*.5+.213,y,span,.473,.0165,'#f0f1ec');
        slab(u+span*.5,b+d*.5+.138,y+.0165,span,.365,.0225,'#2b4457');
        for(let n=1;n<14;n++)slab(u+span*n/14,b+d*.5+.342,y+.016,.312,.165,.023,'#35648c');
        for(const t of [1/3,2/3]){
          const x=X(u+span*t),z=Z(b+d*.5-2.11);
          cyl(x,y+.0083,z,.041,.041,.0166,'#f2f1e9',18);
          cyl(x,y+.02785,z,.0387,.0387,.0226,'#32455a',18);
          if(j===5)cyl(x,y+.042,z,.041,.041,.009,'#f2f1e9',18);
        }
      }
    }
    slab(-79.043,-137.49,.058,8.076,1.491,.237,'#416ca1');
    for(let i=0;i<6;i++){
      k.cyl(X(-75.417),.08+i*.039,Z(-136.69),.0085,.0085,.002,'#122a44',12,0,Q);
    }
    slab(-64,-131.38,.059,22,.747,.236,'#afb4bb');
    for(let j=0;j<5;j++){
      for(let i=-3;i<=3;i++){
        const a=-64+i*3.045;
        slab(a,-130.995,.071+j*.039,2.256,.084,.021,'#365368');
        slab(a,-130.884,.092+j*.039,2.521,.541,.0034,white);
      }
    }
    for(let i=-7;i<=7;i++)slab(-64+i*1.365,-130.992,.262,1.123,.106,.024,'#38526e');
    for(let j=0;j<15;j++) {
      const u=X(-42.323),v=Z(-123-j*8.71);
      cyl(u,.091,v,.009,.01,.08,sienna,6);
      ball(u,.144,v,.056,.053,.058,j%2?'#728d3e':'#537f49');
    }
    for(const [start,z,n,spacing] of [[-130,-100,8,5.44],[-81,-124,7,5.15],[-49,-74,6,6.3],[-50,-36,4,6],[-125,-154.5,8,5.21]]){
      for(let i=0;i<n;i++){
        const u=X(start+spacing*i),v=Z(z+Math.sin(4.179*i)*.685);
        cyl(u,.09,v,.004,.005,.074,walnut,6);
        const r=.035+.008*Math.sin(i*1.79);
        ball(u,.123+r*.36,v,r,r*1.16,r*.96,['#406945','#577d42','#708c47'][i%3],1);
      }
    }
    // The wooden bridge aligns with the science entrance, east of the
    // pavilion. The second crossing is made of individual stepping stones.
    slab(-103,-162,.055,53.88,22.42,.006,'#c0b49e');
    sign(X(-103.46),.063,Z(-162),40.54*m,10.45*m,paint(810,209,c=>{
      c.fillStyle='#c0b49e';c.fillRect(0,0,810,209);
      c.fillStyle='#468f99';c.strokeStyle='#aaa692';c.lineWidth=11;
      c.beginPath();c.moveTo(8,108);c.bezierCurveTo(15,-20,231,26,411,24);
      c.bezierCurveTo(591,15,799,23,802,91);
      c.bezierCurveTo(784,183,628,163,468,186);
      c.bezierCurveTo(354,205,24,197,8,108);c.stroke();c.fill();
    }),{rx:-Q,res:488});
    slab(-98,-161.75,.064,2.78,10.19,.007,'#a97547');
    for(const s of sides)slab(-98+s*1.368,-161.75,.071,.199,10.19,.011,walnut);
    for(let j=0;j<11;j++)cyl(X(-115.82+2.27*j/10+.61*sin(j*PI/10)),.065,Z(-166.65+.951*j),.006,.006,.004,'#d5d1bf',9);
    const px=X(-101.707),pz=Z(-167.507);
    for(let j=0;j<6;j++)cyl(px+.026*cos(j*PI/3),.081,pz+.026*sin(j*PI/3),.002,.002,.041,walnut,6);
    cyl(px,.11,pz,.003,.041,.025,'#374951',6);
    for(const s of sides)slab(-70,-162+s*3.32,.061,1.13,1.04,.056,'#eeeee2');
    slab(-70,-162,.117,1.72,8.548,.016,'#eeeeea');
  });
}
function hall(k,shadow){
  const {box,sign,cyl,local,rect}=k;
  boardFrame(k,0,2.29,-8.862,12.33,3.62,paint(1500,449,c=>{
    river(c,1500,449);
    c.fillStyle=gradient(c,430,0,1300,0,'#123457fa','#12345700');c.fillRect(0,0,1500,449);
    label(c,'长郡中学',77,99,42,'#ffcb76','left',800,'KaiTi');
    label(c,'科学馆',67,226,148,paper,'left',700,'STXingkai, KaiTi');
    label(c,'校 园 科 技 节     /     学 生 作 品 展',81,351,27,'#e3f4f2');
    line(c,[[81,304],[548,304]],'#f0b45f',5);
  }),navy,1500);
  for(const s of sides){
    for(let j=0;j<8;j++)box(s*(6.331+j*.277),2.274,-8.808,.136,3.91,.15,j%2?maple:'#bc8f5e');
    potted(k,7.27*s,-7.347,1.5);
  }
  glider(k,0,2.967,-1.449,2.257,coral);
  flightTrainer(k,-4.81,-3.1,shadow);
  exhibit(k,4.855,-3.41,4.058,1.629,'湘江桥梁 · 系杆拱桥',navy);
  shadow(4.855,-3.41,4.12,1.63);
  box(4.855,.95,-3.41,3.821,.111,1.41,'#4799b2');
  sign(4.855,1.007,-3.41,3.809,1.407,paint(684,252,c=>{
    const random=randomStream(464);
    c.fillStyle=gradient(c,0,0,0,252,'#4e96b9','#218699');c.fillRect(0,0,684,252);
    c.fillStyle='#153d5a50';c.fillRect(29,74,638,131);
    for(let n=0;n<810;n++){
      const u=random()*684,v=random()*252,d=random()*13+4;
      line(c,[[u,v],[u+.51*d,v+1.3],[u+d,v-.3]],n%2?'#defbff65':'#16467245',.94);
    }
  }),{rx:-Q,res:592});
  for(const t of sides){
    box(4.855+t*1.614,1.115,-3.41,.355,.233,1.46,'#a2ac9f');
    box(4.855+t*1.678,1.214,-3.41,.396,.091,1.482,'#736651');
  }
  railBridge(k,4.855,1.315,-3.41,3.308);
  exhibit(k,-4.862,2.45,3.969,1.319,'逆风竞速 · 科技节',tea);
  shadow(-4.862,2.45,4.03,1.36);
  for(const t of [-1,0,1]){
    const x=-4.862+t*1.16,z=2.45;
    const paint=[tea,coral,'#e0a638'][t+1];
    local(x,0,z,t*.136,()=>{
      box(0,1.166,0,.513,.131,.788,paint);
      for(const a of sides)for(const b of sides){
        cyl(a*.289,1.07,b*.24,.156,.156,.078,ink,14,0,0,Q);
        cyl(a*.337,1.07,b*.24,.089,.091,.024,'#d6d9cb',12,0,0,Q);
        cyl(a*.355,1.07,b*.24,.044,.044,.018,slate,8,0,0,Q);
        for(let i=0;i<8;i++){
          const f=i*TAU/8;
          box(a*.286,1.07+.151*cos(f),b*.24+.151*sin(f),.081,.024,.042,'#333b46',0,f);
        }
        if(t===0&&b===1)sign(a*.367,1.07,.24,.071,.071,hubStar,{ry:a*Q,res:96,bg:null});
      }
      box(0,1.499,-.233,.038,.611,.058,slate);
      box(0,1.249,.086,.39,.051,.443,white);
      box(0,1.29,.112,.21,.043,.214,navy);
      for(const a of sides)k.beam(0,1.644,-.233,a*.157,1.229,.064,.013,frame,6);
      cyl(0,1.756,-.206,.058,.06,.182,ink,9,0,Q);
      const rotor=movingModel(k,part=>{
        for(let n=0;n<3;n++){
          const a=n*TAU/3;
          part('box',.158*sin(a),.158*cos(a),0,.093,.308,.031,paint,0,0,-a);
        }
      });
      rotor.position.set(0,1.755,-.138);k.anim(time=>rotor.rotation.z=time*(1.758+t*.514)+t);
      cyl(0,1.755,-.12,.065,.063,.073,white,9,0,Q);
    });
  }
  campusModel(k,4.731,2.45,shadow);
  // The two reception desks flank the approach to the exhibition.
  for(const a of sides){
    const x=a*6.533;
    box(x,.47,5.374,1.853,.949,.744,navy);
    box(x,.982,5.36,1.94,.074,.788,maple);
    for(let i=-1;i<=1;i++)box(x+i*.514,1.029,5.369,.389,.039,.456,i===0?tea:white,.102*i);
    sign(x,.564,5.763,1.42,.315,a===-1?'科技节导览':'社团活动登记',signOpts(paper,navy));
    rect(x,5.374,1.94,.776,1.12);shadow(x,5.374,1.962,.802);
  }
  return {
    arrivalGarden:[-7.23,-1.32,Q],exitGarden:[-8.493,0],
    arrivalArch:[archX+1.669,archZ,Q-.427],exitArch:[archX+.544,archZ],
    npcs:[[-3.45,-.26,3.19],[6.515,.559,-.64],[-6.55,4.193,.18],[2.853,-5.86,2.32]],
    spots:[
      {x:-4.81,z:-.312,label:'看模拟飞行台',text:'三块屏幕拼成一扇舷窗。飞过橘子洲再向西，山脊后的晚霞铺满了整面玻璃。'},
      {x:4.861,z:-1.429,label:'看湘江桥模型',text:'模型里连桥面上的虚线都画了。两根拱肋之间藏着横撑，从侧面才看得清。'},
      {x:-4.862,z:4.192,label:'看逆风小车',text:'科技节上，这些小车朝着风吹来的方向跑。红车的轮毂还贴着一粒没撕掉的星星。'},
      {x:4.554,z:4.525,label:'找模型里的校门',text:'从蓝色跑道沿着两排树往回找，院士路尽头那道灰色门楼，就是刚才进来的校门。'}
    ]
  };
}


const hubStar=paint(60,60,c=>{
  const pts=Array.from({length:10},(_,i)=>{
    const t=i*PI/5-Q,r=i%2?13:29;return [30+r*cos(t),30+r*sin(t)];
  });
  polygon(c,pts,'#f4c84e');
});
const pendulumSlide=paint(960,454,c=>{
  c.fillStyle=paper;c.fillRect(0,0,960,454);
  c.fillStyle='#194268';c.fillRect(0,0,960,97);
  c.fillStyle='#e7ad4b';c.fillRect(0,96,960,6);
  label(c,'周期与摆长',46,52,45,paper);
  label(c,'高中物理    /    机械振动',913,55,21,'#9bd3da','right');
  label(c,'同一个小球，换根长一点的细线',48,164,22,navy);
  label(c,'往返一次需要更久吗？',48,204,28,navy);
  line(c,[[54,335],[443,335]],'#8196a3',2);
  for(let i=0;i<2;i++){
    const points=[];
    for(let j=0;j<=180;j++)points.push([54+2.141*j,335+(i?34:52)*Math.cos(j/(i?19:9))]);
    line(c,points,i?coral:tea,3);
  }
  for(let n=0;n<2;n++) {
    const x=566+n*227,l=121+n*71;
    c.fillStyle=navy;c.fillRect(x-61,158,122,8);
    for(let a=-1;a<=1;a++){
      const px=x+sin(a*.428)*l,py=167+cos(a*.428)*l;
      line(c,[[x,167],[px,py]],a?'#99b8bd':navy,2);
      disk(c,px,py,17,a?'#aac6cc':n?coral:tea);
    }
    label(c,n?'乙':'甲',x,402,24,slate,'center');
  }
});
function lecture(k,shadow){
  const {box,sign,cyl,rect,beam,local}=k;
  // A nearly flush timber teaching area keeps students' shoes above the floor.
  box(0,.019,-7.084,15.25,.028,3.755,'#ad7545');
  box(0,.036,-7.084,15.28,.009,3.748,'#c99257');
  box(0,.021,-5.153,15.28,.031,.152,'#b98e58');
  for(let j=-9;j<=9;j++)box(j*.764,.041,-7.07,.009,.003,3.61,'#926447');
  boardFrame(k,0,2.047,-8.79,6.32,2.397,pendulumSlide,frame,1024);
  box(0,3.402,-8.389,.38,.207,.944,white);
  box(0,3.284,-8.069,.342,.151,.339,frame);
  cyl(0,3.227,-7.974,.065,.065,.196,ink,12,0,Q);
  for(const s of sides){
    box(s*6.017,3.31,-8.578,.371,.707,.412,'#282d36');
    for(let n=-2;n<=2;n++)box(s*6.017,3.302+n*.108,-8.366,.338,.047,.018,slate);
    for(let m=0;m<3;m++){
      const z=-4.5+m*4.5;
      box(s*8.774,2.06,z,.32,4.102,.605,'#c39472');
      local(s*8.601,0,z,-s*Q,()=>{
        for(let n=0;n<9;n++)box(0,.234+n*.446,.002,.569,.427,.05,n%2?'#e0bd95':'#d6ad83');
        sign(0,1.907,.034,.418,.991,['探索','求实','明理'][m],{vertical:true,bg:paper,fg:navy,font:'KaiTi',res:256});
      });
    }
    local(s*7.679,0,1.79,-s*.726,()=>{
      box(0,3.447,0,.082,1.424,.088,slate);
      boardFrame(k,0,2.759,.052,1.765,.928,pendulumSlide,ink,448);
    });
    local(0,.04,0,0,()=>potted(k,s*6.758,-7.517,1.25));
  }
  // Slate legs, continuous writing surfaces, folding seats and rear bleachers.
  for(const s of sides)for(let i=0;i<8;i++){
    // A full-width cross aisle between front desks and the bleachers.
    if(i===3)continue;
    const z=-3.852+i*1.134,x=s*4.058,h=.109*i+.025;
    const front=i<4;
    box(x,h/2,z,5.511,h,1.127,'#99744d');
    box(x,h,z,5.498,.043,1.093,'#ceaa74');
    box(x,h+.77,z-.268,5.35,.069,.402,front?'#e0d0b3':'#d8bd99');
    box(x,h+.718,z-.431,5.352,.062,.063,walnut);
    for(let j=0;j<8;j++){
      const u=x+(j-3.5)*.67;
      const back=front?'#957359':i===5?'#c96c39':'#d58b48';
      box(u,h+.457,z+.064,.544,.093,.426,back);
      box(u,h+.764,z+.285,.534,.591,.092,walnut,0,.137);
      box(u,h+.781,z+.242,.496,.434,.033,back,0,.137);
      box(u,h+.776,z+.325,.512,.502,.07,back,0,.137);
      box(u,h+.966,z+.376,.174,.035,.025,'#e4c09c');
      box(u,h+.38,z+.044,.049,.73,.414,'#535862');
      box(u-.306,h+.373,z-.298,.047,.745,.165,slate);
      box(u-.306,h+.094,z-.067,.078,.118,.767,ink);
      box(u,h+.486,z-.443,.573,.41,.035,'#9b7f63');
      if((j*7+i*17)%5===1) {
        box(u+.141,h+.823,z-.276,.244,.022,.29,paper,.154);
        box(u+.147,h+.841,z-.291,.169,.011,.013,navy,-.52);
      }
    }
    for(const a of sides){
      box(x+a*2.717,h+.322,z-.008,.066,.624,.776,'#6c5745');
      box(x+a*2.717,h+.638,z-.018,.089,.04,.803,walnut);
    }
    shadow(x,z,5.529,1.113,.61);
  }
  for(const s of sides){
    rect(s*4.059,-2.718,5.53,3.405,1.496);
    rect(s*4.059,2.385,5.53,4.537,1.89);
    for(let i=0;i<5;i++) {
      const z=.153+i*.944,x=s*6.813;
      box(x,1.071+.088*i,z,.048,1.208,.046,slate);
      beam(x,1.682+.088*i,z,x,1.77+.088*i,z+.944,.042,walnut);
    }
  }
  const lectern=-2.343;
  box(lectern,.094,-6.704,2.161,.107,.863,'#6a3e2f');
  box(lectern,.169,-6.704,2.279,.063,.992,'#83523c');
  box(lectern,.71,-6.704,2.241,1.013,.952,'#ae754a');
  box(lectern,1.232,-6.704,2.339,.103,1.053,'#e5c18c');
  box(lectern,.674,-6.215,2.037,.674,.062,walnut);
  sign(lectern,.698,-6.179,1.427,.438,'长郡中学',{...signOpts('#ffdfa7',walnut),font:'STXingkai',tracking:.223});
  box(lectern,1.332,-6.68,.78,.084,.386,slate);
  box(lectern,1.484,-6.568,.79,.394,.072,ink,0,.416);
  sign(lectern,1.49,-6.614,.73,.328,pendulumSlide,{ry:PI,rx:-.416,res:384});
  sign(lectern,1.378,-6.756,.474,.152,keyboard,{rx:-Q,ry:PI,res:286});
  box(lectern-.746,1.315,-6.726,.402,.059,.459,tea,.11);
  box(lectern-.746,1.346,-6.726,.389,.035,.438,paper,.11);
  box(lectern-.704,1.378,-6.718,.011,.017,.232,coral,.272);
  beam(lectern+.602,1.28,-6.64,lectern+.651,1.731,-6.728,.019,ink,7);
  beam(lectern+.651,1.731,-6.728,lectern+.531,1.758,-6.831,.035,ink,7);
  rect(lectern,-6.704,2.337,1.04,1.56);shadow(lectern,-6.704,2.939,1.124);
  // A pair of simple pendulums is driven using the small-angle approximation.
  box(2.281,.113,-6.69,2.598,.149,.856,ink);
  box(2.281,.187,-6.69,2.699,.052,.945,frame);
  box(2.281,.721,-6.69,2.692,1.046,.938,slate);
  box(2.281,1.27,-6.69,2.786,.068,1.032,maple);
  sign(2.281,.775,-6.213,2.44,.349,'单摆演示',{...signOpts(navy,white),tracking:.286});
  rect(2.281,-6.69,2.79,1.041,1.916);
  for(const t of sides) {
    const x=2.281+t*.603,l=.605+.195*t;
    box(x,1.36,-6.68,.61,.103,.37,ink);
    cyl(x,1.961,-6.798,.018,.023,1.169,frame,8);
    box(x,2.536,-6.594,.4,.049,.552,slate);
    const arm=new T.Group();
    const thread=new T.Mesh(new T.CylinderGeometry(.007,.007,l,6),new T.MeshLambertMaterial({color:slate}));
    const bob=new T.Mesh(new T.SphereGeometry(.087,16,12),new T.MeshLambertMaterial({color:t<0?tea:coral}));
    thread.position.y=-l/2;bob.position.y=-l;
    arm.position.set(x,2.516,-6.39);arm.add(thread,bob);k.add(arm);
    k.anim(time=>arm.rotation.z=.404*cos(time*Math.sqrt(9.81/l)));
  }
  return {
    npcs:[[-6.529,-5.012,.752],[7.59,-2.442,-1.74],[-4.713,5.407,2.43]],
    spots:[
      {x:2.309,z:-5.095,label:'观察单摆',text:'两个摆球同时松手，短摆已经抢先回来。再多看一会儿，它们会短暂地重新同步。'},
      {x:-2.347,z:-5.101,label:'看看讲台',text:'教案最后一页留着一道开放题。如果把这两个摆带到月球，能不能让它们的摆动变慢？'},
      {x:7.641,z:3.39,label:'看转播屏',text:'坐在后排也能看清台前的实验。两块屏幕下方的灯还亮着。'}
    ]
  };
}


// Each island has a different project in progress. The stools are separate
// obstacles to leave a usable inspection spot between them on either side.
const cuttingMat=paint(576,360,c=>{
  c.fillStyle='#23685f';c.fillRect(0,0,576,360);
  for(let y=0;y<360;y+=18)line(c,[[0,y],[576,y]],y%90?'#4b8c73':'#cae1b6',1);
  for(let x=0;x<576;x+=18)line(c,[[x,0],[x,360]],x%90?'#4b8c73':'#cae1b6',1);
  for(let r=18;r<155;r+=18)disk(c,288,180,r,null,'#8ab79b',1);
  for(const a of sides)line(c,[[0,180+180*a],[576,180-180*a]],'#beceb7',1);
});
function consoleDrawer(k,x,z,tint,y=0){
  for(let i=0;i<3;i++){
    const v=y+.224+i*.223;
    k.box(x,v,z,.902,.205,.069,tint);
    k.box(x,v+.034,z+.061,.293,.026,.056,frame);
    for(const a of sides)k.box(x+.13*a,v+.034,z+.037,.033,.023,.052,slate);
  }
}
function makerTop(index) {
  return paint(1080,405,c=>{
    const r=randomStream(89+index);
    c.fillStyle='#e6c196';c.fillRect(0,0,1080,405);
    for(let n=0;n<540;n++){
      const x=r()*1080-130,y=r()*405,d=66+143*r();
      line(c,[[x,y],[x+d*.31,y+r()*2],[x+d*.71,y],[x+d,y+r()*1.8]],
        n%2?'#81543216':'#fff3da27',.55+1.2*r());
    }
    if(index===2)for(const s of sides){
      c.save();c.translate(540+s*247-218,63);cuttingMat(c,436,291);c.restore();
    }
    if(index===4){
      c.save();c.translate(72,21);cuttingMat(c,651,359);c.restore();
    }
    const shade=(u,v,w,d)=>{
      c.save();c.translate(u,v);c.scale(w,d);
      const g=c.createRadialGradient(0,0,.25,0,0,1);
      g.addColorStop(0,'#1126358b');g.addColorStop(1,'#1a303b00');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    };
    if(index===1){shade(275,201,162,121);shade(771,201,165,119);shade(529,278,171,68)}
    if(index===2){shade(260,204,115,106);shade(754,204,115,106)}
    if(index===4){shade(140,163,44,43);shade(920,155,146,72);shade(736,263,215,59)}
    c.strokeStyle='#bf956c';c.lineWidth=4;c.strokeRect(0,0,1080,405);
  });
}
function makerBench(k,x,z,shadow,i){
  const {box,rect,local,circle,sign}=k;
  local(x,0,z,0,()=>{
    box(0,.826,0,5.536,.1,2.092,maple);
    box(0,.763,0,5.392,.055,2.014,walnut);
    box(0,.881,0,5.528,.016,2.087,'#e9c89e');
    sign(0,.89,0,5.524,2.082,makerTop(i),{rx:-Q,res:840});
    rect(0,0,5.556,2.123,1.45);
    for(const s of sides){
      const u=s*2.149;
      box(u,.405,0,.954,.654,1.862,'#87b7ac');
      box(u,.061,0,.854,.121,1.699,'#355964');
      box(u,.399,-.931,.911,.61,.031,'#c1dbce');
      consoleDrawer(k,u,.924,'#d6e2d9');
      box(s*2.62,.431,0,.034,.111,1.79,slate);
      for(const t of sides){
        const a=s*1.461+.092*t,b=t*1.373;
        stool(k,a,b,(i+s+t)%2?tea:brass);
        circle(a,b,.232,.59);
        shadow(x+a,z+b,.321,.317,.69);
      }
    }
    sign(0,.762,1.059,.684,.152,'第 '+i+' 组',signOpts(paper,tea,128));
  });
  shadow(x,z,5.38,1.929);
}
function pencils(k,x,y,z) {
  const {cyl,beam}=k;
  cyl(x,y+.113,z,.097,.079,.225,tea);
  cyl(x,y+.228,z,.093,.094,.011,ink);
  for(let i=0;i<8;i++){
    const a=i*2.4,b=.119+.062*cos(a*6),u=x+b*cos(a),v=z+b*sin(a);
    beam(x,y+.08,z,u,y+.354+.04*cos(a),v,.013,[coral,brass,navy,maple][i%4],6);
  }
}
function parts(k,x,y,z,s=1){
  const {box,cyl}=k;
  for(let n=0;n<3;n++)for(let i=0;i<2;i++){
    const u=x+(.376*s)*(n-1),v=z+(i-.5)*.273*s,col=[brass,coral,slate,tea][(i+2*n)%4];
    box(u,y+.018,v,.347*s,.038,.229*s,col);
    for(const a of sides){
      box(u+.164*a*s,y+.062,v,.023*s,.124,.224*s,col);
      box(u,y+.055,v+.104*a*s,.31*s,.11,.022*s,col);
    }
    for(let t=-1;t<2;t++)cyl(u+t*.087*s,y+.078,v+.03*sin(t*3)*s,.039*s,.042*s,.078,frame,8);
  }
}
function printer(k,x,y,z,tint){
  const {box,cyl,local,beam,sign}=k;
  local(x,y,z,0,()=>{
    box(0,.097,0,.886,.191,.762,ink);
    box(0,.207,0,.682,.031,.691,frame);
    box(0,.241,0,.612,.039,.621,'#243946');
    sign(-.107,.097,.389,.318,.104,'层高  0.20 mm',signOpts('#95edef','#185672',192));
    cyl(.229,.095,.394,.042,.042,.045,slate,12,0,Q);
    for(const a of sides){
      box(.39*a,.607,.01,.068,.855,.071,navy);
      cyl(.32*a,.644,.011,.018,.018,.817,frame,7);
      box(.37*a,.647,0,.155,.116,.151,tint);
      box(.077,.647,a*.051,.119,.106,.056,tint);
      cyl(.209*a,.106,0,.015,.015,.633,slate,8,0,Q);
    }
    box(0,1.058,.004,.838,.061,.078,ink);
    box(0,.646,.021,.807,.045,.046,frame);
    box(.094,.641,.075,.184,.194,.198,slate);
    cyl(.097,.648,.178,.058,.058,.019,navy,12,0,Q);
    for(let i=0;i<4;i++)box(.096,.648,.193,.099,.012,.014,frame,0,0,i*.786);
    cyl(.098,.495,.075,.027,.01,.103,brass,8);
    cyl(-.147,1.126,0,.017,.017,.142,slate,8);
    cyl(-.152,1.229,0,.159,.159,.157,tint,24,0,Q);
    for(const s of sides){
      cyl(-.152,1.229,s*.091,.184,.184,.029,ink,24,0,Q);
      cyl(-.152,1.229,s*.111,.054,.054,.016,frame,12,0,Q);
    }
    beam(-.069,1.334,.039,.098,1.098,.072,.006,tint,5);
    beam(.098,1.098,.072,.098,.663,.072,.006,tint,5);
    for(let i=0;i<6;i++)box(.052,.271+i*.028,.032,.211,.028,.16,tint,(i-2)*.072);
  });
}
function armModel(k,x,y,z,scale,yaw,color) {
  const {box,cyl,beam,local}=k,s=scale;
  local(x,y,z,yaw,()=>{
    const pts=[[0,.235],[-.327,.954],[.488,1.273],[.717,.89]].map(([u,v])=>[u*s,v*s]);
    cyl(0,.064*s,0,.324*s,.37*s,.128*s,navy,20);
    cyl(0,.185*s,0,.235*s,.271*s,.159*s,color,20);
    for(let i=0;i<pts.length;i++){
      const [u,v]=pts[i],r=(.147-.014*i)*s;
      cyl(u,v,0,r,r,s*.34,ink,16,0,Q);
      for(const a of sides){
        cyl(u,v,a*.174*s,r*.82,r*.84,.029*s,color,16,0,Q);
        cyl(u,v,a*.196*s,r*.43,r*.43,.024*s,frame,12,0,Q);
        cyl(u,v,a*.219*s,r*.26,r*.26,.025*s,slate,6,0,Q);
        if(i){
          const [oldX,oldY]=pts[i-1];
          beam(oldX,oldY,a*.122*s,u,v,a*.122*s,(.108-.011*i)*s,color,8);
          beam(oldX,oldY,a*.048*s,u,v,a*.048*s,.024*s,frame,6);
        }
      }
    }
    const [u,v]=pts.at(-1);
    box(u,v-.117*s,0,.117*s,.211*s,.149*s,slate);
    box(u,v-.235*s,0,.31*s,.053*s,.155*s,ink);
    for(const a of sides){
      box(u+a*.139*s,v-.316*s,0,.059*s,.137*s,.086*s,frame,0,0,-a*.197);
      box(u+a*.118*s,v-.39*s,0,.054*s,.073*s,.088*s,ink);
    }
  });
}
// Build occasional moving models as batches too. Matrix composition keeps
// each piece fixed to the moving chassis without one draw call per wheel.
function movingModel(k,build) {
  const group=new T.Group(), batches=new Map();
  const forms={
    box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,16,12),
    cyl:new T.CylinderGeometry(1,1,1,14)
  };
  function part(type,x,y,z,w,h,d,tint,rx=0,ry=0,rz=0) {
    const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d));
    if(!batches.has(type))batches.set(type,[]);
    batches.get(type).push({matrix,tint});
  }
  build(part);
  const material=new T.MeshLambertMaterial();
  for(const [type,list] of batches){
    const mesh=new T.InstancedMesh(forms[type],material,list.length);
    mesh.castShadow=true;mesh.receiveShadow=true;
    list.forEach(({matrix,tint},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(tint))});
    group.add(mesh);
  }
  k.add(group);
  return group;
}
function track(k,x,z) {
  const {sign,box,anim}=k;
  const rx=1.751,rz=.647;
  box(x,.908,z,4.778,.034,1.857,slate);
  sign(x,.928,z,4.731,1.825,paint(948,365,c=>{
    c.fillStyle='#ebecdf';c.fillRect(0,0,948,365);
    c.strokeStyle='#27353c';c.lineWidth=14;c.beginPath();c.ellipse(474,182.5,351,129,0,0,TAU);c.stroke();
    for(let n=0;n<6;n++){
      c.fillStyle='#52657b';c.fillRect(15+n*33,178,17,8);
      c.fillRect(32+n*33,186,17,8);
    }
    label(c,'循  迹  练  习',474,181,48,'#729291','center');
    for(let i=0;i<8;i++)disk(c,474+312*cos(i*PI/4),182+93*sin(i*PI/4),6,coral);
  }),{rx:-Q,res:800});
  const car=movingModel(k,part=>{
    for(const s of sides){
      for(const b of sides) {
        part('cyl',s*.149,.066,b*.11,.065,.059,.065,ink,0,0,Q);
        part('cyl',s*.181,.066,b*.11,.04,.014,.04,brass,0,0,Q);
        part('cyl',s*.047,.18,b*.135,.023,.066,.023,frame,Q);
      }
      part('box',s*.076,.171,.179,.058,.064,.052,navy);
      part('cyl',s*.076,.171,.211,.022,.028,.022,frame,Q);
    }
    part('box',0,.091,0,.247,.059,.392,coral);
    part('box',0,.133,-.029,.21,.036,.234,tea);
    part('box',0,.152,-.059,.099,.033,.11,ink);
    for(let i=0;i<9;i++)part('box',.087,.161,-.126+.023*i,.032,.028,.013,brass);
  });
  anim(t=>{
    const a=t*.697;
    car.position.set(x+rx*cos(a),.929,z+rz*sin(a));
    car.rotation.y=Math.atan2(-rx*sin(a),rz*cos(a));
  });
}
function innovation(k,shadow) {
  const {box,cyl,sign,rect,local}=k;
  boardFrame(k,0,2.397,-8.272,7.798,2.441,paint(1152,360,c=>{
    c.fillStyle='#195c65';c.fillRect(0,0,1152,360);
    for(let i=0;i<1152;i+=24)line(c,[[i,0],[i,360]],'#3b7173',1);
    for(let i=0;i<360;i+=24)line(c,[[0,i],[1152,i]],'#3b7173',1);
    label(c,'机器人社团',59,77,55,paper);
    label(c,'机械臂可以够到多远？',59,164,32,'#f8bf63');
    label(c,'记录每次试验的轨迹',59,245,24,paper);
    label(c,'把三组结果画在同一张图上',59,285,24,paper);
    for(let i=0;i<3;i++){
      const x=653,y=301,r=181;
      const mx=x+cos(1.81-i*.32)*r,my=y-sin(1.81-i*.32)*r;
      const u=mx+183*cos(i*.58-.21),v=my+183*sin(i*.58-.21);
      const col=[white,'#91dabc','#e9b558'][i];
      line(c,[[x,y],[mx,my],[u,v]],col,6);
      disk(c,mx,my,13,'#255b65',col,4);disk(c,u,v,9,col);
      label(c,''+(i+1),u+21,v,21,col);
    }
    line(c,[[546,301],[1077,301]],'#c5ece2',2);
  }),frame,960);
  box(0,2.062,-8.468,16.471,4.109,.141,'#d8ded2');
  // Recessed shelving occupies the outer bays.
  for(const s of sides){
    const x=s*6.017;
    box(x,1.477,-8.292,3.909,2.953,.784,slate);
    for(let i=0;i<4;i++){
      const u=x+.961*(i-1.5);
      for(let r=0;r<3;r++){
        const h=.227+r*.503;
        box(u,h+.083,-7.884,.927,.481,.092,r===1?'#c7e0d7':'#eff0e4');
        box(u,h+.142,-7.793,.26,.041,.077,frame);
      }
      box(u,2.208,-7.856,.926,1.232,.131,'#bed2cb');
      box(u,2.211,-7.774,.843,1.091,.051,'#1d4654');
      for(let j=0;j<2;j++){
        const h=1.722+j*.533;
        box(u,h,-7.594,.876,.046,.338,maple);
        for(let a=-1;a<=1;a++){
          const clr=[tea,coral,brass,frame][(i+j+a+4)%4];
          cyl(u+a*.267,h+.18,-7.637,.103,.103,.27,clr,10);
          cyl(u+a*.267,h+.321,-7.637,.126,.126,.018,ink,10);
          cyl(u+a*.267,h+.047,-7.637,.126,.126,.018,ink,10);
        }
      }
    }
    sign(x,3.211,-8.374,1.813,.392,s===-1?'耗材区':'模型库',signOpts(white,tea));
    rect(x,-8.215,3.956,1.569,3);shadow(x,-7.636,3.961,.626);
    potted(k,s*7.624,5.43,1.236);
  }
  box(0,.482,-7.983,7.634,.945,1.317,'#82b6b1');
  box(0,.987,-7.967,7.795,.091,1.408,maple);
  box(0,.082,-7.991,7.443,.156,1.241,navy);
  for(let n=-3;n<=3;n++){
    const x=n*1.07;
    box(x,.525,-7.326,1.034,.828,.062,'#dfebe1');
    box(x,.798,-7.271,.312,.035,.047,slate);
    if(n%2===0)parts(k,x,1.033,-7.876,.847);
    else pencils(k,x,1.033,-7.761);
  }
  rect(0,-8.02,7.789,1.587,1.25);shadow(0,-7.785,7.756,1.176);
  box(0,2.384,-8.39,7.91,2.583,.137,'#e5e9d8');
  for(const s of sides)for(let j=0;j<2;j++)makerBench(k,s*4.376,-3.451+j*5.827,shadow,1+(s+1)/2+j*2);
  for(const x of [-5.73,-3.19]){
    printer(k,x,.891,-3.471,x<-4?coral:tea);rect(x,-3.47,.891,.812,2.305);
  }
  parts(k,-4.422,.892,-3.03,.839);
  for(let j=0;j<3;j++)cyl(-4.54+j*.113,1.028,-3.796,.185,.185,.109,[brass,tea,coral][j],18,0,0,Q);
  for(const s of sides){
    const x=4.376+s*1.259;
    armModel(k,x-.178,.898,-3.521,1.033,-.23,s===-1?coral:brass);
    rect(x,-3.45,1.564,.882,2.28);
    for(let i=0;i<3;i++)box(x+.667,.974,-3.029+.191*i,.142,.166,.149,[tea,brass,coral][i],.325*i);
  }
  track(k,-4.376,2.376);
  glider(k,4.07,1.643,2.112,1.039,coral);
  for(let n=0;n<7;n++)box(3.042+.12*n,.902+n*.003,2.821,.048,.021,.883,maple,.382);
  for(let n=0;n<3;n++)cyl(5.38,.963+n*.035,2.464+n*.131,.069,.069,1.304,paper,12,-.159,0,Q);
  pencils(k,2.246,.894,2.152);parts(k,6.34,.894,2.166,.867);
  return {
    npcs:[[-7.653,-3.138,1.53],[6.972,-1.391,-.58],[2.466,4.771,-.149],[-5.904,4.714,.498]],
    spots:[
      {x:-4.361,z:4.116,label:'观察循迹小车',text:'到了弯道，车头就会沿着黑线转过去。第二圈也没有跑偏。'},
      {x:4.346,z:4.11,label:'看滑翔机',text:'翼尖涂了两道红漆。桌上卷起来的图纸比机翼还宽。'},
      {x:-4.395,z:-1.627,label:'看立体打印机',text:'两台机器用的线材颜色不同，平台上却是同样的小零件。'},
      {x:4.408,z:-1.576,label:'看机械臂',text:'从侧面看，机械臂的关节正好能和黑板上的三个圆点对上。'}
    ]
  };
}


// The school's renovated natural history gallery presents specimens with
// their environments. The forests, insects and animal forms are original.
function forest(view){
  return paint(864,465,c=>{
    const r=randomStream(365+view);
    const sky=view===0?'#99c6dd':view===1?'#b8d9bf':'#a6c8bc';
    c.fillStyle=gradient(c,0,0,0,465,sky,'#ebdab0');c.fillRect(0,0,864,465);
    disk(c,316+99*view,114,68,'#fbf7cc6a');
    for(let i=0;i<5;i++){
      const path=[[0,466]];
      for(let n=0;n<=48;n++){
        const z=91+i*59+42*cos(n*.26+i)+r()*9+19*sin(n*.43);
        path.push([18*n,z]);
      }
      polygon(c,[...path,[864,466]],['#9ebdb1','#86aca5','#699388','#487972','#295459'][i]);
    }
    for(let n=0;n<310;n++){
      const x=r()*864,y=r()*116+232,sz=(y-179)*.918*r();
      const cl=['#345d57','#306151','#527a58','#709261','#83a465'][n%5];
      if(view===0){
        for(let k=0;k<4;k++){
          const w=sz*(.211-.038*k),v=y-k*sz*.141;
          polygon(c,[[x-w,v],[x,v-sz*.55],[x+w,v]],cl);
        }
      } else {
        line(c,[[x,y],[x,y-sz*.67]],cl,2);
        for(let a=0;a<3;a++)disk(c,x+(a-1)*sz*.149,y-sz*(.5+r()*.166),sz*(.095+r()*.188),cl);
      }
    }
    for(let i=0;i<23;i++){
      const x=r()*866,u=x+(r()-.5)*129;
      line(c,[[x,465],[u,-5]],'#18403342',r()*19+4);
      for(let n=0;n<16;n++){
        const a=r()*TAU;
        c.fillStyle=['#33633c83','#7db1545e','#20603673'][n%3];
        c.beginPath();c.ellipse(u+56*cos(a),82*r(),25*r()+18,5+r()*11,a,0,TAU);c.fill();
      }
    }
    c.fillStyle=gradient(c,0,274,0,465,'#30654400','#0e3729');c.fillRect(0,274,864,191);
  });
}
function bamboo(k,x,y,z,h,s){
  const {beam,box}=k,r=s*.119;
  for(let j=0;j<8;j++){
    const y0=y+j*h/8,u=x+r*j*.314;
    beam(u,y0,z,u+r*.314,y0+h/8,z,.048-.002*j,j%2?'#577f51':'#749251',7);
    beam(u,y0,z,u,y0+.041,z,.057-.002*j,'#c2b96a',7);
    if(j<2||j%2)continue;
    const t=(j%4?1:-1)*s;
    beam(u,y0,z,u+t*.312,y0+.24,z+.082,.016,'#8fa357',6);
    for(let i=-2;i<=2;i++) {
      const a=.53+.29*i;
      box(u+t*(.246+.187*cos(a)),y0+.219+.168*sin(a),z+.089+.067*i,.35,.021,.114,
        ['#4a7337','#527f48','#87a84b','#a5b857','#609654'][i+2],.171*i,0,t*a);
    }
  }
}
function panda(k,x,y,z) {
  k.local(x,y,z,-.134,()=>{
    const black='#202632',fur='#f2edcf',nose='#191b26';
    movingModel(k,p=>{
      const oval=(...a)=>p('ball',...a);
      oval(0,.637,0,.635,.719,.571,fur,-.19);
      oval(0,1.091,.012,.623,.348,.533,black);
      oval(.013,1.511,.089,.585,.514,.518,fur,-.109,0,.095);
      oval(.022,1.392,.545,.239,.169,.146,'#fff9e3');
      oval(.018,1.467,.661,.106,.053,.049,nose);
      for(const s of sides) {
        oval(s*.451,1.867+.035*s,.063,.177,.194,.121,black,-.18,0,-s*.267);
        oval(s*.451,1.866+.035*s,.139,.119,.127,.072,'#464348');
        oval(s*.226,1.567+s*.018,.55,.108,.19,.064,black,-.054,s*.322,s*.67);
        oval(s*.183,1.586+s*.018,.608,.046,.049,.022,'#251716');
        oval(s*.175,1.604+s*.018,.629,.015,.017,.013,paper);
        oval(s*.447,.356,.197,.295,.357,.374,black);
        oval(s*.388,.217,.527,.224,.235,.358,black,-.19,s*.066);
        oval(s*.385,.223,.801,.157,.138,.073,'#524647');
        for(let m=-1;m<=1;m++)oval(s*.38+.074*m,.321,.773-.019*abs(m),.026,.027,.047,'#bcb598');
        oval(s*.475,.918,.359,.184,.386,.261,black,.124,-s*.27,s*.569);
        oval(s*.284,.991+s*.074,.639,.163,.172,.263,black,-.18,-s*.664);
      }
    });
    k.beam(.776,1.203,.651,-.821,.863,.773,.047,'#81a138',8);
    k.beam(.419,1.116,.665,.673,1.471,.544,.019,'#628032',6);
    for(let i=-1;i<2;i++)k.box(.663+i*.068,1.45,.556+i*.071,.286,.023,.077,'#88a44c',.51*i,0,.79+i*.29);
    k.beam(.022,1.348,.678,.021,1.438,.681,.009,nose);
    for(const s of sides)k.beam(.022,1.348,.678,.108*s,1.36,.676,.009,nose);
  });
}
function goldenMonkey(k,x,y,z) {
  k.local(x,y,z,.225,()=>{
    const gold='#ca7833',russet='#9c5328',pale='#ecb667',slate='#819daa';
    movingModel(k,p=>{
      const o=(...a)=>p('ball',...a);
      o(0,.424,0,.313,.42,.299,gold,.159);o(0,.489,.172,.244,.343,.153,pale);
      o(0,.915,.052,.288,.294,.237,gold);
      o(0,.928,.259,.189,.21,.081,slate);
      o(0,.842,.312,.13,.096,.059,'#bfd0c5');
      for(const s of sides){
        o(.251*s,.937,.046,.061,.071,.083,russet);
        o(.085*s,.971,.333,.052,.039,.029,ink);
        o(.078*s,.979,.361,.011,.011,.01,paper);
        o(.024*s,.89,.366,.013,.014,.011,slate);
        o(.228*s,.773,.157,.1,.228,.11,pale,.064,.253*s,-s*.188);
        o(.311*s,.511,.259,.097,.274,.096,gold,-.14,0,.413*s);
        o(.341*s,.31,.335,.07,.088,.081,russet);
        o(.187*s,.192,.157,.148,.186,.213,gold,-.265);
        o(.156*s,.079,.365,.074,.066,.127,russet);
      }
    });
    k.beam(-.046,.816,.373,.046,.816,.373,.009,russet,6);
    const points=[[0,.203,-.144],[.364,.172,-.226],[.644,.037,-.103],[.73,-.253,.051],[.698,-.444,.071],[.611,-.569,.049],[.488,-.587,.02]];
    for(let i=1;i<points.length;i++)k.beam(...points[i-1],...points[i],.057-.003*i,gold);
  });
}
function spottedDeer(k,x,y,z){
  k.local(x,y,z,-.43,()=>{
    const hide='#bc743f',heel='#463434',belly='#f9ddaa';
    movingModel(k,p=>{
      const o=(...a)=>p('ball',...a);
      o(-.18,.982,0,.772,.332,.289,hide);
      o(-.186,.831,0,.66,.209,.261,belly);
      o(.481,1.291,.039,.183,.527,.19,hide,.077,.135,-.453);
      o(.716,1.724,.055,.245,.218,.17,hide,.015,.161,-.25);
      o(.897,1.626,.113,.21,.107,.125,belly,.131,.064,-.32);
      o(1.066,1.591,.126,.076,.062,.091,heel);
      o(-.889,.966,0,.119,.177,.091,belly,.003,0,-.303);
      for(const s of sides) {
        o(.788,1.763,.056+.158*s,.029,.033,.028,'#231914');
        o(.608,1.926,.063+.161*s,.067,.183,.075,hide,s*.642,0,.585);
        o(-.531*s-.058,.719,.167,.141,.379,.111,hide,0,0,-s*.237);
        o(-.531*s-.058,.719,-.167,.141,.379,.111,hide,0,0,-s*.237);
        for(let i=0;i<8;i++){
          const a=-.701+.132*i,b=1.055+.074*(i%2);
          o(a,b,s*.261*Math.sqrt(1-((a+.189)/.791)**2),.031,.024,.033,belly);
        }
      }
    });
    for(const s of sides) {
      for(const t of sides){
        const u=s*.602-.061,v=.173*t;
        k.beam(u,.559,v,u+t*.085,.283,v,.047,hide);
        k.beam(u+t*.085,.283,v,u+t*.09,.068,v,.036,hide);
        k.box(u+.017+t*.086,.057,v,.132,.111,.1,heel,0,0,-.165);
      }
      const u=.69;
      k.beam(u,1.859,.075*s,.71,2.107,.19*s,.041,walnut);
      k.beam(.71,2.107,.19*s,.48,2.323,.291*s,.032,walnut);
      k.beam(.48,2.323,.291*s,.427,2.475,.361*s,.019,walnut);
      k.beam(.71,2.107,.19*s,.773,2.304,.221*s,.021,walnut);
      k.beam(.53,2.302,.289*s,.608,2.463,.306*s,.018,walnut);
    }
  });
}
function macaw(k,x,y,z,hue){
  k.local(x,y,z,.296,()=>{
    movingModel(k,p=>{
      const o=(...a)=>p('ball',...a);
      o(0,.356,0,.207,.392,.203,hue,.252);
      o(0,.633,.052,.177,.18,.165,hue);
      o(0,.587,.211,.086,.103,.09,ink,-.498);
      o(0,.592,.227,.069,.088,.097,'#f8e8bc',-.586);
      for(const s of sides) {
        o(s*.144,.637,.106,.051,.084,.096,'#f4e6d1');
        o(s*.178,.66,.117,.029,.028,.031,ink);
        o(s*.163,.343,-.077,.081,.31,.171,'#286b9e',.537);
        o(s*.176,.416,-.016,.069,.192,.135,'#f1b34c',.537);
        o(s*.08,-.181,-.246,.079,.384,.073,'#3677a9',.364);
      }
    });
    for(const s of sides)k.beam(.09*s,.13,0,.09*s,-.063,.043,.028,slate);
  });
}
function backdrop(k,x,w,view,name,shadow) {
  const {box,cyl,sign,rect,local,rand,beam,ball}=k;
  const wood='#594435',moss='#587d48';
  local(x,0,-7.092,0,()=>{
    box(0,.314,0,w,.63,3.674,wood);
    box(0,.642,0,w,.103,3.68,'#5a6e3d');
    box(0,3.996,0,w,.306,3.712,'#584738');
    box(0,.102,1.838,w,.204,.161,'#312d2c');
    for(const s of sides){
      box(0,.596,1.864,w,.044,.073,brass);
      box(s*(w-.123)*.5,2.167,1.791,.123,3.271,.176,wood);
      for(let i=0;i<3;i++){
        const a=s*(.361+i*.822);
        cyl(a,3.79,.955,.108,.111,.112,ink,10);
        cyl(a,3.727,.955,.086,.086,.016,'#fff5bf',10);
      }
    }
    box(0,2.217,-1.817,w,3.303,.089,'#255036');
    if(view!==1){
      const a=view===0?1:-1;
      local(a*(w/2-.054),0,0,-a*Q,()=>{
        box(0,2.217,0,3.611,3.301,.087,'#254537');
        sign(0,2.217,.045,3.603,3.298,forest(view),{res:440});
      });
    }
    sign(0,2.217,-1.764,w-.01,3.294,forest(view),{res:712});
    sign(0,.355,1.847,w-.61,.33,name,{...signOpts('#fee6a8',wood,512),tracking:.381});
    for(let i=0;i<41;i++){
      const u=(rand()-.5)*(w-.4),v=rand()*2.734-1.434,a=rand();
      ball(u,.641,v,.119+a*.257,.078+a*.133,.26,[moss,'#879747','#877559','#776549'][i%4],0);
    }
    for(let j=0;j<5;j++) {
      const t=j%2?1:-1,a=t*(w/2-.32-rand()*.38),b=-.899+rand()*1.571;
      if(view===1){bamboo(k,a,.658,b,2.671+rand()*.45,t);continue}
      beam(a,.635,b,a+.17*t,3.761,b,.092,wood);
      for(let i=0;i<3;i++){
        const h=3.181-.402*i;
        if(view===0)cyl(a,h,b,.104,.661-.063*(2-i),.913,moss,7);
        else {
          beam(a,h-.521,b,a-.651*t,h+.006,b,.061,wood);
          for(let m=-1;m<=1;m++)ball(a-.567*t,h+.081,b+.328*m,.522,.218,.429,
            ['#79a149','#4c8745','#60873f'][m+1]);
        }
      }
    }
    for(let i=0;i<21;i++){
      const a=(rand()-.5)*(w-.474),v=1.283+rand()*.384;
      for(let j=-1;j<=1;j++){
        const h=.17+rand()*.31;
        cyl(a+.063*j,.661+h*.389,v,.009,.046,h,j%2?'#667e34':'#a1a941',5,0,.24,-.642*j);
      }
    }
    if(view===0){
      spottedDeer(k,-.327,.68,.203);
      for(let i=0;i<8;i++){
        const f=i%2?1:-1,v=1.373+.427*rand();
        ball(f*v,.791,.342+rand()*.768,.271+rand()*.283,.19+rand()*.346,.332,
          ['#7d8581','#a5aaa1','#94988c','#797d74'][i%4],1);
      }
      beam(2.141,.62,.888,2.258,3.889,.779,.197,'#614931');
      beam(2.151,2.37,.815,1.545,3.217,.864,.119,'#69523b');
      for(let i=0;i<5;i++)ball(1.514+.186*i,3.353+.114*cos(i),.864,.425,.377,.377,moss,1);
    }
    if(view===1) {
      panda(k,-.448,.73,.152);
      for(let n=0;n<3;n++)bamboo(k,-1.65+n*.485,.642,-1.019,3.096,-1);
      beam(.824,1.468,.109,2.361,1.436,-.084,.139,wood);
      beam(2.167,.671,-.114,2.147,1.459,-.116,.176,walnut);
      goldenMonkey(k,1.283,1.563,.044);
    }
    if(view===2) {
      beam(-1.588,1.031,-.192,1.583,1.722,.228,.121,wood);
      beam(.883,.657,.164,.931,2.693,.303,.122,wood);
      macaw(k,-.563,1.417,.017,coral);
      macaw(k,.523,1.637,.204,'#185a91');
    }
    rect(0,0,w,3.743,4.09);
  });
  shadow(x,-7.058,w,3.623);
}


function butterflies(seed){
  return paint(960,616,c=>{
    const r=randomStream(seed);
    c.fillStyle=gradient(c,0,0,960,616,'#d3bd95','#fffadd');c.fillRect(0,0,960,616);
    for(let i=0;i<5200;i++){
      c.fillStyle=i%2?'#fffdee42':'#7952241e';c.fillRect(r()*960,r()*616,2+r()*1.55,1.1);
    }
    for(let n=0;n<20;n++){
      const x=104+(n%5)*187,y=69+Math.floor(n/5)*150;
      const dark='#323039',col=['#4988ad','#b26233','#e18a38','#488682','#969951','#e2bf57','#a36070'][(seed+3*n)%7];
      c.save();c.translate(x,y);c.rotate((r()-.5)*.148);
      const s=.711+r()*.442;
      c.scale(s,s);
      for(const i of sides){
        c.save();c.scale(i,1);
        line(c,[[2,-18],[6,-32],[13,-38]],dark,1.5);
        c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(68,-76,91,-59,47,-4);
        c.bezierCurveTo(78,36,29,31,35,56);c.quadraticCurveTo(5,30,3,9);c.closePath();
        c.fillStyle=dark;c.fill();
        c.fillStyle=col;
        c.beginPath();c.moveTo(4,-6);c.quadraticCurveTo(83,-77,43,-9);c.closePath();c.fill();
        c.beginPath();c.moveTo(4,1);c.bezierCurveTo(49,-9,59,21,28,32);c.closePath();c.fill();
        for(let m=0;m<4;m++){
          line(c,[[4,-4],[47+m*4,-11-m*9]],dark,1.6);
          line(c,[[5,1],[26+m*7,29-m*6]],dark,1.1);
          disk(c,51+m*4,-9-m*9,2.9,white);
        }
        disk(c,35,12,8,dark);disk(c,36,13,4.6,brass);disk(c,36,12,2,white);
        c.restore();
      }
      line(c,[[0,27],[0,-17]],dark,7);disk(c,0,-18,5,dark);
      c.restore();
      c.fillStyle=paper;c.fillRect(x-32,y+58,64,21);
      label(c,'No. '+(seed*20+n+1),x,y+68,13,ink,'center');
    }
    c.strokeStyle=walnut;c.lineWidth=8;c.strokeRect(0,0,960,616);
  });
}
function plantPress(seed){
  return paint(472,640,c=>{
    const r=randomStream(seed);
    c.fillStyle='#f5ecd5';c.fillRect(0,0,472,640);
    c.strokeStyle='#bbaa8d';c.lineWidth=3;c.strokeRect(22,22,428,596);
    for(let i=0;i<3;i++){
      const u=244+(i-1)*138,v=90+(i===1?0:87);
      line(c,[[231,544],[u,v]],'#927e49',5);
      for(let j=0;j<11;j++) {
        const a=j/12,t=j%2?1:-1;
        const x=u*a+(1-a)*231,y=v*a+(1-a)*544;
        c.save();c.translate(x,y);c.rotate((.428+r()*.676)*t);
        const length=25+r()*37,w=10+r()*14;
        c.fillStyle=['#787e44','#78974a','#988f55','#476d47'][(i+j)%4];
        c.beginPath();c.ellipse(0,-length*.49,w*.58,length*.58,0,0,TAU);c.fill();
        line(c,[[0,2],[0,-length]],'#e7c780',1);
        c.restore();
      }
      for(let s=0;s<6;s++)disk(c,u+14*cos(s*PI/3),v+14*sin(s*PI/3),9,seed%2?'#e9b53c':'#bc6650');
      disk(c,u,v,9,'#b68526');
    }
    c.fillStyle='#ebdbb6';c.fillRect(182,526,222,70);
    label(c,'校园植物观察',192,546,22,'#675436');
    label(c,'植物档案    '+(seed+100),192,575,17,'#826542');
  });
}
function terrarium(k,x,z,shadow) {
  const {cyl,ball,beam,box,rand,local,circle}=k;
  local(x,0,z,0,()=>{
    // The low wooden drum and clear half-dome appear in the campus visit photo.
    cyl(0,.095,0,.797,.832,.174,'#51392c',40);
    cyl(0,.512,0,.773,.78,.739,'#795137',56);
    for(let i=0;i<48;i++){
      const a=i*TAU/48;
      box(.771*sin(a),.516,.771*cos(a),.096,.687,.026,
        ['#885b3c','#935f3d','#875633','#885836'][i%4],a);
    }
    cyl(0,.204,0,.803,.811,.055,'#684534',48);
    cyl(0,.862,0,.84,.812,.097,'#603c2a',48);
    cyl(0,.928,0,.828,.85,.059,'#a27548',48);
    cyl(0,.964,0,.767,.767,.025,brass,48);
    cyl(0,.979,0,.742,.748,.012,'#52633e',48);
    for(let i=0;i<48;i++){
      const r=.631*rand()**.5,a=i*2.401;
      const u=r*cos(a),v=r*sin(a);
      ball(u,1.012,v,.072+.038*rand(),.048+.044*rand(),.087,
        ['#7d9944','#649243','#3e7644','#90a650','#8e908a'][i%5],1);
      if(i%2===0){
        for(let j=0;j<5;j++){
          const b=j*TAU/5,h=.084+.117*rand(),col=j%2?'#9bbf59':'#498a43';
          beam(u,1.043,v,u+.093*cos(b),1.044+h,v+.093*sin(b),.009,col,5);
          box(u+.064*cos(b),1.059+h*.681,v+.064*sin(b),.099,.01,.038,col,-b,0,.784);
        }
      }
    }
    for(const a of sides){
      beam(.242*a,1.022,.051,.132*a,1.474,.057,.035,walnut);
      beam(.195*a,1.232,.028,.352*a,1.352,.083,.019,walnut);
      for(let j=0;j<5;j++){
        const h=1.395+.034*j;
        ball((.126+.062*j)*a,h-.033*j*j*.37,.068+.082*cos(j),.122,.098,.14,
          ['#6ba13b','#598940','#428243'][j%3],1);
      }
      ball(a*.371,1.062,-.226,.156,.115,.155,'#7e8172',1);
      ball(a*.403,1.131,-.235,.117,.071,.116,'#67913f',1);
    }
    for(let i=0;i<5;i++){
      const u=.068*i-.142,v=.312+.096*cos(i*2);
      cyl(u,1.094,v,.012,.022,.175,'#f9d699',7);
      cyl(u,1.18+.012*sin(i),v,.013,.042,.043,i%2?coral:brass,9);
    }
    const shell=new T.Mesh(new T.SphereGeometry(.75,52,26,0,TAU,0,Q),
      new T.ShaderMaterial({
        transparent:true,depthWrite:false,
        vertexShader:'varying vec3 n,eye; void main(){vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal;eye=-p.xyz;gl_Position=projectionMatrix*p;}',
        fragmentShader:[
          'varying vec3 n,eye; void main(){',
          'vec3 v=normalize(n); float rim=pow(1.-clamp(dot(v,normalize(eye)),0.,1.),2.6);',
          'float shine=pow(max(dot(v,normalize(vec3(-.36,.69,.57))),0.),140.);',
          'float strip=smoothstep(.986,1.,dot(v,normalize(vec3(.64,.45,.59))));',
          'gl_FragColor=vec4(mix(vec3(.45,.76,.87),vec3(1.),shine+strip),.075+.72*rim+.52*shine+.33*strip);',
          '#include <colorspace_fragment>',
          '}'
        ].join('\n')
      }));
    shell.position.y=.977;k.add(shell);
    circle(0,0,.851,1.729);
  });
  shadow(x,z,1.217,1.211);
}
function naturalHistory(k,shadow){
  const {box,sign,rect,cyl,local,beam,ball}=k;
  const darkWood='#674b37',green='#265946',gold='#f2ce89';
  backdrop(k,-5.845,5.408,2,'美洲展区',shadow);
  backdrop(k,0,6.28,1,'大熊猫与金丝猴',shadow);
  backdrop(k,5.845,5.408,0,'大兴安岭森林',shadow);
  terrarium(k,-1.414,1.426,shadow);
  box(0,3.646,-5.138,7.348,.695,.199,green);
  sign(0,3.643,-5.029,6.899,.492,'生态标本馆',{...signOpts(gold,green,640),tracking:.436,font:'KaiTi'});
  // Brass rails keep the front of the long habitat display open to view.
  for(let i=-5;i<=5;i++) {
    cyl(i*1.601,.467,-4.877,.029,.035,.934,brass,10);
    cyl(i*1.601,.041,-4.877,.084,.126,.069,slate,12);
    ball(i*1.601,.926,-4.877,.057,.057,.057,brass,1);
  }
  beam(-8,.911,-4.877,8,.911,-4.877,.028,brass);
  rect(0,-4.926,16.3,.239,.975);
  const art=[butterflies(7),butterflies(13),butterflies(15),plantPress(4),plantPress(11)];
  for(const s of sides){
    for(let row=0;row<2;row++){
      const x=4.269*s,z=-1.618+row*5.773;
      const entomology=s<0;
      local(x,0,z,0,()=>{
        box(0,.089,0,4.828,.161,1.532,darkWood);
        box(0,.461,0,4.684,.672,1.351,'#905f3f');
        for(const f of sides){
          for(let n=-3;n<=3;n++){
            box(n*.65,.466,f*.69,.613,.543,.045,'#a77850');
            box(n*.65,.589,f*.731,.203,.033,.043,brass);
          }
        }
        box(0,.853,0,4.933,.151,1.581,darkWood);
        box(0,.927,0,4.881,.035,1.536,brass);
        rect(0,0,4.969,1.605,2.237);
        if(!entomology&&!row) {
          box(0,1.004,0,4.685,.129,1.443,'#586238');
          for(const f of sides) {
            box(f*2.378,1.868,-.251,.089,1.932,.959,darkWood);
            bamboo(k,f*1.784,1.041,-.019,1.652,f);
            for(let i=0;i<4;i++){
              const u=f*(.251+i*.428);
              ball(u,1.13,.263,.342,.225,.196,['#788a4f','#807247','#929b45','#668446'][i],1);
              cyl(u,1.352,.203,.049,.079,.326,'#b99964',8);
              cyl(u,1.557,.203,.079,.18,.112,'#c87e39',8);
            }
          }
          box(0,2.817,-.04,4.91,.125,1.538,darkWood);
          box(0,2.65,-.637,4.841,.26,.157,green);
          sign(0,2.643,-.552,3.795,.218,'西 双 版 纳 森 林',signOpts(white,green,360));
          box(0,1.773,-.682,4.829,1.634,.074,darkWood);
          sign(0,1.78,-.635,4.663,1.579,forest(2),{res:636});
          beam(-.919,1.098,-.182,-.384,2.581,-.137,.084,walnut);
          beam(-.587,2.214,-.139,.756,1.883,-.044,.068,walnut);
          for(let i=0;i<7;i++)ball(-.649+.186*i,2.36-.163*sin(i*.78),-.144,.176,.142,.105,'#748f3e');
          return;
        }
        const subjects=entomology?2:4,width=entomology?2.201:1.021;
        for(let j=0;j<subjects;j++) {
          const u=(j-(subjects-1)/2)*(width+.142);
          for(const f of sides) {
            local(u,0,0,f===1?0:PI,()=>{
              box(0,1.562,.361,width+.119,1.421,.071,darkWood,0,-.424);
              box(0,1.561,.385,width+.056,1.371,.067,brass,0,-.424);
              sign(0,1.581,.423,width,1.307,art[entomology?(row+j)%3:3+j%2],{res:entomology?516:360,rx:-.424});
            });
          }
        }
        box(0,2.248,0,4.851,.066,.335,darkWood);
        box(0,2.439,0,2.553,.353,.12,green);
        sign(0,2.435,.063,2.295,.278,entomology?row?'鳞翅目  ·  蝶类':'昆虫标本':'校园植物志',signOpts(gold,green,320));
      });
      shadow(x,z,4.967,1.645);
    }
  }
  return {
    npcs:[[-6.724,-3.505,.31],[4.151,.631,.067],[-3.119,1.854,2.842],[6.775,5.753,-.86]],
    spots:[
      {x:-.354,z:-3.954,label:'看大熊猫',text:'隔着一道低栏杆，能看清大熊猫前爪里握着的竹枝。旁边树干上还有一只金丝猴。'},
      {x:-4.162,z:5.847,label:'看蝶类标本',text:'同样是深色的翅缘，每只蝶的斑纹却都不一样。展签上的编号一直排到了三百多。'},
      {x:.131,z:1.47,label:'看半球展柜',text:'圆罩里有一座小小的森林。低下头，还能看见树根边青苔盖住了半块石头。'},
      {x:4.371,z:5.811,label:'读植物档案',text:'一张张淡黄色的纸上，叶脉和花瓣都留着。好像在院士路边见过其中一株。'}
    ]
  };
}


// Fourth computer room. Station surfaces have their own original graphics
// so the keyboards and monitors stay legible when examined in first person.
const keyboard=paint(512,166,c=>{
  c.fillStyle='#242c38';c.fillRect(0,0,512,166);
  const rows=['Esc 1 2 3 4 5 6 7 8 9 0 - + ←','Tab Q W E R T Y U I O P [ ] /',
    'Caps A S D F G H J K L ; ’ ↵','Shift Z X C V B N M , . ? Shift','Ctrl Alt ─ Alt Ctrl'];
  rows.forEach((row,j)=>{
    const keys=row.split(' '),y=8+j*31;
    let x=9;
    keys.forEach(t=>{
      const w=t==='─'?238:t==='Shift'?52:t.length>1?41:26;
      c.fillStyle='#485667';c.fillRect(x,y,w-3,26);
      c.fillStyle='#354352';c.fillRect(x,y+3,w-3,21);
      if(t!=='─')label(c,t,x+w*.5-2,y+12,11,'#dbe7ee','center',500);
      x+=w;
    });
    for(let i=0;i<4;i++){
      c.fillStyle=j===0&&i===3?'#237f80':'#3a4450';c.fillRect(405+i*25,y,22,25);
      label(c,i===3?['×','+','−','↵','.'][j]:''+((12-j*3+i+1)%10),417+i*25,y+13,12,'#c7d6de','center');
    }
  });
});
const searchLesson=paint(1024,468,c=>{
  c.fillStyle='#164252';c.fillRect(0,0,1024,468);
  c.fillStyle='#092d43';c.fillRect(0,0,1024,91);
  label(c,'信息学   /   二分查找',44,45,40,white);
  label(c,'第四机房',972,47,24,'#c2dccb','right',500);
  label(c,'在下面这串递增的整数里寻找 37',49,141,30,'#ffd478');
  const nums=[2,5,9,14,19,24,29,31,37,46,59];
  for(let i=0;i<nums.length;i++){
    const x=53+i*84;
    c.fillStyle=i===5?'#eab361':i>5?'#7ac6b8':'#648696';c.fillRect(x,207,76,69);
    label(c,''+nums[i],x+38,244,32,navy,'center');
    label(c,''+i,x+38,305,21,'#d9e7d9','center',400);
  }
  line(c,[[512,217],[512,180]],brass,3);polygon(c,[[506,191],[512,204],[518,191]],brass);
  line(c,[[563,328],[563,348],[971,348],[971,328]],'#9fdbc9',4);
  label(c,'24 < 37',282,392,31,'#f1c284','center');
  label(c,'下一次该看哪个数？',767,402,25,white,'center');
});
const editors=[0,1,2].map(mode=>paint(672,378,c=>{
  c.fillStyle=mode===1?'#222b3e':'#192634';c.fillRect(0,0,672,378);
  c.fillStyle='#30425b';c.fillRect(0,0,672,33);c.fillRect(0,356,672,22);
  c.fillStyle='#162538';c.fillRect(0,33,85,323);
  label(c,mode===1?'练习    /    程序运行结果':'练习    /    search.cpp',22,17,17,paper);
  for(let n=0;n<3;n++)disk(c,605+n*22,16,6,['#58ab8f','#dfa548','#df774f'][n]);
  const code=[
    'int lo = 0, hi = n - 1;',
    'while (lo <= hi) {',
    '    int mid = lo + (hi-lo)/2;',
    '    if (a[mid] == x) return mid;',
    '    if (a[mid] < x) lo = mid+1;',
    '    else hi = mid-1;',
    '}',
    'return -1;'
  ];
  if(mode===1){
    label(c,'样例测试',108,79,26,'#e0b569');
    for(let i=0;i<4;i++){
      label(c,'#'+(i+1),107,137+i*45,19,white);
      c.fillStyle='#204c45';c.fillRect(172,120+i*45,206,34);
      label(c,'通过',275,137+i*45,20,'#86e4aa','center');
      label(c,4+i+' ms',441,137+i*45,19,white);
    }
  }else {
    code.forEach((t,n)=>{
      label(c,''+(n+1),62,65+n*34,17,'#869da8','right',500);
      label(c,t,97,65+n*34,22,[white,'#83c4da','#e5c281','#a2d0ab'][n%4],'left',500,'Consolas,monospace');
    });
  }
  label(c,'C++     Ln 8     Col 11',652,366,13,'#c7dbf5','right',500);
}));
const desktop=paint(672,378,c=>{
  river(c,672,378);
  c.fillStyle='#183b5bdf';c.fillRect(0,347,672,31);
  for(let j=0;j<5;j++){
    const y=22+j*62;
    c.fillStyle=['#e1c067','#d9ac46','#dee6e8','#daecff','#fff5c1'][j];
    c.fillRect(19,y+8,33,24);c.fillRect(19,y,16,10);
    c.fillRect(24+j*32,355,18,16);
  }
  label(c,'长郡中学',639,284,32,paper,'right',700,'KaiTi');
  label(c,'信息技术  /  第四机房',639,321,19,paper,'right',400);
});
function terminal(k,x,y,z,art,seat,chrome=navy) {
  const {box,cyl,sign,local,beam}=k;
  local(x,y,z,0,()=>{
    // Monitor bezel, split heel, status LED and cabling.
    box(0,.011,-.208,.342,.022,.204,'#313944');
    box(0,.159,-.227,.078,.297,.073,'#292f3c');
    box(0,.393,-.191,.702,.434,.047,'#1c2430',0,-.094);
    box(0,.363,-.235,.347,.267,.079,'#313a45',0,-.096);
    box(0,.184,-.141,.697,.027,.024,'#343e4b');
    sign(0,.404,-.162,.659,.37,art,{res:458,rx:-.094});
    box(.298,.186,-.125,.02,.007,.008,'#8ae9d3');
    box(0,.032,.193,.49,.03,.176,'#202635',0,.041);
    sign(0,.051,.194,.473,.151,keyboard,{res:320,rx:-Q+.041});
    box(.354,.007,.158,.192,.012,.242,'#47566a');
    cyl(.352,.031,.151,.043,.048,.042,ink,10);
    box(.351,.046,.129,.056,.018,.079,'#47525e');
    box(.351,.056,.118,.008,.012,.03,frame);
    beam(.349,.032,.089,.321,.023,-.182,.004,ink,4);
    beam(.321,.023,-.182,.251,.012,-.343,.004,ink,4);
    beam(-.167,.039,.116,-.237,.024,-.305,.005,ink,5);
    beam(-.11,.381,-.267,-.132,.027,-.354,.009,ink,5);
    box(-.444,-.35,0,.143,.472,.449,'#232d38');
    box(-.444,-.349,.232,.137,.469,.026,'#34404e');
    for(let i=0;i<6;i++)box(-.445,-.499+i*.035,.25,.105,.016,.01,ink);
    box(-.449,-.219,.244,.034,.035,.013,frame);
    box(-.444,-.171,.247,.117,.013,.012,'#172736');
    if(seat){
      sign(-.435,-.034,.433,.122,.057,String(seat).padStart(2,'0'),signOpts(paper,chrome,64));
      if(seat%6===4||seat%7===0) {
        box(-.351,.021,.171,.179,.034,.254,seat%2?'#a37084':'#80ada6',-.096);
        box(-.351,.041,.171,.164,.014,.246,paper,-.096);
        box(-.336,.051,.171,.012,.012,.198,'#325492',.202);
      }
    }
  });
}
function pcChair(k,x,z,tint,spin=0) {
  k.local(x,0,z,spin,()=>{
    for(const a of sides)for(const b of sides) {
      k.box(.184*a,.217,.165*b,.037,.437,.044,slate,0,b*.084,-a*.07);
      k.box(.201*a,.014,.186*b,.052,.026,.058,ink);
    }
    k.box(0,.425,0,.462,.076,.423,tint);
    k.box(0,.398,0,.421,.046,.381,slate);
    for(const a of sides)k.box(.188*a,.609,.191,.044,.426,.04,slate,0,.109);
    k.box(0,.82,.218,.456,.312,.061,tint,0,.144);
    for(let i=-2;i<=2;i++)k.box(i*.061,.828,.243,.033,.142,.01,'#1d5979',0,.149);
    k.rect(0,0,.453,.505,.993);
  });
}
function computerRow(k,x,z,count,start,shadow,skyArt=null) {
  const {box,local,rect}=k,w=count*1.028+.088;
  local(x,0,z,0,()=>{
    box(0,.732,0,w,.061,.866,'#e2ddc9');
    box(0,.686,0,w-.022,.066,.854,'#447498');
    box(0,.496,-.232,w-.066,.38,.074,'#8daabb');
    box(0,.591,-.369,w-.01,.168,.102,slate);
    rect(0,0,w,.873,1.376);
    for(let i=0;i<=count;i++){
      const a=(i-count/2)*1.028;
      box(a,.373,0,.035,.656,.776,'#bed0d2');
      box(a,.055,-.011,.06,.093,.749,'#48718a');
    }
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*1.028,n=i+start;
      const art=skyArt||(n%5===0?searchLesson:n%4===1?desktop:editors[n%3]);
      terminal(k,u,.764,0,art,n);
      const d=n%6===0?.891:.719;
      pcChair(k,u+.038*sin(n),d,n%7===1?'#3c89a2':'#286b9e',n%9===0?-.286:.063*cos(n));
      shadow(x+u,z+d,.431,.402,.659);
    }
  });
  shadow(x,z,w,.868);
}
function computers(k,shadow){
  const {box,sign,cyl,rect}=k;
  boardFrame(k,0,2.144,-8.841,5.862,2.684,searchLesson,ink,932);
  for(const s of sides){
    const x=4.717*s;
    box(x,2.019,-8.829,3.172,2.106,.152,frame);
    box(x,2.019,-8.737,3.002,1.972,.051,'#24463f');
    sign(x,2.022,-8.706,2.821,1.89,paint(640,400,c=>{
      c.fillStyle='#254840';c.fillRect(0,0,640,400);
      const r=randomStream(96);
      for(let i=0;i<8000;i++){
        c.fillStyle=i%2?'#d0e7d512':'#0c222712';c.fillRect(r()*640,r()*400,3+r()*8,.84);
      }
      const notes=s===-1?['今天的题目','有序表查找','下标从 0 开始','试一试  1、2、59、60']:['分组讨论','每轮都能排除一半吗？','恰好没有这个数呢？','请举一个例子'];
      notes.forEach((t,i)=>label(c,t,51,65+83*i,i?38:50,i===0?'#fcc884':'#deefe3','left',500,'KaiTi'));
      line(c,[[55,103],[382,96]],'#dad8b0',3);
    }),{res:436});
    box(x,.912,-8.652,3.186,.06,.239,slate);
    box(x+.573,.988,-8.634,.273,.082,.117,walnut);
    for(let i=0;i<3;i++)box(x-.42+i*.065,.968,-8.57,.022,.027,.166,white,.255*i);
    // Slatted air conditioners, high over the end cabinets.
    box(s*7.411,3.247,-8.691,1.903,.526,.429,white);
    for(let j=0;j<4;j++)box(s*7.419,3.095+j*.037,-8.463,1.729,.021,.018,slate);
    box(s*7.758,3.376,-8.455,.082,.021,.018,'#51b8ac');
    for(let j=0;j<2;j++){
      const u=s*(7.182+.892*j);
      box(u,.965,-8.475,.886,1.919,.835,'#7993a1');
      box(u,.988,-8.042,.843,1.83,.035,'#bdd0d2');
      box(u+.262,1.019,-8.008,.038,.239,.04,slate);
      for(let n=-3;n<=3;n++)box(u,1.641+n*.049,-8.014,.626,.018,.019,slate);
      rect(u,-8.481,.902,.936,1.939);shadow(u,-8.31,.863,.786);
    }
    potted(k,6.192*s,-7.242,.917);
  }
  sign(0,3.881,-8.896,3.149,.392,'第 四 机 房',signOpts(navy,white,408));
  // Instructor's desk faces the class.
  box(-2.136,.504,-6.765,3.36,.951,1.108,'#809eac');
  box(-2.136,.986,-6.765,3.429,.078,1.214,'#e9d9b7');
  box(-2.136,.515,-6.18,3.136,.826,.116,'#b8ccd1');
  sign(-2.136,.556,-6.109,1.38,.291,'长郡中学',signOpts(navy,'#b8ccd1',272));
  k.local(-2.134,0,-6.701,PI,()=>terminal(k,0,1.029,0,editors[0],0));
  for(let i=0;i<3;i++)box(-3.241,1.046+.049*i,-6.765,.371,.044,.441,[navy,paper,tea][i],i*.043);
  cyl(-.838,1.159,-6.698,.066,.066,.268,ink,12);
  cyl(-.838,1.301,-6.698,.071,.071,.034,frame,12);
  rect(-2.136,-6.766,3.449,1.235,1.669);shadow(-2.136,-6.772,3.456,1.211);
  for(let j=0;j<4;j++)for(const s of sides){
    computerRow(k,4.334*s,-4.089+j*2.908,6,1+j*12+(s===1?6:0),shadow);
  }
  return {
    npcs:[[-7.992,-.401,1.641],[5.192,-5.557,-.685],[7.983,3.087,-1.87],[-3.438,6.536,.261]],
    spots:[
      {x:-4.773,z:6.277,label:'看训练程序',text:'有人把黑板上的题写成了程序。如果没找到要找的数，最后一行就会返回负一。'},
      {x:.544,z:-6.792,label:'看屏幕上的例题',text:'从 24 右边的五个数里再取中间那个，正好是 37。只看了两次。'},
      {x:4.947,z:.488,label:'看机位号',text:'桌沿贴着蓝底白字的号码牌，顺着数到最后一排，正好四十八台。'}
    ]
  };
}



// The top floor combines the school's geography observation activities
// with a small bank of chart terminals. It is an imagined club setting.
const constellations=[
  {name:'北斗七星',stars:[[0,43],[26,38],[53,49],[72,72],[119,83],[127,118],[83,112]],links:[[0,1,2,3,4,5,6,3]]},
  {name:'仙后座',stars:[[0,41],[30,89],[75,48],[104,88],[139,27]],links:[[0,1,2,3,4]]},
  {name:'猎户座',stars:[[26,34],[94,42],[62,78],[51,84],[40,89],[12,132],[91,142],[56,21],[63,113]],links:[[0,7,1,2,3,4,0],[4,5,6,2],[3,8]]},
  {name:'天鹅座',stars:[[61,22],[70,69],[75,103],[83,139],[28,78],[3,93],[114,58],[147,63]],links:[[0,1,2,3],[5,4,1,6,7]]}
];
function starfield(c,w,h,seed) {
  const r=randomStream(seed);
  c.fillStyle=gradient(c,0,0,w,h,'#071933','#1f5276');c.fillRect(0,0,w,h);
  for(let i=0;i<156;i++){
    const u=r()*w,v=h*(.99-u/w)+h*(r()-.5)*.91,t=.06*w+.14*h*r();
    const nebula=c.createRadialGradient(u,v,0,u,v,t);
    nebula.addColorStop(0,i%2?'#96c9e006':'#6b81e608');nebula.addColorStop(1,'#4d93ba00');
    c.fillStyle=nebula;c.fillRect(u-t,v-t,2*t,2*t);
  }
  for(let i=0;i<(w*h)/280;i++){
    const u=r()*w,v=r()*h,t=.51+r()**5*1.292;
    disk(c,u,v,t,['#dff4fb88','#fbe5cdca','#d4f3f4','#c7daff'][i%4]);
    if(t>1.73){
      line(c,[[u-t*3,v],[u+t*3,v]],'#a3d1f4b5',.741);
      line(c,[[u,v-t*3.5],[u,v+t*3.5]],'#a3d1f4b5',.741);
    }
  }
}
function starGroup(c,group,x,y,s,title=true) {
  c.save();c.translate(x,y);c.scale(s,s);
  for(const set of group.links)line(c,set.map(i=>group.stars[i]),'#89b3d8',1.043);
  group.stars.forEach(([u,v],i)=>{
    disk(c,u,v,8,'#c2eff536');disk(c,u,v,i%2?3.2:4.2,i%3?'#f2fbff':'#f8d892');
  });
  if(title)label(c,group.name,72,178,18,'#f1e6c9','center',500);
  c.restore();
}
const nightSky=paint(828,452,c=>{
  starfield(c,828,452,703);
  for(let i=0;i<5;i++)disk(c,287,225,38+42*i,null,'#b3def375',.981);
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    line(c,[[287,225],[287+204*cos(a),225+204*sin(a)]],'#bedaef48',1);
  }
  starGroup(c,constellations[0],133,146,.899,false);
  starGroup(c,constellations[1],283,59,.923,false);
  starGroup(c,constellations[3],268,238,.999,false);
  disk(c,287,225,6,'#f9d068');
  label(c,'星空识图',547,105,43,white);label(c,'北天星空示意',546,157,24,'#acd4e4');
  label(c,'01    北斗七星',548,231,20,'#ebc678');
  label(c,'02    仙后座',548,272,20,white);
  label(c,'03    天鹅座',548,313,20,white);
});
function atlas(c,w,h) {
  // Coastlines are a broad, border-free classroom illustration.
  const r=randomStream(2401);
  c.fillStyle=gradient(c,0,0,0,h,'#4291af','#17518c');c.fillRect(0,0,w,h);
  const map=points=>points.map(([x,y])=>[(x+180)*w/360,(90-y)*h/180]);
  const land=[
    [[-167,65],[-164,71],[-140,70],[-127,72],[-114,68],[-90,76],[-76,72],[-83,63],[-94,59],[-82,53],[-67,59],[-51,49],[-65,43],[-75,37],[-82,26],[-88,30],[-96,28],[-95,19],[-89,21],[-85,14],[-78,9],[-81,8],[-94,15],[-105,20],[-112,29],[-119,34],[-126,48],[-132,55],[-142,60],[-153,60],[-162,55],[-160,62]],
    [[-81,8],[-72,12],[-60,8],[-50,2],[-47,-3],[-35,-6],[-40,-20],[-47,-25],[-52,-34],[-59,-38],[-68,-54],[-73,-51],[-73,-34],[-71,-22],[-78,-12],[-81,-4]],
    [[-17,14],[-16,25],[-6,35],[8,37],[16,32],[29,32],[34,27],[43,13],[51,12],[48,2],[40,-11],[35,-23],[28,-33],[19,-34],[12,-21],[13,-10],[8,3],[-3,4],[-12,7]],
    [[-9,36],[-9,43],[1,44],[-3,48],[8,54],[19,56],[9,63],[17,69],[29,70],[43,66],[53,69],[63,68],[70,73],[90,74],[103,76],[129,72],[147,72],[178,68],[178,63],[159,59],[157,52],[148,60],[140,55],[131,49],[136,43],[129,40],[124,34],[121,26],[113,22],[106,19],[108,11],[100,12],[104,2],[99,5],[94,19],[88,22],[82,15],[78,7],[72,19],[68,22],[59,25],[50,27],[55,16],[44,12],[35,28],[31,32],[27,40],[19,40],[14,42],[16,38],[12,39],[10,44],[5,44],[1,39]],
    [[113,-22],[122,-17],[130,-12],[136,-15],[142,-11],[147,-19],[154,-27],[151,-35],[145,-39],[136,-34],[131,-31],[118,-35],[114,-32]],
    [[-51,59],[-58,65],[-67,77],[-53,82],[-28,83],[-17,78],[-23,70],[-43,61]],
    [[-8,50],[-7,58],[-4,58],[1,53],[-2,50]],
    [[44,-24],[47,-15],[50,-12],[49,-22],[46,-26]],
    [[130,31],[137,37],[141,42],[145,44],[141,37],[136,34]],
    [[141,-3],[148,-5],[153,-10],[143,-9],[135,-6]],
    [[109,2],[116,6],[119,0],[116,-4],[110,-2]],[[95,5],[102,2],[106,-6],[103,-5]],
    [[106,-6],[115,-8],[122,-9],[117,-10],[109,-8]],[[167,-46],[175,-40],[178,-37],[175,-43],[169,-47]]
  ];
  for(const points of land){
    polygon(c,map(points),'#a1b86a');line(c,map(points),'#e6d59a',3,true);
  }
  const dry=[[-11,19],[26,27],[32,19],[42,23],[53,23],[51,18],[39,15],[27,16],[7,15],[-4,15]];
  polygon(c,map(dry),'#d4b578');
  polygon(c,map([[81,31],[99,27],[105,33],[98,42],[82,40],[66,34]]),'#caac70');
  polygon(c,map([[124,-21],[138,-19],[145,-25],[136,-30],[119,-29]]),'#dcba70');
  line(c,map([[69,36],[83,29],[100,28],[105,31]]),'#e6e1c9',8);
  line(c,map([[-77,1],[-74,-15],[-68,-26],[-70,-46]]),'#b78b5c',6);
  const ice=[[0,h]];
  for(let i=0;i<=200;i++)ice.push([i*w/200,h*(.897+.028*sin(i*.161)+.011*r())]);
  polygon(c,[...ice,[w,h]],'#dce4d5');
  for(let i=-180;i<=180;i+=15)line(c,map([[i,-90],[i,90]]),'#cadfd964',1.1);
  for(let j=-75;j<90;j+=15)line(c,map([[-180,j],[180,j]]),j===0?'#f5d589':'#cadfd964',j===0?2.1:1.1);
  for(let i=0;i<6900;i++){
    c.fillStyle=i%2?'#c6dbd912':'#f9fff831';c.fillRect(r()*w,r()*h,2+r()*4,1.39);
  }
  const [u,v]=map([[112.95,28.17]])[0];disk(c,u,v,9,coral,paper,2);
}
function earth(k,x,z,shadow) {
  const {cyl,beam,sign}=k,cy=2.003,r=1.226,tilt=.409;
  cyl(x,.091,z,1.379,1.508,.181,ink,44);
  cyl(x,.228,z,1.318,1.395,.141,brass,44);
  cyl(x,.422,z,1.326,1.321,.295,navy,44);
  cyl(x,.611,z,1.331,1.335,.099,brass,44);
  k.box(x,.434,z+1.262,1.548,.243,.184,ink);
  sign(x,.434,z+1.358,1.517,.196,'地球自转示意',{...signOpts(paper,navy),tracking:.212});
  k.circle(x,z,1.54,3.373);shadow(x,z,2.161,2.153);
  for(const a of sides){
    const u=x+a*1.475;
    cyl(u,1.007,z,.062,.084,.887,brass,12);
    cyl(u,.587,z,.133,.185,.201,ink,12);
    cyl(u,1.456,z,.112,.112,.202,brass,14,0,Q);
    beam(u,1.51,z,x+a*1.393,1.691,z,.064,brass);
  }
  arc(k,x,cy,z,1.403,1.403,.043,brass,72);
  for(let i=0;i<48;i++){
    const theta=i*TAU/48;
    beam(x+1.387*cos(theta),cy+1.387*sin(theta),z+.038,
      x+(i%4?1.417:1.475)*cos(theta),cy+(i%4?1.417:1.475)*sin(theta),z+.038,.01,white,5);
  }
  beam(x-sin(tilt)*1.428,cy+cos(tilt)*1.428,z,x+sin(tilt)*1.405,cy-cos(tilt)*1.405,z,.033,frame);
  const parent=new T.Group();parent.position.set(x,cy,z);parent.rotation.z=tilt;
  const globe=new T.Mesh(new T.SphereGeometry(r,72,44),new T.MeshLambertMaterial({map:textureFor(canvas(1536,768,atlas))}));
  globe.rotation.y=-Math.PI*1.122;parent.add(globe);k.add(parent);
  k.anim(t=>globe.rotation.y=-Math.PI*1.122+t*.125);
}
function telescope(k,x,z,heading,color,shadow,alt=.579) {
  const {local,beam,box,cyl,circle}=k;
  local(x,0,z,heading,()=>{
    for(let i=0;i<3;i++){
      const a=i*TAU/3+.227,b=cos(a),c=sin(a);
      beam(b*.899,.084,c*.899,b*.414,.902,c*.414,.047,frame,8);
      beam(b*.633,.531,c*.633,b*.103,1.449,c*.103,.072,slate,8);
      beam(b*.639,.512,c*.639,b*.59,.604,c*.59,.084,ink,8);
      beam(0,.689,0,b*.548,.683,c*.548,.022,brass,7);
      cyl(.904*b,.056,.904*c,.066,.098,.112,ink,8);
    }
    cyl(0,.685,0,.134,.138,.049,ink,10);cyl(0,1.427,0,.229,.243,.102,ink,18);
    cyl(0,1.553,0,.151,.175,.16,slate,14);
    box(0,1.686,0,.339,.247,.303,ink);
    cyl(0,1.785,0,.164,.164,.575,slate,18,0,0,Q);
    for(const a of sides)cyl(a*.301,1.785,0,.099,.1,.031,brass,16,0,0,Q);
    beam(.149,1.729,.141,.219,1.164,.214,.021,frame);
    cyl(.214,1.213,.21,.103,.117,.18,ink,14);
    const h=1.957,P=u=>[0,h+u*sin(alt),-u*cos(alt)];
    function shell(a,b,r,tint){
      const [u,v,w]=P((a+b)/2);
      cyl(u,v,w,r,r,b-a,tint,24,0,alt-Q);
    }
    shell(-.759,.898,.145,color);
    for(const a of [-.741,-.18,.231,.78])shell(a,a+.06,.16,ink);
    shell(.866,1.207,.186,white);
    shell(1.167,1.227,.192,ink);
    shell(1.222,1.231,.169,'#538db5');shell(1.231,1.242,.146,'#19446a');
    shell(-.856,-.736,.116,ink);shell(-1.072,-.821,.056,frame);shell(-1.17,-1.047,.078,ink);
    beam(...P(-.891),.191,h-.891*sin(alt),.891*cos(alt),.024,slate);
    cyl(.199,h-.891*sin(alt),.891*cos(alt),.048,.051,.042,ink,12,0,0,Q);
    for(const a of [-.47,-.211]){
      const [,v,w]=P(a);beam(0,v,w,0,v+.251,w,.018,slate);
    }
    const [,v,w]=P(-.309);
    cyl(0,v+.257,w,.057,.053,.537,ink,14,0,alt-Q);
    cyl(0,v+.257,w,.061,.061,.34,color,14,0,alt-Q);
    circle(0,0,.969,2.903);
  });
  shadow(x,z,.796,.86,.433);
}


function orrery(k,x,z,shadow) {
  const {cyl,beam,sign,circle}=k;
  cyl(x,.087,z,1.427,1.633,.172,ink,44);
  cyl(x,.299,z,1.216,1.414,.298,slate,44);
  cyl(x,.544,z,1.471,1.265,.199,navy,44);
  cyl(x,.688,z,1.964,1.875,.133,ink,56);
  cyl(x,.788,z,1.976,1.977,.084,brass,56);
  cyl(x,.859,z,1.939,1.939,.061,'#163a56',56);
  circle(x,z,1.969,1.636);shadow(x,z,2.334,2.354);
  k.box(x,.443,z+1.305,1.438,.294,.319,ink);
  sign(x,.443,z+1.469,1.361,.252,'行星公转示意',signOpts(paper,navy));
  const hues=['#ceb285','#ecb169','#518ac4','#d36a41','#d6a483','#d6ba76','#84cbca','#466ab8'];
  const radii=[.041,.059,.072,.054,.136,.103,.081,.082],geom=[.359,.513,.673,.838,1.074,1.35,1.61,1.801];
  const material=new T.MeshLambertMaterial();
  const planets=new T.InstancedMesh(new T.SphereGeometry(1,24,16),material,8);
  const arms=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),material,8);
  const posts=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),material,8);
  const rings=new T.Mesh(new T.RingGeometry(.127,.181,32),new T.MeshLambertMaterial({color:'#ebce8c',side:T.DoubleSide}));
  const sun=new T.Mesh(new T.SphereGeometry(.248,32,20),new T.MeshLambertMaterial({color:'#ffbf59',emissive:'#c4732d'}));
  sun.position.set(x,1.554,z);rings.rotation.set(1.174,.258,-.112);
  cyl(x,1.162,z,.094,.168,.566,brass,24);
  for(let i=0;i<8;i++){
    planets.setColorAt(i,new T.Color(hues[i]));
    const r=geom[i],g=i%2?'#56738b':'#7297ab';
    const step=TAU/56;
    for(let j=0;j<56;j++){
      beam(x+r*cos(j*step),.894,z+r*sin(j*step),x+r*cos((j+1)*step),.894,z+r*sin((j+1)*step),.0049,g,5);
    }
  }
  arms.material=new T.MeshLambertMaterial({color:brass});
  posts.material=arms.material;
  for(const o of [sun,planets,arms,posts,rings]){o.frustumCulled=false;k.add(o)}
  const m=new T.Matrix4(),s=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),bearing=new T.Vector3();
  const spin=t=>{
    for(let i=0;i<8;i++){
      const a=i*.976-t*.659/Math.pow(geom[i]+.476,1.925),u=geom[i]*cos(a),v=geom[i]*sin(a),y=1.192-i*.035;
      p.set(x+u,1.418+i*.011,z+v);s.setScalar(radii[i]);
      planets.setMatrixAt(i,m.compose(p,q.identity(),s));
      if(i===5)rings.position.copy(p);
      const l=p.y-y;
      posts.setMatrixAt(i,m.compose(p.set(x+u,y+l*.5,z+v),q,s.set(.012,l,.012)));
      arms.setMatrixAt(i,m.compose(p.set(x+u*.5,y,z+v*.5),q.setFromUnitVectors(up,bearing.set(cos(a),0,sin(a))),s.set(.011,geom[i],.011)));
    }
    planets.instanceMatrix.needsUpdate=arms.instanceMatrix.needsUpdate=posts.instanceMatrix.needsUpdate=true;
  };
  spin(0);k.anim(spin);
}
function valley(k,x,z,shadow) {
  const {box,rect,sign,local,beam}=k;
  const tints=['#80a05b','#93ad5f','#a6b765','#a8ad53','#bca95e','#cfa168','#cea16d','#c69665','#be8758','#ac7750','#936643'];
  local(x,0,z,0,()=>{
    box(0,.082,0,4.757,.165,2.816,ink);
    box(0,.417,0,4.642,.587,2.727,'#234867');
    box(0,.736,0,4.951,.122,2.937,brass);
    box(0,.806,0,4.826,.054,2.856,'#3383a6');
    sign(0,.434,1.369,3.997,.285,'等高线地形模型',signOpts(white,navy,424));
    rect(0,0,4.962,2.961,1.992);
    const positions=[],colors=[];
    function triangle(a,b,c,shade){
      positions.push(...a,...b,...c);
      for(let i=0;i<3;i++)colors.push(shade.r,shade.g,shade.b);
    }
    // Profiles are layered like a stack of cut card, not a satellite image.
    for(const a of sides){
      const levels=a===-1?11:7;
      for(let i=0;i<levels;i++){
        const h=.834+i*.089,top=h+.088,col=new T.Color(tints[i]);
        const u=a*1.198+i*.026,v=(a===-1?-.071:.184)+i*.012,f=(1-i/levels)**.694;
        const rim=Array.from({length:68},(_,j)=>{
          const t=j*TAU/68,d=.951+.079*cos(t*3+i*.193)+.052*sin(7*t+.32*i)+.033*cos(t*11);
          return [u+1.067*f*cos(t)*d+.068*sin(t*2),v+1.209*f*sin(t)*d];
        });
        const dark=col.clone().multiplyScalar(.658);
        rim.forEach(([x0,z0],j)=>{
          const [x1,z1]=rim[(j+1)%rim.length];
          triangle([u,top,v],[x1,top,z1],[x0,top,z0],col);
          triangle([x1,h,z1],[x0,top,z0],[x1,top,z1],dark);
          triangle([x0,h,z0],[x0,top,z0],[x1,h,z1],dark);
          beam(x0,top,z0,x1,top,z1,.005,'#e1c57c',4);
        });
      }
      const u=a*1.198+(levels-1)*.026,v=(a===-1?-.071:.184)+(levels-1)*.012;
      beam(u,.824+levels*.089,v,u,1.188+levels*.089,v,.011,frame);
      box(u+.134,1.147+levels*.089,v,.272,.112,.02,a===-1?coral:brass);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    k.add(new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
    for(let i=-1;i<2;i++)box(i*.183,.961,.454,.164,.025,.147,white,.17*i);
    beam(-.461,.913,.442,.405,.917,.461,.026,slate);
  });
  shadow(x,z,4.777,2.897);
}
function astronomy(k,shadow){
  const {box,sign,local,rect}=k;
  boardFrame(k,0,2.122,-8.817,16.746,3.807,paint(1824,414,c=>{
    starfield(c,1824,414,72);
    for(let i=0;i<4;i++)starGroup(c,constellations[i],[76,428,1177,1508][i],58,1.521);
    label(c,'天文地理活动室',912,23,31,'#ffe4a5','center');
  }),ink,1752);
  sign(0,4.147,-.021,9.561,9.699,paint(960,960,c=>{
    starfield(c,960,960,567);
    for(let i=0;i<4;i++){
      c.save();c.translate(480,480);c.rotate(i*Q);
      starGroup(c,constellations[i],-123,-394,1.72,false);c.restore();
    }
    for(let i=0;i<5;i++)disk(c,480,480,74+i*88,null,'#89aecc88',1.51);
  }),{rx:Q,res:864});
  earth(k,0,-6.423,shadow);
  for(const s of sides) {
    telescope(k,s*4.377,-5.567,-s*1.076,white,shadow,.638);
    telescope(k,s*6.783,-6.422,-s*.312,s<0?'#91b5c8':coral,shadow,.831);
    for(let j=0;j<3;j++){
      const z=-4.56+j*4.476;
      k.local(s*8.636,0,z,-s*Q,()=>{
        box(0,1.51,0,3.394,2.927,.188,'#1c344c');
        boardFrame(k,0,1.814,.128,2.951,1.854,paint(672,416,c=>{
          starfield(c,672,416,52+j);
          if(j===0)starGroup(c,constellations[s<0?0:2],213,39,1.71);
          if(j===1){
            disk(c,198,209,128,'#f0e2c3');
            const r=randomStream(74);
            for(let n=0;n<101;n++){
              const a=TAU*r(),d=117*r()**.5;
              disk(c,198+cos(a)*d,209+sin(a)*d,r()*11,'#c9b594ac','#fbf6d699',1.1);
            }
            disk(c,150,178,133,'#172b48ca');
            label(c,'月相观察',386,159,39,paper);
            label(c,'月有阴晴圆缺',386,239,27,'#b0d4e4');
          }
          if(j===2)starGroup(c,constellations[s<0?1:3],209,38,1.783);
        }),slate,398);
        rect(0,0,3.433,.588,2.994);
      });
    }
    computerRow(k,s*4.644,4.444,5,1+(s===1?5:0),shadow,nightSky);
  }
  orrery(k,-4.454,-.531,shadow);
  valley(k,4.477,-.371,shadow);
  return {
    npcs:[[-6.777,1.53,.415],[5.701,2.492,-.409],[-2.161,-6.942,1.711]],
    spots:[
      {x:.172,z:-4.036,label:'找地球仪上的长沙',text:'沿着北回归线往北找，红点就在湘江边。等一会儿，它还会转回来。'},
      {x:-3.229,z:1.728,label:'看行星仪',text:'里面的小球已经跑完一圈，外面的蓝色小球才走了一小段。桌上还给土星套了一圈金色的环。'},
      {x:4.577,z:1.977,label:'看等高线模型',text:'西边的山一层压着一层。顺着山脚那条蓝色河谷，能找到一座白色小桥。'},
      {x:4.464,z:-3.87,label:'看天文望远镜',text:'两架望远镜的仰角不一样，墙上还贴着这次观测活动要找的星座。'}
    ]
  };
}

export function buildLabs(k,floor=1,variant=0) {
  floor=Math.max(1,Math.min(6,Math.trunc(floor)||1));
  const feet=[],shadow=(x,z,w,d,amount=1)=>feet.push([x,z,w,d,amount]);
  hallway(k,floor,shadow);
  const makeFloor=[null,hall,lecture,innovation,naturalHistory,computers,astronomy][floor];
  const area=makeFloor(k,shadow,variant);
  tiles(k,floor,feet);
  const lift=makeLift(k,floor,liftX,liftZ,{title:'求真楼',levels:levels.slice(1),height:sh});
  const bounds=floor===1?{w:-2*archX,d:2*galleryEnd}:{w:18,d:23.5};
  return {...bounds,spawn:[0,5.54,0],exit:[0,7.984],lift,stairs:lift.inside.slice(0,2),...area};
}
