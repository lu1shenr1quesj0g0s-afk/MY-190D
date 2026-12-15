import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('car-container');
const loading = document.getElementById('loading');
if (!container) throw new Error('Elemento car-container não encontrado.');

// =====================================
// CENA 3D
// =====================================

const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.Fog(0x0a1526, 16, 36);

const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);
camera.position.set(0, 1.5, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// =====================================
// PÓDIO
// =====================================

const podiumGroup = new THREE.Group();

const podium = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 64),
    new THREE.MeshStandardMaterial({
        color: 0x1a2b4a,
        roughness: 0.25,
        metalness: 0.7,
        envMapIntensity: 1.1,
        emissive: 0x0a1c3a,
        emissiveIntensity: 0.6
    })
);
podium.rotation.x = -Math.PI / 2;
podium.position.y = -0.62;
podium.receiveShadow = true;
podiumGroup.add(podium);

const ring = new THREE.Mesh(
    new THREE.RingGeometry(3.25, 3.38, 64),
    new THREE.MeshBasicMaterial({ color: 0x4f8bff, transparent: true, opacity: 0.55 })
);
ring.rotation.x = -Math.PI / 2;
ring.position.y = -0.61;
podiumGroup.add(ring);

const ring2 = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 2.45, 64),
    new THREE.MeshBasicMaterial({ color: 0x2f6bff, transparent: true, opacity: 0.25 })
);
ring2.rotation.x = -Math.PI / 2;
ring2.position.y = -0.60;
podiumGroup.add(ring2);

scene.add(podiumGroup);

// =====================================
// LUZES
// =====================================

scene.add(new THREE.AmbientLight(0xcfe0ff, 0.6));
scene.add(new THREE.HemisphereLight(0xbfd6ff, 0x0a1a33, 0.8));

const keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
keyLight.position.set(5, 7, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 25;
keyLight.shadow.camera.left = -6;
keyLight.shadow.camera.right = 6;
keyLight.shadow.camera.top = 6;
keyLight.shadow.camera.bottom = -6;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fill = new THREE.DirectionalLight(0x8fb6ff, 1.8);
fill.position.set(-6, 3, -3);
scene.add(fill);

const rim = new THREE.DirectionalLight(0xa9c8ff, 2.2);
rim.position.set(0, 4, -7);
scene.add(rim);

const top = new THREE.DirectionalLight(0xffffff, 1.4);
top.position.set(0, 9, 0);
scene.add(top);

const frontSpot = new THREE.SpotLight(0x66aaff, 90, 16, Math.PI / 5, 0.45, 1.2);
frontSpot.position.set(0, 3, 6);
frontSpot.target.position.set(0, 0.6, 0);
scene.add(frontSpot);
scene.add(frontSpot.target);

// =====================================
// CONTROLOS
// =====================================

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enableZoom = true;
controls.enablePan = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.55;
controls.minDistance = 3;
controls.maxDistance = 12;

// =====================================
// VISTAS DE CÂMARA
// =====================================

let carMaxSize = 3.5;
let carHeight = 1;
let camAnim = null;

function setCameraView(view) {
    controls.autoRotate = view === 'auto';

    if (view === 'auto') {
        camAnim = null;
        return;
    }

    let pos;

    if (view === 'front') {
        pos = new THREE.Vector3(0, carHeight * 0.35, carMaxSize * 2.45);
    } else if (view === 'rear') {
        pos = new THREE.Vector3(0, carHeight * 0.38, -carMaxSize * 2.45);
    } else {
        pos = new THREE.Vector3(
            carMaxSize * 0.25,
            carHeight * 0.42,
            carMaxSize * 2.35
        );
    }

    const target = new THREE.Vector3(0, carHeight * 0.08, 0);

    camAnim = {
        startPos: camera.position.clone(),
        endPos: pos,
        startTarget: controls.target.clone(),
        endTarget: target,
        startTime: performance.now(),
        duration: 850
    };
}

document.querySelectorAll('.view-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        setCameraView(btn.dataset.view);
    });
});

controls.addEventListener('start', () => {
    camAnim = null;
});

// =====================================
// CARREGAR 190D
// =====================================

const loader = new GLTFLoader();

