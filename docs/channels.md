# 下一步接入 QQ 和钉钉

2026-12-30 核对。im-dot 目前只实现了[个人微信](research.md)。以下两条路线都还没有接入本项目或完成真机验收。

## 先试 QQ 官方单聊

1. 按 [QQ 接入指南](https://bot.q.qq.com/wiki/)创建独立测试机器人，服务范围限本人。AI 服务选「稍后连接」，将 AppSecret 存入服务端密钥。避免切换已有机器人的接收方式，以免影响原服务。
2. 在「开发基础设置 → 事件订阅与回调地址」选 [Webhook](https://bot.q.qq.com/wiki/develop/api-v2/dev-prepare/event-emit/webhook.html)。为 Worker 新增独立 HTTPS 入口，完成地址校验和请求验签。不要填给 Dot 使用的 `/mcp`。只收 [C2C_MESSAGE_CREATE](https://bot.q.qq.com/wiki/develop/api-v2/autogen/event/c2c_message_create.html)，核对已配对的 `author.user_openid`。
3. 手机私聊发「测试」，先让 Worker 用来信 ID 作 `msg_id` 回一次「收到」。确认回到原私聊再接 Dot。[单聊被动回复](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/overview.html)每条来信 60 分钟内最多 4 次，首版只回一次。过期后等本人再次发问。

若腾讯无法访问回调地址，可改用[官方 Node.js SDK](https://github.com/tencent-connect/qqbot-nodejs) 的 WebSocket 连接。无需公网入站地址，但需要常驻进程。要让个人电脑关机后仍能收信，进程须运行在另一台在线主机。

[QQ 富媒体](https://bot.q.qq.com/wiki/develop/api-v2/server-inter/message/rich-media.html)优先用单聊分片上传，取得有时效的 `file_info` 后按 `msg_type=7` 回复。PNG/JPG 超过 20 MB、MP4 超过 30 MB 会降级为文件，超过 200 MB 上传失败。这些是平台上传限制，项目可处理的大小另测。

## 再试钉钉企业内部机器人

按[创建机器人指南](https://open-dingtalk.github.io/developerpedia/docs/explore/tutorials/stream/bot/nodejs/create-bot/)核实组织授权和本人可见范围。群通知用的自定义 Webhook 无法接收个人来信。

- **[Stream](https://open-dingtalk.github.io/developerpedia/docs/explore/tutorials/stream/bot/nodejs/build-bot/)** 适合先验证单聊。客户端主动建立长连接，无需公网入口，需常驻并处理重连。消息持久化后及时确认接收，再异步等 Dot 作答。
- **[HTTP 回调](https://open.dingtalk.com/document/orgapp/receive-message.md)** 可试用同一 Worker 的独立公网入口，检查时间戳和签名。两种模式都只接受 `conversationType="1"`，核对机器人、企业和发送人。文字先用来信的 `sessionWebhook` 回复，过期时间读取 `sessionWebhookExpiredTime`。

单聊附件用 `downloadCode` 换临时下载地址。群内 @ 不支持接收视频、语音和文件。[企业机器人发送视频](https://open.dingtalk.com/document/orgapp/types-of-messages-sent-by-robots.md)需 MP4、封面素材 ID 和时长，单独核实上传及发送权限。

已有的 Stream 和 cc-connect 双机器人验收方案针对钉钉群与指定 Codex 会话。这里只沿用分开投递、核对原会话的方法，钉钉单聊连接原 Dot 仍待实测。

## 各渠道分别验收后再启用

- 关闭电脑和设置页。手机发「记住本轮代号〈临时随机词〉，只回收到」，收到后再问「刚才的代号是什么」。第二轮答对、手机每轮仅收一条、原 Dot 会话可核对两轮记录，才算文字通过。
- 按渠道、机器人和来信 ID 去重。重放事件、断线恢复均不重复回复。群聊和其他人无法触发 Dot。发送结果不明时不自动重发，日志不含密钥、临时链接或私聊正文。
- 分别验证看图回答、原图回传、短视频回传并在手机播放。理解视频画面和发送新生成文件另测，未通过的能力保持关闭。
