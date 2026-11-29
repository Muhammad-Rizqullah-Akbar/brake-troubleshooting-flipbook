import * as React from 'react';
import { createPortal } from 'react-dom';
import { PhysicalBook, type PhysicalBookHandle } from './components/PhysicalBook';
import {
  type CaliperVariant,
  type DiscRotorVariant,
  type DrumTypeVariant,
  type HydraulicFaultVariant,
} from './brake/rigsData';
import { BOOK_LAYOUT_CTX, useViewportMode } from './hooks/useViewportMode';
import {
  BackCoverPage,
  BibliographyRightPage,
  BoosterDetailLeftPage,
  CaseLeftPage,
  CaseRightPage,
  CoverFrontPage,
  DiscAnatomyLeftPage,
  DiscConceptLeftPage,
  DiscRigLeftPage,
  DrumAnatomyRightPage,
  DrumConceptRightPage,
  DrumRigLeftPage,
  GeneralRigLeftPage,
  HydraulicFlowRightPage,
  MasterCylinderRightPage,
  ProfileVarkPage,
  RigShowcaseRightPage,
  SummaryGameLeftPage,
  TOC_ITEMS,
  TheoryConceptsLeftPage,
  TocRightPage,
  TroubleshootingIntroLeftPage,
  TroubleshootingMapRightPage,
} from './pages/BookPages';
import {
  MobileUnifiedCasePage,
  MobileUnifiedDiscPage,
  MobileUnifiedDrumPage,
  MobileUnifiedGeneralPage,
  type CaseContentData,
} from './pages/MobileUnifiedPages';

const MOBILE_STEPS = [
  0, 1, 2, 3, 4, 5, 6, 7, 8,
  9,
  11, 12,
  13,
  15,
  17, 18,
  19,
  21,
  23,
  25, 26, 27,
] as const;

const MERGED_PAIR_RIGHT_TO_LEFT: Record<number, number> = {
  10: 9,
  14: 13,
  16: 15,
  20: 19,
  22: 21,
  24: 23,
};

const MERGED_FOLIO_LABELS: Record<number, string> = {
  9: 'HAL. 09–10',
  13: 'HAL. 13–14',
  15: 'HAL. 15–16',
  19: 'HAL. 19–20',
  21: 'HAL. 21–22',
  23: 'HAL. 23–24',
};

function normalizeMobilePage(idx: number): number {
  const clamped = Math.max(0, Math.min(27, idx));
  return MERGED_PAIR_RIGHT_TO_LEFT[clamped] ?? clamped;
}

function stepMobilePage(idx: number, delta: -1 | 1): number {
  const norm = normalizeMobilePage(idx);
  const pos = MOBILE_STEPS.indexOf(norm as (typeof MOBILE_STEPS)[number]);
  const safePos = pos >= 0 ? pos : 0;
  const nextPos = Math.max(0, Math.min(MOBILE_STEPS.length - 1, safePos + delta));
  return MOBILE_STEPS[nextPos]!;
}

