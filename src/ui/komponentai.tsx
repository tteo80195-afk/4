import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Eilute, Grupe, Ikainis, Intervalas } from '../tipai';
import { pasenes } from '../skaiciai/ikainiai';
import { apvalinti, intervalas, intervalasTiksliai, skaicius, skaityti } from '../skaiciai/formatas';

export const ATSAKOMYBE = 'Tai ne turto vertinimas ir ne finansinė konsultacija.';

const IKONOS: Record<string, string> = {
  kaina: 'M4 7h16M4 12h10M4 17h13', paskola: 'M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18', apziura: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 21 21',
  klausimai: 'M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4', daugiau: 'M5 12h.01M12 12h.01M19 12h.01', duomenys: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', derybos: 'M4 5h16v11H11l-4 4v-4H4zM8 10h8',
  dviese: 'M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 20c0-4 2.5-6 6-6s6 2 6 6M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.4c2.5.7 4 2.5 4 5.6',
  po: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8.5 15l2.5 2 4-4',
  repeticija: 'M3 5h11v8H8l-3 3v-3H3zM17 9h4v8h-2v3l-3-3h-5v-2',
  nuoma: 'M8.5 13a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM11.8 11.8 20 20M16 16l3-3', ataskaita: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6', uzdaryti: 'M6 6l12 12M18 6 6 18', atgal: 'M14 5l-7 7 7 7',
  foto: 'M4 8h4l1.5-2.5h5L16 8h4v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z', pliusas: 'M12 5v14M5 12h14',
};
export const Ikona = ({ v, d = 24 }: { v: string; d?: number }) => (
  <svg width={d} height={d} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={v === 'daugiau' ? 3.5 : 2} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={IKONOS[v]} /></svg>
);

// ---------- Paaiškinimas ----------
type Rodyti = (e: Eilute) => void;
let rodyti: Rodyti = () => {};
export const paaiskinti = (e: Eilute) => rodyti(e);

/** Iššokantis langas: naršyklės <dialog>, todėl Esc ir fokusas veikia savaime. */
export function Lapas({ pav, uzdaryti, children }: { pav: string; uzdaryti: () => void; children: ComponentChildren }) {
  const r = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => { const d = r.current!; d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={r} class="lapas" aria-labelledby={id} onClose={uzdaryti} onClick={(e) => { if (e.target === r.current) uzdaryti(); }}>
      <div class="uzd"><h2 id={id}>{pav}</h2><button class="ikonos-m" onClick={uzdaryti} aria-label="Uždaryti"><Ikona v="uzdaryti" /></button></div>
      <div class="vidus tarpai">{children}</div>
    </dialog>
  );
}

const TIPO_PAV = { faktas: 'teisės aktas ar įstaiga', apklausa: 'rinkos kainos', prielaida: 'prielaida', savas: 'jūsų įkainis' } as const;
export const TipoZyma = ({ i }: { i: Ikainis }) => <span class={`zyma ${i.prielaida ? 'prielaida' : ''}`}>{TIPO_PAV[i.tipas]}</span>;
const domenas = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

export function Saltiniai({ i }: { i: Ikainis }) {
  return (
    <p class="maza pilka">
      {i.saltiniai.length ? <>Šaltinis: {i.saltiniai.map((s, n) => <>{n > 0 && ', '}<a href={s} target="_blank" rel="noopener noreferrer">{domenas(s)}</a></>)}. </> : i.tipas === 'prielaida' ? 'Šaltinio nėra, tai mūsų prielaida. ' : ''}
      {i.tipas !== 'savas' && <span class="sk">Tikrinta {i.patikrinta}. </span>}{pasenes(i) && <b class="pasenes">{pasenes(i)} </b>}{i.pastaba}
    </p>
  );
}

export function PaaiskinimoVieta({ ik }: { ik: Record<string, Ikainis> }) {
  const [e, nustatyti] = useState<Eilute | null>(null);
  useEffect(() => { rodyti = nustatyti; const k = () => nustatyti(null); addEventListener('hashchange', k); return () => removeEventListener('hashchange', k); }, []);
  if (!e) return null;
  const ikainiai = [...new Set(e.ikainiai)].filter((id) => ik[id]);
  return (
    <Lapas pav={e.pav} uzdaryti={() => nustatyti(null)}>
      <p class="sk" style="font:600 34px/1.1 var(--sf)">{e.vnt === '%' ? intervalasTiksliai(e, '%', 1) : intervalas(e, e.vnt)}</p>
      {apvalinti(e.nuo) !== apvalinti(e.iki) && <p class="pilka maza">{e.kryptis === 'jokia' ? '' : e.kryptis === 'daugiau' ? 'Mažesnis skaičius blogu atveju, didesnis palankiu. ' : 'Mažesnis skaičius palankiu atveju, didesnis blogu. '}Suapvalinta.</p>}
      <div><h3>Kaip suskaičiuota</h3><p>{e.formule}</p></div>
      {e.zingsniai.length > 0 && <dl class="poros">{e.zingsniai.map((z) => <div><dt>{z.pav}</dt><dd>{z.reiksme}</dd></div>)}</dl>}
      {e.pastaba && <p class="pastaba">{e.pastaba}</p>}
      {ikainiai.length > 0 && (
        <div>
          <h3>Panaudoti įkainiai</h3>
          {ikainiai.map((id) => (
            <div class="ikainis">
              <div class="v"><span>{ik[id].pavadinimas}</span><b class="sk">{intervalasTiksliai(ik[id], ik[id].vienetas.split(' ')[0], 3)}</b></div>
              <div style="margin:4px 0"><TipoZyma i={ik[id]} /> <span class="maza pilka">{ik[id].vienetas}</span></div>
              <Saltiniai i={ik[id]} />
            </div>
          ))}
          <a class="nuoroda" style="display:inline-flex;align-items:center" href={`#/ikainiai/${ikainiai[0]}`}>Pakeisti įkainius</a>
        </div>
      )}
      <p class="atsakomybe">{ATSAKOMYBE}</p>
    </Lapas>
  );
}

