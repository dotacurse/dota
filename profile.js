const ADMIN_EMAIL = "dimgon201116@gmail.com";

let currentUser = null;
let customNickname = localStorage.getItem("dotaCurseCustomNick") || "";
let userSteamId = localStorage.getItem("dotaCurseSteamId") || "";
let currentLeaderboardTab = "games";
let activeBansMap = {};

function isUserAdmin() {
    return Boolean(currentUser && currentUser.email && currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

function normalizeNickKey(nick) {
    return (nick || "").trim().toLowerCase().replace(/[.#$\[\]\/]/g, "_");
}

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
        const adminBtnHtml = isUserAdmin()
            ? `<button class="user-chip-btn" style="border-color: #ef4444; background: rgba(239, 68, 68, 0.18); color: #fca5a5;" onclick="toggleAdminModal()" title="Панель администратора">🛡️ Админ</button>`
            : "";

        slot.innerHTML = `
            ${adminBtnHtml}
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
    const adm = document.getElementById("admin-modal");
    if (adm) adm.classList.add("hidden");
}

function toggleProfileModal() {
    playTick();
    const adm = document.getElementById("admin-modal");
    if (adm) adm.classList.add("hidden");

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
    checkCurrentUserBan();
    playSlotWin();
    if (btn) {
        btn.innerText = "✅ Сохранено!";
        setTimeout(() => { btn.innerText = "💾 Сохранить профиль"; }, 1800);
    }
}

function switchLeaderboardTab(tab) {
    playTick();
    currentLeaderboardTab = tab;
    const btnGames = document.getElementById("lb-tab-games");
    const btnMmr = document.getElementById("lb-tab-mmr");
    if (btnGames) btnGames.classList.toggle("active", tab === "games");
    if (btnMmr) btnMmr.classList.toggle("active", tab === "mmr");
    renderLeaderboardFromCache();
}
let cachedUsersList = [];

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

        <div id="profile-rank-banner" style="margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(251,191,36,0.12);border:1px solid rgba(251,191,36,0.35);font-size:12px;color:#fde047;text-align:center;font-weight:700;">
            ⏳ Загрузка звания...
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

            const banner = document.getElementById("profile-rank-banner");
            if (banner) {
                if (d.isCalibrated) {
                    const mmr = d.mmr || 0;
                    const rank = typeof getRankByMMR === "function" ? getRankByMMR(mmr) : { icon: "🏆", name: "Игрок" };
                    banner.innerHTML = `${rank.icon} ${rank.name} • <span style="color:#fff;">${mmr} MMR</span>`;
                } else {
                    const cal = d.calGames || 0;
                    banner.innerHTML = `🎯 Калибровка: <span style="color:#fff;">${cal} / 10</span> рейтинговых игр`;
                }
            }
        });
    }
}
// === АДМИН-ПАНЕЛЬ И СИСТЕМА БАНОВ ПО НИКУ ===
function ensureAdminModal() {
    let adm = document.getElementById("admin-modal");
    if (!adm) {
        adm = document.createElement("div");
        adm.id = "admin-modal";
        adm.className = "profile-modal hidden";
        adm.style.width = "330px";
        adm.style.borderColor = "#ef4444";
        const corner = document.querySelector(".corner-top-right");
        if (corner) corner.appendChild(adm);
        else document.body.appendChild(adm);
    }
    return adm;
}

function toggleAdminModal() {
    if (!isUserAdmin()) return;
    playTick();
    const prof = document.getElementById("profile-modal");
    if (prof) prof.classList.add("hidden");

    const adm = ensureAdminModal();
    adm.classList.toggle("hidden");
    if (!adm.classList.contains("hidden")) {
        renderAdminModalContent();
    }
}

function renderAdminModalContent() {
    const adm = ensureAdminModal();
    if (!adm || !isUserAdmin()) return;

    const now = Date.now();
    const activeEntries = Object.entries(activeBansMap).filter(([_, b]) => b && (!b.until || b.until > now));

    const bansListHtml = activeEntries.length === 0
        ? `<div style="color:#94a3b8;font-size:12px;text-align:center;padding:8px;">Активных банов нет</div>`
        : activeEntries.map(([key, b]) => {
            const timeLeft = !b.until ? "Навсегда" : formatBanDuration(b.until - now);
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(127,29,29,0.28);border:1px solid rgba(248,113,113,0.3);border-radius:8px;padding:6px 8px;margin-bottom:5px;gap:6px;">
                    <div style="overflow:hidden;text-align:left;">
                        <div style="font-size:12px;font-weight:800;color:#fca5a5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">⛔ ${b.nickname || key} (${timeLeft})</div>
                        <div style="font-size:11px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b.reason || "Без причины"}</div>
                    </div>
                    <button onclick="adminUnbanPlayer('${key}')" style="background:#16a34a;color:#fff;border:none;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;flex-shrink:0;">Снять</button>
                </div>
            `;
        }).join("");

    adm.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid rgba(239,68,68,0.3);padding-bottom:8px;">
            <span style="font-weight:900;color:#f87171;font-size:14px;">🛡️ АДМИН-ПАНЕЛЬ</span>
            <span style="font-size:11px;color:#94a3b8;">DOTA CURSE</span>
        </div>

        <div class="profile-nick-box" style="margin-top:0;">
            <label class="profile-nick-label">Выдать бан по никнейму</label>
            <input type="text" id="admin-ban-nick" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:6px;" maxlength="25" placeholder="Точный ник игрока...">
            <select id="admin-ban-duration" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:6px;background:#0f172a;color:#fff;">
                <option value="1">На 1 час</option>
                <option value="24" selected>На 24 часа (1 день)</option>
                <option value="168">На 7 дней (неделя)</option>
                <option value="0">Навсегда (Пермач)</option>
            </select>
            <input type="text" id="admin-ban-reason" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;" maxlength="80" placeholder="Причина бана (напр. Абуз Match ID)...">
            <button class="profile-nick-save" style="width:100%;background:linear-gradient(135deg,#dc2626,#991b1b);" onclick="adminBanPlayer()">🔨 ЗАБАНИТЬ ИГРОКА</button>
        </div>

        <div style="margin-top:10px;text-align:left;">
            <div style="font-size:11px;color:#94a3b8;font-weight:700;margin-bottom:6px;text-transform:uppercase;">Активные баны (${activeEntries.length}):</div>
            <div style="max-height:150px;overflow-y:auto;">${bansListHtml}</div>
        </div>
    `;
}

function adminBanPlayer() {
    if (!isUserAdmin()) return;
    const nickInp = document.getElementById("admin-ban-nick");
    const durSel = document.getElementById("admin-ban-duration");
    const reasonInp = document.getElementById("admin-ban-reason");
    const db = getProfileDb();

    if (!nickInp || !db) return;
    const rawNick = nickInp.value.trim();
    if (!rawNick) {
        alert("Введи ник игрока!");
        return;
    }

    const key = normalizeNickKey(rawNick);
    const hours = parseInt(durSel ? durSel.value : "24", 10);
    const until = hours > 0 ? Date.now() + hours * 3600 * 1000 : 0;
    const reason = (reasonInp && reasonInp.value.trim()) ? reasonInp.value.trim() : "Нарушение правил DOTA CURSE";

    db.ref("bans/" + key).set({
        nickname: rawNick,
        reason: reason,
        until: until,
        bannedAt: Date.now(),
        bannedBy: currentUser.email
    }).then(() => {
        playSlotWin();
        nickInp.value = "";
        if (reasonInp) reasonInp.value = "";
    });
}

function adminUnbanPlayer(key) {
    if (!isUserAdmin()) return;
    const db = getProfileDb();
    if (!db) return;
    db.ref("bans/" + key).remove().then(() => {
        playTick();
    });
}

function formatBanDuration(ms) {
    if (ms <= 0) return "0 мин";
    const totalSec = Math.floor(ms / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (days > 0) return `${days}д ${hours}ч ${mins}м`;
    if (hours > 0) return `${hours}ч ${mins}м ${secs}с`;
    return `${mins}м ${secs}с`;
}

let banTimerInterval = null;

function checkCurrentUserBan() {
    let overlay = document.getElementById("ban-screen-overlay");
    if (isUserAdmin()) {
        if (overlay) overlay.remove();
        return;
    }

    const candidates = [
        normalizeNickKey(customNickname),
        normalizeNickKey(currentUser && currentUser.displayName),
        normalizeNickKey(getDisplayNick())
    ].filter(Boolean);

    const now = Date.now();
    let matchedBan = null;
    for (const key of candidates) {
        const b = activeBansMap[key];
        if (b && (!b.until || b.until > now)) {
            matchedBan = b;
            break;
        }
    }

    if (!matchedBan) {
        if (overlay) overlay.remove();
        if (banTimerInterval) {
            clearInterval(banTimerInterval);
            banTimerInterval = null;
        }
        return;
    }

    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "ban-screen-overlay";
        overlay.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(9,13,22,0.96);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;";
        document.body.appendChild(overlay);
    }

    const updateOverlay = () => {
        const left = matchedBan.until ? matchedBan.until - Date.now() : 1;
        if (matchedBan.until && left <= 0) {
            overlay.remove();
            clearInterval(banTimerInterval);
            banTimerInterval = null;
            return;
        }
        const timerText = !matchedBan.until ? "НАВСЕГДА (Перманентный бан)" : formatBanDuration(left);
        overlay.innerHTML = `
            <div style="max-width:460px;width:100%;background:#111827;border:2px solid #ef4444;border-radius:18px;padding:28px;box-shadow:0 0 45px rgba(239,68,68,0.45);">
                <div style="font-size:48px;margin-bottom:8px;">⛔</div>
                <h2 style="color:#f87171;margin:0 0 8px 0;font-size:24px;font-weight:900;">ВЫ ЗАБАНЕНЫ</h2>
                <div style="color:#94a3b8;font-size:13px;margin-bottom:16px;">Никнейм: <b style="color:#fff;">${matchedBan.nickname}</b></div>
                <div style="background:rgba(127,29,29,0.3);border:1px solid rgba(248,113,113,0.4);border-radius:12px;padding:12px;margin-bottom:14px;">
                    <div style="font-size:11px;color:#fca5a5;text-transform:uppercase;font-weight:800;margin-bottom:4px;">Причина блокировки:</div>
                    <div style="color:#fff;font-size:15px;font-weight:700;">${matchedBan.reason}</div>
                </div>
                <div style="background:rgba(15,23,42,0.85);border:1px solid #334155;border-radius:12px;padding:12px;">
                    <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;font-weight:800;margin-bottom:4px;">До разбана осталось:</div>
                    <div style="color:#fde047;font-size:20px;font-weight:900;">⏳ ${timerText}</div>
                </div>
            </div>
        `;
    };

    updateOverlay();
    if (!banTimerInterval) {
        banTimerInterval = setInterval(updateOverlay, 1000);
    }
}

function initBansListener() {
    const db = getProfileDb();
    if (!db) return;

    db.ref("bans").on("value", snap => {
        activeBansMap = snap.val() || {};
        checkCurrentUserBan();
        const adm = document.getElementById("admin-modal");
        if (adm && !adm.classList.contains("hidden") && isUserAdmin()) {
            renderAdminModalContent();
        }
    });
}
function renderLeaderboardFromCache() {
    const listEl = document.getElementById("leaderboard-list");
    if (!listEl) return;

    const medals = ["🥇", "🥈", "🥉", "4.", "5."];

    if (currentLeaderboardTab === "mmr") {
        const rankedUsers = cachedUsersList.filter(u => u.isCalibrated && (u.mmr || 0) > 0);
        rankedUsers.sort((a, b) => (b.mmr || 0) - (a.mmr || 0));
        const top5 = rankedUsers.slice(0, 5);

        if (top5.length === 0) {
            listEl.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px;font-size:12px;">Пока никто не прошёл калибровку (10 рейтинговых игр).</div>`;
            return;
        }

        listEl.innerHTML = top5.map((u, idx) => {
            const rank = typeof getRankByMMR === "function" ? getRankByMMR(u.mmr || 0) : { icon: "🏆", name: "" };
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:7px 10px;border-radius:8px;border:1px solid rgba(251,191,36,0.18);">
                    <span style="font-weight:700;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:145px;">${medals[idx]} ${u.nickname || "Игрок"}</span>
                    <span style="color:#fde047;font-weight:800;font-size:12px;">${rank.icon} ${u.mmr} MMR</span>
                </div>
            `;
        }).join("");
    } else {
        const activeUsers = cachedUsersList.filter(u => (u.games || 0) > 0);
        activeUsers.sort((a, b) => (b.games || 0) - (a.games || 0));
        const top5 = activeUsers.slice(0, 5);

        if (top5.length === 0) {
            listEl.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px;font-size:12px;">Пока нет подтверждённых каток.<br>Прими вызов и сдай первый Match ID!</div>`;
            return;
        }

        listEl.innerHTML = top5.map((u, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.06);">
                <span style="font-weight:700;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px;">${medals[idx]} ${u.nickname || "Игрок"}</span>
                <span style="color:#38bdf8;font-weight:800;font-size:12px;">⚔️ ${u.games} игр</span>
            </div>
        `).join("");
    }
}

function initLeaderboardListener() {
    const db = getProfileDb();
    if (!db) return;

    db.ref("users").on("value", snap => {
        const rows = [];
        snap.forEach(child => {
            const val = child.val();
            if (val) rows.push(val);
        });
        cachedUsersList = rows;
        renderLeaderboardFromCache();
    });
}

function recordSpinStat() {}
function recordRiskStat() {}

function initAuthListener() {
    initLeaderboardListener();
    initBansListener();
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
                    checkCurrentUserBan();
                });
            } else {
                renderAuthHeader();
                checkCurrentUserBan();
            }
        });
    } else {
        renderAuthHeader();
        checkCurrentUserBan();
    }
}

window.addEventListener("click", (e) => {
    if (!e.target.closest(".corner-top-right")) {
        const modal = document.getElementById("profile-modal");
        if (modal && !modal.classList.contains("hidden")) {
            modal.classList.add("hidden");
        }
        const adm = document.getElementById("admin-modal");
        if (adm && !adm.classList.contains("hidden")) {
            adm.classList.add("hidden");
        }
    }
});

initAuthListener();

function initLiveFeedListener() {
    const feedEl = document.getElementById("live-feed-list");
    const totalEl = document.getElementById("total-site-games");
    const db = getProfileDb();
    if (!feedEl || !db) return;

    db.ref("users").on("value", snap => {
        let sumGames = 0;
        const namesMap = {};
        snap.forEach(c => {
            const u = c.val() || {};
            sumGames += (u.games || 0);
            namesMap[c.key] = u.nickname || "Игрок";
        });
        if (totalEl) totalEl.innerText = `Всего: ${sumGames} игр`;

        db.ref("usedMatches").orderByChild("at").limitToLast(5).once("value").then(mSnap => {
            const events = [];
            mSnap.forEach(mc => {
                const m = mc.val();
                if (m) events.push({ id: mc.key, ...m });
            });
            events.reverse();

            if (events.length === 0) {
                feedEl.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px;">Пока нет сданных матчей.<br>Стань первым!</div>`;
                return;
            }

            feedEl.innerHTML = events.map(ev => {
                const who = namesMap[ev.uid] || "Игрок";
                const badge = ev.skipped
                    ? `<span style="color:#fbbf24;">⏭️ Скип</span>`
                    : (ev.win ? `<span style="color:#4ade80;">✅ Победа</span>` : `<span style="color:#f87171;">💀 Луз</span>`);
                return `
                    <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:6px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.05);">
                        <span style="font-weight:700;color:#e2e8f0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:145px;">${who}</span>
                        <span style="font-weight:800;font-size:11px;">${badge}</span>
                    </div>
                `;
            }).join("");
        });
    });
}
initLiveFeedListener();
