let onlineRoomCode = null;
let onlinePlayers = [];
let lastOnlineText = "";
let isLobbyHost = false;
let roomRef = null;
let lastSpinTimestamp = 0;

function generateLetterCode(length = 5) {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let res = "";
    for (let i = 0; i < length; i++) {
        res += letters[Math.floor(Math.random() * letters.length)];
    }
    return res;
}

function initOnlineScreenHTML() {
    const box = document.getElementById("online-screen");
    if (!box || box.innerHTML.trim() !== "") return;

    box.innerHTML = `
        <div class="top-bar">
            <button class="back-btn" onclick="leaveOnlineLobby()">← Выйти</button>
            <div class="mode-badge" id="online-mode-badge">All Pick • Онлайн</div>
            <button class="sound-btn" id="online-sound-toggle" onclick="toggleSound()">🔊 Звук</button>
        </div>

        <div id="lobby-auth-box" class="settings-panel">
            <input type="text" id="lobby-nick-input" class="party-input" placeholder="Введите свой ник..." style="width: 100%; margin-bottom: 12px;">
            <button class="btn" onclick="createPartyLobby()" style="width: 100%; padding: 14px; font-size: 16px;">➕ Создать лобби отряда</button>
            <div style="margin: 12px 0; font-size: 12px; color: #94a3b8;">— ИЛИ ПРИСОЕДИНИТЬСЯ ПО КОДУ —</div>
            <div style="display: flex; gap: 8px;">
                <input type="text" id="lobby-code-input" class="party-input" placeholder="КОД (5 БУКВ)" maxlength="5" oninput="this.value = this.value.toUpperCase().replace(/[^A-Z]/g, '')" style="flex: 1; text-align: center; letter-spacing: 3px; font-weight: bold;">
                <button class="copy-btn" onclick="joinPartyLobby()" style="margin-top: 0;">Войти</button>
            </div>
            <div id="lobby-error-msg" class="hidden" style="color: #f87171; font-size: 13px; font-weight: bold; margin-top: 10px;"></div>
        </div>

        <div id="lobby-room-box" class="hidden">
            <div class="settings-panel" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
                <div style="text-align: left;">
                    <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase;">Код отряда</div>
                    <b id="lobby-code-text" style="font-size: 22px; color: #fde047; letter-spacing: 3px;">-----</b>
                </div>
                <button class="copy-btn" id="lobby-invite-btn" onclick="copyLobbyInvite()" style="margin-top: 0; padding: 10px 16px;">🔗 Пригласить друзей</button>
            </div>

            <div class="reaction-bar" style="justify-content: center; margin-bottom: 12px;">
                <button class="react-btn" onclick="sendLobbyReaction('😂')">😂</button>
                <button class="react-btn" onclick="sendLobbyReaction('💀')">💀</button>
                <button class="react-btn" onclick="sendLobbyReaction('🤡')">🤡</button>
                <button class="react-btn" onclick="sendLobbyReaction('🔥')">🔥</button>
            </div>

            <div id="host-controls-panel" class="settings-panel">
                <div style="display: flex; gap: 8px; margin-bottom: 10px;">
                    <input type="text" id="manual-friend-input" class="party-input" placeholder="Добавить друга вручную (до 5)..." style="flex: 1;">
                    <button class="back-btn" onclick="addManualFriend()" style="font-weight: bold; color: #fde047;">+ Добавить</button>
                </div>
                <div class="party-toggles" style="margin-top: 0;">
                    <label class="hardcore-label"><input type="checkbox" id="online-hardcore-toggle"> 💀 Двойное проклятие</label>
                    <label class="hardcore-label" style="color: #c4b5fd;"><input type="checkbox" id="online-team-toggle"> 👑 Командный челлендж</label>
                </div>
            </div>

            <div id="online-team-box" class="team-challenge-card hidden"></div>
            <div id="online-results" class="party-results"></div>

            <div id="host-spin-wrap"><button class="btn" id="online-spin-btn" onclick="spinOnlineLobby()">КРУТИТЬ ДЛЯ ОТРЯДА</button></div>
            <div id="guest-wait-msg" class="hidden" style="color: #94a3b8; font-size: 14px; margin: 12px 0;">⏳ Вы участник отряда. Ожидаем запуска от Хоста...</div>
            <div><button class="copy-btn hidden" id="online-copy-btn" onclick="copyOnlineResult()">📋 Скопировать всё пати в Дискорд</button></div>
        </div>
    `;
}

