import { getAudioEngine } from "./context.js";

let audioContext;

let wavesBuffer;
let seagullsBuffer;

let wavesSource;
let seagullsSource;

let wavesGain;
let seagullsGain;

let timer = null;
let active = false;

// Volumes fixes des ambiances
const WAVES_VOLUME = 0.1;
const SEAGULLS_VOLUME = 0.4;

async function loadSound(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Impossible de charger ${url}`);
    }

    const data = await response.arrayBuffer();

    return await audioContext.decodeAudioData(data);
}

export async function startAmbience() {
    if (active) return;

    active = true;

    try {
        const engine = await getAudioEngine();

        audioContext = engine.audioContext;

        // Chargement des fichiers audio
        if (!wavesBuffer || !seagullsBuffer) {
            [wavesBuffer, seagullsBuffer] = await Promise.all([
                loadSound("/audio/vagues.mp3"),
                loadSound("/audio/mouettes.mp3")
            ]);
        }

        if (!active) return;

        // Volume des vagues
        wavesGain = audioContext.createGain();
        wavesGain.gain.value = WAVES_VOLUME;
        wavesGain.connect(engine.master);

        // Volume des mouettes
        seagullsGain = audioContext.createGain();
        seagullsGain.gain.value = SEAGULLS_VOLUME;
        seagullsGain.connect(engine.master);

        // Lecture continue des vagues
        wavesSource = audioContext.createBufferSource();
        wavesSource.buffer = wavesBuffer;
        wavesSource.loop = true;

        wavesSource.connect(wavesGain);
        wavesSource.start();

        scheduleMouettes();

        console.log("Ambiance activée");

    } catch (error) {
        stopAmbience();
        console.error("Erreur ambiance :", error);
    }
}

function scheduleMouettes() {
    if (!active) return;

    const delay = 8000 + Math.random() * 12000;

    timer = setTimeout(() => {
        if (!active) return;

        seagullsSource = audioContext.createBufferSource();
        seagullsSource.buffer = seagullsBuffer;

        seagullsSource.connect(seagullsGain);

        seagullsSource.onended = () => {
            seagullsSource?.disconnect();
            seagullsSource = null;

            scheduleMouettes();
        };

        seagullsSource.start();

    }, delay);
}

export function stopAmbience() {
    active = false;

    clearTimeout(timer);
    timer = null;

    if (wavesSource) {
        wavesSource.stop();
        wavesSource.disconnect();
        wavesSource = null;
    }

    if (seagullsSource) {
        seagullsSource.onended = null;
        seagullsSource.stop();
        seagullsSource.disconnect();
        seagullsSource = null;
    }

    wavesGain?.disconnect();
    seagullsGain?.disconnect();

    wavesGain = null;
    seagullsGain = null;

    console.log("Ambiance désactivée");
}