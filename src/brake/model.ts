export type ComponentId = 'pedal' | 'master' | 'line' | 'gauge' | 'caliper' | 'rotor';

export type FaultMode = 'normal' | 'air' | 'leak' | 'seized' | 'warped';

export interface BrakeComponentSpec {
  id: ComponentId;
  code: string;
  shortName: string;
  name: string;
  subtitle: string;
  functionDesc: string;
  nominalValue: string;
  commonFailures: string[];
  inspectionStep: string;
}

export interface FaultProfile {
  id: FaultMode;
  code: string;
  label: string;
  symptom: string;
  rootCause: string;
  action: string;
  affectedComponent: ComponentId;
  pedalTravelLabel: string;
  pressureRangeLabel: string;
}

export interface BrakePhysicsState {
  pressurePsi: number;
  pressureBar: number;
  pedalTravelMm: number;
  pistonStrokeMm: number;
  padClearanceMm: number;
  rotorTempC: number;
  needleRatio: number;
  fluidFlowActive: boolean;
  statusLine: string;
}

export const BRAKE_COMPONENTS: Record<ComponentId, BrakeComponentSpec> = {
  pedal: {
    id: 'pedal',
    code: 'K-01',
    shortName: 'Tuas Pedal',
    name: 'Tuas Pedal & Batang Tekan',
    subtitle: 'Brake Pedal & Pushrod Linkage',
    functionDesc:
      'Mengonversi gaya kaki pengemudi menjadi gaya mekanis aksial menuju master cylinder melalui rasio tuas 4:1.',
    nominalValue: 'Free play 3–8 mm · Langkah penuh 48 mm',
    commonFailures: [
      'Free play berlebih atau nol akibat penyetelan clevis pin tidak tepat',
      'Bushing engsel aus menyebabkan bunyi klik dan gerak lateral',
    ],
    inspectionStep: 'Ukur jarak bebas pedal sebelum pushrod menyentuh piston primer.',
  },
  master: {
    id: 'master',
    code: 'K-02',
    shortName: 'Master Cyl.',
    name: 'Master Cylinder & Reservoir',
    subtitle: 'Tandem Hydraulic Master Cylinder',
    functionDesc:
      'Membangun tekanan hidrolik fluida DOT 3/4 saat piston primer dan sekunder bergerak maju menekan ruang fluida.',
    nominalValue: 'Tekanan puncak 1.000–1.200 psi · Bore 22,2 mm',
    commonFailures: [
      'Seal cup primer aus menyebabkan bypass internal (pedal amblas perlahan)',
      'Lubang kompensasi tersumbat menahan tekanan sisa di saluran',
    ],
    inspectionStep: 'Tahan pedal 30 detik; bila pedal turun perlahan tanpa bocor luar, ganti kit seal.',
  },
  line: {
    id: 'line',
    code: 'K-03',
    shortName: 'Pipa Hidrolik',
    name: 'Saluran Pipa & Selang Fleksibel',
    subtitle: 'Steel Tubing & Braided Brake Hose',
    functionDesc:
      'Menyalurkan tekanan fluida hidrolik bertekanan tinggi dari master cylinder menuju kaliper roda tanpa ekspansi volume.',
    nominalValue: 'Tekanan pecah > 4.500 psi · Zero air pocket',
    commonFailures: [
      'Gelembung udara terperangkap menyebabkan pedal terasa empuk (spongy)',
      'Selang karet tua mengembung atau tersumbat katup satu arah di dalam',
    ],
    inspectionStep: 'Periksa sambungan flare nut dari rembesan dan lakukan bleeding berurutan.',
  },
  gauge: {
    id: 'gauge',
    code: 'K-04',
    shortName: 'Manometer',
    name: 'Manometer Uji Tekanan',
    subtitle: 'Bourdon Tube Hydraulic Test Gauge',
    functionDesc:
      'Instrumen diagnostik untuk membaca tekanan hidrolik aktual jalur rem guna membedakan kegagalan mekanis vs hidrolik.',
    nominalValue: 'Skala 0–1.200 psi (0–82,7 bar)',
    commonFailures: [
      'Pembacaan tekanan tertahan rendah menandakan udara atau kebocoran sistem',
      'Tekanan tetap tertahan > 15 psi saat pedal dilepas menandakan sumbatan balik',
    ],
    inspectionStep: 'Bandingkan tekanan aktual pada 100% injakan terhadap kurva spesifikasi pabrikan.',
  },
  caliper: {
    id: 'caliper',
    code: 'K-05',
    shortName: 'Kaliper Rem',
    name: 'Kaliper & Piston Penjepit',
    subtitle: 'Floating Caliper & Hydraulic Piston',
    functionDesc:
      'Mengubah tekanan hidrolik menjadi gaya jepit aksial pada kampas rem untuk menekan permukaan piringan cakram.',
    nominalValue: 'Celah balik 0,45 mm · Stroke piston 1,8 mm',
    commonFailures: [
      'Piston berkarat atau slide pin kering membuat kampas terus menyeret (brake drag)',
      'Dust boot robek memicu masuknya air dan kotoran ke dinding silinder',
    ],
    inspectionStep: 'Cek kebebasan gerak slide pin dan pastikan piston kembali mulus saat tekanan dilepas.',
  },
  rotor: {
    id: 'rotor',
    code: 'K-06',
    shortName: 'Cakram Rotor',
    name: 'Piringan Cakram Berventilasi',
    subtitle: 'Ventilated Cast-Iron Brake Rotor',
    functionDesc:
      'Menyerap dan mendisipasi energi kinetik kendaraan menjadi panas melalui gesekan terkontrol dengan kampas rem.',
    nominalValue: 'Runout maks. 0,05 mm · Suhu kerja 40–180 °C',
    commonFailures: [
      'Distorsi termal (warped rotor) menyebabkan getaran berdenyut pada pedal dan setir',
      'Alur permukaan dalam akibat kampas aus hingga pelat besi',
    ],
    inspectionStep: 'Pasang dial indicator pada bibir cakram dan ukur lateral runout satu putaran penuh.',
  },
};

