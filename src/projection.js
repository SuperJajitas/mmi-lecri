import { channel } from "./communication.js";

const status = document.querySelector("#status");
const object = document.querySelector("#object");
const hitbox = document.querySelector("#hitbox");

// Mise à jour de l'affichage selon l'état
function updateState(state) {
    switch (state) {

        case "ATTRACT":
            document.body.classList.remove("active");
            status.textContent = "Mode attractif";
            break;

        case "DISCOVERY":
            document.body.classList.remove("active");
            status.textContent = "Découverte en cours...";
            break;

        case "ACTIVE":
            document.body.classList.add("active");
            status.textContent = "Le Cri se réveille !";
            break;
    }
}

channel.onmessage = (event) => {
    const data = event.data;

    // Gestion des états
    if (data.type === "STATE_CHANGE") {
        updateState(data.state);
    }

    // Synchronisation du déplacement et du pincement
    if (data.type === "TRANSFORM") {
        hitbox.style.left = `${data.x}px`;
        hitbox.style.top = `${data.y}px`;
        object.style.transform = `scale(${data.scale})`;
    }
};

// État initial
updateState("ATTRACT");