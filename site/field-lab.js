const board = document.querySelector(".arduino-board");
const partName = document.querySelector("[data-part-name]");
const detail = document.querySelector("[data-part-detail]");
let activePart;

function showPart(part) {
  if (activePart === part) return;
  activePart?.classList.remove("active");
  activePart = part;
  part.classList.add("active");
  partName.textContent = part.getAttribute("aria-label");
  detail.textContent = part.dataset.detail;
}

for (const part of board.querySelectorAll(".board-part")) {
  part.addEventListener("pointerenter", () => showPart(part));
  part.addEventListener("focus", () => showPart(part));
  part.addEventListener("click", () => showPart(part));
}

const turntable = board.closest(".board-turntable");
const rotation = document.querySelector("[data-board-motion]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let rotationRequested = true;

function updateRotation() {
  const spinning = rotationRequested && !reduced.matches;
  turntable.dataset.spinning = String(spinning);
  rotation.hidden = reduced.matches;
  rotation.textContent = spinning ? "Pause rotation" : "Resume rotation";
}

rotation.addEventListener("click", () => {
  rotationRequested = !rotationRequested;
  updateRotation();
});
reduced.addEventListener("change", updateRotation);
updateRotation();
