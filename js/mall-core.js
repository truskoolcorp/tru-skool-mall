/* ═══════════════════════════════════════════════════════════
   TRU SKOOL MALL — Core Engine
   Mode switching, teleportation, zone detection, minimap
   ═══════════════════════════════════════════════════════════ */

// ─── State ───
const MallState = {
  mode: null,          // 'virtual' | 'ar' | 'vr'
  currentZone: 'Grand Entrance',
  currentGuide: 'laviche',
  get voiceEnabled() { return window.MallVoiceInput?.getSpokenReplies() ?? false; },
  chatOpen: false,       // opt-in — user clicks 💬 to open
  mapOpen: false,
};

// ─── Teleport Positions ───
const TELEPORT_POSITIONS = {
  'entrance':         { x: 3.2,  y: 0,   z: 14, yaw: 0, label: 'Grand Entrance' },
  'concrete-rose':    { x: -7,   y: 0,   z: -8,  label: 'Concrete Rose™' },
  'concrete-rose-foyer': { x: -2.9, y: 0, z: -8, yaw: Math.PI / 2, label: 'Concrete Rose™' },
  'bijadi-foyer': { x: 2.9, y: 0, z: -8, yaw: -Math.PI / 2, label: 'BiJaDi' },
  'wanderlust-foyer': { x: -2.9, y: 0, z: -38, yaw: Math.PI / 2, label: 'Wanderlust' },
  'bijadi':           { x: 7,    y: 0,   z: -8,  label: 'BiJaDi' },
  'faithfully-faded': { x: -7,   y: 0,   z: -22, label: 'Faithfully Faded®' },
  'hoe':              { x: 7,    y: 0,   z: -22, label: 'H.O.E.™' },
  'faithfully-faded-foyer': { x: -2.9, y: 0, z: -22, yaw: Math.PI / 2, label: 'Faithfully Faded®' },
  'hoe-foyer': { x: 2.9, y: 0, z: -22, yaw: -Math.PI / 2, label: 'H.O.E.™' },
  'wanderlust':       { x: -7,   y: 0,   z: -38, label: 'Wanderlust' },
  'cafe-sativa':      { x: 13,   y: 0,   z: -18, yaw: -Math.PI / 2, label: 'Café Sativa®' },
  'verse-alkemist-exit': { x: 0, y: 0, z: -52.5, yaw: Math.PI, label: 'Mall Corridor' },
  'verse-alkemist':   { x: 0,    y: 0,   z: -52.9, yaw: 0, label: 'The Verse Alkemist' },

  // Exit routes land on the corridor side and face along the concourse.
  'concrete-rose-exit':    { x: -2.9, y: 0, z: -8,  yaw: 0, label: 'Mall Corridor' },
  'bijadi-exit':           { x: 2.9,  y: 0, z: -8,  yaw: 0, label: 'Mall Corridor' },
  'faithfully-faded-exit': { x: -2.9, y: 0, z: -22, yaw: 0, label: 'Mall Corridor' },
  'hoe-exit':              { x: 2.9,  y: 0, z: -22, yaw: 0, label: 'Mall Corridor' },
  'wanderlust-exit':       { x: -2.9, y: 0, z: -38, yaw: 0, label: 'Mall Corridor' },
  'cafe-sativa-exit':      { x: 11.6, y: 0, z: -18, yaw: 0, label: 'Mall Corridor' },
};

// ─── Zone Trigger Definitions ───
const ZONES = [
  { id: 'entrance',         pos: {x:0, z:3},   size: {w:10, d:4},  label: 'Grand Entrance',    guide: 'laviche' },
  { id: 'concrete-rose',    pos: {x:-7, z:-8},  size: {w:8.4, d:8},   label: 'Concrete Rose™',     guide: 'laviche' },
  { id: 'bijadi',           pos: {x:7, z:-8},   size: {w:8.4, d:8},   label: 'BiJaDi',            guide: 'laviche' },
  { id: 'faithfully-faded', pos: {x:-7, z:-22}, size: {w:8.4, d:8},   label: 'Faithfully Faded®',  guide: 'ahnika' },
  { id: 'hoe',              pos: {x:7, z:-22},  size: {w:8.4, d:8},   label: 'H.O.E.™',            guide: 'laviche' },
  { id: 'wanderlust',       pos: {x:-7, z:-38}, size: {w:8.4, d:8},   label: 'Wanderlust',        guide: 'ginger' },
  { id: 'cafe-sativa',      pos: {x:27, z:-29}, size: {w:22, d:22},  label: 'Cafe Sativa',       guide: 'laviche' },
  { id: 'verse-alkemist',   pos: {x:0, z:-58},  size: {w:12, d:10.3}, label: 'The Verse Alkemist', guide: 'laviche' },
];

