// Read the public hostname after Pages accepts the upload. Edges may briefly
// return older assets. A mismatch retries only GETs and never triggers a deploy.
import {readFileSync, readdirSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
const dist=new URL('../dist/',import.meta.url);
const {homepage}=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
if(homepage!=='https://im-dot.pages.dev/')throw Error('Check the public Pages hostname first.');
const paths=['/','/zh/',...['assets','demo'].flatMap(dir=>
  readdirSync(new URL(dir+'/',dist)).map(file=>'/'+dir+'/'+file))];
const expected=paths.map(path=>[path,readFileSync(new URL(path.slice(1)+(path.endsWith('/')?'index.html':''),dist))]);
async function matches([path,content]){
  try{
    const r=await fetch(new URL(path,homepage),{redirect:'error',signal:AbortSignal.timeout(10000)});
    if(path.endsWith('.mp4')&&!r.headers.get('content-type')?.startsWith('video/mp4'))return false;
    return r.status===200&&content.equals(Buffer.from(await r.arrayBuffer()));
  }catch{return false;}
}
for(let attempt=0;attempt<6;attempt++){
  const checks=await Promise.all(expected.map(matches));
  const stale=paths.filter((_,i)=>!checks[i]);
  if(!stale.length){
    console.log('PASS production pages and assets match the local build');
    break;
  }
  console.warn('Awaiting public update',stale.join(', '));
  if(attempt===5)throw Error('Verify the production deployment before retrying. No automatic redeploy.');
  await delay(5000);
}
