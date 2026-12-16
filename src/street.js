// The school gate opens on Xueyuan Street. All facade helpers face local +Z.
import * as T from 'three';

const PI = Math.PI, HALF = PI / 2, TAU = PI * 2;
const INK = '#223b48', MILK = '#fff1cc';
const SANS = '"Microsoft YaHei", "PingFang SC", sans-serif';
const BRUSH = '"STXingkai", "华文行楷", "KaiTi", "STKaiti", serif';
const BLOCK = '"FZYaoTi", "SimHei", "Microsoft YaHei", sans-serif';
const NUMBER = '"Bahnschrift", "Arial Narrow", sans-serif';

// Each shop gets its own lettering, color scheme, small seal and fascia material.
// The labels and illustrations are specific to this little fictional neighborhood.
export const SHOPS = [
  ['糖油坨坨', '现 炸  ·  热 卖', '#b52b1b', '#fff4cc', '#ffbc41', 0],
  ['紫苏桃姜', '手 作 凉 果', '#f4bd9e', '#883740', '#b63a58', 1],
  ['巷尾·凉面', '一 碗 老 味 道', '#dcd795', '#264f45', '#d63b27', 2],
  ['炭火炸串', '趁 热 恰', '#242f34', '#fbbb4d', '#e1442d', 0],
  ['湘味米粉', '圆 粉  ·  扁 粉', '#af392e', '#fff6d9', '#eea23d', 1],
  ['一块豆花', '手 磨 石 膏 豆 花', '#f9e4b9', '#26474e', '#dc482a', 0],
  ['桥边文具', 'PAPER + PEN', '#296783', '#fff4cd', '#f1a43e', 2],
  ['柠檬茶铺', 'LEMON TEA', '#f6d24c', '#264a41', '#1f6b54', 1],
  ['铁板苕皮', '加 点 萝 卜 干', '#8e3126', '#f6d691', '#f2934b', 0],
  ['壹 玖 零 肆', '南 门 书 店', '#225752', '#fcf4da', '#e29b4b', 2],
  ['朝夕便利', 'OPEN 24 HOURS', '#14746f', '#fff4d6', '#ef7731', 1],
  ['贺记卤肉卷', '现 切 现 卷', '#eeaa30', '#fff1dd', '#a83524', 1],
  ['复印照相', '快 速 取 件', '#b92d26', '#fef2db', '#d9bb62', 2],
  ['拌粉大王', '猪 油 拌 粉', '#bd4d2d', '#f9e8c6', '#ffb33d', 1],
  ['冰甜酒', '小 钵 子', '#f1ebe0', '#156369', '#c94628', 0],
  ['东塘修车', 'BIKE SHOP', '#25516c', '#f7d338', '#ee8233', 1],
  ['香酥鸡排', '鲜 炸 热 卖', '#ede4c8', '#b34025', '#789935', 1],
  ['晴天花店', 'SUNDAY', '#f7d9ba', '#913b4c', '#3a7468', 2],
  ['街角面包房', 'FRESH BREAD', '#bd5f36', '#fff0d6', '#f4b53f', 1],
  ['印象图文', '快 印  ·  装 订', '#335372', '#f5efe3', '#f88043', 2],
];

