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
const SITE_SECRET_PASS = "34671";

function initSiteLock() {
    const overlay = document.getElementById("site-lock-overlay");
    if (!overlay) return;
    if (localStorage.getItem("dotaCurseUnlocked") === SITE_SECRET_PASS) {
        overlay.remove();
    }
}

function checkSiteLock() {
    const inp = document.getElementById("site-lock-input");
    const err = document.getElementById("site-lock-err");
    if (!inp) return;
    if (inp.value === SITE_SECRET_PASS) {
        localStorage.setItem("dotaCurseUnlocked", SITE_SECRET_PASS);
        const overlay = document.getElementById("site-lock-overlay");
        if (overlay) overlay.remove();
    } else if (err) {
        err.style.display = "block";
    }
}

initSiteLock();
