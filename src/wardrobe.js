// Pattern pieces share the standing rig in people.js. Y is height in metres.
// A garment uses independent rings at the seam and at the open sleeve edges.
const {min,max,abs,sin,cos,sqrt,exp,PI} = Math;
const TAU = 2*PI;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=max(0,min(1,t)),t*t*(3-2*t));
const gauss=x=>exp(-x*x);
const sp=(x,p)=>Math.sign(x)*abs(x)**p;
const patch=(x,w)=>gauss(x/w)-.42*gauss((x-.92*w)/(.63*w));
const angles=[-1,1];

// The sleeve and leg meshes include a bisector bone through each folded
// joint. Keep the same two-weight restriction when inserting extra rings.
function binding(a,b,t){
  if(!t||a===b)return a;
  if(t===1)return b;
  if(typeof a==='string'&&typeof b==='string')return [a,b,t];
  const [ax,ay,w]=typeof a==='string'?[a,a,1]:a;
  const [bx,by,f]=typeof b==='string'?[b,b,1]:b;
  if(ax===bx&&ay===by)return [ax,ay,lerp(w,f,t)];
  if(ax===bx&&ax===ay)return [bx,by,f*t];
  if(ax===bx&&bx===by)return [ax,ay,w*(1-t)];
  if(ay===by&&ax===ay)return [bx,by,lerp(1,f,t)];
  if(ay===by&&bx===by)return [ax,ay,lerp(w,1,t)];
  if(ay===bx) {
    const mid=(1-w)/(1-w+f);
    return t<=mid ? [ax,ay,lerp(w,1,t/mid)] : [bx,by,(t-mid)/(1-mid)*f];
  }
  return t<.5?a:b;
}

// Raised folds are concentrated where fabric gathers. The front crease of
// a bent knee is different from the compressed popliteal side behind it.
function drape(cut,a,y,s,seed){
  const f=cos(a), c=sin(a)*s, side=abs(c);
  const w=sin(4*a+y*9+seed)*.41+sin(6*a-y*5.4+seed*.26)*.34+sin(8*a+seed)*.25;
  if(cut==='pants'||cut==='shorts') {
    const knee=gauss((y-.506)/.095), ankle=gauss((y-.194)/.085);
    const leg=sin(5*a+y*4.2-.5*s);
    const crease=patch(y-.525+.036*f-.032*c,.022)
      +.79*patch(y-.444+.023*c+.012*f,.018)
      +.8*patch(y-.567+.018*f+.041*c,.017);
    const gather=patch(y-.163-.017*f+.012*c,.010)+patch(y-.2+.018*c,.012)
      +.83*patch(y-.24-.013*f-.018*c,.013);
    const hip=patch(y-.826+.066*c-.022*f,.021)+.7*patch(y-.77+.059*c-.041*f,.022);
    if(cut==='shorts')return .0035*leg+.003*w+.0062*hip+.0045*patch(y-.596-.019*c,.012);
    return .0018*w+.0013*leg+.0058*hip+
      knee*((.008-.003*f)*crease+.0037*sin(a*3+seed))+
      ankle*(.0078*gather+.0046*sin(a*6+.78*s+y*19));
  }
  if(cut==='sleeve'||cut==='padded'||cut==='tee') {
    const bend=gauss((y-1.063)/.094);
    const crease=patch(y-1.023+.018*f+.018*c,.014)
      +.85*patch(y-1.073+.016*f-.033*c,.015)
      +.57*patch(y-1.114+.017*c-.014*f,.016);
    const cuff=patch(y-.884+.016*f,.011)+.65*patch(y-.935-.025*c,.017);
    return .0021*w+.0012*sin(4*a+seed+.4*y)
      +(cut==='tee'?.0012:.0057)*bend*crease*(1+.32*f)
      +.0059*cuff+.0044*patch(y-1.173+.029*c-.023*f,.018);
  }
  if(cut==='shirt'||cut==='jacket'||cut==='coat'||cut==='yoke'||cut==='panda') {
    const hem=gauss((y-1.015)/.102);
    const stretch=patch(y-1.027-.051*side-.016*f+.022*c,.018)
      +.62*patch(y-.989-.042*side-.021*c,.013)
      +.7*patch(y-.954+.035*c-.01*f,.013);
    const pull=patch(y-1.215+.08*f-.074*side,.024)*side**3;
    const front=smooth((f-.66)*4);
    // Less slack across the print area, with the seam gathering under
    // the armpits and the elastic around the waist.
    return (.0033*w+.0022*sin(a*9+.22*seed+y*7)+.0038*pull)*(1-.75*front)
      +hem*(.0071*stretch+.0047*sin(6*a+y*13))+.0024*gauss((y-1.328)/.084)*w;
  }
  if(cut==='canvas')return .0016*w+.0014*sin(6*a+y*21);
  return 0;
}

