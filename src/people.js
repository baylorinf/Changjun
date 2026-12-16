import * as T from 'three';
import { insignia } from './gate.js';
import { sculptFace } from './portrait.js';
import { sculptHair } from './hair.js';
import { dress, hands, courtShoe } from './wardrobe.js';
import { stepHeight, storyHeight } from './schoolSteps.js';

// One skinned draw call per person. All coordinates below are in metres, in a
// common standing bind pose. The local front of the character is -Z.
const PI = Math.PI, TAU = PI * 2;
const { sin, cos, sqrt, abs, max, min } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(x, b));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = x => (x = clamp(x), x * x * (3 - 2 * x));
const signedPow = (x, p) => Math.sign(x) * abs(x) ** p;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const down = V(0, -1), unitX = V(1), unitZ = V(0, 0, 1);
const sides = [-1, 1];
const HIP = .937, SHOULDER = 1.36, KNEE = .506, ANKLE = .078, NECK = 1.459;
const ELBOW = 1.068, WRIST = .815, GRIP = .073;
const pitchHip = .087, pitchArm = .191;
const thighLength = HIP - KNEE, shinLength = KNEE - ANKLE;
const upperLength = SHOULDER - ELBOW, lowerLength = ELBOW - WRIST;
const waist = [0, HIP, 0], head = [0, NECK, -.007], bagTop = [0, 1.346, .128];
const keyRing = [-.142, 1.153, .296], tie = [0, 1.632, .105];
const bindPoints = {
  hips: waist, chest: waist, head, pack: bagTop, charm: keyRing, pony: tie,
  eyes: [0, 1.578, -.102],
};
for (const s of sides) {
  const a = s * pitchArm, l = s * pitchHip;
  bindPoints['arm' + s] = [a, SHOULDER, 0];
  bindPoints['elbow' + s] = [a, ELBOW, 0];
  bindPoints['forearm' + s] = [a, ELBOW, 0];
  bindPoints['hand' + s] = [a, WRIST, 0];
  bindPoints['digits' + s] = [a, .748, 0];
  bindPoints['tips' + s] = [a, .712, 0];
  bindPoints['thigh' + s] = [l, HIP, 0];
  bindPoints['knee' + s] = [l, KNEE, 0];
  bindPoints['shin' + s] = [l, KNEE, 0];
  bindPoints['shoe' + s] = [l, ANKLE, 0];
}
const names = Object.keys(bindPoints);
const boneID = Object.fromEntries(names.map((name, i) => [name, i]));
const bind = Object.fromEntries(names.map(name => [name, V(...bindPoints[name])]));
const mix = (first, second, weight) => [first, second, weight];
const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .84 });
const models = new Map(), heads = new Map();

// A shared print sheet keeps lettering sharp in close-ups without an extra
// draw call per patch. Tile zero is a solid white swatch for coloured fabric.
// Geometry and animation can also be constructed headlessly for Node tests.
function printSheet() {
  const canvas = document.createElement('canvas');
  const cell = 512;
  canvas.width = canvas.height = cell * 3;
  const c = canvas.getContext('2d');
  if (!c) return null;
  const ink = '#112242', paper = '#fffdf6', orange = '#f79e35';
  function tile(i, draw) {
    c.save();
    c.translate((i % 3 + .06) * cell, (Math.floor(i / 3) + .06) * cell);
    c.scale(.88, .88);
    c.beginPath();
    c.rect(0, 0, cell, cell);
    c.clip();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = c.lineCap = 'round';
    draw();
    c.restore();
  }
  function label(text, x, y, size, color, width = 492, font = 'Arial, sans-serif') {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px ' + font;
    c.fillText(text, x, y, width);
  }
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, cell, cell);
  tile(1, () => {
    label('C J', 263, 115, 224, ink);
    label('1904', 256, 352, 245, ink);
  });
  tile(2, () => {
    c.translate(248, 249);
    c.rotate(-.055);
    c.transform(1, 0, -.12, 1, 0, 0);
    label('长郡', -5, 0, 373, paper, 467, '"KaiTi", serif');
  });
  tile(3, () => insignia(c,cell));
  tile(4, () => {
    c.translate(254,255);
    c.rotate(-.038);
    c.transform(1,0,-.084,1,0,0);
    label('长郡中学',0,0,374,paper,467,'"KaiTi", serif');
  });
  tile(5, () => {
    c.save();
    c.transform(1, 0, -.11, 1, 36, 0);
    label('CHANG JUN', 233, 137, 175, ink, 435);
    label('HIGH SCHOOL', 266, 339, 170, ink, 460);
    c.restore();
  });
  tile(6, () => {
    // Three little fabric swatches. Mip filtering softens the weave outside
    // close-ups. Keep all existing insignia and plain colour UVs unchanged.
    const cloth = document.createElement('canvas');
    cloth.width = cloth.height = cell;
    const ctx = cloth.getContext('2d'), data = ctx.createImageData(cell, cell);
    let seed = 1904;
    for (let y = 0, i = 0; y < cell; ++y) {
      for (let x = 0; x < cell; ++x, i += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const grain = (seed >>> 24) / 255 - .5;
        const fiber = y < 64 ? 12 * sin(x * PI / 3) + 4 * (y % 2) :
          y < 160 ? 8 * sin((x + y) * PI * .5) + 6 * sin(y * PI / 3) :
          5 * cos((x - 2 * y) * PI * .5) + 3 * sin((x + y) * PI * .4);
        const grey = 240 + 14 * grain + fiber + 2 * sin(.17 * x + .019 * y);
        data.data[i] = data.data[i + 1] = data.data[i + 2] = grey;
        data.data[i + 3] = 255;
      }
    }
    ctx.putImageData(data, 0, 0);
    c.drawImage(cloth, 0, 0);
  });
  tile(7, () => {
    c.strokeStyle = paper;
    c.lineWidth = 24;
    c.strokeRect(22, 22, 468, 468);
    label('朴实', 256, 153, 205, paper, 414, '"KaiTi", serif');
    label('沉毅', 256, 363, 205, paper, 414, '"KaiTi", serif');
  });
  tile(8, () => {
    c.fillStyle = orange;
    c.fillRect(0, 0, cell, cell);
    label('1904', 256, 240, 325, ink, 452);
  });
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Follow the faceted cloth surface so a curved print neither hovers nor clips
// when viewed edge-on. A nonzero side projects onto the outside of a sleeve.
function surface(rows, n, power = 1, side = 0, center = 0) {
  const projected=rows.resolve?.(side,center),back=side===2;
  if(back)side=0;
  rows = rows.slice().sort((a, b) => a[0] - b[0]);
  const angleStep = TAU / n;
  return (u, v, lift = .002) => {
    const fit=projected?.(u,v,lift);
    if(fit)return fit;
    let i = 1;
    while (i < rows.length - 1 && rows[i][0] < v) ++i;
    const a = rows[i - 1], b = rows[i], t = clamp((v - a[0]) / (b[0] - a[0]));
    const rx = lerp(a[1], b[1], t), rz = lerp(a[2], b[2], t);
    const dz = lerp(a[3] || 0, b[3] || 0, t), dx = lerp(a[4] || 0, b[4] || 0, t);
    const ratio = clamp(abs(side ? -u * side - dz : -u - dx) / (side ? rz : rx), 0, .99999);
    const angle = Math.floor(Math.asin(ratio ** (1 / power)) / angleStep) * angleStep;
    const start = sin(angle) ** power, finish = sin(angle + angleStep) ** power;
    const depth = lerp(signedPow(cos(angle), power), signedPow(cos(angle + angleStep), power),
      (ratio - start) / (finish - start));
    return side ? [center + dx + side * (rx * depth + lift), v, -u * side]
      : back ? [center + u, v, dz + rz * depth + lift] : [center - u, v, dz - rz * depth - lift];
  };
}

