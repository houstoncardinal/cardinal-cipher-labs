// AI & Automation hero: a living neural sphere. Nodes on a sphere, linked to their neighbors, with
// signal pulses sweeping across the network and a drifting halo of data particles.
import { setup, THREE } from "./base";
import type { SceneModule } from "../Scene3D";

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  attribute float aSeed;
  varying float vGlow;
  varying float vY;
  void main() {
    vec3 p = position;
    float wave = sin(dot(normalize(p), normalize(vec3(sin(uTime*0.3), 0.6, cos(uTime*0.3)))) * 9.0 - uTime * 2.4);
    vGlow = smoothstep(0.82, 1.0, wave) + 0.18 * sin(uTime * 2.0 + aSeed * 40.0) * 0.5 + 0.1;
    vY = p.y;
    vec4 mv = modelViewMatrix * vec4(p * (1.0 + vGlow * 0.03), 1.0);
    gl_PointSize = uSize * (1.0 + vGlow * 1.6) * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  varying float vGlow;
  varying float vY;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    vec3 violet = vec3(0.43, 0.16, 0.85);
    vec3 cyan = vec3(0.03, 0.57, 0.70);
    vec3 col = mix(violet, cyan, smoothstep(-2.2, 2.2, vY));
    col = mix(col, vec3(0.93, 0.29, 0.6), clamp(vGlow - 0.5, 0.0, 1.0) * 0.5);
    gl_FragColor = vec4(col, a * (0.45 + vGlow * 0.8));
  }
`;

export const mount: SceneModule["mount"] = (host, { mobile }) => {
  const group = new THREE.Group();
  const { scene, camera, handle } = setup(host, {
    mobile,
    fov: 40,
    frame: (t, dt, ptr) => {
      group.rotation.y += dt * 0.12;
      group.rotation.x = -ptr.y * 0.25 + Math.sin(t * 0.2) * 0.08;
      group.rotation.z = ptr.x * 0.12;
      halo.rotation.y -= dt * 0.04;
      halo.rotation.x += dt * 0.01;
      ring1.rotation.z += dt * 0.15;
      ring2.rotation.z -= dt * 0.1;
      mat.uniforms.uTime.value = t;
      lineMat.opacity = 0.14 + Math.sin(t * 0.8) * 0.04;
    },
  });
  camera.position.set(0, 0, 8.2);
  scene.add(group);

  // Nodes (Fibonacci sphere with a little jitter)
  const n = mobile ? 650 : 1300;
  const R = 2.25;
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = Math.PI * (3 - Math.sqrt(5)) * i;
    const j = 1 + (Math.random() - 0.5) * 0.08;
    const v = new THREE.Vector3(Math.cos(th) * r * R * j, y * R * j, Math.sin(th) * r * R * j);
    pts.push(v);
    pos.set([v.x, v.y, v.z], i * 3);
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms: { uTime: { value: 0 }, uSize: { value: mobile ? 5 : 6 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  group.add(new THREE.Points(geo, mat));

  // Links to nearby nodes
  const seg: number[] = [];
  const maxD = R * (mobile ? 0.2 : 0.15);
  for (let i = 0; i < n; i++) {
    let links = 0;
    for (let k = i + 1; k < n && links < 3; k++) {
      if (pts[i].distanceTo(pts[k]) < maxD) {
        seg.push(pts[i].x, pts[i].y, pts[i].z, pts[k].x, pts[k].y, pts[k].z);
        links++;
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x6d28d9, transparent: true, opacity: 0.16, depthWrite: false });
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  // Orbit rings
  const ringMat = new THREE.LineBasicMaterial({ color: 0x0891b2, transparent: true, opacity: 0.3 });
  const ringGeo = (r: number) => new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, r, r).getPoints(160).map((p) => new THREE.Vector3(p.x, p.y, 0)));
  const ring1 = new THREE.LineLoop(ringGeo(3.1), ringMat);
  ring1.rotation.x = 1.2;
  const ring2 = new THREE.LineLoop(ringGeo(3.5), ringMat.clone());
  (ring2.material as THREE.LineBasicMaterial).opacity = 0.12;
  ring2.rotation.set(0.5, 0.9, 0);
  group.add(ring1, ring2);

  // Halo of drifting data particles
  const hn = mobile ? 300 : 700;
  const hp = new Float32Array(hn * 3);
  for (let i = 0; i < hn; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(3 + Math.random() * 3);
    hp.set([v.x, v.y, v.z], i * 3);
  }
  const hGeo = new THREE.BufferGeometry();
  hGeo.setAttribute("position", new THREE.BufferAttribute(hp, 3));
  const halo = new THREE.Points(hGeo, new THREE.PointsMaterial({ color: 0x7c3aed, size: 0.028, transparent: true, opacity: 0.45, depthWrite: false }));
  scene.add(halo);

  return handle;
};
