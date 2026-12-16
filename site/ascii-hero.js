import { background, shockwave, zine } from "asciify-engine/kit";

const hero = document.querySelector("#photographs");
if (hero && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const effect = background(hero, {
    preset: shockwave,
    clear: hero.querySelector(".hero-intro"),
    cursor: "lantern",
    opacity: 0.62,
    palette: { light: "#f0d6a9", dark: "#e8d2b2" }
  });

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !matchMedia("(prefers-reduced-motion: reduce)").matches) effect.play();
    else effect.pause();
  }).observe(hero);
  hero.addEventListener("gallery:slidechange", event => {
    effect.setPreset(event.detail.science ? zine : shockwave);
  });

  window.addEventListener("pagehide", event => {
    if (event.persisted) effect.pause();
    else effect.destroy();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) effect.play();
  });
}
