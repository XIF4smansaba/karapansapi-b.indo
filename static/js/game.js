// ============================================================================
// DETEKSI MOBILE & AUDIO SYNTHESIZER
// ============================================================================
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 768;
let soundEnabled = true;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playTone(freq, type = 'sine', duration = 0.12, vol = 0.14) {
  if (!soundEnabled) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playFanfare() {
  if (!soundEnabled) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
    setTimeout(() => playTone(n, 'triangle', 0.22, 0.16), i * 95);
  });
}

function playPowerupSound() {
  if (!soundEnabled) return;
  [587.33, 783.99, 1174.66].forEach((n, i) => {
    setTimeout(() => playTone(n, 'sine', 0.14, 0.15), i * 60);
  });
}

function playCrashSound() {
  if (!soundEnabled) return;
  playTone(150, 'sawtooth', 0.22, 0.18);
  setTimeout(() => playTone(95, 'square', 0.18, 0.14), 70);
}

// ============================================================================
// SISTEM KONFETI MERIAH
// ============================================================================
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiParticles = [];

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeConfetti();

function triggerConfetti(jumlah = 80) {
  const maxCount = isMobile ? Math.floor(jumlah * 0.65) : jumlah;
  const colors = ['#facc15', '#ef4444', '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#ffffff'];
  for (let i = 0; i < maxCount; i++) {
    confettiParticles.push({
      x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 140,
      y: window.innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 15,
      vy: -Math.random() * 14 - 4,
      size: Math.random() * 7 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 14,
      life: 1.0
    });
  }
}

function updateConfetti() {
  if (confettiParticles.length === 0) return;
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.35;
    p.rot += p.vrot;
    p.life -= 0.012;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rot * Math.PI) / 180);
    confettiCtx.globalAlpha = Math.max(0, p.life);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    confettiCtx.restore();

    if (p.life <= 0 || p.y > confettiCanvas.height + 20) confettiParticles.splice(i, 1);
  }
}

// ============================================================================
// INISIALISASI SCENE 3D (OPTIMASI DESKTOP & HANDPHONE)
// ============================================================================
const container = document.getElementById('game-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x47c1ff);
scene.fog = new THREE.Fog(0x7ad6ff, 50, 138);

function isPortrait() {
  return window.innerHeight > window.innerWidth;
}

const camera = new THREE.PerspectiveCamera(
  isPortrait() ? 70 : 56,
  window.innerWidth / window.innerHeight,
  0.1,
  220
);

function syncCameraBase() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = isPortrait() ? 70 : 56;
  camera.position.z = isPortrait() ? 11.4 : 9.2;
  camera.updateProjectionMatrix();
}
syncCameraBase();
camera.position.y = isPortrait() ? 6.0 : 5.2;
camera.lookAt(0, 1.6, -12);

const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
container.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xfffdf2, 0x3a7d1c, 0.92);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff6d6, 1.32);
dirLight.position.set(22, 36, 18);
dirLight.castShadow = true;
const shadowRes = isMobile ? 512 : 1024;
dirLight.shadow.mapSize.width = shadowRes;
dirLight.shadow.mapSize.height = shadowRes;
dirLight.shadow.camera.near = 6;
dirLight.shadow.camera.far = 115;
dirLight.shadow.camera.left = -24;
dirLight.shadow.camera.right = 24;
dirLight.shadow.camera.top = 32;
dirLight.shadow.camera.bottom = -32;
dirLight.shadow.bias = -0.0004;
scene.add(dirLight);

function lowPolyMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0
  });
}

// Matahari & Awan Low-Poly
const sunMesh = new THREE.Mesh(
  new THREE.IcosahedronGeometry(4.6, 1),
  new THREE.MeshBasicMaterial({ color: 0xfef08a })
);
sunMesh.position.set(20, 32, -100);
scene.add(sunMesh);

const cloudList = [];
const MAT_CLOUD = lowPolyMat(0xffffff, { roughness: 0.95 });
function buatAwan(x, y, z, scale = 1) {
  const awan = new THREE.Group();
  [
    [0, 0, 0, 1.6], [-1.35, -0.2, 0.2, 1.2], [1.35, -0.2, -0.1, 1.25], [0.35, 0.65, 0, 1.1]
  ].forEach(([cx, cy, cz, r]) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), MAT_CLOUD);
    s.position.set(cx, cy, cz);
    awan.add(s);
  });
  awan.position.set(x, y, z);
  awan.scale.setScalar(scale);
  scene.add(awan);
  cloudList.push(awan);
}
buatAwan(-14, 17, -46, 1.1);
buatAwan(10, 19, -62, 1.2);
buatAwan(-4, 21, -85, 1.0);
buatAwan(18, 16, -95, 0.9);

// ============================================================================
// PALET MATERIAL STYLIZED MADURA
// ============================================================================
const LANES = [-2.2, 0, 2.2];
const MAT_WOOD_DARK = lowPolyMat(0x6e3210, { roughness: 0.85 });
const MAT_WOOD_LIGHT = lowPolyMat(0xa8551f, { roughness: 0.8 });
const MAT_BAMBOO = lowPolyMat(0x84a93c, { roughness: 0.78 });
const MAT_HAY = lowPolyMat(0xeab308, { roughness: 0.88 });
const MAT_MUD = lowPolyMat(0x5c3a21, { roughness: 0.35, metalness: 0.1 });
const MAT_GOLD = lowPolyMat(0xfacc15, { metalness: 0.58, roughness: 0.24, emissive: 0x854d0e, emissiveIntensity: 0.2 });
const MAT_BRICK = lowPolyMat(0xb92b27, { roughness: 0.68 });
const MAT_RED = lowPolyMat(0xe63946, { roughness: 0.6 });
const MAT_WHITE = lowPolyMat(0xffffff, { roughness: 0.72 });
const MAT_CREAM = lowPolyMat(0xfef3c7, { roughness: 0.85 });
const MAT_PINE_1 = lowPolyMat(0x15803d, { roughness: 0.75 });
const MAT_PINE_2 = lowPolyMat(0x22c55e, { roughness: 0.75 });
const MAT_PINE_3 = lowPolyMat(0x4ade80, { roughness: 0.75 });
const MAT_PINE_4 = lowPolyMat(0x16a34a, { roughness: 0.75 });
const MAT_ROCK = lowPolyMat(0x7c8a99, { roughness: 0.88 });
const MAT_ROCK_DARK = lowPolyMat(0x52606d, { roughness: 0.9 });

// ============================================================================
// MODEL 3D: SAPI KARAPAN, KERETA KALELES, JOKI SAKERA, & SAPI HITAM PENGEJAR
// ============================================================================
function buatSapi(warnaBadan, warnaTanduk, isRival = false) {
  const sapi = new THREE.Group();
  const bodyMat = lowPolyMat(warnaBadan, {
    roughness: isRival ? 0.36 : 0.62,
    metalness: isRival ? 0.2 : 0.05
  });

  const bodyGroup = new THREE.Group();

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.52, 1.38, 7), bodyMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 1.08;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  const dada = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), bodyMat);
  dada.position.set(0, 1.09, -0.68);
  dada.castShadow = true;
  bodyGroup.add(dada);

  const pinggul = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), bodyMat);
  pinggul.position.set(0, 1.06, 0.68);
  pinggul.castShadow = true;
  bodyGroup.add(pinggul);

  const punuk = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.44, 6), bodyMat);
  punuk.position.set(0, 1.62, -0.4);
  bodyGroup.add(punuk);

  const kepala = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), bodyMat);
  kepala.scale.set(0.95, 0.92, 1.2);
  kepala.position.set(0, 1.44, -1.16);
  kepala.castShadow = true;
  bodyGroup.add(kepala);

  const moncong = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.34, 0.34),
    lowPolyMat(isRival ? 0x3f3f46 : 0xfca5a5)
  );
  moncong.position.set(0, 1.26, -1.56);
  bodyGroup.add(moncong);

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: isRival ? 0xfef08a : 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: isRival ? 0xdc2626 : 0x111827 });
  [-0.22, 0.22].forEach((ex) => {
    const mata = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), eyeWhiteMat);
    mata.position.set(ex, 1.54, -1.48);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.09), pupilMat);
    pupil.position.set(ex, 1.54, -1.52);
    bodyGroup.add(mata, pupil);
  });

  [-0.44, 0.44].forEach((ex) => {
    const telinga = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 4), bodyMat);
    telinga.rotation.z = ex > 0 ? -1.3 : 1.3;
    telinga.position.set(ex, 1.56, -1.08);
    bodyGroup.add(telinga);
  });

  const tandukMat = lowPolyMat(warnaTanduk, { roughness: 0.35 });
  [-0.36, 0.36].forEach((tx) => {
    const tanduk = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.62, 5), tandukMat);
    tanduk.position.set(tx, 1.88, -1.1);
    tanduk.rotation.z = tx > 0 ? -0.55 : 0.55;
    tanduk.rotation.x = 0.22;
    bodyGroup.add(tanduk);
  });

  if (!isRival) {
    const mahkota = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 4, 8, Math.PI), MAT_GOLD);
    mahkota.position.set(0, 1.76, -1.12);
    bodyGroup.add(mahkota);

    const hiasanDahi = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), MAT_RED);
    hiasanDahi.position.set(0, 1.78, -1.35);
    bodyGroup.add(hiasanDahi);

    const kalung = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.085, 4, 8), MAT_RED);
    kalung.position.set(0, 1.14, -0.84);
    bodyGroup.add(kalung);

    const lonceng = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), MAT_GOLD);
    lonceng.position.set(0, 0.72, -0.92);
    bodyGroup.add(lonceng);
  }

  const ekor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 0.72, 5),
    lowPolyMat(isRival ? 0x09090b : 0x29150b)
  );
  ekor.position.set(0, 0.96, 1.18);
  ekor.rotation.x = 0.45;
  bodyGroup.add(ekor);

  sapi.add(bodyGroup);

  const kakiList = [];
  const kakiMat = lowPolyMat(isRival ? 0x18181b : 0x451a03);
  [
    [-0.29, -0.58], [0.29, -0.58],
    [-0.29, 0.58], [0.29, 0.58]
  ].forEach(([kx, kz]) => {
    const kaki = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.86, 5), kakiMat);
    kaki.position.set(kx, 0.43, kz);
    kaki.castShadow = true;
    sapi.add(kaki);
    kakiList.push(kaki);
  });

  sapi.userData = { kaki: kakiList, body: bodyGroup, ekor };
  return sapi;
}

