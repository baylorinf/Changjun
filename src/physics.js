export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const approach=(v,to,k,dt)=>v+(to-v)*(1-Math.exp(-k*dt));
export const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
export const angleTo=(x,z)=>Math.atan2(x,-z);
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const point=(x,z)=>({x,z});
export const front=a=>({x:Math.sin(a),z:-Math.cos(a)});
export const axis=(a,r,f=0)=>({x:Math.cos(a)*r+Math.sin(a)*f,z:Math.sin(a)*r-Math.cos(a)*f});
export const limits={west:-163,east:115,north:-291,south:92.5};

export function intersectSegment(o,from,to,pad=0){
  let near=0,far=1;
  for(let i=0;i<3;i++){
    const a=i===0?from.x:i===1?from.y:from.z;
    const b=i===0?to.x:i===1?to.y:to.z;
    const l=(i===0?o.x1:i===1?o.bottom:o.z1)-pad;
    const h=(i===0?o.x2:i===1?o.top:o.z2)+pad;
    if(Math.abs(a-b)<.000001){if(a<l||a>h)return 1;continue}
    const t=(l-a)/(b-a),u=(h-a)/(b-a);
    near=Math.max(near,Math.min(t,u));far=Math.min(far,Math.max(t,u));
    if(far<near)return 1;
  }
  return near;
}

function separation(x,z,r,o) {
  const a=o.r?o.x:clamp(x,o.x1,o.x2),b=o.r?o.z:clamp(z,o.z1,o.z2);
  const sum=r+(o.r||0);
  const dx=x-a,dz=z-b,d2=dx*dx+dz*dz;
  if(d2>=sum*sum)return null;
  if(d2<.00000001){
    if(o.r)return {x:sum,z:0,nx:1,nz:0};
    const d=[x-o.x1,o.x2-x,z-o.z1,o.z2-z];
    const m=Math.min(...d),i=d.indexOf(m);
    const nx=i===0?-1:i===1?1:0,nz=i===2?-1:i===3?1:0;
    return {x:nx*(m+r),z:nz*(m+r),nx,nz};
  }
  const m=Math.sqrt(d2),force=sum/m-1;
  return {x:dx*force,z:dz*force,nx:dx/m,nz:dz/m};
}

export class Space {
  constructor(obstacles,ground=null){
    this.ground=ground;
    this.obstacles=obstacles;
    this.hash=new Map();
    this.seen=new Set();this.coords=[];
    for(const item of obstacles){
      if(![item.x1,item.x2,item.z1,item.z2,item.top,item.bottom].every(Number.isFinite))throw Error('无效障碍物 '+JSON.stringify(item));
      for(let i=Math.floor(item.x1/10);i<=Math.floor(item.x2/10);i++)for(let j=Math.floor(item.z1/10);j<=Math.floor(item.z2/10);j++){
        const h=i*1024+j;
        if(!this.hash.has(h))this.hash.set(h,[]);
        this.hash.get(h).push(item);
      }
    }
  }
  around(x,z,r){
    const seen=this.seen;seen.clear();
    const a=this.coords;a.length=0;
    for(let i=Math.floor((x-r)/10);i<=Math.floor((x+r)/10);i++)for(let j=Math.floor((z-r)/10);j<=Math.floor((z+r)/10);j++){
      const bucket=this.hash.get(i*1024+j);
      if(!bucket)continue;
      for(const o of bucket)if(!seen.has(o)){a.push(o);seen.add(o)}
    }
    return a;
  }
  clear(x,z,r=.42,h=1.77,feet){
    if(x-r<limits.west||z-r<limits.north||x+r>limits.east||z+r>limits.south)return false;
    const base=feet??this.ground?.(x,z)??0;
    for(const o of this.around(x,z,r)) {
      const y=o.absolute?base:0;
      if(!o.cameraOnly&&o.bottom<y+h&&o.top>y+.085&&separation(x,z,r,o))return false;
    }
    return true;
  }
  camera(from,to){
    const d=Math.hypot(to.x-from.x,to.z-from.z);
    let fraction=1;
    const a={...from,y:from.worldY??from.y};
    const b={...to,y:to.worldY??to.y};
    for(const o of this.around(from.x,from.z,d+.4)) {
      if(o.water||o.noCamera||(!o.absolute&&o.top<.62))continue;
      const t=o.absolute?intersectSegment(o,a,b,.16):intersectSegment(o,from,to,.19);
      if(t>.001&&t<fraction)fraction=t;
    }
    return fraction;
  }
  freeNear(x,z,r=.45,start=0,range=12){
    for(let d=start;d<=range;d+=.57) {
      const n=d?Math.ceil(2*Math.PI*d/.48):1;
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n, X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;
        if(this.clear(X,Z,r))return {x:X,z:Z};
      }
    }
    return null;
  }
  resolve(p,r,y=0,offset=0){
    const dx=Math.sin(p.yaw)*offset,dz=-Math.cos(p.yaw)*offset;
    let x=p.x+dx,z=p.z+dz;
    const lo=limits;
    let hit=0;
    const absY=(this.ground?.(x,z,p.feet)??0)+y;
    for(const o of this.around(x,z,r+.5)){
      const level=o.absolute?absY:y;
      if(o.cameraOnly||o.bottom>level+1.81||(!o.water&&o.top<level+.105))continue;
      const d=separation(x,z,r,o);
      if(!d)continue;
      x+=d.x;z+=d.z;
      if(p.vx!==undefined){
        const inward=p.vx*d.nx+p.vz*d.nz;
        if(inward<0){
          p.vx-=d.nx*inward;p.vz-=d.nz*inward;
          hit=Math.max(hit,-inward);
        }
      }
    }
    p.x=clamp(x,lo.west+r,lo.east-r)-dx;
    p.z=clamp(z,lo.north+r,lo.south-r)-dz;
    return hit;
  }
}

