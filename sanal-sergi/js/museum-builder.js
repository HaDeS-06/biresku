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

function createFloorTextures(anisotropy, generatePBRMaps = true, size = 1024, isMobile = false) {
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
  ctx.fillStyle = isMobile ? '#353b47' : '#181a20';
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
  const baseR = isMobile ? 53 : 24;
  const baseG = isMobile ? 59 : 26;
  const baseB = isMobile ? 71 : 32;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shift = Math.floor((Math.random() - 0.5) * 8);
      ctx.fillStyle = `rgb(${baseR + shift}, ${baseG + shift}, ${baseB + shift})`;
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
    const shade = (isMobile ? 58 : 28) + Math.floor(Math.random() * (isMobile ? 26 : 22));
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
    ctx.fillStyle = isMobile ? 'rgba(28, 32, 40, 0.24)' : 'rgba(10, 11, 15, 0.28)';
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
  ctx.strokeStyle = isMobile ? 'rgba(24, 27, 35, 0.62)' : 'rgba(10, 11, 14, 0.72)';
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

function createWallTextures(anisotropy, generatePBRMaps = true, size = 1024, isMobile = false) {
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

  // Dark charcoal museum gallery Venetian plaster (#21242c desktop / #4c5362 mobile)
  ctx.fillStyle = isMobile ? '#4c5362' : '#21242c';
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
    const v = (isMobile ? 70 : 28) + Math.floor(Math.random() * (isMobile ? 24 : 18));
    ctx.fillStyle = isMobile ? `rgba(${v},${v + 5},${v + 15},0.22)` : `rgba(${v},${v + 2},${v + 8},0.22)`;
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
    const v = (isMobile ? 66 : 24) + Math.floor(Math.random() * (isMobile ? 30 : 26));
    ctx.fillStyle = isMobile ? `rgba(${v},${v + 5},${v + 15},0.22)` : `rgba(${v},${v + 2},${v + 8},0.28)`;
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
  const size = isMobile ? 256 : 512;
  const s = size / 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  // Warm 2900K museum halogen/LED elliptical wash from top-center
  const grad = ctx.createRadialGradient(256 * s, 170 * s, 18 * s, 256 * s, 230 * s, 245 * s);
  grad.addColorStop(0, isMobile ? 'rgba(255, 228, 158, 0.68)' : 'rgba(255, 224, 148, 0.50)');
  grad.addColorStop(0.35, isMobile ? 'rgba(255, 218, 136, 0.36)' : 'rgba(255, 214, 128, 0.24)');
  grad.addColorStop(0.7, isMobile ? 'rgba(255, 208, 120, 0.12)' : 'rgba(255, 205, 115, 0.07)');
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
  const w = isMobile ? 1536 : 2048;
  const h = isMobile ? 768 : 1024;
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
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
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

function createSharedPlaqueAtlas(artworks, anisotropy, maxTextureSize = 4096) {
  const count = Math.max(1, artworks.length);
  const cols = 8;
  const rows = Math.ceil(count / cols);
  let cellW = 512;
  let cellH = 144;
  while ((cols * cellW > maxTextureSize || rows * cellH > maxTextureSize) && cellW > 128) {
    cellW = Math.floor(cellW / 2);
    cellH = Math.floor(cellH / 2);
  }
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

function drawWingSignToContext(ctx, title, subtitle) {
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
}

function drawPlinthSignToContext(ctx, text) {
  const w = 1024;
  const h = 220;
  ctx.fillStyle = '#12141a';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#d4af63';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);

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

  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillText(upperText, w / 2 + 2, h / 2 + 3);
  const goldGrad = ctx.createLinearGradient(0, h / 2 - 28, 0, h / 2 + 28);
  goldGrad.addColorStop(0, '#f3d999');
  goldGrad.addColorStop(0.5, '#d4af63');
  goldGrad.addColorStop(1, '#9e7a36');
  ctx.fillStyle = goldGrad;
  ctx.fillText(upperText, w / 2, h / 2);
}

function createSharedSignAtlas(wings, plinthText, anisotropy, maxTextureSize = 4096) {
  let totalW = 2048;
  let totalH = 1024;
  while ((totalW > maxTextureSize || totalH > maxTextureSize) && totalW > 1024) {
    totalW = Math.floor(totalW / 2);
    totalH = Math.floor(totalH / 2);
  }
  const cols = 2;
  const rows = 4;
  const cellW = totalW / cols; // 1024
  const cellH = totalH / rows; // 256

  const canvas = document.createElement('canvas');
  canvas.width = totalW;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#12141a';
  ctx.fillRect(0, 0, totalW, totalH);

  const rects = new Map();
  const getCellRect = (idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return {
      u0: (col * cellW + 1) / totalW,
      u1: ((col + 1) * cellW - 1) / totalW,
      v1: 1 - (row * cellH + 1) / totalH,
      v0: 1 - ((row + 1) * cellH - 1) / totalH,
    };
  };

  for (let i = 0; i < wings.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    ctx.save();
    ctx.translate(col * cellW, row * cellH);
    ctx.scale(cellW / 1024, cellH / 220);
    drawWingSignToContext(ctx, wings[i].name, wings[i].subtitle);
    ctx.restore();
    rects.set(wings[i].id, getCellRect(i));
  }

  const plinthCell = wings.length;
  {
    const col = plinthCell % cols;
    const row = Math.floor(plinthCell / cols);
    ctx.save();
    ctx.translate(col * cellW, row * cellH);
    ctx.scale(cellW / 1024, cellH / 220);
    drawPlinthSignToContext(ctx, plinthText);
    ctx.restore();
    rects.set('plinth', getCellRect(plinthCell));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return { tex, rects };
}

function remapGeometryUVs(geo, uvRect) {
  const uv = geo.attributes.uv;
  const du = uvRect.u1 - uvRect.u0;
  const dv = uvRect.v1 - uvRect.v0;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uvRect.u0 + uv.getX(i) * du, uvRect.v0 + uv.getY(i) * dv);
  }
  uv.needsUpdate = true;
  return geo;
}

function mergeUntexturedGeometriesToVertexColoredMesh(entries, material) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (let e = 0; e < entries.length; e++) {
    const geo = entries[e].geometry;
    const pos = geo.attributes.position;
    totalVerts += pos.count;
    totalIndices += geo.index ? geo.index.count : pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const IndexArray = totalVerts > 65535 ? Uint32Array : Uint16Array;
  const indices = new IndexArray(totalIndices);

  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();
  const col = new THREE.Color();

  let vOff = 0;
  let iOff = 0;
  for (let e = 0; e < entries.length; e++) {
    const { geometry, matrix, color } = entries[e];
    const posAttr = geometry.attributes.position;
    const normAttr = geometry.attributes.normal;
    const idxAttr = geometry.index;
    const count = posAttr.count;

    col.set(color);
    normalMat.getNormalMatrix(matrix);

    for (let i = 0; i < count; i++) {
      const o = (vOff + i) * 3;
      v.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
      positions[o] = v.x;
      positions[o + 1] = v.y;
      positions[o + 2] = v.z;

      if (normAttr) {
        n.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      } else {
        n.set(0, 1, 0);
      }
      normals[o] = n.x;
      normals[o + 1] = n.y;
      normals[o + 2] = n.z;

      colors[o] = col.r;
      colors[o + 1] = col.g;
      colors[o + 2] = col.b;
    }

    if (idxAttr) {
      for (let k = 0; k < idxAttr.count; k++) {
        indices[iOff++] = vOff + idxAttr.getX(k);
      }
    } else {
      for (let k = 0; k < count; k++) {
        indices[iOff++] = vOff + k;
      }
    }
    vOff += count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return new THREE.Mesh(merged, material);
}

function mergeTexturedGeometries(entries, material) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (let e = 0; e < entries.length; e++) {
    const geo = entries[e].geometry;
    const pos = geo.attributes.position;
    totalVerts += pos.count;
    totalIndices += geo.index ? geo.index.count : pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const IndexArray = totalVerts > 65535 ? Uint32Array : Uint16Array;
  const indices = new IndexArray(totalIndices);

  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  let vOff = 0;
  let iOff = 0;
  for (let e = 0; e < entries.length; e++) {
    const { geometry, matrix } = entries[e];
    const posAttr = geometry.attributes.position;
    const normAttr = geometry.attributes.normal;
    const uvAttr = geometry.attributes.uv;
    const idxAttr = geometry.index;
    const count = posAttr.count;

    normalMat.getNormalMatrix(matrix);

    for (let i = 0; i < count; i++) {
      const o = (vOff + i) * 3;
      const uo = (vOff + i) * 2;
      v.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
      positions[o] = v.x;
      positions[o + 1] = v.y;
      positions[o + 2] = v.z;

      if (normAttr) {
        n.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      } else {
        n.set(0, 1, 0);
      }
      normals[o] = n.x;
      normals[o + 1] = n.y;
      normals[o + 2] = n.z;

      if (uvAttr) {
        uvs[uo] = uvAttr.getX(i);
        uvs[uo + 1] = uvAttr.getY(i);
      }
    }

    if (idxAttr) {
      for (let k = 0; k < idxAttr.count; k++) {
        indices[iOff++] = vOff + idxAttr.getX(k);
      }
    } else {
      for (let k = 0; k < count; k++) {
        indices[iOff++] = vOff + k;
      }
    }
    vOff += count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return new THREE.Mesh(merged, material);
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
    ...(isMobile ? { toneMapped: false } : {}),
  });
  const spaceDome = new THREE.Mesh(domeGeo, domeMat);
  spaceDome.renderOrder = 5;
  spaceGroup.add(spaceDome);

  const starSprite = createStarSpriteTexture();
  const brightSprite = isMobile ? null : createBrightStarTexture();

  // Layer 1: Multi-color 3D Starfield (on mobile merges bright stars into 1 Points draw call)
  const starCount = isMobile ? 240 : 2800;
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
    const brightness = (isMobile && i >= 220) ? 1.0 : (0.65 + Math.random() * 0.35);
    colors[i * 3] = col.r * brightness;
    colors[i * 3 + 1] = col.g * brightness;
    colors[i * 3 + 2] = col.b * brightness;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starMat = new THREE.PointsMaterial({
    size: isMobile ? 0.78 : 0.62,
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

  // Layer 3: Prominent bright stars with delicate diffraction spikes (desktop only; merged on mobile)
  let brightStars = null;
  if (!isMobile) {
    const brightCount = 160;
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
    brightStars = new THREE.Points(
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
  }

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

  const shootingCount = isMobile ? 1 : 4;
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
    if (brightStars) {
      brightStars.rotation.y += dt * 0.015;
      brightStars.material.opacity = 0.74 + Math.sin(elapsed * 2.2) * 0.22;
      brightStars.material.size = 2.0 + Math.sin(elapsed * 3.1) * 0.32;
    }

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
  const maxTextureSize = options.maxTextureSize || 4096;
  const maxAniso = options.maxAnisotropy || 4;
  const anisotropy = isMobile ? Math.min(maxAniso, 8) : Math.min(maxAniso, 16);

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

  const floorTex = createFloorTextures(anisotropy, !isMobile, 1024, isMobile);
  const floorMat = makeMat({
    map: floorTex.map,
    bumpMap: isMobile ? null : floorTex.bumpMap,
    bumpScale: 0.014,
    roughnessMap: isMobile ? null : floorTex.roughnessMap,
    roughness: 0.82,
    metalness: 0.06,
    envMapIntensity: 0.55,
  });

  const wallTex = createWallTextures(anisotropy, !isMobile, 1024, isMobile);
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
    color: isMobile ? 0xf7f5ef : 0xfcfbf8,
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
    color: isMobile ? 0x586070 : 0x3a3e4a,
    roughness: 0.44,
    metalness: 0.08,
  });

  const foliageMat = makeMat({
    color: isMobile ? 0x5e7c52 : 0x4c6344,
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
    opacity: isMobile ? 0.72 : 0.52,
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

  // --- Realistic Dark Gallery Lighting (mobile uses bright contemporary gallery fill + 1 dynamic room light) ---
  if (isMobile) {
    const ambientLight = new THREE.AmbientLight(0xf0f2f8, 0.78);
    scene.add(ambientLight);
  }

  const hemiLight = new THREE.HemisphereLight(
    isMobile ? 0xe0ebff : 0x88a4d4,
    isMobile ? 0x746b5f : 0x1e1d1a,
    isMobile ? 1.55 : 0.44
  );
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(
    isMobile ? 0xfff4e0 : 0xffedd0,
    isMobile ? 0.95 : 0.22
  );
  dirLight.position.set(14, 28, 16);
  scene.add(dirLight);

  let mobileRoomLight = null;
  if (isMobile) {
    mobileRoomLight = new THREE.PointLight(0xffe4b8, 12.0, 62, 1.0);
    mobileRoomLight.position.set(0, 7.6, 0);
    scene.add(mobileRoomLight);
  } else {
    const rotundaLight = new THREE.PointLight(0xffdfb0, 0.95, 36, 1.2);
    rotundaLight.position.set(0, 7.6, 0);
    scene.add(rotundaLight);
  }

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
  const _rotInstObj = new THREE.Object3D();
  const rotundaLambertEntries = [];
  const rotundaSignEntries = [];
  const globalGlassEntries = [];
  const globalLambertEntries = [];
  const globalLensMatrices = [];
  const mobileLambertMat = isMobile
    ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
    : null;
  const sharedSignAtlas = isMobile
    ? createSharedSignAtlas(exhibitionData.wings, 'BİRESKU SANAL SANAT GALERİSİ', anisotropy, maxTextureSize)
    : null;
  const sharedSignAtlasMat = sharedSignAtlas
    ? new THREE.MeshBasicMaterial({ map: sharedSignAtlas.tex, toneMapped: false })
    : null;
  const sharedPlaqueAtlas = isMobile
    ? createSharedPlaqueAtlas(exhibitionData.artworks, anisotropy, maxTextureSize)
    : null;
  const sharedPlaqueMat = sharedPlaqueAtlas
    ? new THREE.MeshBasicMaterial({ map: sharedPlaqueAtlas.tex, toneMapped: false })
    : null;

  // Rotunda Ceiling with circular oculus cutout
  const rotCeilingGeo = createRotundaCeilingGeometry();
  if (isMobile) {
    _rotInstObj.position.set(0, ROTUNDA_HEIGHT, 0);
    _rotInstObj.rotation.set(Math.PI / 2, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotundaLambertEntries.push({ geometry: rotCeilingGeo, matrix: _rotInstObj.matrix.clone(), color: 0x586070 });
  } else {
    const rotCeiling = new THREE.Mesh(rotCeilingGeo, ceilingMat);
    rotCeiling.position.set(0, ROTUNDA_HEIGHT, 0);
    rotCeiling.rotation.x = Math.PI / 2;
    rotundaGroup.add(rotCeiling);
  }

  // Oculus recessed reveal cylinder + brass frame + glass + mullions
  const oculusRevealGeo = new THREE.CylinderGeometry(7.2, 7.2, 0.5, rotSeg, 1, true);
  if (isMobile) {
    _rotInstObj.position.set(0, ROTUNDA_HEIGHT + 0.25, 0);
    _rotInstObj.rotation.set(0, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotundaLambertEntries.push({ geometry: oculusRevealGeo, matrix: _rotInstObj.matrix.clone(), color: 0x464e5e });
  } else {
    const oculusReveal = new THREE.Mesh(oculusRevealGeo, cofferBeamMat);
    oculusReveal.material.side = THREE.DoubleSide;
    oculusReveal.position.set(0, ROTUNDA_HEIGHT + 0.25, 0);
    rotundaGroup.add(oculusReveal);
  }

  const rotSkylightGlassGeo = new THREE.CircleGeometry(7.2, rotSeg);
  if (isMobile) {
    _rotInstObj.position.set(0, ROTUNDA_HEIGHT + 0.45, 0);
    _rotInstObj.rotation.set(Math.PI / 2, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    globalGlassEntries.push({ geometry: rotSkylightGlassGeo, matrix: _rotInstObj.matrix.clone() });
  } else {
    const rotSkylightGlass = new THREE.Mesh(rotSkylightGlassGeo, skylightGlassMat);
    rotSkylightGlass.position.set(0, ROTUNDA_HEIGHT + 0.45, 0);
    rotSkylightGlass.rotation.x = Math.PI / 2;
    rotundaGroup.add(rotSkylightGlass);
  }

  const rotSkylightRingGeo = new THREE.RingGeometry(7.2, 7.65, rotSeg);
  if (isMobile) {
    _rotInstObj.position.set(0, ROTUNDA_HEIGHT - 0.02, 0);
    _rotInstObj.rotation.set(Math.PI / 2, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotundaLambertEntries.push({ geometry: rotSkylightRingGeo, matrix: _rotInstObj.matrix.clone(), color: 0xe4bc72 });
  } else {
    const rotSkylightRing = new THREE.Mesh(rotSkylightRingGeo, brassMat);
    rotSkylightRing.position.set(0, ROTUNDA_HEIGHT - 0.02, 0);
    rotSkylightRing.rotation.x = Math.PI / 2;
    rotundaGroup.add(rotSkylightRing);
  }

  // Architectural radial & concentric glass mullions on the oculus
  const rotMullionGeo = new THREE.BoxGeometry(14.35, 0.06, 0.08);
  if (isMobile) {
    for (let i = 0; i < 6; i++) {
      _rotInstObj.position.set(0, ROTUNDA_HEIGHT + 0.42, 0);
      _rotInstObj.rotation.set(0, (i * Math.PI) / 6, 0);
      _rotInstObj.scale.set(1, 1, 1);
      _rotInstObj.updateMatrix();
      rotundaLambertEntries.push({ geometry: rotMullionGeo, matrix: _rotInstObj.matrix.clone(), color: 0x687082 });
    }
  } else {
    const rotMullionInst = new THREE.InstancedMesh(rotMullionGeo, mullionMat, 6);
    for (let i = 0; i < 6; i++) {
      _rotInstObj.position.set(0, ROTUNDA_HEIGHT + 0.42, 0);
      _rotInstObj.rotation.set(0, (i * Math.PI) / 6, 0);
      _rotInstObj.scale.set(1, 1, 1);
      _rotInstObj.updateMatrix();
      rotMullionInst.setMatrixAt(i, _rotInstObj.matrix);
    }
    rotMullionInst.instanceMatrix.needsUpdate = true;
    rotundaGroup.add(rotMullionInst);
  }

  const innerGlassRingGeo = new THREE.TorusGeometry(3.6, 0.045, isMobile ? 6 : 10, rotSeg);
  if (isMobile) {
    _rotInstObj.position.set(0, ROTUNDA_HEIGHT + 0.42, 0);
    _rotInstObj.rotation.set(Math.PI / 2, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotundaLambertEntries.push({ geometry: innerGlassRingGeo, matrix: _rotInstObj.matrix.clone(), color: 0x687082 });
  } else {
    const innerGlassRing = new THREE.Mesh(innerGlassRingGeo, mullionMat);
    innerGlassRing.position.set(0, ROTUNDA_HEIGHT + 0.42, 0);
    innerGlassRing.rotation.x = Math.PI / 2;
    rotundaGroup.add(innerGlassRing);
  }

  // 4 Chamfered Corner Walls + Baseboards
  const cornerLen = Math.hypot(6, 6) + 0.4;
  const cornerCoords = [
    { x: 11, z: -11, ry: -Math.PI / 4 },
    { x: 11, z: 11, ry: Math.PI / 4 },
    { x: -11, z: 11, ry: -Math.PI / 4 },
    { x: -11, z: -11, ry: Math.PI / 4 },
  ];
  const cornerWallGeo = new THREE.BoxGeometry(cornerLen, ROTUNDA_HEIGHT, 0.5);
  const cornerWallInst = isMobile ? null : new THREE.InstancedMesh(cornerWallGeo, wallMat, 4);
  const cornerBaseGeo = new THREE.BoxGeometry(cornerLen, 0.22, 0.58);
  const cornerBaseInst = isMobile ? null : new THREE.InstancedMesh(cornerBaseGeo, baseboardMat, 4);
  for (let i = 0; i < cornerCoords.length; i++) {
    const c = cornerCoords[i];
    _rotInstObj.position.set(c.x, ROTUNDA_HEIGHT / 2, c.z);
    _rotInstObj.rotation.set(0, c.ry, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      rotundaLambertEntries.push({ geometry: cornerWallGeo, matrix: _rotInstObj.matrix.clone(), color: 0x485060 });
    } else {
      cornerWallInst.setMatrixAt(i, _rotInstObj.matrix);
    }

    _rotInstObj.position.set(c.x, 0.11, c.z);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      rotundaLambertEntries.push({ geometry: cornerBaseGeo, matrix: _rotInstObj.matrix.clone(), color: 0x303642 });
    } else {
      cornerBaseInst.setMatrixAt(i, _rotInstObj.matrix);
    }
  }
  if (!isMobile) {
    cornerWallInst.instanceMatrix.needsUpdate = true;
    cornerBaseInst.instanceMatrix.needsUpdate = true;
    rotundaGroup.add(cornerWallInst, cornerBaseInst);
    occluderMeshes.push(cornerWallInst);
  }

  // 8 Architectural Columns framing the 4 Wing Portals
  const colPositions = [
    [7.8, -13.6], [-7.8, -13.6],
    [7.8, 13.6],  [-7.8, 13.6],
    [13.6, 7.8],  [13.6, -7.8],
    [-13.6, 7.8], [-13.6, -7.8],
  ];
  const colShaftGeo = new THREE.CylinderGeometry(0.42, 0.46, ROTUNDA_HEIGHT - 0.3, isMobile ? 16 : 24);
  const colBaseGeo = new THREE.BoxGeometry(1.15, 0.35, 1.15);
  const colCapGeo = new THREE.BoxGeometry(1.15, 0.28, 1.15);
  const colShaftInst = isMobile ? null : new THREE.InstancedMesh(colShaftGeo, travertineMat, 8);
  const colBaseInst = isMobile ? null : new THREE.InstancedMesh(colBaseGeo, baseboardMat, 8);
  const colCapInst = isMobile ? null : new THREE.InstancedMesh(colCapGeo, cofferBeamMat, 8);
  _rotInstObj.rotation.set(0, 0, 0);
  _rotInstObj.scale.set(1, 1, 1);
  for (let i = 0; i < colPositions.length; i++) {
    const [cx, cz] = colPositions[i];
    _rotInstObj.position.set(cx, ROTUNDA_HEIGHT / 2, cz);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      rotundaLambertEntries.push({ geometry: colShaftGeo, matrix: _rotInstObj.matrix.clone(), color: 0x5e6678 });
    } else {
      colShaftInst.setMatrixAt(i, _rotInstObj.matrix);
    }

    _rotInstObj.position.set(cx, 0.175, cz);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      rotundaLambertEntries.push({ geometry: colBaseGeo, matrix: _rotInstObj.matrix.clone(), color: 0x303642 });
    } else {
      colBaseInst.setMatrixAt(i, _rotInstObj.matrix);
    }

    _rotInstObj.position.set(cx, ROTUNDA_HEIGHT - 0.14, cz);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      rotundaLambertEntries.push({ geometry: colCapGeo, matrix: _rotInstObj.matrix.clone(), color: 0x464e5e });
    } else {
      colCapInst.setMatrixAt(i, _rotInstObj.matrix);
    }

    colliders.push({ minX: cx - 0.75, maxX: cx + 0.75, minZ: cz - 0.75, maxZ: cz + 0.75 });
  }
  if (!isMobile) {
    colShaftInst.instanceMatrix.needsUpdate = true;
    colBaseInst.instanceMatrix.needsUpdate = true;
    colCapInst.instanceMatrix.needsUpdate = true;
    rotundaGroup.add(colShaftInst, colBaseInst, colCapInst);
    occluderMeshes.push(colShaftInst);
  }

  // 4 Minimalist Indoor Gallery Planters / Olive Trees in Rotunda Corners
  const planterPositions = [
    [9.8, -9.8], [9.8, 9.8], [-9.8, 9.8], [-9.8, -9.8],
  ];
  const potGeo = new THREE.CylinderGeometry(0.55, 0.45, 0.72, isMobile ? 14 : 24);
  const trunkGeo = new THREE.CylinderGeometry(0.06, 0.09, 1.35, isMobile ? 8 : 12);
  const crownGeo = new THREE.DodecahedronGeometry(1, isMobile ? 0 : 1);
  const potInst = isMobile ? null : new THREE.InstancedMesh(potGeo, travertineMat, 4);
  const trunkInst = isMobile ? null : new THREE.InstancedMesh(trunkGeo, oakFrameMat, 4);
  const crownInst = isMobile ? null : new THREE.InstancedMesh(crownGeo, foliageMat, 12);
  let crownIdx = 0;
  for (let i = 0; i < planterPositions.length; i++) {
    const [px, pz] = planterPositions[i];
    _rotInstObj.position.set(px, 0.36, pz);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      rotundaLambertEntries.push({ geometry: potGeo, matrix: _rotInstObj.matrix.clone(), color: 0x5e6678 });
    } else {
      potInst.setMatrixAt(i, _rotInstObj.matrix);
    }

    _rotInstObj.position.set(px, 1.35, pz);
    _rotInstObj.updateMatrix();
    if (isMobile) {
      globalLambertEntries.push({ geometry: trunkGeo, matrix: _rotInstObj.matrix.clone(), color: 0x644d39 });
    } else {
      trunkInst.setMatrixAt(i, _rotInstObj.matrix);
    }

    const crowns = [
      [0, 2.2, 0, 0.62],
      [0.28, 1.95, 0.18, 0.45],
      [-0.26, 2.05, -0.15, 0.4],
    ];
    for (const [ox, oy, oz, r] of crowns) {
      _rotInstObj.position.set(px + ox, oy, pz + oz);
      _rotInstObj.scale.set(r, r, r);
      _rotInstObj.updateMatrix();
      if (isMobile) {
        rotundaLambertEntries.push({ geometry: crownGeo, matrix: _rotInstObj.matrix.clone(), color: 0x5e7c52 });
      } else {
        crownInst.setMatrixAt(crownIdx++, _rotInstObj.matrix);
      }
    }

    colliders.push({ minX: px - 0.85, maxX: px + 0.85, minZ: pz - 0.85, maxZ: pz + 0.85 });
  }
  if (!isMobile) {
    potInst.instanceMatrix.needsUpdate = true;
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    rotundaGroup.add(potInst, trunkInst, crownInst);
  }

  // Central Monumental Plinth + Rotating Biresku Logo Emblem
  const plinthBaseGeo = new THREE.CylinderGeometry(2.05, 2.25, 1.1, isMobile ? 24 : 40);
  if (isMobile) {
    _rotInstObj.position.set(0, 0.55, 0);
    _rotInstObj.rotation.set(0, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotundaLambertEntries.push({ geometry: plinthBaseGeo, matrix: _rotInstObj.matrix.clone(), color: 0x5e6678 });
  } else {
    const plinthBase = new THREE.Mesh(plinthBaseGeo, travertineMat);
    plinthBase.position.set(0, 0.55, 0);
    rotundaGroup.add(plinthBase);
    occluderMeshes.push(plinthBase);
  }

  const plinthRingGeo = new THREE.CylinderGeometry(2.08, 2.08, 0.08, isMobile ? 24 : 40);
  if (isMobile) {
    _rotInstObj.position.set(0, 1.09, 0);
    _rotInstObj.rotation.set(0, 0, 0);
    _rotInstObj.scale.set(1, 1, 1);
    _rotInstObj.updateMatrix();
    rotundaLambertEntries.push({ geometry: plinthRingGeo, matrix: _rotInstObj.matrix.clone(), color: 0xe4bc72 });
  } else {
    const plinthRing = new THREE.Mesh(plinthRingGeo, brassMat);
    plinthRing.position.set(0, 1.09, 0);
    rotundaGroup.add(plinthRing);
  }

  const sculptureGroup = new THREE.Group();
  sculptureGroup.position.set(0, 2.54, 0);

  const stemGeo = new THREE.CylinderGeometry(0.06, 0.11, 0.66, isMobile ? 12 : 24);
  const outerHaloGeo = new THREE.TorusGeometry(1.28, 0.04, isMobile ? 10 : 18, sculptSeg);
  const innerHaloGeo = new THREE.TorusGeometry(1.06, 0.024, isMobile ? 8 : 16, sculptSeg);
  const orbGeo = new THREE.SphereGeometry(0.048, isMobile ? 8 : 16, isMobile ? 8 : 16);
  const medallionCoreGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.09, sculptSeg);
  const medallionRimGeo = new THREE.TorusGeometry(0.84, 0.052, isMobile ? 10 : 20, sculptSeg);

  let outerHalo = null;
  let innerHalo = null;
  let orbRing = null;
  if (isMobile) {
    const brassEntries = [];
    const _sObj = new THREE.Object3D();

    _sObj.position.set(0, -1.14, 0);
    _sObj.rotation.set(0, 0, 0);
    _sObj.scale.set(1, 1, 1);
    _sObj.updateMatrix();
    brassEntries.push({ geometry: stemGeo, matrix: _sObj.matrix.clone(), color: 0xe4bc72 });

    _sObj.position.set(0, 0, 0);
    _sObj.rotation.set(0, 0, 0);
    _sObj.updateMatrix();
    brassEntries.push({ geometry: outerHaloGeo, matrix: _sObj.matrix.clone(), color: 0xe4bc72 });
    brassEntries.push({ geometry: medallionRimGeo, matrix: _sObj.matrix.clone(), color: 0xe4bc72 });

    _sObj.rotation.set(Math.PI / 5, 0, 0);
    _sObj.updateMatrix();
    brassEntries.push({ geometry: innerHaloGeo, matrix: _sObj.matrix.clone(), color: 0xe4bc72 });

    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      _sObj.position.set(Math.cos(ang) * 1.06, Math.sin(ang) * 1.06, 0);
      _sObj.rotation.set(0, 0, 0);
      _sObj.updateMatrix();
      brassEntries.push({ geometry: orbGeo, matrix: _sObj.matrix.clone(), color: 0xe4bc72 });
    }

    _sObj.position.set(0, 0, 0);
    _sObj.rotation.set(Math.PI / 2, 0, 0);
    _sObj.updateMatrix();
    brassEntries.push({ geometry: medallionCoreGeo, matrix: _sObj.matrix.clone(), color: 0xe4bc72 });

    sculptureGroup.add(mergeUntexturedGeometriesToVertexColoredMesh(brassEntries, mobileLambertMat));
  } else {
    // Sleek brass pedestal stem connecting plinth (y=1.09 -> local -1.45) cleanly to bottom of medallion (local -0.84)
    const stemMesh = new THREE.Mesh(stemGeo, brassMat);
    stemMesh.position.set(0, -1.14, 0);
    sculptureGroup.add(stemMesh);

    // Outer & Inner Kinetic Gimbal Brass Rings
    outerHalo = new THREE.Mesh(outerHaloGeo, brassMat);
    sculptureGroup.add(outerHalo);

    innerHalo = new THREE.Mesh(innerHaloGeo, brassMat);
    innerHalo.rotation.x = Math.PI / 5;
    sculptureGroup.add(innerHalo);

    // Orbiting 3D golden sculptural spheres (instanced)
    orbRing = new THREE.Group();
    const orbInst = new THREE.InstancedMesh(orbGeo, brassMat, 4);
    const _orbObj = new THREE.Object3D();
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      _orbObj.position.set(Math.cos(ang) * 1.06, Math.sin(ang) * 1.06, 0);
      _orbObj.updateMatrix();
      orbInst.setMatrixAt(i, _orbObj.matrix);
    }
    orbInst.instanceMatrix.needsUpdate = true;
    orbInst.computeBoundingSphere();
    orbRing.add(orbInst);
    sculptureGroup.add(orbRing);

    // Circular Sculpted Brass Medallion Core (Round, NOT square)
    const medallionCore = new THREE.Mesh(medallionCoreGeo, brassMat);
    medallionCore.rotation.x = Math.PI / 2;
    sculptureGroup.add(medallionCore);

    const medallionRim = new THREE.Mesh(medallionRimGeo, brassMat);
    sculptureGroup.add(medallionRim);
  }

  const logoTex = createBireskuFallbackLogoTexture(anisotropy);
  const logoFaceMat = makeMat({
    map: logoTex,
    roughness: 0.34,
    metalness: 0.14,
    bumpScale: 0.048,
    transparent: true,
    alphaTest: 0.05,
  });

  const logoCircleGeo = new THREE.CircleGeometry(0.81, sculptSeg);
  if (isMobile) {
    const _lObj = new THREE.Object3D();
    _lObj.position.set(0, 0, 0.048);
    _lObj.rotation.set(0, 0, 0);
    _lObj.updateMatrix();
    const mFront = _lObj.matrix.clone();
    _lObj.position.set(0, 0, -0.048);
    _lObj.rotation.set(0, Math.PI, 0);
    _lObj.updateMatrix();
    sculptureGroup.add(mergeTexturedGeometries([
      { geometry: logoCircleGeo, matrix: mFront },
      { geometry: logoCircleGeo, matrix: _lObj.matrix.clone() },
    ], logoFaceMat));
  } else {
    const logoFront = new THREE.Mesh(logoCircleGeo, logoFaceMat);
    logoFront.position.set(0, 0, 0.048);
    sculptureGroup.add(logoFront);

    const logoBack = new THREE.Mesh(logoCircleGeo, logoFaceMat);
    logoBack.position.set(0, 0, -0.048);
    logoBack.rotation.y = Math.PI;
    sculptureGroup.add(logoBack);
  }

  // Load sculpted circular medallion & relief bump map asynchronously
  const logoLoader = new THREE.TextureLoader();
  logoLoader.load(
    '/assets/biresku-logo-sculpt.png',
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = anisotropy;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      const oldMap = logoFaceMat.map;
      logoFaceMat.map = tex;
      logoFaceMat.needsUpdate = true;
      if (oldMap && oldMap !== tex) oldMap.dispose();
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
    if (outerHalo) {
      outerHalo.rotation.y += dt * 0.55;
      outerHalo.rotation.x = Math.sin(elapsed * 0.7) * 0.24;
    }
    if (innerHalo) {
      innerHalo.rotation.x += dt * 0.78;
      innerHalo.rotation.z += dt * 0.42;
    }
    if (orbRing) {
      orbRing.rotation.z -= dt * 0.85;
      orbRing.rotation.x = Math.cos(elapsed * 0.85) * 0.28;
    }
  }

  rotundaGroup.add(sculptureGroup);

  if (isMobile) {
    const backingGeo = new THREE.CylinderGeometry(2.114, 2.19, 0.45, 36, 1, false, -0.46, 0.92);
    const faceGeo = remapGeometryUVs(
      new THREE.CylinderGeometry(2.12, 2.196, 0.41, 36, 1, true, -0.44, 0.88),
      sharedSignAtlas.rects.get('plinth')
    );
    for (const rotY of [0, Math.PI]) {
      _rotInstObj.position.set(0, 0.58, 0);
      _rotInstObj.rotation.set(0, rotY, 0);
      _rotInstObj.scale.set(1, 1, 1);
      _rotInstObj.updateMatrix();
      const mat = _rotInstObj.matrix.clone();
      rotundaLambertEntries.push({ geometry: backingGeo, matrix: mat, color: 0xe4bc72 });
      rotundaSignEntries.push({ geometry: faceGeo, matrix: mat });
    }
    const rotundaMergedLambert = mergeUntexturedGeometriesToVertexColoredMesh(rotundaLambertEntries, mobileLambertMat);
    rotundaGroup.add(rotundaMergedLambert);
    occluderMeshes.push(rotundaMergedLambert);
  } else {
    const rotSignTex = createEmbossedPlinthSignTextures(
      'BİRESKU SANAL SANAT GALERİSİ',
      anisotropy,
      true
    );
    const rotSignMat = makeMat({
      map: rotSignTex.map,
      bumpMap: rotSignTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.34,
      metalness: 0.36,
    });

    // Curved brass backing + embossed plaque matching the exact taper of plinthBase (rTop=2.05..rBottom=2.25 over y=0..1.1)
    const createMountedPlinthSign = (rotationY) => {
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
    };

    rotundaGroup.add(createMountedPlinthSign(0));
    rotundaGroup.add(createMountedPlinthSign(Math.PI));
  }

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
  const sharedWashGeo = new THREE.PlaneGeometry(3.5, 3.4);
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

  const dummyObj = new THREE.Object3D();
  dummyObj.rotation.order = 'YXZ';
  const lensObj = new THREE.Object3D();
  lensObj.rotation.order = 'YXZ';
  const _glassObj = new THREE.Object3D();
  _glassObj.rotation.order = 'YXZ';
  const _downDir = new THREE.Vector3(0, -1, 0);
  const _fwdDir = new THREE.Vector3(0, 0, 1);

  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

  function writeQuadVertices(posArr, idx, worldPos, cosR, sinR, centerY, halfW, halfH, zOff) {
    const o = idx * 12;
    const x0 = worldPos.x + zOff * sinR;
    const z0 = worldPos.z + zOff * cosR;
    const dx = halfW * cosR;
    const dz = -halfW * sinR;
    const yTop = centerY + halfH;
    const yBot = centerY - halfH;
    posArr[o] = x0 - dx;     posArr[o + 1] = yTop; posArr[o + 2] = z0 - dz;
    posArr[o + 3] = x0 + dx; posArr[o + 4] = yTop; posArr[o + 5] = z0 + dz;
    posArr[o + 6] = x0 - dx; posArr[o + 7] = yBot; posArr[o + 8] = z0 - dz;
    posArr[o + 9] = x0 + dx; posArr[o + 10] = yBot; posArr[o + 11] = z0 + dz;
  }

  function createWingMobileAtlas(wing) {
    const count = Math.max(1, wing.artworks.length);
    const cols = 5;
    const rows = Math.ceil(count / cols);
    let cellSize = 512;
    while ((cols * cellSize > maxTextureSize || rows * cellSize > maxTextureSize) && cellSize > 64) {
      cellSize = Math.floor(cellSize / 2);
    }
    const pad = Math.max(8, Math.min(12, Math.round((cellSize * 8) / 256)));
    const innerSize = cellSize - pad * 2;
    const atlasW = cols * cellSize;
    const atlasH = rows * cellSize;

    const canvas = document.createElement('canvas');
    canvas.width = atlasW;
    canvas.height = atlasH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e8e4dc';
    ctx.fillRect(0, 0, atlasW, atlasH);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    return {
      wingId: wing.id,
      canvas,
      ctx,
      tex,
      cols,
      rows,
      cellSize,
      pad,
      innerSize,
      atlasW,
      atlasH,
      dirty: false,
      lastUploadMs: -250,
      loadedInWing: 0,
      totalInWing: wing.artworks.length,
    };
  }

  function drawImageToWingAtlas(atlas, idx, img) {
    const col = idx % atlas.cols;
    const row = Math.floor(idx / atlas.cols);
    const cellX = col * atlas.cellSize;
    const cellY = row * atlas.cellSize;
    const ix = cellX + atlas.pad;
    const iy = cellY + atlas.pad;
    const iw = atlas.innerSize;
    const ih = atlas.innerSize;
    const { ctx, canvas, pad } = atlas;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, ix, iy, iw, ih);

    // Extrude 8px clamp-border strips + 4 corners from the inner rect edge pixels
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, ix, iy, iw, 1, ix, cellY, iw, pad);
    ctx.drawImage(canvas, ix, iy + ih - 1, iw, 1, ix, iy + ih, iw, pad);
    ctx.drawImage(canvas, ix, iy, 1, ih, cellX, iy, pad, ih);
    ctx.drawImage(canvas, ix + iw - 1, iy, 1, ih, ix + iw, iy, pad, ih);
    ctx.drawImage(canvas, ix, iy, 1, 1, cellX, cellY, pad, pad);
    ctx.drawImage(canvas, ix + iw - 1, iy, 1, 1, ix + iw, cellY, pad, pad);
    ctx.drawImage(canvas, ix, iy + ih - 1, 1, 1, cellX, iy + ih, pad, pad);
    ctx.drawImage(canvas, ix + iw - 1, iy + ih - 1, 1, 1, ix + iw, iy + ih, pad, pad);
    ctx.imageSmoothingEnabled = true;
    atlas.dirty = true;
  }

  // --- Build 4 Exhibition Wings ---
  const textureLoader = isMobile ? null : new THREE.TextureLoader();
  const textureQueue = [];
  const pendingUploads = [];
  const wingAtlases = [];
  let activeTextureLoads = 0;
  const maxConcurrentLoads = isMobile ? 4 : 16;
  function pumpTextureQueue() {
    while (activeTextureLoads < maxConcurrentLoads && textureQueue.length > 0) {
      const job = textureQueue.shift();
      activeTextureLoads++;
      if (isMobile) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          activeTextureLoads--;
          job.onLoad(img);
          pumpTextureQueue();
        };
        img.onerror = () => {
          activeTextureLoads--;
          job.onError();
          pumpTextureQueue();
        };
        img.src = job.url;
      } else {
        textureLoader.load(
          job.url,
          (tex) => {
            activeTextureLoads--;
            pendingUploads.push((renderer) => job.onLoad(tex, renderer));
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
  }
  function processTextureUploads(maxPerFrame = 2, renderer = null) {
    if (isMobile) {
      const now = performance.now();
      const limit = Math.max(1, maxPerFrame);
      for (let pass = 0; pass < limit; pass++) {
        let candidate = null;
        for (let i = 0; i < wingAtlases.length; i++) {
          const a = wingAtlases[i];
          if (!a.dirty) continue;
          if (a.loadedInWing >= a.totalInWing) {
            candidate = a;
            break;
          }
          if (!candidate && now - a.lastUploadMs >= 250) {
            candidate = a;
          }
        }
        if (!candidate) break;
        candidate.tex.needsUpdate = true;
        if (renderer && typeof renderer.initTexture === 'function') {
          renderer.initTexture(candidate.tex);
        }
        candidate.dirty = false;
        candidate.lastUploadMs = now;
        if (candidate.loadedInWing < candidate.totalInWing) {
          break;
        }
      }
      return;
    }
    let count = 0;
    while (pendingUploads.length > 0 && count < maxPerFrame) {
      const fn = pendingUploads.shift();
      fn(renderer);
      count++;
    }
  }
  function warmup(renderer) {
    if (!renderer || typeof renderer.initTexture !== 'function') return;
    if (isMobile) {
      const now = performance.now();
      for (let i = 0; i < wingAtlases.length; i++) {
        const a = wingAtlases[i];
        if (a.dirty) {
          a.tex.needsUpdate = true;
          a.dirty = false;
          a.lastUploadMs = now;
        }
        renderer.initTexture(a.tex);
      }
      if (sharedSignAtlas) renderer.initTexture(sharedSignAtlas.tex);
      if (sharedPlaqueAtlas) renderer.initTexture(sharedPlaqueAtlas.tex);
      renderer.initTexture(floorTex.map);
      renderer.initTexture(wallTex.map);
      renderer.initTexture(woodTex.map);
      renderer.initTexture(leatherTex.map);
      renderer.initTexture(spotWashTex);
    }
  }
  let loadedCount = 0;
  const totalArtworks = exhibitionData.totalCount;
  function hasPendingTextures() {
    if (isMobile) {
      return loadedCount < totalArtworks || wingAtlases.some((a) => a.dirty);
    }
    return loadedCount < totalArtworks || pendingUploads.length > 0;
  }
  function getLoadedCount() {
    return { loaded: loadedCount, total: totalArtworks };
  }

  const wingGeometry = {
    ceiling: createWingCeilingGeometry(),
    skylightGlass: new THREE.PlaneGeometry(3.6, 8.0),
  };

  const wingGroups = [];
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

  const globalWashInst = isMobile
    ? new THREE.InstancedMesh(sharedWashGeo, spotWashMat, Math.max(1, totalArtworks))
    : null;
  const globalFrameInst = isMobile
    ? new THREE.InstancedMesh(sharedFrameGeo, oakFrameMat, Math.max(1, totalArtworks))
    : null;
  const globalPassepartoutInst = isMobile
    ? new THREE.InstancedMesh(sharedPassepartoutGeo, passepartoutMat, Math.max(1, totalArtworks))
    : null;
  const globalPlaquePositions = isMobile ? new Float32Array(Math.max(1, totalArtworks) * 4 * 3) : null;
  const globalPlaqueNormals = isMobile ? new Float32Array(Math.max(1, totalArtworks) * 4 * 3) : null;
  const globalPlaqueUVs = isMobile ? new Float32Array(Math.max(1, totalArtworks) * 4 * 2) : null;
  const globalPlaqueIndices = isMobile ? new Uint16Array(Math.max(1, totalArtworks) * 6) : null;
  const globalPlaqueGeo = isMobile ? new THREE.BufferGeometry() : null;
  if (isMobile) {
    scene.add(globalWashInst, globalFrameInst, globalPassepartoutInst);
  }

  for (const wing of exhibitionData.wings) {
    const fwd = new THREE.Vector3(wing.direction.x, 0, wing.direction.z);
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const wingAngle = Math.atan2(fwd.x, fwd.z);

    const wingGroup = new THREE.Group();
    scene.add(wingGroup);

    const boxMin = fwd.clone().multiplyScalar(13.5).addScaledVector(right, -9);
    const boxMax = fwd.clone().multiplyScalar(69.5).addScaledVector(right, 9);
    boxMin.y = -0.5;
    boxMax.y = 9.2;
    const wingBox = new THREE.Box3().setFromPoints([boxMin, boxMax]);
    wingGroups.push({ id: wing.id, group: wingGroup, box: wingBox, dirVec: fwd.clone() });

    const plaqueAtlas = isMobile
      ? sharedPlaqueAtlas
      : createWingPlaqueAtlas(wing.artworks, anisotropy, false);
    const wingPlaqueMat = isMobile
      ? sharedPlaqueMat
      : new THREE.MeshBasicMaterial({ map: plaqueAtlas.tex });

    const wingArtCount = Math.max(1, wing.artworks.length);
    const wingWashInstanced = isMobile ? globalWashInst : new THREE.InstancedMesh(sharedWashGeo, spotWashMat, wingArtCount);
    const wingFrameInstanced = isMobile ? globalFrameInst : new THREE.InstancedMesh(sharedFrameGeo, oakFrameMat, wingArtCount);
    const wingPassepartoutInstanced = isMobile ? globalPassepartoutInst : new THREE.InstancedMesh(sharedPassepartoutGeo, passepartoutMat, wingArtCount);
    const wingFixtureInstanced = isMobile ? null : new THREE.InstancedMesh(fixtureGeo, trackRailMat, wingArtCount);
    const wingLensInstanced = isMobile ? null : new THREE.InstancedMesh(lensGeo, lensMat, wingArtCount);
    if (!isMobile) {
      wingGroup.add(wingWashInstanced, wingFrameInstanced, wingPassepartoutInstanced, wingFixtureInstanced, wingLensInstanced);
    }

    const midD = ROTUNDA_HALF + WING_LENGTH / 2;

    // Batch 6 static wallMat boxes per wing (2 side walls + 1 end wall + 1 lintel + 2 islands)
    const wingWallMatrices = [];

    // Left & Right Walls + Baseboards + Overhead Track Rails
    for (const sideSign of [-1, 1]) {
      const wallPos = fwd.clone().multiplyScalar(midD).add(right.clone().multiplyScalar(sideSign * (WING_HALF_W + 0.2)));
      pushBoxInstance(wingWallMatrices, wallPos.x, WING_HEIGHT / 2, wallPos.z, 0.4, WING_HEIGHT, WING_LENGTH, wingAngle);

      pushBoxInstance(baseboardMatrices, wallPos.x, 0.11, wallPos.z, 0.46, 0.22, WING_LENGTH, wingAngle);

      const railPos = fwd.clone().multiplyScalar(midD).add(right.clone().multiplyScalar(sideSign * (WING_HALF_W - 0.9)));
      pushBoxInstance(trackRailMatrices, railPos.x, WING_HEIGHT - 0.1, railPos.z, 0.08, 0.06, WING_LENGTH - 2, wingAngle);
    }

    // Far End Wall + Baseboard
    const endPos = fwd.clone().multiplyScalar(ROTUNDA_HALF + WING_LENGTH + 0.2);
    pushBoxInstance(wingWallMatrices, endPos.x, WING_HEIGHT / 2, endPos.z, WING_HALF_W * 2 + 0.4, WING_HEIGHT, 0.4, wingAngle);
    pushBoxInstance(baseboardMatrices, endPos.x, 0.11, endPos.z, WING_HALF_W * 2 + 0.4, 0.22, 0.46, wingAngle);

    // Wing Ceiling with 3 Real Transparent Glass Skylights
    const ceilPos = fwd.clone().multiplyScalar(midD);
    if (isMobile) {
      _instObj.position.set(ceilPos.x, WING_HEIGHT, ceilPos.z);
      _instObj.rotation.order = 'YXZ';
      _instObj.rotation.set(Math.PI / 2, wingAngle, 0);
      _instObj.scale.set(1, 1, 1);
      _instObj.updateMatrix();
      globalLambertEntries.push({
        geometry: wingGeometry.ceiling,
        matrix: _instObj.matrix.clone(),
        color: 0x586070,
      });
      _instObj.rotation.order = 'XYZ';
    } else {
      const ceil = new THREE.Mesh(wingGeometry.ceiling, ceilingMat);
      ceil.position.set(ceilPos.x, WING_HEIGHT, ceilPos.z);
      ceil.rotation.order = 'YXZ';
      ceil.rotation.set(Math.PI / 2, wingAngle, 0);
      wingGroup.add(ceil);
    }

    for (const beamD of [19, 29, 39, 49, 59]) {
      const bPos = fwd.clone().multiplyScalar(beamD);
      pushBoxInstance(cofferMatrices, bPos.x, WING_HEIGHT - 0.12, bPos.z, WING_HALF_W * 2, 0.24, 0.36, wingAngle);
    }

    const wingGlassInstanced = isMobile ? null : new THREE.InstancedMesh(wingGeometry.skylightGlass, skylightGlassMat, 3);
    let glassIdx = 0;
    for (const stripD of [24, 40, 56]) {
      const sPos = fwd.clone().multiplyScalar(stripD);

      // Transparent glass pane
      _glassObj.position.set(sPos.x, WING_HEIGHT + 0.18, sPos.z);
      _glassObj.rotation.set(Math.PI / 2, wingAngle, 0);
      _glassObj.scale.set(1, 1, 1);
      _glassObj.updateMatrix();
      if (isMobile) {
        globalGlassEntries.push({ geometry: wingGeometry.skylightGlass, matrix: _glassObj.matrix.clone() });
      } else {
        wingGlassInstanced.setMatrixAt(glassIdx++, _glassObj.matrix);
      }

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
    if (!isMobile) {
      wingGlassInstanced.instanceMatrix.needsUpdate = true;
      wingGlassInstanced.computeBoundingSphere();
      wingGroup.add(wingGlassInstanced);
    }

    // Wing Entrance Lintel + Sign
    const lintelPos = fwd.clone().multiplyScalar(ROTUNDA_HALF);
    pushBoxInstance(
      wingWallMatrices,
      lintelPos.x,
      5.0 + (ROTUNDA_HEIGHT - 5.0) / 2,
      lintelPos.z,
      WING_HALF_W * 2,
      ROTUNDA_HEIGHT - 5.0,
      0.5,
      wingAngle
    );

    const signGeo = new THREE.PlaneGeometry(5.8, 1.25);
    const signPos = fwd.clone().multiplyScalar(ROTUNDA_HALF - 0.32);
    const signRotY = Math.atan2(-fwd.x, -fwd.z);
    if (isMobile) {
      remapGeometryUVs(signGeo, sharedSignAtlas.rects.get(wing.id));
      _instObj.position.set(signPos.x, 5.85, signPos.z);
      _instObj.rotation.set(0, signRotY, 0);
      _instObj.scale.set(1, 1, 1);
      _instObj.updateMatrix();
      rotundaSignEntries.push({ geometry: signGeo, matrix: _instObj.matrix.clone() });
    } else {
      const signTex = createSignTexture(wing.name, wing.subtitle, anisotropy);
      const signMesh = new THREE.Mesh(signGeo, new THREE.MeshBasicMaterial({ map: signTex }));
      signMesh.position.set(signPos.x, 5.85, signPos.z);
      signMesh.rotation.y = signRotY;
      wingGroup.add(signMesh);
    }

    // Warm Gallery Fill PointLights per Wing (desktop only)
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
      pushBoxInstance(wingWallMatrices, iPos.x, 1.9, iPos.z, 4.8, 3.8, 0.65, wingAngle);

      pushBoxInstance(baseboardMatrices, iPos.x, 0.1, iPos.z, 4.86, 0.2, 0.71, wingAngle);
      pushBoxInstance(islandCapMatrices, iPos.x, 3.82, iPos.z, 4.86, 0.08, 0.7, wingAngle);
      pushBoxInstance(trackRailMatrices, iPos.x, WING_HEIGHT - 0.1, iPos.z, 0.08, 0.06, 2.8, wingAngle);

      addOrientedBoxCollider(colliders, iPos.x, iPos.z, 4.9, 0.8, wingAngle);
    }

    const wingWallInstanced = new THREE.InstancedMesh(unitBoxGeo, wallMat, wingWallMatrices.length);
    for (let wi = 0; wi < wingWallMatrices.length; wi++) {
      wingWallInstanced.setMatrixAt(wi, wingWallMatrices[wi]);
    }
    wingWallInstanced.instanceMatrix.needsUpdate = true;
    wingWallInstanced.computeBoundingSphere();
    wingGroup.add(wingWallInstanced);
    occluderMeshes.push(wingWallInstanced);

    // 2 Benches per Wing (instanced)
    for (const benchD of [23, 41]) {
      const bPos = fwd.clone().multiplyScalar(benchD);
      benchPlacements.push({ x: bPos.x, z: bPos.z, ry: wingAngle });
      addOrientedBoxCollider(colliders, bPos.x, bPos.z, 2.6, 1.1, wingAngle);
    }

    // Desktop per-wing merged plaque BufferGeometry; mobile uses globalPlaqueGeo
    const artLen = wing.artworks.length;
    const plaquePositions = isMobile ? globalPlaquePositions : new Float32Array(artLen * 4 * 3);
    const plaqueNormals = isMobile ? globalPlaqueNormals : new Float32Array(artLen * 4 * 3);
    const plaqueUVs = isMobile ? globalPlaqueUVs : new Float32Array(artLen * 4 * 2);
    const plaqueIndices = isMobile ? globalPlaqueIndices : new Uint16Array(artLen * 6);
    const wingPlaqueGeo = isMobile ? globalPlaqueGeo : new THREE.BufferGeometry();

    // Per-wing merged artwork BufferGeometry + dynamic atlas (mobile only)
    let wingAtlas = null;
    let wingArtGeo = null;
    let wingArtMesh = null;
    let artPositions = null;
    let artNormals = null;
    let artUVs = null;
    let artIndices = null;
    if (isMobile) {
      wingAtlas = createWingMobileAtlas(wing);
      wingAtlases.push(wingAtlas);
      artPositions = new Float32Array(artLen * 4 * 3);
      artNormals = new Float32Array(artLen * 4 * 3);
      artUVs = new Float32Array(artLen * 4 * 2);
      artIndices = new Uint16Array(artLen * 6);
      wingArtGeo = new THREE.BufferGeometry();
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
      const cosR = Math.cos(ry);
      const sinR = Math.sin(ry);
      const instIdx = isMobile ? artwork.index : idx;

      updateArtworkInstancedParts(
        wingFrameInstanced,
        wingPassepartoutInstanced,
        instIdx,
        worldPos,
        ry,
        1,
        1,
        1,
        1,
        wingWashInstanced,
        instIdx
      );

      // Populate merged plaque quad
      writeQuadVertices(plaquePositions, instIdx, worldPos, cosR, sinR, ARTWORK_CENTER_Y - 1.12, 0.46, 0.13, 0.035);
      for (let v = 0; v < 4; v++) {
        const nBase = instIdx * 12 + v * 3;
        plaqueNormals[nBase] = normal.x;
        plaqueNormals[nBase + 1] = 0;
        plaqueNormals[nBase + 2] = normal.z;
      }
      {
        const pIdx = isMobile ? artwork.index : idx;
        const pCol = pIdx % plaqueAtlas.cols;
        const pRow = Math.floor(pIdx / plaqueAtlas.cols);
        const pu0 = (pCol * plaqueAtlas.cellW) / plaqueAtlas.totalW;
        const pu1 = ((pCol + 1) * plaqueAtlas.cellW) / plaqueAtlas.totalW;
        const pv1 = 1 - (pRow * plaqueAtlas.cellH) / plaqueAtlas.totalH;
        const pv0 = 1 - ((pRow + 1) * plaqueAtlas.cellH) / plaqueAtlas.totalH;
        const uBase = instIdx * 8;
        plaqueUVs[uBase] = pu0;     plaqueUVs[uBase + 1] = pv1;
        plaqueUVs[uBase + 2] = pu1; plaqueUVs[uBase + 3] = pv1;
        plaqueUVs[uBase + 4] = pu0; plaqueUVs[uBase + 5] = pv0;
        plaqueUVs[uBase + 6] = pu1; plaqueUVs[uBase + 7] = pv0;

        const vBase = instIdx * 4;
        const iBase = instIdx * 6;
        plaqueIndices[iBase] = vBase;
        plaqueIndices[iBase + 1] = vBase + 2;
        plaqueIndices[iBase + 2] = vBase + 1;
        plaqueIndices[iBase + 3] = vBase + 2;
        plaqueIndices[iBase + 4] = vBase + 3;
        plaqueIndices[iBase + 5] = vBase + 1;
      }

      let canvasMat = null;
      let canvasMesh = null;
      if (isMobile) {
        writeQuadVertices(artPositions, idx, worldPos, cosR, sinR, ARTWORK_CENTER_Y, 0.77, 0.77, 0.15);
        for (let v = 0; v < 4; v++) {
          const nBase = idx * 12 + v * 3;
          artNormals[nBase] = normal.x;
          artNormals[nBase + 1] = 0;
          artNormals[nBase + 2] = normal.z;
        }
        const aCol = idx % wingAtlas.cols;
        const aRow = Math.floor(idx / wingAtlas.cols);
        const ix = aCol * wingAtlas.cellSize + wingAtlas.pad;
        const iy = aRow * wingAtlas.cellSize + wingAtlas.pad;
        const au0 = ix / wingAtlas.atlasW;
        const au1 = (ix + wingAtlas.innerSize) / wingAtlas.atlasW;
        const av1 = 1 - iy / wingAtlas.atlasH;
        const av0 = 1 - (iy + wingAtlas.innerSize) / wingAtlas.atlasH;
        const uBase = idx * 8;
        artUVs[uBase] = au0;     artUVs[uBase + 1] = av1;
        artUVs[uBase + 2] = au1; artUVs[uBase + 3] = av1;
        artUVs[uBase + 4] = au0; artUVs[uBase + 5] = av0;
        artUVs[uBase + 6] = au1; artUVs[uBase + 7] = av0;

        const vBase = idx * 4;
        const iBase = idx * 6;
        artIndices[iBase] = vBase;
        artIndices[iBase + 1] = vBase + 2;
        artIndices[iBase + 2] = vBase + 1;
        artIndices[iBase + 3] = vBase + 2;
        artIndices[iBase + 4] = vBase + 3;
        artIndices[iBase + 5] = vBase + 1;
      } else {
        const artGroup = new THREE.Group();
        artGroup.position.set(worldPos.x, ARTWORK_CENTER_Y, worldPos.z);
        artGroup.rotation.y = ry;
        wingGroup.add(artGroup);

        canvasMat = makeMat({
          color: 0xe8e4dc,
          bumpMap: canvasWeaveBump,
          bumpScale: 0.004,
          roughness: 0.58,
          metalness: 0.02,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        canvasMesh = new THREE.Mesh(sharedCanvasGeo, canvasMat);
        canvasMesh.position.set(0, 0, 0.15);
        canvasMesh.userData = { artwork };
        artGroup.add(canvasMesh);
        clickableMeshes.push(canvasMesh);
      }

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
      dummyObj.scale.set(1, 1, 1);
      dummyObj.updateMatrix();
      if (isMobile) {
        globalLambertEntries.push({ geometry: fixtureGeo, matrix: dummyObj.matrix.clone(), color: 0x687082 });
      } else {
        wingFixtureInstanced.setMatrixAt(idx, dummyObj.matrix);
      }

      // Glowing warm bulb lens flush inside the wide mouth of the fixture
      lensObj.position.copy(spotOrigin).addScaledVector(aimDir, 0.122);
      lensObj.quaternion.setFromUnitVectors(_fwdDir, aimDir);
      lensObj.scale.set(1, 1, 1);
      lensObj.updateMatrix();
      if (isMobile) {
        globalLensMatrices.push(lensObj.matrix.clone());
      } else {
        wingLensInstanced.setMatrixAt(idx, lensObj.matrix);
      }

      const placedWorldPos = worldPos.clone();
      const startDistSq = (placedWorldPos.x * placedWorldPos.x) + ((placedWorldPos.z - 9.5) * (placedWorldPos.z - 9.5));

      const placementEntry = {
        artwork,
        mesh: canvasMesh,
        position: worldPos.clone(),
        normal: normal.clone(),
        spotOrigin,
        viewPos,
        lookPos,
      };
      artworkPlacements.push(placementEntry);

      textureQueue.push({
        url: artwork.thumbUrl,
        distSq: startDistSq,
        onLoad: (loadedAsset, renderer = null) => {
          let origW = 0;
          let origH = 0;
          if (isMobile) {
            const origImg = loadedAsset;
            origW = origImg ? origImg.width : 0;
            origH = origImg ? origImg.height : 0;
            if (origImg) {
              drawImageToWingAtlas(wingAtlas, idx, origImg);
            }
          } else {
            const tex = loadedAsset;
            const origImg = tex.image;
            origW = origImg ? origImg.width : 0;
            origH = origImg ? origImg.height : 0;
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = anisotropy;
            tex.generateMipmaps = true;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            canvasMat.map = tex;
            canvasMat.color.setHex(0xffffff);
            canvasMat.needsUpdate = true;
            if (renderer && typeof renderer.initTexture === 'function') {
              renderer.initTexture(tex);
            }
          }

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

            if (isMobile && wingArtGeo) {
              writeQuadVertices(artPositions, idx, placedWorldPos, cosR, sinR, ARTWORK_CENTER_Y, w / 2, h / 2, 0.15);
              wingArtGeo.attributes.position.needsUpdate = true;
              wingArtGeo.computeBoundingBox();
              wingArtGeo.computeBoundingSphere();
            } else if (canvasMesh) {
              canvasMesh.scale.set(w / 1.54, h / 1.54, 1);
            }

            updateArtworkInstancedParts(
              wingFrameInstanced,
              wingPassepartoutInstanced,
              instIdx,
              placedWorldPos,
              ry,
              (w + 0.19) / 1.74,
              (h + 0.19) / 1.74,
              (w + 0.09) / 1.64,
              (h + 0.09) / 1.64,
              null,
              instIdx
            );
            wingFrameInstanced.instanceMatrix.needsUpdate = true;
            wingPassepartoutInstanced.instanceMatrix.needsUpdate = true;
            wingFrameInstanced.computeBoundingSphere();
            wingPassepartoutInstanced.computeBoundingSphere();

            const pArr = wingPlaqueGeo.attributes.position.array;
            const pBase = instIdx * 12;
            const plaqueCenterY = ARTWORK_CENTER_Y - (h / 2) - 0.28;
            pArr[pBase + 1] = plaqueCenterY + 0.13;
            pArr[pBase + 4] = plaqueCenterY + 0.13;
            pArr[pBase + 7] = plaqueCenterY - 0.13;
            pArr[pBase + 10] = plaqueCenterY - 0.13;
            wingPlaqueGeo.attributes.position.needsUpdate = true;
            wingPlaqueGeo.computeBoundingBox();
            wingPlaqueGeo.computeBoundingSphere();
          }

          if (wingAtlas) wingAtlas.loadedInWing++;
          loadedCount++;
          if (onTextureProgress) onTextureProgress(loadedCount, totalArtworks);
        },
        onError: () => {
          if (wingAtlas) wingAtlas.loadedInWing++;
          loadedCount++;
          if (onTextureProgress) onTextureProgress(loadedCount, totalArtworks);
        },
      });
    });

    if (artLen > 0) {
      if (!isMobile) {
        wingPlaqueGeo.setAttribute('position', new THREE.BufferAttribute(plaquePositions, 3));
        wingPlaqueGeo.setAttribute('normal', new THREE.BufferAttribute(plaqueNormals, 3));
        wingPlaqueGeo.setAttribute('uv', new THREE.BufferAttribute(plaqueUVs, 2));
        wingPlaqueGeo.setIndex(new THREE.BufferAttribute(plaqueIndices, 1));
        wingPlaqueGeo.computeBoundingBox();
        wingPlaqueGeo.computeBoundingSphere();
        const wingPlaqueMesh = new THREE.Mesh(wingPlaqueGeo, wingPlaqueMat);
        wingGroup.add(wingPlaqueMesh);
      } else {
        wingArtGeo.setAttribute('position', new THREE.BufferAttribute(artPositions, 3));
        wingArtGeo.setAttribute('normal', new THREE.BufferAttribute(artNormals, 3));
        wingArtGeo.setAttribute('uv', new THREE.BufferAttribute(artUVs, 2));
        wingArtGeo.setIndex(new THREE.BufferAttribute(artIndices, 1));
        wingArtGeo.computeBoundingBox();
        wingArtGeo.computeBoundingSphere();
        const wingArtMat = new THREE.MeshBasicMaterial({
          map: wingAtlas.tex,
          toneMapped: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        wingArtMesh = new THREE.Mesh(wingArtGeo, wingArtMat);
        wingArtMesh.userData.getArtworkForHit = (hit) => wing.artworks[Math.floor(hit.faceIndex / 2)] || null;
        wingGroup.add(wingArtMesh);
        clickableMeshes.push(wingArtMesh);
        for (let ai = artworkPlacements.length - artLen; ai < artworkPlacements.length; ai++) {
          artworkPlacements[ai].mesh = wingArtMesh;
        }
      }
    }

    if (!isMobile) {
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
  }

  if (isMobile) {
    if (rotundaSignEntries.length > 0) {
      rotundaGroup.add(mergeTexturedGeometries(rotundaSignEntries, sharedSignAtlasMat));
    }
    if (totalArtworks > 0) {
      globalPlaqueGeo.setAttribute('position', new THREE.BufferAttribute(globalPlaquePositions, 3));
      globalPlaqueGeo.setAttribute('normal', new THREE.BufferAttribute(globalPlaqueNormals, 3));
      globalPlaqueGeo.setAttribute('uv', new THREE.BufferAttribute(globalPlaqueUVs, 2));
      globalPlaqueGeo.setIndex(new THREE.BufferAttribute(globalPlaqueIndices, 1));
      globalPlaqueGeo.computeBoundingBox();
      globalPlaqueGeo.computeBoundingSphere();
      scene.add(new THREE.Mesh(globalPlaqueGeo, sharedPlaqueMat));
    }
    globalWashInst.instanceMatrix.needsUpdate = true;
    globalFrameInst.instanceMatrix.needsUpdate = true;
    globalPassepartoutInst.instanceMatrix.needsUpdate = true;
    globalWashInst.computeBoundingSphere();
    globalFrameInst.computeBoundingSphere();
    globalPassepartoutInst.computeBoundingSphere();
  }

  textureQueue.sort((a, b) => a.distSq - b.distSq);
  pumpTextureQueue();

  // Build global scene-root batched meshes (on mobile, merges all untextured Lambert geometry + shared Oak + Glass + Lenses)
  if (isMobile) {
    for (let i = 0; i < cofferMatrices.length; i++) {
      globalLambertEntries.push({ geometry: unitBoxGeo, matrix: cofferMatrices[i], color: 0x464e5e });
    }
    for (let i = 0; i < mullionMatrices.length; i++) {
      globalLambertEntries.push({ geometry: unitBoxGeo, matrix: mullionMatrices[i], color: 0x687082 });
    }
    for (let i = 0; i < baseboardMatrices.length; i++) {
      globalLambertEntries.push({ geometry: unitBoxGeo, matrix: baseboardMatrices[i], color: 0x303642 });
    }
    for (let i = 0; i < trackRailMatrices.length; i++) {
      globalLambertEntries.push({ geometry: unitBoxGeo, matrix: trackRailMatrices[i], color: 0x687082 });
    }
    for (let i = 0; i < islandCapMatrices.length; i++) {
      globalLambertEntries.push({ geometry: unitBoxGeo, matrix: islandCapMatrices[i], color: 0x644d39 });
    }

    if (benchPlacements.length > 0) {
      const bCount = benchPlacements.length;
      const seatInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.14, 0.86), benchLeatherMat, bCount);
      const benchFrameGeo = new THREE.BoxGeometry(2.36, 0.06, 0.9);
      const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.36, 10);
      const bObj = new THREE.Object3D();
      const lObj = new THREE.Object3D();
      const lLocal = new THREE.Vector3();
      const lQuat = new THREE.Quaternion();
      for (let i = 0; i < bCount; i++) {
        const bp = benchPlacements[i];
        bObj.position.set(bp.x, 0.47, bp.z);
        bObj.rotation.set(0, bp.ry, 0);
        bObj.scale.set(1, 1, 1);
        bObj.updateMatrix();
        seatInst.setMatrixAt(i, bObj.matrix);

        bObj.position.set(bp.x, 0.37, bp.z);
        bObj.updateMatrix();
        globalLambertEntries.push({ geometry: benchFrameGeo, matrix: bObj.matrix.clone(), color: 0x644d39 });

        lQuat.setFromAxisAngle(_yAxis, bp.ry);
        for (const lx of [-0.95, 0.95]) {
          for (const lz of [-0.3, 0.3]) {
            lLocal.set(lx, 0.18, lz).applyQuaternion(lQuat);
            lObj.position.set(bp.x + lLocal.x, 0.18, bp.z + lLocal.z);
            lObj.quaternion.copy(lQuat);
            lObj.scale.set(1, 1, 1);
            lObj.updateMatrix();
            globalLambertEntries.push({ geometry: legGeo, matrix: lObj.matrix.clone(), color: 0xe4bc72 });
          }
        }
      }
      seatInst.instanceMatrix.needsUpdate = true;
      seatInst.computeBoundingSphere();
      scene.add(seatInst);
      occluderMeshes.push(seatInst);
    }

    if (globalLambertEntries.length > 0) {
      scene.add(mergeUntexturedGeometriesToVertexColoredMesh(globalLambertEntries, mobileLambertMat));
    }
    if (globalGlassEntries.length > 0) {
      scene.add(mergeTexturedGeometries(globalGlassEntries, skylightGlassMat));
    }
    if (globalLensMatrices.length > 0) {
      const globalLensInst = new THREE.InstancedMesh(lensGeo, lensMat, globalLensMatrices.length);
      for (let i = 0; i < globalLensMatrices.length; i++) globalLensInst.setMatrixAt(i, globalLensMatrices[i]);
      globalLensInst.instanceMatrix.needsUpdate = true;
      globalLensInst.computeBoundingSphere();
      scene.add(globalLensInst);
    }
  } else {
    if (cofferMatrices.length > 0) {
      const cofferInst = new THREE.InstancedMesh(unitBoxGeo, cofferBeamMat, cofferMatrices.length);
      for (let i = 0; i < cofferMatrices.length; i++) cofferInst.setMatrixAt(i, cofferMatrices[i]);
      cofferInst.instanceMatrix.needsUpdate = true;
      cofferInst.computeBoundingSphere();
      scene.add(cofferInst);
    }
    if (mullionMatrices.length > 0) {
      const mullionInst = new THREE.InstancedMesh(unitBoxGeo, mullionMat, mullionMatrices.length);
      for (let i = 0; i < mullionMatrices.length; i++) mullionInst.setMatrixAt(i, mullionMatrices[i]);
      mullionInst.instanceMatrix.needsUpdate = true;
      mullionInst.computeBoundingSphere();
      scene.add(mullionInst);
    }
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
  }

  // Exact Frustum + Corrected One-Sided 2D Portal Culling
  const _projScreenMatrix = new THREE.Matrix4();
  const _frustum = new THREE.Frustum();
  const rotundaBox = new THREE.Box3(
    new THREE.Vector3(-15.5, -0.5, -15.5),
    new THREE.Vector3(15.5, 9.8, 15.5)
  );
  function updateVisibility(camera) {
    camera.updateMatrixWorld();
    _projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMatrix);

    const camPos = camera.position;
    let camWing = null;
    let dCam = 0;
    for (let i = 0; i < wingGroups.length; i++) {
      const w = wingGroups[i];
      const d = camPos.x * w.dirVec.x + camPos.z * w.dirVec.z;
      if (d > 14.8) {
        camWing = w;
        dCam = d;
        break;
      }
    }

    if (mobileRoomLight) {
      if (camWing) {
        const clampedD = THREE.MathUtils.clamp(dCam, 22, 58);
        mobileRoomLight.position.set(
          camWing.dirVec.x * clampedD,
          5.5,
          camWing.dirVec.z * clampedD
        );
      } else {
        mobileRoomLight.position.set(0, 7.6, 0);
      }
    }

    let rightCamX = 0;
    let rightCamZ = 0;
    let latCam = 0;
    if (camWing) {
      rightCamX = -camWing.dirVec.z;
      rightCamZ = camWing.dirVec.x;
      latCam = camPos.x * rightCamX + camPos.z * rightCamZ;
    }

    for (let i = 0; i < wingGroups.length; i++) {
      const wg = wingGroups[i];
      if (!_frustum.intersectsBox(wg.box)) {
        wg.group.visible = false;
        continue;
      }

      let vis = true;
      if (camWing && wg !== camWing) {
        const dotRight = wg.dirVec.x * rightCamX + wg.dirVec.z * rightCamZ;
        const s = dotRight > 0.5 ? 1 : dotRight < -0.5 ? -1 : 0;
        if (s !== 0) {
          const sLat = s * latCam;
          if (sLat >= 8.75) {
            vis = false;
          } else {
            const t = (13.5 - sLat) / (8.75 - sLat);
            const dHit = dCam + t * (13.5 - dCam);
            if (dHit < -8.75) {
              vis = false;
            }
          }
        }
      }
      wg.group.visible = vis;
    }

    rotundaGroup.visible = _frustum.intersectsBox(rotundaBox);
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
    wingGroups,
    rotundaGroup,
    updateSculpture,
    spaceEnv,
    updateVisibility,
    updateArtworkSpotlights,
    processTextureUploads,
    hasPendingTextures,
    getLoadedCount,
    warmup,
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