const playerGroup = new THREE.Group();
const sapiKiri = buatSapi(0xc25914, 0xfef3c7);
sapiKiri.position.set(-0.62, 0, -0.75);
const sapiKanan = buatSapi(0xa6440d, 0xfef3c7);
sapiKanan.position.set(0.62, 0, -0.75);
playerGroup.add(sapiKiri, sapiKanan);

const pangonong = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 2.05, 6), MAT_WOOD_DARK);
pangonong.rotation.z = Math.PI / 2;
pangonong.position.set(0, 1.52, -1.25);
playerGroup.add(pangonong);

const hiasanTengah = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), MAT_GOLD);
hiasanTengah.position.set(0, 1.68, -1.25);
playerGroup.add(hiasanTengah);

[-0.42, 0.42].forEach((bx) => {
  const bilah = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 2.7, 5), MAT_WOOD_LIGHT);
  bilah.rotation.x = Math.PI / 2 - 0.14;
  bilah.position.set(bx, 0.72, 0.15);
  bilah.castShadow = true;
  playerGroup.add(bilah);
});
const pijakan = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.15, 0.98), MAT_WOOD_DARK);
pijakan.position.set(0, 0.42, 1.12);
pijakan.castShadow = true;
playerGroup.add(pijakan);

const lisEmas = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.07, 1.02), MAT_GOLD);
lisEmas.position.set(0, 0.49, 1.12);
playerGroup.add(lisEmas);

const sandaranBelakang = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.25, 0.1), MAT_RED);
sandaranBelakang.position.set(0, 0.62, 1.56);
playerGroup.add(sandaranBelakang);

const jokiGroup = new THREE.Group();
const tubuhJoki = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.84, 6), MAT_RED);
tubuhJoki.position.set(0, 1.26, 1.12);
tubuhJoki.castShadow = true;
jokiGroup.add(tubuhJoki);

[1.12, 1.38].forEach((gy) => {
  const strip = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.34, 0.11, 6), MAT_WHITE);
  strip.position.set(0, gy, 1.12);
  jokiGroup.add(strip);
});

const kepalaJoki = new THREE.Mesh(new THREE.DodecahedronGeometry(0.31, 0), lowPolyMat(0xfdba74));
kepalaJoki.position.set(0, 1.94, 1.12);
jokiGroup.add(kepalaJoki);

const odheng = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.35, 0.2, 6), lowPolyMat(0x991b1b));
odheng.position.set(0, 2.12, 1.12);
jokiGroup.add(odheng);

playerGroup.add(jokiGroup);

const shieldAura = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.85, 1),
  new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.28 })
);
shieldAura.position.set(0, 1.2, 0);
shieldAura.visible = false;
playerGroup.add(shieldAura);

playerGroup.scale.set(1.22, 1.22, 1.22);
scene.add(playerGroup);

const rivalGroup = buatSapi(0x1c1d21, 0xfef08a, true);
rivalGroup.scale.set(1.4, 1.4, 1.4);
rivalGroup.position.set(0, 0, 6.2);
scene.add(rivalGroup);

// ============================================================================
// LINTASAN KUNING KEEMASAN BERTEKSTUR HALUS + PAGAR INSTANCED MESH
// ============================================================================
function buatTeksturLintasan() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#d97706');
  grad.addColorStop(0.15, '#f59e0b');
  grad.addColorStop(0.5, '#fbbf24');
  grad.addColorStop(0.85, '#f59e0b');
  grad.addColorStop(1, '#d97706');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,53,15,0.09)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, Math.random() * 8 + 2, Math.random() * 14 + 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 36);
  return tex;
}

const trackTexture = buatTeksturLintasan();

const grassFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(280, 280),
  lowPolyMat(0x5bb81c, { roughness: 0.92 })
);
grassFloor.rotation.x = -Math.PI / 2;
grassFloor.position.set(0, -0.06, -70);
grassFloor.receiveShadow = true;
scene.add(grassFloor);

const trackFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(7.2, 280),
  new THREE.MeshStandardMaterial({ map: trackTexture, roughness: 0.82 })
);
trackFloor.rotation.x = -Math.PI / 2;
trackFloor.position.set(0, 0, -70);
trackFloor.receiveShadow = true;
scene.add(trackFloor);

[-1.1, 1.1].forEach((lx) => {
  const line = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 280),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb })
  );
  line.rotation.x = -Math.PI / 2;
  line.position.set(lx, 0.02, -70);
  scene.add(line);
});

[-3.75, 3.75].forEach((px) => {
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 280), MAT_WOOD_LIGHT);
  railTop.position.set(px, 0.58, -70);
  railTop.castShadow = true;
  railTop.receiveShadow = true;
  scene.add(railTop);

  const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 280), MAT_WOOD_DARK);
  railMid.position.set(px, 0.28, -70);
  scene.add(railMid);
});

const POST_COUNT_PER_SIDE = 30;
const postGeo = new THREE.BoxGeometry(0.32, 0.82, 0.32);
const railPostMesh = new THREE.InstancedMesh(postGeo, MAT_WOOD_DARK, POST_COUNT_PER_SIDE * 2);
railPostMesh.castShadow = true;
railPostMesh.receiveShadow = true;
const postZPositions = [];
const dummyObj = new THREE.Object3D();

for (let i = 0; i < POST_COUNT_PER_SIDE; i++) postZPositions.push(12 - i * 5);

function updateRailPosts(scrollDelta) {
  let idx = 0;
  for (let i = 0; i < POST_COUNT_PER_SIDE; i++) {
    postZPositions[i] += scrollDelta;
    if (postZPositions[i] > 14) postZPositions[i] -= POST_COUNT_PER_SIDE * 5;
    const z = postZPositions[i];

    dummyObj.position.set(-3.75, 0.41, z);
    dummyObj.updateMatrix();
    railPostMesh.setMatrixAt(idx++, dummyObj.matrix);

    dummyObj.position.set(3.75, 0.41, z);
    dummyObj.updateMatrix();
    railPostMesh.setMatrixAt(idx++, dummyObj.matrix);
  }
  railPostMesh.instanceMatrix.needsUpdate = true;
}
updateRailPosts(0);
scene.add(railPostMesh);

// ============================================================================
// LINGKUNGAN MADURA
// ============================================================================
const sceneryList = [];
const plankList = [];
const animatedFlags = [];
const animatedFoliage = [];
const animatedCrowd = [];

for (let z = 12; z > -132; z -= 5) {
  const plank = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.035, 0.34), lowPolyMat(0xd97706));
  plank.position.set(0, 0.012, z);
  plank.receiveShadow = true;
  scene.add(plank);
  plankList.push(plank);
}

