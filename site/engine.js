import * as T from "three";
export const pi=Math.PI,clamp=T.MathUtils.clamp,rad=pi/180;
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
const cube=new T.BoxGeometry(),circle=new T.CylinderGeometry(1,1,1,32);
export function mesh(parent,geo,color,x=0,y=0,z=0){
 const mat=color?.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.63,metalness:.12});
 const obj=new T.Mesh(geo,mat);
 obj.position.set(x,y,z);parent.add(obj);return obj;
}
export function box(parent,color,x,y,z,w,h,d){
 const o=mesh(parent,cube,color,x,y,z);o.scale.set(w,h,d);return o;
}
export function drum(parent,color,x,y,z,r,h){
 const o=mesh(parent,circle,color,x,y,z);o.scale.set(r,h,r);return o;
}
export function line(parent,points,color){
 const l=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color}));
 parent.add(l);return l;
}
// Viewport-local render loop. Paused scenes still respond to changes and resize.
export async function start(el,reduced){
 const canvas=el.querySelector("canvas"),id=el.dataset.scene,home=id==="campus";
 const small=matchMedia("(max-width: 900px)");
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!small.matches,powerPreference:"low-power"});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,250);
 const sky=new T.HemisphereLight(0xf2faff,0x89949c,1.9),sun=new T.DirectionalLight(0xffedd5,2.5);
 sun.position.set(5,9,5);scene.add(sky,sun);
 const state={el,scene,camera,sun,sky,small,reduced,renderer,canvas};
 const view=home? (await import("./campus.js")).campus(state):await (await import("./studies.js")).study(state,id);
 let active=false,last=0,frame;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,small.matches?1:1.6));
  renderer.setSize(w,h,false);
  const span=view.span(w/h);
  camera.top=span/2;camera.bottom=-camera.top;camera.right=camera.top*w/h;camera.left=-camera.right;
  camera.updateProjectionMatrix();wake();
 }
 function wake(){
  if(active&&!document.hidden&&!frame) frame=requestAnimationFrame(render);
 }
 function render(now){
  frame=0;
  if(!active||document.hidden)return;
  const dt=Math.min(.1,(now-last)/1000);last=now;
  const again=view.update(dt);
  renderer.render(scene,camera);
  if(home&&!el.classList.contains("ready"))el.classList.add("ready");
  if(again)wake();
 }
 for(const type of ["input","click","pointermove","keydown"])el.addEventListener(type,wake);
 document.querySelector("#night").addEventListener("click",wake);
 document.addEventListener("visibilitychange",wake);
 reduced.addEventListener("change",wake);
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([e])=>{active=e.isIntersecting;wake()}).observe(canvas);
 resize();
}
