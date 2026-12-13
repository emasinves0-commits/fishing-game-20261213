// The one deep mechanic: cast, read the bite, fight the tension — and
// every fish you KEEP raises the lake debt, so the next fish fights
// harder, surges oftener and eats your bait, but pays a fatter multiplier.
// Releasing a fish pays the debt down. Greed is the difficulty dial.

import { G, rng, spot, rod, lure, bait, phase, payoutMult, addDebt, say } from './state.js';
import { speciesForCast, rollWeight } from './data-species.js';
import { sfx } from './audio.js';

export function beginCast() {
  if (G.screen !== 'idle') return;
  if (G.baitStock[G.baitIdx] <= 0) {
    say(`No ${bait().name} left. Press T for Pippa's shop barge, or B to switch bait.`);
    sfx.deny();
    return;
  }
  G.screen = 'casting';
  G.castPower = 0;
  G.castDir = 1;
}

export function releaseCast() {
  if (G.screen !== 'casting') return;
  const power = G.castPower / 100;
  G.castDist = +(4 + power * (rod().reach - 4)).toFixed(1);
  const [dMin, dMax] = spot().depth;
  G.depthM = +(dMin + power * (dMax - dMin)).toFixed(1);
  G.baitStock[G.baitIdx]--;
  G.screen = 'waiting';
  const appetite = lure().bite * bait().bite * (phase().id === 'dawn' || phase().id === 'dusk' ? 1.3 : 1);
  G.biteT = (2.2 + rng() * 4.5) / appetite;
  G.bobberDip = 0;
  spawnShadows();
  sfx.cast();
  setTimeout(() => sfx.plip(), 420);
  say(`Cast ${G.castDist} m out, ${G.depthM} m down at ${spot().name}. Watch the bobber…`, 2.4);
}

function spawnShadows() {
  G.shadows = Array.from({ length: 5 }, (_, i) => ({
    x: 0.35 + rng() * 0.6, y: 0.62 + rng() * 0.3,
    dir: rng() > 0.5 ? 1 : -1, speed: 0.008 + rng() * 0.02,
    size: 14 + rng() * 30, phase: rng() * 6.28, i,
  }));
}

export function updateWaiting(dt) {
  G.biteT -= dt;
  G.bobberDip = Math.max(0, G.bobberDip - dt * 2);
  if (G.biteT < 0.9 && G.biteT > 0 && rng() < dt * 2.2) {
    G.bobberDip = 0.5;                       // a nibble: not yet, read it
    sfx.plip();
  }
  if (G.biteT <= 0) {
    G.screen = 'bite';
    const perfect = Math.max(0.16, 0.42 - G.debt / 900);  // debt narrows the window
    G.biteWindow = perfect + 0.55;
    G.perfectWindow = perfect;
    G.bobberDip = 1;
    sfx.bite();
    say('BITE! SPACE — now, but not before the ring closes!', 1.6);
  }
}

export function hookFish() {
  if (G.screen !== 'bite') return;
  const elapsed = (G.perfectWindow + 0.55) - G.biteWindow;
  const quality = elapsed <= G.perfectWindow ? 'PERFECT' : elapsed <= G.perfectWindow + 0.3 ? 'GOOD' : 'LATE';
  const species = speciesForCast(spot(), phase().id, G.depthM, G.debt, rng);
  const kg = rollWeight(species, rng);
  const debtTemper = 1 + G.debt / 130;       // the lake's interest, in muscle
  G.fish = {
    species, kg, quality,
    dist: G.castDist,
    stamina: Math.round((30 + kg * 9) * species.temper * debtTemper),
    maxStamina: Math.round((30 + kg * 9) * species.temper * debtTemper),
    tension: quality === 'PERFECT' ? 22 : quality === 'GOOD' ? 38 : 55,
    surge: 0, surgeDir: 0, surgeT: 1.6 + rng() * 2.4, brace: 0,
    x: 0.72, y: 0.78, splashT: 0,
  };
  G.screen = 'fight';
  sfx.hook();
  say(`${quality} hook! Something ${kg > 6 ? 'heavy' : kg > 2 ? 'strong' : 'quick'} is on — hold SPACE to reel, release to give line.`, 3);
}

export function updateBite(dt) {
  G.biteWindow -= dt;
  if (G.biteWindow <= 0) {
    G.screen = 'idle';
    addDebt(2 * spot().debtRate, 'It stole the bait and told the others.');
    sfx.snap();
    say('Too slow — it took the bait. The lake notes the insult: debt +2%.');
  }
}

