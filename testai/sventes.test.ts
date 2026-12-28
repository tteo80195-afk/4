import { describe, expect, it } from 'vitest';
import { pliusDarbo, svente } from '../src/skaiciai/po';

describe('darbo dienos per šventes', () => {
  it.each([['2026-12-28', 5, '2027-01-05'], ['2027-06-21', 5, '2027-06-29'], ['2027-03-25', 1, '2027-03-26'], ['2027-03-26', 1, '2027-03-30'], ['2026-12-23', 1, '2026-12-28'], ['2027-01-04', 5, '2027-01-11'], ['2027-10-29', 1, '2027-11-03']])('%s + %i = %s', (a, n, b) => { expect(pliusDarbo(a, n)).toBe(b); });
  it.each(['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2038-04-25', '2049-04-18', '2076-04-19'])('Velykos %s ir antra diena', (v) => {
    const d = (n: number) => new Date(Date.parse(v) + n * 864e5).toISOString().slice(0, 10);
    expect([svente(d(-7)), svente(d(-1)), svente(v), svente(d(1)), svente(d(2))]).toEqual([false, false, true, true, false]);
  });
  it('metuose 14 švenčių, jei Velykos nesutampa su kita švente', () => { let n = 0; for (let i = 0; i < 365; i++) if (svente(new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10))) n++; expect(n).toBe(14); });
});
