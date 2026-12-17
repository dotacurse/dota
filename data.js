const cdn = "heroes/";

const heroes = [
    { name: "Abaddon", img: cdn + "abaddon.png" }, { name: "Alchemist", img: cdn + "alchemist.png" },
    { name: "Ancient Apparition", img: cdn + "ancient_apparition.png" }, { name: "Anti-Mage", img: cdn + "antimage.png" },
    { name: "Arc Warden", img: cdn + "arc_warden.png" }, { name: "Axe", img: cdn + "axe.png" },
    { name: "Bane", img: cdn + "bane.png" }, { name: "Batrider", img: cdn + "batrider.png" },
    { name: "Beastmaster", img: cdn + "beastmaster.png" }, { name: "Bloodseeker", img: cdn + "bloodseeker.png" },
    { name: "Bounty Hunter", img: cdn + "bounty_hunter.png" }, { name: "Brewmaster", img: cdn + "brewmaster.png" },
    { name: "Bristleback", img: cdn + "bristleback.png" }, { name: "Broodmother", img: cdn + "broodmother.png" },
    { name: "Centaur Warrunner", img: cdn + "centaur.png" }, { name: "Chaos Knight", img: cdn + "chaos_knight.png" },
    { name: "Chen", img: cdn + "chen.png" }, { name: "Clinkz", img: cdn + "clinkz.png" },
    { name: "Clockwerk", img: cdn + "rattletrap.png" }, { name: "Crystal Maiden", img: cdn + "crystal_maiden.png" },
    { name: "Dark Seer", img: cdn + "dark_seer.png" }, { name: "Dark Willow", img: cdn + "dark_willow.png" },
    { name: "Dawnbreaker", img: cdn + "dawnbreaker.png" }, { name: "Dazzle", img: cdn + "dazzle.png" },
    { name: "Death Prophet", img: cdn + "death_prophet.png" }, { name: "Disruptor", img: cdn + "disruptor.png" },
    { name: "Doom", img: cdn + "doom_bringer.png" }, { name: "Dragon Knight", img: cdn + "dragon_knight.png" },
    { name: "Drow Ranger", img: cdn + "drow_ranger.png" }, { name: "Earth Spirit", img: cdn + "earth_spirit.png" },
    { name: "Earthshaker", img: cdn + "earthshaker.png" }, { name: "Elder Titan", img: cdn + "elder_titan.png" },
    { name: "Ember Spirit", img: cdn + "ember_spirit.png" }, { name: "Enchantress", img: cdn + "enchantress.png" },
    { name: "Enigma", img: cdn + "enigma.png" }, { name: "Faceless Void", img: cdn + "faceless_void.png" },
    { name: "Grimstroke", img: cdn + "grimstroke.png" }, { name: "Gyrocopter", img: cdn + "gyrocopter.png" },
    { name: "Hoodwink", img: cdn + "hoodwink.png" }, { name: "Huskar", img: cdn + "huskar.png" },
    { name: "Invoker", img: cdn + "invoker.png" }, { name: "Io", img: cdn + "wisp.png" },
    { name: "Jakiro", img: cdn + "jakiro.png" }, { name: "Juggernaut", img: cdn + "juggernaut.png" },
    { name: "Keeper of the Light", img: cdn + "keeper_of_the_light.png" }, { name: "Kez", img: cdn + "kez.png" },
    { name: "Kunkka", img: cdn + "kunkka.png" }, { name: "Legion Commander", img: cdn + "legion_commander.png" },
    { name: "Leshrac", img: cdn + "leshrac.png" }, { name: "Lich", img: cdn + "lich.png" },
    { name: "Lifestealer", img: cdn + "life_stealer.png" }, { name: "Lina", img: cdn + "lina.png" },
    { name: "Lion", img: cdn + "lion.png" }, { name: "Lone Druid", img: cdn + "lone_druid.png" },
    { name: "Luna", img: cdn + "luna.png" }, { name: "Lycan", img: cdn + "lycan.png" },
    { name: "Magnus", img: cdn + "magnataur.png" }, { name: "Marci", img: cdn + "marci.png" },
    { name: "Mars", img: cdn + "mars.png" }, { name: "Medusa", img: cdn + "medusa.png" },
    { name: "Meepo", img: cdn + "meepo.png" }, { name: "Mirana", img: cdn + "mirana.png" },
    { name: "Monkey King", img: cdn + "monkey_king.png" }, { name: "Morphling", img: cdn + "morphling.png" },
    { name: "Muerta", img: cdn + "muerta.png" }, { name: "Naga Siren", img: cdn + "naga_siren.png" },
    { name: "Nature's Prophet", img: cdn + "furion.png" }, { name: "Necrophos", img: cdn + "necrolyte.png" },
    { name: "Night Stalker", img: cdn + "night_stalker.png" }, { name: "Nyx Assassin", img: cdn + "nyx_assassin.png" },
    { name: "Ogre Magi", img: cdn + "ogre_magi.png" }, { name: "Omniknight", img: cdn + "omniknight.png" },
    { name: "Oracle", img: cdn + "oracle.png" }, { name: "Outworld Destroyer", img: cdn + "obsidian_destroyer.png" },
    { name: "Pangolier", img: cdn + "pangolier.png" }, { name: "Phantom Assassin", img: cdn + "phantom_assassin.png" },
    { name: "Phantom Lancer", img: cdn + "phantom_lancer.png" }, { name: "Phoenix", img: cdn + "phoenix.png" },
    { name: "Primal Beast", img: cdn + "primal_beast.png" }, { name: "Puck", img: cdn + "puck.png" },
    { name: "Pudge", img: cdn + "pudge.png" }, { name: "Pugna", img: cdn + "pugna.png" },
    { name: "Queen of Pain", img: cdn + "queenofpain.png" }, { name: "Razor", img: cdn + "razor.png" },
    { name: "Riki", img: cdn + "riki.png" }, { name: "Ringmaster", img: cdn + "ringmaster.png" },
    { name: "Rubick", img: cdn + "rubick.png" }, { name: "Sand King", img: cdn + "sand_king.png" },
    { name: "Shadow Demon", img: cdn + "shadow_demon.png" }, { name: "Shadow Fiend", img: cdn + "nevermore.png" },
    { name: "Shadow Shaman", img: cdn + "shadow_shaman.png" }, { name: "Silencer", img: cdn + "silencer.png" },
    { name: "Skywrath Mage", img: cdn + "skywrath_mage.png" }, { name: "Slardar", img: cdn + "slardar.png" },
    { name: "Slark", img: cdn + "slark.png" }, { name: "Snapfire", img: cdn + "snapfire.png" },
    { name: "Sniper", img: cdn + "sniper.png" }, { name: "Spectre", img: cdn + "spectre.png" },
    { name: "Spirit Breaker", img: cdn + "spirit_breaker.png" }, { name: "Storm Spirit", img: cdn + "storm_spirit.png" },
    { name: "Sven", img: cdn + "sven.png" }, { name: "Techies", img: cdn + "techies.png" },
    { name: "Templar Assassin", img: cdn + "templar_assassin.png" }, { name: "Terrorblade", img: cdn + "terrorblade.png" },
    { name: "Tidehunter", img: cdn + "tidehunter.png" }, { name: "Timbersaw", img: cdn + "shredder.png" },
    { name: "Tinker", img: cdn + "tinker.png" }, { name: "Tiny", img: cdn + "tiny.png" },
    { name: "Treant Protector", img: cdn + "treant.png" }, { name: "Troll Warlord", img: cdn + "troll_warlord.png" },
    { name: "Tusk", img: cdn + "tusk.png" }, { name: "Underlord", img: cdn + "abyssal_underlord.png" },
    { name: "Undying", img: cdn + "undying.png" }, { name: "Ursa", img: cdn + "ursa.png" },
    { name: "Vengeful Spirit", img: cdn + "vengefulspirit.png" }, { name: "Venomancer", img: cdn + "venomancer.png" },
    { name: "Viper", img: cdn + "viper.png" }, { name: "Visage", img: cdn + "visage.png" },
    { name: "Void Spirit", img: cdn + "void_spirit.png" }, { name: "Warlock", img: cdn + "warlock.png" },
    { name: "Weaver", img: cdn + "weaver.png" }, { name: "Windranger", img: cdn + "windrunner.png" },
    { name: "Winter Wyvern", img: cdn + "winter_wyvern.png" }, { name: "Witch Doctor", img: cdn + "witch_doctor.png" },
    { name: "Wraith King", img: cdn + "skeleton_king.png" }, { name: "Zeus", img: cdn + "zuus.png" },
    { name: "Bex", img: cdn + "bex.png" }
];

