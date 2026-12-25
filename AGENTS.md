# AGENTS.md

## 项目约定

- Docsify 极简静态博客，无构建步骤；`docs/` 即站点根目录。
- 文章放 `docs/note/<分类>/`，文件名用下划线代替空格；`docs/note/Archive` 不展示。
- `docs/_sidebar.md`、`docs/home.md` 是脚本生成产物，不要手改；增删或移动文章后重新生成并核对 diff。
- 前端能力写成 `docs/_assets/` 下独立 css/js，`index.html` 只加引用；`docs/_assets/vendor/` 是第三方原始文件，不要修改，也不要格式化。
- 视觉与样式改动优先复用现有 CSS 变量和结构，不引入构建工具或框架。

## 常用命令

```bash
npm install
npm run dev                     # 需全局 docsify-cli
npm run format
node scripts/update-sidebar.js
node scripts/check-spaces.js
```

本地 `docsify serve` 不压缩，判断首屏性能不能只看本地。

## 修改时容易踩的坑

### 首屏性能（访客以国内无代理网络为主）

- 首屏 JS/CSS 一律同源自托管，第三方只允许字体 woff2 与 Mermaid 引擎，且都必须按需加载；不要新增阻塞首屏的外部资源。
- 大体积字体 CSS 必须保持异步加载；Maple Mono 的 CSS 只在页面含代码时注入。
- 不要把 KaTeX、Mermaid、代码高亮改成全局加载（Shiki 已移除：避免异步闪烁与约 400KB 开销）。

### 按需加载的三个机关

- 公式：`math.js` 只识别 `$...$` 与 `$$...$$`，不支持 `\(...\)`、`\[...\]`；渲染仍走官方 KaTeX。
- Mermaid：`docsify-mermaid` 负责围栏转换与后续渲染，`mermaid.js` 负责首次加载引擎并渲染当前页，两者都不能删。
- 代码高亮：docsify 自带的 Prism 不会自动高亮，由 `code-block.js` 在渲染后同步处理；新增语言要把对应 prismjs 组件追加进 `vendor/prism/prism-langs.min.js`。

### 依赖升级

- `vendor` 文件来自 npm 官方包；当前版本就看 `index.html` 与 `math.js` 里的 `?v=` 参数。
- 替换 `vendor` 文件后**必须同步改对应 `?v=`**，否则长缓存会让老访客继续用旧文件；KaTeX 字体由 CSS 相对路径引用，若升级后字体有变化需一并处理。
- 剩余外部依赖只有：霞鹜文楷 woff2（npmmirror 主、jsdelivr 备）、Maple Mono woff2（jsdelivr，npmmirror 未收录该包）、Mermaid 引擎（jsdelivr）。它们失败只导致字体回退或图表不渲染，不应阻塞页面。
- 升级后浏览器回归：代码高亮与复制、公式、Mermaid（系统暗色下也应保持浅色）、搜索、侧边栏折叠、分页/字数/更新时间、红心，以及 console 无报错（测试文章的 placehold.co 占位图失败属预期）。

### 字体

- 霞鹜文楷 v1.530 没有 Bold：正文用 400，加粗元素与站点名用独立 family `LXGW WenKai Medium`（见 `theme.css`、`sidebar.css`）。
- `vendor/docsify/vue.min.css` 已去掉原版 Google Fonts 的 `@import` 并改了字体变量，勿加回。
- 行内代码字号 0.93em（正文 15px 时约等于代码块的 14px）：等宽字体视觉比楷体偏大，用 1em 会突兀；用 em 保证在标题里跟随缩放，勿改回固定 rem。

### 其他

- docsify v5 已废弃 `topMargin`，锚点偏移由 `theme.css` 的 `--scroll-padding-top` 提供。
