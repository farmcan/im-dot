# 从部署到微信收到第一条回复

[English](deploy.en.md) · [返回首页](../README.zh-CN.md)

每人部署一套。需要完成微信绑定、ChatGPT 授权和 Dot 订阅三步。**以本人手机在原 ClawBot 私聊收到回复为准。**

如只想在本机打开管理页、轮询真实微信来信和验证 API，请在 `npm ci` 后改用 `npm run local`。登录时使用 `.local/local/secrets.json` 中的本地令牌，macOS 可在另一终端运行 `npm run token:copy -- --local`。详见[本地试跑](local.md)。云端 Dot 仍需稳定的公网 HTTPS 入口。

## 1. 准备账号

- **微信**　确认本人能使用 ClawBot。绑定可能替换已有助手。不要让两个服务同时轮询同一绑定。
- **ChatGPT**　打开原 Dot。确认账号和工作区允许[添加自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和 [MCP 事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。没有相应权限时先解决权限问题，再部署。
- **Cloudflare**　准备好 [`workers.dev` 子域](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)及 Workers 和 SQLite Durable Objects 权限。选择一个未使用的 Worker 名称。仅用标准的 HTTPS 根地址。绑定后即使没有来信也会持续轮询。先了解 [Cloudflare 计费](https://developers.cloudflare.com/durable-objects/platform/pricing/)和自己的 ChatGPT 用量限制。
- **安装环境**　需要 Git、Node.js 和 npm。测试环境是 macOS、Node.js 22.21.1。手机用来扫码和核对实收。

## 2. 部署到自己的 Cloudflare

已有源码时，在项目根目录从 `npm ci` 开始。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

请在交互终端运行向导。向导会识别账号子域。回车接受建议地址，或填写新的完整地址，例如 `https://im-dot.your-subdomain.workers.dev`。换成你的实际子域和空闲名称，末尾不要加 `/mcp`。需要登录 Cloudflare 时运行 `npx wrangler login`，用 `npx wrangler whoami` 核对账号。登录后重新运行向导。多个账号时用环境变量 `CLOUDFLARE_ACCOUNT_ID` 指定目标账号 ID。向导会检查子域归属和名称是否空闲。输入 Worker 名称确认后，向导会预检、部署并探测服务。默认仅允许 ChatGPT 回调主机 `connectors.api.openai.com`。

请私密备份 `.local/wrangler.jsonc` 和 `.local/secrets.json`。重复配置会保留原密钥。只剩一个文件或目标不同时，先找回原配置。向导只用于新部署。更新时核对原账号、目标和配置，再运行 `npm run ship`。

<details>
<summary>想先核对回调主机，或需要分步部署</summary>

首次安装可在 `npm ci` 后改用以下命令。手动步骤会跳过向导的目标校验，请自行核对账号、子域和名称是否空闲，把示例地址换成实际值。

```sh
npx wrangler whoami
ORIGIN=https://im-dot.your-subdomain.workers.dev
npm run configure -- --origin "$ORIGIN"
npm run ship
```

`ship` 执行本地检查、部署预检、发布和只读探测。此路径首次仅开启事件发现。先完成下文的扫码、授权和订阅请求。首次订阅会被拒绝。在管理页核对请求时间确属自己刚发起的请求，且回调主机完全等于 `connectors.api.openai.com`，再在原终端执行下列命令。

```sh
npm run configure -- --origin "$ORIGIN" --callback-host connectors.api.openai.com
npm run ship
```

让原 Dot 再订阅一次。若主机不同，暂停并检查插件来源，勿放行陌生主机或添加通配符。

</details>

## 3. 用微信扫码

打开自己部署的根地址。登录时输入本机 `.local/secrets.json` 中 `BRIDGE_TOKEN` 的值。macOS 可执行 `npm run token:copy`，会替换剪贴板内容。在开启剪贴板历史或跨设备同步的环境中，建议手动输入。**令牌可管理整个服务，只在自己的管理页和 OAuth 授权页使用。** 勿放进聊天、网址、截图或问题报告。

生成绑定二维码，用本人微信扫码并在手机确认。如手机显示数字验证码，回到原管理页输入。二维码过期时重新生成。看到已绑定并出现最近一次成功收信检查后，继续授权。刷新整页需重新登录。

## 4. 授权插件，订阅新来信

1. 复制管理页显示的完整 MCP 地址。在 [ChatGPT 插件](https://chatgpt.com/plugins)点加号，选择添加自定义 MCP 服务器。名称填 `im-dot`，描述填「本人微信 ClawBot 私聊」。连接地址以 `/mcp` 结尾，认证选 OAuth。
2. 核对权限和风险提示，创建并安装插件。确认浏览器正在访问自己的 Worker，再输入管理令牌。等浏览器跳回 ChatGPT，管理页显示已授权。重新授权会替换原连接和订阅。
3. 复制管理页的订阅指令，发给原来的 Dot，按 ChatGPT 提示确认。管理页应显示订阅有效及到期时间。订阅最长 24 小时，自动续订尚未验证。到期后先检查状态，必要时让原 Dot 重新订阅。
4. 如果扫码后已经发过消息，先让 Dot 用 `wechat_receive` 查一次待回复队列。订阅生效前的来信不会自动补发事件。核对手机再决定是否回复。

## 5. 在手机上验收

记下页面提供的随机代号，关闭管理页，让电脑休眠。用同一个微信给刚绑定的 ClawBot 发两条消息。

1. 先发「记住代号青柠 742，只回收到」。把示例换成自己的随机代号，等手机收到一次「收到」。
2. 再发「刚才的代号是什么？只回代号」。核对手机恰好收到一次正确代号。若要手动批准工具调用，请单独记为需要人工确认。

每条来信只能回复一次文字或回传其中一件原附件。PNG、JPEG 和 MP4 每件最多 3 MiB。请分开发送无隐私的测试图片和短片。手机收到原片、能播放、Dot 能理解画面需要分别核对。新生成的文件无法通过此桥发送。更多测试见[验收记录](acceptance.md)。

## 没收到回复时

| 现象 | 下一步 |
| --- | --- |
| 新部署地址打不开 | 检查 Cloudflare 账号、Worker 名称和域名解析。域名生效后运行 `npm run smoke` 重新探测，先不要重复部署 |
| 已扫码，收信时间不更新 | 检查手机是否确认、是否为扫码本人的私聊、是否另有助手使用同一绑定 |
| 授权页停住 | 确认地址含 `/mcp`，授权页面属于自己。回插件页重连，保留微信绑定，成功后重新订阅 |
| 有待回复消息 | 检查订阅到期时间、投递失败数及 Dot 的授权提示。先让 Dot 用 `wechat_receive` 查看积压 |
| 发送中、结果不明或接口已受理 | 核对手机原会话。接口受理不能证明手机已显示。结果不明时不要重发 |
| 代码更新后异常 | 记录版本和脱敏错误。仅在存储兼容时考虑[回滚 Worker](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)，再核对绑定与订阅。回滚代码无法恢复已清除的消息 |

## 数据和停用

待处理的正文、微信上下文及附件引用保存在本人的 Cloudflare 账号内，未做应用层静态加密。事件只携带消息 ID，Dot 通过授权工具读取消息及所需附件。成功提交回复后清除正文与引用，保留去重记录。待处理项达到 24 小时后禁止读写，每次定时任务在轮询前清理。服务停止时物理删除可能延后。详见[数据流与例外](architecture.md)。

停用时在管理页先撤销 OAuth，再断开微信绑定。仅撤销 OAuth 会继续轮询微信。断开绑定会清除桥内微信数据，操作前先核对未完成的回复。确认管理页已无绑定和订阅，再分别检查微信与 ChatGPT 的授权列表。退出管理页只结束当前页面的登录状态。