loader.load(
    './Mercedes-Benz%2B190.glb',
    (gltf) => {
        const car = gltf.scene;

        car.traverse((obj) => {
            if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;

                const mat = obj.material;
                const name = (obj.name || '').toLowerCase();

                if (mat) {
                    mat.envMapIntensity = mat.metalness > 0.5 ? 1.35 : 0.85;

                    if (mat.color) {
                        const lum =
                            mat.color.r * 0.299 +
                            mat.color.g * 0.587 +
                            mat.color.b * 0.114;

                        if (lum < 0.06) {
                            mat.color.setRGB(0.045, 0.05, 0.065);
                            mat.roughness = Math.min(mat.roughness ?? 0.5, 0.42);
                        }
                    }

                    // Luzes subtis
                    if (mat.emissive) {
                        if (/farol|head|light|frente/.test(name) && !/trase|tail|rear/.test(name)) {
                            mat.emissive.setHex(0xfff1cf);
                            mat.emissiveIntensity = 0.65;
                        } else if (/tail|trase|brake|rear/.test(name)) {
                            mat.emissive.setHex(0xff2a2a);
                            mat.emissiveIntensity = 0.6;
                        }
                    }
                }
            }
        });

        const box = new THREE.Box3().setFromObject(car);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        car.position.sub(center);

        const maxDimension = Math.max(size.x, size.y, size.z);
        const scale = 3.4 / maxDimension;
        car.scale.setScalar(scale);

        scene.add(car);

        const scaledBox = new THREE.Box3().setFromObject(car);
        const carMinY = scaledBox.min.y;

        podium.position.y = carMinY - 0.01;
        ring.position.y = carMinY;
        ring2.position.y = carMinY + 0.005;

        const scaledSize = size.multiplyScalar(scale);
        carMaxSize = Math.max(scaledSize.x, scaledSize.y, scaledSize.z);
        carHeight = scaledSize.y;

        camera.position.set(
            carMaxSize * 0.25,
            carHeight * 0.42,
            carMaxSize * 2.35
        );
        camera.lookAt(0, carHeight * 0.08, 0);

        controls.target.set(0, carHeight * 0.08, 0);
        controls.update();

        loading.style.display = 'none';
    },
    (progress) => {
        if (progress.total > 0) {
            const pct = Math.round((progress.loaded / progress.total) * 100);
            loading.textContent = `A carregar... ${pct}%`;
        }
    },
    (error) => {
        console.error('Erro ao carregar o modelo:', error);
        loading.textContent = 'Erro ao carregar o Mercedes.';
    }
);

// =====================================
// RESPONSIVIDADE
// =====================================

function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

if ('ResizeObserver' in window) {
    new ResizeObserver(() => resize()).observe(container);
}

window.addEventListener('resize', resize);

// =====================================
// ANIMAÇÃO 3D
// =====================================

function animate() {
    requestAnimationFrame(animate);

    if (camAnim) {
        const now = performance.now();
        const t = Math.min((now - camAnim.startTime) / camAnim.duration, 1);
        const ease = 1 - Math.pow(1 - t, 3);

        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);

        if (t >= 1) camAnim = null;
    }

    controls.update();
    renderer.render(scene, camera);
}
animate();

// =====================================
// ABERTURA
// =====================================

const intro = document.getElementById('intro');
const brandScreen = document.getElementById('brand-screen');
const dashboard = document.getElementById('dashboard');

setTimeout(() => {
    intro.classList.add('hide');
    brandScreen.classList.add('show');
}, 2100);

setTimeout(() => {
    brandScreen.classList.remove('show');
    dashboard.classList.add('show');
    resize();
}, 3400);

// =====================================
// RELÓGIO + DATA + TEMA AUTO/DIA/NOITE
// =====================================

const clockEl = document.getElementById('clock');
const dateEl = document.getElementById('date');
const themeBtn = document.getElementById('theme-toggle');

const DIAS = ['DOM','SEG','TER','QUA','QUI','SEX','SÁB'];
const MESES = ['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];

let themeMode = localStorage.getItem('my190d_theme') || 'auto';

function applyTheme() {
    const now = new Date();
    const hour = now.getHours();

    let mode = themeMode;
    if (themeMode === 'auto') {
        mode = (hour >= 7 && hour < 19) ? 'day' : 'night';
    }

    document.body.classList.toggle('theme-day', mode === 'day');
    document.body.classList.toggle('theme-night', mode === 'night');

    themeBtn.textContent =
        themeMode === 'auto'
            ? (mode === 'day' ? 'AUTO · DIA' : 'AUTO · NOITE')
            : (themeMode === 'day' ? 'DIA' : 'NOITE');
}

themeBtn.addEventListener('click', () => {
    if (themeMode === 'auto') themeMode = 'day';
    else if (themeMode === 'day') themeMode = 'night';
    else themeMode = 'auto';

    localStorage.setItem('my190d_theme', themeMode);
    applyTheme();
});

function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');

    clockEl.textContent = `${h}:${m}`;
    dateEl.textContent = `${DIAS[now.getDay()]} · ${String(now.getDate()).padStart(2,'0')} ${MESES[now.getMonth()]}`;

    if (themeMode === 'auto') applyTheme();
}

updateClock();
applyTheme();
setInterval(updateClock, 15000);

// =====================================
// NAVEGAÇÃO
// =====================================

const dockBtns = document.querySelectorAll('.dock-btn');
const pages = document.querySelectorAll('.page');

dockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target;

        dockBtns.forEach((b) => b.classList.toggle('show', b === btn));
        pages.forEach((p) => {
            const match = p.dataset.page === target;
            p.classList.toggle('show', match);
        });

        if (target === 'home') requestAnimationFrame(resize);
    });
});

// =====================================
// GARAGEM + LOCALSTORAGE
// =====================================

const STORAGE_KEY = 'my190d_garage_v2';

const defaultState = {
    insp2026: { done: true },
    insp2027: { done: false },
    insurance: { paid: true, value: 240 },
    oil: { changed: true, km: 400000, interval: 10000 },
    mileage: 400000,
    expenses: { value: 185 }
};

let garageState = loadGarage();

function loadGarage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(defaultState);
        const parsed = JSON.parse(raw);
        return {
            ...structuredClone(defaultState),
            ...parsed,
            insp2026: { ...defaultState.insp2026, ...(parsed.insp2026 || {}) },
            insp2027: { ...defaultState.insp2027, ...(parsed.insp2027 || {}) },
            insurance: { ...defaultState.insurance, ...(parsed.insurance || {}) },
            oil: { ...defaultState.oil, ...(parsed.oil || {}) },
            expenses: { ...defaultState.expenses, ...(parsed.expenses || {}) }
        };
    } catch {
        return structuredClone(defaultState);
    }
}

function saveGarage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(garageState));
}

function formatKm(n) {
    return `${Math.round(n).toLocaleString('pt-PT')} km`;
}

