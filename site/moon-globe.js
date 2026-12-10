import { AmbientLight, DirectionalLight, OrthographicCamera, Scene, Vector3, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const canvas = document.querySelector("[data-moon-canvas]");
const view = canvas.closest(".moon-view");
const markers = [...view.querySelectorAll("[data-lunar-feature]")];
const button = document.querySelector("[data-moon-play]");
const feature = document.querySelector("#moon-feature");
const status = document.querySelector("[data-moon-status]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

const radians = Math.PI / 180;
const latitude = -26 * radians;
const radius = 1.271864;
const extent = 1.32;
const scene = new Scene();
const camera = new OrthographicCamera(-extent, extent, extent, -extent, .1, 20);
const light = new DirectionalLight(0xffffff, 2.1);
scene.add(new AmbientLight(0xffffff, 1.2), light);
const facing = new Vector3();
const point = new Vector3();
const lightOffset = new Vector3(-1.4, 1.4, 0);
let renderer;
let loading = false;
let longitude = 0;
let playing = !reduced.matches;
let previousFrame;
let pointer;
let animationFrame;
let ready = false;
let visible = true;

function renderFrame() {
  camera.position.set(4 * Math.cos(latitude) * Math.sin(longitude), 4 * Math.sin(latitude), 4 * Math.cos(latitude) * Math.cos(longitude));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  facing.copy(camera.position).normalize();
  light.position.copy(camera.position).add(lightOffset);
  renderer.render(scene, camera);
  for (const marker of markers) {
    const lat = Number(marker.dataset.lat) * radians;
    const lon = Number(marker.dataset.lon) * radians;
    point.set(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
    const depth = facing.dot(point);
    marker.setAttribute("opacity", Math.max(0, Math.min(1, depth * 12)));
    point.multiplyScalar(radius).project(camera);
    const line = marker.querySelector("line");
    line.setAttribute("x2", 280 + 158 * point.x);
    line.setAttribute("y2", 200 - 158 * point.y);
  }
}

function tick(now) {
  if (previousFrame !== undefined && now - previousFrame < 32) {
    animationFrame = requestAnimationFrame(tick);
    return;
  }
  const seconds = previousFrame === undefined ? 0 : Math.min(.1, (now - previousFrame) / 1000);
  previousFrame = now;
  longitude = (longitude + seconds * .16) % (2 * Math.PI);
  renderFrame();
  animationFrame = requestAnimationFrame(tick);
}

function updateMotion() {
  cancelAnimationFrame(animationFrame);
  previousFrame = undefined;
  button.hidden = !ready || reduced.matches;
  button.textContent = playing ? "Pause rotation" : "Resume rotation";
  if (ready && playing && !reduced.matches && !document.hidden && visible) animationFrame = requestAnimationFrame(tick);
}

button.addEventListener("click", () => { playing = !playing; updateMotion(); });
reduced.addEventListener("change", updateMotion);
document.addEventListener("visibilitychange", updateMotion);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) loadModel();
    updateMotion();
  }, { rootMargin: "120px 0px" }).observe(view);
} else { loadModel(); }

function turn(delta) {
  if (!ready) return;
  playing = false;
  updateMotion();
  longitude += delta;
  feature.value = "";
  status.textContent = "";
  renderFrame();
}

view.addEventListener("keydown", event => {
  if (!ready || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  turn((event.key === "ArrowLeft" ? -9 : 9) * radians);
});
view.addEventListener("pointerdown", event => {
  if (!ready || event.button !== 0) return;
  pointer = event.clientX;
  view.setPointerCapture(event.pointerId);
});
view.addEventListener("pointermove", event => {
  if (pointer === undefined) return;
  const distance = pointer - event.clientX;
  pointer = event.clientX;
  if (distance) turn(distance * 2.5 / view.clientWidth);
});
view.addEventListener("lostpointercapture", () => { pointer = undefined; });

feature.addEventListener("change", () => {
  const marker = markers[feature.value];
  if (!ready || !marker) return;
  playing = false;
  longitude = Number(marker.dataset.lon) * radians;
  updateMotion();
  renderFrame();
  status.textContent = "Showing " + marker.querySelector("text").textContent + ".";
});

async function loadModel() {
  if (loading) return;
  loading = true;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(480, 480, false);
    const { scene: model } = await new GLTFLoader().loadAsync("orbital/nasa-moon-small.glb");
    // NASA's zero-longitude meridian faces -Z in the original mesh.
    model.rotation.y = Math.PI;
    scene.add(model);
    ready = true;
    canvas.hidden = false;
    view.querySelector(".moon-preview").hidden = true;
    feature.disabled = false;
    renderFrame();
    updateMotion();
  } catch {
    renderer?.dispose();
    status.textContent = "Showing the NASA still preview. The interactive model is unavailable on this device.";
  }
}
