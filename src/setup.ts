/** Single-owner UI. The only session credential lives in this tab's memory. */
export function setupPage(url?: URL, localRuntime = false, fromButton = false): Response {
  // Never echo URL parameters into markup. Select only these fixed variants.
  const local = url?.hostname === 'localhost' || url?.hostname === '127.0.0.1';
  const english = url?.searchParams.get('lang') === 'en';
  const t = (zh: string, en: string) => english ? en : zh;
  // A local server behind the owner's public HTTPS proxy can also connect to Dot.
  const secrets = local || localRuntime ? '.local/local/secrets.json' : '.local/secrets.json';
  const copyToken = local || localRuntime ? 'npm run token:copy -- --local' : 'npm run token:copy';
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const html = `<!doctype html>
<html lang="${t('zh-CN','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>im-dot · ${t("管理","Dashboard")}</title>
<style nonce="${nonce}">
[hidden]{display:none!important}*{box-sizing:border-box}
:root{font:15px/1.6 system-ui,-apple-system,"PingFang SC",sans-serif;color:#10392e;background:#f2f6f2;--green:#126748;--border:#d9e3da;--paper:#fffefa;--muted:#50665c}
body{margin:0;padding:30px 16px}main{margin:auto;max-width:726px;overflow-wrap:anywhere}main.locked{max-width:434px;padding-top:max(10px,9svh)}
header,.line,.brand,.actions,.stage>summary{display:flex;align-items:center;gap:10px}
header,.line{justify-content:space-between;flex-wrap:wrap}header{margin-bottom:20px}
.brand{font-size:23px;font-weight:760;letter-spacing:-1px}
.mark{display:grid;place-items:center;background:#10392e;border-radius:10px 10px 10px 3px;width:34px;height:31px}
.mark:before{content:"";background:#a3efbf;width:12px;aspect-ratio:1;border-radius:50%}
section{background:var(--paper);border:1px solid var(--border);border-radius:14px;padding:20px 23px;margin-bottom:12px}
#login{padding:28px;box-shadow:0 12px 40px #17352709}
h1,h2,p{margin:0}h1{font-size:22px;margin-bottom:14px}h2{font-size:20px;line-height:1.35}
p,label,footer,summary{font-size:14px;color:var(--muted)}p{margin:9px 0}p:last-child,p:empty{margin:0}label{display:block;font-weight:550;margin-bottom:6px}
input,button{font:inherit;font-size:14px;border-radius:8px;border:1px solid #cddbd3;min-height:40px;padding:8px 14px;color:inherit;background:var(--paper)}
input{font-size:16px;width:100%;min-width:0}button{cursor:pointer;font-weight:600;max-width:100%}button:hover{filter:brightness(.96)}
button:disabled{opacity:.55;cursor:wait}button.primary{color:white;background:var(--green);border-color:var(--green)}
:focus-visible,[tabindex]:focus,#setup button:focus{outline:3px solid #63bd94;outline-offset:2px}
#enter{width:100%;margin-top:16px;height:45px}.fine,footer{font-size:13px}.fine{margin-top:14px}
.tag{font-size:12px;color:#55685f;background:#eff3ef;padding:3px 9px;border-radius:12px;font-weight:500}.ok{color:#126748;background:#dff3e6}
code,.copy{background:#f1f5f0;font:13px/1.6 ui-monospace,monospace;display:block;padding:10px 12px;border-radius:8px}
.copy{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0}.copy button{font-family:system-ui;min-height:36px;padding:5px 10px;flex:none}#instruction{font:14px/1.6 system-ui}
.copy span{min-width:0}.copy #instruction{flex:1 1 340px}
#command{white-space:pre-wrap;margin:8px 0;color:#192f2a}#callback:last-child{margin-bottom:0}
.steps{padding-left:22px;color:var(--muted);font-size:14px;margin:10px 0 0}.steps li+li{margin-top:6px}
strong{font-weight:650;color:#10392e}
#notice:not(:empty),.warn{background:#fff3dd;color:#77470e;padding:11px 14px;border-radius:8px;margin:12px 0;font-size:14px}
#notice{position:sticky;top:10px;z-index:1}#qr{display:block;width:min(236px,100%);margin:auto}
#unbound:not([hidden])+#paired{display:none}
#scan:not(:empty){text-align:center;font-weight:600;color:var(--green)}#scan.warn{color:#77470e}
#counts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px;text-align:center;color:var(--muted);font-size:12px}
#counts div{background:#f1f5f0;padding:8px 2px;border-radius:7px;min-width:0}
b{display:block;font-size:20px;color:#10392e;font-variant-numeric:tabular-nums}
.actions{flex-wrap:wrap}footer{padding:10px 4px}summary{cursor:pointer}footer button{color:#903e35;margin-top:9px}
a{color:var(--green);font-weight:600;text-underline-offset:3px}
#lang{font-size:14px;padding:8px 4px}
#mode{margin:0 0 3px;color:var(--green);font-weight:600;font-size:13px}
#help{border-top:1px solid var(--border);margin-top:20px;padding-top:15px}
#help p{font-size:13px;margin:0 0 6px}
#help .path{display:inline;padding:2px 4px;color:#274338}
#summary{display:flex;align-items:center;gap:20px;background:#10392e;border-color:#10392e;color:#fffefa;padding-block:23px}
#summary div{flex:1}#summary p{margin:5px 0 0;color:#d2e4dc}
#summary #progress{font-size:12px;letter-spacing:1px;color:#a3efbf;margin:0 0 6px;font-weight:680}
#jump{color:#10392e;background:#a3efbf;border-color:transparent;flex:none}
#summary.alert{background:#fff4dd;border-color:#ead5ac}
#summary.alert p,#summary.alert h2,#summary.alert #progress{color:#744909}
#summary.alert #jump{background:#fffefa;border-color:#ead5ac}
#setup{padding-block:0}
.stage{padding:0 0 14px;scroll-margin-top:70px}.stage:not([open]){padding-bottom:0}
.stage+.stage{border-top:1px solid var(--border)}
.stage>summary{color:#10392e;font-size:16px;font-weight:650;list-style:none;padding:16px 0;line-height:1.45}
.stage[open]>summary{padding-bottom:8px}.stage>summary::-webkit-details-marker{display:none}
.stage>summary:after{content:'';width:6px;height:6px;border:solid #688475;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin:0 3px 3px 5px;flex:none}
.stage[open]>summary:after{transform:rotate(225deg);margin:4px 3px 0 5px}
.stage>summary .number{font:600 13px ui-monospace,monospace;color:var(--green)}
.stage>summary .tag{margin-left:auto;text-align:center;flex:none}
#expiry,#health{display:block;font:400 12px/1.5 system-ui;color:var(--muted)}
#endpoint{display:block;font:12px/1.5 ui-monospace,monospace;color:var(--muted);user-select:all;margin-top:3px}
#trial{padding:12px 14px;background:#e6f5ea;border-radius:8px;margin:10px 0;font-size:17px}
#sample,#expected{white-space:nowrap}
#trial button{min-height:34px;padding:4px 10px}
#history{padding:16px 0 20px;border-top:1px solid var(--border)}#history h2{font-size:16px}
#history p{margin-top:9px}#optional{margin:14px 0 2px}#optional summary{color:var(--green);font-weight:600}
@media(max-width:540px){
 section,#login{padding:16px}body{padding:18px 12px}.copy,#summary{flex-wrap:wrap}.line,.actions{gap:6px}
 #summary{padding-block:17px;gap:12px}#summary div{flex-basis:100%}
 button{padding:8px 10px}.brand{font-size:21px}#counts{grid-template-columns:repeat(2,1fr)}
 .stage>summary{display:grid;grid-template-columns:auto 1fr auto;gap:4px 9px;font-size:15px}
 .stage>summary .number{align-self:start;padding-top:3px}
 .stage>summary .tag{grid-column:2;margin-left:0;justify-self:start}.stage>summary:after{grid-column:3;grid-row:1 / 3}
}
</style></head><body>
<main id="root" class="locked">
<header><div class="brand"><span class="mark"></span>im-dot</div>
<a id="lang" href="${t('/?lang=en','/')}" lang="${t('en','zh-CN')}">${t('English','简体中文')}</a>
<div id="tools" hidden class="actions"><button id="status">${t('刷新状态','Refresh')}</button><button id="logout">${t('退出','Sign out')}</button></div></header>
<p id="notice" role="status"></p>
<section id="login">
<p id="mode">${local?t('本机模式 · 接收微信消息','Local mode · WeChat inbox'):t('个人微信 · ChatGPT Dot','Personal WeChat · ChatGPT Dot')}</p>
<h1>${t('登录管理页','Sign in to your dashboard')}</h1>
<form id="auth" autocomplete="off"><label for="token">${t('管理令牌','Management token')}</label>
<input id="token" type="password" autocomplete="off" spellcheck="false" required placeholder="${t('输入 BRIDGE_TOKEN','Enter BRIDGE_TOKEN')}">
<button id="enter" class="primary">${t('登录','Sign in')}</button></form>
<p class="fine">${t('管理令牌相当于管理页的登录密码。只有当前标签页会暂存它，刷新或退出后需重新输入。','Your management token acts as the password for this dashboard. This tab keeps it in memory until you reload or sign out.')}</p>
<div id="help">
${fromButton ? `<p>${t('使用你在 Cloudflare 部署时保存的 BRIDGE_TOKEN。仅在自己的管理页和授权页输入，别发给 Dot。请勿使用 Cloudflare 账户令牌。','Use the BRIDGE_TOKEN you saved during Cloudflare setup. Only enter it on your own dashboard and OAuth page. Never give it to Dot or use your Cloudflare API token here.')}</p>` : `<p>${t('在 im-dot 项目目录里打开','In your im-dot folder, open')} <code class="path">${secrets}</code>${t('，复制 BRIDGE_TOKEN 的值。只在自己的管理页和授权页粘贴，别发给 Dot 或其他人。',' and copy the value of BRIDGE_TOKEN. Paste it only on your own dashboard or authorization page. Never share it with Dot or anyone else.')}</p>
<p>${t('在 Mac 上，也可以在项目目录运行这条命令复制令牌。','On a Mac, you can also run this command in the project folder to copy the token.')}</p>
<code>${copyToken}</code>`}</div>
${local?t('<p class="fine">本机模式可以接收微信消息。要让 Dot 回复，还需要稳定的公网 HTTPS 地址。</p>','<p class="fine">You can receive WeChat messages here. Dot needs a stable public HTTPS URL to reply.</p>'):''}
</section>
<div id="panel" hidden>
<section id="summary">
<div role="status"><p id="progress"></p><h2 id="next"></h2><p id="detail"></p></div>
<button id="jump"></button>
</section>
<section id="setup">
<details id="pair" class="stage">
<summary><span class="number">01</span><span>${t('用手机微信绑定 ClawBot','Pair ClawBot in WeChat')}<span id="health"></span></span><span id="bound" class="tag"></span></summary>
<div id="unbound">
<p>${t('扫码可能会替换 ClawBot 已连接的助手。请只用一个服务接收消息。用自己的微信扫码，在手机上确认绑定。','Scanning may replace your current ClawBot assistant. Use only one service to receive messages. Scan with your own WeChat account and confirm on your phone.')}</p>
<div class="actions"><button id="connect" class="primary">${t('生成绑定二维码','Create QR code')}</button><button id="poll" hidden>${t('检查扫码结果','Check scan')}</button></div>
<img id="qr" hidden tabindex="-1" alt="${t('用本人微信扫码绑定 ClawBot','Scan with WeChat to pair ClawBot')}">
<p id="scan" role="status"></p>
<form id="verify" hidden autocomplete="off"><label for="pin">${t('输入你手机上显示的 4 至 10 位数字','Enter the 4 to 10 digits shown on your phone')}</label>
<div class="line"><input type="password" id="pin" inputmode="numeric" pattern="[0-9]{4,10}" maxlength="10" required autocomplete="off"><button class="primary">${t('确认验证码','Verify PIN')}</button></div></form>
</div>
<p id="paired" class="fine">${t('这里只接收绑定账号发给 ClawBot 的私聊消息。请只用一个服务接收消息，无需重新扫码。','Only private messages you send to ClawBot from the paired account come through. Use one service at a time. No need to scan again.')}</p>
<p id="pairHelp" tabindex="-1" class="warn" hidden>${t('先刷新状态，暂时别解绑。看看手机上是否已确认绑定，是否有其他服务也在接收 ClawBot 消息。','Refresh the status before changing the pairing. Check that you confirmed on your phone and that no other service is receiving ClawBot messages.')}</p>
</details>
${local?'':`<details id="plugin" class="stage">
<summary><span class="number">02</span><span>${t('授权 ChatGPT 插件','Authorize the ChatGPT plugin')}<span id="endpoint"></span></span><span class="tag" id="oauth"></span></summary>
<button id="copyEndpoint" data-copy="endpoint">${t('复制 MCP 地址','Copy MCP URL')}</button>
<ol class="steps">
<li>${t('打开','Open')} <a href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer">${t('ChatGPT 插件','ChatGPT Plugins')}</a>${t('，点加号添加自定义 MCP 服务器。名称填 im-dot，粘贴地址，选择 OAuth。',', select + and add a custom MCP server. Name it im-dot, paste the URL and select OAuth.')}</li>
<li>${t('安装插件。确认授权页是你自己的域名，再输入管理令牌。不要把令牌发到聊天里。等浏览器跳回 ChatGPT，再回这里刷新状态。','Install the plugin. Check that the authorization page is on your own domain before entering the token. Never put it in chat. Once the browser returns to ChatGPT, refresh the status here.')}</li>
</ol>
<p class="fine">${t('授权未完成时先检查插件连接，无需重新扫码。重新授权会替换原连接和订阅。','If authorization stalls, check your plugin connection. Keep your WeChat pairing. Reauthorizing replaces your connection and subscription.')}</p>
</details>
<details id="subscribe" class="stage">
<summary><span class="number">03</span><span>${t('让 Dot 订阅微信消息','Ask Dot to subscribe')}<span id="expiry"></span></span><span class="tag" id="events"></span></summary>
<p>${t('打开 ChatGPT，把下面的指令发给你的 Dot，按提示确认。回到这里，等页面显示「订阅有效」和到期时间。','In ChatGPT, send the instructions below to your Dot and confirm any prompts. Come back here and wait for “Active” and an expiration time.')}</p>
<div class="copy"><span id="instruction">${t('请用 im-dot 订阅 message.created，仅处理我绑定的微信本人私聊。用 wechat_receive 读取新消息，按原 messageId 用 wechat_reply 回复一次。按需用 wechat_read_media 读取附件，仅在我明确要求原件时改用 wechat_reply_media。结果不明时不要重发。其他操作先征得我的同意。','Use im-dot to subscribe to message.created for my own paired WeChat private chat only. Read new messages with wechat_receive. Reply once with wechat_reply using the original messageId. Use wechat_read_media as needed. Use wechat_reply_media instead of text only when I explicitly request the original attachment. If the outcome is unknown, do not resend. Ask me before doing anything else.')}</span><button id="copyInstruction" data-copy="instruction">${t('复制指令','Copy instructions')}</button></div>
<p id="attempt" class="fine" tabindex="-1"></p>
<div class="warn" id="callback" hidden><span id="guidance"></span>
<div id="deploy" hidden><code id="command"></code>${t('部署完成后刷新状态，再让 Dot 订阅一次。','Refresh after deploying, then ask Dot to subscribe again.')}</div></div>
<p class="fine">${t('每次订阅最长 24 小时，自动续订还没验证。订阅前的消息不会补发通知。可让 Dot 用 wechat_receive 查看这些消息，先检查手机上有没有回复，再决定是否让 Dot 回复。','Subscriptions last up to 24 hours. Automatic renewal is unverified. Dot gets no alerts for earlier messages. Ask Dot to check for them with wechat_receive. Look for replies on your phone before asking Dot to respond.')}</p>
<p id="failure" tabindex="-1" class="warn" hidden>${t('有些新消息没能通知到 Dot。请让 Dot 用 wechat_receive 检查待回复的消息。先看微信聊天记录，避免重复回复。','Some notifications failed. Ask Dot to check pending messages with wechat_receive. Check your WeChat history first to avoid duplicate replies.')}</p>
</details>`}
<details id="check" class="stage">
<summary><span class="number">${local?'02':'04'}</span>${local?t('测试能否收到微信消息','Test incoming messages'):t('在手机上查看回复','Check the reply on your phone')}<span class="tag" id="manual"></span></summary>
${local?`<p>${t('保持本机服务运行，记下「待回复」的数字。用绑定的微信账号给 ClawBot 私发一条不含隐私的测试消息。点「刷新记录」，看看「待回复」是否增加了 1。','Keep the local service running and note the Pending count. Send one private message to ClawBot from your paired account. Leave out sensitive information. Select Refresh counts and check that Pending goes up by one.')}</p>
<p class="fine">${t('这里只测试能否收到消息，不会自动回复。要让 Dot 回复，还需要稳定的公网 HTTPS 地址。','This test only checks incoming messages. Dot needs a stable public HTTPS URL to reply.')}</p>`:`
<p id="waitForSetup">${t('先绑定微信、授权插件并订阅消息，再发一条新消息测试。','Pair WeChat, authorize the plugin and subscribe before sending a new test message.')}</p>
<div id="phoneTest" hidden>
<p id="hold" hidden>${t('还有消息在处理，或需要你确认。发过测试消息的话，先看看微信里有没有回复，不要重发。','Some replies are pending or unconfirmed. Check the ClawBot chat on your phone. Do not resend the test message.')}</p>
<p id="sendOnce">${t('用绑定的微信账号给 ClawBot 私发下面这句话，只发一次。','Send this message once in your private chat with ClawBot on your phone.')}</p>
<div class="line" id="trial"><span id="message">${t('只回复 ','Reply only with ')}<strong id="sample"></strong></span><button id="copyMessage" data-copy="message">${t('复制消息','Copy message')}</button></div>
<p>${t('在手机上打开刚才的聊天。应该只收到一条回复，内容只有 ','In the same chat on your phone, look for exactly one reply containing only ')}<strong id="expected"></strong>${t('。刷新页面会换一个代号。','. Reloading this page changes the code.')}</p>
<details id="optional"><summary>${t('可选 · 试试 Dot 能否记住上一条消息','Optional · Test a follow-up')}</summary>
<p>${t('换个新代号，发「记住代号橙子 583，只回收到」。等收到一次「收到」后，再问「刚才的代号是什么？只回代号」。看看 Dot 是否只回复了一次，代号是否正确。','Choose a fresh code. Send “Remember orange-583. Reply only OK.” Wait for one OK, then ask “What was the code? Reply only with the code.” Check for exactly one correct reply in the same chat.')}</p>
</details>
</div>`}
</details>
<div id="history">
<div class="line"><h2>${t('收发记录','Message counts')}</h2><button id="refresh">${t('刷新记录','Refresh counts')}</button></div>
<div id="counts" tabindex="-1"><div>${t('待回复','Pending')}<b id="pending"></b></div><div>${t('发送中','Sending')}<b id="sending"></b></div><div>${t('接口受理','API accepted')}<b id="sent"></b></div><div>${t('结果不明','Unknown')}<b id="uncertain"></b></div></div>
<p id="warning" class="warn" tabindex="-1" hidden>${t('有些回复无法确认是否发出。先在手机上查看和 ClawBot 的聊天记录，不要重发。','We could not confirm whether some replies went through. Check the ClawBot chat on your phone. Do not resend.')}</p>
<p class="fine">${t('「接口受理」统计微信接口已接受的回复总数，无法证明手机已收到。页面可见且空闲时，每 20 秒更新一次。','“API accepted” counts replies accepted by WeChat. It cannot confirm delivery to your phone. Counts refresh every 20 seconds while this page is visible and idle.')}</p>
</div>
</section>
<footer><details><summary>${t('管理连接','Manage connections')}</summary>
<p class="fine">${t('每条消息只能回复一次。可以回一条文字，也可以把消息里的一个附件原样发回（最多 3 MiB）。断开前请先查看待回复的消息。','Each message gets at most one reply, either text or one of its original attachments (up to 3 MiB). Check pending messages before disconnecting.')}</p>
<div class="actions"><button id="disconnect">${t('断开微信绑定','Disconnect WeChat')}</button>${local?'':`<button id="revoke">${t('撤销 OAuth 授权','Revoke OAuth access')}</button>`}</div>
</details></footer>
</div></main>
<script nonce="${nonce}">
'use strict';
const local=${local};
const t=(zh,en)=>${english?'en':'zh'};
const $=id=>document.getElementById(id);
const qr=$('qr'), notice=$('notice'), qrStatus=$('scan');
const qrPrefix='data:image/svg+xml;base64,';
let token='', timer, busy=false;
const trustedHost='connectors.api.openai.com';
if(!local){
  $('endpoint').textContent=location.origin+'/mcp';
  const sample=t('青柠-','lime-')+String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,'0');
  $('sample').textContent=$('expected').textContent=sample;
}
function stop(){
  clearTimeout(timer);timer=undefined;qr.hidden=true;qr.removeAttribute('src');$('verify').hidden=true;$('pin').value='';qrStatus.textContent='';qrStatus.className='';$('connect').hidden=false;$('poll').hidden=true;
}
function lock(){
  token='';$('token').value='';stop();delete $('jump').dataset.target;$('panel').hidden=$('tools').hidden=true;$('login').hidden=$('lang').hidden=false;$('root').className='locked';
}
window.addEventListener('pagehide',lock);
$('logout').onclick=()=>location.reload();
function tag(id,ok,yes,no){
  $(id).textContent=ok?yes:no;$(id).classList.toggle('ok',!!ok);
}
function localTime(iso){
  const date=new Date(iso);
  return Number.isFinite(date.getTime())?date.toLocaleString(document.documentElement.lang):t('时间未知','Unknown time');
}
function subscription(data){
  const last=data.lastCallbackAttempt;
  const host=last?.hostname;
  const matched=host===trustedHost;
  $('attempt').textContent=last?t('最近请求的回调主机 · ','Latest callback request · ')+(host||t('无法识别','Unknown host'))+' · '+localTime(last.at):
    data.diagnosticsAvailable===false?t('暂时无法读取回调记录。','Callback details unavailable.'):t('尚未收到订阅请求。','No subscription request yet.');
  const workers=location.protocol==='https:'&&!location.port&&/^[a-z0-9-]+[.][a-z0-9-]+[.]workers[.]dev$/.test(location.hostname);
  const canConfigure=matched&&!data.callbackConfigured&&workers;
  $('deploy').hidden=!canConfigure;
  $('command').textContent=canConfigure?[
    'npm run configure -- --origin '+location.origin+' --callback-host '+trustedHost,
    'npm run deploy:check',
    'npm run deploy:configured'
  ].join('\\n'):'';
  let hint='';
  if(last&&!matched)hint=t('回调主机与预期不符，请勿放行。请核对插件来源和发起订阅的 Dot 会话。','Unexpected callback host. Do not allow it. Verify the plugin and your Dot conversation.');
  else if(!data.callbackConfigured){
    if(!last)hint=t('当前未配置回调。先请 Dot 尝试订阅，再刷新状态，核对本次请求的主机和时间。','Callbacks are disabled. Ask Dot to subscribe, then check the host and time of the request.');
    else if(canConfigure)hint=t('请确认上方请求来自你刚发起的订阅。确认后在项目根目录依次运行以下命令，预检成功后再部署。','Verify that you just requested this subscription. Run these commands in the project directory. Deploy only after preflight passes.');
    else hint=t('请先打开实际部署的 workers.dev 管理页，再核对回调配置。','Open the dashboard on your deployed workers.dev domain and check callbacks.');
  }else if(!data.activeSubscriptions&&last)hint=t('订阅还没生效。看看 Dot 是否在等你确认，再刷新状态。','Request received. Check Dot for approvals and refresh to confirm activation.');
  $('guidance').textContent=hint;$('callback').hidden=!hint;
  const failed=Number.isSafeInteger(data.failedEvents)?data.failedEvents:null;
  $('expiry').textContent=!data.subscriptionExpiresAt&&!failed?'':t('订阅到期 · ','Expires · ')+(data.subscriptionExpiresAt?localTime(data.subscriptionExpiresAt):'—')+t('　投递失败 · ','　Failed events · ')+(failed??'—');
  $('failure').hidden=!(failed>0);
}
// Keep a manually expanded section open during idle refreshes. Change focus
// only on an explicit jump, never because a background check finished.
const stages=Array.from(document.querySelectorAll('.stage'));
function show(stage,target,label,title,detail,alert=false){
  const current=$(stage);
  const jump=$('jump');
  const changed=jump.dataset.target!==target;
  if(changed||alert&&!$('summary').classList.contains('alert')){
    for(const section of stages)section.open=section===current;
    jump.dataset.target=target;
  }
  for(const section of stages){
    if(section===current)section.setAttribute('aria-current','step');
    else section.removeAttribute('aria-current');
  }
  jump.textContent=label;jump.setAttribute('aria-controls',target);
  $('progress').textContent=t('步骤 ','STEP ')+(stages.indexOf(current)+1)+' / '+stages.length;
  $('next').textContent=title;$('detail').textContent=detail;
  $('summary').classList.toggle('alert',alert);
}
$('jump').onclick=()=>{
  const stage=document.querySelector('.stage[aria-current]');
  stage.open=true;
  const target=$($('jump').dataset.target);
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'center'});
};
function pairing(){
  if(qrStatus.classList.contains('warn')&&!qr.hidden)return show('pair','poll',t('查看扫码状态','Check scan status'),t('请检查扫码结果','Check the scan result'),qrStatus.textContent,true);
  if(!$('verify').hidden)return show('pair','pin',t('填写验证码','Enter PIN'),t('查看手机验证码','Check your phone for a PIN'),t('在此页输入微信显示的数字，别发到聊天里。','Enter the digits from WeChat here. Keep them out of chat.'));
  if(!qr.hidden)return show('pair','qr',t('查看二维码','View QR code'),t('在手机微信完成绑定','Finish pairing in WeChat'),qrStatus.textContent,qrStatus.classList.contains('warn'));
  if(qrStatus.textContent)return show('pair','connect',t('查看绑定选项','View options'),t('绑定尚未完成','Pairing incomplete'),qrStatus.textContent,true);
  show('pair','connect',t('前往绑定','Go to pairing'),t('先绑定你的微信','Pair your WeChat account'),t('准备好手机，在下方生成二维码。','Have your phone ready and create a QR code below.'));
}
function overview(data){
  const counts=data.messageCounts;
  const badHost=!local&&data.lastCallbackAttempt&&data.lastCallbackAttempt.hostname!==trustedHost;
  const paused=data.pausedUntil>Date.now();
  const stale=data.lastPoll&&Date.now()-new Date(data.lastPoll).getTime()>120000;
  const health=$('health');
  const pollError=!!(data.connected&&(paused||stale||data.lastError));
  health.textContent=!data.connected?'':paused?t('暂停接收微信消息，预计恢复时间 · ','Polling paused until ')+localTime(data.pausedUntil):
    data.lastError?t('上次检查新消息时出错了，请稍后检查微信连接。','Could not check for messages. Check your WeChat connection shortly.'):
    stale?t('已超过 2 分钟无法检查新消息。上次成功时间 · ','No successful check for over 2 minutes. Last check · ')+localTime(data.lastPoll):
    data.lastPoll?t('上次检查新消息 · ','Last checked for messages · ')+localTime(data.lastPoll):t('等待首次检查新消息','Waiting for the first check');
  $('pairHelp').hidden=!pollError;
  const ready=data.connected&&!pollError&&(local||data.oauthConnected&&data.activeSubscriptions>0&&!badHost);
  const busyInbox=counts?.uncertain||counts?.sending||counts?.pending||data.pending;
  $('manual').textContent=ready?t('请自行核对','Manual check'):t('待准备','Not ready');
  if(!local){
    $('phoneTest').hidden=!ready;
    $('sendOnce').hidden=$('copyMessage').hidden=$('optional').hidden=!!busyInbox;
    $('hold').hidden=!busyInbox;
    $('waitForSetup').hidden=!!ready;
  }
  const records=t('查看记录','View counts');
  if(!data.connected)return pairing();
  if(counts?.uncertain)return show('check','warning',records,t('有回复需要核对','Check your replies'),t('无法确认回复是否发出。先在手机上查看和 ClawBot 的聊天记录，不要重发。','Outcome unknown. Check the original chat on your phone. Do not resend.'),true);
  if(pollError)return show('pair','pairHelp',t('检查绑定','Check pairing'),t('检查微信连接','Check WeChat'),health.textContent,true);
  if(local)return show('check','refresh',records,t('本机模式 · 微信已绑定','Local mode · WeChat paired'),t('给 ClawBot 发一条测试消息，看看「待回复」是否增加了 1。','Send ClawBot one test message. Check that Pending goes up by one.'));
  if(badHost)return show('subscribe','attempt',t('核对主机','Check host'),t('请核对回调主机','Verify the callback host'),$('guidance').textContent,true);
  if(!data.oauthConnected)return show('plugin','copyEndpoint',t('查看 MCP 地址','View MCP URL'),t('授权 ChatGPT 插件','Authorize the ChatGPT plugin'),t('复制地址，到 ChatGPT 插件里添加自定义 MCP 服务器。','Add a custom MCP server in ChatGPT Plugins using your URL.'));
  if(!data.activeSubscriptions){
    if(!data.callbackConfigured&&data.lastCallbackAttempt)return show('subscribe','attempt',t('核对请求','Check request'),t('检查订阅请求','Review the subscription request'),t('核对回调主机和时间，确认来自你刚才的操作。','Check the host and time against your own request.'),true);
    return show('subscribe','copyInstruction',t('查看订阅指令','View instructions'),t('让 Dot 订阅微信消息','Ask Dot to subscribe'),t('在 ChatGPT 里把指令发给你的 Dot。等这里显示「订阅有效」和到期时间后再测试。','Send the instructions to your Dot in ChatGPT. Wait for “Active” and an expiration time before testing.'));
  }
  if(data.failedEvents>0)return show('subscribe','failure',t('查看处理方法','Review failures'),t('有些通知没能发给 Dot','Some notifications failed'),$('failure').textContent,true);
  if(counts?.sending)return show('check','counts',records,t('回复发送中','Sending a reply'),t('请稍候，先不要重发。','Please wait. Do not resend.'));
  if(counts?.pending||data.pending)return show('check','counts',records,t('有消息等待回复','Messages pending'),t('看看 Dot 是否在等你确认。如果是订阅前的消息，请让 Dot 用 wechat_receive 查看。','Check Dot for approval prompts. Ask Dot to use wechat_receive to check messages sent before you subscribed.'));
  show('check','copyMessage',t('查看测试消息','View test message'),t('在手机上查看回复','Check the reply on your phone'),t('订阅已生效。给 ClawBot 发一条测试消息，看看手机上是否只收到一条回复，代号是否正确。','Your subscription is active. Send ClawBot one test message. Look for exactly one reply with the correct code.'));
}
function display(data){
  if(typeof data.connected!=='boolean')throw Error();
  $('login').hidden=$('lang').hidden=true;$('panel').hidden=$('tools').hidden=false;$('root').className='';
  if(data.connected||qr.hidden)tag('bound',data.connected,t('已绑定','Connected'),t('未绑定','Unpaired'));
  $('unbound').hidden=data.connected;
  if(data.connected)stop();
  if(!local){
    tag('oauth',data.oauthConnected,t('已授权','Authorized'),t('未确认授权','Unconfirmed'));
    tag('events',data.activeSubscriptions>0,t('订阅有效','Active'),t('无有效订阅','Inactive'));
    subscription(data);
  }
  overview(data);
  if(!local&&(!$('failure').hidden||data.lastCallbackAttempt&&data.lastCallbackAttempt.hostname!==trustedHost))$('subscribe').open=true;
  if(!$('pairHelp').hidden)$('pair').open=true;
  for(const key of ['pending','sending','sent','uncertain']){
    const n=data.messageCounts?.[key]??(key==='pending'?data.pending:null);
    $(key).textContent=Number.isSafeInteger(n)?String(n):'—';
  }
  $('warning').hidden=!data.messageCounts?.uncertain;
}
async function call(path,body){
  const res=await fetch(path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(45000)});
  if(!token)throw Error();
  if(!res.ok)throw res.status;
  return res.json();
}
async function run(action){
  if(busy)return;
  busy=true;notice.textContent='';const buttons=document.querySelectorAll('button:not(#logout)');
  buttons.forEach(b=>b.disabled=true);
  try{await action();}
  catch(code){
    if(code===401||code===403||$('panel').hidden)lock();
    else if(!$('unbound').hidden){
      qrStatus.className='warn';
      qrStatus.textContent=qr.hidden?t('请先刷新状态，仍未绑定时再获取二维码。','Refresh status first. Request a QR code if still unpaired.'):
        t('暂时无法确认。请查看手机提示，再点「检查扫码结果」。','Check WeChat on your phone, then select Check scan.');
      pairing();
    }
    notice.textContent=code===401?t('令牌无效，请核对后再登录。','Invalid token. Check the token and try again.'):code===403?t('访问被拒绝，请核对部署地址。','Access denied. Check the deployment URL.'):t('请求未确认。请先刷新状态或检查扫码结果，避免重复操作。','Could not confirm the request. Refresh status or check the scan before trying again.');
  }finally{busy=false;buttons.forEach(b=>b.disabled=false);}
}
async function refresh(){display(await call('/api/status'));}
$('auth').onsubmit=e=>{
  e.preventDefault();if(busy)return;
  token=$('token').value.trim();$('token').value='';
  if(token)run(refresh);
};
$('status').onclick=$('refresh').onclick=()=>run(refresh);
setInterval(()=>{
  if(token&&!$('panel').hidden&&!busy&&document.visibilityState==='visible'&&qr.hidden&&$('verify').hidden&&timer===undefined)run(refresh);
},20000);
function schedule(){clearTimeout(timer);timer=setTimeout(()=>busy?schedule():run(()=>poll()),2600);}
async function poll(pin){
  clearTimeout(timer);timer=undefined;
  const {status}=await call('/api/login/status',pin?{pin}:{});
  qrStatus.className='';
  if(status==='confirmed'){stop();await refresh();return;}
  if(['need_verifycode','confirmed_but_need_verifycode'].includes(status)){
    $('bound').textContent=t('待验证','PIN needed');$('verify').hidden=false;qrStatus.textContent=t('请按手机提示完成验证。','Enter the PIN shown on your phone.');
    pairing();$('pin').focus();return;
  }
  if(['wait','preparing','scaned','scaned_but_redirect'].includes(status)){
    $('verify').hidden=true;$('connect').hidden=!qr.hidden;
    $('bound').textContent=status.startsWith('scaned')?t('待手机确认','Confirm on phone'):t('待扫码','Awaiting scan');
    qrStatus.textContent=status.startsWith('scaned')?t('已扫码，请在微信确认。','Scanned. Confirm in WeChat.'):t('等待本人扫码，页面会自动检查。二维码请勿分享。','Checking automatically. Scan with WeChat and keep the code private.');
    pairing();schedule();return;
  }
  stop();$('bound').textContent=t('未绑定','Unpaired');qrStatus.className='warn';qrStatus.textContent=status==='expired'?t('二维码已过期，请重新生成。','QR code expired. Create a new one.'):status==='verify_code_blocked'?t('验证码已锁定，请按微信提示稍后再试。','PIN locked. Follow the instructions in WeChat and try later.'):t('本次绑定未完成，请先核对微信提示并刷新状态。','Pairing incomplete. Check WeChat and refresh status.');
  pairing();
}
$('connect').onclick=()=>run(async()=>{
  stop();qrStatus.textContent=t('正在获取二维码…','Getting a QR code…');
  const data=await call('/api/login/start',{});
  if(typeof data.qrDataUrl!=='string'||data.qrDataUrl.length>1000000||!data.qrDataUrl.startsWith(qrPrefix)||!/^[A-Za-z0-9+/]+={0,2}$/.test(data.qrDataUrl.slice(qrPrefix.length)))throw Error();
  $('bound').textContent=t('待扫码','Awaiting scan');
  qr.src=data.qrDataUrl;qr.hidden=false;$('connect').hidden=true;$('poll').hidden=false;
  qrStatus.textContent=t('用本人微信扫码，请勿分享。页面会自动检查。','Scan in your own WeChat app. Keep the code private. Checking automatically.');
  pairing();schedule();
});
$('poll').onclick=()=>run(()=>poll());
$('verify').onsubmit=e=>{
  e.preventDefault();const pin=$('pin').value;$('pin').value='';
  if(/^[0-9]{4,10}$/.test(pin))run(()=>poll(pin));
};
for(const b of document.querySelectorAll('[data-copy]')){
  const label=b.textContent;
  b.onclick=async()=>{
    try{await navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent=t('已复制','Copied');setTimeout(()=>b.textContent=label,1500);}
    catch{notice.textContent=t('无法访问剪贴板，请手动选择并复制。','Clipboard unavailable. Select and copy the text manually.');}
  };
}
$('disconnect').onclick=()=>{
  if(confirm(t('断开微信会清除本服务的绑定、消息和订阅，保留 OAuth 授权。确认断开？','Disconnect WeChat and clear its binding, messages and subscriptions from the bridge? OAuth access will remain.')))
    run(async()=>{await call('/api/disconnect',{});stop();await refresh();});
};
if(!local)$('revoke').onclick=()=>{
  if(confirm(t('将撤销当前插件授权和订阅。重新连接需再次授权，确认撤销？','Revoke plugin access and the subscription? Reconnecting requires authorization.')))
    run(async()=>{await call('/api/oauth/revoke',{});await refresh();});
};
</script></body></html>`;
  return new Response(html, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  } });
}