export function updateFight(dt, input) {
  const f = G.fish;
  if (!f) return;
  const temper = f.species.temper * (1 + G.debt / 130);
  f.splashT = Math.max(0, f.splashT - dt);

  // Surges are telegraphed: the fish flashes and darts left or right.
  // Brace with the OPPOSITE arrow or the line takes the full shock.
  f.surgeT -= dt;
  if (f.surgeT <= 0 && f.surge <= 0) {
    f.surge = 0.85;
    f.surgeDir = rng() > 0.5 ? 1 : -1;
    f.surgeT = Math.max(1.1, 3.4 - temper * 0.7 - G.debt / 160) + rng() * 1.4;
    sfx.surge();
    say(f.surgeDir > 0 ? 'SURGE → brace with ← !' : 'SURGE ← brace with → !', 1.1);
  }
  if (f.surge > 0) {
    f.surge -= dt;
    const braced = input.brace === -f.surgeDir;
    f.tension += (braced ? 7 : 30) * temper * dt * 2.2;
    f.dist += (braced ? 0.4 : 2.6) * dt;
    f.x += f.surgeDir * dt * 0.16;
    if (rng() < dt * 9) splash(f.x, f.y, braced ? 3 : 8);
  }

  if (input.reel) {
    const greenZone = f.tension > 30 && f.tension < 78;
    f.dist -= rod().reel * (greenZone ? 3.4 : 2.1) * dt;
    f.tension += (13 + temper * 6) * dt;
    f.stamina -= (greenZone ? 15 : 7) * rod().reel * dt;
    if (rng() < dt * 5) sfx.creak(f.tension);
    if (rng() < dt * 6) splash(f.x, f.y, 2);
  } else {
    f.tension -= 26 * dt;                    // giving line calms the water
    f.dist += temper * 0.55 * dt;            // but the fish takes its room back
    f.stamina = Math.min(f.maxStamina, f.stamina + 2.2 * dt);
  }

  f.tension = Math.max(0, f.tension);
  f.x = Math.max(0.3, Math.min(0.94, 0.3 + (f.dist / Math.max(10, rod().reach)) * 0.62));
  f.y = 0.66 + Math.min(0.26, f.dist / 220) + Math.sin(G.clock * 3.1) * 0.012;

  if (f.tension >= rod().tension) return snapLine();
  if (f.stamina <= 0 || f.dist <= 1.2) return landFish();
}

function snapLine() {
  const f = G.fish;
  G.snappedCount++;
  G.screen = 'idle';
  G.fish = null;
  addDebt(4 * spot().debtRate, `The line snapped on a ${f.species.name}.`);
  sfx.snap();
  say(`SNAP! The ${f.species.name} (${f.kg} kg) keeps your ${lure().name}. Debt +4% — it will tell the Mother.`, 4);
}

function landFish() {
  const f = G.fish;
  const value = Math.round(f.species.price * (0.6 + f.kg / Math.max(1, f.species.maxKg)) * payoutMult());
  f.value = value;
  G.screen = 'landed';
  G.catchCount++;
  G.speciesSeen.add(f.species.id);
  splash(0.3, 0.62, 26);
  sfx.land();
  say(`LANDED: ${f.species.name}, ${f.kg} kg — worth ${value} coins at ×${payoutMult().toFixed(2)}. K keep (debt rises) or L release (debt falls).`, 6);
}

export function keepFish() {
  if (G.screen !== 'landed' || !G.fish) return;
  const f = G.fish;
  G.coins += f.value;
  G.dayEarned += f.value;
  G.totalEarned += f.value;
  G.keptCount++;
  G.totalKg = +(G.totalKg + f.kg).toFixed(1);
  if (f.kg > G.bestKg) { G.bestKg = f.kg; G.bestName = f.species.name; }
  G.catches.unshift({ name: f.species.name, kg: f.kg, value: f.value, kept: true });
  const interest = (3 + f.kg * 1.6) * spot().debtRate;
  G.fish = null;
  G.screen = 'idle';
  sfx.coin();
  addDebt(interest, `Kept. The lake writes it down.`);
  if (f.species.legendary) winGame('You landed the Elder Marrowmere Mother herself.');
}

export function releaseFish() {
  if (G.screen !== 'landed' || !G.fish) return;
  const f = G.fish;
  G.releasedCount++;
  G.catches.unshift({ name: f.species.name, kg: f.kg, value: 0, kept: false });
  const forgiveness = (5 + f.kg * 2.2) * spot().debtRate;
  G.fish = null;
  G.screen = 'idle';
  sfx.release();
  addDebt(-forgiveness, `Released. The water softens.`);
  if (f.species.legendary) winGame('You released the Elder Mother. She owes YOU now.');
}

export function splash(x, y, n = 6) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      x, y, vx: (rng() - 0.5) * 0.14, vy: -(0.1 + rng() * 0.22),
      life: 0.5 + rng() * 0.5, size: 1.5 + rng() * 3,
    });
  }
  G.ripples.push({ x, y, r: 0.01, life: 1 });
}

export function winGame(why) {
  G.screen = 'won';
  G.winWhy = why;
  sfx.bell();
}

export function updateParticles(dt) {
  for (const p of G.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.55 * dt; p.life -= dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0);
  for (const r of G.ripples) { r.r += dt * 0.09; r.life -= dt * 0.8; }
  G.ripples = G.ripples.filter((r) => r.life > 0);
  for (const s of G.shadows) {
    s.x += s.dir * s.speed * dt * 8;
    if (s.x > 1.05) s.x = 0.3;
    if (s.x < 0.25) s.x = 1.0;
  }
}
