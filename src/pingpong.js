import * as T from 'three';
import { createPerson, attachPaddle } from './people.js';

// Court coordinates in metres. The player is at +Z, facing -Z. Both
// forehands and the ballistics work in this frame in either training room.
const NEAR = 1, FAR = -1, STANCE = 2.30, CONTACT = 1.646;
const HALF_W = .7625, HALF_L = 1.37, TOP = .76, NET = .9125;
const R = .02, G = 9.81, REBOUND = .86, FRICTION = .957;
const DT = 1 / 180, PREP = .324, LATE = .037, TOSS = .445;
const { abs, sin, cos, sqrt, min, max, PI } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
const approach = (v, to, amount) => v + clamp(to - v, -amount, amount);
const vector = (x, y, z) => new T.Vector3(x, y, z);

function travel(b, t) {
  b.x += b.vx * t;
  b.y += (b.vy - G * t * .5) * t;
  b.z += b.vz * t;
  b.vy -= G * t;
}
function groundTime(b, y = TOP + R) {
  const u = b.vy * b.vy + 2 * G * (b.y - y);
  return u < 0 ? Infinity : (b.vy + sqrt(u)) / G;
}
function bounce(b) {
  b.y = TOP + R;
  b.vy *= -REBOUND;
  b.vx *= FRICTION;
  b.vz *= FRICTION;
}

// Solve a serve through two successive table contacts. For every other
// shot, the bounce depth and pace determine the launch angle. After launch
// the ball is free and no longer follows a moving paddle or a scripted path.
function launch(b, side, target, pace, depth, serving) {
  const h = b.y - (TOP + R);
  let duration, landing;
  if (serving) {
    landing = .836 * side;
    const ratio = (abs(landing) + .875) / (abs(landing - b.z) * FRICTION);
    duration = sqrt(2 * REBOUND * h / (G * (ratio - REBOUND)));
  } else {
    landing = -depth * side;
    duration = abs(landing - b.z) / pace;
  }
  const fraction = (landing - b.z) / (-side * CONTACT - b.z);
  const exactX = mix(b.x, target, fraction);
  b.vx = (clamp(exactX, -.707, .707) - b.x) / duration;
  b.vy = G * .5 * duration - h / duration;
  b.vz = (landing - b.z) / duration;
}

// This projection is used by both players. It also supplies the guide on
// the table, so the displayed landing point includes both service bounces.
function forecast(ball, side, serving, now) {
  const b = { ...ball };
  for (let i = serving ? 2 : 1; i; --i) {
    const t = groundTime(b);
    now += t;
    travel(b, t);
    bounce(b);
  }
  const landing = { x: b.x, z: b.z, at: now };
  const dt = (side * CONTACT - b.z) / b.vz;
  travel(b, dt);
  return { side, landing, at: now + dt, x: b.x, y: b.y, z: b.z,
    vx: b.vx, vy: b.vy, vz: b.vz };
}

// One indexed batch for the handle, wooden core, edge tape and rubber.
function paddleGeometry() {
  const xyz = [], rgb = [], faces = [];
  function layer(axis, color, cross, n) {
    const c = new T.Color(color);
    let prev = -1;
    for (const [h, r, s] of cross) {
      const start = xyz.length / 3;
      for (let j = 0; j < n; ++j) {
        const a = 2 * PI * j / n, p = cos(a) * r, q = sin(a) * s;
        if (axis === 'X') xyz.push(h, p, q);
        else xyz.push(p, q, h);
        rgb.push(c.r, c.g, c.b);
        if (prev >= 0) {
          const k = (j + 1) % n;
          faces.push(prev+j, prev+k, start+j, prev+k, start+k, start+j);
        }
      }
      prev = start;
    }
  }
  layer('X', 0xe7b276, [[-.004, .078, .09], [.004, .078, .09]], 32);
  for (const s of [-1, 1]) {
    const rows = [[.0038, .078, .09], [.0079, .077, .089], [.008, .075, .087], [.008, 0, 0]];
    if (s < 0) { for (const r of rows) r[0] *= -1; rows.reverse(); }
    layer('X', s === 1 ? 0xd82530 : 0x1b2434, rows, 32);
  }
  layer('Z', 0xc7864a, [[.058,.014,.021],[.085,.014,.017],[.108,.012,.014],
    [.169,.013,.015],[.181,.016,.018],[.187,.014,.017],[.187,0,0]], 12);
  layer('Z', 0x183659, [[.086,.0144,.0175],[.099,.0137,.0162]], 12);
  layer('Z', 0x204368, [[.172,.0146,.0166],[.18,.0166,.0184]], 12);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}

