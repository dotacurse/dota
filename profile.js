const ADMIN_EMAIL = "dimgon201116@gmail.com";

let currentUser = null;
let customNickname = localStorage.getItem("dotaCurseCustomNick") || "";
let userSteamId = localStorage.getItem("dotaCurseSteamId") || "";
let customAvatarUrl = localStorage.getItem("dotaCurseCustomAvatar") || "";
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

function getDisplayAvatar() {
    if (customAvatarUrl) return customAvatarUrl;
    if (currentUser && currentUser.photoURL) return currentUser.photoURL;
    return "https://placehold.co";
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
        const avatar = getDisplayAvatar();
        const nick = getDisplayNick();
        const adminBtnHtml = isUserAdmin()
            ? `<button class="user-chip-btn" style="border-color: #ef4444; background: rgba(239, 68, 68, 0.22); color: #fca5a5; padding: 6px 10px; font-size: 12px; white-space: nowrap; flex-shrink: 0;" onclick="toggleAdminModal()" title="Панель модератора">🛡️ Админ</button>`
            : "";

        slot.innerHTML = `
            ${adminBtnHtml}
            <button class="user-chip-btn" style="padding: 5px 10px; font-size: 12px; max-width: 155px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex-shrink: 0;" onclick="toggleProfileModal()" title="Открыть профиль">
                <img src="${avatar}" alt="Avatar" style="width: 22px; height: 22px; object-fit: cover;">
                <span style="overflow: hidden; text-overflow: ellipsis;">${nick}</span>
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
    const backdrop = document.getElementById("admin-modal-backdrop");
    if (backdrop) backdrop.style.display = "none";
}

function toggleProfileModal() {
    playTick();
    const backdrop = document.getElementById("admin-modal-backdrop");
    if (backdrop) backdrop.style.display = "none";

    const modal = document.getElementById("profile-modal");
    if (!modal) return;
    modal.classList.toggle("hidden");
    if (!modal.classList.contains("hidden") && currentUser) {
        renderProfileModalContent();
    }
}

function parseSteamInputToId32(raw) {
    const clean = (raw || "").trim();
    if (!clean) return "";
    const match = clean.match(/(\d{6,20})/);
    if (!match) return "";
    const numStr = match[1];
    try {
        const big = BigInt(numStr);
        const base64 = BigInt("76561197960265728");
        if (big > base64) {
            return String(big - base64);
        }
        return String(big);
    } catch (e) {
        return numStr;
    }
}

function saveProfileSettings() {
    const nickInp = document.getElementById("profile-nick-input");
    const steamInp = document.getElementById("profile-steam-input");
    const btn = document.getElementById("profile-nick-save-btn");
    if (!nickInp || !steamInp) return;

    const val = nickInp.value.trim();
    const rawSteam = steamInp.value.trim();
    const sId = parseSteamInputToId32(rawSteam);

    if (rawSteam && !sId) {
        alert("Вставь ссылку на свой профиль Steam (https://steamcommunity.com...) или ссылку Dotabuff / цифровой ID!");
        return;
    }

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
        btn.innerText = sId ? "✅ Steam и профиль сохранены!" : "✅ Профиль сохранён!";
        setTimeout(() => { btn.innerText = "💾 Сохранить профиль"; }, 2000);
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

    const avatar = getDisplayAvatar();
    const nick = getDisplayNick();

    modal.innerHTML = `
        <div class="profile-head" style="justify-content: space-between; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; overflow: hidden;">
                <img id="profile-modal-avatar" src="${avatar}" alt="Avatar" style="object-fit: cover;">
                <div style="overflow: hidden;">
                    <div class="profile-name">${nick}</div>
                    <div class="profile-email">${currentUser.email || ""}</div>
                </div>
            </div>
            <label style="background: rgba(56, 189, 248, 0.18); border: 1px solid #38bdf8; color: #7dd3fc; border-radius: 8px; padding: 6px 9px; font-size: 11px; font-weight: 800; cursor: pointer; flex-shrink: 0;" title="Загрузить свою аватарку">
                🖼️ Фото
                <input type="file" accept="image/*" style="display: none;" onchange="handleCustomAvatarUpload(event)">
            </label>
        </div>

        <div id="profile-rank-banner" style="margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(251,191,36,0.12);border:1px solid rgba(251,191,36,0.35);font-size:12px;color:#fde047;text-align:center;font-weight:700;">
            ⏳ Загрузка звания...
        </div>

        <div class="profile-nick-box">
            <label class="profile-nick-label">Никнейм и привязка Steam (ссылка на профиль или Dotabuff)</label>
            <input type="text" id="profile-nick-input" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:6px;" maxlength="20" placeholder="Твой ник..." value="${customNickname || currentUser.displayName || ""}">
            <input type="text" id="profile-steam-input" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:6px;" maxlength="90" placeholder="https://steamcommunity.com... или Dotabuff" value="${userSteamId}">
            <div style="font-size:11px;color:${userSteamId ? "#4ade80" : "#94a3b8"};margin-bottom:8px;text-align:left;">
                ${userSteamId ? `🔗 Steam привязан (ID: ${userSteamId})` : "⚠️ Привяжи Steam, чтобы сайт сам проверял твои катки"}
            </div>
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

function handleCustomAvatarUpload(event) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement("canvas");
            canvas.width = 128;
            canvas.height = 128;
            const ctx = canvas.getContext("2d");

            const side = Math.min(img.width, img.height);
            const sx = (img.width - side) / 2;
            const sy = (img.height - side) / 2;
            ctx.drawImage(img, sx, sy, side, side, 0, 0, 128, 128);

            const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
            customAvatarUrl = dataUrl;
            localStorage.setItem("dotaCurseCustomAvatar", dataUrl);

            const modalImg = document.getElementById("profile-modal-avatar");
            if (modalImg) modalImg.src = dataUrl;
            renderAuthHeader();

            const db = getProfileDb();
            if (currentUser && db) {
                db.ref("users/" + currentUser.uid).update({ avatarData: dataUrl });
            }
            if (typeof playSlotWin === "function") playSlotWin();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}
