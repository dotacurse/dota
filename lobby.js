let currentRoomCode = null;
let currentPlayerId = null;
let isRoomHost = false;
let roomRef = null;
let lastLobbyResultText = "";
let lastHandledSpinId = 0;
let lastHandledLobbyTrollId = 0;
let lastHandledEmojiId = 0;
let myOnlineRollData = null;

function getLobbyDb() {
    if (window.firebaseDB) return window.firebaseDB;
    if (typeof firebase !== "undefined" && firebase.database) {
        window.firebaseDB = firebase.database();
        return window.firebaseDB;
    }
    return null;
}

function getLobbyPlayerName() {
    if (typeof getDisplayNick === "function") {
        const n = getDisplayNick();
        if (n && n !== "Игрок") return n;
    }
    const saved = localStorage.getItem("dotaCurseCustomNick");
    if (saved && saved.trim()) return saved.trim();
    return "Игрок #" + Math.floor(100 + Math.random() * 899);
}

function toggleLobbyPassInput() {
    const chk = document.getElementById("lobby-pass-toggle");
    const box = document.getElementById("lobby-pass-box");
    if (chk && box) box.classList.toggle("hidden", !chk.checked);
}

function initOnlineScreenHTML() {
    const screen = document.getElementById("online-screen");
    if (!screen) return;
    const isRanked = (typeof selectedCategory !== "undefined" && selectedCategory === "ranked");
    const prefix = isRanked ? "🏆 Рейтинг • " : "";

    let dailyHtml = "";
    if (typeof getTodayDailyCurse === "function") {
        const dObj = getTodayDailyCurse();
        const used = localStorage.getItem("dotaCurseDailyUsedDate") === dObj.dateKey;
        const dailyLabel = isRanked
            ? "⚡ Проклятие дня (Дабл-рейтинг x2 • 1 раз в день)"
            : "⚡ Проклятие дня (Доп. испытание • 1 раз в день)";
        dailyHtml = `
            <div style="margin-top:10px;padding:8px 10px;background:rgba(250,204,21,0.1);border:1px solid rgba(250,204,21,0.3);border-radius:10px;text-align:left;">
                <label class="hardcore-label" style="margin:0;color:#fde047;">
                    <input type="checkbox" id="online-daily-toggle" ${used ? "disabled" : ""}>
                    <span>${dailyLabel}</span>
                </label>
                <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">${used ? "⏳ Сегодня уже использовано." : "📜 Условие: " + dObj.text}</div>
            </div>
        `;
    }

    const hcLabel = isRanked ? "💀 Двойное проклятие (+10 / -5 MMR)" : "💀 Двойное проклятие (2 условия)";
    const teamLabel = isRanked ? "👑 Командный челлендж (+15 / -10 MMR)" : "👑 Командный челлендж на весь отряд";

    screen.innerHTML = `
        <div class="top-bar">
            <button class="back-btn" onclick="leaveLobby()">← Назад</button>
            <div class="mode-badge" id="online-mode-badge">${prefix}${selectedMode} • Онлайн</div>
            <button class="sound-btn" id="online-sound-toggle" onclick="toggleSound()">🔊 Звук</button>
        </div>

        <div id="lobby-setup-view">
            <h1 style="font-size: 26px;">Онлайн-лобби</h1>
            <p class="subtitle">Ник берётся из твоего профиля</p>
            <div class="settings-panel" style="display: flex; flex-direction: column; gap: 12px;">
                <div style="background: rgba(15, 23, 42, 0.55); padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.08);">
                    <label class="hardcore-label" style="margin: 0; justify-content: space-between; width: 100%;">
                        <span>🔒 Защитить комнату паролем</span>
                        <input type="checkbox" id="lobby-pass-toggle" onchange="toggleLobbyPassInput()">
                    </label>
                    <div id="lobby-pass-box" class="hidden" style="margin-top: 8px;">
                        <input type="text" id="lobby-create-pass" class="party-input" maxlength="20" placeholder="Придумай пароль для входа...">
                    </div>
                </div>

                <button class="btn" id="create-room-btn" style="width: 100%; margin: 0;" onclick="createOnlineRoom()">✨ Создать комнату</button>

                <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 12px; display: flex; flex-direction: column; gap: 8px;">
                    <div style="display: flex; gap: 8px;">
                        <input type="text" id="lobby-code-input" class="party-input" placeholder="Код комнаты (напр. X7K9)" style="text-transform: uppercase;">
                        <button class="copy-btn" style="margin: 0; white-space: nowrap;" onclick="joinOnlineRoom()">Войти</button>
                    </div>
                    <input type="text" id="lobby-join-pass" class="party-input" placeholder="Пароль (если комната с паролем)">
                </div>
            </div>
        </div>

        <div id="lobby-room-view" class="hidden">
            <div class="lobby-code-box">
                <div>
                    <div style="font-size: 11px; color: #94a3b8;">КОД КОМНАТЫ <span id="room-lock-badge"></span></div>
                    <div class="lobby-code-text" id="display-room-code">----</div>
                </div>
                <button class="copy-btn" id="copy-invite-btn" style="margin: 0;" onclick="copyInviteLink()">🔗 Ссылка-приглашение</button>
            </div>

            <div class="settings-panel">
                <div style="font-size: 12px; color: #94a3b8; margin-bottom: 8px; text-align: left;">Игроки в лобби (до 5 чел):</div>
                <div id="lobby-players-list" class="lobby-players-list"></div>

                <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
                    <span style="font-size: 11px; color: #94a3b8; font-weight: 700;">Реакция:</span>
                    <div style="display: flex; gap: 6px;">
                        <button onclick="sendLobbyEmoji('🔥')" style="background:rgba(30,41,59,0.85);border:1px solid #475569;border-radius:8px;padding:5px 9px;font-size:16px;cursor:pointer;">🔥</button>
                        <button onclick="sendLobbyEmoji('💀')" style="background:rgba(30,41,59,0.85);border:1px solid #475569;border-radius:8px;padding:5px 9px;font-size:16px;cursor:pointer;">💀</button>
                        <button onclick="sendLobbyEmoji('🤡')" style="background:rgba(30,41,59,0.85);border:1px solid #475569;border-radius:8px;padding:5px 9px;font-size:16px;cursor:pointer;">🤡</button>
                        <button onclick="sendLobbyEmoji('😱')" style="background:rgba(30,41,59,0.85);border:1px solid #475569;border-radius:8px;padding:5px 9px;font-size:16px;cursor:pointer;">😱</button>
                        <button onclick="sendLobbyEmoji('❤️')" style="background:rgba(30,41,59,0.85);border:1px solid #475569;border-radius:8px;padding:5px 9px;font-size:16px;cursor:pointer;">❤️</button>
                        <button onclick="sendLobbyEmoji('👑')" style="background:rgba(30,41,59,0.85);border:1px solid #475569;border-radius:8px;padding:5px 9px;font-size:16px;cursor:pointer;">👑</button>
                    </div>
                </div>

                ${dailyHtml}
                <div id="host-controls" class="party-toggles hidden" style="margin-top: 12px;">
                    <label class="hardcore-label"><input type="checkbox" id="online-hardcore-toggle"> ${hcLabel}</label>
                    <label class="hardcore-label" style="color: #c4b5fd;"><input type="checkbox" id="online-team-toggle"> ${teamLabel}</label>
                </div>
            </div>

            <div id="online-team-challenge" class="team-challenge-card hidden"></div>
            <div id="online-results" class="party-results"></div>

            <div id="online-contract-actions" class="hidden" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin: 12px 0;">
                <button class="btn" style="background: linear-gradient(135deg, #16a34a, #15803d); margin: 0;" onclick="acceptOnlineContract()">✅ ПРИНЯТЬ МОЙ ВЫЗОВ</button>
                <button class="risk-btn" style="border-color: #f87171; color: #fca5a5;" onclick="skipOnlineContract()">⏭️ СКИПНУТЬ (+1 скип)</button>
            </div>

            <div id="host-spin-wrap" class="hidden">
                <button class="btn" id="online-spin-btn" onclick="startOnlineSpin()">КРУТИТЬ НА ВСЕХ</button>
            </div>
            <div id="guest-wait-msg" style="color: #94a3b8; font-size: 14px; margin: 12px 0;">⏳ Ожидаем, когда хост запустит рулетку...</div>
            <div><button class="copy-btn hidden" id="online-copy-btn" onclick="copyOnlineResult()">📋 Скопировать результаты в Дискорд</button></div>
        </div>
    `;
}
function generateCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let res = "";
    for (let i = 0; i < 4; i++) res += chars[Math.floor(Math.random() * chars.length)];
    return res;
}

