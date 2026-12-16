import {build} from 'esbuild';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=fileURLToPath(new URL('../',import.meta.url));
export async function bundle(entry,dev=false) {
  const result=await build({entryPoints:[path.resolve(project,entry)],target:'es2022',loader:{'.mp3':'dataurl','.svg':'dataurl'},
    define:{__DEV__:String(dev)},charset:'utf8',bundle:true,format:'iife',write:false,minify:!dev,legalComments:'eof'});
  return result.outputFiles[0].text.replaceAll('</script','<\\/script');
}
export async function pack({dev=false,filename,entry='src/main.js',shell='src/template.html'}={}){
  const out=path.resolve(project,filename||(dev?'.work/dev/play.html':'dist/长郡放学后.html'));
  const [html,js,license]=await Promise.all([
    readFile(path.resolve(project,shell),'utf8'),bundle(entry,dev),
    readFile(path.resolve(project,'node_modules/three/LICENSE'),'utf8')
  ]);
  if(!html.includes('<!-- engine -->'))throw new Error('missing script anchor');
  const credits='<!--\nThree.js\n'+license.trim()+'\n-->\n';
  const page=html.replace('<!-- engine -->',()=>credits+'<script>'+js+'</script>');
  await mkdir(path.dirname(out),{recursive:true});
  await writeFile(out,page);
  console.log('Built '+out+' · '+(Buffer.byteLength(page)/1048576).toFixed(2)+' MiB');
  return out;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await pack({dev:process.argv.includes('--dev')});
