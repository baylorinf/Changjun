import {gardenWalkHeight} from './gardenHeight.js';
import {eastEntranceHeight} from './scienceSteps.js';

// The campus opens onto a downhill alley. Heights are authored in game metres.
// The plateau anchors the running track at y=0 and keeps the hoops level.
export const gradeBreaks=[-76,-42,-6,1,11,73];
export function heightAt(x,z){
  if(z<=-76)return 0;
  if(z< -42)return -.012*(z+76);
  if(z< -6)return -.408-.067*(z+42);
  if(z<=1)return -2.82;
  if(z<11)return -2.82-.02*(z-1);
  if(z<73)return -3.02-.061*(z-11);
  return -6.802;
}
// The short flight north of 笃实楼 is separated from the main drive.
// The mesh and the foot/cycle contact points use identical step edges.
export function landingAt(z){
  const q=-z;
  if(q<59.52)return .038;
  if(q<59.924)return .155;
  if(q<60.328)return .272;
  if(q<60.732)return .389;
  if(q<62.28)return .506;
  return .027+.479*Math.max(0,(74.7-q)/12.42);
}
export function floorAt(x,z) {
  if(x>=-67&&x<=-63&&z>=-193&&z<=-177)return eastEntranceHeight(x,z);
  if(x<=-4.66&&x>=-9.18&&z>=-11.7&&z<=-8.72)return heightAt(x,z)+.076;
  if(x<=-4.69&&x>=-6.45&&((z< -7.4&&z> -16.62)||(z< -23&&z> -57.8)||(z< -63&&z> -69.1)||(z< -73.9&&z> -92.4)||(z< -101.6&&z> -114.2)))return heightAt(x,z)+.137;
  if(Math.abs(z+228)<3.38&&x< -53.45&&x> -59.5)return x< -54.27?.444:x< -53.86?.296:.148;
  if(x>=-19.94&&x<=-14.06&&z<=-58&&z>=-74.7)return heightAt(x,z)+landingAt(z);
  if(x>=-25.62&&x<=-22.27&&z>=-27.1&&z<=-10){
    const f=Math.min(1,(-z-10)/4,(z+27.1)/1.1);
    const ground=heightAt(x,z);
    return ground+(heightAt(x,-25.4)+.035-ground)*f;
  }
  if(x>=-20.65&&x<=-13.36&&z>=-58&&z<=-46)return heightAt(x,z)+.04;
  if(x>=-51&&x<=-34&&z>=-26&&z<=-23.15)return heightAt(x,-25.4)+.035;
  if(x>=-51&&x<=-21&&z>=-48.85&&z<=-46)return heightAt(x,-58)+.035;
  if(x< -75&&z< -147&&z> -177)return heightAt(x,z)+gardenWalkHeight(x,z);
  if(x< -19.2&&x> -34&&z>-25.2&&z< -14.8){
    const f=Math.min(1,(-19.2-x)/2.8);
    const h=heightAt(x,z);
    return h+(heightAt(x,-25.4)+.035-h)*f;
  }
  return heightAt(x,z);
}
export function incline(x,z,yaw,span=1.4){
  const dx=Math.sin(yaw)*span*.5,dz=-Math.cos(yaw)*span*.5;
  return Math.atan((floorAt(x+dx,z+dz)-floorAt(x-dx,z-dz))/span);
}