function sendLobbyEmoji(emoji) {
    if (!roomRef || !currentRoomCode) return;
    if (typeof playTick === "function") playTick();
    roomRef.child("lastEmoji").set({
        id: Date.now() + "_" + Math.floor(Math.random() * 999),
        emoji: emoji,
        from: getLobbyPlayerName(),
        at: Date.now()
    });
}

function showFloatingLobbyEmoji(emoji, fromName) {
    const el = document.createElement("div");
    const leftPos = 20 + Math.floor(Math.random() * 60);
    el.style.cssText = `position:fixed;bottom:90px;left:${leftPos}%;z-index:99992;pointer-events:none;display:flex;flex-direction:column;align-items:center;transform:translateY(20px) scale(0.7);opacity:0;transition:transform 1.8s cubic-bezier(0.16,1,0.3,1),opacity 1.8s ease;`;
    el.innerHTML = `
        <div style="font-size:42px;filter:drop-shadow(0 4px 12px rgba(0,0,0,0.7));">${emoji}</div>
        <div style="background:rgba(15,23,42,0.88);border:1px solid #38bdf8;color:#e0f2fe;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;margin-top:2px;">${fromName || "Игрок"}</div>
    `;
    document.body.appendChild(el);
    requestAnimationFrame(() => {
        el.style.transform = "translateY(-190px) scale(1.15)";
        el.style.opacity = "1";
    });
    setTimeout(() => {
        el.style.opacity = "0";
        setTimeout(() => el.remove(), 400);
    }, 1500);
}

