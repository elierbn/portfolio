/* Transition entre pages, réservée aux liens marqués data-transition (ex. vers la page contact) : la signature s'écrit vite sur un panneau qui monte, puis le panneau
   s'efface vers le haut sur la page suivante. Désactivée si prefers-reduced-motion. */
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const html = document.documentElement;

function overlay(done) {
  const sig = document.querySelector(".sig");
  if (!sig) return null;
  const el = document.createElement("div");
  el.className = "tr" + (done ? " tr-done" : "");
  el.setAttribute("aria-hidden", "true");
  const svg = sig.cloneNode(true);
  svg.removeAttribute("role");
  svg.removeAttribute("aria-label");
  // Le masque du clone doit avoir son propre id, sinon il pointerait vers celui de l'en-tête.
  svg.querySelector("mask").id = "sigm-tr";
  svg.querySelector("g[mask]").setAttribute("mask", "url(#sigm-tr)");
  el.append(svg);
  document.body.append(el);
  return el;
}

// Arrivée : le panneau couvre déjà l'écran, on le fait glisser vers le haut.
if (html.classList.contains("tr-in")) {
  sessionStorage.removeItem("tr");
  const el = reduce.matches ? null : overlay(true);
  html.classList.remove("tr-in");
  if (el) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add("tr-out");
      el.addEventListener("transitionend", () => el.remove(), { once: true });
    }));
  }
}

// Départ : lien interne vers une autre page.
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-transition]");
  if (!a || reduce.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || a.target || a.hasAttribute("download")) return;
  if (url.pathname === location.pathname) return; // ancre sur la même page
  const el = overlay(false);
  if (!el) return;
  e.preventDefault();
  sessionStorage.setItem("tr", "1");
  requestAnimationFrame(() => el.classList.add("tr-in-go"));
  setTimeout(() => { location.href = url.href; }, 700);
});

// Retour arrière depuis le cache du navigateur : on retire un panneau resté affiché.
addEventListener("pageshow", (e) => {
  if (e.persisted) document.querySelectorAll(".tr").forEach((el) => el.remove());
});
