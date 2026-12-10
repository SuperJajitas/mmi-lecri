import * as Tone from "tone";

import { startMicrophone, stopMicrophone } from "./microphone.js";
import { createEcho } from "./effects/echo.js";
import { createTremolo } from "./effects/tremolo.js";
import { createDistortion } from "./effects/distortion.js";
import { createPitch } from "./effects/pitch.js";

let audioContext;
let volume;
let source;

let echo;
let tremolo;
let distortion;
let pitch;

// Limites individuelles des effets
const LIMITS = {
    echo: 0.6,
    tremolo: 0.5,
    distortion: 0.2,
    pitch: 4
};

export async function startAudio() {
    if (audioContext) return;

    try {
        await Tone.start();

        audioContext = Tone.getContext().rawContext;

        source = await startMicrophone(audioContext);

        volume = audioContext.createGain();
        volume.gain.value = 0.5;

        echo = createEcho(audioContext);
        tremolo = createTremolo(audioContext);
        distortion = createDistortion(audioContext);
        pitch = createPitch(audioContext);

        // Chaîne des effets
        source.connect(pitch.input);
        pitch.output.connect(distortion.input);
        distortion.output.connect(tremolo.input);
        tremolo.output.connect(echo.input);
        echo.output.connect(volume);
        //volume.connect(audioContext.destination);

        console.log("Audio activé");

    } catch (error) {
        console.error("Erreur initiale :", error);

        try {
            await stopAudio();
        } catch (cleanupError) {
            console.error("Erreur de nettoyage :", cleanupError);
        }

        throw error;
    }
}

export async function stopAudio() {
    if (!audioContext) return;

    stopMicrophone();

    source?.disconnect();
    volume?.disconnect();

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

    await audioContext.suspend();

    audioContext = null;
    source = null;
    volume = null;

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