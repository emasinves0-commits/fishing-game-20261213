// The 36 fish of Lake Marrowmere: 12 named species in 3 ages each.
// Every species has its own silhouette, colours, depth band, favourite
// phase of day, fight temper and market price, so a catch reads at a glance.

export const BASE_FISH = [
  { name: 'Glass Perch',    body: '#bfe8ef', fin: '#5fb6c9', belly: '#eefbfd', shape: 'perch',  minKg: 0.2, maxKg: 1.4,  price: 14,  temper: 0.7, depth: [1, 4],   phase: 'dawn'  },
  { name: 'Ember Trout',    body: '#e8763a', fin: '#a63d17', belly: '#ffd9a8', shape: 'trout',  minKg: 0.5, maxKg: 3.2,  price: 34,  temper: 1.1, depth: [2, 6],   phase: 'dawn'  },
  { name: 'Mudcat',         body: '#6b5636', fin: '#45351d', belly: '#c9b184', shape: 'cat',    minKg: 1.0, maxKg: 7.5,  price: 26,  temper: 0.9, depth: [3, 8],   phase: 'dusk'  },
  { name: 'Silver Dace',    body: '#cfd8e3', fin: '#7e93a8', belly: '#ffffff', shape: 'dace',   minKg: 0.1, maxKg: 0.8,  price: 10,  temper: 1.3, depth: [0, 3],   phase: 'noon'  },
  { name: 'Lantern Pike',   body: '#3f7d4e', fin: '#d9b23a', belly: '#e8f0c8', shape: 'pike',   minKg: 1.5, maxKg: 9.0,  price: 58,  temper: 1.6, depth: [3, 9],   phase: 'dusk'  },
  { name: 'Velvet Carp',    body: '#8a5aa0', fin: '#5b3670', belly: '#e6d4f2', shape: 'carp',   minKg: 1.2, maxKg: 8.4,  price: 44,  temper: 0.8, depth: [2, 7],   phase: 'noon'  },
  { name: 'Cinder Eel',     body: '#3a3a44', fin: '#e8763a', belly: '#8a8a96', shape: 'eel',    minKg: 0.8, maxKg: 5.6,  price: 66,  temper: 1.8, depth: [5, 12],  phase: 'night' },
  { name: 'Moon Koi',       body: '#f2ead8', fin: '#d94f3d', belly: '#ffffff', shape: 'carp',   minKg: 0.9, maxKg: 6.2,  price: 92,  temper: 1.0, depth: [1, 5],   phase: 'night' },
  { name: 'Brass Bream',    body: '#c9a13a', fin: '#8a6a1d', belly: '#f4e3ae', shape: 'bream',  minKg: 0.6, maxKg: 4.4,  price: 30,  temper: 0.8, depth: [2, 6],   phase: 'noon'  },
  { name: 'Thorn Sturgeon', body: '#5a6b7a', fin: '#33424f', belly: '#cfd8e3', shape: 'pike',   minKg: 4.0, maxKg: 22.0, price: 120, temper: 1.5, depth: [6, 14],  phase: 'dawn'  },
  { name: 'Widow Salmon',   body: '#a83a4e', fin: '#5e1d2c', belly: '#f2c8d0', shape: 'trout',  minKg: 2.0, maxKg: 11.0, price: 84,  temper: 1.7, depth: [4, 10],  phase: 'dusk'  },
  { name: 'Marrowmere Mother', body: '#274b63', fin: '#d9b23a', belly: '#bfe8ef', shape: 'mother', minKg: 18, maxKg: 42, price: 900, temper: 2.4, depth: [10, 18], phase: 'night' },
];

const AGES = [
  { tag: 'Young', kg: 0.45, price: 0.55, temper: 0.75 },
  { tag: 'Prime', kg: 1.0,  price: 1.0,  temper: 1.0 },
  { tag: 'Elder', kg: 1.9,  price: 2.3,  temper: 1.45 },
];

export const SPECIES = BASE_FISH.flatMap((base, i) =>
  AGES.map((age, a) => ({
    id: i * 3 + a,
    name: `${age.tag} ${base.name}`,
    base: base.name,
    body: base.body, fin: base.fin, belly: base.belly, shape: base.shape,
    minKg: +(base.minKg * age.kg).toFixed(2),
    maxKg: +(base.maxKg * age.kg).toFixed(2),
    price: Math.round(base.price * age.price),
    temper: +(base.temper * age.temper).toFixed(2),
    depth: base.depth, phase: base.phase,
    legendary: base.name === 'Marrowmere Mother' && age.tag === 'Elder',
  })),
);

export function speciesForCast(spot, phase, depthM, debtPct, rng) {
  const pool = SPECIES.filter((s) => {
    if (s.legendary && !(debtPct >= 150 && phase === 'night' && depthM >= 10)) return false;
    const inDepth = depthM >= s.depth[0] - 1.5 && depthM <= s.depth[1] + 1.5;
    return inDepth && spot.fish.includes(s.base);
  });
  const list = pool.length ? pool : SPECIES.filter((s) => !s.legendary);
  const weighted = list.map((s) => {
    let w = 10;
    if (s.phase === phase) w *= 2.6;
    if (s.name.startsWith('Elder')) w *= 0.35 + debtPct / 220;
    if (s.name.startsWith('Young')) w *= 1.5;
    if (s.legendary) w = 6;
    return [s, w];
  });
  let total = weighted.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [s, w] of weighted) { roll -= w; if (roll <= 0) return s; }
  return weighted[weighted.length - 1][0];
}

export function rollWeight(species, rng) {
  const t = Math.pow(rng(), 1.6);
  return +(species.minKg + (species.maxKg - species.minKg) * t).toFixed(2);
}