export const FAULT_MODES: Record<FaultMode, FaultProfile> = {
  normal: {
    id: 'normal',
    code: 'M-00',
    label: 'Normal',
    symptom: 'Pedal kokoh, respons pengereman linear tanpa getaran.',
    rootCause: 'Fluida bebas udara, seal kedap, piston dan slide pin bergerak bebas.',
    action: 'Pertahankan jadwal kuras minyak rem setiap 2 tahun atau 40.000 km.',
    affectedComponent: 'gauge',
    pedalTravelLabel: '48 mm',
    pressureRangeLabel: '0–1.150 psi',
  },
  air: {
    id: 'air',
    code: 'M-01',
    label: 'Angin Palsu',
    symptom: 'Pedal terasa empuk dan dalam (spongy); pengereman terasa lambat menggigit.',
    rootCause: 'Udara terkompresi di saluran hidrolik menyerap sebagian besar langkah piston.',
    action: 'Lakukan bleeding saluran mulai dari roda terjauh hingga bebas gelembung.',
    affectedComponent: 'line',
    pedalTravelLabel: '82 mm',
    pressureRangeLabel: '0–440 psi',
  },
  leak: {
    id: 'leak',
    code: 'M-02',
    label: 'Kebocoran Seal',
    symptom: 'Pedal perlahan turun ke lantai saat ditahan konstan; level reservoir menyusut.',
    rootCause: 'Seal cup master cylinder aus atau sambungan flare nut merembes.',
    action: 'Ganti seal kit master cylinder atau perbaiki sambungan pipa sebelum bleeding.',
    affectedComponent: 'master',
    pedalTravelLabel: '94 mm',
    pressureRangeLabel: 'Turun bertahap',
  },
  seized: {
    id: 'seized',
    code: 'M-03',
    label: 'Kaliper Macet',
    symptom: 'Roda terasa berat (brake drag), velg panas berlebih, dan kampas aus miring.',
    rootCause: 'Korosi pada piston kaliper atau slide pin macet menghalangi langkah balik.',
    action: 'Bongkar kaliper, bersihkan dinding piston, ganti square-cut seal & lumasi pin.',
    affectedComponent: 'caliper',
    pedalTravelLabel: '34 mm',
    pressureRangeLabel: 'Sisa tertahan',
  },
  warped: {
    id: 'warped',
    code: 'M-04',
    label: 'Cakram Oleng',
    symptom: 'Pedal dan setir berdenyut/bergetar saat pengereman dari kecepatan menengah.',
    rootCause: 'Ketebalan cakram tidak seragam (DTV) atau lateral runout melewati 0,05 mm.',
    action: 'Ukur runout dengan dial indicator; lakukan pembubutan (resurface) atau ganti rotor.',
    affectedComponent: 'rotor',
    pedalTravelLabel: '48 mm',
    pressureRangeLabel: 'Berdenyut ±85 psi',
  },
};

