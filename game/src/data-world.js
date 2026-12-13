// Lake Marrowmere and everything around it: 8 spots, 12 rods, 9 lures,
// 6 baits, 8 rival anglers and the four phases of the fishing day.
// Gear changes the cast for real: reach, depth, tension headroom, bite speed.

export const SPOTS = [
  { name: "Sella's Dock",    keeper: 'Old Sella',      depth: [0.5, 4],  debtRate: 0.7, fish: ['Glass Perch', 'Silver Dace', 'Brass Bream', 'Velvet Carp'], note: 'calm boards, forgiving water' },
  { name: 'Reed Chapel',     keeper: 'Brother Fen',    depth: [1, 6],    debtRate: 0.9, fish: ['Glass Perch', 'Ember Trout', 'Velvet Carp', 'Moon Koi'], note: 'bells ring when the debt climbs' },
  { name: 'Ember Falls',     keeper: 'Wren Calloway',  depth: [2, 8],    debtRate: 1.1, fish: ['Ember Trout', 'Widow Salmon', 'Lantern Pike', 'Silver Dace'], note: 'fast white water, fast tempers' },
  { name: 'Mudcat Hollow',   keeper: 'Pippa Ledger',   depth: [3, 9],    debtRate: 1.0, fish: ['Mudcat', 'Velvet Carp', 'Brass Bream', 'Cinder Eel'], note: 'the shop barge anchors here' },
  { name: 'Lantern Shoals',  keeper: 'Ivo Marstrand',  depth: [2, 10],   debtRate: 1.25, fish: ['Lantern Pike', 'Moon Koi', 'Glass Perch', 'Widow Salmon'], note: 'paper lanterns, pike below' },
  { name: 'The Widow Steps', keeper: 'Ana Voss',       depth: [4, 12],   debtRate: 1.4, fish: ['Widow Salmon', 'Thorn Sturgeon', 'Cinder Eel', 'Ember Trout'], note: 'stone steps into black water' },
  { name: 'Sturgeon Trench', keeper: 'Captain Rook',   depth: [6, 15],   debtRate: 1.6, fish: ['Thorn Sturgeon', 'Mudcat', 'Lantern Pike', 'Cinder Eel'], note: 'the trench keeps its own ledger' },
  { name: 'Mother Deep',     keeper: 'no one',         depth: [9, 18],   debtRate: 2.0, fish: ['Marrowmere Mother', 'Cinder Eel', 'Thorn Sturgeon', 'Moon Koi'], note: 'she surfaces only for the indebted' },
];

export const RODS = [
  { name: 'Willow Switch',    reach: 18, tension: 100, reel: 1.0,  price: 0 },
  { name: 'Dockside Bamboo',  reach: 22, tension: 108, reel: 1.05, price: 60 },
  { name: 'Reedglass Rod',    reach: 26, tension: 116, reel: 1.1,  price: 140 },
  { name: 'Emberwood Rod',    reach: 30, tension: 124, reel: 1.16, price: 260 },
  { name: 'Brassbound Rod',   reach: 34, tension: 134, reel: 1.22, price: 430 },
  { name: 'Lantern Rod',      reach: 38, tension: 144, reel: 1.3,  price: 680 },
  { name: 'Widow Rod',        reach: 42, tension: 156, reel: 1.38, price: 1020 },
  { name: 'Sturgeon Rod',     reach: 46, tension: 170, reel: 1.46, price: 1500 },
  { name: 'Moonbone Rod',     reach: 50, tension: 184, reel: 1.55, price: 2150 },
  { name: 'Cinder Rod',       reach: 54, tension: 200, reel: 1.65, price: 3000 },
  { name: "Sella's Ledger Rod", reach: 58, tension: 218, reel: 1.76, price: 4200 },
  { name: 'Mother Rod',       reach: 64, tension: 240, reel: 1.9,  price: 6000 },
];

export const LURES = [
  { name: 'Tin Spoon',       bite: 1.0,  elder: 0,    price: 0 },
  { name: 'Glass Minnow',    bite: 1.15, elder: 0.05, price: 45 },
  { name: 'Ember Fly',       bite: 1.25, elder: 0.08, price: 110 },
  { name: 'Brass Frog',      bite: 1.1,  elder: 0.16, price: 190 },
  { name: 'Lantern Jig',     bite: 1.35, elder: 0.12, price: 320 },
  { name: 'Velvet Mouse',    bite: 1.2,  elder: 0.24, price: 520 },
  { name: 'Moon Moth',       bite: 1.45, elder: 0.2,  price: 820 },
  { name: 'Cinder Worm',     bite: 1.3,  elder: 0.34, price: 1250 },
  { name: 'Debt Bell',       bite: 1.55, elder: 0.45, price: 2000 },
];

export const BAITS = [
  { name: 'Crumb',        bite: 1.0,  price: 2 },
  { name: 'Red Worm',     bite: 1.2,  price: 5 },
  { name: 'Corn Pearl',   bite: 1.35, price: 9 },
  { name: 'Ember Grub',   bite: 1.5,  price: 16 },
  { name: 'Moon Snail',   bite: 1.7,  price: 28 },
  { name: 'Golden Roach', bite: 2.0,  price: 50 },
];

export const RIVALS = [
  { name: 'Bram Thistledown', pace: 26, taunt: 'Bram lands another and grins across the water.' },
  { name: 'Ana Voss',         pace: 22, taunt: 'Ana Voss weighs in without looking up.' },
  { name: 'Captain Rook',     pace: 30, taunt: 'Rook rings his boat bell twice. Show-off.' },
  { name: 'Wren Calloway',    pace: 19, taunt: 'Wren releases hers. The lake calms a little.' },
  { name: 'Ivo Marstrand',    pace: 24, taunt: 'Ivo sells to Pippa at a lantern-lit price.' },
  { name: 'Brother Fen',      pace: 16, taunt: 'Fen thanks the fish out loud. It still counts.' },
  { name: 'Pippa Ledger',     pace: 21, taunt: 'Pippa buys her own catch. The books balance.' },
  { name: 'Old Sella',        pace: 34, taunt: 'Sella lands one from the dock chair. Again.' },
];

export const PHASES = [
  { id: 'dawn',  label: 'DAWN',  sky: ['#2e4a6b', '#e8a56b'], sun: 0.18 },
  { id: 'noon',  label: 'NOON',  sky: ['#3a7ca8', '#bfe3f2'], sun: 0.85 },
  { id: 'dusk',  label: 'DUSK',  sky: ['#46356b', '#e8763a'], sun: 0.3 },
  { id: 'night', label: 'NIGHT', sky: ['#0d1830', '#274b63'], sun: 0.05 },
];

export const DAY_QUOTA = [300, 450, 650, 900, 1250, 1700, 2400];
export const CAMPAIGN_DAYS = 7;
export const WIN_COINS = 5000;
