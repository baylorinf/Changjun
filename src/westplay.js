import * as T from 'three';
import {canvas, textureFor, randomStream} from './kit.js';

// The west yard changed between the 2025 imagery and the August 2026 aerial.
// At 02:02–02:07 and 02:21–02:23 in vjshi.com/watch/45466095.html the small
// return has three north/south courts. Trees hide parts of the longer rows.
// Their spacing is estimated from the doubles lines and the neighbouring courts.
const Q=Math.PI/2,base=.021;
const stripe='#f6f8ef',alloy='#c6ccd0',blue='#225e98',ink='#21384a';
const pair=[-1,1];
export const westCourts=[];
for(const x of [-77.5,-61.5])for(let j=0;j<5;j++)westCourts.push([x,-110.7+j*7.6,Q]);
for(const x of [-103.25,-96.25,-89.25])westCourts.push([x,-84.5,0]);
export const outdoorTables=[-80.5,-73.5,-66.5,-59.5].map(x=>[x,-118.3]);

// Keep nets readable at courtyard distances. Alpha blending makes fine threads
// converge to a fractional opacity rather than a solid sheet at lower mip levels.
function sheets(k){
  const xyz=[],uv=[],faces=[];
  const parentInv=k.getMatrix().invert(),matrix=new T.Matrix4(),point=new T.Vector3();
  function cloth(length,high,top,sag,pitch){
    // The same courts can also be seen from teaching-floor scenes, where
    // k.add() applies the floor's own parent transformation.
    matrix.multiplyMatrices(parentInv,k.getMatrix());
    const start=xyz.length/3,n=Math.max(5,Math.ceil(length/.285));
    for(let i=0;i<=n;i++){
      const t=i/n,dx=t-.5,dip=4*t*(1-t),y=top-sag*dip;
      for(let j=0;j<3;j++){
        const a=j/2;
        point.set(length*dx,y-high*a,dip*a*.014).applyMatrix4(matrix);
        xyz.push(point.x,point.y,point.z);uv.push(t*length/pitch,a*high/pitch);
        if(i&&j){
          const u=start+i*3+j;
          faces.push(u-4,u-3,u-1,u-1,u-3,u);
        }
      }
    }
  }
  function finish(){
    const img=canvas(64,64,c=>{
      c.fillStyle='#111c28';
      c.fillRect(0,0,7,64);c.fillRect(0,0,64,7);
    });
    const mat=new T.MeshLambertMaterial({
      map:textureFor(img,true),depthWrite:false,side:T.DoubleSide,transparent:true
    });
    mat.forceSinglePass=true;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(faces);g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);
    mesh.name='西侧球场 · 球网';mesh.receiveShadow=true;k.add(mesh);
  }
  return {cloth,finish};
}

function playingSurface(k,surfaceTexture,surface,night,distant){
  // Crop the painted tile to the local apron width. All 13 courts share one
  // diffuse texture, one geometry and one draw call.
  const map=surfaceTexture(distant?768:1536,distant?384:768,16,8,29,(c,rng)=>{
    c.translate(8,4);
    c.fillStyle='#429ace';c.fillRect(-8,-4,16,8);
    c.fillStyle='#489fd4';c.fillRect(-6.7,-3.05,13.4,6.1);
    for(const s of pair){
      const g=c.createRadialGradient(s*3.55,0,0,s*3.55,0,2.85);
      g.addColorStop(0,'#7ed8ff20');g.addColorStop(1,'#9bddff00');
      c.fillStyle=g;c.fillRect(s*3.55-3,-3,6,6);
    }
    c.fillStyle=c.strokeStyle=stripe;c.lineWidth=.054;
    c.strokeRect(-6.673,-3.023,13.346,6.046);
    for(const s of pair){
      c.fillRect(-6.7,s*2.59-.027,13.4,.054);
      c.fillRect(s*5.94-.027,-3.05,.054,6.1);
      c.fillRect(s*1.98-.027,-3.05,.054,6.1);
      c.fillRect(s*1.98,-.027,s*4.72,.054);
    }
    for(let i=0;i<3800;i++){
      c.fillStyle=i%2?'#ecf9ff15':'#1a415d1b';
      c.fillRect(16*rng()-8,8*rng()-4,.017+rng()*.063,.012+rng()*.011);
    }
    for(let i=0;i<112;i++){
      c.beginPath();c.lineWidth=.01;c.strokeStyle=i%2?'#c8e0ee2c':'#14345a33';
      const x=10*rng()-5,z=4.9*rng()-2.45;
      c.moveTo(x,z);c.quadraticCurveTo(x+rng()*.075,z+.025,x+rng()*.15,z+rng()*.065);c.stroke();
    }
  });
  const pos=[],uv=[],triangles=[];
  for(const [x,z,ry] of westCourts){
    const w=ry?7.6:7;
    const i=pos.length/3;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      if(ry)pos.push(x+a*8,base,z+b*w/2);
      else pos.push(x-b*w/2,base,z+a*8);
      uv.push(.5+a*.5,.5-b*w/16);
    }
    triangles.push(i,i+2,i+1,i,i+3,i+2);
  }
  // The short arm has an additional 25 cm apron along its two outer edges.
  for(const x of [-106.875,-85.625])k.patch(x,-84.5,.251,16,'#459ed2',base);
  surface(k,'西侧球场 · 羽毛球',map,pos,uv,triangles,night);
}

