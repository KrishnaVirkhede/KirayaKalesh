export interface Player {
    id: string;
    username: string;
    avatar: string;
    color: string;
    money: number;
    position: number;
    inJail: boolean;
    jailTurns: number;
    getOutOfJailCards: number;
    properties: Property[];
    isBankrupt: boolean;
    isCurrentTurn: boolean;
    connected: boolean;
    ready: boolean;
}
export interface Property {
    id: number;
    name: string;
    type: 'property' | 'corner' | 'tax' | 'chance' | 'community-chest' | 'railway' | 'utility';
    price: number;
    rent: number[];
    group: string;
    color: string;
    houseCost: number;
    hotelCost: number;
    mortgageValue: number;
    ownerId: string | null;
    houses: number;
    hotel: boolean;
    mortgaged: boolean;
}
export interface GameState {
    id: string;
    players: Player[];
    currentPlayerIndex: number;
    dice: [number, number] | null;
    doublesCount: number;
    board: Property[];
    chanceCards: Card[];
    communityChestCards: Card[];
    chanceDeck: number[];
    communityChestDeck: number[];
    auction: Auction | null;
    trade: Trade | null;
    gameLog: GameLogEntry[];
    status: 'waiting' | 'playing' | 'finished';
    winner: string | null;
    settings: GameSettings;
    createdAt: Date;
    updatedAt: Date;
}
export interface Card {
    id: number;
    text: string;
    type: 'chance' | 'community-chest';
    effect: CardEffect;
}
export interface CardEffect {
    type: 'money' | 'move' | 'jail' | 'getOutOfJail' | 'payEach' | 'receiveEach' | 'repairs';
    value?: number;
    targetPosition?: number;
    relative?: boolean;
}
export interface Auction {
    propertyId: number;
    currentBid: number;
    currentBidderId: string | null;
    bidders: string[];
    timer: number;
    status: 'active' | 'ended';
}
export interface Trade {
    id: string;
    fromPlayerId: string;
    toPlayerId: string;
    offeredProperties: number[];
    requestedProperties: number[];
    offeredMoney: number;
    requestedMoney: number;
    status: 'pending' | 'accepted' | 'declined' | 'countered';
    counterOffer?: Trade;
}
export interface GameLogEntry {
    id: string;
    timestamp: Date;
    playerId: string | null;
    message: string;
    type: 'info' | 'money' | 'property' | 'auction' | 'trade' | 'jail' | 'card' | 'dice';
}
export interface GameSettings {
    minPlayers: number;
    maxPlayers: number;
    startingMoney: number;
    turnTimer: number;
    gameSpeed: 'slow' | 'normal' | 'fast';
    publicRoom: boolean;
    houseRules: HouseRules;
}
export interface HouseRules {
    freeParkingJackpot: boolean;
    auctionOnDecline: boolean;
    doubleSalaryOnGo: boolean;
    unlimitedHouses: boolean;
}
export interface Room {
    id: string;
    code: string;
    hostId: string;
    players: Player[];
    settings: GameSettings;
    status: 'waiting' | 'playing' | 'finished';
    gameState: GameState | null;
    createdAt: Date;
    updatedAt: Date;
}
export interface SocketEvents {
    'room:create': (settings: GameSettings, callback: (response: {
        room: Room;
    } | {
        error: string;
    }) => void) => void;
    'room:join': (code: string, player: {
        username: string;
        avatar: string;
    }, callback: (response: {
        room: Room;
    } | {
        error: string;
    }) => void) => void;
    'room:leave': (callback: () => void) => void;
    'room:ready': (ready: boolean, callback: () => void) => void;
    'room:start': (callback: (response: {
        gameState: GameState;
    } | {
        error: string;
    }) => void) => void;
    'room:update': (room: Room) => void;
    'game:rollDice': (callback: (response: {
        dice: [number, number];
        position: number;
        doubles: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:buyProperty': (callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:auctionBid': (amount: number, callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:auctionPass': (callback: () => void) => void;
    'game:payRent': (callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:buildHouse': (propertyId: number, callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:sellHouse': (propertyId: number, callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:mortgage': (propertyId: number, callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:unmortgage': (propertyId: number, callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:drawCard': (type: 'chance' | 'community-chest', callback: (response: {
        card: Card;
    } | {
        error: string;
    }) => void) => void;
    'game:jailAction': (action: 'pay' | 'roll' | 'card', callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:trade': (trade: Omit<Trade, 'id' | 'status'>, callback: (response: {
        success: boolean;
    } | {
        error: string;
    }) => void) => void;
    'game:tradeResponse': (tradeId: string, accept: boolean, callback: () => void) => void;
    'game:endTurn': (callback: () => void) => void;
    'game:state': (state: GameState) => void;
    'chat:message': (message: string) => void;
    'chat:receive': (message: {
        playerId: string;
        username: string;
        text: string;
        timestamp: Date;
    }) => void;
}
//# sourceMappingURL=index.d.ts.map