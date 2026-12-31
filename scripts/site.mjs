import {page} from '../site/page.mjs';
import {diagram} from '../site/demo.mjs';
import {copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const {version,homepage,repository}=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
const repo=repository.url.replace(/^git\+/,'').replace(/\.git$/,'');
const output=join(root,'dist');
rmSync(output,{recursive:true,force:true});
for(const dir of ['assets','demo','zh'])mkdirSync(join(output,dir),{recursive:true});
// Keep this list explicit. The Worker, private state and build inputs must never go to Pages.
for(const file of ['style.css','ui.js','mark.svg','flow.svg','flow-zh.svg'])
  copyFileSync(join(root,'site/assets',file),join(output,'assets',file));
for(const file of ['im-dot.mp4','poster.jpg','preview.png','im-dot-zh.mp4','poster-zh.jpg','preview-zh.png'])
  copyFileSync(join(root,'site/demo',file),join(output,'demo',file));
writeFileSync(join(output,'_headers'),`/*
  Content-Security-Policy: default-src 'none'; img-src 'self'; media-src 'self'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);
writeFileSync(join(output,'404.html'),'<!doctype html><meta charset="utf-8"><title>404 · im-dot</title><p>404 · <a href="/">im-dot</a></p>');

for(const zh of [false,true]){
 const figure=join(root,'site/assets',zh?'flow-zh.svg':'flow.svg');
 if(readFileSync(figure,'utf8')!==diagram(zh))throw new Error('Run npm run site:figures to refresh the README examples.');
 writeFileSync(join(output,zh?'zh/index.html':'index.html'),page({zh,version,homepage,repo}));
}
