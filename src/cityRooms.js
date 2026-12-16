import * as T from 'three';
import { canvas, randomStream, textureFor } from './kit.js';
import { createCar } from './vehicles.js';

// The shops outside the school are fictional. Dimensions refer to clear interior
// spans, in metres. Local +z is always the direction back to the street.
const P = Math.PI, Q = P / 2, both = [-1, 1];
const ink = '#203342', cream = '#fff1ce', porcelain = '#fff8de', copper = '#d19c52';
const oak = '#c08452', elm = '#875233', walnut = '#53362c', steel = '#a6b4b8', rubber = '#283542';
const teal = '#26665d', vermilion = '#c9472d', lemon = '#ffca4b';
const brush = '"STXingkai","KaiTi","STKaiti",serif', sans = '"Microsoft YaHei","PingFang SC",sans-serif';
const labels = ['城南书局','拾光放映','星沙百货','坡子街茶馆','南门口生鲜','湘江照相馆','潇湘影城','街角米粉','朱记小馆','星城咖啡','老长沙口味虾','山水商厦','橘子汽水','潭州车行','街坊公寓'];
const designs = [
  // width, length, height, wall, accent, woodwork, floor, floor pattern
  [14, 15, 4, '#efe5cd','#255c55','#805032','#c49261','oak'],
  [13, 14, 5, '#524837','#116566','#452924','#843f36','carpet'],
  [16, 16, 4.4, '#f9eddb','#cf4435','#4d6669','#d9dbce','tile'],
  [13.6,14,3.8,'#eddcba','#794329','#663526','#b99b76','stone'],
  [15, 15, 4.15,'#f3efdd','#247456','#386260','#c1c6b4','tile'],
  [12, 14, 4.4, '#e7e3d9','#244b60','#41484e','#b58c70','oak'],
  [18, 18, 6.4,'#252c43','#9d2d38','#303548','#34374f','carpet'],
  [11, 12, 3.5, '#e4eee0','#157577','#74442f','#cac7af','stone'],
  [14, 14, 3.9, '#efd6ad','#a83829','#653322','#af734f','oak'],
  [13, 14, 4.1, '#f3e0c0','#305447','#633f31','#b8825c','oak'],
  [14, 15, 4.3, '#485658','#d64028','#512d2a','#908477','stone'],
  [18, 16, 4.8, '#d9e5e5','#26648c','#283b54','#cbcfcd','tile'],
  [12, 13, 3.8, '#fff0be','#eb681d','#2c7875','#ecd6ab','check'],
  [19, 17, 5.1, '#e2e6e9','#173c57','#45555b','#c8cece','tile'],
  [14, 16, 3.6, '#f1e3c9','#447879','#704831','#cf9f74','oak']
];

// Canvas artwork is packed into the same texture sheets as the city signs.
function art(w,h,draw) {
  return (c,W,H) => {
    c.scale(W / w, H / h);
    const rect = (x,y,a,b,col) => { c.fillStyle=col; c.fillRect(x,y,a,b) };
    const disc = (x,y,r,col) => { c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,2*P); c.fill() };
    function line(points,col,width=1,fill=false){
      c.beginPath();
      for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
      if(fill){ c.closePath(); c.fillStyle=col; c.fill() }
      else { c.strokeStyle=col; c.lineWidth=width; c.stroke() }
    }
    function text(x,y,s,size,col,font=sans,align='left',weight=700){
      c.font=weight+' '+size+'px '+font; c.textAlign=align; c.textBaseline='middle'; c.fillStyle=col;
      c.fillText(s,x,y);
    }
    draw({c,w,h,rect,disc,line,text});
  };
}

function riverArt(n=0, caption=''){
  const pal=[
    ['#fee1af','#f38b52','#657985','#365365','#23485c','#7baca6','#fff0bf'],
    ['#183457','#ffcb6c','#384874','#173556','#11213c','#284868','#ffcb71'],
    ['#ffce89','#ce5436','#b36746','#814a44','#473748','#db8b54','#ffe2be'],
    ['#dde3d6','#d1c398','#647c7a','#366467','#143d43','#699895','#e4ddbe']
  ][n%4];
  return art(840,480,({c,w,h,rect,disc,line,text})=>{
    const rnd=randomStream(n+235);
    rect(0,0,w,h,pal[0]); disc(619,126,75,pal[1]);
    for(let j=0;j<2;j++){
      const p=[0,340];
      for(let x=0;x<=w;x+=15)p.push(x,162+j*58+47*Math.sin(.009*x+j)+20*Math.sin(x*.029+j)+rnd()*7);
      line([...p,w,340],pal[2+j],1,true);
    }
    for(let i=0;i<49;i++){
      const x=i*18,b=16+rnd()*34,H=16+rnd()*69;
      rect(x,317-H,b,H,pal[4]);
      for(let u=0;u<4;u++)if(rnd()>.51)rect(x+4,321-H+u*10,7,3,pal[6]);
    }
    for(const [x,H] of [[335,173],[378,137]]){
      rect(x,318-H,38,H,pal[4]);rect(x+9,305-H,29,129,pal[4]);
      for(let j=0;j<5;j++)rect(x+5+j*6,334-H,1,H*.65,pal[2]);
    }
    rect(0,317,w,163,pal[5]);
    for(let i=0;i<120;i++){
      const x=rnd()*w,y=322+rnd()*158;
      c.globalAlpha=.09+rnd()*.46;rect(x,y,4+rnd()*42,1+rnd()*3,Math.abs(x-590)<60?pal[6]:pal[3]);
    }
    c.globalAlpha=1;
    for(const x of [91,223,355,487,619,751]){
      rect(x,291,11,65,pal[4]);
      for(const d of [-1,1])line([x+5,319,x+d*25,301,x+d*64,296],pal[4],5);
      rect(x+3,274,3,20,pal[4]);disc(x+5,273,3,pal[6]);
    }
    rect(0,292,w,7,pal[4]);
    for(const [x,y] of [[528,115],[490,129],[547,149],[396,67]])line([x-9,y-4,x,y,x+10,y-4],pal[4],2.3);
    if(caption){
      text(37,69,caption,64,pal[6],brush);
      rect(40,119,176,4,pal[6]);
    }
  });
}
const prints = [0,1,2,3].map(i=>riverArt(i));
const poster = (title,small,base,accent) => art(400,560,({rect,disc,text,line})=>{
  rect(0,0,400,560,base); rect(24,24,352,512,accent); rect(27,27,346,506,base);
  text(200,90,title,61,cream,brush,'center');
  disc(200,260,116,accent);disc(248,209,42,cream);
  line([40,328,127,232,217,306,267,248,362,339,362,429,40,429],base,0,true);
  for(let i=0;i<8;i++)line([53+i*12,352+i*10,96,352+i*10,210,329+i*11,337-i*9,375+i*8],accent,4);
  text(200,479,small,27,cream,sans,'center');
});
const priceMenu = (title,pairs,shade) => art(680,446,({rect,line,text})=>{
  rect(0,0,680,446,shade);
  rect(24,22,632,402,copper);rect(27,25,626,396,shade);
  text(340,74,title,55,cream,brush,'center');
  line([48,119,632,119],copper,2);
  for(const [i,[name,cost]] of pairs.entries()){
    const y=163+i*59;
    text(49,y,name,31,porcelain);
    text(630,y,cost,28,'#ffcf80',sans,'right');
    if(i+1<pairs.length)for(let x=50;x<628;x+=13)rect(x,y+28,5,1,'#eac788');
  }
});

function floorFinish(style,color,seed,width,depth) {
  return art(width*72,depth*72,({c,w,h,rect,disc,line})=>{
    const rnd=randomStream(342+seed);
    rect(0,0,w,h,color);
    const wood=style==='oak',carpet=style==='carpet',check=style==='check';
    const dx=wood?133:check?36:carpet?22:58,dy=wood?21:dx;
    for(let j=0;j<h/dy;j++){
      for(let i=-1;i<w/dx;i++){
        const x=dx*(i+(wood?(j%3)/3:0)),y=dy*j;
        if(check && (i+j)%2!==0)rect(x,y,dx,dy,'#92b6a2');
        c.globalAlpha=rnd()*(wood?.13:.059);
        rect(x,y,dx,dy,rnd()>.43?'#fff8de':'#2a1825');
        c.globalAlpha=carpet?.08:.20;
        rect(x,y,dx,.72,'#37291e');rect(x,y,.72,dy,'#37291e');
        c.globalAlpha=.18;rect(x,y+.9,dx,.65,porcelain);
        if(wood){
          c.globalAlpha=.086;
          for(let m=0;m<7;m++){
            const r=2+rnd()*16;
            line([x,y+r,x+43,y+r+1.4,x+82,y+r-1.1,x+dx,y+r+.8],rnd()>.5?'#69331b':'#fff2c1',rnd()*1.1);
          }
        }else if(carpet){
          line([x,y+dy*.5,x+dx*.5,y,x+dx,y+dy*.5,x+dx*.5,y+dy,x,y+dy*.5],copper,.9);
          disc(x+dx*.5,y+dy*.5,1.56,copper);
        }
        c.globalAlpha=1;
      }
    }
    if(style==='stone'){
      for(let i=0;i<w*h*.025;i++){
        c.globalAlpha=.11+rnd()*.18;rect(rnd()*w,rnd()*h,.6+rnd(),.7+rnd(),rnd()>.48?'#524339':'#fff1ca');
      }
    }
    c.globalAlpha=1;
    for(const [sx,sy,ex,ey] of [[0,0,0,54],[w,h,w,h-54],[0,0,54,0],[w,h,w-54,h]]){
      const g=c.createLinearGradient(sx,sy,ex,ey);
      g.addColorStop(0,'rgba(29,17,13,.34)'); g.addColorStop(1,'rgba(29,17,13,0)'); rect(0,0,w,h,g);
    }
  });
}

// A single emissive batch handles ceiling tubes, backlit shelf strips, and signs.
function emission(k){
  const triangles=[],colors=[];
  function panel(x,y,z,w,h,col,ry=0,rx=0){
    const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')).setPosition(x,y,z).premultiply(k.getMatrix());
    const shade=new T.Color(col);
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      const v=new T.Vector3(a*w/2,b*h/2,0).applyMatrix4(local);
      triangles.push(v.x,v.y,v.z); colors.push(shade.r,shade.g,shade.b);
    }
  }
  function finish(){
    if(!triangles.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name='室内灯带';k.add(mesh);
  }
  return {panel,finish};
}
function setUp(k,n){
  const [w,d,H,wall,accent,frame,floor,finish]=designs[n];
  const X=w/2,Z=d/2,isFilm=n===1||n===6;
  const layout={w,d,spawn:[0,Z-3.7,0],exit:[0,Z-.96],stairs:null,npcs:[],spots:[]};
  const light=emission(k);
  const {box,cyl,beam,plane,patch,rect,circle,local,sign,ball}=k;
  const rnd=randomStream(3142+n*217);
  const spot=(x,z,label,text)=>layout.spots.push({x,z,label,text});
  const npc=(x,z,yaw)=>layout.npcs.push([x,z,yaw]);
  const plaque=(x,y,z,a,b,words,bg=accent,fg=cream,options={})=>sign(x,y,z,a,b,words,{bg,fg,tracking:.08,res:360,...options});
  const print=(x,y,z,a,b,draw,c=frame)=>{
    box(x,y,z,a+.17,b+.17,.086,c);
    box(x,y,z+.046,a+.084,b+.084,.035,porcelain);
    sign(x,y,z+.067,a,b,draw,{res:a>2?653:416});
  };
  const rug=(x,z,a,b,bg,border)=>{
    patch(x,z,a,b,border,.008);
    patch(x,z,a-.094,b-.094,bg,.009);
    patch(x,z,a-.237,b-.237,border,.010);
    patch(x,z,a-.275,b-.275,bg,.011);
  };
  function plant(x,z,h=1.4,r=.269,shade='#c97442'){
    cyl(x,h*.15,z,r,r*.73,h*.3,shade,14);
    cyl(x,h*.30,z,r*1.07,r*1.07,h*.05,shade,14);
    cyl(x,h*.324,z,r*.9,r*.9,.012,walnut,14);
    if(h>.6)circle(x,z,r,h*.79);
    for(let j=0;j<14;j++){
      const a=j*2.4,s=1-j/17;
      const p=h*(.136+rnd()*.14)*s,tx=x+Math.sin(a)*p,tz=z+Math.cos(a)*p;
      const high=h*(.615+.35*(1-s)+rnd()*.14);
      const leaf=['#307258','#5c8747','#4e9661','#80a044'][j%4];
      beam(x,h*.31,z,tx,high-h*.085,tz,.007*h,'#587047',5);
      cyl(tx,high,tz,0,.067*h,h*.269,leaf,6,a,s*.78);
      cyl(tx,high-h*.093,tz,.067*h,0,h*.116,leaf,6,a,s*.78);
    }
  }
  function pendant(x,z,y,tint=accent,r=.245){
    beam(x,H,z,x,y+.3,z,.012,rubber);
    cyl(x,H-.052,z,.087,.087,.089,rubber);
    cyl(x,y+.253,z,.072,.073,.15,copper);
    cyl(x,y+.105,z,r*.337,r,.21,tint,18);
    cyl(x,y-.016,z,r*.989,r*.982,.044,copper,18);
    light.panel(x,y-.039,z,r*1.37,r*1.37,'#fff4bd',0,Q);
    ball(x,y-.033,z,r*.54,r*.29,r*.54,'#ffdb8b',1);
  }
  function led(x,y,z,a,b,col='#fff0bf',ry=0,rx=Q){
    box(x,y,z,a+.13,.095,b+.107,steel,ry);
    light.panel(x,y-.049,z,a,b,col,ry,rx);
  }
  function point(x,y,z,col,power=12,r=8){
    const l=new T.PointLight(col,power,r,1.78);l.position.set(x,y,z);k.add(l);
  }
  return {...k,k,n,w,d,H,X,Z,wall,accent,frame,floor,finish,layout,light,rnd,isFilm,spot,npc,plaque,print,rug,plant,pendant,point,led};
}

