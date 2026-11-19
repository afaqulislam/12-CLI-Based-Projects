export class CampusError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CampusError";
  }
}

export function normalizeStudentName(name: string): string {
  if (typeof name !== "string") {
    throw new CampusError("Student name must be text.");
  }

  const trimmed = name.trim();

  if (trimmed.length < 2) {
    throw new CampusError("Student name must be at least 2 characters long.");
  }

  if (trimmed.length > 60) {
    throw new CampusError("Student name cannot exceed 60 characters.");
  }

  return trimmed;
}

export class Student {
  readonly name: string;

  constructor(name: string) {
    this.name = normalizeStudentName(name);
  }
}

export class Campus {
  private readonly students: Student[] = [];

  addStudent(name: string): Student {
    const student = new Student(name);

    if (this.findStudent(student.name) !== undefined) {
      throw new CampusError(`${student.name} is already enrolled on this campus.`);
    }

    this.students.push(student);
    return student;
  }

  findStudent(name: string): Student | undefined {
    const target = normalizeStudentName(name).toLowerCase();
    return this.students.find((student) => student.name.toLowerCase() === target);
  }

  list(): readonly Student[] {
    return [...this.students];
  }

  get size(): number {
    return this.students.length;
  }
}
