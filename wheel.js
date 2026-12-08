function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function getDebuffPoolForLane(laneObj) {
    if (laneObj.type === "core") return [...coreDebuffs, ...commonDebuffs];
    if (laneObj.type === "supp") return [...supportDebuffs, ...commonDebuffs];
    return [...coreDebuffs, ...supportDebuffs, ...commonDebuffs];
}

function pickFinalDebuffs(pool, isHardcore) {
    const first = getRandom(pool);
    if (!isHardcore) return [first];
    const remaining = pool.filter(item => item !== first);
    return [first, getRandom(remaining)];
}

function createHeroFallbackSvg(name) {
    const initials = name.split(/[\s-]+/).map(w => w[0]).join("").toUpperCase().slice(0, 3);
    const svg = `<svg xmlns="http://w3.org" width="120" height="68" viewBox="0 0 120 68"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#312e81"/></linearGradient></defs><rect width="120" height="68" fill="url(#g)"/><text x="60" y="40" fill="#fbbf24" font-family="Arial,sans-serif" font-weight="bold" font-size="22" text-anchor="middle">${initials}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function createCardElement(item, isHero) {
    const div = document.createElement("div");
    div.className = "roulette-item";
    if (isHero) {
        const fallbackUri = createHeroFallbackSvg(item.name);
        div.innerHTML = `<img src="${item.img}" onerror="this.onerror=null;this.src='${fallbackUri}';"><span>${item.name}</span>`;
    } else {
        div.innerHTML = `<div class="role-icon">${item.icon}</div><span>${item.name}</span>`;
    }
    return div;
}

function fillInitialTrack(trackId, items, isHero) {
    const track = document.getElementById(trackId);
    track.style.transition = "none";
    track.style.transform = "translate3d(0, 0, 0)";
    track.innerHTML = "";
    for (let i = 0; i < 12; i++) track.appendChild(createCardElement(items[i % items.length], isHero));
}

function trackTicks(trackEl, durationMs) {
    let lastIndex = -1;
    const startTime = performance.now();
    function step(now) {
        if (now - startTime >= durationMs) return;
        const matrix = new WebKitCSSMatrix(window.getComputedStyle(trackEl).transform);
        const currentIndex = Math.floor((Math.abs(matrix.m41) + 180) / 140);
        if (currentIndex !== lastIndex) { lastIndex = currentIndex; playTick(); }
        requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

function rollStrip(windowId, trackId, items, isHero, winnerItem, durationMs, playSoundTicks) {
    return new Promise(resolve => {
        const winBox = document.getElementById(windowId);
        const track = document.getElementById(trackId);
        const winIndex = 48;

        track.style.transition = "none";
        track.style.transform = "translate3d(0, 0, 0)";
        track.innerHTML = "";

        for (let i = 0; i < winIndex + 8; i++) {
            const item = (i === winIndex) ? winnerItem : getRandom(items);
            const el = createCardElement(item, isHero);
            if (i === winIndex) el.id = trackId + "-winner";
            track.appendChild(el);
        }

        const centerOffset = (winBox.offsetWidth / 2) - 65 - 10;
        const targetX = -(winIndex * 140 - centerOffset + (Math.floor(Math.random() * 26) - 13));

        void track.offsetWidth;
        track.style.transition = `transform ${durationMs}ms cubic-bezier(0.08, 0.9, 0.2, 1)`;
        track.style.transform = `translate3d(${targetX}px, 0, 0)`;

        if (playSoundTicks) trackTicks(track, durationMs);
        setTimeout(() => {
            document.getElementById(trackId + "-winner").classList.add("item-win");
            resolve();
        }, durationMs + 50);
    });
}

async function spin() {
    initAudio();
    window.isSpinning = true;

    const btn = document.getElementById("spin-btn");
    const copyBtn = document.getElementById("copy-btn");
    const riskBtn = document.getElementById("risk-btn");
    const isHardcore = document.getElementById("hardcore-toggle").checked;
    const withHero = needsHero();

    btn.disabled = true;
    btn.innerText = "КРУТИМ...";
    copyBtn.classList.add("hidden");
    riskBtn.classList.add("hidden");
    ["card-hero", "card-lane", "card-debuff"].forEach(id => document.getElementById(id).classList.remove("winner", "lucky", "cursed-x2"));

    const debuffEl = document.getElementById("debuff");
    debuffEl.style.color = "#94a3b8";
    debuffEl.innerText = "Подбираем наказание...";

    const wonHero = withHero ? getRandom(heroes) : null;
    const wonLane = (fixedRole === "random") ? getRandom(lanes) : lanes.find(l => l.name === fixedRole);

    const tasks = [];
    if (withHero) tasks.push(rollStrip("win-hero", "track-hero", heroes, true, wonHero, 3600, true).then(() => { document.getElementById("card-hero").classList.add("winner"); playSlotWin(); }));
    if (fixedRole === "random") tasks.push(rollStrip("win-lane", "track-lane", lanes, false, wonLane, withHero ? 4400 : 3400, !withHero).then(() => { document.getElementById("card-lane").classList.add("winner"); playSlotWin(); }));

    await Promise.all(tasks);

    const pool = getDebuffPoolForLane(wonLane);
    let ticks = 0;
    const debuffInterval = setInterval(() => {
        playTick();
        debuffEl.innerText = isHardcore ? `1) ${getRandom(pool)} + 2) ${getRandom(pool)}` : getRandom(pool);
        if (++ticks >= 16) {
            clearInterval(debuffInterval);
            const finalDebuffs = pickFinalDebuffs(pool, isHardcore);
            debuffEl.style.color = "#fde047";
            debuffEl.innerHTML = finalDebuffs.length === 1 ? finalDebuffs[0] : finalDebuffs.map((d, idx) => `<div>${idx + 1}) ${d}</div>`).join('<div class="debuff-divider"></div>');

            document.getElementById("card-debuff").classList.add("winner");
            playFinalFanfare();

            currentSpinState = { hero: wonHero ? wonHero.name : null, lane: wonLane.name, debuffs: finalDebuffs, pool };
            const heroLine = wonHero ? ` | Герой: ${wonHero.name}` : "";
            lastResultText = `☠️ DOTA CURSE (${selectedMode})${heroLine} | Позиция: ${wonLane.name} | Проклятие: ${finalDebuffs.join(" + ")}`;
            saveToHistory(wonHero ? wonHero.name : null, wonLane.name, finalDebuffs);

            window.isSpinning = false;
            btn.disabled = false;
            btn.innerText = "КРУТИТЬ ЕЩЁ РАЗ";
            copyBtn.classList.remove("hidden");
            riskBtn.classList.remove("hidden");
        }
    }, 85);
}
