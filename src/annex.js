import * as T from 'three';
import {randomStream,canvas,textureFor} from './kit.js';

// The Nanmenkou entry-test diagram (2024) gives the room names. The satellite
// view (2025) places the two small buildings southeast of the track, behind
// the dining hall. Interiors depict shared spaces, with no private flats.
const pi=Math.PI,Q=pi/2;
const white='#efeee1',porcelain='#e5e9e4',dark='#243a4b',alloy='#9eb2b8',
  marine='#275d82',slate='#455e6c',mint='#42917f',silver='#bfcbcb',steel='#708997',
  wheat='#d49f61',oak='#a56c3f',pine='#e3b987',turmeric='#eaad37',red='#c6503e';
const BOTH=[-1,1];
const sites=[
  // name, x, z, frontage, depth, local rotation, floors
  ['保管室', -136.2,-203.86,6.42,8.13,Q,['物品借还']],
  ['木工房', -136.2,-191.54,7.62,8.13,Q,['木作工坊']],
  ['体育器材室',-19.78,-265.87,17.92,5.13,0,['借还处']],
  ['配电房',-7.06,-265.87,7.38,5.13,0,['参观前厅']],
  ['公共卫生间',-136.2,-198.0,5.1,8.13,Q,['公共盥洗间']],
  ['外教楼',31.18,-118.75,9.14,8.57,-Q,['会客室','英语角','阅览室']],
  ['职工宿舍',31.63,-103.91,7.72,13.64,pi,['值班休息室','公共洗衣间','共享茶水间','活动室']]
];
export const annexBlocks=sites.map(([name,x,z,w,d,a])=>[x,z,Math.abs(a)===Q?d:w,Math.abs(a)===Q?w:d,name]);
export const annexDoors=sites.map(([name,cx,cz,w,d,a,floors],variant)=>{
  const off=d/2+(variant===3?1.13:variant===0||variant===1||variant===4?1.09:1.48);
  return {id:'annex'+(variant+1),x:cx+Math.sin(a)*off,z:cz+Math.cos(a)*off,yaw:-a,
    name,build:buildAnnex,variant,floors,school:true};
});

function brick(c,w,h) {
  const r=randomStream(70);
  c.fillStyle='#babdb8';c.fillRect(0,0,w,h);
  const dx=w/40,dy=h/17;
  for(let j=0;j<17;j++)for(let i=0;i<40;i++){
    const v=220+Math.floor(r()*15);
    c.fillStyle='rgb('+v+','+(v+2)+','+(v-4)+')';
    c.fillRect(i*dx+.64,j*dy+.82,dx-1.1,dy-1.27);
  }
}
function panes(c,w,h){
  const g=c.createLinearGradient(0,0,w*.21,h);
  g.addColorStop(0,'#6494a5');g.addColorStop(.69,'#396277');g.addColorStop(1,'#2d4955');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#aecbd046';
  for(const [x,b] of [[.17,.06],[.26,.19],[.61,.028],[.87,.26]]){
    c.beginPath();c.moveTo(x*w,0);c.lineTo((x+b)*w,0);c.lineTo((x+b-.23)*w,h);c.lineTo((x-.23)*w,h);c.fill();
  }
}
function outerWindow(k,x,y,z,w,h,grille=false,curtain=false){
  const {box,sign}=k;
  box(x,y,z+.037,w+.14,h+.12,.11,slate);
  sign(x,y,z+.097,w,h,panes,{res:192});
  if(curtain)for(const side of BOTH)for(let n=0;n<3;n++)
    box(x+side*(w*.474-w*.04*n),y,z+.108,w*.041,h,.022,n%2?'#b6cad0':'#efdfc1');
  const num=Math.max(2,Math.round(w/.64));
  for(let i=0;i<=num;i++)box(x+(i/num-.5)*w,y,z+.132,.046,h+.04,.049,silver);
  for(const j of [-.5,.18,.5])box(x,y+j*h,z+.131,w+.093,.054,.057,silver);
  box(x,y-.5*h-.079,z+.125,w+.29,.095,.32,'#b1bdc1');
  if(grille)for(let n=1;n<=4;n++)box(x,y-h*.5+n*h/5,z+.172,w+.075,.024,.023,alloy);
}
function compressor(k,x,y,z){
  const {box,cyl,beam}=k;
  box(x,y,z+.218,.86,.578,.365,'#e2ded0');
  cyl(x-.12,y,z+.411,.237,.237,.047,slate,18,0,Q);
  cyl(x-.12,y,z+.447,.067,.067,.02,alloy,10,0,Q);
  for(let j=0;j<5;j++){
    const a=j*pi*.4;
    box(x-.12+.113*Math.cos(a),y+.113*Math.sin(a),z+.44,.202,.081,.019,steel,0,0,a-.18);
    box(x+.285,y-.084+.039*j,z+.408,.14,.016,.02,alloy);
  }
  for(let j=-5;j<=5;j++){
    const l=.234*Math.sqrt(1-(j/5.6)**2);
    box(x-.12,y+j*.041,z+.461,l*2,.01,.015,silver);
  }
  for(const s of BOTH){
    box(x+s*.29,y-.31,z+.25,.057,.043,.51,steel);
    beam(x+s*.29,y-.31,z+.438,x+s*.29,y-.65,z,.022,steel);
  }
}
function entrance(k,tint,solid,inside=false){
  const {box,sign}=k;
  box(0,1.246,.068,2.46,2.49,.157,dark);
  for(const s of BOTH){
    const x=.59*s;
    box(x,1.207,.153,1.157,2.388,.092,tint);
    box(x,1.704,.207,.942,1.071,.028,solid?'#5e777c':dark);
    if(solid)for(let j=0;j<9;j++)box(x,1.302+j*.102,.242,.875,.046,.044,tint,.0,-.275);
    else sign(x,1.704,.224,.854,.988,panes,{res:144});
    box(x,.571,.209,.935,.82,.031,slate);
    box(x,.574,.225,.882,.774,.016,tint);
    box(s*.116,1.075,.225,.088,.44,.078,alloy);
    box(s*.113,1.075,.28,.05,.346,.054,white);
    for(const y of [.28,2.025])box(x*1.97,y,.217,.045,.19,.074,silver);
  }
  box(0,.041,.362,2.62,.082,.757,'#9da7a8');
  if(inside){
    box(0,2.764,.087,.976,.324,.106,dark);
    sign(0,2.764,.15,.942,.296,'安全出口',{bg:'#14704d',fg:'#fcfff0',border:'#acf1dc',res:240,tracking:.09});
    for(let j=0;j<4;j++)box(0,.087,.41+j*.084,2.3,.007,.017,slate);
  }
}
function shell(k,v){
  const {box,local,rect,sign,cyl,beam,patch}=k;
  const [name,x,z,w,d,a,floors]=sites[v],housing=v>=5,track=v===2||v===3;
  const n=floors.length,floorH=housing?3.26:track?4.29:3.78,H=n*floorH;
  const col=track?'#8d9ea4':housing?'#d5d8d1':'#d9d4c2';
  const trim=track?'#397396':housing?'#54848b':'#677e7c';
  local(x,0,z,a,()=>{
    rect(0,0,w,d,H+.32);
    box(0,H/2,0,w,H,d,col);
    box(0,.262,0,w+.09,.532,d+.075,'#788c92');
    box(0,.54,0,w+.095,.06,d+.099,'#9eaba8');
    box(0,H-.118,0,w+(housing?.21:.081),.15,d+.24,trim);
    box(0,H+.097,0,w+(housing?.282:.079),.295,d+.353,white);
    box(0,H+.254,0,w+.064,.097,d+.117,steel);
    box(0,H+.306,0,w-.47,.027,d-.35,'#808b90');
    if(!housing)for(let i=0;i<Math.floor(w/.37);i++)
      box((i+.5)*.37-w*.5,H+.334,0,.029,.045,d-.5,'#aab2ae');
    if(housing){
      box(0,H+1.28,-d*.31,3.2,2.126,2.34,'#c3c6bb');
      box(0,H+2.361,-d*.31,3.49,.19,2.66,trim);
      for(const q of [-1,1])box(0,H+.588,q*(d*.5-.066),w,.62,.128,white);
    }
    for(let face=0;face<4;face++){
      const angle=face*Q,wide=face%2?d:w,extent=face%2?w:d;
      local(Math.sin(angle)*extent/2,0,Math.cos(angle)*extent/2,angle,()=>{
        if(housing)for(let i=0;i<n;i++) {
          const y=floorH*(i+.5);
          sign(0,y,.008,wide-.04,floorH-.027,brick,{res:384});
          box(0,i*floorH+.062,.055,wide,.114,.14,alloy);
        }
        if(!face){
          entrance(k,track?'#547783':v===1?'#806249':trim,v===3);
          const plaque=track?2.34:v===4?1.82:2.08;
          box(0,2.856,.089,plaque+.063,.533,.132,white);
          sign(0,2.85,.171,plaque,.483,name,{bg:v===1?'#70462d':'#235f83',fg:'#fffbea',tracking:.18,res:384});
          box(0,3.134,.59,3.58,.124,1.25,'#abc0c7');
          box(0,3.12,1.21,3.656,.174,.092,trim);
          for(const s of BOTH){
            box(s*1.61,3.088,.591,.069,.074,1.218,steel);
            beam(s*1.6,3.148,1.149,s*1.6,3.597,.045,.019,steel);
          }
          if(v!==4){
            const sub=['物品领用','木作展示','器材借还','参观前厅','','会客登记','值班室'][v];
            sign(1.512,1.553,.036,.247,.719,sub,{vertical:true,bg:white,fg:marine,border:steel,res:176,tracking:.07});
          }
          patch(0,.925,2.59,.52,'#839799',.031);
          for(let j=0;j<6;j++)patch(0,.74+j*.07,2.478,.014,'#6e878d',.032);
          if(v===0||v===1||v===4)workshopFront(k,v,w);
          if(housing)housingFront(k,v,w);
        }
        for(const s of BOTH){
          if(face===0||housing&&face===2) {
            const px=s*(w*.5-.205);
            cyl(px,H/2,.115,.053,.053,H,alloy,8);
            for(let h=.31;h<H;h+=1.45)box(px,h,.098,.153,.063,.178,steel);
          }
          if(!face&&w>6){
            const ww=Math.min(2.24,(w*.5-2.21)*.88);
            const count=v===2?2:1;
            for(let i=0;i<count;i++){
              const off=v===2?3.07+3.24*i:1.84+ww*.5;
              outerWindow(k,s*off,track?2.72:1.937,.012,ww,track?1.441:1.355,!housing);
            }
          }
        }
        if(track&&!face){
          for(let i=1;i<Math.floor(w/1.245);i++){
            const x=-w*.5+i*1.245;
            if(Math.abs(x)>1.3)box(x,1.257,.016,.018,1.354,.018,steel);
          }
          if(v===2)compressor(k,4.848,1.446,0);
        }
        if(!housing)return;
        for(let f=face?0:1;f<n;f++){
          const h=f*floorH;
          const count=Math.max(2,Math.round(wide/(face%2?4.15:3.41)));
          for(let j=0;j<count;j++){
            const cell=wide/count,cx=(j-(count-1)/2)*cell;
            outerWindow(k,cx,h+1.8,.021,cell*.612,1.624,false,(f*23+j*3+face)%4===1);
            if(f&&(face===0||face===1&&j<1)&&v===6){
              box(cx,h+.055,.47,cell-.08,.146,.974,'#dbdfd2');
              box(cx,h+.49,.91,cell-.1,.83,.137,porcelain);
              box(cx,h+.94,.91,cell-.09,.062,.18,trim);
              if(j!==count-1)box(cx+cell*.5,h+1.61,.814,.156,3.2,.239,silver);
              box(cx,h+1.239,.889,cell-.12,.039,.056,steel);
              if(j%2===f%2)for(let a=0;a<2;a++){
                const u=cx-.539+a*.696,y=h+1.164+.091*a;
                const col=[white,'#c2d3d8','#627e95',red,mint][(3*j+a+f)%5];
                box(u,y,.996,.411,.689,.028,col);
                for(const s of BOTH)box(u+s*.239,y+.219,.996,.142,.177,.029,col,0,0,s*.33);
                box(u,y+.321,1.016,.182,.059,.019,slate);
              }
            }
            if(f&&face%2&&!j&&v!==6)compressor(k,cx+1.25,h+.89,0);
          }
        }
      });
    }
    if(v===2)equipmentApron(k,d/2);
  });
}
function equipmentApron(k,z) {
  const {box,rect,cyl}=k;
  const x=-4.83;
  for(let j=0;j<4;j++){
    const line=z+.678+j*.201;
    for(const s of BOTH){
      box(x+s*.59,.058,line-.17,.078,.076,.63,marine);
      box(x+s*.59,.51,line,.063,.98,.072,silver);
      box(x+s*.59,.281,line,.076,.46,.086,marine);
    }
    box(x,.991,line,1.26,.087,.055,white);
    for(const q of [-.434,0,.434])box(x+q,.991,line+.032,.19,.087,.012,marine);
  }
  rect(x,z+.87,1.34,1.26,1.05);
  for(const x of [2.33,2.89,3.45]){
    const line=z+.774;
    box(x,.044,line,.31,.065,.31,slate);
    cyl(x,.271,line,.023,.138,.403,'#e57830',12);
    cyl(x,.329,line,.062,.081,.061,white,12);
    cyl(x,.384,line,.049,.065,.044,white,12);
  }
  rect(2.89,z+.774,1.44,.334,.47);
}
export function buildAnnexes(k){
  sites.forEach((_,i)=>shell(k,i));
  for(const [x,z,h] of [[-26.32,-260.802,8.3],[-15.18,-260.87,8.25],[-10.78,-261.709,8.11],[-4.42,-262.27,7.73],
    [28.65,-142.61,8.43],[31.8,-136.41,7.78],[25.68,-133.08,8.31],[32.4,-127.56,8.61]]){
    k.tree(x,z,h,1);
    k.patch(x,z,.963,1.03,'#73583d',.019);
    for(const side of BOTH){
      k.box(x+side*.53,.061,z,.08,.12,1.18,silver);
      k.box(x,.061,z+side*.55,1.082,.12,.081,silver);
    }
  }
}


