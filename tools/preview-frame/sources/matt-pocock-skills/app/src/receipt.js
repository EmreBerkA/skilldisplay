// A receipt as the restaurant printed it. Money is whole cents.

export function subtotal(receipt) {
  return receipt.lines.reduce((sum, line) => sum + line.cents, 0);
}

export function service(receipt) {
  return Math.round((subtotal(receipt) * receipt.servicePercent) / 100);
}

export function total(receipt) {
  return subtotal(receipt) + service(receipt);
}

export function euro(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}