function equipment(group, players) {
  const geometries = new Set(), materials = new Set();
  function mesh(name, geometry, material) {
    geometries.add(geometry);
    materials.add(material);
    const o = new T.Mesh(geometry, material);
    o.name = name;
    group.add(o);
    return o;
  }
  function flat(color, alpha, onTop = false) {
    return new T.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false,
      depthTest: !onTop, side: T.DoubleSide, toneMapped: false });
  }
  function disc(name, inner, color, opacity) {
    const obj = mesh(name, new T.RingGeometry(inner, 1, 40), flat(color, opacity));
    obj.rotation.x = -PI * .5;
    return obj;
  }
  const blade = paddleGeometry(), rubber = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78 });
  for (const p of players) {
    p.paddle = mesh(p.side === NEAR ? 'near-paddle' : 'far-paddle', blade, rubber);
    p.paddle.castShadow = true;
    attachPaddle(p.person, p.paddle);
    p.shadow = disc('stance-shadow', 0, 0x172134, .17);
    p.shadow.scale.set(.374, .187, 1);
  }
  const ball = mesh('match-ball', new T.SphereGeometry(R, 20, 12),
    new T.MeshStandardMaterial({ color: 0xffb32a, emissive: 0xf77a05, emissiveIntensity: .56 }));
  const glow = mesh('ball-halo', new T.RingGeometry(.023, .031, 32), flat(0xfff4ae, .86, true));
  glow.renderOrder = 9;
  const trail = mesh('ball-streak', new T.CylinderGeometry(.013, .0005, 1, 10), flat(0xffcd57, .55));
  const shadow = disc('ball-shadow', 0, 0x082342, .39);
  const aim = disc('bounce-guide', .875, 0xffde71, .92);
  const dot = disc('bounce-centre', .72, 0xfff4ca, .98);
  const ripple = disc('table-contact', .904, 0xf5fcff, .95);
  const direction = vector(), up = vector(0, 1, 0);
  let lastBounce = -9;
  function splash(b, clock) {
    ripple.position.set(b.x, TOP + .007, b.z);
    lastBounce = clock;
  }
  function draw(b, goal, clock, live, camera) {
    ball.position.set(b.x, b.y, b.z);
    glow.position.copy(ball.position);
    glow.quaternion.copy(camera.quaternion);
    const near = goal?.side === NEAR, dt = goal ? goal.at - clock : 0;
    const ready = near && dt < PREP;
    const pulse = ready ? 1.24 + .076 * sin(clock * 27) : 1;
    glow.scale.setScalar((1.1 - .162 * b.z) * pulse);
    glow.material.color.setHex(ready ? 0x82ffdc : 0xfff4ae);
    glow.visible = live;
    if (live) {
      direction.set(b.vx, b.vy, b.vz);
      const distance = clamp(direction.length() * .026, .032, .185);
      direction.normalize();
      trail.position.copy(ball.position).addScaledVector(direction, -.5 * distance);
      trail.quaternion.setFromUnitVectors(up, direction);
      trail.scale.y = distance;
    }
    trail.visible = live;
    const onTable = abs(b.x) < HALF_W && abs(b.z) < HALF_L;
    shadow.position.set(b.x, onTable ? TOP+.005 : .014, b.z);
    const size = .028 + .034 * clamp(b.y - shadow.position.y);
    shadow.scale.set(size, size, 1);
    shadow.material.opacity = onTable ? .49 - .56 * (b.y - TOP) : .22;
    aim.visible = dot.visible = !!goal && goal.landing.at > clock;
    if (aim.visible) {
      aim.position.set(goal.landing.x, TOP + .007, goal.landing.z);
      dot.position.copy(aim.position);
      aim.material.color.setHex(near ? 0xffce53 : 0x6fe2ec);
      const radius = min(.067 + .162 * min(.55, goal.landing.at - clock), HALF_W - abs(goal.landing.x) - .004);
      aim.scale.set(radius, radius, 1);
      dot.scale.set(.029, .029, 1);
    }
    const age = (clock - lastBounce) / .235;
    ripple.visible = age < 1;
    if (ripple.visible) {
      const size = .032 + age * .148;
      ripple.material.opacity = 1 - age;
      ripple.scale.set(size, size, 1);
    }
    for (const p of players) p.shadow.position.set(p.x, .012, p.side * STANCE);
  }
  return { splash, draw, release() {
    for (const p of players) p.paddle.removeFromParent();
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
  }};
}

