let currentSpinState = null;

function riskDebuff() {
    if (!currentSpinState) return;
    initAudio();
    const riskBtn = document.getElementById("risk-btn");
    const spinBtn = document.getElementById("spin-btn");
    const card = document.getElementById("card-debuff");
    const val = document.getElementById("debuff");

    riskBtn.disabled = true;
    spinBtn.disabled = true;
    card.classList.remove("winner");

    let ticks = 0;
    const interval = setInterval(() => {
        playTick();
        val.innerText = (ticks % 2 === 0) ? "🍀 СНЯТИЕ ПРОКЛЯТИЯ..." : "💀 УДВОЕНИЕ ПРОКЛЯТИЯ...";
        if (++ticks >= 16) {
            clearInterval(interval);
            const isLucky = Math.random() < 0.40;
            let finalDebuffs = [];

            if (typeof recordRiskStat === "function") {
                recordRiskStat(isLucky);
            }

            if (isLucky) {
                playFinalFanfare();
                card.classList.add("lucky");
                finalDebuffs = ["🍀 РИСК ОПРАВДАЛСЯ: Проклятие снято! Играешь свободно"];
                val.innerText = finalDebuffs[0];
            } else {
                playSlotWin();
                card.classList.add("cursed-x2");
                const pool = currentSpinState.pool.filter(d => !currentSpinState.debuffs.includes(d));
                const extra = getRandom(pool.length ? pool : currentSpinState.pool);
                finalDebuffs = [...currentSpinState.debuffs, extra];
                val.innerHTML = `<div style="color:#f87171;font-size:13px;">💀 НЕ ПОВЕЗЛО (x2):</div>` +
                    finalDebuffs.map((d, idx) => `<div>${idx + 1}) ${d}</div>`).join('<div class="debuff-divider"></div>');
            }

            const heroLine = currentSpinState.hero ? ` | Герой: ${currentSpinState.hero}` : "";
            lastResultText = `☠️ DOTA CURSE (${selectedMode})${heroLine} | Позиция: ${currentSpinState.lane} | Итог риска: ${finalDebuffs.join(" + ")}`;
            saveToHistory(currentSpinState.hero, currentSpinState.lane, finalDebuffs);

            riskBtn.classList.add("hidden");
            riskBtn.disabled = false;
            spinBtn.disabled = false;
        }
    }, 90);
}
