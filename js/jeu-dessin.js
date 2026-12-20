/* Jeu de foot caché : dessin. Elie est un pantin découpé dans last.webp (tête, buste, deux jambes) ;
   le visiteur reprend ce corps en gris et rouge, avec une tête dessinée ici. */
import { clamp } from "./utils.js";
import { BALLON_R, BUT_L, BUT_H, DUREE_TIR } from "./jeu-physique.js";
import { creerStade } from "./jeu-stade.js";

const charger = (src) => new Promise((ok, ko) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => ko(new Error(`Image introuvable : ${src}`));
  i.src = src;
});

// Contours de découpe, en pixels de last.webp (720 × 1280)
const PIECES = {
  tete: [[270, 50], [450, 50], [450, 242], [270, 242]],
  buste: [[140, 236], [580, 236], [580, 726], [514, 726], [514, 628], [210, 628], [210, 726], [140, 726]],
  jambeG: [[218, 612], [362, 612], [362, 740], [326, 1168], [306, 1176], [306, 1236], [180, 1236], [180, 1150], [218, 1150]],
  jambeD: [[358, 612], [508, 612], [508, 1150], [540, 1150], [540, 1236], [418, 1236], [418, 1176], [402, 1168], [358, 740]],
};

function decouper(source) {
  return Object.fromEntries(Object.entries(PIECES).map(([nom, pts]) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    const c = document.createElement("canvas");
    c.width = Math.max(...xs) - x;
    c.height = Math.max(...ys) - y;
    const g = c.getContext("2d");
    g.beginPath();
    pts.forEach(([px, py]) => g.lineTo(px - x, py - y));
    g.clip();
    g.drawImage(source, -x, -y);
    return [nom, { c, x, y }];
  }));
}

// Corps du visiteur : veste rouge, mains et pantalon gris
function corpsVisiteur(img) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], v = p[i + 1], b = p[i + 2], y = i / 4 / c.width;
    const l = r * 0.3 + v * 0.6 + b * 0.1, vif = Math.max(r, v, b) - Math.min(r, v, b) > 22;
    const peau = r > v * 1.18 && l > 95;
    if (vif && !peau && y > 236 && y < 640) { p[i] = Math.min(255, l * 1.75); p[i + 1] = l * 0.62; p[i + 2] = l * 0.42; continue; }
    const n = peau ? Math.min(235, l * 1.35) : y >= 640 && y < 1165 ? l * 1.7 : l;
    p[i] = n; p[i + 1] = n; p[i + 2] = n * 0.98;
  }
  g.putImageData(d, 0, 0);
  return c;
}

// Tête du visiteur : personnage neutre en argile claire, casquette rouge. Repère : rayon 44, menton en (0, 44).
function teteVisiteur() {
  const Z = 4, c = document.createElement("canvas");
  c.width = c.height = 130 * Z;
  const g = c.getContext("2d");
  g.scale(Z, Z);
  g.translate(62, 66);
  const forme = (couleur, trace) => { g.fillStyle = couleur; g.beginPath(); trace(); g.fill(); };
  const volume = (x, y, r, clair, sombre) => {
    const d = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15);
    d.addColorStop(0, clair);
    d.addColorStop(1, sombre);
    return d;
  };
  const argile = volume(0, 0, 46, "#fbf8f2", "#c3bcae");
  forme("#cbc4b6", () => { g.ellipse(-40, 6, 8, 11, 0, 0, 7); g.ellipse(40, 6, 8, 11, 0, 0, 7); });
  forme(argile, () => g.ellipse(0, 2, 40, 43, 0, 0, 7));
  // Yeux, sourcils, sourire
  [-15, 15].forEach((x) => {
    forme("#fff", () => g.ellipse(x + 2, 6, 8.5, 9.5, 0, 0, 7));
    forme("#1c1b19", () => g.ellipse(x + 5, 6.5, 5, 6, 0, 0, 7));
    forme("#fff", () => g.arc(x + 6.8, 4, 1.8, 0, 7));
  });
  g.strokeStyle = "#1c1b19";
  g.lineCap = "round";
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(-21, -8); g.quadraticCurveTo(-13, -12, -6, -8); g.moveTo(11, -8); g.quadraticCurveTo(19, -12, 26, -8); g.stroke();
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(-8, 25); g.quadraticCurveTo(5, 35, 18, 24); g.stroke();
  forme("rgba(120, 108, 90, 0.28)", () => g.ellipse(4, 17, 5, 3, 0, 0, 7));
  // Casquette, visière vers le but adverse
  forme(volume(-4, -30, 46, "#ff7a5c", "#d93a1e"), () => { g.moveTo(-42, -10); g.bezierCurveTo(-46, -58, 44, -60, 42, -12); g.quadraticCurveTo(0, -22, -42, -10); });
  forme("#b92d14", () => { g.moveTo(8, -17); g.quadraticCurveTo(44, -24, 64, -11); g.quadraticCurveTo(66, -6, 58, -7); g.quadraticCurveTo(38, -12, 10, -11); });
  forme("#ffd23f", () => g.ellipse(-1, -50, 6, 3, 0, 0, 7));
  return c;
}

