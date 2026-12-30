// Date-range presets shared by every list. "Today" is the prototype's fixed date.
import { TODAY } from './bdData.js';

const DAY = 86400000;
export const RANGES = {
  past: [['all', 'Any time'], ['today', 'Today'], ['p7', 'Last 7 days'], ['p30', 'Last 30 days'], ['p90', 'Last 90 days']],
  future: [['all', 'Any time'], ['overdue', 'Before today'], ['f7', 'Next 7 days'], ['f30', 'Next 30 days'], ['f90', 'Next 90 days']]
};
export function inRange(d, r) {
  if (r === 'all') return true;
  if (!d) return false;
  const start = new Date(TODAY); start.setHours(0, 0, 0, 0);
  const t = d.getTime(), s = start.getTime();
  if (r === 'today') return t >= s && t < s + DAY;
  if (r === 'overdue') return t < s;
  const n = +r.slice(1);
  return r[0] === 'p' ? t >= s - n * DAY && t < s + DAY : t >= s && t < s + (n + 1) * DAY;
}
