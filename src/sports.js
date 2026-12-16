import * as T from 'three';
import {buildWestCourts, drain} from './westplay.js';

// Race checkpoints follow the centre of the six lanes.
const X = 53, Z = -74, bendR = 26, halfStraight = 34, lane = 1.22;
const goalLine = 31, touchline = 19.5;
const north = Z - halfStraight, south = Z + halfStraight;
const turfR = bendR - lane * 3 - .43;
const vergeR = bendR + lane * 3 + .84;
const floor = .021, chalk = '#fff9da', cream = '#f4f2dd';
// Keep painted sports equipment distinct from the mid-blue window glass.
const blue = '#2167c0', navy = '#1d344b', steel = '#8fabb8';
const pi = Math.PI;

// Noise is in the surfaces' own UV space, so the EPDM, sand and grass keep their
// own grain and the stadium doesn't need any external images.
function surfaceTexture(width, height, metresX, metresZ, grain, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d', {willReadFrequently:true});
  let seed = 0x7a01904;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  c.scale(width / metresX, height / metresZ);
  paint(c, random);
  const pixels = c.getImageData(0, 0, width, height);
  const data = pixels.data;
  const gain = grain / 4294967296;
  for (let i = 0; i < data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const n = seed * gain;
    data[i] += n;
    data[i + 1] += n;
    data[i + 2] += n;
  }
  c.putImageData(pixels, 0, 0);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function surface(k, name, map, pos, uv, triangles, light) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({map}));
  if (light) {
    // Approximate the pools from the four corner floodlights on the two surfaces
    // that receive them, with no additional dynamic lights on the city.
    const yard=!!light.courts;
    mesh.material.customProgramCacheKey = () => yard?'changjun-yard-light':'changjun-field-light';
    mesh.material.onBeforeCompile = shader => {
      shader.uniforms.fieldNight = light;
      shader.vertexShader = 'varying vec2 fieldPosition;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nfieldPosition = position.xz;');
      shader.fragmentShader = 'varying vec2 fieldPosition; uniform float fieldNight;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>', [
          yard?'vec2 delta = abs(fieldPosition - vec2(-28.,-97.)) - vec2(16.6,10.8);':
            'vec2 delta = abs(fieldPosition - vec2(53.,-74.)) - vec2(21.,27.);',
          yard?'float pool = .044 + .42 * exp(-.0077 * dot(delta, delta));':
            'float pool = .055 + .43 * exp(-.0032 * dot(delta, delta));',
          'outgoingLight += fieldNight * pool * diffuseColor.rgb * vec3(.84,.97,1.);',
          '#include <opaque_fragment>'
        ].join('\n'));
    };
  }
  mesh.name = name;
  mesh.receiveShadow = true;
  k.add(mesh);
}

function mat(k, name, map, x, z, w, d, light) {
  const a = x - w / 2, b = x + w / 2, n = z - d / 2, s = z + d / 2;
  surface(k, name, map, [a,floor,n, b,floor,n, b,floor,s, a,floor,s],
    [0,1, 1,1, 1,0, 0,0], [0,2,1, 0,3,2], light);
}

function arc(c, x, z, r, start = 0, end = 2 * pi, fill = false) {
  c.beginPath();
  c.arc(x, z, r, start, end);
  if (fill) c.fill();
  else c.stroke();
}

function rubber() {
  const width = vergeR - turfR, inner = bendR - 3 * lane - turfR;
  const t = surfaceTexture(512, 1024, width, 16, 40, (c, rand) => {
    c.fillStyle = '#2e6eae';
    c.fillRect(0, 0, width, 16);
    // Lightly worn lanes, a strip of aggregate on either side, and a slotted drain.
    for (let j = 0; j < 6; j++) {
      const x = inner + j * lane;
      const g = c.createLinearGradient(x, 0, x + lane, 0);
      g.addColorStop(0, '#2768a9');
      g.addColorStop(.5, ['#377fbd','#3d88c4','#3a82be'][j % 3]);
      g.addColorStop(1, '#296eaf');
      c.fillStyle = g;
      c.fillRect(x, 0, lane + .01, 16);
    }
    c.fillStyle = '#92938b';
    c.fillRect(width - .23, 0, .23, 16);
    c.fillStyle = '#5f6867';
    for (let i = 0; i < 200; i++) c.fillRect(width - .205, i * .08, .18, .034);
    c.fillStyle = '#a9c8d9';
    c.fillRect(0, 0, .12, 16);
    c.fillStyle = '#fff8e0';
    for (let j = 0; j <= 6; j++) c.fillRect(inner + j * lane - .034, 0, .068, 16);
    for (let i = 0; i < 460; i++) {
      c.fillStyle = i % 3 ? '#17295d0d' : '#d9edfe12';
      c.fillRect(rand() * width, rand() * 16, .015 + rand() * .025, rand() * .16);
    }
  });
  t.wrapT = T.RepeatWrapping;
  return t;
}

// Lines and corners share one canvas, so the paint stays flush with the turf.
function pitch() {
  const halfLength = halfStraight + turfR;
  return surfaceTexture(1152, 2944, 2 * turfR, 2 * halfLength, 35, (c, rand) => {
    c.translate(turfR, halfLength);
    c.fillStyle = '#337fbc';
    c.fillRect(-turfR, -halfLength, 2 * turfR, 2 * halfLength);
    c.save();
    c.beginPath();
    c.rect(-turfR, -33.5, 2 * turfR, 67);
    c.clip();
    for (let i = -8; i < 8; i++) {
      c.fillStyle = i % 2 ? '#347f51' : '#65a65b';
      c.fillRect(-turfR, i * 67 / 16, 2 * turfR, 67 / 16 + .04);
    }
    for (let i = 0; i < 11500; i++) {
      c.fillStyle = i % 2 ? '#29694e18' : '#e5ef9816';
      c.fillRect(rand() * 2 * turfR - turfR, rand() * 2 * halfLength - halfLength, .03 + rand() * .16, .055);
    }
    c.strokeStyle = c.fillStyle = '#faf9dc';
    c.lineWidth = .11;
    c.strokeRect(-touchline, -goalLine, 2 * touchline, 2 * goalLine);
    c.fillRect(-touchline, -.055, 2 * touchline, .11);
    arc(c, 0, 0, 6.5);
    arc(c, 0, 0, .15, 0, 2 * pi, true);
    for (let j = 0; j < 2; j++) {
      c.rotate(pi);
      c.strokeRect(-11, -goalLine, 22, 12);
      c.strokeRect(-6, -goalLine, 12, 4.5);
      arc(c, 0, 9 - goalLine, .135, 0, pi * 2, true);
      arc(c, 0, 9 - goalLine, 6, pi / 6, pi * 5 / 6);
      arc(c, -touchline, -goalLine, .86, 0, pi / 2);
      arc(c, touchline, -goalLine, .86, pi / 2, pi);
    }
    c.restore();
    // Five badminton courts fit in the blue south apron in two staggered rows.
    c.strokeStyle = c.fillStyle = '#f3f2df';
    c.lineWidth = .066;
    for (const [x,z] of [[-14,37.5],[0,37.5],[14,37.5],[-7.36,45.2],[7.36,45.2]]) {
      c.strokeRect(x - 6.7, z - 3.05, 13.4, 6.1);
      c.strokeRect(x - 6.7, z - 2.59, 13.4, 5.18);
      for (const s of [-1, 1]) {
        c.fillRect(x + s * 5.94 - .035, z - 3.05, .07, 6.1);
        c.fillRect(x + s * 1.98 - .035, z - 3.05, .07, 6.1);
        c.fillRect(x + s * 1.98, z - .035, s * 4.72, .07);
      }
    }
    for (const s of [-1, 1]) {
      const x = 9.55 * s;
      c.strokeRect(x - 9, -45.0, 18, 9);
      for (const line of [-3,0,3]) c.fillRect(x + line - .035, -45.0, .07, 9);
    }
  });
}

