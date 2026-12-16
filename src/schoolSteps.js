// The floor model is shared by the mesh, walking controller, map, and route
// planner. All figures below are metres in campus space. Each stair comprises
// two opposed flights with a landing acting as a physical turn, at half height.
import {heightAt,floorAt} from './terrain.js';
import {clamp} from './physics.js';

export const storyHeight=3.8;
export const schoolNames=['抱朴楼','笃实楼','沉勇楼','弘毅楼'];
export const academicBases=[heightAt(0,-25.4),heightAt(0,-58),0,0];
const count=11;
const rise=.5*storyHeight/count;
const Q=Math.PI/2;
const steel='#67737b',silver='#adb5b6',trim='#456070',top='#eae6d9';
export function staircase(idx,x,front,side='west',w=3.8,back=1.485){
  const dir=idx===0?-1:1;
  return {idx,x,side,dir,z:front-dir*back,w,run:3.696,land:1.884,
    base:academicBases[idx]+.03,minF:0,maxF:5,back};
}

export function stepPoint(s,f,down=false,t=-.83){
  return {x:s.x+s.dir*s.w*(down?.25:-.25),z:s.z-s.dir*t,idx:s.idx,f,
    y:s.base+storyHeight*f,yaw:s.dir>0?0:Math.PI};
}
// Return a monotone sequence of checkpoints centred between the handrails.
export function stepPath(s,f,down=false){
  const end=f+(down?-1:1),mid=s.run+.898;
  const y=s.base+storyHeight*(f+end)*.5;
  return [stepPoint(s,f,down),{...stepPoint(s,f,down,mid),y},{...stepPoint(s,end,!down,mid),y},stepPoint(s,end,!down)];
}
// Start raising the leading foot while the hips are still in the corridor.
// The floor solver and map continue treating the approach as level ground.
export function stairPose(stairs,a,p,baseY){
  if(!a||!p.ground)return null;
  if(a.stairs)return {...a,yaw:p.yaw,baseY};
  for(const stair of stairs){
    if(a.idx!==stair.idx||-p.vz*stair.dir<Math.max(.08,Math.abs(p.vx)*.65))continue;
    const along=(stair.z-p.z)*stair.dir,side=(p.x-stair.x)*stair.dir;
    if(along>=0||along<=-1.15||Math.abs(side)>.5*stair.w||Math.abs(side)<.16)continue;
    const up=side<0,from=up?a.f:a.f-1;
    if(from>=stair.minF&&from<stair.maxF)return {stair,up,from,along,x:p.x,yaw:p.yaw,baseY};
  }
  return null;
}
export function stepHeight(s,x,z,hint){
  const t=(s.z-z)*s.dir,u=(x-s.x)*s.dir;
  if(t<0||t>s.run+s.land||Math.abs(u)>s.w*.5+.088)return null;
  const landing=t>=s.run;
  const low=rise*Math.min(count,1+Math.floor(t*count/s.run+1e-7));
  const offset=landing?storyHeight*.5:u<0?low:storyHeight-low;
  const lo=s.minF,hi=s.maxF-1;
  const rough=Number.isFinite(hint)?(hint-s.base-offset)/storyHeight:lo;
  const from=clamp(Math.round(rough),lo,hi);
  const y=s.base+from*storyHeight+offset;
  // The sealed void behind a ground-storey half landing is never another
  // way onto the stair, even when jumping next to the external wall.
  if(Number.isFinite(hint)&&Math.abs(y-hint)>2.14)return null;
  return {x,z,y,idx:s.idx,f:from+(offset>storyHeight*.5?1:0),stairs:true,
    stair:s,from,landing,up:u<0,along:t};
}
// The tread under each shoe is discrete. The hips and camera follow the
// centre line between tread centres to avoid a vertical kick every step.
export function walkingHeight(area){
  if(!area?.stairs||area.landing)return area?.y;
  const {stair,along,up,from}=area;
  const t=clamp(along*count/stair.run,0,count);
  const continuous=t<.5?t*2:Math.min(count,t+.5);
  const h=rise*continuous;
  return stair.base+from*storyHeight+(up?h:storyHeight-h);
}
export function registerSolids(k,make){
  const start=k.obstacles.length;
  const result=make();
  for(let j=start;j<k.obstacles.length;j++)k.obstacles[j].absolute=true;
  return result;
}
function treadArt(c,w,h){
  c.fillStyle='#b1ada5';c.fillRect(0,0,w,h);
  for(let i=0;i<502;i++){
    c.fillStyle=['#f9f6db5a','#514e4f4c','#624e4636'][i%3];
    c.fillRect((i*159.1763)%w,(i*197.2781)%h,i%4+1,i%3+1);
  }
  for(let n=0;n<4;n++){
    c.fillStyle=n%2?'#dcd9ce':'#77736f';c.fillRect(0,h*(.794+n*.043),w,.018*h);
  }
  c.fillStyle='#c8c7ba';c.fillRect(0,h*.968,w,h*.032);
}
// At either side of the switchback the high end of the tile band is
// viewed on the right. Matching the course to the tread keeps the tile
// joints vertical and leaves just the skirting sloped.
function wallFinish(c,w,h,diagonal){
  c.clearRect(0,0,w,h);
  const p=diagonal?1.9/3.22*h:0;
  const height=diagonal?1.193/3.22*h:h;
  const top=h-height;
  c.save();c.beginPath();c.moveTo(0,top);c.lineTo(w,top-p);
  c.lineTo(w,h-p+3);c.lineTo(0,h+3);c.closePath();c.clip();
  c.fillStyle='#d5cabc';c.fillRect(0,0,w,h);
  const cols=diagonal?12:6,rows=diagonal?11:4;
  const tw=w/cols,th=h/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=i*tw,y=h-(j+1)*th;
    c.fillStyle=(i*53+j*37)%5<2?'#fff8dd24':'#67574708';
    c.fillRect(x,y,tw,th);
    c.fillStyle='#4f4e4934';c.fillRect(x,y,tw,1.38);c.fillRect(x,y,1.06,th);
    c.fillStyle='#f8ffe166';c.fillRect(x+.88,y+.95,tw-1,.83);
  }
  const seam=(y,weight,color)=>{
    c.beginPath();c.moveTo(-1,y);c.lineTo(w+1,y-p);c.lineWidth=weight;
    c.strokeStyle=color;c.stroke();
  };
  seam(h,.206*height,'#777873');seam(h-.11*height,.026*height,'#525b5e');
  seam(top,.087*height,'#a19e92');seam(top+.04*height,.012*height,'#f2eee6');
  c.restore();
}
function flightTiles(c,w,h){wallFinish(c,w,h,true)}
function landingTiles(c,w,h){wallFinish(c,w,h,false)}
const dark='#3d4850';
export function drawStair(k,s){
  const {box,rect,local,sign,beam,cyl}=k;
  const {w,base,x,z,idx,dir,minF,maxF,land,run}=s;
  const half=w*.5,D=run+land,step=run/count,gap=.134;
  const leg=half-gap/2,mid=leg/2+gap*.5;
  const color=idx<2?'#267088':'#255591';
  const oak='#894a36';
  const angle=Math.atan((storyHeight*.5)/run);
  local(x,base,z,dir>0?0:Math.PI,()=>{
    // The central stringer ends before the turn. Both passages remain open
    // at the flat lower and upper ends of the switchback.
    rect(0,-run*.5,gap,run+.037,5*storyHeight+1.24);
    rect(0,-D-.033,w+.24,.13,6*storyHeight);
    for(const d of [-1,1]){
      const a=d*(half+.063);
      box(a,storyHeight*3-.11,-D/2,.117,storyHeight*6-.152,D+.062,'#eeeae0');
      rect(a,-D/2,.133,D+.077,6*storyHeight);
    }
    rect(mid,-.102,leg,.191,2.54);
    rect(-mid,-.102,leg,.191,2.87,5*storyHeight);
    // The undercroft is closed at the foot. The topmost exit has a proper
    // guard where the lower floor has an ascending run.
    box(mid,1.071,-.098,leg,2.139,.115,'#ecebde');
    box(mid,.611,-.021,leg-.011,1.17,.076,'#d4d2c2');
    box(mid,1.213,-.001,leg+.013,.061,.092,'#8f9089');
    box(mid,1.724,-.011,1.179,.552,.094,'#a3aca9');
    sign(mid,1.724,.041,1.137,.506,'请靠右通行',{fg:'#21495f',bg:'#ebf0e9',res:220});
    for(let f=minF;f<=maxF;f++){
      local(0,f*storyHeight,0,0,()=>{
        box(0,3.375,.057,w+.21,.389,.247,'#dfdfda');
        // Fluorescent housing and conduit below each landing beam.
        box(0,3.494,.729,1.16,.107,.216,'#9ca8a8');
        k.lamp(0,3.432,.729,1.071,.041,.17,'#fff9da');
        for(const s of [-1,1])box(s*.923,3.566,.739,.668,.04,.04,'#bec6bf');
        box(0,3.184,.212,w+.167,.064,.071,'#999d93');
        box(0,2.909,.181,1.672,.397,.151,color);
        sign(0,2.911,.264,1.634,.366,schoolNames[idx]+'   '+(f+1)+'F',{fg:'#ffffef',bg:null,tracking:.141,res:271});
        for(const d of [-1,1]){
          const a=d*(half-.016);
          box(a,1.547,.046,.173,3.136,.214,'#e6e5dc');
          box(a,.648,.06,.197,1.306,.235,'#c2baad');
          box(a,.049,.083,.213,.159,.231,'#687278');
          box(a,1.311,.048,.203,.068,.245,'#9e978c');
        }
        const end=f===maxF;
        if(end){
          box(-mid,.482,-.088,leg,.962,.144,'#e3ddd0');
          box(-mid,1.012,-.082,leg+.045,.087,.212,oak);
        }
        if(f===maxF) return;
        box(0,1.789,-run-land*.5,w+.021,.215,land+.019,'#bfbdb4');
        sign(0,1.902,-run-land*.5,w-.012,land-.021,treadArt,{rx:-Q,res:350});
        for(const d of [-1,1]){
          // Each nosing has two anti-slip lines, a pale riser and dark foot.
          const c=d*mid,y0=d<0?0:storyHeight,cot=d<0?1:-1;
          const h=(n)=>y0+cot*rise*n;
          box(c,y0+cot*.95-.187,-run*.5,leg,.149,Math.hypot(run,1.9)+.023,'#c0c0b7',0,cot*angle);
          for(let j=0;j<count;j++){
            const tz=-(j+.5)*step,th=h(j+1);
            box(c,th-.119,tz,leg,.232,step+.003,j%2?'#b3afa3':'#bbb7ad');
            box(c,th-.016,tz,leg+.011,.034,step+.014,top);
            sign(c,th+.003,tz,leg-.018,step-.007,treadArt,{rx:-Q,ry:d>0?Math.PI:0,res:280});
            if(j%2===0){
              const post=d*.073;
              beam(post,th-.026,tz,post,h(j+.5)+.961,tz,.019,steel,6);
              cyl(post,th+.018,tz,.055,.058,.049,silver,8);
            }
          }
          for(const [dh,r,shade] of [[.211,.015,steel],[.511,.018,silver],[.91,.023,steel],[.974,.042,oak]])
            beam(d*.073,y0+dh,.078,d*.073,1.90+dh,-run-.044,r,shade,8);
          const wd=d*(half-.089);
          sign(d*(half-.008),1.619,-run*.5,run-.015,3.22,flightTiles,{ry:-d*Q,bg:null,res:336});
          sign(d*(half-.052),2.503,-run-land*.5,land-.016,1.192,landingTiles,{ry:-d*Q,bg:null,res:232});
          box(d*(half-.008),2.518,-run-land*.5,.072,1.189,land,'#d5cab9');
          // The wall rail continues around the half landing.
          box(d*(half-.057),3.099,-run-land*.5,.102,.046,land,'#8c8f88');
          for(let j=0;j<4;j++){
            const v=(j+.5)*run/4,u=h((j+.5)*count/4);
            beam(wd+d*.116,u+.736,-v,wd,u+.847,-v,.019,steel,6);
          }
          beam(wd,y0+.879,.063,wd,2.779,-run,.032,oak,8);
          beam(wd,2.779,-run,wd,2.779,-D+.064,.032,oak,8);
          box(d*(half-.014),2.452,-run-land*.5,.064,1.083,land,'#c7bfae');
          box(d*(half-.019),3.017,-run-land*.5,.08,.044,land,'#958e7c');
          box(d*(half-.023),3.728,-run-land*.5,.074,.988,.913,color);
          sign(d*(half-.073),3.73,-run-land*.5,.827,.891,(f+1)+'-'+(f+2)+'F',{ry:-d*Q,fg:'#faf8e8',bg:null,res:152});
        }
        beam(-.073,2.874,-run-.044,.073,2.874,-run-.044,.042,oak,8);
        box(0,1.984,-D+.089,w-.041,.161,.059,'#6c7476');
        for(const d of [-1,1]){
          box(d*(half-.076),3.972,-D+.074,.08,2.254,.086,'#92988c');
          box(d*.213,3.841,-D+.089,.041,.24,.065,'#d1d6cf');
        }
        // Daylight from real openings in the back of the stair.
        box(0,2.38,-D,w,.948,.124,'#e8e5d9');
        box(0,2.862,-D+.015,w,.089,.218,'#818785');
        for(let a=-2;a<=2;a++)box(a*half*.492,4.25,-D,.066,2.776,.128,dark);
        box(0,4.751,-D,w,.076,.126,dark);
        box(0,5.588,-D,w,.251,.134,'#d1d4ce');
        box(0,5.442,-run-.668,1.113,.109,.253,'#bbc3bf');
        k.lamp(0,5.376,-run-.668,1.028,.037,.202,'#fffadd');
      });
    }
    box(0,.99,-D,w,2,.132,'#cccac1');
    box(0,21.198,-D,w,3.358,.126,'#e7e9e3');
  });
}