// Bake soft silhouettes in a single small texture. Solid roofs keep exterior
// sunshine from casting useful furniture shadows via the main shadow map.
function contactShade(r){
  const {w,d,X,Z,isFilm,k,add}=r;
  const S=44,W=Math.round(w*S),D=Math.round(d*S);
  const mask=canvas(W,D,(g)=>{
    g.scale(S,S);g.translate(X,Z);
    for(const o of k.obstacles){
      if(o.top<.12||o.bottom>.12||Math.abs(o.x)>X+.2||Math.abs(o.z)>Z+.2)continue;
      const a=o.x2-o.x1,b=o.z2-o.z1;
      const wall=a>w*.8||b>d*.8;
      g.fillStyle=wall?'rgba(17,11,27,.92)':o.top<1.01?'rgba(24,13,20,.54)':'rgba(21,11,18,.75)';
      g.beginPath();
      if(o.r)g.arc(o.x,o.z,o.r,0,2*P);
      else g.roundRect(o.x1,o.z1,a,b,Math.min(.078,a/3,b/3));
      g.fill();
    }
  });
  const layer=canvas(W,D,(g)=>{
    if(!isFilm){
      for(let side=0;side<(r.east?2:1);side++){
        g.save();
        if(side){
          g.translate(W,0);g.rotate(-Q);g.translate(-D,-W);
        }
        const span=side?D*.64:W;
        const a=side?D*.18:0,b=side?W:D;
        const gLight=g.createLinearGradient(0,b-4.87*S,0,b);
        gLight.addColorStop(0,'rgba(255,229,151,0)');
        gLight.addColorStop(.18,'rgba(255,229,151,.08)');
        gLight.addColorStop(.76,'rgba(255,234,173,.25)');
        gLight.addColorStop(1,'rgba(255,249,207,.19)');
        const panes=side?5:7;
        for(let i=0;i<panes;i++){
          const x=a+span*i/panes+.062*S,y=b-(side?.796:.456)*S;
          const width=span/panes-.118*S;
          g.fillStyle=gLight;g.beginPath();g.moveTo(x,y);g.lineTo(x+width,y);
          g.lineTo(x+width-1.214*S,b-4.87*S);g.lineTo(x-1.214*S,b-4.87*S);
          g.fill();
        }
        g.restore();
      }
    }
    for(const [blur,alpha,offset] of [[12,.351,3],[4,.293,1],[1,.21,0]]){
      g.globalAlpha=alpha;g.filter='blur('+blur+'px)';g.drawImage(mask,-offset,-offset);
    }
  });
  const overlay=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
    map:textureFor(layer),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }));
  overlay.name='窗影与室内阴影';overlay.rotation.x=-Q;overlay.position.y=.022;overlay.renderOrder=-2;add(overlay);
}

function glazing(r){
  // Keep a view of the actual street, including parallax through the two doors.
  const glass=canvas(1024,215,(g,w,h)=>{
    const t=g.createLinearGradient(0,0,0,h);
    t.addColorStop(0,'rgba(162,207,222,.245)');t.addColorStop(.74,'rgba(208,235,237,.071)');t.addColorStop(1,'rgba(119,185,189,.20)');
    g.fillStyle=t;g.fillRect(0,0,w,h);
    for(const x of [83,325,625,817]){
      for(const [j,d] of [[0,7],[13,31]]){
        g.beginPath();g.moveTo(x+j,0);g.lineTo(x+j+d,0);
        g.lineTo(x+j+d-114,h);g.lineTo(x+j-114,h);
        g.fillStyle='rgba(252,255,248,.094)';g.fill();
      }
    }
  });
  const mat=new T.MeshBasicMaterial({map:textureFor(glass),transparent:true,depthWrite:false});
  const pane=(x,y,z,w,h,ry)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.position.set(x,y,z);mesh.rotation.y=ry;mesh.name='临街玻璃';r.add(mesh);
  };
  pane(0,1.588,r.Z-.012,r.w,2.224,P);
  if(r.east){
    const y=Math.min(3.08,r.H-.55);
    pane(r.X-.012,(y+.942)*.5,0,r.d*.64,y-.942,-Q);
  }
}

function architecture(r){
  const {n,H,X,Z,w,d,wall,frame,accent,finish,floor,light,isFilm,box,local,rect,sign,plaque,patch,led,plant,point,cyl,tree,rnd}=r;
  const shop=n===2||n===4||n===11||n===13, warm=n===3||n===8||n===9||n===10;
  const east=[0,2,3,7,8,9,10,11,12,13,14].includes(n);
  r.east=east;
  const roof=isFilm?'#272633':warm?'#bca37e':'#e2ddcc';
  box(0,-.09,0,w+.45,.18,d+.45,floor);
  sign(0,.003,0,w,d,floorFinish(finish,floor,n,w,d),{res:1088,rx:-Q});
  box(0,H+.114,0,w+.46,.228,d+.46,roof);
  for(let i=0;i<4;i++){
    const L=i%2?d:w, a=-i*Q, front=i===2,windowed=i===1&&east;
    local(-Math.sin(a)*(i%2?X:Z),0,-Math.cos(a)*(i%2?X:Z),a,()=>{
      rect(0,-.108,L+.31,.27,H);
      if(front&&!isFilm){
        box(0,H/2+1.35,-.105,L+.21,H-2.7,.21,wall);
        for(const t of both){
          const length=L/2-1.29;
          box(t*(1.29+length/2),.236,-.104,length,.47,.207,wall);
          box(t*(1.29+length/2),.487,.028,length,.097,.31,frame);
          for(let j=0;j<4;j++){
            const x=t*(1.296+length*j/3);
            box(x,1.536,0,.087,2.423,.108,frame);
            box(x-.025,1.555,.061,.015,2.36,.019,steel);
          }
          box(t*(1.29+length/2),2.28,.014,length,.072,.09,frame);
        }
      }else if(windowed){
        const y0=.942,y1=Math.min(3.08,H-.55),span=L*.64;
        box(0,y0*.5,-.108,L+.22,y0,.216,wall);
        box(0,(y1+H)/2,-.108,L+.22,H-y1,.216,wall);
        for(const t of both){
          box(t*(L+span)/4,(y1+y0)/2,-.108,(L-span)/2,y1-y0,.216,wall);
          box(0,t<0?y0:y1,.01,span+.23,.092,.297,frame);
        }
        for(let j=0;j<6;j++){
          const x=span*(j/5-.5);
          box(x,(y1+y0)/2,0,.085,y1-y0,.114,frame);
          box(x+.033,(y1+y0)/2,.063,.012,y1-y0,.021,copper);
        }
        box(0,y1-.439,0,span,.074,.14,frame);
        for(let j=0;j<5;j++){
          const x=span*((j+.5)/5-.5);
          box(x,y1-.133,.087,span/5-.069,.264,.073,warm?'#d9b677':'#e3dfc7');
          box(x,y1-.27,.106,span/5-.072,.034,.081,frame);
        }
      }else box(0,H/2,-.11,L+.22,H,.22,wall);
      box(0,H-.14,.017,L,.276,.13,frame);
      box(0,H-.31,.068,L,.052,.113,isFilm?copper:accent);
      if(!front){
        box(0,.12,.017,L,.244,.086,frame);
        box(0,.262,.035,L,.031,.066,copper);
      }
      if(front) {
        for(const s of both){
          const length=L/2-1.24;
          box(s*(1.24+length/2),.107,.013,length,.212,.074,frame);
          box(s*1.252,1.27,.024,.136,2.54,.184,frame);
          const x=s*.603;
          if(!isFilm){
            for(const edge of both)box(x+edge*.556,1.245,.02,.079,2.49,.09,frame);
            box(x,.235,.02,1.073,.47,.091,frame);
            box(x,.208,.073,.935,.217,.018,steel);
            box(x,2.433,.027,1.071,.103,.108,frame);
            for(let j=0;j<2;j++)box(x,1.203+j*.112,.051,1.048,.071,.021,j?accent:porcelain);
            for(let j=0;j<7;j++)cyl(x+(j-3)*.126,1.046,.026,.022,.022,.015,porcelain,8,0,Q);
            plaque(x,1.542,.036,.215,.224,'推',accent,porcelain,{res:76});
          }else{
            box(x,1.245,.02,1.19,2.49,.089,frame);
            box(x,1.263,.067,1.01,2.27,.04,'#424359');
            box(x,1.624,.1,.34,.47,.037,ink);
            box(x,1.624,.13,.286,.416,.023,'#42617b');
          }
          box(s*.15,1.09,.139,.061,.51,.114,steel);
          box(s*.15,1.09,.202,.038,.474,.02,cream);
        }
        box(0,2.529,0,2.656,.13,.218,frame);
        box(0,2.63,.017,2.41,.181,.149,wall);
        box(0,2.851,.118,1.19,.351,.129,ink);
        plaque(0,2.851,.186,1.135,.303,'安全出口','#078a62','#f5ffe8',{res:224});
        patch(0,1.015,2.76,1.301,isFilm?'#54242e':frame,.014);
        for(let j=0;j<12;j++)patch(0,.48+j*.096,2.62,.029,isFilm?'#874947':'#766654',.016);
      }
    });
  }
  if(!isFilm){
    glazing(r);
    // Real depth outside the windows gives parallax as the player approaches.
    box(3,-.26,3,w+31,.44,d+31,'#acb7b1');
    function streetWindow(length,x,z,a){
      local(x,0,z,a,()=>{
        box(0,-.041,-5.95,length,.045,5.62,'#65747a');
        for(const t of both)patch(0,-5.95+2.32*t,length,.089,'#fff4c4',-.013);
        for(let i=-4;i<=4;i++)patch(i*4.18,-5.95,2.11,.089,'#ecd797',-.013);
        box(0,6,-12.36,length,12,3.91,'#e9d2b1');
        for(let j=0;j<3;j++){
          box(0,3.52+j*2.86,-10.24,length,.193,.46,'#e6eaeb');
          for(let i=1;i<length/2.56;i++){
            const s=i*2.56-length/2;
            box(s,4.972+j*2.86,-10.353,1.92,1.845,.129,rnd()>.45?'#668495':'#53707b');
            box(s,4.972+j*2.86,-10.261,.058,1.841,.081,'#e0e7d5');
            box(s,5.393+j*2.86,-10.262,1.919,.065,.073,'#b5cfd7');
          }
        }
        for(let i=0;i<length/5;i++){
          const u=5*i+2.51-length/2;
          box(u,1.413,-10.335,4.66,2.726,.162,'#50707b');
          box(u,2.945,-10.185,4.89,.816,.465,i%2?'#b85539':'#1b746b');
          for(let t=-3;t<=3;t++)box(u+t*.739,1.32,-10.171,.065,2.58,.056,'#d6d8ca');
          plaque(u,2.945,-9.943,4.16,.735,labels[(i+7+n)%14],null,cream,{res:224,tracking:.24});
        }
        for(let i=0;i<5;i++)tree((i-2)*5.34+.31,-8.91,5.03+rnd()*2,i%3);
      });
    }
    streetWindow(w+20,0,Z,P);
    if(east)streetWindow(d+15,X,0,-Q);
    function sideReturn(x,z,a){
      local(x,0,z,a,()=>{
        box(0,5.51,-.437,12.981,11.11,.877,'#e5ccab');
        for(let j=0;j<3;j++){
          box(0,2.856+j*3,.186,13.083,.246,.397,'#dfe8e6');
          for(let i=-2;i<=2;i++){
            box(i*2.496,1.411+j*3,.048,1.849,1.958,.103,'#63818a');
            box(i*2.496,1.411+j*3,.123,.066,1.958,.076,cream);
          }
        }
      });
    }
    sideReturn(-X-8.664,Z+5.125,Q);
    if(east)sideReturn(X+5.126,-Z-6.731,0);
    else sideReturn(X+8.657,Z+5.127,-Q);
    // A parked car and street furniture sit beyond the glazed storefront.
    if(n!==13&&n!==11){
      const parked=createCar({color:['#61717b','#b76452','#e5dabd','#529394'][n%4],variant:n%3});
      parked.root.position.set(n%2?X*.676:-X*.752,.008,Z+4.418);
      parked.root.rotation.y=n%2?Q:-Q;
      r.add(parked.root);
    }
    for(const s of both){
      for(let j=0;j<4;j++){
        const x=s*(2.776+j*1.831);
        cyl(x,.379,Z+2.831,.079,.094,.758,frame,10);
        cyl(x,.645,Z+2.831,.091,.091,.088,cream,10);
      }
      box(s*(X-.636),.281,Z+1.564,1.663,.563,.677,'#815c47');
      for(let i=0;i<7;i++){
        r.ball(s*(X-.636)+(i-3)*.207,.714,Z+1.564,.254,.425+rnd()*.177,.351,i%2?'#55804a':'#6a9558',1);
      }
    }
  }
  // Timber joists in the older lunch shops, suspended fluorescent panels in new shops.
  const rows=Math.max(3,Math.round(d/3.38));
  for(let i=0;i<rows;i++){
    const z=((i+.5)/rows-.5)*d;
    box(0,H-.058,z,w,.159,.192,isFilm?'#34323a':warm?frame:'#a7b3b4');
    if(!isFilm)for(let u=-1;u<=1;u++){
      const x=u*w*.319;
      if(warm&&u!==0)continue;
      led(x,H-.182,z,(shop?2.01:1.54),.26,shop?'#f5fff7':'#fff2bd');
    }
  }
  if(!isFilm)for(let t of both){
    box(t*X*.59,H-.03,-.62,1.131,.205,.704,'#c9cfc8');
    box(t*X*.59,H-.143,-.62,.977,.032,.566,ink);
    for(let i=0;i<6;i++)box(t*X*.59,H-.173,-.85+i*.091,.977,.024,.035,steel);
  }
  if(!isFilm){
    point(-w*.176,H-1.154,-d*.177,warm?0xffc684:0xffe6c0,warm?10:11,9);
    point(w*.2,H-1.174,d*.182,shop?0xc1e2ff:0xffe1b2,7.4,9);
    for(const t of both)plant(t*(X-.77),Z-.77,1.59,.283,n===12?accent:frame);
  }
}

