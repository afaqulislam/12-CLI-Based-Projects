import { describe, expect, it } from "vitest";
import { Campus, CampusError, Student, normalizeStudentName } from "../src/campus.js";

describe("normalizeStudentName", () => {
  it("trims valid names", () => {
    expect(normalizeStudentName("  Afaq  ")).toBe("Afaq");
  });

  it("rejects invalid names", () => {
    expect(() => normalizeStudentName("A")).toThrow(CampusError);
    expect(() => normalizeStudentName("   ")).toThrow(CampusError);
    expect(() => normalizeStudentName("x".repeat(61))).toThrow(CampusError);
  });
});

describe("Student", () => {
  it("stores a normalized name", () => {
    expect(new Student("  Ayesha ").name).toBe("Ayesha");
  });
});

describe("Campus", () => {
  it("adds students", () => {
    const campus = new Campus();
    const student = campus.addStudent("Afaq");

    expect(student.name).toBe("Afaq");
    expect(campus.size).toBe(1);
  });

  it("finds students case-insensitively", () => {
    const campus = new Campus();
    campus.addStudent("Afaq");

    expect(campus.findStudent("afaq")?.name).toBe("Afaq");
    expect(campus.findStudent("  AFAQ ")).toBeDefined();
    expect(campus.findStudent("Someone")).toBeUndefined();
  });

  it("rejects duplicate students", () => {
    const campus = new Campus();
    campus.addStudent("Afaq");
    expect(() => campus.addStudent("afaq")).toThrow(/already enrolled/i);
  });

  it("returns a copy of the student list", () => {
    const campus = new Campus();
    campus.addStudent("Afaq");

    const list = campus.list() as unknown as Array<unknown>;
    list.push({});
    expect(campus.list()).toHaveLength(1);
  });
});