/** Skaičius, kurį paspaudus parodoma, iš kur jis atsirado. */
export const Skaicius = ({ e, klase = '', children }: { e: Eilute; klase?: string; children?: ComponentChildren }) => (
  <button class={`skaicius sk ${klase}`} onClick={() => paaiskinti(e)} title="Paspauskite: kaip suskaičiuota"><span>{children ?? intervalas(e, e.vnt)}</span></button>
);

export function grupesEilute(g: Grupe, pav = g.pav): Eilute {
  return { id: g.id, pav, vnt: '€', nuo: g.nuo, iki: g.iki, formule: 'eilučių suma', zingsniai: g.eilutes.map((e) => ({ pav: e.pav, reiksme: intervalas(e) })), ikainiai: [], pastaba: 'Paspauskite atskirą eilutę, kad pamatytumėte jos įkainius ir šaltinius.' };
}

/** Sąskaita: pavadinimas, palankus ir blogas atvejis. Paspaudus eilutę atsiveria paaiškinimas. */
export function Saskaita({ grupe, viso }: { grupe: Grupe; viso: string }) {
  const eil = (e: Eilute, klase = '') => {
    const lygus = apvalinti(e.nuo) === apvalinti(e.iki);
    return (
      <tr class={`spaud ${klase}`} onClick={() => paaiskinti(e)}>
        <th scope="row"><button onClick={(x) => { x.stopPropagation(); paaiskinti(e); }}><span class="pavad">{e.pav.replace(/(\d) (?=met)/, '$1\u00a0')}</span></button></th>
        {lygus ? <td class="r sk" colSpan={2}>{skaicius(apvalinti(e.nuo))}</td> : <><td class="r sk">{skaicius(apvalinti(e.nuo))}</td><td class="r sk">{skaicius(apvalinti(e.iki))}</td></>}
      </tr>
    );
  };
  return (
    <table class="saskaita">
      <thead><tr><th scope="col">Eurais</th><th scope="col" class="r">palankiai</th><th scope="col" class="r">blogai</th></tr></thead>
      <tbody>{grupe.eilutes.map((e) => eil(e))}{eil(grupesEilute(grupe, viso), 'suma')}</tbody>
    </table>
  );
}

/** Ruletė: skelbimo kaina ir tikras ruožas ant tos pačios skalės. */
export function Rulete({ kaina, i, kainosPav = 'Skelbime' }: { kaina: number; i: Intervalas; kainosPav?: string }) {
  const min = Math.min(kaina, i.nuo) * 0.94, maks = Math.max(kaina, i.iki) * 1.03;
  const x = (v: number) => ((v - min) / (maks - min)) * 100;
  const k = x(kaina);
  return (
    <div class="rulete" role="img" aria-label={`${kainosPav} ${skaicius(kaina)} €, tikrasis ruožas ${intervalas(i)}`}>
      <div class="takas" /><div class="juosta" style={{ left: `${x(i.nuo)}%`, width: `${x(i.iki) - x(i.nuo)}%` }} />
      <div class="zyme" style={{ left: `${k}%` }} />
      <span class="etik" style={k < 55 ? { left: `${k}%`, top: 0, paddingLeft: 6 } : { right: `${100 - k}%`, top: 0, paddingRight: 6 }}>{kainosPav} <b class="sk">{skaicius(kaina)} €</b></span>
      <span class="etik pilka" style={{ right: 0, bottom: 0 }}>tikrasis ruožas</span>
    </div>
  );
}