function till(r,x,z,y=1.02){
  const {box,plane,cyl,sign}=r;
  box(x,y+.024,z,.44,.049,.315,rubber);
  box(x,y+.165,z,.103,.266,.121,steel);
  box(x,y+.331,z,.496,.361,.115,rubber);
  plane(x,y+.337,z+.062,.429,.263,'#18384a');
  for(let j=0;j<3;j++)box(x-.04,y+.404-j*.047,z+.069,.308-j*.062,.018,.008,'#c6f7e4');
  box(x,y+.281,z+.069,.429,.041,.008,'#e5a44c');
  box(x+.417,y+.05,z,.15,.116,.26,rubber);
  box(x+.417,y+.114,z+.062,.095,.022,.156,porcelain,0,-.11);
  cyl(x-.402,y+.099,z,.073,.069,.194,'#358d86');
  for(let i=0;i<4;i++)box(x-.4+.029*(i-1.5),y+.195,z,.017,.232,.017,i%2?vermilion:ink,0,0,.137*(1.5-i));
}
function counter(r,x,z,w,label,shade=r.accent,sale=true){
  const {box,rect,plaque,light}=r;
  box(x,.474,z,w,.964,.86,shade);
  box(x,.082,z,w+.045,.154,.898,r.frame);
  box(x,.911,z,w+.042,.064,.903,copper);
  box(x,.985,z,w+.161,.088,.996,'#ecce9e');
  light.panel(x,.856,z+.443,w-.087,.024,'#ffce79');
  for(let j=0;j<5;j++)for(const t of both)box(x+t*(w/2-.138-.079*j),.525,z+.436,.04,.66,.027,r.frame);
  if(label)plaque(x,.52,z+.45,Math.min(2.55,w-.97),.467,label,null,cream,{font:'STXingkai',tracking:.168});
  rect(x,z,w+.11,.973,1.017);
  if(sale)till(r,x-w*.29,z,1.028);
}
function chair(r,x,z,angle=0,paint=r.frame,pad=r.accent){
  const {box,rect,cyl,local}=r;
  local(x,0,z,angle,()=>{
    for(const a of both)for(const b of both)cyl(.218*a,.237,.196*b,.026,.034,.474,paint,7);
    box(0,.466,0,.529,.079,.515,paint);
    box(0,.526,0,.488,.052,.453,pad);
    for(const a of both)box(.215*a,.708,-.213,.045,.454,.048,paint);
    box(0,.843,-.21,.52,.242,.061,paint);
    box(0,.852,-.17,.442,.167,.024,pad);
    rect(0,0,.563,.571,.968);
  });
}
function sofa(r,x,z,angle=0,shade=r.accent,w=2.456){
  const {box,rect,local}=r;
  local(x,0,z,angle,()=>{
    box(0,.18,0,w-.13,.294,.789,r.frame);
    box(0,.415,0,w,.391,.928,shade);
    box(0,.799,-.374,w,.65,.221,shade,0,-.126);
    for(let s of both)box(s*(w/2-.102),.622,.049,.206,.416,.841,shade);
    const count=Math.max(2,Math.round(w/.825)),bw=(w-.483)/count;
    for(let j=0;j<count;j++){
      const u=(j-(count-1)*.5)*bw;
      box(u,.612,.118,bw-.022,.128,.691,shade);
      box(u,.866,-.173,bw-.029,.482,.174,shade,0,-.143);
      box(u,1.082,-.111,bw-.04,.018,.043,'#cdab81');
    }
    box(w*.29,.858,.126,.473,.468,.219,'#f2bf62',.201,-.15,.126);
    for(let t of both){
      box(w*.29-.017*t,.854+.141*t,.237,.449,.023,.016,'#fce6ad',.201,-.15,.126);
      box(t*(w*.5-.106),.819,.043,.187,.049,.793,'#cb9866');
    }
    rect(0,0,w,.963,1.13);
  });
}
function table(r,x,z,w,d,H=.8,top=oak){
  const {box,rect}=r;
  for(const a of both)for(const b of both)box(x+a*(w/2-.083),H*.49,z+b*(d/2-.083),.087,H*.98,.087,r.frame);
  box(x,H-.111,z,w-.155,.15,d-.128,elm);
  box(x,H-.042,z,w,.084,d,top);
  rect(x,z,w,d,H);
}
function cup(r,x,z,y,drink='#864528',vessel=porcelain){
  const {cyl,beam}=r;
  cyl(x,y+.017,z,.121,.104,.027,vessel);
  cyl(x,y+.089,z,.076,.051,.133,vessel);
  cyl(x,y+.158,z,.068,.068,.005,drink);
  for(let j=0;j<5;j++){
    const a=P*j/5,b=P*(j+1)/5;
    beam(x+.066+.054*Math.sin(a),y+.092+.043*Math.cos(a),z,x+.066+.054*Math.sin(b),y+.092+.043*Math.cos(b),z,.009,vessel,5);
  }
}
function jar(r,x,y,z,c='#f3b457',scale=1){
  const {cyl}=r;
  cyl(x,y+.123*scale,z,.095*scale,.103*scale,.246*scale,c,11);
  cyl(x,y+.126*scale,z,.103*scale,.105*scale,.114*scale,'#f6d99c',11);
  cyl(x,y+.26*scale,z,.101*scale,.106*scale,.041*scale,r.frame,11);
  cyl(x,y+.289*scale,z,.048*scale,.048*scale,.028*scale,copper,10);
}
function porcelainStack(r,x,y,z,layers=4,width=.171){
  for(let j=0;j<layers;j++){
    const rise=y+j*.044;
    r.cyl(x,rise+.05,z,width,width*.473,.102,porcelain,14);
    r.cyl(x,rise+.103,z,width*1.008,width*1.004,.013,'#317182',14);
    r.cyl(x,rise+.114,z,width,width,.013,porcelain,14);
  }
}


const bookTitles=['远山','楚辞','岳麓旧事','天工开物','湘江小记','星光集','寻路','吾家有猫','月光曲','三湘文集','城南旧梦','浮生六记'];
const bookColors=['#95582f','#eedabd','#bf5542','#cf973c','#395765','#637452','#bd7f75','#89a6a1','#e2c5a8','#35656f'];
const bookJackets=[
  poster('书巷','城南书店藏书录','#874633','#e9ab65'),
  poster('湘水','三湘人文地理志','#14514a','#70aea0'),
  poster('云麓','岳麓山四季随笔','#324660','#88b4b4')
];
function books(r,x,y,z,w,n){
  const {box,sign,rnd}=r;
  const width=w/n;
  for(let j=0;j<n;j++){
    const bx=x+width*(j+.5-n/2),h=.224+rnd()*.112,d=.18+rnd()*.036;
    const c=bookColors[Math.floor(rnd()*bookColors.length)];
    const t=(j*7+Math.floor((y+1.6)*20))%bookTitles.length;
    box(bx,y+h/2,z,width-.006,h,d,c);
    box(bx,y+h+.001,z,width*.81,.006,d*.93,cream);
    const inkColor=[1,3,7,8].includes(bookColors.indexOf(c))?ink:porcelain;
    box(bx,y+h-.029,z+d/2+.003,width*.75,.009,.009,inkColor);
    box(bx,y+.026,z+d/2+.003,width*.788,.015,.009,inkColor);
    if(j%2===0)sign(bx,y+h*.51,z+d/2+.003,.052,.149,bookTitles[t],{bg:null,fg:inkColor,vertical:true,res:108});
  }
}
const spreadArt=[0,1,2].map(id=>art(530,366,({c,text,rect,disc,line})=>{
  const rnd=randomStream(431+id);
  rect(0,0,530,366,'#fff3cc');
  for(const x of [0,265]){
    const grad=c.createLinearGradient(230,0,300,0);
    grad.addColorStop(0,'rgba(99,69,36,0)');grad.addColorStop(.5,'rgba(88,60,38,.28)');grad.addColorStop(1,'rgba(99,69,36,0)');
    rect(x,0,265,366,grad);
    text(x+131,34,['城南散记','橘洲渡口','四时花信'][id],19,ink,brush,'center');
    for(let i=0;i<18;i++){
      if(x===0&&i<8)continue;
      rect(x+27+(i%7===0?13:0),60+i*15,159+rnd()*43,3.3,'#756853');
    }
    text(x+130,344,String(76+(x?1:0)+id*24),12,ink,sans,'center');
  }
  rect(25,55,214,111,'#dfd69d');
  disc(169,89,24,vermilion);
  line([25,145,99,83,159,130,214,92,239,121,239,166,25,166],teal,1,true);
}));
function openBook(r,x,y,z,a,id){
  r.local(x,y,z,a,()=>{
    r.box(0,.007,0,.448,.014,.319,bookColors[id+2]);
    for(const s of both)r.box(s*.108,.026,0,.214,.027,.305,porcelain);
    r.sign(0,.042,0,.431,.302,spreadArt[id],{rx:-Q,res:353});
    r.box(.118,.043,.039,.02,.004,.328,id===0?vermilion:teal);
  });
}
function wallClock(r,x,y,z,angle=0,size=.363){
  r.local(x,y,z,angle,()=>{
    r.cyl(0,0,0,size,size,.088,r.frame,32,0,Q);
    r.cyl(0,0,.05,size*.903,size*.903,.026,porcelain,32,0,Q);
    for(let i=0;i<12;i++){
      const a=P*i/6;
      r.box(Math.sin(a)*size*.768,Math.cos(a)*size*.768,.067,.019,size*(i%3?.103:.196),.008,i%3?ink:vermilion,0,0,-a);
    }
    r.beam(0,0,.079,-size*.28,-size*.31,.079,.018,ink);
    r.beam(0,0,.082,size*.58,size*.31,.082,.013,ink);
    r.cyl(0,0,.093,.028,.028,.023,vermilion,8,0,Q);
  });
}
function publisher(r,x,z,a,label,n,low=false){
  const {box,rect,local,plaque,light,sign}=r;
  local(x,0,z,a,()=>{
    const w=low?3.31:3.51,L=low?3:6,d=low?.61:.495,H=L*.398+.16;
    box(0,H/2,low?0:-.059,w-.026,H,low?.038:d*.304,walnut);
    for(const s of [-1,0,1])box(s*(w/2-.056),H/2,0,.073,H,d+.072,elm);
    for(let i=0;i<L;i++){
      const y=.118+i*.398;
      box(0,y,0,w,.048,d,oak);
      for(const s of both)books(r,s*w*.247,y+.026,.149,w*.453,19);
      if(low)local(0,0,0,P,()=>{for(const s of both)books(r,s*w*.247,y+.026,.151,w*.453,19)});
      if(i%2===0)light.panel(0,y+.369,d*.42,w-.14,.018,'#ffdc91');
    }
    box(0,H,0,w+.044,.077,d+.077,oak);
    if(low){
      for(let j=0;j<5;j++){
        const bx=(j-2)*.647;
        for(let l=0;l<4;l++)box(bx,H+.063+l*.044,.062,.371,.04,.422,bookColors[(j+n)%bookColors.length]);
        sign(bx,H+.221,.062,.37,.408,bookJackets[(j+n)%3],{rx:-Q,res:237});
      }
    }else{
      box(0,H+.201,.07,w*.668,.337,.182,teal);
      plaque(0,H+.204,.17,w*.601,.282,label,null,cream,{tracking:.28});
    }
    rect(0,0,w+.06,d+.092,H+.23);
  });
}
function bookshop(r){
  const {X,Z,print,box,plant,plaque,npc,pendant,spot,sign,rect,cyl}=r;
  publisher(r,-4.456,-Z+.378,0,'文学随笔',0);
  publisher(r,4.456,-Z+.378,0,'历史人文',1);
  publisher(r,-X+.366,-3.46,Q,'自然科学',2);
  publisher(r,-X+.366,.361,Q,'校园读物',3);
  publisher(r,-X+.366,4.23,Q,'艺术画册',4);
  publisher(r,-2.91,-2.857,0,'',1,true);
  publisher(r,-2.91,.082,0,'',2,true);
  print(0,1.865,-Z+.09,4.77,2.632,prints[3]);
  box(0,2.24,-Z+.231,3.73,.844,.164,teal);
  plaque(0,2.24,-Z+.318,3.465,.722,'城南书局',null,cream,{font:'STXingkai',tracking:.32});
  counter(r,0,-Z+2.14,4.01,'新书到店');
  for(let i=0;i<3;i++){
    const x=.251+i*.546;
    for(let j=0;j<4;j++)box(x,1.047+j*.04,-Z+2.15,.394,.038,.505,bookColors[i+2]);
    sign(x,1.192,-Z+2.15,.38,.495,bookJackets[i],{res:192,rx:-Q});
  }
  plant(-4.94,-4.855,1.649,.285);
  plant(4.7,3.98,1.411,.245);
  table(r,4.118,-1.528,1.731,5.496);
  for(let i=0;i<3;i++){
    const z=-3.458+i*1.912;
    pendant(4.118,z,2.325,teal,.301);
    for(const s of both){
      chair(r,4.118+s*1.211,z,-Q*s);
      openBook(r,4.118+s*.516,.803,z,s*Q,(i+(s===1?1:0))%3);
      if(i!==1)cup(r,4.115+s*.611,z+.4,.801);
    }
    cyl(4.118,.819,z,.112,.11,.039,copper);
    cyl(4.118,1.038,z,.018,.018,.421,copper);
    box(4.118,1.252,z,.415,.126,.264,teal);
  }
  sofa(r,-3.4,4.891,P,'#466c56',3.17);
  table(r,-3.4,3.381,1.941,.789,.488);
  cup(r,-3.9,3.416,.489);cup(r,-2.9,3.325,.489);
  openBook(r,-3.4,.491,3.363,.231,0);
  box(3.69,.61,5.764,2.87,1.22,.623,elm);
  box(3.69,1.24,5.764,2.92,.077,.716,oak);
  for(let i=0;i<4;i++){
    const px=2.696+i*.662;
    box(px,1.598,5.764,.547,.61,.062,walnut);
    sign(px,1.602,5.724,.487,.575,bookJackets[i%3],{ry:P,res:219});
  }
  rect(3.69,5.764,2.95,.741,1.964);
  npc(-3.567,-1.62,0);npc(1.802,1.704,1.19);
  spot(0,-Z+3.458,'翻阅《书巷》','扉页夹着一张泛黄的借书卡。最后一次借阅恰好也是一个星期五。');
  spot(2.1,-2.42,'看窗边的书','杯沿还冒着热气。窗边那本《湘水》翻到了橘子洲。');
  spot(-2.95,2.505,'看看书签','书签上写着一行钢笔字。「读到这里，去散散步吧。」');
}

