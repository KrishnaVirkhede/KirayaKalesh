"use strict";
// Room Manager - Handles game room creation, joining, and state management
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRoom = createRoom;
exports.getRoom = getRoom;
exports.joinRoom = joinRoom;
exports.leaveRoom = leaveRoom;
exports.setPlayerReady = setPlayerReady;
exports.startGame = startGame;
exports.getGameEngine = getGameEngine;
exports.updateRoomState = updateRoomState;
exports.setPlayerConnected = setPlayerConnected;
exports.getRoomBySocketId = getRoomBySocketId;
exports.getPlayerIdBySocketId = getPlayerIdBySocketId;
exports.getAllRooms = getAllRooms;
const uuid_1 = require("uuid");
const engine_1 = require("@shared/game-rules/engine");
const game_settings_1 = require("@shared/constants/game-settings");
const rooms = new Map();
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}
function createDefaultSettings(overrides = {}) {
    return {
        ...game_settings_1.DEFAULT_SETTINGS,
        ...overrides,
        houseRules: {
            ...game_settings_1.DEFAULT_SETTINGS.houseRules,
            ...overrides.houseRules,
        },
    };
}
function createRoom(hostId, hostName, hostAvatar, settingsOverrides = {}) {
    const code = generateRoomCode();
    const settings = createDefaultSettings(settingsOverrides);
    const hostPlayer = {
        id: hostId,
        username: hostName,
        avatar: hostAvatar,
        color: '#FF4444',
        money: settings.startingMoney,
        position: 0,
        inJail: false,
        jailTurns: 0,
        getOutOfJailCards: 0,
        properties: [],
        isBankrupt: false,
        isCurrentTurn: false,
        connected: true,
        ready: false,
    };
    const room = {
        id: (0, uuid_1.v4)(),
        code,
        hostId,
        players: [hostPlayer],
        settings,
        status: 'waiting',
        gameState: null,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    const roomData = {
        room,
        engine: null, // Will be initialized when game starts
        playerSockets: new Map(),
        socketPlayers: new Map(),
    };
    rooms.set(code, roomData);
    return roomData;
}
function getRoom(code) {
    return rooms.get(code.toUpperCase());
}
function joinRoom(code, playerId, username, avatar, socketId) {
    const roomData = getRoom(code);
    if (!roomData)
        return { error: 'Room not found' };
    const { room } = roomData;
    if (room.status !== 'waiting')
        return { error: 'Game already started' };
    if (room.players.length >= room.settings.maxPlayers)
        return { error: 'Room is full' };
    if (room.players.some(p => p.id === playerId))
        return { error: 'Already in room' };
    const colorIndex = room.players.length;
    const colors = ['#FF4444', '#4488FF', '#44DD44', '#FFDD44'];
    const newPlayer = {
        id: playerId,
        username,
        avatar,
        color: colors[colorIndex],
        money: room.settings.startingMoney,
        position: 0,
        inJail: false,
        jailTurns: 0,
        getOutOfJailCards: 0,
        properties: [],
        isBankrupt: false,
        isCurrentTurn: false,
        connected: true,
        ready: false,
    };
    room.players.push(newPlayer);
    room.updatedAt = new Date();
    roomData.playerSockets.set(playerId, socketId);
    roomData.socketPlayers.set(socketId, playerId);
    return { room, player: newPlayer };
}
function leaveRoom(socketId) {
    for (const [code, roomData] of rooms.entries()) {
        const playerId = roomData.socketPlayers.get(socketId);
        if (playerId) {
            const { room } = roomData;
            const playerIndex = room.players.findIndex(p => p.id === playerId);
            if (playerIndex === -1)
                continue;
            const wasHost = room.hostId === playerId;
            room.players.splice(playerIndex, 1);
            roomData.playerSockets.delete(playerId);
            roomData.socketPlayers.delete(socketId);
            if (room.players.length === 0) {
                rooms.delete(code);
                return { error: 'Room deleted' };
            }
            if (wasHost && room.players.length > 0) {
                room.hostId = room.players[0].id;
            }
            room.updatedAt = new Date();
            return { room, playerId };
        }
    }
    return null;
}
function setPlayerReady(code, playerId, ready) {
    const roomData = getRoom(code);
    if (!roomData)
        return { error: 'Room not found' };
    const player = roomData.room.players.find(p => p.id === playerId);
    if (!player)
        return { error: 'Player not in room' };
    player.ready = ready;
    roomData.room.updatedAt = new Date();
    return roomData.room;
}
function startGame(code) {
    const roomData = getRoom(code);
    if (!roomData)
        return { error: 'Room not found' };
    const { room } = roomData;
    if (room.hostId !== room.players.find(p => p.id === room.hostId)?.id)
        return { error: 'Only host can start' };
    if (room.players.length < room.settings.minPlayers)
        return { error: `Need at least ${room.settings.minPlayers} players` };
    if (room.players.some(p => !p.ready))
        return { error: 'All players must be ready' };
    if (room.status !== 'waiting')
        return { error: 'Game already started' };
    const playerConfigs = room.players.map(p => ({ id: p.id, username: p.username, avatar: p.avatar }));
    const engine = (0, engine_1.createGameEngine)(room.settings, playerConfigs);
    roomData.engine = engine;
    room.status = 'playing';
    room.gameState = engine.getState();
    room.updatedAt = new Date();
    return { gameState: engine.getState() };
}
function getGameEngine(code) {
    const roomData = getRoom(code);
    return roomData?.engine ?? null;
}
function updateRoomState(code) {
    const roomData = getRoom(code);
    if (!roomData || !roomData.engine)
        return null;
    roomData.room.gameState = roomData.engine.getState();
    roomData.room.updatedAt = new Date();
    return roomData.room;
}
function setPlayerConnected(code, playerId, connected) {
    const roomData = getRoom(code);
    if (!roomData)
        return null;
    const player = roomData.room.players.find(p => p.id === playerId);
    if (player) {
        player.connected = connected;
        roomData.room.updatedAt = new Date();
    }
    return roomData.room;
}
function getRoomBySocketId(socketId) {
    for (const [code, roomData] of rooms.entries()) {
        if (roomData.socketPlayers.has(socketId)) {
            return { code, roomData };
        }
    }
    return null;
}
function getPlayerIdBySocketId(socketId) {
    for (const roomData of rooms.values()) {
        const playerId = roomData.socketPlayers.get(socketId);
        if (playerId)
            return playerId;
    }
    return null;
}
function getAllRooms() {
    return Array.from(rooms.values()).map(rd => rd.room);
}
//# sourceMappingURL=manager.js.map