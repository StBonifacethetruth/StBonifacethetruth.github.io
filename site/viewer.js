const canvas = document.querySelector(".viewer canvas");
const ctx = canvas.getContext("2d");
const picker = document.querySelector("#model-choice");
const status = document.querySelector("[data-view-status]");
let triangles = [];
let pitch = -.32;
let yaw = .48;
let requested;
const cap = 14000;

function decodeSTL(buffer) {
  const view = new DataView(buffer);
  const count = buffer.byteLength >= 84 ? view.getUint32(80, true) : 0;
  if (count && 84 + 50 * count === buffer.byteLength) {
    const mesh = [];
    for (let f=0;f<count;f+=Math.ceil(count/cap)) {
      const offset = 96 + 50*f;
      mesh.push([0,12,24].map(i=>[0,4,8].map(j=>view.getFloat32(offset+i+j,true))));
    }
    return mesh;
  }
  const text = new TextDecoder().decode(buffer);
  const matches = text.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/gi);
  const mesh = [];
  let points = [];
  for (const match of matches) {
    points.push(match.slice(1).map(Number));
    if (points.length===3) {
      mesh.push(points);
      points=[];
      if (mesh.length===cap) break;
    }
  }
  return mesh;
}

function decodeOBJ(buffer) {
  const vertices=[];
  const mesh=[];
  for (const line of new TextDecoder().decode(buffer).split(/\r?\n/)) {
    const [type,...tokens] = line.trim().split(/\s+/);
    if (type==="v") vertices.push(tokens.slice(0,3).map(Number));
    if (type!=="f") continue;
    const face=tokens.map(token=>{
      const i=Number.parseInt(token,10);
      return vertices[i<0 ? vertices.length+i : i-1];
    });
    for (let i=1;i<face.length-1 && mesh.length<cap;i++) mesh.push([face[0],face[i],face[i+1]]);
  }
  return mesh;
}

async function extract3MFModel(buffer) {
  const zip = new DataView(buffer);
  let end = zip.byteLength - 22;
  while (end >= Math.max(0, zip.byteLength - 65557) && zip.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0 || end < zip.byteLength - 65557) throw new Error("Invalid 3MF archive");
  const entries = zip.getUint16(end + 10, true);
  let offset = zip.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  for (let i = 0; i < entries; i++) {
    if (zip.getUint32(offset, true) !== 0x02014b50) throw new Error("Invalid 3MF entry");
    const size = zip.getUint32(offset + 20, true);
    const expanded = zip.getUint32(offset + 24, true);
    const nameLength = zip.getUint16(offset + 28, true);
    const name = decoder.decode(new Uint8Array(buffer, offset + 46, nameLength));
    if (name.toLowerCase() === "3d/3dmodel.model") {
      const method = zip.getUint16(offset + 10, true);
      const local = zip.getUint32(offset + 42, true);
      const start = local + 30 + zip.getUint16(local + 26, true) + zip.getUint16(local + 28, true);
      const bytes = new Uint8Array(buffer, start, size);
      const limit = 24 * 1024 * 1024;
      if (expanded > limit) throw new Error("3MF preview exceeds size limit");
      if (method === 0) return decoder.decode(bytes);
      if (method !== 8) throw new Error("Unsupported 3MF compression");
      const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      let xml = "";
      let total = 0;
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) return xml + decoder.decode();
          total += value.byteLength;
          if (total > limit) throw new Error("3MF preview exceeds size limit");
          xml += decoder.decode(value, { stream: true });
        }
      } finally { await reader.cancel(); }
    }
    offset += 46 + nameLength + zip.getUint16(offset + 30, true) + zip.getUint16(offset + 32, true);
  }
  throw new Error("Missing 3MF mesh");
}

async function decode3MF(buffer) {
  const xml = new DOMParser().parseFromString(await extract3MFModel(buffer), "application/xml");
  const objects = new Map([...xml.getElementsByTagNameNS("*", "object")].map(node => [node.getAttribute("id"), node]));
  const identity = point => point;
  const children = (node, name) => [...node.children].filter(child => child.localName === name);
  function transform(node, next) {
    const values = node.getAttribute("transform")?.trim().split(/\s+/).map(Number);
    if (!values || values.length !== 12 || values.some(value => !Number.isFinite(value))) return next;
    return ([x, y, z]) => next([0, 1, 2].map(i => x * values[i] + y * values[i + 3] + z * values[i + 6] + values[i + 9]));
  }
  const mesh = [];
  let instances = 0;
  function add(id, toWorld, depth) {
    const object = objects.get(id);
    if (!object || depth > 24 || ++instances > 20000 || mesh.length >= cap) return;
    for (const group of children(object, "mesh")) {
      const points = [...group.getElementsByTagNameNS("*", "vertex")].map(node => toWorld(["x", "y", "z"].map(axis => Number(node.getAttribute(axis)))));
      for (const node of group.getElementsByTagNameNS("*", "triangle")) {
        if (mesh.length >= cap) return;
        mesh.push(["v1", "v2", "v3"].map(key => points[Number(node.getAttribute(key))]));
      }
    }
    for (const group of children(object, "components")) {
      for (const node of children(group, "component")) add(node.getAttribute("objectid"), transform(node, toWorld), depth + 1);
    }
  }
  for (const node of xml.getElementsByTagNameNS("*", "item")) add(node.getAttribute("objectid"), transform(node, identity), 0);
  return mesh;
}