export function buildAnnex(k,floor=1,variant=0){
  const [name,,,width,depth,,floors]=sites[variant];
  const w=width-.27,d=depth-.27,multi=floors.length>1;
  const M={w,d,floor,name,variant,spots:[],npcs:[],stairs:multi?[w/2-1.27,d/2-2.084]:null,
    spawn:[0,d/2-(d>6?3.29:2.61),variant===2?.99:0],exit:[0,d/2-.733]};
  base(k,M);
  if(multi)stairLobby(k,M,floors[floor-1]);
  [supply,carpentry,sportGear,gallery,restroom,exchange,staff][variant](k,M);
  fitShadows(k);
  return M;
}
function floorFinish(v){
  return (c,w,h)=>{
    const rnd=randomStream(300+v);
    const timber=v===1||v===5,tile=v===4;
    const columns=timber?5:tile?13:11,n=timber?24:12,dx=w/columns,dy=h/n;
    c.fillStyle=timber?'#9b7a5c':'#899ca2';c.fillRect(0,0,w,h);
    for(let j=0;j<n;j++)for(let i=-1;i<columns;i++){
      const x=dx*(i+(timber?(j*31)%7/7:0)),y=dy*j,r=Math.round(rnd()*12);
      c.fillStyle=timber?'rgb('+(191+r)+','+(149+r)+','+(101+r)+')':
        tile?(j===n-1||j===0||i===0||i===columns-1?'#658e91':'#cedfdb'):'rgb('+(186+r)+','+(188+r)+','+(181+r)+')';
      c.fillRect(x+.55,y+.55,dx-1.04,dy-1.04);
      c.fillStyle='#ffffff51';c.fillRect(x+.9,y+.9,dx-1.7,1.05);
      if(timber){
        c.fillStyle='#65483223';
        for(let p=0;p<14;p++)c.fillRect(x+dx*.45*rnd(),y+dy*rnd(),dx*.5*rnd(),1);
      }
    }
    for(let i=0;i<20000;i++){
      c.fillStyle=i%2?'#243b4a16':'#fffefb40';c.fillRect(rnd()*w,rnd()*h,1+rnd(),1+rnd());
    }
    const border=Math.min(h,w)*.084;
    for(const p of [[0,0,border,0],[w,0,w-border,0],[0,0,0,border],[0,h,0,h-border]]){
      const g=c.createLinearGradient(...p);
      g.addColorStop(0,'#243b4c53');g.addColorStop(1,'#243b4c00');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
  };
}
function wallTile(c,w,h) {
  c.fillStyle='#a8bbb9';c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)for(let j=0;j<12;j++){
    c.fillStyle=j===5||j===6?'#4a9495':j<5?'#e7efec':'#bfd8d6';
    c.fillRect(i*w/16+.84,j*h/12+.84,w/16-1.68,h/12-1.68);
  }
}
function lightView(c,w,h) {
  const r=randomStream(105+w+h);
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#c3e2f0');g.addColorStop(.49,'#ffeecc');g.addColorStop(1,'#94b8b9');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){
    const x=i*w*.351-w*.025,y=h*(.11+r()*.33);
    c.fillStyle=['#e3e2d2','#eee9dc','#d9e2e0'][i];c.fillRect(x,y,w*.344,h);
    c.fillStyle='#9db3bb';c.fillRect(x,y,w*.344,h*.034);
    for(let j=0;j<7;j++)for(let n=0;n<4;n++){
      c.fillStyle='#799aab';
      c.fillRect(x+w*(.019+n*.079),y+(j*.203+.087)*h,w*.066,h*.124);
      c.fillStyle='#c8d6cc';
      c.fillRect(x+w*(.049+n*.079),y+(j*.203+.087)*h,w*.009,h*.124);
    }
  }
  for(let i=0;i<8;i++){
    const x=(i/8+r()*.113)*w,y=r()*.52*h+h*.294,a=w*.075*r()+w*.094;
    c.strokeStyle='#766e56';c.lineWidth=w*.013;c.beginPath();
    c.moveTo(x,h);c.lineTo(x+.012*w,y+a*.16);c.lineTo(x-.031*w,y-a*.372);c.stroke();
    c.lineWidth=w*.006;c.moveTo(x,h);c.lineTo(x+.012*w,y+a*.16);c.lineTo(x+.027*w,y-a*.213);c.stroke();
    for(let n=0;n<156;n++){
      const t=r()*2*pi,dist=Math.sqrt(r())*a*.612,u=x+Math.cos(t)*dist,v=y+Math.sin(t)*dist*.864;
      c.fillStyle=['#608476','#a5b883','#7d9f73','#c6d090','#628664'][Math.floor(r()*5)];
      c.beginPath();c.ellipse(u,v,a*(.056+r()*.105),a*(.039+r()*.061),t,0,2*pi);c.fill();
    }
  }
  c.fillStyle='#d4e5dd39';c.fillRect(0,0,w,h);
}
function indoorWindow(k,x,y,z,w,h,a=0,grille=false){
  const {local,box,sign}=k;
  local(x,y,z,a,()=>{
    box(0,0,.04,w+.13,h+.132,.093,slate);
    sign(0,0,.092,w,h,lightView,{res:384});
    for(const side of BOTH) {
      box(side*(w*.5+.005),0,.118,.055,h+.073,.052,white);
      box(0,side*(h*.5+.009),.118,w,.065,.053,white);
    }
    box(0,h*.229,.113,w,.041,.052,alloy);
    const n=Math.ceil(w/.889);
    for(let i=1;i<n;i++)box((i/n-.5)*w,0,.121,.05,h,.057,silver);
    box(0,-h/2-.073,.126,w+.27,.071,.311,'#e2dfd2');
    if(grille)for(let i=1;i<5;i++)box(0,h*(i/5-.5),.175,w,.018,.024,alloy);
  });
}
function base(k,M){
  const {w,d,variant:v}=M,{local,box,sign,rect,beam}=k;
  const a=w/2,b=d/2,tall=v===2||v===3,H=M.h=tall?3.99:v>=5?3.099:3.482;
  box(0,-.119,0,w+.37,.221,d+.37,'#8b8f86');
  sign(0,.002,0,w+.02,d+.02,floorFinish(v),{rx:-Q,res:v===2||v===6?1536:1024});
  const paint=['#8fa8a4','#b39470','#6699af','#8ca9ac','#73a6a5','#809a98','#a7b8ad'][v];
  box(0,H+.086,0,w+.4,.174,d+.4,'#e0e3dd');
  rect(0,0,w,d,.2,H);
  for(const side of BOTH){
    local(0,0,-b*side,side===1?0:pi,()=>wall(w));
    local(-a*side,0,0,side*Q,()=>wall(d));
  }
  function wall(length){
    rect(0,-.092,length+.29,.186,H);
    box(0,H/2,-.099,length+.22,H,.195,v===1?'#ebe2cf':'#e9e9de');
    if(v===4)sign(0,H/2,.003,length,H,wallTile,{res:768});
    else{
      box(0,.505,.003,length,1,.032,paint);
      box(0,1.027,.025,length,.048,.048,v===2?marine:slate);
      box(0,1.081,.026,length,.049,.049,white);
    }
    box(0,.067,.03,length,.132,.061,slate);
    box(0,H-.105,.054,length,.217,.11,v===1?'#9e7350':'#c6d0cc');
    box(0,H-.216,.104,length,.026,.034,alloy);
  }
  local(0,0,b,pi,()=>entrance(k,v===1?'#8b603b':marine,v===3||v===4,true));
  const fixtures=Math.max(2,Math.round(w/3.5));
  for(let i=0;i<fixtures;i++){
    const x=(i-(fixtures-1)/2)*w/fixtures;
    box(x,H-.023,0,.077,.046,d,'#a0aaac');
    for(const s of BOTH){
      const z=.236*d*s;
      for(const t of BOTH)beam(x+t*.491,H,z,x+t*.491,H-.179,z,.012,slate);
      box(x,H-.191,z,1.374,.092,.301,alloy);
      box(x,H-.217,z,1.254,.073,.26,dark);
      for(const t of BOTH)box(x,H-.264,z+t*.064,1.188,.06,.067,'#ffffef');
    }
  }
  for(const x of [-a+.17,a-.17])box(x,H-.078,0,.168,.152,d,porcelain);
  if(w>6.4)indoorWindow(k,-a*.65,H*.577,b,Math.min(2.44,w*.278),H*.372,pi,v===2);
  if(w>6.4&&v<5)indoorWindow(k,a*.65,H*.577,b,Math.min(2.44,w*.278),H*.372,pi,v===2);
  if(!tall&&v!==4)indoorWindow(k,-a,H*.68,-.01,2.77,1.176,Q);
  const light=new T.PointLight(v===1?0xffebd3:0xe6f5ff,w>9?4.5:3.2,9,1.65);
  light.position.set(-w*.179,H-1.32,-d*.102);k.add(light);
  if(w>9||d>10){
    const glow=new T.PointLight(0xffedcf,3,9,1.6);glow.position.set(w*.25,H-1.28,d*.184);k.add(glow);
  }
  fanCoilAndTrim(k,M);
}
function stairLobby(k,M,label){
  const {w,d,h,floor}=M,{box,rect,sign,beam}=k,a=w/2,b=d/2,x=a-1.322;
  box(x,h/2,b-.462,2.58,h,.926,'#aebbb6');
  rect(x,b-.462,2.58,.926,h);
  for(let i=0;i<5;i++){
    const y=.138*(i+1),z=b-1.744+i*.202;
    box(x+.111,y/2,z,1.756,y,.21,'#adb5ae');
    box(x+.111,y-.015,z-.114,1.778,.03,.017,white);
  }
  rect(x+.111,b-1.388,1.78,1.0,.72);
  for(const s of BOTH){
    const px=x+.111+s*.916;
    for(const i of [0,2,4]){
      const z=b-1.744+i*.202,y=.138*(i+1);
      beam(px,y,z,px,y+.826,z,.023,slate);
    }
    beam(px,.919,b-1.806,px,1.612,b-.844,.046,oak);
  }
  box(x+.111,1.603,b-.955,1.859,1.866,.086,slate);
  for(let i=0;i<5;i++)box(x+.111,.842+i*.126,b-1.021,1.756,.081,.036,'#869395');
  sign(x+.111,2.179,b-1.012,1.384,.371,'楼梯  ↑',{bg:'#2e785d',fg:white,ry:pi,tracking:.2,res:256});
  sign(x,2.714,b-.942,1.98,.407,floor+'F  '+label,{ry:pi,bg:marine,fg:white,res:384});
  M.stairs=[x+.111,b-2.524];
}