function oval(k, light) {
  const trackPos = [], trackUV = [], trackIdx = [];
  const grassPos = [X, floor, Z], grassUV = [.5, .5], grassIdx = [];
  const steps = 100, bendLength = pi * bendR, straight = halfStraight * 2;
  const circuit = 2 * (bendLength + straight);
  function row(x, z, base, d) {
    const j = trackPos.length / 3;
    const u = turfR * x, v = base - Z + turfR * z;
    grassPos.push(X + u, floor, Z + v);
    grassUV.push(.5 + u / (2 * turfR), .5 - v / (2 * (halfStraight + turfR)));
    trackPos.push(X + u, floor, Z + v, X + vergeR * x, floor, base + vergeR * z);
    const t = d / circuit * 19;
    trackUV.push(0, t, 1, t);
    if (j) {
      trackIdx.push(j - 2, j, j - 1, j, j + 1, j - 1);
      grassIdx.push(0, j / 2 + 1, j / 2);
    }
  }
  // Share a pair of vertices at each tangent, avoiding seams and micro-gaps.
  for (let b = 0; b < 2; b++) {
    for (let i = 0; i <= steps; i++) {
      const a = pi * (b + i / steps);
      row(-Math.cos(a), -Math.sin(a), b ? south : north, b * (bendLength + straight) + bendLength * i / steps);
    }
  }
  row(-1, 0, north, circuit);
  surface(k, 'Track · six lanes', rubber(), trackPos, trackUV, trackIdx, light);
  surface(k, 'Changjun · football pitch', pitch(), grassPos, grassUV, grassIdx, light);

  const {sign, patch} = k;
  sign(27, floor + .009, -64.14, lane * 6, 1.94, (c, w, h) => {
    c.fillStyle = chalk;
    c.fillRect(0, .049 * h, w, .048 * h);
    c.font = '900 ' + h * .74 + 'px "Bahnschrift",Arial,sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) c.fillText(String(6 - i), (i + .5) * w / 6, .62 * h, w / 9);
  }, {bg:null, rx:-pi/2, res:768});
  for (let j = 0; j < 6; j++) {
    const r = bendR + lane * (j - 2.5);
    patch(X + r, -86 + j * 3.75, lane, .075, chalk, floor + .008);
    for (const side of [-1, 1]) {
      const angle = side * (.48 + j * .032);
      const z = (side === -1 ? north : south) + r * Math.sin(angle);
      const x = X + r * Math.cos(angle);
      patch(x, z, lane - .08, .075, j % 2 ? '#ffcc4c' : '#edf8e6', floor + .008, -angle);
      patch(X + side * (r + .47), -58, .27, .09, '#57c6cb', floor + .008);
      patch(X + side * (r + .47), -87.5, .27, .09, '#f3c250', floor + .008);
    }
  }
}

function goalNet() {
  const image = document.createElement('canvas');
  image.width = image.height = 64;
  const c = image.getContext('2d');
  c.fillStyle = '#ebe9cc';
  c.fillRect(0, 0, 64, 4);
  c.fillRect(0, 0, 4, 64);
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapT = map.wrapS = T.RepeatWrapping;
  map.anisotropy = 4;

  const pos = [], uv = [], idx = [];
  function sheet(cols, rows, fn) {
    let start = pos.length / 3;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const n = start + j * (cols + 1) + i;
        pos.push(...fn(i / cols, j / rows));
        uv.push(i * 2, j * 2);
        if (i && j) idx.push(n - 1, n, n - cols - 2, n, n - cols - 1, n - cols - 2);
      }
    }
  }
  const sag = t => .11 * Math.sin(pi * t);
  sheet(26, 10, (u,v) => [7.32 * (u - .5), .055 + 2.41 * v, -1.93 + v - 2 * sag(u) * Math.sin(pi * v)]);
  sheet(26, 4, (u,v) => [7.32 * (u - .5), 2.465 - sag(u) * Math.sin(pi * v), -.93 * v]);
  for (const side of [-1, 1]) {
    sheet(6, 10, (u,v) => [side * (3.66 + sag(u) * Math.sin(pi * v)), .055 + 2.41 * v, u * (-1.93 + v)]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshLambertMaterial({map, side:T.DoubleSide, alphaTest:.2}));
}

function goals(k) {
  const {box, beam, cyl, circle, rect, local, add} = k;
  const net = goalNet();
  for (const s of [-1, 1]) {
    local(X, 0, Z + s * goalLine, s > 0 ? pi : 0, () => {
      for (const side of [-1, 1]) {
        const x = side * 3.66;
        beam(x, .04, 0, x, 2.5, 0, .059, cream, 10);
        beam(x, 2.48, 0, x, 2.48, -.95, .028, cream);
        beam(x, 2.48, -.95, x, .07, -1.96, .032, cream);
        beam(x, .06, 0, x, .06, -1.96, .042, steel);
        beam(x, .06, -.9, x, .82, -1.64, .028, steel);
        cyl(x, .18, -1.93, .095, .095, .095, navy, 10, 0, 0, pi / 2);
        rect(x, -.96, .13, 2.06, 2.5);
        const flagX = side * touchline;
        cyl(flagX, .79, 0, .019, .027, 1.56, '#e1a72d', 7);
        box(flagX + side * .22, 1.395, -.045, .46, .33, .012, '#f0532c', .18 * side, 0, -.08 * side);
        circle(flagX, 0, .05, 1.6);
      }
      beam(-3.66, 2.48, 0, 3.66, 2.48, 0, .06, cream, 10);
      beam(-3.66, 2.46, -.93, 3.66, 2.46, -.93, .02, steel);
      beam(-3.66, .06, -1.96, 3.66, .06, -1.96, .045, steel);
      rect(0, -1.62, 7.34, .64, 2.48);
      rect(0, -.42, 7.38, 1.05, .18, 2.35);
      add(net.clone());
    });
  }
}

