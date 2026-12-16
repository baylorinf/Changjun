// East side of 院士路. The tower, gate and shops share the same level cornice.
// The footpath gains almost 2 m over the width of the tower: freeze the
// structure at street grade and only follow the path with the bottom finishes.
import * as T from 'three';
import {randomStream,canvas,textureFor} from './kit.js';
import {SHOPS} from './street.js';

const P=Math.PI,Q=P/2,side=[-1,1];
const frame='#2a3743',steel='#758591',alloy='#bcc5c5';
const pier='#58606b',slab='#464f5c',porcelain='#deded7',indigo='#203a4b';
const gateTop=7.21, towerPitch=3.208, roof=gateTop+towerPitch*9;

function panels(cols,rows,colors){
  return (c,w,h)=>{
    const rand=randomStream(1821),dx=w/cols,dy=h/rows;
    c.fillStyle=colors[0];c.fillRect(0,0,w,h);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      c.fillStyle=colors[1+Math.floor(rand()*(colors.length-1))];
      c.fillRect(i*dx+.6,j*dy+.72,dx-.84,dy-.89);
    }
    const wash=c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,'#14202e61');wash.addColorStop(.085,'#2f364308');
    wash.addColorStop(.80,'#36415308');wash.addColorStop(1,'#161d294e');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let i=0;i<w*h*.036;i++){
      c.fillStyle=rand()<.5?'#d1d1bf20':'#2739421b';
      c.fillRect(w*rand(),h*rand(),1,1);
    }
  };
}
const ash=['#37434f','#5b626b','#565d66','#585f68','#525964'];
const stone=['#888987','#c5c2b8','#ccc8bd','#c8c7bf','#c4c1b8'];
const granite=['#595e61','#83868a','#8f9190','#868987','#929697'];
const bayGlass=Array.from({length:6},(_,variant)=>(c,w,h)=>{
  const rand=randomStream(variant+220),N=variant>3?4:3;
  const g=c.createLinearGradient(0,0,w*.21,h);
  const warm=variant===5;
  g.addColorStop(0,warm?'#443f36':'#1a2938');
  g.addColorStop(.32,warm?'#9e906d':'#2f4659');
  g.addColorStop(.86,warm?'#c5b182':'#476277');
  g.addColorStop(1,warm?'#8c826b':'#303e4d');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<N;j++){
    const x=w*j/N;
    c.fillStyle=['#d0e7df1f','#1121342a','#111c334a','#cdd4c30d'][Math.floor(rand()*4)];
    c.fillRect(x,0,w/N,h);
    if((variant===1||variant===3)&&j===(variant===1?2:0)){
      for(let m=0;m<15;m++){
        c.fillStyle=m%2?'#80929d':'#6d7f8b';c.fillRect(x+w*m/(15*N),h*.24,w/(15*N)+1,h*.76);
      }
    }
    if(warm){
      c.fillStyle='#fff1ad';c.fillRect(x+w*.02,h*.12,w/N*.56,h*.032);
      c.fillRect(x+w*.08,h*.37,w/N*.246,h*.026);
    }
  }
  c.fillStyle='#c6e5e915';c.beginPath();c.moveTo(0,h*.55);c.lineTo(w,0);
  c.lineTo(w,h*.245);c.lineTo(0,h*.77);c.fill();
  for(let i=0;i<2;i++){
    c.fillStyle=i?'#202e3a':'#87969b';const v=i?w*.021:w*.028;
    for(let j=0;j<=N;j++)c.fillRect(w*j/N-v/2,0,v,h);
    for(const f of [0,.255,1])c.fillRect(0,h*f-v/2,w,v);
  }
  if(variant===2){
    c.fillStyle='#182532';c.fillRect(w*.659,h*.271,w*.335,h*.72);
    c.fillStyle='#75838b';c.fillRect(w*.68,h*.28,w*.013,h*.696);
  }
});
const grille=(c,w,h)=>{
  const pitch=h/19;
  for(let i=0;i<19;i++){
    c.fillStyle='#1c304a';c.fillRect(0,i*pitch,w,pitch+1);
    c.fillStyle='#344f6b';c.fillRect(0,i*pitch,w,.54*pitch);
    c.fillStyle='#496684';c.fillRect(0,i*pitch,w,.18*pitch);
  }
};
const perforated=(c,w,h)=>{
  c.fillStyle='#d2d4cd';c.fillRect(0,0,w,h);
  for(let x=2;x<w;x+=4)for(let y=1;y<h;y+=4){
    c.fillStyle='#737e88';c.fillRect(x,y,1.7,2.3);
  }
};
function windowBay(k,x,y,z,w,h,variant=0){
  k.box(x,y,z,w+.107,h+.117,.117,frame);
  k.sign(x,y,z+.064,w,h,bayGlass[variant],{res:variant>3?208:148});
  const m=k.getMatrix().elements,front=z+.076;
  const worldZ=m[14]+m[2]*x+m[10]*front;
  k.panes.push({x:m[12]+m[0]*x+m[8]*front,y:m[13]+y+k.heightAt(0,k.datum??worldZ),
    z:worldZ,w,h,ux:m[0],uz:m[2],variant});
  k.box(x,y-h/2-.063,z+.098,w+.17,.062,.284,steel);
}

