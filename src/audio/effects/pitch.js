import * as Tone from "tone";

export function createPitch(audioContext) {
    const input = audioContext.createGain();
    const output = audioContext.createGain();

    const dry = audioContext.createGain();
    const wet = audioContext.createGain();

    dry.gain.value = 1;
    wet.gain.value = 0;

    const pitch = new Tone.PitchShift({
        pitch: 0,
        windowSize: 0.1,
        feedback: 0,
        wet: 1
    });

    // Voix originale
    input.connect(dry);
    dry.connect(output);

    // Voix modifiée
    Tone.connect(input, pitch);
    pitch.connect(wet);
    wet.connect(output);

    return {
        input,
        output,

        setIntensity(value) {
            const semitones = Math.max(-2, Math.min(2, value));

            pitch.pitch = semitones;

            const intensity = (Math.abs(semitones) / 2) * 0.6;

            dry.gain.value = 1 - intensity;
            wet.gain.value = intensity;
        },

        stop() {
            pitch.dispose();
            dry.disconnect();
            wet.disconnect();
        }
    };
}