function projection(r,y,z,width,height){
  const {n,k,anim}=r;
  const artImage=canvas(1152,640,riverArt(n===1?2:1));
  const dark=artImage.getContext('2d');
  const fade=dark.createRadialGradient(119,113,4,119,113,484);
  fade.addColorStop(0,'rgba(18,25,41,.67)');fade.addColorStop(1,'rgba(18,25,41,0)');
  dark.fillStyle=fade;dark.fillRect(0,0,1152,640);
  const screen=canvas(1152,640),g=screen.getContext('2d');
  const map=textureFor(screen);
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const plane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}));
  plane.name='江上晚渡';plane.position.set(0,y,z);k.add(plane);
  const title=n===1?'橘洲暮色':'湘江夜渡',hue=n===1?'#ffc985':'#a1d7ea';
  let previous=-1;
  function run(t){
    const frame=Math.floor(t*15);
    if(previous===frame)return;
    previous=frame;g.drawImage(artImage,0,0);
    const x=(t*34+307)%1490-164;
    g.save();
    g.translate(x,494+Math.sin(2.78*t)*1.56);
    g.fillStyle=hue;
    for(let j=0;j<12;j++){
      g.globalAlpha=.75-j*.055;
      g.fillRect(-76-13*j,-2+Math.sin(t+j*.823)*9,8+j,2.53);
    }
    g.globalAlpha=1;
    g.fillStyle=ink;g.beginPath();
    g.moveTo(-89,-19);g.lineTo(108,-19);g.lineTo(79,0);g.lineTo(-78,0);g.fill();
    g.fillRect(-49,-42,103,26);
    g.fillStyle=cream;
    for(let i=0;i<6;i++)g.fillRect(-43+i*15,-39,10,13);
    g.fillStyle=vermilion;g.fillRect(-62,-48,132,7);
    g.fillStyle=hue;g.fillRect(12,-60,6,12);
    g.restore();
    g.font='700 89px '+brush;g.fillStyle=cream;g.fillText(title,64,141);
    g.fillRect(68,171,78,4);g.font='bold 23px '+sans;g.fillText('星城风物志  ·  第 '+(n===1?'一':'二')+' 辑',70,220);
    g.fillStyle='#131c34';g.fillRect(0,0,1152,26);g.fillRect(0,614,1152,26);
    map.needsUpdate=true;
  }
  run(0);anim(run);
}
function cinema(r){
  const {n,X,Z,H,w,d,box,cyl,local,rect,plaque,light,npc,spot,point,print,accent}=r;
  const modern=n===6,screenW=w*.68,screenH=screenW*9/16*.66;
  const shade=modern?'#a92943':'#297464',metal=modern?'#191d38':'#43322c';
  const sy=1.147+screenH/2;
  box(0,.198,-Z+.773,w-.336,.396,1.559,metal);
  box(0,.422,-Z+.773,w-.262,.07,1.572,accent);
  rect(0,-Z+.773,w-.262,1.566,.465);
  box(0,sy,-Z+.369,screenW+.393,screenH+.391,.247,'#141925');
  projection(r,sy,-Z+.502,screenW,screenH);
  for(const s of both){
    for(let i=0;i<9;i++){
      const x=s*(screenW/2+.176+(X-screenW/2)*i/9);
      cyl(x,H*.51,-Z+.41,.257,.313,H, i%2?'#a03837':'#762733',10);
    }
    local(s*(X-.021),0,0,-s*Q,()=>{
      for(let j=0;j<8;j++){
        const x=(j-3.5)*d*.104;
        box(x,H*.52,.067,d*.095,H*.745,.115,j%2?'#383c51':'#433d52');
        if(j%2){
          box(x,H*.5,.144,.326,H*.442,.115,copper);
          light.panel(x,H*.5,.207,.145,H*.427,modern?'#ffb962':'#ffe5a5');
        }
      }
      for(let i=0;i<3;i++)light.panel(0,.247+.063*i,.129,d*.879,.014,i===1?'#ef4933':'#fec567');
    });
    box(s*X*.885,1.161,-Z+1.217,.783,1.9,.607,rubber);
    for(let j=0;j<2;j++){
      const x=s*X*.885,y=.65+j*.73;
      cyl(x,y,-Z+1.534,.286,.286,.058,'#151927',20,0,Q);
      cyl(x,y,-Z+1.59,.095,.095,.071,'#484354',18,0,Q);
    }
    local(s*(X-.922),0,Z-.18,P,()=>print(0,2.126,0,1.04,1.53,poster('周五','江畔放映夜',accent,copper),metal));
  }
  const count=modern?7:5,rows=modern?7:5;
  for(let i=0;i<rows;i++)for(const s of both){
    const z=-Z+3.859+i*(d-6.59)/(rows-1);
    const a=modern?1.195:1.058,b=.88,span=count*b;
    rect(s*(a+span/2),z,span+.075,.992,1.226);
    for(let j=0;j<count;j++){
      const x=s*(a+(j+.5)*b);
      box(x,.263,z,.585,.5,.578,metal);
      box(x,.482,z-.067,.711,.222,.717,shade,.0,.042);
      box(x,.832,z+.301,.791,.872,.223,shade,0,.099);
      box(x,1.148,z+.275,.624,.243,.227,shade,0,.126);
      box(x,.895,z+.43,.664,.478,.035,metal,0,.10);
      box(x,1.209,z+.414,.579,.027,.03,modern?'#d06267':'#61a275',0,.111);
      for(const dx of both)box(x+dx*.301,.865,z+.459,.016,.361,.036,shade,0,.111);
      if(j===0){
        plaque(x,.99,z+.478,.361,.132,String(i+1)+' 排',copper,ink,{res:104,rx:.083});
      }
      for(const side of both)box(x+side*.379,.606,z,.097,.184,.847,metal);
      cyl(x+.379,.703,z-.315,.058,.058,.031,copper,8);
      cyl(x+.379,.718,z-.315,.047,.047,.018,rubber,8);
      if((i*5+j)%7===2){
        cyl(x+.379,.829,z-.315,.063,.048,.201,vermilion,10);
        cyl(x+.379,.941,z-.315,.068,.068,.028,porcelain,11);
        cyl(x+.379,1.021,z-.315,.009,.009,.166,cream,6);
      }
    }
    r.patch(s*.957,z,.064,.324,'#f1b84c',.014);
    light.panel(s*a,.476,z+.4,.035,.088,'#ffb65c');
  }
  box(0,H-.657,Z-.932,.153,1.14,.135,ink);
  box(0,H-1.39,Z-.918,1.288,.548,.961,metal);
  cyl(0,H-1.39,Z-1.496,.224,.216,.337,rubber,20,0,Q);
  cyl(0,H-1.39,Z-1.676,.176,.192,.091,'#9dbfc6',20,0,Q);
  light.panel(0,H-1.39,Z-1.727,.222,.219,'#fff3c2');
  for(const t of both){
    light.panel(t*.956,.036,-.352,.034,d-3.869,'#f0ba69',0,-Q);
    local(t*3.65,0,Z-.131,P,()=>{
      print(0,1.742,0,1.242,1.895,poster(t===1?'晚渡':'橘洲',t===1?'江畔电影节':'周末特映','#385063','#b75948'));
      plaque(0,3.129,.067,3.542,.589,labels[n],accent);
    });
  }
  point(0,H*.55,-Z+3.095,modern?0x97bfff:0xffb17a,25,9);
  point(0,H*.52,Z-2.271,0xff9b68,10,8);
  npc(-2.83,Z-1.321,-.31);
  spot(0,-Z+2.52,'看一会儿电影',modern?'渡船的灯影被江水揉碎，散作一片金色的星星。':'汽笛声从画面深处飘出来，轮船慢慢驶过橘子洲。');
  spot(3.415,Z-1.076,'看下场海报','周五黄昏场还余两张连座。检票口旁放着一叠手绘明信片。');
}

function photoStudio(r){
  const {X,Z,H,box,beam,cyl,ball,rect,circle,local,print,sign,plaque,npc,spot,light}=r;
  const x=-1.462;
  box(x,1.67,-Z+.157,5.538,3.383,.131,'#77b1d1');
  box(x,.014,-Z+2.335,5.538,.027,4.473,'#77b1d1');
  // Seamless cove curves the portrait backdrop down onto the floor.
  for(let i=0;i<10;i++){
    const a=(i+.5)*Q/10;
    box(x,.526-.499*Math.sin(a),-Z+.724-.498*Math.cos(a),5.54,.09,.026,'#77b1d1',0,Q-a);
  }
  for(let j=0;j<3;j++)cyl(x,3.475+j*.174,-Z+.21,.102,.102,5.813,['#77b1d1','#fff5db','#c94340'][j],16,0,0,Q);
  for(const s of both){
    const t=x+s*2.828;
    box(t,1.798,-Z+.281,.085,3.66,.108,rubber);
    for(let j=0;j<3;j++){
      const a=2*j*P/3;
      beam(t,-.004,-Z+.314,t+.415*Math.sin(a),.026,-Z+.345+.329*Math.cos(a),.029,rubber);
    }
    const a=x+s*2.994,b=-2.385;
    for(let j=0;j<3;j++)beam(a,.563,b,a+.45*Math.sin(2*j*P/3),.023,b+.45*Math.cos(2*j*P/3),.031,ink);
    cyl(a,1.184,b,.023,.032,2.213,rubber);
    circle(a,b,.392,2.44);
    local(a,2.263,b,-s*2.29,()=>{
      cyl(0,0,0,.626,.181,.68,rubber,8,0,Q);
      cyl(0,0,.341,.603,.6,.042,cream,8,0,Q);
      light.panel(0,0,.363,.831,.831,'#fffde9');
      box(0,-.07,-.372,.212,.194,.322,rubber);
    });
  }
  const az=-.279;
  for(let j=0;j<3;j++)beam(x,1.135,az,x+.575*Math.sin(2*j*P/3),.022,az+.575*Math.cos(2*j*P/3),.041,steel);
  cyl(x,1.183,az,.047,.065,.68,rubber);
  box(x,1.547,az,.413,.285,.22,rubber);
  box(x,1.581,az+.116,.214,.185,.024,'#506573');
  box(x,1.749,az,.156,.097,.19,ink);
  cyl(x,1.54,az-.262,.137,.103,.342,ink,16,0,Q);
  cyl(x,1.54,az-.427,.137,.137,.029,vermilion,16,0,Q);
  cyl(x,1.54,az-.454,.12,.12,.046,'#4380a5',16,0,Q);
  circle(x,az,.523,1.75);
  cyl(x,.426,-4.749,.347,.356,.114,elm,18);
  cyl(x,.21,-4.749,.049,.062,.448,rubber);
  cyl(x,.05,-4.749,.273,.333,.075,ink);
  circle(x,-4.749,.337,.489);
  print(3.454,2.057,-Z+.073,3.752,2.171,prints[1]);
  plaque(3.476,3.693,-Z+.112,4.77,.703,'湘江照相馆',null,ink,{tracking:.32,font:'STXingkai'});
  for(const t of both)local(t*(X-.134),0,0,-t*Q,()=>{
    for(let j=0;j<4;j++){
      print((j-1.5)*2.996,1.968,.076,2.425,1.4,prints[(j+(t>0?2:0))%4],walnut);
      plaque((j-1.5)*2.996,1.013,.028,1.662,.223,['山水洲城','江上灯火','橘洲落霞','麓山初晴'][(j+(t>0?2:0))%4],null,ink,{res:182});
    }
  });
  // A strip of proofs hanging from clips, next to the portrait backdrops.
  beam(1.811,1.033,-Z+.195,5.243,1.033,-Z+.195,.009,walnut);
  for(let i=0;i<8;i++){
    const x=2.069+i*.414;
    box(x,.872,-Z+.212,.361,.31,.027,porcelain);
    sign(x,.887,-Z+.231,.317,.23,prints[i%4],{res:156});
    box(x,1.027,-Z+.244,.048,.102,.06,oak);
  }
  plaque(-5.189,2.016,-Z+.021,1.369,.713,'肩膀放松',r.accent,cream,{font:'KaiTi',res:224});
  plaque(-5.189,1.467,-Z+.021,1.369,.321,'像刚听到下课铃一样笑',r.accent,cream,{res:236});
  counter(r,3.777,1.667,3.429,'冲印取件');
  for(let j=0;j<4;j++) {
    const cx=4+j*.285;
    box(cx,1.08,1.712,.237,.106,.147,j%2?walnut:ink);
    cyl(cx,1.092,1.826,.049,.066,.135,steel,14,0,Q);
  }
  sofa(r,-3.623,4.951,P,'#858e8f',2.657);
  table(r,-3.623,3.359,1.921,.68,.501);
  for(let i=0;i<4;i++)sign(-4.18+i*.354,.514,3.358,.315,.224,prints[i],{rx:-Q,res:135});
  npc(3.01,-4.817,0);
  spot(x,-3.458,'看拍摄背景','蓝色幕布旁写着一行提示。「肩膀放松，像刚听到下课铃一样笑。」');
  spot(3.789,-Z+1.291,'翻看冲印样片','几幅样片从早到晚，拍下了同一座桥。桥上的灯刚亮起来那张，颜色最好看。');
}


