import * as THREE from 'three';
import { FilmWaves, waveGlsl } from './screen-tunnel-waves';

const width = 4.8;
const height = 3;
export type ReelPose = { x: number; y: number; z: number; pitch: number; yaw: number; roll: number; scale: number };

export function createProductReel(host: HTMLElement, images: string[]) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
  camera.position.z = 10;
  const scene = new THREE.Scene();
  const geometry = new THREE.PlaneGeometry(width, height, 48, 30);
  const waves = new FilmWaves();
  waves.setScale({speed: 1.5, wavelength: .42, height: .08, reach: .22, drag: .009, spacing: .05, fullSpeed: 4.5});
  const aspect = { value: 1 };
  const time = { value: 0 };
  const motion = { value: 0 };
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2(9, 9);
  const loader = new THREE.TextureLoader();
  let disposed = false;
  let loadedCount = 0;
  let shaderFailed = false;
  renderer.debug.onShaderError = () => { shaderFailed = true; };
  const screens = images.map(src => {
    const imageSize = new THREE.Vector2(.96, .96);
    const texture = loader.load(src, ({ image }) => {
      if (disposed) return;
      const ratio = (image.width / image.height) / (width / height);
      imageSize.set(.96 * Math.min(1, ratio), .96 * Math.min(1, 1 / ratio));
      loadedCount++;
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...waves.uniforms, aspect, time, motion, imageMap: {value: texture}, imageSize: {value: imageSize}, opacity: {value: 1} },
      vertexShader: `
        uniform float aspect, time, motion;
        varying vec2 imageUv;
        ${waveGlsl}
        void main() {
          imageUv = uv;
          vec3 p = position;
          p.z += (0.45 + motion) * (p.x * p.x * 0.085 + p.y * p.y * 0.04);
          p.z += sin(p.x * 1.6 + time * 3.0) * motion * 0.25;
          vec4 view = modelViewMatrix * vec4(p, 1.0);
          vec4 projected = projectionMatrix * view;
          vec2 screen = projected.xy / projected.w * vec2(aspect, 1.0);
          float facing = clamp(normalize(normalMatrix * vec3(0.0, 0.0, 1.0)).z, 0.0, 1.0);
          view.z += waveHeight(screen) * facing;
          gl_Position = projectionMatrix * view;
          gl_Position.xy += waveDrag(screen) * vec2(1.0 / aspect, 1.0) * gl_Position.w * facing;
        }
      `,
      fragmentShader: `
        uniform sampler2D imageMap;
        uniform vec2 imageSize;
        uniform float opacity;
        varying vec2 imageUv;
        void main() {
          vec2 edge = abs(imageUv - 0.5) * vec2(4.8, 3.0) - vec2(2.32, 1.42);
          float distance = length(max(edge, 0.0)) + min(max(edge.x, edge.y), 0.0) - 0.08;
          float mask = 1.0 - smoothstep(-0.01, 0.01, distance);
          vec2 photoUv = (imageUv - 0.5) / imageSize + 0.5;
          vec2 edgeDistance = 0.5 - abs(photoUv - 0.5);
          vec2 insideEdge = smoothstep(vec2(0.0), fwidth(photoUv), edgeDistance);
          float inside = insideEdge.x * insideEdge.y;
          vec3 color = mix(vec3(0.006), texture2D(imageMap, photoUv).rgb, inside);
          gl_FragColor = vec4(color, mask * opacity);
          #include <colorspace_fragment>
        }
      `,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    return { mesh, material, texture };
  });

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    aspect.value = camera.aspect = w / h;
    // Supersample the dashboards while keeping the full-screen canvas within a pixel budget.
    const pixelBudget = Math.sqrt(4_000_000 / (w * h));
    renderer.setPixelRatio(Math.max(1, Math.min(Math.max(1.4, devicePixelRatio), 2, pixelBudget)));
    renderer.setSize(w, h, false);
    camera.updateProjectionMatrix();
  }

  function move(event: PointerEvent) {
    const rect = host.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
  }
  const leave = () => pointer.set(9, 9);
  const onLost = (event: Event) => {
    event.preventDefault();
    delete host.dataset.webgl;
  };
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', leave);
  canvas.addEventListener('webglcontextlost', onLost);
  resize();

  return {
    resize,
    draw(poses: ReelPose[], current: number, speed: number, now: number) {
      if (shaderFailed || renderer.getContext().isContextLost() || loadedCount !== screens.length) return;
      time.value = now / 1000;
      motion.value = Math.min(speed, 2) * .08;
      screens.forEach(({mesh, material}, index) => {
        const pose = poses[index];
        const distance = Math.abs(index - current);
        mesh.visible = distance < 2.2;
        mesh.position.set(pose.x, pose.y, pose.z);
        mesh.rotation.set(pose.pitch, pose.yaw, pose.roll);
        mesh.scale.setScalar(pose.scale);
        mesh.renderOrder = 100 - Math.round(distance * 10);
        material.uniforms.opacity.value = Math.min(1, 2.2 - distance);
      });
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      ray.setFromCamera(pointer, camera);
      const hit = Math.abs(pointer.x) <= 1 && ray.intersectObject(screens[Math.round(current)].mesh).length > 0;
      waves.update(now, pointer.x * aspect.value, pointer.y, hit);
      renderer.render(scene, camera);
      if (!shaderFailed) host.dataset.webgl = '';
    },
    dispose() {
      disposed = true;
      delete host.dataset.webgl;
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', onLost);
      for (const {texture, material} of screens) {
        texture.dispose();
        material.dispose();
      }
      geometry.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
