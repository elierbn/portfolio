/* Parcours : étapes dans l'ordre chronologique (par date de début). Dates au format AAAA-MM.
   - `type` : "formation" (noir) ou "experience" (olive).
   - `libelle` (optionnel) : texte affiché dans la barre, si différent de `titre`.
   - Les étapes qui ont le même `groupe` (ex. stage puis alternance chez UP2TECH) forment une seule carte :
     le `logo` et le `role` de la première servent pour la carte.
   - Deux étapes qui se chevauchent sont placées automatiquement sur deux rangées.
   - `logo` (optionnel) : image dans assets/logos/, rognée dans un rond de 40 px (pictogramme carré, pas le nom).
     `logoMarge: true` pour un pictogramme sur fond transparent : affiché en entier, avec une marge.
        - `annees: true` : un fin trait sépare chaque année à l'intérieur de la barre (ex. les 3 années de BUT). */
export const START = "2022-01";
export const END = "2027-12";
export const ITEMS = [
  { type: "formation", titre: "BUT MMI", libelle: "BUT Métiers du Multimédia et de l’Internet", logo: "assets/logos/iut-limousin.png", role: "IUT du Limousin, Limoges. Métiers du multimédia et de l’internet, 3 ans. Parcours Création numérique choisi en 2e année.", debut: "2022-09", fin: "2025-06", annees: true },
  { type: "experience", groupe: "UP2TECH", titre: "Stage", libelle: "Stage UP2TECH", logo: "assets/logos/up2tech.svg", role: "Stage de mai à juillet 2024 en 2e année de BUT, qui a débouché sur une alternance de webdesigner en 3e année.", debut: "2024-05", fin: "2024-07" },
  { type: "experience", groupe: "UP2TECH", titre: "Alternance", libelle: "Webdesigner - UP2TECH", debut: "2024-09", fin: "2025-08" },
  { type: "formation", titre: "Mastère UX/UI", logo: "assets/logos/ecv.png", logoMarge: true, role: "ECV Bordeaux, 2 ans", debut: "2025-09", fin: "2027-06", annees: true },
  { type: "experience", titre: "Caisse d’Epargne (CEAPC)", libelle: "UX Designer & Responsable Projets Transformation - CEAPC", logo: "assets/logos/caisse-epargne.png", logoMarge: true, role: "UX designer et responsable projets en alternance", debut: "2025-09", fin: "2027-06", annees: true },
];
