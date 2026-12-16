import * as T from "three";
import {group,box,drum,mesh,pi} from "./engine.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";

// Bake static architecture and repeated landscape details into one vertex-colour draw.
function bake(parent){
 parent.updateWorldMatrix(true,true);
 const inverse=parent.matrixWorld.clone().invert(),parts=[];
 parent.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  g.deleteAttribute("uv");g.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
  const colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i);
  g.setAttribute("color",new T.BufferAttribute(colors,3));parts.push(g);
 });
 parent.clear();
 const model=mesh(parent,mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));
 model.castShadow=model.receiveShadow=true;
 parts.forEach(g=>g.dispose());
}
export function campus({el,scene,camera,sun,sky,renderer,reduced,small}){
 const ground=group(scene),park=group(ground),windows=group(scene);
 park.rotation.y=windows.rotation.y=-.36;
 const white=0xe9e7db,ink=0x244254,rust=0xee672d;
 let seed=43;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 // Jagged ridgelines recede through fog. Heights are in scene units.
 scene.fog=new T.FogExp2(0xc0d5dc,.013);
 for(let j=0;j<3;j++){
  const geo=new T.PlaneGeometry(90,12,65,7);
  geo.rotateX(-pi/2);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),t=(6-z)/12;
   const ridge=5+Math.sin(x*.44+j*4)*1.65+Math.cos(x*.8-j)*.72+Math.cos(x*.13)*1.4;
   p.setXYZ(i,x+rand()*.85,t*(ridge+rand()*1.9-j*1.1)*.61-.35,z-23+j*6);
  }
  geo.computeVertexNormals();
  mesh(ground,geo,[0x6b8899,0x557583,0x3c6662][j]);
 }
 box(ground,0x789580,0,-.4,4,90,.7,34);
 box(park,0x929d99,1,0,1,14,.09,8);
 box(park,0x475860,0,.03,5,62,.1,1.6);
 for(let x=-22;x<24;x+=1.8)box(park,white,x,.09,5,.85,.02,.05);
 for(let i=0;i<155;i++){
  const x=rand()*36-16,z=rand()*21-9;
  if(z>-4&&z<12&&x>-10&&x<10)continue;
  const h=.5+rand()*1.6;
  mesh(ground,new T.ConeGeometry(h*.24,h,6),[0x204a43,0x396454,0x456f5a][i%3],x,h/2,z);
 }
 const lit=new T.MeshBasicMaterial({color:0x547887});
 for(const [x,z,w,h,d] of [[1,-.4,7.4,2.35,4.5],[5,.25,2.6,3.55,3],[-3,.5,2.4,1.5,3.2]]){
  box(park,white,x,h/2,z,w,h,d);
  box(park,ink,x,h,z,w+.18,.16,d+.18);
  box(park,0xbecacb,x,h+.09,z,w-.16,.05,d-.16);
  box(park,ink,x,h-.54,z,w+.04,.56,d+.04);
  for(let a=-w/2+.29;a<w/2-.18;a+=.55)
   box(windows,lit,x+a,h-.54,z+d/2+.03,.45,.39,.035);
  for(let a=-d/2+.3;a<d/2-.15;a+=.55)
   box(windows,lit,x+w/2+.03,h-.54,z+a,.035,.39,.45);
  box(park,rust,x,h-.94,z,w+.08,.12,d+.08);
  for(let i=-1;i<=1;i++)box(park,0x7a898b,x+i*w*.22,h+.22,z,w*.14,.25,d*.38);
 }
 for(let x=-1.6;x<3.7;x+=1.2){
  box(park,ink,x,.69,1.87,1,1.26,.07);
  for(let j=0;j<5;j++)box(park,0x71858b,x,.25+j*.2,1.92,.9,.16,.04);
 }
 for(let i=0;i<3;i++)for(let k=0;k<6;k++){
  const x=k*1.96-5,z=6.8+i*1.7;
  box(park,ink,x,.4,z,.09,.8,.1);
  const rack=group(park,x,.76,z);rack.rotation.x=.46;
  box(rack,0xe5eced,0,0,0,1.9,.06,1.36);
  for(let j=0;j<4;j++)for(let l=0;l<2;l++)
   box(rack,0x234e77,j*.465-.7,.035,l*.65-.325,.44,.02,.62);
 }
 const rotors=[];
 for(const [x,z,h] of [[-5,-3,6],[1,-5,5.5],[8,-2,7.2],[13,1,5.4]]){
  mesh(ground,new T.CylinderGeometry(.09,.22,h,12),white,x,h/2,z);
  box(ground,white,x,h,z,.44,.4,.9);
  const hub=group(scene,x,h,z+.52);
  rotors.push(hub);
  for(let i=0;i<3;i++){
   const blade=group(hub);blade.rotation.z=i*2*pi/3;
   const b=mesh(blade,new T.CylinderGeometry(.026,.15,h*.395,5),white,0,h*.21,0);
   b.rotation.z=.055;
   box(blade,rust,-.135,h*.39,.01,.067,.15,.055);
  }
  mesh(hub,new T.SphereGeometry(.23,12,10),white);
  hub.rotation.z=rand()*3;hub.traverse(o=>o.castShadow=true);
 }
 bake(ground);
 renderer.shadowMap.enabled=!small.matches;
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,far:70});
 sun.shadow.normalBias=.04;
 const plane=group(scene,0,7.65,-8);
 box(plane,white,0,0,0,1.3,.1,.13);box(plane,white,0,0,0,.23,.055,1.45).rotation.y=-.3;
 box(plane,rust,-.55,.12,0,.17,.24,.06);
 const stars=new T.Points(new T.BufferGeometry().setFromPoints(Array.from({length:320},()=>new T.Vector3(rand()*70-35,rand()*11,-31))),new T.PointsMaterial({size:1.6,transparent:true,sizeAttenuation:false,fog:false}));
 scene.add(stars);
 const day=new T.Color(0xffedd2),blue=new T.Color(0x8ca9ff),dayFog=scene.fog.color.clone(),nightFog=new T.Color(0x101d34);
 // Scroll offsets change the camera only while the campus is in view.
 let depth=0;
 const bar=el.querySelector(".scene-bar"),pause=el.querySelector("[data-pause]"),view=el.querySelector("[data-view]");
 bar.hidden=false;
 let first=true,mode=0,paused=reduced.matches,px=0,py=0,x=0,y=0,zoom=1,t=0,night=+document.documentElement.hasAttribute("data-night");
 const sync=()=>{pause.textContent=paused?"Play scene":"Pause scene";pause.setAttribute("aria-pressed",paused)};
 sync();
 pause.onclick=()=>{paused=!paused;sync()};
 reduced.addEventListener("change",()=>{paused=reduced.matches;sync()});
 view.onclick=()=>{mode=(mode+1)%3;view.textContent=["Overview","Facility","Wind farm"][mode]};
 el.onpointermove=e=>{
  if(e.pointerType==="touch"||paused||reduced.matches)return;
  const r=el.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;
 };
 el.onpointerleave=()=>{px=py=0};
 return {span:a=>Math.max(15.7,small.matches?18/a:28/a),update(dt){
  const k=reduced.matches?1:1-Math.exp(-dt*5),dark=+document.documentElement.hasAttribute("data-night");
  night+=(dark-night)*(reduced.matches?1:1-Math.exp(-dt*3));
  if(!paused){
   depth=reduced.matches?0:Math.max(0,-el.getBoundingClientRect().top)/el.clientHeight;
   t+=dt;rotors.forEach((r,i)=>r.rotation.z-=dt*(.54+i*.04));
  }
  plane.position.x=(t*3+22)%90-20;
  plane.visible=plane.position.x<24;
  stars.material.opacity=night;
  lit.color.setRGB(.07+night*1.7,.18+night*.86,.24+night*.12);
  sun.color.copy(day).lerp(blue,night);
  sun.position.set(-11+night*20,15-night*8,8);
  sun.intensity=2.6-night*2.05;sky.intensity=1.68-night*1.42;
  scene.fog.color.copy(dayFog).lerp(nightFog,night);
  const tx=[1,2,6][mode]-(small.matches?0:camera.right*.39/[1,1.58,1.43][mode]),ty=[3.7,1.65,5.25][mode];
  if(first){x=tx;y=ty;first=false}
  x+=(tx-x)*k;y+=(ty-y)*k;zoom+=([1,1.58,1.43][mode]-zoom)*k;
  camera.zoom=zoom;camera.updateProjectionMatrix();
  camera.position.lerp(new T.Vector3(x+px*4,10.2+py*1.6+depth*1.25,33),camera.position.z? k:1);
  camera.lookAt(x,y,0);
  return !paused||Math.abs(night-dark)+Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(camera.position.x-x-px*4)>.001;
 }};
}