// One transparent draw per room. The sign atlas uses an opaque alpha cutout.
const contactBatch=new WeakMap();
function ao(k,x,z,w,d,alpha=.39,y=.008,ry=0){
  if(!contactBatch.has(k))contactBatch.set(k,[]);
  const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(-Q,ry,0,'YXZ'));
  matrix.scale(new T.Vector3(w,d,1)).setPosition(x,y,z).premultiply(k.getMatrix());
  contactBatch.get(k).push([matrix,alpha]);
}
function fitShadows(k){
  const batch=contactBatch.get(k);
  if(!batch)return;
  const map=textureFor(canvas(96,96,c=>{
    const g=c.createRadialGradient(48,48,6,48,48,48);
    g.addColorStop(0,'rgba(13,28,42,0.79)');g.addColorStop(.59,'rgba(13,28,42,0.45)');g.addColorStop(1,'rgba(13,28,42,0)');
    c.fillStyle=g;c.fillRect(0,0,96,96);
  }));
  const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.53,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const blob=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,batch.length);
  batch.forEach(([m,alpha],i)=>{
    m.scale(new T.Vector3(1,Math.min(1.4,alpha/.47),1));
    blob.setMatrixAt(i,m);
  });
  k.add(blob);
  contactBatch.delete(k);
}
function woodenTop(c,w,h){
  const rnd=randomStream(846);
  c.fillStyle='#d8a668';c.fillRect(0,0,w,h);
  for(let i=0;i<101;i++){
    const y=rnd()*h;
    c.lineWidth=.56+1.19*rnd();c.strokeStyle=i%3?'#9053273f':'#fff1c346';
    c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.26,y-3+rnd()*5,w*.73,y-5+rnd()*11,w,y);c.stroke();
  }
  for(let j=1;j<4;j++){
    c.fillStyle='#81573472';c.fillRect(0,j*h/4-1,w,1);
  }
}
function table(k,x,z,w,d,wood=true,h=.788){
  const {box,sign,rect}=k;
  ao(k,x,z,w*1.44,d*1.76,.53);
  box(x,h-.059,z,w,.104,d,wood?oak:alloy);
  box(x,h-.022,z,w+.039,.045,d+.043,wood?wheat:porcelain);
  if(wood)sign(x,h+.002,z,w-.035,d-.024,woodenTop,{rx:-Q,res:384});
  for(const s of BOTH){
    box(x,h-.136,z+s*(d/2-.102),w-.191,.1,.074,wood?'#8a5d3f':steel);
    for(const t of BOTH){
      const px=x+s*(w/2-.115),pz=z+t*(d/2-.115);
      box(px,(h-.081)*.5,pz,.076,h-.081,.076,wood?oak:slate);
      box(px,.038,pz,.084,.068,.084,dark);
    }
  }
  rect(x,z,w+.04,d+.04,h);
}
function stool(k,x,z,back=false,col=oak,a=0){
  const {box,rect,local,beam}=k;
  local(x,0,z,a,()=>{
    ao(k,0,0,.763,.731,.48);
    box(0,.443,0,.454,.071,.417,col);
    for(const s of BOTH){
      for(const t of BOTH)beam(s*.164,.41,t*.139,s*.21,.03,t*.173,.022,slate);
      box(s*.195,.189,0,.024,.023,.334,steel);
      if(back)beam(s*.193,.426,.172,s*.193,.848,.234,.022,slate);
    }
    if(back)box(0,.779,.213,.443,.185,.049,col,0,.13);
    rect(0,0,.468,.467,back?.878:.498);
  });
}
function mug(k,x,y,z,col=white){
  const {cyl,beam}=k;
  cyl(x,y+.06,z,.052,.045,.119,col,16);
  cyl(x,y+.121,z,.046,.046,.003,'#704926',16);
  for(let i=0;i<7;i++){
    const a=i*pi/7,b=(i+1)*pi/7;
    beam(x+.043+.049*Math.sin(a),y+.064+.039*Math.cos(a),z,
      x+.043+.049*Math.sin(b),y+.064+.039*Math.cos(b),z,.007,col);
  }
}
function pencils(k,x,y,z){
  const {cyl,beam}=k;
  cyl(x,y+.062,z,.052,.045,.123,'#597281',12);
  cyl(x,y+.123,z,.044,.044,.005,dark,12);
  for(let i=0;i<8;i++){
    const a=i*pi/4,t=(.169+.008*(i%4));
    beam(x,y+.064,z,x+.057*Math.sin(a),y+t,z+.058*Math.cos(a),.005,[marine,red,turmeric,oak][i%4],6);
  }
}
function plant(k,x,y,z,scale=.85){
  const {cyl,beam,ball}=k,s=scale;
  cyl(x,y+.129*s,z,.161*s,.125*s,.257*s,'#ba7955',12);
  cyl(x,y+.253*s,z,.18*s,.18*s,.06*s,'#dca481',12);
  cyl(x,y+.286*s,z,.154*s,.154*s,.009*s,'#5f4332',12);
  for(let i=0;i<10;i++){
    const a=i*2.378,h=(.3+.24*(i%3)/2)*s,dx=Math.cos(a)*.169*s,dz=Math.sin(a)*.169*s;
    beam(x,y+.284*s,z,x+dx,y+.23*s+h,z+dz,.007*s,'#629255');
    ball(x+dx,y+.23*s+h,z+dz,.136*s,.057*s,.075*s,['#4b885c','#559553','#61935c','#789c4f'][i%4],1,-a);
  }
  if(y<.12)k.circle(x,z,.195*s,.786*s);
}


