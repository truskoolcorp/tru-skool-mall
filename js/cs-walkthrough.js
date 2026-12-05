(() => {
  const model = document.getElementById('venue');
  const rig = document.getElementById('tour-rig');
  const camera = document.getElementById('tour-camera');
  const status = document.getElementById('tour-status');
  const params = new URLSearchParams(location.search);
  const original = params.get('materials') === 'original';
  const legacy = params.get('layout') === 'r22' || original;
  const spawn = legacy ? { x: -14, z: -4 } : { x: -3.2, z: -11.2 };
  const materialLink = document.getElementById('tour-materials');
  if (legacy) {
    materialLink.href = 'cs-walkthrough.html';
    materialLink.textContent = 'Complete Venue';
  }
  const controls = document.querySelectorAll('.tour-controls button');
  let ready = false;
  let timeout;
  let forward;

  const publicFloors = new Set(legacy ? [
    'ENV_floor_corridor', 'ENV_floor_stage', 'ENV_floor_culinary', 'ENV_floor_gallery',
    'ENV_floor_lounge', 'ENV_floor_gelato', 'ENV_floor_courtyard',
  ] : [
    'Entry and host floor', 'Guest spine floor', 'Stage and cabaret floor',
    'Main Lounge and Horseshoe Bar floor', 'Gallery floor', 'Cold Stoned floor',
    'Show kitchen and class floor', 'Beach courtyard floor', 'Restrooms floor',
  ].map(nodeName));
  const structuralWall = /^(Stage rear partition|Stage and Lounge partition|Stage west acoustic walnut|Lounge to (guest spine|courtyard)|Lounge–VIP divider|Guest spine to |Entry (front|north|south|interior)|Gallery (west|rear|\/ Cold Stoned divider)|Cold Stoned (exterior pickup|\/ kitchen divider)|Show \/ production kitchen divider|Show kitchen \/ restroom divider|Restroom partition)/i;
  const corridorGlazing = /^(Stage rear partition|Lounge to guest spine|Guest spine to (Gallery|Cold Stoned|Show Kitchen))(?:[. ]?\d+)?$/i;
  const signs = document.getElementById('tour-signs');
  const publicSigns = [
    ['The Stage', 6, 2.45, -10.16, 180],
    ['Main Lounge', 17.6, 2.45, -10.08, 180],
    ['The Gallery', 3.55, 2.45, -12.32, 0],
    ['Cold Stoned', 9.78, 2.45, -12.32, 0],
    ['Show Kitchen', 17.45, 2.45, -12.32, 0],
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
    const position = rig.object3D.position;
    const dx = position.x - previous.x;
    const dz = position.z - previous.z;
    const steps = Math.ceil(Math.hypot(dx, dz) / .08);
    for (let step = 0; step < steps; step++) {
      const x = previous.x + dx / steps;
      const z = previous.z + dz / steps;
      if (canWalk(x, previous.z)) previous.x = x;
      if (canWalk(previous.x, z)) previous.z = z;
    }
    position.x = previous.x;
    position.z = previous.z;
  }

  function finishMaterials(venue) {
    const loader = new THREE.TextureLoader();
    const textures = new Map();
    const materials = new Map();
    const finish = {
      Charcoal: 'concrete', Walnut: 'wood-dark', Stone: 'concrete',
      Cognac: 'leather', Olive: 'leather', Prep: 'metal',
      Bronze: 'metal', Brass_highlight: 'metal',
      BAR_dark_stone_top: 'marble', PATIO_woven_sand_shade: 'carpet',
    };

    venue.traverse(mesh => {
      if (!mesh.isMesh || !mesh.geometry.attributes.uv || Array.isArray(mesh.material)) return;
      const source = mesh.material;
      const surface = mesh.name === 'ENV_floor_lounge' ? 'carpet' : finish[source.name];
      if (!surface) return;
      if (!textures.has(surface)) {
        const texture = loader.load(`assets/textures/${surface}.jpg`);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = 4;
        textures.set(surface, texture);
      }
      const key = `${source.uuid}:${surface}`;
      if (!materials.has(key)) {
        const material = source.clone();
        material.map = textures.get(surface);
        materials.set(key, material);
      }
      mesh.material = materials.get(key);

      if (!mesh.name.startsWith('ENV_')) return;
      mesh.geometry = mesh.geometry.clone();
      const { position, normal, uv } = mesh.geometry.attributes;
      const point = new THREE.Vector3();
      const facing = new THREE.Vector3();
      for (let index = 0; index < position.count; index++) {
        point.fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld);
        facing.fromBufferAttribute(normal, index).transformDirection(mesh.matrixWorld);
        const horizontal = Math.abs(facing.y) > .5;
        const u = Math.abs(facing.x) > .5 ? point.z : point.x;
        uv.setXY(index, u / 1.5, (horizontal ? point.z : point.y) / 1.5);
      }
      uv.needsUpdate = true;
    });
  }

  function resetView() {
    previous.x = spawn.x;
    previous.z = spawn.z;
    rig.object3D.position.set(previous.x, 0, previous.z);
    rig.object3D.rotation.y = -Math.PI / 2;
    const look = camera.components['look-controls'];
    if (look?.yawObject && look?.pitchObject) {
      look.yawObject.rotation.y = 0;
      look.pitchObject.rotation.x = 0;
    }
  }

  function fail() {
    if (ready) return;
    clearTimeout(timeout);
    status.textContent = 'The 3D venue could not load. Try the other layout or return to the Mall.';
  }

  controls.forEach(button => { button.disabled = true; });
  if (!window.AFRAME) {
    fail();
    return;
  }
  forward = new THREE.Vector3();
  AFRAME.registerComponent('cs-room-bounds', {
    tick() {
      if (ready) resolveMovement();
    },
  });
  rig.setAttribute('cs-room-bounds', '');
  timeout = setTimeout(fail, legacy ? 15000 : 45000);
  model.addEventListener('model-error', fail);
  function startTour() {
    // The exported point lights use offline-render intensities. Balance them
    // for the browser while preserving the original model and its materials.
    const venue = model.getObject3D('mesh');
    const glass = legacy ? null : new THREE.MeshStandardMaterial({
      color: '#b7c8bf', roughness: .22, metalness: .08,
      transparent: true, opacity: .25, depthWrite: false,
    });
    venue.updateWorldMatrix(true, true);
    venue.traverse(object => {
      if (object.isLight) {
        if (legacy) {
          object.intensity = object.name.startsWith('LGT_warm_hospitality')
            ? object.intensity * 0.1 : 0;
        } else {
          // Keep the main practical lights and limit their reach for WebGL.
          object.visible = /spine_sconce|Gallery_bronze|Stage_amber_pool|Lounge_pendant|Cold_Stoned_interior|Show_kitchen_guest/i.test(object.name);
          object.intensity *= /spine_sconce/i.test(object.name) ? .0018 : .003;
          object.distance = 8;
          object.castShadow = false;
        }
      }
      if (!object.isMesh) return;
      if (publicFloors.has(object.name)) {
        floors.push(new THREE.Box3().setFromObject(object));
      }
      if (!legacy && object.name.startsWith('Stage_deck_')) {
        // The raised performance platform has no step-free route in this model.
        walls.push(new THREE.Box3().setFromObject(object));
      }
      const name = object.name.replaceAll('_', ' ');
      if (legacy ? object.name.startsWith('ENV_wall_') : structuralWall.test(name)) {
        const bounds = new THREE.Box3().setFromObject(object);
        if (bounds.min.y < .45 && bounds.max.y > .45) {
          walls.push(bounds);
          if (glass && corridorGlazing.test(name)) object.material = glass;
        }
      }
    });
    if (legacy && !original) finishMaterials(venue);
    if (!canWalk(spawn.x, spawn.z)) {
      fail();
      return;
    }
    clearTimeout(timeout);
    resetView();
    ready = true;
    rig.setAttribute('tank-controls', 'enabled', true);
    controls.forEach(button => { button.disabled = false; });
    status.hidden = true;
  }
  if (legacy) {
    signs.append(document.getElementById('earlier-layout').content.cloneNode(true));
  } else {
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
  }
  model.addEventListener('model-loaded', startTour, { once: true });
  const asset = legacy ? 'cafe-sativa-r22.glb' : 'cafe-sativa-complete.glb';
  model.setAttribute('gltf-model', `url(assets/models/${asset})`);

  controls.forEach(button => {
    button.addEventListener('click', () => {
      if (!ready) return;
      if (button.id === 'tour-reset') {
        resetView();
        return;
      }
      const { position, rotation } = rig.object3D;
      if (button.dataset.turn) rotation.y += Number(button.dataset.turn) * Math.PI / 8;
      if (button.dataset.walk) {
        const step = Number(button.dataset.walk) * 0.65;
        // The rendered camera includes phone orientation and touch-drag yaw.
        // Project its heading onto the floor so looking up cannot lift the rig.
        camera.getObject3D('camera').getWorldDirection(forward);
        const horizontal = Math.hypot(forward.x, forward.z);
        if (horizontal < 0.01) return;
        position.x += forward.x / horizontal * step;
        position.z += forward.z / horizontal * step;
        resolveMovement();
      }
    });
  });
})();