const goods=['#da5635','#efb44f','#2c8c7d','#f8e5b3','#dd958d','#3d5b89','#7b9960'];
function retailShelf(r,x,z,a,tag,style=0,low=false){
  const {local,box,light,plaque,rect,rnd,cyl}=r;
  local(x,0,z,a,()=>{
    const w=3.91,rows=low?3:5,H=.175+.438*rows,depth=low?.896:.605;
    box(0,.089,0,w,.178,depth,r.frame);
    box(0,H*.5,low?0:-.23,w-.084,H,.094,low?steel:r.accent);
    for(let i=0;i<rows;i++){
      const h=.174+i*.438;
      box(0,h,0,w,.053,depth,porcelain);
      for(const s of low?both:[1]){
        const dz=s*(low?.232:.041);
        for(let j=0;j<5;j++){
          const m=i+j*3+style;
          const label=goods[m%goods.length];
          const u=(j-2)*.766;
          for(let l=0;l<3;l++){
            const bx=u+(l-1)*.243;
            if(style===4 || m%5===0){
              // Caps and raised bands on the plastic beverage bottles.
              const hue=[teal,'#ff8930','#c82a30','#85a8bd','#91a65a'][(i+j)%5];
              cyl(bx,h+.146,dz,.09,.089,.239,hue,8);
              cyl(bx,h+.279,dz,.043,.091,.048,hue,8);
              cyl(bx,h+.323,dz,.041,.041,.047,label,8);
              cyl(bx,h+.164,dz,.092,.092,.104,cream,8);
            }else if(style===1||m%4===0){
              // Only the lip of each nested bowl is visible along these shelves.
              const layers=2+(i+j)%4, stack=.091+.042*layers;
              cyl(bx,h+.024+stack/2,dz,.107,.069,stack,porcelain,9);
              for(let l=0;l<layers;l++){
                const rim=.112-.0069*l;
                cyl(bx,h+.019+stack-.042*l,dz,rim,rim,.013,teal,9);
              }
            }else{
              const sz=.234+rnd()*.115;
              box(bx,h+.027+sz/2,dz,.221,sz,.253,label);
              box(bx,h+.042+sz/2,dz+s*.13,.161,.078,.01,cream);
              box(bx,h+.148,dz+s*.137,.092,.022,.01,r.frame);
              box(bx,h+.036,dz+s*.13,.221,.022,.01,'#e3bb85');
            }
          }
          box(u,h-.004,s*(depth/2+.014),.201,.078,.025,i===1?'#ffe668':cream);
          box(u,h-.002,s*(depth/2+.032),.112,.028,.015,rubber);
        }
      }
    }
    for(const s of both)box(s*w/2,H/2,0,.068,H,depth+.067,r.frame);
    box(0,H,0,w+.187,.095,depth+.128,r.frame);
    if(!low){
      box(0,H+.249,-.018,w,.432,.475,r.accent);
      plaque(0,H+.284,.234,w-.431,.348,tag,null,cream,{tracking:.24});
      light.panel(0,H-.046,.301,w-.06,.022,'#fff4cb');
    }
    rect(0,0,w+.19,depth+.128,H+.288);
  });
}
function brandPanel(r,title,sub,base=r.accent){
  const {box,plaque,light,Z,H,w}=r;
  const w0=Math.min(w*.379,6.81);
  box(0,H-.97,-Z+.123,w0,.937,.198,base);
  light.panel(0,H-1.443,-Z+.209,w0,.023,'#ffc573');
  plaque(0,H-.96,-Z+.235,w0-.32,.807,title,null,cream,{font:'STXingkai',tracking:.233,res:585});
  if(sub)plaque(0,H-1.741,-Z+.071,w0-.216,.421,sub,null,r.frame,{res:432,tracking:.205});
}
function produce(r,x,z,id){
  const {box,rect,ball,beam,plaque,rnd}=r;
  const name=['砂糖橘','红辣椒','香  梨','西红柿','青椒','紫苏桃子'][id];
  const hue=['#ff931e','#d52c22','#b3c748','#ee4831','#49813a','#f28d7b'][id];
  box(x,.394,z,2.758,.728,1.621,'#476659');
  box(x,.777,z,2.86,.141,1.72,oak);
  for(const s of both){
    for(let j=0;j<3;j++){
      box(x+s*1.392,.815+j*.12,z,.082,.102,1.752,elm);
      box(x,.815+j*.12,z+s*.842,2.836,.102,.069,oak);
    }
    box(x+s*1.295,.938,z+.858,.144,.404,.066,elm);
  }
  for(let i=0;i<11;i++)for(let j=0;j<6;j++){
    const px=x+(i-5)*.242+rnd()*.06,pz=z+(j-2.5)*.253+rnd()*.047;
    const h=1.008+.127*Math.cos((i-5)*.326)*Math.cos((j-2.5)*.493)+rnd()*.042;
    if(id===1||id===4){
      r.local(px,h,pz,rnd()*P,()=>{
        for(const side of both){
          const u=side*.059,l=.025*side;
          beam(u-.023,l,-.119,u+.027,l+.024,.067,.052,hue,6);
          beam(u+.027,l+.024,.067,u+.064,l+.03,.114,.029,hue,5);
          beam(u-.023,l,-.119,u-.052,l+.068,-.147,.013,teal,5);
        }
      });
    }else{
      const rr=.11+rnd()*.024;
      const tone=new T.Color(hue).multiplyScalar(.813+.32*rnd());
      ball(px,h,pz,rr,id===2?rr*1.26:rr*.881,rr,'#'+tone.getHexString(),1);
      ball(px,h+rr*.895,pz,.042,.014,.032,'#557633');
    }
  }
  plaque(x,.907,z+.904,1.618,.363,name+'  '+[5,4,6,3,4,7][id]+' 元 / 斤','#173f32',cream,{border:'#d1b777',tracking:.018});
  rect(x,z,2.851,1.83,1.24);
}
function market(r){
  const {n,X,Z,w,d,H,box,local,print,plaque,spot,npc,plant,rect,cyl,light}=r;
  const grocery=n===4,sports=n===11;
  brandPanel(r,labels[n],grocery?'今 晨 到 货':sports?'运动生活馆':'日 用 百 货');
  const labelsA=grocery?['鲜牛乳','酸奶冷藏','茶饮果汁','冰镇汽水']:sports?['运动水杯','户外装备','健身补给','球拍护具']:['餐具瓷器','收纳清洁','纸品文具','文创礼盒'];
  for(const s of both){
    retailShelf(r,s*(X-2.417),-Z+.492,0,labelsA[s===1?0:1],grocery?4:s<0&&!sports?1:3);
    retailShelf(r,-X+.463,s*2.285,Q,labelsA[s===1?2:3],grocery?4:2);
  }
  counter(r,0,-Z+1.423,4.204,'收银台');
  if(grocery){
    box(.898,1.176,-Z+1.501,.602,.269,.406,teal);
    box(.898,1.337,-Z+1.501,.664,.072,.48,steel);
    plaque(.898,1.191,-Z+1.712,.478,.168,'0.00   千克',ink,'#95e79b',{tracking:0,res:126});
    for(const s of both)for(let i=0;i<3;i++)produce(r,s*3.262,-3.001+i*3.364,i+(s===1?3:0));
    for(let j=0;j<3;j++){
      const x=(j-1)*3.579;
      for(const s of both)cyl(x+s*.721,3.553,.188,.008,.008,1.095,steel);
      box(x,3.069,.188,1.946,.655,.084,teal);
        for(const s of both)plaque(x,3.069,.188+s*.048,1.881,.565,['鲜果区','当季鲜蔬','今日特价'][j],null,cream,{res:268,ry:s<0?P:0});
    }
    spot(-3.252,-1.398,'闻闻砂糖橘','小小的果子挨在一起，有一颗还连着刚摘下的叶子。');
    spot(3.322,5.279,'看看紫苏桃子','桃子切片，紫苏拌匀，装进冰柜里。夏天的长沙总少不了这一口。');
    npc(1.092,.84,Q);npc(-1.227,-3.511,-Q);
    local(X-.143,0,.056,-Q,()=>{
      for(const [x,word] of [[-4.353,'今日鲜果'],[0,'菜篮子'],[4.353,'应季蔬菜']]){
        print(x,1.824,0,2.389,1.819,poster(word,'每天清晨送到',teal,x===0?copper:'#c87653'));
      }
    });
  }else if(sports){
    for(const s of both){
      local(s*4.039,0,1.42,0,()=>{
        box(0,.126,0,4.941,.252,1.746,r.frame);
        box(0,.287,0,4.975,.071,1.759,'#dee9e7');
        rect(0,0,4.982,1.761,2.28);
        for(const t of both)cyl(t*2.294,1.27,0,.041,.048,2.176,steel);
        r.beam(-2.34,2.34,0,2.34,2.34,0,.042,steel);
        for(let i=0;i<6;i++){
          const x=-1.914+.761*i,c=goods[(i+(s>0?1:3))%7];
          const band=i%3===0?ink:cream;
          r.beam(x,2.356,0,x,2.142,0,.018,steel);
          for(const t of both){
            r.beam(x,2.142,0,x+t*.284,1.969,0,.024,elm);
            box(x+t*.273,1.898,0,.193,.311,.075,c,0,0,t*.706);
            box(x+t*.336,1.807,0,.194,.033,.084,band,0,0,t*.706);
          }
          box(x,1.711,0,.437,.667,.106,c);
          box(x,2.031,0,.163,.051,.119,band);
          box(x,1.421,0,.437,.053,.11,band);
          plaque(x,1.782,.063,.32,.193,String(i+15),null,band,{tracking:0,res:99});
          for(const e of both){
            box(x+.081*e,.371,.435,.124,.076,.321,porcelain);
            box(x+.081*e,.449,.435,.127,.091,.298,c);
            box(x+.081*e,.502,.352,.138,.071,.15,c);
          }
        }
      });
      const x=4.011*s;
      table(r,x,-3.086,3.589,1.502,.79,'#e1cc9c');
      for(let i=0;i<6;i++){
        const a=x+(i-2.5)*.561;
        const z=-3.09+(i%2)*.225;
        cyl(a,.845,z,.164,.235,.065,r.frame);
        const sphere=new T.Mesh(new T.SphereGeometry(.212,16,12),new T.MeshLambertMaterial({color:s>0?0xeb732a:0x4e88bb}));
        sphere.position.set(a,1.055,z);r.add(sphere);
        for(let k=0;k<3;k++){
          for(let j=0;j<16;j++){
            const sample=t=>[a+.211*Math.sin(t)*Math.cos(k*P/3),1.055+.211*Math.cos(t),z+.211*Math.sin(t)*Math.sin(k*P/3)];
            r.beam(...sample(j*P/8),...sample((j+1)*P/8),.009,s>0?rubber:porcelain,4);
          }
        }
      }
    }
    spot(-4.089,3.152,'挑选运动衫','衣架上有一排拼色球衣。白色包边的那件，很像球场上跑过的背影。');
    spot(3.986,-1.434,'掂一掂篮球','新球表面的纹路摸着有点扎手。气打得刚好，弹起来干脆利落。');
    npc(-1.34,-3.616,-Q);npc(1.159,3.551,1.15);
  }else{
    for(const s of both)for(let i=0;i<3;i++)retailShelf(r,s*3.492,-3.32+3.472*i,0,'',i===1?1:0,true);
    for(const s of both){
      print(s*1.727,2.253,-Z+.147,1.369,1.826,poster(s>0?'新刊':'新茶',s>0?'时光文库':'春日清茶',s>0?teal:ink,s>0?copper:'#168a72'));
      for(let i=0;i<5;i++){
        box(3.956*s,.116+i*.103,6.615,1.116,.161,.647,vermilion);
        box(3.956*s,.223+i*.103,6.615,1.171,.057,.694,'#e2a447');
      }
      rect(3.956*s,6.615,1.173,.695,.674);
    }
    spot(-3.475,1.16,'看餐具花纹','白瓷碗边沿的青线，像湘江涨水时留在石阶上的一条浅痕。');
    spot(0,-Z+2.78,'翻看小票','票背印着本周的特价清单。把三张小票攒齐，还能换一个帆布包。');
    npc(2.659,-1.832,0);npc(-2.482,4.696,0);
  }
}