// ---------- Formos ----------
export function SkLaukas({ pav, vnt, v, keisti, pagalba, pvz, nulis, klaida, po = 2, maks = 99999999 }: { pav: string; vnt?: string; v: number | null; keisti: (n: number | null) => void; pagalba?: ComponentChildren; pvz?: string; nulis?: boolean; klaida?: string | null; po?: number; /** Didesnio skaičiaus nepriimame ir tai pasakome */ maks?: number }) {
  const id = useId();
  const rodyk = (n: number | null) => (n === null ? '' : po === 0 && n < 10000 ? String(n) : String(+n.toFixed(po)).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d)(?:,|$))/g, ' '));
  const [t, nust] = useState(rodyk(v));
  const paskutinis = useRef(v);
  // Iš karto po piešimo, o ne vėliau: kitaip greitai rašant pavėlavęs senas skaičius ištrintų naują ženklą.
  useLayoutEffect(() => { if (v !== paskutinis.current) { paskutinis.current = v; nust(rodyk(v)); } }, [v]);
  const skaito = (s: string) => skaityti(s, !!vnt?.startsWith('€'));
  const n = skaito(t), bloga = t.trim() !== '' && n === null, perDaug = maks !== undefined && n !== null && n > maks;
  const zinia = bloga ? 'Įrašykite tik skaičių, pvz., 89 000.' : perDaug ? `Daugiausia ${rodyk(maks!)}. Palikome ankstesnį skaičių.` : klaida;
  return (
    <div class="laukas">
      <label for={id}>{pav}</label>
      <div class="ivestis">
        <input id={id} inputMode="decimal" autoComplete="off" value={t} placeholder={pvz && `pvz., ${pvz}`} aria-invalid={!!zinia} aria-describedby={`${id}p`}
          onInput={(e) => { const s = e.currentTarget.value; nust(s); const m = skaito(s); if ((s.trim() === '' || m !== null) && !(maks !== undefined && m !== null && m > maks)) { const g = m === 0 && !nulis ? null : m; paskutinis.current = g; keisti(g); } }}
          onBlur={() => { if (!bloga) nust(rodyk(n)); }} />
        {vnt && <span>{vnt}</span>}
      </div>
      <div id={`${id}p`}>{zinia ? <p class="klaida-t">{zinia}</p> : pagalba ? <p class="pagalba">{pagalba}</p> : null}</div>
    </div>
  );
}

export function TekstoLaukas({ pav, v, keisti, pvz, pagalba }: { pav: string; v: string; keisti: (s: string) => void; pvz?: string; pagalba?: string }) {
  const id = useId();
  return (
    <div class="laukas"><label for={id}>{pav}</label>
      <div class="ivestis"><input id={id} type="text" autoComplete="off" value={v} placeholder={pvz && (/^pvz/i.test(pvz) ? pvz : `pvz., ${pvz}`)} maxLength={90} onInput={(e) => keisti(e.currentTarget.value)} /></div>
      {pagalba && <p class="pagalba">{pagalba}</p>}
    </div>
  );
}

export function Pasirinkimas<T extends string>({ pav, v, keisti, is, pagalba }: { pav: string; v: T; keisti: (t: T) => void; is: readonly (readonly [T, string])[]; pagalba?: ComponentChildren }) {
  const n = useId();
  return (
    <fieldset class="laukas"><legend>{pav}</legend>
      <div class="pasirinkimai">{is.map(([k, p]) => <label key={k}><input type="radio" name={n} checked={v === k} onChange={() => keisti(k)} /><span>{p}</span></label>)}</div>
      {pagalba && <p class="pagalba">{pagalba}</p>}
    </fieldset>
  );
}

export const Perjungiklis = <T extends string | number>({ pav, v, keisti, is }: { pav: string; v: T; keisti: (t: T) => void; is: [T, string][] }) => (
  <div class="perjungiklis" role="group" aria-label={pav}>{is.map(([k, p]) => <button type="button" aria-pressed={v === k} onClick={() => keisti(k)}>{p}</button>)}</div>
);

export const Atsakomybe = ({ papildomai }: { papildomai?: string }) => <p class="atsakomybe">{ATSAKOMYBE} {papildomai ?? 'Skaičiai yra apytiksliai ruožai pagal jūsų įvestus duomenis ir viešus įkainius.'}</p>;

let pranesti_: (s: string) => void = () => {};
export const pranesti = (s: string) => pranesti_(s);
export function PranesimoVieta() {
  const [s, nust] = useState('');
  useEffect(() => { let t = 0; pranesti_ = (x) => { nust(x); clearTimeout(t); t = window.setTimeout(() => nust(''), 3500); }; const f = () => nust(''); document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f); }, []);
  return <div aria-live="polite">{s && <div class="pranesimas">{s}</div>}</div>;
}

export async function kopijuoti(t: string) {
  try { await navigator.clipboard.writeText(t); pranesti('Nukopijuota. Įklijuokite į žinutę.'); }
  catch {
    const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); pranesti(ok ? 'Nukopijuota. Įklijuokite į žinutę.' : 'Nepavyko nukopijuoti. Pažymėkite tekstą ranka.');
  }
}
export function atsisiusti(turinys: Blob, vardas: string) {
  const u = URL.createObjectURL(turinys), a = document.createElement('a');
  a.href = u; a.download = vardas; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
}
export type { JSX };
