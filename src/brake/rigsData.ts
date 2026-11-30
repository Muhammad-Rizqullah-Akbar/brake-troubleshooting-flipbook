export type RigKind = 'general' | 'disc' | 'drum' | 'drag' | 'fade' | 'hydraulic';

export type DiscRotorVariant = 'solid' | 'ventilated' | 'drilled' | 'slotted';
export type CaliperVariant = 'floating' | 'fixed';
export type DrumTypeVariant = 'simpleks' | 'dupleks' | 'duodupleks' | 'uniservo' | 'duoservo';
export type HydraulicFaultVariant = 'normal' | 'air' | 'leak' | 'worn';

export interface CameraTarget {
  azimuth: number;
  elevation: number;
  zoom: number;
  panX: number;
  panY: number;
}

export interface RigPartFocus {
  id: string;
  code: string;
  shortName: string;
  name: string;
  summary: string;
  spec: string;
  image: string;
  camera: CameraTarget;
}

export const RIG_PARTS: Record<RigKind, RigPartFocus[]> = {
  general: [
    {
      id: 'pedal',
      code: 'U-01',
      shortName: 'Pedal Rem',
      name: 'Pedal Rem & Batang Penghubung',
      summary: 'Meneruskan gaya injak kaki pengemudi melalui tuas pengungkit menuju brake booster dan master cylinder.',
      spec: 'Free play 3–8 mm · Rasio tuas 4:1',
      image: '/assets/docx/image27.png',
      camera: { azimuth: 28, elevation: 26, zoom: 1.85, panX: 118, panY: -12 },
    },
    {
      id: 'booster',
      code: 'U-02',
      shortName: 'Brake Booster',
      name: 'Brake Booster (Penguat Tenaga Vakum)',
      summary: 'Memanfaatkan beda tekanan antara ruang vakum dan udara atmosfer untuk menggandakan gaya tekan ke master cylinder.',
      spec: 'Diafragma vakum · Output rod 5 tahap',
      image: '/assets/docx/image26.png',
      camera: { azimuth: 42, elevation: 28, zoom: 1.8, panX: 55, panY: -6 },
    },
    {
      id: 'master',
      code: 'U-03',
      shortName: 'Master Cylinder',
      name: 'Master Cylinder (Silinder Utama)',
      summary: 'Mengubah gaya mekanis dari pedal dan booster menjadi tekanan hidrolik pada fluida minyak rem.',
      spec: 'Tipe Single & Tandem (2 sirkuit)',
      image: '/assets/docx/image23.png',
      camera: { azimuth: 48, elevation: 32, zoom: 1.9, panX: -12, panY: -4 },
    },
    {
      id: 'reservoir',
      code: 'U-04',
      shortName: 'Reservoir',
      name: 'Reservoir Minyak Rem',
      summary: 'Menampung cadangan fluida DOT 3/4 agar kebutuhan volume sirkuit hidrolik selalu terpenuhi.',
      spec: 'Batas level MIN – MAX terlihat jelas',
      image: '/assets/docx/image30.png',
      camera: { azimuth: 55, elevation: 40, zoom: 2.0, panX: -12, panY: 36 },
    },
    {
      id: 'pipe',
      code: 'U-05',
      shortName: 'Pipa Rem',
      name: 'Pipa Rem Kaku (Brake Pipe)',
      summary: 'Saluran logam kaku sepanjang sasis bodi yang menyalurkan tekanan tinggi tanpa memuai.',
      spec: 'Pipa baja berlapis anti-korosi',
      image: '/assets/docx/image31.png',
      camera: { azimuth: 38, elevation: 36, zoom: 1.85, panX: -72, panY: -22 },
    },
    {
      id: 'hose',
      code: 'U-06',
      shortName: 'Selang Fleksibel',
      name: 'Selang Rem Fleksibel (Brake Hose)',
      summary: 'Selang karet bertulang penguat yang menghubungkan pipa sasis ke kaliper agar bebas mengikuti gerak suspensi dan setir.',
      spec: 'Fleksibel tahan tekan > 4.500 psi',
      image: '/assets/docx/image33.png',
      camera: { azimuth: 45, elevation: 30, zoom: 2.0, panX: -116, panY: -18 },
    },
  ],
  disc: [
    {
      id: 'bleeder',
      code: 'C-01',
      shortName: 'Bleeder Valve',
      name: 'Katup Pembuangan Udara (Bleeder Valve)',
      summary: 'Katup pada kaliper untuk membuang gelembung udara (bleeding) agar tekanan hidrolik tidak membal (spongy).',
      spec: 'Dibuka saat proses bleeding saluran',
      image: '/assets/docx/image25.png',
      camera: { azimuth: 34, elevation: 38, zoom: 2.1, panX: 48, panY: 32 },
    },
    {
      id: 'caliper',
      code: 'C-02',
      shortName: 'Kaliper Rem',
      name: 'Kaliper Rem (Brake Caliper)',
      summary: 'Rumah mekanisme piston hidrolik yang mendorong kampas rem menjepit kedua sisi cakram.',
      spec: 'Varian Floating & Fixed Caliper',
      image: '/assets/docx/image28.png',
      camera: { azimuth: 44, elevation: 30, zoom: 1.75, panX: 36, panY: 6 },
    },
    {
      id: 'hardware',
      code: 'C-03',
      shortName: 'Brake Hardware',
      name: 'Perangkat Pendukung (Brake Hardware)',
      summary: 'Klip dan pegas penahan kampas agar posisi kampas stabil, tidak bergetar, dan bebas berdecit.',
      spec: 'Klip anti-rattle & pegas penekan',
      image: '/assets/docx/image3.png',
      camera: { azimuth: 52, elevation: 36, zoom: 2.0, panX: 20, panY: 16 },
    },
    {
      id: 'pad',
      code: 'C-04',
      shortName: 'Kampas Rem',
      name: 'Kampas Rem (Brake Pad)',
      summary: 'Material gesek yang dijepit oleh piston kaliper ke permukaan cakram untuk memperlambat putaran roda.',
      spec: 'Ketebalan minimum aman > 2,0 mm',
      image: '/assets/docx/image10.png',
      camera: { azimuth: 30, elevation: 28, zoom: 2.05, panX: 8, panY: 4 },
    },
    {
      id: 'guidepin',
      code: 'C-05',
      shortName: 'Guide Pin',
      name: 'Guide Bolt / Pin & Guide Sleeve',
      summary: 'Pin pemandu berlumas yang membuat floating caliper dapat bergeser mulus; pin kering memicu rem seret.',
      spec: 'Khusus tipe Floating Caliper',
      image: '/assets/docx/image9.png',
      camera: { azimuth: 62, elevation: 35, zoom: 2.0, panX: 52, panY: 12 },
    },
    {
      id: 'bracket',
      code: 'C-06',
      shortName: 'Caliper Bracket',
      name: 'Dudukan Kaliper (Caliper Bracket)',
      summary: 'Rangka penopang utama yang mengikat posisi kaliper dan kampas tepat sejajar terhadap piringan cakram.',
      spec: 'Terkunci baut torsi ke knuckle roda',
      image: '/assets/docx/image5.png',
      camera: { azimuth: 40, elevation: 24, zoom: 1.8, panX: 38, panY: -22 },
    },
    {
      id: 'rotor',
      code: 'C-07',
      shortName: 'Cakram Rotor',
      name: 'Cakram Rem (Disc Rotor)',
      summary: 'Piringan logam yang berputar bersama roda sebagai bidang gesek kampas untuk melepas panas pengereman.',
      spec: 'Solid · Ventilated · Drilled · Slotted',
      image: '/assets/docx/image8.png',
      camera: { azimuth: 45, elevation: 34, zoom: 1.6, panX: -48, panY: -8 },
    },
  ],
  drum: [
    {
      id: 'drum',
      code: 'T-01',
      shortName: 'Tromol Rem',
      name: 'Tromol Rem (Brake Drum)',
      summary: 'Silinder baja yang berputar bersama roda; dinding bagian dalamnya menjadi bidang gesek sepatu rem.',
      spec: 'Cutaway terbuka di rig untuk inspeksi',
      image: '/assets/docx/image13.png',
      camera: { azimuth: 42, elevation: 30, zoom: 1.45, panX: 0, panY: 0 },
    },
    {
      id: 'lining',
      code: 'T-02',
      shortName: 'Brake Lining',
      name: 'Kampas Rem Tromol (Brake Lining)',
      summary: 'Lapisan bahan gesek yang menempel pada permukaan luar sepatu rem untuk menekan dinding dalam tromol.',
      spec: 'Koefisien gesek tinggi tahan panas',
      image: '/assets/docx/image6.png',
      camera: { azimuth: 56, elevation: 34, zoom: 1.9, panX: -54, panY: 4 },
    },
    {
      id: 'shoe',
      code: 'T-03',
      shortName: 'Brake Shoe',
      name: 'Sepatu Rem (Brake Shoe)',
      summary: 'Pelat lengkung dudukan kampas yang bergerak mengembang keluar saat didorong oleh piston wheel cylinder.',
      spec: 'Sepasang sepatu (Leading & Trailing)',
      image: '/assets/docx/image4.png',
      camera: { azimuth: 32, elevation: 34, zoom: 1.85, panX: 52, panY: 4 },
    },
    {
      id: 'returnspring',
      code: 'T-04',
      shortName: 'Pegas Balik',
      name: 'Shoe Returning Springs',
      summary: 'Menarik sepatu rem kembali ke posisi semula begitu pedal dilepas agar kampas tidak terus menggesek tromol.',
      spec: 'Pegas tarik atas & bawah',
      image: '/assets/docx/image7.png',
      camera: { azimuth: 45, elevation: 38, zoom: 2.0, panX: 0, panY: 22 },
    },
    {
      id: 'holddown',
      code: 'T-05',
      shortName: 'Hold-down Pin',
      name: 'Hold-down Spring & Pin',
      summary: 'Menahan posisi sepatu rem tetap rapat dan stabil menempel terhadap backing plate.',
      spec: 'Pin pengunci + pegas tekan spiral',
      image: '/assets/docx/image12.png',
      camera: { azimuth: 64, elevation: 32, zoom: 2.1, panX: -48, panY: -14 },
    },
    {
      id: 'wheelcyl',
      code: 'T-06',
      shortName: 'Wheel Cylinder',
      name: 'Silinder Roda (Wheel Cylinder)',
      summary: 'Mengubah tekanan minyak rem menjadi gerakan mekanis piston ganda ke kiri dan kanan untuk mendorong sepatu rem.',
      spec: 'Dual-piston hidrolik di puncak atas',
      image: '/assets/docx/image21.png',
      camera: { azimuth: 45, elevation: 38, zoom: 2.15, panX: 0, panY: 44 },
    },
    {
      id: 'bleednipple',
      code: 'T-07',
      shortName: 'Bleed Nipple',
      name: 'Bleed Nipple (Nipel Pembuangan)',
      summary: 'Saluran keluar udara pada bagian belakang wheel cylinder saat proses bleeding sistem tromol.',
      spec: 'Mencegah udara terjebak (spongy)',
      image: '/assets/docx/image1.png',
      camera: { azimuth: 25, elevation: 42, zoom: 2.2, panX: 16, panY: 48 },
    },
    {
      id: 'adjuster',
      code: 'T-08',
      shortName: 'Shoe Adjuster',
      name: 'Penyetel Sepatu Rem (Shoe Adjustment)',
      summary: 'Mengatur celah ideal antara kampas rem dan dinding dalam tromol seiring keausan kampas.',
      spec: 'Penyetel mekanis bagian bawah',
      image: '/assets/docx/image11.png',
      camera: { azimuth: 45, elevation: 28, zoom: 2.1, panX: 0, panY: -44 },
    },
  ],
  drag: [
    {
      id: 'caliper',
      code: 'D-01',
      shortName: 'Piston Macet',
      name: 'Piston Kaliper Tidak Retract',
      summary: 'Korosi atau seal mengeras menahan piston tetap menonjol keluar setelah pedal dilepas.',
      spec: 'Penyebab utama kampas tetap nempel',
      image: '/assets/docx/image28.png',
      camera: { azimuth: 44, elevation: 32, zoom: 1.9, panX: 35, panY: 12 },
    },
    {
      id: 'guidepin',
      code: 'D-02',
      shortName: 'Guide Pin',
      name: 'Slide Pin Kering / Macet',
      summary: 'Pin pemandu tanpa pelumas menghalangi kaliper bergeser balik sehingga satu sisi kampas terus menyeret.',
      spec: 'Cek kebebasan gerak & lumasi silikon',
      image: '/assets/docx/image9.png',
      camera: { azimuth: 62, elevation: 36, zoom: 2.05, panX: 48, panY: 12 },
    },
    {
      id: 'pad',
      code: 'D-03',
      shortName: 'Kontak Kampas',
      name: 'Gesekan Sisa Kampas & Cakram',
      summary: 'Kontak terus-menerus membuat putaran roda terasa berat dan menimbulkan panas berlebih.',
      spec: 'Celah normal 0,45 mm -> Drag 0,00 mm',
      image: '/assets/docx/image10.png',
      camera: { azimuth: 32, elevation: 28, zoom: 2.05, panX: 8, panY: 6 },
    },
    {
      id: 'rotor',
      code: 'D-04',
      shortName: 'Roda Tertahan',
      name: 'Hambatan Putar pada Cakram & Roda',
      summary: 'Roda gagal berputar bebas saat didongkrak meski pedal rem sudah dilepaskan penuh.',
      spec: 'Uji putar roda setelah pedal dilepas',
      image: '/assets/docx/image8.png',
      camera: { azimuth: 45, elevation: 34, zoom: 1.6, panX: -44, panY: -6 },
    },
  ],
  fade: [
    {
      id: 'rotor',
      code: 'F-01',
      shortName: 'Panas Cakram',
      name: 'Akumulasi Panas pada Piringan',
      summary: 'Pengereman berulang dalam waktu singkat menumpuk energi panas hingga melebihi batas kerja normal.',
      spec: 'Suhu melonjak > 250 °C (Infrared)',
      image: '/assets/docx/image2.png',
      camera: { azimuth: 45, elevation: 34, zoom: 1.65, panX: -42, panY: -8 },
    },
    {
      id: 'pad',
      code: 'F-02',
      shortName: 'Koefisien Gesek',
      name: 'Penurunan Gesekan Kampas',
      summary: 'Panas berlebih menurunkan koefisien gesek permukaan kampas sehingga rem terasa licin dan daya henti turun.',
      spec: 'Gaya cengkeram turun drastis',
      image: '/assets/docx/image10.png',
      camera: { azimuth: 32, elevation: 28, zoom: 2.05, panX: 10, panY: 4 },
    },
    {
      id: 'caliper',
      code: 'F-03',
      shortName: 'Pendinginan',
      name: 'Pemulihan Setelah Pendinginan',
      summary: 'Setelah pengereman dihentikan sementara dan suhu turun, kemampuan pengereman kembali membaik.',
      spec: 'Ciri khas pembeda dari kampas habis',
      image: '/assets/docx/image8.png',
      camera: { azimuth: 52, elevation: 32, zoom: 1.75, panX: 18, panY: 6 },
    },
    {
      id: 'pedal',
      code: 'F-04',
      shortName: 'Pedal Penuh',
      name: 'Pedal Diinjak Penuh Tanpa Efek Optimal',
      summary: 'Meskipun tekanan hidrolik penuh terbentuk, perlambatan kendaraan jauh lebih panjang dari normal.',
      spec: 'Jarak henti kendaraan memanjang',
      image: '/assets/docx/image27.png',
      camera: { azimuth: 30, elevation: 28, zoom: 1.75, panX: 85, panY: -8 },
    },
  ],
  hydraulic: [
    {
      id: 'reservoir',
      code: 'H-01',
      shortName: 'Reservoir',
      name: 'Level Minyak Rem Reservoir',
      summary: 'Volume fluida yang turun menandakan adanya kebocoran pada saluran atau keausan kampas ekstrem.',
      spec: 'Wajib cek tinggi fluida sebelum uji tekan',
      image: '/assets/docx/image30.png',
      camera: { azimuth: 52, elevation: 38, zoom: 2.0, panX: 52, panY: 28 },
    },
    {
      id: 'pipe',
      code: 'H-02',
      shortName: 'Udara / Bocor',
      name: 'Gelembung Udara & Sambungan Saluran',
      summary: 'Udara bersifat kompresibel sehingga menyerap langkah pedal (pedal empuk) dan melemahkan tekanan.',
      spec: 'Cek rembesan nut & gelembung saluran',
      image: '/assets/docx/image33.png',
      camera: { azimuth: 42, elevation: 36, zoom: 1.85, panX: -10, panY: -12 },
    },
    {
      id: 'bleeder',
      code: 'H-03',
      shortName: 'Proses Bleeding',
      name: 'Bleeder Valve (Pengeluaran Udara)',
      summary: 'Membuka bleeder valve membuang kantong udara hingga saluran kembali penuh terisi minyak rem padat.',
      spec: 'Tekan pedal -> buka bleeder -> tutup',
      image: '/assets/docx/image25.png',
      camera: { azimuth: 36, elevation: 38, zoom: 2.15, panX: -52, panY: 24 },
    },
    {
      id: 'pad',
      code: 'H-04',
      shortName: 'Kampas / Seal',
      name: 'Keausan & Kontaminasi Bidang Gesek',
      summary: 'Kampas aus atau terkena minyak rem menurunkan gaya gesek drastis dan membuat roda menarik ke satu sisi.',
      spec: 'Bersihkan atau ganti komponen gesek',
      image: '/assets/docx/image10.png',
      camera: { azimuth: 45, elevation: 30, zoom: 1.95, panX: -68, panY: 4 },
    },
  ],
};