// Draw sleeves, fabric, shoes and hair into the same indexed mesh. Custom
// cross-sections keep shoulders soft, trouser folds sharp and shoes flat.
function tailor(hero) {
  const pos = [], color = [], index = [], joints = [], weights = [], uv = [];
  const join = [];
  const palette = new Map();
  function vertex(b, c, x, y, z, light = 1, u = 1 / 6, v = 5 / 6) {
    if (!palette.has(c)) palette.set(c, new T.Color(c));
    const rgb = palette.get(c);
    const i = pos.length / 3;
    pos.push(x, y, z);
    uv.push(u, v);
    color.push(rgb.r * light, rgb.g * light, rgb.b * light);
    if (typeof b === 'string') {
      joints.push(boneID[b], 0, 0, 0);
      weights.push(1, 0, 0, 0);
    } else {
      joints.push(boneID[b[0]], boneID[b[1]], 0, 0);
      weights.push(1 - b[2], b[2], 0, 0);
    }
    return i;
  }
  function strip(a, b, n) {
    for (let i = 0; i < n; ++i) {
      const j = (i + 1) % n;
      index.push(a + i, b + i, a + j, a + j, b + i, b + j);
    }
  }
  function cap(a, n, top) {
    for (let i = 1; i < n - 1; ++i)
      if (top) index.push(a, a + i + 1, a + i);
      else index.push(a, a + i, a + i + 1);
  }
  // Parametric patches can interpolate the shade, colour and skin binding.
  // Winding follows dP/du × dP/dv, reversed for mirrored panels.
  function grid(b, c, cols, rows, sample, flip = false, closed = false) {
    for (let j = 0; j <= rows; ++j) {
      for (let i = 0; i <= cols; ++i) {
        const [x, y, z, light = 1, bone = b, tint = c, u, v] = sample(i / cols, j / rows);
        const d = u === undefined ? vertex(bone, tint, x, y, z, light) :
          vertex(bone, tint, x, y, z, light * 1.14, (.06 + .88 * u) / 3, (.06 + .88 * v) / 3);
        if (closed && i === cols) join.push(d - cols, d);
        if (!i || !j) continue;
        const a = d - cols - 2;
        if (flip) index.push(a, d - 1, a + 1, d - 1, d, a + 1);
        else index.push(a, a + 1, d - 1, d - 1, a + 1, d);
      }
    }
  }
  // Row = y, half-width, half-depth, forward offset, lateral offset, skin, light.
  function loft(b, c, x, z, rows, n = hero ? 14 : 9, power = 1, warp) {
    if (rows[0][0] > rows[rows.length - 1][0]) rows = rows.slice().reverse();
    let last;
    for (let k = 0; k < rows.length; ++k) {
      const [y, rx, rz, dz = 0, dx = 0, bone = b, light = 1] = rows[k];
      const start = pos.length / 3;
      for (let j = 0; j < n; j++) {
        const t = TAU * j / n;
        const vx = x + dx + signedPow(sin(t), power) * rx;
        const vz = z + dz - signedPow(cos(t), power) * rz;
        const tint = light * (k === 0 ? .84 : 1);
        if (warp) {
          const point = [vx, y, vz, tint];
          warp(point, t, k);
          vertex(bone, c, ...point);
        } else vertex(bone, c, vx, y, vz, tint);
      }
      if (k) strip(last, start, n);
      else cap(start, n, false);
      last = start;
    }
    cap(last, n, true);
    return rows;
  }
  function oval(b, c, x, y, z, rx, ry, rz, n = hero ? 10 : 7, count = hero ? 6 : 4, warp) {
    const rows = [];
    for (let i = 0; i <= count; ++i) {
      const t = (i / count - .5) * (PI - .08);
      rows.push([y + ry * sin(t), rx * cos(t), rz * cos(t)]);
    }
    loft(b, c, x, z, rows, n, 1, warp);
  }
  // Sweep a cord or a flattened ribbon along a curve. Per-point radii allow
  // tapered locks of hair, shoelaces, jacket trim and soft bag straps.
  function path(b, c, points, radius, n = hero ? 7 : 5, axis, depth = 1) {
    const point = i => V(...points[clamp(i, 0, points.length - 1)]);
    let last, normal = axis ? V(...axis) : null;
    points.forEach(([x, y, z, r = radius, joint = b], i) => {
      const tangent = point(i + 1).sub(point(i - 1)).normalize();
      if (!normal || abs(normal.dot(tangent)) > .995)
        normal = (abs(tangent.x) < .87 ? unitX : unitZ).clone();
      const side = V().crossVectors(normal, tangent).normalize();
      normal = V().crossVectors(tangent, side).normalize();
      const start = pos.length / 3;
      for (let j = 0; j < n; ++j) {
        const t = j * TAU / n;
        const u = r * cos(t), v = r * sin(t) * depth;
        vertex(joint, c, x + u * normal.x + v * side.x, y + u * normal.y +
          v * side.y, z + u * normal.z + v * side.z);
      }
      if (i) strip(last, start, n);
      else cap(start, n, false);
      last = start;
    });
    cap(last, n, true);
  }
  function panel(b, c, points, front = false) {
    const start = pos.length / 3;
    for (const [x, y, z] of points) vertex(b, c, x, y, z);
    // Points are counterclockwise as seen from behind.
    cap(start, points.length, front);
  }
  function print(b, tile, project, cx, cy, w, h, across = 6, high = 4, lift = .002) {
    if (!material.map) return;
    for (let j = 0; j <= high; ++j) {
      for (let i = 0; i <= across; ++i) {
        const u = i / across, v = j / high;
        const point = project(cx + w * (u - .5), cy + h * (v - .5), lift);
        const k = vertex(b, 0xffffff, ...point, 1, (tile % 3 + .06 + u * .88) / 3,
          (2 - Math.floor(tile / 3) + .06 + v * .88) / 3);
        if (i && j) index.push(k - across - 2, k - across - 1, k - 1, k - 1, k - across - 1, k);
      }
    }
  }
  function badge(b, c, x, y, z, w, h, radius, angle = 0, front = false) {
    const pts = [], px = w / 2 - radius, py = h / 2 - radius;
    for (let i = 0; i < 4; ++i) {
      for (let j = 0; j <= 3; ++j) {
        const t = (i + j / 3) * PI / 2;
        const u = (i === 1 || i === 2 ? -px : px) + cos(t) * radius;
        const v = (i > 1 ? -py : py) + sin(t) * radius;
        pts.push([x + u * cos(angle) - v * sin(angle), y + v * cos(angle) + u * sin(angle), z]);
      }
    }
    panel(b, c, pts, front);
  }
  function geometry(headMesh) {
    const g = new T.BufferGeometry();
    g.setIndex(index);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
    g.computeVertexNormals();
    const n = g.attributes.normal, a = V(), b = V();
    for (let j = 0; j < join.length; j += 2) {
      const i = join[j], k = join[j + 1];
      a.fromBufferAttribute(n, i).add(b.fromBufferAttribute(n, k)).normalize();
      n.setXYZ(i, a.x, a.y, a.z);
      n.setXYZ(k, a.x, a.y, a.z);
    }
    if (headMesh) {
      // A sculpt only needs to be built once. Concatenating typed skin
      // buffers keeps the detailed head and clothes in one draw call.
      const start = g.attributes.position.count;
      const src = headMesh.index.array, base = g.index.array;
      const Index = start+headMesh.attributes.position.count>65535 ? Uint32Array : Uint16Array;
      const out = new Index(src.length + base.length);
      out.set(base);
      for(let i=0;i<src.length;i++) out[base.length+i]=start+src[i];
      g.setIndex(new T.BufferAttribute(out,1));
      for (const [name, attribute] of Object.entries(g.attributes)) {
        const a = attribute.array, b = headMesh.attributes[name].array;
        const data = new a.constructor(a.length + b.length);
        data.set(a);
        data.set(b,a.length);
        g.setAttribute(name,new T.BufferAttribute(data,attribute.itemSize));
      }
    }
    return g;
  }
  return { loft, oval, path, panel, badge, print, grid, geometry };
}

const white = 0xf9faf1, shadow = 0x13223b;
const tan = 0x9f5a34, cream = 0xffedc0, yellow = 0xffbd39, brass = 0xe69639;
const looks = [
  // skin, hair, jacket, trouser, pack colour, hairstyle, shoulder bag
  [0xf0ad7d, 0x212334, 0x192c50, 0x172741, 0x427a72, 0, true],
  [0xf9be90, 0x272434, 0x1d3154, 0x15253e, 0x9a4363, 1, true],
  [0xe4a272, 0x252231, 0x182b48, 0x182c4a, 0x357e83, 2, false],
  [0xeeb38b, 0x3e2929, 0x203357, 0x16283e, 0xb67a4d, 3, true],
  [0xc88358, 0x1b1f2b, 0x20375d, 0x192a45, 0x4e6272, 0, false],
  [0xf5ae83, 0x2d2327, 0x1c3053, 0x1b2b46, 0x617f56, 1, false],
  [0xe9ab7e, 0x26202a, 0x1a2f52, 0x152645, 0x476086, 2, true],
  [0xffc89c, 0x352735, 0x172c50, 0x1a2941, 0x905645, 3, false],
];

