/**
 * ═══════════════════════════════════════════════════════════════
 *  NEXUS CITY — script.js
 *  A fully interactive 3D city built with Three.js r128
 *  Author: NexusCity Engine v1.0
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

/* ════════════════════════════════════════════════════
   0.  GLOBALS & CONFIG
════════════════════════════════════════════════════ */
const CFG = {
  CITY_SIZE:      400,          // half-extent of the city grid
  BLOCK_SIZE:     28,           // size of a city block
  ROAD_WIDTH:     8,            // width of a road
  NUM_BLOCKS_X:   12,
  NUM_BLOCKS_Z:   12,
  BUILDING_MIN_H: 8,
  BUILDING_MAX_H: 80,
  PLAYER_SPEED:   18,
  PLAYER_HEIGHT:  2.2,
  CAMERA_FOV:     70,
  FOG_NEAR:       40,
  FOG_FAR_DAY:    220,
  FOG_FAR_NIGHT:  100,
  CAR_SPEED_MIN:  12,
  CAR_SPEED_MAX:  28,
  NUM_CARS:       30,
  NUM_NPCS:       20,
  COLLISION_RADIUS: 1.6,
};

/* Building project data */
const BUILDING_DATA = [
  {
    title: "Neural Dashboard",
    category: "WEB APP",
    desc: "A real-time analytics platform using ML pipelines to surface insights from streaming event data. Built for enterprise scale.",
    stack: ["React", "TypeScript", "D3.js", "Python", "Kafka"],
    link: "#",
    color: 0x00aaff,
  },
  {
    title: "Quantum Auth",
    category: "SECURITY",
    desc: "Zero-knowledge proof authentication layer. Enables private credential verification without exposing user data to the server.",
    stack: ["Rust", "WebAssembly", "Node.js", "ZKP"],
    link: "#",
    color: 0xa855f7,
  },
  {
    title: "SkyMesh Network",
    category: "INFRASTRUCTURE",
    desc: "Distributed mesh networking protocol for IoT devices. Supports automatic topology optimization and self-healing routing.",
    stack: ["Go", "MQTT", "Kubernetes", "eBPF"],
    link: "#",
    color: 0x00ffaa,
  },
  {
    title: "Neon Commerce",
    category: "E-COMMERCE",
    desc: "Headless commerce engine with AI-powered personalization, real-time inventory sync across 50+ storefronts worldwide.",
    stack: ["Next.js", "GraphQL", "Stripe", "Redis", "Postgres"],
    link: "#",
    color: 0xff6b35,
  },
  {
    title: "Holo Studio",
    category: "CREATIVE TOOL",
    desc: "Browser-based 3D design environment for product visualization. Export to AR, VR, and standard 3D formats natively.",
    stack: ["Three.js", "WebGL2", "WASM", "WebXR"],
    link: "#",
    color: 0xffd700,
  },
  {
    title: "PulseChain",
    category: "BLOCKCHAIN",
    desc: "Layer-2 smart contract platform with sub-second finality. Compatible with EVM, optimized for DeFi applications.",
    stack: ["Solidity", "TypeScript", "Hardhat", "IPFS"],
    link: "#",
    color: 0xff2d78,
  },
  {
    title: "CortexAI",
    category: "AI / ML",
    desc: "Multi-modal LLM fine-tuning platform with data flywheel. Train, evaluate, and deploy custom models in under 10 minutes.",
    stack: ["Python", "PyTorch", "CUDA", "FastAPI", "Triton"],
    link: "#",
    color: 0x00f5ff,
  },
  {
    title: "OrbitOS",
    category: "OPERATING SYSTEM",
    desc: "Minimalist embedded OS for edge devices. Boots in 80ms, runs on 256 KB RAM. Built for industrial IoT deployments.",
    stack: ["C", "Rust", "RISC-V", "FreeRTOS"],
    link: "#",
    color: 0x88ff44,
  },
];

/* ════════════════════════════════════════════════════
   1.  SCENE SETUP
════════════════════════════════════════════════════ */
const canvas   = document.getElementById('city-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled  = true;
renderer.shadowMap.type     = THREE.PCFSoftShadowMap;
renderer.outputEncoding     = THREE.sRGBEncoding;
renderer.toneMapping        = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene  = new THREE.Scene();
scene.fog    = new THREE.Fog(0x0a0e1a, CFG.FOG_NEAR, CFG.FOG_FAR_DAY);

const camera = new THREE.PerspectiveCamera(CFG.CAMERA_FOV, window.innerWidth / window.innerHeight, 0.1, 800);
camera.position.set(0, CFG.PLAYER_HEIGHT, 0);

/* ════════════════════════════════════════════════════
   2.  LIGHTING
════════════════════════════════════════════════════ */
// Ambient
const ambientLight = new THREE.AmbientLight(0x99aacc, 0.6);
scene.add(ambientLight);

// Sun (directional)
const sunLight = new THREE.DirectionalLight(0xfff8e0, 1.6);
sunLight.position.set(80, 120, 60);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far  = 400;
sunLight.shadow.camera.left = sunLight.shadow.camera.bottom = -200;
sunLight.shadow.camera.right = sunLight.shadow.camera.top  =  200;
sunLight.shadow.bias = -0.0003;
scene.add(sunLight);

// Hemisphere sky/ground
const hemiLight = new THREE.HemisphereLight(0x88aaff, 0x223300, 0.5);
scene.add(hemiLight);

/* ════════════════════════════════════════════════════
   3.  SKY BACKGROUND
════════════════════════════════════════════════════ */
// Simple gradient sky using a large sphere
const skyGeo = new THREE.SphereGeometry(600, 16, 8);
skyGeo.scale(-1, 1, 1); // flip inside
const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
// paint gradient
const skyColors = [];
const skyPos    = skyGeo.attributes.position;
for (let i = 0; i < skyPos.count; i++) {
  const y  = skyPos.getY(i);
  const t  = Math.max(0, Math.min(1, (y + 200) / 400));
  const c  = new THREE.Color().lerpColors(new THREE.Color(0x1a2a4a), new THREE.Color(0x5588cc), t);
  skyColors.push(c.r, c.g, c.b);
}
skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(skyColors, 3));
const skyMesh = new THREE.Mesh(skyGeo, skyMat);
skyMesh.renderOrder = -1;
skyMesh.frustumCulled = false;
scene.add(skyMesh);

