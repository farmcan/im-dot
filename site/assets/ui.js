const zh = document.documentElement.lang === 'zh-CN';
const all = selector => Array.from(document.querySelectorAll(selector));
const byId = id => document.getElementById(id);
const methods = all('[data-mode]');
const examples = all('[data-example]');
const install = byId('get-started');
const language = byId('language');
const otherLocale = language.getAttribute('href');
const selectedMode = () => location.hash === '#local' ? 'local' : 'setup';
function selectMode(key) {
  for (const button of methods) {
    const active = button.dataset.mode === key;
    button.setAttribute('aria-pressed',String(active));
    byId(button.getAttribute('aria-controls')).hidden = !active;
  }
  language.href = otherLocale + (key === 'local' ? '#local' : '#cloudflare');
}
function syncHash() {
  if(['#local','#cloudflare','#get-started',''].includes(location.hash)){
    selectMode(selectedMode());
    if(location.hash)install.scrollIntoView({block:'start'});
    else language.href = otherLocale;
  }
}
document.querySelector('.tabs').hidden = false;
for (const button of methods) {
  button.onclick = () => {
    const key = button.dataset.mode;
    history.replaceState(null,'',key==='local'?'#local':'#cloudflare');
    selectMode(key);
  };
}
for (const cta of all('.ctas a')) {
  cta.onclick = () => selectMode(cta.hash==='#local'?'local':'setup');
}
window.addEventListener('hashchange',syncHash);
window.addEventListener('pageshow',event=>{if(event.persisted)syncHash();});
syncHash();
document.querySelector('.examples').hidden = false;
for (const button of examples) {
  button.onclick = () => {
    for (const item of examples) {
      item.setAttribute('aria-pressed',String(button===item));
      byId('example-'+item.dataset.example).hidden = item!==button;
    }
  };
}
for(const copy of all('[data-copy]')){
  const code = byId('code-'+copy.dataset.copy);
  const label = copy.querySelector('span');
  const original = label.textContent;
  let timeout;
  copy.hidden = false;
  copy.onclick = async () => {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = zh ? '已复制' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      label.textContent = zh ? '请手动复制' : 'Copy selection';
    }
    timeout = setTimeout(() => { label.textContent = original; },2300);
  };
}
