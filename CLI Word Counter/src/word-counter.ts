export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  sentences: number;
  readingTimeSeconds: number;
}

const DEFAULT_WORDS_PER_MINUTE = 200;

export function analyzeText(text: string, wordsPerMinute = DEFAULT_WORDS_PER_MINUTE): TextStats {
  if (typeof text !== "string") {
    throw new TypeError("Text must be a string.");
  }

  if (!Number.isFinite(wordsPerMinute) || wordsPerMinute <= 0) {
    throw new RangeError("Words per minute must be a positive number.");
  }

  const normalized = text.replace(/\r\n?/g, "\n");
  const trimmed = normalized.trim();

  const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length;
  const characters = normalized.length;
  const charactersNoSpaces = normalized.replace(/\s/g, "").length;
  const lines = trimmed === "" ? 0 : normalized.split("\n").length;
  const sentences =
    trimmed === "" ? 0 : trimmed.split(/[.!?]+/).filter((part) => part.trim() !== "").length;
  const readingTimeSeconds = words === 0 ? 0 : Math.ceil((words / wordsPerMinute) * 60);

  return {
    words,
    characters,
    charactersNoSpaces,
    lines,
    sentences,
    readingTimeSeconds,
  };
}

export function formatReadingTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new RangeError("Reading time must be a non-negative number.");
  }

  if (seconds === 0) {
    return "0s";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  if (remainingSeconds === 0) {
    return `${minutes}m`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}
