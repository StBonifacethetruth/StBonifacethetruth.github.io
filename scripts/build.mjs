import { build as bundle } from "esbuild";
import { moonGlobe } from "./moon-globe.mjs";
import { fieldLab } from "./field-lab.mjs";
import { landerPhoto, solarSystem } from "./orbital.mjs";
import { buildStepPreview } from "./step-preview.mjs";
import { buildGallery } from "./gallery.mjs";
import { cp, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const projectRoot = resolve(process.env.PORTFOLIO_SOURCE || root);
const output = resolve(process.argv[2] || join(root, "_site"));
const repository = process.env.PORTFOLIO_REPOSITORY || process.env.GITHUB_REPOSITORY || "";
const branch = process.env.GITHUB_REF_NAME || "main";
const upstream = /^[\w.-]+\/[\w.-]+$/.test(repository) ? "https://github.com/" + repository : "";
const skip = new Set(["Experience", "Hobbies", "node_modules", "site", "scripts", "dist", "_site", basename(output)]);
const supported = new Set([".stl", ".obj", ".step", ".stp", ".iges", ".igs", ".sldprt", ".sldasm", ".slddrw", ".f3d", ".f3z", ".3mf", ".dxf", ".dwg", ".gltf", ".glb", ".x_t", ".x_b", ".ply", ".ipt", ".iam"]);
const browserFormats = new Set([".stl", ".obj", ".3mf"]);
const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const urlPath = value => value.split("/").map(encodeURIComponent).join("/");
const anchor = (href, label, extra = "") => `<a href="${escape(href)}"${extra}>${escape(label)}</a>`;
const folderUrl = folder => upstream + "/tree/" + encodeURIComponent(branch) + "/" + urlPath(folder);
const fileUrl = file => upstream + "/blob/" + encodeURIComponent(branch) + "/" + urlPath(file);
const fileList = items => `<ul class="files">${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
const routes = [
  ["index.html","Home"],
  ["models.html","Models"],
  ["solar-car.html","Solar car"],
  ["aerospace.html","Aerospace"],
  ["enterprise.html","Enterprise"],
  ["resume.html","Résumé"],
  ["interests.html","Interests"],
  ["contact.html","Contact"]
];
const entries = await readdir(projectRoot,{withFileTypes:true});
const folders = entries.filter(entry => entry.isDirectory() && !entry.name.startsWith(".") && !skip.has(entry.name) && entry.name.trim().toLowerCase() !== "pictures for website").map(entry=>entry.name).sort((a,b)=>a.localeCompare(b));
const model = folders.find(name => name.toLowerCase() === "model");

const directoryRoutes = folders.filter(folder => folder !== model).map(folder => {
  const route = "folder-" + Buffer.from(folder).toString("hex") + ".html";
  return [route, folder];
});
const navigationRobot = '<div class="nav-robot" data-nav-robot aria-hidden="true" hidden><div class="nav-robot-curtain"></div><div class="nav-robot-reach"></div><div class="nav-robot-carriage"><img src="navigation-robot.gif" alt="" width="122" height="129"><span class="nav-robot-jaw"></span></div></div><script src="navigation-robot.js" defer></script>';
function page(path, title, body, scripts = "") {
  const navigation = [...routes.slice(1), ...directoryRoutes].map(([href,label])=>anchor(href,label,href===path?' aria-current="page"':"")).join("");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Ashton Kessler’s mechanical engineering portfolio."><title>${escape(title)} · Ashton Kessler</title><link rel="stylesheet" href="style.css">${scripts}</head>
<body class="${path === "index.html" && body.includes("data-gallery") ? "home-page" : path === "models.html" ? "models-page" : ""}"><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="index.html">Ashton Kessler</a><nav aria-label="Site navigation">${navigation}</nav></header><main id="main">${body}</main><footer>The Engineering Frontier · University of Virginia <a class="nav-robot-credit" href="https://commons.wikimedia.org/wiki/File:Industrial_robots-transparent.gif">Robot photo: Jo Teichmann</a></footer>${navigationRobot}</body></html>`;
}

const heading = (caption,title,summary) => `<div class="intro"><div><p class="eyebrow">${caption}</p><h1>${title}</h1></div><p>${summary}</p></div>`;
const prose = html => `<div class="content">${html}</div>`;
const folderLinks = folders.map(folder=>[folder,folder===model?"models.html":directoryRoutes.find(route=>route[1]===folder)[0]]);

