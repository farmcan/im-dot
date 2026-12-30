# Run im-dot locally · 本机运行

[English README](../README.md) · [中文首页](../README.zh-CN.md) · [Cloudflare setup](deploy.en.md) · [云端部署](deploy.md)

## Choose before starting · 首次启动前二选一

You’ll need Git, Node.js 22 and npm. The first run saves your address in this project directory. To change it later, keep this directory and clone the project into a new one.

准备好 Git、Node.js 22 和 npm。第一次启动时，im-dot 会把访问地址保存在项目目录里。以后要换地址，请保留这个目录，另找一个新目录重新下载项目。

**Pairing can replace a connected assistant.** Use your own WeChat account with ClawBot and keep only one receiver. If you’ve already paired a Worker, you can explore the local dashboard without scanning again.

**扫码可能替换已连接的助手。** 请用自己的微信，同一个 ClawBot 只用一个服务接收消息。如果已经绑定了 Worker，可以先看看本机管理页，别再扫码。

| Goal · 目标 | First run · 首次启动 |
| --- | --- |
| Test the WeChat inbox on this computer · 测试电脑能否收到微信消息 | [Loopback](#loopback) · No Cloudflare account or Dot needed · 无需 Cloudflare 账号或 Dot |
| Get replies from Dot · 让 Dot 回复 | [HTTPS](#https) · Your own domain, proxy and always-on computer · 自备域名、代理和常开电脑 |

## Loopback

**Inbox test only.** Remote event subscriptions are off. For another port, replace the last command with `npm run local -- --port 8877` on first launch.

**这里只测试能否收到微信消息。** 默认地址仅本机可用，Dot 无法订阅新消息。想换端口，第一次运行时把最后一行换成 `npm run local -- --port 8877`。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run local
```

Open [http://127.0.0.1:8787/](http://127.0.0.1:8787/) on this computer, adjusting the port if needed. [Sign in and pair WeChat](#sign-in), then note the **Pending** count. Send ClawBot one private message with no sensitive information and select **Refresh counts**. **Pending** should go up by one. You won’t get an automatic reply.

在这台电脑上打开上面的地址，改过端口就换成实际端口。[登录并绑定微信](#sign-in)后，记下「待回复」的数字。用绑定的微信给 ClawBot 私发一条不含隐私的消息，再点「刷新记录」。**「待回复」增加一条**，说明电脑收到了消息。这个模式不会自动回复。

## HTTPS

**Start here on the first run if you want Dot to reply.** Make sure your ChatGPT account and workspace allow [custom MCP servers](https://developers.openai.com/plugins/deploy/connect-chatgpt) and [event-triggered tasks](https://developers.openai.com/plugins/build/mcp-events). Set up a reverse proxy with a stable public HTTPS address. Replace `bridge.example.org` with your own hostname, without a path, port or trailing slash. The command won’t configure DNS or create a tunnel.

**想让 Dot 回复，第一次就用这组命令启动。** 先确认 ChatGPT 账号和工作区允许[自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和[事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。准备好有固定公网 HTTPS 地址的反向代理。把 `bridge.example.org` 换成自己控制的域名，不加路径、端口或末尾斜线。命令不会自动配置 DNS 或创建隧道。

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
2. 用自己的**公网 HTTPS 地址**打开管理页，[登录并绑定微信](#sign-in)，再[连接 Dot，试着发条微信](deploy.md#4-授权插件订阅新来信)。事件回调只允许 `connectors.api.openai.com`。电脑和代理需要一直在线。代理服务商会处理经过它的流量。

Local tests cover two MCP versions, client registration across restarts, Host filtering and HTTPS issuer discovery. Pairing on a second machine, phone delivery through a public tunnel and OpenAI Secure MCP Tunnel remain unverified.

本机测试覆盖了两个 MCP 版本、重启后能否保留客户端注册信息、Host 检查和 HTTPS 授权信息。还没试过在另一台电脑上绑定微信、通过公网隧道在手机上收到回复，或使用 OpenAI Secure MCP Tunnel。

## Sign in

**The management token is your dashboard password.** For local use, open `.local/local/secrets.json` in the project directory and find the value of `BRIDGE_TOKEN`. On macOS you can copy it by running `npm run token:copy -- --local` in a second terminal in the same directory. Clear your clipboard afterwards.

**管理令牌就是你的管理页密码。** 在项目目录里打开 `.local/local/secrets.json`，找到 `BRIDGE_TOKEN`，用它后面的值登录。用 Mac 的话，可以另开一个终端，进入同一项目目录，运行 `npm run token:copy -- --local` 复制令牌。用完清空剪贴板。

Enter the token only on your own dashboard and OAuth page. Never share it in chat. If ClawBot is free to pair, scan the QR code with WeChat and confirm on your phone. Even in loopback mode, your computer needs internet access to check WeChat.

只在自己的管理页和 OAuth 授权页输入令牌，别发给 Dot 或其他人。确认 ClawBot 没连着别的助手，再用微信扫码，在手机上确认。即使只在本机测试，电脑也要联网才能接收微信消息。

## Troubleshooting · 排障

| Symptom · 现象 | Action · 操作 |
| --- | --- |
| `Local identity mismatch` | Restart with the original address. Use a fresh checkout for a new address. · 按原地址重启。换地址时使用新目录。 |
| HTTP 403 | Use the configured URL. For HTTPS, check that the proxy preserves Host. · 按配置的地址打开。HTTPS 模式核对代理是否保留原 Host。 |
| Pending increases, no reply · 只有待回复数增加 | Loopback mode only receives messages. For HTTPS, [check authorization and expiry](deploy.en.md#troubleshooting). · 默认的本机模式只接收微信消息。HTTPS 模式请[检查授权和订阅到期时间](deploy.md#没收到回复时)。 |

## Stop · 停止

Ctrl+C stops polling and scheduled cleanup. Restart with the same command. Local SQLite state remains in `.local/local/objects/` without additional application-level encryption. Keep the directory private. Before retiring an instance, check outstanding sends, revoke OAuth if connected and disconnect WeChat on the dashboard. Disconnection clears the bridge’s WeChat data.

按 Ctrl+C 停止接收微信消息和定时清理。要重启，用上次的启动命令。SQLite 数据仍保存在 `.local/local/objects/`，im-dot 没有额外加密，请只让自己访问这个目录。永久停用前，先检查还有哪些回复没发完。若已授权，先撤销 OAuth，再从管理页断开微信。断开会清除 im-dot 保存的微信数据。