function createOnlineRoom() {
    const db = getLobbyDb();
    if (!db) return alert("Firebase не загрузился — обнови страницу (Ctrl + F5).");

    const usePass = document.getElementById("lobby-pass-toggle").checked;
    const password = usePass ? document.getElementById("lobby-create-pass").value.trim() : "";
    if (usePass && !password) return alert("Введи пароль или выключи галочку защиты паролем!");

    const btn = document.getElementById("create-room-btn");
    if (btn) { btn.disabled = true; btn.innerText = "⏳ Создаём комнату..."; }

    const nick = getLobbyPlayerName();
    const code = generateCode();
    const isRanked = (typeof selectedCategory !== "undefined" && selectedCategory === "ranked");
    currentRoomCode = code;
    currentPlayerId = "p_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    isRoomHost = true;

    roomRef = db.ref("rooms/" + code);
    roomRef.set({
        category: isRanked ? "ranked" : "normal",
        mode: selectedMode,
        password: password,
        status: "waiting",
        spinId: 0,
        players: { [currentPlayerId]: { name: nick, isHost: true, joinedAt: Date.now() } }
    }).then(() => {
        if (btn) { btn.disabled = false; btn.innerText = "✨ Создать комнату"; }
        roomRef.child("players/" + currentPlayerId).onDisconnect().remove();
        enterRoomUI(code, password);
    }).catch(err => {
        if (btn) { btn.disabled = false; btn.innerText = "✨ Создать комнату"; }
        alert("Ошибка базы данных: " + err.message);
    });
}

function joinOnlineRoom() {
    const db = getLobbyDb();
    if (!db) return alert("Firebase не загрузился — обнови страницу (Ctrl + F5).");

    const code = document.getElementById("lobby-code-input").value.trim().toUpperCase();
    const enteredPass = document.getElementById("lobby-join-pass").value.trim();
    if (code.length < 4) return alert("Введи 4-значный код комнаты!");

    const nick = getLobbyPlayerName();
    const targetRef = db.ref("rooms/" + code);
    targetRef.once("value").then(snap => {
        if (!snap.exists()) return alert("Комната " + code + " не найдена!");
        const data = snap.val();
        if (data.password && data.password !== enteredPass) return alert("🔒 Неверный пароль от комнаты!");

        const players = data.players || {};
        if (Object.keys(players).length >= 5) return alert("В комнате уже максимум (5 игроков)!");

        currentRoomCode = code;
        currentPlayerId = "p_" + Date.now() + "_" + Math.floor(Math.random() * 999);
        isRoomHost = false;
        selectedMode = data.mode || "All Pick";
        if (typeof selectedCategory !== "undefined") selectedCategory = data.category || "normal";
        roomRef = targetRef;

        roomRef.child("players/" + currentPlayerId).set({ name: nick, isHost: false, joinedAt: Date.now() }).then(() => {
            roomRef.child("players/" + currentPlayerId).onDisconnect().remove();
            enterRoomUI(code, data.password || "");
        });
    }).catch(err => alert("Ошибка подключения: " + err.message));
}

