import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
const {startLocal,configureLocal}=await import(new URL('../scripts/local.mjs',import.meta.url).href);
async function port(){
 const server=createServer();
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 const a=server.address();
 assert.ok(a&&typeof a==='object');
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 return a.port;
}
test('local loopback runs the production router with isolated storage and token', async()=>{
 const base=mkdtempSync(join(tmpdir(),'im-dot-'));
 const p=await port();
 const origin='http://127.0.0.1:'+p;
 let app=await startLocal({base,port:p});
 try{
  const key=join(base,'local','secrets.json');
  assert.equal(statSync(key).mode & 0o777,0o600);
  const {BRIDGE_TOKEN}=JSON.parse(readFileSync(key,'utf8'));
  assert.equal(configureLocal(base,origin).token,BRIDGE_TOKEN);
  assert.throws(()=>configureLocal(base,'https://other.example'));
  const headers={Authorization:'Bearer '+BRIDGE_TOKEN};
  assert.equal((await fetch(origin+'/api/status')).status,401);
  assert.equal((await fetch(origin+'/api/status',{headers:{...headers,Origin:'https://other.example'}})).status,403);
  const status=await (await fetch(origin+'/api/status',{headers})).json() as any;
  assert.equal(status.connected,false);
  assert.equal(status.callbackConfigured,false);
  const response=await fetch(origin+'/mcp',{headers:{...headers,Accept:'application/json, text/event-stream',
     'Content-Type':'application/json','MCP-Protocol-Version':'2025-03-26'},
    method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:2,method:'tools/list',params:{}})});
  assert.equal(response.status,200);
  assert.equal(((await response.json()) as any).result.tools.length,5);
  const version='2026-07-28';
  for(const [method,params] of [['server/discover',{}],['tools/call',{name:'wechat_status',arguments:{}}]] as const){
   const r=await fetch(origin+'/mcp',{method:'POST',headers:{...headers,Accept:'application/json, text/event-stream',
     'Content-Type':'application/json','MCP-Method':method,'MCP-Protocol-Version':version,...('name' in params?{'MCP-Name':params.name}:{})},
     body:JSON.stringify({jsonrpc:'2.0',id:1,method,params:{...params,_meta:{
      'io.modelcontextprotocol/protocolVersion':version,'io.modelcontextprotocol/clientInfo':{name:'im-dot-test',version:'1'},
      'io.modelcontextprotocol/clientCapabilities':{}
     }}})});
   assert.equal(r.status,200);
   const rpc=(await r.json()) as any;
   assert.ok(rpc.result&&!rpc.result.isError);
  }
  const redirect='https://chatgpt.com/connector_platform_oauth_redirect';
  const registration=await fetch(origin+'/oauth/register',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({redirect_uris:[redirect],client_name:'Fixture',token_endpoint_auth_method:'none'})});
  const {client_id}=await registration.json() as any;
  assert.ok(client_id);
  await app.close();
  app=await startLocal({base,port:p});
  const query=new URLSearchParams({response_type:'code',client_id,redirect_uri:redirect,resource:origin+'/mcp',
    scope:'weixin:bridge',code_challenge:'x'.repeat(43),code_challenge_method:'S256',state:'fixture-state'});
  const auth=await fetch(origin+'/oauth/authorize?'+query);
  assert.equal(auth.status,200,'client remains registered after restarting the service');
  assert.match(await auth.text(),/name="request_id"/);
 }finally{await app.close();rmSync(base,{recursive:true,force:true});}
});
test('proxy mode requires a fixed origin, advertises HTTPS and refuses the wrong Host',async()=>{
 const base=mkdtempSync(join(tmpdir(),'im-dot-'));
 const p=await port();
 const origin='https://private.example';
 await assert.rejects(startLocal({base,origin:'http://example.com'}));
 const app=await startLocal({base,origin,port:p});
 try{
  const path='http://127.0.0.1:'+p+'/.well-known/oauth-authorization-server';
  assert.equal((await fetch(path)).status,403);
  const {get}=await import('node:http');
  const issuer=await new Promise<string>((resolve,reject)=>{
   get(path,{headers:{Host:'private.example'}},res=>{
    let data='';res.on('data',c=>data+=c);res.on('end',()=>resolve(JSON.parse(data).issuer));
   }).on('error',reject);
  });
  assert.equal(issuer,origin);
 }finally{await app.close();rmSync(base,{recursive:true,force:true});}
});