/* ════════════════════════════════════════════════════
   4.  CITY GENERATION
════════════════════════════════════════════════════ */
const buildings   = [];   // { mesh, box, data }
const roadMeshes  = [];
const streetLights= [];

// Reusable geometries / materials cache
const geoCache = {};
const matCache = {};

function getBoxGeo(w, h, d) {
  const key = `${w}|${h}|${d}`;
  if (!geoCache[key]) geoCache[key] = new THREE.BoxGeometry(w, h, d);
  return geoCache[key];
}

/* ── Ground plane ── */
function buildGround() {
  const geo = new THREE.PlaneGeometry(900, 900);
  const mat = new THREE.MeshLambertMaterial({ color: 0x111820 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

/* ── Road network ── */
function buildRoads() {
  const roadMat = new THREE.MeshLambertMaterial({ color: 0x1a1e28 });
  const lineMat = new THREE.MeshLambertMaterial({ color: 0xffee55, emissive: 0x554400 });
  const step    = CFG.BLOCK_SIZE + CFG.ROAD_WIDTH;

  for (let i = -CFG.NUM_BLOCKS_X; i <= CFG.NUM_BLOCKS_X; i++) {
    const x = i * step;
    // Vertical road
    const vGeo = new THREE.PlaneGeometry(CFG.ROAD_WIDTH, CFG.CITY_SIZE * 2.2);
    const vMesh = new THREE.Mesh(vGeo, roadMat);
    vMesh.rotation.x = -Math.PI / 2;
    vMesh.position.set(x, 0.01, 0);
    vMesh.receiveShadow = true;
    scene.add(vMesh);
    roadMeshes.push(vMesh);

    // Dashed center line
    for (let dash = -10; dash <= 10; dash++) {
      const dGeo  = new THREE.PlaneGeometry(0.2, 2.5);
      const dMesh = new THREE.Mesh(dGeo, lineMat);
      dMesh.rotation.x = -Math.PI / 2;
      dMesh.position.set(x, 0.02, dash * 9);
      scene.add(dMesh);
    }
  }

  for (let j = -CFG.NUM_BLOCKS_Z; j <= CFG.NUM_BLOCKS_Z; j++) {
    const z = j * step;
    const hGeo  = new THREE.PlaneGeometry(CFG.CITY_SIZE * 2.2, CFG.ROAD_WIDTH);
    const hMesh = new THREE.Mesh(hGeo, roadMat);
    hMesh.rotation.x = -Math.PI / 2;
    hMesh.position.set(0, 0.01, z);
    hMesh.receiveShadow = true;
    scene.add(hMesh);
    roadMeshes.push(hMesh);

    for (let dash = -10; dash <= 10; dash++) {
      const dGeo  = new THREE.PlaneGeometry(2.5, 0.2);
      const dMesh = new THREE.Mesh(dGeo, lineMat);
      dMesh.rotation.x = -Math.PI / 2;
      dMesh.position.set(dash * 9, 0.02, z);
      scene.add(dMesh);
    }
  }
}

/* ── Pavement / sidewalks ── */
function buildSidewalks() {
  const mat  = new THREE.MeshLambertMaterial({ color: 0x252d3a });
  const step = CFG.BLOCK_SIZE + CFG.ROAD_WIDTH;
  for (let i = -CFG.NUM_BLOCKS_X; i < CFG.NUM_BLOCKS_X; i++) {
    for (let j = -CFG.NUM_BLOCKS_Z; j < CFG.NUM_BLOCKS_Z; j++) {
      const cx = i * step + step / 2;
      const cz = j * step + step / 2;
      const geo  = new THREE.BoxGeometry(CFG.BLOCK_SIZE + 2, 0.25, CFG.BLOCK_SIZE + 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, 0.12, cz);
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
}

/* ── Buildings ── */
function buildCity() {
  const step = CFG.BLOCK_SIZE + CFG.ROAD_WIDTH;
  let dataIdx = 0;

  for (let i = -CFG.NUM_BLOCKS_X; i < CFG.NUM_BLOCKS_X; i++) {
    for (let j = -CFG.NUM_BLOCKS_Z; j < CFG.NUM_BLOCKS_Z; j++) {
      const cx   = i * step + step / 2;
      const cz   = j * step + step / 2;
      const dist = Math.sqrt(cx * cx + cz * cz);

      // vary density — sparse near center
      const numBuildings = dist < 40 ? 1 : seededRand(i, j) > 0.3 ? 3 : 1;

      for (let b = 0; b < numBuildings; b++) {
        placeBuilding(cx, cz, i, j, b, numBuildings, dataIdx);
        dataIdx = (dataIdx + 1) % BUILDING_DATA.length;
      }
    }
  }
}

function seededRand(a, b) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function placeBuilding(cx, cz, i, j, b, total, dataIdx) {
  const r        = seededRand(i * 17 + b, j * 31 + b);
  const height   = CFG.BUILDING_MIN_H + r * (CFG.BUILDING_MAX_H - CFG.BUILDING_MIN_H);
  const baseW    = 4 + seededRand(i + b, j) * (total === 1 ? 18 : 10);
  const baseD    = 4 + seededRand(i, j + b) * (total === 1 ? 18 : 10);

  // offset within block
  const ox = (b - (total - 1) / 2) * (CFG.BLOCK_SIZE / (total + 1));
  const oz = seededRand(i + b * 3, j) * 4 - 2;

  const bx = cx + ox;
  const bz = cz + oz;

  // Material
  const hue      = seededRand(i * 3 + b, j * 7) * 360;
  const isTall   = height > 50;
  const baseColor = new THREE.Color().setHSL(hue / 360, 0.25, isTall ? 0.35 : 0.25);

  const mat = new THREE.MeshPhongMaterial({
    color:    baseColor,
    emissive: new THREE.Color(0x000000),
    specular: new THREE.Color(0x224466),
    shininess: 40,
    transparent: true,
    opacity: isTall ? 0.92 : 1.0,
  });

  const geo  = getBoxGeo(baseW, height, baseD);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(bx, height / 2, bz);
  mesh.castShadow    = true;
  mesh.receiveShadow = true;

  // Store original material color for reset
  mesh.userData.origColor   = baseColor.clone();
  mesh.userData.buildingData = BUILDING_DATA[dataIdx];
  mesh.userData.isBuilding   = true;

  // Bounding box for collision
  const box = new THREE.Box3().setFromObject(mesh);
  // Expand slightly for player collision
  box.expandByScalar(0.4);

  scene.add(mesh);
  buildings.push({ mesh, box, origBox: box.clone() });

  // Windows on tall buildings
  if (height > 20) addWindowLayer(mesh, baseW, height, baseD, hue);

  // Rooftop details
  if (height > 40 && seededRand(i + b * 5, j + b * 3) > 0.5) {
    addRooftopDetail(mesh, bx, height, bz, baseW, baseD);
  }
}

/* ── Window texture on buildings ── */
function addWindowLayer(parent, w, h, d, hue) {
  const windowMat = new THREE.MeshPhongMaterial({
    color:    0x88aacc,
    emissive: new THREE.Color().setHSL(hue / 360, 0.3, 0.08),
    transparent: true,
    opacity: 0.7,
  });
  const rows = Math.floor(h / 3.5);
  const cols = Math.max(1, Math.floor(w / 2.5));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.25) continue; // random dark windows
      const wGeo  = new THREE.PlaneGeometry(1.2, 1.8);
      const wMesh = new THREE.Mesh(wGeo, windowMat.clone());
      wMesh.userData.isWindow   = true;
      wMesh.userData.parentBuilding = parent;
      const px = -w / 2 + 1.2 + c * (w / cols) + 0.5;
      const py = -h / 2 + 2.5 + r * 3.5;
      wMesh.position.set(px, py, d / 2 + 0.02);
      parent.add(wMesh);
    }
  }
}

/* ── Rooftop antennas / helipads ── */
function addRooftopDetail(parent, bx, height, bz, w, d) {
  const r = seededRand(bx, bz);
  if (r < 0.5) {
    // antenna mast
    const mGeo  = new THREE.CylinderGeometry(0.1, 0.1, 6, 5);
    const mMat  = new THREE.MeshLambertMaterial({ color: 0x888888 });
    const mMesh = new THREE.Mesh(mGeo, mMat);
    mMesh.position.set(bx, height + 3, bz);
    scene.add(mMesh);
    // blinking light
    const lGeo  = new THREE.SphereGeometry(0.25, 6, 4);
    const lMat  = new THREE.MeshPhongMaterial({ color: 0xff3300, emissive: 0xff1100, emissiveIntensity: 2 });
    const lMesh = new THREE.Mesh(lGeo, lMat);
    lMesh.position.set(bx, height + 6.3, bz);
    lMesh.userData.blinkLight = true;
    scene.add(lMesh);
  } else {
    // helipad ring
    const rGeo  = new THREE.RingGeometry(Math.min(w, d) * 0.3, Math.min(w, d) * 0.4, 16);
    const rMat  = new THREE.MeshLambertMaterial({ color: 0xffdd00, side: THREE.DoubleSide });
    const rMesh = new THREE.Mesh(rGeo, rMat);
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.position.set(bx, height + 0.15, bz);
    scene.add(rMesh);
  }
}

/* ── Street lights ── */
function buildStreetLights() {
  const step   = CFG.BLOCK_SIZE + CFG.ROAD_WIDTH;
  const poleM  = new THREE.MeshLambertMaterial({ color: 0x445566 });
  const glowM  = new THREE.MeshPhongMaterial({ color: 0xffeeaa, emissive: 0xffee88, emissiveIntensity: 0 });

  for (let i = -CFG.NUM_BLOCKS_X; i <= CFG.NUM_BLOCKS_X; i++) {
    for (let j = -CFG.NUM_BLOCKS_Z; j <= CFG.NUM_BLOCKS_Z; j++) {
      const x = i * step - CFG.ROAD_WIDTH / 2 - 0.8;
      const z = j * step - CFG.ROAD_WIDTH / 2 - 0.8;

      // pole
      const pGeo  = new THREE.CylinderGeometry(0.12, 0.12, 7, 5);
      const pMesh = new THREE.Mesh(pGeo, poleM);
      pMesh.position.set(x, 3.5, z);
      pMesh.castShadow = true;
      scene.add(pMesh);

      // lamp head
      const lGeo  = new THREE.SphereGeometry(0.35, 7, 5);
      const lMat  = glowM.clone();
      const lMesh = new THREE.Mesh(lGeo, lMat);
      lMesh.position.set(x, 7.2, z);
      scene.add(lMesh);

      // actual point light (disabled at first)
      const ptLight = new THREE.PointLight(0xffeeaa, 0, 22, 2);
      ptLight.position.set(x, 7.0, z);
      scene.add(ptLight);

      streetLights.push({ mesh: lMesh, mat: lMat, light: ptLight });
    }
  }
}

/* ════════════════════════════════════════════════════
   5.  CARS
════════════════════════════════════════════════════ */
const cars = [];

const CAR_COLORS = [0xff2244, 0x2244ff, 0xffcc00, 0x22cc88, 0xcc44ff, 0xff8800, 0xffffff];

function buildCars() {
  const step  = CFG.BLOCK_SIZE + CFG.ROAD_WIDTH;
  const lanes = [];

  // Collect road lanes
  for (let i = -CFG.NUM_BLOCKS_X; i <= CFG.NUM_BLOCKS_X; i++) {
    lanes.push({ axis: 'z', x: i * step + 1.5, zMin: -CFG.CITY_SIZE, zMax:  CFG.CITY_SIZE, dir: 1 });
    lanes.push({ axis: 'z', x: i * step - 1.5, zMin: -CFG.CITY_SIZE, zMax:  CFG.CITY_SIZE, dir: -1 });
  }
  for (let j = -CFG.NUM_BLOCKS_Z; j <= CFG.NUM_BLOCKS_Z; j++) {
    lanes.push({ axis: 'x', z: j * step + 1.5, xMin: -CFG.CITY_SIZE, xMax:  CFG.CITY_SIZE, dir: 1 });
    lanes.push({ axis: 'x', z: j * step - 1.5, xMin: -CFG.CITY_SIZE, xMax:  CFG.CITY_SIZE, dir: -1 });
  }

  for (let c = 0; c < CFG.NUM_CARS; c++) {
    const lane   = lanes[c % lanes.length];
    const speed  = CFG.CAR_SPEED_MIN + Math.random() * (CFG.CAR_SPEED_MAX - CFG.CAR_SPEED_MIN);
    const color  = CAR_COLORS[c % CAR_COLORS.length];

    const carGroup = new THREE.Group();

    // Body
    const bodyGeo  = new THREE.BoxGeometry(2, 0.7, 4);
    const bodyMat  = new THREE.MeshPhongMaterial({ color, specular: 0xffffff, shininess: 80 });
    const body     = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.35;
    body.castShadow = true;
    carGroup.add(body);

    // Cabin
    const cabGeo   = new THREE.BoxGeometry(1.5, 0.55, 2.2);
    const cabMat   = new THREE.MeshPhongMaterial({ color: 0x223344, transparent: true, opacity: 0.85 });
    const cab      = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(0, 0.975, -0.3);
    carGroup.add(cab);

    // Wheels
    for (const [wx, wz] of [[-1.1,-1.4],[1.1,-1.4],[-1.1,1.4],[1.1,1.4]]) {
      const wGeo  = new THREE.CylinderGeometry(0.32, 0.32, 0.25, 8);
      const wMat  = new THREE.MeshLambertMaterial({ color: 0x111111 });
      const wheel = new THREE.Mesh(wGeo, wMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.32, wz);
      carGroup.add(wheel);
    }

    // Headlights (front)
    const hlMat = new THREE.MeshPhongMaterial({ color: 0xffffcc, emissive: 0xffffcc, emissiveIntensity: 0 });
    for (const hx of [-0.6, 0.6]) {
      const hlGeo  = new THREE.BoxGeometry(0.3, 0.2, 0.1);
      const hlMesh = new THREE.Mesh(hlGeo, hlMat.clone());
      hlMesh.position.set(hx, 0.55, -2.05);
      hlMesh.userData.isHeadlight = true;
      carGroup.add(hlMesh);
    }

    // Set start position
    if (lane.axis === 'z') {
      carGroup.position.set(lane.x, 0.01, lane.dir > 0 ? lane.zMin : lane.zMax);
      carGroup.rotation.y = lane.dir > 0 ? 0 : Math.PI;
    } else {
      carGroup.position.set(lane.dir > 0 ? lane.xMin : lane.xMax, 0.01, lane.z);
      carGroup.rotation.y = lane.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }

    scene.add(carGroup);
    cars.push({ group: carGroup, lane, speed, color });
  }
}

/* ════════════════════════════════════════════════════
   6.  NPCS (walking cubes)
════════════════════════════════════════════════════ */
const npcs = [];

function buildNPCs() {
  const step = CFG.BLOCK_SIZE + CFG.ROAD_WIDTH;
  for (let n = 0; n < CFG.NUM_NPCS; n++) {
    const li = Math.floor(Math.random() * CFG.NUM_BLOCKS_X * 2) - CFG.NUM_BLOCKS_X;
    const lj = Math.floor(Math.random() * CFG.NUM_BLOCKS_Z * 2) - CFG.NUM_BLOCKS_Z;
    const sx = li * step + (Math.random() > 0.5 ? CFG.ROAD_WIDTH / 2 + 1 : -(CFG.ROAD_WIDTH / 2 + 1));
    const sz = lj * step + (Math.random() * CFG.BLOCK_SIZE - CFG.BLOCK_SIZE / 2);

    const npcG = new THREE.Group();
    const bodyC = new THREE.Color().setHSL(Math.random(), 0.4, 0.55);

    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.5, 0.7, 0.3);
    const torsoMat = new THREE.MeshLambertMaterial({ color: bodyC });
    const torso    = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 0.85;
    npcG.add(torso);

    // Head
    const headGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const headMat = new THREE.MeshLambertMaterial({ color: 0xffccaa });
    const head    = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.45;
    npcG.add(head);

    npcG.position.set(sx, 0, sz);
    const walkDir = Math.random() * Math.PI * 2;
    scene.add(npcG);
    npcs.push({
      group: npcG,
      walkDir,
      walkSpeed: 1.5 + Math.random() * 2,
      walkTime: Math.random() * 100,
      turnTimer: 0,
      turnInterval: 3 + Math.random() * 5,
    });
  }
}

/* ════════════════════════════════════════════════════
   7.  RAIN SYSTEM
════════════════════════════════════════════════════ */
let rainCanvas = null, rainCtx = null;

function initRain() {
  rainCanvas = document.createElement('canvas');
  rainCanvas.id = 'rain-canvas';
  rainCanvas.width  = window.innerWidth;
  rainCanvas.height = window.innerHeight;
  document.body.appendChild(rainCanvas);
  rainCtx = rainCanvas.getContext('2d');
}

const rainDrops = Array.from({ length: 200 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  len:   6 + Math.random() * 10,
  speed: 8 + Math.random() * 14,
}));