export function schoolPlan(live,offices,links,stairs,surfaces){
  const rooms=[...live.rooms,...(offices.rooms||[])];
  const spots=[...live.spots,...offices.spots,...links.spots];
  const wings=[...surfaces,...links.surfaces.map(p=>({...p,link:true}))];
  const groups=[new Map(),new Map()];
  // Index by four-metre squares. The collision solver, feet and follow
  // camera query these patches several times per animation frame.
  for(const a of wings){
    const cells=groups[a.idx>>1];
    for(let i=Math.floor(a.x1*.25);i<=Math.floor(a.x2*.25);i++)
      for(let j=Math.floor(a.z1*.25);j<=Math.floor(a.z2*.25);j++){
        const key=i*2048+j;
        if(!cells.has(key)) cells.set(key,[]);
        cells.get(key).push(a);
      }
  }
  function locate(x,z,hint){
    if(x> -12 || z> -13.97 || z< -150.08 || z< -58.05&&z> -104.96) return null;
    const cells=groups[+(z< -100)],list=cells.get(Math.floor(x*.25)*2048+Math.floor(z*.25));
    if(!list)return null;
    for(const s of stairs){
      if(Math.abs(x-s.x)>s.w*.5+.088||Math.abs(z-s.z)>s.run+s.land+.01)continue;
      const a=stepHeight(s,x,z,hint);
      if(a)return a;
    }
    let best=Infinity,found=null,h=0;
    for(const a of list){
      if(x<a.x1-.005||x>a.x2+.005||z<a.z1-.005||z>a.z2+.005)continue;
      const y=a.height?a.height(x,z):a.y;
      const d=Number.isFinite(hint)?Math.abs(hint-y):a.f*4;
      if(d<best){best=d;found=a;h=y}
    }
    if(!found||!Number.isFinite(hint)&&found.f!==0||best>2.19)return null;
    return {idx:found.idx,f:found.f,y:h,link:!!found.link};
  }
  const floor=(x,z,hint)=>locate(x,z,hint)?.y??floorAt(x,z);
  return {rooms,spots,surfaces:wings,stairs,links:links.links,locate,floor,
    update(camera,p,y){live.update(camera,p,y);offices.update(camera,p,y)}};
}
