<p align="center">
  <img src="./assets/nuonstudio.svg" width="80" alt="" />
</p>

<h1 align="center">NuonStudio</h1>

<p align="center"><strong>Native apps. Light by design.</strong></p>

<p align="center">
  <a href="https://nuonstudio.pages.dev/">Website</a> ·
  <a href="https://nuonstudio.pages.dev/nuon/">Nuon Engine</a> ·
  <a href="https://nuonstudio.pages.dev/ngit/">nGit</a> ·
  <a href="https://nuonstudio.pages.dev/nterm/">nTerm</a> ·
  <a href="mailto:nuonstudio.dev@gmail.com">Contact</a> ·
  <a href="./README.zh-CN.md">简体中文</a>
</p>

## Local checks

```sh
node --test _tests/*.test.cjs
```

## Cloudflare Pages

The main site is hosted at `nuonstudio.pages.dev`. Run this command in a clean checkout to prepare the static files for Direct Upload.

```sh
node _scripts/build-pages.mjs
```

The command prints a new local directory for review. It copies tracked site assets without deploying them. Downloads and app updates use GitHub Releases.

## Legacy links

GitHub Pages builds the redirects from `main` with Jekyll. Add new page paths to [legacy.html](legacy.html) alongside the sitemap. The [redirect layout](_layouts/redirect.html) keeps query strings and fragments. Without JavaScript, visitors follow a static link to the corresponding page.

To check the generated redirects locally with Jekyll and `jekyll-redirect-from` installed, run

```sh
jekyll build
GITHUB_PAGES_DIR=_site node --test _tests/hosting.test.cjs
```
