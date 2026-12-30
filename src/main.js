import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FloatingBook } from './floatingBook.js';
import { getSpreadLabel } from './bookTexture.js';
import { soundEngine } from './soundEffects.js';
import './style.css';

const SEASONS = {
  winter: {
    name: 'Winter Snow',
    bgTop: 0x070d1f,
    bgBottom: 0x132242,
    fogColor: 0x0b152c,
    keyColor: 0xeaf4ff,
    keyIntensity: 48,
    rimColor: 0x7dd3fc,
    rimIntensity: 28,
    glowColor: 0x93c5fd,
    glowIntensity: 6.2,
    particleColor: 0xe0f2fe,
    particleSize: 0.24,
    particleShape: 'snow',
    ringOpacity: 0.34,
    fallDir: -1, // Snow drifts downward
    driftSpeed: 1.0,
    swayAmp: 0.0025,
  },
  spring: {
    name: 'Spring Blossoms',
    bgTop: 0x160d24,
    bgBottom: 0x2e1c42,
    fogColor: 0x1f1330,
    keyColor: 0xffe8e0,
    keyIntensity: 52,
    rimColor: 0xf472b6,
    rimIntensity: 24,
    glowColor: 0xfda4af,
    glowIntensity: 5.8,
    particleColor: 0xfbcfe8,
    particleSize: 0.27,
    particleShape: 'blossom',
    ringOpacity: 0.28,
    fallDir: -0.65, // Petals drift gently downward & sideways
    driftSpeed: 0.85,
    swayAmp: 0.0045,
  },
  summer: {
    name: 'Summer Fireflies',
    bgTop: 0x071416,
    bgBottom: 0x142c2a,
    fogColor: 0x0c1e1d,
    keyColor: 0xffe6b3,
    keyIntensity: 56,
    rimColor: 0x34d399,
    rimIntensity: 22,
    glowColor: 0xfbbf24,
    glowIntensity: 7.0,
    particleColor: 0xfde68a,
    particleSize: 0.16,
    particleShape: 'firefly',
    ringOpacity: 0.3,
    fallDir: 1, // Fireflies float upward
    driftSpeed: 0.75,
    swayAmp: 0.0032,
  },
  autumn: {
    name: 'Autumn Leaves',
    bgTop: 0x170b0f,
    bgBottom: 0x351a17,
    fogColor: 0x241111,
    keyColor: 0xffd7ad,
    keyIntensity: 52,
    rimColor: 0xf97316,
    rimIntensity: 26,
    glowColor: 0xfb923c,
    glowIntensity: 6.5,
    particleColor: 0xfdba74,
    particleSize: 0.28,
    particleShape: 'leaf',
    ringOpacity: 0.32,
    fallDir: -0.9, // Leaves drift down with a wider breeze
    driftSpeed: 0.95,
    swayAmp: 0.0055,
  },
};

function getSeasonForSpread(spreadIdx) {
  // 0: Dec 2025, 1: Jan 2026, 2: Feb 2026, 12: Dec 2026 -> Winter
  if (spreadIdx <= 2 || spreadIdx === 12) return SEASONS.winter;
  // 3: Mar, 4: Apr, 5: May -> Spring
  if (spreadIdx <= 5) return SEASONS.spring;
  // 6: Jun, 7: Jul, 8: Aug -> Summer
  if (spreadIdx <= 8) return SEASONS.summer;
  // 9: Sep, 10: Oct, 11: Nov -> Autumn
  return SEASONS.autumn;
}

const THEMES = [
  { mode: 'seasonal', name: 'Seasonal' },
  {
    mode: 'fixed',
    name: 'Arcane Night',
    bgTop: 0x090b16,
    bgBottom: 0x14182b,
    fogColor: 0x0d1020,
    keyColor: 0xffe4b5,
    keyIntensity: 48,
    rimColor: 0x5c8aff,
    rimIntensity: 26,
    glowColor: 0xffaa44,
    glowIntensity: 6.5,
    particleColor: 0xffd88a,
    particleSize: 0.15,
    particleShape: 'firefly',
    ringOpacity: 0.32,
    fallDir: 1,
    driftSpeed: 0.85,
    swayAmp: 0.0018,
  },
  {
    mode: 'fixed',
    name: 'Sunlit Library',
    bgTop: 0x1c1512,
    bgBottom: 0x3a2a1e,
    fogColor: 0x261b14,
    keyColor: 0xfff2dc,
    keyIntensity: 62,
    rimColor: 0xffb870,
    rimIntensity: 22,
    glowColor: 0xffcf77,
    glowIntensity: 4.5,
    particleColor: 0xffe9b8,
    particleSize: 0.14,
    particleShape: 'firefly',
    ringOpacity: 0.18,
    fallDir: 1,
    driftSpeed: 0.65,
    swayAmp: 0.0015,
  },
  {
    mode: 'fixed',
    name: 'Twilight Ember',
    bgTop: 0x110815,
    bgBottom: 0x2b1029,
    fogColor: 0x1a0a1e,
    keyColor: 0xffcfa8,
    keyIntensity: 52,
    rimColor: 0xd946ef,
    rimIntensity: 28,
    glowColor: 0xff5e7e,
    glowIntensity: 7.5,
    particleColor: 0xff9ec4,
    particleSize: 0.16,
    particleShape: 'firefly',
    ringOpacity: 0.36,
    fallDir: 1,
    driftSpeed: 0.9,
    swayAmp: 0.002,
  },
];