const coatBlue = 0x4078ae, coatInk = 0x172740, rib = 0x14213b;
// The incoming 2026 class wears the four-character version. The two
// previous years keep the established name and square motto patch.
const newIntake=(hero,variant)=>!hero&&(variant===0||variant===3||variant===6);
function pandaShirt({ loft, garment, path, print, close, variant }, hero, jacket, n) {
  const b = 'chest', hips = mix('hips', b, .49);
  const base = garment('jacket', b, jacket, 0, 0, [
    [.901,.16,.106,0,0,hips,.71], [.932,.174,.114,.002,0,hips],
    [.955,.185,.124,.005,0,hips], [.987,.173,.117,.003],
    [1.008,.178,.122,.004], [1.035,.169,.111,.001],
    [1.114,.161,.113], [1.183,.173,.118], [1.218,.178,.122],
  ], n, .88, (p, t, i) => {
    p[1] += sin(t * 3 + i) * .006 * (i === 2 || i === 4 ? 1 : 0);
    p[3] *= .95 + .055 * sin(t * 4);
  });
  const whitePanel = garment('panda', b, white, 0, 0, [
    [1.218,.178,.122], [1.226,.18,.123],
    [1.257,.186,.123,-.001], [1.33,.197,.116],
    [1.368,.195,.1], [1.386,.173,.087],
    [1.409,.103,.07,.004], [1.414,.062,.053],
  ], n, .88, null, jacket);
  const front = surface(whitePanel, n, .88);
  const modern=newIntake(hero,variant);
  if(!modern)print(b, 7, surface(whitePanel, n, .88, 2), 0, 1.339, .038, .039, 6, 6);
  const waistPanel = surface(base, n, .88);
  print(b, modern ? 4 : 2, waistPanel, 0, 1.171, modern?.143:.098, modern?.048:.062, 10, 4);
  print(b, 3, front, .063, 1.302, .055, .055);
  print(b, 5, front, -.057, 1.294, .081, .044);
  for (const s of sides) {
    for (const y of [1.159, 1.183]) {
      const line = [];
      for (let i = 0; i <= 10; i++) line.push(waistPanel(s * lerp(modern?.07:.048,.168,i/10), y, .001));
      path(b, white, line, .0054, 5, [0, 1, 0], .55);
    }
    const welt = [waistPanel(.087 * s, .984), waistPanel(.114 * s, 1.021),
      waistPanel(.137 * s, 1.06), waistPanel(.148 * s, 1.08)];
    path(b, shadow, welt, .007, 5);
    if (hero) path(b, 0x446486, welt.map(([x, y, z]) => [x, y + .005, z - .003]), .0014, 4);
  }
  garment('rib', b, rib, 0, 0, [[.899,.158,.104,0,0,hips],
    [.911,.166,.11,0,0,hips], [.938,.178,.118,.002,0,hips]], n, .89);
  loft(b, jacket, 0, 0, [[1.4,.097,.078], [1.423,.082,.073],
    [1.455,.086,.073], [1.466,.077,.064]], n, .86,
  (p, t) => { p[1] -= .022 * max(cos(t), 0) ** 3; });
  if(close){
    for(const s of sides){
      const edge=[];
      for(let i=0;i<22;i++){
        const a=s*(.07+2.98*i/21);
        edge.push([.084*signedPow(sin(a),.86),1.461-.022*max(cos(a),0)**3,-.071*signedPow(cos(a),.86)]);
      }
      path(b,0xc1c9d0,edge,.0017,4);
    }
  }
  const zipper = [[0,1.446,-.07], [0,1.419,-.076], [0,1.402,-.082], [0,1.381,-.096],
    [0,1.367,-.106], [0,1.332,-.118], [0,1.252,-.126], [0,1.221,-.124]];
  path(b, shadow, zipper, .0056, 5, [1, 0, 0], .61);
  if (hero) {
    path(b, 0xaaccdc, zipper.map(([x,y,z]) => [x,y,z-.003]), .0015, 5);
    path(b, 0xcdd7e2, [[0,1.371,-.106], [.003,1.348,-.12]], .0057, 6, [1,0,0], .46);
  }
}
function summerShirt({ loft, garment, path, print, close, variant, grid, oval }, hero, jacket, n) {
  const b = 'chest', hips = mix('hips', b, .46);
  const navy = !hero && [0,2,4,5,6].includes(variant);
  const shirt = garment('shirt', b, navy ? jacket : white, 0, 0, [
    [.903,.192,.14,0,0,mix('hips',b,.19),.85],
    [.912,.194,.141,0,0,mix('hips',b,.24)],
    [.957,.188,.135,.002,0,hips], [.987,.181,.129,.004,0,hips],
    [1.004,.179,.126,.004,0,hips], [1.019,.173,.121,.004],
    [1.039,.176,.119,.003], [1.074,.162,.112], [1.142,.163,.111],
    [1.224,.171,.117], [1.288,.184,.121], [1.337,.189,.113],
    [1.37,.184,.095], [1.391,.146,.08], [1.408,.092,.067], [1.412,.058,.052],
  ], n, .89, (p, t, k) => {
    if (k < 6) {
      const flatten = 1+.08*max(0,1-k/3)*abs(sin(2*t));
      p[2]*=flatten;
      const fold = sin(t * 5 + k * .6);
      p[1] += .005 * sin(3 * t + .34 * k);
      p[2] += .004 * fold;
      p[3] *= .95 + .07 * fold;
    }
  });
  if(close){
    const hem=[];
    for(let j=0;j<36;j++){
      const a=j*TAU/35;
      hem.push([.195*signedPow(sin(a),.89),.912+.005*sin(3*a+.34),
        -.142*signedPow(cos(a),.89)*(1+.053*abs(sin(2*a)))+.004*sin(a*5+.6)]);
    }
    path(mix('hips',b,.24),navy?0x354768:0xe4e7e2,hem,.0015,4);
  }
  const face = surface(shirt, n, .89);
  print(b, 3, face, .061, 1.295, .049, .049, 7, 6);
  if(navy&&!newIntake(hero,variant)){
    print(b, 7, surface(shirt,n,.89,2), 0, 1.337, .045, .046, 6, 6);
  }
  // Ribbed crew neck, contrasting raglan panels and a stitched hem.
  loft(b, rib, 0, 0, [[1.392,.102,.094], [1.403,.094,.089],
    [1.421,.075,.07], [1.422,.059,.059]], n, .88,
  (p, t) => { p[1] -= .009 * max(cos(t), 0) ** 2; });
  if(!navy) {
    // White placket and a turned navy collar edged in ochre.
    for(const s of sides){
      const stand=[[.012,1.403,-.089],[.041,1.414,-.077],[.065,1.42,-.05],
        [.077,1.425,-.02],[.077,1.426,.02],[.056,1.427,.051],[0,1.427,.07]];
      const edge=[[.052,1.352,-.116],[.075,1.37,-.101],[.088,1.389,-.078],
        [.101,1.402,-.036],[.101,1.404,.025],[.076,1.404,.071],[0,1.403,.087]];
      const collar=(u,v)=>{
        const i=min(5,Math.floor(u*6)),t=u*6-i;
        const axis=k=>lerp(lerp(stand[i][k],stand[i+1][k],t),lerp(edge[i][k],edge[i+1][k],t),v);
        const roll=.004*sin(PI*v);
        return [s*(axis(0)+roll),axis(1)+roll,axis(2)-roll*cos(PI*u),1-.13*v];
      };
      grid(b,jacket,12,4,collar,s<0);
      grid(b,jacket,12,4,collar,s>0);
      const piping=[];
      for(let i=0;i<=12;i++)piping.push(collar(i/12,1).slice(0,3));
      path(b,0xe4aa55,piping,.0023,5);
      const base=[];
      for(let j=0;j<=10;j++)base.push(face(s*.013,1.272+j*.0117,.0017));
      path(b,0xd2d5d2,base,.0014,4);
    }
    grid(b,0xf2f3ef,3,10,(u,v)=>face((u-.5)*.027,1.272+.117*v,.0017),false);
    for(const y of [1.397,1.348,1.299]){
      const [x,,z]=face(0,y,.005);
      oval(b,0xfaf7ec,x,y,Math.min(z,-.088),.0058,.0058,.002,8,4);
    }
  }
  for (const s of sides) {
    const yoke = [[.076*s,1.402,-.046,.023], [.111*s,1.391,-.051,.036],
      [.149*s,1.365,-.053,.044], [.178*s,1.316,-.039,.043],
      [.181*s,1.255,-.021,.035]];
    path(b, jacket, yoke, .028, 8, [0,0,1], .68);
    if (hero) {
      path(b, 0x96aec2, [face(.073*s,1.393), face(.106*s,1.371),
        face(.134*s,1.336), face(.158*s,1.294)], .0021, 4);
      path(b, 0xc1ceda, [[.172*s,.999,-.023], [.167*s,1.012,-.027],
        [.16*s,1.097,-.028]], .0026, 4);
    }
  }
}
function paddedCoat({ loft, garment, path, print, oval, close, variant }, hero, n) {
  const b = 'chest', hem = mix('hips', b, .2), waist = mix('hips', b, .61);
  const lower = garment('coat', b, coatInk, 0, 0, [
    [.854,.179,.134,.003,0,hem,.78], [.862,.187,.142,.003,0,hem],
    [.892,.191,.144,.004,0,hem], [.954,.192,.147,.005,0,waist],
    [.989,.189,.141,.004,0,waist], [1.018,.195,.146,.002],
    [1.046,.182,.137,.002], [1.114,.183,.136], [1.18,.186,.138],
    [1.264,.197,.145],
  ], n, .86, (p,t,k) => {
    const wrinkle = sin(t * 5 + .5 * k);
    p[3] *= .95 + .056 * wrinkle;
    if (k < 7) p[1] += .005 * sin(t * 3 + k * .75);
  });
  const upper = garment('yoke', b, coatBlue, 0, 0, [
    [1.264,.197,.145], [1.272,.198,.146], [1.337,.209,.138],
    [1.369,.207,.119], [1.399,.173,.102], [1.417,.112,.082], [1.426,.08,.069],
  ], n, .86);
  const chest = surface(lower, n, .86), yoke = surface(upper, n, .86);
  print(b, 3, chest, .066, 1.212, .059, .059, 8, 6);
  if(!newIntake(hero,variant))print(b, 7, surface(upper,n,.86,2), 0, 1.336, .043, .043, 6, 6);
  const edge = surface(upper,n,.86,2);
  const piping = [];
  for(let i=-10;i<=10;i++)piping.push(edge(.0188*i,1.268,.0018));
  path(b,0xc4d3db,piping,.0026,5);
  loft(b, rib, 0, 0, [[1.395,.115,.097], [1.416,.112,.097],
    [1.457,.104,.094], [1.482,.097,.088], [1.486,.087,.076]],
  n, .82, (p,t) => { p[1] -= .033 * max(cos(t), 0) ** 2; });
  loft(b, 0x0c192e, 0, .003, [[1.439,.096,.088], [1.48,.093,.082],
    [1.492,.078,.069], [1.48,.058,.053]], n, .83, (p,t) => {
    p[1] -= .047 * max(cos(t), 0) ** 2;
  });
  for (const s of sides) {
    const pocket = [chest(.108*s,.934,.004), chest(.117*s,.987,.007),
      chest(.124*s,1.017,.007), chest(.129*s,1.051,.005), chest(.134*s,1.085,.005)];
    // Flexible welt follows the weighted lower edge on high knees.
    pocket[0].push(.008, waist);
    pocket[1].push(.008, waist);
    path(b, 0x0e2038, pocket, .008, 6);
    if (hero) {
      path(b, 0x637c97, pocket.map(([x,y,z,,j])=>[x+s*.005,y,z-.005,.0016,j]), .0016, 4);
      path(b, 0x8497a4, [chest(.131*s,1.071,.011),chest(.135*s,1.089,.011)], .0037, 5);
      path(b, 0x27678f, [yoke(.07*s,1.416), yoke(.114*s,1.388),
        yoke(.154*s,1.355), yoke(.176*s,1.309)], .003, 5);
    }
  }
  const zip = [[0,1.454,-.09], [0,1.42,-.102], [0,1.403,-.106],
    [0,1.369,-.122], [0,1.336,-.142], [0,1.275,-.148], [0,1.18,-.143],
    [0,1.114,-.139], [0,1.046,-.139], [0,1.018,-.147], [0,.988,-.14,.011,waist],
    [0,.953,-.145,.011,waist], [0,.862,-.143,.011,hem]];
  path(b, 0x0b1829, zip, .011, 7, [1,0,0], .5);
  path(b, 0x758ca2, zip.map(([x,y,z,,j])=>[x,y,z-.005,.0026,j]), .0026, 5);
  if (hero) {
    path(b, 0xdce1e4, [[0,1.418,-.11], [.008,1.392,-.12]], .006, 6, [1,0,0], .45);
    for (const s of sides) oval(b, 0x889fb0, .068*s, 1.435, -.081, .005, .005, .003, 7, 4);
  }
}
function uniform(parts, hero, [skin, , jacket, pant], outfit) {
  const { loft, garment, oval, path, print, close, variant } = parts;
  const n = hero ? 20 : 12, b = 'chest';
  const summer = outfit === 1, winter = outfit === 2;
  loft('hips', pant, 0, .002, [[.838,.117,.08], [.873,.16,.104],
    [.929,.169,.117], [.993,.144,.104]], n, .85);
  if (summer) summerShirt(parts, hero, jacket, n);
  else if (winter) paddedCoat(parts, hero, n);
  else pandaShirt(parts, hero, jacket, n);

  for (const s of sides) {
    const ax = s * pitchArm, lx = s * pitchHip;
    const arm = 'arm' + s, elbow = 'elbow' + s, fore = 'forearm' + s, hand = 'hand' + s;
    const thigh = 'thigh' + s, knee = 'knee' + s, shin = 'shin' + s, shoe = 'shoe' + s;
    const count = hero ? 20 : close ? 12 : 8;
    // The centre ring carries the bisector bone, keeping elbows and knees
    // rounded even at the most contracted point of the pedal cycle.
    const seam = (rows, x, z, scale, base, from = 1) => rows.slice(from).map(
      ([y, rx, , dz = 0, dx = 0, bone = base]) =>
        [x + dx + s * (rx + .001), y, dz + z, scale, bone]);
    const shoulder = [
      [1.393,.023,.028,0,-.038*s,mix(b,arm,.19)],
      [1.377,.051,.056,0,-.016*s,mix(b,arm,.47)],
      [1.357,.063,.075,0,-.004*s,mix(b,arm,.92)],
      [1.314,.07,.077], [1.226,.065,.071],
    ];
    if (summer) {
      const tee = [...shoulder, [1.164,.066,.072], [1.148,.067,.073]];
      const summerSleeve = garment('tee',arm, jacket, ax, 0, tee, count, .96, (p,t,k) => {
        if (k < 2) p[1] -= .011 * s * sin(t);
      },null,rib);
      garment('rib',arm, rib, ax, 0, [[1.144,.067,.073], [1.147,.069,.075],
        [1.154,.07,.076], [1.159,.068,.074]], count,.96,null,null,rib);
      if (s > 0) print(arm, 8, surface(summerSleeve, count, .96, s, ax), 0, 1.192, .066, .023, 6, 2);
      if (!close) loft(arm, skin, ax, 0, [
        [1.21,.049,.058], [1.156,.048,.056,0,0,arm,.76],
        [1.129,.045,.052], [1.1,.041,.044,.002,0,mix(arm,elbow,.22)],
        [ELBOW,.042,.043,.003,0,elbow], [1.035,.043,.047,.003,0,mix(elbow,fore,.83)],
        [.999,.046,.047,0,.003*s,fore], [.948,.04,.042,0,.002*s,fore],
        [.862,.03,.034,0,0,fore], [.834,.028,.032,0,0,mix(fore,hand,.15)],
        [.809,.024,.028,0,0,mix(fore,hand,.62)],
      ], count);
    } else {
      const sleeve = [...shoulder, [1.16,.057,.063],
        [1.114,.06,.066,.002,0,mix(arm,elbow,.15)],
        [ELBOW,.061,.066,.003,0,elbow],
        [1.028,.062,.062,.003,0,mix(elbow,fore,.87)],
        [.983,.059,.062,0,0,fore], [.909,.052,.056,0,0,fore],
        [.884,.056,.06,0,0,fore], [.853,.043,.044,0,0,fore],
      ];
      if (winter) {
        const padded = sleeve.map(([y,rx,rz,dz,dx,j],i) => {
          const extra = i === 0 ? .014 : i < 3 ? .012 : i < 9 ? .015 : .012;
          return [y + (i < 3 ? .012 : 0), rx+extra, rz+extra, dz, dx, j, i===5||i===8||i===10 ? .77 : 1];
        });
        const shell = garment('padded',arm, coatBlue, ax, 0, padded, count, .96, (p,t,k) => {
          if (k > 1 && k < 9) {
            const fold = sin(t * 2 + k * 1.54);
            p[1] += .009 * fold;
            p[2] += .005 * fold * sin(t);
          }
          p[3] *= .88 + .12 * sin(t) * s;
        },coatInk,rib);
        const sideStripe=shell.stitch(s*Math.PI/2,.0016,.0095,.02,.97);
        path(arm, coatInk, sideStripe, .0095, 6, [0,0,1], .48);
        if(close)path(arm, 0xbecdd4, shell.stitch(s*Math.PI*.75,.001,.0018,.02,.9), .0018, 4);
        // Dark inner sleeve panel and weatherproof gathered cuff.
        const inside = padded.slice(2,-1).map(([y,rx,rz,dz = 0,,joint = arm]) =>
          [ax - s * (rx - .008), y, dz, rz*.65, joint]);
        path(arm, coatInk, inside, .035, 8, [0,0,1], .35);
        loft(fore, rib, ax, 0, [[.806,.04,.042], [.824,.048,.051],
          [.849,.053,.057], [.862,.053,.054]], count);
        if (hero) {
          loft(fore, shadow, ax, 0, [[.816,.046,.05],[.826,.05,.053]], count);
          oval(fore, 0x8193a2, ax+s*.05, .833, -.004, .005, .005, .005, 6, 4);
        }
      } else {
        const diagonal = (p, angle) => {
          if (p[1] === 1.226) p[1] -= .029 * s * sin(angle);
        };
        const yoke = garment('sleeve',arm, white, ax, 0, sleeve.slice(0,5), count, 1, diagonal);
        garment('sleeve',arm, jacket, ax, 0, sleeve.slice(4), count, 1, diagonal,null,rib);
        const outer = surface(yoke, count, 1, s, ax);
        print(arm, 1, outer, 0, 1.298, .07, .066, 8, 5);
        path(arm, jacket, [[ax-.073*s,1.397,0,.016,mix(b,arm,.14)],
          [ax-.036*s,1.395,0,.016,mix(b,arm,.22)], [ax+.008*s,1.387,0,.016,mix(b,arm,.4)],
          [ax+.041*s,1.371,0,.014,mix(b,arm,.75)], [ax+.063*s,1.34,0,.011]], .015, 7, [0,0,1], .52);
        loft(fore, rib, ax, 0, [[.818,.034,.036], [.855,.044,.047],
          [.865,.043,.044]], count);
      }
    }
    if (hero && s === -1 && !winter) {
      loft(fore, 0x1a202c, ax, 0, [[.806, .032, .035], [.827, .034, .036]], 16);
      oval(fore, brass, ax - .031, .817, -.001, .006, .021, .021, 18, 12);
      oval(fore, 0x173444, ax - .035, .817, -.001, .0036, .019, .019, 18, 12);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        const point=d=>[ax-.0375,.817+d*cos(a),-.001+d*sin(a)];
        path(fore,0xf7edcf,[point(i%3?.014:.012),point(.016)],i%3?.00048:.00069,4);
      }
      path(fore,0xfff9d1,[[ax-.039,.826,-.003],[ax-.039,.817,-.001],[ax-.039,.812,.01]],.00104,5);
      oval(fore,brass,ax-.039,.817,-.001,.0014,.0016,.0016,6,4);
    }
    if(close) hands(parts,skin,ax,s,summer);
    else {
    const fingers = 'digits' + s, tips = 'tips' + s;
    loft(hand, skin, ax, 0, [[.84,.026,.03,0,0,mix(fore,hand,.39)],
      [.804,.027,.033], [.769,.025,.042], [.744,.022,.041],
      [.735,.015,.036,0,0,mix(hand,fingers,.46)]], count, .79);
    path(hand, skin, [[ax-s*.012,.795,-.019,.017], [ax-s*.021,.768,-.037,.014],
      [ax-s*.031,.745,-.041,.012], [ax-s*.034,.733,-.038,.008]], .013, 7);
    for (let j = 0; j < 4; ++j) {
      const z = -.028 + j * .0185, end = [.677,.67,.676,.688][j];
      const radius = j === 3 ? .0094 : .0104;
      path(fingers, skin, [
        [ax,.754,z,radius*1.14,mix(hand,fingers,.17)],
        [ax,.733,z,radius], [ax,.713,z*1.057,radius*.98,mix(fingers,tips,.28)],
        [ax-s*.003,end+.007,z*1.13,radius*.93,tips],
        [ax-s*.004,end,z*1.14,radius*.53,tips],
      ], radius, hero ? 7 : 4);
    }
    }
    if (summer && (hero||![2,4,5].includes(variant))) {
      const shorts = [
        [.974,.064,.09,0,-.007*s,'hips'],
        [.944,.082,.102,0,0,mix('hips',thigh,.16)], [.887,.09,.115,.003,0,mix('hips',thigh,.55)],
        [.835,.09,.113,.002,0,mix('hips',thigh,.92)], [.732,.088,.106], [.613,.089,.104],
        [.58,.091,.105], [.565,.089,.104],
      ];
      const pants = garment('shorts',thigh, pant, lx, 0, shorts, count, .9,null,null,rib);
      garment('rib',thigh,rib,lx,0,[[.562,.089,.103],[.565,.092,.107],[.574,.093,.108],[.577,.092,.107]],count,.9);
      if (s < 0 && !newIntake(hero,variant))
        print(thigh, 7, surface(pants, count, .9, 0, lx), .034, .638, .046, .046, 6, 4);
      const lowerLeg = [
        [.66,.072,.075], [.588,.059,.069], [.55,.057,.065,.003,0,mix(thigh,knee,.22),.88],
        [KNEE,.057,.064,0,0,knee], [.469,.054,.061,.005,0,mix(knee,shin,.74)],
        [.432,.056,.061,.009,0,shin], [.368,.059,.064,.012,.003*s,shin],
        [.3,.051,.056,.011,0,shin], [.232,.039,.046,.008,0,shin],
        [.143,.032,.038,.002,0,shin],
      ];
      loft(thigh, skin, lx, 0, lowerLeg, count);
      loft(shin, white, lx, 0, [[.07,.04,.044], [.135,.039,.044,.002],
        [.16,.043,.047,.003], [.172,.042,.047,.005], [.217,.044,.05,.007]], count);
      for (const y of [.183,.197])
        loft(shin, jacket, lx, .006, [[y,.045,.051],[y+.007,.045,.051]], count);
    } else {
      const slacks = [
        [.97,.067,.086,0,-.007*s,'hips'],
        [.944,.082,.103,0,0,mix('hips',thigh,.22)], [.887,.089,.115,.003,0,mix('hips',thigh,.55)],
        [.835,.087,.111,.002], [.73,.084,.096], [.59,.073,.083],
        [.551,.075,.082,.003,0,mix(thigh,knee,.18)],
        [KNEE,.074,.08,0,0,knee], [.465,.073,.078,.001,0,mix(knee,shin,.78)],
        [.424,.075,.083,.005,0,shin], [.354,.071,.078,.009,0,shin],
        [.24,.059,.064,.005,0,shin], [.201,.063,.066,.004,0,shin],
        [.176,.054,.06,.003,0,shin], [.16,.061,.063,0,0,shin],
        [.135,.048,.049,0,0,shin],
      ];
      if (winter) for (const row of slacks) {
        row[1] += .004;
        row[2] += .004;
      }
      const pants = garment('pants',thigh, pant, lx, 0, slacks, count, .92,null,null,shadow);
      const stitch=close?pants.stitch(s*1.575,.001,.004,.005,.926):seam(slacks,lx,.003,.004,thigh);
      path(thigh, winter ? 0x244266 : 0x3c567a, stitch, .004, 5, [0,0,1], .44);
      if (s < 0 && !newIntake(hero,variant)) print(thigh, 7, surface(pants,count,.92,0,lx), .037, .744, .047, .048, 6, 5, .0025);
      loft(shin, shadow, lx, 0, [[.115,.045,.047],[.139,.052,.055]], count);
    }
    if(!summer || (!hero && [2,4,5].includes(variant)))loft(shin, white, lx, 0, [[.055, .039, .041, 0, 0, mix(shin, shoe, .55)],
      [.09, .041, .044], [.135, .041, .042]], 8);

    // Layered court shoe, with a warm gum sole, side trim and laces.
    if(close){
      courtShoe(parts,shoe,lx,s,jacket);
      continue;
    }
    const m = hero ? 16 : 10;
    const toe = (p, t) => {
      p[0] -= .005 * s * max(0, cos(t));
      p[1] += .009 * max(0, cos(t)) ** 5;
    };
    loft(shoe, 0x954f32, lx, -.052, [[.002, .053, .128], [.015, .061, .135]], m, .69, toe);
    loft(shoe, white, lx, -.052, [[.012, .061, .135], [.034, .063, .135],
      [.05, .06, .127]], m, .7, toe);
    loft(shoe, hero ? 0xe9eef3 : white, lx, -.052,
      [[.046, .059, .126], [.061, .057, .12], [.075, .055, .095, .019],
        [.099, .052, .071, .041], [.113, .048, .055, .052]], m, .77, toe);
    path(shoe, jacket, [[lx + s * .054, .051, -.105], [lx + s * .057, .062, -.066],
      [lx + s * .051, .093, .004], [lx + s * .047, .09, .027]], .0105, 6, [0, 1, 0], .35);
    loft(shoe, hero ? brass : jacket, lx, .057,
      [[.036, .044, .021], [.073, .041, .017], [.102, .029, .011, -.006]], 8, .65);
    if (hero) {
      for (let i = 0; i < 4; ++i) {
        const z = -.123 + i * .02, y = .079 + i * .0084;
        path(shoe, white, [[lx - .033, y - .007, z], [lx, y, z + .004],
          [lx + .033, y - .008, z + .008]], .0038, 5);
      }
    }
  }
}