// Sample a patch of a completed cloth mesh along a horizontal ray. Each
// letter sits on the actual front, back or outside arm panel even when that
// panel has folded, which avoids drifting prints on the animated knees.
function projector(rows,side,cx){
  const back=side===2, profile=side===1||side===-1;
  const horiz=profile?2:0, axis=profile?0:2;
  const uSign=back?1:profile?-side:-1,depthSign=profile?side:back?1:-1;
  const segments=[];
  for(let j=1;j<rows.length;j++){
    const first=rows[j-1],last=rows[j],cols=first.length-1;
    const start=side===1?.25:back?.5:side===-1?.75:0;
    const strip=[];
    let bottom=Infinity,top=-Infinity;
    for(let i=Math.round(cols*start);i<Math.round(cols*(start+.5));i++){
      const k=i%cols, a=first[k],b=first[k+1],c=last[k],d=last[k+1];
      bottom=min(bottom,a[1],b[1],c[1],d[1]);
      top=max(top,a[1],b[1],c[1],d[1]);
      strip.push([min(a[horiz],b[horiz],c[horiz],d[horiz]),max(a[horiz],b[horiz],c[horiz],d[horiz]),a,b,c,d]);
    }
    segments.push([bottom,top,strip]);
  }
  function at(a,b,c,x,y){
    const dx=b[horiz]-a[horiz],dy=b[1]-a[1],ex=c[horiz]-a[horiz],ey=c[1]-a[1];
    const area=dx*ey-ex*dy;
    if(abs(area)<1e-14)return;
    const u=((x-a[horiz])*ey-(y-a[1])*ex)/area;
    const v=((y-a[1])*dx-(x-a[horiz])*dy)/area;
    if(u<-.00001||v<-.00001||u+v>1.00001)return;
    return a[axis]*(1-u-v)+b[axis]*u+c[axis]*v;
  }
  return (u,y,lift=.002)=>{
    const x=(profile?0:cx)+uSign*u;
    let depth;
    for(const [lo,hi,strip] of segments) {
      if(y<lo-.000001||y>hi+.000001)continue;
      for(const [left,right,a,b,c,d] of strip){
        if(x<left-.000001||x>right+.000001)continue;
        const z=at(a,c,b,x,y)??at(c,d,b,x,y);
        if(z!==undefined&&(depth===undefined||depthSign*(z-depth)>0))depth=z;
      }
    }
    if(depth===undefined)return null;
    return profile?[depth+lift*depthSign,y,x]:[x,y,depth+lift*depthSign];
  };
}

