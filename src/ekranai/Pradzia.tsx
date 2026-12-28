import type { Bustas } from '../tipai';
import { naujasBustas, pridetiBusta, useSaugykla } from '../duomenys/saugykla';
import { euraiTiksliai, intervalas } from '../skaiciai/formatas';
import { truksta } from '../skaiciai/kaina';
import { suvestine } from '../skaiciai/viskas';
import { Atsakomybe } from '../ui/komponentai';
import { trumpai, vardas } from '../ui/zodynas';

export const PAVYZDYS: Partial<Bustas> = {
  pavadinimas: 'Pavyzdys: 2 kamb. blokinis butas', kaina: 89000, plotas: 51, metai: 1978, kambariai: 2, aukstas: 3, aukstu: 5, sienos: 'blokinis',
  sildymas: 'centrinis', klase: 'E', bukle: 'kosmetinis', vieta: 'Kaunas', renovuotas: 'ne',
};

export function Pradzia() {
  const { bustai, finansai, ik } = useSaugykla();
  const pavyzdys = () => { location.hash = `#/b/${pridetiBusta(naujasBustas(PAVYZDYS))}/kaina`; };
  if (!bustai.length) {
    return (
      <div class="stulpeliai du">
        <div class="krastas-tarpai">
          <h1>Kiek iš tikrųjų kainuos būstas, kurį žiūrite?</h1>
          <p>Skelbime matote tik kainą. Čia pamatysite ją kartu su notaru, remontu, šildymu ir palūkanomis, o apžiūroje telefonas pasakys, kur žiūrėti.</p>
          <div class="eile"><a class="myg pagr" href="#/naujas">Pridėti būstą</a><a class="myg" href="#/greitai">Greitas atsakymas</a><button class="myg" onClick={pavyzdys}>Pažiūrėti pavyzdį</button></div>
          <p><a href="#/dviese">Renkatės dviese? Pasitikrinkite, ar sutampate.</a></p>
          <p><a href="#/kopija">Turite atsarginę kopiją? Įkelkite ją.</a></p>
        </div>
        <div class="blokas tarpai">
          <h2>Ką gausite</h2>
          <ul class="tarpai">
            <li><b>Greitą atsakymą</b> per minutę, kai stovite prie skelbimo: penki laukai.</li>
            <li><b>Tikrąją kainą</b> per 10 ir 20 metų, su paaiškinimu prie kiekvieno skaičiaus.</li>
            <li><b>Apžiūros vedlį</b> telefone: 12 minučių, po vieną klausimą.</li>
            <li><b>Klausimus pardavėjui</b> ir dokumentų sąrašą.</li>
            <li><b>Argumentus derybose</b> ir PDF ataskaitą šeimai ar meistrui.</li>
          </ul>
          <p class="maza pilka">Veikia be interneto. Duomenys ir nuotraukos lieka šiame įrenginyje.</p>
        </div>
        <Atsakomybe />
      </div>
    );
  }
  return (
    <div class="krastas-tarpai">
      <div class="eile" style="justify-content:space-between"><h1>Mano būstai</h1><div class="eile greta"><a class="myg pagr" href="#/naujas">Pridėti būstą</a><a class="myg" href="#/greitai">Greitas atsakymas</a></div></div>
      <div class="bustai">
        {bustai.map((b) => {
          const s = truksta(b).length ? null : suvestine(b, finansai, ik);
          return (
            <a class="bustas-k" href={`#/b/${b.id}/${s ? 'kaina' : 'duomenys'}`}>
              <h2>{vardas(b)}</h2>
              <p class="maza pilka">{trumpai(b)}</p>
              {s ? <>
                <p class="tikroji sk">{intervalas(s.tk.isKarto)}</p>
                <p class="maza">tikroji pirkimo kaina, skelbime {euraiTiksliai(b.kaina!)}</p>
                {s.riz.patikrinta > 0 && <p style="margin-top:8px"><span class={`zyma ${s.riz.lygis === 'didele' ? 'blogai' : s.riz.lygis === 'maza' ? 'gerai' : ''}`}>{s.riz.pav}</span></p>}
              </> : <p style="margin-top:10px">Trūksta duomenų: {truksta(b).join(', ')}.</p>}
            </a>
          );
        })}
      </div>
      <div class="eile greta">{bustai.length > 1 && <a class="myg" href="#/palyginti">Palyginti</a>}<a class="myg" href="#/dviese">Renkamės dviese</a></div>
      <p class="eile" style="gap:6px 24px"><a class="nuoroda" href="#/ikainiai">Įkainiai ir šaltiniai</a><a class="nuoroda" href="#/kopija">Atsarginė kopija</a></p>
      <Atsakomybe />
    </div>
  );
}