export function computeBrakePhysics(pedalPercent: number, fault: FaultMode, elapsedSec: number): BrakePhysicsState {
  const input = Math.max(0, Math.min(1, pedalPercent / 100));

  if (fault === 'normal') {
    const pressurePsi = Math.round(input * 1150);
    const pistonStrokeMm = Number((input * 1.8).toFixed(2));
    const padClearanceMm = Number(Math.max(0, 0.45 * (1 - Math.min(1, input * 2.6))).toFixed(2));
    return {
      pressurePsi,
      pressureBar: Number((pressurePsi * 0.0689476).toFixed(1)),
      pedalTravelMm: Math.round(6 + input * 42),
      pistonStrokeMm,
      padClearanceMm,
      rotorTempC: Math.round(42 + input * 68),
      needleRatio: pressurePsi / 1200,
      fluidFlowActive: input > 0.04,
      statusLine: input > 0.05 ? 'SISTEM KEDAP · TEKANAN OPTIMAL' : 'SIAGA · CELAH KAMPAS NORMAL',
    };
  }

  if (fault === 'air') {
    const compressed = Math.pow(input, 1.85);
    const pressurePsi = Math.round(compressed * 440);
    return {
      pressurePsi,
      pressureBar: Number((pressurePsi * 0.0689476).toFixed(1)),
      pedalTravelMm: Math.round(12 + input * 70),
      pistonStrokeMm: Number((compressed * 0.88).toFixed(2)),
      padClearanceMm: Number(Math.max(0.08, 0.45 - compressed * 0.37).toFixed(2)),
      rotorTempC: Math.round(38 + compressed * 28),
      needleRatio: pressurePsi / 1200,
      fluidFlowActive: false,
      statusLine: input > 0.1 ? 'KOMPRESI UDARA · PEDAL SPONGY' : 'KANTONG UDARA TERDETEKSI',
    };
  }

  if (fault === 'leak') {
    const decay = input > 0.05 ? Math.max(0.18, 1 - (elapsedSec % 8) * 0.09) : 1;
    const pressurePsi = Math.round(input * 680 * decay);
    return {
      pressurePsi,
      pressureBar: Number((pressurePsi * 0.0689476).toFixed(1)),
      pedalTravelMm: Math.round(14 + input * 80),
      pistonStrokeMm: Number((input * 1.1 * decay).toFixed(2)),
      padClearanceMm: Number(Math.max(0.12, 0.45 - input * 0.3 * decay).toFixed(2)),
      rotorTempC: Math.round(39 + input * 32 * decay),
      needleRatio: pressurePsi / 1200,
      fluidFlowActive: input > 0.05,
      statusLine: input > 0.05 ? 'TEKANAN MEROSOT · BYPASS SEAL' : 'LEVEL FLUIDA KRITIS',
    };
  }

  if (fault === 'seized') {
    const pressurePsi = Math.round(65 + input * 1020);
    return {
      pressurePsi,
      pressureBar: Number((pressurePsi * 0.0689476).toFixed(1)),
      pedalTravelMm: Math.round(4 + input * 30),
      pistonStrokeMm: Number((1.35 + input * 0.45).toFixed(2)),
      padClearanceMm: 0.02,
      rotorTempC: Math.round(168 + input * 62),
      needleRatio: pressurePsi / 1200,
      fluidFlowActive: input > 0.05,
      statusLine: 'PISTON MACET · BRAKE DRAG TERJADI',
    };
  }

  const ripple = input > 0.12 ? Math.sin(elapsedSec * 14) * 85 * input : 0;
  const pressurePsi = Math.max(0, Math.round(input * 1080 + ripple));
  return {
    pressurePsi,
    pressureBar: Number((pressurePsi * 0.0689476).toFixed(1)),
    pedalTravelMm: Math.round(6 + input * 42 + Math.abs(ripple) * 0.03),
    pistonStrokeMm: Number((input * 1.7 + ripple * 0.0008).toFixed(2)),
    padClearanceMm: Number(Math.max(0, 0.45 * (1 - Math.min(1, input * 2.5))).toFixed(2)),
    rotorTempC: Math.round(58 + input * 92),
    needleRatio: pressurePsi / 1200,
    fluidFlowActive: input > 0.05,
    statusLine: input > 0.12 ? 'PULSASI TEKANAN · RUNOUT > 0,05 MM' : 'PIRINGAN TERDISTORSI',
  };
}

