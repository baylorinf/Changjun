import * as T from 'three';
import {canvas,randomStream,textureFor} from './kit.js';

const pi=Math.PI,half=pi/2,white='#edece3',shade='#d3d7d4',sand='#cecabc',metal='#93a5a9';
const dark='#2e4554',iron='#516973',flint='#69767a';
const stone=['#c9c7be','#d2cfc7','#c0c2ba','#cccac3','#c7c6c1','#c1c2b9'];
const panes=['#2d4453','#2f5162','#3a5869','#243d54','#364e58','#365163'];

// One layered reflection for the curved curtain wall and the lobby glazing.
// The near silhouettes scroll across the panes as the view direction changes.
let atmosphere;
function glazing(k){
  const tint=randomStream(1112),verts=[],norms=[],uv=[],index=[];
  const env=atmosphere??=textureFor(canvas(1536,512,(c,w,h)=>{
    const rng=randomStream(2211),g=c.createLinearGradient(0,0,0,h);
    for(const [p,s] of [[0,'#82b4d5'],[.28,'#bedaeb'],[.46,'#dfddcf'],[.56,'#969688'],[1,'#424a4f']])g.addColorStop(p,s);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<37;i++){
      let x=i*43-23,y=151+65*rng();
      const faces=5+Math.floor(rng()*5);
      c.fillStyle=i%3?'#8496a0':'#b0b1aa'; c.fillRect(x,y,faces*8,h*.54-y);
      c.fillStyle='#506677';
      for(let u=0;u<faces;u++)for(let j=0;j<9;j++)c.fillRect(x+2+u*8,y+4+j*10,4,7);
    }
    c.fillStyle='#aeaa9c';c.fillRect(0,244,w,23);
    for(let i=0;i<42;i++){
      let x=i*37+4,r=19+22*rng(),y=225-r*.95;
      c.fillStyle='#453e33';c.fillRect(x-2,y,4,270-y);
      for(let j=0;j<63;j++){
        const a=2*pi*rng(),d=r*Math.sqrt(rng());
        c.fillStyle=['#304839','#58634c','#425e51','#465648'][j%4];
        c.beginPath();c.arc(x+d*Math.cos(a),y+d*.83*Math.sin(a),2+7*rng(),0,2*pi);c.fill();
      }
    }
  }));
  env.wrapS=T.RepeatWrapping;
  function add(x,y,z,w,h,a=0,strength=.44){
    const m=k.getMatrix().multiply(new T.Matrix4().makeTranslation(x,y,z)).multiply(new T.Matrix4().makeRotationY(a));
    const offset=verts.length/3,n=new T.Vector3(0,0,1).transformDirection(m);
    const bias=.96+.076*tint();
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const p=new T.Vector3(u*w*.5,v*h*.5,0).applyMatrix4(m);
      verts.push(p.x,p.y,p.z); norms.push(n.x,n.y,n.z);uv.push(strength,bias);
    }
    index.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  }
  add.end=()=>{
    const geometry=new T.BufferGeometry();
    for(const [name,a,n] of [['position',verts,3],['normal',norms,3],['uv',uv,2]])
      geometry.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geometry.setIndex(index); geometry.computeBoundingSphere();
    const uniforms={env:{value:env},night:{value:0}};
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms,
      vertexShader:`
        varying vec3 vP,vN;
        varying vec2 vGlass;
        void main(){
          vP=position;vN=normal;vGlass=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 vP,vN;
        varying vec2 vGlass;
        uniform sampler2D env;
        uniform float night;
        void main(){
          vec3 viewDir=normalize(cameraPosition-vP);
          vec3 ray=reflect(-viewDir,normalize(vN));
          vec2 coords=vec2(atan(ray.z,ray.x)/6.283185+vGlass.y*.022,.5+.46*ray.y);
          vec3 c=texture2D(env,coords).rgb*vec3(.57,.73,.82)*vGlass.y;
          float f=pow(clamp(1.-dot(viewDir,vN),0.,1.),2.);
          gl_FragColor=vec4(c*mix(vec3(1.),vec3(.15,.19,.29),night),vGlass.x+.16*f-.13*night);
          #include <colorspace_fragment>
        }`
    });
    const panel=new T.Mesh(geometry,material);
    panel.name='图强与办公楼 · 入射角玻璃';k.add(panel);
    k.anim(()=>{uniforms.night.value=k.night??0});
  };
  return add;
}

function masonry(k,x,y,z,w,h,cols,rows,palette=stone){
  const {box,plane}=k;
  box(x,y,z-.054,w,h,.106,'#9b9e99');
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const id=(i*17+j*3+(i+j)*(i+2))%palette.length;
    plane(x+(i-(cols-1)/2)*w/cols,y+(j-(rows-1)/2)*h/rows,z,w/cols-.013,h/rows-.013,palette[id]);
  }
}
function transom(k,glass,x,y,w,h,c,id,z=0,cols=3){
  const {box}=k;
  box(x,y,z-.05,w,h,.082,panes[id%panes.length]);
  const cell=(w-.065)/cols;
  for(let j=0;j<cols;j++){
    const u=x+cell*(j-(cols-1)/2);
    glass(u,y,z+.013,cell-.036,h-.06,0,.27);
    if((id*11+j*13)%9===0){
      const visible=.13+.06*(id%5);
      box(u-cell*(.5-visible*.5),y-.144,z-.007,cell*visible,h-.38,.013,'#9ca8a5');
    }
  }
  for(let j=0;j<=cols;j++)box(x+cell*(j-cols/2),y,z+.018,j===0||j===cols?.063:.046,h+.056,.075,c);
  for(const v of [-h*.5,h*.5-.48,h*.5])box(x,y+v,z+.034,w,.056,.079,c);
  box(x,y-h*.5-.052,z+.089,w+.123,.093,.331,'#c7cac4');
}

