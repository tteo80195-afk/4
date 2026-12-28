import type { Bustas } from '../tipai';
import { dokumentai, klausimai } from '../apziura/klausimai';
import { isnarstyti } from '../skaiciai/skelbimas';
import { keistiBusta } from '../duomenys/saugykla';
import { Atsakomybe, kopijuoti, Pasirinkimas } from '../ui/komponentai';

const rasyti = (b: Bustas, id: string, p: Bustas['klausimai'][string]) => keistiBusta(b.id, (x) => ({ klausimai: { ...x.klausimai, [id]: { ...x.klausimai[id], ...p } } }));

export function zinute(b: Bustas): string {
  const k = klausimai(b).filter((x) => !b.klausimai[x.id]?.gauta), d = dokumentai(b).filter((x) => !b.klausimai[`d_${x.id}`]?.gauta && x.id !== 'preliminari');
  return ['Laba diena, domina jūsų parduodamas būstas. Prieš apsisprendžiant norėčiau pasitikslinti:', '', ...k.map((x, i) => `${i + 1}. ${x.tekstas}`),
    ...(d.length ? ['', 'Taip pat praverstų šie dokumentai:', ...d.map((x) => `– ${x.pav}`)] : []), '', 'Ačiū!'].join('\n');
}

export function Klausimai({ b }: { b: Bustas }) {
  const k = klausimai(b), d = dokumentai(b);
  const gauta = (id: string) => !!b.klausimai[id]?.gauta;
  const liko = k.filter((x) => !gauta(x.id)).length + d.filter((x) => !gauta(`d_${x.id}`)).length;
  const stabdo = new Set(isnarstyti(b.skelbimas).signalai.filter((x) => x.svoris === 3).map((x) => `s_${x.id}`));
  const t = zinute(b);
  const dalintis = async () => { if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } } await kopijuoti(t); };
  return (
    <div class="krastas-tarpai">
      <div><h1>Klausimai ir dokumentai</h1><p class="pilka">Sąrašas sudarytas šiam būstui: pagal pastato tipą, skelbimą ir tai, ko nepavyko pamatyti apžiūroje. Liko {liko}.</p></div>
      <div class="eile"><button class="myg pagr" onClick={() => kopijuoti(t)}>Kopijuoti viską į žinutę</button>{'share' in navigator && <button class="myg" onClick={dalintis}>Siųsti</button>}</div>
      <div class="stulpeliai du lygus">
        <div class="krastas">{[...new Set(k.map((x) => x.grupe))].map((g) => <section class="blokas"><h2>{g}</h2>
          {k.filter((x) => x.grupe === g).map((x) => <div class="kl" key={x.id}>
            <label class="varnele"><input type="checkbox" checked={gauta(x.id)} onChange={(e) => rasyti(b, x.id, { gauta: e.currentTarget.checked })} /><span>{x.tekstas}{x.kodel && <><br /><span class="maza pilka">{x.kodel}</span></>}</span></label>
            {(gauta(x.id) || b.klausimai[x.id]?.atsakymas) && <div class="ivestis"><input type="text" aria-label="Pardavėjo atsakymas" placeholder="Ką atsakė pardavėjas" maxLength={300} value={b.klausimai[x.id]?.atsakymas ?? ''} onInput={(e) => rasyti(b, x.id, { atsakymas: e.currentTarget.value })} /></div>}
            {gauta(x.id) && stabdo.has(x.id) && <Pasirinkimas pav="Ar tai jau išspręsta?" v={b.klausimai[x.id]?.isvada ?? ''} keisti={(v) => rasyti(b, x.id, { isvada: v || undefined })} is={[['taip', 'Išspręsta'], ['ne', 'Dar ne'], ...(x.id === 's_arestas' ? [['hipoteka', 'Tik banko hipoteka'] as const] : [])]} />}
          </div>)}
        </section>)}</div>
        <section class="blokas"><h2>Dokumentai</h2>
          {d.map((x) => <div class="kl" key={x.id}><label class="varnele"><input type="checkbox" checked={gauta(`d_${x.id}`)} onChange={(e) => rasyti(b, `d_${x.id}`, { gauta: e.currentTarget.checked })} />
            <span><b>{x.pav}</b><br />{x.ko}<br /><span class="maza pilka">{x.kas}{x.kaina && ` Kaina: ${x.kaina}.`}</span></span></label></div>)}
        </section>
      </div>
      <Atsakomybe papildomai="Tai ir ne teisinė konsultacija: sutartį prieš pasirašant turi perskaityti notaras arba teisininkas." />
    </div>
  );
}
