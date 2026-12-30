import * as THREE from 'three';
import {
  createCoverTextures,
  createSpineTexture,
  createPageEdgeTexture,
  createPageTexture,
  getTotalSpreads,
} from './bookTexture.js';

/**
 * Builds a curved page geometry where the inner edge sits at x = 0 (spine)
 * and the outer edge extends to +width (if side === 1) or -width (if side === -1).
 */
function createCurvedPageGeometry(width, height, side = 1, segX = 24, segY = 8) {
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i); // -width/2 .. +width/2
    const t = (lx + width / 2) / width; // 0 .. 1 from left of plane to right
    const u = side === 1 ? t : 1 - t; // 0 at spine, 1 at outer edge

    // Shift so spine edge is at x = 0
    const x = side === 1 ? u * width : -u * width;

    // Gentle S-curve arch typical of an open book page
    const arch = Math.sin(u * Math.PI) * 0.16 - u * u * 0.04;
    pos.setX(i, x);
    pos.setZ(i, arch);
  }

  geo.computeVertexNormals();
  return geo;
}

export class FloatingBook {
  constructor() {
    this.root = new THREE.Group();
    this.bookGroup = new THREE.Group();
    this.root.add(this.bookGroup);

    // Dimensions
    this.coverW = 2.15;
    this.coverH = 2.95;
    this.coverThick = 0.075;
    this.pageW = 1.98;
    this.pageH = 2.76;
    this.blockThick = 0.24;

    // State (starts closed on load)
    this.isOpen = false;
    this.openProgress = 0; // 1 = open, 0 = closed
    this.targetOpen = 0;

    this.currentSpread = 0;
    this.totalSpreads = getTotalSpreads();

    // Page flip animation state
    this.isFlipping = false;
    this.flipProgress = 0;
    this.flipDirection = 1; // 1 = next, -1 = prev
    this.pendingSpread = 0;

    // Cache page textures
    this.pageTexCache = new Map();

    this._buildMaterials();
    this._buildBook();
    this._applySpreadTextures(this.currentSpread);
  }

  _getPageTex(spread, side) {
    const key = `${spread}_${side}`;
    if (!this.pageTexCache.has(key)) {
      this.pageTexCache.set(key, createPageTexture(spread, side));
    }
    return this.pageTexCache.get(key);
  }

