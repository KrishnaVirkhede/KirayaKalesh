import { Player, GameState, Card, GameSettings, Auction, Trade } from '../types/index.js';
export declare class GameEngine {
    private state;
    constructor(settings: GameSettings, playerConfigs: {
        id: string;
        username: string;
        avatar: string;
    }[]);
    private createInitialState;
    private shuffleDeck;
    getState(): GameState;
    rollDice(playerId: string): {
        dice: [number, number];
        position: number;
        doubles: boolean;
        extraTurn: boolean;
        goToJail: boolean;
    } | {
        error: string;
    };
    private movePlayer;
    buyProperty(playerId: string): {
        success: boolean;
    } | {
        error: string;
    };
    private collectRent;
    private countPlayerUtilities;
    private countPlayerRailways;
    private ownsFullColorGroup;
    private payTax;
    drawCard(playerId: string, type: 'chance' | 'community-chest'): Card | {
        error: string;
    };
    private executeCardEffect;
    private sendToJail;
    jailAction(playerId: string, action: 'pay' | 'roll' | 'card'): {
        success: boolean;
    } | {
        error: string;
    };
    private payJailFine;
    buildHouse(playerId: string, propertyId: number): {
        success: boolean;
    } | {
        error: string;
    };
    sellHouse(playerId: string, propertyId: number): {
        success: boolean;
    } | {
        error: string;
    };
    mortgageProperty(playerId: string, propertyId: number): {
        success: boolean;
    } | {
        error: string;
    };
    unmortgageProperty(playerId: string, propertyId: number): {
        success: boolean;
    } | {
        error: string;
    };
    startAuction(propertyId: number): Auction;
    auctionBid(playerId: string, amount: number): {
        success: boolean;
    } | {
        error: string;
    };
    auctionPass(playerId: string): void;
    private endAuction;
    proposeTrade(trade: Omit<Trade, 'id' | 'status'>): {
        success: boolean;
    } | {
        error: string;
    };
    respondToTrade(tradeId: string, playerId: string, accept: boolean): {
        success: boolean;
    } | {
        error: string;
    };
    private executeTrade;
    private checkBankruptcy;
    private handleBankruptcy;
    endTurn(): void;
    private calculatePlayerWorth;
    private addLog;
    getPlayerState(playerId: string): Player | null;
    getPublicState(): Omit<GameState, 'chanceDeck' | 'communityChestDeck'>;
}
export declare function createGameEngine(settings: GameSettings, playerConfigs: {
    id: string;
    username: string;
    avatar: string;
}[]): GameEngine;
//# sourceMappingURL=engine.d.ts.map