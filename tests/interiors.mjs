// Browser integration check, independent of the menu and the release build.
// Run "node tests/interiors.mjs", or add IDs e.g. "science office shared".
// Teaching blocks are walk-in areas. Test only the shared corridors here.
// Use --no-render to skip GPU draws while iterating on floor plans.
// --batch=N restarts Chromium after N distinct floor builds to bound GPU memory.
// The generated harness, screenshots and report stay in .work/interiortests.
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {pack} from '../tools/build.mjs';
import {launch} from '../tools/browser.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const scratch='.work/interiortests';
const args=process.argv.slice(2);
const ids=args.filter(a=>!a.startsWith('--'));
const render=!args.includes('--no-render');
const batch=Number(args.find(a=>a.startsWith('--batch='))?.slice(8)??(render?22:36));
if(!Number.isInteger(batch)||batch<1)throw Error('Expected a positive integer after --batch=');
const verbose=args.includes('--verbose');
const saveFrames=args.includes('--shots') && render;
const reportName=ids.length?'subset':'report';
const output=async (file,data)=>writeFile(new URL('../'+scratch+'/'+file,import.meta.url),data);
await mkdir(new URL('../'+scratch+'/',import.meta.url),{recursive:true});
await output('harness.html','<!doctype html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden}</style><canvas></canvas><!-- engine -->');
await output('harness.js',[
  "import {Game} from '../../src/game.js';",
  "import {filmRenderer} from '../../src/film.js';",
  "import {freshPlayer,move} from '../../src/physics.js';",
  '('+runChecks.toString()+')(Game,filmRenderer,freshPlayer,move);'
].join('\n'));
const file=await pack({dev:true,entry:scratch+'/harness.js',shell:scratch+'/harness.html',filename:scratch+'/harness-built.html'});

