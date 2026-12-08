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
      emissiveMap: sandMaps.color, emissive: '#e8d4b0', emissiveIntensity: .34,
    });
  }

  function basaltGeometry() {
    const geometry = new THREE.IcosahedronGeometry(1, 2);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
      const scale = 1 + .13 * Math.sin(x * 13 + y * 18 + z * 7) + .09 * Math.cos(x * 9 - z * 21);
      vertices.setXYZ(i, x * scale, y * scale, z * scale);
    }
    geometry.computeVertexNormals();
    return geometry;
  }

  window.MallCoastalMaterials = { sandMaterial, basaltGeometry };
})();