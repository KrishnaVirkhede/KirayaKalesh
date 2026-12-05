'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Crown,
  Settings,
  Play,
  ArrowLeft,
  CheckCircle2,
  Copy,
  MessageSquare,
  Send
} from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';

export default function LobbyPage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  const {
    room,
    playerId,
    connected,
    connect,
    setReady,
    startGame,
    leaveRoom,
    gameState
  } = useGameStore();

  useEffect(() => {
    if (!connected) {
      connect();
    }
  }, [connected, connect]);

  useEffect(() => {
    // If game has started, redirect to game page
    if (gameState && gameState.status === 'playing') {
      router.push(`/game/${code}`);
    }
  }, [gameState, code, router]);

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-midnight-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-champagne-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-300 animate-pulse">Loading lobby...</p>
        </div>
      </div>
    );
  }

  const isHost = room.hostId === playerId;
  const me = room.players.find(p => p.id === playerId);
  const allReady = room.players.length >= room.settings.minPlayers && room.players.every(p => p.ready);

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    alert('Room code copied!');
  };

  const handleLeave = () => {
    leaveRoom();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-midnight-950 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={handleLeave}
            className="flex items-center gap-2 text-cream-400 hover:text-champagne-400 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Home
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:items-center"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold gradient-text mb-2">Lobby Waiting</h1>
            <div className="flex items-center gap-3 bg-charcoal-900/50 border border-charcoal-800 px-4 py-2 rounded-xl">
              <span className="text-cream-500 text-sm uppercase tracking-widest font-medium">Room Code</span>
              <span className="text-2xl font-mono font-bold text-champagne-500">{code}</span>
              <button onClick={copyCode} className="p-2 hover:bg-charcoal-800 rounded-lg transition-colors group">
                <Copy className="w-5 h-5 text-cream-500 group-hover:text-champagne-400" />
              </button>
            </div>
          </motion.div>

          <div className="w-32 hidden md:block" /> {/* Spacer */}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Players List */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <section className="card p-8 bg-charcoal-950/40 backdrop-blur-xl border-charcoal-800/50">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display font-bold text-cream-100 flex items-center gap-3">
                  <Users className="w-6 h-6 text-champagne-500" />
                  Players ({room.players.length}/{room.settings.maxPlayers})
                </h2>
                <span className="text-cream-500 text-sm font-medium">
                  Min. {room.settings.minPlayers} required
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {room.players.map((player, index) => (
                    <motion.div
                      key={player.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`relative flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${
                        player.id === playerId
                          ? 'bg-champagne-500/10 border-champagne-500/30'
                          : 'bg-charcoal-900/30 border-charcoal-800/50'
                      }`}
                    >
                      <div
                        className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shadow-inner"
                        style={{ backgroundColor: player.color + '22' }}
                      >
                        {player.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-cream-100 truncate text-lg">
                            {player.username}
                          </span>
                          {room.hostId === player.id && (
                            <Crown className="w-4 h-4 text-yellow-500 shrink-0" />
                          )}
                          {player.id === playerId && (
                            <span className="text-[10px] bg-champagne-500 text-midnight-950 px-1.5 py-0.5 rounded font-bold uppercase">You</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {player.ready ? (
                            <span className="flex items-center gap-1.5 text-green-400 text-xs font-bold uppercase tracking-wider">
                              <CheckCircle2 className="w-3 h-3" /> Ready
                            </span>
                          ) : (
                            <span className="text-cream-600 text-xs font-medium uppercase tracking-wider">
                              Waiting...
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Empty slots */}
                {Array.from({ length: Math.max(0, room.settings.maxPlayers - room.players.length) }).map((_, i) => (
                  <div key={`empty-${i}`} className="border-2 border-dashed border-charcoal-800/30 rounded-2xl h-24 flex items-center justify-center">
                    <span className="text-charcoal-700 font-medium italic">Empty Slot</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Actions Bar */}
            <div className="card p-6 flex flex-col sm:flex-row items-center justify-between gap-6 bg-charcoal-950/60 border-champagne-500/20 shadow-2xl shadow-champagne-500/5">
              <div className="text-center sm:text-left">
                <p className="text-cream-400 text-sm mb-1">Status</p>
                <p className="text-cream-100 font-bold">
                  {allReady
                    ? (isHost ? 'Everyone is ready! Start the kalesh.' : 'Waiting for host to start...')
                    : `${room.players.filter(p => p.ready).length} / ${room.players.length} players ready`}
                </p>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setReady(!me?.ready)}
                  className={`flex-1 sm:flex-none px-8 py-3 rounded-xl font-bold transition-all ${
                    me?.ready
                      ? 'bg-charcoal-800 text-cream-300 border border-charcoal-700'
                      : 'bg-cream-100 text-midnight-950'
                  }`}
                >
                  {me?.ready ? 'Not Ready' : 'Ready Up'}
                </motion.button>

                {isHost && (
                  <motion.button
                    whileHover={allReady ? { scale: 1.05, y: -2 } : {}}
                    whileTap={allReady ? { scale: 0.95 } : {}}
                    disabled={!allReady}
                    onClick={startGame}
                    className={`flex-1 sm:flex-none px-10 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                      allReady
                        ? 'bg-gradient-to-r from-champagne-500 to-champagne-600 text-midnight-950 shadow-lg shadow-champagne-500/20'
                        : 'bg-charcoal-900 text-charcoal-700 cursor-not-allowed opacity-50'
                    }`}
                  >
                    <Play className="w-5 h-5 fill-current" /> Start Game
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar: Settings & Chat */}
          <div className="flex flex-col gap-8">
            <section className="card p-6 bg-charcoal-900/40 border-charcoal-800">
              <h3 className="text-xl font-display font-bold text-cream-100 mb-6 flex items-center gap-3">
                <Settings className="w-5 h-5 text-champagne-500" />
                Game Rules
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-charcoal-950/40">
                  <span className="text-cream-400 text-sm">Starting Money</span>
                  <span className="text-champagne-400 font-mono font-bold">₹{room.settings.startingMoney}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-charcoal-950/40">
                  <span className="text-cream-400 text-sm">Turn Timer</span>
                  <span className="text-champagne-400 font-mono font-bold">{room.settings.turnTimer}s</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-charcoal-950/40">
                  <span className="text-cream-400 text-sm">Speed</span>
                  <span className="text-champagne-400 font-bold uppercase text-xs tracking-widest">{room.settings.gameSpeed}</span>
                </div>

                <div className="pt-4 border-t border-charcoal-800">
                  <p className="text-xs font-bold text-charcoal-600 uppercase tracking-widest mb-3">House Rules</p>
                  <div className="flex flex-wrap gap-2">
                    {room.settings.houseRules.doubleSalaryOnGo && (
                      <span className="text-[10px] bg-charcoal-800 text-cream-400 px-2 py-1 rounded font-bold border border-charcoal-700">2X SALARY</span>
                    )}
                    {room.settings.houseRules.auctionOnDecline && (
                      <span className="text-[10px] bg-charcoal-800 text-cream-400 px-2 py-1 rounded font-bold border border-charcoal-700">AUTO AUCTION</span>
                    )}
                    {room.settings.houseRules.freeParkingJackpot && (
                      <span className="text-[10px] bg-charcoal-800 text-cream-400 px-2 py-1 rounded font-bold border border-charcoal-700">PARKING JACKPOT</span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="card flex-1 flex flex-col p-6 bg-charcoal-900/40 border-charcoal-800 min-h-[400px]">
              <h3 className="text-xl font-display font-bold text-cream-100 mb-6 flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-champagne-500" />
                Lobby Chat
              </h3>

              <div className="flex-1 bg-charcoal-950/40 rounded-xl p-4 mb-4 overflow-y-auto max-h-[300px] border border-charcoal-800/50">
                <p className="text-charcoal-600 text-xs text-center italic mb-4">
                  Chat is active. Be nice (or not, it's Kalesh).
                </p>
                {/* Chat messages would go here */}
              </div>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-cream-100 text-sm focus:outline-none focus:border-champagne-500/50 transition-colors pr-12"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-champagne-500 hover:text-champagne-400 transition-colors">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