function updateRain() {
  if (!rainCanvas || !state.rainActive) return;
  rainCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
  rainCtx.strokeStyle = 'rgba(160,200,255,0.45)';
  rainCtx.lineWidth   = 0.8;
  for (const d of rainDrops) {
    rainCtx.beginPath();
    rainCtx.moveTo(d.x, d.y);
    rainCtx.lineTo(d.x - 1, d.y + d.len);
    rainCtx.stroke();
    d.y += d.speed;
    d.x -= 0.5;
    if (d.y > rainCanvas.height) { d.y = -d.len; d.x = Math.random() * rainCanvas.width; }
  }
}

/* ════════════════════════════════════════════════════
   8.  POINTER LOCK CONTROLS (manual)
════════════════════════════════════════════════════ */
const euler    = new THREE.Euler(0, 0, 0, 'YXZ');
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
let isLocked   = false;

const keys = { w: false, a: false, s: false, d: false };

function lockPointer() {
  canvas.requestPointerLock();
}

document.addEventListener('pointerlockchange', () => {
  isLocked = document.pointerLockElement === canvas;
  document.getElementById('crosshair').classList.toggle('visible', isLocked);
  if (!isLocked && !state.isPaused) {
    showPause();
  }
});

document.addEventListener('mousemove', (e) => {
  if (!isLocked) return;
  const sensitivity = 0.0018;
  euler.setFromQuaternion(camera.quaternion);
  euler.y -= e.movementX * sensitivity;
  euler.x -= e.movementY * sensitivity;
  euler.x  = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, euler.x));
  camera.quaternion.setFromEuler(euler);
});

