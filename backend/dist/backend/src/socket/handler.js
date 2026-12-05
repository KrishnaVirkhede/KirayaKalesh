"use strict";
// Socket.IO Event Handler
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocketHandlers = setupSocketHandlers;
const manager_1 = require("../rooms/manager");
let socketIO;
function setupSocketHandlers(io) {
    socketIO = io;
    io.on('connection', (socket) => {
        console.log(`Client connected: ${socket.id}`);
        // ========== ROOM EVENTS ==========
        socket.on('room:create', (settings, callback) => {
            try {
                const playerId = socket.playerId || `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                socket.playerId = playerId;
                const roomData = (0, manager_1.createRoom)(playerId, `Player_${playerId.slice(-4)}`, '🐘', settings);
                roomData.playerSockets.set(playerId, socket.id);
                roomData.socketPlayers.set(socket.id, playerId);
                socket.roomCode = roomData.room.code;
                socket.join(roomData.room.code);
                callback({ room: roomData.room });
                console.log(`Room created: ${roomData.room.code} by ${playerId}`);
            }
            catch (error) {
                callback({ error: 'Failed to create room' });
            }
        });
        socket.on('room:join', (data, callback) => {
            try {
                const playerId = socket.playerId || `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                socket.playerId = playerId;
                const result = (0, manager_1.joinRoom)(data.code.toUpperCase(), playerId, data.username, data.avatar, socket.id);
                if ('error' in result) {
                    callback({ error: result.error });
                    return;
                }
                socket.roomCode = result.room.code;
                socket.join(result.room.code);
                callback({ room: result.room });
                // Notify others in room
                socket.to(result.room.code).emit('room:update', result.room);
                console.log(`Player ${data.username} joined room: ${result.room.code}`);
            }
            catch (error) {
                callback({ error: 'Failed to join room' });
            }
        });
        socket.on('room:leave', (callback) => {
            handleLeaveRoom(socket, callback);
        });
        socket.on('room:ready', (ready, callback) => {
            if (!socket.roomCode || !socket.playerId) {
                callback?.();
                return;
            }
            const result = (0, manager_1.setPlayerReady)(socket.roomCode, socket.playerId, ready);
            if ('error' in result) {
                callback?.();
                return;
            }
            socketIO.to(socket.roomCode).emit('room:update', result);
            callback?.();
        });
        socket.on('room:start', (callback) => {
            if (!socket.roomCode) {
                callback?.({ error: 'Not in a room' });
                return;
            }
            const result = (0, manager_1.startGame)(socket.roomCode);
            if ('error' in result) {
                callback?.({ error: result.error });
                return;
            }
            socketIO.to(socket.roomCode).emit('game:state', result.gameState);
            callback?.({ gameState: result.gameState });
        });
        socket.on('room:get', (callback) => {
            if (!socket.roomCode) {
                callback?.({ error: 'Not in a room' });
                return;
            }
            const roomData = (0, manager_1.getAllRooms)().find(r => r.code === socket.roomCode);
            if (roomData) {
                callback({ room: roomData });
            }
            else {
                callback({ error: 'Room not found' });
            }
        });
        // ========== GAME EVENTS ==========
        socket.on('game:rollDice', (callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.rollDice(playerId));
        });
        socket.on('game:buyProperty', (callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.buyProperty(playerId));
        });
        socket.on('game:auctionBid', (amount, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.auctionBid(playerId, amount));
        });
        socket.on('game:auctionPass', (callback) => {
            handleGameAction(socket, callback, (engine, playerId) => {
                engine.auctionPass(playerId);
                return { success: true };
            });
        });
        socket.on('game:buildHouse', (propertyId, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.buildHouse(playerId, propertyId));
        });
        socket.on('game:sellHouse', (propertyId, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.sellHouse(playerId, propertyId));
        });
        socket.on('game:mortgage', (propertyId, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.mortgageProperty(playerId, propertyId));
        });
        socket.on('game:unmortgage', (propertyId, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.unmortgageProperty(playerId, propertyId));
        });
        socket.on('game:drawCard', (type, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.drawCard(playerId, type));
        });
        socket.on('game:jailAction', (action, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.jailAction(playerId, action));
        });
        socket.on('game:trade', (tradeData, callback) => {
            handleGameAction(socket, callback, (engine, playerId) => engine.proposeTrade({ ...tradeData, fromPlayerId: playerId }));
        });
        socket.on('game:tradeResponse', (tradeId, accept, callback) => {
            if (!socket.roomCode || !socket.playerId) {
                callback?.({ error: 'Not in a game' });
                return;
            }
            const engine = (0, manager_1.getGameEngine)(socket.roomCode);
            if (!engine) {
                callback?.({ error: 'Game not found' });
                return;
            }
            const result = engine.respondToTrade(tradeId, socket.playerId, accept);
            if ('error' in result) {
                callback?.({ error: result.error });
                return;
            }
            (0, manager_1.updateRoomState)(socket.roomCode);
            socketIO.to(socket.roomCode).emit('game:state', engine.getPublicState());
            callback?.({ success: true });
        });
        socket.on('game:endTurn', (callback) => {
            if (!socket.roomCode || !socket.playerId) {
                callback?.();
                return;
            }
            const engine = (0, manager_1.getGameEngine)(socket.roomCode);
            if (!engine) {
                callback?.();
                return;
            }
            engine.endTurn();
            (0, manager_1.updateRoomState)(socket.roomCode);
            socketIO.to(socket.roomCode).emit('game:state', engine.getPublicState());
            callback?.();
        });
        // ========== CHAT ==========
        socket.on('chat:message', (message) => {
            if (!socket.roomCode || !socket.playerId)
                return;
            const roomData = (0, manager_1.getAllRooms)().find(r => r.code === socket.roomCode);
            if (!roomData)
                return;
            const player = roomData.players.find(p => p.id === socket.playerId);
            if (!player)
                return;
            socketIO.to(socket.roomCode).emit('chat:receive', {
                playerId: socket.playerId,
                username: player.username,
                text: message,
                timestamp: new Date(),
            });
        });
        // ========== DISCONNECT ==========
        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
            handleLeaveRoom(socket, socketIO);
        });
    });
}
function handleGameAction(socket, callback, action) {
    if (!socket.roomCode || !socket.playerId) {
        callback?.({ error: 'Not in a game' });
        return;
    }
    const engine = (0, manager_1.getGameEngine)(socket.roomCode);
    if (!engine) {
        callback?.({ error: 'Game not found' });
        return;
    }
    const result = action(engine, socket.playerId);
    if (result && 'error' in result) {
        callback?.({ error: result.error });
        return;
    }
    (0, manager_1.updateRoomState)(socket.roomCode);
    socketIO.to(socket.roomCode).emit('game:state', engine.getPublicState());
    callback?.(result);
}
function handleLeaveRoom(socket, io, callback) {
    if (!socket.roomCode) {
        callback?.();
        return;
    }
    const code = socket.roomCode;
    const result = (0, manager_1.leaveRoom)(socket.id);
    if (result && 'room' in result) {
        socket.leave(code);
        io.to(code).emit('room:update', result.room);
    }
    socket.roomCode = undefined;
    callback?.();
}
//# sourceMappingURL=handler.js.map