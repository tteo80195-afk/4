import { useMemo, useState } from 'preact/hooks';
import type { Bustas } from '../tipai';
import { isnarstyti, type Abejone, type Isnarstyta } from '../skaiciai/skelbimas';
import { keistiBusta, naujasBustas, pridetiBusta } from '../duomenys/saugykla';

const PVZ = 'Pvz.: Parduodamas 2 kambarių butas, 51,3 m², 3/5 a., blokinis namas, statyta 1978 m. Šildymas: centrinis. Energinė klasė E. Kaina 89 000 €…';

/** Rasti dalykai su citata iš teksto: žmogus mato, iš kur programa paėmė, ir gali atmesti. */
function Radiniai({ r, atmesti, perjungti }: { r: Isnarstyta; atmesti: Set<string>; perjungti: (k: string) => void }) {
  return (
    <>
      {r.radimai.length > 0 && <div class="blokas"><h2>Radome tekste</h2>
        {r.radimai.map((x) => (
          <label class="varnele"><input type="checkbox" checked={!atmesti.has(x.laukas)} onChange={() => perjungti(x.laukas)} />
            <span><b>{x.pav}: {x.rodyti}</b><br /><span class="maza pilka">iš teksto: „{x.citata}“</span></span></label>
        ))}
        <p class="maza pilka">Nuimkite varnelę, jei programa suprato neteisingai.</p>
      </div>}
      {r.signalai.length > 0 && <div class="blokas tarpai"><h2>Į ką atkreipti dėmesį</h2>
        {r.signalai.map((s) => <p class={`pastaba ${s.svoris === 3 ? 'blogai' : ''}`}>{s.tekstas}<br /><span class="maza">iš teksto: „{s.citata}“</span></p>)}
      </div>}
    </>
  );
}

/** Kur tekstas dviprasmiškas, atsako žmogus. Neatsakius laukas lieka tuščias, bet neatspėtas. */
function Klausimai({ a, v, rinktis }: { a: Abejone[]; v: Record<string, number>; rinktis: (k: string, i: number) => void }) {
  if (!a.length) return null;
  return (
    <div class="blokas"><h2>Paklausime, nes tekstas neaiškus</h2>
      {a.map((x) => (
        <fieldset class="klausimelis" key={x.laukas}><legend>{x.klausimas}</legend>
          {x.citata && <p class="maza pilka">iš teksto: „{x.citata}“</p>}
          <div class="pasirinkti">{[...x.variantai, { pav: 'Nežinau' }].map((y, i, s) => { const n = i === s.length - 1 ? -1 : i; return <button type="button" class="myg" aria-pressed={(v[x.laukas] ?? null) === n} onClick={() => rinktis(x.laukas, n)}>{y.pav}</button>; })}</div>
        </fieldset>
      ))}
    </div>
  );
}

export function Naujas({ id }: { id?: string }) {
  const [t, nust] = useState('');
  const [atmesti, nustA] = useState(new Set<string>());
  const [ats, nustAts] = useState<Record<string, number>>({});
  const r = useMemo(() => isnarstyti(t), [t]);
  const atsakyti = (k: string, i: number) => nustAts((x) => ({ ...x, [k]: i }));
  const atsakyta = r.abejones.filter((x) => (ats[x.laukas] ?? -1) >= 0 && x.variantai[ats[x.laukas]]), kiek = r.radimai.filter((x) => !atmesti.has(x.laukas)).length + atsakyta.length;
  const perjungti = (k: string) => nustA((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const toliau = () => {
    const p = Object.fromEntries([...r.radimai.filter((x) => !atmesti.has(x.laukas)).map((x) => [x.laukas, x.reiksme]), ...atsakyta.map((x) => [x.laukas, x.variantai[ats[x.laukas]].reiksme])]) as Partial<Bustas>;
    for (const x of atsakyta) Object.assign(p, x.variantai[ats[x.laukas]].dar);
    if (id) keistiBusta(id, (b) => ({ ...p, ...(p.elementai && { elementai: { ...b.elementai, ...p.elementai } }), skelbimas: t }));
    location.hash = `#/b/${id ?? pridetiBusta(naujasBustas({ ...p, skelbimas: t }))}/duomenys`;
  };
  return (
    <div class="stulpeliai du">
      <div class="krastas-tarpai">
        <h1>{id ? 'Įklijuoti skelbimo tekstą' : 'Naujas būstas'}</h1>
        <div class="laukas">
          <label for="skelbimas">Skelbimo tekstas</label>
          <textarea id="skelbimas" value={t} onInput={(e) => { nust(e.currentTarget.value); nustAts({}); nustA(new Set()); }} placeholder={PVZ} />
          <p class="pagalba">Nukopijuokite visą skelbimo tekstą ir įklijuokite. Tekstas niekur nesiunčiamas, jį perskaito ši programa jūsų įrenginyje.</p>
        </div>
        <div class="eile">
          <button class="myg pagr" disabled={!kiek} onClick={toliau}>{kiek ? `Perkelti į duomenis (${kiek})` : 'Perkelti į duomenis'}</button>
          {!id && <button class="myg" onClick={() => { location.hash = `#/b/${pridetiBusta(naujasBustas(t ? { skelbimas: t } : {}))}/duomenys`; }}>Įvesti ranka</button>}
        </div>
        {r.abejones.length > atsakyta.length && <p class="pastaba">Tekstas ne visur aiškus: {r.abejones.length === 1 ? 'yra vienas klausimas' : `klausimų yra ${r.abejones.length}`}. Neatsakytus laukus paliksime tuščius, nes nespėjame.</p>}
        {r.perspejimas && <p class="pastaba blogai" role="status">{r.perspejimas.tekstas}</p>}
        {!r.perspejimas && t.trim().length > 30 && !r.radimai.length && !r.abejones.length && <p class="pastaba">Šiame tekste neradome nei kainos, nei ploto. Patikrinkite, ar įklijavote visą skelbimą, arba įveskite duomenis ranka.</p>}
      </div>
      <div class="krastas"><Klausimai a={r.abejones} v={ats} rinktis={atsakyti} /><Radiniai r={r} atmesti={atmesti} perjungti={perjungti} /></div>
    </div>
  );
}
