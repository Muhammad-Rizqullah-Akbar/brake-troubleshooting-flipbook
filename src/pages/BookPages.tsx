import * as React from 'react';
import { AudioPill } from '../components/AudioPill';
import { CaseAnalysisQuiz } from '../components/CaseAnalysisQuiz';
import { PageBackdrop, type BackdropVariant } from '../components/PageBackdrop';
import { VideoSlotCard } from '../components/VideoSlotCard';
import { ImageZoomModal, ZoomableImage } from '../components/ZoomableImage';
import { MasterRigStage } from '../brake/MasterRigStage';
import { useBookLayout } from '../hooks/useViewportMode';
import {
  BIBLIOGRAPHY,
  CALIPER_TYPES,
  DISC_ROTORS,
  DRUM_TYPES,
  RIG_PARTS,
  type CaliperVariant,
  type DiscRotorVariant,
  type DrumTypeVariant,
  type RigKind,
} from '../brake/rigsData';

const stopFlip = (e: React.SyntheticEvent) => e.stopPropagation();
export const noFlip = {
  'data-no-flip': 'true',
  onPointerDown: stopFlip,
  onMouseDown: stopFlip,
  onTouchStart: stopFlip,
};

function BookPlane({ children }: { children: React.ReactNode }) {
  const { isMobileReader } = useBookLayout();
  if (isMobileReader) return <>{children}</>;
  return <div className="book-virtual-page">{children}</div>;
}

export function PageShell({
  side,
  backdrop,
  chapter,
  folio,
  footerLeft,
  children,
}: {
  side: 'left' | 'right';
  backdrop: BackdropVariant;
  chapter: string;
  folio: string;
  footerLeft: string;
  children: React.ReactNode;
}) {
  const pageNum = parseInt(folio.replace(/\D/g, ''), 10) || 1;
  return (
    <div className={`flip-page-item book-page ${side === 'left' ? 'book-page-left' : 'book-page-right'}`}>
      <BookPlane>
        <PageBackdrop variant={backdrop} pageNum={pageNum} />
        <div className="page-shell-inner relative z-10 h-full w-full flex flex-col justify-between p-5 sm:p-7 pb-10 sm:pb-[52px]">
          <div
            className="page-shell-header flex items-center justify-between pb-2 text-[11px] font-mono-tech font-semibold tracking-wider uppercase"
            style={{ borderBottom: '1px solid rgba(16,185,129,0.22)', color: '#047857' }}
          >
            <span>{chapter}</span>
            <span>{folio}</span>
          </div>

          <div className="page-shell-body flex-1 min-h-0 overflow-y-auto custom-scroll py-2.5 sm:py-3">{children}</div>

          <div
            className="page-shell-footer pt-1.5 pb-0.5 flex items-center justify-between text-[11px] font-mono-tech tracking-wider uppercase"
            style={{ borderTop: '1px solid rgba(16,185,129,0.14)', color: 'rgba(15,41,30,0.68)' }}
          >
            <span>{footerLeft}</span>
            <span>{folio}</span>
          </div>
        </div>
      </BookPlane>
    </div>
  );
}

/* PAGE 00: COVER FRONT */
export function CoverFrontPage({ onOpenBook }: { onOpenBook: () => void }) {
  return (
    <div
      className="flip-page-item book-cover-front"
      data-density="hard"
      onClick={onOpenBook}
      role="button"
      tabIndex={0}
      aria-label="Klik buku untuk membuka modul"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenBook();
        }
      }}
    >
      <BookPlane>
        <div className="book-cover-edges" aria-hidden="true" />
        <PageBackdrop variant="cover-front" />
        <div className="cover-padding relative z-10 h-full w-full flex flex-col justify-between p-7 sm:p-10 pl-9 sm:pl-12">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono-tech font-semibold tracking-widest uppercase text-emerald-700">
              <span>MODUL INTERAKTIF VARK · SMK OTOMOTIF</span>
              <span>UNNES · 2026</span>
            </div>

            <h1 className="cover-title mt-4 sm:mt-5 text-[32px] sm:text-[41px] font-extrabold leading-[1.08] text-emerald-950">
              Troubleshooting{' '}
              <span className="text-brand-gradient">Sistem Pengereman</span>
            </h1>
            <p className="cover-subtitle mt-3 text-[14.5px] sm:text-[16.5px] text-emerald-900/80 max-w-[40ch] leading-relaxed">
              Panduan visual, aural, analisis kasus, dan simulasi mekanik 3D untuk mendiagnosis rem cakram, rem tromol, dan hidraulik.
            </p>
          </div>

          <div className="my-2 flex-1 flex items-center justify-center px-1 sm:px-2">
            <div className="cover-hero-box rounded-2xl p-1.5 sm:p-2 bg-white/95 border border-emerald-200/90 shadow-sm w-full overflow-hidden">
              <img
                src="/assets/cover-hero.jpg"
                alt="Ilustrasi Rem Cakram Hidrolik"
                className="cover-hero-img w-full h-56 sm:h-[348px] object-cover object-center scale-[1.08] rounded-xl"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-emerald-500/20 flex items-end justify-between gap-3">
            <div className="text-xs leading-snug">
              <div className="font-heading font-bold text-emerald-950">Niken Deby Puspita</div>
              <div className="text-emerald-800/75 font-mono-tech text-[11px]">
                NIM 2305050006 · Pendidikan Teknik Otomotif
              </div>
            </div>
            <div className="cover-corner-hint font-heading text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <span>Sentuh Sampul</span>
              <span className="inline-flex w-6 h-6 rounded-full items-center justify-center text-white bg-brand-gradient">
                →
              </span>
            </div>
          </div>
        </div>
      </BookPlane>
    </div>
  );
}

/* PAGE 01: PROFIL PENULIS & DOSEN PEMBIMBING */
export function ProfileVarkPage() {
  const [zoomMedia, setZoomMedia] = React.useState<{
    src: string;
    alt: string;
    title: string;
    caption: string;
  } | null>(null);

  return (
    <PageShell side="left" backdrop="profile" chapter="PENDAHULUAN · PROFIL" folio="HAL. 01" footerLeft="UNIVERSITAS NEGERI SEMARANG">
      <div className="min-h-full flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
                TIM PENYUSUN MODUL
              </span>
              <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
                Profil Penulis &amp; Dosen Pembimbing
              </h2>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomMedia({
                  src: '/assets/docx/image14.png',
                  alt: 'Poster Profil Penulis & Dosen Pembimbing',
                  title: 'Poster Profil Penulis & Dosen Pembimbing',
                  caption: 'Niken Deby Puspita (2305050006) · Pembimbing: Dr. Eng. Ir. Rizqi Fitri Naryanto, S.T., M.Eng',
                });
              }}
              className="font-heading px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:border-emerald-500 cursor-pointer shrink-0"
              {...noFlip}
            >
              Poster Profil
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3" {...noFlip}>
            <div className="rounded-xl p-3 sm:p-4 bg-white border border-emerald-200 shadow-2xs flex flex-col items-center text-center">
              <span
                className="font-mono-tech text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded text-white"
                style={{ background: 'linear-gradient(135deg, #0d9488, #10b981)' }}
              >
                Penulis · Mahasiswa
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomMedia({
                    src: '/assets/profile-niken.png',
                    alt: 'Niken Deby Puspita',
                    title: 'Niken Deby Puspita · Penulis Modul',
                    caption: 'NIM 2305050006 · Prodi Pendidikan Teknik Otomotif, Universitas Negeri Semarang (nikendebyp@gmail.com)',
                  });
                }}
                className="portrait-thumb mt-3 w-[106px] h-[126px] xl:w-[118px] xl:h-[140px] rounded-lg overflow-hidden border-2 border-emerald-200 bg-emerald-50 shadow-xs hover:border-emerald-500 transition-colors cursor-zoom-in shrink-0"
                aria-label="Perbesar foto Niken Deby Puspita"
              >
                <img
                  src="/assets/profile-niken.png"
                  alt="Foto Penulis Niken Deby Puspita"
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div className="mt-3 font-heading text-[15px] font-extrabold text-emerald-950 leading-snug">
                Niken Deby Puspita
              </div>
              <div className="mt-0.5 font-mono-tech text-[11.5px] font-semibold text-emerald-700">
                NIM 2305050006
              </div>
              <div className="mt-1 text-[12px] text-emerald-900/80 leading-snug">
                Pendidikan Teknik Otomotif · Universitas Negeri Semarang
              </div>
            </div>

            <div className="rounded-xl p-3 sm:p-4 bg-emerald-50/75 border border-emerald-200 shadow-2xs flex flex-col items-center text-center">
              <span
                className="font-mono-tech text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded text-white"
                style={{ background: 'linear-gradient(135deg, #059669, #84cc16)' }}
              >
                Dosen Pembimbing
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomMedia({
                    src: '/assets/profile-dospem.png',
                    alt: 'Dr. Eng. Ir. Rizqi Fitri Naryanto, S.T., M.Eng',
                    title: 'Dr. Eng. Ir. Rizqi Fitri Naryanto, S.T., M.Eng',
                    caption: 'Dosen Pembimbing · Prodi Pendidikan Teknik Otomotif, Universitas Negeri Semarang',
                  });
                }}
                className="portrait-thumb mt-3 w-[106px] h-[126px] xl:w-[118px] xl:h-[140px] rounded-lg overflow-hidden border-2 border-emerald-200 bg-white shadow-xs hover:border-emerald-500 transition-colors cursor-zoom-in shrink-0"
                aria-label="Perbesar foto Dr. Eng. Ir. Rizqi Fitri Naryanto"
              >
                <img
                  src="/assets/profile-dospem.png"
                  alt="Foto Dosen Pembimbing Dr. Eng. Ir. Rizqi Fitri Naryanto"
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div className="mt-3 font-heading text-[14px] font-extrabold text-emerald-950 leading-snug">
                Dr. Eng. Ir. Rizqi Fitri Naryanto, S.T., M.Eng
              </div>
              <div className="mt-1 text-[12px] text-emerald-900/80 leading-snug">
                Prodi Pendidikan Teknik Otomotif · Universitas Negeri Semarang
              </div>
            </div>
          </div>

          <div className="rounded-xl p-3 sm:p-3.5 bg-white border border-emerald-200/90 text-[12.5px] sm:text-[13px] leading-relaxed text-emerald-950/85 space-y-1">
            <div className="font-heading text-[14px] font-extrabold text-emerald-950">Identitas Modul Pembelajaran</div>
            <div>• <strong>Judul:</strong> Modul Flipbook Interaktif Berbasis VARK — Troubleshooting Sistem Pengereman Kendaraan</div>
            <div>• <strong>Sasaran:</strong> Peserta Didik SMK Program Keahlian Teknik Otomotif</div>
            <div>• <strong>Cakupan:</strong> Dasar Sistem Rem (Cakram &amp; Tromol), Model 3D Interaktif, serta 3 Studi Kasus Troubleshooting</div>
          </div>
        </div>
      </div>

      <ImageZoomModal
        open={Boolean(zoomMedia)}
        onClose={() => setZoomMedia(null)}
        src={zoomMedia?.src ?? '/assets/docx/image14.png'}
        alt={zoomMedia?.alt ?? 'Profil Penulis'}
        title={zoomMedia?.title ?? 'Profil Penulis'}
        caption={zoomMedia?.caption ?? ''}
      />
    </PageShell>
  );
}

