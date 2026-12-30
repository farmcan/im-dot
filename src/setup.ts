/** Single-owner UI. The only session credential lives in this tab's memory. */
export function setupPage(url?: URL, localRuntime = false): Response {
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
[hidden]{display:none!important} *{box-sizing:border-box}
:root{font:15px/1.6 system-ui,-apple-system,"PingFang SC",sans-serif;color:#192f2a;background:#f3f6f4;--green:#10664d;--border:#dae4df}
body{margin:0;background:radial-gradient(ellipse at top,#deeee6,transparent 540px);min-height:100svh;padding:30px 16px}
main{margin:auto;max-width:708px}main.locked{max-width:430px;padding-top:max(10px,9svh)}
header,.line,.brand,.actions{display:flex;align-items:center;gap:10px}header,.line{justify-content:space-between}header{margin-bottom:20px}
.locked header{margin-bottom:16px}.brand{font-size:23px;font-weight:760;letter-spacing:-1px}
.mark{display:grid;place-items:center;background:#113e33;border-radius:11px 11px 11px 3px;width:34px;height:31px}
.mark:before{content:"";background:#a3efbf;width:12px;aspect-ratio:1;border-radius:50%}
section{background:white;border:1px solid var(--border);border-radius:17px;padding:20px 23px;margin-bottom:12px;box-shadow:0 4px 14px #17352704}
#login{padding:28px;box-shadow:0 16px 44px #1735270a}
h1,h2,p{margin:0}h1{font-size:22px;margin-bottom:14px}h2{font-size:17px}h2 span{font:600 13px monospace;color:var(--green);margin-right:11px}
p,label,footer,summary{font-size:14px;color:#50635b}p{margin:9px 0}p:last-child{margin-bottom:0}label{display:block;font-weight:550;margin-bottom:6px}
input,button{font:inherit;font-size:14px;border-radius:9px;border:1px solid #cddbd3;min-height:40px;padding:8px 14px;color:inherit;background:white}
input{font-size:16px;width:100%;min-width:0}button{cursor:pointer;font-weight:560;flex:none}button:hover{filter:brightness(.96)}
button:disabled{opacity:.55;cursor:wait}button.primary{color:white;background:var(--green);border-color:var(--green)}
:focus-visible{outline:3px solid #6bcca1;outline-offset:2px}
#enter{width:100%;margin-top:16px;height:45px}.fine,footer{font-size:13px;color:#53655b}.fine{margin-top:15px}
.tag{font-size:12px;color:#57695e;background:#eef2ef;padding:3px 10px;border-radius:20px;white-space:nowrap}.ok{color:#10664d;background:#e3f7eb}
code,.copy{background:#f3f6f4;font:13px/1.6 ui-monospace,monospace;overflow-wrap:anywhere;display:block;padding:10px 12px;border-radius:9px}
.copy{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0}.copy button{min-height:34px;padding:4px 10px}#instruction{font:14px/1.6 system-ui}
.copy span{min-width:0}.copy #instruction{flex:1 1 340px}#attempt,#expiry{overflow-wrap:anywhere}
#command{white-space:pre-wrap;margin:8px 0;color:#192f2a}#callback:last-child{margin-bottom:0}
.steps{list-style:decimal;padding-left:22px;color:#50635b;font-size:14px;margin:12px 0 0}.steps li+li{margin-top:6px}
.steps strong{font-weight:600;color:#173c33}
#notice:not(:empty),.warn{background:#fef3dd;color:#7e4c10;padding:11px 14px;border-radius:10px;margin:12px 0;font-size:13px;overflow-wrap:anywhere}
#notice{position:sticky;top:10px;z-index:1}#qr{display:block;width:min(236px,100%);margin:auto}
#counts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:14px;text-align:center;color:#52665f;font-size:12px}
#counts div{background:#f2f6f3;padding:8px 0;border-radius:9px}b{display:block;font-size:20px;color:#173c33;font-variant-numeric:tabular-nums}
.actions{flex-wrap:wrap}footer{padding:10px 4px}summary{cursor:pointer}footer button{color:#903e35;margin-top:9px}

a{color:var(--green);font-weight:600;text-underline-offset:3px}
#lang{font-size:14px;padding:8px 4px}
#mode{margin:0 0 3px;color:var(--green);font-weight:600;font-size:13px}
#help{border-top:1px solid var(--border);margin-top:20px;padding-top:15px}
#help p{font-size:13px;margin:0 0 6px}
#help .path{display:inline;padding:2px 4px;color:#274338}
#summary{display:flex;align-items:flex-start;gap:12px;background:#e2f3e9;border-color:#c5e4d3}
#summary:before{content:"";flex:none;width:9px;height:9px;background:var(--green);border-radius:50%;margin-top:10px}
#summary p{margin:3px 0 0;color:#284c3e}
#summary.alert{background:#fff4dd;border-color:#ead5ac}
#summary.alert p,#summary.alert h2{color:#744909}
#summary.alert:before{background:#a35e08}
#counts div{min-width:0;overflow-wrap:anywhere}
.line{flex-wrap:wrap}
@media(max-width:510px){section,#login{padding:17px}body{padding:20px 12px}.copy,header{flex-wrap:wrap}.line{gap:5px}h2{font-size:16px}.actions{gap:6px}button{padding:8px 10px}.brand{font-size:21px}#counts{grid-template-columns:repeat(2,1fr)}}
</style></head><body>
<main id="root" class="locked">
<header><div class="brand"><span class="mark"></span>im-dot</div>
<a id="lang" href="${t('/?lang=en','/')}" lang="${t('en','zh-CN')}">${t('English','简体中文')}</a>
<div id="tools" hidden class="actions"><button id="status">${t('刷新状态','Refresh')}</button><button id="logout">${t('退出','Sign out')}</button></div></header>
<p id="notice" role="status"></p>
<section id="login">
<p id="mode">${local?t('本地模式 · 微信收信','Local mode · WeChat inbox'):t('个人微信 · ChatGPT Dot','Personal WeChat · ChatGPT Dot')}</p>
<h1>${t('登录管理页','Sign in to your dashboard')}</h1>
<form id="auth" autocomplete="off"><label for="token">${t('管理令牌','Management token')}</label>
<input id="token" type="password" autocomplete="off" spellcheck="false" required placeholder="${t('输入 BRIDGE_TOKEN','Enter BRIDGE_TOKEN')}">
<button id="enter" class="primary">${t('登录','Sign in')}</button></form>
<p class="fine">${t('令牌仅在当前页面使用。刷新或退出后需要重新输入。','The token stays in this tab. Sign in again after reloading or signing out.')}</p>
<div id="help">
<p>${t('在项目目录的','Open')} <code class="path">${secrets}</code> ${t('中找到 BRIDGE_TOKEN。请勿发给 Dot 或其他人。','in the project and find BRIDGE_TOKEN. Keep it out of chat.')}</p>
<p>${t('macOS 可在项目目录运行以下命令复制令牌','On macOS, copy the token from your project directory')}</p>
<code>${copyToken}</code></div>
${local?t('<p class="fine">本机可以收取微信来信。云端 Dot 需要稳定的公网 HTTPS 地址。</p>','<p class="fine">You can receive WeChat messages locally. Cloud-hosted Dot requires a stable public HTTPS URL.</p>'):''}
</section>
<div id="panel" hidden>
<section id="summary" role="status"><div><h2 id="next"></h2><p id="detail"></p></div></section>
<section>
<div class="line"><h2><span>01</span>${t('绑定个人微信','Pair WeChat')}</h2><span id="bound" class="tag"></span></div>
<div id="unbound">
<p>${t('只用本人的微信扫码。如果 ClawBot 已连其他助手，继续绑定可能会替换原连接，请先核对。','Scan with your own WeChat account. Pairing may replace another assistant connected to ClawBot.')}</p>
<div class="actions"><button id="connect" class="primary">${t('生成绑定二维码','Create QR code')}</button><button id="poll">${t('检查扫码结果','Check scan')}</button></div>
<img id="qr" hidden alt="${t('用本人微信扫码绑定 ClawBot','Scan with WeChat to pair ClawBot')}">
<p id="scan" role="status"></p>
<form id="verify" hidden autocomplete="off"><label for="pin">${t('输入你手机上显示的 4 至 10 位数字','Enter the 4 to 10 digits shown on your phone')}</label>
<div class="line"><input type="password" id="pin" inputmode="numeric" pattern="[0-9]{4,10}" maxlength="10" required autocomplete="off"><button class="primary">${t('确认验证码','Verify PIN')}</button></div></form>
</div>
<p id="health"></p>
</section>
${local?'':`<section id="plugin">
<div class="line"><h2><span>02</span>${t('授权 ChatGPT 插件','Connect ChatGPT')}</h2><span class="tag" id="oauth"></span></div>
<p>${t('在','Open')} <a href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer">${t('ChatGPT 插件','ChatGPT Plugins')}</a> ${t('里添加自定义 MCP 服务器，粘贴下方地址，选择 OAuth。确认授权页是自己的域名后，输入管理令牌。不要把令牌发给 Dot。','and add a custom MCP server. Paste the URL below and choose OAuth. Enter the management token only on your own domain. Never send it to Dot.')}</p>
<div class="copy"><span id="endpoint"></span><button data-copy="endpoint">${t('复制地址','Copy URL')}</button></div>
<p class="fine">${t('仅支持一个授权连接。重新授权会撤销原连接和订阅。','One connection at a time. Reauthorizing replaces your previous connection and subscription.')}</p>
</section>
<section id="subscribe">
<div class="line"><h2><span>03</span>${t('让 Dot 订阅新消息','Subscribe with Dot')}</h2><span class="tag" id="events"></span></div>
<p>${t('在原来的 Dot 对话中发送下面的指令，按平台提示确认。','Paste these instructions into your existing Dot chat. Confirm any prompts in ChatGPT.')}</p>
<div class="copy"><span id="instruction">${t('请用 im-dot 订阅 message.created，仅处理我绑定的微信本人私聊。用 wechat_receive 读取新消息，按原 messageId 用 wechat_reply 回复一次。按需用 wechat_read_media 读取附件，仅在我明确要求原件时改用 wechat_reply_media。结果不明时不要重发。其他操作先征得我的同意。','Use im-dot to subscribe to message.created for my own paired WeChat private chat only. Read new messages with wechat_receive. Reply once with wechat_reply using the original messageId. Use wechat_read_media as needed. Use wechat_reply_media instead of text only when I explicitly request the original attachment. If the outcome is unknown, do not resend. Ask me before doing anything else.')}</span><button data-copy="instruction">${t('复制指令','Copy instructions')}</button></div>
<p id="attempt"></p>
<div class="warn" id="callback" hidden><span id="guidance"></span>
<div id="deploy" hidden><code id="command"></code>${t('部署完成后刷新状态，再让 Dot 订阅一次。','Refresh after deploying, then ask Dot to subscribe again.')}</div></div>
<p id="expiry" class="fine"></p>
<p id="failure" class="warn" hidden>${t('部分事件未能通知 Dot。请让 Dot 用 wechat_receive 检查待回复消息，先核对微信记录，避免重复回复。','Some notifications failed. Ask Dot to inspect wechat_receive. Check your chat before requesting replies.')}</p>
</section>`}
<section>
<div class="line"><h2><span>${local?'02':'04'}</span>${local?t('检查微信来信','Check the inbox'):t('在微信确认实收','Verify on your phone')}</h2><button id="refresh">${t('刷新记录','Refresh counts')}</button></div>
${local?`<p>${t('用绑定的微信给 ClawBot 发一条无隐私的测试消息，检查待回复数。本机模式需要保持服务运行，云端 Dot 订阅还需要稳定的公网 HTTPS 地址。','Send a harmless test message to ClawBot from the paired account and check the pending count. Keep the local service running. Cloud-hosted Dot requires a stable public HTTPS URL.')}</p>`:`
<p>${t('在微信里给同一个 ClawBot 连续发两轮消息。用下面的随机代号即可，无需提供个人信息。','Use this random code to test two messages in the same ClawBot chat.')}</p>
<ol class="steps">
<li>${t('先发「记住代号 ','Send “Remember the code ')}<strong id="sample"></strong>${t('，只回复收到」。等微信收到一次「收到」。','. Reply only OK.” Wait for one OK.')}</li>
<li>${t('再发「刚才的代号是什么？只回复代号」。确认微信只收到一次 ','Ask “What was the code? Reply with just the code.” Check for exactly one reply with ')}<strong id="expected"></strong>${t('。','.')}</li>
</ol>
<p class="fine">${t('以手机实收为准。重新加载页面会更换代号。','Confirm delivery on your phone. Reloading generates a new code.')}</p>`}
<div id="counts"><div>${t('待回复','Pending')}<b id="pending"></b></div><div>${t('发送中','Sending')}<b id="sending"></b></div><div>${t('接口受理','API accepted')}<b id="sent"></b></div><div>${t('结果不明','Unknown')}<b id="uncertain"></b></div></div>
<p id="warning" class="warn" hidden>${t('有发送结果未确认。先核对微信原会话，避免重复发送。','Some replies have an unknown outcome. Check the original chat before retrying.')}</p>
<p class="fine">${t('页面可见且空闲时每 20 秒更新一次。仅可回传本人发来的原附件，每件最多 3 MiB。','Updates every 20 seconds while this page is visible and idle. Only original attachments up to 3 MiB can be returned.')}</p>
</section>
<footer><details><summary>${t('管理连接','Manage connections')}</summary>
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
  clearTimeout(timer);timer=undefined;qr.hidden=true;qr.removeAttribute('src');$('verify').hidden=true;$('pin').value='';qrStatus.textContent='';$('connect').hidden=false;
}
function lock(){
  token='';$('token').value='';stop();$('panel').hidden=$('tools').hidden=true;$('login').hidden=$('lang').hidden=false;$('root').className='locked';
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
    'npm run deploy'
  ].join('\\n'):'';
  let hint='';
  if(last&&!matched)hint=t('回调主机与预期不符，请勿放行。请核对插件来源和发起订阅的 Dot 会话。','Unexpected callback host. Do not allow it. Verify the plugin and your Dot conversation.');
  else if(!data.callbackConfigured){
    if(!last)hint=t('默认关闭回调。先请 Dot 尝试订阅，再刷新状态，核对本次请求的主机和时间。','Callbacks are disabled. Ask Dot to subscribe, then check the host and time of the request.');
    else if(canConfigure)hint=t('请确认上方请求来自你刚发起的订阅。确认后在项目根目录依次运行以下命令，预检成功后再部署。','Verify that you just requested this subscription. Run these commands in the project directory. Deploy only after preflight passes.');
    else hint=t('请先打开实际部署的 workers.dev 管理页，再核对回调配置。','Open the dashboard on your deployed workers.dev domain and check callbacks.');
  }else if(!data.activeSubscriptions)hint=t('已配置回调。请让 Dot 订阅新消息，再刷新状态。','Callbacks enabled. Ask Dot to subscribe, then refresh.');
  $('guidance').textContent=hint;$('callback').hidden=!hint;
  const failed=Number.isSafeInteger(data.failedEvents)?data.failedEvents:null;
  $('expiry').textContent=t('订阅到期 · ','Expires · ')+(data.subscriptionExpiresAt?localTime(data.subscriptionExpiresAt):'—')+t('　投递失败 · ','　Failed events · ')+(failed??'—');
  $('failure').hidden=!(failed>0);
}
function overview(data){
  const counts=data.messageCounts;
  const badHost=!local&&data.lastCallbackAttempt&&data.lastCallbackAttempt.hostname!==trustedHost;
  const paused=data.pausedUntil>Date.now();
  const stale=data.lastPoll&&Date.now()-new Date(data.lastPoll).getTime()>120000;
  const health=$('health');
  health.classList.toggle('warn',!!(data.connected&&(paused||stale||data.lastError)));
  health.textContent=!data.connected?'':paused?t('收信暂停至 ','Polling paused until ')+localTime(data.pausedUntil):
    data.lastError?t('上次收信失败，请稍后检查微信连接。','Last poll failed. Check your WeChat connection shortly.'):
    stale?t('超过 2 分钟未成功收信，上次检查 · ','No successful poll for over 2 minutes. Last check · ')+localTime(data.lastPoll):
    data.lastPoll?t('上次成功检查收信 · ','Last successful poll · ')+localTime(data.lastPoll):t('等待首次收信检查','Waiting for the first poll');
  function show(title,detail,alert=false){
    $('next').textContent=title;
    $('detail').textContent=detail;
    $('summary').classList.toggle('alert',alert);
  }
  if(!data.connected)return show(t('先绑定本人微信','Pair your WeChat account'),t('生成二维码后，用微信扫一扫。','Create a QR code below and scan it with WeChat.'));
  if(counts?.uncertain)return show(t('有回复需要核对','Check your replies'),t('发送结果不明，请先在手机核对原会话，避免重发。','Delivery is uncertain. Check the original chat to avoid duplicate replies.'),true);
  if(paused||stale||data.lastError)return show(t('检查微信连接','Check WeChat'),health.textContent,true);
  if(local)return show(t('本地模式 · 微信已绑定','Local mode · WeChat paired'),t('在微信发一条测试消息，查看待回复数。云端 Dot 需要公网 HTTPS 地址。','Send a test message and check the pending count. Cloud-hosted Dot needs public HTTPS.'));
  if(badHost)return show(t('请核对回调主机','Verify the callback host'),$('guidance').textContent,true);
  if(!data.oauthConnected)return show(t('下一步 · 授权 ChatGPT','Next · Connect ChatGPT'),t('复制第 2 步的地址，添加自定义 MCP 服务器。','Copy the URL in step 2 to add a custom MCP server.'));
  if(!data.activeSubscriptions)return show(t('下一步 · 订阅新消息','Next · Subscribe with Dot'),
    !data.callbackConfigured&&data.lastCallbackAttempt?t('请核对第 3 步的回调主机和时间。','Check the callback host and time in step 3.'):
    t('把第 3 步的指令发给原 Dot，按提示确认。','Send the instructions in step 3 to your existing Dot and confirm any prompts.'));
  if(data.failedEvents>0)return show(t('有事件未送达 Dot','Some notifications failed'),$('failure').textContent,true);
  if(counts?.sending)return show(t('回复发送中','Sending a reply'),t('请稍候，先不要重发。','Please wait before sending anything again.'));
  if(counts?.pending)return show(t('有消息等待回复','Messages pending'),t('查看 Dot 是否在等待你的确认。','Check whether Dot is waiting for your approval.'));
  show(t('微信已绑定 · 订阅有效','WeChat paired · Subscription active'),t('按第 4 步在手机核对回复。接口受理和手机实收需要分别确认。','Follow step 4 and check your phone. API acceptance alone cannot confirm delivery.'));
}
function display(data){
  if(typeof data.connected!=='boolean')throw Error();
  $('login').hidden=$('lang').hidden=true;$('panel').hidden=$('tools').hidden=false;$('root').className='';
  tag('bound',data.connected,t('已绑定','Connected'),t('待扫码','Awaiting scan'));$('unbound').hidden=data.connected;
  if(data.connected)stop();
  if(!local){
    tag('oauth',data.oauthConnected,t('已授权','Authorized'),t('未确认授权','Not authorized'));
    tag('events',data.activeSubscriptions>0,t('订阅有效','Active'),t('无有效订阅','Inactive'));
    subscription(data);
  }
  overview(data);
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
  if(status==='confirmed'){stop();await refresh();return;}
  if(['need_verifycode','confirmed_but_need_verifycode'].includes(status)){
    $('verify').hidden=false;$('pin').focus();qrStatus.textContent=t('请按手机提示完成验证。','Enter the PIN shown on your phone.');return;
  }
  if(['wait','preparing','scaned','scaned_but_redirect'].includes(status)){
    $('verify').hidden=true;$('connect').hidden=!qr.hidden;
    qrStatus.textContent=status.startsWith('scaned')?t('已扫码，请在微信确认。','Scanned. Confirm in WeChat.'):t('等待本人扫码，页面会自动检查。','Waiting for your scan. Checking automatically.');
    schedule();return;
  }
  stop();qrStatus.textContent=status==='expired'?t('二维码已过期，请重新生成。','QR code expired. Create a new one.'):status==='verify_code_blocked'?t('验证码已锁定，请按微信提示稍后再试。','PIN locked. Follow the instructions in WeChat and try later.'):t('本次绑定未完成，请先核对微信提示并刷新状态。','Pairing incomplete. Check WeChat and refresh status.');
}
$('connect').onclick=()=>run(async()=>{
  stop();const data=await call('/api/login/start',{});
  if(typeof data.qrDataUrl!=='string'||data.qrDataUrl.length>1000000||!data.qrDataUrl.startsWith(qrPrefix)||!/^[A-Za-z0-9+/]+={0,2}$/.test(data.qrDataUrl.slice(qrPrefix.length)))throw Error();
  qr.src=data.qrDataUrl;qr.hidden=false;$('connect').hidden=true;qrStatus.textContent=t('用本人微信扫码，二维码请勿分享。','Scan with your own WeChat. Keep the QR code private.');schedule();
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
