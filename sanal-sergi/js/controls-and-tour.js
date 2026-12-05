import * as THREE from 'three';
import { resolvePlayerCollision } from './museum-builder.js';

/**
 * Biresku Sanal Sergi — Dual-Mode Controls, Collision, Minimap & Guided Tour
 */
export class MuseumController {
  constructor({
    camera,
    domElement,
    museumData,
    exhibitionData,
    minimapCanvas,
    hoverBadgeEl,
    tourBannerEl,
    onOpenArtwork,
    onLocationChange,
    onTourStateChange,
    onPointerLockChange,
  }) {
    this.camera = camera;
    this.domElement = domElement;
    this.museumData = museumData;
    this.exhibitionData = exhibitionData;
    this.minimapCanvas = minimapCanvas;
    this.minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
    this.hoverBadgeEl = hoverBadgeEl;
    this.tourBannerEl = tourBannerEl;
    this.onOpenArtwork = onOpenArtwork;
    this.onLocationChange = onLocationChange;
    this.onTourStateChange = onTourStateChange;
    this.onPointerLockChange = onPointerLockChange;

    this.eyeHeight = 1.72;
    this.walkSpeed = 6.2;
    this.keys = new Set();
    this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(0, 0);

    // Drag & PointerLock state
    this.isPointerLocked = false;
    this.isDragging = false;
    this.activeLookPointerId = null;
    this.activeLookPointerType = 'mouse';
    this.dragDistance = 0;
    this.lastDragDistance = 0;
    this.lastPointer = { x: 0, y: 0 };
    this.hoveredArtwork = null;

    // Pre-allocated scratch vectors (zero per-frame GC)
    this._fwd = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
    this._move = new THREE.Vector3();
    this._minimapDir = new THREE.Vector3();

    // Cached static minimap layer + dirty state
    this._minimapStaticCanvas = null;
    this._lastMinimapPx = NaN;
    this._lastMinimapPz = NaN;
    this._lastMinimapAngle = NaN;

    // Smooth Glide / Teleport state
    this.glideActive = false;
    this.glideStartPos = new THREE.Vector3();
    this.glideTargetPos = new THREE.Vector3();
    this.glideStartQuat = new THREE.Quaternion();
    this.glideTargetQuat = new THREE.Quaternion();
    this.glideProgress = 0;
    this.glideDuration = 0.85;

    // Guided Tour state
    this.tourActive = false;
    this.tourIndex = 0;
    this.tourPauseTimer = 0;
    this.tourHoldSeconds = 4.5;

    // Floor teleport ring
    this.teleportRing = this._createTeleportRing();

    this.wingsById = new Map((exhibitionData?.wings || []).map((w) => [w.id, w]));
    this._padResetCallbacks = [];
    this.lastWingName = '';
    this._bindEvents();
  }

  releaseAllInputs() {
    this.keys.clear();
    this.glideActive = false;
    this.isDragging = false;
    this.activeLookPointerId = null;
    this.dragDistance = 0;
    for (const resetPad of this._padResetCallbacks) {
      resetPad();
    }
  }

  _createTeleportRing() {
    const geo = new THREE.RingGeometry(0.32, 0.42, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xc09a58,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.03;
    return mesh;
  }

  attachToScene(scene) {
    scene.add(this.teleportRing);
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (document.querySelector('dialog[open]')) return;
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' ||
          e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        if (this.tourActive) this.stopTour();
        this.glideActive = false;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === this.domElement;
      if (this.onPointerLockChange) this.onPointerLockChange(this.isPointerLocked);
    });

