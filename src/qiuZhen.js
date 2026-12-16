// Courtyard elevation. Its entrance and the bridge share one axis. The
// granite on the first storey, recessed doors, grille and blue bays above
// are separate depths, so they read from the garden paths as well as the bridge.
import {randomStream} from './kit.js';
import {scienceSteps,archDoor} from './gardenHeight.js';
const pi=Math.PI,H=3.47;
const silver='#8a969c', ash='#a1a5a6', white='#edeeec';
const dark='#394149',blue='#446a9c',top='#c6cdd0';
function stoneLayer(c,w,h) {
  const rng=randomStream(190429);
  c.fillStyle='#7f807b';c.fillRect(0,0,w,h);
  const t=w/5,b=h/5;
  for(let j=0;j<5;j++){
    for(let i=-1;i<5;i++){
      const x=t*i+t*.5*(j%2),y=j*b;
      const l=132+Math.ceil(rng()*61),beige=rng()>.33?10:0;
      c.fillStyle='rgb('+(l+beige)+','+(l+2)+','+(l+4-beige)+')';c.fillRect(x+1,y+1,t-2,b-2);
      c.fillStyle='rgba(234,233,223,.59)';c.fillRect(x+1,y+1,t-2,1.15);
      c.fillStyle='rgba(24,24,30,.21)';c.fillRect(x+1,y+b-2,t-2,1.5);
      for(let p=0;p<330;p++){
        c.fillStyle=p%3?'rgba(253,245,231,.18)':'rgba(74,73,80,.17)';
        c.fillRect(x+rng()*t,y+rng()*b,1.5+rng()*4,1+rng()*1.5);
      }
    }
  }
}
function treeGlass(n,upper=false,door=false) {
  return (c,w,h)=>{
    const rng=randomStream(71109+n),g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,upper?'#516e89':'#142130');g.addColorStop(.22,upper?'#56728d':'#1d2b33');
    g.addColorStop(.58,upper?'#495f72':'#344246');g.addColorStop(.86,upper?'#4a6a81':'#42494c');g.addColorStop(1,upper?'#436075':'#263038');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    if(upper){
      if(n%2===0){
        const start=n%4===2?w*.65:0,lim=n%4===0?w*.53:w;
        for(let x=start;x<lim;x+=2.1){
          const t=(x-start)/w;
          const a=(1+.28*Math.sin(t*170+.5*Math.sin(t*37))+.1*Math.cos(t*280));
          c.fillStyle='rgba(181,186,183,'+a*.47+')';c.fillRect(x,0,2.12,h);
        }
      }
      for(let i=0;i<6;i++) {
        c.fillStyle='rgba(198,225,254,.053)'; c.fillRect(i*w/6,0,w/6-2,h);
        c.fillStyle='rgba(28,48,69,.17)'; c.fillRect(i*w/6,0,.75,h);
      }
      c.fillStyle='rgba(37,54,76,.38)'; c.fillRect(0,0,w,h*.053);
      if(n===1){c.fillStyle='#d0d4c7';c.fillRect(.34*w,.28*h,.45*w,h*.022)}
      return;
    }
    for(let i=0;i<4;i++) {
      c.fillStyle='rgba(146,170,172,.105)';c.fillRect((i+.1)*w/4,.22*h,.225*w,.51*h);
      c.fillStyle='rgba(8,12,19,.31)';c.fillRect((i+.05)*w/4,.66*h,.248*w,.125*h);
    }
    for(let i=0;i<2;i++){
      const u=(rng()*w*.79+w*.09);
      c.strokeStyle='rgba(21,30,30,.52)';c.lineWidth=5;
      c.beginPath();c.moveTo(u,.85*h);c.lineTo(u-w*.04,.54*h);c.lineTo(u-.21*w,.13*h);c.stroke();
      c.beginPath();c.moveTo(u-w*.04,.54*h);c.lineTo(u+.22*w,.265*h);c.stroke();
      for(let b=0;b<14;b++){
        const x=u+(rng()-.5)*w*.99,y=(rng()*.55+.11)*h;
        for(let j=0;j<82;j++) {
          const q=rng()*pi*2,r=rng()*h*.168;
          const hue=26+Math.ceil(rng()*34);
          c.fillStyle='rgba('+(hue-7)+','+(hue+12)+','+(hue-2)+',.39)';
          c.beginPath();c.ellipse(x+r*Math.cos(q),y+r*Math.sin(q),rng()*8+1,rng()*4+.3,q,0,pi*2);c.fill();
        }
      }
    }
    c.fillStyle='rgba(215,223,199,.23)';c.fillRect(0,h*.751,w,.009*h);
    if(door){
      c.fillStyle='rgba(24,23,28,.37)';c.fillRect(0,0,w,h);
      c.fillStyle='rgba(238,221,186,.55)';c.fillRect(.09*w,.107*h,w*.35,.009*h);
      c.fillStyle='rgba(238,221,186,.18)';c.fillRect(.09*w,.107*h,w*.35,.022*h);
    }
    for(let i=0;i<6;i++){
      c.fillStyle='rgba(186,203,203,.066)';c.fillRect(i*w/6,0,w/6-.7,h);
    }
  };
}
const views=[0,1,2,3].map(n=>treeGlass(n)),upViews=[0,1,2,3,4].map(n=>treeGlass(n,true)),porch=treeGlass(8,false,true);
function grille(c,w,h){
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#1d2c40');bg.addColorStop(1,'#4f6272');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
    c.fillStyle=i%2?'#414f66':'#526177';c.fillRect(i*.25*w,.298*h,.242*w,.681*h);
    c.fillStyle='#869196';c.fillRect(i*.25*w,.07*h,.012*w,.93*h);
  }
  c.lineWidth=.012*h;c.strokeStyle='#bec9ce';c.lineJoin='round';
  for(let i=0;i<10;i++){
    const u=w*(i+.5)/10;
    c.beginPath();c.moveTo(u,h*.23);
    c.bezierCurveTo(u,h*.171,u-w*.058,h*.105,u-w*.05,h*.057);
    c.quadraticCurveTo(u-w*.029,-h*.004,u,h*.06);
    c.quadraticCurveTo(u+w*.026,-h*.004,u+w*.05,h*.057);
    c.bezierCurveTo(u+w*.057,h*.105,u,h*.171,u,h*.23);c.stroke();
  }
  for(let i=0;i<30;i++){
    const x=w*(i+.5)/30,y=i%3===1?0:h*.215;
    c.fillStyle='#414651';c.fillRect(x+2,y,.011*h,h);
    c.fillStyle='#b4bdc0';c.fillRect(x,y,.015*h,h);
    c.fillStyle='#d6dbdf';c.fillRect(x,y,.0065*h,h);
  }
  for(const v of [.165,.22,.33,.67,.97]){
    c.fillStyle='#3e4758';c.fillRect(0,h*v+2,w,.018*h);
    c.fillStyle='#aebbc2';c.fillRect(0,h*v,w,.012*h);
  }
}
function acFan(c,w,h) {
  c.fillStyle='#ebe9e1';c.fillRect(0,0,w,h);
  const cx=w*.346,cy=h*.5;
  c.fillStyle='#3d4953';c.beginPath();c.arc(cx,cy,h*.441,0,pi*2);c.fill();
  for(let i=0;i<5;i++){
    c.fillStyle='#747a79';c.beginPath();c.ellipse(cx+.208*h*Math.cos(i*1.257),cy+.208*h*Math.sin(i*1.257),h*.213,h*.091,i*1.257+.472,0,pi*2);c.fill();
  }
  c.strokeStyle='#abadab';c.lineWidth=h*.012;
  for(let i=0;i<11;i++){c.beginPath();c.arc(cx,cy,(i+1)*h*.04,0,pi*2);c.stroke()}
  c.fillStyle='#aaaead';c.beginPath();c.arc(cx,cy,h*.066,0,pi*2);c.fill();
  c.fillStyle='#3a83a0';c.fillRect(w*.699,h*.14,w*.235,h*.069);
  c.fillStyle='#db6746';c.fillRect(w*.687,h*.14,w*.022,h*.069);
  for(let j=0;j<7;j++){c.fillStyle='#b9bcba';c.fillRect(w*.735,h*(.68+.033*j),w*.174,.013*h)}
}
function vent(k,u,y,z,caged=true) {
  const {box,sign,beam}=k;
  box(u,y,z,.99,.637,.396,'#cfcec5');
  sign(u,y,z+.205,.983,.625,acFan,{res:288});
  for(let s of [-1,1]) {
    box(u+s*.36,y-.361,z,.052,.065,.528,'#7e919d');
    beam(u+s*.36,y-.576,z-.173,u+s*.36,y-.388,z+.147,.02,silver);
  }
  if(!caged)return;
  for(let side of [-1,1]){
    box(u+.603*side,y,z+.089,.046,.854,.698,'#9fabb1');
    box(u,y+.427*side,z+.085,1.206,.048,.684,top);
  }
  for(let i=0;i<10;i++)box(u,y-.363+i*.081,z+.442,1.234,.04,.083,'#a9b4b8',0,-.32);
}
function masonry(k,l,r,y,h,z) {
  const span=r-l,n=Math.max(1,Math.round(span/2.85));
  k.box((l+r)/2,y+h/2,z-.22,span,h,.44,'#aba99f');
  const m=Math.max(1,Math.round(h/1.653));
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)
    k.sign(l+(i+.5)*span/n,y+(j+.5)*h/m,z+.006,span/n,h/m,stoneLayer,{res:312});
}
function windows(k,left,right,unit){
  const {box,sign,rect,cyl}=k;
  const L=right-left,n=Math.round(L/unit),w=L/n;
  masonry(k,left,right,.103,.735,.641);
  masonry(k,left,right,2.718,H-2.718,.641);
  box(.5*(left+right),.065,.319,L,.13,.65,'#75756e');
  rect(.5*(left+right),.305,L,.614,3.43);
  for(let i=0;i<n;i++){
    const u=left+i*w+w*.5,v=w*.691;
    masonry(k,u-w/2,u-v/2,.838,1.88,.641);
    masonry(k,u+v/2,u+w/2,.838,1.88,.641);
    box(u,1.779,.242,v,1.881,.481,'#3c4344');
    sign(u,1.791,.485,v-.081,1.787,views[i%4],{res:384});
    for(const a of [-1,1]){
      box(u+a*v*.5,1.793,.563,.081,1.908,.2,'#8e918b');
      box(u+a*v*.169,1.783,.523,.049,1.829,.068,'#696e74');
    }
    box(u,2.32,.522,v,.059,.082,'#727877');
    box(u,.839,.577,v+.183,.112,.481,'#dad8cb');
    box(u,2.718,.497,v+.07,.05,.29,'#7a7c79');
    if(i===3&&left===-10){
      vent(k,u-.2,.443,.883,false);rect(u-.2,.884,1.03,.406,.77);
      cyl(u-v*.63,2.319,.694,.213,.213,.09,'#606364',28,0,pi/2);
      for(let j=-2;j<=2;j++)box(u-v*.63,2.319+j*.07,.747,.353,.024,.034,'#979892');
    }
  }
}
function lantern(k,x,z){
  const {box,cyl}=k;
  cyl(x,1.013,z,.042,.049,2.011,'#444841',8);
  cyl(x,.172,z,.081,.118,.331,'#454944',8);
  box(x,2.069,z,.557,.698,.152,'#394543');
  box(x,2.069,z+.082,.464,.611,.023,'#f2f4eb');
  box(x,2.069,z+.097,.383,.542,.019,'#aec3c2');
  box(x,2.069,z+.11,.361,.519,.012,'#edf2ea');
  box(x,2.436,z,.615,.069,.223,'#626b64');
}

