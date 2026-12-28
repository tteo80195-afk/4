import { useMemo, useState } from 'preact/hooks';
import type { ApziurosTipas, Bustas, Meistras as M, Uzsakymas } from '../tipai';
import { numatytasTipas, TIPAI, VIETOS } from '../apziura/punktai';
import { gresia } from '../apziura/vardai';
import { klientoAtaskaita, kRadiniai, meistroVisi } from '../ataskaita/klientui';
import { keistiBusta, keistiMeistra, naujasBustas, naujasId, pridetiBusta, useSaugykla } from '../duomenys/saugykla';
import { trintiNuotrauka } from '../duomenys/nuotraukos';
import { linksnis } from '../skaiciai/formatas';
import { Atsakomybe, Pasirinkimas, SkLaukas, TekstoLaukas } from '../ui/komponentai';
import { TIPAS } from '../ui/zodynas';
import { Irodymai, rasyti } from './Apziura';
import { Lapai, PdfMygtukai } from './Ataskaita';

const APIE = 'Tai ir ne statinio ekspertizė.';
const uzs = (b: Bustas, p: Partial<Uzsakymas>) => keistiBusta(b.id, (x) => ({ uzsakymas: { ...x.uzsakymas!, ...p } }));
const trukumu = (n: number) => `${n} ${linksnis(n, 'trūkumas', 'trūkumai', 'trūkumų')}`;

const Apie = ({ m }: { m: M }) => <div class="forma">
  <TekstoLaukas pav="Jūsų vardas arba įmonė" v={m.vardas} keisti={(vardas) => keistiMeistra({ vardas })} pagalba="Bus ataskaitos viršuje ir kiekviename lape." />
  <TekstoLaukas pav="Telefonas arba el. paštas" v={m.kontaktai} keisti={(kontaktai) => keistiMeistra({ kontaktai })} />
  <TekstoLaukas pav="Kvalifikacija (nebūtina)" v={m.kvalifikacija} keisti={(kvalifikacija) => keistiMeistra({ kvalifikacija })} pvz="Pvz., statybos inžinierius, atestato Nr." />
</div>;

/** Pradžia žmogui, kuris būstus apžiūri kitiems. */
export function Meistras() {
  const { bustai, meistras } = useSaugykla(), mano = bustai.filter((b) => b.uzsakymas);
  const [tipas, nT] = useState<Bustas['tipas']>('butas'), [sienos, nS] = useState<ApziurosTipas>('blokinis'), [vieta, nV] = useState(''), [klientas, nK] = useState(''), [be] = useState(!meistras.vardas);
  const pradeti = () => { location.hash = `#/b/${pridetiBusta(naujasBustas({ tipas, apziurosTipas: sienos, vieta: vieta.trim(), uzsakymas: { klientas: klientas.trim(), data: new Date().toLocaleDateString('sv'), isvada: '', savi: [] } }))}/apziura`; };
  return (
    <div class="stulpeliai du">
      <div class="krastas-tarpai">
        <div><h1>Apžiūra klientui</h1><p>Sužymėkite, ką radote, ir iš karto atiduokite klientui PDF su savo vardu ir nuotraukomis.</p></div>
        <form class="blokas forma" onSubmit={(e) => { e.preventDefault(); pradeti(); }}>
          <h2>Nauja apžiūra</h2>
          <Pasirinkimas pav="Ką apžiūrite" v={tipas} keisti={(t) => { nT(t); if (t === 'namas' && sienos === 'blokinis') nS('murinis'); }} is={TIPAS} />
          <Pasirinkimas pav="Koks pastatas" v={sienos} keisti={nS} is={TIPAI.filter((t) => tipas === 'butas' || t.id !== 'blokinis').map((t) => [t.id, t.pav] as const)} />
          <TekstoLaukas pav="Adresas (galima vėliau)" v={vieta} keisti={nV} />
          <TekstoLaukas pav="Klientas (galima vėliau)" v={klientas} keisti={nK} />
          <button class="myg gelt plotis">Pradėti apžiūrą</button>
        </form>
        {mano.length > 0 && <section><h2>Mano apžiūros</h2><div class="bustai" style="margin-top:12px">{mano.map((b) => <a class="bustas-k" href={`#/b/${b.id}/apziura`}><h2>{b.vieta || (b.tipas === 'namas' ? 'Namas' : 'Butas')}</h2><p class="maza pilka">{[b.uzsakymas!.klientas, b.uzsakymas!.data].filter(Boolean).join(' · ')}</p><p style="margin-top:8px">{trukumu(kRadiniai(b).length)}</p></a>)}</div></section>}
      </div>
      <section class="blokas"><details open={be}><summary>{meistras.vardas ? `Ataskaitas pasirašo: ${meistras.vardas}` : 'Kas pasirašys ataskaitą'}</summary><Apie m={meistras} /></details></section>
      <Atsakomybe papildomai="Duomenys ir nuotraukos lieka šiame įrenginyje." />
    </div>
  );
}

