// Local mode uses the same router and SQLite Durable Objects as the Worker.
// Only the HTTP adapter below may face a reverse proxy. Never expose dev tooling.
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {lstatSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {build} from 'esbuild';
import {Miniflare, convertV4MiniflareOptions} from 'miniflare';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>JSON.parse(readFileSync(path,'utf8'));
function privateDir(path){
  if(!lstatSync(path,{throwIfNoEntry:false})) mkdirSync(path,{mode:0o700});
  const info=lstatSync(path);
  if(!info.isDirectory() || (info.mode & 0o077)) throw Error('Expected a private directory (0700).');
}
export function configureLocal(base,origin){
  const dir=resolve(base,'local');
  privateDir(base);
  privateDir(dir);
  const file=resolve(dir,'secrets.json');
  if(!lstatSync(file,{throwIfNoEntry:false})){
    writeFileSync(file,JSON.stringify({origin,BRIDGE_TOKEN:randomBytes(32).toString('hex')})+'\n',{mode:0o600,flag:'wx'});
  }
  const info=lstatSync(file);
  if(!info.isFile() || info.nlink!==1 || (info.mode & 0o777)!==0o600) throw Error('Check local secrets (0600).');
  const local=read(file);
  if(local.origin!==origin || !/^[a-f0-9]{64}$/.test(local.BRIDGE_TOKEN))
    throw Error('Local identity mismatch. Keep the original origin or use a separate checkout.');
  return {dir,token:local.BRIDGE_TOKEN};
}

export async function startLocal({port=8787, origin, base=resolve(root,'.local')}={}){
  if(!Number.isInteger(port)||port<1||port>65535) throw Error('Invalid port.');
  if(origin!==undefined && !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(origin))
    throw Error('Use a stable HTTPS origin you control, without path or trailing slash.');
  const appOrigin=origin??'http://127.0.0.1:'+port;
  const host=new URL(appOrigin).host;
  const config=read(resolve(root,'wrangler.jsonc'));
  const {token,dir}=configureLocal(base,appOrigin);
  const {outputFiles}=await build({entryPoints:[resolve(root,config.main)],bundle:true,write:false,
    format:'esm',platform:'browser',external:['cloudflare:workers','node:*']});
  privateDir(resolve(dir,'objects'));
  const runtime=convertV4MiniflareOptions({
    host:'127.0.0.1',modules:true,script:outputFiles[0].text,
    compatibilityDate:config.compatibility_date,compatibilityFlags:config.compatibility_flags,
    durableObjects:Object.fromEntries(config.durable_objects.bindings.map(b=>[b.name,{className:b.class_name,useSQLite:true}])),
    bindings:{...config.vars,LOCAL_RUNTIME:'true',BRIDGE_TOKEN:token,APP_ORIGIN:appOrigin,
      EVENTS_DISCOVERY_ENABLED:String(!!origin),CALLBACK_HOSTS:origin?'connectors.api.openai.com':''},
  });
  const mf=new Miniflare({...runtime,logRequests:false,resourcePersistencePath:resolve(dir,'objects')});
  const server=createServer(async(req,res)=>{
    const reject=code=>{res.writeHead(code,{'Cache-Control':'no-store'});res.end();};
    try{
      if(req.headers.host!==host || !/^\/(?![\/\\])/.test(req.url)) return reject(403);
      if(req.method!=='GET'&&req.method!=='POST')return reject(405);
      const url=new URL(req.url,appOrigin);
      if(url.origin!==appOrigin)return reject(403);
      const headers={};
      for(const key of ['accept','authorization','content-type','cookie','origin','referer','sec-fetch-site','accept-language','mcp-method','mcp-protocol-version','mcp-name','mcp-session-id'])
        if(req.headers[key])headers[key]=req.headers[key];
      const data=[];let length=0;
      for await(const chunk of req){
        length+=chunk.length;
        if(length>65536)return reject(413);
        data.push(chunk);
      }
      const response=await mf.dispatchFetch(url.href,{method:req.method,headers,redirect:'manual',
        body:req.method==='POST'?Buffer.concat(data):undefined});
      const out=Object.fromEntries(response.headers);
      delete out['transfer-encoding'];
      delete out['content-encoding'];
      const body=Buffer.from(await response.arrayBuffer());
      out['content-length']=String(body.length);
      res.writeHead(response.status,out);res.end(body);
    }catch{if(!res.headersSent)reject(502);else res.destroy();}
  });
  try{
    await mf.ready;
    await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));
  }catch(error){await mf.dispose();throw error;}
  return {appOrigin,async close(){server.close();server.closeAllConnections();await mf.dispose();}};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  process.umask(0o077);
  const {values}=parseArgs({options:{port:{type:'string'},origin:{type:'string'}}});
  const app=await startLocal({port:Number(values.port??8787),origin:values.origin});
  console.log('im-dot  '+app.appOrigin+'  ·  .local/local/secrets.json  ·  macOS: npm run token:copy -- --local');
  console.log(values.origin?'Bring your own HTTPS proxy. Do not expose the development runtime.':
    'Loopback only. Remote Dot events are disabled. / 仅本机可访问，未启用远端订阅。');
  for(const signal of ['SIGTERM','SIGINT'])process.once(signal,async()=>{await app.close();process.exit(0);});
}
