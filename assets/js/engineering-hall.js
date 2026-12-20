const root = document.querySelector('#eh-viewer');
const fileInput = document.querySelector('#eh-file');
const resetButton = document.querySelector('#eh-reset');
const sizeInput = document.querySelector('#eh-size');
const axisInput = document.querySelector('#eh-up');
const canvasHost = document.querySelector('#eh-canvas');
const preview = document.querySelector('#eh-preview');
const busy = document.querySelector('#eh-busy');
const status = document.querySelector('#eh-status');
const count = document.querySelector('#eh-point-count');
let engine, model, loadId = 0, isLoading = false;

function setStatus(message, error = false) {
  status.textContent = message;
  status.dataset.error = String(error);
}

function loading(on) {
  isLoading = on;
  busy.hidden = !on;
  fileInput.disabled = on;
  document.querySelector('#eh-open').disabled = on;
  root.setAttribute('aria-busy', String(on));
}

async function initialize() {
  if (engine) return engine;
  const [THREE, { OrbitControls }, { PCDLoader }] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/loaders/PCDLoader.js')
  ]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x10151d, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvasHost.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.001, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.025;
  controls.maxDistance = 30;
  const resize = () => {
    const { width, height } = canvasHost.parentElement.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvasHost.parentElement);
  renderer.setAnimationLoop(() => {
    if (!model || canvasHost.hidden || document.hidden) return;
    controls.update();
    renderer.render(scene, camera);
  });
  engine = { THREE, renderer, scene, camera, controls, loader: new PCDLoader(), resize, observer };
  resize();
  return engine;
}

function resetView() {
  if (!engine || !model) return;
  const { camera, controls } = engine;
  model.rotation.x = axisInput.value === 'z' ? -Math.PI / 2 : 0;
  const baseDistance = Math.max(2.7, 1.25 / Math.tan(camera.fov * Math.PI / 360) / Math.min(1, camera.aspect));
  camera.position.set(0.64 * baseDistance, 0.55 * baseDistance, 0.68 * baseDistance);
  controls.target.set(0, 0, 0);
  camera.lookAt(controls.target);
  controls.update();
}

function discardBadPoints(geometry, THREE) {
  const pos = geometry.getAttribute('position');
  if (!pos || !pos.count) throw new Error('No XYZ points found in the file.');
  const good = [];
  let countGood = 0;
  for (let i = 0; i < pos.count; i++) {
    if (Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i))) {
      countGood++;
    }
  }
  if (!countGood) throw new Error('The file has no finite XYZ points.');
  if (countGood === pos.count) return;
  for (let i = 0; i < pos.count; i++) {
    if (Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i))) good.push(i);
  }
  for (const name of Object.keys(geometry.attributes)) {
    const attribute = geometry.getAttribute(name);
    if (attribute.count !== pos.count) continue;
    const values = new attribute.array.constructor(countGood * attribute.itemSize);
    for (let n = 0; n < good.length; n++) {
      const start = good[n] * attribute.itemSize;
      values.set(attribute.array.subarray(start, start + attribute.itemSize), n * attribute.itemSize);
    }
    geometry.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize, attribute.normalized));
  }
}

function showCloud(points) {
  const { THREE, scene } = engine;
  const geometry = points.geometry;
  discardBadPoints(geometry, THREE);
  geometry.computeBoundingBox();
  const center = geometry.boundingBox.getCenter(new THREE.Vector3());
  const extents = geometry.boundingBox.getSize(new THREE.Vector3());
  const radius = extents.length() * 0.5;
  if (!Number.isFinite(radius) || radius <= 0) throw new Error('Invalid point-cloud extent.');
  geometry.translate(-center.x, -center.y, -center.z);
  geometry.scale(1 / radius, 1 / radius, 1 / radius);
  geometry.computeBoundingSphere();
  const hasColor = Boolean(geometry.getAttribute('color'));
  points.material.vertexColors = hasColor;
  points.material.color.set(hasColor ? 0xffffff : 0x8bd2ff);
  points.material.sizeAttenuation = false;
  points.material.size = Number(sizeInput.value);
  points.material.needsUpdate = true;
  if (model) {
    scene.remove(model);
    model.geometry.dispose();
    model.material.dispose();
  }
  model = points;
  scene.add(model);
  canvasHost.hidden = false;
  preview.hidden = true;
  engine.resize();
  resetButton.disabled = false;
  sizeInput.disabled = false;
  axisInput.disabled = false;
  resetView();
  count.textContent = geometry.getAttribute('position').count.toLocaleString('en-US') + ' points';
}

async function loadCloud(source, label) {
  if (isLoading) return;
  const id = ++loadId;
  loading(true);
  setStatus('Loading ' + label + '…');
  let points;
  try {
    const app = await initialize();
    let data;
    if (source instanceof File) {
      data = await source.arrayBuffer();
    } else {
      const response = await fetch(source);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      data = await response.arrayBuffer();
    }
    if (id !== loadId) return;
    points = app.loader.parse(data);
    showCloud(points);
    setStatus(label + (source instanceof File ? ' · Loaded locally; the file was not uploaded.' : ''));
  } catch (error) {
    if (points && points !== model) {
      points.geometry.dispose();
      points.material.dispose();
    }
    setStatus('Could not open the point cloud. ' + (error.message || 'Please try another PCD file.'), true);
  } finally {
    if (id === loadId) loading(false);
  }
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (file) loadCloud(file, file.name);
  fileInput.value = '';
});
document.querySelector('#eh-open').addEventListener('click', () => fileInput.click());
sizeInput.addEventListener('input', () => {
  if (model) model.material.size = Number(sizeInput.value);
});
axisInput.addEventListener('change', resetView);
resetButton.addEventListener('click', resetView);

const defaultSource = root.dataset.cloudSrc;
if (defaultSource) loadCloud(defaultSource, 'Yonsei Engineering Hall');