const SV: [1 | 2 | 3, string][] = [[3, 'Rimtas'], [2, 'Taisyti'], [1, 'Žinoti']];
const Svarba = ({ b, id, v }: { b: Bustas; id: string; v: 1 | 2 | 3 }) => <div><p class="maza" style="margin-bottom:6px">Kiek tai svarbu klientui</p><div class="trys" role="group" aria-label="Kiek svarbu">{SV.map(([n, t]) => <button type="button" class="myg" aria-pressed={v === n} onClick={() => rasyti(b, id, { svarba: n })}>{t}</button>)}</div></div>;

/** Visas sąrašas viename puslapyje: meistrui klausimų po vieną nereikia. */
export function MeistroApziura({ b }: { b: Bustas }) {
  const p = meistroVisi(b), u = b.uzsakymas!, n = kRadiniai(b).length;
  const [atv, nA] = useState(() => VIETOS.find((v) => p.some((x) => x.vieta === v.id && !b.apziura[x.id]?.atsakymas))?.id ?? null);
  const geri = (ids: string[]) => keistiBusta(b.id, (x) => ({ apziura: { ...x.apziura, ...Object.fromEntries(ids.filter((i) => !x.apziura[i]?.atsakymas).map((i) => [i, { ...x.apziura[i], atsakymas: 'gerai' as const }])) } }));
  const prideti = () => { const id = `sav_${naujasId()}`; keistiBusta(b.id, (x) => ({ uzsakymas: { ...x.uzsakymas!, savi: [...x.uzsakymas!.savi, { id, pav: '' }] }, apziura: { ...x.apziura, [id]: { atsakymas: 'blogai', svarba: 2 } } })); };
  const salinti = async (id: string) => { for (const f of b.apziura[id]?.nuotraukos ?? []) await trintiNuotrauka(b.id, id, f); keistiBusta(b.id, (x) => { const { [id]: _, ...apziura } = x.apziura; return { apziura, uzsakymas: { ...x.uzsakymas!, savi: x.uzsakymas!.savi.filter((s) => s.id !== id) } }; }); };
  return (
    <div class="krastas-tarpai m-apziura" style="max-width:820px">
      <h1>{b.vieta || (b.tipas === 'namas' ? 'Namo apžiūra' : 'Buto apžiūra')}</h1>
      {VIETOS.map((v) => {
        const s = p.filter((x) => x.vieta === v.id), like = s.filter((x) => !b.apziura[x.id]?.atsakymas);
        if (!s.length) return null;
        return (
          <section class="blokas m-vieta" key={v.id}>
            <h2><button type="button" aria-expanded={atv === v.id} onClick={() => nA(atv === v.id ? null : v.id)}><span>{v.pav}</span><span class="maza pilka">{like.length ? `liko ${like.length}` : 'baigta'}</span></button></h2>
            {atv === v.id && <>
              {s.map((x) => { const r = b.apziura[x.id] ?? {}; return (
                <div class="m-eil" key={x.id}>
                  <p id={`k-${x.id}`}>{x.klausimas}</p>
                  <div class="trys" role="group" aria-labelledby={`k-${x.id}`}>{([['gerai', 'Gerai', 'g'], ['blogai', 'Blogai', 'b'], ['nematau', 'Nematyti', 'n']] as const).map(([a, t, k]) => <button type="button" class={`ats ${k}`} aria-pressed={r.atsakymas === a} onClick={() => rasyti(b, x.id, { atsakymas: r.atsakymas === a ? undefined : a })}>{t}</button>)}</div>
                  {x.galiNebuti && <button type="button" class="nuoroda nera" aria-pressed={r.atsakymas === 'nera'} onClick={() => rasyti(b, x.id, { atsakymas: r.atsakymas === 'nera' ? undefined : 'nera' })}>Čia to nėra</button>}
                  {r.atsakymas === 'blogai' && <div class="tarpai m-rad"><p><b>Ataskaitoje: {x.radinys}</b><br /><span class="maza pilka">{gresia(x)}</span></p><Svarba b={b} id={x.id} v={r.svarba ?? x.svoris} /><Irodymai b={b} p={x} meistro /></div>}
                </div>); })}
              {like.length > 1 && <button type="button" class="myg plotis" onClick={() => geri(like.map((x) => x.id))}>Likusios {like.length} čia geros</button>}
            </>}
          </section>);
      })}
      <section class="blokas tarpai"><h2>Kiti radiniai</h2>
        {u.savi.map((s) => <div class="tarpai m-rad" key={s.id}><TekstoLaukas pav="Kas negerai" v={s.pav} keisti={(pav) => uzs(b, { savi: u.savi.map((y) => (y.id === s.id ? { ...y, pav } : y)) })} pvz="Pvz., nesandarus balkono lietvamzdis" /><Svarba b={b} id={s.id} v={b.apziura[s.id]?.svarba ?? 2} /><Irodymai b={b} p={s} meistro /><button type="button" class="nuoroda" onClick={() => salinti(s.id)}>Pašalinti šį radinį</button></div>)}
        <button type="button" class="myg plotis" onClick={prideti}>Pridėti savo radinį</button>
      </section>
      <details class="blokas"><summary>Pasirinkote ne tą pastatą?</summary><div class="forma" style="margin-top:12px">
        <Pasirinkimas pav="Ką apžiūrite" v={b.tipas} keisti={(tipas) => keistiBusta(b.id, { tipas, ...(tipas === 'namas' && b.apziurosTipas === 'blokinis' && { apziurosTipas: 'murinis' as const }) })} is={TIPAS} />
        <Pasirinkimas pav="Koks pastatas" v={numatytasTipas(b)} keisti={(apziurosTipas) => keistiBusta(b.id, { apziurosTipas })} is={TIPAI.filter((t) => b.tipas === 'butas' || t.id !== 'blokinis').map((t) => [t.id, t.pav] as const)} />
        <p class="maza pilka">Atsakymai lieka, pasikeičia tik klausimų sąrašas.</p></div></details>
      <a class="myg gelt plotis m-baigti" href={`#/b/${b.id}/ataskaita`}>Ataskaita klientui ({trukumu(n)})</a>
      <Atsakomybe papildomai={APIE} />
    </div>
  );
}

