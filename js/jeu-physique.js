/* Jeu de foot caché : règles, physique et adversaire, sans affichage (testable avec `node tests/jeu.mjs`).
   Unités du monde : le sol est à y = 0, les y négatifs montent. But gauche : le visiteur. But droit : Elie. */
import { clamp } from "./utils.js";

export const BALLON_R = 24;
export const BUT_L = 140;
export const BUT_H = 380;
export const TETE = { y: -112, r: 44 };
export const DUREE = 60;        // secondes de jeu
export const DUREE_BUT = 1.6;   // arrêt de jeu après un but
export const DUREE_TIR = 0.28;
const GRAVITE = 1500;                // du ballon
const PLAFOND = -760;
const CORPS = [TETE, { y: -40, r: 30 }];
const ECART = 84;                   // distance minimale entre deux joueurs côte à côte
const VITESSE_MAX = 1700;
const BORD = BUT_L - 80;            // les joueurs peuvent entrer dans le but : poussé jusque-là, le ballon y entre aussi

const joueur = (camp) => ({ camp, dir: camp === 0 ? 1 : -1, x: 0, y: 0, vx: 0, vy: 0, tir: 0, touche: false, pas: 0, sonne: 0 });

export function creerMatch(largeur) {
  const m = {
    W: largeur, score: [0, 0], temps: DUREE, phase: "jeu", pause: 0, prolongation: false, dernierBut: 0, duel: 0,
    joueurs: [joueur(0), joueur(1)], ballon: { x: 0, y: 0, vx: 0, vy: 0, angle: 0 }, ia: { attente: 0, cmd: {} },
  };
  engager(m);
  return m;
}

function engager(m) {
  m.joueurs.forEach((j) => Object.assign(j, { x: m.W * (j.camp === 0 ? 0.28 : 0.72), y: 0, vx: 0, vy: 0, tir: 0, sonne: 0 }));
  Object.assign(m.ballon, { x: m.W / 2, y: -480, vx: 0, vy: 0 });
  m.duel = 0;
  m.phase = "jeu";
}

// L'écran change de taille : on garde les positions relatives.
export function redimensionner(m, largeur) {
  const k = largeur / m.W;
  m.joueurs.forEach((j) => { j.x *= k; });
  m.ballon.x *= k;
  m.W = largeur;
}

function bougerJoueur(m, j, cmd, dt) {
  j.sonne = Math.max(0, j.sonne - dt);
  if (j.sonne > 0) cmd = {}; // repoussé par une frappe : il perd un instant le contrôle
  const vise = ((cmd.droite ? 1 : 0) - (cmd.gauche ? 1 : 0)) * 500;
  j.vx += clamp(vise - j.vx, -(j.sonne ? 900 : 4500) * dt, (j.sonne ? 900 : 4500) * dt);
  if (cmd.saut && j.y === 0) j.vy = -950;
  j.vy += 2400 * dt;
  j.y += j.vy * dt;
  if (j.y >= 0) { j.y = 0; j.vy = 0; }
  j.x = clamp(j.x + j.vx * dt, BORD, m.W - BORD);
  j.pas += Math.abs(j.vx) * dt;
  // Un appui = un tir : il faut relâcher la touche pour tirer à nouveau
  if (cmd.tir && !j.tirTenu && j.tir <= 0) { j.tir = DUREE_TIR; j.touche = false; }
  j.tirTenu = !!cmd.tir;
  j.tir = Math.max(0, j.tir - dt);
}

// Deux joueurs au contact se bloquent et se poussent, sans se traverser
function separerJoueurs(m) {
  const [a, b] = m.joueurs, dx = b.x - a.x, reste = ECART - Math.abs(dx);
  if (reste <= 0 || Math.abs(a.y - b.y) > 125) return;
  const s = dx < 0 ? -1 : 1;
  ecarter(m, a, b, s, reste);
  if ((a.vx - b.vx) * s > 0) a.vx = b.vx = (a.vx + b.vx) / 2;
}

