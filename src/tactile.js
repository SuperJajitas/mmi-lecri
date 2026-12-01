import { channel } from "./communication.js";
import "./gestures.js";

const activate = document.querySelector("#activate");
const reset = document.querySelector("#reset");

activate.addEventListener("click", () => {
    channel.postMessage({
        type: "ACTIVATE"
    });
});

reset.addEventListener("click", () => {
    channel.postMessage({
        type: "RESET"
    });
});