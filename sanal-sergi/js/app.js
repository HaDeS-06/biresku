import * as THREE from 'three';
import { loadCuratedExhibitionData } from './artwork-loader.js';
import { buildMuseum } from './museum-builder.js';
import { MuseumController } from './controls-and-tour.js';
import { ClassicalMusicPlayer } from './classical-music.js';

const canvas = document.getElementById('museum-canvas');
const loaderOverlay = document.getElementById('loading-overlay');
const loaderBar = document.getElementById('loading-bar-fill');
const loaderStatus = document.getElementById('loading-status');
const locationBadge = document.getElementById('location-badge');
const hoverBadge = document.getElementById('hover-badge');
const tourBanner = document.getElementById('tour-banner');
const minimapCanvas = document.getElementById('minimap-canvas');

const btnWalkMode = document.getElementById('btn-walk-mode');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnTourToggle = document.getElementById('btn-tour-toggle');
const btnTourPrev = document.getElementById('btn-tour-prev');
const btnTourNext = document.getElementById('btn-tour-next');
const btnDrawerToggle = document.getElementById('btn-drawer-toggle');
const btnDrawerClose = document.getElementById('btn-drawer-close');
const navDrawer = document.getElementById('nav-drawer');
const drawerWingList = document.getElementById('drawer-wing-list');
const drawerArtistList = document.getElementById('drawer-artist-list');
const btnRotunda = document.getElementById('btn-rotunda');

// Modal elements
const artworkModal = document.getElementById('artwork-modal');
const modalImg = document.getElementById('modal-artwork-img');
const modalImgWrap = document.getElementById('modal-img-wrap');
const modalSpinner = document.getElementById('modal-hd-spinner');
const modalTitle = document.getElementById('modal-artwork-title');
const modalArtistName = document.getElementById('modal-artist-name');
const modalDiscipline = document.getElementById('modal-artist-discipline');
const modalPeriod = document.getElementById('modal-artist-period');
const modalQuote = document.getElementById('modal-artist-quote');
const modalBio = document.getElementById('modal-artist-bio');
const modalProfileLink = document.getElementById('modal-profile-link');
const modalWingTag = document.getElementById('modal-wing-tag');
const modalCounter = document.getElementById('modal-counter');
const modalBtnPrev = document.getElementById('modal-prev');
const modalBtnNext = document.getElementById('modal-next');
const modalBtnZoom = document.getElementById('modal-zoom');
const modalBtnTeleport = document.getElementById('modal-teleport');

let exhibitionData;
let controller;
let currentModalArtworkIndex = 0;
let syncRendererSize = () => {};
let fullscreenTransitionPending = false;

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function isNativeFullscreenSupported() {
  const el = document.documentElement;
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen) &&
    document.fullscreenEnabled !== false &&
    document.webkitFullscreenEnabled !== false;
}

function syncFullscreenState() {
  const nativeActive = getFullscreenElement() !== null;
  if (nativeActive) {
    document.body.classList.remove('pseudo-fullscreen');
  }
  const active = nativeActive || document.body.classList.contains('pseudo-fullscreen');
  if (btnFullscreen) {
    btnFullscreen.classList.toggle('active', active);
    btnFullscreen.setAttribute('aria-pressed', active ? 'true' : 'false');
    const label = active ? 'Tam ekrandan çık' : 'Tam ekran';
    btnFullscreen.setAttribute('aria-label', label);
    btnFullscreen.title = label;
  }
  syncRendererSize();
  requestAnimationFrame(syncRendererSize);
}

