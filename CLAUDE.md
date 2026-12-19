# Portfolio UX/UI — consignes pour Claude

Portfolio personnel d'un designer UX/UI (initiales ER), étudiant en Mastère UX/UI à l'ECV Bordeaux.
Site statique, sans build ni framework, publié par GitHub Pages depuis la branche `main` (racine).
Adresse : https://elierbn.github.io/portfolio/

## Fichiers
- `index.html` : accueil (structure uniquement). Avatar 3D détouré (vidéo lue une seule fois).
- `projets.html` : liste des projets (grille de cartes de même taille), générée depuis `js/data/projets.js` (un objet par projet).
- `projet-exemple.html` : template d'étude de cas (structure + `data-projet` pointant vers le fichier de contenu). Nouveau projet : dupliquer le HTML et `js/data/projet-exemple.js`, puis adapter `data-projet`.
- `css/` : `base.css` (polices, variables, reset, signature, commun à toutes les pages), `page.css` (en-tête, conteneur, vignettes, pied de page des pages intérieures), `home.css`, `timeline.css`, `home-projets.css`, `projets.css`, `transition.css`, `projet.css`.
- `js/` (modules ES natifs, pas de build) : `main.js` (accueil), `avatar.js` (WebGL), `projets.js` (grille), `projet.js` (rendu d'une étude de cas), `transition.js` + `boot.js` (transition signature + panneau, uniquement sur les liens `data-transition`, prévue pour la page contact), `utils.js`.
- `js/data/` : contenu éditable. `projet-exemple.js` (objet `PROJET`).
- `bitmoji-alpha.mp4` : vidéo de l'avatar, couleur à gauche et transparence à droite, rendue en WebGL dans un `<canvas>`. Ne pas la remplacer par une balise `<video>` simple.
- `poster.webp` / `last.webp` : première et dernière image de l'avatar (avant lecture, et si `prefers-reduced-motion`).
- `fonts/` : Hanken Grotesk (variable 300-400, titres et texte), chargée en local.

## Direction artistique (à respecter)
- Épuré. **Aucun texte en gras** : titres en Hanken Grotesk 300, texte en Hanken Grotesk 400.
- Couleurs : fond blanc `#fff` (partout), texte `#1c1b19`, gris `#77746e`, traits `rgba(28,27,25,.14)`, accent olive `#7d8f2c` utilisé avec parcimonie.
- Accueil : pas de traits fins ni de contours (trop « généré par IA »), des aplats pleins (`--fill`, noir, olive), beaucoup d'air, pas d'ombres lourdes, pas d'emoji.
- Logo : signature manuscrite « ER » en SVG inline (classe `.sig`), qui s'écrit au chargement.
- Ne pas reprendre la mise en page « nom en haut à gauche, rôles en haut à droite, avatar au centre, gros titre en bas à droite » : c'est celle du site qui a inspiré le projet, à éviter.

## Contenu
- Textes en français. Ne jamais inventer de chiffres ou de résultats : les études de cas suivent problème → démarche → solution → résultats, avec la méthode de mesure affichée.
- L'accueil n'a plus d'anecdotes (retirées, car fausses).

## Technique
- Tester avec un serveur local (extension Live Server) : la vidéo WebGL ne marche pas en ouvrant le fichier directement.
- Vérifier aussi le rendu mobile (≈ 390 px) et `prefers-reduced-motion`.
- Les modules ES exigent un serveur (Live Server), pas `file://`.
- Chemins toujours relatifs (le site est servi sous `/portfolio/`).
