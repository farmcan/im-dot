# Run im-dot locally · 本地运行

[English README](../README.md) · [中文版](../README.zh-CN.md) · [Cloudflare](deploy.en.md)

A local machine can host the same WeChat inbox and MCP tools. No Cloudflare account is needed for loopback. Only one receiver should poll a ClawBot binding. **If your Worker is already paired, try the local dashboard without scanning another QR code.** Pairing again may replace your working connection.

本机可以运行同一套微信收件箱和 MCP 工具。仅在本机使用时无需 Cloudflare 账号。已有云端微信绑定时，先只试管理页。**同一绑定只保留一个接收端，再次扫码可能会替换现在的助手。**

## 1. Choose an address first · 先选地址

Run these commands in a clean checkout with Git, Node.js 22 and npm. Use a separate checkout for each mode. The first start pins the exact origin, including port, to the local identity. Changing it later will stop startup. Keep the original directory intact.

先准备 Git、Node.js 22 和 npm。每种运行方式用单独的目录。首次启动会固定访问地址和端口。要换地址，请保留原目录并在新的目录运行。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

- **Loopback** — Open [127.0.0.1:8787](http://127.0.0.1:8787/). Only the machine itself can connect. Remote subscriptions are off. To use a different port on first start, run `npm run local -- --port 8877`.
- **本机试用** — 打开上面的本机地址，默认只允许本机访问。可验证登录、扫码、收件和本机 MCP 工具。云端 Dot 无法直接连接回环地址。
- **HTTPS hosting** — For the remote Dot workflow use the command in section 3 **instead of** the first `npm run local`. You need a stable, controlled HTTPS reverse proxy. Leave the computer and proxy online. [Cloudflare Workers](deploy.en.md) can keep running while the machine sleeps.
- **本机托管给 Dot** — 如果要让云端 Dot 接收来信事件，第一次就用第 3 节命令启动。电脑、网络和反向代理需一直在线。想合上电脑后继续用，请选 [Cloudflare](deploy.md)。

## 2. Sign in and check · 登录与核对

Use the local `BRIDGE_TOKEN` from `.local/local/secrets.json`. On macOS use a second terminal to run `npm run token:copy -- --local`. Clear the clipboard afterwards. Never paste the token into chat. To test receiving, pair one available ClawBot, send a harmless private message from its owner and check that the pending count increases. Pairing contacts WeChat. A local message queue alone cannot answer messages.

本机专用令牌保存在 `.local/local/secrets.json`，与云端令牌分开。macOS 可在另一终端执行 `npm run token:copy -- --local`，粘贴到自己的管理页后清空剪贴板。仅在有空闲 ClawBot 时扫码，从本人微信发一条无隐私的私聊并核对待回复数。收件仍需访问微信网络，还需连接助手才能生成回复。

## 3. Optional HTTPS host · 自选固定域名

```sh
npm run local -- --origin https://bridge.example.org
```

Replace the example with a domain you control. Route that exact HTTPS hostname to `http://127.0.0.1:8787`. Preserve the original Host, Origin, Cookie, Authorization and MCP headers. Forward GET and POST without caching or body logging. Keep the internal Miniflare ports private. Use a dedicated reverse proxy or a [named Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/). This command creates neither DNS nor a tunnel. Open the public HTTPS URL and follow [the plugin steps](deploy.en.md#4-connect-your-dot). Only the configured event host is allowed.

把示例替换成自己的固定域名，用反向代理或具名 Cloudflare Tunnel 把这个 HTTPS 域名转到 `http://127.0.0.1:8787`。保留原 Host、Origin、Cookie、Authorization 和 MCP 请求头，关闭缓存和敏感日志。只转发应用端口，不公开开发端口。命令不会自动创建 DNS 或隧道。从自己的 HTTPS 地址进入管理页，再按[云端指南](deploy.md)授权并订阅。代理商会处理经它转发的流量。

Tested locally with both MCP protocol versions, restart persistence, host filtering and HTTPS issuer discovery. Live pairing on a second machine and Dot delivery through a public tunnel remain unverified. See [OpenAI connection options](https://developers.openai.com/plugins/deploy/connect-chatgpt) for workspace-specific tunnel support.

本地实测覆盖两个 MCP 版本、重启后授权注册持久化、Host 检查和 HTTPS 元数据。第二台机器的微信实绑、隧道后的 Dot 实收尚未验证。本项目尚未验证 OpenAI 的 Secure MCP Tunnel。

## 4. Stop · 停止

Ctrl+C stops polling. Local SQLite state remains in `.local/local/objects/` without additional app-level encryption. Use the dashboard to revoke OAuth and disconnect WeChat before retiring an instance. Keep the entire directory private. An offline machine cannot perform scheduled cleanup.

按 Ctrl+C 停止轮询。重启使用同一命令。状态保存在本机 SQLite，未做应用层静态加密。离线时定时清理也停止。停用前在管理页撤销授权、断开微信，妥善保管或清理私有目录。