const books=['#466488','#dfbe94','#cf6e5a','#608473','#e0dbc1','#669294','#8bacc5','#c89648'];
function rack(k,x,z,w,d,levels,f,top=.193,step=.46,color=slate,metal=true){
  const {box,rect}=k,h=top+levels*step;
  ao(k,x,z,w*1.36,d*1.88,.52);
  for(const s of BOTH)for(const t of BOTH){
    const px=x+s*(w*.5-.039),pz=z+t*(d*.5-.039);
    box(px,h/2,pz,.063,h,.063,color);
    box(px,.058,pz,.093,.118,.093,dark);
  }
  for(let j=0;j<=levels;j++){
    const y=top+j*step;
    box(x,y-.028,z,w,.056,d,metal?silver:oak);
    box(x,y-.033,z+d/2,w+.02,.067,.026,color);
    if(j<levels)f?.(x,y+.004,z,j);
  }
  rect(x,z,w+.024,d+.027,h);
}
function cartons(k,x,y,z,w,h,d,col=oak){
  const {box}=k;
  box(x,y+h/2,z,w,h,d,col);
  box(x,y+h+.001,z,.076,.004,d+.006,'#e0b57d');
  box(x,y+h/2,z+.5*d+.002,.078,h,.007,'#d4ad77');
  box(x-.21*w,y+h*.466,z+.5*d+.004,w*.265,h*.355,.009,'#f5ecda');
  for(let n=0;n<3;n++)box(x-.21*w,y+h*(.394+.08*n),z+.5*d+.011,w*(.121+.02*n),.008,.007,slate);
}
function binders(k,x,y,z,w,h,seed=0){
  const {box}=k;
  const n=Math.floor(w/.097);
  for(let i=0;i<n;i++){
    const px=x+(i-(n-1)/2)*w/n,hh=h*(.885+.1*Math.sin((i+seed)*.526));
    box(px,y+hh*.5,z,.084,hh,.273,books[(13*seed+i*3)%books.length]);
    box(px,y+hh*.5,z+.137,.059,.16,.014,white);
    for(let j=0;j<3;j++)box(px,y+hh*.375+j*.015,z+.146,.039,.005,.005,steel);
    box(px,y+.028,z+.139,.063,.013,.006,alloy);
  }
}
function paperwork(k,x,y,z,title='物品登记册',a=0){
  const {box,sign,local}=k;
  local(x,y,z,a,()=>{
    box(0,.021,0,.267,.041,.34,'#faf4e1');
    box(0,.045,0,.272,.013,.347,turmeric);
    sign(0,.054,-.049,.221,.061,title,{rx:-Q,res:168,bg:'#fff9dd',fg:dark});
    for(let n=0;n<3;n++)box(0,.053,.042+.023*n,.129,.003,.005,oak);
    box(-.129,.032,0,.026,.049,.355,slate);
  });
}
function notice(k,x,y,z,w,h,title,lines,color=marine,a=0){
  const {local,box,sign}=k;
  local(x,y,z,a,()=>{
    box(0,0,.044,w+.081,h+.081,.079,alloy);
    sign(0,0,.093,w,h,(c,W,H)=>{
      c.fillStyle='#fcf6e9';c.fillRect(0,0,W,H);
      c.fillStyle=color;c.fillRect(0,0,W,H*.213);
      c.fillStyle='#ffffff';c.textAlign='center';c.textBaseline='middle';
      c.font='700 '+Math.floor(Math.min(H*.127,W/(title.length+1)))+'px "Microsoft YaHei"';c.fillText(title,W/2,H*.114);
      const step=H*.714/lines.length;
      for(let n=0;n<lines.length;n++){
        const y=H*.255+step*(.5+n);
        c.fillStyle=n%2?'#f4ede0':'#ebede4';c.fillRect(W*.033,y-step*.46,W*.934,.923*step);
        c.fillStyle=color;c.fillRect(W*.061,y-step*.221,W*.015,step*.434);
        c.textAlign='left';c.fillStyle='#213849';c.font='600 '+Math.floor(Math.min(W/(lines[n].length+3),step*.499))+'px "Microsoft YaHei"';
        c.fillText(lines[n],W*.109,y,W*.819);
      }
    },{res:512});
  });
}
function supply(k,M){
  const {w,d}=M,a=w/2,b=d/2,{box,local,sign,cyl}=k;
  const items=['校庆展架','艺术节','社团节','运动会','毕业纪念','备用文具'];
  for(const s of BOTH){
    rack(k,s*1.384,-b+.461,2.545,.737,4,(x,y,z,j)=>{
      for(let n=0;n<3;n++){
        const q=x+(n-1)*.786;
        if(n===0&&j===2){binders(k,q,y,z+.154,.696,.338,s+3);continue}
        const hh=.259+.055*((n*7+j+1)%3);
        cartons(k,q,y,z+.017,.694,hh,.593,(n+j)%3?pine:'#bf915b');
        sign(q+.159,y+hh*.49,z+.328,.212,.093,items[(s+2+j*2+n)%6],{bg:'#fff6dc',fg:dark,res:128});
      }
    });
    for(let n=0;n<2;n++)cartons(k,s*1.384+(n-.5)*.884,2.04,-b+.445,.784,.328,.561,pine);
  }
  sign(0,2.787,-b+.035,2.926,.357,'物品按类归位',{bg:marine,fg:white,tracking:.25,res:384});
  local(-a+.398,0,-.31,Q,()=>{
    rack(k,0,0,2.836,.606,3,(x,y,z,j)=>{
      for(let i=-1;i<=1;i++){
        box(.86*i,y+.127,0,.776,.243,.493,[steel,mint,'#778797'][j]);
        box(.86*i,y+.247,0,.813,.049,.521,silver);
        box(.86*i,y+.166,.252,.208,.06,.016,dark);
        box(.86*i,y+.164,.265,.182,.027,.014,silver);
      }
    },.156,.397);
    for(let i=0;i<9;i++){
      const x=-1.122+.263*i;
      cyl(x,1.541,.008,.112,.112,.359,books[i%8],16);
      cyl(x,1.735,.008,.115,.115,.029,white,16);
    }
  });
  local(a-.521,0,-.622,-Q,()=>{
    rack(k,0,0,3.071,.724,3,(x,y,z,j)=>{
      if(j===1){binders(k,0,y,.136,2.78,.353,2);return}
      for(let i=-2;i<=2;i++)cartons(k,.587*i,y,0,.531,.315,.556,i%2?oak:pine);
    });
    notice(k,0,2.256,-.491,2.068,.878,'借还提示',['展板取用前请先登记','活动结束请点清件数','小物件请分类放回格内']);
  });
  table(k,-1.47,1.604,2.097,.778,true,.879);
  stool(k,-1.253,.843,true,marine,pi);
  paperwork(k,-1.202,.88,1.541,'活动用品登记',-.08);
  pencils(k,-.682,.88,1.421);mug(k,-1.886,.88,1.71,mint);
  for(let i=0;i<4;i++)box(-2.202,.91+i*.049,1.604,.347,.043,.237,books[i]);
  plant(k,a-.7,0,b-.631,1.16);
  M.npcs=[[1.427,-1.67,.26]];
  M.spots=[
    {x:-1.262,z:2.457,label:'看借用登记',text:'最后一行写着“社团节，展板四块”。归还栏里画了四个小小的勾。'},
    {x:-.519,z:-2.115,label:'看纪念箱',text:'这只旧纸箱上叠贴了好几张标签，最下面一张写着“百廿长郡”。'}
  ];
}
function carpentry(k,M){
  const {w,d}=M,a=w/2,b=d/2,{box,sign,cyl,beam,rect,local}=k;
  const rnd=randomStream(52);
  for(const s of BOTH){
    const x=1.674*s;table(k,x,.61,1.984,.875,true,.815);
    stool(k,x+.257,1.436);stool(k,x-.295,-.242);
    pencils(k,x-.691,.818,.394);
    for(let j=0;j<4;j++){
      const px=x+.564+.021*j;
      box(px,.854+j*.075,.702,.568,.067,.211,[pine,oak,wheat,pine][j],.042*j);
    }
    for(let n=0;n<9;n++)box(x-.154+rnd()*.361,.826,.782+rnd()*.182,.045,.015,.009,pine,rnd()*pi);
    // Miniature timber footbridge and a half-completed roof truss.
    if(s===-1){
      for(let n=-3;n<=3;n++)box(x+n*.095,.895-.00411*n*n,.533,.093,.041,.227,wheat,0,0,-.083*n);
      for(const side of BOTH){
        for(let n=-3;n<=3;n+=2)cyl(x+n*.095,.951-.004*n*n,.533+.091*side,.009,.009,.127,oak,8);
        beam(x-.286,.982,.533+.091*side,x,1.035,.533+.091*side,.009,oak);
        beam(x,1.035,.533+.091*side,x+.286,.982,.533+.091*side,.009,oak);
      }
    }else{
      for(let n=-1;n<=1;n++)for(const side of BOTH)
        box(x+.095*side,.927,.57+n*.153,.299,.031,.021,pine,0,0,-.789*side);
      for(const t of [-.195,0,.195])box(x+t,t?.839:1.036,.57,.043,.042,.414,oak);
      paperwork(k,x-.354,.818,.74,'模型草图',.19);
    }
  }
  // Wood grain and joinery studies. No operating machines.
  box(0,1.821,-b+.071,4.17,1.856,.126,'#7a4f31');
  for(let i=0;i<17;i++)box((i-8)*.239,1.82,-b+.147,.23,1.71,.036,[wheat,pine,'#ce9d5e'][i%3]);
  sign(0,2.462,-b+.181,2.042,.287,'木作 · 榫卯',{bg:'#674027',fg:white,res:384,tracking:.26});
  for(let j=-2;j<=2;j++){
    const x=j*.741;
    box(x,1.258,-b+.289,.605,.058,.407,oak);
    for(const u of BOTH){
      box(x+.129*u,1.579,-b+.308,.13,.55,.144,oak);
      box(x+.129*u,1.927,-b+.308,.074,.156,.069,wheat);
    }
    box(x,2.108,-b+.304,.499,.097,.143,oak,.068*j);
    sign(x,1.091,-b+.181,.487,.126,['格肩榫','燕尾榫','直榫','十字榫','抱肩榫'][j+2],{bg:white,fg:dark,res:144});
  }
  table(k,0,-b+.596,4.117,.747,true,.887);
  for(let i=-3;i<=3;i++){
    box(i*.504,.929,-b+.574,.397,.077,.277,books[(i+5)%8]);
    box(i*.504,.972,-b+.574,.373,.039,.255,white);
  }
  for(const s of BOTH){
    local(s*(a-.437),0,-1.76,-Q*s,()=>{
      rack(k,0,0,2.264,.645,3,(x,y,z,j)=>{
        for(let i=0;i<4;i++)box((rnd()-.5)*.14,y+.048+.089*i,.04,1.716+rnd()*.252,.074,.437,[wheat,pine,oak][(i+j)%3],rnd()*.045);
      });
    });
  }
  notice(k,a-.018,1.872,1.583,1.718,1.183,'木作展示',['读一读木材的年轮','找到榫头和卯眼','观察桥面的起伏'],oak,-Q);
  for(let i=0;i<7;i++){
    const px=a-.507+.175*(i%2),z=1.083+i*.226,h=1.33+rnd()*.62;
    box(px,h*.5,z,.089,h,.184,[wheat,pine,oak][i%3],0,0,-.094);
  }
  rect(a-.378,1.782,.668,1.634,1.94);
  plant(k,-a+.614,0,b-.686,1.25);
  M.npcs=[[-1.027,-.791,-2.923]];
  M.spots=[
    {x:-.682,z:1.828,label:'看木桥模型',text:'一座掌心大的拱桥。薄木片在中间微微抬起，很像澄池边的那一段。'},
    {x:1.11,z:1.61,label:'翻看模型草图',text:'纸上画了几种屋架。旁边一行铅笔字写着“试试不用胶水”。'},
    {x:0,z:-b+1.761,label:'看榫卯展板',text:'榫头和卯眼一一对上，桌角就能稳稳当当。'}
  ];
}


