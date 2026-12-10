import {
    startAudio,
    stopAudio,
    setEcho,
    setTremolo,
    setDistortion,
    setPitch
} from "./audio/audio.js";


import {
    startAmbience,
    stopAmbience,
    setWavesVolume,
    setSeagullsVolume
} from "./audio/ambience.js";


// ==============================
// MICROPHONE
// ==============================

document.querySelector("#start")
    .addEventListener("click", async () => {
        try {
            await startAudio();

            setEcho(Number(document.querySelector("#echo").value));
            setTremolo(Number(document.querySelector("#tremolo").value));
            setDistortion(Number(document.querySelector("#distortion").value));
            setPitch(Number(document.querySelector("#pitch").value));

        } catch (error) {
            console.error(error);
            alert("Impossible d'activer le microphone");
        }
    });

document.querySelector("#stop")
    .addEventListener("click", stopAudio);

// ==============================
// EFFETS VOCAUX
// ==============================

document.querySelector("#echo")
    .addEventListener("input", (event) => {
        setEcho(Number(event.target.value));
    });

document.querySelector("#tremolo")
    .addEventListener("input", (event) => {
        setTremolo(Number(event.target.value));
    });

document.querySelector("#distortion")
    .addEventListener("input", (event) => {
        setDistortion(Number(event.target.value));
    });

document.querySelector("#pitch")
    .addEventListener("input", (event) => {
        setPitch(Number(event.target.value));
    });

// ==============================
// AMBIANCES SONORES
// ==============================

document.querySelector("#startAmbience")
    .addEventListener("click", async () => {
        setWavesVolume(Number(document.querySelector("#waves").value));
        setSeagullsVolume(Number(document.querySelector("#seagulls").value));

        await startAmbience();
    });

document.querySelector("#stopAmbience")
    .addEventListener("click", stopAmbience);

document.querySelector("#waves")
    .addEventListener("input", (event) => {
        setWavesVolume(Number(event.target.value));
    });

document.querySelector("#seagulls")
    .addEventListener("input", (event) => {
        setSeagullsVolume(Number(event.target.value));
    });

console.log("Laboratoire audio chargé");