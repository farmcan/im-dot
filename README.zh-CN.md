# im-dot

[English](README.md) · [产品介绍](https://im-dot.pages.dev/zh/) · [部署与排障](docs/deploy.md) · [实测记录](docs/acceptance.md)

**在个人微信里，和你原来的 ChatGPT Dot 聊。** 可以部署到自己的 Cloudflare 账号，也可以在本机运行。每条回复都回到原来的微信私聊，其他 Dot 对话不会同步到微信。

![本人微信 ClawBot 通过自己的 Cloudflare Worker 把消息交给原 Dot，回复回到同一私聊](./site/assets/flow.svg)

## 安装前先确认

- 本人微信能使用 **ClawBot**。如果已经连了其他助手，扫码绑定可能替换原连接。
- 已有 Dot，所在的 ChatGPT 账号与工作区允许[自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和[事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。
- 云端部署需要 Cloudflare 账号有 `workers.dev` 子域、Workers 和 SQLite Durable Objects 权限。安装需要 Git、Node.js 和 npm。已测试 macOS 与 Node.js 22.21.1。Cloudflare 和 ChatGPT 用量可能产生费用。

## 选择运行方式

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
```

| 部署方式 | 二选一执行 | 运行条件 |
| --- | --- | --- |
| [Cloudflare](docs/deploy.md) | `npm run setup` | Worker 持续收信，电脑可以休眠 |
| [本机](docs/local.md) | `npm run local` | 电脑要在线。远端 Dot 需要稳定的 HTTPS 反向代理 |

本机管理页是 [127.0.0.1:8787](http://127.0.0.1:8787/)，单独使用 `.local/local/secrets.json` 里的令牌。macOS 可用 `npm run token:copy -- --local` 复制。同一个 ClawBot 只绑定一个接收端。

## 在 Cloudflare 上连通手机

1. 如提示未登录，运行 `npx wrangler login` 后重启向导。核对向导识别的 Cloudflare 账号和建议地址，输入**新** Worker 名称确认部署。打开自己的部署地址，用 `.local/secrets.json` 里的 `BRIDGE_TOKEN` 登录。macOS 可运行 `npm run token:copy` 复制令牌。
2. 用微信扫码确认。在 [ChatGPT 插件](https://chatgpt.com/plugins)里粘贴管理页提供的 MCP 地址，选 OAuth，在自己的域名完成授权。不要把令牌发给 Dot。
3. 把管理页的订阅指令发给原 Dot。看到订阅有效并显示到期时间后，再从微信给 ClawBot 发一条新消息。

试试发「记住代号青柠 742，只回收到」。手机看到「收到」后再问「刚才的代号是什么？」每次换个新代号，核对同一私聊里每轮只有一条回复。

[分步部署、数据说明与停用](docs/deploy.md) · [全部文档](docs/README.md)

## 已验证到哪一步

**个人预览 · 2026-12-30**。有一条来信早于订阅，Dot 补查队列并回复后，用户确认手机已收到。订阅后另一条新消息无人干预，入队 28 秒内微信接口受理了回复，手机实收待核。单次观察无法推算平时的等待时间。

每条来信可回一条文字，或回传其中一件原附件。PNG、JPEG、MP4 每件最多 3 MiB，暂只通过本地模拟测试。自动续订和多轮续聊仍待验证。当前不支持发送新生成的文件、操作电脑、群聊、QQ 或钉钉。

[反馈试装卡点或首次实收](https://github.com/farmcan/im-dot/issues/new?template=setup.yml)，请勿附截图和隐私信息。

[MIT 许可](LICENSE) · 基于 [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) 二次开发 · [来源与版权](THIRD_PARTY_NOTICES.md)。独立项目，与腾讯和 OpenAI 无官方隶属关系。
