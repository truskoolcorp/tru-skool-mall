/* Corrective rest pose for character exports without articulated fingers. */
(() => {
  const posed = new WeakSet();

  function relaxHostHands(root, curlScale = 1) {
    root?.traverse(mesh => {
      if (!mesh.isSkinnedMesh || posed.has(mesh)) return;
      const { bones, boneInverses } = mesh.skeleton;
      const hands = ['Left', 'Right'].map((side, sideIndex) => {
        const index = bones.findIndex(bone => bone.name.endsWith(side + 'Hand'));
        const fingertip = bones.findIndex(bone => bone.name.endsWith(side + 'HandMiddle4'));
        if (index < 0 || fingertip < 0) return null;
        const toHand = boneInverses[index].clone().multiply(mesh.bindMatrix);
        const toMesh = toHand.clone().invert();
        const length = new THREE.Vector3().setFromMatrixPosition(boneInverses[fingertip].clone().invert())
          .applyMatrix4(boneInverses[index]).y;
        if (length <= 0) return null;
        const palm = new THREE.Vector3(0, -1, 0).transformDirection(boneInverses[index]);
        palm.y = 0;
        palm.normalize();
        return {
          index, toHand, toMesh, length,
          axis: new THREE.Vector3(0, 1, 0).cross(palm).normalize(),
          curl: (sideIndex === 0 ? .62 : .51) * curlScale,
          normalToHand: new THREE.Matrix3().getNormalMatrix(toHand),
          normalToMesh: new THREE.Matrix3().getNormalMatrix(toMesh),
        };
      }).filter(Boolean);
      if (!hands.length) return;

      const geometry = mesh.geometry.clone();
      const { position, normal, skinIndex, skinWeight } = geometry.attributes;
      const vertex = new THREE.Vector3();
      const surfaceNormal = new THREE.Vector3();
      const slots = ['getX', 'getY', 'getZ', 'getW'];
      for (let i = 0; i < position.count; i++) {
        for (const hand of hands) {
          let weight = 0;
          for (const slot of slots) {
            if (skinIndex[slot](i) === hand.index) weight += skinWeight[slot](i);
          }
          if (weight < .55) continue;
          vertex.fromBufferAttribute(position, i).applyMatrix4(hand.toHand);
          const joint = hand.length * .54;
          const extent = THREE.MathUtils.smoothstep(vertex.y, joint, hand.length * 1.02);
          if (!extent) continue;
          const angle = hand.curl * extent * weight;
          vertex.y -= joint;
          vertex.applyAxisAngle(hand.axis, angle);
          vertex.y += joint;
          vertex.applyMatrix4(hand.toMesh);
          position.setXYZ(i, vertex.x, vertex.y, vertex.z);
          if (normal) {
            surfaceNormal.fromBufferAttribute(normal, i).applyMatrix3(hand.normalToHand)
              .applyAxisAngle(hand.axis, angle).applyMatrix3(hand.normalToMesh).normalize();
            normal.setXYZ(i, surfaceNormal.x, surfaceNormal.y, surfaceNormal.z);
          }
          break;
        }
      }
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      mesh.geometry = geometry;
      posed.add(mesh);
    });
  }

  window.relaxHostHands = relaxHostHands;
})();
