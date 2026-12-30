/**
 * Story-matched custom canvas illustrations for each month's left-hand keepsake frame.
 */
export function drawMemoryIllustration(ctx, scene, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Base atmospheric backdrop
  drawBackdrop(ctx, scene, x, y, w, h);

  switch (scene) {
    case 'dec_lamp':
      drawDecLamp(ctx, x, y, w, h);
      break;
    case 'jan_juice':
      drawJanJuice(ctx, x, y, w, h);
      break;
    case 'feb_orbit':
      drawFebOrbit(ctx, x, y, w, h);
      break;
    case 'mar_desks':
      drawMarDesks(ctx, x, y, w, h);
      break;
    case 'apr_manali':
      drawAprManali(ctx, x, y, w, h);
      break;
    case 'may_sissu':
      drawMaySissu(ctx, x, y, w, h);
      break;
    case 'jun_storm':
      drawJunStorm(ctx, x, y, w, h);
      break;
    case 'jul_door':
      drawJulDoor(ctx, x, y, w, h);
      break;
    case 'aug_ride':
      drawAugRide(ctx, x, y, w, h);
      break;
    case 'sep_temple':
      drawSepTemple(ctx, x, y, w, h);
      break;
    case 'oct_festival':
      drawOctFestival(ctx, x, y, w, h);
      break;
    case 'nov_diwali':
      drawNovDiwali(ctx, x, y, w, h);
      break;
    case 'dec_finale':
      drawDecFinale(ctx, x, y, w, h);
      break;
    default:
      drawSeasonalDefault(ctx, scene, x, y, w, h);
      break;
  }

  ctx.restore();
}