function sportsBalls(k,specs,variant){
  const rnd=randomStream(130+variant);
  const tex=textureFor(canvas(512,256,(c,w,h)=>{
    c.fillStyle=['#d66d31','#f9f3df','#ffcb38'][variant];c.fillRect(0,0,w,h);
    for(let i=0;i<10000;i++){
      c.fillStyle=rnd()<.5?'#fff6c729':'#231e241a';c.fillRect(rnd()*w,rnd()*h,1.5,1.4);
    }
    if(variant===0){
      c.lineWidth=4;c.strokeStyle='#301f1a';
      for(let j=0;j<4;j++){c.beginPath();c.moveTo(j*128,0);c.lineTo(j*128,h);c.stroke()}
      for(const s of BOTH){
        c.beginPath();
        for(let i=0;i<=w;i++)c.lineTo(i,h*.5+s*(41+27*Math.cos(i*pi/128)));
        c.stroke();
      }
      c.fillStyle='#f9d885';c.font='bold 15px "KaiTi"';c.fillText('长 郡',295,132);
    }else if(variant===1){
      for(let y=0;y<5;y++)for(let i=-1;i<5;i++){
        const cx=64*(y%2+2*i),cy=21+53*y;
        c.fillStyle='#263545';c.beginPath();
        for(let j=0;j<5;j++){
          const t=j*2*pi/5+.24*y;c.lineTo(cx+Math.cos(t)*26,cy+Math.sin(t)*21);
        }
        c.fill();c.lineWidth=1.21;c.strokeStyle='#586065';
        c.beginPath();c.moveTo(cx+23,cy);c.lineTo(cx+61,cy+7);c.lineTo(cx+97,cy+1);
        c.moveTo(cx,cy+9);c.lineTo(cx+62,cy+53);c.moveTo(cx,cy+8);c.lineTo(cx-61,cy+54);c.stroke();
      }
    }else for(let i=-1;i<=6;i++){
      c.strokeStyle=i%2?'#1d67a9':'#fffcdf';c.lineWidth=41;
      c.beginPath();c.moveTo(i*85,0);c.bezierCurveTo(i*85+95,152,i*85-41,131,i*85+68,256);c.stroke();
    }
  }));
  const mat=new T.MeshLambertMaterial({map:tex});
  const balls=new T.InstancedMesh(new T.SphereGeometry(1,22,14),mat,specs.length);
  const o=new T.Object3D();
  specs.forEach(([x,y,z,r],i)=>{
    o.position.set(x,y,z);o.rotation.set(rnd()*.8,rnd()*pi,(rnd()-.48)*1.84);
    o.scale.setScalar(r);o.updateMatrix();balls.setMatrixAt(i,o.matrix);
  });
  balls.castShadow=balls.receiveShadow=true;k.add(balls);
}
function racket(k,x,y,z,color){
  const {beam,sign}=k,w=.11,h=.161;
  const point=t=>[x+w*Math.cos(t),y+h*Math.sin(t),z];
  for(let j=0;j<20;j++)beam(...point(j*.1*pi),...point((j+1)*.1*pi),.008,j<8?color:slate);
  beam(x,y-h,z,x,y-.508,z,.006,steel);
  beam(x,y-.424,z,x,y-.581,z,.019,color);
  sign(x,y,z,w*2,h*2,racquetNet,{bg:null,res:144});
}
function racquetNet(c,w,h){
  c.save();c.beginPath();c.ellipse(w*.5,h*.5,w/2,h/2,0,0,pi*2);c.clip();
  c.fillStyle='#eae3c8';
  for(let i=0;i<w;i+=7)c.fillRect(i,0,1.25,h);
  for(let i=0;i<h;i+=7)c.fillRect(0,i,w,1.2);
  c.restore();
}
function sportGear(k,M){
  const {w,d}=M,a=w/2,b=d/2;
  const {box,sign,cyl,beam,rect,local}=k;
  const set=[[],[],[]];
  for(const [index,x] of [-6.756,-3.184,.388].entries()){
    const z=-b+.511,labels=['篮 球','足 球','排 球'];
    rack(k,x,z,3.303,.78,4,(u,y,v,j)=>{
      const r=[.121,.111,.108][index];
      for(let n=0;n<11;n++){
        if((j*7+n*31+index)%13===4)continue;
        const px=u+(n-5)*.269;
        set[index].push([px,y+r,v+.137,r]);
        ao(k,px,v+.148,.424,.416,.71,y+.008);
      }
      box(x,y+.069,v+.379,3.239,.046,.035,marine);
      for(let n=-1;n<=1;n+=2)box(x+n*.789,y+.202,v+.387,.029,.358,.034,steel);
    },.204,.399,marine);
    box(x,2.047,-b+.812,1.14,.281,.04,silver);
    for(const s of BOTH)box(x+.494*s,1.871,-b+.812,.038,.168,.042,steel);
    sign(x,2.047,-b+.836,1.101,.258,labels[index],{bg:'#2b6388',fg:white,border:white,res:200});
    for(let j=0;j<3;j++){
      const x1=x+(j-1)*.87;
      const col=[mint,red,turmeric][(j+index)%3];
      box(x1,1.968,z+.031,.72,.281,.523,col);
      box(x1,2.122,z+.031,.768,.059,.547,porcelain);
      box(x1,1.999,z+.299,.22,.064,.018,slate);
    }
  }
  for(let i=0;i<3;i++)sportsBalls(k,set[i],i);
  for(const x of [-6.756,-3.184,.388,4.03])indoorWindow(k,x,3.037,-b,2.779,.899,0,true);
  // A wall rail of different-size badminton racquets and tubes of shuttles.
  box(3.936,1.434,-b+.102,2.942,1.669,.163,'#779ca8');
  for(let j=0;j<9;j++)racket(k,2.735+j*.299,1.942,-b+.247,[red,turmeric,marine,mint][j%4]);
  for(let j=0;j<9;j++)racket(k,2.735+j*.299,1.116,-b+.247,[marine,mint,turmeric,red][j%4]);
  box(3.936,.261,-b+.293,2.973,.424,.52,alloy);
  for(let j=0;j<24;j++){
    const x=2.665+j*.109;
    cyl(x,.671,-b+.376,.041,.041,.391,[mint,marine,red][j%3],10);
    cyl(x,.684,-b+.376,.043,.043,.129,white,10);
    cyl(x,.866,-b+.376,.043,.043,.021,turmeric,10);
  }
  rect(3.936,-b+.293,2.973,.52,.878);
  // Counter, loan cards and relay batons.
  table(k,3.962,.193,2.985,.716,false,.965);
  box(3.962,.48,.541,2.951,.904,.079,marine);
  sign(3.962,.55,.589,1.049,.352,'借还处',{bg:'#255273',fg:white,tracking:.18,res:256});
  paperwork(k,3.527,.969,.206,'器材借还',-.14);
  pencils(k,4.193,.971,.169);mug(k,5.117,.97,.247,turmeric);
  for(let j=0;j<5;j++){
    const z=.027+j*.061;
    beam(2.68,1.002,z,3.074,1.002,z,.023,[mint,marine,turmeric,red,slate][j]);
  }
  for(const s of BOTH)for(let j=0;j<4;j++){
    const x=s*(a-1.326),z=b-.667;
    box(x,.186+.244*j,z,1.977,.229,.958,['#247e7a','#438fd0'][j%2]);
    box(x,.246+.244*j,z-.489,.243,.044,.036,slate);
    box(x,.251+.244*j,z-.511,.19,.017,.026,porcelain);
    if(j===0){rect(x,z,1.978,1.031,1.021);ao(k,x,z,2.5,1.55)}
  }
  notice(k,a-1.471,1.727,-b+.027,2.431,1.41,'放学后球具借还',['借球请记下班级和件数','球拍成对，接力棒成组','用完的球请放回原架','归还前请确认器材完好'],marine);
  for(let i=0;i<3;i++){
    const x=a-1.977+i*.533;
    box(x,.059,-b+.413,.397,.086,.397,slate);
    for(let j=0;j<=i+1;j++)cyl(x,.337+j*.093,-b+.413,.037,.169,.464,'#ea732d',12);
    cyl(x,.482+i*.093,-b+.413,.092,.116,.076,white,12);
  }
  rect(a-1.434,-b+.413,1.568,.414,.793);
  local(-3.64,0,b-.586,pi,()=>{
    rack(k,0,0,3.1,.649,2,(x,y,z,j)=>{
      for(let i=-3;i<=3;i++){
        const px=i*.39;
        cyl(px,y+.138,z,.148,.148,.462,j?marine:'#40938d',14,0,Q);
        cyl(px,y+.138,z+.247,.134,.134,.018,j?'#79a2be':'#85baaa',14,0,Q);
        cyl(px,y+.138,z+.261,.026,.026,.02,dark,9,0,Q);
      }
    },.092,.329,steel);
  });
  M.npcs=[[6.324,.198,-1.499]];
  M.spots=[
    {x:-6.058,z:-.226,label:'看看篮球架',text:'橙色的新球只用过一场班赛。隔壁一筐旧球，反倒是大家抢着拿。'},
    {x:3.534,z:1.477,label:'翻看借还册',text:'今天借走了七副羽毛球拍，已经还回来六副。最后一场还在打。'},
    {x:3.813,z:-1.127,label:'检查球拍',text:'手胶刚换过，筒里还剩三只新球。刚好够傍晚约一场双打。'}
  ];
}