function canvas(w, h, fn) {
  return (c, width, height) => {
    c.save(); c.scale(width / w, height / h);
    fn(c);
    c.restore();
  };
}
function flat(c, x, y, w, h, color) {
  c.fillStyle = color; c.fillRect(x, y, w, h);
}
function dot(c, x, y, r, color) {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function poly(c, color, ...points) {
  c.beginPath(); c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath(); c.fillStyle = color; c.fill();
}
function type(c, str, x, y, size, color, font = SANS, weight = 800, max = 999) {
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px ' + font;
  c.fillText(str, x, y, max);
}
function letters(c, str, x, y, width, size, color, font) {
  const chars = [...str.replaceAll(' ', '')];
  const step = width / chars.length;
  chars.forEach((char, j) => type(c, char, x + (j + .5) * step, y, size, color, font, 900, step));
}
function skewer(c, x, y, scale) {
  c.save(); c.translate(x, y); c.scale(scale, scale); c.rotate(.37);
  flat(c, -4, -73, 8, 182, '#f6e2ad');
  for (let i = 0; i < 7; i++) {
    const t = 54 - 22 * i;
    dot(c, 0, t, 14, '#74291d'); dot(c, -1, t - 1, 12, '#c24b16');
    dot(c, -2, t - 3, 10, '#f98b1f'); dot(c, -5, t - 7, 3, '#ffdf88');
  }
  c.restore();
}
const shopArt = SHOPS.map(([name, tag, bg, ink, accent, style], i) => canvas(820, 146, c => {
  flat(c, 0, 0, 820, 146, bg);
  if (style === 0) {
    for (let j = 0; j < 25; j++) flat(c, j * 34, 0, 2, 146, '#21150920');
    for (const y of [5, 139]) flat(c, 6, y, 808, 2, ink);
    dot(c, 80, 73, 51, accent); dot(c, 80, 73, 47, bg); dot(c, 80, 73, 43, accent);
    if (i === 0) skewer(c, 81, 73, .45);
    else type(c, '湘', 80, 77, 67, bg, BRUSH);
    letters(c, name, 157, 80, 490, 116, '#2a1b123b', BRUSH);
    letters(c, name, 154, 77, 490, 116, ink, BRUSH);
    flat(c, 670, 40, 2, 66, accent);
    type(c, tag, 741, 63, 21, ink, SANS, 700, 114);
    type(c, 'CHANGSHA', 741, 92, 17, accent, NUMBER, 900, 114);
  } else if (style === 1) {
    flat(c, 0, 0, 114, 146, accent);
    flat(c, 12, 12, 90, 122, bg);
    flat(c, 15, 15, 84, 116, accent);
    type(c, i % 2 ? '老' : '新', 57, 45, 48, '#fff4d7', BLOCK);
    type(c, i % 2 ? '店' : '鲜', 57, 101, 48, '#fff4d7', BLOCK);
    letters(c, name, 148, 77, 506, 99, ink, SANS);
    type(c, tag, 733, 71, 23, ink, SANS, 700, 125);
    for (const y of [43, 95]) flat(c, 674, y, 118, 3, ink);
  } else {
    flat(c, 0, 0, 820, 12, accent); flat(c, 0, 132, 820, 14, accent);
    letters(c, name, 70, 65, 680, 77, ink, BLOCK);
    type(c, tag, 410, 116, 18, ink, NUMBER);
    for (const x of [31, 787]) dot(c, x, 72, 9, ink);
  }
}));

// Illustrations double as landmarks from the road and from the food stalls.
const skyline = canvas(480, 480, c => {
  flat(c, 0, 0, 480, 480, '#397c80');
  for (let j = 0; j < 14; j++) {
    poly(c, '#418488', 340, 289, 62 * j - 367, 0, 62 * j - 334, 0);
  }
  dot(c, 332, 210, 101, '#ff8952');
  for (let j = 0; j < 4; j++) {
    const y = 206 + j * 18;
    flat(c, 221, y, 228, j * 2 + 2, '#397c80');
  }
  type(c, 'C H A N G S H A', 238, 49, 21, MILK, NUMBER);
  type(c, '長', 144, 182, 208, MILK, BRUSH); type(c, '沙', 305, 190, 211, MILK, BRUSH);
  poly(c, '#3b6362', 0, 270, 109, 310, 175, 302, 239, 337, 370, 315, 480, 274, 480, 423, 0, 423);
  for (const [x, w, h] of [[0, 33, 61], [35, 51, 89], [90, 31, 56], [139, 37, 73],
    [280, 33, 91], [317, 31, 116], [353, 30, 81], [404, 38, 67], [451, 29, 111]]) {
    flat(c, x, 392 - h, w, h, INK);
    for (let y = 380 - h; y < 371; y += 13) if (y > 403 - h) flat(c, x + 6, y, w / 2, 4, '#71978b');
  }
  flat(c, 0, 380, 480, 110, INK);
  for (let i = 0; i < 6; i++) {
    const w = i % 2 ? 97 : 64;
    flat(c, 0, 287 + i * 13, w, 3, '#ded9ad');
  }
  poly(c, '#e8cd84', 0, 341, 480, 345, 480, 352, 0, 352);
  for (const x of [89, 365]) {
    flat(c, x, 296, 6, 95, '#e8cd84');
    for (const dx of [-63, -41, -21, 21, 41, 63]) poly(c, '#e8cd84', x + 3, 301, x + dx, 346, x + dx + 3, 346);
  }
  type(c, '南  门  口    /    N A N M E N K O U', 240, 419, 17, MILK, SANS, 700);
  flat(c, 87, 446, 306, 2, MILK);
});
const heroMenu = canvas(190, 272, c => {
  flat(c, 0, 0, 190, 272, '#f9d895');
  flat(c, 6, 6, 178, 260, '#bd3421'); flat(c, 9, 9, 172, 254, '#fbe8b4');
  type(c, '老长沙', 95, 42, 39, '#933020', BRUSH);
  dot(c, 94, 125, 57, '#ec9b27'); skewer(c, 99, 125, .59);
  type(c, '香脆糖油坨坨', 95, 202, 22, '#933020');
  flat(c, 10, 222, 170, 40, '#b7311c');
  type(c, '伍 元 一 串', 95, 244, 24, MILK);
});
const acFront = canvas(160, 100, c => {
  flat(c, 0, 0, 160, 100, '#d7d7c8');
  for (let i = 0; i < 9; i++) dot(c, 54, 50, 44 - i * 4, i % 2 ? '#576566' : '#acb8ae');
  for (let i = 0; i < 12; i++) {
    c.save(); c.translate(54, 50); c.rotate(i * PI / 6);
    flat(c, 0, 0, 2, 44, '#c7cbbb'); c.restore();
  }
  dot(c, 54, 50, 11, '#748787');
  flat(c, 111, 18, 36, 5, '#48747c');
  for (let i = 0; i < 5; i++) flat(c, 117, 61 + 5 * i, 30, 2, '#98a4a3');
});

const windowArt = ['#587989', '#305362', '#b88c64', '#568282'].map((tint, i) => canvas(312, 194, c => {
  const g = c.createLinearGradient(32, 0, 143, 192);
  g.addColorStop(0, i === 2 ? '#845744' : '#263d4c'); g.addColorStop(.6, tint);
  g.addColorStop(1, i === 2 ? '#ffe399' : '#8faeb2');
  flat(c, 0, 0, 312, 194, g);
  if (i === 3 || i === 2) {
    for (let j = 0; j < 14; j++) flat(c, 7 + j * 11, 8, 7, 179, i === 2 ? '#f0cc8c88' : '#daa87160');
  } else {
    poly(c, '#c8e0db25', 223, 0, 296, 0, 137, 194, 64, 194);
    poly(c, '#deeceb24', 301, 0, 312, 0, 171, 194, 149, 194);
    if (i === 0) flat(c, 10, 8, 290, 49, '#e4d7b858');
  }
  flat(c, 0, 0, 312, 20, '#142c435c');
  for (const x of [0, 151, 306]) {
    flat(c, x, 0, 7, 194, '#354857'); flat(c, x, 0, 4, 194, '#bdc8bc');
  }
  for (const y of [0, 46, 188]) {
    flat(c, 0, y, 312, 6, '#293f48'); flat(c, 0, y, 312, 4, '#b9c0b3');
  }
}));
const shutter = canvas(320, 217, c => {
  const wash = c.createLinearGradient(0, 0, 0, 217);
  wash.addColorStop(0, '#455561'); wash.addColorStop(.28, '#98a1a1'); wash.addColorStop(.8, '#a5a594'); wash.addColorStop(1, '#655d57');
  flat(c, 0, 0, 320, 217, wash);
  for (let j = 0; j < 26; j++) {
    flat(c, 0, 8 * j, 320, 2, '#1b283338'); flat(c, 0, 8 * j + 2, 320, 1, '#e5e1cb66');
  }
  flat(c, 0, 208, 320, 9, '#4a5559'); flat(c, 137, 207, 48, 4, '#d6d4c7');
  flat(c, 154, 198, 13, 17, '#343f4b');
});


const manhole = canvas(160, 160, c => {
  dot(c, 80, 80, 79, '#35434b'); dot(c, 80, 80, 74, '#737878'); dot(c, 80, 80, 69, '#36444c');
  dot(c, 80, 80, 66, '#5c6365');
  for (let i = 0; i < 27; i++) {
    c.save(); c.translate(80, 80); c.rotate(i * TAU / 27);
    flat(c, -2, -61, 4, 19, '#39464c'); c.restore();
  }
  type(c, '排水', 80, 80, 25, '#313c42');
});
const roadArt = (name, latin, fg, bg) => canvas(410, 123, c => {
  flat(c, 0, 0, 410, 123, fg); flat(c, 5, 5, 400, 113, bg);
  type(c, name, 205, 51, 65, fg, SANS, 700, 290);
  type(c, latin, 205, 97, 24, fg, NUMBER);
  for (const [x, char, code] of [[33, '东', 'E'], [377, '西', 'W']]) {
    type(c, char, x, 48, 28, fg); type(c, code, x, 91, 21, fg, NUMBER);
  }
});
const xueyuan = roadArt('学 院 街', 'XUEYUAN JIE', '#fffbea', '#2567a1');
const alleyMouth = side => side < 0 ? 13.2 : 17.2;
const stallLevel = 35.35;
export const shopDoors = [];

// New paving, single-arm lamps and plate positions from the June 2026 uphill view:
// https://k.sina.com.cn/article_5787187353_v158f17899020024ke4.html
function alleyPaint(k) {
  const {patch} = k;
  const random = () => {seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;return seed / 4294967296;};
  let seed=1904;
  const mapCanvas=document.createElement('canvas');
  mapCanvas.width=mapCanvas.height=640;
  const c=mapCanvas.getContext('2d'), grained=c.createImageData(640,640);
  for(let n=0;n<grained.data.length;n+=4) {
    const g=143+(random()+random()-1)*29;
    grained.data[n]=g+2; grained.data[n+1]=g; grained.data[n+2]=g-1; grained.data[n+3]=255;
  }
  c.putImageData(grained,0,0);
  for (let i=0;i<80;i++){
    const x=random()*640,y=random()*640,r=8+random()*63;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,i%3?'#53483d14':'#d0b38714'); g.addColorStop(1,'#98735500');
    flat(c,x-r,y-r,r*2,r*2,g);
  }
  for (let i=0;i<12;i++) {
    const x=50+random()*540, y=50+random()*520;
    c.beginPath(); c.moveTo(x,y);
    for(let j=0;j<7;j++) c.lineTo(x+6*j+5*random(),y+4*j+7*random());
    c.lineWidth=.44+random()*.71;c.strokeStyle='#685f5c57';c.stroke();
  }
  const map=new T.CanvasTexture(mapCanvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  function pave(x1,z1,x2,z2){
    if (z1<11 && z2>11) {pave(x1,z1,x2,11);pave(x1,11,x2,z2);return;}
    const i=pos.length/3;
    for(const [x,z] of [[x1,z1],[x1,z2],[x2,z2],[x2,z1]]){
      pos.push(x,k.heightAt(x,z)+.017,z);uv.push(x*.135,z*.135);
    }
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  pave(-3.932,4.34,3.932,73);
  for(const s of [-1,1]){
    const z=alleyMouth(s)-3.2;
    pave(s<0?-94:3.932,z-2,s<0?-3.932:94,z+2);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const road=new T.Mesh(geo,new T.MeshLambertMaterial({map}));
  road.receiveShadow=true; road.name='登仁桥巷 · 旧路面';k.add(road);
  for(let i=0;i<11;i++) {
    const z=18.6+5*i;
    if (i===7)continue;
    patch(-.271,z,.085,1.63,i%3?'#a79a7c':'#9e9279',.025);
    for (let j=0;j<5;j++) patch(-.271+random()*.046-.023,z+random()*1.51-.755,.058,.019+random()*.123,'#95918b',.029,random()*.09);
  }
}
function roads(k, lights) {
  const { box, cyl, sign, circle, patch, tree } = k;
  // The two side streets meet the incline at slightly different heights.
  alleyPaint(k);
  for (const side of [-1,1]) {
    const mouth = alleyMouth(side), streetZ = mouth - 3.2;
    for (const edge of [-1,1]) {
      const z = streetZ + edge * 1.953;
      const gaps = [[5.2,42], [48,63], [71,94]];
      if (edge > 0 || side < 0) gaps.splice(1,2,[48,94]);
      for (const [a,b] of gaps) {
        const cx = side * (a + b) * .5;
        patch(cx, z, b - a, .111, '#676864', .025);
        for (let i = a + 2.5; i < b; i += 8.3) {
          patch(side * i, z, .58, .227, '#465051', .03);
          for (let j = -3; j <= 3; ++j) patch(side * (i + j * .076), z, .022, .204, '#81857e', .036);
        }
      }
    }
    for (const a of [14, 31, 58, 82]) {
      sign(a * side, .03, streetZ + .68 * Math.cos(a), .68, .68, manhole, {bg: null, res: 160, rx:-HALF});
    }
    // Shallow channels and grates run with the incline, outside the clear path.
    for (const w of [4.03,4.33]) patch(side * w, (mouth + 73) / 2, .09, 73 - mouth, '#8b877e', .014);
    patch(side * 4.18, (mouth + 73) / 2, .205, 73 - mouth, '#99998e', .012);
    for (const z of [mouth + .7,24,32,40,48,58,66]) {
      patch(side * 4.18, z, .235, .62, '#4e595c', .019);
      for (let j = -3; j <= 3; ++j) patch(side * 4.18, z + j * .08, .215, .025, '#a0a597', .026);
    }
    for (const z of [50.65,55.35]) patch(side * 50, z, 87.5, .16, '#909187', .012);
    for (const x of [42.8,47.2]) patch(side * x, (mouth + 73) / 2, .16, 73 - mouth, '#86887e', .018);
    for (const x of [18,55,79]) sign(side * x, .026, 52.6, .69, .69, manhole, {bg: null, res: 160, rx:-HALF});
    for (const z of [mouth + .56, 57.58, 69.88]) {
      const x = side * (4.8 + .115 * Math.cos(z));
      const h = z < 20 ? .57 : .43;
      cyl(x, h * .5, z, .13, .195, h, '#777c7e', 8);
      cyl(x, h - .085, z, .155, .165, .079, '#b8b5a8', 8);
      cyl(x, h, z, .119, .154, .079, '#96958e', 8);
      circle(x, z, .174, h);
    }
    for (const x of [16.43, 37.2, 56.1, 86.52]) {
      const z = streetZ - 2.92;
      patch(side * x, z, .81, .81, '#6a6953', .03);
      tree(side * x, z, 5.75, 1);
    }
    for (const x of [15, 34, 58, 82]) {
      const px = side * x;
      box(px, 3.74, mouth - .33, .085, .117, 1.51, '#455955');
      box(px, 3.68, mouth - 1.12, .45, .172, .56, '#354948');
      box(px, 3.568, mouth - 1.12, .36, .057, .47, '#ffedbf');
      lights.bulb(px,3.535,mouth - 1.12,1.48,.93);
      lights.pool(px,mouth - 1.69,5.2,4.13,.19);
    }
  }
  for (const z of [20.8, 29.7, 47.1, 67]) sign(-1.68, .028, z, .67, .67, manhole, { bg: null, res: 160, rx: -HALF });
  for (const [x,z] of [[-43.1,36.5],[46.92,27.3],[84,54.5],[-32,54.5]]) {
    patch(x,z,.95,.95,'#6a6953',.03);
    tree(x,z,5.85,1);
  }
  const roadZ = alleyMouth(1);
  box(7.35,4.627,roadZ-.24,2.22,.682,.084,'#435764');
  sign(7.35,4.627,roadZ-.291,2.161,.643,xueyuan,{ry:PI,res:420});
}

const trafficSigns=[0,1].map(i=>canvas(240,480,c=>{
  if (i===0) {
    dot(c,120,112,109,'#9f241c'); dot(c,120,112,91,'#195098');
    c.save(); c.translate(120,112); c.rotate(Math.PI/4);
    flat(c,-101,-9,202,18,'#b12e28');flat(c,-9,-101,18,202,'#b12e28'); c.restore();
    flat(c,0,226,240,93,'#494949'); flat(c,5,231,230,83,'#f3be35');
    type(c,'严管路段',120,275,51,'#312f29');
    flat(c,0,323,240,141,'#514c4e'); flat(c,6,329,228,129,'#f1f0e6');
    type(c,'黄兴后街',120,370,45,'#2e3033');
    type(c,'禁止停车',120,425,28,'#2e3033');
  } else {
    dot(c,120,105,103,'#b42621');dot(c,120,105,87,'#fbfaf0');type(c,'30',120,111,117,'#25272b',NUMBER);
    poly(c,'#393931',120,201,232,388,8,388); poly(c,'#facc27',120,222,212,376,28,376);
    for(const t of [-1,1]){
      const x=120+t*21;dot(c,x,282,11,INK);
      poly(c,INK,x-8,298,x+6,293,x+12,333,x+28,361,x+15,361,x,343,x-3,361,x-18,361,x-7,330);
      poly(c,INK,x-20,313,x-5,302,x+18,317,x+15,323,x-5,315,x-23,323);
    }
    flat(c,1,397,238,76,'#4f5052');flat(c,6,402,228,66,'#f1ede2');type(c,'学校路段',120,437,46,'#252b31');
  }
}));
function overhead(k, lights) {
  const {box,beam,cyl,circle,sign} = k;
  for(const [x,z,h] of [[-4.72,16.93,5.65],[-4.59,26.27,5.8],[-4.62,39.65,6.017],[-4.68,48.89,5.762],[-4.63,62.36,6.121],[-4.61,71.25,5.703]]) {
    k.level(z,()=>{
      cyl(x,h*.5,z,.046,.074,h,'#e6e5d8',9);
      cyl(x,.36,z,.082,.119,.727,'#a8adb0',8);
      const points=[[x,h-.285],[x+.42,h-.042],[x+.95,h+.169],[x+1.427,h+.192]];
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[u,v]=points[i];
        beam(a,b,z,u,v,z,.039,'#e7e7df',7);
      }
      const xx=x+1.495;
      cyl(xx,h+.267,z,.144,.361,.197,'#eaede6',14);
      cyl(xx,h+.144,z,.364,.386,.089,'#407aad',14);
      cyl(xx,h+.06,z,.37,.284,.099,'#e7e4d3',14);
      lights.bulb(xx,h-.009,z,1.73,.945);
      lights.pool(xx+.27,z,5.4,5.8,.206);
    });
    circle(x,z,.116,h);
  }
  for (const [x,z,n] of [[3.814,61.72,0],[3.96,55.75,1]]) {
    k.level(z,()=>{
      cyl(x,1.76,z,.046,.061,3.52,'#878d8d',9);
      cyl(x,.055,z,.128,.169,.111,'#626869',9);
      cyl(x,3.271,z+.053,.383,.383,.088,'#68757d',16,0,HALF);
      sign(x,2.825,z+.116,.86,1.72,trafficSigns[n],{bg:null,res:320});
      box(x,2.438,z+.046,.854,n===0?.85:.299,.09,'#777c7e');
    });
    circle(x,z,.131,3.75);
  }
}
const walls = ['#f1d9b2', '#b7cbc6', '#eecb96', '#ce8465', '#f1e2c4', '#cda88f', '#dba066', '#e4d7b9'];
const rails = ['#34626a', '#715949', '#436276', '#9d4c3c', '#617378', '#393f4b'];
const glass = ['#315266', '#386470', '#47788b', '#35585e'];

function compressor(k, x, y, z) {
  const { box, sign, beam } = k;
  box(x, y, z + .217, .926, .589, .425, '#b5b7aa');
  sign(x, y, z + .437, .899, .561, acFront, {res: 160});
  box(x, y - .33, z + .208, .989, .065, .405, '#61727c');
  beam(x + .38, y + .197, z + .11, x + .53, y + .423, z + .018, .043, '#a6a293');
}
function planter(k, x, y, z, r, lush = false) {
  const {cyl, ball} = k;
  cyl(x, y + .66 * r, z, r, .74 * r, 1.32 * r, '#ac5940', 8);
  cyl(x, y + 1.37 * r, z, 1.08 * r, 1.06 * r, .21 * r, '#cf7247', 8);
  for (let i = 0; i < (lush ? 6 : 3); i++) {
    const a = i * 2.39;
    ball(x + r * .67 * Math.cos(a), y + (1.85 + (i % 3) * .48) * r, z + .59 * r * Math.sin(a),
      .85 * r, (lush ? 1.38 : 1.09) * r, .86 * r, ['#477051', '#639343', '#96b44b'][i % 3]);
  }
}
function balcony(k, x, y, w, metal, accent, index) {
  const {box, beam, rand} = k;
  box(x, y + .14, .38, w, .23, .89, '#c2b9a6');
  box(x, y + .48, .754, w, .48, .129, accent);
  box(x, y + 1.2, .764, w + .035, .057, .065, metal);
  const n = Math.ceil(w / .55);
  for (let j = 0; j <= n; j++) box(x - w * .5 + .04 + (w - .08) * j / n, y + .93, .764, .042, .503, .051, metal);
  if (index % 3 === 0) {
    const y1 = y + 2.54;
    beam(x - w * .48, y1, .71, x + w * .48, y1, .71, .023, metal, 5);
    for (const j of [-1, 0, 1]) {
      const shirt = ['#e59261', '#f9ebcc', '#44849b', '#e0ad62', '#7d9980'][Math.floor(5 * rand())];
      const xx = x + j * .86;
      box(xx, y1 - .475, .73, .452, .655, .046, shirt);
      box(xx, y1 - .224, .727, .718, .189, .072, shirt);
      box(xx, y1 - .049, .728, .046, .137, .048, metal);
    }
  } else if (index % 3 === 1) {
    planter(k, x - w * .28, y + .64, .528, .176);
    planter(k, x - w * .09, y + .64, .528, .139);
  } else {
    box(x + w * .18, y + .817, .855, .91, .82, .048, '#e9cc8e');
    for (const t of [0, .1]) box(x + w * .18, y + .545 + t, .883, .91, .035, .025, '#bf6e54');
  }
}

const SILL = 4.16, LEVEL = 2.98;
function upper(k, w, floors, variant, prime) {
  const {box, sign, rand, cyl} = k;
  const trim = rails[variant % rails.length], h = LEVEL * floors;
  const count = Math.max(2, Math.floor(w / 3.27)), unit = w / count;
  const balconySide = (variant % 3 === 1 || variant % 7 === 0);
  for (let f = 0; f < floors; f++) {
    const y = SILL + LEVEL * f, row = variant + f * 7;
    if (f && prime && (variant % 4 !== 3)) {
      box(0, y, .042, w - .032, .144, .176, variant % 2 ? '#dcceaf' : '#c7b898');
    }
    for (let i = 0; i < count; i++) {
      const x = (i - count / 2 + .5) * unit;
      const balconyHere = prime && balconySide && i === (variant % 2 ? 0 : count - 1);
      const shade = rand(), j = shade < .12 ? 2 : shade < .57 ? 1 : shade < .76 ? 3 : 0;
      const yMid = y + (balconyHere ? 1.35 : 1.57);
      const winW = balconyHere ? 2.56 : 2.28, winH = balconyHere ? 2.14 : 1.52;
      const z = prime && !balconyHere && variant % 5 === 0 ? .37 : .097;
      if (prime) {
        box(x, yMid, z * .5, winW + .135, winH + .145, z + .042, trim);
        box(x, yMid - winH * .5 - .079, z - .012, winW + .29, .101, z * 2 + .175, '#e4d5bc');
      }
      sign(x, yMid, prime ? z + .035 : .025, winW, winH, windowArt[j], {res: balconyHere ? 236 : 192});
      if (!prime) continue;
      if (balconyHere) {
        balcony(k, x, y, unit - .159, trim, walls[(variant + 3) % walls.length], row);
      } else if ((i + row) % 5 === 0) {
        compressor(k, x + .56, y + .42, z + .115);
      } else if (variant % 3 === 0 && f % 2 === 1) {
        const color = variant % 2 ? '#427881' : '#ab4b37';
        box(x, y + 2.43, z + .29, winW + .315, .066, .647, color, 0, .301);
        box(x, y + 2.27, z + .582, winW + .314, .145, .064, color);
      }
    }
  }
  if (prime) {
    const xp = (w * .5 - .285) * (variant % 2 ? -1 : 1);
    cyl(xp, SILL + h * .5, .139, .06, .06, h + .22, '#958b7b', 7);
    for (let f = 0; f < floors; f++) cyl(xp, SILL + LEVEL * f + .38, .139, .082, .082, .145, trim, 7);
    if (!balconySide && variant % 3 === 2) {
      for (const s of [-1, 1]) box(s * (w * .5 - .1), SILL + h / 2, .079, .18, h, .168, '#ece0c3');
    }
  }
}
function rooftop(k, x, z, w, d, h, i) {
  const {box, cyl, beam, patch} = k;
  box(x, h - .12, z, w + .034, .23, d + .029, '#a89b87');
  box(x, h + .122, z, w - .021, .27, d - .022, ['#918a79', '#7b8686', '#847d75'][i % 3]);
  for (const side of [-1, 1]) {
    box(x + side * (w - .26) / 2, h + .352, z, .23, .228, d - .04, '#cfbea2');
    box(x, h + .352, z + side * (d - .26) / 2, w - .516, .228, .23, '#cfbea2');
  }
  for (let t = -w / 2 + 1.51; t < w / 2 - .46; t += 1.34) {
    patch(x + t, z, .034, d - .47, '#77746e', h + .262);
  }
  if (i % 3 === 2) {
    const xx = x + .21 * w;
    cyl(xx, h + 1.28, z, .764, .764, 1.77, '#a1afb0', 12);
    for (const dy of [.47, 1.31, 2.11]) cyl(xx, h + dy, z, .79, .79, .088, '#677b81', 12);
    cyl(xx, h + 2.31, z, .28, .761, .286, '#b6bdb7', 12);
    beam(xx + .64, h + .76, z, xx + 1.26, h + .76, z, .062, '#7a8082');
    beam(xx + 1.26, h + .76, z, xx + 1.26, h + .21, z, .062, '#7a8082');
  }
  if (i % 4 !== 1) {
    box(x - .2 * w, h + 1.16, z - .132 * d, 3.68, 2.04, 3.15, walls[(i + 1) % walls.length]);
    box(x - .2 * w, h + 2.24, z - .132 * d, 3.94, .18, 3.43, '#495361');
  }
  if (i % 3 === 0) {
    cyl(x + 2, h + 2.42, z, .043, .067, 4.51, '#62727a', 6);
    for (let j = 0; j < 3; ++j) box(x + 2, h + 4.6 - .45 * j, z, 1.3 + .45 * j, .049, .047, '#798287');
  }
}

// Western corner: pale brickwork, orange lattice vents, red eaves and a tiled
// roof. The tea shop below occupies both faces of the corner.
// https://img1.icswb.com/site_2_2023/2023/06/07/contribution/sub_104/103200/20230607/material_648079fa93c9b_compress1.jpeg
const lattice = canvas(720,172,c=>{
  flat(c,0,0,720,172,'#c2c1b7');
  for (let row=0;row<22;row++) {
    const y=row*8;
    flat(c,0,y,720,1,'#d9d6cc');
    for(let x=(row%2)*13;x<720;x+=26) flat(c,x,y,1,8,'#9b9f9d');
  }
  for(const x of [62,247,433,609]) {
    flat(c,x-4,13,93,149,'#aca599');
    flat(c,x,15,84,143,'#683b2e');
    for(let r=0;r<11;r++)for(let j=0;j<6;j++) {
      const u=x+j*14,v=15+r*13;
      poly(c,'#c8845a',u,v,u+14,v,u+7,v+5);
      poly(c,'#df9b6d',u+14,v,u+14,v+13,u+9,v+7);
      poly(c,'#b96e48',u+14,v+13,u,v+13,u+7,v+8);
      poly(c,'#d48b62',u,v+13,u,v,u+5,v+6);
    }
    flat(c,x-8,158,101,5,'#e2dacb');
  }
  flat(c,0,0,720,12,'#59392635'); flat(c,0,12,720,18,'#59392621');
});
// Original illuminated tea and citrus medallions fitted to the black gallery
// of the grey-brick corner house. Street profile from June 2026:
// https://hn.rednet.cn/m/content/646040/91/15988938.html
const teaMedallions = [0,1].map(i=>canvas(256,256,c=>{
  const bg=i?'#c22c30':'#fff6da', ink=i?'#fff5e2':'#284246';
  dot(c,128,128,127,bg);
  c.lineWidth=3;c.strokeStyle=i?'#e99579':'#cfad74';
  c.beginPath();c.arc(128,128,118,0,TAU);c.stroke();
  if (i) {
    type(c,'茶',126,134,151,ink,BRUSH);
    c.beginPath(); c.moveTo(107,196); c.quadraticCurveTo(89,168,64,183);
    c.quadraticCurveTo(72,212,107,196);c.fillStyle=ink;c.fill();
    type(c,'长 沙',153,202,22,ink,SANS);
  } else {
    dot(c,128,78,34,'#e2af32');dot(c,128,78,29,'#fce999');
    for(let j=0;j<8;j++) {
      const a=j*TAU/8,b=a+.66;
      poly(c,'#eab443',128,78,128+27*Math.sin(a),78+27*Math.cos(a),128+27*Math.sin(b),78+27*Math.cos(b));
    }
    poly(c,'#3c7054',133,47,142,33,162,25,159,39,147,46);
    type(c,'柠 檬',128,148,58,ink,BRUSH);
    type(c,'鲜 果 茶 铺',128,199,22,ink,SANS);
  }
}));
function teaGallery(k) {
  const {box,cyl,sign} = k;
  box(0,5.326,.069,8.67,2.379,.169,'#414046');
  for(let i=0;i<5;i++){
    const t=(i-2)*1.692;
    sign(t,5.332,.164,1.61,2.195,windowArt[(i+3)%4],{res:180});
  }
  for(const x of [-5.249,4.978]) compressor(k,x,5.125,.082);
  compressor(k,-4.029,5.355,.19);
  box(0,4.045,.309,8.953,.117,.782,'#3d4140');
  for(const y of [4.17,4.92])box(0,y,.659,8.948,.066,.075,'#333942');
  for(let i=-26;i<=26;i++)box(i*.169,4.542,.66,i%13===0?.071:.027,.741,.04,'#30363b');
  for(const s of [-1,1])box(s*4.399,4.919,.383,.059,.073,.623,'#30363b');
  for (const [u,i] of [[-2.058,0],[.612,1]]) {
    cyl(u,5.459,.717,.743,.743,.181,'#353337',32,0,HALF);
    sign(u,5.459,.816,1.442,1.442,teaMedallions[i],{bg:null,res:256});
    box(u,5.219,.444,.094,1.635,.437,'#363842');
  }
}
function tiledHouse(k,x,z,w,d) {
  const {box,cyl,sign,local} = k;
  const h = SILL+2.525;
  box(x,h - 1.906,z,w-.013,3.81,d-.017,'#ccc9bc');
  sign(x,SILL+1.16,z-d*.5-.029,w-.14,2.491,lattice,{ry:PI,res:624});
  sign(x+w/2+.028,SILL+1.16,z,d-.11,2.491,lattice,{ry:HALF,res:624});
  local(x+w/2,0,z,HALF,()=>teaGallery(k));
  box(x,h-.012,z,w+.372,.218,d+.51,'#994533');
  box(x,h+.089,z,w+.491,.181,d+.666,'#673d30');
  const rise=1.748, half=d*.5+.43, angle=Math.atan2(rise,half), len=Math.hypot(half,rise);
  for(const s of [-1,1]) {
    box(x,h+.22+rise*.5,z+s*half*.5,w+.931,.154,len,'#52606a',0,angle*s);
    for(let j=0;j<36;j++) {
      const xx=x-(w+.83)/2+(w+.83)*j/35;
      box(xx,h+.319+rise*.5,z+s*half*.5,.096,.063,len+.048,'#677279',0,angle*s);
    }
  }
  for(let j=0;j<12;j++)box(x,h+.187+rise*(j+.5)/12,z,w-.135,rise/12+.007,d*(1-j/12),'#c5c0ac');
  cyl(x,h+rise+.348,z,.158,.158,w+1.15,'#43505a',9,0,0,HALF);
}
function pavilion(k,x,y,z) {
  const {box,beam,cyl} = k;
  const post='#873f31', roof='#603c34';
  box(x,y+.054,z,3.158,.147,3.158,'#afa491');
  for(const sx of [-1,1])for(const sz of [-1,1]) {
    const px=x+sx*1.15,pz=z+sz*1.15;
    cyl(px,y+1.298,pz,.082,.089,2.468,post,8);
    cyl(px,y+.158,pz,.168,.185,.248,'#746656',8);
    beam(px,y+2.101,pz,px-.46*sx,y+2.436,pz,.074,post);
    beam(px,y+2.101,pz,px,y+2.436,pz-.46*sz,.074,post);
    beam(x+sx*.05,y+3.48,z+sz*.05,x+sx*1.43,y+2.729,z+sz*1.43,.062,roof);
    beam(x+sx*1.43,y+2.729,z+sz*1.43,x+sx*1.993,y+2.938,z+sz*1.993,.07,roof);
    cyl(x+sx*1.993,y+2.989,z+sz*1.993,.038,.064,.217,'#763d27',7);
  }
  for(const s of [-1,1]){
    box(x+s*1.208,y+2.422,z,.16,.154,3.227,post);
    box(x,y+2.422,z+s*1.208,3.227,.154,.16,post);
  }
  cyl(x,y+2.641,z,2.113,2.653,.264,roof,4,PI/4);
  cyl(x,y+3.102,z,.121,2.129,.738,'#a45c45',4,PI/4);
  cyl(x,y+3.563,z,.049,.157,.383,'#80412b',7);
}
function convenienceBlock(k,x,z,w,d) {
  const {box,sign,cyl,local} = k;
  const h=SILL+5.726, xx=x+w/2;
  box(x, h*.5+1.407,z,w-.029,h-2.813,d-.037,'#c7c6bf');
  box(x,h,z,w+.27,.155,d+.078,'#867b6a');
  box(x,h+.219,z,w-.159,.287,d-.187,'#817f78');
  local(xx,0,z,HALF,()=>{
    for (const t of [-4.64,-1.72,1.49,4.53]) {
      box(t,8.373,.094,2.214,1.693,.229,'#525355');
      sign(t,8.373,.22,2.086,1.578,windowArt[1],{res:180});
      box(t,7.498,.12,2.395,.108,.396,'#ccc7b8');
    }
    for (const t of [-4.815,4.929]) {
      box(t,5.53,.142,2.971,2.587,.311,'#51443b');
      sign(t,5.52,.307,2.826,2.439,windowArt[3],{res:196});
      compressor(k,t+.761,4.95,.332);
    }
    // The curved glazed bay and the faded red band around it are visible from
    // the bottom of the alley. The two end drums merge into the flat middle.
    for (const [y,r,h,tint] of [[4.218,.746,.176,'#d9d7ca'],[5.353,.693,2.124,'#577587'],
      [6.226,.702,.365,'#485763'],[6.493,.738,.133,'#dedbd0'],[6.668,.756,.136,'#888e8c']]) {
      for(const t of [-2.158,2.158]) cyl(t,y,.045,r,r,h,tint,20);
      box(0,y,.039+r*.5,4.317,h,r,tint);
    }
    for(let j=-2;j<=2;j++)box(j*1.077,5.29,.748,.052,2.037,.043,'#dbdcd3');
    box(0,5.803,.747,4.383,.056,.042,'#e3daca');
  });
  box(x-.68,h+1.342,z-1.72,5.54,2.17,7.35,'#9b988c');
  box(x-.68,h+2.486,z-1.72,5.82,.203,7.62,'#484a46');
  for(const dx of [-1.5,.04,1.58])sign(x-.68+dx,h+1.38,z+1.973,1.26,1.42,windowArt[1],{res:141});
  pavilion(k,xx-1.548,h+.383,z+3.958);
}
const vent = canvas(128,184,c=>{
  flat(c,0,0,128,184,'#233038');
  for(let y=5;y<182;y+=8) {
    flat(c,3,y,122,4,'#49545d');
    flat(c,3,y,122,1,'#687177');
  }
  for(const x of [0,63,124])flat(c,x,0,4,184,'#222c37');
});
function restoredWest(k,x,z,w,d) {
  const {box,sign,local} = k;
  const h=9.972;
  box(x,6.386,z,w-.043,7.172,d-.034,'#ceccc5');
  box(x,h,z,w+.327,.288,d+.232,'#505459');
  box(x,h+.183,z,w-.108,.198,d-.029,'#77777a');
  box(x-w*.2,h+.936,z-d*.184,3.616,1.408,3.98,'#a09b90');
  local(x+w/2,0,z,HALF,()=>{
    box(0,4.04,.167,d+.072,.228,.526,'#474e50');
    box(0,6.983,.153,d+.079,.207,.578,'#57595a');
    const n=Math.floor(d/3.26);
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const u=(i-(n-1)/2)*d/n,v=5.563+2.821*j;
      box(u-.221,v,.091,2.061,2.149,.236,'#404a55');
      sign(u-.221,v,.221,1.916,1.977,windowArt[(i+3*j)%4],{res:179});
      box(u+.873,v+.091,.239,1.096,1.799,.588,'#34404a');
      sign(u+.873,v+.091,.544,1.032,1.673,vent,{res:128});
      box(u-.447,v-.506,.491,1.777,.778,.062,'#617988');
      box(u-.447,v-.101,.49,1.784,.052,.073,'#303e44');
      for(const s of [-1,1])box(u-.447+s*.87,v-.513,.475,.054,.825,.081,'#3f4d52');
    }
  });
  local(x,0,z+d*.5,0,()=>upper(k,w,2,2,false));
  if(z>50)local(x,0,z-d*.5,PI,()=>upper(k,w,2,3,false));
}

const residence = canvas(528, 816, c=>{
  flat(c,0,0,528,816,'#5a6576');
  for(let j=0;j<8;j++) {
    const y=j*102;
    flat(c,0,y,528,6,'#485262');
    for(let i=0;i<4;i++) {
      const x=i*132+14;
      flat(c,x,y+9,102,79,'#293649');
      for(let u=0;u<3;u++) {
        const tint=['#4b6175','#607689','#738594','#3c505f','#92a8b0'][(i*3+u*7+j*11)%5];
        flat(c,x+3+u*33,y+12,30,72,tint);
        flat(c,x+3+u*33,y+61,30,3,'#36485c');
      }
      if ((i+j)%3!==1) {
        flat(c,x+64,y+55,36,26,'#c5c9c3');dot(c,x+75,y+68,9,'#8d9595');dot(c,x+75,y+68,6,'#b5babb');
      }
    }
    flat(c,0,y+82,528,19,j%3===1?'#9b7461':'#a6adaf');
    for(let n=1;n<8;n++)flat(c,n*66,y+82,1,19,'#677480');
  }
});
function easternArcade(k,x,z,w,d) {
  const {box,sign,ball} = k, front=x-w*.5;
  box(x,5.705,z,w-.017,6.174,d-.019,'#e1ded4');
  box(x,8.791,z,w+.064,.163,d-.027,'#8e908c');
  box(front-.217,4.306,z,.638,.269,d-.022,'#c6beb2');
  for(let j=0;j<Math.floor(d/.64);j++){
    const zz=z-d/2+.383+j*.64;
    box(front-.047,6.55,zz,.095,4.211,.026,'#bcbab4');
  }
  if(z<48)for(let j=0;j<Math.floor(d*.71);j++) {
    const zz=z-d/2+.58+1.371*j;
    box(front-.346,4.454,zz,.401,.333,1.321,'#857057');
    ball(front-.378,4.751,zz,.38,.314,.777,j%2?'#65914a':'#446d45');
    ball(front-.576,4.593,zz+.313,.223,.396,.341,j%2?'#9eb04a':'#63954b');
  }
  if(z<25) {
    const tx=x+1.219,tz=26.61;
    box(tx,21.336,tz,9.12,25.132,14.172,'#6b7382');
    box(tx,33.973,tz,9.484,.309,14.585,'#8d92a0');
    box(tx,34.923,tz-3.56,5.738,1.686,4.176,'#656977');
    for(const s of [-1,1]) {
      sign(tx,21.414,tz+s*7.107,8.669,24.506,residence,{ry:s>0?0:PI,res:416});
      sign(tx+s*4.587,21.414,tz,13.167,24.506,residence,{ry:s*HALF,res:416});
      box(tx+s*4.518,21.413,tz+6.928,.483,24.862,.571,'#505f76');
    }
  }
}

function apartments(k, side, inner, south) {
  const {box, rect, local} = k;
  const xn = inner ? [6, 17.9, 30.4, 42] : [48, 60.7, 76, 93];
  const zn = south ? [56, 64.3, 72.2] : [alleyMouth(side), 26.3, 39.6, 50];
  const w = xn.at(-1) - xn[0], d = zn.at(-1) - zn[0];
  const cx = side * (xn[0] + w / 2), cz = zn[0] + d / 2;
  // A single storefront footprint with one continuous collider. Upper roofs
  // use independent heights and touch at party walls, leaving the side lanes open.
  box(cx, SILL * .5, cz, w, SILL, d, '#64706e');
  rect(cx, cz, w + .7, d + .52, 10.15);
  for (let a = 0; a < xn.length - 1; ++a) for (let b = 0; b < zn.length - 1; ++b) {
    const wx = xn[a + 1] - xn[a], dz = zn[b + 1] - zn[b];
    const x = side * (xn[a] + .5 * wx), z = zn[b] + .5 * dz;
    const n = a * 13 + b * 3 + (side === 1 ? 7 : 2) + (inner ? 5 : 0) + (south ? 4 : 0);
    const prime = inner && a === 0;
    const levels = prime && !south && side===1 ? 5 : 2 + ((n * 11) % (prime ? 3 : 4));
    const h = SILL + levels * LEVEL;
    k.level(zn[b] + 1.9, () => {
      if (prime && side<0) {
        const build=south ? restoredWest : [tiledHouse,convenienceBlock,restoredWest][b];
        build(k,x,z,wx,dz);
        return;
      }
      if (prime && side>0) {
        easternArcade(k,x,z,wx,dz);
        return;
      }
      box(x, (h + SILL - 1.32) / 2, z, wx - .023, h - SILL + 1.32, dz - .025, walls[n % walls.length]);
      rooftop(k, x, z, wx - .01, dz - .01, h, n);
      if (!b) local(x, 0, zn[0], PI, () => upper(k, wx, levels, n, !south));
      if (!a) local(side * xn[0], 0, z, -side * HALF, () => upper(k, dz, levels, n + 1, inner));
      if (b === zn.length - 2) local(x, 0, zn.at(-1), 0, () => upper(k, wx, levels, n, false));
      if (a === xn.length - 2) local(side * xn.at(-1), 0, z, side * HALF, () => upper(k, dz, levels, n + 2, false));
    });
  }
}


const drinks = canvas(280, 320, c => {
  flat(c, 0, 0, 280, 320, '#1c4652');
  const labels = ['#e9562f', '#eed7a0', '#405f93', '#f6ba59', '#76ad87'];
  for (let i = 0; i < 5; i++) {
    const y = 5 + i * 63;
    for (let j = 0; j < 10; j++) {
      const x = 6 + 27 * j, tint = labels[(i * 3 + (j >> 1)) % labels.length];
      flat(c, x + 6, y + 7, 9, 9, '#d3d3ac');
      flat(c, x + 4, y + 4, 13, 5, tint);
      flat(c, x, y + 16, 21, 37, tint); flat(c, x, y + 24, 21, 16, '#f7e2c1');
      flat(c, x + 4, y + 29, 13, 5, tint); flat(c, x + 2, y + 14, 3, 34, '#ffffff75');
    }
    flat(c, 0, y + 53, 280, 6, '#e8c990');
  }
  poly(c, '#a1e7e738', 113, 0, 232, 0, 40, 320, 0, 320, 0, 240);
  flat(c, 137, 0, 7, 320, '#354d58');
});
const books = canvas(280, 280, c => {
  flat(c, 0, 0, 280, 280, '#503e39');
  const colors = ['#ba6746', '#e4d2a9', '#558485', '#df9938', '#d88186', '#2f545b'];
  for (let row = 0; row < 5; row++) {
    let x = 5;
    for (let j = 0; x < 268; ++j) {
      const h = 23 + ((j * 23 + row * 19) % 25), w = 8 + ((j + row) % 5) * 2;
      const y = 51 + row * 56 - h;
      flat(c, x, y, w, h, colors[(j * 7 + row * 17) % colors.length]);
      flat(c, x, y + 6, w, 2, '#f5d8af'); flat(c, x + 1, y + 9, 3, h - 12, '#352c2b4a');
      x += w + 2;
    }
    flat(c, 0, 51 + 56 * row, 280, 5, '#d8a86b');
  }
});
const menuBoard = canvas(360, 168, c => {
  flat(c, 0, 0, 360, 168, '#243f40');
  const menu = ['今 日 现 做', '糖油坨坨', '小碗装', '桂花凉粉'];
  for (let i = 0; i < menu.length; ++i) {
    type(c, menu[i], 106, 25 + i * 39, i === 0 ? 29 : 24, i ? MILK : '#ebae4d');
    if (!i) {
      flat(c, 218, 22, 112, 2, '#e8b050');
      continue;
    }
    for (let j = 0; j < 10; ++j) dot(c, 191 + 8 * j, 26 + i * 39, 1.8, MILK);
    type(c, ['','5 元','9 元','6 元'][i], 305, 26 + i * 39, 22, MILK);
  }
});
const glassDoor = canvas(258, 352, c => {
  const g = c.createLinearGradient(0, 0, 219, 326);
  g.addColorStop(0, '#173443'); g.addColorStop(.65, '#446667'); g.addColorStop(1, '#739496');
  flat(c, 0, 0, 258, 352, g);
  for (const x of [5, 142]) {
    flat(c, x, 45, 105, 203, '#172f3548');
    for (let i = 0; i < 5; ++i) {
      flat(c, x, 86 + i * 39, 108, 4, '#b9cdc838');
      for (let j = 0; j < 7; ++j) {
        const h = 18 + (j * 13 + i * 11) % 12;
        flat(c, x + j * 14, 86 + i * 39 - h, 10, h, ['#d5895a65', '#e9dfb462','#609ca063'][(i+j)%3]);
      }
    }
  }
  poly(c, '#c5fafa23', 158, 0, 221, 0, 30, 352, 0, 352, 0, 298);
  poly(c, '#c5fafa19', 239, 0, 258, 0, 258, 72, 110, 352, 46, 352);
  flat(c, 0, 173, 258, 12, '#eedfbb'); flat(c, 0, 188, 258, 4, '#eedfbb');
  flat(c, 122, 0, 13, 352, INK); flat(c, 127, 0, 3, 352, '#bcbda8');
  flat(c, 0, 329, 258, 23, INK);
  flat(c, 148, 98, 96, 43, '#f7e4b8'); flat(c, 151, 101, 90, 37, '#c74e39');
  type(c, '营业中', 196, 121, 23, MILK);
});
const kitchen = canvas(464, 191, c => {
  const g = c.createLinearGradient(0, 0, 0, 191);
  g.addColorStop(0, '#1b2d38'); g.addColorStop(.48, '#56706a'); g.addColorStop(1, '#223e42');
  flat(c, 0, 0, 464, 191, g);
  for (let j = 0; j < 19; j++) flat(c, j * 26, 0, 2, 191, '#253d3e55');
  for (let j = 0; j < 8; j++) flat(c, 0, j * 26, 464, 2, '#253d3e55');
  for (let i = 0; i < 2; ++i) {
    const y = 88 + i * 68;
    for (let j = 0; j < 6; ++j) {
      const x = 26 + 41 * j + i * 124;
      const h = 23 + (j*9 + i*5) % 15;
      const tint = ['#ce7133','#f5d49c','#ad4530','#8b9981'][(j+i)%4];
      flat(c, x, y - h, 22, h, tint); flat(c, x - 1, y - h - 5, 24, 6, '#a3634a');
      flat(c, x, y - h * .64, 22, h * .33, '#dfc99b');
      flat(c, x + 4, y - h + 2, 3, h - 6, '#ffffe650');
    }
    flat(c, 12 + i * 110, y, 264, 6, '#d7b477');
    flat(c, 12 + i * 110, y + 6, 264, 12, '#1d343c90');
  }
  for (const x of [300,334,368,402]) {
    flat(c, x, 21, 23, 73, '#f9d9a6');
    flat(c, x+2, 23, 19, 69, '#b4482d');
  }
  [...'现点现做'].forEach((ch, j) => type(c,ch,312+j*34,60,17,MILK));
  flat(c, 0, 3, 464, 11, '#273b3b');
  flat(c, 30, 12, 243, 6, '#fff3ce');
});
const pastryArt = canvas(484, 154, c => {
  flat(c, 0, 0, 484, 154, '#623c2e');
  for (const y of [15, 83]) {
    flat(c, 0, y, 484, 5, '#f6e09b');
    for (let j = 0; j < 7; j++) {
      const x = 39 + 67 * j;
      dot(c, x, y + 40, 25, '#ef9632'); dot(c, x - 5, y + 35, 19, '#f2c677');
      for (const a of [-1,0,1]) poly(c, '#a85625', x+a*10, y+25, x+a*10+6, y+25, x+a*10-6, y+46);
    }
    flat(c, 0, y + 48, 484, 16, '#be783d'); flat(c, 0, y+50, 484, 4, '#ebba78');
  }
});
const fresh = canvas(224, 102, c => {
  for (const [x, ch] of [[57, '现'], [167,'做']]) {
    dot(c, x, 51, 49, '#bc3f26'); dot(c, x, 51, 44, MILK); dot(c, x, 51, 42, '#bc3f26');
    type(c, ch, x, 54, 60, MILK, BRUSH);
  }
});

function shade(k, w, color, striped, length = 1.27) {
  const {box, beam} = k;
  const h = .412, y = 2.91, angle = Math.atan2(h, length);
  const count = striped ? Math.floor(w / .45) : 1;
  const step = (w - .129) / count;
  for (let j = 0; j < count; j++) {
    const x = (j - .5 * (count - 1)) * step;
    const stripe = j % 2 ? '#fce7bf' : color;
    box(x, y - h * .5, .146 + .5 * length, step, .053, Math.hypot(length, h), stripe, 0, angle);
    box(x, y - h - .073, length + .146, step, .198, .046, stripe);
  }
  box(0, y - h - .162, length + .17, w - .138, .032, .033, '#eed69b');
  for (const s of [-1, 1]) {
    const x = s * (w * .5 - .15);
    beam(x, y, .127, x, y - h - .035, .147 + length, .028, INK);
    beam(x, y - .867, .12, x, y - h - .035, .147 + length, .026, INK);
  }
}

function hangingSign(k, x, name, bg, fg, y = 3.65) {
  const {box, sign} = k, h = name.length * .57 + .29, w = .785;
  for (const t of [-1, 1]) box(x, y + t * h * .38, .63, .083, .077, 1.05, '#334457');
  box(x, y, 1.25, .206, h + .116, w + .121, '#2d3f43');
  box(x, y, 1.25, .218, h + .059, w + .057, '#f2ae57');
  for (const t of [-1, 1]) {
    sign(x + t * .113, y, 1.25, w, h, name, {vertical: true, bg, fg, ry: t * HALF, tracking: .084, res: 416});
  }
}
function teaCounter(k, w, index) {
  const {box, cyl, sign, rand} = k;
  const [, , bg, ink, accent] = SHOPS[index];
  const x = w * .118, len = w * .618;
  box(x, 1.758, .112, 3.255, 1.38, .047, '#684638');
  sign(x, 1.758, .145, 3.18, 1.308, kitchen, {res: 320});
  box(x, .49, .357, len, .98, .624, bg);
  box(x, .987, .36, len + .12, .093, .738, '#dacfb9');
  for (const y of [.1, .76]) box(x, y, .678, len - .093, .054, .017, accent);
  for (const t of [-1, 1]) box(x + t * (len * .5 - .15), .429, .681, .038, .618, .022, ink);
  for (let j = 0; j < 7; j++) {
    const px = x - len * .4 + .141 * j, h = .16 + rand() * .153;
    cyl(px, 1.039 + h * .5, .494, .062, .058, h, [accent, ink, MILK][j % 3], 7);
    cyl(px, 1.05 + h, .494, .042, .055, .038, MILK, 7);
  }
  const corner = -.322 * w;
  box(corner, 1.102, .287, 1.292, 2.156, .432, '#d9d7c6');
  sign(corner, 1.077, .513, 1.194, 1.9, drinks, {res: 256});
  box(x + len * .19, 1.264, .411, .79, .446, .446, '#425562');
  box(x + len * .19, 1.285, .642, .656, .263, .023, '#cfddc8');
  if (index === 18) sign(x, .456, .698, 1.929, .61, pastryArt, {res: 288});
  else sign(x, .451, .696, .92, .419, fresh, {res: 160, bg: null});
}
function friedCounter(k, w, i) {
  const {box, cyl, rect, sign} = k;
  const x = w * .092, len = w * .583;
  box(x, 1.784, .108, 3.238, 1.392, .041, '#755443');
  sign(x, 1.784, .136, 3.18, 1.308, kitchen, {res: 320});
  box(x, .419, .457, len, .757, .78, '#8f9891');
  box(x, .884, .468, len + .095, .151, .881, '#ded4ba');
  for (const p of [-1, 0, 1]) {
    box(x + p * len * .322, .414, .854, len * .303, .6, .037, p ? '#6c7e7c' : SHOPS[i][2]);
    box(x + p * len * .322, .639, .886, .23, .032, .052, '#c5bdae');
  }
  for (const p of [-1, 1]) {
    const cx = x + p * len * .27;
    cyl(cx, 1, .478, .35, .288, .159, '#4c5655', 12);
    cyl(cx, 1.083, .478, .337, .331, .026, '#b2642a', 12);
    for (let j = 0; j < 5; ++j) cyl(cx + (j - 2) * .087, 1.15, .477, .026, .026, .472, '#efaa50', 6, 0, HALF, .13);
  }
  const xx = -.349 * w;
  box(xx, 1.686, .116, 1.33, 1.84, .064, '#6f6b60');
  sign(xx, 1.69, .157, 1.208, 1.669, shutter, {res: 160});
  for (const y of [.2, .57]) box(xx, y, .318, 1.073, .345, .579, '#9a663e');
  rect(x, .56, len, .694, 1.12);
}
function bookseller(k, w, index) {
  const {box, sign} = k, n = 3;
  for (let j = 0; j < n; j++) {
    const u = (w - .624) / n, x = (j - 1) * u;
    box(x, 1.38, .18, u - .044, 2.68, .327, index === 10 ? INK : '#553d32');
    if (j === 1) {
      sign(x, 1.34, .352, 1.317, 2.494, glassDoor, {res: 272});
      for (const dx of [-.101,.101]) box(x + dx, 1.26, .407, .033, .446, .044, '#dbbc83');
      continue;
    }
    if (index === 10) {
      for (const dy of [-.52,.52]) {
        sign(x, 1.378 + dy, .352, 1.214, 1.013, drinks, {res: 196});
      }
    } else sign(x, 1.437, .352, 1.25, 2.34, books, {res: 256});
    box(x, 1.383, .371, u - .051, .049, .049, '#e3d5bd');
    box(x, .183, .359, u - .053, .166, .041, SHOPS[index][2]);
  }
}
function windowShop(k, w, index) {
  const {box, sign} = k;
  const n = Math.max(2, Math.floor(w / 1.55)), dx = (w - .36) / n;
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) / 2) * dx;
    box(x, 1.39, .108, dx - .061, 2.69, .108, glass[(j + index) % 4]);
    box(x, .797, .171, dx - .061, .07, .033, SHOPS[index][2]);
    box(x, 2.305, .17, dx - .061, .052, .052, '#adb5aa');
    if (j === 1) box(x - dx * .35, 1.32, .199, .057, .789, .092, '#dcbe8d');
    if (index === 17) planter(k, x, .01, .684, .262, true);
  }
  if (index === 12) sign(-w * .34, 1.406, .212, 1.032, 1.032, skyline, {res: 320});
}

