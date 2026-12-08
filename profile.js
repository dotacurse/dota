let currentGoogleUser = JSON.parse(localStorage.getItem("dotaCurseGoogleUser") || "null");

function getProfileStats() {
    return JSON.parse(localStorage.getItem("dotaCurseProfile") || '{"nick":"","spins":0,"lucky":0,"cursed":0}');
}

function saveProfileStats(data) {
    localStorage.setItem("dotaCurseProfile", JSON.stringify(data));
    renderProfileBox();
}

function updateProfileNick(val) {
    const data = getProfileStats();
    data.nick = val.trim();
    localStorage.setItem("dotaCurseProfile", JSON.stringify(data));
}

function recordSpinStat() {
    const data = getProfileStats();
    data.spins += 1;
    saveProfileStats(data);
}

function recordRiskStat(isLucky) {
    const data = getProfileStats();
    if (isLucky) data.lucky += 1;
    else data.cursed += 1;
    saveProfileStats(data);
}

function getRankTitle(spins) {
    if (spins >= 50) return "🔥 Властелин Проклятий";
    if (spins >= 25) return "💀 Безумный Гемблер";
    if (spins >= 10) return "⚔️ Искатель Приключений";
    if (spins >= 3) return "🎲 Любитель Риска";
    return "🌱 Новобранец Тьмы";
}

function toggleProfileModal() {
    playTick();
    const modal = document.getElementById("profile-modal");
    const settingsMenu = document.getElementById("settings-dropdown");
    if (settingsMenu) settingsMenu.classList.add("hidden");
    if (modal) modal.classList.toggle("hidden");
}

function loginWithGoogle() {
    initAudio();
    playSlotWin();
    if (window.firebaseAuth && window.googleProvider) {
        window.firebaseAuth.signInWithPopup(window.googleProvider)
            .then((result) => {
                const u = result.user;
                currentGoogleUser = { name: u.displayName, photo: u.photoURL, uid: u.uid };
                localStorage.setItem("dotaCurseGoogleUser", JSON.stringify(currentGoogleUser));
                updateProfileNick(u.displayName);
                renderProfileBox();
            })
            .catch((err) => alert("Ошибка входа через Google: " + err.message));
    } else {
        alert("Остался последний шаг: сейчас подключим твой проект Firebase, и кнопка откроет настоящее окно входа через Google!");
    }
}

function logoutGoogle() {
    playTick();
    if (window.firebaseAuth) window.firebaseAuth.signOut();
    currentGoogleUser = null;
    localStorage.removeItem("dotaCurseGoogleUser");
    const modal = document.getElementById("profile-modal");
    if (modal) modal.classList.add("hidden");
    renderProfileBox();
}

function renderProfileBox() {
    const slot = document.getElementById("auth-header-slot");
    const modal = document.getElementById("profile-modal");
    if (!slot || !modal) return;

    const data = getProfileStats();
    const rank = getRankTitle(data.spins);

    const googleSvg = `<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

    if (!currentGoogleUser) {
        slot.innerHTML = `<button class="header-google-btn" onclick="loginWithGoogle()">${googleSvg}<span>Войти</span></button>`;
        modal.classList.add("hidden");
        return;
    }

    const avatarImg = currentGoogleUser.photo
        ? `<img src="${currentGoogleUser.photo}" alt="Avatar">`
        : `<span style="font-size:20px;padding:0 6px;">👤</span>`;

    slot.innerHTML = `
        <button class="header-avatar-btn" onclick="toggleProfileModal()" title="Открыть профиль">
            ${avatarImg}
            <span>${currentGoogleUser.name}</span>
        </button>
    `;

    modal.innerHTML = `
        <div class="profile-header">
            <div class="profile-avatar">${avatarImg}</div>
            <div style="flex: 1; min-width: 0;">
                <div class="profile-rank">${rank}</div>
                <div style="font-size: 15px; font-weight: bold; color: #fff; margin-top: 2px;">${currentGoogleUser.name}</div>
            </div>
            <button class="google-logout-btn" onclick="logoutGoogle()">Выйти</button>
        </div>
        <div class="profile-stats-grid">
            <div class="stat-cell"><div class="stat-num">${data.spins}</div><div class="stat-lbl">🎲 Прокруток</div></div>
            <div class="stat-cell"><div class="stat-num" style="color: #4ade80;">${data.lucky}</div><div class="stat-lbl">🍀 Снято</div></div>
            <div class="stat-cell"><div class="stat-num" style="color: #f87171;">${data.cursed}</div><div class="stat-lbl">💀 Влетело x2</div></div>
        </div>
    `;
}

window.addEventListener("click", (e) => {
    if (!e.target.closest(".corner-top-right")) {
        const modal = document.getElementById("profile-modal");
        if (modal && !modal.classList.contains("hidden")) modal.classList.add("hidden");
    }
});

renderProfileBox();
