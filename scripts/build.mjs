import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const projectRoot = resolve(process.env.PORTFOLIO_SOURCE || root);
const output = resolve(process.argv[2] || join(root, "_site"));
const repository = process.env.PORTFOLIO_REPOSITORY || process.env.GITHUB_REPOSITORY || "";
const branch = process.env.GITHUB_REF_NAME || "main";
const upstream = /^[\w.-]+\/[\w.-]+$/.test(repository) ? "https://github.com/" + repository : "";
const skip = new Set(["node_modules", "site", "scripts", "dist", "_site", basename(output)]);
const supported = new Set([".stl", ".obj", ".step", ".stp", ".iges", ".igs", ".sldprt", ".sldasm", ".slddrw", ".f3d", ".f3z", ".3mf", ".dxf", ".dwg", ".gltf", ".glb", ".x_t", ".x_b", ".ply", ".ipt", ".iam"]);
const browserFormats = new Set([".stl", ".obj", ".3mf"]);
const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const urlPath = value => value.split("/").map(encodeURIComponent).join("/");
const anchor = (href, label, extra = "") => `<a href="${escape(href)}"${extra}>${escape(label)}</a>`;
const folderUrl = folder => upstream + "/tree/" + encodeURIComponent(branch) + "/" + urlPath(folder);
const fileUrl = file => upstream + "/blob/" + encodeURIComponent(branch) + "/" + urlPath(file);
const fileList = items => `<ul class="files">${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
const routes = [
  ["index.html","Home", "↺", "Reset latch"],
  ["models.html","Models", "◉", "Marble gate"],
  ["solar-car.html","Solar car", "∕", "Seesaw lever"],
  ["aerospace.html","Aerospace", "✳", "Ratchet wheel"],
  ["enterprise.html","Enterprise", "▣", "Drop weight"],
  ["contact.html","Contact", "●", "Plunger"],
  ["files.html","Repository", "≋", "Diverter"]
];
const entries = await readdir(projectRoot,{withFileTypes:true});
const folders = entries.filter(entry => entry.isDirectory() && !entry.name.startsWith(".") && !skip.has(entry.name)).map(entry=>entry.name).sort((a,b)=>a.localeCompare(b));
const model = folders.find(name => name.toLowerCase() === "model");

const directoryRoutes = folders.filter(folder => folder !== model).map(folder => {
  const route = "folder-" + Buffer.from(folder).toString("hex") + ".html";
  const icons = ["◆", "⊕", "⌑"];
  return [route, folder, icons[folders.indexOf(folder) % icons.length], folder + " selector"];
});
const machineRoutes = [...routes, ...directoryRoutes];
const stops = machineRoutes.map((_, index) => Math.round(65 + index * 870 / (machineRoutes.length - 1)));

function diagram() {
  const paths = stops.map((x,i)=>`<path data-track="${i}" d="M${x} 330 L${x} 300 Q${x} 284 500 278 C770 272 865 242 816 198 L594 173 Q540 167 504 132 L406 109 L290 88 Q216 75 209 53" visibility="hidden"/>`).join("");
  return `<svg viewBox="0 0 1000 358" aria-hidden="true">
    <path class="track" d="M209 53 Q216 75 290 88 L406 109 L504 132 Q540 167 594 173 L816 198 C865 242 770 272 500 278"/>
    <path class="rail" d="M209 66 Q228 83 287 99 L399 122 L498 145 Q543 180 594 184 L812 209 C837 239 750 260 500 289"/>
    <path class="rail" d="M121 235h733M166 235v30m680-30v30" opacity=".34"/>
    <g class="part"><path class="svg-part" d="M176 35h50v17l-13 18h-24l-13-18z"/><circle class="svg-accent" cx="203" cy="49" r="11"/></g>
    <g class="part"><path class="svg-part" d="M331 140l152 21-3 12-152-22zM396 178l19 57h-38z"/><circle class="svg-accent" cx="396" cy="181" r="10"/></g>
    <g class="part"><circle class="svg-part" cx="592" cy="174" r="42"/><path class="rail" d="M592 138v72m-36-36h72m-62-26 52 52m0-52-52 52"/><circle class="svg-accent" cx="592" cy="174" r="10"/></g>
    <g class="part"><path class="svg-part" d="M477 260h46v37h-46z"/><path class="rail" d="M482 271h36m-18-10v37"/></g>
    <text class="svg-label" x="110" y="27">MARBLE GATE</text><text class="svg-label" x="317" y="208">SEESAW</text><text class="svg-label" x="624" y="136">RATCHET</text><text class="svg-label" x="531" y="309">ROUTING GATE</text>
    ${stops.map(x=>`<path class="rail" opacity=".52" d="M500 288 Q${x} 290 ${x} 311v17"/><circle class="svg-accent" cx="${x}" cy="332" r="9"/>`).join("")}
    ${paths}<circle class="ball" r="9" visibility="hidden"/>
  </svg>`;
}

function machine(page) {
  const controls = machineRoutes.map(([href,label,icon,control],index)=>`<a class="trigger" aria-label="${escape(control)}: ${escape(label)}" data-route="${index}" data-label="${escape(label)}" href="${href}"${page===href?' aria-current="page"':""}><span class="switch" aria-hidden="true">${icon}</span>${escape(label)}</a>`).join("");
  return `<figure class="machine"><figcaption class="machine-title"><strong>Rube Goldberg machine</strong><span class="figure-label">Choose a control to route the marble</span></figcaption><div class="bench">${diagram()}</div><div class="triggers">${controls}</div><p class="status" role="status"></p></figure>`;
}

function page(path, title, body, scripts = "") {
  const navigation = routes.slice(1).map(([href,label])=>anchor(href,label,href===path?' aria-current="page"':"")).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Ashton Kessler’s mechanical engineering portfolio."><title>${escape(title)} · Ashton Kessler</title><link rel="stylesheet" href="style.css"><script src="machine.js" defer></script>${scripts}</head>
<body><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="index.html">Ashton Kessler</a><nav aria-label="Site navigation">${navigation}</nav></header><main id="main">${body}<div class="subnav">${machine(path)}</div></main><footer>The Engineering Frontier · University of Virginia</footer></body></html>`;
}

