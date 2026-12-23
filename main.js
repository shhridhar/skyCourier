// Renderer, input, game rules and animation loop
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x131a38, 0.008);
scene.background = new THREE.Color(0x131a38);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500);
const lights = buildLights(scene);
buildCity(scene);
const pad = buildPad(scene);
const drone = buildDrone(scene);
const $ = id => document.getElementById(id);
const clock = new THREE.Clock();
const keys = {};
let running = false, carrying, score, battery, heading, camMode = 0, night = true;

// Pick-up and drop points are on the roads between buildings
const spots = [[10, -30], [-30, 10], [50, 30], [-50, -50], [30, -70], [-70, 50], [70, -10], [10, 70], [-10, -70], [50, -50]];
let spot = 0;

function movePad() {
  const [x, z] = spots[spot++ % spots.length];
  pad.position.set(x, 0, z);
  const color = carrying ? 0x33ff88 : 0xffb020;
  pad.userData.ring.material.color.set(color);
  pad.userData.beam.material.color.set(color);
  $('task').textContent = carrying ? 'Deliver the parcel to the GREEN pad' : 'Pick up the parcel at the ORANGE pad';
}

function reset() {
  drone.group.position.set(10, 5, 8);
  drone.parcel.visible = carrying = false;
  score = spot = heading = 0;
  battery = 100;
  $('score').textContent = 0;
  movePad();
}

function end(text) {
  running = false;
  $('msg').textContent = text;
  $('start').textContent = 'PLAY AGAIN';
  $('screen').classList.remove('hide');
}

function hitsBuilding(p) {
  return buildings.some(b => Math.abs(p.x - b.x) < b.w / 2 + 1.5 && Math.abs(p.z - b.z) < b.d / 2 + 1.5 && p.y < b.h + 0.6);
}

function toggleNight() {
  night = !night;
  const color = night ? 0x131a38 : 0x9fd0ff;
  scene.background.set(color);
  scene.fog.color.set(color);
  lights.sun.intensity = night ? 1.6 : 2.8;
  lights.sky.intensity = night ? 0.9 : 1.6;
}

function update(dt) {
  const d = drone.group;
  const axis = (plus, minus) => (keys[plus] ? 1 : 0) - (keys[minus] ? 1 : 0);
  heading += axis('KeyA', 'KeyD') * 2.2 * dt;
  const forward = axis('KeyW', 'KeyS');
  const next = d.position.clone();
  next.x -= Math.sin(heading) * forward * 16 * dt;
  next.z -= Math.cos(heading) * forward * 16 * dt;
  next.y += (axis('Space', 'ShiftLeft')) * 10 * dt;
  next.x = THREE.MathUtils.clamp(next.x, -105, 105);
  next.z = THREE.MathUtils.clamp(next.z, -105, 105);
  next.y = THREE.MathUtils.clamp(next.y, 1.3, 40);
  if (hitsBuilding(next)) battery -= 15 * dt; // bumping a building drains battery
  else d.position.copy(next);
  d.rotation.set(-forward * 0.2, heading, axis('KeyA', 'KeyD') * 0.15, 'YXZ');
  battery -= 1.1 * dt;

  // Reach the pad: fly low inside its circle
  if (Math.hypot(d.position.x - pad.position.x, d.position.z - pad.position.z) < 3 && d.position.y < 3) {
    if (carrying) {
      $('score').textContent = ++score;
      battery = Math.min(100, battery + 30);
    }
    carrying = !carrying;
    drone.parcel.visible = carrying;
    if (score === 5) end('All 5 parcels delivered. You win!');
    else movePad();
  }
  if (battery <= 0) end('Battery empty. Try again!');
  $('bat').value = battery;
}

function moveCamera(snap) {
  const d = drone.group.position;
  const offsets = [[0, 5, 12], [0, 40, 18], [0, 0.4, -1.3]]; // chase, top, front view
  const off = new THREE.Vector3(...offsets[camMode]).applyAxisAngle(new THREE.Vector3(0, 1, 0), heading);
  camera.position.lerp(off.add(d), snap || camMode === 2 ? 1 : 0.1);
  const look = camMode === 2
    ? new THREE.Vector3(d.x - Math.sin(heading) * 10, d.y, d.z - Math.cos(heading) * 10)
    : d;
  camera.lookAt(look);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  drone.props.forEach(p => (p.rotation.y += 30 * dt));
  pad.userData.ring.position.y = 0.6 + Math.sin(clock.elapsedTime * 3) * 0.2;
  if (running) update(dt);
  moveCamera(false);
  renderer.render(scene, camera);
}

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
  if (e.code === 'KeyC') camMode = (camMode + 1) % 3;
  if (e.code === 'KeyN') toggleNight();
  if (e.code === 'KeyR') reset();
});
addEventListener('keyup', e => (keys[e.code] = false));
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
$('start').onclick = () => { reset(); running = true; $('screen').classList.add('hide'); $('start').blur(); };

reset();
moveCamera(true);
animate();
