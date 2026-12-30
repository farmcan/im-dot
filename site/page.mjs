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
 const title=t('im-dot — Talk to your Dot in WeChat','im-dot — 在微信里和你的 Dot 聊天');
 const intro=t('Message ClawBot. Your existing ChatGPT Dot replies in the same private chat. Run im-dot on Cloudflare or your computer.',
 '给 ClawBot 发消息，原来的 ChatGPT Dot 在同一条微信私聊里回复。可部署到 Cloudflare 或自己的电脑。');
 const cmds=mode=>`git clone ${repo}.git
cd im-dot
npm ci
npm run ${mode}`;
 const external=(url,label)=>`<a class="text-link" href="${url}">${label} ${icon('arrow')}</a>`;
 const samples=examples(zh);
 const requirements=t('Use your own WeChat ClawBot. Pairing can replace your current assistant. For automatic replies, Dot must support custom MCP servers and events.','需要本人的微信 ClawBot。重新扫码可能替换已绑定的助手。要自动回复，Dot 还需支持自定义 MCP 服务和事件。');
 const methods=[
   {id:'cloudflare',key:'setup',name:'Cloudflare',title:t('Keep the bridge online','合上电脑也能收信'),
    detail:t('Use your own Workers account with a workers.dev subdomain and SQLite Durable Objects. The wizard checks that the Worker name is available. Usage charges may apply.','使用自己的 Workers 账号，需开通 workers.dev 子域和 SQLite Durable Objects。向导会检查名称是否可用，运行可能产生费用。'),
    action:external(guide,t('Follow the Cloudflare guide','查看云端部署步骤')),
    after:t('Open the Worker URL printed in your terminal. Sign in with the cloud management token.','打开终端输出的 Worker 地址，用云端管理令牌登录。')},
   {id:'local',key:'local',name:t('Local','本机'),title:t('Try the inbox locally','先在本机试收消息'),
    detail:t('No Dot or Cloudflare account is needed to test the inbox. For automatic replies, choose the HTTPS setup before your first run and keep the computer awake.','只测试收信，无需 Dot 或 Cloudflare 账号。想让远端 Dot 回复，请在首次启动前选择 HTTPS 方案，并保持电脑在线。'),
    action:external(doc('local')+'#https',t('Set up a fixed HTTPS address','配置固定 HTTPS 地址')),
    after:t('Open 127.0.0.1:8787 and sign in with your local token. Only pair an unused ClawBot. Send one message and check that Pending increases by one.','在本机打开 127.0.0.1:8787，用本机令牌登录。只绑定空闲的 ClawBot，发一条私聊，检查「待回复」是否增加一条。')}
 ];
 const steps=[
  [t('WeChat','微信手机端'),t('Pair ClawBot','绑定 ClawBot'),t('Scan the QR code on your own dashboard and confirm on your phone. Keep one receiver per account.','扫描自己管理页上的二维码，在手机确认。一个账号只留一个接收端。')],
  ['ChatGPT',t('Connect your Dot','连接原来的 Dot'),t('Add the MCP URL from the dashboard, authorize the plugin and ask Dot to subscribe. Check the expiry time.','添加管理页提供的 MCP 地址，授权插件，让 Dot 订阅来信。确认页面显示订阅到期时间。')],
  [t('WeChat','微信手机端'),t('Check one reply','核对第一条回复'),t('Send “Reply only with lime-7421” using a fresh code. Confirm the code appears once in that chat.','给 ClawBot 发「只回复 青柠-7421」，换成自己的随机代号。核对原私聊只收到一次该代号。')]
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
<h1>${t('Talk to your Dot <span>in WeChat.</span>','在<span>微信</span>里<br class="compact">和你的 Dot 聊天')}</h1>
<p>${intro}</p>
<div class="ctas"><a class="btn primary" href="#cloudflare">${icon('cloud')}${t('Set up on Cloudflare','部署到 Cloudflare')}</a>
<a class="btn" href="#local">${icon('terminal')}${t('Run locally','本机运行')}</a></div>
</section>
<section class="demo" aria-label="${t('Example conversation','示例对话')}">
<div class="demo-info">
<div class="eyebrow">${icon('star')}${t('Try an example','互动示例')}</div>
<h2>${t('What would<br>you ask?','选一句，<br>看看怎么回。')}</h2>
<div class="examples" hidden role="group" aria-label="${t('Choose an example','选择示例')}">${samples.map(([label],i)=>`<button data-example="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
<p>${t('Sample messages only. Nothing is sent.','仅展示预设对话，不会发送消息。')}</p>
</div>
<div class="window">
<div class="bar">${icon('back')}<span>ClawBot</span><span class="dots" aria-hidden="true">•••</span></div>
<div aria-live="polite" aria-atomic="true">${samples.map(([,q,a],i)=>`
<div class="exchange" id="example-${i}"${i?' hidden':''}>
<div class="message ask"><span>${q}</span></div>
<div class="message reply"><img src="/assets/mark.svg" width="34" height="34" alt="Dot"><span>${a}</span></div>
</div>`).join('')}</div>
<div class="route"><b>WeChat</b><i></i>im-dot<i></i><b>Dot</b></div>
</div>
</section>
<section id="get-started">
<div class="install-head"><h2>${t('Run it yourself','部署自己的 im-dot')}</h2>
<div hidden class="tabs" role="group" aria-label="${t('Where to run','运行方式')}">${methods.map(m=>`<button data-mode="${m.key}" aria-controls="panel-${m.key}" aria-pressed="${m.key==='setup'}">${m.name}</button>`).join('')}</div></div>
<div class="prereq"><strong>${t('Before pairing','扫码前确认')}</strong><p>${requirements}</p></div>
${methods.map(m=>`<section class="method" id="panel-${m.key}">
<span class="anchor" id="${m.id}" aria-hidden="true"></span>
<div class="method-info"><h3>${m.title}</h3><p>${m.detail}</p>${m.action}</div>
<div class="command"><div class="terminal"><div><span>${m.name} &nbsp; / &nbsp; Git + Node.js 22 + npm</span><button hidden id="copy-${m.key}" data-copy="${m.key}" aria-live="polite">${icon('copy')}<span>${t('Copy','复制')}</span></button></div>
<pre><code id="code-${m.key}">${cmds(m.key)}</code></pre></div><p>${m.after}</p></div>
</section>`).join('')}
</section>
<section class="steps" id="first-reply">
<h2>${t('From pairing to a reply','从扫码到收到回复')}</h2>
<p>${t('For Cloudflare or a local host with a public HTTPS address.','适用于 Cloudflare 或已配置公网 HTTPS 的本机服务。')}</p>
<ol>${steps.map(([actor,title,body],i)=>`<li><div><span>0${i+1}</span>${actor}</div><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>
${external(guide+t('#troubleshooting','#没收到回复时'),t('No reply? Troubleshoot the connection','没收到回复？分步排查'))}
</section>
<section class="proof"><h2>${t('What’s verified','实测范围')}</h2>
<p>${t('A user confirmed one reply on their phone after Dot checked the queue. For a later message, WeChat accepted the automatic reply within 28 seconds of queueing. Its arrival on the phone is unconfirmed.','Dot 补查队列后，用户确认手机收到一条回复。之后一条新消息入队，微信接口在 28 秒内受理了自动回复，手机实收仍待核对。')}</p>
<p>${t('Automatic renewal and follow-up conversations still need testing. Returning original PNG, JPEG and MP4 files up to 3 MiB has only been tested in simulation.','自动续订和多轮追问仍需验证。PNG、JPEG 和 MP4 原件回传仅通过模拟测试，每件上限 3 MiB。')}</p>
${external(doc('acceptance'),t('Read the test log (中文)','查看验收记录'))}</section>
</main>
<footer><span>im-dot &nbsp;·&nbsp; <a href="${repo}/blob/main/LICENSE">MIT</a> &nbsp;·&nbsp; <a href="${repo}/blob/main/THIRD_PARTY_NOTICES.md">${t('Credits','致谢')}</a> &nbsp;·&nbsp; <a href="${doc('local')}">${t('Local guide','本地指南')}</a></span>
<span>${t('Independent of OpenAI and Tencent.','独立开源项目，与 OpenAI 和腾讯无隶属关系。')}</span></footer>
</body></html>`;
}
