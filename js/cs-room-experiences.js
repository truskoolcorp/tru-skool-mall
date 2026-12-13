(() => {
  const site = 'https://www.cafe-sativa.com';
  const rooms = [
    {
      room: 'Gallery',
      title: 'Where the Brass Meets the Tide',
      image: '/gallery/where-the-brass-meets-the-tide-display.webp',
      tag: 'Café Sativa Studio · Digital art · On display',
      description: 'A brass saxophone at an open window catches the last light over the water. This piece is on display. The listing has the artwork and its story.',
      links: [['View artwork', '/gallery/where-the-brass-meets-the-tide'], ['Inquire about this artwork', '/contact?topic=general&artwork=where-the-brass-meets-the-tide'], ['Explore the collection', '/gallery']],
    },
    {
      room: 'Show Kitchen',
      title: 'Five Tables, One Kitchen',
      image: '/kitchen/five-tables-cover.webp',
      imageAlt: 'Bean supper with bread, lemon and olive leaves',
      tag: 'Andromeda Zouganelis · Digital cookbook',
      description: 'Andromeda’s digital cookbook includes 20 plant-forward recipes and two menus for sharing. Preview Black-eyed peas, tomato & chard, then get the full cookbook for $11.95 USD.',
      links: [['Buy the cookbook', '/kitchen/five-tables-one-kitchen?from=kitchen'], ['Preview the recipe', '/kitchen/five-tables-one-kitchen?from=kitchen#cookbook-excerpt']],
    },
    {
      room: 'Stage',
      title: 'What’s on stage',
      tag: 'Live music, comedy and spoken word',
      description: 'See confirmed upcoming shows on the Stage calendar. Explore Ahnika Merlot’s Already Gone premiere and browse VIP recordings.',
      links: [['See upcoming shows', '/stage'], ['Explore Ahnika’s Already Gone premiere', '/events/ahnika-already-gone'], ['Browse VIP recordings', '/vip/recordings']],
    },
    {
      room: 'Main Lounge & Bar',
      title: 'Horseshoe Bar menu',
      tag: 'Mixology and menu previews',
      description: 'Explore Laviche’s drinks menu, or make a Kitchen × Bar pairing at home. The rotating recipe series matches a dish from Andromeda’s Kitchen with an alcohol-free drink, such as whipped feta with lemon and a Ginger Lime Fizz.',
      links: [['Browse the drinks menu', '/bar'], ['Get the pairing recipes', '/events/kitchen-and-bar#recipes']],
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
      room: 'Beach Courtyard',
      title: 'Courtyard events',
      tag: 'Calendar and event inquiries',
      description: 'See what’s on across Café Sativa or ask about hosting, sponsoring or vending at a future gathering.',
      links: [['View the event calendar', '/events'], ['Contact Café Sativa', '/contact']],
    },
    {
      room: 'Cold Stoned',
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

  const soundButton = document.getElementById('tour-room-sound');
  const soundMonitors = [];
  const pauseMonitors = [];
  const soundPreferenceKey = 'cs-room-sound-muted';
  let soundEnabled = false;
  let mutedByGuest = false;
  try { mutedByGuest = localStorage.getItem(soundPreferenceKey) === '1'; } catch {}

  function setRoomSound(enabled) {
    soundEnabled = enabled;
    soundButton.setAttribute('aria-pressed', String(enabled));
    soundButton.title = enabled ? 'Mute room sound' : 'Enable room sound';
    for (const update of soundMonitors) update();
  }

  soundButton.addEventListener('click', () => {
    mutedByGuest = soundEnabled;
    try { localStorage.setItem(soundPreferenceKey, mutedByGuest ? '1' : '0'); } catch {}
    setRoomSound(!mutedByGuest);
  });
  for (const eventType of ['click', 'pointerup', 'keydown']) {
    document.addEventListener(eventType, event => {
      if (!event.isTrusted || mutedByGuest || soundEnabled || soundButton.contains(event.target) ||
          navigator.userActivation?.isActive === false) return;
      setRoomSound(true);
    }, { capture: true });
  }

  function button(label, action) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.addEventListener('click', action);
    return element;
  }

  function roomSlug(room) {
    return (room.room || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  }

  const roomGuides = {
    gallery: { intro: '/media/cafe-sativa/room-intros/gallery.mp4', instructions: '/media/cafe-sativa/gallery-guide.mp4', tip: 'Select the saxophone artwork to open its label and ask about the piece. Walk around the bronze sculpture to see it from the other side.' },
    'show-kitchen': { intro: '/media/cafe-sativa/room-intros/show-kitchen.mp4', instructions: '/media/cafe-sativa/show-kitchen-guide.mp4', tip: 'Select Andromeda’s cookbook display to preview a recipe or buy the digital cookbook.' },
    stage: { intro: '/media/cafe-sativa/room-intros/stage.mp4', instructions: '/media/cafe-sativa/stage-guide.mp4', tip: 'Select the Stage program near the seating to find the premiere, upcoming shows, and available replays.' },
    'main-lounge-bar': { intro: '/media/cafe-sativa/room-intros/horseshoe-bar.mp4', instructions: '/media/cafe-sativa/horseshoe-bar-guide.mp4', tip: 'Select the Bar menu display beside the lounge seating to explore the menu and the Kitchen × Bar pairing.',
    },
    'cigar-lounge': { intro: '/media/cafe-sativa/room-intros/cigar-lounge.mp4', instructions: '/media/cafe-sativa/cigar-lounge-guide.mp4', tip: 'Select the cedar humidor to explore the tasting profiles, or select the listening station for the podcast.' },
    'at-the-table': { intro: '/room-monitor/scenes/at-the-table.mp4', instructions: '/media/cafe-sativa/at-the-table-guide.mp4', tip: 'Select the program on the table for Café Sativa conversations and the event calendar.',
    },
    'beach-courtyard': { tip: 'Select the Courtyard events display for the calendar or to ask about hosting, sponsoring, or vending.' },
    'cold-stoned': { intro: '/media/cafe-sativa/room-intros/cold-stoned.mp4', instructions: '/media/cafe-sativa/cold-stoned-guide.mp4', tip: 'Select the flavor display on the gelato counter to browse Freya’s tasting flight and individual flavors.' },
  };
  let guideVideo;

  function stopGuideVideo() {
    if (!guideVideo) return;
    guideVideo.pause();
    guideVideo.removeAttribute('src');
    guideVideo.load();
    guideVideo = undefined;
  }

  function showGuide(room) {
    const slug = roomSlug(room);
    const guide = roomGuides[slug];
    if (!guide) return;
    const render = () => {
      stopGuideVideo();
      title.textContent = room.room;
      const directions = document.createElement('p');
      directions.textContent = guide.tip;
      const details = button('Explore this room', () => showRoom(room));
      content.replaceChildren(directions, details);
      if (guide.intro) {
        const video = document.createElement('video');
        guideVideo = video;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'none';
        video.style.cssText = 'display:block;width:100%;max-height:48vh';
        video.setAttribute('aria-label', room.room + ' introduction');
        video.src = guide.intro;
        if (guide.instructions) {
          video.addEventListener('ended', () => {
            video.src = guide.instructions;
            video.setAttribute('aria-label', room.room + ' instructions');
            video.play().catch(() => { /* Guests can use the native player controls. */ });
          }, { once: true });
        }
        content.prepend(video);
      }
      title.focus();
    };
    if (dialog.open) render();
    else open(render);
  }

  const arrivalLabels = new Map([
    ['stage', 'See what’s on'],
    ['main-lounge-bar', 'View bar menu'],
    ['cold-stoned', 'View flavors'],
  ]);
  const arrivalAction = button('', () => open(() => showRoom(arrivalRoom)));
  arrivalAction.hidden = true;
  directory.after(arrivalAction);
  let arrivalRoom;

  function jumpButton(label, destination) {
    const feedback = document.createElement('span');
    feedback.setAttribute('role', 'status');
    const action = button(label, () => {
      const moved = !document.dispatchEvent(new CustomEvent('cs-room-jump', {
        detail: destination, cancelable: true,
      }));
      if (!moved) {
        feedback.textContent = 'The 3D view is not ready for this shortcut. You can still browse room details.';
        return;
      }
      const arrivalLabel = arrivalLabels.get(destination);
      arrivalRoom = rooms.find(room => roomSlug(room) === destination);
      arrivalAction.hidden = !arrivalLabel;
      if (arrivalLabel) arrivalAction.textContent = arrivalLabel;
      dialog.close();
      (arrivalLabel ? arrivalAction : directory).focus();
    });
    const row = document.createElement('div');
    row.className = 'tour-experience-actions';
    row.append(action, feedback);
    return row;
  }

  const gelatoFlavors = [
    ['Roasted Pistachio', '#abb575', 'Roasted pistachio with a toasted finish.'],
    ['Dark Chocolate & Sea Salt', '#594037', 'Dark chocolate with a touch of sea salt.'],
    ['Pineapple-Lime Sorbet', '#f4d676', 'Bright pineapple and lime.'],
  ];
  let cigarProfiles = [];
  const cigarMenuReady = fetch('assets/cigar-menu.json', { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('Cigar menu unavailable');
      return response.json();
    })
    .then(profiles => { cigarProfiles = profiles; })
    .catch(() => { cigarProfiles = []; });

  function addCigarMenu(title, target = content) {
    const section = document.createElement('section');
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Loading cigar profiles…';
    section.append(status);
    target.append(section);
    cigarMenuReady.then(() => {
      if (!section.isConnected) return;
      if (!cigarProfiles.length) {
        status.textContent = 'Cigar profiles are temporarily unavailable.';
        return;
      }
      section.replaceChildren();
      addSelectionMenu(title, cigarProfiles, section);
    });
  }

  let humidorHinge;
  let humidorDoor;
  let humidorTrigger;
  let humidorFrame;
  let humidorOpen = false;
  let humidorMoving = false;

  function moveHumidor(open) {
    if (!humidorHinge || (open === humidorOpen && !humidorMoving)) return;
    if (humidorMoving && open === humidorOpen) return;
    humidorOpen = open;
    humidorMoving = true;
    cancelAnimationFrame(humidorFrame);
    const from = humidorHinge.rotation.y;
    const to = open ? -Math.PI * .44 : 0;
    const start = performance.now();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 560;
    if (humidorTrigger) humidorTrigger.textContent = open ? 'Opening humidor…' : 'Closing humidor…';
    function frame(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = t * t * (3 - 2 * t);
      humidorHinge.rotation.y = from + (to - from) * eased;
      if (t < 1) {
        humidorFrame = requestAnimationFrame(frame);
        return;
      }
      humidorMoving = false;
      if (humidorTrigger) humidorTrigger.textContent = open ? 'Browse cigars' : 'Open humidor';
    }
    humidorFrame = requestAnimationFrame(frame);
  }

  function addSelectionMenu(titleText, options, target = content, selectedName) {
    const heading = document.createElement('h3');
    heading.textContent = titleText;
    const list = document.createElement('div');
    list.className = 'tour-experience-actions';
    const selection = document.createElement('div');
    selection.setAttribute('role', 'status');
    for (const item of options) {
      const name = item[0];
      const details = typeof item[2] === 'object' ? item[2] : null;
      const note = details ? item[1] : item.at(-1);
      const choice = button(name, () => {
        for (const other of list.children) other.setAttribute('aria-pressed', String(other === choice));
        selection.textContent = name + ' · ' + note;
        if (!details) return;
        const photo = document.createElement('img');
        photo.src = details.image;
        photo.alt = name + ' cigar, photographed by Drew Estate';
        photo.style.cssText = 'max-height:12rem;width:100%;object-fit:contain';
        const facts = document.createElement('dl');
        for (const [label, value] of details.fields) {
          const term = document.createElement('dt');
          term.textContent = label;
          const definition = document.createElement('dd');
          definition.textContent = value;
          facts.append(term, definition);
        }
        const background = document.createElement('p');
        background.textContent = details.background;
        const sources = document.createElement('div');
        sources.className = 'tour-experience-actions';
        for (const [label, url] of details.sources) {
          const source = document.createElement('a');
          source.textContent = label;
          source.href = url;
          source.target = '_blank';
          source.rel = 'noopener';
          sources.append(source);
        }
        selection.append(photo, facts, background, sources);
      });
      choice.setAttribute('aria-pressed', 'false');
      list.append(choice);
      if (name === selectedName) choice.click();
    }
    target.append(heading, list, selection);
  }

  function showRoom(room, selectedFlavor) {
    stopGuideVideo();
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
      const destination = new URL(path, site);
      destination.searchParams.set('returnTo3d', '1');
      link.href = window.MallReferrals?.destination(destination.href, 'cafe_sativa_3d', roomSlug(room) || 'gallery_artwork') || destination.href;
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !rooms.includes(room)) return;
        try {
          history.replaceState({ ...history.state, returnToTourRoom: roomSlug(room) }, '');
        } catch { /* Browser Back still returns to the saved walkthrough position. */ }
      });
      actions.append(link);
    }
    if (roomGuides[roomSlug(room)]) {
      const guide = roomGuides[roomSlug(room)];
      actions.append(button(guide.intro ? 'Replay room welcome' : 'Room guide', () => showGuide(room)));
    }
    if (room.links.length) {
      const hint = document.createElement('p');
      hint.textContent = 'Use Return to 3D on the website to come back to this spot.';
      actions.append(hint);
    }
    if (rooms.includes(room)) {
      const roomUrl = new URL(location.pathname, location.origin);
      roomUrl.searchParams.set('room', roomSlug(room));
      const feedback = document.createElement('span');
      feedback.setAttribute('role', 'status');
      const share = document.createElement('a');
      share.href = roomUrl.href;
      share.textContent = 'Share room';
      share.addEventListener('click', async event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !navigator.clipboard) return;
        event.preventDefault();
        try {
          await navigator.clipboard.writeText(roomUrl.href);
          feedback.textContent = 'Room link copied';
        } catch {
          location.assign(roomUrl.href);
        }
      });
      actions.append(share, feedback);
    }
    if (room.title === 'Tidal Inversion') {
      document.dispatchEvent(new CustomEvent('cs-sculpture-action', { detail: actions }));
    }
    const back = button('All rooms', showDirectory);
    content.replaceChildren(label);
    if (room.image) {
      const image = document.createElement('img');
      image.src = room.image;
      if (room.image.startsWith('/') && !room.image.startsWith('/exhibits/')) image.src = site + room.image;
      image.alt = room.imageAlt || room.title;
      content.append(image);
    }
    content.append(description);
    const destination = roomSlug(room);
    if (rooms.includes(room)) {
      content.append(jumpButton('Go to ' + room.room, destination));
    }
    if (room.room === 'Cold Stoned') addSelectionMenu('Flavor preview', gelatoFlavors, content, selectedFlavor);
    if (room.room === 'Cigar Lounge') {
      const menu = document.createElement('details');
      const toggle = document.createElement('summary');
      toggle.textContent = 'Open humidor';
      menu.append(toggle);
      content.append(menu);
      addCigarMenu('Virtual cigar tasting menu', menu);
      menu.addEventListener('toggle', () => {
        toggle.textContent = menu.open ? 'Close humidor' : 'Open humidor';
        if (menu.isConnected && dialog.open) moveHumidor(menu.open);
      });
    }
    content.append(actions, back);
    if (room.room === 'Beach Courtyard') {
      const credit = document.createElement('p');
      credit.className = 'tour-experience-meta';
      const link = document.createElement('a');
      link.href = 'https://commons.wikimedia.org/wiki/File:Small_sea_waves_at_rocky_beach.opus';
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'Mnalis';
      const license = document.createElement('a');
      license.href = 'https://creativecommons.org/licenses/by/3.0/';
      license.textContent = 'CC BY 3.0';
      credit.append('Surf recording by ', link, ' (', license, '), looped and volume-adjusted.');
      const steps = document.createElement('a');
      steps.href = 'https://commons.wikimedia.org/wiki/File:Concrete_Steps_2.ogg';
      steps.target = '_blank';
      steps.rel = 'noopener';
      steps.textContent = 'Pwaivers';
      const stepsLicense = document.createElement('a');
      stepsLicense.href = 'https://creativecommons.org/licenses/by-sa/3.0/';
      stepsLicense.textContent = 'CC BY-SA 3.0';
      credit.append(' Footsteps by ', steps, ' (', stepsLicense, '), excerpted in playback.');
      content.append(credit);
    }
    title.focus();
  }

  function showHumidor(room) {
    title.textContent = 'Cedar humidor';
    content.replaceChildren();
    addCigarMenu('Choose a cigar to see its profile');
    content.append(button('Cigar Lounge options', () => {
      moveHumidor(false);
      showRoom(room);
    }));
  }

  function showDirectory() {
    moveHumidor(false);
    title.textContent = 'Explore the rooms';
    const list = document.createElement('ul');
    list.className = 'tour-experience-list';
    for (const room of rooms) {
      const item = document.createElement('li');
      const entry = button(room.room, () => showRoom(room));
      const detail = document.createElement('span');
      detail.textContent = room.title;
      entry.append(detail);
      const shortcut = jumpButton('Go', roomSlug(room));
      shortcut.classList.add('tour-room-shortcut');
      shortcut.querySelector('button').setAttribute('aria-label', 'Go to ' + room.room);
      item.append(entry, shortcut);
      list.append(item);
    }
    content.replaceChildren(jumpButton('Return to concierge', 'concierge'), list);
    title.focus();
  }

  function open(render) {
    dialog.showModal();
    window.__csModalOpen = true;
    for (const pause of pauseMonitors) pause();
    render();
  }

  directory.addEventListener('click', () => open(showDirectory));
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    window.__csModalOpen = false;
    stopGuideVideo();
    moveHumidor(false);
  });

  const returnRoom = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
    ? history.state?.returnToTourRoom : null;
  const linkedRoom = rooms.find(room => roomSlug(room) === returnRoom);
  if (linkedRoom) open(() => showRoom(linkedRoom));

  if (!window.AFRAME) return;
  const venue = document.getElementById('venue');
  // Surveyed mounting points on the venue model. Each display belongs to
  // its room geometry, including the program laid on the outdoor long table.
  const exhibitLocations = [
    null,
    { position: [18.5, 1.59, -17.32], title: 'Andromeda’s cookbook' },
    { position: [7.25, 1.36, -5.75], yaw: Math.PI, width: .56, stand: true, title: 'Stage program' },
    { position: [18.95, 1.36, -5.75], yaw: Math.PI, width: .56, stand: true, title: 'Bar menu' },
    { position: [26.3, 1.56, .082], title: 'Cigar Lounge listening station' },
    { position: [39, .808, 2.16], pitch: -Math.PI / 2, width: .56, title: 'At the Table program' },
    { position: [24.42, 1.58, .082], width: .68, title: 'Courtyard events' },
    null, // The Cold Stoned sign mounts to the refrigerated case.
  ];
  const exhibits = [];
  const sightlineGeometry = [];
  const pickingGeometry = [];
  const occlusionPoint = new THREE.Vector3();
  const occlusionHits = [];

  function isOccluded(ray, geometry, distance, ignore) {
    ray.far = Math.max(0, distance - .025);
    return geometry.some(({ object, bounds }) => {
      if (!object.visible || object === ignore ||
          !ray.ray.intersectBox(bounds, occlusionPoint) ||
          occlusionPoint.distanceToSquared(ray.ray.origin) > ray.far * ray.far &&
            !bounds.containsPoint(ray.ray.origin)) return false;
      occlusionHits.length = 0;
      ray.intersectObject(object, false, occlusionHits);
      return occlusionHits.length > 0;
    });
  }
  let mounted = false;

  function makeLabel(room, index, artwork, activate = () => open(() => showRoom(room))) {
    const marker = document.createElement('div');
    marker.className = 'tour-room-tag';
    marker.hidden = true;
    const trigger = button(room.label || (artwork ? 'View artwork' : arrivalLabels.get(roomSlug(room)) || 'Explore ' + room.room),
      activate);
    const tip = document.createElement('span');
    tip.id = 'tour-room-tip-' + index;
    tip.textContent = room.title;
    tip.className = 'tour-room-item-name';
    trigger.setAttribute('aria-describedby', tip.id);
    marker.append(tip, trigger);
    tags.append(marker);
    return marker;
  }

  function printDisplay(title, roomName) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 384;
    const context = canvas.getContext('2d');
    context.fillStyle = '#211b16';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#ab8d62';
    context.lineWidth = 6;
    context.strokeRect(17, 17, 734, 350);
    context.textAlign = 'center';
    context.fillStyle = '#e5cda9';
    context.font = '26px sans-serif';
    context.fillText(roomName.toUpperCase(), 384, 99, 630);
    context.fillStyle = '#fff4df';
    context.font = '53px Georgia';
    context.fillText(title, 384, 220, 650);
    context.font = '24px sans-serif';
    context.fillText('Select to explore', 384, 298);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function cookbookDisplay(room) {
    const texture = printDisplay(room.title, room.room);
    const canvas = texture.image;
    const context = canvas.getContext('2d');
    const photo = new Image();
    photo.onload = () => {
      const size = Math.min(photo.naturalWidth, photo.naturalHeight);
      context.fillStyle = '#211b16';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(photo, (photo.naturalWidth - size) / 2,
        (photo.naturalHeight - size) / 2, size, size, 15, 15, 354, 354);
      context.strokeStyle = '#ab8d62';
      context.lineWidth = 2;
      context.strokeRect(8, 8, 752, 368);
      context.textAlign = 'left';
      context.fillStyle = '#e5cda9';
      context.font = '22px sans-serif';
      context.fillText('ANDROMEDA ZOUGANELIS', 395, 81, 346);
      context.fillStyle = '#fff4df';
      context.font = '49px Georgia';
      context.fillText('Five Tables,', 395, 151, 346);
      context.fillText('One Kitchen', 395, 207, 346);
      context.font = '25px sans-serif';
      context.fillText('Digital cookbook · $11.95', 395, 271, 346);
      context.fillText('Preview a recipe', 395, 318, 346);
      texture.needsUpdate = true;
    };
    photo.src = room.image;
    return texture;
  }

  function galleryStudy(kind) {
    const canvas = document.createElement('canvas');
    canvas.width = 840;
    canvas.height = 600;
    const context = canvas.getContext('2d');
    const volcanic = kind === 'volcanic';
    const background = context.createLinearGradient(0, 0, 840, 600);
    const colors = volcanic ? ['#181b24', '#572936'] : ['#102a32', '#32766e'];
    background.addColorStop(0, colors[0]);
    background.addColorStop(1, colors[1]);
    context.fillStyle = background;
    context.fillRect(0, 0, 840, 600);

    if (volcanic) {
      const sun = context.createRadialGradient(586, 212, 4, 586, 212, 102);
      sun.addColorStop(0, '#fbd29b');
      sun.addColorStop(1, '#bb6046');
      context.fillStyle = sun;
      context.beginPath();
      context.arc(586, 212, 102, 0, Math.PI * 2);
      context.fill();
    }

    for (let layer = 0; layer < 9; layer++) {
      const palette = volcanic
        ? ['#8d4e4b', '#a7624d', '#754348', '#532e37', '#502c32', '#332732', '#2b2730', '#24242c', '#191e28']
        : ['#91b6a1', '#639b8d', '#477e7c', '#39736f', '#2e625e', '#285653', '#234747', '#193c43', '#142c37'];
      context.beginPath();
      context.moveTo(0, 600);
      for (let x = 0; x <= 840; x += 3) {
        const profile = volcanic
          ? 42 * Math.sin(x / 113 + layer * .58) + 32 * Math.sin(x / 61 + layer * .29)
          : 48 * Math.sin(x / 181 + layer * .41) + 23 * Math.cos(x / 98 + layer * .6);
        context.lineTo(x, 234 + layer * 40 + profile);
      }
      context.lineTo(840, 600);
      context.closePath();
      context.fillStyle = palette[layer];
      context.fill();
      context.strokeStyle = volcanic ? '#d38c6440' : '#cbe0ba58';
      context.lineWidth = 1.4;
      context.stroke();
    }

    // Fine-grain texture is deterministic so the edition looks the same on every visit.
    let seed = volcanic ? 271 : 617;
    for (let i = 0; i < 14500; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const x = seed % 840;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const y = seed % 600;
      context.fillStyle = i % 2 ? '#f9e3cb17' : '#11172224';
      context.fillRect(x, y, 2, 1);
    }
    return canvas;
  }

  function mountGalleryCollection(model) {
    model.traverse(object => {
      if (/^Gallery_abstract_canvas_study/.test(object.name)) object.visible = false;
    });
    const works = [
      ['Gallery_art_mounting_panel', 'volcanic', 'Basalt Afterglow',
        'Layers of volcanic rock step across a copper sunset in this digital landscape.'],
      ['Gallery_art_mounting_panel002', 'ocean', 'Atlantic Undertow',
        'Overlapping bands of teal and sea glass trace the deeper currents beneath the Atlantic.'],
    ];

    works.forEach(([anchor, kind, title, description], index) => {
      const panel = model.getObjectByName(anchor);
      if (!panel) return;
      const bounds = new THREE.Box3().setFromObject(panel);
      const center = bounds.getCenter(new THREE.Vector3());
      const canvas = galleryStudy(kind);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(bounds.max.x - bounds.min.x, bounds.max.y - bounds.min.y),
        new THREE.MeshStandardMaterial({
          map: texture, emissiveMap: texture, emissive: '#ffffff', emissiveIntensity: .42, roughness: .8,
        })
      );
      face.position.set(center.x, center.y, bounds.max.z + .006);
      scene.object3D.add(face);
      const room = {
        title, description, label: title, tag: 'Digital art · On display',
        image: canvas.toDataURL('image/webp', .88),
        links: [['Visit the Café Sativa Gallery', '/gallery']],
      };
      exhibits.push({
        room, face, marker: makeLabel(room, 'gallery-' + index, true),
        point: new THREE.Vector3(center.x, bounds.min.y - .17, bounds.max.z + .012),
      });
    });

    const plinth = model.getObjectByName('Gallery_low_installation_plinth');
    if (!plinth) return;
    const placeholder = model.getObjectByName('Gallery_abstract_sculpture');
    if (placeholder) placeholder.visible = false;
    const bounds = new THREE.Box3().setFromObject(plinth);
    const center = bounds.getCenter(new THREE.Vector3());
    const face = new THREE.Mesh(
      new THREE.TorusKnotGeometry(.18, .043, 104, 14, 2, 3),
      new THREE.MeshStandardMaterial({ color: '#b67c4e', metalness: .48, roughness: .31 })
    );
    face.name = 'Tidal_Inversion';
    face.rotation.set(.38, -.45, .35);
    face.updateMatrixWorld(true);
    const sculptureBounds = new THREE.Box3().setFromObject(face);
    face.position.set(center.x, bounds.max.y - sculptureBounds.min.y, center.z);
    scene.object3D.add(face);
    const room = {
      title: 'Tidal Inversion', label: 'Tidal Inversion',
      tag: 'Digital sculpture · On display',
      description: 'A loop of patinated bronze folds inward and back out again. Walk around the plinth to see how its silhouette changes.',
      links: [['Visit the Café Sativa Gallery', '/gallery']],
    };
    exhibits.push({
      room, face, marker: makeLabel(room, 'gallery-sculpture', true),
      point: new THREE.Vector3(center.x, bounds.max.y + .74, center.z),
    });
  }

  function mountGelatoCase(model, counter) {
    const bounds = new THREE.Box3().setFromObject(counter);
    const center = bounds.getCenter(new THREE.Vector3());
    const rack = new THREE.Group();
    rack.name = 'Cold Stoned refrigerated display';
    rack.position.set(center.x, bounds.max.y, center.z);
    const originalGlass = model.getObjectByName('Cold_Stoned_display_glass');
    if (originalGlass) originalGlass.visible = false;

    const steel = new THREE.MeshStandardMaterial({ color: '#b7b9ba', metalness: .63, roughness: .32 });
    const well = new THREE.MeshStandardMaterial({ color: '#34393b', metalness: .38, roughness: .52 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#eaf7f4', metalness: 0, roughness: .075, clearcoat: 1,
      transparent: true, opacity: .14, depthWrite: false,
    });
    glass.userData.indoorGlass = true;
    function box(width, height, depth, x, y, z, material) {
      const part = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      part.position.set(x, y, z);
      rack.add(part);
      return part;
    }
    const width = bounds.max.x - bounds.min.x - .10;
    box(width, .05, .61, 0, .025, 0, well);
    // A recessed grille behind the pans reads as part of the refrigerated well.
    const grilleCanvas = document.createElement('canvas');
    grilleCanvas.width = 512;
    grilleCanvas.height = 32;
    const grilleContext = grilleCanvas.getContext('2d');
    grilleContext.fillStyle = '#60696d';
    grilleContext.fillRect(0, 0, 512, 32);
    grilleContext.fillStyle = '#202629';
    for (let x = 5; x < 506; x += 11) {
      grilleContext.beginPath();
      grilleContext.roundRect(x, 6, 6, 20, 2);
      grilleContext.fill();
    }
    const grilleMap = new THREE.CanvasTexture(grilleCanvas);
    grilleMap.colorSpace = THREE.SRGBColorSpace;
    const grille = new THREE.Mesh(new THREE.PlaneGeometry(width - .09, .071),
      new THREE.MeshStandardMaterial({ map: grilleMap, metalness: .34, roughness: .52 }));
    grille.rotation.x = -Math.PI / 2;
    grille.position.set(0, .055, -.263);
    rack.add(grille);
    for (const x of [-width / 2, width / 2]) {
      box(.017, .37, .019, x, .265, .265, steel).rotation.x = -.24;
    }

    box(width, .024, .027, 0, .062, .299, steel);
    const front = box(width, .43, .012, 0, .28, .256, glass);
    front.rotation.x = -.24;
    box(width, .012, .18, 0, .489, .118, glass);
    box(width, .022, .028, 0, .489, .034, steel);
    box(width, .016, .022, 0, .489, .205, steel);
    for (const x of [-width / 2, width / 2]) {
      const end = new THREE.Shape();
      end.moveTo(-.29, .052);
      end.lineTo(.307, .052);
      end.lineTo(.205, .489);
      end.lineTo(-.29, .489);
      end.closePath();
      const pane = new THREE.Mesh(new THREE.ShapeGeometry(end), glass);
      pane.material.side = THREE.DoubleSide;
      pane.rotation.y = -Math.PI / 2;
      pane.position.x = x;
      rack.add(pane);
      box(.022, .022, .60, x, .063, 0, steel);
      box(.022, .022, .50, x, .489, -.04, steel);
    }

    // The recessed strip and three short-range lights give each pan an even,
    // neutral fill and put a continuous highlight along the glass cap.
    const strip = new THREE.MeshBasicMaterial({ color: '#f5f8ff' });
    box(width - .1, .009, .019, 0, .474, .044, strip);
    const panInterior = new THREE.MeshStandardMaterial({ color: '#7d858a', metalness: .48, roughness: .39 });
    for (const x of [-.79, 0, .79]) {
      const light = new THREE.PointLight('#f0f5ff', .27, .92, 2);
      light.position.set(x, .405, .06);
      rack.add(light);
    }
    const room = rooms.find(entry => entry.room === 'Cold Stoned');
    const scoop = new THREE.PlaneGeometry(.61, .38, 36, 24);
    scoop.rotateX(-Math.PI / 2);
    gelatoFlavors.forEach(([label, color], index) => {
      const x = (index - 1) * .79;
      box(.69, .024, .45, x, .064, -.048, panInterior);
      for (const edge of [-.225, .225]) box(.695, .012, .025, x, .151, -.048 + edge, steel);
      for (const edge of [-.339, .339]) box(.019, .012, .435, x + edge, .151, -.048, steel);
      for (const offset of [-.325, .325]) box(.035, .080, .45, x + offset, .107, -.048, steel);
      for (const offset of [-.215, .215]) box(.64, .080, .022, x, .107, -.048 + offset, steel);

      const surface = scoop.clone();
      const vertices = surface.attributes.position;
      const colors = new Float32Array(vertices.count * 3);
      const base = new THREE.Color(color);
      const shade = new THREE.Color();
      for (let i = 0; i < vertices.count; i++) {
        const u = vertices.getX(i) / .305;
        const v = vertices.getZ(i) / .19;
        const edge = Math.max(0, 1 - Math.pow(Math.max(Math.abs(u), Math.abs(v)), 5));
        const wave = Math.sin(v * 18 + u * 4 + Math.sin(u * 4)) * .012;
        const trench = Math.exp(-((u - .36 + v * .22) ** 2 * 26 + (v - .19) ** 2 * 4));
        const height = .052 + edge * (.058 + wave - .041 * trench + .008 * Math.sin(u * 63 + v * 49));
        vertices.setY(i, height);
        shade.copy(base).multiplyScalar(.92 + height * 1.1 + .04 * Math.sin(i * 83));
        shade.toArray(colors, i * 3);
      }
      surface.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      surface.computeVertexNormals();
      const gelato = new THREE.Mesh(surface, new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: .78,
      }));
      // Fine inclusions give each flavor its own surface detail at counter distance.
      const inclusion = new THREE.IcosahedronGeometry(.008, 0);
      const inclusionColors = ['#7b723c', '#9c7658', '#95a644'];
      const pieces = new THREE.InstancedMesh(inclusion,
        new THREE.MeshStandardMaterial({ color: inclusionColors[index], roughness: .91 }), 26);
      const transform = new THREE.Object3D();
      for (let i = 0; i < pieces.count; i++) {
        const vertex = (i * 181 + 91) % vertices.count;
        transform.position.fromBufferAttribute(vertices, vertex);
        transform.position.y += .003;
        transform.scale.set(1 + .2 * Math.sin(i * 4), .42, .65);
        transform.rotation.y = i * 2.4;
        transform.updateMatrix();
        pieces.setMatrixAt(i, transform.matrix);
      }
      gelato.add(pieces);
      gelato.name = label;
      gelato.position.set(x, .078, -.048);
      rack.add(gelato);

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 120;
      const context = canvas.getContext('2d');
      context.fillStyle = '#22201e';
      context.fillRect(0, 0, 512, 120);
      context.font = '32px sans-serif';
      context.fillStyle = '#fff0d9';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(label, 256, 60, 480);
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(.38, .089), new THREE.MeshBasicMaterial({ map }));
      tag.position.set(x, .101, .212);
      tag.rotation.x = -.48;
      rack.add(tag);
      exhibits.push({ room, face: tag, activate: () => open(() => showRoom(room, label)) });
    });
    scoop.dispose();
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(.42, .21),
      new THREE.MeshBasicMaterial({ map: printDisplay('Flavor menu', room.room), toneMapped: false })
    );
    sign.position.set(0, -.19, bounds.max.z - center.z + .015);
    rack.add(sign);
    new THREE.TextureLoader().load('/assets/brand/cold-stoned-sign.webp', texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const logo = new THREE.Mesh(
        new THREE.PlaneGeometry(.54, .54),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .12, toneMapped: false })
      );
      logo.name = 'Cold Stoned Gelato counter logo';
      logo.position.set(0, -.60, bounds.max.z - center.z + .016);
      rack.add(logo);
    });
    scene.object3D.add(rack);
    sign.updateWorldMatrix(true, false);
    exhibits.push({
      room, face: sign, marker: makeLabel({ ...room, label: 'Browse gelato flavors' }, 'gelato-case', false, () => open(() => showRoom(room))),
      point: sign.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -.17, .01)),
    });
  }

  function mountCounterFixtures(model) {
    const counter = model.getObjectByName('Cold_Stoned_display_counter');
    if (counter) mountGelatoCase(model, counter);

    const lettering = model.getObjectByName('COLD_STONED001_signage');
    if (lettering) {
      new THREE.TextureLoader().load('/assets/brand/cold-stoned-wordmark.webp', texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const bounds = new THREE.Box3().setFromObject(lettering);
        const ratio = texture.image.width / texture.image.height;
        const height = Math.min(.60, 2.65 / ratio);
        const wordmark = new THREE.Mesh(
          new THREE.PlaneGeometry(height * ratio, height),
          new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .50, toneMapped: false })
        );
        wordmark.name = 'Cold Stoned back-wall wordmark';
        bounds.getCenter(wordmark.position);
        wordmark.position.z = bounds.max.z + .006;
        scene.object3D.add(wordmark);
        lettering.visible = false;
      });
    }

    const door = model.getObjectByName('Humidor_glass_door');
    if (!door) return;
    humidorDoor = door;
    const bounds = new THREE.Box3().setFromObject(door);
    humidorHinge = new THREE.Group();
    humidorHinge.position.set(bounds.min.x, bounds.min.y, bounds.max.z);
    scene.object3D.add(humidorHinge);
    humidorHinge.attach(door);
    const handle = model.getObjectByName('Humidor_door_hardware');
    if (handle) humidorHinge.attach(handle);
    const lounge = rooms.find(room => room.room === 'Cigar Lounge');
    const activate = () => {
      if (dialog.open || humidorMoving) return;
      if (!humidorOpen) moveHumidor(true);
      else open(() => showHumidor(lounge));
    };
    const point = bounds.getCenter(new THREE.Vector3());
    point.y = bounds.max.y + .08;
    point.z = bounds.max.z + .16;
    const marker = makeLabel({ ...lounge, title: 'Cedar humidor', tag: 'Virtual tasting menu', label: 'Open humidor' }, 'humidor', true, activate);
    humidorTrigger = marker.querySelector('button');
    humidorTrigger.style.opacity = '1';
    exhibits.push({ room: lounge, face: door, point, activate, marker });
  }

  let monitorProgram;

  function mountWallMonitor({ slug, feed, name, position, yaw, width, isWelcomeScreen, bounds, hostFeature }) {
    const room = rooms.find(entry => roomSlug(entry) === slug);
    const guide = roomGuides[slug];
    const key = 'cs-' + feed + '-walkthrough-sequence-v1';
    const id = feed + (isWelcomeScreen ? '-monitor' : '-program');
    const height = width * 9 / 16;
    const finish = new THREE.MeshStandardMaterial({ color: '#24211e', metalness: .45, roughness: .55 });
    const housing = new THREE.Mesh(new THREE.BoxGeometry(width + .05, height + .05, .07), finish);
    housing.name = name + (isWelcomeScreen ? ' welcome wall monitor' : ' programming wall monitor');
    housing.position.set(...position);
    housing.rotation.y = yaw;

    const card = document.createElement('canvas');
    card.width = 640;
    card.height = 360;
    const ctx = card.getContext('2d');
    const poster = new THREE.CanvasTexture(card);
    poster.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({ map: poster, toneMapped: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    face.position.z = .038;
    housing.add(face);
    scene.object3D.add(housing);

    function showCard(title, subtitle) {
      ctx.fillStyle = '#171412';
      ctx.fillRect(0, 0, 640, 360);
      ctx.strokeStyle = '#a58056';
      ctx.strokeRect(24, 24, 592, 312);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f1d8b8';
      ctx.font = '44px Georgia';
      ctx.fillText(title, 320, 151, 540);
      ctx.font = '24px sans-serif';
      ctx.fillText(subtitle, 320, 215, 535);
      poster.needsUpdate = true;
      material.map = poster;
    }

    const video = document.createElement('video');
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'none';
    video.hidden = true;
    document.body.append(video);
    const texture = new THREE.VideoTexture(video);
    pauseMonitors.push(() => video.pause());
    texture.colorSpace = THREE.SRGBColorSpace;
    let seen = false;
    try { seen = localStorage.getItem(key) === '1'; } catch { /* Session fallback. */ }
    let started = false;
    let welcome = false;
    let visible = false;
    const fallback = isWelcomeScreen
      ? '/media/cafe-sativa/cafe-evening-loop.mp4'
      : '/media/cafe-sativa/cafe-terrace-loop.mp4';
    let featured = hostFeature ? guide.intro : fallback;
    let instructionUntil = 0;
    const intro = isWelcomeScreen ? guide?.intro : undefined;
    const instructions = isWelcomeScreen ? guide?.instructions : undefined;
    let needsGesture = false;

    let manualProgram = false;
    function updateMute() {
      video.muted = !soundEnabled || !(welcome || manualProgram);
    }

    function startPlayback() {
      // The modal owns playback while guests watch a guide or browse details.
      // Also guard sound callbacks and late autoplay retries between frames.
      if (dialog.open || document.hidden || !visible) return;
      video.play().catch(error => {
        if (error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError' && !video.muted) {
          setRoomSound(false);
          startPlayback();
          return;
        }
        needsGesture = error.name === 'NotAllowedError';
        showCard(name, needsGesture ? 'Click the screen to start video' : 'Video temporarily unavailable');
      });
    }

    soundMonitors.push(() => {
      updateMute();
      if (!video.muted && visible && !document.hidden && !video.ended && video.hasAttribute('src')) {
        startPlayback();
      }
    });

    function play(src, isWelcome, withProgramSound = false) {
      welcome = isWelcome;
      manualProgram = withProgramSound;
      video.loop = !isWelcome && !hostFeature;
      video.src = src;
      updateMute();
      startPlayback();
    }

    function showProgram() {
      welcome = false;
      if (intro) showCard(name, 'Select this screen to replay the welcome and guide');
      else if (hostFeature) showCard(name, 'Watch ' + hostFeature);
      else if (visible && !document.hidden) play(featured, false);
      else showCard(name, 'Select this screen to play featured video');
    }

    showProgram();
    video.addEventListener('playing', () => { needsGesture = false; material.map = texture; });
    video.addEventListener('error', () => {
      if (!intro && !hostFeature && !video.currentSrc.endsWith(fallback) && visible) {
        featured = fallback;
        play(fallback, false);
        return;
      }
      showCard(name, 'Video temporarily unavailable');
    });
    video.addEventListener('ended', () => {
      if (!welcome) {
        showProgram();
        return;
      }
      if (instructions && video.getAttribute('src') === intro) {
        play(instructions, true);
        return;
      }
      seen = true;
      try { localStorage.setItem(key, '1'); } catch { /* Session fallback. */ }
      showCard(name, 'Select the nearby room display for details');
      instructionUntil = performance.now() + 7000;
    });

    const replay = () => {
      started = true;
      instructionUntil = 0;
      if (intro) play(intro, true);
      else if (hostFeature) play(featured, false, true);
      else if (!video.paused && video.currentSrc.endsWith(featured)) {
        manualProgram = true;
        updateMute();
      } else play(featured, false, true);
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) video.pause();
    });
    monitorProgram ??= fetch('/room-monitor/program.json', { signal: AbortSignal.timeout(6000) })
      .then(response => response.ok ? response.json() : null)
      .catch(() => null);
    monitorProgram.then(program => {
        const mediaId = value => typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
        const id = program?.[feed]?.featuredMediaId;
        if (hostFeature || !mediaId(id)) return;
        featured = '/room-monitor/items/' + id;
        if (started && !isWelcomeScreen) showProgram();
      })
      .catch(() => { /* Keep the local welcome and program card usable. */ });

    const monitor = isWelcomeScreen
      ? { ...room, title: name + ' monitor', tag: 'Room video', label: intro ? 'Replay welcome and guide' : 'Play room video' }
      : { ...room, title: name + ' programming', tag: 'Featured content', label: hostFeature ? 'Watch ' + hostFeature : 'Play featured video' };
    exhibits.push({
      room: monitor, face, activate: replay, marker: makeLabel(monitor, id, true, replay),
      point: new THREE.Vector3(position[0] + Math.sin(yaw) * .046,
        position[1] + (slug === 'gallery' ? height / 2 + .05 : -height / 2 - .07), position[2]),
      updateScreen(inView, eye) {
        const inRoom = eye.x > bounds[0] && eye.x < bounds[1] &&
          eye.z > bounds[2] && eye.z < bounds[3];
        visible = inRoom && (Boolean(intro) || inView);
        if (!visible || document.hidden || dialog.open) {
          if (!video.paused) video.pause();
          return;
        }
        if (!started) {
          started = true;
          if (seen || !intro) showProgram();
          else replay();
        } else if (instructionUntil && performance.now() >= instructionUntil) {
          instructionUntil = 0;
          showProgram();
        } else if (!needsGesture && video.paused && !video.ended && !video.error && video.hasAttribute('src')) {
          startPlayback();
        }
      },
    });
  }

  function mountColdStonedSeating(model) {
    const tableParts = ['Table', 'Table_pedestal', 'Dining_table_bronze_floor_plate']
      .map(name => model.getObjectByName(name));
    const chairParts = ['Seat', 'Stage_Cabaret_chair_seat_apron',
      'Stage_Cabaret_chair_front_leg', 'Stage_Cabaret_chair_front_leg001',
      'Stage_Cabaret_chair_rear_upright', 'Stage_Cabaret_chair_rear_upright001',
      'Stage_Cabaret_chair_shaped_back', 'Stage_Cabaret_chair_inset_back_cushion']
      .map(name => model.getObjectByName(name));
    if ([...tableParts, ...chairParts].some(part => !part)) return;

    function copyFurniture(parts, x, z, yaw, name) {
      const group = new THREE.Group();
      group.name = name;
      group.position.set(x, 0, z);
      group.rotation.y = yaw;
      for (const part of parts) {
        const copy = part.clone(false);
        copy.position.x -= parts[0].position.x;
        copy.position.z -= parts[0].position.z;
        group.add(copy);
      }
      scene.object3D.add(group);
      return group;
    }

    for (const [table, x] of [[1, 8.4], [2, 12.1]]) {
      const tableZ = -16.35;
      copyFurniture(tableParts, x, tableZ, 0, 'Cold Stoned café table ' + table);
      for (const side of [-1, 1]) {
        const z = tableZ + side * .72;
        const id = 'cold-stoned-seat-' + table + (side < 0 ? '-back' : '-front');
        const chair = copyFurniture(chairParts, x, z, -side * Math.PI / 2, id);
        const activate = () => document.dispatchEvent(new CustomEvent('cs-seat', {
          detail: { x, z, yaw: side > 0 ? 0 : Math.PI },
        }));
        const seat = { title: 'Cold Stoned seating', tag: 'Café table ' + table, label: 'Sit here' };
        exhibits.push({ room: seat, activate, face: chair.children[0], marker: makeLabel(seat, id, true, activate),
          point: new THREE.Vector3(x, .92, z), interactionDistance: 3 });
      }
    }
  }

  function mountExhibits() {
    const model = venue.getObject3D('mesh');
    if (!model || mounted) return;
    mounted = true;
    model.updateWorldMatrix(true, true);
    // The hearth occupies the gap between the sofas formerly used by this lamp and table.
    const hearthFixtures = new Set([
      'Cigar_Room_walnut_side_table_top',
      'Cigar_Room_bronze_side_table_stem',
      'Cigar_Room_bronze_footplate',
      'Amber_lamp_brass_base',
      'Amber_lamp_slim_stem',
      'Woven_conical_desk_lampshade',
    ]);
    const fixtureCenter = new THREE.Vector3();
    model.traverse(object => {
      if (!object.isMesh || !object.geometry) return;
      if (hearthFixtures.has(object.name)) {
        new THREE.Box3().setFromObject(object).getCenter(fixtureCenter);
        if (Math.abs(fixtureCenter.x - 33.35) < .1 && Math.abs(fixtureCenter.z + 4.58) < .1) {
          object.visible = false;
          return;
        }
      }
      if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
      const bounds = object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld);
      const entry = { object, bounds };
      pickingGeometry.push(entry);
      if (/wall|partition|divider|facade|façade|glazing|exterior|guest.spine.to|lounge.to|vip.to|display.wall/i.test(object.name)) {
        sightlineGeometry.push(entry);
      }
    });
    mountCounterFixtures(model);
    mountGalleryCollection(model);
    mountColdStonedSeating(model);
    const bar = { slug: 'main-lounge-bar', feed: 'bar', name: 'The Horseshoe Bar', width: 2.05, bounds: [12, 25, -10, 0] };
    const lounge = { slug: 'cigar-lounge', feed: 'cigarLounge', name: 'VIP Cigar Lounge', width: 1.76, bounds: [25, 34, -10, 0] };
    mountWallMonitor({ ...bar, position: [12.17, 1.675, -3.375], yaw: Math.PI / 2, isWelcomeScreen: true });
    mountWallMonitor({ ...bar, position: [24.905, 1.675, -2.95], yaw: -Math.PI / 2, isWelcomeScreen: false });
    // The center sconce sits between the two artworks on the seating wall.
    const fixturePosition = new THREE.Vector3();
    model.traverse(object => {
      if (!/^(Sconce[ _]backplate|Antique.brass[ _]wall[ _]sconce[ _]diffuser|Wall[ _]sconce[ _]brass[ _]end|Evening[ _]practical[ _]wall[ _]sconce)/i.test(object.name)) return;
      object.getWorldPosition(fixturePosition);
      if (fixturePosition.x > 33.5 && Math.abs(fixturePosition.z + 4.6) < .05) object.visible = false;
    });
    mountWallMonitor({ ...lounge, position: [25.16, 1.99, -3.4], yaw: Math.PI / 2, isWelcomeScreen: false, hostFeature: 'Aurelio Vante' });
    mountWallMonitor({ ...lounge, position: [33.83, 2.16, -4.6], yaw: -Math.PI / 2, isWelcomeScreen: true });

    const coldStoned = { slug: 'cold-stoned', feed: 'coldStoned', name: 'Cold Stoned', width: 1.45, bounds: [7.5, 13, -21, -12.4] };
    mountWallMonitor({ ...coldStoned, position: [7.595, 1.675, -16.7], yaw: Math.PI / 2, isWelcomeScreen: true });
    mountWallMonitor({ ...coldStoned, position: [12.905, 1.675, -16.7], yaw: -Math.PI / 2, isWelcomeScreen: false });

    const kitchen = { slug: 'show-kitchen', feed: 'kitchen', name: 'Show Kitchen', width: 1.63, bounds: [13, 24, -17.4, -12.4] };
    mountWallMonitor({ ...kitchen, position: [13.095, 1.675, -14.9], yaw: Math.PI / 2, isWelcomeScreen: true });
    mountWallMonitor({ ...kitchen, position: [23.905, 1.675, -14.9], yaw: -Math.PI / 2, isWelcomeScreen: false });

    const galleryPaintingPosition = [3.75, 1.65, -20.67];
    const roomScreens = [
      { slug: 'gallery', feed: 'gallery', name: 'Gallery', position: [galleryPaintingPosition[0], 2.68, -20.72], yaw: 0, width: 1.52, bounds: [0, 7.5, -21, -13.8] },
      { slug: 'stage', feed: 'stage', name: 'Stage & Cabaret', position: [.026, 1.675, -5], yaw: Math.PI / 2, width: 1.72, bounds: [0, 12, -10, 0] },
      { slug: 'at-the-table', feed: 'table', name: 'At the Table', position: [39, 2.51, 4.12], yaw: Math.PI, width: 1.58, bounds: [35, 43, -1.15, 4.35] },
    ];
    for (const screen of roomScreens) mountWallMonitor({ ...screen, isWelcomeScreen: true });

    rooms.forEach((room, index) => {
      const mount = exhibitLocations[index];
      const isArt = index === 0;
      if (!mount && !isArt) return;
      const [x, y, z] = isArt ? galleryPaintingPosition : mount.position;
      const yaw = mount?.yaw ?? 0;
      const pitch = mount?.pitch ?? 0;
      const width = isArt ? 1.65 : mount.width ?? .78;

      function place(texture) {
        const height = width * texture.image.height / texture.image.width;
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(width + .075, height + .075, .035),
          new THREE.MeshStandardMaterial({ color: '#36271d', roughness: .8 })
        );
        frame.name = room.title + ' exhibit';
        frame.position.set(x, y, z);
        frame.rotation.set(pitch, yaw, 0);
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(width, height),
          new THREE.MeshStandardMaterial({
          map: texture, emissiveMap: texture, emissive: '#ffffff', emissiveIntensity: .42, roughness: .8,
        })
        );
        face.position.z = .019;
        frame.add(face);
        scene.object3D.add(frame);
        if (mount?.stand) {
          const finish = new THREE.MeshStandardMaterial({ color: '#45342a', metalness: .55, roughness: .43 });
          const standHeight = y - height / 2;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(.022, .028, standHeight, 12), finish);
          post.position.set(x, standHeight / 2, z);
          const base = new THREE.Mesh(new THREE.CylinderGeometry(.15, .16, .025, 20), finish);
          base.position.set(x, .015, z);
          scene.object3D.add(post, base);
        }
        exhibits.push({
          room, face, marker: makeLabel(room, index, isArt),
          point: pitch ? new THREE.Vector3(x, y + .09, z) :
            new THREE.Vector3(x + Math.sin(yaw) * .025, y - height / 2 - .11, z + Math.cos(yaw) * .025),
        });
      }

      if (isArt) {
        new THREE.TextureLoader().load('/exhibits/where-the-brass-meets-the-tide.webp', texture => {
          texture.colorSpace = THREE.SRGBColorSpace;
          place(texture);
        });
      } else {
        place(room.room === 'Show Kitchen' ? cookbookDisplay(room) : printDisplay(mount.title, room.room));
      }
    });
  }

  venue.addEventListener('model-loaded', mountExhibits);
  mountExhibits();

  function enableExhibitPointer() {
    const canvas = scene.canvas;
    const pointer = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    let press;
    let hovered;
    let hoverTimer;
    let hoverPoint;
    function cancelHover() {
      clearTimeout(hoverTimer);
      hoverTimer = undefined;
      hoverPoint = undefined;
    }

    function hitExhibit(event, accurate) {
      if (dialog.open || !scene.camera) return;
      const bounds = canvas.getBoundingClientRect();
      pointer.set(
        (event.clientX - bounds.left) / bounds.width * 2 - 1,
        1 - (event.clientY - bounds.top) / bounds.height * 2
      );
      ray.setFromCamera(pointer, scene.camera);
      ray.far = 8;
      const visible = exhibits.filter(exhibit => exhibit.updateScreen || !exhibit.marker?.hidden);
      const hit = ray.intersectObjects(visible.map(exhibit => exhibit.face), false)[0];
      if (!hit) return;
      // Do not select displays through the room walls or furniture.
      if (isOccluded(ray, accurate ? pickingGeometry : sightlineGeometry, hit.distance, hit.object)) return;
      return visible.find(exhibit => exhibit.face === hit.object);
    }

    function setHover(next) {
      if (hovered === next) return;
      hovered = next;
      canvas.style.cursor = hovered ? 'pointer' : '';
    }

    canvas.addEventListener('pointermove', event => {
      if (press || event.buttons || event.pointerType !== 'mouse') return;
      hoverPoint = { clientX: event.clientX, clientY: event.clientY };
      if (hoverTimer !== undefined) return;
      hoverTimer = setTimeout(() => {
        hoverTimer = undefined;
        if (hoverPoint && !press) setHover(hitExhibit(hoverPoint, false));
      }, 70);
    }, { passive: true });
    canvas.addEventListener('pointerleave', () => {
      cancelHover();
      setHover(undefined);
      press = null;
    });
    canvas.addEventListener('pointercancel', () => { press = null; });
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      cancelHover();
      setHover(undefined);
      press = { clientX: event.clientX, clientY: event.clientY, pointerId: event.pointerId };
    }, { passive: true });
    canvas.addEventListener('pointerup', event => {
      const start = press;
      press = null;
      if (start?.pointerId !== event.pointerId ||
          Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) >= 7) return;
      const point = { clientX: event.clientX, clientY: event.clientY };
      requestAnimationFrame(() => setTimeout(() => {
        const exhibit = hitExhibit(point, true);
        if (!exhibit) return;
        if (exhibit.activate) exhibit.activate();
        else open(() => showRoom(exhibit.room));
      }, 0));
    }, { passive: true });
  }

  if (scene.canvas) enableExhibitPointer();
  else scene.addEventListener('render-target-loaded', enableExhibitPointer, { once: true });

  function enableControllerSelection() {
    const xr = scene.renderer?.xr;
    if (!xr) return;
    const rig = document.getElementById('tour-rig').object3D;
    const ray = new THREE.Raycaster();
    ray.far = 4;
    const transform = new THREE.Matrix4();
    const rowStart = 110;
    const rowStep = 66;
    const rowHeight = 54;
    const panelSize = 512;
    const panelHeight = 660;
    let panel, canvas, context;
    const cigarPhotos = [];
    let currentSelection = -1;

    function paintMenu(selection = -1) {
      currentSelection = selection;
      context.fillStyle = '#211812';
      context.fillRect(0, 0, panelSize, panelHeight);
      context.strokeStyle = '#bb925d';
      context.lineWidth = 5;
      context.strokeRect(4, 4, panelSize - 8, panelHeight - 8);
      context.fillStyle = '#fff0d6';
      context.font = 'bold 42px sans-serif';
      context.fillText('Cedar humidor', 28, 61);
      context.font = '24px sans-serif';
      context.fillText('Virtual cigar tasting', 28, 93);
      [...cigarProfiles.map(([name]) => name), 'Close humidor'].forEach((label, index) => {
        const y = rowStart + rowStep * index;
        context.fillStyle = selection === index ? '#8a623a' : '#413022';
        context.fillRect(24, y, panelSize - 48, rowHeight);
        context.fillStyle = '#fff0d6';
        context.font = 'bold 31px sans-serif';
        context.fillText(label, 41, y + 36, panelSize - 82);
      });
      context.fillStyle = '#fff0d6';
      context.font = '23px sans-serif';
      const profile = cigarProfiles[selection];
      const note = profile ? profile[1] : 'Point and press the trigger to select.';
      let line = '';
      let y = 461;
      for (const word of note.split(' ')) {
        const candidate = line ? line + ' ' + word : word;
        if (context.measureText(candidate).width > panelSize - 56 && line) {
          context.fillText(line, 28, y);
          line = word;
          y += 27;
        } else {
          line = candidate;
        }
      }
      context.fillText(line, 28, y);
      if (profile) {
        const fields = Object.fromEntries(profile[2].fields);
        context.font = '23px sans-serif';
        context.fillText(fields.Maker + ' · ' + fields.Body, 28, 532, 345);
        context.fillText(fields['Shape and size'], 28, 565, 345);
        context.fillText(fields.Wrapper + ' wrapper', 28, 598, 345);
        if (fields.Binder) context.fillText(fields.Binder + ' binder', 28, 631, 345);
        const cigarPhoto = cigarPhotos[selection];
        if (cigarPhoto?.naturalHeight) {
          const height = 145;
          const width = Math.min(115, height * cigarPhoto.naturalWidth / cigarPhoto.naturalHeight);
          context.drawImage(cigarPhoto, 432 - width / 2, 504, width, height);
        }
      }
      panel.material.map.needsUpdate = true;
    }

    function showMenu() {
      if (!panel) {
        canvas = document.createElement('canvas');
        canvas.width = panelSize;
        canvas.height = panelHeight;
        cigarProfiles.forEach(([, , details], index) => {
          const photo = new Image();
          photo.crossOrigin = 'anonymous';
          photo.onload = () => {
            if (panel?.visible && currentSelection === index) paintMenu(index);
          };
          cigarPhotos[index] = photo;
          photo.src = details.image;
        });
        context = canvas.getContext('2d');
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        panel = new THREE.Mesh(
          new THREE.PlaneGeometry(.92, .92 * panelHeight / panelSize),
          new THREE.MeshBasicMaterial({ map, toneMapped: false })
        );
        panel.name = 'XR humidor tasting menu';
        const bounds = new THREE.Box3().setFromObject(humidorDoor);
        panel.position.set(bounds.max.x + .51, 1.68, bounds.max.z + .22);
        scene.object3D.add(panel);
      }
      paintMenu();
      panel.visible = true;
    }

    function closeMenu() {
      if (panel) panel.visible = false;
      moveHumidor(false);
    }

    function select(event) {
      if (!humidorDoor || humidorMoving || dialog.open || event.inputSource.targetRayMode !== 'tracked-pointer') return;
      const reference = xr.getReferenceSpace();
      const pose = reference && event.frame.getPose(event.inputSource.targetRaySpace, reference);
      if (!pose) return;
      rig.updateWorldMatrix(true, false);
      transform.fromArray(pose.transform.matrix).premultiply(rig.matrixWorld);
      ray.ray.origin.setFromMatrixPosition(transform);
      ray.ray.direction.set(0, 0, -1).transformDirection(transform);
      ray.far = 4;
      const targets = panel?.visible ? [humidorDoor, panel] : [humidorDoor];
      const target = ray.intersectObjects(targets, false)[0];
      if (!target) return;
      if (isOccluded(ray, pickingGeometry, target.distance, humidorDoor)) return;
      if (target.object === panel && target.uv) {
        const offset = (1 - target.uv.y) * panelHeight - rowStart;
        const row = Math.floor(offset / rowStep);
        if (row < 0 || offset % rowStep >= rowHeight || target.uv.x < .05 || target.uv.x > .95) return;
        if (row === cigarProfiles.length) closeMenu();
        else if (row < cigarProfiles.length) paintMenu(row);
      } else if (humidorOpen) {
        closeMenu();
      } else {
        moveHumidor(true);
        cigarMenuReady.then(() => {
          if (cigarProfiles.length && humidorOpen && xr.getSession()) showMenu();
        });
      }
    }

    xr.addEventListener('sessionstart', () => {
      const session = xr.getSession();
      if (!session) return;
      session.addEventListener('select', select);
      session.addEventListener('end', () => {
        session.removeEventListener('select', select);
        closeMenu();
      }, { once: true });
    });
  }

  if (scene.renderer) enableControllerSelection();
  else scene.addEventListener('renderstart', enableControllerSelection, { once: true });

  AFRAME.registerComponent('cs-room-tags', {
    init() {
      this.view = new THREE.Vector3();
      this.screen = new THREE.Vector3();
      this.eye = new THREE.Vector3();
      this.direction = new THREE.Vector3();
      this.facing = new THREE.Vector3();
      this.nextUpdate = 0;
      this.sightline = new THREE.Raycaster();
    },
    tick(time) {
      if (time < this.nextUpdate) return;
      this.nextUpdate = time + 66;
      const camera = scene.camera;
      const canvas = scene.canvas;
      if (!camera || !canvas) return;
      let selected;
      let bestScore = Infinity;
      this.eye.setFromMatrixPosition(camera.matrixWorld);
      for (const { marker, point, face, updateScreen, interactionDistance } of exhibits) {
        if (!marker) continue;
        this.view.copy(point).applyMatrix4(camera.matrixWorldInverse);
        this.screen.copy(this.view).applyMatrix4(camera.projectionMatrix);
        const { x, y } = this.screen;
        // A wide wall screen can already be visible when its marker is near the edge.
        const limit = updateScreen ? 1.24 : .84;
        let hidden = this.view.z >= -.25 || this.view.lengthSq() > (updateScreen ? 100 : 64) ||
          Math.abs(x) > limit || Math.abs(y) > .65;
        if (!hidden && face.geometry.type === 'PlaneGeometry') {
          this.direction.subVectors(point, this.eye);
          this.facing.set(0, 0, 1).transformDirection(face.matrixWorld);
          hidden = this.facing.dot(this.direction) >= 0;
        }
        let distance;
        if (!hidden) {
          this.direction.subVectors(point, this.eye);
          distance = this.direction.length();
          this.sightline.set(this.eye, this.direction.normalize());
          hidden = isOccluded(this.sightline, sightlineGeometry, distance, face);
        }
        const markerHidden = hidden || Math.abs(x) > .84;
        if (marker.hidden !== markerHidden) marker.hidden = markerHidden;
        updateScreen?.(!hidden, this.eye);
        if (hidden) continue;
        if (markerHidden || distance > (interactionDistance ?? (updateScreen ? 10 : 4))) continue;
        // Keep a focused action stable while the visitor operates it.
        const score = marker.contains(document.activeElement) ? -1 : x * x + y * y;
        if (score < bestScore) {
          selected = marker;
          bestScore = score;
        }
      }
      if (this.selected !== selected) {
        this.selected?.classList.remove('is-selected');
        selected?.classList.add('is-selected');
        this.selected = selected;
      }
    },
  });
  scene.setAttribute('cs-room-tags', '');
})();