const CASE_CONTENT: Record<'drag' | 'fade' | 'hydraulic', CaseContentData> = {
  drag: {
    caseBadge: 'KASUS 01 · REM SERET',
    title: 'Rem Seret (Brake Drag)',
    audioTitle: 'Audio Kasus 1: Analisis Rem Seret (Brake Drag)',
    audioScript:
      'Brake drag terjadi ketika kampas rem tetap menempel cakram setelah pedal dilepas akibat piston kaliper gagal retract, seal mengeras, atau guide pin kering.',
    symptoms: [
      'Roda terasa berat ketika diputar',
      'Kendaraan terasa tertahan saat berjalan',
      'Adanya gesekan sisa antara kampas dan cakram',
    ],
    causes: [
      'Piston kaliper tidak dapat kembali (retract) optimal',
      'Gangguan atau pengerasan pada seal piston',
      'Guide pin kering menghambat kaliper bergeser bebas',
    ],
    checks: [
      'Putar roda bebas setelah pedal dilepas',
      'Amati retraksi piston kaliper',
      'Cek kondisi & kelenturan seal piston',
      'Periksa kebebasan gerak guide pin',
      'Periksa keausan & sisa gesekan kampas',
    ],
    analysisRows: [
      ['Roda terasa berat ketika diputar.', 'Terdapat hambatan pengereman meski pedal tidak ditekan.'],
      ['Kampas rem masih menempel cakram.', 'Kampas tidak kembali ke posisi bebas seperti kondisi normal.'],
      ['Piston kaliper tidak kembali optimal.', 'Menahan tekanan pada kampas; cek kondisi seal piston.'],
      ['Guide pin macet atau kurang pelumas.', 'Menghambat gerak geser kaliper sehingga kampas terus bergesekan.'],
    ],
    diagnosis: 'Rem seret (brake drag) akibat piston kaliper macet atau guide pin kurang pelumas.',
    fix: 'Bersihkan piston & ganti seal aus, lumasi guide pin, lalu uji putar bebas roda.',
    videoCode: 'VIDEO 01',
    videoTitle: 'Brake Drag (Rem Seret)',
    videoUrl: '/assets/video/brake-drag.mp4',
    videoCheckpoints: ['Uji putar bebas roda', 'Cek seal & piston', 'Lumasi guide pin'],
  },
  fade: {
    caseBadge: 'KASUS 02 · BRAKE FADE',
    title: 'Penurunan Daya Rem (Brake Fade)',
    audioTitle: 'Audio Kasus 2: Analisis Brake Fade & Suhu Rem',
    audioScript:
      'Brake fade terjadi akibat pengereman berulang hingga suhu cakram melonjak ekstrem. Koefisien gesek kampas turun sementara dan pulih kembali setelah rem mendingin.',
    symptoms: [
      'Daya pengereman menurun setelah rem berulang',
      'Pedal diinjak penuh tanpa perlambatan optimal',
      'Kemampuan rem pulih kembali saat dingin',
    ],
    causes: [
      'Akumulasi panas berlebih akibat rem berulang',
      'Penurunan koefisien gesek kampas karena suhu tinggi',
      'Material gesek atau cakram sudah tidak layak',
    ],
    checks: [
      'Periksa riwayat pemakaian rem berulang di turunan',
      'Periksa ketebalan & permukaan kampas rem',
      'Amati tanda panas berlebih pada permukaan cakram',
      'Ukur suhu rem pakai infrared thermometer',
      'Uji daya pengereman ulang setelah suhu turun',
    ],
    analysisRows: [
      ['Temperatur komponen meningkat pasca rem berulang.', 'Pengereman berulang menumpuk panas berlebih di komponen.'],
      ['Daya pengereman menurun saat temperatur naik.', 'Panas tinggi menurunkan koefisien gesek material kampas.'],
      ['Kampas tidak aus berlebih tapi daya rem turun.', 'Berkaitan dengan efek temperatur, bukan keausan fisik kampas.'],
      ['Kemampuan pengereman membaik setelah dingin.', 'Mengonfirmasi terjadinya thermal brake fade pada sistem.'],
    ],
    diagnosis: 'Penurunan daya pengereman (brake fade) akibat peningkatan temperatur berlebih.',
    fix: 'Hentikan pengereman berulang hingga dingin, periksa kelayakan kampas & cakram lalu uji ulang.',
    videoCode: 'VIDEO 02',
    videoTitle: 'Brake Fade (Penurunan Daya Rem)',
    videoUrl: '/assets/video/brake-fade.mp4',
    videoCheckpoints: ['Cek suhu infrared', 'Amati efek panas', 'Uji setelah dingin'],
  },
  hydraulic: {
    caseBadge: 'KASUS 03 · GANGGUAN HIDRAULIK',
    title: 'Gangguan Hidraulik / Rem Kurang Pakem',
    audioTitle: 'Audio Kasus 3: Gangguan Hidraulik & Prosedur Bleeding',
    audioScript:
      'Pedal rem terasa lunak atau terlalu dalam menandakan adanya udara di saluran hidraulik atau kebocoran minyak rem. Lakukan perbaikan titik bocor, ganti kampas aus, lalu bleeding hingga pedal kembali kokoh.',
    symptoms: [
      'Jarak pengereman lebih panjang dari normal',
      'Pedal terasa lunak (spongy) atau terlalu dalam',
      'Bunyi grinding/squeaking atau menarik satu sisi',
    ],
    causes: [
      'Udara terperangkap di dalam saluran minyak rem',
      'Kebocoran pada reservoir, pipa, selang, atau seal',
      'Kampas aus atau permukaan terkontaminasi oli rem',
    ],
    checks: [
      'Periksa tinggi & kondisi minyak di reservoir',
      'Inspeksi kebocoran selang, pipa & sambungan',
      'Rasakan tinggi & kekerasan injakan pedal rem',
      'Periksa gelembung udara & ketebalan kampas rem',
    ],
    analysisRows: [
      ['Pedal rem terasa lunak atau terlalu dalam.', 'Menunjukkan sistem hidraulik belum bekerja optimal.'],
      ['Ditemukan udara dalam saluran hidraulik.', 'Udara mudah dimampatkan sehingga pedal empuk → perlu bleeding.'],
      ['Minyak rem pada reservoir terus berkurang.', 'Adanya kehilangan volume fluida yang perlu ditelusuri lebih lanjut.'],
      ['Kebocoran pada selang, pipa, atau sambungan.', 'Menurunkan tekanan kerja sirkuit sehingga pengereman melemah.'],
      ['Kampas rem atau sepatu rem mengalami keausan.', 'Kemampuan komponen gesek menahan laju kendaraan menurun.'],
    ],
    diagnosis: 'Rem kurang pakem akibat udara di saluran, kebocoran hidraulik, atau keausan komponen gesek.',
    fix: 'Perbaiki titik bocor, ganti kampas aus/terkontaminasi, lalu lakukan bleeding & uji jalan.',
    videoCode: 'VIDEO 03',
    videoTitle: 'Gangguan Sistem Hidraulik',
    videoUrl: '/assets/video/gangguan-hidraulik.mp4',
    videoCheckpoints: ['Cek level reservoir', 'Inspeksi kebocoran', 'Prosedur bleeding'],
  },
};