  _buildMaterials() {
    const { frontColorTex, frontBumpTex, backColorTex, backBumpTex } = createCoverTextures();
    const spineTex = createSpineTexture();
    const edgeTex = createPageEdgeTexture();

    this.frontCoverMat = new THREE.MeshStandardMaterial({
      map: frontColorTex,
      bumpMap: frontBumpTex,
      bumpScale: 0.025,
      roughness: 0.52,
      metalness: 0.24,
    });

    this.backCoverMat = new THREE.MeshStandardMaterial({
      map: backColorTex,
      bumpMap: backBumpTex,
      bumpScale: 0.025,
      roughness: 0.52,
      metalness: 0.24,
    });

    this.leatherInnerMat = new THREE.MeshStandardMaterial({
      color: 0x24131d,
      roughness: 0.78,
      metalness: 0.08,
    });

    this.goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      roughness: 0.3,
      metalness: 0.85,
    });

    this.spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      roughness: 0.55,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });

    this.edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.85,
      metalness: 0.05,
    });

    this.leftPageMat = new THREE.MeshStandardMaterial({
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    this.rightPageMat = new THREE.MeshStandardMaterial({
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    this.flipFrontMat = new THREE.MeshStandardMaterial({
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    this.flipBackMat = new THREE.MeshStandardMaterial({
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.BackSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }

  _buildBook() {
    this.pivotGroup = new THREE.Group();
    this.bookGroup.add(this.pivotGroup);

    // Spine (radius matches closed cover outer width: 0.24 + coverThick = 0.315)
    const spineRadius = 0.315;
    const spineGeo = new THREE.CylinderGeometry(
      spineRadius,
      spineRadius,
      this.coverH,
      24,
      1,
      false,
      Math.PI * 0.5,
      Math.PI
    );
    this.spineMesh = new THREE.Mesh(spineGeo, this.spineMat);
    this.spineMesh.position.z = 0.01;
    this.spineMesh.scale.z = 0.65;
    this.spineMesh.castShadow = true;
    this.pivotGroup.add(this.spineMesh);

    // Left & Right Hinges (x interpolates from +/-0.24 when closed to +/-0.005 when open)
    this.leftHinge = new THREE.Group();
    this.leftHinge.position.set(-0.24, 0, 0);
    this.pivotGroup.add(this.leftHinge);

    this.rightHinge = new THREE.Group();
    this.rightHinge.position.set(0.24, 0, 0);
    this.pivotGroup.add(this.rightHinge);

    // Left Cover (Front Cover when closed)
    const coverGeo = new THREE.BoxGeometry(this.coverW, this.coverH, this.coverThick);
    const leftCoverMats = [
      this.goldTrimMat,
      this.goldTrimMat,
      this.goldTrimMat,
      this.goldTrimMat,
      this.leatherInnerMat,
      this.frontCoverMat,
    ];
    this.leftCover = new THREE.Mesh(coverGeo, leftCoverMats);
    this.leftCover.position.set(-this.coverW / 2, 0, -this.coverThick / 2);
    this.leftCover.castShadow = true;
    this.leftCover.receiveShadow = true;
    this.leftHinge.add(this.leftCover);

    // Right Cover (Back Cover when closed)
    const rightCoverMats = [
      this.goldTrimMat,
      this.goldTrimMat,
      this.goldTrimMat,
      this.goldTrimMat,
      this.leatherInnerMat,
      this.backCoverMat,
    ];
    this.rightCover = new THREE.Mesh(coverGeo, rightCoverMats);
    this.rightCover.position.set(this.coverW / 2, 0, -this.coverThick / 2);
    this.rightCover.castShadow = true;
    this.rightCover.receiveShadow = true;
    this.rightHinge.add(this.rightCover);

    // Left Page Block
    const blockGeo = new THREE.BoxGeometry(this.pageW, this.pageH, this.blockThick);
    this.leftBlock = new THREE.Mesh(blockGeo, this.edgeMat);
    this.leftBlock.position.set(-this.pageW / 2, 0, this.blockThick / 2);
    this.leftBlock.castShadow = true;
    this.leftBlock.receiveShadow = true;
    this.leftHinge.add(this.leftBlock);

    // Right Page Block
    this.rightBlock = new THREE.Mesh(blockGeo, this.edgeMat);
    this.rightBlock.position.set(this.pageW / 2, 0, this.blockThick / 2);
    this.rightBlock.castShadow = true;
    this.rightBlock.receiveShadow = true;
    this.rightHinge.add(this.rightBlock);

    // Curved Left & Right Top Pages
    const leftPageGeo = createCurvedPageGeometry(this.pageW, this.pageH, -1);
    this.leftPageMesh = new THREE.Mesh(leftPageGeo, this.leftPageMat);
    this.leftPageMesh.position.set(0, 0, this.blockThick + 0.006);
    this.leftPageMesh.receiveShadow = true;
    this.leftHinge.add(this.leftPageMesh);

    const rightPageGeo = createCurvedPageGeometry(this.pageW, this.pageH, 1);
    this.rightPageMesh = new THREE.Mesh(rightPageGeo, this.rightPageMat);
    this.rightPageMesh.position.set(0, 0, this.blockThick + 0.006);
    this.rightPageMesh.receiveShadow = true;
    this.rightHinge.add(this.rightPageMesh);

    // Animated two-sided flipping page with organic paper curl
    // Pivots around z = 0 (exact same hinge axis as leftHinge / rightHinge)
    this.flipHinge = new THREE.Group();
    this.flipHinge.position.set(0.005, 0, 0);
    this.flipHinge.visible = false;
    this.pivotGroup.add(this.flipHinge);

    this.flipLeafGroup = new THREE.Group();
    this.flipLeafGroup.position.z = this.blockThick + 0.01;
    this.flipHinge.add(this.flipLeafGroup);

    const flipGeoFront = new THREE.PlaneGeometry(this.pageW, this.pageH, 24, 10);
    const fPos = flipGeoFront.attributes.position;
    this.flipBaseU = new Float32Array(fPos.count);
    this.flipBaseV = new Float32Array(fPos.count);

    for (let i = 0; i < fPos.count; i++) {
      const shiftedX = fPos.getX(i) + this.pageW / 2;
      fPos.setX(i, shiftedX);
      this.flipBaseU[i] = shiftedX / this.pageW; // 0 at spine, 1 at outer edge
      this.flipBaseV[i] = fPos.getY(i) / (this.pageH / 2); // -1 bottom .. +1 top
    }
    flipGeoFront.computeVertexNormals();

    const flipGeoBack = flipGeoFront.clone();
    const bUv = flipGeoBack.attributes.uv;
    for (let i = 0; i < bUv.count; i++) {
      bUv.setX(i, 1 - bUv.getX(i));
    }

    this.flipFrontMesh = new THREE.Mesh(flipGeoFront, this.flipFrontMat);
    this.flipBackMesh = new THREE.Mesh(flipGeoBack, this.flipBackMat);
    this.flipBackMesh.position.z = -0.002;
    this.flipLeafGroup.add(this.flipFrontMesh);
    this.flipLeafGroup.add(this.flipBackMesh);

    // Crimson silk bookmark ribbon
    const ribbonGeo = new THREE.PlaneGeometry(0.11, 0.95, 2, 10);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0x8f1d2c,
      roughness: 0.6,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    this.ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    this.ribbon.position.set(0.12, -this.coverH / 2 - 0.32, 0.05);
    this.ribbonBasePositions = ribbonGeo.attributes.position.array.slice();
    this.pivotGroup.add(this.ribbon);

    // Start angled so the ornate front cover faces the viewer when closed
    this.pivotGroup.position.z = -1.05;
    this.bookGroup.rotation.x = -0.18;
    this.bookGroup.rotation.y = Math.PI * 0.44;
  }

  _applySpreadTextures(spread) {
    this.leftPageMat.map = this._getPageTex(spread, 'left');
    this.leftPageMat.needsUpdate = true;
    this.rightPageMat.map = this._getPageTex(spread, 'right');
    this.rightPageMat.needsUpdate = true;
  }

  /**
   * Pre-generates adjacent spread textures during idle time so page turns never hitch.
   */
  prewarmSpread(spread) {
    const idx = ((spread % this.totalSpreads) + this.totalSpreads) % this.totalSpreads;
    this._getPageTex(idx, 'left');
    this._getPageTex(idx, 'right');
  }

  toggleOpen() {
    this.isOpen = !this.isOpen;
    this.targetOpen = this.isOpen ? 1 : 0;
    return this.isOpen;
  }

  canTurnPrev() {
    const active = this.isFlipping ? this.pendingSpread : this.currentSpread;
    return active > 0;
  }

  canTurnNext() {
    const active = this.isFlipping ? this.pendingSpread : this.currentSpread;
    return active < this.totalSpreads - 1;
  }

  turnPage(direction) {
    if (!this.isOpen) {
      this.isOpen = true;
      this.targetOpen = 1;
      return false;
    }
    if (this.isFlipping) return false;

    const nextIndex = this.currentSpread + direction;
    if (nextIndex < 0 || nextIndex >= this.totalSpreads) {
      return false;
    }

    this.flipDirection = direction;
    this.pendingSpread = nextIndex;

    if (direction === 1) {
      // Turning Next: front of leaf = current right page, back of leaf = next left page
      this.flipFrontMat.map = this._getPageTex(this.currentSpread, 'right');
      this.flipBackMat.map = this._getPageTex(this.pendingSpread, 'left');
      this.rightPageMat.map = this._getPageTex(this.pendingSpread, 'right');
      this.rightPageMat.needsUpdate = true;
    } else {
      // Turning Prev: back of leaf = current left page, front of leaf = prev right page
      this.flipBackMat.map = this._getPageTex(this.currentSpread, 'left');
      this.flipFrontMat.map = this._getPageTex(this.pendingSpread, 'right');
      this.leftPageMat.map = this._getPageTex(this.pendingSpread, 'left');
      this.leftPageMat.needsUpdate = true;
    }
    this.flipFrontMat.needsUpdate = true;
    this.flipBackMat.needsUpdate = true;

    this.isFlipping = true;
    this.flipProgress = 0;
    this.flipHinge.visible = true;

    return true;
  }

  update(elapsed, delta, pointerX = 0, pointerY = 0) {
    // 1. Smoothly interpolate open/close state
    const openSpeed = 3.2;
    this.openProgress += (this.targetOpen - this.openProgress) * Math.min(1, delta * openSpeed);

    // When open (1): hinges angle back slightly (~16 deg = 0.28 rad)
    // When closed (0): hinges fold forward to +/- 88 deg (~1.54 rad) so covers meet
    const openAngle = 0.26;
    const closedAngle = Math.PI * 0.5;
    const hingeAngle = THREE.MathUtils.lerp(closedAngle, openAngle, this.openProgress);
    const hingeOffset = THREE.MathUtils.lerp(0.24, 0.005, this.openProgress);

    this.leftHinge.position.x = -hingeOffset;
    this.rightHinge.position.x = hingeOffset;
    this.leftHinge.rotation.y = hingeAngle;
    this.rightHinge.rotation.y = -hingeAngle;

    // Hide inner curved pages slightly when nearly closed to prevent z-fighting
    const pagesVisible = this.openProgress > 0.08;
    this.leftPageMesh.visible = pagesVisible;
    this.rightPageMesh.visible = pagesVisible;

    // 2. Organic two-sided paper-curl page flip animation
    if (this.isFlipping) {
      this.flipProgress += delta * 1.65;
      const t = Math.min(1, this.flipProgress);
      // Smooth ease-in-out cubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const p = this.flipDirection === 1 ? eased : 1 - eased;
      const angle = THREE.MathUtils.lerp(-hingeAngle, -Math.PI + hingeAngle, p);
      this.flipHinge.rotation.y = angle;

      // Align spine X smoothly from right (+hingeOffset) to left (-hingeOffset)
      this.flipHinge.position.x = THREE.MathUtils.lerp(hingeOffset, -hingeOffset, p);
      // Match exact page-block surface offset on right (+z) and left (-z after 180° turn)
      this.flipLeafGroup.position.z = (this.blockThick + 0.01) * Math.cos(p * Math.PI);
      const lift = Math.sin(p * Math.PI);

      // Deform both front & back geometries with realistic paper arch + corner-peel curl
      const fPos = this.flipFrontMesh.geometry.attributes.position;
      const bPos = this.flipBackMesh.geometry.attributes.position;
      const archSign = 1 - 2 * p; // +1 on right page, -1 on left page
      const curlDir = this.flipDirection === 1 ? -1 : 1;

      for (let i = 0; i < fPos.count; i++) {
        const u = this.flipBaseU[i];
        const v = this.flipBaseV[i];
        const restArch = (Math.sin(u * Math.PI) * 0.16 - u * u * 0.04) * archSign;
        // Outer edge lags and curls with subtle diagonal corner peel
        const dynamicCurl =
          lift * (Math.sin(u * Math.PI * 0.9) * 0.24 * curlDir + (1 - v) * u * 0.06 * curlDir);
        const z = restArch + dynamicCurl;
        fPos.setZ(i, z);
        bPos.setZ(i, z);
      }
      fPos.needsUpdate = true;
      bPos.needsUpdate = true;
      this.flipFrontMesh.geometry.computeVertexNormals();
      this.flipBackMesh.geometry.computeVertexNormals();

      if (t >= 1) {
        this.isFlipping = false;
        this.flipHinge.visible = false;
        this.currentSpread = this.pendingSpread;
        this._applySpreadTextures(this.currentSpread);
        this.prewarmSpread(this.currentSpread + 1);
        this.prewarmSpread(this.currentSpread - 1);
      }
    }

    // 3. Levitation bobbing & gentle organic sway
    const floatY = Math.sin(elapsed * 1.15) * 0.22 + Math.sin(elapsed * 0.53) * 0.07;
    this.root.position.y = floatY;

    // Keep the book centered around its visual midpoint whether closed or open
    this.pivotGroup.position.z = -1.05 * (1 - this.openProgress);

    // When closed, rotate so the front cover faces the viewer; when open, face the pages
    const baseTiltX = THREE.MathUtils.lerp(-0.18, -0.34, this.openProgress);
    const baseYaw = THREE.MathUtils.lerp(Math.PI * 0.44, 0, this.openProgress);

    const idleTiltX = baseTiltX + Math.sin(elapsed * 0.72) * 0.045;
    const idleTiltZ = Math.cos(elapsed * 0.61) * 0.04;
    const idleYaw = baseYaw + Math.sin(elapsed * 0.42) * 0.09;

    // Subtle pointer parallax
    this.bookGroup.rotation.x = THREE.MathUtils.lerp(
      this.bookGroup.rotation.x,
      idleTiltX + pointerY * 0.14,
      0.08
    );
    this.bookGroup.rotation.y = THREE.MathUtils.lerp(
      this.bookGroup.rotation.y,
      idleYaw + pointerX * 0.22,
      0.08
    );
    this.bookGroup.rotation.z = THREE.MathUtils.lerp(
      this.bookGroup.rotation.z,
      idleTiltZ - pointerX * 0.06,
      0.08
    );

    // 4. Bookmark ribbon gentle wave
    const rPos = this.ribbon.geometry.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const bx = this.ribbonBasePositions[i * 3];
      const by = this.ribbonBasePositions[i * 3 + 1];
      const distFromTop = Math.max(0, 0.475 - by);
      const wave = Math.sin(elapsed * 2.1 - distFromTop * 4.5) * 0.06 * distFromTop;
      rPos.setX(i, bx + wave * 0.4);
      rPos.setZ(i, wave);
    }
    rPos.needsUpdate = true;
  }
}
