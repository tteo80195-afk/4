import { useState } from 'preact/hooks';
import type { Bustas, Eilute, Ikainiai } from '../tipai';
import { nuomosEilute } from '../skaiciai/nuoma';
import { euraiTiksliai, intervalas, linksnis, skaicius, tikslus } from '../skaiciai/formatas';
import { truksta } from '../skaiciai/kaina';
import { neaiskumai, palyginti } from '../skaiciai/palyginimas';
import { suvestine, type Suvestine } from '../skaiciai/viskas';
import { useSaugykla } from '../duomenys/saugykla';
import { Atsakomybe, Perjungiklis, Skaicius } from '../ui/komponentai';
import { trumpai, vardas } from '../ui/zodynas';
import { isKartoEilute, laikotarpioEilute, menesioEilute } from './Kaina';

/** Du „Kaunas“ greta neatskiriami, todėl vienodiems pridedame plotą, o jei ir jis toks pat, kainą. */
export function skirtingiVardai(b: Bustas[]): Map<string, string> {
  const kiek = (f: (x: Bustas) => string, v: string) => b.filter((x) => f(x) === v).length, su = (x: Bustas) => `${vardas(x)}, ${skaicius(x.plotas ?? 0)} m²`;
  return new Map(b.map((x) => [x.id, kiek(vardas, vardas(x)) < 2 ? vardas(x) : kiek(su, su(x)) < 2 ? su(x) : `${su(x)}, ${euraiTiksliai(x.kaina ?? 0)}`]));
}
/** Nuoma, atėmus paskolos įmoką. Mokesčių neatimame: dalį jų moka nuomininkas, o kurią, priklauso nuo sutarties. */
const nuomaPoImokos = (b: Bustas, s: Suvestine, ik: Ikainiai): Eilute => { const n = nuomosEilute(b, ik); return { id: 'nuoma_po', kryptis: 'daugiau', pav: 'Nuoma atėmus paskolos įmoką', vnt: '€/mėn.', nuo: n.nuo - s.imoka.iki, iki: n.iki - s.imoka.nuo, formule: 'panašaus būsto nuoma − paskolos įmoka', zingsniai: [{ pav: n.pav, reiksme: intervalas(n) }, { pav: 'Paskolos įmoka', reiksme: intervalas(s.imoka) }], ikainiai: [...n.ikainiai, ...s.imoka.ikainiai], pastaba: 'Neatimta: mokesčiai, kuriuos moka savininkas, mėnesiai be nuomininko, remontas ir pajamų mokestis.' }; };

/** Metinė nuoma nuo tikrosios pirkimo kainos: vienintelis nuomotojo skaičius, kurį galima suskaičiuoti be spėjimų apie sutartį. */
const nuomosDalis = (b: Bustas, s: Suvestine, ik: Ikainiai): Eilute => { const n = nuomosEilute(b, ik); return { id: 'nuomos_dalis', kryptis: 'daugiau', pav: 'Metų nuoma nuo tikrosios kainos', vnt: '%', nuo: (n.nuo * 1200) / s.tk.isKarto.iki, iki: (n.iki * 1200) / s.tk.isKarto.nuo, formule: 'mėnesio nuoma × 12 ÷ tikroji pirkimo kaina', zingsniai: [{ pav: n.pav, reiksme: intervalas(n) }, { pav: 'Tikroji pirkimo kaina', reiksme: intervalas(s.tk.isKarto) }], ikainiai: n.ikainiai, pastaba: 'Dar neatimta: mokesčiai, paskolos įmoka, mėnesiai be nuomininko, remontas ir pajamų mokestis.' }; };

