# im-dot

[English](README.md) · [项目首页](https://im-dot.pages.dev/zh/) · [部署指南](docs/deploy.md) · [没收到回复？](docs/deploy.md#没收到回复时)

**在微信里用 Dot。** 给 ChatGPT 里的 Dot 发消息，不用离开微信。

![微信对话示例。你想委婉地问问设计稿的进度，Dot 帮你拟了一条消息。](./site/assets/flow-zh.svg)

自己部署，无需 API 密钥。每套 im-dot 只连接一个微信账号。im-dot 只把你发给 ClawBot 的消息转给 Dot。它不会读取其他聊天，也不会替你把草稿发给朋友。

## 开始前

- 确认微信里有 **ClawBot**。**扫码可能替换已连接的助手。** 同一个 ClawBot 只连接一个服务。
- 想让 Dot 回复，需要有自己的 ChatGPT Dot，工作区还要支持[自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和[事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。
- 安装 Git、Node.js 22 和 npm。下面两种方式选一种，在新目录里运行。使用 ChatGPT 和 Cloudflare 可能产生费用。

## 部署到 Cloudflare

[让 Cloudflare 运行 im-dot](https://im-dot.pages.dev/zh/#cloudflare)，电脑就不用一直开着。请先在自己的账号下开通 Workers、`workers.dev` 子域和 SQLite Durable Objects。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. 如果提示未登录，运行 `npx wrangler login`，登录后再运行 `npm run setup`。确认账号和网址无误，输入新 Worker 的名称开始部署。
2. 打开终端显示的网址。用 `.local/secrets.json` 里 `BRIDGE_TOKEN` 的值登录，再用微信扫码确认。这个令牌相当于管理密码，只在你自己的管理页和授权页输入，别发给 Dot。
3. 把管理页上的 MCP 地址添加到 [ChatGPT 插件](https://chatgpt.com/plugins)，选择 OAuth 并授权。把管理页里的订阅指令发给 Dot，等管理页显示「订阅有效」和到期时间。

**试试看。** 给 ClawBot 发一句「请只回复菠萝」。如果你收到一条「菠萝」，就连好了。[没收到回复？](docs/deploy.md#没收到回复时)

## 在本机运行

[先试试能否收到微信消息](https://im-dot.pages.dev/zh/#local)，无需 Cloudflare 账号或 Dot。默认只允许这台电脑访问，不会自动回复。**想让 Dot 回复？** 第一次启动就按 [HTTPS 指南](docs/local.md#https)操作，跳过下面这组命令。你需要固定的公网 HTTPS 代理，并保持电脑在线。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

打开 [127.0.0.1:8787](http://127.0.0.1:8787/)，用 `.local/local/secrets.json` 里的 `BRIDGE_TOKEN` 登录。如果 ClawBot 没有连接其他助手，扫码后发条消息，管理页的**待回复**应该会多一条。

## 预览版说明

目前支持微信一对一文字聊天。每次订阅最长 24 小时，连续追问和自动续订还有待验证。[查看测试记录](docs/acceptance.md)

每条消息只能回复一次，可以回文字，也可以发回一件原附件。图片和视频回传仅通过模拟测试，限 PNG、JPEG 和 MP4，每件最多 3 MiB。暂不支持发送新生成的文件、操作电脑、群聊、QQ 或钉钉。

[数据和停用](docs/deploy.md#数据和停用) · [反馈问题](https://github.com/farmcan/im-dot/issues/new?template=setup.yml)，请勿附截图或隐私信息。

[MIT 许可](LICENSE) · 基于 [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) 开发 · [来源与版权](THIRD_PARTY_NOTICES.md)。独立项目，与腾讯和 OpenAI 无官方隶属关系。
