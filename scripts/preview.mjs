// Serve a built release from this worktree on loopback only.
import {createServer} from 'node:http';
import {readFile,realpath,stat} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {spawn} from 'node:child_process';
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.ico':'image/x-icon','.pdf':'application/pdf','.mp4':'video/mp4'};
export async function preview(){
  const root=await realpath(fileURLToPath(new URL('../build/',import.meta.url)));
  const release=JSON.parse(await readFile(resolve(root,'release.json'),'utf8'));
  const server=createServer(async(req,res)=>{
    try{
      if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
      const url=new URL(req.url,'http://127.0.0.1');
      if(req.headers.host!=='127.0.0.1:'+server.address().port)return res.writeHead(403).end();
      const file=await realpath(resolve(root,'.'+decodeURIComponent(url.pathname).replace(/\/$/,'/index.html')));
      if(!file.startsWith(root+sep)||!(await stat(file)).isFile())return res.writeHead(404).end();
      const data=await readFile(file);
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':data.length});
      res.end(req.method==='GET'?data:undefined);
    }catch{res.writeHead(404).end();}
  });
  await new Promise((done,fail)=>server.once('error',fail).listen(0,'127.0.0.1',done));
  const base='http://127.0.0.1:'+server.address().port+'/';
  return {server,base,release};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {release,base}=await preview();
  console.log('Railway Anatomy', release.version,release.build,'\n'+base+'\nPress Control-C to stop the preview.');
  if(process.platform==='darwin'&&process.argv.includes('--open'))spawn('/usr/bin/open',[base],{stdio:'ignore'});
}
