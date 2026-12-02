import * as THREE from 'three';

const canvas = document.querySelector('#tree-canvas');
const stage = document.querySelector('#stage');
const loading = document.querySelector('#loading');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x121b24, 0.035);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 3.8, 10.8);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

scene.add(new THREE.HemisphereLight(0xdde9ff, 0x17251c, 2.0));
const keyLight = new THREE.DirectionalLight(0xffe3b5, 3.0);
keyLight.position.set(-4, 8, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0x9fc6bc, 32, 15);
rimLight.position.set(4, 4, -4);
scene.add(rimLight);
const warmLight = new THREE.PointLight(0xffc477, 22, 12);
warmLight.position.set(-3, 2, 4);
scene.add(warmLight);

const treeRoot = new THREE.Group();
scene.add(treeRoot);

// Ground and soft pedestal
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(8, 64),
  new THREE.MeshStandardMaterial({ color: 0x18232a, roughness: 0.92 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
ground.receiveShadow = true;
scene.add(ground);

const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(1.12, 1.25, 0.22, 64),
  new THREE.MeshStandardMaterial({ color: 0x55402c, roughness: 0.55, metalness: 0.15 })
);
pedestal.position.y = 0.03;
pedestal.castShadow = true;
treeRoot.add(pedestal);

const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.18, 0.25, 1.35, 12),
  new THREE.MeshStandardMaterial({ color: 0x56351f, roughness: 1 })
);
trunk.position.y = 0.75;
trunk.castShadow = true;
treeRoot.add(trunk);

const greenMats = [
  new THREE.MeshStandardMaterial({ color: 0x173f2e, roughness: 0.96 }),
  new THREE.MeshStandardMaterial({ color: 0x205239, roughness: 0.95 }),
  new THREE.MeshStandardMaterial({ color: 0x285d40, roughness: 0.94 })
];
const branchMat = new THREE.MeshStandardMaterial({ color: 0x214a34, roughness: 1 });
const needleMat = [
  new THREE.MeshStandardMaterial({ color: 0x285b3d, roughness: 0.9 }),
  new THREE.MeshStandardMaterial({ color: 0x356b49, roughness: 0.9 }),
  new THREE.MeshStandardMaterial({ color: 0x1b4933, roughness: 0.95 })
];

// Seven overlapping, slightly irregular tiers create a full evergreen silhouette.
const tiers = [
  { y: 1.05, h: 1.55, r: 1.55 },
  { y: 1.85, h: 1.48, r: 1.38 },
  { y: 2.65, h: 1.38, r: 1.19 },
  { y: 3.38, h: 1.28, r: 1.00 },
  { y: 4.05, h: 1.16, r: 0.82 },
  { y: 4.67, h: 1.02, r: 0.63 },
  { y: 5.20, h: 0.92, r: 0.43 }
];

tiers.forEach((tier, tierIndex) => {
  const baseGeo = new THREE.ConeGeometry(tier.r, tier.h, 14, 5);
  const base = new THREE.Mesh(baseGeo, greenMats[tierIndex % greenMats.length]);
  base.position.y = tier.y + tier.h * 0.32;
  base.scale.set(1, 1, 1);
  base.castShadow = true;
  base.receiveShadow = true;
  treeRoot.add(base);

  // Short outward branch sprays around each tier.
  const count = 44 + (6 - tierIndex) * 2;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + tierIndex * 0.31;
    const yFrac = 0.15 + Math.random() * 0.68;
    const y = tier.y + yFrac * tier.h;
    const radiusAtY = tier.r * (1 - yFrac * 0.82);
    const length = 0.28 + Math.random() * 0.22;
    const branch = new THREE.Mesh(new THREE.ConeGeometry(0.105, length, 5), branchMat);
    branch.position.set(Math.cos(a) * radiusAtY, y, Math.sin(a) * radiusAtY);
    branch.rotation.z = -Math.cos(a) * 0.95;
    branch.rotation.x = Math.sin(a) * 0.95;
    branch.rotation.y = a;
    branch.scale.set(1, 1.0, 0.72);
    treeRoot.add(branch);

    // Fine needle clusters at branch tips.
    for (let k = 0; k < 3; k++) {
      const needle = new THREE.Mesh(
        new THREE.ConeGeometry(0.045 + Math.random() * 0.025, 0.24 + Math.random() * 0.18, 5),
        needleMat[(i + k + tierIndex) % needleMat.length]
      );
      const spread = length * (0.55 + k * 0.2);
      needle.position.set(
        Math.cos(a) * (radiusAtY + spread),
        y - 0.04 + (Math.random() - 0.5) * 0.13,
        Math.sin(a) * (radiusAtY + spread)
      );
      needle.rotation.z = -Math.cos(a) * 0.9 - 0.35;
      needle.rotation.x = Math.sin(a) * 0.9 + 0.2;
      needle.rotation.y = a + (Math.random() - 0.5) * 0.7;
      needle.castShadow = true;
      treeRoot.add(needle);
    }
  }
});

