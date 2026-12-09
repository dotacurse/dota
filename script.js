let partyCount = 5;
let lastPartyResultText = "";

function setPartyCount(count, btnEl) {
    playTick();
    partyCount = count;
    document.querySelectorAll("#party-count-pills .role-pill").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderPartyInputs();
}

function renderPartyInputs() {
    const container = document.getElementById("party-inputs");
    const resultsBox = document.getElementById("party-results");
    if (!container || !resultsBox) return;

    const oldValues = Array.from(container.querySelectorAll("input")).map(inp => inp.value);
    container.innerHTML = "";
    resultsBox.innerHTML = "";

    for (let i = 0; i < partyCount; i++) {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "party-input";
        inp.placeholder = `Ник игрока ${i + 1}`;
        inp.value = oldValues[i] || "";
        container.appendChild(inp);

        const card = document.createElement("div");
        card.className = "party-card";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 Игрок ${i + 1}</span>
                <span class="party-card-role">🎲 Ожидание</span>
            </div>
            <div class="party-card-debuff" style="color: #94a3b8;">Нажмите «КРУТИТЬ НА ВСЕХ»</div>
        `;
        resultsBox.appendChild(card);
    }
}

async function spinParty() {
    initAudio();
    window.isSpinning = true;

    const btn = document.getElementById("party-spin-btn");
    const copyBtn = document.getElementById("party-copy-btn");
    const teamBox = document.getElementById("team-challenge-box");
    const resultsBox = document.getElementById("party-results");
    const isHardcore = document.getElementById("party-hardcore-toggle").checked;
    const isTeamChallenge = document.getElementById("party-team-toggle").checked;
    const withHero = needsHero();

    const names = Array.from(document.querySelectorAll("#party-inputs input")).map((inp, idx) => inp.value.trim() || `Игрок ${idx + 1}`);

    btn.disabled = true;
    btn.innerText = "КРУТИМ НА ВСЕХ...";
    copyBtn.classList.add("hidden");

    let chosenTeamRule = null;
    if (isTeamChallenge) {
        chosenTeamRule = getRandom(teamChallenges);
        teamBox.classList.remove("hidden");
        teamBox.innerHTML = `👑 ОБЩИЙ ЗАКОН ОТРЯДА:<br><span style="color: #fde047; font-size: 16px;">${chosenTeamRule}</span>`;
    } else {
        teamBox.classList.add("hidden");
    }

    const uniqueLanes = shuffle(lanes).slice(0, partyCount);
    const uniqueHeroes = shuffle(heroes).slice(0, partyCount);
    const lines = [`☠️ DOTA CURSE ПАТИ (${selectedMode}):`];
    if (chosenTeamRule) lines.push(`👑 ЗАКОН ТИМЫ: ${chosenTeamRule}`);

    resultsBox.innerHTML = "";
    let finished = 0;

    names.forEach((playerName, i) => {
        const role = uniqueLanes[i];
        const hero = uniqueHeroes[i];
        const debuffs = pickFinalDebuffs(getDebuffPoolForLane(role), isHardcore);

        const card = document.createElement("div");
        card.className = "party-card";
        card.innerHTML = `
            <div class="party-card-top">
                <span>👤 ${playerName}</span>
                <span class="party-card-role" id="p-role-${i}">🎲 Крутим роль...</span>
            </div>
            ${withHero ? `
            <div class="roulette-window" id="p-win-${i}" style="margin: 8px 0;">
                <div class="roulette-pointer"></div>
                <div class="roulette-track" id="p-track-${i}"></div>
            </div>` : ""}
            <div class="party-card-debuff" id="p-debuff-${i}" style="color: #94a3b8;">⏳ Ожидаем проклятие...</div>
        `;
        resultsBox.appendChild(card);

        const duration = 2600 + i * 500;

        if (withHero) {
            const winBox = document.getElementById(`p-win-${i}`);
            const track = document.getElementById(`p-track-${i}`);
            const winIndex = 48 + i * 3;

            for (let j = 0; j < winIndex + 8; j++) {
                const item = (j === winIndex) ? hero : getRandom(heroes);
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
            if (withHero) document.getElementById(`p-winner-${i}`).classList.add("item-win");
            document.getElementById(`p-role-${i}`).innerText = `${role.icon} ${role.name}`;
            document.getElementById(`p-debuff-${i}`).style.color = "#fde047";
            document.getElementById(`p-debuff-${i}`).innerHTML = `💀 ${debuffs.join(" + ")}`;
            card.classList.add("winner");
            playSlotWin();

            const heroText = withHero ? `${hero.name} • ` : "";
            lines[i + (chosenTeamRule ? 2 : 1)] = `• ${playerName}: ${heroText}${role.name} — ${debuffs.join(" + ")}`;

            if (++finished === names.length) {
                playFinalFanfare();
                if (typeof recordSpinStat === "function") recordSpinStat();
                lastPartyResultText = lines.join("\n");
                window.isSpinning = false;
                btn.disabled = false;
                btn.innerText = "ПЕРЕКРУТИТЬ НА ВСЕХ";
                copyBtn.classList.remove("hidden");
            }
        }, duration + 60);
    });
}

function copyPartyResult() {
    if (!lastPartyResultText) return;
    navigator.clipboard.writeText(lastPartyResultText).then(() => {
        const btn = document.getElementById("party-copy-btn");
        btn.innerText = "✅ Скопировано!";
        setTimeout(() => { btn.innerText = "📋 Скопировать всё пати в Дискорд"; }, 2500);
    });
}
