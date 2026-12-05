import * as THREE from 'three';

/**
 * Biresku Sanal Sergi — Aydınlık Çağdaş Galeri + Gerçekçi Işıklandırma + Uzay Tavan Camları
 * Merkez Rotunda + 4 Ana Sergi Kanadı (Kuzey, Doğu, Batı, Güney)
 */

const WING_LENGTH = 54; // d = 14m -> 68m
const WING_HALF_W = 8;  // width = 16m
const WING_HEIGHT = 6.2;
const ROTUNDA_HALF = 14;
const ROTUNDA_HEIGHT = 8.8;
const ARTWORK_CENTER_Y = 2.15;
const SPOTLIGHT_POOL_SIZE = 8;

// --- High-Resolution Procedural Textures & PBR Maps ---

function applyTextureQuality(tex, anisotropy = 8, repeatX = 1, repeatY = 1, isSRGB = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

function createFloorTextures(anisotropy, generatePBRMaps = true, size = 1024) {
  const s = size / 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = generatePBRMaps ? document.createElement('canvas') : null;
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d') : null;
  if (bumpCanvas) {
    bumpCanvas.width = size;
    bumpCanvas.height = size;
  }

  const roughCanvas = generatePBRMaps ? document.createElement('canvas') : null;
  const rCtx = roughCanvas ? roughCanvas.getContext('2d') : null;
  if (roughCanvas) {
    roughCanvas.width = size;
    roughCanvas.height = size;
  }

  // Base honed dark basalt / obsidian museum stone
  ctx.fillStyle = '#181a20';
  ctx.fillRect(0, 0, size, size);
  if (bCtx) {
    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, size, size);
  }
  if (rCtx) {
    rCtx.fillStyle = '#5c5c5c'; // subtle satin-honed dark stone
    rCtx.fillRect(0, 0, size, size);
  }

  const tiles = 4;
  const tileSize = size / tiles;

  // Subtle per-tile tonal variation
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shift = Math.floor((Math.random() - 0.5) * 8);
      ctx.fillStyle = `rgb(${24 + shift}, ${26 + shift}, ${32 + shift})`;
      ctx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);

      if (rCtx) {
        const rShift = Math.floor((Math.random() - 0.5) * 16);
        const rv = 88 + rShift;
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);
      }
    }
  }

  // Organic dark basalt & mineral veining
  const veinCount = Math.round(4200 * s);
  for (let i = 0; i < veinCount; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = (8 + Math.random() * 48) * s;
    const h = (1 + Math.random() * 2.6) * s;
    const shade = 28 + Math.floor(Math.random() * 22);
    const alpha = 0.08 + Math.random() * 0.16;
    ctx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 7}, ${alpha})`;
    ctx.fillRect(x, y, w, h);

    if (bCtx) {
      const bShade = 185 + Math.floor(Math.random() * 40);
      bCtx.fillStyle = `rgba(${bShade},${bShade},${bShade},0.2)`;
      bCtx.fillRect(x, y, w, h);
    }
  }

  // Fine mineral pores
  const poreCount = Math.round(2400 * s);
  for (let i = 0; i < poreCount; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 1.4;
    ctx.fillStyle = 'rgba(10, 11, 15, 0.28)';
    ctx.fillRect(x, y, r * 2, r);
    if (bCtx) {
      bCtx.fillStyle = 'rgba(130, 130, 130, 0.3)';
      bCtx.fillRect(x, y, r * 2, r);
    }
    if (rCtx) {
      rCtx.fillStyle = 'rgba(145, 145, 145, 0.35)';
      rCtx.fillRect(x, y, r * 2, r);
    }
  }

  // Precision stone tile grout joints
  ctx.strokeStyle = 'rgba(10, 11, 14, 0.72)';
  ctx.lineWidth = 3;
  if (bCtx) {
    bCtx.strokeStyle = '#606060';
    bCtx.lineWidth = 4;
  }
  if (rCtx) {
    rCtx.strokeStyle = '#d8d8d8';
    rCtx.lineWidth = 4;
  }

  const groutCtxs = [ctx];
  if (bCtx) groutCtxs.push(bCtx);
  if (rCtx) groutCtxs.push(rCtx);

  for (let i = 0; i <= tiles; i++) {
    const p = i * tileSize;
    for (const c of groutCtxs) {
      c.beginPath();
      c.moveTo(p, 0);
      c.lineTo(p, size);
      c.stroke();
      c.beginPath();
      c.moveTo(0, p);
      c.lineTo(size, p);
      c.stroke();
    }
  }

  return {
    map: applyTextureQuality(new THREE.CanvasTexture(colorCanvas), anisotropy, 24, 24, true),
    bumpMap: bumpCanvas ? applyTextureQuality(new THREE.CanvasTexture(bumpCanvas), anisotropy, 24, 24, false) : null,
    roughnessMap: roughCanvas ? applyTextureQuality(new THREE.CanvasTexture(roughCanvas), anisotropy, 24, 24, false) : null,
  };
}

function createWallTextures(anisotropy, generatePBRMaps = true, size = 1024) {
  const s = size / 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = generatePBRMaps ? document.createElement('canvas') : null;
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d') : null;
  if (bumpCanvas) {
    bumpCanvas.width = size;
    bumpCanvas.height = size;
  }

  const roughCanvas = generatePBRMaps ? document.createElement('canvas') : null;
  const rCtx = roughCanvas ? roughCanvas.getContext('2d') : null;
  if (roughCanvas) {
    roughCanvas.width = size;
    roughCanvas.height = size;
  }

  // Dark charcoal museum gallery Venetian plaster (#21242c)
  ctx.fillStyle = '#21242c';
  ctx.fillRect(0, 0, size, size);
  if (bCtx) {
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
  }
  if (rCtx) {
    rCtx.fillStyle = '#d4d4d4';
    rCtx.fillRect(0, 0, size, size);
  }

  // Broad Venetian trowel strokes
  const strokeCount = Math.round(850 * s);
  for (let i = 0; i < strokeCount; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rx = (20 + Math.random() * 52) * s;
    const ry = (10 + Math.random() * 30) * s;
    const angle = Math.random() * Math.PI;
    const v = 28 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 8},0.22)`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();

    if (bCtx) {
      const bv = 114 + Math.floor(Math.random() * 28);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
      bCtx.beginPath();
      bCtx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      bCtx.fill();
    }

    if (rCtx) {
      const rv = 195 + Math.floor(Math.random() * 42);
      rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
      rCtx.beginPath();
      rCtx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  // Fine plaster & mineral micro-grain
  const grainCount = Math.round((generatePBRMaps ? 16000 : 6000) * s);
  for (let i = 0; i < grainCount; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 24 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 8},0.28)`;
    ctx.fillRect(x, y, 1.5, 1.5);

    if (bCtx) {
      const bv = 102 + Math.floor(Math.random() * 52);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  return {
    map: applyTextureQuality(new THREE.CanvasTexture(colorCanvas), anisotropy, 12, 3, true),
    bumpMap: bumpCanvas ? applyTextureQuality(new THREE.CanvasTexture(bumpCanvas), anisotropy, 12, 3, false) : null,
    roughnessMap: roughCanvas ? applyTextureQuality(new THREE.CanvasTexture(roughCanvas), anisotropy, 12, 3, false) : null,
  };
}

function createWoodTextures(anisotropy, generateBump = true) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = generateBump ? document.createElement('canvas') : null;
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d') : null;
  if (bumpCanvas) {
    bumpCanvas.width = size;
    bumpCanvas.height = size;
  }

  ctx.fillStyle = '#3f3023';
  ctx.fillRect(0, 0, size, size);
  if (bCtx) {
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
  }

  for (let i = 0; i < 900; i++) {
    const y = Math.random() * size;
    const h = 1 + Math.random() * 3.5;
    const r = 46 + Math.floor(Math.random() * 32);
    const g = Math.floor(r * 0.76);
    const b = Math.floor(r * 0.56);
    ctx.fillStyle = `rgba(${r},${g},${b},0.34)`;
    ctx.fillRect(0, y, size, h);

    if (bCtx) {
      const bv = 100 + Math.floor(Math.random() * 55);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
      bCtx.fillRect(0, y, size, h);
    }
  }

  return {
    map: applyTextureQuality(new THREE.CanvasTexture(colorCanvas), anisotropy, 2, 2, true),
    bumpMap: bumpCanvas ? applyTextureQuality(new THREE.CanvasTexture(bumpCanvas), anisotropy, 2, 2, false) : null,
  };
}

function createLeatherTextures(anisotropy, generateBump = true) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = generateBump ? document.createElement('canvas') : null;
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d') : null;
  if (bumpCanvas) {
    bumpCanvas.width = size;
    bumpCanvas.height = size;
  }

  ctx.fillStyle = '#7a5034';
  ctx.fillRect(0, 0, size, size);
  if (bCtx) {
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, size, size);
  }

  const poreCount = generateBump ? 3200 : 1200;
  for (let i = 0; i < poreCount; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1.2 + Math.random() * 2.2;
    const shade = 100 + Math.floor(Math.random() * 36);
    ctx.fillStyle = `rgba(${shade}, ${Math.floor(shade * 0.66)}, ${Math.floor(shade * 0.43)}, 0.35)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    if (bCtx) {
      const bv = 115 + Math.floor(Math.random() * 50);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.45)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  return {
    map: applyTextureQuality(new THREE.CanvasTexture(colorCanvas), anisotropy, 3, 2, true),
    bumpMap: bumpCanvas ? applyTextureQuality(new THREE.CanvasTexture(bumpCanvas), anisotropy, 3, 2, false) : null,
  };
}

function createCanvasWeaveBump(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 4) {
    ctx.fillStyle = 'rgba(200,200,200,0.35)';
    ctx.fillRect(i, 0, 2, size);
    ctx.fillStyle = 'rgba(110,110,110,0.35)';
    ctx.fillRect(0, i, size, 2);
  }
  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy, 6, 6, false);
}

function createBrushedMetalTexture(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const y = Math.random() * size;
    const v = 60 + Math.floor(Math.random() * 65);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(0, y, size, 1);
  }
  return applyTextureQuality(new THREE.CanvasTexture(canvas), anisotropy, 2, 2, false);
}