function notices(c,w,h){
  c.fillStyle='#ede6d2';c.fillRect(0,0,w,h);
  c.fillStyle='#1c4d74';c.fillRect(0,0,w,h*.18);
  c.fillStyle='#fff8d5';c.textBaseline='middle';c.textAlign='center';
  c.font='700 '+h*.093+'px "Microsoft YaHei"';c.fillText('公  告  栏',w*.5,h*.095);
  const rand=randomStream(367);
  for(let i=0;i<3;i++){
    const x=(i*.313+.048)*w;
    c.fillStyle=['#f9f9ef','#e0edf0','#fffcf0'][i];c.fillRect(x,h*.234,.276*w,h*.699);
    c.fillStyle='#ab443b';c.fillRect(x+w*.035,h*.295,.212*w,.031*h);
    c.fillStyle='#76767b';
    for(let j=0;j<11;j++)c.fillRect(x+.017*w,h*(.39+j*.043),(.15+.092*rand())*w,.012*h);
  }
}

// The matte strip and small reflections on the doors leave clear openings
// into real recessed vestibules, even when viewed from a steep angle.
function paneReflections(k,w,h,z,open){
  // The two panels of a sliding door are parked behind the sidelights.
  const cut=open?.415:0;
  const glass=canvas(320,112,(c,W,H)=>{
    const grad=c.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#7793a550');grad.addColorStop(.44,'#57778c4c');
    grad.addColorStop(.76,'#29425934');grad.addColorStop(1,'#c2d5d025');
    c.fillStyle=grad;c.fillRect(0,0,W,H);
    c.fillStyle='#d6ebf124';
    for(const [x,s] of [[40,9],[67,29],[282,41]]){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+s,0);
      c.lineTo(x+s-61,H);c.lineTo(x-61,H);c.fill();
    }
    if(cut)c.clearRect(W*(.5-cut/w),0,2*W*cut/w,H);
  });
  const mat=new T.MeshBasicMaterial({map:textureFor(glass),transparent:true,depthWrite:false});
  const pane=new T.Mesh(new T.PlaneGeometry(w-.04,h),mat);
  pane.position.set(0,h*.5,z+.011);k.add(pane);
  k.anim(()=>{mat.opacity=.92-.56*k.night});
}

function diningTables(k,x,z){
  const {box,cyl}=k;
  box(x,.75,z,.924,.078,1.332,'#ddc6a3');
  for(const s of side){
    box(x,.391,z+s*.502,.075,.705,.078,'#65696d');
    box(x,.084,z+s*.502,1.263,.077,.079,'#65696d');
    for(const t of side){
      cyl(x+t*.631,.26,z+s*.502,.041,.046,.416,'#858887',6);
      cyl(x+t*.631,.458,z+s*.502,.203,.188,.069,'#539399',10);
    }
    box(x,.807,z+s*.34,.516,.045,.344,'#bbbfba');
    cyl(x,.858,z+s*.34,.108,.063,.092,'#edece1',10);
  }
}

function glazing(k,w,h,z,trim,stripe,sliding=false){
  const {box,plane,local,cyl}=k;
  const doorW=Math.min(.986,w/3.08),opening=h-.46;
  paneReflections(k,w,opening,z,sliding);
  box(0,h-.228,z,w,.45,.053,'#354a56');
  for(const y of [.087,opening,h])box(0,y,z,w,.083,.118,trim);
  for(const s of side){
    const edge=w/2-.04;
    box(s*edge,h/2,z,.079,h,.111,trim);
    if(!sliding)box(s*doorW,opening/2,z,.079,opening,.111,trim);
    if(edge>2.26)box((doorW+edge)*.5*s,h/2,z,.058,h,.115,trim);
    box((edge+doorW)*.5*s,1.16,z,edge-doorW,.084,.025,stripe);
    plane((edge+doorW)*.5*s,.253,z+.029,edge-doorW,.199,'#596874');
    local(s*doorW*(sliding?.94:.5),0,z+.059,0,()=>{
      for(const t of side)box(t*(doorW/2-.019),opening*.5,0,.042,opening,.058,trim);
      box(0,1.16,0,doorW,.105,.038,stripe);
      box(0,.093,0,doorW,.131,.069,trim);
      const u=-s*(doorW*.5-.133);
      cyl(u,1.147,.112,.019,.019,.73,alloy,7);
      for(const y of [.871,1.408])box(u,y,.062,.038,.037,.112,steel);
      if(!sliding)plane(s*.107,1.16,.021,.149,.052,'#e9e9e1');
    });
  }
}

