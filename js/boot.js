/* Chargé en <head>, sans module : masque la page d'arrivée avant le 1er rendu si une transition est en cours (voir transition.js). */
try {
  if (sessionStorage.getItem("tr")) document.documentElement.classList.add("tr-in");
} catch (e) { /* stockage indisponible : pas de transition à l'arrivée */ }