function officeLobby(k,glass,w){
  const {box,sign,cyl,rect,plane,beam}=k;
  const h=3.37,wall='#e1dbca';
  // The space behind the glass is modelled to a depth of four metres.
  box(0,.021,-1.85,w,.064,4.78,'#ada9a1');
  box(0,h*.5,-4,w,h,.135,wall);
  box(0,h-.072,-1.988,w,.137,4.06,'#e6e5db');
  for(const s of [-1,1]){
    box(s*(w*.5-.06),h*.5,-1.97,.13,h,4.14,shade);
    for(let i=0;i<3;i++)box(s*(w*.28),h-.161,-.77-i*1.23,1.014,.036,.415,'#fff7d5');
  }
  {
    box(0,1.951,-3.849,6.371,2.553,.152,'#c8ad81');
    box(0,1.951,-3.749,6.235,2.43,.091,'#f4eed7');
    sign(0,2.242,-3.688,3.631,.682,'朴 实 沉 毅',{bg:null,fg:'#803826',font:'STXingkai',res:432});
    sign(0,1.653,-3.686,2.131,.168,'长 沙 市 长 郡 中 学',{bg:null,fg:'#855343',res:328});
    for(const s of [-1,1]){
      const x=1.532*s;
      box(x,.499,-2.928,2.889,1.027,.707,'#996c4e');
      box(x,1.049,-2.881,2.969,.087,.776,'#ddcfb1');
      for(let j=-8;j<=8;j++)box(x+.167*j,.503,-2.56,.043,.931,.041,'#b9855b');
      box(x,.6,-2.517,1.261,.284,.044,'#384d62');
      sign(x,.594,-2.482,1.083,.211,s===1?'咨询服务':'来访登记',{bg:null,fg:'#faf1d7',res:218});
      box(x-.17,1.386,-2.863,.653,.406,.068,dark);
      box(x-.17,1.154,-2.863,.083,.236,.078,flint);
      cyl(x+.719,1.178,-2.683,.066,.062,.171,'#6e3427',8);
      for(let i=0;i<3;i++)cyl(x+.691+.031*i,1.29,-2.682,.009,.01,.13,'#3e3431',5);
      box(x-.781,1.131,-2.691,.333,.042,.239,'#dfdacc');
    }
  }
  const doorW=4.14;
  box(0,h+.078,.003,w,.225,.427,iron);
  for(const s of [-1,1]){
    box(s*w/2,h*.5,.025,.266,h,.446,metal);
    const u=.25*s*(w+doorW),ww=(w-doorW)*.5;
    box(u,.176,.104,ww,.35,.38,flint);
    for(let j=0;j<2;j++){
      const v=u+(j-.5)*ww*.5;
      glass(v,(h+.3)*.5,.082,ww/2-.03,h-.28,0,.38);
    }
    box(u,h*.5,.09,.068,h,.096,iron);
    for(let j=0;j<2;j++){
      const v=s*(j+.5)*doorW*.25;
      glass(v,1.283,.087,doorW*.25-.024,2.413,0,.39);
      box(v,.127,.104,doorW*.25,.216,.079,metal);
      box(v,1.294,.105,.962,.067,.056,shade);
      box(v,1.231,.12,.955,.024,.028,'#2c778c');
      box(v+s*doorW*.124,1.275,.091,.061,2.551,.123,iron);
      const a=v-s*(j?.355:-.355);
      box(a,1.107,.232,.043,.723,.058,'#c4d5d8');
      for(let l of [.831,1.382])box(a,l,.163,.052,.048,.134,metal);
    }
    glass(s*w*.25,(h+2.575)*.5,.081,w*.498,h-2.56,0,.51);
    box(s*doorW*.5,h*.5,.105,.113,h,.178,iron);
  }
  box(0,h*.5,.097,.103,h,.117,iron);
  box(0,2.536,.097,w,.133,.146,iron);
  box(0,h-.026,.096,w,.118,.113,iron);
  rect(0,.057,w,.216,h);
  box(0,.035,.582,doorW+.61,.049,.83,'#923734');
  for(let j=-3;j<=3;j++)plane(j*.28,.068,.572,.009,.778,'#ad6356',0,-half);
  for(const s of [-1,1])for(let i=0;i<14;i++)box(s*(w*.5-.28)+i*.029,1.406,.268,.012,2.81,.05,'#91a2a4');
  const reach=2.92;
  const top=h+.355;
  box(0,top-.2,reach*.45,w+1.16,.24,reach*1.11,white);
  box(0,top+.026,reach*.46,w+1.24,.359,reach*1.11,'#415764');
  box(0,top+.227,reach*.46,w+1.3,.078,reach*1.123,'#829394');
  for(let i=-4;i<=4;i++){
    box(i*(w+.69)/9,top-.354,reach*.47,.055,.099,reach,metal);
    if(!(i%2))cyl(i*(w+.69)/9,top-.418,reach*.68,.115,.116,.065,'#fff1bc',10);
  }
  for(const s of [-1,1]){
    const u=s*(w*.5+.193);
    cyl(u,(top-.317)*.5,reach-.49,.175,.175,top-.311,metal,16);
    cyl(u,.153,reach-.49,.205,.207,.306,iron,16);
    rect(u,reach-.49,.38,.38,top);
    beam(u,h-.93,reach-.49,u,h-.046,.817,.05,metal);
    beam(u,h-.93,reach-.49,u-s*.93,h-.038,reach-.49,.058,iron);
  }
  sign(0,top+.041,reach*1.016+.019,3.14,.375,'办公楼',
    {fg:'#f2ede1',bg:null,font:'STXingkai',tracking:.4,res:512,pad:.04});
  rect(0,reach*.475,w+1.14,reach*1.072,.481,h-.025);
}

// South elevation, seen from the courts in the August 2026 aerial survey.
// The classroom stair is solid blue, with a narrow run of recessed round
// windows immediately against the silver return of the office facade.
function blueStair(k){
  const {cyl,box,local}=k;
  local(-79,0,-131.955,0,()=>{
    const skin=new T.Shape(),x=3.147;
    skin.moveTo(-4.01,3.559);skin.lineTo(4.029,3.559);
    skin.lineTo(4.029,23.536);skin.lineTo(-4.01,23.536);skin.closePath();
    for(let f=1;f<6;f++){
      const y=f*3.8+2.237;
      const aperture=new T.Path();
      aperture.absarc(x,y,.668,0,pi*2,true);
      skin.holes.push(aperture);
      cyl(x,y,.046,.69,.69,.074,'#273e58',28,0,half);
      cyl(x,y,.088,.597,.597,.039,'#1c293a',28,0,half);
      cyl(x,y,.11,.539,.539,.022,'#203850',28,0,half);
      box(x,y,.13,.043,1.091,.027,'#647583');
      box(x,y+.144,.133,1.063,.046,.026,'#546b79');
      box(x-.204,y+.326,.135,.243,.018,.016,'#48637a');
    }
    const solid=new T.ExtrudeGeometry(skin,{bevelEnabled:false,depth:.314,curveSegments:16});
    const wall=new T.Mesh(solid,new T.MeshLambertMaterial({color:'#486fa8'}));
    wall.name='弘毅楼 · 圆窗山墙';wall.castShadow=true;wall.receiveShadow=true;
    k.add(wall);
    box(0,23.514,.154,8.105,.091,.526,'#424f5f');
    box(0,23.591,.114,8.103,.089,.582,'#78878f');
    box(0,3.65,.168,8.079,.151,.427,'#3c5c92');
    box(3.992,13.462,.382,.271,19.982,.245,'#858c90');
    box(3.874,13.517,.525,.044,20.014,.082,'#c3c9c6');
    box(4.17,13.517,.493,.074,20.014,.123,'#405261');
    box(-3.967,13.451,.317,.117,19.977,.168,'#476799');
  });
}

