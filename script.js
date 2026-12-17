let selectedCategory = "normal"; // "normal" или "ranked"
let selectedMode = "All Pick";
let fixedRole = "random";
let lastResultText = "";

function needsHero() {
    return selectedMode === "All Pick" || selectedMode === "Turbo";
}

function getRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function showScreen(screenId) {
    ["start-screen", "category-screen", "mode-screen", "type-screen", "party-mode-screen", "game-screen", "party-screen", "online-screen"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add("hidden");
    });
    const target = document.getElementById(screenId);
    if (target) target.classList.remove("hidden");

    document.querySelectorAll(".home-only").forEach(el => {
        if (screenId === "start-screen") el.classList.remove("hidden");
        else el.classList.add("hidden");
    });
}

function backToStart() {
    showScreen("start-screen");
}

function requireGoogleAuthForPlay(onSuccess) {
    if (typeof currentUser !== "undefined" && currentUser) {
        if (typeof onSuccess === "function") onSuccess();
        return true;
    }

    let modal = document.getElementById("auth-required-modal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "auth-required-modal";
        modal.style.cssText = "position:fixed;inset:0;z-index:99980;background:rgba(3,7,18,0.88);display:flex;align-items:center;justify-content:center;padding:16px;text-align:center;";
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.style.display = "none";
        });
        modal.innerHTML = `
            <div style="max-width:400px;width:100%;background:#0f172a;border:2px solid #38bdf8;border-radius:18px;padding:26px;box-shadow:0 15px 45px rgba(0,0,0,0.85);color:#f8fafc;">
                <div style="font-size:44px;margin-bottom:8px;">🔐</div>
                <h2 style="margin:0 0 8px 0;font-size:22px;font-weight:900;color:#fff;">Требуется вход в аккаунт</h2>
                <p style="color:#94a3b8;font-size:13px;line-height:1.45;margin:0 0 18px 0;">
                    Чтобы крутить рулетку, участвовать в рейтинге MMR и защитить прогресс от накруток, войди через Google.
                </p>
                <button class="google-login-btn" style="width:100%;justify-content:center;padding:12px;font-size:15px;" onclick="document.getElementById('auth-required-modal').style.display='none'; loginWithGoogle();">
                    <span class="g-icon">G</span> Войти через Google
                </button>
            </div>
        `;
        document.body.appendChild(modal);
    }
    modal.style.display = "flex";
    return false;
}

function goToCategory() {
    initAudio();
    if (!requireGoogleAuthForPlay(() => {
        playSlotWin();
        showScreen("category-screen");
    })) return;
    playSlotWin();
    showScreen("category-screen");
}

function backToCategory() {
    showScreen("category-screen");
}

function selectGameCategory(cat) {
    if (!requireGoogleAuthForPlay()) return;
    playSlotWin();
    selectedCategory = cat;
    const catLabel = cat === "ranked" ? "🏆 Рейтинг • Шаг 2 из 3" : "🔥 Обычный • Шаг 2 из 3";
    const badge = document.getElementById("mode-cat-badge");
    if (badge) badge.innerText = catLabel;
    showScreen("mode-screen");
}

function selectMode(mode) {
    playSlotWin();
    selectedMode = mode;
    const prefix = selectedCategory === "ranked" ? "🏆 Рейтинг • " : "";
    const badge = document.getElementById("type-mode-badge");
    if (badge) badge.innerText = prefix + mode;
    showScreen("type-screen");
}

function backToModes() {
    showScreen("mode-screen");
}

function backToType() {
    showScreen("type-screen");
}

function backToPartyMode() {
    showScreen("party-mode-screen");
}