function showLobbyError(text) {
    const err = document.getElementById("lobby-error-msg");
    err.innerText = text;
    err.classList.remove("hidden");
}

function getMyNick() {
    const inp = document.getElementById("lobby-nick-input").value.trim();
    if (inp) return inp;
    if (typeof currentGoogleUser !== "undefined" && currentGoogleUser) return currentGoogleUser.name;
    return "Игрок";
}

function createPartyLobby() {
    initAudio();
    if (!window.firebaseDB) return showLobbyError("❌ База данных не подключена!");
    playSlotWin();
    document.getElementById("lobby-error-msg").classList.add("hidden");

    const nick = getMyNick();
    onlineRoomCode = generateLetterCode(5);
    onlinePlayers = [nick];
    isLobbyHost = true;
    lastSpinTimestamp = 0;

    roomRef = window.firebaseDB.ref("rooms/" + onlineRoomCode);
    roomRef.set({
        host: nick,
        mode: selectedMode,
        players: onlinePlayers,
        createdAt: Date.now()
    }).then(() => {
        listenToRoom();
        openLobbyRoomView();
    }).catch(err => showLobbyError("❌ Ошибка Firebase: " + err.message));
}

function joinPartyLobby() {
    initAudio();
    if (!window.firebaseDB) return showLobbyError("❌ База данных не подключена!");
    const nick = getMyNick();
    const code = document.getElementById("lobby-code-input").value.trim().toUpperCase();

    if (code.length < 5) {
        showLobbyError("❌ Введите полный код комнаты из 5 английских букв!");
        return;
    }

    const ref = window.firebaseDB.ref("rooms/" + code);
    ref.once("value").then(snapshot => {
        if (!snapshot.exists()) {
            showLobbyError(`❌ Лобби с кодом "${code}" не существует!`);
            return;
        }
        const data = snapshot.val();
        playSlotWin();
        document.getElementById("lobby-error-msg").classList.add("hidden");

        onlineRoomCode = code;
        isLobbyHost = false;
        lastSpinTimestamp = data.spinData ? data.spinData.timestamp : 0;
        selectedMode = data.mode || selectedMode;
        document.getElementById("online-mode-badge").innerText = `${selectedMode} • Онлайн`;

        const currentList = data.players || [];
        if (!currentList.includes(nick) && currentList.length < 5) {
            currentList.push(nick);
            ref.update({ players: currentList });
        }
        onlinePlayers = currentList;
        roomRef = ref;
        listenToRoom();
        openLobbyRoomView();
    }).catch(err => showLobbyError("❌ Ошибка подключения: " + err.message));
}

function listenToRoom() {
    if (!roomRef) return;
    roomRef.on("value", snapshot => {
        if (!snapshot.exists()) {
            alert("Хост закрыл лобби!");
            leaveOnlineLobby();
            return;
        }
        const data = snapshot.val();
        onlinePlayers = data.players || [];

        // Если прокрутка ещё не запускалась — обновляем список ожидающих игроков
        if (!data.spinData) {
            renderLobbyPlayersWaiting();
        } else if (data.spinData.timestamp !== lastSpinTimestamp) {
            lastSpinTimestamp = data.spinData.timestamp;
            playSyncedRoulette(data.spinData);
        }
    });

    // Слушаем живые реакции от других игроков
    roomRef.child("reaction").on("value", snap => {
        const val = snap.val();
        if (val && val.emoji && (Date.now() - val.time < 3000)) {
            sendReaction(val.emoji);
        }
    });
}

