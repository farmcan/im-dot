// Maintainer-only. Deploy to an existing Pages project from a clean, independent
// directory. Never let Pages infer a Worker from the parent wrangler.jsonc.
import {cpSync, mkdtempSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const staging=mkdtempSync(join(tmpdir(),'im-dot-web-'));
const wrangler=(args,stdio='inherit')=>execFileSync(process.execPath,[
  join(root,'node_modules/wrangler/bin/wrangler.js'),...args
],{cwd:staging,stdio,encoding:'utf8'});
try{
  wrangler(['whoami']);
  const projects=JSON.parse(wrangler(['pages','project','list','--json'],'pipe'));
  if(!projects.some(p=>Object.values(p).includes('im-dot') && Object.values(p).includes('im-dot.pages.dev')))
    throw Error('Expected the existing Pages site im-dot.pages.dev in this account. No changes made.');
  cpSync(join(root,'dist'),join(staging,'public'),{recursive:true});
  wrangler(['pages','deploy','public','--project-name','im-dot','--branch','main','--force']);
}finally{rmSync(staging,{recursive:true,force:true});}
