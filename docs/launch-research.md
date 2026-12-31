# 从选择部署方式到确认微信实收

2026-12-30 · 在跨设备、自托管和 AI 工具中，选取 21 个 GitHub 星数至少 2 万、近 90 天有推送的仓库，排除已归档仓库和 GitHub 标记为 fork 的仓库。分别细读 12 份 README、查看 8 个官网、核对 8 个安装与排障案例。三组有重叠。星数仅用于选样，无法说明页面设计带来了多少安装。

## im-dot 采用的做法

| 用户要决定什么 | 参考证据 | 在 im-dot 上怎么做 |
| --- | --- | --- |
| 电脑能不能关 | [LocalSend](https://localsend.org/) 并列下载与 Web，[Coolify](https://coolify.io/) 并列云端与自建。点 [RustDesk](https://rustdesk.com/) 的 GitHub 下载入口后，用户要在[发布页](https://github.com/rustdesk/rustdesk/releases/tag/1.5.5)按系统和架构选包。 | 首页首屏给两个按钮。选 [Cloudflare](https://im-dot.pages.dev/zh/#cloudflare) 时电脑可休眠，选[本机](https://im-dot.pages.dev/zh/#local) 要保持在线。双语 README 分别给出两套完整命令。本机回环仅测收信，远端 Dot 需在首次启动前选 [HTTPS](local.md#https)。 |
| 微信里会看到什么 | [Happy](https://happy.engineering/) 展示手机接手桌面任务，[ntfy](https://ntfy.sh/) 展示脚本发送与手机接收。[n8n](https://n8n.io/) 按任务展开流程。[Immich](https://immich.app/) 有下载和在线演示，[Ollama](https://ollama.com/) 用插画介绍产品。 | [首页](https://im-dot.pages.dev/zh/)可切换回消息、找重点和写通知三段预设对话。切换时无需输入，不发网络请求。真实配对只在自己的管理页完成，公开站不提供登录沙盒，也不拿其他项目的星数或用户量背书。 |
| 下一步在哪台设备做 | [Tailscale](https://tailscale.com/docs/how-to/quickstart) 分开添加两台设备，[Syncthing](https://docs.syncthing.net/intro/getting-started.html) 让双方互认后再放入文件。[Home Assistant](https://www.home-assistant.io/getting-started/onboarding/) 逐步说明操作结果和中断后如何继续。 | 管理页按状态展开当前步骤，分别提示手机扫码、在 ChatGPT 授权、让 Dot 订阅和回手机核对。[部署指南](deploy.md)区分绑定、授权和订阅。 |
| 怎样才算收到 | [ntfy #2117](https://github.com/binwiederhier/ntfy/issues/2117) 报告打开应用后才见消息。[Uptime Kuma #4421](https://github.com/louislam/uptime-kuma/issues/4421) 报告测试通知成功，实际告警未到。 | 订阅生效后只发一次 `只回复 青柠-7421`，每次换码。在原私聊只收到一次正确代号才算实收。接口受理单列，连续追问另测。 |
| 卡住时应该查哪里 | [Happy #1932](https://github.com/slopus/happy/issues/1932) 报告配对入口拒绝特定二维码。[OpenClaw #222741](https://github.com/openclaw/openclaw/issues/222741) 报告过期码被提示为无法识别或不安全。[LocalSend 排障表](https://github.com/localsend/localsend/blob/0ec50e5829e8cdb3e8b53379b25edccbdb42f47d/README.md?plain=1#L234-L244)按现象和收发平台区分处理。 | [按症状排障](deploy.md#没收到回复时)。扫码过期重新出码，授权停住保留微信绑定，订阅前来信补查队列，发送结果不明时先核对手机，避免重发。 |

以上对照来自公开页面、文档和个别用户报告。未复现这些项目的故障，也未运行其安装器。im-dot 的实测单列在[验收记录](acceptance.md)。

## 2026-12-30 文案复核

再次看了 [LocalSend 中文首页](https://localsend.org/zh-CN)、[ntfy](https://ntfy.sh/) 和 [Syncthing](https://syncthing.net/)。LocalSend 一句话说明使用条件，ntfy 把发送动作和手机上的结果放在一起，Syncthing 先解释哪些设备参与同步。对应到 im-dot，首屏只回答在哪里和谁聊天。示例展示用户怎样在微信里拟一条回复，旁边说明哪些聊天会转给 Dot。部署选项再解释账号要求、扫码影响和费用。

首版的翻译、分账、改标题没有体现微信场景。新版用一条包含充分上下文的提问展示结果，避免暗示 Dot 能读取别人的对话。测试耗时、接口受理和手机显示保留在[测试记录](acceptance.md)。首次使用者是否更容易完成安装，仍需按[既定指标](goals.md)观察。

## README 开头放什么

细读组中，**12/12** 在前 20 行说明用途。前 80 行有 **8/12** 嵌入产品截图或演示、**7/12** 给出安装或启动命令、**3/12** 链接独立中文页。按源文件行号统计，不换算成屏数。徽标、启动图、徽章、下载链接和源码构建命令不计入演示或可运行命令。

[Syncthing](https://github.com/syncthing/syncthing/blob/522e0171184e370dd85feebee9b58508930052be/README.md?plain=1#L9-L28) 先讲文件保护，[Immich](https://github.com/immich-app/immich/blob/9fb8ce76f51f86d7d84e876dc7628e8fc3f00278/README.md?plain=1#L52-L64) 在安装前提示备份。微信扫码可能替换原助手，因此[英文](../README.md)和[中文](../README.zh-CN.md)都把账号前提和配对风险放在命令前。

<details>
<summary>查看 21 份固定版 README、GitHub 星数与 12 份统计依据</summary>

星数和最近推送日取自观察当日的 GitHub 仓库元数据。末列给出该版本原文中可核对的行号，按用途、演示、命令、中文入口排列。「—」表示统计范围内未计入，「未统计」的 9 个仓库不进入分母。

| 仓库与固定版 README | Stars | 最近推送 | 用途 / 演示 / 命令 / 中文 |
| --- | ---: | --- | --- |
| [n8n-io/n8n](https://github.com/n8n-io/n8n/blob/56f16860892d204ffdb87814af62ec56ad3dfa6b/README.md) | 216,005 | 2026-12-30 | 3 / 7 / 23 / — |
| [ollama/ollama](https://github.com/ollama/ollama/blob/16d307bab08134bb7c56d7b13aee7c225b4172b7/README.md) | 191,892 | 2026-12-30 | 9 / — / 16 / — |
| [open-webui/open-webui](https://github.com/open-webui/open-webui/blob/8f8ff29b4c6e869049ccc915b2d73ab5ff3f03d4/README.md) | 162,492 | 2026-12-30 | 3 / 28 / 48 / 6 |
| [anthropics/claude-code](https://github.com/anthropics/claude-code/blob/0ae17467611f47c342d6b7f49519380d2320a726/README.md) | 160,945 | 2026-12-30 | 7 / 11 / 23 / — |
| [openai/codex](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/README.md) | 140,629 | 2026-12-28 | 1 / — / 19 / — |
| [immich-app/immich](https://github.com/immich-app/immich/blob/9fb8ce76f51f86d7d84e876dc7628e8fc3f00278/README.md) | 124,771 | 2026-12-30 | 20 / 23 / — / 37 |
| [localsend/localsend](https://github.com/localsend/localsend/blob/0ec50e5829e8cdb3e8b53379b25edccbdb42f47d/README.md) | 107,263 | 2026-12-25 | 20 / 55 / — / 13 |
| [louislam/uptime-kuma](https://github.com/louislam/uptime-kuma/blob/45eaf9d33836029ea6376b68468a2e744824db23/README.md) | 96,081 | 2026-12-30 | 7 / 12 / 47 / — |
| [syncthing/syncthing](https://github.com/syncthing/syncthing/blob/522e0171184e370dd85feebee9b58508930052be/README.md) | 92,316 | 2026-12-29 | 11 / — / — / — |
| [usememos/memos](https://github.com/usememos/memos/blob/33c4e2df26bc80cb41489693b154f82435c3c412/README.md) | 65,372 | 2026-12-30 | 10 / 22 / 39 / — |
| [tailscale/tailscale](https://github.com/tailscale/tailscale/blob/b3c6c81757947c70eb17104a2c5403dfbf3580a5/README.md) | 42,024 | 2026-12-28 | 5 / — / — / — |
| [binwiederhier/ntfy](https://github.com/binwiederhier/ntfy/blob/1b423ae183c2fe1e16be8ab90ae79cda8986053e/README.md) | 36,439 | 2026-12-30 | 3 / 31 / — / — |
| [openclaw/openclaw](https://github.com/openclaw/openclaw/blob/23fc950d4029b3373ae9f5cc211f777290ab6183/README.md) | 397,067 | 2026-12-30 | 未统计 |
| [clash-verge-rev/clash-verge-rev](https://github.com/clash-verge-rev/clash-verge-rev/blob/44f9f8465d7a5e41120d9ae6cbc19d121ef37f03/README.md) | 168,849 | 2026-12-30 | 未统计 |
| [rustdesk/rustdesk](https://github.com/rustdesk/rustdesk/blob/3d0d3fe01808a65e66735f472365967d047827c7/README.md) | 138,496 | 2026-12-29 | 未统计 |
| [supabase/supabase](https://github.com/supabase/supabase/blob/7b325765ec4c46986819a29066fcedf502949ffb/README.md) | 116,612 | 2026-12-30 | 未统计 |
| [astral-sh/uv](https://github.com/astral-sh/uv/blob/26bb5c78b06c26b55bf29f766eeb5ab703ad0f1d/README.md) | 94,052 | 2026-12-24 | 未统计 |
| [home-assistant/core](https://github.com/home-assistant/core/blob/8801495cb3263e7db402edab7927b18628963fc8/README.rst) | 93,442 | 2026-12-30 | 未统计 |
| [caddyserver/caddy](https://github.com/caddyserver/caddy/blob/78f43c87ec1f1028631b612061eb57bef44d5f72/README.md) | 80,610 | 2026-12-30 | 未统计 |
| [coollabsio/coolify](https://github.com/coollabsio/coolify/blob/521498a8b0527260c8bfb0d849695a6d4bfad769/README.md) | 68,830 | 2026-12-29 | 未统计 |
| [slopus/happy](https://github.com/slopus/happy/blob/770cdee75fbd87845bdebc25d8ccf4d212601e57/README.md) | 25,237 | 2026-12-30 | 未统计 |

</details>

## 发布后如何判断引导有用

按[验收目标](goals.md)记录首批 3 位自愿试用者从干净目录到首条手机实收的耗时和卡点。前置条件不足、需人工代配、仅接口受理分别记录，全部保留在分母内。第 7 天再核对能否收到新回复。只收脱敏结果，不收截图、令牌或二维码。

<details>
<summary>初版参考的四个项目和当时的选择，旧样本不计入本轮统计</summary>

2026-12-30 · 查阅四个项目的 README、安装说明与公开采用数据。前三项取 npm 2026-12-22 至 2026-12-28 的包下载次数，含重复下载和自动化安装。第四项单列 GitHub 发布包与用户反馈。这些数据能说明有人获取软件，无法推算独立用户、安装成功率或留存。

| 项目与采用证据 | 新用户实际会看到什么 | im-dot 采用的做法 |
| --- | --- | --- |
| [Tencent/openclaw-weixin 2560efe](https://github.com/Tencent/openclaw-weixin/blob/2560efe620427de3c3ceb4a6a4487fe0bab58ea0/README.md) · [24,437 次](https://api.npmjs.org/downloads/point/2026-12-22:2026-12-28/@tencent-weixin/openclaw-weixin) | 先列版本条件，再按安装、启用、扫码和重启检查分步。另解释何时出现手机验证码 | 在安装前说明 ClawBot、Dot 事件和云端权限。扫码后单独核对授权与订阅 |
| [cc-connect 1d319c8](https://github.com/chenhg5/cc-connect/blob/1d319c82e8cbeb405671de516dd16ae305017f20/README.md) · [1,833 次](https://api.npmjs.org/downloads/point/2026-12-22:2026-12-28/cc-connect) | 先核实本机助手已登录，再启动服务和管理页。[微信指南](https://github.com/chenhg5/cc-connect/blob/1d319c82e8cbeb405671de516dd16ae305017f20/docs/weixin.md)给一条扫码命令，手动配置放后面 | 默认走交互安装。保留逐步部署和只读检查，写清关掉电脑后哪些能力仍可用 |
| [Happy d2bd445](https://github.com/slopus/happy/blob/d2bd44570b6db34a7b66bce468004a62231614da/README.md) · [3,978 次](https://api.npmjs.org/downloads/point/2026-12-22:2026-12-28/happy) | 首屏演示和各设备下载入口在前，组件关系和 CLI 安装留在下方 | 首屏用图说明微信、自己的 Worker 与原 Dot 的关系，给一个安装入口 |
| [wechat2dot c777f35](https://github.com/AndreLYL/wechat2dot/blob/c777f357bc0dcfbcba6bc671b920e766575aeb7b/README.md) · [2.0.0a4 的 wheel 下载 88 次](https://api.github.com/repos/AndreLYL/wechat2dot/releases/tags/v2.0.0a4) | 按使用目标分模式，分方向验证收发。[一位 2.0.0a3 用户](https://github.com/AndreLYL/wechat2dot/issues/20)报告主对话同步和断线补发挤占额度 | 首版只回答本人微信来信，按原消息关联。接口受理与手机实收分开记录 |

初版只参考引导方式，未运行上述安装器或移植其实现。前三个项目及 wechat2dot 的 README 或许可证标注 MIT，cc-connect 在该提交的根目录 LICENSE 链接未能读取。项目实际用到的上游代码另见[来源与许可](../THIRD_PARTY_NOTICES.md)。

</details>

## 2026-12-30 · 从项目页直接部署

- [Cloudflare Moltworker](https://github.com/cloudflare/moltworker/tree/7b00c1d7292190f2327e93bdcc7a0eabb0a26123)（9,933 Stars，Apache-2.0）在开头放官方按钮，在架构部分画出运行环境和外部服务，并在包配置中解释各项密钥。im-dot 只需要一项管理密码，图中分开部署权限、微信绑定和 Dot 的 OAuth。
- [Cloudflare Agents Starter](https://github.com/cloudflare/agents-starter/tree/389de4b3d7988f1b9da00c9a5ee0fa41ba8fc749)（1,372 Stars，MIT）同时给出在线入口和本机运行路径。[Cloudflare 按钮文档](https://developers.cloudflare.com/workers/platform/deploy-buttons/)说明会识别包里的构建、部署脚本和密钥示例。im-dot 使用根目录配置和默认 Wrangler 发布命令，终端向导才会读取本机配置。
- [Dot WeChat iLink Skill](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/tree/v1.8.0) 在开头提供一句可复制的请求。我们增加独立的 [INSTALL.md](../INSTALL.md)，让安装助手先识别已有连接，最后请机主核对一次实收。

这些例子用于比较入口设计和部署要求，未复制对方代码。Stars 是观察时的累计值，无法推断某个入口带来了多少用户。

## 2026-12-31 · 从一次演示到第一次安装

[OpeniLink Hub 的 V2EX 讨论](https://www.v2ex.com/t/1201560)里，有读者加星后仍在问指令为什么没回复。[Neko Master 的首帖](https://www.v2ex.com/t/1191225)里，作者直接跟进读者遇到的磁盘写入问题。两例都能看到试用后的具体反馈，无法由帖子的热度推算安装人数。

这次用同一个问答串起 README、[首页演示](https://im-dot.pages.dev/zh/#demo)和[复测步骤](deploy.md#试试查公开仓库)。读者先用一条短消息验证连接，再决定是否给 Dot 公开网页读取权限。首轮只收集安装方式、结果或卡住的步骤，按[目标](goals.md)区分独立安装、手机实收和第七天复用。

分享前查看 [V2EX 的内容规则](https://www.v2ex.com/help/anti-flood)和 [LINUX DO 的开源推广要求](https://linux.do/guidelines)。按社区要求由作者亲自撰写，逐项核对项目资格、链接和披露要求。不会自动发布帖子或向用户索取私聊截图。
