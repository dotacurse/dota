let soundEnabled = true;
let audioCtx = null;

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    const text = soundEnabled ? "🔊 Звук" : "🔇 Выкл";
    ["sound-toggle", "party-sound-toggle", "online-sound-toggle"].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.innerText = text;
    });
}

function playTick() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.035);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(600, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
}

function playSlotWin() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    [329.63, 440].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + idx * 0.08;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.45);
    });
}

function playFinalFanfare() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    [261.63, 329.63, 392.00, 493.88].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + idx * 0.09;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.08, start + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.9);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.9);
    });
}

// Переключатель тем оформления
const themes = [
    { id: "", name: "🎨 Тема: Киберпанк" },
    { id: "theme-dark", name: "🌑 Тема: Тёмная" },
    { id: "theme-roshan", name: "🩸 Тема: Рошан" },
    { id: "theme-treant", name: "🌲 Тема: Трент" },
    { id: "theme-light", name: "☁️ Тема: Мягкая светлая" }
];
let currentThemeIndex = Number(localStorage.getItem("dotaCurseThemeIndex") || 0);

function applyTheme() {
    if (!themes[currentThemeIndex]) currentThemeIndex = 0;
    document.body.className = themes[currentThemeIndex].id;
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.innerText = themes[currentThemeIndex].name;
}

function cycleTheme() {
    playSlotWin();
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    localStorage.setItem("dotaCurseThemeIndex", currentThemeIndex);
    applyTheme();
}

applyTheme();

// Реалистичный многослойный снегопад на Canvas
let snowEnabled = localStorage.getItem("dotaCurseSnow") !== "false";
let snowAnimId = null;

function initSnow() {
    const canvas = document.getElementById("snow-canvas");
    const drifts = document.getElementById("snow-drifts");
    const btn = document.getElementById("snow-toggle");
    if (!canvas) return;

    if (snowAnimId) cancelAnimationFrame(snowAnimId);
    if (btn) btn.innerText = snowEnabled ? "❄️ Снег: Вкл" : "❄️ Снег: Выкл";
    if (drifts) drifts.style.opacity = snowEnabled ? "1" : "0";

    const ctx = canvas.getContext("2d");
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    if (!snowEnabled) {
        ctx.clearRect(0, 0, w, h);
        return;
    }

    window.onresize = () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    };

    const flakes = Array.from({ length: 180 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 3.5,
        speedY: 0.6 + Math.random() * 1.8,
        wind: (Math.random() - 0.5) * 0.6,
        swayOffset: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.65
    }));

    function draw() {
        ctx.clearRect(0, 0, w, h);
        const isLight = document.body.classList.contains("theme-light");

        for (let f of flakes) {
            f.y += f.speedY;
            f.swayOffset += 0.02;
            f.x += Math.sin(f.swayOffset) * 0.5 + f.wind;

            if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
            if (f.x > w) f.x = 0;
            if (f.x < 0) f.x = w;

            ctx.beginPath();
            const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
            if (isLight) {
                grad.addColorStop(0, `rgba(14, 165, 233, ${f.alpha})`);
                grad.addColorStop(1, "rgba(14, 165, 233, 0)");
            } else {
                grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
                grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            }
            ctx.fillStyle = grad;
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }
        snowAnimId = requestAnimationFrame(draw);
    }
    draw();
}

function toggleSnow() {
    playTick();
    snowEnabled = !snowEnabled;
    localStorage.setItem("dotaCurseSnow", snowEnabled);
    initSnow();
}

initSnow();
// Точный расчёт высоты сугроба в любой точке X экрана (по формуле наших 3 эллипсов)
function getSnowSurfaceY(clientX) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Три холма сугробов: центры 15%, 50%, 85%, радиусы 35%, 40%, 38%, высоты 45px, 55px, 48px
    const mounds = [
        { cx: w * 0.15, rx: w * 0.35, ry: 45 },
        { cx: w * 0.50, rx: w * 0.40, ry: 55 },
        { cx: w * 0.85, rx: w * 0.38, ry: 48 }
    ];

    let maxSnowHeight = 14; // минимальная кромка снега у самого низа
    for (const m of mounds) {
        const dx = (clientX - m.cx) / m.rx;
        if (Math.abs(dx) < 1) {
            // Граница белого снега в градиенте на 60% радиуса
            const effectiveDx = dx / 0.62;
            if (Math.abs(effectiveDx) < 1) {
                const moundH = m.ry * Math.sqrt(1 - effectiveDx * effectiveDx);
                if (moundH > maxSnowHeight) maxSnowHeight = moundH;
            }
        }
    }
    return h - maxSnowHeight;
}

