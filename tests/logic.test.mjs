import test from 'node:test';
import assert from 'node:assert/strict';
import {Space,Navigator,freshPlayer,move} from '../src/physics.js';
import {staircase,stepPoint,stepHeight,stepPath,stairPose,storyHeight,schoolPlan} from '../src/schoolSteps.js';
import {floorAt,heightAt,landingAt} from '../src/terrain.js';
import {raceAt,venue,fmtTime} from '../src/routes.js';

import {arrivalPoint} from '../src/schoolNavigation.js';

const epsilon=(a,b)=>assert.ok(Math.abs(a-b)<1e-6, a+' vs '+b);
const slab={x:0,z:0,x1:-1,x2:1,z1:-.2,z2:.2,top:3,bottom:0,absolute:true};

test('Lead foot prepares for the first tread only when facing a real flight',()=>{
  for(let i=0;i<4;i++){
    const s=staircase(i,-39,-37);
    for(let f=0;f<6;f++)for(const down of [false,true]){
      const p={...stepPoint(s,f,down),ground:true,vx:0,vz:-1.25*s.dir};
      const pose=()=>stairPose([s],{idx:i,f},p,p.y);
      const a=pose();
      if(down?f===0:f===5)assert.equal(a,null);
      else{
        assert.equal(a.up,!down);assert.equal(a.from,down?f-1:f);epsilon(a.along,-.83);
      }
      p.vz*=-1;assert.equal(pose(),null);
      p.vz*=-1;p.ground=false;assert.equal(pose(),null);
    }
  }
});

test('A blocked upper landing never falls back to the ground floor',()=>{
  const school={locate:(x,z,y)=>x>0?{y,f:4,idx:3}:null};
  const space={clear:(x,z,r,h,y)=>y===15.23&&x>.25};
  const p=arrivalPoint(school,space,{x:.03,z:0,y:15.23,f:4,idx:3});
  assert.equal(p.y,15.23);
  assert.ok(p.x>.25);
  assert.equal(arrivalPoint(school,space,{x:0,z:0,y:15.23,f:4,idx:1}),null);
});

test('An obstacle shared between two scenes remains solid in both',()=>{
  const a=new Space([slab]), b=new Space([slab]);
  for(let n=0;n<4;n++){
    assert.equal(a.clear(0,0),false);assert.equal(b.clear(0,0),false);
    assert.equal(a.around(0,0,12).length,1);
    assert.equal(b.clear(0,0,.34,1.8,3.8),true);
  }
});

test('A floor slab can stop the camera without blocking a walker',()=>{
  const space=new Space([{...slab,cameraOnly:true}]);
  assert.equal(space.clear(.1,0),true);
  const eye=(z,h)=>({x:.1,z,y:1.3,worldY:h});
  assert.ok(space.camera(eye(2,1.3),eye(-2,1.3))<.48);
  epsilon(space.camera(eye(2,5.1),eye(-2,5.1)),1);
});

test('An upper level follows its own obstacles, including when walking down the same axis',()=>{
  const base=new Space([slab],(x,z,y)=>y??0);
  for(const f of [0,1]){
    const p=Object.assign(freshPlayer(),{x:0,z:1.4,feet:f*storyHeight});
    for(let k=0;k<40;k++)move(p,base,{forward:1,right:0},1/60,0);
    if(f)assert.ok(p.z<-.4);else epsilon(p.z,.54);
  }
});

test('Stairs support every turn and are reversible, in both gallery orientations',()=>{
  for(const i of [0,1,2,3]){
    const z=i<2?-37:-113;
    const stair=staircase(i,-41,z);
    const rooms={rooms:[],spots:[]};
    const floors=Array.from({length:6},(_,f)=>({
      idx:i,f,y:stair.base+storyHeight*f,x1:-45,x2:-37,z1:z-9,z2:z+10
    }));
    const school=schoolPlan(rooms,rooms,{links:[],spots:[],surfaces:[]},[stair],floors);
    for(let j=0;j<5;j++){
      const up=stepPath(stair,j),down=stepPath(stair,j+1,true);
      assert.deepEqual(up,[...down].reverse());
      for(const direction of [1,-1]){
        const descending=direction<0;
        let y=stair.base+storyHeight*(descending?j+1:j),changed=0;
        for(const side of [0,1])for(let k=0;k<=440;k++){
          const t=stair.run*(side?1-k/440:k/440);
          const q=stepPoint(stair,j,!!side!==descending,t);
          const pos=stepHeight(stair,q.x,q.z,y);
          assert.equal(pos.from,j);
          const rise=(pos.y-y)*direction;
          assert.ok(rise>-.00001&&rise<.18);
          if(rise>.01)changed++;
          y=pos.y;
        }
        // Leaving the last tread puts the foot on the upper/lower slab.
        const at=(descending?down[3]:up[3]);
        const landing=school.locate(at.x,at.z,y);
        epsilon(direction*(landing.y-y),storyHeight/22);
        changed++;
        epsilon(landing.y,stair.base+storyHeight*(descending?j:j+1));
        assert.equal(changed,22);
      }
    }
  }
});

test('Navigation avoids corners on the current floor',()=>{
  const bounds={west:-4,east:4,north:-4,south:4};
  const a={x:0,z:-2},b={x:0,z:2};
  for(const h of [0,3.8]){
    const path=new Navigator(new Space([slab],()=>h),.34,bounds,.125).path(a,b);
    assert.deepEqual(path[0],a);assert.deepEqual(path.at(-1),b);
    const max=Math.max(...path.map(p=>Math.abs(p.x)));
    if(!h)assert.ok(max>=1.34);else assert.equal(max,0);
  }
});

test('Climb to the school gate, then reach four steps beyond Dushi',()=>{
  assert.ok(floorAt(0,65)<floorAt(0,41)&&floorAt(0,41)<floorAt(0,3));
  assert.ok(floorAt(0,3)<floorAt(0,-52));
  const y=[-59,-59.7,-60.1,-60.5,-60.9].map(z=>floorAt(-17,z)-heightAt(-17,z));
  for(let i=1;i<y.length;i++)epsilon(y[i]-y[i-1],.117);
  epsilon(landingAt(-74.7),.027);
  assert.equal(venue({x:-12.61,z:-32}),'院士路 · 雨廊');
});

test('Race times have stable hundredths after thousands of simulation steps',()=>{
  assert.equal(fmtTime(54.769999999999),'00:54.77');
  assert.equal(fmtTime(54.769),'00:54.76');
  assert.equal(fmtTime(-2),'00:00.00');
});

test('The 300 m course counts each checkpoint exactly once and resets between races',()=>{
  for(const mode of ['foot','bike']){
    const r=raceAt({action:'track'},mode);
    assert.equal(r.time,-2.88);assert.equal(r.index,0);
    const sounds=[];
    const tick=p=>r.tick(p,.05,e=>sounds.push(e));
    for(let i=0;i<61;i++)tick({x:-29,z:-188});
    assert.equal(r.index,0);
    for(let i=0;i<r.points.length;i++){
      const done=tick(r.target);
      assert.equal(!!done,i===r.points.length-1);
      assert.equal(r.index,i+1);
    }
    assert.equal(sounds.filter(n=>n==='start').length,1);
    assert.equal(sounds.filter(n=>n==='mark').length,r.points.length-1);
  }
});