function enterRoomUI(code, password) {
    playSlotWin();
    sessionStorage.setItem("dotaCurseActiveRoom", JSON.stringify({
        code: code,
        playerId: currentPlayerId,
        isHost: isRoomHost,
        mode: selectedMode,
        category: typeof selectedCategory !== "undefined" ? selectedCategory : "normal"
    }));

    const isRanked = (typeof selectedCategory !== "undefined" && selectedCategory === "ranked");
    const prefix = isRanked ? "🏆 Рейтинг • " : "";
    document.getElementById("lobby-setup-view").classList.add("hidden");
    document.getElementById("lobby-room-view").classList.remove("hidden");
    document.getElementById("display-room-code").innerText = code;
    document.getElementById("room-lock-badge").innerText = password ? "🔒 с паролем" : "🔓 открытая";
    document.getElementById("online-mode-badge").innerText = `${prefix}${selectedMode} • Комната ${code}`;

    if (isRoomHost) {
        document.getElementById("host-controls").classList.remove("hidden");
        document.getElementById("host-spin-wrap").classList.remove("hidden");
        document.getElementById("guest-wait-msg").classList.add("hidden");
    }

    roomRef.on("value", snap => {
        const data = snap.val();
        if (!data) return;

        const playersArr = Object.entries(data.players || {}).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
        document.getElementById("lobby-players-list").innerHTML = playersArr.map(([id, p]) => `
            <div class="lobby-player-chip">
                <span>👤 ${p.name}</span>
                ${p.isHost ? '<span class="host-tag">ХОСТ</span>' : '<span style="color:#4ade80;font-size:12px;">Готов</span>'}
            </div>
        `).join("");

        if (data.lastEmoji && data.lastEmoji.id && data.lastEmoji.id !== lastHandledEmojiId) {
            if (Date.now() - (data.lastEmoji.at || 0) < 10000) {
                lastHandledEmojiId = data.lastEmoji.id;
                showFloatingLobbyEmoji(data.lastEmoji.emoji, data.lastEmoji.from);
            }
        }

        if (data.status === "spinning" && data.spinId && data.spinId !== lastHandledSpinId) {
            lastHandledSpinId = data.spinId;
            runSyncedOnlineRoulette(data.results, data.teamRule, data.mode, data.category || "normal", !!data.isDouble);
        }

        if (data.trollSwap && data.trollSwap.id && data.trollSwap.id !== lastHandledLobbyTrollId) {
            lastHandledLobbyTrollId = data.trollSwap.id;
            renderSwappedOnlineCards(data.results, data.mode, data.teamRule, data.category || "normal");
            if (data.trollSwap.idx1 !== undefined && data.trollSwap.idx2 !== undefined) {
                triggerLobbySwapAnimation(data.trollSwap.idx1, data.trollSwap.idx2, data.trollSwap.by);
            }
        }
    });
}
function startOnlineSpin() {
    if (!isRoomHost || !roomRef) return;
    roomRef.once("value").then(snap => {
        const roomData = snap.val() || {};
        const isRanked = roomData.category === "ranked";
        const playersArr = Object.entries(roomData.players || {}).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
        const count = playersArr.length;
        const isHardcore = document.getElementById("online-hardcore-toggle").checked;
        const isTeam = document.getElementById("online-team-toggle").checked;
        const teamRule = isTeam ? getRandom(teamChallenges) : null;

        const uniqueLanes = shuffle(lanes).slice(0, count);
        const uniqueHeroes = shuffle(heroes).slice(0, count);

        const results = playersArr.map(([id, p], i) => {
            const role = uniqueLanes[i];
            const hero = uniqueHeroes[i];
            return { playerId: id, name: p.name, role, hero, debuffs: pickFinalDebuffs(getDebuffPoolForLane(role, isRanked), isHardcore) };
        });

        roomRef.update({ status: "spinning", spinId: Date.now(), teamRule, isDouble: isHardcore, results });
    });
}

