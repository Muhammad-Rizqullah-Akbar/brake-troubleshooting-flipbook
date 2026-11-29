import * as React from 'react';
import { MasterRigStage } from '../brake/MasterRigStage';
import { AudioPill } from '../components/AudioPill';
import { CaseAnalysisQuiz } from '../components/CaseAnalysisQuiz';
import { VideoSlotCard } from '../components/VideoSlotCard';
import { PageShell, noFlip } from './BookPages';

export interface CaseContentData {
  caseBadge: string;
  title: string;
  audioTitle: string;
  audioScript: string;
  symptoms: string[];
  causes: string[];
  checks: string[];
  analysisRows: [string, string][];
  diagnosis: string;
  fix: string;
  videoCode: string;
  videoTitle: string;
  videoUrl?: string;
  videoCheckpoints: string[];
}

export function MobileUnifiedGeneralPage({
  stageProps,
}: {
  stageProps: React.ComponentProps<typeof MasterRigStage>;
}) {
  return (
    <PageShell
      side="right"
      backdrop="rig-right"
      chapter="BAB I · SISTEM UMUM PENGEREMAN"
      folio="HAL. 09–10"
      footerLeft="6 KOMPONEN UTAMA HIDRAULIK"
    >
      <div className="space-y-3">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            1.5C · KOMPONEN UMUM &amp; SALURAN
          </span>
          <h2 className="mt-1.5 text-[21px] font-extrabold text-emerald-950 leading-tight">
            Jalur Penyaluran Tekanan Rem
          </h2>
          <p className="text-[13px] text-emerald-900/80 mt-0.5 leading-snug">
            Rangkaian penguat dan penyalur tekanan hidraulik dari pedal menuju kaliper atau wheel cylinder roda.
          </p>
        </div>

        <MasterRigStage {...stageProps} />

        <div className="rounded-xl p-3 bg-emerald-50/85 border border-emerald-200 text-[12.5px] leading-snug space-y-1.5">
          <div className="font-heading text-[14px] font-extrabold text-emerald-950">
            Pipa Kaku vs Selang Fleksibel &amp; Perawatannya
          </div>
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

export function MobileUnifiedDiscPage({
  stageProps,
}: {
  stageProps: React.ComponentProps<typeof MasterRigStage>;
}) {
  return (
    <PageShell
      side="right"
      backdrop="rig-right"
      chapter="BAB I · SIMULASI REM CAKRAM"
      folio="HAL. 13–14"
      footerLeft="DISC BRAKE & 4 JENIS PIRINGAN"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[20px] font-extrabold text-emerald-950 leading-tight">Rem Cakram (Disc Brake)</h2>
            <p className="text-[12.5px] text-emerald-900/75 leading-snug">
              Mekanisme kaliper, 4 varian piringan, dan simulasi gaya jepit kampas.
            </p>
          </div>
          <span className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0">
            7 PART
          </span>
        </div>

        <MasterRigStage {...stageProps} />

        <AudioPill
          title="Audio: Jenis-Jenis Piringan Cakram"
          src="/assets/audio/08-jenis-jenis-piringan-cakram.mp3"
        />
      </div>
    </PageShell>
  );
}

export function MobileUnifiedDrumPage({
  stageProps,
}: {
  stageProps: React.ComponentProps<typeof MasterRigStage>;
}) {
  return (
    <PageShell
      side="right"
      backdrop="rig-right"
      chapter="BAB I · SIMULASI REM TROMOL"
      folio="HAL. 15–16"
      footerLeft="DRUM BRAKE & 5 KONSTRUKSI"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[20px] font-extrabold text-emerald-950 leading-tight">Rem Tromol (Drum Brake)</h2>
            <p className="text-[12.5px] text-emerald-900/75 leading-snug">
              Cutaway tromol, wheel cylinder, dan 5 tipe konstruksi sepatu rem.
            </p>
          </div>
          <span className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0">
            8 PART
          </span>
        </div>

        <MasterRigStage {...stageProps} />

        <div className="rounded-xl p-3 bg-emerald-50/85 border border-emerald-200 text-[12.5px] leading-snug space-y-1">
          <div className="font-heading text-[13.5px] font-extrabold text-emerald-950">
            Alur Kerja Rem Tromol (5 Langkah)
          </div>
          <div>1. Pedal ditekan → master cylinder bangun tekanan hidraulik.</div>
          <div>2. Tekanan mendorong piston wheel cylinder keluar.</div>
          <div>3. Sepatu rem mengembang menekan dinding dalam tromol.</div>
          <div>4. Gaya gesek memperlambat dan menghentikan putaran roda.</div>
          <div>5. Pedal dilepas → pegas pengembali menarik sepatu kembali.</div>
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

export function MobileUnifiedCasePage({
  folio,
  caseKind,
  data,
  stageProps,
  quizAnswers,
  onSelectQuizAnswer,
}: {
  folio: string;
  caseKind: 'drag' | 'fade' | 'hydraulic';
  data: CaseContentData;
  stageProps: React.ComponentProps<typeof MasterRigStage>;
  quizAnswers: Record<string, number>;
  onSelectQuizAnswer: (questionId: string, optionIndex: number) => void;
}) {
  return (
    <PageShell
      side="right"
      backdrop="troubleshoot-left"
      chapter="BAB II · STUDI KASUS"
      folio={folio}
      footerLeft="VIDEO · SIMULASI · SOAL"
    >
      <div className="space-y-2.5">
        <div>
          <span className="font-mono-tech inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-brand-gradient">
            {data.caseBadge}
          </span>
          <h2 className="mt-1 text-[20px] font-extrabold text-emerald-950 leading-tight">{data.title}</h2>
        </div>

        <AudioPill title={data.audioTitle} script={data.audioScript} />

        <div className="grid grid-cols-1 gap-2 text-[12px] leading-snug">
          <div className="rounded-xl p-2.5 bg-white border border-emerald-200">
            <div className="font-heading text-[13px] font-extrabold text-emerald-800">Gejala Utama</div>
            <ul className="mt-1 space-y-0.5 text-emerald-950/85">
              {data.symptoms.map((s, i) => (
                <li key={i}>• {s}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl p-2.5 bg-white border border-emerald-200">
            <div className="font-heading text-[13px] font-extrabold text-orange-700">Kemungkinan Penyebab</div>
            <ul className="mt-1 space-y-0.5 text-emerald-950/85">
              {data.causes.map((c, i) => (
                <li key={i}>• {c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl p-2.5 bg-emerald-50/85 border border-emerald-200">
          <div className="font-heading text-[12px] font-extrabold text-emerald-900 uppercase mb-1">
            Langkah Pemeriksaan Komponen
          </div>
          <div className="space-y-0.5 text-[12px] text-emerald-950/90 leading-snug">
            {data.checks.map((ck, idx) => (
              <div key={idx}>
                <span className="font-mono-tech font-bold text-emerald-700">{idx + 1}.</span> {ck}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-emerald-200 bg-white" {...noFlip}>
          <table className="w-full text-left text-[11.5px] leading-snug border-collapse">
            <thead>
              <tr className="bg-emerald-600 text-white">
                <th className="px-2.5 py-1.5 font-bold w-5/12">Hasil Pemeriksaan</th>
                <th className="px-2.5 py-1.5 font-bold">Analisis Teknis</th>
              </tr>
            </thead>
            <tbody>
              {data.analysisRows.map(([check, res], idx) => (
                <tr key={idx} className="border-t border-emerald-100">
                  <td className="px-2.5 py-1.5 font-semibold text-emerald-950 align-top">{check}</td>
                  <td className="px-2.5 py-1.5 text-emerald-900/85 align-top">{res}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl p-2.5 bg-emerald-50/95 border border-emerald-300 text-[12px] leading-snug space-y-1">
          <div>
            <strong className="font-heading text-emerald-900">Diagnosis:</strong> {data.diagnosis}
          </div>
          <div>
            <strong className="font-heading text-teal-800">Perbaikan:</strong> {data.fix}
          </div>
        </div>

        <VideoSlotCard
          code={data.videoCode}
          title={data.videoTitle}
          durationHint="Animasi MP4"
          defaultUrl={data.videoUrl}
          checkpoints={data.videoCheckpoints}
        />

        <MasterRigStage {...stageProps} compact />

        <CaseAnalysisQuiz caseKind={caseKind} answers={quizAnswers} onSelectAnswer={onSelectQuizAnswer} />
      </div>
    </PageShell>
  );
}