document.addEventListener('keydown', (e) => {
  switch (e.code) {
    case 'KeyW': keys.w = true; break;
    case 'KeyA': keys.a = true; break;
    case 'KeyS': keys.s = true; break;
    case 'KeyD': keys.d = true; break;
    case 'Escape':
      if (isLocked) document.exitPointerLock();
      else if (state.isPaused) resumeGame();
      break;
  }
});
document.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'KeyW': keys.w = false; break;
    case 'KeyA': keys.a = false; break;
    case 'KeyS': keys.s = false; break;
    case 'KeyD': keys.d = false; break;
  }
});

/* ════════════════════════════════════════════════════
   9.  COLLISION DETECTION
════════════════════════════════════════════════════ */
function checkCollision(newPos) {
  const playerBox = new THREE.Box3(
    new THREE.Vector3(newPos.x - CFG.COLLISION_RADIUS, 0, newPos.z - CFG.COLLISION_RADIUS),
    new THREE.Vector3(newPos.x + CFG.COLLISION_RADIUS, CFG.PLAYER_HEIGHT + 1, newPos.z + CFG.COLLISION_RADIUS)
  );
  for (const b of buildings) {
    if (playerBox.intersectsBox(b.box)) return true;
  }
  return false;
}

/* ════════════════════════════════════════════════════
   10. RAYCASTING — hover & click
════════════════════════════════════════════════════ */
const raycaster    = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);  // crosshair center
let hoveredBuilding = null;
const hoverLabel    = document.getElementById('hover-label');