// Écarte les joueurs de `reste`, à parts égales ; si l'un est contre son bord, l'autre recule de tout
function ecarter(m, a, b, s, reste) {
  const ecart = Math.abs(b.x - a.x) + reste;
  a.x = clamp(a.x - (s * reste) / 2, BORD, m.W - BORD);
  b.x = clamp(a.x + s * ecart, BORD, m.W - BORD);
  a.x = clamp(b.x - s * ecart, BORD, m.W - BORD);
}

// Rebond du ballon sur un point (cx, cy) de rayon r, qui se déplace à (vx, vy)
function rebond(b, cx, cy, r, vx, vy, elasticite) {
  const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy) || 1, min = r + BALLON_R;
  if (d >= min) return false;
  const nx = dx / d, ny = dy / d;
  b.x = cx + nx * min;
  b.y = cy + ny * min;
  const v = (b.vx - vx) * nx + (b.vy - vy) * ny;
  if (v < 0) { b.vx -= (1 + elasticite) * v * nx; b.vy -= (1 + elasticite) * v * ny; }
  return true;
}

function tirer(m, j, b) {
  if (j.tir <= 0 || j.touche || j.tir > DUREE_TIR - 0.02) return;
  if (Math.hypot(b.x - (j.x + j.dir * 34), b.y - (j.y - 34)) > BALLON_R + 50) return;
  j.touche = true;
  const autre = m.joueurs[1 - j.camp], devant = (autre.x - b.x) * j.dir;
  if (devant > 0 && devant < 75 && b.y > autre.y - 80) {
    // Adversaire collé au ballon : la frappe le fait reculer et le ballon passe au-dessus de lui
    Object.assign(autre, { vx: j.dir * 620, vy: -260, sonne: 0.28 });
    b.vx = j.dir * 300;
    b.vy = -860;
    return;
  }
  const volee = b.y - j.y < -75; // ballon haut : frappe tendue ; ballon au sol : frappe levée
  b.vx = j.dir * (volee ? 1150 : 980) + j.vx * 0.35;
  b.vy = volee ? -260 : -600;
}

const appui = (j, b) => CORPS.some((c) => Math.hypot(b.x - j.x, b.y - j.y - c.y) < c.r + BALLON_R + 1.5);

/* Ballon pris entre les deux joueurs : c'est un objet solide. Il arrête leur course, suit leur poussée
   commune et reste au sol jusqu'à ce que l'un tire, saute ou recule. */
function duel(m, dt) {
  const b = m.ballon, [a, c] = m.joueurs;
  const entre = (b.x - a.x) * (b.x - c.x) < 0;
  if (!entre || !appui(a, b) || !appui(c, b)) { m.duel = 0; return; }
  m.duel += dt;
  if (b.y < Math.min(a.y, c.y) - 110) { b.vx += (b.x < m.W / 2 ? 1 : -1) * 500 * dt; return; } // posé sur les têtes : il roule
  const s = c.x < a.x ? -1 : 1, place = 2 * (30 + BALLON_R) - 4, reste = place - Math.abs(c.x - a.x);
  if (reste > 0) ecarter(m, a, c, s, reste);
  const pousse = clamp((a.vx + c.vx) / 2, -140, 140);
  if ((a.vx - c.vx) * s > 0) a.vx = c.vx = pousse;
  if (b.vy > -200) { b.x = (a.x + c.x) / 2; b.vx = pousse; }
  if (m.duel > 2.5) { b.vy = -700; b.vx = (b.x < m.W / 2 ? 1 : -1) * 160; m.duel = 0; } // trop long : il finit par gicler
}

