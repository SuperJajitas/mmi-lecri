import "./attract.css";

export function createAttract() {
    const screen = document.createElement("section");

    screen.id = "accueil";
    screen.hidden = true;

    screen.innerHTML = `
        <button id="entrer" aria-label="Commencer l'expérience">

            <svg class="onde-accueil" viewBox="0 0 600 200">
                <path d="M 0 100 Q 50 0 100 100
                         T 200 100 T 300 100
                         T 400 100 T 500 100 T 600 100"/>
            </svg>

            <div class="doigt-fantome">
                <svg viewBox="0 0 64 64">
                    <path d="M24 35 V10
                             C24 4 33 4 33 10
                             V28 L40 25 L48 29 L54 35
                             V45 Q54 59 40 59
                             H30 Q23 59 18 51
                             L10 38 Q7 30 14 29 Z"/>
                </svg>
            </div>

        </button>
    `;

    document.body.appendChild(screen);
}

export function showAttract() {
    document.getElementById("accueil").hidden = false;
}

export function hideAttract() {
    document.getElementById("accueil").hidden = true;
}