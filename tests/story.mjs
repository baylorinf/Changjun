// node tests/story.mjs
// Run the real offline game in a fresh browser profile. Only travel between
// venues is shortened. The title, inputs, scores and saves use the game code.
import assert from 'node:assert/strict';
import {pack} from '../tools/build.mjs';
import {launch} from '../tools/browser.mjs';

const file=await pack({dev:true,filename:'.work/story/play.html'});
const {browser,page,open,errors}=await launch({width:640,height:360,quiet:true});
try {
  await open(file);
  const title=()=>page.evaluate(()=>({
    screen:g.screen,button:hud.titleOptions()[0][0],chapter:g.status.chapter,
    cash:g.status.cash,played:g.status.played,outfit:g.prefs.outfit,
    best:g.status.best.foot,successes:g.status.successes,misses:g.status.misses,
  }));
  const initial=await title();
  assert.equal(initial.screen,'title');
  assert.equal(initial.button,'开始故事');
  assert.equal(initial.chapter,0);
  await page.keyboard.press('Enter');
  const first=await page.evaluate(play,'before');
  console.log('01–04',first);

  // A new document must discover the save on disk, not reuse Game.status.
  await open(file,'?manual&resume');
  const resumed=await title();
  assert.deepEqual(resumed,{
    screen:'title',button:'继续故事',chapter:4,played:1,outfit:first.outfit,
    cash:first.cash,best:first.lap,successes:1,misses:1,
  });
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>!g.audio.ctx||g.audio.songError||g.audio.song?.buffer,
    undefined,{timeout:60000});
  const second=await page.evaluate(play,'after');
  console.log('05–07',second);
  const end=await title();
  assert.equal(end.screen,'title');
  assert.equal(end.button,'重播故事');
  assert.equal(end.chapter,7);
  assert.equal(end.played,2);
  assert.deepEqual(errors,[]);
  console.log('PASS · 郡园电台 7/7 · 继续存档 · 通关后自由探索');
} finally {
  await browser.close();
}

