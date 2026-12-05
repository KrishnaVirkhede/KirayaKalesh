'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dice1, Dice2, Dice3, Dice4, Dice5, Dice6,
  Users, Crown, Home, RotateCcw, Building,
  MessageSquare, Send, X, Star, Shield, ArrowUp, Minus, Plus, Info
} from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { BOARD } from '@shared/constants/board';
import { Property } from '@shared/types';

const diceFaces = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

const getBoardPosition = (index: number) => {
  if (index === 0) return { top: '0', right: '0' };
  if (index <= 10) return { top: '0', right: `${(index / 10) * 100}%` };
  if (index <= 20) return { top: `${((index - 10) / 10) * 100}%`, right: '100%' };
  if (index <= 30) return { bottom: '0', right: `${((index - 20) / 10) * 100}%` };
  return { bottom: `${((index - 30) / 10) * 100}%`, right: '0' };
};

export default function GameRoomPage() {
  const router = useRouter();
  const {
    gameState,
    currentPlayer,
    room,
    rollDice,
    buyProperty,
    buildHouse,
    sellHouse,
    mortgageProperty,
    unmortgageProperty,
    drawCard,
    jailAction,
    endTurn,
    leaveRoom,
    sendChatMessage
  } = useGameStore();

  const [showBuyModal, setShowBuyModal] = useState<Property | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-midnight-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-champagne-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cream-300 animate-pulse">Loading game...</p>
        </div>
      </div>
    );
  }

  const me = currentPlayer;
  const currentPlayerData = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = me && currentPlayerData && me.id === currentPlayerData.id;
  const canRoll = isMyTurn && !gameState.dice && !me.inJail && !me.isBankrupt;
  const canEndTurn = isMyTurn && gameState.dice && !gameState.auction && !gameState.trade && !me.inJail;

  return (
    <div className="min-h-screen bg-midnight-950 flex flex-col">
      <nav className="glass px-4 py-3 flex items-center justify-between z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => { leaveRoom(); router.push('/'); }} className="p-2 hover:bg-champagne-500/10 rounded-lg transition-colors">
            <Home className="w-5 h-5 text-cream-400" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-champagne-500 to-champagne-700 flex items-center justify-center">
              <Dice6 className="w-6 h-6 text-midnight-950" />
            </div>
            <span className="font-display text-xl font-bold gradient-text">KIRAYAKALESH</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setChatOpen(!chatOpen)} className="p-2 text-cream-500 hover:text-cream-300 hover:bg-champagne-500/10 rounded-lg transition-colors">
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-72 p-4 bg-charcoal-950/30 border-r border-charcoal-800/50 overflow-y-auto">
          <h3 className="text-lg font-display font-bold text-cream-100 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-champagne-500" /> Players
          </h3>
          <div className="space-y-3">
            {gameState.players.map((player) => (
              <div
                key={player.id}
                className={`p-3 rounded-2xl border ${
                  player.id === me?.id
                    ? 'bg-champagne-500/10 border-champagne-500/30'
                    : 'bg-charcoal-900/40 border-charcoal-800/50'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ backgroundColor: player.color + '33' }}>
                    {player.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-cream-100 truncate text-sm">{player.username}</p>
                    <p className="text-champagne-400 font-mono font-bold text-sm">Rs{player.money}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Center Board */}
        <main className="flex-1 flex items-center justify-center p-4 relative">
          <div className="relative w-full max-w-[650px] aspect-square bg-midnight-950 rounded-2xl border-2 border-charcoal-700 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <h3 className="font-display text-3xl font-bold gradient-text mb-2">KIRAYAKALESH</h3>
                <p className="text-cream-400 text-sm">Turn: {currentPlayerData?.username}</p>
              </div>
            </div>

            {BOARD.map((space, index) => {
              const pos = getBoardPosition(index);
              return (
                <div
                  key={index}
                  style={{
                    position: 'absolute',
                    ...pos,
                    width: '10%',
                    height: '10%',
                  }}
                  className="flex items-center justify-center p-0.5 border border-charcoal-800/50 bg-charcoal-900/40"
                >
                  <span className="text-[8px] font-bold text-cream-200 text-center truncate w-full">{space.name}</span>
                </div>
              );
            })}
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="w-80 p-4 bg-charcoal-950/30 border-l border-charcoal-800/50 overflow-y-auto">
          <div className="card p-6 bg-charcoal-900/50 mb-4">
            <h3 className="text-lg font-display font-bold text-cream-100 mb-4">Actions</h3>
            {canRoll && (
              <button onClick={() => rollDice()} className="w-full btn-primary py-4 text-lg">
                Roll Dice
              </button>
            )}
            {canEndTurn && (
              <button onClick={() => endTurn()} className="w-full btn-secondary py-4 text-lg">
                End Turn
              </button>
            )}
            {!canRoll && !canEndTurn && (
              <p className="text-center text-cream-500 py-4">Waiting for turn...</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
