// Financial services hero: a slow, rolling brass wireframe terrain (markets, abstracted) with a
// single bright trend line drawn across it. Decorative only: no data, no numbers.
import { setup, THREE } from "./base";
import type { SceneModule } from "../Scene3D";

export const mount: SceneModule["mount"] = (host, { mobile }) => {
  const SX = mobile ? 70 : 120;
  const SY = mobile ? 40 : 70;
  const geo = new THREE.PlaneGeometry(34, 20, SX, SY);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const base = Float32Array.from(pos.array as Float32Array);
  const height = (x: number, z: number, t: number) =>
    Math.sin(x * 0.35 + t * 0.4) * 0.55 + Math.cos(z * 0.5 - t * 0.3) * 0.45 + Math.sin((x + z) * 0.18 + t * 0.2) * 0.8 + x * 0.05;

  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xa8821a, wireframe: true, transparent: true, opacity: 0.3 }));
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x8a6a10, size: 0.035, transparent: true, opacity: 0.55 }));

  const N = 160;
  const lineGeo = new THREE.BufferGeometry();
  const lp = new Float32Array(N * 3);
  lineGeo.setAttribute("position", new THREE.BufferAttribute(lp, 3));
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x0f5132 }));

  const { scene, camera, handle } = setup(host, {
    mobile,
    fov: 42,
    frame: (t, _dt, ptr) => {
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        const z = base[i * 3 + 2];
        pos.setY(i, height(x, z, t));
      }
      pos.needsUpdate = true;
      const draw = Math.min(1, (t % 14) / 6);
      lineGeo.setDrawRange(0, Math.max(2, Math.floor(N * draw)));
      for (let i = 0; i < N; i++) {
        const x = -15 + (i / (N - 1)) * 30;
        const z = Math.sin(i * 0.05) * 1.2 - 1;
        lp.set([x, height(x, z, t) + 0.35 + i * 0.012, z], i * 3);
      }
      lineGeo.attributes.position.needsUpdate = true;
      camera.position.set(ptr.x * 1.5, 4.2 - ptr.y * 0.8, 13);
      camera.lookAt(0, 0.6, -2);
    },
  });
  scene.fog = new THREE.Fog(0xffffff, 8, 30);
  scene.add(mesh, dots, line);
  return handle;
};
