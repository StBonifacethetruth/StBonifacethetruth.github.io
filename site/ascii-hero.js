import { background, shockwave } from "asciify-engine/kit";

const hero = document.querySelector("#photographs");
if (hero) {
  const effect = background(hero, {
    preset: shockwave,
    clear: hero.querySelector(".hero-intro"),
    cursor: "lantern",
    opacity: 0.62,
    palette: { light: "#f0d6a9", dark: "#e8d2b2" }
  });

  window.addEventListener("pagehide", event => {
    if (event.persisted) effect.pause();
    else effect.destroy();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) effect.play();
  });
}
