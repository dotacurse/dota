let pendingSpinData = null;

function extractHeroSlug(heroObj) {
    if (!heroObj || !heroObj.img) return null;
    const match = heroObj.img.match(/\/([^\/]+)\.(png|jpg|webp)$/i);
    return match ? match[1].toLowerCase() : null;
}

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function getDebuffPoolForLane(laneObj) {
    if (!laneObj) return commonDebuffs;
    return laneObj.type === "core" ? [...coreDebuffs, ...commonDebuffs] : [...supportDebuffs, ...commonDebuffs];
}

function pickFinalDebuffs(pool, isHardcore) {
    const count = isHardcore ? 2 : 1;
    return shuffle(pool).slice(0, count);
}

function createCardElement(item, isHero) {
    const div = document.createElement("div");
    div.className = "roulette-item";
    div.innerHTML = isHero
        ? `<img src="${item.img}" alt="${item.name}"><span>${item.name}</span>`
        : `<div class="lane-icon">${item.icon}</div><span>${item.name}</span>`;
    return div;
}

function fillInitialTrack(trackId, list, isHero) {
    const track = document.getElementById(trackId);
    if (!track) return;
    track.style.transition = "none";
    track.style.transform = "translate3d(0, 0, 0)";
    track.innerHTML = "";
    for (let i = 0; i < 12; i++) track.appendChild(createCardElement(getRandom(list), isHero));
}

