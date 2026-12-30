# 怎样让第一次安装的人确认微信真的收到了

2026-12-30 · 查阅四个项目的 README、安装说明与公开采用数据。前三项取 npm 2026-12-22 至 2026-12-28 的包下载次数，含重复下载和自动化安装。第四项单列 GitHub 发布包与用户反馈。这些数据能说明有人获取软件，无法推算独立用户、安装成功率或留存。

| 项目与采用证据 | 新用户实际会看到什么 | im-dot 采用的做法 |
| --- | --- | --- |
| [Tencent/openclaw-weixin 2560efe](https://github.com/Tencent/openclaw-weixin/blob/2560efe620427de3c3ceb4a6a4487fe0bab58ea0/README.md) · [24,437 次](https://api.npmjs.org/downloads/point/2026-12-22:2026-12-28/@tencent-weixin/openclaw-weixin) | 先列版本条件，再按安装、启用、扫码和重启检查分步。另解释何时出现手机验证码 | 在安装前说明 ClawBot、Dot 事件和云端权限。扫码后单独核对授权与订阅 |
| [cc-connect 1d319c8](https://github.com/chenhg5/cc-connect/blob/1d319c82e8cbeb405671de516dd16ae305017f20/README.md) · [1,833 次](https://api.npmjs.org/downloads/point/2026-12-22:2026-12-28/cc-connect) | 先核实本机助手已登录，再启动服务和管理页。[微信指南](https://github.com/chenhg5/cc-connect/blob/1d319c82e8cbeb405671de516dd16ae305017f20/docs/weixin.md)给一条扫码命令，手动配置放后面 | 默认走交互安装。保留逐步部署和只读检查，写清关掉电脑后哪些能力仍可用 |
| [Happy d2bd445](https://github.com/slopus/happy/blob/d2bd44570b6db34a7b66bce468004a62231614da/README.md) · [3,978 次](https://api.npmjs.org/downloads/point/2026-12-22:2026-12-28/happy) | 首屏演示和各设备下载入口在前，组件关系和 CLI 安装留在下方 | 首屏用图说明微信、自己的 Worker 与原 Dot 的关系，给一个安装入口 |
| [wechat2dot c777f35](https://github.com/AndreLYL/wechat2dot/blob/c777f357bc0dcfbcba6bc671b920e766575aeb7b/README.md) · [2.0.0a4 的 wheel 下载 88 次](https://api.github.com/repos/AndreLYL/wechat2dot/releases/tags/v2.0.0a4) | 按使用目标分模式，分方向验证收发。[一位 2.0.0a3 用户](https://github.com/AndreLYL/wechat2dot/issues/20)报告主对话同步和断线补发挤占额度 | 首版只回答本人微信来信，按原消息关联。接口受理与手机实收分开记录 |

本轮只参考引导方式，未运行上述安装器或移植其实现。前三个项目及 wechat2dot 的 README 或许可证标注 MIT，cc-connect 在该提交的根目录 LICENSE 链接未能读取。项目实际用到的上游代码另见[来源与许可](../THIRD_PARTY_NOTICES.md)。

## 发布后如何判断引导有用

按[验收目标](goals.md)记录首批 3 位自愿试用者从干净目录到手机首条实收的耗时和具体卡点。前置条件不满足、需要人工代配、仅接口受理分别统计。第 7 天再核对能否收到新回复。只收脱敏结果，不收聊天截图、令牌或二维码。
