import * as THREE from 'three';

const STORAGE_KEY = 'sky_intercept_3d_save_v1';
const defaultSave = {
  sl: 35000,
  ge: 450,
  premiumUntil: 0,
  owned: ['И-16', 'Як-3', 'МиГ-15', 'Як-130'],
  selected: 'Як-130',
  mapId: 'alpine',
  liveries: {}
};
const save = Object.assign({}, defaultSave, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
const persist = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(save));

const toastEl = document.getElementById('toast');
const resourceStatusEl = document.getElementById('resource-status');
const resourceDownloadButton = document.getElementById('btn-download-resources');
const resourceBridge = window.ResourceBridge;
const RESOURCE_CDN_BASE = 'https://raw.githubusercontent.com/sashaalekseev0402-arch/Yyyy/77a9e19c52f75e8dbc127c05d72ded0cd687e92a/NebesnyPerehvatAndroid/resource-pack/';
const resourceUrl = path => resourceBridge ? path : `${RESOURCE_CDN_BASE}${path}`;
let fullResourcesAvailable = resourceBridge ? resourceBridge.isInstalled() : true;
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function formatResourceSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(0)} МБ`;
}

function showResourcesInstalled() {
  fullResourcesAvailable = true;
  resourceDownloadButton.textContent = 'Ресурсы загружены ✓';
  resourceDownloadButton.disabled = true;
  resourceStatusEl.textContent = 'Сохранены на устройстве · доступны офлайн';
  activeMapId = null;
  applyBattleMap(save.mapId);
  if (mode === 'battle' && battleState) startEngineAudio(battleState.plane);
}

window.onResourceDownloadProgress = (downloaded, total) => {
  resourceStatusEl.textContent = `${formatResourceSize(downloaded)} / ${formatResourceSize(total)}`;
};
window.onResourceDownloadComplete = () => {
  showResourcesInstalled();
  toast('Карты и звуки сохранены для игры офлайн');
};
window.onResourceDownloadFailed = () => {
  resourceDownloadButton.disabled = false;
  resourceDownloadButton.textContent = 'Повторить загрузку · 91 МБ';
  resourceStatusEl.textContent = 'Загрузка прервана · проверьте интернет';
};

if (!resourceBridge) {
  resourceDownloadButton.style.display = 'none';
  resourceStatusEl.style.display = 'none';
} else if (fullResourcesAvailable) {
  resourceDownloadButton.textContent = 'Ресурсы загружены ✓';
  resourceDownloadButton.disabled = true;
  resourceStatusEl.textContent = 'Сохранены на устройстве · доступны офлайн';
} else {
  resourceDownloadButton.addEventListener('click', () => {
    if (!resourceBridge) {
      resourceStatusEl.textContent = 'Для загрузки откройте игру на Android';
      return;
    }
    resourceDownloadButton.disabled = true;
    resourceStatusEl.textContent = 'Подключение к серверу…';
    resourceBridge.downloadResources();
  });
}

const TIERS = [
  { id: '1', label: 'I • Поршни' },
  { id: '2', label: 'II • Ранние' },
  { id: '3', label: 'III • Сверхзвук' },
  { id: '4', label: 'IV • 4-е пок.' },
  { id: '5', label: 'V • 5-е пок.' }
];

const MAPS = [
  { id: 'alpine', name: 'Альпийский перевал', fog: '#9ab5cc', sky: '#7fa8c8' },
  { id: 'arctic', name: 'Арктический рубеж', fog: '#b7cbd7', sky: '#a8c9dc' },
  { id: 'desert', name: 'Пустынный фронт', fog: '#c4aa7a', sky: '#dfb66f' },
  { id: 'ocean', name: 'Тихоокеанские острова', fog: '#6f9eae', sky: '#65a8d1' },
  { id: 'forest', name: 'Лесная долина', fog: '#82977d', sky: '#829cb4' },
  { id: 'canyon', name: 'Красный каньон', fog: '#a98168', sky: '#d39668' },
  { id: 'coast', name: 'Каспийское побережье', fog: '#91a5a4', sky: '#8bb6ce' },
  { id: 'volcanic', name: 'Вулканический остров', fog: '#777c80', sky: '#8591a2' },
  { id: 'steppe', name: 'Степной рубеж', fog: '#a4a17d', sky: '#a8c3d6' },
  { id: 'night', name: 'Ночная долина', fog: '#343e5c', sky: '#1d2943' },
  { id: 'glacier', name: 'Ледниковый залив', fog: '#a1bdc8', sky: '#92b8d2' },
  { id: 'islands', name: 'Островная цепь', fog: '#71a2a3', sky: '#64a9c8' }
].map(map => ({
  ...map,
  terrain: resourceUrl(`resources/maps/${map.id}_terrain.jpg`),
  panorama: resourceUrl(`resources/maps/${map.id}_sky.jpg`)
}));

const PLANES = [
  { name: 'И-16', tier: '1', role: 'Поршневой истребитель', wing: 'straight', twinTail: false, twinEngine: false, spd: 32, man: 78, wpn: 28, hp: 26, priceSL: 0, priceGE: 0,
    liveries: [
      { id: 'vvs_green', name: 'ВВС РККА 1939', base: '#3d5a3b', alt: '#2a3d29', belly: '#7fa3b8', pattern: 'camo', mark: 'star' },
      { id: 'winter', name: 'Зимний камуфляж', base: '#dce3e8', alt: '#536252', belly: '#c6d1d8', pattern: 'stripes', mark: 'star' }
    ]
  },
  { name: 'Як-3', tier: '1', role: 'Маневренный истребитель', wing: 'straight', twinTail: false, twinEngine: false, spd: 44, man: 88, wpn: 36, hp: 34, priceSL: 6000, priceGE: 80,
    liveries: [
      { id: 'normandie', name: 'Нормандия-Неман', base: '#496347', alt: '#2f3d30', belly: '#87a6b5', pattern: 'camo', mark: 'star' },
      { id: 'ace', name: 'Гвардейский', base: '#384c3a', alt: '#5e6b48', belly: '#98aeb8', pattern: 'stripes', mark: 'star' }
    ]
  },
  { name: 'МиГ-15', tier: '2', role: 'Реактивный истребитель', wing: 'swept', twinTail: false, twinEngine: false, spd: 58, man: 72, wpn: 48, hp: 46, priceSL: 18000, priceGE: 180,
    liveries: [
      { id: 'metal', name: 'Неокрашенный дюраль', base: '#b8c2cc', alt: '#8f9aa6', belly: '#9aa5b0', pattern: 'clean', mark: 'star' },
      { id: 'red_ace', name: 'Показательный', base: '#c5ccd4', alt: '#b91c1c', belly: '#9da7b2', pattern: 'stripes', mark: 'star' }
    ]
  },
  { name: 'МиГ-19', tier: '2', role: 'Сверхзвуковой перехватчик', wing: 'swept', twinTail: false, twinEngine: true, spd: 66, man: 70, wpn: 55, hp: 52, priceSL: 32000, priceGE: 260,
    liveries: [
      { id: 'silver_camo', name: 'ВВС СССР', base: '#a9b4bf', alt: '#6d7a87', belly: '#8894a0', pattern: 'camo', mark: 'star' }
    ]
  },
  { name: 'МиГ-21', tier: '3', role: 'Фронтовой истребитель', wing: 'delta', twinTail: false, twinEngine: false, spd: 78, man: 68, wpn: 62, hp: 58, priceSL: 55000, priceGE: 390,
    liveries: [
      { id: 'desert_sand', name: 'Пустынный камуфляж', base: '#b69b72', alt: '#6f644c', belly: '#8ea0ad', pattern: 'camo', mark: 'roundel' },
      { id: 'grey_air', name: 'Серый ВКС', base: '#7d8791', alt: '#58626c', belly: '#9aa4ae', pattern: 'digi', mark: 'star' }
    ]
  },
  { name: 'F-4 Phantom', tier: '3', role: 'Тяжёлый истребитель-бомбардировщик', wing: 'swept', twinTail: false, twinEngine: true, spd: 79, man: 63, wpn: 76, hp: 72, priceSL: 70000, priceGE: 460,
    liveries: [
      { id: 'sea_camo', name: 'SEA Wraparound', base: '#3d4f43', alt: '#28332d', belly: '#5e6b62', pattern: 'camo', mark: 'us' },
      { id: 'navy_hi', name: 'US Navy Gull Grey', base: '#9ba5b0', alt: '#e2e8f0', belly: '#dce3ea', pattern: 'clean', mark: 'us' }
    ]
  },
  { name: 'Як-130', tier: '4', role: 'УБС / Лёгкий штурмовик (4-е пок.)', wing: 'swept', twinTail: false, twinEngine: true, spd: 74, man: 91, wpn: 74, hp: 75, priceSL: 48000, priceGE: 340,
    liveries: [
      { id: 'rus_knights', name: 'Пилотажный серый', base: '#7c8691', alt: '#4b5563', belly: '#9aa4b0', pattern: 'digi', mark: 'star' },
      { id: 'export_camo', name: 'Горно-лесной', base: '#5f6f58', alt: '#8b7d65', belly: '#8996a1', pattern: 'camo', mark: 'star' }
    ]
  },
  { name: 'Су-25', tier: '4', role: 'Бронированный штурмовик (4-е пок.)', wing: 'straight', twinTail: false, twinEngine: true, spd: 69, man: 76, wpn: 93, hp: 98, priceSL: 65000, priceGE: 450,
    liveries: [
      { id: 'grach_camo', name: '«Грач» ВКС', base: '#5b6852', alt: '#7a735c', belly: '#75828c', pattern: 'camo', mark: 'star' },
      { id: 'sm_digi', name: 'Су-25СМ3 цифровой', base: '#6b757d', alt: '#495259', belly: '#88949e', pattern: 'digi', mark: 'star' }
    ]
  },
  { name: 'МиГ-31', tier: '4', role: 'Сверхзвуковой перехватчик (4-е пок.)', wing: 'delta', twinTail: true, twinEngine: true, spd: 99, man: 64, wpn: 92, hp: 92, priceSL: 95000, priceGE: 620,
    liveries: [
      { id: 'fox_grey', name: 'Шаровый серый ВКС', base: '#7e8892', alt: '#636d77', belly: '#9ba5af', pattern: 'clean', mark: 'star' },
      { id: 'bm_camo', name: 'МиГ-31БМ перехват', base: '#6f7984', alt: '#4a535d', belly: '#8d97a1', pattern: 'stripes', mark: 'star' }
    ]
  },
  { name: 'МиГ-29', tier: '4', role: 'Фронтовой истребитель (4-е пок.)', wing: 'swept', twinTail: true, twinEngine: true, spd: 88, man: 90, wpn: 84, hp: 78, priceSL: 90000, priceGE: 590,
    liveries: [
      { id: 'strizhi', name: 'Стрижи / ВКС', base: '#6d7a87', alt: '#3b82f6', belly: '#9aa6b2', pattern: 'stripes', mark: 'star' },
      { id: 'smt_camo', name: 'СМТ камуфляж', base: '#5e6b73', alt: '#7c8478', belly: '#8c969e', pattern: 'camo', mark: 'star' }
    ]
  },
  { name: 'F-16', tier: '4', role: 'Лёгкий многоцелевой (4-е пок.)', wing: 'delta', twinTail: false, twinEngine: false, spd: 89, man: 92, wpn: 82, hp: 76, priceSL: 92000, priceGE: 600,
    liveries: [
      { id: 'viper_grey', name: 'Have Glass серый', base: '#78828c', alt: '#5c6670', belly: '#8e98a2', pattern: 'clean', mark: 'us' },
      { id: 'aggressor', name: 'Агрессор', base: '#4c5866', alt: '#8c98a6', belly: '#697582', pattern: 'digi', mark: 'us' }
    ]
  },
  { name: 'Су-27', tier: '4', role: 'Тяжёлый истребитель (4-е пок.)', wing: 'flanker', twinTail: true, twinEngine: true, spd: 92, man: 95, wpn: 90, hp: 88, priceSL: 115000, priceGE: 740,
    liveries: [
      { id: 'flanker_blue', name: 'Классический «Сухой»', base: '#5f768c', alt: '#3b5268', belly: '#8fa4b5', pattern: 'camo', mark: 'star' },
      { id: 'knights_3d', name: 'Русские Витязи', base: '#2563eb', alt: '#dc2626', belly: '#e2e8f0', pattern: 'stripes', mark: 'star' }
    ]
  },
  { name: 'Рафаль', tier: '4', role: 'Омнироль истребитель (4-е пок.)', wing: 'delta', twinTail: false, twinEngine: true, spd: 87, man: 93, wpn: 86, hp: 82, priceSL: 110000, priceGE: 710,
    liveries: [
      { id: 'armee_grey', name: 'Armée de l’Air', base: '#6f7882', alt: '#505963', belly: '#8f99a3', pattern: 'clean', mark: 'roundel' }
    ]
  },
  { name: 'F-22', tier: '5', role: 'Малозаметный истребитель (5-е пок.)', wing: 'flanker', twinTail: true, twinEngine: true, spd: 97, man: 97, wpn: 94, hp: 90, priceSL: 180000, priceGE: 1100,
    liveries: [
      { id: 'raptor_ram', name: 'RAM Stealth', base: '#68717a', alt: '#525b63', belly: '#757f88', pattern: 'digi', mark: 'us' }
    ]
  },
  { name: 'Су-57', tier: '5', role: 'Многоцелевой комплекс 5-го пок.', wing: 'flanker', twinTail: true, twinEngine: true, spd: 98, man: 99, wpn: 97, hp: 95, priceSL: 190000, priceGE: 1150,
    liveries: [
      { id: 'felon_digi', name: 'Цифровой «Фелон»', base: '#626d78', alt: '#8b96a1', belly: '#7d8892', pattern: 'digi', mark: 'star' }
    ]
  },
  { name: 'J-20', tier: '5', role: 'Перехватчик 5-го поколения', wing: 'delta', twinTail: true, twinEngine: true, spd: 96, man: 91, wpn: 95, hp: 92, priceSL: 185000, priceGE: 1120,
    liveries: [
      { id: 'mighty_dragon', name: 'PLAAF Stealth', base: '#5f6770', alt: '#454d56', belly: '#747c86', pattern: 'clean', mark: 'roundel' }
    ]
  }
];

const textureCache = new Map();
function getLiveryTexture(livery) {
  const key = JSON.stringify(livery);
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = livery.base;
  ctx.fillRect(0, 0, 512, 512);

  if (livery.pattern === 'camo') {
    ctx.fillStyle = livery.alt;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      const x = (i * 73) % 512, y = (i * 131) % 512;
      ctx.ellipse(x, y, 45 + (i % 4) * 18, 22 + (i % 3) * 12, (i * 0.6) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (livery.pattern === 'digi') {
    ctx.fillStyle = livery.alt;
    for (let y = 0; y < 512; y += 32) {
      for (let x = 0; x < 512; x += 32) {
        if (((x * 13 + y * 7) % 11) < 4) ctx.fillRect(x, y, 32, 32);
      }
    }
  } else if (livery.pattern === 'stripes') {
    ctx.fillStyle = livery.alt;
    ctx.fillRect(0, 140, 512, 36);
    ctx.fillRect(0, 336, 512, 36);
  }

  const drawStar = (cx, cy, r) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.42;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  if (livery.mark === 'star') {
    drawStar(140, 256, 36);
    drawStar(372, 256, 36);
  } else if (livery.mark === 'roundel') {
    [140, 372].forEach(cx => {
      ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(cx, 256, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, 256, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(cx, 256, 11, 0, Math.PI * 2); ctx.fill();
    });
  } else if (livery.mark === 'us') {
    [140, 372].forEach(cx => {
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(cx - 34, 232, 68, 48);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 34, 248, 68, 16);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

function buildAircraftMesh(plane, livery) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: getLiveryTexture(livery), roughness: 0.45, metalness: 0.35 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.8, transparent: true, opacity: 0.85 });
  const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.8 });

  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 9.2, 12), mat);
  fuse.rotation.x = Math.PI / 2;
  g.add(fuse);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.2, 12), mat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 5.7;
  g.add(nose);

  const canopy = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.5, 6, 10), canopyMat);
  canopy.rotation.x = Math.PI / 2;
  canopy.position.set(0, 0.65, 2.1);
  g.add(canopy);

  const wingShape = new THREE.Shape();
  if (plane.wing === 'straight') {
    wingShape.moveTo(0.4, 1.2); wingShape.lineTo(6.2, 0.9); wingShape.lineTo(6.2, -1.2); wingShape.lineTo(0.4, -1.8);
  } else if (plane.wing === 'delta') {
    wingShape.moveTo(0.4, 1.6); wingShape.lineTo(4.8, -3.4); wingShape.lineTo(0.4, -3.8);
  } else if (plane.wing === 'flanker') {
    wingShape.moveTo(0.4, 1.4); wingShape.lineTo(5.6, -2.0); wingShape.lineTo(4.4, -3.4); wingShape.lineTo(0.4, -3.6);
  } else {
    wingShape.moveTo(0.4, 1.1); wingShape.lineTo(5.2, -1.9); wingShape.lineTo(4.6, -3.1); wingShape.lineTo(0.4, -2.2);
  }
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.16, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);
  const rightWing = new THREE.Mesh(wingGeo, mat);
  const leftWing = rightWing.clone();
  leftWing.scale.x = -1;
  g.add(rightWing, leftWing);

  const stab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 1.4), mat);
  stab.position.set(0, 0.1, -3.9);
  g.add(stab);

  const finGeo = new THREE.BoxGeometry(0.14, 1.9, 1.7);
  if (plane.twinTail) {
    const f1 = new THREE.Mesh(finGeo, mat); f1.position.set(1.35, 1.0, -3.7); f1.rotation.z = -0.18;
    const f2 = new THREE.Mesh(finGeo, mat); f2.position.set(-1.35, 1.0, -3.7); f2.rotation.z = 0.18;
    g.add(f1, f2);
  } else {
    const f = new THREE.Mesh(finGeo, mat); f.position.set(0, 1.05, -3.7);
    g.add(f);
  }

  const plumeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const offsets = plane.twinEngine ? [-0.65, 0.65] : [0];
  offsets.forEach(ox => {
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 1.1, 10), nozzleMat);
    noz.rotation.x = Math.PI / 2; noz.position.set(ox, 0, -4.9);
    g.add(noz);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.2, 8), plumeMat);
    plume.rotation.x = -Math.PI / 2; plume.position.set(ox, 0, -6.3);
    g.add(plume);
  });

  return g;
}

const wrap = document.getElementById('canvas-wrap');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1b2a);
scene.fog = new THREE.FogExp2(0x16293d, 0.0022);

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.2, 1400);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
wrap.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x1e293b, 1.25));
const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
dirLight.position.set(45, 70, 35);
scene.add(dirLight);

const textureLoader = new THREE.TextureLoader();
let terrainTexture = textureLoader.load('resources/textures/terrain.jpg');
terrainTexture.wrapS = terrainTexture.wrapT = THREE.RepeatWrapping;
terrainTexture.repeat.set(28, 28);
terrainTexture.colorSpace = THREE.SRGBColorSpace;
let activeMapId = null;
let mapRequestVersion = 0;
const terrainMaterial = new THREE.MeshStandardMaterial({ map: terrainTexture, color: 0xb9c5ad, roughness: 0.95 });
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(2400, 2400, 48, 48),
  terrainMaterial
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -45;
scene.add(ground);

function applyBattleMap(mapId) {
  const map = MAPS.find(entry => entry.id === mapId) || MAPS[0];
  if (activeMapId === map.id) return;
  activeMapId = map.id;
  const requestVersion = ++mapRequestVersion;

  if (scene.background && scene.background.isTexture) scene.background.dispose();
  scene.background = new THREE.Color(map.sky);
  scene.fog.color.set(map.fog);

  if (!fullResourcesAvailable) return;

  textureLoader.load(map.terrain, texture => {
    if (requestVersion !== mapRequestVersion) {
      texture.dispose();
      return;
    }
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(28, 28);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const previousTexture = terrainTexture;
    terrainTexture = texture;
    terrainMaterial.map = texture;
    terrainMaterial.color.set(0xffffff);
    terrainMaterial.needsUpdate = true;
    if (previousTexture && previousTexture !== texture) previousTexture.dispose();
  }, undefined, error => console.error(`Не удалось загрузить текстуру карты ${map.id}`, error));

  textureLoader.load(map.panorama, texture => {
    if (requestVersion !== mapRequestVersion) {
      texture.dispose();
      return;
    }
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    const previousBackground = scene.background;
    scene.background = texture;
    if (previousBackground && previousBackground.isTexture) previousBackground.dispose();
  }, undefined, error => console.error(`Не удалось загрузить небо карты ${map.id}`, error));
}

const grid = new THREE.GridHelper(1200, 60, 0x38bdf8, 0x1f3a4d);
grid.position.y = -44.7;
scene.add(grid);

let hangarModel = null;
let hangarYaw = 0.65;
let isDragging = false, lastX = 0;

renderer.domElement.addEventListener('pointerdown', e => { isDragging = true; lastX = e.clientX; });
window.addEventListener('pointerup', () => { isDragging = false; });
window.addEventListener('pointermove', e => {
  if (mode === 'hangar' && isDragging) {
    hangarYaw += (e.clientX - lastX) * 0.008;
    lastX = e.clientX;
  }
});

let activeTier = PLANES.find(p => p.name === save.selected)?.tier || '4';
let mode = 'hangar';

function isPremium() { return Date.now() < save.premiumUntil; }
function getPlane(name) { return PLANES.find(p => p.name === name) || PLANES[0]; }
function getLivery(plane) {
  const id = save.liveries[plane.name];
  return plane.liveries.find(l => l.id === id) || plane.liveries[0];
}

if (!MAPS.some(map => map.id === save.mapId)) save.mapId = MAPS[0].id;
const mapSelect = document.getElementById('map-select');
MAPS.forEach(map => {
  const option = document.createElement('option');
  option.value = map.id;
  option.textContent = map.name;
  mapSelect.appendChild(option);
});
mapSelect.value = save.mapId;
mapSelect.addEventListener('change', () => {
  save.mapId = mapSelect.value;
  persist();
  applyBattleMap(save.mapId);
});
applyBattleMap(save.mapId);

function updateTopBar() {
  document.getElementById('ui-sl').textContent = save.sl.toLocaleString('ru-RU');
  document.getElementById('ui-ge').textContent = save.ge.toLocaleString('ru-RU');
  document.getElementById('ui-prem-badge').style.display = isPremium() ? 'flex' : 'none';
}

function rebuildHangarModel() {
  if (hangarModel) scene.remove(hangarModel);
  const plane = getPlane(save.selected);
  hangarModel = buildAircraftMesh(plane, getLivery(plane));
  hangarModel.position.set(0, -34, 0);
  scene.add(hangarModel);
}

function renderHangar() {
  updateTopBar();
  const tierList = document.getElementById('tier-list');
  tierList.innerHTML = '';
  TIERS.forEach(t => {
    const b = document.createElement('button');
    b.className = 'tier-btn' + (t.id === activeTier ? ' active' : '');
    b.textContent = t.label;
    b.onclick = () => { activeTier = t.id; renderHangar(); };
    tierList.appendChild(b);
  });

  const carousel = document.getElementById('plane-carousel');
  carousel.innerHTML = '';
  PLANES.filter(p => p.tier === activeTier).forEach(p => {
    const card = document.createElement('div');
    card.className = 'plane-card' + (p.name === save.selected ? ' selected' : '');
    const owned = save.owned.includes(p.name);
    card.innerHTML = `<div class="name">${p.name}</div><div class="meta"><span>BR ${p.tier}.0</span><span>${owned ? 'В ангаре' : p.priceSL.toLocaleString('ru-RU') + ' SL'}</span></div>`;
    card.onclick = () => { save.selected = p.name; persist(); rebuildHangarModel(); renderHangar(); };
    carousel.appendChild(card);
  });

  const plane = getPlane(save.selected);
  document.getElementById('spec-name').textContent = plane.name;
  document.getElementById('spec-sub').textContent = `${plane.role} • Поколение ${plane.tier}`;
  const setStat = (k, val) => {
    document.getElementById('st-' + k).textContent = val;
    document.getElementById('bar-' + k).style.width = val + '%';
  };
  setStat('spd', plane.spd); setStat('man', plane.man); setStat('wpn', plane.wpn); setStat('hp', plane.hp);

  const livWrap = document.getElementById('livery-list');
  livWrap.innerHTML = '';
  const curLiv = getLivery(plane);
  plane.liveries.forEach(l => {
    const chip = document.createElement('button');
    chip.className = 'livery-chip' + (l.id === curLiv.id ? ' active' : '');
    chip.textContent = l.name;
    chip.onclick = () => { save.liveries[plane.name] = l.id; persist(); rebuildHangarModel(); renderHangar(); };
    livWrap.appendChild(chip);
  });

  const actWrap = document.getElementById('spec-action-wrap');
  actWrap.innerHTML = '';
  if (save.owned.includes(plane.name)) {
    actWrap.innerHTML = `<div style="font-size:12px; color:#4ade80; font-weight:700;">Техника куплена и готова к вылету</div>`;
  } else {
    actWrap.innerHTML = `
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn" id="buy-sl">Купить (${plane.priceSL.toLocaleString('ru-RU')} SL)</button>
        <button class="btn prem" id="buy-ge" style="border-color:rgba(245,158,11,0.6);">За GE (${plane.priceGE})</button>
      </div>`;
    document.getElementById('buy-sl').onclick = () => {
      if (save.sl < plane.priceSL) return toast('Недостаточно Silver Lions');
      save.sl -= plane.priceSL; save.owned.push(plane.name); persist(); toast(`${plane.name} добавлен в ангар!`); renderHangar();
    };
    document.getElementById('buy-ge').onclick = () => {
      if (save.ge < plane.priceGE) return toast('Недостаточно Золотых орлов');
      save.ge -= plane.priceGE; save.owned.push(plane.name); persist(); toast(`${plane.name} куплен за GE!`); renderHangar();
    };
  }
}

const SHOP_PACKS = [
  { id: 'ge_500', title: '500 Золотых орлов', desc: 'Премиум-валюта для покупки техники и ускорения.', ge: 500, price: '299 ₽' },
  { id: 'ge_1500', title: '1500 Золотых орлов', desc: 'Большой набор GE + бонус к камуфляжам.', ge: 1500, price: '799 ₽' },
  { id: 'prem_7d', title: 'Премиум-аккаунт (7 дн.)', desc: '+50% к наградам SL и очкам боя.', premDays: 7, price: '399 ₽' },
  { id: 'sl_pack', title: '120 000 Silver Lions', desc: 'Быстрая покупка Су-25, МиГ-31 и Як-130.', sl: 120000, price: '199 ₽' }
];
const shopGrid = document.getElementById('shop-grid');
SHOP_PACKS.forEach(pack => {
  const card = document.createElement('div');
  card.className = 'shop-item';
  card.innerHTML = `<div><div style="font-weight:800;">${pack.title}</div><div style="font-size:12px; color:var(--muted); margin-top:4px;">${pack.desc}</div></div>
    <button class="btn primary">Купить • ${pack.price}</button>`;
  card.querySelector('button').onclick = () => {
    if (pack.ge) save.ge += pack.ge;
    if (pack.sl) save.sl += pack.sl;
    if (pack.premDays) save.premiumUntil = Math.max(Date.now(), save.premiumUntil) + pack.premDays * 86400000;
    persist(); updateTopBar(); toast(`Активировано: ${pack.title}`);
  };
  shopGrid.appendChild(card);
});
document.getElementById('btn-open-shop').onclick = () => document.getElementById('shop-modal').classList.add('open');
document.getElementById('btn-close-shop').onclick = () => document.getElementById('shop-modal').classList.remove('open');

const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (mode === 'battle' && e.code === 'KeyF') fireMissile();
  if (mode === 'battle' && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

const flightKeyCodes = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'ShiftRight'];
const flightInput = { x: 0, y: 0 };
const flightJoystick = document.getElementById('flight-joystick');
const joystickThumb = document.getElementById('joystick-thumb');
let activeJoystickPointer = null;
let activeJoystickTouch = null;

function updateJoystick(clientX, clientY) {
  const rect = flightJoystick.getBoundingClientRect();
  const radius = Math.min(rect.width, rect.height) * 0.38;
  let dx = clientX - (rect.left + rect.width * 0.5);
  let dy = clientY - (rect.top + rect.height * 0.5);
  const distance = Math.hypot(dx, dy);
  if (distance > radius) {
    const ratio = radius / distance;
    dx *= ratio;
    dy *= ratio;
  }
  flightInput.x = dx / radius;
  flightInput.y = dy / radius;
  joystickThumb.style.setProperty('--stick-x', `${dx}px`);
  joystickThumb.style.setProperty('--stick-y', `${dy}px`);
}

function resetJoystick() {
  activeJoystickPointer = null;
  activeJoystickTouch = null;
  flightInput.x = 0;
  flightInput.y = 0;
  flightJoystick.classList.remove('active');
  joystickThumb.style.setProperty('--stick-x', '0px');
  joystickThumb.style.setProperty('--stick-y', '0px');
}

function releaseFlightInputs() {
  flightKeyCodes.forEach(code => { keys[code] = false; });
  resetJoystick();
  const button = document.getElementById('control-boost');
  button.setAttribute('aria-pressed', 'false');
  button.classList.remove('pressed');
}

const boostButton = document.getElementById('control-boost');
const pressBoost = event => {
  if (event.cancelable) event.preventDefault();
  keys['ShiftLeft'] = true;
  boostButton.setAttribute('aria-pressed', 'true');
  boostButton.classList.add('pressed');
  if (typeof event.pointerId === 'number' && typeof boostButton.setPointerCapture === 'function') {
    boostButton.setPointerCapture(event.pointerId);
  }
};
const releaseBoost = () => {
  keys['ShiftLeft'] = false;
  boostButton.setAttribute('aria-pressed', 'false');
  boostButton.classList.remove('pressed');
};
if ('PointerEvent' in window) {
  boostButton.addEventListener('pointerdown', pressBoost);
  boostButton.addEventListener('pointerup', releaseBoost);
  boostButton.addEventListener('pointercancel', releaseBoost);
  boostButton.addEventListener('lostpointercapture', releaseBoost);
  window.addEventListener('pointerup', releaseBoost);
  window.addEventListener('pointercancel', releaseBoost);
  flightJoystick.addEventListener('pointerdown', event => {
    event.preventDefault();
    activeJoystickPointer = event.pointerId;
    flightJoystick.classList.add('active');
    updateJoystick(event.clientX, event.clientY);
    if (typeof flightJoystick.setPointerCapture === 'function') {
      flightJoystick.setPointerCapture(event.pointerId);
    }
  });
  flightJoystick.addEventListener('pointermove', event => {
    if (event.pointerId === activeJoystickPointer) updateJoystick(event.clientX, event.clientY);
  });
  const endJoystickPointer = event => {
    if (event.pointerId === activeJoystickPointer) resetJoystick();
  };
  flightJoystick.addEventListener('pointerup', endJoystickPointer);
  flightJoystick.addEventListener('pointercancel', endJoystickPointer);
  flightJoystick.addEventListener('lostpointercapture', endJoystickPointer);
  window.addEventListener('pointerup', endJoystickPointer);
  window.addEventListener('pointercancel', endJoystickPointer);
} else {
  boostButton.addEventListener('touchstart', pressBoost, { passive: false });
  boostButton.addEventListener('touchend', releaseBoost, { passive: false });
  boostButton.addEventListener('touchcancel', releaseBoost, { passive: false });
  boostButton.addEventListener('mousedown', pressBoost);
  window.addEventListener('mouseup', releaseBoost);
  flightJoystick.addEventListener('touchstart', event => {
    event.preventDefault();
    const touch = event.changedTouches[0];
    activeJoystickTouch = touch.identifier;
    flightJoystick.classList.add('active');
    updateJoystick(touch.clientX, touch.clientY);
  }, { passive: false });
  flightJoystick.addEventListener('touchmove', event => {
    const touch = Array.from(event.touches).find(entry => entry.identifier === activeJoystickTouch);
    if (touch) {
      event.preventDefault();
      updateJoystick(touch.clientX, touch.clientY);
    }
  }, { passive: false });
  const endJoystickTouch = event => {
    if (Array.from(event.changedTouches).some(entry => entry.identifier === activeJoystickTouch)) resetJoystick();
  };
  flightJoystick.addEventListener('touchend', endJoystickTouch, { passive: false });
  flightJoystick.addEventListener('touchcancel', endJoystickTouch, { passive: false });
  flightJoystick.addEventListener('mousedown', event => {
    activeJoystickTouch = 'mouse';
    flightJoystick.classList.add('active');
    updateJoystick(event.clientX, event.clientY);
  });
  window.addEventListener('mousemove', event => {
    if (activeJoystickTouch === 'mouse') updateJoystick(event.clientX, event.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (activeJoystickTouch === 'mouse') resetJoystick();
  });
}

window.addEventListener('blur', releaseFlightInputs);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseFlightInputs();
});

let playerMesh = null;
let battleState = null;
const enemies = [];
const projectiles = [];
const visualEffects = [];
let cameraShake = 0;
const flashGeometry = new THREE.SphereGeometry(0.38, 8, 6);
const smokeGeometry = new THREE.SphereGeometry(1, 8, 6);
const explosionCoreGeometry = new THREE.SphereGeometry(1, 12, 8);
const gunTracerGeometry = new THREE.CylinderGeometry(0.045, 0.025, 3.6, 5);
const gunTracerMaterial = new THREE.MeshBasicMaterial({ color: 0xffe59a });
const missileBodyGeometry = new THREE.CylinderGeometry(0.12, 0.16, 2.2, 8);
const missileNoseGeometry = new THREE.ConeGeometry(0.16, 0.55, 8);
const missileFinGeometry = new THREE.BoxGeometry(0.62, 0.1, 0.28);
const missileBodyMaterial = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.55, roughness: 0.35 });
const missileFinMaterial = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.3, roughness: 0.55 });
const missileFlameGeometry = new THREE.ConeGeometry(0.14, 0.9, 8);
const missileFlameMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a32, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });

function addVisualEffect(object, duration, update, cleanup) {
  scene.add(object);
  visualEffects.push({ object, duration, life: duration, update, cleanup });
}

function updateVisualEffects(dt) {
  for (let i = visualEffects.length - 1; i >= 0; i--) {
    const effect = visualEffects[i];
    effect.life -= dt;
    const age = effect.duration - effect.life;
    effect.update(age, dt, THREE.MathUtils.clamp(age / effect.duration, 0, 1));
    if (effect.life <= 0) {
      scene.remove(effect.object);
      effect.cleanup();
      visualEffects.splice(i, 1);
    }
  }
}

function clearVisualEffects() {
  visualEffects.forEach(effect => {
    scene.remove(effect.object);
    effect.cleanup();
  });
  visualEffects.length = 0;
}

function spawnMuzzleFlash(position) {
  const material = new THREE.MeshBasicMaterial({
    color: 0xffe7a3,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flash = new THREE.Mesh(flashGeometry, material);
  flash.position.copy(position);
  addVisualEffect(flash, 0.09, (age, dt, progress) => {
    flash.scale.setScalar(0.7 + progress * 2.3);
    material.opacity = 0.95 * (1 - progress);
  }, () => material.dispose());
}

function spawnSmokePuff(position, scale = 1, opacity = 0.3) {
  const material = new THREE.MeshBasicMaterial({
    color: 0x9aa5ae,
    transparent: true,
    opacity,
    depthWrite: false
  });
  const puff = new THREE.Mesh(smokeGeometry, material);
  puff.position.copy(position);
  addVisualEffect(puff, 0.42, (age, dt, progress) => {
    puff.position.y += dt * 2.2;
    puff.scale.setScalar(scale * (0.25 + progress * 1.35));
    material.opacity = opacity * (1 - progress);
  }, () => material.dispose());
}

function spawnExplosion(position, strength = 1) {
  playGameSound('explosion');
  cameraShake = Math.max(cameraShake, strength * 0.55);
  const group = new THREE.Group();
  group.position.copy(position);

  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff0a3,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const core = new THREE.Mesh(explosionCoreGeometry, coreMaterial);
  group.add(core);

  const smokePuffs = [];
  for (let i = 0; i < 5; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: i % 2 ? 0x4b5158 : 0x77736a,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(smokeGeometry, material);
    mesh.position.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
    group.add(mesh);
    smokePuffs.push({
      mesh,
      material,
      velocity: new THREE.Vector3((Math.random() - 0.5) * 9, 5 + Math.random() * 8, (Math.random() - 0.5) * 9)
    });
  }

  const sparkCount = 34;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkVelocities = [];
  for (let i = 0; i < sparkCount; i++) {
    const direction = new THREE.Vector3(
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random() * 2 - 1
    ).normalize();
    sparkVelocities.push(direction.multiplyScalar(18 + Math.random() * 38));
  }
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMaterial = new THREE.PointsMaterial({
    color: 0xffd27a,
    size: 2.2,
    sizeAttenuation: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  group.add(new THREE.Points(sparkGeometry, sparkMaterial));

  const startColor = new THREE.Color(0xfff3bb);
  const endColor = new THREE.Color(0xff421f);
  addVisualEffect(group, 1.05, (age, dt, progress) => {
    core.scale.setScalar(strength * (0.3 + progress * 4.8));
    coreMaterial.color.lerpColors(startColor, endColor, progress);
    coreMaterial.opacity = 0.95 * (1 - progress);
    smokePuffs.forEach(puff => {
      puff.mesh.position.addScaledVector(puff.velocity, dt);
      puff.mesh.scale.setScalar(strength * (0.35 + progress * 2.8));
      puff.material.opacity = 0.36 * (1 - progress);
    });
    sparkVelocities.forEach((velocity, i) => {
      const offset = i * 3;
      sparkPositions[offset] = velocity.x * age * strength;
      sparkPositions[offset + 1] = velocity.y * age * strength - 11 * age * age;
      sparkPositions[offset + 2] = velocity.z * age * strength;
    });
    sparkGeometry.attributes.position.needsUpdate = true;
    sparkMaterial.opacity = 1 - progress;
  }, () => {
    coreMaterial.dispose();
    smokePuffs.forEach(puff => puff.material.dispose());
    sparkGeometry.dispose();
    sparkMaterial.dispose();
  });
}

function buildMissileMesh(direction) {
  const missile = new THREE.Group();
  const body = new THREE.Mesh(missileBodyGeometry, missileBodyMaterial);
  const nose = new THREE.Mesh(missileNoseGeometry, missileBodyMaterial);
  nose.position.y = 1.32;
  missile.add(body, nose);
  [-1, 1].forEach(side => {
    const finX = new THREE.Mesh(missileFinGeometry, missileFinMaterial);
    finX.position.set(side * 0.18, -0.78, 0);
    missile.add(finX);
    const finZ = new THREE.Mesh(missileFinGeometry, missileFinMaterial);
    finZ.rotation.y = Math.PI / 2;
    finZ.position.set(0, -0.78, side * 0.18);
    missile.add(finZ);
  });
  const flame = new THREE.Mesh(missileFlameGeometry, missileFlameMaterial);
  flame.rotation.x = Math.PI;
  flame.position.y = -1.5;
  missile.add(flame);
  missile.userData.flame = flame;
  missile.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
  return missile;
}

function spawnEnemy() {
  const candidates = PLANES.filter(p => p.tier === activeTier || p.tier === '4');
  const ep = candidates[Math.floor(Math.random() * candidates.length)];
  const m = buildAircraftMesh(ep, ep.liveries[0]);
  m.position.set((Math.random() - 0.5) * 180, -15 + Math.random() * 45, -180 - Math.random() * 140);
  m.scale.setScalar(0.85);
  scene.add(m);
  enemies.push({ mesh: m, hp: 50 + ep.hp * 0.6, speed: 34 + ep.spd * 0.3, phase: Math.random() * 6 });
}

function clearBattleEntities() {
  if (playerMesh) { scene.remove(playerMesh); playerMesh = null; }
  enemies.forEach(e => scene.remove(e.mesh)); enemies.length = 0;
  projectiles.forEach(p => scene.remove(p.mesh)); projectiles.length = 0;
  clearVisualEffects();
}

// Локальные звуковые ресурсы. Звук включается после первого действия пользователя.
const ENGINE_SOUND_FILES = {
  prop: ['engine_prop_a.wav', 'engine_prop_b.wav'],
  earlyJet: ['engine_early_a.wav', 'engine_early_b.wav'],
  twinJet: ['engine_twin_a.wav', 'engine_twin_b.wav'],
  afterburner: ['engine_afterburner_a.wav', 'engine_afterburner_b.wav'],
  turbofan: ['engine_turbofan_a.wav', 'engine_turbofan_b.wav']
};
const makeAudio = (path, volume = 1, loop = false) => {
  const audio = new Audio(resourceUrl(path));
  audio.preload = 'none';
  audio.volume = volume;
  audio.loop = loop;
  return audio;
};
const gameAudio = {
  engine: null,
  wind: makeAudio('resources/audio/wind_loop.wav', 0.12, true),
  click: makeAudio('resources/audio/ui_click.wav'),
  gun: ['cannon_game.wav', 'cannon_short_burst.wav', 'cannon_heavy_burst.wav']
    .map(file => makeAudio(`resources/audio/${file}`)),
  missile: ['missile_game.wav', 'missile_launch_b.wav', 'missile_launch_c.wav']
    .map(file => makeAudio(`resources/audio/${file}`)),
  explosion: ['explosion_aircraft_a.wav', 'explosion_aircraft_b.wav', 'explosion_aircraft_c.wav', 'explosion_aircraft_d.wav']
    .map(file => makeAudio(`resources/audio/${file}`, 0.9))
};

function getEngineSoundFile(plane) {
  const family = plane.spd < 45 ? 'prop' :
    plane.spd < 62 ? 'earlyJet' :
    plane.spd >= 93 ? 'turbofan' :
    plane.twinEngine ? 'twinJet' : 'afterburner';
  const variant = [...plane.name].reduce((sum, char) => sum + char.codePointAt(0), 0) % 2;
  return `resources/audio/${ENGINE_SOUND_FILES[family][variant]}`;
}

function playGameSound(name) {
  if (!fullResourcesAvailable) return;
  const sounds = gameAudio[name];
  if (!sounds) return;
  const a = Array.isArray(sounds) ? sounds[Math.floor(Math.random() * sounds.length)] : sounds;
  a.currentTime = 0;
  const playback = a.play();
  if (playback && playback.catch) playback.catch(error => console.warn(`Не удалось воспроизвести звук ${name}`, error));
}

function startEngineAudio(plane) {
  if (!fullResourcesAvailable) return;
  const source = getEngineSoundFile(plane);
  if (!gameAudio.engine || !gameAudio.engine.src.endsWith(source)) {
    if (gameAudio.engine) {
      gameAudio.engine.pause();
      gameAudio.engine.currentTime = 0;
    }
    gameAudio.engine = makeAudio(source, 0.22, true);
  }
  [gameAudio.engine, gameAudio.wind].forEach(audio => {
    const playback = audio.play();
    if (playback && playback.catch) playback.catch(error => console.warn('Не удалось запустить звук двигателя', error));
  });
}

function stopEngineAudio() {
  [gameAudio.engine, gameAudio.wind].filter(Boolean).forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });
}
document.addEventListener('click', e => {
  if (e.target && e.target.closest && e.target.closest('button')) playGameSound('click');
}, true);

function startBattle() {
  if (!save.owned.includes(save.selected)) {
    toast('Сначала купите выбранный самолёт в ангаре');
    return;
  }
  clearBattleEntities();
  releaseFlightInputs();
  applyBattleMap(save.mapId);
  mode = 'battle';
  const plane = getPlane(save.selected);
  startEngineAudio(plane);
  playerMesh = buildAircraftMesh(plane, getLivery(plane));
  playerMesh.position.set(0, 0, 0);
  scene.add(playerMesh);

  battleState = {
    plane, hp: 100, maxHp: 100, kills: 0, score: 0, missiles: 4,
    pitch: 0, roll: 0, yaw: 0, gunCooldown: 0
  };
  for (let i = 0; i < 6; i++) spawnEnemy();

  document.getElementById('hangar').style.display = 'none';
  document.getElementById('hud').classList.add('active');
  document.getElementById('btn-exit-battle').style.display = 'inline-block';
  document.getElementById('hud-plane-label').textContent = `${plane.name} • ${getLivery(plane).name}`;
  syncHud();
  toast('Вылет начат! Сбивайте цели впереди');
}

function exitBattle() {
  releaseFlightInputs();
  stopEngineAudio();
  clearBattleEntities();
  mode = 'hangar';
  document.getElementById('hud').classList.remove('active');
  document.getElementById('btn-exit-battle').style.display = 'none';
  document.getElementById('hangar').style.display = 'flex';
  rebuildHangarModel();
  renderHangar();
}

function fireGun() {
  if (mode !== 'battle' || !playerMesh || battleState.gunCooldown > 0) return;
  playGameSound('gun');
  battleState.gunCooldown = 0.12;
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(playerMesh.quaternion).normalize();
  [-1.1, 1.1].forEach(ox => {
    const origin = playerMesh.position.clone().add(
      new THREE.Vector3(ox, -0.2, -4).applyQuaternion(playerMesh.quaternion)
    );
    const m = new THREE.Mesh(gunTracerGeometry, gunTracerMaterial);
    m.position.copy(origin);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    scene.add(m);
    spawnMuzzleFlash(origin);
    projectiles.push({
      mesh: m,
      vel: dir.clone().multiplyScalar(280),
      dmg: 18 + battleState.plane.wpn * 0.25,
      life: 1.4,
      isMissile: false
    });
  });
}

function fireMissile() {
  if (mode !== 'battle' || !playerMesh || battleState.missiles <= 0) return;
  playGameSound('missile');
  battleState.missiles--;
  const origin = playerMesh.position.clone().add(
    new THREE.Vector3(1.1, -0.25, -3).applyQuaternion(playerMesh.quaternion)
  );
  const target = enemies[0]?.mesh.position.clone() || origin.clone().add(new THREE.Vector3(0, 0, -180));
  const dir = target.sub(origin).normalize();
  const m = buildMissileMesh(dir);
  m.position.copy(origin);
  scene.add(m);
  spawnMuzzleFlash(origin);
  projectiles.push({
    mesh: m,
    vel: dir.multiplyScalar(220),
    dmg: 120,
    life: 3.6,
    isMissile: true,
    trailTimer: 0
  });
  syncHud();
}

function syncHud() {
  document.getElementById('hud-kills').textContent = battleState.kills;
  document.getElementById('hud-score').textContent = battleState.score;
  document.getElementById('hud-msl').textContent = battleState.missiles;
  const pct = Math.max(0, Math.round((battleState.hp / battleState.maxHp) * 100));
  document.getElementById('hud-hp-txt').textContent = pct + '%';
  document.getElementById('hud-hp-bar').style.width = pct + '%';
}

document.getElementById('btn-battle').onclick = startBattle;
document.getElementById('btn-exit-battle').onclick = exitBattle;
document.getElementById('btn-fire-gun').onclick = fireGun;
document.getElementById('btn-fire-msl').onclick = fireMissile;

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  updateVisualEffects(dt);

  if (mode === 'hangar') {
    if (hangarModel) {
      hangarModel.rotation.y = hangarYaw + Math.sin(clock.elapsedTime * 0.4) * 0.08;
      hangarModel.position.y = -34 + Math.sin(clock.elapsedTime * 1.4) * 0.35;
    }
    camera.position.set(11, -29.5, 13);
    camera.lookAt(0, -33.5, 0);
  } else if (mode === 'battle' && playerMesh) {
    const s = battleState;
    s.gunCooldown = Math.max(0, s.gunCooldown - dt);
    const keyboardX = Number(keys['KeyD'] || keys['ArrowRight']) - Number(keys['KeyA'] || keys['ArrowLeft']);
    const keyboardY = Number(keys['KeyS'] || keys['ArrowDown']) - Number(keys['KeyW'] || keys['ArrowUp']);
    const inputX = THREE.MathUtils.clamp(keyboardX + flightInput.x, -1, 1);
    const inputY = THREE.MathUtils.clamp(keyboardY + flightInput.y, -1, 1);
    const turnRate = 0.5 + s.plane.man * 0.0065;
    s.yaw -= inputX * turnRate * dt;
    s.roll = THREE.MathUtils.lerp(s.roll, -inputX * 0.62, 1 - Math.exp(-6 * dt));
    s.pitch = THREE.MathUtils.lerp(s.pitch, -inputY * 0.4, 1 - Math.exp(-4.5 * dt));

    if (keys['Space']) fireGun();

    const boost = keys['ShiftLeft'] || keys['ShiftRight'] ? 1.5 : 1.0;
    const speed = (46 + s.plane.spd * 0.45) * boost;
    const euler = new THREE.Euler(s.pitch, s.yaw, s.roll, 'YXZ');
    playerMesh.quaternion.setFromEuler(euler);
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(playerMesh.quaternion);
    playerMesh.position.addScaledVector(forward, speed * dt);
    playerMesh.position.y = THREE.MathUtils.clamp(playerMesh.position.y, -32, 95);

    const camOffset = new THREE.Vector3(0, 4.5, 16).applyQuaternion(playerMesh.quaternion);
    camera.position.lerp(playerMesh.position.clone().add(camOffset), 1 - Math.exp(-7 * dt));
    cameraShake *= Math.exp(-5 * dt);
    if (cameraShake > 0.01) {
      camera.position.x += Math.sin(clock.elapsedTime * 52) * cameraShake;
      camera.position.y += Math.cos(clock.elapsedTime * 44) * cameraShake * 0.6;
    }
    camera.lookAt(playerMesh.position.clone().addScaledVector(forward, 26));

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.mesh.position.addScaledVector(p.vel, dt);
      p.life -= dt;
      if (p.isMissile) {
        p.trailTimer -= dt;
        if (p.trailTimer <= 0) {
          const tail = p.mesh.position.clone().addScaledVector(p.vel, -0.009);
          spawnSmokePuff(tail, 0.75, 0.28);
          p.trailTimer = 0.045;
        }
        const flame = p.mesh.userData.flame;
        flame.scale.set(1, 0.82 + Math.sin(clock.elapsedTime * 62) * 0.14, 1);
      }
      let hit = false;
      for (let j = enemies.length - 1; j >= 0; j--) {
        if (p.mesh.position.distanceTo(enemies[j].mesh.position) < (p.isMissile ? 14 : 6.5)) {
          const enemy = enemies[j];
          enemy.hp -= p.dmg;
          hit = true;
          if (enemy.hp <= 0) {
            spawnExplosion(enemy.mesh.position.clone(), p.isMissile ? 1.65 : 1);
            scene.remove(enemies[j].mesh);
            enemies.splice(j, 1);
            s.kills++;
            s.score += 250;
            const mult = isPremium() ? 1.5 : 1.0;
            const reward = Math.round(1800 * mult);
            save.sl += reward;
            persist(); updateTopBar();
            toast(`Цель сбита! +${reward} SL`);
            spawnEnemy();
          } else {
            spawnMuzzleFlash(enemy.mesh.position);
          }
          break;
        }
      }
      if (hit || p.life <= 0) { scene.remove(p.mesh); projectiles.splice(i, 1); }
    }

    enemies.forEach(e => {
      e.phase += dt * 1.4;
      e.mesh.position.z += e.speed * dt;
      e.mesh.position.x += Math.sin(e.phase) * 18 * dt;
      if (e.mesh.position.z > playerMesh.position.z + 60) {
        e.mesh.position.z = playerMesh.position.z - 260;
        e.mesh.position.x = playerMesh.position.x + (Math.random() - 0.5) * 180;
      }
      if (e.mesh.position.distanceTo(playerMesh.position) < 9) {
        s.hp -= 25;
        e.mesh.position.z = playerMesh.position.z - 240;
        if (s.hp <= 0) { toast('Самолёт потерян! Возврат в ангар'); exitBattle(); }
      }
    });
    syncHud();
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

rebuildHangarModel();
renderHangar();
animate();
