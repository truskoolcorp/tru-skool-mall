const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('js/cs-room-experiences.js', 'utf8');
function load() {
  const videos = [], exhibits = [], pauses = [], sound = [];
  const dialog = { open: false, showModal() { this.open = true; } };
  class Element {
    constructor() { this.handlers = {}; this.attrs = {}; this.paused = true; this.style = {}; }
    addEventListener(event, fn) { this.handlers[event] = fn; }
    set src(value) { this.attrs.src = value; } get src() { return this.attrs.src; }
    getAttribute(key) { return this.attrs[key]; } hasAttribute(key) { return key in this.attrs; }
    play() { this.paused = false; this.plays = (this.plays || 0) + 1; return Promise.resolve(); }
    pause() { this.paused = true; }
    getContext() { return { fillRect() {}, strokeRect() {}, fillText() {} }; }
  }
  class Mesh { constructor() { this.position = { set() {} }; this.rotation = {}; } add() {} }
  const document = { hidden: false, body: { append() {} }, addEventListener() {}, createElement(tag) { const el = new Element(); if (tag === 'video') videos.push(el); return el; } };
  const context = {
    dialog, document, window: {}, pauseMonitors: pauses, soundMonitors: sound, exhibits,
    THREE: { Mesh, MeshStandardMaterial: class {}, BoxGeometry: class {}, CanvasTexture: class {}, MeshBasicMaterial: class { constructor(x) { Object.assign(this,x); } }, PlaneGeometry: class {}, VideoTexture: class {}, Vector3: class {} },
    rooms: [{ room: 'Stage' }], roomSlug: () => 'stage',
    roomGuides: { stage: { intro: '/intro.mp4', instructions: '/guide.mp4' } },
    scene: { object3D: { add() {} } }, localStorage: { getItem() { return null; }, setItem() {} },
    soundEnabled: true, setRoomSound() {}, performance: { now: () => 1 },
    makeLabel: () => ({}), fetch: async () => ({ ok: false }), AbortSignal, monitorProgram: undefined,
  };
  vm.createContext(context);
  const start = source.indexOf('  function mountWallMonitor(');
  const end = source.indexOf('  function mountColdStonedSeating(', start);
  vm.runInContext(source.slice(start, end) + '\nthis.mount = mountWallMonitor;', context);
  const openStart = source.indexOf('  function open(render)');
  vm.runInContext(source.slice(openStart, source.indexOf("  directory.addEventListener", openStart)) + '\nthis.open = open;', context);
  context.mount({ slug: 'stage', feed: 'stage', name: 'Stage', position: [0,0,0], yaw: 0, width: 1, isWelcomeScreen: true, bounds: [-1,1,-1,1] });
  return { context, video: videos[0], monitor: exhibits[0], dialog, sound };
}
test('opening guide pauses monitor immediately; sound and frame updates cannot restart it', () => {
  const h = load(); const eye = { x: 0, z: 0 };
  h.monitor.updateScreen(true, eye);
  assert.equal(h.video.src, '/intro.mp4'); assert.equal(h.video.plays, 1);
  h.context.open(() => { assert.equal(h.video.paused, true); });
  h.sound[0](); h.monitor.updateScreen(true, eye);
  assert.equal(h.video.plays, 1);
  h.dialog.open = false; h.monitor.updateScreen(true, eye);
  assert.equal(h.video.plays, 2); assert.equal(h.video.src, '/intro.mp4');
  h.video.handlers.ended(); assert.equal(h.video.src, '/guide.mp4');
});
test('hidden page and leaving the room pause playback without restarting from sound changes', () => {
  const h = load(); h.monitor.updateScreen(true, { x: 0, z: 0 });
  h.context.document.hidden = true; h.monitor.updateScreen(true, { x: 0, z: 0 }); h.sound[0]();
  assert.equal(h.video.paused, true); assert.equal(h.video.plays, 1);
  h.context.document.hidden = false; h.monitor.updateScreen(false, { x: 5, z: 5 }); h.sound[0]();
  assert.equal(h.video.plays, 1);
});
