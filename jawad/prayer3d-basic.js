/* =========================================================
   🕌 شخصية ثلاثية الأبعاد للصلاة (three.js) — ولد بثوب أبيض وطاقية
   هيكل مفاصل بسيط + وضعيات بزوايا، وانتقال سلس بينها.
   الوجه باتجاه -X (القبلة يسار الشاشة). الدوران حول Z: موجب = للأمام للجذع، سالب = للأمام للأطراف.
   الاستخدام: Prayer3D.mount(el) ثم Prayer3D.pose('ruku')
   ========================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const C = { thobe: 0xF7F4EC, thobeShade: 0xE6E0D2, skin: 0xD9A27A, cap: 0xFFFFFF, hair: 0x2B1D14, mat: 0x2E8B6E, matEdge: 0xF2B43A, shoe: 0x5A4632 };

function capsule(r, len, color, rough = .85) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 16), new THREE.MeshStandardMaterial({ color, roughness: rough }));
  m.position.y = -len / 2; m.castShadow = true; return m;
}
function joint(parent, x, y, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

function buildBoy() {
  const root = new THREE.Group();                  // الحوض
  const hips = joint(root, 0, 0);
  // الجذع
  const spine = joint(hips, 0, 0);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .42, 8, 18), new THREE.MeshStandardMaterial({ color: C.thobe, roughness: .9 }));
  torso.position.y = .3; torso.scale.set(1, 1, .82); torso.castShadow = true; spine.add(torso);
  const neck = joint(spine, 0, .62);
  const head = joint(neck, 0, .02);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 20), new THREE.MeshStandardMaterial({ color: C.skin, roughness: .7 }));
  skull.position.y = .16; skull.castShadow = true; head.add(skull);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.176, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.3), new THREE.MeshStandardMaterial({ color: C.cap, roughness: .8 }));
  cap.position.y = .17; head.add(cap);
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x1A1A2E, roughness: .4 });
  for (const z of [-.06, .06]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), eyeM); e.position.set(-.155, .17, z); head.add(e); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), new THREE.MeshStandardMaterial({ color: 0xC98E66 })); nose.position.set(-.172, .13, 0); head.add(nose);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.04, .008, 6, 16, Math.PI), eyeM); smile.rotation.set(0, Math.PI / 2, Math.PI); smile.position.set(-.16, .085, 0); head.add(smile);
  // الذراعان
  const arms = [];
  for (const z of [-.24, .24]) {
    const sh = joint(spine, 0, .52, z);
    sh.add(capsule(.07, .26, C.thobe));
    const el = joint(sh, 0, -.33);
    el.add(capsule(.062, .22, C.thobe));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 12), new THREE.MeshStandardMaterial({ color: C.skin, roughness: .7 }));
    hand.position.y = -.32; hand.castShadow = true; el.add(hand);
    arms.push({ sh, el });
  }
  // الساقان (داخل الثوب الطويل)
  const legs = [];
  for (const z of [-.1, .1]) {
    const th = joint(hips, 0, -.02, z);
    th.add(capsule(.105, .34, C.thobe));
    const kn = joint(th, 0, -.44);
    kn.add(capsule(.09, .32, C.thobeShade));
    const ft = joint(kn, 0, -.44);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.24, .07, .1), new THREE.MeshStandardMaterial({ color: C.skin, roughness: .7 }));
    foot.position.set(-.06, -.02, 0); foot.castShadow = true; ft.add(foot);
    legs.push({ th, kn, ft });
  }
  return { root, hips, spine, neck, head, arms, legs };
}

/* الوضعيات: زوايا بالراديان. spine/head للأمام موجب؛ th/sh للأمام سالب؛ kn خلفي موجب؛ el ثني سالب */
const POSES = {
  stand:  { spine: 0,    head: .12, sh: -.15, el: -1.65, th: 0,     kn: 0,    ft: 0,    yaw: 0 },
  takbir: { spine: 0,    head: 0,   sh: -.55, el: -2.5,  th: 0,     kn: 0,    ft: 0,    yaw: 0, handsUp: 1 },
  rise:   { spine: 0,    head: 0,   sh: -.05, el: -.1,   th: 0,     kn: 0,    ft: 0,    yaw: 0 },
  ruku:   { spine: 1.5,  head: .05, sh: -.9,el: 0,     th: .05,   kn: 0,    ft: 0,    yaw: 0 },
  sujud:  { spine: 2.0,  head: .25, sh: -3.2, el: .15,   th: -.3,   kn: 1.87, ft: .1,  yaw: 0 },
  sit:    { spine: .08,  head: .1,  sh: -.45, el: -.9,   th: -1.5,  kn: 3.0,  ft: -1.2, yaw: 0 },
  sitR:   { spine: .08,  head: .1,  sh: -.45, el: -.9,   th: -1.5,  kn: 3.0,  ft: -1.2, yaw: -1.3 },
  sitL:   { spine: .08,  head: .1,  sh: -.45, el: -.9,   th: -1.5,  kn: 3.0,  ft: -1.2, yaw: 1.3 }
};

