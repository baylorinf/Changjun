import {readdir,readFile,mkdir,stat} from 'node:fs/promises';
import {spawn} from 'node:child_process';

const take=process.argv[2]||'walk',full=take==='trailer';
if(!['trailer','walk','dorm'].includes(take))throw Error('Choose walk, trailer or dorm');
const base='.work/reel/'+take+'/frames/';
const {seconds,total,fps,issues,errors}=JSON.parse(await readFile(base+'report.json','utf8'));
if(issues.length||errors.length||total!==fps*seconds)throw Error('Capture not validated');
const files=new Set(await readdir(base));
for(let n=0;n<total;n++)if(!files.has(String(n).padStart(4,'0')+'.jpg'))throw Error('Missing frame '+n);
if((await stat(base+'sound.raw')).size!==seconds*48000*2)throw Error('Incomplete audio');
const title={trailer:'长郡放学后-实机短片',walk:'四教到三教-连续步行',dorm:'学生公寓双梯实机'}[take];
const out='dist/'+title+'.mp4';
await mkdir('dist',{recursive:true});
const ffmpeg=process.env.FFMPEG||'ffmpeg';
const music=process.env.ANTHEM_WAV||'assets/anthem.mp3';
const run=args=>new Promise((resolve,reject)=>{
  const p=spawn(ffmpeg,args,{stdio:'inherit',windowsHide:true});
  p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(Error('Encoder exit '+code)));
});
const filter=[
  '[1:a]afade=t=in:st=0:d=0.15,afade=t=out:st='+(seconds-1.04)+':d=1.01,volume=0.82[m]',
  '[2:a]pan=stereo|c0=c0|c1=c0,volume=0.94[s]',
  '[m][s]amix=inputs=2:duration=longest:normalize=0,volume=1.28,alimiter=limit=0.952:attack=5:release=95:level=disabled:latency=1[a]'
].join(';');
const vf='scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,'+
  'fade=t=in:st=0:d=0.17,fade=t=out:st='+(seconds-.59)+':d=0.57';
await run(['-y','-hide_banner','-loglevel','error','-stats','-framerate',String(fps),'-start_number','0','-i',base+'%04d.jpg',
  '-ss',String(72-seconds),'-i',music,'-ar','48000','-ac','1','-f','s16le','-i',base+'sound.raw',
  '-filter_complex',filter,'-vf',vf,'-map','0:v:0','-map','[a]','-map_metadata','-1',
  '-metadata','title='+title,'-metadata','artist=郡园电台','-metadata','album=长郡 · 放学后',
  '-metadata','comment=长郡中学校歌 · 器乐改编 | Salamander Grand Piano V3 by Alexander Holm (processed piano samples), CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ | https://github.com/sfzinstruments/SalamanderGrandPiano',
  '-t',String(seconds),'-c:v','libx264','-preset','fast','-threads','8','-crf',full?'17':'18','-fps_mode','cfr',
  '-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
  '-c:a','aac','-b:a','224k','-ar','48000','-movflags','+faststart',out]);
await run(['-hide_banner','-xerror','-loglevel','error','-i',out,'-f','null','-']);
console.log('Validated',out,Math.round((await stat(out)).size/1048576*100)/100,'MiB');
