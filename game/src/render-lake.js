// Painting Lake Marrowmere: phase sky, pine shore, the dock and angler,
// a line that bends with tension, fish that look like their species,
// lanterns at the shoals and the Mother's eye in Mother Deep at night.

import { G, phase, spot, rod } from './state.js';

const W = 960, H = 600, WATER_Y = 330;

function lerp(a, b, t) { return a + (b - a) * t; }
function hexMix(c1, c2, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [a, b] = [p(c1), p(c2)];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

export function drawFish(ctx, x, y, size, species, dir = 1, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const s = size;
  const wag = Math.sin(G.clock * 9 + x * 0.05) * s * 0.14;
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-s * 0.85, 0);
  ctx.lineTo(-s * 1.45, -s * 0.55 + wag);
  ctx.lineTo(-s * 1.3, wag * 0.4);
  ctx.lineTo(-s * 1.45, s * 0.55 + wag);
  ctx.closePath(); ctx.fill();
  // body by shape
  const tall = species.shape === 'bream' || species.shape === 'carp' ? 0.62
    : species.shape === 'eel' ? 0.2
    : species.shape === 'pike' || species.shape === 'mother' ? 0.3 : 0.42;
  const grad = ctx.createLinearGradient(0, -s * tall, 0, s * tall);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.65, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * tall, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, -s * tall * 0.85);
  ctx.quadraticCurveTo(s * 0.1, -s * (tall + 0.42), s * 0.45, -s * tall * 0.8);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(s * 0.25, s * tall * 0.45, s * 0.34, s * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  // species marks
  ctx.strokeStyle = species.fin;
  ctx.lineWidth = Math.max(1.5, s * 0.07);
  if (species.shape === 'perch' || species.shape === 'trout') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.3, -s * tall * 0.8);
      ctx.quadraticCurveTo(i * s * 0.3 + s * 0.12, 0, i * s * 0.3, s * tall * 0.8);
      ctx.stroke();
    }
  }
  if (species.shape === 'cat') {           // whiskers
    ctx.lineWidth = Math.max(1, s * 0.045);
    for (const dy of [-0.16, 0.05, 0.24]) {
      ctx.beginPath(); ctx.moveTo(s * 0.85, dy * s);
      ctx.quadraticCurveTo(s * 1.35, dy * s * 1.8, s * 1.7, dy * s * 2.4); ctx.stroke();
    }
  }
  if (species.shape === 'mother') {        // gold crown ridge + lantern lure
    ctx.fillStyle = '#d9b23a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.6 + i * s * 0.3, -s * tall * 0.9);
      ctx.lineTo(-s * 0.45 + i * s * 0.3, -s * (tall + 0.3));
      ctx.lineTo(-s * 0.3 + i * s * 0.3, -s * tall * 0.9);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#d9b23a';
    ctx.beginPath(); ctx.moveTo(s * 0.8, -s * 0.2);
    ctx.quadraticCurveTo(s * 1.3, -s * 0.9, s * 1.55, -s * 0.55); ctx.stroke();
    const glow = ctx.createRadialGradient(s * 1.55, -s * 0.5, 1, s * 1.55, -s * 0.5, s * 0.55);
    glow.addColorStop(0, 'rgba(255,220,120,0.95)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(s * 1.55, -s * 0.5, s * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  // scale arcs
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = Math.max(1, s * 0.04);
  for (let row = -1; row <= 1; row++) {
    for (let col = -2; col <= 1; col++) {
      ctx.beginPath();
      ctx.arc(col * s * 0.34 + (row % 2) * s * 0.16, row * s * tall * 0.42, s * 0.17, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.beginPath(); ctx.arc(s * 0.45, 0, s * tall * 0.75, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#10151c';
  ctx.beginPath(); ctx.arc(s * 0.68, -s * tall * 0.3, Math.max(2, s * 0.11), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(s * 0.71, -s * tall * 0.36, Math.max(1, s * 0.04), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath(); ctx.arc(s * 0.92, s * tall * 0.18, s * 0.14, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawShore(ctx, t) {
  const night = phase().id === 'night';
  // far mountains
  ctx.fillStyle = night ? '#16283f' : hexMix('#5a7d9c', phase().sky[1], 0.25);
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  const peaks = [0, 90, 210, 330, 470, 600, 730, 850, 960];
  const heights = [150, 70, 130, 55, 120, 75, 140, 85, 160];
  peaks.forEach((x, i) => ctx.lineTo(x, WATER_Y - heights[i]));
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  // snow caps
  ctx.fillStyle = night ? '#33506e' : 'rgba(255,255,255,0.85)';
  [[330, 55], [600, 75], [850, 85]].forEach(([x, h]) => {
    ctx.beginPath();
    ctx.moveTo(x - 26, WATER_Y - h + 26); ctx.lineTo(x, WATER_Y - h); ctx.lineTo(x + 26, WATER_Y - h + 26);
    ctx.lineTo(x + 8, WATER_Y - h + 17); ctx.lineTo(x, WATER_Y - h + 24); ctx.lineTo(x - 10, WATER_Y - h + 16);
    ctx.closePath(); ctx.fill();
  });
  // pine shore
  ctx.fillStyle = night ? '#0f2a22' : '#2e5d43';
  ctx.fillRect(0, WATER_Y - 34, W, 34);
  for (let i = 0; i < 46; i++) {
    const x = (i * 67 + 23) % W;
    const h = 34 + ((i * 37) % 44);
    if (x > 120 && x < 330) continue;      // keep the dock clearing open
    ctx.fillStyle = night ? '#0a2019' : (i % 3 ? '#26503a' : '#35704e');
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y - 30 - h);
    ctx.lineTo(x - h * 0.24, WATER_Y - 28);
    ctx.lineTo(x + h * 0.24, WATER_Y - 28);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, WATER_Y - 30, 4, 8);
  }
  // keeper's hut with a lit window
  ctx.fillStyle = night ? '#243447' : '#6b4a2f';
  ctx.fillRect(52, WATER_Y - 78, 74, 48);
  ctx.fillStyle = night ? '#16283f' : '#4a3220';
  ctx.beginPath();
  ctx.moveTo(44, WATER_Y - 78); ctx.lineTo(89, WATER_Y - 108); ctx.lineTo(134, WATER_Y - 78);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(76, WATER_Y - 64, 20, 18);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.strokeRect(76, WATER_Y - 64, 20, 18);
  // lanterns at the shoals / deep
  if (G.spotIdx >= 4 || night) {
    for (let i = 0; i < 6; i++) {
      const x = 430 + i * 92 + Math.sin(t * 0.7 + i) * 6;
      const y = WATER_Y + 16 + (i % 3) * 22 + Math.sin(t * 1.3 + i * 2) * 3;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 34);
      glow.addColorStop(0, 'rgba(255,205,110,0.8)');
      glow.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb84d';
      ctx.fillRect(x - 5, y - 7, 10, 13);
      ctx.fillStyle = '#7a4a17';
      ctx.fillRect(x - 6, y - 9, 12, 3);
    }
  }
}

function drawWater(ctx, t) {
  const night = phase().id === 'night';
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, night ? '#14344d' : '#3d8ab5');
  grad.addColorStop(0.35, night ? '#0e2a40' : '#2a6d96');
  grad.addColorStop(1, night ? '#07182a' : '#174a6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun / moon glitter path
  ctx.fillStyle = night ? 'rgba(220,235,255,0.20)' : 'rgba(255,230,170,0.28)';
  for (let i = 0; i < 42; i++) {
    const y = WATER_Y + 8 + i * 6.2;
    const wob = Math.sin(t * 2 + i * 1.7) * (6 + i * 0.7);
    const w = 14 + i * 2.6 + Math.sin(t * 3 + i) * 8;
    ctx.fillRect(660 + wob - w / 2, y, w, 2.4);
  }
  // wave lines
  ctx.strokeStyle = night ? 'rgba(160,205,240,0.20)' : 'rgba(255,255,255,0.30)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = WATER_Y + 18 + row * 36 + Math.sin(x * 0.02 + t * (1.1 + row * 0.16) + row * 2) * 3;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // depth ruler on the right
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = 'bold 12px system-ui';
  ctx.textAlign = 'right';
  const [dMin, dMax] = spot().depth;
  for (let d = Math.ceil(dMin); d <= dMax; d += 2) {
    const y = WATER_Y + 24 + ((d - dMin) / Math.max(1, dMax - dMin)) * (H - WATER_Y - 60);
    ctx.fillRect(W - 44, y, 16, 1.6);
    ctx.fillText(`${d}m`, W - 48, y + 4);
  }
  // fish shadows cruising
  for (const s of G.shadows) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#0a2438';
    ctx.translate(s.x * W, s.y * H + Math.sin(t * 2 + s.phase) * 4);
    ctx.scale(s.dir, 1);
    ctx.beginPath(); ctx.ellipse(0, 0, s.size, s.size * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s.size * 0.9, 0); ctx.lineTo(-s.size * 1.5, -s.size * 0.4);
    ctx.lineTo(-s.size * 1.5, s.size * 0.4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // ripples + splash particles
  for (const r of G.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${0.55 * r.life})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x * W, r.y * H, r.r * W, r.r * W * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,248,255,0.9)';
  for (const p of G.particles) {
    ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.size, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDockAndAngler(ctx, t) {
  const night = phase().id === 'night';
  // dock
  ctx.fillStyle = night ? '#3a2c1e' : '#7a5a38';
  ctx.fillRect(96, WATER_Y + 46, 238, 14);
  ctx.fillStyle = night ? '#2c2115' : '#5e452a';
  for (let i = 0; i < 7; i++) ctx.fillRect(104 + i * 34, WATER_Y + 46, 4, 14);
  ctx.fillRect(120, WATER_Y + 60, 12, 66);
  ctx.fillRect(300, WATER_Y + 60, 12, 66);
  // crate, bucket, lantern on the dock
  ctx.fillStyle = '#8a6a42'; ctx.fillRect(118, WATER_Y + 18, 34, 28);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.strokeRect(118, WATER_Y + 18, 34, 28);
  ctx.fillStyle = '#9db4c4';
  ctx.beginPath();
  ctx.moveTo(162, WATER_Y + 24); ctx.lineTo(188, WATER_Y + 24);
  ctx.lineTo(184, WATER_Y + 46); ctx.lineTo(166, WATER_Y + 46); ctx.closePath(); ctx.fill();
  const lg = ctx.createRadialGradient(322, WATER_Y + 22, 1, 322, WATER_Y + 22, 44);
  lg.addColorStop(0, 'rgba(255,205,110,0.85)'); lg.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(322, WATER_Y + 22, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb84d'; ctx.fillRect(317, WATER_Y + 14, 10, 15);

  // angler: seated, hat, coat, boots; arm follows the rod bend
  const ax = 238, ay = WATER_Y + 46;
  const bend = G.screen === 'fight' && G.fish ? Math.min(1, G.fish.tension / rod().tension) : G.screen === 'casting' ? G.castPower / 160 : 0.12;
  ctx.strokeStyle = night ? '#1c2733' : '#33475e';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 6); ctx.lineTo(ax + 34, ay - 2); ctx.stroke();      // thigh
  ctx.beginPath(); ctx.moveTo(ax + 34, ay - 2); ctx.lineTo(ax + 36, ay + 34); ctx.stroke(); // shin
  ctx.fillStyle = '#22262e'; ctx.fillRect(ax + 28, ay + 32, 24, 9);                          // boot
  ctx.strokeStyle = night ? '#2a3d52' : '#47617e';
  ctx.lineWidth = 19;
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 8); ctx.lineTo(ax + 4, ay - 58); ctx.stroke();   // torso coat
  ctx.fillStyle = '#d9b23a'; ctx.fillRect(ax - 8, ay - 30, 22, 6);                           // belt
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(ax + 7, ay - 74, 14, 0, Math.PI * 2); ctx.fill();                 // head
  ctx.fillStyle = '#5e452a';
  ctx.beginPath(); ctx.ellipse(ax + 7, ay - 84, 24, 6, -0.08, 0, Math.PI * 2); ctx.fill();   // hat brim
  ctx.fillRect(ax - 6, ay - 98, 27, 15);                                                     // hat crown
  ctx.fillStyle = '#a63d17'; ctx.fillRect(ax - 6, ay - 88, 27, 5);                           // hat band
  const handX = ax + 44, handY = ay - 52 + bend * 14;
  ctx.strokeStyle = night ? '#2a3d52' : '#47617e';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 52); ctx.lineTo(handX, handY); ctx.stroke();     // arm
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(handX, handY, 7, 0, Math.PI * 2); ctx.fill();

  // rod: a bending curve; tip follows tension
  const tipX = handX + 168 - bend * 56;
  const tipY = handY - 128 + bend * 74;
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 16);
  ctx.quadraticCurveTo(handX + 92, handY - 92 + bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i <= 4; i++) {
    const tt = i / 5;
    const gx = (1 - tt) * (1 - tt) * (handX - 26) + 2 * (1 - tt) * tt * (handX + 92) + tt * tt * tipX;
    const gy = (1 - tt) * (1 - tt) * (handY + 16) + 2 * (1 - tt) * tt * (handY - 92 + bend * 30) + tt * tt * tipY;
    ctx.beginPath(); ctx.arc(gx, gy, 3.4, 0, Math.PI * 2); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath(); ctx.arc(handX + 6, handY + 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a17';
  ctx.beginPath(); ctx.arc(handX + 6, handY + 12, 4, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY };
}

function drawLineAndFish(ctx, t, tip) {
  const inWater = ['waiting', 'bite', 'fight'].includes(G.screen);
  if (!inWater && G.screen !== 'landed') return;
  let bx, by;
  if (G.screen === 'fight' && G.fish) {
    bx = G.fish.x * W; by = G.fish.y * H;
  } else if (G.screen === 'landed' && G.fish) {
    bx = 372; by = WATER_Y + 6 + Math.sin(t * 6) * 5;
  } else {
    bx = 330 + (G.castDist / Math.max(10, rod().reach)) * 560;
    by = WATER_Y + 26 + G.depthM * 7 + Math.sin(t * 2.4) * 3 + G.bobberDip * 13;
  }
  // the line: slack curve when calm, a singing straight when tense
  const tension = G.screen === 'fight' && G.fish ? Math.min(1, G.fish.tension / rod().tension) : 0.15;
  ctx.strokeStyle = tension > 0.78 ? '#ff5a4d' : tension > 0.55 ? '#ffb84d' : 'rgba(240,248,255,0.85)';
  ctx.lineWidth = tension > 0.55 ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const sag = (1 - tension) * 66;
  ctx.quadraticCurveTo((tip.tipX + bx) / 2, Math.max(tip.tipY, by) + sag - 30, bx, by);
  ctx.stroke();

  if (G.screen === 'waiting' || G.screen === 'bite') {
    // bobber + closing bite ring
    ctx.fillStyle = '#e84a3d';
    ctx.beginPath(); ctx.arc(bx, by, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI); ctx.fill();
    ctx.fillRect(bx - 1.6, by - 17, 3.2, 10);
    if (G.screen === 'bite') {
      const frac = Math.max(0, G.biteWindow / (G.perfectWindow + 0.55));
      ctx.strokeStyle = frac > 0.55 ? '#7be495' : '#ffb84d';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(bx, by, 14 + frac * 46, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('!', bx, by - 34);
    }
  }

  if ((G.screen === 'fight' || G.screen === 'landed') && G.fish) {
    const f = G.fish;
    const size = 30 + Math.min(64, f.kg * 3.4);
    const surgeFlash = f.surge > 0;
    if (surgeFlash) {
      ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(bx, by, size * 1.55, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ff5a4d';
      ctx.font = '900 26px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(f.surgeDir > 0 ? 'SURGE →  brace ←' : '← SURGE  brace →', bx, by - size - 26);
    }
    drawFish(ctx, bx, by, size, f.species, f.surgeDir < 0 ? 1 : -1, 0.96);
    // distance tag under the fish
    ctx.fillStyle = 'rgba(8,20,32,0.78)';
    const label = `${f.species.name} · ${f.kg} kg · ${Math.max(0, f.dist).toFixed(1)} m out`;
    ctx.font = 'bold 15px system-ui';
    const w = ctx.measureText(label).width + 22;
    ctx.beginPath(); ctx.roundRect(bx - w / 2, by + size * 0.72 + 8, w, 26, 8); ctx.fill();
    ctx.fillStyle = '#eaf6ff'; ctx.textAlign = 'center';
    ctx.fillText(label, bx, by + size * 0.72 + 26);
  }
}

function drawCastMeter(ctx) {
  if (G.screen !== 'casting') return;
  const x = 330, y = 120, w = 420, h = 26;
  ctx.fillStyle = 'rgba(8,20,32,0.82)';
  ctx.beginPath(); ctx.roundRect(x - 14, y - 42, w + 28, 96, 12); ctx.fill();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '900 19px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('CAST POWER — release SPACE in the gold', x, y - 14);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3d8ab5'); grad.addColorStop(0.62, '#7be495');
  grad.addColorStop(0.82, '#ffd97a'); grad.addColorStop(1, '#ff5a4d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  const px = x + (G.castPower / 100) * w;
  ctx.fillRect(px - 3, y - 7, 6, h + 14);
  ctx.font = 'bold 15px system-ui';
  const dist = 4 + (G.castPower / 100) * (rod().reach - 4);
  ctx.fillText(`${dist.toFixed(0)} m · depth ${(spot().depth[0] + (G.castPower / 100) * (spot().depth[1] - spot().depth[0])).toFixed(1)} m`, x, y + h + 24);
}

export function drawScene(ctx) {
  const t = G.clock;
  const ph = phase();
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, ph.sky[0]);
  sky.addColorStop(1, ph.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, WATER_Y);
  // sun or moon
  const sx = 660, sy = WATER_Y - 40 - ph.sun * 190;
  if (ph.id === 'night') {
    ctx.fillStyle = '#f4f0dc';
    ctx.beginPath(); ctx.arc(sx, 74, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ph.sky[0];
    ctx.beginPath(); ctx.arc(sx + 14, 66, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 137 + 41) % W, y = (i * 53 + 17) % 210;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  } else {
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 110);
    glow.addColorStop(0, 'rgba(255,236,180,0.95)');
    glow.addColorStop(0.35, 'rgba(255,205,110,0.55)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  }
  // clouds
  ctx.fillStyle = ph.id === 'night' ? 'rgba(30,48,72,0.75)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 263 + t * (4 + i)) % (W + 260)) - 130;
    const cy = 44 + i * 30;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 23], [-34, 8, 21], [8, -13, 24]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // birds at dawn/dusk
  if (ph.id === 'dawn' || ph.id === 'dusk') {
    ctx.strokeStyle = 'rgba(20,30,44,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      const bx = 180 + i * 96 + Math.sin(t * 0.5 + i) * 14;
      const by = 92 + (i % 3) * 26 + Math.sin(t * 2 + i * 2) * 4;
      const flap = Math.sin(t * 7 + i * 1.8) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 6, bx, by);
      ctx.quadraticCurveTo(bx, by - 6, bx + 13, by + flap);
      ctx.stroke();
    }
  }
  drawShore(ctx, t);
  drawWater(ctx, t);
  const tip = drawDockAndAngler(ctx, t);
  drawLineAndFish(ctx, t, tip);
  drawCastMeter(ctx);
  // debt vignette: the lake darkens as it is owed
  if (G.debt > 60) {
    const a = Math.min(0.34, (G.debt - 60) / 700);
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, 'rgba(10,6,24,0)');
    vg.addColorStop(1, `rgba(10,6,24,${a})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
}