function teaSet(r,x,y,z,shade){
  const {box,cyl,ball,beam}=r;
  box(x,y+.033,z,.701,.066,.419,walnut);
  for(let i=0;i<11;i++)box(x+(i-5)*.061,y+.07,z,.036,.013,.383,elm);
  const tx=x-.108;
  ball(tx,y+.191,z,.157,.107,.126,shade,1);
  cyl(tx,y+.284,z,.071,.106,.024,shade,12);
  ball(tx,y+.32,z,.025,.023,.026,shade,1);
  beam(tx+.101,y+.18,z,tx+.22,y+.26,z,.034,shade,7);
  beam(tx+.21,y+.25,z,tx+.245,y+.296,z,.022,shade,7);
  for(let i=0;i<6;i++){
    const point=t=>[tx-.115-Math.sin(t)*.11,y+.207+Math.cos(t)*.069,z];
    beam(...point(i*P/6),...point((i+1)*P/6),.016,shade,7);
  }
  for(const s of both){
    cyl(x+.232,y+.124,z+s*.106,.067,.046,.096,porcelain);
    cyl(x+.232,y+.174,z+s*.106,.059,.058,.004,'#a65c26');
  }
}
function noodles(r,x,y,z,color){
  const {cyl,beam,ball,rnd}=r;
  cyl(x,y+.092,z,.227,.11,.185,porcelain,16);
  cyl(x,y+.18,z,.228,.228,.026,teal,16);
  cyl(x,y+.2,z,.231,.231,.014,porcelain,16);
  cyl(x,y+.21,z,.213,.211,.009,color,16);
  for(let j=0;j<4;j++){
    for(let i=0;i<11;i++){
      const a=i*P/6,b=a+P/6;
      const r1=.132+j*.017;
      beam(x+Math.sin(a)*r1,y+.216,z+Math.cos(a)*r1,x+Math.sin(b)*r1,y+.219,z+Math.cos(b)*r1,.0051,cream,4);
    }
  }
  for(let j=0;j<9;j++){
    const a=P*j/4.5;
    ball(x+.085*Math.sin(a),y+.218,z+.088*Math.cos(a),.053,.015,.058,j%3?cream:'#6c4a32');
    const b=rnd()*2*P;
    ball(x+.145*Math.sin(b),y+.229,z+.146*Math.cos(b),.024,.018,.026,j%3?'#61a74b':vermilion);
  }
  for(const k of both)beam(x+.175+k*.03,y+.222,z-.208,x+.054+k*.019,y+.237,z+.245,.009,walnut,6);
}
function spicyPan(r,x,y,z){
  const {cyl,box,ball,beam}=r;
  cyl(x,y+.043,z,.392,.421,.089,walnut,22);
  cyl(x,y+.155,z,.397,.314,.154,rubber,24);
  cyl(x,y+.214,z,.408,.407,.043,steel,24);
  cyl(x,y+.236,z,.384,.384,.021,'#852714',24);
  for(const s of both)box(x+s*.437,y+.213,z,.148,.072,.191,rubber);
  for(let j=0;j<14;j++){
    const t=j*2.39,px=x+Math.cos(t)*.274*(j%3?.98:.486),pz=z+Math.sin(t)*.274*(j%3?.98:.486);
    const py=y+.277+.033*(j%4);
    ball(px,py,pz,.078,.052,.096,j%3?vermilion:'#ec712b',1);
    for(const s of both) {
      beam(px,py,pz,px+s*.061,py+.014,pz-.096,.019,vermilion);
      ball(px+s*.059,py+.014,pz-.105,.032,.022,.049,'#ec6a36');
    }
    if(j%3===1)ball(px+.058,py+.029,pz+.071,.051,.024,.046,'#69a146');
    for(let l=0;l<3;l++)ball(px+.018*l,py+.006*l,pz+.067+.022*l,.059-.009*l,.037,.036,'#d6441e');
    for(const s of both){
      ball(px+s*.026,py+.036,pz-.067,.009,.008,.011,ink);
      beam(px+s*.031,py+.029,pz-.073,px+s*.071,py+.058,pz-.158,.0036,'#d17435',4);
    }
  }
}
function gardenLamp(r,x,y,z){
  const {cyl,ball,beam,H,light}=r;
  beam(x,H,z,x,y+.5,z,.013,rubber);
  cyl(x,y+.445,z,.153,.153,.094,copper);
  ball(x,y+.159,z,.326,.359,.325,'#c23a21',2);
  for(let i=0;i<9;i++){
    const a=(i-4)*.062,b=.338*Math.sqrt(1-(a/.36)**2);
    cyl(x,y+.159+a,z,b,b,.013,'#f68c48',18);
  }
  cyl(x,y-.157,z,.114,.114,.089,copper);
  cyl(x,y-.332,z,.022,.041,.28,'#bd3218',9);
  light.panel(x,y-.208,z,.168,.168,'#ffd391',0,-Q);
}