function backpack({ loft, oval, path, panel, badge, variant, close }, hero, [, , , , bag, , hasPack], outfit) {
  if (!hasPack) return;
  if (hero) bag = 0xfba324;
  const b = 'pack', straps = 0x24364a, webbing = 0x4b4952, trim = hero ? 0xb75d23 : straps;
  const n = hero ? 36 : close ? 24 : 12;
  const weave=(p,t,k)=>{
    if(!close)return;
    const wave=sin(5*t+.36*k)*.55+sin(9*t+k)*.45;
    p[0]+=.0015*wave*sin(t); p[2]-=.0012*wave*cos(t);
    p[3]*=1.15+.055*wave;
    p[4]=(.06+.88*t/TAU)/3;
    p[5]=(.06+.88*(.714+.14*(p[1]-.95)/.49))/3;
  };
  const extra = outfit === 2 ? .027 : outfit === 1 ? -.005 : 0;
  for (const s of sides) {
    const strap = [
      [.1 * s, 1.311, .18, .032], [.119 * s, 1.393, .07, .032],
      [.124 * s, 1.406, -.022, .033], [.124 * s, 1.37, -.092, .032],
      [.124 * s, 1.252, -.11, .028], [.133 * s, 1.159, -.093, .026],
      [.163 * s, 1.103, -.033, .017], [.154 * s, 1.07, .088, .017],
      [.131 * s, 1.048, .157, .018],
    ];
    for (const point of strap) {
      if (point[1] >= 1.39) point[1] += extra * .56;
      if (point[2] < -.04) point[2] -= extra;
      if (point[2] > .08) point[2] += extra;
      if (point[1] < 1.16 && point[1] > 1.06) point[0] += s * extra * .75;
    }
    path('chest', straps, strap, .029, 8, [1, 0, 0], .47);
    if (hero) {
      path('chest', bag, [[s * .124, 1.353, -.111-extra], [s * .124, 1.257, -.126-extra],
        [s * .129, 1.208, -.116-extra]],
      .018, 7, [1, 0, 0], .21);
      for (const y of [1.329, 1.322, 1.315]) {
        const z = -.12 + (y - 1.329) * .15 - extra;
        path('chest', cream, [[.112 * s, y, z], [.136 * s, y, z]], .0015, 4);
      }
      path('chest', webbing, [[.105 * s, 1.195, -.116-extra], [.159 * s, 1.195, -.116-extra]], .009, 7);
      path('chest', 0x9199a2, [[.107 * s, 1.18, -.113-extra], [.155 * s, 1.18, -.113-extra]], .003, 6);
    }
  }
  loft(b, straps, 0, .154, [[.966, .115, .045], [1.024, .156, .061],
    [1.282, .154, .06], [1.362, .123, .049], [1.39, .09, .034]], n, .53);
  loft(b, bag, 0, .207, [[1.021, .166, .091], [1.077, .166, .098], [1.095, .166, .099],
    [1.138,.164,.099],[1.185, .161, .099],[1.253,.161,.096],
    [1.302, .16, .091], [1.332,.154,.085], [1.347, .146, .079], [1.378, .116, .058],
    [1.39, .078, .028]], n, .55, (p, t, k) => {
    p[3] *= .87 - .13 * cos(t) + .07 * (k > 2);
    weave(p,t,k);
  });
  loft(b, trim, 0, .204, [[.96, .122, .064], [.978, .149, .083],
    [1.013, .166, .094], [1.03, .167, .095]], n, .56,weave);
  loft(b, hero ? 0xffb02d : bag, 0, .294, [[1.002, .102, .024],
    [1.021, .129, .047], [1.065, .136, .054], [1.14, .135, .051],
    [1.165, .122, .043], [1.175, .09, .023]], n, .48,weave);
  path(b, straps, [[-.057, 1.369, .179], [-.047, 1.418, .179],
    [0, 1.426, .178], [.047, 1.418, .179], [.057, 1.369, .179]], .012, 6);
  path(b, trim, [[-.136, 1.089, .297], [-.128, 1.122, .331],
    [-.09, 1.126, .345], [0, 1.128, .349], [.09, 1.126, .345],
    [.128, 1.122, .331], [.136, 1.089, .297]], .0045, 6);
  if (!hero) {
    const tab=[0xd9e1ca,0xffce8b,0x92cdd9,0xf3d6b3,0xd3e0e5,0xe8c282,0x8cc5cd,0xc08776][variant];
    const x=.052*(variant%3-1);
    badge(b,tab,x,1.26,.306,.064,.046,.005,.036);
    badge(b,straps,x,1.26,.307,.057,.039,.004,.036);
    for(const s of sides)path(b,tab,[[x+s*.019,1.25,.308],[x,1.27,.308]],.0031,4);
    if(close) {
      path(b,tab,[[-.103,1.116,.34],[-.056,1.118,.346],[0,1.119,.348],[.056,1.118,.346],[.103,1.116,.34]],.0019,4);
      path(b,straps,[[.082,1.125,.343],[.085,1.107,.352],[.079,1.079,.351]],.005,5);
      path(b,0xc7c2b9,[[.08,1.125,.346],[.082,1.114,.353]],.0041,5);
      path(b,straps,[[-.166,1.05,.224],[-.163,1.275,.223],[-.144,1.354,.217],
        [-.069,1.391,.21],[0,1.394,.21],[.069,1.391,.21],[.144,1.354,.217],
        [.163,1.275,.223],[.166,1.05,.224]],.0047,5);
    }
    return;
  }
  // Layered main zipper. Secondary seam and pull tab follow the front pocket.
  const zip = [[-.164, 1.047, .225], [-.166, 1.144, .225],
    [-.161, 1.31, .216], [-.143, 1.358, .21], [-.103, 1.387, .209],
    [0, 1.396, .206], [.103, 1.387, .209], [.143, 1.358, .21],
    [.161, 1.31, .216], [.166, 1.144, .225], [.164, 1.047, .225]];
  path(b, 0x673924, zip, .0063, 6);
  path(b, brass, zip.map(([x, y, z]) => [x * .999, y - .002, z + .012]), .0035, 5);
  path(b, straps, [[.142, 1.349, .22], [.162, 1.334, .244], [.159, 1.283, .257]], .006, 6);
  for(const s of sides) {
    const chain=zip.slice(0,6).map(([x,y,z])=>[-x*s,y,z+.012]);
    const ribLine=chain.map(([x,y,z])=>[x*.96,y-.006,z+.033]);
    path(b,0xdf8126,ribLine,.0033,5);
    for(let i=0;i<chain.length-1;i++){
      const a=chain[i],c=chain[i+1];
      const count=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/.012);
      for(let j=0;j<count;j++){
        const x=lerp(a[0],c[0],j/count), y=lerp(a[1],c[1],j/count), z=lerp(a[2],c[2],j/count);
        path(b,0xffc763,[[x,y,z-.003],[x,y,z+.003]],.00135,4);
      }
    }
    path(b,0x77412c,[[s*.156,1.19,.259],[s*.16,1.221,.241],[s*.166,1.222,.211]],.005,6,[0,1,0],.7);
  }
  path(b, cream, [[.142, 1.349, .22], [.161, 1.336, .246]], .0074, 5);
  path(b, tan, [[.117, 1.121, .339], [.117, 1.094, .351], [.106, 1.06, .352]], .008, 6, [1, 0, 0], .42);
  path(b, cream, [[.111, 1.123, .341], [.114, 1.107, .351]], .0053, 6);
  path(b, 0xd77621, [[-.129, 1.037, .324], [-.133, 1.121, .326],
    [-.119, 1.161, .338], [-.066, 1.171, .337], [.066, 1.171, .337],
    [.119, 1.161, .338], [.133, 1.121, .326], [.129, 1.037, .324]], .0037, 5);

  // Hand-drawn numerals on a woven patch reference the school's founding year.
  badge(b, tan, 0, 1.264, .305, .151, .074, .013, .03);
  badge(b, cream, 0, 1.267, .306, .149, .074, .013, .03);
  badge(b, 0x20364e, 0, 1.267, .307, .14, .065, .009, .03);
  for(const sign of sides)for(let i=-5;i<=5;i++){
    const x=i*.011;
    path(b,0xe8d6ac,[[x-.002,1.267+sign*.029+.03*x,.3074],
      [x+.002,1.267+sign*.029+.03*x,.3074]],.00059,4);
  }
  const digits = [
    [[-1,.52],[0,1],[0,-1]], [[.94,.05],[-.63,.05],[-.9,.33],[-.9,.81],[-.7,1],
      [.64,1],[.94,.79],[.94,-.74],[.62,-1],[-.91,-1]],
    [[-.91,.71],[-.65,1],[.61,1],[.91,.71],[.91,-.71],[.61,-1],[-.61,-1],
      [-.91,-.71],[-.91,.75]], [[.55,-1],[.55,1],[.33,1],[-1,-.31],[1,-.31]],
  ];
  digits.forEach((points, i) => path(b, cream, points.map(([x, y]) =>
    [x * .0105 + (i - 1.5) * .031, 1.267 + y * .019 + i * .0009, .309]), .0033, 6));
  // Small panda enamel pin, a nod to the nickname for this jacket.
  const px = -.062, py = 1.072;
  for (const s of sides) oval(b, shadow, px + s * .026, py + .022, .351, .013, .013, .006, 8, 4);
  oval(b, white, px, py, .352, .036, .032, .006, 14, 5);
  for (const s of sides) {
    oval(b, shadow, px + s * .014, py + .003, .357, .009, .011, .0025, 8, 4);
    oval(b, white, px + s * .013, py + .005, .36, .0024, .0024, .001, 6, 3);
  }
  oval(b, shadow, px, py - .007, .359, .004, .003, .002, 6, 3);
  const star = [];
  for (let i = 0; i < 10; ++i) {
    const t = .58 + i * PI / 5, r = i % 2 ? .011 : .026;
    star.push([.033 + r * cos(t), 1.076 + r * sin(t), .351]);
  }
  for (let i = 0; i < 10; i++) panel(b, 0xd84230, [[.033, 1.076, .351], star[i], star[(i + 1) % 10]]);

  // Bottle, pocket, and a tangerine on a short, separately animated tether.
  loft(b, 0x438b9a, .168, .206,
    [[1.025, .033, .036], [1.19, .033, .036], [1.206, .026, .028]], 12);
  loft(b, cream, .168, .206, [[1.202, .026, .028], [1.229, .027, .028], [1.235, .022, .023]], 16);
  for(let j=0;j<14;j++){
    const a=TAU*j/14;
    path(b,0xd8c495,[[.168+.026*sin(a),1.206,.206+.027*cos(a)],
      [.168+.027*sin(a),1.226,.206+.028*cos(a)]],.0013,4);
  }
  loft(b,0x285864,.168,.206,[[1.191,.034,.037],[1.198,.033,.036]],16);
  loft(b, straps, .159, .204, [[1.002, .029, .047], [1.034, .045, .074],
    [1.12, .047, .071], [1.143, .046, .064]], 12, .74);
  loft(b, trim, .159, .204, [[1.132, .047, .068], [1.147, .047, .065]], 12, .73);
  path(b, straps, [[-.153, 1.176, .246], [-.154, 1.158, .288], keyRing], .008, 6);
  path('charm', 0x4c3a31, [keyRing, [-.16, 1.122, .327], [-.158, 1.083, .344]], .0046, 6);
  oval('charm', 0xf86621, -.158, 1.057, .345, .034, .032, .033, 11, 6);
  path('charm', 0x4b855a, [[-.158, 1.087, .345, .004], [-.177, 1.099, .349, .012],
    [-.193, 1.104, .353, .001]], .01, 7, [0, 1, 0], .49);
  for (const s of sides)
    oval('charm', shadow, -.158 + s * .011, 1.06, .376, .0027, .004, .0025, 6, 3);
}