export function KlientoAtaskaita({ b }: { b: Bustas }) {
  const { meistras } = useSaugykla(), u = b.uzsakymas!, be = u.savi.filter((s) => !s.pav.trim()).length;
  const [keisti, nustK] = useState(!meistras.vardas.trim()), a = useMemo(() => klientoAtaskaita(b, meistras), [b, meistras]);
  return (
    <div class="krastas-tarpai" style="max-width:820px">
      <h1>Ataskaita klientui</h1>
      {!meistras.vardas.trim() && <p class="pastaba">Įrašykite savo vardą: be jo ataskaita bus nepasirašyta.</p>}
      {be > 0 && <p class="pastaba">{be === 1 ? 'Vienas jūsų radinys' : `Jūsų radiniai (${be})`} be pavadinimo, todėl ataskaitoje {be === 1 ? 'jo' : 'jų'} nėra. <a href={`#/b/${b.id}/apziura`}>Pavadinti</a></p>}
      <section class="blokas forma">
        <div class="laukas"><label for="isvada">Jūsų išvada klientui</label><textarea id="isvada" maxLength={3000} style="min-height:110px" value={u.isvada} placeholder="Keliais sakiniais: kas svarbiausia ir ką daryti pirmiausia" onInput={(e) => uzs(b, { isvada: e.currentTarget.value })} /></div>
        <TekstoLaukas pav="Klientas" v={u.klientas} keisti={(klientas) => uzs(b, { klientas })} />
        <TekstoLaukas pav="Adresas" v={b.vieta} keisti={(vieta) => keistiBusta(b.id, { vieta })} />
        <div class="laukas"><label for="ap-data">Apžiūros data</label><div class="ivestis"><input id="ap-data" type="date" value={u.data} min="2000-01-01" max="2100-12-31" onInput={(e) => { const d = e.currentTarget.value; if (/^20\d\d-\d\d-\d\d$/.test(d)) uzs(b, { data: d }); }} /></div></div>
        <div class="pora"><SkLaukas pav="Statybos metai" vnt="m." po={0} v={b.metai} klaida={b.metai && (b.metai < 1700 || b.metai > new Date().getFullYear() + 5) ? 'Patikrinkite metus.' : null} keisti={(metai) => keistiBusta(b.id, { metai })} /><SkLaukas pav="Plotas" vnt="m²" v={b.plotas} keisti={(plotas) => keistiBusta(b.id, { plotas })} /></div>
        {keisti ? <Apie m={meistras} /> : <button class="nuoroda" onClick={() => nustK(true)}>Pasirašo: {meistras.vardas}. Pakeisti</button>}
      </section>
      <PdfMygtukai a={a} failoVardas={`apziura-${u.data}.pdf`} />
      <Lapai a={a} />
    </div>
  );
}
