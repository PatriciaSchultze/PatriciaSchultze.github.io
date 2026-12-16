// Run "node scripts/version-assets.cjs" before committing changes to site CSS or JS.
const { readFileSync, writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { join } = require('node:path');
const root = join(__dirname, '..');

for (const name of ['index', 'projects', 'about', 'contact', 'legal']) {
  const file = join(root, name + '.html');
  const html = readFileSync(file, 'utf8');
  const updated = html.replace(/(src|href)="([\w-]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, attr, path) => {
    const source = readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n');
    const hash = createHash('sha256').update(source).digest('hex').slice(0, 12);
    return attr + '="' + path + '?v=' + hash + '"';
  });
  if (updated !== html) writeFileSync(file, updated);
}
