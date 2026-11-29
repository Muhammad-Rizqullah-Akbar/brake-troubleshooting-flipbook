import * as React from 'react';

export type BackdropVariant =
  | 'cover-front'
  | 'profile'
  | 'toc'
  | 'theory'
  | 'booster'
  | 'rig-left'
  | 'rig-right'
  | 'troubleshoot-left'
  | 'troubleshoot-right'
  | 'summary'
  | 'bibliography'
  | 'cover-back';

interface BuildingSpec {
  x: number;
  w: number;
  h: number;
  sideW?: number;
  tone?: 'mint' | 'teal' | 'lime' | 'slate';
  roof?: 'flat' | 'stepped' | 'slanted' | 'spire' | 'dome';
  windows?: 'grid' | 'stripes' | 'none';
}

function UrbanSkylineLayers({
  pageNum,
  groundY = 716,
  horizonMistId,
}: {
  pageNum: number;
  groundY?: number;
  horizonMistId: string;
}) {
  // Deterministic per-page urban districts (Pages 01..18) with far atmospheric haze + 2.5D shadowed midground buildings
  const district = Math.floor((Math.max(1, pageNum) - 1) / 2); // 0..8 pairs (left & right form panoramic urban stretches)
  const isRightPage = pageNum % 2 === 0;
  const seedShift = (pageNum * 53) % 97;

  // Layer 1: Far Distant Skyscrapers (ultra-subtle atmospheric haze)
  const farTowers = [
    { x: (18 + seedShift) % 140, w: 46, h: 155 + ((pageNum * 17) % 40) },
    { x: 96 + ((pageNum * 19) % 45), w: 58, h: 185 + ((pageNum * 23) % 45) },
    { x: 185 + ((pageNum * 13) % 35), w: 42, h: 140 + ((pageNum * 29) % 50) },
    { x: 256 + ((pageNum * 11) % 40), w: 66, h: 205 + ((pageNum * 31) % 35) },
    { x: 348 + ((pageNum * 23) % 35), w: 52, h: 165 + ((pageNum * 19) % 45) },
    { x: 426 + ((pageNum * 17) % 40), w: 62, h: 190 + ((pageNum * 13) % 40) },
    { x: 502 - ((pageNum * 7) % 25), w: 48, h: 148 + ((pageNum * 27) % 35) },
  ];

  // Layer 2: Midground Architectural Buildings with 2.5D Side Shadows & Windows (Zero brands/text)
  const presets: BuildingSpec[][] = [
    // District 0 (Hal 01-02): Civic High-Rise & Glass Atrium
    isRightPage
      ? [
          { x: 24, w: 64, sideW: 14, h: 108, tone: 'mint', roof: 'stepped', windows: 'grid' },
          { x: 122, w: 78, sideW: 16, h: 132, tone: 'teal', roof: 'spire', windows: 'stripes' },
          { x: 244, w: 58, sideW: 12, h: 86, tone: 'lime', roof: 'flat', windows: 'grid' },
          { x: 356, w: 84, sideW: 18, h: 118, tone: 'slate', roof: 'slanted', windows: 'stripes' },
          { x: 472, w: 62, sideW: 14, h: 94, tone: 'mint', roof: 'flat', windows: 'grid' },
        ]
      : [
          { x: 20, w: 72, sideW: 16, h: 122, tone: 'teal', roof: 'flat', windows: 'stripes' },
          { x: 126, w: 56, sideW: 12, h: 92, tone: 'mint', roof: 'dome', windows: 'grid' },
          { x: 222, w: 82, sideW: 16, h: 138, tone: 'slate', roof: 'stepped', windows: 'grid' },
          { x: 348, w: 66, sideW: 14, h: 88, tone: 'lime', roof: 'slanted', windows: 'stripes' },
          { x: 454, w: 78, sideW: 16, h: 112, tone: 'mint', roof: 'flat', windows: 'grid' },
        ],
    // District 1 (Hal 03-04): Modern Commercial Glass Towers & Sawtooth Roof Structures
    isRightPage
      ? [
          { x: 18, w: 84, sideW: 16, h: 96, tone: 'mint', roof: 'slanted', windows: 'stripes' },
          { x: 136, w: 62, sideW: 14, h: 128, tone: 'teal', roof: 'flat', windows: 'grid' },
          { x: 238, w: 88, sideW: 18, h: 104, tone: 'slate', roof: 'stepped', windows: 'grid' },
          { x: 374, w: 58, sideW: 12, h: 142, tone: 'mint', roof: 'spire', windows: 'stripes' },
          { x: 468, w: 68, sideW: 14, h: 88, tone: 'lime', roof: 'flat', windows: 'grid' },
        ]
      : [
          { x: 26, w: 66, sideW: 14, h: 130, tone: 'slate', roof: 'stepped', windows: 'grid' },
          { x: 128, w: 82, sideW: 16, h: 94, tone: 'lime', roof: 'slanted', windows: 'stripes' },
          { x: 252, w: 64, sideW: 14, h: 116, tone: 'teal', roof: 'flat', windows: 'grid' },
          { x: 354, w: 78, sideW: 16, h: 102, tone: 'mint', roof: 'dome', windows: 'grid' },
          { x: 468, w: 64, sideW: 14, h: 124, tone: 'teal', roof: 'flat', windows: 'stripes' },
        ],
    // District 2 (Hal 05-06): City Overpass & Cable-Stayed Viaduct Corridor
    isRightPage
      ? [
          { x: 24, w: 58, sideW: 12, h: 118, tone: 'teal', roof: 'flat', windows: 'grid' },
          { x: 140, w: 72, sideW: 16, h: 96, tone: 'mint', roof: 'slanted', windows: 'stripes' },
          { x: 298, w: 86, sideW: 18, h: 134, tone: 'slate', roof: 'stepped', windows: 'grid' },
          { x: 440, w: 78, sideW: 16, h: 106, tone: 'lime', roof: 'flat', windows: 'stripes' },
        ]
      : [
          { x: 22, w: 76, sideW: 16, h: 108, tone: 'mint', roof: 'stepped', windows: 'stripes' },
          { x: 152, w: 68, sideW: 14, h: 138, tone: 'slate', roof: 'spire', windows: 'grid' },
          { x: 290, w: 74, sideW: 16, h: 92, tone: 'teal', roof: 'flat', windows: 'grid' },
          { x: 422, w: 82, sideW: 16, h: 116, tone: 'mint', roof: 'slanted', windows: 'stripes' },
        ],
    // District 3 (Hal 07-08): Glass Lofts & Urban Architectural Terrace
    isRightPage
      ? [
          { x: 22, w: 68, sideW: 14, h: 124, tone: 'lime', roof: 'flat', windows: 'grid' },
          { x: 126, w: 82, sideW: 16, h: 102, tone: 'mint', roof: 'dome', windows: 'stripes' },
          { x: 246, w: 62, sideW: 12, h: 136, tone: 'teal', roof: 'stepped', windows: 'grid' },
          { x: 350, w: 78, sideW: 16, h: 98, tone: 'slate', roof: 'flat', windows: 'stripes' },
          { x: 466, w: 66, sideW: 14, h: 118, tone: 'mint', roof: 'slanted', windows: 'grid' },
        ]
      : [
          { x: 24, w: 78, sideW: 16, h: 114, tone: 'teal', roof: 'slanted', windows: 'grid' },
          { x: 142, w: 60, sideW: 12, h: 140, tone: 'slate', roof: 'spire', windows: 'stripes' },
          { x: 246, w: 80, sideW: 16, h: 96, tone: 'mint', roof: 'flat', windows: 'grid' },
          { x: 368, w: 64, sideW: 14, h: 122, tone: 'lime', roof: 'stepped', windows: 'stripes' },
          { x: 464, w: 68, sideW: 14, h: 92, tone: 'teal', roof: 'flat', windows: 'grid' },
        ],
    // District 4 (Hal 09-10): Residential Mid-Rise & Arched Transit Viaduct
    isRightPage
      ? [
          { x: 20, w: 74, sideW: 16, h: 116, tone: 'slate', roof: 'flat', windows: 'grid' },
          { x: 136, w: 64, sideW: 14, h: 94, tone: 'mint', roof: 'stepped', windows: 'stripes' },
          { x: 240, w: 82, sideW: 16, h: 126, tone: 'lime', roof: 'flat', windows: 'grid' },
          { x: 366, w: 62, sideW: 12, h: 108, tone: 'teal', roof: 'slanted', windows: 'stripes' },
          { x: 462, w: 70, sideW: 14, h: 128, tone: 'mint', roof: 'dome', windows: 'grid' },
        ]
      : [
          { x: 26, w: 62, sideW: 12, h: 104, tone: 'mint', roof: 'flat', windows: 'stripes' },
          { x: 124, w: 80, sideW: 16, h: 132, tone: 'teal', roof: 'stepped', windows: 'grid' },
          { x: 250, w: 66, sideW: 14, h: 98, tone: 'slate', roof: 'slanted', windows: 'grid' },
          { x: 356, w: 76, sideW: 16, h: 120, tone: 'lime', roof: 'flat', windows: 'stripes' },
          { x: 468, w: 64, sideW: 14, h: 88, tone: 'mint', roof: 'flat', windows: 'grid' },
        ],
    // District 5-6 (Hal 11-14): Terraced Hill City & Slope Viaduct
    isRightPage
      ? [
          { x: 22, w: 66, sideW: 14, h: 134, tone: 'teal', roof: 'stepped', windows: 'grid' },
          { x: 130, w: 78, sideW: 16, h: 108, tone: 'slate', roof: 'slanted', windows: 'stripes' },
          { x: 250, w: 64, sideW: 12, h: 122, tone: 'mint', roof: 'flat', windows: 'grid' },
          { x: 360, w: 76, sideW: 16, h: 96, tone: 'lime', roof: 'dome', windows: 'stripes' },
          { x: 466, w: 64, sideW: 14, h: 114, tone: 'teal', roof: 'flat', windows: 'grid' },
        ]
      : [
          { x: 20, w: 76, sideW: 16, h: 118, tone: 'lime', roof: 'flat', windows: 'grid' },
          { x: 134, w: 66, sideW: 14, h: 142, tone: 'mint', roof: 'spire', windows: 'stripes' },
          { x: 244, w: 82, sideW: 16, h: 102, tone: 'teal', roof: 'slanted', windows: 'grid' },
          { x: 368, w: 62, sideW: 12, h: 126, tone: 'slate', roof: 'stepped', windows: 'stripes' },
          { x: 464, w: 68, sideW: 14, h: 94, tone: 'mint', roof: 'flat', windows: 'grid' },
        ],
    // District 7-8 (Hal 15-18): Downtown Skybridge Skyline & Waterfront Boulevard
    isRightPage
      ? [
          { x: 24, w: 62, sideW: 14, h: 136, tone: 'slate', roof: 'stepped', windows: 'stripes' },
          { x: 120, w: 72, sideW: 16, h: 124, tone: 'teal', roof: 'flat', windows: 'grid' },
          { x: 244, w: 82, sideW: 16, h: 108, tone: 'mint', roof: 'dome', windows: 'grid' },
          { x: 368, w: 64, sideW: 14, h: 142, tone: 'lime', roof: 'spire', windows: 'stripes' },
          { x: 468, w: 64, sideW: 14, h: 98, tone: 'teal', roof: 'flat', windows: 'grid' },
        ]
      : [
          { x: 22, w: 74, sideW: 16, h: 128, tone: 'mint', roof: 'flat', windows: 'grid' },
          { x: 138, w: 64, sideW: 14, h: 144, tone: 'slate', roof: 'spire', windows: 'stripes' },
          { x: 242, w: 76, sideW: 16, h: 104, tone: 'lime', roof: 'slanted', windows: 'grid' },
          { x: 360, w: 72, sideW: 14, h: 130, tone: 'teal', roof: 'stepped', windows: 'stripes' },
          { x: 466, w: 66, sideW: 14, h: 92, tone: 'mint', roof: 'flat', windows: 'grid' },
        ],
  ];

  const bList = presets[Math.min(presets.length - 1, district % presets.length)]!;

  const toneColors: Record<'mint' | 'teal' | 'lime' | 'slate', { front: string; shadow: string; stroke: string }> = {
    mint: { front: '#e2f8ee', shadow: '#a7e9cb', stroke: '#34996e' },
    teal: { front: '#ddf6f3', shadow: '#9ee0d7', stroke: '#0d9488' },
    lime: { front: '#effbe1', shadow: '#cbeea2', stroke: '#65a30d' },
    slate: { front: '#e7f2ef', shadow: '#b5d6cc', stroke: '#2c6e58' },
  };

  // Optional skyline bridge/skybridge/hill contour per district
  const hasViaduct = district === 2 || district === 4;
  const hasHills = district === 5 || district === 6;
  const hasSkybridge = district >= 7;

  return (
    <g aria-hidden="true">
      {/* Gentle atmospheric horizon mist so buildings fade naturally above */}
      <rect x="0" y="510" width="560" height="206" fill={`url(#${horizonMistId})`} />

      {/* Distant rolling city hills on hillside districts */}
      {hasHills && (
        <path
          d={`M0 ${groundY - 38} Q140 ${groundY - 76} 290 ${groundY - 46} T560 ${groundY - 62} V${groundY} H0 Z`}
          fill="#10b981"
          fillOpacity="0.065"
        />
      )}

      {/* LAYER 1: Distant Atmospheric Skyscraper Haze */}
      <g opacity="0.11" fill="#0d9488">
        {farTowers.map((ft, idx) => (
          <g key={idx}>
            <rect x={ft.x} y={groundY - ft.h} width={ft.w} height={ft.h} rx="1.5" />
            <rect
              x={ft.x + ft.w}
              y={groundY - ft.h + 4}
              width="9"
              height={ft.h - 4}
              fill="#064e3b"
              fillOpacity="0.45"
            />
            {idx % 2 === 0 && (
              <rect x={ft.x + ft.w * 0.25} y={groundY - ft.h - 14} width={ft.w * 0.5} height="14" rx="1" />
            )}
          </g>
        ))}
      </g>

      {/* Elevated Highway Viaduct or Twin-Tower Skybridge connecting city layers */}
      {hasViaduct && (
        <g opacity="0.22" fill="#059669">
          <rect x="0" y={groundY - 54} width="560" height="8" />
          {[55, 165, 275, 385, 495].map((px) => (
            <rect key={px} x={px} y={groundY - 46} width="10" height="46" fill="#065f46" />
          ))}
        </g>
      )}
      {hasSkybridge && (
        <g opacity="0.24" fill="#0d9488">
          <rect x="192" y={groundY - 82} width="58" height="10" rx="2" stroke="#065f46" strokeWidth="0.6" />
        </g>
      )}

      {/* LAYER 2: 2.5D Shadowed Midground Architectural Buildings */}
      <g opacity="0.48">
        {bList.map((b, idx) => {
          const t = toneColors[b.tone ?? 'mint'];
          const sideW = b.sideW ?? 14;
          const topY = groundY - b.h;
          const rows = Math.max(2, Math.floor((b.h - 22) / 14));
          const cols = Math.max(2, Math.floor((b.w - 14) / 14));

          return (
            <g key={idx}>
              {/* Diagonal Ground Cast Shadow */}
              <polygon
                points={`${b.x + b.w},${groundY} ${b.x + b.w + sideW + 18},${groundY} ${b.x + b.w + sideW + 6},${groundY - 8} ${b.x + b.w},${groundY - 8}`}
                fill="#064e3b"
                fillOpacity="0.1"
              />

              {/* 2.5D Shaded Right Wall Facade */}
              <polygon
                points={`${b.x + b.w},${topY} ${b.x + b.w + sideW},${topY + 6} ${b.x + b.w + sideW},${groundY} ${b.x + b.w},${groundY}`}
                fill={t.shadow}
                stroke={t.stroke}
                strokeOpacity="0.25"
                strokeWidth="0.7"
              />

              {/* Lit Front Wall Facade */}
              <rect
                x={b.x}
                y={topY}
                width={b.w}
                height={b.h}
                fill={t.front}
                stroke={t.stroke}
                strokeOpacity="0.32"
                strokeWidth="0.8"
              />

              {/* Architectural Roof Variations */}
              {b.roof === 'stepped' && (
                <g>
                  <rect
                    x={b.x + 10}
                    y={topY - 12}
                    width={b.w - 20}
                    height="12"
                    fill={t.front}
                    stroke={t.stroke}
                    strokeOpacity="0.32"
                    strokeWidth="0.7"
                  />
                  <polygon
                    points={`${b.x + b.w - 10},${topY - 12} ${b.x + b.w - 10 + sideW * 0.7},${topY - 8} ${b.x + b.w - 10 + sideW * 0.7},${topY + 4} ${b.x + b.w - 10},${topY}`}
                    fill={t.shadow}
                  />
                </g>
              )}
              {b.roof === 'slanted' && (
                <polygon
                  points={`${b.x},${topY} ${b.x + b.w},${topY - 14} ${b.x + b.w},${topY}`}
                  fill={t.shadow}
                  fillOpacity="0.6"
                />
              )}
              {b.roof === 'spire' && (
                <g>
                  <rect x={b.x + b.w * 0.25} y={topY - 10} width={b.w * 0.5} height="10" fill={t.shadow} />
                  <line x1={b.x + b.w / 2} y1={topY - 10} x2={b.x + b.w / 2} y2={topY - 26} stroke={t.stroke} strokeWidth="1.2" />
                </g>
              )}
              {b.roof === 'dome' && (
                <path
                  d={`M ${b.x + 8} ${topY} A ${(b.w - 16) / 2} 14 0 0 1 ${b.x + b.w - 8} ${topY} Z`}
                  fill={t.shadow}
                  fillOpacity="0.7"
                />
              )}

              {/* Realistic Curtain-Wall Windows & Sunlit Reflections */}
              {b.windows === 'grid' &&
                Array.from({ length: rows }).map((_, r) =>
                  Array.from({ length: cols }).map((__, c) => {
                    const lit = (r * 3 + c + pageNum) % 5 === 0;
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={b.x + 7 + c * ((b.w - 14) / cols)}
                        y={topY + 10 + r * 12}
                        width="7"
                        height="7"
                        rx="0.8"
                        fill={lit ? '#bef264' : '#ffffff'}
                        fillOpacity={lit ? 0.75 : 0.72}
                        stroke={t.stroke}
                        strokeOpacity="0.16"
                        strokeWidth="0.4"
                      />
                    );
                  }),
                )}

              {b.windows === 'stripes' &&
                Array.from({ length: rows }).map((_, r) => (
                  <rect
                    key={r}
                    x={b.x + 6}
                    y={topY + 10 + r * 11}
                    width={b.w - 12}
                    height="5"
                    rx="1"
                    fill={r % 3 === 0 ? '#ecfccb' : '#ffffff'}
                    fillOpacity="0.72"
                    stroke={t.stroke}
                    strokeOpacity="0.15"
                    strokeWidth="0.4"
                  />
                ))}
            </g>
          );
        })}
      </g>

      {/* LAYER 3: Urban Trees with Ground Shadows + Sleek Streetlamps */}
      {[18, 108, 224, 342, 456, 536].map((tx, i) => {
        const shift = (tx + (pageNum % 3) * 14) % 540;
        const isLamp = i % 2 === 1;
        if (isLamp) {
          return (
            <g key={`l-${i}`} transform={`translate(${shift}, ${groundY - 36})`} opacity="0.48">
              <ellipse cx="9" cy="2" rx="8" ry="3.5" fill="#bef264" fillOpacity="0.4" />
              <path d="M0 36 V5 Q0 0 6 0 H11" fill="none" stroke="#065f46" strokeWidth="1.2" />
              <rect x="7" y="0" width="5" height="2" rx="1" fill="#84cc16" />
            </g>
          );
        }
        return (
          <g key={`t-${i}`} transform={`translate(${shift}, ${groundY - 26})`} opacity="0.58">
            <ellipse cx="11" cy="26" rx="10" ry="2.2" fill="#064e3b" fillOpacity="0.18" />
            <rect x="7.5" y="15" width="2.8" height="11" fill="#065f46" />
            <circle cx="9" cy="11" r="8.5" fill="#10b981" fillOpacity="0.45" />
            <circle cx="13.5" cy="13" r="6" fill="#84cc16" fillOpacity="0.45" />
          </g>
        );
      })}
    </g>
  );
}

