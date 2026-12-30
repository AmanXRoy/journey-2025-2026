import * as THREE from 'three';
import BOOK_SPREADS from './data/bookContent.json';
import { drawMemoryIllustration } from './memoryIllustrations.js';

function buildCoverBase(width, height, drawDetailFn) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d');

  // Deep midnight-plum velvet leather gradient
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    80,
    width * 0.5,
    height * 0.5,
    height * 0.78
  );
  grad.addColorStop(0, '#2a162b');
  grad.addColorStop(0.55, '#190d1e');
  grad.addColorStop(1, '#0d0611');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#505050';
  bctx.fillRect(0, 0, width, height);

  // Fine leather grain
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 0.6 + Math.random() * 1.3;
    const alpha = 0.025 + Math.random() * 0.045;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,235,210,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = Math.random() > 0.5 ? 'rgba(128,128,128,0.2)' : 'rgba(42,42,42,0.2)';
    bctx.fillRect(x, y, r * 1.4, r * 1.4);
  }

  const drawGold = (drawFn) => {
    const goldGrad = ctx.createLinearGradient(0, 0, width, height);
    goldGrad.addColorStop(0, '#f7dc88');
    goldGrad.addColorStop(0.35, '#d4a243');
    goldGrad.addColorStop(0.7, '#ffeaa8');
    goldGrad.addColorStop(1, '#b68128');
    ctx.strokeStyle = goldGrad;
    ctx.fillStyle = goldGrad;
    drawFn(ctx, false);

    bctx.strokeStyle = '#ffffff';
    bctx.fillStyle = '#ffffff';
    drawFn(bctx, true);
  };

  // Shared ornate double border & corner filigree
  drawGold((c) => {
    c.lineWidth = 7;
    c.strokeRect(56, 56, width - 112, height - 112);

    c.lineWidth = 2.5;
    c.strokeRect(80, 80, width - 160, height - 160);

    const corners = [
      [80, 80, 1, 1],
      [width - 80, 80, -1, 1],
      [80, height - 80, 1, -1],
      [width - 80, height - 80, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      c.save();
      c.translate(cx, cy);
      c.scale(sx, sy);
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(0, 100);
      c.quadraticCurveTo(22, 22, 100, 0);
      c.moveTo(0, 64);
      c.quadraticCurveTo(18, 18, 64, 0);
      c.stroke();

      c.beginPath();
      c.arc(26, 26, 6, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });

  drawDetailFn(drawGold, bctx);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = 8;

  return { colorTex, bumpTex };
}

/**
 * Generates distinct front and back leather cover textures with gold foil embossing.
 */
export function createCoverTextures() {
  const width = 1024;
  const height = 1400;
  const centerX = width * 0.51;

  const front = buildCoverBase(width, height, (drawGold, bctx) => {
    drawGold((c, isBump) => {
      // Top Title Banner
      c.textAlign = 'center';
      c.font = '600 44px Cinzel, Georgia, serif';
      c.fillText('THE YEAR WE MET', centerX, 232);

      // Delicate divider with center diamond
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(centerX - 180, 268);
      c.lineTo(centerX - 18, 268);
      c.moveTo(centerX + 18, 268);
      c.lineTo(centerX + 180, 268);
      c.stroke();

      c.beginPath();
      c.moveTo(centerX, 258);
      c.lineTo(centerX + 10, 268);
      c.lineTo(centerX, 278);
      c.lineTo(centerX - 10, 268);
      c.closePath();
      c.fill();

      // Central Celestial Compass & "D · S" Monogram Seal
      c.save();
      c.translate(centerX, height * 0.49);

      c.lineWidth = 4.5;
      c.beginPath();
      c.arc(0, 0, 198, 0, Math.PI * 2);
      c.stroke();

      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 178, 0, Math.PI * 2);
      c.stroke();

      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 122, 0, Math.PI * 2);
      c.stroke();

      // 8-point compass rays starting cleanly outside the medallion
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * Math.PI) / 4);
        const outerLen = i % 2 === 0 ? 174 : 138;
        c.lineWidth = i % 2 === 0 ? 3 : 1.8;
        c.beginPath();
        c.moveTo(0, -outerLen);
        c.lineTo(13, -72);
        c.lineTo(0, -68);
        c.lineTo(-13, -72);
        c.closePath();
        c.stroke();
        c.restore();
      }

      // Orbiting stars
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6;
        c.beginPath();
        c.arc(Math.cos(angle) * 226, Math.sin(angle) * 226, i % 3 === 0 ? 5 : 2.5, 0, Math.PI * 2);
        c.fill();
      }

      // Clean dark-velvet inner seal
      c.save();
      c.fillStyle = isBump ? '#484848' : '#130917';
      c.beginPath();
      c.arc(0, 0, 68, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 68, 0, Math.PI * 2);
      c.stroke();

      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(0, 0, 58, 0, Math.PI * 2);
      c.stroke();

      c.save();
      if (!isBump) c.fillStyle = '#fff1bd';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 46px Cinzel, Georgia, serif';
      c.fillText('D · S', 0, 3);
      c.restore();

      c.restore();

      // Bottom Date Banner
      c.font = '500 25px Cinzel, Georgia, serif';
      c.fillText('✦   DEC 2025 — DEC 2026   ✦', centerX, height - 180);
    });
  });

  const back = buildCoverBase(width, height, (drawGold) => {
    drawGold((c) => {
      // Back cover centerpiece: Sagittarius Constellation & Bow-and-Arrow Crest
      c.save();
      c.translate(centerX, height * 0.47);

      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(0, 0, 178, 0, Math.PI * 2);
      c.stroke();

      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(0, 0, 160, 0, Math.PI * 2);
      c.stroke();

      // Sagittarius "Archer / Teapot" star pattern
      const sagStars = [
        [-68, 34, 5.5],   // 0 Kaus Australis (base)
        [-42, 6, 4.5],    // 1 Kaus Media
        [-22, -28, 5.0],  // 2 Kaus Borealis (top of bow)
        [-88, -8, 4.0],   // 3 Alnasl (arrow tip)
        [18, -58, 5.5],   // 4 Nunki
        [52, -32, 4.5],   // 5 Tau Sagittarii
        [36, 14, 4.5],    // 6 Zeta Sagittarii
        [84, 38, 4.0],    // 7 Handle outer
        [72, -10, 3.8],   // 8 Handle upper
      ];
      const sagEdges = [
        [0, 1], [1, 2], [1, 3], [0, 3], // Bow & arrow head
        [2, 4], [4, 5], [5, 6], [6, 1], [6, 0], // Main body
        [5, 8], [8, 7], [7, 6], // Handle
      ];

      c.lineWidth = 2;
      c.setLineDash([5, 5]);
      for (const [a, b] of sagEdges) {
        c.beginPath();
        c.moveTo(sagStars[a][0], sagStars[a][1]);
        c.lineTo(sagStars[b][0], sagStars[b][1]);
        c.stroke();
      }
      c.setLineDash([]);

      for (const [sx, sy, sr] of sagStars) {
        c.beginPath();
        c.arc(sx, sy, sr, 0, Math.PI * 2);
        c.fill();
      }

      // Subtle diagonal arrow motif behind the ring
      c.save();
      c.rotate(-Math.PI / 4);
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(0, 126);
      c.lineTo(0, -126);
      c.moveTo(-12, -106);
      c.lineTo(0, -128);
      c.lineTo(12, -106);
      c.stroke();
      c.restore();

      c.restore();

      // Sagittarius colophon at bottom of back cover
      c.textAlign = 'center';
      c.font = '600 26px Cinzel, Georgia, serif';
      c.fillText('✦   SAGITTARIUS   ✦', centerX, height - 215);
      c.font = '400 20px Cinzel, Georgia, serif';
      c.fillText('WRITTEN IN STARLIGHT', centerX, height - 175);
    });
  });

  return {
    frontColorTex: front.colorTex,
    frontBumpTex: front.bumpTex,
    backColorTex: back.colorTex,
    backBumpTex: back.bumpTex,
  };
}

