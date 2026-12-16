import * as T from 'three';
import {randomStream,canvas,textureFor} from './kit.js';
import {eastStair,eastFoot,eastPlatform} from './scienceSteps.js';

// Looking from the track, local X increases to the north. The east wall
// opens into a very shallow V, with a continuous band of glass at its fold.
const P=Math.PI,H=P/2;
const wall='#f3f5fd',fascia='#e0e1dd',cobalt='#295d91';
const aluminum='#a9b5b6',frame='#54656a',sill='#c7c9c7';
const flange=16.287,crown=23.93,fold=.986,neck=11.271;
const wallAt=x=>.692+.083*(Math.abs(x)-fold);

// Original pressure curves for the motto castings. Each nib sample stores
// the position and full stroke width, in a 100 x 110 writing cell.
const writing=[
  // 沉
  [
    [12,6,1,13,10,10,22,19,8,29,29,1],
    [9,33,1,13,38,9,21,49,3,21,49.7,.5],
    [16,98,.7,12,91,10,13,81,13,23,64,6,35,46,1],
    [43,20,.5,42,28,7,38,40,8,36,47,1],
    [44,29,2,51,28,8,70,21,6,80,17,8,88,20,11,78,33,.7],
    [65,5,1,62,13,9,56,29,8,44,58,6,34,82,8,24,101,.5],
    [55,49,1,61,47,6,76,42,9,69,52,8,62,68,8,59,83,9,63,90,10,77,94,11,91,92,10,90,85,6,90,77,.5]
  ],
  // 毅
  [
    [25,4,.7,29,11,9,29,19,3,30,21,.7],
    [8,26,.6,13,29,7,29,24,6,44,21,7,48,24,.7],
    [16,32,.7,21,37,7,24,42,3,24,44,.7],
    [39,26,.5,40,30,7,31,43,5,27,46,.4],
    [5,50,.8,12,48,7,32,42,7,46,38,6,47,40,.5],
    [34,43,1,30,48,8,17,59,4,7,64,.4],
    [24,52,.6,32,55,6,35,66,7,34,81,9,30,92,9,21,87,.5],
    [27,57,.7,22,63,6,12,73,3,4,78,.7],
    [31,67,1,25,73,7,17,83,4,7,91,.5],
    [47,48,.6,47,52,7,36,62,3,33,64,.5],
    [35,63,.5,42,65,6,50,74,8,54,79,.5],
    [54,12,.7,58,17,8,57,29,7,50,43,5,44,49,.6],
    [59,17,2,67,14,7,76,10,9,77,21,7,76,31,7,83,35,7,94,34,9,93,24,.8],
    [52,52,.6,58,53,7,72,49,7,80,48,8,77,59,8,67,77,7,52,92,6,35,102,.7],
    [55,61,.7,61,66,5,73,79,7,85,90,12,94,99,8,98,102,.7]
  ],
  // 樸
  [
    [6,37,.7,11,40,8,24,36,7,37,32,8,40,35,.6],
    [23,4,.7,26,11,9,25,38,8,23,72,8,22,94,9,21,104,1],
    [23,42,2,20,49,8,12,63,5,3,77,.6],
    [25,48,.6,30,49,6,40,58,7,42,63,.4],
    [49,19,.6,51,22,8,52,30,4,53,33,.5],
    [58,6,.7,61,12,7,60,23,7,59,32,4],
    [74,4,.8,76,10,8,71,29,5],
    [90,12,.7,89,18,8,78,27,4,74,30,.6],
    [41,37,.7,47,39,7,64,34,6,84,31,7,92,32,7,94,34,.8],
    [54,40,.7,57,44,7,61,50,3,62,52,.4],
    [76,34,.4,77,40,7,69,50,5,67,52,.7],
    [45,56,.7,51,56,6,73,51,6,86,51,7,88,53,.4],
    [48,68,.5,52,69,6,76,62,6,83,64,.6],
    [37,81,.7,43,81,8,67,75,7,86,72,7,94,74,.6],
    [65,51,2,68,55,8,64,74,8,53,89,7,36,101,1],
    [64,76,1,70,80,6,82,92,8,91,99,10,98,102,.6]
  ],
  // 實
  [
    [42,3,.5,47,7,8,53,14,7,54,18,.6],
    [18,17,.6,19,23,8,15,34,9,14,37,.8],
    [20,23,.9,29,24,8,59,17,6,78,15,8,87,18,10,75,31,1],
    [34,29,1,32,36,8,30,47,6,32,50,.5],
    [35,31,2,53,27,6,67,27,7,65,35,7,61,46,5],
    [49,29,2,48,45,6],
    [18,41,.5,27,41,7,52,37,6,73,35,6,79,37,.8],
    [29,49,.6,38,49,6,61,45,6,67,46,.4],
    [31,55,.5,34,60,8,32,81,7,30,85,.8],
    [34,58,1,48,54,7,64,53,8,65,60,7,64,81,8,62,85,.7],
    [35,65,.5,45,64,5,57,62,5,61,63,.5],
    [35,74,.6,48,71,5,59,70,.7],
    [31,84,.4,38,82,6,59,79,6,63,80,.8],
    [44,83,.7,42,88,8,29,97,7,14,104,.4],
    [56,85,.7,68,89,7,79,98,12,84,105,.5]
  ]
];

