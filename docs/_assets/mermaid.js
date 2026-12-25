/* ============================================================
   Mermaid 图表引擎（按需加载）
   说明：仅当页面出现 .mermaid 图表时才从 CDN 动态 import 引擎，
     加载后交给 docsify-mermaid 插件（window.mermaid）继续负责后续渲染
   ============================================================ */
const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs';

let loading;

function loadMermaid() {
  if (window.mermaid) return Promise.resolve(window.mermaid);
  if (!loading) {
    loading = import(MERMAID_URL).then(({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: true });
      window.mermaid = mermaid;
      return mermaid;
    });
  }
  return loading;
}

window.$docsify = window.$docsify || {};
window.$docsify.plugins = window.$docsify.plugins || [];
window.$docsify.plugins.push((hook) => {
  hook.doneEach(async () => {
    const selector = window.$docsify.mermaidConfig?.querySelector || '.mermaid';
    if (window.mermaid || !document.querySelector(selector)) return;
    try {
      const mermaid = await loadMermaid();
      await mermaid.run({ querySelector: selector });
    } catch (err) {
      console.error('[mermaid] 图表渲染失败', err);
    }
  });
});
