/* Frise « Mon parcours » : plan 3D piloté par le scroll. Données dans data/parcours.js. */
import { clamp, lerp, esc } from "./utils.js";
import { START, END, ITEMS } from "./data/parcours.js";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const toN = (s) => { const [y, m] = s.split("-").map(Number); return y * 12 + (m - 1); };
const label = (n) => `${MOIS[Math.floor(n) % 12]} ${Math.floor(Math.floor(n) / 12)}`;

export function initTimeline() {
  const A = toN(START), Z = toN(END) + 1, SPAN = Z - A;
  const d = new Date();
  const NOW = d.getFullYear() * 12 + d.getMonth() + d.getDate() / 31;
  // Rangée de chaque étape : la première où elle ne chevauche pas la précédente.
  const finRangee = [];
  const LANE_OF = ITEMS.map((it) => {
    let r = finRangee.findIndex((f) => f <= toN(it.debut));
    if (r < 0) r = finRangee.length;
    finRangee[r] = toN(it.fin) + 1;
    return r;
  });
  const ROWS = finRangee.length;
  // Traits de séparation des années, à l'intérieur d'une barre (position en mois depuis le début de la barre).
  const seps = (it) => {
    const n = toN(it.fin) + 1 - toN(it.debut);
    let h = "";
    for (let k = 0; k < n; k += 12) {
      if (!k) continue; // 1re année : l'intitulé de la barre occupe déjà la place
      h += `<i class="tl-sep" style="left:${k * M}px"></i><em class="tl-an" style="left:${k * M}px">${k / 12 + 1}è année</em>`;
    }
    return h;
  };
  // Cartes : une par groupe (ou par étape sans groupe).
  const GROUPES = [];
  ITEMS.forEach((it) => {
    const nom = it.groupe ?? it.titre;
    let g = GROUPES.find((x) => x.nom === nom);
    if (!g) GROUPES.push((g = { nom, type: it.type, role: it.role, logo: it.logo, logoMarge: it.logoMarge, debut: it.debut, fin: it.fin }));
    if (toN(it.fin) > toN(g.fin)) g.fin = it.fin;
  });
  // Début « visuel » de chaque carte : deux cartes qui commencent le même mois s'enchaînent
  // (la 2e prend 5 mois de plus, ≈ 35vh de défilement), pour que chacune soit active à son tour pendant le défilement.
  const DEBUT_CARTE = GROUPES.map((g, i) => toN(g.debut) + 5 * GROUPES.slice(0, i).filter((o) => o.debut === g.debut).length);
  const isCurrent = (it) => toN(it.debut) <= NOW && NOW < toN(it.fin) + 1;
  const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");

  const sec = document.getElementById("parcours");
  const plane = document.getElementById("tl-plane");
  const cardsEl = document.getElementById("tl-cards");

  let M, LANE, W, H, bars = [], dashes = [], head, stamp, cards = [];

  function build() {
    const narrow = innerWidth < 820;
    M = narrow ? 22 : 52; // pixels par mois sur le plan
    LANE = narrow ? 88 : 110;
    W = SPAN * M;
    H = ROWS * LANE;
    plane.style.width = W + "px";
    plane.style.height = H + "px";
    plane.style.marginTop = -H / 2 + "px";

    let html = '<div class="tl-grid">';
    for (let n = A; n < Z; n++) {
      if (n % 12 !== 0) continue;
      const k = n / 12;
      html += `<div class="tl-y${k % 2 ? " alt" : ""}" style="left:${(n - A) * M}px;width:${12 * M}px"><span>${k}</span></div>`;
    }
    html += "</div>";
    ITEMS.forEach((it, i) => {
      const x = (toN(it.debut) - A) * M;
      const y = LANE_OF[i] * LANE + (LANE - 52) / 2 + 8;
      html += `<div class="tl-bar t-${it.type}${toN(it.fin) - toN(it.debut) < 4 ? " court" : ""}" data-i="${i}" style="left:${x}px;top:${y}px"><b>${esc(it.libelle ?? it.titre)}</b>${it.annees ? seps(it) : ""}</div>`;
      html += `<div class="tl-dash t-${it.type}" data-i="${i}" style="top:${y}px"></div>`;
    });
    html += `<div class="tl-head"><span class="tl-stamp"></span></div>`;
    plane.innerHTML = html;
    bars = [...plane.querySelectorAll(".tl-bar")];
    dashes = [...plane.querySelectorAll(".tl-dash")];
    head = plane.querySelector(".tl-head");
    stamp = head.firstChild;

    const an = (n) => Math.floor(toN(n) / 12);
    cardsEl.innerHTML = GROUPES.map((g) =>
      `<li class="tl-card${g.type === "experience" ? " exp" : ""}"><div class="tl-logo-slot">${g.logo ? `<img class="tl-logo${g.logoMarge ? " marge" : ""}" src="${esc(g.logo)}" alt="" loading="lazy">` : ""}</div><h3><span>${esc(g.nom)}</span><time>${an(g.debut)} — ${isCurrent(g) ? "aujourd’hui" : an(g.fin)}</time></h3><p>${esc(g.role)}</p></li>`
    ).join("");
    cards = [...cardsEl.children];
    frame();
  }

  let ticking = false;
  function frame() {
    ticking = false;
    const r = sec.getBoundingClientRect();
    const total = sec.offsetHeight - innerHeight;
    const p = reduceMq.matches ? 1 : clamp(-r.top / Math.max(total, 1), 0, 1);
    const t = lerp(toN("2022-06"), NOW, p); // date du « curseur » : du début du parcours à aujourd'hui
    const px = (t - A) * M;
    const fini = p >= 1;

    // Barres : se déploient jusqu'au curseur ; la partie à venir d'une étape en cours apparaît à la fin
    ITEMS.forEach((it, i) => {
      const s = toN(it.debut), f = toN(it.fin) + 1, cur = s <= NOW && NOW < f;
      const grown = clamp(Math.min(t, cur ? NOW : f) - s, 0, f - s);
      bars[i].style.width = Math.max(0, grown * M - 8) + "px"; // 8 px d'écart avant l'étape suivante
      bars[i].style.opacity = grown > 0 ? 1 : 0;
      if (cur) {
        dashes[i].style.left = (NOW - A) * M + "px";
        dashes[i].style.width = (f - NOW) * M + "px";
        dashes[i].style.opacity = fini ? 1 : 0;
      }
    });
    GROUPES.forEach((g, i) => {
      const s = DEBUT_CARTE[i], f = toN(g.fin) + 1;
      cards[i].classList.toggle("on", t >= s);
      cards[i].classList.toggle("active", !fini && t >= s && t < f + 0.5 && !GROUPES.some((o, j) => j > i && t >= DEBUT_CARTE[j]));
    });

    // Caméra : vue rasante qui suit le curseur
    const vw = innerWidth;
    plane.style.transformOrigin = `${px}px ${H / 2}px`;
    plane.style.transform = `translate3d(${vw / 2 - px}px, ${innerHeight * 0.02}px, 0) rotateX(34deg) rotateY(-6deg)`;
    head.style.left = px + "px";
    stamp.textContent = fini ? "Aujourd’hui" : label(t);
  }

  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  let rw = innerWidth;
  addEventListener("resize", () => {
    if (rw < 820 !== innerWidth < 820) { rw = innerWidth; build(); } else req();
  });
  build();
}
