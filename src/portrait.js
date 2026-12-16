// The skull and the hairstyle share an occipital and temporal profile.
// Original sculpt in millimetres. Each ring runs from the chin to the crown
// with a half width, frontal plane and back of the skull in the neutral pose.
const skull = [
  [1478, .5, -74.7, -73.5], [1480, 14, -84, -57],
  [1484, 25, -89.8, -35], [1491, 38, -93.6, -7],
  [1500, 49, -93.2, 20], [1510, 56, -94, 46],
  [1520, 62, -95, 61], [1530, 67, -96, 73],
  [1540, 71, -97, 81], [1556, 75, -97.6, 90],
  [1578, 78, -98, 97], [1600, 80, -100, 103],
  [1625, 81, -96, 103], [1645, 79, -91, 98],
  [1665, 71, -80, 88], [1685, 56, -60, 69],
  [1698, 33, -31, 39], [1704, .35, 3.7, 4.3],
];
const { PI, abs, cos, sin, exp, sqrt, max, min } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
const mix = (x, y, t) => x + t * (y - x);
const sq = x => x * x;
const girl = style => style === 1 || style === 3;

function sampleSkull(y, style) {
  y = clamp(y, 1478, 1704);
  let k = 1;
  while (y > skull[k][0]) ++k;
  const a = skull[max(0, k-2)], b = skull[k-1], c = skull[k], d = skull[min(skull.length - 1, k+1)];
  const step = c[0] - b[0], t = (y - b[0]) / step;
  function component(i) {
    const m = step * (c[i] - a[i]) / (c[0] - a[0]);
    const n = step * (d[i] - b[i]) / (d[0] - b[0]);
    return mix(b[i], c[i], smooth(t)) + t * (1 - t) * mix(m, -n, t);
  }
  const cheek = 1 - smooth((y - 1510) / 82);
  const x = component(1) * (1 + cheek * (girl(style) ? -.062 : style === 2 ? .062 : 0));
  const front = component(2) + (girl(style) ? 1.4 * cheek : 0);
  const back = component(3);
  return [x, (back-front) / 2, (back+front) / 2];
}

export function skullFit(y, style = 0) {
  return sampleSkull(y * 1000, style).map(x => x * .001);
}


const HEAD = 'head', EYES = 'eyes', BOTH = [-1, 1];
const bump = (x, y, cx, cy, w, h) => exp(-sq((x - cx) / w) - sq((y - cy) / h));
const curve = (t, n = 1) => max(0, sin(PI * t)) ** n;
function tone(a, b, amount) {
  if (amount <= .001) return a;
  if (amount >= .999) return b;
  const red = Math.round(mix(a >> 16, b >> 16, amount));
  const green = Math.round(mix((a >> 8) & 255, (b >> 8) & 255, amount));
  const blue = Math.round(mix(a & 255, b & 255, amount));
  return red * 65536 + green * 256 + blue;
}
function subdivisions(start, ...segments) {
  const all = [start];
  for (const [end, count] of segments) {
    for (let i = 1; i <= count; ++i) all.push(mix(start, end, i/count));
    start = end;
  }
  return all;
}
// Concentrate loops around changing planes of the face, not the back of the head.
const heights = subdivisions(1478, [1495, 7], [1526, 18], [1550, 18], [1606, 20],
  [1665, 10], [1698, 6], [1704, 4]);
const angular = subdivisions(0, [.27, 18], [.82, 14], [1.59, 8], [PI, 10]);
const rings = [...angular.slice(1).reverse().map(t => -t), ...angular];
const nearbyHeights = heights.filter((y,i)=>i%2===0 || y===1704);
const nearbyRings = rings.filter((t,i)=>i%2===0 || Math.abs(t)===PI);
const farHeights = [1478,1487,1500,1515,1532,1540,1556,1578,1595,1604,1626,1650,1680,1701,1704];
const farAngles = [.14,.25,.415,.6,.82,1.1,1.41,1.86,2.28,2.72,PI];
const farRings = [...farAngles.slice().reverse().map(x=>-x),0,...farAngles];

// Each vertex can override its binding and colour. The helpers keep physical
// measurements and curves in the same frame as the shared cranial profile.
function point(x, y, z, light, color, bone) {
  return [.001*x, .001*y, .001*z, light, bone, color];
}
function line(parts, color, coords, bone = HEAD, n = 5) {
  parts.path(bone, color, coords.map(([x,y,z,r]) => [x*.001,y*.001,z*.001,r*.001]), .001, n);
}
function stroke(n, fn) {
  return Array.from({ length: n+1 }, (_, i) => fn(i/n));
}

