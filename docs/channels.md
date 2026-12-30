# QQ、钉钉和抖音能接到原 Dot 吗？

2026-12-30 · 公开版本只支持[微信](research.md)。以下为隔离试验，安装 im-dot 不会启用其他平台。

| 渠道 | 已确认 | 下一步 |
| --- | --- | --- |
| 钉钉 | **真实单聊往返 1 次**。以本人身份发送测试代号，专用机器人自动回执，原会话查到各一条。测试进程已退出 | 用原 Dot 处理新消息，核对手机实收和第二轮追问 |
| QQ | 官方二维码可生成。已授权机器人身份和网关可读，未接管原有连接 | 用手机 QQ 选择独立机器人，先收发一条本人单聊 |
| 抖音 | 未找到适合普通个人号扫码收发私信的官方入口 | 有获准使用私信接口的接收方后再验证 |

## 钉钉单聊怎样验证

1. 按[官方指南](https://open-dingtalk.github.io/developerpedia/docs/explore/tutorials/stream/bot/nodejs/create-bot/)创建企业内部机器人，设置 Stream，发布前后核对应用只对本人可见。使用专用机器人，避免与已有接收进程分流。群通知 Webhook 不能接收单聊。
2. 用 [Node.js Stream SDK 2.1.5](https://github.com/open-dingtalk/dingtalk-stream-sdk-nodejs/tree/b6701926e1532ec5b8a7e1a3988a7179fd7fa2b5)（MIT）订阅 [TOPIC_ROBOT](https://open-dingtalk.github.io/developerpedia/docs/learn/stream/protocol/)。核对 `conversationType="1"`、机器人、双方企业、本人职工标识、时间和本轮随机代号。群聊、其他人、过期和重放都不能触发回复。
3. 本人给机器人发一次代号。先保存本轮已处理标记，再确认接收事件。向本条来信的有效 `sessionWebhook` 回一次「收到」。只允许钉钉官方 HTTPS 站点和会话回复路径，不跟随跳转，发送结果未知时不自动重试。发送接口受理后，在同一私聊按发送者、消息 ID 和时间窗查重。

**实测**　[钉钉工作台 CLI](https://github.com/DingTalk-Real-AI/dingtalk-workspace-cli) 1.0.66 配置时报告回读缺少字段。没有重复写入。另查机器人状态、权限和可见范围均符合预期，发布状态为 RELEASE。13:47:46（UTC+8）专用 Stream 收到以本人身份通过 CLI 发出的私聊，回复接口受理。按机器人和首条发送回执查询同一会话，原代号与回复各一条。该回复由本机一次性程序生成。未核实手机显示、原 Dot 作答和电脑休眠时可用性。

**部署取舍**　[Stream](https://open-dingtalk.github.io/developerpedia/docs/explore/tutorials/stream/bot/nodejs/build-bot/) 无需公网入站，需要接收进程在线。要支持电脑休眠，另测 [HTTP 回调](https://open.dingtalk.com/document/orgapp/receive-message.md) 的独立 Worker 入口、签名覆盖范围与防重放。不要直接信任 HTTP 请求正文中的回调地址。

单聊附件用 `downloadCode` 换临时下载地址。[企业机器人发送视频](https://open.dingtalk.com/document/orgapp/types-of-messages-sent-by-robots.md)需 MP4、封面素材 ID 和时长，上传与发送权限另测。

## QQ 先用独立机器人

**实测**　先前的一份测试授权换令牌失败。另一份有效授权经[官方鉴权](https://bot.q.qq.com/wiki/develop/api-v2/dev-prepare/access-token.html)可以读取机器人身份与网关。WebSocket 收到 Hello 后即断开，未发 Identify，未订阅原机器人的消息。使用[腾讯扫码包 1.2.0](https://www.npmjs.com/package/@tencent-connect/qqbot-connector)生成了真实二维码，未绑定新机器人。该包标为 UNLICENSED，仅在本机试用。本机 14 项离线测试通过，包括模拟网关、错人、重放、断线、结果未知和浏览器操作。真实单聊待验。

以下为云端验证步骤，尚未实施。

1. 按 [QQ 接入指南](https://bot.q.qq.com/wiki/)创建独立测试机器人，服务范围限本人。AI 服务选「稍后连接」，将 AppSecret 存入服务端密钥。避免切换已有机器人的接收方式，以免影响原服务。
2. 在「开发基础设置 → 事件订阅与回调地址」选 [Webhook](https://bot.q.qq.com/wiki/develop/api-v2/dev-prepare/event-emit/webhook.html)。为 Worker 新增独立 HTTPS 入口，完成地址校验和请求验签。不要填给 Dot 使用的 `/mcp`。只收 [C2C_MESSAGE_CREATE](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/c2c_message_create.html)，核对已配对的 `author.user_openid`。
3. 手机私聊发「测试」，先让 Worker 用来信 ID 作 `msg_id` 回一次「收到」。确认回到原私聊再接 Dot。[单聊被动回复](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/overview.html)每条来信 60 分钟内最多 4 次，首版只回一次。过期后等本人再次发问。

本机试验选用[官方 Node.js SDK 1.1.0](https://github.com/tencent-connect/qqbot-nodejs/tree/5763781b09a1b85fd688d6e7cb9ec5d6fcaadae5)（MIT）的 WebSocket 连接。无需公网入站地址，但需要常驻进程。要让个人电脑关机后仍能收信，进程须运行在另一台在线主机。

[QQ 富媒体](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/rich-media.html)优先用单聊分片上传，取得有时效的 `file_info` 后按 `msg_type=7` 回复。PNG/JPG 超过 20 MB、MP4 超过 30 MB 会降级为文件，超过 200 MB 上传失败。这些是平台上传限制，项目可处理的大小另测。

## 抖音先核对接收方资格

普通用户可以是发起私聊的一方。自动收发的一方还需符合适用场景和接口权限。个人开发者控制台实测无法创建移动或网站应用，AI 分身创建入口显示升级中。未绑定账号或收发私信。

- [企业号收信事件](https://open.douyin.com/platform/resource/docs/openapi/enterprise-open-ability/message-management-enterprise/accept-message-event)和[发送接口](https://open.douyin.com/platform/resource/docs/openapi/enterprise-open-ability/message-management-enterprise/message-to-user)要求申请权限、企业号授权。特定[线索业务](https://developer.open-douyin.com/docs/resource/zh-CN/dop/operation-standard/platform-capabilities/isv-im-standards)还要求正式应用及相应业务资质。个人助手不能直接套用这类权限。
- [小程序私信发送](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/reach-marketing/instant-message/private-message/send-message)对新增应用暂停常规开通，例外需联系运营。已有应用需另查实际授权。
- [私信里的视频分享](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/reach-marketing/instant-message/private-message/private-msg-webhook)给出加密作品 ID，无法据此断言能下载原片。相册发送的本地图片和视频另有媒体资源接口。
- [douyin-agent-bridge](https://github.com/Au-Cu/douyin-agent-bridge/tree/b878291b0782a94c6a8b7c0aa6ba00aabcbc17e6)（MIT）采用本机浏览器操作。考虑到[平台协议第 5.1 条](https://www.douyin.com/draft/douyin_agreement/douyin_agreement_user.html?id=6773906068725565448)对自动化访问的限制，未采用这条路线。

## 各渠道分别验收后再启用

- 关闭电脑和设置页。手机发「记住本轮代号〈临时随机词〉，只回收到」，收到后再问「刚才的代号是什么」。第二轮答对、手机每轮仅收一条、原 Dot 会话可核对两轮记录，才算文字通过。
- 按渠道、机器人和来信 ID 去重。重放事件、断线恢复均不重复回复。群聊和其他人无法触发 Dot。发送结果不明时不自动重发，日志不含密钥、临时链接或私聊正文。
- 分别验证看图回答、原图回传、短视频回传并在手机播放。理解视频画面和发送新生成文件另测，未通过的能力保持关闭。
