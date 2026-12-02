const hero = document.querySelector("[data-gallery]");
const lander = document.querySelector("[data-lander]");
const antenna = lander?.querySelector("[data-antenna]");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let frame;

if (hero && antenna) {
  hero.addEventListener("pointermove", event => {
    if (motionPreference.matches || event.pointerType === "touch") return;
    const bounds = lander.getBoundingClientRect();
    const pivot = new DOMPoint(271, 81).matrixTransform(lander.getScreenCTM());
    if (!bounds.width) return;
    const aim = Math.atan2(event.clientX - pivot.x, Math.max(45, Math.abs(event.clientY - pivot.y))) * 180 / Math.PI;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => antenna.setAttribute("transform", "rotate(" + Math.max(-48, Math.min(48, aim)) + " 271 81)"));
  });
  hero.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    antenna.removeAttribute("transform");
  });
  motionPreference.addEventListener("change", () => {
    cancelAnimationFrame(frame);
    antenna.removeAttribute("transform");
  });
}

const planets = document.querySelector(".solar-system");
const toggle = planets?.querySelector("[data-planet-motion]");
if (toggle) {
  toggle.hidden = motionPreference.matches;
  toggle.addEventListener("click", () => {
    const paused = planets.classList.toggle("rotation-paused");
    toggle.textContent = paused ? "Play rotation" : "Pause rotation";
  });
  motionPreference.addEventListener("change", () => { toggle.hidden = motionPreference.matches; });
}
