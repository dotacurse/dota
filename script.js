const SITE_SECRET_PASS = "12780";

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
    ["start-screen", "mode-screen", "type-screen", "party-mode-screen", "game-screen", "party-screen", "online-screen"].forEach(id => {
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

function goToModes() {
    initAudio();
    playSlotWin();
    showScreen("mode-screen");
}

function selectMode(mode) {
    playSlotWin();
    selectedMode = mode;
    const badge = document.getElementById("type-mode-badge");
    if (badge) badge.innerText = mode;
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

function selectPlayType(type) {
    playSlotWin();
    if (type === "solo") {
        document.getElementById("current-mode-badge").innerText = `${selectedMode} • Соло`;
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
        ["card-hero", "card-lane", "card-debuff"].forEach(id => document.getElementById(id).classList.remove("winner", "lucky", "cursed-x2"));
        showScreen("game-screen");
        renderHistory();
    } else {
        document.getElementById("pm-mode-badge").innerText = `${selectedMode} • Пати`;
        showScreen("party-mode-screen");
    }
}

function selectPartyFormat(format) {
    playTick();
    if (format === "offline") {
        const badge = document.getElementById("party-mode-badge");
        const copyBtn = document.getElementById("party-copy-btn");
        const teamBox = document.getElementById("team-challenge-box");
        if (badge) badge.innerText = `${selectedMode} • Офлайн`;
        if (copyBtn) copyBtn.classList.add("hidden");
        if (teamBox) teamBox.classList.add("hidden");
        if (typeof renderPartyInputs === "function") renderPartyInputs();
        showScreen("party-screen");
    } else {
        if (typeof initOnlineScreenHTML === "function") initOnlineScreenHTML();
        const badge = document.getElementById("online-mode-badge");
        if (badge) badge.innerText = `${selectedMode} • Онлайн`;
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
    if (typeof recordSpinStat === "function") {
        recordSpinStat();
    }
    const history = JSON.parse(localStorage.getItem("dotaCurseHistory") || "[]");
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    history.unshift({ time, mode: selectedMode, hero: heroName, lane: laneName, debuffs: debuffList });
    if (history.length > 5) history.pop();
    localStorage.setItem("dotaCurseHistory", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem("dotaCurseHistory") || "[]");
    const box = document.getElementById("history-box");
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
