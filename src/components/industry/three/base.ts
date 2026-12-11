// Shared Three.js plumbing for the industry scenes: renderer, resize, pointer parallax and a
// pausable render loop.
import * as THREE from "three";
import type { SceneHandle } from "../Scene3D";

export function setup(host: HTMLDivElement, opts: { mobile: boolean; fov?: number; frame: (t: number, dt: number, pointer: THREE.Vector2) => void; camera?: THREE.PerspectiveCamera }) {
  const renderer = new THREE.WebGLRenderer({ antialias: !opts.mobile, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = opts.camera ?? new THREE.PerspectiveCamera(opts.fov ?? 45, 1, 0.1, 200);

  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  const onMove = (e: PointerEvent) => target.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  window.addEventListener("pointermove", onMove, { passive: true });

  let active = true;
  let raf = 0;
  let last = performance.now();
  let t = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!active) {
      last = now;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    pointer.lerp(target, 0.04);
    opts.frame(t, dt, pointer);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  const handle: SceneHandle = {
    setActive: (on) => (active = on),
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
  return { scene, camera, renderer, handle };
}

export { THREE };