function updateRaycast() {
  raycaster.setFromCamera(screenCenter, camera);
  const meshes = buildings.map(b => b.mesh);
  const hits   = raycaster.intersectObjects(meshes, false);

  if (hits.length > 0 && hits[0].distance < 40) {
    const hit = hits[0].object;
    if (hit !== hoveredBuilding) {
      // Un-highlight old
      if (hoveredBuilding) {
        hoveredBuilding.material.emissive.set(0x000000);
        hoveredBuilding.material.emissiveIntensity = 0;
      }
      hoveredBuilding = hit;
      // Highlight
      hoveredBuilding.material.emissive.set(0x00f5ff);
      hoveredBuilding.material.emissiveIntensity = 0.15;
      // Label
      const data = hit.userData.buildingData;
      if (data) {
        hoverLabel.textContent = data.title;
        hoverLabel.style.left  = '50%';
        hoverLabel.style.top   = '44%';
        hoverLabel.classList.remove('hidden');
      }
    }
  } else {
    if (hoveredBuilding) {
      hoveredBuilding.material.emissive.set(0x000000);
      hoveredBuilding.material.emissiveIntensity = 0;
      hoveredBuilding = null;
    }
    hoverLabel.classList.add('hidden');
  }
}

/* ── Click to open building panel ── */
canvas.addEventListener('click', () => {
  if (!isLocked) return;
  if (hoveredBuilding && hoveredBuilding.userData.buildingData) {
    openBuildingPanel(hoveredBuilding.userData.buildingData);
  }
});

function openBuildingPanel(data) {
  document.exitPointerLock();
  document.getElementById('bp-category').textContent = data.category;
  document.getElementById('bp-title').textContent    = data.title;
  document.getElementById('bp-desc').textContent     = data.desc;
  document.getElementById('bp-link').href            = data.link;

  const stackEl = document.getElementById('bp-stack');
  stackEl.innerHTML = '';
  for (const tech of data.stack) {
    const tag = document.createElement('span');
    tag.className   = 'tag';
    tag.textContent = tech;
    stackEl.appendChild(tag);
  }
  document.getElementById('building-panel').classList.remove('hidden');
}

