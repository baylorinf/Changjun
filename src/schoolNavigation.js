import {Navigator,dist} from './physics.js';
import {stepPath,storyHeight} from './schoolSteps.js';

// Keep a displaced fast-travel point on the requested floor, even when
// a wall or a desk lies directly underneath it at ground level.
export function arrivalPoint(school,space,to){
  const tryAt=(x,z)=>{
    const a=school.locate(x,z,to.y);
    if(to.f&&(!a||a.stairs||a.f!==to.f||(a.idx>>1)!==(to.idx>>1)))return null;
    const y=a?.y??to.y;
    return space.clear(x,z,.354,1.77,y)?{x,z,y}:null;
  };
  const at=tryAt(to.x,to.z);
  if(at)return at;
  for(let r=1;r<=15;r++)for(let i=0;i<r*8;i++){
    const t=i*Math.PI/(4*r);
    const free=tryAt(to.x+.24*r*Math.cos(t),to.z+.24*r*Math.sin(t));
    if(free)return free;
  }
  return null;
}

// Adjacent buildings share a navigation grid at each level. The grid is
// cut to the support surfaces so a route cannot cross a courtyard in midair.
export function walkingRoutes(school,space,city){
  const cache=new Map();
  const bounds=[
    {west:-62.5,north:-60.5,east:-11.5,south:-12.5},
    {west:-140.5,north:-152.5,east:-74,south:-102.5},
  ];
  const contains=(b,p)=>p.x>b.west+.31&&p.x<b.east-.31&&p.z>b.north+.31&&p.z<b.south-.31;
  const byFloor=(group,f)=>{
    const key=group*10+f;
    if(cache.has(key))return cache.get(key);
    const b=bounds[group],hint=storyHeight*f+(group?.03:-.827);
    const nav=new Navigator({
      obstacles:space.obstacles.filter(o=>!(o.x2<b.west||o.x1>b.east||o.z2<b.north||o.z1>b.south||(f&&!o.absolute))),
      ground:(x,z)=>school.floor(x,z,hint)
    },.363,b,.145);
    for(let i=0;i<nav.cells.length;i++){
      if(nav.cells[i])continue;
      const x=i%nav.w*nav.step+b.west,z=(i/nav.w|0)*nav.step+b.north;
      const a=school.locate(x,z,hint);
      if((f>0&&(!a||a.f!==f))||a?.stairs)nav.cells[i]=1;
    }
    cache.set(key,nav);
    if(cache.size>3)cache.delete(cache.keys().next().value);
    return nav;
  };
  function walk(p,to,area){
    const there=school.locate(to.x,to.z,to.y),toFloor=there?.f||0;
    const group=area?(area.idx>>1):there?(there.idx>>1):-1;
    const both=group>=0&&contains(bounds[group],p)&&contains(bounds[group],to);
    const endFloor=there&&(there.idx>>1)===group?toFloor:0;
    const f=area?.f||0;
    if(area?.stairs){
      const s=area.stair,down=endFloor<=area.from;
      const nodes=stepPath(s,down?area.from+1:area.from,down);
      const split=area.landing?Math.abs(p.x-nodes[2].x)<.51?3:2:area.up===down?3:1;
      return {path:[{x:p.x,z:p.z},...nodes.slice(split)],hint:(down?'下楼至 ':'沿楼梯上至 ')+(endFloor+1)+'F'};
    }
    // The ground beneath an upstairs room may be a sealed wall. Route to
    // the foot of a reachable flight until the local floor grid takes over.
    if(!f&&toFloor&&!both){
      const targetGroup=there.idx>>1;
      const cost=q=>dist(p,q)+.48*dist(q,to);
      const entries=school.stairs.filter(s=>(s.idx>>1)===targetGroup)
        .map(s=>stepPath(s,0)[0]).sort((a,b)=>cost(a)-cost(b));
      for(const at of entries){
        const path=city.path(p,at);
        if(!path.length)continue;
        path[path.length-1]=at;
        return {path,hint:'前往楼梯  ·  '+(toFloor+1)+'F'};
      }
    }
    if(f!==endFloor&&(area||both)){
      const down=f>endFloor;
      let best=null,cost=Infinity;
      const nav=byFloor(group,f);
      const choices=school.stairs.filter(s=>(s.idx>>1)===group).sort((a,b)=>dist(p,a)-dist(p,b));
      for(const s of choices){
        if(dist(p,s)>cost+6)continue;
        const steps=stepPath(s,f,down),walk=nav.path(p,steps[0]);
        if(!walk.length)continue;
        let d=dist(steps[3],to)*.475;
        for(let i=1;i<walk.length;i++)d+=dist(walk[i-1],walk[i]);
        if(d<cost){cost=d;best=walk.slice(0,-1).concat(steps)}
      }
      if(best)return {path:best,hint:'走楼梯'+(down?'下至 ':'上至 ')+(endFloor+1)+'F'};
    }
    if(both){
      const path=byFloor(group,f).path(p,to);
      if(path.length)return {path};
    }
    return {path:city.path(p,to)};
  }
  return walk;
}