function skyline(c,w,h){
  const r=randomStream(31),g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#183956');g.addColorStop(.54,'#578b99');g.addColorStop(.69,'#e9af71');g.addColorStop(1,'#294d63');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#ffe89c';c.beginPath();c.arc(w*.756,h*.379,h*.123,0,pi*2);c.fill();
  for(let j=0;j<85;j++){
    c.fillStyle='#f6f2cc8a';c.fillRect(w*r(),h*.377*r(),1.6,1.6);
  }
  for(let row=0;row<2;row++)for(let i=0;i<17;i++){
    const x=i*w/16.45,ww=.046*w+r()*.031*w,hh=h*(.106+r()*.204+(row?0:.074)+(i===9||i===10?.368:0)),y=h*.876-hh;
    c.fillStyle=row?'#16364b':'#487383';c.fillRect(x,y,ww,hh);
    for(let a=0;a<4;a++)for(let b=0;b<Math.floor(hh/19)-1;b++){
      c.fillStyle=r()>.65?'#ffcd74':'#5897a3';c.fillRect(x+ww*(.13+.217*a),y+12+b*19,ww*.118,7.5);
    }
  }
  for(let j=0;j<75;j++){
    c.fillStyle=j%4?'#f7c56e77':'#a9d6d693';c.fillRect(w*r(),h*(.878+.122*r()),w*r()*.093,2.2);
  }
  c.fillStyle=white;c.font='800 '+Math.round(h*.113)+'px "Microsoft YaHei"';
  c.fillText('郡园的灯光',w*.055,h*.211);
  c.font='600 '+Math.round(h*.052)+'px "Microsoft YaHei"';
  c.fillText('离开教室前，记得关灯。',w*.057,h*.304);
}
function bench(k,x,z,w,a=0){
  k.local(x,0,z,a,()=>{
    ao(k,0,0,w*1.273,.929,.57);
    for(let j=0;j<5;j++)k.box(0,.439,(j-2)*.093,w,.077,.087,j%2?oak:wheat);
    for(const s of BOTH){
      for(const t of BOTH)k.box(s*(w*.5-.188),.217,t*.18,.08,.439,.065,slate);
      k.box(s*(w*.5-.188),.395,0,.078,.067,.48,steel);
    }
    k.rect(0,0,w,.498,.499);
  });
}
function gallery(k,M){
  const {w,d}=M,a=w/2,b=d/2,{box,sign}=k;
  box(0,1.964,-b+.09,3.487,1.914,.149,slate);
  sign(0,1.964,-b+.172,3.37,1.798,skyline,{res:1024});
  for(const s of BOTH){
    notice(k,s*2.641,1.874,-b+.006,1.134,1.728,s===1?'节能小事':'郡园微光',s===1?
      ['晴天拉开窗帘','离开随手关灯','空教室关风扇','物品循环使用']:
      ['晨读的第一束光','午后的球赛','傍晚的自习室','路灯下的树影'],s===1?mint:marine);
    plant(k,s*2.846,0,-b+.752,1.18);
    bench(k,s*2.406,.671,1.623);
    indoorWindow(k,s*a,2.899,0,2.41,.856,-s*Q,true);
    box(s*1.417,.456,-b+.371,.481,.912,.514,'#b1bfb8');
    box(s*1.417,.934,-b+.371,.554,.073,.571,porcelain);
    plant(k,s*1.417,.974,-b+.371,.541);
    k.rect(s*1.417,-b+.371,.568,.597,1.284);
  }
  M.spots=[
    {x:0,z:-1.326,label:'看节能海报',text:'海报上的国金中心映在湘江里。晚风吹过，楼下的操场也亮灯了。'},
    {x:2.103,z:-.83,label:'看校园倡议',text:'文艺节剩下的彩纸，正好拿去做第二天班会的小书签。'}
  ];
}
function mirror(c,w,h){
  const g=c.createLinearGradient(0,0,w*.81,h);
  g.addColorStop(0,'#b9ced2');g.addColorStop(.62,'#a2bbbc');g.addColorStop(1,'#6f9498');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){
    c.fillStyle='#7c9d9f70';c.fillRect(w*i/3,h*.34,w*.323,h*.66);
    c.fillStyle='#e8f3e754';c.fillRect(w*(i/3+.032),h*.215,w*.269,h*.096);
  }
  for(const [x,dx] of [[.22,.11],[.36,.054],[.95,.17]]){
    c.fillStyle='#f6f9f451';c.beginPath();c.moveTo(x*w,0);c.lineTo((x+dx)*w,0);c.lineTo((x+dx-.21)*w,h);c.lineTo((x-.21)*w,h);c.fill();
  }
}
function sink(k,x,z,width,count,back=true){
  const {box,sign,beam,cyl,rect}=k;
  ao(k,x,z,width*1.36,1.251,.49);
  box(x,.727,z,width,.161,.601,porcelain);
  box(x,.813,z-.274,width,.159,.074,silver);
  box(x,.609,z,width-.041,.157,.512,white);
  if(back){
    box(x,1.581,z-.281,width,1.135,.069,silver);
    sign(x,1.586,z-.238,width-.091,1.041,mirror,{res:512});
    box(x,2.162,z-.207,width+.016,.086,.211,white);
  }
  for(let i=0;i<count;i++){
    const px=x+(i-(count-1)/2)*width/count;
    box(px,.816,z+.017,.557,.039,.36,'#b4c9c9');
    box(px,.832,z+.017,.441,.014,.258,'#7e989a');
    for(const s of BOTH){
      box(px+s*.293,.824,z+.017,.074,.065,.441,white);
      box(px,.824,z+.017+s*.197,.574,.073,.057,white);
    }
    cyl(px,.846,z+.012,.037,.037,.01,slate,10);
    beam(px,.811,z-.191,px,.969,z-.191,.026,steel);
    beam(px,.966,z-.191,px,.966,z-.036,.022,alloy);
    beam(px,.989,z-.191,px,.989,z-.073,.016,slate);
    beam(px,.52,z,px,.19,z,.043,porcelain);beam(px,.19,z,px,.19,z-.321,.043,porcelain);
  }
  for(const s of BOTH)box(x+s*(width/2-.093),.262,z,.084,.525,.422,white);
  rect(x,z,width,.643,.936);
}
function restroom(k,M){
  const {w,d}=M,a=w/2,b=d/2,{box,local,sign,rect,cyl}=k;
  local(-a+.357,0,.16,Q,()=>{
    sink(k,0,0,3.267,4);
    sign(0,2.424,-.342,1.383,.27,'洗手后请关水',{bg:mint,fg:white,res:320,tracking:.12});
    for(const s of BOTH){
      box(s*1.784,1.22,-.236,.205,.387,.158,white);
      box(s*1.784,1.287,-.151,.13,.237,.039,'#b1d8e2');
      box(s*1.784,1.023,-.186,.077,.104,.072,steel);
    }
  });
  const x=a-.774;
  for(let j=-2;j<=2;j++){
    const z=j*1.142-.284;
    box(x,1.166,z,1.516,2.138,1.123,'#628987');
    box(x-.776,1.176,z,.082,2.073,.998,'#7fb3b0');
    box(x-.79,2.287,z,.17,.067,1.158,silver);
    box(x-.82,1.14,z+.354,.04,.156,.055,white);
    cyl(x-.851,1.268,z+.354,.039,.039,.039,slate,12,0,0,Q);
    for(const s of BOTH){
      box(x-.779,1.157,z+.55*s,.13,2.136,.081,porcelain);
      box(x-.779,.051,z+.55*s,.1,.104,.076,steel);
    }
  }
  rect(x-.041,-.284,1.648,5.737,2.291);
  indoorWindow(k,0,2.729,-b,3.79,.754,0,true);
  indoorWindow(k,0,2.877,b,2.31,.254,pi);
  notice(k,-.46,1.721,-b+.014,1.53,.83,'请保持整洁',['请把纸巾放进纸篓','洗手后记得关水'],mint);
  const p=-a+.633;
  cyl(p,.317,-b+.596,.233,.202,.618,slate,16);cyl(p,.622,-b+.596,.249,.249,.051,silver,16);
  cyl(p,.659,-b+.596,.176,.181,.04,dark,16);k.circle(p,-b+.596,.254,.661);
  for(let j=0;j<3;j++){
    box(-.488,.014,-1.009+j*.978,1.719,.021,.861,'#659b9e');
    for(let i=0;i<8;i++)box(-.488,.031,-1.353+j*.978+i*.1,1.64,.011,.026,'#8db8ae');
  }
  M.spots=[{x:-.884,z:-.106,label:'洗把脸',text:'凉水扑在脸上，刚跑完一圈的热气慢慢散了。'}];
}


