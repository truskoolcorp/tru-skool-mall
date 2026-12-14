(() => {
  function build(scene, { x, z, yaw = 0 }) {
    // A short vestibule frames the mall concourse until the exit takes over.
    const passage = new THREE.Group();
    passage.name = 'Mall entrance sightline';
    passage.position.set(x, 0, z);
    passage.rotation.y = yaw;
    const loader = new THREE.TextureLoader();

    function surface(url, x, y, tint, roughness) {
      const map = loader.load(url);
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(x, y);
      map.anisotropy = 4;
      return new THREE.MeshStandardMaterial({ color: tint, map, roughness });
    }

    const paving = surface('/assets/textures/Marble020_1K-PNG_Color.png', 2, 2, '#8e8179', .61);
    const plaster = surface('/assets/showrooms/materials/plaster-diff.jpg', 3, 1, '#ac9b8e', .86);
    const bronze = new THREE.MeshStandardMaterial({ color: '#987267', roughness: .48, metalness: .32 });
    const dark = new THREE.MeshStandardMaterial({ color: '#333036', roughness: .94 });
    const trimLight = new THREE.MeshBasicMaterial({ color: '#ead4b5' });

    function block(material, x, y, z, width, height, depth) {
      const part = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      part.position.set(x, y, z);
      passage.add(part);
    }

    // The door opens through a two-metre alcove onto the crosswise concourse.
    block(paving, -1.02, -.045, 0, 2.08, .08, 2.6);
    block(dark, -1.02, 2.66, 0, 2.08, .10, 2.6);
    block(plaster, -1.02, 1.28, -1.22, 2.08, 2.62, .18);
    block(plaster, -1.02, 1.28, 1.22, 2.08, 2.62, .18);

    block(paving, -3.08, -.045, 0, 2.15, .08, 8);
    block(dark, -3.08, 2.66, 0, 2.15, .10, 8);
    block(plaster, -4.13, 1.28, 0, .14, 2.68, 8);
    for (const z of [-3.92, 3.92]) block(plaster, -3.08, 1.28, z, 2.15, 2.62, .18);
    for (const z of [-.79, .79]) {
      block(bronze, -1.02, .006, z, 2.07, .014, .023);
      block(trimLight, -1.02, 2.58, z, 2.07, .024, .053);
    }
    block(bronze, -3.18, .005, 0, .022, .014, 7.72);
    block(trimLight, -3.18, 2.58, 0, .055, .024, 7.72);
    const entranceLight = new THREE.PointLight('#f0d7b5', 3.5, 6, 2);
    entranceLight.position.set(-2.8, 2.36, 0);
    passage.add(entranceLight);
    scene.object3D.add(passage);
    passage.updateMatrixWorld(true);
    const label = document.createElement('a-entity');
    const sign = passage.localToWorld(new THREE.Vector3(-4.03, 1.96, 0));
    label.setAttribute('position', { x: sign.x, y: sign.y, z: sign.z });
    label.setAttribute('rotation', { x: 0, y: 90 + THREE.MathUtils.radToDeg(yaw), z: 0 });
    label.setAttribute('text', { value: 'TRU SKOOL MALL', align: 'center', color: '#e8d0ae', width: 3.2 });
    scene.appendChild(label);
  }

  window.MallEntranceSightline = { build };
})();