function BottomCarTrack({
  pageNum,
  trackGradId,
  carGradId,
}: {
  pageNum: number;
  trackGradId: string;
  carGradId: string;
}) {
  const progress = Math.max(0, Math.min(1, (pageNum - 1) / 25));
  const carX = 48 + progress * 442;
  const groundY = 716;

  return (
    <g aria-hidden="true">
      {/* Sidewalk Curb */}
      <rect x="0" y={groundY - 2} width="560" height="3" fill="#a7f3d0" fillOpacity="0.7" />
      {/* Shaded Urban Asphalt Roadway */}
      <rect x="0" y={groundY + 1} width="560" height="19" fill="#064e3b" fillOpacity="0.9" />
      {/* Progress Track Accent along road edge */}
      <line x1="20" y1={groundY + 1} x2={carX} y2={groundY + 1} stroke={`url(#${trackGradId})`} strokeWidth="2.2" strokeLinecap="round" />
      {/* Dashed Center Lane Markings */}
      <line
        x1="12"
        y1={groundY + 10.5}
        x2="548"
        y2={groundY + 10.5}
        stroke="#ecfdf5"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeDasharray="10 8"
      />
      {/* Milestone Dots along Upper Road Curb */}
      {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
        <circle
          key={i}
          cx={48 + t * 442}
          cy={groundY + 1}
          r="2.1"
          fill={progress >= t ? '#84cc16' : '#ffffff'}
          stroke="#064e3b"
          strokeWidth="0.8"
        />
      ))}

      {/* Moving Urban Sedan Vector with Ground Shadow & Alloy Brake-Disc Wheels */}
      <g transform={`translate(${carX - 18}, ${groundY - 12})`}>
        {/* Cast Shadow Under Chassis */}
        <ellipse cx="19" cy="17.5" rx="18" ry="2.2" fill="#022c22" fillOpacity="0.55" />
        {/* Motion Speed Trails */}
        <line x1="-15" y1="10.5" x2="-3" y2="10.5" stroke="#84cc16" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="-10" y1="13.5" x2="-2" y2="13.5" stroke="#10b981" strokeOpacity="0.7" strokeWidth="1" strokeLinecap="round" />
        {/* Car Body */}
        <path
          d="M 2 14 L 5 8 L 13 4 L 24 4 L 31 8.5 L 36 10 L 36 14.5 L 2 14.5 Z"
          fill={`url(#${carGradId})`}
          stroke="#064e3b"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Tinted Cabin Window */}
        <path d="M 13.5 5.6 L 23 5.6 L 28.5 8.8 L 9 8.8 Z" fill="#ecfdf5" fillOpacity="0.94" />
        {/* Subtle Door Seam */}
        <line x1="18.5" y1="9" x2="18.5" y2="14" stroke="#064e3b" strokeOpacity="0.35" strokeWidth="0.7" />
        {/* Warm Lime Headlight Beam */}
        <polygon points="36,10.5 50,8 50,14 36,12.5" fill="#bef264" fillOpacity="0.72" />
        {/* Wheels with Brake Disc Core */}
        <circle cx="9.5" cy="14.8" r="3.4" fill="#064e3b" />
        <circle cx="9.5" cy="14.8" r="1.4" fill="#84cc16" />
        <circle cx="28.5" cy="14.8" r="3.4" fill="#064e3b" />
        <circle cx="28.5" cy="14.8" r="1.4" fill="#84cc16" />
      </g>
    </g>
  );
}