type L = 0 | 10 | 20;
const eil = (s: Suvestine, l: L): Eilute => (l === 0 ? isKartoEilute(s) : laikotarpioEilute(s, l));
export function Palyginti() {
  const { bustai: visi, finansai, ik } = useSaugykla(), bustai = visi.filter((b) => !b.uzsakymas), tinka = bustai.filter((b) => !truksta(b).length);
  const vs = skirtingiVardai(tinka), V = (b: Bustas) => vs.get(b.id)!;
  const [l, nustL] = useState<L>(10), [pas, nustP] = useState<string[]>(() => tinka.slice(0, 5).map((b) => b.id));
  const x = tinka.filter((b) => pas.includes(b.id)).map((b) => { const s = suvestine(b, finansai, ik); return { b, s, n: neaiskumai(b, s), e: [0, 10, 20].map((k) => eil(s, k as L)) }; });
  if (tinka.length < 2) return <div class="tarpai"><h1>Palyginimas</h1><p>Palyginimui reikia bent dviejų būstų su kaina ir plotu. Dabar {tinka.length === 1 ? 'yra vienas' : 'jų nėra'}.</p><div class="eile"><a class="myg pagr" href="#/naujas">Pridėti būstą</a></div></div>;
  const k = l === 0 ? 0 : l === 10 ? 1 : 2, r = x.map((q) => q.e[k]), isv = palyginti(r);
  const min = Math.min(...r.map((e) => e.nuo)) * 0.95, maks = Math.max(...r.map((e) => e.iki)) * 1.02, px = (v: number) => `${((v - min) / (maks - min)) * 100}%`;
  const laik = l === 0 ? 'perkant' : `per ${l} metų`;
  const eilutes: [string, (q: typeof x[0]) => preact.ComponentChildren][] = [
    ['Skelbime', (q) => euraiTiksliai(q.b.kaina!)],
    ['Tikroji pirkimo kaina', (q) => <Skaicius e={q.e[0]} />], ['Per 10 metų', (q) => <Skaicius e={q.e[1]} />], ['Per 20 metų', (q) => <Skaicius e={q.e[2]} />],
    ['Tikroji kaina už m²', (q) => <Skaicius e={{ ...q.e[0], pav: 'Tikroji kaina už m²', vnt: '€/m²', nuo: q.e[0].nuo / q.b.plotas!, iki: q.e[0].iki / q.b.plotas!, formule: 'tikroji pirkimo kaina ÷ plotas' }} />],
    ['Per mėnesį', (q) => <Skaicius e={menesioEilute(q.s)} />], ['Remontas', (q) => intervalas(q.s.tk.remontas)],
    ['Panašaus būsto nuoma', (q) => <Skaicius e={nuomosEilute(q.b, ik)} />], ['Nuoma atėmus paskolos įmoką', (q) => <Skaicius e={nuomaPoImokos(q.b, q.s, ik)} />],
    ['Metų nuoma nuo tikrosios kainos', (q) => { const e = nuomosDalis(q.b, q.s, ik); return <Skaicius e={e}>{tikslus(e.nuo, 1)}–{tikslus(e.iki, 1)}{'\u00a0'}%</Skaicius>; }],
    ['Apžiūra', (q) => <span class={`zyma ${q.s.riz.lygis === 'didele' ? 'blogai' : q.s.riz.lygis === 'maza' ? 'gerai' : ''}`} style="white-space:normal">{q.s.riz.pav}</span>],
    ['Dar neaišku', (q) => (q.n.length ? <span class="maza">{q.n.slice(0, 5).join(', ')}{q.n.length > 5 && ` ir dar ${q.n.length - 5}`}</span> : 'nieko svarbaus')],
  ];
  const perjungti = (id: string) => nustP(pas.includes(id) ? pas.filter((i) => i !== id) : pas.length < 5 ? [...pas, id] : pas);
  return (
    <div class="krastas-tarpai">
      <div class="eile" style="justify-content:space-between"><h1>Palyginimas</h1><Perjungiklis pav="Laikotarpis" v={l} keisti={nustL} is={[[0, 'Perkant'], [10, '10 metų'], [20, '20 metų']]} /></div>
      {tinka.length > 2 && <details class="blokas"><summary>Lyginami {x.length} iš {tinka.length} būstų</summary>{tinka.map((b) => <label class="varnele"><input type="checkbox" checked={pas.includes(b.id)} disabled={!pas.includes(b.id) && pas.length >= 5} onChange={() => perjungti(b.id)} /><span>{V(b)}</span></label>)}<p class="maza pilka">Vienu metu iki 5.</p></details>}
      {x.length < 2 ? <p>Pasirinkite bent du būstus.</p> : <>
        <section class="blokas tarpai">
          {isv.aisku ? <><h2>Pigiausias {laik}: {V(x[isv.pigiausias!].b)}</h2><p>Net blogu atveju jis kainuotų mažiau nei kiti palankiu. Ar jis geriausias, spręskite pagal vietą ir apžiūrą.</p></>
            : <><h2>Skirtumas {laik} neaiškus</h2><p>Ruožai persidengia, todėl pigiausio skelbti negalime: {[isv.pigiausias!, ...isv.persidengia].map((i) => V(x[i].b)).join(', ')}.</p>
              <ul class="tarpai">{[isv.pigiausias!, ...isv.persidengia].filter((i) => x[i].n.length).map((i) => <li><b>{V(x[i].b)}.</b> Išsiaiškinkite: {x[i].n.slice(0, 3).join(', ')}.</li>)}</ul></>}
          <div class="ruozai">{x.map((q, i) => <div><div class="eile" style="justify-content:space-between;gap:4px 12px"><b>{V(q.b)}</b><span class="sk">{intervalas(r[i])}</span></div><div class="takas"><i style={{ left: px(r[i].nuo), right: `calc(100% - ${px(r[i].iki)})` }} /></div></div>)}</div>
        </section>
        <p>Renkatės ne vieni? <a href="#/dviese">Pažiūrėkite, ką atitinka kiekvienas būstas</a>.</p>
        <section class="blokas"><h2>Greta</h2>
          <div class="po-viena">{eilutes.map(([p, f]) => <div><h3>{p}</h3><dl>{x.map((q) => <div><dt><a href={`#/b/${q.b.id}/kaina`}>{V(q.b)}</a></dt><dd class="sk">{f(q)}</dd></div>)}</dl></div>)}</div>
          <div class="slenka tik-placiai"><table class="palyg"><thead><tr><td></td>{x.map((q) => <th scope="col"><a href={`#/b/${q.b.id}/kaina`}>{V(q.b)}</a><br /><span class="maza pilka" style="font-weight:400">{trumpai(q.b)}</span></th>)}</tr></thead>
          <tbody>{eilutes.map(([p, f]) => <tr><th scope="row">{p}</th>{x.map((q) => <td class="sk">{f(q)}</td>)}</tr>)}</tbody></table></div></section>
      </>}
      {tinka.length < bustai.length && <p class="pilka">{bustai.length - tinka.length} {linksnis(bustai.length - tinka.length, 'būstas nelyginamas', 'būstai nelyginami', 'būstų nelyginama')}, nes trūksta kainos arba ploto.</p>}
      <Atsakomybe />
    </div>
  );
}
