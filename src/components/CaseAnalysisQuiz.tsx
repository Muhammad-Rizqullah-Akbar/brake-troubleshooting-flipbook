export interface CaseEssaySpec {
  scenario: string;
  promptLead: string;
  questions: [string, string];
}

export const CASE_ESSAYS: Record<'drag' | 'fade' | 'hydraulic', CaseEssaySpec> = {
  drag: {
    scenario:
      'Setelah pedal rem dilepaskan, sebuah roda kendaraan terasa berat ketika diputar. Hasil pemeriksaan menunjukkan bahwa kampas rem masih bersentuhan dengan cakram. Guide pin dapat bergerak dengan lancar, tetapi piston kaliper tidak kembali dengan optimal.',
    promptLead: 'Analisis kasus tersebut dengan menjawab pertanyaan berikut.',
    questions: [
      'Berdasarkan gejala dan hasil pemeriksaan, bagaimana hubungan kondisi piston kaliper dengan kampas rem yang masih bersentuhan dengan cakram?',
      'Berdasarkan hasil analisis tersebut, apa diagnosis gangguan yang terjadi pada sistem pengereman?',
    ],
  },
  fade: {
    scenario:
      'Sebuah kendaraan digunakan untuk melakukan pengereman berulang dalam waktu yang cukup lama. Setelah beberapa kali pengereman, kemampuan kendaraan untuk memperlambat laju menurun. Hasil pemeriksaan menunjukkan temperatur komponen rem meningkat. Setelah kendaraan dibiarkan hingga komponen rem mengalami pendinginan, kemampuan pengereman kembali membaik.',
    promptLead: 'Analisislah kasus tersebut dengan menjawab pertanyaan berikut.',
    questions: [
      'Berdasarkan informasi tersebut, bagaimana hubungan peningkatan temperatur dengan penurunan kemampuan pengereman?',
      'Berdasarkan gejala dan hasil pemeriksaan, gangguan apa yang kemungkinan terjadi pada sistem pengereman?',
    ],
  },
  hydraulic: {
    scenario:
      'Saat pedal rem ditekan, pedal terasa lebih dalam dan pengereman kendaraan kurang maksimal. Hasil menunjukkan terdapat udara pada saluran hidraulik sistem pengereman.',
    promptLead: 'Analisis kasus tersebut dengan menjawab pertanyaan berikut.',
    questions: [
      'Berdasarkan hasil pemeriksaan, bagaimana adanya udara pada saluran hidraulik dapat menyebabkan pedal rem terasa lebih dalam dan pengereman kurang maksimal?',
      'Tindakan perbaikan apa yang sesuai berdasarkan hasil pemeriksaan tersebut?',
    ],
  },
};

export function CaseAnalysisQuiz({
  caseKind,
}: {
  caseKind: 'drag' | 'fade' | 'hydraulic';
}) {
  const spec = CASE_ESSAYS[caseKind];

  return (
    <div className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200/90 space-y-2 shadow-2xs">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="font-mono-tech px-2 py-0.5 rounded-md text-[10.5px] font-bold text-white bg-brand-gradient">
            BACA &amp; ANALISIS
          </span>
          <span className="font-heading text-[13px] font-extrabold text-emerald-950">
            Studi Kasus Essai
          </span>
        </div>
        <span className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
          2 Pertanyaan
        </span>
      </div>

      <div className="rounded-lg p-2 sm:p-2.5 bg-emerald-50/85 border border-emerald-200/80 text-[11.5px] sm:text-[12px] leading-snug text-emerald-950/90">
        <div className="font-heading text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 mb-0.5">
          Perhatikan kasus berikut!
        </div>
        {spec.scenario}
      </div>

      <div className="space-y-1.5">
        <div className="font-heading text-[11.5px] sm:text-[12px] font-bold text-emerald-900">
          {spec.promptLead}
        </div>
        <ol className="space-y-1.5">
          {spec.questions.map((question, idx) => (
            <li
              key={idx}
              className="rounded-lg p-2 bg-emerald-50/35 border border-emerald-200/75 text-[11.5px] sm:text-[12px] leading-snug text-emerald-950 flex items-start gap-1.5"
            >
              <span className="font-mono-tech text-[11px] font-bold text-emerald-700 shrink-0 mt-0.5">
                {idx + 1}.
              </span>
              <span className="font-medium">{question}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
