const gallery = document.querySelector("[data-gallery]");
const slides = [...gallery.querySelectorAll("[data-image]")];
const photo = gallery.querySelector("[data-photo]");
const original = gallery.querySelector("[data-original]");
const caption = gallery.querySelector("[data-caption]");
const count = gallery.querySelector("[data-count]");
let selected = 0;

function show(index) {
  selected = (index + slides.length) % slides.length;
  const slide = slides[selected];
  photo.src = slide.href;
  photo.alt = slide.dataset.image;
  original.href = slide.href;
  caption.textContent = slide.dataset.image;
  count.textContent = (selected + 1) + " / " + slides.length;
  for (const item of slides) {
    if (item === slide) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  }
}

for (const [index, slide] of slides.entries()) {
  slide.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
  });
}
for (const button of gallery.querySelectorAll("[data-step]")) {
  button.hidden = false;
  button.addEventListener("click", () => show(selected + Number(button.dataset.step)));
}
gallery.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  show(selected + step);
});
