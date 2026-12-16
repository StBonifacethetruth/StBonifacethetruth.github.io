const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const night = document.querySelector("#night");
const sound = document.querySelector("#sound");
night.parentElement.hidden = false;
function light(value){
 root.toggleAttribute("data-night",value);
 night.setAttribute("aria-checked",value);
 try { localStorage.setItem("ak-night",String(value)); } catch {}
}
try {light(localStorage.getItem("ak-night")==="true")} catch {}
night.onclick=()=>light(!root.hasAttribute("data-night"));
let audio;
sound.onclick=()=>sound.setAttribute("aria-checked",sound.getAttribute("aria-checked")!=="true");
document.addEventListener("click",event=>{
 if(!event.target.closest("button") || sound.getAttribute("aria-checked")!=="true" || !window.AudioContext)return;
 audio??=new AudioContext();
 const tone=audio.createOscillator(), volume=audio.createGain(), t=audio.currentTime;
 tone.frequency.setValueAtTime(780,t);
 tone.frequency.exponentialRampToValueAtTime(160,t+.042);
 volume.gain.setValueAtTime(.045,t);
 volume.gain.exponentialRampToValueAtTime(.0001,t+.055);
 tone.connect(volume).connect(audio.destination);
 tone.start();tone.stop(t+.06);
});
const still=document.querySelector("[data-photo]");
if(still)root.style.setProperty("--still","url("+still.src+")");
const skip=document.querySelector("#skip-draft");
if(skip && !reduced.matches && !location.hash){
 const end=()=>{skip.hidden=true;skip.parentElement.classList.remove("drafting")};
 skip.hidden=false;skip.parentElement.classList.add("drafting");
 skip.onclick=end;setTimeout(end,1400);
}
const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.add("entered");reveal.unobserve(entry.target);
 }
});
document.querySelectorAll(".interest-card,.project-links a,.content section,.works a,.program-photo,.victory-gallery figure").forEach(el=>reveal.observe(el));
const lazy=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  lazy.unobserve(target);
  import("./engine.js").then(m=>m.start(target,reduced)).catch(()=>{
   const fallback=target.querySelector(".readout");
   if(fallback)fallback.textContent="3D unavailable. Continue below for the original project materials.";
  });
 }
});
document.querySelectorAll("[data-scene]").forEach(el=>lazy.observe(el));

const activity=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle("offstage",!e.isIntersecting);
});
document.querySelectorAll(".solar-system,.field-lab,.gallery").forEach(el=>activity.observe(el));
