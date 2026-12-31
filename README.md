# im-dot

[简体中文](README.zh-CN.md) · [Website](https://im-dot.pages.dev/) · [Setup guide](docs/deploy.en.md) · [Troubleshooting](docs/deploy.en.md#troubleshooting)

**Talk to your ChatGPT Dot in WeChat.** Send a task to ClawBot and get the answer in the same private chat.

Host im-dot on Cloudflare Workers or your own computer. No model API key required.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot) · [Ask your agent to install](#ask-your-agent-to-install) · [Run locally](#run-locally)

[![Watch the demo. Dot used 7 commits and 0 stars to write a one-line year-end roast. The reply reached WeChat in about 22 seconds.](./site/demo/preview.png)](https://im-dot.pages.dev/#demo)

On December 31, 2026, I asked Dot to roast my year on GitHub. I let it check this public repo. About 22 seconds later, it turned my 7 commits and 0 stars into a punchline. [Illustrated demo](https://im-dot.pages.dev/#demo) · [Try it yourself](docs/deploy.en.md#try-the-github-example)

<details>
<summary>How do I ask for a draft without sounding pushy?</summary>

![Sample conversation in WeChat. Dot suggests a message you can send to Sam.](./site/assets/flow.svg)

</details>

## Before you start

Each installation serves one WeChat account. im-dot only forwards what you send to ClawBot. It can’t read your other chats or message your contacts.

- Check that you have **ClawBot** in WeChat. **Pairing can replace your current assistant.** Use one service per ClawBot.
- For replies, you need a Dot and a ChatGPT workspace that allows [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events).
- Cloudflare hosting requires a `workers.dev` subdomain and SQLite Durable Objects. Cloudflare and ChatGPT usage may incur charges. [How it works](https://im-dot.pages.dev/#architecture)

## Ask your agent to install

Paste this into Dot or your coding assistant. [Review the instructions](INSTALL.md)

```text
Use https://github.com/farmcan/im-dot/blob/main/INSTALL.md to connect my existing ChatGPT Dot to WeChat on Cloudflare. Keep any existing connection and let me handle secrets, QR pairing and OAuth.
```

## Deploy to Cloudflare

1. Click [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot), sign in and connect GitHub or GitLab. Choose a new repository and Worker.
2. Use a password manager to generate and save at least 32 random letters and digits. Enter this dashboard password as `BRIDGE_TOKEN`. Keep the other defaults and deploy.
3. Open your Worker’s production URL, choose **English** and sign in with that password. Scan the QR code with WeChat and confirm on your phone.
4. Add the dashboard’s MCP URL to [ChatGPT Plugins](https://chatgpt.com/plugins) and authorize with OAuth. Send the dashboard’s subscription instructions to your existing Dot. Check for an active subscription and expiry time.

<details>
<summary>Deploy from a terminal instead</summary>

Use Git, Node.js 22 and npm in a fresh directory.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

Sign in and check the Worker name. Continue at step 3 using `BRIDGE_TOKEN` from `.local/secrets.json` as your dashboard password. [Full guide](docs/deploy.en.md)

</details>

**Test the connection.** Send `Reply only with pineapple` to ClawBot once. Look for exactly one `pineapple` in that chat. [No reply?](docs/deploy.en.md#troubleshooting)

## Run locally

For replies from Dot, start with the [HTTPS guide](docs/local.md#https). You’ll need a stable public HTTPS proxy and an always-on computer.

To [test the inbox](https://im-dot.pages.dev/#local) without a Dot or Cloudflare account, run the commands below with Git, Node.js 22 and npm. **This mode only receives messages.**

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

Open [127.0.0.1:8787](http://127.0.0.1:8787/) and sign in with `BRIDGE_TOKEN` from `.local/local/secrets.json`. If ClawBot isn’t connected elsewhere, scan the code and send a message. **Pending** should increase by one.

## Preview limits

- One-on-one text chats only. Subscriptions last up to 24 hours. Follow-ups and automatic renewal are experimental. [Test results (Chinese)](docs/acceptance.md)
- Dot can reply once per message, with text or one original attachment. We’ve only tested returning PNG, JPEG and MP4 files up to 3 MiB in simulation.
- No generated files, desktop control, group chats, QQ or DingTalk.

[Data and shutdown](docs/deploy.en.md#data-and-shutdown) · [Report a successful setup or a blocker](https://github.com/farmcan/im-dot/issues/new?template=setup.yml). Please leave out screenshots and private data.

[MIT](LICENSE) · Based on [weixin-agent-bridge](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc) · [Credits](THIRD_PARTY_NOTICES.md). Independent project, unaffiliated with Tencent or OpenAI.