function courtTexture(distant) {
  return surfaceTexture(distant?512:960, distant?928:1728, 18, 33, 23, (c, rand) => {
    c.translate(9, 16.5);
    c.fillStyle = '#24456e';
    c.fillRect(-9, -16.5, 18, 33);
    c.fillStyle = '#278aca';
    c.fillRect(-7.5, -14, 15, 28);
    const paint = '#244670';
    c.lineWidth = .073;
    c.strokeStyle = '#f7faf6';
    c.strokeRect(-7.5, -14, 15, 28);
    for (let end = 0; end < 2; end++) {
      c.rotate(pi);
      c.fillStyle = paint;
      c.fillRect(-2.45, -14, 4.9, 5.8);
      c.strokeRect(-2.45, -14, 4.9, 5.8);
      arc(c, 0, -8.2, 1.8, 0, pi);
      c.setLineDash([.27, .27]);
      arc(c, 0, -8.2, 1.8, pi, 2 * pi);
      c.setLineDash([]);
      c.fillStyle = chalk;
      const angle = Math.acos(6.6 / 6.75);
      arc(c, 0, -12.425, 6.75, angle, pi - angle);
      arc(c, 0, -12.425, 1.25, 0, pi);
      for (const s of [-1,1]) {
        c.fillRect(s * 6.6 - .036, -14, .072, 1.575 + Math.sin(angle) * 6.75);
        c.fillRect(s * 1.25 - .036, -12.82, .072, .395);
        c.fillRect(s * 7.5, -5.68, s * .19, .065);
        for (const z of [-12.25, -11.4, -10.95, -10.1, -9.25]) {
          c.fillRect(s * 2.45, z, s * .14, .06);
        }
      }
    }
    c.fillStyle = paint;
    arc(c, 0, 0, 1.8, 0, 2 * pi, true);
    arc(c, 0, 0, 1.8);
    c.fillStyle = chalk;
    c.fillRect(-7.65, -.035, 15.3, .07);
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = i % 2 === 0 ? '#0f5e501c' : '#ffefc414';
      c.fillRect(rand() * 18 - 9, rand() * 33 - 16.5, .015 + rand() * .06, .024);
    }
  });
}

// +Z faces the shooter. The rim centre is the local origin in plan view.
function hoop(k, glass, number) {
  const {box, beam, rect, add, sign} = k;
  const red = '#da542a', pad = '#20724d',arm='#278452';
  const y = 3.06, r = .236;
  rect(0, -2.72, 1.04, 1.57, 2.55);
  rect(0, -1.32, 1.88, 2.38, 1.24, 2.77);
  box(0, .19, -2.77, 1.02, .33, 1.46, '#476877');
  box(0, .40, -2.81, .95, .22, 1.3, pad);
  box(0, 1.27, -2.43, .51, 1.63, .50, pad);
  box(0, 2.58, -2.43, .212, 1.49, .212, arm);
  box(0, 3.18, -1.47, .238, .162, 2.023, arm);
  box(0, 3.336, -2.43, .211, .057, .211, '#8baaa7');
  beam(0, 2.69, -2.43, 0, 3.113, -1.84, .045, arm, 8);
  for (const s of [-1,1]) {
    beam(s * .104, .42, -3.33, s * .104, 2.29, -2.45, .06, pad);
    beam(s * .068, 3.21, -1.71, s * .66, 3.72, -.45, .033, arm);
    beam(s * .068, 3.21, -1.71, s * .63, 3.08, -.45, .033, arm);
    box(s * .624, 3.392, -.479, .055, .756, .058, arm);
    box(s * .886, 3.43, -.421, .04, 1.08, .055, '#258779');
    for(const h of [3.09,3.71])k.cyl(s*.624,h,-.381,.027,.027,.024,steel,8,0,pi/2);
    box(s * .285, 3.28, -.382, .049, .45, .012, cream);
    box(s * .262, 1.18, -2.43, .016, 1.4, .4, navy);
  }
  box(0, 3.95, -.421, 1.81, .049, .055, '#258779');
  box(0, 2.91, -.421, 1.85, .064, .10, pad);
  box(0, 3.49, -.382, .61, .045, .012, cream);
  box(0, 3.06, -.382, .61, .044, .012, cream);
  box(0, 3.031, -.324, .144, .085, .21, red);
  box(0, 3.003, -.368, .19, .16, .043, red);
  const board = new T.Mesh(new T.PlaneGeometry(1.754, 1.00), glass);
  board.position.set(0, 3.43, -.395);
  add(board);
  sign(0, 1.48, -2.165, .30, .38, number, {fg:cream, bg:null, font:'Bahnschrift', res:96});
  sign(0, .98, -2.165, .24, .50, '长郡', {fg:cream, bg:null, vertical:true, res:128});
  for (let i = 0; i < 36; i++) {
    const a = i * pi / 18, b = a + pi / 18;
    beam(r * Math.cos(a), y, r * Math.sin(a), r * Math.cos(b), y, r * Math.sin(b), .0118, red, 6);
  }
  // Twelve tie points, three linked diamond rows and a free lower edge.
  for (let i = 0; i < 12; i++) {
    const radii = [.23, .203, .155, .147, .137];
    for (let j = 0; j < 4; j++) {
      const a = (i + (j % 2) * .5) * pi / 6;
      for (const direction of [-1,1]) {
        const b = a + direction * pi / 12;
        beam(radii[j] * Math.cos(a), y - .11 * j, radii[j] * Math.sin(a),
          radii[j + 1] * Math.cos(b), y - .11 * (j + 1), radii[j + 1] * Math.sin(b), .0045, cream, 4);
      }
    }
  }
}


function meshPanel(c, w, h) {
  c.strokeStyle = '#263e3e';
  c.lineWidth = Math.max(1.1, h / 258);
  const d = h / 24;
  c.beginPath();
  for (let x = -h; x < w + h; x += d) {
    c.moveTo(x, 0);
    c.lineTo(x + h, h);
    c.moveTo(x, 0);
    c.lineTo(x - h, h);
  }
  c.stroke();
}

function fence(k, x, z, length, ry, h = 2.72) {
  const {local, sign, rect, box, cyl} = k;
  const green = '#253f40';
  local(x, 0, z, ry, () => {
    rect(0, 0, length + .14, .15, h);
    const count = Math.ceil(length / 3.5);
    const w = length / count;
    for (let i = 0; i <= count; i++) {
      const px = w * i - length / 2;
      cyl(px, h * .5, 0, .046, .05, h, green, 7);
      cyl(px, h + .035, 0, .045, .06, .07, green, 7);
      box(px, .105, 0, .17, .2, .17, '#909790');
      if (i !== count) sign(px + w / 2, h / 2 + .055, 0, w, h - .18, meshPanel, {bg:null, res:384});
    }
    box(0,.077,0,length+.081,.148,.182,'#c5c5b9');
    for (const y of [.15, h - .03]) box(0, y, 0, length, .046, .043, green);
  });
}

