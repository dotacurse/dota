function createCardElement(item, isHero) {
    const div = document.createElement("div");
    div.className = "roulette-item";
    if (isHero) {
        div.innerHTML = `<img src="${item.img}" onerror="this.onerror=null; this.src='${item.fallback}';"><span>${item.name}</span>`;
    } else {
        div.innerHTML = `<div class="lane-icon">${item.icon}</div><span>${item.name}</span>`;
    }
    return div;
}

function fillInitialTrack(trackId, list, isHero) {
    const track = document.getElementById(trackId);
    track.style.transition = "none";
    track.style.transform = "translate3d(0px, 0, 0)";
    track.innerHTML = "";
    for (let i = 0; i < 8; i++) track.appendChild(createCardElement(getRandom(list), isHero));
}

function trackTicks(track, duration) {
    let lastIndex = -1;
    const startTime = performance.now();
    function check() {
        const matrix = new WebKitCSSMatrix(window.getComputedStyle(track).transform);
        const currentIndex = Math.floor(Math.abs(matrix.m41) / 140);
        if (currentIndex !== lastIndex) {
            lastIndex = currentIndex;
            playTick();
        }
        if (performance.now() - startTime < duration) requestAnimationFrame(check);
    }
    requestAnimationFrame(check);
}

function spinReel(cardId, winId, trackId, list, isHero, duration, onComplete) {
    const card = document.getElementById(cardId);
    const winBox = document.getElementById(winId);
    const track = document.getElementById(trackId);

    card.classList.remove("winner");
    track.style.transition = "none";
    track.style.transform = "translate3d(0px, 0, 0)";
    track.innerHTML = "";

    let winningItem = null;
    for (let i = 0; i < 65; i++) {
        const item = getRandom(list);
        if (i === 56) winningItem = item;
        const el = createCardElement(item, isHero);
        if (i === 56) el.id = `${trackId}-winner`;
        track.appendChild(el);
    }

    const centerOffset = (winBox.offsetWidth / 2) - 65 - 10;
    const targetX = -(56 * 140 - centerOffset + (Math.floor(Math.random() * 30) - 15));
    void track.offsetWidth;
    track.style.transition = `transform ${duration}ms cubic-bezier(0.08, 0.9, 0.2, 1)`;
    track.style.transform = `translate3d(${targetX}px, 0, 0)`;
    trackTicks(track, duration);

    setTimeout(() => {
        document.getElementById(`${trackId}-winner`).classList.add("item-win");
        card.classList.add("winner");
        playSlotWin();
        setTimeout(() => { if (onComplete) onComplete(winningItem); }, 350);
    }, duration + 60);
}

function getDebuffPoolForLane(laneObj) {
    return (laneObj && laneObj.type === "core") ? [...coreDebuffs, ...commonDebuffs] : [...supportDebuffs, ...commonDebuffs];
}

function pickFinalDebuffs(pool, isHardcore) {
    const first = getRandom(pool);
    if (!isHardcore) return [first];
    let second = getRandom(pool);
    while (second === first && pool.length > 1) second = getRandom(pool);
    return [first, second];
}

function spinDebuff(pool, isHardcore, duration, onComplete) {
    const card = document.getElementById("card-debuff");
    const val = document.getElementById("debuff");
    card.classList.remove("winner", "lucky", "cursed-x2");
    const startTime = Date.now();

    function step() {
        val.innerText = getRandom(pool);
        playTick();
        const elapsed = Date.now() - startTime;
        if (elapsed < duration) {
            setTimeout(step, 50 + Math.pow(elapsed / duration, 2) * 180);
        } else {
            const chosen = pickFinalDebuffs(pool, isHardcore);
            val.innerHTML = chosen.length === 1 ? chosen[0] : `<div>1) ${chosen[0]}</div><div class="debuff-divider"></div><div>2) ${chosen[1]}</div>`;
            card.classList.add("winner");
            playFinalFanfare();
            if (onComplete) onComplete(chosen);
        }
    }
    step();
}

function spin() {
    initAudio();
    const btn = document.getElementById("spin-btn");
    const isHardcore = document.getElementById("hardcore-toggle").checked;
    btn.disabled = true;
    document.getElementById("copy-btn").classList.add("hidden");
    document.getElementById("risk-btn").classList.add("hidden");
    btn.innerText = "КРУТИМ...";
    document.getElementById("debuff").innerText = "???";
    ["card-hero", "card-lane", "card-debuff"].forEach(id => document.getElementById(id).classList.remove("winner", "lucky", "cursed-x2"));

    let wonHeroName = null;
    const finish = (laneObj, chosenDebuffs, pool) => {
        const heroLine = wonHeroName ? ` | Герой: ${wonHeroName}` : "";
        lastResultText = `☠️ DOTA CURSE (${selectedMode})${heroLine} | Позиция: ${laneObj.name} | Проклятие: ${chosenDebuffs.join(" + ")}`;
        currentSpinState = { hero: wonHeroName, lane: laneObj.name, debuffs: chosenDebuffs, pool };
        saveToHistory(wonHeroName, laneObj.name, chosenDebuffs);
        btn.disabled = false;
        btn.innerText = "КРУТИТЬ ЕЩЁ";
        document.getElementById("copy-btn").classList.remove("hidden");
        document.getElementById("risk-btn").classList.remove("hidden");
    };

    const step3 = (laneObj) => {
        const pool = getDebuffPoolForLane(laneObj);
        spinDebuff(pool, isHardcore, 1600, d => finish(laneObj, d, pool));
    };
    const step2 = () => {
        if (fixedRole !== "random") return step3(lanes.find(l => l.name === fixedRole) || lanes[0]);
        spinReel("card-lane", "win-lane", "track-lane", lanes, false, 3200, step3);
    };

    if (needsHero()) {
        spinReel("card-hero", "win-hero", "track-hero", heroes, true, 4000, h => { wonHeroName = h.name; step2(); });
    } else {
        step2();
    }
}
