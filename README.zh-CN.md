<p align="center">
  <img src="./assets/nuonstudio.svg" width="80" alt="" />
</p>

<h1 align="center">NuonStudio</h1>

<p align="center"><strong>轻快的体验，从底层开始。</strong></p>

<p align="center">
  <a href="https://nuonstudio.pages.dev/?lang=zh">官方网站</a> ·
  <a href="https://nuonstudio.pages.dev/nuon/?lang=zh">Nuon 引擎</a> ·
  <a href="https://nuonstudio.pages.dev/ngit/?lang=zh">nGit</a> ·
  <a href="https://nuonstudio.pages.dev/nterm/?lang=zh">nTerm</a> ·
  <a href="mailto:nuonstudio.dev@gmail.com">联系我们</a> ·
  <a href="./README.md">English</a>
</p>

## 本地检查

```sh
node --test _tests/*.test.cjs
```

## Cloudflare Pages

主站域名为 `nuonstudio.pages.dev`。在干净的检出中运行以下命令，生成 Cloudflare Pages 直接上传目录。

```sh
node _scripts/build-pages.mjs
```

命令只复制 Git 跟踪的站点资源，输出新建的本地目录供核对，不会部署。下载安装包和应用内更新均使用 GitHub Releases。

## 旧链接

GitHub Pages 使用 Jekyll 从 `main` 构建跳转页。新增页面时同步更新站点地图和 [legacy.html](legacy.html) 中的路径。[跳转模板](_layouts/redirect.html)保留查询参数和锚点。关闭 JavaScript 时按静态地址跳到对应页面。

安装 Jekyll 和 `jekyll-redirect-from` 后，可在本地检查生成的跳转页。

```sh
jekyll build
GITHUB_PAGES_DIR=_site node --test _tests/hosting.test.cjs
```
