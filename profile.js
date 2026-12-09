let currentUser = null;
let customNickname = localStorage.getItem("dotaCurseCustomNick") || "";

function getDisplayNick() {
    if (customNickname.trim()) return customNickname.trim();
    if (currentUser && currentUser.displayName) return currentUser.displayName;
    return "Игрок";
}

function renderAuthHeader() {
    const slot = document.getElementById("auth-header-slot");
    if (!slot) return;

    if (currentUser) {
        const avatar = currentUser.photoURL || "https://placehold.co";
        const nick = getDisplayNick();
        slot.innerHTML = `
            <button class="user-chip-btn" onclick="toggleProfileModal()" title="Открыть профиль">
                <img src="${avatar}" alt="Avatar">
                <span>${nick}</span>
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
        alert("Библиотека Firebase ещё загружается — обнови страницу (Ctrl + F5).");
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

function saveCustomNickname() {
    const inp = document.getElementById("profile-nick-input");
    const btn = document.getElementById("profile-nick-save-btn");
    if (!inp) return;

    const val = inp.value.trim();
    customNickname = val;
    localStorage.setItem("dotaCurseCustomNick", val);

    if (currentUser && window.firebaseDB) {
        window.firebaseDB.ref(`users/${currentUser.uid}/nickname`).set(val);
    }

    renderAuthHeader();
    playSlotWin();
    if (btn) {
        btn.innerText = "✅ Сохранено!";
        setTimeout(() => { btn.innerText = "💾 Сохранить"; }, 1800);
    }
}

function renderProfileModalContent() {
    const modal = document.getElementById("profile-modal");
    if (!modal || !currentUser) return;

    const stats = JSON.parse(localStorage.getItem(`dotaStats_${currentUser.uid}`) || '{"spins":0,"riskWins":0,"riskLosses":0}');
    const avatar = currentUser.photoURL || "https://placehold.co";
    const nick = getDisplayNick();

    modal.innerHTML = `
        <div class="profile-head">
            <img src="${avatar}" alt="Avatar">
            <div style="overflow: hidden;">
                <div class="profile-name">${nick}</div>
                <div class="profile-email">${currentUser.email || ""}</div>
            </div>
        </div>

        <div class="profile-nick-box">
            <label class="profile-nick-label">Игровой никнейм (для рулетки и лобби)</label>
            <div class="profile-nick-row">
                <input type="text" id="profile-nick-input" class="profile-nick-input" maxlength="20" placeholder="Введи свой ник..." value="${customNickname || currentUser.displayName || ""}">
                <button id="profile-nick-save-btn" class="profile-nick-save" onclick="saveCustomNickname()">💾 Сохранить</button>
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
            if (user && window.firebaseDB) {
                window.firebaseDB.ref(`users/${user.uid}/nickname`).once("value").then(snap => {
                    if (snap.val()) {
                        customNickname = snap.val();
                        localStorage.setItem("dotaCurseCustomNick", customNickname);
                    }
                    renderAuthHeader();
                });
            } else {
                renderAuthHeader();
            }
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
