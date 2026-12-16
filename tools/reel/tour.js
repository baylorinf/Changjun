// One continuous take. After setting down the player by the pond all changes
// in position and floor are produced by the regular walking controller.
export function schoolTour({g,Q,clean,place,walk,clamp,ease,issues,dt}){
  g.start(true);
  g.minute=1037;g.weather=.375;clean();
  const office=g.k.school.rooms.find(r=>r.f===2&&r.idx===2&&r.office);
  const ox=office.x;
  place(-126,-154.48,2*Q,-.057);
  const checkpoints=[
    [0,-126,-154.48],[4.4,-126,-139.48],[6.85,-134.058,-139.48],
    [9.14,-134.058,-146.965],[10.13,-132.132,-146.965],[12.08,-132.132,-140.986],
    [13.07,-134.058,-140.986],[15.02,-134.058,-146.965],[16.01,-132.132,-146.965],
    [18.31,-132.132,-139.48],[19.1,-130.555,-139.48],[19.94,-130.501,-138.51],
    [22.4,-130.623,-130.31],[23.5,-130.637,-129.12],[24,-130.638,-128.623],
    [27.28,-131.025,-117.391],[30.56,-131.04,-106.431],[32.33,ox,-106.651],
    [34.51,ox,-113.08],[35.45,ox,-114.86],[36,ox,-114.87]
  ];
  // Camera keys in quarter turns. The user can reproduce all angles with
  // the mouse or the arrow keys. Both switchbacks go round the handrail.
  const views=[
    [0,1.917,-.084],[1.64,2,.047],[3.53,2,.038],[4.81,2.972,.071],
    [5.53,3,.024],[6.988,4,-.076],[8.41,4,-.161],
    [9.69,5,.111],[10.68,6,-.125],[11.66,6,-.077],
    [12.63,7,.113],[13.52,8,-.156],[14.36,8,-.164],
    [15.51,9,.082],[16.53,10,-.168],[17.52,10,-.016],
    [18.81,9,.046],[19.36,9,.078],[20.163,9.878,.087],
    [21.6,10.143,.095],[22.783,10.864,.169],[23.36,10.903,.117],
    [24.757,9.83,.087],[25.666,9.396,.119],[26.623,9.916,.064],[29.72,10,.076],
    [30.98,9.022,.085],[31.5,9,.074],[32.712,8,.014],[34.34,8,.116],[35.94,7.79,.205]
  ];
  // More time on actual treads than on the long, level approach. The same
  // timing function is applied to movement and to the sight lines.
  function duration(t){
    let extra=0;
    for(const [a,b] of [[7.58,9.19],[10.07,11.58],[13.48,15.07],[15.96,17.55]]){
      extra+=2.25*clamp((t-a)/(b-a));
    }
    return t+extra;
  }
  for(const row of [...checkpoints,...views])row[0]=duration(row[0]);
  const around=(list,t)=>{
    let i=1;while(list[i][0]<t&&i+1<list.length)i++;
    return [list[i-1],list[i]];
  };
  let previous=g.floor(g.p.x,g.p.z),highest=0,inLink=false;
  return (n,t)=>{
    const [a,b]=around(views,t),q=ease(t,a[0],b[0]);
    g.view.yaw=Q*(a[1]+(b[1]-a[1])*q);
    g.view.pitch=a[2]+(b[2]-a[2])*q;
    const [c,d]=around(checkpoints,t),left=d[0]-t;
    const distance=Math.hypot(d[1]-g.p.x,d[2]-g.p.z);
    const speed=clamp(distance/Math.max(.072,left-.028),.68,4.2);
    advance(dt,walk(d[1],d[2],speed));
    const h=g.floor(g.p.x,g.p.z);
    if(g.transition||g.room||g.scene!==g.world||Math.abs(h-previous)>.21)issues.push([n,'unexpected transition',h,previous]);
    previous=h;highest=Math.max(h,highest);inLink||=g.schoolArea?.link;
    if(left<dt&&distance>.427)issues.push([n,'off route',g.p.x,g.p.z,d[1],d[2]]);
    if(n===1349&&(!inLink||highest<7.6||g.schoolArea?.idx!==2||g.schoolArea?.f!==2))issues.push([n,'missing final floor']);
    return {sample:left<dt,tag:left<dt?'corner':''};
  };
}