function snackStall(k, w) {
  const {box, cyl, beam, ball, rect, sign} = k;
  // The vendor stands in the 0.72 m gap between the window and the cart.
  box(0, 1.04, .079, w - .39, 2.07, .122, '#643b2a');
  box(0, 1.584, .152, w - .615, 1.51, .044, '#38504b');
  for (const x of [-2.96, -1.39, 1.44, 2.95]) box(x, 1.45, .216, .11, 2.78, .246, '#783922');
  for (const y of [1.08, 1.67, 2.3]) box(-2.19, y, .256, 1.466, .08, .271, '#e6b368');
  for (let j = 0; j < 8; ++j) {
    const x = -2.74 + .362 * (j % 4), y = 1.328 + Math.floor(j / 4) * .589;
    cyl(x, y, .271, .131, .123, .396, ['#c16a28', '#984527', '#ecaf49'][j % 3], 8);
    cyl(x, y + .207, .271, .137, .137, .054, '#c5361b', 8);
    cyl(x, y, .271, .132, .134, .145, '#f2c67d', 8);
  }
  sign(2.045, 1.727, .231, .97, 1.392, heroMenu, {res: 384});
  sign(-.506, 1.973, .236, 1.66, .77, menuBoard, {res: 384});
  const x = -.15;
  box(x, .491, 1.024, 3.92, .91, .798, '#b4351d');
  box(x, .965, 1.038, 4.069, .122, .897, '#f3c46e');
  box(x, .123, 1.441, 3.923, .091, .059, '#ecad51');
  for (const dx of [-1.78, -1.21, 1.21, 1.78]) box(x + dx, .493, 1.444, .043, .806, .054, '#e89245');
  sign(x, .527, 1.47, 2.144, .58, '一 串 五 元', {res: 384, fg: MILK, bg: '#b02f18', border: '#fec066', font: 'KaiTi'});
  rect(x, .813, 4.07, 1.31, 1.06);
  for (const dx of [-.88, -.019]) {
    cyl(x + dx, 1.097, 1.056, .369, .277, .195, '#3a4241', 16);
    cyl(x + dx, 1.181, 1.056, .332, .325, .042, '#9f4c18', 16);
    for (let j = 0; j < 8; ++j) {
      ball(x + dx + .216 * Math.sin(j * .81), 1.202, 1.056 + .206 * Math.cos(j * .81), .072, .064, .072,
        j % 2 ? '#e78e30' : '#ca621b');
    }
  }
  cyl(x + 1.626, 1.086, 1.01, .208, .154, .22, '#f2ca7b', 12);
  for (let i = 0; i < 5; i++) {
    const dx = x + 1.626 + (i - 2) * .078, dz = .985 + .061 * (i % 2), ox = .033 * (i - 2);
    beam(dx, 1.16, dz, dx + 3 * ox, 1.704, dz + .057, .013, '#ebca75');
    for (let j = 0; j < 7; ++j) {
      const h = 1.263 + j * .067 + .017 * (i % 2);
      const px = dx + (h - 1.16) * 5.5 * ox;
      ball(px, h, dz + .05, .036, .036, .036, j % 2 ? '#d85c16' : '#f88e17', 1);
      ball(px - .012, h + .016, dz + .077, .01, .008, .007, '#fee096');
    }
  }
  box(0, 2.481, 1.064, 3.928, .134, .146, '#48565b');
  box(0, 2.411, 1.064, 3.822, .041, .117, '#ffe8b5');
  planter(k, 2.68, .01, 1.06, .286, true);
  hangingSign(k, -3.29, '糖油坨坨', '#ffe39d', '#b82311', 3.94);
}


