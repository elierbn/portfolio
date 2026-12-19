/* Projet fictif de démonstration : à remplacer par un vrai projet. */
export const PROJET = {
  "type": "Application mobile · Projet personnel · 2025",
  "titre": "Garder les souvenirs d’un voyage en un seul endroit, à plusieurs",
  "contexte": "Carnet est une application de carnets de voyage partagés. Les groupes d’amis éparpillaient photos, itinéraires et dépenses entre cinq applications, puis ne retrouvaient rien au retour.",
  "meta": [
    [
      "Rôle",
      "UX/UI designer (solo)"
    ],
    [
      "Équipe",
      "1 développeur"
    ],
    [
      "Outils",
      "Figma, Maze, Notion"
    ]
  ],
  "couverture": {
    "src": "assets/projets/carnet/cover.svg",
    "alt": "Écrans de l’application Carnet",
    "legende": "Page d’accueil, carte du voyage et liste des étapes."
  },
  "enBref": {
    "probleme": "Les souvenirs d’un voyage de groupe étaient dispersés entre plusieurs applications.",
    "solution": "Un carnet unique par voyage, une carte partagée et un fil chronologique alimenté par tous.",
    "resultat": "Les testeurs retrouvent un souvenir en deux fois moins de temps (résultats de test fictifs)."
  },
  "chiffres": [
    {
      "valeur": "−45 %",
      "label": "de temps pour retrouver un souvenir",
      "detail": "48 s → 26 s, médiane sur 6 tests"
    },
    {
      "valeur": "5 → 1",
      "label": "application utilisée par voyage",
      "detail": "déclaré par les 6 testeurs"
    },
    {
      "valeur": "81/100",
      "label": "score d’utilisabilité (SUS)",
      "detail": "contre 62 pour le prototype initial"
    }
  ],
  "probleme": {
    "titre": "Chaque voyage laissait cinq applications à rassembler.",
    "textes": [
      "Photos dans la galerie, itinéraire dans une note, dépenses dans un tableur, messages dans une conversation de groupe. Au retour, personne ne savait où chercher.",
      "Les voyageurs voulaient raconter leur voyage, pas le réorganiser."
    ],
    "citation": {
      "texte": "« À la fin, j’ai tout, mais nulle part. »",
      "auteur": "Camille, 29 ans, voyage en groupe 2 fois par an"
    },
    "hmw": "Comment réunir les souvenirs d’un groupe au même endroit sans demander d’effort à chacun ?",
    "contraintes": [
      [
        "Technique",
        "Importer les photos sans les dupliquer."
      ],
      [
        "Usage",
        "Fonctionner hors connexion pendant le voyage."
      ],
      [
        "Délai",
        "5 semaines, de la recherche au prototype testé."
      ]
    ]
  },
  "demarche": {
    "titre": "Comprendre comment un groupe garde la mémoire d’un voyage.",
    "texte": "J’ai interrogé des voyageurs avant de dessiner, puis comparé leurs outils pour repérer ce qui manquait.",
    "methodes": [
      [
        "Entretiens",
        "7 voyageurs, 30 minutes chacun."
      ],
      [
        "Benchmark",
        "4 applications de voyage et de partage de photos."
      ],
      [
        "Journal de bord",
        "3 voyageurs ont noté leurs usages pendant un séjour."
      ]
    ],
    "insights": [
      {
        "titre": "Le groupe oublie de contribuer",
        "texte": "Une personne remplit le carnet, les autres ne publient plus après deux jours."
      },
      {
        "titre": "Le lieu compte plus que la date",
        "texte": "On cherche « la plage de Lagos », rarement « le 14 juillet »."
      },
      {
        "titre": "Hors connexion, tout se perd",
        "texte": "Les photos prises sans réseau ne se synchronisent jamais."
      }
    ]
  },
  "solution": {
    "titre": "Trois décisions, chacune tirée d’un insight.",
    "decisions": [
      {
        "titre": "Un fil chronologique alimenté par tout le groupe",
        "insight": "Un seul contributeur remplit le carnet.",
        "decision": "Les photos du groupe s’ajoutent automatiquement au fil, triées par moment et par lieu.",
        "avant": {
          "src": "assets/projets/carnet/1-avant.svg",
          "alt": "Avant : carnet rempli à la main",
          "label": "Avant : carnet rempli à la main"
        },
        "apres": {
          "src": "assets/projets/carnet/1-apres.svg",
          "alt": "Après : fil alimenté par le groupe",
          "label": "Après : fil alimenté par le groupe"
        }
      },
      {
        "titre": "Une carte comme porte d’entrée",
        "insight": "On retrouve un souvenir par son lieu.",
        "decision": "La carte devient l’écran principal : chaque point ouvre les souvenirs de l’endroit.",
        "avant": {
          "src": "assets/projets/carnet/2-avant.svg",
          "alt": "Avant : liste de dates",
          "label": "Avant : liste de dates"
        },
        "apres": {
          "src": "assets/projets/carnet/2-apres.svg",
          "alt": "Après : carte des lieux",
          "label": "Après : carte des lieux"
        }
      },
      {
        "titre": "Une saisie qui marche sans réseau",
        "insight": "Les contenus ajoutés hors connexion se perdent.",
        "decision": "Tout est enregistré sur l’appareil puis synchronisé au retour du réseau, avec un état visible.",
        "avant": {
          "src": "assets/projets/carnet/3-avant.svg",
          "alt": "Avant : envoi qui échoue",
          "label": "Avant : envoi qui échoue"
        },
        "apres": {
          "src": "assets/projets/carnet/3-apres.svg",
          "alt": "Après : file d’attente visible",
          "label": "Après : file d’attente visible"
        }
      }
    ],
    "iterations": [
      [
        "Version 1",
        "Liste de dates comme écran principal.",
        "Abandonnée : 4 testeurs sur 6 cherchaient par lieu."
      ],
      [
        "Version 2",
        "Carte et fil chronologique.",
        "Retenue : souvenir retrouvé en 26 s en moyenne."
      ],
      [
        "Version 3",
        "File d’attente hors connexion.",
        "Ajoutée après 3 pertes de photos en test."
      ]
    ]
  },
  "resultats": {
    "titre": "Un souvenir retrouvé deux fois plus vite.",
    "mesures": [
      {
        "label": "Temps pour retrouver un souvenir",
        "avant": 48,
        "apres": 26,
        "unite": "s",
        "mieux": "bas"
      },
      {
        "label": "Applications utilisées par voyage",
        "avant": 5,
        "apres": 1,
        "unite": "",
        "mieux": "bas"
      },
      {
        "label": "Score SUS",
        "avant": 62,
        "apres": 81,
        "unite": "",
        "mieux": "haut",
        "ecart": "pts"
      }
    ],
    "methode": "Résultats fictifs de démonstration : 6 tests modérés par version sur prototype Figma, avec la tâche « Retrouve la photo du coucher de soleil de ton dernier voyage ». Résultats de test, pas de production.",
    "citation": {
      "texte": "« Je regarde la carte et je retrouve tout de suite où on était. »",
      "auteur": "Testeuse, version finale"
    }
  },
  "apprentissages": {
    "titre": "Ce que je retiens, et ce que je ferais ensuite.",
    "points": [
      [
        "Partir du lieu",
        "La carte a changé la structure de toute l’application."
      ],
      [
        "Réduire l’effort",
        "Ce qui est automatique est utilisé, le reste est oublié."
      ],
      [
        "Prochaine étape",
        "Tester un voyage complet avec un vrai groupe."
      ]
    ]
  }
};