function bench(k, x, z, ry) {
  const {local, box, rect, beam, cyl} = k;
  local(x, 0, z, ry, () => {
    rect(0, 0, 2.75, .54, .82);
    for (const side of [-1,1]) {
      box(side, .235, 0, .083, .45, .43, navy);
      beam(side, .22, -.153, side, .84, -.27, .032, navy);
      box(side, .055, 0, .18, .08, .54, navy);
    }
    for (let i = -1; i <= 1; i++) {
      box(0, .475, i * .148, 2.72, .052, .132, i ? '#b77349' : '#d29055');
    }
    for (const y of [.67, .825]) box(0, y, -.244, 2.72, .133, .052, '#bf7d4e', 0, -.16);
    cyl(.95, .611, .05, .039, .042, .22, '#b2d9db', 8);
    cyl(.95, .636, .05, .043, .043, .082, '#e1eee7', 8);
    cyl(.95, .731, .05, .023, .023, .034, '#287cab', 8);
  });
}

function courtLighting(k) {
  const light={value:0,courts:true};
  const lamps=new T.InstancedMesh(new T.PlaneGeometry(.425,.24),
    new T.MeshBasicMaterial({color:'#edfbff',transparent:true,depthWrite:false}),8);
  lamps.count=0;
  const axis=new T.Object3D(),{local,cyl,box,beam}=k;
  for(const x of [-47.6,-8.4])for(const z of [-107.85,-86.15]){
    const a=Math.atan2(-28-x,-97-z);
    local(x,0,z,a,()=>{
      // Anchors are integrated into the fence line, clear of all four gates.
      cyl(0,4.221,0,.052,.087,8.373,'#b7bec0',10);
      cyl(0,.519,0,.104,.109,.95,'#586971',10);
      cyl(0,1.013,0,.104,.111,.104,'#bdc9c7',10);
      box(0,8.34,0,1.196,.082,.112,navy);
      for(const s of [-1,1]){
        beam(0,7.86,0,s*.491,8.33,0,.024,steel,7);
        box(s*.296,8.52,0,.462,.295,.111,navy,0,.841);
        box(s*.296,8.467,.049,.429,.251,.018,'#dae0dc',0,.841);
        axis.position.set(x+Math.cos(a)*s*.296+Math.sin(a)*.061,8.454,z-Math.sin(a)*s*.296+Math.cos(a)*.061);
        axis.rotation.set(.841,a,0,'YXZ');axis.updateMatrix();lamps.setMatrixAt(lamps.count++,axis.matrix);
      }
    });
  }
  k.add(lamps);
  k.anim(()=>{
    light.value=T.MathUtils.smoothstep(k.night??0,.11,.74);
    lamps.visible=light.value>.001;
    lamps.material.opacity=light.value;
  });
  return light;
}

export function buildCourts(k) {
  const {local, rect, box, sign} = k;
  // Floor scenes see the courts only through a window, so they can use a
  // reduced map and skip distant lights without changing the court positions.
  const distant=Math.abs(k.getMatrix().elements[12])>.01;
  const light=distant?null:courtLighting(k);
  buildWestCourts(k,{surfaceTexture,surface,fence,bench,light,distant});
  const court = courtTexture(distant);
  const glass = new T.MeshLambertMaterial({
    color:'#b5dfef', transparent:true, opacity:.45, depthWrite:false, side:T.DoubleSide
  });
  // Two 15 x 28 m courts, with the north basket of court 2 at (-18, 3.06, -109.425).
  for (const [i, x] of [-38,-18].entries()) {
    mat(k, 'Basketball court ' + (i+1), court, x, -97, 18, 33,light);
    for (const s of [-1,1]) {
      local(x, 0, -97 + s * 12.425, s > 0 ? pi : 0, () => hoop(k, glass, '0' + (i + 1)));
    }
  }
  // Two courts share a grated drain. The clear centre line opens onto
  // the flowerbeds and short flight at Building 2.
  k.patch(-28,-97,2.004,33,'#294870',floor);
  drain(k,-28,-97,33,pi/2);
  for(const x of [-47.18,-8.82])drain(k,x,-97,33,pi/2);
  for(const z of [-113.7,-80.3])drain(k,-28,z,38);
  if(!distant)for(const [x,h] of [[-43.28,11.476],[-34.37,10.874],[-21.86,11.92],[-13.812,10.978]]){
    k.patch(x,-114.725,1.307,.867,'#765d41',.013);
    k.tree(x,-114.725,h,0);
  }
  // Leave a cross-shaped shortcut open in all four directions.
  for (const s of [-1,1]) {
    for (const t of [-1,1]) {
      fence(k, -28 + s * 11.3, -97 + t * 17.25, 16.6, 0);
      fence(k, -28 + s * 19.6, -97 + t * 10.625, 13.25, pi/2);
    }
    for (const x of [-38, -18]) {
      const n = x === -38 ? '01' : '02';
      const fz = -97 + s * 17.25;
      box(x - 3.1, 2.14, fz, 1.50, .46, .12, '#225c58');
      for (const face of [-1,1]) {
        sign(x - 3.1, 2.14, fz + face * .069, 1.48, .44, n + '  篮球场',
          {fg:cream, bg:'#225c58', border:'#d8e6cc', ry:face < 0 ? pi : 0, res:320});
      }
    }
  }
  // Sideline storage rack and practice balls, away from the shooting line.
  local(-23.6, 0, -112.33, .04, () => {
    rect(0, 0, 1.72, .65, .88);
    for (const s of [-1,1]) {
      for (const t of [-1,1]) box(.76 * s, .475, t * .24, .042, .91, .042, navy);
      for (const y of [.24, .43, .69, .88]) box(0, y, s * .24, 1.55, .034, .036, steel);
      box(0, s < 0 ? .22 : .67, 0, 1.58, .042, .48, navy);
    }
    for (let i = -2; i <= 2; i++) {
      const bx = i * .278, by = i < 0 ? .365 : .814;
      k.ball(bx, by, .005, .123, .123, .123, '#c96939', 2);
      for (let j = 0; j < 12; j++) {
        const a = j * pi / 6, b = a + pi / 6;
        k.beam(bx + Math.sin(a) * .12, by, Math.cos(a) * .12,
          bx + Math.sin(b) * .12, by, Math.cos(b) * .12, .005, '#643c2c', 4);
      }
    }
  });
}


