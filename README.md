<p align="center">
  <img src="./assets/nuonstudio.svg" width="80" alt="" />
</p>

<h1 align="center">NuonStudio</h1>

<p align="center"><strong>Native apps. Light by design.</strong></p>

<p align="center">
  <a href="https://nuonstudio.github.io/">Website</a> ·
  <a href="https://nuonstudio.github.io/nuon/">Nuon Engine</a> ·
  <a href="https://nuonstudio.github.io/ngit/">nGit</a> ·
  <a href="https://nuonstudio.github.io/nterm/">nTerm</a> ·
  <a href="mailto:nuonstudio.dev@gmail.com">Contact</a> ·
  <a href="./README.zh-CN.md">简体中文</a>
</p>

## Local checks

```sh
node --test _tests/*.test.cjs
```

## Cloudflare Pages

To prepare the same site for Direct Upload, run the following from a clean checkout with the production hostname assigned by Pages.

```sh
node _scripts/build-pages.mjs nuonstudio.pages.dev
```

The command prints the path to a new local directory. It copies tracked site assets and updates the site URLs in page metadata, the sitemap, robots.txt and llms.txt. It does not deploy. Check the directory before uploading its contents. GitHub Releases remains the download source.
