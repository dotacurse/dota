const cdn = "https://steamstatic.com/apps/dota2/images/dota_react/heroes/";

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
    { name: "Bex", img: "bex.png" }
];

const lanes = [
    { name: "Керри", icon: "⚔️", type: "core" },
    { name: "Мид", icon: "🔥", type: "core" },
    { name: "Тройка", icon: "🛡️", type: "core" },
    { name: "Саппорт", icon: "⚡", type: "support" },
    { name: "Фулл Саппорт", icon: "🔮", type: "support" }
];
const coreDebuffs = [
    "Купить Dagon первым крупным артефактом (после сапога)",
    "Не покупать Black King Bar (BKB) до 40-й минуты",
    "Собрать Mask of Madness независимо от героя",
    "Первым слотом после сапога собрать Meteor Hammer",
    "Играть всю игру без Boots of Speed (вообще без сапога)",
    "Купить Radiance до 25-й минуты (или копить только на него)",
    "Собрать Ethereal Blade первым дорогим предметом",
    "Не бить крипов в лесу до 15-й минуты (только линия и герои)",
    "Купить Blink Dagger первым слотом и прыгать в каждый замес",
    "Собрать Desolator + Crystalys на любого героя"
];

const supportDebuffs = [
    "Купить Hand of Midas первым артефактом",
    "Собрать Dagon вместо стандартных сейв-предметов",
    "Потратить первые 1000 золота на Sentry Ward и заблочить все вражеские кемпы",
    "Купить Blink Dagger первым слотом (до Glimmer и Force Staff)",
    "Не покупать Magic Stick / Magic Wand всю катку",
    "Собрать Aghanim's Scepter первым крупным слотом (без сапога выше коричневого)",
    "Купить Urn of Shadows и улучшать её до Spirit Vessel первым слотом",
    "Не забирать ни одного крипа на линии даже если кор отошёл",
    "Собрать Eul's Scepter of Divinity и крутить только себя",
    "Купить Boots of Travel первым слотом"
];

const commonDebuffs = [
    "Играть без единого слова в войс и чат (только колесо чата)",
    "После каждой смерти писать в общий чат «?» или «Спасибо за игру»",
    "Не использовать телепорт (TP Scroll) до 12-й минуты",
    "Нажимать Smoke of Deceit только в одиночку",
    "Купить Orb of Venom на старте и не продавать до конца игры",
    "Не использовать глиф (Fortification) ни разу за матч",
    "Выключить звук игры на 0% на всю катку",
    "Играть с камерой, заблокированной на своём герое (двойной клик по портрету)",
    "Не покупать нейтральные предметы (оставить слот пустым)",
    "После каждого убийства врага ставить паузу на 3 секунды или кидать тип"
];

const teamChallenges = [
    "Весь отряд покупает Boots of Travel первым слотом",
    "Никому в команде нельзя покупать BKB до 35-й минуты",
    "Вся команда собирает Dagon хотя бы 1-го уровня к 25-й минуте",
    "Идём впятером в смоке на вражеский баунти на 0:00 и дерёмся до конца",
    "Все 5 игроков покупают Blink Dagger",
    "Никто в отряде не заходит в свой лес до 15-й минуты",
    "Вся команда играет молча (общение только пингами и колесом чата)",
    "Каждый игрок обязан купить Hand of Midas"
];

const dailyCursesList = [
    "Ни одного слова в голосовой и текстовый чат до падения трона (только колесо чата)",
    "Не покупать Smoke of Deceit и Dust of Appearance всю игру",
    "Купить Hand of Midas до 15-й минуты (или попытаться собрать первым слотом)",
    "Ни разу не нажимать глиф (Fortification) самостоятельно",
    "Сыграть всю катку с камерой, закреплённой на герое (или без квиккастов)",
    "Купить Blink Dagger независимо от героя и позиции",
    "Поставить минимум 10 Observer/Sentry вардов за матч на любой роли"
];

const rankedCoreDebuffs = [...coreDebuffs];
const rankedSupportDebuffs = [...supportDebuffs];
const rankedCommonDebuffs = [...commonDebuffs];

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
