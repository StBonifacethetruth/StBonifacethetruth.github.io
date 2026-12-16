import * as T from "three";
import {box,mesh,group,drum,pi,rad,clamp,line} from "./engine.js";
const silver=0xd0dee1,ink=0x20303d,orange=0xf47c35,gold=0xd09b46;
const V=(...v)=>new T.Vector3(...v);
const ease=t=>t*t*(3-2*t);

// Replacements inherit the same local coordinate frames as their proxy groups.
// Load only on intersection and only when the manifest contains an entry.
async function assets(slots){
 const files=(await import("./models.js")).default;
 const keys=Object.keys(slots).filter(k=>files[k]);
 if(!keys.length)return;
 const {GLTFLoader}=await import("three/addons/loaders/GLTFLoader.js");
 const loader=new GLTFLoader();
 await Promise.all(keys.map(async key=>{
  try{
   const {scene}=await loader.loadAsync("assets/"+files[key]);
   slots[key].clear().add(scene);
  }catch{console.warn("Using illustrative geometry for "+key)}
 }));
}
export async function study(ctx,id){
 const {scene,el,camera,canvas,reduced}=ctx;
 const world=group(scene),panel=el.querySelector(".console");
 const input=name=>panel.querySelector('[name="'+name+'"]');
 const action=name=>panel.querySelector('[data-action="'+name+'"]');
 const note=el.querySelector(".callout"),info=el.querySelector(".readout");
 let angle=0,goal=0,drag=null;
 const setNote=text=>{
  if(note.textContent===text)return;
  note.textContent=text;
  if(!reduced.matches)note.animate([{opacity:0,translate:"-10px 0"},{opacity:1,translate:"0 0"}],{duration:280});
 };
 const tell=text=>{if(info.textContent!==text)info.textContent=text};
 const controls={input,action,setNote,tell,world,turn:v=>{goal=v},...ctx};
 const study=await ({solar,lunar,arm})[id](controls);
 const adjust=d=>{study.stop?.();goal+=d};
 canvas.addEventListener("pointerdown",e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{
  const r=canvas.getBoundingClientRect();
  if(study.track?.((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height))return;
  if(drag!==null){adjust((e.clientX-drag)*.012);drag=e.clientX}
 });
 canvas.onlostpointercapture=()=>{drag=null};
 canvas.onkeydown=e=>{
  if(["ArrowLeft","ArrowRight"].includes(e.key)){
   e.preventDefault();adjust(e.key==="ArrowRight"?.2:-.2);
  }
 };
 action("reset").onclick=()=>{
  panel.querySelectorAll("input").forEach(e=>e.value=e.defaultValue);
  panel.querySelectorAll("select").forEach(e=>e.selectedIndex=0);
  goal=0;study.reset();
 };
 panel.hidden=false;canvas.parentElement.hidden=false;el.classList.add("opened");
 study.reset();
 return {span:a=>Math.max(study.height,study.width/a),update(dt){
  const k=reduced.matches?1:1-Math.exp(-dt*9);
  angle+=(goal-angle)*k;
  world.rotation.y=angle;
  const moving=study.frame(dt,k);
  for(const input of panel.querySelectorAll("input")){
   const out=input.nextElementSibling;
   const value=input.name==="flow"?["Off","Low","Med","High","Max"][input.value]:input.value+(id==="arm"?"°":"%");
   if(out.value!==value)out.value=value;
  }
  return moving||Math.abs(goal-angle)>.0005;
 }};
}
async function solar({world,scene,camera,input,action,setNote,tell,turn,reduced}){
 const body=group(world),shell=group(body);
 // Loft with a narrow nose, rounded shoulders and a tapered tail.
 const points=[],indices=[];
 for(let i=0;i<=36;i++){
  const u=i/36,w=Math.pow(Math.sin(pi*u),.38);
  for(let j=0;j<32;j++){
   const a=j*pi/16;
   points.push(6*u-3,.53+.32*w*Math.sin(a),1.22*w*Math.cos(a));
   if(i){
    const b=(i-1)*32+j,c=(i-1)*32+(j+1)%32;
    indices.push(b,b+32,c,c,b+32,c+32);
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
 const skin=mesh(shell,geo,silver);skin.material.side=T.DoubleSide;
 const dome=mesh(shell,new T.SphereGeometry(1,36,18),0x28576b,.38,.81,0);
 dome.scale.set(.93,.57,.49);dome.material.roughness=.15;
 for(const z of [-.84,.84])for(const x of [-1.64,1.64]){
  const wheel=drum(shell,ink,x,.37,z,.37,.23);wheel.rotation.x=pi/2;
  drum(shell,silver,x,.37,z,.19,.25).rotation.x=pi/2;
 }
 for(let i=-7;i<=7;i++)for(let j=-3;j<=3;j++){
  const x=i*.32,z=j*.246;
  if((x-.38)**2+z*z*3<.96 || (x/2.67)**2+z*z>1.02)continue;
  const y=.53+.32*Math.sqrt(Math.max(.01,Math.sin(pi*(x+3)/6)**.76-(z/1.22)**2));
  const cell=box(shell,0x204c70,x,y+.018,z,.30,.022,.227);
  cell.rotation.x=z*.28;cell.rotation.z=-x*.055;
 }
 const duct=group(shell,-1,.643,1.16);duct.rotation.x=-.42;
 const shape=new T.Shape();shape.moveTo(-.58,0);shape.bezierCurveTo(.12,-.015,.06,-.126,.44,-.126);
 shape.lineTo(.44,.126);shape.bezierCurveTo(.06,.126,.12,.015,-.58,0);
 mesh(duct,new T.ShapeGeometry(shape),0x091923).material.side=T.DoubleSide;
 box(duct,orange,.45,0,.018,.055,.29,.05);
 await assets({car:shell});
 const flow=group(world);
 const streams=[];
 for(let i=-4;i<=4;i++){
  const path=new T.CatmullRomCurve3(Array.from({length:31},(_,j)=>{
   const x=j/3-5;
   return V(x,.63+(1.03-.035*i*i)*Math.exp(-((x-.22)**2)/5),i*.42);
  }));
  line(flow,path.getPoints(64),0x568c99);
  const beads=Array.from({length:4},()=>mesh(flow,new T.SphereGeometry(.037,8,6),new T.MeshBasicMaterial({color:0x9ff8fb})));
  streams.push({path,beads});
 }
 let spin,focus,theta=0,time=0,close=0,mode;
 function buttons(){
  action("spin").setAttribute("aria-pressed",spin);
  action("duct").setAttribute("aria-pressed",focus);
  setNote(focus?"NACA inlet  /  side detail":"Flow  →  illustrative paths");
  tell(focus?"The dark tapered recess represents a flush inlet. Select NACA duct again for the full car.":"Drag to rotate. Airspeed controls tracer animation only.");
 }
 function stop(){spin=focus=false;buttons()}
 action("spin").onclick=()=>{spin=!spin;focus=false;buttons()};
 action("duct").onclick=()=>{focus=!focus;spin=false;theta=0;turn(0);buttons()};
 function material(){
  mode=input("surface").selectedIndex;
  input("surface").previousElementSibling.style.rotate=(mode-1)*65+"deg";
  shell.traverse(o=>{
   if(!o.isMesh)return;
   for(const m of [].concat(o.material)){
    m.wireframe=mode===2;m.transparent=mode===1;m.opacity=mode===1?.38:1;
    m.depthWrite=mode!==1;m.needsUpdate=true;
   }
  });
 }
 input("surface").oninput=material;
 action("dial").onclick=()=>{input("surface").selectedIndex=(mode+1)%3;material()};
 reduced.addEventListener("change",()=>{if(reduced.matches)stop()});
 return {width:10.7,height:5.1,stop,reset(){theta=0;focus=false;spin=!reduced.matches;material();buttons()},frame(dt,k){
  if(spin)theta+=dt*.24;
  body.rotation.y=flow.rotation.y=theta;
  close+=(Number(focus)-close)*k;
  const rate=+input("flow").value;
  flow.visible=rate>0&&close<.5;
  if(!reduced.matches)time+=dt*rate*.095;
  if(flow.visible)streams.forEach(({path,beads},i)=>beads.forEach((b,j)=>path.getPoint((time+j/4+i*.076)%1,b.position)));
  camera.position.set(-4+close*3,4.6-close*2,9);
  camera.lookAt(-close,.65,1.1*close);camera.zoom=1+close*3.3;camera.updateProjectionMatrix();
  return spin||(!reduced.matches&&flow.visible)||Math.abs(close-Number(focus))>.001;
 }};
}
async function lunar({world,scene,camera,input,setNote,tell,renderer,sun,small}){
 const parts=[0,1,2].map(()=>group(world));
 const [base,deck,cover]=parts;
 drum(base,silver,0,0,0,1.45,.25);
 for(let i=0;i<6;i++){
  const leg=group(base);leg.rotation.y=i*pi/3;
  box(leg,ink,1.24,-.34,0,.17,.87,.17).rotation.z=.58;
  drum(leg,gold,1.5,-.71,0,.24,.1);
  drum(leg,orange,1.25,.16,0,.085,.08);
 }
 drum(deck,ink,0,0,0,1.31,.22);
 for(let i=0;i<8;i++){
  const part=group(deck);part.rotation.y=i*pi/4;
  box(part,gold,.88,.28,0,.51,.46,.55);
 }
 drum(deck,silver,0,.3,0,.47,.54);
 drum(cover,silver,0,0,0,1.39,.16);
 drum(cover,gold,0,.15,0,1.27,.16);
 drum(cover,ink,0,.32,0,.52,.3);
 await assets({base,deck,cover});
 renderer.shadowMap.enabled=!small.matches;
 sun.position.set(-5,6,3);sun.castShadow=true;sun.shadow.normalBias=.025;
 world.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 const stars=Array.from({length:440},(_,i)=>V(Math.sin(i*237)*15,Math.cos(i*47)*12,-14));
 scene.add(new T.Points(new T.BufferGeometry().setFromPoints(stars),new T.PointsMaterial({color:0xf3f4fa,size:1.4,sizeAttenuation:false})));
 const floor=mesh(scene,new T.CircleGeometry(8,56),0x40424b,0,-.79,0);floor.rotation.x=-pi/2;floor.receiveShadow=true;
 for(let i=0;i<72;i++){
  const r=2.8+(i%11)*.45;
  const rock=mesh(scene,new T.DodecahedronGeometry(.12+(i%7)*.053),0x919298,r*Math.cos(i*7),-.79,r*Math.sin(i*7));
  rock.scale.y=.62;rock.castShadow=true;
 }
 const leader=line(scene,[V(),V(),V()],0xffad62);
 const dot=mesh(scene,new T.SphereGeometry(.067),new T.MeshBasicMaterial({color:0xffad62}));
 let gap=0,marker=0;
 const descriptions=["The base carries the feet and provides attachment points for the deck.","The deck groups equipment around a central opening.","The removable cover gives access to the equipment beneath it."];
 function label(){
  const i=input("part").selectedIndex;
  setNote("0"+(i+1)+" / "+input("part").value);tell(descriptions[i]);
 }
 input("part").onchange=label;
 camera.position.set(4,4.8,9);camera.lookAt(0,1.9,0);
 return {width:6,height:7.6,reset:label,frame(dt,k){
  const target=+input("separate").value/100;
  gap+=(target-gap)*k;
  deck.position.y=.29+gap*1.65;cover.position.y=.97+gap*3.3;
  const y=parts[input("part").selectedIndex].position.y;
  marker+=(y-marker)*k;dot.position.set(-.86,marker,.94);
  leader.geometry.setFromPoints([dot.position,V(-1.9,marker+.64,1),V(-2.5,marker+.64,1)]);
  return Math.abs(gap-target)+Math.abs(marker-y)>.001;
 }};
}

// Two equal links, local +X along each link. Yaw is about world Y.
async function arm({world,camera,input,action,setNote,tell}){
 drum(world,0x354b54,0,-.09,0,3.06,.15);
 const arc=new T.EllipseCurve(0,0,2.84,2.84,0,pi*2);
 line(world,arc.getPoints(90).map(p=>V(p.x,0,p.y)),0x779396);
 const pedestal=group(world),yaw=group(world,0,.62,0),shoulder=group(yaw);
 const upper=group(shoulder),elbow=group(shoulder,1.6),forearm=group(elbow),wrist=group(elbow,1.6);
 const gripper=group(wrist);
 drum(pedestal,ink,0,.15,0,.72,.3);
 drum(pedestal,silver,0,.39,0,.53,.22);
 drum(pedestal,orange,0,.53,0,.41,.09);
 for(const link of [upper,forearm]){
  box(link,orange,.8,0,0,1.6,.35,.36);
  box(link,ink,.82,.185,0,1,.04,.19);
  for(const end of [0,1.6]){
   drum(link,ink,end,0,0,.29,.47).rotation.x=pi/2;
   drum(link,silver,end,0,0,.19,.51).rotation.x=pi/2;
  }
 }
 box(gripper,ink,0,-.18,0,.52,.14,.24);
 const fingers=[-1,1].map(s=>box(wrist,silver,s*.25,-.37,0,.06,.29,.2));
 await assets({pedestal,upper,forearm,gripper});
 const radius=2.24,offset=49*rad;
 const pads=[1,-1].map(s=>V(radius*Math.cos(offset),.25,s*radius*Math.sin(offset)));
 for(const p of pads){
  drum(world,ink,p.x,.04,p.z,.54,.08);
  drum(world,0x6eaaaa,p.x,.085,p.z,.46,.01);
 }
 const block=box(world,0x66e5cb,0,0,0,.32,.32,.32);
 const joints=["base","shoulder","elbow"].map(input);
 let mode="",time=0,pose=[0,58,-85],target=pose.slice(),from=0;
 function setMode(m){
  mode=m;time=0;
  for(const key of ["pick","track"])action(key).setAttribute("aria-pressed",key===m);
  setNote(m==="pick"?"Auto / transfer":m==="track"?"Tracking / limited reach":"Manual / joint angles");
  tell(m==="track"?"Move horizontally to turn the base and vertically to raise the arm. Sliders return to manual control.":"Simulated angles only. Drag to orbit or adjust each joint independently.");
 }
 for(const key of ["pick","track"])action(key).onclick=()=>setMode(mode===key?"":key);
 joints.forEach(j=>j.oninput=()=>{setMode("");target=joints.map(i=>+i.value)});
 camera.position.set(2.9,4.4,9);camera.lookAt(.42,1.5,0);
 // Solve the elbow-down pose for a specified wrist height above a pad.
 function solve(deg,h){
  const y=h-.62;
  const bend=Math.acos(clamp((radius*radius+y*y)/5.12-1,-1,1));
  return [deg,(Math.atan2(y,radius)+bend/2)/rad,-bend/rad];
 }
 let initial=pose;
 return {width:8.3,height:6.9,reset(){
  setMode("");pose=target=joints.map(i=>+i.value);from=0;
 },track(x,y){
  if(mode!=="track")return false;
  target=[(x-.5)*135,85-y*46,-94+y*21];return true;
 },frame(dt,k){
  let grip=false;
  if(mode==="pick"){
   if(time===0)initial=pose.slice();
   time+=dt*.91;
   const a=from? -49:49;
   const steps=[initial,solve(a,1.68),solve(a,.62),solve(a,.62),solve(a,1.68),solve(-a,1.68),solve(-a,.62),solve(-a,.62),solve(-a,1.68)];
   const i=Math.min(7,Math.floor(time)),f=ease(Math.min(1,time-i));
   target=steps[i].map((v,n)=>T.MathUtils.lerp(v,steps[i+1][n],f));
   grip=time>=2.5&&time<6.5;
   if(time>=8){from=1-from;setMode("")}
  }
  // Stop the wrist before it intersects the table, even at manual extremes.
  const lowerY=(.54-.62)/1.6-Math.sin(target[1]*rad);
  const limit=Math.asin(clamp(lowerY,-1,1))/rad-target[1];
  target[2]=Math.max(target[2],Math.ceil(limit));
  if(!mode&&+joints[2].value<target[2]-.01)joints[2].value=Math.round(target[2]);
  pose=pose.map((v,i)=>clamp(v+(target[i]-v)*(mode==="pick"?1:k),+joints[i].min,+joints[i].max));
  if(mode)joints.forEach((j,i)=>j.value=Math.round(pose[i]));
  yaw.rotation.y=pose[0]*rad;shoulder.rotation.z=pose[1]*rad;elbow.rotation.z=pose[2]*rad;
  wrist.rotation.z=-shoulder.rotation.z-elbow.rotation.z;
  fingers.forEach((finger,i)=>finger.position.x=(i?1:-1)*(grip?.19:.28));
  if(grip)block.position.copy(world.worldToLocal(wrist.localToWorld(V(0,-.37,0))));
  else block.position.copy(pads[mode==="pick"&&time>=6.5?1-from:from]);
  return mode==="pick"||pose.some((v,i)=>Math.abs(v-target[i])>.01);
 }};
}
