import * as React from 'react';

export interface CaseQuizQuestion {
  id: string;
  question: string;
  options: [string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface CaseQuizSpec {
  scenario: string;
  questions: [CaseQuizQuestion, CaseQuizQuestion];
}

export const CASE_QUIZZES: Record<'drag' | 'fade' | 'hydraulic', CaseQuizSpec> = {
  drag: {
    scenario:
      'Setelah pedal rem dilepaskan, sebuah roda kendaraan terasa berat ketika diputar. Hasil pemeriksaan menunjukkan bahwa kampas rem masih bersentuhan dengan cakram. Guide pin dapat bergerak dengan lancar, tetapi piston kaliper tidak kembali dengan optimal.',
    questions: [
      {
        id: 'drag-q1',
        question:
          'Berdasarkan gejala dan hasil pemeriksaan, bagaimana hubungan kondisi piston kaliper dengan kampas rem yang masih bersentuhan dengan cakram?',
        options: [
          'Piston yang tidak kembali (retract) tetap menahan tekanan ke arah kampas sehingga kampas terus menyentuh cakram meski pedal dilepas.',
          'Guide pin yang bergerak lancar menarik kampas agar tetap menempel pada cakram saat roda berputar.',
          'Piston kaliper memompa balik minyak rem secara berlebih sehingga cakram terkunci magnetis.',
        ],
        correctIndex: 0,
        explanation:
          'Karena guide pin bergerak normal, penyebab utama berada pada retraksi piston. Piston atau seal yang terhambat gagal tertarik mundur sehingga kampas tetap bergesekan dengan cakram.',
      },
      {
        id: 'drag-q2',
        question:
          'Berdasarkan hasil analisis tersebut, apa diagnosis gangguan yang terjadi pada sistem pengereman?',
        options: [
          'Penurunan daya pengereman (brake fade) akibat peningkatan temperatur komponen.',
          'Rem seret (brake drag) akibat gangguan mekanisme retraksi piston kaliper.',
          'Udara terperangkap pada saluran hidraulik sehingga injakan pedal terasa empuk.',
        ],
        correctIndex: 1,
        explanation:
          'Roda berat diputar setelah pedal dilepas, kontak sisa kampas dengan cakram, dan piston gagal retract didiagnosis sebagai rem seret (brake drag).',
      },
    ],
  },
  fade: {
    scenario:
      'Sebuah kendaraan digunakan untuk melakukan pengereman berulang dalam waktu yang cukup lama. Setelah beberapa kali pengereman, kemampuan kendaraan untuk memperlambat laju menurun. Hasil pemeriksaan menunjukkan temperatur komponen rem meningkat. Setelah kendaraan dibiarkan hingga komponen rem mengalami pendinginan, kemampuan pengereman kembali membaik.',
    questions: [
      {
        id: 'fade-q1',
        question:
          'Berdasarkan informasi tersebut, bagaimana hubungan peningkatan temperatur dengan penurunan kemampuan pengereman?',
        options: [
          'Panas berlebih melampaui batas kerja material sehingga koefisien gesek kampas rem turun dan gaya pengereman melemah.',
          'Peningkatan temperatur menyebabkan minyak rem membeku di dalam pipa logam dan selang fleksibel.',
          'Temperatur tinggi membuat pegas pengembali menarik piston lebih cepat dari seharusnya.',
        ],
        correctIndex: 0,
        explanation:
          'Pengereman berulang menumpuk panas hingga koefisien gesek material kampas turun sementara, sehingga daya pengereman berkurang saat panas dan pulih kembali ketika dingin.',
      },
      {
        id: 'fade-q2',
        question:
          'Berdasarkan gejala dan hasil pemeriksaan, gangguan apa yang kemungkinan terjadi pada sistem pengereman?',
        options: [
          'Rem seret (brake drag) akibat guide pin kering dan berkarat.',
          'Kebocoran minyak rem pada wheel cylinder dan master cylinder.',
          'Penurunan daya pengereman akibat panas berlebih (thermal brake fade).',
        ],
        correctIndex: 2,
        explanation:
          'Penurunan daya rem setelah pengereman berulang disertai kenaikan temperatur dan pulih setelah komponen mendingin merupakan ciri khas brake fade.',
      },
    ],
  },
  hydraulic: {
    scenario:
      'Saat pedal rem ditekan, pedal terasa lebih dalam dan pengereman kendaraan kurang maksimal. Hasil menunjukkan terdapat udara pada saluran hidraulik sistem pengereman.',
    questions: [
      {
        id: 'hydraulic-q1',
        question:
          'Berdasarkan hasil pemeriksaan, bagaimana adanya udara pada saluran hidraulik dapat menyebabkan pedal rem terasa lebih dalam dan pengereman kurang maksimal?',
        options: [
          'Udara mudah dimampatkan (kompresibel), sehingga gerak injakan pedal terserap menekan udara alih-alih meneruskan tekanan hidraulik secara penuh.',
          'Udara memanaskan piringan cakram secara ekstrem sehingga kampas menjadi terlalu keras.',
          'Udara membuat vakum pada brake booster menarik pedal kembali ke posisi atas.',
        ],
        correctIndex: 0,
        explanation:
          'Tidak seperti minyak rem yang hampir tidak dapat dimampatkan, gelembung udara mudah terkompresi sehingga pedal terasa dalam/lunak dan tekanan ke rem berkurang.',
      },
      {
        id: 'hydraulic-q2',
        question: 'Tindakan perbaikan apa yang sesuai berdasarkan hasil pemeriksaan tersebut?',
        options: [
          'Melumasi permukaan kampas rem dan mengganti jenis piringan menjadi solid.',
          'Melakukan prosedur bleeding untuk mengeluarkan udara dari saluran hidraulik lalu menguji ulang kerja rem.',
          'Melepas pegas pengembali sepatu rem agar tekanan roda meningkat.',
        ],
        correctIndex: 1,
        explanation:
          'Udara yang terjebak di sirkuit dikeluarkan melalui prosedur bleeding hingga gelembung hilang dan injakan pedal kembali kokoh.',
      },
    ],
  },
};

const stopBubble = (e: React.SyntheticEvent) => e.stopPropagation();

export function CaseAnalysisQuiz({
  caseKind,
  answers,
  onSelectAnswer,
}: {
  caseKind: 'drag' | 'fade' | 'hydraulic';
  answers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
}) {
  const spec = CASE_QUIZZES[caseKind];
  const answeredCount = spec.questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = spec.questions.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div
      data-no-flip="true"
      onPointerDown={stopBubble}
      onMouseDown={stopBubble}
      onTouchStart={stopBubble}
      className="rounded-xl p-2.5 sm:p-3 bg-white border border-emerald-200/90 space-y-2 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="font-mono-tech px-2 py-0.5 rounded-md text-[10.5px] font-bold text-white bg-brand-gradient">
            BACA &amp; ANALISIS
          </span>
          <span className="font-heading text-[13px] font-extrabold text-emerald-950">
            Pertanyaan Analisis Kasus
          </span>
        </div>
        <span
          className="font-mono-tech text-[10.5px] font-bold px-2 py-0.5 rounded-full border"
          style={{
            background: correctCount === spec.questions.length ? '#ecfdf5' : '#f8fafc',
            borderColor: correctCount === spec.questions.length ? '#10b981' : 'rgba(16,185,129,0.28)',
            color: correctCount === spec.questions.length ? '#047857' : '#334155',
          }}
        >
          Skor: {correctCount}/{spec.questions.length} · Terjawab {answeredCount}/{spec.questions.length}
        </span>
      </div>

      <div className="rounded-lg p-2 bg-emerald-50/85 border border-emerald-200/80 text-[11.5px] sm:text-[12px] leading-snug text-emerald-950/90">
        <div className="font-heading text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 mb-0.5">
          Perhatikan kasus berikut!
        </div>
        {spec.scenario}
      </div>

      <div className="space-y-2">
        {spec.questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-lg p-2 bg-emerald-50/35 border border-emerald-200/75 space-y-1.5"
            >
              <div className="font-heading text-[11.5px] sm:text-[12px] font-bold text-emerald-950 leading-snug">
                <span className="font-mono-tech text-emerald-700 mr-1">{qIdx + 1}.</span>
                {q.question}
              </div>

              <div className="space-y-1">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const showRight = isAnswered && optIdx === q.correctIndex;
                  const showWrong = selected && optIdx !== q.correctIndex;
                  const letter = String.fromCharCode(65 + optIdx);

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAnswer(q.id, optIdx);
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-lg border text-[11px] sm:text-[11.5px] leading-snug transition-colors flex items-start gap-1.5 cursor-pointer"
                      style={{
                        background: showRight
                          ? '#ecfdf5'
                          : showWrong
                            ? '#fff7ed'
                            : selected
                              ? '#f0fdf4'
                              : '#ffffff',
                        borderColor: showRight
                          ? '#10b981'
                          : showWrong
                            ? '#ea580c'
                            : 'rgba(16, 185, 129, 0.22)',
                        color: showWrong ? '#9a3412' : '#0f291e',
                        fontWeight: selected || showRight ? 600 : 400,
                      }}
                    >
                      <span
                        className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5"
                        style={{
                          background: showRight
                            ? '#059669'
                            : showWrong
                              ? '#ea580c'
                              : '#e2e8f0',
                          color: showRight || showWrong ? '#ffffff' : '#0f291e',
                        }}
                      >
                        {letter}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className="rounded-md px-2 py-1.5 text-[11px] leading-snug border"
                  style={{
                    background: isCorrect ? '#ecfdf5' : '#fff7ed',
                    borderColor: isCorrect ? 'rgba(16,185,129,0.35)' : 'rgba(234,88,12,0.35)',
                    color: isCorrect ? '#065f46' : '#9a3412',
                  }}
                >
                  <strong className="font-heading">
                    {isCorrect ? 'Tepat:' : 'Kurang tepat, pembahasan:'}
                  </strong>{' '}
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