const PINE_PALETTE = [MAT_PINE_1, MAT_PINE_2, MAT_PINE_3, MAT_PINE_4];
function buatPohonPinus(x, z, scale = 1) {
  const g = new THREE.Group();
  const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.44, 2.3, 6), MAT_WOOD_DARK);
  batang.position.y = 1.15;
  batang.castShadow = true;
  g.add(batang);

  const daunGroup = new THREE.Group();
  const baseIdx = Math.floor(Math.random() * 2);
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.25, 2.9, 6), PINE_PALETTE[baseIdx]);
  c1.position.y = 3.0;
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.6, 6), PINE_PALETTE[baseIdx + 1]);
  c2.position.y = 4.55;
  c2.castShadow = true;
  const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.1, 6), PINE_PALETTE[baseIdx + 2]);
  c3.position.y = 5.9;
  c3.castShadow = true;

  daunGroup.add(c1, c2, c3);
  g.add(daunGroup);
  animatedFoliage.push(daunGroup);

  g.position.set(x, 0, z);
  g.rotation.y = Math.random() * Math.PI;
  g.scale.setScalar(scale);
  scene.add(g);
  sceneryList.push(g);
}

function buatRumahTaneyanLanjhang(x, z, rotY) {
  const g = new THREE.Group();
  const pondasi = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 4.6), MAT_ROCK_DARK);
  pondasi.position.y = 0.275;
  g.add(pondasi);

  const dinding = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.5, 3.0), MAT_CREAM);
  dinding.position.set(0, 1.8, -0.45);
  dinding.castShadow = true;
  g.add(dinding);

  const pintu = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.14), MAT_WOOD_DARK);
  pintu.position.set(0, 1.42, 1.06);
  g.add(pintu);

  [-1.65, 1.65].forEach((wx) => {
    const jendela = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.14), MAT_WOOD_LIGHT);
    jendela.position.set(wx, 1.85, 1.06);
    g.add(jendela);
  });

  [-2.5, -0.9, 0.9, 2.5].forEach((px) => {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.45, 6), MAT_WOOD_DARK);
    tiang.position.set(px, 1.78, 1.95);
    g.add(tiang);
  });

  const atapBawah = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.35, 5.0), MAT_BRICK);
  atapBawah.position.set(0, 3.15, 0.15);
  g.add(atapBawah);

  const atapUtama = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.2, 4), MAT_BRICK);
  atapUtama.scale.set(1.2, 1.0, 0.95);
  atapUtama.rotation.y = Math.PI / 4;
  atapUtama.position.set(0, 4.35, 0.1);
  atapUtama.castShadow = true;
  g.add(atapUtama);

  const wuwungan = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 0.24), MAT_GOLD);
  wuwungan.position.set(0, 5.45, 0.1);
  g.add(wuwungan);

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  scene.add(g);
  sceneryList.push(g);
}

function buatBatuDanSemak(x, z) {
  const g = new THREE.Group();
  const batu1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), MAT_ROCK);
  batu1.scale.set(1.2, 0.85, 1.0);
  batu1.position.set(0, 0.55, 0);
  batu1.castShadow = true;
  g.add(batu1);

  const semak = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), MAT_PINE_2);
  semak.scale.set(1.3, 0.75, 1.2);
  semak.position.set(-0.75, 0.4, 0.35);
  g.add(semak);

  const batangJamur = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 5), MAT_WHITE);
  batangJamur.position.set(0.3, 0.2, 0.85);
  const topiJamur = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.3, 6), MAT_RED);
  topiJamur.position.set(0.3, 0.48, 0.85);
  g.add(batangJamur, topiJamur);

  g.position.set(x, 0, z);
  scene.add(g);
  sceneryList.push(g);
}

function buatOrnamenSapi(x, z) {
  const g = new THREE.Group();
  const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.2, 6), MAT_WOOD_DARK);
  tiang.position.y = 1.6;
  g.add(tiang);

  const perisai = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.2, 6), MAT_RED);
  perisai.rotation.x = Math.PI / 2;
  perisai.position.y = 3.0;
  g.add(perisai);

  const ringEmas = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 4, 6), MAT_GOLD);
  ringEmas.position.y = 3.0;
  g.add(ringEmas);

  const kepala = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.65, 0.28), MAT_PINE_1);
  kepala.position.set(0, 2.95, 0.12);
  g.add(kepala);

  [-0.46, 0.46].forEach((tx) => {
    const tanduk = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.62, 4), MAT_WHITE);
    tanduk.position.set(tx, 3.45, 0.12);
    tanduk.rotation.z = tx > 0 ? -0.6 : 0.6;
    g.add(tanduk);
  });

  g.position.set(x, 0, z);
  scene.add(g);
  sceneryList.push(g);
}

const CROWD_COLORS = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xf97316, 0xa855f7];
function buatKelompokPenonton(x, z) {
  const group = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const orang = new THREE.Group();
    const badan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.32, 0.95, 5),
      lowPolyMat(CROWD_COLORS[Math.floor(Math.random() * CROWD_COLORS.length)])
    );
    badan.position.y = 0.65;
    const kepala = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), lowPolyMat(0xfdba74));
    kepala.position.y = 1.32;
    const topi = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.14, 5),
      Math.random() > 0.5 ? MAT_RED : MAT_GOLD
    );
    topi.position.y = 1.5;

    orang.add(badan, kepala, topi);
    orang.position.set((Math.random() - 0.5) * 0.9, 0, (i - 1) * 1.15);
    orang.userData = { phase: Math.random() * Math.PI * 2 };
    group.add(orang);
    animatedCrowd.push(orang);
  }
  group.position.set(x, 0, z);
  scene.add(group);
  sceneryList.push(group);
}

function buatBenderaFestival(x, z) {
  const g = new THREE.Group();
  const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 5), MAT_WOOD_DARK);
  tiang.position.y = 2.1;
  g.add(tiang);

  const kainGroup = new THREE.Group();
  kainGroup.position.set(0, 3.7, 0);
  const merah = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.38, 0.06), MAT_RED);
  merah.position.set(0.5, 0.19, 0);
  const putih = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.38, 0.06), MAT_WHITE);
  putih.position.set(0.5, -0.19, 0);
  kainGroup.add(merah, putih);
  g.add(kainGroup);
  animatedFlags.push(kainGroup);

  g.position.set(x, 0, z);
  scene.add(g);
  sceneryList.push(g);
}

for (let i = 0; i < 12; i++) {
  const z = 10 - i * 12;
  buatBenderaFestival(-4.35, z);
  buatBenderaFestival(4.35, z);

  buatPohonPinus(-7.8 - Math.random() * 1.6, z, 0.9 + Math.random() * 0.32);
  buatPohonPinus(7.8 + Math.random() * 1.6, z, 0.9 + Math.random() * 0.32);
  if (!isMobile || i % 2 === 0) {
    buatPohonPinus(-13.5 - Math.random() * 3.0, z - 5, 1.1 + Math.random() * 0.38);
    buatPohonPinus(13.5 + Math.random() * 3.0, z - 5, 1.1 + Math.random() * 0.38);
  }

  if (i % 2 === 0) {
    buatBatuDanSemak(-5.5, z - 6);
    buatBatuDanSemak(5.5, z - 6);
    buatOrnamenSapi(-6.4, z);
    buatOrnamenSapi(6.4, z);
  } else {
    buatKelompokPenonton(-5.4, z - 4);
    buatKelompokPenonton(5.4, z - 4);
  }

  if (i % 4 === 1) buatRumahTaneyanLanjhang(-11.4, z - 2, Math.PI / 2);
  if (i % 4 === 3) buatRumahTaneyanLanjhang(11.4, z - 2, -Math.PI / 2);
}

// ============================================================================
// PARTIKEL 3D (DEBU & PERCIKAN)
// ============================================================================
const dustParticles = [];
const sparkleParticles = [];
const dustGeo = new THREE.DodecahedronGeometry(0.24, 0);
const dustMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.7 });
const sparkleGeo = new THREE.OctahedronGeometry(0.18, 0);

function spawnDust(x, z, colorHex = 0xfef08a) {
  if (dustParticles.length > (isMobile ? 22 : 40)) return;
  const mat = dustMat.clone();
  mat.color.setHex(colorHex);
  const p = new THREE.Mesh(dustGeo, mat);
  p.position.set(x + (Math.random() - 0.5) * 1.0, 0.22, z + (Math.random() - 0.5) * 0.6);
  p.userData = { life: 0.45, vy: 1.4 + Math.random() };
  scene.add(p);
  dustParticles.push(p);
}

function spawnSparkle(x, y, z, colorHex = 0xfacc15, count = 8) {
  const n = isMobile ? Math.ceil(count * 0.6) : count;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Mesh(
      sparkleGeo,
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 })
    );
    p.position.set(x, y, z);
    p.userData = {
      vx: (Math.random() - 0.5) * 6.5,
      vy: Math.random() * 5 + 2.5,
      vz: (Math.random() - 0.5) * 6.5,
      life: 0.55
    };
    scene.add(p);
    sparkleParticles.push(p);
  }
}

