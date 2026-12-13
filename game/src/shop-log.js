// Pippa Ledger's shop barge and the full catch log: rods, lures, bait,
// and buying forgiveness — paying the lake debt down in hard coin.

import { G, fmt, say, addDebt } from './state.js';
import { RODS, LURES, BAITS } from './data-world.js';
import { SPECIES } from './data-species.js';
import { sfx } from './audio.js';

export function renderShop() {
  const el = document.getElementById('overlay');
  if (G.screen !== 'shop') { el.innerHTML = ''; el.className = ''; return; }
  el.className = 'show';
  const rodRows = RODS.map((r, i) => {
    const owned = G.ownedRods[i];
    return `<li class="${i === G.rodIdx ? 'on' : ''}">
      <span>${r.name}</span><small>${r.reach}m · tension ${r.tension} · reel ×${r.reel}</small>
      <b>${owned ? (i === G.rodIdx ? 'EQUIPPED' : 'owned') : fmt(r.price) + 'c'}</b>
      <button data-buy="rod:${i}">${owned ? 'equip' : 'buy'}</button></li>`;
  }).join('');
  const lureRows = LURES.map((l, i) => {
    const owned = G.ownedLures[i];
    return `<li class="${i === G.lureIdx ? 'on' : ''}">
      <span>${l.name}</span><small>bite ×${l.bite} · elder +${Math.round(l.elder * 100)}%</small>
      <b>${owned ? (i === G.lureIdx ? 'TIED ON' : 'owned') : fmt(l.price) + 'c'}</b>
      <button data-buy="lure:${i}">${owned ? 'tie on' : 'buy'}</button></li>`;
  }).join('');
  const baitRows = BAITS.map((b, i) =>
    `<li class="${i === G.baitIdx ? 'on' : ''}">
      <span>${b.name} ×${G.baitStock[i]}</span><small>bite ×${b.bite}</small>
      <b>${b.price}c each</b>
      <button data-buy="bait:${i}">buy 5 · ${b.price * 5}c</button></li>`).join('');
  const seen = SPECIES.filter((s) => G.speciesSeen.has(s.id)).map((s) => s.name);
  const logRows = G.catches.map((c) =>
    `<li class="${c.kept ? 'kept' : 'freed'}"><span>${c.name}</span><b>${c.kg} kg</b><em>${c.kept ? '+' + c.value + 'c' : 'released'}</em></li>`).join('');

  el.innerHTML = `
  <div class="shop">
    <header><h2>PIPPA'S SHOP BARGE</h2>
      <p>"Gear, bait, or forgiveness, love? The lake takes all three."
      · coins <b>${fmt(G.coins)}</b> · debt <b>${G.debt.toFixed(0)}%</b> · day worth <b>${fmt(G.dayEarned)}c</b></p>
      <button id="closeshop">close · T</button></header>
    <div class="shopcols">
      <section><h3>12 RODS</h3><ul>${rodRows}</ul></section>
      <section><h3>9 LURES</h3><ul>${lureRows}</ul>
        <h3>6 BAITS</h3><ul>${baitRows}</ul>
        <h3>FORGIVENESS</h3>
        <ul><li><span>Pay the lake</span><small>−25% debt, no questions</small>
          <b>150c</b><button data-buy="forgive:0">pay</button></li></ul></section>
      <section><h3>DAY LOG — ${G.catches.length} landed, worth ${fmt(G.dayEarned)}c</h3>
        <ul class="log">${logRows || '<li class="empty">blank page</li>'}</ul>
        <h3>SPECIES SEEN ${G.speciesSeen.size}/36</h3>
        <p class="seen">${seen.join(' · ') || 'none yet'}</p></section>
    </div>
  </div>`;
  el.querySelector('#closeshop').onclick = () => { G.screen = 'idle'; renderShop(); };
  el.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.onclick = () => buy(btn.dataset.buy);
  });
}

function spend(price) {
  if (G.coins < price) { say(`Pippa shakes her head. ${fmt(price)} coins, and you hold ${fmt(G.coins)}.`); sfx.deny(); return false; }
  G.coins -= price;
  return true;
}

export function buy(spec) {
  const [kind, idxStr] = spec.split(':');
  const i = Number(idxStr);
  if (kind === 'rod') {
    if (!G.ownedRods[i] && !spend(RODS[i].price)) return;
    G.ownedRods[i] = true; G.rodIdx = i;
    say(`${RODS[i].name} in hand: ${RODS[i].reach} m reach, tension ${RODS[i].tension}.`);
  } else if (kind === 'lure') {
    if (!G.ownedLures[i] && !spend(LURES[i].price)) return;
    G.ownedLures[i] = true; G.lureIdx = i;
    say(`${LURES[i].name} tied on. Bite ×${LURES[i].bite}.`);
  } else if (kind === 'bait') {
    if (!spend(BAITS[i].price * 5)) return;
    G.baitStock[i] += 5; G.baitIdx = i;
    say(`Five ${BAITS[i].name} in the tin. Stock ×${G.baitStock[i]}.`);
  } else if (kind === 'forgive') {
    if (!spend(150)) return;
    addDebt(-25, 'Pippa stamps the ledger PAID.');
  }
  sfx.buy();
  renderShop();
}
