import {Atlas} from './map.js';
import {chapters,clockText,album,fmtTime,outfits} from './routes.js';
import {clamp,dist,angleTo,wrap} from './physics.js';

const ink='#0b1420',night='#091422df',paper='#fff9e7',white='#fafcff',lemon='#ffce43',mint='#72efd6',soft='#aec7ce',rose='#ff8866',purple='#c69dff';
const zh='"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
const num='"Bahnschrift","Arial Narrow",Arial,'+zh;
const zpad=v=>String(v).padStart(2,'0');
const wrapI=(i,n)=>(i+n*999)%n;
const triangle='›';
function border(c,x,y,w,h,line,color){c.strokeStyle=color;c.lineWidth=line;c.strokeRect(x,y,w,h)}
function round(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function slant(c,x,y,w,h,color,d=8){
  c.fillStyle=color;c.beginPath();c.moveTo(x+d,y);c.lineTo(x+w+d,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fill();
}
function triangleAt(c,x,y,s,color,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle=color;c.beginPath();c.moveTo(0,-s);c.lineTo(.837*s,s*.7);c.lineTo(0,.38*s);c.lineTo(-.837*s,s*.7);c.closePath();c.fill();c.restore();
}
function font(c,size=18,weight=700,family=zh){
  c.font=weight+' '+size+'px '+family;c.textBaseline='middle';
}
function text(c,str,x,y,size=18,color=white,weight=700,align='left',maxWidth,face=zh){
  font(c,size,weight,face);c.fillStyle=color;c.textAlign=align;
  c.fillText(String(str??''),x,y,maxWidth||2000);
}
function number(c,str,x,y,size=18,color=white,weight=700,align='left',w){
  text(c,str,x,y,size,color,weight,align,w,num);
}
function lead(c,s,x,y,size,color,max,align='left',face=zh,weight=900){
  c.save();c.shadowColor='#091621a0';c.shadowOffsetY=2.4;c.shadowBlur=5;
  font(c,size,weight,face);c.lineJoin='round';c.lineWidth=size*.119;c.strokeStyle='#101926da';c.textAlign=align;
  c.strokeText(s,x,y,max||2000);c.fillStyle=color;c.fillText(s,x,y,max||2000);c.restore();
}
function smallKey(c,key,x,y,color=paper,bg=ink,w=0){
  font(c,13,900,num);
  const k=Math.max(23,Math.ceil(c.measureText(key).width)+13,w);
  rect(c,x,y+10,k,2,'#040a107d');rect(c,x,y-11,k,21,color);
  number(c,key,x+k/2,y+.75,13,bg,900,'center',k-4);return k;
}
function keyLabel(c,key,label,x,y,color=white,size=15){
  const k=smallKey(c,key,x,y,color);
  text(c,label,x+k+8,y,size,color,600);return x+k+8+c.measureText(label).width;
}
function barcode(c,x,y,h,col,t,on=true) {
  for(let j=0;j<11;j++){
    const m=on?.2+.72*Math.abs(Math.sin(t*(4+j*.19)+j*.77)*Math.cos(t*2.3+j*2.1)):.14;
    rect(c,x+4*j,y+h*.5-h*m,2.74,h*m,col);
  }
}
function cassette(c,x,y,s,col){
  c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=3;c.strokeStyle=col;c.lineJoin='round';
  c.strokeRect(-20,-13,40,26);c.beginPath();c.moveTo(-13,12);c.lineTo(-10,6);c.lineTo(10,6);c.lineTo(13,12);c.stroke();
  for(let j of [-1,1])round(c,j*9,-2,3.25,col);
  rect(c,-4.3,-3.3,8.6,2.8,col);c.restore();
}
function paragraph(c,str,x,y,w,size=16,col=white,leading=size*1.48,max=5,align='left'){
  font(c,size,600);
  const lines=[];let line='';
  for(const ch of [...String(str||'')]){
    if(c.measureText(line+ch).width>w||ch==='\n'){lines.push(line);line=''}
    if(ch!=='\n')line+=ch;
  }
  if(line)lines.push(line);
  for(let i=0;i<Math.min(lines.length,max);i++){
    let s=lines[i];
    if(i===max-1&&lines.length>max)s=s.slice(0,-1)+'…';
    text(c,s,x,y+leading*i,size,col,600,align,w);
  }
  return y+Math.min(lines.length,max)*leading;
}
function gradient(c,x,y,x2,y2,...stops){
  const g=c.createLinearGradient(x,y,x2,y2);for(const [p,c] of stops)g.addColorStop(p,c);return g;
}
export function monogram(c,x,y,s=1) {
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.061);
  c.transform(1,0,-.135,1,0,0);
  // Three colours of offset ink evoke school sports posters and a cassette sleeve.
  for(let i=0;i<18;i++)for(let j=0;j<10;j++) {
    const a=1-Math.hypot((i-9)/9,(j-5)/5);
    if(a>0)round(c,143+i*12,j*14-4,3.7*a,'#f4d879b0');
  }
  for(let i=0;i<3;i++)slant(c,275+i*12,69+i*1.1,6.5,47-i*4,mint,20);
  const layers=[['长郡',0,59,116,243],['放学后',53,158,94,292]];
  c.lineJoin='round';c.textAlign='left';
  for(let j=0;j<2;j++){
    const [label,l,t,size,w]=layers[j];font(c,size,1000);
    c.strokeStyle=ink;c.lineWidth=19;c.strokeText(label,l-1,t+6,w);
    c.strokeStyle=ink;c.lineWidth=14;c.strokeText(label,l,t,w);
    c.lineWidth=3;c.fillStyle=c.strokeStyle=j?'#cb542f':'#2d9d9c';
    c.strokeText(label,l-2,t+5,w);c.fillText(label,l-2,t+5,w);
    c.lineWidth=2.4;c.fillStyle=c.strokeStyle=j?gradient(c,0,112,0,196,[0,'#ffe878'],[.55,'#ffcf3b'],[1,'#ffa029']):paper;
    c.strokeText(label,l,t,w);c.fillText(label,l,t,w);
  }
  for(let i=0;i<3;i++)slant(c,-8+i*12,124,6,67,lemon,22);
  rect(c,87,214,246,22,ink);
  number(c,'C H A N G J U N   /   A F T E R   S C H O O L',209,226,11.9,paper,900,'center',229);
  rect(c,45,214,39,21,mint);cassette(c,65,224,.531,ink);
  c.restore();
}
const modes=['流畅','标准','高画质'];
const timeLine=['午后','放学','日落','夜晚'];
const timeName=g=>timeLine[g.minute<1000?0:g.minute<1092?1:g.minute<1139?2:3];
const on=b=>b?'开':'关';
const labelSpot=q=>q?.name||q?.label||'标记';
const distLabel=(a,b)=>Math.max(1,Math.round(dist(a,b)))+' m';

export class Hud {
  constructor(canvas,g){
    this.canvas=canvas;this.c=canvas.getContext('2d');
    this.g=g;this.atlas=new Atlas(g);this.targets=[];this.now=0;
    this.zoom=1;this.fxTime=0;this.lastScreen='';this.focusIndex=0;
    this.touch=false;this.cursor={x:-200,y:-200};this.joystick=null;
  }
  resize(w,h){
    this.canvas.width=w;this.canvas.height=h;
    this.scale=Math.min(w/(this.touch?1030:1112),h/720);
    this.W=w/this.scale;this.H=h/this.scale;
    this.ox=Math.max(0,(this.W-1560)/2);this.oy=(this.H-720)/2;
    this.c.imageSmoothingEnabled=true;
  }
  toUI(x,y){
    const b=this.canvas.getBoundingClientRect();
    return {x:(x-b.left)/b.width*this.W,y:(y-b.top)/b.height*this.H};
  }
  area(x,y,w,h,action,arg,alt){
    this.targets.push({x,y,w,h,action,arg,alt});
  }
  hit(p){
    for(let i=this.targets.length-1;i>=0;i--){
      const q=this.targets[i];if(p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h)return q;
    }
  }
  hover(p){
    this.cursor=p;const q=this.hit(p),g=this.g;
    if(q?.action==='title')g.selection=q.arg;
    if(q?.action==='pause')g.pauseIndex=q.arg;
    if(q?.action==='floor')g.selection=q.arg;
    if(q?.action==='loc')g.mapIndex=q.arg;
    this.canvas.style.cursor=q?'pointer':g.screen==='play'?'grab':'default';
  }
  titleOptions(){
    const g=this.g,n=g.status.chapter;
    return [
      [n>=7?'重播故事':n?'继续故事':'开始故事',n>=7?'郡园电台':zpad(n+1)+'   /   07','story'],
      ['自由探索','南门口','free'],
      ['选择校服','‹   '+outfits[g.prefs.outfit]+'   ›','outfit'],
      ['游戏设置','SETTINGS','settings']
    ];
  }
  pauseOptions(){
    const g=this.g,p=g.prefs;
    return this.page==='options'?[
      ['画面质量',modes[p.quality],'quality'],
      ['校歌电台',on(g.audio.music),'music'],
      ['环境音效',on(g.audio.sound),'sound'],
      ['按键提示',on(p.showHelp),'tips'],
      ['全屏显示',on(!!document.fullscreenElement),'full'],
      ['游戏制作','资料与署名','credits'],
      ['返回','','back']
    ]:this.page==='credits'?[['返回设置','','settings']]:[
      ['继续游戏','','resume'],
      ['查看地图','M','map'],
      ['选择校服',outfits[p.outfit],'outfit'],
      ['切换时间',timeName(g),'time'],
      ['游戏设置','','settings'],
      [g.activity?'退出挑战':g.room?'直接出楼':'回到校门',g.activity||g.room?'X':'','return'],
      ['回主菜单','','home']
    ];
  }
  get mapLevel(){
    if(this.g.screen!=='map')return this.atlas.current;
    const here=this.showCampus?null:this.atlas.current;
    return here&&this.previewFloor!=null?this.atlas.level(here.pair,this.previewFloor):here;
  }
  mapList(){
    const g=this.g;
    if(g.room&&!this.showCampus)return g.activePlaces;
    const level=this.mapLevel;
    if(level)return this.atlas.localChoices(level);
    const arr=this.atlas.choices();
    const dest=g.room?(g.story?g.places.objectives[g.status.chapter]:null):g.priority;
    const chosen=this.custom||dest;
    if(chosen)return [chosen,...arr.filter(o=>o!==chosen)];
    return arr;
  }
  selected(){return this.mapList()[this.g.mapIndex]||null}
  mapStart(f=null){
    this.lastScreen='map';
    this.previewFloor=f===this.atlas.current?.f?null:f;
    this.showCampus=false;this.custom=null;this.g.mapIndex=this.levelIndex=0;this.zoom=1;this.drag=null;
  }
  badge(c,x,y,w,h,label,tag,active,mini=false){
    const color=active?ink:paper;
    slant(c,x,y+3,w,h,'#080f1990',9);
    slant(c,x,y,w,h,active?lemon:'#11202bec',9);
    if(active)slant(c,x-8,y,4,h,mint,9);
    if(active)triangleAt(c,x+21,y+h*.5,6,ink,Math.PI/2);
    text(c,label,x+ (active?39:21),y+h*.511,mini?17:20.5,color,900,'left',w*.65);
    if(tag)number(c,tag,x+w-14,y+h*.523,mini?14:14.5,active?'#3f3724':'#c1d0d4',700,'right',w*.41);
  }
  paintTitle(c){
    const g=this.g,w=this.W,h=this.H,x=this.ox+72,l=this.oy;
    const fade=gradient(c,0,0,x+673,0,[0,'#07131efa'],[.23,'#081823dc'],[.58,'#081925a8'],[1,'#06152200']);
    rect(c,0,0,w,h,fade);
    rect(c,0,h-203,w,203,gradient(c,0,h-203,0,h,[0,'#05121c00'],[1,'#05121cc9']));
    const shift=clamp((g.titleTime||0)*1.81,0,1);
    c.save();c.translate(0,Math.pow(1-shift,3)*13);
    number(c,'C S X     /     南 门 口',x+4,l+59,14,mint,700,'left',182);
    rect(c,x+163,l+57,60,2,'#9bb8ba77');
    number(c,'1 9 0 4',x+235,l+60,13,paper,700);
    monogram(c,x+17,l+112,1.11);
    for(const [i,[label,tag]] of this.titleOptions().entries()){
      const bx=x+21-i*7.5,by=l+388+i*53;
      this.badge(c,bx,by,314,45,label,tag,g.selection===i);this.area(bx,by,322,49,'title',i);
    }
    c.restore();
    const bottom=h-41;
    if(!this.touch){
      let sx=keyLabel(c,'↑↓','选择',x,bottom,paper,14);
      sx=keyLabel(c,'Enter','确认',sx+22,bottom,paper,14);
      keyLabel(c,'F11','全屏',sx+22,bottom,paper,14);
    }else text(c,'建议横屏游玩',x,bottom,16,paper);
    const a=w-this.ox-37;
    c.save();
    slant(c,a-250,bottom-20,246,39,'#081723dd',8);
    barcode(c,a-234,bottom,29,mint,this.now,g.audio.music);
    text(c,'长郡中学校歌',a-175,bottom,15.5,paper,700);
    number(c,g.audio.music?'ON':'OFF',a-16,bottom+1,14,g.audio.music?mint:soft,900,'right');
    c.restore();
    this.area(a-250,bottom-21,253,44,'music');
  }
  paintSettings(c){
    const g=this.g,w=this.W,h=this.H,yy=this.oy,dx=(w-992)/2;
    rect(c,0,0,w,h,'#081625a2');
    rect(c,dx-38,yy+60,1068,599,'#0b1a27ed');
    rect(c,dx-38,yy+60,1068,5,mint);
    const options=this.pauseOptions(),s=g.status,credits=this.page==='credits',setup=this.page==='options';
    text(c,credits?'制作与资料':setup?'游戏设置':'暂停',dx,yy+116,36,paper,900);
    number(c,credits?'CREDITS':setup?'SETTINGS':'AFTER  /  SCHOOL',dx+985,yy+121,17,mint,800,'right');
    rect(c,dx,yy+158,990,1,'#aec6d040');
    const listX=dx+17;
    for(const [i,[label,tag,cmd]] of options.entries()){
      const x=listX-i*3.68,y=yy+188+i*53;
      this.badge(c,x,y,260,43,label,tag,i===g.pauseIndex,true);
      this.area(x,y,270,46,'pause',i);
    }
    const rx=dx+338;
    if(credits){
      const lines=[
        ['长郡 · 放学后','按长沙南门口本部的公开图像与校友描述制作。比例和室内布置有推测，周边街区与故事为原创。'],
        ['校园广播','《长郡中学校歌》  /  黄铭功　　器乐重新编配与演奏'],
        ['钢琴音源','Salamander Grand Piano V3  ·  Alexander Holm  ·  CC BY 3.0'],
        ['数据与引擎','© OpenStreetMap contributors   /   ODbL 1.0　　Three.js   ·   MIT'],
      ];
      for(const [i,[s,d]] of lines.entries()){
        text(c,s,rx,yy+205+i*83,19,lemon);
        paragraph(c,d,rx,yy+234+i*83,633,15,white);
      }
      number(c,'openstreetmap.org/copyright    /    creativecommons.org/licenses/by/3.0/',rx,yy+550,15,mint);
    }else{
      const heading=setup?'操作说明':g.place+'    /    '+clockText(g.minute);
      text(c,heading,rx,yy+205,22,lemon,900,'left',626);
      if(!setup){
        const items=[['电台录音',s.chapter+' / 7'],['明信片',s.cards.length+' / '+album.length],['打卡',s.visits.length],['郡币',s.cash]];
        for(const [i,[key,val]] of items.entries()){
          const a=rx+i*161;
          text(c,key,a,yy+252,15,soft);number(c,val,a,yy+284,27,paper,800);
        }
      }
      const entries=[
        ['WASD','移动或驾驶'],['鼠标拖动','转动视角'],['Shift / L','加速或慢走'],['空格','跳跃、刹车或击球'],
        ['E','进门、互动或选楼层'],['F','上下车'],['R / G','叫单车或汽车'],['V / Z','第一人称或回头'],
        ['滚轮','调整镜头远近'],['M','地图与快速到达'],['C / T','换校服或换时段'],['H / P','隐藏界面或拍照'],
        ['Q / B','鸣笛或切换校歌'],['X','出楼或退出挑战']
      ];
      const sy=yy+(setup?255:335),gap=setup?43:32;
      for(const [i,[key,desc]] of entries.entries())keyLabel(c,key,desc,rx+i%2*326,sy+Math.floor(i/2)*gap,white,15.6);
      if(!setup){
        let r=[['foot','跑步'],['bike','骑行'],['car','环线']].filter(([k])=>s.best[k]).map(([k,a])=>a+' '+fmtTime(s.best[k]));
        text(c,r.length?'个人纪录　'+r.join('    '):'五分乒乓赛　'+s.won+' 胜     /     阅读与探索　'+s.items.length+' 处',rx,yy+565,15,mint,700,'left',638);
      }
    }
    rect(c,dx,yy+593,990,1,'#aec6d040');
    keyLabel(c,'Esc','返回',dx,yy+623);
    this.area(dx,yy+603,140,41,'esc');
    text(c,g.unstored?'当前浏览器不允许本地存档':'探索进度自动保存在本机',dx+991,yy+623,14,g.unstored?rose:soft,600,'right');
  }
  paintMap(c){
    const g=this.g,w=this.W,h=this.H,y=this.oy+29,x=(w-1010)/2;
    const list=this.mapList();g.mapIndex=clamp(g.mapIndex,0,list.length-1);
    const q=list[g.mapIndex],room=g.room&&!this.showCampus;
    const level=this.mapLevel,here=this.atlas.current,preview=level&&level!==here;
    const title=room?g.room.name:level?level.pair?'三教 · 四教':'一教 · 二教':'南门口';
    rect(c,0,0,w,h,'#030c17b3');rect(c,x-27,y,1064,662,'#0e1f2cf9');
    text(c,title,x,y+41,29,paper,900,'left',515);
    if(level){
      number(c,'你在 '+(here.f+1)+'F',x+183,y+42,16,mint,800);
      for(let f=0;f<6;f++){
        const dx=x+296+f*73,selected=f===level.f,actual=f===here.f;
        slant(c,dx,y+20,60,42,selected?(actual?mint:lemon):actual?'#225351':'#253d4c',6);
        number(c,(f+1)+'F',dx+33,y+42,19,selected?ink:actual?mint:paper,850,'center');
        if(!selected&&actual)rect(c,dx+16,y+57,30,2,mint);
        this.area(dx-3,y+11,72,60,'mapLevel',f);
      }
    }else number(c,room?'F L O O R   P L A N':'C H A N G J U N    /    1 9 0 4',x+723,y+41,14.4,mint,800,'right');
    if(g.room||here){
      slant(c,x+767,y+23,165,35,'#345367');
      const back=here&&this.previewFloor!=null?'返回 '+(this.previewFloor+1)+'F 预览':'回到本层';
      text(c,room||level?'切到全图':back,x+854,y+41,15,paper,800,'center');
      this.area(x+767,y+21,170,40,'changeMap');
    }
    text(c,'×',x+984,y+42,32,paper,400,'center');this.area(x+953,y+13,63,56,'esc');
    const mx=x,my=y+80,mw=600,mh=531;
    this.atlas.full(c,mx,my,mw,mh,q,{outside:this.showCampus,zoom:this.zoom,level});
    this.area(mx,my,mw,mh,'mapPoint');
    const sx=x+625,sw=382;
    const z=preview?(level.f+1)+'F 预览':room||level?'本层导览':this.custom?'自定义标记':g.story&&q===g.objective?'当前任务':'选择目的地';
    number(c,z,sx,y+93,16,preview?lemon:mint,800);
    if(preview)number(c,(level.f>here.f?'上 ':'下 ')+Math.abs(level.f-here.f)+' 层',sx+83,y+93,14,soft,700);
    const step=8,total=Math.ceil(list.length/step),p=Math.floor(g.mapIndex/step);
    if(total>1){
      number(c,'‹     '+(p+1)+'   /   '+total+'     ›',sx+sw-7,y+92,17,paper,700,'right');
      this.area(sx+sw-121,y+68,63,44,'page',-1);this.area(sx+sw-58,y+68,61,44,'page',1);
    }
    for(let i=0;i<step;i++){
      const idx=p*step+i,o=list[idx];if(!o)continue;
      const dy=y+120+i*43,selected=idx===g.mapIndex;
      if(selected)slant(c,sx,dy,sw-7,39,lemon,7);
      else rect(c,sx,dy,sw,39,'#e5fafa0b');
      const color=selected?ink:white;
      if(!selected)round(c,sx+18,dy+19,3.1,o===g.objective?lemon:o.action==='exit'?mint:soft);
      else triangleAt(c,sx+19,dy+20,6,ink,Math.PI/2);
      text(c,labelSpot(o),sx+35,dy+19,16.5,color,750,'left',266);
      const detail=preview?(o===g.pin?'已标记':''):this.showCampus&&g.room?
        o.door?.floors?.length>1?o.door.floors.length+' F':'':distLabel(g.p,o);
      number(c,detail,sx+sw-14,dy+20,14.5,selected?'#544320':soft,700,'right');
      this.area(sx,dy,sw,41,'loc',idx);
    }
    rect(c,sx,y+478,sw,1,'#bbd7dc42');
    if(q){
      const rx=sx+6;
      text(c,labelSpot(q),rx,y+507,21,lemon,800,'left',374);
      let label=room||q.action==='walk'?q.label:q.door?.school?('共 '+q.door.floors?.length+' 层  ·  在入口按 E 可以进去'):q.label||'在道路上选择另一个点，或按回车开始导航';
      if(q.door?.id.startsWith('garage'))label='B1   /   乒乓球场、训练跑道、停车区';
      if(g.objective===q&&!room&&g.story)label=chapters[g.status.chapter][1];
      if(level&&!preview&&q===g.priority&&g.floorHint)label=g.floorHint;
      text(c,label,rx,y+536,15,soft,600,'left',375);
      if(!g.room||room){
        slant(c,sx,y+568,174,42,lemon);
        const desc=room?'标记位置':g.pin===q?'清除标记':'导航';
        text(c,desc,sx+92,y+589,17,ink,900,'center');this.area(sx,y+566,182,45,'navigate');
      }
      slant(c,sx+195,y+568,177,42,this.showCampus&&g.room?lemon:'#2b525a');
      text(c,room?'回到游戏':'快速到达',sx+287,y+589,17,this.showCampus&&g.room?ink:white,850,'center');
      this.area(sx+195,y+566,185,45,room?'esc':'warp');
    }
    const by=y+636;
    number(c,'© OpenStreetMap contributors',x,by,12.8,soft,500);
    if(level)text(c,(this.touch?'点楼层预览':'1–6 预览楼层　Tab 全图')+'　蓝色楼梯　紫色洗手间',x+601,by,13.6,soft,600,'right');
    else if(room)text(c,'绿色出口　蓝色楼梯或电梯　紫色洗手间',x+605,by,13.6,soft,600,'right');
    else if(!this.touch)text(c,'滚轮缩放　　点击图面选点',x+585,by,13.6,soft,600,'right');
    if(!this.touch){
      let xx=keyLabel(c,'M','关闭',sx,by,paper,13.6);
      if(room||!g.room)xx=keyLabel(c,'Enter',room?'标记':'导航',xx+17,by,paper,13.6);
      if(!room)keyLabel(c,'F','快速到达',xx+17,by,paper,13.6);
    }
  }
  paintFloor(c){
    const g=this.g,w=this.W,h=this.H,a=g.room.door.floors,n=a.length;
    const fh=Math.min(48,497/n),fw=471,l=(w-fw)/2,t=(h-fh*n-161)/2;
    rect(c,0,0,w,h,'#05101c85');rect(c,l,t,fw,fh*n+161,'#071823f5');rect(c,l,t,fw,4,mint);
    text(c,g.room.door.name,l+31,t+40,24,paper,900);text(c,g.room.lifts.length?'电梯  /  选择楼层':'选择楼层',l+fw-32,t+42,16,mint,700,'right');
    for(let i=0;i<n;i++){
      const y=t+75+i*fh,sel=g.selection===i;
      slant(c,l+26,y,411,fh-4,sel?lemon:'#2e485677',5);
      number(c,(i+1)+' F',l+49,y+fh/2-1,18,sel?ink:mint,900);
      text(c,a[i],l+111,y+fh/2-2,16.5,sel?ink:white,700,'left',252);
      if(i===g.room.floor-1)text(c,'当前',l+421,y+fh/2-2,14,sel?ink:lemon,700,'right');
      this.area(l+24,y,424,fh,'floor',i);
    }
    const y=t+fh*n+120;
    keyLabel(c,'Esc','返回',l+32,y);keyLabel(c,'X','出楼',l+175,y);keyLabel(c,'Enter','确定',l+305,y);
    this.area(l+22,y-24,121,50,'esc');this.area(l+166,y-24,103,50,'exitNow');this.area(l+294,y-24,145,50,'floor',g.selection);
  }
  paintMission(c,top,left){
    const g=this.g,q=g.priority,r=g.race,s=g.status;
    if(!q&&!g.story)return;
    const route=g.pin,radio=g.story&&!route&&!r;
    const heading=radio?'郡园电台   /   '+zpad(s.chapter+1)+'   '+chapters[s.chapter][0]:route?'目的地   /   '+q.name:r.description+'   /   '+(r.index+1)+' · '+r.points.length;
    let target=radio?chapters[s.chapter][1]:r?r.target.name:'跟随地图标记';
    if(g.floorHint&&!g.room&&!r)target=g.floorHint;
    if(g.room&&radio){
      if(q?.action==='exit')target='先离开这里，前往'+g.places.objectives[s.chapter].name;
      if(q?.action==='stairs')target='到楼梯口，选择 1 楼';
      if(q?.action==='lesson')target='进 102 教室，在讲台上取磁带';
      if(q?.action==='pingpong')target='走进围网，打完一场五分赛';
    }
    const col=route?purple:lemon;
    const d=q?distLabel(g.p,q):'';
    font(c,16.3,700);let w=clamp(c.measureText(target).width+102,264,484);
    w=Math.max(w,Math.min(434,c.measureText(heading).width+51));
    const y=top;
    rect(c,left,y,w,68,'#0a1825db');rect(c,left,y,4,68,col);
    if(r)triangleAt(c,left+23,y+21,8,col,Math.PI/2);
    else if(route)round(c,left+23,y+19,5.1,col);
    else cassette(c,left+27,y+20,.487,col);
    text(c,heading,left+46,y+20,15.2,col,800,'left',w-62);
    text(c,target,left+17,y+47,16,paper,800,'left',w-85);
    number(c,d,left+w-14,y+48,16,col,800,'right');
    this.area(left,y,w,68,'map');
    if(r){
      const a=clamp(r.index/r.points.length,0,1);
      rect(c,left,y+68,w,4,'#2b2c2e');rect(c,left,y+68,w*a,4,col);
      slant(c,left,y+84,172,48,night);
      number(c,fmtTime(r.time),left+88,y+108,29,paper,900,'center');
    }
    if(q&&!g.look){
      const aim=this.atlas.guide;
      const dx=aim.x-g.p.x,dz=aim.z-g.p.z;
      const a=wrap(angleTo(dx,dz)-g.view.yaw);
      if(Math.abs(a)>.68&&Math.hypot(dx,dz)>2.45){
        const x=a>0?this.W-29:29,b=this.H*.466;
        round(c,x,b,17,night);triangleAt(c,x,b,10,col,a);
      }
    }
  }
  paintMoney(c,x,y){
    const g=this.g,s=g.status;
    lead(c,clockText(g.minute),x,y+16,27,white,160,'right',num);
    lead(c,'郡币  '+s.cash,x,y+48,19,mint,165,'right',num);
    if(g.toast?.text?.startsWith('明信片')||g.focus?.action==='card')lead(c,'明信片  '+s.cards.length+' / 12',x,y+77,15,paper,169,'right');
  }
  paintPrompt(c,x,y,key,label,main=true){
    font(c,17,800);const tw=Math.min(395,c.measureText(label).width);
    const w=tw+77;
    slant(c,x-w/2,y-20,w,40,night,8);
    const l=x-w/2+17;
    smallKey(c,key,l,y+.5,main?lemon:white,ink,27);
    text(c,label,l+37,y+.09,17,white,800,'left',tw+.7);
    this.area(x-w/2,y-21,w+8,43,key==='E'?'action':'ride');
  }
  paintMini(c,x,y){
    const a=this.g,r=a.room,w=this.touch?154:203,h=this.touch?105:134;
    this.atlas.mini(c,x,y-h,w,h);
    this.area(x-7,y-h-6,w+14,h+20,'map');
    const top=y-h-21;
    lead(c,a.place,x,top,18.5,paper,280);
    if(!this.touch){
      const mode=a.p.mode==='car'?'汽车':a.p.mode==='bike'?'单车':'';
      if(mode){
        const tx=x+w+23;
        const speed=Math.round(Math.abs(a.p.speed)*3.6);
        lead(c,String(speed).padStart(2,'0'),tx,y-20,39,paper,82,'left',num);
        lead(c,(a.p.speed<-.3?'R   ':'')+'km/h',tx,y+7,13.1,lemon,85,'left',num);
      }
    }
  }
  paintHelp(c,x,y){
    const g=this.g,p=g.p;
    if(this.touch||g.activity||g.helpLeft<=.06||!g.prefs.showHelp)return;
    const items=g.room&&!g.room.garage?[['E','互动'],['M','平面图'],['X','出楼']]:
      g.schoolArea?[['WASD','移动'],['E','互动'],['M','本层导览'],['Esc','菜单']]:
      p.mode==='foot'?[['WASD','移动'],['拖动','转视角'],['M','地图'],['Esc','菜单']]:
      [['W/S','前进倒车'],['空格','刹车'],['F','下车'],['Q',p.mode==='bike'?'响铃':'鸣笛']];
    c.save();c.globalAlpha*=Math.min(1,g.helpLeft*2);
    const w=items.length===3?287:413;
    slant(c,x-w,y-17,w-5,34,'#08131dd6',5);
    let l=x-w+14;
    for(const [i,[key,s]] of items.entries())l=keyLabel(c,key,s,l,y,white,13.6)+14;
    c.restore();
  }
  paintBall(c,x,y){
    const g=this.g,w=this.W,h=this.H;
    if(g.ping){
      const p=g.ping.hud();
      rect(c,x,y,198,103,night);rect(c,x,y,198,4,mint);
      text(c,(p.sport||'乒乓球')+'  /  五分赛',x+99,y+25,15.5,paper,800,'center');
      const t=y+68;
      number(c,p.us,x+48,t,42,lemon,900,'center');
      number(c,'–',x+99,t,28,soft,900,'center');
      number(c,p.them,x+150,t,42,white,900,'center');
      const tw=clamp(p.tip.length*16.3+55,188,580);
      slant(c,(w-tw)/2,h-92,tw,38,night);
      text(c,p.tip,w/2,h-73,16,white,700,'center',tw-19);
      if(!this.touch)lead(c,(p.kind==='badminton'?'WASD':'A / D')+'  移动     空格  挥拍     X  退出',w/2,h-29,15,paper,467,'center');
    }else if(g.hoops){
      const a=g.hoops.hud;
      slant(c,x,y,192,50,night);
      text(c,'罚球挑战',x+25,y+25,20,lemon,900);
      number(c,'01',x+167,y+26,21,soft,800,'right');
      const bw=361,left=w/2-bw/2,cy=h-83;
      if(!a.result){
        rect(c,left-12,cy-32,bw+24,70,night);
        text(c,a.fired?'出手！':'指针到绿色区时按空格投篮',w/2,cy-13,16,white,800,'center');
        rect(c,left,cy+8,bw,12,'#516577');rect(c,left+bw*.48,cy+8,bw*.26,12,mint);
        rect(c,left+a.aim*bw-2.35,cy+3,4.7,22,lemon);
      }else lead(c,a.good?'空心入网':'差一点',w/2,cy,42,a.good?lemon:white,490,'center');
    }
    if(!this.touch&&g.hoops)lead(c,'X   退出',w-41,h-35,15,paper,122,'right');
  }
  paintPlay(c) {
    const g=this.g,w=this.W,h=this.H,cx=w/2,left=this.ox+36,top=29,x=w-left;
    if(g.hideHud)return;
    if(g.look){
      const d=clamp(Math.min(g.look.t,g.look.limit-g.look.t)*4,0,1);
      rect(c,0,0,w,53*d,'#060c15');rect(c,0,h-53*d,w,53*d,'#060c15');
      c.save();c.globalAlpha*=d;
      lead(c,g.look.title,left,h-89,28,paper,340);
      if(!this.touch)text(c,'空格   跳过',x,27,14,soft,600,'right');
      c.restore();
    } else if(g.hoops||g.ping){
      this.paintBall(c,left,top);
    } else {
      this.paintMission(c,top,left);this.paintMoney(c,x,top);
      if(!this.touch)this.paintMini(c,left,h-45);
      else this.paintMini(c,left,top+213);
      this.paintHelp(c,x,h-40);
      const p=g.p,ride=p.mode!=='foot',o=g.focus,v=g.nearestVehicle();
      if(o||v&&!ride){
        const label=o?.label||'骑上单车';
        const txt=o?label:v.type==='car'?'驾驶汽车':'骑上单车';
        const y=h-(g.dialog?184:124);
        this.paintPrompt(c,cx,y,o?'E':'F',txt);
        if(o&&v&&!ride)lead(c,v.type==='car'?'F   驾驶汽车':'F   骑上单车',cx,y+36,14,paper,220,'center');
      }
      if(g.race){
        if(g.race.time<.66){
          const z=Math.ceil(-g.race.time);
          lead(c,z>0?String(z):'出发！',cx,h*.313,91,lemon,500,'center',num,'italic 900');
        }
        if(!this.touch)lead(c,'X   退出计时',x,h-41,14.5,paper,178,'right');
      }
    }
    const notes=g.notice;
    if(notes) {
      const f=clamp(Math.min(notes.life-notes.left,notes.left)*4.65,0,1);
      c.save();c.globalAlpha*=f;
      const yy=(g.look?h*.292:h*.256)+(1-f)*-19;
      c.translate(cx,yy);
      c.transform(1,0,-.127,1,0,0);
      lead(c,notes.title,0,0,48,lemon,641,'center');
      c.transform(1,0,.127,1,0,0);
      font(c,17,800);
      const nw=clamp(c.measureText(notes.text).width+55,232,555);
      slant(c,-nw/2-4,35,nw,34,'#0a1420df');
      text(c,notes.text,0,52,17,paper,800,'center',nw-17);
      c.restore();
    }
    if(g.dialog){
      const d=g.dialog;
      c.save();c.globalAlpha*=Math.min(1,d.left*4);
      const span=Math.min(636,w-560),tx=cx-span/2,ty=h-(this.touch?163:g.look?148:137);
      rect(c,tx,ty,span,85,'#071522e1');rect(c,tx,ty,3.5,85,lemon);
      text(c,d.title,tx+19,ty+20,15.35,lemon,800,'left',span-47);
      paragraph(c,d.text,tx+19,ty+44,span-35,16.1,white,23.64,2);
      c.restore();
    }
    if(g.toast&&!g.look){
      const a=g.toast;
      c.save();c.globalAlpha*=Math.min(1,a.left*4.4);
      font(c,15.5,700);const ww=clamp(c.measureText(a.text).width+47,186,475);
      const xx=x-ww-5,yy=top+93;
      slant(c,xx,yy,ww,35,night,8);
      text(c,a.text,xx+ww/2+4,yy+18,15.5,a.kind==='warm'?lemon:mint,700,'center',ww-16);
      c.restore();
    }
    if(this.touch)this.paintTouch(c);
  }
  paintTouch(c){
    const g=this.g,w=this.W,h=this.H;
    const btn=(x,y,size,label,k,main=false)=>{
      round(c,x,y,size,'#07102099');
      c.lineWidth=2;c.strokeStyle=main?lemon:'#effaf8ba';c.stroke();
      text(c,label,x,y,size*.482,main?lemon:paper,900,'center',size*1.73);
      this.area(x-size,y-size,size*2,size*2,'touch',k);
    };
    if(!g.hoops&&!g.look){
      const j=this.joystick||{x:120,y:h-123,dx:0,dy:0};
      round(c,j.x,j.y,78,'#07142074');c.lineWidth=2;c.strokeStyle='#effaf887';c.stroke();
      round(c,j.x+j.dx*48,j.y+j.dy*48,34,'#fff6de86');
      this.area(0,h-315,w*.384,315,'joystick');
    }
    btn(w-154,56,27,'Ⅱ','Escape');
    if(g.look){btn(w-85,h-97,44,'跳过','Space');return}
    if(g.activity)btn(w-231,57,27,'退出','KeyX');
    if(g.hoops||g.ping){btn(w-95,h-113,54,g.hoops?'投篮':'挥拍','Space',true);return}
    btn(w-100,h-124,47,'互动','KeyE',true);
    btn(w-215,h-126,43,g.p.mode==='foot'?'跳跃':'刹车','Space');
    btn(w-156,h-224,41,'加速','ShiftLeft');
    if(g.drive&&!g.race){
      btn(w-59,h-236,39,g.p.mode!=='foot'?'下车':g.nearestVehicle()?'上车':'单车',g.p.mode!=='foot'||g.nearestVehicle()?'KeyF':'KeyR');
      btn(w-55,h-337,33,'汽车','KeyG');
    }else if(!g.race&&g.room)btn(w-59,h-236,38,'出楼','KeyX');
    else if(!g.race&&g.schoolArea)btn(w-61,h-233,37,'楼层','KeyM');
    if(!g.activity)btn(w-232,56,27,'地图','KeyM');
    btn(w-308,56,27,'视角','KeyV');
  }
  paint(t=0) {
    this.now=t;const c=this.c,g=this.g,w=this.W,h=this.H;
    this.targets.length=0;
    c.setTransform(this.scale,0,0,this.scale,0,0);
    c.clearRect(0,0,w,h);
    if(this.lastScreen!==g.screen){
      if(g.screen==='map')this.mapStart();
      this.lastScreen=g.screen;
    }
    c.save();
    if(g.screen==='title')this.paintTitle(c);
    else if(g.screen==='pause')this.paintSettings(c);
    else if(g.screen==='map')this.paintMap(c);
    else if(g.screen==='floors')this.paintFloor(c);
    else if(g.screen==='play'&&!g.transition?.ride&&!(g.liftView>0))this.paintPlay(c);
    if(g.transition?.ride){
      const {from,to,duration}=g.transition.ride,dir=Math.sign(to-from);
      const transit=clamp((g.transition.t-.5)/(duration-.76),0,1);
      const floor=Math.round(from+(to-from)*transit);
      if(!g.hideHud){
        const u=w/2,l=u-135;
        slant(c,l-6,46,270,61,'#071c28ed',11);
        text(c,dir===1?'↑':'↓',l+26,77,26,mint,900,'center');
        number(c,floor+' F',l+51,76,29,white,900);
        text(c,'前往 '+to+' 层',l+231,77,17,paper,700,'right');
        rect(c,l+3,106,243,3,'#2d535e');rect(c,l+3,106,243*transit,3,mint);
      }
    }else if(g.transition||g.black>0){
      const a=g.transition?clamp(g.transition.t/.157,0,1):g.black;
      c.globalAlpha*=a;rect(c,0,0,w,h,'#08121e');
      if(g.transition?.title){
        number(c,'C J    /    1 9 0 4',w-57,h-94,13,mint,800,'right');
        text(c,g.transition.title,w-56,h-59,24,paper,900,'right');
      }
    }
    c.restore();
  }
}
