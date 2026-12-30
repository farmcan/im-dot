import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
const bundle=build({entryPoints:['test/fixtures/worker.ts'],bundle:true,write:false,format:'esm',platform:'browser',external:['cloudflare:workers','node:*']}).then(result=>result.outputFiles[0]!.text);
function deferred<T>(){let resolve!:(value:T)=>void;const promise=new Promise<T>(r=>resolve=r);return {promise,resolve};}
const message=(id:string,owner='owner')=>({message_id:id,from_user_id:owner,message_type:1,context_token:'ctx',item_list:[{type:1,text_item:{text:'hello'}}]});
const picture=(id:string)=>({...message(id),item_list:[{type:2,image_item:{media:{encrypt_query_param:'fixture'}}}]});
async function harness(outbound:(request:Request)=>Promise<Response>){
 const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script:await bundle,compatibilityDate:'2026-10-30',compatibilityFlags:['nodejs_compat'],durableObjects:{ACCOUNTS:{className:'TestAccount',useSQLite:true}},outboundService:outbound}));
 const call=async(path:string,body?:unknown)=>{const response=await mf.dispatchFetch('https://fixture.test'+path,{method:body===undefined?'GET':'POST',...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:response.status,data:await response.json() as Record<string,unknown>};};
 return {mf,call};
}
test('Durable Object: owner filtering, durable deduplication, duplicate reply suppression',{timeout:10000},async()=>{
 let sends=0;
 const {mf,call}=await harness(async request=>{
  const path=new URL(request.url).pathname;
  if(path.endsWith('/getupdates'))return Response.json({msgs:[message('1'),message('1'),message('2','outsider')],get_updates_buf:'next'});
  if(path.endsWith('/sendmessage')){sends++;return Response.json({ret:0,message_id:'sent-1'});}
  throw new Error('Unexpected outbound: '+path);
 });
 try{
  assert.equal((await call('/seed')).status,200);assert.equal((await call('/poll')).status,200);await call('/poll');
  const received=await call('/receive');assert.deepEqual(received.data.messages,[{messageId:'1',senderId:'owner',text:'hello'}]);
  assert.equal((await call('/reply',{id:'1',text:'answer'})).data.status,'sent');
  assert.equal((await call('/reply',{id:'1',text:'answer'})).data.duplicateSuppressed,true);
  assert.equal((await call('/reply',{id:'1',text:'different'})).status,409);
  assert.equal(sends,1);
 }finally{await mf.dispose();}
});
test('Durable Object: upstream send failure persists uncertain state and prevents retry',{timeout:10000},async()=>{
 let sends=0;
 const {mf,call}=await harness(async request=>{
  if(new URL(request.url).pathname.endsWith('/getupdates'))return Response.json({msgs:[message('1')]});
  sends++;return new Response('gateway failed',{status:502});
 });
 try{
  await call('/seed');await call('/poll');
  assert.equal((await call('/reply',{id:'1',text:'answer'})).data.status,'outcome_unknown');
  assert.equal((await call('/reply',{id:'1',text:'answer'})).data.retryAllowed,false);assert.equal(sends,1);
  const inspection=await call('/inspect');assert.equal((inspection.data.rows as Array<{state:string}>)[0]?.state,'uncertain');
 }finally{await mf.dispose();}
});
test('stale attachment requests cannot reset an unrelated in-flight send',{timeout:10000},async()=>{
 const started=deferred<void>(),release=deferred<Response>();
 let sends=0;
 const {mf,call}=await harness(async request=>{
  if(new URL(request.url).pathname.endsWith('/getupdates'))return Response.json({msgs:[message('1'),picture('2')]});
  sends++;started.resolve();return release.promise;
 });
 try{
  await call('/seed');await call('/poll');
  const sending=call('/reply',{id:'1',text:'answer'});await started.promise;
  for(const [path,id] of [['/read-stale','2'],['/reply-stale','2'],['/read-stale','absent']]){
   assert.equal((await call(path,{id})).status,409);
  }
  release.resolve(Response.json({ret:0}));
  assert.equal((await sending).data.status,'sent');
  assert.equal(sends,1);
  assert.deepEqual((await call('/diagnostics')).data.messageCounts,{sent:1,uncertain:0,pending:1,sending:0});
 }finally{release.resolve(Response.json({}));await mf.dispose();}
});
test('interrupted send retains its non-retryable state without private payload after grant replacement',{timeout:10000},async()=>{
 const started=deferred<void>(),release=deferred<Response>();
 let sends=0;
 const {mf,call}=await harness(async request=>{
  if(new URL(request.url).pathname.endsWith('/getupdates'))return Response.json({msgs:[picture('1')]});
  sends++;started.resolve();return release.promise;
 });
 try{
  await call('/seed');await call('/poll');
  const sending=call('/reply',{id:'1',text:'answer'});await started.promise;
  await call('/rotate-grant');
  release.resolve(Response.json({ret:0}));
  assert.equal((await sending).data.status,'outcome_unknown');
  assert.deepEqual((await call('/privacy')).data,{refs:0,rows:[{state:'uncertain',bodyLength:0,contextLength:0}]});
  assert.equal((await call('/reply',{id:'1',text:'answer'})).data.retryAllowed,false);
  assert.equal(sends,1);
 }finally{release.resolve(Response.json({}));await mf.dispose();}
});
test('expired messages cannot be read or sent and cleanup survives upstream failure',{timeout:10000},async()=>{
 let requests=0;
 const {mf,call}=await harness(async()=>++requests===1?Response.json({msgs:[picture('1')]}):new Response(null,{status:502}));
 try{
  await call('/seed');await call('/poll');await call('/expired');
  assert.deepEqual((await call('/receive')).data.messages,[]);
  assert.equal((await call('/reply',{id:'1',text:'late'})).status,409);
  assert.equal(requests,1);
  await call('/poll');
  assert.equal((await call('/status')).data.lastError,'http_error');
  assert.deepEqual((await call('/privacy')).data,{refs:0,rows:[]});
 }finally{await mf.dispose();}
});
for(const error of [{ret:-14},{ret:-1,errcode:-14}])test('session pause and recovery '+JSON.stringify(error),{timeout:10000},async()=>{
 let requests=0;
 const {mf,call}=await harness(async()=>{
  requests++;
  if(requests===1)return Response.json({msgs:[picture('1')]});
  if(requests===2)return Response.json(error);
  return Response.json({msgs:[message('2')]});
 });
 try{
  await call('/seed');await call('/poll');await call('/close-to-expiry');
  const now=Date.now();
  const next=(await call('/poll')).data.next as number;
  const state=(await call('/status')).data;
  assert.equal(state.connected,true);
  assert.equal(state.lastError,'api_-14');
  const until=state.pausedUntil as number;
  assert.ok(Math.abs(until-now-3_600_000)<5000);
  assert.ok(Math.abs(next-now-1_800_000)<5000);
  assert.equal((await call('/reply',{id:'1',text:'paused'})).status,409);
  await call('/expired');
  assert.equal((await call('/poll')).data.next,until);
  assert.deepEqual((await call('/privacy')).data,{refs:0,rows:[]});
  assert.equal(requests,2);
  await call('/end-pause');await call('/poll');
  const resumed=(await call('/status')).data;
  assert.equal(requests,3);
  assert.equal(resumed.pausedUntil,null);assert.equal(resumed.lastError,null);
  assert.deepEqual((await call('/receive')).data.messages,[{messageId:'2',senderId:'owner',text:'hello'}]);
 }finally{await mf.dispose();}
});
test('Durable Object: disconnect during long poll cannot resurrect account or messages',{timeout:10000},async()=>{
 const started=deferred<void>(),release=deferred<Response>();
 const {mf,call}=await harness(async()=>{started.resolve();return release.promise;});
 try{
  await call('/seed');const poll=call('/poll');await started.promise;
  await call('/disconnect');release.resolve(Response.json({msgs:[message('late')],get_updates_buf:'late'}));await poll;
  const state=(await call('/inspect')).data;assert.equal(state.binding,false);assert.equal(state.alarm,null);assert.deepEqual(state.rows,[]);
 }finally{release.resolve(Response.json({}));await mf.dispose();}
});
test('Durable Object: disconnect during login cannot restore pending binding',{timeout:10000},async()=>{
 const started=deferred<void>(),release=deferred<Response>();
 const {mf,call}=await harness(async()=>{started.resolve();return release.promise;});
 try{
  const login=call('/start');await started.promise;await call('/disconnect');
  release.resolve(Response.json({qrcode:'late',qrcode_img_content:'qr-content'}));assert.equal((await login).status,409);
  const state=(await call('/inspect')).data;assert.equal(state.binding,false);assert.equal(state.login,false);
 }finally{release.resolve(Response.json({}));await mf.dispose();}
});
test('Durable Object: disconnect during send reports unknown outcome and does not recreate rows',{timeout:10000},async()=>{
 const started=deferred<void>(),release=deferred<Response>();
 const {mf,call}=await harness(async request=>{
  if(new URL(request.url).pathname.endsWith('/getupdates'))return Response.json({msgs:[message('1')]});
  started.resolve();return release.promise;
 });
 try{
  await call('/seed');await call('/poll');const sending=call('/reply',{id:'1',text:'answer'});await started.promise;
  await call('/disconnect');release.resolve(Response.json({ret:0,message_id:'sent'}));
  assert.equal((await sending).data.status,'outcome_unknown');
  const state=(await call('/inspect')).data;assert.equal(state.binding,false);assert.deepEqual(state.rows,[]);
 }finally{release.resolve(Response.json({}));await mf.dispose();}
});

