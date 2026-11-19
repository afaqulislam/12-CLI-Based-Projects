export const OPERATORS = ["add", "subtract", "multiply", "divide", "modulo"] as const;

export type Operator = (typeof OPERATORS)[number];

const OPERATOR_SYMBOLS: Record<Operator, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
  modulo: "%",
};

export function isOperator(value: string): value is Operator {
  return (OPERATORS as readonly string[]).includes(value);
}

function assertFinite(value: number, label: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number.`);
  }
}

export function calculate(a: number, b: number, operator: Operator): number {
  assertFinite(a, "The first operand");
  assertFinite(b, "The second operand");

  switch (operator) {
    case "add":
      return a + b;
    case "subtract":
      return a - b;
    case "multiply":
      return a * b;
    case "divide":
      if (b === 0) {
        throw new RangeError("Cannot divide by zero.");
      }
      return a / b;
    case "modulo":
      if (b === 0) {
        throw new RangeError("Cannot calculate a modulo with a divisor of zero.");
      }
      return a % b;
    default: {
      const unreachable: never = operator;
      throw new Error(`Unsupported operator: ${String(unreachable)}`);
    }
  }
}

export function describeCalculation(a: number, b: number, operator: Operator): string {
  return `${a} ${OPERATOR_SYMBOLS[operator]} ${b}`;
}

export function formatNumber(value: number): string {
  assertFinite(value, "The result");

  if (Number.isInteger(value)) {
    return String(value);
  }

  return String(Number(value.toFixed(12)));
}
