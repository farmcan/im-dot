# From setup to a reply on your phone

[简体中文](deploy.md) · [Overview](../README.md)

Use one deployment per person. WeChat pairing, ChatGPT authorization and the Dot subscription are separate steps. **Check delivery in the original ClawBot chat on your phone.**

To try the dashboard, real WeChat polling and API checks locally, run `npm run local` after `npm ci`. Use the local token in `.local/local/secrets.json`. On macOS, copy it from a second terminal with `npm run token:copy -- --local`. See [local setup](local.md). Cloud-hosted Dot needs a stable public HTTPS endpoint to reach the bridge.

## 1. Check access

- **WeChat** — Your personal account must support ClawBot. Pairing can replace another assistant. Run only one receiver for this binding.
- **ChatGPT** — Open your existing Dot. Check that your account and workspace allow [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [MCP Events](https://developers.openai.com/plugins/build/mcp-events) before deploying.
- **Cloudflare** — You'll need a [`workers.dev` subdomain](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/), Workers and SQLite Durable Objects. Polling consumes resources even when idle. Review [Cloudflare pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and your ChatGPT usage limits.
- **Computer** — Have Git, Node.js and npm ready. Tested on macOS with Node.js 22.21.1.

## 2. Deploy to your account

If you already have the source, start at `npm ci` in the project directory.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

Run setup in an interactive terminal. If prompted, run `npx wrangler login`, then restart setup. For multiple accounts, use `npx wrangler whoami` and set `CLOUDFLARE_ACCOUNT_ID` to the intended account ID.

Press Enter to accept the address suggested for your account, or enter a new root URL such as `https://im-dot.your-subdomain.workers.dev`. Use your actual subdomain and an unused Worker name. Leave off `/mcp`. Setup checks the account, subdomain and name. Type the Worker name to confirm. The wizard runs checks, deploys and probes the service. It allows only `connectors.api.openai.com` for event callbacks.

Back up `.local/wrangler.jsonc` and `.local/secrets.json` privately as a pair. If either file is missing, restore the pair. For updates, verify the original account and target before running `npm run ship`. Setup is for new Workers only.

<details>
<summary>Manual deployment with callbacks disabled at first</summary>

After `npm ci`, replace the sample address below. Check the account, subdomain and unused name yourself. These commands skip the wizard's ownership and name checks.

```sh
npx wrangler whoami
ORIGIN=https://im-dot.your-subdomain.workers.dev
npm run configure -- --origin "$ORIGIN"
npm run ship
```

This enables event discovery. Complete steps 3 and 4 below. The first subscription request will be denied. Check the dashboard for the time of your own request and an exact hostname match to `connectors.api.openai.com`. If either differs, stop and check the plugin. Otherwise run these in the same terminal, then ask Dot to subscribe again.

```sh
npm run configure -- --origin "$ORIGIN" --callback-host connectors.api.openai.com
npm run ship
```

</details>

## 3. Pair WeChat

Open your Worker URL. Choose English if needed. Sign in with the value of `BRIDGE_TOKEN` in `.local/secrets.json`. On macOS, `npm run token:copy` replaces your clipboard contents. Clear it after use or type the token manually if your clipboard syncs. **The token controls the entire service.** Only enter it on your own dashboard and OAuth page. Keep it out of chats, URLs, screenshots and issue reports.

Generate a QR code and scan it with your own WeChat. Confirm on your phone. If a PIN appears, enter it on the original dashboard. Generate a new QR code if it expires. Look for a connected account and a recent successful poll. Reloading the page requires signing in again.

## 4. Connect your Dot

1. Copy the full MCP URL from the dashboard. In [ChatGPT Plugins](https://chatgpt.com/plugins), choose **+** and **Add custom MCP server**. Use `im-dot` as the name, describe it as your personal WeChat bridge, paste the URL ending in `/mcp` and choose OAuth.
2. Review permissions, create and install the plugin. Check your Worker domain before entering the management token. Wait for the browser to return to ChatGPT and the dashboard to show authorization. Reauthorizing replaces the previous connection and subscription.
3. Copy the subscription instructions into your existing Dot conversation. Confirm prompts in ChatGPT. Look for an active subscription and an expiry time. Subscriptions last up to 24 hours. Automatic renewal is unverified. If yours expires, ask Dot to subscribe again.
4. Earlier messages do not trigger new events. If you sent any before subscribing, ask Dot to check `wechat_receive` once. Compare the queue with your phone before requesting replies.

## 5. Test from your phone

Note the random code shown on the dashboard. Close the page and let the computer sleep. Use the same ClawBot chat for both messages.

1. Send “Remember the code lime-742. Reply only OK.” Substitute your own code and wait for one OK.
2. Ask “What was the code? Reply with just the code.” Check that the correct code appears exactly once. Record any manual approvals separately.

Each message permits one text reply or the return of one original attachment. Try harmless PNG, JPEG or MP4 samples up to 3 MiB each. Check playback on your phone separately from asking Dot about the video. Sending newly generated files is unsupported. See the [test log in Chinese](acceptance.md).

## Troubleshooting

| What you see | What to check |
| --- | --- |
| The new URL fails | Verify the account, Worker name and DNS. Once DNS resolves, run `npm run smoke` to repeat read-only probes |
| Polling has stopped | Confirm pairing on your phone, send a direct message from the paired account and check for another receiver |
| Authorization stalls | Check the MCP URL and your domain. Reconnect the plugin, keep the WeChat binding and resubscribe |
| Replies are pending | Check the expiry time, failed event count and any ChatGPT prompts. Ask Dot to inspect `wechat_receive` |
| Sending, unknown or accepted | Check the original chat. API acceptance alone cannot confirm delivery. Avoid resending when the result is unknown |
| A code update failed | Record the version and a redacted error. Consider [rolling back](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) only if storage is compatible. Recheck pairing and subscriptions. Code rollback cannot recover deleted messages |

## Data and shutdown

Your Cloudflare account stores pending text, reply context and attachment references without additional application-level encryption. Event payloads contain only a message ID. Dot uses authorized tools to read the message and requested attachments. After a successful reply the bridge clears the body and references, retaining a deduplication record. Pending items become unavailable after 24 hours. The scheduled task removes them before polling, even if polling fails. Physical deletion can be delayed when the service is offline.

To stop, revoke OAuth on the dashboard, then disconnect WeChat. Revoking OAuth alone leaves polling active. Disconnection clears WeChat data from the bridge, so check outstanding replies first. Verify the binding and subscription are gone, then review permissions in WeChat and ChatGPT. Signing out only ends the dashboard session.
