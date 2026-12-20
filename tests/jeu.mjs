/* Vérifie la physique du jeu caché : node tests/jeu.mjs (depuis la racine du projet). */
import assert from "node:assert/strict";
import { creerMatch, avancer, deciderIA, redimensionner, BALLON_R } from "../js/jeu-physique.js";

// Hasard reproductible
const graine = (a) => () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 2 ** 32; };
const DT = 1 / 120;

// 40 matchs complets, le visiteur étant joué par la même logique qu'Elie (puis immobile)
const bilan = [0, 0, 0];
for (let n = 0; n < 40; n++) {
  const h = graine(n + 1), m = creerMatch(1100 + n * 25), immobile = n >= 30;
  let cmd = {}, fin = false, i = 0, inerte = 0, ancre = 0;
  for (; i < 120 * 400 && !fin; i++) {
    if (i % 14 === 0 && !immobile) cmd = deciderIA(m, m.joueurs[0], h);
    fin = avancer(m, cmd, DT, h) === "fin";
    const b = m.ballon;
    assert.ok([b.x, b.y, b.vx, b.vy].every(Number.isFinite), "ballon : valeur non finie");
    assert.ok(b.x >= 0 && b.x <= m.W && b.y <= 1, "ballon hors du terrain");
    if (Math.abs(b.x - ancre) > 60) { ancre = b.x; inerte = 0; } else inerte++;
    assert.ok(immobile || inerte < 120 * 8, `ballon bloqué (match ${n}, x=${b.x | 0}, y=${b.y | 0})`);
  }
  assert.ok(fin, `match ${n} jamais terminé`);
  assert.notEqual(m.score[0], m.score[1], "un match ne finit pas sur une égalité");
  if (!immobile) bilan[m.score[0] > m.score[1] ? 0 : 1]++;
  bilan[2] += m.score[0] + m.score[1];
}

const m = creerMatch(1600);
redimensionner(m, 800);
assert.equal(m.ballon.x, 400);

// Un tir appuyé envoie le ballon vers le but adverse
const t = creerMatch(1600);
Object.assign(t.ballon, { x: t.joueurs[0].x + 60, y: -BALLON_R });
for (let i = 0; i < 8; i++) avancer(t, { tir: true }, DT, () => 1);
assert.ok(t.ballon.vx > 700 && t.ballon.vy < -300, "le tir ne part pas");

// Duel : deux joueurs poussent le ballon l'un contre l'autre. Il reste entre eux, au sol, sans trembler.
const d = creerMatch(1600), [p, q] = d.joueurs;
Object.assign(d.ballon, { x: 800, y: -BALLON_R });
p.x = 720; q.x = 880;
let secousse = 0;
for (let i = 0; i < 240; i++) {
  d.ia = { attente: 9, cmd: { gauche: true } };
  const x = d.ballon.x;
  avancer(d, { droite: true }, DT);
  if (i > 60) secousse = Math.max(secousse, Math.abs(d.ballon.x - x));
  assert.ok(d.ballon.x > p.x && d.ballon.x < q.x, "le ballon traverse un joueur");
}
assert.ok(secousse < 1.5, `le ballon tremble (${secousse.toFixed(2)})`);
assert.ok(d.ballon.y > -BALLON_R - 3, `le ballon décolle tout seul (${d.ballon.y | 0})`);
assert.ok(q.x - p.x > 95, "les joueurs écrasent le ballon");
// … et un tir dans ce contact lobe l'adversaire
for (let i = 0; i < 110; i++) { d.ia = { attente: 9, cmd: {} }; avancer(d, { tir: true }, DT); }
assert.ok(d.ballon.x > q.x && d.ballon.y < -150, "le tir en duel ne passe pas au-dessus");

console.log(`OK : visiteur ${bilan[0]} victoires, Elie ${bilan[1]}, ${(bilan[2] / 40).toFixed(1)} buts par match`);