function createSpotWashTexture(isMobile = false) {
  const size = isMobile ? 128 : 512;
  const s = size / 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  // Warm 2900K museum halogen/LED elliptical wash from top-center
  const grad = ctx.createRadialGradient(256 * s, 170 * s, 18 * s, 256 * s, 230 * s, 245 * s);
  grad.addColorStop(0, 'rgba(255, 224, 148, 0.50)');
  grad.addColorStop(0.35, 'rgba(255, 214, 128, 0.24)');
  grad.addColorStop(0.7, 'rgba(255, 205, 115, 0.07)');
  grad.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.12, 'rgba(245, 250, 255, 0.95)');
  grad.addColorStop(0.28, 'rgba(180, 212, 255, 0.35)');
  grad.addColorStop(0.58, 'rgba(110, 155, 255, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrightStarTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Soft core halo
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.08, 'rgba(238, 246, 255, 0.92)');
  grad.addColorStop(0.22, 'rgba(160, 200, 255, 0.25)');
  grad.addColorStop(0.55, 'rgba(90, 140, 255, 0.04)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Delicate 4-point diffraction spikes
  for (const angle of [0, Math.PI / 2]) {
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(angle);
    const spike = ctx.createLinearGradient(-58, 0, 58, 0);
    spike.addColorStop(0, 'rgba(200, 225, 255, 0)');
    spike.addColorStop(0.4, 'rgba(220, 235, 255, 0.22)');
    spike.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
    spike.addColorStop(0.6, 'rgba(220, 235, 255, 0.22)');
    spike.addColorStop(1, 'rgba(200, 225, 255, 0)');
    ctx.fillStyle = spike;
    ctx.fillRect(-58, -1.1, 116, 2.2);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpaceDomeTexture(isMobile = false) {
  const w = isMobile ? 1024 : 2048;
  const h = isMobile ? 512 : 1024;
  const s = w / 2048;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep cosmic void base
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#010207');
  bg.addColorStop(0.42, '#030611');
  bg.addColorStop(0.75, '#050816');
  bg.addColorStop(1, '#010206');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal Milky Way galactic band + multi-layered nebula clouds across zenith & upper dome
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const bandClouds = 80;
  for (let i = 0; i < bandClouds; i++) {
    const t = i / bandClouds;
    const cx = t * w + (Math.random() - 0.5) * 160 * s;
    const cy = (95 + Math.sin(t * Math.PI * 2.0 + 0.4) * 75 + (Math.random() - 0.5) * 115) * s;
    const rx = (140 + Math.random() * 260) * s;
    const ry = (65 + Math.random() * 120) * s;
    const rot = -0.35 + (Math.random() - 0.5) * 0.6;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    const palettePick = Math.random();
    if (palettePick < 0.36) {
      g.addColorStop(0, 'rgba(42, 86, 182, 0.22)');
      g.addColorStop(0.5, 'rgba(22, 48, 112, 0.10)');
    } else if (palettePick < 0.68) {
      g.addColorStop(0, 'rgba(104, 48, 168, 0.17)');
      g.addColorStop(0.5, 'rgba(52, 26, 98, 0.08)');
    } else if (palettePick < 0.88) {
      g.addColorStop(0, 'rgba(26, 118, 158, 0.17)');
      g.addColorStop(0.5, 'rgba(14, 58, 92, 0.07)');
    } else {
      g.addColorStop(0, 'rgba(178, 116, 68, 0.13)');
      g.addColorStop(0.5, 'rgba(92, 54, 30, 0.05)');
    }
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Subtle dark cosmic dust lanes breaking up the Milky Way glow
  for (let i = 0; i < 24; i++) {
    const t = i / 24;
    const cx = t * w + (Math.random() - 0.5) * 90 * s;
    const cy = (165 + Math.sin(t * Math.PI * 2.1 + 0.5) * 90 + (Math.random() - 0.5) * 45) * s;
    const r = (45 + Math.random() * 90) * s;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, 'rgba(2, 3, 9, 0.42)');
    g.addColorStop(1, 'rgba(2, 3, 9, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Crisp, pinpoint distant background stars baked into dome
  const bgStarCount = isMobile ? 2200 : 4200;
  for (let i = 0; i < bgStarCount; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.72);
    const r = 0.28 + Math.random() * 0.72;
    const alpha = 0.18 + Math.random() * 0.72;
    const tint = Math.random();
    if (tint < 0.2) {
      ctx.fillStyle = `rgba(185, 215, 255, ${alpha})`;
    } else if (tint < 0.35) {
      ctx.fillStyle = `rgba(255, 228, 185, ${alpha})`;
    } else {
      ctx.fillStyle = `rgba(242, 246, 255, ${alpha})`;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function createBireskuFallbackLogoTexture(anisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#faf7f0';
  ctx.fillRect(0, 0, 1024, 420);

  ctx.strokeStyle = '#b49052';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1000, 396);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#1b1d24';
  ctx.font = '700 124px "Cinzel", Georgia, serif';
  ctx.fillText('BİRESKU', 512, 165);

  ctx.fillStyle = '#8f6d31';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BİRLEŞMİŞ RESSAMLAR KULÜBÜ', 512, 275);

  ctx.fillStyle = '#5a5f6b';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('UNITED ARTIST CLUB', 512, 326);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function drawPlaqueToContext(ctx, artwork) {
  ctx.fillStyle = '#faf8f4';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#b4925a';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 136);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (artwork.title) {
    ctx.fillStyle = '#1d1e22';
    ctx.font = '600 26px "Cinzel", Georgia, serif';
    ctx.fillText(truncateText(ctx, artwork.title, 460), 256, 46);

    ctx.fillStyle = '#8b6a32';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText(ctx, artwork.artistName, 460), 256, 88);

    if (artwork.artistPeriod) {
      ctx.fillStyle = '#5f6470';
      ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(artwork.artistPeriod, 256, 118);
    }
  } else {
    ctx.fillStyle = '#1d1e22';
    ctx.font = '600 27px "Cinzel", Georgia, serif';
    ctx.fillText(truncateText(ctx, artwork.artistName, 460), 256, 52);

    ctx.fillStyle = '#8b6a32';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    const sub = artwork.artistPeriod || `Seçki #${artwork.orderInArtist}`;
    ctx.fillText(truncateText(ctx, sub, 460), 256, 94);
  }
}

function createWingPlaqueAtlas(artworks, anisotropy, isMobile = false) {
  const count = Math.max(1, artworks.length);
  const cols = 5;
  const rows = Math.ceil(count / cols);
  const cellW = isMobile ? 256 : 512;
  const cellH = isMobile ? 72 : 144;
  const totalW = cols * cellW;
  const totalH = rows * cellH;

  const canvas = document.createElement('canvas');
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < artworks.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    ctx.save();
    ctx.translate(col * cellW, row * cellH);
    ctx.scale(cellW / 512, cellH / 144);
    drawPlaqueToContext(ctx, artworks[i]);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return { tex, cols, rows, cellW, cellH, totalW, totalH };
}

function createPlaqueGeometryFromAtlas(atlas, idx) {
  const geo = new THREE.PlaneGeometry(0.92, 0.26);
  const col = idx % atlas.cols;
  const row = Math.floor(idx / atlas.cols);
  const u0 = (col * atlas.cellW) / atlas.totalW;
  const u1 = ((col + 1) * atlas.cellW) / atlas.totalW;
  const v1 = 1 - (row * atlas.cellH) / atlas.totalH;
  const v0 = 1 - ((row + 1) * atlas.cellH) / atlas.totalH;
  const uv = geo.attributes.uv;
  // PlaneGeometry vertex order: (0,1), (1,1), (0,0), (1,0)
  uv.setXY(0, u0, v1);
  uv.setXY(1, u1, v1);
  uv.setXY(2, u0, v0);
  uv.setXY(3, u1, v0);
  uv.needsUpdate = true;
  return geo;
}

function createEmbossedPlinthSignTextures(text, anisotropy, generateBump = true) {
  const w = 1024;
  const h = 220;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = generateBump ? document.createElement('canvas') : null;
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d') : null;
  if (bumpCanvas) {
    bumpCanvas.width = w;
    bumpCanvas.height = h;
  }

  // Dark obsidian stone plaque base
  ctx.fillStyle = '#12141a';
  ctx.fillRect(0, 0, w, h);
  if (bCtx) {
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, 0, w, h);
  }

  // Outer & inner embossed brass border
  ctx.strokeStyle = '#d4af63';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  if (bCtx) {
    bCtx.strokeStyle = '#ffffff';
    bCtx.lineWidth = 8;
    bCtx.strokeRect(10, 10, w - 20, h - 20);
    bCtx.lineWidth = 3;
    bCtx.strokeRect(20, 20, w - 40, h - 40);
  }

  const upperText = text.toUpperCase();
  let fontSize = 54;
  ctx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
  while (fontSize > 28 && ctx.measureText(upperText).width > 910) {
    fontSize -= 2;
    ctx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
  }

  ctx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (bCtx) {
    bCtx.font = `700 ${fontSize}px "Cinzel", Georgia, serif`;
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
  }

  // Subtle dark relief shadow + bright gold metallic highlight on color canvas
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillText(upperText, w / 2 + 2, h / 2 + 3);
  const goldGrad = ctx.createLinearGradient(0, h / 2 - 28, 0, h / 2 + 28);
  goldGrad.addColorStop(0, '#f3d999');
  goldGrad.addColorStop(0.5, '#d4af63');
  goldGrad.addColorStop(1, '#9e7a36');
  ctx.fillStyle = goldGrad;
  ctx.fillText(upperText, w / 2, h / 2);

  // Raised white relief on bump canvas
  if (bCtx) {
    bCtx.fillStyle = '#ffffff';
    bCtx.fillText(upperText, w / 2, h / 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  let bumpMap = null;
  if (bumpCanvas) {
    bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.anisotropy = anisotropy;
  }

  return { map, bumpMap };
}

function createSignTexture(title, subtitle, anisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#13151b';
  ctx.fillRect(0, 0, 1024, 220);

  ctx.strokeStyle = '#d4af63';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 1008, 204);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f2e8d4';
  let titleFontSize = 50;
  const upperTitle = title.toUpperCase();
  ctx.font = `700 ${titleFontSize}px "Cinzel", Georgia, serif`;
  while (titleFontSize > 26 && ctx.measureText(upperTitle).width > 930) {
    titleFontSize -= 2;
    ctx.font = `700 ${titleFontSize}px "Cinzel", Georgia, serif`;
  }
  ctx.fillText(upperTitle, 512, 86);

  ctx.fillStyle = '#d4af63';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(truncateText(ctx, subtitle, 930), 512, 152);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function truncateText(ctx, text, maxWidth) {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 4 && ctx.measureText(s + '…').width > maxWidth) {
    s = s.slice(0, -1);
  }
  return s + '…';
}

// --- Space Environment Builder ---

function buildSpaceEnvironment(scene, isMobile = false) {
  const spaceGroup = new THREE.Group();
  scene.add(spaceGroup);

  const domeGeo = new THREE.SphereGeometry(210, isMobile ? 28 : 64, isMobile ? 18 : 40);
  const domeMat = new THREE.MeshBasicMaterial({
    map: createSpaceDomeTexture(isMobile),
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const spaceDome = new THREE.Mesh(domeGeo, domeMat);
  spaceDome.renderOrder = 5;
  spaceGroup.add(spaceDome);

  const starSprite = createStarSpriteTexture();
  const brightSprite = createBrightStarTexture();

  // Layer 1: Multi-color 3D Starfield (scaled down on mobile for fill-rate)
  const starCount = isMobile ? 220 : 2800;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xc4dbff),
    new THREE.Color(0xffe6bd),
    new THREE.Color(0xaec7ff),
    new THREE.Color(0xfff4df),
  ];

  for (let i = 0; i < starCount; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(1 - v * 0.94);
    const r = 100 + Math.random() * 88;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 6;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const col = palette[Math.floor(Math.random() * palette.length)];
    const brightness = 0.65 + Math.random() * 0.35;
    colors[i * 3] = col.r * brightness;
    colors[i * 3 + 1] = col.g * brightness;
    colors[i * 3 + 2] = col.b * brightness;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starMat = new THREE.PointsMaterial({
    size: 0.62,
    map: starSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    sizeAttenuation: true,
  });
  const starField = new THREE.Points(starGeo, starMat);
  spaceGroup.add(starField);

  // Layer 2: Crisp deep-field pinpoint stars (desktop only; mobile uses baked dome stars)
  let microStars = null;
  if (!isMobile) {
    const microCount = 4200;
    const microPos = new Float32Array(microCount * 3);
    for (let i = 0; i < microCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(1 - v * 0.94);
      const r = 115 + Math.random() * 75;
      microPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      microPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 6;
      microPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const microGeo = new THREE.BufferGeometry();
    microGeo.setAttribute('position', new THREE.BufferAttribute(microPos, 3));
    microStars = new THREE.Points(
      microGeo,
      new THREE.PointsMaterial({
        size: 0.36,
        map: starSprite,
        color: 0xdce8ff,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        sizeAttenuation: true,
      })
    );
    spaceGroup.add(microStars);
  }

  // Layer 3: Prominent bright stars with delicate diffraction spikes
  const brightCount = isMobile ? 20 : 160;
  const brightPos = new Float32Array(brightCount * 3);
  const brightCols = new Float32Array(brightCount * 3);
  for (let i = 0; i < brightCount; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(1 - v * 0.88);
    const r = 105 + Math.random() * 65;
    brightPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    brightPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 10;
    brightPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const col = palette[Math.floor(Math.random() * palette.length)];
    brightCols[i * 3] = col.r;
    brightCols[i * 3 + 1] = col.g;
    brightCols[i * 3 + 2] = col.b;
  }
  const brightGeo = new THREE.BufferGeometry();
  brightGeo.setAttribute('position', new THREE.BufferAttribute(brightPos, 3));
  brightGeo.setAttribute('color', new THREE.BufferAttribute(brightCols, 3));
  const brightStars = new THREE.Points(
    brightGeo,
    new THREE.PointsMaterial({
      size: 2.1,
      map: brightSprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      sizeAttenuation: true,
    })
  );
  spaceGroup.add(brightStars);

  // Detailed Gas Giant Planet with realistic terminator shading & atmospheric Fresnel rim glow
  const pW = isMobile ? 512 : 1024;
  const pH = isMobile ? 256 : 512;
  const pCanvas = document.createElement('canvas');
  pCanvas.width = pW;
  pCanvas.height = pH;
  const pCtx = pCanvas.getContext('2d');
  const bandGrad = pCtx.createLinearGradient(0, 0, 0, pH);
  bandGrad.addColorStop(0.0, '#18243c');
  bandGrad.addColorStop(0.18, '#36507e');
  bandGrad.addColorStop(0.32, '#7c96bd');
  bandGrad.addColorStop(0.45, '#c7b89c');
  bandGrad.addColorStop(0.56, '#9eb3cf');
  bandGrad.addColorStop(0.70, '#5a739e');
  bandGrad.addColorStop(0.85, '#2b3e63');
  bandGrad.addColorStop(1.0, '#111a2d');
  pCtx.fillStyle = bandGrad;
  pCtx.fillRect(0, 0, pW, pH);

  // Atmospheric cloud bands & subtle storms
  for (let i = 0; i < (isMobile ? 55 : 110); i++) {
    const y = Math.random() * pH;
    const h = (2 + Math.random() * 14) * (pH / 512);
    const alpha = 0.06 + Math.random() * 0.14;
    pCtx.fillStyle = Math.random() > 0.45 ? `rgba(225, 232, 245, ${alpha})` : `rgba(24, 34, 58, ${alpha})`;
    pCtx.fillRect(0, y, pW, h);
  }
  const planetTex = new THREE.CanvasTexture(pCanvas);
  planetTex.colorSpace = THREE.SRGBColorSpace;

  const planetMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: planetTex },
      uSunDir: { value: new THREE.Vector3(-0.72, 0.48, 0.50).normalize() },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      void main() {
        vec3 texCol = texture2D(uMap, vUv).rgb;
        float ndl = dot(vNormalWorld, uSunDir);
        float diffuse = smoothstep(-0.18, 0.72, ndl);
        float rim = pow(1.0 - max(dot(vNormalWorld, vViewDir), 0.0), 3.4);
        float litRim = rim * smoothstep(-0.35, 0.4, ndl);
        vec3 atmos = vec3(0.42, 0.68, 1.0) * litRim * 0.78;
        vec3 col = texCol * (0.045 + diffuse * 0.95) + atmos;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    fog: false,
  });

  // High-detail multi-band planet ring with Cassini division
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d');
  const rGrad = rCtx.createRadialGradient(256, 256, 118, 256, 256, 252);
  rGrad.addColorStop(0.0, 'rgba(220, 200, 165, 0)');
  rGrad.addColorStop(0.14, 'rgba(185, 168, 138, 0.20)');
  rGrad.addColorStop(0.28, 'rgba(228, 206, 168, 0.48)');
  rGrad.addColorStop(0.48, 'rgba(208, 188, 152, 0.36)');
  rGrad.addColorStop(0.56, 'rgba(15, 20, 32, 0.04)'); // Cassini division
  rGrad.addColorStop(0.64, 'rgba(224, 204, 166, 0.40)');
  rGrad.addColorStop(0.84, 'rgba(188, 172, 146, 0.18)');
  rGrad.addColorStop(1.0, 'rgba(180, 165, 140, 0)');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, 512, 512);
  const ringTex = new THREE.CanvasTexture(rCanvas);
  ringTex.colorSpace = THREE.SRGBColorSpace;

  const planetGroup = new THREE.Group();
  planetGroup.position.set(7, 78, -6);
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(5.8, isMobile ? 24 : 48, isMobile ? 20 : 48),
    planetMat
  );
  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshBasicMaterial({
      map: ringTex,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      fog: false,
    })
  );
  ring.rotation.x = Math.PI / 2.45;
  ring.rotation.y = Math.PI / 6;
  planetGroup.add(planet, ring);
  spaceGroup.add(planetGroup);

  // Shooting stars / meteors streaking across the upper sky
  const shootingCanvas = document.createElement('canvas');
  shootingCanvas.width = 256;
  shootingCanvas.height = 16;
  const sCtx = shootingCanvas.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 8, 256, 8);
  sGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  sGrad.addColorStop(0.65, 'rgba(180, 215, 255, 0.35)');
  sGrad.addColorStop(0.92, 'rgba(240, 248, 255, 0.92)');
  sGrad.addColorStop(1, 'rgba(255, 255, 255, 1)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 5, 256, 6);
  const shootingTex = new THREE.CanvasTexture(shootingCanvas);
  shootingTex.colorSpace = THREE.SRGBColorSpace;

  const shootingStars = [];
  // Orient PlaneGeometry so +X (bright head) points along +Z and -X (fading tail) points along -Z
  const shootingGeoH = new THREE.PlaneGeometry(14, 0.48);
  shootingGeoH.rotateX(Math.PI / 2);
  shootingGeoH.rotateY(-Math.PI / 2);
  const shootingGeoV = new THREE.PlaneGeometry(14, 0.48);
  shootingGeoV.rotateY(-Math.PI / 2);

  const shootingCount = isMobile ? 2 : 4;
  for (let i = 0; i < shootingCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: shootingTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    });
    const group = new THREE.Group();
    if (isMobile) {
      group.add(new THREE.Mesh(shootingGeoH, mat));
    } else {
      group.add(new THREE.Mesh(shootingGeoH, mat), new THREE.Mesh(shootingGeoV, mat));
    }
    group.visible = false;
    spaceGroup.add(group);
    shootingStars.push({
      mesh: group,
      mat,
      timer: i * 1.9,
      duration: 1.4 + Math.random() * 0.8,
      cooldown: 3.0 + Math.random() * 3.5,
      startPos: new THREE.Vector3(),
      dir: new THREE.Vector3(1, 0, 0),
      lookTarget: new THREE.Vector3(),
      speed: 55 + Math.random() * 25,
      active: false,
    });
  }

  function resetShootingStar(st) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 25 + Math.random() * 55;
    st.startPos.set(
      Math.cos(angle) * dist,
      62 + Math.random() * 32,
      Math.sin(angle) * dist
    );
    const moveAngle = angle + Math.PI * (0.65 + Math.random() * 0.7);
    st.dir.set(Math.cos(moveAngle), -0.05, Math.sin(moveAngle)).normalize();
    st.mesh.position.copy(st.startPos);
    st.lookTarget.copy(st.startPos).add(st.dir);
    st.mesh.lookAt(st.lookTarget);
    st.timer = 0;
    st.active = true;
    st.mesh.visible = true;
  }

  function updateSpace(dt, elapsed) {
    spaceDome.rotation.y += dt * 0.0025;
    starField.rotation.y += dt * 0.012;
    if (microStars) microStars.rotation.y += dt * 0.007;
    brightStars.rotation.y += dt * 0.015;
    brightStars.material.opacity = 0.74 + Math.sin(elapsed * 2.2) * 0.22;
    brightStars.material.size = 2.0 + Math.sin(elapsed * 3.1) * 0.32;

    planet.rotation.y += dt * 0.045;
    ring.rotation.z += dt * 0.02;

    for (const st of shootingStars) {
      st.timer += dt;
      if (!st.active) {
        if (st.timer >= st.cooldown) {
          resetShootingStar(st);
        }
        continue;
      }
      const p = st.timer / st.duration;
      if (p >= 1) {
        st.active = false;
        st.timer = 0;
        st.mat.opacity = 0;
        st.mesh.visible = false;
      } else {
        st.mesh.position.addScaledVector(st.dir, st.speed * dt);
        st.mat.opacity = Math.sin(p * Math.PI) * 0.95;
      }
    }
  }

  return { starField, microStars, brightStars, spaceDome, planetGroup, updateSpace };
}

