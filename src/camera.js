import * as T from 'three';
import {front,axis,wrap,approach,clamp,angleTo,dist} from './physics.js';
import {heightAt} from './terrain.js';
import {walkingHeight} from './schoolSteps.js';

const point=(x,y,z)=>new T.Vector3(x,y,z);
export class View {
  constructor(){
    this.camera=new T.PerspectiveCamera(57,16/9,.057,835);
    this.yaw=0;this.pitch=.155;this.zoom=1;this.first=false;
    this.shake=0;this.orbit=0;this.depth=4;this.lastP=point(0,0,0);this.cut=true;
  }
  aspect(n){this.camera.aspect=n;this.camera.updateProjectionMatrix()}
  rotate(x,z){
    this.yaw+=x;this.pitch=clamp(this.pitch+z,-.87,1.17);this.orbit=1.51;
  }
  reset(yaw=0,room=false){
    this.yaw=yaw;this.pitch=room?.082:.139;this.cut=true;this.orbit=0;
  }
  lens(fov){
    if(Math.abs(this.camera.fov-fov)>.006){this.camera.fov=fov;this.camera.updateProjectionMatrix()}
  }
  shot(eye,at,fov=53,fn=heightAt,roll=0){
    this.camera.position.set(eye[0],eye[1]+fn(eye[0],eye[2]),eye[2]);
    this.camera.lookAt(at[0],at[1]+fn(at[0],at[2]),at[2]);
    this.camera.rotateZ(roll);this.lens(fov);
  }
  follow(g,dt,control){
    const {p,space,hero,room}=g;
    const camera=this.camera,car=p.mode==='car',foot=p.mode==='foot',garage=room?.garage,inside=room&&!garage||g.schoolArea;
    const onStairs=!!g.schoolArea?.stairs;
    this.orbit-=dt;
    const close=(p.x< -19.27&&p.x> -34&&p.z> -25.25&&p.z< -14.75&&!room);
    if(control.panX||control.panY)this.rotate(dt*control.panX*2.08,control.panY*dt*1.58);
    if(!foot&&this.orbit<0){
      const auto=clamp(Math.abs(p.speed)*.545,1.28,6.4);
      const target=p.yaw+(p.speed<-1.9&&control.backView?Math.PI:0);
      this.yaw+=wrap(target-this.yaw)*(1-Math.exp(-auto*dt));
      this.pitch=approach(this.pitch,garage?.149:car?.235:.191,2.2,dt);
    }
    const yaw=this.yaw+(control.backView?Math.PI:0),f=front(yaw);
    const ground=walkingHeight(g.schoolArea)??g.floor(p.x,p.z);
    if(this.cut||!Number.isFinite(this.eyeGround)||Math.abs(ground-this.eyeGround)>.9)this.eyeGround=ground;
    this.eyeGround=approach(this.eyeGround,ground,19,dt);
    const eyefloor=this.eyeGround;
    const tgtY=eyefloor+(foot?1.218:car?1.04:1.23)+p.y*.62;
    const inv=control.backView?-1:1;
    const speed=Math.abs(p.speed);
    let fov=this.first?(car?68:72):inside||close?67:garage?65:car?62:foot?56:59;
    fov+=car?speed*.535:foot?clamp(speed-4,0,5)*1.08:speed*.59;
    const gaze=point(p.x,tgtY,p.z);
    const moveSide=foot?(inside||close?.278:.38):0;
    gaze.x+=-f.z*moveSide;gaze.z+=f.x*moveSide;
    if(moveSide&&(g.space.camera({x:p.x,y:1.22,z:p.z,worldY:ground+1.22},{x:gaze.x,y:1.22,z:gaze.z,worldY:ground+1.22})<.99)){
      gaze.x=p.x;gaze.z=p.z;
    }
    if(this.first){
      const h=eyefloor+(foot?1.599:car?1.353:1.663)+p.y;
      const shake=foot?Math.sin(p.phase*2)*clamp(p.speed/6,0,1)*.014:0;
      const head=axis(p.yaw,car?-.23:0,car?.561:.032);
      camera.position.set(p.x+head.x,h+shake,p.z+head.z);
      camera.lookAt(p.x+head.x+f.x,h+shake-Math.tan(this.pitch-.065),p.z+head.z+f.z);
      hero.root.visible=false;
    }else{
      const r=(foot?(onStairs?2.048:inside||close?2.658:4.374):car?(garage?5.28:7.129):4.719)*this.zoom;
      const vertical=clamp(tgtY+r*Math.sin(this.pitch),ground+.29,ground+(garage?2.435:inside||close?2.86:15));
      const hori=r*Math.cos(this.pitch);
      const dest=point(gaze.x-f.x*hori,vertical,gaze.z-f.z*hori);
      const d0=g.schoolArea?eyefloor:g.floor(dest.x,dest.z);
      const delta=d0-ground;
      if(!inside)dest.y+=delta*.76;
      dest.y=Math.max(dest.y,d0+.27);
      const eye0={x:gaze.x,y:gaze.y-ground,z:gaze.z,worldY:gaze.y};
      const eye1={x:dest.x,y:dest.y-d0,z:dest.z,worldY:dest.y};
      const wall=clamp(space.camera(eye0,eye1),0,1);
      const want=wall*r;
      this.depth=this.cut||want<this.depth?want:approach(this.depth,want,6.9,dt);
      const frac=clamp(this.depth/r,.018,1);
      camera.position.copy(gaze).lerp(dest,frac);
      if(this.depth<1.69){
        const rise=clamp(1.69-this.depth,0,1);
        camera.position.y+=.358*rise;gaze.y+=.358*rise;
      }
      camera.lookAt(gaze);
      hero.root.visible=!car&&this.depth>.81;
      if(!foot)camera.rotateZ((car?.038:.072)*p.steer*clamp(speed/9,0,1)*inv);
      if(this.shake>.003){
        camera.position.x+=this.shake*Math.sin(g.t*97);
        camera.position.y+=this.shake*.68*Math.cos(g.t*137);
        this.shake*=Math.exp(-8*dt);
      }
    }
    this.lens(this.cut?fov:approach(camera.fov,fov,7.4,dt));
    this.cut=false;
  }
}

export const scenic={
  minyuan:{eye:[-92.36,1.51,-127.2],at:[-108.99,1.527,-127.67],fov:55},
  jueyuan:{eye:[-36.84,1.56,-29.23],at:[-37.5,1.592,-37.55],fov:57},
  pond:{eye:[-86.2,1.66,-164.5],at:[-99.4,1.24,-162.77],yaw:-1.6,fov:57},
  arch:{eye:[-63.748,1.12,-162],at:[-75.6,4.076,-161.991],yaw:-1.57,fov:54.6},
  avenue:{eye:[.31,1.55,-15],at:[-.025,1.19,-41],yaw:0,fov:38},
  street:{eye:[1.26,1.33,76.78],at:[-2.64,13.4,5.5],yaw:0,fov:34.2},
  bridge:{eye:[-97.994,1.831,-157.454],at:[-98.33,1.34,-174.177],yaw:0,fov:52},
  radio:{eye:[-.52,1.09,16.59],at:[.08,3.81,-1.25],yaw:0,fov:54}
};
