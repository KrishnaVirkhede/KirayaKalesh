import { Card } from '../types/index.js';
export declare const CHANCE_CARDS: Card[];
export declare const COMMUNITY_CHEST_CARDS: Card[];
export declare const FUNNY_MESSAGES: {
    rent: string[];
    jail: string[];
    bankrupt: string[];
    purchase: string[];
    win: string[];
    dice: string[];
};
export declare function getRandomMessage(category: keyof typeof FUNNY_MESSAGES): string;
//# sourceMappingURL=cards.d.ts.map