// First deployment only. Wrangler is pinned by npm ci. No shell interpolation.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const callback = 'connectors.api.openai.com';
const chinese = /^zh/i.test(process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale);
const t = (zh, en) => chinese ? zh : en;
class SetupError extends Error {}
const stop = (zh, en) => { throw new SetupError(t(zh, en)); };

export function parseOrigin(input) {
  // Match configure.mjs before URL normalization, rejecting credentials, paths and preview URLs.
  const match = /^https:\/\/([a-z0-9-]{1,63})\.([a-z0-9-]{1,63})\.workers\.dev\/?$/.exec(input);
  if (!match || match.slice(1).some(label => /^-|-$|--/.test(label)))
    stop('请输入完整的 HTTPS workers.dev 根地址。', 'Enter a full HTTPS workers.dev root URL.');
  return { origin:new URL(input).origin, name:match[1], subdomain:match[2] };
}

function wranglerJSON(args) {
  // The authentication result is only used in memory for the read-only Cloudflare checks.
  const result = spawnSync(process.execPath, [wrangler,...args,'--json'], {
    cwd:root, stdio:['ignore','pipe','pipe'], encoding:'utf8', timeout:45_000,
  });
  if (result.status === 0) {
    try { return JSON.parse(result.stdout); } catch { /* Never echo Wrangler output. */ }
  }
  stop('请先运行 npx wrangler login，再运行 npm run setup。', 'Run npx wrangler login, then npm run setup again.');
}

function npmRun(args, accountId) {
  if (!process.env.npm_execpath) stop('请通过 npm run setup 运行。', 'Start with npm run setup.');
  const result = spawnSync(process.execPath, [process.env.npm_execpath,'run',...args], {
    cwd:root, stdio:'inherit', env:{...process.env,CLOUDFLARE_ACCOUNT_ID:accountId},
  });
  if (result.status !== 0) {
    if (args[0] === 'ship') stop('发布或检查未完成。先核对 Cloudflare 部署状态，再决定是否重试。', 'Deployment or checks failed. Verify Cloudflare deployment status before retrying.');
    stop('配置失败，未发布。请检查已有的本地配置。', 'Configuration failed. Check existing local files. No deployment started.');
  }
}

async function selectTarget(accountId, auth, fetcher, ask, log) {
  if (!['oauth','api_token'].includes(auth?.type) || typeof auth.token !== 'string' || !auth.token.trim())
    stop('请使用 Wrangler OAuth 或 Cloudflare API Token。', 'Use Wrangler OAuth or a Cloudflare API token.');
  const read = async path => {
    try {
      const res = await fetcher('https://api.cloudflare.com/client/v4/accounts/'+accountId+'/workers/'+path,{
        method:'GET', headers:{Authorization:'Bearer '+auth.token}, redirect:'error', signal:AbortSignal.timeout(15_000),
      });
      return {status:res.status,data:await res.json()};
    } catch {
      stop('无法核实 Cloudflare 目标，已停止。', 'Cannot verify the Cloudflare target. Stopped.');
    }
  };
  // smoke sends a management credential to this origin. Verify ownership before configuring it.
  const domain = await read('subdomain');
  const subdomain = domain.data?.result?.subdomain;
  if (domain.status !== 200 || domain.data?.success !== true || typeof subdomain !== 'string' ||
      !/^[a-z0-9-]{1,63}$/.test(subdomain) || /^-|-$|--/.test(subdomain))
    stop('无法确认 workers.dev 子域属于当前账号，请核对账号、子域和权限。', 'Could not verify the workers.dev subdomain. Check your account, subdomain and permissions.');
  const originFor = name => 'https://'+name+'.'+subdomain+'.workers.dev';
  const input = (await ask(t('按回车使用默认地址，或输入新 Worker 名称或完整根地址',
    'Press Enter for the default, or enter a new Worker name or full root URL')+' ['+originFor('im-dot')+'] > ')).trim();
  const target = parseOrigin(input.startsWith('https://') ? input : originFor(input || 'im-dot'));
  if (target.subdomain !== subdomain)
    stop('输入的子域与所选 Cloudflare 账号不符，已停止。', 'The subdomain does not match the selected Cloudflare account. Stopped.');
  log(t('部署目标', 'Deployment target'), target.origin);
  log(t('仅允许此事件回调主机', 'Only allowed event callback host'), callback);
  const worker = await read('scripts/'+target.name+'/deployments');
  if (worker.status === 200 && worker.data?.success === true)
    stop('同名 Worker 已存在，未覆盖。重新运行 npm run setup，输入未使用的新名称或完整根地址。更新已有 im-dot 请核对原配置后用 npm run ship。', 'Worker already exists. Run npm run setup again with an unused name or full root URL. To update im-dot, verify its original configuration before npm run ship.');
  const errors = worker.data?.errors;
  // Only Cloudflare's explicit Worker-not-found error is proof that the name is available.
  if (worker.status !== 404 || worker.data?.success !== false || !Array.isArray(errors) || errors.length !== 1 || errors[0]?.code !== 10007)
    stop('无法确认 Worker 名称可用，已停止。请检查 Workers 权限。', 'Could not verify Worker availability. Check Workers permissions.');
  return target;
}

