/**
 * Summer or winter. "Auto" follows the calendar (winter from December to February). The choice is
 * remembered; changing it calls the listeners so the world can repaint itself without a restart.
 */
export type SeasonChoice = 'auto' | 'summer' | 'winter';

const KEY = 'longhaul-season';
let choice: SeasonChoice = (() => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'summer' || v === 'winter' || v === 'auto' ? v : 'auto';
  } catch { return 'auto'; }
})();
const listeners = new Set<() => void>();

export const seasonChoice = (): SeasonChoice => choice;

export function isWinter(): boolean {
  if (choice !== 'auto') return choice === 'winter';
  const m = new Date().getMonth();
  return m === 11 || m <= 1;
}

export function setSeason(next: SeasonChoice): void {
  if (next === choice) return;
  const before = isWinter();
  choice = next;
  try { localStorage.setItem(KEY, next); } catch { /* storage blocked: this session only */ }
  if (isWinter() !== before) listeners.forEach((f) => f());
}

export function onSeasonChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}
