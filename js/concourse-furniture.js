(() => {
  const scene = document.getElementById('mall-scene');
  if (!scene) return;

  const brass = new THREE.MeshStandardMaterial({ color: '#655247', roughness: .48, metalness: .62 });
  const ceramic = new THREE.MeshStandardMaterial({ color: '#453e39', roughness: .72 });
  const soil = new THREE.MeshStandardMaterial({ color: '#2c2118', roughness: 1 });
  const leaves = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .68, side: THREE.DoubleSide });

  function walnutMaterial() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    context.fillStyle = '#795034';
    context.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 215; i++) {
      const row = i * .61;
      context.beginPath();
      context.strokeStyle = i % 3 ? 'rgba(45,24,16,.20)' : 'rgba(200,143,90,.16)';
      context.lineWidth = i % 4 === 0 ? 1.1 : .45;
      for (let x = 0; x <= 512; x += 8) {
        const y = row + 2.8 * Math.sin(x / 69 + i / 13) + 1.4 * Math.cos(x / 24 + i / 11);
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: texture, roughness: .6 });
  }

  const walnut = walnutMaterial();
  const seat = new THREE.BoxGeometry(2.2, .066, .108);
  const longRail = new THREE.BoxGeometry(2.02, .055, .05);
  const leg = new THREE.BoxGeometry(.055, .43, .055);
  const brace = new THREE.BoxGeometry(.055, .05, .49);
  const pot = new THREE.LatheGeometry([
    [.01, .01], [.30, .01], [.35, .08], [.445, .63], [.445, .69], [.423, .71],
    [.394, .69], [.393, .63], [.01, .63],
  ].map(point => new THREE.Vector2(...point)), 24);
  const dirt = new THREE.CircleGeometry(.391, 24).rotateX(-Math.PI / 2);

  function mesh(group, geometry, material, x, y, z) {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    group.add(item);
    return item;
  }

  function fixture(name, x, z, width, height, depth) {
    const element = document.createElement('a-entity');
    element.id = name;
    element.setAttribute('position', { x, y: 0, z });
    const body = document.createElement('a-box');
    body.setAttribute('visible', false);
    body.setAttribute('position', { x: 0, y: height / 2, z: 0 });
    body.setAttribute('geometry', { primitive: 'box', width, height, depth });
    body.setAttribute('solid-wall', '');
    element.appendChild(body);
    const group = new THREE.Group();
    element.setObject3D('furniture', group);
    scene.appendChild(element);
    return group;
  }

  const shadeCanvas = document.createElement('canvas');
  shadeCanvas.width = shadeCanvas.height = 64;
  const shadeContext = shadeCanvas.getContext('2d');
  const shade = shadeContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  shade.addColorStop(0, 'rgba(0,0,0,.58)');
  shade.addColorStop(.45, 'rgba(0,0,0,.30)');
  shade.addColorStop(1, 'rgba(0,0,0,0)');
  shadeContext.fillStyle = shade;
  shadeContext.fillRect(0, 0, 64, 64);
  const shadowGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(shadeCanvas), transparent: true, depthWrite: false,
  });

  function contactShadow(group, x, z, width, depth, height = .006) {
    const shadow = mesh(group, shadowGeometry, shadowMaterial, x, height, z);
    shadow.name = 'Furniture contact shadow';
    shadow.scale.set(width, 1, depth);
    shadow.raycast = () => {};
  }

  function bench(x, z, index) {
    const group = fixture('concourse-bench-' + index, x, z, 2.2, .49, .6);
    contactShadow(group, 0, 0, 2.85, 1.12);
    for (let i = 0; i < 5; i++) mesh(group, seat, walnut, 0, .455, (i - 2) * .119);
    for (const x of [-.84, .84]) {
      for (const z of [-.227, .227]) {
        contactShadow(group, x, z, .24, .24, .008);
        mesh(group, leg, brass, x, .215, z);
      }
      mesh(group, brace, brass, x, .39, 0);
    }
    for (const z of [-.23, .23]) mesh(group, longRail, brass, 0, .39, z);
  }

  function foliageGeometry(phase) {
    const vertices = [];
    const colors = [];
    const color = new THREE.Color();
    const vec = new THREE.Vector3();
    function triangle(a, b, c, shade) {
      vertices.push(...a.toArray(), ...b.toArray(), ...c.toArray());
      for (let i = 0; i < 3; i++) colors.push(shade.r, shade.g, shade.b);
    }
    for (let i = 0; i < 19; i++) {
      const angle = i * 2.39996 + phase;
      const forward = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const horizontal = new THREE.Vector3(-forward.z, 0, forward.x);
      const length = .32 + .15 * Math.sin(i * 2.1 + 1);
      const height = .84 + (i % 5) * .118;
      const base = forward.clone().multiplyScalar(.08 + (i % 3) * .065);
      base.y = height;
      const point = (t, side) => {
        const spread = .118 * Math.sin(Math.PI * t) * (1.1 - t * .3);
        return new THREE.Vector3().copy(base).addScaledVector(forward, length * t)
          .addScaledVector(horizontal, spread * side)
          .add(vec.set(0, .19 * Math.sin(t * Math.PI) + .13 * t - side * side * spread * .20, 0));
      };
      for (let j = 0; j < 5; j++) {
        const u = j / 5;
        const v = (j + 1) / 5;
        for (const side of [-1, 1]) {
          color.setHSL(.258 + (i % 6) * .007, .30 + .045 * (i % 4), .21 + i % 5 * .028 + side * .018);
          triangle(point(u, 0), point(v, 0), point(u, side), color);
          triangle(point(u, side), point(v, 0), point(v, side), color);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }

  const stalk = new THREE.CylinderGeometry(.026, .04, .75, 7);
  function planter(x, z, index) {
    const group = fixture('concourse-planter-' + index, x, z, .89, 1.34, .89);
    contactShadow(group, 0, 0, 1.14, 1.14);
    mesh(group, pot, ceramic, 0, 0, 0);
    mesh(group, dirt, soil, 0, .64, 0);
    mesh(group, stalk, walnut, 0, .96, 0);
    mesh(group, foliageGeometry(index * 2.1), leaves, 0, 0, 0);
  }

  bench(-3.9, -15.8, 1);
  bench(3.9, -29.8, 2);
  bench(-3.9, -45.4, 3);
  planter(-4.2, -13.1, 1);
  planter(4.2, -13.1, 2);
})();