function player(person, side) {
  return { person, side, x: 0, vx: 0, phase: 0, swing: null, flip: 1,
    racket: { x: .204, y: 1.07, z: -.51, lean: 0, step: 0, side: 1,
      strike: 0, toss: 0, gaze: 0, pitch: -.1 } };
}
function move(p, speed, acceleration, dt, limits = 1.10) {
  p.vx = approach(p.vx, speed, acceleration * dt);
  const x = clamp(p.x + p.vx * dt, -limits, limits);
  p.phase += (x - p.x) * p.side * 11;
  p.x = x;
}
function swingAt(p, now, at, target, input, quality) {
  p.swing = { start: now, at, target, input, quality, used: false,
    flip: 0, local: null };
}

// A legal strike puts the face just behind the ball. Contact offsets are
// capped at a reachable width. A ball beyond the edge of the rubber misses.
function contact(p, target) {
  const offset = (target.x - p.x) * p.side;
  const x = clamp(offset, -.329, .566), y = clamp(target.y, .887, 1.24);
  const z = clamp(target.z * p.side - STANCE + .028, -.651, -.386);
  const miss = ((x - offset) / .101) ** 2 + ((y - target.y) / .092) ** 2;
  return { x, y, z, hit: miss <= 1 && abs(z - target.z * p.side + STANCE - .028) < .035 };
}

function posePlayer(p, b, forecast, t, time, onServe) {
  const r = p.racket, sw = p.swing;
  const incoming = forecast?.side === p.side;
  const prep = incoming ? ease((.63 - (forecast.at - t)) / .39) : 0;
  const hold = onServe ? (sw ? 1 - ease((t - sw.start) / .167) : 1) : 0;
  let x = .232, y = 1.11, z = -.452, strike = 0;
  if (incoming) {
    const anticipated = contact(p, forecast);
    x = mix(x, anticipated.x + p.flip * .055, prep);
    y = mix(y, anticipated.y + .027, prep);
    z -= .031 * prep;
  }
  if (sw) {
    const delta = t - sw.at, span = sw.at - sw.start;
    const forward = ease(1 + delta / max(.013, min(.122, span)));
    const draw = ease((t - sw.start) / max(.001, min(.084, span * .52)));
    const follow = ease(delta / .116);
    const recover = ease((delta - .105) / .20);
    strike = (follow - draw * (1 - forward)) * (1 - recover);
    const loc = sw.local || contact(p, sw.target);
    const a = (1 - recover) * draw;
    const flip = sw.flip || p.flip;
    x = mix(x, loc.x + flip * (.113 * (1 - forward) - .212 * follow), a);
    y = mix(y, loc.y - .073 * (1 - forward) + .239 * follow, a);
    z = mix(z, loc.z + .222 * (1 - forward) - .078 * follow, a);
  }
  r.x = x;
  r.y = y;
  r.z = z;
  r.strike = strike;
  r.side = p.flip;
  r.step = clamp(p.vx * p.side / 2.3, -1, 1);
  r.toss = hold;
  r.lean = clamp((x - .1) / .43, -1, 1);
  r.gaze = clamp(-Math.atan2(p.side * (b.x - p.x), max(.54, STANCE - p.side * b.z)), -.58, .58);
  r.pitch = clamp(Math.atan2(b.y - 1.458, max(.97, STANCE - p.side * b.z)), -.39, .14);
  p.person.root.position.set(p.x, 0, p.side * STANCE);
  p.person.pose({ time, phase: p.phase, racket: r });
}

