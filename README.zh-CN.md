# im-dot

[English](README.md) · [项目首页](https://im-dot.pages.dev/zh/) · [部署指南](docs/deploy.md) · [没收到回复时](docs/deploy.md#没收到回复时)

**在微信里和你原来的 ChatGPT Dot 聊。** 给 ClawBot 发消息，Dot 在同一个私聊里回复。每人部署一套，其他 Dot 对话不会同步到微信。

![对话示例。用户请 Dot 把「下班后在江边骑车看日落」改成四个字，Dot 在微信原私聊里回复「骑向晚霞」。](./site/assets/flow-zh.svg)

## 开始前

- 本人微信要能使用 **ClawBot**。**扫码绑定可能替换已连接的助手。** 同一个 ClawBot 只留一个接收端。
- 想收到回复，需要已有 Dot，且 ChatGPT 账号和工作区允许[自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和[事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。
- 准备 Git、Node.js 22 和 npm。下面两种方式选一种，在新目录里运行。ChatGPT 和 Cloudflare 用量可能产生费用。

## Cloudflare · 在手机上收到回复

[部署到自己的 Cloudflare 账号](https://im-dot.pages.dev/zh/#cloudflare)，电脑休眠时由 Worker 继续收信。需要 `workers.dev` 子域、Workers 和 SQLite Durable Objects 权限。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. 如提示未登录，运行 `npx wrangler login`，再运行 `npm run setup`。核对账号和地址，输入**新** Worker 名称确认部署。
2. 打开自己的 Worker 地址，用 `.local/secrets.json` 里的 `BRIDGE_TOKEN` 登录。令牌只在自己的管理页和 OAuth 授权页输入，切勿发给 Dot。用本人微信扫码并在手机上确认。
3. 在 [ChatGPT 插件](https://chatgpt.com/plugins)里添加管理页给出的 MCP 地址，选择 OAuth 并授权。把管理页的订阅指令发给原 Dot，等页面显示**订阅有效和到期时间**。

**先发一条试试。** 给 ClawBot 发 `只回复 青柠-7421`，把示例换成新的随机代号。核对手机原私聊，应该只收到一条回复，内容只有这个代号。[连续追问另测](docs/deploy.md#可选的独立测试)。

## 本机 · 测试微信收信

[在本机运行](https://im-dot.pages.dev/zh/#local)无需 Cloudflare 账号，默认地址仅本机可访问。**要让远端 Dot 回复，首次启动就用 [HTTPS 命令](docs/local.md#https)。** 需自备固定的反向代理，并保持电脑在线。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

打开 [127.0.0.1:8787](http://127.0.0.1:8787/)，用 `.local/local/secrets.json` 里的独立 `BRIDGE_TOKEN` 登录。仅在 ClawBot 未连接其他助手时扫码，发一条无隐私的测试消息，核对**待回复**数增加一条。此步只验证收信，不会自动回复。

## 实际测到了什么

[个人预览 · 2026-12-30](docs/acceptance.md)。一条订阅前的来信由 Dot 补查并回复，用户确认手机已收到。另一条新消息入队后，微信接口在 28 秒内受理了自动回复，该条手机实收待核。连续追问、跨日自动续订仍待验证。

每条来信可回一条文字，或回传其中一件原附件。PNG、JPEG 和 MP4 每件最多 3 MiB，目前只通过本地模拟测试。暂不支持发送新生成的文件、操作电脑、群聊、QQ 或钉钉。

[数据和停用](docs/deploy.md#数据和停用) · [反馈安装问题或首次实收](https://github.com/farmcan/im-dot/issues/new?template=setup.yml)，请勿附截图或隐私信息。

[MIT 许可](LICENSE) · 基于 [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) 二次开发 · [来源与版权](THIRD_PARTY_NOTICES.md)。独立项目，与腾讯和 OpenAI 无官方隶属关系。