let themeIdx = 0;
const initialAtmos = SEASONS.winter;
const curBgTop = new THREE.Color(initialAtmos.bgTop);
const curBgBottom = new THREE.Color(initialAtmos.bgBottom);
const tgtBgTop = new THREE.Color();
const tgtBgBottom = new THREE.Color();
const tgtFog = new THREE.Color();
const tgtKey = new THREE.Color();
const tgtRim = new THREE.Color();
const tgtGlow = new THREE.Color();
const tgtParticle = new THREE.Color();
let curFallDir = initialAtmos.fallDir;
let curDriftSpeed = initialAtmos.driftSpeed;
let curSwayAmp = initialAtmos.swayAmp;

// Scene & Renderer
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(initialAtmos.fogColor, 0.045);

const camera = new THREE.PerspectiveCamera(
  42,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

function getDefaultCameraZ() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect >= 1) return 6.8;
  // Pull back smoothly on narrow portrait mobile screens so the open book fits horizontally
  return Math.min(13.2, 6.8 * (0.96 / Math.max(0.48, aspect)));
}

camera.position.set(0, 1.35, getDefaultCameraZ());

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

// OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.enablePan = false;
controls.minDistance = 3.6;
controls.maxDistance = 17;
controls.minPolarAngle = Math.PI * 0.2;
controls.maxPolarAngle = Math.PI * 0.78;
controls.target.set(0, 0.1, 0);

// Lighting
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e1410, 0.9);
scene.add(hemiLight);

