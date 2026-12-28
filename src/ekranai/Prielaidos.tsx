import { useMemo, useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { eurai, intervalasTiksliai } from '../skaiciai/formatas';
import { prielaiduDalis } from '../skaiciai/itaka';

/** Kurių skaičių neradome šaltiniuose ir kiek jie keičia būtent šio būsto rezultatą. */
export function Prielaidos({ b, f, ik, kas }: { b: Bustas; f: Finansai; ik: Ikainiai; kas: 'kaina' | 'nuoma' }) {
  const [be, nust] = useState(false), [visos, nustV] = useState(false);
  const r = useMemo(() => (be ? prielaiduDalis(b, f, ik, kas) : null), [be, b, f, ik, kas]), suma = kas === 'kaina' ? '10 metų sumos' : 'palyginimo per 10 metų';
  return (
    <details class="blokas" open={be} onToggle={(e) => nust(e.currentTarget.open)}><summary>Kiek čia mūsų prielaidų</summary>
      {r && <><p>Blogas ir palankus {suma} atvejis skiriasi {eurai(r.viso)}. Iš jų apie {eurai(r.prielaidos)} atsiranda dėl mūsų prielaidų: skaičių, kuriems patikimo šaltinio neradome.</p>
        {r.sarasas.length > 0 && <ul class="prielaidos">{r.sarasas.slice(0, visos ? undefined : 5).map((x) => <li key={x.id}><span><b>{ik[x.id].pavadinimas}</b><br /><span class="maza pilka">imame {intervalasTiksliai(ik[x.id], '', 3)} {ik[x.id].vienetas}</span></span><span class="r"><b class="sk">{eurai(x.eur)}</b><br /><a class="maza" href={`#/ikainiai/${x.id}`} aria-label={`Įrašyti savo: ${ik[x.id].pavadinimas}`}>Įrašyti savo</a></span></li>)}</ul>}
        {r.sarasas.length > 5 && !visos && <button class="nuoroda" onClick={() => nustV(true)}>Rodyti visas {r.sarasas.length}</button>}
        <p class="maza pilka">Suma prie prielaidos rodo, kiek tikslesnis taptų rezultatas, jei tą skaičių žinotumėte tiksliai. Kiekvieną skaičiuojame atskirai, todėl kartu jos gali viršyti bendrą skirtumą.</p></>}
    </details>
  );
}
