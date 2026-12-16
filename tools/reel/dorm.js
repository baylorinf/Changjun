// Follow the player from the avenue through the two lifts to the 12F dorm.
export function dormTour({g,dt,Q,clamp,ease,place}){
  let fr=0;
  const audio=g.audio.sound;g.audio.sound=false;
  g.changeOutfit(1);g.start(true);advance(7,{});g.resetNotes();
  g.audio.sound=audio;
  place(-1.515,-12.872,1.058,.016);
  g.minute=1015;g.weather=.2314;
  const yaw=(i,l,r,a,b)=>a+(b-a)*ease(i,l,r);
  const follow=g.view.follow.bind(g.view);
  g.view.follow=(game,dt,keys)=>{
    follow(game,dt,keys);
    // After the approach, a short in-engine dolly above the washbasin.
    const d=ease(fr,747,788);
    if(d){
      const c=g.camera,look=c.position;
      look.x-=.087*d;look.y+=.123*d;look.z+=.793*d;
      g.view.lens(72-9*d);
    }
  };
  const walk=(x,z,v=4.2,walk=false)=>{
    const dx=x-g.p.x-.059*g.p.vx,dz=z-g.p.z-.059*g.p.vz,d=Math.hypot(dx,dz);
    if(!d||d<.016)return {};
    const a=g.view.yaw,c=Math.cos(a),s=Math.sin(a),base=walk?1.75:4.2;
    const pace=clamp(d/.337,0,Math.min(1,v/base)),scale=pace/d;
    return {right:scale*(dx*c+dz*s),forward:scale*(dx*s-dz*c),walk}
  };
  const build=(from,to,s,tag)=>{
    if(g.screen!==s)throw Error(fr+' menu '+g.screen+' expected '+s+' '+tag);
    if(g.room?.floor!==from)throw Error(fr+' wrong floor '+g.room?.floor+' for '+tag);
    if(s==='floors'&&g.selection!==to-1)throw Error(fr+' wrong target '+g.selection+' for '+tag);
  };
  const door=(from,car)=>{
    if(!from){
      if(g.focus?.door?.id!=='dorm1')throw Error('door at '+JSON.stringify({x:g.p.x,z:g.p.z,focus:g.focus?.name}));
    }else{
      build(from,null,'play','board');
      if(g.focus?.car!==car)throw Error('car '+car+' missed at '+JSON.stringify({x:g.p.x,z:g.p.z,focus:g.focus?.name}));
    }
    activate('KeyE');
  };
  return i=>{
    fr=i;
    let u={};
    if(i<62){
      g.view.yaw=yaw(i,0,61,1.035,1.339);g.view.pitch=yaw(i,0,61,-.094,.047);
      u=walk(5.35,-16.93,4.13);
    }
    if(i===62)door(0);
    if(i>=78&&i<150){
      g.view.yaw=yaw(i,78,116,0,-Q);
      g.view.pitch=yaw(i,85,125,.082,.047);
      if(i>=89&&i<111)u=walk(-.343,20.441,2.103);
      else if(i>=111)u=walk(-3.35,20.445,3.02);
    }
    if(i===150)door(1,0);
    if(i>=157&&i<=169&&(i-157)%3===0)activate('ArrowDown');
    if(i===180){build(1,6,'floors','lower');activate('Enter')}
    if(i>=297&&i<390){
      g.view.yaw=yaw(i,305,333,Q,0)+yaw(i,336,363,0,-Q);
      if(i<321)u=walk(-.095,20.445);
      else if(i<359)u=walk(-.093,15.62);
      else u=walk(-3.35,15.622);
    }
    if(i===390)door(6,1);
    if(i>=395&&i<=410&&(i-395)%3===0)activate('ArrowDown');
    if(i===420){build(6,12,'floors','upper');activate('Enter')}
    if(i>=550){
      g.view.yaw=yaw(i,559,586,Q,0)+yaw(i,595,623,0,Q)+yaw(i,639,670,0,Q);
      g.view.pitch=.082;
      if(i===700)activate('KeyV');
      if(i>=700){
        g.view.yaw=Math.PI+yaw(i,706,738,0,-.291)+yaw(i,738,789,0,.715);
        g.view.pitch=.082+yaw(i,709,737,0,-.089)+yaw(i,743,789,0,.467);
      }
      if(i<574)u=walk(-.085,15.622);
      else if(i<606)u=walk(.12,11.571);
      else if(i<665)u=walk(7.5,11.555);
      else if(i<725)u=walk(7.5,19.119,3.77);
      else if(i<788)u=walk(7.33,21.655,1.68,true);
    }
    advance(dt,u);
    if(i===809)build(12,null,'play','dorm');
    return {tag:g.room?'公寓 '+g.room.floor+'F':'院士路'};
  };
}
