<p align="center">
  <img src="./assets/nuonstudio.svg" width="80" alt="" />
</p>

<h1 align="center">NuonStudio</h1>

<p align="center"><strong>轻快的体验，从底层开始。</strong></p>

<p align="center">
  <a href="https://nuonstudio.github.io/?lang=zh">官方网站</a> ·
  <a href="https://nuonstudio.github.io/nuon/?lang=zh">Nuon 引擎</a> ·
  <a href="https://nuonstudio.github.io/ngit/?lang=zh">nGit</a> ·
  <a href="https://nuonstudio.github.io/nterm/?lang=zh">nTerm</a> ·
  <a href="mailto:nuonstudio.dev@gmail.com">联系我们</a> ·
  <a href="./README.md">English</a>
</p>

## 本地检查

```sh
node --test _tests/*.test.cjs
```

## Cloudflare Pages

在干净的检出中，使用 Pages 分配的正式主机名，为同一份官网生成直接上传目录。

```sh
node _scripts/build-pages.mjs nuonstudio.pages.dev
```

命令会输出新建的本地目录，复制 Git 跟踪的站点资源，并替换页面元数据、站点地图、robots.txt 和 llms.txt 中的官网地址。命令不会部署。上传前请核对目录内容。安装包仍从 GitHub Releases 下载。