const cornerBadge=canvas(420,139,c=>{
  flat(c,0,0,420,139,'#1f555d');
  dot(c,209,69,55,'#f6ede1');dot(c,209,69,48,'#25535a');
  dot(c,209,69,44,'#f6ede1');
  for (const side of [-1,1]) {
    poly(c,'#f1e5d1',210+53*side,37,210+103*side,75,210+51*side,98);
    flat(c,210+112*side-(side<0?39:0),65,39,4,'#efe3cc');
  }
  type(c,'茶',209,76,67,'#294f54',BRUSH);
});
const smallArt=SHOPS.map(([name,tag,base,fg,accent],id)=>canvas(438,123,c=>{
  const bg= id===10?'#14604d' : id===1?'#b8252f' : id===5?'#225e45' : base;
  const ink= id===1 || id===5 ? '#fff2d2' : fg;
  flat(c,0,0,438,123,bg);
  if (id===12) {
    type(c,'复 印',219,31,53,'#fff3d7');type(c,'照 相',219,91,53,'#fff3d7');
  } else if(id===10) {
    flat(c,0,7,438,109,'#f7f0dc');flat(c,0,13,438,7,'#ff9c3c');flat(c,0,104,438,6,'#e78a37');
    letters(c,'朝夕便利',7,66,340,71,'#2a5747',SANS);
    flat(c,351,26,78,72,'#cd5038'); type(c,'24h',390,62,42,MILK,NUMBER);
  } else {
    for(const y of [0,118])flat(c,0,y,438,5,accent);
    letters(c,name,13,52,411,71,ink,id%3===0?BRUSH:SANS);
    type(c,tag,221,102,18,ink,SANS);
  }
}));
function cornerStore(k,w) {
  const {box,sign}=k;
  box(0,1.965,.138,w-.029,3.94,.295,'#23545b');
  box(0,3.446,.274,w+.036,1.029,.46,'#1f555d');
  sign(0,3.442,.515,3.032,1.007,cornerBadge,{res:288});
  box(0,4.018,.29,w+.063,.119,.61,'#2e454b');
  box(0,1.468,.313,w-.627,2.897,.08,'#4b3929');
  sign(1.155,1.265,.371,1.317,2.494,glassDoor,{res:272});
  sign(-.98,1.596,.374,1.961,1.013,drinks,{res:196});
  box(-.976,.526,.511,2.282,.984,.462,'#436a68');
  box(-.976,1.042,.537,2.402,.088,.486,'#ded0b8');
  k.rect(-.976,.492,2.369,.57,1.11);
  for(let j=0;j<5;j++)box(0,2.916-j*.079,.414,w-.676,.065,.112,j%2?'#866242':'#9d724d');
  for(const s of [-1,1])box(s*2.405,1.291,.394,.598,2.452,.059,'#234647');
}
// Daily specials match the prices inside the narrow shops.
const counterArt = SHOPS.map(([, , bg, ink, trim],i) => {
  const special = {
    1: ['紫苏桃姜','8'], 2: ['招牌凉面','8'], 3: ['炸香干','2'],
    5: ['红糖豆花','6'], 7: ['手打柠檬','9'], 11: ['卤肉卷','8'],
    13: ['猪油拌粉','7'], 14: ['红糖冰粉','7'], 16: ['香酥鸡排','12'],
  }[i];
  if (!special) return;
  const [label, price] = special;
  return canvas(408,112,c=>{
    const fg = i===11?'#722c15':ink;
    const badge = i%3===2?'#245a50':'#af3225';
    flat(c,0,0,408,112,bg);
    if(i%3===1){
      flat(c,0,12,408,3,trim);flat(c,0,98,408,3,trim);
      flat(c,291,19,111,74,badge);
    }else{
      dot(c,342,56,54,badge);
      c.beginPath();c.arc(342,56,49,0,TAU);c.strokeStyle=MILK;c.lineWidth=1.7;c.stroke();
    }
    letters(c,label,7,59,262,57,fg,i%2?BRUSH:SANS);
    type(c,price,price.length>1?330:332,58,56,MILK,NUMBER,900,58);
    type(c,'元',373,68,21,MILK);
  });
});
function foodDisplay(k,i) {
  const {cyl,box,beam}=k;
  const cold = i===1 || i===5 || i===7 || i===14;
  if(cold){
    // Lidded drinks, a stack of cups and a stainless beverage urn.
    const fill={1:'#b34342',5:'#fff3cc',7:'#efd270',14:'#b78261'}[i];
    const shade={1:'#843946',5:'#b5804e',7:'#338171',14:'#e3c684'}[i];
    for(let n=0;n<5;n++){
      const t=(n-2)*.154;
      cyl(t,1.148,.51,.071,.049,.216,fill,9);
      cyl(t,1.267,.51,.074,.079,.027,'#f7ead5',10);
      cyl(t,1.14,.51,.069,.06,.065,shade,9);
      beam(t,1.25,.51,t+.044,1.373,.55,.009,shade,5);
    }
    for(let n=0;n<7;n++)cyl(-.638,1.127+n*.037,.468,.093,.074,.181,'#f6f1dd',10);
    cyl(.664,1.311,.438,.199,.197,.548,'#c8c4b5',12);
    for (const y of [1.11,1.554]) cyl(.664,y,.438,.205,.205,.067,shade,12);
    box(.664,1.223,.669,.064,.084,.102,'#514744');
    return;
  }
  if(i===2 || i===13){
    for(const s of [-1,1]){
      const x=.594*s;
      for(let j=0;j<4;j++)cyl(x,1.115+j*.047,.464,.151,.083,.152,j%2?'#f7eacb':'#d2d9cd',10);
      cyl(x,1.331,.464,.146,.142,.024,'#d3a354',10);
    }
    cyl(0,1.197,.444,.296,.301,.313,'#a4855e',13);
    for(const y of [1.112,1.292])cyl(0,y,.444,.306,.306,.04,'#63503e',13);
    cyl(0,1.379,.444,.244,.314,.078,'#e2c082',13);
    box(0,1.443,.444,.121,.057,.05,'#806445');
    return;
  }
  for(let n=0;n<4;n++){
    const x=(n-1.5)*.463;
    box(x,1.069,.506,.418,.048,.386,'#a6b0b0');
    box(x,1.112,.504,.364,.054,.342,['#d7a447','#a95e2d','#c17744','#b68b56'][n]);
    for(let j=0;j<4;j++){
      const tx=x+(j-1.5)*.078;
      if(i===3)beam(tx,1.159,.312,tx+.033,1.28,.738,.006,'#f4deab',5);
      cyl(tx,1.172,.494,.047,.042,.236,i===11?'#efcb8b':j%2?'#c37326':'#eaa135',7,0,HALF-.19);
    }
  }
}
function narrowShop(k,w,i) {
  const {box,sign}=k;
  const [, , bg, , accent]=SHOPS[i], door=i===10||i===6||i===12||i===9||i===19;
  box(0,1.989,.047,w-.019,3.985,.123,'#6d6962');
  box(0,1.369,.129,w-.16,2.687,.108,'#304146');
  box(0,3.289,.18,w-.054,1.191,.497,i===10?'#275242':bg);
  sign(0,3.289,.444,w-.087,1.097,smallArt[i],{res:384});
  box(0,3.951,.189,w-.039,.09,.541,'#565754');
  for(const s of [-1,1]) {
    box(s*(w/2-.098),1.33,.233,.176,2.665,.367,i===10?'#f0e6d1':'#867c68');
  }
  if (door) {
    sign(0,1.288,.201,1.317,2.494,glassDoor,{res:272});
    for(const s of [-1,1]) {
      box(s*.104,1.19,.278,.046,.436,.102,'#d4bc89');
      if (w>3.19) {
        const off=s*(w+1.077)*.25;
        box(off,1.444,.231,.971,2.312,.089,'#4d4742');
        sign(off,1.399,.286,.869,1.959,i===10?drinks:books,{res:196});
        box(off,.229,.269,.944,.336,.092,accent);
      }
    }
  } else {
    const cold=i===1||i===5||i===7||i===14;
    if(cold){
      sign(-.743,1.561,.218,.814,1.98,drinks,{res:184});
      sign(.379,1.935,.218,1.351,.64,kitchen,{res:210});
    }else sign(0,1.754,.218,2.054,.908,kitchen,{res:227});
    box(0,.499,.418,w-.448,.894,.695,'#716358');
    box(0,.974,.432,w-.387,.118,.769,'#c6bfaf');
    foodDisplay(k,i);
    box(0,.49,.793,w-.476,.698,.065,bg);
    sign(0,.49,.834,1.788,.491,counterArt[i],{res:288});
    if (!cold){
      for (const s of [-1,1])box(s*(w/2-.276),1.298,.689,.048,.564,.058,'#aaa996');
      box(0,1.585,.526,w-.496,.049,.487,'#94a9a4');
    }
    k.rect(0,.541,w-.406,.595,1.62);
  }
}

