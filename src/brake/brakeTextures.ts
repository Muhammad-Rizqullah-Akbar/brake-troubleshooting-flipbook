import * as THREE from 'three';

export interface BrakeTexturePack {
  tireTreadMap: THREE.CanvasTexture;
  tireTreadBump: THREE.CanvasTexture;
  tireTreadRough: THREE.CanvasTexture;
  tireSidewallMap: THREE.CanvasTexture;
  tireSidewallBump: THREE.CanvasTexture;
  rotorFaceMap: THREE.CanvasTexture;
  rotorFaceBump: THREE.CanvasTexture;
  castMetalBump: THREE.CanvasTexture;
  frictionPadMap: THREE.CanvasTexture;
  frictionPadBump: THREE.CanvasTexture;
  knurledBump: THREE.CanvasTexture;
  rubberRibBump: THREE.CanvasTexture;
}

let cachedPack: BrakeTexturePack | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  {
    srgb = false,
    repeatX = 1,
    repeatY = 1,
    anisotropy = 8,
  }: { srgb?: boolean; repeatX?: number; repeatY?: number; anisotropy?: number } = {},
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random noise for repeatable micro-textures
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates realistic passenger-car asymmetric/directional tire tread maps:
 * - 4 deep circumferential water-evacuation channels
 * - Angled shoulder lugs + staggered center ribs
 * - Micro zigzag wet-grip sipes & tread wear indicator bars
 */
