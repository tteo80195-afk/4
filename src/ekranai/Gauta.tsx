import { useMemo } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { naujasBustas, pridetiBusta } from '../duomenys/saugykla';
import { gresia } from '../apziura/vardai';
import { euraiTiksliai } from '../skaiciai/formatas';
import { skaitytiKoda } from '../skaiciai/nuoroda';
import { naudotiIkainiai, nuosprendis } from '../skaiciai/nuosprendis';
import { IsKur, Nuosprendis as Verdiktas } from './Nuosprendis';
import { suvestine, type Suvestine } from '../skaiciai/viskas';
import { Atsakomybe, Rulete, Skaicius } from '../ui/komponentai';
import { trumpai, vardas } from '../ui/zodynas';
import { apziurosBusena, daugiauNeiSkelbime } from './Dalintis';
import { isKartoEilute, laikotarpioEilute, menesioEilute } from './Kaina';

function skaityti(kodas: string, ik: Ikainiai): { b: Bustas; f: Finansai; s: Suvestine } | null {
  const g = skaitytiKoda(kodas);
  if (!g) return null;
  try { const s = suvestine(g.b, g.f, ik); return [s.tk.isKarto, s.tk.laikotarpis[10].viso, menesioEilute(s)].every((x) => Number.isFinite(x.nuo) && Number.isFinite(x.iki)) ? { ...g, s } : null; } catch { return null; }
}

/** Ką mato žmogus, gavęs nuorodą. Kol pats nepaspaudžia, jo įrenginyje nieko neįrašome. */
export function Gauta({ kodas, ik }: { kodas: string; ik: Ikainiai }) {
  const g = useMemo(() => skaityti(kodas, ik), [kodas, ik]);
  if (!g) return <div class="tarpai"><h1>Nuoroda neveikia</h1><p>Ji sugadinta arba nukopijuota ne visa. Paprašykite atsiųsti dar kartą.</p><a class="myg" href="#/">Į pradžią</a></div>;
  const { b, f, s } = g, be = new Set(s.ap.beKainos.map((p) => p.id));
  const v = { ...nuosprendis(b, f, ik, s), suzinoti: [] };
  const irasyti = () => { const { id, sukurta, pakeista } = naujasBustas(); location.hash = `#/b/${pridetiBusta({ ...b, id, sukurta, pakeista })}/kaina`; };
  return (
    <div class="krastas-tarpai" style="max-width:820px">
      <div class="tarpai"><h1>Jums atsiuntė būsto skaičiavimą</h1>
        <p><b>{b.pavadinimas || b.vieta ? vardas(b) : b.tipas === 'namas' ? 'Namas' : 'Butas'}</b>{trumpai(b) && <span class="pilka"> · {b.pavadinimas && b.vieta ? `${b.vieta} · ` : ''}{trumpai(b)}</span>}</p></div>
      <section class="rezultatas">
        <Verdiktas v={v} />
        <h2 class="kas" style="font:600 17px/1.3 Barlow">Tikroji pirkimo kaina</h2>
        <Skaicius e={isKartoEilute(s)} klase="didelis" />
        <p class="maza">Skelbime {euraiTiksliai(s.tk.kaina)}. {daugiauNeiSkelbime(s)}</p>
        {be.size > 0 && <p class="maza"><b>Šioje sumoje nėra: {s.ap.beKainos.map((p) => p.radinys.toLowerCase()).join(', ')}.</b> Kainos nežinome, ji gali būti didelė.</p>}
        <dl class="du-sk"><div><dt>Per 10 metų</dt><dd><Skaicius e={laikotarpioEilute(s, 10)} /></dd></div><div><dt>Per mėnesį{f.suPaskola ? ' su paskola' : ' be paskolos'}</dt><dd><Skaicius e={menesioEilute(s)} /></dd></div></dl>
        <Rulete kaina={s.tk.kaina} i={s.tk.isKarto} />
        <IsKur ids={naudotiIkainiai(s)} ik={ik} />
      </section>
      <section class="blokas"><h2>Rasti trūkumai</h2>
        {s.riz.blogi.length ? <div>{s.riz.blogi.map((p) => <div key={p.id} class="radinys"><h3>{p.radinys}</h3><p class="maza pilka">{gresia(p)}</p></div>)}</div> : s.riz.patikrinta > 0 && <p>Trūkumų nepažymėta.</p>}
        <p class="maza pilka" style="margin-top:12px">{apziurosBusena(s)}</p>
      </section>
      <div class="tarpai"><button class="myg pagr" onClick={irasyti}>Įsirašyti pas save</button>
        <p class="maza pilka">Siuntėjo pajamų ir santaupų nuorodoje nėra, todėl ar jam užteks pinigų, čia nesimato. Jūsų paskolos nustatymų nekeičiame, todėl įrašius sumos gali šiek tiek skirtis.</p></div>
      <Atsakomybe papildomai="Skaičiai yra apytiksliai ruožai pagal siuntėjo įvestus duomenis ir viešus įkainius." />
    </div>
  );
}