function lobby(k,label,depth,w,h,dining=false){
  const {box,sign,plane,local,patch}=k;
  const trim=dining?'#233344':'#3b4146';
  box(0,h/2,-depth,w,h,.11,'#6a7378');
  plane(0,h*.483,.071-depth,w-.16,h-.25,'#9a9f96');
  box(0,h/2-.119,.125-depth,1.92,h-.311,.104,'#364450');
  for(const s of side){
    box(s*.433,1.149,.187-depth,.817,2.23,.04,'#506173');
    plane(s*.432,1.89,.214-depth,.72,.734,'#819caa');
    box(s*(w/2-.055),h/2,-depth*.5,.11,h,depth,'#a1a29b');
    box(s*(w/2-.128),.395,-depth*.49,.042,.79,depth*.98,'#666961');
    box(s*(w/2-.123),.84,-depth*.49,.049,.044,depth*.98,'#cbba98');
    if(dining){
      diningTables(k,s*w*.322,-1.268);
      windowBay(k,s*w*.317,1.698,.152-depth,w*.244,1.408,5);
    }else if(s<0){
      box(-w*.354,.477,-depth+.44,w*.216,.924,.71,'#80674f');
      box(-w*.354,.961,-depth+.45,w*.223,.085,.78,'#c6bda6');
      for(const y of [.18,.391,.612,.835])plane(-w*.354,y,.804-depth,w*.198,.008,'#503f37');
      box(-w*.354,1.177,-depth+.45,.438,.353,.061,'#243039');
      box(-w*.354,1.176,-depth+.486,.396,.249,.017,'#456778');
    }else{
      box(w*.352,1.173,.28-depth,w*.232,2.313,.397,'#516677');
      for(let i=0;i<2;i++)for(let j=0;j<5;j++){
        const u=w*(.295+.112*i),y=.274+j*.443;
        box(u,y,.481-depth,w*.104,.419,.027,'#889496');
        plane(u-.045,y,.497-depth,.113,.042,'#e4dec3');
      }
    }
    box(s*w*.268,h-.083,-depth*.431,.79,.041,.3,'#f1e9c8');
    local(s*(w/2-.12),0,-depth*.55,-s*Q,()=>sign(0,1.737,.015,.994,.661,notices,{res:216}));
  }
  box(0,h-.013,-depth/2,w,.092,depth,'#a7a8a0');
  box(0,.005,-depth/2,w,.076,depth,'#acada3');
  for(let i=-2;i<=2;i++)patch(i*.79,-depth*.5,.013,depth,'#817f77',.048);
  patch(0,.187,2.48,1.04,'#41484b',.056);
  for(let j=0;j<8;j++)patch(0,-.18+j*.106,2.443,.026,'#5c6465',.058);
  glazing(k,w,h,.066,trim,dining?'#739ab5':'#c8caba',true);
  const plate=dining?3.405:Math.min(w-.343,2.39);
  box(0,h-.209,.148,plate,.429,.087,trim);
  sign(0,h-.209,.197,plate-.043,.402,label,{fg:'#f5e9cd',bg:null,tracking:.192,res:372});
}

function canopy(k,w,depth,h,warm=false){
  const {box,beam}=k;
  const count=Math.ceil(w/1.65),slope=.078;
  const finish=warm?'#987449':'#405768';
  box(0,h-depth*slope*.5,depth*.5,w,.068,depth,'#6e95a4',0,slope);
  box(0,h-depth*slope,depth,w+.044,.191,.096,finish);
  box(0,h-depth*slope+.103,depth,w+.057,.034,.133,warm?'#cfac72':alloy);
  for(let i=0;i<=count;i++){
    const u=w*(i/count-.5);
    box(u,h-.063-depth*slope*.5,depth*.5,.06,.087,depth,finish,0,slope);
    if(i%2===0||i===count){
      beam(u,h+.624,0,u,h-.124,depth*.79,.021,steel,6);
      box(u,h+.621,.076,.132,.207,.149,finish);
    }
  }
}

// The three shop names are stand-ins from the playable southern street.
// Their blue/red/blue fascias sit below the school gate's continuous cornice.

// Two print studios have different display stock: framed photographs and
// colour proofs. Keep photocopiers behind the display glass, away from E.
function proof(c,w,h){
  c.fillStyle='#f3efe4';c.fillRect(0,0,w,h);
  c.fillStyle='#15446d';c.fillRect(w*.053,h*.062,w*.897,h*.155);
  c.fillStyle='#f8edda';c.font='700 '+h*.085+'px "Microsoft YaHei"';
  c.fillText('彩色快印',w*.106,h*.178);
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
    c.fillStyle='hsl('+(198+i*54)+',60%,'+(31+j*10)+'%)';
    c.fillRect(w*(.063+i*.149),h*(.261+j*.108),.129*w,.09*h);
  }
}
function landscape(c,w,h){
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#5b8bae');grad.addColorStop(.53,'#fdb580');
  grad.addColorStop(.55,'#78a3ba');grad.addColorStop(1,'#264e63');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  const rand=randomStream(9353);
  for(let i=0;i<22;i++){
    const x=i*w/22,y=h*(.17+rand()*.29);
    c.fillStyle=i%2?'#374f62':'#455d6c';c.fillRect(x,y,w/21,h*.52-y);
    c.fillStyle='#ffda8c';c.fillRect(x+1,y+h*.074,w/29,h*.046);
    c.fillStyle='#ffd59889';c.fillRect(x,h*(.53+rand()*.34),w*.055,h*.013);
  }
  c.fillStyle='#ebdfbe';c.fillRect(0,.688*h,w,.036*h);
  for(let i=0;i<5;i++)c.fillRect(w*(.103+.208*i),h*.63,.016*w,.188*h);
}
function printSample(style){
  return (c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w*.24,h);
    grad.addColorStop(0,style===0?'#5590a3':'#e8c18b');
    grad.addColorStop(.62,style===0?'#ffce8a':'#abc9c7');
    grad.addColorStop(1,'#e8dbc0');c.fillStyle=grad;c.fillRect(0,0,w,h);
    c.fillStyle='#fff2bc';c.beginPath();c.arc(w*(.28+style*.4),h*.225,h*.12,0,P*2);c.fill();
    const rand=randomStream(2345+style);
    for(const j of [0,1,2]){
      c.fillStyle=(style===0?['#75969b','#527785','#31495a']:['#999c78','#59735a','#2f5349'])[j];
      c.beginPath();c.moveTo(0,h);
      for(let i=0;i<16;i++)c.lineTo(w*i/15,h*(.34+j*.184+rand()*.2));
      c.lineTo(w,h);c.fill();
    }
  };
}
const prints=[printSample(0),landscape,printSample(1),proof];