async function toggleFullscreen() {
  if (fullscreenTransitionPending) return;
  fullscreenTransitionPending = true;
  try {
    if (getFullscreenElement() !== null) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      } catch {
        // Ignore exit errors and fall through to clear pseudo state
      }
      document.body.classList.remove('pseudo-fullscreen');
    } else if (isNativeFullscreenSupported()) {
      try {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          try {
            await el.requestFullscreen({ navigationUI: 'hide' });
          } catch {
            await el.requestFullscreen();
          }
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
        document.body.classList.remove('pseudo-fullscreen');
      } catch {
        if (getFullscreenElement() === null) {
          document.body.classList.toggle('pseudo-fullscreen');
        } else {
          document.body.classList.remove('pseudo-fullscreen');
        }
      }
    } else if (getFullscreenElement() === null) {
      document.body.classList.toggle('pseudo-fullscreen');
    }
  } finally {
    fullscreenTransitionPending = false;
    syncFullscreenState();
  }
}

async function init() {
  exhibitionData = await loadCuratedExhibitionData();

  const loadingSub = document.getElementById('loading-sub');
  if (loadingSub) {
    loadingSub.textContent = `${exhibitionData.artists.length} Sanatçı · ${exhibitionData.totalCount} Seçkin Eser · ${exhibitionData.wings.length} Sergi Kanadı`;
  }
  const drawerWingsTitle = document.getElementById('drawer-wings-title');
  if (drawerWingsTitle) {
    drawerWingsTitle.textContent = `Sergi Kanatları (${exhibitionData.totalCount} Eser)`;
  }
  const drawerArtistsTitle = document.getElementById('drawer-artists-title');
  if (drawerArtistsTitle) {
    drawerArtistsTitle.textContent = `Sanatçılar (${exhibitionData.artists.length})`;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02040a);
  scene.fog = new THREE.FogExp2(0x0b0c12, 0.0024);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.5, 240);
  camera.position.set(0, 1.72, 9.5);
  camera.lookAt(0, 2.2, 0);

  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    window.matchMedia('(max-width: 820px)').matches ||
    window.matchMedia('(pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  syncRendererSize = () => {
    const width = Math.max(1, Math.floor(document.documentElement.clientWidth || window.innerWidth));
    const height = Math.max(1, Math.floor(document.documentElement.clientHeight || window.innerHeight));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const mobileDpr = Math.min(Math.max(1, Math.round(window.devicePixelRatio || 1)), 2);
    renderer.setPixelRatio(isMobile ? mobileDpr : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    if (document.hidden || artworkModal.open || (isMobile && navDrawer.classList.contains('open') && width <= 420)) {
      renderer.render(scene, camera);
    }
  };
  syncRendererSize();

  // Lightweight procedural environment map on desktop (skipped on mobile for 60fps fill-rate)
  if (!isMobile) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x1a1c24);
    const envTop = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff0d4, side: THREE.DoubleSide })
    );
    envTop.position.set(0, 6, 0);
    envTop.rotation.x = Math.PI / 2;
    envScene.add(envTop);
    const envFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshBasicMaterial({ color: 0xd8cbb4, side: THREE.DoubleSide })
    );
    envFloor.position.set(0, -6, 0);
    envFloor.rotation.x = Math.PI / 2;
    envScene.add(envFloor);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  }

  let museumData;
  let didWarmup = false;
  const runTextureWarmup = () => {
    if (didWarmup || !museumData) return;
    didWarmup = true;
    if (typeof museumData.warmup === 'function') {
      museumData.warmup(renderer);
      return;
    }
    if (typeof museumData.processTextureUploads === 'function') {
      let guard = 0;
      while ((museumData.hasPendingTextures?.() ?? false) && guard++ < 32) {
        museumData.processTextureUploads(4, renderer);
      }
    }
  };

  museumData = buildMuseum(
    scene,
    exhibitionData,
    (loaded, total) => {
      const pct = total > 0 ? Math.round((loaded / total) * 100) : 100;
      if (loaderBar) loaderBar.style.width = `${pct}%`;
      if (loaderStatus) loaderStatus.textContent = `${loaded} / ${total} eser yükleniyor…`;
      if (loaded >= total) {
        runTextureWarmup();
        if (loaderOverlay) {
          setTimeout(() => {
            runTextureWarmup();
            loaderOverlay.classList.add('hidden');
          }, 260);
        }
      }
    },
    { maxAnisotropy: renderer.capabilities.getMaxAnisotropy(), maxTextureSize: renderer.capabilities.maxTextureSize, isMobile }
  );

  // Fallback dismiss loader after 3.5s even if a texture is slow
  setTimeout(() => {
    if (loaderOverlay && !loaderOverlay.classList.contains('hidden')) {
      runTextureWarmup();
      loaderOverlay.classList.add('hidden');
    }
  }, 3500);

  controller = new MuseumController({
    camera,
    domElement: canvas,
    museumData,
    exhibitionData,
    minimapCanvas,
    hoverBadgeEl: hoverBadge,
    tourBannerEl: tourBanner,
    onOpenArtwork: (art) => openArtworkModal(art.index),
    onLocationChange: (loc) => {
      if (locationBadge) locationBadge.textContent = loc;
    },
    onTourStateChange: (active) => {
      btnTourToggle.classList.toggle('active', active);
      btnTourToggle.innerHTML = active
        ? '<span class="icon">❚❚</span> Turu Duraklat'
        : '<span class="icon">▶</span> Rehberli Tur';
      btnTourPrev.hidden = !active;
      btnTourNext.hidden = !active;
    },
    onPointerLockChange: (locked) => {
      btnWalkMode.classList.toggle('active', locked);
      btnWalkMode.textContent = locked ? 'Serbest Yürüyüş (ESC: Çık)' : 'Serbest Yürüyüş';
    },
  });
  controller.attachToScene(scene);

  populateNavigationDrawer();
  bindUIEvents();
  syncFullscreenState();

  window.addEventListener('resize', syncRendererSize);
  window.visualViewport?.addEventListener('resize', syncRendererSize);
  document.addEventListener('fullscreenchange', syncFullscreenState);
  document.addEventListener('webkitfullscreenchange', syncFullscreenState);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncRendererSize).observe(document.documentElement);
  }

  window.__bireskuGallery = {
    isMobile,
    scene,
    camera,
    renderer,
    controller,
    museumData,
    exhibitionData,
    getStats() {
      const wingsVisible = {};
      if (Array.isArray(museumData.wingGroups)) {
        for (const wg of museumData.wingGroups) {
          wingsVisible[wg.id] = Boolean(wg.group?.visible);
        }
      }
      return {
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        textures: renderer.info.memory.textures,
        geometries: renderer.info.memory.geometries,
        loaded: museumData.getLoadedCount ? museumData.getLoadedCount() : null,
        wingsVisible,
        rotundaVisible: Boolean(museumData.rotundaGroup?.visible),
      };
    },
  };

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;
    if (museumData.processTextureUploads && (museumData.hasPendingTextures?.() ?? true)) {
      museumData.processTextureUploads(isMobile ? 1 : 2, renderer);
    }
    if (document.hidden || artworkModal.open || (isMobile && navDrawer.classList.contains('open') && window.innerWidth <= 420)) {
      return;
    }
    if (museumData.updateSculpture) {
      museumData.updateSculpture(dt, elapsed);
    }
    if (museumData.spaceEnv?.updateSpace) {
      museumData.spaceEnv.updateSpace(dt, elapsed);
    }
    controller.update(dt);
    camera.updateMatrixWorld();
    if (museumData.updateVisibility) {
      museumData.updateVisibility(camera);
    }
    if (museumData.updateArtworkSpotlights) {
      museumData.updateArtworkSpotlights(camera);
    }
    renderer.render(scene, camera);
  }
  animate();
}

