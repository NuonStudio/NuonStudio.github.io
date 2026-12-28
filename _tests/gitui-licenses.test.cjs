// Run with node --test _tests/gitui-licenses.test.cjs from the site root.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {test} = require('node:test');

const read = name => readFileSync('gitui/licenses/' + name, 'utf8');
const {packages, texts} = JSON.parse(read('notices.js').trim().replace(/^const gituiNotices = /, '').replace(/;$/, ''));

test('site includes only the three featured projects and their notices', () => {
  assert.deepEqual(packages.map(p => p.name).sort(), ['OpenSSL', 'libgit2', 'libssh2']);
  const referenced = new Set();
  for (const pkg of packages) {
    assert.deepEqual(Object.keys(pkg).sort(), ['files', 'license', 'name', 'url']);
    assert.match(pkg.url, /^https:\/\/github\.com\/[\w-]+\/[\w-]+$/);
    assert.ok(pkg.license && pkg.files.length);
    for (const file of pkg.files) {
      assert.deepEqual(Object.keys(file).sort(), ['name', 'text']);
      assert.ok(file.name && texts[file.text].trim());
      referenced.add(file.text);
    }
  }
  assert.deepEqual(referenced, new Set(texts.keys()));
});

test('acknowledgments retain licensing terms without search or package versions', () => {
  assert.doesNotMatch(read('index.html'), /class="version"|type="search"/);
  assert.doesNotMatch(readFileSync('assets/licenses.js', 'utf8'), /pkg\.version|\.version\b/);
  assert.doesNotMatch(readFileSync('assets/licenses.css', 'utf8'), /\.version\b/);
  const libgit2 = packages.find(pkg => pkg.name === 'libgit2');
  assert.ok(libgit2.files.some(file => texts[file.text].includes('LINKING EXCEPTION')));
});
