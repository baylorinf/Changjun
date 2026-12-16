import * as T from 'three';
import {buildLessonRoom,rollerDrop} from './classroom.js';
import {makeKit,randomStream,contactShadow} from './kit.js';

const pi=Math.PI,half=pi/2;
const steel='#929fa7', chrome='#d0dce0', iron='#415568', cream='#fff9e8';
const blue='#225980', accents=[blue,'#27797b','#955341','#555584'];
const grade=['高一','高二','高二','高三'];
function panel(k,x,y,z,w,d){
  const shadow=contactShadow(w,d);
  shadow.position.set(x,y,z);k.add(shadow);
}

function draw(c,w,h,W,H){
  c.scale(w/W,h/H);
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round';
  return {
    rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)},
    line(points,color,size=1){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.lineWidth=size;c.strokeStyle=color;c.stroke();
    },
    text(str,x,y,size,fill,face='Microsoft YaHei',weight=700){
      c.font=weight+' '+size+'px "'+face+'",sans-serif';c.fillStyle=fill;c.fillText(str,x,y);
    },
    dot(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=fill;c.fill()}
  };
}

function gradient(c,x,y,dx,dy,...colors){
  const g=c.createLinearGradient(x,y,x+dx,y+dy);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}

function workBook(c,w,h){
  const {rect,line,text,dot}=draw(c,w,h,580,390),r=randomStream(92);
  rect(0,0,580,390,'#fffdee');rect(263,0,55,390,gradient(c,263,0,55,0,'#dbcaa611','#a5907581','#dbcaa617'));
  for(const x of [0,289]){
    for(let j=0;j<11;j++)line([x+14,76+j*27,x+271,76+j*27],'#acbebe',1.1);
    line([x+14,52,x+271,52],'#7c999f',2);
  }
  text('抛物线的焦点',142,31,25,'#343e4b','KaiTi');
  text('由定义验算',429,35,23,'#b94b39','KaiTi');
  text('y² = 2px     (p > 0)',145,93,22,'#365877','Georgia');
  line([95,296,95,122,89,134,95,122,101,134],'#345d82',2);
  line([27,204,244,204,232,199,244,204,232,209],'#345d82',2);
  const path=[];
  for(let i=-82;i<=82;i+=2)path.push(95+i*i/64,204+i);
  line(path,'#244d73',2.8);dot(111,204,4,'#bc4628');text('F',120,192,17,'#934936');
  line([79,122,79,291],'#b53f31',2);
  text('l',68,148,19,'#b24836','Georgia');
  const proof=['设 M (x, y) 在抛物线上','焦点 F (p/2, 0)','准线 l 为 x = −p/2',
    'MF² = (x − p/2)² + y²','       = (x − p/2)² + 2px','       = (x + p/2)²',
    '∴ MF = x + p/2','恰等于 M 到 l 的距离'];
  proof.forEach((s,i)=>{
    const y=91+i*27;
    c.save();c.translate(422,y+r()*2);c.rotate(r()*.036-.018);
    text(s,0,0,19,i===2?'#b24c35':'#314566','KaiTi');c.restore();
  });
  for(const y of [86,201,285])line([492,y,500,y+16,549,y-19],'#bf4334',3.4);
  text('焦准距等于 p',131,341,23,'#b24836','KaiTi');
  text('记得检验！',481,350,23,'#b24836','KaiTi');
}

function reading(c,w,h){
  const {rect,line,text}=draw(c,w,h,336,471),r=randomStream(851);
  rect(0,0,336,471,'#fffdf2');
  text('长沙市长郡中学',168,30,23,'#30333d','SimSun');
  text('周 练   ·   答 题 卡',168,62,15,'#30333d','SimSun');
  for(let j=0;j<3;j++){
    const y=j*122+86;
    for(let i=0;i<=9;i++)line([27+i*31,y,27+i*31,y+93],'#bf7658',1.1);
    for(let i=0;i<=4;i++)line([27,y+i*23.25,306,y+i*23.25],'#bf7658',1.1);
    const words=['山不在高，有仙则名。水不在深，有龙则灵。斯是陋室，惟吾德馨。',
      '苔痕上阶绿，草色入帘青。谈笑有鸿儒，往来无白丁。',
      '可以调素琴，阅金经。无丝竹之乱耳，无案牍之劳形。'][j];
    [...words].forEach((s,t)=>{
      const x=41+(t%9)*31,Y=y+12+Math.floor(t/9)*23;
      c.save();c.translate(x+r()*2,Y+r()*2);c.rotate((r()-.5)*.18);
      text(s,0,0,19,'#303747','KaiTi',500);c.restore();
    });
    line([250,y+73,259,y+87,302,y+51],'#bb3e31',3);
  }
}

