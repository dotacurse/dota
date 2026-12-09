const dbUrl = "https://" + "dota-curse-default-rtdb" + ".europe-west1.firebasedatabase.app";

const firebaseConfig = {
    apiKey: "AIzaSyDt9ygGp_yuOTtPmu7PquMYEQOlMjSEG-Q",
    authDomain: "https://firebaseapp.com",
    databaseURL: dbUrl,
    projectId: "dota-curse",
    storageBucket: "dota-curse.firebasestorage.app",
    messagingSenderId: "801072204400",
    appId: "1:801072204400:web:98e66df003a4b7324cc2b5",
    measurementId: "G-5F5L6HXX69"
};

if (typeof firebase !== "undefined") {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);
    window.firebaseAuth = firebase.auth();
    window.googleProvider = new firebase.auth.GoogleAuthProvider();
    window.firebaseDB = firebase.database(dbUrl);
    if (typeof initAuthListener === "function") {
        initAuthListener();
    }
}
