let currentUser = null;

function renderAuthHeader() {
    const slot = document.getElementById("auth-header-slot");
    if (!slot) return;

    if (currentUser) {
        const avatar = currentUser.photoURL || "https://placehold.co";
        slot.innerHTML = `
            <button class="user-chip-btn" onclick="toggleProfileModal()" title="Открыть профиль">
                <img src="${avatar}" alt="Avatar">
                <span>${currentUser.displayName || "Игрок"}</span>
            </button>
        `;
    } else {
        slot.innerHTML = `
            <button class="google-login-btn" onclick="loginWithGoogle()">
                <span class="g-icon">G</span> Войти
            </button>
        `;
    }
}

function loginWithGoogle() {
    playTick();
    if (typeof firebase === "undefined" || !firebase.auth) {
        alert("Библиотека Firebase ещё загружается — подожди 2 секунды или обнови страницу (Ctrl + F5).");
        return;
    }
    const auth = window.firebaseAuth || firebase.auth();
    const provider = window.googleProvider || new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider).catch((err) => {
        if (err.code !== "auth/popup-closed-by-user") {
            alert("Ошибка входа Google: " + err.message);
        }
    });
}

function logoutGoogle() {
    playTick();
    if (typeof firebase !== "undefined" && firebase.auth) {
        (window.firebaseAuth || firebase.auth()).signOut();
    }
    const modal = document.getElementById("profile-modal");
    if (modal) modal.classList.add("hidden");
}

function toggleProfileModal() {
    playTick();
    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    modal.classList.toggle("hidden");
    if (!modal.classList.contains("hidden") && currentUser) {
        renderProfileModalContent();
    }
}

function renderProfileModalContent() {
    const modal = document.getElementById("profile-modal");
    if (!modal || !currentUser) return;

    const stats = JSON.parse(localStorage.getItem(`dotaStats_${currentUser.uid}`) || '{"spins":0,"riskWins":0,"riskLosses":0}');
    const avatar = currentUser.photoURL || "https://placehold.co";

    modal.innerHTML = `
        <div class="profile-head">
            <img src="${avatar}" alt="Avatar">
            <div>
                <div class="profile-name">${currentUser.displayName || "Игрок"}</div>
                <div class="profile-email">${currentUser.email || ""}</div>
            </div>
        </div>
        <div class="profile-stats-grid">
            <div class="p-stat-card"><span class="p-stat-val">${stats.spins}</span><span class="p-stat-lbl">Прокруток</span></div>
            <div class="p-stat-card"><span class="p-stat-val" style="color:#4ade80;">${stats.riskWins}</span><span class="p-stat-lbl">Снято риском</span></div>
            <div class="p-stat-card"><span class="p-stat-val" style="color:#f87171;">${stats.riskLosses}</span><span class="p-stat-lbl">Словлено x2</span></div>
        </div>
        <button class="logout-btn" onclick="logoutGoogle()">🚪 Выйти из аккаунта</button>
    `;
}

function recordSpinStat() {
    if (!currentUser) return;
    const key = `dotaStats_${currentUser.uid}`;
    const stats = JSON.parse(localStorage.getItem(key) || '{"spins":0,"riskWins":0,"riskLosses":0}');
    stats.spins += 1;
    localStorage.setItem(key, JSON.stringify(stats));
}

function recordRiskStat(isWin) {
    if (!currentUser) return;
    const key = `dotaStats_${currentUser.uid}`;
    const stats = JSON.parse(localStorage.getItem(key) || '{"spins":0,"riskWins":0,"riskLosses":0}');
    if (isWin) stats.riskWins += 1;
    else stats.riskLosses += 1;
    localStorage.setItem(key, JSON.stringify(stats));
}

function initAuthListener() {
    if (typeof firebase !== "undefined" && firebase.auth) {
        const auth = window.firebaseAuth || firebase.auth();
        auth.onAuthStateChanged((user) => {
            currentUser = user;
            renderAuthHeader();
        });
    } else {
        renderAuthHeader();
    }
}

window.addEventListener("click", (e) => {
    if (!e.target.closest(".corner-top-right")) {
        const modal = document.getElementById("profile-modal");
        if (modal && !modal.classList.contains("hidden")) {
            modal.classList.add("hidden");
        }
    }
});

initAuthListener();
