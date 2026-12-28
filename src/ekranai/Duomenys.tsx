import { useEffect, useState } from 'preact/hooks';
import type { Bustas, Elementas } from '../tipai';
import { keistiBusta, keistiFinansus, trintiBusta, useSaugykla } from '../duomenys/saugykla';
import { zodziai } from '../skaiciai/savininkas';
import { elementaiPagalTipa, elementoPav, naujasButas, PRIEDAI } from '../skaiciai/kaina';
import { Pasirinkimas, SkLaukas, TekstoLaukas } from '../ui/komponentai';
import { TipoVadovas } from '../apziura/TipoVadovas';
import { BUKLE, KELIAS, KLASE, MATAVIMAI, NUOTEKOS, SIENOS, VANDUO, SILDYMAS, TAIP, TIPAS, vardas } from '../ui/zodynas';

export function Duomenys({ b, eiti }: { b: Bustas; eiti?: string }) {
  useEffect(() => { if (eiti) document.getElementById(`d-${eiti}`)?.scrollIntoView({ block: 'start' }); }, [eiti]);
  const k = (p: Partial<Bustas>) => keistiBusta(b.id, p);
  const siemet = new Date().getFullYear(), { finansai: f } = useSaugykla();
  const gerai = !!b.kaina && !!b.plotas;
  const [atv] = useState(() => ({ el: Object.keys(b.elementai).length > 0, sumos: !!(b.sildymasMetams || b.kwhM2 || b.bendrijosMokestis || b.bendrijosSkola || b.vertinimas || b.objektai || b.notaras !== 'pirkejas' || b.gyvens !== 'nezinoma' || b.mokestineVerte) }));
  // Įrašytas atsakymas lieka matomas ir pakeitus metus: kitaip jis sumoje būtų, o ekrane ne.
  const senas = !b.metai || b.metai < 2010 || b.renovuotas !== 'nezinoma' || b.renovacijaPlanuojama !== 'nezinoma';
  return (
    <div class="krastas-tarpai">
      <div><h1>Būsto duomenys</h1><p class="pilka">Būtina tik kaina ir plotas. Kuo daugiau žinote, tuo tikslesnė suma.</p>{gerai && <a class="myg gelt" style="margin-top:12px" href={`#/b/${b.id}/kaina`}>Rodyti tikrąją kainą</a>}</div>
      <div class="blokas forma placiai">
        <h2 class="pilnas">Iš skelbimo</h2>
        <div class="pilnas"><Pasirinkimas pav="Ką perkate" v={b.tipas} keisti={(tipas) => k({ tipas })} is={TIPAS} /></div>
        <div class="pora"><SkLaukas pav="Kaina" vnt="€" v={b.kaina} keisti={(kaina) => k({ kaina })} pvz="89 000" klaida={b.kaina && b.kaina < 3000 ? 'Ar nepraleidote nulių?' : null} />
          <SkLaukas pav="Plotas" vnt="m²" v={b.plotas} keisti={(plotas) => k({ plotas })} pvz="51,3" klaida={b.plotas && (b.plotas < 8 || b.plotas > 2000) ? 'Patikrinkite plotą.' : null} /></div>
        <div class="pora"><SkLaukas pav="Statybos metai" v={b.metai} po={0} keisti={(metai) => k({ metai })} pvz="1978" klaida={b.metai && (b.metai < 1700 || b.metai > siemet + 5) ? 'Patikrinkite metus.' : null} />
          <SkLaukas pav="Kambariai" v={b.kambariai} po={0} keisti={(kambariai) => k({ kambariai })} pvz="2" /></div>
        <div class="pora">{b.tipas === 'butas' && <SkLaukas pav="Aukštas" v={b.aukstas} po={0} keisti={(aukstas) => k({ aukstas })} pvz="3" />}
          <SkLaukas pav="Aukštų name" v={b.aukstu} po={0} keisti={(aukstu) => k({ aukstu })} pvz={b.tipas === 'namas' ? '1' : '5'} klaida={b.tipas === 'butas' && b.aukstas && b.aukstu && b.aukstas > b.aukstu ? 'Mažiau nei buto aukštas.' : null} /></div>
        <TekstoLaukas pav="Miestas ar rajonas" v={b.vieta} keisti={(vieta) => k({ vieta })} pvz="Kaunas, Eiguliai" pagalba="Pagal miestą parenkama šilumos kaina ir nuoma." />
        <TekstoLaukas pav="Kaip pavadinti šį būstą" v={b.pavadinimas} keisti={(pavadinimas) => k({ pavadinimas })} pvz={b.tipas === 'namas' ? 'Namas prie miško' : 'Butas prie parko'} />
      </div>
      <div class="blokas forma">
        <h2>Kaip pirksite</h2>
        <Pasirinkimas pav="Kaip perkate" v={f.suPaskola ? 'taip' : 'ne'} keisti={(v) => keistiFinansus({ suPaskola: v === 'taip' })} is={[['taip', 'Su paskola'], ['ne', 'Už savo pinigus']]} />
        {f.suPaskola && <Pasirinkimas pav="Ar jau turite būstą, garažą ar žemę?" v={f.eile} keisti={(eile) => keistiFinansus({ eile })} is={[['pirmas', 'Ne'], ['turi', 'Taip, be paskolos'], ['antra', 'Taip, su paskola']]} pagalba="Nuo to priklauso mažiausias įnašas. Galioja visiems jūsų būstams." />}
      </div>
      <div class="blokas forma">
        <h2>Pastatas ir būklė</h2>
        <Pasirinkimas pav="Sienos" v={b.sienos} keisti={(sienos) => k({ sienos })} is={SIENOS} />
        <TipoVadovas b={b} />
        <Pasirinkimas pav="Šildymas" v={b.sildymas} keisti={(sildymas) => k({ sildymas })} is={SILDYMAS} />
        <Pasirinkimas pav="Energinė klasė" v={b.klase} keisti={(klase) => k({ klase })} is={KLASE} pagalba="Yra skelbime arba energinio naudingumo sertifikate." />
        <Pasirinkimas pav="Būklė" v={b.bukle} keisti={(bukle) => k({ bukle })} is={BUKLE} />
        {(b.bukle !== 'nezinoma' || b.remontoSamata) && <SkLaukas pav="Meistro sąmata bendram remontui" vnt="€" v={b.remontoSamata} keisti={(remontoSamata) => k({ remontoSamata })} pagalba="Jei jau turite: pakeis mūsų ruožą." />}
        {b.tipas === 'butas' && senas && <Pasirinkimas pav="Ar namas renovuotas?" v={b.renovuotas} keisti={(renovuotas) => k({ renovuotas, ...(renovuotas === 'taip' ? { renovacijaPlanuojama: 'nezinoma' as const } : { renovImoka: null, renovMetai: null }) })} is={TAIP} />}
        {b.tipas === 'butas' && b.renovuotas === 'taip' && <div class="pora"><SkLaukas pav="Renovacijos įmoka" vnt="€/mėn." nulis v={b.renovImoka} keisti={(renovImoka) => k({ renovImoka })} pvz="45" /><SkLaukas pav="Liko mokėti" vnt="m." nulis v={b.renovMetai} keisti={(renovMetai) => k({ renovMetai })} pvz="12" /></div>}
        {b.tipas === 'butas' && senas && b.renovuotas !== 'taip' && <Pasirinkimas pav="Ar butų savininkai jau nubalsavo už renovaciją?" v={b.renovacijaPlanuojama} keisti={(renovacijaPlanuojama) => k({ renovacijaPlanuojama })} is={TAIP} />}
      </div>
      {b.tipas === 'namas' && <div class="blokas forma placiai">
        <h2 class="pilnas" id="d-namas" style="scroll-margin-top:80px">Sklypas ir inžinerija</h2>
        <div class="pora"><SkLaukas pav="Sklypas" vnt="a" v={b.sklypas} keisti={(sklypas) => k({ sklypas })} pvz="8" />
          <TekstoLaukas pav="Jei perkate dalį" v={b.dalis} keisti={(dalis) => k({ dalis })} pvz="1/2" /></div>
        <Pasirinkimas pav="Vanduo" v={b.vanduo} keisti={(vanduo) => k({ vanduo })} is={VANDUO} />
        <Pasirinkimas pav="Nuotekos" v={b.nuoteku} keisti={(nuoteku) => k({ nuoteku })} is={NUOTEKOS} />
        <Pasirinkimas pav="Sklypo matavimai" v={b.matavimai} keisti={(matavimai) => k({ matavimai })} is={MATAVIMAI} pagalba="Kadastriniai yra tikslūs, preliminarūs tik apytiksliai. Parašyta registro išraše prie sklypo." />
        <Pasirinkimas pav="Kaip privažiuojate" v={b.kelias} keisti={(kelias) => k({ kelias })} is={KELIAS} pagalba="Servitutas yra registre įrašyta teisė važiuoti per svetimą žemę." />
        <Pasirinkimas pav="Ar registre baigtumas 100 %?" v={b.uzbaigta} keisti={(uzbaigta) => k({ uzbaigta })} is={TAIP} pagalba="100 % reiškia, kad statyba oficialiai užbaigta. Parašyta registro išraše." />
        <Pasirinkimas pav="Ar yra rūsys?" v={b.rusys} keisti={(rusys) => k({ rusys })} is={TAIP} />
        {b.dalis && <p class="pastaba pilnas">Plotą ir sklypą rašykite tik savo dalies. Perkant dalį kiti savininkai vieną mėnesį turi pirmumo teisę pirkti ta pačia kaina. Naudojimosi tvarka jus saugo tik tada, kai ji patvirtinta notaro ir įregistruota.</p>}
        {b.kelias === 'privatus' && <p class="pastaba blogai pilnas">Be įregistruoto servituto kelio savininkas gali neleisti važiuoti. Avanso nemokėkite, kol teisė privažiuoti neįregistruota.</p>}
      </div>}
      {b.tipas === 'butas' && (naujasButas(b) || Object.keys(b.priedai).length > 0) && <div class="blokas forma" id="d-naujas">
        <h2>Kas įeina į kainą</h2>
        {PRIEDAI.map(([id, pav]) => <div key={id}><Pasirinkimas pav={pav} v={b.priedai[id]?.kas ?? 'nezinoma'} keisti={(v) => { const p = { ...b.priedai }; if (v === 'nezinoma') delete p[id]; else p[id] = { kas: v, suma: v === 'reikia' ? p[id]?.suma ?? null : null }; k({ priedai: p }); }} is={[['yra', 'Įeina'], ['reikia', 'Pirksiu atskirai'], ['nereikia', 'Nereikia'], ['nezinoma', 'Nežinau']]} />
          {b.priedai[id]?.kas === 'reikia' && <SkLaukas pav="Kiek prašo" vnt="€" v={b.priedai[id]!.suma} keisti={(suma) => k({ priedai: { ...b.priedai, [id]: { kas: 'reikia', suma } } })} pagalba={id === 'virtuve' ? 'Tuščia: imame rinkos ruožą.' : 'Paklauskite statytojo. Be šios sumos skaičius gali būti per mažas.'} />}</div>)}
      </div>}
      {(!naujasButas(b) || atv.el) && <details class="blokas" open={atv.el}>
        <summary>Kas jau pakeista (susiaurina remonto ruožą)</summary>
        <div class="forma placiai" style="margin-top:12px">
          {elementaiPagalTipa(b.tipas).filter((e) => !(e === 'vanduo' && b.vanduo === 'miesto') && !(e === 'nuotekos' && b.nuoteku === 'miesto') && !(e === 'katilas' && b.sildymas === 'centrinis')).map((e: Elementas) => <Pasirinkimas pav={elementoPav(e)} v={b.elementai[e] ?? 'nezinoma'} keisti={(v) => k({ elementai: { ...b.elementai, [e]: v } })} is={[['pakeista', 'Pakeista'], ['sena', 'Sena'], ['nezinoma', 'Nežinau']]} pagalba={((z) => z && `Savininko žodžiais: ${z.tekstas.replace(/\.$/, '')}. Paprašykite sąskaitos.`)(zodziai(b).find((z) => z.el === e))} />)}
        </div>
      </details>}
      <details class="blokas" open={atv.sumos}>
        <summary>Tikros sumos iš sąskaitų ir dokumentų</summary>
        <div class="forma placiai" style="margin-top:12px">
          <SkLaukas pav="Šildymas per metus pagal sąskaitas" vnt="€" v={b.sildymasMetams} keisti={(sildymasMetams) => k({ sildymasMetams })} pagalba="Tiksliau už energinę klasę. Paprašykite lapkričio–kovo sąskaitų." />
          <SkLaukas pav="Šilumos poreikis iš sertifikato" vnt="kWh/m²" v={b.kwhM2} keisti={(kwhM2) => k({ kwhM2 })} />
          {b.tipas === 'butas' && <SkLaukas pav="Mokestis bendrijai, be renovacijos" vnt="€/mėn." nulis v={b.bendrijosMokestis} keisti={(bendrijosMokestis) => k({ bendrijosMokestis })} />}
          {b.tipas === 'butas' && <SkLaukas pav="Bendrijos skola, tenkanti būstui" vnt="€" nulis v={b.bendrijosSkola} keisti={(bendrijosSkola) => k({ bendrijosSkola })} />}
          <SkLaukas pav="Banko vertintojo nustatyta vertė" vnt="€" v={b.vertinimas} keisti={(vertinimas) => k({ vertinimas })} pagalba="Įnašas skaičiuojamas nuo mažesnės: kainos arba šios vertės." />
          <SkLaukas pav="Kiek registro objektų perkate" vnt="vnt." po={0} v={b.objektai} keisti={(objektai) => k({ objektai })} pvz={b.tipas === 'namas' ? '2' : '1'} pagalba="Butas, sandėliukas ir garažas gali būti trys objektai." />
          <Pasirinkimas pav="Kas moka notarui už sutartį" v={b.notaras} keisti={(notaras) => k({ notaras })} is={[['pirkejas', 'Pirkėjas'], ['per_puse', 'Per pusę']]} />
          <Pasirinkimas pav="Ar čia deklaruosite gyvenamąją vietą?" v={b.gyvens} keisti={(gyvens) => k({ gyvens })} is={TAIP} pagalba="Jei ne, nuo 50 000 € vertės kasmet mokėsite nekilnojamojo turto mokestį." />
          <SkLaukas pav="Mokestinė vertė" vnt="€" v={b.mokestineVerte} keisti={(mokestineVerte) => k({ mokestineVerte })} pagalba="Rasite Registrų centro puslapyje. Tuščia: imame kainą." />
        </div>
      </details>
      <div class="eile">
        {gerai ? <a class="myg pagr" href={`#/b/${b.id}/kaina`}>Rodyti tikrąją kainą</a> : <p class="pastaba">Įrašykite kainą ir plotą, tada bus galima skaičiuoti.</p>}
        <a class="myg" href={`#/b/${b.id}/tekstas`}>Įklijuoti skelbimo tekstą</a>
      </div>
      <button class="nuoroda" style="color:var(--blogai)" onClick={() => { if (confirm(`Ištrinti „${vardas(b)}“ su visomis nuotraukomis? Atkurti galėsite tik iš kopijos.`)) { trintiBusta(b.id); location.hash = '#/'; } }}>Ištrinti šį būstą</button>
    </div>
  );
}