// Звук шага по сугробу
function playSnowStep() {
    if (!soundEnabled || !snowEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    const duration = 0.22;
    const bufferSize = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        const crunch = (Math.random() > 0.45 ? 1 : -1) * Math.random();
        const envelope = Math.sin(t * Math.PI) * (0.7 + 0.3 * Math.sin(t * Math.PI * 14));
        data[i] = crunch * envelope;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);
    filter.Q.setValueAtTime(1.4, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
}

// Наступание на сугроб: срабатывает ТОЛЬКО внутри точного контура белого снега
window.addEventListener("mousedown", (e) => {
    if (!snowEnabled) return;
    if (e.target.closest("button, input, label, .screen, .leaderboard-box, .profile-box, .bulb")) return;

    const surfaceY = getSnowSurfaceY(e.clientX);
    // Проверяем, что кликнули ниже верхней границы сугроба с запасом 8px внутрь
    if (e.clientY < surfaceY + 8) return;

    playSnowStep();

        // Ставим след ботинка строго внутри белого сугроба
    window.stepIsLeft = !window.stepIsLeft;
    const print = document.createElement("div");
    print.className = "snow-footprint " + (window.stepIsLeft ? "left-foot" : "right-foot");
    print.style.left = e.clientX + "px";
    const maxSafeBottom = Math.max(2, window.innerHeight - surfaceY - 32);
    const clickBottom = Math.max(2, window.innerHeight - e.clientY - 10);
    print.style.bottom = Math.min(maxSafeBottom, clickBottom) + "px";
    print.innerHTML = `<svg viewBox="0 0 32 64"><path d="M16 2 C23 2 27 8 26 18 C25 25 23 30 22 35 L10 35 C9 30 7 25 6 18 C5 8 9 2 16 2 Z" fill="rgba(15,23,42,0.55)"/><path d="M10 39 L22 39 L23 54 C23 59 19 62 16 62 C13 62 9 59 9 54 Z" fill="rgba(15,23,42,0.6)"/></svg>`;
    document.body.appendChild(print);
    setTimeout(() => print.remove(), 6500);


    // Фонтан снега веером вверх
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const burst = Array.from({ length: 26 }, () => {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
        const speed = 2.5 + Math.random() * 5.2;
        return {
            x: e.clientX + (Math.random() - 0.5) * 14,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 1.8 + Math.random() * 3,
            life: 1
        };
    });

    function animateBurst() {
        let alive = false;
        for (let p of burst) {
            if (p.life <= 0) continue;
            alive = true;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.22;
            p.life -= 0.028;
            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, p.life)})`;
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
        if (alive) requestAnimationFrame(animateBurst);
    }
    animateBurst();
});

// Реалистичный звон бьющейся тонкой лампочки (осколки стекла + цоколь)
function playGlassBreak() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;

    // 1. Короткий звонкий щелчок лопающегося стекла
    const bufSize = Math.floor(audioCtx.sampleRate * 0.14);
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.18));
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(3200, now);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(audioCtx.destination);
    noise.start(now);

    // 2. Звон падающих мелких стеклянных осколков
    [3400, 4650, 2950, 5200, 3900].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + 0.02 + idx * 0.032;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, start + 0.09);
        gain.gain.setValueAtTime(0.045, start);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.09);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.09);
    });
}

// Новогодняя гирлянда: разбитые лампочки сами загораются снова через 7 секунд
function initGarland() {
    const bar = document.getElementById("garland-bar");
    if (!bar) return;
    bar.innerHTML = "";
    if (!snowEnabled) return;

    const colors = [
        { bg: "#ef4444", shadow: "0 2px 12px #ef4444" },
        { bg: "#eab308", shadow: "0 2px 12px #eab308" },
        { bg: "#22c55e", shadow: "0 2px 12px #22c55e" },
        { bg: "#38bdf8", shadow: "0 2px 12px #38bdf8" },
        { bg: "#d946ef", shadow: "0 2px 12px #d946ef" }
    ];

    const count = Math.floor(window.innerWidth / 48);
    for (let i = 0; i < count; i++) {
        const bulb = document.createElement("div");
        const c = colors[i % colors.length];
        bulb.className = "bulb";
        bulb.style.background = c.bg;
        bulb.style.boxShadow = c.shadow;
        bulb.style.animationDelay = (i * 0.25) + "s";
        bulb.title = "Кликни, чтобы разбить лампочку";
        bulb.onclick = function() {
            if (this.classList.contains("broken")) return;
            this.classList.add("broken");
            playGlassBreak();

            // Через 7 секунд лампочка сама загорается заново
            setTimeout(() => {
                if (this.classList.contains("broken")) {
                    this.classList.remove("broken");
                    playTick();
                }
            }, 7000);
        };
        bar.appendChild(bulb);
    }
}

const oldToggleSnow = toggleSnow;
toggleSnow = function() {
    oldToggleSnow();
    initGarland();
};

initGarland();
// Красивая новогодняя ёлочка на сугробе (наряжается кликами)
let treeDecorCount = 0;

function playBellChime() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioCtx.currentTime;
    [1046.50, 1318.51, 1567.98].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + i * 0.05;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.05, start);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.45);
    });
}

function initXmasTree() {
    const wrap = document.getElementById("xmas-tree-wrap");
    if (!wrap) return;
    if (!snowEnabled) {
        wrap.style.opacity = "0";
        wrap.style.pointerEvents = "none";
        return;
    }
    wrap.style.opacity = "1";
    wrap.style.pointerEvents = "auto";

    const spots = [
        { cx: 55, cy: 42, color: "#ef4444" },
        { cx: 44, cy: 62, color: "#38bdf8" },
        { cx: 66, cy: 64, color: "#facc15" },
        { cx: 36, cy: 86, color: "#e879f9" },
        { cx: 56, cy: 84, color: "#fb7185" },
        { cx: 74, cy: 88, color: "#4ade80" },
        { cx: 28, cy: 112, color: "#38bdf8" },
        { cx: 48, cy: 110, color: "#facc15" },
        { cx: 68, cy: 112, color: "#ef4444" },
        { cx: 83, cy: 114, color: "#e879f9" }
    ];

    const ornamentsSvg = spots.slice(0, treeDecorCount).map(s =>
        `<circle class="tree-ornament" cx="${s.cx}" cy="${s.cy}" r="4.5" fill="${s.color}" style="filter: drop-shadow(0 0 5px ${s.color});" />`
    ).join("");

    wrap.innerHTML = `
        <svg viewBox="0 0 110 145" width="110" height="145">
            <defs>
                <linearGradient id="pineGrad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#10b981"/>
                    <stop offset="100%" stop-color="#065f46"/>
                </linearGradient>
                <linearGradient id="pineGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#059669"/>
                    <stop offset="100%" stop-color="#064e3b"/>
                </linearGradient>
            </defs>
            <!-- Ствол -->
            <rect x="47" y="120" width="16" height="18" rx="3" fill="#78350f"/>
            <!-- Нижний ярус хвои -->
            <path d="M55 62 L12 122 Q55 130 98 122 Z" fill="url(#pineGrad2)"/>
            <path d="M22 118 Q38 123 55 119 Q72 123 88 118" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.5" stroke-linecap="round"/>
            <!-- Средний ярус хвои -->
            <path d="M55 38 L20 92 Q55 99 90 92 Z" fill="url(#pineGrad1)"/>
            <path d="M28 89 Q42 93 55 90 Q68 93 82 89" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="2.5" stroke-linecap="round"/>
            <!-- Верхний ярус хвои -->
            <path d="M55 16 L30 60 Q55 66 80 60 Z" fill="url(#pineGrad1)"/>
            <path d="M35 58 Q45 61 55 59 Q65 61 75 58" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.5" stroke-linecap="round"/>
            <!-- Золотая звезда на макушке -->
            <polygon class="tree-star" points="55,3 58,11 67,11 60,16 62,24 55,19 48,24 50,16 43,11 52,11" fill="#fde047"/>
            <!-- Игрушки -->
            ${ornamentsSvg}
        </svg>
    `;

    wrap.onclick = () => {
        if (treeDecorCount < spots.length) {
            treeDecorCount++;
            playBellChime();
            initXmasTree();
        } else {
            treeDecorCount = 0;
            playFinalFanfare();
            initXmasTree();
        }
    };
}

const prevToggleSnow = toggleSnow;
toggleSnow = function() {
    prevToggleSnow();
    initXmasTree();
};

initXmasTree();
// Открытие и закрытие меню настроек по шестерёнке
function toggleSettingsMenu() {
    playTick();
    const menu = document.getElementById("settings-dropdown");
    if (menu) menu.classList.toggle("hidden");
}

// Закрываем меню настроек, если кликнули мимо него
window.addEventListener("click", (e) => {
    if (!e.target.closest(".corner-top-right")) {
        const menu = document.getElementById("settings-dropdown");
        if (menu && !menu.classList.contains("hidden")) {
            menu.classList.add("hidden");
        }
    }
});

// Синхронизируем текст кнопки звука внутри шестерёнки
const origToggleSound = toggleSound;
toggleSound = function() {
    origToggleSound();
    const gBtn = document.getElementById("global-sound-toggle");
    if (gBtn) gBtn.innerText = soundEnabled ? "🔊 Звук: Вкл" : "🔇 Звук: Выкл";
};
