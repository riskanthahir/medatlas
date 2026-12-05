"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, ListChecks, RotateCcw, Target, Trophy, X } from "lucide-react";
import { getLearnerId } from "@/lib/learner";
import { useShuffledQuestions } from "@/lib/use-shuffled-questions";

export type BankQuestion = {
  id: number;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  whyWrong: string[];
  exam: string;
  difficulty: string;
  blooms: string;
  topicTitle: string;
  topicSlug: string;
  subjectName: string;
  subjectSlug: string;
};

export default function QuizBank({ questions }: { questions: BankQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const shuffledQuestions = useShuffledQuestions(questions);
  const question = shuffledQuestions[index];
  const score = answers.reduce((sum, answer, i) => sum + (answer === shuffledQuestions[i]?.correctIndex ? 1 : 0), 0);

  function next() {
    const nextAnswers = [...answers, selected ?? -1];
    setAnswers(nextAnswers);
    setSelected(null);
    if (index + 1 >= questions.length) {
      setFinished(true);
      const correct = nextAnswers.reduce((sum, answer, i) => sum + (answer === shuffledQuestions[i]?.correctIndex ? 1 : 0), 0);
      fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId: getLearnerId(), scope: "question_bank", score: correct, total: questions.length, answers: nextAnswers }) }).catch(() => {});
    } else {
      setIndex(index + 1);
    }
  }

  function restart() { setIndex(0); setSelected(null); setAnswers([]); setFinished(false); }

  if (!questions.length) return <div className="soft-card p-10 text-center text-sm text-slate-500">No questions found for this filter.</div>;

  return (
    <div className="soft-card p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[16px] font-extrabold"><ListChecks size={18} className="text-rose-500" /> Mixed exam simulation</h2>
        <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-600">{questions.length} questions · instant explanations</span>
      </div>

      {finished ? (
        <div className="rounded-2xl border border-teal-100 bg-gradient-to-b from-teal-50 to-white p-8 text-center">
          <Trophy size={40} className="mx-auto text-amber-500" />
          <h3 className="mt-3 text-2xl font-extrabold">You scored {score} / {questions.length}</h3>
          <p className="mt-1 text-[13px] text-slate-500">{Math.round((score / questions.length) * 100)}% accuracy · saved to your dashboard</p>
          <div className="mx-auto mt-5 h-3 max-w-sm rounded-full bg-white"><div className="h-3 rounded-full bg-gradient-to-r from-teal-400 to-blue-500" style={{ width: `${(score / questions.length) * 100}%` }} /></div>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button onClick={restart} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d1b2a] px-5 py-2.5 text-[12.5px] font-bold text-white"><RotateCcw size={14} /> Retake quiz</button>
            <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[12.5px] font-bold text-slate-700">View analytics <ArrowRight size={14} /></Link>
          </div>
          <div className="mt-7 space-y-2 text-left">
            {shuffledQuestions.map((item, i) => (
              <div key={item.id} className={`flex items-start gap-3 rounded-xl border p-3 text-[12px] ${answers[i] === item.correctIndex ? "border-teal-100 bg-teal-50/50" : "border-rose-100 bg-rose-50/40"}`}>
                {answers[i] === item.correctIndex ? <CircleCheck size={16} className="mt-0.5 shrink-0 text-teal-600" /> : <X size={16} className="mt-0.5 shrink-0 text-rose-500" />}
                <div className="min-w-0"><p className="font-bold text-slate-700">{item.topicTitle}</p><p className="mt-0.5 line-clamp-2 text-[11.5px] leading-5 text-slate-500">{item.explanation}</p></div>
                <Link href={`/library/${item.subjectSlug}/${item.topicSlug}`} className="ml-auto shrink-0 text-[11px] font-bold text-blue-600">Review →</Link>
              </div>
            ))}
          </div>
        </div>
      ) : question ? (
        <div>
          <div className="mb-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
            <span>Question {index + 1} / {questions.length}</span>
            <span className="h-1.5 flex-1 rounded-full bg-slate-100"><span className="block h-1.5 rounded-full bg-gradient-to-r from-teal-400 to-blue-500" style={{ width: `${(index / questions.length) * 100}%` }} /></span>
            <span>{question.difficulty}</span>
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10.5px] font-bold text-blue-700">{question.subjectName}</span>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10.5px] font-bold text-violet-700">{question.exam}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-500">{question.blooms}</span>
          </div>
          <p className="text-[15px] font-bold leading-7 text-slate-800">{question.stem}</p>
          <div className="mt-5 grid gap-2.5">
            {question.options.map((option, optionIndex) => {
              const revealed = selected !== null;
              const isCorrect = optionIndex === question.correctIndex;
              const isSelected = selected === optionIndex;
              return (
                <button key={option} onClick={() => !revealed && setSelected(optionIndex)} className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[13px] font-medium leading-6 transition ${revealed && isCorrect ? "border-teal-400 bg-teal-50 text-teal-900" : isSelected ? "border-rose-300 bg-rose-50 text-rose-800" : revealed ? "border-slate-100 text-slate-400" : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/30"}`}>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${revealed && isCorrect ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-500"}`}>{String.fromCharCode(65 + optionIndex)}</span>
                  {option}
                </button>
              );
            })}
          </div>
          {selected !== null ? (
            <div className="mt-5 rounded-2xl border border-teal-100 bg-[#f6fffc] p-4">
              <p className="flex items-center gap-1.5 text-[12px] font-extrabold text-teal-700"><Target size={14} /> Explanation</p>
              <p className="mt-1.5 text-[13px] leading-6 text-slate-600">{question.explanation}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-teal-100 pt-3">
                <Link href={`/library/${question.subjectSlug}/${question.topicSlug}`} className="text-[11.5px] font-bold text-blue-600">Study {question.topicTitle} →</Link>
                <button onClick={next} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-teal-700">{index + 1 >= questions.length ? "Finish & save score" : "Next question"} <ArrowRight size={14} /></button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