// --- Ceiling Geometry Helpers (with real transparent glass cutouts) ---

function createRotundaCeilingGeometry() {
  const shape = new THREE.Shape();
  const half = 14.5;
  shape.moveTo(-half, -half);
  shape.lineTo(half, -half);
  shape.lineTo(half, half);
  shape.lineTo(-half, half);
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, 7.2, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return new THREE.ShapeGeometry(shape, 48);
}

function createWingCeilingGeometry() {
  const shape = new THREE.Shape();
  const hw = WING_HALF_W;
  const hl = WING_LENGTH / 2;
  shape.moveTo(-hw, -hl);
  shape.lineTo(hw, -hl);
  shape.lineTo(hw, hl);
  shape.lineTo(-hw, hl);
  shape.closePath();

  // Midpoint along wing is d = 14 + 27 = 41. With rotation.order='YXZ' and (PI/2, wingAngle, 0),
  // local +y maps to +fwd, so hole center is cy = stripD - midD.
  const midD = ROTUNDA_HALF + WING_LENGTH / 2;
  const holeW = 3.6;
  const holeL = 8.0;
  for (const stripD of [24, 40, 56]) {
    const cy = stripD - midD;
    const hole = new THREE.Path();
    hole.moveTo(-holeW / 2, cy - holeL / 2);
    hole.lineTo(-holeW / 2, cy + holeL / 2);
    hole.lineTo(holeW / 2, cy + holeL / 2);
    hole.lineTo(holeW / 2, cy - holeL / 2);
    hole.closePath();
    shape.holes.push(hole);
  }

  return new THREE.ShapeGeometry(shape);
}

// --- Slot Layout Generator ---

