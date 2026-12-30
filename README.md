# im-dot

[简体中文](README.zh-CN.md) · [Website](https://im-dot.pages.dev/) · [Setup guide](docs/deploy.en.md) · [Troubleshooting](docs/deploy.en.md#troubleshooting)

**Your Dot, in WeChat.** Message your ChatGPT Dot without switching apps. No model API key required.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot) · [How it works](https://im-dot.pages.dev/#architecture)

![Example WeChat chat. You ask how to check on a draft. Dot suggests a message for Sam.](./site/assets/flow.svg)

im-dot connects your private ClawBot chat to your Dot. You host it yourself, for one person. It only forwards messages you send to ClawBot. It can’t read your other WeChat chats or send a reply to a friend on your behalf.

## Before you start

- Check that you have **ClawBot** in WeChat. **Pairing can replace a connected assistant.** Use one service per ClawBot.
- For replies, you need a Dot and a ChatGPT workspace that allows [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events).
- For cloud hosting, you need a Cloudflare account, a `workers.dev` subdomain and SQLite Durable Objects. Cloudflare and ChatGPT usage may incur charges.

## Ask your agent to install

Paste this into your existing Dot or coding assistant. [Read the installation guide](INSTALL.md)

```text
Use https://github.com/farmcan/im-dot/blob/main/INSTALL.md to connect my existing ChatGPT Dot to WeChat on Cloudflare. Keep any existing connection and let me handle secrets, QR pairing and OAuth.
```

## Deploy to Cloudflare

1. Click [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot), sign in and connect GitHub or GitLab. Choose a new repository and Worker.
2. Generate and save at least 32 random letters and digits in your password manager. Enter that password as `BRIDGE_TOKEN`. Keep the other defaults and deploy.
3. Open your new Worker’s production URL, choose **English** and sign in with that password. Scan the QR code with WeChat. Add the dashboard’s MCP URL to [ChatGPT Plugins](https://chatgpt.com/plugins) and authorize with OAuth.
4. Send the subscription instructions from your dashboard to your existing Dot. Look for an active subscription and expiry time.

<details>
<summary>Deploy from a terminal instead</summary>

Use Git, Node.js 22 and npm in a fresh directory.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

Follow the sign-in prompts and check the new Worker name. Sign in with `BRIDGE_TOKEN` from `.local/secrets.json`, then complete steps 3 and 4 above. [Full guide](docs/deploy.en.md)

</details>

**Try it.** Send `Reply only with pineapple` to ClawBot. Look for a single `pineapple` in that chat. [No reply?](docs/deploy.en.md#troubleshooting)

## Run locally

Requires Git, Node.js 22 and npm.

[Try receiving a message](https://im-dot.pages.dev/#local) without Cloudflare or Dot. This setup listens only on your computer and won’t reply. **Want Dot to reply?** Use the [HTTPS instructions](docs/local.md#https) instead of the commands below. You’ll need a stable public HTTPS proxy and an always-on computer.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

Open [127.0.0.1:8787](http://127.0.0.1:8787/) and sign in with `BRIDGE_TOKEN` from `.local/local/secrets.json`. If ClawBot isn’t connected elsewhere, scan the code and send a message. **Pending** should increase by one.

## Preview limits

This preview supports one-on-one text chats. Subscriptions last up to 24 hours. Follow-ups and automatic renewal are still experimental. [Test results (中文)](docs/acceptance.md)

Each message can receive one text reply or one of its original attachments. Returning PNG, JPEG and MP4 files up to 3 MiB has only been tested in simulation. No group chats, generated files, desktop control, QQ or DingTalk.

[Data and shutdown](docs/deploy.en.md#data-and-shutdown) · [Report an issue](https://github.com/farmcan/im-dot/issues/new?template=setup.yml) without screenshots or private data.

[MIT](LICENSE) · Based on [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) · [Credits](THIRD_PARTY_NOTICES.md). Independent project, unaffiliated with Tencent or OpenAI.
