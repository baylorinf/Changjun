import {scienceEast} from './scienceEast.js';
import {buildLanding} from './landing.js';
import {gardenElevation} from './qiuZhen.js';
const half=Math.PI/2;
const cream='#e3e1d8',glass='#436378',steel='#455867',grey='#939da5',article='#265376';
export const ramps=[
  {id:'garage',x:5.26,z:-122.3,yaw:0,label:'院士路'},
  {id:'garage2',x:-59.35,z:-200.51,yaw:half,label:'体育馆'}
];

function garageEntry(k,gate){
  const {box,local,rect,sign,patch,cyl,beam}=k;
  local(gate.x,0,gate.z,-gate.yaw,()=>{
    // Darken the recessed portal gradually. The drivable grade continues inside.
    box(0,3.09,-5.42,8.28,.24,8.84,'#80868a');
    box(0,3.29,-5.42,8.37,.15,8.94,'#d7d6c7');
    rect(0,-5.42,8.26,8.8,.54,2.87);
    box(0,1.49,-9.81,8,2.99,.24,'#1a1f28');
    rect(0,-9.81,8.15,.32,3.4);
    box(0,1.51,-9.99,8.28,3.039,.221,'#c0cac5');
    box(0,.43,-10.133,8.28,.84,.11,'#71837f');
    sign(0,1.92,-10.156,5.27,.648,gate.id==='garage2'?'← 地下车库    图强体育馆 ↑':'地下车库   /   院士路 →',{bg:'#345b6f',fg:'#fff6dd',ry:Math.PI,res:512});
    patch(0,-5.32,7.89,9,'#4a5356',.056);
    for(let j=0;j<10;j++){
      const v=66-5*j;
      patch(0,-1.35-.85*j,7.66,.86,'rgb('+v+','+(v+6)+','+(v+12)+')',.063);
    }
    for(let s of [-1,1]){
      box(4*s,1.53,-5.42,.28,3.07,8.86,'#a8b6af');
      box(s*3.84,1.09,-5.53,.086,.39,8.37,'#54816a');
      box(s*3.84,.27,-5.53,.086,.54,8.37,'#596368');
      box(s*3.76,.09,-5.49,.259,.16,8.75,'#d2bc72');
      rect(s*3.934,-5.46,.457,8.74,3.16);
      box(s*3.99,1.48,-.95,.37,2.97,.43,'#e0dfd2');
      box(s*3.99,.78,-.715,.364,1.54,.032,'#353233');
      for(let j=0;j<5;j++)box(s*3.99,.18+j*.29,-.68,.37,.122,.054,'#f6c337',0,0,-s*.37);
      for(let i=0;i<4;i++){
        const z=-2.17-i*2.21;
        box(s*1.83,2.96,z,1.19,.041,.195,'#fff6d5');
        box(s*2.95,2.83,z,.044,.342,.063,steel);
      }
      box(s*2.95,2.69,-5.55,.118,.118,8.64,'#924339');
      for(let j=0;j<3;j++)patch(s*3.05,-2.27-j*2.6,.077,1.32,'#dad7be',.073);
      patch(s*1.71,-2.48,.16,1.43,'#eee9db',.078);
      for(let v of [-1,1])patch(s*1.71+v*.183,-2.91,.125,.74,'#eee9db',.079,v*.594);
    }
    for(let j=0;j<4;j++)patch(0,-1.76-j*2,.085,1.16,'#dfb752',.081);
    for(let j=0;j<7;j++)patch(0,-7.7-j*.252,7.1,.071,'#b4a36e',.078);
    for(let i=-3;i<=3;i++)box(i*1.19,.064,-.74,1.156,.072,.24,'#494e54');
    box(0,3.12,-.865,8.38,.713,.292,'#6c767d');
    sign(0,3.12,-.687,8.14,.608,(c,w,h)=>{
      c.fillStyle='#22527d';c.fillRect(0,0,w,h);c.fillStyle='#faf8e7';
      c.textBaseline='middle';c.textAlign='center';c.font='900 '+(h*.7)+'px Arial';
      c.fillText('P',w*.086,.538*h);
      c.lineWidth=h*.021;c.strokeStyle='#fff';c.strokeRect(w*.057,h*.09,w*.058,h*.82);
      c.font='bold '+h*.557+'px "Microsoft YaHei"';c.fillText('地下车库',.317*w,.5*h);
      c.fillText('B1',.55*w,.499*h);
      c.fillStyle='#fff';c.beginPath();c.arc(.758*w,.5*h,h*.405,0,Math.PI*2);c.fill();c.strokeStyle='#c3382c';c.lineWidth=h*.076;c.stroke();
      c.fillStyle='#222';c.font='bold '+h*.41+'px Arial';c.fillText('2.2',.758*w,h*.515);
      c.fillStyle='#dcffd6';c.font='bold '+h*.786+'px Arial';c.fillText('↓',.91*w,h*.463);
    },{res:1024});
    for(let i=-9;i<=9;i++)box(i*.418,2.706,-.86,.418,.085,.067,i%2?'#f1bd39':'#2f3640');
    for(let s of [-1,1])beam(s*3.2,2.745,-.88,s*3.2,2.88,-.88,.016,steel);
    sign(0,1.35,-9.655,1.56,.36,'B1  ↓',{bg:'#153754',fg:'#c9efe8',res:256});
  });
}

