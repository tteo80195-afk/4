import { useState } from 'preact/hooks';
import type { Bustas, Finansai, Ikainiai } from '../tipai';
import { keistiBusta, keistiFinansus } from '../duomenys/saugykla';
import { apvalinti, eurai } from '../skaiciai/formatas';
import { pritaikyti, siaurinimai, type Pokytis, type Siaurinimas } from '../skaiciai/siaurina';
import { ATSAKOMYBE, Ikona, Lapas, pranesti, SkLaukas } from '../ui/komponentai';

/** „daugiausia 38 000 €“: vienas skaičius, kad niekas jo nepalaikytų darbo kaina. */
export const siaures = (s: Siaurinimas) => `${apvalinti(s.nuo) === apvalinti(s.iki) ? 'maždaug' : 'daugiausia'} ${eurai(s.iki)}`;

export function Atsakyti({ b, s, uzdaryti }: { b: Bustas; s: Siaurinimas; uzdaryti: () => void }) {
  const [n, nust] = useState<number | null>(null);
  const irasyti = (p: Pokytis) => {
    if (p.bustas || p.radinys) keistiBusta(b.id, (x) => { const { apziura } = pritaikyti(x, {} as Finansai, p).b; return { ...p.bustas, apziura }; });
    if (p.finansai) keistiFinansus(p.finansai);
    uzdaryti(); pranesti('Įrašyta, ruožas perskaičiuotas.');
  };
  return (
    <Lapas pav={s.klausimas} uzdaryti={uzdaryti}>
      <p>{s.kur}</p>
      {s.laukas ? <form class="tarpai" onSubmit={(e) => { e.preventDefault(); if (n !== null) irasyti(s.laukas!.i(n)); }}>
        <SkLaukas pav={s.laukas.pav} vnt={s.laukas.vnt} v={n} nulis={s.laukas.nulis} pvz={s.laukas.pvz} keisti={nust} />
        <button class="myg pagr plotis" disabled={n === null}>Įrašyti</button>
        <p class="maza pilka">Atsakymas patikslins 10 metų sumą {siaures(s)}.</p>
      </form> : <div class="pasirinkti">{s.atsakymai.map((a) => <button class="myg plotis" onClick={() => irasyti(a.pokytis)}>{a.pav}</button>)}</div>}
      <p class="atsakomybe">{ATSAKOMYBE}</p>
    </Lapas>
  );
}

/** Trys klausimai, kurių atsakymas labiausiai sumažintų ruožą. Atsakyti galima čia pat. */
export function Siaurinti({ b, f, ik }: { b: Bustas; f: Finansai; ik: Ikainiai }) {
  const [id, nust] = useState<string | null>(null), s = siaurinimai(b, f, ik), a = s.find((x) => x.id === id);
  if (!s.length) return null;
  return (
    <section class="blokas">
      <h2>Ką sužinoti, kad suma būtų tikslesnė</h2>
      <p class="maza pilka">Sužinokite, paspauskite ir įrašykite. Viršuje suma iš karto pasikeis.</p>
      <ol class="siaurinti">{s.slice(0, 3).map((x) => <li key={x.id}><button onClick={() => nust(x.id)}><span><span class="kl-t">{x.klausimas}</span><br /><span class="maza pilka">patikslins 10 metų sumą {siaures(x)}</span></span><Ikona v="atgal" d={18} /></button></li>)}</ol>
      {a && <Atsakyti key={a.id} b={b} s={a} uzdaryti={() => nust(null)} />}
    </section>
  );
}
