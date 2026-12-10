export function createEcho(audioContext) {
    const input = audioContext.createGain();
    const output = audioContext.createGain();

    const delay = audioContext.createDelay(5);
    delay.delayTime.value = 0.5;

    const echoVolume = audioContext.createGain();
    echoVolume.gain.value = 0;

    const feedback = audioContext.createGain();
    feedback.gain.value = 0.6;

    // Voix originale
    input.connect(output);

    // Voix retardée
    input.connect(delay);
    delay.connect(echoVolume);
    echoVolume.connect(output);

    // Répétitions progressives
    delay.connect(feedback);
    feedback.connect(delay);

    return {
        input,
        output,

        setIntensity(value) {
            echoVolume.gain.value = Math.max(
                0, Math.min(1, value)
            );
        }
    };
}