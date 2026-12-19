// Dev only, not part of the build. Renders each listing from its 3D model: run `npm run dev`, then in the browser
// console `(await import("/src/stills.ts")).shoot()` returns [file name, webp data URL] pairs for public/photos/.
import { CanvasTexture, Color, Sprite, SRGBColorSpace } from "three";
import { makeBuilding } from "./buildings";
import { makeHome } from "./home3d";
import { box, mat } from "./kit";
import { makeStudio } from "./studio";
import { PLACE } from "./site";

function sky() {
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 600;
  const g = c.getContext("2d")!;
  const fade = g.createLinearGradient(0, 0, 0, 600);
  fade.addColorStop(0, "#bfe0ee");
  fade.addColorStop(1, "#eef5e6");
  g.fillStyle = fade;
  g.fillRect(0, 0, 800, 600);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export async function shoot() {
  await document.fonts.ready;
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:0;top:0;width:800px;height:600px;z-index:9999";
  document.body.append(host);
  const studio = makeStudio(host, { fov: 30, preserve: true });
  const { renderer, scene, camera, sun } = studio;
  renderer.setPixelRatio(1);
  studio.fit(() => {});
  sun.position.set(5, 10, 8);
  const shots: [string, string][] = [];
  const save = (name: string) => shots.push([name, renderer.domElement.toDataURL("image/webp", 0.85)]);

  scene.background = sky();
  const ground = box(scene, 40, 0.2, 40, mat(0x93bd77), 0, -0.11, 0, false);
  for (const listing of PLACE.listings) {
    const b = makeBuilding(listing);
    scene.add(b.group);
    const reach = Math.max(8.2, b.height * 2.5);
    camera.position.set(reach * 0.55, b.height * 0.5 + reach * 0.36, reach * 0.76);
    camera.lookAt(0, b.height * 0.38, 0);
    renderer.render(scene, camera);
    save(`look-${listing.id}`);
    scene.remove(b.group);
  }
  scene.remove(ground);

  scene.background = new Color(0xeaf0e6);
  for (const listing of PLACE.listings) {
    const { home, walls, high, labels, w, d } = makeHome(listing);
    high.visible = false;
    home.traverse((o) => o instanceof Sprite && (o.visible = listing.beds === 0));
    // Walls cut low, as in the walk-through's first view.
    for (const m of walls) {
      const tall = m.userData.door ? 2.05 : 2.7;
      m.scale.y = 1.15 / tall;
      m.position.y = 1.15 / 2;
    }
    labels.forEach((l) => (l.visible = false));
    scene.add(home);
    const reach = Math.hypot(w, d) * (listing.beds ? 1.62 : 1.7);
    camera.position.set(-reach * 0.2, reach * 0.82, reach * 0.54);
    camera.lookAt(0, -0.2, 0.2);
    renderer.render(scene, camera);
    save(`plan-${listing.id}`);
    scene.remove(home);
  }
  studio.dispose();
  host.remove();
  return shots;
}
