import * as React from 'react';
import {
  boxCorners,
  circleRing,
  coil,
  dotGrid,
  extrude,
  fitProjection,
  insetPlan,
  iso,
  joinPaths,
  knurl,
  onTop,
  planOutline,
  radialTicks,
  ring,
  segment,
  slabOf,
  topMatrix,
  topTicks,
  type Flat,
  type Plan,
  type Point3,
} from '../components/iso/iso-kit';
import { Dots, FaceText, Line, Plate, Solid, Wire } from '../components/iso/react/draw';
import { Stage, follow, useLoop, useReadout } from '../components/iso/react/live';
import {
  BRAKE_COMPONENTS,
  computeBrakePhysics,
  type ComponentId,
  type FaultMode,
} from './model';

const W = 540;
const H = 372;

const BASE_PLAN: Plan = { x: 0, y: 0, w: 280, d: 184, r: 8 };
const BASE_H = 11;
const FOOT_H = 6;

const P = fitProjection(
  boxCorners(BASE_PLAN, -BASE_H - FOOT_H, 76),
  W,
  H,
  { pad: 24, headroom: 16, azimuth: 42, elevation: 31 },
);

const solid = (plan: Plan, z: number, h: number, steps = 6, bevel = 0) =>
  slabOf(plan, z, h, P, steps, bevel);

const cyl = (cx: number, cy: number, r: number, z: number, h: number, steps = 28) =>
  extrude(circleRing(cx, cy, r, steps), z, h, P, { convex: true });

const seg = (a: Point3, b: Point3) => segment(a, b, P);

const FEET: [number, number][] = [
  [20, 20],
  [260, 20],
  [20, 164],
  [260, 164],
];

const SCREWS: [number, number][] = [
  [10, 10],
  [270, 10],
  [10, 174],
  [270, 174],
];

const LABEL_PLATE: Plan = { x: 18, y: 152, w: 72, d: 15, r: 2 };

const BASE_ART = {
  halo: solid(BASE_PLAN, -BASE_H - FOOT_H, BASE_H).fill,
  feet: FEET.map(([x, y]) => [
    cyl(x, y, 8, -BASE_H - FOOT_H, 2, 20),
    cyl(x, y, 6.2, -BASE_H - FOOT_H + 2, FOOT_H - 2, 20),
  ]),
  slab: solid(BASE_PLAN, -BASE_H, BASE_H, 8, 1.4),
  groove: planOutline(insetPlan(BASE_PLAN, 5), 0, P),
  ruler: topTicks(100, 250, 5, 5, 178, 0, [-2.2, -4.2], P, 'x'),
  rail: solid({ x: 16, y: 80, w: 78, d: 5, r: 1 }, 0, 2, 4),
  screws: SCREWS.map(([x, y]) => iso([x, y, 0], P)),
  screwRings: joinPaths(SCREWS.map(([x, y]) => ring(x, y, 2.4, 0, P, 16))),
  plate: solid(LABEL_PLATE, 0, 1, 4),
  plateLine: planOutline(insetPlan(LABEL_PLATE, 1.8), 1, P),
  plateTextMatrix: topMatrix([LABEL_PLATE.x + 6, LABEL_PLATE.y + 9.2], 1, P, 'x'),
  gridDots: dotGrid(14, 14, 12, 7, 22, 0, P),
};

const LINE_JOINTS: Point3[] = [
  [92, 62, 18],
  [124, 62, 18],
  [124, 62, 4],
  [154, 62, 4],
  [154, 102, 4],
  [186, 102, 4],
  [186, 102, 24],
];

const CLAMP_A: Plan = { x: 132, y: 57, w: 12, d: 10, r: 1.5 };
const CLAMP_B: Plan = { x: 162, y: 97, w: 12, d: 10, r: 1.5 };
const TEE_BLOCK: Plan = { x: 147, y: 55, w: 14, d: 14, r: 2 };

interface BrakeRigFigureProps {
  pedalPercent: number;
  fault: FaultMode;
  selectedComponent: ComponentId;
  onSelectComponent: (id: ComponentId) => void;
  exploded: boolean;
}

