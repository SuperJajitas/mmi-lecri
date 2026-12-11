import {
    SEUIL,
    etat,
    ecouter,
    dessinerCiel
} from "./commun.js";

const toile = document.getElementById("toile");
const c = toile.getContext("2d");
function redimensionner() { toile.width = innerWidth; toile.height = innerHeight; }
addEventListener("resize", redimensionner); redimensionner();

document.getElementById("seuil").style.bottom = (SEUIL * 100) + "%"; // la jauge est verticale
ecouter(() => {});

//  Image
const HAUT = 540;                                   // hauteur de la petite image pour le calcul du glitch
let LARG = 0;                                       // calculée à partir de l'image : aucune déformation
const source = document.createElement("canvas");
const sc = source.getContext("2d");
let donneesSource = null;                           // vide tant que l'image n'est pas chargée
let imageOriginale = null;                          // image pleine taille

const img = new Image();
img.onload = () => {
  imageOriginale = img;
  // la petite image garde exactement les proportions de l'œuvre
  LARG = Math.round(HAUT * img.width / img.height);
  source.width = LARG; source.height = HAUT;
  sortie.width = LARG; sortie.height = HAUT;
  donneesSortie = so.createImageData(LARG, HAUT);
  sc.drawImage(img, 0, 0, LARG, HAUT);
  donneesSource = sc.getImageData(0, 0, LARG, HAUT);
};

// ---- Glitch : spirale + décalage des couleurs + bandes ----
const sortie = document.createElement("canvas");
const so = sortie.getContext("2d");
let donneesSortie = null;

function deformer(k, t) {
  const src = donneesSource.data, dst = donneesSortie.data;
  const cx = LARG / 2, cy = HAUT / 2, R = Math.min(LARG, HAUT) * 0.8;
  const spirale = k * 9;                // force de la spirale
  const decal = Math.round(k * 16);     // décalage des couleurs
  const onde = k * 14;
  for (let y = 0; y < HAUT; y++) {
    for (let x = 0; x < LARG; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy);
      const a = spirale * Math.max(0, 1 - r / R);
      const cos = Math.cos(a), sin = Math.sin(a);
      let sx = cx + dx * cos - dy * sin + Math.sin(y * 0.09 + t * 4) * onde;
      let sy = cy + dx * sin + dy * cos;
      const i = (y * LARG + x) * 4;
      for (let canal = 0; canal < 3; canal++) {
        const ex = Math.max(0, Math.min(LARG - 1, Math.round(sx + (canal - 1) * decal)));
        const ey = Math.max(0, Math.min(HAUT - 1, Math.round(sy)));
        dst[i + canal] = src[(ey * LARG + ex) * 4 + canal];
      }
      dst[i + 3] = 255;
    }
  }
  so.putImageData(donneesSortie, 0, 0);
}

img.src = "./images/le-cri.jpg";   // chargée une fois tout le reste déclaré

let k = 1;       // 1 = image en bazar, 0 = œuvre rétablie
let t = 0;
function boucle() {
  t += 0.016;
  const L = toile.width, H = toile.height;

  // pas encore d image : on montre juste le ciel
  dessinerCiel(c, L, H, t, Math.min(1, etat.jauge));   // même ciel que la tablette
  if (!donneesSource) {
    requestAnimationFrame(boucle);
    return;
  }

  const progres = Math.min(1, etat.jauge / SEUIL);
  k += ((1 - progres) - k) * 0.08;               // glissement doux
  if (progres >= 1 && k < 0.02) k = 0;

  // rectangle de l'œuvre : mêmes proportions que l'image, centré, sans déformation
  const rapport = imageOriginale.width / imageOriginale.height;
  let rh = H * 0.86, rw = rh * rapport;
  if (rw > L * 0.7) { rw = L * 0.7; rh = rw / rapport; }   // sécurité pour les très petits écrans
  const rx = (L - rw) / 2, ry = H * 0.045;

  // la jauge (avec son titre) a exactement la hauteur du cadre de l'œuvre
  const jauge = document.getElementById("jauge");
  jauge.style.top = (ry - 14) + "px";
  jauge.style.height = (rh + 28) + "px";

  // cadre : fine bordure d'encre + liseré crème autour de l'œuvre
  // (tous les angles sont arrondis)
  c.fillStyle = "#1f2433"; c.beginPath(); c.roundRect(rx - 14, ry - 14, rw + 28, rh + 28, 32); c.fill();
  c.fillStyle = "#fbf3ee"; c.beginPath(); c.roundRect(rx - 8, ry - 8, rw + 16, rh + 16, 26); c.fill();

  // l'œuvre est découpée dans un rectangle aux angles arrondis
  c.save();
  c.beginPath(); c.roundRect(rx, ry, rw, rh, 20); c.clip();

  if (k === 0) {
    // œuvre rétablie, en pleine qualité
    c.imageSmoothingEnabled = true;
    c.drawImage(imageOriginale, rx, ry, rw, rh);
  } else {
    deformer(k, t);
    c.imageSmoothingEnabled = k < 0.15;           // pixels visibles quand c'est le bazar
    c.drawImage(sortie, rx, ry, rw, rh);
    // bandes décalées (le "bug"), uniquement à l'intérieur du rectangle
    const bandes = Math.floor(k * 10);
    for (let n = 0; n < bandes; n++) {
      const y = ry + Math.random() * rh, h = 6 + Math.random() * 50 * k;
      const decalage = (Math.random() - 0.5) * rw * 0.5 * k;
      c.drawImage(toile, rx, y, rw, h, rx + decalage, y, rw, h);
      if (Math.random() < 0.15 * k) {
        c.fillStyle = Math.random() < 0.5 ? "#0ff" : "#f0f";
        c.globalAlpha = 0.25; c.fillRect(rx, y, rw, h); c.globalAlpha = 1;
      }
    }
  }
  c.restore();

  document.getElementById("remplissage").style.height = (Math.min(1, etat.jauge) * 100) + "%";
  document.getElementById("legende").classList.toggle("visible", k === 0);
  requestAnimationFrame(boucle);
}
boucle();