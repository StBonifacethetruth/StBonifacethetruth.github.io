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

  slides.push({ url: "webb-cosmic-cliffs.jpg", title: "Cosmic Cliffs · Zine", science: true });

  const [first] = slides;
  const strip = slides.map(({ url, title, science }, index) =>
    '<li><button type="button" data-src="' + url + '" aria-label="View ' + title + '" data-image="' + title + '"' + (science || (files.length >= 5 && index >= files.length - 3) ? ' data-fit="contain"' : '') + (science ? ' data-science-slide' : '') +
    (index === 0 ? ' aria-current="true"' : '') + '><img loading="lazy" src="' + url + '" alt=""></button></li>'
  ).join("");
  return '<section id="photographs" class="gallery" data-gallery aria-label="Homepage slideshow">' +
    '<div class="gallery-stage" data-stage><img data-photo fetchpriority="high" src="' + first.url + '" alt="' + first.title + '"></div>' +
    '<div class="hero-intro">' + intro + '</div><img class="starship-flight" data-starship src="starship-cutout.png" alt="SpaceX Starship and Super Heavy" hidden>' + lander + '<div class="gallery-panel">' +
    '<div class="gallery-caption"><div class="gallery-information"><p data-caption>' + first.title + '</p><span data-count>1 / ' + slides.length + '</span></div>' +
    '<div class="gallery-controls"><button type="button" data-starship-launch hidden>Random launch</button><button type="button" data-f1-drive aria-pressed="false" hidden>Race the F1 car</button><button type="button" data-step="-1" hidden>Previous</button><button type="button" data-play hidden>Pause motion</button><button type="button" data-step="1" hidden>Next</button></div></div>' +
    '<p class="science-slide-credit" data-science-credit hidden>Source image <a href="https://science.nasa.gov/svs/the-webb-space-telescope-studies-the-cosmic-cliffs-in-ngc-3324-4/">Webb’s Cosmic Cliffs</a> · NASA, ESA, CSA, STScI.</p>' +
    '<ul class="gallery-strip" aria-label="Choose a photograph">' + strip + '</ul><p class="starship-credit">Starship cutout adapted from <a href="https://commons.wikimedia.org/wiki/File:StarshipLaunch.jpg">a photo by Osunpokeh</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p><p class="starship-credit">McLaren cutout adapted from <a href="https://commons.wikimedia.org/wiki/File:John_Watson_McLaren_MP4.png">a photo by Readro</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>).</p><span class="starship-status" data-starship-status role="status"></span></div></section><div class="f1-track"><img class="f1-car" data-f1-car src="formula-one.png" width="530" height="125" alt="John Watson driving a McLaren MP4 Formula 1 car" hidden></div><script src="gallery.js" defer></script><script src="starship.js" defer></script><script src="formula-one.js" defer></script><script type="module" src="ascii-hero.js"></script>';
}
