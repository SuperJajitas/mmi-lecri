import { channel } from "./communication.js";

const status = document.querySelector("#status");
const object = document.querySelector("#object");
const hitbox = document.querySelector("#hitbox");

channel.onmessage = (event) => {
    const data = event.data;

    if (data.type === "ACTIVATE") {
        document.body.classList.add("active");
        status.textContent = "Le Cri se réveille !";
    }

    if (data.type === "RESET") {
        document.body.classList.remove("active");
        status.textContent = "En attente...";
    }

    if (data.type === "TRANSFORM") {
        hitbox.style.left = `${data.x}px`;
        hitbox.style.top = `${data.y}px`;
        object.style.transform = `scale(${data.scale})`;
    }
};