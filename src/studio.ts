// The photo studio every 3D view shares: renderer, lights, reflections and clean-up.
import {
  ACESFilmicToneMapping, AmbientLight, CanvasTexture, DirectionalLight, Material, Mesh, PCFShadowMap, PerspectiveCamera,
  PMREMGenerator, Scene, SRGBColorSpace, Texture, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** A round soft spot, white fading out: shadows and pools of light. */
export function spot() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.55, "rgba(255,255,255,0.5)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export function makeStudio(host: HTMLElement, { fov = 30, shadows = true, preserve = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.debug.checkShaderErrors = !import.meta.env.PROD; // the check stalls the page
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement;
  host.appendChild(canvas);
  // Without this the canvas shows at its buffer size: far too big on Retina and other high-density screens.
  canvas.style.width = canvas.style.height = "100%";

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const ambient = new AmbientLight(0xffffff, 0.42);
  const sun = new DirectionalLight(0xfff2dc, 2.1);
  sun.position.set(7, 12, 8);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -12;
  sun.shadow.camera.right = sun.shadow.camera.top = 12;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  scene.add(ambient, sun);

  const camera = new PerspectiveCamera(fov, 1, 0.1, 90);
  let onSize = (_aspect: number) => {};
  const size = () => {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    onSize(camera.aspect);
    camera.updateProjectionMatrix();
  };
  const resize = new ResizeObserver(size);
  resize.observe(host);

  return {
    renderer,
    scene,
    camera,
    canvas,
    sun,
    ambient,
    /** `fit` runs now and on every resize. */
    fit(fit: (aspect: number) => void) {
      onSize = fit;
      size();
    },
    dispose() {
      resize.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material & { map?: Texture | null }) => {
          m.userData.map?.dispose();
          m.map?.dispose();
          m.dispose();
        });
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
