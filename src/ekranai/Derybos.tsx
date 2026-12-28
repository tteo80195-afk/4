import { useState } from 'preact/hooks';
import type { Bustas } from '../tipai';
import { apvalinti, euraiTiksliai, eurai, ikiArba, intervalas, skaicius } from '../skaiciai/formatas';
import type { Suvestine } from '../skaiciai/viskas';
import type { Argumentas, Pasiulymas } from '../skaiciai/derybos';
import { keistiBusta } from '../duomenys/saugykla';
import { useNuotrauka } from '../duomenys/nuotraukos';
import { Atsakomybe, Ikona, kopijuoti, Skaicius, SkLaukas } from '../ui/komponentai';

const Mini = ({ id }: { id: string }) => { const u = useNuotrauka(id); return u ? <img src={u} alt="Radinio nuotrauka" style="width:88px;height:88px;object-fit:cover;border-radius:8px" /> : null; };

/** Kol nėra specialisto išvados, kainos nesiūlome: prašome leisti jam apžiūrėti. */
export function specialistoZinute(b: Bustas, s: Pasiulymas): string {
  return [`Laba diena, ačiū, kad aprodėte ${b.tipas === 'namas' ? 'namą' : 'butą'}.`, '', 'Prieš siūlydami kainą norėtume, kad specialistas apžiūrėtų:', ...reikiaSpecialisto(s).map((a) => `– ${a.tekstas.toLowerCase()}`), '', 'Kada būtų patogu atvykti?'].join('\n');
}
export const reikiaSpecialisto = (s: Pasiulymas) => s.argumentai.filter((a) => !a.verte && a.punktai.some((p) => p.svoris === 3));

/** Radiniai, kurių apimties dar nežinome. */
export const tikslintini = (s: Pasiulymas) => s.argumentai.flatMap((a) => a.tikslinti ?? []);

/** Tekste tik tie skaičiai, kurie rodomi ekrane. */
export function pasiulymoZinute(b: Bustas, s: Pasiulymas, suma: number): string {
  const su = s.argumentai.filter((a) => a.verte);
  const kl = tikslintini(s).map((p) => `– ${p.klausti}`), pradzia = `Laba diena, ačiū, kad aprodėte ${b.tipas === 'namas' ? 'namą' : 'butą'}.`;
  if (!su.length) return [pradzia, '', 'Prieš siūlydami kainą norėtume pasitikslinti:', ...kl, '', 'Ar galite atsakyti arba parodyti sąskaitas?'].join('\n');
  return [`${pradzia} Prašoma kaina ${euraiTiksliai(b.kaina!)}.`, '', 'Per apžiūrą radome darbų, kuriuos teks atlikti:',
    ...su.map((a) => `– ${a.punktai.map((p) => p.radinys.toLowerCase()).join(', ')}: ${ikiArba(a.verte!)}`),
    '',
    `Įvertinę darbus, siūlome ${euraiTiksliai(suma)}. Nuotraukas ir skaičiavimą galime atsiųsti.`, ...(kl.length ? ['', 'Dar norėtume pasitikslinti:', ...kl] : []), '', 'Ką manote?'].join('\n');
}

function Arg({ b, a }: { b: Bustas; a: Argumentas }) {
  const n = a.punktai.flatMap((p) => b.apziura[p.id]?.nuotraukos ?? []);
  return (
    <div class="radinys">
      <div class="eile" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><h3>{a.tekstas}</h3><b style="white-space:nowrap">{a.eilute && a.verte ? <Skaicius e={a.eilute}>{ikiArba(a.verte)}</Skaicius> : a.tikslinti?.length ? <span class="zyma">patikslinkite</span> : <span class="zyma">be kainos</span>}</b></div>
      {a.punktai.map((p) => <p key={p.id}>{p.radinys !== a.tekstas && `${p.radinys}. `}{b.apziura[p.id]?.pastaba ? <span class="pilka">„{b.apziura[p.id].pastaba}“</span> : null}</p>)}
      {a.kodelBe && <p class="pilka maza">{a.kodelBe}{a.gali && a.eilute && <> Viską keisti kainuotų <Skaicius e={a.eilute}>{intervalas(a.gali)}</Skaicius>.</>}</p>}
      {a.tikslinti?.map((p) => <div class="tikslinti" key={p.id}>{a.tikslinti!.length > 1 && <p class="maza">{p.radinys}</p>}<div class="eile greta" role="group" aria-label={`${p.radinys}: kiek darbo`}>
        {([['smulku', 'Smulku'], ['viskas', 'Keisti viską']] as const).map(([k, pav]) => <button class="myg" onClick={() => keistiBusta(b.id, (x) => ({ apziura: { ...x.apziura, [p.id]: { ...x.apziura[p.id], apimtis: k } } }))}>{pav}</button>)}</div></div>)}
      {n.length > 0 && <div class="eile" style="margin-top:8px">{n.map((x) => <Mini key={x} id={x} />)}</div>}
    </div>
  );
}

