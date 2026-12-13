// LAKEDEBT main loop: input, the day clock, the rival race, seeded
// screenshot states (?shot=cover|fight|shop|night) and the win/lose arc.
// Keep fish and the debt climbs; release them and it falls. Seven days,
// one quota a day, 5,000 coins or the Elder Mother to win.

import { G, reseed, resetGame, newDay, say, fmt, quota, phase } from './state.js';
import { SPOTS, RODS, LURES, BAITS, RIVALS, PHASES, CAMPAIGN_DAYS, WIN_COINS } from './data-world.js';
import { SPECIES } from './data-species.js';
import { beginCast, releaseCast, updateWaiting, updateBite, hookFish, updateFight, keepFish, releaseFish, updateParticles, splash } from './fishing.js';
import { drawScene } from './render-lake.js';
import { renderHud } from './render-hud.js';
import { renderShop } from './shop-log.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const input = { reel: false, brace: 0 };
const PHASE_SECONDS = 75;

function seedShot(name) {
  reseed(987654);
  resetGame();
  G.shot = name;
  G.coins = 1840; G.day = 3; G.dayEarned = 612; G.totalEarned = 2210;
  G.debt = name === 'night' ? 168 : 86;
  G.rodIdx = 4; G.lureIdx = 3; G.baitIdx = 2;
  G.ownedRods = RODS.map((_, i) => i <= 4);
  G.ownedLures = LURES.map((_, i) => i <= 3);
  G.baitStock = [9, 6, 11, 4, 0, 0];
  G.catchCount = 14; G.keptCount = 9; G.releasedCount = 5; G.snappedCount = 2;
  G.totalKg = 38.6; G.bestKg = 9.4; G.bestName = 'Elder Lantern Pike';
  G.rivalCoins = 540;
  G.catches = [
    { name: 'Prime Widow Salmon', kg: 6.8, value: 214, kept: true },
    { name: 'Elder Lantern Pike', kg: 9.4, value: 326, kept: true },
    { name: 'Prime Moon Koi', kg: 3.1, value: 0, kept: false },
    { name: 'Prime Ember Trout', kg: 2.4, value: 72, kept: true },
    { name: 'Young Glass Perch', kg: 0.5, value: 0, kept: false },
  ];
  [2, 5, 8, 13, 17, 22, 26, 31].forEach((i) => G.speciesSeen.add(i));
  G.shadows = Array.from({ length: 5 }, (_, i) => ({
    x: 0.4 + i * 0.13, y: 0.66 + (i % 3) * 0.1, dir: i % 2 ? -1 : 1,
    speed: 0.012, size: 20 + i * 6, phase: i * 1.7, i,
  }));

  if (name === 'cover' || name === 'fight') {
    G.spotIdx = 4; G.phaseIdx = 2;               // Lantern Shoals at dusk
    const species = SPECIES.find((s) => s.name === 'Elder Lantern Pike');
    G.castDist = 31; G.depthM = 7.5;
    G.fish = {
      species, kg: 9.4, quality: 'PERFECT', dist: 17.6,
      stamina: 118, maxStamina: 210, tension: name === 'fight' ? 96 : 68,
      surge: name === 'fight' ? 0.7 : 0, surgeDir: 1, surgeT: 2, brace: 0,
      x: 0.68, y: 0.79, splashT: 0,
    };
    G.screen = 'fight';
    splash(0.68, 0.79, 18);
    say(name === 'fight'
      ? 'SURGE → brace with ← ! Tension 96 — one greedy reel snaps the Brassbound Rod.'
      : 'Elder Lantern Pike on! Debt 86% makes her fight like two fish — and pays ×1.86.', 30);
  } else if (name === 'shop') {
    G.spotIdx = 3; G.phaseIdx = 1;               // Mudcat Hollow at noon
    G.screen = 'shop';
    say("Pippa's shop barge: gear, bait, or forgiveness.", 30);
  } else if (name === 'night') {
    G.spotIdx = 7; G.phaseIdx = 3;               // Mother Deep at night
    const species = SPECIES.find((s) => s.name === 'Elder Marrowmere Mother');
    G.castDist = 48; G.depthM = 14.5;
    G.fish = {
      species, kg: 31.7, quality: 'PERFECT', dist: 26.4,
      stamina: 640, maxStamina: 820, tension: 122,
      surge: 0, surgeDir: -1, surgeT: 2, brace: 0, x: 0.74, y: 0.8, splashT: 0,
    };
    G.screen = 'fight';
    splash(0.74, 0.8, 30);
    say('Debt 168%, night, 14.5 m down — the Elder Marrowmere Mother herself is on the line.', 30);
  }
  renderShop();
}

