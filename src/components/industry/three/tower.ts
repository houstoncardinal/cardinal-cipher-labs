// Construction hero: a blueprint wireframe tower that rises floor by floor while a tower crane
// slews overhead, on a survey grid. Loops: build, hold, fade, rebuild.
import { setup, THREE } from "./base";
import type { SceneModule } from "../Scene3D";

const BLUE = 0x1e3a8a;
const YELLOW = 0xd99b06;

function boxEdges(w: number, h: number, d: number, mat: THREE.LineBasicMaterial) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), mat);
}

export const mount: SceneModule["mount"] = (host, { mobile }) => {
  const FLOORS = 11;
  const FH = 0.42;
  const W = 3.2;
  const D = 2.2;
  const floors: THREE.Group[] = [];
  const floorMats: THREE.LineBasicMaterial[] = [];
  const world = new THREE.Group();
  const jib = new THREE.Group();
  const hook = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -2.4, 0)]), new THREE.LineBasicMaterial({ color: 0x1e3a8a, transparent: true, opacity: 0.6 }));

  const { scene, camera, handle } = setup(host, {
    mobile,
    fov: 40,
    frame: (t, _dt, ptr) => {
      const cycle = 16;
      const c = t % cycle;
      const build = Math.min(1, c / 9);
      const fade = c > 13 ? 1 - (c - 13) / 3 : 1;
      floors.forEach((f, i) => {
        const start = i / FLOORS;
        const k = THREE.MathUtils.clamp((build - start) * FLOORS, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        f.position.y = i * FH + FH / 2 - (1 - e) * 0.6;
        f.scale.setScalar(0.001 + e * 0.999);
        floorMats[i].opacity = e * 0.9 * fade;
      });
      jib.rotation.y = Math.sin(t * 0.25) * 1.1 + 0.4;
      hook.scale.y = 0.6 + 0.4 * Math.sin(t * 0.6);
      const a = t * 0.07 + ptr.x * 0.3;
      camera.position.set(Math.sin(a) * 15.5, 7 - ptr.y * 1.2, Math.cos(a) * 15.5);
      camera.lookAt(0.6, 3.3, 0);
    },
  });
  scene.add(world);
  scene.fog = new THREE.Fog(0xf4f7fd, 16, 36);

  // Survey grid + site boundary
  const grid = new THREE.GridHelper(40, 40, 0x93c5fd, 0xc7d7f5);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.7;
  world.add(grid);
  const lot = boxEdges(7, 0.01, 5.6, new THREE.LineBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.6 }));
  world.add(lot);

  // Floors: slab outline, columns, window mullions
  for (let i = 0; i < FLOORS; i++) {
    const m = new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0 });
    floorMats.push(m);
    const g = new THREE.Group();
    g.add(boxEdges(W, FH, D, m));
    const segs: number[] = [];
    const cols = 6;
    for (let k = 1; k < cols; k++) {
      const x = -W / 2 + (W / cols) * k;
      segs.push(x, -FH / 2, D / 2, x, FH / 2, D / 2, x, -FH / 2, -D / 2, x, FH / 2, -D / 2);
    }
    for (let k = 1; k < 4; k++) {
      const z = -D / 2 + (D / 4) * k;
      segs.push(W / 2, -FH / 2, z, W / 2, FH / 2, z, -W / 2, -FH / 2, z, -W / 2, FH / 2, z);
    }
    const mull = new THREE.BufferGeometry();
    mull.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
    g.add(new THREE.LineSegments(mull, m));
    world.add(g);
    floors.push(g);
  }

  // Tower crane
  const craneMat = new THREE.LineBasicMaterial({ color: YELLOW });
  const MAST = FLOORS * FH + 2.2;
  const mast = boxEdges(0.28, MAST, 0.28, craneMat);
  mast.position.set(W / 2 + 1, MAST / 2, -0.4);
  world.add(mast);
  // lattice
  const lat: number[] = [];
  for (let y = 0; y < MAST; y += 0.35) lat.push(-0.14, y, 0.14, 0.14, y + 0.35, 0.14, 0.14, y, -0.14, -0.14, y + 0.35, -0.14);
  const latG = new THREE.BufferGeometry();
  latG.setAttribute("position", new THREE.Float32BufferAttribute(lat, 3));
  const lattice = new THREE.LineSegments(latG, new THREE.LineBasicMaterial({ color: YELLOW, transparent: true, opacity: 0.55 }));
  lattice.position.set(W / 2 + 1, 0, -0.4);
  world.add(lattice);
  jib.position.set(W / 2 + 1, MAST, -0.4);
  const arm = boxEdges(6.5, 0.22, 0.22, craneMat);
  arm.position.x = -1.9;
  const counter = boxEdges(0.6, 0.35, 0.4, craneMat);
  counter.position.x = 1.4;
  const peak = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4.8, 0.1, 0), new THREE.Vector3(0, 1.1, 0), new THREE.Vector3(1.5, 0.1, 0)]), craneMat);
  hook.position.x = -3.4;
  jib.add(arm, counter, peak, hook);
  world.add(jib);

  return handle;
};
