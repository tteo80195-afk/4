import type { Bustas, Ikainiai } from '../tipai';
import { saltiniuSakinys, tiesaTikJei, type Nuosprendis as N } from '../skaiciai/nuosprendis';
import type { Suvestine } from '../skaiciai/viskas';

/** Žmogiškas atsakymas prieš visus skaičius. */
export const Nuosprendis = ({ v, atsakyti }: { v: N; atsakyti?: (id: string) => void }) => (
  <div class={`nuosprendis ${v.tipas}`}><p class="sakinio">{v.tekstas}</p><p class="maza">{v.kodel}{v.suzinoti.length > 0 && ` ${v.suzinoti.length > 1 ? 'Sužinokite du dalykus:' : 'Sužinokite:'}`}</p>
    {v.suzinoti.length > 0 && <ol>{v.suzinoti.map((x) => <li key={x.tekstas}>{x.id.startsWith('n_') && atsakyti ? <button class="nuoroda" onClick={() => atsakyti(x.id)}>{x.tekstas}</button> : <a href={x.nuoroda}>{x.tekstas}</a>}</li>)}</ol>}</div>);

/** Klaidingo saugumo stabdis: kada mažesnė suma teisinga. */
export function TiesaTikJei({ b, s, ik, pav = 'Mažesnė suma teisinga tik jei:' }: { b: Bustas; s: Suvestine; ik: Ikainiai; pav?: string }) {
  const x = tiesaTikJei(b, s, ik); if (!x.length) return null;
  return <section class="blokas"><h2>{pav}</h2><ul class="salygos">{x.map((q) => <li key={q.id}><span>{q.tekstas}</span><b>Jei ne: {q.kiek}</b></li>)}</ul></section>;
}

/** Iš kur skaičius: viena eilutė prie pagrindinio rezultato. */
export const IsKur = ({ ids, ik }: { ids: string[]; ik: Ikainiai }) => { const x = saltiniuSakinys(ids, ik); return <p class="maza iskur">{x.tekstas} Tikrinta {x.data}. <a href="#/ikainiai">Žiūrėti šaltinius</a></p>; };
