// One game state, one ledger. The lake debt is the heart of LAKEDEBT:
// keeping a fish raises it, releasing a fish lowers it, and everything
// else — fish temper, payout multiplier, the Mother herself — reads it.

import { SPOTS, RODS, LURES, BAITS, RIVALS, PHASES, DAY_QUOTA } from './data-world.js';

let seed = 20261213;
export function rng() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}
export function reseed(n) { seed = n >>> 0 || 1; }

export const G = {
  screen: 'title',        // title | idle | casting | waiting | bite | fight | landed | shop | dayend | won | lost
  day: 1, phaseIdx: 0, phaseT: 0, clock: 0,
  coins: 120, dayEarned: 0, totalEarned: 0,
  debt: 0,                // percent; the lake always collects
  spotIdx: 0, rodIdx: 0, lureIdx: 0, baitIdx: 0,
  ownedRods: [true], ownedLures: [true], baitStock: [12, 0, 0, 0, 0, 0],
  castPower: 0, castDir: 1, castDist: 0, depthM: 0,
  biteT: 0, biteWindow: 0, bobberDip: 0,
  fish: null,             // {species, kg, dist, stamina, tension, surge, surgeDir, brace}
  catches: [],            // the day log: {name, kg, value, kept}
  speciesSeen: new Set(),
  catchCount: 0, keptCount: 0, releasedCount: 0, snappedCount: 0,
  totalKg: 0, bestKg: 0, bestName: '—',
  rivalIdx: 0, rivalCoins: 0, rivalT: 0,
  message: '', messageT: 0,
  particles: [], ripples: [], shadows: [],
  muted: false, shot: null,
};

export const spot = () => SPOTS[G.spotIdx];
export const rod = () => RODS[G.rodIdx];
export const lure = () => LURES[G.lureIdx];
export const bait = () => BAITS[G.baitIdx];
export const phase = () => PHASES[G.phaseIdx];
export const quota = () => DAY_QUOTA[Math.min(G.day - 1, DAY_QUOTA.length - 1)];
export const payoutMult = () => 1 + G.debt / 100;
export const debtTier = () =>
  G.debt >= 200 ? 'THE LAKE IS FURIOUS' :
  G.debt >= 150 ? 'MOTHER WATCHES' :
  G.debt >= 100 ? 'DEEP DEBT' :
  G.debt >= 50 ? 'OWED' :
  G.debt >= 20 ? 'NOTICED' : 'CALM';

export function say(text, seconds = 3.2) {
  G.message = text;
  G.messageT = seconds;
}

export function addDebt(points, why) {
  const before = G.debt;
  G.debt = Math.max(0, Math.min(320, +(G.debt + points).toFixed(1)));
  if (why && Math.abs(G.debt - before) >= 1) {
    say(`${why} Lake debt ${before.toFixed(0)}% → ${G.debt.toFixed(0)}% · payout ×${payoutMult().toFixed(2)}`);
  }
  return G.debt;
}

export function newDay() {
  G.dayEarned = 0;
  G.catches = [];
  G.phaseIdx = 0;
  G.phaseT = 0;
  G.rivalCoins = 0;
  G.rivalIdx = (G.day - 1) % RIVALS.length;
  G.debt = +(G.debt * 0.5).toFixed(1);   // half the debt sleeps, half waits
  G.screen = 'idle';
  say(`Day ${G.day} on Lake Marrowmere. Quota ${quota()} coins. ${RIVALS[G.rivalIdx].name} fishes against you today.`, 5);
}

export function resetGame() {
  Object.assign(G, {
    screen: 'idle', day: 1, phaseIdx: 0, phaseT: 0, clock: 0,
    coins: 120, dayEarned: 0, totalEarned: 0, debt: 0,
    spotIdx: 0, rodIdx: 0, lureIdx: 0, baitIdx: 0,
    ownedRods: RODS.map((_, i) => i === 0),
    ownedLures: LURES.map((_, i) => i === 0),
    baitStock: BAITS.map((_, i) => (i === 0 ? 12 : 0)),
    fish: null, catches: [], speciesSeen: new Set(),
    catchCount: 0, keptCount: 0, releasedCount: 0, snappedCount: 0,
    totalKg: 0, bestKg: 0, bestName: '—', rivalCoins: 0, rivalT: 0,
    particles: [], ripples: [], shadows: [],
  });
  say('Old Sella nods at the water. "Take from her, and she takes interest." Hold SPACE to cast.', 5.5);
}

export const fmt = (n) => Math.round(n).toLocaleString('en-US');
