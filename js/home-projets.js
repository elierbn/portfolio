/* Projets de l'accueil (js/data/projets.js) : la section reste épinglée et les cartes défilent
   horizontalement au fil du scroll vertical. Sur mobile ou sans animation : défilement horizontal natif. */
import { esc } from "./utils.js";
import { PROJETS } from "./data/projets.js";

export function initHomeProjets(list) {
  list.innerHTML = PROJETS.map((p) => `
    <li class="hp-card">
      <a href="${esc(p.lien)}">
        <span class="hp-img">${p.image.src ? `<img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" loading="lazy">` : ""}</span>
        <span class="hp-t">${esc(p.titre)}</span>
        <span class="hp-d">${esc(p.description)}</span>
      </a>
    </li>`).join("");

  const section = list.closest(".hp");
  const natif = matchMedia("(max-width: 820px), (prefers-reduced-motion: reduce)");
  let dist = 0;

  const mesure = () => {
    if (natif.matches) { section.style.height = ""; list.style.transform = ""; return; }
    dist = Math.max(0, list.scrollWidth - innerWidth);
    section.style.height = innerHeight + dist + "px";
    maj();
  };
  const maj = () => {
    if (natif.matches) return;
    const p = dist ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / dist)) : 0;
    list.style.transform = `translate3d(${-dist * p}px, 0, 0)`;
  };

  addEventListener("scroll", maj, { passive: true });
  addEventListener("resize", mesure);
  natif.addEventListener("change", mesure);
  mesure();
}