function courtOffices(k,glass){
  const {box}=k;
  // Narrow grouped lights on the top floor. On lower floors the centre
  // pane is wider than the others and the piers read as grey vertical bands.
  const pier='#85929d',shell='#e2e2dd',face='#adb5b8';
  box(0,13.17,-.112,21.962,19.275,.243,face);
  for(const s of [-1,1]){
    box(s*10.629,13.175,.065,.736,19.294,.299,shell);
    box(s*10.293,13.156,.244,.062,19.267,.106,shade);
    box(s*10.968,13.171,.161,.059,19.283,.314,white);
    // Silver infill between pairs of office windows.
    for(let n=0;n<3;n++){
      const u=(2.13+2.762*n)*s;
      box(u,11.262,.082,1.111,15.029,.157,n===0?'#848f9f':pier);
      for(const t of [-1,1])box(u+t*.534,11.263,.177,.043,15.052,.04,'#b1bbc1');
      for(let f=1;f<5;f++){
        const y=f*3.8;
        box(u,y+3.502,.169,1.104,.047,.019,'#58677a');
        if((n+(s+1)*.5+f)%2){
          box(u,y+1.199,.213,1.138,1.654,.109,'#c1c6c8');
          box(u,y+1.39,.283,.972,.941,.044,'#818e96');
          for(let i=-3;i<=3;i++)box(u,y+1.392+.128*i,.329,.987,.071,.044,'#d8dad5',0,-.127);
          box(u,y+.616,.285,1.068,.294,.029,'#d8d9d3');
        }
        if(n===0)box(u,y+2.893,.179,1.08,.671,.048,'#738394');
      }
    }
    for(let j=0;j<3;j++){
      const x=s*(3.515+j*2.762);
      for(let f=1;f<5;f++){
        const y=f*3.8;
        box(x,y+.229,.119,1.687,1.469,.235,f%2?'#b7bfc4':shade);
        transom(k,glass,x,y+1.987,1.655,2.186,'#536671',f*3+j+(s===1?1:0),.13,2);
        box(x,y+3.159,.274,1.876,.128,.598,shell);
        box(x,y+3.081,.539,1.879,.049,.1,'#9ba7a8');
        for(const t of [-1,1])box(x+t*.787,y+2.927,.266,.062,.331,.291,shade);
        box(x,y+.733,.226,1.659,.056,.092,'#9aa5ad');
      }
    }
    // Six openings, separated by five full-height white blades.
    const mid=s*6.413;
    box(mid,20.516,.091,8.086,3.476,.175,shell);
    for(let j=0;j<6;j++){
      const u=mid+1.282*(j-2.5);
      transom(k,glass,u,20.583,.897,2.629,'#576a7a',7+j,.263,1);
      if(j<5)box(u+.641,20.613,.294,.321,2.957,.367,'#e5e6dd');
    }
    box(mid,19.131,.294,8.072,.183,.543,'#ebebe3');
    box(mid,19.004,.238,8.08,.094,.479,'#adb4b7');
    box(mid,22.077,.248,8.109,.227,.469,'#e8e9e1');
  }
  for(let f=1;f<=5;f++){
    const y=f*3.8,last=f===5;
    box(0,y+.147,.057,3.298,1.664,.131,'#a3b0b7');
    box(0,y+1.919,.081,3.173,last?3.157:2.377,.09,'#738a9c');
    transom(k,glass,0,y+(last?1.598:1.967),2.826,last?2.734:2.016,'#546a78',2+f,.184,3);
    box(0,y+(last?3.079:3.104),.263,3.121,.129,.517,'#d4dadd');
    box(0,y+.021,.201,2.862,last?.294:.967,.139,'#c8d1d4');
  }
  box(0,22.454,.127,21.791,.662,.259,'#d2d5d6');
  for(let j=-4;j<=4;j++){
    const u=j*2.341;
    box(u,22.473,.277,.623,.163,.08,'#9eacb6');
    box(u,22.496,.326,.476,.086,.033,'#6e7982');
  }
  box(0,22.84,.192,22.032,.19,.484,'#dee0dc');
  box(0,22.998,.17,22.059,.123,.455,'#8e989e');
}

function officeRoof(k){
  const {box}=k;
  // Low continuous parapet and dark weathering, unobstructed across the
  // joint with the adjoining flat roof of the fourth teaching building.
  box(-64.066,22.863,-139.867,22.205,.347,16.773,'#c3cbcf');
  box(-64.131,23.187,-139.889,21.861,.449,16.593,'#969fa5');
  box(-64.168,23.467,-139.861,22.051,.185,16.813,'#68727a');
  box(-64.184,23.593,-139.87,21.762,.071,16.526,'#474749');
  for(let n=-9;n<=9;n++)box(-64.129+n*1.082,23.636,-139.867,.022,.016,16.18,'#575959');
  for(let s of [-1,1]){
    box(-64.144,23.633,-139.872+s*8.313,22.024,.259,.182,'#d1d4d1');
    box(-64.135,23.789,-139.866+s*8.286,22.033,.074,.289,'#929d9d');
    box(-64.179+s*10.864,23.637,-139.873,.189,.242,16.493,'#c0c4c0');
    box(-64.179+s*10.862,23.786,-139.873,.316,.098,16.588,'#acb5b2');
  }
}

