// All narrative and project links are static HTML, including the WebGL fallback.
export const switches = `<div class="switches" hidden>
<button id="night" role="switch" aria-checked="false" title="Change site lighting">Night</button>
<button id="sound" role="switch" aria-checked="false" title="Enable control clicks">Sound</button></div>`;

export const landing = `<section class="campus" data-scene="campus">
<canvas aria-hidden="true"></canvas>
<div class="identity">
<div class="drafter"><svg viewBox="0 0 112 58" aria-label="AK" role="img">
<path d="M0 7H112M0 50H112M10 0V58M54 0V58M65 0V58M102 0V58" stroke-dasharray="3 2"/>
<path d="M10 50L32 7L54 50M17 36H47M65 7V50M102 7L65 33M81 22L103 50" pathLength="1"/></svg>
<button hidden id="skip-draft">Skip intro</button></div>
<p class="eyebrow">MECHANICAL ENGINEERING · UVA</p>
<h1>Ashton <br>Kessler</h1>
<p>I study mechanical engineering at the University of Virginia. This portfolio collects my CAD work, composite fabrication, and aerospace projects.</p>
<div class="actions"><a href="#projects">Explore projects ↓</a><a href="resume.html">Résumé ↗</a></div></div>
<div class="scene-bar" hidden><button data-pause>Pause scene</button><button data-view title="Cycle through the site views">Overview</button></div>
</section>
<section id="projects" class="project-links" aria-label="Projects">
<a href="solar-car.html#solar"><small>01 / AERODYNAMICS</small>UVA Solar Car <i>↗</i></a>
<a href="aerospace.html#lunar"><small>02 / SPACE SYSTEMS</small>NASA L’SPACE <i>↗</i></a>
<a href="models.html#arm"><small>03 / KINEMATICS</small>Robotic arm <i>↗</i></a>
</section>`;

const range = (name,label,min,max,value,step=1) => `<label>${label}<input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"><output></output></label>`;
const button = (name,label,tip) => `<button data-action="${name}" aria-pressed="false" title="${tip}">${label}</button>`;
const kit = {
 solar:["Solar car","Streamlines illustrate motion only. This is not a flow simulation or a Rivanna 3 model.",
 button("spin","Rotate","Toggle turntable rotation")+button("duct","NACA duct","Focus the camera on the inlet")+
 range("flow","Airspeed",0,4,2)+
 '<div class="selector"><button type="button" data-action="dial" aria-label="Cycle surface mode" title="Turn to change surface mode"></button><select name="surface" aria-label="Surface mode"><option>Solid</option><option>Transparent</option><option>Wireframe</option></select></div>'],
 lunar:["Exploded assembly","This conceptual lunar instrument illustrates how separate layers fit together. It is not the team’s proposal design.",
 range("separate","Separate layers",0,100,45,5)+
 '<label>Component<select name="part"><option>Base</option><option>Equipment deck</option><option>Cover</option></select></label>'],
 arm:["Robotic arm","A separate motion study with simulated joint angles. The original CAD files remain in the viewer below.",
 button("pick","Pick and place","Run a transfer between the two pads")+button("track","Track pointer","Move across the scene to steer the arm")+
 range("base","Base",-75,75,0)+range("shoulder","Shoulder",25,90,58)+range("elbow","Elbow",-115,-30,-85)]
};
export function station(id){
 const [title,description,controls]=kit[id];
 return `<section class="bench" id="${id}" data-scene="${id}" aria-label="${title}">
 <div class="bench-heading"><small>ILLUSTRATIVE GEOMETRY</small><h2>${title}</h2><p>${description}</p></div>
 <div class="scope" hidden><canvas tabindex="0" aria-label="${title}. Drag horizontally or use left and right arrows to change the view."></canvas>
 <span class="callout"></span><span class="dimension" aria-hidden="true"></span></div>
 <div class="console" hidden>${controls}<button data-action="reset" title="Restore initial settings">Reset</button></div>
 <p class="readout">Interactive view requires JavaScript and WebGL. All project material remains available on this page.</p></section>`;
}