test('admin diagnostics count filtering and message states without retaining message content',{timeout:10000},async()=>{
 let empty=false;
 const {mf,call}=await harness(async()=>Response.json({msgs:empty?[]:[
  message('1'),message('1'),{...message('type'),message_type:2},message('owner-filter','outside-user'),
  {...message('missing-id'),message_id:''},{...message('missing-context'),context_token:''},
  {...message('no-text'),item_list:[{type:1,text_item:{text:'   '}}]}
 ]}));
 try{
  await call('/seed');await call('/poll');
  const first=(await call('/diagnostics')).data;
  assert.deepEqual(first.messageCounts,{pending:1,sending:0,sent:0,uncertain:0});
  const batch=first.lastNonEmptyBatch as Record<string,unknown>;
  assert.deepEqual(batch.skipped,{type:1,owner:1,id:1,context:1,no_text:1,invalid:0});
  assert.equal(batch.total,7);assert.equal(batch.accepted,2);assert.equal(batch.inserted,1);assert.equal(batch.duplicates,1);
  const serialized=JSON.stringify(first);for(const privateValue of ['hello','outside-user','fixture-token','context_token','missing-context'])assert.ok(!serialized.includes(privateValue));
  empty=true;await call('/poll');assert.deepEqual((await call('/diagnostics')).data.lastNonEmptyBatch,batch);
 }finally{await mf.dispose();}
});