async function walk(folder) {
  const items = await readdir(join(projectRoot,folder),{withFileTypes:true});
  const results = await Promise.all(items.filter(item=>!item.name.startsWith(".")).map(item=>{
    const path = folder + "/" + item.name;
    return item.isDirectory() ? walk(path) : item.isFile() ? [path] : [];
  }));
  return results.flat().sort();
}

await mkdir(output,{recursive:true});
for(const file of ["style.css","gallery.js","viewer.js","orbital.js","field-lab.js","arduino-uno-r3.jpg","apollo-16-orion-cutout.png","webb-cosmic-cliffs.jpg","starship.js","starship-cutout.png","navigation-robot.js","navigation-robot.gif","formula-one.js","formula-one.png","personal-gallery.js"]) await cp(join(root,"site",file),join(output,file));
const save = (path,title,html,scripts) => writeFile(join(output,path),page(path,title,html,scripts));
await cp(join(root, "site", "orbital"), join(output, "orbital"), { recursive: true });
await cp(join(root, "site", "planetary-maps"), join(output, "planetary-maps"), { recursive: true });
await bundle({
  entryPoints: [join(root, "site", "ascii-hero.js")],
  outfile: join(output, "ascii-hero.js"),
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true
});
await cp(join(root, "node_modules", "asciify-engine", "LICENSE"), join(output, "asciify-license.txt"));
await bundle({
  entryPoints: [join(root, "site", "moon-globe.js")],
  outfile: join(output, "moon-globe.js"),
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true
});
await cp(join(root, "node_modules", "three", "LICENSE"), join(output, "three-license.txt"));
await writeFile(join(output,".nojekyll"),"");
const homeIntro = heading("MECHANICAL ENGINEERING · UVA","Ashton<br>Kessler","I study mechanical engineering at the University of Virginia. This portfolio collects my CAD work, composite fabrication, and aerospace projects.");
const gallery = await buildGallery(projectRoot, output, escape, homeIntro, landerPhoto);
const marsGlobe = "<section class=\"moon-globe mars-globe\" aria-labelledby=\"mars-title\"><div class=\"field-lab-inner\"><h2 id=\"mars-title\">Explore Mars</h2><p>Drag to turn the globe and zoom in to explore named features.</p><iframe src=\"https://rkinnett.github.io/mars/\" title=\"Interactive Mars globe by Ryan Kinnett\" loading=\"lazy\" allow=\"fullscreen\"></iframe><p><a href=\"https://rkinnett.github.io/mars/\">Open Mars Explorer by Ryan Kinnett</a></p></div></section>";
await save("index.html", "Home", (gallery || homeIntro) + solarSystem + fieldLab + moonGlobe + marsGlobe);
const solarPhotos = '<div class="solar-photographs">' +
  '<figure class="solar-lead"><img src="https://images.squarespace-cdn.com/content/v1/68b47fa9eb963138b8984ace/555ea3c5-3881-438f-a3ab-855ed5a6046b/54630556597_2371395800_o.jpg?format=1500w" alt="The Rivanna 3 solar car" fetchpriority="high"><figcaption>Rivanna 3</figcaption></figure>' +
  '<p class="solar-credit">Photos from <a href="https://solarcaratuva.com/cars-1">Solar Car at UVA’s vehicle archive</a>.</p></div>';
await save("solar-car.html","Solar car",heading("DESIGN &amp; FABRICATION","UVA Solar Car","Aerobodies and Composites Team")+solarPhotos+prose("<p>I model parts in Onshape and help turn those designs into physical prototypes. In the shop, I work on carbon-fiber wet layups, adhesive bonding, repairs, and assembly.</p><p>The team has given me a chance to see how CAD decisions carry through to the layup and the finished part.</p>"));
async function copyAerospaceAsset(source, name) {
  const directory = join(output, "vasts");
  await mkdir(directory, { recursive: true });
  try {
    await cp(join(projectRoot, source), join(directory, name));
    return true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return false;
  }
}
const vastsPaper = await copyAerospaceAsset("Papers/A.Kessler_VASTS2025_FinalProject.docx", "A.Kessler_VASTS2025_FinalProject.docx")
  ? '<p><a href="vasts/A.Kessler_VASTS2025_FinalProject.docx" download>Download my VASTS final project (Word)</a></p>' : "";
const vastsGraphic = await copyAerospaceAsset("Model/Design Graphic/Shackletongraphic.png", "Shackletongraphic.png")
  ? '<figure class="vasts-graphic"><a href="vasts/Shackletongraphic.png"><img src="vasts/Shackletongraphic.png" alt="Hand-drawn plans for a lunar base at Shackleton Crater" loading="lazy"></a><figcaption>Shackleton Crater lunar base concept. Select the drawing to see it full size.</figcaption></figure>' : "";
