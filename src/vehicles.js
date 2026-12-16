import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Metres, Y up, forward is -Z. Parts that move together share one indexed buffer.
const PI = Math.PI, TAU = PI * 2;
const { sin, cos, sqrt, abs, min, max } = Math;
const sides = [-1, 1];
const ink = '#1e2735', rubber = '#222733', slate = '#465465', steel = '#b1c3cb';
const pearl = '#faf3dc', amber = '#ffac34', rouge = '#ea4e32';
const tint = (color, scale) => new T.Color(color).multiplyScalar(scale);
const mix = T.MathUtils.lerp;
const clamp = T.MathUtils.clamp;

class Parts {
  p = []; n = []; c = []; i = [];

  constructor(lite = false) {
    this.lite = lite;
  }

  append(geometry, color) {
    const start = this.p.length / 3;
    const { position, normal, color: vertexColor } = geometry.attributes;
    const col = new T.Color(color);
    for (let j = 0; j < position.count; j++) {
      this.p.push(position.getX(j), position.getY(j), position.getZ(j));
      this.n.push(normal.getX(j), normal.getY(j), normal.getZ(j));
      if (vertexColor) this.c.push(vertexColor.getX(j), vertexColor.getY(j), vertexColor.getZ(j));
      else this.c.push(col.r, col.g, col.b);
    }
    if (geometry.index) {
      for (const i of geometry.index.array) this.i.push(start + i);
    } else {
      for (let i = 0; i < position.count; i++) this.i.push(start + i);
    }
  }

  box(x, y, z, w, h, d, color, bevel = 0, rx = 0, ry = 0, rz = 0) {
    const rounded = bevel >= (this.lite ? .03 : .009);
    const g = rounded ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new T.BoxGeometry(w, h, d);
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    this.append(g, color);
  }

  oval(x, y, z, w, h, d, color, segments = 12) {
    const g = new T.SphereGeometry(1, segments, Math.ceil(segments / 2));
    this.append(g.scale(w, h, d).translate(x, y, z), color);
  }

  tube(a, b, r, color, n = 8, rEnd = r, open = false) {
    if (this.lite) n = max(4, Math.floor(n * .67));
    const axis = new T.Vector3().subVectors(new T.Vector3(...b), new T.Vector3(...a));
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize());
    const g = new T.CylinderGeometry(rEnd, r, axis.length(), n, 1, open);
    this.append(g.applyQuaternion(q).translate(...a.map((v, i) => (v + b[i]) * .5)), color);
  }

  path(points, radius, color, segments = 6) {
    for (let i = 1; i < points.length; i++) this.tube(points[i - 1], points[i], radius, color, segments);
  }

  // Sample a rectangular strip. The callback returns [x,y,z,color] per vertex.
  strip(nu, nv, sample, flip = false, closed = false) {
    const p = [], c = [], triangles = [], stride = closed ? nu : nu + 1;
    const col = new T.Color();
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i < stride; i++) {
        const [x, y, z, color] = sample(i / nu, j / nv, i, j);
        p.push(x, y, z);
        col.set(color);
        c.push(col.r, col.g, col.b);
        if (j === nv || (i === nu && !closed)) continue;
        const a = j * stride + i, b = j * stride + (i + 1) % stride;
        const d = a + stride, e = b + stride;
        if (flip) triangles.push(a, d, b, b, d, e);
        else triangles.push(a, b, d, b, e, d);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(triangles);
    g.computeVertexNormals();
    this.append(g);
  }

  lathe(profile, segments) {
    this.strip(segments, profile.length - 1, (u, v, i, j) => {
      const [x, r, color] = profile[j];
      return [x, r * cos(u * TAU), r * sin(u * TAU), color];
    }, false, true);
  }

  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
}

const enamel = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x404854, shininess: 48 });
const matte = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x161923, shininess: 20 });
const clear = new T.MeshPhongMaterial({
  vertexColors: true, transparent: true, opacity: .77, specular: 0x69818d, shininess: 84,
});
// The sky streak moves as the camera orbits without needing a scene-wide cube map.
enamel.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 reflected = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    float glint = pow(1. - max(0., dot(geometryViewDir, normal)), 3.0);
    float stripe = smoothstep(.1, .21, reflected.y) - smoothstep(.21, .45, reflected.y);
    outgoingLight += vec3(.32,.40,.52) * (.22 * glint + .08 * stripe);
    #include <opaque_fragment>
  `);
};
clear.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 reflected = inverseTransformDirection(reflect(-geometryViewDir, normal), viewMatrix);
    float sky = smoothstep(-.04, .23, reflected.y);
    float glint = pow(1.0 - max(0., dot(geometryViewDir, normal)), 3.0);
    float band = smoothstep(.34, .38, reflected.y) - smoothstep(.38, .41, reflected.y);
    outgoingLight += vec3(.25,.40,.52) * (.08 + .24 * sky + .32 * glint + .13 * band);
    #include <opaque_fragment>
  `);
};