/** One indoor race to five. Input is supplied by the host, including the
 * edge from a pointer click. No timers or keyboard handlers outlive a match. */
export function createPingPong({ scene, hero, center = [-3.2, 0], camera, fx = () => {} }) {
  const [cx, cz] = center;
  const group = new T.Group();
  group.name = 'table-tennis';
  group.position.set(cx, 0, cz);
  scene.add(group);
  const originalParent = hero.root.parent, visible = hero.root.visible, saved = [];
  hero.root.traverse(o => {
    if (o === hero.root || o.isBone) saved.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
  });
  const us = player(hero, NEAR);
  const them = player(createPerson({ variant: 7, outfit: 1 }), FAR);
  const players = [us, them];
  for (const p of players) {
    const root = p.person.root;
    group.add(root);
    root.visible = true;
    root.rotation.set(0, p === us ? 0 : PI, 0);
    root.scale.setScalar(1);
  }
  const gear = equipment(group, players);
  const b = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0 };
  let score = 0, other = 0, server = us, rally = 0;
  let state = 'wait', since = 0, now = 0, rest = 0, goal = null;
  let serviceBounce = false, receiverBounce = false, crossedNet = false;
  let reactAt = 0, aimOffset = 0, botSpeed = 2, botGuess = 0;
  let right = 0, lastJump = false, lastHeld = false, removed = false;
  let message = '', until = 0, seed = 1904;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function note(text, seconds) { message = text; until = now + seconds; }
  function phase(name) { state = name; since = now; }
  function waitForServe() {
    phase('wait');
    server = Math.floor((score + other) / 2) % 2 ? them : us;
    us.swing = them.swing = null;
    rally = 0;
    until = 0;
  }
  function toss() {
    phase('toss');
    const side = server.side;
    const target = { x: server.x + .213 * side, y: 1.061, z: CONTACT * side };
    swingAt(server, now, now + TOSS, target, right, 1);
    server.swing.flip = 1;
    server.vx = 0;
  }
  function heldBall() {
    const s = server.side, f = state === 'toss' ? clamp((now - since) / TOSS) : 0;
    // Start on the open palm, just in front of the free wrist in tableArm.
    b.x = server.x + s * mix(-.215, .213, f);
    b.y = mix(1.138, 1.061, f) + .5 * G * TOSS * TOSS * f * (1-f);
    b.z = s * mix(STANCE - .563, CONTACT, f);
    b.vx = b.vy = b.vz = 0;
  }
  function point(side, text) {
    if (side === NEAR) score++;
    else other++;
    goal = null;
    phase('point');
    note(text, .97);
    fx(side === NEAR ? 'score' : 'miss');
  }

  function returnBall(p, serving = false) {
    const sw = p.swing, human = p === us, s = p.side;
    const c = sw.local = contact(p, b);
    sw.used = true;
    if (!serving && !c.hit) return;
    fx('bat');
    ++rally;
    const quality = sw.quality;
    let target, pace;
    const depth = .675 + random() * .21;
    // A held direction sends the ball down that wing. Without it, the
    // natural angle of the forehand or backhand sends a cross-court drive.
    if (human) {
      target = abs(sw.input) > .1 ? sw.input * (serving ? .61 : .725 + .205 * quality)
        : serving ? -.21 : (c.x < .066 ? 1 : -1) * (.535 + .198 * quality);
      pace = 4.02 + .99 * quality + min(.48, .075 * rally);
      if (!serving) note(quality > .85 ? '好球！' : '已回球', .33);
    } else {
      const dir = random() > .5 ? 1 : -1;
      const help = clamp((other - score) * .25);
      if (serving || rally === 2) target = .096 + dir * (.192 + random() * .16);
      else {
        const wing = abs(us.x) > .26 && random() > .3 ? -Math.sign(us.x) : dir;
        target = clamp(.064 + wing * (.494 + .256 * random() - .158 * help), us.x - .855, us.x + 1.05);
      }
      pace = 3.903 + random() * .43 + min(.62, rally * .075) - help * .22;
    }
    launch(b, s, target, pace, depth, serving);
    goal = forecast(b, -s, serving, now);
    serviceBounce = serving;
    receiverBounce = crossedNet = false;
    phase('live');
    if (human) {
      // No teleports or forced losing shots. The opponent must react and
      // cover the distance, and tires after a sustained exchange.
      const fatigue = clamp((rally - 1) / 6), lead = clamp((score - other) / 4, -1, 1);
      reactAt = now + .179 + .095 * random() + .169 * fatigue - .025 * lead;
      aimOffset = (random() - .5) * (.126 + .246 * fatigue);
      botSpeed = 2.03 + .158 * lead - .79 * fatigue;
      botGuess = serving ? 0 : .54 * (random() > .5 ? 1 : -1);
    }
  }
  function press() {
    if (state === 'wait' && server === us) { toss(); return; }
    if (state !== 'live' || goal.side !== NEAR || (us.swing && now < us.swing.at + .082)) return;
    const eta = goal.at - now;
    if (eta > PREP) {
      swingAt(us, now, now + .094, { x: us.x + .19, y: 1.07, z: CONTACT }, 0, 0);
      us.swing.used = true;
      note('早了，等球落台', .26);
      return;
    }
    if (eta < -LATE) { note('慢了一点', .28); return; }
    const wait = max(eta, .024);
    const target = { ...goal };
    if (wait > eta) travel(target, wait - eta);
    swingAt(us, now, now + wait, target, right, clamp(1 - abs(eta - .148) / .266, .27, 1));
    until = 0;
  }
  function prepare(dt) {
    const ready = state === 'wait' && server === us;
    const canMove = state !== 'done' && state !== 'point' && !(state === 'toss' && server === us);
    const velocity = canMove ? 2.64 * right : clamp(-us.x * 9, -1.9, 1.9);
    if (!(state === 'toss' && server === us)) move(us, velocity, 28, dt, ready ? .473 : 1.09);
    const tracking = goal?.side === FAR;
    let cpuV = clamp((.07 - them.x) * 4.5, -1.25, 1.25);
    if (tracking) {
      const to = goal.x + .117 + aimOffset;
      cpuV = now < reactAt ? botGuess : clamp((to - them.x) * 13, -botSpeed, botSpeed);
      if (goal.at - now <= .228 && (!them.swing || now > them.swing.at + .205)) {
        swingAt(them, now, goal.at, goal, 0, 1);
      }
    }
    if (!(state === 'toss' && server === them)) move(them, cpuV, 14.4, dt);
    for (const p of players) {
      const sw = p.swing;
      if (sw && now > sw.at + .305) p.swing = null;
      const tar = p.swing?.target || (goal?.side === p.side && goal.at - now < .54 ? goal : null);
      let face = tar && (tar.x - p.x - p.vx * .059) * p.side < .066 ? -1 : 1;
      if (p.swing && sw.at - now < .094) {
        if (!sw.flip) sw.flip = face;
        face = sw.flip;
      }
      p.flip = approach(p.flip, face, 25 * dt);
    }
  }

  // Analytic event times inside a fixed simulation tick prevent fast balls
  // from tunnelling through the net, tabletop or the active paddle plane.
  function liveStep(dt) {
    const side = goal.side, p = side === NEAR ? us : them;
    const sw = p.swing;
    let event = '', t = dt;
    if (!crossedNet && -b.z / b.vz <= t) {
      event = 'net';
      t = max(0, -b.z / b.vz);
    }
    const floor = groundTime(b);
    if (floor >= 0 && floor <= t) { event = 'table'; t = floor; }
    if (receiverBounce && sw && !sw.used && sw.at - now <= t) {
      event = 'paddle'; t = max(0, sw.at - now);
    }
    const past = (side * 1.937 - b.z) / b.vz;
    if (past <= t) { event = 'past'; t = max(0, past); }
    travel(b, t);
    now += t;
    if (event === 'net') {
      crossedNet = true;
      if (abs(b.x) <= .915 + R && b.y <= NET + R) {
        b.vz *= -.16;
        b.vy *= .25;
        point(side, side === NEAR ? '对方触网' : '回球触网');
      }
    } else if (event === 'table') {
      const valid = abs(b.x) <= HALF_W + .01 && abs(b.z) <= HALF_L + .01;
      if (receiverBounce) {
        point(-side, side === NEAR ? '没接住，早点挥拍' : '对方没接住');
      } else if (!valid || (serviceBounce ? b.z * side >= 0 : b.z * side <= 0)) {
        point(side, side === NEAR ? '对方回球出界' : '回球出界');
      } else {
        if (serviceBounce) serviceBounce = false;
        else receiverBounce = true;
        bounce(b);
        gear.splash(b, now);
        fx('bounce');
      }
    } else if (event === 'paddle') {
      returnBall(p);
    } else if (event === 'past') {
      const out = !receiverBounce;
      const off = abs((goal.x - us.x) - .117) > .544;
      const hint = off ? '先用 A / D 移到球前' : '落台时按空格挥拍';
      point(out ? side : -side, out ? '球出台了' : side === NEAR ? hint : '对方没接住');
    }
    if (dt > t && state === 'live') liveStep(dt - t);
    else now += dt - t;
  }
  function tick(dt) {
    prepare(dt);
    if (state === 'live') { liveStep(dt); return; }
    now += dt;
    const elapsed = now - since;
    if (state === 'wait' || state === 'toss') {
      if (state === 'wait' && server === them && elapsed >= .842) toss();
      heldBall();
      if (state === 'toss' && now - since >= TOSS) {
        server.swing.at = now;
        returnBall(server, true);
      }
    } else if (state === 'point') {
      travel(b, dt);
      if (b.y < R) {
        b.y = R;
        b.vy *= -.43;
        b.vx *= .53;
        b.vz *= .53;
      }
      if (elapsed >= .994) {
        if (score === 5 || other === 5) phase('done');
        else waitForServe();
      }
    }
  }
  function render(time) {
    for (const p of players) {
      posePlayer(p, b, goal, now, time, (state === 'wait' || state === 'toss') && server === p);
    }
    const fov = clamp(360 / PI * Math.atan(.508 / camera.aspect), 41, 74);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(cx + .382 + .27 * us.x, 2.647, cz + 3.98);
    camera.lookAt(cx + .076 * us.x, .728, cz + .166);
    gear.draw(b, goal, now, state === 'live', camera);
  }
  function update(dt, time, input = {}) {
    if (removed) return;
    right = clamp(input.right || 0, -1, 1);
    if ((input.jump && !lastJump) || (input.jumpHeld && !lastHeld)) press();
    lastJump = !!input.jump;
    lastHeld = !!input.jumpHeld;
    rest += clamp(dt, 0, .33);
    while (rest >= DT - 1e-9) { tick(DT); rest -= DT; }
    render(time ?? now);
  }
  function tip() {
    if (state === 'done') return score > other ? '比赛胜利' : '再来一局吧';
    if (state === 'point' || now < until) return message;
    if (state === 'wait') return server === us ? '空格 / 单击发球' : '对方发球，准备接球';
    if (state === 'toss') return server === us ? '抛球发球' : '看准落点';
    if (goal.side === FAR) return 'A / D 走位，准备接球';
    if (us.swing && !us.swing.used) return '准备击球';
    if (goal.at - now < -LATE) return '慢了一点';
    const offset = goal.x - us.x;
    if (offset < -.339) return 'A 向左移';
    if (offset > .576) return 'D 向右移';
    return goal.at - now <= PREP ? '挥拍！空格 / 单击' : '盯住落点';
  }
  function hud() {
    return { us: score, them: other, tip: tip(), done: state === 'done', won: score === 5 };
  }
  function dispose() {
    if (removed) return;
    removed = true;
    gear.release();
    them.person.root.children[0].skeleton.dispose();
    group.removeFromParent();
    hero.root.removeFromParent();
    if (originalParent) originalParent.add(hero.root);
    for (const [o, pos, rot, scale] of saved) {
      o.position.copy(pos);
      o.quaternion.copy(rot);
      o.scale.copy(scale);
    }
    hero.root.visible = visible;
    hero.root.updateMatrixWorld(true);
  }
  heldBall();
  render(0);
  return { update, hud, dispose };
}
