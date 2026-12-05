// Room Manager - Handles game room creation, joining, and state management

import { v4 as uuidv4 } from 'uuid';
import { GameEngine, createGameEngine } from '@shared/game-rules/engine';
import { Room, Player, GameSettings, GameState } from '@shared/types';
import { DEFAULT_SETTINGS } from '@shared/constants/game-settings';

interface RoomData {
  room: Room;
  engine: GameEngine;
  playerSockets: Map<string, string>; // playerId -> socketId
  socketPlayers: Map<string, string>; // socketId -> playerId
}

const rooms = new Map<string, RoomData>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function createDefaultSettings(overrides: Partial<GameSettings> = {}): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...overrides,
    houseRules: {
      ...DEFAULT_SETTINGS.houseRules,
      ...overrides.houseRules,
    },
  };
}

export function createRoom(hostId: string, hostName: string, hostAvatar: string, settingsOverrides: Partial<GameSettings> = {}): RoomData {
  const code = generateRoomCode();
  const settings = createDefaultSettings(settingsOverrides);
  const hostPlayer: Player = {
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

  const room: Room = {
    id: uuidv4(),
    code,
    hostId,
    players: [hostPlayer],
    settings,
    status: 'waiting',
    gameState: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const roomData: RoomData = {
    room,
    engine: null as any, // Will be initialized when game starts
    playerSockets: new Map(),
    socketPlayers: new Map(),
  };

  rooms.set(code, roomData);
  return roomData;
}

export function getRoom(code: string): RoomData | undefined {
  return rooms.get(code.toUpperCase());
}

export function joinRoom(code: string, playerId: string, username: string, avatar: string, socketId: string): { room: Room; player: Player } | { error: string } {
  const roomData = getRoom(code);
  if (!roomData) return { error: 'Room not found' };

  const { room } = roomData;
  if (room.status !== 'waiting') return { error: 'Game already started' };
  if (room.players.length >= room.settings.maxPlayers) return { error: 'Room is full' };
  if (room.players.some(p => p.id === playerId)) return { error: 'Already in room' };

  const colorIndex = room.players.length;
  const colors = ['#FF4444', '#4488FF', '#44DD44', '#FFDD44'];

  const newPlayer: Player = {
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

export function leaveRoom(socketId: string): { room: Room; playerId: string } | { error: string } | null {
  for (const [code, roomData] of rooms.entries()) {
    const playerId = roomData.socketPlayers.get(socketId);
    if (playerId) {
      const { room } = roomData;
      const playerIndex = room.players.findIndex(p => p.id === playerId);
      if (playerIndex === -1) continue;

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

export function setPlayerReady(code: string, playerId: string, ready: boolean): Room | { error: string } {
  const roomData = getRoom(code);
  if (!roomData) return { error: 'Room not found' };

  const player = roomData.room.players.find(p => p.id === playerId);
  if (!player) return { error: 'Player not in room' };

  player.ready = ready;
  roomData.room.updatedAt = new Date();
  return roomData.room;
}

export function startGame(code: string): { gameState: GameState } | { error: string } {
  const roomData = getRoom(code);
  if (!roomData) return { error: 'Room not found' };

  const { room } = roomData;
  if (room.hostId !== room.players.find(p => p.id === room.hostId)?.id) return { error: 'Only host can start' };
  if (room.players.length < room.settings.minPlayers) return { error: `Need at least ${room.settings.minPlayers} players` };
  if (room.players.some(p => !p.ready)) return { error: 'All players must be ready' };
  if (room.status !== 'waiting') return { error: 'Game already started' };

  const playerConfigs = room.players.map(p => ({ id: p.id, username: p.username, avatar: p.avatar }));
  const engine = createGameEngine(room.settings, playerConfigs);
  roomData.engine = engine;

  room.status = 'playing';
  room.gameState = engine.getState();
  room.updatedAt = new Date();

  return { gameState: engine.getState() };
}

export function getGameEngine(code: string): GameEngine | null {
  const roomData = getRoom(code);
  return roomData?.engine ?? null;
}

export function updateRoomState(code: string): Room | null {
  const roomData = getRoom(code);
  if (!roomData || !roomData.engine) return null;

  roomData.room.gameState = roomData.engine.getState();
  roomData.room.updatedAt = new Date();
  return roomData.room;
}

export function setPlayerConnected(code: string, playerId: string, connected: boolean): Room | null {
  const roomData = getRoom(code);
  if (!roomData) return null;

  const player = roomData.room.players.find(p => p.id === playerId);
  if (player) {
    player.connected = connected;
    roomData.room.updatedAt = new Date();
  }
  return roomData.room;
}

export function getRoomBySocketId(socketId: string): { code: string; roomData: RoomData } | null {
  for (const [code, roomData] of rooms.entries()) {
    if (roomData.socketPlayers.has(socketId)) {
      return { code, roomData };
    }
  }
  return null;
}

export function getPlayerIdBySocketId(socketId: string): string | null {
  for (const roomData of rooms.values()) {
    const playerId = roomData.socketPlayers.get(socketId);
    if (playerId) return playerId;
  }
  return null;
}

export function getAllRooms(): Room[] {
  return Array.from(rooms.values()).map(rd => rd.room);
}