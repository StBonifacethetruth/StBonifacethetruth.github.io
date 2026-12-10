const hero = document.querySelector("#photographs");
const rocket = hero.querySelector("[data-starship]");
const launch = hero.querySelector("[data-starship-launch]");
const status = hero.querySelector("[data-starship-status]");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let flight;

function finish(message) {
  const current = flight;
  flight = undefined;
  current?.cancel();
  rocket.hidden = true;
  launch.textContent = "Random launch";
  status.textContent = message;
}

function launchStarship() {
  if (flight || !rocket.hidden) {
    finish("Launch cancelled.");
    return;
  }
  rocket.hidden = false;
  launch.textContent = "Cancel launch";
  if (motion.matches) {
    rocket.style.transform = "translate(9vw, -15svh)";
    status.textContent = "Starship ready at the lower left. Animation is paused by your reduced-motion preference.";
    return;
  }

  rocket.style.removeProperty("transform");
  const { clientWidth: width, clientHeight: height } = hero;
  const margin = rocket.offsetHeight + 12;
  const startX = width * (0.065 + Math.random() * 0.035);
  const startY = height + margin * .4;
  const travel = width + margin - startX;
  const rise = startY - height * (.17 + Math.random() * .19);
  const duration = 3600 + Math.random() * 1300;
  const frames = Array.from({ length: 33 }, (_, step) => {
    const progress = step / 32;
    const x = startX + travel * progress;
    const y = startY - rise * (2 * progress - progress ** 2);
    const tangent = Math.atan2(travel, 2 * rise * (1 - progress)) * 180 / Math.PI;
    const angle = Math.min(90, tangent) * Math.min(1, progress / .16);
    return { transform: "translate(" + x + "px," + (y - height) + "px) translate(-50%, 50%) rotate(" + angle + "deg)" };
  });
  status.textContent = "Starship launched.";
  const current = rocket.animate(frames, { duration, easing: "cubic-bezier(.42,0,.72,1)", fill: "forwards" });
  flight = current;
  current.finished.then(() => {
    if (flight === current) finish("Starship exited on the right.");
  }, () => {});
}

launch.hidden = false;
launch.addEventListener("click", launchStarship);
motion.addEventListener("change", () => finish("Launch reset."));
window.addEventListener("pagehide", () => finish("Launch reset."));