// Piecewise-linear cuts match the rig at shoulder, hip, elbow and knee. The
// weave is sampled from tile 6 of the shared school lettering texture.
export function dress(parts,hero,close,variant){
  function garment(cut,b,color,x,z,rows,n,power=1,warp,reverse,lining){
    const panel=cut==='panda',warm=cut==='padded';
    if(!close&&!panel&&!warm)return parts.loft(b,color,x,z,rows,n,power,warp);
    if(rows[0][0]>rows.at(-1)[0])rows=rows.slice().reverse();
    const full=cut==='panda'||cut==='shirt'||cut==='coat'||cut==='jacket'||cut==='yoke';
    const pants=cut==='shorts'||cut==='pants', rib=cut==='rib';
    const count=hero?full?36:pants||warm||cut==='sleeve'?24:20:close?full?20:12:n;
    const s=Math.sign(x)||1,seed=.66*s+.45*variant;
    const y0=rows[0][0],height=rows.at(-1)[0]-y0;
    const rings=[];
    const spacing=hero?.017:.032;
    for(let j=0;j<rows.length;j++){
      const [y,rx,rz,dz=0,dx=0,bone=b,light=1]=rows[j];
      const knots=[];
      for(let i=0;i<=count;i++){
        const angle=TAU*(i/count-.25);
        const p=[x+dx+sp(sin(angle),power)*rx,y,z+dz-sp(cos(angle),power)*rz,light];
        if(warp) warp(p,angle,j);
        knots.push(p);
      }
      if(j){
        const last=rings.at(-1), weight=rows[j-1][5]??b;
        const steps=close?max(1,Math.ceil((y-rows[j-1][0])/spacing)):1;
        for(let k=1;k<steps;k++){
          const t=k/steps;
          const row=knots.map((p,i)=>p.map((v,h)=>lerp(last[i][h],v,t)));
          row.bone=binding(weight,bone,t);
          row.y=lerp(rows[j-1][0],y,t);
          rings.push(row);
        }
      }
      knots.bone=bone; knots.y=y; rings.push(knots);
    }
    for(const row of rings){
      const y=row.y, dist=min(y-y0,y0+height-y);
      for(let i=0;i<=count;i++){
        const p=row[i],u=i/count,angle=TAU*(u-.25);
        const c=cos(angle),a=sin(angle);
        const fold=close?drape(cut,angle,y,s,seed)*smooth(dist/.026):0;
        p[0]+=a*fold;
        p[2]-=c*fold;
        p[3]*=1-abs(fold)*1.7+fold*13.4;
        if(!rib) p[3]*=.964+.036*smooth(dist/.013);
        const v=(y-y0)/height;
        const v0=rib?.884+.112*v:cut==='canvas'?.702+.16*v:.011+.656*v;
        p.push(row.bone,color,.006+.988*u,v0);
      }
    }
    const emit=(offset,length,tint)=>{
      parts.grid(b,tint,length,rings.length-1,(u,v)=>{
        const row=rings[Math.round(v*(rings.length-1))];
        const p=row[offset+Math.round(length*u)];
        if(p[5]===tint)return p;
        const r=p.slice();r[5]=tint;return r;
      },true,length===count);
    };
    if(panel) {
      emit(0,count/2,color);
      emit(count/2,count/2,reverse);
    } else if (warm){
      const rear=Math.round(count/8);
      if(s>0){
        emit(0,rear,reverse); emit(rear,count/2,color); emit(rear+count/2,count/2-rear,reverse);
      } else {
        emit(0,count/2-rear,color); emit(count/2-rear,count/2,reverse); emit(count-rear,rear,color);
      }
    } else emit(0,count,color);
    // Line sleeve and trouser openings with a short, rolled inner lip
    // rather than capping the cuff with a solid disk.
    if(lining){
      const gather=rings[0];
      parts.grid(b,lining,count,2,(u,v)=>{
        const p=gather[Math.round(u*count)];
        return [x+(p[0]-x)*(1-.12*v),p[1]-.0025*sin(PI*v)+.013*v*v,
          z+(p[2]-z)*(1-.12*v),.93-.38*v,p[4]];
      },false,true);
    }
    if((cut==='sleeve'||cut==='tee'||warm)&&y0+height>1.35){
      const rim=rings.at(-1),rx=rows.at(-1)[4]||0,rz=rows.at(-1)[3]||0;
      parts.grid(b,color,count,2,(u,v)=>{
        const p=rim[Math.round(u*count)];
        return [lerp(p[0],x+rx,v),p[1]+.003*sin(v*PI*.5),
          lerp(p[2],z+rz,v),1,p[4]];
      },true,true);
    }
    const cached=new Map();
    rows.resolve=(side,center)=>{
      if(!cached.has(side))cached.set(side,projector(rings,side,center));
      return cached.get(side);
    };
    rows.stitch=(angle,offset,r,from=0,to=1)=>{
      const u=((angle/TAU+1.25)%1)*count, i=Math.floor(u),f=u-i;
      const result=[];
      for(const row of rings){
        if(row.y<y0+from*height||row.y>y0+to*height)continue;
        const a=row[i],c=row[i+1];
        result.push([lerp(a[0],c[0],f)+offset*sin(angle),lerp(a[1],c[1],f),
          lerp(a[2],c[2],f)-offset*cos(angle),r,row.bone]);
      }
      return result;
    };
    return rows;
  }
  return {...parts,garment,hero,close,variant};
}

function blend(a,b,t){
  return [0,8,16].reduce((rgb,i)=>rgb+(Math.round(lerp((a>>i)&255,(b>>i)&255,t))<<i),0);
}