document.getElementById('panel-close').addEventListener('click', () => {
  document.getElementById('building-panel').classList.add('hidden');
  lockPointer();
});

/* ════════════════════════════════════════════════════
   11. DAY / NIGHT SYSTEM
════════════════════════════════════════════════════ */
const DAY_STATE   = { skyTop: 0x1a4a8a, skyBottom: 0x88aadd, fog: 0x99aabb, fogFar: 220, sunColor: 0xfff8e0, sunInt: 1.6, ambInt: 0.6, hemiInt: 0.5 };
const NIGHT_STATE = { skyTop: 0x020510, skyBottom: 0x040a1a, fog: 0x040a14, fogFar: 100, sunColor: 0x223366, sunInt: 0.2, ambInt: 0.15, hemiInt: 0.1 };

let dayNightT  = 0;   // 0=day, 1=night
let dayNightTgt = 0;

function setDayNight(night) {
  dayNightTgt = night ? 1 : 0;
  const badge = document.getElementById('hud-mode-badge');
  badge.textContent = night ? 'NIGHT' : 'DAY';
  badge.className   = 'badge ' + (night ? 'night' : 'day');
}

function updateDayNight(dt) {
  if (Math.abs(dayNightT - dayNightTgt) < 0.001) return;
  dayNightT = THREE.MathUtils.lerp(dayNightT, dayNightTgt, dt * 0.8);
  const t   = dayNightT;

  // Sun
  sunLight.color.lerpColors(new THREE.Color(DAY_STATE.sunColor), new THREE.Color(NIGHT_STATE.sunColor), t);
  sunLight.intensity = THREE.MathUtils.lerp(DAY_STATE.sunInt, NIGHT_STATE.sunInt, t);
  ambientLight.intensity = THREE.MathUtils.lerp(DAY_STATE.ambInt, NIGHT_STATE.ambInt, t);
  hemiLight.intensity    = THREE.MathUtils.lerp(DAY_STATE.hemiInt, NIGHT_STATE.hemiInt, t);

  // Fog
  scene.fog.color.lerpColors(new THREE.Color(DAY_STATE.fog), new THREE.Color(NIGHT_STATE.fog), t);
  scene.fog.far = THREE.MathUtils.lerp(DAY_STATE.fogFar, NIGHT_STATE.fogFar, t);

  // Sky colors
  updateSkyGradient(t);

  // Street lights & windows
  const lightOn = t > 0.5;
  for (const sl of streetLights) {
    sl.light.intensity      = lightOn ? THREE.MathUtils.lerp(0, 1.2, (t - 0.5) * 2) : 0;
    sl.mat.emissiveIntensity = lightOn ? THREE.MathUtils.lerp(0, 2.5, (t - 0.5) * 2) : 0;
  }

  // Building window glow
  const winGlow = lightOn ? THREE.MathUtils.lerp(0, 0.6, (t - 0.5) * 2) : 0;
  for (const b of buildings) {
    b.mesh.traverse(ch => {
      if (ch.userData.isWindow) {
        ch.material.emissiveIntensity = winGlow * (0.5 + Math.random() * 0.5);
      }
    });
  }

  // Car headlights
  for (const car of cars) {
    car.group.traverse(ch => {
      if (ch.userData.isHeadlight) {
        ch.material.emissiveIntensity = lightOn ? 3.0 : 0;
      }
    });
  }
}

