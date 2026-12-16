import anthem from '../assets/anthem.mp3';
import {clamp,approach} from './physics.js';

// Synthesized cues all run in the same clock as the in-game radio.
export class AudioBox {
  constructor(saved){
    this.music=saved.music!==false;this.sound=saved.sound!==false;
    this.lastStep=-1;this.car=0;this.bird=0;this.indoor=0;
  }
  wake(){
    if(this.ctx){
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
      return;
    }
    try{
      const ctx=this.ctx=new AudioContext({latencyHint:'interactive'});
      const out=this.out=ctx.createGain();out.connect(ctx.destination);out.gain.value=this.sound?.76:0;
      const mix=this.radio=ctx.createGain();mix.connect(ctx.destination);mix.gain.value=this.music?.51:0;
      const engine=this.engine=ctx.createGain();engine.gain.value=0;
      const filter=this.filter=ctx.createBiquadFilter();filter.frequency.value=330;filter.Q.value=1.03;
      engine.connect(filter);filter.connect(out);
      this.ignition=['sawtooth','triangle','square'].map((shape,i)=>{
        const s=ctx.createOscillator();s.type=shape;s.frequency.value=44;
        const v=ctx.createGain();v.gain.value=[.44,.7,.064][i];
        s.connect(v);v.connect(engine);s.start();return s;
      });
      this.noise=ctx.createBuffer(1,ctx.sampleRate*1.2,ctx.sampleRate);
      const arr=this.noise.getChannelData(0);
      for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
      const air=this.air=ctx.createGain();air.gain.value=0;
      const wind=this.wind=ctx.createBiquadFilter();wind.type='bandpass';wind.frequency.value=690;
      const breeze=ctx.createBufferSource();breeze.buffer=this.noise;breeze.loop=true;
      breeze.connect(wind);wind.connect(air);air.connect(out);breeze.start();
      // MP3 is embedded in the offline bundle. Decoding once avoids a gap at the loop point.
      fetch(anthem).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
        const player=this.song=ctx.createBufferSource();
        player.buffer=b;player.loop=true;player.connect(mix);player.start();
      }).catch(()=>{this.songError=true});
      ctx.resume().catch(()=>{});
    }catch{this.ctx=null}
  }
  play(freq,duration,gain,type='sine',to=freq,delay=0,attack=.006){
    if(!this.ctx||!this.sound)return;
    const ctx=this.ctx,t=ctx.currentTime+delay;
    const s=ctx.createOscillator(),v=ctx.createGain();
    s.type=type;s.frequency.setValueAtTime(freq,t);s.frequency.exponentialRampToValueAtTime(Math.max(1,to),t+duration);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+attack);v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(v);v.connect(this.out);s.start(t);s.stop(t+duration+.01);
  }
  rustle(hz,dur,gain,delay=0,q=1){
    if(!this.ctx||!this.sound)return;
    const ctx=this.ctx,t=ctx.currentTime+delay,s=ctx.createBufferSource(),v=ctx.createGain();
    const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
    s.buffer=this.noise;
    v.gain.setValueAtTime(gain,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(filter);filter.connect(v);v.connect(this.out);s.start(t,Math.random()*.5);s.stop(t+dur+.01);
  }
  fx(id){
    const n=(...a)=>this.play(...a),r=(...a)=>this.rustle(...a);
    if(id==='select'){n(672,.132,.09,'triangle',800);r(2200,.07,.09)}
    if(id==='lift'){r(1800,.53,.075);n(117,.55,.057,'sine',63);n(68,2.25,.094,'sine',105,.33);r(413,.21,.21,.398)}
    if(id==='arrive'){n(988,1,.10,'sine',988);n(784,1.11,.077,'sine',784,.206);r(1760,.63,.077)}
    if(id==='tap'){r(670,.14,.099);for(let j=0;j<9;j++){r(2900+520*Math.sin(j),.324,.087,.074*j,.7);n(430+Math.random()*120,.092,.018,'sine',970,.088*j)}}
    if(id==='start'){r(600,.45,.28);n(73,.67,.17,'sine',47);[349,440,523,698].forEach((f,i)=>n(f,.75,.089,'triangle',f,.067*i))}
    if(id==='score'||id==='pickup'){[523.25,698.46,880].forEach((f,i)=>n(f,.43,.092,'sine',f,.074*i));r(4700,.16,.12)}
    if(id==='complete'){[349,523,698,880,1046.5].forEach((f,i)=>{n(f,.93,.12,'triangle',f,.091*i);n(f*.5,.68,.092,'sine',f*.5,.091*i)});r(1200,.36,.14)}
    if(id==='bell'){for(const [f,v] of [[1444,.12],[2983,.045],[4030,.032]]){n(f,1.15,v,'sine',f*.998);n(f,1.31,v*.78,'sine',f*.997,.14)}r(4600,.063,.084)}
    if(id==='horn'){n(349,.49,.13,'sawtooth',342,0,.043);n(440,.46,.097,'sawtooth',437,0,.04)}
    if(id==='open'){r(1860,.15,.16);n(283,.15,.09,'triangle',180);r(350,.19,.25,.19);n(124,.29,.13,'sine',67,.18)}
    if(id==='bike'){r(4300,.14,.12);n(1184,.15,.055,'triangle',980);r(680,.22,.18,.1)}
    if(id==='car'){r(445,.21,.27);n(147,.17,.18,'sine',61);n(78,.42,.12,'sawtooth',156,.17)}
    if(id==='bat'){r(1100,.092,.35);n(832,.099,.16,'triangle',662);n(1504,.074,.075,'sine',1267)}
    if(id==='bounce'){n(537,.115,.16,'sine',398);r(880,.06,.17)}
    if(id==='ball'){n(157,.26,.23,'sine',61);r(356,.175,.31);r(1022,.15,.092)}
    if(id==='miss'){n(330,.34,.053,'triangle',220);n(220,.31,.09,'sine',173,.14)}
    if(id==='impact'){r(288,.31,.58);n(124,.27,.27,'triangle',46);r(1700,.29,.164)}
    if(id==='jump')r(433,.23,.115);
    if(id==='photo'){r(1800,.103,.21);r(3430,.151,.135,.082);n(950,.071,.052,'triangle',617,.07)}
    if(id==='count')n(587,.183,.127,'sine',583);
    if(id==='mark'){n(990,.254,.075,'sine',1100);n(660,.24,.093,'sine',660,.023)}
  }
  tick(g,dt){
    const c=this.ctx;if(!c||!this.out)return;
    const {p,room,screen}=g,now=c.currentTime,v=Math.abs(p.speed),active=screen==='play';
    this.out.gain.setTargetAtTime(this.sound?.75:0,now,.07);
    this.radio.gain.setTargetAtTime(this.music?screen==='pause'?.18:room?.38:.48:0,now,.24);
    this.car=approach(this.car,active&&p.mode==='car'?1:0,8,dt);
    const rpm=35+(v%(v>21?21:7.25))*5.6+v*1.57+Math.sin(now*9)*.44;
    this.engine.gain.setTargetAtTime(this.car*(.054+v*.0042),now,.063);
    for(let i=0;i<3;i++)this.ignition[i].frequency.setTargetAtTime(rpm*[1,2.01,3.95][i],now,.061);
    this.filter.frequency.setTargetAtTime(265+rpm*2.17,now,.064);
    this.air.gain.setTargetAtTime(active?(room?.006:.018)+Math.pow(clamp(v/21,0,1.3),1.7)*.081:0,now,.09);
    if(!active||!this.sound)return;
    if(p.mode==='foot'&&p.ground&&v>.55){
      const step=Math.floor(p.phase/Math.PI);
      if(this.lastStep!==step){
        const k=clamp(v/6,.37,1);
        this.rustle((room?540:907)+Math.random()*158,.186,.084*k);
        this.play(131,.142,.081*k,'sine',68);
        this.lastStep=step;
      }
    }else if(p.mode==='bike'&&v>.99&&Math.floor(p.phase*2.1)!==this.lastStep){
      this.rustle(4270,.046,.047);this.lastStep=Math.floor(p.phase*2.1);
    }else if(p.mode==='car'&&p.brake&&v>4&&Math.abs(p.steer)>.24&&now>(this.skid||0)){
      this.rustle(1860,.29,.088,.025,3);this.skid=now+.092;
    }
    if(now>this.bird&&!room&&g.weather<1.38&&p.z<5){
      this.bird=now+5+Math.random()*13;
      this.play(2640,.18,.008,'sine',3580,0,.025);
      this.play(3984,.22,.006,'sine',2480,.156,.015);
    }
  }
}