const lanes = [
    { name: "Керри", icon: "⚔️", type: "core" },
    { name: "Мид", icon: "🔥", type: "core" },
    { name: "Тройка", icon: "🛡️", type: "core" },
    { name: "Саппорт", icon: "⚡", type: "support" },
    { name: "Фулл Саппорт", icon: "🔮", type: "support" }
];
// === ОБЫЧНЫЙ РЕЖИМ (ПАБЛИК): РАСШИРЕННЫЙ ПУЛ ИГРОВЫХ ЗАДАНИЙ ===
const coreDebuffs = [
    "Купить Dagon первым крупным артефактом (сразу после сапога)",
    "Не покупать Black King Bar (BKB) до 40-й минуты",
    "Собрать Mask of Madness первым слотом независимо от героя",
    "Первым слотом после сапога собрать Meteor Hammer",
    "Играть всю катку без Boots of Speed (вообще без сапога)",
    "Выйти в Radiance первым крупным артефактом на любом герое",
    "Собрать Ethereal Blade первым дорогим слотом",
    "Не заходить в свой и вражеский лес до 15-й минуты (фармить только линии и героев)",
    "Купить Blink Dagger первым слотом (до фарм-айтемов) и врываться в каждый замес",
    "Собрать связку Aether Lens + Octarine Core первыми двумя слотами (даже на физ-кора)",
    "Купить Helm of the Dominator + Drums of Endurance первыми двумя слотами",
    "Собрать Witch Blade первым слотом независимо от основного атрибута героя",
    "Играть без единого предмета на вампиризм и реген (без Satanic, Morbid Mask, Vladmir, Heart)",
    "Купить Diffusal Blade первым слотом даже на героя-интеллектуала или силовика",
    "Не улучшать обычный коричневый Boots of Speed до конца матча"
];