// Six-storey offices. The semicircular glass bay faces the garden.
export function officeElevation(k){
  const {box,rect,sign,local,beam,cyl}=k;
  const glass=glazing(k);
  const w=22,h=22.8,floor=3.8;
  box(-64.4,11.4,-139.875,21.2,h,8.03,white);
  box(-64.4,(h+3.548)/2,-146.047,21.2,h-3.548,4.306,white);
  box(-71.625,1.824,-146.064,6.75,3.648,4.242,white);
  box(-56.698,1.824,-146.064,5.783,3.648,4.242,white);
  box(-64.4,(h+3.32)/2,-133.855,21.2,h-3.32,4.128,white);
  box(-72,1.677,-133.855,6,3.354,4.128,white);
  box(-56.4,1.677,-133.855,5.2,3.354,4.128,white);
  rect(-64,-139.99,22,16.91,h);
  // A tall glazed return is visible from both the track and the court.
  function corner(u){
    masonry(k,u,.54,.201,2.579,1.077,3,3);
    box(u,12.031,.058,2.554,21.919,.124,'#274556');
    for(let j=0;j<2;j++){
      const x=u+(j-.5)*1.258;
      for(let i=0;i<12;i++){
        const y=1.089+(i+.5)*1.824;
        box(x,y,.125,1.227,1.806,.11,panes[2+(i+j)%3]);
        glass(x,y,.192,1.217,1.8,0,.493);
        box(x,y+.898,.212,1.279,.032,.035,'#55737a');
      }
    }
    for(let j=-1;j<=1;j++)box(u+j*1.258,12.017,.2,.033,21.875,.039,'#436578');
    box(u,1.069,.178,2.627,.071,.185,'#aeafa4');
  }

  // Track side: shallow balconies, a coursed stone plinth, three lines of
  // blue lettering and an offset downpipe alongside the glazed return.
  local(-53.02,0,-140,half,()=>{
    box(0,11.459,-.405,16.963,22.918,.87,'#ecece2');
    box(0,22.961,-.036,16.99,.259,.279,'#c5d0cb');
    box(0,23.226,.031,17.066,.279,.506,flint);
    corner(7.17);
    const warm=['#e0dbcd','#dbd8cc','#dedcd3','#e2dfd1','#dbd9d0','#e4dfd5'];
    masonry(k,-1.272,.45,.177,14.436,.899,16,3);
    masonry(k,-1.272,3.459,.131,14.436,5.077,18,16,warm);
    box(-1.261,.902,.134,14.452,.091,.175,'#b4b3a9');
    box(-1.269,6.024,.121,14.43,.134,.22,'#d9d9cb');
    box(-1.269,6.117,.102,14.43,.073,.111,'#bdc5bb');
    box(-1.269,6.185,.134,14.43,.079,.227,'#ecede1');
    const lines=['富强  民主  文明  和谐','自由  平等  公正  法治','爱国  敬业  诚信  友善'];
    for(let i=0;i<lines.length;i++){
      const x=2.371,y=4.473-.666*i;
      sign(x-.015,y-.021,.151,4.753,.517,lines[i],{bg:null,fg:'#8998a4',tracking:.036,res:640,pad:.033});
      sign(x,y,.169,4.753,.517,lines[i],{bg:null,fg:'#244573',tracking:.036,res:640,pad:.033});
    }
    for(const u of [-7.816,5.262]){
      beam(u,.121,.257,u,.823,.257,.063,'#d5d4c1');
      beam(u,.823,.257,u,1.013,.201,.064,white);
      beam(u,1.013,.201,u,5.787,.201,.061,white);
      beam(u,5.787,.201,u,5.978,.303,.065,white);
      beam(u,5.978,.303,u,6.24,.303,.065,white);
      beam(u,6.24,.303,u,6.426,.11,.063,white);
      beam(u,6.426,.11,u,22.899,.11,.06,shade);
      for(let i=0;i<7;i++)cyl(u,1.127+3.45*i,.199,.081,.081,.055,metal,9);
    }
    const mid=-2.766;
    for(let f=0;f<6;f++){
      const y=f*floor;
      if(f>0){
        box(mid,y+1.273,.15,1.939,2.654,.101,metal);
        box(mid,y+1.286,.218,1.843,2.529,.063,iron);
        for(const s of [-1,1]){
          box(mid+s*.447,y+1.49,.259,.817,2.043,.049,dark);
          glass(mid+s*.447,y+1.49,.291,.813,2.033,0,.31);
        }
        box(mid,y+2.041,.292,1.937,.064,.064,metal);
      }
      const tx=mid,ty=y+3.69;
      if(f<5){
        const radius=1.411;
        box(tx,ty,.534,2.49,.166,.793,shade);
        for(let j=0;j<12;j++){
          const angle=((j+.5)/12-.5)*pi;
          const x=Math.sin(angle),v=Math.cos(angle);
          box(tx+x*radius,ty,.218+v*radius,.377,.196,.181,'#faf9ed',angle);
          box(tx+x*radius,ty+.45,.218+v*radius,.378,.81,.139,'#e9e9de',angle);
          box(tx+x*radius,ty+.874,.218+v*radius,.379,.075,.167,'#d3dad4',angle);
          box(tx+x*radius,ty+1.066,.218+v*radius,.382,.038,.043,dark,angle);
          if(j%2===1)box(tx+x*radius,ty+.982,.218+v*radius,.036,.206,.037,iron,angle);
        }
        cyl(tx,ty-.021,.135,radius,radius,.17,shade,22);
      }
    }
    rect(mid,.891,2.797,1.844,16.971,3.552);
    rect(0,.141,16.9,.216,h);
  });

  // The arch and central portico face the garden forecourt, framing a
  // recessed glass cylinder. The educational wing meets the west jamb.
  local(-64,0,-148.47,pi,()=>{
    const rad=3.751,cy=16.916,top=cy+rad;
    corner(-9.692);
    box(1.294,13.608,-.124,19.316,19.964,.245,white);
    box(1.251,22.95,.049,19.432,.295,.43,shade);
    box(1.251,23.226,.139,19.449,.319,.581,iron);
    for(const s of [-1,1]){
      const begin=s<0?-8.408:4.367,end=s<0?-4.367:10.966;
      const width=end-begin,u=(begin+end)*.5;
      box(u,1.851,-.137,width,3.703,.268,'#e4e4da');
      masonry(k,u,.42,.044,width,.843,s<0?5:7,2);
      masonry(k,u,3.259,.044,width,.711,s<0?5:7,2);
      const count=s<0?1:2,spacing=width/count;
      for(let f=0;f<6;f++)for(let i=0;i<count;i++){
        const x=begin+spacing*(i+.5),y=f*floor;
        const baseWindow=f===0;
        if(f===5){
          for(let j=-1;j<=1;j++){
            const dx=x+j*spacing*.27;
            transom(k,glass,dx,y+1.94,spacing*.181,2.201,dark,i+5+j,.051,1);
            box(dx,y+3.369,.067,spacing*.169,.157,.068,'#bdc4bd');
          }
        }else{
          transom(k,glass,x,y+1.928,spacing-.591,2.092,dark,f+i+4,.052,s<0?3:2);
          if(baseWindow){
            for(const t of [-1,1])masonry(k,x+t*(spacing/2-.118),1.962,.076,.239,2.183,1,5);
          }else if(i===0&&f%2===1)conditioner(k,x+.719,y+.46,.371);
        }
        box(x,y+3.649,.044,spacing,.157,.16,'#eaebe1');
      }
      box(s*4.262,11.816,.091,.339,23.63,.396,'#d5d7d2');
      box(s*3.952,(cy+3.727)*.5,.16,.42,cy-3.727,.436,'#e7e8e1');
      box(s*3.791,(cy+3.727)*.5,.347,.136,cy-3.727,.086,'#c6c9c4');
      box(s*4.185,1.831,.171,.597,3.66,.491,'#c9c9c0');
    }
    box(0,23.66,.11,8.807,.441,.533,dark);
    box(0,23.935,.099,8.933,.119,.689,'#5b7174');
    for(let i=-5;i<=5;i++){
      const x=i*.642;
      box(x,21.879,.056,.384,.258,.089,'#bac2c0');
      box(x,21.914,.115,.303,.145,.03,'#98a7a8');
    }
    const N=10;
    const arc=u=>cy+Math.sqrt(Math.max(0,rad*rad-u*u));
    const bow=u=>.187+.35*(1-u*u/(rad*rad));
    const low=3.982;
    for(let i=0;i<N;i++){
      const a=rad*(2*i/N-1),b=rad*(2*(i+1)/N-1),u=(a+b)/2;
      const va=bow(a),vb=bow(b),v=(va+vb)/2;
      const rot=-Math.atan2(vb-va,b-a),d=Math.hypot(b-a,vb-va);
      const hh=arc(u)-.099;
      box(u,(hh+low)*.5,v-.047,d+.024,hh-low+.074,.113,panes[(i*11)%6],rot);
      for(let y=low,j=0;y<hh-.064;y+=1.395,j++){
        const cell=Math.min(1.395,hh-y+.036);
        if(cell>.095)glass(u,y+cell/2,v+.029,d-.038,cell-.027,rot,.39+(j%3)*.044);
        box(u,y,v+.052,d+.033,.059,.082,dark,rot);
      }
      if(i===0)box(a,(arc(a)+low)*.5,va+.064,.064,arc(a)-low,.107,dark);
      box(b,(arc(b)+low)*.5,vb+.064,.067,arc(b)-low,.107,dark);
    }
    for(let i=0;i<32;i++){
      const a=i*pi/32,b=(i+1)*pi/32,t=.5*(a+b);
      const u=Math.cos(t),v=Math.sin(t);
      box(3.979*u,cy+3.979*v,.383,.412,.424,.671,white,0,0,t-half);
      box(3.758*u,cy+3.758*v,.393,.391,.086,.712,shade,0,0,t-half);
      box(4.209*u,cy+4.209*v,.323,.429,.079,.789,'#cdd0ca',0,0,t-half);
    }
    rect(0,.238,8.866,.693,top-3.642,3.642);
    officeLobby(k,glass,7.692);
    box(0,3.889,.021,7.814,.263,.967,'#a7aeac');
    for(const s of [-1,1]){
      const u=s*4.146;
      box(u,1.833,1.39,.462,3.671,2.977,'#d9dcd5');
      masonry(k,u,1.843,2.911,.485,3.673,1,8);
      rect(u,1.39,.487,2.986,3.71);
    }
  });

  local(-64,0,-131.626,0,()=>{
    const lw=9.57;
    officeLobby(k,glass,lw);
    for(const s of [-1,1]){
      let center=s*(lw+w)/4,width=(w-lw)/2;
      masonry(k,center,.435,.158,width,.843,7,2);
      masonry(k,center,3.235,.158,width,.514,7,1);
      for(const t of [-1,1])masonry(k,center+t*(width*.5-.327),1.921,.158,.655,2.158,1,5);
      transom(k,glass,center,1.91,width-1.377,2.071,dark,s>0?2:4,.048,5);
      box(center,.124,.167,width,.254,.124,flint);
      box(s*4.973,1.761,.122,.383,3.52,.48,sand);
      box(s*5.014,1.293,.371,.211,.189,.052,'#677b80');
      box(s*5.347,1.443,.196,.224,.34,.044,'#b4b8aa');
      sign(s*5.347,1.441,.224,.217,.316,s<0?'来访':'登记',{bg:'#304966',fg:'#f5f0d2',vertical:true,res:106});
    }
    box(0,3.639,-.091,w,.434,.448,white);
    box(0,3.884,.048,w+.154,.082,.366,metal);
    courtOffices(k,glass);
  });
  blueStair(k);
  officeRoof(k);
  glass.end();
}