// ============================================================================
// STATE GAME, POWER-UP, & REVIVE SYSTEM
// ============================================================================
let gameState = 'START';
let currentLane = 1;
let targetX = LANES[1];
let playerY = 0;
let velocityY = 0;
let isJumping = false;
let isDucking = false;
let duckTimer = 0;

let score = 0;
let coins = 0;
let totalCoinsCollected = 0;
let lives = 3;
let speed = 26;
let distance = 0;
let rivalDanger = 28;
let cameraShake = 0;
let mudSlowTimer = 0;
let hitReactionTimer = 0;

const MAX_REVIVES = 3;
let reviveCount = 0;
let reviveCost = 100;
let reviveProtectTimer = 0;

const activePowerups = { MAGNET: 0, SHIELD: 0, BOOST: 0, DOUBLE_COIN: 0 };

let soalList = [];
let currentPosIndex = 0;
let streak = 0;
let nextQuizDistance = 420;

const obstacles = [];
const coinMeshes = [];
const chestMeshes = [];
const powerupMeshes = [];
let activeQuizGate = null;

// ============================================================================
// 8 VARIASI RINTANGAN (RAMAI & SELALU ADA JALUR AMAN)
// ============================================================================
function buatModelGerobak() {
  const g = new THREE.Group();
  const bak = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 2.0), MAT_WOOD_LIGHT);
  bak.position.y = 0.95;
  bak.castShadow = true;
  g.add(bak);
  const atap = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.7, 4), MAT_BRICK);
  atap.rotation.y = Math.PI / 4;
  atap.position.y = 1.75;
  atap.castShadow = true;
  g.add(atap);
  [-0.95, 0.95].forEach((wx) => {
    const roda = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 8), MAT_WOOD_DARK);
    roda.rotation.z = Math.PI / 2;
    roda.position.set(wx, 0.42, 0);
    g.add(roda);
  });
  return g;
}

function spawnChest(laneIdx, zPos) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.72), MAT_WOOD_DARK);
  base.position.y = 0.35;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 0.76), MAT_GOLD);
  lid.position.y = 0.78;
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.8), MAT_GOLD);
  lock.position.y = 0.62;
  g.add(base, lid, lock);
  g.position.set(LANES[laneIdx], 0.1, zPos);
  scene.add(g);
  chestMeshes.push(g);
}

function spawnSingleStaticObstacle(laneIdx, zPos, jenis) {
  let obj;
  if (jenis === 'HAY') {
    obj = new THREE.Group();
    if (Math.random() > 0.5) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.75, 8), MAT_HAY);
      roll.rotation.z = Math.PI / 2;
      roll.position.y = 0.55;
      roll.castShadow = true;
      obj.add(roll);
    } else {
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 0.9), MAT_HAY);
      b1.position.y = 0.32;
      b1.castShadow = true;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 0.75), MAT_HAY);
      b2.position.y = 0.82;
      b2.castShadow = true;
      obj.add(b1, b2);
    }
    obj.userData = { tipe: 'JUMP', hit: false, halfW: 1.0 };
  } else if (jenis === 'CART') {
    obj = buatModelGerobak();
    obj.userData = { tipe: 'DODGE', hit: false, halfW: 1.05 };
  } else if (jenis === 'BAMBOO') {
    obj = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.35, 6), MAT_BAMBOO);
    p1.position.set(-0.85, 0.67, 0);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.35, 6), MAT_BAMBOO);
    p2.position.set(0.85, 0.67, 0);
    const bar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.95, 6), MAT_BAMBOO);
    bar1.rotation.z = Math.PI / 2;
    bar1.position.y = 0.88;
    const bar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.95, 6), MAT_BAMBOO);
    bar2.rotation.z = Math.PI / 2;
    bar2.position.y = 0.42;
    obj.add(p1, p2, bar1, bar2);
    obj.userData = { tipe: 'JUMP', hit: false, halfW: 1.0 };
  } else if (jenis === 'FESTIVAL') {
    obj = new THREE.Group();
    const kiri = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.85, 6), MAT_WOOD_DARK);
    kiri.position.set(-0.92, 1.42, 0);
    const kanan = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.85, 6), MAT_WOOD_DARK);
    kanan.position.set(0.92, 1.42, 0);
    const palang = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 0.35), MAT_RED);
    palang.position.set(0, 2.38, 0);
    const lis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.4), MAT_GOLD);
    lis.position.set(0, 2.08, 0);
    [-0.6, 0, 0.6].forEach((fx, idx) => {
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 3), idx % 2 === 0 ? MAT_GOLD : MAT_WHITE);
      flag.rotation.x = Math.PI;
      flag.position.set(fx, 1.85, 0.15);
      obj.add(flag);
    });
    obj.add(kiri, kanan, palang, lis);
    obj.userData = { tipe: 'DUCK', hit: false, halfW: 1.0 };
  } else if (jenis === 'MUD') {
    obj = new THREE.Group();
    const mud = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.08, 9), MAT_MUD);
    mud.scale.set(0.95, 1, 1.45);
    mud.position.y = 0.04;
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), MAT_MUD);
    b1.position.set(0.35, 0.1, 0.3);
    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), MAT_MUD);
    b2.position.set(-0.3, 0.1, -0.35);
    obj.add(mud, b1, b2);
    obj.userData = { tipe: 'MUD', hit: false, halfW: 1.05 };
  } else {
    obj = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), MAT_ROCK);
    obj.position.y = 0.85;
    obj.castShadow = true;
    obj.userData = { tipe: 'DODGE', hit: false, halfW: 1.0 };
  }

  obj.position.x = LANES[laneIdx];
  obj.position.z = zPos;
  scene.add(obj);
  obstacles.push(obj);
}

function spawnObstaclePattern(zPos) {
  const tier = distance < 300 ? 1 : (distance < 850 ? 2 : 3);
  const rand = Math.random();

  if (rand < 0.68) {
    // POLA RAMAI: 2 jalur terisi rintangan bervariasi, 1 jalur PASTI AMAN
    const safeLane = Math.floor(Math.random() * 3);
    const pool = ['HAY', 'CART', 'BAMBOO', 'FESTIVAL', 'MUD', 'ROCK'];

    for (let l = 0; l < 3; l++) {
      if (l === safeLane) continue;
      const jenis = pool[Math.floor(Math.random() * pool.length)];
      const offsetZ = Math.random() > 0.5 ? 0 : -2.2;
      spawnSingleStaticObstacle(l, zPos + offsetZ, jenis);

      if (jenis === 'HAY' && Math.random() < 0.35) {
        spawnChest(l, zPos + offsetZ - 4.2);
      }
    }

    if (Math.random() < 0.65) spawnCoinRow(zPos - 1.5, safeLane);
  } else if (rand < 0.84) {
    // POLA KHUSUS: Sapi Melintas Kiri-Kanan
    const startSide = Math.random() > 0.5 ? 1 : -1;
    const sapiLintas = buatSapi(0xd97706, 0xfef3c7, false);
    sapiLintas.scale.set(0.92, 0.92, 0.92);
    sapiLintas.rotation.y = startSide > 0 ? Math.PI / 2 : -Math.PI / 2;
    sapiLintas.position.set(startSide * 2.2, 0, zPos);
    sapiLintas.userData = {
      ...sapiLintas.userData,
      tipe: 'CROSSING_COW',
      hit: false,
      halfW: 1.05,
      moveDir: -startSide,
      moveSpeed: 2.5 + tier * 0.35
    };
    scene.add(sapiLintas);
    obstacles.push(sapiLintas);
  } else {
    // POLA KHUSUS: Balok Kayu Bergeser (bisa dilompati atau dihindari)
    const g = new THREE.Group();
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.95, 7), MAT_WOOD_DARK);
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.45;
    log.castShadow = true;
    [-0.78, 0.78].forEach((rx) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 7), MAT_GOLD);
      ring.rotation.z = Math.PI / 2;
      ring.position.set(rx, 0.45, 0);
      g.add(ring);
    });
    g.add(log);
    const startDir = Math.random() > 0.5 ? 1 : -1;
    g.position.set(0, 0, zPos);
    g.userData = {
      tipe: 'SLIDING_LOG',
      hit: false,
      halfW: 1.02,
      moveDir: startDir,
      moveSpeed: 2.1 + tier * 0.4
    };
    scene.add(g);
    obstacles.push(g);
  }
}

const COIN_GEO = new THREE.CylinderGeometry(0.45, 0.45, 0.15, 8);
function spawnCoinRow(zPos, fixedLane = null) {
  const laneIdx = fixedLane !== null ? fixedLane : Math.floor(Math.random() * 3);
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Mesh(COIN_GEO, MAT_GOLD);
    c.rotation.x = Math.PI / 2;
    c.position.set(LANES[laneIdx], 1.15, zPos - i * 2.5);
    scene.add(c);
    coinMeshes.push(c);
  }
}

