import { GameSettings, HouseRules } from '../types/index.js';
export declare const DEFAULT_HOUSE_RULES: HouseRules;
export declare const DEFAULT_SETTINGS: GameSettings;
export declare const GAME_SPEEDS: {
    readonly slow: {
        readonly turnTimer: 120;
        readonly animationMultiplier: 1.5;
    };
    readonly normal: {
        readonly turnTimer: 60;
        readonly animationMultiplier: 1;
    };
    readonly fast: {
        readonly turnTimer: 30;
        readonly animationMultiplier: 0.5;
    };
};
//# sourceMappingURL=game-settings.d.ts.map