// Prepare a standalone static site for Cloudflare Pages Direct Upload.
import {execFileSync} from 'node:child_process';
import {copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';

const primary = 'nuonstudio.pages.dev';
const host = process.argv[2] ?? primary;
if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.pages\.dev$/.test(host)) {
  throw new Error('Supply a valid project hostname, e.g. ' + primary);
}
const root = join(import.meta.dirname, '..');
const output = mkdtempSync(join(tmpdir(), 'nuonstudio-pages-'));
const files = execFileSync('git', ['ls-files', '-z'], {cwd: root, encoding: 'utf8'}).split('\0');
const top = new Set(['index.html', '404.html', 'studio.css', 'studio.js', 'preferences.js',
  'manifest.webmanifest', 'robots.txt', 'sitemap.xml', 'llms.txt']);
const asset = /^(?:assets|gitui|locales|ngit|nterm|nuon|support)\/[a-z0-9/-]+\.(?:html|css|js|png|svg|webp|mp3|csv)$/i;

for (const path of files) {
  if (!top.has(path) && !asset.test(path)) continue;
  const source = join(root, path);
  if (!lstatSync(source).isFile()) throw new Error('Expected a regular file at ' + path);
  const target = join(output, path);
  mkdirSync(dirname(target), {recursive: true});
  if (host !== primary && /\.(html|txt|xml)$/.test(path)) {
    const text = readFileSync(source, 'utf8');
    writeFileSync(target, text.replaceAll('https://' + primary + '/', 'https://' + host + '/'));
  } else {
    copyFileSync(source, target);
  }
}
console.log(output);