// Facial proportions are independent of hair, glasses and complexion.
// Order: jaw width and length, eye spacing, opening, tilt, brow height
// and arch, smile, lip width, nose height and projection, mouth height.
const proportions = [
  [1.042,-1.8, 31.9,.842, 2.08,1593.11,3.23, 2.1,22.1,-1.2, .971,-.8],
  [.983, 3.5, 32.3, .99, 3.24,1595.24,4.24, 4.3,22.6, 1.8, .869, .6],
  [1.009,-.8, 34.1,.784, 1.64,1591.82,3.27, 1.2,23.9,-1.9,1.102,-1.1],
  [.946, 1.3, 31.2,.963, 2.07,1596.66,5.26, 3.4,21.4,  .8, .932, .8],
  [ .96,  .2, 33.6,.919, 3.57,1592.45,3.22, 4.7,24.7, 1.4,1.037, .5],
  [1.035,4.3, 31.5,.912, 1.15,1594.54,3.76, 2.7,21.1, 1.6, .925,1.6],
  [1.029,2.1, 33.7,.817, 2.98,1593.42,4.87, 2.8,25.2,  .5, .936, .4],
  [ .99,  .5, 33.3, .94, 2.87,1593.02,4.41, 2.1,23.4, -.7, .961,-.6],
];
const lead = [.982,.9, 32.64,.891, 2.88,1592.14,4.04, 3.78,24.7,.82,.982,.2];
function anatomy({ hero, variant=0, skin, hair, style, glasses }) {
  const soft = girl(style), strong = style === 2;
  const [jaw,chin,eyeX,opening,tilt,browHeight,browArch,smile,mouthWidth,noseY,noseShape,mouthY]
    = hero ? lead : proportions[variant];
  const complexion = tone(skin, 0xffdbc0, .25);
  const flush = tone(complexion, 0xe87468, .36);
  const shade = tone(complexion, 0x823e30, .65);
  const lip = tone(complexion, 0xc66161, soft ? .76 : .57);
  const brow = tone(0x281b1b, hair, .58);
  const width = (strong ? 30.3 : soft ? 33.2 : 32.1) + (hero ? .6 : 0);
  function profile(y) {
    const p = sampleSkull(y,style);
    p[0] *= mix(jaw,1,smooth((y-1510)/52));
    return p;
  }

  // The bridge, alae, orbital rims, zygoma and mental fold all displace the
  // skin itself. Paint and fine contours are then evaluated on that surface.
  function relief(x, y) {
    if (y > 1630 || y < 1480 || x > 77) return 0;
    const n = y - noseY;
    const nose = bump(x,n,0,1558,9.8,26.3) * 9.44
      + bump(x,n,0,1542.6,9.75,9.68) * 11.9
      + bump(x,n,0,1536.3,4.45,7.6) * 3.95
      + bump(x,n,11.6,1539.4,5.8,5.74) * 6.92
      - bump(x,n,9.0,1536.4,3.5,2.7) * 1.42;
    const bone = bump(x,y,eyeX,1579,20,11.8) * -2.22
      + bump(x,y,26,1594,23.5,8.8) * (strong ? 2.7 : soft ? 1.35 : 2.23)
      + bump(x,y,45,1558,23,17.5) * 5.55
      + bump(x,y,38,1537,22,15) * (soft ? 2.3 : 1.32)
      - bump(x,y,58,1584,9.6,19.6) * 1.2;
    const muzzle = bump(x,y,0,1518,22,13.6)*3.35
      + bump(x,y,4.9,1527.1,2.26,4.97)*.85
      - bump(x,y,mouthWidth,1519,4.15,4.58)*.77
      - bump(x,y,0,1504,12,4.5)*.82
      + bump(x,y,0,1491,17,8.3)*.66;
    return nose * noseShape + bone + muzzle;
  }
  function plane(x, y, radius, depth, z, c) {
    const f = max(0, c);
    const flatten = 1 + .145 * sq(x / radius) * smooth(f*4);
    return z - depth*c*flatten - smooth(f*3)*relief(abs(x),y);
  }
  function face(x, y) {
    const [r,d,z] = profile(y);
    return plane(x,y,r,d,z,sqrt(max(0,1 - sq(x/r))));
  }
  return { hero, variant, soft, strong, style, skin, glasses, complexion, flush,
    shade, brow, lip, eyeX, width, smile, plane, face, profile, chin, opening,
    tilt, browHeight, browArch, mouthWidth, noseY, mouthY };
}

