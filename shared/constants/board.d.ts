export declare const BOARD_SPACES = 40;
export declare const PROPERTY_GROUPS: {
    readonly BROWN: "brown";
    readonly LIGHT_BLUE: "light-blue";
    readonly PINK: "pink";
    readonly ORANGE: "orange";
    readonly RED: "red";
    readonly YELLOW: "yellow";
    readonly GREEN: "green";
    readonly DARK_BLUE: "dark-blue";
    readonly RAILWAY: "railway";
    readonly UTILITY: "utility";
};
export type PropertyGroup = typeof PROPERTY_GROUPS[keyof typeof PROPERTY_GROUPS];
export interface BoardSpace {
    id: number;
    name: string;
    type: 'property' | 'corner' | 'tax' | 'chance' | 'community-chest' | 'railway' | 'utility';
    group?: PropertyGroup;
    price?: number;
    rent?: number[];
    houseCost?: number;
    hotelCost?: number;
    mortgageValue?: number;
    color?: string;
    description?: string;
}
export declare const BOARD: BoardSpace[];
export declare const PLAYER_COLORS: string[];
export declare const AVATARS: string[];
export declare const STARTING_MONEY = 1500;
export declare const GO_SALARY = 200;
export declare const JAIL_FINE = 50;
export declare const LUXURY_TAX = 100;
export declare const INCOME_TAX = 200;
export declare const INCOME_TAX_PERCENT = 0.1;
//# sourceMappingURL=board.d.ts.map