function TocDrawerModal({
  open,
  currentPage,
  onClose,
  onJump,
}: {
  open: boolean;
  currentPage: number;
  onClose: () => void;
  onJump: (pageIndex: number) => void;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9990] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-emerald-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Daftar Isi Modul"
    >
      <div
        className="w-full sm:max-w-md max-h-[82dvh] rounded-t-2xl sm:rounded-2xl bg-white border border-emerald-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-emerald-100 bg-emerald-50/85 flex items-center justify-between">
          <div>
            <div className="font-mono-tech text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">
              Navigasi Cepat
            </div>
            <h3 className="font-heading text-base font-extrabold text-emerald-950">
              Daftar Isi Modul VARK
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar isi"
            className="px-3 py-1 rounded-lg text-xs font-heading font-bold bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 cursor-pointer"
          >
            ✕ Tutup
          </button>
        </div>

        <div className="p-3 overflow-y-auto custom-scroll space-y-1.5">
          {TOC_ITEMS.map((item) => {
            const active =
              currentPage === item.page || (item.page > 0 && item.page < 27 && currentPage === item.page + 1);
            return (
              <button
                key={item.bab}
                type="button"
                onClick={() => {
                  onJump(item.page);
                  onClose();
                }}
                className="w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer"
                style={{
                  background: active ? 'linear-gradient(135deg, #ecfdf5 0%, #f7fee7 100%)' : '#ffffff',
                  borderColor: active ? '#10b981' : 'rgba(16,185,129,0.2)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-tech text-[11px] font-bold text-emerald-700 w-14 shrink-0">
                    {item.bab}
                  </span>
                  <span className="font-heading text-[13px] font-semibold text-emerald-950 truncate">
                    {item.title}
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] font-semibold text-emerald-700 shrink-0">
                  {item.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function App() {
  const vp = useViewportMode();
  const bookRef = React.useRef<PhysicalBookHandle>(null);
  const mobileScrollRef = React.useRef<HTMLDivElement>(null);
  const swipeRef = React.useRef<{ active: boolean; x: number; y: number } | null>(null);

  const [currentPage, setCurrentPage] = React.useState(0);
  const [mobileFlip, setMobileFlip] = React.useState<{ dir: 'next' | 'prev'; tick: number } | null>(null);
  const [tocOpen, setTocOpen] = React.useState(false);

  // Shared state per Rig so Left explanation & Right 3D Rig stay 100% synced
  const [genPart, setGenPart] = React.useState('booster');
  const [genPedal, setGenPedal] = React.useState(35);

  const [discPart, setDiscPart] = React.useState('caliper');
  const [discPedal, setDiscPedal] = React.useState(40);
  const [discVariant, setDiscVariant] = React.useState<DiscRotorVariant>('ventilated');
  const [caliperVariant, setCaliperVariant] = React.useState<CaliperVariant>('floating');

  const [drumPart, setDrumPart] = React.useState('shoe');
  const [drumPedal, setDrumPedal] = React.useState(40);
  const [drumVariant, setDrumVariant] = React.useState<DrumTypeVariant>('simpleks');

  // Bab II Case Simulations
  const [dragPart, setDragPart] = React.useState('caliper');
  const [dragPedal, setDragPedal] = React.useState(0);
  const [dragFaultActive, setDragFaultActive] = React.useState(true);

  const [fadePart, setFadePart] = React.useState('rotor');
  const [fadePedal, setFadePedal] = React.useState(70);
  const [fadeTempC, setFadeTempC] = React.useState(240);

  const [hydPart, setHydPart] = React.useState('bleeder');
  const [hydPedal, setHydPedal] = React.useState(65);
  const [hydVariant, setHydVariant] = React.useState<HydraulicFaultVariant>('air');
  const [airBubbles, setAirBubbles] = React.useState(3);
  const [quizAnswers, setQuizAnswers] = React.useState<Record<string, number>>({});

  const onSelectQuizAnswer = React.useCallback((questionId: string, optionIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }, []);

  const clampPage = (idx: number) => Math.max(0, Math.min(27, idx));

  const activeMobPage = vp.isMobileReader ? normalizeMobilePage(currentPage) : currentPage;
  const mobStepIndex = Math.max(
    0,
    MOBILE_STEPS.indexOf(activeMobPage as (typeof MOBILE_STEPS)[number]),
  );

  const jumpTo = (pageIndex: number) => {
    const target = vp.isMobileReader ? normalizeMobilePage(clampPage(pageIndex)) : clampPage(pageIndex);
    if (vp.isMobileReader) {
      if (target !== activeMobPage) {
        setMobileFlip({ dir: target >= activeMobPage ? 'next' : 'prev', tick: Date.now() });
        setCurrentPage(target);
      }
    } else {
      bookRef.current?.flipTo(target);
    }
  };

  const goPrev = () => {
    if (vp.isMobileReader) {
      setCurrentPage((p) => {
        const cur = normalizeMobilePage(p);
        const next = stepMobilePage(cur, -1);
        if (next !== cur) setMobileFlip({ dir: 'prev', tick: Date.now() });
        return next;
      });
    } else {
      bookRef.current?.flipPrev();
    }
  };

  const goNext = () => {
    if (vp.isMobileReader) {
      setCurrentPage((p) => {
        const cur = normalizeMobilePage(p);
        const next = stepMobilePage(cur, 1);
        if (next !== cur) setMobileFlip({ dir: 'next', tick: Date.now() });
        return next;
      });
    } else {
      bookRef.current?.flipNext();
    }
  };

  const openBook = () => {
    if (currentPage === 0) goNext();
  };

  // Scroll mobile page back to top smoothly when turning pages
  React.useEffect(() => {
    if (vp.isMobileReader && mobileScrollRef.current) {
      mobileScrollRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [currentPage, vp.isMobileReader]);

  // Keyboard arrows work uniformly in Mobile Reader too
  React.useEffect(() => {
    if (!vp.isMobileReader) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'IFRAME') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentPage((p) => {
          const cur = normalizeMobilePage(p);
          const next = stepMobilePage(cur, 1);
          if (next !== cur) setMobileFlip({ dir: 'next', tick: Date.now() });
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentPage((p) => {
          const cur = normalizeMobilePage(p);
          const next = stepMobilePage(cur, -1);
          if (next !== cur) setMobileFlip({ dir: 'prev', tick: Date.now() });
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [vp.isMobileReader]);

  const isSpreadVisible = (leftPage: number, rightPage = leftPage + 1) => {
    if (vp.isMobileReader) {
      return activeMobPage === rightPage || activeMobPage === leftPage;
    }
    return Math.abs(currentPage - leftPage) <= 2 || Math.abs(currentPage - rightPage) <= 2;
  };

  // Mobile horizontal swipe handler (never interrupts 3D OrbitControls, sliders, or audio)
  const onMobileTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const target = e.target as Element | null;
    if (target?.closest('[data-no-flip="true"], button, a, input, select, textarea, video, audio')) {
      swipeRef.current = null;
      return;
    }
    const t = e.touches[0]!;
    swipeRef.current = { active: true, x: t.clientX, y: t.clientY };
  };

  const onMobileTouchEnd = (e: React.TouchEvent) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start?.active || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0]!;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const genStageProps = {
    kind: 'general' as const,
    isActivePage: isSpreadVisible(9, 10),
    selectedPart: genPart,
    onSelectPart: setGenPart,
    pedalPercent: genPedal,
    setPedalPercent: setGenPedal,
  };

  const discStageProps = {
    kind: 'disc' as const,
    isActivePage: isSpreadVisible(13, 14),
    selectedPart: discPart,
    onSelectPart: setDiscPart,
    pedalPercent: discPedal,
    setPedalPercent: setDiscPedal,
    discVariant,
    onChangeDiscVariant: setDiscVariant,
    caliperVariant,
    onChangeCaliperVariant: setCaliperVariant,
  };

  const drumStageProps = {
    kind: 'drum' as const,
    isActivePage: isSpreadVisible(15, 16),
    selectedPart: drumPart,
    onSelectPart: setDrumPart,
    pedalPercent: drumPedal,
    setPedalPercent: setDrumPedal,
    drumVariant,
    onChangeDrumVariant: setDrumVariant,
  };

  const dragStageProps = {
    kind: 'drag' as const,
    isActivePage: isSpreadVisible(19, 20),
    selectedPart: dragPart,
    onSelectPart: setDragPart,
    pedalPercent: dragPedal,
    setPedalPercent: setDragPedal,
    dragFaultActive,
    onToggleDragFault: setDragFaultActive,
  };

  const fadeStageProps = {
    kind: 'fade' as const,
    isActivePage: isSpreadVisible(21, 22),
    selectedPart: fadePart,
    onSelectPart: setFadePart,
    pedalPercent: fadePedal,
    setPedalPercent: setFadePedal,
    fadeTempC,
    onPumpFade: () => setFadeTempC((t) => Math.min(310, t + 45)),
    onCoolFade: () => setFadeTempC(55),
  };

  const hydStageProps = {
    kind: 'hydraulic' as const,
    isActivePage: isSpreadVisible(23, 24),
    selectedPart: hydPart,
    onSelectPart: setHydPart,
    pedalPercent: hydPedal,
    setPedalPercent: setHydPedal,
    hydraulicVariant: hydVariant,
    onChangeHydraulicVariant: (v: HydraulicFaultVariant) => {
      setHydVariant(v);
      if (v === 'air') setAirBubbles(3);
    },
    airBubbles,
    onBleedStep: () => setAirBubbles((b) => Math.max(0, b - 1)),
  };

  const pages: React.ReactNode[] = [
    /* 00: Sampul Depan */
    <CoverFrontPage key="p00" onOpenBook={openBook} />,
    /* 01-02: Profil & VARK | Kata Pengantar & Daftar Isi */
    <ProfileVarkPage key="p01" />,
    <TocRightPage key="p02" onJump={jumpTo} />,
    /* 03-04: Konsep Dasar (1.1-1.2) | Alur Sistem Hidraulik (1.3) */
    <TheoryConceptsLeftPage key="p03" />,
    <HydraulicFlowRightPage key="p04" />,
    /* 05-06: Macam Sistem (1.4) — Rem Cakram & Rem Tromol */
    <DiscConceptLeftPage key="p05" />,
    <DrumConceptRightPage key="p06" />,
    /* 07-08: Komponen Penggerak (1.5A-B) — Brake Booster & Master Cylinder */
    <BoosterDetailLeftPage key="p07" />,
    <MasterCylinderRightPage key="p08" />,
    /* 09-10: Komponen Umum & Anatomi 3D Sistem Hidraulik */
    <GeneralRigLeftPage key="p09" selectedPart={genPart} />,
    <RigShowcaseRightPage
      key="p10"
      folio="HAL. 10"
      chapter="BAB I · SISTEM UMUM PENGEREMAN"
      title="Pedal, Brake Booster & Master Cylinder"
      footerLeft="HUKUM PASCAL & PENGUATAN GAYA"
      stageProps={genStageProps}
    />,
    /* 11-12: Anatomi Lengkap Berlabel Rem Cakram & Rem Tromol */
    <DiscAnatomyLeftPage key="p11" />,
    <DrumAnatomyRightPage key="p12" />,
    /* 13-14: Simulasi Konstruksi Rem Cakram */
    <DiscRigLeftPage
      key="p13"
      selectedPart={discPart}
      discVariant={discVariant}
      setDiscVariant={setDiscVariant}
      caliperVariant={caliperVariant}
      setCaliperVariant={setCaliperVariant}
    />,
    <RigShowcaseRightPage
      key="p14"
      folio="HAL. 14"
      chapter="BAB I · KONSTRUKSI REM CAKRAM"
      title="Mekanisme Kaliper & 4 Varian Piringan"
      footerLeft="GESEKAN AKSI JEPIT KAMPAS & ROTOR"
      stageProps={discStageProps}
    />,
    /* 15-16: Simulasi Konstruksi Rem Tromol */
    <DrumRigLeftPage
      key="p15"
      selectedPart={drumPart}
      drumVariant={drumVariant}
      setDrumVariant={setDrumVariant}
    />,
    <RigShowcaseRightPage
      key="p16"
      folio="HAL. 16"
      chapter="BAB I · KONSTRUKSI REM TROMOL"
      title="Cutaway Tromol & Wheel Cylinder"
      footerLeft="GAYA PENGEMBANG SEPATU & PEGAS BALIK"
      stageProps={drumStageProps}
    />,
    /* 17-18: Pengantar BAB II Troubleshooting (2.1-2.2 & Peta 3 Kasus) */
    <TroubleshootingIntroLeftPage key="p17" />,
    <TroubleshootingMapRightPage key="p18" onJump={jumpTo} />,
    /* 19-20: Kasus 1 — Brake Drag */
    <CaseLeftPage key="p19" folio="HAL. 19" {...CASE_CONTENT.drag} />,
    <CaseRightPage
      key="p20"
      folio="HAL. 20"
      caseKind="drag"
      videoCode={CASE_CONTENT.drag.videoCode}
      videoTitle={CASE_CONTENT.drag.videoTitle}
      videoUrl={CASE_CONTENT.drag.videoUrl}
      videoCheckpoints={CASE_CONTENT.drag.videoCheckpoints}
      stageProps={dragStageProps}
      quizAnswers={quizAnswers}
      onSelectQuizAnswer={onSelectQuizAnswer}
    />,
    /* 21-22: Kasus 2 — Brake Fade */
    <CaseLeftPage key="p21" folio="HAL. 21" {...CASE_CONTENT.fade} />,
    <CaseRightPage
      key="p22"
      folio="HAL. 22"
      caseKind="fade"
      videoCode={CASE_CONTENT.fade.videoCode}
      videoTitle={CASE_CONTENT.fade.videoTitle}
      videoUrl={CASE_CONTENT.fade.videoUrl}
      videoCheckpoints={CASE_CONTENT.fade.videoCheckpoints}
      stageProps={fadeStageProps}
      quizAnswers={quizAnswers}
      onSelectQuizAnswer={onSelectQuizAnswer}
    />,
    /* 23-24: Kasus 3 — Gangguan Hidraulik */
    <CaseLeftPage key="p23" folio="HAL. 23" {...CASE_CONTENT.hydraulic} />,
    <CaseRightPage
      key="p24"
      folio="HAL. 24"
      caseKind="hydraulic"
      videoCode={CASE_CONTENT.hydraulic.videoCode}
      videoTitle={CASE_CONTENT.hydraulic.videoTitle}
      videoUrl={CASE_CONTENT.hydraulic.videoUrl}
      videoCheckpoints={CASE_CONTENT.hydraulic.videoCheckpoints}
      stageProps={hydStageProps}
      quizAnswers={quizAnswers}
      onSelectQuizAnswer={onSelectQuizAnswer}
    />,
    /* 25-26: Rangkuman & Slot Game | Daftar Pustaka */
    <SummaryGameLeftPage key="p25" />,
    <BibliographyRightPage key="p26" />,
    /* 27: Sampul Belakang */
    <BackCoverPage key="p27" onJump={jumpTo} />,
  ];

  const renderMobilePage = (pageIdx: number): React.ReactNode => {
    switch (pageIdx) {
      case 9:
        return <MobileUnifiedGeneralPage stageProps={genStageProps} />;
      case 13:
        return <MobileUnifiedDiscPage stageProps={discStageProps} />;
      case 15:
        return <MobileUnifiedDrumPage stageProps={drumStageProps} />;
      case 19:
        return (
          <MobileUnifiedCasePage
            folio="HAL. 19–20"
            caseKind="drag"
            data={CASE_CONTENT.drag}
            stageProps={dragStageProps}
            quizAnswers={quizAnswers}
            onSelectQuizAnswer={onSelectQuizAnswer}
          />
        );
      case 21:
        return (
          <MobileUnifiedCasePage
            folio="HAL. 21–22"
            caseKind="fade"
            data={CASE_CONTENT.fade}
            stageProps={fadeStageProps}
            quizAnswers={quizAnswers}
            onSelectQuizAnswer={onSelectQuizAnswer}
          />
        );
      case 23:
        return (
          <MobileUnifiedCasePage
            folio="HAL. 23–24"
            caseKind="hydraulic"
            data={CASE_CONTENT.hydraulic}
            stageProps={hydStageProps}
            quizAnswers={quizAnswers}
            onSelectQuizAnswer={onSelectQuizAnswer}
          />
        );
      default:
        return pages[pageIdx];
    }
  };

  const rootLayoutClass = vp.isMobileReader
    ? 'layout-mobile'
    : vp.isCompactNav
      ? 'layout-compact-nav'
      : 'layout-desktop';

  const currentFolioLabel =
    activeMobPage === 0
      ? 'SAMPUL'
      : activeMobPage === 27
        ? 'PENUTUP'
        : vp.isMobileReader && MERGED_FOLIO_LABELS[activeMobPage]
          ? MERGED_FOLIO_LABELS[activeMobPage]
          : `HAL. ${String(currentPage).padStart(2, '0')}`;

  return (
    <BOOK_LAYOUT_CTX.Provider value={vp}>
      <main
        className={`studio-desk ${rootLayoutClass} relative h-[100dvh] w-screen overflow-hidden flex flex-col`}
      >
        {vp.isMobileReader ? (
          /* ── MODE 1: MOBILE READER (Portrait & Phone Landscape: 1 Halaman Penuh + Swipe + Bottom Dock) ── */
          <>
            <header className="shrink-0 z-30 bg-white/95 backdrop-blur-xs border-b border-emerald-200/80 px-3 pt-2 pb-1.5">
              <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-emerald-700 truncate">
                    Modul VARK · Sistem Pengereman
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">
                    {currentFolioLabel} · {mobStepIndex + 1}/{MOBILE_STEPS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTocOpen(true)}
                    aria-label="Buka daftar isi"
                    className="font-heading text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-600 text-white active:scale-95 cursor-pointer"
                  >
                    ☰ Daftar Isi
                  </button>
                </div>
              </div>
              <div className="max-w-xl mx-auto mt-1.5 h-1 rounded-full bg-emerald-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(4, Math.round((mobStepIndex / (MOBILE_STEPS.length - 1)) * 100))}%`,
                    background: 'linear-gradient(90deg, #0d9488, #10b981, #84cc16)',
                  }}
                />
              </div>
            </header>

            <div
              ref={mobileScrollRef}
              onTouchStart={onMobileTouchStart}
              onTouchEnd={onMobileTouchEnd}
              className="mobile-book-stage flex-1 min-h-0 overflow-y-auto overscroll-contain px-2.5 pr-3.5 py-2.5"
            >
              <div
                key={`mob-${activeMobPage}-${mobileFlip?.tick ?? 0}`}
                className={`relative max-w-xl mx-auto min-h-full flex flex-col ${
                  mobileFlip ? (mobileFlip.dir === 'next' ? 'mobile-flip-next' : 'mobile-flip-prev') : ''
                }`}
              >
                {mobileFlip && <div className="mobile-curl-overlay" aria-hidden="true" />}
                {renderMobilePage(activeMobPage)}
              </div>
            </div>

            <footer className="shrink-0 z-30 bg-white/95 backdrop-blur-xs border-t border-emerald-200/80 px-3 py-2">
              <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={activeMobPage === 0}
                  aria-label="Halaman sebelumnya"
                  className="font-heading flex-1 py-2 rounded-xl text-xs font-bold border border-emerald-200 bg-white text-emerald-900 disabled:opacity-40 cursor-pointer"
                >
                  ← Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() => setTocOpen(true)}
                  className="font-mono-tech px-3 py-2 rounded-xl text-[11px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-800 shrink-0 cursor-pointer"
                >
                  {currentFolioLabel}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={activeMobPage >= 27}
                  aria-label="Halaman berikutnya"
                  className="font-heading flex-1 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #0d9488 0%, #10b981 55%, #84cc16 100%)' }}
                >
                  Berikutnya →
                </button>
              </div>
            </footer>
          </>
        ) : (
          /* ── MODE 2 & 3: PROPORTIONAL BOOK (Tablet, Laptop 1024px, & Desktop) ── */
          <>
            {!vp.isCompactNav && (
              <button
                type="button"
                onClick={goPrev}
                disabled={currentPage === 0}
                aria-label="Halaman sebelumnya"
                className="fixed left-1.5 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-white/95 border border-emerald-300 text-emerald-800 shadow-md hover:scale-105 hover:border-emerald-500 transition-all cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
            )}

            <div className="flex-1 min-h-0 w-full flex items-center justify-center p-1 sm:p-2">
              <PhysicalBook
                ref={bookRef}
                onPageChange={setCurrentPage}
                startPage={currentPage}
                isCompactNav={vp.isCompactNav}
                isPortraitContainer={vp.isPortraitContainer}
              >
                {pages}
              </PhysicalBook>
            </div>

            {!vp.isCompactNav && (
              <button
                type="button"
                onClick={goNext}
                disabled={currentPage >= 27}
                aria-label="Halaman berikutnya"
                className="fixed right-1.5 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white shadow-md hover:scale-105 transition-all cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
                style={{ background: 'linear-gradient(135deg, #0d9488 0%, #10b981 55%, #84cc16 100%)' }}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            )}

            {vp.isCompactNav && (
              <div className="shrink-0 z-30 flex items-center justify-center px-3 pb-2 pt-1">
                <div className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 bg-white/95 border border-emerald-200 shadow-md">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={currentPage === 0}
                    aria-label="Halaman sebelumnya"
                    className="font-heading px-2.5 py-1 rounded-full text-[11px] font-bold text-emerald-900 hover:bg-emerald-50 disabled:opacity-35 cursor-pointer"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setTocOpen(true)}
                    className="font-mono-tech px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:border-emerald-400 cursor-pointer"
                  >
                    ☰ {currentFolioLabel} / 27
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={currentPage >= 27}
                    aria-label="Halaman berikutnya"
                    className="font-heading px-2.5 py-1 rounded-full text-[11px] font-bold text-white disabled:opacity-35 cursor-pointer"
                    style={{ background: 'linear-gradient(135deg, #0d9488 0%, #10b981 55%, #84cc16 100%)' }}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <TocDrawerModal
          open={tocOpen}
          currentPage={activeMobPage}
          onClose={() => setTocOpen(false)}
          onJump={jumpTo}
        />
      </main>
    </BOOK_LAYOUT_CTX.Provider>
  );
}

export default App;
