/* Page cachée jeu.html (clic sur l'avatar de l'accueil) : boucle, commandes et écrans du match de foot. */
import { creerMatch, avancer, redimensionner, DUREE_BUT } from "./jeu-physique.js";
import { creerDessin, DUREE_REMISE } from "./jeu-dessin.js";
import { afficherLed, afficherBut, afficherIcone } from "./jeu-stade.js";

const $ = (id) => document.getElementById(id);
const PAS = 1 / 120;
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tactile = matchMedia("(pointer: coarse)").matches;
document.documentElement.classList.toggle("tactile", tactile);

// Touches repérées par leur position : ZQSD (AZERTY) et WASD (QWERTY) marchent toutes les deux
const TOUCHES = {
  ArrowLeft: "gauche", KeyA: "gauche", ArrowRight: "droite", KeyD: "droite",
  ArrowUp: "saut", KeyW: "saut", Space: "tir", ArrowDown: "tir", KeyS: "tir",
};
const cmd = {};
const relacher = () => { Object.keys(cmd).forEach((k) => { cmd[k] = false; }); };

let etat = "debut", match, dessin, avant = 0, reste = 0;

const ecran = $("ecran");
// Pause : quitter, reprendre, recommencer. Fin de match : quitter ou recommencer.
function ouvrirMenu() {
  const fin = etat === "fin", bouton = $(fin ? "recommencer" : "reprendre");
  $("reprendre").hidden = fin;
  ecran.classList.toggle("fin", fin);
  ecran.hidden = false;
  // Bouton inactif un court instant : un dernier appui sur Espace ne doit pas relancer le match
  bouton.disabled = true;
  setTimeout(() => { bouton.disabled = false; bouton.focus({ preventScroll: true }); }, 500);
}

const JAUNE = "#ffd23f", ROUGE = "#ff6a4d", VERT = "#cfe05a";

function majScore() {
  const [toi, elie] = match.score;
  afficherLed($("led-toi"), String(toi), 2, ROUGE);
  afficherLed($("led-elie"), String(elie), 2, VERT);
  $("score").textContent = `Toi ${toi}, Elie ${elie}`;
}

function majTemps() {
  if (etat === "fin") return afficherLed($("led-temps"), "FIN", 4, JAUNE);
  if (match.phase === "but" && !calme) {
    const toi = match.dernierBut === 0;
    return afficherBut($("led-temps"), DUREE_BUT - match.pause, toi ? 1 : -1, toi ? ROUGE : VERT, JAUNE);
  }
  const s = Math.ceil(match.temps);
  const t = match.phase === "but" ? "BUT" : match.prolongation ? "OR" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  afficherLed($("led-temps"), t, 4, match.phase === "jeu" && s <= 10 ? ROUGE : JAUNE);
}

const basculer = () => { if (etat === "jeu") pause(); else if (etat === "pause") lancer(); };

function finir() {
  etat = "fin";
  const [toi, elie] = match.score;
  $("score").textContent = `Match terminé. ${toi > elie ? "Tu as gagné" : "Elie a gagné"}, ${toi} à ${elie}.`;
  dessin.remettreMedaille(match);
  setTimeout(() => { if (etat === "fin") ouvrirMenu(); }, calme ? 0 : DUREE_REMISE * 1000);
}

function pause() {
  if (etat !== "jeu") return;
  etat = "pause";
  relacher();
  ouvrirMenu();
}

function lancer() {
  if (etat !== "pause") { match = creerMatch(match.W); dessin.remettreMedaille(null); majScore(); }
  relacher();
  ecran.hidden = true;
  document.activeElement?.blur(); // sinon Espace activerait le bouton au lieu de tirer
  etat = "jeu";
  avant = performance.now();
  reste = 0;
}

function boucle(t) {
  const dt = Math.min((t - avant) / 1000, 0.05);
  avant = t;
  if (etat === "jeu") {
    reste += dt;
    while (reste >= PAS && etat === "jeu") {
      reste -= PAS;
      const evt = avancer(match, cmd, PAS);
      if (evt === "but") {
        majScore();
        if (!calme) {
          dessin.feter(match);
          $(match.dernierBut === 0 ? "led-toi" : "led-elie").animate({ transform: ["none", "scale(1.2)", "none"] }, { duration: 420, iterations: 3 });
        }
      } else if (evt === "fin") finir();
    }
    majTemps();
  }
  dessin.dessiner(match, etat === "pause" ? 0 : dt);
  requestAnimationFrame(boucle);
}

function brancher() {
  addEventListener("keydown", (e) => {
    if ((e.code === "Escape" || e.code === "KeyP") && !e.repeat) return basculer();
    if (etat !== "jeu" || !TOUCHES[e.code] || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    cmd[TOUCHES[e.code]] = true;
  });
  addEventListener("keyup", (e) => { if (TOUCHES[e.code]) cmd[TOUCHES[e.code]] = false; });
  addEventListener("blur", pause);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  addEventListener("resize", () => redimensionner(match, dessin.cadrer(tactile)));

  document.querySelectorAll("[data-cmd]").forEach((b) => {
    const c = b.dataset.cmd;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); cmd[c] = true; });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => b.addEventListener(n, () => { cmd[c] = false; }));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });
  $("reprendre").addEventListener("click", lancer);
  $("recommencer").addEventListener("click", () => { etat = "debut"; lancer(); });
}

try {
  dessin = await creerDessin($("terrain"), calme);
  match = creerMatch(dessin.cadrer(tactile));
  dessin.portrait($("tete-toi"), 0);
  dessin.portrait($("tete-elie"), 1);
  majScore();
  majTemps();
  afficherIcone($("led-reprendre"), "reprendre", JAUNE);
  afficherIcone($("led-quitter"), "quitter", ROUGE);
  afficherIcone($("led-recommencer"), "recommencer", VERT);
  brancher();
  requestAnimationFrame((t) => { avant = t; boucle(t); });
  lancer(); // le match démarre dès l'arrivée sur la page
  if (document.hidden) pause();
} catch (e) {
  console.error(e);
  ecran.hidden = false;
  $("pause").hidden = true;
  $("erreur").hidden = false;
}
