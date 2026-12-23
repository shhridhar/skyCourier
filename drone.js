// Hierarchical drone model: body -> arms -> propellers, plus the parcel
function buildDrone(scene) {
  const drone = new THREE.Group();
  mesh(new THREE.BoxGeometry(1.6, 0.6, 1.6), 0xeeeeee, drone);
  mesh(new THREE.SphereGeometry(0.35, 16, 16), 0x2299ff, drone, 0, 0, -0.85); // camera eye (front)
  const props = [];
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const arm = mesh(new THREE.BoxGeometry(1.6, 0.15, 0.2), 0x333333, drone, x * 0.9, 0, z * 0.9);
    arm.rotation.y = -Math.atan2(z, x);
    const prop = new THREE.Group();
    prop.position.set(x * 1.45, 0.3, z * 1.45);
    mesh(new THREE.BoxGeometry(1.4, 0.05, 0.14), 0xff5533, prop);
    drone.add(prop);
    props.push(prop);
  }
  const parcel = mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), 0xc49a6c, drone, 0, -0.75, 0);
  parcel.visible = false;
  scene.add(drone);
  return { group: drone, props, parcel };
}
