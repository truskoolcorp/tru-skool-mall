const { readFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');

const root = resolve(__dirname, '..');
const live = process.argv.includes('--live') ? 'https://mall.truskool.net' : null;
const cacheKey = String(Date.now());
const checks = [
  ['cs-walkthrough.html', [
    ['loads the VIP fireplace component', /<script\b[^>]*src="(?:\/)?js\/cs-vip-fireplace\.js(?:\?[^"]*)?"/],
    ['mounts a shared fireplace', /cs-vip-fireplace="shared:\s*true"/],
    ['loads the indoor mall sightline', /mall-entrance-sightline\.js/],
  ]],
  ['js/cs-vip-fireplace.js', [
    ['opens the actual room divider', /wall\|partition\|divider\|panel/],
    ['lights both faces', /this\.backLight\s*=\s*this\.light\.clone\(\)/],
  ]],
  ['js/cs-room-experiences.js', [
    ['centers both shared-wall monitors on the fireplace', /\[24\.905,\s*1\.675,\s*hearthCenterZ\][\s\S]*\[25\.16,\s*1\.99,\s*hearthCenterZ\]/],
  ]],
  ['wanderlust-showroom.html', [
    ['loads the indoor mall sightline', /mall-entrance-sightline\.js/],
    ['provides an indoor mall return route', /href="(?:\/)?index\.html#wanderlust-exit"/],
  ]],
  ['js/brand-showroom.js', [
    ['builds the Wanderlust indoor exit', /MallEntranceSightline\.build\(scene,/],
    ['adds the pinned travel map and Tenerife clock', /Pinned world travel map[\s\S]*Tenerife globe clock/],
    ['keeps the third Anatolian runner', /Central Anatolian passage runner/],
    ['wraps the coastline fully around the windows', /CylinderGeometry\(33,\s*33,[\s\S]{1,140}?Math\.PI \* 2\)/],
  ]],
];

async function load(path) {
  if (!live) return readFile(resolve(root, path), 'utf8');
  const response = await fetch(live + '/' + path + '?room-release-check=' + cacheKey, {
    signal: AbortSignal.timeout(20000),
  });
  assert(response.ok, path + ' returned HTTP ' + response.status);
  return response.text();
}

async function main() {
  const outcomes = await Promise.allSettled(checks.map(async ([path, rules]) => {
    const source = await load(path);
    for (const [description, pattern] of rules) {
      assert(pattern.test(source), path + ' no longer ' + description);
    }
    console.log('Room release verified: ' + path);
  }));
  for (const outcome of outcomes) {
    if (outcome.status !== 'rejected') continue;
    console.error(outcome.reason.message);
    process.exitCode = 1;
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
