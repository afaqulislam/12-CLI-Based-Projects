import { describe, expect, it } from "vitest";
import {
  COURSES,
  COURSE_NAMES,
  StudentError,
  StudentManager,
  courseFee,
  normalizeStudentName,
  type CourseName,
  type PaymentMethod,
} from "../src/student.js";

const fixedNow = () => new Date("2026-02-01T10:00:00.000Z");

function createManager(ids: string[] = ["STU-000001"]): StudentManager {
  let index = 0;
  return new StudentManager({
    now: fixedNow,
    idFactory: () => ids[Math.min(index++, ids.length - 1)] ?? "STU-999999",
  });
}

describe("course catalogue", () => {
  it("exposes all courses and fees", () => {
    expect(COURSE_NAMES).toEqual(["MS-OFFICE", "HTML", "JS", "TS", "PY"]);
    expect(COURSES.JS).toBe(4000);
    expect(courseFee("PY")).toBe(9000);
  });

  it("rejects unknown courses", () => {
    expect(() => courseFee("RUST" as CourseName)).toThrow(StudentError);
  });
});

describe("normalizeStudentName", () => {
  it("trims valid names", () => {
    expect(normalizeStudentName("  Afaq Khan ")).toBe("Afaq Khan");
  });

  it("rejects invalid names", () => {
    expect(() => normalizeStudentName("A")).toThrow(StudentError);
    expect(() => normalizeStudentName("x".repeat(41))).toThrow(StudentError);
  });
});

describe("enrollment", () => {
  it("creates a student with the course fee", () => {
    const manager = createManager();
    const student = manager.enroll({ name: "  Afaq ", course: "JS" });

    expect(student.id).toBe("STU-000001");
    expect(student.name).toBe("Afaq");
    expect(student.course).toBe("JS");
    expect(student.totalFee).toBe(4000);
    expect(student.paid).toBe(0);
    expect(student.createdAt).toBe("2026-02-01T10:00:00.000Z");
    expect(manager.list()).toHaveLength(1);
  });

  it("rejects invalid names and courses", () => {
    const manager = createManager();
    expect(() => manager.enroll({ name: "A", course: "JS" })).toThrow(StudentError);
    expect(() => manager.enroll({ name: "Afaq", course: "RUST" as CourseName })).toThrow(
      StudentError,
    );
  });

  it("retries id generation until unique", () => {
    const manager = createManager(["STU-000001", "STU-000001", "STU-000002"]);
    manager.enroll({ name: "Afaq", course: "HTML" });
    const second = manager.enroll({ name: "Ayesha", course: "HTML" });

    expect(second.id).toBe("STU-000002");
  });

  it("fails after repeated id collisions", () => {
    const manager = createManager(["STU-000001"]);
    manager.enroll({ name: "Afaq", course: "HTML" });
    expect(() => manager.enroll({ name: "Ayesha", course: "HTML" })).toThrow(/unique student id/i);
  });
});

describe("payments", () => {
  it("requires the exact outstanding amount", () => {
    const manager = createManager();
    const student = manager.enroll({ name: "Afaq", course: "HTML" });

    expect(() => manager.payFees(student.id, 1000, "Easypaisa")).toThrow(/exactly match/i);
    expect(manager.outstanding(student.id)).toBe(2000);

    const result = manager.payFees(student.id, 2000, "Easypaisa");

    expect(result.remaining).toBe(0);
    expect(result.method).toBe("Easypaisa");
    expect(result.student.paid).toBe(2000);
    expect(manager.outstanding(student.id)).toBe(0);
  });

  it("rejects repeat or invalid payments", () => {
    const manager = createManager();
    const student = manager.enroll({ name: "Afaq", course: "TS" });
    manager.payFees(student.id, 5000, "JazzCash");

    expect(() => manager.payFees(student.id, 5000, "JazzCash")).toThrow(/already paid/i);
    expect(() => manager.payFees("STU-404", 5000, "JazzCash")).toThrow(/no student/i);
    expect(() => manager.payFees(student.id, 0, "JazzCash")).toThrow(StudentError);
  });

  it("rejects unsupported payment methods", () => {
    const manager = createManager();
    const student = manager.enroll({ name: "Afaq", course: "MS-OFFICE" });
    expect(() => manager.payFees(student.id, 1500, "Bitcoin" as PaymentMethod)).toThrow(
      /unsupported payment method/i,
    );
  });
});

describe("reads", () => {
  it("returns copies of student records", () => {
    const manager = createManager();
    const student = manager.enroll({ name: "Afaq", course: "HTML" });

    const copy = manager.getStudent(student.id) as { paid: number };
    copy.paid = 9999;

    expect(manager.getStudent(student.id)?.paid).toBe(0);

    const list = manager.list() as unknown as Array<unknown>;
    list.push({});
    expect(manager.list()).toHaveLength(1);
  });

  it("throws when the student does not exist", () => {
    const manager = createManager();
    expect(manager.getStudent("STU-404")).toBeUndefined();
    expect(() => manager.outstanding("STU-404")).toThrow(/no student/i);
  });
});