function UpperEditorialSkyLayers({
  pageNum,
  variant,
  sunWashId,
  sunBeamId,
  sunOrbId,
}: {
  pageNum: number;
  variant: BackdropVariant;
  sunWashId: string;
  sunBeamId: string;
  sunOrbId: string;
}) {
  const district = Math.floor((Math.max(1, pageNum) - 1) / 2); // 0..8
  const isRight = pageNum % 2 === 0;
  // Deterministic per-page sun locus & gentle editorial sky mood (Pages 01..18)
  const sunX = isRight ? 492 - ((pageNum * 17) % 58) : 76 + ((pageNum * 23) % 64);
  const sunY = 48 + ((pageNum * 19) % 38);
  const cloudShiftA = ((pageNum * 41) % 180) + (isRight ? 60 : 210);
  const cloudShiftB = ((pageNum * 67) % 150) + (isRight ? 260 : 40);
  const sweepOffset = (pageNum * 29) % 85;

  // Per-district/variant atmospheric motif so each page feels fresh yet unified
  const arcRadiusA = 112 + ((pageNum * 13) % 36);
  const arcRadiusB = arcRadiusA - 36;
  const showDoubleBeam = variant === 'troubleshoot-left' || variant === 'troubleshoot-right' || district === 3;
  const showWindRibbons = district === 2 || district === 4 || district === 5;
  const showDistantBirds = district >= 5 || variant === 'summary';

  return (
    <g aria-hidden="true">
      {/* Diagonal Sunlit Editorial Sky Wash (fades smoothly to white in core reading area) */}
      <rect x="0" y="0" width="560" height="440" fill={`url(#${sunWashId})`} />

      {/* Soft Diagonal Sunbeam Shafts unique to page lighting angle */}
      <polygon
        points={
          isRight
            ? `${sunX + 40},0 ${sunX - 95},0 ${110 + sweepOffset},320 ${260 + sweepOffset},320`
            : `${Math.max(0, sunX - 40)},0 ${sunX + 105},0 ${340 - sweepOffset},320 ${190 - sweepOffset},320`
        }
        fill={`url(#${sunBeamId})`}
      />
      {showDoubleBeam && (
        <polygon
          points={
            isRight
              ? `560,${40 + sweepOffset * 0.4} 560,${145 + sweepOffset * 0.4} ${265},360 ${170},360`
              : `0,${40 + sweepOffset * 0.4} 0,${145 + sweepOffset * 0.4} ${310},360 ${400},360`
          }
          fill={`url(#${sunBeamId})`}
          opacity="0.65"
        />
      )}

      {/* Gentle Morning Sun Halo + Editorial Concentric Arcs */}
      <circle cx={sunX} cy={sunY} r={arcRadiusA} fill={`url(#${sunOrbId})`} />
      <circle
        cx={sunX}
        cy={sunY}
        r={arcRadiusA}
        fill="none"
        stroke="#84cc16"
        strokeOpacity="0.13"
        strokeWidth="1"
      />
      <circle
        cx={sunX}
        cy={sunY}
        r={arcRadiusB}
        fill="none"
        stroke="#0d9488"
        strokeOpacity="0.11"
        strokeWidth="0.85"
        strokeDasharray={isRight ? '5 6' : '3 5'}
      />

      {/* Soft Whisper Clouds in Upper Margin (never obscuring body text) */}
      <g fill="#ffffff" opacity="0.72">
        <path
          d={`M ${cloudShiftA} ${74 + (pageNum % 3) * 8} Q ${cloudShiftA + 18} ${59 + (pageNum % 3) * 8} ${cloudShiftA + 42} ${64 + (pageNum % 3) * 8} Q ${cloudShiftA + 62} ${52 + (pageNum % 3) * 8} ${cloudShiftA + 84} ${65 + (pageNum % 3) * 8} Q ${cloudShiftA + 102} ${66 + (pageNum % 3) * 8} ${cloudShiftA + 106} ${76 + (pageNum % 3) * 8} Z`}
        />
        <ellipse
          cx={cloudShiftB}
          cy={102 + ((pageNum * 7) % 18)}
          rx={40 + (pageNum % 4) * 5}
          ry="8.5"
          opacity="0.65"
        />
      </g>

      {/* Flowing Breeze Curves on Transit / Hillside Pages */}
      {showWindRibbons && (
        <g stroke="#0d9488" strokeOpacity="0.12" strokeWidth="1" fill="none" strokeLinecap="round">
          <path d={`M ${90 + sweepOffset} 68 Q ${210 + sweepOffset * 0.4} 58 ${325 + sweepOffset * 0.2} 70`} />
          <path d={`M ${135 + sweepOffset} 78 Q ${250 + sweepOffset * 0.4} 70 ${355 + sweepOffset * 0.2} 80`} strokeOpacity="0.08" />
        </g>
      )}

      {/* Minimalist Distant Sky Silhouettes on Open Panorama Pages */}
      {showDistantBirds && (
        <g stroke="#065f46" strokeOpacity="0.18" strokeWidth="1" fill="none" strokeLinecap="round">
          <path d={`M ${260 + (pageNum % 5) * 18} 56 Q ${264 + (pageNum % 5) * 18} 52 ${268 + (pageNum % 5) * 18} 56 Q ${272 + (pageNum % 5) * 18} 52 ${276 + (pageNum % 5) * 18} 56`} />
          <path d={`M ${288 + (pageNum % 5) * 18} 63 Q ${291 + (pageNum % 5) * 18} 60 ${294 + (pageNum % 5) * 18} 63 Q ${297 + (pageNum % 5) * 18} 60 ${300 + (pageNum % 5) * 18} 63`} />
        </g>
      )}

      {/* Clean Rounded Editorial Paper Frame tying Sky, Cards & Urban Cityscape Together */}
      <rect
        x="14"
        y="14"
        width="532"
        height="696"
        rx="12"
        fill="none"
        stroke="#10b981"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      {/* Subtle Top Corner Solar Accent Marks unique per Left / Right spread */}
      <circle
        cx={isRight ? 536 : 24}
        cy="24"
        r="2.4"
        fill="#84cc16"
        fillOpacity="0.45"
      />
    </g>
  );
}