function trackTicks(track, duration) {
    let lastIndex = -1;
    const startTime = performance.now();
    function step(now) {
        if (now - startTime > duration + 100) return;
        const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
        const currentIndex = Math.floor(Math.abs(matrix.m41) / 140);
        if (currentIndex !== lastIndex) {
            lastIndex = currentIndex;
            playTick();
        }
        requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function animateRoulette(windowId, trackId, list, winnerItem, isHero, duration, withSound) {
    return new Promise(resolve => {
        const winBox = document.getElementById(windowId);
        const track = document.getElementById(trackId);
        const winIndex = 58;
        track.style.transition = "none";
        track.style.transform = "translate3d(0, 0, 0)";
        track.innerHTML = "";

        let winnerEl = null;
        for (let i = 0; i < winIndex + 8; i++) {
            const item = (i === winIndex) ? winnerItem : getRandom(list);
            const el = createCardElement(item, isHero);
            if (i === winIndex) winnerEl = el;
            track.appendChild(el);
        }

        const centerOffset = (winBox.offsetWidth / 2) - 65 - 10;
        const targetX = -(winIndex * 140 - centerOffset + (Math.floor(Math.random() * 26) - 13));
        void track.offsetWidth;
        track.style.transition = `transform ${duration}ms cubic-bezier(0.08, 0.9, 0.2, 1)`;
        track.style.transform = `translate3d(${targetX}px, 0, 0)`;
        if (withSound) trackTicks(track, duration);

        setTimeout(() => {
            winnerEl.classList.add("item-win");
            playSlotWin();
            resolve();
        }, duration + 60);
    });
}
async function spin() {
    if (localStorage.getItem("dotaCurseActiveContract")) {
        renderActiveContractState();
        return;
    }

    initAudio();
    window.isSpinning = true;
    const btn = document.getElementById("spin-btn");
    const debuffEl = document.getElementById("debuff");
    const copyBtn = document.getElementById("copy-btn");
    const riskBtn = document.getElementById("risk-btn");
    const contractActions = document.getElementById("contract-actions");
    const isHardcore = document.getElementById("hardcore-toggle").checked;
    const withHero = needsHero();
    const withLane = (fixedRole === "random");

    btn.disabled = true;
    btn.innerText = "КРУТИМ...";
    copyBtn.classList.add("hidden");
    riskBtn.classList.add("hidden");
    if (contractActions) contractActions.classList.add("hidden");
    debuffEl.innerText = "Подбираем проклятие...";
    ["card-hero", "card-lane", "card-debuff"].forEach(id => document.getElementById(id).classList.remove("winner", "lucky", "cursed-x2"));

    const chosenHero = withHero ? getRandom(heroes) : null;
    const chosenLane = withLane ? getRandom(lanes) : lanes.find(l => l.name === fixedRole);
    const chosenDebuffs = pickFinalDebuffs(getDebuffPoolForLane(chosenLane), isHardcore);

    const tasks = [];
    if (withHero) tasks.push(animateRoulette("win-hero", "track-hero", heroes, chosenHero, true, 3200, true).then(() => document.getElementById("card-hero").classList.add("winner")));
    if (withLane) tasks.push(animateRoulette("win-lane", "track-lane", lanes, chosenLane, false, withHero ? 4200 : 3200, !withHero).then(() => document.getElementById("card-lane").classList.add("winner")));
    await Promise.all(tasks);

    setTimeout(() => {
        debuffEl.innerHTML = chosenDebuffs.join(" <br><span style='color:#ff4b2b;font-size:15px;'>+</span><br> ");
        document.getElementById("card-debuff").classList.add("winner");
        playFinalFanfare();

        window.isSpinning = false;
        btn.disabled = false;
        btn.innerText = "КРУТИТЬ СНОВА";
        copyBtn.classList.remove("hidden");
        riskBtn.classList.remove("hidden");

        pendingSpinData = {
            mode: selectedMode,
            hero: chosenHero ? chosenHero.name : null,
            heroSlug: chosenHero ? extractHeroSlug(chosenHero) : null,
            lane: chosenLane.name,
            debuffs: chosenDebuffs
        };
        if (contractActions) contractActions.classList.remove("hidden");

        if (typeof currentRollState !== "undefined") {
            currentRollState = { mode: selectedMode, hero: chosenHero, lane: chosenLane, debuffs: chosenDebuffs, risked: false };
        }
        const heroPart = chosenHero ? `Герой: ${chosenHero.name} | ` : "";
        lastResultText = `☠️ DOTA CURSE (${selectedMode})\n${heroPart}Роль: ${chosenLane.name}\nПроклятие: ${chosenDebuffs.join(" + ")}`;
        saveToHistory(chosenHero ? chosenHero.name : null, chosenLane.name, chosenDebuffs);
    }, 550);
}

function acceptContract() {
    if (!pendingSpinData) return;
    playSlotWin();
    localStorage.setItem("dotaCurseActiveContract", JSON.stringify(pendingSpinData));
    renderActiveContractState();
}

async function skipContract() {
    playTick();
    localStorage.removeItem("dotaCurseActiveContract");
    pendingSpinData = null;

    document.getElementById("contract-actions").classList.add("hidden");
    document.getElementById("active-contract-box").classList.add("hidden");
    document.getElementById("risk-btn").classList.add("hidden");
    document.getElementById("copy-btn").classList.add("hidden");
    document.getElementById("spin-btn").classList.remove("hidden");
    document.getElementById("spin-btn").innerText = "КРУТИТЬ СНОВА";
    document.getElementById("debuff").innerText = "⏭️ Контракт скипнут (+1 к скипам)";

    const db = typeof getProfileDb === "function" ? getProfileDb() : window.firebaseDB;
    if (typeof currentUser !== "undefined" && currentUser && db) {
        const userRef = db.ref("users/" + currentUser.uid);
        const snap = await userRef.once("value");
        const d = snap.val() || {};
        await userRef.update({
            nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Игрок",
            skips: (d.skips || 0) + 1
        });
    }
}

function renderActiveContractState() {
    const raw = localStorage.getItem("dotaCurseActiveContract");
    const box = document.getElementById("active-contract-box");
    const actions = document.getElementById("contract-actions");
    const spinBtn = document.getElementById("spin-btn");
    const riskBtn = document.getElementById("risk-btn");

    if (!raw) {
        if (box) box.classList.add("hidden");
        if (spinBtn) spinBtn.classList.remove("hidden");
        return;
    }

    const c = JSON.parse(raw);
    if (actions) actions.classList.add("hidden");
    if (spinBtn) spinBtn.classList.add("hidden");
    if (riskBtn) riskBtn.classList.add("hidden");

    if (box) {
        box.classList.remove("hidden");
        const heroTxt = c.hero ? `Герой: <b>${c.hero}</b> • ` : "";
        document.getElementById("active-contract-info").innerHTML = `${heroTxt}Роль: <b>${c.lane}</b><br>💀 ${c.debuffs.join(" + ")}`;
    }
}
async function submitContractMatch() {
    const db = typeof getProfileDb === "function" ? getProfileDb() : window.firebaseDB;
    if (typeof currentUser === "undefined" || !currentUser || !db) {
        return alert("Сначала войди в Google-аккаунт в правом верхнем углу!");
    }

    const steamId = (localStorage.getItem("dotaCurseSteamId") || "").trim().replace(/\D/g, "");
    if (!steamId) {
        return alert("Открой профиль в правом верхнем углу, впиши свой Steam ID32 и нажми «Сохранить профиль»!");
    }

    const matchId = document.getElementById("contract-match-input").value.trim().replace(/\D/g, "");
    if (matchId.length < 8) return alert("Введи корректный Match ID (обычно 10 цифр)!");

    const rawContract = localStorage.getItem("dotaCurseActiveContract");
    const contract = rawContract ? JSON.parse(rawContract) : null;

    const btn = document.getElementById("contract-verify-btn");
    const statusEl = document.getElementById("contract-status-msg");
    btn.disabled = true;
    statusEl.style.color = "#38bdf8";
    statusEl.innerText = "⏳ Проверяем матч и героя через серверы Dota 2...";

    try {
        const usedSnap = await db.ref("usedMatches/" + matchId).once("value");
        if (usedSnap.exists()) throw new Error("Этот Match ID уже был сдан ранее!");

        const host = "api." + "opendota.com";
        const res = await fetch("https://" + host + "/api/matches/" + matchId);
        if (!res.ok) throw new Error("Матч не найден (проверь ID или открой историю матчей в настройках Доты).");
        const match = await res.json();

        const player = (match.players || []).find(p => String(p.account_id) === String(steamId));
        if (!player) throw new Error("Твой Steam ID не найден среди игроков этого матча!");

        let wrongHero = false;
        let playedHeroName = "";
        if (contract && contract.heroSlug) {
            const heroesRes = await fetch("https://" + host + "/api/heroes");
            if (heroesRes.ok) {
                const allHeroes = await heroesRes.json();
                const playedHero = allHeroes.find(h => h.id === player.hero_id);
                if (playedHero) {
                    playedHeroName = playedHero.localized_name;
                    const actualSlug = playedHero.name.replace("npc_dota_hero_", "").toLowerCase();
                    if (actualSlug !== contract.heroSlug) {
                        wrongHero = true;
                    }
                }
            }
        }

        const userRef = db.ref("users/" + currentUser.uid);
        const uSnap = await userRef.once("value");
        const d = uSnap.val() || {};

        if (wrongHero) {
            await db.ref("usedMatches/" + matchId).set({ uid: currentUser.uid, skipped: true, at: Date.now() });
            await userRef.update({
                nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Игрок",
                steamId: steamId,
                skips: (d.skips || 0) + 1
            });

            playTick();
            localStorage.removeItem("dotaCurseActiveContract");
            pendingSpinData = null;
            statusEl.style.color = "#fbbf24";
            statusEl.innerText = `⚠️ Ты пикнул ${playedHeroName} вместо ${contract.hero}! Засчитан СКИП (+1 к скипам).`;
            setTimeout(() => { renderActiveContractState(); }, 3000);
            return;
        }

        const isRadiant = player.player_slot < 128;
        const isWin = (isRadiant && match.radiant_win) || (!isRadiant && !match.radiant_win);

        await db.ref("usedMatches/" + matchId).set({ uid: currentUser.uid, win: isWin, at: Date.now() });
        await userRef.update({
            nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Игрок",
            steamId: steamId,
            games: (d.games || 0) + 1,
            wins: (d.wins || 0) + (isWin ? 1 : 0),
            losses: (d.losses || 0) + (isWin ? 0 : 1)
        });

        playFinalFanfare();
        localStorage.removeItem("dotaCurseActiveContract");
        pendingSpinData = null;

        statusEl.style.color = isWin ? "#4ade80" : "#f87171";
        statusEl.innerText = isWin ? "✅ Герой совпал, победа засчитана! (+1 к играм и победам)" : "💀 Герой совпал, поражение засчитано! (+1 к играм и лузам)";
        setTimeout(() => { renderActiveContractState(); }, 2500);
    } catch (e) {
        statusEl.style.color = "#f87171";
        statusEl.innerText = "❌ " + e.message;
    } finally {
        btn.disabled = false;
    }
}
