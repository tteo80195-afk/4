import { useEffect, useState } from 'preact/hooks';
import type { Bustas, Eilute, Finansai } from '../tipai';
import { apvalinti, eurai, euraiTiksliai, intervalas, skaicius, tikslus } from '../skaiciai/formatas';
import type { Metai } from '../skaiciai/kaina';
import { kasPlatina, saviSandoriui, type Suvestine } from '../skaiciai/viskas';
import { keistiIkaini } from '../duomenys/saugykla';
import type { Ikainiai, Intervalas } from '../tipai';
import { priesSprendziant } from '../skaiciai/svarbiausia';
import { naudotiIkainiai, nuosprendis } from '../skaiciai/nuosprendis';
import { IsKur, Nuosprendis, TiesaTikJei } from './Nuosprendis';
import { Atsakyti, Siaurinti } from './Siaurinti';
import { Dalintis } from './Dalintis';
import { Jautrumas } from './Jautrumas';
import { Prielaidos } from './Prielaidos';
import { Atsakomybe, Perjungiklis, Rulete, Saskaita, Skaicius, SkLaukas } from '../ui/komponentai';

export const isKartoEilute = (s: Suvestine): Eilute => ({
  id: 'iskarto', pav: 'Tikroji pirkimo kaina', vnt: '€', ...s.tk.isKarto, formule: `skelbimo kaina + pirkimo išlaidos + remontas${s.tk.sklypas ? ' + namo ir sklypo išlaidos' : ''}`,
  zingsniai: [{ pav: 'Skelbimo kaina', reiksme: euraiTiksliai(s.tk.kaina) }, { pav: 'Pirkimo išlaidos', reiksme: intervalas(s.tk.pirkimas) }, { pav: 'Remontas', reiksme: intervalas(s.tk.remontas) }, ...(s.tk.sklypas ? [{ pav: 'Namas ir sklypas', reiksme: intervalas(s.tk.sklypas) }] : [])],
  ikainiai: [], pastaba: 'Palankus atvejis: viskas, ko nežinome, tvarkinga ir pigu. Blogas: viską reikia keisti ir brangiai. Tikrovė dažniausiai per vidurį.',
});
export const laikotarpioEilute = (s: Suvestine, n: Metai): Eilute => {
  const l = s.tk.laikotarpis[n];
  return {
    id: `viso${n}`, pav: `Tikroji kaina per ${n} metų`, vnt: '€', ...l.viso, formule: 'tikroji pirkimo kaina + viskas, ką sumokėsite gyvendami',
    zingsniai: [{ pav: 'Tikroji pirkimo kaina', reiksme: intervalas(s.tk.isKarto) }, ...l.eilutes.eilutes.map((e) => ({ pav: e.pav, reiksme: intervalas(e) }))],
    ikainiai: [], pastaba: 'Paskolos grąžinimas antrą kartą nepridedamas: jis jau yra būsto kainoje. Pridedamos tik palūkanos.',
  };
};

export const menesioEilute = (s: Suvestine): Eilute => ({
  id: 'menuo', pav: 'Mėnesio išlaidos', vnt: '€/mėn.', nuo: s.imoka.nuo + s.busto.nuo, iki: s.imoka.iki + s.busto.iki, formule: 'paskolos įmoka + būsto mokesčiai',
  zingsniai: [{ pav: s.imoka.pav, reiksme: intervalas(s.imoka) }, { pav: s.busto.pav, reiksme: intervalas(s.busto) }], ikainiai: [...s.imoka.ikainiai, ...s.busto.ikainiai],
});

function Brangimas({ g }: { g: Intervalas }) {
  const [a, nustA] = useState<number | null>(g.nuo), [z, nustZ] = useState<number | null>(g.iki);
  useEffect(() => { nustA(g.nuo); nustZ(g.iki); }, [g.nuo, g.iki]);
  const irasyti = (nuo: number | null, iki: number | null) => { nustA(nuo); nustZ(iki); if (nuo !== null && iki !== null && nuo <= iki) keistiIkaini('kainu_augimas', { nuo, iki }); };
  return <div class="pora" style="margin-top:12px"><SkLaukas pav="Palankiai" vnt="%" nulis maks={20} v={a} keisti={(v) => irasyti(v, z)} />
    <SkLaukas pav="Blogai" vnt="%" nulis maks={20} v={z} keisti={(v) => irasyti(a, v)} klaida={a !== null && z !== null && a > z ? 'Turi būti ne mažiau nei palankiai.' : null} /></div>;
}