/**
 * Generates procedural leather spine texture with raised gold bands.
 */
export function createSpineTexture() {
  const width = 256;
  const height = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#180e1d';
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical shading for curved spine look
  const shade = ctx.createLinearGradient(0, 0, width, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.45)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  shade.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  // Raised gold ribs
  const ribYs = [160, 380, 620, 860, 1100, 1260];
  for (const y of ribYs) {
    const g = ctx.createLinearGradient(0, y - 14, 0, y + 14);
    g.addColorStop(0, '#5a3d12');
    g.addColorStop(0.5, '#f6d77e');
    g.addColorStop(1, '#5a3d12');
    ctx.fillStyle = g;
    ctx.fillRect(14, y - 8, width - 28, 16);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates layered paper edge texture for the page block sides.
 */
export function createPageEdgeTexture() {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(0, 0, width, height);

  for (let x = 0; x < width; x += 2) {
    const tone = 210 + Math.floor(Math.random() * 34);
    const warm = tone - 18;
    const blue = tone - 44;
    ctx.fillStyle = `rgb(${tone}, ${warm}, ${blue})`;
    ctx.fillRect(x, 0, 2, height);
  }

  // Soft golden gilt tint
  const gilt = ctx.createLinearGradient(0, 0, 0, height);
  gilt.addColorStop(0, 'rgba(218, 178, 92, 0.25)');
  gilt.addColorStop(0.5, 'rgba(255, 248, 230, 0.05)');
  gilt.addColorStop(1, 'rgba(180, 140, 68, 0.25)');
  ctx.fillStyle = gilt;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getTotalSpreads() {
  return BOOK_SPREADS.length;
}

export function getSpreadLabel(spreadIndex) {
  const safeIdx = ((spreadIndex % BOOK_SPREADS.length) + BOOK_SPREADS.length) % BOOK_SPREADS.length;
  return `${BOOK_SPREADS[safeIdx].month} (${safeIdx + 1}/${BOOK_SPREADS.length})`;
}

let parchmentBaseCanvas = null;

function getParchmentBase(width, height) {
  if (parchmentBaseCanvas) return parchmentBaseCanvas;
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  // Bright, high-contrast ivory parchment base
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    80,
    width * 0.5,
    height * 0.5,
    height * 0.72
  );
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(0.65, '#f6ecd7');
  bg.addColorStop(1, '#e7d6b5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper fibers (drawn once and reused across all pages)
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(120, 88, 45, 0.045)' : 'rgba(255, 250, 238, 0.06)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Inner ruled frame
  ctx.strokeStyle = 'rgba(145, 108, 56, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, width - 108, height - 108);

  parchmentBaseCanvas = c;
  return c;
}

/**
 * Renders a single parchment page texture (left = photo + quote, right = personal writing).
 */
export function createPageTexture(spreadIndex, side /* 'left' | 'right' */) {
  const safeIdx = ((spreadIndex % BOOK_SPREADS.length) + BOOK_SPREADS.length) % BOOK_SPREADS.length;
  const spread = BOOK_SPREADS[safeIdx];

  const width = 768;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Copy pre-rendered parchment base
  ctx.drawImage(getParchmentBase(width, height), 0, 0);

  // Spine gutter shadow
  const gutterGrad =
    side === 'left'
      ? ctx.createLinearGradient(width - 90, 0, width, 0)
      : ctx.createLinearGradient(0, 0, 90, 0);
  if (side === 'left') {
    gutterGrad.addColorStop(0, 'rgba(70, 46, 22, 0)');
    gutterGrad.addColorStop(1, 'rgba(42, 26, 12, 0.34)');
    ctx.fillStyle = gutterGrad;
    ctx.fillRect(width - 90, 0, 90, height);
  } else {
    gutterGrad.addColorStop(0, 'rgba(42, 26, 12, 0.34)');
    gutterGrad.addColorStop(1, 'rgba(70, 46, 22, 0)');
    ctx.fillStyle = gutterGrad;
    ctx.fillRect(0, 0, 90, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  if (side === 'left') {
    renderLeftPicturePage(ctx, spread.month, spread.left, width, height, tex);
  } else {
    renderRightWritingPage(ctx, spread.month, spread.right, width, height);
  }

  return tex;
}

function fitCenteredText(ctx, text, x, y, maxWidth, fontTemplate, sizes) {
  ctx.textAlign = 'center';
  for (const size of sizes) {
    ctx.font = fontTemplate.replace('{size}', size);
    if (ctx.measureText(text).width <= maxWidth) {
      ctx.fillText(text, x, y);
      return;
    }
  }
  ctx.font = fontTemplate.replace('{size}', sizes[sizes.length - 1]);
  ctx.fillText(text, x, y, maxWidth);
}

function renderLeftPicturePage(ctx, month, leftData, width, height, tex) {
  // Month header
  ctx.fillStyle = '#5c3b16';
  fitCenteredText(ctx, month, width / 2, 108, 590, '600 {size}px Cinzel, Georgia, serif', [23, 20, 18]);

  ctx.fillStyle = '#2d1c0e';
  fitCenteredText(
    ctx,
    leftData.caption,
    width / 2,
    146,
    590,
    'italic 400 {size}px "Cormorant Garamond", Georgia, serif',
    [27, 24, 21]
  );

  // Archival photo mat / frame
  const frameX = 104;
  const frameY = 180;
  const frameW = width - 208;
  const frameH = 490;

  // Soft drop shadow behind photo frame
  ctx.save();
  ctx.fillStyle = 'rgba(40, 24, 10, 0.22)';
  ctx.fillRect(frameX + 8, frameY + 10, frameW, frameH);
  ctx.restore();

  // Cream mat border
  ctx.fillStyle = '#fbf5e6';
  ctx.fillRect(frameX, frameY, frameW, frameH);
  ctx.strokeStyle = '#b48a46';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(frameX, frameY, frameW, frameH);

  // Inner picture box
  const pad = 22;
  const picX = frameX + pad;
  const picY = frameY + pad;
  const picW = frameW - pad * 2;
  const picH = frameH - pad * 2;

  drawMemoryIllustration(ctx, leftData.scene, picX, picY, picW, picH);

  // If user supplies an imageUrl, load and draw it over the mockup
  if (leftData.imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(picX, picY, picW, picH);
      ctx.clip();
      const scale = Math.max(picW / img.width, picH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, picX + (picW - dw) / 2, picY + (picH - dh) / 2, dw, dh);
      ctx.restore();
      tex.needsUpdate = true;
    };
    img.src = leftData.imageUrl;
  }

  // Gold photo corner mounts
  const cornerSize = 24;
  ctx.fillStyle = '#c89b4b';
  const corners = [
    [frameX, frameY, 1, 1],
    [frameX + frameW, frameY, -1, 1],
    [frameX, frameY + frameH, 1, -1],
    [frameX + frameW, frameY + frameH, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + cornerSize * sx, cy);
    ctx.lineTo(cx, cy + cornerSize * sy);
    ctx.closePath();
    ctx.fill();
  }

  // Decorative divider above quote
  ctx.strokeStyle = 'rgba(120, 82, 34, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(200, 720);
  ctx.lineTo(width - 200, 720);
  ctx.stroke();

  // Quote below the picture (classic regular italic weight, crisp dark ink)
  ctx.fillStyle = '#180f08';
  ctx.font = 'italic 400 35px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  wrapCenteredText(ctx, leftData.quote, width / 2, 782, width - 164, 48);
}

function renderRightWritingPage(ctx, month, rightData, width, height) {
  // Header
  ctx.fillStyle = '#5c3b16';
  fitCenteredText(ctx, month, width / 2, 108, 590, '600 {size}px Cinzel, Georgia, serif', [23, 20, 18]);

  ctx.fillStyle = '#180f08';
  fitCenteredText(
    ctx,
    rightData.title,
    width / 2,
    160,
    590,
    '600 {size}px Cinzel, Georgia, serif',
    [38, 34, 30, 26]
  );

  // Divider line
  ctx.strokeStyle = 'rgba(120, 82, 34, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(130, 190);
  ctx.lineTo(width - 130, 190);
  ctx.stroke();

  // Subtle ruled journal lines for the writing area
  ctx.strokeStyle = 'rgba(130, 92, 42, 0.16)';
  ctx.lineWidth = 1;
  for (let ly = 286; ly <= 920; ly += 48) {
    ctx.beginPath();
    ctx.moveTo(96, ly);
    ctx.lineTo(width - 76, ly);
    ctx.stroke();
  }

  // Body text with illuminated drop cap
  const marginX = 96;
  const textWidth = width - marginX - 76;
  let cursorY = 276;

  // Drop cap box
  ctx.fillStyle = 'rgba(178, 124, 42, 0.16)';
  ctx.fillRect(marginX, cursorY - 50, 74, 74);
  ctx.strokeStyle = '#8b5c1e';
  ctx.lineWidth = 2;
  ctx.strokeRect(marginX, cursorY - 50, 74, 74);

  ctx.fillStyle = '#7c2218';
  ctx.font = '700 60px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(rightData.dropCap, marginX + 37, cursorY + 8);

  // Paragraphs (larger, crisp dark ink)
  ctx.textAlign = 'left';

  rightData.paragraphs.forEach((para, idx) => {
    const isPlaceholder = para.startsWith('[');
    ctx.fillStyle = isPlaceholder ? '#432d1a' : '#180f08';
    ctx.font = isPlaceholder
      ? 'italic 400 31px "Cormorant Garamond", Georgia, serif'
      : '400 33px "Cormorant Garamond", Georgia, serif';

    const words = para.split(' ');
    let line = '';
    const lineHeight = 48;
    let firstLineOfFirstPara = idx === 0;

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      const maxW = firstLineOfFirstPara ? textWidth - 90 : textWidth;
      if (ctx.measureText(testLine).width > maxW && line) {
        const startX = firstLineOfFirstPara ? marginX + 90 : marginX;
        ctx.fillText(line, startX, cursorY);
        line = words[i];
        cursorY += lineHeight;
        if (cursorY > 340) firstLineOfFirstPara = false;
      } else {
        line = testLine;
      }
    }
    if (line) {
      const startX = firstLineOfFirstPara ? marginX + 90 : marginX;
      ctx.fillText(line, startX, cursorY);
      cursorY += lineHeight + 26;
    }
  });

  // Page number
  ctx.fillStyle = '#4a3115';
  ctx.font = '700 22px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`— ${rightData.pageNum} —`, width / 2, height - 70);
}

function wrapCenteredText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
