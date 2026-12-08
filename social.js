// Живые реакции (летающие смайлики с мягким звуком)
function sendReaction(emoji) {
    playTick();
    const layer = document.getElementById("reactions-layer");
    if (!layer) return;

    const el = document.createElement("div");
    el.className = "floating-emoji";
    el.innerText = emoji;
    el.style.left = (15 + Math.random() * 70) + "%";
    layer.appendChild(el);

    setTimeout(() => {
        el.remove();
    }, 2200);
}
