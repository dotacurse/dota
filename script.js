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

function goToCategory() {
    initAudio();
    playSlotWin();
    showScreen("category-screen");
}

function backToCategory() {
    showScreen("category-screen");
}

function selectGameCategory(cat) {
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
        if (typeof initOnlineScreenHTML === "function") initOnlineScreenHTML();
        const inp = document.getElementById("lobby-code-input");
        if (inp) inp.value = roomParam;
        showScreen("online-screen");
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
    { id: "cyberpunk", name: "Киберпанк", bodyClass: "", glow1: "rgba(236, 72, 153, 0.18)", glow2: "rgba(56, 189, 248, 0.16)", bg: "#090d16" },
    { id: "crimson",   name: "Кровавая Луна", bodyClass: "theme-crimson", glow1: "rgba(220, 38, 38, 0.24)", glow2: "rgba(245, 158, 11, 0.14)", bg: "#12070a" },
    { id: "dire",      name: "Тьма (Dire)", bodyClass: "theme-dire", glow1: "rgba(16, 185, 129, 0.18)", glow2: "rgba(239, 68, 68, 0.15)", bg: "#06110d" },
    { id: "radiant",   name: "Свет (Radiant)", bodyClass: "theme-radiant", glow1: "rgba(250, 204, 21, 0.20)", glow2: "rgba(56, 189, 248, 0.18)", bg: "#0c1322" }
];

function applySiteTheme(themeId) {
    const theme = SITE_THEMES.find(t => t.id === themeId) || SITE_THEMES[0];
    document.body.classList.remove("theme-crimson", "theme-dire", "theme-radiant");
    if (theme.bodyClass) document.body.classList.add(theme.bodyClass);

    document.body.style.backgroundColor = theme.bg;
    const g1 = document.querySelector(".bg-glow-1");
    const g2 = document.querySelector(".bg-glow-2");
    if (g1) g1.style.background = `radial-gradient(circle, ${theme.glow1} 0%, transparent 70%)`;
    if (g2) g2.style.background = `radial-gradient(circle, ${theme.glow2} 0%, transparent 70%)`;

    const btn = document.getElementById("theme-toggle");
    if (btn) btn.innerText = `🎨 Тема: ${theme.name}`;
    localStorage.setItem("dotaCurseTheme", theme.id);
}

window.cycleTheme = function () {
    if (typeof playTick === "function") playTick();
    const currentId = localStorage.getItem("dotaCurseTheme") || "cyberpunk";
    const idx = SITE_THEMES.findIndex(t => t.id === currentId);
    const next = SITE_THEMES[(idx + 1) % SITE_THEMES.length];
    applySiteTheme(next.id);
};

applySiteTheme(localStorage.getItem("dotaCurseTheme") || "cyberpunk");
