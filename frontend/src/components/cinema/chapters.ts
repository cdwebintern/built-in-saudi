export const CHAPTER_KEYS = [
  "beginning",
  "mission",
  "experience",
  "services",
  "approach",
  "base",
  "contact",
] as const;

export type ChapterKey = (typeof CHAPTER_KEYS)[number];

/** Number of numbered logs on the home page, excluding the opening. */
export const LOG_COUNT = CHAPTER_KEYS.length - 1;
