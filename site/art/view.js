const links = [...document.querySelectorAll(".works a")];
const viewer = document.querySelector("dialog");
const photo = viewer.querySelector("img");
const [closeButton, previous, next] = viewer.querySelectorAll("button");
let index;
function show(i) {
  index = (i + links.length) % links.length;
  const link = links[index];
  photo.src = link.href;
  photo.alt = link.querySelector("img").alt;
  viewer.querySelector("span").textContent = link.querySelector("span").childNodes[1].textContent;
}
links.forEach((link,i) => link.onclick = event => {
  if(event.metaKey || event.ctrlKey || event.shiftKey || !viewer.showModal) return;
  event.preventDefault();
  show(i);
  viewer.showModal();
});
closeButton.onclick = () => viewer.close();
previous.onclick = () => show(index-1);
next.onclick = () => show(index+1);
viewer.onkeydown = event => {
  if(event.key === "ArrowRight") next.click();
  if(event.key === "ArrowLeft") previous.click();
};
viewer.onclick = event => { if(event.target === viewer) viewer.close(); };