function play(part) {
  const {g,hud,activate,advance}=window;
  const dt=1/60;
  const state=()=>JSON.stringify({
    chapter:g.status.chapter,screen:g.screen,place:g.place,
    objective:g.objective?.action,focus:g.focus?.action,mode:g.p.mode,
    x:g.p.x,z:g.p.z,checkpoint:g.race?.index,score:g.ping?.hud(),toast:g.toast?.text,
  });
  function check(ok,message) {
    if(!ok)throw Error(message+' '+state());
  }
  function until(label,seconds,done,control=()=>({})) {
    for(let i=0;i<seconds*60&&!done();i++)g.step(dt,control());
    check(done(),label+' timed out');
  }
  function chapter(n) {
    const saved=JSON.parse(localStorage.getItem('cj.after.school.1'));
    check(g.status.chapter===n&&saved?.chapter===n,'Expected saved chapter '+n);
    check(!g.unstored&&saved.cash===g.status.cash,'Rewards were not saved');
  }
  function place(o) {
    check(o&&g.p.mode==='foot'&&!g.activity&&!g.transition&&!g.look,'Cannot place player here');
    const pos=g.space.clear(o.x,o.z,.34,1.77,o.y)?o:g.space.freeNear(o.x,o.z,.35,0,o.r-.05);
    check(pos,'No standing room at '+o.name);
    Object.assign(g.p,{x:pos.x,z:pos.z,feet:o.y,yaw:o.yaw||0,vx:0,vz:0,speed:0});
    g.view.reset(g.p.yaw,!!g.room);
    g.step(dt);
  }
  function interact(action) {
    check(g.focus?.action===action,'Expected E action '+action);
    activate('KeyE');
  }
  // Project the desired heading onto the same two axes used by the joystick.
  function steer(target) {
    const dx=target.x-g.p.x,dz=target.z-g.p.z,d=Math.max(.01,Math.hypot(dx,dz));
    const c=Math.cos(g.view.yaw),s=Math.sin(g.view.yaw);
    return {forward:(s*dx-c*dz)/d,right:(c*dx+s*dz)/d,sprint:true};
  }
  function drive(key,mode,spot) {
    place(spot);
    activate(key);activate('KeyF');
    check(g.p.mode===mode,'Could not board '+mode);
    const {x,z}=g.p;
    for(let i=0;i<50;i++)g.step(dt,{forward:1});
    check(Math.hypot(g.p.x-x,g.p.z-z)>1,'Vehicle stayed still');
    for(let i=0;i<60;i++)g.step(dt,{jumpHeld:true});
    check(g.p.brake&&Math.abs(g.p.speed)<.1,'Brake failed');
    activate('KeyF');
    check(g.p.mode==='foot','Could not dismount '+mode);
  }
  function shoot(aim,expected) {
    interact('hoops');
    until('Aim meter',2,()=>g.hoops.hud.aim>=aim);
    activate('Space');advance(dt);
    check(g.hoops.hud.fired&&g.hoops.hud.good===expected,'Unexpected throw');
    until('Basketball result',6,()=>!g.hoops);
  }
  check(g.screen==='play'&&g.story,'Title did not start story mode');
  if(part==='before'){
    chapter(0);
    activate('KeyC');
    const outfit=g.prefs.outfit;
    check(outfit!==0,'Outfit did not change');
    activate('KeyM');
    check(g.screen==='map'&&hud.selected()===g.objective,'Map did not select the current task');
    activate('Enter');
    check(g.screen==='play'&&g.pin===g.objective,'Map navigation was not enabled');
    const tape=g.objective;
    until('Walk to stall',4,()=>Math.hypot(tape.x-g.p.x,tape.z-g.p.z)<1.2,()=>steer(tape));
    interact('tape');chapter(1);
    check(g.objective?.action==='lesson'&&!g.pin,'Tape did not lead to the classroom');
    // The tape and the shop share one doorway. Once the quest item has been
    // taken, the same button must enter the shop rather than repeat the award.
    g.step(dt);
    check(g.focus?.door?.variant===0,'The sugar shop lost its entrance');
    interact('enter');
    until('Enter shop',2,()=>!g.transition);
    check(g.room?.door?.variant===0,'Entered the wrong shop');
    const item=g.room.places.find(o=>o.action==='read');
    place(item);
    const before=g.status.cash;
    interact('read');interact('read');
    check(g.status.items.includes(item.uid)&&g.status.cash===before+2,'Duplicate shop pickup');
    activate('KeyX');
    until('Leave shop',2,()=>!g.transition);
    chapter(1);
    check(!g.room&&g.objective?.action==='lesson','Leaving the shop changed the mission');
    drive('KeyR','bike',g.places.extras.find(o=>o.action==='city'));
    drive('KeyG','car',g.places.objectives[6]);
    place(g.objective);
    check(g.schoolArea?.idx===0&&g.schoolArea.f===0&&!g.room,'Cassette is not on the ground floor of 一教');
    interact('lesson');chapter(2);
    place(g.objective);
    const cash=g.status.cash;
    shoot(.15,false);chapter(2);
    check(g.status.misses===1&&g.status.cash===cash,'A miss gave a reward');
    shoot(.59,true);chapter(3);
    check(g.status.successes===1&&g.status.cash>cash,'A basket did not count');
    place(g.objective);interact('track');
    const lap=g.race;
    check(lap?.time<0&&lap.key==='foot','Missing race countdown');
    until('Run to checkpoint',90,()=>!g.race,()=>steer(lap.target));
    check(lap.index===lap.points.length&&lap.index>10,'Lap missed checkpoints');
    check(lap.time>0&&g.status.best.foot===lap.time,'Lap time not recorded');
    chapter(4);
    return {outfit,cash:g.status.cash,checkpoints:lap.index,lap:lap.time};
  }

  chapter(4);
  check(g.objective?.action==='pond','Continue resumed the wrong objective');
  place(g.objective);interact('pond');chapter(5);
  check(g.look,'Pond scene did not start');
  until('Pond scene',7,()=>!g.look);
  // A cancelled outdoor game should neither satisfy the B1 objective nor
  // leave the player's model attached to the temporary table-tennis scene.
  place(g.places.extras.find(o=>o.action==='pingpong'));
  interact('pingpong');
  check(g.ping,'Outdoor match did not start');
  activate('KeyX');
  chapter(5);
  check(!g.activity&&g.hero.root.parent===g.world,'Could not leave the outdoor match');
  place(g.objective);interact('enter');
  until('Enter garage',2,()=>!g.transition);
  check(g.room?.garage&&g.objective?.action==='pingpong','Missing underground table');
  place(g.objective);interact('pingpong');
  check(g.ping,'Table tennis did not start');
  let windup=0,returned=false,score;
  // Read the on-screen prompts. Move into range, serve and swing after the
  // cue. Play a real first-to-five match, including the result cooldown.
  until('Table tennis match',120,()=>!g.ping,()=>{
    score=g.ping.hud();
    const {tip}=score;
    windup=tip.startsWith('挥拍！')?windup+1:0;
    if(tip==='好球！'||tip==='已回球')returned=true;
    return {
      right:tip.includes('向左移')?-1:tip.includes('向右移')?1:0,
      jump:tip.endsWith('单击发球')||windup===10,
    };
  });
  check(score?.done&&Math.max(score.us,score.them)===5&&returned,'No completed rally or match');
  check(g.status.won===Number(score.won),'Match result not counted');
  chapter(6);
  place(g.objective);interact('exit');
  until('Leave garage',2,()=>!g.transition);
  check(!g.room&&g.objective?.action==='radio','Could not return to the school gate');
  place(g.objective);
  const old=g.audio.song,cash=g.status.cash;
  check(old?.loop&&old.buffer.duration>0&&!g.audio.songError,'Offline anthem did not decode');
  if(g.audio.music)activate('KeyB');
  check(!g.audio.music,'Music switch failed');
  interact('radio');chapter(7);
  check(g.status.cash===cash+104&&g.notice?.title==='节目已播出','Missing finale');
  check(g.look&&g.minute===19*60+4&&g.fixedTime&&g.weather===2,'Broadcast is not at 19:04');
  check(g.audio.music&&g.audio.song!==old&&g.audio.song.buffer===old.buffer,'Anthem did not restart');
  until('Broadcast',10,()=>!g.look);
  check(g.free&&!g.story&&!g.objective&&g.screen==='play','Free exploration did not unlock');
  const z=g.p.z;
  for(let i=0;i<30;i++)g.step(dt,{forward:1});
  check(g.p.z<z-1,'Player could not move after the broadcast');
  activate('Escape');activate('ArrowUp');activate('Enter');
  chapter(7);
  return {tableTennis:[score.us,score.them],cash:g.status.cash,anthemSeconds:old.buffer.duration};
}
