export interface Question {
  readonly id: string;
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly answer: string;
}

export interface AnswerRecord {
  readonly question: Question;
  readonly answer: string | undefined;
  readonly correct: boolean;
}

export interface QuizResult {
  readonly score: number;
  readonly total: number;
  readonly percentage: number;
  readonly records: readonly AnswerRecord[];
}

export const QUESTIONS: readonly Question[] = [
  {
    id: "q1",
    prompt: "What is the correct way to check if two values are not equal in TypeScript?",
    choices: ["a == b", "a === b", "a = b", "a !== b"],
    answer: "a !== b",
  },
  {
    id: "q2",
    prompt:
      "Which of the following characters is commonly allowed in variable names in TypeScript?",
    choices: ["$", "@", "#", "&"],
    answer: "$",
  },
  {
    id: "q3",
    prompt: "Which operator is commonly used for string concatenation in TypeScript?",
    choices: ["+", "-", "*", "/"],
    answer: "+",
  },
  {
    id: "q4",
    prompt: "In TypeScript, which symbol is commonly used to terminate a statement?",
    choices: [".", ":", ";", ","],
    answer: ";",
  },
  {
    id: "q5",
    prompt: "Which method of Inquirer.js starts the prompt interface and receives user input?",
    choices: ["start()", "prompt()", "init()", "run()"],
    answer: "prompt()",
  },
];

export function getQuestions(): readonly Question[] {
  return [...QUESTIONS];
}

export function gradeQuiz(
  questions: readonly Question[],
  answers: Readonly<Record<string, string>>,
): QuizResult {
  const records: AnswerRecord[] = questions.map((question) => {
    const answer = answers[question.id];
    return {
      question,
      answer,
      correct: answer === question.answer,
    };
  });

  const score = records.filter((record) => record.correct).length;
  const total = records.length;
  const percentage = total === 0 ? 0 : Math.round((score / total) * 1000) / 10;

  return { score, total, percentage, records };
}

export function formatScore(result: QuizResult): string {
  return `${result.score}/${result.total} (${result.percentage}%)`;
}
