/* 给正文图片加上 loading="lazy" */
(function () {
  'use strict';

  window.$docsify = window.$docsify || {};
  window.$docsify.plugins = window.$docsify.plugins || [];
  window.$docsify.plugins.push((hook) => {
    hook.afterEach((html, next) => next(html.replace(/<img\b(?![^>]*\bloading=)/g, '<img loading="lazy"')));
  });
})();
