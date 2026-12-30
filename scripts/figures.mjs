import {writeFileSync} from 'node:fs';
import {diagram} from '../site/demo.mjs';
for(const zh of [false,true]){
  writeFileSync(new URL('../site/assets/'+(zh?'flow-zh.svg':'flow.svg'),import.meta.url),diagram(zh));
}
