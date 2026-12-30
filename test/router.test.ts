import test from 'node:test';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
const TOKEN='fixture-token-with-at-least-32-characters';
const ORIGIN='https://bridge.example.test';
const QR_CONTENT='https://weixin.qq.com/fixture?scan=abc&label=<script>never-html</script>';
// Bundle the actual production router with browser resolution, as Wrangler does.
// This specifically exercises qrcode's browser build inside workerd (no canvas).
const bundle=build({entryPoints:['src/index.ts'],bundle:true,write:false,format:'esm',platform:'browser',external:['cloudflare:workers','node:*']}).then(result=>result.outputFiles[0]!.text);
async function harness(runtime: Record<string,string>={}){
 let calls=0;
 const mf=new Miniflare(convertV4MiniflareOptions({
  modules:true,script:await bundle,compatibilityDate:'2026-10-30',compatibilityFlags:['nodejs_compat'],
  bindings:{BRIDGE_TOKEN:TOKEN,APP_ORIGIN:ORIGIN,EVENTS_DISCOVERY_ENABLED:'true',...runtime},
  durableObjects:{ACCOUNTS:{className:'WeixinAccount',useSQLite:true}},
  outboundService:async request=>{
   calls++;
   const url=new URL(request.url);
   assert.equal(url.origin,'https://ilinkai.weixin.qq.com');
   assert.equal(url.pathname,'/ilink/bot/get_bot_qrcode');
   return Response.json({qrcode:'fixture-qr',qrcode_img_content:QR_CONTENT});
  },
 }));
 const call=(path:string,headers:Record<string,string>={Authorization:'Bearer '+TOKEN,Origin:ORIGIN})=>mf.dispatchFetch(ORIGIN+path,{method:'POST',headers,body:'{}'});
 return {mf,call,calls:()=>calls};
}
test('production router generates a local SVG QR in workerd without canvas or external renderer',{timeout:10000},async()=>{
 const {mf,call,calls}=await harness();
 try{
  const response=await call('/api/login/start');assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const data=await response.json() as {qrDataUrl:string;qrcode_img_content:string};
  assert.equal(data.qrcode_img_content,QR_CONTENT);
  assert.match(data.qrDataUrl,/^data:image\/svg\+xml;base64,[A-Za-z0-9+/]+={0,2}$/);
  const svg=Buffer.from(data.qrDataUrl.split(',')[1]!,'base64').toString('utf8');
  assert.match(svg,/^<svg\b/);assert.match(svg,/<path\b/);assert.doesNotMatch(svg,/<script|<image|<foreignObject|fixture-qr|never-html/);
  const reopened=await call('/api/login/start');
  assert.equal(reopened.status,200);
  assert.deepEqual(await reopened.json(),data);
  assert.equal(calls(),1,'reopening must reuse the same pending QR and its original deadline');
 }finally{await mf.dispose();}
});
test('production setup page accepts only generated SVG data images and has valid inline script',{timeout:10000},async()=>{
 const {mf,calls}=await harness();
 try{
  const response=await mf.dispatchFetch(ORIGIN+'/');assert.equal(response.status,200);
  const html=await response.text();
  assert.match(response.headers.get('content-security-policy')??'',/img-src data:/);
  assert.match(html,/const qrPrefix='data:image\/svg\+xml;base64,'/);
  assert.match(html,/qr\.src=data\.qrDataUrl/);assert.doesNotMatch(html,/innerHTML|https:\/\/.*\.js/);
  const inline=html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(inline);new Script(inline);assert.equal(calls(),0);
 }finally{await mf.dispose();}
});
test('QR route rejects missing authentication and foreign origins before network I/O',{timeout:10000},async()=>{
 const {mf,call,calls}=await harness();
 try{
  assert.equal((await call('/api/login/start',{})).status,401);
  assert.equal((await call('/api/login/start',{Authorization:'Bearer '+TOKEN,Origin:'https://evil.example'})).status,403);
  assert.equal(calls(),0);
 }finally{await mf.dispose();}
});