function skinAt(a, x, y, c) {
  const h = abs(x);
  const jaw = .66 + .34*smooth((y - 1479)/30);
  const base = .86 + .14 * c - .035 * smooth((y-1617)/22);
  if (c < .1 || y > 1640) return [jaw*base,a.skin];
  const socket = bump(h,y,a.eyeX,1582,22.6,10.3);
  const cheek = bump(h,y,46,1554,21,13.7);
  const nostril = bump(h,y,7.8,1535+a.noseY,9.7,3.2);
  const underLip = bump(h,y,0,1505,11,3.8);
  const temple = bump(h,y,39,1569,17,4.8);
  const nose = bump(h,y,0,1542,12,9);
  const chin = bump(h,y,0,1494,17,9);
  const corner = bump(h,y,a.mouthWidth,1518+a.mouthY,4.1,3.9);
  const warm = .89*cheek + .51*nose + .44*temple + .18*socket + .46*corner;
  const tint = tone(tone(a.complexion, a.flush, warm), a.shade, .26*socket
    + .29*nostril + .2*underLip + .12*corner);
  const fringe = smooth((y-1598)/27) * (.76 + .18*sin(.121*x));
  const ao = 1.03 - .089*socket - .063*nostril - .09*underLip - .078*corner + .03*chin - .152*fringe;
  return [jaw*base*ao,tint];
}
function cranium({ grid }, a, distant) {
  const ys = distant ? farHeights : a.hero ? heights : nearbyHeights;
  const ts = distant ? farRings : a.hero ? rings : nearbyRings;
  const rows = ys.map(a.profile);
  grid(HEAD, a.complexion, ts.length-1, ys.length-1, (u,v) => {
    const t = ts[Math.round(u*(ts.length-1))];
    const k = Math.round(v*(ys.length-1)), raw = ys[k];
    const y = raw + a.chin*smooth((1504-raw)/26);
    const [r,d,cz] = rows[k];
    const c = cos(t), x = r*sin(t);
    return point(x,y,a.plane(x,raw,r,d,cz,c),...skinAt(a,x,y,c));
  },true,true);
}

function noseAndLips(parts, a) {
  const { grid } = parts, face = a.face;
  const pocket = tone(a.shade,0x612f28,.51);
  for (const s of BOTH) {
    // A small curved opening under each wing, recessed into the bridge.
    grid(HEAD, pocket, 12, 4, (u,v) => {
      const x = s * mix(6.6, 12.95, u);
      const y = 1534.48 + a.noseY + .9*u + 1.32*curve(u,.83) + (v-.5)*1.25*curve(u,.57);
      return point(x,y,face(x,y)-.33,.88+.28*v,tone(a.shade,pocket,curve(u,.42)));
    },s>0);
  }
  const radius = a.mouthWidth;
  const top = tone(a.lip, a.shade, .29), bottom = tone(a.lip, a.complexion, .26);
  const seam = tone(a.shade, 0x6e3231, .86);
  const mouth = u => {
    const k = 2*u - 1, d = abs(k), x = radius*k;
    const shape = max(0, 1 - d*d);
    const y = 1514.86 + a.mouthY + a.smile*d**2.12 + .26*bump(d,0,.294,0,.171,1) + .81*k;
    const upper = (3.25 + 1.22*bump(d,0,.276,0,.185,1)) * shape**1.12;
    const lower = (5.29 + (a.soft ? .62 : 0)) * shape**1.56;
    return {x, y, d, shape, upper, lower};
  };
  for (const s of BOTH) {
    const warm = s>0 ? top : bottom;
    grid(HEAD, warm, a.hero?34:21, a.hero?7:4, (u,v) => {
      const m = mouth(u);
      const x=m.x, y=m.y + s * v * (s > 0 ? m.upper : m.lower);
      const full = (1.88*(1-v) + (s > 0 ? .9 : 1.32)*sin(PI*v))*m.shape;
      const light = (s < 0 ? 1.04 + .048*curve(u) : .97) - .09*m.d;
      const tint = tone(warm,a.complexion,smooth((v-.59)/.41)*.84);
      return point(x,y,face(x,y)-.27-full,light,tint);
    },s>0);
  }
  grid(HEAD, seam, a.hero?38:19, 3, (u,v) => {
    const m=mouth(u);
    const y=m.y+(v-.5)*(.26+.93*curve(u,.51));
    return point(m.x,y,face(m.x,y)-.65-2.01*m.shape,.78+.22*v);
  },true);
}


