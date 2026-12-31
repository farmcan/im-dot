import {examples} from './demo.mjs';

function icon(key){
  const paths={
    cloud:'M6.5 18.5a5 5 0 0 1-.8-9.9 6.8 6.8 0 0 1 13.2 1.9 4 4 0 1 1-.4 8H6.5Z',
    arrow:'M6 18 18 6M7 6h11v11',
    copy:'M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2ZM15 5V3H3v12h2',
    back:'m14 6-6 6 6 6'
  };
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`;
}

export function page({zh,version,homepage,repo}) {
 const t=(en,cn)=>zh?cn:en;
 const doc=file=>repo+'/blob/main/docs/'+file+'.md';
 const guide=doc(t('deploy.en','deploy'));
 const deploy='https://deploy.workers.cloudflare.com/?url='+repo;
 const install=repo+'/blob/main/INSTALL.md';
 const prompt=t(`Use ${install} to connect my existing ChatGPT Dot to WeChat on Cloudflare. Keep any existing connection and let me handle secrets, QR pairing and OAuth.`,
 `请按 ${install} 把我现有的 ChatGPT Dot 接入微信，优先用 Cloudflare，保留已有连接，密钥、扫码和授权由我自己操作。`);
 const title=t('im-dot · ChatGPT Dot for WeChat','im-dot · 在微信里用 ChatGPT Dot');
 const intro=t('Send a task to ClawBot in WeChat. Your ChatGPT Dot replies in the same chat.',
 '在微信里给 ClawBot 发条消息，你的 ChatGPT Dot 会在同一个聊天窗口回复。');
 const description=t('Connect WeChat ClawBot to your ChatGPT Dot. Host im-dot on Cloudflare Workers or your own computer. No model API key required.',
 '把微信 ClawBot 接到你自己的 ChatGPT Dot，发消息、收回复都在微信里。可部署到 Cloudflare Workers 或本机，无需模型 API 密钥。');
 const canonical=homepage+(zh?'zh/':'');
 const suffix=zh?'-zh':'';
 const preview=homepage+'demo/preview'+suffix+'.png';
 const previewAlt=t('A WeChat request and Dot’s reply about the im-dot repository.','在微信里给 Dot 发任务，收到 im-dot 仓库的统计和总结。');
 const cmds=mode=>`git clone ${repo}.git
cd im-dot
npm ci
npm run ${mode}`;
 const external=(url,label)=>`<a class="text-link" href="${url}">${label} ${icon('arrow')}</a>`;
 const deployButton=`<a class="btn primary" href="${deploy}">${icon('cloud')}${t('Deploy to Cloudflare','部署到 Cloudflare')}</a>`;
 const samples=examples(zh);
 const requirements=t('Make sure you have ClawBot in WeChat. Pairing it again can disconnect your current assistant. For replies, you’ll need a Dot and a ChatGPT workspace that supports custom MCP servers and event-triggered tasks.','先在微信里找一下 ClawBot。重新扫码可能会断开已连接的助手。要收到回复，还需要自己的 Dot，且 ChatGPT 工作区支持自定义 MCP 服务器和事件触发任务。');
 const methods=[
   {id:'cloudflare',key:'setup',name:'Cloudflare',title:t('Run im-dot on Cloudflare','让 Cloudflare 帮你收消息'),
    detail:t('Your Worker checks for messages even when your computer is off. You’ll need a workers.dev subdomain and SQLite Durable Objects. Cloudflare and ChatGPT charges may apply.','电脑关机后，Worker 仍能接收微信消息。你的 Cloudflare 账号需要开通 Workers、workers.dev 子域和 SQLite Durable Objects。Cloudflare 和 ChatGPT 都可能产生费用。'),
    action:external(guide,t('Follow the Cloudflare guide','查看云端部署步骤')),
    after:t('Open the address printed in your terminal. The setup guide shows you where to find your sign-in token.','部署完成后，打开终端显示的网址。登录用的管理令牌保存在项目目录里，详见部署指南。')},
   {id:'local',key:'local',name:t('Local','本机'),title:t('Test the inbox on this computer','在本机试收一条微信'),
    detail:t('These commands test incoming messages only. No Dot or Cloudflare account needed. For replies, follow the HTTPS guide instead and keep your computer online.','以下命令只测试收信，无需 Dot 或 Cloudflare 账号。要让 Dot 回复，请先按 HTTPS 指南配置公网地址，并保持电脑在线。'),
    action:external(doc('local')+'#https',t('Host locally with HTTPS','查看本机 HTTPS 指南')),
    after:t('Open 127.0.0.1:8787 and sign in with your local token. If ClawBot is free to pair, scan the code and send a test message. Check that Pending increases by one.','打开 127.0.0.1:8787，用本机的管理令牌登录。如果 ClawBot 还没绑定其他助手，扫码后发条消息，看看「待回复」是否增加一条。')}
 ];
 const cloudSteps=[
   t('Connect GitHub or GitLab to Cloudflare. Choose a new repository and Worker name.','登录 Cloudflare，连接 GitHub 或 GitLab，选一个新仓库和未用过的 Worker 名称。'),
   t('Generate and save a password with at least 32 random letters and digits. Enter it in the secret field and keep the other defaults.','用密码管理器生成并保存至少 32 位的随机字母数字密码，填入密钥栏。其余选项保留默认值。'),
   t('Deploy, then open your Worker URL. Sign in with the password you saved.','部署后打开自己的 Worker 网址，用刚才保存的密码登录。')
 ];
 const command=m=>`<div class="terminal"><div><span>${m.name} &nbsp; / &nbsp; Git + Node.js 22 + npm</span><button hidden id="copy-${m.key}" data-copy="${m.key}" aria-live="polite">${icon('copy')}<span>${t('Copy','复制')}</span></button></div>
<pre><code id="code-${m.key}">${cmds(m.key)}</code></pre></div><p>${m.after}</p>`;
 const steps=[
  [t('WeChat','微信'),t('Scan the QR code','扫码绑定'),t('Open your im-dot dashboard. Scan the code with WeChat and confirm on your phone.','打开你部署的 im-dot 管理页，用微信扫码，在手机上确认。')],
  ['ChatGPT',t('Connect your Dot','连接 Dot'),t('Add the MCP address from your dashboard as a plugin. Authorize it with OAuth, then send Dot the subscription instructions.','把管理页里的 MCP 地址添加到 ChatGPT 插件，完成 OAuth 授权。复制订阅指令发给 Dot。')],
  [t('WeChat','微信'),t('Check for a reply','在微信里试一下'),t('Once the subscription is active, send “Reply only with pineapple” to ClawBot. Look for a single “pineapple” in the chat.','等管理页显示订阅生效，给 ClawBot 发「请只回复菠萝」。只收到一条「菠萝」，就连好了。')]
 ];
 return `<!doctype html>
<html lang="${t('en','zh-CN')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}"><meta name="theme-color" content="#fbfcf9">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${preview}">
<meta property="og:image:width" content="1400"><meta property="og:image:height" content="600"><meta property="og:image:alt" content="${previewAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${preview}"><meta name="twitter:image:alt" content="${previewAlt}">
<link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${homepage}"><link rel="alternate" hreflang="zh-CN" href="${homepage}zh/">
<link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/ui.js"></script></head>
<body>
<header><a href="${zh?'/zh/':'/'}" class="logo"><img alt="" src="/assets/mark.svg">im-dot</a>
<nav><a href="#demo">${t('Demo','演示')}</a><a class="guide" href="${guide}">${t('Setup guide','部署指南')}</a><a lang="${t('zh-CN','en')}" id="language" href="${t('/zh/','/')}">${t('中文','English')}</a>
<a class="gh" href="${repo}">GitHub ${icon('arrow')}</a></nav></header>
<main>
<div class="showcase">
<section class="hero">
<div class="eyebrow">${t('Open source','开源')} <span> / </span> v${version} ${t('preview','预览版')}</div>
<h1>${t('Your Dot <span>in WeChat</span>','在<span>微信</span>里用 Dot')}</h1>
<p>${intro}</p>
<p class="hosting">${t('Self-hosted. No model API key required.','自己部署，无需模型 API 密钥。')}</p>
<div class="ctas">${deployButton}
<button hidden class="btn" id="copy-agent" data-copy="agent" aria-live="polite">${icon('copy')}<span>${t('Copy setup prompt','复制安装指令')}</span></button>
<noscript><a class="btn" href="${install}">${t('Install guide','安装指南')}</a></noscript></div>
<div class="shortcuts"><a href="#cloudflare">${t('Setup steps','部署步骤')}</a><a href="#local">${t('Run locally','本机运行')}</a><a href="#architecture">${t('How it works','工作原理')}</a></div>
<details id="agent"><summary>${t('Preview the prompt for your agent','查看给安装助手的指令')}</summary>
<div><code id="code-agent">${prompt}</code>
<a href="${install}">${t('Read the install guide','查看安装指南')} ${icon('arrow')}</a></div></details>
</section>
<figure id="demo">
<video controls playsinline preload="none" poster="/demo/poster${suffix}.jpg" src="/demo/im-dot${suffix}.mp4" width="1080" height="1920" aria-labelledby="demo-caption" aria-describedby="story-title demo-result">
<a href="/demo/im-dot${suffix}.mp4">${t('Open the MP4','打开 MP4 视频')}</a>
</video>
<figcaption id="demo-caption">${t('Illustrated demo · 15 seconds','实测改编 · 15 秒')}</figcaption>
</figure>
<section class="story" aria-labelledby="story-title">
<h2 id="story-title">${t('7 commits. 0 stars.','7 次提交，0 颗星。')}</h2>
<p id="demo-result">${t('On New Year’s Eve 2026, I asked Dot for a one-line roast of this repo. It checked GitHub and sent the joke, both numbers and a link back to WeChat in about 22 seconds.','2026 年最后一天，我让 Dot 去 GitHub 看看这个项目，写句扎心的年终总结。大约 22 秒后，微信里就收到了这两个数字、一句吐槽和仓库链接。')}</p>
<details><summary>${t('How Dot got the numbers','Dot 从哪儿查到的？')}</summary>
<p>${t('In my original Dot chat, I gave Dot permission to read this public repo’s GitHub page. The numbers came from a copy of the page captured that day. The demo illustrates that exchange.','我在原对话里允许 Dot 只读这个公开仓库。数字来自当天抓取的仓库首页。演示改写了对话，缩短了等待时间。')}</p>
</details>
${external(guide+t('#try-the-github-example','#试试查公开仓库'),t('Try this with your Dot','用自己的 Dot 试一次'))}
</section>
</div>
<section class="demo" aria-label="${t('Example conversation','示例对话')}">
<div class="demo-info">
<h2>${t('More examples','其他对话示例')}</h2>
<div class="examples" hidden role="group" aria-label="${t('Choose an example','选择示例')}">${samples.map(([label],i)=>`<button data-example="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
<p>${t('im-dot only forwards what you send to ClawBot. It can’t read your other WeChat conversations.','im-dot 只转发你私聊 ClawBot 的消息，看不到你和朋友的对话或群聊。')}</p>
</div>
<div class="window">
<div class="bar">${icon('back')}<span>ClawBot</span><span class="dots" aria-hidden="true">•••</span></div>
<div aria-live="polite" aria-atomic="true">${samples.map(([,q,a],i)=>`
<div class="exchange" id="example-${i}"${i?' hidden':''}>
<div class="message ask"><span>${q}</span></div>
<div class="message reply"><img src="/assets/mark.svg" width="34" height="34" alt="Dot"><span>${a}</span></div>
</div>`).join('')}</div>
<div class="route"><b>${t('WeChat','微信')}</b><i></i>im-dot<i></i><b>Dot</b></div>
</div>
</section>
<section id="get-started">
<div class="install-head"><h2>${t('Set up im-dot','安装 im-dot')}</h2>
<div hidden class="tabs" role="group" aria-label="${t('Where to run','运行方式')}">${methods.map(m=>`<button data-mode="${m.key}" aria-controls="panel-${m.key}" aria-pressed="${m.key==='setup'}">${m.name}</button>`).join('')}</div></div>
<div class="prereq"><strong>${t('Before you start','开始前')}</strong><p>${requirements}</p></div>
${methods.map(m=>`<section class="method" id="panel-${m.key}">
<span class="anchor" id="${m.id}" aria-hidden="true"></span>
<div class="method-info"><h3>${m.title}</h3><p>${m.detail}</p>${m.action}</div>
<div class="command">${m.key==='setup'?`<ol class="cloud-steps">${cloudSteps.map(step=>`<li>${step}</li>`).join('')}</ol>
${deployButton}
<details class="cli"><summary>${t('Deploy from a terminal','改用命令行部署')}</summary>${command(m)}</details>`:command(m)}</div>
</section>`).join('')}
</section>
<section class="steps" id="first-reply">
<h2>${t('Your first message','给 Dot 发第一条微信')}</h2>
<p>${t('After deploying to Cloudflare or setting up a public HTTPS address locally, follow these three steps.','部署到 Cloudflare 或配好本机公网 HTTPS 后，再做这三步。')}</p>
<ol>${steps.map(([actor,title,body],i)=>`<li><div><span>0${i+1}</span>${actor}</div><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>
${external(guide+t('#troubleshooting','#没收到回复时'),t('No reply? Troubleshoot the connection','没收到回复？分步排查'))}
</section>
<section id="architecture">
<h2>${t('How it works','消息怎么传递')}</h2>
<div class="flow">
<div>${t('WeChat','微信')}<small>ClawBot</small></div>
<span aria-hidden="true">↔</span>
<div class="worker">${t('Your Cloudflare Worker','你的 Cloudflare Worker')}<small>im-dot · SQLite</small></div>
<span aria-hidden="true">↔</span>
<div>ChatGPT Dot<small>${t('MCP events','MCP 事件')}</small></div>
</div>
<p>${t('On Cloudflare, your Worker queues each ClawBot message and sends Dot the message ID. Dot uses that ID to read the message and send one reply to the same chat. This website never sees your messages or dashboard password.','云端部署后，你自己的 Worker 会暂存消息，把消息编号发给 Dot。Dot 凭编号读取消息，在原对话里回复一次。你的消息和管理密码都不经过本网站。')}</p>
</section>
<section class="proof"><h2>${t('About this preview','预览版说明')}</h2>
<p>${t('This preview supports private text chats with one WeChat account. Follow-up questions and automatic renewal are still experimental.','一套 im-dot 只连一个微信账号。目前支持一对一文字聊天，连续追问和自动续订仍在测试。')}</p>
<p>${t('Subscriptions last up to 24 hours. If replies stop, check the expiry time on your dashboard.','每次订阅最长 24 小时。如果 Dot 没回，先看看管理页里的订阅是否到期。')}</p>
${external(doc('acceptance'),t('Test results (中文)','查看测试记录'))}</section>
</main>
<footer><span>im-dot &nbsp;·&nbsp; <a href="${repo}/blob/main/LICENSE">MIT</a> &nbsp;·&nbsp; <a href="${repo}/blob/main/THIRD_PARTY_NOTICES.md">${t('Credits','致谢')}</a> &nbsp;·&nbsp; <a href="${doc('local')}">${t('Local guide','本地指南')}</a></span>
<span>${t('Independent of OpenAI and Tencent.','独立开源项目，与 OpenAI 和腾讯无隶属关系。')}</span></footer>
</body></html>`;
}
