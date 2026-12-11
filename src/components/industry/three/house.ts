// Real estate hero: a modern home at dusk, as a real-time architectural model. Stone volumes with a
// cantilevered upper floor, warm glazing lit from inside, a glowing pool, landscaping and soft
// shadows, on a slow cinematic orbit that follows the pointer.
import { setup, THREE } from "./base";
import type { SceneModule } from "../Scene3D";

export const mount: SceneModule["mount"] = (host, { mobile }) => {
  const glass: THREE.MeshStandardMaterial[] = [];
  const { scene, camera, renderer, handle } = setup(host, {
    mobile,
    fov: 32,
    frame: (t, _dt, ptr) => {
      const a = Math.sin(t * 0.08) * 0.32 + 0.55 + ptr.x * 0.12;
      camera.position.set(Math.sin(a) * 50, 12 - ptr.y * 1.8, Math.cos(a) * 50);
      camera.lookAt(-1, 3.2, 2);
      glass.forEach((g, k) => (g.emissiveIntensity = 0.22 + Math.sin(t * 0.7 + k * 1.7) * 0.03));
      pool.material.emissiveIntensity = 0.35 + Math.sin(t * 1.3) * 0.05;
    },
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.fog = new THREE.Fog(0xe6eef6, 50, 110);

  const stone = new THREE.MeshStandardMaterial({ color: 0xe9e2d4, roughness: 0.92 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x24231f, roughness: 0.7 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.8 });
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  const pane = (w: number, h: number, x: number, y: number, z: number, ry = 0) => {
    const m = new THREE.MeshStandardMaterial({ color: 0x6f8aa3, emissive: 0xffc98a, emissiveIntensity: 0.22, roughness: 0.08, metalness: 0.55 });
    glass.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z);
    p.rotation.y = ry;
    scene.add(p);
    for (let k = 1; k < Math.round(w / 1.6); k++) box(0.08, h, 0.08, dark, x - w / 2 + (w / Math.round(w / 1.6)) * k, y, z + 0.05);
  };

  // Ground and site
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0x7d9a5f, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  box(26, 0.3, 16, new THREE.MeshStandardMaterial({ color: 0xbdb4a4, roughness: 0.95 }), 0, 0.15, 1);

  // Ground floor volume + glazing
  box(15, 3.4, 8, stone, -1, 2, -1);
  pane(9, 2.6, 1.2, 1.75, 3.02);
  pane(3.2, 2.6, -6.2, 1.75, 3.02);
  // Upper floor, cantilevered
  box(11, 3.2, 7.4, stone, 2.5, 5.3, -0.4);
  pane(7.6, 2.3, 3.6, 5.2, 3.32);
  pane(5, 2.3, 8.02, 5.2, -0.4, Math.PI / 2);
  // Roof slabs and soffits
  box(16.4, 0.35, 9.2, dark, -1, 3.85, -0.6);
  box(12.4, 0.35, 8.8, dark, 2.5, 7.05, -0.4);
  // Side wing + chimney
  box(4, 4.6, 6, new THREE.MeshStandardMaterial({ color: 0x3b3833, roughness: 0.85 }), -9.5, 2.6, -2);
  box(1.4, 8.6, 1.4, stone, -5.4, 4.6, -3.6);

  // Deck and pool
  box(12, 0.25, 4.6, wood, 2, 0.42, 6.2);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x2aa7c9, emissive: 0x5fd3ec, emissiveIntensity: 0.35, roughness: 0.05, metalness: 0.3 }));
  pool.position.set(2, 0.36, 10.6);
  scene.add(pool);
  box(10, 0.3, 0.4, stone, 2, 0.45, 8.7);
  box(10, 0.3, 0.4, stone, 2, 0.45, 12.5);

  // Landscaping
  const leaf = new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 1 });
  const trunk = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 1 });
  [
    [-14, 4, 1.3],
    [-13, -6, 1],
    [13, 7, 1.1],
    [15, -4, 1.4],
    [-17, 9, 0.9],
    [18, 10, 1],
  ].forEach(([x, z, s]) => {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 2.4 * s), trunk);
    tr.position.set(x, 1.2 * s, z);
    tr.castShadow = true;
    scene.add(tr);
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9 * s, 0), leaf);
    f.position.set(x, 3.4 * s, z);
    f.castShadow = true;
    scene.add(f);
  });
  for (let k = 0; k < 7; k++) {
    const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), leaf);
    shrub.position.set(-6.5 + k * 2.2, 0.55, 3.9);
    scene.add(shrub);
  }

  // Light: dusk sky, low warm sun, interior glow, pool glow
  scene.add(new THREE.HemisphereLight(0xcfe3f7, 0x8a7a5c, 1.25));
  const sun = new THREE.DirectionalLight(0xfff2dc, 2.6);
  sun.position.set(-20, 30, 18);
  sun.castShadow = !mobile;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 20, bottom: -20, near: 1, far: 80 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  [
    [1, 2, 1, 0xffa95a],
    [3.6, 5.2, 1.6, 0xffb36b],
  ].forEach(([x, y, z, c]) => {
    const l = new THREE.PointLight(c, 6, 10, 2);
    l.position.set(x, y, z);
    scene.add(l);
  });
  const pl = new THREE.PointLight(0x47d1f0, 4, 8, 2);
  pl.position.set(2, 1.4, 10.6);
  scene.add(pl);

  camera.position.set(18, 8, 24);
  return handle;
};
