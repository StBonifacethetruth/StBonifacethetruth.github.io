const works = [
  ["arch", "Sea arch", "White surf curls around a dark rock arch lit gold inside",1700,1275],
  ["sunset", "Last light", "Violet and pink sky above breaking waves and yellow sand",1275,1700],
  ["river", "River bend", "A blue river framed by green hills and a leaning tree",1700,1700],
  ["scarf", "Red scarf", "A suspended figure with a long red scarf against thick blue brushstrokes",1275,1700],
  ["seat", "Seated figure", "A figure seated against deep green with a white glove on the floor",1700,1275],
  ["pumpkin", "Night woods", "Dark trees painted on a pumpkin under streaks of blue",750,1334]
];

export const art = `
<div class="coast"><p class="eyebrow">ASHTON KESSLER</p><h1>My art</h1></div>
<div class="art-intro"><h2>Paint in motion</h2>
<p>I keep coming back to curves. I see them in the white edge of a breaking wave, the bend of a tree over water, and the trail of a red scarf.</p></div>
<div class="works">${works.map(([id,label,alt,w,h],i)=>`
<a href="art/${id}.webp"><img src="art/${id}.webp" width="${w}" height="${h}" alt="${alt}" ${i>1?'loading="lazy"':''}>
<span><small>0${i+1}</small>${label} <b aria-hidden="true">↗</b></span></a>`).join("")}</div>
<dialog aria-label="Artwork viewer"><button aria-label="Close">×</button><img alt=""><div><button aria-label="Previous artwork">←</button><span></span><button aria-label="Next artwork">→</button></div></dialog>`;
