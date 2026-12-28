import { useEffect, useRef, useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { keistiFinansus, naujasBustas, pridetiBusta } from '../duomenys/saugykla';
import { euraiTiksliai, intervalas, skaicius } from '../skaiciai/formatas';
import { greitasAtsakymas, isTukst, LAIKAI, type Greiti } from '../skaiciai/greitas';
import { IsKur } from './Nuosprendis';
import { Atsakomybe, Pasirinkimas, Rulete, Skaicius, SkLaukas, TekstoLaukas } from '../ui/komponentai';
import { TIPAS } from '../ui/zodynas';

const BUKLES: [Bustas['bukle'], string][] = [['naujas', 'Nauja'], ['tvarkingas', 'Tvarkinga'], ['kosmetinis', 'Kosmetinis'], ['kapitalinis', 'Kapitalinis'], ['daline', 'Dalinė apdaila'], ['nezinoma', 'Nežinau']];
const TUSCIA: Greiti = { tipas: 'butas', kaina: null, plotas: null, laikas: 'nezinau', bukle: 'nezinoma' };
// Išeinant pasižiūrėti šaltinių ir grįžus įrašyti laukai lieka.
let juodrastis = TUSCIA, juodrKaina: number | null = null;

/** Penki laukai žmogui, stovinčiam prie skelbimo. Atsakymas atsiranda iš karto ir siaurėja su kiekvienu paspaudimu. */
export function Greitai({ f, ik }: { f: Finansai; ik: Ikainiai }) {
  const [g, nustG] = useState(juodrastis), [ivesta, nustI] = useState(juodrKaina), [metai, nustM] = useState<number | null>(null), [vieta, nustV] = useState(''), r = useRef<HTMLFormElement>(null), siemet = new Date().getFullYear();
  const k = (p: Partial<Greiti>) => nustG((x) => (juodrastis = { ...x, ...p }));
  const ivestys = () => [...r.current!.querySelectorAll<HTMLInputElement>('input[inputmode]')];
  useEffect(() => { if (!g.kaina) ivestys()[0]?.focus({ preventScroll: true }); }, []);
  const a = greitasAtsakymas(g, f, ik), blogiMetai = metai !== null && (metai < 1500 || metai > siemet + 5);
  const kKlaida = g.kaina !== null && g.kaina < 3000 ? 'Ar nepraleidote nulių?' : null, pKlaida = g.plotas !== null && (g.plotas < 5 || g.plotas > 2000) ? 'Plotas būna nuo 5 iki 2 000 m².' : null;
  const pilna = a && !kKlaida && !pKlaida;
  const irasyti = () => { const id = pridetiBusta(naujasBustas({ vieta: vieta.trim(), tipas: g.tipas, kaina: g.kaina, plotas: g.plotas, bukle: g.bukle, metai: blogiMetai ? null : metai })); juodrastis = TUSCIA; juodrKaina = null; location.hash = `#/b/${id}/kaina`; };
  return (
    <div class="stulpeliai du greitai">
      <form ref={r} class="blokas forma" onSubmit={(e) => e.preventDefault()} onKeyDown={(e) => { if (e.key !== 'Enter' || !(e.target as HTMLElement).matches('input[inputmode]')) return; e.preventDefault(); const v = ivestys(), n = v[v.indexOf(e.target as HTMLInputElement) + 1]; n ? n.focus() : (e.target as HTMLElement).blur(); }}>
        <div><h1>Greitas atsakymas</h1><p class="maza"><a href="#/naujas">Turite skelbimo tekstą? Įklijuokite jį</a></p></div>
        <div class="pora">
          <SkLaukas pav="Kaina" vnt="€" v={ivesta} keisti={(n) => { nustI((juodrKaina = n)); k({ kaina: isTukst(n) }); }} pvz="89 000" pagalba={ivesta && g.kaina !== ivesta ? <>Skaičiuojame <b>{euraiTiksliai(g.kaina!)}</b></> : ivesta ? undefined : 'Užtenka rašyti 89'} klaida={kKlaida} />
          <SkLaukas pav="Plotas" vnt="m²" v={g.plotas} keisti={(plotas) => k({ plotas })} pvz="51" klaida={pKlaida} />
        </div>
        <Pasirinkimas pav="Ką parduoda" v={g.tipas} keisti={(tipas) => k({ tipas })} is={TIPAS} />
        <Pasirinkimas pav="Kada statytas" v={g.laikas} keisti={(laikas) => k({ laikas })} is={LAIKAI} />
        <Pasirinkimas pav="Būklė arba koks reikalingas remontas" v={g.bukle} keisti={(bukle) => k({ bukle })} is={BUKLES} />
      </form>
      {pilna ? <>
        <section class="rezultatas g-virsus" aria-live="polite">
          <h2 class="kas" style="font:600 17px/1.3 Barlow">Skaičiuokite ne su {euraiTiksliai(g.kaina!)}, o su</h2>
          <Skaicius e={a.viso} klase="didelis" />
          <dl class="du-sk"><div><dt>Per mėnesį{f.suPaskola ? ' su paskola' : ' be paskolos'}</dt><dd><Skaicius e={a.menuo}>{intervalas(a.menuo)}</Skaicius></dd></div><div><dt>Savų pinigų sandoriui</dt><dd><Skaicius e={a.savi} /></dd></div></dl>
          <button class="nuoroda" onClick={() => keistiFinansus({ suPaskola: !f.suPaskola })}>{f.suPaskola ? 'Perkate už savo pinigus?' : 'Perkate su paskola?'}</button>
          <IsKur ids={a.ikainiai} ik={ik} />
        </section>
        <section class="blokas g-apacia">
          {a.testas && !a.testas.telpa && <p class="pastaba blogai">Bankas tiek neduotų: įmokos būtų {skaicius(a.testas.dalis)} % pajamų, o riba {a.testas.riba} %.</p>}
          <Rulete kaina={g.kaina!} i={a.viso} />
          {a.klausti.length > 0 && <><h2>Ko paklausti paskambinus</h2><ol class="klausti">{a.klausti.map((x) => <li key={x}>{x}</li>)}</ol></>}
        </section>
        <section class="blokas tarpai pasilikti"><h2>Pasilikti šį būstą</h2><p>Remontui iš to: <Skaicius e={a.remontas} />. Įrašius būstą, bus galima atsakyti į klausimus, apžiūrėti su vedliu ir derėtis.</p>
          <TekstoLaukas pav="Miestas ir gatvė" v={vieta} keisti={nustV} pvz="Šiauliai, Tilžės g." pagalba="Bus būsto vardas. Pagal miestą patikslės šildymas ir nuoma." />
          <SkLaukas pav="Tikslūs statybos metai, jei matote" vnt="m." po={0} v={metai} keisti={nustM} pvz="1978" klaida={blogiMetai ? 'Patikrinkite metus.' : null} pagalba={g.laikas !== 'nezinau' && metai === null ? 'Be tikslių metų ruožas bus platesnis nei čia.' : undefined} />
          <button class="myg pagr plotis" onClick={irasyti}>Įrašyti būstą</button></section>
      </> : <section class="rezultatas g-virsus"><p>Įrašykite kainą ir plotą. Atsakymas pasirodys iš karto, o kiti trys laukai jį susiaurins.</p></section>}
      <Atsakomybe />
    </div>
  );
}
