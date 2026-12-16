// Render at fixed 60 Hz simulation, regardless of the recording machine's GPU.
import {mkdir,writeFile} from 'node:fs/promises';
import {launch} from '../browser.mjs';
import {pack,bundle} from '../build.mjs';

const args=process.argv.slice(2),take=args[0]||'walk';
if(!['walk','trailer','dorm'].includes(take))throw Error('Choose walk, trailer or dorm');
const seconds={walk:45,trailer:72,dorm:27}[take],fps=30,total=fps*seconds;
const full=args.includes('--full'),fast=args.includes('--trace');
const from=+(args.find(s=>s.startsWith('--from='))?.slice(7)??0);
const to=+(args.find(s=>s.startsWith('--to='))?.slice(5)??total);
const stride=+(args.find(s=>s.startsWith('--stride='))?.slice(9)??(full?1:15));
const root='.work/reel/'+take,dir=root+(full?'/frames':'/proof');
await mkdir(dir,{recursive:true});
const filename=await pack({dev:true,filename:root+'/record.html'});
const source=await bundle('tools/reel/simulate.js',true);
const {page,open,browser,errors}=await launch({width:full?1920:896,height:full?1080:504});
const begin=performance.now();
const elapsed=()=>((performance.now()-begin)/1000).toFixed(1);
try{
  await open(filename);
  await page.addScriptTag({content:source});
  const info=await page.evaluate(config=>window.prepareRecording(config),{take,total,fps,seconds,full});
  console.log('Ready',elapsed(),info);
  let i=0,n=0;
  while(i<total){
    const stop=Math.min(total,i+(fast?total:full?6:90));
    const frames=await page.evaluate(c=>window.nextFrames(c),{stop,stride,from,to,fast});
    await Promise.all(frames.map(([id,b64])=>writeFile(dir+'/'+('0000'+id).slice(-4)+'.jpg',Buffer.from(b64,'base64'))));
    n+=frames.length;i=stop;
    if(i%(fps*3)===0||i===total)console.log(take,(i/fps).toFixed(2),elapsed()+'s',n);
  }
  const {samples,sound,...report}=await page.evaluate(()=>window.recordingReport());
  await writeFile(dir+'/report.json',JSON.stringify({...report,errors,samples},null,1));
  await writeFile(dir+'/sound.raw',Buffer.from(sound,'base64'));
  console.log('Peak',report.peak,'issues',report.issues?.slice(0,10),'errors',errors.length);
  if(errors.length||report.issues?.length&&full)throw Error('Review '+dir+'/report.json before encoding.');
}finally{await browser.close()}
