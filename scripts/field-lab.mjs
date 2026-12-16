const parts = [
  ["USB Type-B port", "Connects the board to a computer for programming and USB power.", 11, 22, 17, 20],
  ["DC barrel jack", "Accepts power from an external DC adapter.", 15, 70, 16, 16],
  ["Reset button", "Restarts the sketch running on the board.", 20, 10, 9, 12],
  ["ATmega16U2", "Bridges the USB connection to the board’s serial interface.", 34, 33, 8, 11],
  ["16 MHz resonator", "Provides the timing reference for the main microcontroller.", 32, 47, 11, 9],
  ["Voltage regulator", "Regulates the external supply for the board.", 31, 64, 5, 8],
  ["Digital I/O headers", "Connect switches, LEDs, and digital peripherals. Six pins support PWM.", 44, 8, 42, 13],
  ["ATmega328P", "The main microcontroller. It runs the uploaded sketch and controls the I/O pins.", 46, 57, 38, 17],
  ["Power header", "Provides supply and ground connections, along with RESET and VIN.", 44, 81, 21, 8],
  ["Analog input header", "A0 to A5 measure analog signal voltages.", 66, 81, 18, 8],
  ["ICSP header", "Provides an interface for in-circuit programming of the main microcontroller.", 81, 41, 7, 13],
  ["Indicator LEDs", "Show power and serial activity, plus the built-in pin 13 LED.", 74, 32, 7, 7]
];

export const fieldLab = `<section class="field-lab" aria-labelledby="arduino-title">
  <div class="field-lab-inner">
    <h2 id="arduino-title">Arduino Uno R3</h2><button class="board-toggle" type="button" data-board-motion hidden>Pause rotation</button>
    <p>Hover over, tap, or tab to a component to see what it does.</p>
    <div class="board-layout">
      <div class="board-turntable"><div class="arduino-board"><img src="arduino-uno-r3.jpg" width="450" height="296" alt="Top view photograph of an Arduino Uno R3">${parts.map(([name,detail,x,y,w,h])=>`<button type="button" class="board-part" aria-label="${name}" title="${name}" data-detail="${detail}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join("")}</div></div>
      <div class="board-readout" aria-live="polite"><h3 data-part-name>ATmega328P</h3><p data-part-detail>The main microcontroller. It runs the uploaded sketch and controls the I/O pins.</p><a href="https://docs.arduino.cc/hardware/uno-rev3/">Arduino Uno R3 documentation</a></div>
    </div>
  </div>
<p class="board-credit">Board photo by <a href="https://commons.wikimedia.org/wiki/File:ArduinoUno_R3_Front_450px.jpg">R.hampl</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p></section>
<section class="field-lab planetary-atlas" aria-labelledby="atlas-title">
  <div class="field-lab-inner">
    <h2 id="atlas-title">Geology of the Moon and Mars</h2>
    <p>Map colors separate geologic units. Relief and surface shapes help show how those units formed.</p>
    <div class="atlas-grid">
      <article><h3>The Moon</h3><img src="planetary-maps/moon.jpg" alt="Color-coded geologic maps of the Moon’s near side and far side over shaded relief" loading="lazy">
        <dl><dt>Maria and highlands</dt><dd>Broad basalt plains fill many near-side basins. The older highlands are rougher and more densely cratered.</dd>
        <dt>Impact landforms</dt><dd>Look for basin rims, central peaks, and ejecta around craters. The shaded topography makes these structures easier to see.</dd></dl>
        <p><a href="https://www.usgs.gov/media/images/orthographic-projections-unified-geologic-map-moon">View the full map at USGS</a> · NASA/GSFC/USGS</p></article>
      <article><h3>Mars</h3><img src="planetary-maps/mars.jpg" alt="USGS global geologic map of Mars with color-coded surface units" loading="lazy">
        <dl><dt>Lowlands and highlands</dt><dd>The northern lowlands are generally smoother. Much of the southern highlands preserves older, heavily cratered terrain.</dd>
        <dt>Volcanoes and canyons</dt><dd>Tharsis contains broad volcanic shields, while Valles Marineris cuts across the surface as a system of deep troughs.</dd></dl>
        <p><a href="https://pubs.usgs.gov/sim/3292/">View the full map and legend at USGS</a> · Tanaka and others (2014)</p></article>
    </div>
  </div>
</section><script type="module" src="field-lab.js" defer></script>`;