const keyLight = new THREE.PointLight(initialAtmos.keyColor, initialAtmos.keyIntensity, 24, 1.7);
keyLight.position.set(2.4, 4.2, 4.6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.001;
scene.add(keyLight);

const rimLight = new THREE.PointLight(initialAtmos.rimColor, initialAtmos.rimIntensity, 22, 1.6);
rimLight.position.set(-4.2, 2.5, -4.5);
scene.add(rimLight);

const underGlow = new THREE.PointLight(initialAtmos.glowColor, initialAtmos.glowIntensity, 10, 1.8);
underGlow.position.set(0, -2.1, 0.5);
scene.add(underGlow);

// Floating Book
const book = new FloatingBook();
scene.add(book.root);

// Pre-warm cover & initial spreads, then smoothly dismiss the mystical intro screen
const introOverlay = document.getElementById('intro-overlay');
const introStartTime = performance.now();

setTimeout(() => {
  book.prewarmSpread(0);
  book.prewarmSpread(1);
  book.prewarmSpread(12);

  // Render at least one frame so WebGL shaders are compiled before revealing
  renderer.render(scene, camera);

  const elapsedMs = performance.now() - introStartTime;
  const minDisplayMs = 1700;
  const remaining = Math.max(0, minDisplayMs - elapsedMs);

  setTimeout(() => {
    if (introOverlay) {
      introOverlay.classList.add('is-hidden');
    }
  }, remaining);
}, 120);

// Subtle Arcane Halo Ring beneath the levitating book
const haloGroup = new THREE.Group();
haloGroup.position.set(0, -2.05, 0);
scene.add(haloGroup);

const ringGeo = new THREE.RingGeometry(1.55, 1.62, 64);
const ringMat = new THREE.MeshBasicMaterial({
  color: 0xebc678,
  transparent: true,
  opacity: initialAtmos.ringOpacity,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const outerRing = new THREE.Mesh(ringGeo, ringMat);
outerRing.rotation.x = -Math.PI / 2;
haloGroup.add(outerRing);

const innerRingGeo = new THREE.RingGeometry(1.08, 1.12, 64);
const innerRingMat = ringMat.clone();
innerRingMat.opacity = initialAtmos.ringOpacity * 0.65;
const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
innerRing.rotation.x = -Math.PI / 2;
haloGroup.add(innerRing);

// Floating Dust / Ember Particles
const particleCount = 240;
const particlePositions = new Float32Array(particleCount * 3);
const particleSpeeds = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - 0.5) * 11;
  particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
  particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 9;
  particleSpeeds[i] = 0.15 + Math.random() * 0.45;
}

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

// Procedural seasonal particle textures (snowflake, spring flower, firefly, autumn leaf)
function createSeasonalParticleTextures() {
  const makeTex = (drawFn) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.translate(64, 64);
    drawFn(ctx);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // 1. 6-pointed crystalline snowflake
  const snow = makeTex((ctx) => {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 56);
    glow.addColorStop(0, 'rgba(255,255,255,0.95)');
    glow.addColorStop(0.5, 'rgba(220,242,255,0.35)');
    glow.addColorStop(1, 'rgba(220,242,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -44);
      // Small crystal branches
      ctx.moveTo(0, -22);
      ctx.lineTo(-10, -32);
      ctx.moveTo(0, -22);
      ctx.lineTo(10, -32);
      ctx.moveTo(0, -34);
      ctx.lineTo(-7, -41);
      ctx.moveTo(0, -34);
      ctx.lineTo(7, -41);
      ctx.stroke();
      ctx.restore();
    }
  });

  // 2. 5-petal spring blossom flower
  const blossom = makeTex((ctx) => {
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      const grad = ctx.createRadialGradient(0, -22, 4, 0, -24, 24);
      grad.addColorStop(0, '#fff5f8');
      grad.addColorStop(0.6, '#fbcfe8');
      grad.addColorStop(1, '#f472b6');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(-18, -14, -20, -44, 0, -48);
      ctx.bezierCurveTo(20, -44, 18, -14, 0, -4);
      ctx.fill();
      ctx.restore();
    }
    // Golden center
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Glowing summer firefly orb
  const firefly = makeTex((ctx) => {
    const rad = ctx.createRadialGradient(0, 0, 0, 0, 0, 58);
    rad.addColorStop(0, 'rgba(255,255,245,1)');
    rad.addColorStop(0.28, 'rgba(255,235,155,0.85)');
    rad.addColorStop(0.65, 'rgba(251,191,36,0.22)');
    rad.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Autumn leaf silhouette
  const leaf = makeTex((ctx) => {
    ctx.rotate(-0.35);
    const grad = ctx.createLinearGradient(0, -48, 0, 42);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(0.55, '#fb923c');
    grad.addColorStop(1, '#c2410c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.bezierCurveTo(28, -26, 36, 8, 6, 30);
    ctx.lineTo(0, 48);
    ctx.lineTo(-4, 48);
    ctx.lineTo(-6, 30);
    ctx.bezierCurveTo(-36, 8, -28, -26, 0, -46);
    ctx.fill();

    // Central vein
    ctx.strokeStyle = 'rgba(124, 45, 18, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, 44);
    ctx.stroke();
  });

  return { snow, blossom, firefly, leaf };
}

const PARTICLE_TEXTURES = createSeasonalParticleTextures();
let activeParticleShape = initialAtmos.particleShape;

const particleMat = new THREE.PointsMaterial({
  size: initialAtmos.particleSize,
  map: PARTICLE_TEXTURES[activeParticleShape],
  color: initialAtmos.particleColor,
  transparent: true,
  opacity: 0.88,
  alphaTest: 0.02,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// --- Page 13 (Dec 2026) Secret Finale: Golden Star-Burst & Floating Heart Constellation ---
const finaleGroup = new THREE.Group();
scene.add(finaleGroup);

// 1. Floating Heart Constellation above the open book
const heartCount = 36;
const heartPositions = new Float32Array(heartCount * 3);
const heartLinePositions = [];
for (let i = 0; i < heartCount; i++) {
  const t = (i / heartCount) * Math.PI * 2;
  const hx = 16 * Math.pow(Math.sin(t), 3) * 0.068;
  const hy =
    (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.068;
  const hz = Math.sin(t * 2) * 0.12;
  heartPositions[i * 3] = hx;
  heartPositions[i * 3 + 1] = hy;
  heartPositions[i * 3 + 2] = hz;

  const next = (i + 1) % heartCount;
  const nt = (next / heartCount) * Math.PI * 2;
  const nx = 16 * Math.pow(Math.sin(nt), 3) * 0.068;
  const ny =
    (13 * Math.cos(nt) - 5 * Math.cos(2 * nt) - 2 * Math.cos(3 * nt) - Math.cos(4 * nt)) * 0.068;
  const nz = Math.sin(nt * 2) * 0.12;
  heartLinePositions.push(hx, hy, hz, nx, ny, nz);
}

const heartGeo = new THREE.BufferGeometry();
heartGeo.setAttribute('position', new THREE.BufferAttribute(heartPositions, 3));
const heartMat = new THREE.PointsMaterial({
  size: 0.24,
  map: PARTICLE_TEXTURES.firefly,
  color: 0xffe29f,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const heartPoints = new THREE.Points(heartGeo, heartMat);

const heartLineGeo = new THREE.BufferGeometry();
heartLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(heartLinePositions, 3));
const heartLineMat = new THREE.LineBasicMaterial({
  color: 0xfde68a,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const heartLines = new THREE.LineSegments(heartLineGeo, heartLineMat);

const heartHolder = new THREE.Group();
heartHolder.position.set(0, 2.25, -1.25);
heartHolder.add(heartPoints);
heartHolder.add(heartLines);
finaleGroup.add(heartHolder);

// 2. Golden Star-Burst Particle Effect
const burstCount = 90;
const burstPos = new Float32Array(burstCount * 3);
const burstVel = new Float32Array(burstCount * 3);
for (let i = 0; i < burstCount; i++) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const spd = 1.6 + Math.random() * 2.4;
  burstVel[i * 3] = Math.sin(phi) * Math.cos(theta) * spd;
  burstVel[i * 3 + 1] = Math.cos(phi) * spd * 0.75 + 0.6;
  burstVel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;
}
const burstGeo = new THREE.BufferGeometry();
burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
const burstMat = new THREE.PointsMaterial({
  size: 0.22,
  map: PARTICLE_TEXTURES.firefly,
  color: 0xffe599,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const burstPoints = new THREE.Points(burstGeo, burstMat);
finaleGroup.add(burstPoints);

let burstActive = false;
let burstAge = 0;
let finaleTriggeredOnce = false;

function triggerFinaleBurst() {
  const p = burstGeo.attributes.position;
  for (let i = 0; i < burstCount; i++) {
    p.setXYZ(i, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0.2);
  }
  p.needsUpdate = true;
  burstActive = true;
  burstAge = 0;
  burstMat.opacity = 1;
}

// Photo Zoom state
let isPhotoZoomed = false;
let isReturningFromZoom = false;
const savedCamPos = new THREE.Vector3(0, 1.35, 6.8);
const savedTarget = new THREE.Vector3(0, 0.1, 0);
const zoomTargetVec = new THREE.Vector3();
const zoomCamVec = new THREE.Vector3();
const photoNormalVec = new THREE.Vector3();

function enterPhotoZoom() {
  if (!isPhotoZoomed && !isReturningFromZoom) {
    savedCamPos.copy(camera.position);
    savedTarget.copy(controls.target);
  }
  isPhotoZoomed = true;
  isReturningFromZoom = false;
  controls.enabled = false;
  syncOpenButton();
}

function exitPhotoZoom() {
  if (!isPhotoZoomed) return;
  isPhotoZoomed = false;
  isReturningFromZoom = true;
  syncOpenButton();
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isPhotoZoomed) {
    exitPhotoZoom();
  }
});

// Pointer tracking for subtle parallax + raycast click
const pointer = new THREE.Vector2(0, 0);
let pointerDownPos = { x: 0, y: 0 };

window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

const raycaster = new THREE.Raycaster();
renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 10) return; // Was an orbit drag, not a tap/click

  const ndc = new THREE.Vector2(
    (e.clientX / window.innerWidth) * 2 - 1,
    -(e.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObject(book.root, true);

  if (hits.length > 0) {
    if (!book.isOpen) {
      book.toggleOpen();
      soundEngine.playBookOpen();
      soundEngine.startAmbientMusic();
      syncOpenButton();
      return;
    }

    // Check if the click landed inside the left page's photo frame
    const leftHit = hits.find((h) => h.object === book.leftPageMesh);
    if (leftHit && leftHit.uv && !book.isFlipping) {
      const { x: u, y: v } = leftHit.uv;
      if (u >= 0.13 && u <= 0.87 && v >= 0.36 && v <= 0.85) {
        if (isPhotoZoomed) {
          exitPhotoZoom();
        } else {
          enterPhotoZoom();
        }
        return;
      }
    }

    if (isPhotoZoomed) {
      exitPhotoZoom();
      return;
    }

    attemptTurn(1);
  } else if (isPhotoZoomed) {
    // Clicking anywhere outside the book while zoomed in zooms back out
    exitPhotoZoom();
  }
});

// Interactive "Remember When...?" Memory Quizzes before unlocking special spreads
const PAGE_QUIZZES = {
  5: {
    question: 'Before we unlock Manali… what were you wearing when you arrived at the office that morning?',
    options: [
      { label: 'A red jacket & blue jeans', hint: 'Nope! Think classic black & white stripes…' },
      { label: 'Black trousers & a black-and-white striped tee', correct: true },
      { label: 'A cozy yellow hoodie', hint: 'Wrong colors! Think black & white stripes…' },
    ],
  },
  8: {
    question: 'Before August unlocks… what dish at King Chinese became my absolute favorite?',
    options: [
      { label: 'Veg Manchurian', hint: 'Good, but not the one! Think butter, chilli & garlic…' },
      { label: 'Butter Chilli Garlic Noodles', correct: true },
      { label: 'Chilli Paneer', hint: 'Wrong! It’s noodles, and it’s legendary.' },
    ],
  },
  9: {
    question: 'One quick check… what time did I wake you up for Mansa Devi temple?',
    options: [
      { label: '8:00 AM', hint: 'Haha, way too late! I couldn’t sleep all night…' },
      { label: '5:00 AM', correct: true },
      { label: '6:30 AM', hint: 'Earlier! Think pre-sunrise excitement.' },
    ],
  },
};

const unlockedSpreads = new Set();
const quizModal = document.getElementById('quiz-modal');
const quizQuestionEl = document.getElementById('quiz-question');
const quizOptionsEl = document.getElementById('quiz-options');
const quizHintEl = document.getElementById('quiz-hint');
const btnCloseQuiz = document.getElementById('btn-close-quiz');

function openMemoryQuiz(targetSpread, direction) {
  const quiz = PAGE_QUIZZES[targetSpread];
  if (!quiz || !quizModal) return;

  quizQuestionEl.textContent = quiz.question;
  quizHintEl.hidden = true;
  quizHintEl.textContent = '';
  quizOptionsEl.innerHTML = '';

  quiz.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-opt-btn';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      if (opt.correct) {
        unlockedSpreads.add(targetSpread);
        quizModal.hidden = true;
        soundEngine.playUnlockChime();
        if (book.turnPage(direction)) {
          soundEngine.playPageTurn(book.pendingSpread);
        }
        syncOpenButton();
      } else {
        btn.classList.remove('is-wrong');
        void btn.offsetWidth; // restart shake animation
        btn.classList.add('is-wrong');
        quizHintEl.textContent = opt.hint;
        quizHintEl.hidden = false;
      }
    });
    quizOptionsEl.appendChild(btn);
  });

  quizModal.hidden = false;
}

if (btnCloseQuiz && quizModal) {
  btnCloseQuiz.addEventListener('click', () => {
    quizModal.hidden = true;
  });
  quizModal.addEventListener('click', (e) => {
    if (e.target === quizModal) {
      quizModal.hidden = true;
    }
  });
}

function attemptTurn(direction) {
  if (book.isFlipping) return;
  const targetSpread = book.currentSpread + direction;
  if (targetSpread < 0 || targetSpread >= book.totalSpreads) return;

  if (PAGE_QUIZZES[targetSpread] && !unlockedSpreads.has(targetSpread)) {
    openMemoryQuiz(targetSpread, direction);
    return;
  }

  if (book.turnPage(direction)) {
    soundEngine.playPageTurn(book.pendingSpread);
  }
  syncOpenButton();
}

// HUD Controls
const btnToggleOpen = document.getElementById('btn-toggle-open');
const btnPrevPage = document.getElementById('btn-prev-page');
const btnNextPage = document.getElementById('btn-next-page');
const btnTheme = document.getElementById('btn-theme');
const btnSound = document.getElementById('btn-sound');
const btnMuteSubtle = document.getElementById('btn-mute-subtle');
const btnSecretLetter = document.getElementById('btn-secret-letter');
const secretLetterModal = document.getElementById('secret-letter-modal');
const btnCloseLetter = document.getElementById('btn-close-letter');
const spreadStatus = document.getElementById('spread-status');

function syncOpenButton() {
  const label = btnToggleOpen.querySelector('.btn-label');
  const icon = btnToggleOpen.querySelector('.btn-icon');
  const activeIdx = book.isFlipping ? book.pendingSpread : book.currentSpread;
  const isFinalePage = book.isOpen && activeIdx === book.totalSpreads - 1;

  if (book.isOpen) {
    label.textContent = 'Close Book';
    icon.textContent = '📕';
    spreadStatus.textContent = isPhotoZoomed
      ? 'Viewing Photo · Click photo again or press Esc to zoom out'
      : `${getSpreadLabel(activeIdx)} · Click photo to zoom · Click right page for next`;
    btnPrevPage.disabled = !book.canTurnPrev();
    btnNextPage.disabled = !book.canTurnNext();
  } else {
    label.textContent = 'Open Book';
    icon.textContent = '📖';
    spreadStatus.textContent = 'Closed · Drag to orbit · Click the book or Open Book to begin';
    btnPrevPage.disabled = !book.canTurnPrev();
    btnNextPage.disabled = !book.canTurnNext();
  }

  if (btnSecretLetter) {
    btnSecretLetter.hidden = !isFinalePage;
  }

  if (isFinalePage && !finaleTriggeredOnce) {
    finaleTriggeredOnce = true;
    triggerFinaleBurst();
    soundEngine.playFinaleChime();
  } else if (!isFinalePage) {
    finaleTriggeredOnce = false;
  }
}
syncOpenButton();

btnToggleOpen.addEventListener('click', () => {
  exitPhotoZoom();
  const opened = book.toggleOpen();
  if (opened) {
    soundEngine.playBookOpen();
    soundEngine.startAmbientMusic();
  } else {
    soundEngine.playBookClose();
    soundEngine.stopAmbientMusic();
  }
  syncOpenButton();
});

btnPrevPage.addEventListener('click', () => {
  exitPhotoZoom();
  if (!book.isOpen) {
    book.toggleOpen();
    soundEngine.playBookOpen();
    soundEngine.startAmbientMusic();
    syncOpenButton();
  } else {
    attemptTurn(-1);
  }
});

btnNextPage.addEventListener('click', () => {
  exitPhotoZoom();
  if (!book.isOpen) {
    book.toggleOpen();
    soundEngine.playBookOpen();
    soundEngine.startAmbientMusic();
    syncOpenButton();
  } else {
    attemptTurn(1);
  }
});

if (btnMuteSubtle) {
  btnMuteSubtle.addEventListener('click', () => {
    const muted = soundEngine.toggleMute();
    btnMuteSubtle.classList.toggle('is-muted', muted);
    btnMuteSubtle.title = muted ? 'Unmute Music & Sounds' : 'Mute Music & Sounds';
  });
}

const btnDownloadKeepsake = document.getElementById('btn-download-keepsake');

function downloadKeepsakeCard() {
  const w = 1080;
  const h = 1440;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Deep starlit background
  const bg = ctx.createRadialGradient(w / 2, h * 0.45, 100, w / 2, h / 2, h * 0.75);
  bg.addColorStop(0, '#182144');
  bg.addColorStop(1, '#080b18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Parchment card
  const cx = 86;
  const cy = 96;
  const cw = w - 172;
  const ch = h - 192;
  const cardBg = ctx.createRadialGradient(w / 2, h * 0.35, 80, w / 2, h / 2, ch * 0.75);
  cardBg.addColorStop(0, '#fffaf0');
  cardBg.addColorStop(0.7, '#f4e6ca');
  cardBg.addColorStop(1, '#e3cea6');
  ctx.fillStyle = cardBg;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 28);
  ctx.fill();

  ctx.strokeStyle = '#c69a4b';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(180, 138, 70, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx + 26, cy + 26, cw - 52, ch - 52);

  // Wax seal "D · S"
  ctx.fillStyle = '#8f1d2c';
  ctx.beginPath();
  ctx.arc(w / 2, cy + 115, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0b765';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffe7a3';
  ctx.font = '700 28px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('D · S', w / 2, cy + 117);
  ctx.textBaseline = 'alphabetic';

  // Eyebrow & Title
  ctx.fillStyle = '#7c5220';
  ctx.font = '600 22px Cinzel, Georgia, serif';
  ctx.fillText('THE YEAR WE MET · DEC 2025 — DEC 2026', w / 2, cy + 215);

  ctx.fillStyle = '#1c1108';
  ctx.font = '700 54px Cinzel, Georgia, serif';
  ctx.fillText('Happy New Year, DS', w / 2, cy + 286);

  // Body paragraphs
  const paras = [
    'Dear DS,',
    'You made it through all thirteen chapters of our first orbit—from a quiet little Secret Santa lamp in December 2025 to the winter stars of tonight.',
    'As 2026 closes and 2027 begins, I wish you a year filled with effortless laughter, warm chai, peaceful mornings, and every dream your Sagittarius heart quietly chases. Whenever a day feels heavy, remember: under these very same stars, I’m always walking beside you.',
    'P.S. Also hoping in this new year you get even prettier—and your things get a little thicker too 🍑❤️',
  ];

  ctx.fillStyle = '#24160b';
  ctx.font = '400 36px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  let curY = cy + 375;
  const textX = cx + 76;
  const maxW = cw - 152;

  for (const p of paras) {
    const words = p.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, textX, curY);
        line = word;
        curY += 50;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, textX, curY);
      curY += 74;
    }
  }

  ctx.fillStyle = '#6f4619';
  ctx.font = 'italic 400 34px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Happy New Year 2027 — always written in starlight, ✦', cx + cw - 76, cy + ch - 76);

  const link = document.createElement('a');
  link.download = 'The-Year-We-Met-DS-2026.png';
  link.href = c.toDataURL('image/png');
  link.click();
}