const heading = (caption,title,summary) => `<div class="intro"><div><p class="eyebrow">${caption}</p><h1>${title}</h1></div><p>${summary}</p></div>`;
const prose = html => `<div class="content">${html}</div>`;
const folderLinks = folders.map(folder=>[folder,folder===model?"models.html":directoryRoutes.find(route=>route[1]===folder)[0]]);
const listFolders = folderLinks.length ? `<ul class="folder-grid">${folderLinks.map(([name,href])=>`<li>${anchor(href,name)}</li>`).join("")}</ul>` : "<p>Repository folders will appear here when the site is built with the project checkout.</p>";

async function walk(folder) {
  const items = await readdir(join(projectRoot,folder),{withFileTypes:true});
  const results = await Promise.all(items.filter(item=>!item.name.startsWith(".")).map(item=>{
    const path = folder + "/" + item.name;
    return item.isDirectory() ? walk(path) : item.isFile() ? [path] : [];
  }));
  return results.flat().sort();
}

await mkdir(output,{recursive:true});
for(const file of ["style.css","machine.js","viewer.js"]) await cp(join(root,"site",file),join(output,file));
const save = (path,title,html,scripts) => writeFile(join(output,path),page(path,title,html,scripts));
await writeFile(join(output,".nojekyll"),"");
await save("index.html","Home",heading("MECHANICAL ENGINEERING · UVA","Ashton<br>Kessler","I study mechanical engineering at the University of Virginia. This portfolio collects my CAD work, composite fabrication, and aerospace projects."));
await save("solar-car.html","Solar car",heading("DESIGN &amp; FABRICATION","UVA Solar Car","Aerobodies and Composites Team")+prose("<p>I model parts in Onshape and help turn those designs into physical prototypes. In the shop, I work on carbon-fiber wet layups, adhesive bonding, repairs, and assembly.</p><p>The team has given me a chance to see how CAD decisions carry through to the layup and the finished part.</p>"));
await save("aerospace.html","Aerospace",heading("MISSION DESIGN","Aerospace","NASA L’SPACE and Virginia Aerospace Science and Technology Scholars")+prose("<section><h2>NASA L’SPACE</h2><p>In the Proposal Writing and Evaluation Experience Academy, I worked with an interdisciplinary team on a proposal exploring Whipple shield technology.</p></section><section><h2>VASTS</h2><p>I completed coursework in mission design, rocketry, technical writing, and graphic design, followed by a summer academy at Christopher Newport University and NASA Langley.</p></section>"));
await save("enterprise.html","Enterprise",heading("PRODUCT DEVELOPMENT","Victory Thread Co.","A small custom clothing business I started in 2026.")+prose("<p>I design and produce clothing, work with suppliers, and handle pricing, product quality, and local partnerships. Running the business gives me practice balancing what a customer wants with what I can make consistently and affordably.</p>"));
const includeResume = process.env.INCLUDE_PRIVATE_RESUME === "1";
if (includeResume) await cp(join(root,"dist","Ashton_Kessler_UVA_Resume.docx"),join(output,"Ashton_Kessler_UVA_Resume.docx"));
await save("contact.html","Contact",heading("CONTACT","Get in touch","Engineering, research, and collaboration")+prose(`<p>${anchor("https://www.linkedin.com/in/ashton-kessler-94663b309","LinkedIn")}${includeResume ? " · " + anchor("mailto:ashton.p.kessler@gmail.com","Email") + " · " + anchor("Ashton_Kessler_UVA_Resume.docx","Download résumé"," download") : ""}</p>`));
await save("files.html","Repository",heading("PROJECT FILES","Repository","Browse project folders and open their source files on GitHub.")+prose((upstream?`<p>${anchor(upstream,"Open source repository")}</p>`:"")+listFolders));

