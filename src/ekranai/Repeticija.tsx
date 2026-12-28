import { useEffect, useRef, useState } from 'preact/hooks';
import type { Bustas, Finansai } from '../tipai';
import { linksnis } from '../skaiciai/formatas';
import { kortele, repeticija, type Poveikis } from '../skaiciai/repeticija';
import type { Suvestine } from '../skaiciai/viskas';
import { Atsakomybe, kopijuoti } from '../ui/komponentai';

const PAV: Record<Poveikis, [string, string]> = { stipru: ['Veikia', 'gerai'], silpna: ['Silpna', ''], rizika: ['Pakenktų', 'blogai'] };

export function Repeticija({ b, f, s }: { b: Bustas; f: Finansai; s: Suvestine }) {
  const sc = repeticija(b, f, s), [i, nustI] = useState(0), [pirmi, nustP] = useState<Record<string, string>>({}), [dabar, nustD] = useState<string | null>(null), h = useRef<HTMLHeadingElement>(null), kel = useRef(true);
  useEffect(() => { if (kel.current) { kel.current = false; return; } h.current?.focus({ preventScroll: true }); scrollTo(0, 0); }, [i]);
  const eiti = (n: number) => { nustD(null); nustI(n); };
  if (i >= sc.length) {
    const ger = sc.filter((x) => x.atsakymai.find((a) => a.id === pirmi[x.id])?.poveikis === 'stipru').length, t = kortele(sc);
    return (
      <div class="stulpeliai du"><div class="krastas">
        <section class="rezultatas"><h1 ref={h} tabIndex={-1} class="kas" style="font:600 17px/1.3 Barlow">Repeticija baigta</h1><p class="didelis zodziai">{ger} iš {sc.length} iš pirmo karto</p>
          <p>{ger === sc.length ? 'Į visas frazes atsakėte stipriai.' : `Pakartokite ${sc.length - ger} ${linksnis(sc.length - ger, 'frazę', 'frazes', 'frazių')}, kur pirmas atsakymas nesuveikė.`}</p>
          <ul class="svarbu" style="margin-top:12px">{sc.map((x, n) => { const p = x.atsakymai.find((a) => a.id === pirmi[x.id])?.poveikis; return <li key={x.id} class={p === 'rizika' ? 'stop' : p === 'stipru' ? 'ger' : ''}><span>{x.pav}: {p ? PAV[p][0].toLowerCase() : 'praleista'}</span><button class="myg" onClick={() => eiti(n)} aria-label={`Kartoti: ${x.pav}`}>Kartoti</button></li>; })}</ul></section></div>
        <div class="krastas"><section class="blokas tarpai"><h2>Pasiimkite į pokalbį</h2><p class="tekstas-ziniutei">{t}</p><button class="myg pagr plotis" onClick={() => kopijuoti(t)}>Kopijuoti atsakymus</button><button class="myg plotis" onClick={() => { nustP({}); eiti(0); }}>Pradėti iš naujo</button></section></div>
        <Atsakomybe papildomai="Pardavėją vaidina programa: tikras gali atsakyti kitaip. Sumos tik iš jūsų apžiūros ir duomenų." />
      </div>
    );
  }
  const x = sc[i], a = x.atsakymai.find((y) => y.id === dabar);
  return (
    <div class="pokalbis">
      <div class="eile" style="justify-content:space-between"><p class="maza pilka">Derybų repeticija, <span class="sk">{i + 1} iš {sc.length}</span></p><a class="nuoroda" href={`#/b/${b.id}/derybos`}>Baigti</a></div>
      <div class="burbulas jis"><p class="maza pilka">Pardavėjas</p><h1 ref={h} tabIndex={-1}>„{x.sako}“</h1></div>
      {!a ? <div class="tarpai"><h2 class="maza">Ką atsakysite?</h2>{x.atsakymai.map((y) => <button key={y.id} class="myg plotis ats-p" onClick={() => { nustD(y.id); nustP((z) => (z[x.id] ? z : { ...z, [x.id]: y.id })); }}>{y.tekstas}</button>)}</div>
        : <div class="tarpai" aria-live="polite">
          <div class="burbulas as"><p class="maza">Jūs</p><p>{a.tekstas}</p></div>
          <div class="burbulas jis"><p class="maza pilka">Pardavėjas</p><p>„{a.reakcija}“</p></div>
          <section class="blokas"><p><span class={`zyma ${PAV[a.poveikis][1]}`}>{PAV[a.poveikis][0]}</span></p><p style="margin-top:8px">{a.kodel}</p></section>
          <div class="eile greta">{a.poveikis !== 'stipru' && <button class="myg" onClick={() => nustD(null)}>Bandyti kitaip</button>}<button class="myg pagr" onClick={() => eiti(i + 1)}>{i + 1 < sc.length ? 'Kita frazė' : 'Rezultatas'}</button></div>
        </div>}
      {x.patarimas && <p class="pastaba pilk">{x.patarimas.tekstas} <a href={x.patarimas.nuoroda}>{x.patarimas.mygtukas}</a></p>}
      <Atsakomybe papildomai="Pardavėją vaidina programa: tikras gali atsakyti kitaip. Sumos tik iš jūsų apžiūros ir duomenų." />
    </div>
  );
}