function buildHead(parts, info) {
  const { skin, style } = info;
  const girth = style === 1 || style === 3 ? .94 : style === 2 ? 1.035 : 1;
  // Tendons converge under the chin and spread towards the clavicle. The
  // top ring blends beneath the skull when the head turns on the bicycle.
  parts.loft('chest',skin,0,0,[
    [1.391,.074,.068,.002,0,'chest',.65],
    [1.407,.067,.06,.002,0,'chest',.62],
    [1.426,.057,.052,.002,0,mix('chest','head',.16),.71],
    [1.459,.048,.048,.003,0,mix('chest','head',.48),.85],
    [1.482,.048,.048,.006,0,mix('chest','head',.74),.81],
    [1.516,.051,.049,.009,0,'head',.68],
    [1.547,.05,.049,.009,0,'head',.63],
  ],info.distant?9:24,1,(p,t,i)=>{
    p[0]*=girth;
    const c = cos(t), spread = Math.exp(-((Math.abs(t>PI?t-TAU:t)-.43-.115*i)**2)/.044);
    p[2]-=.0026*spread;
    p[3]*=1-.113*Math.max(0,c)**2+.075*spread;
  });
  sculptFace(parts,info);
  sculptHair(parts,info);
}
function buildModel(hero, variant, outfit, close, sports) {
  if (hero) variant=0;
  const design = looks[variant], parts = tailor(hero);
  const [skin,hair,,,,style] = design;
  const glasses=!hero && (variant===2 || variant===5);
  const faceKey = hero ? -1 : close ? variant : variant+looks.length;
  if (!heads.has(faceKey)) {
    const bust = tailor(hero);
    buildHead(bust,{hero,variant,skin,hair,style,glasses,distant:!close});
    heads.set(faceKey,bust.geometry());
  }

  const clothes = dress(parts,hero,close,variant);
  uniform(clothes,hero,design,outfit);
  if (!sports) backpack(clothes,hero,design,outfit);
  return parts.geometry(heads.get(faceKey));
}