function endOfDay() {
  const met = G.dayEarned >= quota();
  const beatRival = G.dayEarned >= G.rivalCoins;
  if (G.coins >= WIN_COINS) {
    G.screen = 'won';
    G.winWhy = `${fmt(G.coins)} coins banked. Sella closes the ledger with a nod.`;
    return;
  }
  if (G.day >= CAMPAIGN_DAYS) {
    G.screen = met && beatRival ? 'won' : 'lost';
    G.winWhy = met
      ? 'Seven days, every quota met. The lake calls it even.'
      : `Day 7 closes at ${fmt(G.coins)} coins. The debt book stays open.`;
    return;
  }
  G.screen = 'dayend';
  say(`Day ${G.day} done: ${fmt(G.dayEarned)} coins ${met ? '— quota met' : `— quota missed by ${fmt(quota() - G.dayEarned)}`}. ` +
      `${RIVALS[G.rivalIdx].name} made ${fmt(G.rivalCoins)}. Half the debt sleeps. Press N for day ${G.day + 1}.`, 30);
  sfx.bell();
}

function tickDay(dt) {
  if (['title', 'shop', 'dayend', 'won', 'lost'].includes(G.screen)) return;
  G.phaseT += dt;
  G.rivalT += dt;
  if (G.rivalT > 9) {
    G.rivalT = 0;
    G.rivalCoins += Math.round(RIVALS[G.rivalIdx].pace * (0.5 + Math.random()));
    if (Math.random() < 0.4) say(RIVALS[G.rivalIdx].taunt, 2.6);
  }
  if (G.phaseT >= PHASE_SECONDS) {
    G.phaseT = 0;
    G.phaseIdx++;
    if (G.phaseIdx >= PHASES.length) { G.phaseIdx = 3; endOfDay(); }
    else say(`${phase().label} on Lake Marrowmere. ${phase().id === 'night' ? 'Deep things rise. Debt 150%+ wakes the Mother.' : 'The fish change their minds.'}`, 3.4);
  }
}

