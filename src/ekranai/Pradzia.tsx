import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { naujasBustas, pridetiBusta, useSaugykla } from '../duomenys/saugykla';
import { euraiTiksliai, intervalas } from '../skaiciai/formatas';
import { truksta } from '../skaiciai/kaina';
import { suvestine } from '../skaiciai/viskas';
import { Atsakomybe, Rulete } from '../ui/komponentai';
import { kainosPokytis, siandien } from '../skaiciai/siandien';
import { nuosprendis } from '../skaiciai/nuosprendis';
import { trumpai, vardas } from '../ui/zodynas';

export const PAVYZDYS: Partial<Bustas> = {
  pavadinimas: 'Pavyzdys: 2 kamb. blokinis butas', kaina: 89000, plotas: 51, metai: 1978, kambariai: 2, aukstas: 3, aukstu: 5, sienos: 'blokinis',
  sildymas: 'centrinis', klase: 'E', bukle: 'kosmetinis', vieta: 'Kaunas', renovuotas: 'ne',
};

/** Skaičius tikras: tas pats, kurį pamatysite atidarę pavyzdį. */
const pavyzdzioSuma = (f: Finansai, ik: Ikainiai) => suvestine(naujasBustas(PAVYZDYS), f, ik).tk.isKarto;

export function Pradzia() {
  const { bustai: visi, finansai, ik } = useSaugykla(), bustai = visi.filter((b) => !b.uzsakymas), klientams = visi.length - bustai.length;
  const pavyzdys = () => { location.hash = `#/b/${pridetiBusta(naujasBustas(PAVYZDYS))}/kaina`; };
  if (!bustai.length) {
    const p = pavyzdzioSuma(finansai, ik);
    return (
      <div class="pradzia">
        <h1>Kiek iš tikrųjų kainuos būstas, kurį norite pirkti?</h1>
        <div class="rezultatas"><p>Butas skelbime už <b class="sk">{euraiTiksliai(PAVYZDYS.kaina!)}</b> su remontu ir išlaidomis gali kainuoti</p><p class="didelis sk">{intervalas(p)}</p><Rulete kaina={PAVYZDYS.kaina!} i={p} /></div>
        <a class="myg gelt plotis didysis" href="#/greitai">Greitas atsakymas</a>
        <p class="pilka centre">5 laukai, viena minutė. Nemokamai, be registracijos.</p>
        <nav class="kiti" aria-label="Kiti keliai"><a href="#/naujas">Turiu skelbimo tekstą</a><button onClick={pavyzdys}>Pažiūrėti pavyzdį</button><a href="#/meistras">{klientams ? 'Mano apžiūros klientams' : 'Apžiūriu būstus klientams'}</a><a href="#/dviese">Renkamės dviese</a><a href="#/kopija">Įkelti atsarginę kopiją</a></nav>
        <Atsakomybe papildomai="Programa nieko neparduoda, o duomenys lieka jūsų įrenginyje." />
      </div>
    );
  }
  const darbai = siandien(bustai, finansai, ik);
  return (
    <div class="krastas-tarpai">
      <div class="eile" style="justify-content:space-between"><h1>Mano būstai</h1><div class="eile greta"><a class="myg gelt" href="#/greitai">Greitas atsakymas</a><a class="myg" href="#/naujas">Įklijuoti skelbimą</a></div></div>
      {darbai.length > 0 && bustai.length > 1 && <section class="blokas"><h2>Ką daryti šiandien</h2>
        <ul class="svarbu">{darbai.map((d) => <li key={d.id}><span><b>{vardas(bustai.find((b) => b.id === d.bustas)!)}</b><br />{d.tekstas}</span><a class="myg" href={d.nuoroda}>{d.mygtukas}</a></li>)}</ul></section>}
      <div class="bustai">
        {bustai.map((b) => {
          const s = truksta(b).length ? null : suvestine(b, finansai, ik), v = s && nuosprendis(b, finansai, ik, s), pok = kainosPokytis(b);
          return (
            <a class="bustas-k" href={`#/b/${b.id}/${s ? 'kaina' : 'duomenys'}`}>
              <h2>{vardas(b)}</h2>
              <p class="maza pilka">{trumpai(b)}</p>
              {s ? <>
                <p class="tikroji sk">{intervalas(s.tk.isKarto)}</p>
                <p class="maza">tikroji pirkimo kaina, skelbime {euraiTiksliai(b.kaina!)}</p>
                {pok && <p style="margin-top:8px"><b class={pok.nukrito ? 'krito' : ''}>{pok.tekstas}</b></p>}
                {v!.tipas !== 'nezinau' && <p style="margin-top:8px">{v!.tekstas}</p>}
                {s.riz.patikrinta > 0 && <p style="margin-top:8px"><span class={`zyma ${s.riz.spalva}`}>{s.riz.pav}</span></p>}
              </> : <p style="margin-top:10px">Trūksta duomenų: {truksta(b).join(', ')}.</p>}
            </a>
          );
        })}
      </div>
      <div class="eile greta">{bustai.length > 1 && <a class="myg" href="#/palyginti">Palyginti</a>}<a class="myg" href="#/dviese">Renkamės dviese</a></div>
      <p class="eile" style="gap:6px 24px"><a class="nuoroda" href="#/ikainiai">Įkainiai ir šaltiniai</a><a class="nuoroda" href="#/kopija">Atsarginė kopija</a><a class="nuoroda" href="#/meistras">{klientams ? 'Mano apžiūros klientams' : 'Apžiūriu būstus klientams'}</a></p>
      <Atsakomybe />
    </div>
  );
}
