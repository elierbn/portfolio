/* Rend une étude de cas à partir d'un objet de données (voir js/data/). */
import { esc } from "./utils.js";
import { initOverscroll } from "./overscroll.js";
import { PROJETS } from "./data/projets.js";


const src = document.querySelector("script[data-projet]").dataset.projet;
const { PROJET: P } = await import(new URL(src, location.href));

const ph = (img, label) => `<div class="ph${img && img.cls ? ' ' + img.cls : ''}">${esc(label || '')}${img && img.src ? `<img src="${esc(img.src)}" alt="${esc(img.alt || label || '')}" loading="lazy" decoding="async">` : ''}</div>`;

document.getElementById('intro').innerHTML = `
  <p class="label">${esc(P.type)}</p>
  <h1>${esc(P.titre)}</h1>
  <p class="lead">${esc(P.contexte)}</p>
  <dl class="meta">${P.meta.map(([k, v]) => `<div><dt class="label">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <figure class="cover">${ph(P.couverture, P.couverture.src ? '' : 'Capture de couverture — 2400 × 1500 px')}<figcaption class="cap">${esc(P.couverture.legende)}</figcaption></figure>`;

document.getElementById('brief').innerHTML = [['Problème', P.enBref.probleme], ['Solution', P.enBref.solution], ['Résultat', P.enBref.resultat]]
  .map(([k, v]) => `<div><span class="label">${k}</span><p>${esc(v)}</p></div>`).join('');

document.getElementById('kpis').innerHTML = P.chiffres
  .map(c => `<div class="kpi"><div class="v">${esc(c.valeur)}</div><div class="l">${esc(c.label)}</div><div class="d">${esc(c.detail)}</div></div>`).join('');

const quote = q => q ? `<blockquote class="quote"><p>${esc(q.texte)}</p><cite>${esc(q.auteur)}</cite></blockquote>` : '';
const list = rows => `<ul class="list">${rows.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>`;

document.getElementById('probleme').innerHTML = `
  <p class="label">Le problème</p>
  <h2>${esc(P.probleme.titre)}</h2>
  ${P.probleme.textes.map(t => `<p>${esc(t)}</p>`).join('')}
  ${quote(P.probleme.citation)}
  <div class="hmw"><span class="label">La question de départ</span><p>${esc(P.probleme.hmw)}</p></div>
  <p class="label" style="margin-top:44px">Contraintes</p>
  ${list(P.probleme.contraintes)}`;

document.getElementById('demarche').innerHTML = `
  <p class="label">La démarche</p>
  <h2>${esc(P.demarche.titre)}</h2>
  <p>${esc(P.demarche.texte)}</p>
  ${list(P.demarche.methodes)}
  <p class="label" style="margin-top:48px">Ce que j’ai appris</p>
  <div class="insights">${P.demarche.insights.map(i => `<div class="insight"><span class="label">Insight</span><h3>${esc(i.titre)}</h3><p>${esc(i.texte)}</p></div>`).join('')}</div>`;

document.getElementById('solution').innerHTML = `
  <p class="label">La solution</p>
  <h2>${esc(P.solution.titre)}</h2>
  ${P.solution.decisions.map(d => `
    <div class="decision">
      <h3>${esc(d.titre)}</h3>
      <div class="steps">
        <div><span class="label">Insight</span><p>${esc(d.insight)}</p></div>
        <div><span class="label">Décision</span><p>${esc(d.decision)}</p></div>
      </div>
      <div class="ba" style="--x:50%">
        ${ph(d.avant, d.avant.src ? '' : d.avant.label)}
        ${ph({ ...d.apres, cls: 'after' }, d.apres.src ? '' : d.apres.label)}
        <span class="tag b">Avant</span><span class="tag a">Après</span>
        <span class="line"></span>
        <input type="range" min="0" max="100" value="50" aria-label="Comparer avant et après : ${esc(d.titre)}">
      </div>
    </div>`).join('')}
  <p class="label" style="margin-top:64px">Itérations</p>
  <ul class="iters">${P.solution.iterations.map(([v, c, r]) => `<li><span>${esc(v)}</span><span>${esc(c)}</span><span>${esc(r)}</span></li>`).join('')}</ul>`;

const fmtVal = (v, u) => `${v}${u === '%' ? ' %' : u ? ' ' + u : ''}`;
const delta = m => {
  const d = m.apres - m.avant;
  if (m.unite === '%' || m.ecart === 'pts') return `${d > 0 ? '+' : '−'}${Math.abs(d)} pts`;
  const pct = Math.round(Math.abs(d) / m.avant * 100);
  return `${d > 0 ? '+' : '−'}${pct} %`;
};
document.getElementById('resultats').innerHTML = `
  <p class="label">Les résultats</p>
  <h2>${esc(P.resultats.titre)}</h2>
  <div class="results">${P.resultats.mesures.map(m => {
    const max = Math.max(m.avant, m.apres);
    return `<div class="res">
      <div class="res-head"><span>${esc(m.label)}</span><span>${esc(delta(m))}</span></div>
      <div class="row"><span>Avant</span><div class="track"><div class="fill" data-w="${m.avant / max * 100}"></div></div><b>${esc(fmtVal(m.avant, m.unite))}</b></div>
      <div class="row after"><span>Après</span><div class="track"><div class="fill" data-w="${m.apres / max * 100}"></div></div><b>${esc(fmtVal(m.apres, m.unite))}</b></div>
    </div>`;
  }).join('')}</div>
  <p class="method">Méthode — ${esc(P.resultats.methode)}</p>
  ${quote(P.resultats.citation)}`;

document.getElementById('apprentissages').innerHTML = `
  <p class="label">Apprentissages</p>
  <h2>${esc(P.apprentissages.titre)}</h2>
  ${list(P.apprentissages.points)}`;

// Voisins dans l'ordre de js/data/projets.js ; après le dernier projet, retour à la section Projets de l'accueil.
const page = location.pathname.split('/').pop();
const i = PROJETS.findIndex(p => p.lien === page);
const voisin = (p, label) => p && { ...p, label };
initOverscroll(
  voisin(PROJETS[i - 1], 'Projet précédent'),
  voisin(PROJETS[i + 1], 'Projet suivant') || { titre: 'Mes projets', lien: 'index.html#projets', label: 'Retour aux projets' }
);

// Sommaire avec section active
const chaps = [['probleme', 'Problème'], ['demarche', 'Démarche'], ['solution', 'Solution'], ['resultats', 'Résultats'], ['apprentissages', 'Apprentissages']];
const toc = document.getElementById('toc');
toc.innerHTML = chaps.map(([id, t], i) => `<li><a href="#${id}" data-id="${id}"><span class="n">${i + 1}</span><span>${t}</span></a></li>`).join('');
const liens = [...toc.querySelectorAll('a')], secs = chaps.map(([id]) => document.getElementById(id));
// Chaque entrée se remplit au fil de la lecture de sa section ; les sections lues restent foncées.
const spy = () => {
  const ligne = innerHeight * 0.4;
  let actif = 0;
  secs.forEach((el, i) => { if (el.getBoundingClientRect().top <= ligne) actif = i; });
  secs.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (ligne - r.top) / r.height));
    liens[i].style.setProperty('--p', p);
    liens[i].classList.toggle('on', i === actif);
    liens[i].classList.toggle('fait', i < actif);
  });
};
addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();

// Comparateurs avant / après
document.querySelectorAll('.ba input').forEach(r => r.addEventListener('input', () => r.parentElement.style.setProperty('--x', r.value + '%')));

// Barres de résultats animées à l'arrivée
const bars = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('.fill').forEach(f => f.style.width = f.dataset.w + '%'); bars.unobserve(e.target); } });
}, { threshold: .3 });
document.querySelectorAll('.res').forEach(r => bars.observe(r));

// Barre de progression de lecture
const bar = document.getElementById('bar'), prog = document.getElementById('progress');
const onScroll = () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  bar.classList.toggle('scrolled', scrollY > 8);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
