import assert from 'node:assert/strict';
import test from 'node:test';

// The imported module has no side effects. All command and network dependencies below are local doubles.
const script = new URL('../scripts/setup.mjs',import.meta.url);
const {setup,parseOrigin} = await import(script.href);
const origin = 'https://im-dot.mysub.workers.dev';
const account = {id:'a'.repeat(32),name:'Sandbox'};
const other = {id:'b'.repeat(32),name:'Other'};
const token = 'synthetic-do-not-log';
const domain = () => Response.json({success:true,result:{subdomain:'mysub'}});
const unused = () => Response.json({success:false,errors:[{code:10007}]},{status:404});

function fixture() {
  const commands:string[][] = [];
  const urls:string[] = [];
  const output:string[] = [];
  const prompts:string[] = [];
  const answers = [origin+'/', 'im-dot'];
  const responses = [domain,unused] as Array<() => Response>;
  const accounts = [account];
  const deps = {
    ask:async (prompt:string) => { prompts.push(prompt);return answers.shift() ?? ''; },
    log:(...args:string[])=>output.push(args.join(' ')),
    inspect:(args:string[])=>{
      commands.push(args);
      if(args.join(' ')==='whoami')return {loggedIn:true,accounts};
      assert.deepEqual(args,['auth','token']);
      return {type:'oauth',token};
    },
    run:(args:string[],id:string)=>{
      assert.equal(id,account.id);
      commands.push(args);
    },
    fetcher:async (url:string,init:RequestInit)=>{
      urls.push(url);
      assert.equal(init.method,'GET');
      assert.equal(init.redirect,'error');
      assert.equal(new Headers(init.headers).get('Authorization'),'Bearer '+token);
      assert.ok(init.signal instanceof AbortSignal);
      return responses.shift()!();
    },
    accountId:undefined as string | undefined,
  };
  return {deps,commands,urls,output,prompts,answers,responses,accounts};
}

test('setup accepts only canonical workers.dev root URLs and rejects normalization tricks',()=>{
  assert.deepEqual(parseOrigin(origin+'/'),{origin,name:'im-dot',subdomain:'mysub'});
  for(const value of [origin+'/mcp',origin+'?x',origin+'#abc',origin+':443',origin+'.invalid',origin+'/../',
    origin+'\\',origin.replace('https','http'),origin.replace('im-dot','abc@im-dot'),origin.replace('im-dot','-dot'),
    origin.replace('mysub','mysub-'),origin.replace('im-dot','v--im-dot'),origin.replace('mysub','a'.repeat(64)),
    origin.replace('im-dot','im-dot;touch'),origin.replace('im-dot','x.y'),origin.replace('mysub','%61')])
    assert.throws(()=>parseOrigin(value));
});

test('new installation verifies ownership and requires confirmation before configure then ship',async()=>{
  const f=fixture();
  f.accounts.push(other);
  f.deps.accountId=account.id;
  const run=f.deps.run;
  f.deps.run=(args,id)=>{
    assert.equal(f.prompts.length,2);
    assert.equal(f.urls.length,2);
    assert.match(f.output.join('\n'),/connectors\.api\.openai\.com/);
    assert.ok(f.output.join('\n').includes(origin));
    run(args,id);
  };
  await setup(f.deps);
  const base='https://api.cloudflare.com/client/v4/accounts/'+account.id+'/workers/';
  assert.deepEqual(f.urls,[base+'subdomain',base+'scripts/im-dot/deployments']);
  assert.deepEqual(f.commands,[['whoami'],['auth','token'],['configure','--','--origin',origin,'--callback-host','connectors.api.openai.com'],['ship']]);
  for(const hint of [origin+'/mcp','.local/secrets.json','npm run token:copy','OAuth','message.created'])
    assert.ok(f.output.join('\n').includes(hint));
  assert.ok(!JSON.stringify([f.output,f.prompts,f.commands,f.urls]).includes(token));
});