function runSyncedOnlineRoulette(results, teamRule, mode, category, isDouble) {
    initAudio();
    window.isSpinning = true;
    const resultsBox = document.getElementById("online-results");
    const teamBox = document.getElementById("online-team-challenge");
    const copyBtn = document.getElementById("online-copy-btn");
    const contractBox = document.getElementById("online-contract-actions");
    const withHero = (mode === "All Pick" || mode === "Turbo");

    const dailyChk = document.getElementById("online-daily-toggle");
    let useDaily = false;
    let dailyText = null;
    if (dailyChk && dailyChk.checked && !dailyChk.disabled && typeof getTodayDailyCurse === "function") {
        const dObj = getTodayDailyCurse();
        useDaily = true;
        dailyText = dObj.text;
        localStorage.setItem("dotaCurseDailyUsedDate", dObj.dateKey);
        dailyChk.checked = false;
        dailyChk.disabled = true;
    }

    copyBtn.classList.add("hidden");
    if (contractBox) contractBox.classList.add("hidden");
    if (isRoomHost) {
        const btn = document.getElementById("online-spin-btn");
        btn.disabled = true;
        btn.innerText = "КРУТИМ ДЛЯ ВСЕХ...";
    }

    if (teamRule) {
        teamBox.classList.remove("hidden");
        teamBox.innerHTML = `👑 ОБЩИЙ ЗАКОН ОТРЯДА:<br><span style="color: #fde047; font-size: 16px;">${teamRule}</span>`;
    } else {
        teamBox.classList.add("hidden");
    }

    const lines = [`☠️ DOTA CURSE ОНЛАЙН (${category === "ranked" ? "🏆 Рейтинг • " : ""}${mode}):`];
    if (teamRule) lines.push(`👑 ЗАКОН ТИМЫ: ${teamRule}`);
    resultsBox.innerHTML = "";
    let finished = 0;

    results.forEach((res, i) => {
        const isMe = (res.playerId === currentPlayerId);
        if (isMe) {
            myOnlineRollData = {
                category: category || "normal",
                mode: mode,
                hero: withHero && res.hero ? res.hero.name : null,
                heroSlug: withHero && res.hero && typeof extractHeroSlug === "function" ? extractHeroSlug(res.hero) : null,
                lane: res.role.name,
                laneType: res.role.type || "core",
                debuffs: res.debuffs,
                isDouble: !!isDouble,
                isTeam: !!teamRule,
                isDaily: useDaily,
                dailyText: dailyText
            };
        }

        const card = document.createElement("div");
        card.className = "party-card";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 ${res.name} ${isMe ? "(Ты)" : ""}</span>
                <span class="party-card-role" id="on-role-${i}">🎲 Крутим роль...</span>
            </div>
            ${withHero ? `<div class="roulette-window" id="on-win-${i}" style="margin: 8px 0;"><div class="roulette-pointer"></div><div class="roulette-track" id="on-track-${i}"></div></div>` : ""}
            <div class="party-card-debuff" id="on-debuff-${i}" style="color: #94a3b8;">⏳ Ожидаем проклятие...</div>
        `;
        resultsBox.appendChild(card);

        const duration = 2600 + i * 500;
        if (withHero) {
            const winBox = document.getElementById(`on-win-${i}`);
            const track = document.getElementById(`on-track-${i}`);
            const winIndex = 48 + i * 3;
            for (let j = 0; j < winIndex + 8; j++) {
                const el = createCardElement(j === winIndex ? res.hero : getRandom(heroes), true);
                if (j === winIndex) el.id = `on-winner-${i}`;
                track.appendChild(el);
            }
            const centerOffset = (winBox.offsetWidth / 2) - 65 - 10;
            const targetX = -(winIndex * 140 - centerOffset + (Math.floor(Math.random() * 26) - 13));
            void track.offsetWidth;
            track.style.transition = `transform ${duration}ms cubic-bezier(0.08, 0.9, 0.2, 1)`;
            track.style.transform = `translate3d(${targetX}px, 0, 0)`;
            if (i === 0) trackTicks(track, duration);
        }

        setTimeout(() => {
            if (withHero) document.getElementById(`on-winner-${i}`).classList.add("item-win");
            document.getElementById(`on-role-${i}`).innerText = `${res.role.icon} ${res.role.name}`;
            document.getElementById(`on-debuff-${i}`).style.color = "#fde047";
            let dHtml = `💀 ${res.debuffs.join(" + ")}`;
            if (isMe && useDaily && dailyText) {
                dHtml += `<br><span style="color:#38bdf8;font-size:12px;">⚡ Проклятие дня (x2): ${dailyText}</span>`;
            }
            document.getElementById(`on-debuff-${i}`).innerHTML = dHtml;
            card.classList.add("winner");
            playSlotWin();

            lines[i + (teamRule ? 2 : 1)] = `• ${res.name}: ${withHero ? res.hero.name + " • " : ""}${res.role.name} — ${res.debuffs.join(" + ")}`;
            if (++finished === results.length) {
                playFinalFanfare();
                lastLobbyResultText = lines.join("\n");
                window.isSpinning = false;
                copyBtn.classList.remove("hidden");
                if (myOnlineRollData && contractBox) contractBox.classList.remove("hidden");
                if (isRoomHost) {
                    const btn = document.getElementById("online-spin-btn");
                    btn.disabled = false;
                    btn.innerText = "ПЕРЕКРУТИТЬ НА ВСЕХ";
                }
            }
        }, duration + 60);
    });
}
function acceptOnlineContract() {
    if (!myOnlineRollData) return;
    playSlotWin();
    const contractWithTime = {
        ...myOnlineRollData,
        acceptedAt: Math.floor(Date.now() / 1000) - 60
    };
    localStorage.setItem("dotaCurseActiveContract", JSON.stringify(contractWithTime));
    const contractBox = document.getElementById("online-contract-actions");
    if (contractBox) {
        contractBox.innerHTML = `<div style="color:#4ade80;font-weight:700;font-size:13px;">✅ Вызов принят! После катки нажми «Проверить последнюю игру» в разделе «Соло».</div>`;
    }
}

async function skipOnlineContract() {
    playTick();
    myOnlineRollData = null;
    const contractBox = document.getElementById("online-contract-actions");
    if (contractBox) {
        contractBox.innerHTML = `<div style="color:#fbbf24;font-weight:700;font-size:13px;">⏭️ Вызов скипнут (+1 к скипам в профиль)</div>`;
    }
    const db = getLobbyDb();
    if (typeof currentUser !== "undefined" && currentUser && db) {
        const userRef = db.ref("users/" + currentUser.uid);
        const snap = await userRef.once("value");
        const d = snap.val() || {};
        await userRef.update({
            nickname: getLobbyPlayerName(),
            skips: (d.skips || 0) + 1
        });
    }
}

function copyInviteLink() {
    if (!currentRoomCode) return;
    navigator.clipboard.writeText(window.location.origin + window.location.pathname + "?room=" + currentRoomCode).then(() => {
        const btn = document.getElementById("copy-invite-btn");
        btn.innerText = "✅ Ссылка скопирована!";
        setTimeout(() => { btn.innerText = "🔗 Ссылка-приглашение"; }, 2500);
    });
}

function copyOnlineResult() {
    if (!lastLobbyResultText) return;
    navigator.clipboard.writeText(lastLobbyResultText).then(() => {
        const btn = document.getElementById("online-copy-btn");
        btn.innerText = "✅ Скопировано!";
        setTimeout(() => { btn.innerText = "📋 Скопировать результаты в Дискорд"; }, 2500);
    });
}

function leaveLobby() {
    sessionStorage.removeItem("dotaCurseActiveRoom");
    if (roomRef && currentPlayerId) {
        roomRef.child("players/" + currentPlayerId).remove();
        roomRef.off();
    }
    currentRoomCode = null;
    backToPartyMode();
}

function triggerLobbySwapAnimation(idx1, idx2, modNick) {
    const cards = document.querySelectorAll("#online-results .party-card");
    [idx1, idx2].forEach(idx => {
        const c = cards[idx];
        if (!c) return;
        c.style.transition = "transform 0.65s ease, box-shadow 0.65s ease, border-color 0.65s ease";
        c.style.transform = "rotateY(360deg) scale(1.04)";
        c.style.borderColor = "#38bdf8";
        c.style.boxShadow = "0 0 28px rgba(56, 189, 248, 0.75)";
        setTimeout(() => {
            c.style.transform = "rotateY(0deg) scale(1)";
        }, 700);
    });
    if (typeof playFinalFanfare === "function") playFinalFanfare();
    if (typeof showBottomRightAdminToast === "function") {
        showBottomRightAdminToast({
            from: modNick || "Модератор",
            avatar: "",
            text: "🔄 Модератор поменял роллы в комнате!"
        });
    }
}

function renderSwappedOnlineCards(results, mode, teamRule, category) {
    const resultsBox = document.getElementById("online-results");
    if (!resultsBox || !Array.isArray(results)) return;
    const withHero = (mode === "All Pick" || mode === "Turbo");
    const lines = [`☠️ DOTA CURSE ОНЛАЙН (${category === "ranked" ? "🏆 Рейтинг • " : ""}${mode}):`];
    if (teamRule) lines.push(`👑 ЗАКОН ТИМЫ: ${teamRule}`);

    resultsBox.innerHTML = "";
    results.forEach((res, i) => {
        const isMe = (res.playerId === currentPlayerId);
        if (isMe) {
            myOnlineRollData = {
                category: category || "normal",
                mode: mode,
                hero: withHero && res.hero ? res.hero.name : null,
                heroSlug: withHero && res.hero && typeof extractHeroSlug === "function" ? extractHeroSlug(res.hero) : null,
                lane: res.role.name,
                laneType: res.role.type || "core",
                debuffs: res.debuffs,
                isDouble: !!res.isDouble,
                isTeam: !!teamRule,
                isDaily: myOnlineRollData ? myOnlineRollData.isDaily : false,
                dailyText: myOnlineRollData ? myOnlineRollData.dailyText : null
            };
        }

        const card = document.createElement("div");
        card.className = "party-card winner";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 ${res.name} ${isMe ? "(Ты)" : ""}</span>
                <span class="party-card-role">${res.role.icon} ${res.role.name}</span>
            </div>
            ${withHero && res.hero ? `<div style="display:flex;align-items:center;gap:10px;margin:8px 0;background:rgba(15,23,42,0.75);padding:8px 10px;border-radius:10px;border:1px solid rgba(251,191,36,0.35);">
                <img src="${res.hero.img}" alt="" style="width:64px;height:36px;border-radius:6px;object-fit:cover;">
                <b style="color:#fff;font-size:15px;">${res.hero.name}</b>
            </div>` : ""}
            <div class="party-card-debuff" style="color:#fde047;">💀 ${res.debuffs.join(" + ")}</div>
        `;
        resultsBox.appendChild(card);
        lines.push(`• ${res.name}: ${withHero && res.hero ? res.hero.name + " • " : ""}${res.role.name} — ${res.debuffs.join(" + ")}`);
    });
    lastLobbyResultText = lines.join("\n");
}

