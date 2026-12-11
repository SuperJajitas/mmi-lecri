Commande kiosk pour tactile : & "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk "http://localhost:5173/"

Commande kiosk pour projection : & "C:\Program Files\Google\Chrome\Application\chrome.exe" --new-window --kiosk "http://localhost:5173/projection.html"


npm install tone

npm run dev -- --host

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

Architecture du projet

Le projet repose sur une application Vite en JavaScript Vanilla, composée de deux pages principales :

index.html : interface de la borne tactile.

projection.html : interface du vidéoprojecteur.

La communication entre les deux interfaces est assurée par BroadcastChannel.

Organisation des fichiers prévue

mmi-lecri/
├── index.html
├── projection.html
├── public/
│   ├── audio/
│   └── images/
└── src/
    ├── audio/
    │   ├── audio.js
    │   ├── context.js
    │   ├── microphone.js
    │   ├── ambience.js
    │   └── effects/
    ├── screens/
    │   ├── attract.js
    │   ├── attract.css
    │   ├── intro.js
    │   ├── intro.css
    │   ├── exploration.js
    │   ├── exploration.css
    │   ├── approfondissement.js
    │   ├── approfondissement.css
    │   ├── resultat.js
    │   └── resultat.css
    ├── tactile + projection V1/
    │   ├── commun.js
    │   ├── tactile.js
    │   ├── tactile.css
    │   ├── projection.js
    │   └── projection.css
    ├── test/
    └── states.js

Fonctionnement des écrans

Nous conservons une seule page HTML pour le tactile. Les différents écrans sont gérés dynamiquement en JavaScript, sans navigation ni rechargement de page.

Chaque écran dispose de ses propres fichiers JavaScript et CSS afin de faciliter la maintenance et le développement en binôme.

Cette architecture permet de :

Conserver le contexte audio entre les différentes étapes.

Maintenir la communication avec le vidéoprojecteur.

Éviter la multiplication des pages HTML.

Séparer la logique, les interfaces et le traitement audio.

Faciliter l'ajout du parcours enfant.

Machine à états

Le fichier states.js centralise la gestion des états et des transitions de l'expérience.

Parcours adulte :

ATTRACT
   ↓
INTRO
   ↓
EXPLORATION
   ↓
JEU
   ↓
APPROFONDISSEMENT
   ↓
RESULTAT
   ↓
ATTRACT

La machine à états est responsable de :

L'affichage des écrans.

La gestion des transitions.

La synchronisation avec la projection.

Le déclenchement des actions audio.

La gestion de l'inactivité.

La réinitialisation de l'expérience.

Après 30 secondes d'inactivité dans les états concernés, l'installation revient automatiquement à l'accueil.

Principes de développement

Privilégier les modules indépendants et réutilisables.

Centraliser les transitions dans la machine à états.

Utiliser un contexte audio partagé.

Ne pas recharger les pages pendant l'expérience.

Développer et tester le parcours adulte avant le parcours enfant.

Travailler sur les branches individuelles ethan et ayleen avant intégration dans main.

Cette architecture est évolutive et sera mise en place progressivement à partir du prototype existant.