function updateDailyCurseCheckboxState() {
    if (typeof getTodayDailyCurse !== "function") return;
    const daily = getTodayDailyCurse();
    const usedDate = localStorage.getItem("dotaCurseDailyUsedDate");
    const chk = document.getElementById("daily-curse-toggle");
    const preview = document.getElementById("solo-daily-preview");

    if (chk) {
        if (usedDate === daily.dateKey) {
            chk.checked = false;
            chk.disabled = true;
            if (preview) preview.innerHTML = `<span style="color:#94a3b8;">⏳ Сегодняшнее «Проклятие дня» уже использовано. Новое появится завтра!</span>`;
        } else {
            chk.disabled = false;
            if (preview) preview.innerHTML = `📜 Сегодняшнее доп. условие: <b style="color:#fde047;">${daily.text}</b>`;
        }
    }
}
function selectPlayType(type) {
    if (!requireGoogleAuthForPlay()) return;
    playSlotWin();
    const catPrefix = selectedCategory === "ranked" ? "🏆 Рейтинг • " : "";
    if (type === "solo") {
        document.getElementById("current-mode-badge").innerText = `${catPrefix}${selectedMode} • Соло`;
        const heroCard = document.getElementById("card-hero");
        if (needsHero()) {
            heroCard.classList.remove("hidden");
            fillInitialTrack("track-hero", heroes, true);
        } else {
            heroCard.classList.add("hidden");
        }
        if (fixedRole === "random") {
            document.getElementById("card-lane").classList.remove("hidden");
            fillInitialTrack("track-lane", lanes, false);
        }
        document.getElementById("debuff").innerText = "???";
        document.getElementById("spin-btn").innerText = "КРУТИТЬ";
        document.getElementById("copy-btn").classList.add("hidden");
        document.getElementById("risk-btn").classList.add("hidden");
        const contractActions = document.getElementById("contract-actions");
        if (contractActions) contractActions.classList.add("hidden");

        const hcToggle = document.getElementById("hardcore-toggle");
        const dailyToggle = document.getElementById("daily-curse-toggle");
        if (hcToggle) hcToggle.checked = false;
        if (dailyToggle) dailyToggle.checked = false;

        ["card-hero", "card-lane", "card-debuff"].forEach(id => document.getElementById(id).classList.remove("winner", "lucky", "cursed-x2"));
        updateDailyCurseCheckboxState();
        showScreen("game-screen");
        if (typeof renderActiveContractState === "function") renderActiveContractState();
        renderHistory();
    } else {
        document.getElementById("pm-mode-badge").innerText = `${catPrefix}${selectedMode} • Пати`;
        showScreen("party-mode-screen");
    }
}

function selectPartyFormat(format) {
    if (!requireGoogleAuthForPlay()) return;
    playTick();
    const catPrefix = selectedCategory === "ranked" ? "🏆 Рейтинг • " : "";
    if (format === "offline") {
        const badge = document.getElementById("party-mode-badge");
        const copyBtn = document.getElementById("party-copy-btn");
        const teamBox = document.getElementById("team-challenge-box");
        if (badge) badge.innerText = `${catPrefix}${selectedMode} • Офлайн`;
        if (copyBtn) copyBtn.classList.add("hidden");
        if (teamBox) teamBox.classList.add("hidden");
        if (typeof renderPartyInputs === "function") renderPartyInputs();
        showScreen("party-screen");
    } else {
        if (typeof initOnlineScreenHTML === "function") initOnlineScreenHTML();
        const badge = document.getElementById("online-mode-badge");
        if (badge) badge.innerText = `${catPrefix}${selectedMode} • Онлайн`;
        showScreen("online-screen");
    }
}

function setFixedRole(roleName, btnEl) {
    fixedRole = roleName;
    document.querySelectorAll("#role-pills .role-pill").forEach(b => b.classList.remove("active"));
    btnEl.classList.add("active");
    const laneCard = document.getElementById("card-lane");
    if (roleName === "random") {
        laneCard.classList.remove("hidden");
        fillInitialTrack("track-lane", lanes, false);
    } else {
        laneCard.classList.add("hidden");
    }
}

function saveToHistory(heroName, laneName, debuffList) {
    const history = JSON.parse(localStorage.getItem("dotaCurseHistory") || "[]");
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const label = (selectedCategory === "ranked" ? "🏆 " : "") + selectedMode;
    history.unshift({ time, mode: label, hero: heroName, lane: laneName, debuffs: debuffList });
    if (history.length > 5) history.pop();
    localStorage.setItem("dotaCurseHistory", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem("dotaCurseHistory") || "[]");
    const box = document.getElementById("history-box");
    if (!box) return;
    if (history.length === 0) return box.classList.add("hidden");
    box.classList.remove("hidden");
    document.getElementById("history-list").innerHTML = history.map(item => {
        const heroPart = item.hero ? `Герой: <b>${item.hero}</b> | ` : "";
        return `<div class="history-item">[${item.time}] <b>${item.mode}</b> — ${heroPart}Роль: <b>${item.lane}</b><br>💀 ${item.debuffs.join(" + ")}</div>`;
    }).join("");
}

function copyResult() {
    if (!lastResultText) return;
    navigator.clipboard.writeText(lastResultText).then(() => {
        const btn = document.getElementById("copy-btn");
        btn.innerText = "✅ Скопировано!";
        setTimeout(() => { btn.innerText = "📋 Скопировать для Дискорда"; }, 2500);
    });
}

