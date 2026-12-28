import { useMemo, useState } from 'preact/hooks';
import type { Bustas } from '../tipai';
import { isnarstyti, type Isnarstyta } from '../skaiciai/skelbimas';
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

export function Naujas({ id }: { id?: string }) {
  const [t, nust] = useState('');
  const [atmesti, nustA] = useState(new Set<string>());
  const r = useMemo(() => isnarstyti(t), [t]);
  const perjungti = (k: string) => nustA((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; });
  const toliau = () => {
    const p = Object.fromEntries(r.radimai.filter((x) => !atmesti.has(x.laukas)).map((x) => [x.laukas, x.reiksme])) as Partial<Bustas>;
    if (id) keistiBusta(id, { ...p, skelbimas: t });
    location.hash = `#/b/${id ?? pridetiBusta(naujasBustas({ ...p, skelbimas: t }))}/duomenys`;
  };
  return (
    <div class="stulpeliai du">
      <div class="krastas-tarpai">
        <h1>{id ? 'Įklijuoti skelbimo tekstą' : 'Naujas būstas'}</h1>
        <div class="laukas">
          <label for="skelbimas">Skelbimo tekstas</label>
          <textarea id="skelbimas" value={t} onInput={(e) => nust(e.currentTarget.value)} placeholder={PVZ} />
          <p class="pagalba">Nukopijuokite visą skelbimo tekstą ir įklijuokite. Tekstas niekur nesiunčiamas, jį perskaito ši programa jūsų įrenginyje.</p>
        </div>
        <div class="eile">
          <button class="myg pagr" disabled={!r.radimai.length} onClick={toliau}>{r.radimai.length ? `Perkelti į duomenis (${r.radimai.filter((x) => !atmesti.has(x.laukas)).length})` : 'Perkelti į duomenis'}</button>
          {!id && <button class="myg" onClick={() => { location.hash = `#/b/${pridetiBusta(naujasBustas(t ? { skelbimas: t } : {}))}/duomenys`; }}>Įvesti ranka</button>}
        </div>
        {t.trim().length > 30 && !r.radimai.length && <p class="pastaba">Šiame tekste neradome nei kainos, nei ploto. Patikrinkite, ar įklijavote visą skelbimą, arba įveskite duomenis ranka.</p>}
      </div>
      <div class="krastas"><Radiniai r={r} atmesti={atmesti} perjungti={perjungti} /></div>
    </div>
  );
}