const supportDebuffs = [
    "Купить Hand of Midas первым артефактом (до сапога и сейвов)",
    "Собрать Dagon вместо любых сейв-предметов (без Glimmer, Force Staff и Eul)",
    "Купить Blink Dagger первым слотом до ботинка и защитных предметов",
    "Собрать Aghanim's Scepter первым крупным слотом (не улучшая коричневый сапог)",
    "Купить Boots of Travel первым слотом на саппорте",
    "Собрать Spirit Vessel первым слотом на любом саппорте и заряжать только с фрагов",
    "Собрать Orchid Malevolence первым слотом вместо саппорт-айтемов",
    "Купить Kaya + Yasha или Meteor Hammer первым слотом на саппорте",
    "Играть без единого сейв-предмета всю игру (только урон или контроль)",
    "Собрать Octarine Core первым дорогим артефактом",
    "Купить Echo Sabre или Armlet of Mordiggian первым слотом на саппорте",
    "Играть весь матч без покупки Magic Stick / Magic Wand",
    "Собрать Solar Crest + Pavise и вешать их исключительно на одного выбранного союзника",
    "Купить Gleipnir (Rod of Atos + Maelstrom) первым слотом на 4/5 позиции"
];

const commonDebuffs = [
    "После каждого убийства врага писать в общий чат «?»",
    "Не использовать телепорт (TP Scroll) до 14-й минуты",
    "Не забирать и не использовать нейтральные предметы (оставить слот пустым всю игру)",
    "Купить Orb of Venom на старте и держать его в основном инвентаре до конца игры",
    "Не покупать расходники на восстановление маны (Clarity, Mango, Bottle) всю игру",
    "Не использовать парные порталы (Twin Gates) и аванпосты до 25-й минуты",
    "Играть без единого предмета на выживаемость (без BKB, Aeon Disk, Linken's Sphere, Lotus Orb)",
    "Покупать только те предметы, которые есть в стандартной вкладке «Рекомендуемые» без отклонений",
    "Не забирать ни одной руны воды и руны богатства до 20-й минуты",
    "Обязательно участвовать в каждой драке, где погибает хотя бы один союзник (лететь на помощь сразу)",
    "Не покупать Observer Ward и Sentry Ward за всю игру (пусть ставят союзники)",
    "На старте купить Boots of Speed без единого расходника на лечение (без Tango и Salve)",
    "После каждой своей смерти писать в общий чат «gg wp»",
    "Не нажимать Glyph of Fortification (укрепление построек) ни разу за матч"
];

// === КОМАНДНЫЕ ЧЕЛЛЕНДЖИ (ПАТИ) ===
const teamChallenges = [
    "Весь отряд покупает Boots of Travel первым слотом",
    "Никому в команде нельзя покупать Black King Bar (BKB) до 35-й минуты",
    "Вся команда собирает Dagon минимум 1-го уровня к 25-й минуте",
    "Идём впятером в смоке на вражеский баунти на 0:00 и дерёмся до первой крови",
    "Все 5 игроков покупают Blink Dagger первыми двумя слотами",
    "Никто в отряде не заходит в свой лес до 15-й минуты — давим только линии",
    "Каждый игрок обязан купить Hand of Midas первым слотом",
    "Никто в отряде не покупает нейтральные предметы до конца матча",
    "Вся команда собирает Meteor Hammer к 20-й минуте и пушит вышки",
    "Никто в отряде не покупает сапог (Boots of Speed) первые 20 минут игры"
];

