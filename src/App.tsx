import * as React from 'react';
import { PhysicalBook, type PhysicalBookHandle } from './components/PhysicalBook';
import {
  type CaliperVariant,
  type DiscRotorVariant,
  type DrumTypeVariant,
  type HydraulicFaultVariant,
} from './brake/rigsData';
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
  TheoryConceptsLeftPage,
  TocRightPage,
  TroubleshootingIntroLeftPage,
  TroubleshootingMapRightPage,
} from './pages/BookPages';

export function App() {
  const bookRef = React.useRef<PhysicalBookHandle>(null);
  const [currentPage, setCurrentPage] = React.useState(0);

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

  const jumpTo = (pageIndex: number) => bookRef.current?.flipTo(pageIndex);
  const openBook = () => {
    if (currentPage === 0) bookRef.current?.flipNext();
  };

  const isSpreadVisible = (leftPage: number) =>
    Math.abs(currentPage - leftPage) <= 2 || Math.abs(currentPage - (leftPage + 1)) <= 2;

  return (
    <main className="studio-desk relative h-screen w-screen overflow-hidden flex items-center justify-center p-1 sm:p-2">
      {/* Left Round Prev Button (Icon Only) */}
      <button
        type="button"
        onClick={() => bookRef.current?.flipPrev()}
        disabled={currentPage === 0}
        aria-label="Halaman sebelumnya"
        className="fixed left-1.5 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-white/95 border border-emerald-300 text-emerald-800 shadow-md hover:scale-105 hover:border-emerald-500 transition-all cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      {/* Main Full-Book Stage */}
      <div className="w-full h-full flex items-center justify-center">
        <PhysicalBook ref={bookRef} onPageChange={setCurrentPage}>
          {/* 00: Sampul Depan */}
          <CoverFrontPage onOpenBook={openBook} />

          {/* 01-02: Profil & VARK | Kata Pengantar & Daftar Isi */}
          <ProfileVarkPage />
          <TocRightPage onJump={jumpTo} />

          {/* 03-04: Konsep Dasar (1.1-1.2) | Alur Sistem Hidraulik (1.3) */}
          <TheoryConceptsLeftPage />
          <HydraulicFlowRightPage />

          {/* 05-06: Macam Sistem (1.4) — Rem Cakram & Rem Tromol */}
          <DiscConceptLeftPage />
          <DrumConceptRightPage />

          {/* 07-08: Komponen Penggerak (1.5A-B) — Brake Booster & Master Cylinder */}
          <BoosterDetailLeftPage />
          <MasterCylinderRightPage />

          {/* 09-10: Komponen Umum & Anatomi 3D Sistem Hidraulik */}
          <GeneralRigLeftPage selectedPart={genPart} />
          <RigShowcaseRightPage
            folio="HAL. 10"
            chapter="BAB I · SISTEM UMUM PENGEREMAN"
            title="Pedal, Brake Booster & Master Cylinder"
            footerLeft="HUKUM PASCAL & PENGUATAN GAYA"
            stageProps={{
              kind: 'general',
              isActivePage: isSpreadVisible(9),
              selectedPart: genPart,
              onSelectPart: setGenPart,
              pedalPercent: genPedal,
              setPedalPercent: setGenPedal,
            }}
          />

          {/* 11-12: Anatomi Lengkap Berlabel Rem Cakram & Rem Tromol */}
          <DiscAnatomyLeftPage />
          <DrumAnatomyRightPage />

          {/* 13-14: Simulasi Konstruksi Rem Cakram */}
          <DiscRigLeftPage
            selectedPart={discPart}
            discVariant={discVariant}
            setDiscVariant={setDiscVariant}
            caliperVariant={caliperVariant}
            setCaliperVariant={setCaliperVariant}
          />
          <RigShowcaseRightPage
            folio="HAL. 14"
            chapter="BAB I · KONSTRUKSI REM CAKRAM"
            title="Mekanisme Kaliper & 4 Varian Piringan"
            footerLeft="GESEKAN AKSI JEPIT KAMPAS & ROTOR"
            stageProps={{
              kind: 'disc',
              isActivePage: isSpreadVisible(13),
              selectedPart: discPart,
              onSelectPart: setDiscPart,
              pedalPercent: discPedal,
              setPedalPercent: setDiscPedal,
              discVariant,
              caliperVariant,
            }}
          />

          {/* 15-16: Simulasi Konstruksi Rem Tromol */}
          <DrumRigLeftPage
            selectedPart={drumPart}
            drumVariant={drumVariant}
            setDrumVariant={setDrumVariant}
          />
          <RigShowcaseRightPage
            folio="HAL. 16"
            chapter="BAB I · KONSTRUKSI REM TROMOL"
            title="Cutaway Tromol & Wheel Cylinder"
            footerLeft="GAYA PENGEMBANG SEPATU & PEGAS BALIK"
            stageProps={{
              kind: 'drum',
              isActivePage: isSpreadVisible(15),
              selectedPart: drumPart,
              onSelectPart: setDrumPart,
              pedalPercent: drumPedal,
              setPedalPercent: setDrumPedal,
              drumVariant,
            }}
          />

          {/* 17-18: Pengantar BAB II Troubleshooting (2.1-2.2 & Peta 3 Kasus) */}
          <TroubleshootingIntroLeftPage />
          <TroubleshootingMapRightPage onJump={jumpTo} />

          {/* 19-20: Kasus 1 — Brake Drag (Lengkap 5 pemeriksaan + 4 baris analisis) */}
          <CaseLeftPage
            folio="HAL. 19"
            caseBadge="KASUS 01 · REM SERET"
            title="Rem Seret (Brake Drag)"
            audioTitle="Audio Kasus 1: Analisis Rem Seret (Brake Drag)"
            audioScript="Brake drag terjadi ketika kampas rem tetap menempel cakram setelah pedal dilepas akibat piston kaliper gagal retract, seal mengeras, atau guide pin kering."
            symptoms={[
              'Roda terasa berat ketika diputar',
              'Kendaraan terasa tertahan saat berjalan',
              'Adanya gesekan sisa antara kampas dan cakram',
            ]}
            causes={[
              'Piston kaliper tidak dapat kembali (retract) optimal',
              'Gangguan atau pengerasan pada seal piston',
              'Guide pin kering menghambat kaliper bergeser bebas',
            ]}
            checks={[
              'Putar roda bebas setelah pedal dilepas',
              'Amati kontak sisa kampas dengan cakram',
              'Uji kelancaran gerak balik piston kaliper',
              'Cek kondisi seal piston & gerakan guide pin',
            ]}
            analysisRows={[
              ['Roda sulit berputar setelah pedal rem dilepas.', 'Menunjukkan masih terdapat hambatan pada sistem pengereman.'],
              ['Kampas rem masih bersentuhan dengan cakram.', 'Terdapat kontak sisa antara kampas dan cakram memicu drag.'],
              ['Piston kaliper tidak kembali dengan baik.', 'Piston gagal retract optimal menahan kampas tetap menempel.'],
              ['Guide pin dapat bergerak bebas.', 'Gangguan pada guide pin bukan penyebab utama pada kasus ini.'],
            ]}
            diagnosis="Rem seret (brake drag) akibat gangguan retraksi piston kaliper."
            fix="Bersihkan piston, seal & guide pin kaliper; ganti part rusak lalu uji putar bebas roda."
          />
          <CaseRightPage
            folio="HAL. 20"
            videoCode="VIDEO 01"
            videoTitle="Brake Drag (Rem Seret)"
            videoUrl="/assets/video/brake-drag.mp4"
            videoCheckpoints={['Uji putar roda', 'Cek retraksi piston', 'Lumasi guide pin']}
            stageProps={{
              kind: 'drag',
              isActivePage: isSpreadVisible(19),
              selectedPart: dragPart,
              onSelectPart: setDragPart,
              pedalPercent: dragPedal,
              setPedalPercent: setDragPedal,
              dragFaultActive,
              onToggleDragFault: setDragFaultActive,
            }}
          />

          {/* 21-22: Kasus 2 — Brake Fade (Lengkap 5 pemeriksaan + 4 baris analisis) */}
          <CaseLeftPage
            folio="HAL. 21"
            caseBadge="KASUS 02 · PENURUNAN DAYA"
            title="Penurunan Daya Pengereman (Brake Fade)"
            audioTitle="Audio Kasus 2: Analisis Brake Fade (Overheating)"
            audioScript="Brake fade terjadi ketika pengereman berulang menumpuk panas hingga koefisien gesek kampas turun sementara, lalu daya rem pulih kembali setelah suhu komponen mendingin."
            symptoms={[
              'Sulit diperlambat setelah pengereman berulang',
              'Pedal tetap bekerja namun daya henti melemah',
              'Performa pulih kembali setelah rem mendingin',
            ]}
            causes={[
              'Suhu kampas melebihi batas kerja material gesek',
              'Penurunan koefisien gesek akibat panas tinggi',
              'Akumulasi panas lebih besar dari pelepasan panas',
            ]}
            checks={[
              'Periksa ketebalan & permukaan kampas rem',
              'Amati tanda panas berlebih pada permukaan cakram',
              'Ukur suhu rem pakai infrared thermometer',
              'Uji daya pengereman ulang setelah suhu turun',
            ]}
            analysisRows={[
              ['Temperatur komponen meningkat pasca rem berulang.', 'Pengereman berulang menumpuk panas berlebih di komponen.'],
              ['Daya pengereman menurun saat temperatur naik.', 'Panas tinggi menurunkan koefisien gesek material kampas.'],
              ['Kampas tidak aus berlebih tapi daya rem turun.', 'Berkaitan dengan efek temperatur, bukan keausan fisik kampas.'],
              ['Kemampuan pengereman membaik setelah dingin.', 'Mengonfirmasi terjadinya thermal brake fade pada sistem.'],
            ]}
            diagnosis="Penurunan daya pengereman (brake fade) akibat peningkatan temperatur berlebih."
            fix="Hentikan pengereman berulang hingga dingin, periksa kelayakan kampas & cakram lalu uji ulang."
          />
          <CaseRightPage
            folio="HAL. 22"
            videoCode="VIDEO 02"
            videoTitle="Brake Fade (Penurunan Daya Rem)"
            videoUrl="/assets/video/brake-fade.mp4"
            videoCheckpoints={['Cek suhu infrared', 'Amati efek panas', 'Uji setelah dingin']}
            stageProps={{
              kind: 'fade',
              isActivePage: isSpreadVisible(21),
              selectedPart: fadePart,
              onSelectPart: setFadePart,
              pedalPercent: fadePedal,
              setPedalPercent: setFadePedal,
              fadeTempC,
              onPumpFade: () => setFadeTempC((t) => Math.min(310, t + 45)),
              onCoolFade: () => setFadeTempC(55),
            }}
          />

          {/* 23-24: Kasus 3 — Gangguan Hidraulik (Lengkap 6 penyebab/pemeriksaan + 5 baris analisis) */}
          <CaseLeftPage
            folio="HAL. 23"
            caseBadge="KASUS 03 · GANGGUAN HIDRAULIK"
            title="Gangguan Hidraulik / Rem Kurang Pakem"
            audioTitle="Audio Kasus 3: Gangguan Hidraulik & Prosedur Bleeding"
            audioScript="Pedal rem terasa lunak atau terlalu dalam menandakan adanya udara di saluran hidraulik atau kebocoran minyak rem. Lakukan perbaikan titik bocor, ganti kampas aus, lalu bleeding hingga pedal kembali kokoh."
            symptoms={[
              'Jarak pengereman lebih panjang dari normal',
              'Pedal terasa lunak (spongy) atau terlalu dalam',
              'Bunyi grinding/squeaking atau menarik satu sisi',
            ]}
            causes={[
              'Udara terperangkap di dalam saluran minyak rem',
              'Kebocoran pada reservoir, pipa, selang, atau seal',
              'Kampas aus atau permukaan terkontaminasi oli rem',
            ]}
            checks={[
              'Periksa tinggi & kondisi minyak di reservoir',
              'Inspeksi kebocoran selang, pipa & sambungan',
              'Rasakan tinggi & kekerasan injakan pedal rem',
              'Periksa gelembung udara & ketebalan kampas rem',
            ]}
            analysisRows={[
              ['Pedal rem terasa lunak atau terlalu dalam.', 'Menunjukkan sistem hidraulik belum bekerja optimal.'],
              ['Ditemukan udara dalam saluran hidraulik.', 'Udara mudah dimampatkan sehingga pedal empuk → perlu bleeding.'],
              ['Minyak rem pada reservoir terus berkurang.', 'Adanya kehilangan volume fluida yang perlu ditelusuri lebih lanjut.'],
              ['Kebocoran pada selang, pipa, atau sambungan.', 'Menurunkan tekanan kerja sirkuit sehingga pengereman melemah.'],
              ['Kampas rem atau sepatu rem mengalami keausan.', 'Kemampuan komponen gesek menahan laju kendaraan menurun.'],
            ]}
            diagnosis="Rem kurang pakem akibat udara di saluran, kebocoran hidraulik, atau keausan komponen gesek."
            fix="Perbaiki titik bocor, ganti kampas aus/terkontaminasi, lalu lakukan bleeding & uji jalan."
          />
          <CaseRightPage
            folio="HAL. 24"
            videoCode="VIDEO 03"
            videoTitle="Gangguan Sistem Hidraulik"
            videoUrl="/assets/video/gangguan-hidraulik.mp4"
            videoCheckpoints={['Cek level reservoir', 'Inspeksi kebocoran', 'Prosedur bleeding']}
            stageProps={{
              kind: 'hydraulic',
              isActivePage: isSpreadVisible(23),
              selectedPart: hydPart,
              onSelectPart: setHydPart,
              pedalPercent: hydPedal,
              setPedalPercent: setHydPedal,
              hydraulicVariant: hydVariant,
              onChangeHydraulicVariant: (v) => {
                setHydVariant(v);
                if (v === 'air') setAirBubbles(3);
              },
              airBubbles,
              onBleedStep: () => setAirBubbles((b) => Math.max(0, b - 1)),
            }}
          />

          {/* 25-26: Rangkuman & Slot Game | Daftar Pustaka */}
          <SummaryGameLeftPage />
          <BibliographyRightPage />

          {/* 27: Sampul Belakang */}
          <BackCoverPage onJump={jumpTo} />
        </PhysicalBook>
      </div>

      {/* Right Round Next Button (Icon Only) */}
      <button
        type="button"
        onClick={() => bookRef.current?.flipNext()}
        disabled={currentPage >= 27}
        aria-label="Halaman berikutnya"
        className="fixed right-1.5 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white shadow-md hover:scale-105 transition-all cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
        style={{ background: 'linear-gradient(135deg, #0d9488 0%, #10b981 55%, #84cc16 100%)' }}
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </main>
  );
}

export default App;