function classCard(v,f,i){
  const n=(f-1)*([2,3,4,4][v])+i+1;
  return (c,w,h)=>{
    const {rect,text}=draw(c,w,h,710,210);
    rect(0,0,710,210,accents[v]);rect(0,188,710,22,'#f4cb83');
    rect(0,0,163,188,'#edf4f1');
    text(String(f)+(i+1+'').padStart(2,'0'),81,97,75,accents[v],'Arial');
    text(v===0&&f===1&&i===1?'教研教室':grade[v]+'（'+n+'）班',437,97,86,'#fffbed');
  };
}

function pot(k,x,y,z,scale,seed){
  const {cyl,ball}=k,r=randomStream(seed*257+315);
  const color=['#d69d69','#fff1d8','#76bfba','#bd6d53','#a89f8c'][seed%5];
  const s=scale;
  cyl(x,y+.052*s,z,.096*s,.067*s,.098*s,color);
  cyl(x,y+.095*s,z,.10*s,.102*s,.023*s,color);
  cyl(x,y+.106*s,z,.09*s,.09*s,.008*s,'#755342');
  for(let i=0;i<11;i++){
    const a=i*2.4,R=(1-i/11)*s*.076;
    ball(x+Math.cos(a)*R,y+(.13+i*.008+r()*.012)*s,z+Math.sin(a)*R,
      .046*s,(.03+r()*.026)*s,.039*s,['#599b73','#88b16c','#aad596','#85afa3'][i%4]);
  }
}

function folder(k,x,y,z,n,seed=0){
  const {box}=k,rand=randomStream(148+seed);
  for(let i=0;i<n;i++){
    const X=x+(rand()-.5)*.043,Y=y+.008+i*.024,a=(rand()-.5)*.15;
    box(X,Y,z,.372,.016,.236,i%2?'#fffbe8':'#ecd8b4',a);
    box(X,Y+.009,z,.384,.004,.242,['#b87849','#e0b78d','#bf855c'][i%3],a);
    if(i%2===0)box(X-.10,Y+.013,z,.014,.006,.247,'#ebe7cc',a);
  }
}


