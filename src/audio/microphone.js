import { envoyer as envoyerEtat } from "../tactile + projection V1/commun.js";

function envoyer(data) {
    // Transmission à l'interface tactile et à la projection
    envoyerEtat(data);

    // Conservation de la jauge du laboratoire audio
    const gauge = document.querySelector("#voiceLevel");
    const label = document.querySelector("#voiceValue");

    if (gauge) gauge.value = data.voix;
    if (label) label.textContent = Math.round(data.voix * 100) + "%";
}

let stream;
let source;
let analyser;
let audioData;
let animationId;

let voiceLevel = 0;

// Paramètres de calibration
const NOISE_FLOOR = 0.005;
const MAX_LEVEL = 0.026;
const SMOOTHING = 0.15;

export async function startMicrophone(audioContext) {
    stream = await navigator.mediaDevices.getUserMedia({
        audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 1
        }
    });

    console.log("Microphone utilisé :", stream.getAudioTracks()[0].label);
    console.log("Configuration :", stream.getAudioTracks()[0].getSettings());

    source = audioContext.createMediaStreamSource(stream);

    analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;

    audioData = new Float32Array(analyser.fftSize);

    source.connect(analyser);

    analyseVolume();

    console.log("Microphone activé");

    return source;
}

export function stopMicrophone() {
    cancelAnimationFrame(animationId);

    voiceLevel = 0;
    envoyer({ voix: 0 });

    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }

    source?.disconnect();
    analyser?.disconnect();

    stream = null;
    source = null;
    analyser = null;
    audioData = null;
    animationId = null;

    console.log("Microphone désactivé");
}

function analyseVolume() {
    if (!analyser) return;

    analyser.getFloatTimeDomainData(audioData);

    let sum = 0;

    for (let i = 0; i < audioData.length; i++) {
        sum += audioData[i] * audioData[i];
    }

    // Calcul de l'amplitude RMS
    const rms = Math.sqrt(sum / audioData.length);

    // Normalisation entre 0 et 1
    const normalized = Math.max(
        0,
        Math.min(1, (rms - NOISE_FLOOR) / (MAX_LEVEL - NOISE_FLOOR))
    );

    // Lissage de l'intensité
    voiceLevel += (normalized - voiceLevel) * SMOOTHING;

    // Retour à zéro
    if (voiceLevel < 0.005) {
        voiceLevel = 0;
    }

    envoyer({ voix: voiceLevel });

    animationId = requestAnimationFrame(analyseVolume);
}