// === АДМИН-ПАНЕЛЬ И СИСТЕМА БАНОВ ПО НИКУ ===
function ensureAdminModal() {
    let backdrop = document.getElementById("admin-modal-backdrop");
    if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "admin-modal-backdrop";
        backdrop.style.cssText = "position:fixed;inset:0;z-index:99990;background:rgba(3,7,18,0.88);display:none;align-items:center;justify-content:center;padding:16px;";

        const adm = document.createElement("div");
        adm.id = "admin-modal";
        adm.style.cssText = "width:100%;max-width:440px;background:#0f172a;border:2px solid #ef4444;border-radius:18px;padding:20px;box-shadow:0 12px 35px rgba(0,0,0,0.85);color:#f8fafc;position:relative;";
        backdrop.appendChild(adm);
        document.body.appendChild(backdrop);
    }
    return document.getElementById("admin-modal");
}

function toggleAdminModal() {
    if (!isUserAdmin()) return;
    playTick();
    const prof = document.getElementById("profile-modal");
    if (prof) prof.classList.add("hidden");

    ensureAdminModal();
    const backdrop = document.getElementById("admin-modal-backdrop");
    if (!backdrop) return;
    const isHidden = backdrop.style.display === "none" || backdrop.style.display === "";
    backdrop.style.display = isHidden ? "flex" : "none";
    if (isHidden) {
        renderAdminModalContent();
    }
}

