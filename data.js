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
    "Первый слот — Dagon (и качать его до 5 уровня)",
    "Первым слотом купить Hand of Midas",
    "Играть без единого предмета на BKB всю игру",
    "Собрать Radiance первым артефактом любой ценой",
    "Купить Mask of Madness первым слотом на любого героя",
    "Собрать Meteor Hammer и пушить им каждую вышку",
    "Не выходить с линии в лес до 15-й минуты"
];

const supportDebuffs = [
    "Купить Gem of True Sight сразу при появлении денег и носить до конца",
    "Покупать каждый Smoke of Deceit в лавке и сразу жать его",
    "Собрать Force Staff и сейвить им только врагов или крипов по фану",
    "Первым слотом собрать Blink Dagger вместо сапога",
    "Не покупать ни одного Observer Ward до 20-й минуты",
    "Купить Holy Locket и бегать хвостиком только за одним тиммейтом"
];

const commonDebuffs = [
    "Не покупать ботинок (Boots of Speed) до 25-й минуты",
    "Играть всю катку без звука (выключить звук в Доте)",
    "Каждые 3 минуты писать в общий чат «?»",
    "Собрать 6 Bracer / Wraith Band / Null Talisman до 20-й минуты",
    "Каждый раз при смерти типнуть того, кто тебя убил",
    "Купить Aghanim's Shard ровно на 15:00, даже если придётся продать шмотки",
    "Играть с камерой, привязанной к герою (двойной клик по портрету)",
    "Не нажимать ультимейт до 12-й минуты игры"
];

const teamChallenges = [
    "Вся команда обязана собрать по одному Dagon до 25-й минуты!",
    "Никто в команде не покупает BKB за всю игру!",
    "Впятером пойти в мид на 0:00 минуте и драться до первой крови!",
    "Вся команда должна купить Boots of Travel первым слотом!",
    "Вся команда играет без единого варда до 20-й минуты!",
    "Каждый в команде обязан собрать Blink Dagger и врываться одновременно!"
];
// Фоновая предзагрузка портретов героев сразу при открытии главной страницы
if (typeof heroes !== "undefined") {
    heroes.forEach(h => { const img = new Image(); img.src = h.img; });
}
