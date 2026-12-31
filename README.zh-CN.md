# im-dot

[English](README.md) · [项目首页](https://im-dot.pages.dev/zh/) · [部署指南](docs/deploy.md) · [没收到回复？](docs/deploy.md#没收到回复时)

**在微信里用自己的 ChatGPT Dot。** 给 ClawBot 发条消息，Dot 就在这个私聊里回你。

im-dot 可以部署到自己的 Cloudflare 账号，也可以在本机运行，无需模型 API 密钥。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot) · [一句话安装](#一句话安装) · [在本机运行](#在本机运行)

[![播放演示。Dot 查到 7 次提交、0 颗星，写了一句年终总结，约 22 秒后微信收到回复。](./site/demo/preview.png)](https://im-dot.pages.dev/zh/#demo)

2026 年最后一天，我让 Dot 查这个公开仓库，写一句扎心的年终总结。大约 22 秒后，它用 7 次提交、0 颗星把我损了一顿。[看演示动画](https://im-dot.pages.dev/zh/#demo) · [自己试一次](docs/deploy.md#试试查公开仓库)

<details>
<summary>想催一下设计稿，怎么开口？</summary>

![微信对话示例。Dot 帮你拟了一条询问设计稿进度的消息。](./site/assets/flow-zh.svg)

</details>

## 开始前

每套 im-dot 只连一个微信账号，只转发你发给 ClawBot 的消息。它看不到其他聊天，也不能替你给朋友发消息。

- 确认微信里有 **ClawBot**。**扫码可能替换已连接的助手。** 同一个 ClawBot 只连一个服务。
- 想让 Dot 回复，需要有自己的 ChatGPT Dot，工作区还要支持[自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和[事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。
- 部署到 Cloudflare 需要 `workers.dev` 子域和 SQLite Durable Objects。Cloudflare 和 ChatGPT 可能产生费用。[工作原理](https://im-dot.pages.dev/zh/#architecture)

## 一句话安装

把下面这句话复制给你的 Dot 或编程助手。[查看安装指引](INSTALL.md)

```text
请按 https://github.com/farmcan/im-dot/blob/main/INSTALL.md 把我现有的 ChatGPT Dot 接入微信，优先用 Cloudflare，保留已有连接，密钥、扫码和授权由我自己操作。
```

## 自己部署到 Cloudflare

1. 点[一键部署](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot)，登录 Cloudflare，连接 GitHub 或 GitLab，新建仓库和 Worker。
2. 用密码管理器生成并保存管理页密码，至少 32 位，随机组合字母和数字。填到 `BRIDGE_TOKEN` 里，其他设置保持默认，然后部署。
3. 打开新 Worker 的正式网址，用刚才保存的密码登录。用微信扫码，在手机上确认绑定。
4. 把管理页的 MCP 地址添加到 [ChatGPT 插件](https://chatgpt.com/plugins)，完成 OAuth 授权。将管理页的订阅指令发给原来的 Dot，等页面显示订阅有效和到期时间。

<details>
<summary>也可以用命令行部署</summary>

准备好 Git、Node.js 22 和 npm，在新目录里运行下面的命令。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

登录 Cloudflare，核对新 Worker 名称。从上面的第 3 步继续，管理页密码是 `.local/secrets.json` 里的 `BRIDGE_TOKEN`。[详细步骤](docs/deploy.md)

</details>

**试发一条微信。** 给 ClawBot 发「请只回复菠萝」。在原来的聊天里收到一条「菠萝」就连好了。[没收到回复？](docs/deploy.md#没收到回复时)

## 在本机运行

想让 Dot 回复，首次启动请按 [HTTPS 指南](docs/local.md#https)操作。你需要固定的公网 HTTPS 地址、反向代理和一台常开的电脑。

[只测试收消息](https://im-dot.pages.dev/zh/#local)可以用下面这组命令。需要 Git、Node.js 22 和 npm，无需 Cloudflare 账号或 Dot。**这个模式不会自动回复。**

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

打开 [127.0.0.1:8787](http://127.0.0.1:8787/)，用 `.local/local/secrets.json` 里的 `BRIDGE_TOKEN` 登录。如果 ClawBot 没有连接其他助手，扫码后发条消息，看看管理页的「待回复」有没有多一条。

## 预览版说明

- 目前支持微信一对一文字聊天。每次订阅最长 24 小时，连续追问和自动续订还有待验证。[查看测试记录](docs/acceptance.md)
- 每条消息只能回复一次，可以回文字，也可以发回一个原附件。图片和视频回传只做过模拟测试，限 PNG、JPEG 和 MP4，每件最多 3 MiB。
- 暂不支持发送新生成的文件、操作电脑、群聊、QQ 或钉钉。

[数据和停用](docs/deploy.md#数据和停用) · [装好了或卡住了，都可以告诉我](https://github.com/farmcan/im-dot/issues/new?template=setup.yml)。请勿附截图或隐私信息。

[MIT 许可](LICENSE) · 基于 [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) 开发 · [来源与版权](THIRD_PARTY_NOTICES.md)。独立项目，与腾讯和 OpenAI 无官方隶属关系。