function renderAdminModalContent() {
    const adm = ensureAdminModal();
    if (!adm || !isUserAdmin()) return;

    const now = Date.now();
    const activeEntries = Object.entries(activeBansMap).filter(([_, b]) => b && (!b.until || b.until > now));

    const nickOptionsHtml = cachedUsersList
        .map(u => u.nickname)
        .filter(Boolean)
        .map(n => `<option value="${n.replace(/"/g, "&quot;")}">`)
        .join("");

    const bansListHtml = activeEntries.length === 0
        ? `<div style="color:#64748b;font-size:13px;text-align:center;padding:14px;background:rgba(15,23,42,0.5);border-radius:10px;border:1px dashed #334155;">Активных банов сейчас нет</div>`
        : activeEntries.map(([key, b]) => {
            const timeLeft = !b.until ? "Навсегда" : formatBanDuration(b.until - now);
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(127,29,29,0.25);border:1px solid rgba(248,113,113,0.35);border-radius:10px;padding:9px 12px;margin-bottom:8px;gap:10px;">
                    <div style="overflow:hidden;text-align:left;">
                        <div style="font-size:13px;font-weight:800;color:#fca5a5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                            ⛔ ${b.nickname || key} <span style="color:#fde047;font-size:12px;">(${timeLeft})</span>
                        </div>
                        <div style="font-size:12px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
                            Причина: ${b.reason || "Без причины"}
                        </div>
                        <div style="font-size:11px;color:#94a3b8;margin-top:2px;">
                            Модератор: <span style="color:#38bdf8;font-weight:700;">${b.moderatorNick || "Администратор"}</span>
                        </div>
                    </div>
                    <button onclick="adminUnbanPlayer('${key}')" style="background:linear-gradient(135deg,#16a34a,#15803d);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;flex-shrink:0;">Снять</button>
                </div>
            `;
        }).join("");

    adm.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid rgba(239,68,68,0.35);">
            <div style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:20px;">🛡️</span>
                <div>
                    <div style="font-weight:900;color:#f87171;font-size:16px;">ПАНЕЛЬ МОДЕРАТОРА</div>
                    <div style="font-size:11px;color:#94a3b8;">Вы в сети как: <b style="color:#38bdf8;">${getDisplayNick()}</b></div>
                </div>
            </div>
            <button onclick="toggleAdminModal()" style="background:rgba(30,41,59,0.9);border:1px solid #475569;color:#cbd5e1;width:30px;height:30px;border-radius:8px;font-size:14px;font-weight:800;cursor:pointer;">✖</button>
        </div>

        <div style="background:rgba(15,23,42,0.75);border:1px solid #1e293b;border-radius:12px;padding:14px;margin-bottom:14px;">
            <label style="display:block;font-size:11px;color:#94a3b8;font-weight:800;text-transform:uppercase;margin-bottom:6px;">Никнейм нарушителя</label>
            <input type="text" id="admin-ban-nick" list="admin-users-datalist" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:10px;padding:9px 11px;font-size:13px;" maxlength="25" placeholder="Введи или выбери ник...">
            <datalist id="admin-users-datalist">${nickOptionsHtml}</datalist>

            <label style="display:block;font-size:11px;color:#94a3b8;font-weight:800;text-transform:uppercase;margin-bottom:6px;">Срок блокировки</label>
            <div style="display:flex;gap:8px;margin-bottom:10px;">
                <input type="number" id="admin-ban-amount" class="profile-nick-input" style="width:95px;box-sizing:border-box;padding:9px 11px;font-size:13px;" min="1" max="9999" value="24" placeholder="Число">
                <select id="admin-ban-unit" class="profile-nick-input" style="flex:1;box-sizing:border-box;padding:9px 11px;font-size:13px;background:#090d16;color:#fff;" onchange="document.getElementById('admin-ban-amount').disabled = (this.value === 'perm');">
                    <option value="minutes">⏱️ Минут</option>
                    <option value="hours" selected>⏳ Часов</option>
                    <option value="days">📅 Дней</option>
                    <option value="perm">💀 Навсегда (Пермач)</option>
                </select>
            </div>

            <label style="display:block;font-size:11px;color:#94a3b8;font-weight:800;text-transform:uppercase;margin-bottom:6px;">Причина бана</label>
            <input type="text" id="admin-ban-reason" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:12px;padding:9px 11px;font-size:13px;" maxlength="90" placeholder="Например: Абуз Match ID...">

            <button onclick="adminBanPlayer()" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-weight:900;font-size:13px;cursor:pointer;">🔨 ВЫДАТЬ БАН ИГРОКУ</button>
        </div>

        <div style="text-align:left;">
            <div style="font-size:11px;color:#94a3b8;font-weight:800;margin-bottom:8px;text-transform:uppercase;display:flex;justify-content:space-between;">
                <span>Активные баны</span>
                <span style="color:#f87171;">${activeEntries.length} шт.</span>
            </div>
            <div style="max-height:175px;overflow-y:auto;">${bansListHtml}</div>
        </div>
    `;
}
function adminBanPlayer() {
    if (!isUserAdmin()) return;
    const nickInp = document.getElementById("admin-ban-nick");
    const amountInp = document.getElementById("admin-ban-amount");
    const unitSel = document.getElementById("admin-ban-unit");
    const reasonInp = document.getElementById("admin-ban-reason");
    const db = getProfileDb();

    if (!nickInp || !db) return;
    const rawNick = nickInp.value.trim();
    if (!rawNick) {
        alert("Введи ник игрока!");
        return;
    }

    const unit = unitSel ? unitSel.value : "hours";
    const amount = Math.max(1, parseInt(amountInp ? amountInp.value : "1", 10) || 1);

    let durationMs = 0;
    if (unit === "minutes") durationMs = amount * 60 * 1000;
    else if (unit === "hours") durationMs = amount * 3600 * 1000;
    else if (unit === "days") durationMs = amount * 86400 * 1000;

    const until = unit === "perm" ? 0 : Date.now() + durationMs;
    const key = normalizeNickKey(rawNick);
    const reason = (reasonInp && reasonInp.value.trim()) ? reasonInp.value.trim() : "Нарушение правил DOTA CURSE";
    const modNick = getDisplayNick();

    db.ref("bans/" + key).set({
        nickname: rawNick,
        reason: reason,
        until: until,
        bannedAt: Date.now(),
        bannedBy: currentUser.email,
        moderatorNick: modNick
    }).then(() => {
        if (typeof pushSiteActivity === "function") {
            pushSiteActivity("🔨", `${modNick} забанил ${rawNick}`, "#f87171");
        }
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
        overlay.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(6,10,19,0.97);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;";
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
        const modName = matchedBan.moderatorNick || "Администратор";

        overlay.innerHTML = `
            <div style="max-width:460px;width:100%;background:linear-gradient(180deg,#111827 0%,#090d16 100%);border:2px solid #ef4444;border-radius:20px;padding:28px;box-shadow:0 0 55px rgba(239,68,68,0.45);">
                <div style="font-size:52px;margin-bottom:8px;">⛔</div>
                <h2 style="color:#f87171;margin:0 0 6px 0;font-size:25px;font-weight:900;letter-spacing:0.5px;">ВЫ ЗАБАНЕНЫ</h2>
                <div style="color:#94a3b8;font-size:13px;margin-bottom:14px;">Аккаунт: <b style="color:#fff;">${matchedBan.nickname}</b></div>

                <div style="background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);border-radius:10px;padding:8px 12px;margin-bottom:12px;font-size:13px;color:#e0f2fe;">
                    🛡️ Модератор: <b style="color:#38bdf8;">${modName}</b>
                </div>

                <div style="background:rgba(127,29,29,0.3);border:1px solid rgba(248,113,113,0.4);border-radius:12px;padding:12px;margin-bottom:12px;">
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
        const backdrop = document.getElementById("admin-modal-backdrop");
        if (backdrop && backdrop.style.display === "flex" && isUserAdmin()) {
            renderAdminModalContent();
        }
    });
}
function renderLeaderboardFromCache() {
    const listEl = document.getElementById("leaderboard-list");
    if (!listEl) return;

    const medals = ["🥇", "🥈", "🥉", "4.", "5."];
    const fallbackAvatar = "https://placehold.co";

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
            const ava = u.avatarData || u.photoURL || fallbackAvatar;
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:7px 10px;border-radius:8px;border:1px solid rgba(251,191,36,0.18);gap:6px;">
                    <div style="display:flex;align-items:center;gap:6px;overflow:hidden;">
                        <span style="font-weight:800;color:#fde047;flex-shrink:0;">${medals[idx]}</span>
                        <img src="${ava}" alt="" style="width:20px;height:20px;border-radius:50%;object-fit:cover;flex-shrink:0;">
                        <span style="font-weight:700;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:115px;">${u.nickname || "Игрок"}</span>
                    </div>
                    <span style="color:#fde047;font-weight:800;font-size:12px;flex-shrink:0;">${rank.icon} ${u.mmr}</span>
                </div>
            `;
        }).join("");
    } else {
        const activeUsers = cachedUsersList.filter(u => (u.games || 0) > 0);
        activeUsers.sort((a, b) => (b.games || 0) - (a.games || 0));
        const top5 = activeUsers.slice(0, 5);

        if (top5.length === 0) {
            listEl.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px;font-size:12px;">Пока нет подтверждённых каток.<br>Прими вызов и проверь первую игру!</div>`;
            return;
        }

        listEl.innerHTML = top5.map((u, idx) => {
            const ava = u.avatarData || u.photoURL || fallbackAvatar;
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.06);gap:6px;">
                    <div style="display:flex;align-items:center;gap:6px;overflow:hidden;">
                        <span style="font-weight:800;color:#94a3b8;flex-shrink:0;">${medals[idx]}</span>
                        <img src="${ava}" alt="" style="width:20px;height:20px;border-radius:50%;object-fit:cover;flex-shrink:0;">
                        <span style="font-weight:700;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:120px;">${u.nickname || "Игрок"}</span>
                    </div>
                    <span style="color:#38bdf8;font-weight:800;font-size:12px;flex-shrink:0;">⚔️ ${u.games}</span>
                </div>
            `;
        }).join("");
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

function recordSpinStat() {
    if (typeof pushSiteActivity === "function") {
        pushSiteActivity("🎲", `${getDisplayNick()} крутит рулетку`, "#38bdf8");
    }
}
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
                    if (d.avatarData) {
                        customAvatarUrl = d.avatarData;
                        localStorage.setItem("dotaCurseCustomAvatar", customAvatarUrl);
                    }
                    if (user.photoURL && !d.photoURL) {
                        db.ref("users/" + user.uid).update({ photoURL: user.photoURL });
                    }
                    renderAuthHeader();
                    checkCurrentUserBan();
                    if (!sessionStorage.getItem("dcJoinLogged")) {
                        sessionStorage.setItem("dcJoinLogged", "1");
                        pushSiteActivity("👋", `${getDisplayNick()} зашёл на сайт`, "#4ade80");
                    }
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
    }
});

initAuthListener();

window.pushSiteActivity = function (icon, text, color) {
    const db = getProfileDb();
    if (!db) return;
    db.ref("siteActivity").push({
        icon: icon || "⚡",
        text: text || "",
        color: color || "#e2e8f0",
        at: Date.now()
    });
};

function initLiveFeedListener() {
    const feedEl = document.getElementById("live-feed-list");
    const totalEl = document.getElementById("total-site-games");
    const db = getProfileDb();
    if (!feedEl || !db) return;

    const box = document.getElementById("live-feed-box");
    if (box) {
        const titleSpan = box.querySelector(".history-title span:first-child");
        if (titleSpan) titleSpan.innerText = "📡 ЛЕНТА АКТИВНОСТИ";
    }

    db.ref("onlineUsers").on("value", snap => {
        const count = snap.numChildren();
        if (totalEl) totalEl.innerText = `🟢 В сети: ${count}`;
    });

    db.ref("siteActivity").limitToLast(6).on("value", snap => {
        const events = [];
        snap.forEach(c => {
            const v = c.val();
            if (v) events.push(v);
        });
        events.reverse();

        if (events.length === 0) {
            feedEl.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px;">Пока тихо...<br>Крутани рулетку первым!</div>`;
            return;
        }

        feedEl.innerHTML = events.map(ev => {
            const timeStr = ev.at ? new Date(ev.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.65);padding:6px 9px;border-radius:8px;border:1px solid rgba(255,255,255,0.05);gap:6px;">
                    <span style="font-weight:700;color:${ev.color || "#e2e8f0"};font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ev.icon || "⚡"} ${ev.text}</span>
                    <span style="color:#64748b;font-size:10px;flex-shrink:0;">${timeStr}</span>
                </div>
            `;
        }).join("");
    });
}
initLiveFeedListener();