function shopView(c,w,h){
  // A perspective view into the shop beyond the glazed front.
  c.fillStyle='#b6ada1';c.fillRect(0,0,w,h);
  c.fillStyle='#d5cfc4';c.fillRect(0,h*.62,w,h*.38);
  c.fillStyle='#66665e';c.fillRect(w*.333,h*.37,w*.334,h*.25);
  const rand=randomStream(2379);
  for(let i=0;i<5;i++){
    const depth=Math.pow(.758,i);
    c.fillStyle='#fff4c5';c.fillRect(w*(.5-.244*depth),h*(.456-.395*depth),w*.488*depth,h*.043*depth);
    c.fillStyle='#897f6a';c.fillRect(0,h*(.517+.456*depth),w,h*.009*depth);
    for(const s of side){
      const x=w*(.5+s*.421*depth);
      c.fillStyle='#544a40';c.fillRect(x-w*.087*depth,h*(.5-.266*depth),w*.174*depth,h*.598*depth);
      for(let r=0;r<6;r++)for(let m=0;m<4;m++){
        c.fillStyle=['#986b49','#6d9998','#bab298','#b9695b','#ddd5c4'][Math.floor(rand()*5)];
        c.fillRect(x+w*(m*.041-.083)*depth,h*(.5+(.099*r-.257)*depth),w*.039*depth,h*.079*depth);
      }
    }
  }
}

function displayPrints(k,u,s,width,id){
  const {box,sign,plane}=k;
  const visible=width*.44;
  for(const sideSign of side){
    const idx=(s+1)+(sideSign+1)*.5;
    const art=prints[id===12?idx:(idx+2)%4];
    const x=u+sideSign*width*.254;
    box(x,1.894,-.302,visible,1.272,.084,'#3b424d');
    box(x,1.894,-.253,visible-.061,1.208,.02,'#e2dfd3');
    sign(x,1.895,-.232,visible-.211,1.093,art,{res:195});
  }
  if(s<0){
    box(u,1.03,-.293,1.16,.726,.42,'#d9d9ce');
    box(u,1.447,-.268,1.12,.131,.394,'#c3c6c3');
    box(u,1.543,-.241,1.198,.062,.462,'#f0efe6');
    box(u-.119,1.571,-.25,.642,.077,.306,'#b6bab8');
    plane(u-.177,1.328,-.073,.72,.172,'#263449');
    plane(u+.36,1.316,-.061,.19,.103,'#518ba2');
    for(let i=0;i<3;i++)plane(u,.879+.104*i,-.072,1.041,.012,'#838d95');
  }else for(let i=-3;i<=3;i++){
    const x=u+i*width*.129;
    box(x,.962,-.199,width*.116,.379,.104,i%2?'#d9e1db':'#a6b3b3',0,-.19);
    sign(x,.975,-.139,width*.113,.332,prints[(i+3)%4],{res:74,rx:-.19});
  }
}

