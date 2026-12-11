import {
    etat,
    envoyer,
    resetEffects
} from "./tactile + projection V1/commun.js";

import {
    showAttract,
    hideAttract
} from "./screens/attract.js";

import { stopAudio } from "./audio/audio.js";
import { stopAmbience } from "./audio/ambience.js";

// États possibles de l'expérience
export const STATES = {
    ATTRACT: "ATTRACT",
    INTRO: "INTRO",
    EXPLORATION: "EXPLORATION",
    JEU: "JEU",
    APPROFONDISSEMENT: "APPROFONDISSEMENT",
    RESULTAT: "RESULTAT"
};

// État initial
let currentState = STATES.ATTRACT;

// Délai provisoire pour les tests
const INACTIVITY_DELAY = 5000;

// Seuil minimal pour considérer la voix comme une activité
const VOICE_ACTIVITY_THRESHOLD = 0.1;

let inactivityTimer = null;

// Récupérer l'état actuel
export function getState() {
    return currentState;
}

// Modifier l'état actuel
export function setState(newState) {

    if (!Object.values(STATES).includes(newState)) {
        console.error("État inconnu :", newState);
        return;
    }

    currentState = newState;

    document.body.dataset.state = currentState;

    console.log("État actuel :", currentState);

    switch (currentState) {

        case STATES.ATTRACT:
            showAttract();

            stopAmbience();
            stopAudio();

            resetEffects();

            // Réinitialisation visuelle des curseurs
            document.dispatchEvent(new Event("reset-effects"));

            break;

        case STATES.EXPLORATION:
            hideAttract();
            break;
    }

    // Synchronisation avec la projection
    envoyer({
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

    if (currentState !== STATES.ATTRACT) {
        resetInactivityTimer();
    }
}

// Vérification régulière de l'activité vocale
function checkVoiceActivity() {

    if (
        currentState !== STATES.ATTRACT &&
        etat.voix >= VOICE_ACTIVITY_THRESHOLD
    ) {
        registerActivity();
    }

    requestAnimationFrame(checkVoiceActivity);
}

checkVoiceActivity();