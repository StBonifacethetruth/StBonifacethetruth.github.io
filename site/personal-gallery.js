const gallery = document.querySelector("[data-personal-gallery]");
const slides = [...gallery.querySelectorAll("figure")];
const controls = gallery.querySelector("[data-photo-controls]");
const count = controls.querySelector("output");
let current = 0;

function show(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => { slide.hidden = position !== current; });
  count.textContent = (current + 1) + " / " + slides.length;
}

if (slides.length > 1) {
  show(0);
  controls.hidden = false;
  for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => show(current + Number(button.value)));
  }
}