function buatModelPowerup(type) {
  const g = new THREE.Group();
  if (type === 'MAGNET') {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.15, 6, 10, Math.PI),
      lowPolyMat(0xef4444, { emissive: 0x991b1b, emissiveIntensity: 0.35 })
    );
    arc.position.y = 0.1;
    const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), MAT_GOLD);
    tipL.position.set(-0.48, -0.05, 0);
    const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), MAT_GOLD);
    tipR.position.set(0.48, -0.05, 0);
    g.add(arc, tipL, tipR);
  } else if (type === 'SHIELD') {
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.32, 0.18, 6),
      lowPolyMat(0xfacc15, { metalness: 0.65, roughness: 0.2, emissive: 0xb45309, emissiveIntensity: 0.35 })
    );
    shield.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), MAT_WHITE);
    core.position.z = 0.1;
    g.add(shield, core);
  } else if (type === 'BOOST') {
    const bolt1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.85, 5),
      lowPolyMat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.55 })
    );
    bolt1.position.y = 0.25;
    const bolt2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 5), MAT_GOLD);
    bolt2.rotation.x = Math.PI;
    bolt2.position.y = -0.25;
    g.add(bolt1, bolt2);
  } else if (type === 'DOUBLE_COIN') {
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 8), MAT_GOLD);
    c1.rotation.x = Math.PI / 2;
    c1.position.set(-0.18, 0.1, 0);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 8), MAT_GOLD);
    c2.rotation.x = Math.PI / 2;
    c2.position.set(0.18, -0.1, 0.12);
    g.add(c1, c2);
  } else {
    const heartMat = lowPolyMat(0xf43f5e, { emissive: 0xbe123c, emissiveIntensity: 0.45 });
    const left = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), heartMat);
    left.position.set(-0.22, 0.18, 0);
    const right = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), heartMat);
    right.position.set(0.22, 0.18, 0);
    const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.65, 5), heartMat);
    bottom.rotation.x = Math.PI;
    bottom.position.set(0, -0.18, 0);
    g.add(left, right, bottom);
  }
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.04, 4, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.7 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -0.55;
  g.add(halo);
  return g;
}

const POWERUP_TYPES = ['MAGNET', 'SHIELD', 'BOOST', 'DOUBLE_COIN', 'HEAL'];
function spawnPowerup(zPos) {
  const laneIdx = Math.floor(Math.random() * 3);
  let type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
  if (lives < 3 && Math.random() < 0.3) type = 'HEAL';
  const mesh = buatModelPowerup(type);
  mesh.position.set(LANES[laneIdx], 1.35, zPos);
  mesh.userData = { type, baseY: 1.35 };
  scene.add(mesh);
  powerupMeshes.push(mesh);
}

function spawnQuizGate(posNumber) {
  const gate = new THREE.Group();
  [-4.1, 4.1].forEach((px) => {
    const base1 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.5, 1.55), MAT_ROCK_DARK);
    base1.position.set(px, 0.25, 0);
    const base2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 1.3), MAT_GOLD);
    base2.position.set(px, 0.72, 0);
    const pilar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 5.2, 1.05), MAT_BRICK);
    pilar.position.set(px, 3.55, 0);
    const ringTengah = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 1.18), MAT_GOLD);
    ringTengah.position.set(px, 3.3, 0);
    const cap1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.35, 1.35), MAT_GOLD);
    cap1.position.set(px, 6.25, 0);
    const cap2 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.32, 1.55), MAT_BRICK);
    cap2.position.set(px, 6.58, 0);
    const mustaka = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.25, 4), MAT_GOLD);
    mustaka.rotation.y = Math.PI / 4;
    mustaka.position.set(px, 7.35, 0);
    gate.add(base1, base2, pilar, ringTengah, cap1, cap2, mustaka);
  });

  const frameEmas = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.05, 0.65), MAT_GOLD);
  frameEmas.position.set(0, 5.25, 0);
  gate.add(frameEmas);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#172554';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`★ POS KUIS ${posNumber} ★`, 256, 66);

  const papanBiru = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 1.72, 0.72),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) })
  );
  papanBiru.position.set(0, 5.25, 0);
  gate.add(papanBiru);

  const atapGapura1 = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.38, 1.35), MAT_BRICK);
  atapGapura1.position.set(0, 6.45, 0);
  const atapGapura2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 1.05), MAT_BRICK);
  atapGapura2.position.set(0, 6.85, 0);
  const puncakTengah = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.35, 4), MAT_GOLD);
  puncakTengah.rotation.y = Math.PI / 4;
  puncakTengah.position.set(0, 7.75, 0);

  gate.add(atapGapura1, atapGapura2, puncakTengah);
  gate.position.set(0, 0, -110);
  scene.add(gate);
  activeQuizGate = gate;
}

// ============================================================================
// KONTROL KEYBOARD, TOMBOL LAYAR, & GESTUR SWIPE HANDPHONE
// ============================================================================
function moveLeft() {
  if (gameState !== 'PLAYING') return;
  if (currentLane > 0) { currentLane--; targetX = LANES[currentLane]; playTone(320, 'triangle', 0.08); }
}
function moveRight() {
  if (gameState !== 'PLAYING') return;
  if (currentLane < 2) { currentLane++; targetX = LANES[currentLane]; playTone(320, 'triangle', 0.08); }
}
function jump() {
  if (gameState !== 'PLAYING' || isJumping) return;
  isJumping = true;
  isDucking = false;
  velocityY = 13.5;
  playTone(520, 'sine', 0.14);
}
function duck() {
  if (gameState !== 'PLAYING') return;
  isDucking = true;
  duckTimer = 0.7;
  if (isJumping) velocityY = -14;
  playTone(220, 'sine', 0.1);
}

let touchStartX = 0;
let touchStartY = 0;
container.addEventListener('touchstart', (e) => {
  if (gameState !== 'PLAYING') return;
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

container.addEventListener('touchend', (e) => {
  if (gameState !== 'PLAYING') return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (Math.max(absX, absY) < 28) return;

  if (absX > absY) {
    if (dx > 0) moveRight();
    else moveLeft();
  } else {
    if (dy < 0) jump();
    else duck();
  }
}, { passive: true });

function togglePauseMenu() {
  if (gameState === 'PLAYING') {
    gameState = 'PAUSED';
    document.getElementById('pause-modal').style.display = 'flex';
  } else if (gameState === 'PAUSED') {
    gameState = 'PLAYING';
    document.getElementById('pause-modal').style.display = 'none';
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById('btn-sound').textContent = soundEnabled ? '🔊' : '🔇';
  document.getElementById('btn-pause-sound').textContent = soundEnabled ? '🔊 SUARA: AKTIF' : '🔇 SUARA: MATI';
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { togglePauseMenu(); return; }
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveLeft();
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveRight();
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') jump();
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') duck();
});

document.getElementById('ctrl-left').onclick = moveLeft;
document.getElementById('ctrl-right').onclick = moveRight;
document.getElementById('ctrl-up').onclick = jump;
document.getElementById('ctrl-down').onclick = duck;

document.getElementById('btn-pause').onclick = togglePauseMenu;
document.getElementById('btn-resume').onclick = togglePauseMenu;
document.getElementById('btn-sound').onclick = toggleSound;
document.getElementById('btn-pause-sound').onclick = toggleSound;
document.getElementById('btn-pause-restart').onclick = () => {
  document.getElementById('pause-modal').style.display = 'none';
  mulaiGame();
};
document.getElementById('btn-pause-home').onclick = () => {
  gameState = 'START';
  document.getElementById('pause-modal').style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  document.getElementById('start-screen').style.display = 'flex';
};

let toastTimeout;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => t.classList.remove('show'), 2200);
}

function updateHUD() {
  document.getElementById('score-display').textContent = String(Math.max(0, Math.floor(score))).padStart(6, '0');
  document.getElementById('coin-display').textContent = coins;
  document.getElementById('hearts-display').textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(3 - Math.max(0, lives));
  document.getElementById('pos-display').textContent = `⭐ Pos Kuis: ${currentPosIndex} / 5 Selesai`;
  document.getElementById('pos-progress').style.width = `${(currentPosIndex / 5) * 100}%`;
  document.getElementById('chaser-bar').style.width = `${Math.min(100, rivalDanger)}%`;
  document.getElementById('chaser-status').textContent = rivalDanger > 70 ? 'BAHAYA!' : 'MENGEJAR';

  const activeList = [];
  if (reviveProtectTimer > 0) activeList.push(`✨ Kebal ${Math.ceil(reviveProtectTimer)}s`);
  if (activePowerups.MAGNET > 0) activeList.push(`🧲 Magnet ${Math.ceil(activePowerups.MAGNET)}s`);
  if (activePowerups.SHIELD > 0) activeList.push(`🛡️ Perisai ${Math.ceil(activePowerups.SHIELD)}s`);
  if (activePowerups.BOOST > 0) activeList.push(`⚡ Boost ${Math.ceil(activePowerups.BOOST)}s`);
  if (activePowerups.DOUBLE_COIN > 0) activeList.push(`⭐ 2x Koin ${Math.ceil(activePowerups.DOUBLE_COIN)}s`);
  if (mudSlowTimer > 0) activeList.push(`💧 Lumpur`);

  const badge = document.getElementById('powerup-badge');
  if (activeList.length > 0) {
    badge.style.display = 'inline-block';
    badge.textContent = activeList.join(' • ');
  } else {
    badge.style.display = 'none';
  }
}