test('callback onboarding records only hostname and time in authenticated admin status', {timeout:10000}, async()=>{
 const {mf,calls}=await harness();
 try{
  const status=()=>mf.dispatchFetch(ORIGIN+'/api/status',{headers:{Authorization:'Bearer '+TOKEN}});
  const initial=await (await status()).json() as Record<string,unknown>;assert.equal(initial.lastCallbackAttempt,null);assert.equal(initial.routerCodeRevision,'callback-diagnostics-v2');assert.equal(initial.accountCodeRevision,'message-diagnostics-v3');assert.equal(initial.diagnosticsAvailable,true);
  const signingSecret='whsec_'+Buffer.alloc(32,7).toString('base64');
  const meta={'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientInfo':{name:'fixture',version:'1'},'io.modelcontextprotocol/clientCapabilities':{}};
  const r=await mf.dispatchFetch(ORIGIN+'/mcp',{method:'POST',headers:{Authorization:'Bearer '+TOKEN,'Content-Type':'application/json',Accept:'application/json, text/event-stream','Mcp-Protocol-Version':'2026-07-28','Mcp-Method':'events/subscribe'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'events/subscribe',params:{_meta:meta,name:'message.created',arguments:{},delivery:{mode:'webhook',url:'https://callback.example.com/private-path?token=private-query',secret:signingSecret}}})});
  const response=await r.text();assert.match(response,/destination_not_allowed/);
  const text=await (await status()).text();const data=JSON.parse(text);
  assert.equal(data.lastCallbackAttempt.hostname,'callback.example.com');assert.ok(Number.isFinite(Date.parse(data.lastCallbackAttempt.at)));
  for(const value of [text,response]){assert.ok(!value.includes('private-path'));assert.ok(!value.includes('private-query'));assert.ok(!value.includes(signingSecret));}
  assert.equal(calls(),0,'Rejected callback must never be fetched');
  assert.equal((await mf.dispatchFetch(ORIGIN+'/api/status')).status,401);
 }finally{await mf.dispose();}
});

test('the dashboard defaults to Chinese and only accepts its fixed English language option', {timeout:10000}, async()=>{
 const {mf,calls}=await harness();
 try{
  const chinese=await (await mf.dispatchFetch(ORIGIN+'/')).text();
  assert.match(chinese,/<html lang="zh-CN">/);
  assert.match(chinese,/管理令牌相当于管理页的登录密码/);
  assert.match(chinese,/\.local\/secrets\.json<\/code>，复制 BRIDGE_TOKEN 的值/);
  assert.match(chinese,/别发给 Dot 或其他人/);
  assert.match(chinese,/href="\/\?lang=en" lang="en">English<\/a>/);
  const invalid=await (await mf.dispatchFetch(ORIGIN+'/?lang=%3Cscript%3Eunsafe-lang')).text();
  assert.match(invalid,/<html lang="zh-CN">/);
  assert.doesNotMatch(invalid,/unsafe-lang/);
  const response=await mf.dispatchFetch(ORIGIN+'/?lang=en');
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const html=await response.text();
  assert.match(html,/<html lang="en">/);
  assert.match(html,/Sign in to your dashboard/);
  assert.match(html,/password for this dashboard/);
  assert.match(html,/copy the value of BRIDGE_TOKEN/);
  assert.match(html,/Never share it with Dot or anyone else/);
  assert.match(html,/href="\/" lang="zh-CN">简体中文<\/a>/);
  assert.match(html,/\.local\/secrets\.json/);
  assert.match(html,/<code>npm run token:copy<\/code>/);
  assert.match(html,/<a href="https:\/\/chatgpt\.com\/plugins" target="_blank" rel="noreferrer">/);
  assert.match(html,/id="instruction">Use im-dot to subscribe to message\.created/);
  assert.ok(!html.includes(TOKEN));
  assert.equal((await mf.dispatchFetch(ORIGIN+'/api/status?lang=en')).status,401);
  assert.equal(calls(),0);
 }finally{await mf.dispose();}
});

