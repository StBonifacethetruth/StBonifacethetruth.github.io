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
