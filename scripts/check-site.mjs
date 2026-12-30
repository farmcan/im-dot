// Offline release checks shared by CI and Pages. No production credentials needed.
import assert from 'node:assert/strict';
import {readdirSync, readFileSync, existsSync, lstatSync} from 'node:fs';
import {join, dirname, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFileSync(join(root,file),'utf8');
const {homepage,repository,version}=JSON.parse(read('package.json'));
const repo=repository.url.replace(/^git\+/,'').replace(/\.git$/,'');
const assets=['404.html','_headers','index.html','zh/index.html',
  'assets/mark.svg','assets/orbit.svg','assets/flow.svg','assets/ui.js','assets/style.css'];
const staged=readdirSync(join(root,'dist'),{recursive:true}).filter(name=>{
  const entry=lstatSync(join(root,'dist',name));
  assert.ok(entry.isFile()||entry.isDirectory(),'Unexpected asset type');
  return entry.isFile();
}).map(n=>n.replaceAll('\\','/'));
assert.deepEqual(staged.sort(),assets.sort(),'Check the Pages upload list');
for(const name of assets){
  const content=read('dist/'+name);
  assert.doesNotMatch(content,/\.workers\.dev|BRIDGE_TOKEN|\.local\/|\/Users\/|BEGIN [A-Z ]*PRIVATE KEY/i,name);
}
for(const [file,lang,other] of [['index.html','en','/zh/'],['zh/index.html','zh-CN','/']]){
  const html=read('dist/'+file);
  for(const expected of ['lang="'+lang+'"','href="'+other+'"','v'+version,repository.url.slice(4),
    'npm run setup','data-mode="setup"','data-mode="local"','id="copy"','id="local"','id="setup"'])
    assert.ok(html.includes(expected),file+' missing '+expected);
  for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(link.startsWith('#'))assert.ok(html.includes('id="'+link.slice(1)+'"'));
    else if(link.startsWith(repo+'/blob/main/'))assert.ok(existsSync(join(root,link.slice((repo+'/blob/main/').length))),link);
    else assert.ok([repo,homepage,homepage+'zh/','/','/zh/'].includes(link)||assets.includes(link.slice(1)),link);
  }
  assert.doesNotMatch(html,/<form\b|<script(?! defer src="\/assets\/ui\.js")/);
}
for(const path of [...readdirSync(root).filter(f=>f.endsWith('.md')),...readdirSync(join(root,'docs')).filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)]){
  const body=read(path);
  if(path==='README.md'||path==='README.zh-CN.md'){
    for(const expected of ['npm run setup','npm run local',homepage,'docs/local.md','site/assets/flow.svg'])
      assert.ok(body.includes(expected),path+' missing '+expected);
  }
  for(const [,link] of body.matchAll(/\]\(([^)]+)\)/g)){
    if(link.startsWith('https://')||link.startsWith('http://')||link.startsWith('#'))continue;
    const target=resolve(root,dirname(path),link.split('#')[0]);
    assert.ok(!relative(root,target).startsWith('..') && existsSync(target),path+' → '+link);
  }
}
console.log('PASS English and Chinese setup, public asset allowlist and cross-links');