export function Derybos({ b, s }: { b: Bustas; s: Suvestine }) {
  const d = s.siulyti, stop = reikiaSpecialisto(d);
  const [sava, nust] = useState<number | null>(null), [m2, nustM2] = useState<number | null>(null), [nr, nustNr] = useState(0);
  const neaisku = tikslintini(d).length;
  const suma = sava ?? (d.pasiulymas ? apvalinti(d.pasiulymas.nuo) : 0);
  const t = stop.length ? specialistoZinute(b, d) : d.pasiulymas || neaisku ? pasiulymoZinute(b, d, suma) : '';
  return (
    <div class="stulpeliai du">
      <div class="krastas">
        <section class="rezultatas">
          <h1 class="kas" style="font:600 17px/1.3 Barlow">Kiek siūlyti</h1>
          {stop.length > 0 ? <><p class="didelis zodziai">Kainos dar nesiūlykite</p><p>{stop.map((a) => a.tekstas).join(', ')}: kol specialistas neapžiūrėjo, tikros sumos niekas nežino. Avanso nemokėkite.</p>
            {d.pasiulymas && <p class="maza pilka">Kiti rasti trūkumai kainuotų {ikiArba(d.suma)}. Tai dar ne pasiūlymas: brangiausio dalyko šioje sumoje nėra.</p>}</>
            : d.pasiulymas ? <><Skaicius e={d.pasiulymas} klase="didelis" /><p>Prašo {euraiTiksliai(b.kaina!)}. Rasti trūkumai kainuotų {ikiArba(d.suma)}.{neaisku > 0 && ' Kitų radinių apimtis dar neaiški, todėl čia jų nėra: atsakykite prie argumentų.'}</p></>
            : neaisku ? <><p class="didelis zodziai">Pirma patikslinkite</p><p>Trūkumų radote, bet nežinia, ar tai smulkmenos, ar reikės viską keisti. Atsakykite prie kiekvieno argumento, ir atsiras suma. Žinutėje pardavėjui kol kas tik klausimai.</p></>
            : <><p class="didelis" style="text-decoration:none">0 € nuolaidos</p><p>{s.riz.patikrinta === 0 ? 'Apžiūra dar neatlikta, todėl argumentų nuolaidai neturime.' : d.argumentai.length ? 'Trūkumų radote, bet nė vieno kainos nežinome. Gavę sąmatas, įrašykite jas apžiūroje.' : 'Apžiūroje trūkumų neradote, todėl pagrindo prašyti nuolaidos programa nemato.'}</p></>}
        </section>
        <section class="blokas"><h2>Argumentai</h2>
          {d.argumentai.length ? d.argumentai.map((a) => <Arg key={a.id} b={b} a={a} />) : <p class="pilka">Argumentai atsiranda iš apžiūros: kiekvienas „Blogai“ su žinoma taisymo kaina.</p>}
          <a class="myg plotis" style="margin-top:14px" href={`#/b/${b.id}/apziura`}>{s.riz.patikrinta ? 'Papildyti apžiūrą' : 'Pradėti apžiūrą'}</a>
        </section>
      </div>
      <div class="krastas">
        {t && <section class="blokas tarpai"><h2>Žinutė pardavėjui</h2>
          {!stop.length && d.pasiulymas && <SkLaukas pav="Kokią sumą rašyti" vnt="€" v={sava} keisti={nust} po={0} pvz={skaicius(suma)} pagalba={`Pradėkite nuo ${eurai(d.pasiulymas.nuo)}. Pagal radinius neverta viršyti ${eurai(d.pasiulymas.iki)}.`} />}
          <p class="tekstas-ziniutei">{t}</p><button class="myg pagr plotis" onClick={() => kopijuoti(t)}>Kopijuoti žinutę</button></section>}
        <section class="blokas tarpai"><h2>Pasitreniruokite</h2><p>Programa vaidina pardavėją ir sako šešias dažnas frazes. Atsakymuose jūsų radiniai ir sumos.</p><a class="myg plotis" href={`#/b/${b.id}/repeticija`}>Derybų repeticija</a></section>
        <section class="blokas tarpai"><h2>Panašūs skelbimai</h2>
          <p>Rinkos kainos mes nežinome. Suraskite 3–5 panašius būstus tame pačiame rajone ir įrašykite jų kainą už m².</p>
          <SkLaukas key={nr} pav="Panašaus būsto kaina" vnt="€/m²" v={m2} keisti={nustM2} pvz="1 750" po={0} klaida={m2 !== null && (m2 < 100 || m2 > 20000) ? 'Kaina už m² būna nuo 100 iki 20 000 €.' : null} />
          <button class="myg plotis" disabled={m2 === null || m2 < 100 || m2 > 20000} onClick={() => { keistiBusta(b.id, { panasus: [...b.panasus, m2!].slice(-20) }); nustM2(null); nustNr(nr + 1); }}><Ikona v="pliusas" d={20} /> Pridėti</button>
          {b.panasus.length > 0 && <ul>{b.panasus.map((x, i) => <li style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--linija)">{skaicius(x)} €/m²<button class="ikonos-m" aria-label={`Ištrinti ${x} €/m²`} onClick={() => keistiBusta(b.id, { panasus: b.panasus.filter((_, k) => k !== i) })}><Ikona v="uzdaryti" d={18} /></button></li>)}</ul>}
          {d.panasus && <p class="pastaba pilk">Šis būstas kainuoja {skaicius(b.kaina! / b.plotas!)} €/m², jūsų surastų vidurys {skaicius(d.panasus.vidurkis)} €/m². {Math.abs(d.panasus.skirtumasProc) < 3 ? 'Skiriasi mažai.' : `Šis ${d.panasus.skirtumasProc > 0 ? 'brangesnis' : 'pigesnis'} ${skaicius(Math.abs(d.panasus.skirtumasProc))} %.`}{b.panasus.length < 3 && ' Su mažiau nei trimis pavyzdžiais tai dar ne argumentas.'}</p>}
        </section>
      </div>
      <Atsakomybe papildomai="Į sumą įeina tik jūsų pažymėti trūkumai. Ar pardavėjas nusileis, programa nežino." />
    </div>
  );
}
