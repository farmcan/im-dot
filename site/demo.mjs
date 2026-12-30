// Fictional, self-contained messages. The site never contacts a chat service.
export function examples(zh) {
  return zh ? [
    ['回消息', '想催一下设计稿，怎么说委婉点？', '设计稿大概什么时候能看呀？我好安排接下来的工作。'],
    ['找重点', '群里说“九点改十点，车停北门，还是南门集合”。所以几点在哪儿见？', '十点到南门集合。开车的话，先去北门停车。'],
    ['写通知', '聚餐从周五改到周六，时间地点不变。帮我写句群通知。', '这周聚餐改到周六啦，时间地点都不变。周六见！']
  ] : [
    ['Reply', 'How can I ask Sam for the draft without sounding pushy?', 'Hey Sam, any idea when I can take a look at the draft?'],
    ['Plans', '“Meet at ten instead of nine. Park at North Gate. Still meeting at South Gate.” Where do I go?', 'Meet at South Gate at 10. If you drive, park at North Gate first.'],
    ['Group update', 'Dinner moved from Friday to Saturday. Write a quick note for the group.', 'Quick change of plans! Dinner’s on Saturday instead of Friday.']
  ];
}

// Keep the README illustration in sync with the first exchange in each language.
export function diagram(zh) {
  const [,question,answer]=examples(zh)[0];
  const label=zh?'微信对话示例':'Example WeChat conversation';
  const lines=(text,split,x,y)=>text.replace(split,'\n'+split).split('\n').map((s,i)=>
    `<tspan x="${x}" y="${y+i*31}">${s.trim()}</tspan>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 320" width="900" height="320" role="img" aria-label="${label}">
<title>${label}</title>
<defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#99d7b9"/></pattern></defs>
<rect width="900" height="320" rx="26" fill="#10392e"/>
<rect width="900" height="320" rx="26" fill="url(#dots)" opacity=".18"/>
<g font-family="Arial,'PingFang SC','Microsoft YaHei',sans-serif">
<text x="38" y="47" fill="#eaf8ef" font-size="24" font-weight="bold">ClawBot</text>
<text x="862" y="46" text-anchor="end" font-size="18" fill="#b4d7c6">${label}</text>
<path stroke="#689a86" opacity=".6" d="M38 66H862"/>
<rect x="486" y="86" width="376" height="91" rx="19" fill="#a8ed8e"/>
<text fill="#143b2c" font-size="23">${lines(question,zh?'怎么':'without',509,124)}</text>
<circle cx="65" cy="242" r="27" fill="#b5eda3"/><circle cx="65" cy="242" r="9" fill="#10392e"/>
<rect x="108" y="196" width="432" height="91" rx="19" fill="#f6faf6"/>
<text fill="#15372e" font-size="23">${lines(answer,zh?'我好':'I can',131,234)}</text>
</g></svg>\n`;
}
