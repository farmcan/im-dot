// Read-only checks. No inbox reads, subscriptions, authorizations or messages.
import { readFileSync } from 'node:fs';
import {freshRoute} from './route-check.mjs';
const probe=freshRoute();
const local = path => JSON.parse(readFileSync(new URL('../.local/' + path, import.meta.url), 'utf8'));
const { name, vars } = local('wrangler.jsonc');
const origin = vars.APP_ORIGIN;
if (!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(origin) || !origin.startsWith('https://' + name + '.'))
  throw Error('Invalid target');
const { BRIDGE_TOKEN } = local('secrets.json');
const auth = { Authorization: 'Bearer ' + BRIDGE_TOKEN };
async function request(path, code, headers={}, body) {
  const res = await probe(origin + path, { redirect: 'error', headers,
    ...(body ? { method:'POST', body:JSON.stringify(body) } : {}) });
  if (res.status !== code) throw Error(path + ' returned ' + res.status + ', expected ' + code);
  const data = await res.text();
  if (data.includes(BRIDGE_TOKEN)) throw Error('Credential reflected');
  return data;
}
function check(ok, label) {
  if (!ok) throw Error('Failed ' + label);
  console.log('PASS', label);
}
const json = async (...args) => JSON.parse(await request(...args));
console.log(new Date().toISOString(), 'Checking Worker routes. A new address can take up to two minutes to start responding.');
check((await request('/', 200)).includes('登录管理页'), 'login page');
await request('/api/status',401);
await request('/api/login/start',401,{}, {});
await request('/mcp',401,{}, {});
await request('/api/status',403,{ ...auth, Origin:'https://example.invalid' });
check(true,'anonymous and cross-origin denial');
check((await json('/.well-known/oauth-protected-resource/mcp',200)).resource === origin + '/mcp'
   && (await json('/.well-known/oauth-authorization-server',200)).issuer === origin, 'OAuth discovery');
const status = await json('/api/status',200,auth);
check(status.diagnosticsAvailable && typeof status.connected === 'boolean' && 'subscriptionExpiresAt' in status, 'account storage');
async function rpc(method, params={}) {
  const ver = '2026-07-28';
  const headers = { ...auth, 'Content-Type':'application/json', Accept:'application/json, text/event-stream',
    'MCP-Method':method, 'MCP-Protocol-Version':ver, ...(params.name?{'MCP-Name':params.name}:{}) };
  const result = await json('/mcp',200,headers,{jsonrpc:'2.0', id:1, method, params:{...params,_meta:{
    'io.modelcontextprotocol/protocolVersion':ver,
    'io.modelcontextprotocol/clientInfo':{name:'im-dot-smoke',version:'0.1.0'},
    'io.modelcontextprotocol/clientCapabilities':{}
  }}});
  if (!result.result || result.result.isError) throw Error('Failed ' + method);
  return result.result;
}
check((await rpc('server/discover')).capabilities.events, 'MCP events enabled');
const tools = (await rpc('tools/list')).tools.map(t=>t.name).sort();
check(tools.join() === 'wechat_read_media,wechat_receive,wechat_reply,wechat_reply_media,wechat_status', 'five tools');
const event = (await rpc('events/list')).events[0];
check(event.name==='message.created' && Object.keys(event.payloadSchema.properties).join()==='messageId', 'ID-only events');
check(typeof JSON.parse((await rpc('tools/call',{name:'wechat_status',arguments:{}})).content[0].text).connected === 'boolean', 'MCP status');
console.log(JSON.stringify({wechat: !!status.connected, oauth: !!status.oauthConnected,
  subscription: status.activeSubscriptions > 0, callbackConfigured: !!status.callbackConfigured}));
const legacy = async (method,params={}) => (await json('/mcp',200,{
  ...auth, 'Content-Type':'application/json', Accept:'application/json, text/event-stream',
  'MCP-Protocol-Version':'2025-03-26'
},{jsonrpc:'2.0',id:2,method,params})).result;
const init = await legacy('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'im-dot-smoke',version:'0.1.0'}});
check(init?.capabilities?.events && (await legacy('events/list'))?.events?.[0]?.name==='message.created', 'Streamable HTTP events');
