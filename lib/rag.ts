import { curriculum } from "./curriculum";
import { extractKeywords } from "./utils";
import type { CurriculumMatch } from "./types";

const MAX_RESULTS = 3;
const KEYWORD_MATCH_THRESHOLD = 0;

export function retrieveCurriculumContext(query: string): CurriculumMatch[] {
  const queryKeywords = extractKeywords(query);
  if (queryKeywords.length === 0) return [];

  const scored: CurriculumMatch[] = curriculum.map((chunk) => {
    const matchCount = chunk.keywords.filter((kw) =>
      queryKeywords.some((qk) => kw.includes(qk) || qk.includes(kw))
    ).length;
    const queryMatchCount = queryKeywords.filter((qk) =>
      chunk.keywords.some((kw) => kw.includes(qk) || qk.includes(kw))
    ).length;

    const score = chunk.keywords.length > 0
      ? (matchCount / chunk.keywords.length + queryMatchCount / Math.max(queryKeywords.length, 1)) / 2
      : 0;

    return { chunk, score };
  });

  return scored
    .filter((s) => s.score > KEYWORD_MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);
}

export function formatCurriculumContext(matches: CurriculumMatch[]): string {
  if (matches.length === 0) return "";

  const sections = matches.map(
    (m, i) =>
      `[CONTEXT ${i + 1}] Subject: ${m.chunk.subject} (Class ${m.chunk.class_range})
Chapter: ${m.chunk.chapter}
Topic: ${m.chunk.topic}
Reference: ${m.chunk.content}`
  );

  return `\n--- Relevant Curriculum Context ---\n${sections.join("\n\n")}\n--- End of Context ---\n`;
}