function wardrobe(hero, variant, outfit, close, sports=false) {
  if (!material.map && typeof document !== 'undefined') {
    material.map = printSheet();
    material.alphaTest = .33;
    material.needsUpdate = true;
  }
  const key = (hero ? 'hero' : variant) + '-' + outfit + (close ? 'near' : 'far') + (sports ? '-sport' : '');
  if (!models.has(key)) models.set(key, buildModel(hero, variant, outfit, close, sports));
  return models.get(key);
}

// Analytical two-link IK, with a pole to keep the knee pointing forward and
// elbows out. Both hands and both feet are pinned even when the bike turns.
const axis = V(), plane = V(), segment = V();
function bend(joint, start, end, len1, len2, px, py, pz) {
  axis.subVectors(end, start);
  const d = max(axis.length(), .0001);
  axis.divideScalar(d);
  plane.set(px, py, pz);
  plane.addScaledVector(axis, -plane.dot(axis)).normalize();
  const along = (d * d + len1 * len1 - len2 * len2) / (2 * d);
  joint.copy(start).addScaledVector(axis, along).addScaledVector(plane, sqrt(max(0, len1 * len1 - along * along)));
}
function align(bone, end, length) {
  segment.subVectors(end, bone.position);
  bone.scale.y = segment.length() / length;
  bone.quaternion.setFromUnitVectors(down, segment.normalize());
}
function attach(child, parent) {
  child.position.subVectors(bind[child.name], bind[parent.name])
    .applyQuaternion(parent.quaternion).add(parent.position);
}
function bisect(joint, upper, lower) {
  joint.position.copy(lower.position);
  joint.quaternion.slerpQuaternions(upper.quaternion, lower.quaternion, .5);
}
function soleHeight(pitch) {
  // Support points on the heel, tread and rocker of the shoe.
  const c = cos(pitch), d = sin(pitch);
  return max(.076 * c + .076 * d, .073 * c + .082 * d, .076 * c - .118 * d,
    .07441 * c - .15278 * d, .07289 * c - .16259 * d, .06995 * c - .1732 * d,
    .067 * c - .18 * d, .064 * c - .186 * d, .076);
}
function locomotion(foot, s, phase, move, run, stride, air) {
  // Feet move with the ground during stance. A cubic returns the shoe over
  // the swing phase, preserving both position and velocity at contact.
  const p = phase / TAU + (s > 0 ? .5 : 0);
  const f = p - Math.floor(p + .5), support = lerp(.525, .256, run);
  const half = support * .5;
  const travel = clamp(stride, 0, .82 / support);
  let z = f * travel, lift = 0, pitch = 0;
  const heel = .23 + .08 * run, toe = .35 + .28 * run;
  if (abs(f) <= half) {
    pitch = f < 0 ? heel * smooth(-f / half) : -toe * smooth(f / half);
  } else {
    const u = ((f < 0 ? f + 1 : f) - half) / (1 - support);
    z = travel * (half + (1 - support) * u - smooth(u));
    lift = sin(PI * u) ** 1.55 * (.09 + .265 * run) * (1 + .3 * cos(PI * u));
    pitch = lerp(-toe, heel, smooth(u)) - (.28 + .46 * run) * sin(TAU * u) * sin(PI * u);
  }
  pitch = lerp(pitch * move, -.6 + s * .22, air);
  foot.rotation.set(pitch, -.065 * s, 0, 'YXZ');
  foot.position.set(s * (.102 - .029 * move + .046 * air),
    lerp(soleHeight(pitch) + lift * move, .3 + .051 * s, air), lerp(lerp(.026 * s, z, move), -.24 * s, air));
}
// Pin a support foot to a tread in the stair's own coordinates. Derive
// the rise from the floor query so all storeys and both mirrored buildings
// follow the same geometry. q is integral at the centre of each tread.
function stairFrame(area, speed, previous, dt) {
  const { stair, up, from, along, x, yaw, baseY } = area;
  const weight = smooth((1.15 + along) / .55) * smooth((stair.run + .79 - along) / .53);
  if (!weight) return null;
  const floor = stair.base + storyHeight * (from + (up ? 0 : 1));
  const rise = stepHeight(stair, x, stair.z, floor).y - floor;
  const count = Math.round(.5 * storyHeight / abs(rise));
  const depth = stair.run / count, q = along / depth - .5;
  const y = i => floor + rise * clamp(i + 1, 0, count) - baseY + .004;
  const c = stair.dir * cos(yaw), d = stair.dir * sin(yaw);
  const linked = previous?.stair === stair && previous.up === up && previous.from === from
    && abs(previous.along - along) < depth;
  let move = speed > .03 ? 1 : 0, idle = Math.round(q);
  // Settle onto the planted tread over a few frames. Keep it fixed as
  // the root starts moving again, including starts right on a riser.
  if (linked && dt > 0) {
    move = clamp(move, previous.move - dt * 5.75, previous.move + dt * 5.75);
    if (move < 1 && previous.move < 1 && abs(previous.idle - q) < 1.25) idle = previous.idle;
  }
  // Walking and running share the same planted foot every four treads.
  // Hand over on that contact so changing speed cannot lift both soles.
  let run = speed > 2.06 && abs(c) > .8 ? 1 : 0;
  if (linked && move > 0 && abs(c) > .62) {
    const shared = abs(q - 4 * Math.round(q / 4));
    run = shared > .5 ? Math.round(previous.run) :
      lerp(previous.run, run, smooth((.5 - shared) / .44));
  }
  const step = move * smooth((abs(c) - .38) / .44);
  const a = PI * q, b = a * .5;
  const swing = c * lerp(.53 * sin(a), .79 * sin(b), run);
  const shift = lerp(cos(a), cos(b), run);
  const lift = .811 + lerp(.057 * cos(a) ** 2, .041 * sin(b) ** 2, run);
  return { stair, along, from, weight, y, up, q, depth, c, d, run, step, move, idle, swing, shift, lift };
}
function stairFoot(foot, s, frame) {
  const { weight, y, up, q, depth, c, d, run, step, idle } = frame;
  const p = foot.position;
  // A turn in place must not move either shoe to another step. Project
  // the width of the rounded sole onto the flight when facing sideways.
  const x0 = s * .103, z0 = s * .028;
  const span = ((.136 * abs(c)) ** 1.53 + (.064 * abs(d)) ** 1.53) ** (1 / 1.53) + .004;
  const margin = max(0, depth * .5 - span - .016);
  const push = -d * x0 - c * z0;
  const adjust = (q - idle) * depth + push - clamp(push, -margin, margin);
  // Keep the ordinary swing across a tread, projected parallel to the
  // nosing, so a sidestep does not look like gliding on two fixed shoes.
  const side = frame.move * smooth((.38 - abs(c)) / .23);
  const across = d * side * p.z * .82;
  let x = x0 + d * adjust - c * across, z = z0 + c * adjust + d * across;
  let sole = y(idle) + side * max(0, p.y - soleHeight(foot.rotation.x));
  let pitch = foot.rotation.x * .72 * side, swingZ = 0, swingY = 0;
  // At running speed take two risers, with a short airborne interval.
  // Foot placement depends on distance, so reversing direction retraces
  // the same arc. Raise the shoe before the toe crosses the nosing.
  for (let n = 1; n <= 2; n++) {
    const mix = n === 1 ? 1 - run : run;
    if (!mix || !step) continue;
    const start = s > 0 ? n : 0, half = .51;
    const j = start + 2 * n * Math.floor((q - start + half) / (2 * n));
    const u = clamp((q - j - half) / (2 * n - 2 * half));
    const v = up ? u : 1 - u;
    const travel = smooth((v - .185) / .815);
    const climb = smooth(v / (n === 1 ? .59 : .79));
    const along = (j + 2 * n * (up ? travel : 1 - travel) - q) * depth;
    const arc = sin(PI * v) ** 2;
    swingZ -= mix * (along + d * s * .09) / c;
    swingY += mix * (y(j + 2 * n * (up ? climb : 1 - climb)) + arc * (.061 + n * .014));
    pitch += step * mix * arc * (.24 - .37 * v) * (up ? c : -c);
  }
  // On a stop or pivot the trailing shoe must rise before moving onto
  // a higher tread. Reverse that same motion when stepping back down.
  const rise = smooth((swingY - sole + .09) / .18);
  const shift = lerp(1 - smooth((.76 - step) / .76), smooth((step - .24) / .76), rise);
  x = lerp(x, s * .09, shift);
  z = lerp(z, swingZ, shift);
  sole = lerp(sole, swingY, lerp(1 - smooth((1 - step) / .43), smooth(step / .43), rise));
  pitch = lerp(foot.rotation.x, pitch, weight);
  x = lerp(p.x, x, weight);
  z = lerp(p.z, z + .052, weight);
  const height = soleHeight(pitch);
  // A diagonal foot can span a riser on a pivot. Use the higher edge of
  // its footprint as the lower bound even when blending onto the landing.
  const sign = up ? 1 : -1;
  const edge = sign * (q * depth - d * x - c * (z - .052)) + span + .009;
  const above = Math.floor(edge / depth + .5);
  const approach = smooth(1 + (edge - (above + .5) * depth) / .004);
  const ankle = max(lerp(p.y, height + sole, weight), height + y(sign * (above + approach)));
  foot.rotation.set(pitch, -.065 * s * (1 - weight), 0, 'YXZ');
  p.set(x, ankle, z);
}
function pedal(foot, s, phase) {
  const pitch = -.075 + .17 * s * sin(phase - .36);
  // The ball of the foot, rather than the ankle, bears the pedal load.
  foot.rotation.set(pitch, 0, 0);
  foot.position.set(s * .155, .31 - s * .16 * cos(phase) + .076 * cos(pitch) - .055 * sin(pitch),
    s * .16 * sin(phase) + .076 * sin(pitch) + .055 * cos(pitch));
}
function handlebar(a, steer, speed) {
  const { s, arm, forearm, hand } = a;
  const angle = -.38 * steer / (1 + abs(speed) * .06);
  const x = .285 * s, z = -.46 + .419;
  const target = a.target.set(x * cos(angle) + z * sin(angle), 1.13, z * cos(angle) - x * sin(angle) - .419);
  bend(forearm.position, arm.position, target, upperLength, lowerLength + GRIP, .62 * s, -.86, 1);
  hand.position.lerpVectors(forearm.position, target, lowerLength / (lowerLength + GRIP));
  align(arm, forearm.position, upperLength);
  align(forearm, hand.position, lowerLength);
  align(hand, target, GRIP);
}
// Pin both hands to the same page, even when the shoulders move with a
// breath. Seated students rest their forearms on the desk. Standing readers
// support the two lower corners of the book with curled fingers.
function studyArm(a, study, t) {
  const { s, arm, forearm, hand, target } = a;
  if (study.seat) {
    const line = sin(t * .73) * .014 + sin(t * 12) * .003;
    target.set(s > 0 ? .073 + line : -.102, study.top, -study.reach + s * .024);
    if (s > 0 && study.pen) {
      study.pen.position.set(target.x - .015, target.y - .029, target.z - .008 + .003 * sin(9 * t));
      study.pen.rotation.set(.261 + .052 * sin(9 * t), 0, -.516);
    }
  } else {
    const book = study.book.position;
    target.set(s * .166, book.y - .046, book.z + .042);
  }
  if (study.seat) {
    bend(forearm.position, arm.position, target, upperLength * .91, lowerLength * .9 + GRIP,
      s, .29, .12);
  } else {
    bend(forearm.position, arm.position, target, upperLength, lowerLength + GRIP,
      s * .64, -.87, 1);
  }
  hand.position.lerpVectors(forearm.position, target, lowerLength / (lowerLength + GRIP));
  align(arm, forearm.position, upperLength);
  align(forearm, hand.position, lowerLength);
  align(hand, target, GRIP);
  hand.rotateY(study.seat ? s * (study.pen && s > 0 ? .91 : 1.38) : s * .21);
}
function swingArm(a, time, cycle, move, run, wave, air, gesture) {
  const { s, arm, forearm, hand } = a;
  const swing = -s * cycle, salute = s > 0 ? wave : 0;
  const talking = max(0, gesture * s) * (1 - wave);
  const idle = (1 - move) * (1 - air);
  const shoulderAngle = -.11 - .18 * run + swing * (.53 + .32 * run) + .32 * talking
    + idle * (-.042+.063 * s + .035 * sin(time * 1.36 + s));
  const abduction = .103 + .035 * run + .015 * sin(time * 2+s) + .8 * air;
  arm.rotation.set(lerp(shoulderAngle - s * .33 * air, .28, salute), 0,
    s * lerp(abduction, 1.57, salute), 'ZXY');
  forearm.position.copy(down).multiplyScalar(upperLength).applyQuaternion(arm.quaternion).add(arm.position);
  const reach = shoulderAngle + .22 + .98 * run + .17 * swing
    + idle*(.127-.045*s+.028*sin(time*1.21+s));
  const explain = 1.9 + .27 * sin(time * 5.66);
  forearm.rotation.set(lerp(lerp(reach + .35 * air, explain, talking), .52, salute), -.28 * s * talking,
    s * lerp(.07 - .22 * run, 2.92 + .285 * sin(8 * time), salute), 'ZXY');
  hand.position.copy(down).multiplyScalar(lowerLength).applyQuaternion(forearm.quaternion).add(forearm.position);
  hand.quaternion.copy(forearm.quaternion);
  hand.rotateZ(.27 * sin(8 * time + .68) * salute);
  hand.rotateY(-1.4 * salute + s*(.17*idle-.26*run+.81*talking)*(1-salute));
  arm.scale.y = forearm.scale.y = hand.scale.y = 1;
}
function grip(a, ride, run, wave, shot) {
  const { s, hand, digits, tips } = a;
  let flex = ride ? 1.04 : (.35 + .57 * run) * (s < 0 ? 1 : 1 - wave);
  if (shot) flex = lerp(flex, .24 - .19 * shot.drive, shot.set);
  // The finger bases move with the palm. Two phalanx rotations allow a
  // relaxed hand, a curved grasp and an open wave with the same geometry.
  attach(digits, hand);
  digits.quaternion.copy(hand.quaternion);
  digits.rotateZ(-s * .84 * flex);
  attach(tips, digits);
  tips.quaternion.copy(digits.quaternion);
  tips.rotateZ(-s * 1.11 * flex);
}

