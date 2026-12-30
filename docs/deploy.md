# 从部署到微信收到第一条回复

[English](deploy.en.md) · [返回首页](../README.zh-CN.md)

**希望电脑休眠时也能收信，选 Cloudflare。** 先绑定微信，再授权 ChatGPT，最后让原 Dot 订阅新消息。请在手机的原 ClawBot 私聊里核对回复。

只想在本机测试收信，按[回环模式](local.md#loopback)操作。想用自己的电脑托管并连接远端 Dot，请在新目录从 [HTTPS 模式](local.md#https)开始，保持电脑在线，再用**本机令牌**从第 3 步接着操作。

## 1. 准备账号

- **微信**　确认本人能使用 ClawBot。绑定可能替换已有助手。不要让两个服务同时轮询同一绑定。
- **ChatGPT**　打开原 Dot。确认账号和工作区允许[添加自定义 MCP 服务器](https://developers.openai.com/plugins/deploy/connect-chatgpt)和 [MCP 事件触发任务](https://developers.openai.com/plugins/build/mcp-events)。没有相应权限时先解决权限问题，再部署。
- **Cloudflare**　准备好 [`workers.dev` 子域](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)及 Workers 和 SQLite Durable Objects 权限。选择一个未使用的 Worker 名称。仅用标准的 HTTPS 根地址。绑定后即使没有来信也会持续轮询。先了解 [Cloudflare 计费](https://developers.cloudflare.com/durable-objects/platform/pricing/)和自己的 ChatGPT 用量限制。
- **安装环境**　需要 Git、Node.js 22 和 npm。测试环境是 macOS、Node.js 22.21.1。手机用来扫码和核对实收。

## 2. 部署到自己的 Cloudflare

已有源码时，在项目根目录从 `npm ci` 开始。

```sh
git clone https://github.com/farmcan/im-dot.git
cd im-dot
npm ci
npm run setup
```

1. 用交互终端运行向导。若提示未登录，执行 `npx wrangler login` 后再次运行 `npm run setup`。有多个账号时，先用 `npx wrangler whoami` 查看账号 ID，设置环境变量 `CLOUDFLARE_ACCOUNT_ID` 指定目标，再重启向导。
2. 核对账号。回车接受建议地址，也可以输入空闲的 Worker 名称或完整根地址，例如 `https://im-dot.your-subdomain.workers.dev`。请换成实际子域，末尾不要加 `/mcp`。
3. 核对地址，输入 Worker 名称确认。向导会核对名称是否空闲、预检、部署并探测服务。事件回调默认只允许 `connectors.api.openai.com`。打开终端给出的管理页地址。

**请将部署文件成对保管。** 私密备份 `.local/wrangler.jsonc` 和 `.local/secrets.json`。缺少其一时从备份恢复整对文件。向导只用于新建 Worker。更新已有服务时，核对原账号、地址和配置后再运行 `npm run ship`。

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

打开自己部署的根地址。公开项目首页没有登录框。按本次运行方式，使用对应文件中 `BRIDGE_TOKEN` 的值。

| 运行方式 | 私有文件 | macOS 复制命令 |
| --- | --- | --- |
| Cloudflare Worker | `.local/secrets.json` | `npm run token:copy` |
| 本机 HTTPS | `.local/local/secrets.json` | 在另一终端运行 `npm run token:copy -- --local` |

**令牌可管理整个服务。** 只在自己的管理页和 OAuth 授权页输入。勿放进聊天、网址、截图或问题报告。复制后请清空剪贴板，若开启了剪贴板历史或跨设备同步，建议手动输入。

生成绑定二维码，用本人微信扫码并在手机确认。如手机显示数字验证码，回到原管理页输入。二维码过期时重新生成。看到已绑定并出现最近一次成功收信检查后，继续授权。刷新整页需重新登录。

## 4. 授权插件，订阅新来信

1. 复制管理页显示的完整 MCP 地址。在 [ChatGPT 插件](https://chatgpt.com/plugins)点加号，选择添加自定义 MCP 服务器。名称填 `im-dot`，描述填「本人微信 ClawBot 私聊」。连接地址以 `/mcp` 结尾，认证选 OAuth。
2. 核对权限和风险提示，创建并安装插件。确认授权页在自己的域名下，再输入管理令牌。等浏览器跳回 ChatGPT，管理页显示已授权。重新授权会替换原连接和订阅。
3. 展开管理页的订阅步骤，复制指令发给原来的 Dot，按 ChatGPT 提示确认。管理页应显示订阅有效及到期时间。订阅最长 24 小时，自动续订尚未验证。到期后先检查状态，必要时让原 Dot 重新订阅。
4. 如果扫码后已经发过消息，先让 Dot 用 `wechat_receive` 查一次待回复队列。订阅生效前的来信不会自动补发事件。核对手机再决定是否回复。

## 5. 在手机上验收

复制管理页的测试消息，或自己换一个新的随机代号。关闭管理页。使用 Cloudflare 时可以让电脑休眠，本机 HTTPS 模式要保持电脑和代理在线。

在 ClawBot 私聊中只发一次 `只回复 青柠-7421`，用本次代号替换示例。核对手机原私聊，应该只收到一条回复，内容只有你刚发出的代号。记下用时和需要手动批准的操作。管理页的**接口受理**数无法证明手机已经收到。

### 可选的独立测试

- **用新代号测试连续追问。** 先发 `记住代号橙子 583，只回收到`。等手机收到一次「收到」，再发 `刚才的代号是什么？只回代号`，核对只收到一次正确代号。单条实收无法证明 Dot 能记住上一轮。
- **检查跨日续订。** 每次订阅最长 24 小时。第 25、49 小时分别查看到期时间是否后延，用新代号测试实收。若需手动续订，单独记录。跨日自动续订尚未验证。
- **单独测试原附件。** 每条来信只能回复一次文字或回传其中一件原附件。使用无隐私的 PNG、JPEG 或 MP4，每件最多 3 MiB。要测试描述和回传，请分两次发送，每次都附上样本。手机能播放原片与 Dot 能理解画面需分别核对。媒体目前只通过本地模拟测试，无法通过此桥发送新生成的文件。

[查看实测记录和样本量](acceptance.md)。

## 没收到回复时

| 现象 | 下一步 |
| --- | --- |
| 新 Worker 地址打不开 | 核对账号、Worker 名称和域名解析。域名生效后用 `npm run smoke` 重新做只读检查，先不要重复部署。 |
| 找不到登录框，或令牌无效 | 打开自己部署的地址，按第 3 步核对令牌文件。整页刷新后需要重新登录。 |
| 最近收信时间不更新 | 检查手机是否确认绑定、是否另有接收端。若显示收信暂停，等到页面注明的时间再刷新状态。 |
| 授权页停住 | 确认服务器地址以 `/mcp` 结尾，授权页属于自己的域名。保留微信绑定，回插件页重连，成功后让 Dot 重新订阅。 |
| 已授权，无有效订阅 | 把管理页的指令发给原 Dot，查看 ChatGPT 确认提示及订阅到期时间。若回调主机与 `connectors.api.openai.com` 不同，暂停并核对插件来源。 |
| 有待回复消息或事件投递失败 | 查看是否需要手动批准，确认订阅仍有效。让 Dot 用 `wechat_receive` 查一次，先别回复。对照手机核对队列，尤其留意订阅前的消息。 |
| 发送中或结果不明 | 核对手机原私聊。发送中请稍候，结果不明时不要重发。 |
| 接口已受理，手机没收到 | 受理数是累计值。到原 ClawBot 私聊查找本次代号，找不到就保留「实收待核」。 |
| 更新后异常 | 记录版本和脱敏错误。仅在存储兼容时考虑[回滚 Worker](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)，再核对绑定和订阅。回滚代码无法恢复已清除的消息。 |

## 数据和停用

待处理的正文、微信上下文及附件引用保存在本人的 Cloudflare 账号或本机 SQLite 中，未做应用层静态加密。事件只携带消息 ID，Dot 通过授权工具读取消息及所需附件。发送受理或标为结果不明后，清除正文、上下文与引用，保留去重记录和回复摘要。待处理项达到 24 小时后禁止读写，每次定时任务在轮询前清理。服务停止时物理删除可能延后。详见[数据流与例外](architecture.md)。

停用前核对未完成的回复。在管理页展开「管理连接」，先撤销 OAuth，再断开微信绑定。仅撤销 OAuth 会继续轮询微信。断开绑定会清除桥内微信数据。确认管理页已无绑定和订阅，再分别检查微信与 ChatGPT 的授权列表。退出管理页只结束当前页面的登录状态。
