// All examples are fictional. The public site never connects to a bridge.
export function examples(zh) {
  return zh ? [
    ['改标题', '把「下班后在江边骑车看日落」改成四个字。', '骑向晚霞'],
    ['翻译', '“下一站下车”用英语怎么说？', 'Get off at the next stop.'],
    ['分账', '晚餐 286 元，打车 42 元，4 个人平摊呢？', '每人 82 元。']
  ] : [
    ['Write', 'Give this a two-word title: “Cycling home along the river at dusk.”', 'Sunset Ride'],
    ['Translate', 'How do I say “See you at the station” in Chinese?', '车站见。'],
    ['Split a bill', 'Dinner was $86 and the cab was $22. Split it four ways?', '$27 each.']
  ];
}

// The bilingual GitHub illustrations stay readable without external fonts, scripts or remote images.
export function diagram(zh) {
  const t=(en,cn)=>zh?cn:en;
  const [,question,answer]=examples(zh)[0];
  const q1=question.split(zh?'改成':' “')[0];
  const q2=question.slice(q1.length).trimStart();
  const label=t('Example · A WeChat message and the reply from Dot','示例 · 从微信发送消息，收到 Dot 的回复');
  const steps=[t('You message ClawBot','在微信私聊 ClawBot'),t('Your Dot replies','原来的 Dot 回复'),t('Check the same chat','在原会话核对结果')];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 360" width="1000" height="360" role="img" aria-label="${label}">
<title>${label}</title>
<defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#599483"/></pattern></defs>
<rect width="1000" height="360" rx="26" fill="#10392e"/>
<rect width="1000" height="360" rx="26" fill="url(#dots)" opacity=".33"/>
<g font-family="Arial,'PingFang SC','Microsoft YaHei',sans-serif">
<rect x="34" y="28" width="532" height="304" rx="20" fill="#f2f5ef"/>
<path d="M34 89h532" stroke="#d4dfd7"/>
<text x="300" y="68" font-size="23" font-weight="bold" fill="#15372e" text-anchor="middle">ClawBot</text>
<rect x="86" y="112" width="452" height="100" rx="16" fill="#a3ed89"/>
<text fill="#143b2c" font-size="22"><tspan x="106" y="152">${q1}</tspan><tspan x="106" y="184">${q2}</tspan></text>
<rect x="61" y="239" width="50" height="50" rx="15" fill="#10392e"/><circle cx="86" cy="264" r="9" fill="#adeda0"/>
<rect x="124" y="233" width="208" height="62" rx="16" fill="white" stroke="#dce6dd"/>
<text x="145" y="273" fill="#15372e" font-size="24" font-weight="bold">${answer}</text>
<text x="614" y="76" font-weight="bold" font-size="19" fill="#b2ed9c" letter-spacing="2">im-dot   /   ${t('EXAMPLE','对话示例')}</text>
<path d="M633 129v142" stroke="#77ac8c" stroke-width="2" stroke-dasharray="4 5"/>
${steps.map((s,i)=>`<g transform="translate(633 ${131+70*i})"><circle r="18" fill="#c2f6ae"/><text text-anchor="middle" y="7" font-size="19" fill="#10392e" font-weight="bold">${i+1}</text><text x="36" y="8" font-size="24" fill="#fff">${s}</text></g>`).join('\n')}
</g></svg>
`;
}