// One cloth mesh, anchored along the pole. The crest of each wave travels
// outwards, and the amount of vertical sag increases toward the free edge.
function flag(k, x, y, z) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.scale(c.width / 30, c.height / 20);
  ctx.fillStyle = '#df302a';
  ctx.fillRect(0, 0, 30, 20);
  ctx.fillStyle = '#ffdf46';
  for (const [sx, sy] of [[5,5],[10,2],[12,4],[12,7],[10,9]]) {
    const theta = sx === 5 ? -pi / 2 : Math.atan2(5 - sy, 5 - sx);
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const r = (j % 2 ? .382 : 1) * (sx === 5 ? 3 : 1), a = theta + pi * j / 5;
      ctx.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a));
    }
    ctx.closePath(); ctx.fill();
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const geometry = new T.PlaneGeometry(2.4, 1.6, 18, 6);
  geometry.translate(1.2, -.8, 0);
  const mat = new T.MeshLambertMaterial({map, side:T.DoubleSide});
  const mesh = new T.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = -.19;
  mesh.castShadow = true;
  k.add(mesh);
  const p = geometry.attributes.position, uv = geometry.attributes.uv;
  k.anim((time) => {
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i), v = 1 - uv.getY(i);
      const a = 8.6 * u - time * 3.15 + v * .85;
      p.setY(i, -1.6 * v - (.25 + .13 * Math.cos(time * .8) + .095 * Math.sin(a)) * u);
      p.setZ(i, u * (.28 * Math.cos(a) + .095 * Math.cos(a * 2 + v)));
    }
    p.needsUpdate = true;
    geometry.computeVertexNormals();
  });
}

function flagStand(k) {
  const {box, rect, local, cyl, beam, circle, ball} = k;
  local(19.1, 0, -76.5, pi / 2, () => {
    rect(0, .29, 11.18, 3.45, .77);
    box(0, .26, -.26, 11.2, .52, 2.32, '#a59386');
    box(0, .535, -.26, 11.32, .11, 2.37, '#dad1bf');
    for (let i = 0; i < 3; i++) {
      const h = .15 * (3 - i);
      box(0, h / 2, 1.085 + i * .36, 11.27, h, .36, '#c3b7a8');
      box(0, h - .02, 1.25 + i * .36, 11.25, .036, .044, '#e9dfd0');
    }
    for (const s of [-1,1]) {
      const side = s * 5.38;
      for (let i = 0; i < 4; i++) cyl(side, 1.04, -.98 + i * .54, .025, .025, .89, steel);
      beam(side, 1.48, -1.1, side, 1.48, .77, .037, cream);
      beam(side, 1.10, -1.1, side, 1.10, .77, .025, steel);
    }
    for (const i of [-1,0,1]) {
      const px = i * 3.48, h = i ? 11.6 : 13;
      circle(px, -.28, .14, h);
      box(px, .672, -.28, .67, .18, .65, '#856754');
      cyl(px, .85, -.28, .144, .22, .25, '#81949a');
      cyl(px, .86 + h / 2, -.28, .042, .099, h, '#cfdbda', 10);
      ball(px, .86 + h, -.28, .106, .106, .106, '#e2c273', 1);
      beam(px + .09, 1.78, -.24, px + .09, .84 + h, -.24, .006, cream, 4);
      box(px, 1.73, -.19, .035, .18, .052, steel);
    }
    flag(k, .06, 13.67, -.25);
  });
}

function scoreboard(c, w, h) {
  c.fillStyle = '#132236';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#213b58';
  c.fillRect(0, 0, w, .27 * h);
  c.fillStyle = '#eda855';
  c.fillRect(.48 * w, .26 * h, w * .04, .018 * h);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#f3eddb';
  c.font = 'bold ' + h * .145 + 'px "Microsoft YaHei",sans-serif';
  c.fillText('长郡中学    /    校园足球联赛', w / 2, .14 * h);
  c.font = 'bold ' + h * .205 + 'px "Microsoft YaHei",sans-serif';
  c.fillText('高一联队', w * .179, h * .59);
  c.fillText('高二联队', w * .821, h * .59);
  c.fillStyle = '#60aed9';
  c.fillRect(w * .08, h * .79, w * .198, h * .035);
  c.fillStyle = '#ef623f';
  c.fillRect(w * .722, h * .79, w * .198, h * .035);
  c.fillStyle = '#ffbc4b';
  c.font = 'bold ' + h * .47 + 'px "Bahnschrift",Arial';
  c.fillText('2', w * .41, h * .57);
  c.fillText('1', w * .59, h * .57);
  c.font = 'bold ' + h * .29 + 'px Arial';
  c.fillText('·', w * .5, h * .535);
  c.fillStyle = '#b1c7d7';
  c.font = 'bold ' + h * .118 + 'px "Microsoft YaHei"';
  c.fillText('全  场', w * .5, h * .888);
  c.fillStyle = '#0711224f';
  for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
}

function pictogram(c, w, h, color, pose) {
  const poses = [
    [[53,18],[51,30],[44,52],[30,30],[17,42],[68,47],[81,35],[26,73],[12,70],[67,60],[76,84]],
    [[60,19],[55,32],[39,52],[41,32],[30,19],[67,43],[79,37],[34,70],[27,86],[55,61],[80,55]],
    [[47,27],[48,39],[55,58],[35,30],[40,14],[65,38],[74,19],[29,61],[24,78],[71,70],[83,68]],
    [[30,32],[42,41],[62,59],[31,53],[13,52],[58,30],[67,16],[51,75],[66,85],[78,63],[87,50]]
  ];
  const points = poses[pose % poses.length];
  c.scale(w / 100, h / 100);
  c.fillStyle = color;
  c.fillRect(0, 0, 100, 100);
  c.fillStyle = c.strokeStyle = '#fffcf1';
  c.lineCap = c.lineJoin = 'round';
  arc(c, ...points[0], 7, 0, 2 * pi, true);
  function limb(w, ids) {
    c.beginPath();
    c.lineWidth = w;
    for (const id of ids) c.lineTo(...points[id]);
    c.stroke();
  }
  limb(8, [4,3,1,5,6]);
  limb(9, [8,7,2,9,10]);
  limb(13, [1,2]);
  if (pose === 1) arc(c, 83, 42, 7.5, 0, 2 * pi, true);
  if (pose === 2) arc(c, 85, 14, 7.5, 0, 2 * pi, true);
}

function whiteTile(c,w,h) {
  const dx=w/56,dy=h/44;
  for(let j=0;j<44;j++)for(let i=0;i<56;i++){
    const t=Math.round(228+3.7*Math.sin(i*44.33+j*43.74));
    c.fillStyle='rgb('+t+','+(t+2)+','+(t+1)+')';
    c.fillRect(dx*i+.31,dy*j+.31,dx-.61,dy-.61);
  }
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#40485438');g.addColorStop(.12,'#40485400');g.addColorStop(1,'#7487940c');
  c.fillStyle=g;c.fillRect(0,0,w,h);
}
function drapes(c,w,h) {
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#75848b');g.addColorStop(.28,'#bbc2c0');g.addColorStop(.72,'#bac7cb');g.addColorStop(1,'#919c9e');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){
    c.fillStyle=i%2?'#48596346':'#f6eee44d';
    c.fillRect(i*w/70,0,w*.008,h);
  }
  c.fillStyle='#f8f5eb28';c.fillRect(0,h*.29,w,h*.16);
}

