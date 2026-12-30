const code = document.querySelector('pre code');
const copy = document.getElementById('copy');
const modes = document.querySelectorAll('[data-mode]');
const zh = document.documentElement.lang === 'zh-CN';
for (const button of modes) {
  button.onclick = () => {
    for (const mode of modes) {
      const active = mode === button;
      mode.setAttribute('aria-pressed', String(active));
      document.getElementById(mode.dataset.mode).hidden = !active;
    }
    code.textContent = code.textContent.replace(/npm run (local|setup)$/, 'npm run ' + button.dataset.mode);
  };
}
copy.hidden = false;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent = zh ? '已复制' : 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = zh ? '请手动复制' : 'Copy selection';
  }
  setTimeout(() => { copy.textContent = zh ? '复制' : 'Copy'; }, 2200);
};