// The thumb is opposed while the fingers close around the grip. Keep the
// fingertips and nails on the same rotating phalanx for the open-hand wave.
export function hands({loft,grid,path,oval,hero},skin,x,s,bare){
  const palm='hand'+s, fore='forearm'+s,base='digits'+s,tips='tips'+s;
  const arm='arm'+s,elbow='elbow'+s;
  const n=hero?18:12;
  const light=blend(skin,0xffddc6,.16),nail=blend(skin,0xffdbc8,.65),crease=blend(skin,0x964635,.37);
  const fingerCount=hero?10:7;
  loft(palm,skin,x,0,[
    [.734,.018,.028,.002,-s*.002,[palm,base,.58],.84],
    [.741,.02,.038,.001,0,[palm,base,.29]],
    [.75,.021,.039,.001,0,[palm,base,.1]],
    [.77,.021,.04,.002,.001*s,palm],
    [.786,.022,.039,.002,.001*s,palm],
    [.798,.025,.034,.001,0,palm],
    [.81,.0255,.0315,.001,0,[fore,palm,.84]],
    [.824,.0268,.031,0,0,[fore,palm,.36]],
    [.841,.0275,.032,0,0,[fore,palm,.13]],
    ...(bare ? [
      [.862,.03,.034,0,0,fore], [.909,.035,.039,.001,.001*s,fore],
      [.948,.04,.042,.001,.002*s,fore], [.999,.045,.047,.002,.002*s,fore],
      [1.035,.043,.047,.003,0,[elbow,fore,.83]],
      [1.068,.041,.044,.003,0,elbow], [1.099,.041,.044,.002,0,[arm,elbow,.22]],
      [1.129,.045,.052,0,0,arm,.86], [1.156,.048,.056,0,0,arm,.69],
      [1.21,.049,.058,0,0,arm,.51],
    ] : []),
  ],n,.934,(p,a,j)=>{
    if(j<4){
      const fold=cos(4*a)*.7+.3*cos(6*a);
      p[0]+=s*(.0011*fold+.0013*gauss((p[1]-.748)/.01)*max(0,sin(a)*s)**3);
      p[1]+=.002*sin(a);
      p[3]*=.96+.035*fold;
    }
  });
  // Thenar eminence and tapered thumb. The rim sits on the dorsal surface.
  oval(palm,light,x-s*.014,.779,-.019,.012,.026,.019,hero?12:8,5);
  path(palm,skin,[
    [x-s*.012,.796,-.016,.014],
    [x-s*.016,.777,-.028,.0147],
    [x-s*.021,.766,-.036,.0137],
    [x-s*.024,.756,-.04,.0127],
    [x-s*.029,.747,-.042,.0114],
    [x-s*.034,.74,-.04,.0107],
    [x-s*.037,.735,-.038,.0091],
    [x-s*.038,.732,-.036,.0054],
    [x-s*.038,.731,-.036,.0015],
  ],.012,fingerCount);
  oval(palm,nail,x-s*.035,.743,-.051,.005,.005,.0009,hero?10:6,4);
  for(let j=0;j<4;++j){
    const z=-.0288+.0193*j;
    const r=[.0098,.0101,.0094,.0085][j];
    const y=[.678,.672,.678,.69][j];
    const shift=[-.0015,.0003,.0013,.004][j];
    const tipZ=z*1.13+shift;
    const k=j===3?.006:0;
    const offset=p=>p*s*.001;
    loft(base,skin,x,0,[
      [y,.21*r,.24*r,tipZ,offset(-3),tips,.78],
      [y+.0015,.57*r,.59*r,tipZ,offset(-3),tips,.92],
      [y+.005,.81*r,.84*r,tipZ,offset(-2.4),tips],
      [y+.011,.87*r,.86*r,tipZ,offset(-2),tips],
      [y+.018,.82*r,.81*r,lerp(tipZ,z,.12),offset(-1.2),tips,.94],
      [.706+k,.91*r,.9*r,z*1.069,offset(-.45),tips],
      [.712+k,.98*r,.95*r,z*1.064,offset(.3),[base,tips,.51],.93],
      [.716+k,.99*r,.98*r,z*1.048,offset(.45),[base,tips,.14]],
      [.725+k,.96*r,.95*r,z*1.024,0,base],
      [.738+k*.3,1.01*r,r,z,offset(.34),[palm,base,.84]],
      [.746+k*.2,1.11*r,1.08*r,z*.97,offset(.8),[palm,base,.42]],
      [.755,1.07*r,1.05*r,z*.91,0,palm,.91],
    ].sort((a,b)=>a[0]-b[0]),fingerCount,.94);
    grid(tips,nail,hero?6:4,4,(u,v)=>{
      const w=(u-.5)*2,l=(v-.5)*2;
      const arc=1-.28*w*w-.046*l*l;
      return [x+s*(r*.93*arc-.00235+.0006*l),y+.0095+.0058*l*(1-.22*w*w),
        tipZ+w*r*.62*(1-.18*l*l),.94-.05*l];
    },s>0);
    if(hero){
      path(base,crease,[[x-s*r*.91,.719+k,z*1.041-.004,.0002],
        [x-s*r*.953,.718+k,z*1.041,.00047],[x-s*r*.88,.719+k,z*1.041+.004,.0002]],.0003,4);
    }
  }
  if(hero){
    for(let i=0;i<2;i++)path(palm,crease,[
      [x-s*.02,.779+i*.012,-.017,.0002],
      [x-s*.021,.769+i*.012,-.004,.00076],
      [x-s*.02,.767+i*.01,.009,.00068],
      [x-s*.019,.766+i*.008,.024,.00019],
    ],.0006,4);
  }
}