// This is the separate orange desk and slotted chair used for after-school
// questions in the corridor, with a tubular cantilever frame and book basket.
function helpDesk(k,style,modern=false,wooden=false){
  const {box,cyl,beam,sign,rect}=k;
  const orange=modern?'#2b7093':'#e8a251',shade=modern?'#236676':'#bf7638',rim=modern?'#3b858c':'#f8bb6e',rubber='#43505b';
  function rounded(y,z,w,d,h,r,color){
    box(0,y,z,w-r*2,h,d,color);
    box(0,y-.001,z,w,h-.003,d-r*2,color);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      cyl(sx*(w/2-r),y-.001,z+sz*(d/2-r),r,r,h-.003,color,10);
    }
  }
  rounded(.777,0,.736,.505,.052,.047,orange);
  rounded(.79,0,.737,.506,.023,.048,rim);
  box(0,.635,-.209,.625,.218,.023,shade);
  box(0,.543,0,.624,.018,.413,orange);
  box(0,.693,.046,.567,.027,.359,shade);
  box(.065,.582,.055,.367,.04,.271,'#f6f0de',.055);
  box(.065,.604,.055,.378,.006,.277,'#5387a3',.055);
  for(const s of [-1,1]){
    const x=.298*s;
    box(x,.636,0,.04,.23,.435,shade);
    if(wooden){
      for(const q of [-1,1]){
        const z=q*.179;
        box(x,.272,z,.047,.547,.056,'#c7863e');
        box(x,.029,z,.057,.056,.061,'#815431');
        box(x+.017,.284,z,.009,.461,.053,'#da9148');
      }
      box(x,.223,.003,.036,.054,.359,'#d3843a');
      box(x, .639,.214,.049,.202,.028,'#e1954d');
    }else{
      beam(x,.079,0,x,.533,0,.033,steel,8);
      beam(x,.353,0,x,.556,0,.041,chrome,8);
      beam(x,.045,-.215,x,.045,.216,.028,chrome,8);
      for(const q of [-1,1])beam(x,.044,q*.187,x,.044,q*.244,.039,rubber,8);
      for(const y of [.372,.416,.46])cyl(x,y,0,.042,.042,.004,'#7f9099',8);
    }
    // Chair runners wrap up into the backrest.
    const t=.184*s;
    const chain=[[.654,.044],[.345,.044],[.294,.084],[.286,.403],[.319,.421],
      [.652,.421],[.706,.47],[.755,.774],[.77,.861]];
    for(let i=1;i<chain.length;i++){
      const [z,y]=chain[i-1],[Z,Y]=chain[i];
      beam(t,y,z,t,Y,Z,.018,chrome,7);
    }
    beam(t,.044,.632,t,.044,.692,.026,rubber,8);
    beam(t,.042,.327,t,.042,.387,.026,rubber,8);
    box(t,.729,.751,.063,.288,.048,orange,0,.163);
    for(const y of [.641,.818])cyl(t,y,.773+(y-.729)*.164,.011,.011,.012,steel,8,0,half);
  }
  rounded(.453,.508,.449,.408,.047,.06,orange);
  for(let i=0;i<4;i++)box(0,.614+.069*i,.731+i*.0114,.402,.061,.038,orange,0,.162);
  if(wooden)box(0,.228,-.179,.627,.055,.039,'#d48c41');
  for(const z of [.36,.627])beam(-.188,.185,z,.188,.185,z,.009,steel);
  for(let i=0;i<7;i++){
    const x=(i-3)*.057;
    beam(x,.184,.36,x,.184,.627,.005,iron,4);
  }
  for(const s of [-1,1])beam(s*.18,.183,.63,s*.18,.407,.68,.009,steel);
  if(style%3===0){
    box(-.017,.815,.016,.43,.019,.288,'#a9744d',.098);
    sign(-.017,.825,.016,.433,.286,workBook,{rx:-half,ry:.098,res:416});
    beam(.27,.816,.185,.232,.816,-.037,.008,'#1c354e',8);
    beam(.232,.816,-.037,.222,.816,-.087,.009,'#bcccd7');
    cyl(.255,.922,-.165,.035,.042,.226,'#6b98a7',12);
    cyl(.255,1.044,-.165,.037,.036,.019,steel);
  }else if(style%3===1){
    folder(k,-.147,.805,-.068,4,style);
    box(.112,.819,.047,.226,.023,.31,'#eee0c0',-.082);
    sign(.112,.832,.047,.22,.31,reading,{rx:-half,ry:-.082,res:256});
    beam(-.197,.813,.184,.012,.813,.208,.009,'#bd4035');
  }else{
    box(-.043,.832,-.063,.318,.055,.213,'#e9d6ab',-.091);
    box(-.043,.862,-.063,.327,.009,.215,'#447892',-.091);
    sign(-.043,.867,-.063,.226,.062,'数 学 讲 义',{rx:-half,ry:-.091,res:160,fg:cream,bg:null});
    // Desktop fan with cage.
    cyl(.245,.82,-.103,.073,.08,.026,iron);
    beam(.245,.832,-.103,.245,1.01,-.103,.015,iron);
    cyl(.245,1.009,-.103,.104,.104,.045,iron,20,0,half);
    cyl(.245,1.009,-.077,.093,.093,.009,'#7b8d99',20,0,half);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      beam(.245,1.009,-.058,.245+Math.cos(a)*.103,1.009+Math.sin(a)*.103,-.08,.003,'#344858',4);
    }
    cyl(.245,1.009,-.057,.019,.02,.012,steel,8,0,half);
  }
  rect(0,.235,.732,1.024,.91);
  panel(k,0,.011,.192,1.277,1.63);
  panel(k,0,.011,.469,.921,.81);
}

function speaker(k,x){
  const {box,cyl}=k;
  box(x,2.82,3.123,.295,.413,.212,'#d7d6c8',0,.16);
  for(const y of [2.767,2.935]){
    const r=y<2.8?.099:.048;
    cyl(x,y,3.233+(y-2.8)*.16,r,r,.015,iron,14,0,half+.16);
    cyl(x,y,3.245+(y-2.8)*.16,r*.53,r*.53,.012,steel,12,0,half+.16);
  }
}