function renderCard() {
  const el = document.getElementById('catchcard');
  if (G.screen === 'landed' && G.fish) {
    const f = G.fish;
    el.className = 'show';
    el.innerHTML = `<div class="card">
      <small>LANDED · ${f.quality} HOOK · CATCH #${G.catchCount}</small>
      <h2>${f.species.name}</h2>
      <div class="nums"><span><b>${f.kg} kg</b> weight</span>
      <span><b>${fmt(f.value)}c</b> at ×${(1 + G.debt / 100).toFixed(2)}</span>
      <span><b>${G.debt.toFixed(0)}%</b> debt</span></div>
      <p><kbd>K</kbd> keep — coins now, debt +${(3 + f.kg * 1.6).toFixed(0)}%, next fish fights harder<br>
      <kbd>L</kbd> release — no coins, debt −${(5 + f.kg * 2.2).toFixed(0)}%, the water softens</p></div>`;
  } else if (G.screen === 'title') {
    el.className = 'show';
    el.innerHTML = `<div class="card">
      <small>LAKE MARROWMERE · 36 SPECIES · 8 SPOTS · 12 RODS · 9 LURES · 8 RIVALS</small>
      <h2>LAKEDEBT</h2>
      <p>Every fish you keep raises the lake debt: the next fights harder,<br>
      surges oftener, eats your bait — and pays a fatter multiplier.<br>
      Release fish to pay the debt down. Seven days, a quota a day.<br>
      Bank <b>5,000 coins</b>, or land the Elder Mother at 150% debt, at night, deep.</p>
      <p style="margin-top:10px"><kbd>SPACE</kbd> hold &amp; release to cast · hook the bite · reel the fight<br>
      <kbd>←</kbd><kbd>→</kbd> brace surges · <kbd>1–8</kbd> spots · <kbd>T</kbd> shop &amp; log</p>
      <p style="margin-top:10px"><b>Press SPACE to fish.</b></p></div>`;
  } else if (G.screen === 'won' || G.screen === 'lost') {
    el.className = 'show';
    el.innerHTML = `<div class="card">
      <small>${G.screen === 'won' ? 'THE LEDGER CLOSES' : 'THE LEDGER STAYS OPEN'}</small>
      <h2>${G.screen === 'won' ? 'EVEN WITH THE LAKE' : 'STILL OWED'}</h2>
      <div class="nums"><span><b>${fmt(G.coins)}c</b> banked</span>
      <span><b>${G.catchCount}</b> landed</span><span><b>${G.speciesSeen.size}/36</b> species</span>
      <span><b>${G.bestKg} kg</b> best</span></div>
      <p>${G.winWhy || ''}</p><p style="margin-top:8px"><kbd>SPACE</kbd> fish again</p></div>`;
  } else {
    el.className = '';
    el.innerHTML = '';
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.clock += dt;
  G.messageT = Math.max(0, G.messageT - dt);
  if (!G.shot) {
    tickDay(dt);
    if (G.screen === 'casting') {
      G.castPower += G.castDir * dt * 115;
      if (G.castPower >= 100) { G.castPower = 100; G.castDir = -1; }
      if (G.castPower <= 0) { G.castPower = 0; G.castDir = 1; }
    }
    if (G.screen === 'waiting') updateWaiting(dt);
    if (G.screen === 'bite') updateBite(dt);
    if (G.screen === 'fight') updateFight(dt, input);
    updateParticles(dt);
  }
  drawScene(ctx);
  renderHud();
  renderCard();
  requestAnimationFrame(frame);
}

function pressSpace() {
  if (G.screen === 'title' || G.screen === 'won' || G.screen === 'lost') { resetGame(); return; }
  if (G.screen === 'idle') beginCast();
  else if (G.screen === 'bite') hookFish();
  else if (G.screen === 'fight') input.reel = true;
}
function releaseSpace() {
  if (G.screen === 'casting') releaseCast();
  input.reel = false;
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); pressSpace(); }
  else if (e.key === 'ArrowLeft') input.brace = -1;
  else if (e.key === 'ArrowRight') input.brace = 1;
  else if (k >= '1' && k <= '8' && G.screen === 'idle') {
    G.spotIdx = Number(k) - 1;
    G.shadows = [];
    say(`${SPOTS[G.spotIdx].name} — ${SPOTS[G.spotIdx].note}. Keeper: ${SPOTS[G.spotIdx].keeper}.`);
  }
  else if (k === 'q' || k === 'e') {
    const owned = LURES.map((_, i) => i).filter((i) => G.ownedLures[i]);
    const pos = owned.indexOf(G.lureIdx);
    G.lureIdx = owned[(pos + (k === 'e' ? 1 : owned.length - 1)) % owned.length];
    say(`${LURES[G.lureIdx].name} tied on. Bite ×${LURES[G.lureIdx].bite}, elder +${Math.round(LURES[G.lureIdx].elder * 100)}%.`);
  }
  else if (k === 'r') {
    const owned = RODS.map((_, i) => i).filter((i) => G.ownedRods[i]);
    G.rodIdx = owned[(owned.indexOf(G.rodIdx) + 1) % owned.length];
    say(`${RODS[G.rodIdx].name}: ${RODS[G.rodIdx].reach} m reach, tension ${RODS[G.rodIdx].tension}.`);
  }
  else if (k === 'b') {
    G.baitIdx = (G.baitIdx + 1) % BAITS.length;
    say(`${BAITS[G.baitIdx].name} on the hook, ×${G.baitStock[G.baitIdx]} in the tin.`);
  }
  else if (k === 'k') keepFish();
  else if (k === 'l') releaseFish();
  else if (k === 't') {
    if (G.screen === 'shop') { G.screen = 'idle'; }
    else if (G.screen === 'idle' || G.screen === 'title') { G.screen = 'shop'; }
    renderShop();
  }
  else if (k === 'n' && G.screen === 'dayend') { G.day++; newDay(); }
  else if (k === 'm') { G.muted = !G.muted; say(G.muted ? 'Sound off. The lake keeps its counsel.' : 'Sound on.'); }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') releaseSpace();
  if (e.key === 'ArrowLeft' && input.brace === -1) input.brace = 0;
  if (e.key === 'ArrowRight' && input.brace === 1) input.brace = 0;
});
canvas.addEventListener('mousedown', pressSpace);
window.addEventListener('mouseup', releaseSpace);

const shot = new URLSearchParams(location.search).get('shot');
if (shot) seedShot(shot);
else { resetGame(); G.screen = 'title'; }
window.__lakedebt = { G, beginCast, releaseCast, hookFish, keepFish, releaseFish, resetGame };
requestAnimationFrame(frame);
