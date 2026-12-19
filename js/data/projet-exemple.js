/* Contenu du projet. Pour un nouveau projet : duplique ce fichier et la page HTML, change data-projet.
   Laisse src: '' tant que tu n'as pas de capture : un emplacement gris s'affiche à la place. */
export const PROJET = {
  type: 'Application mobile · Projet personnel · 2026',
  titre: 'Réserver un terrain de foot en une minute au lieu de deux',
  contexte: "Kickoff est une application de réservation de terrains de foot à 5. Les joueurs abandonnaient la réservation en cours de route : trop d'étapes, des créneaux difficiles à comparer et un paiement à partager entre amis qui se faisait en dehors de l'app.",
  meta: [
    ['Rôle', 'UX/UI designer (solo)'],
    ['Équipe', '1 développeur, 1 PO'],
    ['Outils', 'Figma, Maze, Hotjar'],
  ],
  couverture: { src: 'assets/projets/kickoff/cover.svg', alt: "Écran d'accueil de Kickoff", legende: 'Écran de recherche de créneaux, version finale.' },

  enBref: {
    probleme: '62 % des réservations commencées n’allaient pas jusqu’au paiement.',
    solution: 'Un parcours en 3 étapes, une vue des créneaux par horaire et un paiement partagé intégré.',
    resultat: 'Temps de réservation divisé par deux et taux de finalisation de 38 % à 71 % en test.'
  },

  chiffres: [
    { valeur: '−52 %', label: 'de temps pour réserver', detail: '2 min 10 → 1 min 02, médiane sur 8 tests' },
    { valeur: '+33 pts', label: 'de réservations finalisées', detail: '38 % → 71 %, test non modéré sur Maze' },
    { valeur: '84/100', label: 'score d’utilisabilité (SUS)', detail: 'contre 58 pour l’ancienne version' }
  ],

  probleme: {
    titre: 'Les joueurs voulaient réserver vite, l’app les faisait réfléchir.',
    textes: [
      "L'ancienne application demandait 7 écrans pour réserver : choix du club, du terrain, de la date, du créneau, des options, du récapitulatif puis du paiement. Les créneaux libres n'étaient visibles qu'un terrain à la fois.",
      "Côté business, chaque réservation abandonnée était un terrain vide. Les clubs partenaires remontaient aussi que les joueurs réservaient de plus en plus par téléphone."
    ],
    citation: { texte: '« Je veux juste savoir où je peux jouer mardi soir, pas visiter tous les clubs un par un. »', auteur: 'Thomas, 27 ans, joue 2 fois par semaine' },
    hmw: 'Comment permettre à un joueur de trouver et réserver un créneau pour son équipe en moins d’une minute ?',
    contraintes: [
      ['Technique', 'Garder l’API de réservation existante des clubs.'],
      ['Business', 'Ne pas supprimer les options payantes (chasubles, ballon).'],
      ['Délai', '6 semaines, de la recherche au prototype testé.']
    ]
  },

  demarche: {
    titre: 'Comprendre où et pourquoi les joueurs abandonnaient.',
    texte: "J'ai croisé les données d'usage avec des entretiens pour comprendre ce qui bloquait, avant de dessiner quoi que ce soit.",
    methodes: [
      ['Analyse de funnel', 'Hotjar : 54 % des abandons à l’écran de choix du créneau.'],
      ['Entretiens', '6 joueurs réguliers, 30 minutes chacun.'],
      ['Benchmark', '5 apps de réservation (sport, resto, coiffeur).'],
      ['Test de l’existant', '5 tests modérés sur l’ancienne version.']
    ],
    insights: [
      { titre: 'On choisit un horaire avant un lieu', texte: '5 joueurs sur 6 partent de « mardi 20 h » et acceptent n’importe quel club à moins de 15 minutes.' },
      { titre: 'Le paiement bloque l’équipe', texte: 'L’organisateur avance l’argent puis relance ses amis : il hésite à valider sans être remboursé.' },
      { titre: 'Les options font douter', texte: 'L’écran d’options est perçu comme une étape obligatoire et payante.' }
    ]
  },

  solution: {
    titre: 'Trois décisions de design, chacune tirée d’un insight.',
    decisions: [
      {
        titre: 'Une recherche par horaire, tous clubs confondus',
        insight: 'Les joueurs pensent « quand » avant « où ».',
        decision: 'La recherche démarre par le jour et l’heure, puis liste tous les terrains libres triés par distance.',
        avant: { src: 'assets/projets/kickoff/1-avant.svg', label: 'Avant : choix du club en premier' },
        apres: { src: 'assets/projets/kickoff/1-apres.svg', label: 'Après : créneaux de tous les clubs' }
      },
      {
        titre: 'Le paiement partagé directement dans l’app',
        insight: 'L’organisateur hésite à avancer l’argent pour toute l’équipe.',
        decision: 'L’organisateur réserve en payant sa part et envoie un lien aux autres joueurs, qui paient la leur.',
        avant: { src: 'assets/projets/kickoff/2-avant.svg', label: 'Avant : paiement total par une personne' },
        apres: { src: 'assets/projets/kickoff/2-apres.svg', label: 'Après : chacun paie sa part' }
      },
      {
        titre: 'Les options déplacées dans le récapitulatif',
        insight: 'L’écran d’options faisait croire à une étape payante obligatoire.',
        decision: 'Les options deviennent une ligne facultative du récapitulatif : 7 écrans passent à 3.',
        avant: { src: 'assets/projets/kickoff/3-avant.svg', label: 'Avant : écran d’options dédié' },
        apres: { src: 'assets/projets/kickoff/3-apres.svg', label: 'Après : options dans le récap' }
      }
    ],
    iterations: [
      ['Version 1', 'Carte des clubs en écran principal.', 'Abandonnée : 4 testeurs sur 5 cherchaient la liste des horaires.'],
      ['Version 2', 'Liste par horaire avec filtre de distance.', 'Retenue : trouvée en 9 s en moyenne.'],
      ['Version 3', 'Lien de paiement partagé ajouté.', 'Ajouté après 3 retours sur le remboursement entre amis.']
    ]
  },

  resultats: {
    titre: 'Un parcours deux fois plus rapide, et des réservations qui vont au bout.',
    mesures: [
      { label: 'Temps pour réserver', avant: 130, apres: 62, unite: 's', mieux: 'bas' },
      { label: 'Réservations finalisées', avant: 38, apres: 71, unite: '%', mieux: 'haut' },
      { label: 'Nombre d’écrans', avant: 7, apres: 3, unite: '', mieux: 'bas' },
      { label: 'Score SUS', avant: 58, apres: 84, unite: '', mieux: 'haut', ecart: 'pts' }
    ],
    methode: 'Mesures issues de 8 tests non modérés sur Maze par version (prototype Figma), avec la même tâche : « Réserve un terrain pour mardi 20 h pour 10 joueurs ». Résultats de test, pas de production.',
    citation: { texte: '« Là je vois direct où je peux jouer. Et je n’ai plus à courir après mes potes pour l’argent. »', auteur: 'Testeur, version finale' }
  },

  apprentissages: {
    titre: 'Ce que je retiens, et ce que je ferais ensuite.',
    points: [
      ['Partir des données', 'Le funnel m’a évité de redessiner tout le parcours : le vrai blocage était un seul écran.'],
      ['Tester tôt', 'La carte, que je trouvais évidente, a été abandonnée dès le premier test.'],
      ['Prochaine étape', 'Mesurer en production avec un test A/B sur le paiement partagé.']
    ]
  }
};
