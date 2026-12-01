const machine = document.querySelector(".machine");
const diagram = machine.querySelector("svg");
const status = machine.querySelector(".status");
const ball = diagram.querySelector(".ball");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let running = false;
let frame = 0;

for (const control of machine.querySelectorAll(".trigger")) {
  control.addEventListener("click", event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || reduce.matches) return;
    if (control.href === location.href) return;
    event.preventDefault();
    if (running) return;
    running = true;
    control.dataset.running = "";
    const route = diagram.querySelector("[data-track='" + control.dataset.route + "']");
    const length = route.getTotalLength();
    const pieces = diagram.querySelectorAll(".part");
    const stages = ["Releasing the marble", "Tripping the seesaw", "Turning the wheel", "Opening " + control.dataset.label];
    let started;
    let current = -1;
    function advance(now) {
      started ??= now;
      const progress = Math.min(1, (now - started) / 1220);
      const point = route.getPointAtLength(length * (1 - progress));
      ball.setAttribute("cx", point.x);
      ball.setAttribute("cy", point.y);

      ball.removeAttribute("visibility");
      const stage = Math.min(3, Math.floor(progress * 4));
      if (stage !== current) {
        current = stage;
        status.textContent = stages[stage];
        pieces[stage]?.classList.add("struck");
      }
      if (progress < 1) frame = requestAnimationFrame(advance);
      else location.assign(control.href);
    }
    frame = requestAnimationFrame(advance);
  });
}
addEventListener("pageshow", () => {
  cancelAnimationFrame(frame);
  running = false;
  ball.setAttribute("visibility", "hidden");
  for (const item of machine.querySelectorAll(".struck,[data-running]")) {
    item.classList.remove("struck");
    delete item.dataset.running;
  }
  status.textContent = "";
});
