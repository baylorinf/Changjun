import * as T from 'three';
import {heightAt} from './terrain.js';

// Rooms and the outdoor campus use separate scenes. Match the room footprint
// to the shell in campus coordinates, then clip the exterior camera to the
// outer face of the closest visible window. All panes share one background.
export function windowViews(k,{x,z,y=0,ry=0,scaleX=1,scaleZ=1,clearance=.86,range=16}){
  const scene=k.root.parent,panes=[];
  const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry);
  const scale=new T.Vector3(scaleX,1,scaleZ);
  const outside=new T.PerspectiveCamera(),frustum=new T.Frustum(),vp=new T.Matrix4();
  const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4();
  const point=new T.Vector3(),test=new T.Vector3(),normal=new T.Vector3();
  const glass=new T.MeshBasicMaterial({color:0xc8e6ef,transparent:true,opacity:.037,depthWrite:false});
  const fallback=new T.Color(0xc2dbe3),night=new T.Color(0x252b45);
  const observer={x,z,mode:'foot'};
  let game=null,target=null,time=0,shadedAt=-10;

  // Register each window in the same local transform as its mullions.
  function pane(u,v,w,width,height){
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),glass);
    mesh.name='窗玻璃';
    mesh.position.set(u,v,w);k.add(mesh);
    const matrix=k.getMatrix();
    const center=mesh.position.clone().applyMatrix4(matrix);
    const inward=new T.Vector3(0,0,1).transformDirection(matrix);
    const right=new T.Vector3(1,0,0).transformDirection(matrix).multiplyScalar(width*.29);
    panes.push({center,inward,right,sphere:new T.Sphere(center,Math.hypot(width,height)*.5)});
  }
  function visiblePane(camera){
    const pos=camera.position;
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let best=null,dist=range*range;
    for(const p of panes){
      const d=pos.distanceToSquared(p.center);
      if(d>dist||!frustum.intersectsSphere(p.sphere))continue;
      if(test.subVectors(pos,p.center).dot(p.inward)<=0)continue;
      // Avoid a second scene draw from enclosed lifts, halls and other rooms.
      if(d>9){
        point.copy(p.center).addScaledVector(p.inward,.62);
        if(game.space.camera(pos,point)<.999&&
           game.space.camera(pos,test.copy(point).add(p.right))<.999&&
           game.space.camera(pos,test.copy(point).sub(p.right))<.999)continue;
      }
      best=p;dist=d;
    }
    return best;
  }
  function toWorld(out,local){
    out.copy(local).multiply(scale).applyQuaternion(turn);
    out.x+=x;out.z+=z;out.y+=y+heightAt(out.x,out.z);
    return out;
  }
  function project(camera,p){
    toWorld(outside.position,camera.position);
    outside.quaternion.copy(turn).multiply(camera.quaternion);
    outside.updateMatrixWorld();
    const matrix=outside.projectionMatrix.copy(camera.projectionMatrix);
    normal.copy(p.inward).applyQuaternion(turn).negate();
    toWorld(point,p.center).addScaledVector(normal,clearance);
    plane.setFromNormalAndCoplanarPoint(normal,point).applyMatrix4(outside.matrixWorldInverse);
    // Oblique near plane, equivalent to the one used by THREE.Reflector.
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(camera.projectionMatrixInverse);
    const dot=clip.dot(corner);
    if(dot<=.001)return false;
    clip.multiplyScalar(2/dot);
    const e=matrix.elements;
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w;
    outside.projectionMatrixInverse.copy(matrix).invert();
    return true;
  }
  const before=scene.onBeforeRender;
  function show(renderer,room,camera){
    before?.call(scene,renderer,room,camera);
    if(!game||camera.userData.isReflectorCamera||!renderer.isWebGLRenderer)return;
    room.background=fallback.setHex(0xc2dbe3).lerp(night,T.MathUtils.clamp(game.weather-1,0,1));
    const p=visiblePane(camera);
    if(!p||!project(camera,p))return;
    const quality=game.prefs.quality,samples=quality===2?2:0;
    const width=Math.min(renderer.domElement.width,[640,1024,1600][quality]);
    const height=Math.round(width/camera.aspect);
    if(target&&target.samples!==samples){target.dispose();target=null}
    target??=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace,samples});
    target.setSize(width,height);
    const current=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;
    const reset=renderer.info.autoReset;
    try{
      const dt=T.MathUtils.clamp(game.t-time,0,.08);
      time=game.t;
      // Anchor shadows and passer-by distances to the building. Moving the
      // interior camera must not make a pedestrian outside dodge the player.
      game.light(outside,x,z,time,game.weather);
      for(const animate of game.k.animations)animate(time,dt);
      game.crowd.tick(time,dt,observer,game.k.night,quality);
      renderer.info.autoReset=false;
      renderer.shadowMap.autoUpdate=shadow&&quality>0&&Math.abs(game.weather-shadedAt)>.074;
      if(renderer.shadowMap.autoUpdate)shadedAt=game.weather;
      renderer.setRenderTarget(target);
      renderer.render(game.world,outside);
      room.background=target.texture;
    }finally{
      renderer.setRenderTarget(current);
      renderer.shadowMap.autoUpdate=shadow;
      renderer.info.autoReset=reset;
    }
  }
  // The outdoor scene stays owned by Game. The room owns only its pane
  // material and this render target, both released on RoomCache eviction.
  glass.addEventListener('dispose',()=>{
    scene.onBeforeRender=before;scene.background=fallback;
    target?.dispose();target=null;game=null;
  });
  return {
    pane,
    get minute(){return game?.minute??1015},
    bindExterior(g){game=g;time=g.t;shadedAt=-10;scene.onBeforeRender=show}
  };
}
