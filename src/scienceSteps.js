// East front of 求真楼. Local +u heads north along the wall, +v faces
// the track. Both limestone flights climb inwards to the same landing.
// The shallow step size is inferred from the 2024 alumni stage photograph.
export const scienceEntry=Object.freeze({x:-65.24,z:-185,yaw:-Math.PI/2});
export const eastStair=Object.freeze({
  originX:-73,originZ:scienceEntry.z,
  rear:6.118,front:9.487,wall:6.935,doorHalf:1.358,
  half:2.631,tread:.438,rise:.134,count:12
});
export const eastPlatform=eastStair.count*eastStair.rise;
export const eastFoot=eastStair.half+eastStair.tread*(eastStair.count-1);
export function eastEntranceHeight(x,z) {
  const d=x-eastStair.originX,u=Math.abs(z-eastStair.originZ);
  if(d<eastStair.rear||d>eastStair.front||u>eastFoot)return 0;
  if(d<eastStair.wall&&u>eastStair.doorHalf)return 0;
  if(u<=eastStair.half)return eastPlatform;
  return eastStair.rise*Math.min(eastStair.count-1,1+Math.floor((eastFoot-u)/eastStair.tread));
}