function shopFront(k,x,width,id){
  const {box,plane,sign,local}=k;
  const [name,tag,brand,inkColor,accent]=SHOPS[id];
  const services=id===6?['文 具','本 册','画 材']:id===12?['照 相','冲 印','复 印']:['打 印','装 订','图 文'];
  const rand=randomStream(id*513),w=width-.96;
  local(x,0,1.07,0,()=>{
    box(0,1.55,-.711,w,3.12,.079,'#958f81');
    box(0,1.37,-.655,2.171,2.61,.031,'#494b49');
    box(0,1.34,-.626,1.821,2.59,.031,id===6?'#576865':'#767570');
    sign(0,1.297,-.591,2.135,2.429,shopView,{res:264});
    box(0,.029,-.281,2.143,.05,.646,'#aaa499');
    box(0,2.517,-.601,1.274,.037,.079,'#eee1bc');
    for(const s of side){
      box(s*(w*.5+.223),1.98,-.27,.448,4.1,.714,'#7b8385');
      sign(s*(w*.5+.223),1.93,.093,.447,3.857,panels(1,6,granite),{res:260});
      const shelfW=w/2-1.12,u=(w*.5-shelfW*.5)*s;
      box(u,1.334,-.487,shelfW-.089,2.27,.297,'#c3bcb3');
      if(id!==6)displayPrints(k,u,s,shelfW,id);
      else for(let i=1;i<5;i++){
        const y=.361+i*.397;
        box(u,y,-.286,shelfW-.066,.058,.391,'#756960');
        const n=13;
        for(let j=0;j<n;j++){
          const h=.174+rand()*.175, col=['#e19a56','#628398','#dfd3a4','#bb624b','#a5b598','#e6e7de'][Math.floor(rand()*6)];
          const x=u+shelfW*((j+.5)/n-.5);
          box(x,y+h/2+.018,-.267,shelfW/n-.035,h,.206,col);
          plane(x,y+h*.728,-.161,shelfW/n-.072,h*.097,'#e8e3cf');
          plane(x,y+h*.486,-.161,shelfW/n-.098,h*.129,'#6a7177');
        }
      }
      box(u,.55,.047,shelfW-.037,.385,.057,brand);
      sign(u,.543,.081,shelfW-.13,.352,services[s>0?2:0],{fg:inkColor,bg:null,tracking:.388,res:216});
      box(u,2.712,-.339,shelfW*.844,.065,.181,'#f8eac3');
    }
    glazing(k,w,2.906,0,'#354148',brand);
    box(0,3.413,.039,width-.134,1.008,.394,brand);
    for(const y of [2.956,3.918])box(0,y,.245,width-.127,.045,.078,alloy);
    sign(-w*.107,3.452,.249,w*.606,.782,name,{fg:inkColor,bg:null,tracking:.198,font:'SimHei',res:464});
    for(let i=0;i<2;i++){
      const u=w*(i?.351:-.432);
      box(u,3.453,.253,i?1.284:.678,i?.459:.609,.032,i?brand:accent);
      sign(u,3.451,.276,i?1.258:.598,i?.411:.538,i?tag:services[1].slice(0,1),{fg:inkColor,bg:null,res:176});
    }
    box(0,3.972,-.038,width,.097,1.071,'#6c7479');
    box(0,4.018,.489,width,.07,.077,'#909ba2');
    box(0,4.947,-.319,width-.11,1.781,.94,'#485465');
    for(let i=-2;i<=2;i++)windowBay(k,i*width*.188,4.918,.159,width*.169,1.366,(i+id)%4);
  });
}
function streetPlinth(k){
  const {box,sign,rect}=k;
  const x=27.729,w=30.658;
  box(x,3.504,-.486,w,7.041,1.648,slab);
  rect(x,.015,w,2.22,gateTop);
  shopFront(k,16.53,8.26,6);
  shopFront(k,25.5,9.68,12);
  shopFront(k,35.31,9.94,19);
  box(41.668,2.949,.63,2.773,5.90,.781,pier);
  sign(41.668,2.83,1.026,2.772,5.665,panels(4,10,ash),{res:343});
  for(let j=0;j<13;j++)box(41.671,.76+j*.172,1.05,2.351,.118,.075,steel,0,-.37);
  box(x,6.472,.012,w,1.475,2.17,pier);
  sign(x,6.472,1.104,w,1.475,panels(35,3,ash),{res:1184});
  box(x,7.184,.009,w+.012,.068,2.204,'#3e4854');
}

// One projecting screen serves a pair of rooms. Deep metal blades, with
// separate ties and returns, preserve the silhouette against the sky.
function screen(k,x,y,w,copper){
  const {box}=k;
  const metal=copper?'#c59c77':'#d3d5d0',edge=copper?'#987c61':'#929eab';
  box(x,y+.462,.194,w,.757,.314,copper?'#725849':'#576470');
  for(let i=0;i<5;i++)box(x,y+.129+i*.169,.621,w,.092,.292,metal,0,.158);
  const n=w>4?4:2;
  for(let i=0;i<=n;i++){
    const u=x+(w-.062)*(i/n-.5);
    box(u,y+.482,.483,.052,.836,.535,edge);
    box(u,y+.476,.766,.039,.841,.044,metal);
  }
  box(x,y+.912,.466,w+.022,.046,.675,metal);
}

