export function createDistortion(audioContext) {
    const input = audioContext.createGain();
    const output = audioContext.createGain();

    const distortion = audioContext.createWaveShaper();

    const dry = audioContext.createGain();
    const wet = audioContext.createGain();

    dry.gain.value = 1;
    wet.gain.value = 0;

    distortion.oversample = "4x";
    distortion.curve = makeCurve(15);

    // Voix originale
    input.connect(dry);
    dry.connect(output);

    // Voix déformée
    input.connect(distortion);
    distortion.connect(wet);
    wet.connect(output);

    function makeCurve(amount) {
        const samples = 44100;
        const curve = new Float32Array(samples);

        for (let i = 0; i < samples; i++) {
            const x = (i * 2) / (samples - 1) - 1;

            curve[i] =
                Math.tanh(amount * x) / Math.tanh(amount);
        }

        return curve;
    }

    return {
        input,
        output,

        setIntensity(value) {
            const intensity = Math.max(0, Math.min(1, value));

            dry.gain.value = 1 - intensity;
            wet.gain.value = intensity;
        }
    };
}