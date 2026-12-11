import * as Tone from "tone";

let audioContext;
let master;

export async function getAudioEngine() {
    await Tone.start();

    if (!audioContext) {
        audioContext = Tone.getContext().rawContext;

        master = audioContext.createGain();
        master.gain.value = 0.8;

        master.connect(audioContext.destination);
    }

    return {
        audioContext,
        master
    };
}