// The roof spans north to south. The ribs continue beyond each end wall
// as exposed steel trusses and leave light between the gable and the eaves.
const roofY=x=>-17.18+Math.sqrt(42.35*42.35-x*x);
const span=23.48,front=22.056,peak=roofY(0),pine='#81a9a4';
// A single curved panel profile lets the three-set ribbon and the stepped
// corners follow the roof without visible box seams at oblique angles.
function gable(k){
  const positions=[],colors=[],ids=[],normals=[];
  function quad(a,b,left,right,lo,hi,tint){
    const idx=positions.length/3,paint=new T.Color(tint).multiplyScalar(.94);
    for(const [u,v] of [[a,lo],[b,hi],[b,right],[a,left]]){
      positions.push(u,v,front-.048);
      normals.push(0,0,1);colors.push(paint.r,paint.g,paint.b);
    }
    ids.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
  }
  const cuts=[-21.944,-16.142,-13.406,-10.614,-7.85,7.85,10.614,13.406,16.142,21.944];
  for(let i=1;i<cuts.length;i++){
    const low=cuts[i-1],high=cuts[i],mid=Math.abs((low+high)*.5);
    const steps=mid>16.1?99:mid>13.4?16.061:mid>10.6?13.782:mid>7.84?11.502:9.144;
    const n=Math.ceil(high-low);
    for(let j=0;j<n;j++){
      const a=low+(high-low)*j/n,b=low+(high-low)*(j+1)/n;
      const aa=roofY(a),bb=roofY(b);
      const left=aa-3.702,right=bb-3.702;
      if(steps>9.15)quad(a,b,Math.min(left,steps),Math.min(right,steps),9.134,9.134,pine);
      if(steps<20)quad(a,b,left,right,steps,steps,'#f2f0e6');
      quad(a,b,aa-2.256,bb-2.256,left,right,mid>16.1?pine:'#b9c9c1');
      quad(a,b,aa-.314,bb-.314,aa-2.256,bb-2.256,'#53676b');
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',positions],['normal',normals],['color',colors]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(ids);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.name='图强 · 弧形山墙';mesh.receiveShadow=true;mesh.castShadow=true;k.add(mesh);
}
function barrel(k){
  const {box,beam}=k;
  const n=32;
  for(let j=0;j<n;j++){
    const a=span*(2*j/n-1),b=span*(2*(j+1)/n-1),u=(a+b)*.5;
    const y=(roofY(a)+roofY(b))*.5,dy=roofY(b)-roofY(a);
    const len=Math.hypot(b-a,dy),r=Math.atan2(dy,b-a);
    box(u,y,0,len+.049,.208,48.258,j%3===1?'#929999':'#949b9d',0,0,r);
    // Narrow standing seams visible from above.
    for(let v=-12;v<=12;v++)box(u,y+.122,v*1.865,len+.055,.066,.047,'#b4babc',0,0,r);
    for(const s of [-1,1]){
      box(u,y+.021,s*24.121,len+.055,.286,.166,'#d7e0df',0,0,r);
      box(u,y-.165,s*24.034,len+.055,.11,.133,iron,0,0,r);
      box(u,y-.276,s*22.053,len+.044,.345,3.791,'#5a6a70',0,0,r);
      // Top two metres behind the diagonal lattice are ventilated.
      if(Math.abs(u)<22){
        for(let l=0;l<3;l++)box(u,y-.58-.577*l,s*22.036,len+.034,.076,.091,'#50676a',0,0,r);
        box(u,y-2.265,s*22.057,len+.053,.162,.293,white,0,0,r);
      }
      const e=s*23.846;
      if(j%2===0){
        const end=span*(2*(j+2)/n-1),m=(a+end)/2;
        beam(a,roofY(a)-.142,e,m,roofY(m)-1.923,s*22.202,.066,'#d6dfdb');
        beam(m,roofY(m)-1.923,s*22.202,end,roofY(end)-.142,e,.064,'#d6dfdb');
        beam(a,roofY(a)-.146,s*22.007,a,roofY(a)-.146,e,.053,shade);
        if(Math.abs(m)<22)beam(m,roofY(m)-1.974,s*22.087,m,roofY(m)-.165,s*22.128,.045,metal);
      }
    }
    if(Math.abs(u)<22){
      const base=15.272;
      const top=y-2.366;
      box(u*.982,(base+top)/2,0,(b-a)*.982+.021,top-base+.121,43.278,white);
      box(u*.982,top-.294,0,len+.071,.957,43.36,white,0,0,r);
    }
  }
  for(const s of [-1,1]){
    const a=span*s,y=roofY(span);
    box(a,y-.051,0,.228,.362,48.29,'#576b74');
    box(a+s*.019,y+.104,0,.264,.11,48.41,'#b3c1c2');
    box(a-s*.593,y-.359,0,.123,.106,47.847,'#d3dddd');
    for(let i=0;i<20;i++){
      const z=-23.42+i*2.345;
      beam(a-.731*s,y-.346,z,s*21.937,y-1.021,z,.046,shade);
      beam(a-.731*s,y-.346,z,s*21.937,y-1.021,z+2.345,.043,shade);
    }
  }
}

function sportRings(k,x,y,z) {
  const colors=['#257699','#343639','#aa4743','#c1a336','#40875f'];
  for(let i=0;i<5;i++){
    const u=x+(i<3?i-1:i-3.5)*1.523,v=y-(i<3?0:.705);
    const p=t=>[u+.711*Math.cos(t),v+.711*Math.sin(t),z+.055*Math.sin(t*2+.71*i)];
    for(let j=0;j<24;j++)k.beam(...p(j*pi/12),...p((j+1)*pi/12),.067,colors[i],6);
  }
}

// 2024 anniversary photo: three individual jade-on-black tablets, a dark
// stone portal and three granite treads. Leave the front of the hall open.
function marble(c,w,h){
  const r=randomStream(1325);
  c.fillStyle='#26242c';c.fillRect(0,0,w,h);
  for(let i=0;i<284;i++){
    let x=r()*(w+.33*h)-h*.33,y=r()*(h*1.3)-h*.32;
    c.lineWidth=.2+1.38*r();c.strokeStyle=i%4?'#92899341':'#d3c8bf58';
    c.beginPath();c.moveTo(x,y);
    for(let j=0;j<11;j++)c.lineTo(x+=r()*.067*h,y+=r()*.079*h);
    c.stroke();
  }
}
function hallDisplay(c,w,h){
  const r=randomStream(2030);
  c.fillStyle='#c7975c';c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
    const x=w*(i+.5)/4;
    const g=c.createRadialGradient(x,7,8,x,18,w*.237);
    g.addColorStop(0,'#fffca0');g.addColorStop(.34,'#ffda5fda');g.addColorStop(1,'#ffdc7a00');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  c.lineCap='round';c.lineJoin='round';
  c.strokeStyle='#62402c';c.lineWidth=7;
  c.beginPath();c.moveTo(37,h-21);c.lineTo(73,144);
  c.quadraticCurveTo(74,97,129,97);c.lineTo(w-57,97);c.stroke();
  c.strokeStyle='#ede8b8';c.lineWidth=3;c.stroke();
  c.textAlign='center';c.fillStyle='#2d2630';c.font='900 42px "STXingkai", "KaiTi", serif';
  c.fillText('图  强  楼',w*.5,68);
  c.fillStyle='#34292b';c.font='bold 17px "Microsoft YaHei", sans-serif';
  c.fillText('长　沙　市　长　郡　中　学　　　　体　育　荣　誉　展',w*.5,124);
  for(let i=0;i<3;i++){
    const x=116+i*281;
    c.strokeStyle='#644329';c.lineWidth=3;
    c.fillStyle='#f8e9bb';c.beginPath();c.roundRect(x,143,248,161,22);c.fill();c.stroke();
    c.fillStyle='#2f3941';c.fillRect(x+10,153,228,27);
    c.font='bold 17px "Microsoft YaHei", sans-serif';c.fillStyle='#f4d687';
    c.fillText(['田 径','球 类','体 操'][i],x+124,174);
    for(let j=0;j<5;j++)for(let p=0;p<8;p++){
      const u=x+17+p*27,v=191+j*20;
      c.fillStyle=['#74502c','#866639','#54412f'][Math.floor(r()*3)];
      c.fillRect(u,v,15+r()*5,2);c.fillRect(u,v+5,11+r()*10,2);
      c.fillRect(u,v+10,10+r()*8,2);
    }
  }
  c.fillStyle='#87663f';c.fillRect(0,h-29,w,29);
  c.fillStyle='#56452e';c.fillRect(0,h-29,w,4);
}
function gymHall(k,glass){
  const {box,rect,sign,cyl,shrub}=k;
  const marbleFace='#322e33',grey=['#b8babb','#b2b5b4','#b7b9b9','#b4b6b5','#b8b9b5'];
  const top=5.287;
  // Door recess. The walkable top tread extends to the rear display cases.
  box(0,.222,20.19,6.76,.444,5.08,'#b8b3a7');
  for(let i=0;i<3;i++){
    const z=23.55-.41*i,y=.148*(i+1);
    box(0,y*.5,z-.205,6.76,y,.41,'#757673');
    box(0,y-.032,z-.193,6.787,.064,.437,'#bdbbb5');
    for(let j=0;j<3;j++)box(0,y+.003,z-.042-.037*j,6.707,.006,.016,'#6d6b64');
    for(let j=-2;j<=2;j++)box(1.124*j,y+.003,z-.209,.011,.006,.366,'#89837a');
  }
  box(0,1.773,19.832,5.49,2.725,.199,'#c7a06c');
  const art=new T.Mesh(new T.PlaneGeometry(4.996,2.465),new T.MeshBasicMaterial({map:textureFor(canvas(1024,512,hallDisplay))}));
  art.position.set(0,1.676,19.948);art.name='图强楼 · 门厅灯箱';k.add(art);
  box(0,2.993,21.054,5.287,.174,2.397,'#e2cb8e');
  for(let i=-2;i<=2;i++)cyl(i*.958,2.891,21.3,.111,.108,.035,'#fff1be',10);
  rect(0,19.932,4.996,.973,3.197);
  for(const s of [-1,1]){
    box(s*2.575,1.698,21.062,.16,2.516,2.26,'#dbb679');
    box(s*2.48,.563,21.064,.049,.243,2.33,'#846442');
    box(s*2.48,2.742,21.055,.039,.23,2.33,'#c59657');
    box(s*2.45,1.805,20.873,.062,1.061,.289,'#735335');
    sign(s*2.414,1.806,20.873,.259,.964,s>0?'朴实':'沉毅',
      {bg:'#f6e4b0',fg:'#44271a',font:'STXingkai',vertical:true,res:192,ry:-s*half});
    rect(s*3.977,20.936,2.98,2.857,3.236);
    // Pairs of trophies inside the three shallow glass cases.
    for(let j=-1;j<=1;j++){
      const u=j*1.376+s*.263;
      box(u,.751,20.164,.512,.617,.43,'#b49556');
      box(u,.794,20.393,.465,.55,.034,'#dcbc7b');
      box(u,1.087,20.393,.5,.047,.044,'#704e2b');
      box(u,1.15,20.152,.231,.118,.21,'#603825');
      cyl(u,1.252,20.152,.037,.064,.12,'#c89845',8);
      cyl(u,1.363,20.152,.096,.045,.149,'#f4d375',9);
      cyl(u,1.448,20.152,.098,.102,.047,'#a17d43',9);
    }
    const u=s*2.754;
    box(u,1.674,22.166,.535,2.465,.547,marbleFace);
    sign(u,1.674,22.449,.52,2.463,marble,{res:286});
    box(u,2.406,22.464,.119,.252,.055,iron);
    box(u,2.417,22.495,.072,.148,.036,'#e4d59f');
    // Ashlar return on either side, slit windows and granite plant beds.
    const x=s*9.054;
    box(x,2.615,22.019,12.064,5.23,.472,'#a8a9a7');
    masonry(k,x,2.614,22.301,12.069,5.23,9,9,grey);
    rect(x,21.838,12.064,.95,5.23);
    for(let i=0;i<4;i++){
      const v=s*(4.323+i*2.677);
      transom(k,glass,v,2.051,i%2?.943:1.326,1.902,'#3e4546',i+2,22.405,i%2?1:2);
      for(const t of [-1,1])box(v+t*(i%2?.515:.711),2.051,22.399,.083,2.102,.193,grey[1]);
    }
    box(x,.26,22.346,12.087,.525,.193,'#9a9a96');
    box(x,.532,22.397,12.094,.08,.244,'#b5b5ae');
    const b=s*7.337;
    box(b,.126,23.07,7.443,.255,1.407,'#ae987e');
    box(b,.263,23.07,7.468,.073,1.443,'#d0bc9f');
    box(b,.303,23.07,7.311,.013,1.28,'#584838');
    shrub(b,23.07,7.248,1.16,.644,.311,1);
    rect(b,23.07,7.453,1.398,.756);
  }
  for(let j=-1;j<=1;j++){
    const x=j*1.376;
    box(x,1.492,20.184,1.097,.048,.469,'#937542');
    box(x,1.096,20.18,1.097,.041,.459,'#d0aa68');
    glass(x,1.303,20.439,1.093,.407,0,.125);
  }
  box(0,3.166,22.127,6.046,.533,.638,marbleFace);
  sign(0,3.166,22.455,6.042,.533,marble,{res:706});
  box(0,4.326,21.896,6.032,1.921,.713,'#a9acaa');
  masonry(k,0,4.33,22.312,6.036,1.798,5,3,grey);
  rect(0,21.798,6.061,1.336,2.451,2.89);
  for(let i=-1;i<=1;i++){
    const u=i*1.409;
    box(u,4.334,22.384,1.014,1.005,.171,'#142326');
    box(u,4.335,22.478,.956,.953,.038,'#438373');
    box(u,4.335,22.505,.928,.924,.047,'#142627');
    sign(u,4.341,22.541,.916,.928,'图强楼'[i+1],{fg:'#82cfb8',bg:null,font:'STXingkai',weight:400,res:216,pad:.046});
  }
  box(0,top-.036,22.04,30.202,.133,.793,'#a5a7a4');
  for(let i=-4;i<=4;i++)shrub(i*1.09,22,.946,.519,.466+.11*(i%2),top,2);
  for(const s of [-1,1])box(s*15.118,2.612,21.818,.197,5.254,1.064,grey[1]);
}

function endWall(k,glass,field){
  const {box,rect,plane}=k;
  gable(k);
  // Horizontal setback over the ground floor.
  box(0,9.132,21.573,44.084,.448,1.136,'#eeeee5');
  box(0,8.867,21.781,44.002,.097,.722,shade);
  box(0,8.79,21.771,43.948,.068,.736,'#a3adaa');
  // Rectangular openings in each row. The bronze/slate frames recede into
  // white reveals to keep the windows legible from across the track.
  for(let l=-1;l<=1;l++)for(let j=0;j<4;j++){
    const u=l*7.544+(j-1.5)*1.486,y=17.471;
    box(u,y,22.046,1.012,1.838,.114,'#dedfd9');
    box(u,y,22.097,.836,1.675,.057,'#476883');
    plane(u,y,22.133,.744,1.57,panes[(l+2+j)%6]);
    glass(u,y,22.144,.761,1.581,0,.46);
    for(const s of [-1,1])box(u+s*.411,y,22.15,.058,1.717,.093,'#9cabac');
    box(u,y+.443,22.163,.838,.041,.056,'#6a8285');
    box(u,y-.865,22.166,.96,.069,.138,'#d7ddda');
  }
  if(field)sportRings(k,13.041,17.619,22.211);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const w=5.446,u=s*(7.78+j*w);
      box(u,4.411,21.069,w+.015,8.822,.37,j===2?white:'#567d8a');
      for(const f of [0,1]){
        const y=2.068+4.166*f;
        if(j===2){
          transom(k,glass,u,y,2.907,1.938,dark,6+j+f,21.262,3);
          box(u,y-1.17,21.264,3.129,.25,.266,'#abb6af');
        }else{
          transom(k,glass,u,y,4.626,2.33,iron,8+j-f,21.296,5);
          for(const t of [-1,1])box(u+t*2.571,y,21.398,.178,3.99,.313,'#668c91');
        }
      }
      box(u,4.247,21.247,w+.022,.315,.382,shade);
      box(u,.373,21.239,w+.034,.721,.437,flint);
      box(u,.731,21.286,w+.043,.108,.44,shade);
    }
    for(let i=1;i<=3;i++){
      const u=s*(5.19+i*5.451);
      box(u,4.399,21.617,.49,8.798,.876,'#dde3d9');
      box(u,.351,21.65,.534,.699,.889,flint);
      rect(u,21.61,.49,.883,8.8);
    }
    box(s*5.066,4.411,21.43,.506,8.82,1.14,white);
  }
  if(field){
    gymHall(k,glass);
    box(0,6.412,21.221,9.842,4.201,.812,'#477184');
    transom(k,glass,0,6.286,8.889,2.511,iron,8,21.673,8);
    box(0,8.021,21.348,9.797,.564,.72,'#678d8e');
    rect(0,21.601,10.533,.179,4.53,4.26);
  }else{
    box(0,4.411,21.143,10.36,8.822,.565,shade);
    for(let f=0;f<2;f++)transom(k,glass,0,2.1+f*4.153,9.15,2.201,dark,f,21.446,8);
    rect(0,21.227,10.401,.466,8.82);
  }
  for(const s of [-1,1])rect(s*13.412,21.104,16.757,.639,8.79);
  rect(0,21.634,43.876,1.05,12.31,8.788);
}

