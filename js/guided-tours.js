(() => {
  const destinations = {
    mall: { name: 'the Tru Skool Mall', x: 2.7, z: -55 },
    'concrete-rose': { name: 'Concrete Rose™', x: -4.25, z: -8, page: 'concrete-rose-showroom.html' },
    bijadi: { name: 'BiJaDi', x: 4.25, z: -8, page: 'bijadi-showroom.html' },
    'faithfully-faded': { name: 'Faithfully Faded®', x: -3.1, z: -20, page: 'faithfully-faded-showroom.html', host: 'ahnika', hostName: 'Ahnika Merlot' },
    hoe: { name: 'H.O.E.™', x: 4.25, z: -22, page: 'hoe-showroom.html' },
    wanderlust: { name: 'Wanderlust', x: -3.1, z: -36, page: 'wanderlust-showroom.html', host: 'ginger', hostName: 'Ginger Pelirroja' },
    'cafe-sativa': { name: 'Café Sativa®', x: 12.9, z: -18, page: 'cs-walkthrough.html' },
    'verse-alkemist': { name: 'THE Verse Alkemist™', x: 0, z: -55, page: 'verse-record-store.html' },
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

  function say(text) {
    status.textContent = text;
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

  function arrive() {
    const { destination, id } = tour;
    actions.replaceChildren();
    tour = null;
    setWalking(false);
    if (id === 'mall') {
      say('Our final stop is THE Verse Alkemist™ Record Store, darling. You can walk in to explore music and merch, or open the Store Directory to revisit any stop.');
      link('Enter record store', 'verse-record-store.html');
      button('Open Store Directory', () => { stop(); setDirectoryOpen(true); });
    } else if (destination.host) {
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
    if (destination.page) link(id === 'cafe-sativa' ? 'Enter venue walkthrough' : id === 'verse-alkemist' ? 'Enter record store' : 'Enter showroom', destination.page);
    button('End tour', stop);
  }

  function start(id) {
    const destination = destinations[id];
    if (!destination) return false;
    if (!avatar.getObject3D('mesh')) {
      status.textContent = 'Laviche is still loading. Try the tour again in a moment.';
      panel.hidden = false;
      actions.replaceChildren();
      button('Dismiss', stop);
      return true;
    }
    stop();
    setDirectoryOpen(false);
    if (MallState.chatOpen) toggleChat();
    const position = avatar.object3D.position;
    const lane = 2.7;
    // The east aisle clears the central benches and planter at x=4.
    const points = id === 'mall'
      ? [
        [lane, position.z],
        [lane, -8, 'Concrete Rose™ is on the left and BiJaDi is on the right.'],
        [lane, -20, 'Here’s Faithfully Faded® on the left.'],
        [lane, destinations.hoe.z, 'On your right is H.O.E.™, Happiness Over Everything. Explore the apparel collection and its message: Peace on Purpose.'],
        [lane, -29, 'The Café Sativa® entrance is off the main corridor.'],
        [lane, -36, 'Wanderlust is on the left, where Ginger can show you around.'],
        [lane, -55],
        [destinations['verse-alkemist'].x, destinations['verse-alkemist'].z],
      ]
      : [[lane, position.z], [lane, destination.z], [destination.x, destination.z]];
    tour = { id, destination, points, index: 0 };
    panel.hidden = false;
    say(`Follow me to ${destination.name}. I’ll wait if you fall behind.`);
    button('End tour', stop);
    return true;
  }

  AFRAME.registerComponent('laviche-tour', {
    tick(_time, delta) {
      if (!tour) return;
      const position = avatar.object3D.position;
      const guest = rig.object3D.position;
      const distance = Math.hypot(position.x - guest.x, position.z - guest.z);
      if (tour.index >= tour.points.length) {
        if (distance <= 2.3) arrive();
        else status.textContent = 'Come a little closer to finish the tour.';
        return;
      }
      if (distance > 4) {
        setWalking(false);
        status.textContent = 'I’ll wait here. Walk closer to continue.';
        return;
      }
      const [x, z, narration] = tour.points[tour.index];
      const dx = x - position.x;
      const dz = z - position.z;
      const length = Math.hypot(dx, dz);
      if (length < 0.06) {
        if (narration && tour.index < tour.points.length - 1) say(narration);
        tour.index++;
        if (tour.index >= tour.points.length) setWalking(false);
        return;
      }
      const step = Math.min(length, 1.15 * Math.min(delta, 60) / 1000);
      setWalking(true);
      status.textContent = `Follow Laviche to ${tour.destination.name}.`;
      avatar.object3D.rotation.y = Math.atan2(dx, dz);
      position.x += step * dx / length;
      position.z += step * dz / length;
    },
  });
  avatar.setAttribute('laviche-tour', '');
  document.querySelectorAll('[data-tour-destination]').forEach(element => {
    element.addEventListener('click', () => start(element.dataset.tourDestination));
  });
  window.MallTours = { get walking() { return walking; }, start, stop };
})();