function computeWingSlots(artworkCount) {
  const slots = [];
  const sideCount = Math.max(1, Math.ceil(Math.max(0, artworkCount - 6) / 2));
  const startD = 18.0;
  const endD = 64.0;
  const step = (endD - startD) / Math.max(1, sideCount - 1);

  for (let i = 0; i < sideCount; i++) {
    slots.push({ d: startD + i * step, lat: -WING_HALF_W + 0.06, side: 'left' });
  }
  for (let i = 0; i < sideCount; i++) {
    slots.push({ d: startD + i * step, lat: WING_HALF_W - 0.06, side: 'right' });
  }
  const islandDs = [32, 50];
  for (const id of islandDs) {
    slots.push({ d: id - 0.36, lat: 0, side: 'island-front' });
    slots.push({ d: id + 0.36, lat: 0, side: 'island-back' });
  }
  slots.push({ d: 14 + WING_LENGTH - 0.06, lat: -3.2, side: 'end' });
  slots.push({ d: 14 + WING_LENGTH - 0.06, lat: 3.2, side: 'end' });

  return slots.slice(0, artworkCount);
}

// --- Main Builder ---

export function buildMuseum(scene, exhibitionData, onTextureProgress, options = {}) {
  const isMobile = Boolean(options.isMobile);
  const maxAniso = options.maxAnisotropy || 4;
  const anisotropy = isMobile ? Math.min(maxAniso, 4) : Math.min(maxAniso, 16);

  const makeMat = (stdOpts, lambertOpts = {}) => {
    if (!isMobile) return new THREE.MeshStandardMaterial(stdOpts);
    const opts = { ...stdOpts, ...lambertOpts };
    delete opts.roughness;
    delete opts.metalness;
    delete opts.roughnessMap;
    delete opts.bumpMap;
    delete opts.bumpScale;
    delete opts.envMapIntensity;
    return new THREE.MeshLambertMaterial(opts);
  };

  const makeBasicOnMobile = (stdOpts, basicColor = null) => {
    if (!isMobile) return new THREE.MeshStandardMaterial(stdOpts);
    const opts = { color: basicColor ?? stdOpts.color };
    if (stdOpts.side !== undefined) opts.side = stdOpts.side;
    return new THREE.MeshBasicMaterial(opts);
  };

  const floorTex = createFloorTextures(anisotropy, !isMobile, isMobile ? 512 : 1024);
  const floorMat = makeMat({
    map: floorTex.map,
    bumpMap: isMobile ? null : floorTex.bumpMap,
    bumpScale: 0.014,
    roughnessMap: isMobile ? null : floorTex.roughnessMap,
    roughness: 0.82,
    metalness: 0.06,
    envMapIntensity: 0.55,
  });

  const wallTex = createWallTextures(anisotropy, !isMobile, isMobile ? 512 : 1024);
  const wallMat = makeMat({
    map: wallTex.map,
    bumpMap: isMobile ? null : wallTex.bumpMap,
    bumpScale: 0.01,
    roughnessMap: isMobile ? null : wallTex.roughnessMap,
    roughness: 0.9,
    metalness: 0.02,
  });

  const ceilingMat = makeBasicOnMobile({
    color: 0x16181f,
    roughness: 0.9,
    metalness: 0.04,
    side: THREE.DoubleSide,
  }, 0x1d202a);

  const cofferBeamMat = makeBasicOnMobile({
    color: 0x111319,
    roughness: 0.82,
    metalness: 0.06,
  }, 0x171a22);

  const baseboardMat = makeBasicOnMobile({
    color: 0x0e1015,
    roughness: 0.55,
    metalness: 0.14,
  }, 0x14171f);

  const brassMat = isMobile
    ? new THREE.MeshLambertMaterial({
        color: 0xd4aa62,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xc49c58,
        roughnessMap: createBrushedMetalTexture(anisotropy),
        roughness: 0.32,
        metalness: 0.82,
      });

  const trackRailMat = makeBasicOnMobile({
    color: 0x2c2e34,
    roughness: 0.42,
    metalness: 0.68,
  }, 0x34373f);

  const woodTex = createWoodTextures(anisotropy, !isMobile);
  const oakFrameMat = makeMat({
    map: woodTex.map,
    bumpMap: isMobile ? null : woodTex.bumpMap,
    bumpScale: 0.01,
    roughness: 0.48,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: 4,
    polygonOffsetUnits: 4,
  });

  const passepartoutMat = makeMat({
    color: isMobile ? 0xedeae2 : 0xfcfbf8,
    roughness: 0.9,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });

  const leatherTex = createLeatherTextures(anisotropy, !isMobile);
  const benchLeatherMat = makeMat({
    map: leatherTex.map,
    bumpMap: isMobile ? null : leatherTex.bumpMap,
    bumpScale: 0.009,
    roughness: 0.58,
    metalness: 0.04,
  });

  const travertineMat = makeMat({
    map: floorTex.map,
    bumpMap: isMobile ? null : floorTex.bumpMap,
    bumpScale: 0.008,
    color: 0x3a3e4a,
    roughness: 0.44,
    metalness: 0.08,
  });

  const foliageMat = makeMat({
    color: 0x4c6344,
    roughness: 0.78,
    metalness: 0.02,
  });

  const skylightGlassMat = isMobile
    ? new THREE.MeshBasicMaterial({
        color: 0x8bb6ff,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0x8bb6ff,
        transparent: true,
        opacity: 0.08,
        roughness: 0.05,
        metalness: 0.1,
        reflectivity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

  const mullionMat = makeBasicOnMobile({
    color: 0x3b3d44,
    roughness: 0.45,
    metalness: 0.72,
  }, 0x434650);

  const canvasWeaveBump = isMobile ? null : createCanvasWeaveBump(anisotropy);

  const spotWashTex = createSpotWashTexture(isMobile);
  const spotWashMat = new THREE.MeshBasicMaterial({
    map: spotWashTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.52,
    polygonOffset: true,
    polygonOffsetFactor: 6,
    polygonOffsetUnits: 6,
  });

  const clickableMeshes = [];
  const floorMeshes = [];
  const occluderMeshes = [];
  const colliders = [];
  const artworkPlacements = [];

  // --- Outer Space Sky (visible through ceiling glass) ---
  const spaceEnv = buildSpaceEnvironment(scene, isMobile);

  // --- Realistic Dark Gallery Lighting ---
  if (isMobile) {
    scene.add(new THREE.AmbientLight(0xd8e0ee, 0.52));
  }
  const hemiLight = new THREE.HemisphereLight(0x88a4d4, 0x1e1d1a, isMobile ? 0.78 : 0.44);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffedd0, isMobile ? 0.38 : 0.22);
  dirLight.position.set(14, 28, 16);
  scene.add(dirLight);

  const rotundaLight = new THREE.PointLight(0xffdfb0, isMobile ? 1.05 : 0.95, isMobile ? 42 : 36, 1.2);
  rotundaLight.position.set(0, 7.6, 0);
  scene.add(rotundaLight);

  // Dedicated warm spotlight shining onto the central rotating Biresku Logo (desktop only)
  if (!isMobile) {
    const rotundaHeroSpot = new THREE.SpotLight(0xffdf9e, 26, 18, Math.PI / 5.2, 0.68, 1.45);
    rotundaHeroSpot.position.set(0, ROTUNDA_HEIGHT - 0.5, 2.8);
    rotundaHeroSpot.target.position.set(0, 2.48, 0);
    scene.add(rotundaHeroSpot);
    scene.add(rotundaHeroSpot.target);
  }

  // Pooled real 3D warm-yellow SpotLights (desktop only; mobile uses baked spotWash + rotundaLight to avoid per-pixel SpotLight ALU)
  const spotPool = [];
  const activePoolSize = isMobile ? 0 : SPOTLIGHT_POOL_SIZE;
  for (let i = 0; i < activePoolSize; i++) {
    const spot = new THREE.SpotLight(0xffd98e, 36, 14, Math.PI / 8.5, 0.72, 1.55);
    spot.position.set(0, -50, 0);
    spot.target.position.set(0, -52, 0);
    scene.add(spot);
    scene.add(spot.target);
    spotPool.push(spot);
  }

  // --- Floor ---
  const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(156, 156), floorMat);
  mainFloor.rotation.x = -Math.PI / 2;
  scene.add(mainFloor);
  floorMeshes.push(mainFloor);

  // --- Center Rotunda ---
  const rotundaGroup = new THREE.Group();
  scene.add(rotundaGroup);
  const rotSeg = isMobile ? 24 : 48;
  const sculptSeg = isMobile ? 28 : 64;

  // Rotunda Ceiling with circular oculus cutout
  const rotCeiling = new THREE.Mesh(createRotundaCeilingGeometry(), ceilingMat);
  rotCeiling.position.set(0, ROTUNDA_HEIGHT, 0);
  rotCeiling.rotation.x = Math.PI / 2;
  rotundaGroup.add(rotCeiling);

  // Oculus recessed reveal cylinder + brass frame + glass + mullions
  const oculusReveal = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 7.2, 0.5, rotSeg, 1, true),
    cofferBeamMat
  );
  oculusReveal.material.side = THREE.DoubleSide;
  oculusReveal.position.set(0, ROTUNDA_HEIGHT + 0.25, 0);
  rotundaGroup.add(oculusReveal);

  const rotSkylightGlass = new THREE.Mesh(new THREE.CircleGeometry(7.2, rotSeg), skylightGlassMat);
  rotSkylightGlass.position.set(0, ROTUNDA_HEIGHT + 0.45, 0);
  rotSkylightGlass.rotation.x = Math.PI / 2;
  rotundaGroup.add(rotSkylightGlass);

  const rotSkylightRing = new THREE.Mesh(new THREE.RingGeometry(7.2, 7.65, rotSeg), brassMat);
  rotSkylightRing.position.set(0, ROTUNDA_HEIGHT - 0.02, 0);
  rotSkylightRing.rotation.x = Math.PI / 2;
  rotundaGroup.add(rotSkylightRing);

  // Architectural radial & concentric glass mullions on the oculus (radial mullions instanced)
  const rotMullionInst = new THREE.InstancedMesh(new THREE.BoxGeometry(14.35, 0.06, 0.08), mullionMat, 6);
  const _rotInstObj = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    _rotInstObj.position.set(0, ROTUNDA_HEIGHT + 0.42, 0);
    _rotInstObj.rotation.set(0, (i * Math.PI) / 6, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotMullionInst.setMatrixAt(i, _rotInstObj.matrix);
  }
  rotMullionInst.instanceMatrix.needsUpdate = true;
  rotundaGroup.add(rotMullionInst);

  const innerGlassRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.045, isMobile ? 6 : 10, rotSeg), mullionMat);
  innerGlassRing.position.set(0, ROTUNDA_HEIGHT + 0.42, 0);
  innerGlassRing.rotation.x = Math.PI / 2;
  rotundaGroup.add(innerGlassRing);

  // 4 Chamfered Corner Walls + Baseboards (instanced)
  const cornerLen = Math.hypot(6, 6) + 0.4;
  const cornerCoords = [
    { x: 11, z: -11, ry: -Math.PI / 4 },
    { x: 11, z: 11, ry: Math.PI / 4 },
    { x: -11, z: 11, ry: -Math.PI / 4 },
    { x: -11, z: -11, ry: Math.PI / 4 },
  ];
  const cornerWallInst = new THREE.InstancedMesh(new THREE.BoxGeometry(cornerLen, ROTUNDA_HEIGHT, 0.5), wallMat, 4);
  const cornerBaseInst = new THREE.InstancedMesh(new THREE.BoxGeometry(cornerLen, 0.22, 0.58), baseboardMat, 4);
  for (let i = 0; i < cornerCoords.length; i++) {
    const c = cornerCoords[i];
    _rotInstObj.position.set(c.x, ROTUNDA_HEIGHT / 2, c.z);
    _rotInstObj.rotation.set(0, c.ry, 0);
    _rotInstObj.updateMatrix();
    cornerWallInst.setMatrixAt(i, _rotInstObj.matrix);

    _rotInstObj.position.set(c.x, 0.11, c.z);
    _rotInstObj.updateMatrix();
    cornerBaseInst.setMatrixAt(i, _rotInstObj.matrix);
  }
  cornerWallInst.instanceMatrix.needsUpdate = true;
  cornerBaseInst.instanceMatrix.needsUpdate = true;
  rotundaGroup.add(cornerWallInst, cornerBaseInst);
  occluderMeshes.push(cornerWallInst);

  // 8 Architectural Columns framing the 4 Wing Portals (instanced)
  const colPositions = [
    [7.8, -13.6], [-7.8, -13.6],
    [7.8, 13.6],  [-7.8, 13.6],
    [13.6, 7.8],  [13.6, -7.8],
    [-13.6, 7.8], [-13.6, -7.8],
  ];
  const colShaftInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.46, ROTUNDA_HEIGHT - 0.3, isMobile ? 16 : 24), travertineMat, 8);
  const colBaseInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.35, 1.15), baseboardMat, 8);
  const colCapInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), cofferBeamMat, 8);
  _rotInstObj.rotation.set(0, 0, 0);
  for (let i = 0; i < colPositions.length; i++) {
    const [cx, cz] = colPositions[i];
    _rotInstObj.position.set(cx, ROTUNDA_HEIGHT / 2, cz);
    _rotInstObj.updateMatrix();
    colShaftInst.setMatrixAt(i, _rotInstObj.matrix);

    _rotInstObj.position.set(cx, 0.175, cz);
    _rotInstObj.updateMatrix();
    colBaseInst.setMatrixAt(i, _rotInstObj.matrix);

    _rotInstObj.position.set(cx, ROTUNDA_HEIGHT - 0.14, cz);
    _rotInstObj.updateMatrix();
    colCapInst.setMatrixAt(i, _rotInstObj.matrix);

    colliders.push({ minX: cx - 0.75, maxX: cx + 0.75, minZ: cz - 0.75, maxZ: cz + 0.75 });
  }
  colShaftInst.instanceMatrix.needsUpdate = true;
  colBaseInst.instanceMatrix.needsUpdate = true;
  colCapInst.instanceMatrix.needsUpdate = true;
  rotundaGroup.add(colShaftInst, colBaseInst, colCapInst);
  occluderMeshes.push(colShaftInst);

  // 4 Minimalist Indoor Gallery Planters / Olive Trees in Rotunda Corners (instanced)
  const planterPositions = [
    [9.8, -9.8], [9.8, 9.8], [-9.8, 9.8], [-9.8, -9.8],
  ];
  const potInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.45, 0.72, isMobile ? 14 : 24), travertineMat, 4);
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.09, 1.35, isMobile ? 8 : 12), oakFrameMat, 4);
  const crownInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, isMobile ? 0 : 1), foliageMat, 12);
  let crownIdx = 0;
  for (let i = 0; i < planterPositions.length; i++) {
    const [px, pz] = planterPositions[i];
    _rotInstObj.position.set(px, 0.36, pz);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    potInst.setMatrixAt(i, _rotInstObj.matrix);

    _rotInstObj.position.set(px, 1.35, pz);
    _rotInstObj.updateMatrix();
    trunkInst.setMatrixAt(i, _rotInstObj.matrix);

    const crowns = [
      [0, 2.2, 0, 0.62],
      [0.28, 1.95, 0.18, 0.45],
      [-0.26, 2.05, -0.15, 0.4],
    ];
    for (const [ox, oy, oz, r] of crowns) {
      _rotInstObj.position.set(px + ox, oy, pz + oz);
      _rotInstObj.scale.set(r, r, r);
      _rotInstObj.updateMatrix();
      crownInst.setMatrixAt(crownIdx++, _rotInstObj.matrix);
    }

    colliders.push({ minX: px - 0.85, maxX: px + 0.85, minZ: pz - 0.85, maxZ: pz + 0.85 });
  }
  potInst.instanceMatrix.needsUpdate = true;
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  rotundaGroup.add(potInst, trunkInst, crownInst);

  // Central Monumental Plinth + Rotating Biresku Logo Emblem
  const plinthBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 1.1, isMobile ? 24 : 40), travertineMat);
  plinthBase.position.set(0, 0.55, 0);
  rotundaGroup.add(plinthBase);
  occluderMeshes.push(plinthBase);

  const plinthRing = new THREE.Mesh(new THREE.CylinderGeometry(2.08, 2.08, 0.08, isMobile ? 24 : 40), brassMat);
  plinthRing.position.set(0, 1.09, 0);
  rotundaGroup.add(plinthRing);

  const sculptureGroup = new THREE.Group();
  sculptureGroup.position.set(0, 2.54, 0);

  // Sleek brass pedestal stem connecting plinth (y=1.09 -> local -1.45) cleanly to bottom of medallion (local -0.84)
  const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.66, isMobile ? 12 : 24), brassMat);
  stemMesh.position.set(0, -1.14, 0);
  sculptureGroup.add(stemMesh);

  // Outer & Inner Kinetic Gimbal Brass Rings
  const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.04, isMobile ? 10 : 18, sculptSeg), brassMat);
  sculptureGroup.add(outerHalo);

  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.024, isMobile ? 8 : 16, sculptSeg), brassMat);
  innerHalo.rotation.x = Math.PI / 5;
  sculptureGroup.add(innerHalo);

  // Orbiting 3D golden sculptural spheres
  const orbRing = new THREE.Group();
  const orbGeo = new THREE.SphereGeometry(0.048, isMobile ? 8 : 16, isMobile ? 8 : 16);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const orb = new THREE.Mesh(orbGeo, brassMat);
    orb.position.set(Math.cos(ang) * 1.06, Math.sin(ang) * 1.06, 0);
    orbRing.add(orb);
  }
  sculptureGroup.add(orbRing);

  // Circular Sculpted Brass Medallion Core (Round, NOT square)
  const medallionCore = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.09, sculptSeg), brassMat);
  medallionCore.rotation.x = Math.PI / 2;
  sculptureGroup.add(medallionCore);

  const medallionRim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.052, isMobile ? 10 : 20, sculptSeg), brassMat);
  sculptureGroup.add(medallionRim);

  const logoTex = createBireskuFallbackLogoTexture(anisotropy);
  const logoFaceMat = makeMat({
    map: logoTex,
    roughness: 0.34,
    metalness: 0.14,
    bumpScale: 0.048,
    transparent: true,
    alphaTest: 0.05,
  });

  const logoFront = new THREE.Mesh(new THREE.CircleGeometry(0.81, sculptSeg), logoFaceMat);
  logoFront.position.set(0, 0, 0.048);
  sculptureGroup.add(logoFront);

  const logoBack = new THREE.Mesh(new THREE.CircleGeometry(0.81, sculptSeg), logoFaceMat);
  logoBack.position.set(0, 0, -0.048);
  logoBack.rotation.y = Math.PI;
  sculptureGroup.add(logoBack);

  // Load sculpted circular medallion & relief bump map asynchronously
  const logoLoader = new THREE.TextureLoader();
  logoLoader.load(
    '/assets/biresku-logo-sculpt.png',
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      logoFaceMat.map = tex;
      logoFaceMat.needsUpdate = true;
    },
    undefined,
    () => {}
  );
  if (!isMobile) {
    logoLoader.load(
      '/assets/biresku-logo-bump.png',
      (bumpTex) => {
        bumpTex.anisotropy = anisotropy;
        logoFaceMat.bumpMap = bumpTex;
        logoFaceMat.needsUpdate = true;
      },
      undefined,
      () => {}
    );
  }

  function updateSculpture(dt, elapsed) {
    sculptureGroup.rotation.y += dt * 0.42;
    sculptureGroup.position.y = 2.54 + Math.sin(elapsed * 1.35) * 0.055;
    outerHalo.rotation.y += dt * 0.55;
    outerHalo.rotation.x = Math.sin(elapsed * 0.7) * 0.24;
    innerHalo.rotation.x += dt * 0.78;
    innerHalo.rotation.z += dt * 0.42;
    orbRing.rotation.z -= dt * 0.85;
    orbRing.rotation.x = Math.cos(elapsed * 0.85) * 0.28;
  }

  rotundaGroup.add(sculptureGroup);

  const rotSignTex = createEmbossedPlinthSignTextures(
    'BİRESKU SANAL SANAT GALERİSİ',
    anisotropy,
    !isMobile
  );
  const rotSignMat = makeMat({
    map: rotSignTex.map,
    bumpMap: rotSignTex.bumpMap,
    bumpScale: 0.035,
    roughness: 0.34,
    metalness: 0.36,
  });

  // Curved brass backing + embossed plaque matching the exact taper of plinthBase (rTop=2.05..rBottom=2.25 over y=0..1.1)
  function createMountedPlinthSign(rotationY) {
    const signGroup = new THREE.Group();
    signGroup.position.set(0, 0.58, 0);
    signGroup.rotation.y = rotationY;

    const backing = new THREE.Mesh(
      new THREE.CylinderGeometry(2.114, 2.19, 0.45, 36, 1, false, -0.46, 0.92),
      brassMat
    );
    const face = new THREE.Mesh(
      new THREE.CylinderGeometry(2.12, 2.196, 0.41, 36, 1, true, -0.44, 0.88),
      rotSignMat
    );
    signGroup.add(backing, face);
    return signGroup;
  }

  rotundaGroup.add(createMountedPlinthSign(0));
  rotundaGroup.add(createMountedPlinthSign(Math.PI));

  colliders.push({ minX: -2.45, maxX: 2.45, minZ: -2.45, maxZ: 2.45 });

  // Collect all benches for InstancedMesh rendering (3 draw calls instead of 72)
  const benchPlacements = [];
  const rotBenchPositions = [
    { x: 5.8, z: -5.8, ry: -Math.PI / 4 },
    { x: 5.8, z: 5.8, ry: Math.PI / 4 },
    { x: -5.8, z: 5.8, ry: -Math.PI / 4 },
    { x: -5.8, z: -5.8, ry: Math.PI / 4 },
  ];
  for (const bp of rotBenchPositions) {
    benchPlacements.push(bp);
    colliders.push({ minX: bp.x - 1.3, maxX: bp.x + 1.3, minZ: bp.z - 1.3, maxZ: bp.z + 1.3 });
  }

  // --- Shared Geometries & Materials for Per-Wing Instanced Artwork Parts ---
  const fixtureGeo = new THREE.CylinderGeometry(0.07, 0.1, 0.24, isMobile ? 10 : 14);
  const lensGeo = new THREE.CircleGeometry(0.082, isMobile ? 10 : 14);
  const lensMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  const sharedFrameGeo = new THREE.BoxGeometry(1.74, 1.74, 0.04);
  const sharedPassepartoutGeo = new THREE.BoxGeometry(1.64, 1.64, 0.024);
  const sharedWashGeo = isMobile ? new THREE.PlaneGeometry(2.3, 2.2) : new THREE.PlaneGeometry(3.5, 3.4);
  const sharedCanvasGeo = new THREE.PlaneGeometry(1.54, 1.54);

  const _partObj = new THREE.Object3D();
  const _partLocal = new THREE.Vector3();
  const _partQuat = new THREE.Quaternion();
  const _yAxis = new THREE.Vector3(0, 1, 0);
  function updateArtworkInstancedParts(
    wingFrameInst,
    wingPassepartoutInst,
    instIdx,
    worldPos,
    ry,
    fwSx,
    fwSy,
    ppSx,
    ppSy,
    wingWashMesh = null,
    wingWashIdx = 0
  ) {
    _partQuat.setFromAxisAngle(_yAxis, ry);

    if (wingWashMesh) {
      _partLocal.set(0, 0.14, 0.008).applyQuaternion(_partQuat);
      _partObj.position.set(worldPos.x + _partLocal.x, ARTWORK_CENTER_Y + 0.14, worldPos.z + _partLocal.z);
      _partObj.quaternion.copy(_partQuat);
      _partObj.scale.set(1, 1, 1);
      _partObj.updateMatrix();
      wingWashMesh.setMatrixAt(wingWashIdx, _partObj.matrix);
    }

    _partLocal.set(0, 0, 0.04).applyQuaternion(_partQuat);
    _partObj.position.set(worldPos.x + _partLocal.x, ARTWORK_CENTER_Y, worldPos.z + _partLocal.z);
    _partObj.quaternion.copy(_partQuat);
    _partObj.scale.set(fwSx, fwSy, 1);
    _partObj.updateMatrix();
    wingFrameInst.setMatrixAt(instIdx, _partObj.matrix);

    _partLocal.set(0, 0, 0.09).applyQuaternion(_partQuat);
    _partObj.position.set(worldPos.x + _partLocal.x, ARTWORK_CENTER_Y, worldPos.z + _partLocal.z);
    _partObj.quaternion.copy(_partQuat);
    _partObj.scale.set(ppSx, ppSy, 1);
    _partObj.updateMatrix();
    wingPassepartoutInst.setMatrixAt(instIdx, _partObj.matrix);
  }

  function resizeMobileTextureImage(origImg, maxDim = 320) {
    const origW = origImg.width;
    const origH = origImg.height;
    const scale = maxDim / Math.max(origW, origH);
    const cw = Math.max(1, Math.round(origW * scale));
    const ch = Math.max(1, Math.round(origH * scale));

    let src = origImg;
    // Two-step downscale for >2x reductions to prevent moiré shimmer on distant paintings
    if (Math.max(origW, origH) > maxDim * 2) {
      const midW = Math.max(cw, Math.round(origW * 0.5));
      const midH = Math.max(ch, Math.round(origH * 0.5));
      const midCanvas = document.createElement('canvas');
      midCanvas.width = midW;
      midCanvas.height = midH;
      const mCtx = midCanvas.getContext('2d');
      mCtx.imageSmoothingEnabled = true;
      mCtx.imageSmoothingQuality = 'high';
      mCtx.drawImage(origImg, 0, 0, midW, midH);
      src = midCanvas;
    }

    const downCanvas = document.createElement('canvas');
    downCanvas.width = cw;
    downCanvas.height = ch;
    const dCtx = downCanvas.getContext('2d');
    dCtx.imageSmoothingEnabled = true;
    dCtx.imageSmoothingQuality = 'high';
    dCtx.drawImage(src, 0, 0, cw, ch);
    return downCanvas;
  }

  const dummyObj = new THREE.Object3D();
  dummyObj.rotation.order = 'YXZ';
  const lensObj = new THREE.Object3D();
  lensObj.rotation.order = 'YXZ';
  const _downDir = new THREE.Vector3(0, -1, 0);
  const _fwdDir = new THREE.Vector3(0, 0, 1);

  // --- Build 4 Exhibition Wings ---
  const textureLoader = new THREE.TextureLoader();
  const textureQueue = [];
  const pendingUploads = [];
  let activeTextureLoads = 0;
  const maxConcurrentLoads = isMobile ? 4 : 16;
  function pumpTextureQueue() {
    while (activeTextureLoads < maxConcurrentLoads && textureQueue.length > 0) {
      const job = textureQueue.shift();
      activeTextureLoads++;
      textureLoader.load(
        job.url,
        (tex) => {
          activeTextureLoads--;
          pendingUploads.push(() => job.onLoad(tex));
          pumpTextureQueue();
        },
        undefined,
        () => {
          activeTextureLoads--;
          job.onError();
          pumpTextureQueue();
        }
      );
    }
  }
  function processTextureUploads(maxPerFrame = 1) {
    let count = 0;
    while (pendingUploads.length > 0 && count < maxPerFrame) {
      const fn = pendingUploads.shift();
      fn();
      count++;
    }
  }
  let loadedCount = 0;
  const totalArtworks = exhibitionData.totalCount;

  const wingGeometry = {
    sideWall: new THREE.BoxGeometry(0.4, WING_HEIGHT, WING_LENGTH),
    sideBaseboard: new THREE.BoxGeometry(0.46, 0.22, WING_LENGTH),
    endWall: new THREE.BoxGeometry(WING_HALF_W * 2 + 0.4, WING_HEIGHT, 0.4),
    endBaseboard: new THREE.BoxGeometry(WING_HALF_W * 2 + 0.4, 0.22, 0.46),
    ceiling: createWingCeilingGeometry(),
    cofferBeam: new THREE.BoxGeometry(WING_HALF_W * 2, 0.24, 0.36),
    trackRail: new THREE.BoxGeometry(0.08, 0.06, WING_LENGTH - 2),
    island: new THREE.BoxGeometry(4.8, 3.8, 0.65),
    islandBase: new THREE.BoxGeometry(4.86, 0.2, 0.71),
    lintel: new THREE.BoxGeometry(WING_HALF_W * 2, ROTUNDA_HEIGHT - 5.0, 0.5),
    skylightGlass: new THREE.PlaneGeometry(3.6, 8.0),
    islandCap: new THREE.BoxGeometry(4.86, 0.08, 0.7),
    islandRail: new THREE.BoxGeometry(0.08, 0.06, 2.8),
  };

  const wingGroups = [];
  const plaqueEntries = [];
  const cofferMatrices = [];
  const mullionMatrices = [];
  const baseboardMatrices = [];
  const trackRailMatrices = [];
  const islandCapMatrices = [];
  const _instObj = new THREE.Object3D();
  function pushBoxInstance(targetList, px, py, pz, sx, sy, sz, ry) {
    _instObj.position.set(px, py, pz);
    _instObj.rotation.set(0, ry, 0);
    _instObj.scale.set(sx, sy, sz);
    _instObj.updateMatrix();
    targetList.push(_instObj.matrix.clone());
  }

  for (const wing of exhibitionData.wings) {
    const fwd = new THREE.Vector3(wing.direction.x, 0, wing.direction.z);
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const wingAngle = Math.atan2(fwd.x, fwd.z);

    const wingGroup = new THREE.Group();
    scene.add(wingGroup);
    wingGroups.push({ id: wing.id, group: wingGroup, dirVec: fwd.clone() });

    const plaqueAtlas = createWingPlaqueAtlas(wing.artworks, anisotropy, isMobile);
    const wingPlaqueMat = new THREE.MeshBasicMaterial({ map: plaqueAtlas.tex });

    const wingArtCount = Math.max(1, wing.artworks.length);
    const wingWashInstanced = new THREE.InstancedMesh(sharedWashGeo, spotWashMat, wingArtCount);
    const wingFrameInstanced = new THREE.InstancedMesh(sharedFrameGeo, oakFrameMat, wingArtCount);
    const wingPassepartoutInstanced = new THREE.InstancedMesh(sharedPassepartoutGeo, passepartoutMat, wingArtCount);
    const wingFixtureInstanced = new THREE.InstancedMesh(fixtureGeo, trackRailMat, wingArtCount);
    const wingLensInstanced = new THREE.InstancedMesh(lensGeo, lensMat, wingArtCount);
    wingGroup.add(wingWashInstanced, wingFrameInstanced, wingPassepartoutInstanced, wingFixtureInstanced, wingLensInstanced);

    const midD = ROTUNDA_HALF + WING_LENGTH / 2;

    // Left & Right Walls + Baseboards + Overhead Track Rails
    for (const sideSign of [-1, 1]) {
      const wallPos = fwd.clone().multiplyScalar(midD).add(right.clone().multiplyScalar(sideSign * (WING_HALF_W + 0.2)));
      const wall = new THREE.Mesh(wingGeometry.sideWall, wallMat);
      wall.position.set(wallPos.x, WING_HEIGHT / 2, wallPos.z);
      wall.rotation.y = wingAngle;
      wingGroup.add(wall);
      occluderMeshes.push(wall);

      pushBoxInstance(baseboardMatrices, wallPos.x, 0.11, wallPos.z, 0.46, 0.22, WING_LENGTH, wingAngle);

      const railPos = fwd.clone().multiplyScalar(midD).add(right.clone().multiplyScalar(sideSign * (WING_HALF_W - 0.9)));
      pushBoxInstance(trackRailMatrices, railPos.x, WING_HEIGHT - 0.1, railPos.z, 0.08, 0.06, WING_LENGTH - 2, wingAngle);
    }

    // Far End Wall + Baseboard
    const endPos = fwd.clone().multiplyScalar(ROTUNDA_HALF + WING_LENGTH + 0.2);
    const endWall = new THREE.Mesh(wingGeometry.endWall, wallMat);
    endWall.position.set(endPos.x, WING_HEIGHT / 2, endPos.z);
    endWall.rotation.y = wingAngle;
    wingGroup.add(endWall);
    occluderMeshes.push(endWall);

    pushBoxInstance(baseboardMatrices, endPos.x, 0.11, endPos.z, WING_HALF_W * 2 + 0.4, 0.22, 0.46, wingAngle);

    // Wing Ceiling with 3 Real Transparent Glass Skylights
    const ceilPos = fwd.clone().multiplyScalar(midD);
    const ceil = new THREE.Mesh(wingGeometry.ceiling, ceilingMat);
    ceil.position.set(ceilPos.x, WING_HEIGHT, ceilPos.z);
    ceil.rotation.order = 'YXZ';
    ceil.rotation.set(Math.PI / 2, wingAngle, 0);
    wingGroup.add(ceil);

    for (const beamD of [19, 29, 39, 49, 59]) {
      const bPos = fwd.clone().multiplyScalar(beamD);
      pushBoxInstance(cofferMatrices, bPos.x, WING_HEIGHT - 0.12, bPos.z, WING_HALF_W * 2, 0.24, 0.36, wingAngle);
    }

    for (const stripD of [24, 40, 56]) {
      const sPos = fwd.clone().multiplyScalar(stripD);

      // Transparent glass pane
      const glassPane = new THREE.Mesh(wingGeometry.skylightGlass, skylightGlassMat);
      glassPane.position.set(sPos.x, WING_HEIGHT + 0.18, sPos.z);
      glassPane.rotation.order = 'YXZ';
      glassPane.rotation.set(Math.PI / 2, wingAngle, 0);
      wingGroup.add(glassPane);

      // Recessed skylight trim & glass mullions (instanced)
      const f1 = sPos.clone().add(right.clone().multiplyScalar(-1.8));
      pushBoxInstance(cofferMatrices, f1.x, WING_HEIGHT + 0.08, f1.z, 0.12, 0.24, 8.0, wingAngle);

      const f2 = sPos.clone().add(right.clone().multiplyScalar(1.8));
      pushBoxInstance(cofferMatrices, f2.x, WING_HEIGHT + 0.08, f2.z, 0.12, 0.24, 8.0, wingAngle);

      for (const crossOffset of [-2.0, 0, 2.0]) {
        const barPos = sPos.clone().add(fwd.clone().multiplyScalar(crossOffset));
        pushBoxInstance(mullionMatrices, barPos.x, WING_HEIGHT + 0.16, barPos.z, 3.6, 0.06, 0.07, wingAngle);
      }
      pushBoxInstance(mullionMatrices, sPos.x, WING_HEIGHT + 0.16, sPos.z, 0.07, 0.06, 8.0, wingAngle);
    }

    // Wing Entrance Lintel + Sign
    const lintelPos = fwd.clone().multiplyScalar(ROTUNDA_HALF);
    const lintel = new THREE.Mesh(wingGeometry.lintel, wallMat);
    lintel.position.set(lintelPos.x, 5.0 + (ROTUNDA_HEIGHT - 5.0) / 2, lintelPos.z);
    lintel.rotation.y = wingAngle;
    wingGroup.add(lintel);

    const signTex = createSignTexture(wing.name, wing.subtitle, anisotropy);
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 1.25),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    const signPos = fwd.clone().multiplyScalar(ROTUNDA_HALF - 0.32);
    signMesh.position.set(signPos.x, 5.85, signPos.z);
    signMesh.rotation.y = Math.atan2(-fwd.x, -fwd.z);
    wingGroup.add(signMesh);

    // Warm Gallery Fill PointLights per Wing (desktop only; mobile moves rotundaLight dynamically)
    if (!isMobile) {
      for (const lightD of [26, 52]) {
        const lPos = fwd.clone().multiplyScalar(lightD);
        const pLight = new THREE.PointLight(0xffe2b5, 0.42, 36, 1.25);
        pLight.position.set(lPos.x, 5.5, lPos.z);
        wingGroup.add(pLight);
      }
    }

    // 2 Central Partition Islands + Baseboards + Top Caps + Island Track Rails
    for (const islandD of [32, 50]) {
      const iPos = fwd.clone().multiplyScalar(islandD);
      const island = new THREE.Mesh(wingGeometry.island, wallMat);
      island.position.set(iPos.x, 1.9, iPos.z);
      island.rotation.y = wingAngle;
      wingGroup.add(island);
      occluderMeshes.push(island);

      pushBoxInstance(baseboardMatrices, iPos.x, 0.1, iPos.z, 4.86, 0.2, 0.71, wingAngle);
      pushBoxInstance(islandCapMatrices, iPos.x, 3.82, iPos.z, 4.86, 0.08, 0.7, wingAngle);
      pushBoxInstance(trackRailMatrices, iPos.x, WING_HEIGHT - 0.1, iPos.z, 0.08, 0.06, 2.8, wingAngle);

      addOrientedBoxCollider(colliders, iPos.x, iPos.z, 4.9, 0.8, wingAngle);
    }

    // 2 Benches per Wing (instanced)
    for (const benchD of [23, 41]) {
      const bPos = fwd.clone().multiplyScalar(benchD);
      benchPlacements.push({ x: bPos.x, z: bPos.z, ry: wingAngle });
      addOrientedBoxCollider(colliders, bPos.x, bPos.z, 2.6, 1.1, wingAngle);
    }

    // Place Wing Artworks
    const slots = computeWingSlots(wing.artworks.length);
    wing.artworks.forEach((artwork, idx) => {
      const slot = slots[idx];
      if (!slot) return;
      const worldPos = fwd.clone().multiplyScalar(slot.d).add(right.clone().multiplyScalar(slot.lat));

      let normal;
      if (slot.side === 'left') normal = right.clone();
      else if (slot.side === 'right') normal = right.clone().negate();
      else if (slot.side === 'island-front' || slot.side === 'end') normal = fwd.clone().negate();
      else normal = fwd.clone();

      const ry = Math.atan2(normal.x, normal.z);

      const artGroup = new THREE.Group();
      artGroup.position.set(worldPos.x, ARTWORK_CENTER_Y, worldPos.z);
      artGroup.rotation.y = ry;
      wingGroup.add(artGroup);

      updateArtworkInstancedParts(
        wingFrameInstanced,
        wingPassepartoutInstanced,
        idx,
        worldPos,
        ry,
        1,
        1,
        1,
        1,
        wingWashInstanced,
        idx
      );

      const canvasMat = isMobile
        ? new THREE.MeshBasicMaterial({ color: 0xe8e4dc })
        : makeMat({
            color: 0xe8e4dc,
            bumpMap: canvasWeaveBump,
            bumpScale: 0.004,
            roughness: 0.58,
            metalness: 0.02,
          });
      const canvasMesh = new THREE.Mesh(sharedCanvasGeo, canvasMat);
      canvasMesh.position.set(0, 0, 0.14);
      canvasMesh.userData = { artwork };
      artGroup.add(canvasMesh);
      clickableMeshes.push(canvasMesh);

      const plaqueMesh = new THREE.Mesh(
        createPlaqueGeometryFromAtlas(plaqueAtlas, idx),
        wingPlaqueMat
      );
      plaqueMesh.position.set(0, -1.12, 0.035);
      artGroup.add(plaqueMesh);
      plaqueEntries.push({ mesh: plaqueMesh, pos: worldPos.clone(), wingGroup });

      const viewPos = worldPos.clone().add(normal.clone().multiplyScalar(3.3));
      viewPos.y = 1.72;
      const lookPos = worldPos.clone();
      lookPos.y = ARTWORK_CENTER_Y;

      // Directional track spot fixture on ceiling aimed accurately at the artwork
      const lightOffset = normal.clone().multiplyScalar(0.95);
      const spotOrigin = new THREE.Vector3(
        worldPos.x + lightOffset.x,
        WING_HEIGHT - 0.22,
        worldPos.z + lightOffset.z
      );
      const aimDir = lookPos.clone().sub(spotOrigin).normalize();
      dummyObj.position.copy(spotOrigin);
      dummyObj.quaternion.setFromUnitVectors(_downDir, aimDir);
      dummyObj.updateMatrix();
      wingFixtureInstanced.setMatrixAt(idx, dummyObj.matrix);

      // Glowing warm bulb lens flush inside the wide mouth of the fixture
      lensObj.position.copy(spotOrigin).addScaledVector(aimDir, 0.122);
      lensObj.quaternion.setFromUnitVectors(_fwdDir, aimDir);
      lensObj.updateMatrix();
      wingLensInstanced.setMatrixAt(idx, lensObj.matrix);

      artworkPlacements.push({
        artwork,
        mesh: canvasMesh,
        position: worldPos.clone(),
        normal: normal.clone(),
        spotOrigin,
        viewPos,
        lookPos,
      });

      const placedWorldPos = worldPos.clone();
      const startDistSq = (placedWorldPos.x * placedWorldPos.x) + ((placedWorldPos.z - 9.5) * (placedWorldPos.z - 9.5));
      textureQueue.push({
        url: artwork.thumbUrl,
        distSq: startDistSq,
        onLoad: (tex) => {
          const origImg = tex.image;
          const origW = origImg ? origImg.width : 0;
          const origH = origImg ? origImg.height : 0;
          if (isMobile && origImg && (origW > 320 || origH > 320)) {
            tex.image = resizeMobileTextureImage(origImg, 320);
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = anisotropy;
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          canvasMat.map = tex;
          canvasMat.color.setHex(0xffffff);
          canvasMat.needsUpdate = true;

          if (origW && origH) {
            const aspect = origW / origH;
            let w, h;
            if (aspect >= 1) {
              w = Math.min(2.35, 1.65 * Math.sqrt(aspect));
              h = w / aspect;
              if (h > 1.95) { h = 1.95; w = h * aspect; }
            } else {
              h = Math.min(2.05, 1.65 / Math.sqrt(aspect));
              w = h * aspect;
              if (w > 2.2) { w = 2.2; h = w / aspect; }
            }
            canvasMesh.scale.set(w / 1.54, h / 1.54, 1);
            updateArtworkInstancedParts(
              wingFrameInstanced,
              wingPassepartoutInstanced,
              idx,
              placedWorldPos,
              ry,
              (w + 0.19) / 1.74,
              (h + 0.19) / 1.74,
              (w + 0.09) / 1.64,
              (h + 0.09) / 1.64,
              null,
              idx
            );
            wingFrameInstanced.instanceMatrix.needsUpdate = true;
            wingPassepartoutInstanced.instanceMatrix.needsUpdate = true;
            plaqueMesh.position.y = -(h / 2) - 0.28;
          }

          loadedCount++;
          if (onTextureProgress) onTextureProgress(loadedCount, totalArtworks);
        },
        onError: () => {
          loadedCount++;
          if (onTextureProgress) onTextureProgress(loadedCount, totalArtworks);
        },
      });
    });
    wingWashInstanced.instanceMatrix.needsUpdate = true;
    wingFrameInstanced.instanceMatrix.needsUpdate = true;
    wingPassepartoutInstanced.instanceMatrix.needsUpdate = true;
    wingFixtureInstanced.instanceMatrix.needsUpdate = true;
    wingLensInstanced.instanceMatrix.needsUpdate = true;

    wingWashInstanced.computeBoundingSphere();
    wingFrameInstanced.computeBoundingSphere();
    wingPassepartoutInstanced.computeBoundingSphere();
    wingFixtureInstanced.computeBoundingSphere();
    wingLensInstanced.computeBoundingSphere();
  }

  textureQueue.sort((a, b) => a.distSq - b.distSq);
  pumpTextureQueue();

  // Build InstancedMesh for all coffer beams, skylight mullions, and benches
  if (cofferMatrices.length > 0) {
    const cofferInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cofferBeamMat, cofferMatrices.length);
    for (let i = 0; i < cofferMatrices.length; i++) cofferInst.setMatrixAt(i, cofferMatrices[i]);
    cofferInst.instanceMatrix.needsUpdate = true;
    cofferInst.computeBoundingSphere();
    scene.add(cofferInst);
  }
  if (mullionMatrices.length > 0) {
    const mullionInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mullionMat, mullionMatrices.length);
    for (let i = 0; i < mullionMatrices.length; i++) mullionInst.setMatrixAt(i, mullionMatrices[i]);
    mullionInst.instanceMatrix.needsUpdate = true;
    mullionInst.computeBoundingSphere();
    scene.add(mullionInst);
  }
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  if (baseboardMatrices.length > 0) {
    const baseboardInst = new THREE.InstancedMesh(unitBoxGeo, baseboardMat, baseboardMatrices.length);
    for (let i = 0; i < baseboardMatrices.length; i++) baseboardInst.setMatrixAt(i, baseboardMatrices[i]);
    baseboardInst.instanceMatrix.needsUpdate = true;
    baseboardInst.computeBoundingSphere();
    scene.add(baseboardInst);
  }
  if (trackRailMatrices.length > 0) {
    const trackRailInst = new THREE.InstancedMesh(unitBoxGeo, trackRailMat, trackRailMatrices.length);
    for (let i = 0; i < trackRailMatrices.length; i++) trackRailInst.setMatrixAt(i, trackRailMatrices[i]);
    trackRailInst.instanceMatrix.needsUpdate = true;
    trackRailInst.computeBoundingSphere();
    scene.add(trackRailInst);
  }
  if (islandCapMatrices.length > 0) {
    const islandCapInst = new THREE.InstancedMesh(unitBoxGeo, oakFrameMat, islandCapMatrices.length);
    for (let i = 0; i < islandCapMatrices.length; i++) islandCapInst.setMatrixAt(i, islandCapMatrices[i]);
    islandCapInst.instanceMatrix.needsUpdate = true;
    islandCapInst.computeBoundingSphere();
    scene.add(islandCapInst);
  }
  if (benchPlacements.length > 0) {
    const bCount = benchPlacements.length;
    const seatInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.14, 0.86), benchLeatherMat, bCount);
    const frameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.36, 0.06, 0.9), oakFrameMat, bCount);
    const legInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.36, 10), brassMat, bCount * 4);
    const bObj = new THREE.Object3D();
    const lObj = new THREE.Object3D();
    const lLocal = new THREE.Vector3();
    const lQuat = new THREE.Quaternion();
    let legIdx = 0;
    for (let i = 0; i < bCount; i++) {
      const bp = benchPlacements[i];
      bObj.position.set(bp.x, 0.47, bp.z);
      bObj.rotation.set(0, bp.ry, 0);
      bObj.updateMatrix();
      seatInst.setMatrixAt(i, bObj.matrix);

      bObj.position.set(bp.x, 0.37, bp.z);
      bObj.updateMatrix();
      frameInst.setMatrixAt(i, bObj.matrix);

      lQuat.setFromAxisAngle(_yAxis, bp.ry);
      for (const lx of [-0.95, 0.95]) {
        for (const lz of [-0.3, 0.3]) {
          lLocal.set(lx, 0.18, lz).applyQuaternion(lQuat);
          lObj.position.set(bp.x + lLocal.x, 0.18, bp.z + lLocal.z);
          lObj.quaternion.copy(lQuat);
          lObj.updateMatrix();
          legInst.setMatrixAt(legIdx++, lObj.matrix);
        }
      }
    }
    seatInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;
    legInst.instanceMatrix.needsUpdate = true;
    seatInst.computeBoundingSphere();
    frameInst.computeBoundingSphere();
    legInst.computeBoundingSphere();
    scene.add(seatInst, frameInst, legInst);
    occluderMeshes.push(seatInst);
  }

  // Wing-level occlusion culling + plaque distance culling + mobile fill light tracking
  const _visDir = new THREE.Vector3();
  function updateVisibility(camera) {
    const camPos = camera.position;
    camera.getWorldDirection(_visDir);

    const inNorth = camPos.z < -14.5;
    const inSouth = camPos.z > 14.5;
    const inEast = camPos.x > 14.5;
    const inWest = camPos.x < -14.5;
    const inRotunda = !inNorth && !inSouth && !inEast && !inWest;

    for (let i = 0; i < wingGroups.length; i++) {
      const wg = wingGroups[i];
      let vis = true;
      if (inNorth) {
        if (wg.id === 'east' || wg.id === 'west') vis = false;
        else if (wg.id === 'south' && (_visDir.z < (camPos.z < -22 ? 0.15 : -0.35))) vis = false;
      } else if (inSouth) {
        if (wg.id === 'east' || wg.id === 'west') vis = false;
        else if (wg.id === 'north' && (_visDir.z > (camPos.z > 22 ? -0.15 : 0.35))) vis = false;
      } else if (inEast) {
        if (wg.id === 'north' || wg.id === 'south') vis = false;
        else if (wg.id === 'west' && (_visDir.x > (camPos.x > 22 ? -0.15 : 0.35))) vis = false;
      } else if (inWest) {
        if (wg.id === 'north' || wg.id === 'south') vis = false;
        else if (wg.id === 'east' && (_visDir.x < (camPos.x < -22 ? 0.15 : -0.35))) vis = false;
      } else {
        // In Rotunda: hide wings strictly behind camera
        const dot = _visDir.x * wg.dirVec.x + _visDir.z * wg.dirVec.z;
        if (dot < -0.55) vis = false;
      }
      wg.group.visible = vis;
    }

    // Hide rotundaGroup when deep inside a wing and looking away from the center
    const hideRotunda =
      (inNorth && camPos.z < -24 && _visDir.z < -0.25) ||
      (inSouth && camPos.z > 24 && _visDir.z > 0.25) ||
      (inEast && camPos.x > 24 && _visDir.x > 0.25) ||
      (inWest && camPos.x < -24 && _visDir.x < -0.25);
    rotundaGroup.visible = !hideRotunda;

    // Hide plaques > 10m away on mobile (14m desktop) — saves ~50-90% plaque draw calls
    const plaqueMaxDistSq = isMobile ? 100 : 196;
    for (let i = 0; i < plaqueEntries.length; i++) {
      const pe = plaqueEntries[i];
      if (!pe.wingGroup.visible) continue;
      pe.mesh.visible = camPos.distanceToSquared(pe.pos) < plaqueMaxDistSq;
    }

    // On mobile, smoothly keep the single fill PointLight in the active room
    if (isMobile) {
      if (inRotunda) {
        rotundaLight.position.set(0, 7.6, 0);
      } else if (inNorth) {
        rotundaLight.position.set(0, 5.5, -38);
      } else if (inSouth) {
        rotundaLight.position.set(0, 5.5, 38);
      } else if (inEast) {
        rotundaLight.position.set(38, 5.5, 0);
      } else if (inWest) {
        rotundaLight.position.set(-38, 5.5, 0);
      }
    }
  }

  // Assign the pooled real 3D SpotLights to the nearest artworks to the camera (throttled every 6 frames)
  const _tmpDir = new THREE.Vector3();
  const _toArt = new THREE.Vector3();
  let _spotFrame = 0;
  function updateArtworkSpotlights(camera) {
    if (!artworkPlacements.length || !spotPool.length) return;
    if (_spotFrame++ % 6 !== 0) return;
    camera.getWorldDirection(_tmpDir);
    const camPos = camera.position;

    if (isMobile && Math.abs(camPos.x) < 14 && Math.abs(camPos.z) < 14) {
      const spot = spotPool[0];
      spot.position.set(0, ROTUNDA_HEIGHT - 0.5, 2.8);
      spot.target.position.set(0, 2.48, 0);
      spot.intensity = 26;
      return;
    }

    const scored = [];
    for (let i = 0; i < artworkPlacements.length; i++) {
      const p = artworkPlacements[i];
      const distSq = camPos.distanceToSquared(p.position);
      if (distSq > 625) continue; // > 25m away
      _toArt.subVectors(p.position, camPos).normalize();
      const forwardBias = _tmpDir.dot(_toArt); // -1..1
      const score = distSq - forwardBias * 28;
      scored.push({ p, score });
    }
    scored.sort((a, b) => a.score - b.score);

    for (let i = 0; i < spotPool.length; i++) {
      const spot = spotPool[i];
      if (i < scored.length) {
        const p = scored[i].p;
        spot.position.copy(p.spotOrigin);
        spot.target.position.copy(p.lookPos);
        spot.intensity = 36;
      } else {
        spot.intensity = 0;
      }
    }
  }

  return {
    clickableMeshes,
    floorMeshes,
    occluderMeshes,
    colliders,
    artworkPlacements,
    sculptureGroup,
    updateSculpture,
    spaceEnv,
    updateVisibility,
    updateArtworkSpotlights,
    processTextureUploads,
  };
}

