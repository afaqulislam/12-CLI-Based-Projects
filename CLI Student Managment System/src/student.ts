import { randomInt } from "node:crypto";

export const COURSES = {
  "MS-OFFICE": 1500,
  HTML: 2000,
  JS: 4000,
  TS: 5000,
  PY: 9000,
} as const;

export type CourseName = keyof typeof COURSES;

export const COURSE_NAMES = Object.keys(COURSES) as CourseName[];

export const PAYMENT_METHODS = ["Bank Transfer", "Easypaisa", "JazzCash"] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface Student {
  readonly id: string;
  readonly name: string;
  readonly course: CourseName;
  readonly totalFee: number;
  paid: number;
  readonly createdAt: string;
}

export interface EnrollInput {
  name: string;
  course: CourseName;
}

export interface PaymentResult {
  readonly student: Student;
  readonly remaining: number;
  readonly method: PaymentMethod;
}

export interface StudentManagerOptions {
  idFactory?: () => string;
  now?: () => Date;
}

export class StudentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StudentError";
  }
}

export function normalizeStudentName(name: string): string {
  if (typeof name !== "string") {
    throw new StudentError("Student name must be text.");
  }

  const trimmed = name.trim();

  if (trimmed.length < 2) {
    throw new StudentError("Student name must be at least 2 characters long.");
  }

  if (trimmed.length > 40) {
    throw new StudentError("Student name cannot exceed 40 characters.");
  }

  return trimmed;
}

export function courseFee(course: CourseName): number {
  if (!Object.hasOwn(COURSES, course)) {
    throw new StudentError(`Unknown course: ${String(course)}`);
  }

  return COURSES[course];
}

function defaultIdFactory(): string {
  return `STU-${String(randomInt(0, 1_000_000)).padStart(6, "0")}`;
}

function toCents(value: number): number {
  return Math.round(value * 100);
}

export class StudentManager {
  private readonly students = new Map<string, Student>();
  private readonly idFactory: () => string;
  private readonly now: () => Date;

  constructor(options: StudentManagerOptions = {}) {
    this.idFactory = options.idFactory ?? defaultIdFactory;
    this.now = options.now ?? (() => new Date());
  }

  enroll(input: EnrollInput): Student {
    const name = normalizeStudentName(input.name);
    const totalFee = courseFee(input.course);
    const id = this.createId();

    const student: Student = {
      id,
      name,
      course: input.course,
      totalFee,
      paid: 0,
      createdAt: this.now().toISOString(),
    };

    this.students.set(id, student);
    return { ...student };
  }

  payFees(id: string, amount: number, method: PaymentMethod): PaymentResult {
    const student = this.students.get(id);

    if (student === undefined) {
      throw new StudentError(`No student found with ID ${id}.`);
    }

    const outstanding = student.totalFee - student.paid;

    if (outstanding === 0) {
      throw new StudentError(`${student.name} has already paid the full fee.`);
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new StudentError("Payment amount must be greater than zero.");
    }

    if (toCents(amount) !== toCents(outstanding)) {
      throw new StudentError(
        `Payment must exactly match the outstanding balance of Rs. ${outstanding}.`,
      );
    }

    if (!PAYMENT_METHODS.includes(method)) {
      throw new StudentError(`Unsupported payment method: ${String(method)}`);
    }

    student.paid = student.totalFee;

    return {
      student: { ...student },
      remaining: 0,
      method,
    };
  }

  getStudent(id: string): Student | undefined {
    const student = this.students.get(id);
    return student === undefined ? undefined : { ...student };
  }

  outstanding(id: string): number {
    const student = this.students.get(id);

    if (student === undefined) {
      throw new StudentError(`No student found with ID ${id}.`);
    }

    return student.totalFee - student.paid;
  }

  list(): readonly Student[] {
    return [...this.students.values()].map((student) => ({ ...student }));
  }

  private createId(): string {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const id = this.idFactory();

      if (typeof id !== "string" || id.trim() === "") {
        throw new StudentError("ID factory must return a non-empty string.");
      }

      if (!this.students.has(id)) {
        return id;
      }
    }

    throw new StudentError("Unable to generate a unique student ID.");
  }
}