function shop(k, w, i, alley, west) {
  const {box, rect, sign} = k;
  if (!alley && west && i===7) return cornerStore(k,w);
  if (alley && west) return narrowShop(k,w,i);
  const [, , bg, ink, accent] = SHOPS[i];
  const frame = i % 3 === 2 ? '#3b5656' : i % 2 ? '#925336' : '#794539';
  box(0, 2.068, .012, w - .041, 4.119, .092, frame);
  box(0, 1.437, .068, w - .354, 2.72, .032, '#3a4745');
  box(0, 4.064, .086, w - .019, .147, .678, '#e6d4b9');
  const height = (i === 0) ? 1.143 : .979;
  const span = i === 0 ? w - .275 : Math.min(w - .28, 5.788);
  box(0, 3.47, .244, w - .172, height, .418, frame);
  if (i) box(0, 3.47, .453, w - .235, .91, .014, bg);
  sign(0, 3.47, .47, span, i === 0 ? 1.072 : span / 6.4, shopArt[i], {res: i === 0 ? 896 : 576});
  if (w > 6.96 && i) {
    for (const t of [-1,1]) {
      const a = t * (w + span) * .25;
      box(a, 3.47, .469, .049, .662, .035, accent);
    }
  }
  for (const side of [-1, 1]) {
    box(side * (w * .5 - .139), 1.454, .138, .228, 2.91, .276, i === 0 ? bg : frame);
    box(side * (w * .5 - .139), .28, .171, .249, .523, .302, '#807366');
  }
  if (alley) {
    box(0,2.73,.864,w-.017,.068,1.67,'#e3d9bb',0,.235);
    box(0,2.45,1.681,w-.018,.171,.067,'#cebe9e');
    box(0,2.364,1.69,w-.028,.036,.064,'#e7ddc7');
    for (const s of [-1,1])k.beam(s*(w/2-.172),2.163,.169,s*(w/2-.172),2.433,1.635,.027,'#847869');
  } else if ([0, 1, 2, 3, 4, 5, 7, 8, 11, 13, 14, 16, 18].includes(i)) {
    shade(k, w, i === 0 ? '#d3351a' : [2, 7, 14].includes(i) ? '#2c7068' : bg, [0, 2, 5, 7, 16, 18].includes(i), i === 0 ? 1.471 : 1.073);
  } else {
    box(0, 2.919, .346, w - .116, .138, .829, accent);
    box(0, 2.822, .747, w - .147, .044, .077, ink);
  }
  if (i === 0) snackStall(k, w);
  else if ([1, 5, 7, 14, 18].includes(i)) teaCounter(k, w, i);
  else if ([2, 3, 4, 8, 11, 13, 16].includes(i)) friedCounter(k, w, i);
  else if ([6, 9, 10].includes(i)) bookseller(k, w, i);
  else windowShop(k, w, i);
  if (i === 6 || i === 18 || i === 11) planter(k, -.5 * w + .55, 0, .907, .213, true);
  if (i && [1, 5, 7, 14, 18, 6, 9, 10].includes(i)) rect(0, .354, w - .295, .473, 1.04);
}