function eyeAndBrow(parts, a, s) {
  const { grid } = parts;
  const inner = a.eyeX - a.width*.5;
  const extent = a.opening + (a.hero ? .018 : .012)*s;
  const tilt = a.tilt + s*.21;
  const lash = tone(0x291a22, a.brow, .44);
  const lidSkin = tone(a.complexion,a.flush,.29);
  function rim(u) {
    const sweep = curve(u,.764);
    const axis = 1576.66 + tilt*u - .36*curve(u);
    const top = axis + extent*7.15*sweep * (1.06-.13*u);
    const bottom = axis - extent*4.67*sweep*(.8+.38*u);
    return {x:s*(inner+u*a.width), top,bottom,axis};
  }
  function cornea(x,y) {
    const u = clamp((x*s-inner)/a.width);
    const { bottom, top } = rim(u);
    const f = clamp((y-bottom)/max(.01,top-bottom));
    return a.face(x,y) - .34 - curve(u,.85)*(.24+.96*f+4.48*f*(1-f));
  }
  grid(EYES, 0xfff8ef, a.hero?28:16, a.hero?10:6, (u,v) => {
    const { x, top, bottom }=rim(u);
    const y = mix(bottom,top,v);
    const shade = .95-.34*smooth((v-.53)/.47)-.12*(1-curve(u));
    const color = tone(0xfff9ee, 0xe0b5a7, (1-curve(u,.53))*.82);
    return point(x,y,cornea(x,y),shade,color);
  },s>0);

  // Limit each ray of the iris to the lid opening. In a profile view the
  // limbus, pupil and catchlights all remain on the domed corneal surface.
  const cx = s*(a.eyeX-.74), cy = 1578.69;
  const radius = a.soft ? 7.09 : a.strong ? 6.19 : 6.77;
  const segments = a.hero?32:20;
  const limits = stroke(segments, u => {
    const c = cos(u*2*PI), d = sin(u*2*PI);
    let lo = 0, hi = radius;
    for (let j=0; j<9; j++) {
      const q = (hi+lo)*.5;
      const xx = cx+c*q, yy = cy+d*q;
      const {bottom,top} = rim((s*xx-inner)/a.width);
      if (yy>=bottom+.04 && yy<=top-.04) lo=q;
      else hi=q;
    }
    return lo;
  });
  const limbus = 0x211926;
  const amber = a.soft ? 0x875233 : 0x73472f;
  grid(EYES, limbus, segments, a.hero?8:5, (u,v) => {
    const angle = u*2*PI, r = v*limits[Math.round(u*segments)];
    const x=cx+r*cos(angle),y=cy+r*sin(angle), k = r/radius;
    const lift = clamp(.52 - (y-cy)*.114) * (.9+.09*cos(angle*17));
    const tint = tone(limbus, amber, lift*(1-smooth((k-.79)/.17)));
    return point(x,y,cornea(x,y)-.18,1,tint);
  });
  function spot(x0,y0,rx,ry,d,color,segments,rows=2) {
    grid(EYES, color, segments, rows, (u,v) => {
      const angle = u*2*PI;
      const x=x0+v*rx*cos(angle), y=y0+v*ry*sin(angle);
      return point(x,y,cornea(x,y)-d);
    });
  }
  spot(cx,cy,3.27,3.34,.33,0x181521,22,4);
  spot(cx+1.94,cy+1.62,1.25,1.18,.51,0xfffdf1,12);
  spot(cx-3.56,cy-1.48,.47,.43,.41,0xffefc2,8);

  // Anchor the outside of each lid to the skull while the inner margin
  // follows the blink. This rolls the skin over the eye as it closes.
  for (const top of [true,false]) {
    const strip = top ? 1 : -1;
    const count = a.hero ? (top?10:7) : (top?6:4);
    grid(HEAD, lidSkin, a.hero?26:17, count, (u,v) => {
      const p = rim(u), edge=top ? p.top : p.bottom;
      const spread = curve(u,.37) * (top ? 6.32 : 4.6);
      const y = edge + strip*v*spread;
      const roll = (1 - smooth(v)) * (1-.18*v);
      const height = a.face(p.x,edge) - cornea(p.x,edge);
      const crease = top ? bump(u,v,.53,.53,.4,.088) : 0;
      const bulge = top ? .29*curve(v)*roll : .03*curve(v);
      const z = a.face(p.x,y) - roll*(height-.11) - .18 - bulge + .158*crease;
      const [base,tint] = skinAt(a,p.x,y,sqrt(1-sq(p.x/a.profile(y)[0])));
      const light = base*(1 - .115*crease + .044*roll);
      const color = tone(tone(tint,lidSkin,.45*roll),a.shade,.38*crease+.045*(1-v));
      return point(p.x,y,z,light,color,[HEAD,EYES,roll]);
    },s===strip);
    grid(EYES,lash,a.hero?30:18,3,(u,v) => {
      const p=rim(u), edge=top?p.top:p.bottom;
      const arc = curve(u,.5);
      const width = top ? (a.soft ? 1.97 : 1.76)*arc*(.43+1.12*u) : .44*arc;
      const y = edge + strip * width * (v-.31);
      const z = cornea(p.x,edge)-.46-.15*curve(v);
      const pigment = top ? tone(lash,a.shade,.25*(1-arc)) :
        tone(a.shade,lash,.53*smooth((u-.53)/.44));
      return point(p.x,y,z,.87,pigment);
    },s===strip);
  }

  const corner = rim(1);
  const tail = a.soft ? 2.65 : 1.4;
  line(parts,lash,stroke(5,v=>{
    const x=corner.x+s*tail*v, y=corner.top+.67*v;
    return [x,y,a.face(x,y)-.74, .46*(1-v)+.015];
  }),EYES);

  function browline(u) {
    const x=s*(13.39+42.86*u);
    const y=a.browHeight+a.browArch*curve(u*.845,.94)-2.96*u**4+.54*s;
    const r=(a.soft?2.27:3.22)*(.8+.35*curve(u))*(1-.53*u)*curve(u,.28);
    return {x,y,r};
  }
  grid(HEAD,a.brow,a.hero?31:18,5,(u,v)=>{
    const {x,y,r}=browline(u);
    const h=y+(v*2-1)*r;
    const tint=tone(a.brow,a.shade,.19*(1-curve(v))+.14*(1-curve(u,.41)));
    return point(x,h,a.face(x,h)-.44-.33*curve(v),.87,tint);
  },s>0);
  if (a.hero) for(let i=0;i<12;i++){
    const root=.008+i*.072;
    line(parts,tone(a.brow,a.shade,i%3===0?.22:.11),stroke(4,v=>{
      const u=root+(.037+.093*root)*v;
      const {x,y,r}=browline(u);
      const h=y+r*(-.91+1.98*v+.24*curve(v));
      return [x,h,a.face(x,h)-.84,.034+.164*curve(v,.53)];
    }),HEAD,4);
  }
}

