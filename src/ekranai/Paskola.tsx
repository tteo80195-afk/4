import type { Eilute, Finansai, Ikainiai } from '../tipai';
import { apvalinti, euraiTiksliai, eurai, intervalas, skaicius, tikslus, zemyn } from '../skaiciai/formatas';
import { gyvenimoIslaidos, imokosEilute, likutis, linijinis, pirmaImoka } from '../skaiciai/paskola';
import { arUzteks, saviSandoriui, type Suvestine } from '../skaiciai/viskas';
import { keistiFinansus } from '../duomenys/saugykla';
import { Atsakomybe, paaiskinti, Pasirinkimas, Skaicius, SkLaukas } from '../ui/komponentai';

export function FinansuForma({ f, minimalus }: { f: Finansai; minimalus?: number }) {
  const k = keistiFinansus;
  return (
    <div class="forma">
      <Pasirinkimas pav="Kaip perkate" v={f.suPaskola ? 'taip' : 'ne'} keisti={(v) => k({ suPaskola: v === 'taip' })} is={[['taip', 'Su paskola'], ['ne', 'Už savo pinigus']]} />
      {f.suPaskola && <>
        <Pasirinkimas pav="Ar turite nekilnojamojo turto?" v={f.eile} keisti={(eile) => k({ eile })} is={[['pirmas', 'Ne, pirmas būstas'], ['turi', 'Turiu, bet be paskolos'], ['antra', 'Jau moku būsto paskolą']]}
          pagalba="Įskaitome viską, ką turite ar turėjote per 5 metus, net garažas ar žemė. Tas pats galioja kartu imančiam žmogui." />
        {f.eile === 'pirmas' && <Pasirinkimas pav="Ar esate jauna šeima?" v={f.jaunaSeima ? 'taip' : 'ne'} keisti={(v) => k({ jaunaSeima: v === 'taip' })} is={[['ne', 'Ne'], ['taip', 'Taip']]} pagalba="Abu iki 36 metų arba vaiką auginate vieni. Tada už pirmo būsto iki 120 000 € hipoteką notarui nemokate." />}
        <div class="pora">
          <SkLaukas pav="Pradinis įnašas" vnt="€" nulis v={f.pradinis} keisti={(pradinis) => k({ pradinis })} pvz={minimalus ? skaicius(minimalus) : ''} pagalba={minimalus ? `Tuščia: mažiausias galimas, ${euraiTiksliai(minimalus)}.` : undefined} />
          <SkLaukas pav="Trukmė" vnt="m." po={0} maks={30} v={f.terminas} keisti={(t) => t && t >= 1 && k({ terminas: t })} pagalba="Daugiausia 30 metų." />
        </div>
        <div class="pora">
          <SkLaukas pav="6 mėn. Euribor" vnt="%" nulis maks={20} v={f.euribor} keisti={(euribor) => k({ euribor })} pvz="3,16" pagalba="Tuščia: paskutinė žinoma reikšmė." />
          <SkLaukas pav="Banko marža" vnt="%" nulis maks={20} v={f.marza} keisti={(marza) => k({ marza })} pvz="1,2–1,9" pagalba="Tuščia: rinkos ruožas." />
        </div>
        <Pasirinkimas pav="Grąžinimo būdas" v={f.budas} keisti={(budas) => k({ budas })} is={[['anuitetas', 'Anuitetas: įmoka vienoda'], ['linijinis', 'Linijinis: įmoka mažėja']]} />
      </>}
      <>
        {!f.suPaskola && <SkLaukas pav="Šeimos pajamos į rankas" vnt="€/mėn." v={f.pajamos} keisti={(pajamos) => k({ pajamos })} pvz="2 400" />}
        <SkLaukas pav="Kitų paskolų įmokos" vnt="€/mėn." nulis v={f.kitosImokos} keisti={(kitosImokos) => k({ kitosImokos })} pvz="0" />
      </>
      <div class="pora">
        <SkLaukas pav="Kiek žmonių gyvens" v={f.asmenys} po={0} maks={12} keisti={(a) => a && k({ asmenys: a })} />
        <SkLaukas pav="Gyvenimo išlaidos be būsto" vnt="€/mėn." v={f.gyvenimas} keisti={(gyvenimas) => k({ gyvenimas })} pagalba="Tuščia: imame prielaidą žmogui." />
      </div>
    </div>
  );
}

