import { useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { keistiBusta } from '../duomenys/saugykla';
import { siandienosData } from '../skaiciai/ikainiai';
import { ikiArba } from '../skaiciai/formatas';
import { defektuAktas, dienuTarp, eiliskumas, kalendorius, NUORODOS, poPlanas, type Uzduotis } from '../skaiciai/po';
import type { Suvestine } from '../skaiciai/viskas';
import { atsisiusti, Atsakomybe, grupesEilute, kopijuoti, pranesti, Skaicius, TekstoLaukas } from '../ui/komponentai';
import { vardas } from '../ui/zodynas';

const DIENA = new Intl.DateTimeFormat('lt-LT', { month: 'long', day: 'numeric', timeZone: 'UTC' }), METAI = new Intl.DateTimeFormat('lt-LT', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const rodyti = (d: string, siandien: string) => (d.slice(0, 4) === siandien.slice(0, 4) ? DIENA : METAI).format(new Date(`${d}T00:00:00Z`));

export function Po({ b, f, ik, s }: { b: Bustas; f: Finansai; ik: Ikainiai; s: Suvestine }) {
  const siandien = siandienosData(), po = b.po ?? { data: null, atlikta: {}, rodmenys: {} }, data = po.data ?? siandien, [bloga, nustB] = useState(false);
  const p = poPlanas(b, f, ik, data), er = eiliskumas(b, s), visos = p.etapai.flatMap((e) => e.uzduotys), liko = visos.filter((u) => !po.atlikta[u.id]);
  const keisti = (x: Partial<typeof po>) => keistiBusta(b.id, (y) => ({ po: { ...(y.po ?? { data: null, atlikta: {}, rodmenys: {} }), ...x } }));
  const zymeti = (id: string, v: boolean) => keistiBusta(b.id, (y) => { const q = y.po ?? { data: null, atlikta: {}, rodmenys: {} }, a = { ...q.atlikta }; if (v) a[id] = true; else delete a[id]; return { po: { ...q, data: q.data ?? data, atlikta: a } }; });
  const kada = (u: Uzduotis) => { const d = dienuTarp(siandien, u.data); return po.atlikta[u.id] ? 'Padaryta' : d < 0 && po.data ? 'Vėluoja' : d === 0 ? 'Šiandien' : rodyti(u.data, data); };
  const velu = po.data ? liko.filter((u) => u.data < siandien).length : 0, kitas = liko[0];
  const aktas = () => [`Skaitiklių rodmenys, ${METAI.format(new Date(`${data}T00:00:00Z`))}`, ...(b.vieta ? [`Būstas: ${b.vieta}`] : []), '', ...p.skaitikliai.map((x) => `${x.pav}: ${po.rodmenys[x.id] || '________'} ${x.vnt}, skaitiklio Nr. ${po.rodmenys[`${x.id}_nr`] || '________'}`), '', 'Pardavėjas: ____________________', 'Pirkėjas: ____________________'].join('\n');
  return (
    <div class="stulpeliai du">
      <div class="krastas">
        <section class="rezultatas"><h1 class="kas" style="font:600 17px/1.3 Barlow">Pirmos 90 dienų po pirkimo</h1>
          <p class="didelis zodziai">{!liko.length ? 'Viskas padaryta' : po.data ? <>Liko {liko.length} iš {visos.length}</> : 'Kada sandoris?'}</p>
          <p>{!liko.length ? 'Pasilikite šį sąrašą: jame yra datos ir skaitiklių rodmenys.' : velu ? `Vėluoja: ${velu}. Pirmiausia: ${kitas.pav.toLowerCase()}.` : po.data ? `Pirmiausia: ${kitas.pav.toLowerCase()}, ${kada(kitas).toLowerCase().replace(/\.$/, '')}.` : 'Įrašykite dieną, kada perimate būstą. Kol neįrašyta, datos skaičiuojamos nuo šiandien.'}</p>
          <div class="laukas" style="margin-top:12px"><label for="sand">Perdavimo diena</label><div class="ivestis"><input id="sand" type="date" value={po.data ?? ''} min="2000-01-01" max="2100-12-31" aria-invalid={bloga} onInput={(e) => { const v = e.currentTarget.value, ok = /^20\d\d-\d\d-\d\d$/.test(v); nustB(!!v && !ok); if (ok || !v) keisti({ data: v || null }); }} /></div>{bloga && <p class="klaida-t">Įrašykite dieną tarp 2000 ir 2099 metų.</p>}</div>
        </section>
        {p.etapai.map((e) => (
          <section class="blokas" key={e.id}><h2>{e.pav}</h2>
            <ul class="darbai">{e.uzduotys.map((u) => (
              <li key={u.id} class={po.atlikta[u.id] ? 'padaryta' : ''}>
                <label class="varnele"><input type="checkbox" checked={!!po.atlikta[u.id]} onChange={(x) => zymeti(u.id, x.currentTarget.checked)} /><span><b>{u.pav}</b></span></label>
                <div class="apie"><p class={`maza ${kada(u) === 'Vėluoja' ? 'veluoja' : 'pilka'}`}>{kada(u)}</p><p>{u.kaip}</p>
                  {u.id === 'defektai' && <button class="nuoroda" onClick={() => kopijuoti(defektuAktas(b))}>Kopijuoti defektų sąrašą aktui</button>}
                  {u.id === 'rodmenys' && !po.atlikta.rodmenys && <button class="nuoroda" onClick={() => { const e = document.getElementById('rodmenys')!; e.scrollIntoView({ behavior: 'smooth' }); e.querySelector('input')?.focus({ preventScroll: true }); }}>Rašyti rodmenis</button>}
                  {(u.eilute || u.saltinis || u.nuoroda) && <p class="maza pilka">{u.eilute && <><Skaicius e={u.eilute} />{u.metams ? ' per metus. ' : '. '}</>}{u.saltinis && <a href={u.saltinis} target="_blank" rel="noopener noreferrer">Šaltinis<span class="tik-skaitytuvui">: {u.pav}</span></a>}{u.nuoroda && <>{u.saltinis && ' · '}<a href={u.nuoroda[1]}>{u.nuoroda[0]}</a></>}</p>}
                </div>
              </li>))}</ul>
          </section>))}
        <button class="myg plotis" disabled={!po.data || !liko.length} onClick={() => { atsisiusti(new Blob([kalendorius(p, po.atlikta, vardas(b), b.id)], { type: 'text/calendar' }), 'po-pirkimo.ics'); pranesti('Kalendoriaus failas atsisiųstas.'); }}>Atsisiųsti datas kalendoriui</button>
        {!po.data && <p class="maza pilka">Pirma įrašykite perdavimo dieną.</p>}
      </div>
      <div class="krastas">
        <section id="rodmenys" style="scroll-margin-top:70px" class="blokas tarpai"><h2>Skaitiklių rodmenys</h2><p>Užrašykite perdavimo dieną ir nufotografuokite skaitiklius telefonu.</p>
          {p.skaitikliai.map((x) => <div class="pora" key={x.id}>
            <TekstoLaukas pav={`${x.pav}, ${x.vnt}`} v={po.rodmenys[x.id] ?? ''} pvz="012345" keisti={(v) => keisti({ rodmenys: { ...po.rodmenys, [x.id]: v } })} />
            <TekstoLaukas pav="Skaitiklio Nr." v={po.rodmenys[`${x.id}_nr`] ?? ''} keisti={(v) => keisti({ rodmenys: { ...po.rodmenys, [`${x.id}_nr`]: v } })} /></div>)}
          <button class="myg plotis" onClick={() => kopijuoti(aktas())}>Kopijuoti rodmenų aktą</button></section>
        <section class="blokas"><h2>Ką remontuoti pirma</h2>
          {er.stop.length > 0 && <p class="pastaba blogai" style="margin-top:10px">Prieš bet kokį remontą pakvieskite specialistą: {er.stop.map((x) => x.toLowerCase()).join(', ')}. Kainos nežinome.</p>}
          <ol class="eile-darbu">{er.etapai.map((e) => <li key={e.id}><div class="v"><b>{e.pav}</b>{e.eilutes.length === 1 ? <Skaicius e={e.eilutes[0]}>{ikiArba(e)}</Skaicius> : <Skaicius e={grupesEilute(e)}>{ikiArba(e)}</Skaicius>}</div>
            {!(e.eilutes.length === 1 && e.eilutes[0].pav === e.pav) && <p class="maza">{e.eilutes.map((x) => x.pav.toLowerCase()).join(', ')}</p>}<p class="maza pilka">{e.kodel}</p></li>)}</ol>
          <div class="v visoeil"><b>Iš viso</b><Skaicius e={grupesEilute({ id: 'eiliskumas', pav: 'Visi darbai', nuo: er.nuo, iki: er.iki, eilutes: er.etapai.flatMap((e) => e.eilutes) })}>{ikiArba(er)}</Skaicius></div>
          <p class="maza pilka">Tos pačios sumos kaip skiltyje „Kaina“{b.tipas === 'namas' ? ', tik be patikrų prieš perkant' : ''}.{er.beKainos.length > 0 && ` Be kainos dar liko: ${er.beKainos.map((x) => x.toLowerCase()).join('; ')}.`}</p>
          <p class="maza pilka">Laikančiai sienai, fasadui ir bendriems vamzdžiams reikia projekto ar kaimynų pritarimo. <a href={NUORODOS.darbai} target="_blank" rel="noopener noreferrer">Statybos įstatymas</a></p></section>
      </div>
      <Atsakomybe papildomai="Tai ne teisinė konsultacija. Terminai tikrinti 2026-12-28, elektros ir dujų pagal „Ignitis“ sąlygas: kitas tiekėjas gali turėti kitus." />
    </div>
  );
}
