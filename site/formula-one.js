(() => {
  const gallery = document.querySelector("#photographs");
  const car = document.querySelector("[data-f1-car]");
  const button = gallery.querySelector("[data-f1-drive]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  button.hidden = false;

  function reset() {
    car.hidden = true;
    button.textContent = "Race the F1 car";
    button.setAttribute("aria-pressed", "false");
  }

  button.addEventListener("click", () => {
    if (!car.hidden) {
      reset();
      return;
    }
    car.hidden = false;
    button.textContent = motion.matches ? "Hide the F1 car" : "Stop the F1 car";
    button.setAttribute("aria-pressed", "true");
  });
  car.addEventListener("animationend", reset);
  motion.addEventListener("change", reset);
  window.addEventListener("pagehide", reset);
})();