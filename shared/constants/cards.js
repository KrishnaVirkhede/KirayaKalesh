// KIRAYAKALESH Card Definitions
// Original funny Indian-themed cards
export const CHANCE_CARDS = [
    {
        id: 0,
        text: 'Advance to START. Collect ₹200.',
        type: 'chance',
        effect: { type: 'move', targetPosition: 0, value: 200 },
    },
    {
        id: 1,
        text: 'Advance to Antilia Mumbai. If you pass START, collect ₹200.',
        type: 'chance',
        effect: { type: 'move', targetPosition: 37 },
    },
    {
        id: 2,
        text: 'Advance to Lutyens Delhi. If you pass START, collect ₹200.',
        type: 'chance',
        effect: { type: 'move', targetPosition: 39 },
    },
    {
        id: 3,
        text: 'Advance to Koregaon Park. If you pass START, collect ₹200.',
        type: 'chance',
        effect: { type: 'move', targetPosition: 31 },
    },
    {
        id: 4,
        text: 'Advance to nearest Railway. Pay owner twice the rental.',
        type: 'chance',
        effect: { type: 'move', relative: true, value: 2 }, // Special: nearest railway, 2x rent
    },
    {
        id: 5,
        text: 'Advance to nearest Railway. Pay owner twice the rental.',
        type: 'chance',
        effect: { type: 'move', relative: true, value: 2 },
    },
    {
        id: 6,
        text: 'Advance to nearest Utility. Pay owner 10x dice roll.',
        type: 'chance',
        effect: { type: 'move', relative: true, value: 10 }, // Special: nearest utility, 10x dice
    },
    {
        id: 7,
        text: 'Bank pays you dividend of ₹50.',
        type: 'chance',
        effect: { type: 'money', value: 50 },
    },
    {
        id: 8,
        text: 'Get Out of Jail Free. Keep until needed.',
        type: 'chance',
        effect: { type: 'getOutOfJail' },
    },
    {
        id: 9,
        text: 'Go back 3 spaces.',
        type: 'chance',
        effect: { type: 'move', relative: true, value: -3 },
    },
    {
        id: 10,
        text: 'Go to Jail. Do not pass START. Do not collect ₹200.',
        type: 'chance',
        effect: { type: 'jail' },
    },
    {
        id: 11,
        text: 'Make general repairs on all your property: ₹25/house, ₹100/hotel.',
        type: 'chance',
        effect: { type: 'repairs', value: 25 }, // 25 per house, 100 per hotel
    },
    {
        id: 12,
        text: 'Pay poor tax of ₹15.',
        type: 'chance',
        effect: { type: 'money', value: -15 },
    },
    {
        id: 13,
        text: 'Take a trip to Marine Drive. If you pass START, collect ₹200.',
        type: 'chance',
        effect: { type: 'move', targetPosition: 14 },
    },
    {
        id: 14,
        text: 'You have been elected Chairman of the Board. Pay each player ₹50.',
        type: 'chance',
        effect: { type: 'payEach', value: 50 },
    },
    {
        id: 15,
        text: 'Your building loan matures. Collect ₹150.',
        type: 'chance',
        effect: { type: 'money', value: 150 },
    },
];
export const COMMUNITY_CHEST_CARDS = [
    {
        id: 0,
        text: 'Advance to START. Collect ₹200.',
        type: 'community-chest',
        effect: { type: 'move', targetPosition: 0, value: 200 },
    },
    {
        id: 1,
        text: 'Bank error in your favor. Collect ₹200.',
        type: 'community-chest',
        effect: { type: 'money', value: 200 },
    },
    {
        id: 2,
        text: 'Doctor\'s fee. Pay ₹50.',
        type: 'community-chest',
        effect: { type: 'money', value: -50 },
    },
    {
        id: 3,
        text: 'From sale of stock you get ₹50.',
        type: 'community-chest',
        effect: { type: 'money', value: 50 },
    },
    {
        id: 4,
        text: 'Get Out of Jail Free. Keep until needed.',
        type: 'community-chest',
        effect: { type: 'getOutOfJail' },
    },
    {
        id: 5,
        text: 'Go to Jail. Do not pass START. Do not collect ₹200.',
        type: 'community-chest',
        effect: { type: 'jail' },
    },
    {
        id: 6,
        text: 'Grand Opera Night. Collect ₹50 from every player.',
        type: 'community-chest',
        effect: { type: 'receiveEach', value: 50 },
    },
    {
        id: 7,
        text: 'Holiday Fund matures. Receive ₹100.',
        type: 'community-chest',
        effect: { type: 'money', value: 100 },
    },
    {
        id: 8,
        text: 'Income tax refund. Collect ₹20.',
        type: 'community-chest',
        effect: { type: 'money', value: 20 },
    },
    {
        id: 9,
        text: 'It is your birthday. Collect ₹10 from every player.',
        type: 'community-chest',
        effect: { type: 'receiveEach', value: 10 },
    },
    {
        id: 10,
        text: 'Life insurance matures. Collect ₹100.',
        type: 'community-chest',
        effect: { type: 'money', value: 100 },
    },
    {
        id: 11,
        text: 'Hospital fees. Pay ₹100.',
        type: 'community-chest',
        effect: { type: 'money', value: -100 },
    },
    {
        id: 12,
        text: 'School fees. Pay ₹50.',
        type: 'community-chest',
        effect: { type: 'money', value: -50 },
    },
    {
        id: 13,
        text: 'Receive ₹25 consultancy fee.',
        type: 'community-chest',
        effect: { type: 'money', value: 25 },
    },
    {
        id: 14,
        text: 'You have won a crossword competition. Collect ₹100.',
        type: 'community-chest',
        effect: { type: 'money', value: 100 },
    },
    {
        id: 15,
        text: 'Pay your insurance premium. Pay ₹50.',
        type: 'community-chest',
        effect: { type: 'money', value: -50 },
    },
];
export const FUNNY_MESSAGES = {
    rent: [
        'Bhai, rent bhar! 💸',
        'Aapki aukaat khatre mein hai! 😱',
        'Property le li, ab EMI bhar! 🏠',
        'Dosti khatam, property shuru! 🤝➡️🏘️',
        'Bank ne bhi haath khade kar diye! 🏦🙅',
    ],
    jail: [
        'Jail mein welcome, boss! 🚔',
        'Andar ka khana bahar se behtar hai! 🍛',
        'Chakki peesing... I mean, time passing! ⚙️',
        'Bail rejected. Enjoy the stay! ⚖️❌',
    ],
    bankrupt: [
        'Congratulations! You are officially broke! 🎉💸',
        'Kalesh complete. Wallet empty! 😭',
        'Bank ne ghar pe taala laga diya! 🔒',
        'Aukaat dikha di bank ne! 📉',
    ],
    purchase: [
        'Mubarak ho! Property aapki hui! 🎊',
        'Naya ghar, naye khwab! 🏡✨',
        'Investment done. Ab rent aayega! 💰',
        'Smart move, player! 🧠💡',
    ],
    win: [
        'KIRAYAKALESH CHAMPION! 👑🏆',
        'Sabki property, aapki jeb mein! 🤑',
        'Dost khoye, property paayi! 😎',
        'Kalesh master unlocked! 🔥',
    ],
    dice: [
        'Dice ki marzi! 🎲',
        'Bhagwan ne dice fek diya! 🙏🎲',
        'Lucky roll coming up! 🍀',
        'Double trouble? 👯‍♂️🎲',
    ],
};
export function getRandomMessage(category) {
    const messages = FUNNY_MESSAGES[category];
    return messages[Math.floor(Math.random() * messages.length)];
}
//# sourceMappingURL=cards.js.map