import { channel } from "./communication.js";
import { resetObject } from "./gestures.js";

// États possibles du prototype
export const STATES = {
    ATTRACT: "ATTRACT",
    DISCOVERY: "DISCOVERY",
    ACTIVE: "ACTIVE"
};

// État initial
let currentState = STATES.ATTRACT;

// Délai d'inactivité : 8 secondes
const INACTIVITY_DELAY = 8000;

let inactivityTimer = null;

// Récupérer l'état actuel
export function getState() {
    return currentState;
}

// Modifier l'état actuel
export function setState(newState) {
    currentState = newState;

    console.log("État actuel :", currentState);

    // Réinitialisation de l'objet au retour au repos
    if (currentState === STATES.ATTRACT) {
        resetObject();
    }

    // Informer la projection
    channel.postMessage({
        type: "STATE_CHANGE",
        state: currentState
    });

    resetInactivityTimer();
}

// Redémarrer le minuteur
export function resetInactivityTimer() {
    clearTimeout(inactivityTimer);

    if (currentState === STATES.ATTRACT) return;

    inactivityTimer = setTimeout(() => {
        setState(STATES.ATTRACT);
    }, INACTIVITY_DELAY);
}

// Enregistrer une interaction
export function registerActivity() {
    if (currentState === STATES.ATTRACT) {
        setState(STATES.DISCOVERY);
    } else {
        resetInactivityTimer();
    }
}