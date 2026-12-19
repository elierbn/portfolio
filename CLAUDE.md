# Portfolio UX/UI — consignes pour Claude

Portfolio personnel d'un designer UX/UI (initiales ER), étudiant en Mastère UX/UI à l'ECV Bordeaux.
Site statique, sans build ni framework, publié par GitHub Pages depuis la branche `main` (racine).
Adresse : https://elierbn.github.io/portfolio/

## Fichiers
- `index.html` : accueil. Avatar 3D détouré (vidéo lue une seule fois), anecdotes à faire défiler, frise « Mon parcours » en 3D pilotée par le scroll.
- `projet-exemple.html` : template d'étude de cas. Tout le contenu est dans l'objet `PROJET` en haut du script : pour un nouveau projet, dupliquer le fichier et ne modifier que cet objet.
- `bitmoji-alpha.mp4` : vidéo de l'avatar, couleur à gauche et transparence à droite, rendue en WebGL dans un `<canvas>`. Ne pas la remplacer par une balise `<video>` simple.
- `poster.webp` / `last.webp` : première et dernière image de l'avatar (avant lecture, et si `prefers-reduced-motion`).
- `fonts/` : Archivo (variable, titres) et Inter 400 (texte), chargées en local.

## Direction artistique (à respecter)
- Épuré. **Aucun texte en gras** : titres en Archivo 300, texte en Inter 400.
- Couleurs : fond `#f1f0ec`, texte `#1c1b19`, gris `#77746e`, traits `rgba(28,27,25,.14)`, accent olive `#7d8f2c` utilisé avec parcimonie.
- Fins traits de séparation, beaucoup d'air, pas d'ombres lourdes, pas d'emoji.
- Logo : signature manuscrite « ER » en SVG inline (classe `.sig`), qui s'écrit au chargement.
- Ne pas reprendre la mise en page « nom en haut à gauche, rôles en haut à droite, avatar au centre, gros titre en bas à droite » : c'est celle du site qui a inspiré le projet, à éviter.

## Contenu
- Textes en français. Ne jamais inventer de chiffres ou de résultats : les études de cas suivent problème → démarche → solution → résultats, avec la méthode de mesure affichée.
- Dates du parcours : tableau `ITEMS` dans le script de la frise (`DATES_A_VERIFIER` à passer à `false` une fois les dates confirmées).
- Anecdotes de l'accueil : tableau `STORIES`.

## Technique
- Tester avec un serveur local (extension Live Server) : la vidéo WebGL ne marche pas en ouvrant le fichier directement.
- Vérifier aussi le rendu mobile (≈ 390 px) et `prefers-reduced-motion`.
- Chemins toujours relatifs (le site est servi sous `/portfolio/`).