function group(parent, name, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function add(parent, name, geometry, material = matte, shadow = true) {
  const mesh = new T.Mesh(geometry instanceof Parts ? geometry.geometry() : geometry, material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}

// Vertex alpha gives soft tyre contact even on hardware with shadow maps off.
const shadowMaterial = new T.MeshBasicMaterial({
  transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1,
});
function contacts(parent, ellipses) {
  const p = [], c = [], index = [];
  for (const [x, z, w, d, opacity] of ellipses) {
    const n = 12;
    for (const [r, strength] of [[0, 1], [.52, .87], [.81, .34], [1, 0]]) {
      const base = p.length / 3;
      for (let i = 0; i < n; i++) {
        const t = i / n * TAU;
        p.push(x + w * cos(t) * r, .046, z + d * sin(t) * r);
        c.push(.009, .015, .033, opacity * strength);
        if (r) {
          const a = base + i, b = base + (i + 1) % n;
          index.push(a, a - n, b, b, a - n, b - n);
        }
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
  g.setIndex(index);
  add(parent, 'contact', g, shadowMaterial, false).renderOrder = -2;
}

const bikeR = .342, frontZ = -.587, backZ = .466;
const head = [0, .883, -.419], crankCenter = [0, .31, 0];
const carbon = '#192331', graphite = '#384454', alloy = '#cad5d6', brass = '#d99732';
const lacquer = '#ff6537', stripeWhite = '#fff4ce';
const bikeModels = new Map();
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0);
const vec = a => new T.Vector3(a[0], a[1], a[2]);

// A swept superellipse creates continuous, changing sections for the hydroformed
// tubes, dropouts and saddle. Each ring is [x,y,z,width radius,height radius,paint].
function form(p, rings, count = 12, power = .84, axis = X) {
  const dirs = rings.map((r, j) => {
    const v = vec(rings[min(j + 1, rings.length - 1)]).sub(vec(rings[max(0, j - 1)])).normalize();
    const b = v.clone().cross(axis).normalize();
    return [b.clone().cross(v), b];
  });
  const shape = n => Math.sign(n) * Math.pow(abs(n), power);
  p.strip(count, rings.length - 1, (u, v, i, j) => {
    const r = rings[j], [a, b] = dirs[j];
    const point = vec(r).addScaledVector(a, r[3] * shape(cos(u * TAU)))
      .addScaledVector(b, r[4] * shape(sin(u * TAU)));
    return [...point.toArray(), r[5]];
  }, false, true);
}

function cable(p, points, r, color = ink, segments = 16, radial = 6) {
  const curve = new T.CatmullRomCurve3(points.map(vec));
  p.append(new T.TubeGeometry(curve, segments, r, radial, false), color);
}

function spacer(p, x, y, z, w, r, c, n = 12) {
  p.tube([x - w * .5, y, z], [x + w * .5, y, z], r, c, n);
}

// A small original decal sheet covers both the paint and moving wheel labels.
const labelTiles = {
  frame: [6, 4, 1012, 182], rim: [8, 193, 1008, 98], tail: [8, 307, 620, 228],
  bottle: [644, 307, 370, 228], pouch: [8, 552, 633, 167], stem: [658, 552, 358, 169],
  race: [8, 739, 660, 276], fork: [685, 738, 330, 128], digit: [697, 880, 44, 62],
};
let labelMaterial;
function bikeArt() {
  if (labelMaterial) return labelMaterial;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  function tile(name, bg, draw) {
    const [x, y, w, h] = labelTiles[name];
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
    draw(w, h);
    ctx.restore();
  }
  function letters(x, y, text, size, width, color) {
    ctx.fillStyle = color;
    ctx.font = 'italic 900 ' + size + 'px "Bahnschrift","Arial Black",sans-serif';
    ctx.fillText(text, x, y, width);
  }
  function bars(x, y, w, h, palette) {
    ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -.34, 1, 0, 0);
    palette.forEach((color, i) => {
      ctx.fillStyle = color; ctx.fillRect(i * w * 1.2, 0, w, h);
    });
    ctx.restore();
  }
  tile('frame', null, () => {
    bars(80, 28, 49, 125, [lacquer, stripeWhite, carbon]);
    letters(499, 102, 'J U N', 197, 510, carbon);
    letters(871, 106, '04', 177, 210, carbon);
  });
  tile('rim', null, () => {
    bars(51, 9, 34, 80, [lacquer, amber, stripeWhite]);
    letters(406, 54, 'EXPRESS', 96, 474, stripeWhite);
    letters(830, 54, '700 × 62', 71, 310, '#e6ba62');
  });
  tile('tail', stripeWhite, (w, h) => {
    ctx.fillStyle = carbon; ctx.fillRect(0, 0, 184, h);
    letters(83, 122, 'CJ', 127, 152, stripeWhite);
    letters(393, 123, '1904', 185, 384, carbon);
    ctx.fillStyle = lacquer; ctx.fillRect(0, 0, w, 16);
  });
  tile('bottle', null, () => {
    letters(182, 114, 'CJ', 231, 320, carbon);
    bars(86, 191, 48, 19, [lacquer, amber, carbon]);
  });
  tile('pouch', carbon, () => {
    bars(76, 28, 40, 110, [lacquer, amber, stripeWhite]);
    letters(405, 94, 'JUN', 154, 352, pearl);
  });
  tile('stem', '#c0e8c4', () => {
    letters(286, 48, 'km/h', 35, 108, '#163743');
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#274143';
      ctx.fillRect(260 + i * 19, 124 - i * 11, 11, 14 + i * 11);
    }
  });
  tile('race', carbon, (w, h) => {
    bars(93, 30, 30, 218, [lacquer, amber, stripeWhite]);
    letters(406, 150, '1904', 213, 404, pearl);
    ctx.fillStyle = amber; ctx.fillRect(0, 0, w, 12);
  });
  tile('fork', null, () => letters(161, 74, '04', 127, 205, stripeWhite));
  for (let i = 0; i < 10; i++) {
    letters(719 + 64 * (i % 5), 915 + 64 * Math.floor(i / 5), String(i), 58, 48, '#163743');
  }
  const map = new T.CanvasTexture(canvas);
  map.anisotropy = 8;
  map.colorSpace = T.SRGBColorSpace;
  return labelMaterial = new T.MeshPhongMaterial({ map, alphaTest: .4, specular: 0x14191c,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}

class Lettering {
  p = []; t = []; ix = [];

  patch(name, n, sample) {
    const [x, y, w, h] = labelTiles[name];
    for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) {
      const u = i / n, k = this.p.length / 3;
      this.p.push(...sample(u, j));
      this.t.push((x + 1 + u * (w - 2)) / 1024, 1 - (y + 1 + (1 - j) * (h - 2)) / 1024);
      if (!j && i < n) this.ix.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
    }
  }

  tag(name, center, right, up) {
    this.patch(name, 1, (u, v) =>
      center.map((x, j) => x + (u - .5) * right[j] + (v - .5) * up[j]));
  }

  attach(parent) {
    if (typeof document === 'undefined') return;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.t, 2));
    g.setIndex(this.ix); g.computeVertexNormals();
    add(parent, 'enamel-markings', g, bikeArt(), false);
  }
}

// Chamfered tyre lugs are raised above the running surface, with a centre seam
// and two offset shoulder blocks. The rim, spoke crossings and rotor turn together.
function tread(p) {
  const blocks = 48;
  for (let i = 0; i < blocks; i++) for (const s of sides) {
    const a = i / blocks * TAU + (s > 0 ? .012 : 0);
    for (const shoulder of [false, true]) {
      p.strip(2, 3, (u, v, k, j) => {
        const lateral = s > 0 ? v : 1 - v;
        const x = s * (shoulder ? .021 + .013 * lateral : .001 + .018 * lateral);
        const t = a + (u - .5) * (shoulder ? .078 : .096) + lateral * .046 + (shoulder ? .062 : 0);
        const h = j === 0 || j === 3 ? 0 : 1;
        const r = shoulder ? .333 - .013 * lateral : .337 - .004 * lateral;
        const lift = h * (k === 1 ? .0064 : -.001);
        return [x, (r + lift) * cos(t), (r + lift) * sin(t), h && k === 1 ? '#424753' : '#242a35'];
      });
    }
  }
}

function sprocket(p, x, outer, inner, teeth, c) {
  p.strip(teeth * 4, 3, (u, v, i, j) => {
    const hole = j === 0 || j === 3;
    const r = hole ? inner : outer - (i % 4 < 2 ? .004 : 0);
    return [x + (j < 2 ? -.002 : .002), cos(u * TAU) * r, sin(u * TAU) * r,
      hole ? tint(c, .57) : c];
  }, false, true);
}

function brakeRotor(p) {
  const x = -.051;
  p.lathe([[x - .001, .073, alloy], [x - .001, .089, steel],
    [x + .001, .089, graphite], [x + .001, .073, alloy]], 36);
  for (let i = 0; i < 6; i++) {
    const t = i * TAU / 6;
    p.tube([x, .023 * cos(t), .023 * sin(t)], [x, .075 * cos(t + .42), .075 * sin(t + .42)],
      .006, graphite, 5, .004);
    spacer(p, x - .004, .023 * cos(t), .023 * sin(t), .004, .0036, alloy, 6);
    for (let j = 0; j < 3; j++) {
      const a = t + .23 * j;
      spacer(p, x - .0012, .081 * cos(a), .081 * sin(a), .0008, .0037, graphite, 5);
    }
  }
}

function buildRoller(parent, name, rear) {
  const p = new Parts(), art = new Lettering();
  const tire = '#242932', shoulder = '#353943', gum = '#ac7b4c';
  p.lathe([
    [-.015, .252, graphite], [-.022, .259, carbon], [-.022, .274, ink],
    [-.021, .277, alloy], [-.022, .279, carbon], [-.029, .285, gum],
    [-.033, .291, '#ddaf6c'], [-.034, .294, '#ebc78a'], [-.0345, .297, tire],
    [-.035, .31, shoulder], [-.033, .319, tire], [-.027, .327, shoulder],
    [-.019, .333, tire], [-.009, .336, tire], [0, .337, tire],
    [.009, .336, tire], [.019, .333, tire], [.027, .327, shoulder], [.033, .319, tire],
    [.035, .31, shoulder], [.0345, .297, tire], [.034, .294, '#ebc78a'],
    [.033, .291, '#ddaf6c'], [.029, .285, gum], [.022, .279, carbon],
    [.021, .277, alloy], [.022, .274, ink], [.022, .259, carbon],
    [.015, .252, graphite], [-.015, .252, graphite],
  ], 64);
  tread(p);
  p.lathe([
    [-.082, .006, alloy], [-.079, .013, ink], [-.07, .016, alloy],
    [-.058, .016, graphite], [-.055, .03, carbon], [-.049, .03, graphite],
    [-.043, .034, carbon], [-.037, .034, brass], [-.033, .022, brass],
    [-.018, .017, carbon], [.018, .017, graphite], [.025, .029, brass],
    [.03, .029, carbon], [.035, .017, slate], [.077, .016, graphite],
    [.082, .012, carbon], [.087, .009, alloy],
  ], 20);
  brakeRotor(p);
  if (rear) {
    const cassette = new Parts();
    for (let j = 0; j < 7; j++) {
      const r = .083 - .0084 * j;
      sprocket(cassette, .041 + .0058 * j, r, .019, 32 - j * 3, j % 2 ? '#738491' : steel);
    }
    add(parent, 'cassette', cassette).position.set(0, bikeR, backZ);
  }
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * TAU, b = a + (i % 2 ? .88 : -.88);
    const x = i % 4 < 2 ? -.04 : .026;
    p.tube([x, .026 * cos(b), .026 * sin(b)], [0, cos(a) * .257, sin(a) * .257],
      .00155, i % 2 ? '#8697a5' : '#697984', 4, .00155, true);
    p.tube([0, cos(a) * .244, sin(a) * .244], [0, cos(a) * .256, sin(a) * .256],
      .003, i % 7 ? steel : brass, 5, .003, true);
  }
  const valve = PI / 28;
  p.tube([0, .215 * cos(valve), .215 * sin(valve)], [0, .254 * cos(valve), .254 * sin(valve)], .004, steel);
  p.tube([0, .211 * cos(valve), .211 * sin(valve)], [0, .225 * cos(valve), .225 * sin(valve)], .005, lacquer);
  for (const s of sides) {
    for (const turn of [0, PI]) {
      art.patch('rim', 18, (u, v) => {
        const a = turn - s * (u - .5) * .622;
        const r = .259 + v * .015;
        return [s * .0226, cos(a) * r, sin(a) * r];
      });
    }
    const point = i => [s * .008, -.174 - .057 * i, .016 - .011 * i];
    p.tube(point(0), point(1), .0068, amber, 6, .0068);
  }
  const mesh = add(parent, name, p);
  art.attach(mesh);
  return mesh;
}