// The quickest routes cut through the service lanes. A painted shutter and
// a few small paste-ups identify the junctions even while cycling at speed.
const paintedShutter = canvas(600, 412, c => {
  shutter(c, 600, 412);
  c.save(); c.translate(295, 195); c.rotate(-.156);
  dot(c, 35, 7, 139, '#e06e35'); dot(c, 38, 4, 121, '#ef9d39');
  poly(c,'#295d61', -264,-62, -158,-47, -190,-113, 171,-52, 228,-83, 163,85, -234,102, -196,34);
  poly(c,'#283746',-214,63, 233,36, 187,89, -190,102);
  type(c, '放学啦', -5, 3, 148, '#233747', BRUSH);
  type(c, '放学啦', -9, -3, 148, '#ffecbd', BRUSH);
  poly(c, '#f4bb58', -226, 87, 142, 78, 98, 89, -183, 107);
  poly(c, '#f5e7c1', 109,-92, 256,-139, 215,-44, 183,-79);
  poly(c, '#78bbba', 161,-83, 256,-139, 178,-73, 167,-50);
  poly(c, '#ffdd58', -225,42, -260,15, -257,-6, -199,36);
  poly(c, '#ffdd58', -196,42, -216,-7, -202,-24, -184,30);
  c.restore();
  for (let y = 0; y < 408; y += 15.19) {
    flat(c, 0, y, 600, 3, '#23293e39'); flat(c, 0, y + 3, 600, 2, '#faebc333');
  }
});
const sportsPoster = canvas(192, 270, c => {
  flat(c,0,0,192,270,'#ffcf6d'); flat(c,7,7,178,256,'#e95028');
  poly(c,'#315e68',7,120,185,72,185,263,7,263);
  poly(c,'#285064',7,168,185,107,185,263,7,263);
  dot(c,88,119,60,'#f6ac41');
  c.strokeStyle='#803b1e'; c.lineWidth=4;
  for (const arc of [-1,1]) {
    c.beginPath(); c.arc(88+arc*79,119,53,arc>0?2.34:-.8,arc>0?3.94:.8); c.stroke();
  }
  flat(c,28,117,120,4,'#803b1e'); flat(c,86,59,4,120,'#803b1e');
  type(c,'郡园球社',95,35,34,MILK,BRUSH);
  type(c,'周 末 篮 球 赛',96,219,19,MILK,SANS);
  flat(c,36,242,121,2,MILK);
});
function workshopExtras(k, x, y, n) {
  const {box, sign, beam} = k;
  if (n === 0) {
    // Small electrical meter boxes tucked beneath the window.
    box(x, y, .17, .721, .532, .152, '#6a7678');
    for (let j = 0; j < 3; ++j) {
      const u = x + .221 * (j - 1);
      box(u, y, .257, .202, .481, .035, '#c0c2b5');
      box(u, y + .047, .283, .142, .131, .035, '#3d585a');
      beam(u, y + .232, .174, u, 3.67, .174, .023, '#6c6b62', 5);
    }
  } else if (n === 1) {
    // Community board. Both posters share their artwork across the neighborhood.
    box(x, y, .147, .911, 1.281, .07, '#6b695a');
    sign(x, y, .188, .86, 1.215, sportsPoster, {res: 192});
  }
}