/* PAGE 02: PETUNJUK PENGGUNAAN BUKU & PENDEKATAN VARK */
export function GuideVarkRightPage() {
  const studyTips = [
    'Bacalah petunjuk penggunaan sebelum mulai mempelajari modul.',
    'Pelajari materi secara berurutan dan pahami setiap penjelasan yang disajikan.',
    'Perhatikan gambar, video, audio, dan media interaktif yang tersedia.',
    'Catat informasi penting yang berkaitan dengan materi troubleshooting sistem pengereman.',
    'Ikuti kegiatan pembelajaran dan kerjakan latihan soal yang tersedia.',
    'Jika ada materi yang belum dipahami, pelajari kembali atau tanyakan kepada guru.',
  ];

  const vark = [
    { key: 'V', name: 'Visual', desc: 'Memahami materi melalui gambar dan ilustrasi komponen maupun model 3D.', grad: 'linear-gradient(135deg,#0d9488,#10b981)' },
    { key: 'A', name: 'Aural', desc: 'Menyimak penjelasan materi melalui audio sub-bab atau video studi kasus.', grad: 'linear-gradient(135deg,#059669,#84cc16)' },
    { key: 'R', name: 'Read / Write', desc: 'Membaca uraian materi, tabel analisis, dan mencatat informasi penting.', grad: 'linear-gradient(135deg,#10b981,#14b8a6)' },
    { key: 'K', name: 'Kinesthetic', desc: 'Belajar melalui kegiatan praktik, simulasi 3D injak pedal, & uji komponen.', grad: 'linear-gradient(135deg,#65a30d,#10b981)' },
  ];

  return (
    <PageShell side="right" backdrop="toc" chapter="PENDAHULUAN · PETUNJUK & VARK" folio="HAL. 02" footerLeft="PANDUAN BELAJAR MODUL VARK">
      <div className="space-y-3">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            PETUNJUK PENGGUNAAN BUKU
          </span>
          <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
            Petunjuk Belajar &amp; Pendekatan VARK
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-emerald-900/80 mt-0.5 leading-snug">
            Agar lebih mudah memahami materi dalam modul ini, perhatikan beberapa petunjuk berikut.
          </p>
        </div>

        <div className="rounded-xl p-3 bg-white border border-emerald-200/90 space-y-1.5">
          {studyTips.map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-[12.5px] sm:text-[13px] leading-snug text-emerald-950/90">
              <span className="font-mono-tech text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5 shrink-0">
                0{i + 1}
              </span>
              <span>{tip}</span>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="font-heading text-[14px] font-extrabold text-emerald-950">
            Modul ini menggunakan pendekatan VARK yang terdiri dari:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {vark.map((item) => (
              <div key={item.key} className="rounded-xl p-2.5 bg-emerald-50/60 border border-emerald-200/85 flex gap-2.5 items-start">
                <span
                  className="w-7 h-7 rounded-lg text-xs font-mono-tech font-extrabold text-white flex items-center justify-center shrink-0"
                  style={{ background: item.grad }}
                >
                  {item.key}
                </span>
                <div>
                  <div className="font-heading text-[14px] font-bold text-emerald-950">{item.name}</div>
                  <div className="text-[11.5px] sm:text-[12px] leading-snug text-emerald-900/85 mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

/* PAGE 03: KATA PENGANTAR (REAL LENGKAP DARI MODUL) */
export function ForewordLeftPage() {
  return (
    <PageShell side="left" backdrop="theory" chapter="PENDAHULUAN · KATA PENGANTAR" folio="HAL. 03" footerLeft="MODUL TROUBLESHOOTING SISTEM PENGEREMAN">
      <div className="min-h-full flex flex-col justify-between gap-3">
        <div className="space-y-3">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              KATA PENGANTAR
            </span>
            <h2 className="mt-1.5 text-[23px] sm:text-[25px] font-extrabold text-emerald-950 leading-tight">
              Kata Pengantar
            </h2>
          </div>

          <div className="rounded-xl p-4 sm:p-4.5 bg-white border border-emerald-200/90 space-y-3 text-[13px] sm:text-[13.5px] leading-relaxed text-emerald-950/90 shadow-2xs">
            <p>
              Puji syukur ke hadirat Tuhan Yang Maha Esa atas rahmat dan karunia-Nya sehingga modul flipbook interaktif berbasis VARK pada materi <em>Troubleshooting Sistem Pengereman</em> ini dapat diselesaikan.
            </p>
            <p>
              Modul ini disusun sebagai bahan ajar untuk membantu peserta didik memahami materi troubleshooting sistem pengereman. Materi di dalamnya dilengkapi dengan gambar, video, audio, penjelasan tertulis, serta kegiatan praktik atau simulasi. Penyajian tersebut diharapkan dapat membantu peserta didik dalam memahami gejala kerusakan, mengetahui penyebabnya, serta menentukan langkah pemeriksaan dan perbaikan yang tepat.
            </p>
            <p>
              Penulis berharap modul ini dapat membantu proses pembelajaran menjadi lebih menarik dan memudahkan peserta didik dalam mempelajari materi. Penulis menyadari bahwa modul ini masih memiliki kekurangan. Oleh karena itu, kritik dan saran sangat diharapkan untuk perbaikan modul ini ke depannya.
            </p>
            <p>
              Semoga modul ini dapat memberikan manfaat bagi peserta didik maupun guru dalam kegiatan pembelajaran.
            </p>
          </div>
        </div>

        <div className="rounded-xl p-3 bg-emerald-50/85 border border-emerald-200 flex items-center justify-between gap-3">
          <div>
            <div className="font-mono-tech text-[10.5px] font-bold uppercase tracking-wider text-emerald-700">Penulis Modul</div>
            <div className="font-heading text-[14.5px] font-extrabold text-emerald-950">Niken Deby Puspita</div>
          </div>
          <span className="font-mono-tech text-[11px] font-semibold text-emerald-800">
            NIM 2305050006 · UNNES
          </span>
        </div>
      </div>
    </PageShell>
  );
}

/* PAGE 04: DAFTAR ISI INTERAKTIF TERPISAH */
export const TOC_ITEMS = [
  { bab: '00', title: 'Sampul Depan', page: 0, tag: 'Cover' },
  { bab: '01', title: 'Profil Penulis & Dosen Pembimbing', page: 1, tag: 'Hal. 01' },
  { bab: '02', title: 'Petunjuk Penggunaan & Pendekatan VARK', page: 2, tag: 'Hal. 02' },
  { bab: '03', title: 'Kata Pengantar', page: 3, tag: 'Hal. 03' },
  { bab: '04', title: 'Daftar Isi', page: 4, tag: 'Hal. 04' },
  { bab: '1.1–1.3', title: 'Pengertian, Fisika & Cara Kerja Sistem Rem', page: 5, tag: 'Hal. 05–06' },
  { bab: '1.4', title: 'Macam Sistem: Rem Cakram & Rem Tromol', page: 7, tag: 'Hal. 07–08' },
  { bab: '1.5A', title: 'Brake Booster, Master Cylinder & Reservoir', page: 9, tag: 'Hal. 09–10' },
  { bab: '1.5B', title: 'Komponen Umum Penyalur & Model 3D', page: 11, tag: 'Hal. 11–12' },
  { bab: '1.5C', title: 'Anatomi Lengkap Rem Cakram & Rem Tromol', page: 13, tag: 'Hal. 13–14' },
  { bab: '1.5D', title: 'Simulasi Konstruksi Rem Cakram (4 Rotor)', page: 15, tag: 'Hal. 15–16' },
  { bab: '1.5E', title: 'Simulasi Konstruksi Rem Tromol (5 Tipe)', page: 17, tag: 'Hal. 17–18' },
  { bab: '2.1–2.2', title: 'Konsep, 6 Tahap & Peta Troubleshooting', page: 19, tag: 'Hal. 19–20' },
  { bab: 'KASUS 1', title: 'Rem Seret (Brake Drag)', page: 21, tag: 'Hal. 21–22' },
  { bab: 'KASUS 2', title: 'Penurunan Daya Rem (Brake Fade)', page: 23, tag: 'Hal. 23–24' },
  { bab: 'KASUS 3', title: 'Gangguan Hidraulik & Bleeding', page: 25, tag: 'Hal. 25–26' },
  { bab: 'BAB III', title: 'Rangkuman Penutup & Daftar Pustaka', page: 27, tag: 'Hal. 27–28' },
] as const;

export function TocRightPage({ onJump }: { onJump: (pageIndex: number) => void }) {
  const toc = TOC_ITEMS.filter((item) => item.page >= 1 && item.page !== 4);

  return (
    <PageShell side="right" backdrop="toc" chapter="DAFTAR ISI MODUL" folio="HAL. 04" footerLeft="KLIK SUB-BAB UNTUK LOMPAT CEPAT">
      <div className="space-y-2.5">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            NAVIGASI MODUL
          </span>
          <h2 className="mt-1 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
            Daftar Isi
          </h2>
          <p className="text-xs sm:text-[12.5px] text-emerald-900/80 leading-snug">
            Pilih bagian materi, simulasi 3D, atau studi kasus untuk menuju halaman terkait secara langsung.
          </p>
        </div>

        <div className="space-y-1" {...noFlip}>
          {toc.map((row) => (
            <button
              key={row.bab}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJump(row.page);
              }}
              className="w-full text-left px-3 py-1 rounded-lg bg-white border border-emerald-100 hover:border-emerald-500 flex items-center justify-between gap-2 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono-tech text-[11px] font-bold text-emerald-700 w-14 shrink-0">{row.bab}</span>
                <span className="font-heading text-[12.5px] sm:text-[13px] font-semibold text-emerald-950 truncate">{row.title}</span>
              </div>
              <span className="font-mono-tech text-[11px] text-emerald-700 shrink-0">{row.tag} →</span>
            </button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

/* PAGE 03: BAB I (1.1 PENGERTIAN & 1.2 PRINSIP KERJA FISIKA) */
export function TheoryConceptsLeftPage() {
  return (
    <PageShell side="left" backdrop="theory" chapter="BAB I · KONSEP DASAR" folio="HAL. 05" footerLeft="DEFINISI & PRINSIP ENERGI PENGEREMAN">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.1 – 1.2 · PENGERTIAN &amp; PRINSIP KERJA
            </span>
            <h2 className="mt-1.5 text-[22px] sm:text-[24px] font-extrabold text-emerald-950 leading-tight">
              Pengertian, Fungsi &amp; Prinsip Kerja Rem
            </h2>
          </div>

          <div className="rounded-xl p-3 sm:p-3.5 bg-white border border-emerald-200/90 space-y-1.5">
            <div className="font-heading text-[15px] font-extrabold text-emerald-800">1.1 Pengertian &amp; Fungsi Vital Sistem Rem</div>
            <p className="text-[13px] sm:text-[13.5px] text-emerald-950/85 leading-relaxed">
              Pengereman adalah sistem vital kendaraan untuk memperlambat atau menghentikan laju kendaraan dengan aman (Basid et al., 2026). Menurut Prameswari &amp; Yohanes (2019), sistem rem wajib mampu menurunkan kecepatan maupun mengunci putaran seluruh roda secara bersamaan dan aman di jalan lurus maupun berbelok pada berbagai kecepatan.
            </p>
          </div>

          <div className="rounded-xl p-3 sm:p-3.5 bg-white border border-emerald-200/90 space-y-1.5">
            <div className="font-heading text-[15px] font-extrabold text-emerald-800">1.2 Prinsip Konversi Energi &amp; Gaya Tekan</div>
            <p className="text-[13px] sm:text-[13.5px] text-emerald-950/85 leading-relaxed">
              Prinsip dasar rem adalah mengubah <strong>energi kinetik</strong> kendaraan menjadi <strong>energi panas</strong> melalui gesekan (Nurhamidah et al., 2025). Gaya tekan rem menimbulkan gaya berlawanan arah putar roda hingga berhenti. Semakin besar gaya injak pada pedal, semakin besar pula gaya tekan dan gaya gesek pengereman yang dihasilkan (Hafid, 2016).
            </p>
          </div>

          <div className="rounded-xl p-3 bg-emerald-50/85 border border-emerald-200 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white p-2 border border-emerald-100">
              <div className="font-mono-tech text-xs font-bold text-emerald-700">INPUT</div>
              <div className="font-heading text-[13px] font-bold text-emerald-950 mt-0.5">Gaya Pedal Kaki</div>
            </div>
            <div className="rounded-lg bg-white p-2 border border-emerald-100">
              <div className="font-mono-tech text-xs font-bold text-teal-700">PROSES</div>
              <div className="font-heading text-[13px] font-bold text-emerald-950 mt-0.5">Kinetik → Panas</div>
            </div>
            <div className="rounded-lg bg-white p-2 border border-emerald-100">
              <div className="font-mono-tech text-xs font-bold text-lime-700">OUTPUT</div>
              <div className="font-heading text-[13px] font-bold text-emerald-950 mt-0.5">Roda Melambat</div>
            </div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.1–1.2: Pengertian & Prinsip Kerja Sistem Rem"
          tracks={[
            { label: 'Pengertian Rem', src: '/assets/audio/01-pengertian-sistem-pengereman.mp3' },
            { label: 'Prinsip Kerja', src: '/assets/audio/02-prinsip-kerja-sistem-pengereman.mp3' },
          ]}
        />
      </div>
    </PageShell>
  );
}

/* PAGE 04: BAB I (1.3 ALUR CARA KERJA SISTEM PENGEREMAN HIDRAULIK) */
export function HydraulicFlowRightPage() {
  const steps = [
    { no: '01', title: 'Pedal Rem Ditekan', desc: 'Gaya kaki diteruskan ke master cylinder sehingga terbangun tekanan minyak rem hidraulik.' },
    { no: '02', title: 'Penyaluran Pipa & Selang', desc: 'Tekanan fluida mengalir merata menuju kaliper rem cakram dan wheel cylinder rem tromol.' },
    { no: '03', title: 'Penekanan Bidang Gesek', desc: 'Piston mendorong kampas menjepit cakram atau sepatu menekan dinding dalam tromol.' },
    { no: '04', title: 'Pedal Rem Dilepas', desc: 'Tekanan hidraulik turun, komponen kembali ke posisi semula, gaya gesek bebas.' },
  ];

  return (
    <PageShell side="right" backdrop="booster" chapter="BAB I · ALUR KERJA HIDRAULIK" folio="HAL. 06" footerLeft="PEDAL → MASTER → PIPA → RODA">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.3 · CARA KERJA SISTEM PENGEREMAN
            </span>
            <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
              Alur Penyaluran Tekanan Hidraulik
            </h2>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white p-2 sm:p-2.5">
            <ZoomableImage
              src="/assets/docx/image19.png"
              alt="Diagram Cara Kerja Sistem Pengereman"
              title="Diagram Alur Cara Kerja Sistem Pengereman"
              caption="Urutan gaya tekan pedal -> tekanan hidraulik master cylinder -> aksi pada rem cakram dan rem tromol -> kendaraan berhenti."
              className="diagram-img w-full h-auto max-h-[205px] object-contain mx-auto rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {steps.map((s) => (
              <div key={s.no} className="rounded-xl p-2.5 bg-white border border-emerald-200/85">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-tech text-xs font-bold text-emerald-700">{s.no}.</span>
                  <div className="font-heading text-[13.5px] font-extrabold text-emerald-950 leading-snug">{s.title}</div>
                </div>
                <p className="mt-1 text-xs sm:text-[12.5px] text-emerald-900/85 leading-snug">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <AudioPill
          title="Audio 1.3: Alur Cara Kerja Sistem Pengereman"
          src="/assets/audio/03-cara-kerja-sistem-pengereman.mp3"
        />
      </div>
    </PageShell>
  );
}

/* PAGE 05: 1.4A MACAM SISTEM REM — REM CAKRAM (DISC BRAKE) */
export function DiscConceptLeftPage() {
  return (
    <PageShell side="left" backdrop="theory" chapter="BAB I · MACAM SISTEM REM" folio="HAL. 07" footerLeft="DISC BRAKE · PIRINGAN & KALIPER">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.4A · REM CAKRAM (DISC BRAKE)
            </span>
            <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
              Cara Kerja &amp; Klasifikasi Rem Cakram
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image15.png"
                alt="Cara Kerja Rem Cakram"
                title="5 Tahap Cara Kerja Rem Cakram"
                caption="Pedal ditekan -> tekanan hidraulik -> piston kaliper bergerak -> kampas menjepit kedua sisi cakram -> roda melambat."
                className="diagram-img w-full h-28 sm:h-32 object-contain"
              />
              <div className="font-heading text-[13px] font-extrabold text-emerald-950 mt-1.5">5 Tahap Kerja Rem Cakram</div>
            </div>
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image20.png"
                alt="Klasifikasi Rem Cakram"
                title="Jenis Piringan & Jenis Kaliper Cakram"
                caption="Perbandingan piringan Solid vs Ventilated serta konstruksi kaliper Fixed vs Floating."
                className="w-full h-28 sm:h-32 object-contain"
              />
              <div className="font-heading text-[13px] font-extrabold text-emerald-950 mt-1.5">Jenis Piringan &amp; Kaliper</div>
            </div>
          </div>

          <div className="rounded-xl p-3 bg-white border border-emerald-200/85 space-y-1.5 text-[12.5px] sm:text-[13px] leading-snug text-emerald-950/85">
            <p>
              <strong className="font-heading text-emerald-900">Prinsip Kerja (Wibowo et al., 2023):</strong> Tekanan hidraulik mendorong piston di dalam kaliper agar kampas menjepit kedua sisi cakram yang berputar bersama roda hingga kendaraan berhenti.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-lg bg-emerald-50/70 p-2 border border-emerald-100">
                <div className="font-heading font-bold text-emerald-900">Jenis Piringan</div>
                <div>• <strong>Solid:</strong> Padat tanpa rongga (beban panas rendah).</div>
                <div>• <strong>Ventilated:</strong> Berongga udara pelepas panas cepat.</div>
              </div>
              <div className="rounded-lg bg-emerald-50/70 p-2 border border-emerald-100">
                <div className="font-heading font-bold text-emerald-900">Jenis Kaliper</div>
                <div>• <strong>Fixed:</strong> Kaku dengan piston di kedua sisi cakram.</div>
                <div>• <strong>Floating:</strong> Geser pada slide pin, piston satu sisi.</div>
              </div>
            </div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.4A: Sistem Rem & Rem Cakram"
          tracks={[
            { label: 'Macam Sistem', src: '/assets/audio/04-macam-macam-sistem-pengereman.mp3' },
            { label: 'Prinsip Cakram', src: '/assets/audio/05-prinsip-kerja-rem-cakram.mp3' },
            { label: 'Cara Kerja', src: '/assets/audio/06-cara-kerja-rem-cakram.mp3' },
            { label: 'Jenis Cakram', src: '/assets/audio/07-jenis-jenis-rem-cakram.mp3' },
          ]}
        />
      </div>
    </PageShell>
  );
}

/* PAGE 06: 1.4B MACAM SISTEM REM — REM TROMOL (DRUM BRAKE) */
export function DrumConceptRightPage() {
  return (
    <PageShell side="right" backdrop="booster" chapter="BAB I · MACAM SISTEM REM" folio="HAL. 08" footerLeft="DRUM BRAKE · 5 KONSTRUKSI SEPATU">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.4B · REM TROMOL (DRUM BRAKE)
            </span>
            <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
              Cara Kerja &amp; 5 Jenis Rem Tromol
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image18.png"
                alt="Cara Kerja Rem Tromol"
                title="5 Tahap Cara Kerja Rem Tromol"
                caption="Pedal ditekan -> piston wheel cylinder keluar -> sepatu menekan tromol -> gaya gesek -> roda melambat."
                className="w-full h-28 sm:h-32 object-contain"
              />
              <div className="font-heading text-[13px] font-extrabold text-emerald-950 mt-1.5">5 Tahap Kerja Rem Tromol</div>
            </div>
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image29.png"
                alt="Jenis Konstruksi Rem Tromol"
                title="5 Jenis Konstruksi Rem Tromol"
                caption="Perbandingan konstruksi Simpleks, Dupleks, Duo Dupleks, Uni-Servo, dan Duo-Servo."
                className="w-full h-28 sm:h-32 object-contain"
              />
              <div className="font-heading text-[13px] font-extrabold text-emerald-950 mt-1.5">5 Konstruksi Sepatu Tromol</div>
            </div>
          </div>

          <div className="rounded-xl p-3 bg-white border border-emerald-200/85 space-y-1 text-[12px] sm:text-[12.5px] leading-snug text-emerald-950/85">
            <p>
              <strong className="font-heading text-emerald-900">Prinsip (Wibowo et al., 2023):</strong> Wheel cylinder mendorong sepatu rem ke luar menekan dinding dalam silinder tromol; saat pedal dilepas, pegas pengembali menarik sepatu kembali bebas.
            </p>
            <div className="pt-1 space-y-0.5">
              <div><strong>1. Simpleks:</strong> 1 sepatu <em>leading</em> + 1 <em>trailing</em> (umum di rem belakang).</div>
              <div><strong>2. Dupleks:</strong> Kedua sepatu <em>leading</em> saat maju (gaya lebih kuat).</div>
              <div><strong>3. Duo Dupleks:</strong> Dua wheel cylinder ganda agar <em>leading</em> di dua arah.</div>
              <div><strong>4. Uni-Servo &amp; 5. Duo-Servo:</strong> Gaya sepatu primer diteruskan ke sekunder (lewat penghubung / adjuster).</div>
            </div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.4B: Prinsip, Cara Kerja & Jenis Rem Tromol"
          tracks={[
            { label: 'Konsep Tromol', src: '/assets/audio/10-rem-tromol.mp3' },
            { label: 'Cara Kerja', src: '/assets/audio/11-cara-kerja-rem-tromol.mp3' },
            { label: '5 Jenis Tromol', src: '/assets/audio/12-jenis-jenis-rem-tromol.mp3' },
          ]}
        />
      </div>
    </PageShell>
  );
}

/* PAGE 07: 1.5A BRAKE BOOSTER DETAIL */
export function BoosterDetailLeftPage() {
  const boosterSteps = [
    { no: '01', title: 'Pedal Ditekan', desc: 'Gaya kaki diteruskan batang penghubung (push rod) ke mekanisme katup booster.' },
    { no: '02', title: 'Katup Mengatur Tekanan', desc: 'Udara atmosfer masuk ke ruang belakang sementara ruang depan tetap dalam kondisi vakum.' },
    { no: '03', title: 'Diafragma Bergerak', desc: 'Perbedaan tekanan kedua sisi menggerakkan diafragma menuju arah master cylinder.' },
    { no: '04', title: 'Tekanan Hidraulik Naik', desc: 'Output rod membantu menekan piston master sehingga tekanan minyak rem berlipat ganda.' },
    { no: '05', title: 'Pengereman Lebih Ringan', desc: 'Kampas menekan cakram/tromol kuat tanpa perlu tenaga injak kaki yang besar.' },
  ];

  return (
    <PageShell side="left" backdrop="rig-left" chapter="BAB I · KOMPONEN PENGGERAK" folio="HAL. 09" footerLeft="BRAKE BOOSTER · PENGUATAN VAKUM">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.5A · BRAKE BOOSTER
            </span>
            <h2 className="mt-1 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
              Cara Kerja Penguatan Brake Booster
            </h2>
          </div>

          <div className="rounded-xl p-2 bg-white border border-emerald-200">
            <ZoomableImage
              src="/assets/docx/image32.png"
              alt="Diagram Cara Kerja Brake Booster"
              title="5 Tahap Penguatan Gaya Brake Booster"
              caption="Vakum intake manifold dan udara atmosfer menggerakkan diafragma untuk memperbesar gaya tekan ke master cylinder."
              className="diagram-img w-full h-36 sm:h-[156px] object-contain mx-auto"
            />
          </div>

          <div className="rounded-xl p-3 bg-white border border-emerald-200/85 space-y-1.5">
            <div className="font-heading text-[14.5px] font-extrabold text-emerald-800">5 Tahap Kerja Brake Booster</div>
            <div className="space-y-1 text-[12.5px] sm:text-[13px] text-emerald-950/90 leading-snug">
              {boosterSteps.map((st) => (
                <div key={st.no} className="flex gap-2">
                  <span className="font-mono-tech font-bold text-emerald-600 shrink-0">{st.no}.</span>
                  <div><strong className="font-heading">{st.title}:</strong> {st.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.5A: Cara Kerja Brake Booster"
          src="/assets/audio/14-cara-kerja-brake-booster.mp3"
        />
      </div>
    </PageShell>
  );
}

/* PAGE 08: 1.5B MASTER CYLINDER & RESERVOIR DETAIL */
export function MasterCylinderRightPage() {
  return (
    <PageShell side="right" backdrop="booster" chapter="BAB I · KOMPONEN PENGGERAK" folio="HAL. 10" footerLeft="MASTER CYLINDER · SINGLE VS TANDEM">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.5B · MASTER CYLINDER &amp; RESERVOIR
            </span>
            <h2 className="mt-1 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
              Jenis &amp; Aliran Fluida Master Cylinder
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl p-2.5 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image24.png"
                alt="Single vs Tandem Master Cylinder"
                title="Perbandingan Single vs Tandem Master Cylinder"
                caption="Single hanya 1 sirkuit, sedangkan Tandem memakai 2 piston dan 2 sirkuit independen demi keamanan ganda."
                className="diagram-img w-full h-32 sm:h-[138px] object-contain"
              />
              <div className="font-heading text-[13.5px] font-extrabold text-emerald-950 mt-1.5">Single vs Tandem Master</div>
              <p className="text-xs text-emerald-900/80 leading-snug mt-0.5">
                Tipe <strong>Single</strong> pakai 1 piston; bila bocor rem gagal total. Tipe <strong>Tandem</strong> punya 2 sirkuit terpisah agar satu jalur tetap bekerja.
              </p>
            </div>
            <div className="rounded-xl p-2.5 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image34.png"
                alt="Aliran Minyak Master Silinder"
                title="Cara Kerja Aliran Minyak di Master Silinder"
                caption="Push rod mendorong piston menutup lubang reservoir, memampatkan minyak rem ke seluruh saluran hidraulik."
                className="w-full h-32 sm:h-[138px] object-contain"
              />
              <div className="font-heading text-[13.5px] font-extrabold text-emerald-950 mt-1.5">Aliran Minyak di Silinder</div>
              <p className="text-xs text-emerald-900/80 leading-snug mt-0.5">
                Piston maju menutup saluran kompensasi reservoir lalu mendorong fluida bertekanan menuju pipa &amp; kaliper.
              </p>
            </div>
          </div>

          <div className="rounded-xl p-3 bg-emerald-50/85 border border-emerald-200 text-[12.5px] sm:text-[13px] leading-snug space-y-1 text-emerald-950/90">
            <div className="font-heading font-extrabold text-emerald-950">Peran Reservoir &amp; Langkah Master Cylinder</div>
            <div>• <strong>Reservoir:</strong> Menampung cadangan minyak rem agar volume sirkuit selalu penuh meski kampas mulai menipis.</div>
            <div>• <strong>Urutan Aliran:</strong> 1) Pedal ditekan → 2) Lubang reservoir tertutup &amp; tekanan terbentuk → 3) Minyak mengalir → 4) Piston kaliper/roda bergerak.</div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.5B: Jenis & Aliran Master Silinder"
          tracks={[
            { label: 'Jenis Master Silinder', src: '/assets/audio/15-jenis-jenis-master-silinder.mp3' },
            { label: 'Cara Kerja Aliran', src: '/assets/audio/16-cara-kerja-master-silinder.mp3' },
          ]}
        />
      </div>
    </PageShell>
  );
}

/* HELPER FOR RIG EXPLANATION LEFT PAGE */
function PartDetailCard({ rigKind, partId }: { rigKind: RigKind; partId: string }) {
  const part = RIG_PARTS[rigKind].find((p) => p.id === partId) ?? RIG_PARTS[rigKind][0]!;
  return (
    <div className="rounded-xl p-3 bg-white border-2 border-emerald-500/30 shadow-xs">
      <ZoomableImage
        src={part.image}
        alt={part.name}
        title={`${part.code} · ${part.name}`}
        caption={`${part.spec} — ${part.summary}`}
        wrapperClassName="w-full rounded-lg bg-emerald-50/55 border border-emerald-100 p-1.5 flex items-center justify-center"
        className="diagram-img w-full h-24 sm:h-[112px] object-contain rounded"
      />
      <div className="mt-2 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-xs font-bold text-emerald-700">{part.code} · FOKUS TERPILIH</span>
          <span className="text-xs font-mono-tech text-teal-700 truncate">{part.spec}</span>
        </div>
        <h3 className="text-[17px] sm:text-[18px] font-extrabold text-emerald-950 leading-snug mt-0.5">{part.name}</h3>
        <p className="mt-1 text-[13.5px] sm:text-[14px] leading-relaxed text-emerald-950/85">{part.summary}</p>
      </div>
    </div>
  );
}

/* PAGE 09-10: SPREAD SISTEM UMUM & SALURAN HIDRAULIK */
export function GeneralRigLeftPage({ selectedPart }: { selectedPart: string }) {
  return (
    <PageShell side="left" backdrop="rig-left" chapter="BAB I · SISTEM UMUM" folio="HAL. 11" footerLeft="6 KOMPONEN UTAMA HIDRAULIK">
      <div className="space-y-2.5">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            1.5C · KOMPONEN UMUM &amp; SALURAN
          </span>
          <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">Jalur Penyaluran Tekanan Rem</h2>
          <p className="text-[13px] sm:text-[13.5px] text-emerald-900/80 mt-0.5 leading-snug">
            Rangkaian penguat dan penyalur tekanan hidraulik dari pedal menuju kaliper atau wheel cylinder roda.
          </p>
        </div>

        <PartDetailCard rigKind="general" partId={selectedPart} />

        <div className="rounded-xl p-3 bg-emerald-50/80 border border-emerald-200 text-[12.5px] sm:text-[13.5px] leading-snug space-y-1">
          <div className="font-heading text-[14.5px] font-extrabold text-emerald-950">Pipa Kaku vs Selang Fleksibel &amp; Perawatannya</div>
          <div>
            <strong>• Pipa Rem (Logam):</strong> Dipasang tetap di sasis; tahan tekanan tinggi, wajib dicek dari korosi pemicu bocor.
          </div>
          <div>
            <strong>• Selang Fleksibel (Karet Bertulang):</strong> Mengikuti gerak suspensi/setir; selang retak atau menggelembung melemahkan tekanan rem.
          </div>
        </div>
      </div>
    </PageShell>
  );
}

/* PAGE 11: 1.5D ANATOMI LENGKAP REM CAKRAM */
export function DiscAnatomyLeftPage() {
  return (
    <PageShell side="left" backdrop="theory" chapter="BAB I · KOMPONEN REM CAKRAM" folio="HAL. 13" footerLeft="7 KOMPONEN KHUSUS DISC BRAKE">
      <div className="min-h-full flex flex-col justify-between gap-2">
        <div className="space-y-2">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.5D · ANATOMI REM CAKRAM
            </span>
            <h2 className="mt-1 text-[21px] sm:text-[22px] font-extrabold text-emerald-950 leading-tight">
              Komponen Khusus Rem Cakram
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image35.png"
                alt="Anatomi Berlabel Sistem Rem Cakram"
                title="Anatomi Berlabel Rem Cakram"
                caption="Pemetaan Bleeder Valve, Caliper, Hardware, Brake Pad, Guide Pin/Sleeve, Bracket, dan Brake Rotor."
                className="diagram-img w-full h-32 sm:h-36 object-contain"
              />
              <div className="font-heading text-xs font-bold text-emerald-950 mt-1">Peta Anatomi Berlabel</div>
            </div>
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image16.png"
                alt="Foto Unit Kaliper Rem Aktual"
                title="Foto Kaliper Rem Terpasang pada Hub"
                caption="Unit kaliper menjepit piringan rotor di rakitan roda kendaraan ringan."
                className="w-full h-32 sm:h-36 object-contain"
              />
              <div className="font-heading text-xs font-bold text-emerald-950 mt-1">Foto Kaliper &amp; Cakram</div>
            </div>
          </div>

          <div className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200/85 text-[12px] sm:text-[12.5px] leading-snug space-y-1 text-emerald-950/90">
            <div><strong className="font-heading text-emerald-900">1. Bleeder Valve:</strong> Mengeluarkan udara terperangkap saat <em>bleeding</em> agar pedal tidak terasa empuk (<em>spongy</em>).</div>
            <div><strong className="font-heading text-emerald-900">2. Brake Caliper &amp; Hardware:</strong> Menekan kampas ke cakram; klip/pegas <em>hardware</em> menjaga posisi kampas stabil.</div>
            <div><strong className="font-heading text-emerald-900">3. Guide Bolt / Pin &amp; Sleeve:</strong> Memandu gerak <em>floating caliper</em>; wajib dilumasi agar kampas aus merata &amp; bebas seret.</div>
            <div><strong className="font-heading text-emerald-900">4. Brake Pad, Bracket &amp; Rotor:</strong> Bidang gesek utama, rangka penopang presisi, dan piringan berputar pelepas panas.</div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.5C: Komponen Khusus Rem Cakram"
          src="/assets/audio/09-komponen-rem-cakram.mp3"
        />
      </div>
    </PageShell>
  );
}

/* PAGE 12: 1.5E ANATOMI LENGKAP REM TROMOL */
export function DrumAnatomyRightPage() {
  return (
    <PageShell side="right" backdrop="booster" chapter="BAB I · KOMPONEN REM TROMOL" folio="HAL. 14" footerLeft="8 KOMPONEN KHUSUS DRUM BRAKE">
      <div className="min-h-full flex flex-col justify-between gap-2">
        <div className="space-y-2">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              1.5E · ANATOMI REM TROMOL
            </span>
            <h2 className="mt-1 text-[21px] sm:text-[22px] font-extrabold text-emerald-950 leading-tight">
              Komponen Khusus Rem Tromol
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image17.png"
                alt="Anatomi Berlabel Rem Tromol"
                title="Konstruksi Rem Tromol Berlabel Lengkap"
                caption="Brake lining, shoe returning springs, wheel cylinder, bleed nipple, adjuster, hold-down springs & pin."
                className="w-full h-32 sm:h-36 object-contain"
              />
              <div className="font-heading text-xs font-bold text-emerald-950 mt-1">Diagram Konstruksi Tromol</div>
            </div>
            <div className="rounded-xl p-2 bg-white border border-emerald-200">
              <ZoomableImage
                src="/assets/docx/image22.png"
                alt="Foto Rakitan Rem Tromol Terbuka"
                title="Foto Susunan Nyata Komponen Rem Tromol"
                caption="Susunan sepatu rem, pegas balik, penahan, dan adjuster pada roda belakang saat tromol dibuka."
                className="w-full h-32 sm:h-36 object-contain"
              />
              <div className="font-heading text-xs font-bold text-emerald-950 mt-1">Foto Susunan Aktual</div>
            </div>
          </div>

          <div className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200/85 text-[12px] sm:text-[12.5px] leading-snug space-y-1 text-emerald-950/90">
            <div><strong className="font-heading text-emerald-900">1. Brake Drum, Lining &amp; Shoe:</strong> Silinder tromol sebagai bidang gesek kampas yang melekat di atas pelat sepatu rem.</div>
            <div><strong className="font-heading text-emerald-900">2. Return &amp; Hold-down Springs/Pin:</strong> Menarik sepatu balik saat pedal dilepas serta menahan sepatu rapat ke <em>backing plate</em>.</div>
            <div><strong className="font-heading text-emerald-900">3. Wheel Cylinder &amp; Bleed Nipple:</strong> Mengubah tekanan fluida menjadi dorongan piston plus nipel buang udara terperangkap.</div>
            <div><strong className="font-heading text-emerald-900">4. Shoe Adjustment:</strong> Menyetel celah kampas dengan tromol agar respons pengereman tetap optimal.</div>
          </div>
        </div>

        <AudioPill
          title="Audio 1.5D: Komponen Khusus Rem Tromol"
          src="/assets/audio/13-komponen-rem-tromol.mp3"
        />
      </div>
    </PageShell>
  );
}

/* PAGE 13-14: SPREAD SIMULASI REM CAKRAM (DISC BRAKE) */
export function DiscRigLeftPage({
  selectedPart,
  discVariant,
  setDiscVariant,
  caliperVariant,
  setCaliperVariant,
}: {
  selectedPart: string;
  discVariant: DiscRotorVariant;
  setDiscVariant: (v: DiscRotorVariant) => void;
  caliperVariant: CaliperVariant;
  setCaliperVariant: (v: CaliperVariant) => void;
}) {
  return (
    <PageShell side="left" backdrop="rig-left" chapter="BAB I · SIMULASI REM CAKRAM" folio="HAL. 15" footerLeft="DISC BRAKE & 4 JENIS PIRINGAN">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[22px] font-extrabold text-emerald-950 leading-tight">Rem Cakram (Disc Brake)</h2>
            <span className="font-mono-tech text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0">
              7 PART
            </span>
          </div>

          <PartDetailCard rigKind="disc" partId={selectedPart} />

          <div className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200" {...noFlip}>
            <div className="font-heading text-[13px] sm:text-[13.5px] font-extrabold text-emerald-950 mb-1.5">
              Jenis Piringan Cakram (Rotor)
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(Object.keys(DISC_ROTORS) as DiscRotorVariant[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDiscVariant(k);
                  }}
                  className="font-heading py-1 px-1 rounded text-xs font-bold cursor-pointer"
                  style={{
                    background: discVariant === k ? 'linear-gradient(135deg,#0d9488,#10b981)' : '#f0fdf4',
                    color: discVariant === k ? '#ffffff' : '#065f46',
                    border: '1px solid rgba(16,185,129,0.28)',
                  }}
                >
                  {DISC_ROTORS[k].label.split(' ')[0]}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[12.5px] sm:text-[13px] text-emerald-900/85 leading-snug">{DISC_ROTORS[discVariant].desc}</p>
          </div>

          <div className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200" {...noFlip}>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-heading text-[13px] sm:text-[13.5px] font-extrabold text-emerald-950">Tipe Kaliper:</span>
              <div className="flex gap-1.5">
                {(['floating', 'fixed'] as CaliperVariant[]).map((cv) => (
                  <button
                    key={cv}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCaliperVariant(cv);
                    }}
                    className="font-heading px-2.5 py-0.5 rounded text-xs font-bold cursor-pointer"
                    style={{
                      background: caliperVariant === cv ? '#059669' : '#f0fdf4',
                      color: caliperVariant === cv ? '#ffffff' : '#065f46',
                    }}
                  >
                    {CALIPER_TYPES[cv].label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[12.5px] sm:text-[13px] text-emerald-900/85 leading-snug">{CALIPER_TYPES[caliperVariant].desc}</p>
          </div>
        </div>

        <AudioPill
          title="Audio: Jenis-Jenis Piringan Cakram"
          src="/assets/audio/08-jenis-jenis-piringan-cakram.mp3"
        />
      </div>
    </PageShell>
  );
}

/* PAGE 15-16: SPREAD SIMULASI REM TROMOL (DRUM BRAKE) */
export function DrumRigLeftPage({
  selectedPart,
  drumVariant,
  setDrumVariant,
}: {
  selectedPart: string;
  drumVariant: DrumTypeVariant;
  setDrumVariant: (v: DrumTypeVariant) => void;
}) {
  return (
    <PageShell side="left" backdrop="rig-left" chapter="BAB I · SIMULASI REM TROMOL" folio="HAL. 17" footerLeft="DRUM BRAKE & 5 KONSTRUKSI">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[22px] font-extrabold text-emerald-950 leading-tight">Rem Tromol (Drum Brake)</h2>
            <span className="font-mono-tech text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0">
              8 PART
            </span>
          </div>

          <PartDetailCard rigKind="drum" partId={selectedPart} />

          <div className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200" {...noFlip}>
            <div className="font-heading text-[13px] sm:text-[13.5px] font-extrabold text-emerald-950 mb-1.5">5 Tipe Konstruksi Rem Tromol</div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(DRUM_TYPES) as DrumTypeVariant[]).map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDrumVariant(dt);
                  }}
                  className="font-heading px-2.5 py-0.5 rounded text-xs font-bold cursor-pointer"
                  style={{
                    background: drumVariant === dt ? 'linear-gradient(135deg,#0d9488,#10b981)' : '#f0fdf4',
                    color: drumVariant === dt ? '#ffffff' : '#065f46',
                    border: '1px solid rgba(16,185,129,0.28)',
                  }}
                >
                  {DRUM_TYPES[dt].short}
                </button>
              ))}
            </div>
            <div className="font-heading mt-1.5 text-[13px] font-bold text-emerald-900">{DRUM_TYPES[drumVariant].label}</div>
            <p className="text-[12.5px] sm:text-[13px] text-emerald-900/85 mt-0.5 leading-snug">{DRUM_TYPES[drumVariant].desc}</p>
          </div>

          <div className="rounded-xl p-2.5 sm:p-3 bg-emerald-50/80 border border-emerald-200 text-[12.5px] sm:text-[13px] leading-snug space-y-1">
            <div className="font-heading font-extrabold text-emerald-950">Alur Kerja Rem Tromol (5 Langkah)</div>
            <div>1. Pedal ditekan → master cylinder bangun tekanan hidraulik.</div>
            <div>2. Tekanan mendorong piston wheel cylinder keluar.</div>
            <div>3. Sepatu rem mengembang menekan dinding dalam tromol.</div>
            <div>4. Gaya gesek memperlambat dan menghentikan putaran roda.</div>
            <div>5. Pedal dilepas → pegas pengembali menarik sepatu kembali.</div>
          </div>
        </div>

        <AudioPill
          title="Audio: Mekanisme & Konstruksi Rem Tromol"
          tracks={[
            { label: 'Alur Kerja Tromol', src: '/assets/audio/11-cara-kerja-rem-tromol.mp3' },
            { label: '5 Jenis Konstruksi', src: '/assets/audio/12-jenis-jenis-rem-tromol.mp3' },
          ]}
        />
      </div>
    </PageShell>
  );
}

/* SHARED RIGHT PAGE FOR RIG 1, 2, 3 */
export function RigShowcaseRightPage({
  folio,
  chapter,
  title,
  footerLeft = 'PRINSIP KERJA & ANATOMI SISTEM',
  stageProps,
}: {
  folio: string;
  chapter: string;
  title: string;
  footerLeft?: string;
  stageProps: React.ComponentProps<typeof MasterRigStage>;
}) {
  return (
    <PageShell side="right" backdrop="rig-right" chapter={chapter} folio={folio} footerLeft={footerLeft}>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] sm:text-[19px] font-extrabold text-emerald-950 leading-tight">{title}</h2>
          <span className="font-mono-tech text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white bg-brand-gradient shrink-0">
            ANATOMI KERJA
          </span>
        </div>
        <MasterRigStage {...stageProps} />
      </div>
    </PageShell>
  );
}

/* PAGE 17: BAB II PENGANTAR (2.1 PENGERTIAN & 2.2 TAHAPAN TROUBLESHOOTING) */
export function TroubleshootingIntroLeftPage() {
  const stepDetails = [
    { no: '01', name: 'Identifikasi Gejala', note: 'Amati keluhan pengendara seperti pedal empuk, roda berat, atau jarak henti panjang.' },
    { no: '02', name: 'Kemungkinan Penyebab', note: 'Petakan komponen paling mungkin sesuai gejala (kaliper, panas, atau fluida).' },
    { no: '03', name: 'Pemeriksaan Komponen', note: 'Lakukan cek fisik berurutan memakai dongkrak, alat ukur panas, & inspeksi saluran.' },
    { no: '04', name: 'Analisis Hasil Pemeriksaan', note: 'Cocokkan temuan nyata dengan fungsi komponen guna mengeliminasi penyebab lain.' },
    { no: '05', name: 'Penentuan Diagnosis', note: 'Tetapkan akar kerusakan secara pasti sebelum membongkar komponen lebih jauh.' },
    { no: '06', name: 'Perbaikan & Uji Ulang', note: 'Bersihkan, ganti part atau bleeding, lalu uji jalan untuk memverifikasi keamanan.' },
  ];

  return (
    <PageShell side="left" backdrop="troubleshoot-left" chapter="BAB II · KONSEP TROUBLESHOOTING" folio="HAL. 19" footerLeft="2.1 PENGERTIAN & 2.2 TAHAPAN">
      <div className="min-h-full flex flex-col justify-between gap-2.5">
        <div className="space-y-2.5">
          <div>
            <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
              2.1 – 2.2 · METODOLOGI DIAGNOSIS
            </span>
            <h2 className="mt-1 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
              Pengertian &amp; 6 Tahap Troubleshooting
            </h2>
          </div>

          <div className="rounded-xl p-3 bg-white border border-emerald-200/90 text-[12.5px] sm:text-[13.5px] text-emerald-950/85 leading-relaxed">
            <strong className="font-heading text-emerald-900">2.1 Pengertian:</strong> Menurut Pratama &amp; Firmansyah (2023), troubleshooting adalah alur pencarian akar masalah secara sistematis untuk mengeliminasi kemungkinan penyebab dan mendapatkan solusi. Pada sistem rem yang vital bagi keselamatan kendaraan (Saputra, 2024), diagnosis wajib mengaitkan gejala dengan hasil pemeriksaan komponen fisik.
          </div>

          <div className="grid grid-cols-2 gap-2">
            {stepDetails.map((st) => (
              <div key={st.no} className="rounded-xl p-2.5 bg-white border border-emerald-200/80">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-tech text-xs font-bold text-emerald-700">{st.no}.</span>
                  <div className="font-heading text-[13px] font-extrabold text-emerald-950 leading-snug">{st.name}</div>
                </div>
                <p className="mt-1 text-xs text-emerald-900/80 leading-snug">{st.note}</p>
              </div>
            ))}
          </div>
        </div>

        <AudioPill
          title="Audio 2.1–2.2: Pengertian & Tahapan Troubleshooting"
          tracks={[
            { label: 'Pengertian', src: '/assets/audio/17-pengertian-troubleshooting.mp3' },
            { label: '6 Tahapan', src: '/assets/audio/18-tahapan-troubleshooting.mp3' },
          ]}
        />
      </div>
    </PageShell>
  );
}

/* PAGE 18: PETA PERBANDINGAN 3 KASUS GANGGUAN SISTEM PENGEREMAN */
export function TroubleshootingMapRightPage({ onJump }: { onJump: (pageIndex: number) => void }) {
  const cases = [
    {
      code: 'KASUS 01 · HAL. 21–22',
      title: 'Rem Seret (Brake Drag)',
      symptom: 'Roda berat diputar setelah pedal dilepas; mobil terasa tertahan.',
      keyCheck: 'Cek putar roda bebas, retraksi piston kaliper, seal, & kelancaran guide pin.',
      page: 21,
    },
    {
      code: 'KASUS 02 · HAL. 23–24',
      title: 'Penurunan Daya (Brake Fade)',
      symptom: 'Rem melemah setelah dipakai berulang; pulih lagi saat komponen dingin.',
      keyCheck: 'Ukur temperatur pakai infrared thermometer & periksa kelayakan kampas/cakram.',
      page: 23,
    },
    {
      code: 'KASUS 03 · HAL. 25–26',
      title: 'Gangguan Hidraulik / Kurang Pakem',
      symptom: 'Pedal terasa lunak (spongy) atau terlalu dalam; jarak henti memanjang.',
      keyCheck: 'Cek level reservoir, rembesan pipa/selang, udara saluran (bleeding), & kampas.',
      page: 25,
    },
  ];

  return (
    <PageShell side="right" backdrop="troubleshoot-right" chapter="BAB II · RUANG LINGKUP KASUS" folio="HAL. 20" footerLeft="PETA FOKUS 3 GANGGUAN UTAMA">
      <div className="space-y-3" {...noFlip}>
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            RUANG LINGKUP MODUL BAB II
          </span>
          <h2 className="mt-1.5 text-[22px] sm:text-[23px] font-extrabold text-emerald-950 leading-tight">
            Peta 3 Kasus Troubleshooting Rem
          </h2>
          <p className="text-[13px] sm:text-[13.5px] text-emerald-900/80 mt-0.5 leading-snug">
            Ketiga konteks gangguan berikut melatih siswa memetakan gejala ke pemeriksaan komponen serta menentukan tindakan bengkel yang tepat.
          </p>
        </div>

        <div className="space-y-2.5">
          {cases.map((c) => (
            <div key={c.code} className="rounded-xl p-3 sm:p-3.5 bg-white border border-emerald-200 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-xs font-bold text-emerald-700">{c.code}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJump(c.page);
                  }}
                  className="font-heading px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Buka Kasus →
                </button>
              </div>
              <h3 className="text-[17px] font-extrabold text-emerald-950 leading-snug">{c.title}</h3>
              <div className="text-[12.5px] sm:text-[13px] text-emerald-950/85 leading-snug">
                <strong className="font-heading text-orange-700">Gejala:</strong> {c.symptom}
              </div>
              <div className="text-[12.5px] sm:text-[13px] text-emerald-950/85 leading-snug">
                <strong className="font-heading text-emerald-800">Fokus Pemeriksaan:</strong> {c.keyCheck}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

/* CASE SPREADS (PAGES 21-26): BRAKE DRAG, BRAKE FADE, GANGGUAN HIDRAULIK */
export function CaseLeftPage({
  folio,
  caseBadge,
  title,
  symptoms,
  causes,
  checks,
  analysisRows,
  diagnosis,
  fix,
}: {
  folio: string;
  caseBadge: string;
  title: string;
  symptoms: string[];
  causes: string[];
  checks: string[];
  analysisRows: [string, string][];
  diagnosis: string;
  fix: string;
}) {
  return (
    <PageShell side="left" backdrop="troubleshoot-left" chapter="BAB II · STUDI KASUS" folio={folio} footerLeft="GEJALA · PEMERIKSAAN · ANALISIS · PERBAIKAN">
      <div className="space-y-1.5">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            {caseBadge}
          </span>
          <h2 className="mt-0.5 text-[20px] sm:text-[21px] font-extrabold text-emerald-950 leading-tight">{title}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] sm:text-xs leading-snug">
          <div className="rounded-xl p-2 bg-white border border-emerald-200">
            <div className="font-heading text-[12.5px] font-extrabold text-emerald-800">Gejala Utama</div>
            <ul className="mt-0.5 space-y-0.5 text-emerald-950/85">
              {symptoms.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl p-2 bg-white border border-emerald-200">
            <div className="font-heading text-[12.5px] font-extrabold text-orange-700">Kemungkinan Penyebab</div>
            <ul className="mt-0.5 space-y-0.5 text-emerald-950/85">
              {causes.map((c, i) => (
                <li key={i}>• {c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl p-2 bg-emerald-50/80 border border-emerald-200">
          <div className="font-heading text-[11.5px] font-extrabold text-emerald-900 uppercase mb-0.5">Langkah Pemeriksaan Komponen</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-2.5 gap-y-0.5 text-[11px] sm:text-[11.5px] text-emerald-950/90 leading-snug">
            {checks.map((ck, idx) => (
              <div key={idx}>
                <span className="font-mono-tech font-bold text-emerald-700">{idx + 1}.</span> {ck}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-emerald-200 bg-white">
          <table className="w-full text-left text-[11px] sm:text-[11.5px] leading-tight border-collapse">
            <thead>
              <tr className="bg-emerald-600 text-white">
                <th className="px-2 py-1 font-bold w-5/12">Hasil Pemeriksaan</th>
                <th className="px-2 py-1 font-bold">Analisis Teknis</th>
              </tr>
            </thead>
            <tbody>
              {analysisRows.map(([check, res], idx) => (
                <tr key={idx} className="border-t border-emerald-100">
                  <td className="px-2 py-1 font-semibold text-emerald-950 align-top">{check}</td>
                  <td className="px-2 py-1 text-emerald-900/85 align-top">{res}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl p-2 bg-emerald-50/90 border border-emerald-300 text-[11.5px] sm:text-xs leading-snug space-y-0.5">
          <div><strong className="font-heading text-emerald-900">Diagnosis:</strong> {diagnosis}</div>
          <div><strong className="font-heading text-teal-800">Perbaikan:</strong> {fix}</div>
        </div>
      </div>
    </PageShell>
  );
}

export function CaseRightPage({
  folio,
  caseKind,
  videoCode,
  videoTitle,
  videoUrl,
  videoCheckpoints,
  stageProps,
}: {
  folio: string;
  caseKind: 'drag' | 'fade' | 'hydraulic';
  videoCode: string;
  videoTitle: string;
  videoUrl?: string;
  videoCheckpoints: string[];
  stageProps: React.ComponentProps<typeof MasterRigStage>;
}) {
  return (
    <PageShell side="right" backdrop="troubleshoot-right" chapter="SIMULASI, VIDEO & SOAL KASUS" folio={folio} footerLeft="VIDEO · SIMULASI 3D · BACA & ANALISIS">
      <div className="space-y-2">
        <VideoSlotCard
          code={videoCode}
          title={videoTitle}
          durationHint="Animasi MP4"
          defaultUrl={videoUrl}
          checkpoints={videoCheckpoints}
        />
        <MasterRigStage {...stageProps} compact />
        <CaseAnalysisQuiz caseKind={caseKind} />
      </div>
    </PageShell>
  );
}

/* PAGE 27: RANGKUMAN PENUTUP MODUL */
export function SummaryGameLeftPage() {
  return (
    <PageShell side="left" backdrop="summary" chapter="BAB III · PENUTUP" folio="HAL. 27" footerLeft="RANGKUMAN MATERI SISTEM PENGEREMAN">
      <div className="space-y-3">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            3.1 · RANGKUMAN MODUL
          </span>
          <h2 className="mt-1.5 text-[22px] sm:text-[24px] font-extrabold text-emerald-950 leading-tight">
            Rangkuman Troubleshooting Pengereman
          </h2>
        </div>

        <div className="rounded-xl p-3.5 sm:p-4 bg-white border border-emerald-200 text-[13px] sm:text-[13.5px] leading-relaxed space-y-2.5 text-emerald-950/90">
          <p>
            <strong className="font-heading text-emerald-900">1. Prinsip Kerja Sistem Rem:</strong> Sistem pengereman berfungsi memperlambat dan menghentikan kendaraan dengan aman dengan mengubah energi gerak menjadi energi panas melalui gaya gesek pada <strong>rem cakram</strong> (kampas menjepit cakram lewat kerja kaliper) dan <strong>rem tromol</strong> (sepatu rem menekan dinding dalam tromol). Keduanya bekerja memanfaatkan tekanan hidraulik dari <em>master cylinder</em> yang diteruskan menuju komponen rem roda.
          </p>
          <p>
            <strong className="font-heading text-emerald-900">2. Alur Diagnosis Sistematis:</strong> Troubleshooting merupakan proses mencari akar gangguan berdasarkan gejala dan hasil pemeriksaan secara bertahap: identifikasi gejala, menentukan kemungkinan penyebab, pemeriksaan komponen, analisis hasil pemeriksaan, penentuan diagnosis, serta tindakan perbaikan dan uji ulang.
          </p>
        </div>

        <div className="rounded-xl p-3 sm:p-3.5 bg-emerald-50/85 border border-emerald-200 space-y-2">
          <div className="font-heading text-[13.5px] font-extrabold text-emerald-950">
            Ringkasan 3 Fokus Gangguan Sistem Pengereman
          </div>
          <div className="space-y-1.5 text-[12px] sm:text-[12.5px] leading-snug text-emerald-950/90">
            <div className="rounded-lg bg-white p-2 border border-emerald-100">
              <strong className="font-heading text-emerald-800">• Kasus 1 (Brake Drag / Rem Seret):</strong> Kampas tetap menyentuh cakram akibat piston gagal <em>retract</em>, seal terhambat, atau <em>guide pin</em> macet. Penanganan: bersihkan/ganti seal aus &amp; lumasi <em>guide pin</em>.
            </div>
            <div className="rounded-lg bg-white p-2 border border-emerald-100">
              <strong className="font-heading text-orange-700">• Kasus 2 (Brake Fade):</strong> Daya rem turun setelah pengereman berulang akibat temperatur berlebih menurunkan koefisien gesek kampas. Penanganan: dinginkan rem &amp; periksa kelayakan kampas/cakram.
            </div>
            <div className="rounded-lg bg-white p-2 border border-emerald-100">
              <strong className="font-heading text-teal-800">• Kasus 3 (Gangguan Hidraulik / Kurang Pakem):</strong> Pedal terasa lunak/dalam atau jarak henti memanjang akibat udara di saluran, kebocoran, atau kampas aus. Penanganan: perbaiki bocor, ganti komponen aus, dan lakukan <em>bleeding</em>.
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

/* PAGE 28: DAFTAR PUSTAKA (LINK DOI AKTIF) */
export function BibliographyRightPage() {
  return (
    <PageShell side="right" backdrop="bibliography" chapter="REFERENSI ILMIAH" folio="HAL. 28" footerLeft="DAFTAR PUSTAKA MODUL">
      <div className="space-y-2.5">
        <div>
          <h2 className="text-[22px] sm:text-[24px] font-extrabold text-emerald-950 leading-tight">Daftar Pustaka</h2>
          <p className="text-[12px] text-emerald-900/75 mt-0.5 leading-snug">
            Klik tautan DOI / jurnal pada setiap rujukan untuk membuka sumber referensi resmi.
          </p>
        </div>

        <div className="space-y-2" {...noFlip}>
          {BIBLIOGRAPHY.map((ref, idx) => (
            <div key={idx} className="rounded-lg p-2.5 sm:p-3 bg-white border border-emerald-100 text-[12px] sm:text-[12.5px] leading-snug text-emerald-950/90 flex gap-2.5">
              <span className="font-mono-tech font-bold text-emerald-600 shrink-0">0{idx + 1}.</span>
              <div className="space-y-1 min-w-0">
                <div>{ref.text}</div>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="font-mono-tech inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors"
                >
                  <span>↗ {ref.linkLabel}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

/* PAGE 29: SAMPUL BELAKANG (KOSONG BERSIH) */
export function BackCoverPage() {
  return (
    <div className="flip-page-item book-cover-front" data-density="hard">
      <BookPlane>
        <div className="book-cover-edges" aria-hidden="true" />
        <PageBackdrop variant="cover-back" />
      </BookPlane>
    </div>
  );
}
