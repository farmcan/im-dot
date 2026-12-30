# Connect an existing ChatGPT Dot to personal WeChat

[English guide](docs/deploy.en.md) · [中文指南](docs/deploy.md) · [How it works](https://im-dot.pages.dev/#architecture)

Use this runbook when someone asks their agent to install [im-dot](https://github.com/farmcan/im-dot). Reply in their language. The goal is one correct reply in the owner's original ClawBot chat. Keep them in control of their accounts, credentials and pairing.

## 1. Check before creating anything

- Confirm the owner has WeChat ClawBot, an existing Dot and a ChatGPT workspace with custom MCP servers and event-triggered tasks. Do not create a replacement assistant.
- Check for an existing im-dot deployment, plugin or active ClawBot pairing. Reuse a working connection and check its subscription. A new scan can replace a working assistant. Never disconnect, reauthorize, overwrite or switch receivers without the owner's explicit choice.
- **Already paired to this service?** Skip section 2 and completed steps in section 3. If authorized, only check the subscription. Renew an expired subscription with the original Dot. If active, go directly to the phone check. If another service is paired or ownership is uncertain, pause before deploying or scanning. A blank new dashboard cannot tell you whether another service is connected.
- **Fresh install only.** Use one new Worker in the owner's account. It needs a workers.dev subdomain and SQLite Durable Objects. Explain [usage charges](https://developers.cloudflare.com/durable-objects/platform/pricing/) before provisioning. Do not change plans or accept new billing without permission.

## 2. Use one installation route

**Browser** — Open [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/farmcan/im-dot) in the owner's session. If you cannot interact with that browser, give them this link and guide them through the form. Verify the source is farmcan/im-dot and the destination is a new repository and new Worker. The owner signs in to Cloudflare and connects their Git provider. Leave the template defaults. Have the owner generate at least 32 random letters and digits in their password manager, save them and enter them directly as the Worker secret `BRIDGE_TOKEN`. After deployment open the production HTTPS address shown by Cloudflare. If the form has no secret field, add `BRIDGE_TOKEN` as a Secret in the same Worker’s Settings → Variables and Secrets and deploy that Worker again. No local checkout is needed.

**Terminal** — If the owner wants CLI setup and you can run an interactive terminal, use Git and Node.js 22 in a new directory. Review the source and run the following commands in order.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npx wrangler whoami
npm run setup
```

If signed out, let the owner complete `npx wrangler login` in their browser. Use the intended account only. The wizard verifies the subdomain and unused name. Check its proposed address before confirming a new deployment. Keep the generated files private. Have the owner use their local password from `.local/secrets.json` on their own sign-in page. On macOS they can run `npm run token:copy`. If a deployment fails, inspect its status before retrying. Never run a second setup just because a check timed out.

Never request a password, token, QR code, PIN or OAuth link in chat. Never log them, commit them or put them in a URL. Do not ask for a Cloudflare API token or a model API key.

## 3. Connect and verify

1. Have the owner sign in at their own Worker, scan the QR code with WeChat if unpaired, and confirm on the phone. Look for **Connected** and a recent poll.
2. Add the dashboard's HTTPS endpoint ending in `/mcp` to [ChatGPT Plugins](https://chatgpt.com/plugins) with OAuth. The owner checks the authorization domain and approves access. Verify **Authorized**.
3. Have the owner send the dashboard's subscription instructions to the original Dot. Check that `message.created` is active and has an expiry. Never widen the callback allowlist to work around a failure.
4. Ask the owner to send the dashboard's fresh test phrase once in ClawBot. Confirm exactly one matching reply on their phone. Never read unrelated chats or resend an uncertain reply. Report deployment, pairing, authorization, subscription and phone receipt separately. If blocked, name the first incomplete step and the [specific fix](docs/deploy.en.md#troubleshooting).

Local-only inbox testing is available in [local mode](docs/local.md). The default local listener cannot connect a remote Dot. Do not start it against an existing cloud binding.