function castLetters(k){
  const positions=[],indices=[],colors=[];
  const front=new T.Color('#1270b8'),bright=new T.Color('#478bc2');
  const rim=new T.Color('#0a5089'),back=new T.Color('#0c3c65');
  const sizes=[[-6.153,14.687,3.59,4.30],[-6.145,9.871,4.291,4.592],
    [6.148,14.702,3.925,4.43],[6.16,9.881,3.678,4.523]];
  const profile=[[-1,.003,back],[-1,.083,rim],[-.93,.099,front],[.93,.099,front],[1,.083,rim],[1,.003,back]];
  const put=(x,y,z,c)=>{positions.push(x,y,wallAt(x)+z);colors.push(c.r,c.g,c.b)};
  const quad=(a,b,c,d)=>indices.push(a,b,d,b,c,d);
  for(let i=0;i<4;i++){
    const [x,y,w,h]=sizes[i];
    for(let j=0;j<writing[i].length;j++){
      const data=writing[i][j],control=[];
      for(let m=0;m<data.length;m+=3)control.push(new T.Vector3(
        x+(data[m]*.01-.5)*w,y+(.5-data[m+1]/110)*h,data[m+2]*.005*w));
      const curve=new T.CatmullRomCurve3(control,false,'catmullrom',.442);
      const line=curve.getPoints((control.length-1)*5);
      const count=profile.length;
      let prev;
      for(let m=0;m<line.length;m++){
        const u=line[Math.max(0,m-1)],v=line[Math.min(line.length-1,m+1)],p=line[m];
        const d=Math.max(.001,Math.hypot(u.x-v.x,u.y-v.y));
        const dx=(v.y-u.y)/d,dy=(u.x-v.x)/d,rad=Math.max(.003,p.z);
        const base=positions.length/3;
        for(let a=0;a<count;a++){
          const [side,z,c]=profile[a];
          put(p.x+dx*side*rad,p.y+dy*side*rad,z+j*.00025,(a===1&&dy<-.3||a===4&&dy>.3)?bright:c);
          if(m&&a)quad(prev+a-1,prev+a,base+a,base+a-1);
        }
        if(!m||m===line.length-1){
          quad(base,base+1,base+4,base+5);
          quad(base+1,base+2,base+3,base+4);
        }
        prev=base;
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // The faces are cut from flat blue sheet. Keep the short turned edges
  // separate from the large flat highlights on each pressure stroke.
  const normals=geo.attributes.normal;
  for(let n=0;n<normals.count;n+=profile.length){
    for(let j=2;j<=3;j++)normals.setXYZ(n+j,-.0827*Math.sign(positions[3*(n+j)]),0,.99657);
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='求真楼 · 樸實沉毅';
  mesh.receiveShadow=mesh.castShadow=true;
  k.add(mesh);
  k.anim(()=>mat.emissive.setRGB(.006,.061,.126).multiplyScalar(k.night||0));
}


// Speckled porcelain and a faint drip below the coping. Joint spacing
// stays constant on the long stone apron and the two short returns.
function veneer(seed,cols,rows) {
  return (c,w,h)=>{
    const rng=randomStream(seed);
    c.fillStyle='#aaa7a2';c.fillRect(0,0,w,h);
    const dx=w/cols,dy=h/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=i*dx,b=j*dy;
      const base=214+Math.floor(7*rng()-(j===rows-1?7:0));
      const drift=c.createLinearGradient(a,b,a+dx,b+dy);
      drift.addColorStop(0,'rgb('+(base+6)+','+base+','+(base-4)+')');
      drift.addColorStop(1,'rgb('+(base+2)+','+(base-3)+','+(base-8)+')');
      c.fillStyle=drift;c.fillRect(a+.55,b+.55,dx-1.1,dy-1.1);
      c.fillStyle='rgba(245,246,232,.57)';c.fillRect(a+1,b+1,dx-1.5,1.05);
      for(let t=0;t<18;t++){
        const x=a+rng()*dx,wide=rng()*18;
        c.fillStyle=t%2?'rgba(141,130,105,.021)':'rgba(251,247,238,.094)';
        c.fillRect(x,b+1,Math.min(wide,a+dx-x-1),dy-2);
      }
      for(let t=0;t<76;t++){
        c.fillStyle=t%2?'rgba(118,107,96,.104)':'rgba(247,249,233,.286)';
        c.fillRect(a+rng()*dx,b+rng()*dy,rng()*2+.46,rng()+.64);
      }
    }
    for(let i=0;i<16;i++){
      const x=rng()*w,l=h*(.045+.37*rng()),wash=c.createLinearGradient(x,0,x,l);
      wash.addColorStop(0,'rgba(101,99,83,.12)');wash.addColorStop(1,'rgba(121,117,111,0)');
      c.fillStyle=wash;c.fillRect(x,0,1+rng()*5,l);
    }
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'rgba(42,44,41,.16)');shade.addColorStop(.067,'rgba(38,39,35,0)');
    shade.addColorStop(.84,'rgba(69,67,59,0)');shade.addColorStop(1,'rgba(89,83,77,.32)');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
  };
}
const returnStone=veneer(8815,9,5),flank=veneer(6453,2,5);

function glass(seed,door=false) {
  return (c,w,h)=>{
    const rng=randomStream(seed);
    const bg=c.createLinearGradient(0,0,w*.3,h);
    bg.addColorStop(0,door?'#292e2b':'#597986');bg.addColorStop(.26,door?'#263936':'#497184');
    bg.addColorStop(.7,door?'#354947':'#38678a');bg.addColorStop(1,door?'#283d37':'#4d768d');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.fillStyle='rgba(32,46,41,.23)';c.fillRect(w*.013,0,w*.313,h);
    c.fillStyle='rgba(217,210,179,.153)';c.fillRect(w*.52,0,w*.178,h);
    c.fillStyle='rgba(205,203,183,.105)';c.fillRect(0,h*.042,w,h*.147);
    for(let i=0;i<4;i++){
      let x=(rng()-.127)*w,y=rng()*h,span=w*.334;
      c.fillStyle='rgba(231,238,238,.093)';c.fillRect(x,y,span,h*.072);
      c.fillStyle='rgba(24,46,66,.22)';c.fillRect(x,y+h*.073,span,h*.088);
    }
    for(let g=0;g<(door?9:3);g++){
      const x=(rng()-.2)*w*1.4,y=h*(.43+rng()*.28);
      const a=door?.183:.072;
      c.fillStyle='rgba(40,49,41,'+a+')';c.fillRect(x,y,w*.016,.27*h);
      for(let i=0;i<160;i++){
        const alpha=rng()*P*2,r=rng()*.205;
        const px=x+Math.cos(alpha)*r*w,py=y+Math.sin(alpha)*r*h*.625;
        const tint=29+Math.round(40*rng());
        c.fillStyle='rgba('+(tint-5)+','+(tint+18)+','+tint+','+a+')';
        c.beginPath();c.ellipse(px,py,w*(.012+rng()*.017),h*(.004+rng()*.007),rng()*.4,0,P*2);c.fill();
      }
    }
    for(let i=0;i<4;i++){
      const x=w*rng(),s=w*.073;
      c.fillStyle='rgba(152,190,206,.059)';c.beginPath();
      c.moveTo(x,0);c.lineTo(x+s,0);c.lineTo(x+s-w*.2,h);c.lineTo(x-w*.2,h);c.fill();
    }
    c.fillStyle='rgba(12,17,24,.17)';c.fillRect(0,0,w,.036*h);
  };
}
const panes=[173,529,928,124].map(s=>glass(s));

function curtain(k,x,width,base,end,depth,pitch,cols,idx) {
  const {box,sign}=k;
  const count=Math.max(1,Math.round((end-base)/pitch)),rise=(end-base)/count;
  box(x,.5*(end+base),depth-.074,width+.107,end-base,.144,'#283e4e');
  for(let i=0;i<count;i++){
    const y=base+(i+.5)*rise;
    sign(x,y,depth,width,rise-.017,panes[(i+idx)%4],{res:192});
    box(x,y-rise*.5,depth+.027,width+.025,.046,.067,'#384953');
    if(!(i%3)){
      box(x,y-.19*rise,depth+.021,width-.041,.035,.051,'#364754');
      if(i%2)box(x-.07,y-.14*rise,depth+.061,.099,.017,.047,'#aca98f');
    }
  }
  for(let j=0;j<=cols;j++)box(x+(j/cols-.5)*width,.5*(base+end),depth+.029,.041,end-base,.071,'#394955');
  box(x,end,depth+.04,width+.083,.065,.084,frame);
}

function shaft(k) {
  const {box,rect,local}=k;
  curtain(k,0,2.009,2.32,23.724,.31,1.48,3,0);
  for(let j=0;j<9;j++)box(-.779+j*.193,23.815,.217,.022,.223,.029,frame);
  box(0,23.911,.212,2.009,.045,.058,frame);
  for(const s of [-1,1]){
    const lean=-Math.atan(.083)*s;
    // A single face per wing keeps the broad white field unbroken.
    const flankTip=s<0?15.301:14.285;
    const len=(flankTip-fold)*Math.hypot(1,.083);
    const halfX=s*(flankTip+fold)*.5,depth=wallAt(halfX);
    local(halfX,0,depth,lean,()=>{
      const width=(neck-fold)*Math.hypot(1,.083),mid=-s*(len-width)*.5;
      box(mid,flange*.5,-.884,width,flange+.003,1.768,wall);
      box(0,(crown+flange)*.5,-.888,len,crown-flange,1.776,wall);
      box(0,crown+.01,-.321,len+.008,.039,.668,'#dddeda');
    });
    // Light wells in the two recesses and the horizontal line above them.
    box(s*(neck+.822),flange/2,.269,1.85,flange,.56,cobalt);
    curtain(k,s*(neck+.455),1.038,3.6,flange-.04,.597,1.45,2,s<0?2:0);
    const width=flankTip-neck;
    box(s*(flankTip+neck)*.5,flange+.221,.14,width+.009,.434,2.66,'#dedfdd');
    for(let j=1;j<=3;j++)box(s*(neck+.277+j*.634),flange-.029,-.146,.102,.091,2.744,'#c6cbc6');
    for(let j=1;j<=3;j++){
      const y=3.81*j;
      box(s*12.644,y+.404,.579,.794,.139,.648,fascia);
      box(s*12.648,y+1.69,.584,.744,2.319,.15,'#285384');
      box(s*12.646,y+1.6,.673,.708,1.937,.102,'#214763');
      for(let n=0;n<9;n++)box(s*12.646,y+.843+n*.188,.817,.739,.075,.339,'#3977a5',0,-.131);
    }
    box(s*12.626,14.56,.491,.795,3.905,1.023,'#305d92');
    box(s*12.643,15.49,.972,.766,.079,.357,'#e9ecee');
    // The eaves turn the corner into the garden elevation.
    if(s<0){
      box(-14.205,flange+.493,.236,2.19,1.004,2.448,wall);
      box(-14.283,18.008,.259,2.027,1.214,2.464,wall);
      box(-14.168,21.395,.135,2.118,4.831,2.15,wall);
      box(-14.767,21.358,.148,.105,5.023,2.12,wall);
      // Only the return is authored here; the long garden wall is separate.
      box(-14.232,19.558,.173,1.491,2.277,2.757,cobalt);
      box(-15.022,19.531,.167,.073,1.851,2.324,'#284c6d');
      for(let j=-1;j<=1;j++)box(-15.081,19.548,.20+j*.758,.087,1.727,.659,'#477997');
      box(-15.125,20.011,.177,.044,.047,2.286,aluminum);
    }
    // The shadow recess runs the full height of the vertical centre slot.
    box(s*(fold+.001),11.965,.317,.04,23.93,.719,'#d0d2ce');
  }
  rect(0,.712,25.89,1.721,flange);
  rect(0,.632,29.58,2.029,crown-flange,flange);
  castLetters(k);
}

function ventArt(c,w,h){
  c.fillStyle='#d4d4cc';c.fillRect(0,0,w,h);
  const x=w*.358,y=h*.5,r=h*.425;
  c.fillStyle='#454d51';c.beginPath();c.arc(x,y,r,0,P*2);c.fill();
  for(let j=0;j<5;j++){
    c.fillStyle='#7d8587';c.beginPath();const a=j*P*.4;
    c.ellipse(x+Math.cos(a)*r*.48,y+Math.sin(a)*r*.48,r*.45,r*.231,a+.417,0,P*2);c.fill();
  }
  c.strokeStyle='#bcc1bf';c.lineWidth=h*.013;
  for(let j=1;j<=8;j++){c.beginPath();c.arc(x,y,r*j/8,0,P*2);c.stroke()}
  c.fillStyle='#d3d4cc';c.beginPath();c.arc(x,y,r*.167,0,2*P);c.fill();
  c.fillStyle='#376184';c.fillRect(w*.714,h*.1,w*.21,h*.081);
  for(let j=0;j<9;j++){c.fillStyle='#a2a7a5';c.fillRect(w*.763,h*(.511+j*.044),w*.178,h*.017)}
}
function cooling(k,x,y,z){
  const {box,sign,beam}=k;
  box(x,y,z,1.064,.728,.486,'#d6d4c9');
  sign(x,y,z+.248,1.029,.689,ventArt,{res:162});
  for(const s of [-1,1])box(x+s*.354,y-.404,z,.093,.09,.618,frame);
  beam(x+.538,y-.197,z,x+.673,y-.245,z,.026,sill,5);
  beam(x+.673,y-.245,z,x+.727,y-.562,z-.519,.026,sill,5);
}


// Mirrored rows of clerestories behind a shallow stone parapet.
function clerestory(k,s,inside,outside,near,far,high,low){
  const {box}=k;
  const cx=s*(inside+outside)*.5,cz=(near+far)*.5;
  const w=outside-inside,d=near-far,dh=high-low,len=Math.hypot(w,dh),rot=-s*Math.atan2(dh,w);
  box(cx,low-.066,cz,w,.132,d,'#a8afaf');
  box(cx,(high+low)/2,cz,len,.112,d+.01,'#9d9f9b',0,0,rot);
  box(s*inside,high-.033,cz,.136,.136,d+.125,'#b3b3ad');
  box(s*inside,(low+high)*.5,cz,.127,dh,d-.03,'#375256');
  for(let i=0;i<5;i++){
    const z=far+(i+.5)*d/5;
    box(s*(inside-.068),(low+high)*.5,z,.025,dh-.153,d/5-.054,i%3===0?'#739490':'#6c8381');
    box(s*(inside-.103),(low+high)*.5,z-d/10,.042,dh,.036,'#49605f');
    box(cx,(low+high)*.5+.059,z-d/10,len,.025,.036,'#797e7b',0,0,rot);
  }
  box(s*(inside-.09),low+.008,cz,.123,.108,d,'#787e7a');
  for(let i=0;i<12;i++){
    const u=(i+.5)/12,bh=dh*(1-u);
    box(s*(inside+u*w),low+bh*.5,near,w/12+.004,bh,.097,'#a0a199');
  }
  box(cx,(high+low)*.5,near+.048,len,.133,.13,'#c6c6bd',0,0,rot);
  box(s*inside,(low+high)*.5,near+.043,.1,dh,.111,'#bfc0bb');
  for(let i=0;i<3;i++){
    const u=(i+.5)/3,bh=dh*(1-u)-.189;
    if(bh>.156)box(s*(inside+u*w),low+bh*.5+.047,near+.066,w/3-.125,bh,.082,'#667c7e');
  }
}
// Beneath the vertical motto the two splayed faces of the auditorium lift
// clear of the paving. The porcelain tile courses stay level through the
// sloping top and underside. The returns leave a shaded walk at either end.
function wingApron(k,inner,outer,depth,hi) {
  const {box,beam,rect,sign}=k,stop=9.076,back=depth-.354;
  const slope=.158,soffit=.231;
  const edge=t=>hi+(t-inner)*slope;
  const low=t=>.441+(t-inner)*soffit;
  const light='#e2dfd7',joint='#9b9d96',lip='#c8c5bb';
  const geometry=new T.BufferGeometry();
  const verts=[],norms=[],uv=[],idx=[],rgb=[];
  function panel(a,b,c,d,u1,u2,color,normal){
    const index=verts.length/3,n=new T.Vector3(...normal).normalize();
    const hue=new T.Color(color);
    for(const [v,u] of [[a,u1],[b,u2],[c,u2],[d,u1]]) {
      verts.push(...v);norms.push(n.x,n.y,n.z);uv.push(u/(outer-inner),v[1]/7.34);
      rgb.push(hue.r,hue.g,hue.b);
    }
    const q=new T.Vector3(...b).sub(new T.Vector3(...a)),
      r=new T.Vector3(...d).sub(new T.Vector3(...a));
    if(q.cross(r).dot(n)>0)idx.push(index,index+1,index+2,index,index+2,index+3);
    else idx.push(index+1,index,index+2,index+2,index,index+3);
  }
  for(const s of [-1,1]) {
    const span=outer-inner,a=inner*s,b=outer*s,c=(a+b)*.5,
      x=s*(inner+stop)*.5,di=stop-inner,
      upper=edge(outer),under=low(outer);
    // The rear stone piers end before the outer corners. Avoid forcing
    // the camera out into the court under the projecting sill.
    box(x,hi*.5,back*.5,di,hi,back,'#b7b7ae');
    rect(x,depth*.5,di,depth,hi);
    box(s*(stop+outer)*.5,(hi+under)*.5,back*.5,outer-stop,hi-under,back,'#bcbcb2');
    rect(s*(stop+outer)*.5,back*.5,outer-stop,back,hi-under,under);
    sign(s*(stop+.006),under*.5,back*.5,back,under,returnStone,{res:464,ry:s*H});
    box(s*(stop+.014),.107,back*.5,.067,.214,back,'#858781');
    box(s*(stop+.028),.241,back*.5,.084,.055,back,'#cecdc4');
    panel([a,low(inner),depth],[b,under,depth],[b,upper,depth],[a,hi,depth],
      0,span,'#ffffff',[0,0,1]);
    panel([a,hi,back],[b,upper,back],[b,under,back],[a,low(inner),back],
      0,span,'#b6b4ad',[0,0,-1]);
    panel([b,under,depth],[b,under,0],[b,upper,0],[b,upper,depth],
      0,depth,'#edece8',[s,0,0]);
    // A tapered limestone field backs the stair, with a slightly deeper
    // joint under each inclined coping.
    panel([a,0,depth-.09],[stop*s,0,depth-.09],[stop*s,low(stop),depth-.09],
      [a,low(inner),depth-.09],0,di,'#d9cebb',[0,0,1]);
    panel([stop*s,0,depth-.09],[stop*s,0,back],[stop*s,low(stop),back],
      [stop*s,low(stop),depth-.09],0,depth-back-.09,'#dcd5c7',[s,0,0]);
    box(x,.142,depth-.142,di,.284,.135,'#99968b');
    const sideWidth=depth-6.136;
    sign(s*(inner-.011),(hi+eastPlatform)*.5,(depth+6.136)*.5,sideWidth,hi-eastPlatform,
      flank,{res:286,ry:-s*H});
    box(s*(inner+.055),(hi+eastPlatform)*.5,depth-.38,.112,hi-eastPlatform,.736,'#d4d1c7');
    const wedge=(f,t,z,w,h,color)=>{
      const alpha=Math.atan(t)*s;
      box(c,f+(t*span)*.5,z,span*Math.hypot(1,t),h,w,color,0,0,alpha);
    };
    for(const [d,w,r,col] of [[-.141,.416,.04,lip],[-.081,.447,.045,light],[0,.484,.084,light],[.053,.515,.031,'#eeede8']]) {
      wedge(hi+d,slope,depth-.113,w,r,col);
      box(b,upper+d,depth*.5-.042,w-.212,r,depth+.178,col);
    }
    // Narrow tops and soffits close the two inclined faces. The return is
    // visible walking under the overhang to the side of the field.
    wedge(hi,slope,(depth+back)*.5,depth-back,.078,'#b6b5aa');
    box(b,hi+(upper-hi)*.5,depth*.5,.142,upper-hi,depth-.275,'#a5a59b');
    for(const [d,w,h,col] of [[-.016,.417,.106,lip],[.063,.43,.053,light],[.118,.41,.025,joint]]) {
      wedge(low(inner)+d,soffit,depth-.137,w,h,col);
      box(b,under+d,depth*.5-.041,w-.206,h,depth+.152,col);
    }
    const railZ=depth-.068;
    for(let j=0;j<=8;j++) {
      const u=inner+.12+(span-.24)*j/8;
      beam(s*u,edge(u)+.054,railZ,s*u,edge(u)+.279,railZ,.018,aluminum);
    }
    beam(a,hi+.279,railZ,b,upper+.279,railZ,.023,sill,8);
    beam(b,upper+.279,railZ,b,upper+.279,.376,.021,sill,8);
    for(let j=0;j<5;j++) {
      const z=.376+(depth-.446)*j/4;
      beam(b,upper+.056,z,b,upper+.279,z,.017,aluminum,6);
    }
    // Conceal the wedge behind the front panel and continue the roof
    // under the saw-toothed glazing.
    box(c,hi-.025,depth*.5,span,.084,depth-.174,'#8f908b');
    const width=outer-stop,drop=under-low(stop);
    box(s*(stop+outer)*.5,under-.5*drop+.036,back*.5,Math.hypot(width,drop),.125,back+.111,
      '#b6b2a7',0,0,s*Math.atan(soffit));
    for(let j=0;j<5;j++){
      const u=stop+(j+.5)*width/5;
      rect(s*u,depth*.5,width/5,depth,hi-low(u),low(u)-.085);
    }
    for(let j=0;j<3;j++) {
      const z=2.12+j*1.86;
      box(s*(stop+outer)*.5,under-.5*drop-.092,z,Math.hypot(width,drop),.167,.116,'#a6a69e',0,0,s*Math.atan(soffit));
      k.cyl(s*(stop+.95),low(stop+.95)-.196,z,.124,.134,.057,'#f1ead4',16,0,0,s*Math.atan(soffit));
    }
  }
  for(const [key,a,n] of [['position',verts,3],['normal',norms,3],['uv',uv,2],['color',rgb,3]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(a,n));
  geometry.setIndex(idx);
  const tile=textureFor(canvas(1024,672,veneer(76235,19,8)));
  const skin=new T.Mesh(geometry,new T.MeshLambertMaterial({map:tile,vertexColors:true}));
  skin.receiveShadow=skin.castShadow=true;
  skin.name='求真楼 · 斜挑石墙';k.add(skin);
}

function stairFlights(k){
  const {box,ground,patch,rect,beam,cyl}=k;
  const {rise,tread,wall,front,half,count,rear}=eastStair;
  const pale='#d9d7cc',face='#b1afa6',iron='#323c3b',cap='#535855';
  const z=(wall+front)*.5,w=front-wall,railZ=front-.092;
  const h=eastPlatform,run=eastFoot-half;
  // Large flagstones across the common landing continue right to the
  // recessed glass leaves. The two cut stone flights meet its side edges.
  box(0,h*.5,(rear+front)*.5,2*half,h,front-rear,'#b2afa7');
  ground('stone',0,(rear+front)*.5,2*half,front-rear,h+.002);
  box(0,h-.041,front,half*2+.009,.074,.043,pale);
  for(let i=-3;i<=3;i++)box(i*half/3,h+.003,(rear+front)*.5,.008,.004,front-rear,'#999890');
  for(let i=0;i<3;i++)box(0,h+.004,front-.793*i-.382,2*half,.004,.009,'#908f87');
  for(let i=0;i<11;i++) {
    const x=(i-5)*2*half/11;
    for(let j=0;j<3;j++)box(x,(j+.5)*(h-.093)/3,front+.012,2*half/11-.011,(h-.093)/3-.012,.039,
      (i+2*j)%4===0?'#a4a19b':'#b7b3aa');
  }
  for(const s of [-1,1]){
    for(let n=0;n<count-1;n++){
      const outer=eastFoot-n*tread,top=(n+1)*rise;
      const x=s*(outer-tread*.5);
      box(x,top*.5,z,tread+.0002,top,w,n%2===1?'#afafa6':face);
      ground('stone',x,z,tread-.002,w-.003,top+.001);
      box(s*outer,top-.021,z,.043,.041,w+.01,pale);
      box(s*(outer+.011),top-.052,z,.016,.017,w,'#797973');
      box(x,top-.024,front,tread,.05,.023,pale);
      for(let l=0;l<3;l++)patch(s*(outer-.056-.029*l),z,.011,w-.232,'#8b8b86',top+.004);
      for(let j=1;j<=3;j++){
        const depth=wall+w*j/4;
        box(s*(outer+.003),top-.082,depth,.011,.092,.008,'#797a75');
        box(x,top+.003,depth,tread,.004,.009,'#8e8d87');
      }
    }
    box(s*half,h-.021,z,.043,.041,w+.012,pale);
    for(let l=0;l<3;l++)patch(s*(half-.056-.029*l),z,.011,w-.234,'#8f8d87',h+.006);
    // Railings run *across* both flights viewed from the field. Closely
    // spaced pickets and the shoulder rail distinguish them from stair bars.
    const high=h+.971,low=rise+.971;
    const upright=(u,y,big=false)=>{
      const gauge=big?.047:.023,bot=big?y-.175:y+.069;
      box(s*u,(bot+y+.862)/2,railZ,gauge,y+.862-bot,gauge,iron);
      if(big) {
        box(s*u,y+.893,railZ,.063,.187,.063,iron);
        box(s*u,y-.066,railZ,.112,.236,.121,cap);
        box(s*u,y+.059,railZ,.126,.026,.128,'#6f7470');
      }
    };
    for(let j=0;j<44;j++){
      const t=j/44;
      upright(half+run*t,h-(h-rise)*t,j%11===0);
    }
    upright(eastFoot,rise,true);
    for(let j=0;j<24;j++)upright(half*j/24,h,j%12===0);
    for(const [d,r,col] of [[-.868,.023,iron],[-.132,.022,iron],[0,.039,cap]]){
      beam(s*half,high+d,railZ,s*(eastFoot+.119),low+d-.037,railZ,r,col,9);
      beam(0,high+d,railZ,s*half,high+d,railZ,r,col,9);
    }
    beam(s*(eastFoot+.119),low-.037,railZ,s*(eastFoot+.119),low-.169,railZ,.033,iron,9);
    // Matching unobtrusive grip on the stone face, fixed on short brackets.
    beam(s*half,high-.118,wall+.094,s*eastFoot,low-.118,wall+.094,.028,cap,9);
    beam(s*half,high-.118,wall+.094,s*1.497,high-.118,wall+.094,.028,cap,9);
    for(let j=0;j<=6;j++){
      const x=s*(half+run*j/6),y=high-.119-(high-low)*j/6;
      beam(x,y,wall+.094,x,y-.069,wall+.011,.018,iron,6);
      cyl(x,y-.066,wall+.015,.051,.051,.018,cap,8,0,H);
    }
    // Model the rolling silhouette of the fence separately from the treads.
    // The movement solver tests height relative to the local walking surface.
    for(let j=0;j<6;j++){
      const u=half+(j+.5)*run/6;
      rect(s*u,railZ,run/6+.03,.115,h+1.058-(h-rise)*j/6);
    }
  }
  rect(0,railZ,2*half,.117,h+1.033);
  // The grade markers and tile seams align with every physical rise.
  for(const s of [-1,1]) {
    box(s*(eastFoot+.32),.027,z,.589,.047,w-.12,'#aba9a0');
    for(let j=0;j<4;j++)patch(s*(eastFoot+.189+j*.09),z,.021,w-.221,'#858681',.055);
    for(let j=0;j<14;j++)box(s*(eastFoot+.215),.054,wall+.233+j*.153,.368,.009,.013,'#cccbc2');
  }
}

// Two fixed practice boards stand in front of the outside ends of the
// railing. The rim is the origin, +Z is the side facing the shooter.
function practiceFrame(k,glass) {
  const {box,cyl,beam,rect}=k;
  const pole='#16815c',brace='#13744e',light='#45a67b',rim='#b3482d',chrome='#a9b4ae';
  const axis=-1.752,H=3.05;
  box(0,.081,axis,.427,.155,.454,'#918c7e');
  box(0,.175,axis,.341,.043,.355,brace);
  box(0,1.882,axis,.183,3.402,.197,pole);
  box(-.091,1.88,axis,.018,3.421,.216,light);
  for(const y of [1.927,2.169])box(0,y,axis,.194,.144,.21,'#eaf2e4');
  for(const s of [-1,1])for(const v of [-1,1]) {
    cyl(s*.134,.208,axis+v*.131,.022,.022,.028,chrome,6);
  }
  rect(0,axis,.332,.341,3.6);
  rect(0,-.537,1.801,.353,1.081,2.932);
  box(0,3.477,(axis-.476)/2,.181,.141,-.327-axis,pole);
  box(0,3.589,axis,.202,.026,.224,chrome);
  beam(0,2.649,axis,0,3.419,-1.049,.043,brace,10);
  for(const side of [-1,1]) {
    box(side*.883,3.459,-.412,.046,1.082,.052,light);
    box(side*.281,3.31,-.377,.038,.435,.018,'#f2efc7');
    box(side*.688,3.411,-.483,.048,.759,.063,brace);
    beam(side*.031,3.44,-1.252,side*.686,3.775,-.514,.026,pole,9);
    beam(side*.026,3.44,-1.301,side*.689,3.084,-.512,.026,brace,9);
    beam(0,3.466,-.868,side*.609,3.478,-.511,.018,brace,8);
    for(const y of [3.119,3.731])cyl(side*.691,y,-.366,.027,.027,.031,chrome,8,0,Math.PI/2);
  }
  box(0,3.985,-.412,1.792,.044,.057,'#eeeede');
  box(0,2.955,-.406,1.809,.083,.119,brace);
  box(0,3.521,-.377,.602,.041,.018,'#f2efc7');
  box(0,3.091,-.377,.606,.045,.018,'#f2efc7');
  box(0,3.023,-.364,.181,.167,.049,rim);
  box(0,H,-.314,.164,.046,.164,rim);
  const board=new T.Mesh(new T.PlaneGeometry(1.737,.987),glass);
  board.position.set(0,3.478,-.408);board.name='科学馆 · 练习篮板';k.add(board);
  const seg=Math.PI/18;
  for(let i=0;i<36;i++){
    const a=i*seg,b=(i+1)*seg;
    beam(.231*Math.cos(a),H,.231*Math.sin(a),.231*Math.cos(b),H,.231*Math.sin(b),.013,rim);
  }
  for(let j=0;j<4;j++)for(let i=0;i<12;i++) {
    const a=(i+j%2*.5)*Math.PI/6,r=[.23,.195,.166,.143,.136];
    for(const step of [-1,1]){
      const b=a+step*Math.PI/12;
      beam(r[j]*Math.cos(a),H-j*.098,r[j]*Math.sin(a),r[j+1]*Math.cos(b),H-(j+1)*.098,
        r[j+1]*Math.sin(b),.0044,'#eeede4',4);
    }
  }
}

function planting(k){
  const {box,rect,shrub}=k;
  // Low flowering bushes only across the foot of the landing. Both outer
  // approaches stay open around the two shorter cedar branches.
  const z=eastStair.front+.445;
  box(0,.111,z,5.739,.215,.738,'#938f83');
  box(0,.199,z,5.811,.083,.807,'#d6d3c4');
  box(0,.236,z,5.582,.044,.591,'#645441');
  rect(0,z,5.731,.704,.903);
  for(const s of [-1,1]){
    shrub(s*1.435,z,2.774,.589,.715,.252,1);
    box(s*4.116,.061,z-.067,2.321,.113,.608,'#a6a698');
    box(s*4.116,.111,z-.067,2.211,.045,.51,'#6b5341');
    shrub(s*4.116,z-.067,2.312,.493,.46,.106,2);
    rect(s*4.079,z-.057,2.274,.462,.547);
    box(s*10.836,.032,8.137,2.22,.075,.735,'#73604e');
    shrub(s*10.836,8.137,2.19,.722,.632,.059,2);
    rect(s*10.836,8.137,2.106,.669,.58);
  }
}

// A shallow view into the science hall behind the tinted glass. The lamps,
// glider and blue exhibition wall line up with the separately loaded room.
function vestibule(k,w,back) {
  const {box,sign,cyl,patch}=k;
  const left=w*.5-.039,start=1.83,depth=back-start,center=(start+back)*.5;
  box(0,1.397,start,w,2.834,.051,'#bfbaaa');
  box(0,3.299,back*.5,w+.017,1.206,back,'#b4b4a9');
  box(0,-.044,center,w,.09,depth,'#a4a298');
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    patch((j-1.5)*w/4,start+(i+.5)*depth/7,w/4-.012,depth/7-.013,
      (i+j)%2?'#dad9ce':'#d1d3ce',.008);
  }
  for(const s of [-1,1]){
    box(s*left,1.356,center,.092,2.724,depth,'#e1ddd3');
    for(const y of [.139,1.019])box(s*(left-.064),y,center,.046,y<.5?.181:.029,depth,'#445865');
    box(s*(left-.042),1.345,back-.036,.176,2.707,.149,'#d6d2ca');
    for(let i=0;i<4;i++)box(s*(1.042+.073*i),1.342,start+.067,.044,2.615,.066,'#bd9268');
    for(let i=0;i<3;i++) {
      const z=start+.77+i*1.393;
      box(s*.665,2.633,z,.168,.082,.882,'#5e635f');
      box(s*.665,2.588,z,.135,.013,.838,'#fff9dc');
    }
  }
  box(0,1.369,start+.041,2.024,1.394,.051,'#233e52');
  sign(-.472,1.197,start+.071,.787,.328,'科学馆',{font:'KaiTi',bg:'#233e52',fg:'#f7efd9',res:192});
  box(-.366,.998,start+.077,1.045,.017,.015,'#cead74');
  const z=start+.932;
  cyl(0,1.846,z,.059,.087,.741,'#eeeadc',9,0,H);
  box(0,1.893,z,1.293,.03,.201,'#eee4d6');
  for(const s of [-1,1])box(s*.528,1.895,z,.218,.035,.204,'#c95d49');
  box(0,1.997,z-.316,.046,.213,.159,'#c95d49');
  const pane=new T.Mesh(new T.PlaneGeometry(2.327,2.653),new T.MeshPhongMaterial({
    map:textureFor(canvas(384,448,glass(1751,true))),transparent:true,
    depthWrite:false,opacity:.64,specular:'#97a7a0',shininess:61
  }));
  pane.position.set(0,1.36,back+.081);pane.name='求真楼 · 东门玻璃';k.add(pane);
}

function entranceDoor(k){
  const {box,sign,beam,cyl,patch,rect}=k;
  const w=2*eastStair.doorHalf,back=6.136;
  vestibule(k,w,back);
  sign(0,3.297,back+.003,w,1.195,veneer(415,4,2),{res:276});
  box(0,3.903,back-.071,w+.037,.052,.257,'#d9d5c9');
  box(0,3.865,back+.06,w,.023,.037,'#8f908b');
  for(const s of [-1,1]){
    box(s*1.327,3.851,back+.376,.057,.197,.774,'#c4c1b6');
    beam(s*1.321,4.042,back+.018,s*1.321,4.042,back+.714,.019,frame,8);
    beam(s*1.321,3.923,back+.018,s*1.321,4.042,back+.018,.021,frame,8);
  }
  beam(-1.321,4.042,back+.018,1.321,4.042,back+.018,.018,frame,8);
  for(const x of [.74,1.189])beam(x,2.911,back+.099,x,3.331,back+.099,.022,frame,7);
  beam(.74,3.331,back+.099,1.189,3.331,back+.099,.021,frame,7);
  for(let j=-1;j<=1;j++){
    box(j*.944,1.172,back+.106,.053,2.301,.1,'#434d49');
    box(j*.944-.017,1.156,back+.153,.019,2.305,.024,'#849086');
  }
  for(const s of [-1,1]){
    const x=s*1.167;
    box(x,1.368,back+.089,.076,2.712,.124,'#5a625b');
    box(x-.012,1.383,back+.16,.016,2.693,.017,'#a9aba0');
    for(const y of [.869,1.544])beam(s*.113,y,back+.163,s*.113,y,back+.246,.018,sill,8);
    beam(s*.113,.797,back+.254,s*.113,1.633,back+.254,.022,'#dbdcd5',11);
    box(s*.459,.124,back+.124,.883,.078,.083,'#74817a');
    for(const y of [1.731,.552])box(s*.895,y,back+.174,.116,.039,.048,aluminum);
  }
  box(0,2.341,back+.117,2.405,.063,.093,frame);
  box(0,2.682,back+.123,2.413,.071,.114,frame);
  box(0,.038,back+.128,2.411,.06,.188,frame);
  // Debris mat directly below the flush stainless threshold.
  box(0,.018,back+.487,2.251,.033,.553,'#60645e');
  for(let j=0;j<15;j++)patch(0,back+.233+j*.036,2.194,.015,j%2?'#a09f92':'#767b72',.039);
  // Painted steel trim and a thin, downward draining rain cover.
  box(0,2.831,back+.724,2.75,.126,1.532,'#b6b5ab',0,.052);
  box(0,2.711,back+1.44,2.844,.152,.137,'#c3c4bd');
  box(0,2.744,back+1.521,2.883,.037,.051,'#e1e1d7');
  box(0,2.599,back+1.46,2.842,.079,.121,'#90938b');
  for(let j=-1;j<=1;j++){
    box(j*.968,2.726,back+.753,.087,.116,1.351,'#8f9790',0,.047);
    if(j)cyl(j*.595,2.742,back+.676,.091,.098,.058,'#faf2ce',14);
  }
  rect(0,back+.778,2.868,1.523,.258,2.564);
}

function entrance(k) {
  const {box,beam,rect}=k;
  const outer=12.756,inner=eastStair.doorHalf,span=outer-inner,depth=eastStair.wall,hi=3.762+eastPlatform;
  wingApron(k,inner,outer,depth,hi);
  stairFlights(k);
  // Ground-relative volumes keep the portal usable even near a wall.
  rect(0,3.081,2*inner+.019,6.162,hi);
  k.local(0,eastPlatform,0,0,()=>{
    entranceDoor(k);
    for(const s of [-1,1]){
      const x=.5*(outer+inner)*s;
      // Flat border around each set of roof lights, lower than the high edge.
      box(x,3.821,depth*.5,span-.17,.041,depth-.26,'#878d87');
      for(let j=0;j<3;j++){
        const u=1.983+j*3.242;
        clerestory(k,s,u,u+3.188,depth-1.718,1.755,4.686,3.861);
      }
      cooling(k,s*11.568,4.278,2.419);
      box(s*11.871,3.858,4.228,.138,.125,3.428,frame);
      const rail=s*10.946;
      for(let j=0;j<2;j++){
        const x=rail+s*j*.436;
        beam(x,3.887,4.554,x,5.257,4.862,.019,aluminum);
      }
      for(let j=0;j<5;j++){
        const y=3.981+j*.276,z=4.576+j*.061;
        beam(rail,y,z,rail+s*.436,y,z,.022,aluminum);
      }
    }
  });
  const glass=new T.MeshPhongMaterial({color:'#9ad6d2',specular:'#e5f1ef',shininess:64,
    transparent:true,opacity:.211,depthWrite:false,side:T.DoubleSide});
  for(const side of [-1,1])k.local(side*6.38,0,12.65,0,()=>practiceFrame(k,glass));
  planting(k);
}

function roof(k) {
  const {cyl,beam,box}=k;
  // Above the parapet, seen across the field, the ribbed silver cap.
  const u=.189,z=-5.958,y=24.373,r=2.263;
  cyl(u,23.979,z,r*.992,r,.823,'#e5e5e0',40);
  cyl(u,y-.045,z,r*1.035,r*1.034,.118,'#9facae',40);
  const yAt=t=>y+r*Math.sin(t)*.856;
  for(let i=0;i<10;i++){
    const a=i*H/10,b=(i+1)*H/10;
    cyl(u,(yAt(a)+yAt(b))*.5,z,r*Math.cos(b),r*Math.cos(a),yAt(b)-yAt(a),i%2?'#d1d3cd':'#d4d4ce',36);
    for(let j=0;j<16;j++){
      const ang=P*j/8;
      const at=t=>[u+Math.cos(ang)*(r+.012)*Math.cos(t),yAt(t)+.009,z+Math.sin(ang)*(r+.012)*Math.cos(t)];
      beam(...at(a),...at(b),.015,'#a6aba8',4);
    }
  }
  for(const s of [-1,1]){
    box(6.677*s,23.902,-.976,5.361,.68,.713,'#a8aba5');
    k.shrub(s*6.669,-.981,5.294,.563,.639,24.22);
    for(let j=0;j<5;j++)box(s*(2.47+j*2.27),23.924,-.224,.045,.774,.052,sill);
    box(s*7.001,24.319,-.244,9.291,.063,.063,sill);
  }
}


// Drooping cedar tips and a broad-leaved crown enclose the entrance. Use
// a separate random stream so the planting beyond this block stays fixed.
function trees(k){
  const rand=randomStream(193668),tau=P*2;
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  // Train the low branches outwards to keep clear of the stone returns.
  function trained(p) {
    const q=p.clone();
    if(q.z<8.69&&q.y<9.69){
      const t=Math.min(1,(9.69-q.y)/2.1);
      q.z+=(7.713+.977*Math.exp((q.z-8.69)/.977)-q.z)*t*t*(3-2*t);
    }
    return q;
  }
  const text=canvas(512,256,(c)=>{
    c.lineCap='round';c.lineJoin='round';
    for(let tile=0;tile<2;tile++){
      c.save();c.translate(tile*256+128,128);
      for(let n=0;n<(tile?24:32);n++){
        const a=n*2.39996,span=39+rand()*58;
        const x=Math.cos(a)*span,y=Math.sin(a)*span*(tile?.922:.775);
        c.lineWidth=1.91;c.strokeStyle='#a79c78';c.beginPath();c.moveTo(0,7);
        c.quadraticCurveTo(x*.648,y*.374-9,x,y);c.stroke();
        const count=tile?11:38;
        for(let i=0;i<count;i++){
          const t=.186+.794*(i/count),l=tile?(14+rand()*17):(7+rand()*16);
          const px=x*t,py=y*t-16*t*(1-t),dir=a+(i%2?1:-1)*(.22+rand()*.88);
          c.save();c.translate(px,py);c.rotate(dir);
          const lum=Math.floor(148+rand()*64+41*t);
          c.fillStyle='rgb('+lum+','+(lum+2)+','+(lum-18)+')';
          c.beginPath();c.moveTo(0,0);
          const width=l*(tile?.476:.162);
          c.quadraticCurveTo(l*.59,width,l,0);c.quadraticCurveTo(l*.386,-width,0,0);c.fill();
          if(tile){
            c.fillStyle='rgba(47,57,51,.31)';c.beginPath();
            c.moveTo(0,0);c.quadraticCurveTo(l*.59,width,l,0);c.fill();
          }
          c.restore();
        }
      }
      c.restore();
    }
  });
  const pos=[],colors=[],uv=[],idx=[],normal=[],breeze=[];
  function tuft(p,a,r,l,shade,tile){
    const co=Math.cos(a),si=Math.sin(a),s=rand()*.6;
    const right=v(-si*r,r*(rand()-.5)*.43,co*r);
    const up=v(co*l*(.03+s),l*(1.11-s),si*l*(.03+s));
    const start=pos.length/3;
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const px=trained(p.clone().addScaledVector(right,i).addScaledVector(up,j));
      pos.push(px.x,px.y,px.z);
      const f=j>0?1:.58;
      colors.push(shade.r*f,shade.g*f,shade.b*f);
      uv.push(tile*.5+.25+i*.244,.5+j*.488);
      normal.push(co*.87,.479,si*.87);
      breeze.push((j+2)*(.012+rand()*.024));
    }
    idx.push(start,start+1,start+2,start,start+2,start+3);
  }
  function branch(a,b,r,color='#49362b',seg=5){
    const l=trained(a),u=trained(b);
    k.beam(l.x,l.y,l.z,u.x,u.y,u.z,r,color,seg);
  }
  function cedar(x,z,h){
    const C=[new T.Color('#364f27'),new T.Color('#527c39'),new T.Color('#709639'),new T.Color('#8b9b34')];
    const at=t=>v(x+.297*t+.117*Math.sin(t*6.11),t*h,z+.127*Math.sin(t*4.4));
    k.circle(x,z,.205,h*.791);
    for(let i=0;i<9;i++)branch(at(i/9),at((i+1)/9),.181*(1-i/9),'#533f30',8);
    for(let j=0;j<33;j++){
      const t=.22+j*.0233,a=j*2.4+rand()*.43,r=(1-t*.573)*(2.205+rand()*2);
      const stem=at(t),q=Math.cos(a),s=Math.sin(a);
      const reach=o=>stem.clone().add(v(q*r*o,.2+Math.sin(o*P*.83)*.657-o*o*.73,s*r*o));
      const joint=reach(.48),end=reach(.981);
      branch(stem,joint,.093*(1-t*.73));branch(joint,end,.031);
      for(let n=-3;n<=3;n++){
        const ray=a+n*.35,point=reach(1-Math.abs(n)*.153);
        const d=.437+.366*rand(),drop=d*(.244+rand()*.47);
        const tip=point.clone().add(v(Math.cos(ray)*d,-drop,Math.sin(ray)*d));
        if(Math.abs(n)===2)branch(joint,tip,.019);
        for(let i=0;i<5;i++){
          const b=ray+i*2.4,center=point.clone().lerp(tip,i/4).add(v(Math.cos(b)*.153,rand()*.176,Math.sin(b)*.167));
          const hue=C[Math.min(3,Math.floor(t*1.83+rand()*2))];
          tuft(center,b,d*.863,d*(.278+rand()*.139),hue,0);
        }
      }
    }
    for(let j=0;j<9;j++)tuft(at(.978),j*2.399,.24,.453,C[1+j%2],0);
  }
  function canopy(x,z,h){
    const shades=[new T.Color('#396b43'),new T.Color('#5b8547'),new T.Color('#84af5b'),new T.Color('#99bf52')];
    k.circle(x,z,.221,h*.65);
    const base=v(x,0,z),knot=v(x+.212,h*.307,z+.199),mid=v(x-.213,h*.522,z+.19);
    branch(base,knot,.182,'#625040',11);branch(knot,mid,.161,'#604d3a',9);
    for(let j=0;j<11;j++){
      const a=j*tau/11;
      const foot=base.clone().add(v(Math.cos(a)*.363,.026,Math.sin(a)*.267));
      const root=base.clone().lerp(knot,.263).add(v(Math.cos(a)*.132,0,Math.sin(a)*.132));
      branch(foot,root,.064,j%2?'#594334':'#6a523f');
      const lower=base.clone().lerp(knot,.126+(j%4)*.079).add(v(Math.cos(a)*.174,0,Math.sin(a)*.174));
      const upper=base.clone().lerp(knot,.848+(j%3)*.064).add(v(Math.cos(a+.272)*.162,0,Math.sin(a+.272)*.162));
      branch(lower,upper,.023,j%3?'#584333':'#745c46');
    }
    for(let j=0;j<14;j++){
      const a=j*2.39996,r=h*(.34-.014*j)*(.87+rand()*.25),y=h*(.592+.026*j);
      const start=knot.clone().lerp(mid,Math.min(1,j/6));
      const end=v(x+.628+Math.cos(a)*r*.851,y,z+Math.sin(a)*r+.45);
      const joint=start.clone().lerp(end,.48).add(v(.371,-.633,.36));
      branch(start,joint,.073);branch(joint,end,.046);
      for(let n=-1;n<=1;n++){
        const rot=a+.924*n,rise=rand()*.25;
        const limb=end.clone().add(v(Math.cos(rot)*1.021,.539+rise,Math.sin(rot)*1.022));
        if(n)branch(end,limb,.019);
        for(let i=0;i<15;i++){
          const phi=2.39996*i+j*.54,hz=i/14,span=1.312*Math.sin(.52+hz*2.15);
          const p=limb.clone().add(v(Math.cos(phi)*span,(hz-.5)*1.96,Math.sin(phi)*span));
          const hue=shades[Math.min(3,Math.floor(hz*1.2+j*.089+rand()*1.79))];
          tuft(p,phi+rand()*.42,.929+rand()*.361,.793+rand()*.334,hue,1);
        }
      }
    }
  }
  cedar(-10.786,8.911,11.766);
  canopy(11.472,9.043,7.396);
  const geo=new T.BufferGeometry();
  for(const [name,buffer,n] of [['position',pos,3],['color',colors,3],['uv',uv,2],['normal',normal,3],['pulse',breeze,1]])
    geo.setAttribute(name,new T.Float32BufferAttribute(buffer,n));
  geo.setIndex(idx);
  const map=textureFor(text);
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.246});
  const depth=new T.MeshDepthMaterial({map,alphaTest:.314,depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  const time={value:0};
  k.anim(t=>{time.value=t});
  mat.onBeforeCompile=depth.onBeforeCompile=s=>{
    s.uniforms.sciClock=time;
    s.vertexShader='uniform float sciClock; attribute float pulse;\n'+s.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=pulse*sin(sciClock*1.23+position.y*1.031+position.z*.117); transformed.z+=pulse*.44*cos(sciClock*1.557+position.x);');
  };
  const mesh=new T.Mesh(geo,mat);mesh.name='科学馆 · 入口树冠';
  mesh.castShadow=mesh.receiveShadow=true;mesh.customDepthMaterial=depth;
  k.add(mesh);
}

export function scienceEast(k) {
  k.local(eastStair.originX,0,eastStair.originZ,H,()=>{
    shaft(k);
    entrance(k);
    roof(k);
    trees(k);
  });
}
