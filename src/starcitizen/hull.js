// A ship model from RSI's holo viewer (public/uploads/starcitizen/ships/*.glb: one mesh, positions only, metres, nose
// along ±z) as a welded geometry centred on its bounds, for the hangar (ship3d.js) and the BlightVeil fly-by
// (flyby3d.js). The positions are quantized (normalised int16, with the scale on the node), so they're read back as
// floats in metres before anything is computed from them: applyMatrix4 on the int16 attribute would clamp them to ±1.
import { Box3, BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function readHull(gltf) {
  gltf.scene.updateMatrixWorld(true);
  let mesh = null;
  gltf.scene.traverse((o) => {
    if (o.isMesh && !mesh) mesh = o;
  });
  const q = mesh.geometry.attributes.position;
  const pos = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) {
    pos[i * 3] = q.getX(i);
    pos[i * 3 + 1] = q.getY(i);
    pos[i * 3 + 2] = q.getZ(i);
  }
  let geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(pos, 3));
  geometry.setIndex(mesh.geometry.index);
  geometry.applyMatrix4(mesh.matrixWorld);
  geometry = mergeVertices(geometry);
  const bounds = new Box3().setFromBufferAttribute(geometry.attributes.position);
  const centre = bounds.getCenter(new Vector3());
  geometry.translate(-centre.x, -centre.y, -centre.z);
  bounds.translate(centre.negate());
  return { geometry, bounds };
}