// View from the science building shows the long white clerestory, downpipes,
// two stacked condensers and the recessed blue bay with opening top lights.
function conditioner(k,x,y,z,cage=false){
  const {box,cyl}=k;
  const white='#d9d8c7';
  box(x,y,z,1.019,.738,.538,white);
  cyl(x-.144,y,z+.271,.296,.296,.06,'#777f81',14,0,half);
  cyl(x-.144,y,z+.306,.224,.224,.024,'#697273',13,0,half);
  cyl(x-.144,y,z+.326,.073,.073,.043,white,9,0,half);
  box(x+.317,y+.195,z+.281,.184,.078,.023,'#46889f');
  for(let i=-2;i<=2;i++)box(x-.144,y+.094*i,z+.333,.557-.037*Math.abs(i),.026,.019,'#c4c6bd');
  for(const s of [-1,1]){
    box(x+s*.394,y-.421,z,.057,.084,.646,flint);
    box(x+s*.393,y-.552,z-.27,.044,.325,.074,metal);
  }
  if(cage){
    box(x,y-.481,z,1.805,.083,.746,'#487f9b');
    for(const s of [-1,1])box(x+s*.855,y+.037,z,.073,1.067,.729,'#558aa7');
    for(let i=-4;i<=4;i++)box(x,y+.107*i+.048,z+.392,1.771,.054,.074,'#4a8bb1',0,-.27);
    box(x+.241,y+.054,z+.422,.081,1.059,.079,'#5188a3');
  }
}
function gymSide(k,glass){
  const {box,rect,plane,beam}=k;
  const bay=43.628/6;
  for(let j=0;j<6;j++){
    const q=(j-2.5)*bay;
    const end=j===0||j===5;
    // Long ribbon windows with individual mullions and transoms.
    box(q,15.514,-.282,bay+.022,5.753,.589,'#eeeae2');
    box(q,18.241,-.189,bay+.03,.363,.478,'#c3cccc');
    box(q,15.893,.029,bay-.562,1.569,.062,iron);
    for(let t=-3;t<=3;t++){
      const cell=(bay-.616)/7;
      const u=q+cell*t;
      box(u,15.9,.071,cell-.072,1.475,.049,(j+t)%4===1?'#23536c':'#346479');
      glass(u,15.899,.108,cell-.086,1.479,0,.286);
      box(u+cell*.5,15.901,.108,.05,1.52,.048,'#254856');
    }
    box(q,15.064,.069,bay-.481,.123,.181,white);
    box(q,13.102,-.131,bay+.04,.284,.501,'#cccec9');
    const z=end?-.041:-1.014;
    box(q,6.419,z-.259,bay+.019,12.846,.498,end?'#e6e4d9':'#336381');
    const ww=end?1.448:2.298;
    for(const t of [-1,1]){
      const u=q+t*1.53;
      transom(k,glass,u,2.198,ww,2.196,dark,j+t+4,z+.025,end?2:3);
      transom(k,glass,u,7.809,ww,2.114,dark,j+t+7,z+.025,end?2:3);
      box(u,7.145,z+.279,ww+.044,.615,.111,'#3f5663');
      for(let l=-2;l<=2;l++)box(u+ww*.17*l,7.153,z+.367,.045,.602,.047,'#819495');
      box(u,7.48,z+.364,ww+.183,.06,.081,metal);
      const upper=11.237;
      box(u,upper,z+.022,ww,1.086,.051,dark);
      const n=end?1:3;
      for(let i=0;i<n;i++){
        const v=u+ww*((i+.5)/n-.5);
        const open=(j+i*7+t*2+5)%5===2;
        const a=open?-.316:0,depth=z+(open?.201:.047);
        box(v,upper,depth,ww/n-.036,.987,.043,iron,0,a);
        plane(v,upper,depth+.032,ww/n-.091,.935,open?'#24485e':'#365873',0,a);
      }
      if(!end&&t===-1){
        conditioner(k,u,9.851,z+.422,true);
        conditioner(k,u,5.413,z+.422,true);
      }
    }
    box(q,.307,z+.039,bay,.622,.212,end?'#acb1ad':'#657879');
    box(q,.644,z+.087,bay,.076,.224,shade);
    if(end){
      conditioner(k,q-2.376,14.113,.396);
    }else{
      box(q,12.47,-.493,bay,.459,1.103,'#d3d9d4');
      conditioner(k,q-2.712,14.325,.429);
      conditioner(k,q-2.712,13.432,.429);
    }
    for(const s of [-1,1]){
      box(q+s*(bay*.5-.124),6.456,-.524,.261,12.935,1.239,'#e6e8e1');
      if(!end)box(q+s*(bay*.5-.402),12.129,-.546,.644,.747,1.091,'#dde1d9');
    }
    if(j<5){
      const u=q+bay*.5;
      beam(u,17.28,.114,u,18.105,1.361,.073,'#e2e4dd');
      beam(u,17.28,.114,u,12.932,.114,.073,'#e6e6de');
      const outlet=j===0||j===4?.114:-.685;
      beam(u,12.932,.114,u,12.136,outlet,.073,'#dbded5');
      beam(u,12.136,outlet,u,.237,outlet,.073,'#cdd3cf');
      for(let i=0;i<4;i++)box(u,1.322+3.189*i,outlet,.211,.085,.175,'#b8bfb6');
      beam(u,.24,outlet,u,.136,outlet+.131,.081,'#aeb9b6');
    }
  }
  box(0,18.346,-.235,43.849,.342,1.672,'#728993');
  rect(0,-.538,43.824,1.263,18.43);
}

