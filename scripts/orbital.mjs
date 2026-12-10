export const landerPhoto = `<figure class="lander-photo">
  <img src="apollo-16-orion.jpg" alt="Apollo 16 lunar module Orion on the Moon, with its dish antenna and gold thermal insulation visible" width="1217" height="1280">
  <figcaption>Apollo 16 lunar module Orion · <a href="https://images.nasa.gov/details/as16-113-18334">NASA photo</a></figcaption>
</figure>`;

const bodies = [
  ["Sun", "sun", 100, 22], ["Mercury", "mercury", 22, 38],
  ["Venus", "venus_surface", 33, 46], ["Earth", "earth_daymap", 36, 28],
  ["Mars", "mars", 29, 29], ["Jupiter", "jupiter", 81, 15],
  ["Saturn", "saturn", 69, 18], ["Uranus", "uranus", 48, 24],
  ["Neptune", "neptune", 46, 27]
];

export const solarSystem = `<section class="solar-system" aria-labelledby="solar-system-title">
<div class="solar-system-heading"><h2 id="solar-system-title">The Solar System</h2><button type="button" data-planet-motion hidden>Pause rotation</button></div>
<p>Surface textures rotate from west to east on most planets. Venus and Uranus turn in the opposite direction in this display. Sizes, spacing, and speeds are illustrative.</p>
<ul class="planet-deck">${bodies.map(([name, texture, size, duration]) => `<li class="planet-card planet-${texture}"><span class="planet-sphere" aria-hidden="true" style="--diameter:${size}px;--period:${duration}s;--texture:url('orbital/${texture}.jpg')"></span><span>${name}</span></li>`).join("")}</ul>
<p class="planet-credit">Textures by <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Textures mapped onto animated spheres.</p>
</section><script src="orbital.js" defer></script>`;