test('local dashboard shows only local credentials guidance and hides cloud-only actions', {timeout:10000},async()=>{
 const {mf,calls}=await harness();
 try{
  for(const origin of ['http://localhost:8787','http://127.0.0.1:8787']){
   for(const language of ['', '?lang=en']){
    const response=await mf.dispatchFetch(origin+'/'+language);
    assert.equal(response.status,200);
    const html=await response.text();
    assert.match(html,language?/stable public HTTPS URL/:/稳定的公网 HTTPS 地址/);
    assert.match(html,/\.local\/local\/secrets\.json/);
    assert.match(html,/<code>npm run token:copy -- --local<\/code>/);
    assert.match(html,/id="connect"/);
    assert.match(html,/id="disconnect"/);
    assert.doesNotMatch(html,/id="(endpoint|instruction|revoke|events|oauth|expected|plugin|subscribe)"|chatgpt\.com\/plugins/);
    assert.ok(!html.includes(TOKEN));
    const inline=html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(inline);
    new Script(inline);
   }
   assert.equal((await mf.dispatchFetch(origin+'/api/status')).status,401);
  }
  const lookalike=await (await mf.dispatchFetch('https://localhost.example.test/?lang=en')).text();
  assert.match(lookalike,/id="endpoint"/);
  assert.doesNotMatch(lookalike,/\.local\/local\/secrets\.json/);
  assert.equal(calls(),0);
 }finally{await mf.dispose();}
});

test('self-hosted HTTPS keeps local token guidance and offers remote Dot setup', {timeout:10000},async()=>{
 const {mf,calls}=await harness({LOCAL_RUNTIME:'true'});
 try{
  const html=await (await mf.dispatchFetch(ORIGIN+'/?lang=en')).text();
  assert.match(html,/\.local\/local\/secrets\.json/);
  assert.match(html,/<code>npm run token:copy -- --local<\/code>/);
  assert.match(html,/id="endpoint"/);
  assert.match(html,/id="instruction"/);
  assert.doesNotMatch(html,/Local mode · WeChat inbox/);
  assert.equal(calls(),0);
 }finally{await mf.dispose();}
});

test('the dashboard guides one private round trip without treating API acceptance as delivery', {timeout:10000},async()=>{
 const {mf,calls}=await harness();
 try{
  for(const [address,en,local] of [
   [ORIGIN+'/',false,false],[ORIGIN+'/?lang=en',true,false],
   ['http://localhost:8787/',false,true],['http://127.0.0.1:8787/?lang=en',true,true],
  ] as const){
   const response=await mf.dispatchFetch(address);
   const html=await response.text();
   const [,nonce,script]=html.match(/<script nonce="([^"]+)">([\s\S]*?)<\/script>/)??[];
   assert.ok(nonce&&script);
   const policy=response.headers.get('content-security-policy')??'';
   assert.ok(policy.includes("script-src 'nonce-"+nonce+"'"));
   assert.ok(policy.includes("connect-src 'self'"));
   assert.doesNotMatch(html,/localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon/);
   assert.match(html,en?/cannot confirm delivery to your phone/:/无法证明手机已收到/);
   if(local)assert.doesNotMatch(html,/id="(phoneTest|copyMessage|sample|optional|copyInstruction|copyEndpoint)"/);
   else {
    assert.match(html,en?/id="message">Reply only with <strong id="sample"/:/id="message">只回复 <strong id="sample"/);
    assert.match(html,/<details id="optional"><summary>/);
   }

   // Exercise the real inline state transitions in CI without a browser dependency.
   // Only expose elements present in this route, so loopback cannot use cloud controls.
   const elements=Object.fromEntries(Array.from(html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g),([tag,id])=>[id,{
    hidden:tag.includes(' hidden'),open:false,dataset:{} as Record<string,string>,textContent:'',
    classList:{toggle(){},contains(){return false;}},setAttribute(){},removeAttribute(){},
   }]));
   const stageIds=Array.from(html.matchAll(/<details id="([^"]+)" class="stage">/g),m=>m[1]);
   assert.deepEqual(stageIds,local?['pair','check']:['pair','plugin','subscribe','check']);
   const display=new Script(script+'\n;display').runInNewContext({
    crypto,location:new URL(address),window:{addEventListener(){}},setInterval(){},clearTimeout(){},
    document:{
      getElementById:(id:string)=>elements[id],
      documentElement:{lang:en?'en':'zh-CN'},
      querySelectorAll:(selector:string)=>selector==='.stage'?stageIds.map(id=>elements[id!]):[],
    },
   });
   const state={connected:false,oauthConnected:false,activeSubscriptions:0,callbackConfigured:true,
    messageCounts:{pending:0,sending:0,sent:8,uncertain:0}};
   const step=(stage:string,target:string)=>{
    display(state);
    assert.equal(elements.jump.dataset.target,target);
    assert.equal(elements[stage].open,true);
    assert.equal(elements[target].hidden,false);
   };
   step('pair','connect');
   state.connected=true;
   if(local){step('check','refresh');continue;}
   step('plugin','copyEndpoint');
   assert.equal(elements.pair.open,false);
   state.oauthConnected=true;
   step('subscribe','copyInstruction');
   assert.equal(elements.plugin.open,false);
   assert.equal(elements.phoneTest.hidden,true);
   state.activeSubscriptions=1;
   step('check','copyMessage');
   assert.equal(elements.subscribe.open,false);
   assert.match(elements.detail.textContent,en?/exactly one reply with the correct code/:/只收到一条回复，代号是否正确/);
   assert.equal(elements.expected.textContent,elements.sample.textContent);
   assert.match(elements.sample.textContent,en?/^lime-\d{4}$/:/^青柠-\d{4}$/);
   assert.equal(elements.sent.textContent,'8');
   assert.equal(elements.manual.textContent,en?'Manual check':'请自行核对');
   elements.plugin.open=true;
   state.messageCounts.sent++;
   step('check','copyMessage');
   assert.equal(elements.plugin.open,true,'idle refresh preserves user disclosure');
   assert.equal(elements.manual.textContent,en?'Manual check':'请自行核对');
   state.messageCounts.uncertain++;
   step('check','warning');
   assert.equal(elements.copyMessage.hidden,true);
   assert.equal(elements.sendOnce.hidden,true);
   state.messageCounts.uncertain=0;
   state.activeSubscriptions=0;
   step('subscribe','copyInstruction');
   assert.equal(elements.phoneTest.hidden,true);
  }
  assert.equal(calls(),0);
 }finally{await mf.dispose();}
});

