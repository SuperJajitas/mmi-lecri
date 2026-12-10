const toile = document.getElementById("toile");
const c = toile.getContext("2d");
function redimensionner() { toile.width = innerWidth; toile.height = innerHeight; }
addEventListener("resize", redimensionner); redimensionner();

document.getElementById("seuil").style.left = (SEUIL * 100) + "%";
ecouter(() => {});

//  Image
const LARG = 480, HAUT = 270;                       // petite taille pour le calcul du glitch
const source = document.createElement("canvas");
source.width = LARG; source.height = HAUT;
const sc = source.getContext("2d");
let donneesSource = null;                           // vide tant que l'image n'est pas chargée
let imageOriginale = null;                          // image pleine taille

const img = new Image();
img.onload = () => {
  imageOriginale = img;
  // recadrage "cover" vers la petite taille
  const r = Math.max(LARG / img.width, HAUT / img.height);
  const w = img.width * r, h = img.height * r;
  sc.drawImage(img, (LARG - w) / 2, (HAUT - h) / 2, w, h);
  donneesSource = sc.getImageData(0, 0, LARG, HAUT);
};
img.src = "./images/le-cri.jpg";

// ---- Glitch : spirale + décalage des couleurs + bandes ----
const sortie = document.createElement("canvas");
sortie.width = LARG; sortie.height = HAUT;
const so = sortie.getContext("2d");
const donneesSortie = so.createImageData(LARG, HAUT);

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

let k = 1;       // 1 = image en bazar, 0 = œuvre rétablie
let t = 0;
function boucle() {
  t += 0.016;
  const L = toile.width, H = toile.height;

  // pas d'image : écran noir, on attend
  if (!donneesSource) {
    c.fillStyle = "#000"; c.fillRect(0, 0, L, H);
    requestAnimationFrame(boucle);
    return;
  }

  const progres = Math.min(1, etat.jauge / SEUIL);
  k += ((1 - progres) - k) * 0.08;               // glissement doux
  if (progres >= 1 && k < 0.02) k = 0;

  if (k === 0) {
    // œuvre rétablie, en pleine qualité
    c.imageSmoothingEnabled = true;
    const r = Math.max(L / imageOriginale.width, H / imageOriginale.height);
    const w = imageOriginale.width * r, h = imageOriginale.height * r;
    c.drawImage(imageOriginale, (L - w) / 2, (H - h) / 2, w, h);
  } else {
    deformer(k, t);
    c.imageSmoothingEnabled = k < 0.15;           // pixels visibles quand c'est le bazar
    c.drawImage(sortie, 0, 0, L, H);
    // bandes décalées (le "bug")
    const bandes = Math.floor(k * 10);
    for (let n = 0; n < bandes; n++) {
      const y = Math.random() * H, h = 6 + Math.random() * 50 * k;
      const decalage = (Math.random() - 0.5) * 200 * k;
      c.drawImage(toile, 0, y, L, h, decalage, y, L, h);
      if (Math.random() < 0.15 * k) {
        c.fillStyle = Math.random() < 0.5 ? "#0ff" : "#f0f";
        c.globalAlpha = 0.25; c.fillRect(0, y, L, h); c.globalAlpha = 1;
      }
    }
  }

  document.getElementById("remplissage").style.width = (Math.min(1, etat.jauge) * 100) + "%";
  document.getElementById("legende").classList.toggle("visible", k === 0);
  requestAnimationFrame(boucle);
}
boucle();