import { skullFit } from './portrait.js';

// Sculpting space is millimetres. The hair grows from the same skull as the
// face, with the roots, undercut and long guard hairs sharing a material.
const { abs, sin, cos, min, max, PI, sqrt, exp, hypot } = Math;
const TAU = PI * 2, HEAD = 'head';
const mix = (a,b,t) => a+(b-a)*t;
const clamp = (x,a=0,b=1) => min(b,max(a,x));
const smooth = t => (t=clamp(t), t*t*(3-2*t));
const unit = ([x,y,z]) => {
  const r = 1 / max(1e-9,hypot(x,y,z));
  return [x*r,y*r,z*r];
};
const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add = (a,b,t) => [a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const curve = (knots,t) => {
  const end = knots.length-1, at = clamp(t)*end, i = min(Math.floor(at),end-1);
  const a = knots[max(0,i-1)], b = knots[i], c = knots[i+1], d = knots[min(end,i+2)];
  const f = at-i, k = f*(1-f)*.5;
  return b.map((v,j) => mix(v,c[j],smooth(f)) + k*mix(c[j]-a[j],v-d[j],f));
};
function profile(rows,x) {
  let i=1;
  while (i<rows.length-1 && x>rows[i][0]) ++i;
  const [a,u]=rows[i-1], [b,v]=rows[i];
  return mix(u,v,clamp((x-a)/(b-a)));
}

// Each guide carries a half-width along its length. A flattened, rolled
// cross-section gives a soft shoulder and a dark channel between locks.
// Fine reflected streaks ride the surface of the guide, curved with the hair.
function brush({grid}, color, random, hero, distant) {
  return (points, level=1, depth=.35, rows=10, sides=10, glint=true, bone=HEAD, radial=null) => {
    if(!hero) {
      rows=max(4,Math.floor(rows*.59));
      sides=max(4,Math.ceil(sides*.55));
    }
    const phase = TAU*random(), drift = random()*.39-.195, strength = .94 + .12*random();
    if(distant) {
      // Keep each silhouette guide but drop its hidden underside and the
      // fine specular strand. The seed advances identically at both levels.
      rows = points.length>5 ? 4 : 3;
      sides = 2;
    }
    const frames=[];
    for (let j=0;j<=rows;++j) {
      const t = j/rows, center = curve(points,t);
      const tang = unit(sub(curve(points,t+.009),curve(points,t-.009)));
      const normal = radial ? radial(t,center) :
        [center[0]*1.32,max(-16,(center[1]-1611)*.87),center[2]-4];
      const axis = unit(cross(tang,normal));
      const out = unit(cross(axis,tang));
      const w = max(.055,center[3]);
      const twist = drift + .115*sin(t*PI+phase);
      const side = unit(add(axis,out,twist));
      const top = unit(add(out,axis,-twist));
      const y=center[1]-1657-6*sin(phase+center[0]*.027)-8*sin(center[2]*.084);
      const streak = exp(-((y/15)**2))+.58*exp(-(((y-25)/9)**2));
      const tint = level*strength*(.55+.45*smooth(t*3.4))*(1-.31*smooth((t-.68)*3));
      frames.push({center,side,top,w,streak,tint});
    }
    function skin(f,q,t,lift=0) {
      const a=sin(q), b=cos(q), d=max(.055,f.w*depth);
      const h=d*b*(1+.12*sin(q*3+phase+t*2))+lift;
      const [x,y,z]=add(add(f.center,f.side,f.w*a),f.top,h);
      const light=f.tint*(.62+.43*max(0,b))*(1+f.streak*(.56+.29*cos(q*4+phase)))
        *(1+.14*sin(q*5+phase+t*3));
      return [x*.001,y*.001,z*.001,light];
    }
    grid(bone,color,sides,rows,(u,v)=>skin(frames[Math.round(v*rows)],(u-.5)*(distant?3.28:TAU),v),false,!distant);
    if (distant || !glint || !hero && phase>1.72) return;
    const sign = sin(phase) > 0 ? -1 : 1;
    grid(bone,color,2,rows,(u,v)=>{
      const q=sign*(.31+.18*cos(phase+2*v))+(u-.5)*.182*sin(PI*v);
      const pt=skin(frames[Math.round(v*rows)],q,v,.026);
      pt[3] *= 1+sin(PI*v)*(.35+.81*(1-abs(2*u-1)));
      return pt;
    });
  };
}

const hairline = [
  [0,1633],[.28,1639],[.67,1634],[.85,1624],[.99,1601],[1.09,1595],
  [1.21,1571],[1.35,1584],[1.5,1596],[1.69,1596],[1.82,1584],
  [1.96,1550],[2.26,1539],[2.55,1532],[2.88,1525],[PI,1524],
];
const bobLine = [[0,1636],[.56,1641],[.81,1632],[.95,1610],[1.04,1550],
  [1.1,1495],[1.19,1473],[1.6,1466],[2,1474],[2.35,1478],[PI,1480]];

function cap(parts, style, color, hero, distant) {
  const bob = style===3, tied=style===1, crop=style===2;
  const height = crop ? 1713 : tied ? 1715 : bob ? 1720 : 1721;
  function hem(a) {
    const i=abs(Math.atan2(sin(a),cos(a)));
    const base=profile(bob?bobLine:hairline,i);
    return base + (tied&&i>1.9?4:0) + sin(a*9)*1.42 + sin(a*16)*.66;
  }
  function position(a, y, extra=0, width=0) {
    const s=sin(a),c=cos(a);
    const shrink = 104/(height-1600);
    const h = y<=1600 ? y : 1600+(y-1600)*shrink;
    const [rx,rz,z0] = skullFit(min(h,1704)*.001,style);
    const pad=(crop?3:tied?5:7)*(.52+.48*smooth((y-1560)/90));
    const x0=rx*1000*(1+pad/81), d0=rz*1000*(1+pad/102);
    const drape=bob?smooth((1641-y)/74):0;
    const x=mix(x0,87+.054*(y-1540),drape)+extra;
    const z=mix(z0*1000,12,drape);
    const d=mix(d0,98+.062*(y-1540),drape)+extra;
    return [x*s,y,z-d*c*(1+.145*s*s*(c>0?1:0)*(1-drape)),width];
  }
  parts.grid(HEAD,color,distant?24:hero?64:40,distant?7:hero?19:13,(u,v)=>{
    const a=(u-.5)*TAU, start=hem(a);
    const y=mix(start,height,.68*smooth(v)+.32*sin(v*PI*.5));
    const [x,h,z]=position(a,y,-7*max(0,1-v*11));
    return [x*.001,h*.001,z*.001,.45+.31*smooth(v*2.34)];
  },true,true);
  if(bob) {
    // The inside of the bob is visible between the shoulders and the neck.
    parts.grid(HEAD,color,distant?14:36,distant?2:4,(u,v)=>{
      const a=mix(1.145,TAU-1.145,u);
      const [x,h,z]=position(a,hem(a)+v*83,-7-16*smooth(v*3));
      return [x*.001,h*.001,z*.001,.35];
    });
  }
  return {position,hem,height};
}

function temples(lock, point, glass, crop, long) {
  for (const sign of [-1,1]) {
    const p=(a,...args)=>point(a*sign,...args);
    const end = glass ? 1573 : long ? 1559 : crop ? 1570 : 1562;
    for (let i=0; i<4; ++i) {
      const a=1.04+i*.085;
      lock([p(a-.17,1640,0,3),p(a-.05,1624,2.4,7),
        p(a+.02,1601,2.8,6),p(a+.026,1582+3*i,2.3,4.5),
        p(a-.02,end+4*i,2,.12)],.72,.26,9,8,false);
    }
    lock([p(1.57,1643,1,4),p(1.38,1623,3,8),p(1.25,1601,3,6),
      p(1.24,1580,3,3.6),p(1.19,end-3,2,.11)],.96,.34,11,8);
  }
}

function backAndCrown(lock, head, rand, crop, bob) {
  const {position:p,hem,height}=head;
  const count = crop?24:19;
  for (let j=0;j<=count;++j) {
    const f=j/count, a=1.295+(TAU-2.59)*f+.038*(rand()-.5);
    const sweep=.112*sin(a*4)+.073*cos(a*7)+.06*sin(j*2.16);
    const base=hem(a), lift=crop?2:bob?6:5;
    const bottom=base+(rand()-.45)*(bob?17:14);
    const line=y=>mix(bottom,bob?1640:1672,y);
    const w=13+rand()*5;
    lock([p(a+.14, line(1),1,3),p(a+.093,line(.77),lift,w*.79),
      p(a+.028,line(.46),lift+1,w),p(a-sweep*.39,line(.22),lift*.7,w*.67),
      p(a-sweep,bottom,bob?lift*.5:-.3,.12)],.74+rand()*.24,bob?.29:.19,bob?15:9,8,!crop);
    if (j>0) {
      const a1=a-.083, y0=hem(a1);
      const y1=y0+(rand()-.54)*(bob?22:10);
      const reach=(bob?1600:1632)-y1;
      lock([p(a1+.092,y1+reach,2,1.5),p(a1+.046,y1+reach*.65,lift+3,7.7),
        p(a1-sweep*.45,y1+reach*.32,lift+2,6.1),p(a1-sweep,y1,lift*.5,.09)],
      .85+rand()*.37,.26,bob?12:8,6,j%3===0);
    }
  }
  // The crown is brushed outwards from an off-centre whorl. The sweep
  // increases at the nape and changes handedness around the temples.
  const upperCount=crop?18:17;
  for (let j=0;j<=upperCount;++j) {
    const start=bob?1.16:.98;
    const a=start+(TAU-start*2)*j/upperCount+.033*sin(j*1.91);
    const h=hem(a), k=(crop?.61:1), lift=(5+rand()*4)*k;
    const end=bob?min(1504,h+13+rand()*25):max(h+8,1556)+rand()*(h>1570?34:61);
    const twist=.19+.146*cos(a*1.8)+rand()*.141;
    const w=13.5+5.5*rand();
    const knots=[[-8+sin(a)*8,height-3,11-cos(a)*12,2],
      p(a+twist*1.32,height-9,lift*.62,w*.63),
      p(a+twist*.81,height-30,lift+1.6*k,w),
      p(a+twist*.33,1658,lift+3*k,w*.94),
      p(a+.016,mix(1658,end,.52),lift+2*k,w*.59)];
    if (bob) knots.push(p(a-.012,1537,lift+2,w*.9),p(a-.037,1515,lift+1,w*.53));
    else knots.push(p(a-.047,end+9,lift+1.6*k,w*.285));
    knots.push(p(a-.086,end,bob?lift:lift+.52,.1));
    lock(knots,.86+.29*rand(),.245,bob?18:13,10);
    const a1=a+.081;
    lock([p(a1+twist*1.4,height-8,lift*.32,1),
      p(a1+twist*.99,height-24,lift+3*k,7.9),
      p(a1+twist*.6,1672,lift+5*k,7.5),
      p(a1+twist*.22,1647,lift+4*k,5),p(a1-.071,1599+38*rand(),lift+2,.09)],
    1+rand()*.25,.36,10,8,j%2===0);
  }
}

// The dominant sweep starts to the right of the hair part and rolls down
// above the opposite eyebrow. Shorter layers bend back towards the temples.
const brushLeft = [
  [[27,1701,3,5],[12,1722,1,13],[-24,1724,6,21],[-59,1704,25,18],[-83,1664,32,10],[-91,1629,48,.2]],
  [[25,1704,-18,3],[4,1728,-19,13],[-30,1725,-17,19],[-69,1699,-5,21],[-89,1658,9,12],[-90,1614,27,.2]],
  [[25,1702,-32,4],[2,1722,-42,13],[-31,1717,-41,20],[-66,1696,-31,19],[-88,1657,-19,14],[-88,1611,3,.16]],
  [[30,1692,-48,6],[9,1713,-62,12],[-27,1712,-62,18],[-62,1687,-60,17],[-82,1650,-49,14],[-86,1595,-30,.09]],
  [[28,1686,-59,5],[10,1703,-72,11],[-23,1698,-84,19],[-54,1674,-81,18],[-73,1636,-70,13],[-77,1591,-61,.14]],
  [[29,1673,-67,4],[10,1690,-90,14],[-18,1681,-98,17],[-46,1657,-98,15],[-55,1627,-93,11],[-70,1606,-82,.2]],
  [[24,1663,-79,2],[9,1678,-98,12],[-14,1667,-107,16],[-31,1641,-109,13],[-43,1615,-102,8],[-58,1601,-89,.13]],
  [[21,1659,-86,3],[9,1663,-101,9],[-7,1650,-111,11],[-21,1629,-112,9],[-26,1606,-108,.13]],
  [[21,1641,-91,1],[16,1647,-102,8],[3,1638,-111,10],[-4,1618,-110,6],[-17,1611,-108,.1]],
];
const brushRight = [
  [[22,1700,8,6],[41,1711,5,14],[65,1697,17,17],[84,1665,29,14],[88,1624,56,.1]],
  [[24,1701,-22,4],[45,1711,-17,15],[71,1691,-7,19],[87,1654,7,15],[89,1600,22,.16]],
  [[26,1694,-41,3],[47,1704,-39,13],[72,1684,-36,17],[86,1643,-22,16],[90,1597,1,.15]],
  [[26,1683,-56,4],[46,1695,-62,12],[70,1673,-57,18],[82,1637,-45,12],[85,1588,-23,.1]],
  [[27,1669,-72,4],[45,1685,-78,10],[64,1662,-79,15],[72,1635,-71,10],[81,1595,-52,.1]],
  [[25,1662,-80,4],[42,1665,-93,12],[59,1642,-88,14],[64,1615,-80,8],[73,1604,-68,.1]],
  [[23,1650,-88,2],[39,1651,-99,10],[51,1635,-97,10],[60,1609,-89,.16]],
];
function parted(lock, rand, mirror) {
  for (const [side,guides] of [[-1,brushLeft],[1,brushRight]]) {
    guides.forEach((points,i)=>{
      const strand=points.map(([x,y,z,w],k)=>[x*mirror,y+(k===0?7:0),z-(k===0?5:0),w]);
      lock(strand,.96+.21*rand(),.336,14,10);
      const strand2=points.map(([x,y,z,w],k)=>{
        const v=k/(points.length-1), arch=sin(PI*v);
        return [(x+side*(5*arch+6*v))*mirror,y+5*arch-5*v,z-5*arch+4*v,
          .1+w*.46*arch];
      });
      lock(strand2,1.02+.23*rand(),.396,11,8);
      const strand3=points.map(([x,y,z,w],k)=>{
        const u=k/(points.length-1), t=sin(PI*u);
        return [(x-side*(1+7*u))*mirror,y+4*t+2*u,z-5*t-u*3,.1+w*.19*t];
      });
      lock(strand3,.89+rand()*.54,.5,9,6,i%4===0);
    });
  }
  for (const guide of [
    [[27,1659,-80,1],[16,1642,-103,6],[3,1622,-111,5],[-3,1606,-108,.09]],
    [[-12,1644,-111,1],[-18,1634,-115,4],[-29,1616,-112,3],[-40,1604,-104,.08]],
    [[30,1661,-82,1],[34,1641,-98,5],[42,1620,-99,5],[48,1604,-94,.08]],
    [[41,1648,-91,2],[48,1633,-100,4],[51,1610,-98,.09]],
    [[19,1716,-18,1],[1,1734,-17,4],[-21,1738,-7,3],[-42,1725,8,.1]],
    [[6,1718,2,1],[-5,1735,18,3],[-28,1731,27,2],[-43,1719,38,.09]],
    [[-30,1714,21,3],[-10,1723,20,9],[17,1720,9,13],[41,1710,-5,6],[52,1703,-16,.1]],
    [[-16,1714,21,1],[-1,1726,13,5],[20,1720,0,9],[45,1713,1,5],[61,1702,-8,.09]],
    [[35,1700,-36,2],[25,1717,-34,9],[7,1724,-17,13],[-11,1724,-4,7],[-31,1725,12,.09]],
    [[39,1694,-53,2],[32,1704,-60,6],[16,1715,-53,9],[-2,1720,-40,6],[-28,1716,-37,.09]],
    [[31,1679,-68,2],[26,1694,-75,8],[11,1704,-72,7],[-7,1708,-71,.09]],
    [[32,1677,-74,2],[21,1687,-89,8],[4,1688,-93,6],[-12,1680,-98,.1]],
    [[17,1670,-77,2],[20,1667,-91,6],[28,1650,-97,5],[41,1644,-104,.09]],
    [[22,1662,-77,1],[25,1646,-98,6],[38,1635,-104,7],[48,1616,-94,.09]],
  ]) lock(guide.map(([x,y,z,w])=>[x*mirror,y,z,w]),1.09,.42,11,8);
}

function shortTop(lock, head, rand, high) {
  const {position:p,hem}=head;
  for(let j=-8;j<=8;++j) {
    const a=j*.142+.017*sin(j*3.7), k=1-abs(j)/8;
    const end=hem(a)-rand()*5-k*(high?0:13);
    const turn=(high?.24:-.12)*sin(1.73+a)+.057*cos(j*1.7);
    lock([[4+12*sin(a),1710,4,5],p(a-turn*1.25,1707,4,9),
      p(a-turn,1694,7,11),p(a-.66*turn,1670,8,13),
      p(a-.23*turn,mix(end,1670,.46),5,10),p(a,end,-.67,.12)],
    .98+rand()*.19,.32,13,10);
    lock([p(a-turn,1678,3,2),p(a-turn*.65,1663,10,7),
      p(a-turn*.32,mix(1663,end,.56),8,7),p(a+.086,end+2,1,.1)],
    .96+rand()*.26,.29,8,8);
  }
  for(let j=-6;j<=6;++j) {
    const a=j*.165, bias=high?1:-1, h=1716-.77*j*j;
    lock([[sin(a)*67+bias*5,h-13,15,4],
      [sin(a)*68+bias*7,h+rand()*3,-9,10],
      [sin(a)*72+bias*8,h-8,-37-8*cos(a),10],
      [sin(a)*82+bias*6,h-25,-71+23*abs(a),8],
      p(a+.12*bias,h-42,6,.09)],1.04+rand()*.27,.34,10,8);
  }
}

const curtains = [
  [[0,1638,-89,1],[14,1640,-102,8],[35,1631,-100,11],
    [54,1612,-94,10],[66,1593,-79,6],[79,1580,-62,.1]],
  [[2,1651,-80,2],[19,1657,-99,11],[45,1641,-97,14],
    [59,1614,-88,14],[73,1592,-68,11],[81,1564,-52,.1]],
  [[1,1671,-75,2],[19,1675,-93,13],[49,1661,-88,14],
    [66,1631,-78,15],[79,1596,-60,10],[85,1579,-32,.1]],
  [[1,1680,-67,2],[21,1689,-84,13],[50,1675,-86,15],
    [75,1646,-67,16],[83,1607,-49,14],[89,1582,-25,.1]],
  [[0,1694,-58,2],[21,1705,-71,13],[57,1683,-73,15],
    [79,1652,-57,16],[87,1618,-39,13],[92,1588,-17,.1]],
  [[0,1702,-45,2],[21,1713,-57,12],[55,1694,-61,15],
    [81,1657,-44,17],[91,1625,-22,12],[91,1599,-5,.1]],
  [[0,1712,-28,3],[22,1719,-32,13],[58,1699,-37,18],
    [85,1661,-26,16],[95,1629,-10,11],[91,1608,13,.1]],
  [[0,1715,-7,3],[26,1721,-9,14],[58,1708,-10,19],
    [85,1671,1,15],[92,1637,27,12],[88,1608,46,.1]],
];

function fringe(lock, head, rand, bob, open) {
  const {position:p}=head;
  if (!open) {
    // Soft, slightly broken bangs. A few of the interior strands turn back
    // before the eyebrows, leaving a narrow opening above the bridge.
    for (let j=-7;j<=7;++j) {
      const a=.144*j, tip=1602+rand()*9-abs(j)*.79;
      const d=.066*sin(j*2.7)+.047;
      lock([[5+3*sin(a),1701,-20,3],p(a*.87,1697,4,9),p(a*.91,1667,8,14),
        p(a-.024,1633,7,10),p(a+d*.5,tip+9,6,7),p(a+d,tip,5,.12)],
      .9+rand()*.27,.27,13,10);
      lock([p(a*.84,1676,4,2),p(a-.046,1651,10,6),p(a-.057,1624,10,5),
        p(a-.041+d,tip-3,5,.12)],.94+rand()*.33,.32,9,6);
    }
  }
  for (const s of [-1,1]) {
    const q=(x,y,z,w)=>[s*x,y,z,w];
    if (open) {
      for (const guide of curtains) {
        lock(guide.map(([x,y,z,w],k)=>q(x+4*s*(1-k/6),y-(bob?0:3)+s*2,z,w)),
          .97+.24*rand(),.28,15,10);
      }
      lock([q(6,1667,-69,2),q(27,1668,-94,8),q(51,1634,-95,9),
        q(62,1610,-84,6),q(70,1592,-68,.09)],1.18,.28,12,8);
      lock([q(13,1664,-85,2),q(39,1653,-98,4),q(54,1623,-94,3),
        q(58,1594,-83,.09)],.97,.38,10,6);
    }
    if (bob) {
      for(let i=0;i<5;++i) {
        const a=s*(.17+.268*i);
        lock([q(2,1712,19,2),q(9+4*i,1722,2,11),p(a*.77,1713,11,16),
          p(a*.9,1698,10,14),p(a,1678,9,9),p(a+.05,1657,2,.14)],
        .94+rand()*.24,.27,14,10);
      }
    }
    const layers=bob?6:2;
    for(let i=0;i<layers;++i) {
      const a=s*(1.012+.116*i), end=bob?1450+19*rand():1542+17*rand();
      const pts=[p(a*.77,1689,0,4),p(a*.86,1662,5,11),p(a*.924,1628,7,13),
        p(a-.038*s,1596,7,13)];
      if (bob) {
        pts.push(p(a,1551,4,12),p(a+.014*s,1504,5,11),
          p(a-.014*s,end+12,1,7),p(a-.116*s,end,-3,.11));
      } else pts.push(p(a,1575,5,6),p(a-.086*s,end,4,.12));
      lock(pts,.93+rand()*.33,.29,bob?19:13,10);
    }
  }
}

function ponytail(parts,lock,head,rand,hair,alt,distant) {
  const {position:p,hem}=head;
  for(const sign of [-1,1]) {
    const q=(angle,...rest)=>p(angle*sign,...rest);
    for(let i=0;i<=12;++i) {
      const f=i/12, g=f*f, a=.035+1.765*f;
      const start=hem(a);
      lock([q(a,start,0,.55),q(a+.02,1664-65*g,3,9),
        q(a+.15,1696-91*g,5,13),q(PI*.5+.368*f,1715-104*g,5,14),
        q(PI-.05-.993*f,1697-83*g,5,11),
        q(PI-.07-.53*f,1668-46*g,5,9),[sign*10*f,1636,118,4]],
      .95+rand()*.27,.234,20,10);
      const a1=1.875+f*1.23, y=hem(a1);
      lock([q(a1,y,-1,.1),q(a1+.046,y+23,3,11),q(2.21+f*.86,1592,5,11),
        q(2.67+.428*f,1613,6,8),[sign*12*(1-f),1633,121,2]],.75+rand()*.31,.29,12,8);
    }
  }
  parts.oval(HEAD,hair,0,1.634,.11,.032,.034,.022,distant?8:18,distant?4:10);
  const core=[[0,1632,108,14],[0,1635,137,20],[-1,1633,163,33],[0,1611,187,35],
    [5,1568,197,31],[3,1515,195,26],[-3,1475,211,16],[-14,1454,216,.26]];
  if(alt)for(let i=3;i<core.length;++i) {
    core[i][1]+=(i-3)*8;
    core[i][2]-=(i-3)*2;
    core[i][0]+=(i-3)*5;
  }
  // The elastic stays close to the rotation pivot while the free length
  // follows the game's existing secondary ponytail motion.
  const mm=rows=>rows.map(row=>row.map(x=>x*.001));
  parts.path('pony',hair,mm(core),.026,distant?7:18,[1,0,0],.74);
  for(let i=0;i<15;++i) {
    const a=i/15*TAU, drift=rand()*.34-.17;
    const pts=core.slice(1).map(([x,y,z,r],j)=>{
      const alpha=[0,.44,1.08,1.515,1.54,1.25,1.34][j], angle=a+drift*j*.59;
      const v=(r+1.8)*.72*cos(angle);
      if(j===6)return [x+13*sin(a)+5*rand(),y-15*rand(),z+9*cos(a),.1];
      return [x+(r+1.4)*sin(angle)+2*sin(j+a),y+v*cos(alpha),z+v*sin(alpha),Math.max(2,r*.279)];
    });
    lock(pts,.82+rand()*.4,.42,16,8,true,'pony',t=>[sin(a),cos(a)*cos(t*PI*.62),cos(a)*sin(t*PI*.62)]);
  }
  for(const s of [-1,1]) {
    for (let i=0;i<3;++i) {
      const t=alt?.76:1;
      lock([[s*19,1632,150,2],[s*(29+3*i),1619,176+i*8,5],
        [s*(36+i),1577,186+i*9,5],[s*(28+i*2),1577-51*t,191+i*8,3],
        [s*(8+7*i),1577-111*t,209+i*3,.14]],1.1,.41,16,8,i===1,'pony',()=>[s,0,.62]);
    }
  }
  for(let j=0;j<(distant?1:3);++j) {
    const z=.125+.0055*j, r=.021+j*.001;
    parts.path('pony',alt?0xd06152:0xd99c38,[[0,1.634,z,r-.001],
      [0,1.634,z+.0025,r+.001],[0,1.634,z+(distant?.013:.006),r]],r,distant?7:16,[1,0,0],.93);
  }
}

export function sculptHair(parts, {hero,variant,hair,style,glasses,distant}) {
  let seed=5143+variant*217;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const head=cap(parts,style,hair,hero,distant);
  const lock=brush(parts,hair,rand,hero,distant);
  const alt=variant>=4&&!hero;
  if(style!==3)temples(lock,head.position,glasses,style===2,style===1);
  if(style===1) ponytail(parts,lock,head,rand,hair,alt,distant);
  else backAndCrown(lock,head,rand,style===2,style===3);
  if(style===0)parted(lock,rand,alt?-1:1);
  else if(style===2)shortTop(lock,head,rand,!alt);
  else fringe(lock,head,rand,style===3,style===3?alt:!alt);
}
