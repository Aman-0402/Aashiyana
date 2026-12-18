import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping, AmbientLight, DirectionalLight, Group, Material, Mesh, PMREMGenerator, PerspectiveCamera,
  PointLight, SRGBColorSpace, Scene, WebGLRenderer,
  BoxGeometry, ConeGeometry, CylinderGeometry, MeshStandardMaterial,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const ACCENT = 0xe9a36b;

const box = (w: number, h: number, d: number, mat: MeshStandardMaterial, x: number, y: number, z: number) => {
  const m = new Mesh(new BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
};

/** A small house on a lawn that turns slowly. */
function build() {
  const wall = new MeshStandardMaterial({ color: 0xf1e6d0, roughness: 0.7 });
  const roofMat = new MeshStandardMaterial({ color: 0xb4562f, roughness: 0.6 });
  const trim = new MeshStandardMaterial({ color: 0x14432f, roughness: 0.5 });
  const lawn = new MeshStandardMaterial({ color: 0x2f6b4f, roughness: 0.9 });
  const glow = new MeshStandardMaterial({ color: 0xffe2a1, emissive: 0xffc66b, emissiveIntensity: 0.9, roughness: 0.3 });
  const leaf = new MeshStandardMaterial({ color: 0x2f6b4f, roughness: 0.8 });
  const bark = new MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.9 });

  const house = new Group();
  house.add(box(2.6, 1.5, 2.2, wall, 0, 0.75, 0));
  // A three-sided prism: apex up, running front to back. Scaling the local z axis flattens the pitch.
  const roof = new Mesh(new CylinderGeometry(1.75, 1.75, 2.6, 3), roofMat);
  roof.rotation.x = -Math.PI / 2;
  roof.scale.set(1, 1, 0.45);
  roof.position.set(0, 1.5 + 0.39, 0);
  house.add(roof);
  house.add(box(0.5, 1.0, 0.1, trim, 0, 0.5, 1.12));
  house.add(box(0.5, 0.5, 0.1, glow, -0.85, 0.9, 1.12), box(0.5, 0.5, 0.1, glow, 0.85, 0.9, 1.12));
  house.add(box(0.35, 0.9, 0.35, wall, 0.8, 2.3, -0.3));
  const base = new Mesh(new CylinderGeometry(3.1, 3.2, 0.3, 64), lawn);
  base.position.y = -0.15;
  house.add(base);
  for (const [x, z, s] of [[-2.1, 0.8, 1], [2.0, -0.9, 0.8]] as const) {
    const trunk = new Mesh(new CylinderGeometry(0.08 * s, 0.1 * s, 0.6 * s, 12), bark);
    trunk.position.set(x, 0.3 * s, z);
    const crown = new Mesh(new ConeGeometry(0.5 * s, 1.3 * s, 16), leaf);
    crown.position.set(x, 1.1 * s, z);
    house.add(trunk, crown);
  }
  house.position.y = -0.5;
  house.scale.setScalar(0.78);
  house.rotation.x = 0.25;
  const group = new Group();
  group.add(house);
  const tick = (t: number, px: number, py: number) => {
    house.rotation.y = -0.6 + t * 0.35 + px * 0.25;
    house.rotation.x = 0.25 + py * 0.1;
    house.position.y = -0.5 + Math.sin(t * 1.1) * 0.08;
  };
  return { group, tick };
}

/** A little house that turns slowly and leans towards the pointer. Drawing stops off screen and in hidden tabs. */
export default function Hero3D() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new AmbientLight(0xffffff, 0.45));
    const key = new DirectionalLight(0xffffff, 2.6);
    key.position.set(3, 4, 5);
    scene.add(key);
    const accent = new PointLight(ACCENT, 60, 16);
    accent.position.set(-3.5, -1, 3);
    scene.add(accent);

    const { group, tick } = build();
    scene.add(group);

    const camera = new PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0.4, 11);

    const size = () => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    size();
    const resize = new ResizeObserver(size);
    resize.observe(host);

    let px = 0;
    let py = 0;
    const move = (e: PointerEvent) => {
      px = (e.clientX / innerWidth - 0.5) * 2;
      py = (e.clientY / innerHeight - 0.5) * 2;
    };
    addEventListener("pointermove", move, { passive: true });

    let onScreen = true;
    const seen = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    seen.observe(host);

    let frame = 0;
    let turn = 0;
    let last = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!onScreen || document.hidden) {
        last = now;
        return;
      }
      turn += (now - last) / 1000;
      last = now;
      tick(turn, px, py);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      resize.disconnect();
      seen.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material) => m.dispose());
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={box} className="pointer-events-none absolute inset-y-0 right-0 hidden w-[40%] md:block" aria-hidden />;
}
