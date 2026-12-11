//  Partie commune : ce que la tablette et la projection partagent
export {
    SEUIL,
    CIBLES,
    TOLERANCE,
    etat,
    envoyer,
    ecouter,
    dessinerCiel
};


const SEUIL = 0.7; // jauge à atteindre pour que l'image redevienne l'œuvre

const CIBLES = { echo: 0.45, tremblement: 0.6, distorsion: 0.3, hauteur: 0.7 };
const TOLERANCE = 0.35; // écart à partir duquel un effet ne rapporte plus rien

const canal = new BroadcastChannel("borne");

// valeurs entre 0 et 1
const etat = {
  state: "ATTRACT",
  voix: 0,          //volume de la voix (0 = silence, 1 = cri)
  echo: 0,
  tremblement: 0,
  distorsion: 0,
  hauteur: 0.5,       // aigu / grave
  jauge: 0,
};

export function resetEffects() {
    envoyer({
        voix: 0,
        echo: 0,
        tremblement: 0,
        distorsion: 0,
        hauteur: 0.5
    });
}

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


//  Le ciel peint : même fonction pour la tablette et la projection, donc même univers
const COULEURS_CIEL = ["#d9482b", "#f08a24", "#b3261e", "#e8a23a", "#c2410c", "#f0b84a", "#a8281e", "#e8702a", "#c9302a"];
const COULEURS_FJORD = ["#3a5a8c", "#2e4a7d", "#1d2b4f"];

// t = temps qui passe, agitation = 0 (calme) à 1 (le ciel s'agite avec la voix)
function dessinerCiel(c, L, H, t, agitation = 0) {
  c.fillStyle = "#e8a23a";
  c.fillRect(0, 0, L, H);

  const A = H * 0.022 * (1 + 0.6 * agitation);
  function bande(yBase, i, amplitude, couleur) {
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= L; x += 14) {
      const y = yBase
        + Math.sin(x / (L * 0.18) + t * 0.35 + i * 0.9) * amplitude
        + Math.sin(x / (L * 0.07) - t * 0.22 + i * 1.7) * amplitude * 0.45;
      c.lineTo(x, y);
    }
    c.lineTo(L, H);
    c.closePath();
    c.fillStyle = couleur;
    c.fill();
  }
  // le ciel : des bandes de couleur qui ondulent lentement
  COULEURS_CIEL.forEach((couleur, i) => bande(H * (0.02 + i * 0.075), i, A, couleur));
  // le fjord, plus calme
  COULEURS_FJORD.forEach((couleur, j) => bande(H * (0.72 + j * 0.09), j + 20, A * 0.5, couleur));

  appliquerGrain(c, L, H);
}

// un léger grain de papier pour casser l'aspect lisse
let grain = null;
function appliquerGrain(c, L, H) {
  if (!grain) {
    grain = document.createElement("canvas");
    grain.width = grain.height = 200;
    const g = grain.getContext("2d");
    const d = g.createImageData(200, 200);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  }
  c.save();
  c.globalAlpha = 0.07;
  c.globalCompositeOperation = "overlay";
  c.fillStyle = c.createPattern(grain, "repeat");
  c.fillRect(0, 0, L, H);
  c.restore();
}
