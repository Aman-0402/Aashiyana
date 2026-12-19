// The opening scene: a house builds itself, the roof settles, the lamps come on.
import { ExtrudeGeometry, Group, PointLight, Shape } from "three";
import { add, box, cyl, mat, tree } from "./kit";
import { makeStudio } from "./studio";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** 0 to 1 between two moments, with a small overshoot at the end. */
const pop = (t: number, a: number, b: number) => {
  const v = clamp((t - a) / (b - a)) - 1;
  return 1 + v * v * (2.6 * v + 1.6);
};

export function startLoader(host: HTMLElement) {
  const studio = makeStudio(host, { fov: 30 });
  const { renderer, scene, camera, sun, ambient } = studio;
  const house = new Group();
  scene.add(house);

  const grass = mat(0x5f9457);
  const wall = mat(0xf6ecd8);
  const clay = mat(0xc0673f, { roughness: 0.6 });
  const wood = mat(0x6b4226);
  const white = mat(0xfbfaf6);
  const glass = mat(0x3d5a72, { roughness: 0.15, metalness: 0.4, emissive: 0xffc46b, emissiveIntensity: 0 });
  const leaf = mat(0x3f8a54, { flatShading: true });

  /** A part that drops or grows in at its own moment. */
  const parts: { g: Group; at: number; drop: number }[] = [];
  const part = (at: number, drop = 0) => {
    const g = new Group();
    house.add(g);
    parts.push({ g, at, drop });
    return g;
  };
  const ground = part(0);
  cyl(ground, 4.3, 4, 0.5, grass, 0, -0.26, 0, 48);
  box(ground, 0.8, 0.03, 2.2, mat(0xd9d2c3), 0, 0.01, 2.6);
  const walls = part(0.45);
  box(walls, 3.6, 1.7, 2.6, wall, 0, 0.85, 0);
  const roof = part(1.35, 5);
  const shape = new Shape();
  shape.moveTo(-2.05, 0);
  shape.lineTo(0, 1.35);
  shape.lineTo(2.05, 0);
  shape.closePath();
  const geo = new ExtrudeGeometry(shape, { depth: 2.95, bevelEnabled: false });
  geo.translate(0, 0, -1.475);
  add(roof, geo, clay, 0, 1.7, 0);
  box(part(1.9, 3), 0.36, 0.9, 0.36, clay, 1.1, 2.55, -0.6);
  const door = part(2.0);
  box(door, 0.74, 1.14, 0.08, white, 0, 0.57, 1.31);
  box(door, 0.6, 1.05, 0.1, wood, 0, 0.53, 1.32);
  [-1.15, 1.15].forEach((x, i) => {
    const w = part(2.15 + i * 0.12);
    box(w, 0.82, 0.72, 0.07, white, x, 0.95, 1.31);
    box(w, 0.68, 0.58, 0.1, glass, x, 0.95, 1.32);
    box(w, 0.04, 0.58, 0.12, white, x, 0.95, 1.33);
  });
  ([[-2.7, 1.2, 1.3], [2.8, 0.4, 1.6], [-2.4, -1.6, 1.1], [2.2, -1.9, 1.2]] as const).forEach(([x, z, s], i) => tree(part(2.3 + i * 0.1), x, z, s, leaf, wood));
  for (let i = 0; i < 9; i++) box(part(2.45 + i * 0.035), 0.09, 0.42, 0.09, white, -3.2 + i * 0.8, 0.21, 3.25 - Math.abs(i - 4) * 0.22);

  const glow = new PointLight(0xffb45c, 0, 7);
  glow.position.set(0, 1.1, 2.1);
  house.add(glow);

  let distance = 17;
  studio.fit((aspect) => {
    distance = Math.max(16.5, 4.9 / (Math.tan((15 * Math.PI) / 180) * aspect));
  });

  let frame = 0;
  const t0 = performance.now();
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const t = (now - t0) / 1000;
    for (const p of parts) {
      const k = pop(t, p.at, p.at + 0.55);
      p.g.visible = t >= p.at;
      if (p.drop) p.g.position.y = (1 - k) * p.drop;
      else p.g.scale.set(1, Math.max(0.001, k), 1);
    }
    // Evening falls and the house lights up.
    const night = clamp((t - 2.7) / 0.8);
    sun.intensity = 2.1 - night * 1.5;
    ambient.intensity = 0.42 - night * 0.1;
    scene.environmentIntensity = 0.5 - night * 0.34;
    glass.emissiveIntensity = night * 1.8;
    glow.intensity = night * 5;
    house.rotation.y = -0.75 + Math.min(1, t / 3.4) * 0.75;
    const push = clamp((t - 3.3) / 1.3);
    camera.position.set(0, 5.6 - push * 2, distance - push * push * 4);
    camera.lookAt(0, 0.9, 0);
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(frame);
    studio.dispose();
  };
}