    this.domElement.addEventListener('pointerdown', (e) => {
      if (this.isPointerLocked) {
        // Click while in PointerLock inspects centered artwork
        this._inspectCenterOrPointer(0, 0);
        return;
      }
      if (this.activeLookPointerId !== null && this.activeLookPointerId !== e.pointerId) {
        this.lastDragDistance = 999;
        return;
      }
      this.isDragging = true;
      this.activeLookPointerId = e.pointerId;
      this.activeLookPointerType = e.pointerType || 'mouse';
      this.dragDistance = 0;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (document.querySelector('dialog[open]')) return;
      if (this.isPointerLocked) {
        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= e.movementX * 0.0022;
        this.euler.x -= e.movementY * 0.0022;
        this.euler.x = THREE.MathUtils.clamp(this.euler.x, -Math.PI / 2.4, Math.PI / 2.4);
        this.camera.quaternion.setFromEuler(this.euler);
        this._updateHover(0, 0);
        return;
      }

      if (this.isDragging) {
        if (e.pointerId !== this.activeLookPointerId) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.dragDistance += Math.hypot(dx, dy);
        this.lastPointer = { x: e.clientX, y: e.clientY };

        if (this.dragDistance > 4) {
          this.glideActive = false;
          if (this.tourActive) this.stopTour();
        }

        const isTouch = this.activeLookPointerType === 'touch';
        const sensX = isTouch ? 0.0046 : 0.0032;
        const sensY = isTouch ? 0.0040 : 0.0028;

        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y += dx * sensX;
        this.euler.x += dy * sensY;
        this.euler.x = THREE.MathUtils.clamp(this.euler.x, -Math.PI / 2.4, Math.PI / 2.4);
        this.camera.quaternion.setFromEuler(this.euler);
      } else if (e.pointerType !== 'touch') {
        const rect = this.domElement.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this._updateHover(nx, ny);
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging || e.pointerId !== this.activeLookPointerId) return;
      this.isDragging = false;
      this.activeLookPointerId = null;
      this.lastDragDistance = this.dragDistance;
    });

    window.addEventListener('pointercancel', (e) => {
      if (e.pointerId !== this.activeLookPointerId) return;
      this.isDragging = false;
      this.activeLookPointerId = null;
    });