function glossWhite(c,w,h){
  const {rect,line}=draw(c,w,h,720,360);
  rect(0,0,720,360,gradient(c,0,0,711,20,'#e1dfd4','#fffef6','#f4f4ed','#ebebe4','#f8f7f1','#e5e4df'));
  for(let i=0;i<9;i++){
    const x=i*80;
    rect(x,0,1.2,360,'#c8c6bd');
    rect(x+1,0,1.3,360,'#fffefa');
  }
  for(const y of [0,180,358])line([0,y,720,y],'#b9b8afae',1.4);
}
function glazedJamb(c,w,h){
  const {rect,line}=draw(c,w,h,175,452);
  rect(0,0,175,452,gradient(c,0,0,166,5,'#dfdcd0','#f9f9f5','#eaece8','#fbfbf4'));
  for(let i=0;i<6;i++)line([0,i*90,175,i*90],'#b3b3ab9e',1.21);
}
function classroomFront(k,v,f,i){
  const {sign,box,local,rect}=k;
  // Room wall is at z=3 and already has both clear door openings.
  const newer=v>=2&&checkerFloor(f);
  const white=v<2||newer;
  sign(.27,.51,3.009,6.486,1.018,white?glossWhite:yellowGlaze,{res:816});
  box(.27,.061,3.029,6.519,.122,.063,'#71807c');
  for(const [x,w] of [[-5.324,.944],[-3.043,.217],[.271,.489],[3.584,.196],[5.651,.573]]){
    const H=white?2.037:1.401;
    sign(x,H/2+.006,3.012,w,H,white?glazedJamb:yellowGlaze,{res:356});
    for(const s of [-1,1])box(x+s*(w*.5-.012),H*.5,3.038,.019,H,.025,white?'#acb4b5':'#b7b9ad');
  }
  if(white){
    // Slim, clipped surface conduit over the corridor windows.
    k.beam(-6.012,3.301,3.046,6.012,3.301,3.046,.023,'#f3f2e9',8);
    for(let j=-6;j<=6;j++)box(j*.921,3.296,3.049,.036,.064,.079,'#c9cdc7');
    box(3.689,3.299,3.061,.163,.124,.093,'#e0e3db');
  }
  const edge=v>=2?3.064:3.132;
  box(.27,1.002,edge,6.49,.052,v>=2?.124:.278,newer?'#c6c8bf':'#ede5d0');
  box(.27,1.012,v>=2?3.124:3.272,6.516,.039,.028,steel);
  box(.27,1.027,v>=2?3.136:3.285,6.514,.008,.008,chrome);
  rect(.27,edge,6.49,v>=2?.136:.267,1.04);
  const id=f*4+v*7+i,seminar=v===0&&f===1&&i===1;
  if(!seminar){
    for(let j=0;j<(v<2?1:3);j++){
      const x=-1.878+j*(v>=2?.909:1.76);
      const z=v>=2?3.364+j*.019:3.611;
      local(x,0,z,j===1?-.044:.033,()=>helpDesk(k,(v>=2?2-j:j)+3*i,newer,v>=2&&!newer));
    }
    folder(k,-1.897,1.03,v>=2?3.019:3.152,5+id%3,id);
    for(let j=0;j<(v>=2?0:1);j++)pot(k,.338+j*.59,1.03,3.153,.66+((id+j)%3)*.22,id+j);
  }
  if(v<2)speaker(k,v===0?-3.083:3.68);
  // Protect the expansion joint between neighbouring classroom shells.
  box(6.011,1.901,3.007,.084,3.8,.061,'#e3dccc');
  box(6.011,1.901,3.041,.014,3.8,.017,steel);
}

const checkerFloor=f=>f===2||f===5||f===6;
function yellowGlaze(c,w,h){
  const {rect,line}=draw(c,w,h,800,360),rnd=randomStream(333);
  rect(0,0,800,360,'#c6b593');
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=i*160,y=j*90;
    rect(x+.75,y+.76,158.8,88.68,gradient(c,x,y,x+164,y+9,'#efe3bc','#f5e8be','#f1deb3'));
    rect(x+1.7,y+1.61,157,87.2,'rgba(244,212,149,'+rnd()*.18+')');
    for(let a=0;a<61;a++)rect(x+1+rnd()*157,y+2+rnd()*86,.47+rnd()*1.34,.57,'#c794321e');
    line([x+1,y+1,x+159,y+1],'#fffde498',.97);
  }
  rect(0,0,800,360,gradient(c,0,0,0,360,'#5248493c','#f3e7bd2a','#fff5be33','#7463481c'));
  for(const x of [95,262,291,522,743])rect(x,0,31,360,gradient(c,x,0,x+31,0,'#ece3b300','#fffce02a','#fffce000'));
}


// Near views and the ground plan share the same 12×10 m local coordinates.
// u runs along the corridor. The open doors are at -4.00 and +4.55.
// Negative v is in the classroom, positive v is out on the gallery.
const styles=[
  {v:0,id:0}, {v:0,id:5}, {v:0,id:0,seminar:true},
  {v:1,id:2}, {v:1,id:3},
  {v:2,id:0}, {v:2,id:1}, {v:2,id:4,modern:true}, {v:2,id:3,modern:true}
];
function styleIndex({idx,f,i}){
  const flip=(f+i+(idx===3?1:0))%2;
  if(idx===0)return !f&&i===1?2:flip;
  if(idx===1)return 3+flip;
  return (checkerFloor(f+1)?7:5)+flip;
}
function isBlue({v,id,modern}){return modern||v!==0&&id%2===1}