// The feet, torso, palms and live basketball share one shot timeline. World
// position stays on the floor. At .72 the caller takes over the ball flight.
const RELEASE = .72;
function shootingMotion(shoot) {
  const t = clamp(shoot), gather = smooth((t - .14) / .405);
  const drive = clamp((t - .505) / (RELEASE - .505)) ** 2;
  const raise = smooth((t - .18) / .265);
  const set = smooth(t / .139) * (1 - smooth((t - .797) / .203));
  const flight = clamp((t - .55) / .33);
  const jump = .18 * 4 * flight * (1 - flight);
  const bend = t <= .38 ? .124 * smooth((t - .08) / .3) :
    t <= .55 ? .124 * (1 - ((t - .38) / .17) ** 3) :
    t <= .88 ? 0 : t <= .947 ? .073 * (1 - ((.947 - t) / .067) ** 2) :
    .073 * (1 - smooth((t - .947) / .053));
  return {
    t, jump, bend, raise, set, drive,
    x: .048 + .062 * gather + .019 * drive,
    y: 1.074 + .512 * gather + .325 * drive + jump - bend,
    z: -.423 + .108 * gather - .066 * drive,
  };
}
export function getBallPosition(shoot = 0) {
  const { x, y, z } = shootingMotion(min(RELEASE, shoot));
  // The palms meet the upward bounce at .139. The hands aim ahead of the
  // ball during this brief approach, then track its exact centre to release.
  const incoming = (1 - clamp(shoot / .139)) ** 2;
  return { x: x + .057 * incoming, y: y - .562 * incoming, z: z - .091 * incoming };
}

function shotFoot(foot, s, shot) {
  const { t, set, jump } = shot;
  const push = smooth((t - .46) / .13) * (1 - smooth((t - .77) / .127));
  const tilt = -.308 * push;
  foot.position.x = lerp(foot.position.x, s * .135, set);
  foot.position.y = lerp(foot.position.y, soleHeight(tilt) + jump, set);
  foot.position.z = lerp(foot.position.z, -.085 * s - .023 * push, set);
  foot.rotation.set(lerp(foot.rotation.x, tilt, set), lerp(foot.rotation.y, -.09 * s, set), 0, 'YXZ');
}

const aimFrame = new T.Matrix4(), aimX = V(), aimY = V(), aimZ = V();
const shotHand = new T.Quaternion(), shotAngle = new T.Euler(), aimRotation = new T.Quaternion();
const aimElbow = V(), aimWrist = V(), fingerDirection = V(), palm = V();
function aimBone(bone, start, end, blend) {
  // Stay continuous as the shooting forearm passes through vertical.
  aimY.subVectors(start, end).normalize();
  aimZ.crossVectors(unitX, aimY).normalize();
  aimX.crossVectors(aimY, aimZ);
  aimRotation.setFromRotationMatrix(aimFrame.makeBasis(aimX, aimY, aimZ));
  bone.quaternion.slerp(aimRotation, blend);
}
function shootArm(a, shot) {
  const { s, arm, forearm, hand } = a;
  const { t, x, y, z, raise, set, drive } = shot;
  const guiding = s < 0;
  const detach = guiding ? smooth((t - .603) / (RELEASE - .603)) : 0;
  const pitch = guiding ? 2.005 + .89 * raise : 2.005 + 1.821 * raise - .296 * drive;
  const roll = guiding ? -.175 * raise : 1.39 * raise;
  shotHand.setFromEuler(shotAngle.set(pitch, roll, 0, 'XYZ'));
  fingerDirection.copy(down).applyQuaternion(shotHand);
  palm.set(-s, 0, 0).applyQuaternion(shotHand);
  // .12 m ball plus the thickness of the palm. The guide hand separates
  // just ahead of the wrist snap. The shooting hand remains in contact.
  aimWrist.set(x - .112 * detach, y - .117 * detach, z + .044 * detach)
    .addScaledVector(palm, -.14).addScaledVector(fingerDirection, -.066);
  bend(aimElbow, arm.position, aimWrist, upperLength, lowerLength,
    s * (.58 - .3 * raise), -.91, .14 - .56 * raise);
  aimBone(arm, arm.position, aimElbow, set);
  aimBone(forearm, aimElbow, aimWrist, set);
  forearm.position.copy(down).multiplyScalar(upperLength).applyQuaternion(arm.quaternion).add(arm.position);
  hand.position.copy(down).multiplyScalar(lowerLength).applyQuaternion(forearm.quaternion).add(forearm.position);
  if (!guiding && t > RELEASE) {
    const snap = smooth((t - RELEASE) / .094);
    shotHand.setFromEuler(shotAngle.set(pitch - 2.63 * snap, roll - .34 * snap, 0, 'XYZ'));
  }
  hand.quaternion.slerp(shotHand, set);
}

// A shakehand grip. The blade's centre is the paddle origin, its short
// axis is Y and the wooden handle runs back towards the hand along +Z.
const bladeFromWrist = V(-.032, -.074, -.145);
export function attachPaddle(person, paddle) {
  paddle.position.copy(bladeFromWrist);
  person.root.getObjectByName('hand1').add(paddle);
}
function tableStep(foot, s, r, phase) {
  const moving = abs(r.step), lift = max(0, s * sin(phase)) * moving;
  const pitch = -.14 * lift;
  foot.position.set(s * (.232 + .055 * cos(phase) * moving),
    soleHeight(pitch) + .054 * lift, .066 * s + .021 * cos(phase) * moving);
  foot.rotation.set(pitch, -.305 * s, 0, 'YXZ');
}
function tableArm(a, r) {
  const { s, arm, forearm, hand } = a;
  if (s > 0) {
    hand.rotation.set(.47 + .16 * r.strike, -1.256 * r.side + .105 * r.strike, 0, 'YXZ');
    aimWrist.copy(bladeFromWrist).applyQuaternion(hand.quaternion).negate();
    aimWrist.x += r.x;
    aimWrist.y += r.y;
    aimWrist.z += r.z;
  } else {
    // The free arm balances the stroke, then opens its palm for the toss.
    const u = r.toss;
    hand.rotation.set(1.66 * (1-u), .26 + 1.09 * u, -.16 + 1.731 * u, 'YXZ');
    aimWrist.set(lerp(-.286 - .095 * r.strike, -.229, u),
      lerp(1.087 + .033 * r.strike, 1.099, u), lerp(-.471 + .145 * r.strike, -.499, u));
  }
  // Constrain only recovery and wind-up poses. The playing surface used
  // by the game is inside the anatomical reach of the striking hand.
  aimWrist.sub(arm.position).clampLength(.08, upperLength + lowerLength - .001).add(arm.position);
  bend(aimElbow, arm.position, aimWrist, upperLength, lowerLength, s * .73, -.84, .35);
  forearm.position.copy(aimElbow);
  hand.position.copy(aimWrist);
  align(arm, forearm.position, upperLength);
  align(forearm, hand.position, lowerLength);
  hand.scale.y = 1;
}

/**
 * phase is a full stride or crank rotation in radians. Supply stride in
 * metres per revolution when walking at a custom cadence. The parent owns
 * movement including free jump physics. air is just a tuck blend.
 * The shot animation includes the vertical leap. Keep root on the floor
 * and use getBallPosition(shoot) through the release at shoot = .72.
 * outfit 0 = half-zip, 1 = summer, 2 = winter. setOutfit keeps the rig intact.
 * stair is the current stepHeight result plus yaw and the root's world baseY.
 */
