import { channel } from "./communication.js";

const hitbox = document.querySelector("#hitbox");
const object = document.querySelector("#object");

// Position et taille de l'objet
let x = 50;
let y = 50;
let scale = 1;

// Stockage des pointeurs actifs
const pointers = new Map();

// Variables du pincement
let initialDistance = 0;
let initialScale = 1;

// Calcul de la distance entre deux doigts
function getDistance() {
    const [p1, p2] = [...pointers.values()];

    return Math.hypot(
        p2.x - p1.x,
        p2.y - p1.y
    );
}

// Mise à jour visuelle de l'objet
function updateObject() {
    // Déplacement de la zone interactive
    hitbox.style.left = `${x}px`;
    hitbox.style.top = `${y}px`;

    // Agrandissement de l'objet uniquement
    object.style.transform = `scale(${scale})`;

    // Synchronisation avec la projection
    channel.postMessage({
        type: "TRANSFORM",
        x: x + (hitbox.offsetWidth - object.offsetWidth) / 2,
        y: y + (hitbox.offsetHeight - object.offsetHeight) / 2,
        scale: scale
    });
}

// Début du geste
object.addEventListener("pointerdown", (event) => {
    if (pointers.size >= 2) return;

    pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
    });

    object.setPointerCapture(event.pointerId);

    if (pointers.size === 2) {
        initialDistance = getDistance();
        initialScale = scale;
    }
});

// Déplacement des doigts
object.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;

    const previous = pointers.get(event.pointerId);

    const deltaX = event.clientX - previous.x;
    const deltaY = event.clientY - previous.y;

    pointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
    });

    // Un doigt : déplacement
    if (pointers.size === 1) {
        x += deltaX;
        y += deltaY;
    }

    // Deux doigts : pincement
    if (pointers.size === 2 && initialDistance > 0) {
        const distance = getDistance();

        scale = initialScale * (distance / initialDistance);

        // Limiter la taille de l'objet
        scale = Math.max(0.5, Math.min(3, scale));
    }

    updateObject();
});

// Fin du geste
function endGesture(event) {
    pointers.delete(event.pointerId);

    if (object.hasPointerCapture(event.pointerId)) {
        object.releasePointerCapture(event.pointerId);
    }
}

object.addEventListener("pointerup", endGesture);
object.addEventListener("pointercancel", endGesture);
object.addEventListener("lostpointercapture", endGesture);