// Preserve all four openings, the orientation of the blackboard, the real
// depth of the gallery and the skylight silhouette in the distant proxy.
function distant(k,style){
  const {id,v,seminar,modern}=style;
  const {box}=k,r=v===1?-1:1;
  const frame='#344752',white='#f7f6ed',tile=v>=2&&!modern?'#efdfb6':'#eeecdf';
  for(const side of [-1,1])box(5.899*side,1.898,-5,.202,3.796,10,white);
  for(const [l,h,z] of [[-5.8,-4.825,-.1],[-3.175,3.725,-.1],[5.375,5.8,-.1],[-5.8,5.8,-9.9]]){
    const middle=(l+h)/2,w=h-l;
    box(middle,.51,z,w,1.02,.201,tile);
    box(middle,3.5,z,w,.59,.202,white);
    if(w<1){box(middle,2.103,z,w,2.217,.2,white); continue}
    const bays=w<8?[[-1.485,2.95],[2.016,2.95]]:[[-3.76,3.12],[0,3.12],[3.76,3.12]];
    let prev=l,j=0;
    for(const [u,span] of bays){
      const l=u-span*.5;
      box((l+prev)/2,2.105,z,l-prev,2.21,.201,white);prev=u+span*.5;
      for(const dx of [-.49,0,.49])box(u+dx*span,2.123,z,.062,2.195,.141,frame);
      for(const y of [1.059,1.565,2.778,3.184])box(u,y,z,span,.066,.11,frame);
      const corridor=w<8;
      for(const s of [-1,1]){
        box(u+s*span*.253,2.166,z,.042,1.207,.09,frame);
        const drop=rollerDrop(j,corridor?-s:s,id,corridor,v===0,seminar);
        box(u+s*span*.246,3.14-drop*.5,z+(corridor?-.113:.113),span*.488-.02,drop,.018,'#e7e6da');
      }
      j++;
    }
    box((prev+h)*.5,2.108,z,h-prev,2.21,.2,white);
  }
  for(const u of [-4,4.55]){
    const s=Math.sign(u),h=seminar?2.62:2.35;
    box(u,3.484,-.1,1.659,.6,.2,white);
    box(u,h,-.099,1.668,.065,.194,frame);
    for(const side of [-1,1])box(u+.855*side,1.596,-.1,.059,3.2,.21,frame);
    for(let j=-4;j<=4;j++)box(u+j*.181,1.59+h*.5,-.1,.022,3.171-h,.022,frame);
    if(!seminar)for(const y of [2.611,2.901])box(u,y,-.1,1.65,.022,.027,frame);
    const angle=s*(seminar?.274:.074);
    box(u-s*.817-.429*Math.sin(angle),h*.5,-.1-.429*Math.cos(angle),
      .064,h,.809,seminar?'#986842':'#41657b',angle);
  }
  for(let j=0;j<3;j++){
    const z=-5+(j-1)*2.82;
    box(0,3.585,z,11.62,.143,.238,'#e7e5e1');
    for(const s of [-1,1])box(s*2.645,3.236,z,1.37,.075,.319,'#ffffef');
  }
  box(5.624*r,1.745,-5,.115,1.717,8.761,'#225145');
  if(!seminar)box(5.55*r,1.743,-5,.066,1.565,2.63,modern&&id%3===0?'#28534a':'#b1cdd1');
  box(5.745*r,3.233,-5,.046,.575,.864,'#ac2425');
  box(4.97*r,.5,-5,.656,.944,1.722,'#bb8658');
  box(-5.68*r,2.206,-5,.14,1.487,4.928,modern?'#c39b71':'#386658');
  box(-5.541*r,.633,-5,.431,1.259,8.496,'#c5c5b6');
  box(0,-.004,-5,11.85,.012,9.88,'#bda195');
  const top=isBlue(style)?'#398099':'#da9656',seat=isBlue(style)?'#2a6996':'#cd874d';
  if(seminar){
    for(const x of [-3.86,-2.04,-.244,.244,2.04,3.86]){
      const len=Math.abs(x)<1?3.84:5.6;
      box(0,.72,-5+x,len,.141,.437,top);
      box(0,.734,-5+x+Math.sign(x)*.565,len-.09,.326,.049,seat);
      for(const u of [-.48,0,.48])box(u*len,.338,-5+x,.087,.68,.366,steel);
    }
  }else{
    for(let j=0;j<7;j++){
      const x=(3.04-.94*j)*r;
      for(const side of [-1,1]){
        const z=-5+side*2.39;
        box(x,.694,z,.451,.187,3.749,top);
        box(x-r*.603,.732,z,.059,.333,3.537,seat);
        for(const u of [-1.743,0,1.743])box(x,.319,z+u,.278,.623,.077,steel);
        if(!((j+side+id)%3))box(x,.833,z+.289,.34,.08,1.072,'#ebdeca');
      }
    }
  }
  if(!seminar){
    box(.27,1.003,v>=2?.064:.132,6.49,.059,v>=2?.124:.278,'#bbb8af');
    box(-1.897,1.098,v>=2?.019:.152,.374,.136,.238,'#c79869');
  }
  if(!seminar)for(let i=0;i<(v<2?1:3);i++){
    const u=-1.878+i*.909,z=v<2?.611:.364+i*.019;
    const wood=v>=2&&!modern,orange=modern?'#2b7093':'#e8a251',shade=modern?'#236676':'#bf7638';
    box(u,.779,z,.729,.052,.501,orange);
    box(u,.642,z-.15,.611,.22,.111,shade);
    box(u,.546,z,.627,.025,.413,orange);
    box(u,.729,z+.75,.411,.278,.044,orange,0,.162);
    for(const s of [-1,1]){
      box(u+.298*s,.637,z,.042,.231,.433,shade);
      if(wood){
        for(const d of [-1,1])box(u+.298*s,.273,z+.179*d,.051,.552,.058,'#c7863e');
      }else{
        box(u+.298*s,.281,z,.062,.517,.062,steel);
        box(u+.298*s,.041,z,.061,.062,.455,steel);
      }
      box(u+.182*s,.224,z+.315,.042,.438,.042,chrome);
      box(u+.182*s,.042,z+.512,.043,.04,.395,steel);
      box(u+.182*s,.648,z+.724,.038,.444,.039,chrome,0,.162);
    }
    box(u,.451,z+.51,.442,.047,.413,orange);
    box(u-.071,.823,z,.366,.036,.247,'#e8dec3');
  }
}

