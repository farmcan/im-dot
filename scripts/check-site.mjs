// Offline release checks shared by CI and Pages. No production credentials needed.
import assert from 'node:assert/strict';
import {readdirSync, readFileSync, existsSync, lstatSync} from 'node:fs';
import {join, dirname, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFileSync(join(root,file),'utf8');
const {homepage,repository,version}=JSON.parse(read('package.json'));
const repo=repository.url.replace(/^git\+/,'').replace(/\.git$/,'');
const deploy='https://deploy.workers.cloudflare.com/?url='+repo;
function assertFile(ref,source){
  const [file,fragment]=ref.split('#');
  const target=join(root,file);
  assert.ok(!relative(root,target).startsWith('..')&&existsSync(target),source+' → '+ref);
  if(fragment && file.endsWith('.md')){
    const anchors=read(file).split('\n').filter(l=>/^#+ /.test(l))
      .map(h=>h.replace(/^#+ /,'').trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-'));
    assert.ok(anchors.includes(decodeURIComponent(fragment)),source+' → '+ref);
  }
}
const assets=['404.html','_headers','index.html','zh/index.html',
  'demo/im-dot.mp4','demo/poster.jpg','demo/preview.png',
  'demo/im-dot-zh.mp4','demo/poster-zh.jpg','demo/preview-zh.png',
  'assets/mark.svg','assets/flow-zh.svg','assets/flow.svg','assets/ui.js','assets/style.css'];
const staged=readdirSync(join(root,'dist'),{recursive:true}).filter(name=>{
  const entry=lstatSync(join(root,'dist',name));
  assert.ok(entry.isFile()||entry.isDirectory(),'Unexpected asset type');
  return entry.isFile();
}).map(n=>n.replaceAll('\\','/'));
assert.deepEqual(staged.sort(),assets.sort(),'Check the Pages upload list');
for(const name of assets){
  if(name.startsWith('demo/')){
    const bytes=readFileSync(join(root,'dist',name));
    assert.ok(bytes.length>1024 && bytes.length<2*1024*1024,name+' unexpectedly small or large');
    assert.ok(bytes.equals(readFileSync(join(root,'site',name))),name+' differs from source');
    if(name.endsWith('.png')){
      assert.equal(bytes.toString('ascii',1,4),'PNG');
      assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1400,600]);
    }else if(name.endsWith('.jpg'))assert.equal(bytes.readUInt16BE(0),0xffd8);
    else assert.equal(bytes.toString('ascii',4,8),'ftyp');
  }
  const content=read('dist/'+name);
  assert.doesNotMatch(content,/\.workers\.dev|BRIDGE_TOKEN|\.local\/|\/Users\/|BEGIN [A-Z ]*PRIVATE KEY/i,name);
}
assert.ok(read('dist/_headers').includes("media-src 'self'"),'Allow local demo playback');
for(const [file,lang,other] of [['index.html','en','/zh/'],['zh/index.html','zh-CN','/']]){
  const html=read('dist/'+file);
  const suffix=lang==='zh-CN'?'-zh':'';
  const video=html.match(/<video\b[^>]*>/)?.[0]||'';
  for(const part of ['controls','playsinline','preload="none"','poster="/demo/poster'+suffix+'.jpg"','src="/demo/im-dot'+suffix+'.mp4"'])
    assert.ok(video.includes(part),file+' missing '+part);
  assert.doesNotMatch(video,/\bautoplay\b/);
  assert.ok(html.includes('property="og:image" content="'+homepage+'demo/preview'+suffix+'.png"'));
  assert.ok(html.includes('href="#demo"') && html.includes('id="demo"'));
  for(const expected of ['lang="'+lang+'"','href="'+other+'"','v'+version,repository.url.slice(4),
    'npm run setup','data-mode="setup"','data-mode="local"','id="copy-setup"','id="copy-local"','id="local"','id="cloudflare"','id="panel-setup"','id="panel-local"',
    'id="copy-agent"','data-copy="agent"','id="architecture"','href="#architecture"','im-dot · SQLite',lang==='en'?'MCP events':'MCP 事件'])
    assert.ok(html.includes(expected),file+' missing '+expected);
  for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(link.startsWith('#'))assert.ok(html.includes('id="'+link.slice(1)+'"'));
    else if(link.startsWith(repo+'/blob/main/'))assertFile(link.slice((repo+'/blob/main/').length),file);
    else assert.ok([deploy,repo,homepage,homepage+'zh/','/','/zh/'].includes(link)||assets.includes(link.slice(1)),link);
  }
  const readme=read(lang==='en'?'README.md':'README.zh-CN.md');
  assert.ok(readme.includes('(./site/demo/preview'+suffix+'.png)]('+homepage+(lang==='en'?'':'zh/')+'#demo)'),file+' missing README demo link');
  const prompt=html.match(/<code id="code-agent">([^<]+)<\/code>/)?.[1];
  assert.ok(prompt?.includes(repo+'/blob/main/INSTALL.md')&&readme.includes(prompt),file+' agent prompt drifted from the README');
  assert.ok(html.includes('href="'+deploy+'"')&&readme.includes(deploy),file+' Cloudflare entry point drifted from the README');
  for(const key of ['setup','local']){
    const shell='git clone '+repository.url.slice(4)+'\ncd im-dot\nnpm ci\nnpm run '+key;
    assert.ok(html.includes('<code id="code-'+key+'">'+shell+'</code>')&&readme.includes('```sh\n'+shell+'\n```'),file+' commands drifted from the README');
  }
  const localPanel=html.split('id="panel-local"')[1].split('</section>')[0];
  assert.ok(localPanel.includes(lang==='en'?'No Dot or Cloudflare account':'无需 Dot 或 Cloudflare 账号'));
  assert.ok(localPanel.includes(lang==='en'?'Pending increases by one':'「待回复」是否增加一条'));
  assert.equal(html.match(/data-example="/g)?.length,3);
  assert.equal(html.match(/id="example-\d"/g)?.length,3);
  assert.doesNotMatch(html,/<form\b|<script(?! defer src="\/assets\/ui\.js")/);
}
for(const path of [...readdirSync(root).filter(f=>f.endsWith('.md')),...readdirSync(join(root,'docs')).filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)]){
  const body=read(path);
  if(path==='README.md'||path==='README.zh-CN.md'){
    for(const expected of ['npm run setup','npm run local',homepage,'docs/local.md',path==='README.md'?'site/assets/flow.svg':'site/assets/flow-zh.svg'])
      assert.ok(body.includes(expected),path+' missing '+expected);
  }
  for(const [,link] of body.matchAll(/\]\(([^)]+)\)/g)){
    if(link.startsWith('https://')||link.startsWith('http://'))continue;
    if(link.startsWith('#')){assertFile(path+link,path);continue;}
    const target=resolve(root,dirname(path),link.split('#')[0]);
    assertFile(relative(root,target)+(link.includes('#')?'#'+link.split('#')[1]:''),path);
  }
}
console.log('PASS English and Chinese setup, public asset allowlist and cross-links');