function addBench(parent, x, z, ry, leatherMat, oakMat, brassMat, occluderMeshes) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.86), leatherMat);
  seat.position.y = 0.47;
  g.add(seat);
  if (occluderMeshes) occluderMeshes.push(seat);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.06, 0.9), oakMat);
  frame.position.y = 0.37;
  g.add(frame);

  const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.36, 10);
  for (const lx of [-0.95, 0.95]) {
    for (const lz of [-0.3, 0.3]) {
      const leg = new THREE.Mesh(legGeo, brassMat);
      leg.position.set(lx, 0.18, lz);
      g.add(leg);
    }
  }
  parent.add(g);
}

function addGalleryPlanter(parent, x, z, potMat, trunkMat, foliageMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.72, 24), potMat);
  pot.position.y = 0.36;
  g.add(pot);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.35, 12), trunkMat);
  trunk.position.y = 1.35;
  g.add(trunk);

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), foliageMat);
  crown1.position.set(0, 2.2, 0);
  g.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 1), foliageMat);
  crown2.position.set(0.28, 1.95, 0.18);
  g.add(crown2);

  const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 1), foliageMat);
  crown3.position.set(-0.26, 2.05, -0.15);
  g.add(crown3);

  parent.add(g);
}

function addOrientedBoxCollider(colliders, cx, cz, width, depth, ry) {
  const cos = Math.abs(Math.cos(ry));
  const sin = Math.abs(Math.sin(ry));
  const halfW = (width * cos + depth * sin) / 2 + 0.35;
  const halfD = (width * sin + depth * cos) / 2 + 0.35;
  colliders.push({
    minX: cx - halfW,
    maxX: cx + halfW,
    minZ: cz - halfD,
    maxZ: cz + halfD,
  });
}