const LRT = 'https://www.lrt.lt/naujienos/verslas/4/3111248/net-pirmajam-bustui-10-proc-pradinis-inasas-negarantuotas-svarbu-ka-ir-uz-kiek-perkate';
/** Banko riba tikrina tik pajamas. Ar liks pinigų remontui, matyti tik čia. */
const Uzteks = ({ s, f }: { s: Suvestine; f: Finansai }) => { const a = arUzteks(s, f.turiu); return (
  <section class="blokas tarpai"><h2>Ar užteks savų pinigų</h2>
    <SkLaukas pav="Kiek iš viso turite savų pinigų" vnt="€" nulis v={f.turiu} keisti={(turiu) => keistiFinansus({ turiu })} pvz="20 000" />
    {a ? <p class={`pastaba ${a.lygis}`}><b>{a.trumpai}.</b> {a.tekstas}</p> : <p class="maza pilka">Pasakysime, ar užteks sandoriui ir ar liks remontui.</p>}
  </section>); };

export function Paskola({ s, f, ik }: { s: Suvestine; f: Finansai; ik: Ikainiai }) {
  const { pg, testas: t, lieka, busto, tk } = s;
  const eil = [0, 1, 2, 3].map((p) => imokosEilute(pg, f.budas, p, f));
  const gyv = gyvenimoIslaidos(f, ik);
  const po = (e: Eilute): Eilute | null => (f.pajamos ? {
    id: 'po', pav: 'Lieka po įmokos ir būsto mokesčių', vnt: '€/mėn.', nuo: f.pajamos - e.iki - (f.kitosImokos ?? 0) - busto.iki, iki: f.pajamos - e.nuo - (f.kitosImokos ?? 0) - busto.nuo,
    formule: 'pajamos − įmoka − kitos įmokos − būsto mokesčiai', zingsniai: [{ pav: 'Pajamos', reiksme: euraiTiksliai(f.pajamos) }, { pav: e.pav, reiksme: intervalas(e, '€/mėn.') }, { pav: 'Kitos įmokos', reiksme: euraiTiksliai(f.kitosImokos ?? 0) }, { pav: 'Būsto mokesčiai', reiksme: intervalas(busto, '€/mėn.') }], ikainiai: busto.ikainiai,
  } : null);
  const lin = (p: number) => linijinis(pg.suma, p, pg.menesiu);
  const vidP = (pg.proc.nuo + pg.proc.iki) / 2;
  return (
    <div class="stulpeliai du">
      <div class="krastas">
        {f.suPaskola ? <>
          <section class="rezultatas">
            <h1 style="font:600 17px/1.3 Barlow">{f.budas === 'linijinis' ? 'Pirma mėnesio įmoka' : 'Mėnesio įmoka'}</h1>
            <Skaicius e={eil[0]} klase="didelis">{intervalas(eil[0])}</Skaicius>
            <p>Paskola {euraiTiksliai(pg.suma)}, įnašas {euraiTiksliai(pg.pradinis)}{pg.pradinisNumatytas ? ` (mažiausias galimas, ${pg.minProc}\u00a0%${pg.vertinimasMazesnis ? ' banko vertinimo ir skirtumas iki kainos' : ''})` : ''}, {tikslus(pg.menesiu / 12)} m., palūkanos {tikslus(pg.proc.nuo)}–{tikslus(pg.proc.iki)}{'\u00a0'}%.</p>
            <p>Savų pinigų sandoriui reikės <span class="nl"><Skaicius e={saviSandoriui(s)} />:</span> tai įnašas, notaras{s.tk.pirkimas.eilutes.some((e) => e.id === 'parkavimas' || e.id === 'sandeliukas') ? ', bankas ir atskirai perkama vieta automobiliui ar sandėliukas' : ' ir bankas'}. Remontui dar {intervalas(s.tk.remontas)}.</p>
            {pg.pradinis < pg.minimalus && <p class="pastaba blogai">Tokios paskolos bankas neduos: įnašas turi būti bent {euraiTiksliai(pg.minimalus)} ({pg.vertinimasMazesnis ? <>{pg.minProc}&nbsp;% banko vertinimo ir visas skirtumas iki kainos</> : <>{pg.minProc}&nbsp;%</>}).</p>}
            {pg.pradinis < tk.kaina * 0.15 && pg.pradinis >= pg.minimalus && <p class="pastaba" style="margin-top:12px">Bankas gali prašyti didesnio įnašo, jei būstas senas, atokus ar prastos būklės. Su 15&nbsp;% reikėtų {euraiTiksliai(tk.kaina * 0.15)}. <a href={LRT} target="_blank" rel="noopener noreferrer">Šaltinis: LRT</a></p>}
            {f.budas === 'linijinis' && <p class="pilka">Paskutinė įmoka bus {intervalas({ nuo: lin(pg.proc.nuo).paskutine, iki: lin(pg.proc.iki).paskutine })}.</p>}
          </section>
          <section class="blokas">
            <h2>Jei Euribor pakils</h2>
            <table class="saskaita">
              <thead><tr><th scope="col">Euribor</th><th scope="col" class="r">Įmoka, €</th>{f.pajamos ? <th scope="col" class="r">Lieka, €</th> : null}</tr></thead>
              <tbody>{eil.map((e, i) => { const l = po(e); return (
                <tr class="spaud" onClick={() => paaiskinti(e)}>
                  <th scope="row"><button onClick={(x) => { x.stopPropagation(); paaiskinti(e); }}><span class="pavad">{i ? `+${i} proc. p.` : 'Dabar'}</span></button></th>
                  <td class="r sk">{intervalas(e, '').trim()}</td>{l && <td class="r sk" style={l.nuo < gyv.nuo ? { color: 'var(--blogai)', fontWeight: 600 } : undefined}><Skaicius e={l}>{intervalas(l, '').trim()}</Skaicius></td>}
                </tr>); })}</tbody>
            </table>
            {f.pajamos ? <p class="maza pilka">Raudonai, kai blogu atveju lieka mažiau nei {eurai(gyv.nuo)} per mėnesį gyvenimo išlaidoms ({f.gyvenimas !== null ? 'jūsų įrašyta' : `prielaida ${f.asmenys} žm.`}).</p> : <p class="maza pilka">Įrašykite pajamas ir pamatysite, kiek liks išlaidoms.</p>}
            {f.euribor === null && <p class="maza pilka">Vien 2026 metais Euribor svyravo nuo {tikslus(ik.euribor6.nuo)} iki {tikslus(ik.euribor6.iki)}&nbsp;%.</p>}
          </section>
          <section class="blokas tarpai">
            <h2>Ar bankas duotų</h2>
            <SkLaukas pav="Šeimos pajamos į rankas" vnt="€/mėn." v={f.pajamos} keisti={(pajamos) => keistiFinansus({ pajamos })} pvz="2 400" />
            {t ? <>
              <p class={`pastaba ${t.telpa && t.inasasTinka ? 'gerai' : 'blogai'}`}>
                {t.telpa ? 'Pagal pajamas telpate į Lietuvos banko ribą.' : 'Pagal pajamas ši paskola per didelė.'}{!t.inasasTinka && ` Įnašas per mažas: reikia bent ${euraiTiksliai(pg.minimalus)}.`}
              </p>
              <dl class="poros">
                <div><dt>Visų įmokų dalis nuo pajamų</dt><dd><Skaicius e={{ id: 'dsti', pav: 'Įmokų dalis nuo pajamų', vnt: '%', nuo: t.dalis, iki: t.dalis, formule: '(nauja įmoka su testo palūkanomis + kitos įmokos) ÷ pajamos', zingsniai: [{ pav: 'Nauja įmoka testui', reiksme: `${tikslus(t.imoka)} € (${tikslus(t.proc)} %)` }, { pav: 'Kitos įmokos', reiksme: euraiTiksliai(f.kitosImokos ?? 0) }, { pav: 'Pajamos', reiksme: euraiTiksliai(f.pajamos!) }], ikainiai: ['dsti', 'dsti_norma'], pastaba: 'Bankas naują paskolą tikrina su ne mažesnėmis kaip 6 % palūkanomis, nors tikros mažesnės. Taip nuo 2026-08-01.' }}>{tikslus(t.dalis, 1)}&nbsp;%</Skaicius> iš&nbsp;{t.riba}&nbsp;%</dd></div>
                <div><dt>Didžiausia paskola</dt><dd><Skaicius e={{ id: 'maks', pav: 'Didžiausia paskola pagal pajamas', vnt: '€', nuo: t.maks, iki: t.maks, formule: 'paskola, kurios įmoka su testo palūkanomis dar telpa į ribą', zingsniai: [{ pav: 'Tikslus skaičius', reiksme: euraiTiksliai(Math.floor(t.maks)) }, { pav: 'Didžiausia nauja įmoka', reiksme: `${tikslus(t.maksImoka)} €` }, { pav: 'Testo palūkanos', reiksme: `${tikslus(t.proc)} %` }, { pav: 'Trukmė', reiksme: `${pg.menesiu} mėn.` }], ikainiai: ['dsti', 'dsti_norma', 'terminas'], pastaba: 'Bankas gali pasiūlyti ir mažiau: jis vertina darbo stažą, amžių, išlaikytinius.' }}>apie {euraiTiksliai(zemyn(t.maks))}</Skaicius></dd></div>
                <div><dt>Brangiausias būstas {f.pradinis === null ? 'su mažiausiu įnašu' : 'su jūsų įnašu'}</dt><dd><Skaicius e={{ id: 'maks_kaina', pav: 'Brangiausias būstas, kuriam užtektų', vnt: '€', nuo: t.maksKaina, iki: t.maksKaina, formule: f.pradinis === null ? 'didžiausia paskola ÷ (100 % − mažiausias įnašas)' : 'mažesnis iš dviejų: didžiausia paskola + įnašas arba įnašas ÷ mažiausias įnašo procentas', zingsniai: [{ pav: 'Didžiausia paskola', reiksme: euraiTiksliai(Math.floor(t.maks)) }, { pav: 'Įnašas', reiksme: f.pradinis === null ? `mažiausias, ${pg.minProc} %` : euraiTiksliai(f.pradinis) }, { pav: 'Mažiausias įnašo procentas', reiksme: `${pg.minProc} %` }], ikainiai: ['dsti', 'dsti_norma'], pastaba: 'Tai tik kaina skelbime. Pirkimo išlaidoms ir remontui pinigų reikia atskirai.' }}>apie {euraiTiksliai(zemyn(t.maksKaina))}</Skaicius></dd></div>
                <div><dt>Mažiausias įnašas šiam būstui</dt><dd style={pg.minimalus < 1e6 ? "white-space:nowrap" : ""}>{euraiTiksliai(pg.minimalus)}</dd></div>
              </dl>
              <p class="maza pilka">Galutinai sprendžia bankas. Jei pajamas gaunate užsienyje ar kita valiuta, pirma klauskite banko: taisyklės gali skirtis.</p>
            </> : <p class="maza pilka">Įrašius pajamas patikrinsime pagal nuo 2026-08-01 galiojančią ribą (ne daugiau kaip {ik.dsti.iki} % pajamų, skaičiuojant su {ik.dsti_norma.iki} % palūkanomis).</p>}
          </section>
          <details class="blokas"><summary>Vienoda įmoka (anuitetas) ar mažėjanti (linijinis)?</summary>
            <table class="saskaita"><thead><tr><th scope="col">Su {tikslus(vidP)} %</th><th scope="col" class="r">Anuitetas</th><th scope="col" class="r">Linijinis</th></tr></thead><tbody>
              <tr><th scope="row">Pirma įmoka</th><td class="r sk">{eurai(pirmaImoka(pg.suma, vidP, pg.menesiu, 'anuitetas'))}</td><td class="r sk">{eurai(lin(vidP).pirma)}</td></tr>
              <tr><th scope="row">Skola po 10 metų</th><td class="r sk">{eurai(likutis(pg.suma, vidP, pg.menesiu, 120, 'anuitetas'))}</td><td class="r sk">{eurai(likutis(pg.suma, vidP, pg.menesiu, 120, 'linijinis'))}</td></tr>
              <tr><th scope="row">Palūkanos iš viso</th><td class="r sk">{eurai(pirmaImoka(pg.suma, vidP, pg.menesiu, 'anuitetas') * pg.menesiu - pg.suma)}</td><td class="r sk">{eurai(lin(vidP).palukanos)}</td></tr>
            </tbody></table>
          </details>
        </> : <section class="rezultatas"><h1>Perkate be paskolos</h1><p>Palūkanų ir banko išlaidų neskaičiuojame. Iš karto reikės {intervalas(s.tk.isKarto)}.</p></section>}
        <Uzteks s={s} f={f} />
        {lieka && <section class="blokas"><h2>Kiek lieka išlaidoms</h2>
          <p class="lauzomas" style="font:600 36px/1.15 var(--sf)"><Skaicius e={lieka}>{intervalas(lieka)}</Skaicius></p>
          <p>per mėnesį, sumokėjus {f.suPaskola && 'įmoką ir '}<Skaicius e={busto}>būsto mokesčius ({intervalas(busto)})</Skaicius>.</p>
          <p class={`pastaba ${apvalinti(lieka.nuo) >= apvalinti(gyv.iki) ? 'gerai' : apvalinti(lieka.nuo) < apvalinti(gyv.nuo) ? 'blogai' : ''}`}>{apvalinti(lieka.nuo) >= apvalinti(gyv.iki) ? 'Net blogu atveju lieka daugiau, nei reikia gyvenimui.' : apvalinti(lieka.nuo) < apvalinti(gyv.nuo) ? `Blogu atveju neužtektų gyvenimui: reikia bent ${eurai(gyv.nuo)}.` : 'Blogu atveju būtų ankšta: atsargų beveik neliktų.'}</p>
        </section>}
      </div>
      <div class="krastas"><section class="blokas"><h2>Jūsų pinigai</h2><FinansuForma f={f} minimalus={pg.minimalus} /><p class="maza pilka" style="margin-top:14px">Galioja visiems jūsų būstams. Lieka tik šiame įrenginyje.</p></section></div>
      <Atsakomybe papildomai="Tikras sąlygas pasako tik bankas." />
    </div>
  );
}
