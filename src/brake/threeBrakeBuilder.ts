import * as THREE from 'three';
import type {
  CaliperVariant,
  DiscRotorVariant,
  DrumTypeVariant,
  HydraulicFaultVariant,
  RigKind,
} from './rigsData';
import {
  createAccordionBootGeometry,
  createArcPlateGeometry,
  createHelixSpringGeometry,
  getBrakeTextures,
  type BrakeTexturePack,
} from './brakeTextures';

export interface RigSimState {
  kind: RigKind;
  selectedPart: string;
  hoveredPart: string | null;
  pedal: number; // 0..1
  explode: number; // 0..1
  wheelAngle: number; // radians
  tempC: number; // 40..360
  discVariant: DiscRotorVariant;
  caliperVariant: CaliperVariant;
  drumVariant: DrumTypeVariant;
  dragFaultActive: boolean;
  hydraulicVariant: HydraulicFaultVariant;
  airBubbles: number; // 0..4
  clampPct: number;
  showWheel?: boolean;
}

export interface BuiltRigScene {
  root: THREE.Group;
  partAnchors: Record<
    string,
    {
      center: THREE.Vector3;
      distance: number;
      azDeg: number;
      polarDeg: number;
    }
  >;
  defaultCamera: {
    distance: number;
    azDeg: number;
    polarDeg: number;
    target: THREE.Vector3;
  };
  update: (state: RigSimState, elapsed: number) => void;
  setHighlight: (selectedPart: string, hoveredPart: string | null) => void;
  dispose: () => void;
}

// Authentic automotive engineering PBR color palette
const AUTO = {
  benchTop: 0xe6ece9,
  benchEdge: 0x333c46,
  benchTick: 0x94a3b8,
  knuckleIron: 0x3b424b,
  rubberTire: 0x202429,
  rubberDark: 0x1a1d22,
  rubberBoot: 0x1d2026,
  alloyGunmetal: 0x363e48,
  alloyMachined: 0xe6ecf2,
  alloyCap: 0x20252c,
  rotorSteel: 0xd2dae1,
  castIron: 0x454c54,
  castIronLight: 0x5c646e,
  castAluminum: 0xc0c9d2,
  galvSteel: 0x9ca6b0,
  chromeSteel: 0xe9eef3,
  brass: 0xc99a44,
  copperWasher: 0xb86d3b,
  caliperRed: 0xb91c1c,
  caliperCast: 0xaab4be,
  boosterBlack: 0x1e232a,
  padBacking: 0x252d36,
  padFriction: 0x34373c,
  springCopper: 0xa63f2e,
  springSteel: 0x627385,
  polyTank: 0xf1f5f3,
  dotFluid: 0xd99b26,
  dotLeak: 0xb92b1a,
  glassClear: 0xe2f1f8,
  valveWhite: 0xe5e7eb,
};

interface HighlightEntry {
  partId: string;
  mat: THREE.MeshStandardMaterial;
  baseEmissive: number;
  baseEmissiveIntensity: number;
  isDarkSurface: boolean;
}

/**
 * Builds a photorealistic 215/50 R17 passenger car tire + dual-tone 5-twin-spoke machined alloy wheel
 * paired with twin diamond-knurled steel chassis dynamometer rollers.
 */
function buildRealCarWheelAssembly(
  parent: THREE.Object3D,
  tex: BrakeTexturePack,
  disposables: Array<{ dispose(): void }>,
  {
    axis,
    centerY,
    hubOffset,
    tireRadius = 1.44,
    tireHalfWidth = 0.45,
    rimRadius = 0.96,
    rimBarrelInner = 0.9,
  }: {
    axis: 'x' | 'z';
    centerY: number;
    hubOffset: number;
    tireRadius?: number;
    tireHalfWidth?: number;
    rimRadius?: number;
    rimBarrelInner?: number;
  },
) {
  const wheelGroup = new THREE.Group();
  const wheelSpin = new THREE.Group();
  wheelGroup.add(wheelSpin);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Orient wheel coaxial group so local +Y is outboard axle direction
  const orient = new THREE.Group();
  if (axis === 'x') {
    orient.rotation.z = -Math.PI / 2;
  } else {
    orient.rotation.x = Math.PI / 2;
  }
  wheelSpin.add(orient);

  const treadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.tireTreadMap,
      bumpMap: tex.tireTreadBump,
      bumpScale: 0.056,
      roughnessMap: tex.tireTreadRough,
      roughness: 0.95,
      metalness: 0.03,
    }),
  );
  const sidewallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.tireSidewallMap,
      bumpMap: tex.tireSidewallBump,
      bumpScale: 0.028,
      roughness: 0.8,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
  );
  const shoulderRubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: AUTO.rubberTire,
      bumpMap: tex.castMetalBump,
      bumpScale: 0.008,
      roughness: 0.84,
      metalness: 0.03,
    }),
  );
  const alloyGunmetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: AUTO.alloyGunmetal,
      roughness: 0.27,
      metalness: 0.85,
    }),
  );
  const alloyMachinedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: AUTO.alloyMachined,
      roughness: 0.13,
      metalness: 0.95,
    }),
  );
  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: AUTO.chromeSteel,
      roughness: 0.11,
      metalness: 0.96,
    }),
  );
  const centerCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: AUTO.alloyCap,
      roughness: 0.34,
      metalness: 0.56,
    }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: AUTO.brass,
      roughness: 0.24,
      metalness: 0.9,
    }),
  );

  // ---------------------------------------------------------------------------
  // 1. SLEEK PASSENGER-CAR TIRE TREAD CROWN WITH 4 PHYSICAL 3D RAIN CHANNELS
  // ---------------------------------------------------------------------------
  const crownHalf = tireHalfWidth * 0.84; // ±0.378
  const grooveDepth = 0.028;
  const treadPts: THREE.Vector2[] = [
    new THREE.Vector2(tireRadius - 0.044, -crownHalf - 0.015),
    new THREE.Vector2(tireRadius - 0.014, -crownHalf * 0.94),
    new THREE.Vector2(tireRadius - 0.002, -0.29),
    // Groove 1 at -0.205
    new THREE.Vector2(tireRadius + 0.001, -0.222),
    new THREE.Vector2(tireRadius - grooveDepth, -0.212),
    new THREE.Vector2(tireRadius - grooveDepth, -0.194),
    new THREE.Vector2(tireRadius + 0.005, -0.184),
    // Inner left rib -> Groove 2 at -0.072
    new THREE.Vector2(tireRadius + 0.009, -0.092),
    new THREE.Vector2(tireRadius - grooveDepth, -0.082),
    new THREE.Vector2(tireRadius - grooveDepth, -0.062),
    new THREE.Vector2(tireRadius + 0.011, -0.052),
    // Center stability rib crown
    new THREE.Vector2(tireRadius + 0.013, 0),
    // Groove 3 at +0.072
    new THREE.Vector2(tireRadius + 0.011, 0.052),
    new THREE.Vector2(tireRadius - grooveDepth, 0.062),
    new THREE.Vector2(tireRadius - grooveDepth, 0.082),
    new THREE.Vector2(tireRadius + 0.009, 0.092),
    // Inner right rib -> Groove 4 at +0.205
    new THREE.Vector2(tireRadius + 0.005, 0.184),
    new THREE.Vector2(tireRadius - grooveDepth, 0.194),
    new THREE.Vector2(tireRadius - grooveDepth, 0.212),
    new THREE.Vector2(tireRadius + 0.001, 0.222),
    // Smoothly rounded passenger car outer shoulder
    new THREE.Vector2(tireRadius - 0.002, 0.29),
    new THREE.Vector2(tireRadius - 0.014, crownHalf * 0.94),
    new THREE.Vector2(tireRadius - 0.044, crownHalf + 0.015),
  ];
  const treadGeo = trackGeo(new THREE.LatheGeometry(treadPts, 80));
  const tUv = treadGeo.attributes.uv;
  for (let i = 0; i < tUv.count; i++) {
    const oldU = tUv.getX(i);
    const oldV = tUv.getY(i);
    tUv.setXY(i, oldV, oldU);
  }
  tUv.needsUpdate = true;
  const treadMesh = new THREE.Mesh(treadGeo, treadMat);
  treadMesh.castShadow = true;
  treadMesh.receiveShadow = true;
  orient.add(treadMesh);

  // ---------------------------------------------------------------------------
  // 2. CURVED BULGING 3D SIDEWALLS WITH CORRECTED NON-MIRRORED RADIAL UVs
  // ---------------------------------------------------------------------------
  const buildCurvedSidewall = (sign: 1 | -1) => {
    const bulgeY = tireHalfWidth * 1.055;
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(rimRadius - 0.025, sign * (tireHalfWidth * 0.85)),
      new THREE.Vector2(rimRadius + 0.024, sign * (tireHalfWidth * 0.96)),
      new THREE.Vector2(rimRadius + 0.098, sign * (tireHalfWidth * 1.03)),
      new THREE.Vector2((rimRadius + tireRadius) * 0.51, sign * bulgeY),
      new THREE.Vector2(tireRadius - 0.11, sign * (tireHalfWidth * 1.02)),
      new THREE.Vector2(tireRadius - 0.062, sign * (tireHalfWidth * 0.945)),
      new THREE.Vector2(tireRadius - 0.042, sign * (crownHalf + 0.014)),
    ];
    const ordered = sign === 1 ? [...pts].reverse() : pts;
    const swGeo = trackGeo(new THREE.LatheGeometry(ordered, 72));
    const pos = swGeo.attributes.position;
    const uv = swGeo.attributes.uv;
    const normR = tireRadius * 1.004;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      // Looking onto +Y outboard face: +X is right, -Z is canvas-top (v = 1) -> text reads cleanly left-to-right!
      const u = sign === 1 ? 0.5 + (vx / normR) * 0.5 : 0.5 - (vx / normR) * 0.5;
      const v = 0.5 - (vz / normR) * 0.5;
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(swGeo, sidewallMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    orient.add(mesh);
  };
  buildCurvedSidewall(1);
  buildCurvedSidewall(-1);

  // ---------------------------------------------------------------------------
  // 3. FLUSH MOLDED PASSENGER-CAR SHOULDER BUTTRESS RIBS (NO OFF-ROAD SPIKES!)
  // ---------------------------------------------------------------------------
  const shoulderCount = 56;
  const buttressGeo = trackGeo(new THREE.BoxGeometry(0.028, 0.068, 0.062));
  const shoulderInst = new THREE.InstancedMesh(buttressGeo, shoulderRubberMat, shoulderCount * 2);
  const dummy = new THREE.Object3D();
  let instIdx = 0;
  for (let side = 0; side < 2; side++) {
    const sy = side === 0 ? crownHalf + 0.008 : -(crownHalf + 0.008);
    const phase = side === 0 ? 0 : Math.PI / shoulderCount;
    for (let i = 0; i < shoulderCount; i++) {
      const ang = (i / shoulderCount) * Math.PI * 2 + phase;
      // Seated flush along the curved shoulder contour so tire outline stays sleek & authentic
      const r = tireRadius - 0.044;
      dummy.position.set(Math.cos(ang) * r, sy, Math.sin(ang) * r);
      dummy.rotation.set(0, -ang + (side === 0 ? 0.14 : -0.14), side === 0 ? -0.58 : 0.58);
      dummy.updateMatrix();
      shoulderInst.setMatrixAt(instIdx++, dummy.matrix);
    }
  }
  shoulderInst.instanceMatrix.needsUpdate = true;
  orient.add(shoulderInst);

  // ---------------------------------------------------------------------------
  // 4. DUAL-TONE MACHINED 5-TWIN-SPOKE ALLOY WHEEL RIM
  // ---------------------------------------------------------------------------
  const rimOutY = tireHalfWidth * 0.87;
  const rimInY = -tireHalfWidth * 0.84;

  const barrelPts: THREE.Vector2[] = [
    new THREE.Vector2(rimBarrelInner + 0.02, rimInY),
    new THREE.Vector2(rimRadius + 0.008, rimInY),
    new THREE.Vector2(rimRadius + 0.008, rimInY + 0.045),
    new THREE.Vector2(rimBarrelInner + 0.032, rimInY + 0.08),
    new THREE.Vector2(rimBarrelInner, rimInY + 0.14),
    new THREE.Vector2(rimBarrelInner, rimOutY - 0.12),
    new THREE.Vector2(rimBarrelInner + 0.036, rimOutY - 0.055),
    new THREE.Vector2(rimRadius + 0.006, rimOutY - 0.035),
    new THREE.Vector2(rimRadius + 0.006, rimOutY + 0.012),
    new THREE.Vector2(rimRadius - 0.036, rimOutY + 0.012),
    new THREE.Vector2(rimBarrelInner, rimOutY - 0.045),
    new THREE.Vector2(rimBarrelInner - 0.018, rimOutY - 0.1),
    new THREE.Vector2(rimBarrelInner - 0.018, rimInY + 0.08),
    new THREE.Vector2(rimBarrelInner + 0.02, rimInY),
  ];
  const barrelMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(barrelPts, 64)), alloyGunmetalMat);
  barrelMesh.castShadow = true;
  barrelMesh.receiveShadow = true;
  orient.add(barrelMesh);

  const flangeRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(rimRadius - 0.016, 0.022, 14, 64)),
    alloyMachinedMat,
  );
  flangeRing.rotation.x = Math.PI / 2;
  flangeRing.position.y = rimOutY + 0.005;
  orient.add(flangeRing);

  const hubY = rimOutY - 0.15;
  const hubPts: THREE.Vector2[] = [
    new THREE.Vector2(0.08, hubY - 0.04),
    new THREE.Vector2(0.28, hubY - 0.04),
    new THREE.Vector2(0.31, hubY + 0.025),
    new THREE.Vector2(0.26, hubY + 0.065),
    new THREE.Vector2(0.11, hubY + 0.055),
    new THREE.Vector2(0.08, hubY + 0.02),
  ];
  orient.add(new THREE.Mesh(trackGeo(new THREE.LatheGeometry(hubPts, 32)), alloyGunmetalMat));

  const capMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.118, 0.125, 0.036, 28)), centerCapMat);
  capMesh.position.y = hubY + 0.058;
  orient.add(capMesh);

  const capRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.088, 0.008, 10, 28)), alloyMachinedMat);
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = hubY + 0.076;
  orient.add(capRing);

  const spokeLen = rimBarrelInner - 0.24;
  const spokeMidR = 0.25 + spokeLen * 0.5;
  const spokeBackGeo = trackGeo(new THREE.BoxGeometry(spokeLen, 0.044, 0.05));
  const spokeFaceGeo = trackGeo(new THREE.BoxGeometry(spokeLen + 0.01, 0.012, 0.034));
  const lugWellGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.048, 0.045, 16));
  const lugNutGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.038, 0.064, 6));

  for (let i = 0; i < 5; i++) {
    const baseAng = (i / 5) * Math.PI * 2;
    for (const pairSign of [-1, 1]) {
      const ang = baseAng + pairSign * 0.135;
      const spokePivot = new THREE.Group();
      spokePivot.rotation.y = ang;

      const body = new THREE.Mesh(spokeBackGeo, alloyGunmetalMat);
      body.position.set(spokeMidR, hubY + 0.068, pairSign * 0.026);
      body.rotation.z = 0.155;
      body.rotation.y = -pairSign * 0.095;
      body.castShadow = true;
      spokePivot.add(body);

      const face = new THREE.Mesh(spokeFaceGeo, alloyMachinedMat);
      face.position.set(spokeMidR, hubY + 0.092, pairSign * 0.026);
      face.rotation.z = 0.155;
      face.rotation.y = -pairSign * 0.095;
      spokePivot.add(face);

      orient.add(spokePivot);
    }

    const lugAng = baseAng + Math.PI / 5;
    const lugR = 0.2;
    const well = new THREE.Mesh(lugWellGeo, centerCapMat);
    well.position.set(Math.cos(lugAng) * lugR, hubY + 0.046, Math.sin(lugAng) * lugR);
    orient.add(well);

    const nut = new THREE.Mesh(lugNutGeo, chromeMat);
    nut.position.set(Math.cos(lugAng) * lugR, hubY + 0.062, Math.sin(lugAng) * lugR);
    nut.castShadow = true;
    orient.add(nut);
  }

  // Rubber + brass tubeless tire valve stem seated in rim drop-well
  const valveGroup = new THREE.Group();
  valveGroup.position.set(rimBarrelInner - 0.03, rimOutY - 0.05, 0);
  valveGroup.rotation.z = 0.55;
  valveGroup.add(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.04, 12)), shoulderRubberMat));
  const valveBrass = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.012, 0.065, 10)), brassMat);
  valveBrass.position.y = 0.045;
  valveGroup.add(valveBrass);
  const valveCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.028, 12)), centerCapMat);
  valveCap.position.y = 0.082;
  valveGroup.add(valveCap);
  orient.add(valveGroup);

  if (axis === 'x') {
    wheelGroup.position.set(hubOffset, centerY, 0);
  } else {
    wheelGroup.position.set(0, centerY, hubOffset);
  }
  parent.add(wheelGroup);

  // ---------------------------------------------------------------------------
  // 5. TWIN DIAMOND-KNURLED STEEL CHASSIS DYNO ROLLERS UNDER TIRE CONTACT PATCH
  // ---------------------------------------------------------------------------
  const rollerGroup = new THREE.Group();
  const rollerR = 0.13;
  const rollerSpread = 0.54;
  const rollerLen = tireHalfWidth * 2 + 0.18;
  const rollers: THREE.Mesh[] = [];

  const knurlSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8e99a6,
      bumpMap: tex.knurledBump,
      bumpScale: 0.018,
      roughness: 0.34,
      metalness: 0.86,
    }),
  );
  const pillowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x353c45,
      bumpMap: tex.castMetalBump,
      bumpScale: 0.008,
      roughness: 0.55,
      metalness: 0.65,
    }),
  );

  const rollerGeo = trackGeo(new THREE.CylinderGeometry(rollerR, rollerR, rollerLen, 28));
  if (axis === 'x') {
    rollerGeo.rotateZ(Math.PI / 2);
  } else {
    rollerGeo.rotateX(Math.PI / 2);
  }
  const pillowGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.23, 0.2));
  const shaftCapGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.055, 14));

  for (const sign of [-1, 1]) {
    const rl = new THREE.Mesh(rollerGeo, knurlSteelMat);
    rl.castShadow = true;
    rl.receiveShadow = true;
    if (axis === 'x') {
      rl.position.set(hubOffset, rollerR, sign * rollerSpread);
    } else {
      rl.position.set(sign * rollerSpread, rollerR, hubOffset);
    }
    rollerGroup.add(rl);
    rollers.push(rl);

    for (const endSign of [-1, 1]) {
      const pb = new THREE.Mesh(pillowGeo, pillowMat);
      pb.castShadow = true;
      pb.receiveShadow = true;
      const cap = new THREE.Mesh(shaftCapGeo, chromeMat);
      const endOffset = endSign * (rollerLen * 0.5 + 0.05);
      if (axis === 'x') {
        pb.position.set(hubOffset + endOffset, 0.115, sign * rollerSpread);
        cap.rotation.z = Math.PI / 2;
        cap.position.set(hubOffset + endOffset + endSign * 0.048, rollerR, sign * rollerSpread);
      } else {
        pb.rotation.y = Math.PI / 2;
        pb.position.set(sign * rollerSpread, 0.115, hubOffset + endOffset);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(sign * rollerSpread, rollerR, hubOffset + endOffset + endSign * 0.048);
      }
      rollerGroup.add(pb);
      rollerGroup.add(cap);
    }
  }
  parent.add(rollerGroup);

  return { wheelGroup, wheelSpin, rollerGroup, rollers };
}

