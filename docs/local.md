# Run im-dot locally · 本机运行

[English README](../README.md) · [中文首页](../README.zh-CN.md) · [Cloudflare setup](deploy.en.md) · [云端部署](deploy.md)

## Choose before starting · 首次启动前二选一

Use Git, Node.js 22 and npm. The first run saves the origin in this checkout. To change the address later, keep the original directory intact and use a fresh checkout. **Pairing can replace an existing assistant.** Use your own WeChat with ClawBot, with only one receiver. If a Worker is already paired, try the dashboard without scanning.

准备 Git、Node.js 22 和 npm。首次启动会把访问地址固定在当前目录。换地址请保留原目录，用新目录重新开始。**扫码可能替换已有助手。** 本人微信要能使用 ClawBot，同一绑定只留一个接收端。已绑定 Worker 时可以先看本机管理页，别再扫码。

| Goal · 目标 | First run · 首次启动 |
| --- | --- |
| Test the WeChat inbox on this computer · 在本机测试微信收信 | [Loopback](#loopback) · No Cloudflare account or Dot needed · 无需 Cloudflare 账号或 Dot |
| Get replies from a remote Dot · 让远端 Dot 回复 | [HTTPS](#https) · Your own domain, proxy and always-on machine · 自备域名、代理和常开电脑 |

## Loopback

**Inbox test only.** Remote event subscriptions are off. For another port, replace the last command with `npm run local -- --port 8877` on first launch.

**仅测试收信。** 回环模式关闭远端事件订阅。要换端口，在首次运行时将最后一行换成 `npm run local -- --port 8877`。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

Open [http://127.0.0.1:8787/](http://127.0.0.1:8787/) on this machine, adjusting the port if needed. [Sign in](#sign-in) and note **Pending**. From the paired account send one harmless message to ClawBot and refresh the counts. An increase of one confirms receipt. No automatic reply is expected.

用这台电脑打开上面的本机地址，改过端口就替换为实际值。[登录并绑定](#sign-in)后记下**待回复**数。用绑定的微信给 ClawBot 发一条无隐私的消息，刷新记录，待回复增加一条即验证了收信。此模式不会自动回复。

## HTTPS

**Use this block on the first run** if you want your existing Dot to reply. Check that your workspace allows [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events). Set up a stable public HTTPS proxy first. Replace `bridge.example.org` with your own hostname, without a path, port or trailing slash. The command does not create DNS or a tunnel.

**需要原 Dot 回复时，第一次就运行这组命令。** 先确认工作区允许[自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和[事件触发任务](https://developers.openai.com/plugins/build/mcp-events)，并准备好固定的公网 HTTPS 反向代理。将 `bridge.example.org` 换成自己控制的域名，不加路径、端口或末尾斜线。命令不会自动创建 DNS 或隧道。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local -- --origin https://bridge.example.org
```

### Connect your proxy and Dot

1. Point the exact hostname at `http://127.0.0.1:8787` through a reverse proxy or [named Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/). Forward GET and POST. Preserve Host, Origin, Cookie, Authorization and MCP headers. Disable caching and sensitive logs. Expose only the application port through the proxy. Keep Miniflare’s internal ports private.
2. Open your **public HTTPS address**. [Sign in](#sign-in), then [connect Dot and test a reply](deploy.en.md#4-connect-your-dot). Only `connectors.api.openai.com` is allowed for event callbacks. Keep the proxy and computer online. The proxy provider handles traffic passing through it.

### 配置代理并连接 Dot

1. 用反向代理或[具名 Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/) 将指定域名转到 `http://127.0.0.1:8787`。转发 GET 和 POST，保留 Host、Origin、Cookie、Authorization 与 MCP 请求头。关闭缓存和敏感日志。只通过代理转发应用端口，勿公开 Miniflare 内部端口。
2. 从自己的**公网 HTTPS 地址**打开管理页，[登录并绑定](#sign-in)，再[连接 Dot 并确认实收](deploy.md#4-授权插件订阅新来信)。事件回调只允许 `connectors.api.openai.com`。电脑和代理需要一直在线，代理商会处理经它转发的流量。

Local tests cover two MCP versions, client registration across restarts, Host filtering and HTTPS issuer discovery. Pairing on a second machine, phone delivery through a public tunnel and OpenAI Secure MCP Tunnel remain unverified.

本地已测两个 MCP 版本、重启后客户端注册保留、Host 检查和 HTTPS 授权元数据。第二台机器实绑、经公网隧道的手机实收和 OpenAI Secure MCP Tunnel 仍未验证。

## Sign in

Use the local `BRIDGE_TOKEN` in `.local/local/secrets.json`. On macOS, run `npm run token:copy -- --local` in a second terminal in the same checkout. Clear the clipboard afterwards. Enter the token only on your own dashboard and OAuth page. Never put it in chat. If ClawBot is available, scan the QR code and confirm on your phone. Polling contacts WeChat even in loopback mode.

本机令牌是 `.local/local/secrets.json` 中的 `BRIDGE_TOKEN`。macOS 可在另一终端进入同一项目目录，执行 `npm run token:copy -- --local`，用完清空剪贴板。只在自己的管理页和 OAuth 授权页输入，勿发进聊天。ClawBot 空闲时可扫码并在手机确认。回环模式也要联网访问微信才能收信。

## Troubleshooting · 排障

| Symptom · 现象 | Action · 操作 |
| --- | --- |
| `Local identity mismatch` | Restart with the original address. Use a fresh checkout for a new address. · 按原地址重启。换地址时使用新目录。 |
| HTTP 403 | Use the configured URL. For HTTPS, check that the proxy preserves Host. · 按配置的地址打开。HTTPS 模式核对代理是否保留原 Host。 |
| Pending increases, no reply · 只有待回复数增加 | Loopback stops here. For HTTPS, [check authorization and expiry](deploy.en.md#troubleshooting). · 回环测试到此结束。HTTPS 模式请[检查授权和到期时间](deploy.md#没收到回复时)。 |

## Stop · 停止

Ctrl+C stops polling and scheduled cleanup. Restart with the same command. Local SQLite state remains in `.local/local/objects/` without additional application-level encryption. Keep the directory private. Before retiring an instance, check outstanding sends, revoke OAuth if connected and disconnect WeChat on the dashboard. Disconnection clears the bridge’s WeChat data.

按 Ctrl+C 停止轮询和定时清理。用原命令重启。SQLite 状态保存在 `.local/local/objects/`，未做应用层静态加密，请妥善保管私有目录。永久停用前先核对未完成的发送，若已授权则撤销 OAuth，再从管理页断开微信。断开会清除服务内的微信数据。
