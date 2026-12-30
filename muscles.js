import * as T from "./vendor/three.js";
export function draw(host, counts) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }),
    canvas = renderer.domElement;
  renderer.setSize(320, 390);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(canvas);
  const camera = new T.PerspectiveCamera(38, 320 / 390, 0.1, 50);
  camera.position.z = 9;
  const scene = new T.Scene(),
    figure = new T.Group();
  scene.add(figure);
  scene.add(new T.HemisphereLight(0xffffff, 0x777788, 2));
  const light = new T.DirectionalLight(0xffe6b2, 2);
  light.position.set(4, 6, 5);
  scene.add(light);
  const geo = new T.SphereGeometry(1, 28, 20),
    mats = new Map();
  function part(k, x, y, z, a, b, c, angle = 0) {
    if (!mats.has(k))
      mats.set(
        k,
        new T.MeshStandardMaterial({
          color: counts[k] >= 8 ? 0xff7849 : counts[k] >= 4 ? 0xffbe41 : counts[k] ? 0x89d9bf : 0x58616d,
          roughness: 0.48,
        }),
      );
    const mesh = new T.Mesh(geo, mats.get(k));
    mesh.position.set(x, y, z);
    mesh.scale.set(a, b, c);
    mesh.rotation.z = angle;
    figure.add(mesh);
  }
  part("", 0, 2.35, 0, 0.36, 0.47, 0.36);
  part("", 0, 1.9, 0, 0.24, 0.34, 0.21);
  part("Core", 0, 0.58, 0, 0.57, 0.87, 0.35);
  part("Back", 0, 1.16, -0.17, 0.79, 0.76, 0.28);
  for (let s of [-1, 1]) {
    part("Chest", s * 0.37, 1.34, 0.18, 0.43, 0.42, 0.24);
    part("Shoulders", s * 0.86, 1.54, 0, 0.32, 0.34, 0.34);
    part("Arms", s * 1.08, 1, 0, 0.23, 0.57, 0.23, s * 0.36);
    part("Arms", s * 1.4, 0.21, 0, 0.17, 0.42, 0.16, s * 0.43);
    part("", s * 1.62, -0.23, 0, 0.14, 0.21, 0.13, s * 0.4);
    part("Glutes", s * 0.31, -0.06, -0.16, 0.37, 0.44, 0.35);
    part("Legs", s * 0.4, -0.7, 0.03, 0.31, 0.8, 0.32, s * 0.12);
    part("Legs", s * 0.52, -2, 0, 0.22, 0.68, 0.23, s * 0.05);
    part("", s * 0.55, -2.7, 0.12, 0.2, 0.13, 0.35);
  }
  function paint() {
    renderer.render(scene, camera);
  }
  canvas.style.touchAction = "none";
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      figure.rotation.y += e.movementX * 0.025;
      paint();
    }
  };
  const button = document.createElement("button");
  button.textContent = "Turn around";
  button.onclick = () => {
    figure.rotation.y += Math.PI;
    paint();
  };
  host.append(button);
  paint();
  return () => {
    geo.dispose();
    mats.forEach((m) => m.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
