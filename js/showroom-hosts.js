(() => {
  const hosts = {
    'concrete-rose': { id: 'laviche', name: 'Laviche Cárdenas', model: 'laviche-concrete-rose', clip: 'Idle_4', position: '1.55 0 -4.10', rotation: '0 -12 0', welcome: 'Welcome to Concrete Rose™. I can show you the collection and help you find a piece.' },
    'faithfully-faded': { id: 'ahnika', name: 'Ahnika Merlot', model: 'ahnika-faithfully-faded', clip: 'Idle_4', position: '0.95 0 -0.65', rotation: '0 -8 0', welcome: 'Welcome to Faithfully Faded®! Tell me what you’re looking for, or let’s browse the collection together.' },
    wanderlust: { id: 'ginger', name: 'Ginger Pelirroja', model: 'ginger-wanderlust', clip: 'Idle_4', position: '1.55 0 -4.10', height: 1.76, rotation: '0 -16 0', welcome: 'Welcome to Wanderlust! I can help you explore the collections and find something for your next adventure.' },
  };
  const host = hosts[document.body.dataset.brand];
  if (!host) return;
  const scene = document.querySelector('a-scene');
  const camera = document.getElementById('showroom-camera');
  const rig = document.getElementById('showroom-rig');
  const roomStatus = document.getElementById('showroom-status');
  const nav = document.querySelector('header nav');
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.textContent = 'Talk to ' + host.name.split(' ')[0];
  nav.appendChild(openButton);

  const dialog = document.createElement('dialog');
  dialog.className = 'showroom-host-dialog';
  dialog.innerHTML = `
    <div class="dialog-heading"><h2 id="showroom-host-title"></h2><button type="button" data-host-close>Close</button></div>
    <div class="host-tools"><button type="button" data-host-walk>Walk me through</button>
    <button type="button" data-host-browse>Show me the collection</button>
    <button type="button" data-host-voice aria-pressed="false">Voice off</button></div>
    <div data-host-messages role="log" aria-live="polite"></div>
    <p id="voice-status" class="hidden" role="status"><span id="voice-text"></span></p>
    <form><label for="showroom-host-question">Ask about this showroom</label>
    <div class="host-form"><input id="showroom-host-question" maxlength="500" required>
    <button type="submit">Ask</button></div></form>`;
  dialog.setAttribute('aria-labelledby', 'showroom-host-title');
  dialog.querySelector('h2').textContent = host.name;
  document.body.appendChild(dialog);

  const messages = dialog.querySelector('[data-host-messages]');
  const input = dialog.querySelector('input');
  const submit = dialog.querySelector('[type=submit]');
  const voice = dialog.querySelector('[data-host-voice]');
  window.MallState = { voiceEnabled: false };
  function addLine(label, text) {
    const row = document.createElement('p');
    row.textContent = label + ': ' + text;
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  }
  window.addChatMessage = (_persona, text) => addLine(host.name, text);
  addLine(host.name, host.welcome);

  function open() {
    if (!dialog.open) dialog.showModal();
  }
  openButton.addEventListener('click', open);
  dialog.querySelector('[data-host-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-host-browse]').addEventListener('click', () => {
    dialog.close();
    document.getElementById('browse-collection').click();
  });
  const microphone = window.MallVoiceInput?.attach({
    controls: dialog.querySelector('.host-form'),
    available: () => dialog.open && !submit.disabled,
    send(question) {
      window.MallState.voiceEnabled = true;
      voice.setAttribute('aria-pressed', 'true');
      voice.textContent = 'Voice on';
      sendQuestion(question);
    },
  });
  dialog.addEventListener('close', () => {
    microphone?.cancel();
    window.VoiceNarration?.stop();
    openButton.focus();
  });
  voice.addEventListener('click', () => {
    const enabled = window.MallState.voiceEnabled = !window.MallState.voiceEnabled;
    voice.setAttribute('aria-pressed', String(enabled));
    voice.textContent = enabled ? 'Voice on' : 'Voice off';
    if (enabled) window.VoiceNarration?.speak(host.welcome, host.id);
    else window.VoiceNarration?.stop();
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
    addLine('You', question);
    submit.disabled = true;
    try {
      const roomId = document.getElementById('brand-name').textContent;
      const directions = /\b(where|how|show me)\b/i.test(question) && /\b(collection|products?|browse|shop)\b/i.test(question);
      let reply = directions ? 'Walk down the center aisle and tap a display, or choose Show me the collection to browse the items and open their store pages.' : null;
      if (!reply) {
        const result = await ChatEngine.callConcierge({ hostId: host.id, message: question, roomId });
        ChatEngine.setConversationId(host.id, result.conversationId);
        reply = result.text;
      }
      if (!reply) reply = 'Try asking about this showroom or choose Show me the collection.';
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

  const avatar = document.createElement('a-entity');
  avatar.setAttribute('position', host.position);
  avatar.setAttribute('rotation', host.rotation || '0 -28 0');
  avatar.setAttribute('visible', false);
  avatar.setAttribute('gltf-model', 'assets/models/' + host.model + '.glb?v=host-fit-3');
  avatar.setAttribute('animation-mixer', { clip: host.clip, loop: 'repeat' });
  avatar.classList.add('showroom-host-avatar');
  avatar.addEventListener('click', open);
  avatar.addEventListener('model-loaded', () => {
    const model = avatar.getObject3D('mesh');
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

  let route = [];
  let moving = false;
  function setMotion(walking) {
    if (walking === moving) return;
    moving = walking;
    avatar.setAttribute('animation-mixer', {
      clip: walking ? 'Walking' : host.clip,
      loop: 'repeat',
      crossFadeDuration: .25,
    });
  }
  function status(text) {
    if (roomStatus.textContent !== text) roomStatus.textContent = text;
  }
  AFRAME.registerComponent('showroom-host-walk', {
    tick(_time, delta) {
      if (!route.length) return;
      const position = avatar.object3D.position;
      const guest = rig.object3D.position;
      if (dialog.open || Math.hypot(position.x - guest.x, position.z - guest.z) > 3.6) {
        setMotion(false);
        status(host.name + ' will wait here. Walk closer to continue.');
        return;
      }
      const [x, z] = route[0];
      const dx = x - position.x;
      const dz = z - position.z;
      const remaining = Math.hypot(dx, dz);
      if (remaining < .07) {
        route.shift();
        if (!route.length) {
          setMotion(false);
          avatar.object3D.rotation.y = Math.atan2(guest.x - position.x, guest.z - position.z);
          const line = 'The displays are on both sides. Tap one to see current details, or ask me about the collection.';
          status(line);
          addLine(host.name, line);
          window.VoiceNarration?.speak(line, host.id);
        }
        return;
      }
      setMotion(true);
      status('Follow ' + host.name + ' down the aisle.');
      const rotation = avatar.object3D.rotation;
      const yaw = Math.atan2(dx, dz);
      const change = Math.atan2(Math.sin(yaw - rotation.y), Math.cos(yaw - rotation.y));
      rotation.y += change * Math.min(delta / 140, 1);
      const step = Math.min(remaining, 1.05 * Math.min(delta, 60) / 1000);
      position.x += dx * step / remaining;
      position.z += dz * step / remaining;
    },
  });
  avatar.setAttribute('showroom-host-walk', '');
  dialog.querySelector('[data-host-walk]').addEventListener('click', () => {
    if (!window.BrandShowroom?.ready || !avatar.getObject3D('mesh')) {
      addLine(host.name, 'The showroom is still loading. Try the walkthrough again in a moment.');
      return;
    }
    const position = avatar.object3D.position;
    route = [[0, position.z], [0, 1.75]];
    dialog.close();
    status('Follow ' + host.name + ' down the aisle.');
    window.VoiceNarration?.speak('Come with me. I’ll show you where to browse the displays.', host.id);
  });
})();
