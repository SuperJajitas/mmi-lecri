import "./gestures.js";

import {
    STATES,
    setState,
    registerActivity
} from "./states.js";

const activate = document.querySelector("#activate");
const reset = document.querySelector("#reset");

// Activation du Cri
activate.addEventListener("click", () => {
    setState(STATES.ACTIVE);
});

// Retour manuel au mode attractif
reset.addEventListener("click", () => {
    setState(STATES.ATTRACT);
});

// Début d'une interaction
document.addEventListener("pointerdown", registerActivity);

// Déplacement pendant une interaction
document.addEventListener("pointermove", (event) => {
    if (event.buttons !== 0) {
        registerActivity();
    }
});

// Fin d'une interaction
document.addEventListener("pointerup", registerActivity);

// Initialisation
setState(STATES.ATTRACT);