function drawBackdrop(ctx, scene, x, y, w, h) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (scene === 'jan_juice' || scene === 'apr_manali') {
    grad.addColorStop(0, '#1e2547');
    grad.addColorStop(0.55, '#6d4c7d');
    grad.addColorStop(1, '#e8a898');
  } else if (scene === 'sep_temple') {
    grad.addColorStop(0, '#131736');
    grad.addColorStop(0.5, '#7c3f58');
    grad.addColorStop(1, '#f4b378');
  } else if (scene === 'may_sissu' || scene === 'aug_ride' || scene === 'dec_lamp') {
    grad.addColorStop(0, '#070b1e');
    grad.addColorStop(0.55, '#162044');
    grad.addColorStop(1, '#2b335c');
  } else if (scene === 'jul_door' || scene === 'autumn_mist') {
    grad.addColorStop(0, '#1e1633');
    grad.addColorStop(0.55, '#6e3a4b');
    grad.addColorStop(1, '#e2a366');
  } else {
    grad.addColorStop(0, '#0b1026');
    grad.addColorStop(0.6, '#1b264f');
    grad.addColorStop(1, '#323e70');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Subtle stars
  ctx.fillStyle = 'rgba(255, 245, 220, 0.78)';
  for (let i = 0; i < 36; i++) {
    const sx = x + ((i * 97 + 23) % w);
    const sy = y + ((i * 53 + 17) % (h * 0.62));
    const r = i % 5 === 0 ? 2.1 : 1.1;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDecLamp(ctx, x, y, w, h) {
  const cx = x + w * 0.48;
  const tableY = y + h * 0.76;

  // Table surface
  ctx.fillStyle = 'rgba(18, 12, 24, 0.85)';
  ctx.fillRect(x, tableY, w, h * 0.24);

  // Warm lamp light cone
  const cone = ctx.createRadialGradient(cx, y + h * 0.42, 10, cx, y + h * 0.52, 175);
  cone.addColorStop(0, 'rgba(255, 230, 150, 0.72)');
  cone.addColorStop(0.5, 'rgba(255, 195, 100, 0.22)');
  cone.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(cx, y + h * 0.5, 180, 0, Math.PI * 2);
  ctx.fill();

  // Cute little desk lamp
  ctx.strokeStyle = '#e5b963';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, tableY);
  ctx.lineTo(cx, y + h * 0.46);
  ctx.stroke();

  // Lamp base
  ctx.fillStyle = '#d4a243';
  ctx.beginPath();
  ctx.ellipse(cx, tableY, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lamp shade
  ctx.fillStyle = '#fff0be';
  ctx.beginPath();
  ctx.moveTo(cx - 32, y + h * 0.34);
  ctx.lineTo(cx + 32, y + h * 0.34);
  ctx.lineTo(cx + 50, y + h * 0.48);
  ctx.lineTo(cx - 50, y + h * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c89232';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Steaming coffee mug beside lamp
  const mx = x + w * 0.72;
  ctx.fillStyle = '#f5e6cf';
  ctx.fillRect(mx - 18, tableY - 34, 36, 34);
  ctx.strokeStyle = '#f5e6cf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(mx + 18, tableY - 17, 10, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  // Steam wisps
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(mx - 6 + i * 12, tableY - 40);
    ctx.quadraticCurveTo(mx - 12 + i * 12, tableY - 56, mx - 4 + i * 12, tableY - 70);
    ctx.stroke();
  }

  // Two swapped Secret Santa tags ("D" & "S")
  drawTag(ctx, x + w * 0.24, y + h * 0.66, -0.18, 'D');
  drawTag(ctx, x + w * 0.31, y + h * 0.69, 0.16, 'S');
}

function drawTag(ctx, tx, ty, rot, letter) {
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(rot);
  ctx.fillStyle = '#f8ebd0';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 2;
  ctx.fillRect(-16, -24, 32, 46);
  ctx.strokeRect(-16, -24, 32, 46);
  ctx.fillStyle = '#6f2326';
  ctx.font = '700 18px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText(letter, 0, 6);
  ctx.restore();
}

function drawJanJuice(ctx, x, y, w, h) {
  const tableY = y + h * 0.75;
  ctx.fillStyle = 'rgba(22, 16, 30, 0.75)';
  ctx.fillRect(x, tableY, w, h * 0.25);

  // Warm afternoon sun glow
  const sun = ctx.createRadialGradient(x + w * 0.72, y + h * 0.28, 8, x + w * 0.72, y + h * 0.28, 120);
  sun.addColorStop(0, 'rgba(255, 226, 150, 0.9)');
  sun.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.28, 120, 0, Math.PI * 2);
  ctx.fill();

  // Two tall juice glasses
  drawJuiceGlass(ctx, x + w * 0.42, tableY, '#fb923c', -0.05);
  drawJuiceGlass(ctx, x + w * 0.58, tableY, '#f472b6', 0.05);
}

function drawJuiceGlass(ctx, gx, baseY, color, tilt) {
  ctx.save();
  ctx.translate(gx, baseY);
  ctx.rotate(tilt);

  // Straw
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(4, -20);
  ctx.lineTo(14, -106);
  ctx.lineTo(26, -112);
  ctx.stroke();

  // Juice fill
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, -72);
  ctx.lineTo(20, -72);
  ctx.lineTo(15, -4);
  ctx.lineTo(-15, -4);
  ctx.closePath();
  ctx.fill();

  // Glass outline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-23, -84);
  ctx.lineTo(-16, 0);
  ctx.lineTo(16, 0);
  ctx.lineTo(23, -84);
  ctx.stroke();
  ctx.restore();
}