const lspaceLogo = await copyAerospaceAsset("Experience/LSPACE_LOGO.png", "LSPACE_LOGO.png")
  ? '<img class="program-logo" src="vasts/LSPACE_LOGO.png" alt="">' : "";
const vastsLogo = await copyAerospaceAsset("Experience/VASTS_LOGO.jpg", "VASTS_LOGO.jpg")
  ? '<img class="program-logo" src="vasts/VASTS_LOGO.jpg" alt="">' : "";
const lspacePhoto = '<figure class="program-photo"><a href="https://www.lspace.asu.edu/"><img loading="lazy" src="https://static.wixstatic.com/media/39ff4a_99493d54a9fb4e93a13fbd2b56a44d4c~mv2.jpg" alt="Lunar imagery from the L’SPACE Academy website"></a><figcaption>Image from <a href="https://www.lspace.asu.edu/">L’SPACE Academy</a>.</figcaption></figure>';
const vastsPhoto = '<figure class="program-photo"><a href="https://vsgc.odu.edu/vasts/"><img loading="lazy" src="https://vsgc.odu.edu/wp-content/uploads/2026/08/Screenshot-2026-08-14-143832.jpg" alt="VASTS Summer Academy program photograph"></a><figcaption>Summer Academy imagery from the <a href="https://vsgc.odu.edu/vasts/">Virginia Space Grant Consortium</a>.</figcaption></figure>';
await save("aerospace.html","Aerospace",heading("MISSION DESIGN","Aerospace","NASA L’SPACE and Virginia Aerospace Science and Technology Scholars")+prose("<section><div class=\"program-heading\">" + lspaceLogo + "<h2>NASA L’SPACE</h2></div><p>In the Proposal Writing and Evaluation Experience Academy, I worked with an interdisciplinary team on a proposal exploring Whipple shield technology.</p>" + lspacePhoto + "</section><section id=\"vasts\"><div class=\"program-heading\">" + vastsLogo + "<h2>VASTS</h2></div><p>I completed coursework in mission design, rocketry, technical writing, and graphic design, followed by a summer academy at Christopher Newport University and NASA Langley.</p>" + vastsPhoto + vastsPaper + vastsGraphic + "</section>"));
await cp(join(root, "site", "victory-thread"), join(output, "victory-thread"), { recursive: true });
const victoryPhotos = '<section class="victory-gallery" aria-labelledby="victory-photos"><h2 id="victory-photos">Poster designs</h2><div class="victory-grid">' +
  '<figure><a href="https://www.instagram.com/p/DV9ja7QCQ5v/"><img src="victory-thread/yorktown-monument.jpg" alt="Yorktown monument poster from Victory Thread Co."></a><figcaption><a href="https://www.instagram.com/p/DV9ja7QCQ5v/">Yorktown monument poster</a></figcaption></figure>' +
  '<figure><a href="https://www.instagram.com/p/DV88UKWFcUM/?img_index=1"><img src="victory-thread/poster-release.jpg" alt="Victory Thread Co. poster release preview"></a><figcaption><a href="https://www.instagram.com/p/DV88UKWFcUM/?img_index=1">Poster collection release</a></figcaption></figure>' +
  '</div><p>From <a href="https://www.instagram.com/victorythreadco/">@victorythreadco on Instagram</a>.</p></section>';
await save("enterprise.html","Enterprise",heading("PRODUCT DEVELOPMENT","Victory Thread Co.","A small custom clothing business I started in 2026.")+prose("<p>I design and produce clothing, work with suppliers, and handle pricing, product quality, and local partnerships. Running the business gives me practice balancing what a customer wants with what I can make consistently and affordably.</p>")+victoryPhotos);
const includeResume = process.env.INCLUDE_PRIVATE_RESUME === "1";
if (includeResume) await cp(join(root,"dist","Ashton_Kessler_UVA_Resume.docx"),join(output,"Ashton_Kessler_UVA_Resume.docx"));
const resumeFilename = "Ashton_Kessler_UVA_Resume.docx";
const resumeGitHub = upstream
  ? "https://raw.githubusercontent.com/" + repository + "/" + encodeURIComponent(branch) + "/" + resumeFilename
  : "https://raw.githubusercontent.com/StBonifacethetruth/StBonifacethetruth.github.io/main/" + resumeFilename;
