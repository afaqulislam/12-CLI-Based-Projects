export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "PKR"] as const;

export type Currency = (typeof CURRENCIES)[number];

/**
 * Units of each currency per 1 USD. Conversion goes through USD as the base:
 * amount / rate[from] * rate[to].
 */
export const RATES_PER_USD: Record<Currency, number> = {
  USD: 1,
  EUR: 0.91,
  GBP: 0.76,
  INR: 74.57,
  PKR: 280,
};

const AMOUNT_FORMATTER = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function isCurrency(value: string): value is Currency {
  return (CURRENCIES as readonly string[]).includes(value);
}

function assertCurrency(value: string): asserts value is Currency {
  if (!isCurrency(value)) {
    throw new RangeError(`Unsupported currency "${value}". Supported: ${CURRENCIES.join(", ")}.`);
  }
}

function assertAmount(amount: number): void {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new TypeError("Amount must be a finite number.");
  }

  if (amount < 0) {
    throw new RangeError("Amount cannot be negative.");
  }
}

export function getRate(from: Currency, to: Currency): number {
  assertCurrency(from);
  assertCurrency(to);

  return RATES_PER_USD[to] / RATES_PER_USD[from];
}

export function convert(amount: number, from: string, to: string): number {
  assertAmount(amount);
  assertCurrency(from);
  assertCurrency(to);

  return (amount / RATES_PER_USD[from]) * RATES_PER_USD[to];
}

export function formatAmount(value: number, currency: Currency): string {
  assertAmount(value);
  assertCurrency(currency);

  return `${AMOUNT_FORMATTER.format(value)} ${currency}`;
}

export function formatRate(from: Currency, to: Currency): string {
  return `1 ${from} = ${getRate(from, to).toFixed(4)} ${to}`;
}
