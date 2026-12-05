// KIRAYAKALESH Board Configuration
// Original property names and board layout - NO Monopoly trademarks

export const BOARD_SPACES = 40;

export const PROPERTY_GROUPS = {
  BROWN: 'brown',
  LIGHT_BLUE: 'light-blue',
  PINK: 'pink',
  ORANGE: 'orange',
  RED: 'red',
  YELLOW: 'yellow',
  GREEN: 'green',
  DARK_BLUE: 'dark-blue',
  RAILWAY: 'railway',
  UTILITY: 'utility',
} as const;

export type PropertyGroup = typeof PROPERTY_GROUPS[keyof typeof PROPERTY_GROUPS];

export interface BoardSpace {
  id: number;
  name: string;
  type: 'property' | 'corner' | 'tax' | 'chance' | 'community-chest' | 'railway' | 'utility';
  group?: PropertyGroup;
  price?: number;
  rent?: number[];
  houseCost?: number;
  hotelCost?: number;
  mortgageValue?: number;
  color?: string;
  description?: string;
}

// Original KIRAYAKALESH Board - 40 Spaces
export const BOARD: BoardSpace[] = [
  // Corner 0 - START/GO
  {
    id: 0,
    name: 'START',
    type: 'corner',
    description: 'Collect ₹200 salary as you pass',
  },
  // Brown Properties
  {
    id: 1,
    name: 'Chaat Gali',
    type: 'property',
    group: PROPERTY_GROUPS.BROWN,
    price: 60,
    rent: [2, 10, 30, 90, 160, 250],
    houseCost: 50,
    hotelCost: 50,
    mortgageValue: 30,
    color: '#8B4513',
    description: 'Spicy street food paradise',
  },
  {
    id: 2,
    name: 'Community Chest',
    type: 'community-chest',
  },
  {
    id: 3,
    name: 'Gol Gappa Junction',
    type: 'property',
    group: PROPERTY_GROUPS.BROWN,
    price: 60,
    rent: [4, 20, 60, 180, 320, 450],
    houseCost: 50,
    hotelCost: 50,
    mortgageValue: 30,
    color: '#8B4513',
    description: 'Tangy water bombs await',
  },
  {
    id: 4,
    name: 'Income Tax',
    type: 'tax',
    description: 'Pay ₹200 or 10% of total worth',
  },
  // Railways
  {
    id: 5,
    name: 'Rajdhani Express',
    type: 'railway',
    price: 200,
    rent: [25, 50, 100, 200],
    mortgageValue: 100,
    color: '#333333',
    description: 'India\'s premium rail network',
  },
  // Light Blue Properties
  {
    id: 6,
    name: 'Chai Tapri',
    type: 'property',
    group: PROPERTY_GROUPS.LIGHT_BLUE,
    price: 100,
    rent: [6, 30, 90, 270, 400, 550],
    houseCost: 50,
    hotelCost: 50,
    mortgageValue: 50,
    color: '#87CEEB',
    description: 'Cutting chai, gossip free',
  },
  {
    id: 7,
    name: 'Chance',
    type: 'chance',
  },
  {
    id: 8,
    name: 'Bun Maska Corner',
    type: 'property',
    group: PROPERTY_GROUPS.LIGHT_BLUE,
    price: 100,
    rent: [6, 30, 90, 270, 400, 550],
    houseCost: 50,
    hotelCost: 50,
    mortgageValue: 50,
    color: '#87CEEB',
    description: 'Butter toast dreams',
  },
  {
    id: 9,
    name: 'Irani Cafe',
    type: 'property',
    group: PROPERTY_GROUPS.LIGHT_BLUE,
    price: 120,
    rent: [8, 40, 100, 300, 450, 600],
    houseCost: 50,
    hotelCost: 50,
    mortgageValue: 60,
    color: '#87CEEB',
    description: 'Brun maska & chai legacy',
  },
  // Corner 10 - JAIL
  {
    id: 10,
    name: 'JAIL / VISITING',
    type: 'corner',
    description: 'Just visiting? Enjoy the stay!',
  },
  // Pink Properties
  {
    id: 11,
    name: 'Bandra Bandstand',
    type: 'property',
    group: PROPERTY_GROUPS.PINK,
    price: 140,
    rent: [10, 50, 150, 450, 625, 750],
    houseCost: 100,
    hotelCost: 100,
    mortgageValue: 70,
    color: '#FF69B4',
    description: 'Celebrity jogging territory',
  },
  {
    id: 12,
    name: 'Electric Company',
    type: 'utility',
    price: 150,
    rent: [4, 10],
    mortgageValue: 75,
    color: '#FFFF00',
    description: 'Bijli bill shock guaranteed',
  },
  {
    id: 13,
    name: 'Juhu Beach',
    type: 'property',
    group: PROPERTY_GROUPS.PINK,
    price: 140,
    rent: [10, 50, 150, 450, 625, 750],
    houseCost: 100,
    hotelCost: 100,
    mortgageValue: 70,
    color: '#FF69B4',
    description: 'Sunset bhel puri vibes',
  },
  {
    id: 14,
    name: 'Marine Drive',
    type: 'property',
    group: PROPERTY_GROUPS.PINK,
    price: 160,
    rent: [12, 60, 180, 500, 700, 900],
    houseCost: 100,
    hotelCost: 100,
    mortgageValue: 80,
    color: '#FF69B4',
    description: 'Queen\'s Necklace sparkle',
  },
  {
    id: 15,
    name: 'Shatabdi Express',
    type: 'railway',
    price: 200,
    rent: [25, 50, 100, 200],
    mortgageValue: 100,
    color: '#333333',
    description: 'Speed meets comfort',
  },
  // Orange Properties
  {
    id: 16,
    name: 'Sarojini Market',
    type: 'property',
    group: PROPERTY_GROUPS.ORANGE,
    price: 180,
    rent: [14, 70, 200, 550, 750, 950],
    houseCost: 100,
    hotelCost: 100,
    mortgageValue: 90,
    color: '#FFA500',
    description: 'Bargain hunter\'s paradise',
  },
  {
    id: 17,
    name: 'Community Chest',
    type: 'community-chest',
  },
  {
    id: 18,
    name: 'Colaba Causeway',
    type: 'property',
    group: PROPERTY_GROUPS.ORANGE,
    price: 180,
    rent: [14, 70, 200, 550, 750, 950],
    houseCost: 100,
    hotelCost: 100,
    mortgageValue: 90,
    color: '#FFA500',
    description: 'Tourist trap, local treasure',
  },
  {
    id: 19,
    name: 'Linking Road',
    type: 'property',
    group: PROPERTY_GROUPS.ORANGE,
    price: 200,
    rent: [16, 80, 220, 600, 800, 1000],
    houseCost: 100,
    hotelCost: 100,
    mortgageValue: 100,
    color: '#FFA500',
    description: 'Shopping never sleeps',
  },
  // Corner 20 - FREE PARKING
  {
    id: 20,
    name: 'FREE PARKING',
    type: 'corner',
    description: 'Jackpot zone! (House rules apply)',
  },
  // Red Properties
  {
    id: 21,
    name: 'CP Connaught Place',
    type: 'property',
    group: PROPERTY_GROUPS.RED,
    price: 220,
    rent: [18, 90, 250, 700, 875, 1050],
    houseCost: 150,
    hotelCost: 150,
    mortgageValue: 110,
    color: '#FF0000',
    description: 'Heart of Delhi beats here',
  },
  {
    id: 22,
    name: 'Chance',
    type: 'chance',
  },
  {
    id: 23,
    name: 'Khan Market',
    type: 'property',
    group: PROPERTY_GROUPS.RED,
    price: 220,
    rent: [18, 90, 250, 700, 875, 1050],
    houseCost: 150,
    hotelCost: 150,
    mortgageValue: 110,
    color: '#FF0000',
    description: 'Posh books & overpriced coffee',
  },
  {
    id: 24,
    name: 'Hauz Khas Village',
    type: 'property',
    group: PROPERTY_GROUPS.RED,
    price: 240,
    rent: [20, 100, 300, 750, 925, 1100],
    houseCost: 150,
    hotelCost: 150,
    mortgageValue: 120,
    color: '#FF0000',
    description: 'Deer park & pub crawl',
  },
  {
    id: 25,
    name: 'Duronto Express',
    type: 'railway',
    price: 200,
    rent: [25, 50, 100, 200],
    mortgageValue: 100,
    color: '#333333',
    description: 'Non-stop to destination',
  },
  // Yellow Properties
  {
    id: 26,
    name: 'MG Road Bangalore',
    type: 'property',
    group: PROPERTY_GROUPS.YELLOW,
    price: 260,
    rent: [22, 110, 330, 800, 975, 1150],
    houseCost: 150,
    hotelCost: 150,
    mortgageValue: 130,
    color: '#FFD700',
    description: 'Pub capital of India',
  },
  {
    id: 27,
    name: 'FC Road Pune',
    type: 'property',
    group: PROPERTY_GROUPS.YELLOW,
    price: 260,
    rent: [22, 110, 330, 800, 975, 1150],
    houseCost: 150,
    hotelCost: 150,
    mortgageValue: 130,
    color: '#FFD700',
    description: 'Student budget, big dreams',
  },
  {
    id: 28,
    name: 'Water Works',
    type: 'utility',
    price: 150,
    rent: [4, 10],
    mortgageValue: 75,
    color: '#00BFFF',
    description: 'Paani ka bill, tension ka mahol',
  },
  {
    id: 29,
    name: 'Park Street Kolkata',
    type: 'property',
    group: PROPERTY_GROUPS.YELLOW,
    price: 280,
    rent: [24, 120, 360, 850, 1025, 1200],
    houseCost: 150,
    hotelCost: 150,
    mortgageValue: 140,
    color: '#FFD700',
    description: 'Christmas lights all year',
  },
  // Corner 30 - GO TO JAIL
  {
    id: 30,
    name: 'GO TO JAIL',
    type: 'corner',
    description: 'Direct entry. Do not pass START.',
  },
  // Green Properties
  {
    id: 31,
    name: 'Koregaon Park',
    type: 'property',
    group: PROPERTY_GROUPS.GREEN,
    price: 300,
    rent: [26, 130, 390, 900, 1100, 1275],
    houseCost: 200,
    hotelCost: 200,
    mortgageValue: 150,
    color: '#008000',
    description: 'Osho vibes & brunch goals',
  },
  {
    id: 32,
    name: 'Indiranagar',
    type: 'property',
    group: PROPERTY_GROUPS.GREEN,
    price: 300,
    rent: [26, 130, 390, 900, 1100, 1275],
    houseCost: 200,
    hotelCost: 200,
    mortgageValue: 150,
    color: '#008000',
    description: 'Bangalore\'s coolest hood',
  },
  {
    id: 33,
    name: 'Community Chest',
    type: 'community-chest',
  },
  {
    id: 34,
    name: 'Jayanagar',
    type: 'property',
    group: PROPERTY_GROUPS.GREEN,
    price: 320,
    rent: [28, 150, 450, 1000, 1200, 1400],
    houseCost: 200,
    hotelCost: 200,
    mortgageValue: 160,
    color: '#008000',
    description: 'Tree-lined boulevards',
  },
  {
    id: 35,
    name: 'Vande Bharat Express',
    type: 'railway',
    price: 200,
    rent: [25, 50, 100, 200],
    mortgageValue: 100,
    color: '#333333',
    description: 'India\'s semi-high speed pride',
  },
  {
    id: 36,
    name: 'Chance',
    type: 'chance',
  },
  // Dark Blue Properties
  {
    id: 37,
    name: 'Antilia Mumbai',
    type: 'property',
    group: PROPERTY_GROUPS.DARK_BLUE,
    price: 350,
    rent: [35, 175, 500, 1100, 1300, 1500],
    houseCost: 200,
    hotelCost: 200,
    mortgageValue: 175,
    color: '#00008B',
    description: 'Billionaire\'s vertical palace',
  },
  {
    id: 38,
    name: 'Luxury Tax',
    type: 'tax',
    description: 'Pay ₹100 for being fancy',
  },
  {
    id: 39,
    name: 'Lutyens Delhi',
    type: 'property',
    group: PROPERTY_GROUPS.DARK_BLUE,
    price: 400,
    rent: [50, 200, 600, 1400, 1700, 2000],
    houseCost: 200,
    hotelCost: 200,
    mortgageValue: 200,
    color: '#00008B',
    description: 'Power corridor, bungalow zone',
  },
];

export const PLAYER_COLORS = [
  '#FF4444', // Red
  '#4488FF', // Blue
  '#44DD44', // Green
  '#FFDD44', // Yellow
];

export const AVATARS = [
  '🐘', // Elephant
  '🐅', // Tiger
  '🦚', // Peacock
  '🐒', // Monkey
  '🐄', // Cow
  '🦁', // Lion
  '🐪', // Camel
  '🦜', // Parrot
];

export const STARTING_MONEY = 1500;
export const GO_SALARY = 200;
export const JAIL_FINE = 50;
export const LUXURY_TAX = 100;
export const INCOME_TAX = 200;
export const INCOME_TAX_PERCENT = 0.1;