function boundaryFacade(k) {
  const {box,sign,local,beam,rect}=k;
  const art=['#dd493b','#ecd048','#39a96a','#3389c5'].map((c,i)=>
    (ctx,w,h)=>pictogram(ctx,w,h,c,i));
  const tile={bg:'#c7cccc',res:416};
  function emblem(x,y,pose) {
    box(x,y,.053,2.978,3.291,.095,'#b6bfc0');
    sign(x,y,.112,2.915,3.226,art[pose],{bg:null,res:256});
  }
  function windowBank(x,y,curtain,id) {
    const wid=5.208,h=2.062;
    box(x,y,.066,wid+.119,h+.109,.169,'#83999e');
    if(curtain)sign(x,y,.167,wid,h,drapes,{res:320});
    else {
      for(let i=0;i<6;i++)for(const j of [-1,1]){
        box(x+(i-2.5)*.868,y+j*.504,.157,.862,1.012,.021,
          ['#27669c','#4876a8','#3b74ad','#295375'][(i+j+id+4)%4]);
      }
    }
    for(let i=-3;i<=3;i++)box(x+i*.868,y,.207,.062,h+.104,.074,'#d1dcd8');
    for(const j of [-1,0,1])box(x,y+j*h*.5,.21,wid+.12,.069,.088,'#d3dcd8');
    box(x,y-h/2-.047,.189,wid+.287,.083,.296,'#b1bcbf');
  }

  // Long white eastern frontage, blue curtain wall and glazed gable.
  // The southern end leaves the doors of both small school buildings clear.
  local(89.636,0,-86.17,-pi/2,()=>{
    const bay=9.104,span=13*bay;
    box(0,7.598,-1.131,span,15.196,2.262,'#d8dddc');
    rect(0,-1.036,span,2.482,15.426);
    for(let i=-6;i<=6;i++){
      const x=bay*i;
      for(let j=0;j<3;j++)sign(x,2.516+5.042*j,.016,bay,5.044,whiteTile,tile);
      if(i===0)continue;
      windowBank(x,2.402,false,i+6);
      if(i>0||i<-3)windowBank(x,6.019,true,i+6);
      if(i>3||i<-4)windowBank(x,10.371,true,i+6);
      if(i!==-1 && i<6){
        emblem(x+bay*.5,[12.942,7.67,11.168,5.226,9.612][(i+9)%5],(i+6)%4);
      }
      if(i%3===1){
        box(x+3.179,7.44,.064,.077,14.622,.129,'#bdc5c3');
        for(let j=0;j<5;j++)box(x+3.179,1.68+2.794*j,.143,.144,.093,.075,'#a8b4b0');
      }
    }
    for(let j=1;j<=6;j++)box(0,2.355*j+.56,.023,span,.043,.038,'#bfc6c5');
    box(0,.31,.057,span,.615,.118,'#a0a9ab');
    box(0,15.07,.018,span+.072,.208,.248,'#c1cece');
    box(0,15.309,.034,span+.122,.269,.354,'#5e9489');
    box(0,15.18,-1.073,span+.083,.111,2.109,'#c2cecd');
    box(0,7.62,.177,10.539,15.227,.304,'#265878');
    for(let i=-3;i<=3;i++){
      const x=i*1.442;
      for(let j=0;j<10;j++){
        box(x,1+j*1.407,.331,1.38,1.341,.052,
          ['#196f9a','#2b81a8','#367fa5','#2f7197'][(i*3+j+12)%4]);
      }
      box(x,15.083,.335,1.399,1.211,.066,'#385e6d');
    }
    for(let i=-4;i<=4;i++)box(i*1.292,7.586,.388,.053,15.164,.057,'#27465a');
    for(const s of [-1,1]){
      const slope=.609,w=5.584;
      box(s*w*.5,15.15+w*slope*.5,-1.143,w*Math.hypot(1,slope)+.072,.202,3.423,'#648bac',0,0,-s*Math.atan(slope));
      beam(0,18.48,.464,s*w,15.07,.464,.074,'#e3ded4');
      for(let i=0;i<6;i++){
        const x=s*(i+.5)*.873,h=Math.max(.11,3.27-Math.abs(x)*slope);
        box(x,15.181+h/2,.262,.88,h,.105,'#55717d');
        box(x,15.181+h/2,.417,.067,h,.067,'#d0d2c9');
        beam(x-.428,15.171,.423,x+.428,15.16+h,.423,.027,'#bac9cd');
      }
    }
    box(0,15.21,.449,10.923,.089,.12,'#dce0d9');
    box(0,16.49,.449,6.368,.077,.113,'#dce0d9');
  });
  // Above the northern service rooms the tiled façade continues around
  // the bend. The existing perimeter wall remains solid at pedestrian level.
  local(54.62,0,-145.52,0,()=>{
    box(0,10.752,-.119,72.09,9.358,.243,'#dce0df');
    for(let i=0;i<8;i++){
      const x=(i-3.5)*9;
      sign(x,3.261,.014,9,5.505,whiteTile,tile);
      for(let j=0;j<2;j++)sign(x,8.31+j*4.703,.017,9,4.709,whiteTile,tile);
      if(i%2===0||i===5)emblem(x,13.44,i%3);
      if(i>=2)for(const n of [-1,0,1]){
        box(x+n*2.717,10.275,.073,.906,2.487,.116,'#b4bcbf');
        box(x+n*2.717,10.273,.141,.739,2.323,.037,'#365871');
        box(x+n*2.717,10.573,.168,.745,.041,.025,steel);
      }
    }
    box(0,15.434,.01,72.135,.143,.408,'#b4c0ba');
    box(0,15.602,.025,72.262,.177,.474,'#799891');
    box(0,6.083,.06,72.144,.154,.331,'#becac9');
    for(const x of [-30.7,-12.6,5.73,24.82]){
      box(x,8.09,.059,.075,14.695,.096,'#bfc6c5');
      for(let j=0;j<4;j++)box(x,2.42+j*3.42,.119,.138,.081,.092,'#a0b3b6');
    }
  });
}