function ear(parts,a,s) {
  const {grid}=parts;
  const tint = tone(a.complexion,a.flush,.53);
  const shadow = tone(a.shade,a.flush,.39);
  function anatomyPoint(horizontal,dy,depth) {
    const dz = horizontal + .152*dy;
    const x=78.27 + .683*dz+.731*depth - 4.4*smooth((-dy-7)/23);
    return [x*s,1562+dy,4.1+.731*dz-.683*depth];
  }
  function profile(u,v) {
    const theta=2*PI*u;
    const dy=30.25*v*sin(theta);
    return [v*(13.5+3.2*sin(theta))*cos(theta),dy];
  }
  grid(HEAD,tint,32,10,(u,v)=>{
    const [h,y]=profile(u,v);
    const relief = 1.15 + 3.13*bump(v,0,.824,0,.128,1)
      + 1.5*bump(h,y,2,-19,9,8)-1.98*bump(h,y,-3,0,5,12);
    const [x,dy,z]=anatomyPoint(h,y,relief);
    const shadowAmount=.72*(1-smooth((v-.29)/.58));
    return point(x,dy,z,.97,tone(tint,shadow,shadowAmount));
  },s<0);
  grid(HEAD,tint,32,5,(u,v)=>{
    const [h,y]=profile(u,v);
    const [x,dy,z]=anatomyPoint(h,y,1.5-10*(1-v*v));
    return point(x,dy,z,.82);
  },s>0);
  function ridge(color,pts){
    line(parts,color,pts.map(([h,y,d,r])=>[...anatomyPoint(h,y,d),r]),HEAD,7);
  }
  ridge(tint,[[-8,10,3,.36],[-4,9,4,1.7],[2,6,4,2.15],[4,0,4,2.29],
    [4,-6,4,2.52],[2,-12,3,1.8],[-2,-16,3,.5]]);
  ridge(tint,[[2,4,4,1.92],[6,10,4,1.97],[7,16,4,1.44],[5,20,4,.35]]);
  ridge(shadow,[[-7,-4,2,.4],[-5,-3,2,2.2],[-3,-5,2,2.4],[-4,-8,2,1.65],[-5,-10,2,.2]]);
  ridge(tint,[[-9,1,3,.23],[-8,-2,4,1.56],[-8,-5,4,2.12],[-9,-8,3,.55]]);
}