export const DISC_ROTORS: Record<DiscRotorVariant, { label: string; desc: string }> = {
  solid: {
    label: 'Solid Disc',
    desc: 'Piringan padat tanpa rongga tengah; konstruksi sederhana untuk beban panas rendah.',
  },
  ventilated: {
    label: 'Ventilated Disc',
    desc: 'Memiliki rongga aliran udara di antara dua permukaan piringan untuk melepas panas lebih cepat.',
  },
  drilled: {
    label: 'Drilled Disc',
    desc: 'Memiliki lubang-lubang tembus di bidang gesek untuk membuang air, gas, dan panas.',
  },
  slotted: {
    label: 'Slotted Disc',
    desc: 'Memiliki alur celah di permukaan untuk menyapu debu kampas, air, dan gas pengereman.',
  },
};

export const CALIPER_TYPES: Record<CaliperVariant, { label: string; desc: string }> = {
  floating: {
    label: 'Floating Caliper',
    desc: 'Piston di satu sisi dan badan kaliper bergeser bebas di atas guide pin untuk menjepit kedua sisi.',
  },
  fixed: {
    label: 'Fixed Caliper',
    desc: 'Terpasang kaku tanpa guide pin geser; memiliki piston aktif di kedua sisi cakram.',
  },
};

export const DRUM_TYPES: Record<DrumTypeVariant, { short: string; label: string; desc: string }> = {
  simpleks: {
    short: 'Simpleks',
    label: 'Simpleks (Leading-Trailing)',
    desc: 'Satu sepatu leading dan satu sepatu trailing; konstruksi paling umum untuk rem belakang.',
  },
  dupleks: {
    short: 'Dupleks',
    label: 'Dupleks (Two-Leading)',
    desc: 'Kedua sepatu bekerja sebagai leading shoe saat maju sehingga gaya rem lebih besar.',
  },
  duodupleks: {
    short: 'Duo Dupleks',
    label: 'Duo Dupleks',
    desc: 'Menggunakan dua wheel cylinder ganda agar kedua sepatu tetap leading saat maju maupun mundur.',
  },
  uniservo: {
    short: 'Uni-Servo',
    label: 'Uni-Servo',
    desc: 'Satu wheel cylinder mendorong sepatu primer yang meneruskan gaya tekan ke sepatu sekunder.',
  },
  duoservo: {
    short: 'Duo-Servo',
    label: 'Duo-Servo',
    desc: 'Sepatu primer dan sekunder terhubung adjuster di bawah untuk efek pengereman sangat kuat.',
  },
};

