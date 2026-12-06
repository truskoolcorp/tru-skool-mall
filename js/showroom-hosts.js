(() => {
  const hosts = {
    'concrete-rose': { id: 'laviche', name: 'Laviche Cárdenas', model: 'laviche-concrete-rose', clip: 'Idle_4', welcome: 'Welcome to Concrete Rose™. I can show you the collection and help you find a piece.' },
    'faithfully-faded': { id: 'ahnika', name: 'Ahnika Merlot', model: 'ahnika', clip: 'mixamo.com', welcome: 'Welcome to Faithfully Faded®! Tell me what you’re looking for, or let’s browse the collection together.' },
    wanderlust: { id: 'ginger', name: 'Ginger Pelirroja', model: 'ginger', clip: 'Armature|Idle_4|baselayer', welcome: 'Welcome to Wanderlust! I can help you explore the collections and find something for your next adventure.' },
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
    <div class="host-tools"><button type="button" data-host-browse>Show me the collection</button>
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
  dialog.addEventListener('close', () => {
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

  dialog.querySelector('form').addEventListener('submit', async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || submit.disabled) return;
    addLine('You', question);
    input.value = '';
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
  });

  const avatar = document.createElement('a-entity');
  avatar.setAttribute('position', '1.1 0 4.65');
  avatar.setAttribute('gltf-model', 'assets/models/' + host.model + '.glb?v=showroom-hosts-1');
  avatar.setAttribute('animation-mixer', { clip: host.clip, loop: 'repeat' });
  avatar.classList.add('showroom-host-avatar');
  avatar.addEventListener('click', open);
  avatar.addEventListener('model-loaded', () => {
    const model = avatar.getObject3D('mesh');
    const box = new THREE.Box3().setFromObject(model);
    const height = box.max.y - box.min.y;
    if (height > 0) model.scale.multiplyScalar(1.7 / height);
    const adjusted = new THREE.Box3().setFromObject(model);
    model.position.y -= adjusted.min.y;
  }, { once: true });
  camera.setAttribute('raycaster', 'objects', '.product-display, .showroom-host-avatar');
  scene.appendChild(avatar);
})();