function weightedPost(k,x){
  const {box,cyl,beam,rect}=k;
  const frame='#28699a';
  box(x,.089,0,.243,.102,.485,ink);
  box(x,.151,0,.235,.064,.462,frame);
  box(x,.171,0,.194,.039,.414,blue);
  for(const s of pair){
    box(x,.092,s*.225,.25,.119,.043,'#233344');
    beam(x,.426,0,x,.197,s*.173,.014,frame,6);
    box(x,.137,s*.19,.253,.023,.051,alloy);
  }
  cyl(x,.838,0,.036,.038,1.372,frame,10);
  cyl(x,1.468,0,.031,.031,.213,alloy,10);
  cyl(x,1.565,0,.041,.041,.04,ink,10);
  cyl(x,.821,0,.046,.046,.07,'#e2b23c',8);
  cyl(x,.457,0,.046,.046,.045,alloy,8);
  box(x,.992,.035,.044,.096,.028,ink);
  cyl(x,.986,.06,.027,.027,.034,alloy,8,0,Q);
  rect(x,0,.238,.48,1.59);
}

function net(k,cloth,width,post=true){
  const {box,rect,beam}=k;
  const n=8,part=width/n,y=t=>base+1.55-.026*4*t*(1-t);
  const xl=-width*.5;
  if(post)weightedPost(k,xl);
  weightedPost(k,-xl);
  // Interpolate a shallow catenary between the posts, including its top binding.
  for(let i=0;i<n;i++){
    const from=y(i/n),to=y((i+1)/n),cx=xl+(i+.5)*part;
    const angle=Math.atan2(to-from,part);
    box(cx,(from+to)/2-.021,0,part+.003,.042,.015,stripe,0,0,angle);
    box(cx,(from+to)/2-.762,0,part+.003,.012,.014,ink,0,0,angle);
  }
  for(const s of pair){
    box(s*(width/2-.052),base+1.169,0,.025,.734,.014,ink);
    beam(s*(width/2-.048),base+.8,0,s*width/2,.778,0,.006,alloy,4);
  }
  cloth(width-.075,.726,base+1.51,.026,.019);
  rect(0,0,width,.073,1.58);
}