/**
 * Builds one of 6 photorealistic interactive automotive brake rigs.
 */
export function buildAnatomyBrakeRig(
  kind: RigKind,
  opts: {
    discVariant?: DiscRotorVariant;
    caliperVariant?: CaliperVariant;
    drumVariant?: DrumTypeVariant;
  } = {},
): BuiltRigScene {
  const root = new THREE.Group();
  const disposables: Array<{ dispose(): void }> = [];
  const highlights: HighlightEntry[] = [];
  const partGroups = new Map<string, THREE.Group>();
  const tex = getBrakeTextures();

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const getPartGroup = (partId: string) => {
    let g = partGroups.get(partId);
    if (!g) {
      g = new THREE.Group();
      g.userData.partId = partId;
      root.add(g);
      partGroups.set(partId, g);
    }
    return g;
  };

  const addPartMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    colorHex: number,
    partId: string | null,
    options?: {
      pos?: [number, number, number];
      rot?: [number, number, number];
      scale?: [number, number, number];
      metalness?: number;
      roughness?: number;
      castShadow?: boolean;
      receiveShadow?: boolean;
      matOpts?: Partial<THREE.MeshStandardMaterialParameters>;
    },
  ): THREE.Mesh => {
    trackGeo(geo);
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: options?.roughness ?? 0.42,
        metalness: options?.metalness ?? 0.55,
        ...options?.matOpts,
      }),
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = options?.castShadow ?? true;
    mesh.receiveShadow = options?.receiveShadow ?? true;
    if (options?.pos) mesh.position.set(...options.pos);
    if (options?.rot) mesh.rotation.set(...options.rot);
    if (options?.scale) mesh.scale.set(...options.scale);
    if (partId) {
      mesh.userData.partId = partId;
      const col = new THREE.Color(colorHex);
      const lum = col.r * 0.299 + col.g * 0.587 + col.b * 0.114;
      highlights.push({
        partId,
        mat,
        baseEmissive: mat.emissive.getHex(),
        baseEmissiveIntensity: mat.emissiveIntensity,
        isDarkSurface: lum < 0.28,
      });
    }
    parent.add(mesh);
    return mesh;
  };

  const addStudioPlinth = (w: number, d: number) => {
    const plinth = new THREE.Group();
    addPartMesh(plinth, new THREE.BoxGeometry(w, 0.08, d), AUTO.benchTop, null, {
      pos: [0, -0.04, 0],
      metalness: 0.06,
      roughness: 0.78,
      castShadow: false,
      receiveShadow: true,
    });
    addPartMesh(plinth, new THREE.BoxGeometry(w + 0.06, 0.055, d + 0.06), AUTO.benchEdge, null, {
      pos: [0, -0.095, 0],
      metalness: 0.55,
      roughness: 0.42,
      castShadow: false,
      receiveShadow: true,
    });
    const tickMat = trackMat(new THREE.MeshBasicMaterial({ color: AUTO.benchTick }));
    const tickGeo = trackGeo(new THREE.BoxGeometry(0.015, 0.004, 0.11));
    const count = Math.floor(w * 2);
    for (let i = -count / 2 + 1; i < count / 2; i++) {
      const t = new THREE.Mesh(tickGeo, tickMat);
      t.position.set(i * 0.48, 0.002, d / 2 - 0.12);
      plinth.add(t);
    }
    root.add(plinth);
  };

  const wheelCenterY = 0.13 + Math.sqrt((1.44 + 0.13) ** 2 - 0.54 ** 2);

  let updateImpl: (state: RigSimState, elapsed: number) => void = () => {};

  // ============================================================================
  // 1. RIG GENERAL — Realistic Pedal -> Vacuum Booster -> Master Cylinder ->
  //                  Reservoir -> Rigid Steel Pipes -> Flexible Braided Hose
  // ============================================================================
  if (kind === 'general') {
    addStudioPlinth(6.5, 2.7);

    const gPedal = getPartGroup('pedal');
    const gBooster = getPartGroup('booster');
    const gMaster = getPartGroup('master');
    const gRes = getPartGroup('reservoir');
    const gPipe = getPartGroup('pipe');
    const gHose = getPartGroup('hose');

    // Sleek open-frame tubular steel firewall mount (lets clevis, pushrod & rubber boot stay clearly visible!)
    for (const fz of [-0.56, 0.56]) {
      addPartMesh(root, new THREE.BoxGeometry(0.09, 1.88, 0.09), AUTO.knuckleIron, null, {
        pos: [1.35, 0.94, fz],
        metalness: 0.65,
        roughness: 0.48,
      });
    }
    for (const fy of [0.05, 1.84]) {
      addPartMesh(root, new THREE.BoxGeometry(0.11, 0.09, 1.22), AUTO.knuckleIron, null, {
        pos: [1.35, fy, 0],
        metalness: 0.65,
        roughness: 0.48,
      });
    }
    // Thin semi-cutaway central mounting ring around booster neck
    addPartMesh(root, new THREE.TorusGeometry(0.32, 0.045, 12, 28), AUTO.castIronLight, null, {
      pos: [1.35, 1.04, 0],
      rot: [0, Math.PI / 2, 0],
      metalness: 0.72,
      roughness: 0.44,
    });
    // Chassis rail bar supporting proportioning block & hose bracket
    addPartMesh(root, new THREE.BoxGeometry(2.75, 0.09, 0.34), AUTO.benchEdge, null, {
      pos: [-1.42, 0.14, 0],
      metalness: 0.6,
      roughness: 0.46,
    });

    // 1. PEDAL ASSEMBLY
    addPartMesh(gPedal, new THREE.BoxGeometry(0.42, 0.24, 0.28), AUTO.galvSteel, 'pedal', {
      pos: [1.56, 1.66, 0],
      metalness: 0.78,
      roughness: 0.34,
    });
    for (const bz of [-0.09, 0.09]) {
      addPartMesh(gPedal, new THREE.CylinderGeometry(0.032, 0.032, 0.05, 6), AUTO.chromeSteel, 'pedal', {
        pos: [1.43, 1.7, bz],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.92,
        roughness: 0.18,
      });
    }
    addPartMesh(gPedal, new THREE.CylinderGeometry(0.052, 0.052, 0.36, 18), AUTO.chromeSteel, 'pedal', {
      pos: [1.66, 1.62, 0],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.92,
      roughness: 0.18,
    });
    // Helical steel pedal return spring coiled around pivot bracket
    addPartMesh(gPedal, createHelixSpringGeometry(0.34, 0.042, 0.011, 7, 0.04), AUTO.springSteel, 'pedal', {
      pos: [1.58, 1.38, 0.15],
      rot: [0, 0, -1.25],
      metalness: 0.88,
      roughness: 0.24,
    });

    const pedalPivot = new THREE.Group();
    pedalPivot.position.set(1.66, 1.62, 0);
    gPedal.add(pedalPivot);

    const armShape = new THREE.Shape();
    armShape.moveTo(-0.06, 0.06);
    armShape.lineTo(0.07, 0.06);
    armShape.quadraticCurveTo(0.16, -0.35, 0.34, -0.78);
    armShape.quadraticCurveTo(0.45, -1.04, 0.56, -1.12);
    armShape.lineTo(0.46, -1.18);
    armShape.quadraticCurveTo(0.32, -1.06, 0.21, -0.78);
    armShape.quadraticCurveTo(0.04, -0.35, -0.06, 0.06);
    const armGeo = new THREE.ExtrudeGeometry(armShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    armGeo.translate(0, 0, -0.04);
    addPartMesh(pedalPivot, armGeo, AUTO.castIronLight, 'pedal', {
      metalness: 0.78,
      roughness: 0.36,
    });

    addPartMesh(pedalPivot, new THREE.BoxGeometry(0.045, 0.3, 0.44), AUTO.padBacking, 'pedal', {
      pos: [0.54, -1.14, 0],
      rot: [0, 0, -0.44],
      metalness: 0.65,
      roughness: 0.42,
    });
    addPartMesh(pedalPivot, new THREE.BoxGeometry(0.055, 0.28, 0.42), AUTO.rubberDark, 'pedal', {
      pos: [0.575, -1.16, 0],
      rot: [0, 0, -0.44],
      metalness: 0.04,
      roughness: 0.86,
      matOpts: { bumpMap: tex.rubberRibBump, bumpScale: 0.025 },
    });

    const pushRodGroup = new THREE.Group();
    pushRodGroup.position.set(1.62, 1.04, 0);
    gPedal.add(pushRodGroup);
    addPartMesh(pushRodGroup, new THREE.BoxGeometry(0.18, 0.14, 0.16), AUTO.galvSteel, 'pedal', {
      pos: [0.18, 0, 0],
      metalness: 0.84,
      roughness: 0.3,
    });
    addPartMesh(pushRodGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.22, 14), AUTO.brass, 'pedal', {
      pos: [0.22, 0, 0],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.88,
      roughness: 0.24,
    });
    addPartMesh(pushRodGroup, new THREE.CylinderGeometry(0.04, 0.04, 0.66, 16), AUTO.chromeSteel, 'pedal', {
      pos: [-0.14, 0, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.94,
      roughness: 0.16,
    });
    addPartMesh(pushRodGroup, createAccordionBootGeometry(0.24, 0.06, 0.105, 4), AUTO.rubberBoot, 'pedal', {
      pos: [-0.3, 0, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.04,
      roughness: 0.84,
    });

    // 2. VACUUM BRAKE BOOSTER (Glossy Satin-Black OEM Enamel Dual-Shell + Crimped Seam + Vacuum Valve)
    const boosterPts: THREE.Vector2[] = [
      new THREE.Vector2(0.14, -0.34),
      new THREE.Vector2(0.56, -0.32),
      new THREE.Vector2(0.73, -0.22),
      new THREE.Vector2(0.76, -0.04),
      new THREE.Vector2(0.815, -0.02),
      new THREE.Vector2(0.815, 0.025),
      new THREE.Vector2(0.76, 0.045),
      new THREE.Vector2(0.73, 0.22),
      new THREE.Vector2(0.54, 0.32),
      new THREE.Vector2(0.24, 0.35),
      new THREE.Vector2(0.24, 0.39),
      new THREE.Vector2(0.0, 0.39),
    ];
    addPartMesh(gBooster, new THREE.LatheGeometry(boosterPts, 48), AUTO.boosterBlack, 'booster', {
      pos: [0.88, 1.04, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.42,
      roughness: 0.28,
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      addPartMesh(gBooster, new THREE.BoxGeometry(0.075, 0.05, 0.09), AUTO.galvSteel, 'booster', {
        pos: [0.88, 1.04 + Math.cos(a) * 0.805, Math.sin(a) * 0.805],
        rot: [a, 0, 0],
        metalness: 0.8,
        roughness: 0.32,
      });
    }
    addPartMesh(gBooster, new THREE.CylinderGeometry(0.082, 0.092, 0.07, 18), AUTO.rubberDark, 'booster', {
      pos: [0.58, 1.48, 0.26],
      rot: [0.4, 0, 0.45],
      metalness: 0.05,
      roughness: 0.85,
    });
    addPartMesh(gBooster, new THREE.CylinderGeometry(0.052, 0.06, 0.14, 16), AUTO.valveWhite, 'booster', {
      pos: [0.51, 1.54, 0.3],
      rot: [0.4, 0, 0.48],
      metalness: 0.08,
      roughness: 0.35,
    });
    const vacHoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.47, 1.58, 0.32),
      new THREE.Vector3(0.28, 1.72, 0.38),
      new THREE.Vector3(0.55, 1.82, 0.46),
      new THREE.Vector3(1.26, 1.74, 0.48),
    ]);
    addPartMesh(gBooster, new THREE.TubeGeometry(vacHoseCurve, 28, 0.042, 12, false), AUTO.rubberDark, 'booster', {
      metalness: 0.05,
      roughness: 0.82,
    });

    // 3. TANDEM MASTER CYLINDER
    const mcPts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, -0.54),
      new THREE.Vector2(0.145, -0.54),
      new THREE.Vector2(0.175, -0.49),
      new THREE.Vector2(0.175, -0.15),
      new THREE.Vector2(0.2, -0.1),
      new THREE.Vector2(0.2, 0.32),
      new THREE.Vector2(0.225, 0.36),
      new THREE.Vector2(0.225, 0.46),
      new THREE.Vector2(0.0, 0.46),
    ];
    addPartMesh(gMaster, new THREE.LatheGeometry(mcPts, 32), AUTO.castAluminum, 'master', {
      pos: [-0.04, 1.04, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.8,
      roughness: 0.32,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    addPartMesh(gMaster, new THREE.BoxGeometry(0.085, 0.34, 0.56), AUTO.castAluminum, 'master', {
      pos: [0.43, 1.04, 0],
      metalness: 0.8,
      roughness: 0.34,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    for (const nz of [-0.21, 0.21]) {
      addPartMesh(gMaster, new THREE.CylinderGeometry(0.048, 0.048, 0.09, 6), AUTO.chromeSteel, 'master', {
        pos: [0.37, 1.04, nz],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.94,
        roughness: 0.16,
      });
    }
    for (const px of [-0.32, 0.08]) {
      addPartMesh(gMaster, new THREE.CylinderGeometry(0.068, 0.078, 0.14, 14), AUTO.castAluminum, 'master', {
        pos: [px, 1.02, 0.2],
        rot: [Math.PI / 2, 0, 0],
        metalness: 0.78,
        roughness: 0.34,
      });
      addPartMesh(gMaster, new THREE.CylinderGeometry(0.048, 0.048, 0.11, 6), AUTO.brass, 'master', {
        pos: [px, 1.02, 0.28],
        rot: [Math.PI / 2, 0, 0],
        metalness: 0.88,
        roughness: 0.24,
      });
      addPartMesh(gMaster, new THREE.CylinderGeometry(0.082, 0.088, 0.08, 16), AUTO.rubberDark, 'master', {
        pos: [px + 0.06, 1.24, 0],
        metalness: 0.04,
        roughness: 0.85,
      });
    }

    // 4. TRANSLUCENT POLYPROPYLENE RESERVOIR + GOLDEN DOT FLUID
    const resShellShape = new THREE.Shape();
    const rw = 0.42;
    const rh = 0.24;
    const rr = 0.06;
    resShellShape.moveTo(-rw + rr, -rh);
    resShellShape.lineTo(rw - rr, -rh);
    resShellShape.quadraticCurveTo(rw, -rh, rw, -rh + rr);
    resShellShape.lineTo(rw, rh - rr);
    resShellShape.quadraticCurveTo(rw, rh, rw - rr, rh);
    resShellShape.lineTo(-rw + rr, rh);
    resShellShape.quadraticCurveTo(-rw, rh, -rw, rh - rr);
    resShellShape.lineTo(-rw, -rh + rr);
    resShellShape.quadraticCurveTo(-rw, -rh, -rw + rr, -rh);
    const resShellGeo = new THREE.ExtrudeGeometry(resShellShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    resShellGeo.translate(0, 0, -0.18);
    addPartMesh(gRes, resShellGeo, AUTO.polyTank, 'reservoir', {
      pos: [-0.08, 1.5, 0],
      metalness: 0.05,
      roughness: 0.24,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.44, depthWrite: false },
    });
    for (const ry of [1.62, 1.38]) {
      addPartMesh(gRes, new THREE.BoxGeometry(0.68, 0.016, 0.015), 0x64748b, 'reservoir', {
        pos: [-0.08, ry, 0.212],
        metalness: 0.1,
        roughness: 0.5,
      });
    }
    const resFluid = addPartMesh(gRes, new THREE.BoxGeometry(0.75, 0.34, 0.31), AUTO.dotFluid, 'reservoir', {
      pos: [-0.08, 1.46, 0],
      metalness: 0.05,
      roughness: 0.12,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.88 },
    });
    addPartMesh(gRes, new THREE.CylinderGeometry(0.14, 0.155, 0.1, 24), AUTO.polyTank, 'reservoir', {
      pos: [-0.14, 1.78, 0],
      metalness: 0.05,
      roughness: 0.32,
    });
    addPartMesh(gRes, new THREE.CylinderGeometry(0.165, 0.165, 0.085, 24), AUTO.rubberDark, 'reservoir', {
      pos: [-0.14, 1.86, 0],
      metalness: 0.08,
      roughness: 0.62,
      matOpts: { bumpMap: tex.rubberRibBump, bumpScale: 0.016 },
    });
    addPartMesh(gRes, new THREE.BoxGeometry(0.16, 0.1, 0.12), AUTO.boosterBlack, 'reservoir', {
      pos: [0.24, 1.48, 0.22],
      metalness: 0.15,
      roughness: 0.55,
    });

    // 5. RIGID STEEL BRAKE PIPES (with authentic vibration-damping coil curves + brass proportioning block)
    const pipePrimary = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 1.02, 0.3),
      new THREE.Vector3(-0.56, 1.02, 0.42),
      new THREE.Vector3(-0.74, 0.72, 0.36),
      new THREE.Vector3(-0.88, 0.44, 0.2),
      new THREE.Vector3(-1.14, 0.44, 0.12),
      new THREE.Vector3(-1.92, 0.44, 0.12),
    ]);
    const pipeSecondary = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 1.02, 0.3),
      new THREE.Vector3(-0.14, 0.96, 0.48),
      new THREE.Vector3(-0.56, 0.54, 0.4),
      new THREE.Vector3(-0.88, 0.36, 0.2),
      new THREE.Vector3(-1.14, 0.36, 0.12),
      new THREE.Vector3(-1.92, 0.36, 0.12),
    ]);
    const rigidPipe1 = addPartMesh(gPipe, new THREE.TubeGeometry(pipePrimary, 48, 0.026, 12, false), AUTO.galvSteel, 'pipe', {
      metalness: 0.88,
      roughness: 0.26,
    });
    addPartMesh(gPipe, new THREE.TubeGeometry(pipeSecondary, 48, 0.024, 12, false), AUTO.galvSteel, 'pipe', {
      metalness: 0.88,
      roughness: 0.26,
    });
    addPartMesh(gPipe, new THREE.BoxGeometry(0.32, 0.2, 0.18), AUTO.brass, 'pipe', {
      pos: [-1.14, 0.4, 0.12],
      metalness: 0.88,
      roughness: 0.26,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.008 },
    });
    for (const fx of [-1.32, -0.96]) {
      addPartMesh(gPipe, new THREE.CylinderGeometry(0.042, 0.042, 0.08, 6), AUTO.chromeSteel, 'pipe', {
        pos: [fx, 0.44, 0.12],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.92,
        roughness: 0.18,
      });
    }
    addPartMesh(gPipe, new THREE.BoxGeometry(0.09, 0.24, 0.12), AUTO.rubberDark, 'pipe', {
      pos: [-1.58, 0.32, 0.12],
      metalness: 0.1,
      roughness: 0.82,
    });

    // 6. FLEXIBLE BRAKE HOSE + BANJO FITTING CONNECTED TO REALISTIC MINI WHEEL CALIPER BLOCK
    addPartMesh(gHose, new THREE.BoxGeometry(0.08, 0.38, 0.28), AUTO.castIron, 'hose', {
      pos: [-1.96, 0.34, 0.12],
      metalness: 0.72,
      roughness: 0.46,
    });
    addPartMesh(gHose, new THREE.CylinderGeometry(0.064, 0.064, 0.14, 6), AUTO.chromeSteel, 'hose', {
      pos: [-2.0, 0.44, 0.12],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.92,
      roughness: 0.18,
    });
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.04, 0.44, 0.12),
      new THREE.Vector3(-2.34, 0.56, 0.04),
      new THREE.Vector3(-2.54, 0.88, -0.04),
      new THREE.Vector3(-2.68, 1.06, -0.04),
    ]);
    addPartMesh(gHose, new THREE.TubeGeometry(hoseCurve, 34, 0.046, 14, false), AUTO.rubberDark, 'hose', {
      metalness: 0.08,
      roughness: 0.78,
      matOpts: { bumpMap: tex.knurledBump, bumpScale: 0.012 },
    });
    addPartMesh(gHose, new THREE.CylinderGeometry(0.058, 0.058, 0.14, 14), AUTO.chromeSteel, 'hose', {
      pos: [-2.64, 1.01, -0.04],
      rot: [0, 0, 0.58],
      metalness: 0.92,
      roughness: 0.18,
    });
    addPartMesh(gHose, new THREE.CylinderGeometry(0.092, 0.092, 0.08, 20), AUTO.galvSteel, 'hose', {
      pos: [-2.72, 1.12, -0.04],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.88,
      roughness: 0.22,
    });
    addPartMesh(gHose, new THREE.CylinderGeometry(0.062, 0.062, 0.16, 6), AUTO.brass, 'hose', {
      pos: [-2.72, 1.12, -0.04],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.9,
      roughness: 0.22,
    });
    for (const wz of [-0.09, 0.01]) {
      addPartMesh(gHose, new THREE.CylinderGeometry(0.08, 0.08, 0.016, 18), AUTO.copperWasher, 'hose', {
        pos: [-2.72, 1.12, wz],
        rot: [Math.PI / 2, 0, 0],
        metalness: 0.88,
        roughness: 0.26,
      });
    }
    // Compact wheel-end caliper port block mounted on bench stand so banjo connects to real hardware!
    addPartMesh(root, new THREE.BoxGeometry(0.24, 0.42, 0.3), AUTO.castAluminum, null, {
      pos: [-2.74, 1.0, -0.24],
      metalness: 0.76,
      roughness: 0.36,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    addPartMesh(root, new THREE.BoxGeometry(0.14, 0.82, 0.16), AUTO.knuckleIron, null, {
      pos: [-2.74, 0.41, -0.24],
      metalness: 0.65,
      roughness: 0.5,
    });

    updateImpl = (state) => {
      const p = state.pedal;
      const ex = state.explode;
      pedalPivot.rotation.z = -p * 0.27;
      pushRodGroup.position.x = 1.62 - p * 0.16 + ex * 0.35;
      gPedal.position.x = ex * 0.42;
      gBooster.position.x = ex * 0.12;
      gMaster.position.x = -ex * 0.18;
      gRes.position.set(-ex * 0.18, ex * 0.36, 0);
      gPipe.position.x = -ex * 0.4;
      gHose.position.x = -ex * 0.62;

      resFluid.scale.y = Math.max(0.62, 1 - p * 0.24);
      resFluid.position.y = 1.46 - (1 - resFluid.scale.y) * 0.16;
      const pipeMat = rigidPipe1.material as THREE.MeshStandardMaterial;
      if (state.selectedPart !== 'pipe') {
        pipeMat.emissive.setHex(p > 0.35 ? 0x10b981 : 0x000000);
        pipeMat.emissiveIntensity = p > 0.35 ? p * 0.16 : 0;
      }
    };
  }

  // ============================================================================
  // 2. RIG DISC / DRAG / FADE — Realistic Car Tire + Alloy Rim + Brushed Rotor
  // ============================================================================
  else if (kind === 'disc' || kind === 'drag' || kind === 'fade') {
    addStudioPlinth(4.4, 4.0);
    const discVariant = opts.discVariant ?? 'ventilated';
    const caliperVariant = opts.caliperVariant ?? 'floating';

    const gRotor = getPartGroup('rotor');
    const gBracket = getPartGroup('bracket');
    const gHardware = getPartGroup('hardware');
    const gPad = getPartGroup('pad');
    const gPin = getPartGroup('guidepin');
    const gCaliper = getPartGroup('caliper');
    const gBleed = getPartGroup('bleeder');

    const discY = wheelCenterY;
    const rotorX = 0.05;

    // Cast-iron steering knuckle upright & hub bearing housing
    addPartMesh(root, new THREE.CylinderGeometry(0.24, 0.28, 0.34, 24), AUTO.knuckleIron, null, {
      pos: [-0.36, discY, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.68,
      roughness: 0.54,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.012 },
    });
    const knuckleLegShape = new THREE.Shape();
    knuckleLegShape.moveTo(-0.22, 0);
    knuckleLegShape.lineTo(0.22, 0);
    knuckleLegShape.lineTo(0.14, discY - 0.16);
    knuckleLegShape.lineTo(-0.14, discY - 0.16);
    knuckleLegShape.closePath();
    const knuckleLegGeo = new THREE.ExtrudeGeometry(knuckleLegShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 2,
    });
    knuckleLegGeo.translate(0, 0, -0.08);
    addPartMesh(root, knuckleLegGeo, AUTO.knuckleIron, null, {
      pos: [-0.46, 0, 0],
      rot: [0, Math.PI / 2, 0],
      metalness: 0.65,
      roughness: 0.55,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.012 },
    });
    addPartMesh(root, new THREE.BoxGeometry(0.46, 0.08, 0.64), AUTO.benchEdge, null, {
      pos: [-0.46, 0.04, 0],
      metalness: 0.6,
      roughness: 0.45,
    });

    const discWheel = buildRealCarWheelAssembly(root, tex, disposables, {
      axis: 'x',
      centerY: discY,
      hubOffset: 0.24,
    });

    // 1. REALISTIC MACHINED STEEL BRAKE ROTOR (R = 0.80 fills the 17" alloy rim authentically!)
    const rotorSpin = new THREE.Group();
    rotorSpin.position.set(rotorX, discY, 0);
    gRotor.add(rotorSpin);

    const rotorR = 0.8;
    const hatR = 0.42;
    const discFaceMeshes: THREE.Mesh[] = [];

    const makeFrictionRing = (xCenter: number, thickness: number) => {
      const m = addPartMesh(
        rotorSpin,
        new THREE.CylinderGeometry(rotorR, rotorR, thickness, 56),
        AUTO.rotorSteel,
        'rotor',
        {
          pos: [xCenter, 0, 0],
          rot: [0, 0, Math.PI / 2],
          metalness: 0.9,
          roughness: 0.23,
          matOpts: {
            map: tex.rotorFaceMap,
            bumpMap: tex.rotorFaceBump,
            bumpScale: 0.008,
          },
        },
      );
      discFaceMeshes.push(m);
      return m;
    };

    if (discVariant === 'solid') {
      makeFrictionRing(0, 0.11);
    } else {
      makeFrictionRing(-0.044, 0.046);
      makeFrictionRing(0.044, 0.046);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        addPartMesh(rotorSpin, new THREE.BoxGeometry(0.048, 0.35, 0.02), AUTO.castIron, 'rotor', {
          pos: [0, Math.cos(a) * 0.61, Math.sin(a) * 0.61],
          rot: [a + 0.16, 0, 0],
          metalness: 0.72,
          roughness: 0.55,
        });
      }
    }

    const hatPts: THREE.Vector2[] = [
      new THREE.Vector2(0.14, -0.06),
      new THREE.Vector2(hatR, -0.06),
      new THREE.Vector2(hatR - 0.025, 0.22),
      new THREE.Vector2(0.35, 0.25),
      new THREE.Vector2(0.15, 0.25),
      new THREE.Vector2(0.15, 0.32),
      new THREE.Vector2(0.1, 0.32),
      new THREE.Vector2(0.1, -0.06),
    ];
    addPartMesh(rotorSpin, new THREE.LatheGeometry(hatPts, 40), AUTO.castIron, 'rotor', {
      rot: [0, 0, -Math.PI / 2],
      metalness: 0.68,
      roughness: 0.52,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    // Domed stamped steel hub bearing dust cap in center bore
    addPartMesh(rotorSpin, new THREE.CylinderGeometry(0.105, 0.112, 0.12, 22), AUTO.galvSteel, 'rotor', {
      pos: [0.3, 0, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.86,
      roughness: 0.26,
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
      addPartMesh(rotorSpin, new THREE.CylinderGeometry(0.024, 0.026, 0.18, 12), AUTO.chromeSteel, 'rotor', {
        pos: [0.3, Math.cos(a) * 0.2, Math.sin(a) * 0.2],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.94,
        roughness: 0.18,
      });
    }

    if (discVariant === 'drilled') {
      for (let g = 0; g < 8; g++) {
        const baseA = (g / 8) * Math.PI * 2;
        for (let k = 0; k < 3; k++) {
          const r = 0.5 + k * 0.11;
          const a = baseA + k * 0.11;
          addPartMesh(rotorSpin, new THREE.CylinderGeometry(0.022, 0.022, 0.145, 10), 0x16191d, 'rotor', {
            pos: [0, Math.cos(a) * r, Math.sin(a) * r],
            rot: [0, 0, Math.PI / 2],
            metalness: 0.3,
            roughness: 0.85,
            castShadow: false,
          });
        }
      }
    }

    if (discVariant === 'slotted') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addPartMesh(rotorSpin, new THREE.BoxGeometry(0.146, 0.3, 0.018), 0x181c20, 'rotor', {
          pos: [0, Math.cos(a) * 0.62, Math.sin(a) * 0.62],
          rot: [a + 0.32, 0, 0],
          metalness: 0.35,
          roughness: 0.82,
          castShadow: false,
        });
      }
    }

    // Caliper assembly positioned at upper-front quadrant (clearly visible both with Ban ON and Ban OFF!)
    const calPivot = new THREE.Group();
    calPivot.position.set(rotorX, discY, 0);
    calPivot.rotation.x = -0.3;
    root.add(calPivot);

    const cgBracket = new THREE.Group();
    cgBracket.userData.partId = 'bracket';
    calPivot.add(cgBracket);

    const cgHardware = new THREE.Group();
    cgHardware.userData.partId = 'hardware';
    calPivot.add(cgHardware);

    const cgPad = new THREE.Group();
    cgPad.userData.partId = 'pad';
    calPivot.add(cgPad);

    const cgPin = new THREE.Group();
    cgPin.userData.partId = 'guidepin';
    calPivot.add(cgPin);

    const cgCaliper = new THREE.Group();
    cgCaliper.userData.partId = 'caliper';
    calPivot.add(cgCaliper);

    const cgBleed = new THREE.Group();
    cgBleed.userData.partId = 'bleeder';
    calPivot.add(cgBleed);

    // 2. CALIPER BRACKET / CARRIER
    addPartMesh(cgBracket, new THREE.BoxGeometry(0.11, 0.76, 0.17), AUTO.castIron, 'bracket', {
      pos: [-0.21, 0, 0.58],
      metalness: 0.7,
      roughness: 0.54,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    for (const sy of [-0.33, 0.33]) {
      addPartMesh(cgBracket, new THREE.BoxGeometry(0.43, 0.11, 0.25), AUTO.castIron, 'bracket', {
        pos: [0.02, sy, 0.7],
        metalness: 0.7,
        roughness: 0.54,
        matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
      });
      addPartMesh(cgBracket, new THREE.BoxGeometry(0.08, 0.13, 0.2), AUTO.castIron, 'bracket', {
        pos: [0.19, sy, 0.62],
        metalness: 0.7,
        roughness: 0.54,
      });
      addPartMesh(cgBracket, new THREE.CylinderGeometry(0.044, 0.044, 0.12, 6), AUTO.chromeSteel, 'bracket', {
        pos: [-0.3, sy * 0.78, 0.54],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.92,
        roughness: 0.18,
      });
    }

    // 3. STAINLESS BRAKE HARDWARE
    for (const sy of [-0.27, 0.27]) {
      addPartMesh(cgHardware, new THREE.BoxGeometry(0.39, 0.024, 0.2), AUTO.chromeSteel, 'hardware', {
        pos: [0.02, sy, 0.68],
        metalness: 0.94,
        roughness: 0.16,
      });
      addPartMesh(cgHardware, new THREE.BoxGeometry(0.025, 0.06, 0.18), AUTO.chromeSteel, 'hardware', {
        pos: [0.21, sy, 0.67],
        metalness: 0.94,
        roughness: 0.16,
      });
    }

    // 4. CURVED-ARC REAL BRAKE PADS
    const buildBrakePad = (sideSign: 1 | -1) => {
      const padHolder = new THREE.Group();
      const padArcSpan = 0.52;
      const backGeo = createArcPlateGeometry(0.5, 0.79, -padArcSpan, padArcSpan, 0.032, 0.006, 18);
      backGeo.rotateY(Math.PI / 2);
      addPartMesh(padHolder, backGeo, AUTO.padBacking, 'pad', {
        pos: [sideSign * 0.036, 0, 0],
        metalness: 0.52,
        roughness: 0.48,
      });
      for (const halfSign of [-1, 1]) {
        const a0 = halfSign > 0 ? 0.03 : -padArcSpan + 0.04;
        const a1 = halfSign > 0 ? padArcSpan - 0.04 : -0.03;
        const fricGeo = createArcPlateGeometry(0.52, 0.77, a0, a1, 0.048, 0.008, 12);
        fricGeo.rotateY(Math.PI / 2);
        addPartMesh(padHolder, fricGeo, AUTO.padFriction, 'pad', {
          pos: [0, 0, 0],
          metalness: 0.14,
          roughness: 0.88,
          matOpts: {
            map: tex.frictionPadMap,
            bumpMap: tex.frictionPadBump,
            bumpScale: 0.015,
          },
        });
      }
      cgPad.add(padHolder);
      return padHolder;
    };
    const innerPad = buildBrakePad(-1);
    const outerPad = buildBrakePad(1);

    // 5. GUIDE PINS & ACCORDION RUBBER BOOTS
    if (caliperVariant === 'floating') {
      for (const sy of [-0.33, 0.33]) {
        addPartMesh(cgPin, new THREE.CylinderGeometry(0.034, 0.034, 0.34, 14), AUTO.chromeSteel, 'guidepin', {
          pos: [-0.14, sy, 0.74],
          rot: [0, 0, Math.PI / 2],
          metalness: 0.95,
          roughness: 0.14,
        });
        addPartMesh(cgPin, new THREE.CylinderGeometry(0.052, 0.052, 0.055, 6), AUTO.chromeSteel, 'guidepin', {
          pos: [-0.31, sy, 0.74],
          rot: [0, 0, Math.PI / 2],
          metalness: 0.94,
          roughness: 0.16,
        });
        addPartMesh(cgPin, createAccordionBootGeometry(0.14, 0.042, 0.062, 4), AUTO.rubberBoot, 'guidepin', {
          pos: [-0.07, sy, 0.74],
          rot: [0, 0, Math.PI / 2],
          metalness: 0.04,
          roughness: 0.84,
        });
      }
    }

    // 6. SCULPTED BRAKE CALIPER HOUSING (Rounded OEM Bridge + Piston + Banjo Inlet)
    const calBodyGroup = new THREE.Group();
    cgCaliper.add(calBodyGroup);
    const isSportCaliper = caliperVariant === 'fixed' || kind === 'fade' || kind === 'drag';
    const calColor = isSportCaliper ? AUTO.caliperRed : AUTO.caliperCast;
    const calMetal = isSportCaliper ? 0.48 : 0.78;
    const calRough = isSportCaliper ? 0.26 : 0.36;
    const calBump = isSportCaliper ? 0.004 : 0.011;

    const bridgeArcGeo = createArcPlateGeometry(0.81, 0.895, -0.56, 0.56, 0.45, 0.022, 22);
    bridgeArcGeo.rotateY(Math.PI / 2);
    addPartMesh(calBodyGroup, bridgeArcGeo, calColor, 'caliper', {
      pos: [0.01, 0, 0],
      metalness: calMetal,
      roughness: calRough,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: calBump },
    });
    for (const sy of [-0.2, 0.2]) {
      addPartMesh(calBodyGroup, new THREE.BoxGeometry(0.47, 0.09, 0.11), calColor, 'caliper', {
        pos: [0.01, sy, 0.87],
        metalness: calMetal,
        roughness: calRough,
      });
    }

    if (caliperVariant === 'floating') {
      addPartMesh(calBodyGroup, new THREE.CylinderGeometry(0.195, 0.21, 0.23, 26), calColor, 'caliper', {
        pos: [-0.21, 0, 0.65],
        rot: [0, 0, Math.PI / 2],
        metalness: calMetal,
        roughness: calRough,
        matOpts: { bumpMap: tex.castMetalBump, bumpScale: calBump },
      });
      addPartMesh(calBodyGroup, new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24), AUTO.chromeSteel, 'caliper', {
        pos: [-0.1, 0, 0.65],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.96,
        roughness: 0.12,
      });
      addPartMesh(calBodyGroup, new THREE.TorusGeometry(0.145, 0.022, 10, 24), AUTO.rubberBoot, 'caliper', {
        pos: [-0.12, 0, 0.65],
        rot: [0, Math.PI / 2, 0],
        metalness: 0.04,
        roughness: 0.84,
      });
      // Outboard twin curved reaction fingers + sculpted outer face plate
      const outerClawGeo = createArcPlateGeometry(0.56, 0.85, -0.42, 0.42, 0.075, 0.016, 16);
      outerClawGeo.rotateY(Math.PI / 2);
      addPartMesh(calBodyGroup, outerClawGeo, calColor, 'caliper', {
        pos: [0.22, 0, 0],
        metalness: calMetal,
        roughness: calRough,
        matOpts: { bumpMap: tex.castMetalBump, bumpScale: calBump },
      });
      for (const sy of [-0.33, 0.33]) {
        addPartMesh(calBodyGroup, new THREE.CylinderGeometry(0.075, 0.075, 0.1, 16), calColor, 'caliper', {
          pos: [-0.24, sy, 0.74],
          rot: [0, 0, Math.PI / 2],
          metalness: calMetal,
          roughness: calRough,
        });
      }
    } else {
      for (const sx of [-0.2, 0.22]) {
        for (const sy of [-0.18, 0.18]) {
          addPartMesh(calBodyGroup, new THREE.CylinderGeometry(0.14, 0.15, 0.18, 22), calColor, 'caliper', {
            pos: [sx, sy, 0.66],
            rot: [0, 0, Math.PI / 2],
            metalness: calMetal,
            roughness: calRough,
          });
          addPartMesh(calBodyGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6), AUTO.chromeSteel, 'caliper', {
            pos: [sx + (sx > 0 ? 0.095 : -0.095), sy * 1.48, 0.8],
            rot: [0, 0, Math.PI / 2],
            metalness: 0.95,
            roughness: 0.14,
          });
        }
      }
      const crossCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.24, -0.35, 0.74),
        new THREE.Vector3(0.0, -0.43, 0.88),
        new THREE.Vector3(0.24, -0.35, 0.74),
      ]);
      addPartMesh(calBodyGroup, new THREE.TubeGeometry(crossCurve, 18, 0.018, 10, false), AUTO.chromeSteel, 'caliper', {
        metalness: 0.94,
        roughness: 0.16,
      });
    }
    // Banjo hydraulic inlet bolt on rear of caliper housing
    addPartMesh(calBodyGroup, new THREE.CylinderGeometry(0.052, 0.052, 0.09, 6), AUTO.brass, 'caliper', {
      pos: [-0.34, -0.08, 0.65],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.9,
      roughness: 0.22,
    });

    // 7. BRASS HEX BLEEDER VALVE + RUBBER CAP
    addPartMesh(cgBleed, new THREE.CylinderGeometry(0.045, 0.052, 0.09, 6), AUTO.brass, 'bleeder', {
      pos: [-0.21, 0.27, 0.85],
      rot: [0.5, 0, 0.3],
      metalness: 0.88,
      roughness: 0.24,
    });
    addPartMesh(cgBleed, new THREE.CylinderGeometry(0.025, 0.034, 0.11, 14), AUTO.brass, 'bleeder', {
      pos: [-0.23, 0.34, 0.89],
      rot: [0.5, 0, 0.3],
      metalness: 0.88,
      roughness: 0.24,
    });
    addPartMesh(cgBleed, new THREE.CylinderGeometry(0.03, 0.032, 0.07, 14), AUTO.rubberDark, 'bleeder', {
      pos: [-0.245, 0.39, 0.92],
      rot: [0.5, 0, 0.3],
      metalness: 0.05,
      roughness: 0.84,
    });

    if (kind === 'fade') {
      const gFadePedal = getPartGroup('pedal');
      const feedCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.26, discY + 0.08, 0.58),
        new THREE.Vector3(-0.62, discY - 0.18, 0.52),
        new THREE.Vector3(-0.88, 0.65, 0.34),
        new THREE.Vector3(-1.12, 0.38, 0.2),
      ]);
      addPartMesh(gFadePedal, new THREE.TubeGeometry(feedCurve, 26, 0.032, 12, false), AUTO.rubberDark, 'pedal', {
        metalness: 0.12,
        roughness: 0.72,
        matOpts: { bumpMap: tex.knurledBump, bumpScale: 0.01 },
      });
      addPartMesh(gFadePedal, new THREE.CylinderGeometry(0.14, 0.14, 0.36, 20), AUTO.castAluminum, 'pedal', {
        pos: [-1.18, 0.34, 0.2],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.8,
        roughness: 0.32,
      });
      addPartMesh(gFadePedal, new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20), AUTO.brass, 'pedal', {
        pos: [-1.18, 0.52, 0.2],
        metalness: 0.88,
        roughness: 0.24,
      });
    }

    partGroups.set('bracket', cgBracket);
    partGroups.set('hardware', cgHardware);
    partGroups.set('pad', cgPad);
    partGroups.set('guidepin', cgPin);
    partGroups.set('caliper', cgCaliper);
    partGroups.set('bleeder', cgBleed);
    root.remove(gBracket, gHardware, gPad, gPin, gCaliper, gBleed);

    updateImpl = (state, elapsed) => {
      rotorSpin.rotation.x = state.wheelAngle;
      discWheel.wheelSpin.rotation.x = state.wheelAngle;
      const wheelVisible = state.showWheel ?? true;
      discWheel.wheelGroup.visible = wheelVisible;
      discWheel.rollerGroup.visible = wheelVisible;

      const effClamp = kind === 'drag' && state.dragFaultActive ? Math.max(0.88, state.pedal) : state.pedal;
      const ex = state.explode;

      discWheel.wheelGroup.position.x = 0.24 + ex * 1.12;

      const padGap = 0.115 - effClamp * 0.025 + ex * 0.18;
      innerPad.position.x = -padGap;
      outerPad.position.x = padGap;
      cgCaliper.position.x = (caliperVariant === 'floating' ? -effClamp * 0.022 : 0) + ex * 0.42;
      cgPin.position.x = -ex * 0.34;
      cgBracket.position.x = -ex * 0.18;
      cgHardware.position.y = ex * 0.26;
      cgBleed.position.set(ex * 0.42, ex * 0.24, ex * 0.12);
      gRotor.position.x = -ex * 0.12;

      let heat = 0;
      if (kind === 'fade') {
        heat = THREE.MathUtils.clamp((state.tempC - 110) / 220, 0, 1);
      } else if (kind === 'drag' && state.dragFaultActive) {
        heat = 0.52 + Math.sin(elapsed * 4.2) * 0.08;
      }
      for (const fm of discFaceMeshes) {
        const m = fm.material as THREE.MeshStandardMaterial;
        if (heat > 0.03) {
          m.emissive.setRGB(heat * 0.95, heat * heat * 0.28, heat * heat * heat * 0.04);
          m.emissiveIntensity = heat * 1.2;
        }
      }
    };
  }

  // ============================================================================
  // 3. RIG DRUM — Realistic Car Tire + Stationary Front-Open Cutaway Finned Drum
  //    (100% Clear Inspection of Shoes, Riveted Linings, Helical Coiled Springs!)
  // ============================================================================
  else if (kind === 'drum') {
    addStudioPlinth(4.4, 4.0);
    const drumVariant = opts.drumVariant ?? 'simpleks';

    const gDrum = getPartGroup('drum');
    const gLining = getPartGroup('lining');
    const gShoe = getPartGroup('shoe');
    const gSpring = getPartGroup('returnspring');
    const gHold = getPartGroup('holddown');
    const gCyl = getPartGroup('wheelcyl');
    const gBleed = getPartGroup('bleednipple');
    const gAdj = getPartGroup('adjuster');

    const drumY = wheelCenterY;
    const plateZ = -0.36;
    const shoeZ = -0.17;

    const drumWheel = buildRealCarWheelAssembly(root, tex, disposables, {
      axis: 'z',
      centerY: drumY,
      hubOffset: 0.14,
    });

    // Rear axle spindle stand
    addPartMesh(root, new THREE.CylinderGeometry(0.18, 0.2, 0.34, 24), AUTO.knuckleIron, null, {
      pos: [0, drumY, plateZ - 0.18],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.68,
      roughness: 0.52,
    });
    addPartMesh(root, new THREE.BoxGeometry(0.32, drumY - 0.12, 0.18), AUTO.knuckleIron, null, {
      pos: [0, (drumY - 0.12) * 0.5, plateZ - 0.24],
      metalness: 0.65,
      roughness: 0.55,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    addPartMesh(root, new THREE.BoxGeometry(0.62, 0.08, 0.44), AUTO.benchEdge, null, {
      pos: [0, 0.04, plateZ - 0.22],
      metalness: 0.6,
      roughness: 0.45,
    });

    // Stamped galvanized-iron circular Backing Plate (medium-light steel so internal dark linings & springs pop!)
    const bpPts: THREE.Vector2[] = [
      new THREE.Vector2(0.14, -0.05),
      new THREE.Vector2(0.42, -0.05),
      new THREE.Vector2(0.46, -0.015),
      new THREE.Vector2(0.76, -0.015),
      new THREE.Vector2(0.84, 0.03),
      new THREE.Vector2(0.87, 0.03),
      new THREE.Vector2(0.87, -0.04),
      new THREE.Vector2(0.76, -0.05),
      new THREE.Vector2(0.14, -0.08),
    ];
    addPartMesh(root, new THREE.LatheGeometry(bpPts, 48), 0x7b8590, null, {
      pos: [0, drumY, plateZ],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.72,
      roughness: 0.44,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.008 },
    });
    addPartMesh(root, new THREE.CylinderGeometry(0.14, 0.16, 0.34, 24), AUTO.castIron, null, {
      pos: [0, drumY, shoeZ + 0.02],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.75,
      roughness: 0.42,
    });
    addPartMesh(root, new THREE.CylinderGeometry(0.068, 0.068, 0.24, 16), AUTO.chromeSteel, null, {
      pos: [0, drumY - 0.56, shoeZ],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.9,
      roughness: 0.22,
    });

    // 1. FINNED CAST-IRON CUTAWAY BRAKE DRUM SHELL
    // Stationary 195° rear-upper cutaway shell keeps the entire front-facing internal drum mechanism 100% visible!
    const drumOuterR = 0.82;
    const drumInnerR = 0.755;
    const drumCutawayProfile: THREE.Vector2[] = [
      new THREE.Vector2(drumInnerR, -0.17),
      new THREE.Vector2(drumInnerR, 0.16),
      new THREE.Vector2(drumOuterR, 0.18),
      // Cast outer radial cooling fins!
      new THREE.Vector2(drumOuterR + 0.034, 0.13),
      new THREE.Vector2(drumOuterR, 0.08),
      new THREE.Vector2(drumOuterR + 0.036, 0.02),
      new THREE.Vector2(drumOuterR, -0.04),
      new THREE.Vector2(drumOuterR + 0.034, -0.1),
      new THREE.Vector2(drumOuterR, -0.16),
      new THREE.Vector2(drumInnerR, -0.17),
    ];
    // Open front-right sector cleanly toward the 3/4 viewer (wrapping back-left & top-left 205°)
    addPartMesh(
      gDrum,
      new THREE.LatheGeometry(drumCutawayProfile, 44, Math.PI * 0.75, Math.PI * 1.15),
      AUTO.castIron,
      'drum',
      {
        pos: [0, drumY, shoeZ],
        rot: [Math.PI / 2, 0, 0],
        metalness: 0.74,
        roughness: 0.44,
        matOpts: {
          side: THREE.DoubleSide,
          bumpMap: tex.castMetalBump,
          bumpScale: 0.012,
        },
      },
    );

    // Spinning drum hub flange + 5 chrome lug studs + thin outer rotating timing ring so rotation is clearly visible!
    const drumSpin = new THREE.Group();
    drumSpin.position.set(0, drumY, shoeZ);
    gDrum.add(drumSpin);
    addPartMesh(drumSpin, new THREE.CylinderGeometry(0.28, 0.3, 0.075, 32), AUTO.castIronLight, 'drum', {
      pos: [0, 0, 0.24],
      rot: [Math.PI / 2, 0, 0],
      metalness: 0.78,
      roughness: 0.38,
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
      addPartMesh(drumSpin, new THREE.CylinderGeometry(0.024, 0.026, 0.16, 12), AUTO.chromeSteel, 'drum', {
        pos: [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.32],
        rot: [Math.PI / 2, 0, 0],
        metalness: 0.94,
        roughness: 0.18,
      });
    }
    // Thin machined steel rear rotating drum rim collar (shows continuous rotation around shoes!)
    addPartMesh(drumSpin, new THREE.TorusGeometry(drumOuterR - 0.02, 0.024, 10, 48), AUTO.castIronLight, 'drum', {
      pos: [0, 0, -0.15],
      metalness: 0.8,
      roughness: 0.34,
    });

    // 2. DUAL-PISTON CAST-ALUMINUM WHEEL CYLINDER + ACCORDION RUBBER BOOTS
    const buildWheelCyl = (yPos: number) => {
      addPartMesh(gCyl, new THREE.CylinderGeometry(0.115, 0.115, 0.44, 24), AUTO.castAluminum, 'wheelcyl', {
        pos: [0, yPos, shoeZ],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.82,
        roughness: 0.32,
        matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
      });
      addPartMesh(gCyl, new THREE.CylinderGeometry(0.132, 0.132, 0.14, 20), AUTO.castAluminum, 'wheelcyl', {
        pos: [0, yPos, shoeZ],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.82,
        roughness: 0.32,
      });
      const leftPin = new THREE.Group();
      leftPin.position.set(-0.26, yPos, shoeZ);
      addPartMesh(leftPin, createAccordionBootGeometry(0.11, 0.078, 0.115, 3), AUTO.rubberBoot, 'wheelcyl', {
        rot: [0, 0, Math.PI / 2],
        metalness: 0.04,
        roughness: 0.84,
      });
      addPartMesh(leftPin, new THREE.CylinderGeometry(0.042, 0.042, 0.12, 14), AUTO.chromeSteel, 'wheelcyl', {
        pos: [-0.075, 0, 0],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.94,
        roughness: 0.16,
      });
      gCyl.add(leftPin);

      const rightPin = new THREE.Group();
      rightPin.position.set(0.26, yPos, shoeZ);
      addPartMesh(rightPin, createAccordionBootGeometry(0.11, 0.078, 0.115, 3), AUTO.rubberBoot, 'wheelcyl', {
        rot: [0, 0, Math.PI / 2],
        metalness: 0.04,
        roughness: 0.84,
      });
      addPartMesh(rightPin, new THREE.CylinderGeometry(0.042, 0.042, 0.12, 14), AUTO.chromeSteel, 'wheelcyl', {
        pos: [0.075, 0, 0],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.94,
        roughness: 0.16,
      });
      gCyl.add(rightPin);
      return { leftPin, rightPin };
    };

    const topCyl = buildWheelCyl(drumY + 0.54);
    const hasBottomCyl = drumVariant === 'dupleks' || drumVariant === 'duodupleks';
    const botCyl = hasBottomCyl ? buildWheelCyl(drumY - 0.54) : null;

    // 3. BRASS BLEED NIPPLE + CAP
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.036, 0.042, 0.08, 6), AUTO.brass, 'bleednipple', {
      pos: [0.08, drumY + 0.68, plateZ - 0.02],
      rot: [-0.4, 0, -0.22],
      metalness: 0.88,
      roughness: 0.24,
    });
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.022, 0.028, 0.1, 12), AUTO.brass, 'bleednipple', {
      pos: [0.1, drumY + 0.74, plateZ - 0.05],
      rot: [-0.4, 0, -0.22],
      metalness: 0.88,
      roughness: 0.24,
    });
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.026, 0.026, 0.055, 12), AUTO.rubberDark, 'bleednipple', {
      pos: [0.11, drumY + 0.78, plateZ - 0.07],
      rot: [-0.4, 0, -0.22],
      metalness: 0.05,
      roughness: 0.84,
    });

    // 4. STAR-WHEEL SHOE ADJUSTER
    const adjY = hasBottomCyl ? drumY - 0.34 : drumY - 0.44;
    addPartMesh(gAdj, new THREE.CylinderGeometry(0.036, 0.036, 0.72, 16), AUTO.galvSteel, 'adjuster', {
      pos: [0, adjY, shoeZ + 0.03],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.85,
      roughness: 0.3,
    });
    addPartMesh(gAdj, new THREE.CylinderGeometry(0.085, 0.085, 0.07, 14), AUTO.brass, 'adjuster', {
      pos: [0, adjY, shoeZ + 0.03],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.88,
      roughness: 0.26,
    });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      addPartMesh(gAdj, new THREE.BoxGeometry(0.068, 0.025, 0.03), AUTO.brass, 'adjuster', {
        pos: [0, adjY + Math.cos(a) * 0.092, shoeZ + 0.03 + Math.sin(a) * 0.092],
        rot: [a, 0, 0],
        metalness: 0.88,
        roughness: 0.26,
      });
    }
    addPartMesh(gAdj, new THREE.BoxGeometry(0.04, 0.22, 0.025), AUTO.galvSteel, 'adjuster', {
      pos: [0.1, adjY + 0.09, shoeZ + 0.08],
      rot: [0, 0, 0.4],
      metalness: 0.84,
      roughness: 0.32,
    });

    // 5. CURVED CRESCENT T-SECTION STEEL BRAKE SHOES + RIVETED FRICTION LININGS
    const leftShoePivot = new THREE.Group();
    leftShoePivot.position.set(-0.14, drumY - 0.56, shoeZ);
    gShoe.add(leftShoePivot);

    const rightShoePivot = new THREE.Group();
    rightShoePivot.position.set(0.14, drumY - 0.56, shoeZ);
    gShoe.add(rightShoePivot);

    const buildShoeAndLining = (side: 'left' | 'right') => {
      const isLeft = side === 'left';
      const pivot = isLeft ? leftShoePivot : rightShoePivot;
      const pivotOffsetX = isLeft ? 0.14 : -0.14;
      const pivotOffsetY = 0.56;
      const aStart = isLeft ? Math.PI * 0.62 : -Math.PI * 0.38;
      const aEnd = isLeft ? Math.PI * 1.38 : Math.PI * 0.38;

      const webGeo = createArcPlateGeometry(0.49, 0.65, aStart, aEnd, 0.042, 0.006, 22);
      addPartMesh(pivot, webGeo, AUTO.galvSteel, 'shoe', {
        pos: [pivotOffsetX, pivotOffsetY, 0],
        metalness: 0.82,
        roughness: 0.34,
      });
      const rimTableGeo = createArcPlateGeometry(0.64, 0.68, aStart, aEnd, 0.24, 0.004, 24);
      addPartMesh(pivot, rimTableGeo, AUTO.castIronLight, 'shoe', {
        pos: [pivotOffsetX, pivotOffsetY, 0],
        metalness: 0.78,
        roughness: 0.38,
      });

      const liningArcGeo = createArcPlateGeometry(0.682, 0.738, aStart + 0.05, aEnd - 0.05, 0.23, 0.006, 24);
      const liningHolder = new THREE.Group();
      liningHolder.position.set(isLeft ? -0.14 : 0.14, drumY - 0.56, shoeZ);
      addPartMesh(liningHolder, liningArcGeo, AUTO.padFriction, 'lining', {
        pos: [pivotOffsetX, pivotOffsetY, 0],
        metalness: 0.14,
        roughness: 0.88,
        matOpts: {
          map: tex.frictionPadMap,
          bumpMap: tex.frictionPadBump,
          bumpScale: 0.016,
        },
      });
      for (let rIdx = 0; rIdx < 5; rIdx++) {
        const ang = aStart + 0.16 + (rIdx / 4) * (aEnd - aStart - 0.32);
        for (const rz of [-0.055, 0.055]) {
          addPartMesh(liningHolder, new THREE.CylinderGeometry(0.017, 0.017, 0.018, 10), AUTO.copperWasher, 'lining', {
            pos: [pivotOffsetX + Math.cos(ang) * 0.735, pivotOffsetY + Math.sin(ang) * 0.735, rz],
            rot: [0, 0, ang - Math.PI / 2],
            metalness: 0.88,
            roughness: 0.26,
          });
        }
      }
      gLining.add(liningHolder);
      return liningHolder;
    };

    const leftLiningPivot = buildShoeAndLining('left');
    const rightLiningPivot = buildShoeAndLining('right');

    // 6. HOLD-DOWN PIN, HELICAL COIL SPRING & SLOTTED CUP RETAINER
    for (const sx of [-0.57, 0.57]) {
      addPartMesh(gHold, new THREE.CylinderGeometry(0.088, 0.074, 0.028, 18), AUTO.galvSteel, 'holddown', {
        pos: [sx, drumY, shoeZ + 0.125],
        rot: [Math.PI / 2, 0, 0],
        metalness: 0.86,
        roughness: 0.28,
      });
      const holdCoil = createHelixSpringGeometry(0.11, 0.05, 0.011, 4.5, 0.01);
      holdCoil.rotateY(Math.PI / 2);
      addPartMesh(gHold, holdCoil, AUTO.springSteel, 'holddown', {
        pos: [sx, drumY, shoeZ + 0.065],
        metalness: 0.88,
        roughness: 0.26,
      });
      addPartMesh(gHold, new THREE.BoxGeometry(0.055, 0.018, 0.05), AUTO.chromeSteel, 'holddown', {
        pos: [sx, drumY, shoeZ + 0.142],
        metalness: 0.94,
        roughness: 0.16,
      });
    }

    // 7. TRUE 3D HELICAL COILED STEEL SHOE RETURN SPRINGS
    const topSpringMesh = addPartMesh(
      gSpring,
      createHelixSpringGeometry(0.96, 0.052, 0.014, 14, 0.13),
      AUTO.springCopper,
      'returnspring',
      {
        pos: [0, drumY + 0.34, shoeZ + 0.06],
        metalness: 0.78,
        roughness: 0.28,
      },
    );
    const botSpringMesh = addPartMesh(
      gSpring,
      createHelixSpringGeometry(0.84, 0.042, 0.012, 12, 0.11),
      AUTO.springSteel,
      'returnspring',
      {
        pos: [0, drumY - 0.32, shoeZ + 0.06],
        metalness: 0.86,
        roughness: 0.26,
      },
    );

    updateImpl = (state) => {
      drumSpin.rotation.z = -state.wheelAngle;
      drumWheel.wheelSpin.rotation.z = -state.wheelAngle;
      const wheelVisible = state.showWheel ?? true;
      drumWheel.wheelGroup.visible = wheelVisible;
      drumWheel.rollerGroup.visible = wheelVisible;

      const p = state.pedal;
      const ex = state.explode;

      drumWheel.wheelGroup.position.z = 0.14 + ex * 1.15;

      topCyl.leftPin.position.x = -0.26 - p * 0.065;
      topCyl.rightPin.position.x = 0.26 + p * 0.065;
      if (botCyl) {
        botCyl.leftPin.position.x = -0.26 - p * 0.05;
        botCyl.rightPin.position.x = 0.26 + p * 0.05;
      }

      leftShoePivot.rotation.z = p * 0.085;
      rightShoePivot.rotation.z = -p * 0.085;
      leftLiningPivot.rotation.z = p * 0.085;
      rightLiningPivot.rotation.z = -p * 0.085;

      gDrum.position.z = ex * 0.62;
      gLining.position.z = ex * 0.34;
      gSpring.position.z = ex * 0.22;
      gHold.position.z = ex * 0.28;
      topSpringMesh.scale.x = 1 + p * 0.14;
      botSpringMesh.scale.x = 1 + p * 0.06;
    };
  }

  // ============================================================================
  // 4. RIG HYDRAULIC — Realistic Cutaway Diagnostic Test Bench + Bleed Catch Bottle
  // ============================================================================
  else {
    addStudioPlinth(5.6, 2.7);

    const gRes = getPartGroup('reservoir');
    const gPipe = getPartGroup('pipe');
    const gBleed = getPartGroup('bleeder');
    const gPad = getPartGroup('pad');

    addPartMesh(root, new THREE.BoxGeometry(0.45, 0.56, 0.42), AUTO.knuckleIron, null, {
      pos: [-1.85, 0.28, 0],
      metalness: 0.65,
      roughness: 0.52,
    });
    addPartMesh(root, new THREE.BoxGeometry(0.45, 0.46, 0.52), AUTO.knuckleIron, null, {
      pos: [1.56, 0.23, 0],
      metalness: 0.65,
      roughness: 0.52,
    });

    // 1. MASTER CYLINDER + POLYPROPYLENE RESERVOIR
    const mcPts: THREE.Vector2[] = [
      new THREE.Vector2(0, -0.44),
      new THREE.Vector2(0.16, -0.44),
      new THREE.Vector2(0.185, -0.38),
      new THREE.Vector2(0.185, 0.36),
      new THREE.Vector2(0.215, 0.42),
      new THREE.Vector2(0, 0.42),
    ];
    addPartMesh(gRes, new THREE.LatheGeometry(mcPts, 28), AUTO.castAluminum, 'reservoir', {
      pos: [-1.85, 0.66, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.8,
      roughness: 0.34,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    for (const gx of [-2.05, -1.65]) {
      addPartMesh(gRes, new THREE.CylinderGeometry(0.07, 0.075, 0.07, 14), AUTO.rubberDark, 'reservoir', {
        pos: [gx, 0.86, 0],
        metalness: 0.04,
        roughness: 0.85,
      });
    }
    addPartMesh(gRes, new THREE.BoxGeometry(0.74, 0.46, 0.38), AUTO.polyTank, 'reservoir', {
      pos: [-1.85, 1.12, 0],
      metalness: 0.05,
      roughness: 0.24,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.42, depthWrite: false },
    });
    const resFluid = addPartMesh(gRes, new THREE.BoxGeometry(0.66, 0.34, 0.31), AUTO.dotFluid, 'reservoir', {
      pos: [-1.85, 1.06, 0],
      metalness: 0.05,
      roughness: 0.12,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.88 },
    });
    addPartMesh(gRes, new THREE.CylinderGeometry(0.145, 0.145, 0.085, 22), AUTO.rubberDark, 'reservoir', {
      pos: [-1.85, 1.41, 0],
      metalness: 0.08,
      roughness: 0.62,
      matOpts: { bumpMap: tex.rubberRibBump, bumpScale: 0.016 },
    });

    // 2. BOROSILICATE GLASS INSPECTION LINE + HIGH-CONTRAST AIR BUBBLES + WET LEAK PUDDLE
    const lineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.38, 0.66, 0),
      new THREE.Vector3(-0.46, 0.66, 0.22),
      new THREE.Vector3(0.42, 0.78, 0.16),
      new THREE.Vector3(1.12, 0.94, 0),
    ]);
    for (const u of [0.02, 0.58, 0.96]) {
      const pt = lineCurve.getPointAt(u);
      addPartMesh(gPipe, new THREE.CylinderGeometry(0.088, 0.088, 0.14, 6), AUTO.brass, 'pipe', {
        pos: [pt.x, pt.y, pt.z],
        rot: [0, 0, Math.PI / 2],
        metalness: 0.88,
        roughness: 0.24,
      });
    }
    addPartMesh(gPipe, new THREE.TubeGeometry(lineCurve, 42, 0.095, 18, false), AUTO.glassClear, 'pipe', {
      metalness: 0.12,
      roughness: 0.08,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.32, depthWrite: false },
    });
    const innerFluid = addPartMesh(gPipe, new THREE.TubeGeometry(lineCurve, 42, 0.064, 14, false), AUTO.dotFluid, 'pipe', {
      metalness: 0.05,
      roughness: 0.12,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.72 },
    });

    // High-contrast glossy silver-white air bubbles clearly visible inside golden DOT fluid!
    const bubbleMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const bm = addPartMesh(gPipe, new THREE.SphereGeometry(0.068, 18, 18), 0xffffff, 'pipe', {
        metalness: 0.1,
        roughness: 0.04,
        castShadow: false,
        matOpts: {
          emissive: 0xbae6fd,
          emissiveIntensity: 0.55,
        },
      });
      bubbleMeshes.push(bm);
    }

    const leakDrop = addPartMesh(gPipe, new THREE.SphereGeometry(0.058, 14, 14), AUTO.dotLeak, 'pipe', {
      scale: [0.85, 1.25, 0.85],
      metalness: 0.1,
      roughness: 0.08,
      matOpts: { emissive: 0x7f1d1d, emissiveIntensity: 0.25 },
    });
    const leakPuddle = addPartMesh(gPipe, new THREE.CylinderGeometry(0.32, 0.35, 0.012, 24), AUTO.dotLeak, 'pipe', {
      pos: [0.42, 0.008, 0.16],
      metalness: 0.15,
      roughness: 0.08,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.82 },
    });

    // 3. MACHINED ROTOR + WEARABLE BRAKE PAD + CONTOURED CALIPER + BLEEDER DRAIN HOSE & CATCH BOTTLE
    const rotorSpin = new THREE.Group();
    rotorSpin.position.set(1.9, 0.98, 0);
    gPad.add(rotorSpin);
    addPartMesh(rotorSpin, new THREE.CylinderGeometry(0.84, 0.84, 0.13, 48), AUTO.rotorSteel, 'pad', {
      rot: [0, 0, Math.PI / 2],
      metalness: 0.9,
      roughness: 0.23,
      matOpts: { map: tex.rotorFaceMap, bumpMap: tex.rotorFaceBump, bumpScale: 0.008 },
    });
    addPartMesh(rotorSpin, new THREE.CylinderGeometry(0.38, 0.4, 0.22, 32), AUTO.castIron, 'pad', {
      pos: [0.08, 0, 0],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.7,
      roughness: 0.5,
    });

    const padAssembly = new THREE.Group();
    padAssembly.position.set(1.68, 0.98, 0.46);
    gPad.add(padAssembly);
    addPartMesh(padAssembly, new THREE.BoxGeometry(0.045, 0.56, 0.38), AUTO.padBacking, 'pad', {
      pos: [-0.055, 0, 0],
      metalness: 0.55,
      roughness: 0.46,
    });
    const padLiningMesh = addPartMesh(padAssembly, new THREE.BoxGeometry(0.085, 0.52, 0.34), AUTO.padFriction, 'pad', {
      pos: [0.01, 0, 0],
      metalness: 0.14,
      roughness: 0.88,
      matOpts: { map: tex.frictionPadMap, bumpMap: tex.frictionPadBump, bumpScale: 0.016 },
    });
    addPartMesh(padAssembly, new THREE.BoxGeometry(0.095, 0.045, 0.025), AUTO.chromeSteel, 'pad', {
      pos: [-0.01, -0.27, 0.14],
      metalness: 0.94,
      roughness: 0.16,
    });

    // Sculpted arched cast-aluminum caliper housing straddling the rotor!
    const hydBridgeGeo = createArcPlateGeometry(0.56, 0.82, -0.52, 0.52, 0.5, 0.02, 18);
    hydBridgeGeo.rotateY(Math.PI / 2);
    addPartMesh(gBleed, hydBridgeGeo, AUTO.castAluminum, 'bleeder', {
      pos: [1.56, 0.98, -0.45],
      metalness: 0.8,
      roughness: 0.34,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.2, 0.21, 0.28, 24), AUTO.castAluminum, 'bleeder', {
      pos: [1.26, 0.98, 0.12],
      rot: [0, 0, Math.PI / 2],
      metalness: 0.8,
      roughness: 0.34,
      matOpts: { bumpMap: tex.castMetalBump, bumpScale: 0.01 },
    });
    const bleedGroup = new THREE.Group();
    bleedGroup.position.set(1.36, 1.38, 0.12);
    gBleed.add(bleedGroup);
    addPartMesh(bleedGroup, new THREE.CylinderGeometry(0.055, 0.062, 0.11, 6), AUTO.brass, 'bleeder', {
      metalness: 0.88,
      roughness: 0.24,
    });
    addPartMesh(bleedGroup, new THREE.CylinderGeometry(0.028, 0.036, 0.14, 14), AUTO.brass, 'bleeder', {
      pos: [0, 0.11, 0],
      metalness: 0.88,
      roughness: 0.24,
    });
    // Clear vinyl bleeding catch hose running down into a realistic workshop catch bottle!
    const bleedHoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.17, 0),
      new THREE.Vector3(-0.08, 0.42, 0.14),
      new THREE.Vector3(-0.34, 0.36, 0.42),
      new THREE.Vector3(-0.46, -0.58, 0.56),
      new THREE.Vector3(-0.46, -1.04, 0.56),
    ]);
    addPartMesh(bleedGroup, new THREE.TubeGeometry(bleedHoseCurve, 30, 0.028, 10, false), AUTO.glassClear, 'bleeder', {
      metalness: 0.1,
      roughness: 0.1,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.52 },
    });

    // Translucent workshop bleeding catch bottle sitting right on the studio plinth!
    const bottleX = 1.36 - 0.46;
    const bottleZ = 0.12 + 0.56;
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.16, 0.17, 0.46, 22), AUTO.polyTank, 'bleeder', {
      pos: [bottleX, 0.23, bottleZ],
      metalness: 0.06,
      roughness: 0.18,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.42, depthWrite: false },
    });
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.145, 0.152, 0.16, 20), AUTO.dotFluid, 'bleeder', {
      pos: [bottleX, 0.1, bottleZ],
      metalness: 0.05,
      roughness: 0.12,
      castShadow: false,
      matOpts: { transparent: true, opacity: 0.86 },
    });
    addPartMesh(gBleed, new THREE.CylinderGeometry(0.095, 0.1, 0.065, 18), AUTO.rubberDark, 'bleeder', {
      pos: [bottleX, 0.49, bottleZ],
      metalness: 0.08,
      roughness: 0.62,
    });

    updateImpl = (state, elapsed) => {
      const p = state.pedal;
      const eff =
        state.hydraulicVariant === 'air'
          ? Math.max(0.28, 1 - state.airBubbles * 0.22)
          : state.hydraulicVariant === 'leak'
            ? 0.42
            : 1;
      rotorSpin.rotation.x = state.wheelAngle;
      padAssembly.position.x = 1.68 + p * eff * 0.095;
      bleedGroup.position.y = 1.38 + state.explode * 0.24;

      const isWorn = state.hydraulicVariant === 'worn';
      padLiningMesh.scale.x = isWorn ? 0.24 : 1.0;
      padLiningMesh.position.x = isWorn ? -0.022 : 0.01;

      const resMat = resFluid.material as THREE.MeshStandardMaterial;
      const tubeMat = innerFluid.material as THREE.MeshStandardMaterial;
      const isLeak = state.hydraulicVariant === 'leak';
      resFluid.scale.y = isLeak ? 0.34 : Math.max(0.58, 1 - p * 0.2);
      resFluid.position.y = 1.06 - (1 - resFluid.scale.y) * 0.16;
      resMat.color.setHex(isLeak ? AUTO.dotLeak : AUTO.dotFluid);
      tubeMat.color.setHex(isLeak ? AUTO.dotLeak : AUTO.dotFluid);

      bubbleMeshes.forEach((bm, idx) => {
        const active = state.hydraulicVariant === 'air' && idx < state.airBubbles;
        bm.visible = active;
        if (active) {
          const u = (0.18 + idx * 0.19 + Math.sin(elapsed * 2.2 + idx) * 0.035 + p * 0.08) % 0.94;
          lineCurve.getPointAt(u, bm.position);
          bm.scale.setScalar(1 - p * 0.46);
        }
      });

      leakDrop.visible = isLeak;
      leakPuddle.visible = isLeak;
      if (isLeak) {
        const dropPhase = (elapsed * 1.45) % 1;
        leakDrop.position.set(0.42, 0.72 - dropPhase * 0.7, 0.16);
        leakPuddle.scale.setScalar(0.85 + Math.sin(elapsed * 2.4) * 0.06);
      }
    };
  }

  const partAnchors: BuiltRigScene['partAnchors'] = {};
  root.updateMatrixWorld(true);
  partGroups.forEach((grp, id) => {
    const box = new THREE.Box3().setFromObject(grp);
    if (box.isEmpty()) return;
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.72);
    partAnchors[id] = {
      center,
      distance: Math.max(2.2, Math.min(4.8, maxDim * 2.2)),
      azDeg: kind === 'general' ? 30 : 44,
      polarDeg: 66,
    };
  });

  // Refined studio highlight — preserves genuine black enamel, rubber, aluminum & iron tones!
  const setHighlight = (selectedPart: string, hoveredPart: string | null) => {
    for (const h of highlights) {
      const isSel = h.partId === selectedPart;
      const isHov = h.partId === hoveredPart;
      if (isSel) {
        h.mat.emissive.setHex(0x0d9488);
        h.mat.emissiveIntensity = h.isDarkSurface ? 0.13 : 0.09;
      } else if (isHov) {
        h.mat.emissive.setHex(0x14b8a6);
        h.mat.emissiveIntensity = h.isDarkSurface ? 0.08 : 0.06;
      } else {
        h.mat.emissive.setHex(h.baseEmissive);
        h.mat.emissiveIntensity = h.baseEmissiveIntensity;
      }
    }
  };

  const defaultCamera =
    kind === 'general'
      ? {
          distance: 5.8,
          azDeg: 24,
          polarDeg: 68,
          target: new THREE.Vector3(-0.32, 0.98, 0.05),
        }
      : kind === 'hydraulic'
        ? {
            distance: 5.4,
            azDeg: 22,
            polarDeg: 68,
            target: new THREE.Vector3(0.0, 0.88, 0.08),
          }
        : kind === 'drum'
          ? {
              distance: 5.25,
              azDeg: 34,
              polarDeg: 68,
              target: new THREE.Vector3(0.0, wheelCenterY - 0.05, 0.0),
            }
          : {
              distance: 5.25,
              azDeg: 54,
              polarDeg: 68,
              target: new THREE.Vector3(0.08, wheelCenterY - 0.05, 0.04),
            };

  return {
    root,
    partAnchors,
    defaultCamera,
    update: (state, elapsed) => {
      updateImpl(state, elapsed);
    },
    setHighlight,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
