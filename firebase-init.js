const firebaseConfig = {
    apiKey: "AIzaSyDt9ygGp_yuOTtPmu7PquMYEQOlMjSEG-Q",
    authDomain: "https://firebaseapp.com",
    databaseURL: "https://firebasedatabase.app",
    projectId: "dota-curse",
    storageBucket: "dota-curse.firebasestorage.app",
    messagingSenderId: "801072204400",
    appId: "1:801072204400:web:98e66df003a4b7324cc2b5",
    measurementId: "G-5F5L6HXX69"
};

function loadScriptAsync(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

async function bootFirebase() {
    if (typeof firebase !== "undefined") {
        initServices();
        return;
    }

    const mirrors = [
        "https://gstatic.com",
        "https://jsdelivr.net",
        "https://unpkg.com"
    ];

    for (const base of mirrors) {
        try {
            await loadScriptAsync(base + "firebase-app-compat.js");
            await loadScriptAsync(base + "firebase-auth-compat.js");
            await loadScriptAsync(base + "firebase-database-compat.js");
            if (typeof firebase !== "undefined") {
                initServices();
                return;
            }
        } catch (e) {
            // Пробуем следующее зеркало
        }
    }
}

function initServices() {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    window.firebaseAuth = firebase.auth();
    window.googleProvider = new firebase.auth.GoogleAuthProvider();
    window.firebaseDB = firebase.database();
    if (typeof initAuthListener === "function") {
        initAuthListener();
    }
}

bootFirebase();