function bougerBallon(m, dt) {
  const b = m.ballon;
  b.vy += GRAVITE * dt;
  const v = Math.hypot(b.vx, b.vy);
  if (v > VITESSE_MAX) { b.vx *= VITESSE_MAX / v; b.vy *= VITESSE_MAX / v; }
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  m.joueurs.forEach((j) => {
    tirer(m, j, b);
    CORPS.forEach((c) => rebond(b, j.x, j.y + c.y, c.r, j.vx, j.vy, c === TETE ? 0.7 : 0.25));
  });
  duel(m, dt);

  // Barres transversales : point le plus proche du segment ; posé dessus, le ballon roule vers le terrain
  [[0, BUT_L, 1], [m.W - BUT_L, m.W, -1]].forEach(([x1, x2, sens]) => {
    if (rebond(b, clamp(b.x, x1, x2), -BUT_H, 8, 0, 0, 0.55) && b.y < -BUT_H) b.vx += sens * 40;
  });

  if (b.y < PLAFOND) { b.y = PLAFOND; b.vy = Math.abs(b.vy) * 0.5; }
  if (b.x < BALLON_R) { b.x = BALLON_R; b.vx = Math.abs(b.vx) * 0.6; }
  if (b.x > m.W - BALLON_R) { b.x = m.W - BALLON_R; b.vx = -Math.abs(b.vx) * 0.6; }
  if (b.y > -BALLON_R) {
    b.y = -BALLON_R;
    if (b.vy > 0) b.vy = b.vy > 90 ? -b.vy * 0.68 : 0; // une frappe qui part vers le haut n'est pas annulée
    b.vx *= 1 - 0.9 * dt;
  }
  b.angle += (b.vx / BALLON_R) * dt;
}

// Adversaire : décide environ 10 fois par seconde, anticipe la retombée du ballon et se trompe parfois pour rester battable.
export function deciderIA(m, j, hasard = Math.random) {
  const b = m.ballon, d = j.dir;
  const devant = (b.x - j.x) * d;                       // > 0 : le ballon est entre lui et le but adverse
  const haut = -b.y;
  // Temps avant que le ballon retombe à hauteur de tête, et endroit où il sera alors
  const chute = haut > 150 ? Math.min(0.8, (-b.vy + Math.sqrt(b.vy * b.vy + 2 * GRAVITE * (haut - 150))) / GRAVITE) : 0.15;
  const arrivee = clamp(b.x + b.vx * chute, 0, m.W);
  let cible = arrivee - d * 42;
  if (devant > m.W * 0.3) cible = d < 0 ? m.W * 0.74 : m.W * 0.26; // ballon loin : il se replace
  if (b.vx * d < -250 && haut > 130 && arrivee * d < j.x * d) cible = arrivee - d * 60; // lob vers son but : il recule
  if (devant < 0) cible = b.x - d * 95;                 // dépassé : il revient derrière le ballon
  const ecart = cible - j.x;
  return {
    gauche: ecart < -12,
    droite: ecart > 12,
    saut: (devant < 0 && devant > -110 && haut < 110) || (Math.abs(devant) < 120 && haut > 180 && haut < 400 && b.vy > -100 && hasard() < 0.6),
    tir: devant > 0 && devant < 95 && haut < 140 && hasard() < (m.duel > 0 ? 0.3 : 0.8),
  };
}

/* Avance d'un pas. Renvoie "but" ou "fin" quand cela arrive, sinon undefined. */
export function avancer(m, cmd, dt, hasard = Math.random) {
  if (m.phase === "fin") return;
  m.ia.attente -= dt;
  if (m.ia.attente <= 0) { m.ia.attente = 0.1; m.ia.cmd = deciderIA(m, m.joueurs[1], hasard); }
  bougerJoueur(m, m.joueurs[0], cmd, dt);
  bougerJoueur(m, m.joueurs[1], m.ia.cmd, dt);
  separerJoueurs(m);
  bougerBallon(m, dt);

  if (m.phase === "but") {
    m.pause -= dt;
    if (m.pause > 0) return;
    if (m.temps <= 0 && m.score[0] !== m.score[1]) { m.phase = "fin"; return "fin"; }
    engager(m);
    return;
  }

  const b = m.ballon, dedans = b.y > -BUT_H;
  const marque = dedans && b.x < BUT_L - 10 ? 1 : dedans && b.x > m.W - BUT_L + 10 ? 0 : -1;
  if (marque >= 0) {
    m.score[marque]++;
    m.dernierBut = marque;
    m.phase = "but";
    m.pause = DUREE_BUT;
    return "but";
  }

  m.temps = Math.max(0, m.temps - dt);
  if (m.temps === 0) {
    if (m.score[0] !== m.score[1]) { m.phase = "fin"; return "fin"; }
    m.prolongation = true; // égalité : le prochain but gagne
  }
}