function driveTrain(root, frame, color) {
  const crank = new Parts();
  spacer(frame, 0, .31, 0, .129, .036, graphite, 20);
  spacer(crank, 0, 0, 0, .222, .019, alloy, 16);
  sprocket(crank, .079, .099, .077, 44, '#deac55');
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    const reach = (r, angle) => [.081, cos(angle) * r, sin(angle) * r];
    crank.tube(reach(.017, a), reach(.082, a + .2), .016, ink, 7, .009);
    spacer(crank, .092, .069 * cos(a + .2), .069 * sin(a + .2), .006, .005, alloy, 6);
  }
  for (const s of sides) {
    spacer(crank, s * .103, 0, 0, .025, .026, ink);
    form(crank, [
      [s * .104, 0, 0, .012, .021, ink], [s * .108, -s * .026, 0, .011, .018, graphite],
      [s * .11, -s * .121, -.002, .008, .011, graphite],
      [s * .11, -s * .16, 0, .008, .014, ink],
    ], 8);
    spacer(crank, s * .119, 0, 0, .009, .011, alloy, 6);
    spacer(crank, s * .125, 0, 0, .004, .006, graphite, 6);
    spacer(crank, s * .134, -s * .16, 0, .061, .009, steel, 8);
  }
  const axle = add(root, 'crank', crank);
  axle.position.set(...crankCenter);
  const pedal = new Parts();
  pedal.box(0, -.012, 0, .092, .021, .021, graphite);
  for (const s of sides) {
    pedal.box(s * .041, -.011, 0, .013, .016, .085, ink);
    pedal.box(0, -.011, s * .037, .092, .018, .014, carbon);
    pedal.box(0, -.011, s * .044, .06, .011, .003, amber);
    for (const x of [-.037, -.015, .015, .037]) {
      pedal.tube([x, -.003, s * .038], [x, .001, s * .038], .0025, steel, 5);
    }
  }
  const treadle = pedal.geometry();
  for (const s of sides) add(axle, s < 0 ? 'left-pedal' : 'right-pedal', treadle)
    .position.set(s * .155, -s * .16, 0);

  // Two jockey wheels tension the return run. Link pins use the physical pitch
  // of a half-inch chain. The front gear turns with the cranks and feet.
  const a = [.073, .258, .509], b = [.074, .184, .444];
  for (const [, y, z] of [a, b]) {
    spacer(frame, .074, y, z, .009, .025, ink, 14);
    spacer(frame, .09, y, z, .011, .01, alloy, 6);
    spacer(frame, .097, y, z, .005, .006, graphite, 6);
  }
  frame.tube([.084, .258, .509], [.084, .184, .444], .012, graphite);
  frame.tube([.085, bikeR, backZ], [.102, .309, .525], .014, ink);
  frame.tube([.102, .309, .525], [.087, .258, .509], .015, graphite);
  frame.box(.103, .293, .515, .032, .042, .065, color, .012, -.47);
  cable(frame, [[.054, .33, .379], [.111, .372, .509], [.108, .31, .584], [.1, .286, .532]], .0037);
  mountChain(root);
}

let track;
function chainProfile() {
  const path = [];
  function arc(x, y, z, r, begin, end, n) {
    for (let i = 0; i <= n; i++) {
      const t = mix(begin, end, i / n);
      path.push(new T.Vector3(x, y + r * cos(t), z + r * sin(t)));
    }
  }
  arc(.079, .31, 0, .0995, -PI, 0, 15);
  arc(.065, .342, backZ, .055, 0, 1.67, 8);
  arc(.073, .258, .509, .026, 1.55, 2.74, 4);
  arc(.074, .184, .444, .026, 1.84, 3.25, 5);
  const chain = new T.CurvePath();
  path.forEach((p, j) => chain.add(new T.LineCurve3(p, path[(j + 1) % path.length])));
  const count = 2 * Math.round(chain.getLength() / .0254), pitch = chain.getLength() / count;
  const samples = Array.from({ length: count * 8 + 1 }, (_, i) => chain.getPoint(i / (count * 8)));
  return { count, pitch, samples };
}

function mountChain(root) {
  track ??= chainProfile();
  const link = new Parts();
  for (const s of sides) link.box(s * .004, 0, 0, .0025, .0087, track.pitch * 1.04, '#f4f4f2');
  spacer(link, 0, 0, -track.pitch * .5, .013, .0036, '#979ca4', 6);
  const links = new T.InstancedMesh(link.geometry(), matte, track.count);
  links.name = 'chain';
  links.castShadow = links.receiveShadow = true;
  links.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for (let i = 0; i < links.count; i++) links.setColorAt(i, new T.Color(i % 2 ? '#c7ad74' : '#8795a2'));
  root.add(links);
}