    window.addEventListener('blur', () => {
      this.releaseAllInputs();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.releaseAllInputs();
      }
    });

    this.domElement.addEventListener('click', (e) => {
      if (this.isPointerLocked) return;
      if (this.lastDragDistance >= 6) return;
      const rect = this.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this._handleCanvasClick(nx, ny);
    });

    // Minimap click-to-teleport
    if (this.minimapCanvas) {
      this.minimapCanvas.addEventListener('click', (e) => {
        const rect = this.minimapCanvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) / rect.width;
        const my = (e.clientY - rect.top) / rect.height;
        const worldRange = 152; // -76 to +76
        const wx = (mx - 0.5) * worldRange;
        const wz = (my - 0.5) * worldRange;
        const target = new THREE.Vector3(wx, this.eyeHeight, wz);
        resolvePlayerCollision(target, this.museumData.colliders);
        this.stopTour();
        this.glideTo(target, null, 0.75);
      });
    }

    // Mobile touch walk pad buttons
    document.querySelectorAll('.mobile-pad .pad-btn[data-key]').forEach((btn) => {
      const code = btn.dataset.key;
      let padPointerId = null;
      const resetPad = () => {
        const pid = padPointerId;
        padPointerId = null;
        this.keys.delete(code);
        btn.classList.remove('pressed');
        if (pid !== null && btn.hasPointerCapture?.(pid)) {
          try { btn.releasePointerCapture(pid); } catch {}
        }
      };
      this._padResetCallbacks.push(resetPad);
      const press = (e) => {
        e.preventDefault();
        if (padPointerId !== null) return;
        padPointerId = e.pointerId;
        if (btn.setPointerCapture) {
          try { btn.setPointerCapture(e.pointerId); } catch {}
        }
        this.glideActive = false;
        if (this.tourActive) this.stopTour();
        this.keys.add(code);
        btn.classList.add('pressed');
      };
      const release = (e) => {
        if (e && e.pointerId !== undefined && e.pointerId !== padPointerId) return;
        resetPad();
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
    });
  }

  requestPointerLock() {
    if (this.domElement.requestPointerLock) {
      try {
        const res = this.domElement.requestPointerLock();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch {
        // Ignore pointer lock rejection
      }
    }
  }

  exitPointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  _resolveHitArtwork(hit) {
    if (!hit || !hit.object || !hit.object.userData) return null;
    const ud = hit.object.userData;
    return (typeof ud.getArtworkForHit === 'function' ? ud.getArtworkForHit(hit) : ud.artwork) || null;
  }

  _updateHover(nx, ny) {
    this.pointerNDC.set(nx, ny);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.museumData.clickableMeshes, false);
    const art = hits.length > 0 && hits[0].distance < 22 ? this._resolveHitArtwork(hits[0]) : null;

    if (art) {
      this.hoveredArtwork = art;
      this.domElement.style.cursor = 'pointer';
      if (this.hoverBadgeEl) {
        const label = art.title ? `${art.title} — ${art.artistName}` : `${art.artistName} · Seçki #${art.orderInArtist}`;
        this.hoverBadgeEl.textContent = `${label} (İncelemek için tıklayın)`;
        this.hoverBadgeEl.classList.add('visible');
      }
    } else {
      this.hoveredArtwork = null;
      this.domElement.style.cursor = this.isDragging ? 'grabbing' : 'grab';
      if (this.hoverBadgeEl) {
        this.hoverBadgeEl.classList.remove('visible');
      }
    }
  }

  _inspectCenterOrPointer(nx, ny) {
    this.pointerNDC.set(nx, ny);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.museumData.clickableMeshes, false);
    if (hits.length > 0 && hits[0].distance < 22) {
      const art = this._resolveHitArtwork(hits[0]);
      if (!art) return false;
      this.exitPointerLock();
      this.onOpenArtwork(art);
      return true;
    }
    return false;
  }

  _handleCanvasClick(nx, ny) {
    if (this._inspectCenterOrPointer(nx, ny)) return;

    // Raycast against floor + occluders so clicking a wall/island doesn't teleport behind it
    this.pointerNDC.set(nx, ny);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const targets = this.museumData.occluderMeshes
      ? [...this.museumData.floorMeshes, ...this.museumData.occluderMeshes]
      : this.museumData.floorMeshes;
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0 && hits[0].distance < 48 && this.museumData.floorMeshes.includes(hits[0].object)) {
      this.stopTour();
      const pt = hits[0].point.clone();
      pt.y = this.eyeHeight;
      resolvePlayerCollision(pt, this.museumData.colliders);

      this.teleportRing.position.set(pt.x, 0.04, pt.z);
      this.teleportRing.material.opacity = 0.85;
      this.glideTo(pt, null, 0.75);
    }
  }

  glideTo(targetPos, lookAtPos = null, duration = 0.85) {
    this.glideStartPos.copy(this.camera.position);
    this.glideTargetPos.copy(targetPos);
    this.glideStartQuat.copy(this.camera.quaternion);

    if (lookAtPos) {
      const dummyCam = this.camera.clone();
      dummyCam.position.copy(targetPos);
      dummyCam.lookAt(lookAtPos);
      this.glideTargetQuat.copy(dummyCam.quaternion);
    } else {
      this.glideTargetQuat.copy(this.camera.quaternion);
    }

    this.glideProgress = 0;
    this.glideDuration = Math.max(0.25, duration);
    this.glideActive = true;
  }

  teleportToRotunda() {
    this.stopTour();
    this.glideTo(new THREE.Vector3(0, this.eyeHeight, 7.5), new THREE.Vector3(0, 2.0, 0), 0.9);
  }

  teleportToWing(wingId) {
    this.stopTour();
    const wing = this.wingsById.get(wingId);
    if (!wing) return;
    const fwd = new THREE.Vector3(wing.direction.x, 0, wing.direction.z);
    const pos = fwd.clone().multiplyScalar(15.5);
    pos.y = this.eyeHeight;
    const look = fwd.clone().multiplyScalar(32);
    look.y = 2.1;
    this.glideTo(pos, look, 0.95);
  }

  teleportToArtist(artistId) {
    this.stopTour();
    const placement = this.museumData.artworkPlacements.find((p) => p.artwork.artistId === artistId);
    if (!placement) return;
    this.glideTo(placement.viewPos, placement.lookPos, 1.0);
  }

  teleportToArtwork(artworkIndex) {
    const placement = this.museumData.artworkPlacements.find((p) => p.artwork.index === artworkIndex);
    if (!placement) return;
    this.glideTo(placement.viewPos, placement.lookPos, 1.0);
  }

  // --- Guided Auto-Tour ---
  startTour(startIndex = null) {
    if (startIndex !== null) this.tourIndex = startIndex;
    this.tourActive = true;
    this.tourPauseTimer = 0;
    this._goToCurrentTourStop();
    if (this.onTourStateChange) this.onTourStateChange(true, this.tourIndex);
  }

  stopTour() {
    if (!this.tourActive) return;
    this.tourActive = false;
    if (this.tourBannerEl) this.tourBannerEl.classList.remove('visible');
    if (this.onTourStateChange) this.onTourStateChange(false, this.tourIndex);
  }

  toggleTour() {
    if (this.tourActive) this.stopTour();
    else this.startTour();
  }

  nextTourStop() {
    this.tourIndex = (this.tourIndex + 1) % this.museumData.artworkPlacements.length;
    this.tourPauseTimer = 0;
    this._goToCurrentTourStop();
  }

  prevTourStop() {
    const len = this.museumData.artworkPlacements.length;
    this.tourIndex = (this.tourIndex - 1 + len) % len;
    this.tourPauseTimer = 0;
    this._goToCurrentTourStop();
  }

  _goToCurrentTourStop() {
    const placement = this.museumData.artworkPlacements[this.tourIndex];
    if (!placement) return;
    const dist = this.camera.position.distanceTo(placement.viewPos);
    const dur = THREE.MathUtils.clamp(dist / 9.0, 0.85, 2.4);
    this.glideTo(placement.viewPos, placement.lookPos, dur);

    if (this.tourBannerEl) {
      const a = placement.artwork;
      const titlePart = a.title ? ` — ${a.title}` : '';
      this.tourBannerEl.innerHTML = `
        <span class="tour-step">${this.tourIndex + 1} / ${this.museumData.artworkPlacements.length}</span>
        <strong>${a.artistName}${titlePart}</strong>
        <span class="tour-wing">${a.wingName}</span>
      `;
      this.tourBannerEl.classList.add('visible');
    }
    if (this.onTourStateChange) this.onTourStateChange(true, this.tourIndex);
  }

  update(dt) {
    // Fade teleport ring
    if (this.teleportRing.material.opacity > 0) {
      this.teleportRing.material.opacity = Math.max(0, this.teleportRing.material.opacity - dt * 1.4);
    }

    // Smooth Glide
    if (this.glideActive) {
      this.glideProgress += dt / this.glideDuration;
      const t = Math.min(1, this.glideProgress);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      this.camera.position.lerpVectors(this.glideStartPos, this.glideTargetPos, ease);
      this.camera.quaternion.slerpQuaternions(this.glideStartQuat, this.glideTargetQuat, ease);

      if (t >= 1) {
        this.glideActive = false;
      }
    } else if (this.tourActive) {
      this.tourPauseTimer += dt;
      if (this.tourPauseTimer >= this.tourHoldSeconds) {
        this.nextTourStop();
      }
    } else {
      // WASD / Arrow Key Walk
      const forward = this._fwd;
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();

      const right = this._right.crossVectors(forward, this._up).normalize();
      const move = this._move.set(0, 0, 0);

      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
      if (this.keys.has('KeyD')) move.add(right);
      if (this.keys.has('KeyA')) move.sub(right);

      if (this.keys.has('ArrowLeft')) {
        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y += dt * 1.8;
        this.camera.quaternion.setFromEuler(this.euler);
      }
      if (this.keys.has('ArrowRight')) {
        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= dt * 1.8;
        this.camera.quaternion.setFromEuler(this.euler);
      }

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(this.walkSpeed * dt);
        this.camera.position.add(move);
        this.camera.position.y = this.eyeHeight;
        resolvePlayerCollision(this.camera.position, this.museumData.colliders);
      }
    }

    this._updateWingIndicator();
    this._drawMinimap();
  }

  _updateWingIndicator() {
    const { x, z } = this.camera.position;
    let wingId = null;
    if (z < -14) wingId = 'north';
    else if (z > 14) wingId = 'south';
    else if (x > 14) wingId = 'east';
    else if (x < -14) wingId = 'west';

    let current = 'Merkez Rotunda';
    if (wingId) {
      const wing = this.wingsById.get(wingId);
      current = wing ? (wing.subtitle ? `${wing.name} · ${wing.subtitle}` : wing.name) : wingId;
    }

    if (current !== this.lastWingName) {
      this.lastWingName = current;
      if (this.onLocationChange) this.onLocationChange(current);
    }
  }

  _buildStaticMinimap() {
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    const staticCanvas = document.createElement('canvas');
    staticCanvas.width = w;
    staticCanvas.height = h;
    const ctx = staticCanvas.getContext('2d');
    const scale = w / 152; // -76 to +76 meters
    const toX = (wx) => w / 2 + wx * scale;
    const toY = (wz) => h / 2 + wz * scale;

    ctx.fillStyle = 'rgba(16, 18, 24, 0.94)';
    ctx.fillRect(0, 0, w, h);

    // Draw Walkable Museum Footprint
    ctx.fillStyle = '#242834';
    ctx.strokeStyle = 'rgba(212, 175, 99, 0.55)';
    ctx.lineWidth = 1.2;

    // Rotunda
    ctx.fillRect(toX(-14), toY(-14), 28 * scale, 28 * scale);
    ctx.strokeRect(toX(-14), toY(-14), 28 * scale, 28 * scale);

    // 4 Wings
    const wingRects = [
      [-8, -68, 16, 54], // North
      [-8, 14, 16, 54],  // South
      [14, -8, 54, 16],  // East
      [-68, -8, 54, 16], // West
    ];
    for (const [rx, rz, rw, rh] of wingRects) {
      ctx.fillRect(toX(rx), toY(rz), rw * scale, rh * scale);
      ctx.strokeRect(toX(rx), toY(rz), rw * scale, rh * scale);
    }

    // Center Monument
    ctx.fillStyle = '#c09a58';
    ctx.beginPath();
    ctx.arc(toX(0), toY(0), 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();

    // 100 Artwork Dots
    ctx.fillStyle = '#d4af63';
    for (const p of this.museumData.artworkPlacements) {
      ctx.fillRect(toX(p.position.x) - 1.3, toY(p.position.z) - 1.3, 2.6, 2.6);
    }

    this._minimapStaticCanvas = staticCanvas;
  }

  _drawMinimap() {
    if (!this.minimapCtx || !this.minimapCanvas) return;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    if (!this._minimapStaticCanvas) {
      this._buildStaticMinimap();
    }

    const scale = w / 152;
    const px = w / 2 + this.camera.position.x * scale;
    const pz = h / 2 + this.camera.position.z * scale;
    this.camera.getWorldDirection(this._minimapDir);
    const angle = Math.atan2(this._minimapDir.z, this._minimapDir.x);

    // Skip 2D canvas redraw when camera hasn't moved or rotated meaningfully
    if (
      Math.abs(px - this._lastMinimapPx) < 0.15 &&
      Math.abs(pz - this._lastMinimapPz) < 0.15 &&
      Math.abs(angle - this._lastMinimapAngle) < 0.02
    ) {
      return;
    }
    this._lastMinimapPx = px;
    this._lastMinimapPz = pz;
    this._lastMinimapAngle = angle;

    const ctx = this.minimapCtx;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this._minimapStaticCanvas, 0, 0);

    // Player Position + FOV Cone
    ctx.fillStyle = 'rgba(212, 175, 99, 0.28)';
    ctx.beginPath();
    ctx.moveTo(px, pz);
    ctx.arc(px, pz, 14, angle - 0.5, angle + 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f2efe9';
    ctx.strokeStyle = '#d4af63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, pz, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