// ═══════════════════════════════════════════════════
// MODE MANAGEMENT
// ═══════════════════════════════════════════════════

function enterMall(mode) {
  MallState.mode = mode;

  // Hide mode selector
  document.getElementById('mode-selector').classList.add('hidden');
  // Show HUD
  document.getElementById('hud').classList.remove('hidden');

  const scene = document.getElementById('mall-scene');

  switch(mode) {
    case 'virtual':
      // Standard first-person browser mode (default A-Frame)
      console.log('[Mall] Entering Virtual mode');
      break;

    case 'ar':
      // 8th Wall AR mode
      console.log('[Mall] Entering AR mode');
      initARMode();
      break;

    case 'vr':
      // WebXR VR headset mode
      console.log('[Mall] Entering VR mode');
      if (scene.enterVR) {
        scene.enterVR();
      }
      break;
  }

  // Start zone detection loop
  startZoneDetection();

  // Start minimap
  initMinimap();

  // Initialize ambient audio
  if (typeof AmbientAudio !== 'undefined') {
    AmbientAudio.init();
  }

  // Trigger entrance greeting
  if (typeof GuideSystem !== 'undefined') {
    GuideSystem.greet('entrance');
  }

  // Hide move hint after 6 seconds
  setTimeout(() => {
    const hint = document.getElementById('move-hint');
    if (hint) hint.style.opacity = '0';
    setTimeout(() => { if (hint) hint.style.display = 'none'; }, 500);
  }, 6000);
}

function showModeSelector() {
  document.getElementById('mode-selector').classList.remove('hidden');
  document.getElementById('hud').classList.add('hidden');
}

// ═══════════════════════════════════════════════════
// AR MODE (8th Wall Integration)
// ═══════════════════════════════════════════════════

function initARMode() {
  // Check if 8th Wall engine is loaded
  if (typeof XR8 === 'undefined') {
    console.warn('[Mall] 8th Wall engine not loaded. To enable AR:');
    console.warn('  1. Download xr-standalone.zip from https://8th.io/xrjs');
    console.warn('  2. Unzip into project /xr/ folder');
    console.warn('  3. Uncomment the script tag in index.html');

    addChatMessage('laviche',
      'AR mode requires 8th Wall engine setup. For now, exploring in virtual mode — you can still see everything, darling. 💎'
    );

    // Fallback to virtual mode
    MallState.mode = 'virtual';
    return;
  }

  // Initialize 8th Wall
  const onxrloaded = () => {
    XR8.addCameraPipelineModules([
      XR8.GlTextureRenderer.pipelineModule(),
      XR8.Threejs.pipelineModule(),
      XR8.XrController.pipelineModule(),
      window.LandingPage && window.LandingPage.pipelineModule(),
    ].filter(Boolean));

    const canvas = document.querySelector('canvas');
    if (canvas) {
      XR8.run({ canvas, allowedDevices: XR8.XrConfig.device().ANY });
    }
  };

  window.XR8 ? onxrloaded() : window.addEventListener('xrloaded', onxrloaded);
}

// ═══════════════════════════════════════════════════
// TELEPORTATION
// ═══════════════════════════════════════════════════

