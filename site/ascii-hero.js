import { background, shockwave, zine } from "asciify-engine/kit";

const hero = document.querySelector("#photographs");
if (hero) {
  const effect = background(hero, {
    preset: shockwave,
    clear: hero.querySelector(".hero-intro"),
    cursor: "lantern",
    opacity: 0.62,
    palette: { light: "#f0d6a9", dark: "#e8d2b2" }
  });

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