export function createPerson({ hero = false, variant = 0, outfit = 0, distance = 0 } = {}) {
  let close = hero || distance < 7;
  let playing=false;
  variant = Math.abs(Math.trunc(variant)) % looks.length;
  const root = new T.Group();
  root.name = hero ? 'rider' : 'classmate-' + variant;
  const mesh = new T.SkinnedMesh(wardrobe(hero, variant, outfit, close), material);
  function setOutfit(index) {
    outfit = index === 1 || index === 2 ? index : 0;
    mesh.geometry = wardrobe(hero, variant, outfit, close, playing);
    root.userData.outfit = outfit;
  }
  root.userData.outfit = outfit;
  mesh.name = 'tracksuit';
  mesh.castShadow = mesh.receiveShadow = true;
  root.add(mesh);
  const bones = {};
  for (const name of names) {
    const joint = bones[name] = new T.Bone();
    joint.name = name;
    joint.position.copy(bind[name]);
    mesh.add(joint);
  }
  mesh.bind(new T.Skeleton(Object.values(bones)));
  mesh.boundingSphere = new T.Sphere(V(0, .97, .015), 1.27);
  mesh.boundingBox = new T.Box3(V(-.88, -.08, -.89), V(.88, 2.16, .86));
  const { hips, chest, pack, head: skull, pony, eyes, charm } = bones;
  const limbs = sides.map(s => ({
    s, thigh: bones['thigh' + s], shin: bones['shin' + s],
    knee: bones['knee' + s], shoe: bones['shoe' + s], target: V(),
    arm: bones['arm' + s], elbow: bones['elbow' + s],
    forearm: bones['forearm' + s], hand: bones['hand' + s],
    digits: bones['digits' + s], tips: bones['tips' + s],
  }));
  const idleOffset = variant * 2.417;
  const stature = hero ? 1 : [1.014,.945,1.029,.93,1.044,.962,.988,.953][variant];
  let lastStair = null;
  function pose({ time = 0, speed = 0, phase = 0, ride = false, air = 0, turn = 0,
    steer = turn, wave = 0, stride, shoot = 0, racket = null, sports=false, distance, study = null,
    gesture = 0, stair = null, dt = 0 } = {}) {
    // Hysteresis keeps a person from switching repeatedly at the boundary.
    if (!hero && (close ? distance > 9 : distance < 7)) {
      close = !close;
      mesh.geometry = wardrobe(false, variant, outfit, close);
    }
    if (hero && playing !== Boolean(sports || racket)) {
      playing = !playing;
      mesh.geometry = wardrobe(true, variant, outfit, true, playing);
    }
    mesh.scale.x = ride||racket||shoot>0 ? 1 : stature;
    const t = time + idleOffset;
    const shot = !ride && shoot > 0 && shoot < 1 ? shootingMotion(shoot) : null;
    if (shot) {
      speed *= 1 - shot.set;
      air *= 1 - shot.set;
      wave *= 1 - shot.set;
      turn *= 1 - shot.set;
    }
    speed = abs(speed);
    const moving = smooth(speed / 1.13), run = ride ? 0 : smooth((speed - 1.65) / 2.55);
    stride ??= 1.5 + 1.46 * run;
    air = ride ? 0 : clamp(air);
    let steps = null;
    if (hero && !ride && !air && !shot && !racket && !study) {
      // Retain the final support foot until it steps off into the corridor.
      if (!stair && lastStair) {
        const { stair: flight, up, from } = lastStair;
        const { x, y: baseY, z } = root.position;
        const along = (flight.z - z) * flight.dir;
        const side = (x - flight.x) * flight.dir;
        if (along < 0 && along > -1.15 && (side < 0) === up && abs(side) < flight.w / 2
          && abs(baseY - flight.base - storyHeight * (from + (up ? 0 : 1))) < .2)
          stair = { stair: flight, up, from, along, x, yaw: -root.rotation.y, baseY };
      }
      if (stair) steps = stairFrame(stair, speed, lastStair, dt);
    }
    lastStair = steps;
    const gait = steps ? steps.step * steps.weight : 0;
    const bob = lerp(cos(2 * phase), steps ? .45 * (2 * steps.shift ** 2 - 1) : 0, gait) * moving;
    const cycle = lerp(sin(phase), steps?.swing || 0, gait) * moving;
    const breathe = sin(t * 2.31) * (1 - moving);
    const rest = ride ? 0 : (1 - moving) * (1 - air);
    const shift = rest * (.61 * sin(.92 * t - 1.4) + .39 * sin(1.77 * t - .2));
    const upperTwist = ride ? -.205 * steer + .025 * cycle : -.19 * cycle - .074 * cycle * run + .088 * shift;
    const lean = ride ? -.513 - .028 * bob : -.018 - .053 * moving - .175 * run - .055 * air;
    const bank = turn * moving * (ride ? -.08 : -.13);
    if (ride) {
      hips.position.set(.013 * cycle, 1.054 + .004 * bob, .187);
      hips.rotation.set(-.095, -.038 * cycle, .035 * cos(phase) * moving);
    } else {
      const walkHeight = .932 - .031 * (moving - bob);
      hips.position.set(-.021 * cos(phase) * moving * (1 - .62 * run) + .007 * breathe + .028 * shift,
        lerp(lerp(walkHeight, .888 - .044 * bob, run), .875, air), 0);
      hips.rotation.set(-.055 * run, .213 * cycle, -.033 * cos(phase) * moving, 'YXZ');
    }
    if (steps) {
      const { weight, y, q, lift, shift } = steps;
      const rest = (q - steps.idle) * steps.depth * (1 - steps.step);
      hips.position.x = lerp(hips.position.x, -.026 * shift, gait) + .68 * rest * steps.d * weight;
      hips.position.z += .68 * rest * steps.c * weight;
      hips.position.y = lerp(hips.position.y, lerp(y(steps.idle) + .912, y(q) + lift, steps.step), weight);
      hips.rotation.z = lerp(hips.rotation.z, -.041 * shift, gait);
    }
    if (shot) {
      hips.position.x = lerp(hips.position.x, .013, shot.set);
      hips.position.y = lerp(hips.position.y, .92, shot.set) + shot.jump - shot.bend;
      hips.position.z = shot.bend * .37;
      hips.rotation.y = lerp(hips.rotation.y, .063, shot.set);
    }
    if (racket) {
      const { lean, step, strike, side } = racket;
      hips.position.set(.098 * lean + .017 * step, .836 + .02 * strike
        + .013 * abs(step * sin(phase)) + .004 * breathe, -.033);
      hips.rotation.set(-.056, .097 + .18 * strike * side, -.034 * lean, 'YXZ');
    }
    if (study?.seat) {
      hips.position.set(0, study.seat, 0);
      hips.rotation.set(-.08, 0, 0);
    }
    // Solve a shared hip height before positioning the torso so both planted
    // feet can keep their world contact without stretch or sudden knee flips.
    let pelvis = hips.position.y;
    for (const a of limbs) {
      if (study?.seat) {
        a.shoe.position.set(a.s * .118, .076, -study.reach + .048 * a.s);
        a.shoe.rotation.set(0, -.102 * a.s, 0);
      } else if (ride) pedal(a.shoe, a.s, phase);
      else locomotion(a.shoe, a.s, phase, moving, run, stride, air);
      if (steps) stairFoot(a.shoe, a.s, steps);
      if (shot) shotFoot(a.shoe, a.s, shot);
      if (racket) tableStep(a.shoe, a.s, racket, phase);
      attach(a.thigh, hips);
      const from = a.thigh.position, dest = a.shoe.position;
      const h = sqrt(max(0, (thighLength + shinLength - .002) ** 2
        - (from.z - dest.z) ** 2 - (from.x - dest.x) ** 2));
      pelvis = min(pelvis, dest.y + h - from.y + hips.position.y);
    }
    hips.position.y = pelvis;
    chest.position.copy(hips.position);
    chest.position.y += breathe * .004;
    chest.rotation.set(lean + .012 * breathe, upperTwist, bank + .019 * cycle + .045 * shift, 'YXZ');
    if (steps) chest.rotation.x -= gait * (steps.up === (steps.c > 0) ? .102 : .024);
    if (shot) {
      chest.position.y -= breathe * .004 * shot.set;
      chest.rotation.x = lerp(chest.rotation.x, -.064 - shot.bend * .94 + .052 * shot.drive, shot.set);
      chest.rotation.y = lerp(chest.rotation.y, .051, shot.set);
      chest.rotation.z *= 1 - shot.set;
    }
    if (racket) {
      const { lean, strike, side } = racket;
      chest.rotation.set(-.412 + .082 * strike + .013 * breathe,
        .256 - .226 * side + .398 * strike * side, -.171 * lean, 'YXZ');
    }
    if (study) {
      chest.rotation.set((study.seat ? -.254 : -.079) + .017 * breathe,
        .039 * shift, .013 * shift, 'YXZ');
      if (study.book) {
        study.book.position.set(0, 1.174 + .011 * breathe, -.392 - .012 * shift);
        study.book.rotation.x = .79 + .031 * shift;
      }
    }
    attach(skull, chest);
    const glance=rest*sin(.71*t)*(.48-.44*cos(1.16*t));
    skull.rotation.set(.009 * bob + .018 * sin(t * 1.7) - .049 * run - .033 * ride - .018*rest+.026*glance,
      upperTwist*.22-turn*.27+.093*sin(t*.83)*rest+.137*glance,
      bank*.66-.027*shift+.033*glance, 'YXZ');
    if (steps) skull.rotation.x -= gait * (steps.up === (steps.c > 0) ? .041 : .142);
    if (shot) {
      skull.rotation.x = lerp(skull.rotation.x, .13 + .129 * shot.raise, shot.set);
      skull.rotation.y *= 1 - shot.set;
      skull.rotation.z *= 1 - shot.set;
    }
    if (racket) skull.rotation.set(racket.pitch, racket.gaze, -.052 * racket.lean, 'YXZ');
    if (study) {
      const glanceUp = max(wave, smooth((sin(.59 * t) - .83) * 6));
      skull.rotation.set(lerp(study.seat ? -.61 : -.467, -.066, glanceUp) + .025 * breathe,
        sin(2.02 * t) * .066 + turn * glanceUp, .029 * shift, 'YXZ');
    }
    attach(eyes, skull);
    eyes.quaternion.copy(skull.quaternion);
    eyes.scale.y = 1 - .89 * smooth(1 - abs((t % 3.78) - 3.56) / .077);
    attach(pony, skull);
    pony.quaternion.copy(skull.quaternion);
    pony.rotateX(-.245 * moving + .097 * bob - air * .47);
    pony.rotateZ(.19 * cycle);
    attach(pack, chest);
    if (outfit === 2) pack.position.addScaledVector(axis.copy(unitZ).applyQuaternion(chest.quaternion), .027);
    pack.position.y += .006 * bob - air * .01;
    pack.quaternion.copy(chest.quaternion);
    pack.rotateX(-.03 * bob - .05 * run);
    attach(charm, pack);
    charm.quaternion.copy(pack.quaternion);
    charm.rotateX(-.2 * abs(cycle) - air * .45 + .033 * sin(t * 3));
    charm.rotateZ(.21 * sin(phase - .75) * moving + .041 * sin(t * 2.6) + .26 * turn);

    for (const a of limbs) {
      const { s, arm, thigh, shin, knee, shoe, elbow, forearm } = a;
      attach(thigh, hips);
      bend(shin.position, thigh.position, shoe.position, thighLength, shinLength,
        (ride ? .24 : .134) * s, 0, -1);
      align(thigh, shin.position, thighLength);
      align(shin, shoe.position, shinLength);
      bisect(knee, thigh, shin);
      attach(arm, chest);
      if (outfit === 2) arm.position.x += s * .012;
      if (study) studyArm(a, study, t);
      else if (ride) handlebar(a, steer, speed);
      else swingArm(a, t, cycle, moving, run, clamp(wave), air, gesture);
      if (shot) shootArm(a, shot);
      if (racket) tableArm(a, racket);
      grip(a, ride || (racket && s > 0) || study?.book || (study?.pen && s > 0), run, clamp(wave), shot);
      bisect(elbow, arm, forearm);
    }
  }
  pose();
  return { root, pose, setOutfit };
}
