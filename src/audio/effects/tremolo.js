export function createTremolo(audioContext) {
    const input = audioContext.createGain();
    const output = audioContext.createGain();

    const tremolo = audioContext.createGain();
    tremolo.gain.value = 1;

    const oscillator = audioContext.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = 2;

    const depth = audioContext.createGain();
    depth.gain.value = 0;

    input.connect(tremolo);
    tremolo.connect(output);

    oscillator.connect(depth);
    depth.connect(tremolo.gain);

    oscillator.start();

    return {
        input,
        output,

        setIntensity(value) {
            const intensity = Math.max(0, Math.min(1, value));

            // Profondeur du tremblement
            tremolo.gain.value = 1 - intensity * 0.5;
            depth.gain.value = intensity * 0.5;

            // Vitesse du tremblement
            oscillator.frequency.value = 2 + intensity * 28;
        },

        stop() {
            oscillator.stop();
        }
    };
}