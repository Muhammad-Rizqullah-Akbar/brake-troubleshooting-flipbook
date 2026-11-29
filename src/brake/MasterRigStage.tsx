import * as React from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useBookLayout } from '../hooks/useViewportMode';
import { Plate } from '../components/iso/react/draw';
import { ImageZoomModal } from '../components/ZoomableImage';
import {
  CALIPER_TYPES,
  DISC_ROTORS,
  DRUM_TYPES,
  RIG_PARTS,
  type CaliperVariant,
  type DiscRotorVariant,
  type DrumTypeVariant,
  type HydraulicFaultVariant,
  type RigKind,
} from './rigsData';
import { buildAnatomyBrakeRig, type BuiltRigScene, type RigSimState } from './threeBrakeBuilder';

export interface MasterRigStageProps {
  kind: RigKind;
  isActivePage: boolean;
  compact?: boolean;
  selectedPart: string;
  onSelectPart: (partId: string) => void;
  pedalPercent: number;
  setPedalPercent: (v: number) => void;
  discVariant?: DiscRotorVariant;
  onChangeDiscVariant?: (v: DiscRotorVariant) => void;
  caliperVariant?: CaliperVariant;
  onChangeCaliperVariant?: (v: CaliperVariant) => void;
  drumVariant?: DrumTypeVariant;
  onChangeDrumVariant?: (v: DrumTypeVariant) => void;
  dragFaultActive?: boolean;
  onToggleDragFault?: (val: boolean) => void;
  fadeTempC?: number;
  onPumpFade?: () => void;
  onCoolFade?: () => void;
  hydraulicVariant?: HydraulicFaultVariant;
  onChangeHydraulicVariant?: (v: HydraulicFaultVariant) => void;
  airBubbles?: number;
  onBleedStep?: () => void;
}

interface CamGoal {
  target: THREE.Vector3;
  distance: number;
  azRad: number;
  polarRad: number;
}

