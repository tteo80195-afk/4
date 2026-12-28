import { useState } from 'preact/hooks';
import type { Bustas } from '../tipai';
import { PUNKTAI } from '../apziura/punktai';
import { keistiBusta } from '../duomenys/saugykla';
import { linksnis } from '../skaiciai/formatas';
import { type Atsake, kitamPunktai, sakoViskasGerai, skaitytiZinute, zinuteKitam } from '../skaiciai/kitam';
import { Atsakomybe, kopijuoti, pranesti } from '../ui/komponentai';

const ATS = { gerai: ['Gerai', 'gerai'], blogai: ['Blogai', 'blogai'], nematau: ['Nematė', ''], nera: ['Čia to nėra', ''] } as const;
/** Pirkėjas toli, apžiūri brolis. Jam programos nereikia: gauna žinutę, atsako žinute. */
export function Kitam({ b }: { b: Bustas }) {
  const [t, nust] = useState(''), [visi, nustV] = useState(false), dabar = kitamPunktai(b);
  // Atsakymo numeriai galioja tam sąrašui, kuris buvo išsiųstas, net jei vėliau pasikeitė būsto duomenys.
  const siusti = b.siusta?.flatMap((id) => PUNKTAI.find((p) => p.id === id) ?? []), p = siusti?.length ? siusti : dabar;
  const zinute = zinuteKitam(b, dabar), sk = skaitytiZinute(t, p.length), klausti = sakoViskasGerai(t) && !sk.atsake.length && !sk.neaisku.length;
  // „Viskas gerai“ be numerių: pažymime tik pirkėjui paspaudus.
  const r: Atsake[] = klausti && visi ? p.map((_, i) => ({ nr: i + 1, atsakymas: 'gerai', pastaba: '' })) : sk.atsake, { neaisku } = sk, liko = p.length - r.length, yra = r.filter((x) => b.apziura[p[x.nr - 1].id]?.atsakymas).length;
  const irasyti = () => {
    keistiBusta(b.id, (x) => ({ apziura: { ...x.apziura, ...Object.fromEntries(r.map((a) => { const id = p[a.nr - 1].id, s = x.apziura[id]; return [id, { ...s, atsakymas: a.atsakymas, pastaba: a.pastaba || (s?.atsakymas === a.atsakymas ? s.pastaba : undefined) }]; })) } }));
    pranesti(`Įrašyta: ${r.length} ${linksnis(r.length, 'atsakymas', 'atsakymai', 'atsakymų')}.`); location.hash = `#/b/${b.id}/apziura`;
  };
  return (
    <div class="stulpeliai du">
      <div class="krastas"><section class="blokas tarpai"><h1>Apžiūrės kitas žmogus</h1>
        <p>Nusiųskite šią žinutę. Programos tam žmogui nereikia: jis atsako paprasta žinute.</p>
        <button class="myg pagr plotis" onClick={() => { keistiBusta(b.id, { siusta: dabar.map((x) => x.id) }); kopijuoti(zinute); }}>Kopijuoti žinutę ({dabar.length} {linksnis(dabar.length, 'klausimas', 'klausimai', 'klausimų')})</button>
        <details><summary>Pažiūrėti žinutę</summary><p class="tekstas-ziniutei">{zinute}</p></details></section></div>
      <div class="krastas"><section class="blokas tarpai"><h2>Gavote atsakymą?</h2>
        <div class="laukas"><label for="atsakymas">Įklijuokite jį čia</label><textarea id="atsakymas" value={t} onInput={(e) => { nust(e.currentTarget.value); nustV(false); }} placeholder="Pvz., 1 gerai, 2 blogai dėmė kampe, 3 nemačiau" /></div>
        {neaisku.length > 0 && <div class="pastaba blogai"><p><b>Nesupratome, ar gerai, ar blogai:</b></p><ul>{neaisku.map((n) => <li key={n}>{n}. {p[n - 1].klausimas}</li>)}</ul><p>Pataisykite tekste arba perklauskite.</p></div>}
        {klausti && !visi && <div class="pastaba tarpai"><p><b>Pažymėti visas {p.length} {linksnis(p.length, 'vietą', 'vietas', 'vietų')} gerai?</b></p><p>Žinutėje nėra numerių. Jei nežinote, ar žmogus tikrino kiekvieną vietą, pirma perklauskite.</p><button class="myg plotis" onClick={() => nustV(true)}>Taip, pažymėti visas gerai</button></div>}
        {t.trim().length > 2 && !klausti && !r.length && !neaisku.length && <p class="pastaba blogai">Atsakymų neatpažinome. Prie numerio turi būti žodis „gerai“, „blogai“ arba „nemačiau“.</p>}
        {r.length > 0 && <><ul class="nesutarimai">{r.map((a) => <li key={a.nr}><div class="eile" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><span>{a.nr}. {p[a.nr - 1].klausimas}</span><span class={`zyma ${ATS[a.atsakymas][1]}`}>{ATS[a.atsakymas][0]}</span></div>{a.pastaba && <p class="maza pilka">{a.pastaba}</p>}</li>)}</ul>
          {liko > 0 && <p class="maza pilka">Be atsakymo liko {liko}. Tas vietas paliksime nepatikrintas.</p>}
          {yra > 0 && <p class="pastaba">{yra} {linksnis(yra, 'vieta jau turi atsakymą, jis bus pakeistas', 'vietos jau turi atsakymus, jie bus pakeisti', 'vietų jau turi atsakymus, jie bus pakeisti')}.</p>}
          <button class="myg gelt plotis" onClick={irasyti}>Įrašyti į apžiūrą</button></>}
        <p class="maza pilka">Nuotraukas iš žinutės galite pridėti apžiūroje prie rasto trūkumo.</p></section></div>
      <Atsakomybe papildomai="Kito žmogaus atsakymų programa nepatikrina." />
    </div>
  );
}
