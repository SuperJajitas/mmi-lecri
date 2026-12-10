const vagues = new Audio("/audio/vagues.mp3");
const mouettes = new Audio("/audio/mouettes.mp3");

vagues.loop = true;
vagues.volume = 0.05;

mouettes.loop = false;
mouettes.volume = 0.7;

let timer = null;
let active = false;

export async function startAmbience() {
    if (active) return;

    active = true;

    try {
        await vagues.play();
        scheduleMouettes();
    } catch (error) {
        stopAmbience();
        console.error("Erreur ambiance :", error);
    }
}

function scheduleMouettes() {
    if (!active) return;

    const delay = 8000 + Math.random() * 12000;

    timer = setTimeout(async () => {
        if (!active) return;

        mouettes.currentTime = 0;

        try {
            await mouettes.play();
        } catch (error) {
            console.error(error);
            scheduleMouettes();
        }
    }, delay);
}

mouettes.addEventListener("ended", scheduleMouettes);

export function stopAmbience() {
    active = false;

    clearTimeout(timer);

    vagues.pause();
    vagues.currentTime = 0;

    mouettes.pause();
    mouettes.currentTime = 0;
}

export function setWavesVolume(value) {
    vagues.volume = Math.max(0, Math.min(1, value));
}

export function setSeagullsVolume(value) {
    mouettes.volume = Math.max(0, Math.min(1, value));
}