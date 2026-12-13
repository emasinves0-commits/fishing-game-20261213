// The number-dense HUD: debt, multiplier, quota, gear, tension, stamina,
// the day log and the rival race — everything the title promises, on screen.

import { G, spot, rod, lure, bait, phase, quota, payoutMult, debtTier, fmt } from './state.js';
import { SPOTS, RODS, LURES, BAITS, RIVALS, CAMPAIGN_DAYS, WIN_COINS } from './data-world.js';
import { SPECIES } from './data-species.js';

const $ = (id) => document.getElementById(id);
const bar = (frac, cls) =>
  `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, frac * 100)).toFixed(1)}%"></i></div>`;

export function renderHud() {
  const rival = RIVALS[G.rivalIdx];
  $('topstats').innerHTML = `
    <div class="stat debt"><label>LAKE DEBT</label><b>${G.debt.toFixed(0)}%</b><small>${debtTier()}</small></div>
    <div class="stat"><label>PAYOUT</label><b>×${payoutMult().toFixed(2)}</b><small>keep = debt ↑</small></div>
    <div class="stat"><label>COINS</label><b>${fmt(G.coins)}</b><small>goal ${fmt(WIN_COINS)}</small></div>
    <div class="stat"><label>DAY ${G.day}/${CAMPAIGN_DAYS} · ${phase().label}</label><b>${fmt(G.dayEarned)}/${fmt(quota())}</b><small>quota</small></div>
    <div class="stat"><label>CAUGHT</label><b>${G.catchCount}</b><small>${G.keptCount} kept · ${G.releasedCount} freed</small></div>
    <div class="stat"><label>SPECIES</label><b>${G.speciesSeen.size}/${SPECIES.length}</b><small>best ${G.bestKg} kg</small></div>`;

  const f = G.fish;
  const fight = f && (G.screen === 'fight' || G.screen === 'landed') ? `
    <h3>${G.screen === 'landed' ? 'LANDED' : 'ON THE LINE'}</h3>
    <div class="fishname">${f.species.name}</div>
    <div class="kv"><span>weight</span><b>${f.kg} kg</b></div>
    <div class="kv"><span>distance</span><b>${Math.max(0, f.dist).toFixed(1)} m</b></div>
    <div class="kv"><span>hook</span><b>${f.quality}</b></div>
    <label class="barlab">LINE TENSION ${f.tension.toFixed(0)}/${rod().tension}</label>
    ${bar(f.tension / rod().tension, f.tension > rod().tension * 0.78 ? 'danger' : f.tension > rod().tension * 0.55 ? 'warn' : 'good')}
    <label class="barlab">FISH STAMINA ${Math.max(0, f.stamina).toFixed(0)}/${f.maxStamina}</label>
    ${bar(f.stamina / f.maxStamina, 'stamina')}
    <p class="hint">${f.surge > 0
      ? (f.surgeDir > 0 ? 'SURGE → brace ←' : 'SURGE ← brace →')
      : 'hold SPACE reel · release give line'}</p>` : `
    <h3>${spot().name.toUpperCase()}</h3>
    <div class="kv"><span>keeper</span><b>${spot().keeper}</b></div>
    <div class="kv"><span>depth</span><b>${spot().depth[0]}–${spot().depth[1]} m</b></div>
    <div class="kv"><span>debt rate</span><b>×${spot().debtRate}</b></div>
    <p class="hint">${spot().note}</p>
    <div class="spotfish">${spot().fish.map((n) => `<span>${n}</span>`).join('')}</div>`;

  $('leftpanel').innerHTML = `
    ${fight}
    <h3>GEAR</h3>
    <div class="kv"><span>rod ${G.rodIdx + 1}/${RODS.length}</span><b>${rod().name}</b></div>
    <div class="kv"><span>reach / tension</span><b>${rod().reach} m / ${rod().tension}</b></div>
    <div class="kv"><span>lure ${G.lureIdx + 1}/${LURES.length}</span><b>${lure().name}</b></div>
    <div class="kv"><span>bait</span><b>${bait().name} ×${G.baitStock[G.baitIdx]}</b></div>
    <div class="kv"><span>cast</span><b>${G.castDist || '—'} m · ${G.depthM || '—'} m deep</b></div>
    <h3>SPOTS 1–8</h3>
    <ol class="spots">${SPOTS.map((s, i) =>
      `<li class="${i === G.spotIdx ? 'on' : ''}">${i + 1} ${s.name} <small>${s.depth[1]}m ×${s.debtRate}</small></li>`).join('')}
    </ol>`;

  const log = G.catches.slice(0, 7).map((c) =>
    `<li class="${c.kept ? 'kept' : 'freed'}"><span>${c.name}</span><b>${c.kg} kg</b><em>${c.kept ? '+' + c.value : 'freed'}</em></li>`).join('');
  $('rightpanel').innerHTML = `
    <h3>THE LAKE LEDGER</h3>
    <div class="kv"><span>debt</span><b class="debtnum">${G.debt.toFixed(0)}%</b></div>
    ${bar(G.debt / 320, G.debt >= 150 ? 'danger' : G.debt >= 60 ? 'warn' : 'good')}
    <div class="kv"><span>payout multiplier</span><b>×${payoutMult().toFixed(2)}</b></div>
    <div class="kv"><span>fish temper</span><b>+${Math.round(G.debt / 1.3)}%</b></div>
    <div class="kv"><span>bite window</span><b>${Math.max(0.16, 0.42 - G.debt / 900).toFixed(2)} s</b></div>
    <div class="kv"><span>Mother wakes at</span><b>150% · night · 10 m+</b></div>
    <h3>RIVAL RACE</h3>
    <div class="kv"><span>you today</span><b>${fmt(G.dayEarned)} coins</b></div>
    <div class="kv"><span>${rival.name}</span><b>${fmt(G.rivalCoins)} coins</b></div>
    ${bar(G.dayEarned / Math.max(1, quota()), 'good')}
    ${bar(G.rivalCoins / Math.max(1, quota()), 'rival')}
    <h3>DAY LOG · worth ${fmt(G.dayEarned)} coins</h3>
    <ul class="log">${log || '<li class="empty">nothing landed yet — the page is blank, the lake is calm</li>'}</ul>
    <div class="kv"><span>total kept</span><b>${G.totalKg} kg</b></div>
    <div class="kv"><span>best fish</span><b>${G.bestName} ${G.bestKg || ''}${G.bestKg ? ' kg' : ''}</b></div>
    <div class="kv"><span>lines snapped</span><b>${G.snappedCount}</b></div>
    <p class="hint">T — Pippa's shop barge &amp; full log</p>`;

  $('banner').textContent = G.messageT > 0 ? G.message : '';
  $('banner').style.opacity = G.messageT > 0 ? '1' : '0';
  $('ticker').innerHTML =
    `<span>36 species</span><span>8 spots</span><span>12 rods</span><span>9 lures</span>` +
    `<span>6 baits</span><span>8 rival anglers</span><span>${CAMPAIGN_DAYS} days</span>` +
    `<span>keep a fish → debt rises → next fish fights harder, pays ×${payoutMult().toFixed(2)}</span>` +
    `<span>release → debt falls</span>`;
}
