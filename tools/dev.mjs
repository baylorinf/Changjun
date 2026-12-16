import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {pack} from './build.mjs';

const port=Number(process.env.PORT||1904);
let pending=null;
const server=http.createServer(async (req,res)=>{
  if(!['/','/index.html'].includes(req.url)){res.writeHead(404);res.end();return}
  try{
    const target=await (pending??=pack({dev:true}).finally(()=>pending=null));
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(await readFile(target));
  }catch(error){res.writeHead(500);res.end(String(error))}
});
server.listen(port,'127.0.0.1',()=>console.log('郡园  http://127.0.0.1:'+port+'/'));