// A single night-only mesh follows the actual glazing. The blue spandrels,
// downpipes and stone joints here are excluded from world.js's colour test.
function litPanes(k,panes){
  const xyz=[],rgb=[],ids=[],rand=randomStream(951);
  for(const {x,y,z,w,h,ux,uz,variant} of panes){
    if(variant!==5&&rand()<.552)continue;
    const count=variant>3?4:3,pitch=w/count;
    const light=variant===5?.473:.453+rand()*.379;
    const warmth=.274+.205*rand();
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*pitch;
      const curtain=variant===2&&i===2||variant===1&&i===2||variant===3&&!i;
      const tint=light*(curtain?.166:rand()<.147?.447:1);
      for(const [v,height] of [[-.123,.691],[.372,.202]]){
        const p=xyz.length/3;
        for(const a of side)for(const b of side){
          const du=u+a*(pitch*.5-w*.0135);
          const brightness=tint*(b===1?.934:.772);
          xyz.push(x+ux*du,y+(v+b*height*.5)*h,z+uz*du);
          rgb.push(brightness,brightness*.673,brightness*warmth);
        }
        ids.push(p,p+2,p+3,p+3,p+1,p);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(ids);
  const lights=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false}));
  lights.visible=false;k.add(lights);
  k.anim(()=>{lights.visible=k.night>.03;lights.material.opacity=k.night*.756});
}
function towerFront(k,rand,back){
  const {box,sign,plane}=k;
  const spans=back?[-16.682,-12.974,-5.558,1.858,9.274,16.69]:[-16.69,-9.274,-1.858,5.558,12.974,16.682];
  const center=gateTop+(roof-gateTop)/2;
  box(0,center,.025,33.8,roof-gateTop,.113,'#5782b5');
  for(let i=0;i<spans.length;i++){
    const u=spans[i],post=i===0||i===5?.98:.669;
    box(u,center,.208,post,roof-gateTop,.575,pier);
    sign(u,center,.499,post,roof-gateTop,panels(1,36,ash),{res:606});
    if(!i)continue;
    const mid=(spans[i-1]+u)/2,full=u-spans[i-1]>5;
    for(let f=0;f<9;f++){
      const y=gateTop+towerPitch*f;
      for(const offset of full?[-1.787,1.787]:[0]){
        windowBay(k,mid+offset,y+2.134,.142,2.534,1.621,Math.floor(rand()*4));
        if(rand()<.15)plane(mid+offset,y+1.389,.218,1.856,.057,'#8b9897');
      }
      if(full){
        box(mid,y+2.067,.176,.726,1.84,.209,slab);
        for(let m=0;m<7;m++)box(mid,y+1.356+.228*m,.315,.649,.113,.088,'#9da7aa',0,.19);
      }
      screen(k,mid,y,full?6.602:2.759,f%3===0);
    }
    if(full){
      box(mid,center,.419,.056,roof-gateTop,.077,'#9ca6a3');
      box(mid+.363,center,.289,.057,roof-gateTop,.056,'#73818a');
    }
  }
  for(let f=0;f<=9;f++)box(0,gateTop+f*towerPitch+.025,.197,34.29,.197,.47,slab);
}
function towerFlank(k,rand){
  const {box,sign,plane}=k;
  const center=(gateTop+roof)*.5,H=roof-gateTop;
  box(0,center,.07,31.824,H,.257,pier);
  for(const s of side){
    box(s*14.359,center,.249,3.223,H,.4,pier);
    sign(s*14.359,center,.451,3.219,H,panels(4,36,ash),{res:800});
    for(let f=0;f<9;f++){
      const y=gateTop+f*towerPitch;
      plane(s*13.752,y+1.832,.458,.694,.962,'#323d4a');
      plane(s*13.752,y+1.863,.465,.568,.744,'#445a68');
    }
  }
  for(let n=-3;n<=3;n++){
    const u=n*3.635;
    box(u,center,.212,3.136,H,.053,'#3a68b6');
    box(u+1.445,center,.329,.59,H,.221,'#2e5eb5');
    for(let f=0;f<9;f++){
      const y=gateTop+f*towerPitch;
      windowBay(k,u-.145,y+2.048,.318,2.35,1.742,Math.floor(rand()*4));
      box(u-.145,y+.607,.403,2.37,.847,.316,'#243948');
      for(let j=0;j<4;j++)box(u-.145,y+.291+.198*j,.574,2.392,.108,.169,j===3?'#afbdc3':'#91a2b0',0,.267);
      box(u-.145,y+.083,.356,2.826,.167,.673,'#6a7681');
      box(u+1.469,y+1.49,.513,.424,.071,.061,'#9caaac');
    }
    for(const v of [1.364,1.593])box(u+v,center,.466,.063,H,.087,'#647785');
    if(n>-3){
      box(u-1.842,center,.26,.389,H,.563,slab);
      sign(u-1.842,center,.545,.389,H,panels(1,36,ash),{res:562});
    }
  }
}

function gallery(k,length,count,offset){
  const {box,plane}=k;
  const pitch=(length-.545)/count;
  box(0,.149,0,length,.298,.64,slab);
  for(let i=0;i<=count;i++){
    const u=(i-count/2)*pitch;
    box(u,1.43,0,.424,2.86,.654,pier);
    if(i===count)break;
    for(let j=1;j<=8;j++)box(u+pitch*j/9,.806,-.148,.041,1.153,.043,steel);
    if((i+offset)%4===1){
      for(const t of side){
        const color=t<0?'#dedbcf':'#526c91';
        box(u+pitch*.5+t*.379,1.416,-.524,.613,.761,.041,color,.09);
        plane(u+pitch*.5+t*.379,1.18,-.49,.61,.078,'#7e8c9c');
      }
    }
  }
  for(const y of [.412,1.327])box(0,y,-.142,length,.068,.089,alloy);
  box(0,1.851,-.506,length,.044,.041,steel);
  box(0,2.693,.005,length,.374,.732,slab);
  box(0,2.897,.009,length+.192,.073,.927,'#333c46');
}

