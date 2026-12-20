/* Jeu de foot caché : décor (ciel, tribune, public, mur, pelouse) et afficheur à LED. */

import { BUT_L } from "./jeu-physique.js";

const BORD_TERRAIN = -46;      // ligne de touche du fond
const MUR_H = 140;           // un peu plus haut que les joueurs
const RANGS = 6, PAS_RANG = 50, HAUT_RANG = 92;
const BASE_TRIBUNE = BORD_TERRAIN - MUR_H;
const TOIT = BASE_TRIBUNE - RANGS * PAS_RANG - 64;

const PEAUX = ["#f6d2b3", "#e8b48c", "#c98d5f", "#9a623c", "#6b4128"];
const CHEVEUX = ["#2a1d16", "#4d3222", "#8a5a30", "#d9a94e", "#1c1b19", "#b5472f"];
const COTE_TOI = ["#ff5a3c", "#ff5a3c", "#ff8a4c", "#ffd23f", "#ffffff"];
const COTE_ELIE = ["#b9c94a", "#b9c94a", "#8fa62f", "#ffd23f", "#ffffff"];

const pick = (t) => t[Math.floor(Math.random() * t.length)];

export function creerStade(ctx) {
  let W = 0, k = 1, rangs = [], sommet = 0, bas = 0;

  // Un rang de supporters, réparti sur deux calques qui bougent en décalé
  const creerRang = () => [0, 1].map((calque) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(W * k);
    c.height = Math.ceil(HAUT_RANG * k);
    const g = c.getContext("2d");
    g.scale(k, k);
    for (let i = calque, x = 20 + calque * 40; x < W; i += 2, x += 80) {
      if (i % 15 > 13 || Math.random() < 0.06) continue; // allées et places vides
      const px = x + (Math.random() - 0.5) * 8, py = 34 + Math.random() * 6;
      const mixte = Math.random() < 0.15, gauche = px < W / 2;
      const maillot = pick(gauche !== mixte ? COTE_TOI : COTE_ELIE), peau = pick(PEAUX);
      g.fillStyle = maillot;
      g.beginPath(); g.roundRect(px - 17, py + 10, 34, 60, 13); g.fill();
      if (Math.random() < 0.28) { // bras levés
        g.strokeStyle = peau; g.lineWidth = 7; g.lineCap = "round";
        g.beginPath(); g.moveTo(px - 15, py + 18); g.lineTo(px - 20, py - 14); g.moveTo(px + 15, py + 18); g.lineTo(px + 20, py - 14); g.stroke();
      }
      g.fillStyle = pick(CHEVEUX);
      g.beginPath(); g.arc(px, py - 3, 13, 0, 7); g.fill();
      g.fillStyle = peau;
      g.beginPath(); g.ellipse(px, py + 1, 11, 11.5, 0, 0, 7); g.fill();
      g.fillStyle = "#1c1b19";
      g.beginPath(); g.arc(px - 4, py, 1.5, 0, 7); g.arc(px + 4, py, 1.5, 0, 7); g.fill();
    }
    return c;
  });

  // haut et fond : limites visibles, en unités du monde
  const cadrer = (largeur, echelle, haut, fond) => {
    sommet = haut; bas = fond;
    if (largeur === W && echelle === k) return;
    W = largeur; k = echelle;
    rangs = Array.from({ length: RANGS }, creerRang);
  };

  const projecteur = (x) => {
    ctx.fillStyle = "#dfe8ff";
    ctx.fillRect(x - 5, TOIT - 120, 10, 130);
    ctx.fillStyle = "rgba(255, 246, 200, 0.28)";
    ctx.beginPath(); ctx.arc(x, TOIT - 130, 92, 0, 7); ctx.fill();
    ctx.fillStyle = "#1b2250";
    ctx.beginPath(); ctx.roundRect(x - 56, TOIT - 160, 112, 60, 10); ctx.fill();
    ctx.fillStyle = "#fff6c8";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const lx = x - 39 + (i % 4) * 26, ly = TOIT - 144 + Math.floor(i / 4) * 28; ctx.moveTo(lx + 9, ly); ctx.arc(lx, ly, 9, 0, 7); }
    ctx.fill();
  };

  // t : temps en secondes ; joie : 0 (calme) à 1 (but)
  const dessiner = (t, joie) => {
    const ciel = ctx.createLinearGradient(0, sommet, 0, TOIT);
    ciel.addColorStop(0, "#2f7bf0");
    ciel.addColorStop(1, "#a9dcff");
    ctx.fillStyle = ciel;
    ctx.fillRect(0, sommet - 2, W, TOIT - sommet + 60);
    projecteur(W * 0.12);
    projecteur(W * 0.88);

    ctx.fillStyle = "#1b2250";
    ctx.fillRect(0, TOIT, W, BASE_TRIBUNE - TOIT);
    for (let r = 0; r < RANGS; r++) {
      const y = BASE_TRIBUNE - (RANGS - r) * PAS_RANG;
      ctx.fillStyle = r % 2 ? "#26306e" : "#2d3880";
      ctx.fillRect(0, y, W, PAS_RANG + 1);
      rangs[r].forEach((c, calque) => {
        const saut = Math.abs(Math.sin(t * (joie > 0 ? 8 : 1.6) + r * 0.7 + calque * 1.6)) * (joie > 0 ? 8 + 16 * joie : 3);
        ctx.drawImage(c, 0, y - 36 - saut, W, HAUT_RANG);
      });
    }
    // Toit, avec fanions
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, TOIT - 8, W, 26);
    const n = Math.round(W / 56);
    for (let i = 0; i < n; i++) {
      const x = (i * W) / n, l = W / n;
      ctx.fillStyle = ["#ff5a3c", "#ffd23f", "#b9c94a", "#2f6bff"][i % 4];
      ctx.beginPath(); ctx.moveTo(x + 5, TOIT + 18); ctx.lineTo(x + l - 5, TOIT + 18); ctx.lineTo(x + l / 2, TOIT + 48); ctx.fill();
    }

    // Voile sur le public, puis mur uni à hauteur des joueurs : ils se détachent du décor
    ctx.fillStyle = "rgba(27, 34, 80, 0.5)";
    ctx.fillRect(0, TOIT + 18, W, BASE_TRIBUNE - TOIT - 18);
    ctx.fillStyle = "#8fc1f7";
    ctx.fillRect(0, BASE_TRIBUNE, W, MUR_H);

    // Pelouse
    const bandes = 12;
    for (let i = 0; i < bandes; i++) {
      const x = (i * W) / bandes, l = W / bandes, f = (v) => W / 2 + (v - W / 2) * 1.25; // légère perspective
      ctx.fillStyle = i % 2 ? "#4cc05a" : "#3fb04e";
      ctx.beginPath(); ctx.moveTo(x - 1, BORD_TERRAIN); ctx.lineTo(x + l + 1, BORD_TERRAIN); ctx.lineTo(f(x + l) + 1, bas); ctx.lineTo(f(x) - 1, bas); ctx.fill();
    }
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillRect(BUT_L + 12, BORD_TERRAIN + 8, W - 2 * (BUT_L + 12), 5); // de poteau à poteau, jamais derrière les buts
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(W / 2, 22, 190, 30, 0, 0, 7); ctx.moveTo(W / 2, BORD_TERRAIN + 8); ctx.lineTo(W / 2, bas); ctx.stroke();
  };

  return { cadrer, dessiner };
}

