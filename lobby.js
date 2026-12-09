let currentRoomCode = null;
let currentPlayerId = null;
let isRoomHost = false;
let roomRef = null;
let lastLobbyResultText = "";

function getLobbyDb() {
    if (window.firebaseDB) return window.firebaseDB;
    if (typeof firebase !== "undefined" && firebase.database) {
        window.firebaseDB = firebase.database();
        return window.firebaseDB;
    }
    return null;
}

function getDefaultNick() {
    if (typeof getDisplayNick === "function") return getDisplayNick();
    return localStorage.getItem("dotaCurseCustomNick") || "";
}

function toggleLobbyPassInput() {
    const chk = document.getElementById("lobby-pass-toggle");
    const box = document.getElementById("lobby-pass-box");
    if (chk && box) {
        if (chk.checked) box.classList.remove("hidden");
        else box.classList.add("hidden");
    }
}

function initOnlineScreenHTML() {
    const screen = document.getElementById("online-screen");
    if (!screen) return;
    const savedNick = getDefaultNick();

    screen.innerHTML = `
        <div class="top-bar">
            <button class="back-btn" onclick="leaveLobby()">← Назад</button>
            <div class="mode-badge" id="online-mode-badge">${selectedMode} • Онлайн</div>
            <button class="sound-btn" id="online-sound-toggle" onclick="toggleSound()">🔊 Звук</button>
        </div>

        <div id="lobby-setup-view">
            <h1 style="font-size: 26px;">Онлайн-лобби</h1>
            <p class="subtitle">Создай комнату для друзей или зайди по коду</p>
            <div class="settings-panel" style="display: flex; flex-direction: column; gap: 12px;">
                <input type="text" id="online-nick-input" class="party-input" placeholder="Твой ник в лобби" value="${savedNick}">
                
                <div style="background: rgba(15, 23, 42, 0.55); padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.08); text-align: left;">
                    <label class="hardcore-label" style="margin: 0; justify-content: space-between; width: 100%;">
                        <span>🔒 Защитить комнату паролем</span>
                        <input type="checkbox" id="lobby-pass-toggle" onchange="toggleLobbyPassInput()">
                    </label>
                    <div id="lobby-pass-box" class="hidden" style="margin-top: 8px;">
                        <input type="text" id="lobby-create-pass" class="party-input" maxlength="20" placeholder="Придумай пароль для входа...">
                    </div>
                </div>

                <button class="btn" style="width: 100%; margin: 0;" onclick="createOnlineRoom()">✨ Создать комнату</button>

                <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 12px; display: flex; flex-direction: column; gap: 8px;">
                    <div style="display: flex; gap: 8px;">
                        <input type="text" id="lobby-code-input" class="party-input" placeholder="Код комнаты (напр. X7K9)" style="text-transform: uppercase;">
                        <button class="copy-btn" style="margin: 0; white-space: nowrap;" onclick="joinOnlineRoom()">Войти</button>
                    </div>
                    <input type="text" id="lobby-join-pass" class="party-input" placeholder="Пароль (если комната закрыта)">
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
                <div id="host-controls" class="party-toggles hidden" style="margin-top: 12px;">
                    <label class="hardcore-label"><input type="checkbox" id="online-hardcore-toggle"> 💀 Двойное проклятие</label>
                    <label class="hardcore-label" style="color: #c4b5fd;"><input type="checkbox" id="online-team-toggle"> 👑 Командный челлендж</label>
                </div>
            </div>

            <div id="online-team-challenge" class="team-challenge-card hidden"></div>
            <div id="online-results" class="party-results"></div>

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

function createOnlineRoom() {
    const db = getLobbyDb();
    if (!db) return alert("Firebase не успел загрузиться — обнови страницу (Ctrl + F5).");

    const nick = document.getElementById("online-nick-input").value.trim() || "Хост";
    const usePass = document.getElementById("lobby-pass-toggle").checked;
    const password = usePass ? document.getElementById("lobby-create-pass").value.trim() : "";

    if (usePass && !password) {
        return alert("Введи пароль или выключи галочку защиты паролем!");
    }

    const code = generateCode();
    currentRoomCode = code;
    currentPlayerId = "p_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    isRoomHost = true;

    roomRef = db.ref("rooms/" + code);
    roomRef.set({
        mode: selectedMode,
        password: password,
        status: "waiting",
        spinId: 0,
        players: {
            [currentPlayerId]: { name: nick, isHost: true, joinedAt: Date.now() }
        }
    }).then(() => {
        roomRef.child("players/" + currentPlayerId).onDisconnect().remove();
        enterRoomUI(code, password);
    }).catch(err => alert("Ошибка Firebase: " + err.message));
}

function joinOnlineRoom() {
    const db = getLobbyDb();
    if (!db) return alert("Firebase не успел загрузиться — обнови страницу (Ctrl + F5).");

    const code = document.getElementById("lobby-code-input").value.trim().toUpperCase();
    const nick = document.getElementById("online-nick-input").value.trim() || "Игрок";
    const enteredPass = document.getElementById("lobby-join-pass").value.trim();

    if (code.length < 4) return alert("Введи 4-значный код комнаты!");

    const targetRef = db.ref("rooms/" + code);
    targetRef.once("value").then(snap => {
        if (!snap.exists()) return alert("Комната с кодом " + code + " не найдена!");
        const data = snap.val();

        if (data.password && data.password !== enteredPass) {
            return alert("🔒 Неверный пароль от комнаты!");
        }

        const players = data.players || {};
        if (Object.keys(players).length >= 5) return alert("В комнате уже максимум (5 игроков)!");

        currentRoomCode = code;
        currentPlayerId = "p_" + Date.now() + "_" + Math.floor(Math.random() * 999);
        isRoomHost = false;
        selectedMode = data.mode || "All Pick";
        roomRef = targetRef;

        roomRef.child("players/" + currentPlayerId).set({
            name: nick, isHost: false, joinedAt: Date.now()
        }).then(() => {
            roomRef.child("players/" + currentPlayerId).onDisconnect().remove();
            enterRoomUI(code, data.password || "");
        });
    }).catch(err => alert("Ошибка подключения: " + err.message));
}
let lastHandledSpinId = 0;

function enterRoomUI(code, password) {
    playSlotWin();
    document.getElementById("lobby-setup-view").classList.add("hidden");
    document.getElementById("lobby-room-view").classList.remove("hidden");
    document.getElementById("display-room-code").innerText = code;
    document.getElementById("room-lock-badge").innerText = password ? "🔒 с паролем" : "🔓 открытая";
    document.getElementById("online-mode-badge").innerText = `${selectedMode} • Комната ${code}`;

    if (isRoomHost) {
        document.getElementById("host-controls").classList.remove("hidden");
        document.getElementById("host-spin-wrap").classList.remove("hidden");
        document.getElementById("guest-wait-msg").classList.add("hidden");
    }

    roomRef.on("value", snap => {
        const data = snap.val();
        if (!data) return;

        const playersObj = data.players || {};
        const playersArr = Object.entries(playersObj).sort((a, b) => a[1].joinedAt - b[1].joinedAt);

        document.getElementById("lobby-players-list").innerHTML = playersArr.map(([id, p]) => `
            <div class="lobby-player-chip">
                <span>👤 ${p.name}</span>
                ${p.isHost ? '<span class="host-tag">ХОСТ</span>' : '<span style="color:#4ade80;font-size:12px;">Готов</span>'}
            </div>
        `).join("");

        if (data.status === "spinning" && data.spinId && data.spinId !== lastHandledSpinId) {
            lastHandledSpinId = data.spinId;
            runSyncedOnlineRoulette(data.results, data.teamRule, data.mode);
        }
    });
}

function startOnlineSpin() {
    if (!isRoomHost || !roomRef) return;
    roomRef.child("players").once("value").then(snap => {
        const playersObj = snap.val() || {};
        const playersArr = Object.entries(playersObj).sort((a, b) => a[1].joinedAt - b[1].joinedAt);
        const count = playersArr.length;

        const isHardcore = document.getElementById("online-hardcore-toggle").checked;
        const isTeam = document.getElementById("online-team-toggle").checked;
        const teamRule = isTeam ? getRandom(teamChallenges) : null;

        const uniqueLanes = shuffle(lanes).slice(0, count);
        const uniqueHeroes = shuffle(heroes).slice(0, count);

        const results = playersArr.map(([id, p], i) => {
            const role = uniqueLanes[i];
            const hero = uniqueHeroes[i];
            const debuffs = pickFinalDebuffs(getDebuffPoolForLane(role), isHardcore);
            return { name: p.name, role, hero, debuffs };
        });

        roomRef.update({
            status: "spinning",
            spinId: Date.now(),
            teamRule: teamRule,
            results: results
        });
    });
}

function runSyncedOnlineRoulette(results, teamRule, mode) {
    initAudio();
    window.isSpinning = true;

    const resultsBox = document.getElementById("online-results");
    const teamBox = document.getElementById("online-team-challenge");
    const copyBtn = document.getElementById("online-copy-btn");
    const withHero = (mode === "All Pick" || mode === "Turbo");

    copyBtn.classList.add("hidden");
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

    const lines = [`☠️ DOTA CURSE ОНЛАЙН (${mode}):`];
    if (teamRule) lines.push(`👑 ЗАКОН ТИМЫ: ${teamRule}`);

    resultsBox.innerHTML = "";
    let finished = 0;

    results.forEach((res, i) => {
        const card = document.createElement("div");
        card.className = "party-card";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 ${res.name}</span>
                <span class="party-card-role" id="on-role-${i}">🎲 Крутим роль...</span>
            </div>
            ${withHero ? `
            <div class="roulette-window" id="on-win-${i}" style="margin: 8px 0;">
                <div class="roulette-pointer"></div>
                <div class="roulette-track" id="on-track-${i}"></div>
            </div>` : ""}
            <div class="party-card-debuff" id="on-debuff-${i}" style="color: #94a3b8;">⏳ Ожидаем проклятие...</div>
        `;
        resultsBox.appendChild(card);

        const duration = 2600 + i * 500;

        if (withHero) {
            const winBox = document.getElementById(`on-win-${i}`);
            const track = document.getElementById(`on-track-${i}`);
            const winIndex = 48 + i * 3;

            for (let j = 0; j < winIndex + 8; j++) {
                const item = (j === winIndex) ? res.hero : getRandom(heroes);
                const el = createCardElement(item, true);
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
            document.getElementById(`on-debuff-${i}`).innerHTML = `💀 ${res.debuffs.join(" + ")}`;
            card.classList.add("winner");
            playSlotWin();

            const heroText = withHero ? `${res.hero.name} • ` : "";
            lines[i + (teamRule ? 2 : 1)] = `• ${res.name}: ${heroText}${res.role.name} — ${res.debuffs.join(" + ")}`;

            if (++finished === results.length) {
                playFinalFanfare();
                if (typeof recordSpinStat === "function") recordSpinStat();
                lastLobbyResultText = lines.join("\n");
                window.isSpinning = false;
                copyBtn.classList.remove("hidden");
                if (isRoomHost) {
                    const btn = document.getElementById("online-spin-btn");
                    btn.disabled = false;
                    btn.innerText = "ПЕРЕКРУТИТЬ НА ВСЕХ";
                }
            }
        }, duration + 60);
    });
}

function copyInviteLink() {
    if (!currentRoomCode) return;
    const url = window.location.origin + window.location.pathname + "?room=" + currentRoomCode;
    navigator.clipboard.writeText(url).then(() => {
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
    if (roomRef && currentPlayerId) {
        roomRef.child("players/" + currentPlayerId).remove();
        roomRef.off();
    }
    currentRoomCode = null;
    backToPartyMode();
}