// Navigation uses the same solids as the vehicle and foot controllers.
class Heap {
  constructor(){this.a=[]}
  push(i,v){
    const a=this.a,item={i,v};let n=a.length;
    while(n>0){const p=(n-1)>>1;if(a[p].v<=v)break;a[n]=a[p];n=p}
    a[n]=item;
  }
  pop(){
    const a=this.a,result=a[0],tail=a.pop();
    let j=0;
    while(j*2+1<a.length){
      let k=j*2+1;
      if(k+1<a.length&&a[k+1].v<a[k].v)k++;
      if(a[k].v>=tail.v)break;
      a[j]=a[k];j=k;
    }
    if(a.length)a[j]=tail;
    return result.i;
  }
}

export class Navigator {
  constructor(space,r=.56,bounds=limits,step=1){
    const {west,east,north,south}=bounds;
    this.west=west;this.north=north;this.step=step;
    const w=this.w=Math.floor((east-west)/step)+1,h=this.h=Math.floor((south-north)/step)+1;
    const cells=this.cells=new Uint8Array(w*h);
    for(const o of space.obstacles){
      const base=o.absolute&&space.ground?space.ground(o.x,o.z):0;
      if(o.cameraOnly||o.bottom>=base+1.82||o.top<base+.089)continue;
      for(let x=Math.max(0,Math.floor((o.x1-r-west)/step));x<=Math.min(w-1,Math.ceil((o.x2+r-west)/step));x++){
        for(let z=Math.max(0,Math.floor((o.z1-r-north)/step));z<=Math.min(h-1,Math.ceil((o.z2+r-north)/step));z++){
          if(separation(x*step+west,z*step+north,r,o))cells[z*w+x]=1;
        }
      }
    }
    for(let z=0;z<h;z++)for(let x=0;x<w;x++)if(!x||!z||x===w-1||z===h-1)cells[z*w+x]=1;
    this.cost=new Float32Array(w*h);this.from=new Int32Array(w*h);this.done=new Uint8Array(w*h);
  }
  index(p){
    const {w,h,cells}=this;
    const x=clamp(Math.round((p.x-this.west)/this.step),1,w-2),z=clamp(Math.round((p.z-this.north)/this.step),1,h-2);
    if(!cells[z*w+x])return z*w+x;
    for(let r=1;r<=11;r++){
      let best=1e4,found=-1;
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
        if(x+i<1||x+i>=w-1||z+j<1||z+j>=h-1)continue;
        const index=(z+j)*w+x+i,dist=i*i+j*j;
        if(!cells[index]&&dist<best){best=dist;found=index}
      }
      if(found!==-1)return found;
    }
    return -1;
  }
  coord(i){return {x:i%this.w*this.step+this.west,z:Math.floor(i/this.w)*this.step+this.north}}
  path(a,b){
    const {cells,w,cost,from,done}=this,s=this.index(a),t=this.index(b);
    if(s===-1||t===-1)return [];
    const tx=t%w,tz=t/w|0;
    const heap=new Heap();
    cost.fill(1e9);done.fill(0);cost[s]=0;heap.push(s,0);
    const dirs=[1,-1,w,-w,1+w,1-w,w-1,-w-1];
    while(heap.a.length){
      const n=heap.pop();
      if(done[n])continue;
      if(n===t){
        let f=t,last=0;
        const out=[{x:b.x,z:b.z}];
        while(f!==s){
          const d=f-from[f];
          if(d!==last)out.push(this.coord(f));
          f=from[f];last=d;
        }
        if(t!==s)out.push(this.coord(s));
        out.push({x:a.x,z:a.z});return out.reverse();
      }
      done[n]=1;
      for(let j=0;j<8;j++){
        const d=dirs[j],m=n+d;
        if(cells[m]||done[m])continue;
        if(j>3&&(cells[n+(d>0?w:-w)]||cells[m-(d>0?w:-w)]))continue;
        const near=cells[m-1]+cells[m+1]+cells[m+w]+cells[m-w];
        const alt=cost[n]+(j<4?1:1.41421)+near*.39;
        if(alt>=cost[m])continue;
        const dx=Math.abs(m%w-tx),dz=Math.abs((m/w|0)-tz);
        from[m]=n;cost[m]=alt;heap.push(m,alt+Math.max(dx,dz)+.41421*Math.min(dx,dz));
      }
    }
    return [];
  }
}