// === ЕЖЕДНЕВНОЕ ПРОКЛЯТИЕ ===
const dailyCursesList = [
    "Не покупать Black King Bar (BKB) и Aeon Disk до 35-й минуты матча",
    "Купить Hand of Midas первым крупным предметом независимо от роли",
    "Играть всю катку без нейтральных предметов (слот должен оставаться пустым)",
    "Купить Blink Dagger первым слотом на любом герое и позиции",
    "Не фармить лесных крипов до 15-й минуты — только линии, стаки для союзников и фраги",
    "Собрать Meteor Hammer или Dagon первыми двумя слотами на любом герое",
    "Ни разу не использовать телепорт (TP Scroll) в первые 12 минут игры"
];

// === РЕЙТИНГОВЫЙ РЕЖИМ (ХАРДКОРНЫЕ ИГРОВЫЕ ПРОКЛЯТИЯ) ===
const rankedCoreDebuffs = [
    "Сыграть весь рейтинговый матч вообще без Boots of Speed (0 сапогов до конца игры)",
    "Не покупать Black King Bar (BKB), Linken's Sphere и Aeon Disk весь матч",
    "Собрать Dagon 5-го уровня первым полноценным артефактом после сапога",
    "Купить Divine Rapier не позже 35-й минуты (если игра ещё идёт) и не прятать в ранец",
    "Не бить лесных крипов и эншентов до 20-й минуты (только крипы на линиях и герои)",
    "Собрать Armlet of Mordiggian первым слотом на любого героя (даже на мага или ловкача)",
    "Играть без единого слота на статы/жир (только урон или мобильность, без Heart, Satanic, Skadi, Butterfly)",
    "Купить Meteor Hammer + Aether Lens первыми слотами на кор-герое",
    "Собрать Refresher Orb первым дорогим артефактом после сапога",
    "Играть весь матч без единого расходника на базе (не покупать Clarity, Mango, Salve, Smoke)"
];

const rankedSupportDebuffs = [
    "Играть всю игру без ботинка (не покупать даже коричневый Boots of Speed)",
    "Не покупать Glimmer Cape, Force Staff, Eul's Scepter и Ghost Scepter весь матч",
    "Выйти в Radiance или Desolator первым крупным слотом на 4/5 позиции",
    "Собрать Hand of Midas + Boots of Travel первыми двумя слотами на саппорте",
    "Не использовать телепорт (TP Scroll) до 15-й минуты (передвигаться по карте только пешком или через порталы)",
    "Купить Dagon 1-го уровня первым слотом и добивать им только вражеских героев",
    "Играть весь матч без Magic Stick / Magic Wand и без нейтрального предмета",
    "Собрать Skull Basher или Crystalys первым слотом на саппорте"
];

const rankedCommonDebuffs = [
    "После каждого убийства врага писать в общий чат «?» (пропустить нельзя ни разу)",
    "Не использовать телепорт (TP Scroll) в первые 15 минут игры",
    "Играть весь матч с пустым слотом нейтрального предмета",
    "Не покупать ни одного защитного предмета за всю игру (ни BKB, ни Linken, ни Lotus, ни Aeon Disk, ни Ghost)",
    "Собрать Diffusal Blade первым слотом независимо от атрибута героя (даже на интеллектуала)",
    "Не забирать ни одной руны (богатства, воды, усиления, мудрости) самостоятельно всю игру",
    "Играть без единого слота на скорость передвижения (без сапог, Wind Lace, Yasha, Eul, Drums)"
];


const rankTiers = [
    { min: 0,    name: "Рекрут Проклятий",   icon: "🪵" },
    { min: 800,  name: "Страж Руина",        icon: "🛡️" },
    { min: 1400, name: "Рыцарь Хаоса",       icon: "⚔️" },
    { min: 2000, name: "Герой Паблика",      icon: "🎖️" },
    { min: 2600, name: "Легенда ЛП",         icon: "🌟" },
    { min: 3200, name: "Властелин Дебаффов", icon: "👑" },
    { min: 4000, name: "Божество Рандома",   icon: "🔮" },
    { min: 5000, name: "Титан Проклятий",    icon: "🔥" }
];

function getRankByMMR(mmr) {
    let current = rankTiers[0];
    for (const tier of rankTiers) {
        if (mmr >= tier.min) current = tier;
    }
    return current;
}

function getTodayDailyCurse() {
    const now = new Date();
    const daySeed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 40 + now.getDate();
    return {
        dateKey: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`,
        text: dailyCursesList[daySeed % dailyCursesList.length]
    };
}
