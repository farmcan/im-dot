# From setup to a reply on your phone

[简体中文](deploy.md) · [Overview](../README.md)

**Choose Cloudflare to keep checking WeChat while your computer sleeps.** Once you deploy, pair ClawBot, authorize the ChatGPT plugin and ask Dot to subscribe to new messages. Then send ClawBot a message from your phone.

To try the inbox on your computer, use [loopback mode](local.md#loopback). To get replies from Dot through your computer, start with [HTTPS](local.md#https) in a fresh directory. Keep the computer and proxy online, then continue at step 3.

## 1. Check access

- **WeChat** — Your personal account must support ClawBot. **Pairing can replace a connected assistant.** Use only one receiver per ClawBot.
- **ChatGPT** — Open the Dot you want to connect. Before you deploy, check that your account and workspace allow [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events).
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
3. The wizard checks that the name is available. Verify the address and type the Worker name to confirm. The wizard checks your configuration, deploys the Worker and tests the service. It allows event callbacks only to `connectors.api.openai.com`. Open the dashboard URL printed in the terminal.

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

The `ship` script runs local checks and a dry run, deploys the Worker, then runs read-only checks. ChatGPT can now discover events. Follow steps 3 and 4 below. Expect the first subscription request to fail because callbacks are still disabled.

On the dashboard, check that the request time matches your attempt and that the callback host is exactly `connectors.api.openai.com`. If either differs, stop and check the plugin. Never allow unknown hosts or wildcards. If both match, run these commands in the same terminal, then ask Dot to subscribe again.

```sh
npm run configure -- --origin "$ORIGIN" --callback-host connectors.api.openai.com
npm run ship
```

</details>

## 3. Pair WeChat

Open your deployment URL and choose **English**. The public project website has no sign-in form. **The management token is your dashboard password.** In your project directory, open the file for your setup below and sign in with the value of `BRIDGE_TOKEN`.

| Deployment | Private file | Copy on macOS |
| --- | --- | --- |
| Cloudflare Worker | `.local/secrets.json` | `npm run token:copy` |
| Local HTTPS | `.local/local/secrets.json` | `npm run token:copy -- --local` in a second terminal |

Anyone with the token can control the entire service. Enter it only on your own dashboard and OAuth page. Keep it out of chats, URLs, screenshots and issue reports. Clear the clipboard after use. If your clipboard keeps a history or syncs across devices, type the token manually.

Select **Create QR code**, scan it with your WeChat app and confirm on your phone. If your phone shows a PIN, enter it on the same dashboard. Generate a new QR code if it expires. Wait for **Connected** and a recent timestamp next to **Last checked for messages**. If you reload the page, sign in again.

## 4. Connect your Dot

1. Copy the full MCP URL from the dashboard. In [ChatGPT Plugins](https://chatgpt.com/plugins), choose **+** and **Add custom MCP server**. Use `im-dot` as the name, describe it as your personal WeChat bridge, paste the URL ending in `/mcp` and choose OAuth.
2. Review the permissions and warnings, then create and install the plugin. Make sure the OAuth page is on your domain before entering the management token. Wait for the browser to return to ChatGPT, then check for **Authorized** on the dashboard. Reauthorizing replaces the previous connection and subscription.
3. Expand the subscription step on the dashboard. Send the instructions to the Dot you want to connect and confirm any prompts in ChatGPT. Check the dashboard for **an active subscription and an expiry time**. Subscriptions last up to 24 hours. We haven’t verified automatic renewal. If yours expires, ask Dot to subscribe again.
4. Dot won’t get notifications for messages you sent before subscribing. If you sent any, ask Dot to run `wechat_receive` once without replying. Compare the results with your chat before deciding which messages need replies.

## 5. Test from your phone

1. Close the dashboard. On Cloudflare, you can let your computer sleep. For local HTTPS, keep the computer and proxy running.
2. On your phone, send `Reply only with lime-7421` **once** in your private ClawBot chat.
3. Look for exactly one reply in the same chat. It should say just **lime-7421**. Note how long it took and whether you had to approve anything.

Use a fresh code each time so you can spot the new reply. You can also copy a test message from the dashboard before closing it. Expect only the code in that message.

### Optional checks

- **Try a follow-up.** Send `Remember orange-583. Reply only OK.` Wait for one OK, then ask `What was the code? Reply only with the code.` Look for a single reply saying **orange-583**. This tests whether Dot remembers the previous message.
- **Check for renewal.** At 25 and 49 hours after subscribing, check whether the expiry time has moved forward and try a fresh code each time. Note any manual renewals.
- **Test attachments separately.** Each message allows one text reply or the return of one original attachment. Test a harmless PNG, JPEG or MP4 up to 3 MiB per item. Ask for a description and for the original in separate messages, attaching the sample to each. Check playback on the phone separately from video understanding. Only local simulations have passed. The bridge cannot send generated files.

[See the observed results and sample sizes (Chinese)](acceptance.md).

## Troubleshooting

| What you see | What to do next |
| --- | --- |
| New Worker URL fails | Check the account, Worker name and DNS. Once DNS resolves, run `npm run smoke` to repeat read-only checks before redeploying. |
| No sign-in form or token rejected | Open your own deployment URL. Check the file for your mode in step 3. Reloading the page requires signing in again. |
| **Last checked for messages** is out of date | Confirm pairing on your phone. Check for another receiver. If polling is paused, wait until the time shown and refresh. |
| Authorization stalls | Verify that the server URL ends in `/mcp` and the OAuth page is on your domain. Keep WeChat paired. Reconnect the plugin and ask Dot to subscribe again. |
| Authorized, no active subscription | Send the dashboard instructions to Dot and review ChatGPT prompts. Check the expiry time. If the callback host differs from `connectors.api.openai.com`, stop and verify the plugin. |
| Pending messages or failed events | Check for approval prompts and an active subscription. Ask Dot to inspect `wechat_receive` once without replying. Compare the queue with your chat, especially for messages sent before subscribing. |
| Sending or Unknown | Check the original chat. Wait for sending to finish. If the outcome is unknown, do not resend. |
| API accepted, no phone reply | This counts all replies WeChat has accepted. It can’t tell you whether a reply reached your phone. Check the same ClawBot chat for your exact code before doing anything else. |
| Update failed | Record the version and a redacted error. Consider [rolling back](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) only if storage is compatible. Recheck pairing and subscriptions. Code rollback cannot recover deleted messages. |

## Data and shutdown

Pending text, reply context and attachment references are stored in your Cloudflare account or in local SQLite, without additional application-level encryption. Event payloads contain only a message ID. Dot uses authorized tools to read the message and requested attachments. After a send is accepted or marked unknown, the bridge clears the body, context and references, retaining a deduplication record and a reply digest. Pending items become unavailable after 24 hours. The scheduled task removes them before polling, even if polling fails. Physical deletion can be delayed when the service is offline.

Before retiring the service, review outstanding replies. Under **Manage connections**, revoke OAuth and then disconnect WeChat. Revoking OAuth alone leaves polling active. Disconnection clears WeChat data from the bridge. Verify the binding and subscription are gone, then review permissions in WeChat and ChatGPT. Signing out only ends the dashboard session.
