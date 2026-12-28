// Vadovo 40 užduotis: „Čia to nėra“ išimama iš visų skaičių, bet pati vieta patikrinta netampa.
import { describe, expect, it } from 'vitest';
import { dokumentai, klausimai } from '../src/apziura/klausimai';
import { PUNKTAI, punktaiBustui, visiPunktai } from '../src/apziura/punktai';
import { nebaigta, rizika } from '../src/apziura/rizika';
import { klientoAtaskaita, meistroPunktai, meistroVisi } from '../src/ataskaita/klientui';
import { ataskaita } from '../src/ataskaita/modelis';
import { perskaityti } from '../src/duomenys/kopija';
import { naujasBustas, TUSCI_FINANSAI as F } from '../src/duomenys/saugykla';
import { NUMATYTIEJI as ik } from '../src/skaiciai/ikainiai';
import { kitamPunktai, zinuteKitam } from '../src/skaiciai/kitam';
import { skaitytiKoda, sukurtiKoda } from '../src/skaiciai/nuoroda';
import { tiesaTikJei } from '../src/skaiciai/nuosprendis';
import { neaiskumai } from '../src/skaiciai/palyginimas';
import { suvestine } from '../src/skaiciai/viskas';
import type { Atsakymas, Bustas } from '../src/tipai';

/** Visos būtiniausios vietos „gerai“, išskyrus nurodytas. */
const pildyti = (p: Partial<Bustas>, kitaip: Record<string, Atsakymas | undefined>): Bustas => {
  const b = naujasBustas({ kaina: 60000, plotas: 50, vieta: 'Utena', ...p });
  return { ...b, apziura: Object.fromEntries(visiPunktai(b).filter((x) => x.butina || x.id in kitaip).map((x) => [x.id, { atsakymas: x.id in kitaip ? kitaip[x.id] : 'gerai' as const }])) };
};
const BUTAS = { metai: 1975, sienos: 'blokinis' as const }, MEDINIS = { tipas: 'namas' as const, metai: 1935, sienos: 'medinis' as const, sildymas: 'kietas' as const, sklypas: 12 };
const visur = (b: Bustas) => {
  const s = suvestine(b, F, ik);
  return JSON.stringify([rizika(b).kodel, klausimai(b), tiesaTikJei(b, s, ik), neaiskumai(b, s), zinuteKitam(b, kitamPunktai(b)), ...(['seimai', 'meistrui'] as const).map((k) => ataskaita(b, F, s, ik, k, false)),
    klientoAtaskaita({ ...b, uzsakymas: { klientas: '', data: '2026-12-28', isvada: '', savi: [] } }, { vardas: '', kontaktai: '', kvalifikacija: '' })]);
};
const sumos = (b: Bustas) => { const s = suvestine(b, F, ik); return [s.tk, s.siulyti, s.imoka]; };