// A separate atlas for each entire classroom would waste hundreds of
// megabytes. Bake all nine alternatives in a single kit. Each one occupies
// its own 42 m spatial cell, so changing LOD never uploads or clones a map.
const cell=42,offset=cell/2;
function atelier(world){
  const source=makeKit(new T.Group(),5239,{terrain:false}),parts=[];
  const light={value:0};
  const kit={...source,sign(x,y,z,w,h,s,opt={}){
    const res=Math.min(opt.res||512,Math.max(100,Math.round(70+Math.max(w,h)*194)),876);
    source.sign(x,y,z,w,h,s,{...opt,res});
  }};
  // Build separately from the street scene so no grade is baked into a desk.
  for(const [j,s] of styles.entries()){
    const {v,id,seminar=false,modern=false}=s;
    const before=kit.obstacles.length,dx=offset+j*cell;
    kit.local(dx,0,offset,0,()=>{
      kit.local(0,0,-5,half,()=>buildLessonRoom(kit,id,{building:v+1,views:false,seminar,modern,glass:false}));
      kit.box(0,3.614,-5,11.655,.059,9.612,'#f8f8f2');
      kit.local(0,0,-3,0,()=>classroomFront(kit,v,modern?2:1,seminar?1:0));
    });
    const obstacles=kit.obstacles.slice(before).map(o=>({
      l:o.x1-dx,h:o.x2-dx,a:o.z1-offset,b:o.z2-offset,bottom:o.bottom,top:Math.min(3.79,o.top)
    }));
    kit.local(dx,0,offset+cell,0,()=>distant(kit,s));
    parts.push({full:new T.Group(),proxy:new T.Group(),obstacles});
  }
  const root=source.finish(),processed=new Set();
  for(const node of [...root.children]){
    const pos=node.isMesh?node.geometry.boundingSphere.center:node.position;
    const index=Math.floor(pos.x/cell),far=pos.z>cell;
    const target=far?parts[index].proxy:parts[index].full;
    if(node.isMesh){
      node.geometry.translate(-(offset+cell*index),0,-(far?offset+cell:offset));
      node.geometry.computeBoundingSphere();
    }else{
      node.position.x-=offset+cell*index;node.position.z-=offset;
    }
    target.add(node);
    node.traverse(m=>{
      if(!m.isMesh)return;
      m.name=m.name||'教室陈设';
      // The common world shader uses city coordinates. These are local
      // coordinates, and the fluorescents contribute their own diffuse fill.
      if(m.material.isMeshLambertMaterial){
        m.name='教学楼 · '+m.name;
        if(!processed.has(m.material)){
          const mat=m.material;processed.add(mat);
          mat.onBeforeCompile=shader=>{
            shader.uniforms.night=light;
            shader.fragmentShader='uniform float night;\n'+shader.fragmentShader.replace(
              '#include <opaque_fragment>',
              'outgoingLight+=diffuseColor.rgb*(.13+.37*night);\n#include <opaque_fragment>');
          };
          mat.customProgramCacheKey=()=> 'school-fill';
        }
      }
    });
  }
  world.anim((t,dt)=>{
    light.value=world.night||0;
    for(const animate of source.animations)animate(t,dt);
  });
  return parts;
}
function sharedInstances(original){
  function copy(node){
    const clone=node.clone(false);
    if(node.isInstancedMesh){
      // The shared matrices include the animated fan blades and the desk rows.
      clone.instanceMatrix=node.instanceMatrix;
      clone.boundingSphere=node.boundingSphere;
    }
    for(const child of node.children)clone.add(copy(child));
    return clone;
  }
  return copy(original);
}