const menus = {
  3: [['桂花乌龙','十八元'],['安化黑茶','二十元'],['茉莉花茶','十五元'],['擂茶拼盘','二十二元']],
  7: [['肉丝汤粉','十元'],['牛腩盖码粉','十四元'],['酸豆角拌粉','九元'],['煎鸡蛋','两元']],
  8: [['辣椒炒肉','二十八元'],['小炒黄牛肉','三十八元'],['紫苏煎黄瓜','十六元'],['丝瓜蛋汤','十二元']],
  9: [['手冲咖啡','十八元'],['椰乳拿铁','十六元'],['橙香美式','十四元'],['桂花牛奶','十二元']],
  10:[['紫苏口味虾','五十八元'],['蒜蓉小龙虾','六十八元'],['凉拌毛豆','十二元'],['冰甜酒','八元']],
  12:[['鲜橙气泡水','九元'],['盐渍柠檬','八元'],['青提乌龙','十二元'],['桂花冰豆花','六元']]
};
function beverage(r,x,y,z,kind){
  const {cyl,beam,ball}=r;
  const shade=kind%2?lemon:'#ff891a';
  cyl(x,y+.126,z,.095,.067,.258,shade,14);
  cyl(x,y+.116,z,.089,.083,.069,porcelain,14);
  cyl(x,y+.263,z,.101,.101,.024,porcelain,14);
  ball(x,y+.259,z,.096,.06,.096,'#ffedbc',1);
  beam(x,y+.22,z,x+.072,y+.451,z,.012,teal);
  cyl(x-.062,y+.306,z,.063,.063,.019,'#f37923',15,0,Q);
  cyl(x-.062,y+.306,z+.012,.048,.048,.006,lemon,15,0,Q);
}
function steam(r,sources) {
  const on=canvas(48,48,(c)=>{
    const g=c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'rgba(255,248,228,.68)');g.addColorStop(1,'rgba(255,248,228,0)');
    c.fillStyle=g;c.fillRect(0,0,48,48);
  });
  const geometry=new T.BufferGeometry(),count=8*sources.length,coords=new Float32Array(3*count);
  geometry.setAttribute('position',new T.BufferAttribute(coords,3));
  const mat=new T.PointsMaterial({size:.269,map:textureFor(on),transparent:true,depthWrite:false,opacity:.153});
  const cloud=new T.Points(geometry,mat);cloud.frustumCulled=false;r.add(cloud);
  function step(t){
    for(let i=0;i<count;i++){
      const [x,y,z]=sources[Math.floor(i/8)];
      const p=(t*.478+i*.4046)%1;
      coords[3*i]=x+.083*Math.sin(t+i)+.098*p;
      coords[3*i+1]=y+.543*p;
      coords[3*i+2]=z+.094*Math.sin(i*3.872+t*.77);
    }
    geometry.attributes.position.needsUpdate=true;
  }
  step(0);r.anim(step);
}
function hospitality(r){
  const {n,X,Z,w,H,box,cyl,sign,beam,local,plaque,print,rug,plant,pendant,spot,npc,frame,light}=r;
  const tea=n===3,mifen=n===7,localFood=n===8,cafe=n===9,spicy=n===10,fizz=n===12;
  const drinks=tea||cafe||fizz;
  const colors=tea?'#53634b':mifen?'#1a6669':spicy?'#833421':cafe?'#31483b':fizz?'#df6f1f':'#87392b';
  const shade=spicy?'#a03f25':tea?'#3b4e42':mifen?'#216365':cafe?'#386555':fizz?'#f6ab3d':'#a34231';
  const steamPos=[];
  const Y=H-1.414, bz=-Z+2.405;
  const menu=priceMenu(tea?'春泉茶单':spicy?'今日夜宵':drinks?'今日特调':'手写菜单',menus[n],colors);
  const title=labels[n];
  const dist=tea?3.929:spicy?3.671:3.225;
  const center=(cafe||fizz||mifen)?2.145:2.104;
  const ceilingH=H-.593;
  if(!drinks){
    for(let i=0;i<10;i++){
      const rowY=.148+i*.278;
      for(let j=0;j<Math.floor(w/.565);j++)box(-X+.291+j*.565,rowY,-Z+.024,.557,.272,.046,spicy?'#365153':'#d6e1d3');
    }
  }
  box(0,ceilingH,-Z+.218,w-.45,.88,.238,colors);
  plaque(0,ceilingH,-Z+.348,5.922,.817,title,null,cream,{font:'STXingkai',tracking:.312,res:680});
  for(const s of both)for(let j=0;j<6;j++){
    box(s*(X-.531-j*.174),ceilingH,-Z+.369,.082,.653,.069,copper);
  }
  const mW=Math.min(2.289,w*.204);
  print(-X*.693,Y-.617,-Z+.189,mW,mW*.651,menu,frame);
  if(cafe||tea||fizz)print(X*.687,Y-.597,-Z+.178,mW,mW*.613,prints[tea?3:fizz?2:0],frame);
  else print(X*.691,Y-.62,-Z+.181,mW,mW*.606,spicy?prints[1]:prints[3],frame);
  const boardW=w*.38;
  for(let j=0;j<3;j++){
    const py=1.083+j*.411;
    box(0,py,-Z+.303,boardW,.073,.424,frame);
    light.panel(0,py-.052,-Z+.47,boardW-.05,.026,'#ffd976');
    for(let i=-5;i<=5;i++){
      const px=boardW*.085*i;
      if(drinks)jar(r,px,py+.039,-Z+.317,goods[(i+6+j)%7],1.032);
      else if(i<-1)porcelainStack(r,px,py+.035,-Z+.304,3,.147);
      else jar(r,px,py+.04,-Z+.304,[vermilion,elm,copper,teal][(i+2)%4],.943);
    }
  }
  const barWidth=w*.685;
  counter(r,0,bz,barWidth,drinks?'':spicy?'口味虾现炒':localFood?'家常湘菜':'请在此取餐',colors);
  for(const side of both){
    if(spicy||tea||localFood)gardenLamp(r,side*w*.329,2.673,bz);
    else pendant(side*w*.256,bz,2.516,shade,.234);
    plant(side*(X-(mifen?.432:.667)),bz+.479,1.563,.276,frame);
  }
  if(cafe){
    // Espresso machine, portafilters, open pastry case and a glass bean hopper.
    box(1.21,1.122,bz,.947,.115,.629,steel);
    box(1.21,1.41,bz-.215,.94,.56,.19,teal);
    box(1.21,1.68,bz,.988,.21,.656,steel);
    box(1.21,1.68,bz+.33,.886,.154,.027,teal);
    for(const s of both){
      cyl(1.21+.19*s,1.517,bz+.098,.087,.092,.138,ink);
      beam(1.21+.19*s,1.499,bz+.091,1.21+.19*s,1.416,bz+.367,.021,rubber);
      cup(r,1.21+.19*s,bz+.131,1.182);
      cyl(1.21+.19*s,1.694,bz+.365,.041,.041,.032,cream,10,0,Q);
    }
    cyl(2.134,1.291,bz,.133,.144,.503,rubber);
    cyl(2.134,1.715,bz,.212,.082,.312,walnut,16);
    cyl(2.134,1.889,bz,.216,.215,.053,rubber,16);
    box(-.45,1.147,bz,1.402,.235,.697,frame);
    for(let i=0;i<2;i++){
      box(-.45,1.259+i*.243,bz,1.382,.026,.665,steel);
      for(let j=0;j<4;j++){
        const x=-.918+j*.316;
        cyl(x,1.31+.239*i,bz,.126,.136,.087,oak,11);
        cyl(x,1.369+.239*i,bz,.112,.126,.046,cream,11);
        r.ball(x,1.391+.239*i,bz,.047,.05,.047,i?vermilion:walnut,1);
      }
    }
    for(const s of both)for(const t of both)box(-.45+s*.674,1.507,bz+t*.306,.032,.529,.034,steel);
    box(-.45,1.774,bz,1.398,.073,.677,frame);
    light.panel(-.45,1.732,bz,.986,.143,'#ffdf8f',0,-Q);
  }else if(tea){
    teaSet(r,.511,1.028,bz,'#a55239');
    steamPos.push([.453,1.331,bz]);
    for(let j=0;j<6;j++)jar(r,1.541+j*.352,1.031,bz-.008,[teal,vermilion,oak][j%3],1.32);
  }else if(fizz){
    for(let i=0;i<3;i++){
      const x=1.12+i*.646;
      cyl(x,1.132,bz,.239,.239,.223,teal);
      cyl(x,1.496,bz,.236,.236,.506,['#fd9142','#eec046','#cb6268'][i],18);
      cyl(x,1.784,bz,.269,.259,.073,porcelain,18);
      box(x,1.292,bz+.245,.068,.12,.129,ink);
      plaque(x,1.492,bz+.244,.371,.186,['鲜橙','柠檬','杨梅'][i],cream,teal,{res:129});
    }
    for(let j=0;j<5;j++)beverage(r,-1.105+j*.315,1.031,bz,j);
  }else{
    for(const t of [0,1])porcelainStack(r,-1.219+t*.423,1.036,bz+.008,5);
    for(let i=0;i<3;i++){
      const x=.417+i*.949;
      cyl(x,1.27,bz,.312,.295,.487,steel,16);
      cyl(x,1.533,bz,.322,.322,.045,cream,16);
      cyl(x,1.559,bz,.279,.28,.034,(mifen?['#bf8154','#ac5734','#797038']:['#a34422','#a44f31','#794c3b'])[i],16);
      for(const s of both)box(x+s*.318,1.372,bz,.091,.052,.185,rubber);
      for(let j=0;j<12;j++){
        const a=j*2.31,u=Math.sin(a)*(.103+.113*(j%2)),v=Math.cos(a)*(.103+.113*(j%2));
        r.ball(x+u,1.582,bz+v,.043,.016,.029,[vermilion,'#65994a','#efcf8e'][j%3]);
      }
      plaque(x,1.274,bz+.318,.384,.155,(mifen?['肉丝','牛腩','酸豆角']:['剁椒','辣油','蒜蓉'])[i],cream,walnut,{res:138});
      beam(x+.018,1.563,bz+.069,x+.199,1.91,bz+.092,.022,steel);
      steamPos.push([x,1.579,bz]);
    }
  }
  if(tea||fizz||cafe){
    for(let j=0;j<20;j++){
      const x=(j-9.5)*.116;
      box(x,.477,bz+.476,.048,.794,.044,copper);
    }
    plaque(0,.528,bz+.51,2.548,.482,tea?'清 茶 一 盏':fizz?'一口清凉':'咖啡与日光',colors,cream,{font:'STXingkai'});
  }
  for(const s of both){
    if(tea||localFood){
      local(s*(X-.328),0,0,-s*Q,()=>{
        for(const x of [-3.344,-.035,3.27]){
          for(let i=0;i<5;i++)box(x+(i-2)*.478,1.72,0,.049,2.893,.11,frame);
          for(let j=0;j<8;j++)box(x,.386+j*.376,.019,2.331,.038,.167,frame);
        }
      });
    }
    if(s===-1) local(-X+.116,0,0,Q,()=>{
      for(let j=0;j<3;j++){
        const u=(j-1)*3.347;
        const words=tea?['茶烟','听雨','城南']:mifen?['汤粉','米粉','合味']:localFood?['家宴','三湘','辣椒']:cafe?['一杯','慢读','春日']:spicy?['新鲜','入味','深夜']:['橘子','蜜桃','冰茶'];
        print(u,1.91,.271,1.146,1.607,poster(words[j],tea?'坡子街茶事':title,colors,j===0?copper:'#e29d57'),frame);
      }
    });
    for(let i=0;i<2;i++){
      const x=s*(X*.541),z=(i-.5)*dist+center-.618;
      if(tea||localFood||spicy)gardenLamp(r,x,H-1.095,z);
      else pendant(x,z,2.566,i===0?shade:copper);
      if(spicy||localFood){
        cyl(x,.417,z,.175,.324,.782,frame);
        cyl(x,.774,z,1.061,1.053,.111,spicy?'#bd4a36':oak,24);
        cyl(x,.843,z,.738,.738,.049,frame,22);
        r.circle(x,z,1.063,.846);
        for(let j=0;j<4;j++){
          const a=Q*j,dx=Math.sin(a),dz=Math.cos(a);
          if(spicy){
            cyl(x+dx*1.317,.223,z+dz*1.317,.191,.263,.434,'#a82f2a');
            cyl(x+dx*1.317,.446,z+dz*1.317,.241,.242,.064,vermilion);
            r.circle(x+dx*1.317,z+dz*1.317,.267,.498);
          }else chair(r,x+dx*1.319,z+dz*1.319,a+P,walnut,'#75392a');
          porcelainStack(r,x+dx*.849,.836,z+dz*.849,1,.122);
        }
        if(spicy)spicyPan(r,x,.867,z);
        else {
          noodles(r,x,.866,z,'#954327');
          for(const s of both)cup(r,x+s*.522,z,.867,'#b67b48');
        }
        for(const q of both){
          for(const u of both){
            const px=x+q*.589,pz=z+u*.62;
            for(const edge of both)beam(px+edge*.016-.114,.835,pz-.106,px+edge*.016+.123,.846,pz+.109,.009,walnut,6);
          }
        }
        steamPos.push([x,1.211,z]);
      }else{
        if(tea){
          rug(x,z,2.758,3.386,'#88523b','#b47a47');
          for(const t of both)sofa(r,x,z+t*1.047,t>0?P:0,'#774b38',2.278);
          table(r,x,z,1.851,.885,.682,oak);teaSet(r,x,.682,z,'#ad603c');
          steamPos.push([x-.117,1.003,z]);
          cyl(x+.647,.718,z,.195,.138,.079,porcelain,14);
          for(let j=0;j<5;j++)r.ball(x+.647+.091*Math.cos(j*1.257),.789,z+.091*Math.sin(j*1.257),.061,.046,.054,j%2?lemon:oak);
        }else{
          const chairs=cafe?1:2;
          table(r,x,z,1.705,.877,.774,cafe?oak:fizz?porcelain:'#dcae78');
          for(const t of both)for(let j=0;j<chairs;j++){
            const px=x+(j-(chairs-1)*.5)*.79;
            chair(r,px,z+t*.773,t>0?P:0,frame,shade);
          }
          if(cafe){
            cup(r,x-.455,z,.776);cup(r,x+.395,z,.776,'#ac6038');
            box(x,.783,z,.32,.023,.449,teal);
            sign(x,.807,z,.302,.426,bookJackets[2],{rx:-Q,res:169});
          }else if(fizz){
            for(let j=-1;j<=1;j++)beverage(r,x+.441*j,.775,z,j+1);
          }else{
            noodles(r,x-.369,.775,z,'#ce9961');
            noodles(r,x+.346,.775,z,'#a3512c');
            jar(r,x+.679,.775,z+.231,vermilion,.813);
            jar(r,x+.679,.775,z-.211,'#7c9239',.792);
            steamPos.push([x-.369,1.004,z]);
          }
        }
      }
    }
  }
  if(steamPos.length)steam(r,steamPos);
  npc(-1.721,bz+1.43,.16);
  const actions={
    3:['闻闻乌龙茶','盖碗一掀，桂花香就从水汽里飘了出来。','找个临窗座位','窗上的木格把阳光切成小方块。对面的茶还热着。'],
    7:['看看今日浇头','新鲜肉丝码子出了锅，旁边的酸豆角和剁椒可以自己加。','挑一碗粉','圆粉有嚼劲，扁粉更挂汤。桌上还有一小碟腌萝卜。'],
    8:['读手写菜单','老板用红笔圈出了辣椒炒肉，旁边添了小小两个字「下饭」。','看看圆桌','四套餐具，一壶热茶。同学们约好了，考完就在这儿聚。'],
    9:['看看甜点','柜里只剩几块桂花奶油蛋糕，旁边的小卡片上画着一朵小花。','读一本小书','这本《云麓》的最后一页，画着沿途见过的七种树叶。'],
    10:['听后厨的声音','油锅一响，姜蒜、紫苏和辣椒的香气就钻出了窗口。','看招牌虾','满满一盆口味虾，顶上还点了几片香叶。'],
    12:['看特调配方','鲜橙挤汁，沿杯壁倒进气泡水，最后丢一小片青柠。','看看桌上的汽水','三杯汽水，三根彩色吸管。最上面的冰块在慢慢转圈。']
  }[n];
  spot(0,bz+1.538,actions[0],actions[1]);
  spot(X*.541-(tea||localFood||spicy?2.158:1.575),center-.618+dist*.5,actions[2],actions[3]);
}


function showroom(r){
  const {X,Z,H,box,cyl,add,local,light,plaque,print,rect,circle,plant,spot,npc,anim,rug,accent,beam}=r;
  brandPanel(r,'潭州车行','整车展示　·　预约试驾　·　售后服务');
  counter(r,0,-Z+1.933,5.11,'接待咨询');
  print(-6.348,2.21,-Z+.108,5.18,2.895,riverArt(0,'山水之间'),rubber);
  print(6.348,2.21,-Z+.108,5.18,2.895,riverArt(1,'入夜时分'),rubber);
  for(let j=0;j<4;j++){
    const y=1.039+j*.027;
    box(.986,y,-Z+1.935,.462,.027,.336,bookColors[3+j],j*.106);
  }
  for(const s of both){
    plant(s*3.988,-Z+1.17,1.83,.343,accent);
    const main=s===-1;
    const px=s*4.331,pz=-.979;
    const color=main?'#ce452f':'#318380';
    for(const [rad,y,h,c] of [[2.632,.038,.064,rubber],[2.614,.087,.034,main?'#ffc477':'#5cdccc'],[2.603,.125,.041,steel],[2.54,.151,.013,'#e5e8df']]){
      cyl(px,y,pz,rad,rad,h,c,56);
    }
    circle(px,pz,2.631,1.977);
    const car=createCar({color,variant:main?0:1});
    car.root.position.set(px,.167,pz);
    car.root.rotation.y=main?-2.39:2.59;
    car.pose({night:main});add(car.root);
    if(main)anim(t=>{car.root.rotation.y=-2.39+t*.105});
    // A ceiling ring on thin steel drops, with individual lamps trained on each vehicle.
    for(let j=0;j<24;j++){
      const a=j*P/12,b=(j+1)*P/12,x=Math.sin(a)*2.546,z=Math.cos(a)*2.546;
      beam(px+x,H-.683,pz+z,px+Math.sin(b)*2.546,H-.683,pz+Math.cos(b)*2.546,.071,rubber,7);
      if(j%3===0){
        cyl(px+x,H-.821,pz+z,.106,.151,.237,rubber,12);
        light.panel(px+x,H-.942,pz+z,.205,.205,main?'#fff5d6':'#d8f4ff',0,Q);
      }
      if(j%6===0)cyl(px+x,H-.348,pz+z,.022,.022,.698,steel,6);
    }
    const x=px-s*1.844,z=pz+2.26;
    box(x,.047,z,.735,.094,.45,steel);
    box(x,.398,z-.064,.163,.686,.142,steel);
    box(x,1.012,z,.836,.628,.054,rubber,0,-.236);
    plaque(x,1.167,z+.001,.756,.207,main?'落霞红':'湘水青',color,porcelain,{rx:-.236});
    plaque(x,.911,z+.071,.756,.231,main?'城市轿车  ·  五座':'休旅车型  ·  五座',porcelain,ink,{rx:-.236,res:260});
    rect(x,z,.714,.461,1.239);
  }

  local(-X+.296,0,-1.426,Q,()=>{
    // A row of paint samples and optional wheel finishes.
    box(0,1.374,0,6.992,2.683,.427,accent);
    box(0,1.243,.227,6.736,2.259,.064,'#99aebb');
    plaque(0,2.56,.219,3.465,.261,'车漆与轮毂',null,porcelain,{tracking:.25});
    const palette=['#d74833','#7f2728','#e59328','#eaebe4','#757892','#474a56','#174475','#227477','#54624b'];
    for(let j=0;j<9;j++){
      const x=(j-4)*.712;
      box(x,1.883,.306,.61,.787,.089,palette[j]);
      box(x,2.125,.359,.508,.029,.02,porcelain);
      box(x,1.549,.359,.414,.053,.02,rubber);
    }
    for(let j=0;j<5;j++){
      const x=(j-2)*1.266;
      cyl(x,.797,.358,.417,.417,.195,rubber,24,0,Q);
      cyl(x,.797,.466,.314,.314,.084,steel,24,0,Q);
      cyl(x,.797,.513,.267,.267,.018,ink,24,0,Q);
      for(let i=0;i<j+5;i++){
        const a=2*P*i/(j+5);
        beam(x,.797,.537,x+.271*Math.cos(a),.797+.271*Math.sin(a),.529,.034,j%2?copper:steel,7);
      }
      cyl(x,.797,.554,.092,.092,.046,steel,12,0,Q);
    }
    rect(0,.227,7,.721,2.726);
  });
  for(const s of both){
    rug(s*5.571,5.116,5.509,3.762,'#6d8d95',porcelain);
    sofa(r,s*7.522,5.083,-s*Q,accent,2.87);
    table(r,s*5.738,5.018,1.169,1.991,.537,porcelain);
    cup(r,s*5.611,4.509,.542);cup(r,s*5.719,5.631,.542);
    box(s*5.783,.551,5.09,.574,.026,.346,accent,.174);
    chair(r,s*4.356,4.209,s*Q,rubber,'#98664c');
    chair(r,s*4.356,5.61,s*Q,rubber,'#98664c');
  }
  npc(1.73,-5.088,-.264);
  npc(-3.561,2.711,-.119);
  spot(-1.674,2.242,'看看旋转展台','车身转到窗边，金红色的反光从引擎盖一直滑到后视镜。');
  spot(2.71,2.237,'看看展车铭牌','样车的漆色叫「湘水青」。像晴天从桥上往下看见的江水。');
  spot(-7.905,-1.394,'比较车漆','同一块色板，正看是青绿，斜着看又有些发蓝。');
}