function stands(k) {
  const {box, beam, cyl, local, rect} = k;
  boundaryFacade(k);

  local(86.64, 0, Z, -pi / 2, () => {
    const stone = '#c1c2b9';
    rect(0, 0, 11.95, 4.75, 4.94);
    box(0, .44, -.45, 11.9, .88, 3.91, '#acbbb9');
    box(0, .88, -.45, 11.95, .10, 4.00, '#e4e0cc');
    for (let i = 0; i < 4; i++) {
      const h = .18 * (4 - i);
      box(0,h / 2,1.64 + .245 * i,11.8,h,.249,stone);
      box(0,h - .018,1.75 + .245 * i,11.8,.034,.037,'#f8eac9');
    }
    // Stadium display and a slim rain canopy above the low dais.
    box(0,2.69,-2.06,10.42,2.55,.35,'#333f4b');
    box(0,2.69,-1.854,10.14,2.31,.082,navy);
    const screen = document.createElement('canvas');
    screen.width = 1024; screen.height = 226;
    scoreboard(screen.getContext('2d'), screen.width, screen.height);
    const map = new T.CanvasTexture(screen);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const display = new T.Mesh(new T.PlaneGeometry(10.04,2.22), new T.MeshBasicMaterial({map}));
    display.position.set(0,2.69,-1.804);
    k.add(display);
    box(0,4.49,-.1,12.46,.14,5.35,blue,0,-.082);
    box(0,4.64,2.56,12.52,.41,.12,cream);
    box(0,4.44,2.55,12.52,.084,.14,blue);
    box(0,4.85,2.56,12.52,.052,.14,blue);
    for (let i = -5; i <= 5; i++) {
      box(i * 1.13,4.56,-.1,.045,.085,5.31,'#6c9ac2',0,-.082);
    }
    for (const side of [-1,1]) {
      const x = side * 5.60;
      box(x,2.55,-1.88,.225,3.49,.24,cream);
      box(x,2.54,-1.71,.06,3.3,.09,steel);
      beam(x,3.4,-1.88,x,4.48,1.32,.08,cream);
      beam(x,4.21,-2.33,x,4.59,2.54,.09,cream);
      box(x,3.75,.41,.38,.69,.34,navy);
      for (const y of [3.57,3.88]) cyl(x,y,.595,.128,.128,.043,'#263744',10,0,pi/2);
      beam(x,.97,-1.64,x,1.68,-1.64,.023,steel);
      beam(x,.97,1.01,x,1.68,1.01,.023,steel);
      beam(x,1.68,-1.64,x,1.68,1.01,.026,cream);
      const centre = side * 12.6;
      rect(centre,-.34,12.48,3.56,1.82);
      for (let row = 0; row < 3; row++) {
        const h = .28 + row * .39, z = .79 - row * .94;
        box(centre, h * .5, z, 12.36, h, .94, stone);
        box(centre, h - .053, z + .47, 12.33, .081, .038, cream);
        // An aisle at each end, and a contrasting strip down the centre.
        for (let col = -9; col <= 9; col++) {
          if (col === 0) continue;
          const sx = centre + col * .582;
          const seat = (col === 1 || col === -1 || row === 1) ? '#d7e2d6' : '#3479c6';
          box(sx,h + .135,z,.32,.27,.30,'#788b91');
          box(sx,h + .28,z,.49,.10,.45,seat);
          box(sx,h + .463,z - .207,.49,.34,.082,seat,0,-.14);
        }
        box(centre,h + .01,z + .33,.56,.024,.078,'#e8b254');
      }
      for (let post = 0; post <= 8; post++) {
        box(centre - 6.08 + post * 1.52,1.12,-1.79,.043,2.19,.043,steel);
      }
      for (const y of [1.48,2.17]) box(centre,y,-1.79,12.24,.046,.046,steel);
    }
  });
}


function floodlights(k, x, z, lamps, glow) {
  const {local, cyl, beam, box, circle} = k;
  const angle = Math.atan2(X - x, Z - z);
  const tower = new T.Matrix4().makeRotationY(angle).setPosition(x,0,z);
  local(x, 0, z, angle, () => {
    circle(0, 0, .28, 14);
    cyl(0,.19,0,.30,.37,.38,'#a1a9a8',8);
    cyl(0,1.04,0,.165,.195,1.54,'#4c6468',9);
    cyl(0,7.72,0,.083,.151,12.42,steel,9);
    box(0,1.05,.19,.21,.47,.09,'#648088');
    for (const s of [-1,1]) beam(0,12.8,0,s * .87,13.64,0,.039,steel);
    for (const y of [13.7,14.26]) {
      box(0,y,0,2.46,.082,.085,navy);
      for (let j = -1; j <= 1; j++) {
        const px = j * .81;
        box(px,y,.13,.73,.47,.135,navy,0,.47);
        box(px,y - .034,.207,.66,.385,.054,'#dddfcf',0,.47);
        box(px,y - .052,.242,.594,.31,.03,'#f6ecd2',0,.47);
        const m = new T.Matrix4().makeRotationX(.47).setPosition(px,y - .068,.276);
        lamps.setMatrixAt(lamps.count++, m.premultiply(tower));
      }
    }
    const halo = new T.Sprite(glow);
    halo.position.set(0,13.88,.47);
    halo.scale.set(9.5,7,1);
    k.add(halo);
  });
}

function stadiumLights(k) {
  const lens = document.createElement('canvas');
  lens.width = lens.height = 128;
  const c = lens.getContext('2d');
  const gradient = c.createRadialGradient(64,64,0,64,64,64);
  for (const [r,a] of [[0,.65],[.14,.31],[.28,.13],[.60,.034],[1,0]]) {
    gradient.addColorStop(r, 'rgba(207,227,255,' + a + ')');
  }
  c.fillStyle = gradient;
  c.fillRect(0,0,128,128);
  const glow = new T.SpriteMaterial({
    map:new T.CanvasTexture(lens), transparent:true, blending:T.AdditiveBlending, depthWrite:false
  });
  const lamps = new T.InstancedMesh(new T.PlaneGeometry(.591,.303),
    new T.MeshBasicMaterial({color:'#f1faff', transparent:true, depthWrite:false}), 24);
  lamps.count = 0;
  for (const x of [21.42, 84.61]) for (const z of [-111.35, -38.38]) floodlights(k,x,z,lamps,glow);
  k.add(lamps);
  const light = {value:0};
  function update() {
    light.value = T.MathUtils.smoothstep(k.night ?? 0,.14,.76);
    glow.visible = lamps.visible = light.value > .001;
    glow.opacity = lamps.material.opacity = light.value;
  }
  update();
  k.anim(update);
  return light;
}

