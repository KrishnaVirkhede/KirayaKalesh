import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { Room, Player, GameState, GameSettings, GameLogEntry } from '@shared/types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

interface GameStore {
  // Connection
  socket: Socket | null;
  connected: boolean;
  connecting: boolean;

  // Player
  playerId: string | null;
  username: string | null;
  avatar: string | null;

  // Room
  room: Room | null;
  roomCode: string | null;

  // Game
  gameState: GameState | null;
  currentPlayer: Player | null;

  // UI State
  showCreateRoom: boolean;
  showJoinRoom: boolean;
  showSettings: boolean;
  soundEnabled: boolean;
  animationsEnabled: boolean;

  // Actions
  connect: () => void;
  disconnect: () => void;
  createRoom: (username: string, avatar: string, settings?: Partial<GameSettings>) => Promise<void>;
  joinRoom: (code: string, username: string, avatar: string) => Promise<void>;
  leaveRoom: () => void;
  setReady: (ready: boolean) => void;
  startGame: () => void;
  rollDice: () => void;
  buyProperty: () => void;
  auctionBid: (amount: number) => void;
  auctionPass: () => void;
  buildHouse: (propertyId: number) => void;
  sellHouse: (propertyId: number) => void;
  mortgageProperty: (propertyId: number) => void;
  unmortgageProperty: (propertyId: number) => void;
  drawCard: (type: 'chance' | 'community-chest') => void;
  jailAction: (action: 'pay' | 'roll' | 'card') => void;
  proposeTrade: (tradeData: any) => void;
  respondToTrade: (tradeId: string, accept: boolean) => void;
  endTurn: () => void;
  sendChatMessage: (message: string) => void;
  setShowCreateRoom: (show: boolean) => void;
  setShowJoinRoom: (show: boolean) => void;
  setShowSettings: (show: boolean) => void;
  toggleSound: () => void;
  toggleAnimations: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  socket: null,
  connected: false,
  connecting: false,
  playerId: null,
  username: null,
  avatar: null,
  room: null,
  roomCode: null,
  gameState: null,
  currentPlayer: null,
  showCreateRoom: false,
  showJoinRoom: false,
  showSettings: false,
  soundEnabled: true,
  animationsEnabled: true,

  // Connect to socket server
  connect: () => {
    const { socket, connected, connecting } = get();
    if (socket || connected || connecting) return;

    set({ connecting: true });

    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('Connected to server:', newSocket.id);
      set({ socket: newSocket, connected: true, connecting: false });
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Disconnected:', reason);
      set({ connected: false });
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      set({ connecting: false, connected: false });
    });

    // Room events
    newSocket.on('room:update', (room: Room) => {
      set({ room });
      const playerId = get().playerId;
      if (playerId) {
        const player = room.players.find(p => p.id === playerId);
        if (player) set({ currentPlayer: player });
      }
    });

    // Game events
    newSocket.on('game:state', (gameState: GameState) => {
      set({ gameState });
      const playerId = get().playerId;
      if (playerId) {
        const player = gameState.players.find(p => p.id === playerId);
        if (player) set({ currentPlayer: player });
      }
    });

    // Chat events
    newSocket.on('chat:receive', (message: { playerId: string; username: string; text: string; timestamp: Date }) => {
      // Add to game log or separate chat store
      console.log('Chat message:', message);
    });

    set({ socket: newSocket });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, connected: false, room: null, roomCode: null, gameState: null });
    }
  },

  createRoom: async (username: string, avatar: string, settings?: Partial<GameSettings>) => {
    const { socket } = get();
    if (!socket) return;

    const playerId = `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return new Promise((resolve, reject) => {
      socket.emit('room:create', settings, (response: any) => {
        if (response.error) {
          reject(new Error(response.error));
          return;
        }

        set({
          playerId,
          username,
          avatar,
          room: response.room,
          roomCode: response.room.code,
        });
        resolve();
      });
    });
  },

  joinRoom: async (code: string, username: string, avatar: string) => {
    const { socket } = get();
    if (!socket) return;

    const playerId = `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return new Promise((resolve, reject) => {
      socket.emit('room:join', { code, username, avatar }, (response: any) => {
        if (response.error) {
          reject(new Error(response.error));
          return;
        }

        set({
          playerId,
          username,
          avatar,
          room: response.room,
          roomCode: response.room.code,
        });
        resolve();
      });
    });
  },

  leaveRoom: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('room:leave');
    }
    set({ room: null, roomCode: null, gameState: null, currentPlayer: null });
  },

  setReady: (ready: boolean) => {
    const { socket } = get();
    if (socket) {
      socket.emit('room:ready', ready);
    }
  },

  startGame: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('room:start');
    }
  },

  rollDice: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:rollDice');
    }
  },

  buyProperty: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:buyProperty');
    }
  },

  auctionBid: (amount: number) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:auctionBid', amount);
    }
  },

  auctionPass: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:auctionPass');
    }
  },

  buildHouse: (propertyId: number) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:buildHouse', propertyId);
    }
  },

  sellHouse: (propertyId: number) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:sellHouse', propertyId);
    }
  },

  mortgageProperty: (propertyId: number) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:mortgage', propertyId);
    }
  },

  unmortgageProperty: (propertyId: number) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:unmortgage', propertyId);
    }
  },

  drawCard: (type: 'chance' | 'community-chest') => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:drawCard', type);
    }
  },

  jailAction: (action: 'pay' | 'roll' | 'card') => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:jailAction', action);
    }
  },

  proposeTrade: (tradeData: any) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:trade', tradeData);
    }
  },

  respondToTrade: (tradeId: string, accept: boolean) => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:tradeResponse', tradeId, accept);
    }
  },

  endTurn: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('game:endTurn');
    }
  },

  sendChatMessage: (message: string) => {
    const { socket } = get();
    if (socket) {
      socket.emit('chat:message', message);
    }
  },

  setShowCreateRoom: (show: boolean) => set({ showCreateRoom: show }),
  setShowJoinRoom: (show: boolean) => set({ showJoinRoom: show }),
  setShowSettings: (show: boolean) => set({ showSettings: show }),
  toggleSound: () => set(state => ({ soundEnabled: !state.soundEnabled })),
  toggleAnimations: () => set(state => ({ animationsEnabled: !state.animationsEnabled })),
}));