export function featureBuildings(k){
  const {box,sign,local,cyl,plane,rect}=k;
  for(const r of ramps)garageEntry(k,r);
  // A textured side wall and crest above the gate, as seen looking uphill.
  k.level(-10.21,()=>{
    box(-16.16,1.759,-10.21,12.21,4.24,7.254,'#ece9db');
    rect(-16.16,-10.21,12.21,7.254,4.29);
    box(-16.16,4.059,-10.21,12.55,.42,7.649,'#657381');
    box(-16.16,4.278,-10.21,12.65,.082,7.749,'#b1bac0');
    for(let i=0;i<8;i++){
      const x=-21.26+i*1.462;
      box(x,1.86,-6.568,1.378,2.113,.095,'#4f6a7a');
      box(x,2.511,-6.508,1.4,.055,.064,'#ccd6db');
      box(x,1.81,-6.503,.052,2.206,.069,'#ccd6db');
    }
    // Gallery entry is modelled with the adjoining campus passage.
  });
  buildLanding(k);
}

// The school's northern science wing steps in twice along the garden.
export function scienceWing(k){
  const {box,rect,local,sign,plane,beam}=k;
  const pieces=[[-79,-185,12,26],[-97.5,-185,25,20],[-120,-182,20,10]];
  for(const [x,z,w,d] of pieces){
    const h=22.82;
    box(x,h/2,z,w,h,d,'#e7e7dd');rect(x,z,w,d,h);
    box(x,h+.148,z,w+.38,.26,d+.51,'#256588');
    box(x,h+.5,z,w+.26,.5,d+.31,'#f5f2e7');
    box(x,h+.756,z,w-.41,.08,d-.48,'#8c989d');
    for(let f=0;f<4;f++){
      if(f===1&&x===-79)continue;
      const a=f*half,L=f%2?d:w,D=f%2?w:d;
      local(x+Math.sin(a)*D/2,0,z+Math.cos(a)*D/2,a,()=>{
        if(!f)return gardenElevation(k,x,L);
        const n=Math.round((L-.6)/3.057),cell=(L-.67)/n;
        for(let i=0;i<6;i++){
          const y=3.8*i;
          box(0,y+1.888,.049,L-.56,3.544,.103,i<2?'#dadfdc':'#4996b0');
          box(0,y+.131,.105,L+.028,.32,.28,'#e4e8df');
          box(0,y+3.522,.123,L-.191,.118,.377,'#b7c6c3');
          for(let j=0;j<n;j++){
            const q=(j-(n-1)*.5)*cell;
            box(q,y+2.011,.126,cell-.283,2.33,.182,'#b3c4c9');
            box(q,y+2.011,.249,cell-.441,2.159,.138,(i+j)%3===1?'#47697e':'#396080');
            for(let t=-1;t<=1;t++)box(q+t*cell*.212,y+2.033,.329,.049,2.2,.046,'#bcc8c9');
            box(q,y+2.572,.353,cell-.332,.055,.065,'#cad1ce');
            box(q,y+.819,.28,cell-.149,.157,.474,'#d2dbd6');
            if(j%3===0&&i>=2){
              box(q-.646,y+.637,.592,1.31,.859,.481,'#4c6675');
              for(let v=0;v<8;v++)box(q-.646,y+.316+v*.094,.87,1.327,.053,.113,'#a8b4ba',0,-.27);
            }
            if(i>1&&j%4===2)box(q+.489,y+1.999,.343,.67,1.998,.048,'#abc0c8');
          }
        }
        for(let s of [-1,1])box(s*(L/2-.133),11.42,.28,.29,22.88,.355,'#ecede2');
      });
    }
  }
  scienceEast(k);
}
