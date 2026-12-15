const { cp, mkdir, readdir } = require('node:fs/promises');
const { join, resolve } = require('node:path');
const { execFileSync } = require('node:child_process');

const root = resolve(__dirname, '..');
const destination = join(root, 'public');
const assetDirectories = new Set(['assets', 'css', 'js', 'media', 'panoramas', 'shared']);

async function build() {
  execFileSync(process.execPath, [join(__dirname, 'check-room-release.cjs')], { stdio: 'inherit' });
  await mkdir(destination, { recursive: true });
  const entries = await readdir(root, { withFileTypes: true });
  const siteEntries = entries.filter(entry => entry.isDirectory() ? assetDirectories.has(entry.name)
    : /\.(?:html|png|ico|webmanifest)$/.test(entry.name));
  await Promise.all(siteEntries.map(entry =>
    cp(join(root, entry.name), join(destination, entry.name), { recursive: entry.isDirectory() })
  ));
  console.log('Prepared public mall pages and assets. Server handlers remain in api/.');
}

build().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