// ============================================================================
// REVIVE / CONTINUE SYSTEM (ANTI-BUG)
// ============================================================================
function bukaMenuRevive() {
  const modal = document.getElementById('revive-modal');
  if (!modal) {
    akhiriGame(false);
    return;
  }

  gameState = 'REVIVE';
  reviveCost = 100 * Math.pow(2, reviveCount);

  document.getElementById('revive-score').textContent = Math.floor(score).toLocaleString('id-ID');
  document.getElementById('revive-total-coin').textContent = totalCoinsCollected;
  document.getElementById('revive-avail-coin').textContent = coins;
  document.getElementById('revive-count-text').textContent = `${reviveCount} / ${MAX_REVIVES}`;
  document.getElementById('revive-cost-text').textContent =
    reviveCount >= MAX_REVIVES ? 'Batas Tercapai' : `${reviveCost} Koin`;

  const btnContinue = document.getElementById('btn-revive-continue');
  const warnBox = document.getElementById('revive-warning');

  if (reviveCount >= MAX_REVIVES) {
    btnContinue.disabled = true;
    btnContinue.innerHTML = '🚫 BATAS LANJUTKAN TERCAPAI (3/3)';
    warnBox.style.display = 'block';
    warnBox.textContent = 'Kamu sudah menggunakan seluruh 3 kesempatan melanjutkan pada sesi ini.';
  } else if (coins < reviveCost) {
    btnContinue.disabled = true;
    btnContinue.innerHTML = `✨ LANJUTKAN (${reviveCost} <span class="coin-icon"></span>)`;
    warnBox.style.display = 'block';
    warnBox.textContent = `Koin tidak mencukupi! Butuh ${reviveCost - coins} koin lagi untuk melanjutkan.`;
  } else {
    btnContinue.disabled = false;
    btnContinue.innerHTML = `✨ LANJUTKAN (${reviveCost} <span class="coin-icon"></span>)`;
    warnBox.style.display = 'none';
  }

  modal.style.display = 'flex';
}

function prosesRevive() {
  if (reviveCount >= MAX_REVIVES || coins < reviveCost) return;

  coins -= reviveCost;
  reviveCount++;
  reviveCost = 100 * Math.pow(2, reviveCount);
  lives = 1;
  rivalDanger = 32;
  mudSlowTimer = 0;
  hitReactionTimer = 0;
  playerGroup.visible = true;
  playerGroup.rotation.x = 0;
  reviveProtectTimer = 3.0;

  for (let i = obstacles.length - 1; i >= 0; i--) {
    if (obstacles[i].position.z > -18 && obstacles[i].position.z < 6) {
      scene.remove(obstacles[i]);
      obstacles.splice(i, 1);
    }
  }

  document.getElementById('revive-modal').style.display = 'none';
  const flash = document.getElementById('revive-flash');
  if (flash) {
    flash.classList.add('active');
    setTimeout(() => flash.classList.remove('active'), 450);
  }

  playFanfare();
  spawnSparkle(playerGroup.position.x, 1.4, 0, 0xfacc15, 20);
  showToast('✨ BANGKIT KEMBALI! Kebal 3 Detik!');

  updateHUD();
  gameState = 'PLAYING';
}

document.getElementById('btn-revive-continue').onclick = prosesRevive;
document.getElementById('btn-revive-end').onclick = () => {
  document.getElementById('revive-modal').style.display = 'none';
  akhiriGame(false);
};

