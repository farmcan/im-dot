# Third-party notices

The iLink adapter is derived from the protocol and lossless identifier parsing in
Tencent @tencent-weixin/openclaw-weixin 2.4.10 (src/api/api.ts,
src/auth/login-qr.ts, src/messaging/send.ts).
Source: https://github.com/Tencent/openclaw-weixin

Tencent is pleased to support the open source community by making openclaw-weixin available.

Copyright (C) 2026 Tencent.  All rights reserved.

openclaw-weixin is licensed under the MIT.


Terms of the MIT:
--------------------------------------------------------------------
Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## im-dot 引用与改编

以下版本按 2026-12-30 查验的提交固定。第一个项目是代码基础，其余三个项目用于实现 [src/media.ts](src/media.ts) 的协议对照。保留原始版权和 MIT 许可。

### [devinqiu888/weixin-agent-bridge 0.1.0](https://github.com/devinqiu888/weixin-agent-bridge/tree/3bc21a3c83eaed9cb3f655786eaae116afc73fcc)

项目直接导入该版本的 Cloudflare Worker、Durable Objects、微信文字收发、OAuth、MCP Events 和测试等文件，随后在本项目修改。根目录 [LICENSE](LICENSE) 与上游一致。

[原始许可](https://github.com/devinqiu888/weixin-agent-bridge/blob/3bc21a3c83eaed9cb3f655786eaae116afc73fcc/LICENSE) · `3bc21a3c83eaed9cb3f655786eaae116afc73fcc`

```text
MIT License

Copyright (c) 2026 Weixin Agent Bridge contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### [cd233ljx/wechat-dot-bridge 0.1.0](https://github.com/cd233ljx/wechat-dot-bridge/tree/3a7595d17dae95afadbda5cbc22573fff96727a9)

参考 [wechat_dot_bridge/media.py](https://github.com/cd233ljx/wechat-dot-bridge/blob/3a7595d17dae95afadbda5cbc22573fff96727a9/wechat_dot_bridge/media.py) 的附件类型、上传票据和原生图片、视频消息字段。该项目的 [NOTICE.txt](https://github.com/cd233ljx/wechat-dot-bridge/blob/3a7595d17dae95afadbda5cbc22573fff96727a9/NOTICE.txt) 记录了腾讯协议来源。

[原始许可](https://github.com/cd233ljx/wechat-dot-bridge/blob/3a7595d17dae95afadbda5cbc22573fff96727a9/LICENSE) · `3a7595d17dae95afadbda5cbc22573fff96727a9`

```text
MIT License

Copyright (c) 2026 cd233

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### [Arcueid77/dot-weixin-bridge 0.10.0](https://github.com/Arcueid77/dot-weixin-bridge/tree/bb21beb06f9c5f4280271210772aac5d52d475a0)

参考 [src/media.js](https://github.com/Arcueid77/dot-weixin-bridge/blob/bb21beb06f9c5f4280271210772aac5d52d475a0/src/media.js) 的 CDN 地址限制、密钥格式、媒体类型判断和私有附件描述。

[原始许可](https://github.com/Arcueid77/dot-weixin-bridge/blob/bb21beb06f9c5f4280271210772aac5d52d475a0/LICENSE) · `bb21beb06f9c5f4280271210772aac5d52d475a0`

```text
MIT License

Copyright (c) 2026 A2KT

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### [Eric-Zhang1111/dot-wechat-ilink-skill 1.8.0](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/tree/4c5c6a88e2614c7840c45d7ff534ba59be86f604)

参考 [assets/media.mjs](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/blob/4c5c6a88e2614c7840c45d7ff534ba59be86f604/assets/media.mjs) 的下载限制、媒体传输与上传确认。

[原始许可](https://github.com/Eric-Zhang1111/dot-wechat-ilink-skill/blob/4c5c6a88e2614c7840c45d7ff534ba59be86f604/LICENSE) · `4c5c6a88e2614c7840c45d7ff534ba59be86f604`

```text
MIT License

Copyright (c) 2026 Eric-Zhang1111 and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### qrcode 1.5.4

[二维码生成依赖](https://www.npmjs.com/package/qrcode/v/1.5.4) 由 npm 安装，版本见 [package-lock.json](package-lock.json)。

```text
The MIT License (MIT)

Copyright (c) 2012 Ryan Day

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### Generated Worker declarations

[worker-configuration.d.ts](worker-configuration.d.ts) was generated by Wrangler 4.156.0 with workerd 1.20261023.1. The bundled Cloudflare and Microsoft declarations retain their original notices. See [Apache License 2.0](LICENSES/Apache-2.0.txt).
