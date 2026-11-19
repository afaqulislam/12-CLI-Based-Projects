export interface CountdownOptions {
  intervalMs?: number;
  onTick: (remainingSeconds: number) => void;
  now?: () => number;
}

export interface CountdownHandle {
  stop: () => void;
  readonly finished: Promise<void>;
}

export const MAX_COUNTDOWN_SECONDS = 3599;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function assertSeconds(value: number, maxSeconds = MAX_COUNTDOWN_SECONDS): number {
  if (!Number.isInteger(value)) {
    throw new RangeError("Seconds must be a whole number.");
  }

  if (value < 1 || value > maxSeconds) {
    throw new RangeError(`Seconds must be between 1 and ${maxSeconds}.`);
  }

  return value;
}

export function formatClock(totalSeconds: number): string {
  if (!Number.isInteger(totalSeconds) || totalSeconds < 0) {
    throw new RangeError("Clock value must be a non-negative whole number of seconds.");
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

export function remainingSeconds(endTimeMs: number, nowMs: number): number {
  if (!Number.isFinite(endTimeMs) || !Number.isFinite(nowMs)) {
    throw new TypeError("Timestamps must be finite numbers.");
  }

  return Math.max(0, Math.ceil((endTimeMs - nowMs) / 1000));
}

export function startCountdown(seconds: number, options: CountdownOptions): CountdownHandle {
  const total = assertSeconds(seconds);
  const intervalMs = options.intervalMs ?? 1000;

  if (!Number.isInteger(intervalMs) || intervalMs < 1) {
    throw new RangeError("Interval must be a positive whole number of milliseconds.");
  }

  const now = options.now ?? Date.now;
  const endTime = now() + total * 1000;

  let timer: ReturnType<typeof setInterval> | undefined;
  let settled = false;

  let resolveFinished: () => void = () => undefined;
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  const cleanup = (): void => {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }

    if (!settled) {
      settled = true;
      resolveFinished();
    }
  };

  const tick = (): void => {
    const remaining = remainingSeconds(endTime, now());
    options.onTick(remaining);

    if (remaining === 0) {
      cleanup();
    }
  };

  tick();
  timer = setInterval(tick, intervalMs);

  return {
    stop: cleanup,
    finished,
  };
}