const cadFiles = model ? (await walk(model)).filter(file=>supported.has(extname(file).toLowerCase())) : [];
const models = [];
for (const file of cadFiles) {
  const extension=extname(file).toLowerCase();
  const details=await stat(join(projectRoot,file));
  const size=details.size;
  const contents=await import("node:fs/promises").then(fs=>fs.open(join(projectRoot,file)));
  let lfsPointer;
  try {
    const prefix=Buffer.alloc(43);
    const {bytesRead}=await contents.read(prefix);
    lfsPointer=prefix.subarray(0,bytesRead).toString().startsWith("version https://git-lfs.github.com/spec/v1");
  } finally { await contents.close(); }
  const copy = !lfsPointer && size<=50*1024*1024;
  const url = urlPath("cad/" + file);
  if(copy) {
    const destination=join(output,"cad",file);
    await mkdir(dirname(destination),{recursive:true});
    await cp(join(projectRoot,file),destination);
  }
  models.push({file,extension,url:copy?url:"",preview:copy && size<=15*1024*1024 && browserFormats.has(extension)});
}
const previews = models.filter(item=>item.preview);
const viewer = previews.length ? `<section class="viewer"><label for="model-choice">Preview a mesh</label> <select id="model-choice">${previews.map(item=>`<option value="${escape(item.url)}" data-format="${escape(item.extension)}">${escape(item.file)}</option>`).join("")}</select><canvas tabindex="0" aria-label="3D mesh preview. Drag, or use the arrow keys to rotate."></canvas><button type="button" data-reset>Reset view</button><p data-view-status role="status">Drag the model or use the arrow keys to rotate.</p></section>` : "";
const listing = models.length ? fileList(models.map(item=>`${escape(item.file)} ${item.url?anchor(item.url,"Download"," download"):""} ${upstream?anchor(fileUrl(item.file),"View on GitHub"):""}`)) : "<p>CAD files will appear here when a Model directory is present in the project checkout.</p>";
await save("models.html","Models",heading("CAD LIBRARY","Models","Browse CAD source files. 3MF, STL, and OBJ meshes can be rotated in the browser when available.")+prose(viewer+listing+(model&&upstream?`<p>${anchor(folderUrl(model),"Open the Model directory on GitHub")}</p>`:"")),previews.length?'<script src="viewer.js" defer></script>':"");

for (const [folder,destination] of folderLinks) {
  if(folder===model) continue;
  const files=await walk(folder);
  const items=files.map(file=>upstream?anchor(fileUrl(file),file.slice(folder.length+1)):escape(file.slice(folder.length+1)));
  await save(destination,folder,heading("REPOSITORY DIRECTORY",escape(folder),`${files.length} ${files.length===1?"file":"files"}`)+prose((upstream?`<p>${anchor(folderUrl(folder),"Open directory on GitHub")}</p>`:"")+fileList(items)));
}
console.log(`Built ${7 + folderLinks.filter(([folder])=>folder!==model).length} pages and indexed ${models.length} CAD files.`);