export async function setup({ ask, log, inspect, run, fetcher, accountId }) {
  log(t('仅用于新建专用 Worker。正在运行 wrangler whoami 核对账号。', 'New dedicated Worker only. Checking your account with wrangler whoami.'));
  const user = inspect(['whoami']);
  const accounts = user?.accounts;
  if (!user?.loggedIn || !Array.isArray(accounts) || !accounts.length)
    stop('请先运行 npx wrangler login。', 'Run npx wrangler login first.');
  const account = accountId ? accounts.find(a => a.id === accountId) : accounts.length === 1 ? accounts[0] : null;
  if (!account || !/^[a-f0-9]{32}$/i.test(account.id))
    stop('请用 npx wrangler whoami 查账号并设置 CLOUDFLARE_ACCOUNT_ID 后重试。', 'Run npx wrangler whoami and set CLOUDFLARE_ACCOUNT_ID to select the account.');
  log(t('Cloudflare 账号', 'Cloudflare account'), JSON.stringify(account.name), '…'+account.id.slice(-6));
  log(t('将通过 Cloudflare 只读接口核对子域和名称。发布同名 Worker 可能覆盖原服务，运行会消耗资源。', 'Checking the subdomain and name with read-only Cloudflare requests. Deploying under an existing name can overwrite a service. Running Workers consumes resources.'));
  const target = await selectTarget(account.id,inspect(['auth','token']),fetcher,ask,log);
  const answer = await ask(t('确认新建并部署，请输入 Worker 名称', 'To create and deploy, type the Worker name')+' '+target.name+' > ');
  if (answer.trim() !== target.name) {
    log(t('已取消，未配置或部署。', 'Cancelled. No configuration or deployment started.'));
    return;
  }
  run(['configure','--','--origin',target.origin,'--callback-host',callback],account.id);
  run(['ship'],account.id);
  log(t('部署和探测已通过。打开管理页', 'Deployment and checks passed. Open'), target.origin);
  log(t('管理令牌位于 .local/secrets.json 的 BRIDGE_TOKEN。Mac 可用 npm run token:copy 复制，使用后清空剪贴板。切勿发给 Dot。', 'BRIDGE_TOKEN is in .local/secrets.json. On Mac use npm run token:copy and clear the clipboard afterwards. Never send the token to Dot.'));
  log(t('本人微信扫码确认。在 ChatGPT 插件中添加自定义 MCP 服务器并选择 OAuth。', 'Scan the QR code in Weixin. Add a custom MCP server in ChatGPT Plugins and select OAuth.'), target.origin+'/mcp');
  log(t('只在自己的授权页输入管理令牌。将管理页订阅指令发到原 Dot 对话，确认 message.created 订阅有效，再用微信测试实收。', 'Authorize only on your own domain. Paste the subscription instructions into your original Dot chat, confirm message.created is active and test delivery in Weixin.'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ask = async prompt => {
    const terminal = createInterface({input:process.stdin,output:process.stdout});
    try { return await terminal.question(prompt); } finally { terminal.close(); }
  };
  try {
    if (!process.stdin.isTTY || !process.stdout.isTTY || process.argv.length !== 2)
      stop('请在交互终端中运行 npm run setup。', 'Run npm run setup in an interactive terminal.');
    await setup({ask,log:console.log,inspect:wranglerJSON,run:npmRun,fetcher:fetch,accountId:process.env.CLOUDFLARE_ACCOUNT_ID});
  } catch (error) {
    console.error(error instanceof SetupError ? error.message : t('设置中断，请核对部署状态。', 'Setup interrupted. Check deployment status.'));
    process.exitCode = 1;
  }
}
