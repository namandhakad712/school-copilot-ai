import { z } from "zod";

export const quizQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  correct_index: z.number().int().min(0).max(3),
});

export const assistantResponseSchema = z.object({
  mode: z.enum(["SIMPLIFY", "QUIZ"]),
  audio_speech: z.string(),
  screen_data: z
    .object({
      title: z.string(),
      points: z.array(z.string()),
      visual_cue: z.string(),
    })
    .nullable(),
  quiz_data: z
    .object({
      topic: z.string(),
      questions: z.array(quizQuestionSchema).min(1).max(5),
    })
    .nullable(),
});
