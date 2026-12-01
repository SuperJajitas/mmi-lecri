import { channel } from "./communication.js";

const status = document.querySelector("#status");

channel.onmessage = (event) => {
    console.log("Message reçu :", event.data);

    if (event.data.type === "ACTIVATE") {
        document.body.classList.add("active");
        status.textContent = "Le Cri se réveille !";
    }

    if (event.data.type === "RESET") {
        document.body.classList.remove("active");
        status.textContent = "En attente...";
    }
};