function service(k, length, seed) {
  const {box, sign, cyl} = k;
  const n = Math.max(2, Math.round(length / 5.5)), w = length / n;
  const col = ['#ada89b', '#c3beac', '#bc9c83', '#8c9c96'][seed % 4];
  box(0, 2.03, .026, length - .036, 4.06, .107, col);
  box(0, .223, .079, length - .065, .45, .062, '#625f59');
  box(0, 3.846, .143, length - .052, .216, .286, '#948976');
  if (length > 15) {
    box(0, 3.57, .245, length - .09, .045, .053, '#525451');
    cyl(-length * .5 + .199, 1.83, .204, .065, .069, 3.66, '#8b877b', 6);
  }
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * w, mode = (i + seed) % 4;
    const style = (i * 3 + seed + n) % 7;
    if (mode === 0 || mode === 1) {
      box(x, 1.412, .124, 3.96, 2.824, .114, '#435460');
      const painted = ((seed === 4 && i === 0) || (seed === 3 && i === 1)) && n >= 5;
      if (painted) sign(x, 1.372, .19, 3.803, 2.648, paintedShutter, {res: 448});
      else sign(x, 1.372, .19, 3.803, 2.648, shutter, {res: 224});
      box(x, 2.927, .185, 4.231, .265, .378, rails[seed % rails.length]);
      if (style === 1 || style === 5) {
        box(x, 2.957, .639, 4.33, .064, 1.09, style === 1 ? '#347075' : '#ab4835', 0, .23);
        box(x, 2.787, 1.162, 4.332, .105, .061, style === 1 ? '#22545a' : '#963b26');
      }
    } else {
      box(x, 1.908, .109, 2.44, 1.68, .102, '#566565');
      sign(x, 1.908, .173, 2.28, 1.52, windowArt[mode], {res: 192});
      box(x, 1.055, .177, 2.548, .114, .376, '#bcb9a8');
      if (mode === 3 && i % 3 === 0) compressor(k, x + .674, .493, .116);
      if (style === 2 && n >= 5) planter(k, x - .86, .01, .361, .239, true);
      if (w > 5.08) workshopExtras(k, x - (w / 2 + 1.27) / 2, 1.777, style);
    }
    box(x + .47 * w, 1.841, .107, .226, 3.679, .207, '#c3bdac');
  }
}
function district(k, side, lights) {
  const {local, box, sign} = k;
  const west = side < 0, mouth = alleyMouth(side);
  function storefront(x, z, ry, w, i, alley = false) {
    const baseline = i === 0 ? stallLevel : alley ? z - w * .36 : z - .78;
    const rise = alley && i !== 0 ? [.066, .105, .132, .173][i%4] : 0;
    k.level(baseline, () => local(x, rise, z, ry, () => {
      shop(k, w, i, alley, west);
      if (alley) {
        // The threshold remains level as the pavement falls away downhill.
        box(0,-.378,.302,w-.023,.761,.698,'#8b8579');
        box(0,-.036,.338,w-.033,.079,.694,'#b7afa0');
        const center = i === 0 ? 1.93 : west ? 0 : i % 2 ? -.81 : .665;
        const stepW = i === 0 ? 2.57 : west ? w-.162 : Math.min(3.085,w*.56);
        for (let j=0; j<3; j++) {
          box(center,-.417-j*.072,.784+j*.217,stepW,.546-j*.142,.246,'#8e8d84');
          box(center,-.151-j*.143,.794+j*.217,stepW+.024,.049,.254,'#bdb7a7');
        }
      }
    }));
    const nx = Math.sin(ry), nz = Math.cos(ry), shopColor = i % 4 === 2 ? 1 : i % 3 ? 0 : 2;
    shopDoors.push({
      x: alley ? side * 3.6 : x, z: alley ? z : z - 2.25,
      name: SHOPS[i][0].replaceAll(' ', ''), id: i, yaw: alley ? -ry : PI,
    });
    lights.line(x + .51 * nx, 2.99 + rise, z + .51 * nz, ry, w - .275, .298, .95, shopColor, baseline);
    lights.pool(x + 1.1 * nx, z + 1.1 * nz, w * 1.26, i === 0 ? 6.95 : 5.2, i === 0 ? .32 : .19, ry, shopColor);
    if (i === 0) lights.line(4.862,2.40,36,-HALF,3.81,.33,1.22,0,stallLevel);
  }
  for (const inner of [true, false]) for (const south of [true, false]) {
    apartments(k, side, inner, south);
    const [x1, x2] = inner ? [6, 42] : [48, 93];
    const [z1, z2] = south ? [56, 72.2] : [mouth, 50];
    const cx = side * (x1 + x2) / 2, cz = (z1 + z2) / 2;
    const n = (west ? 1 : 0) + (inner ? 2 : 0) + (south ? 4 : 0);
    if (south) local(cx, 0, z1, PI, () => service(k, x2 - x1, n));
    local(cx, 0, z2, 0, () => service(k, x2 - x1, n + 1));
    if (!inner) local(side * x1, 0, cz, -side * HALF, () => service(k, z2 - z1, n + 1));
    local(side * x2, 0, cz, side * HALF, () => service(k, z2 - z1, n + 3));
  }
  const near = west ? [7, 6, 16, 12, 19] : [2, 4, 18, 17, 15];
  for (const [a,b,j] of [[6,13,0],[13,20,1],[20,27,2],[27,35,3],[35,42,4]]) {
    storefront(side * (a + b) / 2, mouth, PI, b - a, near[j]);
  }
  // Interrupt the shop fronts every few bays with a walk-through backstreet.
  storefront(side * 53, mouth, PI, 9.956, west ? 15 : 9);
  local(side * 67, 0, mouth, PI, () => service(k, 18, west ? 1 : 3));
  storefront(side * 80, mouth, PI, 7.94, west ? 4 : 12);
  local(side * 88.5, 0, mouth, PI, () => service(k, 9, west ? 5 : 2));
  const frontage = west ? [
    [mouth,17.91,13],[17.91,21.87,3],[21.87,25.57,2],[25.57,29.66,6],[29.66,34.17,10],
    [34.17,37.44,5],[37.44,40.06,12],[40.06,43.88,11],[43.88,46.83,16],[46.83,50,1],
    [56,60.19,14],[60.19,63.98,11],[63.98,68.16,7],[68.16,72.2,13],
  ] : [
    [mouth,21.9,5],[21.9,26.3,1],[26.3,32.4,9],[32.4,39.6,0],[39.6,45,2],[45,50,8],
    [56,61.5,3],[61.5,66.8,17],[66.8,72.2,10],
  ];
  for (const [a,b,id] of frontage) storefront(side * 6, (a + b) / 2, -side * HALF, b - a, id, true);
  // Two-sided blades mounted perpendicular to the corner shop.
  if (!west) local(6, 0, mouth + .41, -HALF, () => hangingSign(k, .071, '登仁桥巷', '#195d64', '#ffe3ac', 5.01));
  if (west) {
    box(-6.487, 2.485, 50.181, 1.998, .585, .103, '#365361');
    sign(-6.487, 2.485, 50.243, 1.926, .529, '南 墙 湾', {bg: '#2f7292', fg: MILK, border: MILK, res: 288});
  }
}
// Small electric scooters parked at the breaks between shop entrances.
// Keep the wheels on the slope. The static pieces batch with the buildings.
function scooters(k) {
  const {box, cyl, ball, beam, local, rect} = k;
  const rubber='#252c36', steel='#89969a', graphite='#424c54', reflector='#c73d29';
  const colors=['#88b7b3','#b33d2b','#576772','#f0e5c9','#4b88a9','#e9ab45','#995b52'];
  const spots=[
    [4.26,21.9,.119,0],[4.22,26.3,3.01,1],[4.3,32.35,.157,3],[4.29,39.63,-.081,2],
    [4.236,44.99,3.04,5],[4.29,49.49,3.204,0],[4.31,66.77,.067,6],[4.326,71.87,-.123,2],
    [-4.28,21.87,.119,3],[-4.268,29.616,-3.023,4],[-4.26,34.159,-.076,0],
    [-4.32,43.659,3.184,6],[-4.406,46.885,-.041,3],[-4.29,63.98,-3.224,1],[-4.288,68.192,.145,2],
  ];
  for (const [x,z,ry,t] of spots) local(x,.022,z,ry,()=>{
    const color = colors[t];
    rect(0,0,.443,1.47,1.079);
    for (const axle of [-.537,.559]) {
      cyl(0,.21,axle,.21,.21,.116,rubber,14,0,0,HALF);
      cyl(0,.21,axle,.138,.138,.125,steel,12,0,0,HALF);
      cyl(0,.21,axle,.111,.111,.137,graphite,10,0,0,HALF);
      cyl(0,.21,axle,.047,.047,.159,steel,7,0,0,HALF);
    }
    // Motor housing, rear shock, step-through footboard and leg shield.
    box(0,.271,-.43,.227,.123,.415,graphite,0,.183);
    box(0,.234,.032,.37,.089,.699,graphite);
    box(0,.277,.028,.391,.041,.688,color);
    box(0,.297,.011,.351,.022,.581,rubber);
    box(0,.494,.331,.368,.498,.134,color,0,.219);
    ball(0,.661,.392,.203,.19,.115,color,1,0);
    ball(0,.447,.569,.104,.07,.211,color,1,0);
    for (const s of [-1,1]) {
      beam(.081*s,.211,.553,.081*s,.661,.399,.023,steel,6);
      beam(.084*s,.218,-.522,.084*s,.475,-.406,.031,graphite,6);
    }
    box(0,.454,-.291,.326,.418,.316,color,0,-.139);
    ball(0,.538,-.416,.205,.193,.371,color,1,0);
    box(0,.672,-.385,.328,.114,.537,graphite);
    ball(0,.731,-.383,.192,.089,.369,rubber,1,0);
    box(0,.549,-.773,.168,.072,.04,reflector);
    box(0,.438,-.759,.154,.093,.035,'#82b07b',0,-.243);
    beam(.103,.268,-.194,.241,-.004,-.315,.016,rubber,6);
    // Headlamp, handlebar controls and mirrors.
    beam(0,.651,.398,0,1.021,.332,.038,graphite,7);
    ball(0,1.006,.381,.184,.118,.112,color,1,0);
    cyl(0,1.013,.478,.084,.081,.038,steel,10,0,HALF);
    cyl(0,1.013,.5,.062,.067,.013,'#fff7df',10,0,HALF);
    for (const s of [-1,1]) {
      beam(0,1.009,.353,.23*s,1.036,.266,.024,graphite,6);
      beam(.179*s,1.032,.284,.307*s,1.037,.241,.027,rubber,7);
      beam(.167*s,1.037,.297,.251*s,1.197,.356,.011,steel,5);
      ball(.26*s,1.198,.357,.074,.052,.028,graphite,1,s*.22);
      ball(.26*s,1.198,.341,.064,.046,.021,'#a1bfca',1,s*.22);
    }
    if (t===5 || t===2) {
      const cargo=t===5?'#e79f38':'#47535f';
      box(0,.933,-.598,.436,.285,.386,cargo);
      box(0,.883,-.598,.439,.035,.389,'#fff0cc');
      box(0,1.08,-.598,.456,.053,.405,rubber);
      box(0,1.114,-.598,.449,.023,.401,cargo);
    } else if (t!==6) {
      box(0,.64,.612,.319,.033,.22,graphite);
      for(const s of [-1,1]) {
        box(0,.843,.614+s*.117,.379,.028,.026,graphite);
        box(s*.179,.843,.614,.026,.028,.232,graphite);
        for(const j of [-1,0,1]) {
          beam(j*.15,.64,.612+s*.101,j*.176,.843,.614+s*.117,.008,graphite,5);
          beam(.148*s,.64,.612+j*.049,.176*s,.843,.614+j*.057,.008,graphite,5);
        }
      }
    }
  });
}
function serviceLights(k, lights) {
  const {beam, box} = k;
  for (const x of [-75, -38, -19, 15, 23, 59, 73]) {
    const y = 6.15 + Math.cos(x) * .71;
    for (let j = 0; j < 5; ++j) {
      const p = j / 5, q = (j + 1) / 5;
      beam(x + p, y - 2.87*p*(1-p), 50 + 6*p, x + q, y - 2.87*q*(1-q), 50 + 6*q, .021, '#404242', 5);
    }
    box(x + .5, y - .819, 53, .436, .196, .238, '#475257');
    box(x + .5, y - .944, 53, .363, .056, .207, '#ffe4a6');
    lights.bulb(x + .5, y - .997, 53, 1.99, .95);
    lights.pool(x + .5, 53, 7.24, 6.48, .238);
  }
}

