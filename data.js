const heroes = [
    { name: "Abaddon", img: "heroes/abaddon.png" }, { name: "Alchemist", img: "heroes/alchemist.png" },
    { name: "Ancient Apparition", img: "heroes/ancient_apparition.png" }, { name: "Anti-Mage", img: "heroes/antimage.png" },
    { name: "Arc Warden", img: "heroes/arc_warden.png" }, { name: "Axe", img: "heroes/axe.png" },
    { name: "Bane", img: "heroes/bane.png" }, { name: "Batrider", img: "heroes/batrider.png" },
    { name: "Beastmaster", img: "heroes/beastmaster.png" }, { name: "Bloodseeker", img: "heroes/bloodseeker.png" },
    { name: "Bounty Hunter", img: "heroes/bounty_hunter.png" }, { name: "Brewmaster", img: "heroes/brewmaster.png" },
    { name: "Bristleback", img: "heroes/bristleback.png" }, { name: "Broodmother", img: "heroes/broodmother.png" },
    { name: "Centaur Warrunner", img: "heroes/centaur.png" }, { name: "Chaos Knight", img: "heroes/chaos_knight.png" },
    { name: "Chen", img: "heroes/chen.png" }, { name: "Clinkz", img: "heroes/clinkz.png" },
    { name: "Clockwerk", img: "heroes/rattletrap.png" }, { name: "Crystal Maiden", img: "heroes/crystal_maiden.png" },
    { name: "Dark Seer", img: "heroes/dark_seer.png" }, { name: "Dark Willow", img: "heroes/dark_willow.png" },
    { name: "Dawnbreaker", img: "heroes/dawnbreaker.png" }, { name: "Dazzle", img: "heroes/dazzle.png" },
    { name: "Death Prophet", img: "heroes/death_prophet.png" }, { name: "Disruptor", img: "heroes/disruptor.png" },
    { name: "Doom", img: "heroes/doom_bringer.png" }, { name: "Dragon Knight", img: "heroes/dragon_knight.png" },
    { name: "Drow Ranger", img: "heroes/drow_ranger.png" }, { name: "Earth Spirit", img: "heroes/earth_spirit.png" },
    { name: "Earthshaker", img: "heroes/earthshaker.png" }, { name: "Elder Titan", img: "heroes/elder_titan.png" },
    { name: "Ember Spirit", img: "heroes/ember_spirit.png" }, { name: "Enchantress", img: "heroes/enchantress.png" },
    { name: "Enigma", img: "heroes/enigma.png" }, { name: "Faceless Void", img: "heroes/faceless_void.png" },
    { name: "Grimstroke", img: "heroes/grimstroke.png" }, { name: "Gyrocopter", img: "heroes/gyrocopter.png" },
    { name: "Hoodwink", img: "heroes/hoodwink.png" }, { name: "Huskar", img: "heroes/huskar.png" },
    { name: "Invoker", img: "heroes/invoker.png" }, { name: "Io", img: "heroes/wisp.png" },
    { name: "Jakiro", img: "heroes/jakiro.png" }, { name: "Juggernaut", img: "heroes/juggernaut.png" },
    { name: "Keeper of the Light", img: "heroes/keeper_of_the_light.png" }, { name: "Kez", img: "heroes/kez.png" },
    { name: "Kunkka", img: "heroes/kunkka.png" }, { name: "Largo", img: "heroes/largo.png" },
    { name: "Legion Commander", img: "heroes/legion_commander.png" }, { name: "Leshrac", img: "heroes/leshrac.png" },
    { name: "Lich", img: "heroes/lich.png" }, { name: "Lifestealer", img: "heroes/life_stealer.png" },
    { name: "Lina", img: "heroes/lina.png" }, { name: "Lion", img: "heroes/lion.png" },
    { name: "Lone Druid", img: "heroes/lone_druid.png" }, { name: "Luna", img: "heroes/luna.png" },
    { name: "Lycan", img: "heroes/lycan.png" }, { name: "Magnus", img: "heroes/magnataur.png" },
    { name: "Marci", img: "heroes/marci.png" }, { name: "Mars", img: "heroes/mars.png" },
    { name: "Medusa", img: "heroes/medusa.png" }, { name: "Meepo", img: "heroes/meepo.png" },
    { name: "Mirana", img: "heroes/mirana.png" }, { name: "Monkey King", img: "heroes/monkey_king.png" },
    { name: "Morphling", img: "heroes/morphling.png" }, { name: "Muerta", img: "heroes/muerta.png" },
    { name: "Naga Siren", img: "heroes/naga_siren.png" }, { name: "Nature's Prophet", img: "heroes/furion.png" },
    { name: "Necrophos", img: "heroes/necrolyte.png" }, { name: "Night Stalker", img: "heroes/night_stalker.png" },
    { name: "Nyx Assassin", img: "heroes/nyx_assassin.png" }, { name: "Ogre Magi", img: "heroes/ogre_magi.png" },
    { name: "Omniknight", img: "heroes/omniknight.png" }, { name: "Oracle", img: "heroes/oracle.png" },
    { name: "Outworld Destroyer", img: "heroes/obsidian_destroyer.png" }, { name: "Pangolier", img: "heroes/pangolier.png" },
    { name: "Phantom Assassin", img: "heroes/phantom_assassin.png" }, { name: "Phantom Lancer", img: "heroes/phantom_lancer.png" },
    { name: "Phoenix", img: "heroes/phoenix.png" }, { name: "Primal Beast", img: "heroes/primal_beast.png" },
    { name: "Puck", img: "heroes/puck.png" }, { name: "Pudge", img: "heroes/pudge.png" },
    { name: "Pugna", img: "heroes/pugna.png" }, { name: "Queen of Pain", img: "heroes/queenofpain.png" },
    { name: "Razor", img: "heroes/razor.png" }, { name: "Riki", img: "heroes/riki.png" },
    { name: "Ringmaster", img: "heroes/ringmaster.png" }, { name: "Rubick", img: "heroes/rubick.png" },
    { name: "Sand King", img: "heroes/sand_king.png" }, { name: "Shadow Demon", img: "heroes/shadow_demon.png" },
    { name: "Shadow Fiend", img: "heroes/nevermore.png" }, { name: "Shadow Shaman", img: "heroes/shadow_shaman.png" },
    { name: "Silencer", img: "heroes/silencer.png" }, { name: "Skywrath Mage", img: "heroes/skywrath_mage.png" },
    { name: "Slardar", img: "heroes/slardar.png" }, { name: "Slark", img: "heroes/slark.png" },
    { name: "Snapfire", img: "heroes/snapfire.png" }, { name: "Sniper", img: "heroes/sniper.png" },
    { name: "Spectre", img: "heroes/spectre.png" }, { name: "Spirit Breaker", img: "heroes/spirit_breaker.png" },
    { name: "Storm Spirit", img: "heroes/storm_spirit.png" }, { name: "Sven", img: "heroes/sven.png" },
    { name: "Techies", img: "heroes/techies.png" }, { name: "Templar Assassin", img: "heroes/templar_assassin.png" },
    { name: "Terrorblade", img: "heroes/terrorblade.png" }, { name: "Tidehunter", img: "heroes/tidehunter.png" },
    { name: "Timbersaw", img: "heroes/shredder.png" }, { name: "Tinker", img: "heroes/tinker.png" },
    { name: "Tiny", img: "heroes/tiny.png" }, { name: "Treant Protector", img: "heroes/treant.png" },
    { name: "Troll Warlord", img: "heroes/troll_warlord.png" }, { name: "Tusk", img: "heroes/tusk.png" },
    { name: "Underlord", img: "heroes/abyssal_underlord.png" }, { name: "Undying", img: "heroes/undying.png" },
    { name: "Ursa", img: "heroes/ursa.png" }, { name: "Vengeful Spirit", img: "heroes/vengefulspirit.png" },
    { name: "Venomancer", img: "heroes/venomancer.png" }, { name: "Viper", img: "heroes/viper.png" },
    { name: "Visage", img: "heroes/visage.png" }, { name: "Void Spirit", img: "heroes/void_spirit.png" },
    { name: "Warlock", img: "heroes/warlock.png" }, { name: "Weaver", img: "heroes/weaver.png" },
    { name: "Windranger", img: "heroes/windrunner.png" }, { name: "Winter Wyvern", img: "heroes/winter_wyvern.png" },
    { name: "Witch Doctor", img: "heroes/witch_doctor.png" }, { name: "Wraith King", img: "heroes/skeleton_king.png" },
    { name: "Zeus", img: "heroes/zuus.png" }{ name: "Bex", img: "img/heroes/bex.png" },

];