export function resolvePlayerCollision(pos, colliders) {
  const margin = 0.65;
  const inRotunda = Math.abs(pos.x) <= ROTUNDA_HALF - margin && Math.abs(pos.z) <= ROTUNDA_HALF - margin;
  const inNorth = pos.z < -(ROTUNDA_HALF - margin) && pos.z >= -(ROTUNDA_HALF + WING_LENGTH - margin) && Math.abs(pos.x) <= WING_HALF_W - margin;
  const inSouth = pos.z > (ROTUNDA_HALF - margin) && pos.z <= (ROTUNDA_HALF + WING_LENGTH - margin) && Math.abs(pos.x) <= WING_HALF_W - margin;
  const inEast = pos.x > (ROTUNDA_HALF - margin) && pos.x <= (ROTUNDA_HALF + WING_LENGTH - margin) && Math.abs(pos.z) <= WING_HALF_W - margin;
  const inWest = pos.x < -(ROTUNDA_HALF - margin) && pos.x >= -(ROTUNDA_HALF + WING_LENGTH - margin) && Math.abs(pos.z) <= WING_HALF_W - margin;

  if (inRotunda) {
    const sum = Math.abs(pos.x) + Math.abs(pos.z);
    if (sum > 20.7) {
      const excess = (sum - 20.7) * 0.5;
      pos.x -= Math.sign(pos.x) * excess;
      pos.z -= Math.sign(pos.z) * excess;
    }
  } else if (!inNorth && !inSouth && !inEast && !inWest) {
    if (Math.abs(pos.z) > Math.abs(pos.x)) {
      pos.x = THREE.MathUtils.clamp(pos.x, -(WING_HALF_W - margin), WING_HALF_W - margin);
      pos.z = THREE.MathUtils.clamp(pos.z, -(ROTUNDA_HALF + WING_LENGTH - margin), ROTUNDA_HALF + WING_LENGTH - margin);
    } else {
      pos.z = THREE.MathUtils.clamp(pos.z, -(WING_HALF_W - margin), WING_HALF_W - margin);
      pos.x = THREE.MathUtils.clamp(pos.x, -(ROTUNDA_HALF + WING_LENGTH - margin), ROTUNDA_HALF + WING_LENGTH - margin);
    }
  }

  for (const box of colliders) {
    if (pos.x > box.minX && pos.x < box.maxX && pos.z > box.minZ && pos.z < box.maxZ) {
      const dLeft = pos.x - box.minX;
      const dRight = box.maxX - pos.x;
      const dTop = pos.z - box.minZ;
      const dBottom = box.maxZ - pos.z;
      const minD = Math.min(dLeft, dRight, dTop, dBottom);
      if (minD === dLeft) pos.x = box.minX;
      else if (minD === dRight) pos.x = box.maxX;
      else if (minD === dTop) pos.z = box.minZ;
      else pos.z = box.maxZ;
    }
  }
}