function bookshelf(k,x,z,w,count=3,angle=0,seed=0){
  const rnd=randomStream(1301+seed);
  k.local(x,0,z,angle,()=>{
    const {box}=k;
    const levels=4,h=.198+levels*.423;
    box(0,h*.5,-.155,w-.034,h,.055,'#714e3a');
    for(const s of BOTH)box(s*(w/2-.052),h*.5,0,.093,h,.377,wheat);
    for(let i=1;i<count;i++)box((i/count-.5)*w,h*.5,0,.051,h,.361,oak);
    rack(k,0,0,w,.381,levels,(x,y,z,j)=>{
      const step=w/count;
      for(let i=0;i<count;i++){
        const edge=-w/2+i*step+.12,px=edge+step/2-.105;
        if((i+j+seed)%5===2){
          for(let n=0;n<6;n++){
            box(px+.015*Math.sin(n),y+.021+.041*n,z,.356,.039,.243,books[(n+j)%8],.049*Math.sin(n));
            box(px+.015*Math.sin(n),y+.021+.041*n,z+.016,.326,.028,.222,white,.049*Math.sin(n));
          }
          continue;
        }
        let px1=edge;
        while(px1<edge+step-.297){
          const b=.036+.039*rnd(),hh=.227+.118*rnd(),col=books[Math.floor(8*rnd())];
          box(px1+b/2,y+hh*.5,z,b-.003,hh,.238,col);
          box(px1+b/2,y+.044,z+.121,b*.84,.021,.009,white);
          if(rnd()>.41)box(px1+b/2,y+hh-.049,z+.121,b*.616,.008,.008,white);
          px1+=b;
        }
      }
    },.198,.423,oak,false);
  });
}
function couch(k,x,z,w,a=0,col=mint){
  const {box,rect,local}=k;
  local(x,0,z,a,()=>{
    ao(k,0,0,w*1.46,1.241,.57);
    box(0,.213,0,w,.252,.775,slate);
    box(0,.555,-.32,w,.71,.175,col,0,-.107);
    const n=Math.max(2,Math.round(w/.718)),width=(w-.198)/n;
    for(let i=0;i<n;i++){
      const px=(i-(n-1)/2)*width;
      box(px,.363,.065,width-.013,.141,.646,col);
      box(px,.652,-.213,width-.031,.493,.148,col,0,-.18);
      box(px,.436,.333,width-.04,.014,.024,'#adc4bb');
    }
    for(const s of BOTH){
      box(s*(w/2-.056),.447,.025,.135,.36,.743,col);
      for(const t of BOTH)box(s*(w/2-.117),.062,t*.249,.058,.115,.08,oak);
    }
    box(-w*.29,.638,-.051,.393,.378,.176,'#db9e52',.067,-.24,.132);
    rect(0,0,w+.01,.828,.889);
  });
}
function water(k,x,z,a=0){
  k.local(x,0,z,a,()=>{
    const {box,cyl,rect}=k;
    ao(k,0,0,.803,.856,.56);
    box(0,.485,0,.449,.946,.425,porcelain);
    box(0,.62,.209,.349,.373,.028,slate);
    box(0,.487,.257,.396,.049,.146,alloy);
    for(const s of BOTH)box(.093*s,.788,.254,.059,.064,.079,s===1?marine:red);
    box(0,.94,0,.481,.087,.438,steel);
    cyl(0,1.01,0,.128,.082,.105,'#93c3d1',16);
    cyl(0,1.243,0,.149,.145,.382,'#6099af',16);
    for(const y of [1.075,1.13,1.346,1.421])cyl(0,y,0,.156,.156,.027,'#93bbcb',16);
    cyl(0,1.251,0,.15,.15,.094,white,16);
    rect(0,0,.479,.51,1.45);
  });
}
function wallClock(k,x,y,z,a=0){
  k.local(x,y,z,a,()=>{
    k.cyl(0,0,.088,.232,.232,.08,slate,28,0,Q);
    k.sign(0,0,.136,.429,.429,(c,W,H)=>{
      c.translate(W/2,H/2);c.scale(W/2,H/2);c.fillStyle=white;
      c.beginPath();c.arc(0,0,.993,0,pi*2);c.fill();
      c.fillStyle=dark;
      for(let j=0;j<60;j++){
        c.rotate(pi/30);
        c.fillRect(-.014,-.932,.028,j%5?.048:.122);
      }
      c.rotate(pi*.894);c.fillRect(-.04,-.56,.08,.611);
      c.rotate(-pi*.94);c.fillRect(-.022,-.792,.044,.848);
      c.rotate(pi*.374);c.fillStyle=red;c.fillRect(-.013,-.799,.026,1.04);
    },{bg:null,res:168});
  });
}
function scenic(k,x,y,z,w,h,a=0){
  k.local(x,y,z,a,()=>{
    k.box(0,0,.076,w+.103,h+.102,.099,oak);
    k.sign(0,0,.132,w,h,(c,W,H)=>{
      const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#93bfcd');sky.addColorStop(.649,'#f1e3bc');sky.addColorStop(1,'#83aeac');
      c.fillStyle=sky;c.fillRect(0,0,W,H);
      c.fillStyle='#fff8db';c.beginPath();c.arc(W*.66,H*.316,H*.128,0,pi*2);c.fill();
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(0,H);
        for(let i=0;i<=60;i++){
          const u=i/60;c.lineTo(u*W,H*(.448+j*.086+.079*Math.sin(u*11+j*1.68)+.026*Math.sin(u*29+j*.54)));
        }
        c.lineTo(W,H);c.fillStyle=['#8baba4','#617f7b','#456865'][j];c.fill();
      }
      c.fillStyle='#76aaa8';c.fillRect(0,H*.695,W,H*.305);
      c.fillStyle='#f4dca5';
      for(let j=0;j<42;j++)c.fillRect(W*(.557+.12*Math.sin(j*13.19)),H*(.712+.0061*j),W*.123,H*.0082);
      c.fillStyle='#f8f1df';c.font='700 '+Math.round(H*.123)+'px "KaiTi"';
      c.fillText('岳麓秋色',W*.076,H*.231);
    },{res:640});
  });
}
function openBook(k,x,y,z,a=0){
  k.local(x,y,z,a,()=>{
    for(const s of BOTH){
      k.box(s*.096,.018,0,.193,.031,.24,marine);
      k.box(s*.096,.043,0,.187,.021,.23,'#fbf6de',0,0,s*.05);
      for(let i=0;i<10;i++)k.box(s*.096,.057,-.081+i*.017,.132-.016*(i%3),.004,.004,steel,0,0,s*.05);
    }
  });
}
function exchange(k,M){
  const {w,d,floor}=M,a=w/2,b=d/2;
  const {box,sign,rect}=k;
  wallClock(k,a-.008,2.331,.516,-Q);
  plant(k,-a+.612,0,b-.622,1.116);
  if(floor===1){
    scenic(k,0,1.823,-b+.009,2.716,1.278);
    couch(k,0,-b+.544,2.717,0,'#4d807c');
    couch(k,-a+.74,-1.466,2.143,Q,'#597883');
    table(k,0,-1.744,1.83,.803,true,.49);
    openBook(k,-.351,.495,-1.728,-.148);mug(k,.461,.497,-1.832);plant(k,.691,.497,-1.581,.35);
    notice(k,-a+.001,1.7,2.399,1.642,1.117,'交流活动',['周二 · 长沙方言','周四 · 校园讲解','周五 · 城市风物'],marine,Q);
    bookshelf(k,a-.304,-1.887,2.831,3,-Q,7);
    plant(k,a-.566,0,-b+.48,.885);
    water(k,-a+.427,2.195,Q);
    M.npcs=[[-2.432,-.097,1.193]];
    M.spots=[
      {x:-1.422,z:-.847,label:'看看长沙画册',text:'翻到折角的那一页，老街里有家卖糖油坨坨的小店。'},
      {x:a-1.375,z:-1.723,label:'找英文读物',text:'书页里夹了张手绘小地图，从南门口一路画到了湘江边。'}
    ];
  }else if(floor===2){
    box(0,1.713,-b+.061,4.366,1.462,.123,alloy);
    sign(0,1.713,-b+.135,4.217,1.331,(c,W,H)=>{
      c.fillStyle='#f0f2e8';c.fillRect(0,0,W,H);c.textAlign='center';
      c.fillStyle=marine;c.font='bold '+H*.201+'px Georgia';c.fillText('An afternoon in Changsha',W/2,H*.29);
      c.fillStyle=slate;c.font=H*.129+'px Georgia';c.fillText('What would you show a visitor?',W/2,H*.552);
      c.fillStyle='#226c5b';c.font='bold '+H*.128+'px "Microsoft YaHei"';c.fillText('街巷       江风       校园       旧时光',W/2,H*.818);
    },{res:768});
    box(0,.966,-b+.184,4.446,.052,.197,silver);
    for(const s of BOTH){
      const x=s*1.997;
      table(k,x,-.438,2.067,1.058);openBook(k,x+.396,.791,-.378,.152);
      pencils(k,x-.219,.79,-.517);mug(k,x-.647,.79,-.187,mint);
      for(const t of BOTH)for(const j of BOTH)stool(k,x+t*.487,-.438+j*.894,true,j===1?marine:mint,j===1?0:pi);
    }
    water(k,-a+.416,-b+.697);
    notice(k,a-.014,1.72,-1.578,1.797,1.254,'今日话题',['放学去哪里走走','最熟悉的一条街','记忆里的一首歌'],mint,-Q);
    M.npcs=[[-.598,-2.938,pi-.23]];
    M.spots=[
      {x:0,z:-2.381,label:'读今日话题',text:'要带一个第一次来长沙的人逛半天，你会从哪里出发？'},
      {x:.648,z:.811,label:'看单词卡',text:'一摞单词卡里，每一张背面都画着对应的校园景物。'}
    ];
  }else{
    for(const s of BOTH)bookshelf(k,s*1.895,-b+.334,3.602,4,0,s+4);
    table(k,0,-.764,3.689,1.22);
    for(const s of BOTH)for(let i=-1;i<=1;i++)stool(k,i*1.145,-.764+s*.947,true,'#547c82',s===1?0:pi);
    openBook(k,.098,.794,-.377,.13);openBook(k,-1.173,.794,-1.09,pi-.15);
    paperwork(k,1.211,.796,-.691,'读书摘记',.17);pencils(k,-.557,.79,-.744);
    couch(k,-a+.61,1.276,1.987,Q,'#56827a');
    indoorWindow(k,a,1.754,-1.607,2.897,1.466,-Q);
    plant(k,a-.692,0,-b+.71,.977);
    M.npcs=[[2.727,-2.8,-.27]];
    M.spots=[
      {x:0,z:-2.725,label:'翻翻外文书',text:'书脊被翻得有点软，封面上的借阅卡却保存得很平整。'},
      {x:-2.576,z:1.373,label:'在窗边歇一会儿',text:'一阵哨声从操场传进来。有人把书翻到了下一页。'}
    ];
  }
}


function appliance(k,x,z,a,number){
  k.local(x,0,z,a,()=>{
    const {box,cyl,sign,rect}=k;
    ao(k,0,0,1.172,1.188,.57);
    box(0,.489,0,.739,.924,.695,porcelain);
    box(0,.96,0,.768,.052,.724,white);
    box(0,.826,.355,.706,.177,.047,alloy);
    box(-.194,.836,.384,.237,.088,.024,silver);
    box(.18,.835,.387,.246,.088,.033,dark);
    sign(.18,.837,.409,.179,.067,'0'+number,{bg:dark,fg:'#9dd19e',res:96});
    cyl(.009,.837,.413,.059,.059,.07,white,14,0,Q);
    for(const [r,d,col] of [[.266,.37,steel],[.23,.402,alloy],[.201,.421,dark],[.15,.429,'#375567']])
      cyl(0,.438,d,r,r,.056,col,24,0,Q);
    box(.135,.512,.466,.029,.124,.014,'#91aab5',0,0,.497);
    box(.116,.58,.466,.028,.051,.014,'#cadae1',0,0,.749);
    box(0,.074,.358,.653,.039,.028,steel);
    rect(0,.041,.787,.824,.994);
  });
}
function clockBoard(k,x,z){
  k.local(x,.787,z,0,()=>{
    const {box,cyl}=k;
    box(0,.026,0,.593,.041,.619,wheat);
    for(let i=-4;i<=4;i++){
      box(i*.0631,.051,0,.003,.005,.539,oak);
      box(0,.052,i*.065,.518,.005,.003,oak);
    }
    for(const [x,z,c] of [[0,0,0],[1,1,1],[-1,1,0],[2,2,1],[1,-1,0],[-2,1,1],[-1,2,0],[2,.0,1],[1,2,0]]){
      cyl(x*.0631,.064,z*.065,.022,.024,.021,c?dark:white,10);
    }
    for(const s of BOTH){
      cyl(s*.455,.063,0,.104,.079,.113,oak,18);
      cyl(s*.455,.117,0,.094,.094,.017,s===1?slate:porcelain,18);
      for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++)cyl(s*.455+j*.043,.136,q*.046,.019,.02,.014,s===1?dark:white,9);
    }
  });
}
function staff(k,M){
  const {w,d,floor}=M,a=w/2,b=d/2,{local,box,sign,rect,cyl}=k;
  wallClock(k,a-.003,2.225,1.362,-Q);
  indoorWindow(k,a,1.917,-3.721,2.776,1.397,-Q);
  indoorWindow(k,-a,1.917,-4.329,2.531,1.355,Q);
  indoorWindow(k,-a,1.911,3.864,2.646,1.321,Q);
  plant(k,-a+.567,0,b-.58,1.3);
  if(floor!==2)bench(k,-a+.569,3.911,2.173,Q);
  if(floor===1){
    notice(k,-1.729,1.766,-b+.018,2.267,1.311,'本周值日',['周一 · 整理书报','周三 · 养护绿植','周五 · 收好桌椅','周末 · 清洁活动室'],mint);
    scenic(k,a-.008,1.782,-1.174,1.872,1.042,-Q);
    table(k,-1.787,-4.084,2.524,.936,true,.842);
    stool(k,-1.493,-4.917,true,slate,pi);
    paperwork(k,-1.106,.85,-4.122,'交班记录',.142);mug(k,-2.681,.845,-3.969);pencils(k,-2.372,.847,-4.226);
    water(k,a-.56,-b+.796);
    couch(k,-a+.703,.094,2.836,Q,'#537e82');
    table(k,-1.676,.114,.796,1.959,true,.468);openBook(k,-1.722,.472,.299,-Q);
    couch(k,a-.666,.136,2.346,-Q,'#748c7d');
    bookshelf(k,.959,-b+.307,2.893,3,0,2);
    notice(k,a-.006,1.844,3.621,1.691,1.148,'职工活动',['二楼 · 洗衣','三楼 · 茶水','四楼 · 对弈'],marine,-Q);
    M.spots=[
      {x:-1.395,z:-2.767,label:'看交班记录',text:'“木工房门前的小凳已经修好。”最后还补了一句“谢谢师傅”。'},
      {x:-.676,z:.002,label:'翻翻晚报',text:'副刊上写着学院街，配了一幅淡淡的钢笔画。'}
    ];
  }else if(floor===2){
    local(0,0,-b+.366,0,()=>sink(k,0,0,3.348,3));
    plant(k,a-.656,0,-b+.74,1.061);
    for(let i=0;i<4;i++){
      const z=-3.906+i*.953;
      appliance(k,-a+.448,z,Q,i+1);
      if(i%2===0){
        cyl(-a+.445,1.139,z,.069,.087,.293,mint,12);
        cyl(-a+.445,1.303,z,.05,.052,.047,white,12);
      }
    }
    table(k,a-1.01,-2.32,1.316,2.869,false,.923);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++)
      box(a-1.017,.97+i*.097,-3.194+.843*j,.688,.089,.472,[mint,red,'#809bbb',white][(i+j)%4],.0195*i);
    for(let n=0;n<4;n++){
      const x=-a+.46+.343*n;
      box(x,.257,2.449,.285,.386,.491,alloy);
      box(x,.466,2.449,.315,.062,.528,white);
      for(let i=0;i<4;i++)box(x,.156+i*.061,2.697,.21,.027,.019,slate);
    }
    rect(-a+.997,2.446,1.42,.577,.524);
    notice(k,a-.013,1.67,.169,1.721,1.19,'洗衣间公约',['衣物及时取走','台面保持干燥','空篮放回原处'],mint,-Q);
    bench(k,-a+.564,4.48,1.439,Q);
    M.spots=[
      {x:-a+1.711,z:-1.847,label:'听洗衣机的声音',text:'滚筒轻轻转着，窗外偶尔传来几声篮球落地的闷响。'},
      {x:a-2.638,z:-2.573,label:'看叠好的毛巾',text:'格子和条纹分了两摞。烘过的棉布摸上去还有点暖。'}
    ];
  }else if(floor===3){
    local(-1.344,0,-b+.368,0,()=>sink(k,0,0,2.59,2,false));
    water(k,a-.674,-b+1.025);
    notice(k,-.38,1.901,-b+.012,2.166,.952,'茶水间',['杯子用后洗净放回','离开时带上自己的东西'],mint);
    for(const s of BOTH){
      const x=s*1.942;
      table(k,x,-2.727,2.145,1.113);
      for(const t of BOTH)for(const j of BOTH)
        stool(k,x+j*.446,-2.727+t*.93,true,j===1?oak:mint,t===1?0:pi);
      mug(k,x-.51,.798,-2.612);mug(k,x+.414,.798,-2.913,mint);
      cyl(x,.897,-2.73,.091,.119,.207,'#996143',15);
      cyl(x,1.014,-2.73,.107,.112,.046,'#c69058',15);
      cyl(x,1.059,-2.73,.022,.031,.054,oak,12);
      k.beam(x+.079,.88,-2.73,x+.226,.975,-2.73,.029,oak);
    }
    rack(k,-1.973,.875,2.381,.637,2,(x,y,z,j)=>{
      for(let n=-3;n<=3;n++)mug(k,x+.257*n,y+.009,z,books[(n+4+j)%8]);
    },.228,.377);
    plant(k,-1.375,1.001,.927,.508);
    couch(k,a-.715,1.442,2.098,-Q,'#798871');
    M.spots=[
      {x:-.426,z:-2.671,label:'闻闻茶香',text:'茶叶沉在杯底，一丝清香飘到走廊。'},
      {x:-1.764,z:1.957,label:'看看杯架',text:'杯子按颜色排成一行。上面的小贴纸已经洗得有点发白。'}
    ];
  }else{
    scenic(k,0,1.841,-b+.012,2.858,1.411);
    bookshelf(k,-a+.309,-3.972,2.983,3,Q,6);
    couch(k,0,-b+.697,2.883,0,'#597582');
    water(k,a-.631,-b+.636);
    table(k,1.313,-2.837,1.516,1.326);clockBoard(k,1.313,-2.837);
    for(const s of BOTH)stool(k,1.313,-2.837+s*1.028,true,mint,s===1?0:pi);
    table(k,-1.85,.412,1.739,1.215);
    for(const s of BOTH)stool(k,-1.85,.412+s*.922,true,oak,s===1?0:pi);
    openBook(k,-2.086,.791,.354);mug(k,-1.347,.796,.671);
    couch(k,a-.731,1.069,2.082,-Q,'#688473');
    M.spots=[
      {x:-.149,z:-2.839,label:'看看棋局',text:'两只棋罐都没盖上。白子只差一步就能连成五颗。'},
      {x:-.409,z:.58,label:'读活动室的书',text:'翻开一本旧书，里面夹着一片干透的香樟叶。'}
    ];
  }
}


