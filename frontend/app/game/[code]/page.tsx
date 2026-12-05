'use client';

import dynamic from 'next/dynamic';

const GameRoom = dynamic(() => import('@/components/game/GameRoom'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-midnight-950">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-champagne-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-cream-300 animate-pulse">Loading game...</p>
      </div>
    </div>
  ),
});

export default function Page() {
  return <GameRoom />;
}