function sendLobbyReaction(emoji) {
    if (roomRef) {
        roomRef.child("reaction").set({ emoji, time: Date.now() });
    } else {
        sendReaction(emoji);
    }
}
function openLobbyRoomView() {
    document.getElementById("lobby-auth-box").classList.add("hidden");
    document.getElementById("lobby-room-box").classList.remove("hidden");
    document.getElementById("lobby-code-text").innerText = onlineRoomCode;
    document.getElementById("online-copy-btn").classList.add("hidden");
    document.getElementById("online-team-box").classList.add("hidden");

    if (isLobbyHost) {
        document.getElementById("host-controls-panel").classList.remove("hidden");
        document.getElementById("host-spin-wrap").classList.remove("hidden");
        document.getElementById("guest-wait-msg").classList.add("hidden");
    } else {
        document.getElementById("host-controls-panel").classList.add("hidden");
        document.getElementById("host-spin-wrap").classList.add("hidden");
        document.getElementById("guest-wait-msg").classList.remove("hidden");
    }
    renderLobbyPlayersWaiting();
}

function addManualFriend() {
    if (!isLobbyHost || !roomRef || onlinePlayers.length >= 5) return;
    const inp = document.getElementById("manual-friend-input");
    const name = inp.value.trim() || `Друг ${onlinePlayers.length}`;
    const updated = [...onlinePlayers, name];
    inp.value = "";
    playTick();
    roomRef.update({ players: updated, spinData: null });
}

function removeLobbyPlayer(idx) {
    if (!isLobbyHost || !roomRef || idx === 0) return;
    const updated = onlinePlayers.filter((_, i) => i !== idx);
    roomRef.update({ players: updated, spinData: null });
}

function renderLobbyPlayersWaiting() {
    const box = document.getElementById("online-results");
    if (!box) return;
    box.innerHTML = onlinePlayers.map((name, i) => `
        <div class="party-card">
            <div class="party-card-top">
                <span>👤 ${name} ${i === 0 ? "👑" : ""}</span>
                <div>
                    <span class="party-card-role" style="color: #4ade80; border-color: #22c55e;">Готов</span>
                    ${(isLobbyHost && i > 0) ? `<button class="back-btn" onclick="removeLobbyPlayer(${i})" style="padding: 2px 7px; margin-left: 6px;">✕</button>` : ""}
                </div>
            </div>
            <div class="party-card-debuff" style="color: #94a3b8;">Ожидает запуска рулетки...</div>
        </div>
    `).join("");
}

function copyLobbyInvite() {
    const baseUrl = window.location.href.split("?")[0];
    const inviteText = `☠️ Залетай в отряд DOTA CURSE (${selectedMode})!\nКод комнаты: ${onlineRoomCode}\nСсылка: ${baseUrl}?room=${onlineRoomCode}`;
    navigator.clipboard.writeText(inviteText).then(() => {
        const btn = document.getElementById("lobby-invite-btn");
        btn.innerText = "✅ Ссылка скопирована!";
        setTimeout(() => { btn.innerText = "🔗 Пригласить друзей"; }, 2500);
    });
}

// Хост запускает рулетку и отправляет готовые результаты в облако всем участникам
function spinOnlineLobby() {
    if (!isLobbyHost || !roomRef) return;
    initAudio();
    const isHardcore = document.getElementById("online-hardcore-toggle").checked;
    const isTeamChallenge = document.getElementById("online-team-toggle").checked;
    const count = onlinePlayers.length;

    const chosenTeamRule = isTeamChallenge ? getRandom(teamChallenges) : null;
    const uniqueLanes = shuffle(lanes).slice(0, count);
    const uniqueHeroes = shuffle(heroes).slice(0, count);

    const results = onlinePlayers.map((playerName, i) => {
        const role = uniqueLanes[i];
        const hero = uniqueHeroes[i];
        const debuffs = pickFinalDebuffs(getDebuffPoolForLane(role), isHardcore);
        return {
            name: playerName,
            roleName: role.name,
            roleIcon: role.icon,
            heroName: hero.name,
            debuffs
        };
    });

    roomRef.update({
        spinData: {
            timestamp: Date.now(),
            mode: selectedMode,
            teamRule: chosenTeamRule,
            results
        }
    });
}