function pingTable(k,cloth,i){
  const {box,cyl,beam,sign,rect}=k;
  const top='#145caa',edge='#294c74',metal='#1d6192';
  const w=1.525,d=2.74,a=w*.5;
  rect(0,0,w,d,.781);
  // Cast, bolted outdoor pedestals and a welded box-section underframe.
  box(0,.468,0,.113,.121,1.631,metal);
  box(0,.464,0,.122,.103,1.083,edge);
  for(const s of pair){
    box(0,.092,s*.808,1.07,.083,.304,'#aaada9');
    box(0,.143,s*.808,1.02,.029,.27,metal);
    box(0,.391,s*.808,.256,.512,.199,metal);
    box(0,.398,s*.913,.193,.363,.013,edge);
    box(0,.64,s*.808,1.287,.065,.107,edge);
    box(s*.655,.69,0,.048,.055,2.535,edge);
    box(s*.656,.67,0,.049,.018,2.535,alloy);
    for(const t of pair){
      box(t*.425,.167,s*.808,.139,.034,.241,ink);
      for(const j of pair)cyl(t*.425,.192,s*.808+j*.081,.016,.018,.019,alloy,6);
      box(t*.238,.389,s*.808,.067,.625,.117,metal,0,0,-t*.701);
      box(t*.539,.653,s*.808,.168,.064,.154,alloy);
      beam(t*.093,.34,s*.81,t*.466,.667,s*1.188,.029,edge,6);
    }
    box(0,.71,s*1.317,1.482,.068,.069,edge);
    box(0,.721,s*.685,w,.074,1.369,top);
    box(0,.694,s*1.367,w,.025,.007,edge);
    box(0,.759,s*1.359,w,.002,.022,stripe);
    box(s*(a-.01),.759,0,.02,.002,d-.042,stripe);
    box(s*.784,.723,0,.131,.062,.048,edge);
    cyl(s*.841,.803,0,.014,.014,.214,ink,8);
    cyl(s*.841,.909,0,.018,.018,.018,alloy,8);
    box(s*.797,.678,0,.046,.068,.048,ink);
    sign(0,.717,s*1.372,.417,.052,'郡园   /   0'+(outdoorTables.length-i),{ry:s>0?0:Math.PI,fg:stripe,bg:null,res:184});
  }
  box(0,.759,0,.004,.002,d-.042,stripe);
  cloth(1.66,.145,.904,.002,.012);
  box(0,.908,0,1.678,.009,.008,stripe);
  box(0,.764,0,1.652,.007,.007,edge);
}

function paving(c,w,h){
  const rnd=randomStream(370);
  c.fillStyle='#a3a39a';c.fillRect(0,0,w,h);
  const sw=w/7,sh=h/14;
  for(let j=0;j<14;j++)for(let i=-1;i<7;i++){
    const x=(i+(j%2)*.5)*sw,z=j*sh,v=201+Math.floor(rnd()*12);
    c.fillStyle='rgb('+(v+3)+','+v+','+(v-13)+')';
    c.fillRect(x+.68,z+.69,sw-1.29,sh-1.31);
    c.fillStyle='#fff6dc';c.fillRect(x+1,z+.69,sw-1.62,.92);
  }
  for(let i=0;i<17000;i++){
    c.fillStyle=rnd()<.5?'#3e3c3022':'#fffbea59';
    c.fillRect(rnd()*w,rnd()*h,.93+rnd()*.6,1.15);
  }
}

function drainPattern(c,w,h){
  c.fillStyle='#969e99';c.fillRect(0,0,w,h);
  c.fillStyle='#3c4a52';c.fillRect(0,0,w,h*.08);c.fillRect(0,h*.92,w,h*.08);
  const step=w/36;
  for(let i=0;i<36;i++){
    const x=(i+.24)*step;
    c.fillStyle='#333c3f';c.fillRect(x,h*.16,step*.55,h*.68);
    c.fillStyle='#c9cbc5';c.fillRect(x+step*.55,h*.16,step*.09,h*.68);
  }
}
export function drain(k,x,z,len,ry=0){
  k.local(x,0,z,ry,()=>{
    const n=Math.max(1,Math.round(len/2)),w=len/n;
    k.patch(0,0,len,.194,'#525b64',.029);
    for(let i=0;i<n;i++){
      k.sign((i+.5)*w-len*.5,.033,0,w-.022,.167,drainPattern,{rx:-Q,res:256});
    }
  });
}

