import {copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const {version,homepage,repository}=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
const repo=repository.url.replace(/^git\+/,'').replace(/\.git$/,'');
const output=join(root,'dist');
rmSync(output,{recursive:true,force:true});
for(const dir of ['assets','zh'])mkdirSync(join(output,dir),{recursive:true});
// Keep this list explicit. The Worker, private state and build inputs must never go to Pages.
for(const file of ['style.css','ui.js','mark.svg','orbit.svg','flow.svg'])
  copyFileSync(join(root,'site/assets',file),join(output,'assets',file));
writeFileSync(join(output,'_headers'),`/*
  Content-Security-Policy: default-src 'none'; img-src 'self'; script-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);
writeFileSync(join(output,'404.html'),'<!doctype html><meta charset="utf-8"><title>404 · im-dot</title><p>404 · <a href="/">im-dot</a></p>');
for(const zh of [false,true]){
 const t=(en,cn)=>zh?cn:en;
 const doc=file=>repo+'/blob/main/docs/'+file+'.md';
 const guide=doc(t('deploy.en','deploy'));
 const title=t('im-dot — Chat with your Dot on WeChat','im-dot — 在微信里找你的 Dot');
 const intro=t('Talk to your existing ChatGPT Dot in a private WeChat chat. Run the bridge on your computer or keep it online with Cloudflare.',
 '用微信私聊你原来的 ChatGPT Dot。可以在自己电脑上运行，也可以部署到 Cloudflare，合上电脑继续聊。');
 const html=`<!doctype html>
<html lang="${t('en','zh-CN')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${intro}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${intro}"><meta property="og:type" content="website">
<link rel="canonical" href="${homepage}${zh?'zh/':''}"><link rel="alternate" hreflang="en" href="${homepage}"><link rel="alternate" hreflang="zh-CN" href="${homepage}zh/">
<link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/ui.js"></script></head>
<body>
<header><a href="${zh?'/zh/':'/'}" class="logo"><img alt="" src="/assets/mark.svg">im-dot</a>
<nav><a class="guide" href="${guide}">${t('Setup guide','部署指南')}</a><a lang="${t('zh-CN','en')}" href="${t('/zh/','/')}">${t('中文','English')}</a>
<a class="btn" href="${repo}">GitHub <span aria-hidden="true">↗</span></a></nav></header>
<main>
<section class="hero"><div><div class="meta">${t('Open source','开源项目')} &nbsp; / &nbsp; v${version} ${t('preview','预览版')}</div>
<h1>${t('Your Dot,<br>in <em>WeChat.</em>','在<em>微信</em>里，<br>找你的 Dot。')}</h1>
<p class="lede">${intro}</p>
<div class="ctas"><a class="btn primary" href="#get-started">${t('Get started','开始使用')} <span aria-hidden="true">↓</span></a>
<a href="${guide}">${t('Read the guide','查看部署指南')} &nbsp;↗</a></div></div>
<figure><div class="bubble out"><small>${t('You · WeChat','我 · 微信')}</small>${t('Name a café for night owls.<br>Two words.','给一家深夜咖啡馆起个名字。<br>只要四个字。')}</div>
<div class="bubble in"><small>Dot</small>${t('Midnight Roast.','月下烘焙。')}</div><figcaption>${t('Illustrative conversation','示例对话')}</figcaption></figure></section>
<section id="get-started"><div><h2>${t('Where will it run?','在哪里运行？')}</h2>
<div class="tabs" role="group" aria-label="${t('Runtime','运行方式')}"><button data-mode="setup" aria-pressed="true">Cloudflare</button><button data-mode="local" aria-pressed="false">${t('Local','本机')}</button></div>
<div id="setup"><p>${t('Use your own Workers account. Pair ClawBot, authorize the plugin in ChatGPT, then ask Dot to subscribe. Your computer can sleep.','部署到自己的 Workers 账号。微信扫码绑定 ClawBot，在 ChatGPT 授权插件，然后让 Dot 订阅来信。电脑可以休眠。')}</p>
<a class="textlink" href="${guide}">${t('Cloudflare walkthrough','Cloudflare 部署步骤')} ↗</a></div>
<div id="local" hidden><p>${t('Run the dashboard and inbox on this computer. For remote Dot events, add a stable HTTPS proxy and keep the computer awake.','本机即可打开管理页、接收微信来信。要让远端 Dot 收到事件，需要配置固定 HTTPS 反向代理并保持电脑在线。')}</p>
<a class="textlink" href="${doc('local')}">${t('Local setup and HTTPS','本机和 HTTPS 配置')} ↗</a></div>
<noscript><a class="textlink" href="${doc('local')}">${t('Local setup','本机配置')}</a></noscript></div>
<div><div class="terminal"><div>Terminal <button id="copy" hidden>${t('Copy','复制')}</button></div>
<pre><code>git clone ${repo}.git
cd im-dot
npm ci
npm run setup</code></pre></div>
<p class="code-note">${t('Use Git and Node.js 22 with npm. Automatic replies require WeChat ClawBot and a Dot with custom MCP servers and events enabled. Pairing can replace a previous bot.','准备 Git、Node.js 22 和 npm。自动回复需开通微信 ClawBot，且 Dot 支持自定义 MCP 服务和事件。扫码可能替换原助手。')}</p></div></section>
<section class="proof"><div><div class="meta">${t('Field notes','真实测试')} &nbsp; / &nbsp; 2026-12-30</div><h2>${t('What worked on a phone','手机上验证到了哪一步')}</h2>
<a class="textlink" href="${doc('acceptance')}">${t('See the test log (中文)','查看验收记录')} ↗</a></div>
<div><p>${t('One reply to a queued message reached the phone. For a later message, WeChat’s API accepted the automatic reply within 28 seconds of queueing. Its arrival time on the phone is unknown.','一条订阅前的来信由 Dot 补查并回复，手机已确认收到。另一条新消息入队后，微信接口在 28 秒内受理了自动回复，手机到达时间未知。')}</p>
<p>${t('Returning original PNG, JPEG and MP4 files up to 3 MiB has only been tested in simulation. Follow-up conversations and automatic renewal still need live testing.','PNG、JPEG 和 MP4 原件回传仅通过模拟测试，单件上限 3 MiB。多轮追问和自动续订仍待实测。')}</p></div></section>
</main>
<footer><span>im-dot &nbsp;·&nbsp; <a href="${repo}/blob/main/LICENSE">MIT</a> &nbsp;·&nbsp; <a href="${repo}/blob/main/THIRD_PARTY_NOTICES.md">${t('Credits','致谢')}</a> &nbsp;·&nbsp; <a href="${doc('local')}">${t('Local setup','本机指南')}</a></span>
<span>${t('Independent of OpenAI and Tencent.','独立开源项目，与 OpenAI 和腾讯无隶属关系。')}</span></footer>
</body></html>`;
 writeFileSync(join(output,zh?'zh/index.html':'index.html'),html);
}
