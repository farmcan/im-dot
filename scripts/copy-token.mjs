// Explicit local action only. Never send the secret to a browser URL or stdout.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
if (process.platform !== 'darwin') throw Error('仅支持 macOS。请从本地私密文件读取管理令牌。');
const {BRIDGE_TOKEN} = JSON.parse(readFileSync(new URL(process.argv[2] === '--local' ? '../.local/local/secrets.json' : '../.local/secrets.json', import.meta.url)));
if (!/^[a-f0-9]{64}$/.test(BRIDGE_TOKEN)) throw Error('管理令牌不存在或格式异常');
if (spawnSync('/usr/bin/pbcopy',[],{input:BRIDGE_TOKEN}).status!==0) throw Error('复制失败');
console.log('已复制管理令牌。只粘贴到自己的管理页或授权页，使用后清空剪贴板。');
