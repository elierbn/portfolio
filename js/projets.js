/* Grille des projets, générée depuis js/data/projets.js. */
import { esc } from "./utils.js";
import { PROJETS } from "./data/projets.js";

document.getElementById("grid").innerHTML = PROJETS.map((p) => `
  <li>
    <a class="card" href="${esc(p.lien)}">
      <div class="ph">${p.image.src ? `<img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" loading="lazy">` : "Illustration à venir"}</div>
      <span class="label">${esc(p.type)}</span>
      <h2>${esc(p.titre)}</h2>
      <p>${esc(p.description)}</p>
    </a>
  </li>`).join("");

const bar = document.getElementById("bar");
const onScroll = () => bar.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
