'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dice1, Dice2, Dice3, Dice4, Dice5, Dice6,
  Users, Crown, Zap, MessageSquare,
  Play, Home,
  ChevronRight, Star, Sparkles, Trophy
} from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { BOARD, AVATARS } from '@shared/constants/board';

const diceFaces = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

const FEATURES = [
  { icon: Users, title: 'Real-time Multiplayer', desc: 'Play with 2-4 friends from anywhere. No downloads, just share a link!' },
  { icon: Zap, title: 'Lightning Fast', desc: 'Server-authoritative game engine with instant synchronization across all devices.' },
  { icon: Crown, title: 'Original Gameplay', desc: 'Indian-themed properties, funny cards, and chaotic mechanics that destroy friendships.' },
  { icon: MessageSquare, title: 'Built-in Chat', desc: 'Trash talk your friends in real-time with our integrated chat system.' },
];

const FOOTER_LINKS = [
  { label: 'How to Play', href: '#how-to-play' },
  { label: 'Rules', href: '#rules' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Terms', href: '#terms' },
];

export default function LandingPage() {
  const [animatedDice, setAnimatedDice] = useState([1, 1]);
  const { createRoom, joinRoom } = useGameStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [createUsername, setCreateUsername] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinUsername, setJoinUsername] = useState('');

  const handleCreateRoom = async () => {
    const username = createUsername.trim() || `Player${Math.floor(Math.random() * 1000)}`;
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    await createRoom(username, avatar);
    setShowCreateModal(false);
    setCreateUsername('');
  };

  const handleJoinRoom = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    const username = joinUsername.trim() || `Player${Math.floor(Math.random() * 1000)}`;
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    await joinRoom(code, username, avatar);
    setShowJoinModal(false);
    setJoinCode('');
    setJoinUsername('');
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedDice([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="fixed top-0 left-0 right-0 z-50 glass px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => { window.location.href = '/'; }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-champagne-500 to-champagne-700 flex items-center justify-center shadow-lg">
              <Dice6 className="w-6 h-6 text-midnight-950" />
            </div>
            <span className="font-display text-2xl font-bold gradient-text">KIRAYAKALESH</span>
          </motion.div>

          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-cream-300 hover:text-champagne-400 transition-colors">Features</a>
            <a href="#how-to-play" className="text-cream-300 hover:text-champagne-400 transition-colors">How to Play</a>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setShowJoinModal(true)} className="btn-secondary text-sm px-4 py-2 hidden sm:flex">
              <Home className="w-4 h-4" /> Join Room
            </button>
            <motion.button
              onClick={() => setShowCreateModal(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-sm px-6 py-2"
            >
              <Play className="w-4 h-4" /> Play Now
            </motion.button>
          </div>
        </div>
      </nav>

      <main className="flex-1 flex flex-col">
        <section className="relative flex-1 flex items-center justify-center px-6 pt-20 pb-16 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-10 w-72 h-72 bg-champagne-500/5 rounded-full blur-3xl animate-pulse-gentle" />
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-champagne-500/5 rounded-full blur-3xl animate-pulse-gentle" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-champagne-500/10 to-transparent rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 max-w-5xl mx-auto w-full text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="mb-8"
            >
              <div className="inline-flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-champagne-500 to-champagne-700 flex items-center justify-center shadow-2xl shadow-champagne-500/25">
                  <Dice6 className="w-12 h-12 text-midnight-950" />
                </div>
                <div className="text-left">
                  <h1 className="font-display text-5xl md:text-7xl font-bold gradient-text leading-tight">
                    KIRAYAKALESH
                  </h1>
                  <p className="text-champagne-400 font-medium mt-1 text-lg">Rent is temporary. Kalesh is permanent.</p>
                </div>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-cream-300 text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed"
              >
                "Roll the dice. Buy the land. Destroy your friendships."
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.6, ease: 'easeOut' }}
              className="mb-12 flex items-center justify-center gap-4"
            >
              {animatedDice.map((value, index) => {
                const DiceIcon = diceFaces[value - 1];
                return (
                  <motion.div
                    key={index}
                    className="dice relative overflow-hidden"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                  >
                    <DiceIcon className="w-10 h-10" />
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
            >
              <motion.button
                onClick={handleCreateRoom}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary px-10 py-4 text-lg gap-3 w-full sm:w-auto"
              >
                <Play className="w-6 h-6" />
                <span>Create Private Room</span>
                <ChevronRight className="w-5 h-5" />
              </motion.button>

              <motion.button
                onClick={handleJoinRoom}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-secondary px-10 py-4 text-lg gap-3 w-full sm:w-auto"
              >
                <Users className="w-6 h-6" />
                <span>Join with Code</span>
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="flex flex-wrap items-center justify-center gap-6 text-cream-500 text-sm"
            >
              <span className="flex items-center gap-2"><Star className="w-4 h-4 text-champagne-500" /> 2-4 Players</span>
              <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-champagne-500" /> Real-time Sync</span>
              <span className="flex items-center gap-2"><Trophy className="w-4 h-4 text-champagne-500" /> No Download</span>
              <span className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-champagne-500" /> Free Forever</span>
            </motion.div>
          </div>
        </section>

        <section id="features" className="py-24 px-6 bg-charcoal-950/50 border-y border-charcoal-800">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold gradient-text mb-4">
                Why KIRAYAKALESH?
              </h2>
              <p className="text-cream-300 text-lg max-w-2xl mx-auto">
                Built for chaos, designed for friendship destruction. Every feature crafted for the ultimate kalesh experience.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURES.map((feature, index) => (
                <motion.article
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="card-hover p-6 group"
                >
                  <div className="w-14 h-14 rounded-xl bg-champagne-500/10 flex items-center justify-center mb-4 group-hover:bg-champagne-500/20 transition-colors">
                    <feature.icon className="w-7 h-7 text-champagne-500" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-cream-100 mb-2">{feature.title}</h3>
                  <p className="text-cream-400 leading-relaxed">{feature.desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-to-play" className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold gradient-text mb-4">
                How to Play
              </h2>
              <p className="text-cream-300 text-lg max-w-2xl mx-auto">
                From zero to kalesh in 4 simple steps. No tutorials needed.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: '01', title: 'Enter Name & Avatar', desc: 'Pick your warrior. Elephant, Tiger, Peacock, or Monkey - choose wisely.' },
                { step: '02', title: 'Create or Join Room', desc: 'Get a 6-digit code. Share it on WhatsApp, Discord, or carrier pigeon.' },
                { step: '03', title: 'Ready Up & Start', desc: 'Wait for friends. Host hits start. The kalesh begins instantly.' },
                { step: '04', title: 'Roll, Buy, Destroy', desc: 'Buy properties. Charge rent. Build hotels. Bankrupt everyone. Win.' },
              ].map((item, index) => (
                <motion.article
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="card p-6 relative"
                >
                  <span className="text-champagne-500 font-mono text-sm font-bold mb-3 block">{item.step}</span>
                  <h3 className="font-display text-xl font-bold text-cream-100 mb-2">{item.title}</h3>
                  <p className="text-cream-400 text-sm leading-relaxed">{item.desc}</p>
                  {index < 3 && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 hidden md:block">
                      <ChevronRight className="w-8 h-8 text-champagne-500/50" />
                    </div>
                  )}
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 px-6 bg-charcoal-950/50 border-y border-charcoal-800">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold gradient-text mb-4">
                The Board
              </h2>
              <p className="text-cream-300 text-lg max-w-2xl mx-auto">
                40 iconic Indian locations. From Chaat Gali to Antilia. Every property tells a story.
              </p>
            </motion.div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-sm">
                <thead>
                  <tr className="border-b border-charcoal-700">
                    <th className="text-left py-3 px-4 font-medium text-champagne-500">#</th>
                    <th className="text-left py-3 px-4 font-medium text-champagne-500">Property</th>
                    <th className="text-left py-3 px-4 font-medium text-champagne-500">Group</th>
                    <th className="text-left py-3 px-4 font-medium text-champagne-500">Price</th>
                    <th className="text-left py-3 px-4 font-medium text-champagne-500">Rent (Base)</th>
                  </tr>
                </thead>
                <tbody>
                  {BOARD.filter(s => s.type === 'property' || s.type === 'railway' || s.type === 'utility').map((space) => (
                    <tr key={space.id} className="border-b border-charcoal-800/50 hover:bg-charcoal-800/50 transition-colors">
                      <td className="py-3 px-4 text-cream-500 font-mono">{space.id}</td>
                      <td className="py-3 px-4 text-cream-100 font-medium">{space.name}</td>
                      <td className="py-3 px-4">
                        {space.group && (
                          <span
                            className="px-2 py-1 rounded-full text-xs font-medium"
                            style={{ backgroundColor: `${space.color}33`, color: space.color }}
                          >
                            {space.group.replace('-', ' ').toUpperCase()}
                          </span>
                        )}
                        {!space.group && space.type === 'railway' && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-700 text-gray-300">RAILWAY</span>
                        )}
                        {!space.group && space.type === 'utility' && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-600/30 text-yellow-400">UTILITY</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-champagne-400 font-mono">Rs{space.price}</td>
                      <td className="py-3 px-4 text-cream-300">
                        {space.rent && space.rent.length > 0 ? `Rs${space.rent[0]}` : space.type === 'utility' ? '4x/10x Dice' : '25/50/100/200'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="py-24 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="card p-12"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold gradient-text mb-4">
                Ready for Kalesh?
              </h2>
              <p className="text-cream-300 text-lg mb-8 max-w-lg mx-auto">
                Your friends are waiting. The dice are ready. The properties are unclaimed.
              </p>
              <motion.button
                onClick={handleCreateRoom}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary px-12 py-4 text-lg gap-3 mx-auto"
              >
                <Play className="w-6 h-6" />
                <span>Start Your Game</span>
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-charcoal-800 py-12 px-6 bg-charcoal-950/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-champagne-500 to-champagne-700 flex items-center justify-center">
                <Dice6 className="w-6 h-6 text-midnight-950" />
              </div>
              <span className="font-display text-xl font-bold gradient-text">KIRAYAKALESH</span>
            </div>
            <p className="text-cream-500 text-sm">Rent is temporary. Kalesh is permanent.</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-cream-500 text-sm mb-6">
            {FOOTER_LINKS.map((link) => (
              <a key={link.label} href={link.href} className="hover:text-champagne-400 transition-colors">
                {link.label}
              </a>
            ))}
          </div>

          <p className="text-cream-600 text-sm text-center">
            Made with heart and lots of coffee for friendship destruction everywhere.
          </p>
        </div>
      </footer>

      {/* Create Room Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-midnight-950/80 backdrop-blur-sm p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-charcoal-900 border border-charcoal-700 rounded-2xl p-8 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-2xl font-bold gradient-text mb-6 text-center">Create Private Room</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-cream-400 mb-2">Your Name</label>
                  <input
                    type="text"
                    value={createUsername}
                    onChange={(e) => setCreateUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-cream-100 focus:outline-none focus:border-champagne-500 transition-colors"
                    autoFocus
                    maxLength={20}
                  />
                </div>
                <div className="text-center text-cream-500 text-sm">
                  Or press Enter for a random name
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 btn-secondary py-3"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRoom}
                  className="flex-1 btn-primary py-3"
                >
                  Create Room
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Join Room Modal */}
      <AnimatePresence>
        {showJoinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-midnight-950/80 backdrop-blur-sm p-4"
            onClick={() => setShowJoinModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-charcoal-900 border border-charcoal-700 rounded-2xl p-8 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-2xl font-bold gradient-text mb-6 text-center">Join Room</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-cream-400 mb-2">Room Code</label>
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-cream-100 font-mono text-center tracking-widest focus:outline-none focus:border-champagne-500 transition-colors"
                    autoFocus
                    maxLength={6}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-cream-400 mb-2">Your Name</label>
                  <input
                    type="text"
                    value={joinUsername}
                    onChange={(e) => setJoinUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full bg-charcoal-800 border border-charcoal-700 rounded-xl px-4 py-3 text-cream-100 focus:outline-none focus:border-champagne-500 transition-colors"
                    maxLength={20}
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setShowJoinModal(false)}
                  className="flex-1 btn-secondary py-3"
                >
                  Cancel
                </button>
                <button
                  onClick={handleJoinRoom}
                  className="flex-1 btn-primary py-3"
                >
                  Join Room
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
