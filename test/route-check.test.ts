import test from 'node:test';
import assert from 'node:assert/strict';

const {freshRoute}=await import(new URL('../scripts/route-check.mjs',import.meta.url).href);

test('smoke waits for new routes with a shared limit and never retries an authorization or app error',async()=>{
 const calls:string[]=[];
 const waits:number[]=[];
 const steps=[404,200,401,403,503,404,404,404];
 const probe=freshRoute(async (url:string,init:RequestInit)=>{
   calls.push(url);
   assert.equal(init.redirect,'error');
   assert.ok(init.signal instanceof AbortSignal);
   const status=steps.shift();
   return new Response(null,{status,headers:{'Content-Type':url==='app'?'application/json':'text/html; charset=utf-8'}});
 },async (ms:number)=>{waits.push(ms);},2);
 const options={redirect:'error'};
 for(const [path,status] of [['login',200],['auth',401],['foreign',403],['secret',503],['app',404],['late',404]]){
  assert.equal((await probe(path,options)).status,status);
 }
 assert.deepEqual(calls,['login','login','auth','foreign','secret','app','late','late']);
 assert.deepEqual(waits,[10000,10000]);
});