export function freshPlayer(){
  return {x:0,z:39.4,y:0,feet:undefined,yaw:0,vx:0,vz:0,vy:0,mode:'foot',speed:0,steer:0,lean:0,phase:0,
    stride:1.55,bank:0,energy:1,brake:false,ground:true};
}
export function move(p,space,input,dt,viewYaw){
  const foot=p.mode==='foot',car=p.mode==='car';
  let hit=0;
  if(foot){
    const f=front(viewYaw);
    let dx=f.x*input.forward-f.z*input.right,dz=f.z*input.forward+f.x*input.right;
    const l=Math.hypot(dx,dz);
    if(l>1){dx/=l;dz/=l}
    const sprint=input.sprint&&p.energy>.01&&l>.1;
    p.energy=clamp(p.energy+(sprint?-.077:.071)*dt,0,1);
    // Keep tread changes legible even with a fully deflected stick.
    const pace=sprint?7.7:input.walk?1.75:4.2;
    if(input.stair){
      const limit=sprint?2.45:input.walk?.95:1.55;
      const scale=Math.min(1,limit/Math.max(.001,Math.min(1,l)*pace));
      dx*=scale;dz*=scale;
    }
    if(l>.01)p.yaw+=wrap(angleTo(dx,dz)-p.yaw)*(1-Math.exp(-17*dt));
    p.vx=approach(p.vx,dx*pace,p.ground?15:5,dt);
    p.vz=approach(p.vz,dz*pace,p.ground?15:5,dt);
    if(input.jump&&p.ground){p.vy=5.3;p.ground=false}
    if(!p.ground){
      p.vy-=13.4*dt;p.y+=dt*p.vy;
      if(p.y<=0){p.ground=true;p.y=p.vy=0}
    }
    p.x+=p.vx*dt;p.z+=p.vz*dt;
    hit=space.resolve(p,.34,p.y);
    p.speed=Math.hypot(p.vx,p.vz);
    p.stride=1.53+clamp((p.speed-1.65)*.351,0,1.95);
    p.phase+=Math.PI*2*p.speed*dt/p.stride*(p.ground?1:.32);
    p.steer=approach(p.steer,0,8,dt);
  } else {
    const steer=clamp(input.right,-1,1),raw=input.forward;
    p.steer=approach(p.steer,steer,car?7:10,dt);
    p.brake=!!input.jumpHeld||raw*p.speed<-.18;
    const boost=input.sprint&&p.energy>.015&&raw>.25;
    p.energy=clamp(p.energy+(boost?-.136:.092)*dt,0,1);
    const top=car?(boost?30.2:22.3):(boost?13.42:9.27);
    let v=p.speed;
    if(raw){
      const throttle=raw*(raw*v<0?(car?15:9):car?(boost?12.8:8.71):(boost?7.5:5.93));
      v+=throttle*dt;
    }else v=Math.sign(v)*Math.max(0,Math.abs(v)-(car?2.52:1.93)*dt);
    if(input.jumpHeld)v=Math.sign(v)*Math.max(0,Math.abs(v)-(car?11.65:9.68)*dt);
    if(v>top)v=approach(v,top,9,dt);
    v=Math.max(v,car?-7.2:-2.2);
    const ang=Math.abs(v),turnMult=car?(input.jumpHeld?3.12:1.93):2.89;
    const omega=p.steer*Math.tanh(v/(car?4.3:1.48))*turnMult*(car?1.12-.013*ang:1-.012*ang);
    p.yaw+=omega*dt;
    const f=front(p.yaw);
    let side=p.vx*(-f.z)+p.vz*f.x;
    side*=Math.exp(-(car?input.jumpHeld?1.53:7.42:13.6)*dt);
    p.vx=v*f.x-side*f.z;p.vz=v*f.z+side*f.x;
    p.speed=v;
    p.x+=p.vx*dt;p.z+=p.vz*dt;
    const r=car?.874:.383;
    hit=space.resolve(p,r,0);
    for(const e of car?[1.06,-1.06]:[.53,-.53])hit=Math.max(hit,space.resolve(p,r,0,e));
    if(hit>0){
      const vn=p.vx*f.x+p.vz*f.z;
      p.speed=Math.abs(vn)<.55?0:vn;
    }
    p.lean=approach(p.lean,car?0:clamp(-omega*v*.018,-.34,.34),9,dt);
    p.phase+=dt*2*Math.PI*v/(3.03+ang*.264);
  }
  return hit;
}