if (btnDownloadKeepsake) {
  btnDownloadKeepsake.addEventListener('click', () => {
    soundEngine.playUnlockChime();
    downloadKeepsakeCard();
  });
}

if (btnSecretLetter && secretLetterModal && btnCloseLetter) {
  btnSecretLetter.addEventListener('click', () => {
    secretLetterModal.hidden = false;
  });
  btnCloseLetter.addEventListener('click', () => {
    secretLetterModal.hidden = true;
  });
  secretLetterModal.addEventListener('click', (e) => {
    if (e.target === secretLetterModal) {
      secretLetterModal.hidden = true;
    }
  });
}

if (btnSound) {
  btnSound.addEventListener('click', () => {
    const muted = soundEngine.toggleMute();
    btnSound.querySelector('.btn-icon').textContent = muted ? '🔇' : '🔊';
    btnSound.querySelector('.btn-label').textContent = muted ? 'Muted' : 'Sound On';
  });
}

if (btnTheme) {
  btnTheme.addEventListener('click', () => {
    themeIdx = (themeIdx + 1) % THEMES.length;
    btnTheme.querySelector('.btn-label').textContent = THEMES[themeIdx].name;
  });
}

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (!isPhotoZoomed && !isReturningFromZoom) {
    camera.position.z = getDefaultCameraZ();
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  book.update(elapsed, delta, pointer.x, pointer.y);

  // Smoothly transition atmosphere & weather to match active month (or selected theme)
  const activeSpread = book.isFlipping ? book.pendingSpread : book.currentSpread;
  const targetAtmos =
    THEMES[themeIdx].mode === 'seasonal'
      ? getSeasonForSpread(activeSpread)
      : THEMES[themeIdx];

  const lerpAlpha = Math.min(1, delta * 2.4);
  tgtBgTop.setHex(targetAtmos.bgTop);
  tgtBgBottom.setHex(targetAtmos.bgBottom);
  curBgTop.lerp(tgtBgTop, lerpAlpha);
  curBgBottom.lerp(tgtBgBottom, lerpAlpha);
  document.documentElement.style.setProperty('--bg-top', `#${curBgTop.getHexString()}`);
  document.documentElement.style.setProperty('--bg-bottom', `#${curBgBottom.getHexString()}`);

  scene.fog.color.lerp(tgtFog.setHex(targetAtmos.fogColor), lerpAlpha);
  keyLight.color.lerp(tgtKey.setHex(targetAtmos.keyColor), lerpAlpha);
  keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, targetAtmos.keyIntensity, lerpAlpha);
  rimLight.color.lerp(tgtRim.setHex(targetAtmos.rimColor), lerpAlpha);
  rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, targetAtmos.rimIntensity, lerpAlpha);
  underGlow.color.lerp(tgtGlow.setHex(targetAtmos.glowColor), lerpAlpha);
  underGlow.intensity = THREE.MathUtils.lerp(underGlow.intensity, targetAtmos.glowIntensity, lerpAlpha);
  particleMat.color.lerp(tgtParticle.setHex(targetAtmos.particleColor), lerpAlpha);
  particleMat.size = THREE.MathUtils.lerp(particleMat.size, targetAtmos.particleSize, lerpAlpha);
  if (activeParticleShape !== targetAtmos.particleShape) {
    activeParticleShape = targetAtmos.particleShape;
    particleMat.map = PARTICLE_TEXTURES[activeParticleShape];
    particleMat.blending =
      activeParticleShape === 'blossom' || activeParticleShape === 'leaf'
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;
    particleMat.needsUpdate = true;
  }
  ringMat.opacity = THREE.MathUtils.lerp(ringMat.opacity, targetAtmos.ringOpacity, lerpAlpha);
  innerRingMat.opacity = ringMat.opacity * 0.65;

  curFallDir = THREE.MathUtils.lerp(curFallDir, targetAtmos.fallDir, lerpAlpha);
  curDriftSpeed = THREE.MathUtils.lerp(curDriftSpeed, targetAtmos.driftSpeed, lerpAlpha);
  curSwayAmp = THREE.MathUtils.lerp(curSwayAmp, targetAtmos.swayAmp, lerpAlpha);

  // Pulse halo rings in sync with levitation
  const pulse = 1 + Math.sin(elapsed * 1.15) * 0.04;
  haloGroup.scale.set(pulse, 1, pulse);
  outerRing.rotation.z = elapsed * 0.12;
  innerRing.rotation.z = -elapsed * 0.18;

  // Page 13 Finale: smooth heart constellation & star-burst update
  const isFinaleActive = book.isOpen && activeSpread === book.totalSpreads - 1;
  const targetHeartOpacity = isFinaleActive ? 0.92 : 0;
  const targetLineOpacity = isFinaleActive ? 0.34 : 0;
  heartMat.opacity = THREE.MathUtils.lerp(heartMat.opacity, targetHeartOpacity, lerpAlpha);
  heartLineMat.opacity = THREE.MathUtils.lerp(heartLineMat.opacity, targetLineOpacity, lerpAlpha);
  const heartBeat = 1 + Math.sin(elapsed * 2.2) * 0.035;
  heartHolder.scale.setScalar(heartBeat);
  heartHolder.position.y = 2.25 + Math.sin(elapsed * 1.15) * 0.14;
  heartHolder.rotation.y = Math.sin(elapsed * 0.5) * 0.12;

  if (burstActive) {
    burstAge += delta;
    const bPos = burstGeo.attributes.position;
    for (let i = 0; i < burstCount; i++) {
      bPos.setX(i, bPos.getX(i) + burstVel[i * 3] * delta);
      bPos.setY(i, bPos.getY(i) + (burstVel[i * 3 + 1] - burstAge * 0.6) * delta);
      bPos.setZ(i, bPos.getZ(i) + burstVel[i * 3 + 2] * delta);
    }
    bPos.needsUpdate = true;
    burstMat.opacity = Math.max(0, 1 - burstAge / 1.8);
    if (burstAge >= 1.8) {
      burstActive = false;
      burstMat.opacity = 0;
    }
  }

  // Drift seasonal weather particles (snow/petals/leaves fall, fireflies rise)
  const posAttr = particleGeo.attributes.position;
  for (let i = 0; i < particleCount; i++) {
    let y = posAttr.getY(i) + particleSpeeds[i] * curDriftSpeed * curFallDir * delta;
    let x = posAttr.getX(i) + Math.sin(elapsed * 0.8 + i) * curSwayAmp;
    if (curFallDir >= 0 && y > 4.2) {
      y = -4.0;
      x = (Math.random() - 0.5) * 11;
    } else if (curFallDir < 0 && y < -4.0) {
      y = 4.2;
      x = (Math.random() - 0.5) * 11;
    }
    posAttr.setY(i, y);
    posAttr.setX(i, x);
  }
  posAttr.needsUpdate = true;

  // Smooth camera zoom when inspecting a left-page photo
  if (isPhotoZoomed && book.isOpen) {
    // Center of the photo frame on leftPageMesh in local coordinates
    zoomTargetVec.set(-book.pageW * 0.5, 0.28, 0.16);
    book.leftPageMesh.localToWorld(zoomTargetVec);

    // Compute world-space outward normal of leftPageMesh (+Z in leftPageMesh space)
    const zoomDist = window.innerWidth < 600 ? 2.85 : 2.35;
    photoNormalVec.set(0, 0, 1).transformDirection(book.leftPageMesh.matrixWorld).normalize();
    zoomCamVec.copy(zoomTargetVec).addScaledVector(photoNormalVec, zoomDist);

    const camAlpha = Math.min(1, delta * 4.5);
    camera.position.lerp(zoomCamVec, camAlpha);
    controls.target.lerp(zoomTargetVec, camAlpha);
    camera.lookAt(controls.target);
  } else if (isReturningFromZoom) {
    const camAlpha = Math.min(1, delta * 5.0);
    camera.position.lerp(savedCamPos, camAlpha);
    controls.target.lerp(savedTarget, camAlpha);
    camera.lookAt(controls.target);
    if (
      camera.position.distanceTo(savedCamPos) < 0.03 &&
      controls.target.distanceTo(savedTarget) < 0.03
    ) {
      camera.position.copy(savedCamPos);
      controls.target.copy(savedTarget);
      isReturningFromZoom = false;
      controls.enabled = true;
    }
  } else {
    controls.update();
  }
  renderer.render(scene, camera);
}

animate();
