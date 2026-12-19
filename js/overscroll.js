/* Navigation par « sur-défilement » : continuer à défiler vers le bas en fin de page ouvre le projet suivant,
   continuer vers le haut en début de page ouvre le précédent. Un sens sans cible est désactivé. */
const SEUIL = 1000; // distance de défilement forcé (px) pour déclencher
const DELAI = 800; // ms passées en butée avant que le défilement forcé compte (évite l'inertie)
const OUBLI = 400; // ms sans geste : la jauge retombe à zéro

export function initOverscroll(precedent, suivant) {
  const cible = (p) => (p && p.lien ? p : null);
  const dirs = { 1: cible(suivant), [-1]: cible(precedent) };
  if (!dirs[1] && !dirs[-1]) return;

  const indic = document.createElement("div");
  indic.className = "os";
  indic.setAttribute("aria-hidden", "true");
  indic.innerHTML = '<span class="os-t"></span><span class="os-bar"></span>';
  document.body.append(indic);

  const atTop = () => scrollY <= 0;
  const atBottom = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  let since = { 1: 0, [-1]: 0 }; // moment d'arrivée en butée
  let pull = 0, dir = 0, timer, done = false;

  const edge = () => {
    const now = performance.now();
    if (atBottom()) since[1] ||= now; else since[1] = 0;
    if (atTop()) since[-1] ||= now; else since[-1] = 0;
  };
  addEventListener("scroll", edge, { passive: true });
  edge();

  const show = () => {
    const t = Math.min(pull / SEUIL, 1);
    indic.classList.toggle("up", dir === -1);
    indic.style.opacity = t ? 1 : 0;
    indic.style.setProperty("--p", t);
    indic.querySelector(".os-t").textContent = dir ? dirs[dir].label : "";
  };
  const reset = () => { pull = 0; dir = 0; show(); };

  // d > 0 : vers le bas ; d < 0 : vers le haut. Renvoie true si le geste est capté.
  const push = (d) => {
    if (done) return;
    const s = d > 0 ? 1 : -1;
    const butee = s === 1 ? atBottom() : atTop();
    if (!butee || !dirs[s] || !since[s] || performance.now() - since[s] < DELAI) { if (pull) reset(); return; }
    if (dir !== s) { pull = 0; dir = s; }
    pull += Math.abs(d);
    show();
    clearTimeout(timer);
    timer = setTimeout(reset, OUBLI);
    if (pull >= SEUIL) { done = true; location.href = dirs[s].lien; }
  };

  addEventListener("wheel", (e) => push(e.deltaY), { passive: true });

  let y0 = null;
  addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    const y = e.touches[0].clientY;
    push(y0 - y); // doigt vers le haut = défilement vers le bas
    y0 = y;
  }, { passive: true });
  addEventListener("touchend", () => { y0 = null; });
}
