import { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, Select, TextInput } from '@/components/ui/Fields';
import { SITE } from '@/config/site';

type QuizQuestion = { question: string; options: string[]; answerIndex: number; explanation: string };
type Difficulty = 'easy' | 'medium' | 'hard';
const SAMPLE_QUIZ: QuizQuestion[] = [
  { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answerIndex: 1, explanation: 'Iron minerals in the Martian soil give Mars its reddish appearance.' },
  { question: 'What is the chemical symbol for water?', options: ['CO₂', 'O₂', 'H₂O', 'NaCl'], answerIndex: 2, explanation: 'A water molecule contains two hydrogen atoms and one oxygen atom.' },
  { question: 'How many sides does a hexagon have?', options: ['Five', 'Six', 'Seven', 'Eight'], answerIndex: 1, explanation: 'The prefix “hexa” means six, so a hexagon has six sides.' },
  { question: 'Which gas do plants absorb from the air during photosynthesis?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], answerIndex: 2, explanation: 'Plants use carbon dioxide, water and light energy to make sugars.' },
  { question: 'Which is the largest ocean on Earth?', options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], answerIndex: 3, explanation: 'The Pacific Ocean is the largest and deepest of Earth’s ocean basins.' },
];

export default function QuizGameTool() {
  const [topic, setTopic] = useState('General knowledge');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [questionCount, setQuestionCount] = useState('5');
  const [language, setLanguage] = useState<'English' | 'Urdu'>('English');
  const [consent, setConsent] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [source, setSource] = useState<'gemini' | 'sample' | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`${SITE.apiUrl}/api/v1/quiz/availability`, { signal: controller.signal })
      .then(async (response) => response.ok ? response.json() as Promise<{ geminiEnabled?: boolean }> : { geminiEnabled: false })
      .then((data) => setApiAvailable(data.geminiEnabled === true))
      .catch(() => setApiAvailable(false))
      .finally(() => setAvailabilityChecked(true));
    return () => controller.abort();
  }, []);

  const start = (items: QuizQuestion[], gameSource: 'gemini' | 'sample') => {
    setQuestions(items); setQuestionIndex(0); setSelected(null); setScore(0); setFinished(false); setError(''); setSource(gameSource);
  };
  const generate = async () => {
    if (!consent) { setError('Please agree before sending quiz details to Gemini.'); return; }
    if (topic.trim().length < 2) { setError('Enter a topic with at least two characters.'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch(`${SITE.apiUrl}/api/v1/quiz/generate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), difficulty, questionCount: Number(questionCount), language }),
        signal: AbortSignal.timeout(45_000),
      });
      const result = await response.json() as { questions?: QuizQuestion[]; error?: { message?: string } };
      if (!response.ok) throw new Error(result.error?.message || 'Could not generate a quiz. Try again later.');
      if (!Array.isArray(result.questions) || result.questions.length !== Number(questionCount)) throw new Error('Gemini returned an incomplete quiz. Please try again.');
      start(result.questions, 'gemini');
    } catch (reason) {
      setError(reason instanceof Error && reason.name === 'TimeoutError' ? 'Quiz generation timed out. Try again.' : reason instanceof Error ? reason.message : 'Could not connect to the quiz service.');
    } finally { setBusy(false); }
  };
  const current = questions?.[questionIndex];
  const answer = (option: number) => {
    if (selected !== null || !current) return;
    setSelected(option);
    if (option === current.answerIndex) setScore((value) => value + 1);
  };
  const next = () => {
    if (!questions) return;
    if (questionIndex + 1 >= questions.length) setFinished(true);
    else { setQuestionIndex((value) => value + 1); setSelected(null); }
  };

  return <div className="space-y-6">
    {!questions && <>
      <div className="grid gap-4 sm:grid-cols-2"><TextInput label="Quiz topic" value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={120} placeholder="e.g. Space, biology, world history" /><Select label="Difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></Select><Select label="Number of questions" value={questionCount} onChange={(event) => setQuestionCount(event.target.value)}><option value="5">5 questions</option><option value="10">10 questions</option></Select><Select label="Quiz language" value={language} onChange={(event) => setLanguage(event.target.value as 'English' | 'Urdu')}><option value="English">English</option><option value="Urdu">Urdu</option></Select></div>
      <section className="space-y-3 rounded-2xl border border-line bg-sunken p-4"><Checkbox label="I agree to send the topic and quiz settings to Gemini through the ToolNest server." checked={consent} onChange={(event) => setConsent(event.target.checked)} /><p className="ml-7 text-xs leading-5 text-muted">Do not enter personal or confidential details. Google's data handling depends on whether the API project uses free or paid services; prompts may be used to improve Google products on the free tier. <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Review Gemini terms</a>. Generation may use the site owner’s API quota or incur charges.</p></section>
      <div className="flex flex-wrap gap-3"><Button onClick={generate} disabled={busy || !apiAvailable || !consent || topic.trim().length < 2}>{busy ? 'Gemini is making your quiz…' : 'Generate quiz with Gemini'}</Button><Button variant="secondary" onClick={() => start(SAMPLE_QUIZ, 'sample')} disabled={busy}>Play sample quiz</Button></div>
      {availabilityChecked && !apiAvailable && <Alert tone="warn">Gemini generation is not configured on this site yet. The sample quiz works now; add a server-side <code>GEMINI_API_KEY</code> to enable AI quizzes. Your key must not be placed in frontend code.</Alert>}
      {!availabilityChecked && <p className="text-sm text-muted">Checking Gemini quiz availability…</p>}
    </>}
    {questions && current && !finished && <section className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-strong">{source === 'gemini' ? 'Gemini quiz' : 'Sample quiz'}</span><span className="text-sm font-semibold text-muted">Question {questionIndex + 1} of {questions.length} · Score {score}</span></div><div className="h-2 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div><h2 className="text-xl font-bold leading-7 text-ink">{current.question}</h2><div className="grid gap-3">{current.options.map((option, index) => { const isCorrect = selected !== null && index === current.answerIndex; const isWrong = selected === index && index !== current.answerIndex; return <button key={`${index}-${option}`} type="button" onClick={() => answer(index)} disabled={selected !== null} className={`min-h-12 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${isCorrect ? 'border-ok bg-ok-soft text-ok' : isWrong ? 'border-danger bg-danger-soft text-danger' : 'border-line bg-surface text-ink hover:border-brand'} disabled:cursor-default`}><span className="mr-2 text-muted">{String.fromCharCode(65 + index)}.</span>{option}</button>; })}</div>{selected !== null && <><Alert tone={selected === current.answerIndex ? 'ok' : 'warn'}>{selected === current.answerIndex ? 'Correct!' : `Not quite. The answer is ${current.options[current.answerIndex]}.`} {current.explanation}</Alert><Button onClick={next}>{questionIndex + 1 === questions.length ? 'See final score' : 'Next question'}</Button></>}</section>}
    {questions && finished && <section className="space-y-4 rounded-2xl border border-line bg-brand-soft p-6 text-center" aria-live="polite"><p className="text-sm font-bold uppercase tracking-wide text-brand-strong">Quiz complete</p><h2 className="text-3xl font-extrabold text-ink">You scored {score} / {questions.length}</h2><p className="text-sm text-muted">{score === questions.length ? 'Perfect score. Great work!' : score >= questions.length / 2 ? 'Nice work. Keep learning!' : 'Good try. Play again to practice.'}</p><div className="flex flex-wrap justify-center gap-3"><Button onClick={() => source === 'sample' ? start(SAMPLE_QUIZ, 'sample') : generate()} disabled={busy}>{busy ? 'Generating…' : 'Play again'}</Button><Button variant="secondary" onClick={() => { setQuestions(null); setFinished(false); setSelected(null); }}>Choose another topic</Button></div></section>}
    {error && <Alert tone="error">{error}</Alert>}
    <Alert tone="info">Questions generated by Gemini can contain mistakes. Use the sample quiz without sending anything to an AI service. AI generation is limited to 5 requests per network address per hour.</Alert>
  </div>;
}
