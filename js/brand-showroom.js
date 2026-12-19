/* Brand showrooms: measured architecture, official product photography. */
(() => {
  'use strict';
  const brands = {
    bijadi: { name: 'BiJaDi', sign: 'BiJaDi', tagline: 'Beyond Enough.', accent: '#d4c0a8', wall: '#302c2a', floor: '#e3dfd8', url: 'https://www.bijadi.net/shop.html', signLine: 'BEYOND ENOUGH' },
    wanderlust: { name: 'Wanderlust', sign: 'WANDERLUST', tagline: 'Roam Free. Stay Rooted.', accent: '#d4a574', wall: '#182522', floor: '#645046', url: 'https://wanderlustfashionstore.com/collections', signLine: 'ROAM FREE. STAY ROOTED.', collections: true },
    'concrete-rose': { name: 'Concrete Rose™', sign: 'CONCRETE ROSE', tagline: 'Where Luxury Meets Strength.', accent: '#b98577', wall: '#292628', url: 'https://www.concrete-rose.world/#shop', floor: '#b9b5b2' },
    'faithfully-faded': { name: 'Faithfully Faded®', sign: 'FAITHFULLY FADED', tagline: 'Just be Blunt.', accent: '#FFADED', wall: '#420420', url: 'https://www.faithfully-faded.com/#shop' },
    hoe: { name: 'H.O.E.™', sign: 'H.O.E.', tagline: 'Happiness Over Everything. Peace on Purpose.', accent: '#ce622f', wall: '#17191b', url: 'https://www.hoeonline.us/shop' },
  };
  const brandId = document.body.dataset.brand;
  const brand = brands[brandId];
  const scene = document.querySelector('a-scene');
  const rig = document.getElementById('showroom-rig');
  const camera = document.getElementById('showroom-camera');
  const status = document.getElementById('showroom-status');
  const dialog = document.getElementById('collection');
  const list = document.getElementById('collection-list');
  const controlRoot = document.querySelector('.controls');
  const controls = controlRoot.querySelectorAll('button');
  let touchX=0, touchY=0;
  const style=document.createElement('link');
  style.rel='stylesheet';
  style.href='/css/movement-pad.css?v=1';
  document.head.append(style);
  const obstacles = [
    { x: -3.8, z: -1.4, w: 1.6, d: 1.3 }, { x: 3.8, z: -1.4, w: 1.6, d: 1.3 },
    { x: -3.8, z: -4.4, w: 1.6, d: 1.3 }, { x: 3.8, z: -4.4, w: 1.6, d: 1.3 },
    { x: 0, z: -4.8, w: 2, d: .7 },
  ];
  const approvedLayouts = {"wanderlust":{"shell":[[-6.3,0],[5.9,0],[5.9,2.7],[7.7,2.7],[7.7,12],[-3.6,12],[-3.6,9.7],[-6.3,9.7]],"displays":[["wl-capsule-0",-3.42,2.75,28],["wl-capsule-1",-4.68,5.8,35],["wl-capsule-2",4.85,4.55,-32],["wl-capsule-3",2.5,10.24,-18]],"furniture":[[-1.9,9.13,1.8,0.9],[-4.84,7.46,1.36,0.65],[6.97,7.15,0.69,4.76],[-5.87,3.38,0.65,4.47]]},"concrete-rose":{"shell":[[-7.6,0],[7.6,0],[7.6,1.9],[8.9,3.1],[8.9,10.4],[6.65,10.4],[6.65,13],[-6.65,13],[-6.65,10.4],[-8.9,10.4],[-8.9,3.1],[-7.6,1.9]],"displays":[["cr-1",-4.72,3.65,34],["cr-varsity-skirt",4.72,4.25,-34],["cr-2",-4.72,8.68,33],["cr-0",0,11.32,0],["cr-steel-bloom-corset-dress",-5.3,12.05,10],["cr-garden-district-corset-dress",-3.9,12.05,8],["cr-corset-blue",-2.48,12.05,6],["cr-corset-maroon",2.48,12.05,-6],["cr-corset-copper",3.9,12.05,-8],["cr-4-white-varsity",5.3,12.05,-10]],"furniture":[[-7.85,6.45,0.82,5.75],[7.85,6.45,0.82,5.75],[0,8.28,2.07,0.96]]},"hoe":{"shell":[[-7.5,0],[7.5,0],[7.5,8.7],[4.5,8.7],[4.5,11],[-5.3,11],[-5.3,9.1],[-7.5,9.1]],"displays":[["hoe-0",-4.76,2.49,34],["hoe-1",4.54,2.81,-35],["hoe-2",-4.43,5.21,33],["hoe-3",4.71,5.73,-31]],"furniture":[[-6.7,4.35,0.76,6.18],[6.72,4.43,0.76,6.42],[-2.37,8.68,1.8,0.64],[0,10.03,4,0.52]]}};
  const approvedLayout = approvedLayouts[brandId];
  const approvedFixtures = approvedLayout ? approvedLayout.displays.map(([,x,depth]) => [x,depth,1.40,1.03]).concat(approvedLayout.furniture) : [];
  if (brandId === 'wanderlust') {
    const rearRack = approvedFixtures.findIndex(([x, depth]) => x === -1.9 && depth === 9.13);
    if (rearRack !== -1) approvedFixtures.splice(rearRack, 1);
    // Match the four stone feet in the showroom model.
    approvedFixtures.push(
      [-1.83, 3.795, .40, .52], [3.29, 3.795, .40, .52],
      [-1.78, 7.795, .40, .52], [4.44, 7.795, .40, .52]
    );
  }
  if (brandId === 'hoe') {
    const oldSeat = approvedFixtures.findIndex(([x, depth]) => x === -2.37 && depth === 8.68);
    approvedFixtures.splice(oldSeat, 1, [0, 8.76, 2.36, .62]);
  }
  const accessoryCases = [
    ['cr-rose-top-handle-bag', 3.45, 'top-handle'],
    ['cr-rose-petal-mini-clutch', 6.45, 'petal'],
    ['cr-convertible-belt-clutch', 9.25, 'belt'],
  ];
  if (brandId === 'concrete-rose') {
    approvedFixtures.push(...accessoryCases.map(([, depth]) => [6.63, depth, .76, 1.03]));
  }
  const showroomVariant = new URLSearchParams(location.search).get('room');
  const hoeFitReview = brandId === 'hoe' && showroomVariant === 'hoe-fit-review';
  const originalWorldGen = brandId === 'hoe' && (!showroomVariant || showroomVariant === 'worldgen-original' || hoeFitReview);
  let worldGen = brandId === 'hoe' && (showroomVariant === 'worldgen' || originalWorldGen);
  const modelPath = {
    'faithfully-faded': 'assets/showrooms/faithfully-faded-upholstered-showroom.glb',
    wanderlust: 'assets/showrooms/wanderlust-approved-interior.glb?v=supported-arches',
    'concrete-rose': 'assets/showrooms/concrete-rose-open-atelier.glb',
    hoe: 'assets/showrooms/hoe-approved-interior.glb',
  }[brandId];
  const modeledObstacles = [-1, 1].flatMap(side => [
    ...[2.1, 5.25].map(y => ({ x: side * 2.05, z: 6 - y, w: .99, d: 1.52 })),
    ...[1.7, 3.9, 6.1].map(y => ({ x: side * 3.49, z: 6 - y, w: .8, d: 1.77 })),
  ]).concat({ x: 0, z: -1.46, w: 4.4, d: .78 });
  const boutiqueDisplays = [
    { x: -3.75, z: 3.35, yaw: 32, diameter: 1.18 },
    { x: 3.75, z: 3.35, yaw: -32, diameter: 1.18 },
    { x: -6.48, z: .88, yaw: 32, diameter: 1.18 },
    { x: 6.48, z: .88, yaw: -32, diameter: 1.18 },
  ];
  const boutiqueWidth = [[0, 2.65], [1.15, 3.55], [3.10, 5.87], [5.15, 7.53], [7.60, 8.48], [9.85, 8.05], [11.45, 7.18], [12.4, 5.76]];
  const boutiqueObstacles = boutiqueDisplays.map(({ x, z, diameter }) => ({ x, z, w: diameter, d: diameter })).concat(
    ...[-1, 1].map(side => [
      { x: side * 4.38, z: -.53, w: 2.56, d: 1.22 },
      { x: side * 4.35, z: -2.97, w: 3.95, d: .50 },
      { x: side * 7.22, z: -1.42, w: .83, d: .54 },
      { x: side * 6.83, z: -3.04, w: .83, d: .54 },
    ]),
    { x: 0, z: -1.85, w: 3.44, d: 1.28 },
    { x: .70, z: -.40, w: .34, d: .34 },
  );
  let modeled = false;
  let leaving = false;
  let ready = false;
  let products = [];
  let displayProducts = [];
  let priorFocus;
  document.documentElement.style.setProperty('--accent', brand.accent);
  document.getElementById('brand-name').textContent = brand.name;
  document.getElementById('brand-tagline').textContent = brand.tagline;
  document.getElementById('shop-link').href = window.MallReferrals?.destination(brand.url, 'showroom_3d', brandId) || brand.url;
  document.getElementById('return-link').href = 'index.html#' + brandId + '-exit';

  const collectionTitle = dialog.querySelector('h2');
  const originalTitle = collectionTitle.textContent;
  const collectionNote = dialog.querySelector('p');
  const seeAll = document.createElement('button');
  seeAll.type = 'button';
  seeAll.textContent = 'See all products';
  seeAll.hidden = true;
  seeAll.style.display = 'none';
  seeAll.addEventListener('click', () => openCollection());
  collectionNote.after(seeAll);

  const savedKey = 'tru-skool-saved-products-v1';
  const saved = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey) || '[]');
    if (Array.isArray(ids)) ids.filter(id => typeof id === 'string').forEach(id => saved.add(id));
  } catch { /* Visitors can still save during this visit. */ }

  const returnVisit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
    ? history.state?.showroomVisit : null;
  let showingSaved = false;
  let selectedProductId;

  function saveReturnVisit() {
    if (!ready) return;
    const { x, z } = rig.object3D.position;
    const look = camera.components['look-controls'];
    try {
      history.replaceState({ ...history.state, showroomVisit: {
        x, z, yaw: rig.object3D.rotation.y,
        lookYaw: look?.yawObject?.rotation.y ?? 0,
        pitch: look?.pitchObject?.rotation.x ?? 0,
        panelOpen: dialog.open, selectedProductId, showingSaved,
      } }, '');
    } catch { /* The browser may restrict history updates during navigation. */ }
  }
  window.addEventListener('pagehide', saveReturnVisit);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (link && !link.target && !link.hasAttribute('download') && !event.ctrlKey &&
        !event.metaKey && !event.shiftKey && !event.altKey) saveReturnVisit();
  }, true);
  const savedButton = document.createElement('button');
  savedButton.type = 'button';
  savedButton.textContent = 'Saved products';
  savedButton.setAttribute('aria-pressed', 'false');
  savedButton.addEventListener('click', () => openCollection(undefined, !showingSaved));
  seeAll.after(savedButton);

  const saveStatus = document.createElement('p');
  saveStatus.setAttribute('role', 'status');
  saveStatus.hidden = true;
  savedButton.after(saveStatus);

  function openCollection(id, savedOnly = false, category) {
    showingSaved = savedOnly;
    selectedProductId = id;
    savedButton.setAttribute('aria-pressed', String(savedOnly));
    const selected = products.find(product => product.id === id);
    const matchingIds = category && new Set(products.filter(product => category.pattern.test(product.name)).map(product => 'product-' + product.id));
    if (!dialog.open) priorFocus = document.activeElement;
    collectionTitle.textContent = selected?.name || (savedOnly ? 'Saved products' : category?.label || originalTitle);
    collectionNote.hidden = Boolean(selected || savedOnly);
    saveStatus.hidden = !savedOnly || products.some(product => saved.has(product.id));
    if (!saveStatus.hidden) saveStatus.textContent = 'No saved products in this showroom yet.';
    seeAll.hidden = !selected && !savedOnly && !category;
    seeAll.style.display = seeAll.hidden ? 'none' : '';
    for (const card of list.children) {
      card.hidden = savedOnly ? !saved.has(card.id.slice('product-'.length)) : (matchingIds ? !matchingIds.has(card.id) : Boolean(selected && card.id !== 'product-' + selected.id));
    }
    if (!dialog.open) dialog.showModal();
    list.scrollTop = 0;
    dialog.scrollTop = 0;
    if (selected) list.querySelector('article:not([hidden]) [data-product-action]')?.focus({ preventScroll: true });
    else document.getElementById('close-collection').focus({ preventScroll: true });
  }
  document.getElementById('browse-collection').addEventListener('click', () => openCollection());
  const hoeCategoryPatterns = {
    sweatpants: /sweatpants/i, tanks: /tank top/i, hoodies: /hoodie/i,
    tees: /t-shirt|\btee\b/i, hats: /\bhat\b|\bcap\b/i,
  };
  document.querySelectorAll('[data-hoe-category]').forEach(button => {
    button.addEventListener('click', () => openCollection(undefined, false, {
      label: button.textContent, pattern: hoeCategoryPatterns[button.dataset.hoeCategory],
    }));
  });
  document.getElementById('close-collection').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => priorFocus?.focus());

  function insideFlaredBoutique(x, z, clearance) {
    const depth = 6 - z;
    if (depth < 0 || depth >= 13.26 - clearance) return false;
    const edgeDepth = Math.max(0, depth - clearance);
    const interval = boutiqueWidth.findIndex(([end]) => end > edgeDepth);
    if (interval > 0) {
      const [a, left] = boutiqueWidth[interval - 1];
      const [b, right] = boutiqueWidth[interval];
      const t = (edgeDepth - a) / (b - a);
      const width = left + (right - left) * t * t * (3 - 2 * t);
      return Math.abs(x) < width - clearance;
    }
    const rearX = (Math.abs(x) + clearance) / 5.76;
    const rearZ = Math.max(0, depth + clearance - 12.4) / .86;
    return rearX * rearX + rearZ * rearZ < 1;
  }

  function insideApprovedShell(x, depth) {
    const ring = approvedLayout.shell;
    let visible = false;
    for (let i = 0, end = ring.length - 1; i < ring.length; end = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[end];
      if ((az > depth) !== (bz > depth) && x < (bx - ax) * (depth - az) / (bz - az) + ax) visible = !visible;
    }
    return visible;
  }

  let worldGenRoom;
  let worldGenFixtures = [];
  const worldGenOffset = '1.16 1.12 -6.6';
  function canWalk(x, z) {
    if (worldGenRoom) {
      if (z > 4.65 && (Math.abs(x) > .94 || z > 8.22)) return false;
      if (z < -31.4 || x < -5.3 || x > 6.3) return false;
      const previous = rig.object3D.position;
      const direction = new THREE.Vector3(x - previous.x, 0, z - previous.z);
      const distance = direction.length();
      if (distance < .0001) return true;
      direction.normalize();
      const ray = new THREE.Raycaster(undefined, direction, 0, distance + .24);
      const side = new THREE.Vector3(-direction.z, 0, direction.x);
      for (const height of [.09, .65, 1.3, 1.62]) {
        for (const offset of [-.22, 0, .22]) {
          ray.ray.origin.set(previous.x, height, previous.z).addScaledVector(side, offset);
          if (ray.intersectObject(worldGenRoom.object3D, true).some(hit =>
            hit.object.visible) || worldGenFixtures.some(fixture =>
              ray.intersectObject(fixture.object3D, true).length)) return false;
        }
      }
      return true;
    }
    if (worldGen) {
      const wall = z >= 5.85 ? 1.02 : originalWorldGen ? 1.82 : 1.18;
      if (Math.abs(x) > wall || z < -1.87 || z > 8.22) return false;
      if (hoeFitReview) {
        return !hoeHeroBounds || x < hoeHeroBounds.min.x || x > hoeHeroBounds.max.x ||
          z < hoeHeroBounds.min.z || z > hoeHeroBounds.max.z;
      }
      return !originalWorldGen || !worldGenMannequins.some(({x: mx, z: mz}) =>
        Math.abs(x - mx) < .55 && Math.abs(z - mz) < .52);
    }
    if (modeled && approvedLayout) {
      const depth = 6 - z;
      const margin = .28;
      const entry = Math.abs(x) <= 1.02;
      if (depth < margin) return entry && z <= 8.22;
      if (![[x-margin,depth],[x+margin,depth],[x,depth-margin],[x,depth+margin]].every(([a,b]) => insideApprovedShell(a,b))) return false;
      return !approvedFixtures.some(([a,b,w,d]) => Math.abs(x-a) < w/2+margin && Math.abs(depth-b) < d/2+margin);
    }
    const r = .28;
    if (modeled) {
      const boutique = brandId === 'faithfully-faded';
      const room = boutique ? insideFlaredBoutique(x, z, r)
        : Math.abs(x) <= 3.96 - r && z >= -1.94 + r && z <= 6;
      const foyer = Math.abs(x) <= 1.8 - r && z >= 6 && z <= 8.5 - r;
      if (!room && !foyer) return false;
      if (Math.abs(z - 6) < .20 + r && Math.abs(x) > 1.26 - r) return false;
      const furniture = brandId === 'faithfully-faded' ? boutiqueObstacles : modeledObstacles;
      return !furniture.some(o => Math.abs(x - o.x) < o.w / 2 + r && Math.abs(z - o.z) < o.d / 2 + r);
    }
    const room = Math.abs(x) <= 5 - r && z >= -6 + r && z <= 6 - r;
    const foyer = Math.abs(x) <= 1.8 - r && z >= 5.5 && z <= 8.5 - r;
    if (!room && !foyer) return false;
    // At the front partition only the central doorway is passable.
    if (Math.abs(z - 6) < .15 + r && Math.abs(x) > 1.6 - r) return false;
    return !obstacles.some(o => Math.abs(x - o.x) < o.w / 2 + r && Math.abs(z - o.z) < o.d / 2 + r);
  }
  function walk(distance) {
    if (!ready || dialog.open || leaving) return;
    const v = new THREE.Vector3();
    camera.getObject3D('camera').getWorldDirection(v);
    const length = Math.hypot(v.x, v.z);
    if (length < .01) return;
    const steps = Math.max(1, Math.ceil(Math.abs(distance) / .06));
    const p = rig.object3D.position;
    const startingZ = p.z;
    for (let i = 0; i < steps; i++) {
      const x = p.x + v.x / length * distance / steps;
      const z = p.z + v.z / length * distance / steps;
      if (canWalk(x, p.z)) p.x = x;
      if (p.z <= 8.15 && z > 8.15 && Math.abs(p.x) < 1.25) {
        leaving = true;
        window.location.assign(document.getElementById('return-link').href);
        return;
      }
      if (canWalk(p.x, z)) p.z = z;
    }
    if (brandId === 'faithfully-faded' && (startingZ <= 6 || p.z <= 6)) status.hidden = true;
  }
  function reset() {
    const narrowFitting = worldGen && hoeFitReview && matchMedia('(max-width: 600px)').matches;
    const entryDepth = worldGen && originalWorldGen && !hoeFitReview ? 6.42 : 7.5;
    rig.object3D.position.set(narrowFitting ? -.10 : 0, 0, narrowFitting ? 7.85 : entryDepth);
    camera.object3D.position.y = worldGen && originalWorldGen ? (hoeFitReview ? 1.60 : 1.26) : 1.65;
    rig.object3D.rotation.set(0, narrowFitting ? .035 : 0, 0);
    if (hoeFitReview) camera.setAttribute('camera', 'fov', narrowFitting ? 88 : 80);
    const look = camera.components['look-controls'];
    if (look?.yawObject) look.yawObject.rotation.y = 0;
    if (look?.pitchObject) look.pitchObject.rotation.x = narrowFitting ? -.10 : 0;
  }
  controls.forEach(button => {
    button.disabled = true;
    button.addEventListener('click', () => {
      if (button.dataset.walk) walk(Number(button.dataset.walk) * .65);
      else if (button.dataset.turn && !dialog.open) rig.object3D.rotation.y += Number(button.dataset.turn) * Math.PI / 8;
      else if (button.id === 'reset-view') reset();
    });
  });

  import('/js/movement-pad.js?v=1').then(({mountMovementPad})=>{
    mountMovementPad(controlRoot,(x,y)=>{touchX=x;touchY=y;},reset);
  }).catch(()=>{});
  function entity(tag, attrs, parent = document.getElementById('showroom')) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
    parent.append(el);
    return el;
  }
  function box(x, y, z, w, h, d, color, metalness = 0) {
    return entity('a-box', { position: `${x} ${y} ${z}`, width: w, height: h, depth: d,
      material: `color:${color}; roughness:${metalness ? .3 : .8}; metalness:${metalness}` });
  }
  function text(value, x, y, z, width, color = '#fff6f0', yaw = 0) {
    return entity('a-text', { value, position: `${x} ${y} ${z}`, width, color, align: 'center', rotation: `0 ${yaw} 0` });
  }
  function lightRetailDisplays(displays, modeledRoom) {
    const group = new THREE.Group();
    group.name = 'Showroom display lighting';
    const contacts = [];
    // A restrained base fill preserves fabric and skin colors. The local
    // spots provide the stronger light that real retail fixtures would cast.
    const boutique = brandId === 'faithfully-faded' && modeledRoom;
    const atelier = brandId === 'concrete-rose' && modeledRoom;
    const hoe = brandId === 'hoe' && modeledRoom;
    group.add(new THREE.HemisphereLight('#f7efe7', '#655c59', boutique ? .38 : atelier ? .43 : hoe ? .49 : .68));
    if (boutique) {
      for (const side of [-1, 1]) {
        const cove = new THREE.PointLight('#dc74a2', 4.1, 5.4, 2);
        cove.position.set(side * 5.3, 2.67, -2.12);
        const fabricFill = new THREE.PointLight('#ffe3c3', 4.1, 4.3, 2);
        fabricFill.position.set(side * 5.8, 2.52, -.80);
        group.add(cove, fabricFill);
      }
    }
    if (boutique) {
      const wallWash = new THREE.SpotLight('#ffe3ca', 5.4, 7, Math.PI / 4.5, 1, 2);
      wallWash.position.set(-1.35, 3.82, .5);
      wallWash.target.position.set(0, 1.96, -1.16);
      const hostKey = new THREE.SpotLight('#fff1e3', 2.45, 6, Math.PI / 4, 1, 2);
      hostKey.position.set(-.90, 3.87, 2.10);
      hostKey.target.position.set(.70, 1.27, -.40);
      group.add(wallWash, wallWash.target, hostKey, hostKey.target);
    }
    const fill = new THREE.DirectionalLight('#fff7ee', boutique ? .14 : atelier ? .15 : .29);
    fill.position.set(1, 5, 6);
    group.add(fill);

    for (const [x, z] of displays) {
      const spot = new THREE.SpotLight('#fff5ea', boutique ? 3.8 : approvedLayout ? 4.0 : 6.1, 5.6, Math.PI / 6, .88, 2);
      spot.position.set(x * .74, 3.63, z + .55);
      spot.target.position.set(x, 1.17, z);
      group.add(spot, spot.target);
      contacts.push([x, z]);
    }

    if (hoe) {
      const wash = new THREE.SpotLight('#ffe8cc', 9.5, 6, Math.PI / 4.6, .8, 2);
      wash.position.set(0,3.82,-1.4);
      wash.target.position.set(0,1.9,-3.65);
      group.add(wash,wash.target);
      for (const side of [-1,1]) {
        const key = new THREE.SpotLight('#ffe5c4', 9.2, 6.3, Math.PI / 5.3, .75, 2);
        key.position.set(side*3.4,3.68,2.22);
        key.target.position.set(side*6.85,1.67,.8);
        const fill = new THREE.SpotLight('#ffe8cb', 8.2, 6.3, Math.PI / 5.3, .75, 2);
        fill.position.set(side*3.4,3.68,-1.44);
        fill.target.position.set(side*6.85,1.59,-.8);
        group.add(key,key.target,fill,fill.target);
        contacts.push([side*6.7,1.65,.92,6.65]);
      }
      contacts.push([0,-2.76,2.1,.9]);
    }
    if (atelier) {
      const niche = new THREE.SpotLight('#ffe3c3', 11, 5.4, Math.PI / 5.3, .65, 2);
      niche.position.set(0, 3.78, -4.85);
      niche.target.position.set(0, 1.78, -5.76);
      group.add(niche, niche.target);
      for (const side of [-1, 1]) {
        const wash = new THREE.SpotLight('#ffd6ae', 7, 5.2, Math.PI / 4.7, .85, 2);
        wash.position.set(side * 2.8, 3.73, -4.2);
        wash.target.position.set(side * 2.8, 2.15, -6.68);
        const railLight = new THREE.SpotLight('#ffe8d5', 9, 6, Math.PI / 3.8, .8, 2);
        railLight.position.set(side * 6.6, 3.83, -.45);
        railLight.target.position.set(side * 7.85, 1.55, -.45);
        group.add(wash, wash.target, railLight, railLight.target);
      }
      contacts.push([0, -2.28, 1.85, 1.25]);
    }
    if (boutique) contacts.push([-4.39, -.45, 2.55, 1.38], [4.39, -.45, 2.55, 1.38], [.70, -.40, .49, .54]);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    const falloff = context.createRadialGradient(32,32,1,32,32,31);
    falloff.addColorStop(0, 'rgba(0,0,0,.49)');
    falloff.addColorStop(.55, 'rgba(0,0,0,.25)');
    falloff.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = falloff;
    context.fillRect(0,0,64,64);
    const geometry = new THREE.PlaneGeometry(modeledRoom ? 1.26 : 2.0, modeledRoom ? .95 : 1.7)
      .rotateX(-Math.PI / 2);
    const shadow = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1,
    }), contacts.length);
    shadow.raycast = () => {};
    const matrix = new THREE.Matrix4();
    contacts.forEach(([x, z, width = 1, depth = 1], i) => {
      matrix.makeScale(width, 1, depth);
      matrix.setPosition(x, .012, z);
      shadow.setMatrixAt(i, matrix);
    });
    shadow.name = 'Showroom fixture contact shadows';
    group.add(shadow);
    scene.object3D.add(group);
  }

  const corsetVersions = [["cr-0","Cream","cream"],["cr-steel-bloom-corset-dress","Black","black"],["cr-garden-district-corset-dress","Sage","sage"],["cr-corset-blue","Blue","blue"],["cr-corset-maroon","Maroon","maroon"],["cr-corset-copper","Copper","copper"]];
  const garmentVersions = [
    { label: 'Corset dress versions', options: corsetVersions },
    { label: 'Varsity jacket colors', options: [['cr-1', 'Burgundy'], ['cr-varsity-jacket-white', 'White']] },
    { label: 'Varsity skirt colors', options: [['cr-varsity-skirt', 'Burgundy'], ['cr-varsity-skirt-white', 'White']] },
    { label: 'Varsity set colors', options: [['cr-2', 'Burgundy'], ['cr-4-white-varsity', 'White']] },
  ];
  const garmentModels = {
    'cr-varsity-jacket-white': 'jacket-white',
    'cr-varsity-skirt-white': 'skirt-white',
    'cr-4-white-varsity': 'set-white',
    'cr-0': 'corset-cream',
    'cr-steel-bloom-corset-dress': 'corset-black',
    'cr-garden-district-corset-dress': 'corset-sage',
    'cr-corset-blue': 'corset-blue',
    'cr-corset-maroon': 'corset-maroon',
    'cr-corset-copper': 'corset-copper',
    'cr-1': 'jacket',
    'cr-varsity-skirt': 'skirt',
    'cr-2': 'set',
  };
  const ffGarmentModels = { 'ff-0': 'jersey-dress-shoulders', 'ff-1': 'hoodie', 'ff-2': 'tee-crewneck', 'ff-3': 'cap' };
  const garmentSource = product => ffGarmentModels[product.id]
    ? '/assets/garments/faithfully-faded/' + ffGarmentModels[product.id] + '.glb'
    : garmentModels[product.id]
    ? '/assets/garments/concrete-rose/' + garmentModels[product.id] + '.glb' + (product.id === 'cr-2' ? '?v=set-proportions' : product.id === 'cr-varsity-skirt' ? '?v=front-waist' : garmentModels[product.id].startsWith('corset-') ? '?v=detail' : garmentModels[product.id].endsWith('-white') ? '?v=clean-finish' : '') : '';

  function addGarmentViewer(card, product, source) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.textContent = 'Rotate in 3D';
    trigger.dataset.garmentViewer = '';
    const panel = document.createElement('div');
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      trigger.setAttribute('aria-expanded', String(!panel.hidden));
      trigger.textContent = panel.hidden ? 'Rotate in 3D' : 'Hide 3D preview';
      if (panel.hidden || panel.childElementCount) return;
      const viewer = document.createElement('model-viewer');
      viewer.setAttribute('alt', 'Interactive 3D preview of ' + product.name);
      viewer.setAttribute('src', source);
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('touch-action', 'pan-y');
      viewer.setAttribute('ar', '');
      viewer.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
      viewer.setAttribute('shadow-intensity', '.7');
      viewer.style.cssText = 'display:block;width:100%;height:min(55vh,420px);background:#20191e';
      const ar = document.createElement('button');
      ar.type = 'button';
      ar.slot = 'ar-button';
      ar.textContent = 'View in your space';
      ar.style.cssText = 'position:absolute;bottom:.5rem;left:50%;transform:translateX(-50%);white-space:nowrap';
      viewer.append(ar);
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.textContent = 'Loading 3D garment…';
      viewer.addEventListener('load', () => {
        status.textContent = 'Drag to rotate. Pinch or scroll to zoom. AR size is approximate.';
      });
      viewer.addEventListener('error', () => {
        status.textContent = 'The 3D preview could not load. The product photo is still available.';
      });
      panel.append(viewer, status);
      customElements.whenDefined('model-viewer').then(() => {
        if (viewer.loaded) status.textContent = 'Drag to rotate. Pinch or scroll to zoom. AR size is approximate.';
      });
    });
    card.append(trigger, panel);
  }

  function buildProductFixture(product, x, height, z, yaw, scale) {
    const display = entity('a-entity', {
      position: `${x} ${height} ${z}`, rotation: `0 ${yaw} 0`, scale: `${scale} ${scale} ${scale}`,
    });
    function fixturePart(y, depth, width, tall, thick, finish, offset = 0) {
      return entity('a-box', {
        position: `${offset} ${y} ${depth}`,
        width, height: tall, depth: thick, material: finish,
      }, display);
    }
    const source = garmentSource(product);
    if (source) {
      if (product.id === 'cr-0') {
        entity('a-cylinder', {
          position: '0 -.49 0', radius: .34, height: .11, segmentsRadial: 48,
          material: 'src: assets/textures/Marble020_1K-PNG_Color.png; color: #554849; roughness: .65',
        }, display);
        entity('a-cylinder', {
          position: '0 -.543 0', radius: .345, height: .014, segmentsRadial: 48,
          material: 'color: #9c7465; metalness: .62; roughness: .38',
        }, display);
      } else if (brandId === 'faithfully-faded') {
        fixturePart(-.475, 0, .87, .085, .54, 'color: #422632; roughness: .62');
        fixturePart(-.51, 0, .875, .012, .545, 'color: #a18370; metalness: .47; roughness: .46');
      } else {
        fixturePart(-.475, 0, .87, .085, .54, 'color: #4a3037; roughness: .55');
      }
      const garment = entity('a-entity', {
        position: '0 -.427 0', 'gltf-model': 'url(' + source + ')',
        class: 'product-display', 'data-product': product.id,
      }, display);
      if (product.id === 'cr-0') garment.dataset.corsetFixture = '';
      if (garmentVersions.some(({ options }) => options[0][0] === product.id)) garment.dataset.variantFixture = product.id;
      garment.addEventListener('click', () => openCollection(garment.dataset.product));
      const fallback = entity('a-image', {
        src: product.image, position: '0 .02 0', width: .75, height: .75, visible: false,
        class: 'product-display', 'data-product': product.id, material: 'shader:flat',
      }, display);
      if (garment.dataset.variantFixture) fallback.dataset.variantFallback = product.id;
      fallback.addEventListener('click', () => openCollection(fallback.dataset.product));
      garment.addEventListener('model-loaded', () => fallback.setAttribute('visible', false));
      garment.addEventListener('model-error', () => fallback.setAttribute('visible', true));
      const isCorsetDisplay = product.id === 'cr-0';
      if (isCorsetDisplay) {
        fixturePart(-.475, .347, .48, .069, .019, 'color: #3b2b2b; roughness: .53');
      }
      entity('a-text', {
        value: product.name, position: isCorsetDisplay ? '0 -.475 .358' : '0 -.475 .28',
        width: isCorsetDisplay ? .72 : 1.15, align: 'center',
        color: '#fff0ed', wrapCount: 34,
      }, display);
      return;
    }
    const finish = 'color: #69564d; metalness: .48; roughness: .38; src: assets/textures/metal.jpg';
    const matte = 'color: #ebded2; roughness: .93; normalMap: assets/showrooms/materials/plaster-nor_gl.jpg; normalScale: .08 .08';
    const accent = `color: ${brand.accent}; metalness: .26; roughness: .48`;
    const base = 'color: #433530; roughness: .57; metalness: .16';
    fixturePart(0, 0, .99, 1.14, .041, finish);
    fixturePart(0, .024, .936, 1.086, .013, matte);
    fixturePart(.553, .039, .965, .022, .017, accent);
    fixturePart(-.552, .039, .965, .022, .017, accent);
    for (const edge of [-.472, .472]) fixturePart(0, .039, .022, 1.085, .017, accent, edge);
    fixturePart(-.568, -.032, 1.02, .036, .17, base);
    for (const foot of [-.33, .33]) fixturePart(-.54, -.085, .053, .085, .065, finish, foot);
    const image = entity('a-image', {
      src: product.image, position: '0 .055 .035', width: .87, height: .87,
      class: 'product-display', 'data-product': product.id, material: 'shader:flat; side:double',
    }, display);
    image.addEventListener('click', () => openCollection(product.id));
    const label = product.availability === 'pre-order' ? product.name + '\nPRE-ORDER' : product.name;
    entity('a-text', {
      value: label, position: '0 -.448 .038', width: .9, align: 'center',
      color: '#251b20', wrapCount: 37,
    }, display);
  }

  function buildLegacy() {
    // Ten by twelve metre showroom and a three metre entrance vestibule.
    const paving = 'src: assets/textures/Marble020_1K-PNG_Color.png; normalMap: assets/textures/Marble020_1K-PNG_NormalGL.png; normalScale: .24 .24; roughnessMap: assets/textures/Marble020_1K-PNG_Roughness.png; roughness: .86; color: ' + (brand.floor || '#ddd8d3');
    const floorFinish = brandId === 'wanderlust'
      ? 'src: assets/showrooms/materials/wood-diff.jpg; normalMap: assets/showrooms/materials/wood-nor_gl.jpg; roughnessMap: assets/showrooms/materials/wood-rough.jpg; normalScale: .20 .20; roughness: .88; color: #b49577'
      : paving;
    box(0, -.12, 0, 10.2, .2, 12.2, brand.floor || '#ddd8d3').setAttribute('material', floorFinish + '; repeat: 4 5');
    box(0, -.12, 7.2, 3.6, .2, 2.8, brand.floor || '#ddd8d3').setAttribute('material', floorFinish + '; repeat: 1.5 1.25');
    const plaster = 'src: /environment/wall-color.jpg; normalMap: /environment/wall-normal.jpg; normalScale: .19 .19; repeat: 3 1.25; roughness: .86';
    box(-5.1, 2, 0, .2, 4, 12.2, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    box(5.1, 2, 0, .2, 4, 12.2, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    const backWall = brandId === 'concrete-rose'
      ? 'src: assets/textures/concrete.jpg; normalMap: /environment/wall-normal.jpg; normalScale: .32 .32; repeat: 5 2; roughness: .94; color: #777071'
      : plaster + '; color: ' + (brandId === 'bijadi' ? '#e2d5c3' : brand.wall);
    box(0, 2, -6.1, 10.2, 4, .2, brand.wall).setAttribute('material', brandId === 'wanderlust' ? plaster + '; color: #4a6557' : backWall);
    box(-3.35, 2, 6, 3.3, 4, .2, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    box(3.35, 2, 6, 3.3, 4, .2, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    box(0, 3.65, 6, 3.4, .7, .2, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    box(-1.9, 1.8, 7.2, .15, 3.6, 2.6, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    box(1.9, 1.8, 7.2, .15, 3.6, 2.6, brand.wall).setAttribute('material', plaster + '; color: ' + brand.wall);
    box(0, 4.1, 0, 10.2, .15, 12.2, '#272629').setAttribute('material', plaster + '; color: #272629; repeat: 4 5');
    // Metallic frame and uninterrupted central circulation aisle.
    [-1.65, 1.65].forEach(x => box(x, 1.65, 5.85, .08, 3.3, .12, brand.accent, .6));
    box(0, 3.32, 5.85, 3.4, .08, .12, brand.accent, .6);
    [-4.85, 4.85].forEach(x => box(x, .05, 0, .06, .04, 11.6, brand.accent));
    for (let z = -5; z <= 5; z += 2) box(0, 3.98, z, 7.5, .04, .08, '#fff3df');
    const muralArtwork = {
      bijadi: '/assets/brand/bijadi-logo.webp',
      'concrete-rose': '/assets/brand/concrete-rose-mural.webp',
      'faithfully-faded': '/assets/brand/faithfully-faded-mural.webp',
      // Owner-approved default Wanderlust mark.
      wanderlust: '/assets/brand/wanderlust-mural.webp',
    }[brandId];
    if (muralArtwork) {
      entity('a-image', {
        src: muralArtwork, position: '0 2.45 -5.992',
        width: brandId === 'wanderlust' ? 1.500 : 2.25, height: 2.25, material: 'shader: standard; transparent: true; alphaTest: .10; roughness: .88',
      });
    } else {
      text(brand.sign, 0, 3, -5.94, brandId === 'hoe' ? 5 : 8, brand.accent);
    }
    if (brandId !== 'wanderlust') text(brand.signLine || (brandId === 'hoe' ? 'PEACE ON PURPOSE' : brandId === 'concrete-rose' ? 'LUXURY MEETS STRENGTH' : 'JUST BE BLUNT.'), 0, muralArtwork ? 1.18 : 2.45, -5.98, 4, brandId === 'bijadi' ? '#3d302a' : '#fff1e9');
    text('COLLECTION', 0, 3.65, 5.8, 3, brand.accent);
    text('BACK TO MALL', 0, 2.7, 8.35, 3, '#42382f', 180);
    const cabinet = brandId === 'concrete-rose' ? backWall + '; repeat: 1 1; color: #8c7c75' : 'src: assets/showrooms/materials/wood-diff.jpg; normalMap: assets/showrooms/materials/wood-nor_gl.jpg; normalScale: .23 .23; roughnessMap: assets/showrooms/materials/wood-rough.jpg; color: #77685f; roughness: .8';
    const countertop = paving + '; repeat: 1.5 1; roughness: .46';
    const counterHeight = ['wanderlust', 'concrete-rose'].includes(brandId) ? 1.0 : 1.3;
    box(0, counterHeight / 2, -4.8, 2, counterHeight, .7, '#353132').setAttribute('material', cabinet);
    box(0, counterHeight + .03, -4.8, 2.1, .06, .8, brand.accent, .35).setAttribute('material', countertop);
    // Side bays are separate from the open aisle. Product images retain aspect ratio.
    displayProducts.forEach((product, i) => {
      const x = i % 2 ? 3.8 : -3.8;
      const z = i < 2 ? -1.4 : -4.4;
      box(x, .045, z, 1.45, .09, 1.15, '#1f1b1b');
      box(x, .385, z, 1.6, .61, 1.3, '#2b272b').setAttribute('material', cabinet);
      box(x, .681, z, 1.62, .022, 1.32, brand.accent, .42);
      box(x, .73, z, 1.68, .06, 1.38, brand.accent, .4).setAttribute('material', countertop);
      const yaw = x > 0 ? -28 : 28;
      buildProductFixture(product, x, 1.70, z, yaw, 1.65);
    });
    lightRetailDisplays(displayProducts.map((_item, index) => [index % 2 ? 3.8 : -3.8, index < 2 ? -1.4 : -4.4]), false);
    finish();
  }
  function finish() {
    if (!worldGenRoom) text('EXIT TO MALL', 0, 2.45, 8.18, 3.2, '#fff1e9', 180);
    reset();
    if (returnVisit && ['x', 'z', 'yaw', 'lookYaw', 'pitch'].every(key => Number.isFinite(returnVisit[key]))
      && canWalk(returnVisit.x, returnVisit.z)) {
      rig.object3D.position.set(returnVisit.x, 0, returnVisit.z);
      rig.object3D.rotation.y = returnVisit.yaw;
      const look = camera.components['look-controls'];
      if (look?.yawObject) look.yawObject.rotation.y = returnVisit.lookYaw;
      if (look?.pitchObject) look.pitchObject.rotation.x = returnVisit.pitch;
    }
    ready = true;
    clearTimeout(deadline);
    controls.forEach(button => { button.disabled = false; });
    status.textContent = brand.collections ? 'Walk through the doorway. Tap a display to explore the collection.' : 'Tap a display to view the product. Walk out through the entrance to return to the Mall.';
    document.body.dataset.ready = 'true';
  }
  function stockFaithfullyFadedWings() {
    const shirtPositions = [-1, 1].flatMap(side => Array.from({ length: 5 }, (_, i) => {
      const t = i / 4;
      return [side * (2.65 + t * 3.28), 1.36, -(2.97 - .23 * Math.sin(Math.PI * t)), side * (18 - i * 7)];
    }));
    const capPositions = [-1, 1].flatMap(side => [
      [side * 7.22, 1.13, -1.11, side * 16],
      [side * 6.83, 1.69, -2.73, side * 16],
    ]);
    for (const [id, positions, size] of [
      ['ff-2', shirtPositions.filter((_item, index) => index % 2 === 0), .83],
      ['ff-1', shirtPositions.filter((_item, index) => index % 2 !== 0), .91],
      ['ff-3', capPositions, .80],
    ]) {
      const product = products.find(item => item.id === id);
      const source = product && garmentSource(product);
      if (!source) continue;
      const template = entity('a-entity', { visible: false });
      template.addEventListener('model-error', () => template.remove(), { once: true });
      template.addEventListener('model-loaded', () => {
        const garment = template.getObject3D('mesh');
        if (garment) for (const [x,y,z,angle] of positions) {
          const rackItem = entity('a-entity', {
            class: 'product-display', 'data-product': id,
            position: `${x} ${y} ${z}`, rotation: `0 ${angle} 0`, scale: `${size} ${size} ${size}`,
          });
          rackItem.setObject3D('mesh', garment.clone());
          if (id !== 'ff-3') {
            const hanger = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(-.14,.55,.01), new THREE.Vector3(0,.63,.01),
              new THREE.Vector3(.025,.68,.01), new THREE.Vector3(.006,.70,.01),
              new THREE.Vector3(-.018,.68,.01),
            ]), new THREE.LineBasicMaterial({ color: '#432c35' }));
            rackItem.object3D.add(hanger);
          }
          rackItem.addEventListener('click', () => openCollection(id));
        }
        template.remove();
      }, { once: true });
      template.setAttribute('gltf-model', 'url(' + source + ')');
    }
  }

  function buildConcreteRoseAccessoryCases() {
    const metal = new THREE.MeshStandardMaterial({ color: '#ba8365', metalness: .64, roughness: .34 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#e3fbf9', transparent: true, opacity: .095,
      roughness: .17, side: THREE.DoubleSide, depthWrite: false,
    });
    const leather = new THREE.MeshStandardMaterial({ color: '#b7836d', roughness: .64 });
    const flapLeather = new THREE.MeshStandardMaterial({ color: '#c3917c', roughness: .60 });
    const dark = new THREE.MeshStandardMaterial({ color: '#3c1720', roughness: .65 });
    const cream = new THREE.MeshStandardMaterial({ color: '#e9d9bb', roughness: .64 });
    const timber = new THREE.MeshStandardMaterial({ color: '#3b2622', roughness: .78 });
    const stone = new THREE.MeshStandardMaterial({ color: '#c7ac96', roughness: .49 });
    const petalGeometry = new THREE.SphereGeometry(1, 12, 8);
    const pane = new THREE.PlaneGeometry(1, 1);
    function addMesh(parent, geometry, material, x, y, z) {
      const piece = new THREE.Mesh(geometry, material);
      piece.position.set(x, y, z);
      parent.add(piece);
      return piece;
    }
    function cuboid(parent, w, h, d, x, y, z, material) {
      return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
    }
    function panel(parent, outline, thickness, material, x, y, z) {
      const shape = new THREE.Shape(outline.map(([a,b]) => new THREE.Vector2(a,b)));
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: thickness, bevelThickness: .009, bevelSize: .009, bevelSegments: 3, steps: 1, curveSegments: 12,
      });
      return addMesh(parent, geo, material, x, y, z);
    }
    function rose(parent, x, y, z, finish) {
      for (const [ring, count] of [[.016, 7], [.009, 5], [.002, 3]]) {
        for (let n = 0; n < count; n++) {
          const angle = n / count * Math.PI * 2 + ring * 41;
          const petal = addMesh(parent, petalGeometry, finish, x + ring * Math.cos(angle),
            y + ring * Math.sin(angle), z + (.016 - ring) * .4);
          petal.scale.set(.010, .0055, .0038);
          petal.rotation.z = angle + Math.PI / 2;
        }
      }
    }
    for (const [id, depth, style] of accessoryCases) {
      const product = products.find(item => item.id === id);
      if (!product) continue;
      const display = entity('a-entity', { class: 'product-display', 'data-product': id,
        position: `6.63 0 ${6-depth}`, rotation: '0 -90 0' });
      const caseModel = new THREE.Group();
      caseModel.name = product.name + ' glass case';
      const base = style === 'top-handle' ? 1.03 : .94;
      const enclosure = style === 'top-handle' ? .60 : .51;
      cuboid(caseModel, .97, .085, .69, 0, .043, 0, timber);
      cuboid(caseModel, .94, base-.106, .66, 0, (base+.058)/2, 0, timber);
      cuboid(caseModel, 1.02, .046, .72, 0, base-.023, 0, stone);
      const glassY = base + enclosure/2;
      for (const side of [-1,1]) {
        for (const end of [-1,1]) cuboid(caseModel, .014, enclosure, .014, side*.478, glassY, end*.33, metal);
        const sidePane = addMesh(caseModel, pane, glass, side*.478, glassY, 0);
        sidePane.rotation.y = Math.PI/2;
        sidePane.scale.set(.65,enclosure,1);
        addMesh(caseModel, pane, glass, 0, glassY, side*.33).scale.set(.95,enclosure,1);
        for (const y of [base+.014, base+enclosure]) {
          cuboid(caseModel, .97, .014, .014, 0, y, side*.33, metal);
          cuboid(caseModel, .014, .014, .66, side*.478, y, 0, metal);
        }
      }
      const lid = addMesh(caseModel, pane, glass, 0, base+enclosure, 0);
      lid.rotation.x = -Math.PI/2;
      lid.scale.set(.95,.65,1);
      const bag = new THREE.Group();
      bag.name = product.name + ' showroom model';
      bag.position.y = base + .018;
      caseModel.add(bag);
      if (style === 'top-handle') {
        panel(bag, [[-.16,0],[.16,0],[.136,.237],[-.136,.237]], .105, leather, 0, 0, -.058);
        panel(bag, [[-.134,.226],[.134,.226],[.142,.123],[0,.078],[-.142,.123]],
          .005, flapLeather, 0, 0, .055);
        const handle = addMesh(bag, new THREE.TorusGeometry(.083,.007,10,36,Math.PI), metal, 0,.24,-.003);
        handle.scale.y = .92;
        rose(bag, 0,.148,.070, flapLeather);
      } else if (style === 'petal') {
        panel(bag, [[-.113,.006],[.113,.006],[.142,.038],[.147,.076],[.13,.213],[-.13,.213],[-.147,.076],[-.142,.038]],
          .066, leather, 0, 0, -.036);
        panel(bag, [[-.127,.211],[.127,.211],[.125,.159],[0,.089],[-.125,.159]], .004, flapLeather, 0,0,.039);
        rose(bag, 0,.103,.054, metal);
      } else {
        panel(bag, [[-.155,.006],[.155,.006],[.155,.184],[-.155,.184]], .064, cream, 0,0,-.037);
        panel(bag, [[-.152,.009],[-.034,.009],[-.034,.18],[-.152,.18]], .008, dark,0,0,.027);
        panel(bag, [[-.152,.178],[.153,.178],[.153,.12],[.079,.089],[-.152,.12]], .004, cream,0,0,.040);
        panel(bag, [[-.151,.176],[-.036,.176],[-.036,.106],[-.151,.121]], .006, dark,0,0,.045);
        cuboid(bag,.116,.035,.009,.006,.102,.056,metal);
        rose(bag,-.118,.105,.056,metal);
        const link = new THREE.TorusGeometry(.008,.00155,6,12);
        for (const side of [-1,1]) {
          for (let n=0; n<12; n++) {
            const chainLink = addMesh(bag, link, metal, side*(.121-.058*n/11), .184+.010*n, -.007);
            chainLink.rotation.y = n%2 * Math.PI/2;
          }
        }
        cuboid(bag,.14,.008,.009,0,.303,-.012,metal);
        cuboid(bag,.011,.299,.011,0,.152,-.065,metal);
      }
      display.setObject3D('mesh', caseModel);
      display.addEventListener('click', () => openCollection(id));
      entity('a-text', { value: product.name, position: `0 ${base-.11} .385`, width: .84,
        align: 'center', color: '#eed5c7', wrapCount: 29 }, display);
    }
  }

  function hangConcreteRoseLookbook() {
    const displayList = [
      ['cr-3', 1, 6.45, '/assets/showrooms/concrete-rose-varsity-editorial.webp'],
      ['cr-two-tone-trench-coat', -1, 4.2],
      ['cr-cream-wool-belted-coat', -1, 7.7],
      ['cr-petal-lace-hoodie-dress', 1, 4.2],
      ['cr-cloud-nine-loungewear-set', 1, 8.65],
    ];
    const bronze = new THREE.MeshStandardMaterial({ color: '#b88a60', metalness: .51, roughness: .43 });
    const walnut = new THREE.MeshStandardMaterial({ color: '#291916', roughness: .67 });
    const loader = new THREE.TextureLoader();
    for (const [id, side, depth, artwork] of displayList) {
      const product = products.find(item => item.id === id);
      if (!product) continue;
      loader.load(artwork || product.image, source => {
        let texture = source;
        if (!artwork) {
          const image = source.image;
          const canvas = document.createElement('canvas');
          canvas.width = 480;
          canvas.height = 600;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0, 1, 1, 0, 0, 1, 1);
          const pixel = ctx.getImageData(0, 0, 1, 1).data;
          ctx.fillStyle = pixel[3] > 220 ? 'rgb(' + [...pixel.slice(0, 3)].join(',') + ')' : '#332522';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
          const w = image.width * scale, h = image.height * scale;
          ctx.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
          texture = new THREE.CanvasTexture(canvas);
          source.dispose();
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        const width = artwork ? 1.11 : .91;
        const height = artwork ? 1.48 : 1.1375;
        const display = entity('a-entity', {
          class: 'product-display', 'data-product': id,
          position: `${side * 8.73} ${artwork ? 3 : 2.88} ${6 - depth}`, rotation: `0 ${-side * 90} 0`,
        });
        const mount = new THREE.Group();
        mount.name = 'Gallery frame — ' + product.name;
        function molding(w, h, depth, x, y, z, material) {
          const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), material);
          part.position.set(x, y, z);
          mount.add(part);
        }
        molding(width - .04, height - .05, .078, 0, 0, -.043, walnut);
        molding(width + .102, height + .102, .044, 0, 0, -.008, walnut);
        for (const edge of [-1, 1]) {
          molding(width + .102, .041, .038, 0, edge * (height / 2 + .029), .022, bronze);
          molding(.041, height + .02, .038, edge * (width / 2 + .029), 0, .022, bronze);
        }
        const print = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
          new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
        print.position.z = .017;
        print.name = 'Full-bleed gallery print';
        mount.add(print);
        const captionY = -height / 2 - .13;
        molding(.63, .09, .028, 0, captionY, -.007, walnut);
        display.setObject3D('mesh', mount);
        display.addEventListener('click', () => openCollection(product.id));
        entity('a-text', { value: product.name, position: `0 ${captionY} .011`, width: .57,
          align: 'center', color: '#edd5c4', wrapCount: 27 }, display);
      });
    }
  }

  function mountConcreteRoseMural(interior, fallback) {
    new THREE.TextureLoader().load('/assets/brand/concrete-rose-mural.webp', texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      const emblem = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .1, toneMapped: false }));
      emblem.name = 'Concrete Rose rose-gold mural';
      emblem.position.set(0, 2.87, -12.68);
      interior.add(emblem);
      fallback.setAttribute('visible', false);
    });
  }

  function stockConcreteRoseRails() {
    const bays = [
      ['cr-1',-1,5.65,.78],
      ['cr-varsity-jacket-white',-1,8.13,.78],
      ['cr-varsity-skirt',1,4.45,.55],
      ['cr-varsity-skirt-white',1,8.13,.55],
    ];
    function hang(id, side, depth, height, piece) {
      const bounds = new THREE.Box3().setFromObject(piece);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const scale = height / size.y;
      const display = entity('a-entity', {
        class: 'product-display', 'data-product': id,
        position: `${side*7.85} 1.98 ${6-depth}`, rotation: `0 ${-side*90} 0`,
      });
      piece.scale.multiplyScalar(scale);
      piece.position.multiplyScalar(scale).add(new THREE.Vector3(-center.x*scale,-.14-bounds.max.y*scale,-center.z*scale));
      display.setObject3D('mesh', piece);
      const arm = Math.min(size.x*scale*.28,.19);
      const hanger = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        [-arm,-.17,0],[0,-.076,0],[arm,-.17,0],[0,-.076,0],[0,-.026,0],[.021,.005,0],[.004,.02,0],[-.022,.002,0],
      ].map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({ color: '#c79270' }));
      display.object3D.add(hanger);
      display.addEventListener('click',()=>openCollection(id));
    }
    for (const [id, side, depth, height] of bays) {
      const product = products.find(item => item.id === id);
      const source = product && garmentSource(product);
      if (!source) continue;
      const template = entity('a-entity', { visible: false });
      template.addEventListener('model-error', () => template.remove(), { once: true });
      template.addEventListener('model-loaded', () => {
        const piece = template.getObject3D('mesh');
        if (piece) hang(id, side, depth, height, piece.clone());
        template.remove();
      }, { once: true });
      template.setAttribute('gltf-model', 'url(' + source + ')');
    }
  }

  function stockHoeShelves() {
    const colors = { 'hoe-0': '#bf5700', 'hoe-1': '#222123', 'hoe-2': '#5a2430', 'hoe-3': '#4c202d' };
    const logo = new THREE.TextureLoader().load('/assets/showrooms/hoe-approved-logo.webp');
    logo.colorSpace = THREE.SRGBColorSpace;
    const mark = new THREE.MeshStandardMaterial({
      map: logo, transparent: true, alphaTest: .12, roughness: .93, depthWrite: false,
    });
    const stackGeometry = new THREE.BoxGeometry(.30, .038, .32, 6, 4, 6);
    const vertices = stackGeometry.getAttribute('position');
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
      const clamp = (v, edge) => Math.max(-edge, Math.min(edge, v));
      const center = new THREE.Vector3(clamp(x,.133),clamp(y,.004),clamp(z,.143));
      const edge = new THREE.Vector3(x,y,z).sub(center).normalize().multiplyScalar(.016);
      center.add(edge);
      center.y += .0025 * Math.cos(x * 30 + z * 17);
      vertices.setXYZ(i,center.x,center.y,center.z);
    }
    stackGeometry.computeVertexNormals();
    for (const [side, ids] of [[-1, ['hoe-0','hoe-2']], [1, ['hoe-1','hoe-3']]]) {
      for (const [bay, depth] of [2.42,4.80,7.08].entries()) {
        for (const [index, offset] of [-.5,.50].entries()) {
          const id = ids[(bay+index)%ids.length];
          if (!products.some(product => product.id === id)) continue;
          const garment = new THREE.MeshStandardMaterial({ color: colors[id], roughness: .96 });
          const display = entity('a-entity', { class: 'product-display', 'data-product': id,
            position: `${side*7.08} 2.23 ${6-depth+offset}`, rotation: `0 ${-side*90} 0` });
          const stack = new THREE.Group();
          stack.name = 'H.O.E. folded apparel stack';
          const count = index === 0 ? 4 : 3;
          for (let layer = 0; layer < count; layer++) {
            const piece = new THREE.Mesh(stackGeometry, garment);
            piece.position.set(Math.sin(layer*2)*.008, .018+layer*.036, Math.cos(layer*3)*.007);
            piece.rotation.y = Math.sin(layer*1.7)*.04;
            stack.add(piece);
          }
          const patch = new THREE.Mesh(new THREE.PlaneGeometry(.102,.102), mark);
          patch.rotation.x = -Math.PI/2;
          patch.position.set(0, count*.036+.008, .055);
          stack.add(patch);
          display.setObject3D('mesh',stack);
          display.addEventListener('click',()=>openCollection(id));
        }
      }
    }
  }

  function hangHoeCatalog() {
    const slots = {"printful-462100319":[8,8,240,238],"printful-462099909":[264,8,174,240],"printful-462098595":[520,8,190,240],"printful-462098593":[776,8,190,240],"printful-462098592":[8,264,240,173],"printful-462098588":[264,264,135,240],"printful-462098587":[520,264,218,240],"printful-462099909-team-royal":[776,264,174,240],"printful-462098595-forest-green":[8,520,190,240],"printful-462098587-cranberry":[264,520,218,240]};
    const exhibits = [
      [-1, 2.20, 'printful-462100319', .67], [-1, 3.48, 'printful-462099909', .67],
      [-1, 4.77, 'printful-462099909-team-royal', .67], [-1, 6.05, 'printful-462098588', .94],
      [1, 2.20, 'printful-462098595', .77], [1, 3.48, 'printful-462098593', .77],
      [1, 4.77, 'printful-462098595-forest-green', .77], [1, 6.05, 'printful-462098592', .57],
      [1, 2.42, 'printful-462098587', .32, 2.23], [1, 7.08, 'printful-462098587-cranberry', .32, 2.23],
    ];
    const texture = new THREE.TextureLoader().load('/assets/showrooms/hoe-hanging-product-art.webp');
    texture.colorSpace = THREE.SRGBColorSpace;
    const ink = new THREE.MeshBasicMaterial({ map: texture, alphaTest: .45, toneMapped: false });
    for (const [side, depth, sku, height, shelf] of exhibits) {
      const id = 'hoe-' + sku;
      if (!products.some(product => product.id === id)) continue;
      const [x,y,w,h] = slots[sku];
      const display = entity('a-entity', { class: 'product-display', 'data-product': id,
        position: `${side*(shelf ? 7.07 : side < 0 ? 6.70 : 6.72)} ${shelf || 1.98} ${6-depth}`,
        rotation: `0 ${-side*90} 0`,
      });
      const geo = new THREE.PlaneGeometry(height*w/h, height);
      const uv = geo.getAttribute('uv');
      for (let i=0; i<uv.count; i++) {
        uv.setXY(i,(x+.5+(w-1)*uv.getX(i))/1024,1-(y+.5+(h-1)*(1-uv.getY(i)))/1024);
      }
      const item = new THREE.Mesh(geo, ink);
      item.name = 'H.O.E. official product cutout';
      item.position.set(0, shelf ? height/2 : -height/2-.09, .06);
      display.setObject3D('mesh', item);
      if (!shelf) {
        const hanger = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
          [-.11,-.11,0],[0,-.065,0],[.11,-.11,0],[0,-.065,0],[0,-.022,0],[.017,.004,0],[0,.016,0]
        ].map(point=>new THREE.Vector3(...point))), new THREE.LineBasicMaterial({ color:'#b48f66' }));
        display.object3D.add(hanger);
      }
      display.addEventListener('click', () => openCollection(id));
    }
  }

  function fitHoeRetailHardware() {
    const group = new THREE.Group();
    group.name = 'H.O.E. retail hardware';
    scene.object3D.add(group);
    const steel = new THREE.MeshStandardMaterial({ color:'#22211f', roughness:.48, metalness:.38 });
    const warm = new THREE.MeshBasicMaterial({ color:'#ffdfad', toneMapped:false });
    const internals = new THREE.MeshStandardMaterial({ color:'#34302b', roughness:.51, metalness:.48 });
    const housing = new THREE.CylinderGeometry(.058,.065,.14,16);
    const lens = new THREE.CircleGeometry(.051,16);
    const upright = new THREE.BoxGeometry(.052,3.1,.047);
    const led = new THREE.BoxGeometry(.017,.007,1.83);
    function mount(name, geometry, finish, x,y,z, parent = group) {
      const mesh = new THREE.Mesh(geometry,finish);
      mesh.name = name;
      mesh.position.set(x,y,z);
      parent.add(mesh);
      return mesh;
    }
    for (const x of [-3.4,0,3.4]) {
      for (const z of [4.05,2.22,.39,-1.44,-2.98]) {
        const head = new THREE.Group();
        head.position.set(x,3.754,z);
        head.rotation.z = x === 0 ? 0 : Math.sign(x)*.38;
        group.add(head);
        mount('Track spotlight housing',housing,steel,0,0,0,head);
        mount('Recessed spotlight rim',lens,internals,0,-.069,0,head).rotation.x=-Math.PI/2;
        const diffuser = mount('Track spotlight diffuser',lens,warm,0,-.071,0,head);
        diffuser.scale.setScalar(.77);
        diffuser.rotation.x=Math.PI/2;
      }
    }
    for (const side of [-1,1]) {
      for (const depth of [1.44,3.44,3.80,5.80,6.08,8.08]) {
        mount('Powder-coated shelf upright',upright,steel,side*7.17,1.58,6-depth);
      }
      for (const depth of [2.42,4.8,7.08]) {
        for (const height of [2.20,2.95]) {
          mount('Recessed shelf diffuser',led,warm,side*6.98,height-.032,6-depth);
        }
      }
    }
  }

  function furnishHoeFeatureWall(interior) {
    for (const name of ['Oak_framed_community_bench', 'Bench_woven_cushion']) {
      const original = interior.getObjectByName(name);
      if (original) original.visible = false;
    }
    const group = new THREE.Group();
    group.name = 'H.O.E. feature wall and seating';
    scene.object3D.add(group);
    const matte = (color, roughness = .85, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const charcoal = matte('#272420', .84);
    const oak = matte('#61432c', .68);
    const steel = matte('#252421', .44, .32);
    const seat = matte('#af9583', .94);
    const piping = matte('#887064', .91);
    function block(name, w, h, d, x, y, z, material) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
      mesh.name = name;
      mesh.position.set(x,y,z);
      group.add(mesh);
      return mesh;
    }
    block('Charcoal sign backing', 3.94, 3.86, .072, 0, 1.98, -3.752, charcoal);
    for (const side of [-1,1]) {
      for (let n = 0; n < 5; n++) {
        block('Oak feature-wall slat', .041, 3.78, .046,
          side * (1.56+n*.075), 1.96, -3.697, oak);
      }
    }
    const logo = new THREE.TextureLoader().load('/assets/showrooms/hoe-approved-logo.webp');
    logo.colorSpace = THREE.SRGBColorSpace;
    const emblem = new THREE.Mesh(new THREE.PlaneGeometry(1.55,1.55),
      new THREE.MeshBasicMaterial({ map: logo, transparent: true, alphaTest: .035, toneMapped: false }));
    emblem.name = 'H.O.E. high-contrast logo';
    emblem.position.set(0,2.69,-3.702);
    group.add(emblem);

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.font = '900 95px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff1dc';
    ctx.fillText('PEACE ON',512,72);
    ctx.fillText('PURPOSE',512,188);
    const typeTexture = new THREE.CanvasTexture(canvas);
    typeTexture.colorSpace = THREE.SRGBColorSpace;
    const type = new THREE.Mesh(new THREE.PlaneGeometry(3.00,.75),
      new THREE.MeshBasicMaterial({ map: typeTexture, transparent: true, alphaTest: .12, toneMapped: false }));
    type.name = 'H.O.E. Peace on Purpose wall lettering';
    type.position.set(0,1.58,-3.702);
    group.add(type);

    const fabric = document.createElement('canvas');
    fabric.width = fabric.height = 128;
    const thread = fabric.getContext('2d');
    const weave = thread.createImageData(128,128);
    for (let y=0; y<128; y++) {
      for (let x=0; x<128; x++) {
        const index = (y*128+x)*4;
        const tone = 133 + 17*Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/3)
          + 14*Math.cos((x+y)*Math.PI/3) + 5*Math.sin(x*15+y*22);
        weave.data.set([tone,tone,tone,255],index);
      }
    }
    thread.putImageData(weave,0,0);
    const grain = new THREE.CanvasTexture(fabric);
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.repeat.set(4,3);
    seat.bumpMap = grain;
    seat.bumpScale = .011;
    const textile = matte('#8d7563', .99);
    textile.bumpMap = grain;
    textile.bumpScale = .022;
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1,64),textile);
    rug.name = 'Woven seating rug';
    rug.rotation.x = -Math.PI/2;
    rug.scale.set(1.94,.87,1);
    rug.position.set(0,.015,-2.71);
    group.add(rug);

    block('Oak seat deck',2.36,.085,.62,0,.386,-2.76,oak);
    for (const x of [-.99,.99]) {
      for (const z of [-2.99,-2.53]) block('Powder-coated bench leg',.052,.354,.052,x,.177,z,steel);
      block('Powder-coated bench stretcher',.048,.063,.52,x,.145,-2.76,steel);
    }
    for (const x of [-.755,0,.755]) {
      const shape = new THREE.Shape();
      shape.moveTo(-.332,-.239);
      shape.lineTo(.332,-.239);
      shape.lineTo(.332,.239);
      shape.lineTo(-.332,.239);
      const cushion = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
        depth:.055, bevelEnabled:true, bevelSize:.03, bevelThickness:.026, bevelSegments:4, steps:1,
      }),seat);
      cushion.name = 'Soft-edged woven bench cushion';
      cushion.rotation.x = -Math.PI/2;
      cushion.position.set(x,.456,-2.76);
      group.add(cushion);
      block('Recessed cushion seam',.697,.012,.018,x,.465,-2.49,piping);
    }
  }

  function makeHoeConcreteFinish(honed = false) {
    const size = honed ? 512 : 256;
    function noise(x, y, scale) {
      const u = x * scale / size;
      const v = y * scale / size;
      const i = Math.floor(u), j = Math.floor(v);
      const tx = u - i, ty = v - j;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      function seed(a, b) {
        const value = Math.sin((a % scale + 7) * 41.7 + (b % scale + 16) * 83.1) * 43120.7;
        return value - Math.floor(value);
      }
      const a = THREE.MathUtils.lerp(seed(i, j), seed(i + 1, j), sx);
      const b = THREE.MathUtils.lerp(seed(i, j + 1), seed(i + 1, j + 1), sx);
      return THREE.MathUtils.lerp(a, b, sy) - .5;
    }
    function texture(roughness) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      const pixels = ctx.createImageData(size, size);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const cloud = noise(x, y, 4) * 22 + noise(x, y, 11) * 13 + noise(x, y, 38) * 9;
          const aggregate = noise(x, y, 197) * 15;
          const pores = noise(x, y, 233);
          const seam = honed && Math.min(x, size - x, y, size - y) < 1;
          const lightness = honed
            ? (roughness ? 172 + cloud * .77 + pores * 23 : 202 + cloud * .66 + aggregate * 1.3 + pores * 10) - (seam ? 27 : 0)
            : (roughness ? 173 + cloud * 1.5 + aggregate : 193 + cloud + aggregate);
          pixels.data.set([lightness, lightness, lightness, 255], (y * size + x) * 4);
        }
      }
      ctx.putImageData(pixels, 0, 0);
      const result = new THREE.CanvasTexture(canvas);
      result.wrapS = result.wrapT = THREE.RepeatWrapping;
      result.anisotropy = 4;
      if (!roughness) result.colorSpace = THREE.SRGBColorSpace;
      return result;
    }
    return { map: texture(false), roughnessMap: texture(true) };
  }

  function textureInterior(root, worldGenFinishes = false) {
    // Metre-based box projection keeps material detail consistent across the exported fixtures.
    const finishes = worldGenFinishes ? {
      'Limewashed warm putty': ['plaster', 3.1, .24],
      'Ivory ceiling plaster': ['plaster', 3.6, .045],
      'Honed limestone concrete': ['honed', 2.15, .005],
    } : {
      'Wall plaster': ['plaster', 2.6, .28],
      'Brand accent': ['plaster', 1.8, .16],
      'Ceiling': ['plaster', 3, .15],
      'Satin flooring': ['wood', 1.8, .38],
      'Fixture shadow': ['wood', 1.25, .24],
      'Display surface': ['stone', 1.4, .26],
      'Matte showroom limestone': ['stone', 2.2, .14],
      'Brushed fixture trim': ['metal', .6, .15],
      'Smoked timber': ['wood', 1.5, .19],
      'Oxblood lacquer': ['lacquer', 1.8, .075],
      'Plum upholstery': ['velvet', .31, .035],
      'Upholstery piping': ['velvet', .31, .035],
      'Champagne cushion upholstery': ['velvet', .36, .053],
    };
    const textures = {};
    const loader = new THREE.TextureLoader();
    function map(path, color = false) {
      if (!textures[path]) {
        const texture = loader.load(path);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = 4;
        if (color) texture.colorSpace = THREE.SRGBColorSpace;
        textures[path] = texture;
      }
      return textures[path];
    }
    const assets = 'assets/showrooms/materials/';
    const shared = 'assets/textures/';
    const hoeConcrete = brandId === 'hoe' ? makeHoeConcreteFinish(worldGenFinishes) : null;
    const fixtureFinishes = new Map();
    let weave;
    function textileGrain() {
      if (weave) return weave;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 96;
      const ctx = canvas.getContext('2d');
      const pixels = ctx.createImageData(96, 96);
      for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
        const value = 125 + 19 * Math.cos(x * Math.PI / 3) * Math.sin(y * Math.PI / 3)
          + 10 * Math.sin((x + y) * Math.PI / 8);
        const offset = (y * 96 + x) * 4;
        pixels.data.set([value, value, value, 255], offset);
      }
      ctx.putImageData(pixels, 0, 0);
      weave = new THREE.CanvasTexture(canvas);
      weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
      weave.anisotropy = 4;
      return weave;
    }
    root.updateMatrixWorld(true);
    const inverseRoot = root.matrixWorld.clone().invert();
    root.traverse(mesh => {
      // Blender's exported punctual lights are much brighter in the Mall renderer.
      if (mesh.isLight) mesh.intensity = 0;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      const materialName = mesh.material.name.replace(/\.\d+$/, '');
      if (worldGenFinishes && ['Oiled honey oak', 'Blackened storefront steel', 'Satin black track & rack'].includes(materialName)) {
        if (!fixtureFinishes.has(mesh.material)) {
          const fixture = mesh.material.clone();
          const oak = materialName === 'Oiled honey oak';
          if (oak) fixture.color.set('#d5c8b7');
          fixture.roughness = oak ? .54 : .47;
          fixture.userData.indoorReflectionIntensity = oak ? .13 : .21;
          fixtureFinishes.set(mesh.material, fixture);
        }
        mesh.material = fixtureFinishes.get(mesh.material);
        return;
      }
      const finish = finishes[materialName];
      if (!finish) return;
      const [surface, metres, relief] = finish;
      const material = mesh.material.clone();
      mesh.material = material;
      if (brandId === 'concrete-rose') {
        if (material.name === 'Wall plaster') material.color.multiplyScalar(.69);
        if (material.name === 'Smoked timber') material.color.multiplyScalar(.72);
      }
      if (surface === 'honed') {
        material.map = hoeConcrete.map;
        material.roughnessMap = hoeConcrete.roughnessMap;
        material.bumpMap = hoeConcrete.roughnessMap;
        material.bumpScale = relief;
      } else if (surface === 'stone') {
        material.map = map(shared + 'Marble020_1K-PNG_Color.png', true);
        material.normalMap = map(shared + 'Marble020_1K-PNG_NormalGL.png');
        material.roughnessMap = material.name === 'Matte showroom limestone'
          ? null : map(shared + 'Marble020_1K-PNG_Roughness.png');
        material.roughness = mesh.material.name === 'Matte showroom limestone' ? 1 : .89;
      } else if (surface === 'velvet') {
        material.bumpMap = textileGrain();
        material.bumpScale = .009;
        material.roughness = .95;
      } else if (surface === 'lacquer') {
        material.normalMap = map(assets + 'plaster-nor_gl.jpg');
        material.roughness = .61;
      } else if (surface === 'metal') {
        material.bumpMap = map(shared + 'metal.jpg');
        material.bumpScale = .002;
      } else {
        material.map = map(assets + surface + '-diff.jpg', true);
        material.normalMap = map(assets + surface + '-nor_gl.jpg');
        material.roughnessMap = map(assets + surface + '-rough.jpg');
        material.roughness = surface === 'wood' ? .85 : .96;
        if (brandId === 'faithfully-faded' && material.name === 'Wall plaster') material.color.multiplyScalar(.79);
      }
      if (brandId === 'hoe') {
        if (material.name === 'Smoked timber') material.color.multiplyScalar(.76);
        if (material.name === 'Ceiling') material.color.multiplyScalar(.73);
        if (material.name === 'Brand accent') material.color.multiplyScalar(.81);
        if (material.name === 'Matte showroom limestone') {
          material.roughness = .71;
          material.color.set('#cbbba9');
          material.map = hoeConcrete.map;
          material.roughnessMap = hoeConcrete.roughnessMap;
          material.normalMap = null;
        }
      }
      if (worldGenFinishes) {
        const ceiling = material.name.startsWith('Ivory ceiling plaster');
        material.color.set(ceiling ? '#dfd9ce' : surface === 'honed' ? '#b4a89a' : '#c2b9ac');
        material.roughness = surface === 'honed' ? .65 : .98;
        material.metalness = 0;
        if (ceiling) material.userData.indoorReflectionIntensity = 0;
        if (surface === 'honed') material.userData.indoorReflectionIntensity = .11;
      }
      const bump = brandId === 'hoe' && ['Wall plaster','Ceiling','Matte showroom limestone'].includes(material.name)
        ? relief * .44 : relief;
      material.normalScale.set(bump, bump);
      const geometry = mesh.geometry.clone();
      mesh.geometry = geometry;
      const position = geometry.getAttribute('position');
      const normal = geometry.getAttribute('normal');
      const uv = new Float32Array(position.count * 2);
      const transform = inverseRoot.clone().multiply(mesh.matrixWorld);
      const normalTransform = new THREE.Matrix3().getNormalMatrix(transform);
      const point = new THREE.Vector3();
      const direction = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(transform);
        direction.fromBufferAttribute(normal, i).applyMatrix3(normalTransform);
        const x = Math.abs(direction.x), y = Math.abs(direction.y), z = Math.abs(direction.z);
        uv[2 * i] = (x > y && x > z ? point.z : point.x) / metres;
        uv[2 * i + 1] = (y >= x && y >= z ? point.z : point.y) / metres;
      }
      geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      material.needsUpdate = true;
    });
  }

  const worldGenWidening = .78;
  const worldGenMannequins = [
    { id: 'hoe-tee-black', x: -1.42, z: 2.00, yaw: .45, color: [35, 33, 35] },
    { id: 'hoe-2', x: 1.42, z: .40, yaw: -.45, color: [79, 29, 42] },
  ];
  let hoeHeroBounds;

  function widenWorldGenRoom(interior) {
    interior.updateMatrixWorld(true);
    const pivot = -.02;
    interior.traverse(part => {
      if (!part.isMesh) return;
      const bounds = new THREE.Box3().setFromObject(part);
      const center = bounds.getCenter(new THREE.Vector3());
      const width = bounds.max.x - bounds.min.x;
      if (width > 3.1) {
        const stretch = 1 + (worldGenWidening * 2) / 4.35;
        const transform = new THREE.Matrix4().makeScale(stretch, 1, 1);
        transform.elements[12] = pivot * (1 - stretch);
        part.geometry = part.geometry.clone();
        part.geometry.applyMatrix4(part.matrixWorld.clone().invert().multiply(transform).multiply(part.matrixWorld));
      } else if (Math.abs(center.x - pivot) > .85) {
        const offset = Math.sign(center.x - pivot) * worldGenWidening;
        const origin = part.getWorldPosition(new THREE.Vector3());
        origin.x += offset;
        part.position.copy(part.parent.worldToLocal(origin));
      }
    });
    interior.updateMatrixWorld(true);
  }

  function fitHoeBurntOrange(garment) {
    const finishes = new Map();
    garment.traverse(piece => {
      if (!piece.isMesh || !/^(H\.O\.E\. jersey cotton|Matte rib knit)$/.test(piece.material.name)) return;
      if (!finishes.has(piece.material)) {
        const finish = piece.material.clone();
        finish.userData.hoeBurntOrangeFitting = true;
        if (finish.map) {
          finish.onBeforeCompile = shader => {
            // Calibrate the jersey against the stocked tee while preserving the white ink.
            shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
              #include <map_fragment>
              vec3 jersey = diffuseColor.rgb;
              float orangeCloth = smoothstep(.055, .18, jersey.r - jersey.g);
              diffuseColor.rgb = mix(jersey, jersey * vec3(.51, .64, .92), orangeCloth);
            `);
          };
        } else {
          finish.color.multiply(new THREE.Color().setRGB(.51, .64, .92, THREE.LinearSRGBColorSpace));
        }
        finishes.set(piece.material, finish);
      }
      piece.material = finishes.get(piece.material);
    });
  }

  function stageHoeEntranceMannequin(former, floorY, addFloorContact) {
    const x = -1.52;
    const z = 3.58;
    const hero = entity('a-entity', {
      class: 'product-display', 'data-product': 'hoe-0', 'data-hoe-hero': '',
      position: `${x} ${floorY} ${z}`, rotation: '0 15 0',
    });
    hero.addEventListener('model-loaded', () => {
      hero.object3D.updateWorldMatrix(true, true);
      const mannequin = hero.getObject3D('mesh');
      hoeHeroBounds = new THREE.Box3().setFromObject(mannequin).expandByScalar(.25);
      fitHoeBurntOrange(mannequin);
      let base;
      mannequin.traverse(piece => {
        if (/^Beveled.floor.display.base/i.test(piece.name)) base = piece;
      });
      if (base && addFloorContact) addFloorContact(base);
      former.visible = false;
      const key = new THREE.SpotLight('#ffe8d2', 3.2, 4, Math.PI / 6, .8, 2);
      key.position.set(-.75, 2.1, 4.45);
      key.target.position.set(x, 1.15, z);
      scene.object3D.add(key, key.target);
    }, { once: true });
    hero.addEventListener('model-error', () => hero.remove(), { once: true });
    hero.addEventListener('click', ({ detail }) => {
      for (let piece = detail?.intersection?.object; piece && piece !== hero.object3D; piece = piece.parent) {
        if (/^Black[ _]embroidered[ _]H.*dad[ _]hat$/.test(piece.name)) {
          openCollection('hoe-printful-462098587');
          return;
        }
      }
      openCollection('hoe-0');
    });
    hero.setAttribute('gltf-model', 'url(/production/hoe/draft-hoe-entrance-mannequin.glb)');
  }

  function stageHoeTeeBay(interior) {
    const rail = interior.getObjectByName('Clothes_rail');
    if (!rail) return;
    const bounds = new THREE.Box3().setFromObject(rail);
    const railCenter = bounds.getCenter(new THREE.Vector3());
    const teeTemplate = entity('a-entity', { visible: false });
    teeTemplate.addEventListener('model-error', () => teeTemplate.remove(), { once: true });
    teeTemplate.addEventListener('model-loaded', async () => {
      const template = teeTemplate.getObject3D('mesh');
      const loader = new THREE.TextureLoader();
      try {
        const [burgundy, black] = await Promise.all([
          loader.loadAsync('/production/hoe/burgundy.jpg'),
          loader.loadAsync('/production/hoe/black.jpg'),
        ]);
        for (const map of [burgundy, black]) {
          map.colorSpace = THREE.SRGBColorSpace;
          map.flipY = false;
          map.anisotropy = 4;
        }
        const fit = new THREE.Box3().setFromObject(template);
        const center = fit.getCenter(new THREE.Vector3());
        const scale = .55 / (fit.max.y - fit.min.y);
        const styles = [
          ['hoe-0', null, null],
          ['hoe-2', burgundy, '#471c27'],
          ['hoe-tee-black', black, '#171618'],
        ];
        const hook = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -.111, 0), new THREE.Vector3(0, -.027, 0),
          new THREE.Vector3(.014, -.007, 0), new THREE.Vector3(.009, .019, 0),
          new THREE.Vector3(-.014, .012, 0), new THREE.Vector3(-.018, -.004, 0),
        ]);
        const shoulders = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-.16, -.15, 0), new THREE.Vector3(-.075, -.12, 0),
          new THREE.Vector3(0, -.102, 0), new THREE.Vector3(.075, -.12, 0),
          new THREE.Vector3(.16, -.15, 0),
        ]);
        const hookMesh = new THREE.Mesh(new THREE.TubeGeometry(hook, 16, .004, 6, false),
          new THREE.MeshStandardMaterial({ color: '#645142', metalness: .65, roughness: .48 }));
        const hangerMesh = new THREE.Mesh(new THREE.TubeGeometry(shoulders, 16, .009, 6, false),
          new THREE.MeshStandardMaterial({ color: '#9d7954', roughness: .57 }));
        const garments = styles.map(([id, map, trim]) => {
          const garment = template.clone(true);
          garment.traverse(piece => {
            if (!piece.isMesh || !map) return;
            piece.material = piece.material.clone();
            if (piece.material.map) piece.material.map = map;
            else piece.material.color.set(trim);
          });
          if (id === 'hoe-0') fitHoeBurntOrange(garment);
          garment.scale.multiplyScalar(scale);
          garment.position.set(-center.x * scale, -fit.max.y * scale - .108, -center.z * scale);
          const hanger = new THREE.Group();
          hanger.add(hookMesh.clone(), hangerMesh.clone(), garment);
          return { id, hanger };
        });
        for (const [index, style] of [0, 0, 1, 1, 2, 2].entries()) {
          const { id, hanger } = garments[style];
          const z = bounds.max.z - .25 - index * .445;
          const display = entity('a-entity', {
            class: 'product-display', 'data-product': id, 'data-model-tee': id,
            position: `${railCenter.x} ${railCenter.y} ${z}`, rotation: '0 52 0',
          });
          display.setObject3D('mesh', hanger.clone(true));
          display.addEventListener('click', () => openCollection(id));
        }
        interior.traverse(part => {
          if (/^(Hanging_short_sleeve_tee|Hanger_neck|Wood_hanger_shoulder)\d*$/.test(part.name)) part.visible = false;
        });
      } catch (error) {
        console.warn('H.O.E. tee fitting assets unavailable:', error.message);
      } finally {
        teeTemplate.remove();
      }
    }, { once: true });
    teeTemplate.setAttribute('gltf-model', 'url(/production/hoe/draft-hoe-tee-burnt-orange.glb)');
  }

  function dressHoeApparelBay(interior, rack, bounds, finish) {
    const wall = interior.getObjectByName('Gallery_plaster_wall001');
    const counter = interior.getObjectByName('Cabinet_counter001');
    if (!wall || !counter) return;
    const back = new THREE.Box3().setFromObject(wall, true).min.x;
    const top = new THREE.Box3().setFromObject(counter, true).max.y;
    const midpoint = (bounds.min.z + bounds.max.z) / 2;
    const length = bounds.max.z - bounds.min.z + .10;
    const shelfY = 1.89;

    function box(name, width, height, depth, x, y, z, material) {
      const piece = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      piece.name = name;
      piece.position.set(x, y, z);
      rack.add(piece);
    }

    const clay = new THREE.MeshStandardMaterial({
      color: '#895033', roughness: .91, map: wall.material.map,
    });
    const panelHeight = shelfY + .07 - top;
    box('Burnt-umber apparel bay backing', .028, panelHeight, length,
      back - .010, top + panelHeight / 2, midpoint, clay);
    for (const fraction of [-.5, -.167, .167, .5]) {
      box('Recessed steel backing seam', .015, panelHeight, .012,
        back - .028, top + panelHeight / 2, midpoint + length * fraction, finish);
    }

    box('Oiled oak stock shelf', .43, .038, length, back - .213, shelfY, midpoint, counter.material);
    for (const fraction of [-.45, 0, .45]) {
      box('Shelf mounting bracket', .33, .063, .034,
        back - .172, shelfY - .050, midpoint + length * fraction, finish);
    }

    let folded;
    interior.traverse(piece => {
      if (!folded && piece.isMesh && /^Folded.jersey/.test(piece.name)) folded = piece;
    });
    if (!folded) return;

    const shape = folded.geometry.clone();
    shape.computeBoundingBox();
    const size = shape.boundingBox.getSize(new THREE.Vector3());
    if (!size.x || !size.y || !size.z) return;
    shape.center();
    shape.scale(.295 / size.x, .026 / size.y, .314 / size.z);
    const book = new THREE.Object3D();
    for (const [position, color] of ['#2a2629', '#541b30', '#995028'].entries()) {
      const stack = new THREE.InstancedMesh(shape,
        new THREE.MeshStandardMaterial({ color, roughness: .91 }), 3);
      stack.name = 'Folded jersey stock on upper shelf';
      for (let layer = 0; layer < 3; layer++) {
        book.position.set(back - .217, shelfY + .031 + .024 * layer,
          midpoint + (position - 1) * length * .285 + .006 * layer);
        book.rotation.y = .046 * (layer - 1);
        book.updateMatrix();
        stack.setMatrixAt(layer, book.matrix);
      }
      rack.add(stack);
    }
  }

  async function stageHoeApparelBay(interior) {
    const previous = interior.getObjectByName('0004__Mesh001');
    if (!previous) return;
    const bounds = new THREE.Box3().setFromObject(previous, true);
    const centerX = bounds.getCenter(new THREE.Vector3()).x - .09;
    const rackHeight = 1.64;
    const rackLength = bounds.max.z - bounds.min.z;
    const cabinetTop = bounds.min.y;
    function loadModel(path) {
      const element = entity('a-entity', { visible: false });
      return new Promise((resolve, reject) => {
        element.addEventListener('model-error', () => {
          element.remove();
          reject(new Error(path));
        }, { once: true });
        element.addEventListener('model-loaded', () => {
          const mesh = element.getObject3D('mesh');
          element.remove();
          if (mesh) resolve(mesh);
          else reject(new Error(path));
        }, { once: true });
        element.setAttribute('gltf-model', 'url(/production/hoe/' + path + ')');
      });
    }
    try {
      const [hoodie, basics] = await Promise.all([
        loadModel('draft-hoe-premium-hoodie-black.glb'),
        loadModel('draft-hoe-tank-and-joggers.glb'),
      ]);
      const tank = basics.getObjectByName('Tank_display');
      const joggers = basics.getObjectByName('Jogger_display');
      const ids = ['hoe-1', 'hoe-3', 'hoe-printful-462099909', 'hoe-printful-462098588'];
      if (!tank || !joggers || !ids.every(id => products.some(item => item.id === id))) return;
      const rack = new THREE.Group();
      rack.name = 'H.O.E. premium apparel display rail';
      const finish = new THREE.MeshStandardMaterial({
        color: '#3b332a', metalness: .59, roughness: .46,
      });
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, rackLength, 12), finish);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(centerX, rackHeight, (bounds.max.z + bounds.min.z) / 2);
      rack.add(rail);
      for (const z of [bounds.min.z + .06, bounds.max.z - .06]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(.032, rackHeight - cabinetTop, .032), finish);
        post.position.set(centerX, (rackHeight + cabinetTop) / 2, z);
        rack.add(post);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(.14, .018, .11), finish);
        foot.position.set(centerX, cabinetTop + .009, z);
        rack.add(foot);
      }
      dressHoeApparelBay(interior, rack, bounds, finish);
      scene.object3D.add(rack);
      const garments = [hoodie, hoodie, tank, joggers].map((model, index) => {
        const figure = model.clone(true);
        if (index === 1) {
          const recolored = new Map();
          figure.traverse(piece => {
            if (!piece.isMesh || !/^H\.O\.E\. (brushed fleece|rib knit|seam thread|flat drawcord)/.test(piece.material.name)) return;
            if (!recolored.has(piece.material)) {
              const finish = piece.material.clone();
              finish.color.set(finish.name.includes('brushed') ? '#672238' : '#52172a');
              recolored.set(piece.material, finish);
            }
            piece.material = recolored.get(piece.material);
          });
        }
        return figure;
      });
      for (const [index, figure] of garments.entries()) {
        const id = ids[index];
        const z = bounds.min.z + rackLength * (index + .5) / garments.length;
        const top = new THREE.Box3().setFromObject(figure, true).max.y;
        const display = entity('a-entity', {
          class: 'product-display', 'data-product': id, 'data-model-apparel': id,
          position: `${centerX} ${rackHeight + .020 - top} ${z}`, rotation: '0 -54 0',
        });
        display.setObject3D('mesh', figure);
        display.addEventListener('click', () => openCollection(id));
      }
      previous.visible = false;
    } catch (error) {
      console.warn('H.O.E. apparel fitting assets unavailable:', error.message);
    }
  }

  function addWorldGenFeaturedLooks(interior, addFloorContact) {
    let source;
    let floor;
    interior.traverse(part => {
      if (!part.isMesh) return;
      if (/^0006__Mesh/.test(part.name)) source = part;
      if (/^Polished.continuous.floor/.test(part.name)) floor = part;
    });

    const floorY = floor ? new THREE.Box3().setFromObject(floor, true).max.y : 0;

    function groundMannequin(figure) {
      const bounds = new THREE.Box3().setFromObject(figure, true);
      const origin = figure.getWorldPosition(new THREE.Vector3());
      origin.y += floorY - bounds.min.y;
      figure.position.copy(figure.parent.worldToLocal(origin));
      figure.updateWorldMatrix(true, false);
    }

    function hotspot(productId, bounds) {
      const p = bounds.getCenter(new THREE.Vector3());
      const d = bounds.getSize(new THREE.Vector3());
      const target = entity('a-box', {
        class: 'product-display', 'data-product': productId,
        position: `${p.x} ${p.y} ${p.z}`,
        width: Math.max(.15, d.x), height: d.y, depth: Math.max(.14, d.z),
        material: 'transparent: true; opacity: 0; depthWrite: false',
      }, scene);
      target.addEventListener('click', () => openCollection(productId));
    }

    interior.traverse(part => {
      if (part.isMesh && part.name.replace(/[^a-z]/gi, '').toLowerCase() === 'canvascapcrown') {
        const bounds = new THREE.Box3().setFromObject(part);
        if (!bounds.isEmpty()) hotspot('hoe-printful-462098587', bounds);
      }
    });

    function mannequinTargets(figure, garmentId) {
      const geometry = figure.geometry;
      geometry.computeBoundingBox();
      const position = geometry.getAttribute('position');
      const sourceIndex = geometry.getIndex();
      const minY = geometry.boundingBox.min.y;
      const height = geometry.boundingBox.max.y - minY;
      if (!(height > 0)) return;

      for (const [id, min, max] of [
        ['hoe-printful-462098587', .91, 1.01],
        [garmentId, .22, .83],
      ]) {
        const triangles = [];
        const count = sourceIndex ? sourceIndex.count : position.count;
        for (let i = 0; i + 2 < count; i += 3) {
          const a = sourceIndex ? sourceIndex.getX(i) : i;
          const b = sourceIndex ? sourceIndex.getX(i + 1) : i + 1;
          const c = sourceIndex ? sourceIndex.getX(i + 2) : i + 2;
          const y = ((position.getY(a) + position.getY(b) + position.getY(c)) / 3 - minY) / height;
          if (y >= min && y < max) triangles.push(a, b, c);
        }
        if (!triangles.length) continue;
        const surface = new THREE.BufferGeometry();
        surface.setAttribute('position', position);
        surface.setIndex(triangles);
        const mesh = new THREE.Mesh(surface, new THREE.MeshBasicMaterial({
          side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false, colorWrite: false,
        }));
        const target = entity('a-entity', { class: 'product-display', 'data-product': id,
          'data-mannequin-part': id === garmentId ? 'garment' : 'hat',
        }, scene);
        figure.updateWorldMatrix(true, false);
        target.object3D.updateWorldMatrix(true, false);
        mesh.matrix.copy(target.object3D.matrixWorld).invert().multiply(figure.matrixWorld);
        mesh.matrixAutoUpdate = false;
        target.setObject3D('mesh', mesh);
        target.addEventListener('click', () => openCollection(id));
      }
    }

    if (source) {
      groundMannequin(source);
      if (hoeFitReview) stageHoeEntranceMannequin(source, floorY, addFloorContact);
      else mannequinTargets(source, 'hoe-0');
      const image = source.material.map?.image;
      if (!hoeFitReview && image?.width && image?.height) {
        for (const { id, x, z, yaw, color } of worldGenMannequins) {
          const canvas = document.createElement('canvas');
          canvas.width = image.width; canvas.height = image.height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(image, 0, 0);
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
          for (let i = 0; i < pixels.data.length; i += 4) {
            const [r, g, b] = [pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]];
            const amount = THREE.MathUtils.clamp((r - g - 16) / 34, 0, 1)
              * THREE.MathUtils.clamp((r - b - 20) / 48, 0, 1);
            if (!amount) continue;
            const fold = THREE.MathUtils.clamp(r / 161, .48, 1.48);
            for (let c = 0; c < 3; c++) pixels.data[i + c] = THREE.MathUtils.lerp(pixels.data[i + c], color[c] * fold, amount);
          }
          ctx.putImageData(pixels, 0, 0);
          const map = new THREE.CanvasTexture(canvas);
          map.colorSpace = THREE.SRGBColorSpace;
          map.flipY = false;
          map.anisotropy = 4;
          const figure = source.clone(false);
          figure.material = source.material.clone();
          figure.material.map = map;
          figure.scale.copy(source.getWorldScale(new THREE.Vector3()));
          figure.rotation.set(0, yaw, 0);
          scene.object3D.add(figure);
          figure.position.set(x, 0, z);
          groundMannequin(figure);
          mannequinTargets(figure, id);
        }
      }
    }

    ['hoe-0', 'hoe-1', 'hoe-2', 'hoe-3'].forEach((id, i) => {
      const product = products.find(item => item.id === id);
      if (!product) return;
      const panel = entity('a-entity', {
        position: `-2.87 1.78 ${4.37 - i * 1.06}`, rotation: '0 90 0',
      }, scene);
      entity('a-box', { width: .68, height: .68, depth: .042,
        material: 'color: #24211f; roughness: .8' }, panel);
      entity('a-plane', { position: '0 0 .022', width: .62, height: .62,
        material: 'color: #d3c4b1; roughness: .92' }, panel);
      const photo = entity('a-image', { src: product.image, position: '0 0 .026', width: .56, height: .56,
        class: 'product-display', 'data-product': id, material: 'shader: flat' }, panel);
      photo.addEventListener('click', () => openCollection(id));
    });
  }

  function finishHoeFittingFloor(interior) {
    let floor;
    const lamps = [];
    const floorFixtures = [];
    interior.traverse(part => {
      if (!part.isMesh) return;
      if (/^Polished.continuous.floor/.test(part.name)) floor = part;
      if (/^Track.spotlight/.test(part.name)) lamps.push(part.getWorldPosition(new THREE.Vector3()));
      if (/^(Cabinet.carcass|0000__Mesh)/.test(part.name)) floorFixtures.push(part);
    });
    if (!floor || !lamps.length) return;

    // Project the reflection ray onto a small ceiling texture painted from the fixture positions.
    const bounds = new THREE.Box3().setFromObject(floor, true);
    const origin = new THREE.Vector2(bounds.min.x, bounds.min.z);
    const span = new THREE.Vector2(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ink = canvas.getContext('2d');
    ink.fillStyle = '#000';
    ink.fillRect(0, 0, canvas.width, canvas.height);
    const units = canvas.width;
    for (const lamp of lamps) {
      const x = (lamp.x - origin.x) * units / span.x;
      const z = (1 - (lamp.z - origin.y) / span.y) * units;
      ink.save();
      ink.translate(x, z);
      ink.scale(units / span.x, units / span.y);
      const light = ink.createRadialGradient(0, 0, 0, 0, 0, .40);
      light.addColorStop(0, 'rgba(255,255,255,0.85)');
      light.addColorStop(.37, 'rgba(255,255,255,0.44)');
      light.addColorStop(1, 'rgba(255,255,255,0)');
      ink.fillStyle = light;
      ink.fillRect(-.4, -.4, .8, .8);
      ink.restore();
    }
    const ceilingMap = new THREE.CanvasTexture(canvas);
    ceilingMap.minFilter = THREE.LinearMipmapLinearFilter;
    // Ground the fixtures with one small mask in the floor material.
    const contactCanvas = document.createElement('canvas');
    contactCanvas.width = contactCanvas.height = units;
    const contactInk = contactCanvas.getContext('2d');
    const contactMap = new THREE.CanvasTexture(contactCanvas);
    const footprints = floorFixtures.map(part => new THREE.Box3().setFromObject(part, true));
    const contactStrength = { value: .31 };
    function drawFloorContact() {
      const pixels = contactInk.createImageData(units, units);
      for (let row = 0; row < units; row++) {
        const z = origin.y + (1 - (row + .5) / units) * span.y;
        for (let column = 0; column < units; column++) {
          const x = origin.x + (column + .5) / units * span.x;
          let opacity = 0;
          for (const footprint of footprints) {
            const dx = Math.max(footprint.min.x - x, 0, x - footprint.max.x);
            const dz = Math.max(footprint.min.z - z, 0, z - footprint.max.z);
            const falloff = 1 - THREE.MathUtils.smoothstep(Math.hypot(dx, dz), 0, .21);
            opacity = Math.max(opacity, falloff);
          }
          const offset = (row * units + column) * 4;
          const shade = Math.round(255 * opacity);
          pixels.data.set([shade, shade, shade, 255], offset);
        }
      }
      contactInk.putImageData(pixels, 0, 0);
      contactMap.needsUpdate = true;
    }
    drawFloorContact();
    const material = floor.material;
    material.roughness = .56;
    material.userData.indoorReflectionIntensity = .15;
    const strength = { value: .34 };
    material.userData.hoeCeilingReflection = strength;
    material.userData.hoeFloorContact = contactStrength;
    material.onBeforeCompile = shader => {
      shader.uniforms.hoeCeilingMap = { value: ceilingMap };
      shader.uniforms.hoeContactMap = { value: contactMap };
      shader.uniforms.hoeContactStrength = contactStrength;
      shader.uniforms.hoeReflectionStrength = strength;
      shader.uniforms.hoeCeilingOrigin = { value: origin };
      shader.uniforms.hoeCeilingSpan = { value: span };
      shader.uniforms.hoeLampHeight = { value: lamps[0].y - .05 };
      shader.vertexShader = 'varying vec3 hoeFloorPoint;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nhoeFloorPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );
      shader.fragmentShader = `
        varying vec3 hoeFloorPoint;
        uniform sampler2D hoeCeilingMap;
        uniform sampler2D hoeContactMap;
        uniform float hoeContactStrength;
        uniform vec2 hoeCeilingOrigin;
        uniform vec2 hoeCeilingSpan;
        uniform float hoeLampHeight;
        uniform float hoeReflectionStrength;
      ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 eye = normalize(cameraPosition - hoeFloorPoint);
        vec3 ray = reflect(-eye, vec3(0.0, 1.0, 0.0));
        float distanceToLights = (hoeLampHeight - hoeFloorPoint.y) / max(ray.y, .07);
        vec2 reflected = (hoeFloorPoint.xz + ray.xz * distanceToLights - hoeCeilingOrigin) / hoeCeilingSpan;
        vec2 fade = smoothstep(vec2(0.0), vec2(.04), reflected) *
          (1.0 - smoothstep(vec2(.96), vec2(1.0), reflected));
        float angular = .20 + .80 * pow(1.0 - max(eye.y, 0.0), 2.0);
        float reserve = texture2D(hoeCeilingMap, reflected).r * fade.x * fade.y;
        outgoingLight += vec3(1.0, .87, .72) * reserve * angular * hoeReflectionStrength;
        vec2 contactUv = (hoeFloorPoint.xz - hoeCeilingOrigin) / hoeCeilingSpan;
        outgoingLight *= 1.0 - texture2D(hoeContactMap, contactUv).r * hoeContactStrength;
        #include <opaque_fragment>
      `);
    };
    material.needsUpdate = true;
    return base => {
      footprints.push(new THREE.Box3().setFromObject(base, true));
      drawFloorContact();
    };
  }

  function buildWorldGen() {
    const model = entity('a-entity', { position: '-.46 .89 2.29' });
    const timer = setTimeout(fallback, 18000);
    function fallback() {
      clearTimeout(timer);
      model.remove();
      if (originalWorldGen) {
        fail();
        return;
      }
      worldGen = false;
      build();
    }
    model.addEventListener('model-error', fallback, { once: true });
    model.addEventListener('model-loaded', () => {
      clearTimeout(timer);
      model.removeEventListener('model-error', fallback);
      const interior = model.getObject3D('mesh');
      if (!interior) { fallback(); return; }
      model.object3D.updateMatrixWorld(true);
      if (originalWorldGen) widenWorldGenRoom(interior);
      const hits = [];
      interior.traverse(part => {
        const id = part.userData.product_id;
        const product = id && products.find(item => item.id === id);
        if (!product) return;
        const bounds = new THREE.Box3().setFromObject(part);
        if (!bounds.isEmpty()) hits.push({ product, bounds });
      });
      if (!hits.length && !originalWorldGen) { fallback(); return; }
      for (const { product, bounds } of hits) {
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        const target = entity('a-box', {
          class: 'product-display',
          'data-product': product.id,
          position: `${center.x} ${center.y} ${center.z}`,
          width: Math.max(.08, size.x),
          height: Math.max(.10, size.y),
          depth: Math.max(.10, size.z),
          material: 'transparent: true; opacity: 0; depthWrite: false',
        }, scene);
        target.addEventListener('click', () => openCollection(product.id));
      }
      const lights = new THREE.Group();
      if (originalWorldGen) {
        textureInterior(interior, true);
        const addFloorContact = hoeFitReview ? finishHoeFittingFloor(interior) : undefined;
        addWorldGenFeaturedLooks(interior, addFloorContact);
        if (hoeFitReview) {
          stageHoeTeeBay(interior);
          stageHoeApparelBay(interior);
        }
        for (const z of [-1.6, .9, 3.4]) {
          for (const side of [-1, 1]) {
            const wash = new THREE.SpotLight('#fff0dc', hoeFitReview ? 4.2 : 7.5, 5.2, Math.PI / 5.1, .72, 2);
            wash.position.set(side * 1.05, 2.12, z);
            wash.target.position.set(side * 2.75, hoeFitReview ? .63 : .9, z - .25);
            lights.add(wash, wash.target);
          }
        }
        entity('a-entity', { light: 'type: ambient; color: #eee2d5; intensity: .32' }, scene);
        lights.add(new THREE.HemisphereLight('#faf1e8', '#77716b', .36));
        const wallSign = new THREE.Group();
        wallSign.name = 'H.O.E. right-wall plaque';
        wallSign.position.set(2.105 + worldGenWidening, 1.36, 1.23);
        wallSign.rotation.y = -Math.PI / 2;

        const backing = new THREE.Mesh(
          new THREE.BoxGeometry(1.62, .83, .036),
          new THREE.MeshStandardMaterial({ color: '#22201e', roughness: .86 })
        );
        wallSign.add(backing);
        const trim = new THREE.Mesh(
          new THREE.BoxGeometry(1.648, .858, .014),
          new THREE.MeshStandardMaterial({ color: '#76634d', roughness: .58, metalness: .27 })
        );
        trim.position.z = -.014;
        wallSign.add(trim);

        const logoMap = new THREE.TextureLoader().load('assets/showrooms/hoe-approved-logo.webp');
        logoMap.colorSpace = THREE.SRGBColorSpace;
        logoMap.anisotropy = 4;
        logoMap.repeat.set(.90, .78);
        logoMap.offset.set(.05, .11);
        const logo = new THREE.Mesh(
          new THREE.PlaneGeometry(1.01, .73),
          new THREE.MeshBasicMaterial({ map: logoMap, color: '#f3e8d8', transparent: true, alphaTest: .10, toneMapped: false })
        );
        logo.name = 'Official H.O.E. centered logo';
        logo.position.z = .019;
        wallSign.add(logo);
        lights.add(wallSign);
      } else {
        lights.add(new THREE.HemisphereLight('#fff0df', '#74675b', 1.05));
      }
      const key = new THREE.DirectionalLight('#fff3e7', originalWorldGen ? .53 : 1.3);
      key.position.set(1, 3, 5);
      lights.add(key);
      scene.object3D.add(lights);
      modeled = true;
      document.body.dataset.showroomModel = originalWorldGen ? 'worldgen-original' : 'worldgen';
      finish();
      if (originalWorldGen) status.textContent = 'Tap a cap to see hat colors. Browse products for all styles and variants.';
    }, { once: true });
    model.setAttribute('gltf-model', originalWorldGen
      ? 'assets/showrooms/hoe-worldgen-logos.glb'
      : 'assets/showrooms/hoe-worldgen-preview.glb');
  }

  function furnishWanderlustMediaLounge(interior, backdrop) {
    const playlistId = 'PL40t7vW7dTLMqFzUR1Dcp2E5i-bpPXjwm';
    // Approved public episode remains available while its playlist membership catches up.
    const featuredEpisode = ['193Riyn5FaQ', 'La Palma: What a Streetlight Leaves Dark'];
    const playlistEpisodes = [
      featuredEpisode,
      ['zH7RDXTBXgY', 'Matera Revealed: Italy’s Most Unique Destination'],
      ['4270-cWd_x4', 'The Islands That Govern Themselves — Nele Iguaibilo on San Blas'],
    ];
    const playlistLabel = document.createElement('label');
    playlistLabel.textContent = 'Video episode ';
    const playlistSelect = document.createElement('select');
    playlistSelect.replaceChildren(...playlistEpisodes.map(([id, title]) => new Option(title, id)));
    playlistLabel.append(playlistSelect);
    let playlistMembership = new Set(playlistEpisodes.slice(1).map(([id]) => id));
    let playlistLoad;
    let lastPlaylistFetch = 0;
    let playlistUsed = false;
    function refreshPodcastPlaylist() {
      if (playlistLoad || Date.now() - lastPlaylistFetch < 60_000) return playlistLoad;
      lastPlaylistFetch = Date.now();
      playlistLoad = fetch('/api/wanderlust-podcast-playlist')
        .then(response => response.ok ? response.json() : null)
        .then(data => {
          if (data?.playlistId !== playlistId || !Array.isArray(data.episodes)) return;
          const items = data.episodes.slice(0, 15).filter(item =>
            typeof item?.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(item.id) &&
            typeof item.title === 'string' && item.title.trim().length > 0);
          if (!items.length) return;
          const previous = playlistSelect.value;
          const keepSelection = playlistUsed || document.activeElement === playlistSelect;
          playlistMembership = new Set(items.map(item => item.id));
          const next = new Map([
            ...(playlistMembership.has(featuredEpisode[0]) ? [] : [featuredEpisode]),
            ...items.map(item => [item.id, item.title]),
          ]);
          // Do not change the choice under an active player if the feed rotates it out.
          if (keepSelection && previous && !next.has(previous)) {
            const previousTitle = playlistSelect.selectedOptions[0]?.textContent;
            if (previousTitle) next.set(previous, previousTitle);
          }
          playlistSelect.replaceChildren(...Array.from(next, ([id, title]) => new Option(title, id)));
          if (keepSelection && next.has(previous)) playlistSelect.value = previous;
        })
        .catch(() => { /* Keep the built-in options, or the last successful list. */ })
        .finally(() => { playlistLoad = undefined; });
      return playlistLoad;
    }
    refreshPodcastPlaylist();
    const podcast = 'https://off-the-map-6z5z0w.jellypod.com/';
    const film = 'https://ugdaqdhthleyhvsubxis.supabase.co/storage/v1/object/public/ginger-clips/ginger/widget/tenerife.mp4';
    const dialog = document.createElement('dialog');
    dialog.id = 'wanderlust-travel-lounge';
    const controlsStyle = document.createElement('style');
    controlsStyle.textContent = '#wanderlust-travel-lounge [hidden] { display: none; }';
    document.head.append(controlsStyle);

    dialog.setAttribute('aria-labelledby', 'travel-lounge-title');
    dialog.innerHTML = '<div class="dialog-heading"><h2 id="travel-lounge-title"></h2><button type="button">Close</button></div><div class="travel-player"></div><p><a target="_blank" rel="noopener noreferrer"></a></p>';
    document.body.append(dialog);
    const title = dialog.querySelector('h2');
    const host = dialog.querySelector('.travel-player');
    const link = dialog.querySelector('a');
    const defaultEpisode = {
      title: 'Tenerife with Ginger',
      source: '/assets/showrooms/wanderlust-tenerife.webm',
      link: film,
    };
    let episodes = [defaultEpisode];
    let selectedEpisode = defaultEpisode;
    let activeEpisode = defaultEpisode;
    let interacted = false;
    const episodeSelect = document.createElement('select');
    function showEpisodes() {
      episodeSelect.replaceChildren(...episodes.map((episode, index) =>
        new Option(episode.title + (index === 0 && episodes.length > 1 ? ' (Latest)' : ''), index)));
      episodeSelect.value = String(episodes.indexOf(selectedEpisode));
    }
    showEpisodes();
    fetch('/assets/showrooms/wanderlust-episodes.json')
      .then(response => response.ok ? response.json() : [])
      .then(items => {
        if (interacted || !Array.isArray(items)) return;
        const published = items.filter(item => item.title && item.source && item.link &&
          Number.isFinite(Date.parse(item.publishedAt)) && Date.parse(item.publishedAt) <= Date.now());
        if (!published.length) return;
        episodes = published.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
        selectedEpisode = episodes[0];
        showEpisodes();
      })
      .catch(() => {});
    let trigger;
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.crossOrigin = 'anonymous';
    video.src = defaultEpisode.source;
    video.style.cssText = 'display:block;width:100%;border:0;background:#171311;aspect-ratio:16/9';
    // Keep the wall player mounted independently of the dialog.
    const wallPlayer = document.createElement('div');
    wallPlayer.inert = true;
    wallPlayer.setAttribute('aria-hidden', 'true');
    wallPlayer.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    document.body.append(wallPlayer);
    wallPlayer.append(video);
    const videoTexture = new THREE.VideoTexture(video);
    videoTexture.colorSpace = THREE.SRGBColorSpace;
    let playlistPanel;
    let wallEmbed;
    let wallEmbedFrame;
    function projectWallPlayer(player, panel) {
      if (wallEmbed !== player) return;
      wallEmbedFrame = requestAnimationFrame(() => projectWallPlayer(player, panel));
      const camera = scene.camera;
      const canvas = scene.canvas;
      if (!camera || !canvas) return;
      const viewport = canvas.getBoundingClientRect();
      const { width, height } = panel.geometry.parameters;
      const corners = [
        [-width / 2, height / 2], [width / 2, height / 2],
        [width / 2, -height / 2], [-width / 2, -height / 2],
      ].map(([x, y]) => panel.localToWorld(new THREE.Vector3(x, y, 0)).project(camera));
      const [a, b, c, d] = corners.map(point => ({
        x: viewport.left + (point.x + 1) * viewport.width / 2,
        y: viewport.top + (1 - point.y) * viewport.height / 2,
      }));
      const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
      const insideLounge = cameraPosition.z < -16 && cameraPosition.z > -29 && cameraPosition.x > -2.9 && cameraPosition.x < 8.3;
      const facing = (b.x-a.x)*(d.y-a.y) - (b.y-a.y)*(d.x-a.x);
      const visible = insideLounge && facing > 1 && corners.every(point => point.z > -1 && point.z < 1)
        && Math.max(a.x,b.x,c.x,d.x) > viewport.left && Math.min(a.x,b.x,c.x,d.x) < viewport.right
        && Math.max(a.y,b.y,c.y,d.y) > viewport.top && Math.min(a.y,b.y,c.y,d.y) < viewport.bottom
        && !scene.is('vr-mode');
      player.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const dx1 = b.x-c.x, dx2 = d.x-c.x, dx3 = a.x-b.x+c.x-d.x;
      const dy1 = b.y-c.y, dy2 = d.y-c.y, dy3 = a.y-b.y+c.y-d.y;
      const determinant = dx1*dy2-dx2*dy1;
      if (Math.abs(determinant) < .001) return;
      const g = (dx3*dy2-dx2*dy3)/determinant;
      const h = (dx1*dy3-dx3*dy1)/determinant;
      player.style.clipPath = '';
      player.parentElement.style.clipPath = `inset(${viewport.top}px ${window.innerWidth-viewport.right}px ${window.innerHeight-viewport.bottom}px ${viewport.left}px)`;
      player.style.transform = `matrix3d(${(b.x-a.x+g*b.x)/640},${(b.y-a.y+g*b.y)/640},0,${g/640},${(d.x-a.x+h*d.x)/360},${(d.y-a.y+h*d.y)/360},0,${h/360},0,0,1,0,${a.x},${a.y},0,1)`;
    }
    const wallOverlay = document.createElement('div');
    wallOverlay.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1';
    document.body.append(wallOverlay);
    function playYouTubeOnWall(id, label, panel, list = '') {
      if (!panel) return;
      stopWall();
      window.VoiceNarration?.stop();
      host.replaceChildren();
      const player = document.createElement('iframe');
      player.title = label;
      player.allow = 'autoplay; encrypted-media';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.tabIndex = -1;
      player.style.cssText = 'position:absolute;top:0;left:0;width:640px;height:360px;transform-origin:0 0;border:0;pointer-events:none;visibility:hidden';
      player.src = `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1${list ? '&list='+list : ''}`;
      wallEmbed = player;
      wallEmbedPanel = panel;
      wallOverlay.append(player);
      projectWallPlayer(player, panel);
      if (dialog.open) dialog.close();
    }
    let filmPanel;
    let playingOnWall = false;
    let wallPlaybackRequest = 0;
    const actions = document.createElement('div');
    const wallButton = document.createElement('button');
    wallButton.type = 'button';
    const separateButton = document.createElement('button');
    separateButton.type = 'button';
    separateButton.textContent = 'Watch separately';
    separateButton.addEventListener('click', () => {
      stopWall();
      openMedia(selectedTravelKind || 'video', trigger);
    });
    const switchMedia = document.createElement('button');
    switchMedia.type = 'button';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    const wallFilm = document.createElement('button');
    wallFilm.type = 'button';
    wallFilm.textContent = 'Back to Tenerife monitor';
    wallFilm.addEventListener('click', () => openMedia('video', trigger));
    const travelVideos = {
      destination: ['mOa6NxC1N1M', 'What’s your dream destination?'],
      turkey: ['hMbjo6y93cg', 'November 30, 2023'],
    };
    let selectedTravelKind;
    let wallEmbedPanel;
    const nativeChoices = episodeSelect;
    const travelChoiceLabel = document.createElement('label');
    travelChoiceLabel.textContent = 'Video ';
    const travelChoice = document.createElement('select');
    travelChoiceLabel.append(travelChoice);
    function showTravelChoices() {
      travelChoice.replaceChildren(
        ...[...nativeChoices.options].map(option => new Option(option.textContent, option.value)),
        ...Object.entries(travelVideos).map(([kind, [, label]]) => new Option(label, kind)),
      );
      travelChoice.value = selectedTravelKind || nativeChoices.value;
    }
    const playTravelChoice = () => {
      if (!selectedTravelKind) {
        playOnWall();
      } else if (filmPanel && !scene.is('vr-mode')) {
        playYouTubeOnWall(...travelVideos[selectedTravelKind], filmPanel);
      } else {
        openMedia(selectedTravelKind, trigger);
      }
    };
    travelChoice.addEventListener('change', () => {
      const wasPlaying = playingOnWall || wallEmbedPanel === filmPanel;
      stopWall();
      selectedTravelKind = travelVideos[travelChoice.value] ? travelChoice.value : undefined;
      if (!selectedTravelKind) {
        nativeChoices.value = travelChoice.value;
        selectedEpisode = episodes[Number(travelChoice.value)];
      }
      openMedia('video', trigger);
      if (wasPlaying) playTravelChoice();
    });
    const playlistWall = document.createElement('button');
    playlistWall.type = 'button';
    playlistWall.textContent = 'Play selected episode on wall';
    playlistWall.addEventListener('click', () => {
      const id = playlistSelect.value;
      playYouTubeOnWall(id, playlistSelect.selectedOptions[0].textContent, playlistPanel,
        playlistMembership.has(id) ? playlistId : '');
    });
    actions.append(playlistLabel, playlistWall, travelChoiceLabel, wallButton, separateButton, switchMedia, wallFilm, status);
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;margin:.75rem 0';
    for (const select of [playlistSelect, travelChoice]) {
      select.style.cssText = 'max-width:min(100%,36ch);font:inherit;color:inherit;background:#262023;padding:.45rem';
    }
    host.before(actions);

    function stopWall() {
      wallPlaybackRequest++;
      cancelAnimationFrame(wallEmbedFrame);
      wallEmbed?.remove();
      wallEmbed = null;
      wallEmbedPanel = null;
      if (!playingOnWall) return;
      playingOnWall = false;
      video.pause();
      filmPanel.material.map = filmPanel.userData.poster;
      wallButton.textContent = 'Play on wall monitor';
    }
    function loadSelectedEpisode() {
      if (activeEpisode.source === selectedEpisode.source) return;
      activeEpisode = selectedEpisode;
      video.src = activeEpisode.source;
    }
    async function playOnWall() {
      if (!filmPanel) return;
      stopWall();
      const request = ++wallPlaybackRequest;
      window.VoiceNarration?.stop();
      host.querySelector('iframe')?.remove();
      loadSelectedEpisode();
      status.textContent = '';
      if (typeof wallPlayer.moveBefore === 'function') wallPlayer.moveBefore(video, null);
      else wallPlayer.append(video);
      playingOnWall = true;
      filmPanel.material.map = videoTexture;
      try {
        await video.play();
        if (request === wallPlaybackRequest && playingOnWall && dialog.open) dialog.close();
      } catch {
        if (request !== wallPlaybackRequest) return;
        stopWall();
        openMedia('video', trigger);
        status.textContent = 'Playback could not start. Press Play again or open the video directly.';
      }
    }
    wallButton.addEventListener('click', () => {
      if (playingOnWall || wallEmbedPanel === filmPanel) {
        stopWall();
        openMedia('video', trigger);
      } else {
        playTravelChoice();
      }
    });
    video.addEventListener('play', () => {
      if (wallEmbed) stopWall();
      host.querySelector('iframe')?.remove();
      window.VoiceNarration?.stop();
    });
    document.addEventListener('wanderlust-host-opening', () => {
      stopWall();
      video.pause();
      host.querySelector('iframe')?.remove();
      if (dialog.open) dialog.close();
    });
    video.addEventListener('ended', stopWall);
    video.addEventListener('error', () => {
      stopWall();
      status.textContent = 'The showroom video is unavailable. Open the video directly to watch.';
    });
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (!playingOnWall) {
        video.pause();
        wallPlayer.append(video);
      }
      host.replaceChildren();
      if (!document.querySelector('.showroom-host-dialog[open]')) trigger?.focus();
    });
    playlistSelect.addEventListener('change', () => openMedia('playlist', trigger));
    function openMedia(kind, opener) {
      interacted = true;
      window.VoiceNarration?.stop();
      trigger = opener;
      const isPodcast = kind === 'podcast';
      const isPlaylist = kind === 'playlist';
      if (isPlaylist) {
        playlistUsed = true;
        refreshPodcastPlaylist();
      }
      const isWallFilm = kind === 'video';
      const travelVideo = travelVideos[kind];
      travelChoiceLabel.hidden = !isWallFilm;
      if (isWallFilm) showTravelChoices();
      title.textContent = isPodcast ? 'Off the Map · Audio' : isPlaylist ? 'Dallasite on Tour · Video episodes' : travelVideo ? travelVideo[1] : selectedEpisode.title;
      playlistLabel.hidden = !isPlaylist;

      const playlistVideo = playlistSelect.value;
      const playlistList = playlistMembership.has(playlistVideo) ? playlistId : '';
      const playlistLink = `https://www.youtube.com/watch?v=${playlistVideo}${playlistList ? `&list=${playlistList}` : ''}`;
      const rightWallPlaying = playingOnWall || Boolean(wallEmbedPanel && wallEmbedPanel === filmPanel);
      separateButton.hidden = !isWallFilm || (!rightWallPlaying && !selectedTravelKind);
      if (isWallFilm && !selectedTravelKind) loadSelectedEpisode();
      status.textContent = '';
      wallButton.hidden = !isWallFilm || !filmPanel;
      playlistWall.hidden = !isPlaylist || !playlistPanel || scene.is('vr-mode');
      wallButton.textContent = rightWallPlaying ? 'Stop wall monitor' : 'Play on wall monitor';
      switchMedia.hidden = isWallFilm || Boolean(travelVideo);
      switchMedia.textContent = isPodcast ? 'Watch video episodes' : isPlaylist ? 'Listen to the audio podcast' : 'Watch video episodes';
      switchMedia.onclick = () => openMedia(isPlaylist ? 'podcast' : 'playlist', opener);
      wallFilm.hidden = !travelVideo;
      if (!isWallFilm) {
        host.querySelector('iframe')?.remove();
        stopWall();
        video.pause();
        wallPlayer.append(video);
        const player = document.createElement('iframe');
        player.style.cssText = video.style.cssText;
        player.title = isPodcast ? 'Off the Map podcast player' : travelVideo ? travelVideo[1] : 'Dallasite on Tour video playlist';
        if (!isPodcast) {
          player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
          player.allowFullscreen = true;
          player.referrerPolicy = 'strict-origin-when-cross-origin';
        }
        player.src = isPodcast ? podcast + 'embed?theme=slate'
          : travelVideo ? `https://www.youtube.com/embed/${travelVideo[0]}?autoplay=1&playsinline=1`
          : `https://www.youtube.com/embed/${playlistVideo}?autoplay=1&playsinline=1${playlistList ? `&list=${playlistList}` : ''}`;
        host.replaceChildren(player);
      } else {
        if (video.error) status.textContent = 'The showroom video is unavailable. Open the video directly to watch.';
        if (rightWallPlaying) {
          const note = document.createElement('p');
          note.textContent = 'Playing on the wall monitor.';
          host.replaceChildren(note);
          wallButton.textContent = 'Stop wall monitor';
        } else if (selectedTravelKind) {
          host.replaceChildren();
        } else {
          host.replaceChildren(video);
        }
      }
      const selectedTravel = travelVideos[selectedTravelKind];
      const linkVideo = travelVideo || (isWallFilm && selectedTravel);
      link.href = isPodcast ? podcast : isPlaylist ? playlistLink : linkVideo ? `https://www.youtube.com/watch?v=${linkVideo[0]}` : selectedEpisode.link;
      link.textContent = isPodcast ? 'Open the podcast website' : isPlaylist ? (playlistList ? 'Open playlist on YouTube' : 'Watch on YouTube') : linkVideo ? 'Open video on YouTube' : 'Open the video directly';
      if (!dialog.open) dialog.showModal();
    }
    const nav = document.getElementById('wanderlust-travel-room-link');
    nav?.addEventListener('click', () => openMedia('playlist', nav));

    const walnut = new THREE.MeshStandardMaterial({color:'#66482e',roughness:.71});
    const slate = new THREE.MeshStandardMaterial({color:'#252321',roughness:.47,metalness:.36});
    const linen = new THREE.MeshStandardMaterial({color:'#9b856c',roughness:.94});
    const consoleFace = new THREE.MeshStandardMaterial({
      map: new THREE.TextureLoader().load('/assets/showrooms/materials/wood-diff.jpg'),
      color:'#9e7653',roughness:.66,
    });
    consoleFace.map.colorSpace = THREE.SRGBColorSpace;
    const ray = new THREE.Raycaster();
    function box(root, name, size, position, material) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.name = name;
      mesh.position.set(...position);
      root.add(mesh);
      return mesh;
    }
    for (const [kind, side, heading, subtitle] of [
      ['playlist',-1,'DALLASITE ON TOUR','WATCH VIDEO EPISODES'],
      ['video',1,'TENERIFE WITH GINGER','WATCH THE TRAVEL FILM'],
    ]) {
      const z = -23.55;
      const direction = new THREE.Vector3(side,0,0);
      ray.set(new THREE.Vector3(.2,1.75,z),direction);
      const hit = ray.intersectObject(interior, true).find(result => {
        if (!result.face || !/limewash|limestone plaster/i.test(result.object.material?.name || '')) return false;
        const normal = result.face.normal.clone().transformDirection(result.object.matrixWorld);
        return normal.dot(direction) < -.88;
      });
      if (!hit) continue;
      const inward = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      inward.y = 0;
      inward.normalize();
      const mount = hit.point.clone().setY(0);
      const local = mount.sub(new THREE.Vector3(...worldGenOffset.split(' ').map(Number)));
      const yaw = THREE.MathUtils.radToDeg(Math.atan2(inward.x, inward.z));
      const bay = entity('a-entity', {
        class: 'travel-fixture', position: local.toArray().join(' '), rotation: `0 ${yaw} 0`,
      }, backdrop);
      const canvas=document.createElement('canvas');
      canvas.width=1024;canvas.height=576;
      const ctx=canvas.getContext('2d');
      const fade=ctx.createLinearGradient(0,0,1024,576);
      fade.addColorStop(0,kind==='playlist'?'#282d23':'#674938');
      fade.addColorStop(1,'#141a18');
      ctx.fillStyle=fade;ctx.fillRect(0,0,1024,576);
      ctx.strokeStyle='#c1a577';ctx.lineWidth=2;ctx.strokeRect(26,26,972,524);
      ctx.fillStyle='#efe6d5'; ctx.textAlign='center';
      ctx.font='25px sans-serif';ctx.fillText('DALLASITE ON TOUR',512,151);
      ctx.font='bold 64px Georgia';ctx.fillText(heading,512,292,880);
      ctx.font='26px sans-serif';ctx.fillText(subtitle,512,396);
      const texture=new THREE.CanvasTexture(canvas);
      texture.colorSpace=THREE.SRGBColorSpace;
      const screen=entity('a-entity',{class:'product-display',position:'0 1.75 .055'},bay);
      const monitor=new THREE.Group();
      monitor.name='Wanderlust '+kind+' monitor';
      box(monitor,'Powder-coated monitor chassis',[2.33,1.34,.080],[0,0,0],slate);
      const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.23,1.255),
        new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
      panel.position.z=.044;
      if (kind === 'video') {
        filmPanel = panel;
        filmPanel.userData.poster = texture;
      }
      if (kind === 'playlist') playlistPanel = panel;
      monitor.add(panel);
      screen.setObject3D('mesh',monitor);
      screen.addEventListener('click', () => {
        if (kind === 'playlist' && wallEmbed) stopWall();
        openMedia(kind, nav);
      });

      const fixtures=new THREE.Group();
      fixtures.name='Wanderlust '+kind+' lounge furniture';
      box(fixtures,'Walnut media cabinet',[2.55,.51,.49],[0,.35,.27],consoleFace);
      box(fixtures,'Walnut cabinet top',[2.64,.045,.53],[0,.625,.28],walnut);
      for(const x of [-.97,.97]) box(fixtures,'Recessed base leg',[.12,.15,.28],[x,.086,.27],slate);
      for(const x of [-.82,0,.82]) {
        box(fixtures,'Cabinet door seam',[.009,.42,.015],[x,.35,.522],slate);
      }
      if(kind==='playlist') {
        box(fixtures,'Upholstered travel bench cushion',[1.49,.14,.52],[0,.44,1.35],linen);
        box(fixtures,'Upholstered travel bench back',[1.49,.38,.09],[0,.67,1.62],linen);
        for(const x of [-.57,.57]) {
          box(fixtures,'Walnut bench base support',[.061,.37,.45],[x,.19,1.35],walnut);
        }
      }
      bay.setObject3D('mesh',fixtures);
    }
  }

  function furnishWanderlustRugs(interior) {
    const ray = new THREE.Raycaster();
    const loader = new THREE.TextureLoader();
    const weave = document.createElement('canvas');
    weave.width = weave.height = 96;
    const context = weave.getContext('2d');
    const pixels = context.createImageData(96, 96);
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
      const row = Math.floor(y / 6);
      const knot = Math.cos((x + row % 2 * 3) * Math.PI / 3) * Math.sin(y * Math.PI / 6) ** 2;
      const value = 128 + knot * 38 + 9 * Math.sin((x + y) * Math.PI / 8);
      pixels.data.set([value, value, value, 255], (y * 96 + x) * 4);
    }
    context.putImageData(pixels, 0, 0);
    const pile = new THREE.CanvasTexture(weave);
    pile.wrapS = pile.wrapT = THREE.RepeatWrapping;
    pile.anisotropy = 4;
    for (const [name, center, z, width, length, photo, edge] of [
      // The Met Open Access collection objects 447540, 456977 and 453277.
      ['Konya gallery runner', .46, -7.3, 2.08, 5.55, 'wanderlust-konya-carpet.webp', '#614338'],
      ['Central Anatolian passage runner', 1.55, -15.23, 2.23, 3.48, 'wanderlust-central-anatolian-runner.webp', '#57442f'],
      ['Anatolian lounge carpet', 2.655, -23.15, 2.95, 5.72, 'wanderlust-anatolian-carpet.webp', '#4c3931'],
    ]) {
      // Derive the long edge from the local walls, independently of the rugs in other rooms.
      const wallNormals = [-1, 1].flatMap(side => {
        ray.set(new THREE.Vector3(center, 1.75, z), new THREE.Vector3(side, 0, 0));
        for (const hit of ray.intersectObject(interior, true)) {
          if (!hit.face || !/limewash|limestone plaster/i.test(hit.object.material?.name || '')) continue;
          const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
          if (normal.x * side < -.97) return [normal.multiplyScalar(-side)];
        }
        return [];
      });
      const across = wallNormals.reduce((vector, normal) => vector.add(normal), new THREE.Vector3());
      const yaw = across.lengthSq() > .001 ? Math.atan2(-across.z, across.x) : 0;
      ray.set(new THREE.Vector3(center, .25, z), new THREE.Vector3(0, -1, 0));
      const floor = ray.intersectObject(interior, true).find(hit => hit.point.y < .12);
      if (!floor) continue;
      const textile = loader.load('/assets/showrooms/' + photo);
      textile.colorSpace = THREE.SRGBColorSpace;
      textile.anisotropy = 8;
      const bump = pile.clone();
      bump.repeat.set(width * 19, length * 19);
      bump.needsUpdate = true;

      const rug = new THREE.Group();
      rug.name = name;
      rug.position.set(center, floor.point.y, z);
      rug.rotation.y = yaw;
      const binding = new THREE.Mesh(new THREE.BoxGeometry(width, .008, length),
        new THREE.MeshStandardMaterial({ color: edge, roughness: 1 }));
      binding.position.y = .004;
      binding.receiveShadow = true;
      binding.castShadow = true;
      rug.add(binding);
      const surface = new THREE.Mesh(new THREE.PlaneGeometry(width, length),
        new THREE.MeshStandardMaterial({ map: textile, bumpMap: bump, bumpScale: .0018, roughness: .97 }));
      surface.position.y = .0085;
      surface.rotation.x = -Math.PI / 2;
      surface.receiveShadow = true;
      rug.add(surface);
      scene.object3D.add(rug);
    }
  }

  function furnishWanderlustTravel(interior, backdrop) {
    const group = new THREE.Group();
    group.name = 'Wanderlust travel gallery';
    scene.object3D.add(group);
    const atlas = new THREE.TextureLoader().load('/assets/showrooms/wanderlust-travel-gallery.webp');
    atlas.colorSpace = THREE.SRGBColorSpace;
    const art = new THREE.MeshBasicMaterial({ map: atlas, toneMapped: false });
    const finish = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const oak = finish('#624c35', .62);
    const brass = finish('#9c7d52', .39, .58);
    const leather = finish('#50392c', .76);
    const rubber = finish('#25221f', .95);
    function piece(parent,name,geometry,material,x,y,z) {
      const result = new THREE.Mesh(geometry,material);
      result.name = name;
      result.position.set(x,y,z);
      parent.add(result);
      return result;
    }
    function box(parent,name,w,h,d,x,y,z,material) {
      return piece(parent,name,new THREE.BoxGeometry(w,h,d),material,x,y,z);
    }
    const ray = new THREE.Raycaster();
    for (const [index,z] of [-.9,-12.1,-20.4].entries()) {
      ray.set(new THREE.Vector3(.1,1.76,z),new THREE.Vector3(-1,0,0));
      const hit = ray.intersectObject(interior,true).find(result =>
        /limewash|limestone plaster/i.test(result.object.material?.name || ''));
      if (!hit || hit.distance > 6) continue;
      const frame = new THREE.Group();
      frame.name = 'Framed Wanderlust travel print ' + (index + 1);
      const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      normal.y = 0;
      normal.normalize();
      if (normal.dot(ray.ray.direction) > 0) normal.negate();
      frame.position.copy(hit.point).addScaledVector(normal,.025);
      frame.rotation.y = Math.atan2(normal.x,normal.z);
      group.add(frame);
      box(frame,'Oiled oak frame',.66,1.34,.044,0,0,0,oak);
      const print = new THREE.PlaneGeometry(.61,1.29);
      const uv = print.getAttribute('uv');
      for (let i=0;i<uv.count;i++) uv.setX(i,(index+.008+.984*uv.getX(i))/3);
      piece(frame,'Full-bleed travel print',print,art,0,0,.024);
    }
    const worldArt = new THREE.TextureLoader().load('/assets/showrooms/wanderlust-world-art.webp');
    worldArt.colorSpace = THREE.SRGBColorSpace;
    worldArt.anisotropy = 8;
    const galleryPaper = new THREE.MeshStandardMaterial({ map: worldArt, roughness: .88 });
    const mountBoard = finish('#e3d3b6', .91);
    const porcelain = finish('#e4e0ce', .35);
    const indigo = finish('#233d59', .52);
    const clay = finish('#a65b3c', .86);
    const copper = finish('#98633f', .43, .58);
    const shelfWood = new THREE.MeshStandardMaterial({
      map: new THREE.TextureLoader().load('/assets/showrooms/materials/wood-diff.jpg'),
      color: '#b89267', roughness: .73,
    });
    shelfWood.map.colorSpace = THREE.SRGBColorSpace;

    function displayObject(parent, name, outline, material, x, height, depth) {
      const curve = outline.map(([radius, y]) => new THREE.Vector2(radius, y));
      const object = piece(parent, name, new THREE.LatheGeometry(curve, 32), material, x, height, depth);
      object.castShadow = true;
      object.receiveShadow = true;
      return object;
    }

    // The Met Open Access collection objects 57007, 382200 and 10481.
    for (const [index, side, z, titleText, credit] of [
      [0, -1, -16.8, 'Red Fuji', 'JAPAN · KATSUSHIKA HOKUSAI'],
      [1, 1, -20.1, 'The Temple at Dendur, Nubia', 'EGYPT · DAVID ROBERTS'],
      [2, 1, -26.45, 'Heart of the Andes', 'ECUADOR · FREDERIC EDWIN CHURCH'],
    ]) {
      ray.set(new THREE.Vector3(.2, 1.78, z), new THREE.Vector3(side, 0, 0));
      const surface = ray.intersectObject(interior, true).find(hit => hit.face &&
        /limewash|limestone plaster/i.test(hit.object.material?.name || '') &&
        hit.face.normal.clone().transformDirection(hit.object.matrixWorld).x * side < -.88);
      if (!surface) continue;
      const inward = surface.face.normal.clone().transformDirection(surface.object.matrixWorld);
      inward.y = 0;
      inward.normalize();
      const display = new THREE.Group();
      display.name = 'World travel gallery — ' + titleText;
      display.position.copy(surface.point).addScaledVector(inward, .027);
      display.rotation.y = Math.atan2(inward.x, inward.z);
      group.add(display);

      box(display, 'Dark oak gallery frame', 1.56, 1.055, .052, 0, 0, 0, oak);
      box(display, 'Linen mat', 1.455, .951, .008, 0, 0, .029, mountBoard);
      const print = new THREE.PlaneGeometry(1.34, .82);
      const uv = print.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setX(i, (index + .002 + .996 * uv.getX(i)) / 3);
      piece(display, titleText, print, galleryPaper, 0, 0, .034).receiveShadow = true;

      const label = document.createElement('canvas');
      label.width = 512;
      label.height = 96;
      const ctx = label.getContext('2d');
      ctx.fillStyle = '#31271f';
      ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = '#faebd3';
      ctx.textAlign = 'center';
      ctx.font = '27px Georgia';
      ctx.fillText(titleText, 256, 39, 472);
      ctx.font = '16px sans-serif';
      ctx.fillText(credit, 256, 68, 470);
      const labelMap = new THREE.CanvasTexture(label);
      labelMap.colorSpace = THREE.SRGBColorSpace;
      piece(display, 'Artwork caption', new THREE.PlaneGeometry(.76, .142),
        new THREE.MeshBasicMaterial({ map: labelMap }), 0, -.62, .022);

      const shelf = box(display, 'Oak souvenir ledge', 1.48, .056, .28, 0, -.91, .13, shelfWood);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      for (const x of [-.54, .54]) {
        box(display, 'Recessed shelf bracket', .038, .105, .13, x, -.973, .08, brass);
      }
      const top = -.882;
      if (index === 0) {
        displayObject(display, 'Glazed porcelain bottle', [[0,0],[.055,0],[.072,.075],[.061,.132],[.025,.168],[.024,.22],[.033,.224],[.027,.239],[.018,.239],[.019,.194]], porcelain, -.36, top, .14);
        displayObject(display, 'Indigo tea bowl', [[0,0],[.052,0],[.073,.022],[.093,.062],[.096,.075],[.087,.078],[.084,.062],[.06,.025],[0,.02]], indigo, .08, top, .15);
      } else if (index === 1) {
        displayObject(display, 'Unglazed clay vessel', [[0,0],[.049,0],[.086,.072],[.091,.139],[.055,.19],[.04,.23],[.051,.245],[.045,.255],[.032,.255],[.031,.22]], clay, -.29, top, .14);
        displayObject(display, 'Hammered copper bowl', [[0,0],[.042,0],[.076,.023],[.102,.067],[.103,.078],[.096,.078],[.094,.066],[.069,.026],[0,.019]], copper, .23, top, .15);
      } else {
        for (const [x, h, color] of [[-.35,.05,leather],[-.33,.038,oak],[-.37,.028,indigo]]) {
          const y = top + (h === .05 ? .025 : h === .038 ? .069 : .102);
          box(display, 'Travel sketchbook', .28, h, .18, x, y, .143, color).castShadow = true;
        }
        displayObject(display, 'Hand-thrown terracotta jar', [[0,0],[.056,0],[.078,.034],[.085,.11],[.067,.162],[.038,.169],[.031,.19],[.028,.187],[.026,.156]], clay, .28, top, .14);
      }

      // Include the projecting shelf in movement collision without blocking the aisle.
      const collision = display.clone(false);
      collision.position.sub(new THREE.Vector3(...worldGenOffset.split(' ').map(Number)));
      const fixture = entity('a-entity', { class: 'travel-fixture' }, backdrop);
      fixture.setObject3D('mesh', collision);
      collision.add(shelf);
    }
    function wallDisplay(name, depth, height) {
      ray.set(new THREE.Vector3(.2, height, depth), new THREE.Vector3(-1, 0, 0));
      const hit = ray.intersectObject(interior, true).find(result => result.face &&
        /limewash|limestone plaster/i.test(result.object.material?.name || '') &&
        result.face.normal.clone().transformDirection(result.object.matrixWorld).x > .88);
      if (!hit) return null;
      const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      normal.y = 0;
      normal.normalize();
      const display = new THREE.Group();
      display.name = name;
      display.position.copy(hit.point).addScaledVector(normal, .03);
      display.rotation.y = Math.atan2(normal.x, normal.z);
      group.add(display);
      return display;
    }

    // Public-domain Natural Earth land shapes; destination markers are positioned by latitude and longitude.
    const map = new THREE.TextureLoader().load('/assets/showrooms/wanderlust-pinned-world.webp');
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const mapDisplay = wallDisplay('Pinned world travel map', -5.15, 2.12);
    if (mapDisplay) {
      box(mapDisplay, 'Oiled oak map frame', 2.68, 1.45, .058, 0, 0, 0, oak);
      const chart = piece(mapDisplay, 'World map and ten destination pins', new THREE.PlaneGeometry(2.57, 1.37),
        new THREE.MeshStandardMaterial({ map, roughness: .88 }), 0, 0, .031);
      chart.receiveShadow = true;
      const ledge = box(mapDisplay, 'Map wall souvenir shelf', 1.58, .055, .23, 0, -.99, .107, shelfWood);
      ledge.castShadow = true;
      ledge.receiveShadow = true;
      displayObject(mapDisplay, 'Glazed blue travel cup',
        [[0,0],[.045,0],[.049,.029],[.067,.12],[.062,.123],[.055,.112],[.042,.016],[0,.016]],
        indigo, -.42, -.962, .12);
      displayObject(mapDisplay, 'Clay keepsake pot',
        [[0,0],[.042,0],[.063,.045],[.064,.091],[.045,.13],[.052,.141],[.044,.147],[.037,.137],[.034,.112]],
        clay, .28, -.962, .12);
      const compass = piece(mapDisplay, 'Brass pocket compass', new THREE.CylinderGeometry(.065,.065,.016,32),
        brass, -.05, -.952, .145);
      compass.castShadow = true;
    }

    const clock = wallDisplay('Tenerife globe clock', -10.85, 2.24);
    if (clock) {
      const ring = piece(clock, 'Brushed brass clock body', new THREE.CylinderGeometry(.48,.48,.073,64), brass, 0, 0, 0);
      ring.rotation.x = Math.PI / 2;
      const dial = document.createElement('canvas');
      dial.width = dial.height = 512;
      const ctx = dial.getContext('2d');
      const clockTexture = new THREE.CanvasTexture(dial);
      clockTexture.colorSpace = THREE.SRGBColorSpace;
      const circle = piece(clock, 'Tenerife clock face', new THREE.CircleGeometry(.448,64),
        new THREE.MeshStandardMaterial({ map: clockTexture, roughness: .72 }), 0, 0, .038);
      circle.receiveShadow = true;
      const localTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Atlantic/Canary', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      function updateClock() {
        const [h, m] = localTime.format(new Date()).split(':').map(Number);
        ctx.fillStyle = '#283b3c';
        ctx.fillRect(0, 0, 512, 512);
        ctx.save();
        ctx.beginPath();
        ctx.arc(256, 256, 149, 0, 2*Math.PI);
        ctx.clip();
        if (map.image?.naturalWidth) {
          ctx.globalAlpha = .38;
          ctx.drawImage(map.image, 55, 75, 1100, 567, 103, 105, 306, 302);
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = '#9b9f82';
        for (const width of [53, 105, 149]) {
          ctx.beginPath(); ctx.ellipse(256, 256, width, 149, 0, 0, 2*Math.PI); ctx.stroke();
        }
        for (const height of [53, 105]) {
          ctx.beginPath(); ctx.ellipse(256, 256, 149, height, 0, 0, 2*Math.PI); ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = '#f4dfae';
        ctx.textAlign = 'center';
        ctx.font = '22px Georgia';
        ctx.fillText('TENERIFE', 256, 424);
        function hand(angle, inner, outer, thickness) {
          ctx.beginPath();
          ctx.lineWidth = thickness;
          ctx.strokeStyle = '#f4dfae';
          ctx.moveTo(256 + Math.sin(angle)*inner, 256 - Math.cos(angle)*inner);
          ctx.lineTo(256 + Math.sin(angle)*outer, 256 - Math.cos(angle)*outer);
          ctx.stroke();
        }
        for (let hour = 0; hour < 12; hour++) hand(hour*Math.PI/6, 207, 225, hour % 3 ? 3 : 7);
        hand((h + m/60)*Math.PI/6, -20, 98, 9);
        hand(m*Math.PI/30, -23, 156, 5);
        ctx.beginPath(); ctx.arc(256, 256, 8, 0, 2*Math.PI); ctx.fill();
        clockTexture.needsUpdate = true;
      }
      updateClock();
      const timer = setInterval(updateClock, 15000);
      window.addEventListener('pagehide', event => { if (!event.persisted) clearInterval(timer); });
    }
    const rearDepth = -26.7;
    ray.set(new THREE.Vector3(.1,1.3,rearDepth),new THREE.Vector3(-1,0,0));
    const wall = ray.intersectObject(interior,true).find(result =>
      /limewash|limestone plaster/i.test(result.object.material?.name || ''));
    const placement = new THREE.Vector3(wall ? wall.point.x + .82 : -1.65,0,rearDepth);
    placement.sub(new THREE.Vector3(...worldGenOffset.split(' ').map(Number)));
    const luggage = entity('a-entity',{class:'travel-fixture',
      position: `${placement.x} ${placement.y} ${placement.z}`},backdrop);
    function caseShell(parent,w,h,d,material) {
      const profile = new THREE.Shape();
      profile.moveTo(-w/2,-h/2);profile.lineTo(w/2,-h/2);
      profile.lineTo(w/2,h/2);profile.lineTo(-w/2,h/2);profile.closePath();
      const mesh = piece(parent,'Rounded luggage shell',new THREE.ExtrudeGeometry(profile,{
        depth:d,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:4,steps:1,
      }),material,0,h/2+.065,-d/2);
      return mesh;
    }
    const champagne=finish('#b29a77',.44,.2);
    for(const [x,w,h,d,yaw,material] of [[-.35,.42,.67,.24,.17,champagne],[.24,.32,.49,.20,-.26,leather]]) {
      const stand = new THREE.Group();
      stand.name='Travel carry-on case';
      stand.position.x=x;
      stand.rotation.y=yaw;
      luggage.object3D.add(stand);
      caseShell(stand,w,h,d,material);
      for(const side of [-1,1]) {
        for(const z of [-.074,.074]) {
          const wheel=piece(stand,'Spinner wheel',new THREE.CylinderGeometry(.036,.036,.023,16),rubber,side*w*.36,.039,z);
          wheel.rotation.z=Math.PI/2;
        }
        box(stand,'Leather luggage handle mount',.025,.052,.026,side*.075,h+.094,0,leather);
        box(stand,'Brass corner fastener',.032,.04,.018,side*w*.41,h+.037,d/2+.026,brass);
      }
      box(stand,'Luggage handle grip',.17,.022,.03,0,h+.121,0,leather);
      if(material===champagne) for(let n=-3;n<=3;n++) {
        const rib=piece(stand,'Pressed shell rib',new THREE.CylinderGeometry(.006,.006,h-.105,8),champagne,n*.045,h/2+.064,d/2+.028);
        rib.rotation.y=0;
      }
    }
  }

  function build() {
    if (worldGen) { buildWorldGen(); return; }
    if (brandId !== 'wanderlust') return buildApproved();
    const room = entity('a-entity', { position: worldGenOffset });
    const model = entity('a-entity', {
      shadow: 'cast: true; receive: true',
    }, room);
    const deadline = setTimeout(fallback, 20000);
    function fallback() {
      clearTimeout(deadline);
      room.remove();
      buildApproved();
    }
    model.addEventListener('model-error', fallback, { once: true });
    model.addEventListener('model-loaded', () => {
      clearTimeout(deadline);
      model.removeEventListener('model-error', fallback);
      const interior = model.getObject3D('mesh');
      worldGenRoom = room;
      const backdrop = entity('a-entity', { position: worldGenOffset });
      backdrop.innerHTML = "    <a-entity light=\"type: hemisphere; color: #fff6e8; groundColor: #a29886; intensity: 0.80\"></a-entity>\n    <a-entity id=\"sun-target\" position=\"0 0 -7\"></a-entity>\n    <a-entity light=\"type: directional; color: #fff4e6; intensity: 1.05; target: #sun-target;\n      castShadow: true; shadowMapWidth: 2048; shadowMapHeight: 2048;\n      shadowCameraLeft: -22; shadowCameraRight: 22;\n      shadowCameraTop: 21; shadowCameraBottom: -21;\n      shadowCameraNear: 0.5; shadowCameraFar: 48; shadowNormalBias: 0.055; shadowBias: -0.00015\"\n      position=\"19 9 2\"></a-entity>\n    <a-entity position=\"-3.68 1.28 7.24\" rotation=\"0 86.7 0\">\n      <a-box width=\"1.12\" height=\"0.04\" depth=\"0.055\" material=\"color: #30231a; metalness: 0.6; roughness: 0.38\"></a-box>\n      <a-box position=\"0 -0.023 0\" width=\"1.05\" height=\"0.008\" depth=\"0.035\"\n        material=\"shader: flat; color: #ffe2af\"></a-box>\n    </a-entity>\n    <a-entity id=\"poster-light-target\" position=\"-3.91 0.31 7.26\"></a-entity>\n    <a-entity position=\"-3.57 1.28 7.24\"\n      light=\"type: spot; color: #ffdda9; intensity: 1.8; distance: 2.5; decay: 2; angle: 52; penumbra: 0.85; target: #poster-light-target\"></a-entity>\n    <a-entity id=\"left-display\" position=\"-3.62 -0.05 4.16\"></a-entity>\n    <a-entity id=\"right-display\" position=\"2.54 -0.05 2.36\"></a-entity>\n    <a-entity light=\"type: spot; color: #fff0dc; intensity: 5.5; distance: 5; decay: 2;\n      angle: 34; penumbra: 0.75; target: #left-display\" position=\"-2.7 2.64 4.9\"></a-entity>\n    <a-entity light=\"type: spot; color: #fff0dc; intensity: 5.5; distance: 5; decay: 2;\n      angle: 34; penumbra: 0.75; target: #right-display\" position=\"1.75 2.64 3.2\"></a-entity>\n    <a-plane rotation=\"-90 0 0\" position=\"0 -1.23 -9\" width=\"75\" height=\"75\"\n      material=\"color: #77706a; roughness: 1; metalness: 0\" shadow=\"receive: true\"></a-plane>\n    <a-box class=\"display-riser\" position=\"-3.62 -1.065 4.16\" width=\"1.35\" height=\"0.11\" depth=\"1.55\" rotation=\"0 38 0\" material=\"src: url(assets/showrooms/materials/wood-diff.jpg); color: #c6a37f; roughness: 0.63\" shadow=\"cast: true; receive: true\"></a-box>\n    <a-box class=\"display-riser\" position=\"-2.55 -1.065 -1.53\" width=\"1.06\" height=\"0.11\" depth=\"1.22\" rotation=\"0 21 0\" material=\"src: url(assets/showrooms/materials/wood-diff.jpg); color: #c6a37f; roughness: 0.63\" shadow=\"cast: true; receive: true\"></a-box>\n    <a-box class=\"display-riser\" position=\"2.49 -1.065 -3.05\" width=\"1.18\" height=\"0.11\" depth=\"1.27\" rotation=\"0 -34 0\" material=\"src: url(assets/showrooms/materials/wood-diff.jpg); color: #c6a37f; roughness: 0.63\" shadow=\"cast: true; receive: true\"></a-box>\n    <a-box class=\"display-riser\" position=\"2.54 -1.065 2.36\" width=\"1.1\" height=\"0.11\" depth=\"1.24\" rotation=\"0 -51 0\" material=\"src: url(assets/showrooms/materials/wood-diff.jpg); color: #c6a37f; roughness: 0.63\" shadow=\"cast: true; receive: true\"></a-box>\n";
    const loader = new THREE.TextureLoader();
    function loadSurface(name, colorSpace = THREE.NoColorSpace) {
      const texture = loader.load('assets/showrooms/materials/' + name + '.jpg', (loaded) => {
        if (name !== 'plaster-diff') return;
        const canvas = document.createElement('canvas');
        canvas.width = loaded.image.width;
        canvas.height = loaded.image.height;
        const context = canvas.getContext('2d');
        context.drawImage(loaded.image, 0, 0);
        context.fillStyle = 'rgba(255, 246, 232, 0.53)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        loaded.image = canvas;
        loaded.needsUpdate = true;
      });
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.colorSpace = colorSpace;
      texture.anisotropy = 8;
      return texture;
    }
    const plaster = loadSurface('plaster-diff', THREE.SRGBColorSpace);
    const plasterNormal = loadSurface('plaster-nor_gl');
    const plasterRoughness = loadSurface('plaster-rough');
    const position = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const normalMatrix = new THREE.Matrix3();

    function finishPlaster(mesh) {
      const geometry = mesh.geometry.clone();
      const vertices = geometry.attributes.position;
      const normals = geometry.attributes.normal;
      const uv = new Float32Array(vertices.count * 2);
      normalMatrix.getNormalMatrix(mesh.matrixWorld);
      for (let index = 0; index < vertices.count; index++) {
        position.fromBufferAttribute(vertices, index).applyMatrix4(mesh.matrixWorld);
        normal.fromBufferAttribute(normals, index).applyMatrix3(normalMatrix);
        uv[index * 2] = (Math.abs(normal.x) > Math.abs(normal.z) ? position.z : position.x) / 2.4;
        uv[index * 2 + 1] = (Math.abs(normal.y) > 0.65 ? position.z : position.y) / 2.4;
      }
      geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      mesh.geometry = geometry;
      const material = mesh.material.clone();
      material.map = plaster;
      material.normalMap = plasterNormal;
      material.normalScale.set(0.23, 0.23);
      material.roughnessMap = plasterRoughness;
      material.roughness = 0.9;
      mesh.material = material;
    }

      backdrop.insertAdjacentHTML("beforeend", "    <a-entity id=\"wanderlust-entry\" position=\"-1.16 -1.12 11.55\">\n      <a-box class=\"entry-collider\" position=\"-2.6 1.65 0\" width=\"2.8\" height=\"3.3\" depth=\"0.24\"\n        material=\"src: url(assets/showrooms/materials/plaster-diff.jpg); color: #bfaa8c; roughness: 0.88\" shadow=\"cast: true; receive: true\"></a-box>\n      <a-box class=\"entry-collider\" position=\"2.6 1.65 0\" width=\"2.8\" height=\"3.3\" depth=\"0.24\"\n        material=\"src: url(assets/showrooms/materials/plaster-diff.jpg); color: #bfaa8c; roughness: 0.88\" shadow=\"cast: true; receive: true\"></a-box>\n      <a-box position=\"0 2.91 0\" width=\"2.42\" height=\"0.78\" depth=\"0.24\"\n        material=\"src: url(assets/showrooms/materials/wood-diff.jpg); color: #795b41; roughness: 0.64\" shadow=\"cast: true; receive: true\"></a-box>\n      <a-text value=\"WANDERLUST\" align=\"center\" color=\"#fff4dd\" width=\"3.5\" position=\"0 3.03 0.13\"></a-text>\n      <a-text value=\"ROAM FREE. STAY ROOTED.\" align=\"center\" color=\"#ead7b8\" width=\"2.15\" position=\"0 2.77 0.13\"></a-text>\n      <a-box position=\"0 -0.035 1.2\" width=\"8\" height=\"0.07\" depth=\"3.4\"\n        material=\"color: #c8b59b; roughness: 0.69\" shadow=\"receive: true\"></a-box>\n      <a-box position=\"0 0.008 0\" width=\"2.4\" height=\"0.015\" depth=\"0.36\"\n        material=\"color: #8e6d49; metalness: 0.5; roughness: 0.4\" shadow=\"receive: true\"></a-box>\n    </a-entity>\n");
      window.MallEntranceSightline.build(scene, { x: 0, z: 5.02, yaw: Math.PI / 2 });
      const entrance = backdrop.querySelector('#wanderlust-entry');
      entity('a-box', {
        position: '0 3.62 0', width: 8.03, height: .66, depth: .24,
        material: 'src: url(assets/showrooms/materials/plaster-diff.jpg); color: #bfaa8c; roughness: .88',
      }, entrance);
      entity('a-text', {
        value: 'BACK TO MALL', align: 'center', color: '#fff4dd',
        width: 3.15, position: '0 2.87 -.135', rotation: '0 180 0',
      }, entrance);
      // Los Gigantes Coastline, Tenerife, by JaneDubrov (CC BY 4.0), resized.
      // https://commons.wikimedia.org/wiki/File:Los_Gigantes_Coastline,_Tenerife.jpg
      const coastline = new THREE.TextureLoader().load('/assets/showrooms/wanderlust-los-gigantes.webp');
      coastline.colorSpace = THREE.SRGBColorSpace;
      coastline.wrapS = THREE.MirroredRepeatWrapping;
      // Keep the photographed horizon near eye level while the full cylinder
      // extends beyond every window, including oblique viewing angles.
      coastline.repeat.set(4, 2);
      coastline.offset.set(.18, -.218);
      const panorama = new THREE.Mesh(new THREE.CylinderGeometry(33, 33, 60, 80, 1, true,
        -Math.PI / 2, Math.PI * 2), new THREE.MeshBasicMaterial({
        map: coastline, side: THREE.DoubleSide, toneMapped: false,
      }));
      panorama.name = 'Los Gigantes Tenerife window view';
      panorama.position.set(1, 8, -10);
      scene.object3D.add(panorama);

      const terrace = new THREE.Group();
      terrace.name = 'Tenerife basalt terrace and garden wall';
      const terraceLoader = new THREE.TextureLoader();
      const pavers = terraceLoader.load('/assets/textures/concrete.jpg');
      pavers.colorSpace = THREE.SRGBColorSpace;
      pavers.wrapS = pavers.wrapT = THREE.RepeatWrapping;
      pavers.repeat.set(3, 10);
      pavers.anisotropy = 4;
      const paving = new THREE.MeshStandardMaterial({ color: '#b5a68d', map: pavers, roughness: .96 });
      const basalt = new THREE.MeshStandardMaterial({
        color: '#a29484', map: pavers, bumpMap: pavers, bumpScale: .024, roughness: .98,
      });
      function terraceBlock(name, dimensions, position, material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(...dimensions), material);
        mesh.name = name;
        mesh.position.set(...position);
        mesh.receiveShadow = true;
        terrace.add(mesh);
      }
      terraceBlock('Side terrace paving', [6.45,.09,33.2], [10.38,-.07,-12.1], paving);
      terraceBlock('Rear terrace paving', [14.2,.09,5.3], [2.4,-.07,-30.45], paving);
      terraceBlock('Low side retaining wall', [.36,.48,33.2], [13.57,.21,-12.1], basalt);
      terraceBlock('Low rear retaining wall', [16,.48,.36], [3.7,.21,-33.16], basalt);
      terraceBlock('Side coping', [.43,.055,33.2], [13.57,.46,-12.1], paving);
      terraceBlock('Rear coping', [16,.055,.43], [3.7,.46,-33.16], paving);
      scene.object3D.add(terrace);
      const originalTree = interior.getObjectByName('object_0005_Mesh');
      const plantings = [
        [2.04, -21.35, 2.85, 24],
        [8.6, 8.2, 4.1, 21], [10, 2.1, 4.8, 102],
        [8.4, -5.8, 4.45, 205], [11, -12.9, 5.2, 63],
        [-3.3, -28, 4.5, 50], [1.4, -30, 5.1, 126], [5.1, -28.4, 4.7, 172],
      ];
      plantings.forEach(([x, z, height, yaw], index) => {
        const tree = entity('a-entity', {
          position: `${x} -1.12 ${z}`, rotation: `0 ${yaw} 0`,
          shadow: 'cast: true; receive: true',
        }, backdrop);
        tree.addEventListener('model-loaded', () => {
          const mesh = tree.getObject3D('mesh');
          const bounds = new THREE.Box3().setFromObject(mesh, true);
          const size = bounds.max.y - bounds.min.y;
          if (!Number.isFinite(size) || size <= 0) return;
          mesh.scale.multiplyScalar(height / size);
          bounds.setFromObject(mesh, true);
          mesh.position.y -= bounds.min.y;
          if (index === 0 && originalTree) {
            originalTree.visible = false;
            worldGenFixtures.push(tree);
          }
        }, { once: true });
        tree.setAttribute('gltf-model', 'url(assets/showrooms/wanderlust-courtyard-olive.glb)');
      });
      const ginger = document.querySelector(".showroom-host-avatar");
      ginger?.setAttribute("position", "2.01 0 -1.95");
      interior.updateWorldMatrix(true, true);
      interior.traverse(part => {
        if (!part.isMesh) return;
        if (/limewash|arch soffits|limestone plaster/i.test(part.material.name)) finishPlaster(part);
        part.castShadow = !/ceiling/i.test(part.material.name);
        part.receiveShadow = true;
        if (/travertine/i.test(part.material.name)) {
          part.material.roughness = .29;
          part.material.userData.indoorReflectionIntensity = .31;
        }
        if (/^object_000[1-4]_Mesh$/.test(part.name)) {
          const cloth = part.material.clone();
          cloth.metalness = 0;
          cloth.metalnessMap = null;
          cloth.roughnessMap = null;
          cloth.roughness = .83;
          part.material = cloth;
        }
      });
      const spots = [
        ['wl-capsule-0', -2.46, -2.44],
        ['wl-capsule-1', -1.39, -8.13],
        ['wl-capsule-2', 3.65, -9.65],
        ['wl-capsule-3', 3.70, -4.24],
      ];
      for (const [id, x, z] of spots) {
        const product = products.find(item => item.id === id);
        if (!product) continue;
        const tag = entity('a-plane', {
          class: 'product-display', position: `${x} .43 ${z + .54}`,
          width: 1.08, height: .23,
          material: 'shader: flat; color: #2b231c; side: double',
        });
        tag.addEventListener('click', () => openCollection(id));
        entity('a-text', {
          value: 'PRE-ORDER DETAILS', align: 'center', width: 1.9,
          color: '#fff2d6', position: '0 0 .006',
        }, tag);
      }
      // Include only solid entrance and platform meshes in the room collision checks.
      furnishWanderlustTravel(interior, backdrop);
      furnishWanderlustRugs(interior);
      furnishWanderlustMediaLounge(interior, backdrop);
      worldGenFixtures = [...backdrop.querySelectorAll('.entry-collider, .display-riser, .travel-fixture')];
      document.body.dataset.showroomModel = 'true';
      finish();
      status.classList.add('wanderlust-entry-status');
    }, { once: true });
    model.setAttribute('gltf-model', 'url(assets/showrooms/wanderlust-worldgen.glb)');
  }

  function buildApproved() {
    if (!modelPath) {
      buildLegacy();
      return;
    }
    const model = entity('a-entity', { position: '0 0 6' });
    const timer = setTimeout(useLegacy, 12000);
    function useLegacy() {
      clearTimeout(timer);
      model.remove();
      buildLegacy();
    }
    model.addEventListener('model-error', useLegacy, { once: true });
    model.addEventListener('model-loaded', () => {
      clearTimeout(timer);
      model.removeEventListener('model-error', useLegacy);
      const interior = model.getObject3D('mesh');
      if (interior) {
        textureInterior(interior);
        if (brandId === 'concrete-rose') {
          const seat = interior.getObjectByName('Burgundy_velvet_ottoman');
          if (seat) {
            const profile = [[0, .04], [.90, .04], [.98, .075], [1, .14],
              [1, .37], [.98, .44], [.91, .49], [.75, .51], [.42, .52], [0, .52]];
            const geometry = new THREE.LatheGeometry(
              profile.map(([radius, height]) => new THREE.Vector2(radius, height)), 72
            );
            geometry.scale(.93, 1, .47);
            const upholstery = new THREE.MeshStandardMaterial({ color: '#431925', roughness: .93 });
            const ottoman = new THREE.Mesh(geometry, upholstery);
            ottoman.name = 'Rounded atelier ottoman';
            ottoman.position.set(0, .015, -8.28);
            interior.add(ottoman);
            seat.visible = false;
          }
        }
        if (brandId === 'wanderlust') {
          // The rear-left rack is unstocked. Keep the other merchandising bays.
          const rearRackParts = [
            'Recessed_oak_cabinet', 'Stone_merchandising_shelf', 'Retail_brass_rail',
            'Retail_rail_upright', 'Retail_rail_upright001',
          ];
          interior.traverse(part => {
            if (rearRackParts.includes(part.name)) part.visible = false;
          });
        }
        if (brandId === 'hoe') {
          furnishHoeFeatureWall(interior);
          fitHoeRetailHardware();
        }
        if (brandId === 'faithfully-faded') {
          const isHoe = false;
          const lettering = interior.getObjectByName('HERO_brand_lettering');
          const tagline = interior.getObjectByName('HERO_secondary_lettering');
          const artwork = isHoe ? 'assets/showrooms/hoe-approved-logo.webp' : '/assets/brand/faithfully-faded-mural.webp';
          new THREE.TextureLoader().load(artwork, texture => {
            texture.colorSpace = THREE.SRGBColorSpace;
            const sign = new THREE.Mesh(
              new THREE.PlaneGeometry(isHoe ? 1.58 : 2.34, isHoe ? 1.58 : 2.34),
              isHoe ? new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .02, toneMapped: false })
                : new THREE.MeshStandardMaterial({ map: texture, transparent: true, alphaTest: .10, roughness: .88 })
            );
            sign.name = brand.name + ' feature-wall sign';
            sign.position.set(0, isHoe ? 2.49 : 1.99, isHoe ? -9.742 : -7.125);
            interior.add(sign);
            if (lettering) lettering.visible = false;
            if (tagline) tagline.visible = false;
          });

        }
      }
      modeled = true;
      box(0, -.10, 7.3, 5.6, .2, 2.8, brand.floor || '#34252b');
      if (approvedLayout) {
        const sign = {
          wanderlust: ['WANDERLUST', 1.28, 2.8, -5.63, 5.1, '#eddfbd'],
          'concrete-rose': ['CONCRETE ROSE', 0, 3.70, -6.22, 6, '#e8baaa'],
          hoe: ['PEACE ON PURPOSE', 0, 1.52, -3.735, 5.2, '#f2e6d7'],
        }[brandId];
        const wallLabel = brandId === 'hoe' ? null : text(...sign);
        if (brandId === 'concrete-rose' && interior) mountConcreteRoseMural(interior, wallLabel);
        if (brandId === 'wanderlust') {
          new THREE.TextureLoader().load('/assets/brand/wanderlust-mural.webp', texture => {
            texture.colorSpace = THREE.SRGBColorSpace;
            const emblem = new THREE.Mesh(
              new THREE.PlaneGeometry(1.35, 2.025),
              new THREE.MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .07, toneMapped: false })
            );
            emblem.name = 'Wanderlust feature-wall emblem';
            emblem.position.set(1.28, 2.47, -11.66);
            interior.add(emblem);
            wallLabel.setAttribute('visible', false);
          });
        }
        const fixtures = approvedLayout.displays.flatMap(([id,x,depth,yaw]) => {
          const product = products.find(item => item.id === id);
          return product ? [{product,x,z:6-depth,yaw}] : [];
        });
        lightRetailDisplays(fixtures.map(({x,z})=>[x,z]), true);
        fixtures.forEach(({product,x,z,yaw}) => buildProductFixture(product,x,1.49,z,yaw,1));
        if (brandId === 'concrete-rose') {
          stockConcreteRoseRails();
          hangConcreteRoseLookbook();
          buildConcreteRoseAccessoryCases();
        }
        if (brandId === 'hoe') {
          stockHoeShelves();
          hangHoeCatalog();
        }
        document.body.dataset.showroomModel = 'true';
        finish();
        return;
      }
      const displayCoordinates = brandId === 'faithfully-faded'
        ? boutiqueDisplays
        : displayProducts.map((_item, index) => {
            const side = index % 2 ? 1 : -1;
            return { x: side * 2.05, z: index < 2 ? 3.9 : .75, yaw: -side * 42 };
          });
      lightRetailDisplays(displayCoordinates.map(({ x, z }) => [x, z]), true);
      displayProducts.forEach((product, i) => {
        const display = displayCoordinates[i];
        if (display) buildProductFixture(product, display.x, 1.49, display.z, display.yaw, 1);
      });
      if (brandId === 'faithfully-faded') stockFaithfullyFadedWings();
      document.body.dataset.showroomModel = 'true';
      finish();
    }, { once: true });
    model.setAttribute('gltf-model', modelPath);
  }
  function fail() {
    status.textContent = 'The 3D showroom could not load. Browse the collection below or open the store.';
  }
  const deadline = setTimeout(() => { if (!ready) fail(); }, 25000);
  fetch('assets/showrooms/products.json?v=wanderlust-collections').then(r => {
    if (!r.ok) throw new Error('Catalog unavailable');
    return r.json();
  }).then(data => {
    products = data.products.filter(p => p.brand === brandId);
    displayProducts = products.filter(product => !product.catalogOnly);
    products.forEach(product => {
      const card = document.createElement('article');
      card.id = 'product-' + product.id;
      const image = document.createElement('img');
      if (product.image) image.src = product.image;
      image.alt = product.name; image.width = 300; image.height = 300;
      const name = document.createElement('h3'); name.textContent = product.name;
      const link = document.createElement('a');
      if (product.url) link.href = window.MallReferrals?.destination(product.url, 'showroom_3d', product.id) || product.url; link.textContent = product.linkLabel || (product.availability === 'preview' ? 'View styling details' : 'View product in store');
      link.dataset.productAction = '';
      if (brandId === 'wanderlust') {
        image.loading = 'lazy';
        image.decoding = 'async';
        if (/^wl-capsule-[0-3]$/.test(product.id)) image.src = 'assets/showrooms/' + product.id + '-card.webp';
        image.removeAttribute('height');
      }
      if (product.image) card.append(image);
      if (product.collection) {
        const collection = document.createElement('p');
        collection.textContent = product.collection;
        card.append(collection);
      }
      card.append(name);
      if (product.price != null && brandId === 'wanderlust') {
        const price = document.createElement('p');
        price.textContent = `Estimated price: ${product.price} USD`;
        card.append(price);
      }
      if (brandId === 'wanderlust' && product.id === 'wl-capsule-0') {
        const fitting = document.createElement('a');
        fitting.href = '/private-dress-try-on.html?garment=wanderlust-layover';
        fitting.textContent = 'Virtual try-on · Upload a photo';
        fitting.className = 'wanderlust-fitting';
        card.prepend(fitting);
      }
      if (product.styleId && product.color) {
        const label = document.createElement('label');
        label.textContent = 'Color ';
        const select = document.createElement('select');
        for (const version of products.filter(candidate => candidate.styleId === product.styleId)) {
          const option = document.createElement('option');
          option.value = version.id;
          option.textContent = version.color;
          select.append(option);
        }
        select.value = product.id;
        select.addEventListener('change', () => {
          const selectedId = select.value;
          select.value = product.id;
          openCollection(selectedId);
          document.getElementById('product-' + selectedId)?.querySelector('select')?.focus();
        });
        label.append(select);
        card.append(label);
      }
      const versionGroup = brandId === 'concrete-rose' && garmentVersions.find(({ options }) => options.some(([id]) => id === product.id));
      if (versionGroup) {
        const versions = document.createElement('div');
        versions.setAttribute('role', 'group');
        versions.setAttribute('aria-label', versionGroup.label);
        versions.style.cssText = 'display:flex;flex-wrap:wrap;gap:.45rem';
        for (const [id, color] of versionGroup.options) {
          if (!products.some(candidate => candidate.id === id)) continue;
          const option = document.createElement('button');
          option.type = 'button';
          option.textContent = color;
          option.dataset.corsetVersion = id;
          option.setAttribute('aria-pressed', String(id === product.id));
          option.addEventListener('click', () => {
            if (id === product.id) return;
            const wasViewing = card.querySelector('[data-garment-viewer][aria-expanded="true"]');
            const replacement = products.find(candidate => candidate.id === id);
            const fixtureId = versionGroup.options[0][0];
            const fixture = scene.querySelector('[data-variant-fixture="' + fixtureId + '"]');
            const fallback = scene.querySelector('[data-variant-fallback="' + fixtureId + '"]');
            if (fixture && replacement) {
              fixture.dataset.product = id;
              fixture.setAttribute('gltf-model', 'url(' + garmentSource(replacement) + ')');
              if (fallback) {
                fallback.dataset.product = id;
                fallback.setAttribute('src', replacement.image);
              }
            }
            openCollection(id);
            const nextCard = document.getElementById('product-' + id);
            const nextViewer = nextCard?.querySelector('[data-garment-viewer][aria-expanded="false"]');
            if (wasViewing) {
              wasViewing.click();
              nextViewer?.click();
            }
            nextCard?.querySelector('[data-corset-version="' + id + '"]')?.focus({ preventScroll: true });
          });
          versions.append(option);
        }
        card.append(versions);
      }
      const modelSource = garmentSource(product);
      if (modelSource) addGarmentViewer(card, product, modelSource);
      if (product.id === 'ff-0') {
        const detail = document.createElement('p');
        detail.textContent = '$69 USD · Maroon · S–XL. Check current size availability in store.';
        const fit = document.createElement('p');
        fit.textContent = 'Oversized, relaxed fit with an attached hood. Compare garment measurements before choosing a size.';
        const views = document.createElement('a');
        views.href = product.image;
        views.textContent = 'Inspect front and back photos';
        image.alt = 'Front and back of the Maroon Hooded Baseball Jersey Dress';
        const sizeGuide = document.createElement('a');
        sizeGuide.href = new URL('/size-guide', product.url).href;
        sizeGuide.textContent = 'Open the size guide';
        card.append(detail, fit, views, sizeGuide);
        link.textContent = 'Choose your size in store';
      }
      if (product.url) card.append(link);
      else if (product.availability === 'set-preview') {
        const status = document.createElement('p');
        status.textContent = 'Available as part of the White set pre-order.';
        card.append(status);
      } else if (product.availability === 'design-preview') {
        const status = document.createElement('p');
        status.textContent = 'Design preview · No orders yet';
        card.append(status);
      }
      const relatedLooks = {
        'cr-1': [['cr-varsity-skirt', 'See the matching skirt'], ['cr-2', 'See the jacket and skirt set'], ['cr-3', 'See the complete look with boots']],
        'cr-varsity-skirt': [['cr-1', 'See the matching jacket'], ['cr-2', 'See the jacket and skirt set']],
        'cr-2': [['cr-3', 'See the complete look with boots']],
        'cr-4-white-varsity': [['cr-varsity-jacket-white', 'Inspect the White jacket'], ['cr-varsity-skirt-white', 'Inspect the White skirt']],
        'cr-varsity-jacket-white': [['cr-4-white-varsity', 'View the White set pre-order']],
        'cr-varsity-skirt-white': [['cr-4-white-varsity', 'View the White set pre-order']],
        'cr-3': [['cr-1', 'See the jacket on its own'], ['cr-2', 'See the jacket and skirt set']],
      };
      for (const [id, label] of relatedLooks[product.id] || []) {
        if (!products.some(candidate => candidate.id === id)) continue;
        const related = document.createElement('button');
        related.type = 'button';
        related.textContent = label;
        related.addEventListener('click', () => openCollection(id));
        card.append(related);
      }
      if (product.image && product.id !== 'ff-0') {
        const photo = document.createElement('a');
        photo.href = product.image;
        photo.textContent = 'View larger photo';
        card.append(photo);
      }
      if (navigator.clipboard?.writeText) {
        const share = document.createElement('button');
        share.type = 'button';
        share.textContent = 'Copy showroom link';
        const shareStatus = document.createElement('span');
        shareStatus.setAttribute('role', 'status');
        share.addEventListener('click', async () => {
          const url = new URL(location.pathname, location.origin);
          url.searchParams.set('product', product.id);
          try {
            await navigator.clipboard.writeText(url.href);
            shareStatus.textContent = 'Link copied.';
          } catch {
            shareStatus.textContent = 'Could not copy the link.';
          }
        });
        card.append(share, shareStatus);
      }
      const fittingOptions = {
        'hoe-0': [['hoe-0', 'Try it on']],
        'hoe-1': [['hoe-1', 'Try it on']],
        'hoe-2': [['hoe-2', 'Try it on']],
        'hoe-3': [['hoe-3', 'Try it on']],
        'hoe-tee-black': [['hoe-tee-black', 'Try it on']],
        'ff-0': [['faithfully-faded-jersey', 'Try it on']],
        'cr-0': [['concrete-rose-cream', 'Try it on']],
        'cr-2': [['concrete-rose-varsity', 'Try it on']],
        'cr-4-white-varsity': [['concrete-rose-varsity-white', 'Try it on']],
      };
      for (const [garment, label] of fittingOptions[product.id] || []) {
        const tryOn = document.createElement('a');
        tryOn.href = '/private-dress-try-on.html?garment=' + encodeURIComponent(garment);
        tryOn.textContent = label;
        card.append(tryOn);
      }
      if (product.availability === 'pre-order' || product.availability === 'preview') {
        const label = document.createElement('strong');
        label.textContent = product.availability === 'preview' ? 'Styling preview · Checkout unavailable' : 'Pre-order';
        card.append(label);
      }
      const save = document.createElement('button');
      save.type = 'button';
      function updateSave() {
        const isSaved = saved.has(product.id);
        save.textContent = isSaved ? 'Remove from saved' : 'Save product';
        save.setAttribute('aria-label', (isSaved ? 'Remove from saved: ' : 'Save: ') + product.name);
      }
      save.addEventListener('click', () => {
        if (saved.has(product.id)) saved.delete(product.id);
        else saved.add(product.id);
        try {
          localStorage.setItem(savedKey, JSON.stringify([...saved]));
        } catch { /* Keep the selection for the current visit. */ }
        updateSave();
        if (showingSaved) {
          openCollection(undefined, true);
          savedButton.focus();
        }
      });
      updateSave();
      card.append(save);
      list.append(card);
    });
    const requestedProduct = new URLSearchParams(location.search).get('product');
    if (returnVisit?.panelOpen) openCollection(returnVisit.selectedProductId, returnVisit.showingSaved);
    else if (!returnVisit && products.some(product => product.id === requestedProduct)) openCollection(requestedProduct);
    if (!window.AFRAME) { fail(); return; }
    AFRAME.registerComponent('showroom-movement', {
      init() {
        this.keys = new Set();
        this.down = event => {
          if (dialog.open || /INPUT|TEXTAREA|BUTTON|A|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
          if (['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) {
            event.preventDefault(); this.keys.add(event.code);
          }
        };
        this.up = event => this.keys.delete(event.code);
        this.clear = () => this.keys.clear();
        addEventListener('keydown', this.down); addEventListener('keyup', this.up); addEventListener('blur', this.clear);
        dialog.addEventListener('close', this.clear);
      },
      tick(time, delta) {
        if (!ready || dialog.open) { this.keys.clear(); return; }
        const k = this.keys, dt = Math.min(delta / 1000, .05);
        let turn = Number(k.has('KeyA') || k.has('ArrowLeft')) - Number(k.has('KeyD') || k.has('ArrowRight')) - touchX;
        let step = Number(k.has('KeyW') || k.has('ArrowUp')) - Number(k.has('KeyS') || k.has('ArrowDown')) - touchY;
        const session=scene.renderer?.xr?.getSession();
        for(const source of session?.inputSources||[]){
          const axes=source.gamepad?.axes;
          if(!axes||axes.length<2)continue;
          const [x,y]=axes.slice(-2);
          if(Math.hypot(x,y)<.18)continue;
          turn-=x;
          step-=y;
          break;
        }
        turn=Math.max(-1,Math.min(1,turn));
        step=Math.max(-1,Math.min(1,step));
        rig.object3D.rotation.y += turn * dt * 1.6;
        if (step) walk(step * dt * 2.4);
      },
      remove() {
        removeEventListener('keydown', this.down); removeEventListener('keyup', this.up); removeEventListener('blur', this.clear);
        dialog.removeEventListener('close', this.clear);
      },
    });
    rig.setAttribute('showroom-movement', '');
    if (scene.hasLoaded) build(); else scene.addEventListener('loaded', build, { once: true });
  }).catch(fail);
  // Read-only QA hooks for doorway, aisle, and collision checks.
  window.BrandShowroom = { canWalk, get obstacles() { return modeled ? modeledObstacles : obstacles; }, reset, get ready() { return ready; } };
})();