function spectacles(parts,a,distant) {
  const round = a.soft;
  const ink = round ? 0x704035 : 0x192434;
  const size = round ? 1.08 : 1.5;
  const signed = v => Math.sign(v)*abs(v)**(round ? .92 : .624);
  for (const s of BOTH) {
    line(parts,ink,stroke(distant?14:36,u=>{
      const angle=2*PI*u, c=signed(cos(angle)), d=signed(sin(angle));
      return [s*(34.8+26.1*c),1576.75+(round?21.9:17.87)*d,-106+4.25*c+2.6*d,size];
    }),HEAD,distant?4:7);
    line(parts,ink,[[59*s,1583,-101.5,size],[66*s,1583,-99,2.05],[73*s,1583,-78,1.68],
      [79*s,1584,-43,size],[83*s,1586,2,1.92],[83*s,1580,12,1.82],[82*s,1571,17,.94]]);
    if(!distant){
      line(parts,0xe3c7a5,[[8.3*s,1578,-108,.68],[9.6*s,1575,-105,1.33],[10.6*s,1573,-102,1.82]]);
      line(parts,0xcba75c,[[61*s,1584,-102.21,.67],[64*s,1584,-101.56,.72]]);
    }
  }
  line(parts,ink,[[-9,1582,-109,size],[-4,1583.4,-110,size],[0,1583.85,-110.3,size],
    [4,1583.4,-110,size],[9,1582,-109,size]]);
}

// Reuse the same features on the small mesh. The eye openings and brows
// are still bound independently so blinks continue through a detail change.
function distantFace(parts,a) {
  const color=tone(a.shade,0x7c3e34,.71);
  line(parts,color,stroke(5,u=>{
    const t=2*u-1,x=t*a.mouthWidth,y=1515+a.mouthY+a.smile*t*t+.81*t;
    return [x,y,a.face(x,y)-1.6,.41+1.04*curve(u)];
  }),HEAD,4);
  for(const s of BOTH){
    const eye=u=>[s*(a.eyeX+a.width*(u-.5)),1576.55+a.tilt*u];
    parts.grid(EYES,0xf4dfd2,6,2,(u,v)=>{
      const [x,h]=eye(u),y=h+(v*11-4)*curve(u,.76)*a.opening;
      return point(x,y,a.face(x,y)-1.3);
    },s>0);
    parts.grid(EYES,0x332122,10,1,(u,v)=>{
      const angle=2*PI*u,x=s*(a.eyeX-.74)+v*6.8*cos(angle),y=1578.6+v*5.5*sin(angle);
      return point(x,y,a.face(x,y)-2.5);
    });
    line(parts,a.brow,stroke(6,u=>{
      const [x,h]=eye(u),y=h+a.opening*6.8*curve(u,.8);
      return [x,y,a.face(x,y)-2.4,.72+.82*curve(u)];
    }),EYES,4);
    line(parts,a.brow,stroke(5,u=>{
      const x=s*(13.39+42.86*u),y=a.browHeight+a.browArch*curve(.845*u)-2.96*u**4+.54*s;
      return [x,y,a.face(x,y)-1.8,.36+(a.soft?2.05:2.8)*curve(u,.42)];
    }),HEAD,4);
    parts.oval(HEAD,a.complexion,.078*s,1.562,.005,.013,.029,.014,7,4);
  }
}
export function sculptFace(parts, options) {
  const a = anatomy(options);
  cranium(parts,a,options.distant);
  if(options.distant) distantFace(parts,a);
  else {
    noseAndLips(parts,a);
    for (const s of BOTH) {
      eyeAndBrow(parts,a,s);
      ear(parts,a,s);
    }
  }
  if (a.glasses) spectacles(parts,a,options.distant);
}