// A court shoe built around the same heel and ball-of-foot contacts used by
// the gait solver and the pedals. Keep the sole's support points on y=.002.
export function courtShoe({loft,path,grid,oval,hero,variant},shoe,x,s,ink){
  const detail=hero?24:16,paper=0xf7f6ef;
  const trim=hero?0xe89e30:[0x4c8582,0x9c5c55,0x2f4e71,0x9e7970,0x476278,0x82936c,0x4776a3,0x903c49][variant];
  const base=hero?0x95502c:variant%3===0?0x354454:0x976048;
  const seam=0xb7bdc0, grey=0xcdd2d2;
  const toe=(p,a)=>{
    const c=max(0,cos(a));
    p[0]-=.004*s*c;
    p[1]+=.009*c**5;
  };
  loft(shoe,base,x,-.052,[
    [.003,.053,.128],[.005,.058,.134],[.0115,.06,.135],[.014,.061,.135],
  ],detail,.69,toe);
  loft(shoe,paper,x,-.052,[
    [.013,.061,.135],[.018,.063,.136],[.031,.064,.135],
    [.039,.063,.132],[.044,.061,.128],
  ],detail,.68,toe);
  loft(shoe,grey,x,-.052,[[.038,.0634,.133],[.041,.063,.132]],detail,.68,toe);
  // Grooved outsole with a herringbone forefoot and a contrasting heel.
  const rubber=blend(base,0x1f2631,.42);
  const contact=z=>.0021+.009*max(0,(-.052-z)/.128)**(5/.69);
  const rows=hero?15:8;
  for(let i=0;i<rows;i++){
    const z=-.165+i*.225/(rows-1);
    const width=.047*(1-(abs(z+.052)/.131)**3)**.4;
    const mid=x-.004*s*max(0,(-.052-z)/.128);
    for(const a of angles) {
      grid(shoe,i<3||i>=rows-2?rubber:blend(base,0xf2c283,.28),3,1,(u,v)=>{
        const z1=z+.009*(u-.5)+(v-.5)*.0072;
        return [mid+a*(.001+width*u),contact(z1),z1];
      },a<0);
    }
  }
  const rim=(p,a,j)=>{
    const f=max(0,cos(a));
    p[0]-=.003*s*f;
    p[1]+=.008*f**5;
    if(j>0&&j<6) {
      const fold=gauss((p[2]+.126-.17*(p[0]-x))/.023);
      p[1]+=.0021*fold*cos((p[2]+.123)*378);
      p[3]*=1+.04*fold*sin((p[2]+.123)*378);
    }
    if(j>5)p[1]-=.009*abs(sin(a))**3;
  };
  loft(shoe,0xe9edef,x,-.052,[
    [.041,.061,.13],[.047,.06,.128],[.055,.059,.124],[.063,.057,.116,.004],
    [.072,.056,.101,.017],[.082,.054,.087,.029],
    [.095,.052,.073,.04],[.107,.05,.063,.049],[.116,.049,.055,.054],
    [.12,.045,.05,.052],[.118,.04,.042,.051],
  ],detail,.77,rim);
  // Turned suede toe guard and two rows of vamp stitching.
  grid(shoe,0xd9dddf,hero?22:14,3,(u,v)=>{
    const a=(u-.5)*2.65,c=cos(a);
    const r=.128-.009*v-.008*v*c;
    return [x+(.061-.002*v)*sp(sin(a),.7)-s*.003*c,
      .043+.021*v-.008*v*c+.008*c**4,-.052-r*sp(c,.7)];
  },true);
  const welt=[];
  for(let j=0;j<=16;j++){
    const t=2.6*(j/16-.5),c=cos(t);
    welt.push([x+.06*sp(sin(t),.7)-s*.003*c,.061-.008*c+.009*c**4,-.052-(.12-.008*c)*sp(c,.7)]);
  }
  path(shoe,0xfcf9ed,welt,.0015,4);
  // Tongue, eyestays and crossing laces conform to the sloped instep.
  const tongue=(u,v)=>{
    const y=.078+.045*v+.003*v*v;
    return [x+u*(.034-.006*v),y-.01*u*u,-.123+.077*v-.004*u*u];
  };
  grid(shoe,0xcbd1d5,8,9,(u,v)=>tongue(2*u-1,v),true);
  for(const a of angles){
    const line=[];
    for(let i=0;i<6;i++)line.push(tongue(a,i/5));
    path(shoe,paper,line,.0053,6);
    if(hero){
      for(let i=0;i<5;i++){
        const [xx,y,z]=tongue(a,.085+i*.161);
        oval(shoe,seam,xx,y+.004,z-.002,.0045,.003,.0047,6,4);
      }
    }
    for(let i=0;i<4;i++){
      const tie=[];
      for(let j=0;j<5;j++){
        const u=j/4;
        const p=tongue(a*(1-2*u),.085+(i+u)*.161);
        p[1]+=.0052+.002*(a>0?1:0)+.002*sin(PI*u);
        p[2]-=.003;
        tie.push(p);
      }
      path(shoe,a<0?0xe7e9ea:paper,tie,.0039,5,[0,.62,1],.64);
    }
    const flank=[
      [x+.058*a,.05,-.122,.004],
      [x+.06*a,.057,-.086,.0069],
      [x+.057*a,.07,-.051,.0085],
      [x+.054*a,.085,-.018,.0096],
      [x+.05*a,.089,.012,.008],
      [x+.046*a,.082,.034,.007],
    ];
    path(shoe,ink,flank,.007,6,[0,1,0],.37);
    path(shoe,trim,flank.slice(1,5).map(([xx,y,z])=>[xx,y-.012,z+.006]),.0026,5);
    if(hero){
      path(shoe,0xe3e5e6,[[x+.063*a,.021,-.076],[x+.0642*a,.023,-.028],
        [x+.0637*a,.025,.012],[x+.059*a,.029,.046]],.0017,4);
      for(let i=0;i<4;i++){
        const z=-.04+i*.012;
        oval(shoe,seam,x+.0601*a,.052,z,.0008,.0017,.0017,6,3);
      }
    }
  }
  grid(shoe,ink,8,3,(u,v)=>{
    const p=tongue((2*u-1)*.6,.83+.16*v);p[1]+=.0014;p[2]-=.002;
    return p;
  },true);
  // Heel counter and woven pull loop.
  loft(shoe,0xd1d7db,x,.052,[
    [.035,.047,.027],[.047,.047,.027],[.063,.045,.024],[.081,.038,.019,-.002],
  ],12,.7);
  grid(shoe,trim,10,5,(u,v)=>{
    const a=(u-.5)*2;
    return [x+(.036-.01*v)*a,.051+.055*v-.007*a*a,
      .0835-.0145*v-.004*a*a];
  });
  path(shoe,ink,[[x,.067,.081],[x,.095,.074],[x,.115,.064],[x,.119,.057],[x,.107,.049]],
    .009,7,[1,0,0],.33);
  if(hero)for(let i=0;i<3;i++){
    const y=.077+i*.006,z=.081-i*.0015;
    path(shoe,0xffe1a3,[[x-.007,y,z],[x+.007,y,z]],.0012,4);
  }
}