function drawFebOrbit(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h * 0.48;

  // Dual intersecting orbital rings
  ctx.strokeStyle = 'rgba(235, 198, 120, 0.55)';
  ctx.lineWidth = 2;
  [120, 82].forEach((r, idx) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.52, idx === 0 ? -0.35 : 0.35, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Two bright stars drawn into the same orbit
  const pts = [
    [cx - 56, cy - 18],
    [cx + 56, cy + 18],
  ];
  for (const [sx, sy] of pts) {
    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 28);
    g.addColorStop(0, '#fff7d6');
    g.addColorStop(1, 'rgba(255, 215, 130, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMarDesks(ctx, x, y, w, h) {
  const floorY = y + h * 0.74;
  ctx.fillStyle = 'rgba(14, 16, 30, 0.8)';
  ctx.fillRect(x, floorY, w, h * 0.26);

  // Two side-by-side glowing monitors
  const drawMonitor = (mx) => {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2.5;
    ctx.fillRect(mx - 42, floorY - 76, 84, 52);
    ctx.strokeRect(mx - 42, floorY - 76, 84, 52);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(mx - 5, floorY - 24, 10, 24);
    ctx.fillRect(mx - 22, floorY - 4, 44, 4);
  };
  drawMonitor(x + w * 0.34);
  drawMonitor(x + w * 0.66);

  // Golden thread connecting the two desks
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.34, floorY - 50);
  ctx.quadraticCurveTo(x + w * 0.5, floorY - 108, x + w * 0.66, floorY - 50);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawAprManali(ctx, x, y, w, h) {
  // Distant snow-capped Manali peaks
  ctx.fillStyle = '#2d375c';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.28, y + h * 0.42);
  ctx.lineTo(x + w * 0.54, y + h * 0.66);
  ctx.lineTo(x + w * 0.78, y + h * 0.36);
  ctx.lineTo(x + w, y + h * 0.68);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Snow caps
  ctx.fillStyle = 'rgba(245, 248, 255, 0.88)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, y + h * 0.42);
  ctx.lineTo(x + w * 0.2, y + h * 0.55);
  ctx.lineTo(x + w * 0.29, y + h * 0.52);
  ctx.lineTo(x + w * 0.36, y + h * 0.55);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + w * 0.78, y + h * 0.36);
  ctx.lineTo(x + w * 0.69, y + h * 0.5);
  ctx.lineTo(x + w * 0.79, y + h * 0.47);
  ctx.lineTo(x + w * 0.87, y + h * 0.51);
  ctx.closePath();
  ctx.fill();

  // Floating spring blossoms
  ctx.fillStyle = '#fbcfe8';
  for (let i = 0; i < 14; i++) {
    const px = x + ((i * 73 + 30) % w);
    const py = y + ((i * 47 + 40) % (h * 0.75));
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMaySissu(ctx, x, y, w, h) {
  const groundY = y + h * 0.76;

  // Mountain silhouettes
  ctx.fillStyle = '#0f1630';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.lineTo(x + w * 0.3, y + h * 0.44);
  ctx.lineTo(x + w * 0.62, y + h * 0.62);
  ctx.lineTo(x + w * 0.86, y + h * 0.4);
  ctx.lineTo(x + w, groundY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#090d1f';
  ctx.fillRect(x, groundY, w, h * 0.24);

  // Glowing Sissu eco-camp tent
  const tx = x + w * 0.36;
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(tx - 54, groundY);
  ctx.lineTo(tx, groundY - 76);
  ctx.lineTo(tx + 54, groundY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(tx - 16, groundY);
  ctx.lineTo(tx, groundY - 46);
  ctx.lineTo(tx + 16, groundY);
  ctx.closePath();
  ctx.fill();

  // Warm campfire glow beside tent
  const fx = x + w * 0.66;
  const fireGlow = ctx.createRadialGradient(fx, groundY - 8, 2, fx, groundY - 8, 45);
  fireGlow.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
  fireGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = fireGlow;
  ctx.beginPath();
  ctx.arc(fx, groundY - 8, 45, 0, Math.PI * 2);
  ctx.fill();
}

function drawJunStorm(ctx, x, y, w, h) {
  // Dramatic lightning bolt in distance
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.25, y + h * 0.14);
  ctx.lineTo(x + w * 0.21, y + h * 0.32);
  ctx.lineTo(x + w * 0.27, y + h * 0.34);
  ctx.lineTo(x + w * 0.2, y + h * 0.54);
  ctx.stroke();

  // Warm golden shelter glow around two standing silhouettes
  const cx = x + w * 0.52;
  const cy = y + h * 0.68;
  const aura = ctx.createRadialGradient(cx, cy - 20, 6, cx, cy - 20, 110);
  aura.addColorStop(0, 'rgba(253, 224, 130, 0.55)');
  aura.addColorStop(1, 'rgba(253, 224, 130, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy - 20, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#090b16';
  ctx.fillRect(x, cy + 44, w, h * 0.32);

  // Two figures standing close together
  drawSilhouette(ctx, cx - 18, cy + 44, 1.0);
  drawSilhouette(ctx, cx + 18, cy + 44, 0.92);
}

function drawSilhouette(ctx, sx, baseY, scale) {
  ctx.save();
  ctx.translate(sx, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#111428';
  ctx.beginPath();
  ctx.arc(0, -68, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-14, -54, 28, 54, 8);
  ctx.fill();
  ctx.restore();
}

function drawJulDoor(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const baseY = y + h * 0.78;

  // Radiant golden archway opening to a calm horizon
  const glow = ctx.createRadialGradient(cx, baseY - 90, 10, cx, baseY - 90, 150);
  glow.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
  glow.addColorStop(0.6, 'rgba(251, 191, 36, 0.35)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, baseY - 90, 150, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f5d782';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 56, baseY);
  ctx.lineTo(cx - 56, baseY - 110);
  ctx.arc(cx, baseY - 110, 56, Math.PI, 0, false);
  ctx.lineTo(cx + 56, baseY);
  ctx.stroke();

  ctx.fillStyle = '#121024';
  ctx.fillRect(x, baseY, w, h * 0.22);
}

function drawAugRide(ctx, x, y, w, h) {
  const horizonY = y + h * 0.68;

  // Shooting star for August 23 birthday
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.78, y + h * 0.16);
  ctx.lineTo(x + w * 0.56, y + h * 0.3);
  ctx.stroke();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(x + w * 0.56, y + h * 0.3, 4, 0, Math.PI * 2);
  ctx.fill();

  // Night road
  ctx.fillStyle = '#090c1a';
  ctx.fillRect(x, horizonY, w, h - horizonY);

  // Bike headlight beam cutting through the night
  const beam = ctx.createLinearGradient(x + w * 0.24, horizonY + 18, x + w * 0.78, horizonY + 46);
  beam.addColorStop(0, 'rgba(255, 238, 175, 0.85)');
  beam.addColorStop(1, 'rgba(255, 238, 175, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.24, horizonY + 18);
  ctx.lineTo(x + w * 0.78, horizonY + 2);
  ctx.lineTo(x + w * 0.78, horizonY + 62);
  ctx.closePath();
  ctx.fill();

  // Two steaming cups of late-night chai on the right
  const drawChai = (cx, cy) => {
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 22);
    ctx.lineTo(cx + 12, cy - 22);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.6)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 26);
    ctx.quadraticCurveTo(cx - 5, cy - 36, cx + 2, cy - 44);
    ctx.stroke();
  };
  drawChai(x + w * 0.74, horizonY + 84);
  drawChai(x + w * 0.84, horizonY + 84);
}

function drawSepTemple(ctx, x, y, w, h) {
  const groundY = y + h * 0.76;
  const cx = x + w * 0.5;

  // 5 AM dawn sun rising behind the hills
  const sunGlow = ctx.createRadialGradient(cx, groundY - 26, 10, cx, groundY - 26, 150);
  sunGlow.addColorStop(0, 'rgba(255, 240, 175, 0.95)');
  sunGlow.addColorStop(0.55, 'rgba(251, 146, 60, 0.35)');
  sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(cx, groundY - 26, 150, 0, Math.PI * 2);
  ctx.fill();

  // Hilltop silhouette
  ctx.fillStyle = '#140f24';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, groundY + 12);
  ctx.quadraticCurveTo(cx, groundY - 34, x + w, groundY + 14);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Temple shikhara silhouette
  ctx.fillStyle = '#1e1533';
  ctx.strokeStyle = '#f5d782';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 46, groundY - 12);
  ctx.lineTo(cx - 34, groundY - 68);
  ctx.lineTo(cx, groundY - 118);
  ctx.lineTo(cx + 34, groundY - 68);
  ctx.lineTo(cx + 46, groundY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing kalash / flag at peak
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(cx, groundY - 124, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawOctFestival(ctx, x, y, w, h) {
  // Warm festival string lights draped across the top
  ctx.strokeStyle = 'rgba(245, 215, 130, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.22);
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.36, x + w, y + h * 0.2);
  ctx.stroke();

  // Glowing hanging lanterns & fairy lights
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const lx = x + w * t;
    const ly = y + h * (0.21 + Math.sin(t * Math.PI) * 0.08);
    const glow = ctx.createRadialGradient(lx, ly + 18, 2, lx, ly + 18, 34);
    glow.addColorStop(0, 'rgba(255, 232, 160, 0.95)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly + 18, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(lx, ly + 18, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // City skyline silhouette below
  ctx.fillStyle = '#120d1e';
  const buildings = [
    [0, 0.72, 0.18],
    [0.18, 0.64, 0.16],
    [0.34, 0.74, 0.15],
    [0.49, 0.6, 0.17],
    [0.66, 0.7, 0.18],
    [0.84, 0.66, 0.16],
  ];
  for (const [bx, by, bw] of buildings) {
    ctx.fillRect(x + w * bx, y + h * by, w * bw + 1, h * (1 - by));
  }
}

function drawNovDiwali(ctx, x, y, w, h) {
  const tableY = y + h * 0.74;
  ctx.fillStyle = 'rgba(18, 10, 22, 0.85)';
  ctx.fillRect(x, tableY, w, h - tableY);

  // Three glowing earthen Diwali diyas
  const diyas = [
    [x + w * 0.28, tableY, 0.8],
    [x + w * 0.5, tableY + 6, 1.1],
    [x + w * 0.72, tableY, 0.8],
  ];

  for (const [dx, dy, s] of diyas) {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(s, s);

    // Warm flame halo
    const halo = ctx.createRadialGradient(0, -34, 4, 0, -34, 65);
    halo.addColorStop(0, 'rgba(255, 238, 170, 0.92)');
    halo.addColorStop(0.5, 'rgba(251, 146, 60, 0.3)');
    halo.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -34, 65, 0, Math.PI * 2);
    ctx.fill();

    // Earthen bowl
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-28, -10);
    ctx.quadraticCurveTo(0, 14, 28, -10);
    ctx.closePath();
    ctx.fill();

    // Golden flame
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.quadraticCurveTo(12, -28, 0, -14);
    ctx.quadraticCurveTo(-12, -28, 0, -54);
    ctx.fill();

    ctx.restore();
  }
}

function drawDecFinale(ctx, x, y, w, h) {
  const cx = x + w * 0.5;
  const cy = y + h * 0.38;

  // Radiant midnight moon / clock glow
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 130);
  glow.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
  glow.addColorStop(0.5, 'rgba(235, 198, 120, 0.28)');
  glow.addColorStop(1, 'rgba(235, 198, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 130, 0, Math.PI * 2);
  ctx.fill();

  // Midnight clock circle at 12:00
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 30);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 2, cy - 22);
  ctx.stroke();

  // Calm Udaipur lake & distant palace silhouette below
  const lakeY = y + h * 0.72;
  ctx.fillStyle = '#111633';
  ctx.beginPath();
  ctx.moveTo(x, lakeY);
  ctx.lineTo(x + w * 0.18, lakeY - 26);
  ctx.lineTo(x + w * 0.34, lakeY - 26);
  ctx.lineTo(x + w * 0.42, lakeY - 46);
  ctx.lineTo(x + w * 0.5, lakeY - 58);
  ctx.lineTo(x + w * 0.58, lakeY - 46);
  ctx.lineTo(x + w * 0.66, lakeY - 26);
  ctx.lineTo(x + w * 0.84, lakeY - 22);
  ctx.lineTo(x + w, lakeY);
  ctx.closePath();
  ctx.fill();

  // Lake water reflection
  ctx.fillStyle = 'rgba(10, 14, 34, 0.88)';
  ctx.fillRect(x, lakeY, w, h - lakeY);

  ctx.fillStyle = 'rgba(253, 230, 138, 0.32)';
  for (let i = 0; i < 6; i++) {
    const rw = 44 - i * 5;
    ctx.fillRect(cx - rw / 2, lakeY + 12 + i * 12, rw, 2.5);
  }
}

function drawSeasonalDefault(ctx, scene, x, y, w, h) {
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath();
  ctx.arc(x + w * 0.68, y + h * 0.3, 32, 0, Math.PI * 2);
  ctx.fill();

  if (scene === 'crescent') {
    ctx.fillStyle = '#151e3d';
    ctx.beginPath();
    ctx.arc(x + w * 0.68 + 12, y + h * 0.3 - 6, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(12, 14, 28, 0.72)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * 0.74);
  ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.64, x + w * 0.65, y + h * 0.76);
  ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.82, x + w, y + h * 0.7);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}
