/* Mermaid 引擎按需加载：页面出现 .mermaid 才动态 import CDN 上的引擎；
   加载后挂到 window.mermaid，后续渲染由 docsify-mermaid 插件负责 */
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
