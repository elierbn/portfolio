# Portfolio UX/UI

Site statique, sans build : publié tel quel par GitHub Pages.

- `index.html` : accueil (avatar animé, anecdotes, frise « Mon parcours » au scroll)
- `projet-exemple.html` : template d'étude de cas (problème → démarche → solution → résultats). Pour un nouveau projet, duplique le fichier et remplace l'objet `PROJET` en haut du script.
- `bitmoji-alpha.mp4` : vidéo de l'avatar (couleur à gauche, transparence à droite), rendue en WebGL
- `poster.webp`, `last.webp` : première et dernière image de l'avatar (affichage avant lecture et si l'animation est désactivée)
- `fonts/` : Archivo et Inter (licence SIL Open Font License)

En local : ouvre le dossier dans VS Code et lance l'extension Live Server (un serveur est nécessaire pour la vidéo).
