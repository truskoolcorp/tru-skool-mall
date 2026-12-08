(() => {
  const site = 'https://www.cafe-sativa.com';
  const rooms = [
    {
      room: 'Gallery',
      title: 'Where the Brass Meets the Tide',
      image: '/gallery/where-the-brass-meets-the-tide-display.webp',
      tag: 'Café Sativa Studio · Digital art · On display',
      description: 'A brass saxophone at an open window catches the last light over the water. Open the Gallery listing for a closer look.',
      links: [['View artwork', '/gallery/where-the-brass-meets-the-tide'], ['Explore the collection', '/gallery']],
    },
    {
      room: 'Show Kitchen',
      title: 'Five Tables, One Kitchen',
      tag: 'Andromeda Zouganelis · Digital cookbook',
      description: 'Explore Andromeda’s 20 plant-forward recipes and two menus for sharing. Preview the cookbook and see the current price on its product page.',
      links: [['Preview or buy the cookbook', '/kitchen/five-tables-one-kitchen?from=kitchen'], ['Explore The Kitchen', '/kitchen']],
    },
    {
      room: 'Stage',
      title: 'What’s on stage',
      tag: 'Live music, comedy and spoken word',
      description: 'See confirmed sessions, past programming and entry details on the Stage and events pages.',
      links: [['See Stage programming', '/stage'], ['View the event calendar', '/events']],
    },
    {
      room: 'Main Lounge & Bar',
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
  const venue = document.getElementById('venue');
  const exhibitLocations = [
    ['Gallery_floor', .5, 'Featured artwork'],
    ['Show_kitchen_and_class_floor', .5, 'Andromeda’s cookbook'],
    ['Stage_and_cabaret_floor', .5, 'Stage program'],
    ['Main_Lounge_and_Horseshoe_Bar_floor', .2, 'Bar menu'],
    ['Main_Lounge_and_Horseshoe_Bar_floor', .5, 'Cigar Lounge listening station'],
    ['Main_Lounge_and_Horseshoe_Bar_floor', .8, 'At the Table program'],
    ['Beach_courtyard_floor', .5, 'Courtyard events board'],
    ['Cold_Stoned_floor', .5, 'Freya’s flavor board'],
  ];
  const exhibits = [];
  let mounted = false;

  function makeLabel(room, index, artwork) {
    const marker = document.createElement('div');
    marker.className = 'tour-room-tag';
    marker.hidden = true;
    const trigger = button(artwork ? 'View artwork' : 'Explore ' + room.room,
      () => open(() => showRoom(room)));
    const tip = document.createElement('span');
    tip.id = 'tour-room-tip-' + index;
    tip.setAttribute('role', 'tooltip');
    tip.textContent = room.title + ' · ' + room.tag;
    trigger.setAttribute('aria-describedby', tip.id);
    marker.append(trigger, tip);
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

  function mountExhibits() {
    const model = venue.getObject3D('mesh');
    if (!model || mounted) return;
    mounted = true;
    model.updateWorldMatrix(true, true);

    rooms.forEach((room, index) => {
      const [floorName, xFraction, displayTitle] = exhibitLocations[index];
      const floor = model.getObjectByName(floorName);
      if (!floor) return;
      const bounds = new THREE.Box3().setFromObject(floor);
      const isArt = index === 0;
      const isStage = room.room === 'Stage';
      let x = THREE.MathUtils.lerp(bounds.min.x, bounds.max.x, xFraction);
      const y = bounds.max.y + 1.65;
      let yaw = isStage ? Math.PI : 0;
      let z = bounds.min.z + Math.min(.95, (bounds.max.z - bounds.min.z) * .22);
      if (isArt) {
        // The modeled floor extends under the wall. Find the visible wall
        // face from inside the room so the canvas sits in front of it.
        const origin = new THREE.Vector3(x, y, (bounds.min.z + bounds.max.z) / 2);
        const wallRay = new THREE.Raycaster(origin, new THREE.Vector3(0, 0, -1));
        const surface = wallRay.intersectObject(model, true)[0];
        if (surface) z = surface.point.z + .065;
      }
      if (isStage) {
        // Mount along the corridor-facing partition beside the Stage opening.
        const inward = new THREE.Vector3(0, 0, 1);
        for (const candidate of [8.05, 3.95, 8.6, 3.4]) {
          const wallRay = new THREE.Raycaster(new THREE.Vector3(candidate, y, -11.2), inward, 0, 1.9);
          const surface = wallRay.intersectObject(model, true)[0];
          if (!surface) continue;
          x = candidate;
          z = surface.point.z - .055;
          break;
        }
        // Keep the doorway clear if the venue model changes.
        if (x === THREE.MathUtils.lerp(bounds.min.x, bounds.max.x, xFraction)) return;
      }
      if (!isArt && !isStage) {
        const centerZ = (bounds.min.z + bounds.max.z) / 2;
        const origin = new THREE.Vector3(x, y, centerZ);
        // Prefer a broad north-facing room partition, then another wall
        // or the building frontage for the open courtyard.
        const directions = room.room === 'Cigar Lounge'
          ? [[0, 1], [-1, 0], [1, 0]]
          : [[0, -1], [0, 1], [-1, 0], [1, 0]];
        let mount;
        for (const [dx, dz] of directions) {
          const direction = new THREE.Vector3(dx, 0, dz);
          const ray = new THREE.Raycaster(origin, direction, .25, 28);
          const hit = ray.intersectObject(model, true).find(({ object, normal }) =>
            normal && Math.abs(normal.y) < .25 &&
            /wall|partition|divider|facade|façade|glazing|exterior|guest.spine.to|lounge.to/i.test(object.name)
          );
          if (!hit) continue;
          mount = hit.point.addScaledVector(direction, -.06);
          yaw = Math.atan2(-dx, -dz);
          break;
        }
        if (!mount) return;
        x = mount.x;
        z = mount.z;
      }
      const width = isArt ? 1.65 : 1.05;

      function place(texture) {
        const height = width * texture.image.height / texture.image.width;
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(width + .075, height + .075, .035),
          new THREE.MeshStandardMaterial({ color: '#36271d', roughness: .8 })
        );
        frame.position.set(x, y, z);
        frame.rotation.y = yaw;
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(width, height),
          new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
        );
        face.position.z = .019;
        frame.add(face);
        scene.object3D.add(frame);
        exhibits.push({
          room, face, marker: makeLabel(room, index, isArt),
          point: new THREE.Vector3(x + Math.sin(yaw) * .025, y - height / 2 - .18, z + Math.cos(yaw) * .025),
        });
      }

      if (isArt) {
        new THREE.TextureLoader().load('/exhibits/where-the-brass-meets-the-tide.webp', texture => {
          texture.colorSpace = THREE.SRGBColorSpace;
          place(texture);
        });
      } else {
        place(printDisplay(displayTitle, room.room));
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

    function hitExhibit(event) {
      if (dialog.open || !scene.camera) return;
      const bounds = canvas.getBoundingClientRect();
      pointer.set(
        (event.clientX - bounds.left) / bounds.width * 2 - 1,
        1 - (event.clientY - bounds.top) / bounds.height * 2
      );
      ray.setFromCamera(pointer, scene.camera);
      const visible = exhibits.filter(exhibit => !exhibit.marker.hidden);
      const hit = ray.intersectObjects(visible.map(exhibit => exhibit.face), false)[0];
      if (!hit) return;
      // Do not select displays through the room walls or furniture.
      const model = venue.getObject3D('mesh');
      const obstruction = model && ray.intersectObject(model, true)[0];
      if (obstruction && obstruction.distance < hit.distance - .025) return;
      return visible.find(exhibit => exhibit.face === hit.object);
    }

    function setHover(next) {
      if (hovered === next) return;
      hovered?.marker.classList.remove('is-artwork-hovered');
      hovered = next;
      hovered?.marker.classList.add('is-artwork-hovered');
      canvas.style.cursor = hovered ? 'pointer' : '';
    }

    canvas.addEventListener('pointermove', event => setHover(hitExhibit(event)));
    canvas.addEventListener('pointerleave', () => {
      setHover(undefined);
      press = null;
    });
    canvas.addEventListener('pointercancel', () => { press = null; });
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      const exhibit = hitExhibit(event);
      if (exhibit) press = { event, exhibit };
    });
    canvas.addEventListener('pointerup', event => {
      const start = press;
      press = null;
      if (start?.event.pointerId === event.pointerId &&
          Math.hypot(event.clientX - start.event.clientX, event.clientY - start.event.clientY) < 7 &&
          hitExhibit(event) === start.exhibit) open(() => showRoom(start.exhibit.room));
    });
  }

  if (scene.canvas) enableExhibitPointer();
  else scene.addEventListener('render-target-loaded', enableExhibitPointer, { once: true });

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
      for (const { marker, point } of exhibits) {
        this.view.copy(point).applyMatrix4(camera.matrixWorldInverse);
        this.screen.copy(this.view).applyMatrix4(camera.projectionMatrix);
        const { x, y } = this.screen;
        marker.hidden = this.view.z >= -.25 || this.view.lengthSq() > 64 ||
          Math.abs(x) > .84 || Math.abs(y) > .65;
        if (marker.hidden) continue;
        marker.style.left = bounds.left + (x + 1) * bounds.width / 2 + 'px';
        marker.style.top = bounds.top + (1 - y) * bounds.height / 2 + 'px';
      }
    },
  });
  scene.setAttribute('cs-room-tags', '');
})();