export function PageBackdrop({ variant, pageNum = 1 }: { variant: BackdropVariant; pageNum?: number }) {
  const uid = React.useId().replace(/:/g, '');
  const sunWashId = `sunWash-${uid}`;
  const sunBeamId = `sunBeam-${uid}`;
  const sunOrbId = `sunOrb-${uid}`;
  const horizonMistId = `horizonMist-${uid}`;
  const folioBackId = `folioBackWash-${uid}`;
  const trackGradId = `trackGrad-${uid}`;
  const carGradId = `carGrad-${uid}`;

  if (variant === 'cover-front' || variant === 'cover-back') {
    return (
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <img
          src="/assets/workshop-accent.jpg"
          alt=""
          className="w-full h-full object-cover opacity-26 mix-blend-multiply"
        />
        <div
          className="absolute inset-x-0 top-0 h-2.5"
          style={{ background: 'linear-gradient(90deg, #0d9488 0%, #10b981 55%, #84cc16 100%)' }}
        />
        <svg viewBox="0 0 560 740" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          <circle cx="465" cy="145" r="115" fill="none" stroke="rgba(16,185,129,0.22)" strokeWidth="1.2" />
          <circle cx="465" cy="145" r="78" fill="none" stroke="rgba(132,204,22,0.3)" strokeWidth="1" strokeDasharray="4 4" />
        </svg>
      </div>
    );
  }

  // Unique morning-to-golden-mint sky warmth palette per chapter/page
  const isRight = pageNum % 2 === 0;
  const palettes = [
    { top: '#ecfccb', mid: '#d1fae5' }, // bright morning lime-mint
    { top: '#d1fae5', mid: '#ccfbf1' }, // crisp emerald-teal air
    { top: '#fef9c3', mid: '#d1fae5' }, // warm sunlit citrus-mint
    { top: '#ccfbf1', mid: '#ecfccb' }, // fresh urban breeze
  ];
  const pal = palettes[(pageNum - 1) % palettes.length]!;

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden bg-white" aria-hidden="true">
      <svg
        viewBox="0 0 560 740"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-full"
      >
      <defs>
        <linearGradient
          id={sunWashId}
          x1={isRight ? '100%' : '0%'}
          y1="0%"
          x2={isRight ? '12%' : '88%'}
          y2="78%"
        >
          <stop offset="0%" stopColor={pal.top} stopOpacity="0.46" />
          <stop offset="38%" stopColor={pal.mid} stopOpacity="0.24" />
          <stop offset="76%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={sunBeamId}
          x1={isRight ? '100%' : '0%'}
          y1="0%"
          x2={isRight ? '20%' : '80%'}
          y2="100%"
        >
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.22" />
          <stop offset="65%" stopColor="#d9f99d" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={sunOrbId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#bef264" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={horizonMistId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="55%" stopColor="#f0fdf4" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#dcfce7" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={folioBackId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={trackGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="55%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#84cc16" />
        </linearGradient>
        <linearGradient id={carGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#84cc16" />
        </linearGradient>
      </defs>

      {/* Comfort-First Pure Paper Base + Top Accent Trim */}
      <rect width="560" height="740" fill="#ffffff" />
      <rect x="0" y="0" width="560" height="3.5" fill={`url(#${trackGradId})`} />

      {/* Per-Page Unique Sunlit Editorial Upper Backdrop (Katalog 3) */}
      <UpperEditorialSkyLayers
        pageNum={pageNum}
        variant={variant}
        sunWashId={sunWashId}
        sunBeamId={sunBeamId}
        sunOrbId={sunOrbId}
      />

      {/* Multi-Layer Realistic Shadowed Urban Cityscape (Zero Brand Names) */}
      <UrbanSkylineLayers pageNum={pageNum} groundY={716} horizonMistId={horizonMistId} />

      {/* Gentle Frosted Readability Band behind Folio Strip (y = 678..702) */}
      <rect x="0" y="678" width="560" height="24" fill={`url(#${folioBackId})`} />

      {/* Foreground Shaded Urban Street & Moving Car (Hal. 01 -> 18) */}
      <BottomCarTrack pageNum={pageNum} trackGradId={trackGradId} carGradId={carGradId} />
      </svg>
    </div>
  );
}
