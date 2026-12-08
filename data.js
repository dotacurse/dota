const heroes = [
    { name: "Pudge", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Invoker", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Anti-Mage", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Juggernaut", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Phantom Assassin", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Crystal Maiden", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Lion", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Axe", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Sniper", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Rubick", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Techies", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Shadow Fiend", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Witch Doctor", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Spirit Breaker", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Ogre Magi", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Drow Ranger", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Earthshaker", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Legion Commander", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Zeus", img: "https://opendota.com", fallback: "https://placehold.co" },
    { name: "Tinker", img: "https://opendota.com", fallback: "https://placehold.co" }
];

const lanes = [
    { name: "Керри", icon: "⚔️", type: "core" },
    { name: "Мид", icon: "🔥", type: "core" },
    { name: "Тройка", icon: "🛡️", type: "core" },
    { name: "Саппорт", icon: "⚡", type: "supp" },
    { name: "Фулл Саппорт", icon: "🔮", type: "supp" }
];

const coreDebuffs = [
    "Первый слот — Dagon, и апнуть его до 5-го уровня до покупки других шмоток",
    "Купить Hand of Midas первым слотом, даже если игра не идёт",
    "Всю катку играть без BKB и Linken's Sphere (полный стеклянный билд)",
    "Собрать Radiance первым слотом любой ценой (даже на стрелка)",
    "Купить Mask of Madness первым слотом и жать его в каждой драке",
    "Собрать Meteor Hammer и пушить им каждую вражескую вышку",
    "Не заходить в свой лес до 15-й минуты — фармить только линии или вражеский лес",
    "Собрать Witch Blade -> Parasma первым слотом на любого героя",
    "Купить Divine Rapier сразу после второго основного слота",
    "Собрать Phylactery и апнуть в Khanda первым артефактом",
    "Всю игру обходиться без байбэка (выкуп под строгим запретом)",
    "Собрать Armlet of Mordiggian и бегать с включённым в каждой драке",
    "Первым крупным слотом собрать Ethereal Blade на любого героя",
    "Не покупать ни одного предмета на урон — собираться только в жир и броню"
];
const supportDebuffs = [
    "Купить Gem of True Sight сразу при появлении 900 золота и не терять до конца катки",
    "Каждый раз, когда в лавке откатывается Smoke of Deceit, сразу покупать и нажимать его",
    "Первым слотом собрать Blink Dagger вообще без ботинка",
    "Всю игру не покупать ни одного Observer Ward (только Sentry)",
    "Собрать Holy Locket и бегать хвостиком только за одним тиммейтом всю игру",
    "Всю катку играть без сейв-предметов (никаких Glimmer Cape, Force Staff и Eul's)",
    "После 20-й минуты полностью переобуться в керри и собирать только урон",
    "Первым слотом собрать Aghanim's Scepter, игнорируя мелкие артефакты",
    "Каждую руну богатства (Bounty) и мудрости забирать строго себе",
    "Собрать Dagon 1-го уровня первым слотом и стиливать им фраги у своего кора",
    "Всю игру не уходить с линии в отводы и стаки — стоять на опыте до падения Т1",
    "Собрать Rod of Atos первым артефактом на любого саппорта",
    "Бегать всю игру с пустыми слотами под расходники (никаких Tango, Mango и Clarity после 0:00)"
];

const commonDebuffs = [
    "Играть без ботинка (Boots of Speed и его апы запрещены) до 25-й минуты",
    "Отыграть всю катку полностью без звука в Доте",
    "После каждого своего убийства писать в общий чат «?»",
    "Забить все 6 слотов дешёвыми статами (Bracer / Wraith Band / Null Talisman) до 20-й минуты",
    "После каждой своей смерти обязательно типнуть убийцу",
    "Купить Aghanim's Shard ровно на 15:00, даже если придётся продать шмотки",
    "Играть с камерой, жёстко привязанной к герою (двойной клик по портрету)",
    "Не прокачивать и не нажимать ультимейт до 12-й минуты игры",
    "Всю катку не пользоваться свитками телепортации (ходить по карте только пешком)",
    "Разговаривать в голосовой чат команды только шёпотом или с акцентом до конца игры",
    "Каждый раз перед нажатием ультимейта кричать в войс название способности",
    "Не забирать ни одного нейтрального предмета из леса за всю игру",
    "Покупать только те предметы, которые предлагает встроенный гайд Доты (строго по порядку)",
    "Запрещено добивать своих крипов (денаить) всю игру",
    "При каждом заходе на вражеский хайграунд врываться первым без раздумий",
    "Всю игру собирать предметы только одного цвета (например, только синие или только красные)"
];

const teamChallenges = [
    "Весь отряд обязан собрать по Dagon до 25-й минуты и фокусить одну цель!",
    "Никто в команде не имеет права покупать BKB за всю игру!",
    "Впятером пойти в мид на 0:00 минуте и драться до первой крови!",
    "Вся команда покупает Boots of Travel первым слотом и летает по всей карте!",
    "Полный блэкаут: команда играет всю катку без единого Observer Ward!",
    "Каждый в команде обязан собрать Blink Dagger и врываться в драку одновременно!",
    "Золотая лихорадка: все 5 игроков обязаны купить Hand of Midas первым слотом!",
    "Никаких возвратов на базу пешком или на ТП — лечиться только у фонтана или расходниками!",
    "Вся команда играет только через магический урон (никаких критов, башеров и дезоляторов)!",
    "После каждого выигранного замеса вся команда обязана синхронно типнуть одного врага!",
    "Все 5 игроков собирают Blade Mail и включают его одновременно в каждой драке!",
    "Ультра-агрессия: после 15-й минуты команде запрещено фармить свой лес — только вражеская половина!"
];

if (typeof heroes !== "undefined") {
    heroes.forEach(h => { const img = new Image(); img.src = h.img; });
}
