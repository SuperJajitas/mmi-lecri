//  Partie commune : ce que la tablette et la projection partagent

const SEUIL = 0.7; // jauge à atteindre pour que l'image redevienne l'œuvre

const CIBLES = { echo: 0.45, tremblement: 0.6, distorsion: 0.3, hauteur: 0.7 };
const TOLERANCE = 0.35; // écart à partir duquel un effet ne rapporte plus rien

const canal = new BroadcastChannel("borne");

// valeurs entre 0 et 1
const etat = {
  voix: 0,          //volume de la voix (0 = silence, 1 = cri)
  echo: 0,
  tremblement: 0,
  distorsion: 0,
  hauteur: 0,       // aigu / grave
  jauge: 0,
};

// 1 = effet pile sur la bonne valeur, 0 = trop loin
function proximite(valeur, cible) {
  return Math.max(0, 1 - Math.abs(valeur - cible) / TOLERANCE);
}

// La voix seule ne suffit pas : il faut aussi trouver l'équilibre des 4 effets.
function calculerJauge(e) {
  const noms = Object.keys(CIBLES);
  const moyenne = noms.reduce((somme, n) => somme + proximite(e[n], CIBLES[n]), 0) / noms.length;
  const voixUtile = Math.min(1, e.voix / 0.6); // une voix normale suffit, pas besoin de crier à fond
  return moyenne * voixUtile;
}

// Envoie l'état à l'autre écran
function envoyer(partiel) {
  Object.assign(etat, partiel);
  etat.jauge = calculerJauge(etat);
  canal.postMessage(etat);
}

// Reçoit l'état de l'autre écran
function ecouter(fonction) {
  canal.onmessage = (message) => {
    Object.assign(etat, message.data);
    fonction(etat);
  };
}