function runChecks(Game,filmRenderer,freshPlayer,move){
  const R=.34;
  const film=filmRenderer(document.querySelector('canvas'));
  const g=new Game(film);
  const invalidate=(why)=>{window.failed=String(why.stack||why)};
  const gl=film.renderer.getContext();
  const origin=freshPlayer();
  try{
    g.build();
    g.view.aspect(innerWidth/innerHeight); film.resize(innerWidth,innerHeight,1);
    // Keep the test profile ephemeral even when launched with a persistent browser.
    g.save=()=>{};
    g.cache.max=2;
    g.start(true);
    window.list=g.doors.map(({id,name,x,z,floors,school,secondary,variant,build,tag,label,arrival},index)=>({
      index,id,name,x,z,floors,tag,label,arrival,school:!!school,secondary:!!secondary,variant,
      // A second entrance may have its own door ID while leading to the
      // same floor plan. The garage and science wing both use this pattern.
      plan:g.doors.findIndex(d=>d.variant===variant&&d.build===build)
    }));
    window.shared=g.k.school.links.map(({idx,f},index)=>({idx,f,index}));
    window.ready=true;
  }catch(e){invalidate(e);return}

  // Rasterise the actual on-foot colliders, using the vertical overlap in
  // Space.resolve. The normal route has a few mm of margin for rounding.
  // A finer lattice is retried only if the first search misses a narrow aisle.
  function flood(space,data,spawn,step=.12){
    const w=Math.ceil((data.w+2)/step),d=Math.ceil((data.d+2)/step);
    const from=new Int32Array(w*d),queue=new Int32Array(w*d);
    const r=R+step*step/(8*R)+.002;
    const x0=spawn.x-Math.round((spawn.x+w*step*.5)/step)*step;
    const z0=spawn.z-Math.round((spawn.z+d*step*.5)/step)*step;
    const ix=x=>Math.round((x-x0)/step),iz=z=>Math.round((z-z0)/step);
    const xAt=i=>x0+(i%w)*step,zAt=i=>z0+Math.floor(i/w)*step;
    for(const o of space.obstacles){
      if(o.cameraOnly||o.bottom>1.81||(!o.water&&o.top<.105))continue;
      const a=Math.max(0,ix(o.x1-r)),b=Math.min(w-1,ix(o.x2+r));
      const c=Math.max(0,iz(o.z1-r)),e=Math.min(d-1,iz(o.z2+r));
      const rad=(r+(o.r||0))**2;
      for(let j=c;j<=e;j++){
        const z=z0+j*step;
        const dz=o.r?z-o.z:Math.max(0,o.z1-z,z-o.z2);
        for(let i=a;i<=b;i++){
          const x=x0+i*step,dx=o.r?x-o.x:Math.max(0,o.x1-x,x-o.x2);
          if(dx*dx+dz*dz<rad)from[j*w+i]=-1;
        }
      }
    }
    const start=iz(spawn.z)*w+ix(spawn.x);
    let head=0,end=0,boundary=false;
    if(start<0||start>=w*d)throw Error('Spawn outside declared room area');
    queue[end++]=start;from[start]=start+1;
    const dirs=[1,-1,w,-w];
    while(head<end){
      const cur=queue[head++];
      if(!((cur+1)%w)||!(cur%w)||cur<w||cur>=(d-1)*w){boundary=true;continue}
      for(let q=0;q<4;q++){
        const next=cur+dirs[q];
        if(from[next]===0){from[next]=cur+1;queue[end++]=next}
      }
    }
    function path(t){
      let nearest=-1,cost=step*step*2.25;
      const x=ix(t.x),z=iz(t.z);
      for(let j=z-1;j<=z+1;j++)for(let i=x-1;i<=x+1;i++){
        if(i<0||j<0||i>=w||j>=d)continue;
        const k=j*w+i;if(from[k]<=0)continue;
        const d2=(xAt(k)-t.x)**2+(zAt(k)-t.z)**2;
        if(d2<cost){cost=d2;nearest=k}
      }
      if(nearest<0)return null;
      let cur=nearest,last=0;
      const route=[{x:t.x,z:t.z}];
      while(cur!==start){
        const prev=from[cur]-1,dir=cur-prev;
        if(last!==dir)route.push({x:xAt(cur),z:zAt(cur)});
        last=dir;cur=prev;
      }
      return route.reverse();
    }
    return {path,boundary};
  }

  // Replay each path through the production movement controller. Slow down
  // near a turn, preserving velocity through bends. The route is accepted
  // only if the player actually reaches the point without teleporting.
  function walk(space,spawn,route,live=false){
    const p=live?g.p:Object.assign(freshPlayer(),{x:spawn.x,z:spawn.z});
    let ticks=0;
    for(let i=0;i<route.length;i++){
      const q=route[i],eps=i===route.length-1?.055:.066;
      let last=Math.hypot(q.x-p.x,q.z-p.z),stalled=0;
      while(last>eps){
        const yaw=Math.atan2(q.x-p.x,p.z-q.z);
        const input={forward:Math.min(1,last*4.4),right:0,walk:last<1||live};
        if(live){g.view.yaw=yaw;g.step(1/60,input)}
        else{
          if(space===g.outside)p.feet=space.ground(p.x,p.z,p.feet);
          move(p,space,input,1/60,yaw);
          if(space===g.outside)p.feet=g.k.school.locate(p.x,p.z,p.feet)?.y;
        }
        const distance=Math.hypot(q.x-p.x,q.z-p.z);
        stalled=distance>=last-.0001?stalled+1:0;
        if(stalled>52||++ticks>22000||!Number.isFinite(distance))return {stuck:{at:[p.x,p.z],towards:[q.x,q.z]}};
        last=distance;
      }
    }
    return {ticks,x:p.x,z:p.z};
  }

  function inspectScene(scene,errors){
    const seen=new Set();
    let vertices=0;
    const finite=(values,what)=>{
      if(!values||seen.has(values))return;
      seen.add(values);
      for(let i=0;i<values.length;i++)if(!Number.isFinite(values[i])){
        errors.push(what+'['+i+'] = '+values[i]);break;
      }
    };
    scene.updateMatrixWorld(true);
    scene.traverse(o=>{
      const name=(o.name||o.type)+' #'+o.id;
      finite(o.matrixWorld.elements,name+' transform');
      if(!o.geometry)return;
      const m=o.geometry;
      if(!seen.has(m)){
        seen.add(m);
        for(const [key,a] of Object.entries(m.attributes))finite(a.array||a.data?.array,name+' '+key);
        vertices+=m.attributes.position?.count||0;
      }
      if(o.isInstancedMesh)finite(o.instanceMatrix?.array,name+' instances');
      if(o.skeleton)finite(o.skeleton.boneMatrices,name+' skeleton');
    });
    return vertices;
  }

  const point=([x,z])=>({x,z});
  const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function entryFor(door,data){
    if(door.id==='garage2')return data.spawn2;
    if(door.id==='scienceArch')return data.arrivalArch;
    if(door.arrival)return door.arrival;
    if(door.id==='scienceGarden')return data.arrivalGarden;
    if(door.secondary)return data.arrival2;
    return data.spawn;
  }
  function destination(door,o,r){
    if(r.garage)return g.doors.find(d=>d.id===(o.via===1?'garage2':'garage'));
    if(o.via?.tag)return o.via;
    return door;
  }
  function threshold(lift){
    const inside=point(lift.inside),edge=point(lift.threshold);
    const d=delta(inside,edge);
    const hall={x:edge.x+(edge.x-inside.x)/d*1.08,z:edge.z+(edge.z-inside.z)/d*1.08};
    return {inside,edge,hall};
  }


  // Unlike room doors, the west galleries and sinks belong to the open
  // campus. Start at the south landing of each storey, walk to both basins,
  // turn on each tap, then continue north and cross back without changing scenes.
  window.checkShared=({index,render})=>{
    const link=g.k.school.links[index],{idx,f,path,taps}=link;
    const row={index,idx,floor:f+1,ticks:0,sinks:0,errors:[]};
    const ok=(condition,text)=>{if(!condition)throw Error(text)};
    function follow(points){
      const end=walk(g.outside,g.p,points,true);
      ok(!end.stuck,'Obstructed walkway '+JSON.stringify(end.stuck));
      row.ticks+=end.ticks;
      ok(!g.room&&g.schoolArea?.f===f,'Wrong floor after walking to '+JSON.stringify(points.at(-1)));
    }
    try{
      ok(path.length>=2&&taps.length===2,'Missing shared facilities');
      ok(g.places.doorSpots.some(o=>o.door.id==='wash'+idx&&o.action==='walk'),'Map lacks walk-in washroom');
      ok(!g.doors.some(d=>d.id==='wash'+idx||/^school\d/.test(d.id)),'Old teaching interiors still registered');
      const start=path[0];
      Object.assign(g.p,freshPlayer(),{x:start.x,z:start.z,feet:start.y});
      g.free=true;g.view.reset(0);
      const visited=new Set();
      for(const pt of path){
        follow([pt]);
        for(const t of taps){
          if(visited.has(t)||Math.abs(t.door.z-pt.z)>.01)continue;
          const face={x:t.x,z:t.door.z};
          follow([t.door,face,t]);
          ok(g.focus?.action==='wash'&&g.focus.tap===t.tap,'Cannot activate '+t.name);
          ok(Math.abs(g.p.feet-t.y)<.14,'At wrong height for '+t.name);
          g.p.energy=.3;g.action();
          ok(g.p.energy===1&&t.tap.left>0,'Inactive tap '+t.name);
          ok(taps.every(other=>other===t||other.tap.left===0),'Both taps activated');
          if(render){
            g.draw(1/60);
            ok(!gl.isContextLost()&&!gl.getError(),'WebGL error in shared wing');
          }
          for(let frame=0;frame<35;frame++){
            g.step(.05);
            for(const animate of g.k.animations)animate(g.t,.05);
          }
          ok(t.tap.left===0,'Water did not stop '+t.name);
          follow([face,t.door,pt]);
          visited.add(t);
          row.sinks++;
        }
      }
      ok(row.sinks===2,'Missing sink approach on shared corridor');
      follow([...path].reverse());
    }catch(e){row.errors.push(String(e.stack||e))}
    g.toOutside();Object.assign(g.p,freshPlayer());
    return row;
  };

  window.check=({index,floor,render,first})=>{
    const start=performance.now(),door=g.doors[index],errors=[],warnings=[],paths=[],trips=[],returns=[];
    const page={index,id:door.id,name:door.label||door.name,floor,errors,warnings,paths,trips,returns};
    const check=(ok,text)=>{if(!ok)errors.push(text);return ok};
    const clear=(space,p,name)=>{
      const t={x:p.x,z:p.z,yaw:0};
      space.resolve(t,R);
      const free=Number.isFinite(t.x)&&Number.isFinite(t.z)&&delta(t,p)<1e-6;
      return check(free,name+' is blocked at '+[p.x,p.z]);
    };
    const frame=()=>{
      if(!render){g.actors(1/60);return}
      g.draw(1/60);
      check(!gl.isContextLost(),'Lost WebGL context');
      const err=gl.getError();
      check(!err,'WebGL error 0x'+err.toString(16));
    };
    const advance=n=>{for(let i=0;i<n;i++)g.step(1/60)};
    function switchFloor(goal,car){
      const before=g.room,from=before.floor,lift=before.lifts[car];
      const trip={from,to:goal,car};trips.push(trip);
      const label=from+' to '+goal+(lift?' lift '+(car+1):' stairs');
      check(g.screen==='floors'&&g.selection===from-1,'Wrong selector '+label);
      g.selection=goal-1;g.screen='play';
      g.enter(g.outdoorDoor,goal,true);
      check(!!g.transition?.ride===!!lift,'Wrong transport '+label);
      let ticks=0,closed=false;
      while(g.transition&&ticks++<900){
        g.step(1/60);
        if(lift&&g.transition&&ticks>=36){
          if(!closed&&render&&first)frame();
          closed=true;
          if(lift.opening>.01&&!trip.closingError){
            trip.closingError=true;errors.push('Lift stayed open in transit '+label);
          }
        }
      }
      check(!g.transition&&g.room?.floor===goal,'Transfer failed '+label);
      check(g.outdoorDoor===door,'Forgot entrance '+label);
      const after=g.room;
      if(lift){
        const next=after.lifts[car];
        if(!next)throw Error('Lost lift on arrival '+label);
        check(closed&&next.opening<.05,'Did not arrive behind closed doors '+label);
        check(next.isInside(g.p)&&g.liftIndex===car,'Wrong car on arrival '+label);
        check(delta(g.p,point(next.inside))<.05,'Spawn error in car '+label);
        advance(39);
        trip.opened=next.opening;
        check(next.opening>.98,'Doors did not reopen '+label);
        if(render&&first)frame();
        const {hall,inside}=threshold(next);
        const out=walk(after.space,g.p,[hall],true);
        check(!out.stuck&&!next.isInside(g.p)&&next.opening>.85,'Unable to leave car '+label);
        trip.outTicks=out.ticks;
        check(g.focus?.car!==car,'Selector visible outside cabin '+label);
        const back=walk(after.space,g.p,[inside],true);
        check(!back.stuck&&next.isInside(g.p),'Unable to re-enter car '+label);
        trip.inTicks=back.ticks;
      }else advance(2);
      check(g.focus?.action==='stairs'&&g.focus?.car===car,'Missing selector on arrival '+label);
      clear(after.space,g.p,'Arrival '+label);
    }

    try{
      check(g.screen==='play'&&!g.room&&!g.transition,'Unexpected state at start');
      g.free=true;g.status.chapter=0;
      const before={visits:g.status.visits.length,cash:g.status.cash,items:g.status.items.length};
      if(floor===1){
        clear(g.outside,door,'Street entrance');
        const {path}=g.walkRoute(origin,door,null);
        check(path.length>=2,'No outdoor navigation path from the alley');
        page.outdoorWaypoints=path.length;
        if(path.length){
          const end=walk(g.outside,origin,path);
          if(end.stuck)errors.push('Stuck approaching door '+JSON.stringify(end.stuck));
          else{
            page.approachTicks=end.ticks;
            Object.assign(g.p,freshPlayer(),{x:end.x,z:end.z});
            g.updateFocus();
            check(g.focus?.door===door,'Door interaction is overshadowed by '+g.focus?.label);
            if(g.focus?.door===door)g.action();
          }
        }
      }
      if(!g.transition)g.enter(door,floor);
      advance(14);
      const r=g.room;
      check(!!r&&r.floor===floor,'Room did not open on requested floor');
      check(g.outdoorDoor===door,'Entry point changed on load');
      const {space,data,places,lifts}=r;
      const building=door.id.startsWith('science')?'science':r.garage?'garage':door.id;
      const key=building+'/'+floor;
      check(g.status.visits.includes(key),'Missing canonical check-in '+key);
      for(const item of places.filter(o=>o.action==='read')){
        check(item.uid?.startsWith(key+'/'),'Read item is linked to an entrance '+item.uid);
      }
      if(!first){
        check(g.status.visits.length===before.visits&&g.status.cash===before.cash,
          'Entering via a second door duplicated the floor reward '+key);
      }
      const spawn={x:g.p.x,z:g.p.z};
      page.spawn=[spawn.x,spawn.z];
      if(floor===1){
        const expected=entryFor(door,data);
        check(!!expected&&delta(spawn,point(expected))<.012,'Expected arrival '+expected+' but got '+page.spawn);
      }
      clear(space,spawn,'Spawn');
      check(data.w>0&&data.d>0&&Number.isFinite(data.w+data.d),'Invalid dimensions');
      check(places.some(o=>o.action==='exit'),'Missing exit');
      if(door.floors.length>1)check(places.some(o=>o.action==='stairs'),'Missing floor selector');
      const science=door.id.startsWith('science');
      if(science&&floor===1){
        const floorDoors=g.doors.filter(d=>d.id.startsWith('science'));
        check(floorDoors.length===3,'Expected three science wing entrances');
        for(const d of floorDoors){
          check(places.some(o=>o.action==='exit'&&delta(destination(door,o,r),d)<.1),'Missing paired exit '+d.name);
          const spawn=entryFor(d,data);
          check(spawn&&space.clear(spawn[0],spawn[1],R),'Invalid arrival '+d.name);
        }
      }
      frame();
      if(first){
        page.vertices=inspectScene(r.scene,errors);
        check(page.vertices>0,'Empty scene');
      }
      const targets=places.map(o=>({x:o.x,z:o.z,action:o.action,label:o.label,obj:o}));
      for(const [i,s] of (data.npcs||[]).entries())targets.push({...point(s),action:'npc',label:'NPC '+(i+1)});
      if(r.garage)targets.push({...point(door.id==='garage2'?data.spawn:data.spawn2),action:'entry',label:'Opposite ramp'});

      const grid=flood(space,data,spawn);
      if(grid.boundary)warnings.push('Walking area extends beyond declared room dimensions');
      let fine;
      function findRoute(t,refined=false){
        if(!refined){
          const route=grid.path(t);
          if(route)return route;
        }
        return (fine??=flood(space,data,spawn,.055)).path(t);
      }
      for(const {x,z,action,label,obj} of targets){
        const key=label+' @ '+[x,z].join(', ');
        const log={label,action,x,z};paths.push(log);
        if(!clear(space,{x,z},label))continue;
        const lift=r.lifts[obj?.car];
        let route=findRoute({x,z});
        if(lift){
          // Initialise an independent approach. Opening must be triggered by
          // walking towards the doors. Never remove or disable colliders.
          g.enter(door,floor);advance(13);
          const {inside,hall}=threshold(lift);
          route=findRoute(hall);
          if(route)route.push(inside);
          log.initialOpening=lift.opening;
        }
        if(!route){errors.push('No walking route to '+key);continue}
        let end=walk(space,spawn,route,!!lift);
        if(end.stuck&&!lift){
          route=findRoute({x,z},true);
          if(route)end=walk(space,spawn,route);
        }
        if(end.stuck){errors.push('Stuck walking to '+key+' '+JSON.stringify(end.stuck));continue}
        log.ticks=end.ticks;
        if(!obj)continue;
        if(lift){
          check(lift.opening>.9&&lift.isInside(g.p),'Automatic door did not admit player '+key);
          log.finalOpening=lift.opening;
        }
        Object.assign(g.p,{x:end.x,z:end.z,vx:0,vz:0,speed:0});
        g.updateFocus();
        if(g.focus!==obj){
          errors.push('Expected focus '+key+' but got '+(g.focus?.label||'none'));continue;
        }
        if(action==='read'){
          g.action();
          check(!!g.dialog?.text&&g.status.items.includes(obj.uid),'Unreadable item '+key);
        }else if(action==='stairs'){
          g.action();check(g.screen==='floors','Cannot open floor selector');
          if(first){
            const next=floor===door.floors.length?1:floor+1;
            switchFloor(next,obj.car);
            if(g.focus?.action==='stairs'){
              g.action();switchFloor(floor,obj.car);
              check(g.room===r,'Current room was evicted during adjacent floor trip');
              if(lift){
                const {hall}=threshold(lift);
                const back=walk(space,g.p,[hall],true);
                check(!back.stuck&&!lift.isInside(g.p),'Cannot leave returning lift '+key);
              }
            }else throw Error('Cannot return from floor '+next);
          }else g.screen='play';
        }
      }

      // Via is either a tagged outdoor portal, a garage ramp index, or
      // absent. Every floor-one entrance must have its own path back.
      const exits=places.filter(o=>o.action==='exit');
      if(!first){
        check(g.status.items.length===before.items&&g.status.cash===before.cash,
          'Repeated item reward from a different entrance '+key);
      }
      const reverse=exits.find(o=>delta(destination(door,o,r),door)<.1);
      if(floor===1)check(!!reverse,'Missing path back to this entrance');
      const allExits=first||floor===1;
      for(const leave of allExits?exits:[reverse||exits[0]]){
        if(!leave)continue;
        const expected=destination(door,leave,r);
        Object.assign(g.p,{x:leave.x,z:leave.z,vx:0,vz:0,speed:0});
        g.updateFocus();
        if(g.focus===leave)g.action();
        if(!g.transition){errors.push('Exit did not trigger '+leave.label);g.exit(leave.via)}
        advance(14);
        check(!g.room&&g.scene===g.world,'Exit failed '+leave.label);
        check(delta(g.p,expected)<3.9,'Unexpected destination for '+leave.label+' @ '+[g.p.x,g.p.z]);
        clear(g.outside,g.p,'Street return');
        returns.push({label:leave.label,x:g.p.x,z:g.p.z,tag:leave.via?.tag,via:[expected.x,expected.z]});
        if(allExits&&leave!==exits.at(-1)){g.enter(door,floor);advance(14)}
      }
      if(g.room)g.toOutside();
    }catch(e){
      errors.push(String(e.stack||e));
      g.transition=null;g.screen='play';g.toOutside();
    }
    page.ms=Math.round(performance.now()-start);
    return page;
  };
}