function updateSkyGradient(t) {
  const dayT   = new THREE.Color(DAY_STATE.skyTop);
  const dayB   = new THREE.Color(DAY_STATE.skyBottom);
  const nightT = new THREE.Color(NIGHT_STATE.skyTop);
  const nightB = new THREE.Color(NIGHT_STATE.skyBottom);
  const top    = new THREE.Color().lerpColors(dayT, nightT, t);
  const bot    = new THREE.Color().lerpColors(dayB, nightB, t);

  const pos = skyGeo.attributes.position;
  const col = skyGeo.attributes.color;
  for (let i = 0; i < pos.count; i++) {
    const y  = pos.getY(i);
    const tt = Math.max(0, Math.min(1, (y + 200) / 400));
    const c  = new THREE.Color().lerpColors(bot, top, tt);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}

/* ════════════════════════════════════════════════════
   12. MINI-MAP
════════════════════════════════════════════════════ */
const mmCanvas = document.getElementById('minimap');
const mmCtx    = mmCanvas.getContext('2d');
const MM_SCALE = mmCanvas.width / (CFG.CITY_SIZE * 2);

function drawMinimap() {
  mmCtx.clearRect(0, 0, mmCanvas.width, mmCanvas.height);

  // Clip to circle
  mmCtx.save();
  mmCtx.beginPath();
  mmCtx.arc(80, 80, 76, 0, Math.PI * 2);
  mmCtx.clip();

  // Background
  mmCtx.fillStyle = 'rgba(4,12,28,0.9)';
  mmCtx.fillRect(0, 0, 160, 160);

  // Buildings
  for (const b of buildings) {
    const wp = b.mesh.position;
    const mx = (wp.x + CFG.CITY_SIZE) * MM_SCALE;
    const mz = (wp.z + CFG.CITY_SIZE) * MM_SCALE;
    const s  = b.mesh.geometry.parameters.width * MM_SCALE;
    mmCtx.fillStyle = `hsl(${(b.mesh.material.color.getHSL({}).h * 360).toFixed(0)}, 40%, 30%)`;
    mmCtx.fillRect(mx - s / 2, mz - s / 2, Math.max(1, s), Math.max(1, s));
  }

  // Roads
  mmCtx.strokeStyle = 'rgba(0,245,255,0.12)';
  mmCtx.lineWidth   = CFG.ROAD_WIDTH * MM_SCALE;
  const step = (CFG.BLOCK_SIZE + CFG.ROAD_WIDTH) * MM_SCALE;
  for (let i = -CFG.NUM_BLOCKS_X; i <= CFG.NUM_BLOCKS_X; i++) {
    const x = (i * (CFG.BLOCK_SIZE + CFG.ROAD_WIDTH) + CFG.CITY_SIZE) * MM_SCALE;
    mmCtx.beginPath(); mmCtx.moveTo(x, 0); mmCtx.lineTo(x, 160); mmCtx.stroke();
  }
  for (let j = -CFG.NUM_BLOCKS_Z; j <= CFG.NUM_BLOCKS_Z; j++) {
    const z = (j * (CFG.BLOCK_SIZE + CFG.ROAD_WIDTH) + CFG.CITY_SIZE) * MM_SCALE;
    mmCtx.beginPath(); mmCtx.moveTo(0, z); mmCtx.lineTo(160, z); mmCtx.stroke();
  }

  // Cars
  for (const car of cars) {
    const mx = (car.group.position.x + CFG.CITY_SIZE) * MM_SCALE;
    const mz = (car.group.position.z + CFG.CITY_SIZE) * MM_SCALE;
    mmCtx.fillStyle = `#${car.color.toString(16).padStart(6, '0')}`;
    mmCtx.beginPath();
    mmCtx.arc(mx, mz, 1.5, 0, Math.PI * 2);
    mmCtx.fill();
  }

  // Player
  const px = (camera.position.x + CFG.CITY_SIZE) * MM_SCALE;
  const pz = (camera.position.z + CFG.CITY_SIZE) * MM_SCALE;
  mmCtx.fillStyle = '#00f5ff';
  mmCtx.shadowColor = '#00f5ff';
  mmCtx.shadowBlur  = 6;
  mmCtx.beginPath();
  mmCtx.arc(px, pz, 3, 0, Math.PI * 2);
  mmCtx.fill();
  mmCtx.shadowBlur = 0;

  mmCtx.restore();

  // Circular border glow
  mmCtx.strokeStyle = 'rgba(0,245,255,0.25)';
  mmCtx.lineWidth   = 2;
  mmCtx.beginPath();
  mmCtx.arc(80, 80, 77, 0, Math.PI * 2);
  mmCtx.stroke();
}

/* ════════════════════════════════════════════════════
   13. FPS COUNTER
════════════════════════════════════════════════════ */
let fpsFrames = 0, fpsTime = 0, fps = 60;
const fpsEl = document.getElementById('fps-counter');

function updateFPS(dt) {
  fpsFrames++;
  fpsTime += dt;
  if (fpsTime >= 0.5) {
    fps = Math.round(fpsFrames / fpsTime);
    fpsEl.textContent = `${fps} FPS`;
    fpsFrames = 0;
    fpsTime   = 0;
  }
}

/* ════════════════════════════════════════════════════
   14. HUD CLOCK
════════════════════════════════════════════════════ */
let hudClockTime = 0;
const hudTimeEl = document.getElementById('hud-time');

function updateHUDClock(dt) {
  hudClockTime += dt * 60; // 1 real second = 1 city minute
  if (hudClockTime >= 1440) hudClockTime = 0;
  const hh = Math.floor(hudClockTime / 60) % 24;
  const mm = Math.floor(hudClockTime % 60);
  hudTimeEl.textContent = `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
}

/* ════════════════════════════════════════════════════
   15. BLINK LIGHTS
════════════════════════════════════════════════════ */
function updateBlinkLights(t) {
  scene.traverse(obj => {
    if (obj.userData.blinkLight) {
      obj.material.emissiveIntensity = Math.sin(t * 2) > 0 ? 3 : 0;
    }
  });
}

/* ════════════════════════════════════════════════════
   16. STATE MANAGEMENT
════════════════════════════════════════════════════ */
const state = {
  isNight:     false,
  soundOn:     false,
  rainActive:  false,
  perfMode:    false,
  isPaused:    false,
  loaded:      false,
};

function showPause() {
  state.isPaused = true;
  document.getElementById('pause-overlay').classList.remove('hidden');
}
function resumeGame() {
  state.isPaused = false;
  document.getElementById('pause-overlay').classList.add('hidden');
  lockPointer();
}

document.getElementById('btn-resume').addEventListener('click', resumeGame);
document.getElementById('btn-pause').addEventListener('click', () => {
  if (!state.isPaused) { document.exitPointerLock(); showPause(); }
  else resumeGame();
});

/* ── Day/Night toggle ── */
document.getElementById('btn-daynight').addEventListener('click', () => {
  state.isNight = !state.isNight;
  setDayNight(state.isNight);
  document.getElementById('btn-daynight').classList.toggle('active', !state.isNight);
});

/* ── Weather toggle ── */
document.getElementById('btn-weather').addEventListener('click', () => {
  state.rainActive = !state.rainActive;
  document.getElementById('btn-weather').classList.toggle('active', state.rainActive);
  const rc = document.getElementById('rain-canvas');
  if (rc) rc.classList.toggle('active', state.rainActive);
  // adjust fog
  if (state.rainActive) {
    scene.fog.far = Math.min(scene.fog.far, 80);
  } else {
    scene.fog.far = state.isNight ? 100 : 220;
  }
});

/* ── Perf mode ── */
document.getElementById('btn-perf').addEventListener('click', () => {
  state.perfMode = !state.perfMode;
  document.getElementById('btn-perf').classList.toggle('active', state.perfMode);
  renderer.setPixelRatio(state.perfMode ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !state.perfMode;
});

/* ── Sound toggle (placeholder) ── */
document.getElementById('btn-sound').addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  document.getElementById('btn-sound').classList.toggle('active', state.soundOn);
});

/* ── Enter button ── */
document.getElementById('btn-enter').addEventListener('click', () => {
  document.getElementById('click-to-start').classList.add('hidden');
  lockPointer();
});

/* ════════════════════════════════════════════════════
   17. WINDOW RESIZE
════════════════════════════════════════════════════ */
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (rainCanvas) {
    rainCanvas.width  = window.innerWidth;
    rainCanvas.height = window.innerHeight;
  }
});

/* ════════════════════════════════════════════════════
   18. LOADING SEQUENCE
════════════════════════════════════════════════════ */
const loadSteps = [
  'Initializing city grid…',
  'Generating road network…',
  'Placing buildings…',
  'Populating streets…',
  'Calibrating lighting…',
  'Spawning traffic…',
  'Loading complete.',
];

async function runLoader() {
  const bar    = document.getElementById('loader-bar');
  const status = document.getElementById('loader-status');

  const fakeStep = (i) => new Promise(res => {
    status.textContent = loadSteps[i];
    bar.style.width    = `${Math.round(((i + 1) / loadSteps.length) * 100)}%`;
    setTimeout(res, 220 + Math.random() * 160);
  });

  for (let i = 0; i < loadSteps.length; i++) {
    await fakeStep(i);
  }

  document.getElementById('loading-screen').classList.add('fade-out');
  setTimeout(() => {
    document.getElementById('loading-screen').style.display = 'none';
    document.getElementById('click-to-start').classList.remove('hidden');
    state.loaded = true;
  }, 900);
}

/* ════════════════════════════════════════════════════
   19. MAIN ANIMATION LOOP
════════════════════════════════════════════════════ */
let lastTime = performance.now();

function animate() {
  requestAnimationFrame(animate);
  if (state.isPaused) return;

  const now = performance.now();
  const dt  = Math.min((now - lastTime) / 1000, 0.05); // cap to 50ms
  lastTime  = now;

  /* ── Player movement ── */
  if (isLocked) {
    const speed = CFG.PLAYER_SPEED;
    const accel = 0.12;

    direction.z = (keys.w ? -1 : 0) + (keys.s ? 1 : 0);
    direction.x = (keys.d ?  1 : 0) + (keys.a ? -1 : 0);
    direction.normalize();

    // Get camera yaw only
    const yaw    = euler.y;
    const sinY   = Math.sin(yaw);
    const cosY   = Math.cos(yaw);
    const moveX  = (direction.z * sinY + direction.x * cosY) * speed * dt;
    const moveZ  = (direction.z * cosY - direction.x * sinY) * speed * dt;

    const newPos = camera.position.clone();
    newPos.x += moveX;
    if (!checkCollision(newPos)) camera.position.x = newPos.x;

    newPos.copy(camera.position);
    newPos.z += moveZ;
    if (!checkCollision(newPos)) camera.position.z = newPos.z;

    // Lock height
    camera.position.y = CFG.PLAYER_HEIGHT;
  }

  /* ── Raycast hover ── */
  if (isLocked && !state.isPaused) updateRaycast();

  /* ── Cars ── */
  for (const car of cars) {
    const { group, lane, speed } = car;
    if (lane.axis === 'z') {
      group.position.z += lane.dir * speed * dt;
      if (lane.dir > 0 && group.position.z > lane.zMax) group.position.z = lane.zMin;
      if (lane.dir < 0 && group.position.z < lane.zMin) group.position.z = lane.zMax;
    } else {
      group.position.x += lane.dir * speed * dt;
      if (lane.dir > 0 && group.position.x > lane.xMax) group.position.x = lane.xMin;
      if (lane.dir < 0 && group.position.x < lane.xMin) group.position.x = lane.xMax;
    }
  }

  /* ── NPCs ── */
  for (const npc of npcs) {
    npc.walkTime   += dt;
    npc.turnTimer  += dt;
    if (npc.turnTimer > npc.turnInterval) {
      npc.walkDir        += (Math.random() - 0.5) * Math.PI * 0.8;
      npc.turnTimer      = 0;
      npc.turnInterval   = 2 + Math.random() * 5;
    }
    const nx = Math.cos(npc.walkDir) * npc.walkSpeed * dt;
    const nz = Math.sin(npc.walkDir) * npc.walkSpeed * dt;
    npc.group.position.x += nx;
    npc.group.position.z += nz;
    npc.group.rotation.y  = -npc.walkDir;

    // Walking bob
    npc.group.position.y = Math.abs(Math.sin(npc.walkTime * 4)) * 0.06;

    // Clamp within city
    npc.group.position.x = THREE.MathUtils.clamp(npc.group.position.x, -CFG.CITY_SIZE, CFG.CITY_SIZE);
    npc.group.position.z = THREE.MathUtils.clamp(npc.group.position.z, -CFG.CITY_SIZE, CFG.CITY_SIZE);
  }

  /* ── Day/Night transition ── */
  updateDayNight(dt);

  /* ── Blink lights ── */
  updateBlinkLights(now / 1000);

  /* ── Mini-map ── */
  if (!state.perfMode) drawMinimap();

  /* ── Rain ── */
  updateRain();

  /* ── HUD ── */
  updateFPS(dt);
  updateHUDClock(dt);

  /* ── Render ── */
  renderer.render(scene, camera);
}

/* ════════════════════════════════════════════════════
   20. INIT
════════════════════════════════════════════════════ */
function init() {
  buildGround();
  buildRoads();
  buildSidewalks();
  buildCity();
  buildStreetLights();
  buildCars();
  buildNPCs();
  initRain();
  animate();
  runLoader();
}

init();