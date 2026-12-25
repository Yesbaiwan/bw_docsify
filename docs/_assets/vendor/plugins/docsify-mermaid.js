(() => {
  // src/plugin.js
  var SOURCE_ATTR = "data-mermaid-source";
  var DEFAULT_THEMES = { light: "default", dark: "dark" };
  var normalizeConfig = (conf) => {
    const user = conf || {};
    const selector = user.querySelector || ".mermaid";
    const themes = user.themes === false ? null : {
      light: user.themes && user.themes.light || DEFAULT_THEMES.light,
      dark: user.themes && user.themes.dark || DEFAULT_THEMES.dark
    };
    const runConf = Object.assign({}, user);
    delete runConf.themes;
    delete runConf.detectDark;
    runConf.querySelector = selector;
    return { selector, themes, detectDark: user.detectDark, runConf };
  };
  var detectIsDark = (detectDark) => {
    if (typeof detectDark === "function") {
      try {
        return !!detectDark();
      } catch (e) {
      }
    }
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  };
  var mermaidApi = () => {
    if (typeof mermaid === "undefined") return null;
    return mermaid.mermaidAPI || mermaid;
  };
  var siteConfig = (api) => {
    try {
      if (typeof api.getSiteConfig === "function") return api.getSiteConfig();
      if (typeof api.getConfig === "function") return api.getConfig();
    } catch (e) {
    }
    return {};
  };
  var diffThemeVariables = (merged, derived) => {
    const diff = {};
    Object.keys(merged).forEach((k) => {
      if (merged[k] !== derived[k]) diff[k] = merged[k];
    });
    return diff;
  };
  var captureUserThemeVars = (api, base, fallbackTheme) => {
    if (!base || !base.themeVariables || typeof api.getSiteConfig !== "function") return false;
    try {
      api.initialize({ theme: base.theme || fallbackTheme });
    } catch (e) {
      return false;
    }
    const derived = siteConfig(api).themeVariables || {};
    const diff = diffThemeVariables(base.themeVariables, derived);
    return Object.keys(diff).length ? diff : false;
  };
  var createThemeApplier = (themes) => {
    let userThemeVars = null;
    const applyTheme = (dark) => {
      if (typeof mermaid === "undefined") return;
      const api = mermaidApi();
      if (!api || typeof api.initialize !== "function") return;
      const theme = dark ? themes.dark : themes.light;
      const base = siteConfig(api);
      if (base.theme === theme) return;
      if (userThemeVars === null) userThemeVars = captureUserThemeVars(api, base, themes.light);
      const cfg = Object.assign({}, base, { theme, startOnLoad: false });
      delete cfg.themeVariables;
      if (userThemeVars) cfg.themeVariables = userThemeVars;
      api.initialize(cfg);
    };
    return applyTheme;
  };
  var restoreDiagramSources = (selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      const source = el.getAttribute(SOURCE_ATTR);
      if (source !== null) {
        el.textContent = source;
        el.removeAttribute("data-processed");
      } else if (!el.hasAttribute("data-processed")) {
        el.setAttribute(SOURCE_ATTR, el.textContent);
      }
    });
  };
  var runDiagrams = (runConf, selector) => {
    if (typeof mermaid === "undefined") return;
    let result = null;
    if (typeof mermaid.run === "function") {
      result = mermaid.run(runConf);
    } else {
      mermaid.init(void 0, selector);
    }
    if (result && typeof result.catch === "function") {
      result.catch((e) => console.error("docsify-mermaid: failed to render diagrams", e));
    }
  };
  var convertMermaidBlocks = (html, stashSource) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    div.querySelectorAll("pre[data-lang=mermaid]").forEach((element) => {
      const replacement = document.createElement("div");
      replacement.textContent = element.textContent;
      replacement.classList.add("mermaid");
      if (stashSource) replacement.setAttribute(SOURCE_ATTR, element.textContent);
      element.parentNode.replaceChild(replacement, element);
    });
    return div.innerHTML;
  };
  var createThemeWatcher = (onToggle) => {
    let watching = false;
    const startWatching = () => {
      if (watching) return;
      watching = true;
      const mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
      if (mq) {
        if (typeof mq.addEventListener === "function") mq.addEventListener("change", onToggle);
        else if (typeof mq.addListener === "function") mq.addListener(onToggle);
      }
      if (typeof MutationObserver !== "undefined") {
        const observer = new MutationObserver(onToggle);
        const opts = { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-color-scheme"] };
        if (document.documentElement) observer.observe(document.documentElement, opts);
        if (document.body) observer.observe(document.body, opts);
      }
      window.addEventListener("storage", onToggle);
      document.addEventListener("mermaid-theme-changed", onToggle);
    };
    return startWatching;
  };
  var plugin = (conf) => {
    const config = normalizeConfig(conf);
    const applyTheme = config.themes ? createThemeApplier(config.themes) : null;
    let wasDark = null;
    const render = () => {
      if (typeof mermaid === "undefined") return;
      if (config.themes) {
        wasDark = detectIsDark(config.detectDark);
        applyTheme(wasDark);
        restoreDiagramSources(config.selector);
      }
      runDiagrams(config.runConf, config.selector);
    };
    const onToggle = () => {
      if (detectIsDark(config.detectDark) !== wasDark) render();
    };
    const startWatching = createThemeWatcher(onToggle);
    const handleAfterEach = (html, next) => {
      next(convertMermaidBlocks(html, !!config.themes));
    };
    const handleDoneEach = () => {
      if (config.themes) startWatching();
      render();
    };
    const install = (hook) => {
      hook.afterEach(handleAfterEach);
      hook.doneEach(handleDoneEach);
    };
    return install;
  };
  var plugin_default = plugin;

  // src/index.js
  if (!window.$docsify) {
    window.$docsify = {};
  }
  var props = window.$docsify.mermaidConfig || { querySelector: ".mermaid" };
  window.$docsify.plugins = (window.$docsify.plugins || []).concat(plugin_default(props));
})();
//# sourceMappingURL=docsify-mermaid.js.map
