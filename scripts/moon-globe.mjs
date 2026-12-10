const features = [
  ["Shackleton Crater", -89.67, 129.78, 434, 352],
  ["Tycho Crater", -43.3, -11.2, 8, 285],
  ["Copernicus Crater", 9.62, -20.08, 8, 83],
  ["Mare Tranquillitatis", 8.5, 31.4, 425, 85],
  ["Mare Orientale", -19.4, -92.8, 8, 184]
];

export const moonGlobe = `<section class="moon-globe" aria-labelledby="moon-globe-title">
  <div class="field-lab-inner">
    <div class="moon-heading"><h2 id="moon-globe-title">Explore the Moon</h2><button type="button" data-moon-play hidden>Pause rotation</button></div>
    <p id="moon-instructions">Drag the globe or use the left and right arrow keys to turn it. Choose a feature to bring it into view.</p>
    <div class="moon-view" tabindex="0" aria-label="Interactive lunar globe" aria-describedby="moon-instructions">
      <canvas width="320" height="320" data-moon-canvas aria-hidden="true"></canvas>
      <svg viewBox="0 0 560 400" class="moon-markers" aria-hidden="true">
        <defs><marker id="moon-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="#ffd38c"/></marker></defs>
        ${features.map(([name,lat,lon,x,y])=>`<g data-lunar-feature data-lat="${lat}" data-lon="${lon}" opacity="0"><line x1="${x < 280 ? x + 104 : x - 7}" y1="${y - 5}" marker-end="url(#moon-arrow)"/><text x="${x}" y="${y}">${name}</text></g>`).join("")}
      </svg>
    </div>
    <label for="moon-feature">Find a lunar feature</label>
    <select id="moon-feature" disabled><option value="">Choose a feature</option>${features.map(([name],i)=>`<option value="${i}">${name}</option>`).join("")}</select>
    <p data-moon-status role="status"></p>
    <p class="moon-credit">Surface texture by <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), projected onto a rotating sphere. Feature names from the <a href="https://planetarynames.wr.usgs.gov/Feature/5450">IAU/USGS Gazetteer</a>.</p>
  </div>
</section><script src="moon-globe.js" defer></script>`;
