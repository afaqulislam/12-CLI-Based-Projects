import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MAX_COUNTDOWN_SECONDS,
  assertSeconds,
  formatClock,
  remainingSeconds,
  startCountdown,
} from "../src/countdown.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("assertSeconds", () => {
  it("accepts valid durations", () => {
    expect(assertSeconds(1)).toBe(1);
    expect(assertSeconds(MAX_COUNTDOWN_SECONDS)).toBe(MAX_COUNTDOWN_SECONDS);
  });

  it("rejects invalid durations", () => {
    expect(() => assertSeconds(0)).toThrow(RangeError);
    expect(() => assertSeconds(-5)).toThrow(RangeError);
    expect(() => assertSeconds(3600)).toThrow(RangeError);
    expect(() => assertSeconds(1.5)).toThrow(RangeError);
  });
});

describe("formatClock", () => {
  it("formats seconds and minutes", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(5)).toBe("00:05");
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(3599)).toBe("59:59");
  });

  it("supports hours when present", () => {
    expect(formatClock(3600)).toBe("1:00:00");
    expect(formatClock(3661)).toBe("1:01:01");
  });

  it("rejects invalid values", () => {
    expect(() => formatClock(-1)).toThrow(RangeError);
    expect(() => formatClock(1.2)).toThrow(RangeError);
  });
});

describe("remainingSeconds", () => {
  it("rounds up partial seconds", () => {
    expect(remainingSeconds(10_000, 9_200)).toBe(1);
    expect(remainingSeconds(10_000, 9_000)).toBe(1);
    expect(remainingSeconds(10_000, 9_001)).toBe(1);
    expect(remainingSeconds(10_000, 8_000)).toBe(2);
  });

  it("never goes below zero", () => {
    expect(remainingSeconds(1_000, 5_000)).toBe(0);
  });

  it("rejects non-finite timestamps", () => {
    expect(() => remainingSeconds(Number.NaN, 0)).toThrow(TypeError);
  });
});

describe("startCountdown", () => {
  it("ticks down to zero and finishes", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    const ticks: number[] = [];
    const handle = startCountdown(3, { onTick: (remaining) => ticks.push(remaining) });

    expect(ticks).toEqual([3]);

    await vi.advanceTimersByTimeAsync(1000);
    await vi.advanceTimersByTimeAsync(1000);
    await vi.advanceTimersByTimeAsync(1000);

    expect(ticks).toEqual([3, 2, 1, 0]);
    await expect(handle.finished).resolves.toBeUndefined();
  });

  it("stops early when stopped", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    const ticks: number[] = [];
    const handle = startCountdown(10, { onTick: (remaining) => ticks.push(remaining) });
    handle.stop();

    await vi.advanceTimersByTimeAsync(5000);
    expect(ticks).toEqual([10]);
    await expect(handle.finished).resolves.toBeUndefined();
  });
});