function roofPlant(k,x,y,z,compact=false){
  const {box,cyl}=k;
  box(x,y+1.39,z,6.07,2.78,5.242,'#c3c5be');
  box(x,y+2.757,z,6.34,.18,5.482,'#878f91');
  box(x-.761,y+1.17,z+2.651,1.37,2.347,.092,'#505c65');
  for(let i=0;i<(compact?2:4);i++){
    const u=x+4.688+i*1.958;
    box(u,y+.615,z,1.75,1.23,1.529,'#a7ada9');
    k.sign(u,y+.645,z+.77,1.501,.718,grille,{res:108});
    cyl(u,y+1.263,z,.621,.629,.095,'#68767e',11);
    cyl(u,y+1.312,z,.519,.514,.044,'#3e4a55',11);
    cyl(u,y+1.343,z,.162,.162,.091,alloy,8);
    box(u,y+.279,z-.99,1.975,.217,.217,'#a6b3b6');
  }
}
function towerBase(k){
  const {box,sign,level,local,rect}=k;
  rect(25,-17,36,32,roof);
  level(0,()=>{
    box(26.36,3.569,-17,33.28,7.338,32,'#69727a');
    for(const s of side){
      box(8.396,3.569,-17+s*9.46,2.792,7.338,13.08,'#777e80');
      local(25,0,-17+s*16,s>0?0:P,()=>{
        for(let j=-4;j<=4;j++)windowBay(k,j*3.823,4.879,.106,3.266,1.521,4);
      });
    }
    box(8.36,5.469,-17,2.716,3.5,6.02,'#7f8788');
    box(25,7.091,-17,36.012,.238,32.01,'#55606c');
    streetPlinth(k);
  });
  local(7,0,-17,-Q,()=>{
    level(0,()=>{
      sign(0,5.656,.011,31.984,2.967,panels(35,5,stone),{res:1000});
      box(0,6.958,.091,32.018,.248,.242,'#979b99');
      box(0,6.792,.123,32.018,.065,.341,'#bab8b0');
      for(const s of side){
        sign(s*9.468,2.354,.015,13.04,4.669,panels(14,8,stone),{res:550});
        box(s*9.461,.705,.014,13.064,1.362,.082,'#848686');
      }
      sign(0,3.964,.022,6.022,.456,panels(7,1,stone),{res:318});
    });
    for(const s of side){
      for(let j=0;j<4;j++){
        const u=s*(5.721+j*2.816);
        windowBay(k,u,1.753,.153,2.47,1.957,j%2?2:4);
        box(u,.374,.059,2.697,.685,.153,'#8b8c88');
        // Between the gatehouse and the rising footpath the sill follows grade.
      }
      box(s*3.41,1.966,.132,.784,3.934,.284,'#b6b5ae');
      sign(s*3.41,1.946,.279,.775,3.825,panels(1,7,stone),{res:324});
      box(s*3.412,1.579,.343,.502,.721,.091,frame);
      sign(s*3.412,1.579,.394,.482,.698,notices,{res:180});
      local(s*9.848,0,0,0,()=>canopy(k,11.738,1.407,3.096));
    }
    level(-17,()=>{
      lobby(k,'学生公寓',2.584,5.872,2.96);
      canopy(k,8.133,2.079,3.243,true);
    });
  });
}
function tower(k,rand){
  const {box,level,local}=k;
  towerBase(k);
  level(0,()=>{
    box(25.747,(gateTop+roof)*.5,-16.834,33.847,roof-gateTop,31.88,slab);
    box(25.747,roof-.027,-16.834,34.67,.237,32.825,'#909fa7');
    for(const s of side){
      local(25.747,0,-16.834+s*15.939,s>0?0:P,()=>towerFront(k,rand,s<0));
      local(25.747+s*16.92,0,-16.834,s*Q,()=>towerFlank(k,rand));
      local(25.747,roof,-16.834+s*16.057,s>0?0:P,()=>gallery(k,34.288,9,1));
      local(25.747+s*16.851,roof,-16.834,s*Q,()=>gallery(k,32.759,9,3));
    }
    roofPlant(k,18.117,roof+.085,-22.871);
    roofPlant(k,31.73,roof+.084,-11.515,true);
  });
}

