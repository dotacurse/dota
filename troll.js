// === ПАНЕЛЬ МОДЕРАТОРА: БАНЫ + ТРОЛЛИНГ (СООБЩЕНИЯ, ОБМЕН, ПРОКЛЯТИЕ, СКРИМЕР) + ОНЛАЙН ===
(function initAdvancedTrollSystem() {
    let activeMainTab = "bans";
    let activeTrollSubTab = "msg";
    let customTrollAvatar = "";
    let lastHandledMsgId = 0;
    let lastHandledExtraCurseId = 0;
    let lastHandledScreamerId = 0;
    let onlineUsersMap = {};
    const mySessionId = "s_" + Date.now() + "_" + Math.floor(Math.random() * 9999);

    function getDb() {
        return typeof getProfileDb === "function" ? getProfileDb() : (window.firebaseDB || null);
    }

    function showBottomRightAdminToast({ from, avatar, text }) {
        let box = document.getElementById("admin-toast-container");
        if (!box) {
            box = document.createElement("div");
            box.id = "admin-toast-container";
            box.style.cssText = "position:fixed;bottom:18px;right:18px;z-index:99995;display:flex;flex-direction:column;gap:10px;max-width:340px;width:90%;pointer-events:none;";
            document.body.appendChild(box);
        }

        const card = document.createElement("div");
        const avaSrc = avatar || "https://placehold.co";
        card.style.cssText = "background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 100%);border:2px solid #38bdf8;border-radius:14px;padding:12px 14px;box-shadow:0 12px 35px rgba(56,189,248,0.4);color:#fff;display:flex;align-items:center;gap:12px;transform:translateY(55px);opacity:0;transition:transform 0.55s cubic-bezier(0.16,1,0.3,1),opacity 0.5s ease;pointer-events:auto;";
        card.innerHTML = `
            <img src="${avaSrc}" alt="" style="width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #38bdf8;flex-shrink:0;">
            <div style="overflow:hidden;text-align:left;">
                <div style="font-size:11px;color:#38bdf8;font-weight:900;text-transform:uppercase;letter-spacing:0.4px;">🛡️ ${from || "Модератор"}</div>
                <div style="font-size:13px;font-weight:700;color:#f8fafc;line-height:1.35;margin-top:2px;word-wrap:break-word;">${text || ""}</div>
            </div>
        `;
        box.appendChild(card);
        if (typeof playSlotWin === "function") playSlotWin();

        setTimeout(() => {
            card.style.transform = "translateY(0)";
            card.style.opacity = "1";
        }, 30);

        setTimeout(() => {
            card.style.transform = "translateY(35px)";
            card.style.opacity = "0";
            setTimeout(() => card.remove(), 500);
        }, 8000);
    }

    window.showBottomRightAdminToast = showBottomRightAdminToast;

    window.switchAdminMainTab = function (tab) {
        if (typeof playTick === "function") playTick();
        activeMainTab = tab;
        if (typeof renderAdminModalContent === "function") renderAdminModalContent();
    };

    window.switchTrollSubTab = function (sub) {
        if (typeof playTick === "function") playTick();
        activeTrollSubTab = sub;
        if (typeof renderAdminModalContent === "function") renderAdminModalContent();
    };

    window.handleTrollAvatarFile = function (event) {
        const file = event.target && event.target.files && event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement("canvas");
                canvas.width = 96;
                canvas.height = 96;
                const ctx = canvas.getContext("2d");
                const side = Math.min(img.width, img.height);
                ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 96, 96);
                customTrollAvatar = canvas.toDataURL("image/jpeg", 0.8);
                const prev = document.getElementById("troll-ava-preview");
                if (prev) prev.src = customTrollAvatar;
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };

    window.sendAdminTrollMessage = function () {
        if (typeof isUserAdmin !== "function" || !isUserAdmin()) return;
        const db = getDb();
        if (!db) return;

        const targetMode = document.getElementById("troll-msg-target-type").value;
        const targetNick = document.getElementById("troll-msg-nick").value.trim();
        const senderNick = document.getElementById("troll-msg-sender").value.trim() || "Модератор";
        const text = document.getElementById("troll-msg-text").value.trim();

        if (!text) return alert("Введи текст сообщения!");
        if (targetMode === "single" && !targetNick) return alert("Введи ник получателя или выбери «Всем игрокам»!");

        const key = targetMode === "all" ? "_all_" : (typeof normalizeNickKey === "function" ? normalizeNickKey(targetNick) : targetNick.toLowerCase());
        db.ref("trollMessages/" + key).set({
            id: Date.now(),
            from: senderNick,
            avatar: customTrollAvatar || (typeof getDisplayAvatar === "function" ? getDisplayAvatar() : ""),
            text: text,
            at: Date.now()
        }).then(() => {
            if (typeof playSlotWin === "function") playSlotWin();
            document.getElementById("troll-msg-text").value = "";
        });
    };
    window.adminSwapLobbyRolls = function () {
        if (typeof isUserAdmin !== "function" || !isUserAdmin()) return;
        const db = getDb();
        const code = (document.getElementById("troll-swap-room").value || "").trim().toUpperCase();
        const nick1 = (document.getElementById("troll-swap-p1").value || "").trim().toLowerCase();
        const nick2 = (document.getElementById("troll-swap-p2").value || "").trim().toLowerCase();

        if (!code || !nick1 || !nick2) return alert("Укажи код комнаты и оба ника!");
        if (nick1 === nick2) return alert("Выбери двух разных игроков!");

        const rRef = db.ref("rooms/" + code);
        rRef.once("value").then(snap => {
            const data = snap.val();
            if (!data || !Array.isArray(data.results)) return alert("Комната не найдена или рулетка ещё не прокручена!");

            const idx1 = data.results.findIndex(r => (r.name || "").trim().toLowerCase() === nick1);
            const idx2 = data.results.findIndex(r => (r.name || "").trim().toLowerCase() === nick2);
            if (idx1 === -1 || idx2 === -1) return alert("Один из игроков не найден в результатах этой комнаты!");

            const updated = [...data.results];
            const temp = { hero: updated[idx1].hero, role: updated[idx1].role, debuffs: updated[idx1].debuffs };
            updated[idx1] = { ...updated[idx1], hero: updated[idx2].hero, role: updated[idx2].role, debuffs: updated[idx2].debuffs };
            updated[idx2] = { ...updated[idx2], hero: temp.hero, role: temp.role, debuffs: temp.debuffs };

            rRef.update({
                results: updated,
                trollSwap: {
                    id: Date.now(),
                    idx1: idx1,
                    idx2: idx2,
                    by: typeof getDisplayNick === "function" ? getDisplayNick() : "Модератор"
                }
            }).then(() => {
                if (typeof playFinalFanfare === "function") playFinalFanfare();
                alert("✅ Роллы игроков успешно поменяны местами!");
            });
        });
    };

    window.adminSendExtraCurse = function () {
        if (typeof isUserAdmin !== "function" || !isUserAdmin()) return;
        const db = getDb();
        const rawNick = (document.getElementById("troll-curse-nick").value || "").trim();
        let curseText = (document.getElementById("troll-curse-text").value || "").trim();

        if (!rawNick) return alert("Введи ник игрока!");
        if (!curseText) {
            const pool = typeof rankedCommonDebuffs !== "undefined" ? rankedCommonDebuffs : ["Играть без сапога всю игру"];
            curseText = pool[Math.floor(Math.random() * pool.length)];
        }

        const key = typeof normalizeNickKey === "function" ? normalizeNickKey(rawNick) : rawNick.toLowerCase();
        db.ref("trollCurses/" + key).set({
            id: Date.now(),
            curse: curseText,
            from: typeof getDisplayNick === "function" ? getDisplayNick() : "Модератор",
            at: Date.now()
        }).then(() => {
            if (typeof playSlotWin === "function") playSlotWin();
            document.getElementById("troll-curse-text").value = "";
        });
    };

    function applyExtraCurseEffect(data) {
        if (!data || !data.id || data.id <= lastHandledExtraCurseId) return;
        if (Date.now() - data.at > 45000) return;
        lastHandledExtraCurseId = data.id;

        const debuffEl = document.getElementById("debuff");
        const cardEl = document.getElementById("card-debuff");
        if (debuffEl && debuffEl.innerText.trim() !== "???") {
            debuffEl.innerHTML += `<br><span style="color:#f43f5e;font-size:14px;font-weight:900;">💀 + ОТ МОДЕРАТОРА (${data.from}): ${data.curse}</span>`;
            if (typeof lastResultText === "string" && lastResultText) {
                lastResultText += ` + [ДОП. ПРОКЛЯТИЕ: ${data.curse}]`;
            }
        }
        if (cardEl) {
            cardEl.classList.add("cursed-x2");
            cardEl.style.transition = "transform 0.2s ease";
            cardEl.style.transform = "scale(1.06)";
            setTimeout(() => { cardEl.style.transform = "scale(1)"; }, 350);
        }

        document.querySelectorAll("#online-results .party-card").forEach(pCard => {
            if (pCard.innerText.includes("(Ты)")) {
                const dBox = pCard.querySelector(".party-card-debuff");
                if (dBox) {
                    dBox.innerHTML += `<br><span style="color:#f43f5e;font-size:13px;font-weight:900;">💀 + ОТ МОДЕРАТОРА (${data.from}): ${data.curse}</span>`;
                }
                pCard.style.borderColor = "#ef4444";
                pCard.style.boxShadow = "0 0 25px rgba(239, 68, 68, 0.65)";
            }
        });

        if (typeof myOnlineRollData !== "undefined" && myOnlineRollData) {
            myOnlineRollData.debuffs = [...(myOnlineRollData.debuffs || []), data.curse];
        }
        const savedContract = localStorage.getItem("dotaCurseActiveContract");
        if (savedContract) {
            try {
                const c = JSON.parse(savedContract);
                c.debuffs = [...(c.debuffs || []), data.curse];
                localStorage.setItem("dotaCurseActiveContract", JSON.stringify(c));
                if (typeof renderActiveContractState === "function") renderActiveContractState();
            } catch (e) {}
        }

        showBottomRightAdminToast({
            from: data.from,
            avatar: "https://placehold.co",
            text: `💀 Тебе добавлено проклятие: ${data.curse}`
        });
    }
    function playScreamerAudio() {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;

            [110, 146.8, 155.5, 440, 880, 1240].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = i % 2 === 0 ? "sawtooth" : "square";
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.35);
                osc.frequency.exponentialRampToValueAtTime(65, now + 2.1);

                gain.gain.setValueAtTime(0.35, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 2.25);
            });
        } catch (e) {}
    }

    function triggerScreamerEffect(data) {
        if (!data || !data.id || data.id <= lastHandledScreamerId) return;
        if (Date.now() - data.at > 20000) return;
        lastHandledScreamerId = data.id;

        playScreamerAudio();

        const ov = document.createElement("div");
        const imgUrl = data.img || "heroes/pudge.png";
        ov.style.cssText = "position:fixed;inset:0;z-index:9999999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;animation:screamerFlash 0.12s infinite;";
        ov.innerHTML = `
            <style>
                @keyframes screamerFlash {
                    0% { background: #000; transform: scale(1) rotate(0deg); }
                    50% { background: #450a0a; transform: scale(1.08) rotate(-2deg); }
                    100% { background: #000; transform: scale(1.03) rotate(2deg); }
                }
            </style>
            <img src="${imgUrl}" alt="" style="width:90vw;max-width:650px;height:auto;border:6px solid #ef4444;border-radius:16px;box-shadow:0 0 90px #ef4444;filter:contrast(180%) saturate(200%);">
            <div style="color:#ef4444;font-size:38px;font-weight:900;margin-top:16px;text-shadow:0 0 25px #ef4444;letter-spacing:3px;">FRESH MEAT!</div>
        `;
        document.body.appendChild(ov);
        setTimeout(() => ov.remove(), 2400);
    }

    window.adminSendScreamer = function () {
        if (typeof isUserAdmin !== "function" || !isUserAdmin()) return;
        const db = getDb();
        const targetMode = document.getElementById("troll-scream-target").value;
        const rawNick = (document.getElementById("troll-scream-nick").value || "").trim();
        const imgChoice = document.getElementById("troll-scream-img").value;

        if (targetMode === "single" && !rawNick) return alert("Введи ник жертвы!");
        const key = targetMode === "all" ? "_all_" : (typeof normalizeNickKey === "function" ? normalizeNickKey(rawNick) : rawNick.toLowerCase());

        db.ref("trollScreamers/" + key).set({
            id: Date.now(),
            img: imgChoice,
            at: Date.now()
        }).then(() => {
            if (typeof playTick === "function") playTick();
        });
    };

    function detectCurrentUserPageLabel() {
        const isHidden = (id) => {
            const el = document.getElementById(id);
            return !el || el.classList.contains("hidden");
        };
        if (!isHidden("online-screen")) {
            const code = typeof currentRoomCode !== "undefined" && currentRoomCode ? ` (${currentRoomCode})` : "";
            return "Онлайн-лобби" + code;
        }
        if (!isHidden("game-screen")) return "Соло-рулетка";
        if (!isHidden("party-screen")) return "Офлайн-пати";
        if (!isHidden("category-screen") || !isHidden("mode-screen") || !isHidden("type-screen")) return "Выбор режима";
        return "На главной";
    }

    function initOnlinePresenceTracker() {
        const db = getDb();
        if (!db) return setTimeout(initOnlinePresenceTracker, 1000);

        const presenceRef = db.ref("onlineUsers/" + mySessionId);
        const connectedRef = db.ref(".info/connected");

        connectedRef.on("value", snap => {
            if (snap.val() === true) {
                presenceRef.onDisconnect().remove();
                presenceRef.set({
                    nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Гость",
                    avatar: typeof getDisplayAvatar === "function" ? getDisplayAvatar() : "",
                    page: detectCurrentUserPageLabel(),
                    joinedAt: Date.now()
                });
            }
        });

        setInterval(() => {
            presenceRef.update({
                nickname: typeof getDisplayNick === "function" ? getDisplayNick() : "Гость",
                avatar: typeof getDisplayAvatar === "function" ? getDisplayAvatar() : "",
                page: detectCurrentUserPageLabel(),
                lastPing: Date.now()
            }).catch(() => {});
        }, 5000);

        db.ref("onlineUsers").on("value", snap => {
            onlineUsersMap = snap.val() || {};
            const backdrop = document.getElementById("admin-modal-backdrop");
            if (backdrop && backdrop.style.display === "flex" && activeMainTab === "online") {
                if (typeof renderAdminModalContent === "function") renderAdminModalContent();
            }
        });
    }

    window.quickActionFromOnline = function (nick, targetTab) {
        activeMainTab = targetTab;
        if (typeof renderAdminModalContent === "function") renderAdminModalContent();
        setTimeout(() => {
            const inp = targetTab === "bans"
                ? document.getElementById("admin-ban-nick")
                : (document.getElementById("troll-msg-nick") || document.getElementById("troll-curse-nick") || document.getElementById("troll-scream-nick"));
            if (inp) inp.value = nick;
        }, 30);
    };
    function startTrollListeners() {
        const db = getDb();
        if (!db) return setTimeout(startTrollListeners, 1000);

        db.ref("trollMessages/_all_").on("value", snap => {
            const val = snap.val();
            if (!val || !val.id || val.id <= lastHandledMsgId) return;
            if (Date.now() - val.at > 20000) return;
            lastHandledMsgId = val.id;
            showBottomRightAdminToast(val);
        });

        db.ref("trollScreamers/_all_").on("value", snap => {
            const val = snap.val();
            if (val && !(typeof isUserAdmin === "function" && isUserAdmin())) triggerScreamerEffect(val);
        });

        setInterval(() => {
            const nick = typeof getDisplayNick === "function" ? getDisplayNick() : "";
            const key = typeof normalizeNickKey === "function" ? normalizeNickKey(nick) : nick.toLowerCase();
            if (!key || key === "игрок") return;

            db.ref("trollMessages/" + key).once("value").then(snap => {
                const val = snap.val();
                if (val && val.id && val.id > lastHandledMsgId && Date.now() - val.at <= 20000) {
                    lastHandledMsgId = val.id;
                    showBottomRightAdminToast(val);
                }
            });

            db.ref("trollCurses/" + key).once("value").then(snap => {
                const val = snap.val();
                if (val) applyExtraCurseEffect(val);
            });

            db.ref("trollScreamers/" + key).once("value").then(snap => {
                const val = snap.val();
                if (val) triggerScreamerEffect(val);
            });
        }, 2500);
    }

    const origRenderAdmin = window.renderAdminModalContent;
    if (typeof origRenderAdmin === "function") {
        window.renderAdminModalContent = function () {
            origRenderAdmin.apply(this, arguments);
            const adm = document.getElementById("admin-modal");
            if (!adm) return;

            const bansHTML = adm.innerHTML;
            const nickOptions = (typeof cachedUsersList !== "undefined" ? cachedUsersList : [])
                .map(u => u.nickname).filter(Boolean)
                .map(n => `<option value="${n.replace(/"/g, "&quot;")}">`).join("");

            const onlineList = Object.values(onlineUsersMap);
            const tabsHeader = `
                <div style="display:flex;gap:6px;margin-bottom:14px;">
                    <button onclick="switchAdminMainTab('bans')" style="flex:1;padding:8px 4px;border-radius:10px;border:1px solid ${activeMainTab === 'bans' ? '#ef4444' : '#334155'};background:${activeMainTab === 'bans' ? 'rgba(239,68,68,0.25)' : 'rgba(15,23,42,0.8)'};color:#fff;font-weight:800;font-size:12px;cursor:pointer;">🔨 Баны</button>
                    <button onclick="switchAdminMainTab('troll')" style="flex:1;padding:8px 4px;border-radius:10px;border:1px solid ${activeMainTab === 'troll' ? '#a855f7' : '#334155'};background:${activeMainTab === 'troll' ? 'rgba(168,85,247,0.25)' : 'rgba(15,23,42,0.8)'};color:#fff;font-weight:800;font-size:12px;cursor:pointer;">🎭 Троллинг</button>
                    <button onclick="switchAdminMainTab('online')" style="flex:1;padding:8px 4px;border-radius:10px;border:1px solid ${activeMainTab === 'online' ? '#22c55e' : '#334155'};background:${activeMainTab === 'online' ? 'rgba(34,197,94,0.25)' : 'rgba(15,23,42,0.8)'};color:#fff;font-weight:800;font-size:12px;cursor:pointer;">🟢 Онлайн (${onlineList.length})</button>
                </div>
            `;

            if (activeMainTab === "bans") {
                adm.innerHTML = tabsHeader + bansHTML;
                return;
            }

            if (activeMainTab === "online") {
                const fallbackAva = "https://placehold.co";
                const rowsHtml = onlineList.length === 0
                    ? `<div style="color:#94a3b8;text-align:center;padding:16px;font-size:13px;">Сейчас никого нет в сети</div>`
                    : onlineList.map(u => {
                        const safeNick = (u.nickname || "Гость").replace(/'/g, "\\'");
                        return `
                            <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.85);border:1px solid rgba(34,197,94,0.3);border-radius:10px;padding:8px 10px;margin-bottom:7px;gap:8px;">
                                <div style="display:flex;align-items:center;gap:8px;overflow:hidden;text-align:left;">
                                    <img src="${u.avatar || fallbackAva}" alt="" style="width:32px;height:32px;border-radius:50%;object-fit:cover;border:1px solid #22c55e;flex-shrink:0;">
                                    <div style="overflow:hidden;">
                                        <div style="font-size:13px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🟢 ${u.nickname || "Гость"}</div>
                                        <div style="font-size:11px;color:#38bdf8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍 ${u.page || "На сайте"}</div>
                                    </div>
                                </div>
                                <div style="display:flex;gap:4px;flex-shrink:0;">
                                    <button onclick="quickActionFromOnline('${safeNick}', 'troll')" style="background:#7c3aed;color:#fff;border:none;border-radius:6px;padding:5px 7px;font-size:11px;font-weight:800;cursor:pointer;" title="Троллить">🎭</button>
                                    <button onclick="quickActionFromOnline('${safeNick}', 'bans')" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:5px 7px;font-size:11px;font-weight:800;cursor:pointer;" title="Забанить">🔨</button>
                                </div>
                            </div>
                        `;
                    }).join("");

                adm.innerHTML = `
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid rgba(34,197,94,0.35);">
                        <span style="font-weight:900;color:#4ade80;font-size:15px;">🟢 ИГРОКИ В ОНЛАЙНЕ (${onlineList.length})</span>
                        <button onclick="toggleAdminModal()" style="background:rgba(30,41,59,0.9);border:1px solid #475569;color:#cbd5e1;width:28px;height:28px;border-radius:8px;font-weight:800;cursor:pointer;">✖</button>
                    </div>
                    ${tabsHeader}
                    <div style="max-height:260px;overflow-y:auto;padding-right:2px;">${rowsHtml}</div>
                `;
                return;
            }
            const subTabs = `
                <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:12px;">
                    <button onclick="switchTrollSubTab('msg')" style="padding:6px 2px;border-radius:8px;border:1px solid ${activeTrollSubTab === 'msg' ? '#38bdf8' : '#334155'};background:${activeTrollSubTab === 'msg' ? 'rgba(56,189,248,0.2)' : '#090d16'};color:#fff;font-size:10px;font-weight:800;cursor:pointer;">💬 Сообщ.</button>
                    <button onclick="switchTrollSubTab('swap')" style="padding:6px 2px;border-radius:8px;border:1px solid ${activeTrollSubTab === 'swap' ? '#38bdf8' : '#334155'};background:${activeTrollSubTab === 'swap' ? 'rgba(56,189,248,0.2)' : '#090d16'};color:#fff;font-size:10px;font-weight:800;cursor:pointer;">🔄 Обмен</button>
                    <button onclick="switchTrollSubTab('curse')" style="padding:6px 2px;border-radius:8px;border:1px solid ${activeTrollSubTab === 'curse' ? '#38bdf8' : '#334155'};background:${activeTrollSubTab === 'curse' ? 'rgba(56,189,248,0.2)' : '#090d16'};color:#fff;font-size:10px;font-weight:800;cursor:pointer;">💀 +Дебафф</button>
                    <button onclick="switchTrollSubTab('scream')" style="padding:6px 2px;border-radius:8px;border:1px solid ${activeTrollSubTab === 'scream' ? '#ef4444' : '#334155'};background:${activeTrollSubTab === 'scream' ? 'rgba(239,68,68,0.25)' : '#090d16'};color:#fff;font-size:10px;font-weight:800;cursor:pointer;">👻 Скример</button>
                </div>
                <datalist id="troll-users-list">${nickOptions}</datalist>
            `;

            let bodyHTML = "";
            if (activeTrollSubTab === "msg") {
                const defaultAva = customTrollAvatar || (typeof getDisplayAvatar === "function" ? getDisplayAvatar() : "https://placehold.co");
                const defaultNick = typeof getDisplayNick === "function" ? getDisplayNick() : "Модератор";
                bodyHTML = `
                    <div style="background:rgba(15,23,42,0.8);border:1px solid #1e293b;border-radius:12px;padding:12px;text-align:left;">
                        <select id="troll-msg-target-type" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;background:#090d16;color:#fff;" onchange="document.getElementById('troll-msg-nick').style.display = this.value === 'all' ? 'none' : 'block';">
                            <option value="single">👤 Конкретному игроку</option>
                            <option value="all">🌍 Всем игрокам на сайте</option>
                        </select>
                        <input type="text" id="troll-msg-nick" list="troll-users-list" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;" placeholder="Ник получателя...">
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                            <img id="troll-ava-preview" src="${defaultAva}" alt="" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:1px solid #38bdf8;flex-shrink:0;">
                            <input type="text" id="troll-msg-sender" class="profile-nick-input" style="flex:1;box-sizing:border-box;padding:8px;" value="${defaultNick}" placeholder="Ник отправителя...">
                            <label style="background:rgba(56,189,248,0.2);border:1px solid #38bdf8;color:#7dd3fc;border-radius:8px;padding:7px 9px;font-size:11px;font-weight:800;cursor:pointer;flex-shrink:0;">
                                🖼️ Ава
                                <input type="file" accept="image/*" style="display:none;" onchange="handleTrollAvatarFile(event)">
                            </label>
                        </div>
                        <input type="text" id="troll-msg-text" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:10px;padding:8px;" maxlength="120" placeholder="Текст сообщения...">
                        <button onclick="sendAdminTrollMessage()" style="width:100%;padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">📨 ОТПРАВИТЬ СООБЩЕНИЕ</button>
                    </div>
                `;
            } else if (activeTrollSubTab === "swap") {
                const roomVal = typeof currentRoomCode !== "undefined" && currentRoomCode ? currentRoomCode : "";
                bodyHTML = `
                    <div style="background:rgba(15,23,42,0.8);border:1px solid #1e293b;border-radius:12px;padding:12px;text-align:left;">
                        <input type="text" id="troll-swap-room" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;text-transform:uppercase;" value="${roomVal}" placeholder="Код онлайн-комнаты (напр. X7K9)">
                        <input type="text" id="troll-swap-p1" list="troll-users-list" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;" placeholder="Ник 1-го игрока в лобби...">
                        <input type="text" id="troll-swap-p2" list="troll-users-list" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:10px;padding:8px;" placeholder="Ник 2-го игрока в лобби...">
                        <button onclick="adminSwapLobbyRolls()" style="width:100%;padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">🔄 ОБМЕНЯТЬ РОЛЛЫ МЕСТАМИ</button>
                    </div>
                `;
            } else if (activeTrollSubTab === "curse") {
                bodyHTML = `
                    <div style="background:rgba(15,23,42,0.8);border:1px solid #1e293b;border-radius:12px;padding:12px;text-align:left;">
                        <input type="text" id="troll-curse-nick" list="troll-users-list" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;" placeholder="Ник игрока...">
                        <input type="text" id="troll-curse-text" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:10px;padding:8px;" maxlength="110" placeholder="Своё проклятие (пусто = случайное жёсткое)">
                        <button onclick="adminSendExtraCurse()" style="width:100%;padding:10px;border:none;border-radius:9px;background:linear-gradient(135deg,#e11d48,#9f1239);color:#fff;font-weight:900;font-size:12px;cursor:pointer;">💀 ПОДКИНУТЬ ПРОКЛЯТИЕ</button>
                    </div>
                `;
            } else {
                bodyHTML = `
                    <div style="background:rgba(15,23,42,0.8);border:1px solid #1e293b;border-radius:12px;padding:12px;text-align:left;">
                        <select id="troll-scream-target" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;background:#090d16;color:#fff;" onchange="document.getElementById('troll-scream-nick').style.display = this.value === 'all' ? 'none' : 'block';">
                            <option value="single">👤 Конкретному игроку</option>
                            <option value="all">🌍 Всем игрокам на сайте</option>
                        </select>
                        <input type="text" id="troll-scream-nick" list="troll-users-list" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:8px;" placeholder="Ник жертвы...">
                        <select id="troll-scream-img" class="profile-nick-input" style="width:100%;box-sizing:border-box;margin-bottom:10px;padding:8px;background:#090d16;color:#fff;">
                            <option value="heroes/pudge.png">🥩 Pudge (Fresh Meat)</option>
                            <option value="heroes/techies.png">💣 Techies (Взрыв)</option>
                            <option value="heroes/meepo.png">⛏️ Meepo (Кошмар паблика)</option>
                            <option value="heroes/bane.png">👁️ Bane (Ночной ужас)</option>
                        </select>
                        <button onclick="adminSendScreamer()" style="width:100%;padding:11px;border:none;border-radius:9px;background:linear-gradient(135deg,#dc2626,#7f1d1d);color:#fff;font-weight:900;font-size:12px;cursor:pointer;box-shadow:0 0 18px rgba(239,68,68,0.45);">👻 ЗАПУСТИТЬ СКРИМЕР</button>
                    </div>
                `;
            }

            adm.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid rgba(168,85,247,0.35);">
                    <span style="font-weight:900;color:#c084fc;font-size:15px;">🎭 ПАНЕЛЬ МОДЕРАТОРА</span>
                    <button onclick="toggleAdminModal()" style="background:rgba(30,41,59,0.9);border:1px solid #475569;color:#cbd5e1;width:28px;height:28px;border-radius:8px;font-weight:800;cursor:pointer;">✖</button>
                </div>
                ${tabsHeader}
                ${subTabs}
                ${bodyHTML}
            `;
        };
    }

    initOnlinePresenceTracker();
    startTrollListeners();
})();