let R = null;
function apply(b, p) {
  b.spine.rotation.z = p.spine; b.head.rotation.z = p.head; b.head.rotation.y = p.yaw;
  b.arms.forEach((a, i) => { a.sh.rotation.z = p.sh; a.el.rotation.z = p.el; a.sh.rotation.x = (i ? -1 : 1) * (p.handsUp ? .25 : .12); });
  b.legs.forEach(l => { l.th.rotation.z = p.th; l.kn.rotation.z = p.kn; l.ft.rotation.z = p.ft; });
  // ضع أخفض نقطة على السجادة
  b.root.position.set(0, 0, 0); b.root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(b.root);
  const kn = new THREE.Vector3(); b.legs[0].kn.getWorldPosition(kn);
  // الأدنى: أخفض نقطة، أو الركبة (ناقص نصف قطرها) إن كانت أقرب للأرض — فلا تطفو الركبتان في السجود
  const floor = Math.max(box.min.y, Math.min(kn.y - .09, box.min.y + .12) );
  b.root.position.y = -Math.min(floor, kn.y - .09 < box.min.y + .2 ? kn.y - .09 : box.min.y); b.root.position.x = -(box.min.x + box.max.x) / 2 * .6;
}

export function mount(el) {
  if (R && R.el === el) return;
  if (R) R.dispose();
  const W = () => el.clientWidth || 320, H = () => el.clientHeight || 260;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.innerHTML = ''; el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, W() / H(), .1, 50);
  cam.position.set(1.0, 1.25, 4.4); cam.lookAt(-.25, .62, 0);
  scene.add(new THREE.HemisphereLight(0xFFF6E6, 0xC9B79A, 1.6));
  const sun = new THREE.DirectionalLight(0xFFFFFF, 2.2); sun.position.set(1.5, 4, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); scene.add(sun);
  // سجادة الصلاة
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.3, .03, 1.05), new THREE.MeshStandardMaterial({ color: C.mat, roughness: 1 }));
  rug.position.set(-.35, -.015, 0); rug.receiveShadow = true; scene.add(rug);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(2.36, .02, 1.11), new THREE.MeshStandardMaterial({ color: C.matEdge, roughness: 1 }));
  edge.position.set(-.35, -.03, 0); scene.add(edge);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(.28, .025, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: C.matEdge }));
  arch.rotation.x = -Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(-1.2, .005, 0); scene.add(arch);
  const boy = buildBoy(); scene.add(boy.root);
  let cur = { ...POSES.stand }, from = cur, to = cur, t0 = 0, D = 800;
  apply(boy, cur);
  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); });
  ro.observe(el);
  let raf = 0, alive = true;
  const loop = now => {
    if (!alive) return;
    if (from !== to) {
      let k = Math.min(1, (now - t0) / D); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      cur = {}; for (const j in to) cur[j] = (from[j] || 0) + ((to[j] || 0) - (from[j] || 0)) * e;
      if (k >= 1) from = to;
    }
    apply(boy, cur);
    const breathe = Math.sin(now / 900) * .006; boy.spine.scale.y = 1 + breathe;
    renderer.render(scene, cam); raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  R = { el, pose: name => { if (!POSES[name]) return; from = { ...cur }; to = POSES[name]; t0 = performance.now(); },
    snap: name => { cur = from = to = { ...POSES[name] }; },
    dispose: () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
}
export function pose(name) { if (R) R.pose(name); }
export function snap(name) { if (R) R.snap(name); }
if (!window.Prayer3D) window.Prayer3D = { mount, pose, snap };
window.dispatchEvent(new Event('prayer3d-ready'));