// A single additive-free point batch for steam rising out of the two hot pans.
function steam(k) {
  const count = 18, geo = new T.BufferGeometry();
  const pos = [], phase = [];
  for (let j = 0; j < count; ++j) {
    pos.push(.185 * Math.cos(j * 3.877), 0, (j % 2 ? -.88 : -.019) + Math.sin(j * 1.31) * .146);
    phase.push((j * .618033) % 1);
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('phase', new T.Float32BufferAttribute(phase,1));
  geo.boundingSphere = new T.Sphere(new T.Vector3(0,.63,-.35),1.48);
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {clock: {value: 0}, scale: {value: 1}},
    vertexShader: 'attribute float phase; uniform float clock; uniform float scale; varying float opacity; void main(){' +
      'float a = fract(phase + clock * (.54 + phase * .18)); vec3 p = position;' +
      'p.y += 1.28*a; p.x -= a*(.16 + .12*sin(4.*a+phase*22.)); p.z += .14*sin(a*4.+phase*26.);' +
      'vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv;' +
      'gl_PointSize = clamp(scale*(.27 + a*.53)/max(.1,-mv.z),1.,220.);' +
      'opacity = .195*sin(a*3.14159)*(1.-smoothstep(5.,35.,-mv.z)); }',
    fragmentShader: 'varying float opacity;void main(){vec2 d=gl_PointCoord-.5;' +
      'float fade = max(0.,1.-dot(d,d)*4.); gl_FragColor=vec4(1.,.967,.87,opacity*fade*fade);}'
  });
  const cloud = new T.Points(geo, mat), size = new T.Vector2();
  cloud.position.set(4.94,1.218,35.85);
  cloud.onBeforeRender = (renderer, _scene, camera) => {
    mat.uniforms.scale.value = renderer.getDrawingBufferSize(size).y * camera.projectionMatrix.elements[5] * .5;
  };
  k.add(cloud);
  k.anim(t => {mat.uniforms.clock.value = t;});
}

export function buildStreet(k) {
  shopDoors.length = 0;
  const lights = streetLights();
  roads(k, lights);
  overhead(k, lights);
  district(k, -1, lights);
  district(k, 1, lights);
  scooters(k);
  serviceLights(k, lights);
  lights.install(k);
  k.level(stallLevel, () => steam(k));
}

// One draw call for the fluorescent tubes, lamp halos and their spill on the
// sloped paving. The batch is invisible when the sun is up.
function streetLights() {
  const parts = [];
  function bulb(x,y,z,size,alpha,hue=0) {
    parts.push({x,y,z,size,alpha,hue});
  }
  function line(x,y,z,ry,w,h,alpha,hue=0,level=z) {
    parts.push({x,y,z,ry,w,h,alpha,hue,level,size:-1});
  }
  function pool(x,z,w,h,alpha,ry=0,hue=0) {
    parts.push({x,y:.053,z,ry,w,h,alpha,hue,size:0});
  }
  function install(k) {
    const pos=[], values=[], tex=[], levels=[], idx=[];
    const palette=[[1,.821,.58],[.591,.861,1],[1,.517,.272]];
    for(const p of parts) {
      const offset=pos.length/3;
      const cs=Math.cos(p.ry||0), sn=Math.sin(p.ry||0);
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]) {
        const dx=(u-.5)*(p.w||0), dy=(v-.5)*(p.h||0);
        const x=p.x+cs*dx+(p.size===0 ? sn*dy : 0);
        const z=p.z-sn*dx+(p.size===0 ? cs*dy : 0);
        const y=p.y+k.heightAt(x,p.level ?? z)+(p.size===-1 ? dy : 0);
        pos.push(x,y,z);
        tex.push(u,v);levels.push(p.size);values.push(...palette[p.hue],p.alpha);
      }
      idx.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    geo.setAttribute('lamp',new T.Float32BufferAttribute(values,4));
    geo.setAttribute('radius',new T.Float32BufferAttribute(levels,1));
    geo.setIndex(idx);
    const mat=new T.ShaderMaterial({
      transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending,
      uniforms:{night:{value:0}},
      vertexShader:`
        attribute vec4 lamp;
        attribute float radius;
        varying vec4 tint;
        varying vec2 coord;
        varying float kind;
        uniform float night;
        void main(){
          coord=uv*2.-1.;
          kind=radius;
          vec4 p=modelViewMatrix*vec4(position,1.);
          if(radius>0.){
            p.xy+=coord*radius*.5;
            p.z+=min(.13,radius*.06);
          }
          tint=lamp;
          tint.a*=night*(1.-smoothstep(44.,158.,-p.z));
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec4 tint;
        varying vec2 coord;
        varying float kind;
        void main(){
          float d=dot(coord,coord);
          float a;
          if(kind>0.) {
            a=.32*exp(-5.*d)+.91*exp(-48.*d);
          } else if(kind<0.) {
            a=(.42*exp(-4.*abs(coord.y))+.53*(1.-smoothstep(.04,.17,abs(coord.y))))*
              (1.-smoothstep(.93,1.,abs(coord.x)));
          } else {
            a=pow(max(0.,1.-d),2.);
          }
          gl_FragColor=vec4(tint.rgb,a*tint.a);
        }`,
    });
    mat.forceSinglePass=true;
    const decals=new T.Mesh(geo,mat);
    decals.visible=false; decals.name='登仁桥巷 · 路灯与店灯';
    k.add(decals);
    k.anim(()=>{
      mat.uniforms.night.value=k.night||0;
      decals.visible=mat.uniforms.night.value>.008;
    });
  }
  return {bulb,line,pool,install};
}