const lanes = [
    { name: "Керри", icon: "⚔️", type: "core" },
    { name: "Мид", icon: "🔥", type: "core" },
    { name: "Тройка", icon: "🛡️", type: "core" },
    { name: "Саппорт", icon: "⚡", type: "supp" },
    { name: "Фулл Саппорт", icon: "🔮", type: "supp" }
];

const coreDebuffs = [
    "Первый слот — Dagon, и апнуть его до 5-го уровня до покупки других артефактов (кроме стиков и начального закупа)",
    "Купить Hand of Midas первым слотом, даже если линия проиграна",
    "Всю катку играть без BKB, Linken's Sphere и Aeon Disk (полный стеклянный билд)",
    "Собрать Radiance первым крупным слотом любой ценой",
    "Купить Mask of Madness первым слотом и включать его в каждой драке",
    "Собрать Meteor Hammer и кастовать его по КД в каждую вражескую вышку",
    "Не заходить в свой основной лес до 15-й минуты — фармить только линии или вражеский лес",
    "Собрать Witch Blade и апнуть в Parasma первым крупным слотом",
    "Купить Divine Rapier сразу после второго основного слота и не выкладывать в тайник",
    "Собрать Phylactery и апнуть в Khanda первым артефактом",
    "Всю игру играть без байбэка (нажимать выкуп строго запрещено)",
    "Собрать Armlet of Mordiggian и включать его в каждом замесе",
    "Первым крупным слотом собрать Ethereal Blade на любого героя",
    "Не покупать ни одного предмета на чистый урон — собираться только в жир, броню и ауры"
];