function setDrawerOpen(open) {
  const next = Boolean(open);
  if (next) {
    controller?.releaseAllInputs();
  }
  navDrawer.classList.toggle('open', next);
}

function populateNavigationDrawer() {
  if (drawerWingList) {
    drawerWingList.innerHTML = '';
    for (const wing of exhibitionData.wings) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'drawer-wing-btn';
      btn.innerHTML = `
        <span class="wing-title">${wing.name}</span>
        <span class="wing-sub">${wing.subtitle} · ${wing.artworks.length} Eser</span>
      `;
      btn.addEventListener('click', () => {
        controller.teleportToWing(wing.id);
        setDrawerOpen(false);
      });
      drawerWingList.appendChild(btn);
    }
  }

  if (drawerArtistList) {
    drawerArtistList.innerHTML = '';
    for (const artist of exhibitionData.artists) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'drawer-artist-btn';
      btn.innerHTML = `
        <img src="${artist.coverImage}" alt="${artist.name}" decoding="async" width="40" height="40">
        <div class="artist-meta">
          <span class="artist-name">${artist.name}</span>
          <span class="artist-wing">${artist.wingName} · ${artist.artworkCount} Eser</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        controller.teleportToArtist(artist.id);
        setDrawerOpen(false);
      });
      drawerArtistList.appendChild(btn);
    }
  }
}

function openArtworkModal(index) {
  const artwork = exhibitionData.artworks[index];
  if (!artwork) return;
  controller?.releaseAllInputs();
  currentModalArtworkIndex = index;

  // Reset zoom
  modalImgWrap.classList.remove('zoomed');
  modalBtnZoom.textContent = 'Yakınlaştır';

  // Progressive image: show 800px thumb immediately, then load full-res original
  modalImg.src = artwork.thumbUrl;
  modalImg.alt = artwork.title ? `${artwork.title} — ${artwork.artistName}` : `${artwork.artistName} eseri`;
  modalSpinner.hidden = false;

  const fullLoader = new Image();
  fullLoader.onload = () => {
    if (currentModalArtworkIndex === index) {
      modalImg.src = artwork.fullUrl;
      modalSpinner.hidden = true;
    }
  };
  fullLoader.onerror = () => {
    modalSpinner.hidden = true;
  };
  fullLoader.src = artwork.fullUrl;

  // pure-gallery-card: başlık yoksa başlık alanı gizlenir
  if (artwork.title) {
    modalTitle.textContent = artwork.title;
    modalTitle.hidden = false;
  } else {
    modalTitle.textContent = '';
    modalTitle.hidden = true;
  }

  modalArtistName.textContent = artwork.artistName;
  modalDiscipline.textContent = artwork.artistDiscipline;
  modalPeriod.textContent = artwork.artistPeriod || 'Çağdaş';
  modalQuote.textContent = artwork.artistQuote ? `“${artwork.artistQuote}”` : '';
  modalQuote.hidden = !artwork.artistQuote;
  modalBio.textContent = artwork.artistShortBio || '';
  modalWingTag.textContent = `${artwork.wingName} · Seçki #${artwork.orderInArtist}/${artwork.totalForArtist}`;
  modalCounter.textContent = `${index + 1} / ${exhibitionData.totalCount}`;
  if (artwork.profileUrl) {
    modalProfileLink.href = artwork.profileUrl;
    modalProfileLink.hidden = false;
  } else {
    modalProfileLink.hidden = true;
  }

  if (!artworkModal.open) {
    artworkModal.showModal();
  }
}