window.addEventListener("DOMContentLoaded", () => {
    const saved = sessionStorage.getItem("dotaCurseActiveRoom");
    if (!saved) return;
    try {
        const s = JSON.parse(saved);
        if (!s || !s.code || !s.playerId) return;
        const tryReconnect = () => {
            const db = getLobbyDb();
            if (!db) return setTimeout(tryReconnect, 300);
            db.ref("rooms/" + s.code).once("value").then(snap => {
                if (!snap.exists()) {
                    sessionStorage.removeItem("dotaCurseActiveRoom");
                    return;
                }
                const data = snap.val();
                currentRoomCode = s.code;
                currentPlayerId = s.playerId;
                isRoomHost = !!s.isHost;
                selectedMode = data.mode || s.mode || "All Pick";
                if (typeof selectedCategory !== "undefined") selectedCategory = data.category || s.category || "normal";
                roomRef = db.ref("rooms/" + s.code);

                const nick = getLobbyPlayerName();
                roomRef.child("players/" + currentPlayerId).set({
                    name: nick,
                    isHost: isRoomHost,
                    joinedAt: Date.now()
                }).then(() => {
                    roomRef.child("players/" + currentPlayerId).onDisconnect().remove();
                    if (typeof initOnlineScreenHTML === "function") initOnlineScreenHTML();
                    if (typeof showScreen === "function") showScreen("online-screen");
                    enterRoomUI(s.code, data.password || "");
                    if (Array.isArray(data.results) && data.results.length > 0) {
                        renderSwappedOnlineCards(data.results, data.mode, data.teamRule, data.category || "normal");
                    }
                });
            });
        };
        setTimeout(tryReconnect, 500);
    } catch (e) {}
});
