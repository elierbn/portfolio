/* Projet fictif de démonstration : à remplacer par un vrai projet. */
export const PROJET = {
  "type": "Site web responsive · Projet d’école · 2025",
  "titre": "Suivre un colis sans ouvrir trois e-mails",
  "contexte": "Relais est un site de suivi de livraisons multi-transporteurs. Les clients recevaient un lien différent par commande et ne savaient plus où en était chaque colis ni où le récupérer.",
  "meta": [
    [
      "Rôle",
      "UX/UI designer"
    ],
    [
      "Équipe",
      "2 designers, 1 développeur"
    ],
    [
      "Outils",
      "Figma, Maze, Miro"
    ]
  ],
  "couverture": {
    "src": "assets/projets/relais/cover.svg",
    "alt": "Écrans du site Relais",
    "legende": "Liste des colis, carte des points relais et confirmation de retrait."
  },
  "enBref": {
    "probleme": "Chaque commande avait son propre lien de suivi, chez un transporteur différent.",
    "solution": "Une liste unique de colis, une carte des points relais et un retrait confirmé en un geste.",
    "resultat": "Les testeurs trouvent le statut d’un colis en moitié moins de temps (résultats de test fictifs)."
  },
  "chiffres": [
    {
      "valeur": "−58 %",
      "label": "de temps pour trouver un statut",
      "detail": "36 s → 15 s, médiane sur 8 tests"
    },
    {
      "valeur": "+27 pts",
      "label": "de retraits réussis du premier coup",
      "detail": "61 % → 88 %, test non modéré"
    },
    {
      "valeur": "86/100",
      "label": "score d’utilisabilité (SUS)",
      "detail": "contre 64 pour l’existant"
    }
  ],
  "probleme": {
    "titre": "Trois colis, trois transporteurs, trois liens.",
    "textes": [
      "Chaque transporteur envoyait ses propres notifications, avec son vocabulaire. Un même statut pouvait s’appeler « en transit » ou « pris en charge ».",
      "Au moment du retrait, les clients ne savaient plus quel point relais choisir ni à quelle heure y aller."
    ],
    "citation": {
      "texte": "« Je ne sais jamais lequel arrive en premier. »",
      "auteur": "Julien, 34 ans, commande en ligne chaque semaine"
    },
    "hmw": "Comment permettre de savoir où est chaque colis, et quand le récupérer, en un coup d’œil ?",
    "contraintes": [
      [
        "Technique",
        "Agréger les statuts de plusieurs transporteurs par leurs API."
      ],
      [
        "Contenu",
        "Harmoniser des statuts aux noms différents."
      ],
      [
        "Délai",
        "6 semaines, en équipe de trois."
      ]
    ]
  },
  "demarche": {
    "titre": "Comprendre ce que les clients cherchent vraiment à savoir.",
    "texte": "Nous avons observé des clients suivre leurs colis avant de concevoir l’écran principal.",
    "methodes": [
      [
        "Observation",
        "5 clients suivent 3 colis chacun, en conditions réelles."
      ],
      [
        "Tri de cartes",
        "12 statuts classés par 8 participants."
      ],
      [
        "Benchmark",
        "6 sites de suivi de livraison."
      ]
    ],
    "insights": [
      {
        "titre": "On veut une date, pas un statut",
        "texte": "« Arrive jeudi » rassure plus que « en transit »."
      },
      {
        "titre": "Le point relais change tout",
        "texte": "Les horaires d’ouverture décident du moment du retrait."
      },
      {
        "titre": "Les notifications se contredisent",
        "texte": "Trois e-mails pour un même colis, avec trois statuts différents."
      }
    ]
  },
  "solution": {
    "titre": "Trois décisions, chacune tirée d’un insight.",
    "decisions": [
      {
        "titre": "Une liste unique, triée par date d’arrivée",
        "insight": "On veut une date, pas un statut.",
        "decision": "Tous les colis apparaissent dans une seule liste, avec la date d’arrivée en premier.",
        "avant": {
          "src": "assets/projets/relais/1-avant.svg",
          "alt": "Avant : un lien par transporteur",
          "label": "Avant : un lien par transporteur"
        },
        "apres": {
          "src": "assets/projets/relais/1-apres.svg",
          "alt": "Après : liste unique par date",
          "label": "Après : liste unique par date"
        }
      },
      {
        "titre": "Une carte des points relais avec les horaires",
        "insight": "Les horaires décident du retrait.",
        "decision": "Le point relais s’affiche sur une carte avec son état d’ouverture et la distance à pied.",
        "avant": {
          "src": "assets/projets/relais/2-avant.svg",
          "alt": "Avant : adresse en texte",
          "label": "Avant : adresse en texte"
        },
        "apres": {
          "src": "assets/projets/relais/2-apres.svg",
          "alt": "Après : carte avec horaires",
          "label": "Après : carte avec horaires"
        }
      },
      {
        "titre": "Un retrait confirmé en un geste",
        "insight": "Les retraits échouent par oubli de justificatif.",
        "decision": "Le code de retrait est visible dès l’ouverture du colis, avec un bouton « J’ai récupéré mon colis ».",
        "avant": {
          "src": "assets/projets/relais/3-avant.svg",
          "alt": "Avant : code dans un e-mail",
          "label": "Avant : code dans un e-mail"
        },
        "apres": {
          "src": "assets/projets/relais/3-apres.svg",
          "alt": "Après : code et confirmation",
          "label": "Après : code et confirmation"
        }
      }
    ],
    "iterations": [
      [
        "Version 1",
        "Statuts des transporteurs repris tels quels.",
        "Abandonnée : 5 testeurs sur 8 hésitaient sur leur sens."
      ],
      [
        "Version 2",
        "Statuts harmonisés en 4 étapes.",
        "Retenue : statut trouvé en 15 s en moyenne."
      ],
      [
        "Version 3",
        "Code de retrait mis en avant.",
        "Ajouté après 2 retraits refusés en test."
      ]
    ]
  },
  "resultats": {
    "titre": "Un statut trouvé deux fois plus vite, un retrait réussi du premier coup.",
    "mesures": [
      {
        "label": "Temps pour trouver un statut",
        "avant": 36,
        "apres": 15,
        "unite": "s",
        "mieux": "bas"
      },
      {
        "label": "Retraits réussis du premier coup",
        "avant": 61,
        "apres": 88,
        "unite": "%",
        "mieux": "haut"
      },
      {
        "label": "Score SUS",
        "avant": 64,
        "apres": 86,
        "unite": "",
        "mieux": "haut",
        "ecart": "pts"
      }
    ],
    "methode": "Résultats fictifs de démonstration : 8 tests non modérés par version sur Maze (prototype Figma), avec la tâche « Trouve où et quand récupérer ton colis de jeudi ». Résultats de test, pas de production.",
    "citation": {
      "texte": "« Là je vois tout de suite quel colis arrive et où aller. »",
      "auteur": "Testeur, version finale"
    }
  },
  "apprentissages": {
    "titre": "Ce que je retiens, et ce que je ferais ensuite.",
    "points": [
      [
        "Harmoniser le vocabulaire",
        "Quatre statuts clairs valent mieux que douze précis."
      ],
      [
        "Travailler à trois",
        "Les revues quotidiennes ont évité deux refontes."
      ],
      [
        "Prochaine étape",
        "Tester les notifications avec un vrai flux de colis."
      ]
    ]
  }
};