export function Kaina({ b, f, s, ik }: { b: Bustas; f: Finansai; s: Suvestine; ik: Ikainiai }) {
  const [n, nust] = useState<Metai>(10);
  const { tk } = s, P = b.plotas!;
  const kiek = (x: number) => x - tk.kaina;
  const pokytis = { nuo: kiek(tk.isKarto.nuo), iki: kiek(tk.isKarto.iki) };
  // Kas jau pasakyta nuosprendyje, sąraše nekartojame.
  const v = nuosprendis(b, f, ik, s), visi = priesSprendziant(b, f, ik, s), jau = new Set(v.suzinoti.map((x) => (x.id === 'signalas' ? `s_` : x.id))), svarbu = visi.filter((x) => !jau.has(x.id) && !(jau.has('s_') && x.id.startsWith('s_')) && !(v.tipas === 'pinigai' && ['bankas', 'inasas', 'pinigai'].includes(x.id)));
  const [atid, nustAtid] = useState<string | null>(null), klaus = visi.find((x) => x.id === atid)?.siaurinti;
  const g = ik.kainu_augimas, plat = kasPlatina(s), be = s.ap.beKainos.filter((p) => p.svoris === 3).map((p) => p.radinys.toLowerCase());
  return (
    <div class="stulpeliai du">
      <div class="krastas">
        <section class="rezultatas">
          <Nuosprendis v={v} atsakyti={nustAtid} />
          <h1 class="kas" style="font:600 17px/1.3 Barlow">Tikroji pirkimo kaina</h1>
          <Skaicius e={isKartoEilute(s)} klase="didelis" />
          <p class="maza">Tai {intervalas(pokytis)} daugiau nei skelbime.{plat.length > 0 && <> Daugiausia lemia {plat.map((e, i) => <>{e.pav.toLowerCase()}: <span class="nl"><Skaicius e={e}>{intervalas(e)}</Skaicius>{i < plat.length - 1 ? ',' : '.'}</span>{i < plat.length - 1 && ' ir '}</>)}</>}</p>
          {be.length > 0 && <p class="maza"><b>Šioje sumoje nėra: {be.join(', ')}.</b> Kainos nežinome, ji gali būti didelė.</p>}
          <dl class="du-sk"><div><dt>Per 10 metų</dt><dd><Skaicius e={laikotarpioEilute(s, 10)} /></dd></div><div><dt>Per mėnesį</dt><dd><Skaicius e={menesioEilute(s)}>{intervalas(menesioEilute(s))}</Skaicius></dd></div>{f.suPaskola && <div class="visas"><dt>Savų pinigų sandoriui, be remonto</dt><dd><Skaicius e={saviSandoriui(s)} /></dd></div>}</dl>
          {svarbu.length > 0 && <><h2 class="pries">Prieš sprendžiant</h2>
            <ul class="svarbu">{svarbu.map((x) => <li key={x.id} class={x.svoris === 3 ? 'stop' : ''}><span>{x.tekstas}</span>{x.nuoroda ? <a class="myg" href={x.nuoroda}>{x.mygtukas}</a> : <button class="myg" onClick={() => nustAtid(x.id)}>{x.mygtukas}</button>}</li>)}</ul></>}
          <Rulete kaina={tk.kaina} i={tk.isKarto} />
          <IsKur ids={naudotiIkainiai(s)} ik={ik} />
          {klaus && <Atsakyti key={klaus.id} b={b} s={klaus} uzdaryti={() => nustAtid(null)} />}
        </section>
        <TiesaTikJei b={b} s={s} ik={ik} />
        <Siaurinti b={b} f={f} ik={ik} />
        <section class="blokas"><h2>Pirkimo išlaidos</h2><Saskaita grupe={tk.pirkimas} viso="Iš viso" /></section>
        <section class="blokas"><h2>Remontas</h2><Saskaita grupe={tk.remontas} viso="Iš viso" />
          {s.ap.beKainos.length > 0 && <p class="pastaba blogai">Neįskaičiuota, nes kainos nežinome: {s.ap.beKainos.map((p) => p.radinys.toLowerCase()).join('; ')}. Gavę meistro sąmatą, įrašykite ją <a href={`#/b/${b.id}/apziura`}>apžiūroje</a>.</p>}
        </section>
        {tk.sklypas && <section class="blokas"><h2>Namas ir sklypas</h2><p class="maza pilka">Ko perkant butą nebūna: vanduo, nuotekos, matavimai, dokumentai, patikros.</p><Saskaita grupe={tk.sklypas} viso="Iš viso" /></section>}
      </div>
      <div class="krastas">
        <section class="blokas">
          <div class="eile" style="justify-content:space-between"><h2>Gyvenimas jame</h2><Perjungiklis pav="Laikotarpis" v={n} keisti={nust} is={[[10, '10 metų'], [20, '20 metų']]} /></div>
          <Saskaita grupe={tk.laikotarpis[n].eilutes} viso={`Per ${n} metų`} />
          {s.energija?.veliau && apvalinti(s.energija.veliau.iki) !== apvalinti(s.busto.iki) && <p class="pastaba">Nuo {s.energija.nuo} keičiasi {s.energija.pav} kaina: per mėnesį išeitų <Skaicius e={menesioEilute({ ...s, busto: s.energija.veliau })}>{intervalas(menesioEilute({ ...s, busto: s.energija.veliau }))}</Skaicius> vietoj {intervalas(menesioEilute(s))}.</p>}
          {s.energija?.pasenes && <p class="pastaba blogai">Mėnesio sumoje {s.energija.pav} kaina sena. {s.energija.pasenes}</p>}
        </section>
        <section class="blokas">
          <h2>Viskas kartu per {n} metų</h2>
          <p style="font:600 36px/1.15 var(--sf)"><Skaicius e={laikotarpioEilute(s, n)} /></p>
          <p class="pilka">{b.tipas === 'namas' ? `Pirkimas, remontas, sklypas, šildymas${f.suPaskola ? ', priežiūra ir palūkanos' : ' ir priežiūra'}.` : `Pirkimas, remontas, šildymas${f.suPaskola ? ', bendrija ir palūkanos' : ' ir bendrija'}.`} Būstas po to lieka jūsų.</p>
        </section>
        <Jautrumas b={b} f={f} s={s} ik={ik} />
        <section class="blokas"><h2>Dar gali prisidėti</h2><p class="maza pilka">Į sumą viršuje neįtraukta: priklauso nuo jūsų sprendimų ir nuo to, kiek kas dar tarnaus.</p><Saskaita grupe={tk.galimos[n]} viso="Iš viso" />{tk.kaupimas && <p style="margin-top:12px">Kaupiamoji įmoka gali padidėti <span class="nl"><Skaicius e={tk.kaupimas}>iki {eurai(tk.kaupimas.iki)} per mėnesį</Skaicius>,</span> jei namas neturi ilgalaikio darbų plano ir jo būklė prasta.</p>}</section>
        {tk.rizika && <section class="blokas"><h2>Jei namą renovuotų</h2><p>Į sumą neįtraukta. Namas senas ir nerenovuotas. {tk.rizika.pav}, įmoka būtų <Skaicius e={tk.rizika} />, o šildymas atpigtų.</p></section>}
        <section class="blokas tarpai">
          <h2>Skelbimo kaina už m²</h2>
          <p><Skaicius e={{ id: 'm2', pav: 'Kaina už m²', vnt: '€/m²', nuo: tk.kaina / P, iki: tk.kaina / P, formule: 'skelbimo kaina ÷ plotas', zingsniai: [{ pav: 'Kaina', reiksme: euraiTiksliai(tk.kaina) }, { pav: 'Plotas', reiksme: `${tikslus(P)} m²` }], ikainiai: [] }}>{skaicius(tk.kaina / P)} €/m²</Skaicius>. Su remontu ir išlaidomis <Skaicius e={{ ...isKartoEilute(s), pav: 'Tikroji kaina už m²', vnt: '€/m²', nuo: tk.isKarto.nuo / P, iki: tk.isKarto.iki / P, formule: 'tikroji pirkimo kaina ÷ plotas' }} />.</p>
        </section>
        <Dalintis b={b} f={f} s={s} />
        <Prielaidos b={b} f={f} ik={ik} kas="kaina" />
        <details class="blokas"><summary>Kiek brangs šildymas ir mokesčiai?</summary>
          <p class="maza pilka">Niekas to nežino, todėl spręskite patys. Dabar skaičiuojame {tikslus(g.nuo)}–{tikslus(g.iki)} % per metus.</p>
          <Brangimas g={g} />
          {g.tipas === 'savas' && <button class="nuoroda" onClick={() => keistiIkaini('kainu_augimas', null)}>Grąžinti pradinę prielaidą</button>}
        </details>
      </div>
      <Atsakomybe papildomai="Skaičiai yra apytiksliai ruožai pagal jūsų įvestus duomenis ir viešus įkainius. Jie suapvalinti, todėl eilučių suma gali šiek tiek skirtis nuo „Iš viso“." />
    </div>
  );
}
