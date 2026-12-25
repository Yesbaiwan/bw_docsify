# AGENTS.md

## 项目约定

- Docsify 静态博客，无构建步骤，`docs/` 就是站点根目录。
- 文章放在 `docs/note/<分类>/`，文件名空格用下划线；`docs/note/Archive` 不在导航里显示。
- `docs/_sidebar.md` 和 `docs/home.md` 是脚本生成的，不要手改；新增、删除或移动文章后运行 `node scripts/update-sidebar.js`，再用 `git diff` 检查结果。
- 新的前端功能做成 `docs/_assets/` 下独立的 css/js 文件，在 `index.html` 里引用。
- `docs/_assets/vendor/` 不要修改，也不用格式化。有意改过的只有：三份字体 CSS（霞鹜文楷两份改写了 woff2 地址，npmmirror 主、jsdelivr 备；Maple Mono 的改成 jsdelivr 绝对地址）、`vue.min.css` 去掉了 Google Fonts 并把字体变量改成站内字体、`katex.min.css` 给 `fonts/` 里的字体 URL 加了 `?v=` 参数、`prism-langs.min.js` 由 prismjs 官方组件合并而成。

## 本地命令

- `npm run dev`：本地预览，需要全局安装 docsify-cli。它不会压缩资源，不能用来判断线上首屏速度。
- `npm run format`：Prettier 格式化。
- `node scripts/check-spaces.js`：检查文章目录和文件名是否有空格。

## 加载与性能

- 访问者以国内无代理网络为主，核心 CSS/JS 都从本站加载，vendor 文件走长期缓存；站点代码的外部依赖只有字体 woff2 和 Mermaid 引擎，分别随字体使用和图表页按需加载（文章正文里的外链图片不算）。不要新增阻塞首屏的外部资源。
- 霞鹜文楷的字体 CSS 很大，用 `media="print"` 异步加载；Maple Mono 的 CSS 由 `code-block.js` 在页面有代码时才注入。不要改回普通的同步 `<link>`。
- Mermaid 引擎和 KaTeX 的 JS 只在当前页面用到时才加载（KaTeX 的 CSS 仍全局加载）。代码高亮用 docsify 内置的 Prism 同步处理；之前的 Shiki 是异步高亮，会闪烁，体积也大，已经移除。
- `math.js` 只支持 `$...$` 和 `$$...$$` 两种公式写法，不支持 `\(...\)` 和 `\[...\]`；渲染仍然用官方 KaTeX。
- 图表需要两个文件配合：`vendor/plugins/docsify-mermaid.js` 负责把 mermaid 代码块转成 `.mermaid` 元素，并负责之后的渲染；`mermaid.js` 负责第一次遇到图表时加载引擎并渲染当前页。两个都不能删。
- `code-block.js` 会在渲染后按语言映射重新高亮（未标注语言按 markdown、未知语言按 plaintext），并给代码块加复制按钮。要加新语言，把对应的 prismjs 组件追加到 `vendor/prism/prism-langs.min.js`。

## 升级依赖

- vendor 里的文件来自 npm 官方包，版本号看 `index.html`、`math.js` 和 `code-block.js` 里的 `?v=` 参数。
- `docs/vercel.json` 配置了 `/_assets/vendor/` 的长期缓存，替换 vendor 文件时必须同步修改对应的 `?v=`，否则老访客会继续用缓存里的旧文件。
- 升级 KaTeX 时把 `katex.min.css` 里字体 URL 的 `?v=` 改成新版本号，并把 `fonts/` 里的字体文件一起替换。
- 升级后要在浏览器里检查：代码高亮和复制、公式、图表（系统深色模式下 Mermaid 也应保持浅色）、搜索、侧边栏展开收起、分页、字数、更新时间、红心，最后确认 console 没有报错。测试文章里的 placehold.co 占位图连不上是正常的。

## 字体

- 霞鹜文楷没有 Bold 字重，所以正文用 400，标题、加粗文字和站点名用单独的字体名 `LXGW WenKai Medium`。
- 字体 CSS 里都是 `local()` 优先，本机装了同名字体时不会下载 woff2。霞鹜文楷的 woff2 先从 npmmirror 加载，失败时回退 jsdelivr；Maple Mono 的 woff2 只能走 jsdelivr，因为 npmmirror 拿不到这个包的文件（返回 403）。
- 行内代码字号是 `0.93em`（正文 15px 时约 14px，和代码块一致），用 em 是为了在标题里跟着缩放；不要改成固定的 rem。

## 手机端与主题

- 手机端的正文宽度和表格适配在 `theme.css` 的 `max-width: 768px` 媒体查询里：收窄左右留白让正文更宽；表格禁止换行，改成在表格内部左右滚动。删掉表格规则后，表格会被压窄，单元格里的链接会变成一个字符一行。
- 站点没有做深色主题，手机上看到的黑色是浏览器自动深色（例如 Chrome 的自动深色）渲染出来的。
- 如果要强制浅色，在 `index.html` 加 `<meta name="color-scheme" content="light">`，并在 `theme.css` 的 `:root` 里加 `color-scheme: only light`。
- docsify v5 已废弃 `topMargin` 配置（设置时会输出警告），锚点滚动偏移改用 `theme.css` 里的 `--scroll-padding-top`。