function apartmentKitchen(r){
  const {X,Z,box,cyl,beam,plaque,rect,light}=r;
  const z=-Z+.459;
  wallClock(r,-5.936,2.583,-Z+.127,0,.45);
  box(-.639,.467,z,6.549,.934,.807,'#b48b68');
  box(-.639,.935,z,6.621,.079,.921,'#ece2d4');
  for(let i=0;i<8;i++){
    const x=-3.501+i*.816;
    box(x,.465,z+.412,.799,.8,.061,'#ca9f71');
    box(x,.731,z+.467,.259,.047,.064,walnut);
    box(x,2.233,z-.161,.798,.819,.474,'#f4e3bc');
    box(x,1.927,z+.093,.241,.034,.049,steel);
    for(let j=0;j<3;j++)box(x,1.117+j*.275,z-.419,.808,.27,.076,'#8ca79b');
  }
  light.panel(-.639,1.808,z-.194,6.527,.21,'#fff6cf',0,Q);
  box(-2.96,.983,z,1.201,.023,.603,steel);
  box(-2.96,.999,z,1.044,.012,.514,'#4b6574');
  beam(-2.966,1.003,z-.314,-2.966,1.359,z-.314,.029,steel);
  beam(-2.966,1.359,z-.314,-2.966,1.359,z,.029,steel);
  cyl(-2.966,1.315,z,.033,.033,.106,steel);
  box(1.832,.995,z,1.267,.047,.654,rubber);
  for(let i=0;i<2;i++)cyl(1.539+i*.596,1.029,z,.208,.231,.039,steel,16);
  cyl(1.539,1.158,z,.243,.188,.226,teal,18);
  cyl(1.539,1.284,z,.179,.249,.044,porcelain,18);
  cyl(1.539,1.338,z,.049,.055,.063,rubber);
  for(let j=0;j<4;j++)jar(r,-.678+j*.292,.981,z,['#b44228','#875937','#ae7048','#767c39'][j]);
  porcelainStack(r,-1.759,.986,z,5);
  box(-4.543,1.081,z+.113,1.169,2.145,1.027,'#61747a');
  for(const [y,h] of [[.436,.769],[1.502,1.28]]){
    box(-4.543,y,z+.646,1.13,h,.069,'#b7cacd');
    box(-4.938,y,z+.718,.042,h*.62,.079,ink);
  }
  plaque(-4.412,1.697,z+.685,.576,.369,'记得买葱','#ffdd88',walnut,{rz:.118,res:179});
  rect(-.639,z,6.631,.931,1.014);
  rect(-4.543,z+.142,1.202,1.143,2.238);
}

function apartment(r){
  const {X,Z,H,box,beam,cyl,rect,local,light,sign,plaque,rug,print,plant,pendant,spot,accent,frame}=r;
  // The shared corridor and a furnished sample flat connect through real doorways.
  function partition(w,left,right,paint){
    const clear=right-left;
    for(const [a,b] of [[-w/2,left],[right,w/2]]){
      const x=(a+b)/2,L=b-a;
      box(x,H*.5,0,L,H,.193,paint);
      box(x,.086,0,L,.174,.257,frame);
      box(x,H-.143,0,L,.202,.216,frame);
      rect(x,0,L,.223,H);
    }
    box((left+right)/2,(H+2.45)/2,0,clear,H-2.45,.193,paint);
    box((left+right)/2,2.432,0,clear+.174,.153,.242,frame);
    for(let u of [left,right])box(u,1.221,0,.099,2.451,.25,frame);
    box((left+right)/2,.012,0,clear,.024,.33,copper);
  }
  const foyer=2.93;
  local(0,0,foyer,0,()=>partition(2*X,-1.115,1.115,'#eae4ce'));
  plaque(0,2.85,foyer+.114,1.497,.439,'街坊公寓',accent,cream,{tracking:.155});
  // Flat entrance intercom, key hooks and postal pigeonholes.
  box(1.581,1.511,foyer+.138,.361,.597,.081,steel);
  box(1.581,1.619,foyer+.181,.258,.249,.023,rubber);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(1.502+j*.079,1.404-i*.061,foyer+.184,.055,.048,.023,porcelain);
  box(-3.92,1.429,foyer+.214,3.928,2.081,.389,accent);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const x=-5.49+j*.628,y=.69+i*.492;
    box(x,y,foyer+.42,.607,.473,.065,'#acae9d');
    box(x,y+.119,foyer+.458,.449,.061,.021,walnut);
    box(x,y-.131,foyer+.466,.263,.087,.016,cream);
    cyl(x+.218,y-.117,foyer+.471,.034,.035,.042,steel,8,0,Q);
    if((i+j)%4===1)box(x,y+.154,foyer+.547,.35,.017,.179,porcelain,0,-.426);
  }
  plaque(-3.92,2.738,foyer+.121,2.375,.341,'住户信箱',null,frame,{tracking:.361});
  print(4.062,1.655,foyer+.187,3.534,1.81,art(650,365,({rect,text,disc,line})=>{
    rect(0,0,650,365,'#38645b');text(335,52,'邻  里  通  知',38,cream,brush,'center');
    for(const [i,t] of ['读书交换','文明养犬','旧物市集'].entries()){
      const x=33+i*202;rect(x,94,179,227,i===1?'#f3d88f':cream);
      text(x+89,141,t,28,ink,brush,'center');
      for(let j=0;j<5;j++)line([x+18,180+j*21,x+150-j%3*25,180+j*21],frame,5);
      disc(x+89,106,6,vermilion);
    }
  }));
  sofa(r,4.663,6.239,P,'#387171',2.476);
  local(-X+.443,0,5.574,Q,()=>{
    box(0,.621,0,2.635,1.242,.572,oak);
    box(0,1.259,0,2.741,.084,.632,elm);
    for(let j=0;j<4;j++)box(0,.193+.292*j,.308,2.553,.241,.051,frame);
    books(r,0,1.307,.101,1.835,18);
    rect(0,0,2.711,.658,1.463);
    plaque(0,.715,.343,1.525,.384,'共享书架',accent);
  });
  plant(-6.271,3.621,1.519,.279);
  plant(6.307,3.899,1.468,.266);
  partitionBedroom(r,partition,foyer);
  apartmentKitchen(r);
  // A west facing sitting room, with a view of framed city prints and a television.
  sofa(r,-2.443,-1.188,-Q,'#67a09b',3.181);
  rug(-4.535,-1.135,3.662,3.094,'#e7cfa2','#9c5841');
  local(-X+.391,0,-1.11,Q,()=>{
    box(0,.304,0,3.7,.522,.595,elm);
    box(0,.576,0,3.776,.063,.655,oak);
    for(let j=0;j<4;j++){
      box((j-1.5)*.911,.329,.311,.894,.421,.041,'#d2af83');
      box((j-1.5)*.911,.381,.34,.207,.029,.029,walnut);
    }
    rect(0,0,3.776,.71,.676);
    box(0,1.516,-.241,2.426,1.425,.106,ink);
    sign(0,1.518,-.179,2.341,1.315,prints[1],{res:618});
    plaque(-.675,1.061,-.172,.832,.181,'湘江夜渡',null,porcelain);
    box(0,.665,0,1.86,.148,.196,rubber);
    for(let i=0;i<7;i++)box(-.775+i*.258,.687,.108,.17,.031,.022,steel);
  });
  table(r,-4.295,-1.116,1.03,1.883,.522);
  cup(r,-4.366,-.627,.526);cup(r,-4.423,-1.571,.526);
  box(-4.157,.55,-1.094,.183,.053,.447,rubber,.235);
  for(let j=0;j<4;j++)box(-4.198+j*.021,.582,-1.21+j*.086,.105,.013,.042,j?steel:vermilion,.235);
  plant(-6.18,-4.567,1.531,.321);
  plant(-6.126,2.041,1.433,.259);
  table(r,.264,-4.631,2.259,1.146,.793);
  pendant(.264,-4.631,2.318,accent,.379);
  for(const s of both)for(const t of both){
    chair(r,.264+s*.59,-4.631+t*.91,t===1?P:0);
    porcelainStack(r,.264+s*.558,.795,-4.631+t*.322,1);
  }
  teaSet(r,.264,.808,-4.626,teal);
  local(-4.318,0,foyer-.181,P,()=>print(0,1.826,0,3.389,1.963,prints[2]));
  spot(-3.718,4.363,'看看信箱','一封淡黄色的信从投口露出一角，邮戳上画着橘子洲。');
  spot(-1.426,-4.571,'看看餐桌','四只青边碗摆得整整齐齐。窗边的茶壶还温着。');
  spot(-4.534,.715,'看看电视','电视里的渡船正缓缓靠岸，片尾的笛声很长。');
}

function partitionBedroom(r,partition,foyer){
  const {X,Z,box,local,rect,cyl,print,plant,spot}=r;
  const divide=2.76,center=(foyer-Z)/2;
  local(divide,0,center,-Q,()=>partition(foyer+Z,-.77-center,1.272-center,'#ead7b8'));
  const bx=4.832,bz=-6.463;
  rugBedroom();
  function rugBedroom(){
    r.rug(bx,-5.853,3.499,3.965,'#92644f','#ddc095');
    box(bx,.213,bz,2.015,.368,2.735,walnut);
    box(bx,.537,bz,2.079,.366,2.738,porcelain);
    box(bx,.836,-7.81,2.196,1.434,.127,elm);
    box(bx,.738,bz+.423,2.135,.196,1.826,'#689392');
    for(let i=0;i<5;i++)box(bx,.842,bz+.683+i*.118,2.132,.011,.046,'#d7c393');
    for(const s of both){
      box(bx+s*.454,.836,bz-.835,.792,.216,.473,porcelain,0,.126);
      box(bx+s*1.328,.36,bz-.67,.514,.711,.693,oak);
      cyl(bx+s*1.328,.764,bz-.67,.146,.146,.076,elm);
      cyl(bx+s*1.328,.961,bz-.67,.031,.031,.447,copper);
      cyl(bx+s*1.328,1.23,bz-.67,.13,.219,.316,cream);
      rect(bx+s*1.328,bz-.67,.514,.693,.721);
    }
    rect(bx,bz,2.139,2.791,1.066);
  }
  print(bx,2.159,-Z+.106,2.485,1.254,prints[0]);
  // Pleated linen curtains gathered at opposite ends of the bedroom window.
  r.beam(X-.314,3.033,-5.296,X-.314,3.033,2.781,.037,walnut);
  for(const p of [-5.07,1.941]){
    for(let j=0;j<10;j++){
      const ex=X-.316+(j%2?.044:0),ez=p+j*.071;
      box(ex,1.923,ez,.071,2.164,.127,j%2?'#cfb798':'#f1d7ad',j%2?.363:-.364);
      cyl(ex,3.013,ez,.042,.042,.087,copper,8);
    }
  }
  local(divide+.37,0,-2.616,Q,()=>{
    box(0,1.192,0,2.496,2.384,.535,elm);
    for(let i=0;i<4;i++){
      box(-.921+i*.614,1.203,.27,.603,2.261,.063,'#ba895b');
      box(-.921+i*.614+(i%2?-.204:.204),1.129,.323,.029,.441,.055,copper);
    }
    rect(0,0,2.546,.668,2.439);
  });
  local(5.188,0,foyer-.662,P,()=>{
    table(r,0,0,2.611,.903,.806);
    chair(r,0,.994,P,elm,teal);
    books(r,.862,.813,-.139,.594,7);
    openBook(r,0,.809,.048,.033,1);
    box(.184,.867,.118,.018,.026,.274,ink,.394);
    cyl(-.936,.846,0,.174,.175,.08,elm);
    r.beam(-.939,.86,0,-1.148,1.276,-.11,.032,copper);
    r.beam(-1.148,1.276,-.11,-.728,1.536,-.063,.032,copper);
    cyl(-.697,1.445,-.063,.087,.181,.207,teal);
    print(.084,1.74,-.484,1.894,1.072,prints[3]);
  });
  plant(6.355,-2.43,1.124,.236);
  spot(4.161,1.167,'翻开笔记本','跨页画了一座大桥。右下角写着「下次，骑到江对岸去」。');
}

export function buildCityRoom(k,floor=1,variant=0){
  const n=Number.isInteger(variant) && designs[variant] ? variant : 0;
  const r=setUp(k,n);
  architecture(r);
  if(n===0)bookshop(r);
  else if(r.isFilm)cinema(r);
  else if(n===2||n===4||n===11)market(r);
  else if(n===5)photoStudio(r);
  else if(n===13)showroom(r);
  else if(n===14)apartment(r);
  else hospitality(r);
  contactShade(r);
  r.light.finish();
  return r.layout;
}
