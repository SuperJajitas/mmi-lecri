import * as Tone from "tone";

export function createPitch(audioContext) {
    const input = audioContext.createGain();
    const output = audioContext.createGain();

    const pitch = new Tone.PitchShift({
        pitch: 0,
        windowSize: 0.1,
        feedback: 0,
        wet: 0
    });

    Tone.connect(input, pitch);
    pitch.connect(output);

    return {
        input,
        output,

        setIntensity(value) {
            const semitones = Math.max(-6, Math.min(6, value));

            pitch.pitch = semitones;

            // Activation progressive de l'effet
            pitch.wet.value = Math.min(1, Math.abs(semitones) / 2);
        },

        stop() {
            pitch.dispose();
        }
    };
}