test('mixed batches isolate malformed entries, retaining valid owner text and advancing the cursor',{timeout:10000},async()=>{
 const cursors:string[]=[];
 const {mf,call}=await harness(async request=>{
  cursors.push((await request.json() as {get_updates_buf:string}).get_updates_buf);
  return Response.json({get_updates_buf:'next',msgs:cursors.length>1?[]:[
   {...message('foreign','other'),context_token:null},
   {...message('bad'),context_token:null},
   {...message('group'),group_id:'group',item_list:null},
   {...message('good'),session_id:null,item_list:[null,...message('good').item_list]},
  ]});
 });
 try{
  await call('/seed');await call('/poll');await call('/poll');
  assert.deepEqual(cursors,['','next']);
  assert.deepEqual((await call('/receive')).data.messages,[{messageId:'good',senderId:'owner',text:'hello'}]);
  const batch=(await call('/diagnostics')).data.lastNonEmptyBatch as Record<string,unknown>;
  assert.equal(batch.total,4);
  assert.deepEqual(batch.skipped,{type:1,owner:1,id:0,context:0,no_text:0,invalid:1});
 }finally{await mf.dispose();}
});

test('unavailable media keeps a single reply target without leaking descriptors or taking a valid index',{timeout:10000},async()=>{
 const media={encrypt_query_param:'private-cdn',aes_key:'AQEBAQEBAQEBAQEBAQEBAQ=='};
 const video={type:5,video_item:{video_size:4194304,media}};
 const invalid={type:2,image_item:{media:{...media,aes_key:'invalid-key'}}};
 const image={type:2,image_item:{media}};
 const replies:unknown[]=[];
 const {mf,call}=await harness(async request=>{
  const path=new URL(request.url).pathname;
  if(path.endsWith('/getupdates'))return Response.json({msgs:[
   {...message('video'),item_list:[video]},
   {...message('mixed'),item_list:[invalid,image,...message('mixed').item_list]},
   {...message('foreign','other'),item_list:[video]}
  ]});
  if(path.endsWith('/sendmessage')){
   replies.push((await request.json() as {msg:unknown}).msg);
   return Response.json({ret:0});
  }
  throw new Error('Unexpected outbound');
 });
 try{
  await call('/seed');await call('/poll');await call('/poll');
  const rows=(await call('/receive')).data.messages as {messageId:string}[];
  assert.equal(rows.length,2);
  assert.deepEqual(rows.find(r=>r.messageId==='video'),{messageId:'video',senderId:'owner',text:'[视频不可用，超过 3 MiB 上限]'});
  assert.deepEqual(rows.find(r=>r.messageId==='mixed'),{messageId:'mixed',senderId:'owner',
   text:'[image 0] [图片不可用，附件信息无效] hello',attachments:[{kind:'image',index:0}]});
  assert.equal((await call('/reply',{id:'video',text:'请发小一些的视频'})).data.status,'sent');
  assert.equal(replies.length,1);
  assert.equal((replies[0] as {to_user_id:string}).to_user_id,'owner');
  assert.equal((replies[0] as {context_token:string}).context_token,'ctx');
 }finally{await mf.dispose();}
});
