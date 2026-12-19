/* Liste des projets affichés sur projets.html, dans l'ordre de navigation (précédent / suivant).
   Ajoute un objet par projet. image.src vide : un emplacement gris s'affiche. Projets actuels : démonstration. */
export const PROJETS = [
  {
    titre: "Kickoff",
    type: "Application mobile",
    description: "Réserver un terrain de foot en une minute au lieu de deux.",
    image: { src: "assets/projets/kickoff/cover.svg", alt: "Écrans de l'application Kickoff" },
    lien: "projet-exemple.html",
  },
  {
    titre: "Carnet",
    type: "Application mobile",
    description: "Garder les souvenirs d'un voyage en un seul endroit, à plusieurs.",
    image: { src: "assets/projets/carnet/cover.svg", alt: "Écrans de l'application Carnet" },
    lien: "projet-carnet.html",
  },
  {
    titre: "Relais",
    type: "Site web responsive",
    description: "Suivre un colis sans ouvrir trois e-mails, de la liste au retrait en point relais.",
    image: { src: "assets/projets/relais/cover.svg", alt: "Écrans du site Relais" },
    lien: "projet-relais.html",
  },
];
