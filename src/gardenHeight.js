// The footbridge runs across the pool, exactly on the 求真楼 entrance axis.
// Both the timber mesh and the motor query the same lightly cambered profile.
export const bridgeX = -98, bridgeZ = -161.75, halfSpan = 4.94, halfWidth = 1.39;
export const stepsStart = -166.65, stepsEnd = -157.14;
// Southern entry just off the east forecourt. Coordinates are distinct
// from both the bridge doors and the track-facing entrance.
export const archDoor={x:-82.6,z:-172,w:2.04,h:2.41,y:.08};
// The photographed bridge entrance has a straight, constant-width run.
export const scienceSteps=Object.freeze([
  {y:.148,half:3.058,edge:2.906},
  {y:.296,half:3.058,edge:2.546},
  {y:.444,half:3.058,edge:2.186}
]);
export function stoneAxis(z) {
  const u = Math.min(1, Math.max(0, (z-stepsStart)/(stepsEnd-stepsStart)));
  return -115.82 + 2.27*u + .61*Math.sin(u*Math.PI);
}
export function archHeight(z) {
  const t = (z-bridgeZ)/halfSpan;
  return .47*Math.max(0,1-t*t);
}
export function gardenWalkHeight(x,z) {
  if(Math.abs(x-archDoor.x)<1.37&&z>archDoor.z&&z<archDoor.z+1.684)return archDoor.y;
  if(z>=-175&&z< -172.09){
    for(let i=scienceSteps.length-1;i>=0;i--){
      const s=scienceSteps[i];
      if(Math.abs(x-bridgeX)<=s.half&&z+175<=s.edge)return s.y;
    }
  }
  if (Math.abs(x-bridgeX)<halfWidth+.09) return archHeight(z);
  if (z>stepsStart && z<stepsEnd && Math.abs(x-stoneAxis(z))<.85)
    return .079*Math.min(1,(z-stepsStart)*2,(stepsEnd-z)*2);
  return 0;
}