export const DUREE_REMISE = 3.1; // secondes, du coup de sifflet final à la médaille autour du cou
const MARCHE_H = 66;             // hauteur du podium

const etape = (t, debut, fin) => { const u = clamp((t - debut) / (fin - debut), 0, 1); return u * u * (3 - 2 * u); };

export async function creerDessin(canvas, calme) {
  const [avatar, ballon] = await Promise.all([charger("last.webp"), charger("assets/jeu/ballon.webp")]);
  const pantins = [{ ...decouper(corpsVisiteur(avatar)), tete: null }, decouper(avatar)];
  const visiteur = teteVisiteur();
  const ctx = canvas.getContext("2d");
  const stade = creerStade(ctx);
  const vue = { k: 1, sol: 0, w: 0, h: 0, dpr: 1 };
  let eclats = [], temps = 0, remise = null;

  // Adapte le canvas à l'écran et renvoie la largeur du terrain, en unités du monde
  const cadrer = (tactile) => {
    vue.w = innerWidth;
    vue.h = innerHeight;
    vue.dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(vue.w * vue.dpr);
    canvas.height = Math.round(vue.h * vue.dpr);
    const W = clamp((900 * vue.w) / vue.h, 1150, 2100);
    vue.k = vue.w / W;
    vue.sol = vue.h - Math.max(130 * vue.k, tactile ? Math.min(190, vue.h * 0.28) : 0);
    stade.cadrer(W, vue.k * vue.dpr, -vue.sol / vue.k, (vue.h - vue.sol) / vue.k + 1);
    return W;
  };

  const piece = (p, px, py, sx, sy, rot, x, y) => { // (px, py) : pivot dans l'image, posé en (x, y)
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.drawImage(p.c, p.x - px, p.y - py);
    ctx.restore();
  };

  const ombre = (x, r, haut) => {
    ctx.fillStyle = "rgba(28, 27, 25, 0.22)";
    ctx.beginPath();
    ctx.ellipse(x, 4, r * clamp(1 - haut / 900, 0.35, 1), 6, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  const dessinerJoueur = (j, b) => {
    const p = pantins[j.camp], marche = j.y < 0 ? 0.35 : Math.min(1, Math.abs(j.vx) / 300) * 0.5 * Math.sin(j.pas / 42);
    const frappe = j.tir > 0 ? -j.dir * 1.35 * Math.sin((1 - j.tir / DUREE_TIR) * Math.PI) : 0;
    const avantD = j.dir > 0, penche = (j.vx / 520) * 0.1;
    ctx.save();
    ctx.translate(j.x, j.y - Math.abs(marche) * 5);
    piece(p.jambeG, 296, 640, 0.16, 0.075, marche + (avantD ? 0 : frappe), -9, -42);
    piece(p.jambeD, 428, 640, 0.16, 0.075, -marche + (avantD ? frappe : 0), 9, -42);
    ctx.translate(0, -40);
    ctx.rotate(penche);
    const regard = j.tete ?? clamp((b.x - j.x) / 900, -0.14, 0.14);
    piece(p.buste, 360, 625, 0.155, 0.095, 0, 0, 2);
    if (p.tete) piece(p.tete, 360, 238, 0.52, 0.52, regard, 0, -28);
    else {
      ctx.translate(0, -28);
      ctx.rotate(regard);
      ctx.drawImage(visiteur, -62, -66 - 44, 130, 130);
    }
    ctx.restore();
  };

  /* But vu de trois quarts : côté proche (P) et côté lointain (L), du poteau (avant) au fond du filet (arrière).
     Le fond se dessine avant les joueurs et l'avant après, pour que le ballon entre vraiment dedans. */
  const P = { haut: [BUT_L - 10, -BUT_H - 10], bas: [BUT_L - 10, 22], fondHaut: [48, -BUT_H], fondBas: [8, 22] };
  const L = { haut: [BUT_L + 12, -BUT_H + 10], bas: [BUT_L + 12, -34], fondHaut: [70, -BUT_H + 16], fondBas: [32, -34] };

  const trait = (points, largeur, couleur, dx = 0) => {
    ctx.strokeStyle = couleur;
    ctx.lineWidth = largeur;
    ctx.beginPath();
    points.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x + dx, y));
    ctx.stroke();
  };

  // Pan de filet tendu entre quatre coins : a-b en haut, c-d en bas
  const filet = (a, b, c, d, nx, ny, opacite) => {
    const entre = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    ctx.fillStyle = "rgba(17, 22, 58, 0.14)";
    ctx.beginPath();
    [a, b, d, c].forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y));
    ctx.fill();
    const maille = `rgba(255, 255, 255, ${opacite})`;
    for (let i = 0; i <= nx; i++) trait([entre(a, b, i / nx), entre(c, d, i / nx)], 2, maille);
    for (let i = 0; i <= ny; i++) trait([entre(a, c, i / ny), entre(b, d, i / ny)], 2, maille);
  };

  const dessinerBut = (x, sens, devant) => { // sens : 1 à gauche, -1 à droite
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(sens, 1);
    ctx.lineCap = ctx.lineJoin = "round";
    if (devant) {
      filet(P.fondHaut, P.haut, P.fondBas, P.bas, 5, 16, 0.5);
      trait([P.haut, P.fondHaut, P.fondBas, P.bas], 5, "#c3cde0");
      trait([L.haut, P.haut, P.bas], 15, "#b4bfd4");
      trait([L.haut, P.haut, P.bas], 10, "#fff", 1.5);
    } else {
      filet(L.fondHaut, L.haut, L.fondBas, L.bas, 5, 15, 0.4);
      filet(P.fondHaut, L.fondHaut, P.fondBas, L.fondBas, 2, 16, 0.5);
      filet(P.fondHaut, P.haut, L.fondHaut, L.haut, 5, 2, 0.6);
      trait([L.haut, L.fondHaut, L.fondBas, L.bas], 4, "#a9b5cd");
      trait([P.fondBas, L.fondBas], 4, "#a9b5cd");
      trait([L.haut, L.bas], 12, "#a3afc7");
      trait([L.haut, L.bas], 7, "#e6ebf5", 1.5);
    }
    ctx.restore();
  };

  // Confettis ; sens : 1 vers la droite, -1 vers la gauche, 0 des deux côtés
  const eclater = (x, haut, sens) => {
    eclats = Array.from({ length: 70 }, (_, i) => ({
      x, y: -haut - Math.random() * 120, vx: (sens || (i % 2) * 2 - 1) * (150 + Math.random() * 800), vy: -300 - Math.random() * 800,
      a: Math.random() * 6, va: (Math.random() - 0.5) * 14, t: 14 + Math.random() * 18, c: ["#ff5a3c", "#ffd23f", "#b9c94a", "#ffffff", "#2f6bff"][i % 5],
    }));
  };
  const feter = (m) => eclater(m.dernierBut === 0 ? m.W - BUT_L : BUT_L, 180, m.dernierBut === 0 ? -1 : 1);

  // Fin de match : le perdant remet la médaille au vainqueur, monté sur le podium (null pour arrêter)
  const remettreMedaille = (m) => { remise = m && { t: calme ? DUREE_REMISE : 0, gagnant: m.score[0] > m.score[1] ? 0 : 1 }; };

  const dessinerPodium = (x, leve) => {
    const h = MARCHE_H * leve;
    ctx.fillStyle = "rgba(28, 27, 25, 0.22)";
    ctx.beginPath(); ctx.ellipse(x, 12, 104 * leve, 10, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 110, -h - 20, 220, h + 32); ctx.clip(); // il sort du sol
    ctx.translate(x, MARCHE_H - h);
    ctx.fillStyle = "#e0a91f";
    ctx.beginPath(); ctx.roundRect(-84, -MARCHE_H, 168, MARCHE_H + 12, [0, 0, 10, 10]); ctx.fill();
    ctx.fillStyle = "#ffe58a";
    ctx.beginPath(); ctx.ellipse(0, -MARCHE_H, 84, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#11163a";
    ctx.font = '400 50px "Hanken Grotesk", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("1", 0, -MARCHE_H / 2 + 12);
    ctx.restore();
  };

  // (x, y) : centre de la médaille ; e : demi-écart du ruban, l : sa longueur
  const dessinerMedaille = (x, y, e, l) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = "round";
    [["#2f6bff", -1], ["#ff5a3c", 1]].forEach(([c, s]) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(s * e, -l); ctx.lineTo(0, -10); ctx.stroke();
    });
    ctx.fillStyle = "#c98a12";
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(-0.8, -0.8, 12.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff3b8";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.2 : 7.5, a = (i * Math.PI) / 5 - Math.PI / 2; ctx.lineTo(r * Math.cos(a), r * Math.sin(a)); }
    ctx.fill();
    ctx.restore();
  };

  const dessinerRemise = (m, dt) => {
    const avantT = remise.t, t = (remise.t += dt), c = m.W / 2;
    const G = m.joueurs[remise.gagnant], P = m.joueurs[1 - remise.gagnant], cote = P.camp === 0 ? -1 : 1;
    const marcher = (de, vers, u) => ({ x: de + (vers - de) * u, vx: u > 0.02 && u < 0.98 ? Math.sign(vers - de) * 330 : 0, pas: Math.abs(vers - de) * u });
    const fini = t >= DUREE_REMISE - 0.3;

    // Le vainqueur rejoint le podium, saute dessus, puis fête sa médaille
    const saut = etape(t, 0.8, 1.15), joie = fini && !calme ? Math.abs(Math.sin((t - DUREE_REMISE + 0.3) * 5)) * 34 : 0;
    const g = { ...G, ...marcher(G.x, c, etape(t, 0, 1)), tir: 0, y: -MARCHE_H * saut - 60 * Math.sin(saut * Math.PI) - joie };
    g.tete = fini ? 0 : cote * 0.2 * etape(t, 2.2, 2.5); // il penche la tête pour recevoir le ruban
    // Le perdant part chercher la médaille, revient et se hisse pour la passer
    const loin = c + cote * 330, pres = c + cote * 122, hisse = Math.sin(clamp((t - 2.1) / 0.7, 0, 1) * Math.PI);
    const p = { ...P, ...(t < 1.2 ? marcher(P.x, loin, etape(t, 0, 1.1)) : marcher(loin, pres, etape(t, 1.2, 2))), tir: 0, y: -62 * hisse };
    p.tete = fini ? cote * 0.24 : -cote * 0.1;

    ombre(p.x, 40, -p.y);
    dessinerPodium(c, etape(t, 0.1, 0.6));
    dessinerJoueur(p, p);
    dessinerJoueur(g, g);
    if (t > 1.15) {
      // Dans la main du perdant, puis par-dessus la tête du vainqueur, jusqu'à son cou
      const u = etape(t, 2.15, DUREE_REMISE - 0.3), mx = p.x - cote * 34, my = p.y - 44, cou = g.y - 42;
      const x = mx + (g.x - mx) * Math.min(1, u * 1.5), y = my + (cou - my) * u - 165 * Math.sin(u * Math.PI);
      dessinerMedaille(x, y, 10 + 5 * u, 30 - 4 * u);
    }
    if (!calme && avantT < DUREE_REMISE - 0.3 && fini) eclater(c, 260, 0);
  };

  const dessiner = (m, dt) => {
    const { k, sol, dpr, w, h } = vue;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.translate(0, sol);
    ctx.scale(k, k);

    temps += dt;
    stade.dessiner(calme ? 0 : temps, calme ? 0 : remise ? +(remise.t > DUREE_REMISE - 0.3) * 0.7 : m.phase === "but" ? Math.min(1, m.pause) : 0);

    dessinerBut(0, 1, false);
    dessinerBut(m.W, -1, false);
    if (remise) dessinerRemise(m, dt);
    else {
      const b = m.ballon;
      m.joueurs.forEach((j) => ombre(j.x, 40, -j.y));
      ombre(b.x, 24, -b.y);
      [1, 0].forEach((i) => dessinerJoueur(m.joueurs[i], b));

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.drawImage(ballon, -BALLON_R, -BALLON_R, BALLON_R * 2, BALLON_R * 2);
      ctx.restore();
    }

    dessinerBut(0, 1, true);
    dessinerBut(m.W, -1, true);

    eclats = eclats.filter((e) => e.y < 200);
    eclats.forEach((e) => {
      e.vy += 1500 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.a += e.va * dt;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.a);
      ctx.fillStyle = e.c;
      ctx.fillRect(-e.t / 2, -e.t / 4, e.t, e.t / 2);
      ctx.restore();
    });
  };

  // Portraits pour le tableau d'affichage
  const portrait = (c, camp) => {
    c.width = c.height = 144;
    const g = c.getContext("2d");
    if (camp === 0) g.drawImage(visiteur, 4, 4, 140, 140);
    else { const t = pantins[1].tete.c; g.drawImage(t, 8, 4, 126, 134); }
  };

  return { cadrer, dessiner, feter, remettreMedaille, portrait };
}