function longJump(k) {
  const {patch, box, sign, cyl, beam} = k;
  const sand = surfaceTexture(288, 704, 3, 8, 41, (c,rand) => {
    c.fillStyle = '#dab684'; c.fillRect(0, 0, 3, 8);
    for (let i = 0; i < 600; i++) {
      c.fillStyle = i % 3 ? '#9b63381d' : '#fff8c231';
      c.fillRect(rand() * 3, rand() * 8, .01 + rand() * .09, rand() * .17);
    }
    c.strokeStyle = '#84654448';
    c.lineWidth = .018;
    for (let i = 0; i < 34; i++) {
      const x = i * .088;
      c.beginPath();
      c.moveTo(x, .18);
      c.bezierCurveTo(x + .19, 1.73, x - .2, 3.82, x + .075, 7.8);
      c.stroke();
    }
    for (const side of [0,1]) {
      const g = c.createLinearGradient(3 * side, 0, side ? 2.75 : .25, 0);
      g.addColorStop(0, '#64412775');
      g.addColorStop(1, '#64412700');
      c.fillStyle = g;
      c.fillRect(0, 0, 3, 8);
    }
  });
  const x = 20.2;
  mat(k, 'Long jump', sand, x, -127, 3, 8);
  for (const s of [-1,1]) {
    box(x + s * 1.54,.051,-127,.096,.095,8.21,navy);
    box(x,.047,-127 + s * 4.045,3.02,.09,.098,navy);
    patch(x + s * .61,-105.5,.058,34.92,chalk,.024);
  }
  patch(x,-105.5,1.575,34.92,'#3076ab',.018);
  patch(x,-121.2,1.21,.206,chalk,.024);
  patch(x,-121.37,1.21,.109,'#cd6337',.024);
  for (let i = 0; i < 7; i++) {
    patch(x,-90.1 - 4 * i,.075,.28,'#8dc5d5',.024);
  }
  sign(21.972,.059,-127,.244,7.8,(c,w,h)=>{
    c.fillStyle = '#243c4c';
    c.font = 'bold ' + w * .61 + 'px "Bahnschrift",Arial';
    for (let i = 0; i < 78; i++) {
      const y = h * (1 - (i + .5) / 78);
      c.fillRect(0, y, w * (i % 5 === 0 ? .31 : .17), h / 540);
      if (i % 10 === 0) c.fillText(String(i / 10 + 2), w * .4, y + w * .23);
    }
  },{rx:-pi/2,bg:'#f7d275',res:768});
  // The rake rests clear of the run-up.
  beam(18.23,.105,-130.7,18.33,.105,-128.9,.029,'#be8744');
  cyl(18.225,.101,-130.71,.034,.034,.56,steel,7,0,0,pi/2);
  for(let j=-3;j<=3;j++) box(18.225 + j*.076,.064,-130.71,.025,.087,.032,steel);
}

function badminton(k) {
  // One mounted net. The remaining apron space stays open for the after-school ride.
  k.local(X - 14, 0, Z + 37.5, pi/2, () => {
    k.rect(0, 0, 6.2, .09, 1.57);
    for (const side of [-1,1]) {
      k.box(side * 3.06,.086,0,.215,.126,.665,'#376286');
      k.cyl(side * 3.06,.821,0,.025,.036,1.48,'#f6c52e',8);
    }
    k.sign(0,1.166,0,6.08,.757,(c,w,h)=>{
      c.fillStyle = '#3c4855';
      for(let i=0;i<w;i+=8) c.fillRect(i,0,1.45,h);
      for(let j=0;j<h;j+=8) c.fillRect(0,j,w,1.45);
    },{bg:null,res:768});
    k.box(0,1.53,0,6.12,.047,.018,cream);
    k.box(0,.795,0,6.12,.017,.014,navy);
  });
}

function perimeter(k) {
  const {tree, box, patch, rect, cyl, ball} = k;
  for (const [x,z,h] of [
    [18.94,-59,8.4], [18.7,-42.2,9.3], [22.47,-26.18,8.2], [28.62,-17.07,7.8],
    [35.56,-12.51,8.3], [68.07,-10.12,7.7], [86,-28.8,8.8], [86.3,-132.3,9.3],
    [75.31,-134.75,9.4], [69.24,-137.5,8.7], [26.98,-131.64,9.6], [32.61,-135.15,8.83]
  ]) {
    tree(x,z,h,Math.abs(Math.floor(x)) % 3);
    patch(x,z,1.3,1.3,'#897154',.018);
    for(const s of [-1,1]) {
      box(x + s * .661,.055,z,.06,.108,1.38,'#bdb7a1');
      box(x,.055,z + s * .661,1.36,.108,.06,'#bdb7a1');
    }
  }
  for (const side of [-1,1]) {
    const x = 88.23, z = Z + side * 32;
    box(x,.175,z,1.53,.35,24.25,'#a9b5b0');
    box(x,.352,z,1.56,.08,24.34,'#c7ceba');
    box(x,.401,z,1.29,.04,24.12,'#6e6f47');
    rect(x,z,1.56,24.28,.68);
    for (let i = 0; i < 5; i++) tree(x, Z + side * (22.6 + 4.59 * i), 6.37 + .42*(i%3), i%2);
    box(x,.693,z,1.086,.718,24.062,'#496d48');
    for (let i = 0; i < 33; i++) {
      ball(x + .18 * Math.sin(i), .913 + .063 * Math.cos(i * 2.1), z - 11.56 + .72 * i,
        .581,.26,.687, ['#45834d','#659a54','#497c4f'][i % 3]);
    }
  }
  box(88.23,.473,-129.337,1.12,.928,20.601,'#436d48');
  rect(88.23,-129.337,1.133,20.606,1.032);
  for(let i=0;i<4;i++)tree(88.13,-121.413-5.05*i,6.22+.31*i,i%2);
  for(let i=0;i<29;i++)ball(88.23,.891+.04*Math.cos(i*1.44),-119.478-.703*i,.691,.248,.746,i%2?'#588651':'#597e45');
  // Keep the annex doorway and the north turnaround clear.
  box(71.835,.464,-144.36,27.46,.898,1.044,'#4d734a');
  rect(71.835,-144.36,27.46,1.074,.916);
  for(let i=0;i<6;i++)tree(59.16+4.962*i,-144.36,6.12+.54*(i%3),i%2);
  for(let i=0;i<38;i++)ball(58.74+.706*i,.871+.05*Math.cos(i*2.2),-144.36,.737,.271,.599,i%2?'#54834c':'#6e9555');
  bench(k,19.7,-53.78,pi/2);
  bench(k,19.7,-47.31,pi/2);
  bench(k,33.92,-15.67,pi);
  // Low blue and yellow stretching rails at the corner of the schoolyard.
  for (let j=0; j<3; j++) {
    const x = 20.42 + 2.08 * j;
    const h = 1.23 + j * .26;
    rect(x,-15.7,.84,2.12,h);
    for (const side of [-1,1]) {
      for (const end of [-1,1]) {
        cyl(x + side * .29,h / 2,-15.7 + .86 * end,.042,.049,h,blue,8);
        cyl(x + side * .29,.14,-15.7 + .86 * end,.077,.094,.26,steel,8);
      }
      k.beam(x + side * .29,h,-16.76,x + side * .29,h,-14.64,.034,'#dea62c',8);
    }
  }
}

export function buildSports(k) {
  const light = stadiumLights(k);
  oval(k, light);
  goals(k);
  flagStand(k);
  stands(k);
  longJump(k);
  badminton(k);
  perimeter(k);
}