// The kitchen exhausts return over the south eave. A separate pair of
// shallow pitched planes keeps the western roof edge parallel to the court.
function diningRoof(k,y){
  const {box,cyl}=k;
  for(const s of side){
    const slope=-s*.108;
    box(16+s*5.68,y+.667,-85,11.55,.205,41.841,'#48535d',0,0,slope);
    box(16+s*5.506,y+.006,-85,11.13,.606,41.246,'#bfc6c9');
    for(let j=0;j<21;j++)box(16+s*5.68,y+.79,-105.66+j*2.066,11.532,.05,.052,'#68757d',0,0,slope);
    box(16+s*11.392,y+.065,-85,.16,.261,41.948,'#343f4d');
    for(let j=0;j<10;j++)box(16+s*(j+.5)*1.11,y+.72-.058*j,-85,1.13,1.195-.116*j,40.96,'#657482');
  }
  box(16,y+1.322,-85,.386,.203,41.88,'#6b7780');
  for(const x of [19.52,21.17]){
    const height=y+2.341;
    box(x,height*.5+.518,-63.779,1.176,height-1.036,1.103,'#a6afb3');
    for(let i=0;i<13;i++)box(x,1.354+i*1.581,-63.779,1.272,.079,1.16,'#717c81');
    box(x,height-.273,-65.192,1.201,1.119,3.996,'#a2acb2');
    box(x,height-.394,-63.531,1.213,1.188,.999,'#a7b1b7',0,.737);
    cyl(x,height+.18,-63.88,.464,.464,.749,'#9aa4ad',10);
    cyl(x,height+.697,-63.88,.154,.736,.392,'#737e89',10);
    k.rect(x,-63.779,1.23,1.14,height);
  }
}
function lowFacade(k,rand,length,count,food,west,exhaust=false){
  const {box,sign}=k;
  const pitch=food?3.84:3.227,floors=food?5:6;
  const step=(length-.414)/count;
  for(let f=0;f<floors;f++){
    const y=f*pitch;
    if(west&&f===0)continue;
    box(0,y+.564,.021,length,1.084,.338,food&&f===1?slab:porcelain);
    box(0,y+1.078,.123,length,.087,.29,food&&f===1?slab:'#bbc2c4');
    box(0,y+.052,.057,length+.094,.152,.376,food&&f===1?frame:'#b3c0c3');
    for(let i=0;i<count;i++){
      const u=(i+.5-count*.5)*step;
      if(exhaust&&u>2&&u<6)continue;
      const full=food&&f===1,high=food?2.277:1.744;
      const v=full&&(i%4!==2)?5:food?4:Math.floor(rand()*4);
      windowBay(k,u,y+pitch-.336-high*.5,.142,step*(full?.662:.785),high,v);
      if(i){
        const x=u-step*.5;
        const h=pitch-1.1;
        if(full){
          box(x,y+pitch-h*.5,.168,step*.293,h,.352,indigo);
          sign(x,y+pitch-h*.5,.352,step*.28,h-.078,grille,{res:180});
        }else{
          box(x,y+pitch-h*.5,.235,.293,h,.519,'#a4613d');
          box(x-.128,y+pitch-h*.5,.471,.053,h,.124,'#cb8958');
        }
      }
      if(food&&f===2)sign(u,y+.559,.202,step-.037,.857,perforated,{res:166});
    }
  }
}
function lowBlock(k,rand,data,food){
  const [x,z,w,d]=data,{level,local,box,sign,rect,patch}=k;
  const pitch=food?3.84:3.227,H=pitch*(food?5:6),entry=food?6.08:3.655;
  const depth=food?2.644:3.516,X=x-w*.5;
  rect(x,z,w,d,H+.6);
  k.datum=z;
  level(z,()=>{
    box(x+depth/2,H/2-.164,z,w-depth,H+.328,d,indigo);
    box(X+depth*.5,H*.5+pitch*.5-.04,z,depth,H-pitch+.08,d,indigo);
    for(const s of side){
      const end=(d-entry)/2;
      box(X+depth*.5,pitch*.5-.182,z+s*(entry+end)*.5,depth,pitch+.364,end,food?indigo:'#959895');
      local(x,0,z+s*d/2,s>0?0:P,()=>lowFacade(k,rand,w,food?5:9,food,false,food&&s>0));
      local(x+s*w/2,0,z,s*Q,()=>lowFacade(k,rand,d,food?9:4,food,s<0));
    }
    if(food)diningRoof(k,H);
    else{
      box(x,H+.072,z,w+.56,.181,d+.579,porcelain);
      box(x,H+.416,z,w+.105,.628,d+.126,'#c5c9c8');
      box(x,H+.778,z,w+.238,.093,d+.263,'#d4d9d7');
      box(x,H+.84,z,w-.386,.132,d-.423,'#8c989e');
      roofPlant(k,x-4,H+.915,z);
    }
  });

  k.datum=null;
  local(X,0,z,-Q,()=>{
    const span=(d-entry)*.5;
    for(const s of side){
      const u=s*(entry+span)*.5;
      sign(u,pitch*.5,.012,span,pitch,panels(food?12:6,food?7:6,food?ash:granite),{res:food?594:367});
      box(u,.223,.039,span,.408,.128,'#666c71');
      if(food){
        for(let n=0;n<4;n++){
          const v=s*(entry*.5+(n+.5)*span*.25);
          windowBay(k,v,1.986,.134,span*.192,2.305,n%3?5:4);
          sign(v+s*span/8,1.956,.251,.75,2.718,grille,{res:210});
        }
      }else{
        box(s*2.388,1.516,.043,.704,.972,.107,frame);
        sign(s*2.388,1.515,.104,.645,.908,notices,{res:213});
        box(s*4.44,.219,.586,3.3,.411,.866,'#898b80');
        box(s*4.44,.449,.586,3.351,.071,.902,'#c5bfb1');
        k.rect(s*4.44,.586,3.34,.878,.913);
        k.shrub(s*4.44,.586,3.282,.843,.88,.448);
        for(let i=0;i<4;i++)box(s*(3.079+i*1.136),1.572,.019,.039,3.144,.045,'#999b99');
      }
    }
    if(food){
      level(z,()=>{
        lobby(k,'食堂 · 图书馆',depth-.12,entry,3.191,true);
        canopy(k,7.61,1.96,3.428);
      });
    }else{
      // The older dormitory is reached through a square opening in the wall.
      box(0,2.969,-.355,entry,.705,.722,'#9da2a2');
      sign(0,2.954,.014,entry,.68,panels(4,1,granite),{res:291});
      box(0,3.187,.154,d+.118,.127,.44,'#c6c8c8');
      box(0,3.255,.14,d+.107,.061,.542,'#919595');
      for(const s of side)box(s*(entry*.5-.056),1.308,-.446,.125,2.617,.948,'#717877');
      patch(0,-.544,entry,1.4,'#96998e',.037);
      local(0,0,-.985,0,()=>lobby(k,'学生宿舍',depth-1.09,entry-.222,2.626));
    }
  });
}

export function buildEast(k,blocks){
  const rand=randomStream(7219);
  const east=Object.create(k);
  east.panes=[];east.datum=0;
  tower(east,rand);
  lowBlock(east,rand,blocks[4],false);
  lowBlock(east,rand,blocks[5],true);
  litPanes(k,east.panes);
}