// Pairs of portrait class placards along the west side of the track. The
// navy trim and staggered columns follow the older school photo series.
const placards=[
  ['温和地坚持','理性地等待','坚韧地前行'],['爱学爱知爱师爱友','敢拼敢搏敢追敢寻'],
  ['少年意气盛','明朝共登高'],['胸怀鸿鹄志','脚踏万里程'],
  ['朴实修成','方可求真理'],['沉毅相伴','方能得成功']
].map((lines,n)=>(c,w,h)=>{
  c.fillStyle='#212e71';c.fillRect(0,0,w,h);
  c.fillStyle='#f7f4ed';c.fillRect(.065*w,.125*h,.87*w,.788*h);
  c.textBaseline='middle';c.textAlign='center';
  c.font='bold '+(.143*w)+'px "KaiTi", serif';c.fillText('长郡中学',.596*w,.061*h);
  c.font='bold '+(.146*w)+'px "SimSun", serif';c.fillText((1707+n)+'班',.5*w,.958*h);
  c.strokeStyle='#e9dacc';c.lineWidth=.015*w;
  c.beginPath();c.arc(.183*w,.061*h,.09*w,0,2*pi);c.stroke();
  c.font='bold '+(.127*w)+'px "KaiTi", serif';c.fillText('郡',.183*w,.061*h);
  c.fillStyle='#213264';c.font=(.177*w)+'px "STKaiti", "KaiTi", serif';
  const step=h*(lines.length===3?.069:.077);
  lines.forEach((line,j)=>{
    const u=.5*w+(.273*w)*((lines.length-1)*.5-j);
    const v=.199*h+(.681*h-step*(line.length-1))*j/(lines.length-1);
    Array.from(line).forEach((ch,i)=>c.fillText(ch,u,v+i*step));
  });
});
function classPost(k,x,z,facing,idx){
  const {box,cyl,sign,beam,circle}=k;
  k.local(x,0,z,facing,()=>{
    circle(0,0,.147,5.164);
    cyl(0,1.707,0,.088,.116,3.414,'#313539',10);
    cyl(0,4.287,0,.061,.072,1.754,'#b1b2a8',10);
    for(let h of [.164,3.386])cyl(0,h,0,.136,.14,.069,'#5b625e',10);
    for(let h of [2.159,3.934])box(0,h,0,1.498,.031,.043,metal);
    beam(0,4.736,0,.04,5.204,.675,.045,metal,7);
    box(.032,5.217,.761,.263,.089,.676,'#727874',0,-.074);
    box(.032,5.168,.766,.218,.039,.533,'#f3eece',0,-.074);
    for(let i=0;i<2;i++){
      const u=(2*i-1)*.416;
      box(u,3.044,0,.598,1.769,.027,'#252f60');
      for(const f of [-1,1])sign(u,3.044,f*.023,.595,1.765,placards[idx+i],{ry:f<0?pi:0,res:324});
    }
  });
}