// ============================================================================
// POS KUIS & AKHIR GAME
// ============================================================================
function bukaPosKuis() {
  gameState = 'QUIZ';
  const soal = soalList[currentPosIndex];
  const modal = document.getElementById('quiz-modal');
  document.getElementById('quiz-pos-label').textContent = `POS KUIS ${soal.pos} / 5`;
  document.getElementById('quiz-materi-label').textContent = `Materi: ${soal.materi}`;
  document.getElementById('quiz-question').textContent = soal.pertanyaan;

  const optsDiv = document.getElementById('quiz-options');
  optsDiv.innerHTML = '';
  const fb = document.getElementById('quiz-feedback');
  fb.style.display = 'none';
  document.getElementById('btn-continue').style.display = 'none';

  const letters = ['A', 'B', 'C', 'D'];
  soal.opsi.forEach((teks, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${teks}</span>`;
    btn.onclick = () => jawabKuis(soal.id, idx, btn);
    optsDiv.appendChild(btn);
  });

  modal.style.display = 'flex';
}

async function jawabKuis(soalId, pilihanIdx, clickedBtn) {
  document.querySelectorAll('.opt-btn').forEach(b => b.disabled = true);

  const res = await fetch('/api/cek_jawaban', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: soalId, pilihan: pilihanIdx, streak })
  });
  const data = await res.json();

  const fb = document.getElementById('quiz-feedback');
  fb.style.display = 'block';

  if (data.benar) {
    clickedBtn.classList.add('correct');
    playFanfare();
    triggerConfetti(110);
    score += data.skor_tambah;
    coins += data.koin_tambah;
    totalCoinsCollected += data.koin_tambah;
    streak = data.streak_baru;
    rivalDanger = Math.max(15, rivalDanger - 18);
    fb.className = 'feedback-box ok';
    fb.innerHTML = `<b>🎉 JAWABAN BENAR! (+${data.koin_tambah} Koin &amp; +${data.skor_tambah} Skor)</b><br>${data.pembahasan}`;
  } else {
    clickedBtn.classList.add('wrong');
    playTone(180, 'sawtooth', 0.25);
    score = Math.max(0, score + data.skor_tambah);
    streak = 0;
    rivalDanger = Math.min(95, rivalDanger + 22);
    fb.className = 'feedback-box err';
    fb.innerHTML = `<b>❌ KURANG TEPAT! (${data.skor_tambah} Skor)</b><br>Jawaban benar: <b>${data.jawaban_benar_teks}</b>.<br>${data.pembahasan}`;
  }

  currentPosIndex++;
  updateHUD();
  document.getElementById('btn-continue').style.display = 'block';
}

document.getElementById('btn-continue').onclick = () => {
  document.getElementById('quiz-modal').style.display = 'none';
  if (currentPosIndex >= 5) akhiriGame(true);
  else {
    showToast(`Pos Kuis ${currentPosIndex} / 5 Selesai!`);
    nextQuizDistance = distance + 460;
    gameState = 'PLAYING';
  }
};

function animateCountUp(el, targetValue, duration = 900) {
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * targetValue).toLocaleString('id-ID');
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

async function mulaiGame() {
  const res = await fetch('/api/soal');
  const data = await res.json();
  soalList = data.soal;

  obstacles.forEach(o => scene.remove(o)); obstacles.length = 0;
  coinMeshes.forEach(c => scene.remove(c)); coinMeshes.length = 0;
  chestMeshes.forEach(ch => scene.remove(ch)); chestMeshes.length = 0;
  powerupMeshes.forEach(p => scene.remove(p)); powerupMeshes.length = 0;
  if (activeQuizGate) { scene.remove(activeQuizGate); activeQuizGate = null; }

  score = 0; coins = 0; totalCoinsCollected = 0;
  lives = 3; speed = 26; distance = 0;
  rivalDanger = 28; currentPosIndex = 0; streak = 0; nextQuizDistance = 420;
  currentLane = 1; targetX = LANES[1];
  playerGroup.position.set(0, 0, 0);
  playerGroup.visible = true;
  playerGroup.rotation.set(0, 0, 0);
  cameraShake = 0; mudSlowTimer = 0; hitReactionTimer = 0;
  reviveCount = 0; reviveCost = 100; reviveProtectTimer = 0;

  activePowerups.MAGNET = 0; activePowerups.SHIELD = 0;
  activePowerups.BOOST = 0; activePowerups.DOUBLE_COIN = 0;
  shieldAura.visible = false;

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('end-modal').style.display = 'none';
  document.getElementById('pause-modal').style.display = 'none';
  document.getElementById('revive-modal').style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  updateHUD();
  gameState = 'PLAYING';
}

async function akhiriGame(menang) {
  gameState = 'ENDED';
  playerGroup.visible = true;
  playerGroup.rotation.x = 0;
  const panel = document.getElementById('victory-panel');
  panel.classList.toggle('defeat-mode', !menang);

  if (menang) {
    playFanfare();
    triggerConfetti(140);
    setTimeout(() => triggerConfetti(80), 550);
  }

  document.getElementById('end-title').textContent = menang ? 'JUARA KARAPAN!' : 'TERTANGKAP!';
  document.getElementById('end-subtitle').textContent = menang
    ? 'Selamat! Kamu berhasil menyelesaikan seluruh 5 Pos Kuis Bahasa Indonesia Kelas XI!'
    : 'Sapi Rival berhasil menyalipmu. Jangan menyerah, ayo coba lagi!';

  document.getElementById('end-pos').textContent = `${currentPosIndex} / 5`;
  document.getElementById('end-modal').style.display = 'flex';

  animateCountUp(document.getElementById('end-score'), Math.floor(score), 950);
  animateCountUp(document.getElementById('end-coin'), coins, 850);

  const res = await fetch('/api/analisis_akhir', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skor: Math.floor(score), koin: coins, pos_selesai: currentPosIndex, nyawa: Math.max(lives, 1) })
  });
  const d = await res.json();
  const itemStr = d.greedy.item_terpilih.length
    ? d.greedy.item_terpilih.join(', ')
    : 'Koin belum cukup (kumpulkan min. 15 koin)';

  document.getElementById('summary-content').innerHTML = `
    <div class="joki-item">
      <span class="joki-item-ico">🏅</span>
      <div><strong>Gelar Joki:</strong> ${d.gelar}</div>
    </div>
    <div class="joki-item">
      <span class="joki-item-ico">🛒</span>
      <div><strong>Rekomendasi Perlengkapan:</strong> ${itemStr} <em>(Sisa Koin: ${d.greedy.sisa_koin})</em></div>
    </div>
    <div class="joki-item">
      <span class="joki-item-ico">⚡</span>
      <div><strong>Strategi Pacu Terbaik:</strong> ${d.dp.strategi_optimal.join(' + ')} <em>(Potensi Poin: +${d.dp.poin_maksimal})</em></div>
    </div>
  `;
}

document.getElementById('btn-start').onclick = mulaiGame;
document.getElementById('btn-restart').onclick = mulaiGame;
document.getElementById('btn-end-home').onclick = () => {
  gameState = 'START';
  document.getElementById('end-modal').style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  document.getElementById('start-screen').style.display = 'flex';
};

// ============================================================================
// GAME LOOP UTAMA
// ============================================================================
let spawnTimer = 0;
let dustTimer = 0;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  updateConfetti();

  animatedFlags.forEach((f, idx) => { f.rotation.y = Math.sin(elapsed * 5 + idx) * 0.25; });
  animatedFoliage.forEach((d, idx) => { d.rotation.z = Math.sin(elapsed * 1.8 + idx) * 0.045; });
  animatedCrowd.forEach((p) => {
    p.position.y = Math.abs(Math.sin(elapsed * 6.5 + p.userData.phase)) * 0.35;
  });
  cloudList.forEach((c) => {
    c.position.x += dt * 0.4;
    if (c.position.x > 45) c.position.x = -45;
  });

  if (gameState === 'PLAYING') {
    Object.keys(activePowerups).forEach((k) => {
      if (activePowerups[k] > 0) activePowerups[k] = Math.max(0, activePowerups[k] - dt);
    });
    if (mudSlowTimer > 0) mudSlowTimer = Math.max(0, mudSlowTimer - dt);
    if (reviveProtectTimer > 0) reviveProtectTimer = Math.max(0, reviveProtectTimer - dt);

    if (hitReactionTimer > 0) {
      hitReactionTimer = Math.max(0, hitReactionTimer - dt);
      playerGroup.rotation.x = Math.sin(hitReactionTimer * 28) * 0.14;
      playerGroup.visible = Math.floor(hitReactionTimer * 20) % 2 === 0;
      if (hitReactionTimer === 0) {
        playerGroup.rotation.x = 0;
        playerGroup.visible = true;
      }
    }

    shieldAura.visible = activePowerups.SHIELD > 0 || reviveProtectTimer > 0;
    if (shieldAura.visible) {
      shieldAura.rotation.y += dt * 2.5;
      shieldAura.scale.setScalar(1 + Math.sin(elapsed * 10) * 0.05);
      shieldAura.material.opacity = reviveProtectTimer > 0 ? 0.38 : 0.26;
    }

    let speedMult = 1.0;
    if (activePowerups.BOOST > 0) speedMult = 1.32;
    else if (mudSlowTimer > 0) speedMult = 0.68;

    const activeSpeed = speed * speedMult;
    const stepZ = activeSpeed * dt;
    distance += stepZ;
    score += stepZ * (activePowerups.BOOST > 0 ? 0.75 : 0.45);
    speed = Math.min(42, 26 + distance * 0.0038);

    trackTexture.offset.y += stepZ * 0.13;
    updateRailPosts(stepZ);

    const dx = targetX - playerGroup.position.x;
    playerGroup.position.x += dx * Math.min(1, dt * 15);
    playerGroup.rotation.z = -dx * 0.07;

    if (isJumping) {
      playerY += velocityY * dt;
      velocityY -= 36 * dt;
      if (playerY <= 0) { playerY = 0; isJumping = false; velocityY = 0; }
    }
    playerGroup.position.y = playerY;

    if (isDucking) {
      duckTimer -= dt;
      jokiGroup.scale.y = 0.55;
      jokiGroup.position.y = -0.35;
      if (duckTimer <= 0) { isDucking = false; jokiGroup.scale.y = 1; jokiGroup.position.y = 0; }
    }

    const portrait = isPortrait();
    const baseCamY = portrait ? 6.0 : 5.2;
    const targetCamX = playerGroup.position.x * (portrait ? 0.45 : 0.6);
    const targetCamY = baseCamY + playerY * 0.3;
    camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 7);
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 7);

    if (cameraShake > 0) {
      camera.position.x += (Math.random() - 0.5) * cameraShake;
      camera.position.y += (Math.random() - 0.5) * cameraShake;
      cameraShake = Math.max(0, cameraShake - dt * 2.5);
    }

    const baseFov = portrait ? 70 : 56;
    const targetFov = activePowerups.BOOST > 0 ? baseFov + 10 : baseFov;
    if (Math.abs(camera.fov - targetFov) > 0.1) {
      camera.fov += (targetFov - camera.fov) * dt * 5;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(playerGroup.position.x * 0.35, 1.6 + playerY * 0.2, -12);

    [sapiKiri, sapiKanan, rivalGroup].forEach((s, sIdx) => {
      s.userData.kaki.forEach((k, idx) => {
        k.rotation.x = Math.sin(elapsed * 16 + idx * Math.PI + sIdx) * 0.68;
      });
      s.userData.body.position.y = Math.abs(Math.sin(elapsed * 16 + sIdx)) * 0.08;
      s.userData.ekor.rotation.z = Math.sin(elapsed * 12 + sIdx) * 0.25;
    });

    dustTimer -= dt;
    if (dustTimer <= 0) {
      if (!isJumping) {
        const dustCol = reviveProtectTimer > 0 ? 0xfacc15 : (activePowerups.BOOST > 0 ? 0x38bdf8 : (mudSlowTimer > 0 ? 0x5c3a21 : 0xfef08a));
        spawnDust(playerGroup.position.x, 0.7, dustCol);
      }
      spawnDust(rivalGroup.position.x, rivalGroup.position.z + 0.8, 0xfef08a);
      dustTimer = activePowerups.BOOST > 0 ? 0.05 : 0.09;
    }

    for (let i = dustParticles.length - 1; i >= 0; i--) {
      const p = dustParticles[i];
      p.userData.life -= dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += stepZ * 0.6;
      p.scale.multiplyScalar(1 + dt * 1.8);
      p.material.opacity = Math.max(0, p.userData.life * 1.4);
      if (p.userData.life <= 0) { scene.remove(p); dustParticles.splice(i, 1); }
    }

    for (let i = sparkleParticles.length - 1; i >= 0; i--) {
      const p = sparkleParticles[i];
      p.userData.life -= dt;
      p.position.x += p.userData.vx * dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += p.userData.vz * dt;
      p.userData.vy -= 12 * dt;
      p.material.opacity = Math.max(0, p.userData.life * 2);
      if (p.userData.life <= 0) { scene.remove(p); sparkleParticles.splice(i, 1); }
    }

    rivalGroup.position.x += (playerGroup.position.x - rivalGroup.position.x) * dt * 5;
    rivalGroup.position.z = 7.0 - (rivalDanger / 100) * 4.6;

    sceneryList.forEach((s) => {
      s.position.z += stepZ;
      if (s.position.z > 18) s.position.z -= 144;
    });

    plankList.forEach((p) => {
      p.position.z += stepZ;
      if (p.position.z > 14) p.position.z -= 145;
    });

    // Spawn rintangan lebih ramai tapi tetap ada jalur aman
    spawnTimer -= dt;
    if (spawnTimer <= 0 && !activeQuizGate) {
      spawnObstaclePattern(-105);
      if (Math.random() < 0.25) spawnPowerup(-114);
      spawnTimer = Math.max(0.52, (0.98 - distance * 0.00022) / speedMult);
    }

    if (distance >= nextQuizDistance && !activeQuizGate && currentPosIndex < 5) {
      spawnQuizGate(currentPosIndex + 1);
    }

    if (activeQuizGate) {
      activeQuizGate.position.z += stepZ;
      if (activeQuizGate.position.z >= 0) {
        scene.remove(activeQuizGate);
        activeQuizGate = null;
        bukaPosKuis();
      }
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.position.z += stepZ;

      if (o.userData.tipe === 'CROSSING_COW') {
        o.position.x += o.userData.moveDir * o.userData.moveSpeed * dt;
        if (o.position.x > 2.25) {
          o.position.x = 2.25;
          o.userData.moveDir = -1;
          o.rotation.y = Math.PI / 2;
        } else if (o.position.x < -2.25) {
          o.position.x = -2.25;
          o.userData.moveDir = 1;
          o.rotation.y = -Math.PI / 2;
        }
        if (o.userData.kaki) {
          o.userData.kaki.forEach((k, idx) => {
            k.rotation.x = Math.sin(elapsed * 14 + idx * Math.PI) * 0.6;
          });
        }
      }

      if (o.userData.tipe === 'SLIDING_LOG') {
        o.position.x += o.userData.moveDir * o.userData.moveSpeed * dt;
        o.children[0].rotation.x += dt * 4 * o.userData.moveDir;
        if (o.position.x > 2.2) { o.position.x = 2.2; o.userData.moveDir = -1; }
        else if (o.position.x < -2.2) { o.position.x = -2.2; o.userData.moveDir = 1; }
      }

      const hitW = o.userData.halfW || 1.05;
      if (!o.userData.hit && Math.abs(o.position.z) < 1.45 && Math.abs(o.position.x - playerGroup.position.x) < hitW) {
        if (reviveProtectTimer > 0) {
          o.userData.hit = true;
          spawnSparkle(o.position.x, 1.0, o.position.z, 0xfacc15, 8);
          continue;
        }

        if (o.userData.tipe === 'MUD') {
          if (playerY < 0.5) {
            o.userData.hit = true;
            mudSlowTimer = 2.2;
            rivalDanger = Math.min(95, rivalDanger + 10);
            spawnSparkle(playerGroup.position.x, 0.4, 0, 0x5c3a21, 10);
            playTone(130, 'triangle', 0.2);
            showToast('💧 Terjebak Lumpur! Kecepatan melambat!');
          }
        } else {
          const amanLompat = (o.userData.tipe === 'JUMP' || o.userData.tipe === 'SLIDING_LOG') && playerY > 0.95;
          const amanTunduk = o.userData.tipe === 'DUCK' && isDucking;
          if (!amanLompat && !amanTunduk) {
            o.userData.hit = true;
            if (activePowerups.SHIELD > 0) {
              activePowerups.SHIELD = 0;
              shieldAura.visible = false;
              spawnSparkle(playerGroup.position.x, 1.4, 0, 0xfacc15, 14);
              playTone(620, 'triangle', 0.18);
              showToast('🛡️ Perisai Emas melindungimu dari tabrakan!');
            } else {
              lives--;
              rivalDanger = Math.min(100, rivalDanger + 30);
              score = Math.max(0, score - 100);
              cameraShake = 0.65;
              hitReactionTimer = 0.6;
              spawnDust(playerGroup.position.x, 0.5, 0xfef08a);
              spawnSparkle(playerGroup.position.x, 1.2, 0, 0xef4444, 12);
              playCrashSound();
              showToast('🐂 Awas! Sapi Rival Mendekat! (-100 Skor)');
              if (lives <= 0 || rivalDanger >= 100) {
                lives = 0;
                updateHUD();
                bukaMenuRevive();
                break;
              }
            }
          }
        }
      }
      if (o.position.z > 14) { scene.remove(o); obstacles.splice(i, 1); }
    }

    for (let i = chestMeshes.length - 1; i >= 0; i--) {
      const ch = chestMeshes[i];
      ch.position.z += stepZ;
      ch.rotation.y += 2.2 * dt;
      if (Math.abs(ch.position.z) < 1.5 && Math.abs(ch.position.x - playerGroup.position.x) < 1.3) {
        const bonusKoin = activePowerups.DOUBLE_COIN > 0 ? 50 : 25;
        coins += bonusKoin;
        totalCoinsCollected += bonusKoin;
        score += 150;
        spawnSparkle(ch.position.x, 1.0, ch.position.z, 0xfacc15, 14);
        playPowerupSound();
        showToast(`🎁 Peti Hadiah! (+${bonusKoin} Koin & +150 Skor)`);
        scene.remove(ch);
        chestMeshes.splice(i, 1);
      } else if (ch.position.z > 14) {
        scene.remove(ch); chestMeshes.splice(i, 1);
      }
    }

    for (let i = coinMeshes.length - 1; i >= 0; i--) {
      const c = coinMeshes[i];
      c.position.z += stepZ;
      c.rotation.z += 4.5 * dt;
      if (activePowerups.MAGNET > 0 && c.position.z > -20 && c.position.z < 4) {
        c.position.x += (playerGroup.position.x - c.position.x) * dt * 11;
        c.position.y += (1.2 + playerY - c.position.y) * dt * 8;
      }
      if (Math.abs(c.position.z) < 1.5 && Math.abs(c.position.x - playerGroup.position.x) < 1.25) {
        const nilaiKoin = activePowerups.DOUBLE_COIN > 0 ? 2 : 1;
        coins += nilaiKoin;
        totalCoinsCollected += nilaiKoin;
        score += 15 * nilaiKoin;
        spawnSparkle(c.position.x, c.position.y, c.position.z, 0xfacc15, 6);
        playTone(880, 'sine', 0.07, 0.08);
        scene.remove(c);
        coinMeshes.splice(i, 1);
      } else if (c.position.z > 14) {
        scene.remove(c); coinMeshes.splice(i, 1);
      }
    }

    for (let i = powerupMeshes.length - 1; i >= 0; i--) {
      const p = powerupMeshes[i];
      p.position.z += stepZ;
      p.rotation.y += 2.8 * dt;
      p.position.y = p.userData.baseY + Math.sin(elapsed * 5 + i) * 0.22;

      if (Math.abs(p.position.z) < 1.5 && Math.abs(p.position.x - playerGroup.position.x) < 1.3) {
        const t = p.userData.type;
        playPowerupSound();
        if (t === 'MAGNET') {
          activePowerups.MAGNET = 10;
          spawnSparkle(p.position.x, p.position.y, p.position.z, 0xef4444, 12);
          showToast('🧲 MAGNET KOIN AKTIF! (10 Detik)');
        } else if (t === 'SHIELD') {
          activePowerups.SHIELD = 8;
          spawnSparkle(p.position.x, p.position.y, p.position.z, 0xfacc15, 12);
          showToast('🛡️ PERISAI EMAS AKTIF! (8 Detik)');
        } else if (t === 'BOOST') {
          activePowerups.BOOST = 5;
          mudSlowTimer = 0;
          spawnSparkle(p.position.x, p.position.y, p.position.z, 0x38bdf8, 12);
          showToast('⚡ BOOST KECEPATAN! (5 Detik)');
        } else if (t === 'DOUBLE_COIN') {
          activePowerups.DOUBLE_COIN = 10;
          spawnSparkle(p.position.x, p.position.y, p.position.z, 0xfacc15, 12);
          showToast('⭐ KOIN BONUS 2X! (10 Detik)');
        } else if (t === 'HEAL') {
          spawnSparkle(p.position.x, p.position.y, p.position.z, 0xf43f5e, 14);
          if (lives < 3) {
            lives++;
            rivalDanger = Math.max(15, rivalDanger - 15);
            showToast('❤️ NYAWA BERTAMBAH! (+1 Nyawa)');
          } else {
            score += 150;
            showToast('❤️ Nyawa Penuh! (+150 Skor Bonus)');
          }
        }
        scene.remove(p);
        powerupMeshes.splice(i, 1);
      } else if (p.position.z > 14) {
        scene.remove(p); powerupMeshes.splice(i, 1);
      }
    }

    updateHUD();
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  syncCameraBase();
  renderer.setSize(window.innerWidth, window.innerHeight);
  resizeConfetti();
});

animate();