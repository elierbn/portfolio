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
  // Pictogrammes (Phosphor, gras) : toque de diplômé pour une formation, mallette pour une expérience professionnelle
  const ICONES = {
    formation: `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M249.8,85.49l-116-64a12,12,0,0,0-11.6,0l-116,64a12,12,0,0,0,0,21l21.8,12v47.76a19.89,19.89,0,0,0,5.09,13.32C46.63,194.7,77,220,128,220a136.88,136.88,0,0,0,40-5.75V240a12,12,0,0,0,24,0V204.12a119.53,119.53,0,0,0,30.91-24.51A19.89,19.89,0,0,0,228,166.29V118.53l21.8-12a12,12,0,0,0,0-21ZM128,45.71,219.16,96,186,114.3a1.88,1.88,0,0,1-.18-.12l-52-28.69a12,12,0,0,0-11.6,21l39,21.49L128,146.3,36.84,96ZM128,196c-40.42,0-64.65-19.07-76-31.27v-33l70.2,38.74a12,12,0,0,0,11.6,0L168,151.64v37.23A110.46,110.46,0,0,1,128,196Zm76-31.27a93.21,93.21,0,0,1-12,10.81V138.39l12-6.62Z"/></svg>`,
    experience: `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M100,100a12,12,0,0,1,12-12h32a12,12,0,0,1,0,24H112A12,12,0,0,1,100,100ZM236,68V196a20,20,0,0,1-20,20H40a20,20,0,0,1-20-20V68A20,20,0,0,1,40,48H76V40a28,28,0,0,1,28-28h48a28,28,0,0,1,28,28v8h36A20,20,0,0,1,236,68ZM100,48h56V40a4,4,0,0,0-4-4H104a4,4,0,0,0-4,4ZM44,72v35.23A180.06,180.06,0,0,0,128,128a180,180,0,0,0,84-20.78V72ZM212,192V133.94A204.27,204.27,0,0,1,128,152a204.21,204.21,0,0,1-84-18.06V192Z"/></svg>`,
  };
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
      html += `<div class="tl-bar t-${it.type}${toN(it.fin) - toN(it.debut) < 4 ? " court" : ""}" data-i="${i}" style="left:${x}px;top:${y}px"><b>${ICONES[it.type] ?? ""}<span>${esc(it.libelle ?? it.titre)}</span></b>${it.annees ? seps(it) : ""}</div>`;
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
      `<li class="tl-card${g.type === "experience" ? " exp" : ""}"><div class="tl-logo-slot">${g.logo ? `<img class="tl-logo${g.logoMarge ? " marge" : ""}" src="${esc(g.logo)}" alt="" loading="lazy" decoding="async">` : ""}</div><h3><span>${esc(g.nom)}</span><time>${an(g.debut)} — ${isCurrent(g) ? "aujourd’hui" : an(g.fin)}</time></h3><p>${esc(g.role)}</p></li>`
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
