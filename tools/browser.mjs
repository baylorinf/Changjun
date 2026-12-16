import {chromium} from 'playwright-core';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export async function launch({width=1280,height=720,scale=1,quiet=false}={}){
  const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p));
  const native=process.env.GPU!=='0';
  const browser=await chromium.launch({executablePath,headless:true,args:[
    '--disable-features=Vulkan','--ignore-gpu-blocklist','--enable-gpu','--force_high_performance_gpu',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding',
    ...(native?(process.platform==='win32'?['--use-angle=d3d11']:[]):['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  ]});
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale});
  const errors=[];
  page.on('console',m=>{
    if(m.type()==='error')errors.push(m.text());
    if(!quiet&&(m.type()!=='warning'||/shader/i.test(m.text())))console.log(m.type(),m.text().slice(0,1700))
  });
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
  async function open(file,query='?manual'){
    await page.goto(pathToFileURL(file).href+query,{timeout:180000});
    await page.waitForFunction(()=>window.ready||window.failed,undefined,{timeout:150000});
    const err=await page.evaluate(()=>window.failed);
    if(err)throw Error(err);
  }
  return {browser,page,open,errors};
}
