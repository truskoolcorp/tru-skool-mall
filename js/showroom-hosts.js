(() => {
  const hosts = {
    'concrete-rose': { id: 'laviche', name: 'Laviche Cárdenas', model: 'laviche-concrete-rose', clip: 'Idle_4', position: '-2.0 0 -2.2', rotation: '0 12 0', welcome: 'Welcome to Concrete Rose™. I can show you the collection and help you find a piece.' },
    'faithfully-faded': { id: 'ahnika', name: 'Ahnika Merlot', model: 'ahnika-faithfully-faded', clip: 'Idle_4', position: '.70 0 -.40', rotation: '0 -7 0', welcome: 'Welcome to Faithfully Faded®! Tell me what you’re looking for, or let’s browse the collection together.' },
    wanderlust: { id: 'ginger', name: 'Ginger Pelirroja', model: 'ginger-wanderlust', clip: 'Idle_4', position: '-4.25 0 1.62', height: 1.76, rotation: '0 -16 0', welcome: 'Welcome to Wanderlust! I can help you explore the collections and find something for your next adventure.' },
  };
  const host = hosts[document.body.dataset.brand];
  if (!host) return;
  const scene = document.querySelector('a-scene');
  const camera = document.getElementById('showroom-camera');
  const nav = document.querySelector('header nav');
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.textContent = 'Talk to ' + host.name.split(' ')[0];
  nav.appendChild(openButton);

  const dialog = document.createElement('dialog');
  dialog.className = 'showroom-host-dialog';
  dialog.innerHTML = `
    <div class="dialog-heading"><h2 id="showroom-host-title"></h2><button type="button" data-host-close>Close</button></div>
    <div data-host-messages role="log" aria-live="polite"></div>
    <p id="voice-status" class="hidden" role="status"><span id="voice-text"></span></p>
    <form><label for="showroom-host-question">Ask about this showroom</label>
    <div class="host-form"><input id="showroom-host-question" maxlength="500" required>
    <button type="submit">Send</button></div></form>`;
  dialog.setAttribute('aria-labelledby', 'showroom-host-title');
  dialog.querySelector('h2').textContent = host.name;
  document.body.appendChild(dialog);

  const messages = dialog.querySelector('[data-host-messages]');
  const input = dialog.querySelector('input');
  const submit = dialog.querySelector('[type=submit]');
  window.MallState = { get voiceEnabled() { return window.MallVoiceInput?.getSpokenReplies() ?? false; } };
  function addLine(label, text) {
    const row = document.createElement('p');
    row.textContent = label + ': ' + text;
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  }
  window.addChatMessage = (_persona, text) => addLine(host.name, text);
  addLine(host.name, host.welcome);

  let greeted = false;
  function open() {
    if (dialog.open) return;
    if (host.id === 'ginger') document.dispatchEvent(new Event('wanderlust-host-opening'));
    dialog.showModal();
    if (host.id === 'ahnika' && !greeted && window.MallState.voiceEnabled) {
      greeted = true;
      window.VoiceNarration?.speak(host.welcome, host.id);
    }
  }
  openButton.addEventListener('click', open);
  dialog.querySelector('[data-host-close]').addEventListener('click', () => dialog.close());
  const microphone = window.MallVoiceInput?.attach({
    controls: dialog.querySelector('.host-form'),
    available: () => dialog.open && !submit.disabled,
    label: 'Voice',
    send: sendQuestion,
  });
  dialog.addEventListener('close', () => {
    microphone?.cancel();
    window.VoiceNarration?.stop();
    openButton.focus();
  });

  dialog.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || submit.disabled) return;
    microphone?.cancel();
    input.value = '';
    sendQuestion(question);
  });

  async function sendQuestion(question) {
    window.VoiceNarration?.stop();
    addLine('You', question);
    submit.disabled = true;
    try {
      const roomId = document.getElementById('brand-name').textContent;
      const directions = /\b(where|how|show me)\b/i.test(question) && /\b(collection|products?|browse|shop)\b/i.test(question);
      let reply = directions ? 'Walk down the center aisle and tap a display, or use the browse button at the top of the showroom.' : null;
      if (!reply) {
        const result = await ChatEngine.callConcierge({ hostId: host.id, message: question, roomId });
        ChatEngine.setConversationId(host.id, result.conversationId);
        reply = result.text;
      }
      if (!reply) reply = 'Try asking about this showroom or the collection.';
      addLine(host.name, reply);
      if (dialog.open) window.VoiceNarration?.speak(reply, host.id);
    } catch (error) {
      if (!['rate_limited', 'not_configured'].includes(error.message)) {
        addLine(host.name, 'I couldn’t answer just now. You can still browse the collection and check current details on each store page.');
      }
    } finally {
      submit.disabled = false;
    }
  }

  AFRAME.registerComponent('showroom-host-idle', {
    schema: { type: 'string' },

    init() {
      this.relative = new THREE.Vector3();
      this.headPosition = new THREE.Vector3();
      this.base = new THREE.Quaternion();
      this.gaze = new THREE.Quaternion();
      this.angles = new THREE.Euler(0, 0, 0, 'YXZ');
      this.headAngles = new THREE.Euler(0, 0, 0, 'YXZ');
      this.posture = [];
      this.axis = new THREE.Vector3();
      this.hostRotation = new THREE.Quaternion();
      this.parentRotation = new THREE.Quaternion();
      this.correction = new THREE.Quaternion();
      this.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    },

    prepare(model) {
      const clips = model.animations || [];
      const clip = clips.find(clip => clip.name === this.data) ||
        clips.find(clip => /idle|stand/i.test(clip.name));
      if (clip) {
        this.mixer = new THREE.AnimationMixer(model);
        this.mixer.clipAction(clip).play();
        this.mixer.update(0);
      }
      window.relaxHostHands?.(model, .52);
      const offsets = [
        ['leftarm', [0, 0, 1], -.09, .012],
        ['rightarm', [0, 0, 1], .13, .014],
        ['leftforearm', [-1, 0, 0], .34, .018],
        ['rightforearm', [-1, 0, 0], .11, .012],
        ['lefthand', [0, 1, 0], -.11, 0],
        ['righthand', [0, 1, 0], .06, 0],
        ['spine1', [0, 0, 1], .035, .009],
        ['spine2', [0, 1, 0], 0, 0, true],
      ];
      model.traverse(bone => {
        if (!bone.isBone) return;
        const name = bone.name.toLowerCase();
        if (name.endsWith('head')) this.head = bone;
        const offset = offsets.find(([suffix]) => name.endsWith(suffix));
        if (!offset) return;
        const [, axis, angle, sway, followsGuest] = offset;
        this.posture.push({ bone, axis: new THREE.Vector3(...axis), angle, sway, followsGuest, base: bone.quaternion.clone() });
      });
      this.el.dataset.hostPosture = String(this.posture.length);
      if (this.head) this.base.copy(this.head.quaternion);
      this.el.dataset.hostAttention = this.head ? 'ready' : 'idle-only';
    },

    applyPosture(time) {
      this.el.object3D.getWorldQuaternion(this.hostRotation);
      for (const { bone, axis, angle, sway, followsGuest, base } of this.posture) {
        base.copy(bone.quaternion);
        bone.parent.getWorldQuaternion(this.parentRotation).invert();
        this.axis.copy(axis).applyQuaternion(this.hostRotation).applyQuaternion(this.parentRotation);
        const breathing = Math.sin(time / 790) + .21 * Math.sin(time / 1170);
        const motion = this.reduceMotion.matches ? 0 : sway * breathing;
        const turn = followsGuest && !this.reduceMotion.matches ? this.angles.y * .28 : 0;
        bone.quaternion.premultiply(this.correction.setFromAxisAngle(this.axis, angle + motion + turn));
      }
    },

    tick(time, delta) {
      if (!delta) return;
      const dt = Math.min(delta, 100) / 1000;
      const head = this.head;
      if (head) head.quaternion.copy(this.base);
      for (const { bone, base } of this.posture) bone.quaternion.copy(base);
      this.mixer?.update(dt);
      this.applyPosture(time);
      if (!head) return;
      this.base.copy(head.quaternion);
      if (this.reduceMotion.matches) return;

      const view = scene.camera;
      if (!view) return;
      view.getWorldPosition(this.relative);
      head.getWorldPosition(this.headPosition);
      this.relative.sub(this.headPosition);
      const distance = Math.hypot(this.relative.x, this.relative.z);
      const bearing = Math.atan2(this.relative.x, this.relative.z) - this.el.object3D.rotation.y;
      const yaw = Math.atan2(Math.sin(bearing), Math.cos(bearing));
      // Fade the response near the edges so walking past never snaps the neck.
      const distanceWeight = 1 - THREE.MathUtils.smoothstep(distance, 2.2, 4.0);
      const angleWeight = 1 - THREE.MathUtils.smoothstep(Math.abs(yaw), .55, 1.15);
      const attention = distanceWeight * angleWeight;
      const pitch = -Math.atan2(this.relative.y, Math.max(.5, distance));
      const ease = 1 - Math.exp(-dt * 3);
      this.angles.x = THREE.MathUtils.lerp(this.angles.x, THREE.MathUtils.clamp(pitch, -.14, .14) * attention, ease);
      this.angles.y = THREE.MathUtils.lerp(this.angles.y, THREE.MathUtils.clamp(yaw, -.32, .32) * attention, ease);
      // Share a small part of the turn with the upper torso while the feet stay planted.
      this.headAngles.set(this.angles.x, this.angles.y * .72, 0);
      this.gaze.setFromEuler(this.headAngles);
      head.quaternion.multiply(this.gaze);
    },

    remove() {
      if (this.head) this.head.quaternion.copy(this.base);
      for (const { bone, base } of this.posture) bone.quaternion.copy(base);
      this.mixer?.stopAllAction();
    },
  });

  const avatar = document.createElement('a-entity');
  avatar.setAttribute('position', host.position);
  avatar.setAttribute('rotation', host.rotation || '0 -28 0');
  avatar.setAttribute('visible', false);
  avatar.setAttribute('showroom-host-idle', host.clip);
  avatar.classList.add('showroom-host-avatar');
  avatar.addEventListener('click', open);
  avatar.addEventListener('model-loaded', () => {
    const model = avatar.getObject3D('mesh');
    if (host.id === 'ahnika') {
      const shaded = new Map();
      model.traverse(node => {
        if (!node.isMesh || !node.material?.color) return;
        const original = node.material;
        if (!shaded.has(original)) {
          const material = original.clone();
          material.color.multiplyScalar(.72);
          shaded.set(original, material);
        }
        node.material = shaded.get(original);
      });
    }
    avatar.components['showroom-host-idle']?.prepare(model);
    // Wait for the default idle pose before measuring the skinned vertices.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      model.updateWorldMatrix(true, true);
      model.traverse(node => { if (node.isSkinnedMesh) node.skeleton.update(); });
      const pose = new THREE.Box3().setFromObject(model, true);
      const height = pose.max.y - pose.min.y;
      if (Number.isFinite(height) && height > 0) {
        model.scale.multiplyScalar((host.height || 1.65) / height);
        model.updateWorldMatrix(true, true);
        model.traverse(node => { if (node.isSkinnedMesh) node.skeleton.update(); });
        const adjusted = new THREE.Box3().setFromObject(model, true);
        model.position.y -= adjusted.min.y;
      }
      avatar.setAttribute('visible', true);
    }));
  }, { once: true });
  camera.setAttribute('raycaster', 'objects', '.product-display, .showroom-host-avatar');
  scene.appendChild(avatar);

  function loadHostModel() {
    avatar.setAttribute('gltf-model', 'assets/models/' + host.model + '.glb?v=host-fit-3');
  }

  if (host.id === 'ahnika' && document.body.dataset.ready !== 'true') {
    // Let the room and product displays initialize before fetching the hero avatar.
    const readyObserver = new MutationObserver(() => {
      if (document.body.dataset.ready !== 'true') return;
      readyObserver.disconnect();
      requestAnimationFrame(() => requestAnimationFrame(loadHostModel));
    });
    readyObserver.observe(document.body, { attributes: true, attributeFilter: ['data-ready'] });
  } else {
    loadHostModel();
  }

})();