export const TROUBLESHOOTING_STEPS = [
  'Identifikasi Gejala',
  'Tentukan Kemungkinan Penyebab',
  'Lakukan Pemeriksaan Komponen',
  'Analisis Hasil Pemeriksaan',
  'Tentukan Diagnosis',
  'Lakukan Perbaikan & Uji Ulang',
];

export interface BibliographyEntry {
  text: string;
  url: string;
  linkLabel: string;
}

export const BIBLIOGRAPHY: BibliographyEntry[] = [
  {
    text: 'Basid, A., Wisaksono, A., Falah, A. H., & Sulistiyowati, I. (2026). Perancangan sistem pengereman dengan teknologi medan elektromagnetik pada kendaraan. Rang Teknik Journal, 9(1), 80–88.',
    url: 'https://jurnal.umsb.ac.id/index.php/RANGTEKNIKJOURNAL/article/view/6439/4851',
    linkLabel: 'jurnal.umsb.ac.id/.../6439',
  },
  {
    text: 'Hafid, D. (2016). Gaya tekan pad rem terhadap disk rotor pada kendaraan mini buggy. Jurnal Konversi Energi dan Manufaktur UNJ, 3(1), 29–34.',
    url: 'https://doi.org/10.21009/JKEM.3.1.5',
    linkLabel: 'doi.org/10.21009/JKEM.3.1.5',
  },
  {
    text: 'Nurhamidah, Antika, N., Destina, & Nuraini. (2025). Kajian efisiensi energi pada sistem rem sepeda motor dengan konsep hukum kekekalan energi. Jurnal Pendidikan Fisika, 9(2), 433–444.',
    url: 'https://doi.org/10.37478/optika.v9i2.7062',
    linkLabel: 'doi.org/10.37478/optika.v9i2.7062',
  },
  {
    text: 'Prameswari, D., & Yohanes. (2019). Analisa sistem pengereman pada mobil multiguna pedesaan. Jurnal Teknik ITS, 8(1), 67–73.',
    url: 'https://doi.org/10.12962/j23373539.v8i1.42494',
    linkLabel: 'doi.org/10.12962/j23373539.v8i1.42494',
  },
  {
    text: 'Pratama, Y. H., & Firmansyah. (2023). Sistem Pakar Diagnosa dan Troubleshooting Kerusakan Website Menggunakan Metode Dempster-Shafer. Jurnal Bumigora Information Technology, 5(1), 31–42.',
    url: 'https://doi.org/10.30812/bite/v5i1.2933',
    linkLabel: 'doi.org/10.30812/bite/v5i1.2933',
  },
  {
    text: 'Saputra, A. (2024). Metode AHP dan TOPSIS Diagnosa Kerusakan Sistem Pengereman Mobil Toyota Cempaka Padang Berbasis WEB. JSIT, 3(1), 16–19.',
    url: 'https://doi.org/10.62357/jsit.v3i1.222',
    linkLabel: 'doi.org/10.62357/jsit.v3i1.222',
  },
  {
    text: 'Wibowo, E. A., Widyastuti, Hidayah, M. N. W., & Betanursanti, I. (2023). Desain dan analisa perhitungan rem cakram pada mobil SUV. Journal of Mechanical Engineering and Science, 4(1), 20–23.',
    url: 'https://doi.org/10.35970/accurate.v4i1.2018',
    linkLabel: 'doi.org/10.35970/accurate.v4i1.2018',
  },
];

