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

function getDebuffPoolForLane(laneObj, isRankedMode) {
    const ranked = isRankedMode !== undefined ? isRankedMode : (typeof selectedCategory !== "undefined" && selectedCategory === "ranked");
    const cPool = ranked && typeof rankedCoreDebuffs !== "undefined" ? rankedCoreDebuffs : coreDebuffs;
    const sPool = ranked && typeof rankedSupportDebuffs !== "undefined" ? rankedSupportDebuffs : supportDebuffs;
    const mPool = ranked && typeof rankedCommonDebuffs !== "undefined" ? rankedCommonDebuffs : commonDebuffs;

    if (!laneObj) return mPool;
    return laneObj.type === "core" ? [...cPool, ...mPool] : [...sPool, ...mPool];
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
    const dailyChk = document.getElementById("daily-curse-toggle");
    const useDaily = dailyChk && dailyChk.checked && !dailyChk.disabled;
    const isRanked = (typeof selectedCategory !== "undefined" && selectedCategory === "ranked");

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
    const chosenDebuffs = pickFinalDebuffs(getDebuffPoolForLane(chosenLane, isRanked), isHardcore);

    let dailyText = null;
    if (useDaily && typeof getTodayDailyCurse === "function") {
        const dObj = getTodayDailyCurse();
        dailyText = dObj.text;
        localStorage.setItem("dotaCurseDailyUsedDate", dObj.dateKey);
        if (typeof updateDailyCurseCheckboxState === "function") updateDailyCurseCheckboxState();
    }

    const tasks = [];
    if (withHero) tasks.push(animateRoulette("win-hero", "track-hero", heroes, chosenHero, true, 3200, true).then(() => document.getElementById("card-hero").classList.add("winner")));
    if (withLane) tasks.push(animateRoulette("win-lane", "track-lane", lanes, chosenLane, false, withHero ? 4200 : 3200, !withHero).then(() => document.getElementById("card-lane").classList.add("winner")));
    await Promise.all(tasks);

    setTimeout(() => {
        let htmlDebuff = chosenDebuffs.join(" <br><span style='color:#ff4b2b;font-size:15px;'>+</span><br> ");
        if (dailyText) {
            htmlDebuff += `<br><div style="margin-top:8px;padding:6px 10px;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.4);border-radius:8px;font-size:13px;color:#fde047;">⚡ ПРОКЛЯТИЕ ДНЯ (x2 MMR): ${dailyText}</div>`;
        }
        debuffEl.innerHTML = htmlDebuff;
        document.getElementById("card-debuff").classList.add("winner");
        playFinalFanfare();

        window.isSpinning = false;
        btn.disabled = false;
        btn.innerText = "КРУТИТЬ СНОВА";
        copyBtn.classList.remove("hidden");
        riskBtn.classList.remove("hidden");

        pendingSpinData = {
            category: isRanked ? "ranked" : "normal",
            mode: selectedMode,
            hero: chosenHero ? chosenHero.name : null,
            heroSlug: chosenHero ? extractHeroSlug(chosenHero) : null,
            lane: chosenLane.name,
            laneType: chosenLane.type,
            debuffs: chosenDebuffs,
            isDouble: isHardcore,
            isTeam: false,
            isDaily: !!dailyText,
            dailyText: dailyText
        };
        if (contractActions) contractActions.classList.remove("hidden");

        if (typeof currentRollState !== "undefined") {
            currentRollState = { mode: selectedMode, hero: chosenHero, lane: chosenLane, debuffs: chosenDebuffs, risked: false };
        }
        const heroPart = chosenHero ? `Герой: ${chosenHero.name} | ` : "";
        const dailyPart = dailyText ? `\n⚡ Проклятие дня (x2): ${dailyText}` : "";
        lastResultText = `☠️ DOTA CURSE (${isRanked ? "🏆 Рейтинг • " : ""}${selectedMode})\n${heroPart}Роль: ${chosenLane.name}\nПроклятие: ${chosenDebuffs.join(" + ")}${dailyPart}`;
        saveToHistory(chosenHero ? chosenHero.name : null, chosenLane.name, chosenDebuffs);
    }, 550);
}