export function MasterRigStage({
  kind,
  isActivePage,
  compact = false,
  selectedPart,
  onSelectPart,
  pedalPercent,
  setPedalPercent,
  discVariant = 'ventilated',
  onChangeDiscVariant,
  caliperVariant = 'floating',
  onChangeCaliperVariant,
  drumVariant = 'simpleks',
  onChangeDrumVariant,
  dragFaultActive = false,
  onToggleDragFault,
  fadeTempC = 55,
  onPumpFade,
  onCoolFade,
  hydraulicVariant = 'air',
  onChangeHydraulicVariant,
  airBubbles = 3,
  onBleedStep,
}: MasterRigStageProps) {
  const { isMobileReader } = useBookLayout();
  const parts = RIG_PARTS[kind];
  const activePart = parts.find((p) => p.id === selectedPart) ?? parts[0]!;

  const hasWheelOption = kind === 'disc' || kind === 'drum' || kind === 'drag' || kind === 'fade';
  const [exploded, setExploded] = React.useState(false);
  const [showWheel, setShowWheel] = React.useState(true);
  const [photoModalOpen, setPhotoModalOpen] = React.useState(false);
  const [webglUnavailable, setWebglUnavailable] = React.useState(false);

  const stageHostRef = React.useRef<HTMLDivElement>(null);
  const viewportBoxRef = React.useRef<HTMLDivElement>(null);

  const builtRef = React.useRef<BuiltRigScene | null>(null);
  const controlsRef = React.useRef<OrbitControls | null>(null);
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null);
  const camGoalRef = React.useRef<CamGoal | null>(null);
  const defaultDistRef = React.useRef(5.8);

  const simRef = React.useRef<RigSimState>({
    kind,
    selectedPart,
    hoveredPart: null,
    pedal: pedalPercent / 100,
    explode: 0,
    wheelAngle: 0,
    tempC: fadeTempC,
    discVariant,
    caliperVariant,
    drumVariant,
    dragFaultActive,
    hydraulicVariant,
    airBubbles,
    clampPct: 0,
    showWheel: true,
  });

  // Keep target physics props updated without rebuilding WebGL scene
  const targetPhysicsRef = React.useRef({
    pedal: pedalPercent / 100,
    explode: exploded ? 1 : 0,
    tempC: fadeTempC,
    selectedPart,
    dragFaultActive,
    hydraulicVariant,
    airBubbles,
    showWheel,
  });
  targetPhysicsRef.current = {
    pedal: pedalPercent / 100,
    explode: exploded ? 1 : 0,
    tempC: fadeTempC,
    selectedPart,
    dragFaultActive,
    hydraulicVariant,
    airBubbles,
    showWheel,
  };

  const onSelectPartRef = React.useRef(onSelectPart);
  onSelectPartRef.current = onSelectPart;

  // Derived readouts for Plate footer
  const pNorm = Math.max(0, Math.min(1, pedalPercent / 100));
  const hydraulicEfficiency =
    kind === 'hydraulic'
      ? hydraulicVariant === 'air'
        ? Math.max(0.28, 1 - airBubbles * 0.22)
        : hydraulicVariant === 'leak'
          ? 0.42
          : hydraulicVariant === 'worn'
            ? 0.65
            : 1
      : kind === 'fade'
        ? Math.max(0.34, 1 - Math.max(0, (fadeTempC - 110) / 260))
        : 1;

  const pressurePsi =
    kind === 'drag' && dragFaultActive && pNorm < 0.05
      ? 145
      : Math.round(pNorm * 1150 * (kind === 'hydraulic' && hydraulicVariant !== 'worn' ? hydraulicEfficiency : 1));
  const clampForcePct = Math.round(
    (kind === 'drag' && dragFaultActive ? Math.max(0.45, pNorm) : pNorm * hydraulicEfficiency) * 100,
  );
  const wheelRpm =
    kind === 'drag' && dragFaultActive
      ? Math.round(140 * (1 - pNorm * 0.85))
      : Math.round(620 * Math.max(0, 1 - (clampForcePct / 100) * 1.02));

  const readoutLabel =
    kind === 'fade'
      ? `${pressurePsi} PSI · ${Math.round(fadeTempC)} °C · GRIP ${clampForcePct}%`
      : kind === 'drag'
        ? `${pressurePsi} PSI · ${wheelRpm} RPM · ${dragFaultActive ? 'MACET' : 'BEBAS'}`
        : `${pressurePsi} PSI · JEPIT ${clampForcePct}% · ${wheelRpm} RPM`;

  // Lazily mount WebGL only when spread is nearby/visible so GPU contexts stay minimal & fast
  React.useEffect(() => {
    if (!isActivePage) return;
    const host = stageHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    setWebglUnavailable(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf2f6f4);

    // Studio IBL environment map so brushed steel, alloy rims, brass, chrome & rubber reflect light realistically
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    // 3-Point Automotive Workshop Studio Lighting with soft ground shadows
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.85);
    keyLight.position.set(5.5, 9.0, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 22.0;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.024;
    keyLight.shadow.radius = 2.5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
    fillLight.position.set(-6.0, 4.5, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.92);
    rimLight.position.set(-4.0, 6.2, -5.8);
    scene.add(rimLight);

    const rect = host.getBoundingClientRect();
    const w = Math.max(240, host.clientWidth || rect.width || 480);
    const h = Math.max(160, host.clientHeight || rect.height || (compact ? 200 : 280));
    renderer.setSize(w, h, false);

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    cameraRef.current = camera;

    const built = buildAnatomyBrakeRig(kind, { discVariant, caliperVariant, drumVariant });
    builtRef.current = built;
    scene.add(built.root);
    defaultDistRef.current = built.defaultCamera.distance;

    // Position initial camera on default spherical orbit
    const initSph = new THREE.Spherical(
      built.defaultCamera.distance,
      THREE.MathUtils.degToRad(built.defaultCamera.polarDeg),
      THREE.MathUtils.degToRad(built.defaultCamera.azDeg),
    );
    camera.position.copy(built.defaultCamera.target).add(new THREE.Vector3().setFromSpherical(initSph));
    camera.lookAt(built.defaultCamera.target);

    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.target.copy(built.defaultCamera.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.085;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.zoomToCursor = true;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.2;
    controls.panSpeed = 0.95;
    controls.minDistance = 1.3;
    controls.maxDistance = 18;
    controls.minPolarAngle = 0.06;
    controls.maxPolarAngle = Math.PI - 0.06;
    controls.update();

    // User dragging cancels any auto-focus transition immediately
    const onControlStart = () => {
      camGoalRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // Dynamic Blender modifier binding BEFORE OrbitControls runs on capture phase
    const canvasEl = renderer.domElement;
    let downPos = { x: 0, y: 0, button: 0, hadMod: false };
    const onCapturePointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY, button: e.button, hadMod: e.shiftKey || e.ctrlKey || e.altKey };
      if (e.ctrlKey || e.metaKey) {
        controls.mouseButtons = {
          LEFT: THREE.MOUSE.DOLLY,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.DOLLY,
        };
      } else if (e.shiftKey) {
        controls.mouseButtons = {
          LEFT: THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.PAN,
          RIGHT: THREE.MOUSE.ROTATE,
        };
      } else {
        controls.mouseButtons = {
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.ROTATE,
          RIGHT: THREE.MOUSE.PAN,
        };
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const hitPartAt = (clientX: number, clientY: number): string | null => {
      const box = canvasEl.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return null;
      pointerNdc.x = ((clientX - box.left) / box.width) * 2 - 1;
      pointerNdc.y = -((clientY - box.top) / box.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(built.root.children, true);
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (typeof obj.userData.partId === 'string') return obj.userData.partId;
          obj = obj.parent;
        }
      }
      return null;
    };

    const onPointerUpPick = (e: PointerEvent) => {
      if (downPos.button !== 0 || downPos.hadMod) return;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 4) return;
      const partId = hitPartAt(e.clientX, e.clientY);
      if (partId) {
        onSelectPartRef.current(partId);
      }
    };

    const onHoverMove = (e: PointerEvent) => {
      if (e.buttons !== 0) return;
      const hovered = hitPartAt(e.clientX, e.clientY);
      simRef.current.hoveredPart = hovered;
      canvasEl.style.cursor = hovered ? 'pointer' : 'grab';
    };

    const onBlockWheel = (e: WheelEvent) => {
      // OrbitControls handles the wheel zoom cleanly; stop bubbling to PageShell scroll
      e.stopPropagation();
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    canvasEl.addEventListener('pointerdown', onCapturePointerDown, { capture: true });
    canvasEl.addEventListener('pointerup', onPointerUpPick);
    canvasEl.addEventListener('pointermove', onHoverMove);
    canvasEl.addEventListener('wheel', onBlockWheel, { passive: true });
    canvasEl.addEventListener('contextmenu', onContextMenu);

    // ResizeObserver keeps aspect ratio crisp when flipbook resizes
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const rw = Math.max(200, Math.round(entry.contentRect.width));
      const rh = Math.max(150, Math.round(entry.contentRect.height));
      renderer.setSize(rw, rh, false);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      const boxW = canvasEl.getBoundingClientRect().width;
      const visualScale = boxW > 0 ? boxW / rw : 1;
      controls.rotateSpeed = 0.85 * Math.max(0.45, Math.min(1.15, visualScale));
    });
    ro.observe(host);

    // Render loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const tempSph = new THREE.Spherical();
    const tempVec = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const tp = targetPhysicsRef.current;
      const s = simRef.current;
      const ease = 1 - Math.exp(-dt * 12);
      s.pedal += (tp.pedal - s.pedal) * ease;
      s.explode += (tp.explode - s.explode) * ease;
      s.tempC += (tp.tempC - s.tempC) * (1 - Math.exp(-dt * 5));
      s.selectedPart = tp.selectedPart;
      s.dragFaultActive = tp.dragFaultActive;
      s.hydraulicVariant = tp.hydraulicVariant;
      s.airBubbles = tp.airBubbles;
      s.showWheel = tp.showWheel ?? true;

      let speed = 1 - s.pedal * 0.98;
      if (kind === 'drag' && s.dragFaultActive) speed = Math.min(speed, 0.24);
      if (kind === 'fade') {
        const fadeLoss = Math.max(0.32, 1 - Math.max(0, (s.tempC - 110) / 260));
        speed = Math.max(0.08, 1 - s.pedal * fadeLoss * 0.95);
      }
      if (kind === 'hydraulic' && (s.hydraulicVariant === 'air' || s.hydraulicVariant === 'leak')) {
        const eff = s.hydraulicVariant === 'air' ? Math.max(0.3, 1 - s.airBubbles * 0.2) : 0.42;
        speed = Math.max(0.15, 1 - s.pedal * eff * 0.9);
      }
      s.wheelAngle = (s.wheelAngle + dt * speed * 3.1) % (Math.PI * 2);

      // Animate smooth goal if user clicked Preset/Reset/Thumbnail
      const goal = camGoalRef.current;
      if (goal) {
        const gEase = 1 - Math.exp(-dt * 10);
        controls.target.lerp(goal.target, gEase);
        tempVec.copy(camera.position).sub(controls.target);
        tempSph.setFromVector3(tempVec);
        const curAz = tempSph.theta;
        let dAz = goal.azRad - curAz;
        while (dAz > Math.PI) dAz -= Math.PI * 2;
        while (dAz < -Math.PI) dAz += Math.PI * 2;
        tempSph.theta = curAz + dAz * gEase;
        tempSph.phi += (goal.polarRad - tempSph.phi) * gEase;
        tempSph.radius += (goal.distance - tempSph.radius) * gEase;
        camera.position.copy(controls.target).add(tempVec.setFromSpherical(tempSph));
        if (
          Math.abs(goal.distance - tempSph.radius) < 0.02 &&
          Math.abs(dAz) < 0.015 &&
          controls.target.distanceTo(goal.target) < 0.02
        ) {
          camGoalRef.current = null;
        }
      }

      controls.update();
      built.setHighlight(s.selectedPart, s.hoveredPart);
      built.update(s, elapsed);
      renderer.render(scene, camera);

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      canvasEl.removeEventListener('pointerdown', onCapturePointerDown, { capture: true });
      canvasEl.removeEventListener('pointerup', onPointerUpPick);
      canvasEl.removeEventListener('pointermove', onHoverMove);
      canvasEl.removeEventListener('wheel', onBlockWheel);
      canvasEl.removeEventListener('contextmenu', onContextMenu);
      controls.dispose();
      built.dispose();
      envRT.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      builtRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [isActivePage, kind, discVariant, caliperVariant, drumVariant, compact, buildAnatomyBrakeRig]);

  // Camera action helpers
  const animateCameraTo = (azDeg: number, polarDeg: number, distance: number, target?: THREE.Vector3) => {
    const controls = controlsRef.current;
    if (!controls) return;
    camGoalRef.current = {
      target: target ? target.clone() : controls.target.clone(),
      distance,
      azRad: THREE.MathUtils.degToRad(azDeg),
      polarRad: THREE.MathUtils.degToRad(polarDeg),
    };
  };

  const focusPart = (partId: string) => {
    onSelectPart(partId);
    const anchor = builtRef.current?.partAnchors[partId];
    if (anchor) {
      animateCameraTo(anchor.azDeg, anchor.polarDeg, anchor.distance, anchor.center);
    }
  };

  const resetCamera = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const def = builtRef.current?.defaultCamera;
    if (def) {
      animateCameraTo(def.azDeg, def.polarDeg, def.distance, def.target);
    }
  };

  const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

  const systemBadgeMap: Record<RigKind, string> = {
    general: 'SISTEM HIDRAULIK',
    disc: 'REM CAKRAM',
    drum: 'REM TROMOL',
    drag: 'UJI REM SERET',
    fade: 'UJI BRAKE FADE',
    hydraulic: 'SIRKUIT HIDRAULIK',
  };

  return (
    <div className="iso smk-iso flex flex-col gap-2">
      {/* Master 3D WebGL + Anatomy Viewport */}
      <div
        ref={viewportBoxRef}
        data-no-flip="true"
        data-rig-kind={kind}
        onPointerDown={stopBubble}
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDoubleClick={resetCamera}
      >
        <Plate
          fig={systemBadgeMap[kind]}
          title={`${activePart.code} · ${activePart.shortName.toUpperCase()}`}
          hint={activePart.spec}
          readout={readoutLabel}
        >
          <div
            ref={stageHostRef}
            className={`rig-viewport w-full rounded-lg overflow-hidden ${compact ? 'rig-viewport-compact h-[192px] sm:h-[212px]' : 'h-[250px] sm:h-[312px]'}`}
            style={{ touchAction: 'none', userSelect: 'none' }}
          >
            {webglUnavailable && (
              <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50/70 text-emerald-900 text-[13px] font-mono-tech p-4 text-center">
                <div className="font-heading font-bold">Pratinjau WebGL 3D Memerlukan Akselerasi Grafis Browser</div>
                <div className="mt-1 text-xs opacity-75">Klik part di bawah untuk memfokuskan komponen.</div>
              </div>
            )}
          </div>
        </Plate>
      </div>

      {/* Centered Bottom Viewport Controls: Ban ON/OFF + Urai */}
      <div
        data-no-flip="true"
        onPointerDown={stopBubble}
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        className="font-heading flex items-center justify-center gap-2 text-xs font-bold"
      >
        {hasWheelOption && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowWheel((w) => !w);
            }}
            aria-label="Toggle tampilan ban"
            className="px-3.5 py-1 rounded-full cursor-pointer transition-colors shadow-2xs"
            style={{
              background: showWheel ? '#0f291e' : '#ffffff',
              color: showWheel ? '#bef264' : '#065f46',
              border: '1px solid rgba(16,185,129,0.32)',
            }}
          >
            {showWheel ? 'Ban: ON' : 'Ban: OFF'}
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExploded((v) => !v);
          }}
          className="px-3.5 py-1 rounded-full cursor-pointer transition-colors shadow-2xs"
          style={{
            background: exploded ? '#ea580c' : '#ffffff',
            color: exploded ? '#ffffff' : '#065f46',
            border: '1px solid rgba(16,185,129,0.32)',
          }}
        >
          {exploded ? 'Rakit Komponen' : 'Urai Komponen'}
        </button>
      </div>

      {/* Pedal Actuation + Case-Specific Interactive Controls */}
      <div
        data-no-flip="true"
        onPointerDown={stopBubble}
        onMouseDown={stopBubble}
        onTouchStart={stopBubble}
        className="rounded-xl px-3 py-2 border bg-emerald-50/70 flex flex-col gap-1.5"
        style={{ borderColor: 'rgba(16,185,129,0.22)' }}
      >
        <div className="flex items-center gap-3">
          <span className="font-heading text-[11px] font-bold uppercase tracking-wider text-emerald-900 shrink-0">
            Injak Pedal
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={pedalPercent}
            onChange={(e) => setPedalPercent(Number(e.target.value))}
            className="emerald-slider flex-1"
          />
          <span className="font-mono-tech text-[13px] font-bold text-emerald-700 w-10 text-right">
            {pedalPercent}%
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPedalPercent(pedalPercent > 10 ? 0 : 85);
            }}
            className="font-heading px-2.5 py-1 rounded-md text-[11px] font-bold text-white cursor-pointer shrink-0"
            style={{ background: pedalPercent > 10 ? '#0f291e' : 'linear-gradient(135deg, #059669, #10b981)' }}
          >
            {pedalPercent > 10 ? 'Lepas' : 'Injak'}
          </button>
        </div>

        {kind === 'drag' && onToggleDragFault && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-emerald-200/70 text-[11px]">
            <span className="font-semibold text-emerald-950">Mode Uji Rem Seret:</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onToggleDragFault(false)}
                className="px-2 py-0.5 rounded font-semibold cursor-pointer"
                style={{
                  background: !dragFaultActive ? '#10b981' : '#ffffff',
                  color: !dragFaultActive ? '#ffffff' : '#065f46',
                  border: '1px solid rgba(16,185,129,0.3)',
                }}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onToggleDragFault(true)}
                className="px-2 py-0.5 rounded font-semibold cursor-pointer"
                style={{
                  background: dragFaultActive ? '#ea580c' : '#ffffff',
                  color: dragFaultActive ? '#ffffff' : '#9a3412',
                  border: '1px solid rgba(234,88,12,0.35)',
                }}
              >
                Piston Macet (Drag)
              </button>
            </div>
          </div>
        )}

        {kind === 'fade' && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-emerald-200/70 text-[11px]">
            <span className="font-semibold text-emerald-950">
              Suhu Cakram: <span className="font-mono-tech text-orange-600">{fadeTempC} °C</span>
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onPumpFade?.()}
                className="px-2 py-0.5 rounded font-bold text-white bg-orange-600 cursor-pointer"
              >
                + Rem Berulang
              </button>
              <button
                type="button"
                onClick={() => onCoolFade?.()}
                className="px-2 py-0.5 rounded font-bold text-emerald-900 bg-white border border-emerald-300 cursor-pointer"
              >
                Dinginkan
              </button>
            </div>
          </div>
        )}

        {kind === 'hydraulic' && onChangeHydraulicVariant && (
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-emerald-200/70 text-[11px]">
            <div className="flex gap-1">
              {(['normal', 'air', 'leak', 'worn'] as HydraulicFaultVariant[]).map((hv) => (
                <button
                  key={hv}
                  type="button"
                  onClick={() => onChangeHydraulicVariant(hv)}
                  className="px-1.5 py-0.5 rounded font-semibold cursor-pointer"
                  style={{
                    background: hydraulicVariant === hv ? '#059669' : '#ffffff',
                    color: hydraulicVariant === hv ? '#ffffff' : '#065f46',
                    border: '1px solid rgba(16,185,129,0.28)',
                  }}
                >
                  {hv === 'normal' ? 'Normal' : hv === 'air' ? 'Udara' : hv === 'leak' ? 'Bocor' : 'Aus'}
                </button>
              ))}
            </div>
            {hydraulicVariant === 'air' && (
              <button
                type="button"
                onClick={() => onBleedStep?.()}
                className="px-2 py-0.5 rounded font-bold text-white cursor-pointer"
                style={{ background: airBubbles > 0 ? '#0d9488' : '#10b981' }}
              >
                {airBubbles > 0 ? `Bleeding (${airBubbles} gelembung)` : 'Saluran Bersih ✓'}
              </button>
            )}
          </div>
        )}

        {/* Inline Variant Controls on Mobile Reader (Piringan/Kaliper/Tromol sync live with 3D model) */}
        {isMobileReader && kind === 'disc' && (onChangeDiscVariant || onChangeCaliperVariant) && (
          <div className="pt-1.5 mt-0.5 border-t border-emerald-200/75 space-y-1.5 text-[11px]">
            {onChangeDiscVariant && (
              <div>
                <div className="font-heading font-bold text-emerald-950 mb-1">
                  Jenis Piringan Cakram ({DISC_ROTORS[discVariant].label}):
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(Object.keys(DISC_ROTORS) as DiscRotorVariant[]).map((rk) => (
                    <button
                      key={rk}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeDiscVariant(rk);
                      }}
                      className="font-heading py-1 px-1 rounded text-[11px] font-bold cursor-pointer"
                      style={{
                        background: discVariant === rk ? 'linear-gradient(135deg,#0d9488,#10b981)' : '#ffffff',
                        color: discVariant === rk ? '#ffffff' : '#065f46',
                        border: '1px solid rgba(16,185,129,0.32)',
                      }}
                    >
                      {DISC_ROTORS[rk].label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {onChangeCaliperVariant && (
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading font-bold text-emerald-950 shrink-0">Tipe Kaliper:</span>
                <div className="flex gap-1.5">
                  {(['floating', 'fixed'] as CaliperVariant[]).map((cv) => (
                    <button
                      key={cv}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeCaliperVariant(cv);
                      }}
                      className="font-heading px-2.5 py-0.5 rounded text-[11px] font-bold cursor-pointer"
                      style={{
                        background: caliperVariant === cv ? '#059669' : '#ffffff',
                        color: caliperVariant === cv ? '#ffffff' : '#065f46',
                        border: '1px solid rgba(16,185,129,0.32)',
                      }}
                    >
                      {CALIPER_TYPES[cv].label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="text-[11px] text-emerald-900/80 leading-snug">
              {DISC_ROTORS[discVariant].desc} · {CALIPER_TYPES[caliperVariant].desc}
            </p>
          </div>
        )}

        {isMobileReader && kind === 'drum' && onChangeDrumVariant && (
          <div className="pt-1.5 mt-0.5 border-t border-emerald-200/75 space-y-1 text-[11px]">
            <div className="font-heading font-bold text-emerald-950">
              5 Tipe Konstruksi Tromol ({DRUM_TYPES[drumVariant].label}):
            </div>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(DRUM_TYPES) as DrumTypeVariant[]).map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChangeDrumVariant(dt);
                  }}
                  className="font-heading px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer"
                  style={{
                    background: drumVariant === dt ? 'linear-gradient(135deg,#0d9488,#10b981)' : '#ffffff',
                    color: drumVariant === dt ? '#ffffff' : '#065f46',
                    border: '1px solid rgba(16,185,129,0.32)',
                  }}
                >
                  {DRUM_TYPES[dt].short}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-emerald-900/80 leading-snug">{DRUM_TYPES[drumVariant].desc}</p>
          </div>
        )}
      </div>

      {/* Sub-Part Focus Thumbnail Strip */}
      <div data-no-flip="true" onPointerDown={stopBubble} onMouseDown={stopBubble} onTouchStart={stopBubble}>
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-heading font-bold uppercase tracking-wider text-emerald-900/75 mb-1">
          <span>Komponen Utama &amp; Spesifikasi</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhotoModalOpen(true);
              }}
              className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Perbesar Foto ({activePart.code})
            </button>
            <span className="font-mono-tech whitespace-nowrap">{parts.length} Komponen</span>
          </div>
        </div>
        <div className="rig-parts-grid grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {parts.map((p) => {
            const active = selectedPart === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  focusPart(p.id);
                }}
                className="group rounded-lg p-1 text-left cursor-pointer transition-all flex items-center gap-1.5 bg-white"
                style={{
                  border: active ? '1.5px solid #059669' : '1px solid rgba(16,185,129,0.22)',
                  boxShadow: active ? '0 4px 10px -4px rgba(5,150,105,0.35)' : undefined,
                  background: active ? 'linear-gradient(135deg, #ecfdf5 0%, #f7fee7 100%)' : '#ffffff',
                }}
              >
                <img
                  src={p.image}
                  alt={p.shortName}
                  className="w-7 h-7 rounded object-cover bg-emerald-50 border border-emerald-100 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-mono-tech text-[9.5px] font-bold text-emerald-700 leading-none">
                    {p.code}
                  </div>
                  <div className="font-heading text-[11px] font-semibold text-emerald-950 truncate mt-0.5">
                    {p.shortName}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Inline Selected Part Explanation Card for 1-Page Mobile Reader */}
        {isMobileReader && (
          <div className="mt-2.5 rounded-xl p-2.5 bg-white border-2 border-emerald-500/30 shadow-2xs flex items-start gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhotoModalOpen(true);
              }}
              aria-label={`Perbesar foto ${activePart.name}`}
              className="w-16 h-16 rounded-lg bg-emerald-50/70 border border-emerald-200 p-1 shrink-0 cursor-zoom-in overflow-hidden"
            >
              <img
                src={activePart.image}
                alt={activePart.name}
                className="w-full h-full object-contain rounded"
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-mono-tech text-[10.5px] font-bold text-emerald-700">
                  {activePart.code} · DETAIL PART
                </span>
                <span className="font-mono-tech text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-teal-800 border border-emerald-200">
                  {activePart.spec}
                </span>
              </div>
              <div className="font-heading text-[14.5px] font-extrabold text-emerald-950 leading-snug mt-0.5">
                {activePart.name}
              </div>
              <p className="text-[12.5px] leading-relaxed text-emerald-950/85 mt-1">
                {activePart.summary}
              </p>
            </div>
          </div>
        )}
      </div>

      <ImageZoomModal
        open={photoModalOpen}
        onClose={() => setPhotoModalOpen(false)}
        src={activePart.image}
        alt={activePart.name}
        title={`${activePart.code} · ${activePart.name}`}
        caption={`${activePart.spec} — ${activePart.summary}`}
      />
    </div>
  );
}