// Caractères 5 × 7 de l'afficheur : une ligne par nombre, 5 bits
const LED = {
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], ":": [0, 4, 4, 0, 4, 4, 0],
  F: [31, 16, 16, 30, 16, 16, 16], I: [14, 4, 4, 4, 4, 4, 14], N: [17, 25, 21, 19, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30], U: [17, 17, 17, 17, 17, 17, 14], T: [31, 4, 4, 4, 4, 4, 4], O: [14, 17, 17, 17, 17, 17, 14], R: [30, 17, 17, 30, 20, 18, 17], " ": [0, 0, 0, 0, 0, 0, 0],
};

// Peint la grille de points ; couleurDe(x, y) renvoie la couleur d'un point allumé, sinon rien
function peindre(canvas, cols, couleurDe) {
  const P = 10;
  canvas.width = cols * P;
  canvas.height = 9 * P;
  const g = canvas.getContext("2d");
  for (let y = 0; y < 9; y++) for (let x = 0; x < cols; x++) {
    const c = couleurDe(x, y);
    g.fillStyle = c || "rgba(255, 255, 255, 0.07)";
    g.beginPath(); g.arc((x + 0.5) * P, (y + 0.5) * P, c ? 4.4 : 3.2, 0, 7); g.fill();
  }
}

// Le point (x, y) fait-il partie de `texte`, centré sur `cols` colonnes ?
function dansTexte(texte, cols, x, y) {
  const debut = Math.floor((cols - texte.length * 6 + 1) / 2);
  const car = LED[texte[Math.floor((x - debut) / 6)]], col = (x - debut) % 6;
  return x >= debut && y > 0 && y < 8 && col < 5 && car && (car[y - 1] >> (4 - col)) & 1;
}

/* Écrit `texte` en points lumineux ; le canvas garde une taille fixe de `places` caractères. */
export function afficherLed(canvas, texte, places, couleur) {
  if (canvas.dataset.t === texte + couleur) return;
  canvas.dataset.t = texte + couleur;
  const cols = places * 6 + 1;
  peindre(canvas, cols, (x, y) => dansTexte(texte, cols, x, y) && couleur);
}

/* But : un ballon roule dans l'afficheur et dévoile « BUT », qui clignote ensuite.
   t : secondes depuis le but ; sens : 1 vers la droite, -1 vers la gauche. */
export function afficherBut(canvas, t, sens, couleur, couleur2) {
  canvas.dataset.t = "";
  const cols = 25, R = 4.6, course = (t / 0.8) * (cols + 2 * R + 1) - R - 1; // centre du ballon, depuis le bord de départ
  const cx = sens > 0 ? course : cols - 1 - course, a = (sens * course) / R;
  const encre = t > 0.8 && Math.floor((t - 0.8) / 0.16) % 2 ? couleur2 : couleur;
  const taches = [[0, 0], ...[0, 1, 2, 3, 4].map((i) => [Math.cos(a + i * 1.2566) * 2.9, Math.sin(a + i * 1.2566) * 2.9])];
  peindre(canvas, cols, (x, y) => {
    const dx = x - cx, dy = y - 4;
    const r = Math.hypot(dx, dy);
    if (r <= R) return (r > 3.5 || !taches.some(([tx, ty]) => Math.hypot(dx - tx, dy - ty) < 0.8)) && "#ffffff"; // contour toujours plein
    return dx * sens < 0 && dansTexte("BUT", cols, x, y) && encre;
  });
}

// Icônes de l'écran de pause, sur une grille de 9 × 9 points
const ICONES = {
  quitter: ["", " #     #", "  #   #", "   # #", "    #", "   # #", "  #   #", " #     #", ""],
  reprendre: ["", "  #", "  ###", "  #####", "  ######", "  #####", "  ###", "  #", ""],
  recommencer: ["", "   ### #", "  #   ##", " #   ###", " #", " #     #", "  #   #", "   ###", ""],
};

export function afficherIcone(canvas, nom, couleur) {
  peindre(canvas, 9, (x, y) => ICONES[nom][y][x] === "#" && couleur);
}