function formatEuro(n) {
    return `${Number(n).toLocaleString('pt-PT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;
}

function setBadge(el, text, state) {
    el.textContent = text;
    el.classList.remove('ok', 'warn');
    if (state) el.classList.add(state);
}

function renderGarage() {
    const ins26 = garageState.insp2026;
    const ins27 = garageState.insp2027;

    setBadge(document.getElementById('badge-insp-2026'), ins26.done ? 'Válida' : 'Pendente', ins26.done ? 'ok' : 'warn');
    document.getElementById('insp-2026-text').textContent = ins26.done ? 'Aprovada' : '—';

    setBadge(document.getElementById('badge-insp-2027'), ins27.done ? 'Válida' : 'Pendente', ins27.done ? 'ok' : 'warn');
    document.getElementById('insp-2027-text').textContent = ins27.done ? 'Aprovada' : '—';

    setBadge(document.getElementById('badge-insurance'), garageState.insurance.paid ? 'Pago' : 'Em falta', garageState.insurance.paid ? 'ok' : 'warn');
    document.getElementById('insurance-value').textContent = formatEuro(garageState.insurance.value);

    setBadge(document.getElementById('badge-oil'), garageState.oil.changed ? 'Trocado' : 'A trocar', garageState.oil.changed ? 'ok' : 'warn');
    document.getElementById('oil-km').textContent = formatKm(garageState.oil.km);
    document.getElementById('oil-next').textContent =
        `Próxima aos ${formatKm(garageState.oil.km + garageState.oil.interval)}`;

    document.getElementById('mileage-value').textContent = formatKm(garageState.mileage);

    document.getElementById('expenses-value').textContent = formatEuro(garageState.expenses.value);
    document.getElementById('total-expenses').textContent = formatEuro(garageState.expenses.value);

    const totalInsp = [ins26.done, ins27.done].filter(Boolean).length;
    document.getElementById('inspection-status').textContent = `${totalInsp} de 2 válidas`;

    updateHistoryCount();
}

function addHistory(text) {
    const list = document.getElementById('history-list');
    const li = document.createElement('li');
    li.textContent = text;
    list.prepend(li);

    while (list.children.length > 8) {
        list.removeChild(list.lastChild);
    }

    updateHistoryCount();
}

function updateHistoryCount() {
    const list = document.getElementById('history-list');
    const items = list.children.length;
    const summary = document.getElementById('inspection-status');
    if (summary && !summary.textContent.includes('válidas')) {
        summary.textContent = `${items} registos`;
    }
}

// =====================================
// MODAL TECLADO TÁTIL
// =====================================

const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalDisplay = document.getElementById('modal-display');
const keyComma = document.getElementById('key-comma');

let modalCtx = null;

function openModal(key) {
    const configs = {
        mileage: {
            title: 'Editar Quilometragem (km)',
            suffix: ' km',
            allowDecimal: false,
            value: String(garageState.mileage)
        },
        oil: {
            title: 'Última troca de óleo (km)',
            suffix: ' km',
            allowDecimal: false,
            value: String(garageState.oil.km)
        },
        insurance: {
            title: 'Valor do seguro (€)',
            suffix: ' €',
            allowDecimal: true,
            value: String(garageState.insurance.value)
        },
        expenses: {
            title: 'Despesas 2026 (€)',
            suffix: ' €',
            allowDecimal: true,
            value: String(garageState.expenses.value)
        }
    };

    const cfg = configs[key];
    if (!cfg) return;

    modalCtx = { key, cfg, raw: cfg.value.replace(',', '.') };
    modalTitle.textContent = cfg.title;
    keyComma.disabled = !cfg.allowDecimal;
    updateModalDisplay();

    modalOverlay.classList.add('show');
}

function closeModal() {
    modalOverlay.classList.remove('show');
    modalCtx = null;
}

function updateModalDisplay() {
    if (!modalCtx) return;
    let display = modalCtx.raw.replace('.', ',');
    modalDisplay.textContent = display + modalCtx.cfg.suffix;
}

function handleModalKey(k) {
    if (!modalCtx) return;

    if (k === 'cancel') {
        closeModal();
        return;
    }

    if (k === 'clear') {
        modalCtx.raw = '';
        updateModalDisplay();
        return;
    }

    if (k === 'back') {
        modalCtx.raw = modalCtx.raw.slice(0, -1);
        updateModalDisplay();
        return;
    }

    if (k === 'ok') {
        const val = parseFloat(modalCtx.raw);

        if (isNaN(val) || val < 0) {
            closeModal();
            return;
        }

        const key = modalCtx.key;

        if (key === 'mileage') {
            garageState.mileage = Math.round(val);
            addHistory(`Quilometragem atualizada: ${formatKm(garageState.mileage)}`);
        } else if (key === 'oil') {
            garageState.oil.km = Math.round(val);
            garageState.oil.changed = true;
            addHistory(`Óleo atualizado aos ${formatKm(garageState.oil.km)}`);
        } else if (key === 'insurance') {
            garageState.insurance.value = val;
            garageState.insurance.paid = true;
            addHistory(`Seguro atualizado: ${formatEuro(val)}`);
        } else if (key === 'expenses') {
            garageState.expenses.value = val;
            addHistory(`Despesas atualizadas: ${formatEuro(val)}`);
        }

        saveGarage();
        renderGarage();
        closeModal();
        return;
    }

    if (k === ',' || k === '.') {
        if (!modalCtx.cfg.allowDecimal) return;
        if (modalCtx.raw.includes('.')) return;
        modalCtx.raw += '.';
        updateModalDisplay();
        return;
    }

    if (/^[0-9]$/.test(k)) {
        if (modalCtx.raw.length >= 10) return;
        modalCtx.raw += k;
        updateModalDisplay();
    }
}

document.querySelectorAll('.key').forEach((btn) => {
    btn.addEventListener('click', () => handleModalKey(btn.dataset.key));
});

modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

// =====================================
// AÇÕES DA GARAGEM
// =====================================

document.querySelectorAll('.action-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action;

        if (action === 'edit') {
            openModal(btn.dataset.key);
            return;
        }

        if (action === 'insp') {
            const year = btn.dataset.year;
            const key = year === '2026' ? 'insp2026' : 'insp2027';
            garageState[key].done = !garageState[key].done;
            addHistory(`Inspeção ${year} ${garageState[key].done ? 'válida' : 'pendente'}`);
        }

        if (action === 'insurance') {
            garageState.insurance.paid = !garageState.insurance.paid;
            addHistory(`Seguro ${garageState.insurance.paid ? 'pago' : 'em falta'}`);
        }

        if (action === 'oil') {
            garageState.oil.changed = !garageState.oil.changed;
            addHistory(`Óleo do motor ${garageState.oil.changed ? 'trocado' : 'a trocar'}`);
        }

        saveGarage();
        renderGarage();
    });
});

// =====================================
// EXPORTAR / IMPORTAR / LIMPAR
// =====================================

document.getElementById('export-btn').addEventListener('click', () => {
    const data = {
        garage: garageState,
        history: Array.from(document.querySelectorAll('#history-list li')).map((li) => li.textContent),
        exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'my190d-garagem.json';
    a.click();
    URL.revokeObjectURL(url);
});

document.getElementById('import-btn').addEventListener('click', () => {
    document.getElementById('import-file').click();
});

document.getElementById('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            if (parsed.garage) {
                garageState = {
                    ...structuredClone(defaultState),
                    ...parsed.garage
                };
                saveGarage();
                renderGarage();
                addHistory('Dados importados com sucesso');
            }
        } catch (err) {
            console.error('Ficheiro inválido:', err);
        }
    };
    reader.readAsText(file);
    e.target.value = '';
});

document.getElementById('reset-btn').addEventListener('click', () => {
    garageState = structuredClone(defaultState);
    localStorage.removeItem(STORAGE_KEY);

    const list = document.getElementById('history-list');
    list.innerHTML = '<li>Dados repostos</li>';

    saveGarage();
    renderGarage();
});

renderGarage();

console.log('MY 190D iniciado com sucesso.');

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js');
    });
}