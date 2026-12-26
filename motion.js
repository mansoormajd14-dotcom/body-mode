import * as T from "./vendor/three.js";
export function demo(host, kind) {
  const renderer = new T.WebGLRenderer({ antialias: true }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(36, 1.25, 0.1, 50);
  renderer.setSize(350, 280);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  scene.background = new T.Color(0x131820);
  scene.add(new T.HemisphereLight(0xffffff, 0x849298, 2));
  const light = new T.DirectionalLight(0xfff3dc, 3);
  light.position.set(2, 6, 4);
  scene.add(light);
  scene.add(new T.GridHelper(6, 12, 0x887654, 0x333842));
  const bone = new T.CapsuleGeometry(1, 2, 6, 12),
    ball = new T.SphereGeometry(1, 20, 14);
  const gold = new T.MeshStandardMaterial({ color: 0xf7bd47 }),
    gray = new T.MeshStandardMaterial({ color: 0xc9d3df });
  const v = (x, y, z) => new T.Vector3(x, y, z),
    up = v(0, 1, 0),
    parts = [];
  let n = 0,
    t = 0,
    angle = 0.65,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function mesh(geo, mat) {
    if (!parts[n]) {
      parts[n] = new T.Mesh(geo, mat);
      scene.add(parts[n]);
    }
    return parts[n++];
  }
  function joint(p, r) {
    const m = mesh(ball, gray);
    m.position.copy(p);
    m.scale.setScalar(r);
  }
  function limb(a, b, r, focus = false) {
    const m = mesh(bone, focus ? gold : gray),
      d = b.clone().sub(a);
    m.position.lerpVectors(a, b, 0.5);
    m.quaternion.setFromUnitVectors(up, d.clone().normalize());
    m.scale.set(r, d.length() / 3.6, r);
  }
  function paint() {
    n = 0;
    const phase = (1 - Math.cos(t * 1.65)) * 0.5,
      s = kind === "squat" ? phase : 0,
      c = kind === "curl" ? phase : 0,
      shin = 0.4 * s,
      thigh = 1.34 * s;
    const hipY = 0.12 + 0.46 * Math.cos(shin) + 0.46 * Math.cos(thigh),
      hipZ = 0.46 * Math.sin(shin) - 0.46 * Math.sin(thigh),
      torso = 0.48 * s;
    const y = hipY + 0.58 * Math.cos(torso),
      z = hipZ + 0.58 * Math.sin(torso);
    limb(v(0, hipY, hipZ), v(0, y, z), 0.19);
    joint(v(0, y + 0.19, z + 0.045), 0.119);
    for (const side of [-1, 1]) {
      const x = side * 0.138,
        ankle = v(x, 0.12, 0),
        knee = v(x, 0.12 + 0.46 * Math.cos(shin), 0.46 * Math.sin(shin)),
        hip = v(x, hipY, hipZ);
      limb(v(x, 0.065, -0.04), v(x, 0.065, 0.17), 0.064);
      limb(ankle, knee, 0.072);
      joint(knee, 0.071);
      limb(knee, hip, 0.092, kind === "squat");
      const a = side * 0.255,
        shoulder = v(a, y, z),
        swing = s * 1.5,
        elbow = v(a, y - 0.29 * Math.cos(swing), z + 0.29 * Math.sin(swing)),
        bend = swing + c * 2.3 + 0.12,
        hand = v(
          a,
          elbow.y - 0.27 * Math.cos(bend),
          elbow.z + 0.27 * Math.sin(bend),
        );
      limb(v(0, y, z), shoulder, 0.08);
      limb(shoulder, elbow, 0.067, kind === "curl");
      limb(elbow, hand, 0.05);
      joint(hand, 0.052);
    }
    cam.position.set(Math.sin(angle) * 3.3, 1.35, Math.cos(angle) * 3.3);
    cam.lookAt(0, 0.92, 0);
    renderer.render(scene, cam);
  }
  const toggle = document.createElement("button"),
    rotate = document.createElement("button");
  toggle.textContent = paused ? "Play" : "Pause";
  toggle.onclick = () => {
    paused = !paused;
    toggle.textContent = paused ? "Play" : "Pause";
  };
  rotate.textContent = "Rotate";
  rotate.onclick = () => {
    angle += Math.PI / 4;
    paint();
  };
  host.append(toggle, rotate);
  let last = performance.now();
  paint();
  renderer.setAnimationLoop((now) => {
    if (!paused) {
      t += Math.min(0.05, (now - last) / 1000);
      paint();
    }
    last = now;
  });
  return () => {
    renderer.setAnimationLoop(null);
    for (const r of [bone, ball, gold, gray, renderer]) r.dispose();
    renderer.forceContextLoss();
    host.replaceChildren();
  };
}
