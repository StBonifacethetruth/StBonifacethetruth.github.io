const header = document.querySelector("body > header");
const overlay = document.querySelector("[data-nav-robot]");
const carriage = overlay.querySelector(".nav-robot-carriage");
const reach = overlay.querySelector(".nav-robot-reach");
const curtain = overlay.querySelector(".nav-robot-curtain");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let moving = false;
let safetyTimer;
const animations = [];

function animate(element, frames, duration) {
  const animation = element.animate(frames, { duration, easing: "cubic-bezier(.3,.05,.2,1)", fill: "forwards" });
  animations.push(animation);
  return animation.finished;
}

function reset() {
  clearTimeout(safetyTimer);
  for (const animation of animations.splice(0)) animation.cancel();
  overlay.hidden = true;
  overlay.classList.remove("gripped");
  moving = false;
}

header.addEventListener("click", async event => {
  const link = event.target.closest("a[href]");
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || reduced.matches) return;
  if (link.origin !== location.origin || link.pathname === location.pathname || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
  if (typeof carriage.animate !== "function") return;
  event.preventDefault();
  if (moving) return;
  moving = true;

  const destination = link.href;
  const box = link.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const grip = Math.max(42, Math.min(width - 42, box.left + box.width / 2));
  const entry = grip < width / 2 ? width + 120 : -120;
  const fromRight = entry > width;
  const distance = Math.abs(entry - grip);
  reach.style.width = distance + "px";
  overlay.classList.toggle("from-right", fromRight);
  overlay.hidden = false;

  let navigating = false;
  function navigate() {
    if (navigating) return;
    navigating = true;
    clearTimeout(safetyTimer);
    location.assign(destination);
  }
  safetyTimer = setTimeout(navigate, 1450);

  try {
    await Promise.all([
      animate(carriage, [
        { transform: "translate(" + entry + "px, -8px)" },
        { transform: "translate(" + grip + "px, -8px)" }
      ], 370),
      animate(reach, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 370)
    ]);
    overlay.classList.add("gripped");
    await Promise.all([
      animate(curtain, [{ transform: "translateY(-100%)" }, { transform: "translateY(0)" }], 510),
      animate(carriage, [
        { transform: "translate(" + grip + "px, -8px)" },
        { transform: "translate(" + grip + "px, " + (height + 8) + "px)" }
      ], 510),
      animate(reach, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], 480)
    ]);
  } catch {
    if (!moving) return;
  }
  navigate();
});

window.addEventListener("pageshow", reset);
