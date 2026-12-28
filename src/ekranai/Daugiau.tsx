import { useState } from 'preact/hooks';
import type { Bustas } from '../tipai';
import { trintiBusta } from '../duomenys/saugykla';
import { Ikona, Lapas, pranesti } from '../ui/komponentai';
import { vardas } from '../ui/zodynas';
import { atsisiustiKopija } from './Kopija';

export function Daugiau({ b }: { b: Bustas }) {
  const [tr, nust] = useState(false);
  const N: [string, string, string, string][] = [
    [`#/b/${b.id}/derybos`, 'derybos', 'Kiek siūlyti', 'Argumentai ir žinutė pardavėjui'], [`#/b/${b.id}/nuoma`, 'nuoma', 'Pirkti ar nuomotis', 'Nuo kada pirkti apsimoka'],
    [`#/b/${b.id}/repeticija`, 'repeticija', 'Derybų repeticija', 'Programa vaidina pardavėją, jūs atsakote'],
    [`#/b/${b.id}/po`, 'po', 'Po pirkimo', 'Pirmos 90 dienų ir remonto eilė'],
    [`#/b/${b.id}/ataskaita`, 'ataskaita', 'PDF ataskaita', 'Šeimai arba meistrui'], [`#/b/${b.id}/duomenys`, 'duomenys', 'Būsto duomenys', 'Kaina, plotas, būklė, bendrija'],
    ['#/palyginti', 'kaina', 'Palyginti būstus', 'Iki penkių greta'], ['#/dviese', 'dviese', 'Renkamės dviese', 'Kas kam svarbu ir kur nesutampate'], ['#/ikainiai', 'paskola', 'Įkainiai ir šaltiniai', 'Galite pakeisti savais'], ['#/kopija', 'klausimai', 'Atsarginė kopija', 'Atsisiųsti arba įkelti duomenis'],
  ];
  return (
    <div style="max-width:760px" class="krastas-tarpai">
      <h1>Daugiau</h1>
      <nav class="blokas" aria-label="Kiti įrankiai" style="padding-top:4px;padding-bottom:4px"><ul>{(b.uzsakymas ? N.filter(([h]) => h === '#/kopija') : N).map(([h, i, p, t]) => <li><a class="punktas" href={h}><Ikona v={i} /><span><b>{p}</b><br /><span class="maza pilka">{t}</span></span></a></li>)}</ul></nav>
      <div class="eile"><button class="myg" onClick={() => atsisiustiKopija(b.id, vardas(b))}>Atsisiųsti šio būsto failą</button><button class="myg pavojus" onClick={() => nust(true)}>Ištrinti būstą</button></div>
      {tr && <Lapas pav="Ištrinti būstą?" uzdaryti={() => nust(false)}><p>„{vardas(b)}“ dings kartu su apžiūra ir nuotraukomis. Atkurti galėsite tik iš atsarginės kopijos.</p><button class="myg pavojus plotis" style="margin-top:16px" onClick={async () => { nust(false); location.hash = '#/'; await trintiBusta(b.id); pranesti('Būstas ištrintas.'); }}>Ištrinti</button></Lapas>}
    </div>
  );
}
