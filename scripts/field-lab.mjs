const parts = [
  ["USB Type-B port", "Connects the board to a computer for programming and USB power.", 2, 15, 18, 26],
  ["DC barrel jack", "Accepts power from an external DC adapter.", 2, 68, 17, 19],
  ["Reset button", "Restarts the sketch running on the board.", 5, 5, 8, 10],
  ["ATmega16U2", "Bridges the USB connection to the board’s serial interface.", 26, 31, 11, 16],
  ["16 MHz resonator", "Provides the timing reference for the main microcontroller.", 31, 53, 10, 8],
  ["Voltage regulator", "Regulates the external supply for the board.", 22, 70, 10, 14],
  ["Digital I/O headers", "Connect switches, LEDs, and digital peripherals. Six pins support PWM.", 37, 7, 52, 13],
  ["ATmega328P", "The main microcontroller. It runs the uploaded sketch and controls the I/O pins.", 44, 49, 40, 25],
  ["Power header", "Provides supply and ground connections, along with RESET and VIN.", 45, 85, 26, 11],
  ["Analog input header", "A0 to A5 measure analog signal voltages.", 73, 85, 19, 11],
  ["ICSP header", "Provides an interface for in-circuit programming of the main microcontroller.", 87, 51, 9, 14],
  ["Indicator LEDs", "Show power and serial activity, plus the built-in pin 13 LED.", 45, 31, 18, 9]
];

const rect = (x,y,w,h,fill,details="") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" ${details}/>`;
const pinrow = (x,y,n,step=22) => Array.from({length:n},(_,i)=>rect(x+i*step,y,10,10,"#b8b4a2")).join("");
const dipPins = pinrow(293,147,14,16) + pinrow(293,220,14,16);
const holes = [[19,20],[43,277],[566,28],[560,278]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#233833" stroke="#d3aa66" stroke-width="2"/>`).join("");
const components = `<svg viewBox="0 0 640 300" aria-hidden="true">
  <defs><linearGradient id="pcb" x2="1" y2="1"><stop stop-color="#15837e"/><stop offset="1" stop-color="#064b4b"/></linearGradient><linearGradient id="usb-metal" x2="0" y2="1"><stop stop-color="#eeeae0"/><stop offset="1" stop-color="#858985"/></linearGradient></defs>
  <path d="M15 6H572l22 20h26v245h-29l-17 23H14z" fill="url(#pcb)" stroke="#0b3231" stroke-width="5"/>
  <path d="M106 120h54l38 40h70M132 212h35l34-29h71M332 65v38l22 17v25M367 65v31l48 35v15M443 65v82M482 65v25l27 37v20M325 228v18h55v16M419 228v33M497 228v17h60v16M222 118l23-24h45" fill="none" stroke="#b3cda2" stroke-width="2" opacity=".6"/>
  ${holes}
  ${rect(4,48,111,78,"url(#usb-metal)",'stroke="#6c7676" stroke-width="2"')}
  ${rect(5,64,29,45,"#444b4b")}${rect(11,70,18,33,"#151819")}
  ${rect(8,211,100,50,"#252929")}${rect(7,219,38,34,"#0c1011")}${rect(15,227,16,18,"#606264")}
  ${rect(34,17,44,29,"#aaa79f")}${rect(47,20,20,22,"#a83c38")}
  ${rect(168,96,53,44,"#182424")}${pinrow(171,90,4,12)}${pinrow(171,137,4,12)}
  ${rect(207,164,48,14,"#d4cdb6")}${rect(144,214,55,32,"#252929")}${pinrow(151,244,3,17)}
  ${rect(235,21,344,37,"#172528")}${pinrow(247,34,16,20)}
  ${dipPins}${rect(282,154,247,66,"#172124")}${rect(301,166,213,40,"#222e30")}
  ${rect(288,254,167,30,"#182528")}${pinrow(296,263,8,20)}
  ${rect(466,254,115,30,"#182528")}${pinrow(474,263,6,18)}
  ${rect(555,153,50,40,"#1c2827")}${pinrow(563,159,3,13)}${pinrow(563,177,3,13)}
  ${rect(293,95,19,11,"#f8cb6b")}${rect(321,95,18,11,"#efb550")}${rect(349,95,18,11,"#a7df8c")}
  <g fill="#e5e1c7" font-size="12" font-family="monospace"><text x="307" y="188">ATmega328P</text><text x="272" y="78">DIGITAL I/O</text><text x="326" y="249">POWER</text><text x="470" y="249">ANALOG IN</text><text x="166" y="158">USB</text><text x="391" y="115" font-size="26">UNO R3</text></g>
</svg>`;

export const fieldLab = `<section class="field-lab" aria-labelledby="arduino-title">
  <div class="field-lab-inner">
    <h2 id="arduino-title">Arduino Uno R3</h2>
    <p>Hover over, tap, or tab to a component to see what it does.</p>
    <div class="board-layout">
      <div class="arduino-board">${components}${parts.map(([name,detail,x,y,w,h])=>`<button type="button" class="board-part" aria-label="${name}" title="${name}" data-detail="${detail}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join("")}</div>
      <div class="board-readout" aria-live="polite"><h3 data-part-name>ATmega328P</h3><p data-part-detail>The main microcontroller. It runs the uploaded sketch and controls the I/O pins.</p><a href="https://docs.arduino.cc/hardware/uno-rev3/">Arduino Uno R3 documentation</a></div>
    </div>
  </div>
</section>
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
</section><script src="field-lab.js" defer></script>`;
