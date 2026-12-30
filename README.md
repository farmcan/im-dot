# im-dot

[简体中文](README.zh-CN.md) · [Website](https://im-dot.pages.dev/) · [Setup guide](docs/deploy.en.md) · [Troubleshooting](docs/deploy.en.md#troubleshooting)

**Talk to your existing ChatGPT Dot from WeChat.** Send a message to ClawBot and get a reply in the same private chat. Each installation serves one person. Your other Dot conversations stay out of WeChat.

![Example chat. Asked to give a sentence about cycling home at dusk a two-word title, Dot replies “Sunset Ride” in WeChat.](./site/assets/flow.svg)

## Before you start

- Use your own WeChat account with **ClawBot**. **Pairing can replace a connected assistant.** Keep only one receiver per ClawBot.
- For replies, you need an existing Dot and a ChatGPT workspace that allows [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events).
- Install Git, Node.js 22 and npm. Choose **one** of the following paths in a fresh directory. ChatGPT and Cloudflare usage may incur charges.

## Cloudflare · Get a reply on your phone

[Run on your Cloudflare account](https://im-dot.pages.dev/#cloudflare) so the Worker can check WeChat while your computer sleeps. You need a `workers.dev` subdomain, Workers and SQLite Durable Objects.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. If prompted, run `npx wrangler login`, then `npm run setup` again. Check the account and address. Type the **new** Worker name to deploy.
2. Open your Worker URL, select **English** and sign in with `BRIDGE_TOKEN` from `.local/secrets.json`. Enter it only on your own dashboard and OAuth page. Never send it to Dot. Scan the QR code with WeChat and confirm on your phone.
3. Add the dashboard’s MCP URL in [ChatGPT Plugins](https://chatgpt.com/plugins), select OAuth and authorize. Send the dashboard’s subscription instructions to your existing Dot. Wait for an **active subscription with an expiry time**.

**Check your phone.** Send `Reply only with lime-7421` to ClawBot once, using a fresh code. Look for exactly one reply in the same chat containing only your code. [Test follow-ups separately](docs/deploy.en.md#optional-checks).

## Local · Test the inbox

[Run on this computer](https://im-dot.pages.dev/#local) without a Cloudflare account. The default address accepts local connections only. **For replies from a remote Dot, use the [HTTPS startup command](docs/local.md#https) on the first run.** It requires your own stable proxy and an always-on computer.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

Open [127.0.0.1:8787](http://127.0.0.1:8787/) and use the separate `BRIDGE_TOKEN` from `.local/local/secrets.json`. If ClawBot is free to pair, scan the QR code and send one harmless message. Check that **Pending** increases by one. No automatic reply is expected.

## What has worked

[Personal preview · 2026-12-30](docs/acceptance.md) (Chinese). One reply reached the phone after Dot checked a message queued before subscription. For a later message, WeChat’s API accepted the automatic reply within 28 seconds of queueing. Phone delivery of that reply is unconfirmed. Follow-ups and automatic renewal across days remain unverified.

Each message allows one text reply or one original attachment. PNG, JPEG and MP4 up to 3 MiB each have only been tested with local simulations. The bridge cannot send generated files, control your desktop or handle group chats, QQ or DingTalk.

[Data and shutdown](docs/deploy.en.md#data-and-shutdown) · [Report a setup issue or first reply](https://github.com/farmcan/im-dot/issues/new?template=setup.yml) without screenshots or private data.

[MIT](LICENSE) · Based on [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) · [Credits](THIRD_PARTY_NOTICES.md). Independent project, unaffiliated with Tencent or OpenAI.
