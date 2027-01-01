/* =========================================================
   🕌 شخصية الصلاة ثلاثية الأبعاد — نموذج بشري بهيكل عظمي (Xbot من أمثلة three.js، رخصة MIT)
   تُوجَّه العظام نحو اتجاهات الوضعية (القبلة = يسار الشاشة). إذا فشل التحميل تُستخدم الشخصية البسيطة.
   ========================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const POSES = {
  stand:  { spine: 0,    head: .12, sh: .15,  el: -1.85, cross: 1, th: 0,    kn: 0,    ft: 0 },
  takbir: { spine: 0,    head: 0,   sh: -.55, el: -2.5,  th: 0,    kn: 0,    ft: 0 },
  rise:   { spine: 0,    head: 0,   sh: -.05, el: -.1,   th: 0,    kn: 0,    ft: 0 },
  ruku:   { spine: 1.5,  head: .05, sh: -.9,  el: 0,     th: .05,  kn: 0,    ft: 0 },
  sujud:  { spine: 2.15, head: .35, sh: -3.15, el: -.35,  th: -.3,  kn: 1.88, ft: .2, kneel: 1 },
  sit:    { spine: .08,  head: .1,  sh: -.45, el: -.9,   th: -1.5, kn: 3.0,  ft: -1.2 },
  sitR:   { spine: .08,  head: .1,  sh: -.45, el: -.9,   th: -1.5, kn: 3.0,  ft: -1.2, yaw: -1.2 },
};
const down = (a, z=0) => new THREE.Vector3(Math.sin(a), -Math.cos(a), z).normalize();
const up = a => new THREE.Vector3(-Math.sin(a), Math.cos(a), 0);
const fwd = a => new THREE.Vector3(-Math.cos(a), -Math.sin(a), 0);
async function load(url){ const g = await new GLTFLoader().loadAsync(url); const root=g.scene; const B={}; root.traverse(o=>{ if(o.isBone) B[o.name.replace('mixamorig','')]=o; if(o.isMesh){ o.castShadow=true; o.frustumCulled=false; o.material = new THREE.MeshStandardMaterial({color: o.name.includes('Joints')?0xE8DCC8:0xF7F4EC, roughness:.85, skinning:true}); } });
  const wrap=new THREE.Group(); root.rotation.y=-Math.PI/2; wrap.add(root);
  const rest={}; for(const k in B) rest[k]=B[k].quaternion.clone();
  // طاقية
  const cap=new THREE.Mesh(new THREE.SphereGeometry(9.5,24,12,0,Math.PI*2,0,Math.PI/2.4), new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}));
  cap.position.set(0,10,2); cap.scale.setScalar(1.05); B.Head.add(cap);
  return { wrap, root, B, rest };
}
function aim(bone, child, t){
  bone.updateWorldMatrix(true,true);
  const bp=new THREE.Vector3(), cp=new THREE.Vector3(); bone.getWorldPosition(bp); child.getWorldPosition(cp);
  const d=cp.sub(bp).normalize(); const q=new THREE.Quaternion().setFromUnitVectors(d, t.clone().normalize());
  const wq=new THREE.Quaternion(); bone.getWorldQuaternion(wq);
  const pq=new THREE.Quaternion(); bone.parent.getWorldQuaternion(pq);
  bone.quaternion.copy(pq.invert().multiply(q.multiply(wq)));
  bone.updateWorldMatrix(false,true);
}
function apply(M, p){
  const {B,rest,wrap}=M; for(const k in B) B[k].quaternion.copy(rest[k]); wrap.position.set(0,0,0); wrap.updateMatrixWorld(true);
  const S=p.spine;
  aim(B.Hips,B.Spine,up(S*.6)); aim(B.Spine,B.Spine1,up(S*.85)); aim(B.Spine1,B.Spine2,up(S)); aim(B.Spine2,B.Neck,up(S)); aim(B.Neck,B.Head,up(S+p.head*.5)); aim(B.Head,B.HeadTop_End,up(S+p.head));
  if(p.yaw){ B.Head.rotateOnWorldAxis(up(S), p.yaw); }
  for(const [s,z] of [['Left',1],['Right',-1]]){
    const A=S+p.sh; aim(B[s+'Arm'],B[s+'ForeArm'],down(A, z*.18)); aim(B[s+'ForeArm'],B[s+'Hand'],down(A+p.el, p.cross ? -z*.55 : z*.05));
    aim(B[s+'UpLeg'],B[s+'Leg'],down(p.th, z*.06)); aim(B[s+'Leg'],B[s+'Foot'],down(p.th+p.kn, z*.02)); aim(B[s+'Foot'],B[s+'ToeBase'],fwd(p.th+p.kn+(p.ft||0)-0.0).add(new THREE.Vector3(0,-.35,0)));
  }
  wrap.updateMatrixWorld(true);
  let min=Infinity; const v=new THREE.Vector3();
  for(const k of (p.kneel ? ['LeftLeg','RightLeg'] : ['LeftToe_End','RightToe_End','LeftToeBase','LeftFoot','LeftLeg','RightLeg','LeftHand','RightHand','HeadTop_End','Head','LeftHandMiddle4'])) { B[k].getWorldPosition(v); min=Math.min(min,v.y); }
  wrap.position.y=-min+(p.kneel?.05:.04);
}


let R = null, model = null, loading = null;
function lerpPose(a, b, k) { const o = {}; for (const j of new Set([...Object.keys(a), ...Object.keys(b)])) o[j] = (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * k; return o; }
async function mount(el) {
  if (R && R.el === el) return;
  if (R) R.dispose();
  const W = () => el.clientWidth || 320, H = () => el.clientHeight || 300;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.innerHTML = ''; el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, W() / H(), .1, 50); cam.position.set(1.3, 1.35, 4.6); cam.lookAt(-.3, .72, 0);
  scene.add(new THREE.HemisphereLight(0xFFF6E6, 0xC9B79A, 1.6));
  const sun = new THREE.DirectionalLight(0xFFFFFF, 2.2); sun.position.set(1.5, 4, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); scene.add(sun);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.4, .03, 1.05), new THREE.MeshStandardMaterial({ color: 0x2E8B6E, roughness: 1 }));
  rug.position.set(-.45, -.015, 0); rug.receiveShadow = true; scene.add(rug);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(2.46, .02, 1.11), new THREE.MeshStandardMaterial({ color: 0xF2B43A })); edge.position.set(-.45, -.03, 0); scene.add(edge);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(.28, .025, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xF2B43A }));
  arch.rotation.x = -Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(-1.35, .005, 0); scene.add(arch);
  let cur = { ...POSES.stand }, from = cur, to = cur, t0 = 0, D = 850, M = null;
  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); }); ro.observe(el);
  let raf = 0, alive = true;
  const loop = now => {
    if (!alive) return;
    if (from !== to) { let k = Math.min(1, (now - t0) / D); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      cur = lerpPose(from, to, k); cur.cross = k > .5 ? to.cross : from.cross; cur.kneel = k > .5 ? to.kneel : from.kneel; if (k >= 1) from = to; }
    if (M) apply(M, cur);
    renderer.render(scene, cam); raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  R = { el, pose: n => { if (!POSES[n]) return; from = { ...cur }; to = POSES[n]; t0 = performance.now(); },
    snap: n => { cur = from = to = { ...POSES[n] }; },
    dispose: () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); } };
  M = await load(new URL('models/xbot.glb', import.meta.url).href);
  if (!alive) return; scene.add(M.wrap);
}
POSES.sitL = { ...POSES.sitR, yaw: -POSES.sitR.yaw };
const api = { mount: el => mount(el).catch(async e => { console.warn('3D model failed, using basic figure', e);
    const b = await import('./prayer3d-basic.js'); window.Prayer3D = { mount: b.mount, pose: b.pose, snap: b.snap }; if (R) R.dispose(); R = null; b.mount(el); }),
  pose: n => R && R.pose(n), snap: n => R && R.snap(n) };
window.Prayer3D = api;