// Синхронная анимация лент у ВСЕХ игроков в комнате одновременно
function playSyncedRoulette(spinData) {
    initAudio();
    const btn = document.getElementById("online-spin-btn");
    const teamBox = document.getElementById("online-team-box");
    const resultsBox = document.getElementById("online-results");
    const list = spinData.results || [];
    const showHero = (spinData.mode === "All Pick" || spinData.mode === "Turbo");

    if (btn) {
        btn.disabled = true;
        btn.innerText = "КРУТИМ ДЛЯ ОТРЯДА...";
    }
    document.getElementById("online-copy-btn").classList.add("hidden");

    if (spinData.teamRule) {
        teamBox.classList.remove("hidden");
        teamBox.innerHTML = `👑 ОБЩИЙ ЗАКОН ОТРЯДА:<br><span style="color: #fde047; font-size: 16px;">${spinData.teamRule}</span>`;
    } else {
        teamBox.classList.add("hidden");
    }

    const lines = [`☠️ DOTA CURSE ОТРЯД #${onlineRoomCode} (${spinData.mode}):`];
    if (spinData.teamRule) lines.push(`👑 ЗАКОН ТИМЫ: ${spinData.teamRule}`);
    let finishedCount = 0;

    resultsBox.innerHTML = "";

    list.forEach((item, i) => {
        const wonHeroObj = heroes.find(h => h.name === item.heroName) || heroes[0];
        const card = document.createElement("div");
        card.className = "party-card";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 ${item.name} ${i === 0 ? "👑" : ""}</span>
                <span class="party-card-role" id="on-role-${i}">🎲 Крутим роль...</span>
            </div>
            ${showHero ? `
            <div class="roulette-window" id="on-win-${i}" style="margin: 8px 0;">
                <div class="roulette-pointer"></div>
                <div class="roulette-track" id="on-track-${i}"></div>
            </div>` : ""}
            <div class="party-card-debuff" id="on-debuff-${i}" style="color: #94a3b8;">⏳ Ожидаем проклятие...</div>
        `;
        resultsBox.appendChild(card);

        const duration = 2800 + i * 550;

        if (showHero) {
            const winBox = document.getElementById(`on-win-${i}`);
            const track = document.getElementById(`on-track-${i}`);
            const winIndex = 48 + i * 3;

            for (let j = 0; j < winIndex + 8; j++) {
                const hItem = (j === winIndex) ? wonHeroObj : getRandom(heroes);
                const el = createCardElement(hItem, true);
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
            if (showHero) document.getElementById(`on-winner-${i}`).classList.add("item-win");
            document.getElementById(`on-role-${i}`).innerText = `${item.roleIcon} ${item.roleName}`;
            document.getElementById(`on-debuff-${i}`).style.color = "#fde047";
            document.getElementById(`on-debuff-${i}`).innerHTML = `💀 ${item.debuffs.join(" + ")}`;
            card.classList.add("winner");
            playSlotWin();

            const heroText = showHero ? `${item.heroName} • ` : "";
            lines[i + (spinData.teamRule ? 2 : 1)] = `• ${item.name}: ${heroText}${item.roleName} — ${item.debuffs.join(" + ")}`;

            if (++finishedCount === list.length) {
                playFinalFanfare();
                lastOnlineText = lines.join("\n");
                if (btn) {
                    btn.disabled = false;
                    btn.innerText = "ПЕРЕКРУТИТЬ ДЛЯ ОТРЯДА";
                }
                document.getElementById("online-copy-btn").classList.remove("hidden");
            }
        }, duration + 60);
    });
}

function copyOnlineResult() {
    if (!lastOnlineText) return;
    navigator.clipboard.writeText(lastOnlineText).then(() => {
        const btn = document.getElementById("online-copy-btn");
        btn.innerText = "✅ Скопировано для Дискорда!";
        setTimeout(() => { btn.innerText = "📋 Скопировать всё пати в Дискорд"; }, 2500);
    });
}

function leaveOnlineLobby() {
    if (roomRef) {
        roomRef.off();
        if (isLobbyHost) roomRef.remove();
        roomRef = null;
    }
    document.getElementById("lobby-room-box").classList.add("hidden");
    document.getElementById("lobby-auth-box").classList.remove("hidden");
    showScreen("party-mode-screen");
}