const supportDebuffs = [
    "Купить Gem of True Sight сразу при появлении 900 золота и носить в инвентаре, пока его не выбьют враги (прятать на базе запрещено)",
    "Выкупать каждый доступный Smoke of Deceit в лавке и организовывать ганг в течение минуты",
    "Первым слотом собрать Blink Dagger вообще без ботинка (сапог можно купить только после Блинка)",
    "Всю игру не покупать ни одного Observer Ward (разрешены только Sentry Ward)",
    "Собрать Holy Locket и всю игру бегать хвостиком за одним выбранным тиммейтом",
    "Всю катку играть без сейв-шмоток (никаких Glimmer Cape, Force Staff, Eul's и Solar Crest)",
    "После 20-й минуты полностью переобуться в кора и покупать только предметы на урон",
    "Первым слотом рашить Aghanim's Scepter, игнорируя мелкие артефакты",
    "Забирать каждую руну мудрости и богатства себе (если рядом нет кора на 100 золота до слота)",
    "Собрать Dagon 1-го уровня первым слотом и добивать им врагов в драках",
    "Всю стадию лайнинга не уходить в отводы и стаки — стоять на линии до 10-й минуты",
    "Собрать Rod of Atos первым артефактом на любого саппорта",
    "После 0:00 минуты не покупать расходники на реген (никаких Tango, Salve, Mango и Clarity)"
];

const commonDebuffs = [
    "Играть без ботинка (Boots of Speed и любые его апы запрещены) до 25-й минуты",
    "После каждого своего убийства писать в общий чат «?»",
    "Забить все 6 слотов дешёвыми статами (Bracer / Wraith Band / Null Talisman) до 20-й минуты",
    "После каждой своей смерти обязательно типнуть того, кто тебя убил",
    "Купить Aghanim's Shard ровно на 15:00 (или первым же золотом после 15-й минуты)",
    "Не прокачивать и не нажимать ультимейт до 12-й минуты игры",
    "Всю катку не покупать и не нажимать свитки телепортации (ходить по карте только пешком)",
    "Не надевать ни одного нейтрального предмета за всю игру (отдавать все жетоны тиммейтам)",
    "Покупать предметы строго по порядку из верхнего встроенного гайда Доты",
    "При каждом заходе на вражеский хайграунд заходить первым без страха",
    "Собирать в инвентаре предметы только одного цвета (например, только синие или только красные)",
    "Собрать Boots of Travel первым слотом на любого героя",
    "Купить Blink Dagger первым слотом даже на героя, которому он вообще не нужен",
    "Собрать Helm of the Dominator первым слотом и всю игру водить за собой приручённого крипа"
];

const teamChallenges = [
    "Весь отряд обязан собрать по Dagon до 25-й минуты и стирать одну цель по фокусу!",
    "Никто в команде не имеет права покупать BKB за всю игру!",
    "Впятером бежать в мид на 0:00 минуте и драться до первой крови!",
    "Вся команда покупает Boots of Travel первым слотом и летает по всей карте!",
    "Полный блэкаут: команда играет всю катку без единого Observer Ward!",
    "Каждый в команде обязан собрать Blink Dagger и врываться в замес одновременно!",
    "Золотая лихорадка: все 5 игроков обязаны купить Hand of Midas первым слотом!",
    "Никаких возвратов на базу пешком или на ТП — хилиться только расходниками, урной или на шрайнах!",
    "Вся команда играет только через магический урон (никаких критов, башеров и дезоляторов)!",
    "После каждого выигранного замеса вся команда обязана синхронно типнуть одного врага!",
    "Все 5 игроков собирают Blade Mail и жмут его одновременно в каждой драке!",
    "Ультра-агрессия: после 15-й минуты команде запрещено фармить свой лес — только вражеская половина!"
];
// === РЕЙТИНГОВЫЙ СЕЗОН И ПРОКЛЯТИЕ ДНЯ ===
const dailyCursesList = [
    "Ни одного слова в голосовой и текстовый чат до падения трона (только колесо чата)",
    "Не покупать Smoke of Deceit и Dust of Appearance всю игру",
    "Купить Hand of Midas до 15-й минуты (или попытаться собрать первым слотом)",
    "Ни разу не нажимать глиф (Fortification) самостоятельно",
    "Сыграть всю катку с камерой, закреплённой на герое (или без квиккастов)",
    "Купить Blink Dagger независимо от героя и позиции",
    "Поставить минимум 10 Observer/Sentry вардов за матч на любой роли"
];

// Отдельные пулы для рейтингового режима (пока дублируют обычные — позже заменим на уникальные)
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