// One draw for the entire articulated chain. The phase offset wraps every
// two links, so repeated pedal rotations never accumulate floating point error.
function chainMotion(mesh) {
  const { count, pitch, samples } = track;
  const a = new T.Vector3(), b = new T.Vector3(), axis = new T.Vector3();
  const up = new T.Vector3(), right = new T.Vector3(), m = new T.Matrix4();
  let position;
  return phase => {
    if (phase === position) return;
    position = phase;
    const move = T.MathUtils.euclideanModulo(-phase * 44 / TAU, 2) * 8;
    const offset = Math.floor(move), blend = move - offset;
    for (let i = 0; i <= count; i++) {
      const k = (i * 8 + offset) % (count * 8);
      b.lerpVectors(samples[k], samples[k + 1], blend);
      if (i > 0) {
        axis.subVectors(b, a).multiplyScalar(1 / pitch);
        up.set(0, axis.z, -axis.y).normalize();
        right.crossVectors(up, axis).normalize();
        m.makeBasis(right, up, axis).setPosition(a.lerp(b, .5));
        mesh.setMatrixAt(i - 1, m);
      }
      a.copy(b);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

function bikeComputer(controls) {
  const decals = controls.getObjectByName('enamel-markings');
  if (!decals) return () => {};
  decals.geometry = decals.geometry.clone();
  const uv = decals.geometry.attributes.uv;
  const base = uv.array.slice(-16);
  let last = -1;
  return speed => {
    const value = min(99, Math.round(abs(speed) * 3.6));
    if (value === last) return;
    last = value;
    for (let i = 0; i < 8; i++) {
      const digit = i < 4 ? Math.floor(value / 10) : value % 10;
      uv.setXY(uv.count - 8 + i, base[2 * i] + (digit % 5) / 16, base[2 * i + 1] - Math.floor(digit / 5) / 16);
    }
    uv.needsUpdate = true;
  };
}

function hydroform(p, art, color) {
  const hi = new T.Color(color).lerp(new T.Color(stripeWhite), .23);
  form(p, [
    [0, .308, .004, .042, .034, color], [0, .334, -.023, .041, .042, color],
    [0, .369, -.055, .039, .047, carbon], [0, .39, -.078, .039, .047, carbon],
    [0, .395, -.083, .039, .047, lacquer], [0, .409, -.097, .039, .046, lacquer],
    [0, .413, -.101, .039, .046, stripeWhite], [0, .425, -.113, .039, .046, stripeWhite],
    [0, .431, -.119, .039, .046, color], [0, .699, -.391, .039, .047, color],
    [0, .725, -.42, .037, .052, hi], [0, .767, -.466, .033, .055, color],
  ], 16, .64);
  form(p, [
    [0, .748, .139, .021, .015, graphite], [0, .752, .094, .021, .016, color],
    [0, .771, -.035, .022, .018, hi], [0, .781, -.096, .022, .019, color],
    [0, .811, -.271, .025, .024, color], [0, .818, -.285, .025, .025, carbon],
    [0, .822, -.31, .026, .026, carbon], [0, .825, -.315, .026, .026, stripeWhite],
    [0, .833, -.342, .027, .027, stripeWhite], [0, .837, -.35, .028, .028, color],
    [0, .859, -.436, .034, .041, color],
  ], 14, .73);
  form(p, [
    [0, .313, 0, .03, .033, color], [0, .405, .029, .026, .027, color],
    [0, .561, .078, .023, .026, color], [0, .57, .081, .023, .027, stripeWhite],
    [0, .591, .088, .023, .028, stripeWhite], [0, .595, .089, .023, .028, ink],
    [0, .66, .11, .022, .026, ink], [0, .665, .111, .022, .026, color],
    [0, .74, .134, .023, .023, color], [0, .815, .156, .023, .022, hi],
  ]);
  form(p, [
    [0, .723, -.471, .035, .035, graphite], [0, .736, -.467, .04, .041, graphite],
    [0, .742, -.465, .04, .041, hi], [0, .787, -.45, .037, .04, color],
    [0, .864, -.426, .035, .035, color], [0, .88, -.42, .035, .035, hi],
    [0, .883, -.419, .035, .035, graphite],
  ]);
  p.tube([0, .81, .155], [0, .933, .192], .016, graphite, 14);
  p.tube([0, .811, .155], [0, .832, .161], .024, graphite, 12);
  spacer(p, 0, .819, .181, .057, .008, steel, 6);
  for (let i = 0; i < 4; i++) {
    const y = .843 + i * .011, z = .165 + i * .0034;
    p.tube([0, y, z], [0, y + .002, z + .0006], .0164, steel, 12);
  }
  // Reinforced welds overlap each adjoining stay. Extra lateral clearance on
  // the right keeps the chain and seven-speed cassette outside the wheel.
  p.oval(0, .32, -.007, .049, .044, .045, color);
  p.oval(0, .745, .136, .029, .029, .031, color);
  for (const s of sides) {
    const spread = s > 0 ? .083 : .07;
    form(p, [
      [s * .014, .747, .152, .014, .018, color],
      [s * .042, .706, .195, .013, .016, color],
      [s * .052, .644, .251, .014, .014, hi],
      [s * .061, .58, .311, .013, .013, color],
      [s * .062, .569, .32, .013, .013, carbon],
      [s * .063, .551, .334, .013, .013, carbon],
      [s * .064, .546, .337, .013, .013, color],
      [s * spread, .396, .442, .012, .013, color],
      [s * spread, .344, backZ, .012, .021, ink],
    ], 10);
    form(p, [
      [s * .03, .311, .001, .016, .024, color], [s * .049, .297, .095, .013, .017, color],
      [s * .058, .299, .138, .012, .017, graphite],
      [s * .064, .316, .294, .012, .016, carbon],
      [s * .067, .32, .336, .012, .015, color],
      [s * spread, .343, backZ, .011, .019, ink],
    ], 10);
    spacer(p, s * spread, bikeR, backZ, .02, .024, graphite);
    spacer(p, s * (spread + .012), bikeR, backZ, .008, .013, alloy, 6);
    spacer(p, s * (spread + .017), bikeR, backZ, .005, .008, ink, 6);
    art.tag('frame', [s * .0398, .563, -.253], [0, .234 * s, -.237 * s], [0, .043, .042]);
  }
  p.box(-.062, .409, .418, .042, .054, .06, graphite, .011, .51);
  spacer(p, -.086, .416, .421, .009, .009, brass, 6);
  cable(p, [[-.018, .863, -.42], [-.026, .797, -.168], [-.027, .74, .139],
    [-.06, .613, .277], [-.072, .515, .371], [-.062, .42, .418]], .0037, graphite, 24);
}

function hydration(p, art) {
  // Bottle axis is parallel to the seat tube and clips into a bent-wire cage.
  const at = (x, t, offset = 0) => [x, .456 + .955 * t - .296 * offset, -.047 + .296 * t + .955 * offset];
  const rings = [[0, .03, carbon], [.008, .036, graphite], [.015, .037, stripeWhite],
    [.044, .037, pearl], [.049, .037, lacquer], [.06, .037, lacquer], [.065, .037, pearl],
    [.133, .037, pearl], [.145, .032, pearl], [.157, .032, stripeWhite],
    [.171, .036, stripeWhite], [.182, .034, carbon], [.192, .031, graphite],
    [.195, .014, graphite], [.199, .012, lacquer], [.214, .011, lacquer], [.217, 0, carbon]];
  form(p, rings.map(([t, r, c]) => [...at(0, t), r, r, c]), 16, 1);
  p.tube(at(0, -.008, .041), at(0, .151, .041), .007, carbon);
  for (const t of [.024, .124]) p.tube(at(0, t, .038), at(0, t, .084), .009, graphite);
  for (const s of sides) {
    cable(p, [at(.005 * s, .019, .043), at(.034 * s, .017, .028), at(.041 * s, .036, 0),
      at(.031 * s, .052, -.032), at(.032 * s, .135, -.023), at(.028 * s, .149, .023),
      at(.01 * s, .14, .042)], .004, graphite);
    art.tag('bottle', at(.038 * s, .099), [0, .0125 * s, -.04 * s], [0, .029, .009]);
  }
  p.tube(at(0, -.004, .041), at(0, -.004, -.023), .006, graphite);
}


function saddle(p, art, color) {
  for (const s of sides) {
    cable(p, [[s * .018, .94, .077], [s * .025, .916, .135], [s * .026, .91, .215],
      [s * .045, .938, .274]], .0052, steel, 11);
  }
  spacer(p, 0, .918, .192, .067, .016, graphite, 10);
  spacer(p, 0, .918, .192, .074, .009, alloy, 6);
  const shape = [
    [.024, .955, 0, 0], [.035, .953, .02, .012], [.06, .952, .024, .016],
    [.1, .949, .028, .018], [.142, .947, .037, .019], [.182, .946, .056, .023],
    [.222, .947, .082, .026], [.26, .949, .09, .027], [.289, .955, .079, .023],
    [.312, .958, .061, .016], [.32, .958, .032, .007], [.323, .959, 0, 0],
  ];
  form(p, shape.map(([z, y, w, h], j) => [0, y, z, w, h, j > 8 ? graphite : carbon]), 16);
  for (const s of sides) {
    const lip = shape.slice(1, -1).map(([z, y, w, h]) => [s * w * .947, y - h * .42, z]);
    cable(p, lip, .0038, color, 17, 5);
  }
  p.oval(0, .971, .243, .015, .005, .061, '#121b23');
  // Wedge pack with webbing, zip, buckles and a retroreflective stripe.
  form(p, [
    [0, .858, .197, 0, 0, ink],
    [0, .858, .199, .041, .03, ink], [0, .854, .214, .058, .048, graphite],
    [0, .853, .262, .071, .058, '#393e4b'], [0, .863, .322, .082, .056, '#283445'],
    [0, .87, .344, .073, .048, ink], [0, .87, .347, .05, .032, graphite],
  ], 12, .62);
  p.box(0, .87, .339, .143, .089, .023, graphite, .011, -.08);
  p.box(0, .849, .351, .132, .013, .006, stripeWhite);
  art.tag('pouch', [0, .884, .354], [.116, 0, 0], [0, .033, -.002]);
  for (const s of sides) {
    p.box(s * .05, .906, .271, .021, .075, .023, carbon, .009, .26);
    p.box(s * .073, .853, .278, .008, .088, .026, ink);
    p.box(s * .077, .867, .275, .005, .024, .029, brass);
    cable(p, [[s * .06, .875, .219], [s * .074, .874, .276],
      [s * .083, .874, .318], [s * .066, .861, .344]], .0028, alloy, 9, 5);
  }
  p.tube([.082, .878, .297], [.083, .84, .291], .004, lacquer);
}

function mudguard(p, z, start, end, color, rear) {
  const black = '#222b38';
  const profile = [
    [-.046, .338, graphite], [-.046, .355, black], [-.042, .36, alloy],
    [-.037, .363, color], [-.023, .367, color], [-.022, .367, black],
    [-.006, .368, black], [-.005, .368, color], [.005, .368, color],
    [.006, .368, black], [.022, .367, black], [.023, .367, color],
    [.037, .363, color], [.042, .36, alloy], [.046, .355, black],
    [.046, .338, graphite], [.041, .338, black], [.037, .354, black],
    [0, .36, black], [-.037, .354, black], [-.041, .338, black], [-.046, .338, graphite],
  ];
  p.strip(rear ? 28 : 22, profile.length - 1, (u, v, i, j) => {
    const t = mix(start, end, u), [x, r, c] = profile[j];
    return [x * (.87 + .13 * sin(PI * u)), bikeR + r * cos(t), z + r * sin(t),
      u < .03 || u > .95 ? black : c];
  });
  for (const s of sides) {
    for (const t of rear ? [.31, 1.071] : [.858]) {
      const tip = [s * .043, bikeR + .354 * cos(t), z + .354 * sin(t)];
      p.tube([s * .076, bikeR, z], tip, .004, steel, 6);
      spacer(p, tip[0], tip[1], tip[2], .016, .008, graphite, 6);
    }
  }
}

function tailUnit(p, art, lamp) {
  const angle = -.359;
  p.box(0, .469, .811, .145, .103, .034, carbon, .016, angle);
  p.box(0, .497, .822, .129, .036, .022, '#620e1b', .009, angle);
  for (const s of sides) lamp.box(.032 * s, .502, .834, .057, .021, .007, '#ff533d', .003, angle);
  art.tag('tail', [0, .461, .835], [.13, 0, 0], [0, .046, -.017]);
  p.box(0, .429, .837, .099, .013, .018, graphite, .006, angle);
  p.box(0, .806, .327, .094, .04, .033, carbon, .014);
  lamp.box(0, .806, .346, .076, .017, .01, '#ff5134', .005);
}

function frontEnd(p, art, lens, color) {
  const warm = new T.Color(color).lerp(new T.Color(stripeWhite), .22);
  // Tapered fork blades, a through-axle, headset spacers and a forged stem.
  form(p, [
    [-.069, .666, -.497, .018, .026, graphite],
    [-.059, .701, -.478, .022, .028, color], [-.04, .717, -.474, .019, .034, color],
    [0, .722, -.47, .021, .034, warm], [.04, .717, -.474, .019, .034, color],
    [.059, .701, -.478, .022, .028, color], [.069, .666, -.497, .018, .026, graphite],
  ], 12, .82, Y);
  for (const s of sides) {
    form(p, [
      [s * .072, bikeR, frontZ, .012, .018, graphite],
      [s * .073, .373, -.57, .014, .021, carbon],
      [s * .074, .404, -.557, .017, .024, graphite],
      [s * .074, .445, -.546, .018, .028, graphite],
      [s * .074, .45, -.545, .018, .028, color],
      [s * .074, .469, -.541, .018, .029, color],
      [s * .074, .472, -.54, .018, .029, stripeWhite],
      [s * .074, .481, -.539, .018, .029, stripeWhite],
      [s * .074, .484, -.538, .018, .029, carbon],
      [s * .073, .597, -.514, .02, .031, graphite],
      [s * .073, .601, -.513, .02, .031, color],
      [s * .066, .687, -.482, .021, .027, color],
    ], 12);
    spacer(p, s * .073, bikeR, frontZ, .028, .022, ink);
    spacer(p, s * .089, bikeR, frontZ, .008, .011, alloy, 6);
    art.tag('fork', [s * .094, .544, -.526], [0, s * .008, -s * .039], [0, .034, .007]);
  }
  p.tube(head, [0, 1.059, -.364], .018, graphite, 12);
  for (const [h, material] of [[.886, ink], [.898, brass], [.91, carbon], [.922, graphite]]) {
    const z = -.419 + (h - .883) * .313;
    p.tube([0, h, z], [0, h + .012, z + .00376], .026, material, 14);
  }
  form(p, [
    [0, 1.048, -.364, .018, .018, ink], [0, 1.058, -.375, .026, .025, ink],
    [0, 1.07, -.407, .021, .018, graphite], [0, 1.092, -.488, .021, .017, graphite],
    [0, 1.097, -.517, .025, .023, carbon], [0, 1.101, -.527, .026, .019, carbon],
  ]);
  p.tube([0, 1.034, -.374], [0, 1.077, -.361], .028, graphite, 14);
  p.tube([0, 1.076, -.361], [0, 1.082, -.359], .021, carbon, 14);
  p.tube([0, 1.08, -.36], [0, 1.085, -.358], .011, alloy, 6);
  spacer(p, 0, 1.051, -.346, .052, .007, alloy, 6);
  form(p, [
    [-.35, 1.13, -.448, .013, .013, ink], [-.244, 1.129, -.469, .013, .013, ink],
    [-.193, 1.115, -.504, .013, .013, graphite], [-.131, 1.103, -.524, .014, .014, graphite],
    [0, 1.102, -.524, .017, .017, ink], [.131, 1.103, -.524, .014, .014, graphite],
    [.193, 1.115, -.504, .013, .013, graphite], [.244, 1.129, -.469, .013, .013, ink],
    [.35, 1.13, -.448, .013, .013, ink],
  ], 12, 1, Y);
  spacer(p, 0, 1.102, -.524, .058, .026, graphite);
  for (const s of sides) {
    for (const y of [1.087, 1.118]) {
      p.tube([s * .017, y, -.542], [s * .017, y, -.55], .005, alloy, 6);
    }
    const grip = t => [s * (.217 + .137 * t), 1.13, -.474 + .027 * t];
    p.tube(grip(0), grip(1), .019, carbon, 12, .021);
    for (let k = 0; k < 11; k++) {
      const t = .10 + .075 * k;
      p.tube(grip(t), grip(t + .029), .0205 + t * .0015, '#3c4857', 10, .021 + t * .0015, true);
    }
    p.tube(grip(.02), grip(.099), .022, color, 14);
    p.tube(grip(.92), grip(1), .022, brass, 14);
    p.tube(grip(1), grip(1.024), .019, ink, 14);
    p.tube(grip(1.024), grip(1.03), .009, steel, 6);
    p.box(s * .211, 1.118, -.489, .035, .048, .043, ink, .011);
    cable(p, [[s * .21, 1.118, -.491], [s * .23, 1.106, -.514],
      [s * .291, 1.093, -.515], [s * .32, 1.086, -.51]], .0063, alloy, 12);
    p.oval(s * .32, 1.086, -.51, .008, .008, .008, graphite, 8);
  }

  // Hydraulic hoses descend in front of the head tube to the caliper and rear stay.
  cable(p, [[-.213, 1.12, -.504], [-.189, 1.086, -.574], [-.102, .961, -.612],
    [-.058, .79, -.519], [-.082, .636, -.501], [-.077, .496, -.506],
    [-.061, .409, -.534]], .0044, carbon, 28);
  cable(p, [[.215, 1.12, -.505], [.171, 1.063, -.571], [.104, .903, -.583],
    [.081, .829, -.526], [.067, .824, -.423], [.021, .847, -.389]], .0041, graphite, 24);
  p.box(-.067, .411, -.54, .042, .055, .059, graphite, .011, -.62);
  spacer(p, -.09, .42, -.544, .01, .009, brass, 6);

  // Brass bell, visible striker, small cycle computer and LED projector.
  p.tube([-.153, 1.102, -.524], [-.153, 1.156, -.524], .009, ink);
  p.oval(-.153, 1.146, -.524, .034, .009, .034, carbon);
  p.oval(-.153, 1.152, -.524, .033, .022, .033, '#ffc856', 18);
  p.tube([-.153, 1.172, -.524], [-.153, 1.178, -.524], .006, steel);
  p.tube([-.167, 1.126, -.51], [-.187, 1.142, -.485], .005, carbon);
  p.oval(-.187, 1.142, -.485, .009, .009, .009, ink, 8);
  p.box(0, 1.125, -.486, .083, .038, .065, carbon, .014, .62);
  art.tag('stem', [0, 1.142, -.472], [.066, 0, 0], [0, .024, -.034]);
  p.tube([0, .816, -.468], [0, .842, -.515], .018, graphite);
  p.tube([0, .845, -.5], [0, .845, -.57], .034, ink, 18, .045);
  p.tube([0, .845, -.562], [0, .845, -.575], .046, alloy, 18);
  lens.tube([0, .845, -.575], [0, .845, -.581], .039, '#ffefab', 20);
  lens.oval(0, .845, -.582, .033, .033, .009, '#fff9dc', 14);
  for (const s of sides) p.tube([s * .06, 1.102, -.523], [s * .06, 1.036, -.542], .007, ink);
  p.box(0, 1.019, -.547, .195, .087, .019, graphite, .009, -.09);
  art.tag('race', [0, 1.019, -.559], [-.182, 0, 0], [0, .076, -.0068]);
  // Last two quads are the independently addressable LCD digits.
  for (const x of [-.021, -.003]) art.tag('digit', [x, 1.1426, -.471], [.018, 0, 0], [0, .019, -.027]);
}


function buildBike(color) {
  const root = new T.Group();
  root.name = 'jun-express-04';
  const frame = new Parts(), lamp = new Parts(), art = new Lettering();
  hydroform(frame, art, color);
  hydration(frame, art);
  driveTrain(root, frame, color);
  saddle(frame, art, color);
  mudguard(frame, backZ, -.71, 1.455, color, true);
  tailUnit(frame, art, lamp);
  add(root, 'frame', frame, enamel);
  art.attach(root);
  add(root, 'rear-lamp', lamp, new T.MeshBasicMaterial({ vertexColors: true }), false);
  buildRoller(root, 'rear-wheel', true).position.set(0, bikeR, backZ);

  const steering = group(root, 'fork', ...head);
  const bar = new Parts(), lens = new Parts(), numbers = new Lettering();
  frontEnd(bar, numbers, lens, color);
  mudguard(bar, frontZ, -.82, .98, color, false);
  const cockpit = group(steering, 'controls', 0, -head[1], -head[2]);
  add(cockpit, 'handlebar', bar, enamel);
  numbers.attach(cockpit);
  add(cockpit, 'projector', lens, new T.MeshBasicMaterial({ vertexColors: true }), false);
  buildRoller(steering, 'front-wheel', false).position.set(0, bikeR - head[1], frontZ - head[2]);

  const stand = new Parts();
  stand.tube([0, 0, 0], [-.142, -.255, .086], .01, graphite);
  stand.tube([-.139, -.254, .086], [-.165, -.297, .099], .012, ink);
  stand.box(-.165, -.30, .099, .026, .018, .046, carbon);
  spacer(stand, -.008, 0, 0, .02, .013, alloy, 6);
  add(root, 'stand', stand).position.set(-.057, .312, .16);
  contacts(root, [[0, 0, .205, .92, .26], [0, frontZ, .114, .24, .58], [0, backZ, .114, .24, .58]]);
  return root;
}

export function createBike({ color = '#f6b832' } = {}) {
  const key = new T.Color(color).getHex();
  if (!bikeModels.has(key)) bikeModels.set(key, buildBike(color));
  const root = bikeModels.get(key).clone();
  const part = name => root.getObjectByName(name);
  const front = part('front-wheel'), rear = part('rear-wheel'), fork = part('fork');
  const cassette = part('cassette'), advance = chainMotion(part('chain')), meter = bikeComputer(part('controls'));
  const crank = part('crank'), stand = part('stand'), lamp = part('rear-lamp'), led = part('projector');
  lamp.material = lamp.material.clone();
  led.material = led.material.clone();

  function pose({ dt = 0, speed = 0, phase = 0, steer = 0, rider = false, brake = false, night = false } = {}) {
    front.rotation.x = rear.rotation.x = (rear.rotation.x - speed * dt / bikeR) % TAU;
    fork.rotation.y = -steer * .38 / (1 + abs(speed) * .06);
    crank.rotation.x = -phase;
    cassette.rotation.x = -phase * 44 / 23;
    advance(phase);
    meter(speed);
    for (const pedal of crank.children) pedal.rotation.x = phase;
    stand.visible = !rider && abs(speed) < .05;
    lamp.material.color.setScalar(brake ? 2.6 : night ? 1.37 : .88);
    led.material.color.setScalar(night ? 1.75 : .76);
  }
  pose();
  return { root, pose };
}


// The 04 hatch. Body, windows, road wheels and light clusters move independently.
const carR = .318, axleZ = 1.215, hubX = .738, archRadius = .361;
const carModels = new Map(), wheelPatterns = new Map();
const belt = z => .859 + .022 * z - .108 * Math.pow(clamp((-z - 1) / .875, 0, 1), 1.8);
const width = z => .834 - .132 * Math.pow(clamp((abs(z) - 1.535) / .34, 0, 1), 2.5);
const deckY = (x, z) => belt(z) + .031 * (1 - (x / (width(z) - .051)) ** 2);
const racingStripes = [[-.456, -.393, rouge], [-.38, -.345, amber], [-.332, -.242, ink]];

function carWheel(style) {
  if (wheelPatterns.has(style)) return wheelPatterns.get(style);
  const p = new Parts(style !== 0);
  const spokes = style === 0 ? 6 : 8, n = style === 0 ? 32 : 20;
  const alloy = style === 0 ? pearl : steel;
  const profile = [
    [-.09, .005, rubber], [-.09, .238, rubber], [-.101, .262, '#363d48'],
    [-.096, .294, rubber], [-.08, .313, '#313843'], [-.056, carR, rubber],
    [.072, carR, rubber], [.093, .305, ink], [.101, .286, rubber], [.104, .267, '#383d49'],
    [.102, .249, ink], [.096, .238, rubber], [.10, .231, '#8999a1'],
    [.102, .222, alloy], [.094, .214, steel], [.078, .204, slate],
    [.054, .195, ink], [.05, .01, '#303b46'],
  ];
  p.lathe(style ? profile.filter((q, i) => ![1, 3, 4, 7, 9, 11, 13, 16].includes(i)) : profile, n);
  // A recessed brake disc behind the spokes and a machined wheel lip.
  p.tube([.051, 0, 0], [.057, 0, 0], .15, '#58616a', n);
  p.tube([.058, 0, 0], [.102, 0, 0], .069, alloy, 12, .056);
  p.tube([.101, 0, 0], [.105, 0, 0], .037, ink, 12);
  p.tube([.104, 0, 0], [.106, 0, 0], .021, amber, 10);
  for (let i = 0; i < spokes; i++) {
    const a = i * TAU / spokes;
    p.box(.083, cos(a) * .136, sin(a) * .136, .028, .165, style ? .04 : .057, alloy, 0, a, -.1);
    if (!style) {
      p.tube([.102, cos(a) * .049, sin(a) * .049], [.109, cos(a) * .049, sin(a) * .049], .006, slate, 6);
      p.box(.104, cos(a) * .129, sin(a) * .129, .003, .089, .01, '#9ca4ac', 0, a);
    }
  }
  const g = p.geometry();
  wheelPatterns.set(style, g);
  return g;
}

// Keep wheel openings in the shell itself so the wheel can be seen at oblique angles.
function buildShell(body, trim, color, hero) {
  const stations = [-1.875, -1.85, -1.81, -1.73, -1.64, -.8, -.51, 0, .31, .76, 1.64, 1.73, 1.81, 1.85, 1.875];
  const archSteps = hero ? 16 : 10;
  for (const z of [-axleZ, axleZ]) {
    stations.push(z - archRadius - .001, z + archRadius + .001);
    for (let i = 0; i <= archSteps; i++) stations.push(z - cos(PI * i / archSteps) * archRadius);
  }
  stations.sort((a, b) => a - b);
  for (const s of sides) {
    body.strip(7, stations.length - 1, (u, v, i, j) => {
      const z = stations[j], w = width(z), y = belt(z);
      const dz = abs(z) - axleZ;
      const sill = abs(dz) <= archRadius + .00001 ?
        carR + sqrt(max(0, archRadius * archRadius - dz * dz)) : .19;
      const [x, h, value] = [
        [w - .049, sill, .44], [w - .014, mix(sill, y - .096, .12), .71],
        [w - .005, mix(sill, y - .122, .26), .78], [w, y - .122, .94],
        [w + .004, y - .082, .81], [w + .002, y - .044, 1.04],
        [w - .015, y - .013, 1.05], [w - .051, y, .98],
      ][i];
      return [s * x, h, z, tint(color, value)];
    }, s < 0);

    for (const f of sides) {
      const z = f * axleZ;
      trim.strip(archSteps, 4, (u, v, i, j) => {
        const a = PI * (u - .5);
        const [r, x, col] = [
          [.396, .818, slate], [.388, .854, '#414c57'], [.366, .866, ink],
          [.346, .854, '#161c27'], [.346, .575, '#171e28'],
        ][j];
        return [s * x, carR + cos(a) * r, z + sin(a) * r, col];
      }, s < 0);
      for (const e of sides) trim.box(.839 * s, .26, z + e * .371, .04, .143, .044, ink);
      trim.strip(archSteps, 1, (u, v) => {
        const a = PI * (u - .5);
        return [s * .573, mix(carR + cos(a) * .36, .175, v), z + sin(a) * .36, ink];
      }, s < 0);
    }
    trim.box(s * .826, .207, 0, .06, .086, 1.708, ink, .019);
    if (hero) body.box(s * .851, .239, -.01, .017, .019, 1.675, pearl);
  }

  const deck = stations.filter(z => z < 1 || z >= 1.525);
  body.strip(10, deck.length - 1, (u, v, i, j) => {
    const z = deck[j], x = (u * 2 - 1) * (width(z) - .051);
    return [x, deckY(x, z), z, color];
  }, true);
  if (hero) {
    const hood = deck.filter(z => z < -.96);
    for (const s of sides) {
      const seam = hood.map(z => [s * .57, deckY(.57, z), z]);
      trim.path(seam, .004, tint(color, .35), 4);
    }
    for (const [a, b, c] of racingStripes) body.strip(1, hood.length - 1, (u, v, i, j) => {
      const x = mix(a, b, u), z = hood[j];
      const paint = c === ink ? pearl : c;
      return [x, deckY(x, z) + .003, z, paint];
    }, true);
  }
  trim.box(0, .346, 0, 1.145, .315, 3.68, ink);
  for (const f of sides) {
    const z = f * 1.875;
    const h = belt(z);
    body.strip(10, 1, (u, v) => {
      const x = (2 * u - 1) * (width(z) - .051);
      return [x, deckY(x, z) - (1 - v) * .087, z, color];
    }, f < 0);
    body.box(0, (h + .18) * .5, z - f * .039, 1.398, h - .163, .093, color, .042);
    trim.box(0, .218, z - f * .122, 1.578, .112, .349, ink, .04);
    body.box(0, .382, z - f * .108, 1.665, .297, .346, color, .079);
    trim.box(0, .38, z - f * .111, 1.676, .067, .365, ink, .03);
  }
}

function buildCabin(body, trim, glass, color, style) {
  const hero = style === 0;
  const roof = style === 0 ? pearl : style === 1 ? color : '#2b3d4b';
  const a0 = -.928, a1 = -.362, c0 = 1.716, c1 = 1.273;
  const section = (s, u, v) => {
    const z = mix(mix(a0, c0, u), mix(a1, c1, u), v);
    return [s * (.781 - .138 * v + .012 * sin(v * PI)), mix(belt(z), 1.407, v), z];
  };

  // Curved front and rear glazing, with fixed painted pillars on both sides.
  for (const f of sides) {
    const rear = f > 0;
    const panel = (u, v) => {
      const [w, y, z] = section(1, rear ? 1 : 0, v);
      const span = (2 * u - 1), bow = 1 - span * span;
      return [w * span, y + .032 * bow, z + f * (.046 + sin(v * PI) * .023) * bow];
    };
    glass.strip(8, 5, (u, v) => [
      ...panel(u, v), new T.Color('#152232').lerp(new T.Color('#406076'), v * .74),
    ], !rear);
    for (const v of [0, 1]) {
      for (let i = 0; i < 8; i++) {
        trim.tube(panel(i / 8, v), panel((i + 1) / 8, v), v ? .027 : .023, ink, 6);
      }
    }
    // Mirrors, wipers and a single dashboard are visible through the tinted windows.
    if (rear) {
      trim.tube([-.017, .992, 1.737], [.498, 1.024, 1.69], .011, ink);
      trim.tube([.21, 1.022, 1.71], [.635, 1.024, 1.675], .016, ink);
    } else {
      for (const s of sides) {
        const x = s * .305;
        trim.tube([x - .2, .93, -.96], [x + .203, .961, -.918], .012, ink);
      }
      trim.box(0, 1.34, -.325, .234, .079, .048, ink, .017);
    }
  }
  for (const s of sides) {
    const zones = hero ? [[0, .039, color], [.039, .466, null], [.466, .504, ink],
      [.504, .926, null], [.926, 1, color]] :
      [[0, .046, color], [.046, .405, null], [.405, .447, ink], [.447, .81, null],
        [.81, .84, ink], [.84, .93, null], [.93, 1, color]];
    for (const [left, right, paint] of zones) {
      (paint ? body : glass).strip(1, 5, (u, v) => [
        ...section(s, mix(left, right, u), v),
        paint || new T.Color('#182639').lerp(new T.Color('#527189'), v * .66),
      ], s > 0);
    }
    for (const u of [0, 1]) {
      const corners = [0, .5, 1].map(v => section(s, u, v));
      body.path(corners, .032, color, 8);
    }
    for (const u of zones.slice(1).map(z => z[0])) {
      trim.path([0, .5, 1].map(v => section(s, u, v)), .012, ink);
    }
    trim.tube(section(s, 0, 0), section(s, 1, 0), .024, ink);
    trim.tube(section(s, .01, 1), section(s, .995, 1), .022, ink);
    body.tube([s * .632, 1.422, -.363], [s * .632, 1.422, 1.272], .033, roof, 10);
    // Mirror bodies protrude beyond the marked body width as on a real car.
    trim.tube([s * .761, .913, -.741], [s * .856, .978, -.701], .023, ink);
    body.box(s * .89, .998, -.704, .183, .117, .102, hero ? pearl : color, .043, 0, s * .18);
    trim.box(s * .896, 1.003, -.654, .147, .082, .007, '#89aab1', .003, 0, s * .18);
    // Cabin colour blocks are visible through the real glass panels.
    trim.box(s * .347, .989, .315, .502, .286, .162, '#303444', .058, .13);
    trim.box(s * .347, 1.185, .346, .281, .181, .124, '#242937', .04, .1);
    trim.box(s * .358, 1.077, 1.17, .27, .152, .158, '#303644', .038);
  }

  // Cambered roof and dark parcel shelf.
  const roofPoint = (x, v, c, offset = 0) => {
    const bow = 1 - (x / .652) ** 2;
    return [x, 1.426 + .052 * bow + sin(v * PI) * .025 + offset,
      mix(a1, c1, v) + .048 * (v * 2 - 1) * bow, c];
  };
  body.strip(12, 7, (u, v) => roofPoint((2 * u - 1) * .652, v, roof), true);
  for (const f of sides) {
    body.strip(12, 1, (u, v) => roofPoint((2 * u - 1) * .652,
      f < 0 ? 0 : 1, v ? roof : ink, (v - 1) * .042), f < 0);
  }
  if (hero) for (const [a, b, c] of racingStripes) {
    body.strip(1, 7, (u, v) => roofPoint(mix(a, b, u), v, c, .003), true);
  }
  trim.box(0, .915, .383, 1.484, .064, 2.423, ink, .026, -.023);
  trim.box(0, .97, 1.133, 1.26, .111, .232, '#2e3445', .034);
  trim.box(0, .946, -.62, 1.433, .097, .3, '#25313d', .04);

  if (hero) {
    const steering = new T.TorusGeometry(.146, .014, 5, 20);
    trim.append(steering.rotateX(-.53).translate(-.352, 1.024, -.36), ink);
    trim.tube([-.35, .966, -.556], [-.35, 1.024, -.36], .042, ink);
    trim.box(0, 1.453, 1.347, 1.361, .056, .206, ink, .025, .015);
    body.box(0, 1.49, 1.352, 1.371, .046, .225, roof, .018, .015);
    trim.tube([.356, 1.484, 1.04], [.356, 1.705, 1.19], .008, ink, 6, .004);
  }
}


function details(body, trim, rear, beam, color, style) {
  const hero = style === 0;
  const accent = hero ? amber : pearl;
  for (const s of sides) {
    // Seams follow the flared bodyside rather than intersecting the doors.
    const seam = [[s * .826, .255], [s * .834, .46], [s * .841, .765], [s * .811, .839]];
    for (const z of hero ? [-.792, .342] : [-.792, .144, .806]) {
      trim.path(seam.map(([x, y]) => [x, y, z]), .005, tint(color, .28), 5);
    }
    for (const z of hero ? [.207] : [.005, .652]) {
      trim.box(s * .84, .715, z, .033, .048, .186, ink, .012);
      trim.box(s * .859, .723, z, .013, .025, .151, steel, .006);
    }
    trim.box(s * .834, .334, 0, .023, .064, 1.701, ink, .01);
    const waist = [-1.75, -1.68, -1.56, -1.42, -1.24, -1, 0, 1.55, 1.64, 1.73];
    body.strip(1, waist.length - 1, (u, v, i, j) => {
      const z = waist[j];
      return [s * (width(z) + .007), belt(z) - .083 + u * .011, z, tint(color, 1.24)];
    }, s < 0);
    trim.box(s * .842, .606, -.753, .012, .043, .089, amber, .005);
    if (hero) {
      // Cream sweep with a pair of angled accents by the rear arch.
      body.box(s * .836, .404, -.168, .01, .041, 1.345, pearl);
      body.box(s * .836, .448, -.176, .01, .01, 1.338, pearl);
      for (const [z, c] of [[.554, pearl], [.654, amber], [.754, rouge]]) {
        body.box(s * .839, .453, z, .01, .164, .071, c, 0, .39);
      }
      body.box(s * .815, .59, 1.69, .018, .04, .104, rouge, 0, 0, -s * .30);
    }
    if (s < 0 && style !== 2) trim.box(s * .835, .6, .69, .016, .123, .171, tint(color, .79), .007);
  }
  if (style === 2) {
    trim.box(0, 1.509, .357, .596, .064, .221, ink, .031);
    body.box(0, 1.601, .357, .553, .151, .181, '#ffc746', .041);
  }

  // Thin dark belt across the tail, segmented brake lamps, inset reverse lights.
  trim.box(0, .712, 1.858, 1.534, .206, .104, ink, .044);
  trim.box(0, .703, 1.89, .664, .165, .057, '#303e49', .017);
  trim.box(0, .58, 1.889, .547, .043, .069, ink, .012);
  body.box(0, .824, 1.855, 1.392, .038, .095, color, .017);
  for (const s of sides) {
    trim.box(s * .524, .717, 1.916, .413, .157, .023, '#671c31', .011);
    const sections = hero ? 3 : 2;
    const step = .305 / sections;
    for (let i = 0; i < sections; i++) {
      const x = s * (.347 + step * (i + .5));
      rear.box(x, .736, 1.929, step * .815, .087, .014, '#ff6345', .006, 0, 0, -s * .23);
      trim.box(x, .67, 1.931, step * .82, .026, .008, i ? '#cc3335' : '#e1eee4');
    }
    trim.box(s * .689, .717, 1.93, .05, .114, .012, amber, .005);
    trim.box(s * .635, .298, 1.935, .126, .039, .012, '#c33732', .005);
  }
  if (hero) rear.box(0, 1.451, 1.451, .476, .021, .012, '#ff5036');
  trim.box(0, .204, 1.902, .897, .084, .077, ink, .019);
  for (const x of [-.34, -.17, 0, .17, .34]) trim.box(x, .186, 1.919, .026, .069, .055, '#363e4c');
  trim.tube([-.595, .181, 1.791], [-.595, .181, 1.949], .059, steel, 16);
  trim.tube([-.595, .181, 1.949], [-.595, .181, 1.951], .046, '#171c25', 16);

  // Inset headlights and grille. The amber sidemarkers remain visible by day.
  trim.box(0, .607, -1.86, 1.526, .209, .104, ink, .047);
  for (const s of sides) {
    trim.box(s * .514, .61, -1.914, .368, .163, .031, '#75848c', .015);
    beam.box(s * .504, .61, -1.933, .289, .122, .021, '#fdf4d9', .01);
    trim.box(s * .672, .61, -1.934, .054, .13, .021, amber, .01);
    if (hero) {
      for (const x of [.448, .515, .582]) {
        trim.box(s * x, .61, -1.945, .006, .113, .005, '#c5c5b4');
      }
      trim.box(s * .581, .332, -1.925, .239, .14, .024, ink, .01);
      beam.box(s * .587, .325, -1.939, .13, .075, .015, '#ffe283', .007);
    }
  }
  for (const y of [.556, .61, .664]) trim.box(0, y, -1.92, .623, .014, .014, '#48596b');
  trim.box(0, .618, -1.931, .125, .082, .023, ink, .011);
  for (const s of sides) trim.box(s * .024, .616, -1.944, .057, .017, .011, accent, 0, 0, 0, s * .66);
  trim.box(0, .341, -1.924, .861, .137, .039, ink, .019);
  for (const f of sides) trim.box(0, .421, 1.928 * f, .493, .175, .036, '#202935', .015);
}

// The plate and hatch lettering share one small canvas sheet for both ends of the car.
// Mesh-only previews and node-side tests also work without a browser document.
const plateArt = new Map();
function plates(parent, style) {
  if (typeof document === 'undefined') return;
  if (!plateArt.has(style)) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = style === 2 ? 512 : 256;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#154a9e'; ctx.fillRect(0, 0, 512, 164);
    ctx.strokeStyle = '#eef4fb'; ctx.lineWidth = 5;
    ctx.strokeRect(7, 7, 498, 149);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 99px "Microsoft YaHei", sans-serif';
    ctx.fillText(['湘A·CJ904', '湘A·JN412', '湘A·XS720'][style], 256, 88, 470);
    ctx.fillStyle = '#25303e'; ctx.fillRect(0, 167, 512, 89);
    ctx.font = '900 italic 57px Bahnschrift, sans-serif';
    ctx.fillStyle = pearl;
    ctx.fillText(style === 0 ? 'J U N   0 4' : 'J U N', 256, 216, 490);
    if (style === 2) {
      ctx.fillStyle = '#ffc746'; ctx.fillRect(0, 256, 512, 152);
      ctx.fillStyle = ink; ctx.font = '900 133px Bahnschrift, sans-serif';
      ctx.fillText('TAXI', 256, 344, 446);
      ctx.fillStyle = pearl; ctx.fillRect(0, 408, 512, 104);
      ctx.fillStyle = ink; ctx.font = 'bold 48px "Microsoft YaHei", sans-serif';
      ctx.fillText('长沙出租', 256, 461, 216);
      for (const left of [4, 388]) for (let j = 0; j < 6; j++) ctx.fillRect(left + 20 * j, 440 + 20 * (j % 2), 20, 20);
    }
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    plateArt.set(style, new T.MeshBasicMaterial({ map }));
  }
  const p = [], uv = [], indices = [];
  const height = style === 2 ? 512 : 256;
  const panel = (s, w, h, y, z, start, end, door = false) => {
    const i = p.length / 3;
    for (const dy of sides) for (const dx of sides) {
      if (door) p.push(s * .837, y + dy * h * .5, z - s * dx * w * .5);
      else p.push(s * dx * w * .5, y + dy * h * .5, z);
      uv.push(dx < 0 ? 0 : 1, 1 - (dy < 0 ? end : start) / height);
    }
    indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  };
  for (const s of sides) panel(s, .439, .14, .421, s * 1.949, 0, 164);
  panel(1, .467, .082, .71, 1.92, 171, 251);
  if (style === 2) for (const s of sides) {
    panel(s, .461, .109, 1.601, .357 + s * .092, 258, 406);
    panel(s, .855, .18, .504, -.321, 410, 510, true);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  add(parent, 'lettering', g, plateArt.get(style), false);
}

function buildCar(color, style) {
  const root = new T.Group();
  root.name = 'jun-' + ['04', 's', 'taxi'][style];
  const chassis = group(root, 'chassis');
  const body = new Parts(!!style), trim = new Parts(!!style), glass = new Parts(!!style);
  const rear = new Parts(!!style), beam = new Parts(!!style);
  buildShell(body, trim, color, style === 0);
  buildCabin(body, trim, glass, color, style);
  details(body, trim, rear, beam, color, style);
  add(chassis, 'body', body, enamel);
  add(chassis, 'trim', trim);
  add(chassis, 'glass', glass, clear, false);
  add(chassis, 'tail-lights', rear, new T.MeshBasicMaterial({ vertexColors: true }), false);
  add(chassis, 'head-lights', beam, new T.MeshBasicMaterial({ vertexColors: true }), false);
  plates(chassis, style);
  const patches = [[0, 0, 1.26, 2.56, .54]];
  const wheels = group(root, 'wheels');
  for (const f of sides) for (const s of sides) {
    const w = add(wheels, 'wheel', carWheel(style));
    w.position.set(s * hubX, carR, f * axleZ);
    w.scale.x = s;
    w.rotation.order = 'YXZ';
    patches.push([s * hubX, f * axleZ, .259, .38, .72]);
  }
  contacts(root, patches);
  return root;
}

export function createCar({ color = '#49a89c', variant = 0 } = {}) {
  const style = variant === 0 ? 0 : (variant % 2 ? 1 : 2);
  const key = new T.Color(color).getHex() * 3 + style;
  if (!carModels.has(key)) carModels.set(key, buildCar(color, style));
  const root = carModels.get(key).clone();
  const chassis = root.getObjectByName('chassis'), wheels = root.getObjectByName('wheels').children;
  const rear = root.getObjectByName('tail-lights'), beam = root.getObjectByName('head-lights');
  rear.material = rear.material.clone();
  beam.material = beam.material.clone();

  function pose({ time = 0, dt = 0, speed = 0, steer = 0, brake = false, night = false } = {}) {
    const rolling = (wheels[0].rotation.x - speed * dt / carR) % TAU;
    const steering = -steer * .48 / (1 + abs(speed) * .042);
    for (const w of wheels) {
      w.rotation.x = rolling;
      if (w.position.z < 0) w.rotation.y = steering;
    }
    const moving = min(1, abs(speed) * .09);
    const smoothing = 1 - Math.exp(-12 * dt);
    chassis.rotation.z = mix(chassis.rotation.z, steer * moving * .033, smoothing);
    chassis.rotation.x = mix(chassis.rotation.x, brake ? -Math.sign(speed) * moving * .013 : 0, smoothing);
    chassis.position.y = moving * (.003 * sin(time * 13) + .0015 * sin(time * 23));
    if (brake) rear.material.color.setRGB(2.6, 1.1, .94);
    else if (night) rear.material.color.setRGB(1.32, .45, .41);
    else rear.material.color.setRGB(.61, .18, .21);
    beam.material.color.setScalar(night ? 1.5 : .69);
  }
  pose();
  return { root, pose };
}
