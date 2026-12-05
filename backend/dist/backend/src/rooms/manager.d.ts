import { GameEngine } from '@shared/game-rules/engine';
import { Room, Player, GameSettings, GameState } from '@shared/types';
interface RoomData {
    room: Room;
    engine: GameEngine;
    playerSockets: Map<string, string>;
    socketPlayers: Map<string, string>;
}
export declare function createRoom(hostId: string, hostName: string, hostAvatar: string, settingsOverrides?: Partial<GameSettings>): RoomData;
export declare function getRoom(code: string): RoomData | undefined;
export declare function joinRoom(code: string, playerId: string, username: string, avatar: string, socketId: string): {
    room: Room;
    player: Player;
} | {
    error: string;
};
export declare function leaveRoom(socketId: string): {
    room: Room;
    playerId: string;
} | {
    error: string;
} | null;
export declare function setPlayerReady(code: string, playerId: string, ready: boolean): Room | {
    error: string;
};
export declare function startGame(code: string): {
    gameState: GameState;
} | {
    error: string;
};
export declare function getGameEngine(code: string): GameEngine | null;
export declare function updateRoomState(code: string): Room | null;
export declare function setPlayerConnected(code: string, playerId: string, connected: boolean): Room | null;
export declare function getRoomBySocketId(socketId: string): {
    code: string;
    roomData: RoomData;
} | null;
export declare function getPlayerIdBySocketId(socketId: string): string | null;
export declare function getAllRooms(): Room[];
export {};
//# sourceMappingURL=manager.d.ts.map