const results=[],consoleErrors=[],shared=[];
const checkShared=!ids.length||ids.includes('shared');
const requested=ids.filter(id=>id!=='shared');
let doors=[],counts={},session,cursor=0,catalog=[],batches=0;
async function closeSession(){
  if(!session)return;
  consoleErrors.push(...session.errors);
  await session.browser.close();
  session=null;
}
async function freshSession(){
  await closeSession();
  session=await launch({width:768,height:432,quiet:true});
  await session.open(file);
  batches++;cursor=0;
}
async function report(done=false){
  const paths=results.flatMap(r=>r.paths),trips=results.flatMap(r=>r.trips);
  const school=doors.filter(d=>d.school);
  const schoolPlans=new Map(school.map(d=>[d.plan,d.floors.length]));
  const distinctPlans=new Map(doors.map(d=>[d.plan,d.floors.length]));
  const allErrors=[...consoleErrors,...(session?.errors||[])];
  counts={
    sharedGalleries:shared.length,sharedSinks:shared.reduce((s,r)=>s+r.sinks,0),
    sharedTicks:shared.reduce((s,r)=>s+r.ticks,0),
    doors:doors.length,schoolDoors:school.length,schoolCombinations:school.reduce((sum,d)=>sum+d.floors.length,0),
    combinations:results.length,expected:catalog.length,schoolInteriors:schoolPlans.size,
    schoolFloorPlans:[...schoolPlans.values()].reduce((a,n)=>a+n,0),
    allFloorPlans:[...distinctPlans.values()].reduce((a,n)=>a+n,0),
    approaches:results.filter(row=>row.approachTicks>0).length,
    approachTicks:results.reduce((s,r)=>s+(r.approachTicks||0),0),
    checks:paths.length,walkingTicks:paths.reduce((s,r)=>s+(r.ticks||0),0),
    actions:Object.fromEntries([...new Set(paths.map(r=>r.action))].map(a=>[a,paths.filter(v=>v.action===a).length])),
    departures:results.reduce((s,r)=>s+r.returns.length,0),
    liftTrips:trips.filter(t=>t.car!=null).length,stairTrips:trips.filter(t=>t.car==null).length,
    failures:[...results,...shared].filter(r=>r.errors.length).length,warnings:results.filter(r=>r.warnings.length).length,consoleErrors:allErrors.length
  };
  await output(reportName+'.json',JSON.stringify({render,batch,batches,done,counts,doors,shared,results,consoleErrors:allErrors},null,2)+'\n');
}
try{
  await freshSession();
  const list=await session.page.evaluate(()=>window.list);
  const unknown=requested.filter(id=>!list.some(d=>d.id===id||d.tag===id));
  if(unknown.length)throw Error('Unknown room IDs: '+unknown.join(', '));
  doors=list.filter(d=>!ids.length||requested.includes(d.id)||requested.includes(d.tag)||
    (requested.includes('science')&&d.id.startsWith('science')));
  if(!doors.length&&!checkShared)throw Error('No matching rooms');
  if(checkShared){
    const links=await session.page.evaluate(()=>window.shared);
    for(const idx of [1,3])for(let f=0;f<6;f++){
      const link=links.find(l=>l.idx===idx&&l.f===f);
      if(!link)throw Error('Shared gallery missing '+idx+' / '+(f+1)+'F');
      const row=await session.page.evaluate(task=>window.checkShared(task),{...link,render});
      shared.push(row);
      if(verbose||row.errors.length)console.log('Shared '+idx+' / '+row.floor+'F: '+row.sinks+' taps');
      for(const e of row.errors)console.error('  FAIL',e);
    }
  }
  // Multiple entrances serve the same cached room. Test all their approaches
  // in one pass before moving to the next floor to bound scene allocations.
  const groups=new Map();
  for(const d of doors){
    const key=d.id.startsWith('science')?'science':d.id.startsWith('garage')?'garage':d.id;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(d);
  }
  for(const group of groups.values()){
    for(let floor=1;floor<=Math.max(...group.map(d=>d.floors.length));floor++){
      for(const [i,door] of group.filter(d=>floor<=d.floors.length).entries()){
        catalog.push({index:door.index,floor,render,first:i===0});
      }
    }
  }
  await report();
  let n=0;
  for(const task of catalog){
    if(task.first&&n>=batch){
      await report();
      await freshSession();
      n=0;
    }
    if(task.first)n++;
    let row;
    try{
      row=await session.page.evaluate(task=>window.check(task),task);
    }catch(e){
      // Preserve diagnostics and continue independent rows in a new browser.
      const door=doors.find(d=>d.index===task.index);
      row={...task,id:door.id,name:door.name,errors:[String(e.stack||e)],warnings:[],paths:[],returns:[],trips:[],ms:0};
      n=batch;
    }
    if(session.errors.length>cursor){
      row.errors.push(...session.errors.slice(cursor));cursor=session.errors.length;
    }
    const id=row.index+'-'+row.id+'-'+row.floor;
    results.push(row);
    if(row.errors.length||row.warnings.length||verbose||results.length%25===0){
      console.log('['+results.length+'/'+catalog.length+'] '+id+' '+row.name+' '+row.ms+'ms');
      for(const error of row.errors)console.error('  FAIL',error);
      for(const warning of row.warnings)console.warn('  WARN',warning);
    }
    if(saveFrames&&!row.errors.length)await session.page.screenshot({path:root+'/'+scratch+'/'+id+'.jpg',quality:80,type:'jpeg'});
  }
}finally{
  await closeSession();
  await report((catalog.length>0||shared.length===12)&&results.length===catalog.length);
  console.log(JSON.stringify(counts,null,2));
}
if(counts.failures||counts.consoleErrors||counts.combinations!==counts.expected)process.exitCode=1;
