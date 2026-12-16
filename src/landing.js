import {insignia} from './gate.js';
import {landingAt} from './terrain.js';
import {randomStream} from './kit.js';

const pi=Math.PI,half=pi/2;
const basalt='#63666a', china='#ecede9',cap='#cccec8',jade='#384d58',iron='#52626c';
export function buildLanding(k){
  museumDoor(k);coveredWalk(k);gardenSteps(k);
}

// South face of 笃实楼. The crest sits on-axis above the gallery.
export function crestWall(k,pane){
  const {box,beam,cyl,sign,local}=k;
  const frame='#636770',face='#72767b',seam='#474e58',inset='#4169a0';
  // Aligned to the 2025 orthophoto and the oblique 2026 view. The east
  // tower overlaps a small part of the end bay, above the through passage.
  local(-18.7,0,-44.51,0,()=>{
    const H=22.8,h0=3.718;
    // The wall encloses the east stair and office wing. Its return is
    // open at the corridor, on both sides of each floor slab.
    box(0,3.871,-.976,11.4,.351,1.998,frame);
    box(0,3.686,-.976,11.34,.023,1.914,'#a6a6a0');
    for(const v of [-1,0,1])cyl(v*3.29,3.644,-.914,.14,.154,.053,'#f1e2b1',16);
    // Three recessed bays with a wider central flight and two darker returns.
    for(let j=0;j<5;j++){
      const y=(1+j)*3.8;
      // A walkable extension of the teaching floor, with real sight lines
      // from the office threshold, through the blue bay and over Jueyuan.
      box(0,y-.075,-.982,11.329,.205,1.564,'#cfcac3');
      box(0,y+.024,-.998,10.783,.013,1.447,'#a9958d');
      box(0,y+.662,-.627,10.76,1.245,.135,'#e4dfcf');
      box(0,y+.128,-.706,10.545,.164,.039,'#6a7479');
      box(0,y+1.229,-.601,10.704,.114,.388,'#556069');
      box(0,y+3.531,-.668,10.673,.396,.377,'#ebeae1');
      box(0,y+.836,-.321,10.476,.891,.126,inset);
      box(0,y+.798,-.251,10.447,.703,.057,'#486fa5');
      for(const b of [-1,0,1]){
        const cx=b*3.46,span=b?2.504:4.071,n=b?3:5;
        for(let i=0;i<n;i++){
          let u=cx+((i+.5)/n-.5)*span;
          pane(u,y+2.327,-.535,span/n,2.177);
          box(u-.5*span/n,y+2.319,-.545,.045,2.212,.104,'#657482');
          if(i===n-1)box(u+.5*span/n,y+2.319,-.545,.045,2.212,.104,'#657482');
          if((i+j)%3===0){
            box(u-.397*span/n,y+1.962,-.611,.045,.164,.052,'#2d444e');
            box(u-.397*span/n+.043,y+1.951,-.646,.135,.025,.037,'#5f6c6f');
          }
        }
        box(cx,y+2.621,-.534,span,.056,.139,'#697886');
        box(cx,y+3.35,-.543,span,.069,.14,'#5d6872');
        box(cx,y+1.277,-.519,span,.102,.219,'#7c8389');
        if(!b)for(let v=-4;v<=4;v++)box(v*.412,y+1.848,-.407,.013,1.048,.01,'#48566b');
      }
      box(0,y+.178,-.173,10.287,.41,.306,frame);
      box(0,y+.342,-.025,10.319,.062,.122,seam);
      box(0,y+1.219,-.255,10.352,.086,.311,'#60748e');
      box(0,y+3.713,-.161,10.307,.167,.474,'#60646b');
      for(const s of [-1,1]){
        const u=s*3.562;
        box(u,y+1.133,-.083,1.079,.738,.509,'#c0beb7');
        box(u,y+1.139,.181,1.029,.701,.051,'#ddd9cd');
        cyl(u-.122,y+1.141,.213,.318,.318,.045,'#686d72',24,0,half);
        for(let v=-5;v<=5;v++)box(u-.122,y+1.141+v*.052,.241,.599,.015,.019,'#b5bab5');
        box(u+.356,y+1.338,.216,.182,.072,.014,j%2?'#427a91':'#a95647');
        beam(u-.502*s,y+1.006,-.107,u-.815*s,y+.962,-.243,.026,'#b7c4ce');
        for(const t of [-1,1]){
          const x=u+t*.343;
          beam(x,y+.746,-.228,x,y+.746,.184,.022,'#5f6369',5);
          beam(x,y+.529,-.228,x,y+.746,.134,.022,'#606865',5);
        }
      }
    }
    const mid=(h0+H)/2;
    for(const s of [-1,1]){
      box(s*5.197,mid,-.561,1.007,H-h0,1.168,frame);
      box(s*5.201,mid,.031,.991,H-h0,.057,face);
      box(s*2.112,mid,-.304,.496,H-h0,.787,'#6d7080');
      box(s*2.112,mid,-.708,.48,H-h0,.036,'#e8e9df');
      box(s*5.132,mid,-1.161,1.055,H-h0,.063,'#e5e5dc');
      box(s*2.112,mid,.097,.469,H-h0,.057,'#70757b');
      for(let i=0;i<15;i++){
        const h=4.22+i*1.223;
        box(s*5.203,h,.063,.998,.015,.009,'#5e6069');
        box(s*2.112,h,.127,.469,.014,.007,'#5b6166');
      }
      const x=5.642*s;
      if(s>0)box(x,mid,-6.775,.156,H-h0,13.613,'#747983');
      else box(x,mid,-9.228,.156,H-h0,8.497,frame);
      if(s>0)for(let i=0;i<10;i++)box(x+s*.08,mid,-.783-1.332*i,.008,H-h0,.012,'#656872');
      if(s>0)for(let i=0;i<15;i++)box(x+s*.078,4.22+i*1.223,-6.751,.008,.014,13.548,'#64666e');
    }
    box(-5.719,mid,-1.472,.433,H-h0,.838,'#4774a5');
    box(-5.628,mid,-.962,.258,H-h0,.194,'#486ea7');
    box(0,H-.632,-.694,11.454,1.679,1.558,face);
    for(let i=-5;i<=5;i++)box(i*.951,H-.633,.095,.012,1.668,.014,'#61666d');
    box(0,H+.238,-6.737,11.566,.221,13.712,'#868b8d');
    box(0,H+.373,-6.731,11.305,.072,13.4,'#474852');
    for(const s of [-1,1]){
      box(0,H+.57,-6.721+s*6.755,11.426,.452,.112,frame);
      box(s*5.694,H+.57,-6.735,.127,.452,13.419,frame);
    }
    const cx=.228,y=25.431;
    local(cx,0,-4.657,0,()=>{
      box(0,y,0,7.89,4.46,6.495,'#636773');
      box(0,y,3.283,7.924,4.487,.101,'#777985');
      const grid=-.358;
      box(grid,y,3.362,3.915,4.491,.109,'#383e49');
      for(let n=-5;n<=5;n++)box(grid+n*.354,y,3.471,.234,4.47,.213,'#81828a');
      for(const x of [-3.91,-2.834,2.791,3.871])box(x,y,3.341,.017,4.438,.023,'#5c5e67');
      cyl(grid,y+.016,3.614,1.459,1.459,.218,'#292f45',76,0,half);
      sign(grid,y+.016,3.736,2.852,2.852,insignia,{bg:null,res:546});
      box(0,y+2.296,0,7.995,.134,6.591,'#74777e');
      cyl(.119,y+2.442,.043,2.911,2.928,.202,'#454b55',72);
      for(let i=0;i<5;i++){
        const r=2.92-i*.023;
        cyl(.119,y+2.485+.121*i,.043,r,r,.098,i%2?'#858786':'#63666d',72);
      }
      cyl(.119,30.328,.043,.041,.067,4.091,'#adb0b2',12);
      cyl(.119,32.423,.043,.089,.09,.121,'#8f9394',12);
      for(let i=0;i<3;i++)beam(.119,29,.043,.119+Math.cos(i*2.094)*1.061,28.435,.043+Math.sin(i*2.094)*1.061,.013,'#afb3b6',6);
    });
  });
  dushiEast(k);
}