test('Enter proposes im-dot on the verified account, custom names and full URLs select the same target',async()=>{
  const custom = origin.replace('im-dot','my-bridge');
  for(const [input,name,expected] of [['','im-dot',origin],['my-bridge','my-bridge',custom],[custom+'/','my-bridge',custom]]){
    const f=fixture();
    f.answers.splice(0,2,input,name);
    await setup(f.deps);
    assert.ok(f.prompts[0].includes(origin));
    assert.ok(f.prompts[1].includes(name));
    assert.ok(f.urls[1].endsWith('/scripts/'+name+'/deployments'));
    assert.deepEqual(f.commands.slice(2),[['configure','--','--origin',expected,'--callback-host','connectors.api.openai.com'],['ship']]);
  }
});

test('an occupied default is never reused or automatically renamed',async()=>{
  const f=fixture();
  f.answers[0]='';
  f.responses[1]=()=>Response.json({success:true,result:{deployments:[]}});
  await assert.rejects(setup(f.deps),/npm run setup/);
  assert.equal(f.prompts.length,1);
  assert.deepEqual(f.commands,[['whoami'],['auth','token']]);
  assert.equal(f.urls.length,2);
});

test('unverified subdomains are not displayed as a default',async()=>{
  for(const subdomain of [undefined,null,'','-x','a--b','bad/name','x.example','\nprivate']){
    const f=fixture();
    f.responses[0]=()=>Response.json({success:true,result:{subdomain}});
    await assert.rejects(setup(f.deps));
    assert.equal(f.prompts.length,0);
    assert.equal(f.urls.length,1);
    assert.deepEqual(f.commands,[['whoami'],['auth','token']]);
  }
});

test('cancellation and invalid input do not write configuration or deploy',async()=>{
  for(const answer of ['', 'no','yes','other']){
    const f=fixture();f.answers.splice(0,2,'',answer);
    await setup(f.deps);
    assert.deepEqual(f.commands,[['whoami'],['auth','token']]);
  }
  for(const input of [origin+'/mcp','-bad','a--b','foo.bar','a/b','my name','worker@host','https://im-dot.other.workers.dev']){
    const f=fixture();f.answers[0]=input;
    await assert.rejects(setup(f.deps));
    assert.deepEqual(f.commands,[['whoami'],['auth','token']]);
    assert.equal(f.urls.length,1);
  }
});

test('missing, ambiguous or mismatched Cloudflare account stops before API requests',async()=>{
  for(const state of ['missing','ambiguous','mismatched']){
    const f=fixture();
    if(state==='missing')f.accounts.length=0;
    if(state==='ambiguous')f.accounts.push(other);
    if(state==='mismatched')f.deps.accountId=other.id;
    await assert.rejects(setup(f.deps));
    assert.deepEqual(f.commands,[['whoami']]);
    assert.equal(f.urls.length,0);
  }
});

test('existing Worker, wrong domain and inconclusive errors stop without exposing responses',async()=>{
  const failures=[
    [()=>Response.json({success:true,result:{subdomain:'wrong'}})],
    [domain,()=>Response.json({success:true,result:{deployments:[]}})],
    [domain,()=>Response.json({success:false,errors:[{code:10007}]},{status:403})],
    [domain,()=>Response.json({success:false,errors:[{code:999,message:token}]},{status:404})],
    [domain,()=>new Response(token,{status:404})],
    [domain,()=>{throw new Error(token);}],
  ];
  for(const responses of failures){
    const f=fixture();
    f.responses.splice(0,2,...responses);
    await assert.rejects(setup(f.deps),(error:Error)=>!error.message.includes(token));
    assert.equal(f.prompts.length,1);
    assert.deepEqual(f.commands,[['whoami'],['auth','token']]);
    assert.ok(!f.output.join('\n').includes(token));
  }
});

test('a failed configuration prevents ship and failed ship does not announce success',async()=>{
  for(const failed of ['configure','ship']){
    const f=fixture(),run=f.deps.run;
    f.deps.run=(args,id)=>{ run(args,id);if(args[0]===failed)throw Error('stopped'); };
    await assert.rejects(setup(f.deps),/stopped/);
    assert.equal(f.commands.at(-1)?.[0],failed);
    assert.ok(!f.output.join('\n').includes('npm run token:copy'));
  }
});