describe('40. „Čia to nėra“', () => {
  it('blokinis be rūsio: 10 iš 10, žalia, rūsio niekur', () => {
    const b = pildyti(BUTAS, { rusys: 'nera' }), r = rizika(b);
    expect(rizika(pildyti(BUTAS, {})).butinu).toBe(11);
    expect(r).toMatchObject({ butinu: 10, butinuPatikrinta: 10, uztenka: true, spalva: 'gerai', lygis: 'maza' });
    expect(r.kodel).toContain('Pamatėte visas būtiniausias vietas');
    expect(visur(pildyti(BUTAS, { rusys: undefined }))).toMatch(/rūsio drėgmė/i); // be atsakymo tikrai rodytų
    expect(visur({ ...b, apziura: { ...b.apziura, rusio_vamzdziai: { atsakymas: 'nera' } } })).not.toMatch(/rūsio drėgmė|Drėgnas rūsys|rūsyje sausa|rūsys buvo užlietas/i);
  });
  it('medinis be kamino ir rūsio', () => {
    const visi = rizika(pildyti(MEDINIS, {})).butinu, b = pildyti(MEDINIS, { rusys: 'nera', kaminas: 'nera' }), r = rizika(b);
    expect(r).toMatchObject({ butinu: visi - 2, butinuPatikrinta: visi - 2, uztenka: true, spalva: 'gerai' });
    const k = klausimai(b).map((x) => x.id); for (const id of ['p_rusys', 'p_kaminas', 'rusys_v']) expect(k).not.toContain(id);
    expect(klausimai(pildyti(MEDINIS, { rusys: undefined })).map((x) => x.id)).toContain('rusys_v');
    const s = suvestine(b, F, ik); expect(JSON.stringify(tiesaTikJei(b, s, ik))).not.toMatch(/kamin/i);
    expect(JSON.stringify(tiesaTikJei(pildyti(MEDINIS, { kaminas: undefined }), s, ik))).toMatch(/kamin/i);
    expect(zinuteKitam(b, kitamPunktai(b))).not.toMatch(/Ar kaminas|rūsyje/);
    expect(dokumentai(b).map((d) => d.id)).toContain('kaminas_d'); // kūrenamas namas: priežiūros aktų vis tiek reikia
  });
  it('vien „nėra“ dar nėra apžiūra', () => {
    for (const p of [BUTAS, MEDINIS, { metai: 1940, sienos: 'murinis' as const }]) {
      const b = naujasBustas({ kaina: 60000, plotas: 50, ...p }), t = { ...b, apziura: Object.fromEntries(PUNKTAI.filter((x) => x.galiNebuti).map((x) => [x.id, { atsakymas: 'nera' as const }])) }, r = rizika(t);
      expect(r).toMatchObject({ uztenka: false, lygis: 'neaisku', spalva: '', patikrinta: 0, butinuPatikrinta: 0 }); expect(nebaigta(r)).toContain(`0 iš ${r.butinu}`); expect(r.butinu).toBeGreaterThan(5);
    }
  });
  it('sumų nekeičia: tas pats kaip nepamačius', () => {
    for (const [p, ids] of [[BUTAS, ['rusys', 'balkonas']], [MEDINIS, ['rusys', 'kaminas', 'palepe', 'katilas', 'nuotekos', 'vanduo_s']]] as const) for (const id of ids)
      expect(sumos(pildyti(p, { [id]: 'nera' })), id).toEqual(sumos(pildyti(p, { [id]: 'nematau' })));
  });
  it('kopija ir nuoroda pirmyn ir atgal; kur vieta būtina, „nėra“ nepriimama', () => {
    const b = pildyti(MEDINIS, { rusys: 'nera', kaminas: 'nera', langai: 'nera' });
    const kopija = perskaityti(JSON.stringify({ programa: 'ar-verta-pirkti', versija: 1, bustai: [b] })).bustai[0], nuoroda = skaitytiKoda(sukurtiKoda(b, F, true))!.b;
    for (const x of [kopija, nuoroda]) { expect(x.apziura.rusys).toEqual({ atsakymas: 'nera' }); expect(x.apziura.kaminas).toEqual({ atsakymas: 'nera' }); expect(x.apziura.langai).toBeUndefined(); expect(rizika(x).butinu).toBe(rizika(b).butinu); }
  });
  it('ekranams vieta lieka, kad atsakymą būtų galima pakeisti', () => {
    const b = pildyti(BUTAS, { rusys: 'nera' }), yra = (p: { id: string }[]) => p.some((x) => x.id === 'rusys');
    expect([yra(visiPunktai(b)), yra(meistroVisi(b)), yra(punktaiBustui(b)), yra(meistroPunktai(b))]).toEqual([true, true, false, false]);
    expect(rizika({ ...b, apziura: { ...b.apziura, rusys: { atsakymas: 'gerai' } } })).toMatchObject({ butinu: 11, butinuPatikrinta: 11 });
  });
  it('patarimuose nebeliepiame praleisti', () => { for (const p of PUNKTAI) expect(`${p.kaip} ${p.namui?.kaip ?? ''}`, p.id).not.toMatch(/nėra, praleiskite/); });
});
