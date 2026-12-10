const canvas = document.querySelector("[data-moon-canvas]");
const view = canvas.closest(".moon-view");
const markers = [...view.querySelectorAll("[data-lunar-feature]")];
const button = document.querySelector("[data-moon-play]");
const feature = document.querySelector("#moon-feature");
const status = document.querySelector("[data-moon-status]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const context = canvas.getContext("2d");
const radians = Math.PI / 180;
const latitude = -26 * radians;
const sinLat = Math.sin(latitude);
const cosLat = Math.cos(latitude);
const size = canvas.width;
const atlas = new Image();
let longitude = 0;
let playing = !reduced.matches;
let previousFrame;
let pointer;
let animationFrame;
let ready = false;
let visible = true;

function renderFrame() {
  const spin = Math.round(longitude * atlas.width / (2 * Math.PI));
  for (let i = 0; i < framePixels.length; i++) {
    const point = framePixels[i];
    const column = ((point.u + spin) % atlas.width + atlas.width) % atlas.width;
    const texel = (point.v * atlas.width + column) * 4;
    for (let c = 0; c < 3; c++) frame.data[point.offset + c] = source[texel + c] * point.light;
    frame.data[point.offset + 3] = 255;
  }
  context.putImageData(frame, 0, 0);
  for (const marker of markers) {
    const lat = Number(marker.dataset.lat) * radians;
    const delta = Number(marker.dataset.lon) * radians - longitude;
    const cos = Math.cos(lat);
    const sin = Math.sin(lat);
    const depth = sin * sinLat + cos * cosLat * Math.cos(delta);
    marker.setAttribute("opacity", Math.max(0, Math.min(1, depth * 12)));
    const line = marker.querySelector("line");
    line.setAttribute("x2", 280 + 158 * cos * Math.sin(delta));
    line.setAttribute("y2", 200 - 158 * (sin * cosLat - cos * sinLat * Math.cos(delta)));
  }
}

let source;
let frame;
const framePixels = [];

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
    updateMotion();
  }).observe(view);
}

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

atlas.addEventListener("load", () => {
  if (!context) return;
  const buffer = document.createElement("canvas");
  buffer.width = atlas.width;
  buffer.height = atlas.height;
  const map = buffer.getContext("2d");
  if (!map) return;
  map.drawImage(atlas, 0, 0);
  source = map.getImageData(0, 0, atlas.width, atlas.height).data;
  frame = context.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const east = 2 * (x + .5) / size - 1;
    const north = 1 - 2 * (y + .5) / size;
    const distance = east * east + north * north;
    if (distance >= 1) continue;
    const front = Math.sqrt(1 - distance);
    const lat = Math.asin(north * cosLat + front * sinLat);
    const lon = Math.atan2(east, front * cosLat - north * sinLat);
    framePixels.push({
      u: Math.floor((lon / (2 * Math.PI) + .5) * atlas.width),
      v: Math.min(atlas.height - 1, Math.floor((.5 - lat / Math.PI) * atlas.height)),
      offset: (y * size + x) * 4,
      light: .48 + .52 * Math.max(0, front * .85 - east * .35 + north * .2)
    });
  }
  ready = true;
  feature.disabled = false;
  renderFrame();
  updateMotion();
});
atlas.addEventListener("error", () => { status.textContent = "The Moon texture could not load. The lunar geology map is available above."; });
atlas.src = "orbital/moon.jpg";
