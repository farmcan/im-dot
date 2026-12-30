# im-dot

[简体中文](README.zh-CN.md) · [Website](https://im-dot.pages.dev/) · [Setup guide](docs/deploy.en.md) · [Troubleshooting](docs/deploy.en.md#troubleshooting)

**Your Dot, in WeChat.** Message your ChatGPT Dot without switching apps. No API key required.

![Example WeChat chat. You ask how to check on a draft. Dot suggests a message for Sam.](./site/assets/flow.svg)

im-dot connects your private ClawBot chat to your Dot. You host it yourself, for one person. It only forwards messages you send to ClawBot. It can’t read your other WeChat chats or send a reply to a friend on your behalf.

## Before you start

- Check that you have **ClawBot** in WeChat. **Pairing can replace a connected assistant.** Use one service per ClawBot.
- For replies, you need a Dot and a ChatGPT workspace that allows [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events).
- Install Git, Node.js 22 and npm. Choose one of the options below in a fresh directory. ChatGPT and Cloudflare usage may incur charges.

## Deploy to Cloudflare

[Cloudflare runs im-dot](https://im-dot.pages.dev/#cloudflare) while your computer sleeps. You’ll need Workers, a `workers.dev` subdomain and SQLite Durable Objects.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. If prompted, run `npx wrangler login`, then `npm run setup` again. Check the account and address, then type the new Worker name to confirm.
2. Open the address printed in your terminal and choose **English**. Your sign-in token is the `BRIDGE_TOKEN` value in `.local/secrets.json`. Treat it like a password. Enter it only on your own dashboard and OAuth page. Scan the QR code with WeChat and confirm on your phone.
3. In [ChatGPT Plugins](https://chatgpt.com/plugins), add the MCP URL from your dashboard and authorize with OAuth. Send Dot the subscription instructions from your dashboard. Wait for an active subscription and an expiry time.

**Try it.** Send `Reply only with pineapple` to ClawBot. Look for a single `pineapple` in that chat. [No reply?](docs/deploy.en.md#troubleshooting)

## Run locally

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
