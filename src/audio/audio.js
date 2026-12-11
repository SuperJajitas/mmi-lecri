import { getAudioEngine } from "./context.js";

import { startMicrophone, stopMicrophone } from "./microphone.js";
import { createEcho } from "./effects/echo.js";
import { createTremolo } from "./effects/tremolo.js";
import { createDistortion } from "./effects/distortion.js";
import { createPitch } from "./effects/pitch.js";

let audioContext;
let volume;
let source;
let compressor;

let echo;
let tremolo;
let distortion;
let pitch;

let active = false;

// Limites individuelles des effets
const LIMITS = {
    echo: 0.6,
    tremolo: 0.85,
    distortion: 0.2,
    pitch: 2
};

export async function startAudio() {
    if (active) return;

    active = true;

    try {
        const engine = await getAudioEngine();

        audioContext = engine.audioContext;

        source = await startMicrophone(audioContext);

        volume = audioContext.createGain();
        volume.gain.value = 1.5;

        // Compresseur vocal
        compressor = audioContext.createDynamicsCompressor();

        compressor.threshold.value = -18;
        compressor.knee.value = 6;
        compressor.ratio.value = 12;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.2;

        // Création des effets
        echo = createEcho(audioContext);
        tremolo = createTremolo(audioContext);
        distortion = createDistortion(audioContext);
        pitch = createPitch(audioContext);

        // Chaîne des effets
        source.connect(pitch.input);
        pitch.output.connect(distortion.input);
        distortion.output.connect(tremolo.input);
        tremolo.output.connect(echo.input);

        // Compression du signal vocal
        echo.output.connect(compressor);
        compressor.connect(volume);

        // Sortie vers le moteur audio commun
        volume.connect(engine.master);

        console.log("Audio activé");

    } catch (error) {
        console.error("Erreur initiale :", error);

        await stopAudio();

        throw error;
    }
}

export async function stopAudio() {
    if (!active) return;

    active = false;

    stopMicrophone();

    source?.disconnect();
    volume?.disconnect();
    compressor?.disconnect();

    tremolo?.stop?.();
    pitch?.stop?.();

    echo?.input.disconnect();
    echo?.output.disconnect();

    tremolo?.input.disconnect();
    tremolo?.output.disconnect();

    distortion?.input.disconnect();
    distortion?.output.disconnect();

    pitch?.input.disconnect();
    pitch?.output.disconnect();

    // On ne suspend pas le contexte audio commun

    audioContext = null;
    source = null;
    volume = null;
    compressor = null;

    echo = null;
    tremolo = null;
    distortion = null;
    pitch = null;

    console.log("Audio désactivé");
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

export function setEcho(value) {
    echo?.setIntensity(clamp(value, 0, 1) * LIMITS.echo);
}

export function setTremolo(value) {
    tremolo?.setIntensity(clamp(value, 0, 1) * LIMITS.tremolo);
}

export function setDistortion(value) {
    distortion?.setIntensity(clamp(value, 0, 1) * LIMITS.distortion);
}

export function setPitch(value) {
    pitch?.setIntensity(clamp(value / 6, -1, 1) * LIMITS.pitch);
}