function perimeter(k,fence,bench){
  const {local,box,rect,cyl,tree,shrub,sign}=k;
  // Pale panel hoarding at the short arm of the L meets the city boundary.
  // The lane remains open on the street side of the panels.
  function panel(x,z,w,a){
    local(x,0,z,a,()=>{
      rect(0,0,w,.17,2.286);
      box(0,.154,0,w,.302,.182,'#a1a49c');
      box(0,1.246,0,w,2.027,.093,'#dce0dd');
      box(0,2.249,0,w+.018,.063,.183,'#788995');
      box(0,.316,0,w,.044,.171,alloy);
      const n=Math.round(w/2.35);
      for(let j=0;j<=n;j++){
        const p=w*(j/n-.5);
        box(p,1.165,0,.076,2.274,.143,'#9eacb6');
        box(p,.148,0,.194,.266,.197,'#888e92');
      }
    });
  }
  panel(-107.36,-85.875,19.51,Q);
  panel(-85.69,-76.12,43.34,0);
  // Trees and the low iron fence are set behind the full playing envelope.
  // There is a clear route between the west end of this row and Building 3.
  for(let j=0;j<4;j++)sign(-81.5+j*8,.019,-118.3,8,7.6,paving,{rx:-Q,res:656});
  fence(k,-69.46,-122.37,32.08,0,2.43);
  box(-69.46,.111,-122.37,32.214,.215,.227,'#cccbbb');
  box(-69.46,.135,-123.41,32.24,.26,1.71,'#a3a298');
  box(-69.46,.269,-123.41,32.31,.058,1.77,'#d3d1c5');
  box(-69.46,.304,-123.41,31.92,.028,1.464,'#665e43');
  rect(-69.46,-123.41,32.24,1.71,.89);
  for(const [x,h,t] of [[-78.69,10.4,0],[-74.98,12.64,2],[-67.07,13.17,0],[-60.64,12.91,0],[-54.84,10.705,2]]){
    tree(x,-123.37,h,t);
  }
  shrub(-69.46,-123.42,31.84,1.493,.739,.317,2);
  // The east side has three tree wells, with openings at the shared court gates.
  for(const [z,d] of [[-87,10.51],[-100,4.18],[-112,5.36]]){
    box(-52.16,.119,z,1.28,.226,d,'#acaca1');
    box(-52.16,.248,z,1.324,.066,d+.07,'#d4d2c8');
    box(-52.16,.273,z,1.09,.036,d-.194,'#635c41');
    rect(-52.16,z,1.28,d,.66);
    shrub(-52.16,z,1.06,d-.184,.479,.291,2);
  }
  for(const z of [-83.11,-90.81,-110.34]){
    cyl(-51.61,.456,z,.024,.026,.431,ink,8);
    box(-51.592,.697,z,.045,.17,.48,'#24604f');
    sign(-51.566,.697,z,.47,.161,'爱护花木',{ry:Q,bg:'#24604f',fg:'#eef6d1',res:108});
  }
  bench(k,-48.59,-107.27,-Q);
  bench(k,-48.59,-88.87,-Q);
  // Soft planted edge beneath the third teaching block. Its south portal
  // opens onto the slot at x=-91.25, between the fence and the long arm.
  fence(k,-100.46,-95.94,13.72,0,2.23);
  box(-100.46,.096,-95.94,13.83,.183,.224,'#cfccbe');
  box(-109.11,.175,-97.12,31.26,.34,1.671,'#9a9d91');
  box(-109.11,.357,-97.12,31.33,.057,1.715,'#ccccbd');
  rect(-109.11,-97.12,31.26,1.677,.98);
  shrub(-109.11,-97.12,30.94,1.49,.734,.39,2);
  tree(-94.94,-97.32,12.18,0);
  tree(-101.13,-97.32,13.11,0);
  tree(-111.162,-97.08,12.31,2);
  tree(-119.37,-97.28,11.06,2);
  tree(-52.13,-91.55,11.514,2);
  tree(-52.17,-109.79,11.07,0);
  for(const [x,z,w,a] of [
    [-69.5,-114.513,32,0],[-80.25,-76.491,53.5,0],[-53.47,-95.54,38,Q],
    [-107.11,-84.52,16,Q],[-96.25,-92.545,21.52,0],[-85.56,-103.513,22,Q],
    [-69.5,-122.065,32,0]
  ])drain(k,x,z,w,a);
}

export function buildWestCourts(k,{surfaceTexture,surface,fence,bench,light,distant}){
  playingSurface(k,surfaceTexture,surface,light,distant);
  const {cloth,finish}=sheets(k);
  for(const [i,[x,z,ry]] of westCourts.entries()){
    // Mounted nets in the return and at each end of the main court. Rolled
    // nets in the middle keep the east/west cross-court shortcut usable.
    if(ry&&i%5!==0&&i%5!==4)continue;
    k.local(x,0,z,ry,()=>net(k,cloth,ry?6.14:7,ry!==0||i===10));
  }
  for(const [i,[x,z]] of outdoorTables.entries())k.local(x,0,z,0,()=>pingTable(k,cloth,i));
  finish();
  perimeter(k,fence,bench);
}