window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get("room");
    if (roomParam) {
        const openRoom = () => {
            if (typeof initOnlineScreenHTML === "function") initOnlineScreenHTML();
            const inp = document.getElementById("lobby-code-input");
            if (inp) inp.value = roomParam;
            showScreen("online-screen");
        };
        setTimeout(() => {
            requireGoogleAuthForPlay(openRoom);
        }, 600);
    }
});
// === ГЕНЕРАТОР PNG-КАРТОЧКИ РЕЗУЛЬТАТА ===
(function initCardShareObserver() {
    const copyBtn = document.getElementById("copy-btn");
    const cardBtn = document.getElementById("share-card-btn");
    if (!copyBtn || !cardBtn) return;

    const syncVisibility = () => {
        if (copyBtn.classList.contains("hidden")) {
            cardBtn.classList.add("hidden");
        } else {
            cardBtn.classList.remove("hidden");
        }
    };

    const obs = new MutationObserver(syncVisibility);
    obs.observe(copyBtn, { attributes: true, attributeFilter: ["class"] });
    syncVisibility();
})();

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    const lines = [];
    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) {
            lines.push(line.trim());
            line = words[n] + " ";
        } else {
            line = testLine;
        }
    }
    lines.push(line.trim());
    lines.forEach((l, idx) => {
        ctx.fillText(l, x, y + idx * lineHeight);
    });
    return lines.length;
}