function fanCoilAndTrim(k,M){
  const {box,local,cyl,beam}=k,{w,d,h,variant:v}=M,a=w/2,b=d/2;
  // Wall-mounted air units, fan grilles and the exposed ceiling joints of the small rooms.
  for(const s of BOTH)local(s*(a-.082),0,0,-s*Q,()=>{
    if(s===1&&v!==4||s===-1&&v===2){
      const y=h-.479,z0=v===6?-1.1:0;
      if(v===3)return;
      box(z0,y,.072,1.278,.368,.299,white);
      box(z0,y+.035,.233,1.221,.223,.031,'#e8eeee');
      box(z0,y-.091,.227,1.124,.079,.043,slate);
      for(let i=0;i<3;i++)box(z0,y-.062-.031*i,.262,1.138,.021,.072,silver,0,-.239);
      box(z0+.438,y+.078,.257,.144,.051,.016,steel);
      box(z0+.479,y+.078,.268,.019,.034,.011,'#a3d079');
      beam(z0-.59,y+.083,.127,z0-1.12,y+.083,.127,.031,white);
      beam(z0-1.12,y+.083,.127,z0-1.12,h-.087,.127,.031,white);
    }
  });
  for(const s of BOTH){
    if(v===6){
      box(0,h-.095,s*2.416,w,.184,.163,white);
      for(const t of BOTH)box(t*(a-.073),h*.5,s*2.416,.134,h,.169,'#dddcd2');
    }
    box(s*(a-.165),h*.5,-b+.098,.064,h,.062,'#acbfb9');
    for(const y of [.429,1.734])box(s*(a-.165),y,-b+.104,.087,.059,.089,alloy);
  }
  if(v!==4)for(const s of BOTH){
    const x=s*(a-.63);
    if(s===1&&v>=5)continue;
    box(x,.426,b-.045,.241,.137,.054,porcelain);
    for(const t of BOTH){
      for(const m of BOTH)box(x+.052*t+.021*m,.411,b-.077,.009,.028,.008,slate,0,0,m*.34);
      box(x+t*.053,.443,b-.077,.009,.021,.008,slate);
    }
  }
  for(const side of BOTH)if(v<=4||side<0){
    const x=side*(a-.543),z=b-.801;
    box(x,h-.03,z,.596,.067,.48,alloy);
    box(x,h-.072,z,.537,.036,.421,dark);
    for(let j=-4;j<=4;j++)box(x,h-.098,z+.043*j,.51,.016,.021,silver,0,-.296);
  }
  cyl(.174,h-.069,.116,.111,.092,.119,porcelain,16);
}


function workshopFront(k,v,w){
  const {box,sign,rect,cyl,beam}=k;
  if(v===1){
    const x=-2.49,z=.637;
    box(x,.468,z,1.52,.094,.431,pine);
    for(let i=0;i<4;i++)box(x,.521,z-.152+.1*i,1.464,.013,.092,wheat);
    for(const s of BOTH){
      for(const t of BOTH)box(x+.526*s,.224,z+.152*t,.082,.453,.092,oak,0,0,s*.102);
      box(x,.263,z+.139*s,1.055,.079,.071,wheat);
    }
    rect(x,z,1.621,.557,.537);
    for(let j=0;j<6;j++){
      const px=2.357+j*.158,h=.814+.117*(j%4);
      box(px,.5*h,.481,.139,h,.051,[oak,wheat,pine][j%3],0,-.278);
    }
    box(2.753,.209,.651,1.198,.274,.086,oak);
    for(const s of BOTH)box(2.753+s*.581,.208,.459,.07,.393,.419,slate);
    rect(2.753,.451,1.214,.636,1.135);
  }else if(v===0){
    const x=2.289,z=.598;
    box(x,.179,z,1.038,.091,.594,alloy);
    for(const s of BOTH)for(const t of BOTH){
      cyl(x+s*.404,.082,z+t*.227,.073,.073,.044,dark,10,0,Q);
      cyl(x+s*.404,.082,z+t*.227,.031,.031,.054,silver,10,0,Q);
    }
    for(const s of BOTH)beam(x+.472,.186,z+s*.233,x+.487,.861,z+s*.233,.022,steel);
    beam(x+.487,.861,z-.233,x+.487,.861,z+.233,.027,dark);
    cartons(k,x-.079,.227,z,.67,.421,.454,pine);
    cartons(k,x-.119,.65,z-.024,.536,.336,.387,'#c39760');
    rect(x,z,1.048,.652,1.0);
  }else{
    sign(-1.721,1.771,.041,.633,.601,(c,W,H)=>{
      c.fillStyle='#215974';c.fillRect(0,0,W,H);
      c.fillStyle=white;c.fillRect(W*.487,H*.127,W*.027,H*.747);
      for(const x of [.272,.727]){
        c.beginPath();c.arc(W*x,H*.242,H*.081,0,2*pi);c.fill();
        c.fillRect(W*(x-.065),H*.35,W*.13,H*.266);
        if(x>.5){
          c.beginPath();c.moveTo(W*x,H*.316);c.lineTo(W*(x+.137),H*.683);c.lineTo(W*(x-.137),H*.683);c.fill();
        }
        for(const s of BOTH)c.fillRect(W*(x+s*.043-.025),H*.574,W*.05,H*.271);
      }
    },{res:192});
    box(1.857,.643,.213,.384,1.28,.361,'#819591');
    box(1.857,.656,.421,.307,1.209,.086,alloy);
    box(1.857,1.165,.473,.226,.126,.046,slate);
    box(1.857,1.162,.496,.144,.059,.018,porcelain);
    rect(1.857,.253,.389,.449,1.29);
  }
}
function housingFront(k,v,w){
  const {box,rect,sign,patch}=k;
  if(v===5){
    // Terminate the drive in a shallow stone forecourt with a channel drain.
    patch(0,1.376,w-.094,2.773,'#afb6b3',.018);
    for(let n=0;n<4;n++)patch(0,.679*n+.09,w-.112,.019,'#939da0',.021);
    for(let n=-4;n<=4;n++)patch(n,1.357,.017,2.681,'#939da0',.022);
    patch(0,2.748,w-.043,.294,slate,.024);
    for(let n=-42;n<=42;n++)patch(.104*n,2.748,.042,.272,alloy,.025);
    for(const side of BOTH) {
      const x=3.161*side;
      box(x,.168,.661,1.989,.313,.594,'#8d968f');
      box(x,.337,.661,2.052,.074,.682,white);
      box(x,.381,.661,1.956,.054,.516,'#776053');
      rect(x,.661,2.059,.682,.864);
      k.shrub(x,.661,1.959,.51,.451,.407,1);
    }
  }else {
    const x=-2.523;
    box(x,.746,.261,1.579,1.033,.427,steel);
    for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
      const px=x+.304*i,py=.446+j*.304;
      box(px,py,.489,.287,.285,.048,j%2?'#abc2bf':'#91aaa7');
      box(px,py+.067,.517,.182,.024,.021,dark);
      sign(px,py-.047,.523,.106,.053,String((j+1)*100+i+3),{bg:white,fg:marine,res:64});
    }
    box(x,1.291,.244,1.672,.074,.533,silver);
    rect(x,.28,1.67,.521,1.32);
    sign(x,1.596,.032,.991,.241,'公共信箱',{bg:'#356768',fg:white,res:192});
  }
}
