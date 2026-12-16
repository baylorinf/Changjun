import tape from './controls.json';
import {monogram} from '../../src/hud.js';
import {clockWeather} from '../../src/routes.js';

// The two riding shots use compressed 60 Hz key states for W/S, A/D,
// Shift and the handbrake. Replay them through the gameplay simulation.
function readTape(recording){
  const frames=Array(recording.countdownFrames).fill({});
  for(const [v,n] of recording.commands){
    const cmd={forward:v%3-1,right:Math.floor(v/3)%3-1,sprint:!!(Math.floor(v/9)%2),jumpHeld:v>=18};
    for(let j=0;j<n;j++)frames.push(cmd);
  }
  return frames;
}

export function showcase({g,dt,ctx,Q,W,H,place,clean,walk,ease,issues}){
  const car=readTape(tape.car),bike=readTape(tape.bike);
  const time=m=>{g.fixedTime=true;g.minute=m;g.weather=clockWeather(m)};
  const quiet=fn=>{
    const sound=g.audio.sound;g.audio.sound=false;
    try{fn()}finally{g.audio.sound=sound}
  };
  const before=u=>{
    g.step(1/60,u);g.view.follow(g,1/60,g.frameInput||u);
    if(!g.room)g.crowd.tick(g.t,1/60,g.p,g.k.night,g.prefs.quality);
  };
  const riding=(list,i)=>{
    for(let k=0;k<2;k++)g.step(1/60,list[i+k]||{});
  };
  const reset=(m=1015)=>{
    g.cancelActivity();g.toOutside();g.screen='play';
    if(g.p.mode!=='foot')g.p.mode='foot';
    g.hero.root.visible=true;g.view.first=false;g.view.zoom=1;
    g.hideHud=false;g.nearby=null;clean();time(m);
  };
  const fly=(eye,end,at,last,fov,q,title)=>{
    const interp=(a,b)=>a.map((v,i)=>v+(b[i]-v)*q);
    g.hideHud=true;
    g.look={eye:interp(eye,end),at:interp(at,last),t:0,limit:9,title,fov};
    g.p.x=at[0];g.p.z=at[2];g.p.speed=0;
  };
  const room=id=>{
    quiet(()=>{
      g.enter(g.doors.find(d=>d.id===id));
      advance(.84,{});
    });
    clean();
  };
  const endCard=n=>{
    ctx.save();
    const a=ease(n,2068,2088);
    const left=ctx.createLinearGradient(0,0,W*.606,0);
    left.addColorStop(0,'#0c1a2ce0');left.addColorStop(1,'#0c1a2c00');
    ctx.globalAlpha=a;ctx.fillStyle=left;ctx.fillRect(0,0,W,H);
    const u=W/1440;
    monogram(ctx,113*u,323*u+(1-a)*23,1.274*u);
    ctx.restore();
  };
  const raceOffset=tape.car.countdownFrames+2544;
  const bikeOffset=60;
  const onCourt=j=>({jump:[0,157,245,382,539].includes(j)});
  const tableShot=j=>({jump:[0,114,195,276,357].includes(j),right:j>=164&&j<170?1:0});
  let lift,score;
  return (i,t)=>{
    const j=i%90,bar=Math.floor(i/90),q=j/90,sec=j/30;
    let cmd={},tag='',simulated=false,overlay=null;
    switch(bar){
      case 0: // The actual title sequence.
        if(!i){g.titleTime=.09;g.black=0}
        break;
      case 1: case 2:{
        if(i===90){
          quiet(()=>{
            g.start(true);g.toggleVehicle();
            for(let z=0;z<bikeOffset;z++)before(bike[z]);
          });
          time(1015);clean();
        }
        if(i===169)g.fx('bell');
        riding(bike,bikeOffset+2*(i-90));simulated=true;
        break;
      }
      case 3:{
        if(!j){reset();place(-17,-39.7,0);g.vehicles.bike.x=-15.68;g.vehicles.bike.z=-27.44}
        fly([-41.3,68.04,30.48],[-54.8,76.16,14.22],[-55.54,20.86,-124.73],[-55,15.7,-142],39.31,q);
        break;
      }
      case 4:{
        if(!j)reset(1022);
        if(j<45)fly([-6.303,9.07,-29.631],[-7.577,14.932,-25.96],[-18.572,13.64,-47.963],[-22.413,15.24,-47.66],58.64,q*2);
        else fly([-4.45,2.129,-42.187],[-4.674,2.37,-46.343],[-14.83,4.578,-49.779],[-14.83,4.684,-50.561],63,(q-.5)*2);
        break;
      }
      case 5:{
        if(!j){
          reset(1027);g.changeOutfit(1);clean();
          place(-34.94,-24.921,-Q,.056, false,-1.49);
        }
        g.view.yaw=-Q-.64*ease(sec,1.89,3);
        cmd=walk(-44.113,-24.924,3.54);break;
      }
      case 6:{
        if(!j){reset(1027);place(-36.033,-18.01,-Q,.145,true,-1.49);g.hideHud=true}
        g.view.yaw=-Q+.336-.54*q;
        g.view.pitch=.152-.174*q;
        cmd=walk(-38.04,-18.312,.715);break;
      }
      case 7:{
        if(!j){reset(1031);g.changeOutfit(2);clean();place(-121.47,-139.284,Q,.083,false,7.63)}
        cmd=walk(-108,-139.284,3.94);
        g.view.yaw=Q+.469*ease(sec,.6,2.8);break;
      }
      case 8:{
        if(!j){reset(1036);place(-134.058,-141.957,0,-.081,false,3.83)}
        g.view.yaw=.014+.678*ease(sec,2.022,2.987);
        g.view.pitch=-.135+.16*ease(sec,1.74,2.9);
        cmd=walk(-134.058,-147.05,1.91);break;
      }
      case 9:{
        if(!j)reset(1039);
        fly([-103.15,46.22,-67.01],[-93.96,44.06,-77.47],[-101.02,10.166,-135.73],[-91.764,10.59,-132.05],53.88,q);
        break;
      }
      case 10:{
        if(!j){
          reset(1042);g.changeOutfit(1);g.startBall(g.places.objectives[2]);score=g.status.successes;
        }
        cmd={jump:j===15};
        if(j===89&&g.status.successes<=score)issues.push([i,'basket missed']);
        break;
      }
      case 11:{
        if(!j){
          reset(1043);g.startBall(g.places.extras.find(d=>d.action==='badminton'));
          quiet(()=>{for(let z=0;z<88;z++)g.step(1/60,onCourt(z))});
        }
        for(let k=0;k<2;k++)g.step(1/60,onCourt(88+2*j+k));
        simulated=true;break;
      }
      case 12:{
        if(!j){
          reset(1047);g.startRace(g.places.objectives[3]);
          quiet(()=>{for(let z=0;z<226;z++)before({forward:1,sprint:true})});
          g.view.pitch=.026;
        }
        cmd={forward:1,sprint:true};break;
      }
      case 13:case 14:{
        const n=i-1170;
        if(!n){
          reset(1051);room('office');lift=g.room.data.lift;
          const [x,z]=lift.threshold;place(x,z-3.65,2*Q,.076,true);
        }
        if(n<39)cmd={forward:1};
        if(n===48){
          if(g.focus?.car==null)throw Error('Missed elevator at '+JSON.stringify(g.p));
          activate('KeyE');
        }
        if(n===51)activate('ArrowUp');
        if(n===61)activate('Enter');
        if(n===179&&g.room.floor!==6)issues.push([i,'missed office floor']);
        break;
      }
      case 15:{
        if(!j)reset(1064);
        fly([-97.59,2.12,-156.797],[-98.44,1.724,-159.93],[-98.37,1.472,-174.66],[-99.76,1.861,-174.36],63.44,q);
        break;
      }
      case 16:{
        if(!j)reset(1069);
        fly([-47.987,1.945,-180.993],[-47.335,1.741,-186.26],[-69.97,8.16,-185.24],[-69.35,9.561,-185.01],68,q);
        break;
      }
      case 17:{
        if(!j){
          reset(1071);room('garage');place(0,33.8,0,.129);g.callVehicle('car',true);
          quiet(()=>advance(.397,{forward:1}));clean();
        }
        cmd={forward:1};break;
      }
      case 18:{
        if(!j){
          g.leaveVehicle(true);place(1.469,-11.879,-.43,.149,true);clean();g.hideHud=true;
        }
        g.view.yaw=-.315+.265*ease(sec,.18,2.346);
        cmd=walk(.04,-19.481,2.92);break;
      }
      case 19:{
        if(!j){
          g.view.first=false;g.hideHud=false;
          g.startBall(g.room.places.find(p=>p.action==='pingpong'));
          quiet(()=>{for(let z=0;z<57;z++)g.step(1/60,tableShot(z))});
        }
        for(let k=0;k<2;k++)g.step(1/60,tableShot(57+2*j+k));
        simulated=true;break;
      }
      case 20:case 21:{
        const n=i-1800;
        if(!n){
          reset(1108);
          quiet(()=>{
            g.start(true);time(1108);
            for(let w=0;w<86;w++)before({});
            g.travel(g.places.extras[0]);while(g.transition)before({});before({});
            activate('KeyE');
            if(!g.race?.city)throw Error('City circuit failed to start');
            for(let z=0;z<raceOffset;z++)before(car[z]);
          });
          clean();
        }
        riding(car,raceOffset+2*n);simulated=true;break;
      }
      case 22:{
        if(!j){reset(1134);place(.061,44.027,0,.077);g.changeOutfit(0);clean();g.callVehicle('bike',true);g.hideHud=true}
        cmd={forward:1,sprint:true};g.view.pitch=.064;
        if(j===65)g.fx('bell');break;
      }
      case 23:{
        if(!j)reset(1144);
        fly([-2.726,1.822,15.794],[-3.869,1.262,20.971],[-4.36,4.43,-.6],[-4.93,4.07,-.431],51.19,q);
        overlay=()=>endCard(i);break;
      }
    }
    if(!simulated)advance(dt,cmd);
    return {tag:!j?'shot '+bar:tag,sample:!j,overlay};
  };
}
