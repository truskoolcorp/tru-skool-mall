(() => {
  const destinations = {
    'concrete-rose': { name: 'Concrete Rose™', x: -4.25, z: -8, page: 'concrete-rose-showroom.html' },
    bijadi: { name: 'BiJaDi', x: 4.25, z: -8, page: 'bijadi-showroom.html' },
    'faithfully-faded': { name: 'Faithfully Faded®', x: -3.1, z: -20, page: 'faithfully-faded-showroom.html', host: 'ahnika', hostName: 'Ahnika Merlot' },
    hoe: { name: 'H.O.E.™', x: 4.25, z: -22, page: 'hoe-showroom.html' },
    wanderlust: { name: 'Wanderlust', x: -3.1, z: -36, page: 'wanderlust-showroom.html', host: 'ginger', hostName: 'Ginger Pelirroja' },
    'cafe-sativa': { name: 'Café Sativa®', x: 12.9, z: -18, page: 'cs-walkthrough.html' },
    'verse-alkemist': { name: 'THE Verse Alkemist™', x: 0, z: -55 },
  };
  const rooms = [
    ['Stage', 'Ahnika Merlot', 'stage'],
    ['Gallery', 'Zaria Solenne', 'gallery'],
    ['Kitchen', 'Andromeda Zouganelis', 'kitchen'],
    ['Cigar Lounge', 'Don Aurelio Vanté', 'cigar-lounge'],
  ];
  const panel = document.getElementById('guided-tour');
  const status = document.getElementById('guided-tour-status');
  const actions = document.getElementById('guided-tour-actions');
  const avatar = document.getElementById('glb-laviche');
  const rig = document.getElementById('camera-rig');
  let tour = null;
  let walking = false;

  function setWalking(value) {
    if (walking === value) return;
    walking = value;
    avatar.setAttribute('animation-mixer', {
      clip: value ? 'Walking' : 'Idle_4', loop: 'repeat', crossFadeDuration: 0.2,
    });
  }

  function updateStatus(text) {
    if (status.textContent !== text) status.textContent = text;
  }

  function say(text) {
    updateStatus(text);
    window.VoiceNarration?.speak(text, 'laviche');
  }

  function stop() {
    tour = null;
    setWalking(false);
    panel.hidden = true;
    actions.replaceChildren();
  }

  function button(label, run) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', run);
    actions.appendChild(element);
    return element;
  }

  function link(label, url) {
    const element = document.createElement('a');
    element.textContent = label;
    element.href = url;
    actions.appendChild(element);
  }

  function offerDirectEntry(destination, id) {
    if (destination.page) {
      link(id === 'cafe-sativa' ? 'Enter venue walkthrough' : 'Enter showroom', destination.page);
      return;
    }
    button('Go directly to store', () => {
      stop();
      window.teleportToStore(id);
    });
  }

  function arrive() {
    const { destination, id } = tour;
    actions.replaceChildren();
    tour = null;
    setWalking(false);
    if (destination.host) {
      say(`Here we are at ${destination.name}. Meet ${destination.hostName}, your guide for this store.`);
      button(`Talk to ${destination.hostName}`, () => {
        window.openAvatarChat(destination.host);
        stop();
      });
    } else if (id === 'cafe-sativa') {
      say('Welcome to Café Sativa®. Choose the venue walkthrough or meet one of the room hosts.');
      for (const [room, host, path] of rooms) {
        link(`${room} · ${host}`, `https://www.cafe-sativa.com/${path}`);
      }
    } else {
      say(`We’ve arrived at ${destination.name}.`);
    }
    offerDirectEntry(destination, id);
    button('End tour', stop);
  }

  function start(id) {
    const destination = destinations[id];
    if (!destination) return;
    stop();
    setDirectoryOpen(false);
    if (MallState.chatOpen) toggleChat();
    if (!avatar.getObject3D('mesh')) {
      status.textContent = 'Laviche is still loading. You can enter now or try the guided tour again.';
      panel.hidden = false;
      actions.replaceChildren();
      offerDirectEntry(destination, id);
      button('Dismiss', stop);
      return;
    }
    const position = avatar.object3D.position;
    const lane = 2.7;
    // The east aisle clears the central benches and planter at x=4.
    tour = { id, destination, points: [[lane, position.z], [lane, destination.z], [destination.x, destination.z]], index: 0 };
    panel.hidden = false;
    say(`Follow me to ${destination.name}. I’ll wait if you fall behind.`);
    offerDirectEntry(destination, id);
    button('End tour', stop);
  }

  AFRAME.registerComponent('laviche-tour', {
    tick(_time, delta) {
      if (!tour) return;
      const position = avatar.object3D.position;
      const guest = rig.object3D.position;
      const distance = Math.hypot(position.x - guest.x, position.z - guest.z);
      if (tour.index >= tour.points.length) {
        if (distance <= 2.3) arrive();
        else updateStatus('Come a little closer to finish the tour.');
        return;
      }
      if (distance > 4) {
        setWalking(false);
        updateStatus('I’ll wait here. Walk closer to continue.');
        return;
      }
      const [x, z] = tour.points[tour.index];
      const dx = x - position.x;
      const dz = z - position.z;
      const length = Math.hypot(dx, dz);
      if (length < 0.06) {
        tour.index++;
        if (tour.index >= tour.points.length) setWalking(false);
        return;
      }
      const step = Math.min(length, 1.15 * Math.min(delta, 60) / 1000);
      setWalking(true);
      updateStatus(`Follow Laviche to ${tour.destination.name}.`);
      avatar.object3D.rotation.y = Math.atan2(dx, dz);
      position.x += step * dx / length;
      position.z += step * dz / length;
    },
  });
  avatar.setAttribute('laviche-tour', '');
  document.querySelectorAll('[data-tour-destination]').forEach(element => {
    element.addEventListener('click', () => start(element.dataset.tourDestination));
  });
  window.MallTours = { get walking() { return walking; }, stop };
})();
