# 一个人的微信怎样接到原 Dot

一套 TypeScript Worker，同一域名提供管理页、OAuth 和 MCP。Cloudflare 上两个 SQLite Durable Object 分别管理微信账号与 OAuth 授权。只需一个外部运行时依赖 qrcode，管理页在服务端生成 SVG。不开公共多租户服务。不需要本机转发进程、模型 API Key 或单独的 Redis、R2。

## 部署与授权

```mermaid
flowchart TB
    P["im-dot 官网 / GitHub"] -->|官方部署按钮| B["Cloudflare 登录 + Git 授权"]
    subgraph F["你自己的 Cloudflare 账号"]
        W["im-dot Worker"]
        W --- Q["SQLite · 微信绑定和消息队列"]
        W --- O["SQLite · OAuth 授权"]
    end
    C["终端 Wrangler"] -->|浏览器 OAuth 或已有 API 令牌| W
    B -->|复制代码并构建| W
    U["本人"] -->|管理密码登录| W
    U -->|微信扫码| M["微信 ClawBot"]
    U -->|OAuth 授权| D["ChatGPT Dot"]
    M <-->|iLink 私聊| W
    W -->|签名事件只带消息 ID| D
    D -->|MCP 取消息和提交回复| W
```

部署选浏览器或终端其中一条。Cloudflare 的登录凭据用于创建资源。管理密码 `BRIDGE_TOKEN` 用于你自己的管理页和 OAuth 授权页。Dot 使用限于 MCP 的授权。官网只提供部署链接和指令，消息不经过官网。

[浏览器部署](deploy.md#浏览器一键部署)保留 `APP_ORIGIN=workers.dev`，从当前请求 URL 获取正式 HTTPS 域名，忽略转发头。禁用预览地址。自定义域名需要先核实并固定来源。本机和向导部署使用明确配置的地址。

## 私聊消息流向

```mermaid
sequenceDiagram
    participant W as 本人微信 ClawBot
    participant B as Worker 和账号存储
    participant D as 原 Dot
    B->>W: iLink 长轮询
    W-->>B: 来信 ID、上下文及文本或附件引用
    B->>B: 核对本人、私聊、去重后持久化
    B->>D: 签名事件 message.created 只带消息 ID
    D->>B: wechat_receive 获取待处理项
    opt 需要查看附件
        D->>B: wechat_read_media 指定消息与序号
    end
    D->>B: wechat_reply 或 wechat_reply_media
    B->>W: 依照原上下文发送一次
    Note over W,D: 由本人在手机核对，接口受理单独记录
```

## 同一份代码支持本机运行

[本机模式](local.md)用 Miniflare 的 workerd 和 SQLite 运行同一个入口。默认只监听 127.0.0.1，另用本机密钥和存储。远程事件需要自己配置受控的固定 HTTPS 反向代理。本机服务和云端 Worker 不共享绑定，不能同时轮询同一账号。服务端在微信返回会话失效码 -14 时保留绑定并暂停一小时，管理页显示恢复时间。

## 选型与复用

- 早期 WatchDot 用 [dot2api](https://github.com/Pluviobyte/dot2api/tree/66a761505ff73c5dca730260efcaeb5697db81ad) 处理异步任务，[hostc](https://github.com/akazwz/hostc/tree/622b504842bef52c9594de228fcc4840083fc04e) 中继到 Mac。实机证明可以唤醒 Dot，桌面网关离线时任务链也会停。此次复用事件机制，把微信游标、待处理消息与发送记录放在云端。电脑睡眠时依赖本机的文件或桌面任务仍会受限。
- [所选底座](research.md) 已有轮询、OAuth、事件投递和文字收发，保留原协议实现和测试。新增管理引导、配置、附件和故障检查。没有再叠加一层任务系统。Dot 决定如何答复和维持上下文，桥只负责消息关联，不能保证模型记住上轮。
- 微信单独实现 iLink 传输。待 QQ 和钉钉分别验证后，再抽取共同流程。后续去重键须包含平台、机器人和消息 ID。到期、媒体上传和签名继续由各渠道负责。

## 边界与失败处理

| 环节 | 行为和仍需关注的风险 |
| --- | --- |
| 管理 | 仅在管理页当前标签内存保留令牌。匿名可见静态登录页和公共 OAuth 元数据，账号状态和扫码 API 要求管理令牌。OAuth 客户端仅能使用 MCP，不能解绑。管理令牌拥有全部控制权，包括 MCP。 |
| 微信 | 只接受扫码绑定者的私聊，要求消息 ID 和上下文。单条畸形消息与有效来信隔离。整批格式无效时游标不前进。存储游标前先落库并按 ID 去重。失败重放可能再次检查同一批。 |
| 授权 | 只允许精确 OAuth 跳转地址。授权码配合 PKCE，凭据以摘要校验。更换授权会清理旧事件订阅。一个有效订阅，最长 24 小时，需求端负责续期。未订阅期间的来信需主动调用 wechat_receive 检查，订阅不会自动补发旧事件。 |
| 回调 | 仅信任已核实的完整 HTTPS 主机，签名验证，不跟随跳转。Workers fetch 未提供连接时 IP 固定，不能任意扩大域名范围。按相同事件 ID 有界重试最多 5 次，超过后显示失败。此策略允许事件重复投递。 |
| 回复 | 通过消息 ID 锁定收件人。每条只允许一次文字或一个原附件。发送前持久化占位，已发送抑制重复。超时、崩溃或发送状态不明需人工比对手机。事件重试与向微信重发是两件事。 |
| 附件 | 每条最多 4 个有效引用，单件 ≤3 MiB。只取微信 CDN，按需解密，图片返回 MCP 图像，MP4 返回二进制资源。回传重新上传原件。超限保留可回复提示。无法读取时不得猜内容。禁止任意外链、本机路径或第三方收件人。 |
| 保留 | 绑定、待处理正文、上下文及附件下载信息保存在本人 Cloudflare 账户。未做应用层静态加密。正常提交返回后去除正文、上下文及引用，保留去重记录和回复摘要。待处理项满 24 小时禁止读写，每次定时任务先清理再轮询，服务离线时物理删除可能延后。中断时若已占用发送位置，重启标为结果不明并清理敏感字段，需核对手机。断开微信清理本服务账号数据，撤销 OAuth 另行操作。 |

协议依据见 [Tencent iLink](https://github.com/Tencent/openclaw-weixin/blob/main/docs/protocol_zh_CN.md) 与 [OpenAI MCP Events](https://developers.openai.com/plugins/build/mcp-events)。仅建议个人测试。Cloudflare、微信、ChatGPT 各自能处理其收到的数据，端到端加密、长时间运行和平台审核均未验收。