test('Cloudflare template binds OAuth and management to the production Worker URL only',async()=>{
 const {mf,calls}=await harness({APP_ORIGIN:'workers.dev',CALLBACK_HOSTS:'connectors.api.openai.com'});
 try {
  for(const target of ['https://im-dot.acme.workers.dev','https://new-name.example.workers.dev']){
   const html=await (await mf.dispatchFetch(target+'/?lang=en')).text();
   assert.match(html,/saved during Cloudflare setup/);
   assert.doesNotMatch(html,/\.local\/|npm run token:copy/);
   const headers={'X-Forwarded-Host':'example.invalid','X-Forwarded-Proto':'http'};
   const meta=await mf.dispatchFetch(target+'/.well-known/oauth-authorization-server',{headers});
   assert.equal((await meta.json() as {issuer:string}).issuer,target);
   const resource=await mf.dispatchFetch(target+'/.well-known/oauth-protected-resource/mcp');
   assert.equal((await resource.json() as {resource:string}).resource,target+'/mcp');
   const status=(origin:string,key?:string)=>mf.dispatchFetch(target+'/api/status',{headers:{Origin:origin,...(key?{Authorization:'Bearer '+key}:{})}});
   assert.equal((await status(target)).status,401);
   assert.equal((await status(ORIGIN,TOKEN)).status,403);
   const ok=await status(target,TOKEN);
   assert.equal(ok.status,200);
   assert.equal((await ok.json() as {callbackConfigured:boolean}).callbackConfigured,true);
  }
  for(const bad of [ORIGIN,'https://im-dot.acme.workers.dev.invalid','https://v--im-dot.acme.workers.dev',
   'https://im-dot.acme.workers.dev:8443','https://a.b.c.workers.dev','http://im-dot.acme.workers.dev','https://-im.acme.workers.dev']){
   assert.equal((await mf.dispatchFetch(bad+'/')).status,403,bad);
   assert.equal((await mf.dispatchFetch(bad+'/api/status',{headers:{Authorization:'Bearer '+TOKEN}})).status,403,bad);
  }
  assert.equal(calls(),0);
 }finally{await mf.dispose();}
});

test('Deploy button without a strong management secret does not accept logins or serve OAuth',async()=>{
 for(const secret of ['', 'too-short']){
  const {mf,calls}=await harness({APP_ORIGIN:'workers.dev',BRIDGE_TOKEN:secret});
  try{
   for(const route of ['/','/api/status','/mcp','/oauth/register']){
    const res=await mf.dispatchFetch('https://demo.user.workers.dev'+route);
    assert.equal(res.status,503);
    assert.match(await res.text(),/BRIDGE_TOKEN/);
   }
   assert.equal(calls(),0);
  }finally{await mf.dispose();}
 }
});
