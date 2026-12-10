const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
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
