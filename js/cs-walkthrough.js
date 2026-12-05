(() => {
  const model = document.getElementById('venue');
  const rig = document.getElementById('tour-rig');
  const status = document.getElementById('tour-status');
  const original = new URLSearchParams(location.search).get('materials') === 'original';
  const materialLink = document.getElementById('tour-materials');
  if (original) {
    materialLink.href = 'cs-walkthrough.html';
    materialLink.textContent = 'Textured materials';
  }
  const controls = document.querySelectorAll('.tour-controls button');
  let ready = false;
  let timeout;

  const publicFloors = new Set([
    'corridor', 'stage', 'culinary', 'gallery', 'lounge', 'gelato', 'courtyard',
  ]);
  const floors = [];
  const walls = [];
  const previous = { x: -14, z: -4 };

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
    previous.x = -14;
    previous.z = -4;
    rig.object3D.position.set(previous.x, 0, previous.z);
    rig.object3D.rotation.y = -Math.PI / 2;
    const look = document.getElementById('tour-camera').components['look-controls'];
    if (look?.yawObject && look?.pitchObject) {
      look.yawObject.rotation.y = 0;
      look.pitchObject.rotation.x = 0;
    }
  }

  function fail() {
    if (ready) return;
    clearTimeout(timeout);
    status.textContent = 'The 3D venue could not load. Return to the Mall or open the concierge.';
  }

  controls.forEach(button => { button.disabled = true; });
  if (!window.AFRAME) {
    fail();
    return;
  }
  AFRAME.registerComponent('cs-room-bounds', {
    tick() {
      if (ready) resolveMovement();
    },
  });
  rig.setAttribute('cs-room-bounds', '');
  timeout = setTimeout(fail, 15000);
  model.addEventListener('model-error', fail);
  function startTour() {
    // The exported point lights use offline-render intensities. Balance them
    // for the browser while preserving the original model and its materials.
    const venue = model.getObject3D('mesh');
    venue.updateWorldMatrix(true, true);
    venue.traverse(object => {
      if (object.isMesh && object.name.startsWith('ENV_floor_') && publicFloors.has(object.name.replace(/^ENV_floor_/, ''))) {
        floors.push(new THREE.Box3().setFromObject(object));
      }
      if (object.isMesh && object.name.startsWith('ENV_wall_')) {
        walls.push(new THREE.Box3().setFromObject(object));
      }
      if (object.isLight) {
        object.intensity = object.name.startsWith('LGT_warm_hospitality')
          ? object.intensity * 0.1 : 0;
      }
    });
    if (!original) finishMaterials(venue);
    clearTimeout(timeout);
    resetView();
    ready = true;
    rig.setAttribute('tank-controls', 'enabled', true);
    controls.forEach(button => { button.disabled = false; });
    status.hidden = true;
  }
  if (model.getObject3D?.('mesh')) startTour();
  else model.addEventListener('model-loaded', startTour, { once: true });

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
        position.x -= Math.sin(rotation.y) * step;
        position.z -= Math.cos(rotation.y) * step;
        resolveMovement();
      }
    });
  });
})();