function teleportTo(locationId) {
  if (locationId === 'cafe-sativa-foyer') {
    window.location.assign('cs-walkthrough.html');
    return;
  }
  const pos = TELEPORT_POSITIONS[locationId];
  if (!pos) return;

  const rig = document.getElementById('camera-rig');
  if (!rig) return;

  // Smooth fade transition
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 9998;
    background: black; opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
  `;
  document.body.appendChild(overlay);

  // Fade to black
  requestAnimationFrame(() => { overlay.style.opacity = '1'; });

  setTimeout(() => {
    // Move player
    rig.setAttribute('position', `${pos.x} ${pos.y} ${pos.z}`);

    if (pos.yaw !== undefined && MallState.mode === 'virtual') {
      rig.object3D.rotation.y = pos.yaw;
    }

    // Center the camera relative to the rig.
    var cam = document.getElementById('camera');
    if (cam) {
      var lookComp = cam.components['look-controls'];
      if (lookComp) {
        lookComp.pitchObject.rotation.x = 0;
        lookComp.yawObject.rotation.y = 0; // Face into mall (-Z direction)
      }
    }

    // Update zone
    MallState.currentZone = pos.label;
    document.getElementById('location-label').textContent = pos.label;
    document.getElementById('verse-arrival-actions')?.classList.toggle('hidden', pos.label !== 'The Verse Alkemist');

    // Transition ambient audio
    if (typeof AmbientAudio !== 'undefined') {
      AmbientAudio.transitionTo(pos.label);
    }

    // Fade back
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 400);

    // Trigger zone narration
    if (typeof GuideSystem !== 'undefined') {
      GuideSystem.greet(locationId);
    }
  }, 350);

  // Note: callers are responsible for closing their own UI surfaces.
  // toggleToStore() closes the Store Directory; the minimap stays open
  // so you can see where you teleported to.
}

// ═══════════════════════════════════════════════════
// ZONE DETECTION (proximity-based)
// ═══════════════════════════════════════════════════

let zoneCheckInterval = null;

function startZoneDetection() {
  if (zoneCheckInterval) return;

  zoneCheckInterval = setInterval(() => {
    const rig = document.getElementById('camera-rig');
    if (!rig) return;

    const pos = rig.object3D.position;
    const px = pos.x;
    const pz = pos.z;

    let detectedZone = null;
    for (const zone of ZONES) {
      const halfW = zone.size.w / 2;
      const halfD = zone.size.d / 2;
      if (px >= zone.pos.x - halfW && px <= zone.pos.x + halfW &&
          pz >= zone.pos.z - halfD && pz <= zone.pos.z + halfD) {
        detectedZone = zone;
        break;
      }
    }

    if (!detectedZone) {
      detectedZone = { id: 'corridor', label: 'Mall Corridor', guide: 'laviche' };
    }
    if (detectedZone.label !== MallState.currentZone) {
      MallState.currentZone = detectedZone.label;
      MallState.currentGuide = detectedZone.guide;

      document.getElementById('location-label').textContent = detectedZone.label;
      document.getElementById('verse-arrival-actions')?.classList.toggle('hidden', detectedZone.id !== 'verse-alkemist');

      // Switch chat persona
      if (typeof GuideSystem !== 'undefined') {
        if (!MallState.selectedGuide) GuideSystem.switchGuide(detectedZone.guide, detectedZone.id);
      }

      // Transition ambient audio
      if (typeof AmbientAudio !== 'undefined') {
        AmbientAudio.transitionTo(detectedZone.label);
      }

      console.log(`[Mall] Entered zone: ${detectedZone.label} (guide: ${detectedZone.guide})`);
    }
  }, 500);
}

// ═══════════════════════════════════════════════════
// UI TOGGLES
// ═══════════════════════════════════════════════════

const mallMicrophone = window.MallVoiceInput?.attach({
  controls: document.getElementById('chat-input-area'),
  send(question) {
    window.ChatEngine.send(question);
  },
  available: () => MallState.chatOpen,
});

function toggleChat() {
  const panel = document.getElementById('chat-panel');
  MallState.chatOpen = !MallState.chatOpen;
  panel.classList.toggle('chat-open', MallState.chatOpen);
  panel.inert = !MallState.chatOpen;
  if (!MallState.chatOpen) {
    MallState.selectedGuide = null;
    mallMicrophone?.cancel();
  }
  document.getElementById('btn-chat').classList.toggle('active', MallState.chatOpen);

  // When the user opens chat for the first time, greet them from the
  // current zone's guide so the panel isn't empty.
  if (MallState.chatOpen && typeof GuideSystem !== 'undefined') {
    var zone = null;
    for (const z of ZONES) {
      if (z.label === MallState.currentZone) { zone = z; break; }
    }
    if (zone) GuideSystem.greet(zone.id);
  }
}

window.openAvatarChat = function (guide) {
  if (typeof GuideSystem === 'undefined' || !GuideSystem.personas[guide]) return;
  if (MallState.selectedGuide !== guide) {
    mallMicrophone?.cancel();
    window.VoiceNarration?.stop();
  }
  MallState.selectedGuide = guide;
  GuideSystem.switchGuide(guide, '');
  MallState.chatOpen = true;
  const panel = document.getElementById('chat-panel');
  panel.inert = false;
  panel.classList.add('chat-open');
  document.getElementById('btn-chat').classList.add('active');
  GuideSystem.greetAvatar(guide);
};

function toggleMap() {
  // Option B: 🗺 button shows the minimap ("where am I"), 🏪 shows the
  // Store Directory ("take me somewhere"). Previously 🗺 opened a text
  // teleport list that duplicated the Directory.
  MallState.mapOpen = !MallState.mapOpen;
  const mm = document.getElementById('minimap');
  if (mm) mm.classList.toggle('hidden', !MallState.mapOpen);
  document.getElementById('btn-map').classList.toggle('active', MallState.mapOpen);
}

function toggleMusic() {
  if (typeof AmbientAudio !== 'undefined') {
    const isOn = AmbientAudio.toggle();
    document.getElementById('btn-music').classList.toggle('active', isOn);
  }
}

// ═══════════════════════════════════════════════════
// MINIMAP
// ═══════════════════════════════════════════════════

let minimapCtx = null;

function initMinimap() {
  const canvas = document.getElementById('minimap-canvas');
  if (!canvas) return;
  minimapCtx = canvas.getContext('2d');

  // Draw minimap periodically
  setInterval(drawMinimap, 200);
}

function drawMinimap() {
  if (!minimapCtx) return;
  const ctx = minimapCtx;
  const W = 240, H = 320;

  // Clear
  ctx.fillStyle = '#0a0a14';
  ctx.fillRect(0, 0, W, H);

  // Scale: map world coords to canvas
  // World: x from -15 to 15 (width 30), z from -70 to 10 (depth 80)
  const mapX = (wx) => ((wx + 15) / 30) * W;
  const mapY = (wz) => ((wz + 70) / 80) * (H - 20) + 10;

  // Draw corridor
  ctx.fillStyle = '#1a1a24';
  ctx.fillRect(mapX(-15), mapY(-70), mapX(15) - mapX(-15), mapY(10) - mapY(-70));

  // Draw stores
  const storeColors = {
    'concrete-rose': '#c94060',
    'bijadi': '#d4c0a8',
    'faithfully-faded': '#FFADED',
    'hoe': '#e8c060',
    'wanderlust': '#60c890',
    'cafe-sativa': '#c09060',
    'verse-alkemist': '#a060e0',
  };

  for (const zone of ZONES) {
    if (zone.id === 'entrance') continue;
    ctx.fillStyle = storeColors[zone.id] || '#444';
    ctx.globalAlpha = 0.3;
    const x = mapX(zone.pos.x - zone.size.w/2);
    const y = mapY(zone.pos.z - zone.size.d/2);
    const w = (zone.size.w / 30) * W;
    const h = (zone.size.d / 80) * (H - 20);
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;

    // Store label
    ctx.fillStyle = storeColors[zone.id] || '#888';
    ctx.font = '9px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(zone.label, mapX(zone.pos.x), mapY(zone.pos.z) + 3);
  }

  // Draw player position
  const rig = document.getElementById('camera-rig');
  if (rig) {
    const pos = rig.getAttribute('position');
    const px = mapX(pos.x);
    const py = mapY(pos.z);

    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a84c';
    ctx.fill();
    ctx.strokeStyle = '#ffe0a0';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// ═══════════════════════════════════════════════════
// KEYBOARD SHORTCUTS
// ═══════════════════════════════════════════════════

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;

  // Require Shift-modifier so WASD movement keys (and arrow keys)
  // don't double-fire UI panels. Ignore ctrl/alt/meta entirely so
  // the browser's own shortcuts (Cmd-D bookmark, etc.) pass through.
  if (!e.shiftKey) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;

  switch(e.key.toLowerCase()) {
    // Option B nav model (Shift-modified):
    //   Shift+T or Shift+M → toggle minimap ("where am I")
    //   Shift+D            → toggle store directory ("take me somewhere")
    //   Shift+C            → toggle chat
    //   Shift+N            → toggle music
    case 't': toggleMap(); e.preventDefault(); break;
    case 'm': toggleMap(); e.preventDefault(); break;
    case 'd': toggleDirectory(); e.preventDefault(); break;
    case 'c': toggleChat(); e.preventDefault(); break;
    case 'n': toggleMusic(); e.preventDefault(); break;
  }
});

// ═══════════════════════════════════════════════════
// HELPER: Add chat message to panel
// ═══════════════════════════════════════════════════

function addChatMessage(persona, text) {
  const container = document.getElementById('chat-messages');
  if (!container) return;

  const msg = document.createElement('div');
  msg.className = 'msg guide';
  msg.innerHTML = `
    <div class="msg-avatar ${persona}"></div>
    <div class="msg-body">${text}</div>
  `;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function addUserMessage(text) {
  const container = document.getElementById('chat-messages');
  if (!container) return;

  const msg = document.createElement('div');
  msg.className = 'msg user';
  const body = document.createElement('div');
  body.className = 'msg-body';
  body.textContent = text;
  msg.appendChild(body);
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

// Export for other modules
window.MallState = MallState;
window.enterMall = enterMall;
window.showModeSelector = showModeSelector;
window.teleportTo = teleportTo;
window.toggleChat = toggleChat;
window.toggleMap = toggleMap;
window.toggleMusic = toggleMusic;
window.addChatMessage = addChatMessage;
window.addUserMessage = addUserMessage;
window.TELEPORT_POSITIONS = TELEPORT_POSITIONS;

// ═══════════════════════════════════════════════════
// HELP OVERLAY
// ═══════════════════════════════════════════════════

function toggleHelp() {
  var overlay = document.getElementById('help-overlay');
  if (!overlay) return;
  overlay.classList.toggle('hidden');
  document.getElementById('btn-help').classList.toggle('active', !overlay.classList.contains('hidden'));
}
window.toggleHelp = toggleHelp;

// ═══════════════════════════════════════════════════
// STORE DIRECTORY
// ═══════════════════════════════════════════════════

function setDirectoryOpen(open) {
  const panel = document.getElementById('directory-panel');
  const button = document.getElementById('btn-directory');
  if (!panel || !button) return;
  panel.classList.toggle('hidden', !open);
  button.classList.toggle('active', open);
  button.setAttribute('aria-expanded', String(open));
  if (open) panel.querySelector('.dir-close')?.focus();
  else if (panel.contains(document.activeElement)) button.focus();
}
function toggleDirectory() {
  const panel = document.getElementById('directory-panel');
  if (panel) setDirectoryOpen(panel.classList.contains('hidden'));
}
window.toggleDirectory = toggleDirectory;

document.addEventListener('keydown', event => {
  const panel = document.getElementById('directory-panel');
  if (event.key === 'Escape' && panel && !panel.classList.contains('hidden')) {
    event.preventDefault();
    setDirectoryOpen(false);
  }
}, true);

function teleportToStore(storeId) {
  setDirectoryOpen(false);

  // Use existing teleport system
  if (typeof teleportTo === 'function') {
    teleportTo(storeId);
  }
}
window.teleportToStore = teleportToStore;

// ═══════════════════════════════════════════════════
// WELCOME TOOLTIP
// ═══════════════════════════════════════════════════

function showWelcome() {
  var tooltip = document.getElementById('welcome-tooltip');
  if (!tooltip) return;
  // Only show welcome to first-time visitors. Once dismissed (or auto-hidden),
  // remember so subsequent visits don't re-open the tooltip.
  try {
    if (localStorage.getItem('mall_welcome_seen') === '1') return;
  } catch (e) { /* localStorage unavailable — fall through and show */ }
  tooltip.classList.remove('hidden');
  // Auto-dismiss after 8 seconds
  setTimeout(function() { dismissWelcome(); }, 8000);
}

function dismissWelcome() {
  var tooltip = document.getElementById('welcome-tooltip');
  if (tooltip) tooltip.classList.add('hidden');
  try { localStorage.setItem('mall_welcome_seen', '1'); } catch (e) {}
}
window.dismissWelcome = dismissWelcome;

// Show welcome 2 seconds after entering mall
var _origEnterMall = window.enterMall;
window.enterMall = function(mode) {
  _origEnterMall(mode);
  setTimeout(showWelcome, 2000);
};

// ═══════════════════════════════════════════════════
// HASH ROUTING — auto-teleport on page load
// ═══════════════════════════════════════════════════
// When index.html is loaded with a hash like #cafe-sativa-foyer
// (typically from a sub-scene like cs-bar.html exiting back),
// auto-skip the mode selector and teleport the player to that
// location once the mall scene is ready.
//
// Usage from a sub-scene:
//   window.location.href = 'index.html#cafe-sativa-foyer';
//
// The hash MUST match a key in TELEPORT_POSITIONS. Unknown hashes
// fall through to the normal landing-page flow (mode selector
// shown, player spawns at default entrance).
//
// Why hash and not query param: the browser doesn't reload when
// only a hash changes — keeps the option open later for SPA-style
// navigation between same-mall locations without page refresh.
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    const rig = document.getElementById('camera-rig');
    const scene = document.querySelector('a-scene');
    const cameraLook = () => document.getElementById('camera')?.components['look-controls'];
    function saveReturnVisit() {
      if (!scene?.hasLoaded || !rig || MallState.mode !== 'virtual' ||
          document.getElementById('hud').classList.contains('hidden')) return;
      const { x, y, z } = rig.object3D.position;
      const look = cameraLook();
      try {
        history.replaceState({ ...history.state, mallVisit: {
          x, y, z, yaw: rig.object3D.rotation.y,
          lookYaw: look?.yawObject?.rotation.y ?? 0,
          pitch: look?.pitchObject?.rotation.x ?? 0,
        } }, '');
      } catch { /* The browser may restrict history updates during navigation. */ }
    }
    window.addEventListener('pagehide', saveReturnVisit);
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href]');
      if (link && !link.target && !link.hasAttribute('download') && !event.ctrlKey &&
          !event.metaKey && !event.shiftKey && !event.altKey) saveReturnVisit();
    }, true);
    const visit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
      ? history.state?.mallVisit : null;
    if (scene && rig && visit && ['x', 'y', 'z', 'yaw', 'lookYaw', 'pitch'].every(key => Number.isFinite(visit[key]))) {
      const restoreVisit = () => {
        window.enterMall('virtual');
        rig.setAttribute('position', { x: visit.x, y: visit.y, z: visit.z });
        rig.object3D.rotation.y = visit.yaw;
        const look = cameraLook();
        if (look?.yawObject) look.yawObject.rotation.y = visit.lookYaw;
        if (look?.pitchObject) look.pitchObject.rotation.x = visit.pitch;
      };
      if (scene.hasLoaded) restoreVisit();
      else scene.addEventListener('loaded', restoreVisit, { once: true });
      return;
    }
    var hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    if (hash === 'cafe-sativa-foyer') {
      window.location.replace('cs-walkthrough.html');
      return;
    }
    if (!TELEPORT_POSITIONS[hash]) {
      console.log('[HashRoute] hash present but unknown:', hash);
      return;
    }
    console.log('[HashRoute] entering mall and teleporting to:', hash);

    // Auto-dismiss the mode selector — user is returning from a
    // sub-scene, not visiting fresh, so they shouldn't have to
    // re-pick their mode. Default to 'virtual' (browser).
    if (typeof window.enterMall === 'function') {
      window.enterMall('virtual');
    } else {
      // Fallback: just hide the overlay manually
      var sel = document.getElementById('mode-selector');
      if (sel) sel.classList.add('hidden');
      var hud = document.getElementById('hud');
      if (hud) hud.classList.remove('hidden');
    }

    // Teleport AFTER the scene is fully loaded — the rig's position
    // setter only takes effect once the camera-rig entity is in
    // the DOM with its position attribute initialized.
    if (!scene) return;

    function doTeleport() {
      // Slight delay so any spawn-time logic (zone detection,
      // ambient audio, greetings) settles before we override.
      setTimeout(function () {
        if (typeof window.teleportTo === 'function') {
          window.teleportTo(hash);
        }
      }, 200);
    }

    if (scene.hasLoaded) {
      doTeleport();
    } else {
      scene.addEventListener('loaded', doTeleport);
    }
  });
})();

// ═══════════════════════════════════════════════════
// TEXTURE QUALITY — patch anisotropy on existing textures
// ═══════════════════════════════════════════════════
// A-Frame's renderer="anisotropy: 16" sets the default for new
// textures but doesn't retroactively fix ones loaded from
// <a-assets>. After the scene loads, walk the whole object graph
// and boost every texture's anisotropy to the GPU max.
// Eliminates the heavy moiré/pixelation on long floor planes
// (corridor, arcade) viewed at grazing angles.
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var scene = document.querySelector('a-scene');
    if (!scene) return;
    scene.addEventListener('loaded', function () {
      try {
        var renderer = scene.renderer;
        if (!renderer) return;
        var maxAniso = renderer.capabilities.getMaxAnisotropy();
        var count = 0;
        scene.object3D.traverse(function (obj) {
          if (obj.material) {
            var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach(function (m) {
              ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach(function (prop) {
                if (m[prop] && m[prop].anisotropy !== maxAniso) {
                  m[prop].anisotropy = maxAniso;
                  m[prop].needsUpdate = true;
                  count++;
                }
              });
            });
          }
        });
        console.log('[TextureQuality] boosted anisotropy to', maxAniso, 'on', count, 'textures');
      } catch (e) {
        console.warn('[TextureQuality] patch failed:', e);
      }
    });
  });
})();

// The touch pad drives the same movement and collision path as the keyboard.
document.querySelectorAll('[data-mall-key]').forEach(button => {
  const key = button.dataset.mallKey;
  let pressedAt = 0;
  let pulse;
  function setPressed(pressed) {
    const tank = document.getElementById('camera-rig')?.components['tank-controls'];
    if (tank) tank.keys[key] = pressed;
  }
  button.addEventListener('pointerdown', event => {
    clearTimeout(pulse);
    pressedAt = performance.now();
    button.setPointerCapture(event.pointerId);
    setPressed(true);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(event, () => setPressed(false));
  }
  button.addEventListener('click', event => {
    if (event.detail !== 0 && performance.now() - pressedAt > 180) return;
    clearTimeout(pulse);
    setPressed(true);
    pulse = setTimeout(() => setPressed(false), 180);
  });
});

const mallJoystick = document.getElementById('mall-joystick');
if (mallJoystick) {
  const knob = mallJoystick.firstElementChild;
  let activePointer;
  function setJoystick(x, y) {
    const tank = document.getElementById('camera-rig')?.components['tank-controls'];
    if (tank) {
      tank.keys.ArrowLeft = x < -.23;
      tank.keys.ArrowRight = x > .23;
      tank.keys.ArrowUp = y < -.23;
      tank.keys.ArrowDown = y > .23;
    }
    knob.style.transform = 'translate(' + 25*x + 'px,' + 25*y + 'px)';
  }
  function updateJoystick(event) {
    const rect = mallJoystick.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / 30;
    const y = (event.clientY - rect.top - rect.height / 2) / 30;
    const scale = Math.max(1, Math.hypot(x, y));
    setJoystick(x / scale, y / scale);
  }
  mallJoystick.addEventListener('pointerdown', event => {
    if (activePointer !== undefined || event.button !== 0) return;
    activePointer = event.pointerId;
    mallJoystick.setPointerCapture(activePointer);
    updateJoystick(event);
  });
  mallJoystick.addEventListener('pointermove', event => {
    if (event.pointerId === activePointer) updateJoystick(event);
  });
  function releaseJoystick() {
    activePointer = undefined;
    setJoystick(0, 0);
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    mallJoystick.addEventListener(event, input => {
      if (input.pointerId === activePointer) releaseJoystick();
    });
  }
  window.addEventListener('blur', () => {
    if (activePointer !== undefined) releaseJoystick();
  });
}
