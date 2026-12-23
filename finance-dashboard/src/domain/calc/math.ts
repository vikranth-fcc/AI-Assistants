export const sum = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0);

/** numerator ÷ denominator, or null when the denominator is zero (the figure cannot be shown). */
export function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}