export function BrakeRigFigure({
  pedalPercent,
  fault,
  selectedComponent,
  onSelectComponent,
  exploded,
}: BrakeRigFigureProps) {
  const { anchor, say } = useReadout<HTMLDivElement>();
  const animRef = React.useRef({
    pedal: pedalPercent,
    explode: exploded ? 1 : 0,
    time: 0,
  });

  const [frame, setFrame] = React.useState({
    pedal: pedalPercent,
    explode: exploded ? 1 : 0,
    time: 0,
  });

  // Toggleable Zoom & Pan State
  const [zoomEnabled, setZoomEnabled] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);
  const dragRef = React.useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const clampPan = React.useCallback((nx: number, ny: number, z: number) => {
    const maxX = Math.max(0, (W - W / z) * 0.55);
    const maxY = Math.max(0, (H - H / z) * 0.55);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  const toggleZoomMode = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      } else if (zoom === 1) {
        setZoom(1.65);
      }
      return next;
    });
  };

  const stepZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(3.2, Number((prev + delta).toFixed(2))));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const resetView = () => {
    setZoom(zoomEnabled ? 1.5 : 1);
    setPan({ x: 0, y: 0 });
  };

  const needsLoop =
    Math.abs(frame.pedal - pedalPercent) > 0.05 ||
    Math.abs(frame.explode - (exploded ? 1 : 0)) > 0.005 ||
    fault === 'leak' ||
    fault === 'warped' ||
    pedalPercent > 0;

  useLoop(
    (dt, calm) => {
      const st = animRef.current;
      st.pedal = follow(st.pedal, pedalPercent, dt, 0.14, calm);
      st.explode = follow(st.explode, exploded ? 1 : 0, dt, 0.22, calm);
      st.time += dt;

      setFrame({ pedal: st.pedal, explode: st.explode, time: st.time });

      const settled =
        Math.abs(st.pedal - pedalPercent) < 0.05 &&
        Math.abs(st.explode - (exploded ? 1 : 0)) < 0.005 &&
        fault !== 'leak' &&
        fault !== 'warped' &&
        pedalPercent === 0;

      return !settled;
    },
    needsLoop,
  );

  const physics = computeBrakePhysics(frame.pedal, fault, frame.time);
  const expZ = frame.explode * 26;
  const strokeRatio = Math.min(1, physics.pistonStrokeMm / 1.8);
  const pedalRatio = Math.min(1, frame.pedal / 100);

  React.useEffect(() => {
    say(`${physics.pressurePsi} PSI · ${physics.pedalTravelMm} MM · ${physics.padClearanceMm} MM`);
  }, [physics.pressurePsi, physics.pedalTravelMm, physics.padClearanceMm, say]);

  // 1. Rotor Assembly (Detailed cross-drilled dots + cooling vanes + 5 lug bolts + cap)
  const rotorZ = expZ * 0.2;
  const rotorHubBase = cyl(216, 102, 22, rotorZ, 8, 28);
  const rotorDisc = cyl(216, 102, 42, rotorZ + 8, 6, 36);
  const rotorInnerRing = ring(216, 102, 26, rotorZ + 14.05, P, 32);
  const rotorOuterRing = ring(216, 102, 39.5, rotorZ + 14.05, P, 36);
  const rotorHat = cyl(216, 102, 16, rotorZ + 14, 10, 24);
  const rotorCenterCap = cyl(216, 102, 5.5, rotorZ + 24, 3, 18);
  const rotorVents = radialTicks(216, 102, 38.5, 24, 3, rotorZ + 14.1, [3.2, 5.8], P);
  const rotorCrossDrilled: Flat[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rotorCrossDrilled.push(iso([216 + 29.5 * Math.cos(a), 102 + 29.5 * Math.sin(a), rotorZ + 14.1], P));
    rotorCrossDrilled.push(iso([216 + 34.5 * Math.cos(a + 0.14), 102 + 34.5 * Math.sin(a + 0.14), rotorZ + 14.1], P));
  }
  const rotorStuds = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2;
    return iso([216 + 10.5 * Math.cos(a), 102 + 10.5 * Math.sin(a), rotorZ + 24], P);
  });

  // 2. Caliper & Piston Assembly (Bridge window, pads, piston, bleed screw, slide pins)
  const calZ = 14 + expZ * 0.85;
  const caliperBracket = solid({ x: 170, y: 84, w: 30, d: 36, r: 4 }, 0, 14, 6);
  const caliperBody = solid({ x: 172, y: 86, w: 28, d: 32, r: 4 }, calZ, 26, 6, 1);
  const caliperWindow = planOutline({ x: 181, y: 92, w: 12, d: 20, r: 1.5 }, calZ + 26.1, P, 4);
  const pistonShiftX = strokeRatio * 5.2;
  const caliperPiston = cyl(188 + pistonShiftX, 102, 9, calZ + 7, 14, 22);
  const brakePad = solid({ x: 196 + pistonShiftX * 0.65, y: 90, w: 4.5, d: 24, r: 1 }, calZ + 2, 22, 4);
  const bleedNipple = cyl(178, 92, 2.5, calZ + 26, 6.5, 16);
  const caliperSlidePinA = cyl(176, 114, 2.4, calZ + 26, 4, 14);
  const caliperSlidePinB = cyl(176, 89, 2.4, calZ + 26, 4, 14);

  // 3. Hydraulic Line, Fittings & Clamps
  const lineZ = expZ * 0.35;
  const linePts: Flat[] = LINE_JOINTS.map(([x, y, z]) => iso([x, y, z + lineZ], P));
  const clampA = solid(CLAMP_A, 0, 5.5, 4);
  const clampB = solid(CLAMP_B, 0, 5.5, 4);
  const clampScrews = [iso([138, 62, 5.6], P), iso([168, 102, 5.6], P)];
  const teeBlock = solid(TEE_BLOCK, 0, 10, 4);
  const unionCollar = cyl(124, 62, 3.2, lineZ + 4, 6, 14);

  // 4. Dial Pressure Gauge (Hex stem, bezel, ticks, scale marks, live needle)
  const gaugeZ = 10 + expZ * 1.15;
  const gaugeCollar = cyl(154, 62, 6.5, gaugeZ, 4, 6);
  const gaugeStem = cyl(154, 62, 4.2, gaugeZ + 4, 8, 18);
  const gaugeCase = cyl(154, 62, 19, gaugeZ + 12, 10, 32);
  const gaugeBezel = ring(154, 62, 16.5, gaugeZ + 22, P, 32);
  const gaugeTicks = radialTicks(154, 62, 15.5, 24, 4, gaugeZ + 22.1, [1.8, 3.6], P, -Math.PI * 0.75, Math.PI * 1.5);
  const needleAngle = -Math.PI * 0.75 + Math.min(1.05, physics.needleRatio) * (Math.PI * 1.5);
  const gaugeNeedle = seg(
    [154, 62, gaugeZ + 22.4],
    [154 + 12.2 * Math.cos(needleAngle), 62 + 12.2 * Math.sin(needleAngle), gaugeZ + 22.4],
  );
  const gaugePivot = iso([154, 62, gaugeZ + 22.5], P);
  const gaugeLabelMatrix = topMatrix([147, 73.5], gaugeZ + 22.1, P, 'x');

  // 5. Master Cylinder & Reservoir (Mounting flange, bolts, sight window, knurled cap, coil spring)
  const masterBase = solid({ x: 48, y: 46, w: 46, d: 32, r: 4 }, 0, 10, 6);
  const masterFlange = solid({ x: 49, y: 48, w: 5, d: 28, r: 1.5 }, 10, 18, 4);
  const masterBody = solid({ x: 54, y: 51, w: 38, d: 22, r: 5 }, 10, 17, 6, 0.8);
  const flangeBolts = [iso([51.5, 52, 28], P), iso([51.5, 72, 28], P)];
  const reservoirZ = 27 + expZ * 0.95;
  const reservoirBody = solid({ x: 58, y: 54, w: 24, d: 16, r: 3 }, reservoirZ, 16, 6);
  const reservoirSight = planOutline({ x: 64, y: 69.8, w: 12, d: 0.2, r: 0 }, reservoirZ + (fault === 'leak' ? 5 : 10), P);
  const reservoirCap = cyl(70, 62, 6.2, reservoirZ + 16, 5, 22);
  const reservoirKnurl = knurl(70, 62, 6.2, reservoirZ + 16, reservoirZ + 21, 16, P);
  const rodTravel = pedalRatio * 10;
  const pushRod = seg([32 + rodTravel, 62, 19], [54, 62, 19]);
  const returnCoil = coil(34 + rodTravel, 50, [62, 19], 3.4, 4.5, 'x', P, 14);
  const clevisCollar = cyl(48 + rodTravel * 0.45, 62, 3.6, 15, 7, 16);

  // 6. Pedal & Lever Arm Assembly
  const pedalPivot = solid({ x: 18, y: 50, w: 16, d: 24, r: 3 }, 0, 22, 4);
  const pedalPivotPin = cyl(26, 62, 2.5, 22, 2.5, 14);
  const pedalShift = pedalRatio * 10;
  const pedalArm = solid({ x: 24 + pedalShift, y: 59, w: 8, d: 6, r: 1.5 }, 18, 34, 4);
  const pedalPad = solid({ x: 20 + pedalShift, y: 53, w: 14, d: 18, r: 2.5 }, 52, 4, 4);
  const padRidges = joinPaths(
    [0, 1, 2, 3].map((i) =>
      onTop(
        [
          [23 + pedalShift + i * 2.5, 56],
          [23 + pedalShift + i * 2.5, 68],
        ],
        56.1,
        P,
      ),
    ),
  );

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const pick = (id: ComponentId) => ({
    className: 'iso-component-hit',
    onPointerDown: stopBubble,
    onMouseDown: stopBubble,
    onTouchStart: stopBubble,
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      if (dragRef.current.moved) return;
      onSelectComponent(id);
    },
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `Pilih komponen ${BRAKE_COMPONENTS[id].name}`,
  });

  const isLit = (id: ComponentId) => selectedComponent === id;

  // Compute SVG viewBox from active zoom & pan
  const vw = W / zoom;
  const vh = H / zoom;
  const vx = (W - vw) / 2 - pan.x;
  const vy = (H - vh) / 2 - pan.y;

  const handleSvgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!zoomEnabled) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomEnabled || !dragRef.current.active) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 4) {
      dragRef.current.moved = true;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = vw / Math.max(1, rect.width);
    const scaleY = vh / Math.max(1, rect.height);
    setPan(clampPan(dragRef.current.origX + dx * scaleX, dragRef.current.origY + dy * scaleY, zoom));
  };

  const handleSvgPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 0);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!zoomEnabled) return;
    e.preventDefault();
    e.stopPropagation();
    stepZoom(e.deltaY < 0 ? 0.25 : -0.25);
  };

  return (
    <div className="iso swiss-iso w-full" ref={anchor}>
      {/* Toggleable Zoom & Pan Toolbar */}
      <div
        className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech tracking-[0.12em] uppercase"
        data-no-flip="true"
        onPointerDown={stopBubble}
        onMouseDown={stopBubble}
      >
        <button
          type="button"
          onClick={toggleZoomMode}
          className="px-2.5 py-1 cursor-pointer transition-colors"
          style={{
            border: `1px solid ${zoomEnabled ? 'var(--accent)' : 'var(--ink-faint)'}`,
            backgroundColor: zoomEnabled ? 'var(--accent)' : 'transparent',
            color: zoomEnabled ? '#ffffff' : 'var(--ink)',
          }}
        >
          {zoomEnabled ? 'ZOOM & GESER: AKTIF' : 'ZOOM & GESER: NONAKTIF'}
        </button>

        {zoomEnabled ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepZoom(-0.35);
              }}
              className="px-2 py-1 cursor-pointer"
              style={{ border: '1px solid var(--ink-faint)' }}
              aria-label="Perkecil tampilan"
            >
              −
            </button>
            <span className="px-2 tabular-nums" style={{ color: 'var(--ink)' }}>
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepZoom(0.35);
              }}
              className="px-2 py-1 cursor-pointer"
              style={{ border: '1px solid var(--ink-faint)' }}
              aria-label="Perbesar tampilan"
            >
              +
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetView();
              }}
              className="px-2 py-1 cursor-pointer ml-1"
              style={{ border: '1px solid var(--ink-faint)', color: 'var(--ink-muted)' }}
            >
              RESET
            </button>
          </div>
        ) : (
          <span className="text-[9.5px]" style={{ color: 'var(--ink-muted)' }}>
            AKTIFKAN UNTUK INSPEKSI DETAIL
          </span>
        )}
      </div>

      <Plate
        fig="FIG. 02"
        title="TEST RIG HIDROLIK"
        hint={zoomEnabled ? 'SERET UNTUK GESER · SCROLL ZOOM' : 'KLIK KOMPONEN UNTUK INSPEKSI'}
        readout={`${physics.pressurePsi} PSI · ${physics.pedalTravelMm} MM`}
        keys={[
          { mark: 'lit', label: `Terpilih (${BRAKE_COMPONENTS[selectedComponent].code})` },
          { mark: 'raised', label: 'Rakitan Mekanik' },
          { mark: 'red', label: physics.fluidFlowActive ? 'Aliran Bertekanan' : 'Jalur Statis' },
        ]}
        caption={
          <span className="font-mono-tech text-[10px] tracking-wide uppercase">
            {physics.statusLine}
          </span>
        }
      >
        <div
          data-no-flip="true"
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerCancel={handleSvgPointerUp}
          onWheel={handleWheel}
          style={{
            cursor: zoomEnabled ? (isDragging ? 'grabbing' : 'grab') : 'default',
            touchAction: zoomEnabled ? 'none' : 'auto',
          }}
        >
          <Stage className="iso-stage">
            <svg
              className="iso-svg"
              viewBox={`${vx} ${vy} ${vw} ${vh}`}
              role="img"
              aria-label="Diagram Isometrik Sistem Pengereman Hidrolik"
              focusable="false"
            >
              <path className="iso-halo" d={BASE_ART.halo} />
              {BASE_ART.feet.map(([rim, col], idx) => (
                <React.Fragment key={idx}>
                  <Solid paths={rim} tone="lo" />
                  <Solid paths={col} tone="lo" />
                </React.Fragment>
              ))}
              <Solid paths={BASE_ART.slab} tone="mid" />
              <Line d={BASE_ART.groove} tone="faint" />
              <Line d={BASE_ART.ruler.minor} tone="lo" />
              <Line d={BASE_ART.ruler.major} tone="mid" />
              <Solid paths={BASE_ART.rail} tone="lo" />
              <Line d={BASE_ART.screwRings} tone="lo" />
              <Dots points={BASE_ART.screws} size={0.55} tone="mid" />
              <Dots points={BASE_ART.gridDots} size={0.35} tone="faint" />
              <Solid paths={BASE_ART.plate} tone="lo" />
              <Line d={BASE_ART.plateLine} tone="faint" />
              <FaceText transform={BASE_ART.plateTextMatrix} size={3.2} tone="mid">
                RIG-BRAKE-04
              </FaceText>

              <g {...pick('rotor')}>
                <Solid paths={rotorHubBase} tone="mid" lit={isLit('rotor')} />
                <Solid paths={rotorDisc} tone="hi" lit={isLit('rotor')} />
                <Line d={rotorOuterRing} tone="lo" />
                <Line d={rotorInnerRing} tone="lo" />
                <Dots points={rotorCrossDrilled} size={0.65} tone="mid" />
                <Solid paths={rotorHat} tone="hi" lit={isLit('rotor')} />
                <Solid paths={rotorCenterCap} tone="mid" lit={isLit('rotor')} />
                <Line d={rotorVents.minor} tone="lo" />
                <Line d={rotorVents.major} tone="mid" />
                <Dots points={rotorStuds} size={1.05} tone="hi" />
              </g>

              <g {...pick('caliper')}>
                <Solid paths={caliperBracket} tone="mid" lit={isLit('caliper')} />
                <Solid paths={brakePad} tone="mid" lit={isLit('caliper')} />
                <Solid paths={caliperPiston} tone="hi" lit={isLit('caliper')} />
                <Solid paths={caliperBody} tone="hi" lit={isLit('caliper')} />
                <Line d={caliperWindow} tone="lo" />
                <Solid paths={bleedNipple} tone="mid" lit={isLit('caliper')} />
                <Solid paths={caliperSlidePinA} tone="mid" lit={isLit('caliper')} />
                <Solid paths={caliperSlidePinB} tone="mid" lit={isLit('caliper')} />
              </g>

              <g {...pick('line')}>
                <Solid paths={clampA} tone="lo" lit={isLit('line')} />
                <Solid paths={teeBlock} tone="mid" lit={isLit('line')} />
                <Solid paths={clampB} tone="lo" lit={isLit('line')} />
                <Solid paths={unionCollar} tone="mid" lit={isLit('line')} />
                <Dots points={clampScrews} size={0.55} tone="hi" />
                <Wire
                  from={linePts[0]!}
                  to={linePts[linePts.length - 1]!}
                  via={linePts.slice(1, -1)}
                  tone={isLit('line') || physics.fluidFlowActive ? 'red' : 'mid'}
                  flow={physics.fluidFlowActive && fault !== 'air'}
                  dashed={fault === 'air'}
                  size={1.6}
                />
              </g>

              <g {...pick('gauge')}>
                <Solid paths={gaugeCollar} tone="mid" lit={isLit('gauge')} />
                <Solid paths={gaugeStem} tone="mid" lit={isLit('gauge')} />
                <Solid paths={gaugeCase} tone="hi" lit={isLit('gauge')} />
                <Line d={gaugeBezel} tone="mid" />
                <Line d={gaugeTicks.minor} tone="lo" />
                <Line d={gaugeTicks.major} tone="hi" />
                <FaceText transform={gaugeLabelMatrix} size={3} tone="mid">
                  PSI
                </FaceText>
                <Line d={gaugeNeedle} tone="red" free="end" />
                <Dots points={[gaugePivot]} size={1.25} tone="hi" />
              </g>

              <g {...pick('master')}>
                <Solid paths={masterBase} tone="lo" lit={isLit('master')} />
                <Solid paths={masterFlange} tone="mid" lit={isLit('master')} />
                <Dots points={flangeBolts} size={0.65} tone="hi" />
                <Solid paths={masterBody} tone="hi" lit={isLit('master')} />
                <Solid paths={clevisCollar} tone="mid" lit={isLit('master')} />
                <Line d={returnCoil.back} tone="lo" />
                <Line d={pushRod} tone={isLit('master') ? 'lit' : 'hi'} />
                <Line d={returnCoil.front} tone="mid" />
                <Solid paths={reservoirBody} tone="hi" lit={isLit('master')} />
                <Line d={reservoirSight} tone="red" free />
                <Solid paths={reservoirCap} tone="mid" lit={isLit('master')} />
                <Line d={reservoirKnurl} tone="lo" />
              </g>

              <g {...pick('pedal')}>
                <Solid paths={pedalPivot} tone="mid" lit={isLit('pedal')} />
                <Solid paths={pedalPivotPin} tone="lo" lit={isLit('pedal')} />
                <Solid paths={pedalArm} tone="hi" lit={isLit('pedal')} />
                <Solid paths={pedalPad} tone="hi" lit={isLit('pedal')} />
                <Line d={padRidges} tone="mid" />
              </g>
            </svg>
          </Stage>
        </div>
      </Plate>
    </div>
  );
}

