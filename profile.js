let currentUser = null;
let customNickname = localStorage.getItem("dotaCurseCustomNick") || "";
let userSteamId = localStorage.getItem("dotaCurseSteamId") || "";

function getDisplayNick() {
    if (customNickname.trim()) return customNickname.trim();
    if (currentUser && currentUser.displayName) return currentUser.displayName;
    return "Игрок";
}

function getProfileDb() {
    if (window.firebaseDB) return window.firebaseDB;
    if (typeof firebase !== "undefined" && firebase.database) {
        window.firebaseDB = firebase.database();
        return window.firebaseDB;
    }
    return null;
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
        alert("Firebase ещё загружается — обнови страницу (Ctrl + F5).");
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

function saveProfileSettings() {
    const nickInp = document.getElementById("profile-nick-input");
    const steamInp = document.getElementById("profile-steam-input");
    const btn = document.getElementById("profile-nick-save-btn");
    if (!nickInp || !steamInp) return;

    const val = nickInp.value.trim();
    const sId = steamInp.value.trim().replace(/\D/g, "");
    customNickname = val;
    userSteamId = sId;
    localStorage.setItem("dotaCurseCustomNick", val);
    localStorage.setItem("dotaCurseSteamId", sId);

    const db = getProfileDb();
    if (currentUser && db) {
        db.ref("users/" + currentUser.uid).update({
            nickname: val || getDisplayNick(),
            steamId: sId
        });
    }

    renderAuthHeader();
    playSlotWin();
    if (btn) {
        btn.innerText = "✅ Сохранено!";
        setTimeout(() => { btn.innerText = "💾 Сохранить профиль"; }, 1800);
    }
}
function renderProfileModalContent() {
    const modal = document.getElementById("profile-modal");
    if (!modal || !currentUser) return;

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
            <label class="profile-nick-label">Никнейм и Steam ID32 (цифры из ссылки Dotabuff)</label>
            <input type="text" id="profile-nick-input" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:6px;" maxlength="20" placeholder="Твой ник..." value="${customNickname || currentUser.displayName || ""}">
            <input type="text" id="profile-steam-input" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;" maxlength="15" placeholder="Steam ID32 (напр. 123456789)" value="${userSteamId}">
            <button id="profile-nick-save-btn" class="profile-nick-save" style="width:100%;" onclick="saveProfileSettings()">💾 Сохранить профиль</button>
        </div>

        <div class="profile-stats-grid" style="grid-template-columns: repeat(4, 1fr); gap: 6px;">
            <div class="p-stat-card"><span class="p-stat-val" id="st-games">0</span><span class="p-stat-lbl">Игр</span></div>
            <div class="p-stat-card"><span class="p-stat-val" id="st-wins" style="color:#4ade80;">0</span><span class="p-stat-lbl">Побед</span></div>
            <div class="p-stat-card"><span class="p-stat-val" id="st-losses" style="color:#f87171;">0</span><span class="p-stat-lbl">Лузов</span></div>
            <div class="p-stat-card"><span class="p-stat-val" id="st-skips" style="color:#fbbf24;">0</span><span class="p-stat-lbl">Скипов</span></div>
        </div>

        <button class="logout-btn" onclick="logoutGoogle()">🚪 Выйти из аккаунта</button>
    `;

    const db = getProfileDb();
    if (db) {
        db.ref("users/" + currentUser.uid).once("value").then(snap => {
            const d = snap.val() || {};
            if (document.getElementById("st-games")) document.getElementById("st-games").innerText = d.games || 0;
            if (document.getElementById("st-wins")) document.getElementById("st-wins").innerText = d.wins || 0;
            if (document.getElementById("st-losses")) document.getElementById("st-losses").innerText = d.losses || 0;
            if (document.getElementById("st-skips")) document.getElementById("st-skips").innerText = d.skips || 0;
        });
    }
}

function initLeaderboardListener() {
    const listEl = document.getElementById("leaderboard-list");
    const db = getProfileDb();
    if (!listEl || !db) return;

    db.ref("users").on("value", snap => {
        const rows = [];
        snap.forEach(child => {
            const val = child.val();
            if (val && (val.games || 0) > 0) rows.push(val);
        });
        rows.sort((a, b) => (b.games || 0) - (a.games || 0));
        const top5 = rows.slice(0, 5);

        if (top5.length === 0) {
            listEl.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px;font-size:12px;">Пока нет подтверждённых каток.<br>Прими вызов и сдай первый Match ID!</div>`;
            return;
        }

        const medals = ["🥇", "🥈", "🥉", "4.", "5."];
        listEl.innerHTML = top5.map((u, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.06);">
                <span style="font-weight:700;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px;">${medals[idx]} ${u.nickname || "Игрок"}</span>
                <span style="color:#38bdf8;font-weight:800;font-size:12px;">⚔️ ${u.games} игр</span>
            </div>
        `).join("");
    });
}

function recordSpinStat() {}
function recordRiskStat() {}

function initAuthListener() {
    initLeaderboardListener();
    if (typeof firebase !== "undefined" && firebase.auth) {
        const auth = window.firebaseAuth || firebase.auth();
        auth.onAuthStateChanged((user) => {
            currentUser = user;
            const db = getProfileDb();
            if (user && db) {
                db.ref("users/" + user.uid).once("value").then(snap => {
                    const d = snap.val() || {};
                    if (d.nickname) {
                        customNickname = d.nickname;
                        localStorage.setItem("dotaCurseCustomNick", customNickname);
                    }
                    if (d.steamId) {
                        userSteamId = d.steamId;
                        localStorage.setItem("dotaCurseSteamId", userSteamId);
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