export interface VideoReference {
  id: string;
  youtubeId: string;
  code: string;
  title: string;
  channel: string;
  focus: string;
  checkpoints: string[];
}

export const YOUTUBE_VIDEOS: VideoReference[] = [
  {
    id: 'master-bleed',
    youtubeId: 'HMLkP2QOdII',
    code: 'VID-01',
    title: 'Master Cylinder Fundamentals & Bench Bleeding',
    channel: 'Tech Garage / Garage Ed',
    focus: 'Anatomi internal piston primer-sekunder serta prosedur pembuangan udara awal pada master cylinder.',
    checkpoints: [
      'Identifikasi lubang kompensasi dan ruang tekanan primer/sekunder',
      'Teknik bench bleeding sebelum pemasangan ke brake booster',
      'Verifikasi hilangnya gelembung udara pada reservoir balik',
    ],
  },
  {
    id: 'system-service',
    youtubeId: 'anO8CTKwMc8',
    code: 'VID-02',
    title: 'Inspeksi Kaliper, Kampas & Penggantian Minyak Rem',
    channel: 'MC Garage',
    focus: 'Pemeriksaan keausan kampas, ketebalan cakram, dan penggantian fluida hidrolik sistem rem cakram.',
    checkpoints: [
      'Evaluasi ketebalan material gesek dan kondisi permukaan rotor',
      'Pembersihan piston kaliper sebelum didorong kembali',
      'Penggantian fluida DOT 4 untuk mencegah vapor lock',
    ],
  },
  {
    id: 'full-bleed',
    youtubeId: 'zoewhwUu3UQ',
    code: 'VID-03',
    title: 'Prosedur Bleeding Sistem Rem Lengkap',
    channel: 'AutoZone Technical',
    focus: 'Urutan pembuangan angin palsu dari jalur rem untuk mengembalikan kekakuan pedal.',
    checkpoints: [
      'Urutan katup bleed dari titik terjauh terhadap master cylinder',
      'Menjaga ketinggian reservoir agar udara tidak terhisap ulang',
      'Uji kekakuan pedal statis sebelum uji jalan',
    ],
  },
];

export interface DiagnosticStep {
  id: string;
  question: string;
  options: {
    label: string;
    detail: string;
    nextStepId?: string;
    resultFault?: FaultMode;
  }[];
}

