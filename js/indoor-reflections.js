/* Surface texture filtering and a captured indoor light probe. */
(() => {
  function readRadiance(buffer) {
    const bytes = new Uint8Array(buffer);
    const decoder = new TextDecoder();
    let offset = 0;
    function line() {
      const start = offset;
      while (offset < bytes.length && bytes[offset] !== 10) offset++;
      return decoder.decode(bytes.subarray(start, offset++)).trim();
    }
    if (!line().startsWith('#?')) throw new Error('Invalid indoor light probe');
    let header;
    let format = false;
    while ((header = line())) {
      if (header === 'FORMAT=32-bit_rle_rgbe') format = true;
    }
    const size = line().match(/^-Y\s+(\d+)\s+\+X\s+(\d+)$/);
    if (!format || !size) throw new Error('Unsupported indoor light probe');
    const height = Number(size[1]);
    const width = Number(size[2]);
    if (width < 8 || width > 2048 || height > 1024) throw new Error('Unexpected indoor light probe size');

    const channels = new Uint8Array(width * 4);
    const pixels = new Float32Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      if (bytes[offset++] !== 2 || bytes[offset++] !== 2 ||
          (bytes[offset++] * 256 + bytes[offset++]) !== width) throw new Error('Invalid light probe scanline');
      for (let channel = 0; channel < 4; channel++) {
        const end = (channel + 1) * width;
        let x = channel * width;
        while (x < end) {
          const code = bytes[offset++];
          if (!code) throw new Error('Truncated light probe');
          const count = code > 128 ? code - 128 : code;
          if (x + count > end || offset + (code > 128 ? 1 : count) > bytes.length) {
            throw new Error('Invalid light probe data');
          }
          if (code > 128) channels.fill(bytes[offset++], x, x + count);
          else {
            channels.set(bytes.subarray(offset, offset + count), x);
            offset += count;
          }
          x += count;
        }
      }
      for (let x = 0; x < width; x++) {
        const scale = channels[x + width * 3] ? 2 ** (channels[x + width * 3] - 128) / 255 : 0;
        const pixel = (y * width + x) * 4;
        pixels[pixel] = channels[x] * scale;
        pixels[pixel + 1] = channels[x + width] * scale;
        pixels[pixel + 2] = channels[x + width * 2] * scale;
        pixels[pixel + 3] = 1;
      }
    }
    const texture = new THREE.DataTexture(pixels, width, height, THREE.RGBAFormat, THREE.FloatType);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.LinearSRGBColorSpace;
    texture.flipY = true;
    texture.needsUpdate = true;
    return texture;
  }

  const scene = document.querySelector('a-scene');
  if (!scene) return;

  function improveTextureFiltering() {
    const maxAnisotropy = scene.renderer?.capabilities.getMaxAnisotropy() ?? 0;
    const budget = matchMedia('(pointer: coarse)').matches ? 4 : 8;
    const anisotropy = Math.min(maxAnisotropy, budget);
    if (anisotropy < 2) return;

    const filtered = new WeakSet();
    const surfaceMaps = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap'];
    let pending = false;
    function apply() {
      pending = false;
      scene.object3D.traverse(object => {
        if (!object.isMesh) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          if (!material?.isMeshStandardMaterial) continue;
          for (const slot of surfaceMaps) {
            const texture = material[slot];
            if (!texture?.isTexture || texture.isVideoTexture || texture.isCanvasTexture ||
                texture.isRenderTargetTexture || texture.isDataTexture || filtered.has(texture)) continue;
            const mipmapped = texture.minFilter === THREE.LinearMipmapLinearFilter ||
              texture.minFilter === THREE.LinearMipmapNearestFilter;
            if (!mipmapped || (!texture.generateMipmaps && (texture.mipmaps?.length ?? 0) < 2) ||
                !texture.image) continue;
            filtered.add(texture);
            if (texture.anisotropy >= anisotropy) continue;
            texture.anisotropy = anisotropy;
            texture.needsUpdate = true;
          }
        }
      });
      scene.dataset.surfaceTextureFiltering = String(anisotropy);
    }

    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(apply);
    }
    scene.addEventListener('model-loaded', schedule, true);
    scene.addEventListener('object3dset', schedule, true);
    scene.addEventListener('materialtextureloaded', schedule, true);
    schedule();
  }

  function outdoor(object) {
    for (let node = object; node; node = node.parent) {
      if (/^(plaza-|coastline)/i.test(node.el?.id || '') ||
          node.el?.hasAttribute('cs-beach-view') || /^Café Sativa (Atlantic|coastal|sloping)/i.test(node.name)) return true;
    }
    return false;
  }

  async function loadProbe() {
    try {
      const response = await fetch('/environment/indoor-light.hdr');
      if (!response.ok) return;
      const hdr = readRadiance(await response.arrayBuffer());
      const generator = new THREE.PMREMGenerator(scene.renderer);
      const target = generator.fromEquirectangular(hdr);
      generator.dispose();
      hdr.dispose();

      const applied = new WeakSet();
      let pending = false;
      function apply() {
        pending = false;
        scene.object3D.traverse(object => {
          if (!object.isMesh || outdoor(object)) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) {
            if (!material.isMeshStandardMaterial || (material.transparent && !material.userData.indoorGlass) ||
                material.envMap || applied.has(material)) continue;
            const metallic = material.metalness > .15;
            const polished = material.roughness < .7 || Boolean(material.roughnessMap);
            if (!metallic && !polished) continue;
            applied.add(material);
            material.envMap = target.texture;
            material.envMapIntensity = material.userData.indoorReflectionIntensity ??
              (material.userData.indoorGlass ? .28 : metallic ? .32 : .17);
            material.needsUpdate = true;
          }
        });
      }
      function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(apply);
      }
      scene.addEventListener('model-loaded', schedule, true);
      scene.addEventListener('object3dset', schedule, true);
      apply();
      scene.dataset.indoorReflections = 'ready';
    } catch (error) {
      console.warn('Indoor reflections unavailable:', error.message);
    }
  }

  function scheduleLoad() {
    function initialize() {
      improveTextureFiltering();
      loadProbe();
    }
    if (window.requestIdleCallback) requestIdleCallback(initialize, { timeout: 1800 });
    else setTimeout(initialize, 50);
  }
  if (scene.renderer) scheduleLoad();
  else scene.addEventListener('render-target-loaded', scheduleLoad, { once: true });
})();