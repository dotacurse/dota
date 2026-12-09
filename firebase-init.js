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

function setupFirebaseServices() {
    if (typeof firebase !== "undefined" && !window.firebaseDB) {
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
}

setupFirebaseServices();
window.addEventListener("load", setupFirebaseServices);
