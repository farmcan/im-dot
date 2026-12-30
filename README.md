# im-dot

[简体中文](README.zh-CN.md) · [Product page](https://im-dot.pages.dev/) · [Setup and troubleshooting](docs/deploy.en.md) · [Test results (中文)](docs/acceptance.md)

**Message your existing ChatGPT Dot from a private WeChat chat.** Run the bridge in your own Cloudflare account. Once connected, you can close the setup page and put your computer to sleep. Each reply goes back to the chat that sent the message. Your other Dot conversations stay out of WeChat.

![A message goes from your WeChat ClawBot through your Cloudflare Worker to your Dot. The reply returns to the same chat.](./site/assets/flow.svg)

## Before you install

- A personal WeChat account with **ClawBot**. Pairing may replace another assistant connected to that account.
- An existing Dot in a ChatGPT workspace that allows [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events).
- For cloud deployment, a Cloudflare account with a `workers.dev` subdomain, Workers and SQLite Durable Objects. You'll need Git, Node.js and npm for setup. Tested on macOS with Node.js 22.21.1. Cloudflare and ChatGPT usage may incur charges.

Prefer to try it locally? After `npm ci`, run `npm run local` for the dashboard, real WeChat polling and API checks. Sign in with the local token in `.local/local/secrets.json` or copy it on macOS with `npm run token:copy -- --local`. Cloud-hosted Dot needs a stable public HTTPS endpoint. [Local guide](docs/local.md)

## Connect your phone

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. If prompted, run `npx wrangler login` and restart setup. Enter a **new** Worker address and check the Cloudflare account before confirming deployment. Open your Worker and select **English** on the sign-in page. Sign in with `BRIDGE_TOKEN` from `.local/secrets.json`. On macOS, `npm run token:copy` puts it on the clipboard.
2. Scan the QR code in WeChat. Copy the MCP URL into [ChatGPT Plugins](https://chatgpt.com/plugins), choose OAuth and authorize on your own domain. Never paste your token into chat.
3. Send the subscription instructions from the setup page to your existing Dot. Check that the subscription has an expiry time. Then send a fresh message to ClawBot.

Try “Remember the code lime-742. Reply only OK.” After you see OK on your phone, ask “What was the code?” Use a new code each time. Check that each reply appears once in the same chat.

[Step-by-step setup, privacy and removal](docs/deploy.en.md) · [中文部署指南](docs/deploy.md)

## What has been tested

**Personal preview · 2026-12-30**. One user confirmed receiving a reply to a message that Dot retrieved from the queue after subscribing. For a later message, WeChat's API accepted the automatic reply within 28 seconds of queueing. Phone delivery of that second reply is unconfirmed. One observation cannot predict typical response time.

Each incoming message allows one text reply or the return of one original attachment. PNG, JPEG and MP4 up to 3 MiB each have only been tested locally with simulated services. Automatic subscription renewal and reliable follow-up conversations still need testing. Generated files, desktop access, group chats, QQ and DingTalk are outside this preview.

[MIT](LICENSE) · Based on [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) · [Credits](THIRD_PARTY_NOTICES.md). Independent project, unaffiliated with Tencent or OpenAI.