function bindUIEvents() {
  btnFullscreen?.addEventListener('click', toggleFullscreen);

  btnWalkMode.addEventListener('click', () => {
    if (controller.isPointerLocked) controller.exitPointerLock();
    else controller.requestPointerLock();
  });

  btnTourToggle.addEventListener('click', () => controller.toggleTour());
  btnTourPrev.addEventListener('click', () => controller.prevTourStop());
  btnTourNext.addEventListener('click', () => controller.nextTourStop());

  btnRotunda.addEventListener('click', () => {
    controller.teleportToRotunda();
    setDrawerOpen(false);
  });

  btnDrawerToggle.addEventListener('click', () => {
    setDrawerOpen(!navDrawer.classList.contains('open'));
  });

  btnDrawerClose.addEventListener('click', () => {
    setDrawerOpen(false);
  });

  modalBtnPrev.addEventListener('click', () => {
    const nextIdx = (currentModalArtworkIndex - 1 + exhibitionData.totalCount) % exhibitionData.totalCount;
    openArtworkModal(nextIdx);
  });

  modalBtnNext.addEventListener('click', () => {
    const nextIdx = (currentModalArtworkIndex + 1) % exhibitionData.totalCount;
    openArtworkModal(nextIdx);
  });

  modalBtnZoom.addEventListener('click', () => {
    const zoomed = modalImgWrap.classList.toggle('zoomed');
    modalBtnZoom.textContent = zoomed ? 'Uzaklaştır' : 'Yakınlaştır';
  });

  modalImgWrap.addEventListener('click', () => {
    const zoomed = modalImgWrap.classList.toggle('zoomed');
    modalBtnZoom.textContent = zoomed ? 'Uzaklaştır' : 'Yakınlaştır';
  });

  // Touch swipe left/right inside modal to switch artworks on phones
  let modalSwipeStartX = 0;
  let modalSwipeStartY = 0;
  modalImgWrap.addEventListener('touchstart', (e) => {
    if (modalImgWrap.classList.contains('zoomed') || e.touches.length !== 1) return;
    modalSwipeStartX = e.touches[0].clientX;
    modalSwipeStartY = e.touches[0].clientY;
  }, { passive: true });
  modalImgWrap.addEventListener('touchend', (e) => {
    if (modalImgWrap.classList.contains('zoomed') || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - modalSwipeStartX;
    const dy = e.changedTouches[0].clientY - modalSwipeStartY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) modalBtnNext.click();
      else modalBtnPrev.click();
    }
  }, { passive: true });

  modalBtnTeleport.addEventListener('click', () => {
    artworkModal.close();
    controller.teleportToArtwork(currentModalArtworkIndex);
  });

  // Keyboard navigation inside modal
  artworkModal.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      modalBtnNext.click();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      modalBtnPrev.click();
    }
  });

  // Fallback light-dismiss for browsers without closedBy (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    artworkModal.addEventListener('click', (e) => {
      const r = artworkModal.getBoundingClientRect();
      const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (outside) artworkModal.close();
    });
  }

  initMusicPlayer();
}

