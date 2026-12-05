// Default Game Settings

import { GameSettings, HouseRules } from '../types/index.js';

export const DEFAULT_HOUSE_RULES: HouseRules = {
  freeParkingJackpot: false,
  auctionOnDecline: true,
  doubleSalaryOnGo: false,
  unlimitedHouses: false,
};

export const DEFAULT_SETTINGS: GameSettings = {
  minPlayers: 2,
  maxPlayers: 4,
  startingMoney: 1500,
  turnTimer: 60,
  gameSpeed: 'normal',
  publicRoom: false,
  houseRules: DEFAULT_HOUSE_RULES,
};

export const GAME_SPEEDS = {
  slow: { turnTimer: 120, animationMultiplier: 1.5 },
  normal: { turnTimer: 60, animationMultiplier: 1.0 },
  fast: { turnTimer: 30, animationMultiplier: 0.5 },
} as const;