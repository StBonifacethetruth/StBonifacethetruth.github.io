const gallery = document.querySelector("[data-gallery]");
const slides = [...gallery.querySelectorAll("[data-image]")];
const stage = gallery.querySelector("[data-stage]");
const caption = gallery.querySelector("[data-caption]");
const count = gallery.querySelector("[data-count]");
const scienceCredit = gallery.querySelector("[data-science-credit]");
const toggle = gallery.querySelector("[data-play]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const interval = 6500;
let photo = gallery.querySelector("[data-photo]");
let selected = 0;
let requested = 0;
let onScreen = false;
let playing = !reducedMotion.matches;
let timer;
let pan;

function restartPan() {
  pan?.cancel();
  if (!onScreen || !playing || reducedMotion.matches || document.hidden) return;
  pan = photo.animate(
    [{ transform: "scale(1)" }, { transform: photo.dataset.fit ? "scale(1.025)" : "scale(1.09) translate(-1%, -1%)" }],
    { duration: interval, fill: "forwards", easing: "linear" }
  );
}

function schedule() {
  clearTimeout(timer);
  if (playing && !document.hidden && onScreen && slides.length > 1) {
    timer = setTimeout(() => show(selected + 1), interval);
  }
}

async function show(index) {
  const token = ++requested;
  const nextIndex = (index + slides.length) % slides.length;
  const slide = slides[nextIndex];
  if (nextIndex !== selected) {
    const next = new Image();
    next.src = slide.dataset.src;
    next.alt = slide.dataset.image;
    if (slide.hasAttribute("data-science-slide")) next.dataset.zinePhoto = "";
    if (slide.dataset.fit) next.dataset.fit = slide.dataset.fit;
    try { await next.decode(); } catch { if (token === requested) schedule(); return; }
    if (token !== requested) return;
    const previous = photo;
    photo = next;
    next.setAttribute("data-photo", "");
    previous.removeAttribute("data-photo");
    previous.setAttribute("aria-hidden", "true");
    stage.append(next);
    if (playing && !reducedMotion.matches && !document.hidden && onScreen) {
      next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 780, easing: "cubic-bezier(.22,.7,.22,1)" }).finished
        .then(() => previous.remove(), () => previous.remove());
    } else {
      previous.remove();
    }
    selected = nextIndex;
    caption.textContent = slide.dataset.image;
    const isScienceSlide = slide.hasAttribute("data-science-slide");
    scienceCredit.hidden = !isScienceSlide;
    gallery.dispatchEvent(new CustomEvent("gallery:slidechange", { detail: { science: isScienceSlide } }));
    count.textContent = (selected + 1) + " / " + slides.length;
    for (const item of slides) {
      if (item === slide) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    }
  }
  restartPan();
  schedule();
}

function setPlaying(value) {
  playing = value && !reducedMotion.matches;
  gallery.dataset.motion = playing ? "playing" : "paused";
  toggle.hidden = reducedMotion.matches;
  toggle.textContent = playing ? "Pause motion" : "Play motion";
  if (playing) restartPan();
  else pan?.pause();
  schedule();
}

for (const [index, slide] of slides.entries()) {
  slide.addEventListener("click", () => {
    show(index);
  });
}
for (const button of gallery.querySelectorAll("[data-step]")) {
  button.hidden = slides.length <= 1;
  button.addEventListener("click", () => show(selected + Number(button.dataset.step)));
}
toggle.addEventListener("click", () => setPlaying(!playing));
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) pan?.cancel();
  setPlaying(!reducedMotion.matches);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pan?.pause();
  else if (playing) restartPan();
  schedule();
});
gallery.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  show(selected + step);
});
setPlaying(playing);

new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  if (onScreen) restartPan(); else pan?.pause();
  schedule();
}).observe(gallery);
