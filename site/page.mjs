import {examples} from './demo.mjs';

function icon(key){
  const paths={
    cloud:'M6.5 18.5a5 5 0 0 1-.8-9.9 6.8 6.8 0 0 1 13.2 1.9 4 4 0 1 1-.4 8H6.5Z',
    terminal:'M4 6l6 6-6 6m9 0h7',
    arrow:'M6 18 18 6M7 6h11v11',
    copy:'M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2ZM15 5V3H3v12h2',
    star:'M12 2C10.7 9.5 9 10.7 2 12c7 1.3 8.7 2.5 10 10 1.3-7.5 3-8.7 10-10-7-1.3-8.7-2.5-10-10Z',
    back:'m14 6-6 6 6 6'
  };
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`;
}

export function page({zh,version,homepage,repo}) {
 const t=(en,cn)=>zh?cn:en;
 const doc=file=>repo+'/blob/main/docs/'+file+'.md';
 const guide=doc(t('deploy.en','deploy'));
 const title=t('im-dot — Your Dot, in WeChat','im-dot — 在微信里用 Dot');
 const intro=t('Message your ChatGPT Dot without switching apps. No API key required.',
 '给 ChatGPT 里的 Dot 发消息，不用离开微信。');
 const cmds=mode=>`git clone ${repo}.git
cd im-dot
npm ci
npm run ${mode}`;
 const external=(url,label)=>`<a class="text-link" href="${url}">${label} ${icon('arrow')}</a>`;
 const samples=examples(zh);
 const requirements=t('You’ll need ClawBot in WeChat. Pairing can replace an assistant you already use. For replies, your ChatGPT workspace must support custom MCP servers and events.','先确认微信里有 ClawBot。扫码可能替换已连接的助手。想让 Dot 回复，还需要 ChatGPT 工作区支持自定义 MCP 服务器和事件。');
 const methods=[
   {id:'cloudflare',key:'setup',name:'Cloudflare',title:t('No need to keep your computer on','不用一直开着电脑'),
    detail:t('Cloudflare runs im-dot while your computer sleeps. You’ll need Workers, a workers.dev subdomain and SQLite Durable Objects. Usage charges may apply.','用自己的 Cloudflare 账号部署。请先开通 Workers、workers.dev 子域和 SQLite Durable Objects。使用时可能产生费用。'),
    action:external(guide,t('Follow the Cloudflare guide','查看云端部署步骤')),
    after:t('Open the address printed in your terminal. The setup guide shows you where to find your sign-in token.','部署完成后，打开终端显示的网址。登录用的管理令牌保存在项目目录里，详见部署指南。')},
   {id:'local',key:'local',name:t('Local','本机'),title:t('Try it on this computer','先试试接收微信消息'),
    detail:t('The default setup receives messages only. No Dot or Cloudflare account needed. For replies, start with the HTTPS guide and keep your computer online.','默认只能接收消息，无需 Dot 或 Cloudflare 账号。想让 Dot 回复，请在首次启动前配好 HTTPS，并保持电脑在线。'),
    action:external(doc('local')+'#https',t('Host locally with HTTPS','查看本机 HTTPS 指南')),
    after:t('Open 127.0.0.1:8787 and sign in with your local token. If ClawBot is free to pair, scan the code and send a test message. Check that Pending increases by one.','打开 127.0.0.1:8787，用本机的管理令牌登录。如果 ClawBot 还没绑定其他助手，扫码后发条消息，看看「待回复」是否增加一条。')}
 ];
 const steps=[
  [t('WeChat','微信'),t('Scan the QR code','扫码绑定'),t('Open your im-dot dashboard. Scan the code with WeChat and confirm on your phone.','打开你部署的 im-dot 管理页，用微信扫码，在手机上确认。')],
  ['ChatGPT',t('Connect your Dot','连接 Dot'),t('Add the MCP address from your dashboard as a plugin. Authorize it, then send Dot the subscription instructions.','把管理页里的 MCP 地址添加到 ChatGPT 插件，完成授权。复制订阅指令发给 Dot。')],
  [t('WeChat','微信'),t('Send a message','试试连接'),t('Once the subscription is active, send “Reply only with pineapple” to ClawBot. Look for a single “pineapple” in the chat.','等管理页显示订阅生效，给 ClawBot 发「请只回复菠萝」。看到你收到一条「菠萝」，就连好了。')]
 ];
 return `<!doctype html>
<html lang="${t('en','zh-CN')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${intro}"><meta name="theme-color" content="#fbfcf9">
<meta property="og:title" content="${title}"><meta property="og:description" content="${intro}"><meta property="og:type" content="website">
<link rel="canonical" href="${homepage}${zh?'zh/':''}"><link rel="alternate" hreflang="en" href="${homepage}"><link rel="alternate" hreflang="zh-CN" href="${homepage}zh/">
<link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/style.css"><script defer src="/assets/ui.js"></script></head>
<body>
<header><a href="${zh?'/zh/':'/'}" class="logo"><img alt="" src="/assets/mark.svg">im-dot</a>
<nav><a class="guide" href="${guide}">${t('Setup guide','部署指南')}</a><a lang="${t('zh-CN','en')}" id="language" href="${t('/zh/','/')}">${t('中文','English')}</a>
<a class="gh" href="${repo}">GitHub ${icon('arrow')}</a></nav></header>
<main>
<section class="hero">
<div class="eyebrow"><i></i>${t('Open source','开源项目')} <span> / </span> v${version} ${t('preview','预览版')}</div>
<h1>${t('Your Dot, <span>in WeChat.</span>','在<span>微信</span>里用 Dot')}</h1>
<p>${intro}</p>
<div class="ctas"><a class="btn primary" href="#cloudflare">${icon('cloud')}${t('Deploy to Cloudflare','部署到 Cloudflare')}</a>
<a class="btn" href="#local">${icon('terminal')}${t('Run locally','本机运行')}</a></div>
</section>
<section class="demo" aria-label="${t('Example conversation','示例对话')}">
<div class="demo-info">
<div class="eyebrow">${icon('star')}${t('Sample chat','对话示例')}</div>
<h2>${t('What should<br>I say?','这句话，<br>怎么回？')}</h2>
<div class="examples" hidden role="group" aria-label="${t('Choose an example','选择示例')}">${samples.map(([label],i)=>`<button data-example="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
<p>${t('im-dot only forwards what you send to ClawBot. Your group chats stay out of it.','只有你发给 ClawBot 的消息会转给 Dot。im-dot 不会读取你的群聊。')}</p>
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
<div class="command"><div class="terminal"><div><span>${m.name} &nbsp; / &nbsp; Git + Node.js 22 + npm</span><button hidden id="copy-${m.key}" data-copy="${m.key}" aria-live="polite">${icon('copy')}<span>${t('Copy','复制')}</span></button></div>
<pre><code id="code-${m.key}">${cmds(m.key)}</code></pre></div><p>${m.after}</p></div>
</section>`).join('')}
</section>
<section class="steps" id="first-reply">
<h2>${t('Your first message','给 Dot 发第一条微信')}</h2>
<p>${t('After deploying to Cloudflare or setting up a public HTTPS address locally, follow these three steps.','部署到 Cloudflare 或配好本机公网 HTTPS 后，再做这三步。')}</p>
<ol>${steps.map(([actor,title,body],i)=>`<li><div><span>0${i+1}</span>${actor}</div><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>
${external(guide+t('#troubleshooting','#没收到回复时'),t('No reply? Troubleshoot the connection','没收到回复？分步排查'))}
</section>
<section class="proof"><h2>${t('About this preview','预览版说明')}</h2>
<p>${t('This preview supports one-on-one text chats. Follow-ups and automatic renewal are still experimental.','目前支持微信一对一文字聊天。连续追问和自动续订还有待验证。')}</p>
<p>${t('Subscriptions last up to 24 hours. If replies stop, check the expiry time on your dashboard.','每次订阅最长 24 小时。如果 Dot 没回，先看看管理页里的订阅是否到期。')}</p>
${external(doc('acceptance'),t('Test results (中文)','查看测试记录'))}</section>
</main>
<footer><span>im-dot &nbsp;·&nbsp; <a href="${repo}/blob/main/LICENSE">MIT</a> &nbsp;·&nbsp; <a href="${repo}/blob/main/THIRD_PARTY_NOTICES.md">${t('Credits','致谢')}</a> &nbsp;·&nbsp; <a href="${doc('local')}">${t('Local guide','本地指南')}</a></span>
<span>${t('Independent of OpenAI and Tencent.','独立开源项目，与 OpenAI 和腾讯无隶属关系。')}</span></footer>
</body></html>`;
}