export function gymElevation(k){
  const {box,rect,local}=k;
  const glass=glazing(k);
  local(-77,0,-228,half,()=>{
    const h=16.192;
    box(0,h*.5,-2.106,41.387,h,37.229,shade);
    box(0,(h+4.022)*.5,18.693,41.387,h-4.022,4.479,white);
    for(const s of [-1,1])box(s*12.676,2.043,18.657,16.048,4.086,4.498,shade);
    rect(0,-1.626,41.76,38.358,h);
    for(const s of [-1,1])rect(s*12.677,19.3,16.392,3.52,h);
    rect(0,0,43.89,44.083,peak-h,h);
    barrel(k);
    endWall(k,glass,true);
    local(0,0,0,pi,()=>endWall(k,glass,false));
    for(const side of [-1,1])local(side*21.895,0,0,side*half,()=>gymSide(k,glass));
  });
  glass.end();
  for(const [x,z,a,n] of [[-49.527,-144.964,.08,0],[-49.63,-169.9,.051,2],
    [-50.158,-224.672,half+.06,4],[-49.871,-244.187,half+.066,2]])classPost(k,x,z,a,n);
  // Continue the existing avenue planting without putting trunks in either
  // the through lane or the approach from the second underground ramp.
  for(const [x,z,h] of [[-50.15,-213.871,10.907],[-50.928,-232.426,9.767],[-50.98,-223.517,9.627]]){
    k.tree(x,z,h,1);
    k.box(x,.065,z,1.21,.124,1.21,'#a3a49b');
    k.box(x,.144,z,1.07,.044,1.07,'#614e3d');
    k.shrub(x,z,.974,.974,.258,.13,0);
    k.rect(x,z,1.216,1.216,.39);
  }
}