function initMusicPlayer() {
  const btnPrev = document.getElementById('music-prev');
  const btnToggle = document.getElementById('music-toggle');
  const btnNext = document.getElementById('music-next');
  const trackSelect = document.getElementById('music-track-select');
  const volumeSlider = document.getElementById('music-volume');
  if (!btnToggle || !trackSelect || !volumeSlider) return;

  const player = new ClassicalMusicPlayer({
    initialVolume: Number(volumeSlider.value) / 100,
    onStateChange: ({ isPlaying, trackIndex }) => {
      btnToggle.textContent = isPlaying ? '❚❚' : '▶';
      btnToggle.classList.toggle('active', isPlaying);
      trackSelect.value = String(trackIndex);
    },
  });

  player.tracks.forEach((tr, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${tr.title} (${tr.instrument})`;
    trackSelect.appendChild(opt);
  });

  btnToggle.addEventListener('click', () => player.toggle());
  btnPrev?.addEventListener('click', () => {
    player.prevTrack();
    if (!player.isPlaying) player.play();
  });
  btnNext?.addEventListener('click', () => {
    player.nextTrack();
    if (!player.isPlaying) player.play();
  });
  trackSelect.addEventListener('change', () => {
    player.setTrack(Number(trackSelect.value));
    if (!player.isPlaying) player.play();
  });
  volumeSlider.addEventListener('input', () => {
    player.setVolume(Number(volumeSlider.value) / 100);
  });

  // Start gentle ambient classical music on first user interaction inside the gallery
  let userDismissed = false;
  btnToggle.addEventListener('click', () => {
    userDismissed = true;
  }, { once: true });

  const startOnInteract = () => {
    if (!userDismissed && !player.isPlaying) {
      player.play().catch(() => {});
    }
    window.removeEventListener('pointerdown', startOnInteract);
    window.removeEventListener('keydown', startOnInteract);
  };
  window.addEventListener('pointerdown', startOnInteract, { once: true });
  window.addEventListener('keydown', startOnInteract, { once: true });
}

init();