await save("resume.html", "Résumé", heading("ASHTON KESSLER", "Résumé", "Mechanical engineering student at the University of Virginia.") +
  prose("<p>" + anchor(resumeGitHub, "Download Ashton_Kessler_UVA_Resume.docx from GitHub") + "</p>"));
const interests = [
  ["Electronics and robotics", "I enjoy experimenting with Arduino and learning how sensors, code, and mechanisms work together.", "site/arduino-uno-r3.jpg", "arduino-uno.jpg", "Arduino Uno R3 microcontroller board", "https://commons.wikimedia.org/wiki/File:ArduinoUno_R3_Front_450px.jpg", "R.hampl, CC BY-SA 4.0"],
  ["Trumpet and music", "I played trumpet and enjoyed the teamwork of playing in an ensemble. I still enjoy instrumental music.", "site/fanfare-trumpet.jpg", "fanfare-trumpet.jpg", "Historic brass fanfare trumpet by Adolphe Sax", "https://www.metmuseum.org/art/collection/search/502191", "The Metropolitan Museum of Art"],
  ["Hydroponics and sustainable agriculture", "I’m interested in how growers manage water, nutrients, and light to grow food in limited space.", "site/station-garden.jpg", "station-garden.jpg", "Kale and lettuce growing aboard the International Space Station", "https://images.nasa.gov/details/iss075e0250227", "NASA"],
  ["Space exploration", "I’m interested in how spacecraft and lunar missions are designed, from the hardware to the decisions that shape the mission.", "Hobbies/NASA/20250801_140018827_iOS.jpg", "nasa-langley.jpg", "A visitor next to the NASA Langley Research Center sign"],
  ["Visual art", "I enjoy painting and experimenting with color and composition.", "Hobbies/Art/68192529614__47A4904D-69A5-4EC9-BD9B-4F360AA34B2F.JPG", "landscape-painting.jpg", "Colorful landscape painting beside art supplies"],
  ["Hiking", "I enjoy getting outdoors and exploring new places on foot.", "site/lands-run-falls.jpg", "lands-run-falls.jpg", "Water cascading through greenery at Lands Run Falls in Shenandoah National Park", "https://npgallery.nps.gov/AssetDetail/1b4731da-155d-451f-67a6-e6e087426aa9"],
  ["Tennis", "I like playing tennis and spending time on court with teammates.", "Hobbies/Tennis/20250519_205227693_iOS.jpg", "tennis-team.jpg", "Tennis team in blue shirts on the bleachers"],
  ["Cooking", "I enjoy trying new recipes. Shakshuka is one dish I have made.", "Hobbies/Cooking/20250804_133232005_iOS.jpg", "shakshuka.jpg", "Shakshuka in a skillet"],
  ["Life with Smores", "Meet Smores, my cat and a favorite subject for photos at home.", "Hobbies/Cat/20251011_140709990_iOS.jpg", "smores.jpg", "Smores stretched out on the carpet"],
  ["Languages", "I know English and study French and German. My French projects have covered the Grand Est and Niger, and I have presented on ocean zones in German. I also work on Seifish, a language project with beginner lessons, poetry, idioms, and proverbs.", "Hobbies/Languages/Seifish Language/seifish flag.png", "seifish-flag.png", "Flag design for Seifish"]
];
const interestDirectory = join(output, "interests");
await mkdir(interestDirectory, { recursive: true });
const interestCards = [];
for (const [title, description, source, filename, alt, photoCredit, creditLabel] of interests) {
  let photo = "";
  try {
    await cp(join(projectRoot, source), join(interestDirectory, filename));
    photo = '<img src="interests/' + filename + '" alt="' + escape(alt) + '" loading="lazy">';
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  interestCards.push('<article class="interest-card">' + photo + '<div><h2>' + escape(title) + '</h2><p>' + escape(description) + '</p>' + (photoCredit ? '<p class="interest-credit">Photo: ' + anchor(photoCredit, creditLabel || "National Park Service") + '</p>' : "") + '</div></article>');
}
const photography = [
  ["Hobbies/NASA/20250731_125902968_iOS.jpg", "campus.jpg", "A lawn and trees seen through a window"],
  ["Hobbies/NASA/20250801_135746768_iOS.jpg", "aircraft-display.jpg", "An aircraft display at NASA Langley"],
  ["Hobbies/NASA/20250801_140108764_iOS.jpg", "langley-poster.jpg", "An illustrated Langley poster"],
  ["Hobbies/Cooking/20250804_133232005_iOS.jpg", "shakshuka.jpg", "Homemade shakshuka"],
  ["Hobbies/Cat/20251011_140709990_iOS.jpg", "smores.jpg", "Smores relaxing at home"]
];
const photoSlides = [];
for (const [source, filename, caption] of photography) {
  try {
    await cp(join(projectRoot, source), join(interestDirectory, filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    continue;
  }
  photoSlides.push(`<figure><img src="interests/${filename}" alt="${escape(caption)}" loading="lazy"><figcaption>${escape(caption)}</figcaption></figure>`);
}
const photoGallery = photoSlides.length ? `<section class="personal-gallery" data-personal-gallery aria-labelledby="photography-title">
  <h2 id="photography-title">Photography</h2>
  <p>I like taking pictures on trips and at home. Here are a few of my photos from NASA Langley and everyday life.</p>
  ${photoSlides.join("")}
  <div class="photo-controls" data-photo-controls hidden>
    <button type="button" value="-1">Previous photo</button>
    <output aria-live="polite" aria-label="Photo number"></output>
    <button type="button" value="1">Next photo</button>
  </div>
</section><script src="personal-gallery.js" defer></script>` : "";
await save("interests.html", "Interests",
  heading("ASHTON KESSLER", "Interests", "A few things I like to explore outside class.") +
  photoGallery + '<div class="interest-grid">' + interestCards.join("") + '</div>');
const contacts = [
  anchor("mailto:ashton.p.kessler@gmail.com", "ashton.p.kessler@gmail.com"),
  anchor("https://github.com/StBonifacethetruth", "GitHub"),
  anchor("https://www.linkedin.com/in/ashton-kessler-94663b309", "LinkedIn")
];
if (includeResume) contacts.push(anchor("Ashton_Kessler_UVA_Resume.docx", "Download résumé", " download"));
await save("contact.html", "Contact", heading("CONTACT", "Get in touch", "Engineering, research, and collaboration") +
  prose('<ul class="files">' + contacts.map(link => '<li>' + link + '</li>').join("") + '</ul>'));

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
  let previewUrl = copy && size <= 15 * 1024 * 1024 && browserFormats.has(extension) ? url : "";
  let previewFormat = extension;
  if (copy && (extension === ".step" || extension === ".stp")) {
    const decodedPreview = "cad/" + file + ".stl";
    if (await buildStepPreview(join(projectRoot, file), join(output, decodedPreview))) {
      previewUrl = urlPath(decodedPreview);
      previewFormat = ".stl";
    } else {
      console.warn("Unable to generate a STEP preview for " + file);
    }
  }
  models.push({file, url:copy?url:"", previewUrl, previewFormat});
}
const previews = models.filter(item=>item.previewUrl);
const viewer = previews.length ? `<section class="viewer" aria-label="Interactive model viewer"><div class="viewer-toolbar"><label for="model-choice">Preview a mesh</label> <select id="model-choice">${previews.map(item=>`<option value="${escape(item.previewUrl)}" data-format="${escape(item.previewFormat)}">${escape(item.file)}</option>`).join("")}</select><button type="button" data-reset>Reset view</button></div><canvas tabindex="0" aria-label="3D mesh preview. Drag, or use the arrow keys to rotate."></canvas><p data-view-status role="status">Drag the model or use the arrow keys to rotate.</p></section>` : "";
const listing = models.length ? fileList(models.map(item=>`${escape(item.file)} ${item.url?anchor(item.url,"Download"," download"):""} ${upstream?anchor(fileUrl(item.file),"View on GitHub"):""}`)) : "<p>CAD files will appear here when a Model directory is present in the project checkout.</p>";
await save("models.html","Models",heading("CAD LIBRARY","Models","Browse CAD source files. STEP, 3MF, STL, and OBJ meshes can be rotated in the browser when available.")+viewer+prose(listing+(model&&upstream?`<p>${anchor(folderUrl(model),"Open the Model directory on GitHub")}</p>`:"")),previews.length?'<script src="viewer.js" defer></script>':"");

for (const [folder,destination] of folderLinks) {
  if(folder===model) continue;
  const files=await walk(folder);
  const items=files.map(file=>upstream?anchor(fileUrl(file),file.slice(folder.length+1)):escape(file.slice(folder.length+1)));
  await save(destination,folder,heading("REPOSITORY DIRECTORY",escape(folder),`${files.length} ${files.length===1?"file":"files"}`)+prose((upstream?`<p>${anchor(folderUrl(folder),"Open directory on GitHub")}</p>`:"")+fileList(items)));
}
console.log(`Built ${8 + folderLinks.filter(([folder])=>folder!==model).length} pages and indexed ${models.length} CAD files.`);