function normalize(mesh) {
  const valid=mesh.filter(face=>face.every(point=>point?.length===3 && point.every(Number.isFinite)));
  if (!valid.length) throw new Error("No valid triangles");
  const min=[Infinity,Infinity,Infinity];
  const max=[-Infinity,-Infinity,-Infinity];
  for (const face of valid) for (const point of face) for(let i=0;i<3;i++){
    min[i]=Math.min(min[i],point[i]);
    max[i]=Math.max(max[i],point[i]);
  }
  const size=Math.max(...max.map((value,i)=>value-min[i]));
  if (!Number.isFinite(size) || size===0) throw new Error("Invalid geometry bounds");
  return valid.map(face=>face.map(point=>point.map((value,i)=>(value-(min[i]+max[i])/2)/size)));
}

function draw() {
  if (!ctx) return;
  const ratio=Math.min(devicePixelRatio,2);
  const width=Math.round(canvas.clientWidth*ratio);
  const height=Math.round(canvas.clientHeight*ratio);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  ctx.clearRect(0,0,width,height);
  const scale=Math.min(width,height)*.77;
  const cx=Math.cos(pitch), sx=Math.sin(pitch), cy=Math.cos(yaw), sy=Math.sin(yaw);
  const projected=triangles.map(face=>face.map(([x,y,z])=>{
    const a=x*cy-z*sy, b=x*sy+z*cy;
    return [a,y*cx-b*sx,y*sx+b*cx];
  }));
  projected.sort((a,b)=>a.reduce((sum,p)=>sum+p[2],0)-b.reduce((sum,p)=>sum+p[2],0));
  for (const [a,b,c] of projected) {
    const u=b.map((value,i)=>value-a[i]), v=c.map((value,i)=>value-a[i]);
    const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const light=.35+.65*Math.abs((.4*normal[0]+.45*normal[1]+.8*normal[2])/(Math.hypot(...normal)||1));
    ctx.fillStyle="rgb("+[230,196,130].map(n=>Math.round(n*light)).join(",")+")";
    ctx.strokeStyle="#31483a80";
    ctx.beginPath();
    for (const [x,y] of [a,b,c]) ctx.lineTo(width/2+x*scale,height/2-y*scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

async function load() {
  requested?.abort();
  const request=new AbortController();
  requested=request;
  status.textContent="Loading mesh…";
  triangles=[];
  draw();
  try {
    if(!ctx)throw new Error("Canvas unavailable");
    const response=await fetch(picker.value,{signal:request.signal});
    if (!response.ok) throw new Error("Download failed");
    const buffer=await response.arrayBuffer();
    if (request.signal.aborted) return;
    const format = picker.selectedOptions[0].dataset.format;
    const mesh = format === ".3mf" ? await decode3MF(buffer) : format === ".obj" ? decodeOBJ(buffer) : decodeSTL(buffer);
    if (request.signal.aborted) return;
    triangles = normalize(mesh);
    status.textContent="Drag or use the arrow keys to rotate the preview. The download contains the full model.";
    draw();
  } catch(error) {
    if(!request.signal.aborted)status.textContent="This model could not be previewed. Use the download link below.";
  }
}

let drag;
canvas.addEventListener("pointerdown",event=>{drag=[event.clientX,event.clientY];canvas.setPointerCapture(event.pointerId);});
canvas.addEventListener("pointermove",event=>{
  if(!drag)return;
  yaw+=(event.clientX-drag[0])*.012;
  pitch+=(event.clientY-drag[1])*.012;
  drag=[event.clientX,event.clientY];
  draw();
});
canvas.addEventListener("lostpointercapture",()=>{drag=undefined;});
canvas.addEventListener("keydown",event=>{
  const keys={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
  if(!keys[event.key])return;
  event.preventDefault();
  yaw+=keys[event.key][0];
  pitch+=keys[event.key][1];
  draw();
});
document.querySelector("[data-reset]").addEventListener("click",()=>{pitch=-.32;yaw=.48;draw();});
picker.addEventListener("change",load);
new ResizeObserver(draw).observe(canvas);
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  observer.disconnect();
  if(!requested)load();
 },{rootMargin:"180px"});
 observer.observe(canvas);
}else load();
