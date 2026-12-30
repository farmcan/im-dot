# From setup to a reply on your phone

[简体中文](deploy.md) · [Overview](../README.md)

**On Cloudflare, the Worker can check WeChat while your computer sleeps.** Pair WeChat, authorize ChatGPT, then ask your existing Dot to subscribe. Check the result in the original ClawBot chat on your phone.

For a local inbox test, follow [Loopback](local.md#loopback). To host the service on your computer for a remote Dot, start with [HTTPS](local.md#https) in a fresh directory and keep that computer awake. Come back at step 3 with the **local** token.

## 1. Check access

- **WeChat** — Your personal account must support ClawBot. Pairing can replace another assistant. Run only one receiver for this binding.
- **ChatGPT** — Open your existing Dot. Check that your account and workspace allow [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [MCP Events](https://developers.openai.com/plugins/build/mcp-events) before deploying.
- **Cloudflare** — You'll need a [`workers.dev` subdomain](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/), Workers and SQLite Durable Objects. Polling consumes resources even when idle. Review [Cloudflare pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and your ChatGPT usage limits.
- **Computer** — Have Git, Node.js 22 and npm ready. Tested on macOS with Node.js 22.21.1.

## 2. Deploy to your account

If you already have the source, start at `npm ci` in the project directory.

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. Use an interactive terminal. If prompted, run `npx wrangler login`, then `npm run setup` again. For multiple accounts, identify yours with `npx wrangler whoami` and set `CLOUDFLARE_ACCOUNT_ID` before restarting the wizard.
2. Check the account. Press Enter for the suggested address, or enter an unused Worker name or full root URL like `https://im-dot.your-subdomain.workers.dev`. Use your actual subdomain. Leave off `/mcp`.
3. Check the address and type the Worker name to confirm. The wizard verifies availability, runs checks, deploys and probes the service. It allows event callbacks only to `connectors.api.openai.com`. Open the URL it prints.

**Keep the deployment files together.** Back up `.local/wrangler.jsonc` and `.local/secrets.json` privately. If either is missing, restore the pair. The wizard creates a new Worker. To update an existing one, verify the original account, address and configuration before running `npm run ship`.

<details>
<summary>Manual deployment with callbacks disabled at first</summary>

After `npm ci`, replace the sample address below. Check the account, subdomain and unused name yourself. These commands skip the wizard's ownership and name checks.

```sh
npx wrangler whoami
ORIGIN=https://im-dot.your-subdomain.workers.dev
npm run configure -- --origin "$ORIGIN"
npm run ship
```

The `ship` script runs local checks, a deployment dry run, the deployment and read-only probes. This configuration enables event discovery. Complete steps 3 and 4 below. The first subscription request will be denied. Check the dashboard for the time of your own request and an exact hostname match to `connectors.api.openai.com`. If either differs, stop and check the plugin. Otherwise run these in the same terminal, then ask Dot to subscribe again.

```sh
npm run configure -- --origin "$ORIGIN" --callback-host connectors.api.openai.com
npm run ship
```

</details>

## 3. Pair WeChat

Open your deployment URL and choose **English**. The public project website has no sign-in form. Use the `BRIDGE_TOKEN` value for this deployment.

| Deployment | Private file | Copy on macOS |
| --- | --- | --- |
| Cloudflare Worker | `.local/secrets.json` | `npm run token:copy` |
| Local HTTPS | `.local/local/secrets.json` | `npm run token:copy -- --local` in a second terminal |

**The token controls the entire service.** Enter it only on your own dashboard and OAuth page. Keep it out of chats, URLs, screenshots and issue reports. Clear the clipboard after use or type it manually if your clipboard syncs.

Generate a QR code and scan it with your own WeChat. Confirm on your phone. If a PIN appears, enter it on the original dashboard. Generate a new QR code if it expires. Look for a connected account and a recent successful poll. Reloading the page requires signing in again.

## 4. Connect your Dot

1. Copy the full MCP URL from the dashboard. In [ChatGPT Plugins](https://chatgpt.com/plugins), choose **+** and **Add custom MCP server**. Use `im-dot` as the name, describe it as your personal WeChat bridge, paste the URL ending in `/mcp` and choose OAuth.
2. Review permissions, create and install the plugin. Check your own domain before entering the management token. Wait for the browser to return to ChatGPT and the dashboard to show authorization. Reauthorizing replaces the previous connection and subscription.
3. Expand the subscription step and copy its instructions into your existing Dot conversation. Confirm prompts in ChatGPT. Look for an active subscription and an expiry time. Subscriptions last up to 24 hours. Automatic renewal is unverified. If yours expires, ask Dot to subscribe again.
4. Earlier messages do not trigger new events. If you sent any before subscribing, ask Dot to check `wechat_receive` once. Compare the queue with your phone before requesting replies.

## 5. Test from your phone

Copy the test message from the dashboard or choose a new random code. Close the dashboard. For Cloudflare, you can let the computer sleep. For local HTTPS, keep the computer and proxy running.

Send `Reply only with lime-7421` **once** in your ClawBot chat, substituting your code. Check that exactly one reply arrives in the same chat on your phone, containing only the code you sent. Note the elapsed time and any manual approval. The **API accepted** counter alone cannot verify delivery.

### Optional checks

- **Test a follow-up with another code.** Send `Remember orange-583. Reply only OK.` After one OK, ask `What was the code? Reply only with the code.` Check for one correct reply. The first phone test alone cannot establish that Dot remembers the previous turn.
- **Check for renewal.** Each subscription lasts up to 24 hours. At hours 25 and 49, look for a later expiry time and use a fresh code each time. Record manual renewals separately. Automatic renewal across days is unverified.
- **Test attachments separately.** Each message allows one text reply or the return of one original attachment. Test a harmless PNG, JPEG or MP4 up to 3 MiB per item. Ask for a description and for the original in separate messages, attaching the sample to each. Check playback on the phone separately from video understanding. Only local simulations have passed. The bridge cannot send generated files.

[See the observed results and sample sizes (Chinese)](acceptance.md).

## Troubleshooting

| What you see | What to do next |
| --- | --- |
| New Worker URL fails | Check the account, Worker name and DNS. Once DNS resolves, run `npm run smoke` to repeat read-only checks before redeploying. |
| No sign-in form or token rejected | Open your own deployment URL. Check the file for your mode in step 3. Reloading the page requires signing in again. |
| No recent successful poll | Confirm pairing on your phone. Check for another receiver. If polling is paused, wait until the time shown and refresh. |
| Authorization stalls | Verify that the server URL ends in `/mcp` and the OAuth page is on your domain. Keep WeChat paired. Reconnect the plugin and ask Dot to subscribe again. |
| Authorized, no active subscription | Send the dashboard instructions to your existing Dot and review ChatGPT prompts. Check the expiry time. If the callback host differs from `connectors.api.openai.com`, stop and verify the plugin. |
| Pending messages or failed events | Check for approval prompts and an active subscription. Ask Dot to inspect `wechat_receive` once without replying. Compare the queue with your chat, especially for messages sent before subscribing. |
| Sending or Unknown | Check the original chat. Wait for sending to finish. If the outcome is unknown, do not resend. |
| API accepted, no phone reply | The counter is cumulative. Check the same ClawBot chat for your exact code. Record delivery as unconfirmed if it is missing. |
| Update failed | Record the version and a redacted error. Consider [rolling back](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) only if storage is compatible. Recheck pairing and subscriptions. Code rollback cannot recover deleted messages. |

## Data and shutdown

Pending text, reply context and attachment references are stored in your Cloudflare account or in local SQLite, without additional application-level encryption. Event payloads contain only a message ID. Dot uses authorized tools to read the message and requested attachments. After a send is accepted or marked unknown, the bridge clears the body, context and references, retaining a deduplication record and a reply digest. Pending items become unavailable after 24 hours. The scheduled task removes them before polling, even if polling fails. Physical deletion can be delayed when the service is offline.

Before retiring the service, review outstanding replies. Under **Manage connections**, revoke OAuth and then disconnect WeChat. Revoking OAuth alone leaves polling active. Disconnection clears WeChat data from the bridge. Verify the binding and subscription are gone, then review permissions in WeChat and ChatGPT. Signing out only ends the dashboard session.
