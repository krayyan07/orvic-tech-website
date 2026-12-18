import * as THREE from 'three';
import { FilmWaves, waveGlsl } from './screen-tunnel-waves';
import { BEAD_FRAGMENT, BEAD_VERTEX, BeadCloud, StirField } from './screen-tunnel-particles';

const radius = 5;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const range = (value: number, from: number, to: number) => clamp((value - from) / (to - from));

type Frame = {
  progress: number; velocity: number; seconds: number; now: number;
  x: number; y: number; pointerX: number; pointerY: number; over: boolean;
  spin: number; tilt: number; dragging: boolean;
};

function particleLogo(image: HTMLImageElement, count: number, tint: THREE.Color) {
  const sample = document.createElement('canvas');
  sample.width = 200;
  sample.height = Math.round(sample.width * image.naturalHeight / image.naturalWidth);
  const ctx = sample.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(image, 0, 0, sample.width, sample.height);
  const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data;
  const filled: number[] = [];
  for (let i = 0; i < sample.width * sample.height; i++) {
    const pixel = i * 4;
    if (pixels[pixel + 3] > 112) filled.push(i);
  }
  if (!filled.length) return;
  const home = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const depths = new Float32Array(count);
  let seed = 19;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const scale = 5.2 / sample.width;
  for (let index = 0; index < count; index++) {
    const cell = filled[Math.floor(random() * filled.length)];
    const offset = index * 3;
    home[offset] = (cell % sample.width + random() - sample.width / 2) * scale;
    home[offset + 1] = (sample.height / 2 - Math.floor(cell / sample.width) - random()) * scale;
    const brightness = pixels[cell * 4 + 1] / 255;
    const depth = (random() * 2 - 1) * Math.sqrt(brightness) * .42;
    home[offset + 2] = depth;
    depths[index] = depth;
    randoms[index] = random();
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * radius * .85;
    scatter[offset] = Math.cos(angle) * distance;
    scatter[offset + 1] = Math.sin(angle) * distance;
    scatter[offset + 2] = (random() - .2) * 9;
  }
  const cloud = new BeadCloud(home, scatter);
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(cloud.pos, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
  geometry.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uSize: { value: .046 }, uTint: { value: tint }, uScale: { value: 1 }, uForm: { value: 0 }, uDepthTone: { value: .6 },
      uTime: { value: 0 }, uDrift: { value: .045 }, uAlpha: { value: 0 },
    },
    vertexShader: BEAD_VERTEX,
    fragmentShader: BEAD_FRAGMENT,
    transparent: true, depthWrite: false,
  });
  const logo = new THREE.Points(geometry, material);
  logo.rotation.x = -Math.PI / 2;
  logo.frustumCulled = false;
  return { mesh: logo, cloud, positions };
}