// Ornaments distributed over the tree surface.
const ornamentColors = [0xb94c3e, 0xd9b36e, 0xe8dfc7, 0x9d2934, 0x8d9f91];
const ornamentMats = ornamentColors.map(c => new THREE.MeshStandardMaterial({
  color: c, metalness: 0.62, roughness: 0.24
}));
for (let i = 0; i < 42; i++) {
  const tier = tiers[Math.floor(Math.random() * tiers.length)];
  const yFrac = 0.22 + Math.random() * 0.62;
  const y = tier.y + yFrac * tier.h;
  const radius = tier.r * (1 - yFrac * 0.82) + 0.07;
  const a = Math.random() * Math.PI * 2;
  const size = 0.065 + Math.random() * 0.055;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), ornamentMats[i % ornamentMats.length]);
  ball.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
  ball.castShadow = true;
  treeRoot.add(ball);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(size * .22, size * .22, size * .28, 8),
    new THREE.MeshStandardMaterial({ color: 0xc6a66f, metalness: .8, roughness: .3 }));
  cap.position.copy(ball.position); cap.position.y += size * 1.08;
  treeRoot.add(cap);
}

// Warm fairy lights spiral around the tree.
const lightGroup = new THREE.Group();
treeRoot.add(lightGroup);
const bulbGeo = new THREE.SphereGeometry(0.035, 10, 8);
const bulbMats = [
  new THREE.MeshBasicMaterial({ color: 0xffd58a }),
  new THREE.MeshBasicMaterial({ color: 0xfff0c4 }),
  new THREE.MeshBasicMaterial({ color: 0xe6a96c })
];
for (let i = 0; i < 125; i++) {
  const t = i / 124;
  const y = 1.12 + t * 4.75;
  const radius = 1.42 * (1 - t) + 0.055;
  const a = t * Math.PI * 2 * 8.5;
  const bulb = new THREE.Mesh(bulbGeo, bulbMats[i % bulbMats.length]);
  bulb.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
  lightGroup.add(bulb);
}

// Star topper
const star = new THREE.Group();
const starMat = new THREE.MeshStandardMaterial({ color: 0xf4d28a, emissive: 0x9a6424, emissiveIntensity: 0.65, metalness: .72, roughness: .25 });
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const r = i % 2 === 0 ? 0.31 : 0.14;
  const a = Math.PI / 2 + i * Math.PI / 5;
  const x = Math.cos(a) * r, y = Math.sin(a) * r;
  if (i === 0) starShape.moveTo(x, y); else starShape.lineTo(x, y);
}
starShape.closePath();
const starMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.07, bevelEnabled: true, bevelSegments: 2, bevelSize: .025, bevelThickness: .025 }), starMat);
star.add(starMesh);
star.position.set(0, 6.18, 0);
treeRoot.add(star);
const starGlow = new THREE.PointLight(0xffd58a, 4, 3);
starGlow.position.set(0, 6.25, 0.2);
treeRoot.add(starGlow);

// A few floating snow particles in the background.
const snowGeo = new THREE.BufferGeometry();
const snowPositions = [];
for (let i = 0; i < 240; i++) {
  snowPositions.push((Math.random() - .5) * 12, Math.random() * 8, (Math.random() - .5) * 8);
}
snowGeo.setAttribute('position', new THREE.Float32BufferAttribute(snowPositions, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xe9edf0, size: 0.025, transparent: true, opacity: .7 }));
scene.add(snow);

let dragging = false, previousX = 0, previousY = 0;
let targetRotY = -0.35, targetRotX = 0;
let currentRotY = targetRotY, currentRotX = 0;
stage.addEventListener('pointerdown', e => {
  dragging = true; previousX = e.clientX; previousY = e.clientY;
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - previousX, dy = e.clientY - previousY;
  targetRotY += dx * 0.009;
  targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.004, -0.22, 0.22);
  previousX = e.clientX; previousY = e.clientY;
});
const stopDrag = () => { dragging = false; };
stage.addEventListener('pointerup', stopDrag);
stage.addEventListener('pointercancel', stopDrag);
stage.addEventListener('lostpointercapture', stopDrag);

document.querySelector('#reset-view').addEventListener('click', () => {
  targetRotY = -0.35; targetRotX = 0;
});
let lightsOn = true;
document.querySelector('#toggle-lights').addEventListener('click', e => {
  lightsOn = !lightsOn;
  lightGroup.visible = lightsOn;
  starGlow.visible = lightsOn;
  e.currentTarget.setAttribute('aria-pressed', String(lightsOn));
  e.currentTarget.innerHTML = lightsOn ? '<span>✧</span> เปิดไฟประดับ' : '<span>✧</span> ปิดไฟประดับ';
});

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  currentRotY += (targetRotY - currentRotY) * 0.09;
  currentRotX += (targetRotX - currentRotX) * 0.09;
  treeRoot.rotation.y = currentRotY;
  treeRoot.rotation.x = currentRotX;
  star.rotation.y = Math.sin(t * 1.1) * 0.12;
  starGlow.intensity = lightsOn ? 3.5 + Math.sin(t * 3) * .8 : 0;
  const positions = snow.geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    let y = positions.getY(i) - 0.006;
    if (y < 0) y = 8;
    positions.setY(i, y);
  }
  positions.needsUpdate = true;
  renderer.render(scene, camera);
}
animate();
loading.classList.add('hidden');
setTimeout(() => loading.remove(), 500);
