// Temporaire, en attendant le code d'Ayleen
function envoyer(data) {}

let stream;
let source;
let analyser;
let audioData;
let animationId;

export async function startMicrophone(audioContext) {
    stream = await navigator.mediaDevices.getUserMedia({
        audio: {
        echoCancellation: true,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1
        }
    });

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

    envoyer({ voix: 0 });

    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }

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

    const rms = Math.sqrt(sum / audioData.length);
    const voix = Math.min(1, rms * 5);

    envoyer({ voix });

    animationId = requestAnimationFrame(analyseVolume);
}