/* ============================================================
   代码块：docsify 内置 Prism 同步高亮 + 复制按钮
   说明：
     - Prism 核心与 html/css/js 由 docsify 内置，其余语言见 vendor/prism
     - 同步高亮，不存在异步加载导致的闪烁
     - 代码字体 Maple Mono CN 的 CSS 在页面含代码时才注入
     - 复制按钮包在 .code-wrap 容器里，不随代码块横向滚动移动
   ============================================================ */
(function () {
  'use strict';

  const CODE_FONT_CSS = '_assets/vendor/fonts/maple-mono-cn.css';
  // docsify 未标注语言的代码块默认 lang 为 markup，映射成 markdown
  const LANG_ALIASES = { markup: 'markdown' };

  function ensureCodeFont() {
    if (document.getElementById('code-font-css')) return;
    const link = document.createElement('link');
    link.id = 'code-font-css';
    link.rel = 'stylesheet';
    link.href = CODE_FONT_CSS;
    document.head.appendChild(link);
  }

  function langOf(code) {
    let lang = (code.className.match(/(?:^|\s)lang(?:uage)?-([\w-]+)/i)?.[1] || 'plaintext').toLowerCase();
    lang = LANG_ALIASES[lang] || lang;
    return window.Prism?.languages?.[lang] ? lang : 'plaintext';
  }

  function highlightBlock(code) {
    const pre = code.parentElement;
    const lang = langOf(code);
    code.className = `language-${lang}`;
    pre.removeAttribute('data-lang');
    pre.className = '';
    window.Prism.highlightElement(code);

    // 用外层容器包裹代码块，把按钮放到容器里而不是 pre 里，
    // 这样 pre 横向滚动时按钮固定在可见区域右上角，不会跟着内容跑
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.replaceWith(wrap);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '复制';

    // 连点时不互相干扰（清除上一个恢复计时器）
    let resetTimer;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent = '已复制';
      } catch {
        btn.textContent = '失败';
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => (btn.textContent = '复制'), 1000);
    });

    wrap.appendChild(btn);
  }

  function highlightAll() {
    document.querySelectorAll('.markdown-section pre > code').forEach((code) => {
      if (code.parentElement.closest('.code-wrap')) return;
      highlightBlock(code);
    });
  }

  window.$docsify = window.$docsify || {};
  window.$docsify.plugins = window.$docsify.plugins || [];
  window.$docsify.plugins.push((hook) => {
    hook.beforeEach((markdown) => {
      if (markdown.includes('`')) ensureCodeFont();
    });
    hook.doneEach(highlightAll);
  });
})();
