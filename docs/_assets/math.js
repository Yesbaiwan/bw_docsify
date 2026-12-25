/* ============================================================
   LaTeX 公式：按需加载 KaTeX（$...$ 行内 / $$...$$ 块级）
   说明：仅当前页面 markdown 含公式时才下载并渲染 KaTeX，
     代码块与行内代码里的 $ 不参与公式解析
   ============================================================ */
(function () {
  'use strict';

  const KATEX_URL = '_assets/vendor/katex/katex.min.js?v=0.19.1';
  const PLACEHOLDER = '\u0000CODE';

  let katexLoading;

  function loadKatex() {
    if (window.katex) return Promise.resolve(window.katex);
    if (!katexLoading) {
      katexLoading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = KATEX_URL;
        script.onload = () => resolve(window.katex);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return katexLoading;
  }

  // 把代码围栏与行内代码替换成占位符，避免其中的 $ 被当成公式
  function protectCode(markdown) {
    const store = [];
    const keep = (match) => {
      store.push(match);
      return `${PLACEHOLDER}${store.length - 1}\u0000`;
    };
    const text = markdown
      .replace(/(^|\n)([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n\2\3[ \t]*(?=\n|$)/g, keep)
      .replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, keep);
    return { text, store };
  }

  function restoreCode(text, store) {
    return text.replace(new RegExp(`${PLACEHOLDER}(\\d+)\\u0000`, 'g'), (_, i) => store[Number(i)]);
  }

  const BLOCK_RE = /(?<!\\)\$\$([\s\S]+?)(?<!\\)\$\$/g;
  const INLINE_RE = /(^|[^\\$])\$(?!\$|\s)((?:\\.|[^$\n\\])+?)(?<!\s)\$(?!\$|\d)/g;

  function hasMath(text) {
    return text.includes('$') && (new RegExp(BLOCK_RE.source).test(text) || new RegExp(INLINE_RE.source).test(text));
  }

  function renderMath(protectedText, store, katex) {
    const rendered = protectedText
      .replace(BLOCK_RE, (_, tex) => katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }))
      .replace(INLINE_RE, (_, prefix, tex) => prefix + katex.renderToString(tex, { throwOnError: false }));
    return restoreCode(rendered, store);
  }

  window.$docsify = window.$docsify || {};
  window.$docsify.plugins = window.$docsify.plugins || [];
  window.$docsify.plugins.push((hook) => {
    hook.beforeEach((markdown, next) => {
      const { text, store } = protectCode(markdown);
      if (!hasMath(text)) return next(markdown);
      loadKatex()
        .then((katex) => next(renderMath(text, store, katex)))
        .catch((err) => {
          console.error('[math] KaTeX 加载失败', err);
          next(markdown);
        });
    });
  });
})();
