export function addMinorAmounts(a: number, b: number): number {
  return a + b;
}

export function subtractMinorAmounts(a: number, b: number): number {
  return a - b;
}

export function formatMinorToDecimal(amountMinor: number, decimals = 2): string {
  const divisor = Math.pow(10, decimals);
  return (amountMinor / divisor).toFixed(decimals);
}