// Recessed stone joints, backed tablets and the covered walk at the foot
// of Dushi's east gable. The stagger and proportions follow the avenue
// photograph. The building itself carries the tablets and their collision.
function dushiEast(k){
  const {local,box,sign,cyl}=k;
  local(-13,0,-52,half,()=>{
    box(0,1.75,-.11,12.013,4.1,.209,'#ebeae3');
    box(0,1.31,.031,12.061,3.314,.106,'#edede5');
    box(0,.157,.073,12.068,.375,.082,'#aca9a1');
    box(0,4.763,.025,12.061,3.59,.108,'#b4b4b6');
    for(let i=-5;i<=5;i++){
      box(i*1.082,1.61,.085,.009,2.7,.006,'#c2c2bd');
      box(i*1.082,4.765,.081,.008,3.546,.006,'#a5a6a7');
    }
    for(let j=0;j<5;j++)box(0,.344+j*.652,.087,12.067,.012,.009,'#c4c3be');
    for(let j=0;j<=6;j++)box(0,2.968+j*.598,.082,12.067,.013,.011,'#81848a');
    box(0,6.562,.028,12.083,.061,.151,'#777a80');
    for(const [row,value] of ['爱生活善求知','忧天下有作为'].entries()){
      for(const [i,c] of Array.from(value).entries()){
        const x=.318+(i-2.5)*1.175+(i<3?-.307:.307)+(row-.5)*1.175;
        const y=4.732-row*1.201;
        box(x,y-.046,.114,.989,1.051,.089,'#575b5e');
        box(x,y,.183,1.04,1.022,.105,'#182527');
        sign(x,y,.24,1.016,1.001,c,{bg:'#192728',fg:'#81c19a',font:'STXingkai',pad:.102,weight:500,border:'#324541',res:168});
        for(const s of [-1,1])for(const d of [-1,1])cyl(x+s*.463,y+d*.448,.247,.015,.015,.012,'#a9b8b1',6,0,half);
      }
    }
    box(-5.841,3.052,.109,.267,6.978,.162,'#82848a');
    box(-5.843,3.052,.189,.278,6.978,.032,'#93979b');
    for(const s of [-1,1]){
      const u=s*5.986;
      box(u,14.673,.045,.142,16.271,.148,'#70747f');
      box(u,14.653,.125,.092,16.261,.022,'#81848b');
    }
  });
}
function museumDoor(k){
  const {box,sign,rect,local}=k;
  k.level(-10.21,()=>local(-10.023,0,-10.21,half,()=>{
    box(0,1.87,.025,6.886,3.781,.118,'#e0e4e2');
    box(-.337,1.721,.102,4.223,3.353,.084,'#192d3b');
    for(const s of [-1,1]){
      const x=s>0?1.441:-1.83;
      const w=s>0?.798:1.55;
      box(x,1.681,.162,w-.041,3.224,.055,'#5a788a');
      box(x,2.568,.199,w,.061,.07,'#303e4c');
      box(x,.397,.206,w,.687,.052,'#6a7e82');
      box(x,1.682,.208,.062,3.25,.055,'#2d3d4c');
      box(s*1.027,1.689,.291,.113,3.325,.241,'#354453');
      box(s*.494,1.273,.196,.933,2.459,.092,'#314354');
      box(s*.488,1.314,.264,.858,2.238,.064,'#486574');
      box(s*.087,1.368,.338,.03,.764,.041,'#e0e1d7');
      box(s*.498,1.306,.31,.94,.055,.038,'#c3d0c9');
    }
    box(0,2.933,.258,2.045,.872,.226,'#242d3a');
    sign(0,2.933,.381,1.983,.789,(c,w,h)=>{
      c.fillStyle='#26384b';c.fillRect(0,0,w,h);
      c.fillStyle='#edf3ee';c.textAlign='center';c.textBaseline='middle';
      c.font='bold '+h*.327+'px "STXingkai","KaiTi"';
      c.fillText('长郡中学校史馆',w*.5,h*.392,w*.923);
      c.font='bold '+h*.101+'px Arial';c.fillText('HISTORY MUSEUM OF CHANGJUN HIGH SCHOOL',w*.5,h*.752,w*.925);
    },{res:520});
    box(0,3.692,1.037,7.26,.176,2.508,'#58616a');
    box(0,3.807,1.078,7.266,.17,2.53,'#696e76');
    for(let i=-3;i<=3;i++)box(i*1.087,3.586,.916,.06,.116,2.27,'#aeb9b6');
    for(let i of [-1,1]){
      box(i*3.165,1.777,1.317,.318,3.62,.351,'#697075');
      box(i*3.165,.323,1.317,.352,.649,.38,'#4a5360');rect(i*3.165,1.317,.312,.343,3.719);
    }
    rect(0,.261,5.177,.257,3.382);
    box(0,.009,.699,6.315,.056,1.743,'#bfbcb2');
  }));
  for(let s of [-1,1]) {
    const x=-10.319+s*1.037;
    box(x,3.654,-17.518,.337,.28,7.693,'#586374');
    for(let z of [-15.108,-20.631]){
      box(x,1.824,z,.361,3.79,.362,'#596372');
      rect(x,z,.361,.362,3.71);
    }
  }
  box(-10.32,3.848,-17.676,2.648,.227,8.106,'#7e888d');
  for(let i=0;i<11;i++)box(-10.29,3.669,-14.012-i*.739,2.328,.115,.081,'#98a3a1');
}
// Follow the uphill paving from the museum canopy to the corner of Dushi.
// The final beam turns west into the ground-floor passage below the crest.
function coveredWalk(k){
  const {box,rect,cyl,beam}=k;
  const nodes=[[-10.32,-21.62],[-12.644,-25.77],[-12.644,-30.613],[-12.644,-35.452],[-12.644,-40.217],[-12.644,-44.624]];
  for(let a=1;a<nodes.length;a++){
    const [x,z]=nodes[a], [px,pz]=nodes[a-1];
    const yaw=Math.atan2(x-px,z-pz)-Math.PI, len=Math.hypot(x-px,z-pz);
    k.local((px+x)/2,0,(pz+z)/2,yaw,()=>{
      const overlap=a<3?.813:.026;
      box(0,3.827,0,2.665,.156,len+overlap,'#80878b');
      box(0,3.682,0,2.497,.157,len+overlap,'#d6d8d5');
      for(const s of [-1,1]){
        box(1.258*s,3.657,0,.156,.529,len+overlap,'#656a73');
        box(1.337*s,3.893,0,.036,.057,len+overlap,'#9eaaac');
        box(1.335*s,3.439,0,.031,.077,len+overlap,'#525865');
        box(.821*s,3.563,0,.074,.106,len+overlap,'#9da4a5');
      }
      for(let i=-3;i<=3;i++)box(0,3.596,i*len/7,2.353,.021,.012,'#a1a3a2');
      box(0,3.538,0,.729,.073,.279,'#a6adae');
      k.lamp(0,3.496,0,.687,.03,.235,'#fff1d8');
      k.ground('stone',0,0,2.799,len+.008,.029);
    });
    // Cantilevers leave the walk open towards the garden.
    const X=x+1.052;
    box(X,1.773,z,.369,3.689,.375,'#797c81');
    box(X,1.59,z,.398,2.611,.403,'#8f9395');
    box(X,.184,z,.437,.481,.432,'#4b5358');
    box(X,3.273,z,.451,.281,.469,'#686e75');
    for(let j=0;j<6;j++)box(X, .512+j*.47,z,.401,.013,.406,'#676b70');
    rect(X,z,.412,.427,3.767);
    box(x,3.48,z,2.456,.194,.172,'#838c91');
    beam(X,3.172,z,X-1.449,3.477,z,.059,'#697178');
  }
  box(-13.212,3.684,-45.283,3.677,.372,1.477,'#69727a');
  box(-13.212,3.892,-45.28,3.689,.064,1.495,'#939da1');
}
function bed(k,x,z,w,d,h,type,rand){
  const {box,rect,shrub}=k;
  box(x,h/2-.016,z,w,h,d,'#a09c8c');box(x,h-.017,z,w+.063,.086,d+.062,'#d3c9b1');
  box(x,h+.015,z,w-.306,.055,d-.302,'#6f5543');
  rect(x,z,w,d,h+.388);
  for(const side of [-1,1]){
    for(let i=1;i<d;i++)box(x+side*w*.5,h*.5,z-d/2+i,.012,h-.084,.019,'#857c74');
    for(let i=1;i<w;i++)box(x-w/2+i,h*.5,z+side*d*.5,.012,h-.084,.019,'#857c74');
  }
  const rows=Math.max(1,Math.floor(d/1.34));
  for(let i=0;i<rows;i++){
    const dz=z+(i+.5-rows/2)*d/rows,cl=type?(i%3===2?2:1):(i%4?0:2);
    shrub(x+.041*(rand()-.5),dz,w-.354,Math.max(.589,(d-.077)/rows-.229),.376+rand()*.223,h+.056,cl);
  }
}
// The north door of the through passage looks along this flight, then out
// into the tree belt on the southern edge of the two basketball courts.
function gardenSteps(k){
  const {box,rect,local,beam,sign,ground,tree,shrub}=k;
  const rng=randomStream(92614);
  const linear=(l,r,a,b)=>Math.max(0,Math.min(1,(l-r)/(a-b)));
  local(-17,0,0,0,()=>{
    box(0,-.048,-58.757,5.883,.173,1.521,'#aaaaa0');
    ground('stone',0,-58.761,5.886,1.52,.041);
    for(let i=0;i<4;i++){
      const f=59.52+i*.404,top=landingAt(-f-.022);
      box(0,top/2,-f-.204,5.884,top,.406,i%2?'#918f87':'#a39e94');
      box(0,top-.023,-f-.192,5.912,.049,.424,'#d0c9b9');
      ground('stone',0,-f-.201,5.905,.392,top+.0036);
      for(let j=0;j<3;j++)box(0,top+.004,-f-.057-j*.025,5.889,.008,.013,'#625e5c');
      for(let n=-3;n<=3;n++)box((n+.5)*.815,top-.064,-f+.002,.012,.105,.011,'#8b827a');
    }
    box(0,.249,-61.693,5.884,.504,1.181,'#a0998c');
    ground('stone',0,-61.713,5.887,1.136,.51);
    const paving=(c,w,h)=>{
      c.fillStyle='#8e8b84';c.fillRect(0,0,w,h);
      for(let j=0;j<6;j++){
        for(let i=-1;i<6;i++){
          let X=(i+.5*(j%2))*w/6,Y=j*h/6;
          const L=189+Math.floor(rng()*12);
          c.fillStyle='rgb('+(L+2)+','+L+','+(L-9)+')';c.fillRect(X+.7,Y+.9,w/6-1.55,h/6-1.75);
          c.fillStyle='#e0ded4';c.fillRect(X+.7,Y+.9,w/6-1.55,1.022);
        }
      }
      c.fillStyle='#b0aa9e';
      for(let i=0;i<5000;i++)c.fillRect(rng()*w,rng()*h,rng()*1.94+.78,1.18);
    };
    const angle=Math.atan(-.479/(74.7-62.28));
    const length=12.42/4;
    for(let j=0;j<4;j++){
      const zz=-62.28-length*(j+.5),y=landingAt(zz);
      box(0,y-.313,zz,5.891,.621,length+.012,'#9e9a8b',0,angle);
      sign(0,y+.004,zz,5.885,length+.004,paving,{res:464,rx:-half+angle});
    }
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const z=-62.28-length*(j+.5),y=landingAt(z);
        box(s*2.785,y+.013,z,.185,.044,length+.007,'#81837c',0,angle);
      }
      for(let j=0;j<2;j++){
        const z=-59.47-j*1.774;
        box(2.81*s,.553+j*.454,z,.062,1.016,.064,iron);
        box(2.81*s,.106+j*.465,z,.12,.137,.132,basalt);
      }
      beam(2.808*s,1.054,-59.353,2.808*s,1.507,-61.228,.031,'#adb5b4',10);
      beam(2.808*s,1.507,-61.228,2.808*s,1.507,-61.74,.031,'#acb5b3',10);
      beam(2.808*s,1.054,-59.353,2.808*s,1.054,-58.937,.031,'#acb5b3',10);
      rect(s*2.812,-60.44,.097,2.711,1.29);
    }
  });
  for(const side of [-1,1]){
    const along=-17+side*4.808;
    bed(k,along,-65.59,3.656,11.777,.457,side>0,rng);
    bed(k,along,-73.91,3.656,3.614,.237,side<0,rng);
    tree(along+side*.403,-70.72,11.06+(side<0?.91:0),side<0?2:0);
    if(side<0)tree(along+.211,-62.641,10.993,0);
    for(let j=0;j<3;j++){
      const u=-17+side*3.261,z=-61.62-3.429*j;
      shrub(u,z,.74,1.96,.56,.494,j===1?2:1);
    }
  }
  for(let i=0;i<5;i++){
    const x=-32.005-i*3.194;
    shrub(x,-77.231,3.134,1.244,.712,.083,i%3===1?2:0);
    if(i%2===0)tree(x-.414,-77.28,9.017+1.27*rng(),i%3);
  }
  for(let x of [-38.305,-17.49]){
    const width=x<-25?15.83:13.98;
    box(x,.155,-78.837,width,.293,.489,'#aa9d87');
    box(x,.312,-78.837,width+.058,.062,.537,'#d5c9af');
    rect(x,-78.837,width,.498,.347);
    shrub(x,-78.084,width,1.057,.577,.041,0);
  }
}
