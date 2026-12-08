(() => {
  const site = 'https://www.cafe-sativa.com';
  const rooms = [
    {
      room: 'Gallery', point: [3.55, 2.12, -12.32],
      title: 'Where the Brass Meets the Tide',
      image: '/gallery/where-the-brass-meets-the-tide-display.webp',
      tag: 'Café Sativa Studio · Digital art · On display',
      description: 'A brass saxophone at an open window catches the last light over the water. Open the Gallery listing for a closer look.',
      links: [['View artwork', '/gallery/where-the-brass-meets-the-tide'], ['Explore the collection', '/gallery']],
    },
    {
      room: 'Show Kitchen', point: [17.45, 2.12, -12.32],
      title: 'Five Tables, One Kitchen',
      tag: 'Andromeda Zouganelis · Digital cookbook',
      description: 'Explore Andromeda’s 20 plant-forward recipes and two menus for sharing. Preview the cookbook and see the current price on its product page.',
      links: [['Preview or buy the cookbook', '/kitchen/five-tables-one-kitchen?from=kitchen'], ['Explore The Kitchen', '/kitchen']],
    },
    {
      room: 'Stage', point: [6, 2.12, -10.16],
      title: 'What’s on stage',
      tag: 'Live music, comedy and spoken word',
      description: 'See confirmed sessions, past programming and entry details on the Stage and events pages.',
      links: [['See Stage programming', '/stage'], ['View the event calendar', '/events']],
    },
    {
      room: 'Main Lounge & Bar', point: [17.6, 2.12, -10.08],
      title: 'From behind the bar',
      tag: 'Mixology and menu previews',
      description: 'Explore Café Sativa’s bar menu and mixology programming.',
      links: [['Explore The Bar', '/bar'], ['See Bar events', '/events?category=bar']],
    },
    {
      room: 'Cigar Lounge',
      title: 'What Are You Smoking?',
      tag: 'Cigar Lounge podcast',
      description: 'Listen to the show and explore the Lounge’s conversations on cigar craft.',
      links: [['Listen in the Cigar Lounge', '/cigar-lounge'], ['Explore membership', '/membership']],
    },
    {
      room: 'At the Table',
      title: 'Pull up a chair',
      tag: 'Conversation with Keith Ingram',
      description: 'Explore the conversations and see when the next confirmed gathering is announced.',
      links: [['Visit At the Table', '/at-the-table'], ['View the event calendar', '/events']],
    },
    {
      room: 'Beach Courtyard', point: [18, 2.32, -0.15],
      title: 'Courtyard events',
      tag: 'Calendar and event inquiries',
      description: 'See what’s on across Café Sativa or ask about hosting, sponsoring or vending at a future gathering.',
      links: [['View the event calendar', '/events'], ['Contact Café Sativa', '/contact']],
    },
    {
      room: 'Cold Stoned', point: [9.78, 2.12, -12.32],
      title: 'Freya’s gelato counter',
      tag: 'Tenerife opening menu preview',
      description: 'Explore the planned tasting flight, pineapple-lime sorbet and other flavors. The menu is a preview.',
      links: [['See the flavor lineup', '/cold-stoned']],
    },
  ];

  const scene = document.getElementById('tour-scene');
  const dialog = document.getElementById('tour-experience-dialog');
  const title = document.getElementById('tour-experience-title');
  const content = document.getElementById('tour-experience-content');
  const directory = document.getElementById('tour-experiences');
  const tags = document.getElementById('tour-room-tags');

  function button(label, action) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', action);
    return element;
  }

  function showRoom(room) {
    title.textContent = room.title;
    const label = document.createElement('p');
    label.className = 'tour-experience-meta';
    label.textContent = room.tag;
    const description = document.createElement('p');
    description.textContent = room.description;
    const actions = document.createElement('div');
    actions.className = 'tour-experience-actions';
    for (const [label, path] of room.links) {
      const link = document.createElement('a');
      link.textContent = label;
      link.href = site + path;
      link.target = '_blank';
      link.rel = 'noopener';
      actions.append(link);
    }
    const back = button('All rooms', showDirectory);
    content.replaceChildren(label);
    if (room.image) {
      const image = document.createElement('img');
      image.src = site + room.image;
      image.alt = room.title;
      content.append(image);
    }
    content.append(description, actions, back);
    title.focus();
  }

  function showDirectory() {
    title.textContent = 'Explore the rooms';
    const list = document.createElement('ul');
    list.className = 'tour-experience-list';
    for (const room of rooms) {
      const item = document.createElement('li');
      const entry = button(room.room, () => showRoom(room));
      const detail = document.createElement('span');
      detail.textContent = room.title;
      entry.append(detail);
      item.append(entry);
      list.append(item);
    }
    content.replaceChildren(list);
    title.focus();
  }

  function open(render) {
    dialog.showModal();
    window.__csModalOpen = true;
    render();
  }

  directory.addEventListener('click', () => open(showDirectory));
  dialog.addEventListener('close', () => { window.__csModalOpen = false; });

  if (!window.AFRAME) return;
  const markers = rooms.filter(room => room.point).map((room, index) => {
    const marker = document.createElement('div');
    marker.className = 'tour-room-tag';
    marker.hidden = true;
    const trigger = button(room.room, () => open(() => showRoom(room)));
    const tip = document.createElement('span');
    tip.id = 'tour-room-tip-' + index;
    tip.setAttribute('role', 'tooltip');
    tip.textContent = room.title + ' · ' + room.tag;
    trigger.setAttribute('aria-describedby', tip.id);
    marker.append(trigger, tip);
    tags.append(marker);
    return { marker, point: new THREE.Vector3(...room.point) };
  });

  AFRAME.registerComponent('cs-room-tags', {
    init() {
      this.view = new THREE.Vector3();
      this.screen = new THREE.Vector3();
    },
    tick() {
      const camera = scene.camera;
      const canvas = scene.canvas;
      if (!camera || !canvas) return;
      const bounds = canvas.getBoundingClientRect();
      for (const { marker, point } of markers) {
        this.view.copy(point).applyMatrix4(camera.matrixWorldInverse);
        this.screen.copy(this.view).applyMatrix4(camera.projectionMatrix);
        const { x, y } = this.screen;
        marker.hidden = this.view.z >= -.25 || this.view.lengthSq() > 25 ||
          Math.abs(x) > .84 || Math.abs(y) > .65;
        if (marker.hidden) continue;
        marker.style.left = bounds.left + (x + 1) * bounds.width / 2 + 'px';
        marker.style.top = bounds.top + (1 - y) * bounds.height / 2 + 'px';
      }
    },
  });
  scene.setAttribute('cs-room-tags', '');
})();
