// City, lights and delivery pads
const buildings = [];
// Simple seeded random so the city is the same on every run
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function mesh(geometry, color, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color }));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function buildCity(scene) {
  const ground = mesh(new THREE.PlaneGeometry(240, 240), 0x2b3038, scene);
  ground.rotation.x = -Math.PI / 2;
  const colors = [0x4a6fa5, 0x8c5e8a, 0x5b8c6e, 0xb0714f, 0x6c6f93];
  const windowGeo = new THREE.PlaneGeometry(0.9, 1.1);
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffdf80 });
  for (let x = -100; x <= 100; x += 20) {
    for (let z = -100; z <= 100; z += 20) {
      if (Math.abs(x) <= 10 && Math.abs(z) <= 10) continue; // free area at start
      const w = 7 + rand() * 4, d = 7 + rand() * 4, h = 6 + rand() * 22;
      mesh(new THREE.BoxGeometry(w, h, d), colors[Math.floor(rand() * 5)], scene, x, h / 2, z);
      for (let y = 2; y < h - 1; y += 3) {
        for (let k = -w / 2 + 1.5; k < w / 2 - 0.5; k += 2.2) {
          if (rand() < 0.5) continue;
          const win = new THREE.Mesh(windowGeo, windowMat);
          win.position.set(x + k, y, z + d / 2 + 0.02);
          scene.add(win);
        }
      }
      buildings.push({ x, z, w, d, h });
    }
  }
}

function buildLights(scene) {
  const sky = new THREE.HemisphereLight(0xbfd4ff, 0x303040, 0.9);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(40, 80, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, far: 250 });
  scene.add(sky, sun);
  return { sky, sun };
}

function buildPad(scene) {
  const pad = new THREE.Group();
  mesh(new THREE.CylinderGeometry(3, 3, 0.4, 32), 0x222222, pad, 0, 0.2);
  const ring = mesh(new THREE.TorusGeometry(2.6, 0.25, 8, 40), 0xffb020, pad, 0, 0.5);
  ring.rotation.x = Math.PI / 2;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 40, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  beam.position.y = 20;
  pad.add(beam);
  pad.userData = { ring, beam };
  scene.add(pad);
  return pad;
}
