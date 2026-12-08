let partyCount = 5;
let lastPartyText = "";

const teamChallenges = [
    "Вся команда обязана собрать Dagon (и улучшить до 5 уровня) первым крупным слотом",
    "Запрещено заходить на вражеский хайграунд (базу) до 30-й минуты",
    "Никто в команде не имеет права покупать BKB, Linken's Sphere и Aeon Disk",
    "Все игроки пати обязаны купить Blink Dagger первым крупным слотом",
    "Запрещено забирать Рошана и Аегис всей командой до конца матча",
    "Вся команда играет без любого вида сапога до конца игры",
    "Все игроки обязаны собрать Meteor Hammer и пушить вышки только через него",
    "Никто в команде не покупает Observer Ward и Sentry Ward всю игру",
    "Все игроки пати обязаны собрать Mask of Madness первым крупным слотом",
    "Запрещено выкупаться (Buyback) любому игроку из пати до конца матча"
];

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function setPartyCount(count, btnEl) {
    partyCount = count;
    document.querySelectorAll("#party-count-pills .role-pill").forEach(b => b.classList.remove("active"));
    btnEl.classList.add("active");
    renderPartyInputs();
}

function renderPartyInputs() {
    const container = document.getElementById("party-inputs");
    const oldValues = Array.from(container.querySelectorAll("input")).map(inp => inp.value);
    container.innerHTML = "";
    for (let i = 0; i < partyCount; i++) {
        const inp = document.createElement("input");
        inp.className = "party-input";
        inp.placeholder = `Игрок ${i + 1}`;
        inp.value = oldValues[i] || "";
        container.appendChild(inp);
    }
}

function spinParty() {
    initAudio();
    const btn = document.getElementById("party-spin-btn");
    const isHardcore = document.getElementById("party-hardcore-toggle").checked;
    const isTeamChallenge = document.getElementById("party-team-toggle").checked;
    const teamBox = document.getElementById("team-challenge-box");
    const inputs = Array.from(document.querySelectorAll("#party-inputs input"));
    const resultsBox = document.getElementById("party-results");

    btn.disabled = true;
    btn.innerText = "КРУТИМ НА ВСЕХ...";
    document.getElementById("party-copy-btn").classList.add("hidden");

    let chosenTeamRule = null;
    if (isTeamChallenge) {
        chosenTeamRule = getRandom(teamChallenges);
        teamBox.classList.remove("hidden");
        teamBox.innerHTML = `👑 ОБЩИЙ ЗАКОН КОМАНДЫ:<br><span style="color: #fde047; font-size: 16px;">${chosenTeamRule}</span>`;
    } else {
        teamBox.classList.add("hidden");
    }

    const uniqueLanes = shuffle(lanes).slice(0, partyCount);
    const uniqueHeroes = shuffle(heroes).slice(0, partyCount);
    const lines = [`☠️ DOTA CURSE ПАТИ (${selectedMode}):`];
    if (chosenTeamRule) lines.push(`👑 ОБЩИЙ ЧЕЛЛЕНДЖ ТИМЫ: ${chosenTeamRule}`);
    let finishedCount = 0;

    resultsBox.innerHTML = "";

    inputs.forEach((inp, i) => {
        const playerName = inp.value.trim() || `Игрок ${i + 1}`;
        const role = uniqueLanes[i];
        const wonHero = uniqueHeroes[i];
        const debuffsWon = pickFinalDebuffs(getDebuffPoolForLane(role), isHardcore);

        const card = document.createElement("div");
        card.className = "party-card";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 ${playerName}</span>
                <span class="party-card-role" id="p-role-${i}">🎲 Крутим роль...</span>
            </div>
            ${needsHero() ? `
            <div class="roulette-window" id="p-win-${i}" style="margin: 8px 0;">
                <div class="roulette-pointer"></div>
                <div class="roulette-track" id="p-track-${i}"></div>
            </div>` : ""}
            <div class="party-card-debuff" id="p-debuff-${i}" style="color: #94a3b8;">⏳ Ожидаем проклятие...</div>
        `;
        resultsBox.appendChild(card);

        const duration = 2800 + i * 550;

        if (needsHero()) {
            const winBox = document.getElementById(`p-win-${i}`);
            const track = document.getElementById(`p-track-${i}`);
            const winIndex = 48 + i * 3;

            for (let j = 0; j < winIndex + 8; j++) {
                const item = (j === winIndex) ? wonHero : getRandom(heroes);
                const el = createCardElement(item, true);
                if (j === winIndex) el.id = `p-winner-${i}`;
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
            if (needsHero()) document.getElementById(`p-winner-${i}`).classList.add("item-win");
            document.getElementById(`p-role-${i}`).innerText = `${role.icon} ${role.name}`;
            document.getElementById(`p-debuff-${i}`).style.color = "#fde047";
            document.getElementById(`p-debuff-${i}`).innerHTML = `💀 ${debuffsWon.join(" + ")}`;
            card.classList.add("winner");
            playSlotWin();

            const heroText = needsHero() ? `${wonHero.name} • ` : "";
            lines.push(`• ${playerName}: ${heroText}${role.name} — ${debuffsWon.join(" + ")}`);

            if (++finishedCount === partyCount) {
                playFinalFanfare();
                lastPartyText = lines.join("\n");
                btn.disabled = false;
                btn.innerText = "ПЕРЕКРУТИТЬ ПАТИ";
                document.getElementById("party-copy-btn").classList.remove("hidden");
            }
        }, duration + 60);
    });
}

function copyPartyResult() {
    if (!lastPartyText) return;
    navigator.clipboard.writeText(lastPartyText).then(() => {
        const btn = document.getElementById("party-copy-btn");
        btn.innerText = "✅ Скопировано для всех!";
        setTimeout(() => { btn.innerText = "📋 Скопировать всё пати в Дискорд"; }, 2500);
    });
}