function downloadCurseCard() {
    const debuffEl = document.getElementById("debuff");
    const modeBadge = document.getElementById("current-mode-badge");
    const debuffText = debuffEl ? debuffEl.innerText.trim() : "Проклятие не найдено";
    const modeText = modeBadge ? modeBadge.innerText.trim() : "DOTA CURSE";

    const getCenterItem = (winId, trackId) => {
        const win = document.getElementById(winId);
        const track = document.getElementById(trackId);
        if (!win || !track) return null;
        const winRect = win.getBoundingClientRect();
        const centerX = winRect.left + winRect.width / 2;
        let closest = null;
        let minDist = Infinity;
        Array.from(track.children).forEach(el => {
            const r = el.getBoundingClientRect();
            const d = Math.abs((r.left + r.width / 2) - centerX);
            if (d < minDist) {
                minDist = d;
                closest = el;
            }
        });
        return closest;
    };

    const heroCard = getCenterItem("win-hero", "track-hero");
    const laneCard = getCenterItem("win-lane", "track-lane");

    const heroName = heroCard ? heroCard.innerText.trim() : "Случайный герой";
    const laneName = laneCard ? laneCard.innerText.trim() : "Любая роль";
    const heroImgEl = heroCard ? heroCard.querySelector("img") : null;

    const canvas = document.createElement("canvas");
    canvas.width = 860;
    canvas.height = 460;
    const ctx = canvas.getContext("2d");

    const bgGrad = ctx.createLinearGradient(0, 0, 860, 460);
    bgGrad.addColorStop(0, "#090d16");
    bgGrad.addColorStop(0.5, "#111827");
    bgGrad.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 860, 460);

    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 832, 432);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("DOTA 2 CHALLENGE ROULETTE • " + modeText.toUpperCase(), 38, 48);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 32px sans-serif";
    ctx.fillText("☠️ DOTA CURSE", 38, 86);

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(38, 110, 784, 118);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 110, 784, 118);

    let textOffsetX = 62;
    if (heroImgEl && heroImgEl.complete && heroImgEl.naturalWidth > 0) {
        try {
            ctx.drawImage(heroImgEl, 54, 124, 156, 90);
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2;
            ctx.strokeRect(54, 124, 156, 90);
            textOffsetX = 230;
        } catch (e) {}
    }

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("ВЫПАВШИЙ ГЕРОЙ И ПОЗИЦИЯ", textOffsetX, 142);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(heroName, textOffsetX, 176);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(laneName, textOffsetX, 208);

    ctx.fillStyle = "rgba(127, 29, 29, 0.28)";
    ctx.fillRect(38, 246, 784, 152);
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2;
    ctx.strokeRect(38, 246, 784, 152);

    ctx.fillStyle = "#fda4af";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("🔥 ПРОКЛЯТИЕ НА КАТКУ", 58, 274);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px sans-serif";
    wrapCanvasText(ctx, debuffText, 58, 308, 744, 30);

    ctx.fillStyle = "#64748b";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("Испытай свою удачу перед каткой • DOTA CURSE", 38, 428);

    const link = document.createElement("a");
    link.download = `dota-curse-${heroName.toLowerCase().replace(/[^a-z0-9]/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
}

// === ПЕРЕКЛЮЧЕНИЕ ТЕМ ОФОРМЛЕНИЯ ===
const SITE_THEMES = [
    {
        id: "cyberpunk",
        name: "Киберпанк",
        bg: "#090d16",
        cardBg: "rgba(15, 23, 42, 0.85)",
        accent: "#ec4899",
        accent2: "#38bdf8",
        btnGrad: "linear-gradient(135deg, #ec4899, #8b5cf6)",
        glow: "rgba(236, 72, 153, 0.35)"
    },
    {
        id: "crimson",
        name: "Кровавая Луна",
        bg: "#120608",
        cardBg: "rgba(28, 10, 14, 0.88)",
        accent: "#ef4444",
        accent2: "#f59e0b",
        btnGrad: "linear-gradient(135deg, #ef4444, #991b1b)",
        glow: "rgba(239, 68, 68, 0.4)"
    },
    {
        id: "dire",
        name: "Тьма (Dire)",
        bg: "#05110c",
        cardBg: "rgba(9, 26, 19, 0.88)",
        accent: "#10b981",
        accent2: "#34d399",
        btnGrad: "linear-gradient(135deg, #10b981, #047857)",
        glow: "rgba(16, 185, 129, 0.38)"
    },
    {
        id: "radiant",
        name: "Свет (Radiant)",
        bg: "#0b1426",
        cardBg: "rgba(15, 28, 52, 0.88)",
        accent: "#eab308",
        accent2: "#38bdf8",
        btnGrad: "linear-gradient(135deg, #eab308, #d97706)",
        glow: "rgba(234, 179, 8, 0.38)"
    }
];

function applySiteTheme(themeId) {
    const t = SITE_THEMES.find(item => item.id === themeId) || SITE_THEMES[0];

    let styleTag = document.getElementById("dynamic-theme-overrides");
    if (!styleTag) {
        styleTag = document.createElement("style");
        styleTag.id = "dynamic-theme-overrides";
        document.head.appendChild(styleTag);
    }

    styleTag.innerHTML = `
        body { background-color: ${t.bg} !important; }
        .bg-glow-1 { background: radial-gradient(circle, ${t.glow} 0%, transparent 70%) !important; }
        .bg-glow-2 { background: radial-gradient(circle, ${t.accent2}33 0%, transparent 70%) !important; }
        .hub-card, .slot-card, .leaderboard-box, .settings-panel, .mode-btn {
            background: ${t.cardBg} !important;
            border-color: ${t.accent}55 !important;
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5), inset 0 0 15px ${t.accent}15 !important;
        }
        .mode-btn:hover {
            border-color: ${t.accent} !important;
            box-shadow: 0 0 22px ${t.glow} !important;
        }
        .btn, .start-fancy-btn {
            background: ${t.btnGrad} !important;
            box-shadow: 0 0 22px ${t.glow} !important;
        }
        .mode-badge, .start-tag, .role-pill.active {
            border-color: ${t.accent} !important;
            color: ${t.accent2} !important;
        }
        .role-pill.active {
            background: ${t.accent}33 !important;
            color: #ffffff !important;
        }
    `;

    const btn = document.getElementById("theme-toggle");
    if (btn) btn.innerText = `🎨 Тема: ${t.name}`;
    localStorage.setItem("dotaCurseTheme", t.id);
}

window.cycleTheme = function () {
    if (typeof playTick === "function") playTick();
    const currentId = localStorage.getItem("dotaCurseTheme") || "cyberpunk";
    const idx = SITE_THEMES.findIndex(t => t.id === currentId);
    const next = SITE_THEMES[(idx + 1) % SITE_THEMES.length];
    applySiteTheme(next.id);
};

applySiteTheme(localStorage.getItem("dotaCurseTheme") || "cyberpunk");

// === ВЗАИМОИСКЛЮЧЕНИЕ: ДВОЙНОЕ ПРОКЛЯТИЕ И ПРОКЛЯТИЕ ДНЯ ===
(function initMutuallyExclusiveCurses() {
    const hcToggle = document.getElementById("hardcore-toggle");
    const dailyToggle = document.getElementById("daily-curse-toggle");
    if (!hcToggle || !dailyToggle) return;

    hcToggle.addEventListener("change", () => {
        if (hcToggle.checked && dailyToggle.checked) {
            dailyToggle.checked = false;
        }
    });

    dailyToggle.addEventListener("change", () => {
        if (dailyToggle.checked && hcToggle.checked) {
            hcToggle.checked = false;
        }
    });
})();