// A continuous pane batch spans every classroom, including the ones in the
// neighbouring wing. Front and back glass stay in place when detail changes.
// Nearly transparent when viewed straight on, bluer at an angle or at dusk.
function makePanes(k,drawables){
  const glass=new T.ShaderMaterial({
    uniforms:{dusk:{value:k.night||0}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:[
      'varying vec3 viewRay;',
      'varying vec2 pane;',
      'attribute float strength;',
      'varying float veil;',
      'void main(){',
      '  vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);',
      '  viewRay=world.xyz-cameraPosition;pane=uv;veil=strength;',
      '  gl_Position=projectionMatrix*viewMatrix*world;',
      '}'
    ].join('\n'),
    fragmentShader:[
      'uniform float dusk;',
      'varying vec3 viewRay;',
      'varying vec2 pane;',
      'varying float veil;',
      'void main(){',
      '  float distanceToPane=length(viewRay);',
      '  vec3 ray=viewRay/max(.01,distanceToPane);',
      '  float f=pow(1.-abs(ray.z),2.84);',
      '  float reach=smoothstep(3.,20.,distanceToPane);',
      '  float x=pane.x-.51*pane.y-.21*ray.x;',
      '  float glint=1.-smoothstep(.0,.051,abs(x-.356))+.45*(1.-smoothstep(.0,.021,abs(x-.47)));',
      '  float edge=smoothstep(-.41,.48,ray.y+.121*(pane.y-.5));',
      '  vec3 sky=mix(vec3(.032,.084,.096),vec3(.235,.428,.652),edge);',
      '  vec3 tint=mix(vec3(.065,.133,.195),sky,.65)+vec3(.035*glint);',
      '  tint=mix(tint,vec3(.044,.077,.154),dusk);',
      '  float a=(.052+f*.49+reach*veil)*(1.-.54*dusk);',
      '  gl_FragColor=vec4(tint,min(.79,a));',
      '  #include <colorspace_fragment>',
      '}'
    ].join('\n')
  });
  glass.forceSinglePass=true;
  const plane=new T.PlaneGeometry();
  const n=drawables.length*5;
  const mesh=new T.InstancedMesh(plane,glass,n),strength=new Float32Array(n);
  mesh.name='教学楼 · 连续透明玻璃';
  const m=new T.Matrix4();
  let i=0;
  for(const q of drawables){
    for(const [u,v,w] of [[-1.485,-.1,2.945],[2.016,-.1,2.945],[-3.76,-9.9,3.119],[0,-9.9,3.119],[3.76,-9.9,3.119]]){
      m.makeScale(w,2.117,1).setPosition(u,2.112,v).premultiply(q.instance.matrix);
      mesh.setMatrixAt(i,m);
      const dark=q.idx===2||q.idx===1&&q.f>0;
      strength[i++]=q.idx===3&&v<-1?.131:dark?.402:.281;
    }
  }
  plane.setAttribute('strength',new T.InstancedBufferAttribute(strength,1));
  mesh.computeBoundingSphere();k.root.add(mesh);
  k.anim(()=>{glass.uniforms.dusk.value=k.night||0});
}

// At most one draw per style and building at distance. Repack a small
// instance list only when a near classroom crosses the hysteresis band.
function makeDistantBatches(k,drawables){
  const bins=new Map();
  for(const q of drawables){
    const id=q.idx*styles.length+q.model;
    if(!bins.has(id))bins.set(id,{list:[],dirty:true});
    const batch=bins.get(id);
    batch.list.push(q);q.batch=batch;
  }
  for(const group of bins.values()){
    const proto=group.list[0].proxy.children[0];
    const mesh=group.mesh=new T.InstancedMesh(proto.geometry,proto.material,group.list.length);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name='教学楼 · 远景';
    group.list.forEach((q,i)=>mesh.setMatrixAt(i,q.instance.matrix));
    mesh.computeBoundingSphere();k.root.add(mesh);
  }
  return ()=>{
    for(const group of bins.values()){
      if(!group.dirty)continue;
      let i=0;
      for(const q of group.list)if(!q.near.visible)group.mesh.setMatrixAt(i++,q.instance.matrix);
      group.mesh.count=i;group.mesh.visible=i!==0;
      group.mesh.instanceMatrix.needsUpdate=true;group.dirty=false;
    }
  };
}

const notes=[
  ['翻看学长笔记','一页画抛物线，一页用定义验算。右下角用红笔写了四个字「记得检验！」'],
  ['看周练答题卡','默写题是《陋室铭》。每一段后面都有个红钩，红笔还放在桌上。'],
  ['看窗边讲义','小风扇旁压着一本蓝封面的《数学讲义》。隔壁桌上那摞作业还没发。']
];
function roomNumber(k,spec){
  const {idx:v,f,i,x,z,y,w,dir}=spec,F=f+1,front=v===1?-4:4.55;
  const card=classCard(v,F,i);
  const sx=w/12;
  k.level(-76,()=>k.local(x,y,z,dir===1?0:pi,()=>{
    const {box,sign}=k;
    if(v<2){
      box(front*sx,2.865,.066,.956,.287,.089,steel);
      sign(front*sx,2.865,.115,.936,.258,card,{res:303});
    }else{
      box(5.656*sx,1.774,.039,.506,.187,.039,steel);
      sign(5.656*sx,1.774,.06,.498,.171,card,{res:248});
    }
    if(!v&&!f&&i===1){
      box(-4*sx,2.847,.079,1.239,.355,.093,steel);
      sign(-4*sx,2.847,.128,1.207,.316,'102  教室',{bg:blue,fg:cream,res:294});
    }
  }));
}

export function createLiveClasses(k){
  const rooms=[],spots=[],drawables=[];
  let assets=null,flush=null;
  function build(spec){
    if(!assets)assets=atelier(k);
    const {idx,f,i,x,z,w,d,y,dir}=spec,model=styleIndex(spec);
    const {full,proxy,obstacles}=assets[model];
    const instance=new T.Group(),near=sharedInstances(full);
    instance.position.set(x,y,z);instance.scale.set(w/12,1,d/10);
    instance.rotation.y=dir>0?0:pi;
    instance.updateMatrix();instance.matrixAutoUpdate=false;
    near.visible=false;instance.add(near);k.root.add(instance);
    instance.name='一二三四'[idx]+'教 · '+(100*(f+1)+i+1)+' 教室';
    drawables.push({idx,f,model,instance,near,proxy,x,z:z-dir*d*.5,y,w:w*.5,d:d*.5});
    roomNumber(k,spec);
    const X=u=>x+dir*u*w/12,Z=v=>z+dir*v*d*.1;
    const at=(u,v)=>({x:X(u),y,z:Z(v)});
    for(const o of obstacles){
      const u=X(o.l),v=X(o.h),a=Z(o.a),b=Z(o.b);
      k.obstacles.push({x:(u+v)*.5,z:(a+b)*.5,x1:Math.min(u,v),x2:Math.max(u,v),
        z1:Math.min(a,b),z2:Math.max(a,b),bottom:y+o.bottom,top:y+o.top,absolute:true});
    }
    const doors=(idx===1?[-4,4.55]:[4.55,-4]).map(u=>at(u,0));
    const center=at(0,model===2?-3.66:-5);
    const room={...spec,name:instance.name,doors,center};
    rooms.push(room);
    const uid='school'+(idx+1)+'/'+(f+1)+'/'+(i+1);
    if(model===2){
      const rec={...at(3.815,-5),action:'lesson',name:'102 教室 · 讲台',label:'取下磁带',
        prop:[X(4.819),y+.966,Z(-5.392)],yaw:half,icon:'story',r:1.48,uid};
      spots.push(rec);
    }else{
      const j=idx>=2?(i+f)%3:0;
      const [label,text]=notes[idx>=2?2-j:0];
      spots.push({...at(-1.878+j*.909,idx<2?2.031:1.847),action:'read',
        label,name:instance.name+' · 答疑桌',text,icon:'i',r:1.02,uid});
    }
    return room;
  }
  function update(camera,p,y){
    if(!flush&&drawables.length){
      flush=makeDistantBatches(k,drawables);makePanes(k,drawables);
    }
    const eye=camera.position;
    p??=eye;
    for(const q of drawables){
      const dx=Math.max(0,Math.abs(eye.x-q.x)-q.w),dz=Math.max(0,Math.abs(eye.z-q.z)-q.d);
      const dy=Math.max(0,Math.abs(eye.y-q.y-1.89)-1.89);
      const r=q.near.visible?7.53:6.38;
      // When looking from inside a classroom, the opaque side walls hide
      // nearby interiors. Retain the detailed model around either threshold.
      const behindWall=dx>1.2&&Math.abs(eye.z-q.z)<q.d-(q.near.visible?1.74:1.21);
      const close=!behindWall&&dx*dx+dz*dz+(dy*7.6)**2<r*r
        ||(Math.abs(p.x-q.x)<q.w+.8&&Math.abs(p.z-q.z)<q.d+1.81&&Math.abs(y-q.y)<1.7);
      if(close!==q.near.visible){q.near.visible=close;q.batch.dirty=true}
    }
    flush?.();
  }
  return {build,update,spots,rooms};
}