function buildTireTreadTextures() {
  const W = 512;
  const H = 512;
  const [albedoC, aCtx] = makeCanvas(W, H);
  const [bumpC, bCtx] = makeCanvas(W, H);
  const [roughC, rCtx] = makeCanvas(W, H);

  // Base tread crown (raised rubber blocks)
  aCtx.fillStyle = '#1f2328';
  aCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#e5e5e5';
  bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#c4c4c4'; // ~0.77 roughness on block crowns
  rCtx.fillRect(0, 0, W, H);

  // Subtle rubber vulcanized grain across entire canvas
  for (let i = 0; i < 4800; i++) {
    const gx = Math.floor(hash2(i, 1.3) * W);
    const gy = Math.floor(hash2(i, 7.9) * H);
    const sz = 1 + Math.floor(hash2(i, 3.1) * 2.2);
    const v = hash2(i, 5.7);
    aCtx.fillStyle = v > 0.5 ? 'rgba(54,60,68,0.22)' : 'rgba(10,12,14,0.28)';
    aCtx.fillRect(gx, gy, sz, sz);
    bCtx.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(155,155,155,0.14)';
    bCtx.fillRect(gx, gy, sz, sz);
  }

  // Helper to carve grooves simultaneously on Albedo, Bump, and Roughness
  // Note: U (X-axis) = along width across tire crown; V (Y-axis) = around circumference
  const carveStroke = (
    drawPath: (ctx: CanvasRenderingContext2D) => void,
    width: number,
    depth: 'deep' | 'med' | 'sipe',
  ) => {
    const aCol = depth === 'deep' ? '#0b0d0f' : depth === 'med' ? '#121518' : '#16191d';
    const bCol = depth === 'deep' ? '#0a0a0a' : depth === 'med' ? '#383838' : '#7a7a7a';
    const rCol = depth === 'deep' ? '#f5f5f5' : depth === 'med' ? '#e2e2e2' : '#d6d6d6';

    // Soft bevel rim on bump for deep/medium grooves
    if (depth !== 'sipe') {
      bCtx.save();
      bCtx.strokeStyle = depth === 'deep' ? '#888888' : '#a8a8a8';
      bCtx.lineWidth = width + 5;
      bCtx.lineCap = 'round';
      bCtx.lineJoin = 'round';
      bCtx.beginPath();
      drawPath(bCtx);
      bCtx.stroke();
      bCtx.restore();
    }

    const pairs: Array<[CanvasRenderingContext2D, string]> = [
      [aCtx, aCol],
      [bCtx, bCol],
      [rCtx, rCol],
    ];
    for (const [ctx, col] of pairs) {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      drawPath(ctx);
      ctx.stroke();
      ctx.restore();
    }
  };

  // 4 circumferential main rain grooves (vertical bands along Y)
  const mainGroovesX = [116, 206, 306, 396];
  for (const gx of mainGroovesX) {
    carveStroke(
      (ctx) => {
        ctx.moveTo(gx, -8);
        ctx.lineTo(gx, H + 8);
      },
      20,
      'deep',
    );
  }

  // Subtle tread wear indicator bars (TWI) bridging deep grooves
  bCtx.fillStyle = '#5a5a5a';
  aCtx.fillStyle = '#181b1f';
  for (const gx of mainGroovesX) {
    bCtx.fillRect(gx - 9, 240, 18, 12);
    aCtx.fillRect(gx - 9, 240, 18, 12);
  }

  // Tileable angled lateral tread grooves along Y (8 pitches per 512px tile -> wraps seamlessly)
  const pitches = 8;
  const stepY = H / pitches;

  for (let p = -1; p <= pitches + 1; p++) {
    const y0 = p * stepY;

    // Left outer shoulder blocks (x: 0 -> 114), sweeping aggressively inward
    carveStroke(
      (ctx) => {
        ctx.moveTo(0, y0);
        ctx.lineTo(62, y0 + 14);
        ctx.lineTo(116, y0 + 26);
      },
      11,
      'deep',
    );
    // Secondary shoulder notch & micro sipe
    carveStroke(
      (ctx) => {
        ctx.moveTo(14, y0 + stepY * 0.5);
        ctx.lineTo(96, y0 + stepY * 0.5 + 18);
      },
      3.2,
      'sipe',
    );

    // Right outer shoulder blocks (x: 512 -> 396), symmetric directional sweep
    carveStroke(
      (ctx) => {
        ctx.moveTo(W, y0 + stepY * 0.35);
        ctx.lineTo(W - 62, y0 + stepY * 0.35 + 14);
        ctx.lineTo(396, y0 + stepY * 0.35 + 26);
      },
      11,
      'deep',
    );
    carveStroke(
      (ctx) => {
        ctx.moveTo(W - 14, y0 + stepY * 0.85);
        ctx.lineTo(W - 96, y0 + stepY * 0.85 + 18);
      },
      3.2,
      'sipe',
    );

    // Inner-left intermediate rib (x: 116 -> 206): angled chevron cuts + zigzag sipe
    carveStroke(
      (ctx) => {
        ctx.moveTo(116, y0 + 22);
        ctx.lineTo(164, y0 + 10);
        ctx.lineTo(206, y0 + 28);
      },
      9,
      'med',
    );
    carveStroke(
      (ctx) => {
        ctx.moveTo(128, y0 + stepY * 0.62);
        ctx.lineTo(154, y0 + stepY * 0.56);
        ctx.lineTo(176, y0 + stepY * 0.66);
        ctx.lineTo(196, y0 + stepY * 0.6);
      },
      2.6,
      'sipe',
    );

    // Center stability rib (x: 206 -> 306): staggered alternating diagonal notches + fine center groove
    carveStroke(
      (ctx) => {
        ctx.moveTo(206, y0 + 12);
        ctx.lineTo(256, y0 + 34);
      },
      7.5,
      'med',
    );
    carveStroke(
      (ctx) => {
        ctx.moveTo(306, y0 + stepY * 0.52);
        ctx.lineTo(256, y0 + stepY * 0.52 + 22);
      },
      7.5,
      'med',
    );

    // Inner-right intermediate rib (x: 306 -> 396)
    carveStroke(
      (ctx) => {
        ctx.moveTo(396, y0 + stepY * 0.32);
        ctx.lineTo(348, y0 + stepY * 0.32 - 12);
        ctx.lineTo(306, y0 + stepY * 0.32 + 6);
      },
      9,
      'med',
    );
    carveStroke(
      (ctx) => {
        ctx.moveTo(384, y0 + stepY * 0.8);
        ctx.lineTo(358, y0 + stepY * 0.74);
        ctx.lineTo(336, y0 + stepY * 0.84);
        ctx.lineTo(316, y0 + stepY * 0.78);
      },
      2.6,
      'sipe',
    );
  }

  // Fine continuous center tracking micro-groove
  carveStroke(
    (ctx) => {
      ctx.moveTo(256, 0);
      ctx.lineTo(256, H);
    },
    4,
    'med',
  );

  // Subtle shoulder edge shading in albedo so shoulders feel subtly darker/rounded
  const edgeGrad = aCtx.createLinearGradient(0, 0, W, 0);
  edgeGrad.addColorStop(0, 'rgba(8,10,12,0.42)');
  edgeGrad.addColorStop(0.12, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(0.88, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(1, 'rgba(8,10,12,0.42)');
  aCtx.fillStyle = edgeGrad;
  aCtx.fillRect(0, 0, W, H);

  return {
    tireTreadMap: finalizeTex(albedoC, { srgb: true, repeatX: 1, repeatY: 7 }),
    tireTreadBump: finalizeTex(bumpC, { srgb: false, repeatX: 1, repeatY: 7 }),
    tireTreadRough: finalizeTex(roughC, { srgb: false, repeatX: 1, repeatY: 7 }),
  };
}

/**
 * Generates realistic passenger-car tire sidewall maps (radial disk texture):
 * - Molded concentric bead guard ribs
 * - Scalloped shoulder buttress traction blocks around outer rim
 * - Crisp generic OEM technical markings (215/50 R17 95V RADIAL TUBELESS — ZERO commercial brand logos)
 */
function buildTireSidewallTextures() {
  const S = 1024;
  const cx = S / 2;
  const cy = S / 2;
  const [albedoC, aCtx] = makeCanvas(S, S);
  const [bumpC, bCtx] = makeCanvas(S, S);

  // Smooth satin vulcanized rubber base
  aCtx.fillStyle = '#1d2126';
  aCtx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, S, S);

  // Radial tonal contour shading (slightly lighter on bulging mid-sidewall crown)
  const radGrad = aCtx.createRadialGradient(cx, cy, S * 0.3, cx, cy, S * 0.5);
  radGrad.addColorStop(0, '#14171a');
  radGrad.addColorStop(0.32, '#22262c');
  radGrad.addColorStop(0.68, '#262b31');
  radGrad.addColorStop(0.92, '#181b1f');
  radGrad.addColorStop(1, '#111417');
  aCtx.fillStyle = radGrad;
  aCtx.fillRect(0, 0, S, S);

  // Micro rubber grain
  for (let i = 0; i < 6000; i++) {
    const gx = Math.floor(hash2(i, 2.1) * S);
    const gy = Math.floor(hash2(i, 9.4) * S);
    const v = hash2(i, 4.3);
    aCtx.fillStyle = v > 0.5 ? 'rgba(65,72,82,0.13)' : 'rgba(8,10,12,0.16)';
    aCtx.fillRect(gx, gy, 2, 2);
  }

  // Concentric molded sidewall design rings
  const ringRadii = [
    { r: S * 0.345, w: 6, raise: true },
    { r: S * 0.365, w: 3, raise: false },
    { r: S * 0.438, w: 4, raise: true },
    { r: S * 0.456, w: 5, raise: false },
  ];
  for (const ring of ringRadii) {
    aCtx.strokeStyle = ring.raise ? 'rgba(54,60,68,0.55)' : 'rgba(9,11,13,0.65)';
    aCtx.lineWidth = ring.w;
    aCtx.beginPath();
    aCtx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    aCtx.stroke();

    bCtx.strokeStyle = ring.raise ? '#cfcfcf' : '#3a3a3a';
    bCtx.lineWidth = ring.w + 1;
    bCtx.beginPath();
    bCtx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Fine radial velvet-textured sidewall serration ring (like real modern Michelin/OEM tires)
  for (let i = 0; i < 240; i++) {
    const ang = (i / 240) * Math.PI * 2;
    const r0 = S * 0.442;
    const r1 = S * 0.454;
    bCtx.strokeStyle = i % 2 === 0 ? '#a8a8a8' : '#5e5e5e';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    bCtx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    bCtx.stroke();
  }

  // Scalloped shoulder buttress blocks along outer edge (r: 0.462 -> 0.498)
  const buttressCount = 52;
  for (let i = 0; i < buttressCount; i++) {
    const ang = (i / buttressCount) * Math.PI * 2;
    const span = (Math.PI * 2) / buttressCount;
    for (const [ctx, col] of [
      [aCtx, '#282d34'],
      [bCtx, '#d8d8d8'],
    ] as Array<[CanvasRenderingContext2D, string]>) {
      ctx.save();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, S * 0.498, ang + span * 0.14, ang + span * 0.78);
      ctx.arc(cx, cy, S * 0.464, ang + span * 0.72, ang + span * 0.2, true);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Raised circular molded technical markings (strictly generic automotive spec, zero brand names)
  const drawArcText = (
    text: string,
    radius: number,
    startAngle: number,
    fontSpec: string,
    charStepRad: number,
  ) => {
    for (const [ctx, fill] of [
      [aCtx, 'rgba(66,73,82,0.82)'],
      [bCtx, '#ededed'],
    ] as Array<[CanvasRenderingContext2D, string]>) {
      ctx.save();
      ctx.font = fontSpec;
      ctx.fillStyle = fill;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < text.length; i++) {
        const a = startAngle + i * charStepRad;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillText(text[i]!, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
  };

  drawArcText('215/50 R17  95V', S * 0.402, -Math.PI * 0.68, '700 26px sans-serif', 0.049);
  drawArcText('RADIAL  TUBELESS', S * 0.402, Math.PI * 0.18, '700 22px sans-serif', 0.044);
  drawArcText('STEEL BELTED  OUTSIDE', S * 0.402, Math.PI * 0.85, '600 17px sans-serif', 0.036);
  drawArcText('DOT  TREADWEAR 420  TRACTION A', S * 0.378, -Math.PI * 0.22, '600 13px sans-serif', 0.029);

  return {
    tireSidewallMap: finalizeTex(albedoC, { srgb: true, repeatX: 1, repeatY: 1 }),
    tireSidewallBump: finalizeTex(bumpC, { srgb: false, repeatX: 1, repeatY: 1 }),
  };
}

/**
 * Generates radial lathe-turned brushed steel texture for brake disc friction faces.
 */
function buildRotorFaceTextures() {
  const S = 512;
  const cx = S / 2;
  const cy = S / 2;
  const [albedoC, aCtx] = makeCanvas(S, S);
  const [bumpC, bCtx] = makeCanvas(S, S);

  aCtx.fillStyle = '#c9d1d9';
  aCtx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, S, S);

  // Concentric pad-swept machining rings
  for (let r = 80; r < 254; r += 1.4) {
    const n = hash2(r * 1.7, 3.3);
    const lum = Math.round(182 + n * 48);
    aCtx.strokeStyle = `rgb(${lum},${lum + 4},${lum + 8})`;
    aCtx.lineWidth = 1.4;
    aCtx.beginPath();
    aCtx.arc(cx, cy, r, 0, Math.PI * 2);
    aCtx.stroke();

    const bLum = Math.round(92 + n * 76);
    bCtx.strokeStyle = `rgb(${bLum},${bLum},${bLum})`;
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Darker brushed outer rim & inner rust-preventive groove band
  aCtx.strokeStyle = 'rgba(55,62,70,0.45)';
  aCtx.lineWidth = 10;
  aCtx.beginPath();
  aCtx.arc(cx, cy, 250, 0, Math.PI * 2);
  aCtx.stroke();

  aCtx.strokeStyle = 'rgba(65,72,80,0.52)';
  aCtx.lineWidth = 12;
  aCtx.beginPath();
  aCtx.arc(cx, cy, 134, 0, Math.PI * 2);
  aCtx.stroke();

  return {
    rotorFaceMap: finalizeTex(albedoC, { srgb: true, repeatX: 1, repeatY: 1 }),
    rotorFaceBump: finalizeTex(bumpC, { srgb: false, repeatX: 1, repeatY: 1 }),
  };
}

/**
 * Generates sand-cast iron/aluminum pebble bump map for calipers, master cylinder, drums, brackets.
 */
function buildCastMetalBump() {
  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 6500; i++) {
    const x = Math.floor(hash2(i, 1.1) * S);
    const y = Math.floor(hash2(i, 6.4) * S);
    const r = 0.8 + hash2(i, 8.2) * 2.2;
    const l = Math.floor(85 + hash2(i, 3.7) * 90);
    ctx.fillStyle = `rgb(${l},${l},${l})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTex(c, { srgb: false, repeatX: 3, repeatY: 3 });
}

/**
 * Generates semi-metallic dark brake pad / shoe lining texture flecked with tiny copper & steel fibers.
 */
function buildFrictionPadTextures() {
  const S = 256;
  const [albedoC, aCtx] = makeCanvas(S, S);
  const [bumpC, bCtx] = makeCanvas(S, S);

  aCtx.fillStyle = '#2b2d31';
  aCtx.fillRect(0, 0, S, S);
  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 3800; i++) {
    const x = Math.floor(hash2(i, 2.7) * S);
    const y = Math.floor(hash2(i, 5.1) * S);
    const kind = hash2(i, 9.2);
    if (kind > 0.93) {
      // Tiny copper/brass friction fleck
      aCtx.fillStyle = '#9a7446';
      aCtx.fillRect(x, y, 2, 1.5);
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(x, y, 2, 1.5);
    } else if (kind > 0.84) {
      // Steel wool micro fleck
      aCtx.fillStyle = '#6c747e';
      aCtx.fillRect(x, y, 2.2, 1.2);
      bCtx.fillStyle = '#b4b4b4';
      bCtx.fillRect(x, y, 2.2, 1.2);
    } else {
      const l = Math.floor(28 + kind * 26);
      aCtx.fillStyle = `rgb(${l},${l + 1},${l + 3})`;
      aCtx.fillRect(x, y, 2, 2);
      const bl = Math.floor(75 + kind * 70);
      bCtx.fillStyle = `rgb(${bl},${bl},${bl})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  return {
    frictionPadMap: finalizeTex(albedoC, { srgb: true, repeatX: 2, repeatY: 2 }),
    frictionPadBump: finalizeTex(bumpC, { srgb: false, repeatX: 2, repeatY: 2 }),
  };
}

/**
 * Generates diamond-knurled bump map for chassis dyno steel rollers.
 */
function buildKnurledBump() {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#555555';
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#dcdcdc';
  ctx.lineWidth = 3;
  for (let i = -S; i < S * 2; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + S, S);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + S, 0);
    ctx.lineTo(i, S);
    ctx.stroke();
  }
  return finalizeTex(c, { srgb: false, repeatX: 4, repeatY: 2 });
}

/**
 * Generates horizontal anti-slip rubber rib bump for pedal pads & hose texture.
 */
function buildRubberRibBump() {
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = '#303030';
  ctx.fillRect(0, 0, S, S);
  for (let y = 6; y < S; y += 16) {
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, y, S, 7);
    ctx.fillStyle = '#999999';
    ctx.fillRect(0, y + 7, S, 2);
  }
  return finalizeTex(c, { srgb: false, repeatX: 1, repeatY: 2 });
}

export function getBrakeTextures(): BrakeTexturePack {
  if (cachedPack) return cachedPack;
  const tread = buildTireTreadTextures();
  const sidewall = buildTireSidewallTextures();
  const rotor = buildRotorFaceTextures();
  const pad = buildFrictionPadTextures();
  cachedPack = {
    ...tread,
    ...sidewall,
    ...rotor,
    castMetalBump: buildCastMetalBump(),
    ...pad,
    knurledBump: buildKnurledBump(),
    rubberRibBump: buildRubberRibBump(),
  };
  return cachedPack;
}

/**
 * Creates a genuine 3D helical coiled spring TubeGeometry between two points (with hooked end legs).
 */
export function createHelixSpringGeometry(
  length: number,
  coilRadius: number,
  wireRadius: number,
  turns: number,
  hookLen = 0.08,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const halfBody = Math.max(0.05, length * 0.5 - hookLen);

  // Left hook leg
  pts.push(new THREE.Vector3(-length * 0.5, 0, 0));
  pts.push(new THREE.Vector3(-halfBody - hookLen * 0.3, coilRadius * 0.35, 0));

  // Helical coils along X axis
  const samples = Math.max(48, Math.round(turns * 14));
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = -halfBody + t * halfBody * 2;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(x, Math.cos(ang) * coilRadius, Math.sin(ang) * coilRadius));
  }

  // Right hook leg
  pts.push(new THREE.Vector3(halfBody + hookLen * 0.3, coilRadius * 0.35, 0));
  pts.push(new THREE.Vector3(length * 0.5, 0, 0));

  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, samples + 12, wireRadius, 8, false);
}

/**
 * Creates a realistic curved arc brake pad / shoe lining ExtrudeGeometry around the Z axis.
 */
export function createArcPlateGeometry(
  innerR: number,
  outerR: number,
  startAng: number,
  endAng: number,
  depth: number,
  bevelSize = 0.012,
  segments = 24,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i <= segments; i++) {
    const a = startAng + (i / segments) * (endAng - startAng);
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segments; i >= 0; i--) {
    const a = startAng + (i / segments) * (endAng - startAng);
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelSize > 0,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: segments,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Creates a realistic accordion rubber dust boot (for caliper guide pins, wheel cylinder, booster pushrod).
 */
export function createAccordionBootGeometry(
  length: number,
  rInner: number,
  rOuter: number,
  ribs = 4,
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const totalSteps = ribs * 4 + 2;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const y = (t - 0.5) * length;
    let r = rInner;
    if (i > 0 && i < totalSteps) {
      const wave = 0.5 - 0.5 * Math.cos(((i - 1) / (totalSteps - 2)) * ribs * Math.PI * 2);
      r = rInner + (rOuter - rInner) * wave;
    }
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 20);
}
