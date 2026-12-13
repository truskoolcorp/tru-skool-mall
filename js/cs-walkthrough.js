(() => {
  const model = document.getElementById('venue');
  const rig = document.getElementById('tour-rig');
  const camera = document.getElementById('tour-camera');
  const status = document.getElementById('tour-status');
  const standButton = document.getElementById('tour-stand');
  const spawn = { x: -3.2, z: -11.2 };
  const controls = document.querySelectorAll('.tour-controls button');
  let ready = false;
  let timeout;
  let forward;
  const maxMovementFrameMs = 200;
  const stick = document.getElementById('tour-stick');
  const knob = stick.firstElementChild;
  let pointer = null;
  let heldArrow = null;
  const repeatedArrows = new WeakSet();
  let stickX = 0;
  let stickY = 0;

  function centerStick() {
    heldArrow = null;
    pointer = null;
    stickX = stickY = 0;
    knob.style.transform = '';
  }

  function updateStick(event) {
    const bounds = stick.getBoundingClientRect();
    const radius = bounds.width * .32;
    const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
    const y = (event.clientY - bounds.top - bounds.height / 2) / radius;
    const scale = Math.max(1, Math.hypot(x, y));
    stickX = x / scale;
    stickY = y / scale;
    knob.style.transform = 'translate(' + stickX * radius + 'px,' + stickY * radius + 'px)';
  }

  stick.addEventListener('pointerdown', event => {
    if (!ready || pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    stick.setPointerCapture(pointer);
    updateStick(event);
  });
  stick.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) updateStick(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stick.addEventListener(type, event => {
      if (event.pointerId === pointer) centerStick();
    });
  }
  stick.addEventListener('beforexrselect', event => event.preventDefault());
  window.addEventListener('blur', centerStick);
  document.addEventListener('visibilitychange', centerStick);
  const tourScene = document.getElementById('tour-scene');
  const exitXR = document.getElementById('tour-exit-xr');
  let exitHold = 0;
  let snapTurnHeld = false;
  let exitingXR = false;

  function leaveXR() {
    if (exitingXR || !tourScene.renderer?.xr.getSession()) return;
    exitingXR = true;
    centerStick();
    Promise.resolve(tourScene.exitVR()).catch(error => {
      exitingXR = false;
      exitHold = 0;
    snapTurnHeld = false;
      console.error('Could not exit immersive mode', error);
    });
  }
  tourScene.addEventListener('enter-vr', () => {
    centerStick();
    exitXR.hidden = false;
    exitXR.textContent = tourScene.is('ar-mode') ? 'Exit AR' : 'Exit VR';
    exitHold = 0;
    exitingXR = false;
  });
  tourScene.addEventListener('exit-vr', () => {
    centerStick();
    exitXR.hidden = true;
    exitHold = 0;
    exitingXR = false;
  });
  exitXR.addEventListener('beforexrselect', event => event.preventDefault());
  exitXR.addEventListener('click', leaveXR);
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.querySelector('dialog[open]')) leaveXR();
  });

  function deadZone(value) {
    return Math.sign(value) * Math.max(0, Math.abs(value) - .16) / .84;
  }

  function moveAlongView(distance, activeCamera) {
    activeCamera.getWorldDirection(forward);
    const horizontal = Math.hypot(forward.x, forward.z);
    if (horizontal < .05) return;
    const position = rig.object3D.position;
    position.x += forward.x / horizontal * distance;
    position.z += forward.z / horizontal * distance;
  }

  function applyLocomotion(delta) {
    if (!delta || document.hidden || document.querySelector('dialog[open]')) {
      centerStick();
      snapTurnHeld = false;
      return;
    }
    const xr = rig.sceneEl.renderer?.xr;
    const session = xr?.getSession();
    if (exitingXR) return;
    const stickPressed = session && Array.from(session.inputSources).some(({gamepad}) =>
      gamepad?.mapping === 'xr-standard' && gamepad.buttons[3]?.pressed
    );
    exitHold = stickPressed ? exitHold + Math.min(delta, 50) : 0;
    if (exitHold >= 1000) {
      leaveXR();
      return;
    }
    const activeCamera = camera.getObject3D('camera');
    let x = stickX;
    let y = stickY;
    if (pointer === null && session) {
      for (const source of session.inputSources) {
        const axes = source.gamepad?.axes;
        if (source.gamepad?.mapping !== 'xr-standard' || !axes || axes.length < 4) continue;
        if (Math.hypot(axes[2], axes[3]) <= .16) continue;
        x = axes[2];
        y = axes[3];
        break;
      }
    }
    if (pointer === null && !session) {
      for (const gamepad of navigator.getGamepads?.() || []) {
        if (gamepad?.mapping !== 'standard' || gamepad.axes.length < 2) continue;
        const [turn, walk] = gamepad.axes;
        if (Math.hypot(turn, walk) <= .16) continue;
        x = turn;
        y = walk;
        break;
      }
    }
    if (heldArrow && performance.now() - heldArrow.started >= 160) {
      const button = heldArrow.button;
      repeatedArrows.add(button);
      x = -Number(button.dataset.turn || 0);
      y = -Number(button.dataset.walk || 0);
    }
    const dt = Math.min(delta, session ? 50 : maxMovementFrameMs) / 1000;
    if (session?.environmentBlendMode === 'opaque') {
      if (!snapTurnHeld && Math.abs(x) > .65) {
        rig.object3D.rotation.y -= Math.sign(x) * Math.PI / 6;
        snapTurnHeld = true;
      } else if (Math.abs(x) < .25) {
        snapTurnHeld = false;
      }
    } else {
      rig.object3D.rotation.y -= deadZone(x) * 1.6 * dt;
    }
    if (Math.abs(y) > .16 && activeCamera) {
      moveAlongView(-deadZone(y) * 2 * dt, session ? xr.getCamera() : activeCamera);
    }
  }
  let leaving = false;
  let arrivalYaw = -Math.PI / 2;

  const publicFloors = new Set([
    'Entry and host floor', 'Guest spine floor', 'Stage and cabaret floor',
    'Main Lounge and Horseshoe Bar floor', 'Gallery floor', 'Cold Stoned floor',
    'Show kitchen and class floor', 'Beach courtyard floor', 'Cigar terrace floor', 'VIP lounge floor',
    'At the Table floor', 'Restrooms floor',
  ].map(nodeName));
  const structuralWall = /^(Stage rear partition|Stage and Lounge partition|Stage west acoustic walnut|Lounge to (guest spine|courtyard)|Lounge–VIP divider|VIP to Cigar Terrace|Guest spine to |Entry (front|north|south|interior)|Gallery (west|rear|Cold Stoned divider)|Cold Stoned (exterior pickup|kitchen divider)|Show production kitchen divider|Show kitchen restroom divider|Restroom partition)/i;
  const corridorGlazing = /^(Stage rear partition|Lounge to guest spine|Guest spine to (Gallery|Cold Stoned|Show Kitchen))(?:[. ]?\d+)?$/i;
  const signs = document.getElementById('tour-signs');
  const publicSigns = [
    ['EXIT TO MALL', -3.9, 2.42, -11.57, 90],
    ['The Stage', 6, 2.45, -10.16, 180],
    ['Main Lounge', 17.6, 2.45, -10.08, 180],
    ['Gallery', 3.55, 2.45, -12.32, 0],
    ['Cold Stoned', 9.78, 2.45, -12.32, 0],
    ['Show Kitchen', 17.45, 2.45, -12.32, 0],
    ['Cigar Lounge', 24.91, 2.48, -6.72, -90],
    ['Beach Courtyard', 18, 2.65, -0.15, 180],
  ];

  // GLTFLoader removes reserved punctuation and spaces from node names.
  function nodeName(name) {
    return name.replace(/\s/g, '_').replace(/[\[\].:/]/g, '');
  }
  const floors = [];
  const walls = [];
  const previous = { ...spawn };

  function canWalk(x, z) {
    const radius = 0.18;
    // A player's shoulders can span two floor meshes at an open doorway.
    return [[-radius, 0], [radius, 0], [0, -radius], [0, radius]].every(([dx, dz]) =>
      floors.some(box => x + dx >= box.min.x - .01 && x + dx <= box.max.x + .01 &&
        z + dz >= box.min.z - .01 && z + dz <= box.max.z + .01)
    ) && !walls.some(box =>
      x > box.min.x - radius && x < box.max.x + radius &&
      z > box.min.z - radius && z < box.max.z + radius
    );
  }

  function resolveMovement() {
    if (leaving) return;
    const position = rig.object3D.position;
    const dx = position.x - previous.x;
    const dz = position.z - previous.z;
    const steps = Math.ceil(Math.hypot(dx, dz) / .08);
    if (steps && !standButton.hidden) standUp();
    for (let step = 0; step < steps; step++) {
      const x = previous.x + dx / steps;
      const z = previous.z + dz / steps;
      // The entrance floor ends at x=-4. Trigger before the body reaches its collision edge.
      if (previous.x >= -3.72 && x < -3.72 && previous.z > -12.64 && previous.z < -10.49) {
        endVisit();
        window.location.assign('index.html#cafe-sativa-exit');
        return;
      }
      if (canWalk(x, previous.z)) previous.x = x;
      if (canWalk(previous.x, z)) previous.z = z;
    }
    position.x = previous.x;
    position.z = previous.z;
  }

  function standUp() {
    rig.object3D.position.y = 0;
    standButton.hidden = true;
  }
  standButton.addEventListener('click', standUp);
  tourScene.addEventListener('enter-vr', standUp);

  function placeView({ x, z }, yaw) {
    centerStick();
    standButton.hidden = true;
    previous.x = x;
    previous.z = z;
    rig.object3D.position.set(previous.x, 0, previous.z);
    rig.object3D.rotation.y = yaw;
    const look = camera.components['look-controls'];
    if (look?.yawObject && look?.pitchObject) {
      look.yawObject.rotation.y = 0;
      look.pitchObject.rotation.x = 0;
    }
  }

  const visitPositionKey = 'cs-walkthrough-position-v1';

  function saveVisitPosition() {
    if (!ready || leaving) return;
    const look = camera.components['look-controls'];
    try {
      sessionStorage.setItem(visitPositionKey, JSON.stringify({
        x: previous.x, z: previous.z, yaw: rig.object3D.rotation.y,
        lookYaw: look?.yawObject?.rotation.y ?? 0,
        pitch: look?.pitchObject?.rotation.x ?? 0,
      }));
    } catch { /* The walkthrough works without browser storage. */ }
  }

  function restoreVisitPosition() {
    let pose;
    try {
      pose = JSON.parse(sessionStorage.getItem(visitPositionKey));
    } catch { /* Start at reception if the saved position is unavailable. */ }
    if (!pose || ![pose.x, pose.z, pose.yaw, pose.lookYaw, pose.pitch].every(Number.isFinite) ||
        !canWalk(pose.x, pose.z)) {
      resetView();
      return;
    }
    placeView(pose, pose.yaw);
    const look = camera.components['look-controls'];
    if (look?.yawObject && look?.pitchObject) {
      look.yawObject.rotation.y = pose.lookYaw;
      look.pitchObject.rotation.x = pose.pitch;
    }
  }

  function endVisit() {
    leaving = true;
    try {
      sessionStorage.removeItem(visitPositionKey);
    } catch { /* Storage may be disabled. */ }
  }

  window.addEventListener('pagehide', saveVisitPosition);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveVisitPosition();
  });
  document.querySelector('.tour-header a[href="index.html#cafe-sativa-exit"]')
    ?.addEventListener('click', event => {
      if (!event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) endVisit();
    });

  function resetView() {
    placeView(spawn, arrivalYaw);
  }

  const websiteOrigins = new Set(['https://www.cafe-sativa.com', 'https://cafe-sativa.com']);
  if (document.referrer) {
    const referrer = new URL(document.referrer);
    if (websiteOrigins.has(referrer.origin)) {
      const roomPages = new Map([
        ['stage', '/stage'], ['show-kitchen', '/kitchen'], ['main-lounge-bar', '/bar'],
        ['cigar-lounge', '/cigar-lounge'], ['gallery', '/gallery'], ['at-the-table', '/at-the-table'],
        ['cold-stoned', '/cold-stoned'], ['beach-courtyard', '/venue'],
      ]);
      const query = new URLSearchParams(location.search);
      if (query.get('resume') !== '1') {
        const returnLink = document.createElement('a');
        returnLink.href = new URL(roomPages.get(query.get('room')) || '/', referrer).href;
        returnLink.textContent = 'Back to website';
        returnLink.addEventListener('click', event => {
          if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || history.length < 2) return;
          event.preventDefault();
          history.back();
        });
        document.querySelector('.tour-header a')?.before(returnLink);
      }
    }
  }

  const roomStops = new Map([
    ['gallery', { x: 3.75, z: -17, yaw: 0 }],
    ['stage', { x: 6, z: -8.7, yaw: 2.4 }],
    ['main-lounge-bar', { x: 18, z: -8.7, yaw: 2.55 }],
    ['cold-stoned', { x: 10.25, z: -13.6, yaw: 0 }],
    ['show-kitchen', { x: 17.5, z: -12.85, yaw: .53 }],
    ['cigar-lounge', { x: 30, z: -6.1, yaw: -1.94 }],
    ['at-the-table', { x: 39, z: -0.9, yaw: Math.PI }],
    ['beach-courtyard', { x: 12, z: 2, yaw: Math.PI }],
  ]);
  document.addEventListener('cs-seat', event => {
    if (!ready || leaving || tourScene.renderer?.xr?.getSession()) return;
    const { x, z, yaw } = event.detail;
    if (Math.hypot(x - previous.x, z - previous.z) > 3 || !canWalk(x, z)) return;
    placeView({ x, z }, yaw);
    rig.object3D.position.y = -.43;
    standButton.hidden = false;
  });

  document.addEventListener('cs-room-jump', event => {
    if (!ready || leaving || tourScene.renderer?.xr?.getSession()) return;
    const stop = event.detail === 'concierge' ? { ...spawn, yaw: arrivalYaw } : roomStops.get(event.detail);
    if (!stop || !canWalk(stop.x, stop.z)) return;
    placeView(stop, stop.yaw);
    event.preventDefault();
  });

  function fail() {
    if (ready) return;
    clearTimeout(timeout);
    status.textContent = 'The 3D venue could not load on this device.';
    document.getElementById('tour-fallback').hidden = false;
  }

  document.querySelector('.tour-fallback-button').addEventListener('click', () => {
    document.getElementById('tour-experiences').click();
  });
  controls.forEach(button => { button.disabled = true; });
  if (!window.AFRAME) {
    fail();
    return;
  }
  forward = new THREE.Vector3();
  // Match keyboard timing to the joystick. Existing collision substeps still
  // check every 8 cm of movement, including during a slow frame.
  rig.setAttribute('tank-controls', 'maxFrameMs', maxMovementFrameMs);

  AFRAME.registerComponent('cs-adaptive-resolution', {
    init() {
      this.samples = [];
      this.fastWindows = 0;
      this.nextWindow = 0;
    },
    tick(time, delta) {
      const renderer = this.el.renderer;
      if (!ready || !renderer || !delta || document.hidden || renderer.xr.isPresenting) {
        this.samples.length = 0;
        this.fastWindows = 0;
        this.nextWindow = time + 900;
        return;
      }
      if (!this.levels) {
        const native = renderer.getPixelRatio();
        const ceiling = Math.min(native, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
        this.levels = [...new Set([ceiling, 1.5, 1.25, 1].filter(ratio => ratio <= ceiling))];
        this.level = 0;
        if (native !== ceiling) renderer.setPixelRatio(ceiling);
      }

      this.samples.push(delta);
      if (time < this.nextWindow || this.samples.length < 6) return;
      this.samples.sort((a, b) => a - b);
      const median = this.samples[Math.floor(this.samples.length / 2)];
      this.samples.length = 0;
      this.nextWindow = time + 900;

      if (median > 38 && this.level < this.levels.length - 1) {
        this.level++;
        this.fastWindows = 0;
        renderer.setPixelRatio(this.levels[this.level]);
      } else if (median < 21 && this.level > 0) {
        if (++this.fastWindows >= 5) {
          this.level--;
          this.fastWindows = 0;
          renderer.setPixelRatio(this.levels[this.level]);
        }
      } else {
        this.fastWindows = 0;
      }
    },
  });
  tourScene.setAttribute('cs-adaptive-resolution', '');

  AFRAME.registerComponent('cs-room-bounds', {
    tick(_time, delta) {
      if (!ready || leaving) return;
      applyLocomotion(delta);
      resolveMovement();
    },
  });
  rig.setAttribute('cs-room-bounds', '');
  timeout = setTimeout(fail, 45000);
  model.addEventListener('model-error', fail);
  const concierge = document.getElementById('walkthrough-concierge');
  const question = document.getElementById('walkthrough-question');
  const reply = document.getElementById('walkthrough-reply');
  const ask = document.getElementById('walkthrough-ask');
  let sessionId;
  let conversationId;

  function openConcierge() {
    if (!concierge || concierge.open) return;
    concierge.showModal();
    window.__csModalOpen = true;
  }

  if (concierge && document.getElementById('walkthrough-mic')) {
    document.getElementById('walkthrough-ask-laviche').addEventListener('click', openConcierge);
    const micControls = document.getElementById('walkthrough-mic');
    const modeButtons = concierge.querySelectorAll('[data-concierge-mode]');
    const send = ask.querySelector('button');
    window.MallState ||= {};
    let mode = 'voice';
    try {
      if (localStorage.getItem('mall:walkthrough-concierge-mode') === 'text') mode = 'text';
    } catch {}
    const microphone = window.MallVoiceInput?.attach({
      controls: micControls,
      send: sendQuestion,
      available: () => concierge.open && mode === 'voice' && !send.disabled,
      label: 'Speak to Laviche',
      showPreference: false,
    });

    function selectMode(next) {
      mode = next;
      try { localStorage.setItem('mall:walkthrough-concierge-mode', mode); } catch {}
      const voice = mode === 'voice';
      window.MallState.voiceEnabled = voice;
      for (const button of modeButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.conciergeMode === mode));
      }
      micControls.hidden = !voice;
      if (!voice) {
        microphone?.cancel();
        window.VoiceNarration?.stop();
      }
    }

    for (const button of modeButtons) {
      button.addEventListener('click', () => selectMode(button.dataset.conciergeMode));
    }
    selectMode(mode);

    concierge.addEventListener('close', () => {
      window.__csModalOpen = false;
      microphone?.cancel();
      window.VoiceNarration?.stop();
    });
    document.getElementById('walkthrough-enter-venue').addEventListener('click', () => {
      concierge.close();
      if (!ready) return;
      rig.object3D.rotation.y = -Math.PI / 2;
      const look = camera.components['look-controls'];
      if (look?.yawObject && look?.pitchObject) {
        look.yawObject.rotation.y = 0;
        look.pitchObject.rotation.x = 0;
      }
    });
    ask.addEventListener('submit', event => {
      event.preventDefault();
      sendQuestion(question.value.trim());
    });

    async function sendQuestion(message) {
      if (!message || send.disabled) return;
      reply.textContent = 'Laviche is answering…';
      send.disabled = true;
      sessionId ||= crypto.randomUUID();
      try {
        const response = await fetch('https://www.cafe-sativa.com/api/concierge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            host: 'laviche', message, session_id: sessionId,
            conversation_id: conversationId, surface: 'mall-3d', room_id: 'cafe-sativa-foyer',
          }),
        });
        if (!response.ok) throw new Error('Concierge response unavailable');
        const result = await response.json();
        if (!result.message) throw new Error('Empty concierge response');
        conversationId = result.conversation_id;
        reply.textContent = result.message;
        if (concierge.open && mode === 'voice') window.VoiceNarration?.speak(result.message, 'laviche');
      } catch {
        reply.textContent = 'I’m briefly unavailable. The venue entrance is to your right, and Explore rooms lists everything you can visit.';
      } finally {
        send.disabled = false;
      }
    }
  }

  function placeConcierge(venue) {
    const desk = new THREE.Box3();
    const partBounds = new THREE.Box3();
    venue.traverse(object => {
      if (!object.isMesh || !/(reception|concierge|host.?desk|entry.?desk)/i.test(object.name)) return;
      partBounds.setFromObject(object);
      const center = partBounds.getCenter(new THREE.Vector3());
      if (Math.hypot(center.x - spawn.x, center.z - spawn.z) < 6 && partBounds.max.y < 1.5) {
        desk.union(partBounds);
      }
    });
    const center = desk.getCenter(new THREE.Vector3());
    // The guest path is on the south side of the reception desk.
    const hostX = desk.isEmpty() ? -1.65 : center.x;
    const hostZ = desk.isEmpty() ? -12.86 : desk.min.z - .28;
    const host = document.createElement('a-entity');
    host.id = 'walkthrough-laviche';
    host.classList.add('walkthrough-concierge');
    host.addEventListener('click', openConcierge);
    host.setAttribute('position', { x: hostX, y: .035, z: hostZ });
    host.setAttribute('rotation', { x: 0, y: -12, z: 0 });
    host.setAttribute('walkthrough-host-idle', '');
    if (!desk.isEmpty()) walls.push(desk.clone());
    arrivalYaw = Math.atan2(spawn.x - hostX, spawn.z - hostZ);
    model.sceneEl.append(host);
    if (window.MeshoptDecoder) {
      new THREE.GLTFLoader().setMeshoptDecoder(window.MeshoptDecoder).load(
        'assets/models/laviche-concrete-rose.glb?v=natural-idle-3', gltf => {
          const anisotropy = Math.min(4, host.sceneEl.renderer.capabilities.getMaxAnisotropy());
          gltf.scene.traverse(object => {
            if (object.isMesh) {
              object.frustumCulled = false;
              const materials = Array.isArray(object.material) ? object.material : [object.material];
              materials.forEach(material => {
                if (!material.metalnessMap) material.metalness = 0;
                for (const texture of [material.map, material.normalMap, material.roughnessMap]) {
                  if (texture && texture.anisotropy < anisotropy) {
                    texture.anisotropy = anisotropy;
                    texture.needsUpdate = true;
                  }
                }
              });
            }
            if (object.scale.x > 10) object.scale.set(1, 1, 1);
          });
          gltf.scene.animations = gltf.animations;
          host.setObject3D('mesh', gltf.scene);
          window.relaxHostHands?.(gltf.scene);
          const idle = gltf.animations.find(clip => clip.name === 'Idle_4') ||
            gltf.animations.find(clip => /idle|stand/i.test(clip.name));
          host.components['walkthrough-host-idle']?.prepare(gltf.scene, idle);
        }, undefined, error => console.error('Unable to load Laviche at reception', error)
      );
    }

    const light = document.createElement('a-entity');
    light.setAttribute('position', { x: hostX - .5, y: 2.45, z: hostZ + .85 });
    light.setAttribute('light', 'type: point; color: #fff0dd; intensity: 1.2; distance: 4; decay: 2');
    model.sceneEl.append(light);
  }

  AFRAME.registerComponent('walkthrough-host-idle', {
    init() {
      this.restYaw = this.el.object3D.rotation.y;
      this.eye = new THREE.Vector3();
      this.relative = new THREE.Vector3();
      this.localHead = new THREE.Quaternion();
      this.gaze = new THREE.Quaternion();
      this.gazeEuler = new THREE.Euler(0, 0, 0, 'YXZ');
      this.attention = 0;
      this.speech = 0;
    },
    prepare(mesh, idle) {
      if (idle) {
        this.mixer = new THREE.AnimationMixer(mesh);
        this.mixer.clipAction(idle).play();
      }
      mesh.traverse(object => {
        if (object.isBone && /head$/i.test(object.name)) {
          this.head = object;
          this.localHead.copy(object.quaternion);
        }
      });
    },
    tick(time, delta) {
      if (!delta) return;
      const dt = Math.min(delta, 100) / 1000;
      if (this.head) this.head.quaternion.copy(this.localHead);
      this.mixer?.update(dt);
      if (this.head) this.localHead.copy(this.head.quaternion);

      const host = this.el.object3D;
      camera.object3D.getWorldPosition(this.eye);
      this.relative.copy(this.eye).sub(host.position);
      const distance = Math.hypot(this.relative.x, this.relative.z);
      const offset = Math.atan2(this.relative.x, this.relative.z) - this.restYaw;
      const angle = Math.atan2(Math.sin(offset), Math.cos(offset));
      const attending = distance < 3.6 && Math.abs(angle) < Math.PI * .48;
      const bodyTurn = attending ? THREE.MathUtils.clamp(angle * .46, -.3, .3) : 0;
      const ease = 1 - Math.exp(-dt * 4);
      host.rotation.y = THREE.MathUtils.lerp(host.rotation.y, this.restYaw + bodyTurn, ease);
      this.attention = THREE.MathUtils.lerp(this.attention, Number(attending), ease);

      const audio = window.VoiceNarration?._currentAudio;
      const speaking = concierge?.open && audio && !audio.paused && !audio.ended;
      this.speech = THREE.MathUtils.lerp(this.speech, speaking ? 1 : 0, ease);
      if (this.head) {
        const eyeLevel = this.head.getWorldPosition(this.relative).y;
        const pitch = THREE.MathUtils.clamp(Math.atan2(eyeLevel - this.eye.y, Math.max(.45, distance)), -.13, .13);
        this.gazeEuler.set(
          pitch * this.attention + Math.sin(time / 310) * .035 * this.speech,
          THREE.MathUtils.clamp(angle - bodyTurn, -.3, .3) * this.attention,
          Math.sin(time / 640) * .018 * this.speech
        );
        this.head.quaternion.multiply(this.gaze.setFromEuler(this.gazeEuler));
      }
    },
    remove() {
      this.mixer?.stopAllAction();
    },
  });

  function buildMallSightline() {
    // A short vestibule frames the mall concourse until the exit takes over.
    const passage = new THREE.Group();
    passage.name = 'Mall entrance sightline';
    passage.position.set(-4.02, 0, -11.565);
    const loader = new THREE.TextureLoader();

    function surface(url, x, y, tint, roughness) {
      const map = loader.load(url);
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(x, y);
      map.anisotropy = 4;
      return new THREE.MeshStandardMaterial({ color: tint, map, roughness });
    }

    const paving = surface('/assets/textures/Marble020_1K-PNG_Color.png', 2, 2, '#8e8179', .61);
    const plaster = surface('/environment/wall-color.jpg', 3, 1, '#ac9b8e', .86);
    const bronze = new THREE.MeshStandardMaterial({ color: '#987267', roughness: .48, metalness: .32 });
    const dark = new THREE.MeshStandardMaterial({ color: '#333036', roughness: .94 });
    const trimLight = new THREE.MeshBasicMaterial({ color: '#ead4b5' });

    function block(material, x, y, z, width, height, depth) {
      const part = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      part.position.set(x, y, z);
      passage.add(part);
    }

    // The door opens through a two-metre alcove onto the crosswise concourse.
    block(paving, -1.02, -.045, 0, 2.08, .08, 2.6);
    block(dark, -1.02, 2.66, 0, 2.08, .10, 2.6);
    block(plaster, -1.02, 1.28, -1.22, 2.08, 2.62, .18);
    block(plaster, -1.02, 1.28, 1.22, 2.08, 2.62, .18);

    block(paving, -3.08, -.045, 0, 2.15, .08, 8);
    block(dark, -3.08, 2.66, 0, 2.15, .10, 8);
    block(plaster, -4.13, 1.28, 0, .14, 2.68, 8);
    for (const z of [-3.92, 3.92]) block(plaster, -3.08, 1.28, z, 2.15, 2.62, .18);
    for (const z of [-.79, .79]) {
      block(bronze, -1.02, .006, z, 2.07, .014, .023);
      block(trimLight, -1.02, 2.58, z, 2.07, .024, .053);
    }
    block(bronze, -3.18, .005, 0, .022, .014, 7.72);
    block(trimLight, -3.18, 2.58, 0, .055, .024, 7.72);
    const entranceLight = new THREE.PointLight('#f0d7b5', 3.5, 6, 2);
    entranceLight.position.set(-2.8, 2.36, 0);
    passage.add(entranceLight);
    model.sceneEl.object3D.add(passage);
    const label = document.createElement('a-entity');
    label.setAttribute('position', { x: -8.05, y: 1.96, z: -11.565 });
    label.setAttribute('rotation', { x: 0, y: 90, z: 0 });
    label.setAttribute('text', { value: 'TRU SKOOL MALL', align: 'center', color: '#e8d0ae', width: 3.2 });
    model.sceneEl.appendChild(label);
  }

  function lightReceptionAndBar(venue) {
    const desk = venue.getObjectByName(nodeName('Host desk'));
    const counter = venue.getObjectByName(nodeName('Honed basalt continuous countertop'));
    const shelf = venue.getObjectByName(nodeName('Suspended oval bottle shelf'));
    if (shelf) {
      const bounds = new THREE.Box3().setFromObject(shelf);
      const center = bounds.getCenter(new THREE.Vector3());
      for (const fraction of [-.27, .27]) {
        const light = new THREE.PointLight('#ffd4a2', .42, 1.65, 2);
        light.name = 'Horseshoe Bar shelf light';
        light.position.set(center.x + fraction * (bounds.max.x - bounds.min.x),
          bounds.max.y + .26, center.z);
        model.sceneEl.object3D.add(light);
      }
    }
    const accents = [];

    if (desk) {
      const bounds = new THREE.Box3().setFromObject(desk);
      const center = bounds.getCenter(new THREE.Vector3());
      accents.push({
        name: 'Reception desk light',
        position: new THREE.Vector3(center.x, 3.08, center.z + .55),
        target: new THREE.Vector3(center.x, bounds.max.y, center.z),
        intensity: 4.2,
      });
    }
    if (counter) {
      const bounds = new THREE.Box3().setFromObject(counter);
      const center = bounds.getCenter(new THREE.Vector3());
      for (const offset of [-.25, .25]) {
        const x = center.x + offset * (bounds.max.x - bounds.min.x);
        accents.push({
          name: 'Horseshoe Bar counter light',
          position: new THREE.Vector3(x, 3.1, center.z - .48),
          target: new THREE.Vector3(x, bounds.max.y, center.z - .48),
          intensity: 3.1,
        });
      }
    }

    for (const { name, position, target, intensity } of accents) {
      const light = new THREE.SpotLight('#ffe3bd', intensity, 4.2, Math.PI / 5, .82, 2);
      light.name = name;
      light.position.copy(position);
      light.target.position.copy(target);
      model.sceneEl.object3D.add(light, light.target);
    }
  }

  function lightGallery(venue) {
    const mounts = ['Gallery_art_mounting_panel', 'Gallery_art_mounting_panel001', 'Gallery_art_mounting_panel002'];
    for (const name of mounts) {
      const mount = venue.getObjectByName(name);
      if (!mount) continue;
      const center = new THREE.Box3().setFromObject(mount).getCenter(new THREE.Vector3());
      const wash = new THREE.SpotLight('#ffe3bd', 2.2, 4.5, Math.PI / 7, .8, 2);
      wash.position.set(center.x, center.y + 1.45, center.z + 1.25);
      wash.target.position.copy(center);
      model.sceneEl.object3D.add(wash, wash.target);
    }
  }

  function refineVenueSurfaces(venue) {
    const scene = model.sceneEl;
    const maxAnisotropy = scene.renderer.capabilities.getMaxAnisotropy();
    const desktop = window.matchMedia('(pointer: fine)').matches;
    const anisotropy = Math.min(maxAnisotropy, desktop ? 8 : 4);
    const finishes = new Set();

    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const context = canvas.getContext('2d');
    const shadow = context.createRadialGradient(48, 48, 6, 48, 48, 47);
    shadow.addColorStop(0, 'rgba(0,0,0,.62)');
    shadow.addColorStop(.48, 'rgba(0,0,0,.36)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = shadow;
    context.fillRect(0, 0, 96, 96);
    const contactTexture = new THREE.CanvasTexture(canvas);
    const contactMaterial = new THREE.MeshBasicMaterial({
      map: contactTexture,
      opacity: .48,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const contactGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const contactTransforms = [];
    const transform = new THREE.Object3D();

    venue.traverse(object => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (finishes.has(material)) continue;
        finishes.add(material);
        const name = material.name;
        if (!/limestone|volcanic stone|concrete|walnut|painted plaster/i.test(name)) continue;
        for (const texture of [material.map, material.normalMap, material.roughnessMap]) {
          if (texture && texture.anisotropy < anisotropy) {
            texture.anisotropy = anisotropy;
            texture.needsUpdate = true;
          }
        }
        // Keep the authored maps. Distinguish the soft sheen of honed stone
        // and oiled wood from the dry plaster and exterior paving.
        if (/limestone|volcanic stone/i.test(name)) material.roughness *= .79;
        else if (/walnut/i.test(name)) material.roughness *= .85;
        else if (/^Tinted bottle glass/i.test(name)) material.roughness = .17;
        if (/plaster|concrete/i.test(name)) material.normalScale?.multiplyScalar(1.18);
      }

      const chair = /^(Stage_Cabaret|Main_Lounge|Show_Kitchen|Courtyard|At_the_Table)_chair_seat_apron\d*$/i.test(object.name);
      const base = /^(Host_desk|Gallery_low_installation_plinth|Table_Talks_bronze_trestle_floor_shoe|Dining_table_bronze_floor_plate|Lounge_coffee_table_pedestal|Cold_Stoned_display_counter)\d*$/i.test(object.name);
      if (!chair && !base) return;
      const box = new THREE.Box3().setFromObject(object);
      if ((!chair && box.min.y > .05) || (chair && box.min.y > .65)) return;
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      transform.position.set(center.x, .006, center.z);
      transform.scale.set(size.x + .26, 1, size.z + .26);
      transform.updateMatrix();
      contactTransforms.push(transform.matrix.clone());
    });
    const contacts = new THREE.InstancedMesh(contactGeometry, contactMaterial, contactTransforms.length);
    contacts.name = 'Venue contact shadows';
    contacts.raycast = () => {};
    contactTransforms.forEach((matrix, index) => contacts.setMatrixAt(index, matrix));
    contacts.instanceMatrix.needsUpdate = true;
    scene.object3D.add(contacts);
  }

  function makeCorridorGlass() {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      forceSinglePass: true,
      vertexShader: `
        varying vec3 panePoint;
        varying vec3 paneNormal;
        void main() {
          vec4 world = modelMatrix * vec4(position,1.);
          panePoint = world.xyz;
          paneNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        varying vec3 panePoint;
        varying vec3 paneNormal;
        void main() {
          vec3 direction = normalize(cameraPosition - panePoint);
          vec3 normal = normalize(paneNormal);
          if (dot(normal, direction) < 0.) normal = -normal;
          float facing = max(0.,dot(normal, direction));
          float grazing = pow(1.-facing, 4.);
          vec3 reflected = reflect(-direction, normal);
          float lamp = 0.;

          // Reflect the ceiling lights along the guest corridor. The
          // highlights travel as the viewer moves rather than being painted on.
          if (reflected.y > .025) {
            float reach = (3.3 - panePoint.y) / reflected.y;
            vec3 ceiling = panePoint + reflected * reach;
            float xOffset = abs(mod(ceiling.x + 1.15, 2.3) - 1.15);
            float zOffset = abs(ceiling.z + 11.2);
            lamp = (1.-smoothstep(.10,.24,xOffset)) *
                   (1.-smoothstep(.10,.2,zOffset)) *
                   (1.-smoothstep(3.,16.,reach));
          }
          vec3 clearTint = vec3(.38,.47,.45);
          vec3 ambientReflection = vec3(.47,.40,.32);
          vec3 color = mix(clearTint,ambientReflection,grazing*.72);
          color = mix(color,vec3(.86,.74,.57),lamp*.64);
          float alpha = .055 + .23*grazing + .19*lamp;
          gl_FragColor = vec4(color,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }

  function instanceRepeatedFurniture(venue) {
    // Limit this to static furniture details. Exhibit meshes, clickable seats,
    // doors and the wall meshes used for collisions retain their own objects.
    const furnitureDetail = /^(?:(?:Main_Lounge|Courtyard)_chair_(?:front_leg|rear_upright|seat_apron|shaped_back|inset_back_cushion)|Antique_brass_upholstery_tack|Tapered_furniture_foot)\\d*$/i;
    const groups = new Map();
    const worldPosition = new THREE.Vector3();
    venue.updateWorldMatrix(true, true);
    venue.traverse(mesh => {
      if (!mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || !mesh.visible ||
          mesh.children.length || Array.isArray(mesh.material) || mesh.material.transparent ||
          !furnitureDetail.test(mesh.name) || mesh.matrixWorld.determinant() <= 0) return;
      worldPosition.setFromMatrixPosition(mesh.matrixWorld);
      // Keep individual batches small enough to cull by area.
      const cell = `${Math.floor(worldPosition.x / 5)}:${Math.floor(worldPosition.z / 5)}`;
      const key = `${mesh.geometry.uuid}:${mesh.material.uuid}:${mesh.layers.mask}:${mesh.renderOrder}:${mesh.castShadow}:${mesh.receiveShadow}:${cell}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(mesh);
    });
    const fromWorld = venue.matrixWorld.clone().invert();
    const transform = new THREE.Matrix4();
    for (const meshes of groups.values()) {
      if (meshes.length < 4) continue;
      const first = meshes[0];
      const batch = new THREE.InstancedMesh(first.geometry, first.material, meshes.length);
      batch.name = first.name + ' instances';
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      batch.layers.mask = first.layers.mask;
      batch.renderOrder = first.renderOrder;
      meshes.forEach((mesh, index) => {
        batch.setMatrixAt(index, transform.multiplyMatrices(fromWorld, mesh.matrixWorld));
        mesh.visible = false;
      });
      batch.computeBoundingSphere();
      venue.add(batch);
    }
  }

  function startTour() {
    // The exported point lights use offline-render intensities. Balance them
    // for the browser while preserving the original model and its materials.
    const venue = model.getObject3D('mesh');
    const glass = makeCorridorGlass();
    venue.updateWorldMatrix(true, true);
    venue.traverse(object => {
      if (object.isLight) {
        object.visible = /spine_sconce|Gallery_bronze|Stage_amber_pool|Lounge_pendant|Cold_Stoned_interior|Show_kitchen_guest/i.test(object.name);
        object.intensity *= /spine_sconce/i.test(object.name) ? .0018 : .003;
        object.distance = 8;
        object.castShadow = false;
      }
      if (!object.isMesh) return;
      if (publicFloors.has(object.name)) {
        floors.push(new THREE.Box3().setFromObject(object));
      }
      if (object.name.startsWith('Stage_deck_')) {
        // The raised performance platform has no step-free route in this model.
        walls.push(new THREE.Box3().setFromObject(object));
      }
      const name = object.name.replace(/[_/]+/g, ' ').replace(/ +/g, ' ');
      if (structuralWall.test(name)) {
        const bounds = new THREE.Box3().setFromObject(object);
        if (bounds.min.y < .45 && bounds.max.y > .45) {
          walls.push(bounds);
          if (corridorGlazing.test(name)) object.material = glass;
        }
      }
    });
    if (!canWalk(spawn.x, spawn.z)) {
      fail();
      return;
    }
    refineVenueSurfaces(venue);
    buildMallSightline();
    placeConcierge(venue);
    const logoPlaque = venue.getObjectByName(nodeName('Canonical logo and tagline sign'));
    if (logoPlaque) {
      new THREE.TextureLoader().load('/assets/brand/cafe-sativa-official.webp', texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const height = .84;
        const logo = new THREE.Mesh(
          new THREE.PlaneGeometry(height * texture.image.width / texture.image.height, height),
          new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .02, toneMapped: false })
        );
        logo.name = 'Café Sativa official entrance logo';
        logo.position.x = .015;
        logo.rotation.y = Math.PI / 2;
        logoPlaque.material = new THREE.MeshStandardMaterial({ color: '#231917', roughness: .8 });
        logoPlaque.add(logo);
      });
    }
    lightGallery(venue);
    lightReceptionAndBar(venue);
    instanceRepeatedFurniture(venue);
    restoreVisitPosition();
    // Paint the completed reception scene before exposing the canvas.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      clearTimeout(timeout);
      ready = true;
      const query = new URLSearchParams(location.search);
      const requestedRoom = query.get('resume') === '1' ? null : query.get('room');
      if (requestedRoom && roomStops.has(requestedRoom)) {
        document.dispatchEvent(new CustomEvent('cs-room-jump', { detail: requestedRoom, cancelable: true }));
      }
      document.getElementById('tour-fallback').hidden = true;
      rig.setAttribute('tank-controls', 'enabled', true);
      controls.forEach(button => { button.disabled = false; });
      document.body.removeAttribute('data-tour-loading');
      status.hidden = true;
    }));
  }
  document.getElementById('tour-ambient').setAttribute('light', 'intensity', .43);
  for (const [label, x, y, z, yaw] of publicSigns) {
    const sign = document.createElement('a-text');
    sign.setAttribute('value', label);
    sign.setAttribute('position', { x, y, z });
    sign.setAttribute('rotation', { x: 0, y: yaw, z: 0 });
    sign.setAttribute('align', 'center');
    sign.setAttribute('width', 4);
    sign.setAttribute('color', '#f4d4a9');
    signs.append(sign);
  }
  model.addEventListener('model-loaded', () => {
    try {
      startTour();
    } catch (error) {
      console.error('Café Sativa walkthrough setup failed', error);
      fail();
    }
  }, { once: true });
  model.setAttribute('gltf-model', 'url(assets/models/cafe-sativa-complete.glb)');

  controls.forEach(button => {
    if (button.dataset.walk || button.dataset.turn) {
      button.addEventListener('pointerdown', event => {
        if (!ready || heldArrow || event.button !== 0) return;
        repeatedArrows.delete(button);
        heldArrow = { button, pointerId: event.pointerId, started: performance.now() };
        button.setPointerCapture(event.pointerId);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, event => {
          if (heldArrow?.pointerId === event.pointerId) heldArrow = null;
        });
      }
      button.addEventListener('contextmenu', event => event.preventDefault());
      button.addEventListener('beforexrselect', event => event.preventDefault());
    }
    button.addEventListener('click', event => {
      if (event.detail > 0 && repeatedArrows.delete(button)) return;
      if (!ready) return;
      if (button.id === 'tour-reset') {
        resetView();
        return;
      }
      const { rotation } = rig.object3D;
      if (button.dataset.turn) rotation.y += Number(button.dataset.turn) * Math.PI / 8;
      if (button.dataset.walk) {
        const step = Number(button.dataset.walk) * 0.65;
        // The rendered camera includes phone orientation and touch-drag yaw.
        // Project its heading onto the floor so looking up cannot lift the rig.
        const xr = tourScene.renderer?.xr;
        moveAlongView(step, xr?.getSession() ? xr.getCamera() : camera.getObject3D('camera'));
        resolveMovement();
      }
    });
  });
})();
