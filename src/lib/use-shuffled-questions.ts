"use client";

import { useMemo, useRef } from "react";
import { questionSeed, randomSeed, shuffleOptions } from "@/lib/shuffle";

type ShuffledQuestion<T> = Omit<T, "options" | "correctIndex"> & {
  options: string[];
  correctIndex: number;
};

/**
 * Shuffles the options of every question so the correct answer lands in a
 * random position on every page load. The seed is fixed for the lifetime of
 * the component mount (so the quiz stays consistent while the user answers),
 * but a fresh random seed is drawn on every mount — i.e. a new order on every
 * navigation / page load.
 */
export function useShuffledQuestions<T extends { options: string[]; correctIndex: number; id?: number | string }>(
  questions: T[],
): ShuffledQuestion<T>[] {
  const seedRef = useRef<number | null>(null);
  if (seedRef.current === null) seedRef.current = randomSeed();
  const seed = seedRef.current;
  return useMemo(
    () =>
      questions.map((q, i) => {
        const { options, correctIndex } = shuffleOptions(q.options, q.correctIndex, questionSeed(seed, q.id ?? i));
        return { ...q, options, correctIndex };
      }),
    [questions, seed],
  );
}
