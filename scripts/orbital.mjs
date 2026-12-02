export const landerGraphic = `<svg class="lander-art" data-lander viewBox="0 0 440 360" role="img" aria-label="Lunar lander illustration with a pointer-tracking antenna">
<defs>
 <linearGradient id="lander-metal" x2="1" y2="1"><stop stop-color="#f2e9d6"/><stop offset=".55" stop-color="#88959a"/><stop offset="1" stop-color="#2f414a"/></linearGradient>
 <linearGradient id="lander-foil" x2="0" y2="1"><stop stop-color="#ecd396"/><stop offset=".5" stop-color="#bb823e"/><stop offset="1" stop-color="#5a361d"/></linearGradient>
 <linearGradient id="lander-glass" x2="1" y2="1"><stop stop-color="#b5e2ec"/><stop offset=".55" stop-color="#406378"/><stop offset="1" stop-color="#101f2f"/></linearGradient>
 <pattern id="lander-ribs" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 12 0M-3 3 3-3" fill="none" stroke="#fff0bd" stroke-opacity=".25"/></pattern>
</defs>
<g stroke="#171d23" stroke-width="2.5" stroke-linejoin="round">
 <path d="m155 224-37 20-66 75 13 8 93-63 30-36m94-3 37 24 67 71-12 8-94-62-24-34" fill="url(#lander-metal)"/>
 <path d="m153 238-82 79 65-55m148-24 90 81-69-59M181 240l-51 64m134-69 50 64" fill="none" stroke="#dce5e2" stroke-width="3"/>
 <path d="M35 322h50l9 13H26zm319 0h55l9 13h-74z" fill="url(#lander-foil)"/>
 <path d="M186 253h65l17 29-8 19h-80l-9-19z" fill="#31434b"/>
 <path d="M191 269h58m-63 9h70m-73 9h77" stroke="#8e9b9d" fill="none"/>
 <path d="m127 202 26-21h143l20 22-22 58H151z" fill="url(#lander-foil)"/>
 <path d="m146 207 23-15h104l21 15-12 43H161z" fill="url(#lander-ribs)" stroke="#83542f"/>
 <path d="M153 218h141m-143 17h139" stroke="#563927" fill="none"/>
 <path d="m157 186 10-53 37-28h54l41 31 7 49-21 23h-93z" fill="url(#lander-metal)"/>
 <path d="m173 141 32-24 31 30-19 20-38-4zm73 3 13-22 30 20 4 21-34 5z" fill="url(#lander-glass)" stroke="#e5dec9" stroke-width="2"/>
 <path d="m185 149 23-16m50 10 12-4" fill="none" stroke="#c6edee" stroke-width="1.5"/>
 <path d="M208 173h51v30h-51z" fill="#555f61"/>
 <path d="M216 178h35v16h-35z" fill="#2d3b42"/>
 <path d="M184 170v19m7-15v20m82-22v20m8-22v17" stroke="#dae0d6" fill="none"/>
 <path d="m161 163-26 3-7 26 24 13 18-14m128-26 24 5 8 22-22 12-12-8" fill="#9da6a1"/>
 <circle cx="222" cy="199" r="3" fill="#f6b66c"/><circle cx="243" cy="199" r="3" fill="#b3ddd7"/>
 <path d="M198 104V82m-8 1h17m64 26V81" stroke="#d6d3bf" fill="none"/>
 <circle cx="271" cy="81" r="5" fill="#c0a069"/>
 <g data-antenna>
  <path d="m271 81 4-24" fill="none" stroke="#d8dfd7" stroke-width="4"/>
  <path d="M242 43q34 49 70 4l-7-7-56-3z" fill="url(#lander-metal)"/>
  <ellipse cx="277" cy="41" rx="34" ry="10" fill="#dcdacb"/>
  <path d="m247 42 31 3 32-2m-32 2 3-13" fill="none" stroke="#43535a" stroke-width="1.5"/>
  <circle cx="281" cy="31" r="4" fill="#f2bd75"/>
 </g>
 <path d="m171 210-5 92m110-91 6 91m-120 0h18m94 0h18" fill="none" stroke="#d4ae6b" stroke-width="3"/>
</g>
</svg>`;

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
