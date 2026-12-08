(() => {
  let sandMaps;

  function sandMaterial({ vertexColors = false } = {}) {
    if (!sandMaps) {
      const loader = new THREE.TextureLoader();
      const color = loader.load('/environment/sand-color.jpg');
      const normal = loader.load('/environment/sand-normal.jpg');
      color.colorSpace = THREE.SRGBColorSpace;
      for (const texture of [color, normal]) {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = 4;
      }
      sandMaps = { color, normal };
    }
    return new THREE.MeshStandardMaterial({
      map: sandMaps.color, normalMap: sandMaps.normal, normalScale: new THREE.Vector2(.27, .27),
      roughness: .94, vertexColors,
      emissiveMap: sandMaps.color, emissive: '#e8d4b0', emissiveIntensity: .23,
    });
  }

  function basaltGeometry() {
    const geometry = new THREE.IcosahedronGeometry(1, 2);
    const vertices = geometry.attributes.position;
    const colors = new Float32Array(vertices.count * 3);
    const color = new THREE.Color();
    const charcoal = new THREE.Color('#3a3532');
    const weathered = new THREE.Color('#83766a');
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
      const scale = 1 + .13 * Math.sin(x * 13 + y * 18 + z * 7) + .09 * Math.cos(x * 9 - z * 21);
      vertices.setXYZ(i, x * scale, y * scale, z * scale);
      const fleck = Math.sin(x * 29 + y * 18) * Math.cos(z * 31 - y * 11);
      const band = Math.sin(y * 28 + x * 7 + z * 5);
      const exposure = THREE.MathUtils.clamp(.43 + .24 * y + .17 * band + .15 * fleck, 0, 1);
      color.copy(charcoal).lerp(weathered, exposure).toArray(colors, i * 3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }

  window.MallCoastalMaterials = { sandMaterial, basaltGeometry };
})();