export function createScreenTunnel(host: HTMLDivElement, images: string[]) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  const mobile = host.clientWidth < 768;
  const columns = mobile ? 9 : 12;
  const rowCount = mobile ? 12 : 15;
  const angle = 2 * Math.PI / columns;
  const panelWidth = radius * angle * .78;
  const panelHeight = panelWidth / 1.6;
  const step = panelHeight * 1.42;
  const floorY = -rowCount * step - .6;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x020206, 3, 26);
  const camera = new THREE.PerspectiveCamera(62, 1, .05, 80);
  const canvas = renderer.domElement;
  host.appendChild(canvas);
  renderer.setClearColor(0x020206);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const panels = new THREE.PlaneGeometry(panelWidth, panelHeight, 24, 12);
  const positions = panels.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const arc = positions.getX(i) / radius;
    positions.setX(i, Math.sin(arc) * radius);
    positions.setZ(i, radius * (1 - Math.cos(arc)));
  }
  panels.computeBoundingSphere();

  const mask = document.createElement('canvas');
  mask.width = 128;
  mask.height = 80;
  const shape = mask.getContext('2d')!;
  shape.fillStyle = 'black';
  shape.fillRect(0, 0, mask.width, mask.height);
  shape.fillStyle = 'white';
  shape.beginPath();
  shape.roundRect(1, 1, 126, 78, 5);
  shape.fill();
  const alphaMap = new THREE.CanvasTexture(mask);
  const textures = new THREE.LoadingManager();
  let loaded = false;
  let failed = false;
  textures.onLoad = () => { loaded = !failed; };
  textures.onError = () => {
    if (disposed) return;
    failed = true;
    host.dataset.fallback = '';
  };
  const loader = new THREE.TextureLoader(textures);
  const filmWaves = new FilmWaves();
  filmWaves.setScale({speed: 1.5, wavelength: .42, height: .08, reach: .22, drag: .012, spacing: .05, fullSpeed: 4.5});
  const waveUniforms = {uAspect: {value: 1}, ...filmWaves.uniforms};
  const materials = images.map(src => {
    const map = loader.load(src);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const material = new THREE.MeshBasicMaterial({ map, alphaMap, alphaTest: .5, color: 0xe6e6e6 });
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, waveUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float uAspect;\n${waveGlsl}`)
        .replace('#include <project_vertex>', `
          vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
          vec4 flatPosition = projectionMatrix * mvPosition;
          vec2 screen = flatPosition.xy / flatPosition.w * vec2(uAspect, 1.0);
          mvPosition.z += waveHeight(screen);
          vec4 clip = projectionMatrix * mvPosition;
          clip.xy += waveDrag(screen) * vec2(1.0 / uAspect, 1.0) * clip.w;
          gl_Position = clip;
        `);
    };
    return material;
  });

  const rings: THREE.Group[] = [];
  let seed = 7;
  const imageOrder: number[][] = [];
  for (let row = 0; row < rowCount; row++) {
    const ring = new THREE.Group();
    ring.position.y = -row * step - panelHeight / 2;
    const rowImages: number[] = [];
    for (let column = 0; column < columns; column++) {
      const above = imageOrder[row - 1];
      const adjacent = (column + (row % 2 ? 1 : -1) + columns) % columns;
      const candidates = materials.map((_, index) => index).filter(index =>
        index !== rowImages[column - 1] && index !== above?.[column] && index !== above?.[adjacent] &&
        (column < columns - 1 || index !== rowImages[0]));
      seed = seed * 16807 % 2147483647;
      const image = candidates[Math.floor(seed / 2147483647 * candidates.length)] ?? 0;
      rowImages.push(image);
      const screen = new THREE.Mesh(panels, materials[image]);
      const theta = (column + (row % 2) / 2) * angle;
      screen.position.set(Math.cos(theta) * radius, 0, Math.sin(theta) * radius);
      screen.lookAt(0, 0, 0);
      ring.add(screen);
    }
    imageOrder.push(rowImages);
    rings.push(ring);
    scene.add(ring);
  }

  const floor = new THREE.Group();
  floor.position.y = floorY;
  floor.rotation.x = -Math.PI / 2;
  const accent = getComputedStyle(host).getPropertyValue('--accent').trim();
  const floorAccent = new THREE.Color(accent).multiplyScalar(.20);
  const floorRings = Array.from({ length: 7 }, (_, index) => {
    const r = 1.1 + index * .48;
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + .013, 72),
      new THREE.MeshBasicMaterial({ color: index === 4 ? floorAccent : 0x181a18, fog: false }));
    floor.add(ring);
    return ring;
  });
  scene.add(floor);

  let disposed = false;
  let logo: ReturnType<typeof particleLogo>;
  const stir = new StirField();
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const direction = new THREE.Vector3();
  const hit = new THREE.Vector3();
  const logoPivot = new THREE.Group();
  logoPivot.position.y = floorY + 1.6;
  scene.add(logoPivot);
  new THREE.ImageLoader().load('/assets/orvic-lime-mark.svg', image => {
    if (disposed) return;
    const tint = new THREE.Color().setStyle(accent, THREE.LinearSRGBColorSpace);
    logo = particleLogo(image, mobile ? 10000 : 18000, tint);
    if (!logo) return;
    logoPivot.add(logo.mesh);
    host.dataset.logo = '';
  });

  let width = 0;
  let height = 0;
  let rotation = 0;
  let lost = false;
  const markLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    delete host.dataset.rendering;
  };
  const restore = () => { lost = false; };
  canvas.addEventListener('webglcontextlost', markLost);
  canvas.addEventListener('webglcontextrestored', restore);

  function draw({ progress, velocity, seconds, now, x, y, pointerX, pointerY, over, spin, tilt, dragging }: Frame) {
    if (!loaded || lost) return false;
    if (host.clientWidth !== width || host.clientHeight !== height) {
      width = host.clientWidth;
      height = host.clientHeight;
      if (!width || !height) return false;
      renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      waveUniforms.uAspect.value = camera.aspect;
      camera.updateProjectionMatrix();
    }
    const travel = range(progress, .02, .82);
    const eased = travel < .5 ? 4 * travel ** 3 : 1 - (-2 * travel + 2) ** 3 / 2;
    const dive = travel * .7 + eased * .3;
    const plunge = range(progress, .82, 1) ** 2;
    const cameraY = THREE.MathUtils.lerp(3.2, floorY + 8.5, dive) - plunge * 5.6;
    const roll = dive * .9 + plunge * .6 + velocity * .08 + spin * .0015;
    rotation += seconds * (.04 + velocity * .55);
    rings.forEach((ring, index) => {
      const direction = index % 2 ? -1 : 1;
      ring.rotation.y = (rotation + spin * .004) * direction * (.6 + index / rowCount * .8);
    });
    camera.position.set(x * .35, cameraY, y * .35);
    camera.up.set(Math.sin(roll), 0, -Math.cos(roll));
    camera.lookAt(x * .9, cameraY - 10, y * .9);
    let overLogo = false;
    if (logo) {
      logoPivot.rotation.y = -roll + spin * .0035;
      logo.mesh.rotation.x = -Math.PI / 2 + Math.sin(now / 2600) * .22 + tilt * .004;
      const uniforms = logo.mesh.material.uniforms;
      const form = THREE.MathUtils.smoothstep(progress, .42, .74);
      uniforms.uForm.value = form;
      uniforms.uAlpha.value = THREE.MathUtils.smoothstep(progress, .2, .42);
      uniforms.uScale.value = height * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      uniforms.uTime.value = now / 1000;
      logo.mesh.visible = uniforms.uAlpha.value > 0;
      if (logo.mesh.visible) {
        camera.updateMatrixWorld();
        logo.mesh.updateWorldMatrix(true, false);
        if (over && form > .6) {
          pointer.set(pointerX, -pointerY);
          ray.setFromCamera(pointer, camera);
          plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(direction).negate(), logoPivot.position);
          overLogo = !!ray.ray.intersectPlane(plane, hit) && hit.distanceToSquared(logoPivot.position) < (radius * .55) ** 2;
        }
        const source = overLogo && !dragging ? {u: (pointerX + 1) / 2, v: (1 - pointerY) / 2} : null;
        stir.update(seconds, source, camera.aspect);
        const viewHeight = 2 * camera.position.distanceTo(logoPivot.position) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        if (logo.cloud.step(seconds, now, stir, logo.mesh, camera, {x: viewHeight * camera.aspect, y: viewHeight}, form)) {
          logo.positions.needsUpdate = true;
        }
      }
    }
    const overWalls = over && !overLogo && !dragging;
    filmWaves.update(now, pointerX * camera.aspect, -pointerY, overWalls);
    const interaction = dragging ? 'dragging' : overLogo ? 'particles' : overWalls ? 'screens' : '';
    if (host.dataset.interaction !== interaction) host.dataset.interaction = interaction;
    renderer.render(scene, camera);
    host.dataset.rendering = '';
    return true;
  }

  return { draw, dispose() {
    disposed = true;
    panels.dispose();
    alphaMap.dispose();
    materials.forEach(material => { material.map?.dispose(); material.dispose(); });
    floorRings.forEach(ring => { ring.geometry.dispose(); ring.material.dispose(); });
    logo?.mesh.geometry.dispose();
    logo?.mesh.material.dispose();
    canvas.removeEventListener('webglcontextlost', markLost);
    canvas.removeEventListener('webglcontextrestored', restore);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    delete host.dataset.rendering;
    delete host.dataset.logo;
    delete host.dataset.interaction;
  } };
}