export const DIAGNOSTIC_TREE: Record<string, DiagnosticStep> = {
  q1: {
    id: 'q1',
    question: 'Bagaimana respons pedal rem saat diinjak penuh pada kondisi statis?',
    options: [
      {
        label: 'Terasa empuk membal atau amblas turun perlahan',
        detail: 'Indikasi kehilangan integritas hidrolik pada fluida atau seal.',
        nextStepId: 'q2_soft',
      },
      {
        label: 'Pedal keras / pendek, tetapi roda terasa berat atau bergetar',
        detail: 'Tekanan hidrolik terbentuk, masalah cenderung pada sisi mekanis kaliper/rotor.',
        nextStepId: 'q2_mech',
      },
    ],
  },
  q2_soft: {
    id: 'q2_soft',
    question: 'Ketika pedal ditahan dengan gaya konstan selama 20–30 detik, apakah posisi pedal turun?',
    options: [
      {
        label: 'Tidak turun, tetapi terasa membal saat dipompa',
        detail: 'Fluida tidak keluar sistem; terdapat udara terkompresi.',
        resultFault: 'air',
      },
      {
        label: 'Ya, pedal amblas perlahan dan level minyak rem berkurang',
        detail: 'Fluida mengalami bypass internal pada seal atau merembes di sambungan.',
        resultFault: 'leak',
      },
    ],
  },
  q2_mech: {
    id: 'q2_mech',
    question: 'Gejala dominan apa yang muncul saat kendaraan melaju dan mengerem?',
    options: [
      {
        label: 'Roda terasa menyeret saat pedal dilepas & kaliper sangat panas',
        detail: 'Piston atau slide pin gagal melepaskan gaya jepit kampas.',
        resultFault: 'seized',
      },
      {
        label: 'Pedal dan setir berdenyut hanya saat mengerem dari kecepatan menengah',
        detail: 'Variasi ketebalan atau oleng lateral pada piringan cakram.',
        resultFault: 'warped',
      },
    ],
  },
};

export interface QuizQuestion {
  id: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  rationale: string;
}

export const EVALUATION_QUIZ: QuizQuestion[] = [
  {
    id: 'qz1',
    prompt:
      'Manometer uji menunjukkan tekanan hanya mencapai 410 psi dengan langkah pedal mencapai 82 mm dan terasa membal. Apa penyebab paling mungkin?',
    choices: [
      'Piringan cakram mengalami lateral runout > 0,05 mm',
      'Udara terperangkap di jalur hidrolik (air in line)',
      'Piston kaliper macet akibat korosi pada slide pin',
    ],
    correctIndex: 1,
    rationale:
      'Gas bersifat kompresibel; energi langkah pedal terserap untuk memampatkan gelembung udara sehingga tekanan hidrolik tertahan rendah.',
  },
  {
    id: 'qz2',
    prompt:
      'Saat pedal ditahan konstan, pedal turun perlahan hingga dasar tanpa terlihat tetesan minyak rem di keempat roda. Komponen mana yang diperiksa terlebih dahulu?',
    choices: [
      'Seal cup primer di dalam Master Cylinder',
      'Permukaan kampas rem dan ventilasi cakram',
      'Selang vakum pada brake booster',
    ],
    correctIndex: 0,
    rationale:
      'Kebocoran internal (internal bypass) melewati seal cup primer memungkinkan fluida mengalir balik ke reservoir tanpa bocor keluar.',
  },
  {
    id: 'qz3',
    prompt:
      'Setelah pedal dilepas penuh, manometer tetap membaca sisa tekanan 70 psi di jalur kaliper dan suhu cakram melonjak di atas 170 °C. Kondisi ini mengarah pada:',
    choices: [
      'Brake drag akibat piston kaliper macet atau sumbatan selang',
      'Kurangnya ketinggian fluida DOT 4 di reservoir',
      'Free play batang tekan pedal terlalu besar',
    ],
    correctIndex: 0,
    rationale:
      'Piston yang macet atau selang fleksibel yang menyumbat aliran balik menahan kampas terus bergesekan dengan cakram.',
  },
  {
    id: 'qz4',
    prompt:
      'Mengapa prosedur bleeding selalu dimulai dari roda yang posisinya paling jauh dari master cylinder?',
    choices: [
      'Agar ukuran diameter pipa di tiap roda menjadi seragam',
      'Untuk memastikan udara di cabang jalur terpanjang terdorong keluar tanpa tersisa ke cabang lebih pendek',
      'Untuk menaikkan titik didih minyak rem DOT 3 menjadi DOT 4',
    ],
    correctIndex: 1,
    rationale:
      'Menguras cabang terjauh terlebih dahulu membersihkan jalur utama terpanjang sehingga gelembung tidak terperangkap saat membuang cabang terdekat.',
  },
];
