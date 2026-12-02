import { cp, mkdir, readdir } from "node:fs/promises";
import { extname, join, parse } from "node:path";

const supported = new Set([".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"]);

export async function buildGallery(projectRoot, output, escape, intro, lander) {
  const folders = await readdir(projectRoot, { withFileTypes: true });
  const collection = folders.find(entry => entry.isDirectory() && entry.name.trim().toLowerCase() === "pictures for website");
  if (!collection) return "";

  async function collect(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const nested = await Promise.all(entries.filter(entry => !entry.name.startsWith(".")).map(entry => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return collect(path);
      return entry.isFile() && supported.has(extname(entry.name).toLowerCase()) ? [path] : [];
    }));
    return nested.flat();
  }

  const files = await collect(join(projectRoot, collection.name));
  if (!files.length) return "";
  const destination = join(output, "gallery");
  await mkdir(destination, { recursive: true });
  const slides = [];
  for (const [index, file] of files.entries()) {
    const extension = extname(file).toLowerCase();
    const name = "photo-" + (index + 1) + extension;
    const title = parse(file).name.replace(/[_-]+/g, " ").trim();
    await cp(file, join(destination, name));
    slides.push({ url: "gallery/" + name, title: escape(title || "Photograph " + (index + 1)) });
  }

  const [first] = slides;
  const strip = slides.map(({ url, title }, index) =>
    '<li><a href="' + url + '" aria-label="View ' + title + '" data-image="' + title + '"' + (index >= files.length - 3 && files.length >= 5 ? ' data-fit="contain"' : '') + '' +
    (index === 0 ? ' aria-current="true"' : '') + '><img loading="lazy" src="' + url + '" alt=""></a></li>'
  ).join("");
  return '<section id="photographs" class="gallery" data-gallery aria-label="Homepage slideshow">' +
    '<a class="gallery-stage" data-original href="' + first.url + '" aria-label="Open the full-size picture"><img data-photo fetchpriority="high" src="' + first.url + '" alt="' + first.title + '"></a>' +
    '<div class="hero-intro">' + intro + '</div>' + lander + '<div class="gallery-panel">' +
    '<div class="gallery-caption"><div class="gallery-information"><p data-caption>' + first.title + '</p><span data-count>1 / ' + slides.length + '</span></div>' +
    '<div class="gallery-controls"><button type="button" data-step="-1" hidden>Previous</button><button type="button" data-play hidden>Pause motion</button><button type="button" data-step="1" hidden>Next</button></div></div>' +
    '<ul class="gallery-strip" aria-label="Choose a photograph">' + strip + '</ul></div></section><script src="gallery.js" defer></script>';
}
