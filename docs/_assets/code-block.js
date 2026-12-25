/* 代码块：用 docsify 内置的 Prism 高亮；渲染后按语言映射重新高亮并添加复制按钮
   Prism 核心和 html/css/js 由 docsify 内置，其余语言在 vendor/prism；
   Maple Mono 字体 CSS 只在有代码的页面加载 */
(function () {
  'use strict';

  const CODE_FONT_CSS = '_assets/vendor/fonts/maple-mono-cn.css?v=7.9.0';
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

    // 按钮放在外层容器里，不随 pre 横向滚动
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.replaceWith(wrap);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '复制';

    // 清除上一次的恢复计时器，避免连点互相覆盖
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
