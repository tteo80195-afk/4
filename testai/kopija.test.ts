import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { eksportas, importuoti, KopijosKlaida, perskaityti, rezultatai } from '../src/duomenys/kopija';
import { deti, visi, type Nuotrauka } from '../src/duomenys/db';
import { dabar, ikelti, keistiFinansus, naujasBustas, pridetiBusta, trintiBusta } from '../src/duomenys/saugykla';

const foto = new Uint8Array([255, 216, 255, 0, 7, 9]).buffer;
beforeEach(async () => {
  await ikelti();
  for (const b of dabar().bustai) await trintiBusta(b.id);
  pridetiBusta(naujasBustas({ id: 'k1', kaina: 89000, plotas: 51, metai: 1978, sienos: 'blokinis', sildymas: 'centrinis', apziura: { langai: { atsakymas: 'blogai', pastaba: 'pučia', nuotraukos: ['n1'] } }, apziurosVieta: { rezimas: 'butini', id: 'langai' }, po: { data: '2027-01-15', atlikta: { rodmenys: true }, rodmenys: { elektra: '012345', elektra_nr: 'A1' } } }));
  pridetiBusta(naujasBustas({ id: 'k2', tipas: 'namas', kaina: 95000, plotas: 82, metai: 1938, sienos: 'medinis' }));
  await deti('nuotraukos', { id: 'n1', bustas: 'k1', punktas: 'langai', laikas: 1, tipas: 'image/jpeg', duomenys: foto });
  keistiFinansus({ pajamos: 2300, kitosImokos: 80, euribor: 2.5 });
});

describe('Atsarginė kopija', () => {
  it('eksportas, išvalymas, importas: viskas identiška, su nuotrauka', async () => {
    const pries = structuredClone(dabar()), t = await eksportas(), r = JSON.parse(t).rezultatai;
    for (const b of pries.bustai) await trintiBusta(b.id);
    keistiFinansus({ pajamos: null, euribor: null });
    expect(dabar().bustai).toHaveLength(0); expect(await visi('nuotraukos')).toHaveLength(0);
    expect(await importuoti(perskaityti(t), 'keisti', true)).toBe(2);
    const po = dabar();
    expect(po.finansai).toEqual(pries.finansai);
    for (const b of pries.bustai) {
      const n = po.bustai.find((x) => x.id === b.id)!;
      expect(n).toEqual(b); expect(rezultatai(n, po.finansai, po.savi)).toEqual(r[b.id]);
    }
    expect([...new Uint8Array((await visi<Nuotrauka>('nuotraukos'))[0].duomenys)]).toEqual([255, 216, 255, 0, 7, 9]);
  });
  it('vieno būsto faile nėra pajamų, o įkėlus savos neišnyksta', async () => {
    const t = await eksportas('k1'); expect(t).not.toContain('2300'); expect(JSON.parse(t).bustai).toHaveLength(1);
    await importuoti(perskaityti(t), 'keisti', true); expect(dabar().finansai.pajamos).toBe(2300);
  });
  it.each([['tuščias', ''], ['sugadintas', '{"programa":"ar-ver'], ['svetimas', '{"name":"x"}'], ['null', 'null'], ['masyvas', '[1]'], ['be sąrašo', '{"programa":"ar-verta-pirkti","versija":1}'], ['naujesnė versija', '{"programa":"ar-verta-pirkti","versija":99,"bustai":[]}'], ['blogas būstas', '{"programa":"ar-verta-pirkti","versija":1,"bustai":[5]}']])('%s failas: aiški klaida, duomenys nepaliesti', (_, t) => {
    const pries = dabar(); expect(() => perskaityti(t)).toThrow(KopijosKlaida); expect(dabar()).toBe(pries);
  });
  it('blogos reikšmės išvalomos, o ne patenka į skaičiavimą', () => {
    const k = perskaityti(JSON.stringify({ programa: 'ar-verta-pirkti', versija: 1, bustai: [{ id: 'z', kaina: 'daug', plotas: -5, sienos: 'aukso', tipas: 'x', pavadinimas: 7, apziura: { nera: { atsakymas: 'gerai' }, langai: { atsakymas: 'xx', nuotraukos: ['nera'] } } }] }));
    expect(k.bustai[0]).toMatchObject({ kaina: null, plotas: null, sienos: 'nezinoma', tipas: 'butas', pavadinimas: '' }); expect(k.bustai[0].apziura.langai).toEqual({ nuotraukos: [] });
  });
  it('„tik naujus“ esamų nekeičia', async () => {
    const t = await eksportas(); await trintiBusta('k2'); const k1 = dabar().bustai[0];
    expect(await importuoti(perskaityti(t.replace('89000', '1')), 'palikti', false)).toBe(1); expect(dabar().bustai.find((b) => b.id === 'k1')!.kaina).toBe(k1.kaina);
  });
});