function acceptContract() {
    if (!pendingSpinData) return;
    playSlotWin();
    const contractWithTime = {
        ...pendingSpinData,
        acceptedAt: Math.floor(Date.now() / 1000) - 60
    };
    localStorage.setItem("dotaCurseActiveContract", JSON.stringify(contractWithTime));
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
        const isRanked = c.category === "ranked";
        const catTag = isRanked ? `<span style="color:#fbbf24;font-weight:800;">[🏆 РЕЙТИНГ]</span> ` : "";
        const heroTxt = c.hero ? `Герой: <b>${c.hero}</b> • ` : "";
        const dailyBadge = (isRanked && c.isDaily) ? `<br><span style="color:#fde047;">⚡ Проклятие дня x2 активно!</span>` : "";

        box.innerHTML = `
            <div style="color: #fbbf24; font-weight: 800; font-size: 14px; margin-bottom: 6px;">⚔️ КОНТРАКТ ПРИНЯТ! Сыграй катку на привязанном Steam:</div>
            <div id="active-contract-info" style="color: #e2e8f0; font-size: 13px; margin-bottom: 12px;">${catTag}${heroTxt}Роль: <b>${c.lane}</b><br>💀 ${c.debuffs.join(" + ")}${dailyBadge}</div>
            <div style="display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;">
                <button class="btn" id="contract-verify-btn" style="margin: 0; padding: 11px 22px; font-size: 14px;" onclick="submitContractMatch()">🔄 Проверить последнюю игру</button>
            </div>
            <div id="contract-status-msg" style="font-size: 12px; margin-top: 8px;"></div>
            <button onclick="skipContract()" style="background: transparent; border: none; color: #94a3b8; text-decoration: underline; font-size: 12px; margin-top: 8px; cursor: pointer;">Сдаться и скипнуть контракт (+1 скип)</button>
        `;
    }
}

function calcRolePerformanceScore(player, laneType, isWin) {
    const kills = player.kills || 0;
    const deaths = Math.max(1, player.deaths || 1);
    const assists = player.assists || 0;

    const weightedKda = laneType === "support"
        ? (kills * 0.8 + assists * 1.35) / deaths
        : (kills * 1.3 + assists * 0.85) / deaths;

    const baseWinBonus = isWin ? 1.2 : 0;
    return Math.min(6.0, Math.max(0.5, weightedKda + baseWinBonus));
}


