import {
    etat,
    envoyer,
    ecouter,
    dessinerCiel
} from "./commun.js";

import {
    startAudio,
    stopAudio,
    setEcho,
    setTremolo,
    setDistortion,
    setPitch
} from "../audio/audio.js";

import {
    startAmbience,
    stopAmbience
} from "../audio/ambience.js";

import { createAttract } from "../screens/attract.js";

import {
    STATES,
    setState,
    registerActivity
} from "../states.js";

function appliquerEffet(nom, valeur) {
    switch (nom) {
        case "echo":
            setEcho(valeur);
            break;

        case "tremblement":
            setTremolo(valeur);
            break;

        case "distorsion":
            setDistortion(valeur);
            break;

        case "hauteur":
            setPitch((valeur - 0.5) * 12);
            break;
    }
}

document.getElementById("startAudio").addEventListener("click", async () => {
    try {
        await startAudio();
        await startAmbience();

        appliquerEffet("echo", etat.echo);
        appliquerEffet("tremblement", etat.tremblement);
        appliquerEffet("distorsion", etat.distorsion);
        appliquerEffet("hauteur", etat.hauteur);

    } catch (error) {
        console.error("Erreur audio :", error);
    }
});

document.getElementById("stopAudio").addEventListener("click", async () => {
    stopAmbience();
    await stopAudio();
});

// Curseurs verticaux : chaque curseur gère son propre doigt
document.querySelectorAll(".curseur").forEach((curseur) => {
  const nom = curseur.dataset.nom;
  const piste = curseur.querySelector(".piste");
  const bouton = curseur.querySelector(".bouton");
  const rempli = curseur.querySelector(".rempli");

  function placer(valeur) {
    // le bouton reste à l'intérieur de la piste
    bouton.style.bottom = `calc(${valeur} * (100% - 68px))`;
    rempli.style.height = `calc(${valeur} * (100% - 68px) + 68px)`;
  }
  function deplacer(evenement) {
    const zone = piste.getBoundingClientRect();
    let valeur = 1 - (evenement.clientY - zone.top) / zone.height; // en bas = 0, en haut = 1
    valeur = Math.max(0, Math.min(1, valeur));
    placer(valeur);
    appliquerEffet(nom, valeur);
    envoyer({ [nom]: valeur });
  }
  piste.addEventListener("pointerdown", (e) => { piste.setPointerCapture(e.pointerId); deplacer(e); });
  piste.addEventListener("pointermove", (e) => { if (piste.hasPointerCapture(e.pointerId)) deplacer(e); });
  placer(etat[nom]);

  document.addEventListener("reset-effects", () => {
    placer(etat[nom]);
});
});

ecouter(() => {}); // si la voix arrive d'une autre page

// Sinusoïde en temps réel
const onde = document.getElementById("onde");
const c = onde.getContext("2d");
let temps = 0;

function redimensionner() {
  const r = onde.getBoundingClientRect();
  onde.width = r.width * devicePixelRatio;
  onde.height = r.height * devicePixelRatio;
}
addEventListener("resize", redimensionner);
redimensionner();

// valeur de l'onde en un point x (0 à 1), avec tous les effets
function valeurOnde(x, decalage) {
  const frequence = 2 + etat.hauteur * 10;                    // aigu = plus de vagues
  const phase = x * frequence * Math.PI * 2 - temps * 3 - decalage;
  let s = Math.sin(phase);
  s *= 1 + etat.tremblement * 0.6 * Math.sin(temps * 40 + x * 5); // tremblement : l'amplitude vibre
  const gain = 1 + etat.distorsion * 8;                        // distorsion : l'onde devient carrée
  return Math.tanh(s * gain) / Math.tanh(gain);
}

function dessiner() {
  temps += 0.016;
  const L = onde.width, H = onde.height;
  c.clearRect(0, 0, L, H);

  // ligne du milieu
  c.strokeStyle = "#c9b6aa"; c.lineWidth = 2 * devicePixelRatio;
  c.beginPath(); c.moveTo(0, H / 2); c.lineTo(L, H / 2); c.stroke();

  const amplitude = (0.06 + etat.voix * 0.38) * H;

  // écho : copies plus pâles, décalées dans le temps
  const copies = Math.round(etat.echo * 3);
  for (let n = copies; n >= 0; n--) {
    c.beginPath();
    c.strokeStyle = n === 0 ? "#c2410c" : "#c2410c";
    c.globalAlpha = n === 0 ? 1 : 0.5 / n;
    c.lineWidth = (n === 0 ? 6 : 4) * devicePixelRatio;
    for (let px = 0; px <= L; px += 4) {
      const x = px / L;
      const y = H / 2 - valeurOnde(x, n * 0.9) * amplitude * (1 - n * 0.15);
      px === 0 ? c.moveTo(px, y) : c.lineTo(px, y);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
  requestAnimationFrame(dessiner);
}
dessiner();


// Le ciel peint en fond (même fonction que la projection)
const fond = document.getElementById("fond");
const cf = fond.getContext("2d");
let tempsFond = 0;

function redimensionnerFond() {
  fond.width = innerWidth;
  fond.height = innerHeight;
}
addEventListener("resize", redimensionnerFond);
redimensionnerFond();

function dessinerFond() {
  tempsFond += 0.016;
  dessinerCiel(cf, fond.width, fond.height, tempsFond, Math.min(1, etat.jauge));
  requestAnimationFrame(dessinerFond);
}
dessinerFond();

// Création des écrans
createAttract();

// Interaction avec l'accueil
document.getElementById("entrer").addEventListener("click", () => {
    setState(STATES.EXPLORATION);
});

// Détection des interactions tactiles
document.addEventListener("pointerdown", registerActivity);

document.addEventListener("pointermove", (event) => {
    if (event.buttons !== 0) {
        registerActivity();
    }
});

document.addEventListener("pointerup", registerActivity);

// Initialisation de la machine à états
setState(STATES.ATTRACT);