# im-dot 的微信接入选型

2026-12-30 · 个人微信 ClawBot 私聊 · 连接本人已有的 ChatGPT Dot

**先验证电脑关机后，微信发来的问题能否唤醒原来的 Dot，并在原私聊收到一次对应回复。** 选用自托管 Cloudflare Worker 和 Durable Objects，直接复用现有文字桥，单独补上图片和短视频原件的读取、回传。首版不镜像主对话，不读取其他聊天。

扫码解决微信侧绑定。首次仍需部署接收服务、授权 ChatGPT 插件、确认事件订阅。微信可能再要求输入验证码。请先核对 [腾讯绑定流程](https://github.com/Tencent/openclaw-weixin/blob/main/docs/protocol_zh_CN.md) 和 [OpenAI MCP Events 的适用范围](https://developers.openai.com/plugins/build/mcp-events)。电脑关机时，本机文件和桌面工具仍然不可用。

## 有哪些现成入口

| 代表项目 | 可借鉴的体验 | 取舍 |
| --- | --- | --- |
| [ChatGPT 官方入口](https://learn.chatgpt.com/docs/dots/channels) | 同一个 Dot 已有手机、Apple Watch 和 Mac 菜单栏等入口 | 查阅时列表未见个人微信。仅增加桌面入口的价值有限 |
| [WorkBuddy Code](https://cloud.tencent.com/document/product/1831/137450) · [cc-connect](https://github.com/chenhg5/cc-connect/blob/1d319c82e8cbeb405671de516dd16ae305017f20/docs/weixin.md) | 电脑端展示微信二维码，手机确认后向助手派任务 | 前者由 WorkBuddy 回答，后者连接配置好的本机 Agent。微信绑定和原 Dot 授权须分开验证 |
| [dot2api](https://github.com/Pluviobyte/dot2api/tree/66a761505ff73c5dca730260efcaeb5697db81ad) · [DotQQBridge](https://github.com/3031637853/DotQQBridge/tree/65d4272126dc12fcdd180b6b7148d2260340e34d) | 前者提供异步任务接口，后者以定时唤醒配合等待 QQ 消息 | 均为 MIT。直接接入微信仍缺渠道适配。本轮采用新消息事件触发，避免叠加一套任务队列 |
| [Yugo616/wechat-dot 1.4.0](https://github.com/Yugo616/wechat-dot/tree/9346adc60ed360dbd847aa76a7adf79ac30b3375) | 微信扫码、专用浏览器登录 ChatGPT、关闭窗口后留在托盘 | MIT。电脑需在线。早期版本有实际两轮问答，[新版本测试](https://github.com/Yugo616/wechat-dot/blob/9346adc60ed360dbd847aa76a7adf79ac30b3375/docs/testing.md) 含模拟账号，不能外推为真实媒体体验 |
| [wechat2dot-macos](https://github.com/yu09869/wechat2dot-macos/tree/404768d99f0ea63e60de99ff0180cb49b1dcba9b) · [微信待办助手](https://github.com/Lv-JY/wechat-dot-assistant/blob/ae6f3d6be5d18e3b6657cb7b75995218451e0be9/docs/private-relay.md) | 提供 Mac 后台管理和私聊设置 | 均为 MIT，仍需在线主机和隧道。前者沿用 wechat2dot 0.2，后者的双向私聊开关要从主分支编译，公开 1.1.0 包没有 |
| [Jesseovo/wechat-ilink-dot](https://github.com/Jesseovo/wechat-ilink-dot/tree/d58154816940c9e7c09cb17ab1d81f4a1afc2896) · [Eric 的微信 Skill](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/tree/v1.8.0) | 让 Dot 协助准备扫码入口，已有有效绑定可复用 | 均为 MIT。前者云电脑入队后还需任务等待或定期检查。后者基础模式要保持页面打开，[关页收信另有条件](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/blob/v1.8.0/docs/background.md) |
| [Fanch-hui/dot-wechat-bridge](https://github.com/Fanch-hui/dot-wechat-bridge/tree/a84602bd531bc211d1770d3dfbd950ea50c85597) | 私有 Sites 管理多个成员，共用一个 Dot | MIT。另需 Node 接收服务。首版限定一人一套绑定，暂不引入跨成员权限问题 |

## 为什么沿用这个云端后端

[devinqiu888/weixin-agent-bridge 0.1.0](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) 的 [接收代码](https://github.com/devinqiu888/weixin-agent-bridge/blob/3bc21a3c83eaed9cb3f655786eaae116afc73fcc/src/account.ts) 用 Durable Object 定时器续接微信长轮询，持久化游标和消息，再通知 Dot。云端可继续接收来信，用户无需保留浏览器窗口或运行私人隧道客户端。首次需有可部署的 Cloudflare 账号，资源消耗和 Dot 额度另计。

[上游记录](https://github.com/devinqiu888/weixin-agent-bridge/blob/3bc21a3c83eaed9cb3f655786eaae116afc73fcc/docs/VALIDATION.md) 在一个账号上确认手机收到四次回复，从事件生成到发送成功约 34、95、37、89 秒。[LINUX DO 讨论](https://linux.do/t/topic/2984022) 里，一个改装 Cloudflare 方案的用户报告约 20 秒，另一方案有人等了两分钟以上。环境与计时方式不同，不合并平均，不承诺秒回。

[wechat2dot 用户反馈](https://github.com/AndreLYL/wechat2dot/issues/20) 提到同步主对话和断网补发会挤占发送额度，交错聊天也可能回错消息。首版按微信来信 ID 关联结果，发送状态不确定时不自动重发。额度上限以账号实际返回为准。

## 图片、视频分别验证

以下五个版本均核对了源码与 MIT 许可。表内实机结果来自相应项目的历史记录，版本、账号和运行环境各异。

| 版本 | 图片 | 视频和限制 |
| --- | --- | --- |
| [weixin-agent-bridge 3bc21a3](https://github.com/devinqiu888/weixin-agent-bridge/blob/3bc21a3c83eaed9cb3f655786eaae116afc73fcc/src/weixin.ts) | 作者记载有人试过图片，方向和方法未记。该提交的适配器及 [MCP 回复接口](https://github.com/devinqiu888/weixin-agent-bridge/blob/3bc21a3c83eaed9cb3f655786eaae116afc73fcc/src/mcp.ts) 只处理文字 | 没有可沿用的视频通道，im-dot 另加媒体处理 |
| [cd233ljx/wechat-dot-bridge 3a7595d](https://github.com/cd233ljx/wechat-dot-bridge/blob/3a7595d17dae95afadbda5cbc22573fff96727a9/docs/CAPABILITIES.md) | Linux 私有部署曾确认图片描述和原图回传 | [手机验收](https://github.com/cd233ljx/wechat-dot-bridge/blob/3a7595d17dae95afadbda5cbc22573fff96727a9/docs/ACCEPTANCE.md) 记录短视频原件回传后可播放。[源码](https://github.com/cd233ljx/wechat-dot-bridge/blob/3a7595d17dae95afadbda5cbc22573fff96727a9/wechat_dot_bridge/media.py) 使用原生视频消息，默认单件 20 MiB。未验证理解画面或导出新生成的视频 |
| [AndreLYL/wechat2dot v0.2.0-alpha.2](https://github.com/AndreLYL/wechat2dot/blob/v0.2.0-alpha.2/docs/CAPABILITIES.md) | Windows 私有部署通过看图和原图回传 | 视频有收发代码，真人待验。[来源声明](https://github.com/AndreLYL/wechat2dot/blob/v0.2.0-alpha.2/NOTICE.txt) 说明沿用 cd233ljx 早期实现，不能多算一次视频验证。此处仅讨论 0.2 的 Tunnel 路线 |
| [DotBridge 0.11.0 的微信组件 0.10.0](https://github.com/Arcueid77/dot-weixin-bridge/blob/bb21beb06f9c5f4280271210772aac5d52d475a0/docs/setup.md) | 支持读取和回复图片 | 主机常驻，单件 5 MiB。[实现](https://github.com/Arcueid77/dot-weixin-bridge/blob/bb21beb06f9c5f4280271210772aac5d52d475a0/src/provider.js) 读入 MP4、WebM 原附件，回传走文件，未核到微信原生视频回放实证 |
| [Eric 1.8.0](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/blob/v1.8.0/docs/media-limits.md) | 图片上限 16 MiB，历史记录含收到生成图的反馈 | 另行授权后可主动发最大 32 MiB 的音视频文件。[1.5 手机测试](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/blob/v1.8.0/docs/verification.md#v15) 播放了三秒 MP4。该测试不覆盖微信来信视频、原生视频消息或最大文件 |

## im-dot 现在能证明什么

[媒体适配器](../src/media.ts) 对绑定者发来的 PNG、JPEG、MP4 设定单件 3 MiB 的项目限制。[MCP 工具](../src/mcp.ts) 将图片作为图像、视频作为二进制资源提供给 Dot。回传按原消息与附件序号取原件，重新上传为微信图片或视频消息。当前没有任意网址、电脑路径或新生成文件的发送入口。[来源和许可](../THIRD_PARTY_NOTICES.md)

[格式与错误测试](../test/media.test.ts) 和 [本地 Worker 测试](../test/media-worker.test.ts) 使用合成媒体和模拟上游，验证了原始字节往返、收件人限制及去重。以下步骤才决定能否对外宣称接通。

1. 关闭绑定网页和本机程序，发一条随机文字再追问，核对原 Dot 的处理记录和手机原会话中每轮只有一条对应回答。
2. 单独发图要求描述，再另发一张要求回传。核对描述细节、手机打开的图片和会话归属。
3. 发短片要求原件回传，确认手机可播放且顺序正确。另发一段内容未知的短片，请 Dot 描述首尾变化。播放器、模型理解、生成新片交付分别记录。
4. 验证断线恢复、订阅续期、过期凭证和首次换账号。未完成这些检查前，保留持续可用性和跨账号隔离的验收缺口。

## Stars 能回答什么

2026-12-30 10:21（UTC+8）从 GitHub 公开仓库元数据复核。创建日和最后推送日按 UTC 计。最后推送不能单独证明仍在维护。

| 仓库 | 创建日 | 最近推送 | Stars |
| --- | --- | --- | ---: |
| [DotQQBridge](https://github.com/3031637853/DotQQBridge) | 2026-12-28 | 2026-12-30 | 5 |
| [DotBridge](https://github.com/Arcueid77/dot-bridge) | 2026-10-19 | 2026-12-23 | 7 |
| [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge) | 2026-10-30 | 2026-10-31 | 3 |
| [cc-connect](https://github.com/chenhg5/cc-connect) | 2026-02-28 | 2026-12-24 | 16,776 |

DotQQBridge 刚发布，观察窗口很短。DotBridge 将不同渠道拆成独立仓库，依赖在线主机和 Secure MCP Tunnel。cc-connect 面向多种本地 Agent 和多个聊天渠道。覆盖范围和累计时间差异很大，公开计数无法还原页面访问、实际安装或放弃原因。账号资格、需要电脑在线、授权和订阅步骤都值得拿给新用户试，不能把任何一项当成低星的已证实原因。

本项目选择较久未更新的代码底座，获取的是可核验的协议、实现与测试，后续兼容性由本项目负责。例如 [OpenAI 事件文档](https://developers.openai.com/plugins/build/mcp-events) 允许两种发现流程，原底座只在 MCP 2.0 下开放。本版还覆盖了通过 initialize 的旧版流程。复测见[实测记录](acceptance.md)。

首次对外演示用一段可复现的流程，展示安装用时、关闭电脑后微信续聊、原图和视频在手机上的实际结果。先收集独立用户在哪一步失败，再比较相同条件下的首条实收和第七天复用。具体分母见[目标](goals.md)。