function entry(k){
  const {box,beam,rect,sign,cyl,ground}=k;
  for(const [i,{edge:front,y:h,half:a}] of scienceSteps.entries()){
    const width=2*a;
    box(0,h-.075,front/2,width,.15,front,i===1?'#aaa9a1':'#b4b3aa');
    ground('stone',0,front*.5,width-.008,front-.003,h+.002);
    box(0,h-.021,front,width+.026,.039,.041,'#d6d3c8');
    box(0,h-.055,front+.004,width,.015,.015,'#787774');
    for(let j=-3;j<=3;j++){
      const x=j*.792;
      box(x,h-.077,front+.006,.007,.128,.014,'#848685');
      box(x,h+.005,front-.182,.007,.006,.35,'#867e79');
    }
    for(let n=0;n<3;n++)box(0,h+.007,front-.066-.028*n,width-.236,.008,.009,'#8c8b86');
  }
  for(const side of [-1,1]){
    for(let j=0;j<2;j++)box(side*(1.16+j*1.326),.449,1.257,.008,.005,1.837,'#a19f96');
    box(side*3.15,.212,1.573,.186,.424,2.497,'#96958b');
    box(side*3.15,.443,1.573,.214,.058,2.53,'#cfcec3');
    rect(side*3.15,1.573,.182,2.49,.53);
    box(side*1.312,.451,.879,2.09,.016,.433,'#787a72');
    for(let j=0;j<9;j++)box(side*1.312,.461,.69+.047*j,2.088,.006,.016,'#a29e95');
  }
  // The windows and the portal are set behind an oversailing slab.
  box(0,3.404,.926,10.98,.174,1.85,'#797d7c');
  box(0,3.305,.917,10.836,.043,1.809,'#a4a8a5');
  for(let j=-4;j<=4;j++){
    box(j*1.116,3.281,.938,.016,.026,1.818,'#797f80');
    if(!(j%2))cyl(j*1.116,3.274,1.47,.116,.121,.044,'#f9efcc',18);
  }
  box(0,1.877,.143,6.307,2.882,.261,'#3a4144');rect(0,.159,6.32,.382,3.36);
  for(const s of [-1,1]){
    const x=s*1.322;
    box(x,1.848,.308,2.238,2.778,.117,'#383b42');
    sign(x,1.696,.38,2.13,2.434,porch,{res:432});
    for(const v of [-1,1]){
      const m=x+v*.358;
      box(m,1.469,.412,.032,2.035,.09,'#a2a8a5');
      const u=x+v*.365;
      box(m+v*.17,1.463,.477,.087,1.994,.089,'#6c7478');
      box(u,1.52,.491,.674,.116,.025,'#b9d1d2');
    }
    for(let j=-2;j<=2;j++){
      const u=x+j*.454;
      box(u,1.447,.463,.041,1.989,.088,'#969d9e');
      if(Math.abs(j)===1)box(u,2.704,.437,.052,.44,.116,'#717a7d');
    }
    for(let v of [-1,1]) {
      const u=x+v*.094;
      for(let y of [1.268,1.821])beam(u,y,.501,u,y,.587,.018,'#babdb7',8);
      beam(u,1.222,.59,u,1.886,.59,.018,'#caccc8',10);
      box(x+v*.223,.548,.483,.424,.102,.054,'#9fa4a4');
      box(x+v*.226,1.517,.51,.39,.116,.045,'#c5d5d4');
    }
    for(const y of [.461,2.431,2.98])box(x,y,.419,2.44,.061,.198,'#999f9e');
    box(s*2.69,1.849,.683,.598,2.818,1.007,'#787975');
    box(s*2.69,1.817,1.204,.605,2.888,.062,'#9e9f98');
    box(s*2.69,.747,1.247,.613,.586,.061,'#777c7c');
    rect(s*2.69,.691,.604,1.078,3.34);
    for(let j=1;j<6;j++)box(2.69*s,.445+.462*j,1.239,.606,.015,.013,'#777775');
    masonry(k,s<0?-5.5:3.08,s<0?-3.08:5.5,0,3.304,.683);
    rect(s*4.28,.299,2.431,.618,3.38);
  }
  box(0,1.789,.597,.379,2.711,.573,'#727472');
  box(0,2.959,.601,.436,.743,.586,'#6e7272');
  box(0,1.804,.892,.388,2.714,.049,'#919291');
  box(0,.638,.919,.397,.376,.019,'#777b7c');
  rect(0,.691,.395,.476,3.36);
  for(let i=1;i<6;i++)box(0,.444+i*.464,.918,.39,.011,.012,'#797d7d');
  box(0,3.126,.342,5.914,.362,.328,'#4d5559');
  for(const s of [-1,1])box(s*1.413,3.138,.521,.021,.374,.017,'#69757d');
  // Enamel nameplate and a tall equipment cabinet in the recess.
  box(-2.715,2.018,1.269,.293,1.728,.057,'#bfbfba');
  sign(-2.715,2.018,1.308,.273,1.667,'长沙市长郡中学',{fg:'#4e5252',bg:'#deded7',vertical:true,tracking:.29,font:'KaiTi',res:440});
  box(1.852,1.222,.814,.858,1.558,.484,'#acab9a');
  for(let j=0;j<2;j++){
    const x=1.647+j*.401;
    box(x,1.239,1.056,.39,1.474,.032,'#c1bfac');
    box(x-.126,1.279,1.081,.021,.248,.024,'#5e655e');
    for(let i=0;i<4;i++)box(x,.58+i*.034,1.077,.204,.012,.023,'#81857d');
    box(x,1.855,1.077,.184,.073,.025,'#eae3d4');
  }
  rect(1.852,.813,.888,.485,1.958);
  lantern(k,3.336,3.664);k.circle(3.336,3.664,.138,2.462);
  for(let s of [-1,1]){
    k.shrub(s*4.95,3.478,3.683,.814,.661);
    rect(s*4.95,3.478,3.602,.757,.611);
  }
  for(const [i,letter] of [...'求真楼'].entries()){
    const u=(i-1)*1.523;
    box(u-.009,4.043,1.824,.872,.866,.089,'#636b73');
    box(u,4.07,1.891,.811,.816,.089,'#414854');
    box(u,4.07,1.946,.734,.744,.033,'#343e4a');
    sign(u,4.07,1.972,.691,.698,letter,{fg:'#e7efed',bg:null,font:'STXingkai',weight:400,pad:.014,res:266});
  }
}
function ribbon(k,l,r,q,depth,foyer=false){
  const {box,sign}=k;
  const mid=(l+r)/2,L=r-l,front=depth+.06;
  const h=foyer?4.68:4.484;
  box(mid,(h+H)/2,depth*.5,L,h-H,depth,white);
  box(mid,h-.023,front-.015,L,.075,.152,'#ced6dc');
  box(mid,6.81,depth/2,L,1.875,depth,white);
  box(mid,5.981,depth-.08,L,.087,.24,'#bbbfc5');
  box(mid,7.743,depth*.5,L,.101,depth+.118,'#e9ecee');
  box(mid,5.147,depth-.356,L,1.704,.211,'#4c5a62');
  const n=Math.round(L/2.781);
  for(let i=0;i<n;i++){
    const u=l+(i+.5)*L/n;
    sign(u,(5.959+h)/2,depth-.102,L/n,5.959-h+.019,grille,{res:512});
    for(let j=-1;j<=1;j++)box(u+j*L/n/3,(5.959+h)/2,depth-.087,.022,5.966-h,.036,'#9aa3ad');
    box(u+L/n*.5,(5.959+h)/2,depth-.064,.071,5.99-h,.058,'#7c858e');
  }
  for(let y of [h+.111,5.399,5.692,5.889])box(mid,y,depth-.044,L,.025,.044,'#afb6bf');
  for(const s of [-1,1])box(mid+s*(L/2-.043),5.214,depth*.482,.094,1.702,depth*.988,'#d7dbdd');
}
function highLevel(k,x,L){
  const {box,sign}=k;
  const n=Math.round(L/2.876),cell=L/n;
  for(let i=2;i<6;i++){
    const h=i*3.8-.019;
    // Deep cobalt piers, white horizontal caps and a mixture of curtains.
    box(0,h+1.933,.058,L-.019,3.801,.124,blue);
    box(0,h+.079,.333,L,.249,.722,'#ecefed');
    box(0,h+.216,.294,L,.04,.638,'#8f9ba8');
    box(0,h+3.294,.211,L,.842,.382,'#4973a7');
    box(0,h+3.658,.411,L,.078,.575,'#d9dce0');
    for(let j=0;j<n;j++){
      const u=(j+.5)*cell-L/2,open=cell*.666;
      box(u,h+1.616,.223,open+.123,2.712,.22,'#304966');
      sign(u,h+1.594,.34,open,2.579,upViews[(i*2+j)%5],{res:242});
      box(u,h+1.586,.369,.058,2.68,.064,'#344b63');
      box(u,h+2.477,.372,open,.077,.064,'#4b5967');
      for(let l of [-1,1]){
        box(u+l*(open*.5+.037),h+1.528,.379,.075,2.692,.156,'#2b4362');
        box(u+l*cell*.425,h+1.7,.327,cell*.151,3.262,.411,j%4===0?'#3d6598':'#446da6');
      }
      if((i*3+j)%4===1)vent(k,u+cell*.401,h+.719,.707,(i+j)%3!==0);
      if((i+j)%5===0)for(let v=0;v<4;v++)box(u,h+2.601+v*.087,.404,open,.029,.059,'#8997a2');
    }
  }
  if(x===-79) {
    box(.53,17.751,1.136,L-1.095,1.243,2.325,'#f1f2ec');
    for(let j=-3;j<=3;j++)box(j*1.492,17.106,1.208,.161,.215,2.131,'#d5d9d7');
    box(.501,22.398,.719,L-.819,.844,1.551,'#ebece7');
  }
}
export function gardenElevation(k,x,L){
  const l=-L/2,r=L/2;
  if(x===-97.5) {
    windows(k,l,-6,3.42);windows(k,5,r,3.88);
    ribbon(k,l,-6,x,1.213);ribbon(k,-6,5,x,1.812,true);ribbon(k,5,r,x,1.214);
    k.local(-.5,0,0,0,()=>entry(k));
  }else if(x===-79){
    // The intake plan marks a second recess, east of the bridge doors.
    const a=archDoor.x-x, b=1.352;
    windows(k,l,a-b,1.078);windows(k,a+b,r,3.355);
    ribbon(k,l,r,x,1.192);
    k.local(a,0,0,0,()=>{
      const {box,rect,sign,beam}=k;
      box(0,.037,.842,2.74,.08,1.684,'#bcbcb2');
      box(0,.074,1.671,2.759,.019,.049,'#dad9cf');
      for(let j=0;j<3;j++)box(0,.08,1.534-.046*j,2.532,.005,.021,'#757c7a');
      box(0,1.47,.171,2.131,2.89,.343,'#213342');rect(0,.185,2.11,.389,3.33);
      sign(0,1.474,.355,2.024,2.79,porch,{res:392});
      masonry(k,-b,b,2.939,.538,.64);
      for(const s of [-1,1]){
        masonry(k,Math.min(s*b,1.028*s),Math.max(s*b,1.028*s),0,2.962,.625);
        rect(1.184*s,.316,.332,.61,3.48);
        for(const u of [.041,.995])box(s*u,1.499,.399,.064,2.841,.093,'#a3abac');
        box(s*.52,.186,.403,.94,.183,.091,'#878e92');
        box(s*.52,1.341,.414,.939,.065,.048,'#abbfc2');
        for(const v of [1.065,1.617])beam(s*.144,v,.464,s*.144,v,.556,.018,'#c7c8bd',8);
        beam(s*.144,1.019,.556,s*.144,1.673,.556,.022,'#c9cbc5',9);
        box(1.251*s,2.87,.923,.082,.096,1.731,'#898e8f');
        beam(1.247*s,3.265,.681,1.247*s,2.899,1.638,.019,'#939d9e',8);
      }
      for(const y of [.1,2.497,2.905])box(0,y,.402,2.077,.059,.1,'#87979b');
      box(0,2.942,.965,2.896,.081,1.799,'#b7c3c2');
      box(0,2.951,1.868,2.925,.106,.072,'#737e85');
      box(0,3.215,.694,1.229,.326,.103,'#425059');
      sign(0,3.215,.755,1.183,.28,'求真楼',{res:204,fg:'#e9eae5',bg:null,font:'KaiTi',tracking:.32});
    });
  }else{
    windows(k,l,r,x===-79?3.919:3.96);
    ribbon(k,l,r,x,1.192);
  }
  highLevel(k,x,L);
}
