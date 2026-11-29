export const has = (inv, needs) => Object.entries(needs).every(([k, n]) => (inv[k] || 0) >= n);
export const add = (inv, k, n) => { inv[k] = (inv[k] || 0) + n; };
export function take(inv, needs) {
  if (!has(inv, needs)) return false;
  for (const [k, n] of Object.entries(needs)) inv[k] -= n;
  return true;
}