async function submitContractMatch() {
    const db = typeof getProfileDb === "function" ? getProfileDb() : window.firebaseDB;
    if (typeof currentUser === "undefined" || !currentUser || !db) {
        return alert("Сначала войди в Google-аккаунт в правом верхнем углу!");
    }

    const steamId = (localStorage.getItem("dotaCurseSteamId") || "").trim().replace(/\D/g, "");
    if (!steamId) {
        return alert("Открой профиль в правом верхнем углу, привяжи свой Steam (ссылку на профиль/Dotabuff или ID32) и нажми «Сохранить»!");
    }

    const rawContract = localStorage.getItem("dotaCurseActiveContract");
    const contract = rawContract ? JSON.parse(rawContract) : null;
    if (!contract) return;

    const btn = document.getElementById("contract-verify-btn");
    const statusEl = document.getElementById("contract-status-msg");
    btn.disabled = true;
    statusEl.style.color = "#38bdf8";
    statusEl.innerText = "⏳ Сканируем последние матчи твоего Steam...";

    try {
        const host = "api." + "opendota.com";
        const recentRes = await fetch(`https://${host}/api/players/${steamId}/recentMatches`);
        if (!recentRes.ok) throw new Error("Не удалось загрузить историю матчей (открой общедоступную историю матчей в настройках Доты).");
        const recentMatches = await recentRes.json();

        if (!Array.isArray(recentMatches) || recentMatches.length === 0) {
            throw new Error("Не найдено свежих матчей на этом аккаунте Steam.");
        }

        const minStartTime = contract.acceptedAt || 0;
        const freshMatch = recentMatches.find(m => (m.start_time || 0) >= minStartTime);
        if (!freshMatch) {
            throw new Error("Свежая игра после принятия контракта пока не появилась в истории Dota 2 (подожди 1–2 минуты после конца катки).");
        }

        const matchId = `${freshMatch.match_id}_${currentUser.uid}`;

        const usedSnap = await db.ref("usedMatches/" + matchId).once("value");
        if (usedSnap.exists()) throw new Error("Последний матч уже был засчитан ранее!");

        let wrongHero = false;
        let playedHeroName = "";
        if (contract.heroSlug) {
            const heroesRes = await fetch(`https://${host}/api/heroes`);
            if (heroesRes.ok) {
                const allHeroes = await heroesRes.json();
                const playedHero = allHeroes.find(h => h.id === freshMatch.hero_id);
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
        const isRanked = contract.category === "ranked";

        if (wrongHero) {
            await db.ref("usedMatches/" + matchId).set({ uid: currentUser.uid, skipped: true, at: Date.now() });
            const penaltyMmr = (isRanked && d.isCalibrated) ? Math.max(0, (d.mmr || 0) - 25) : (d.mmr || 0);
            await userRef.update({
                nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Игрок",
                steamId: steamId,
                skips: (d.skips || 0) + 1,
                mmr: penaltyMmr
            });

            playTick();
            localStorage.removeItem("dotaCurseActiveContract");
            pendingSpinData = null;
            statusEl.style.color = "#fbbf24";
            statusEl.innerText = `⚠️ В последнем матче ты пикнул ${playedHeroName} вместо ${contract.hero}! Засчитан СКИП (+1 к скипам).`;
            setTimeout(() => { renderActiveContractState(); }, 3200);
            return;
        }

        const isRadiant = freshMatch.player_slot < 128;
        const isWin = (isRadiant && freshMatch.radiant_win) || (!isRadiant && !freshMatch.radiant_win);

        await db.ref("usedMatches/" + matchId).set({ uid: currentUser.uid, win: isWin, ranked: isRanked, at: Date.now() });

        const updates = {
            nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Игрок",
            steamId: steamId,
            games: (d.games || 0) + 1,
            wins: (d.wins || 0) + (isWin ? 1 : 0),
            losses: (d.losses || 0) + (isWin ? 0 : 1)
        };

        let resultMsg = isWin ? "✅ Победа в последнем матче засчитана! (+1 к играм)" : "💀 Поражение в последнем матче засчитано! (+1 к играм)";

        if (isRanked) {
            const calGames = d.calGames || 0;
            const isCalibrated = d.isCalibrated || false;

            if (!isCalibrated && calGames < 10) {
                const perf = calcRolePerformanceScore(freshMatch, contract.laneType || "core", isWin);
                const newCalGames = calGames + 1;
                const newCalScore = (d.calScore || 0) + perf;
                updates.calGames = newCalGames;
                updates.calScore = newCalScore;

                if (newCalGames >= 10) {
                    const avgPerf = newCalScore / 10;
                    const startMmr = Math.round(600 + avgPerf * 480);
                    updates.isCalibrated = true;
                    updates.mmr = startMmr;
                    const rankObj = typeof getRankByMMR === "function" ? getRankByMMR(startMmr) : { icon: "🏆", name: "Калиброван" };
                    resultMsg = `🎉 КАЛИБРОВКА ЗАВЕРШЕНА! Твой рейтинг: ${startMmr} MMR (${rankObj.icon} ${rankObj.name})!`;
                } else {
                    resultMsg = `🏆 Калибровка: ${newCalGames} из 10 игр сыграно (KDA: ${freshMatch.kills}/${freshMatch.deaths}/${freshMatch.assists})!`;
                }
            } else {
                let delta = isWin ? 40 : -25;
                if (contract.isDouble) delta += isWin ? 10 : -5;
                if (contract.isTeam) delta += isWin ? 15 : -10;
                if (contract.isDaily) delta *= 2;

                const newMmr = Math.max(0, (d.mmr || 1000) + delta);
                updates.isCalibrated = true;
                updates.mmr = newMmr;
                const sign = delta >= 0 ? `+${delta}` : `${delta}`;
                resultMsg = `${isWin ? "✅ Победа" : "💀 Поражение"} в рейтинге: ${sign} MMR (Текущий: ${newMmr} MMR)`;
            }
        }

        await userRef.update(updates);

        playFinalFanfare();
        localStorage.removeItem("dotaCurseActiveContract");
        pendingSpinData = null;

        statusEl.style.color = isWin ? "#4ade80" : "#f87171";
        statusEl.innerText = resultMsg;
        setTimeout(() => { renderActiveContractState(); }, 2800);
    } catch (e) {
        statusEl.style.color = "#f87171";
        statusEl.innerText = "❌ " + e.message;
    } finally {
        btn.disabled = false;
    }
}
