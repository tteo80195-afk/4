import { useEffect, useRef, useState } from 'preact/hooks';
import { keistiPora, useSaugykla } from '../duomenys/saugykla';
import { euraiTiksliai, intervalas, linksnis } from '../skaiciai/formatas';
import { truksta } from '../skaiciai/kaina';
import { bustasPorai, iKoda, isKodo, KRITERIJAI, naujaPora, palygintiPora, SVARBOS, type Skirtumas, type Zmogus } from '../skaiciai/pora';
import { suvestine } from '../skaiciai/viskas';
import { Atsakomybe, kopijuoti, SkLaukas, TekstoLaukas } from '../ui/komponentai';
import { vardas } from '../ui/zodynas';

const SV = Object.fromEntries(SVARBOS) as Record<string, string>;
const RIBA = { telpa: ['telpa net blogu atveju', 'gerai'], gali: ['blogu atveju netilptų', ''], netelpa: ['netelpa', 'blogai'] } as const;

export function Dviese() {
  const { pora, bustai, finansai, ik } = useSaugykla(), p = pora ?? naujaPora(), z = p.zmones;
  const pav = (i: number) => z[i].vardas.trim() || (i ? 'Antras' : 'Pirmas');
  // Kieno eilė pildyti. „perduoti“ rodo tuščią ekraną, kad antras nematytų pirmojo atsakymų.
  const [pildo, nustP] = useState<0 | 1 | null>(null), [kodas, nustK] = useState(''), [kl, nustKl] = useState(''), [suKodu, nustS] = useState(false), h = useRef<HTMLHeadingElement>(null), kel = useRef(true);
  const etapas = pildo !== null ? 'pildo' : z[0].baigta && z[1].baigta ? 'rezultatas' : z[0].baigta || z[1].baigta ? 'perduoti' : 'pradzia';
  useEffect(() => { if (kel.current) { kel.current = false; return; } scrollTo(0, 0); h.current?.focus({ preventScroll: true }); }, [etapas, pildo]);
  const zm = (i: 0 | 1, x: Partial<Zmogus>) => keistiPora((q) => { const n = [...q.zmones] as [Zmogus, Zmogus]; n[i] = { ...n[i], ...x }; return { ...q, zmones: n }; });
  const [tikrai, nustT] = useState(false), kodoSiuntimas = (i: number) => <><p class="maza pilka">Kode yra jūsų atsakymai ir didžiausia suma, vardo nėra. Siųskite tik tam, su kuo perkate.</p><p class="tekstas-ziniutei">{iKoda(z[i])}</p><button class="myg plotis" onClick={() => kopijuoti(iKoda(z[i]))}>Kopijuoti kodą</button></>;
  const isNaujo = () => { if (!confirm('Ištrinti abiejų atsakymus? Atkurti nebus galima.')) return; keistiPora(() => naujaPora()); nustP(null); nustS(false); nustK(''); };

  if (etapas === 'pildo') {
    const i = pildo!, x = z[i], liko = KRITERIJAI.filter((k) => !x.ats[k.id]).length;
    return (
      <div class="krastas-tarpai siaura"><h1 ref={h} tabIndex={-1}>{pav(i)}: kas svarbu?</h1><p>Atsakykite vieni. {pav(1 - i)} jūsų atsakymus pamatys tik tada, kai baigs savo.</p>
        <section class="blokas">{KRITERIJAI.map((k) => <fieldset class="laukas krit" key={k.id}><legend>{k.pav}</legend><div class="pasirinkimai trys">{SVARBOS.map(([v, t]) => <label key={v}><input type="radio" name={`k-${k.id}`} checked={x.ats[k.id] === v} onChange={() => zm(i, { kodu: false, ats: { ...x.ats, [k.id]: v } })} /><span>{t}</span></label>)}</div></fieldset>)}
          <SkLaukas pav="Daugiausia, kiek savų pinigų skirčiau" vnt="€" v={x.riba} keisti={(v) => zm(i, { riba: v })} pvz="20 000" po={0} maks={99999999} pagalba="Įnašui, sandoriui ir remontui. Paskolos neskaičiuokite. Galite palikti tuščią." /></section>
        <button class="myg pagr plotis" disabled={liko > 0} onClick={() => { zm(i, { baigta: true }); nustP(null); }}>{liko ? `Liko atsakyti: ${liko}` : 'Baigiau'}</button>
        <Atsakomybe papildomai="Atsakymai lieka šiame įrenginyje." /></div>);
  }
  if (etapas === 'pradzia') return (
    <div class="krastas-tarpai siaura"><h1 ref={h} tabIndex={-1}>Renkatės dviese?</h1><p>Abu atskirai pažymėkite, kas svarbu. Tada parodysime, kur nesutampa ir apie ką pasikalbėti prieš apžiūras.</p>
      <section class="blokas tarpai"><TekstoLaukas pav="Pirmo vardas" v={z[0].vardas} pvz="Vardas" keisti={(v) => zm(0, { vardas: v.slice(0, 30) })} /><TekstoLaukas pav="Antro vardas" v={z[1].vardas} pvz="Vardas" keisti={(v) => zm(1, { vardas: v.slice(0, 30) })} pagalba="Galite palikti tuščius. Vardai lieka tik šiame įrenginyje." />
        <button class="myg pagr plotis" onClick={() => nustP(0)}>{Object.keys(z[0].ats).length ? 'Tęsti' : 'Pradėti'}: {pav(0)}</button></section>
      <Atsakomybe papildomai="Iš viso 12 klausimų kiekvienam, apie dvi minutes." /></div>);
  if (etapas === 'perduoti') {
    const j = (z[0].baigta ? 1 : 0) as 0 | 1, i = (1 - j) as 0 | 1;
    return (
      <div class="krastas-tarpai siaura"><h1 ref={h} tabIndex={-1}>Dabar eilė: {pav(j)}</h1><p>{pav(i)} jau baigė. Atsakymų nerodome, kol nebaigs abu.</p>
        <section class="blokas tarpai"><h2>Tuo pačiu telefonu</h2><p>Perduokite telefoną ir spauskite.</p><button class="myg pagr plotis" onClick={() => nustP(j)}>{Object.keys(z[j].ats).length ? 'Tęsti' : 'Pradėti'}: {pav(j)}</button></section>
        <section class="blokas tarpai"><h2>Kitame telefone</h2><p>Kitas žmogus ten atsako kaip pirmas ir atsiunčia savo kodą. Įklijuokite jį čia.</p>
          <TekstoLaukas pav="Gautas kodas" v={kodas} pvz="BUSTAS-…" keisti={(v) => { nustK(v); nustKl(''); nustT(false); }} />{kl && <p class="klaida-t" role="alert">{kl}</p>}
          <button class="myg plotis" disabled={!kodas.trim()} onClick={() => { const r = isKodo(kodas); if (!r) return nustKl('Kodas neteisingas arba nukopijuotas ne visas. Nukopijuokite jį iš naujo.'); if (!tikrai && iKoda({ ...z[j], ...r }) === iKoda(z[i])) { nustT(true); return nustKl('Šis kodas toks pat kaip jūsų. Jei tikrai gavote jį iš kito žmogaus, spauskite dar kartą.'); } zm(j, { ...r, baigta: true, kodu: true }); nustK(''); }}>Įkelti kodą</button>
          <button class="nuoroda" aria-expanded={suKodu} onClick={() => nustS(!suKodu)}>Išsiųsti savo kodą kitam</button>
          {suKodu && kodoSiuntimas(i)}</section>
        <button class="nuoroda" onClick={isNaujo}>Pradėti iš naujo</button><Atsakomybe papildomai="Atsakymai lieka šiame įrenginyje, kol patys nenusiunčiate kodo." /></div>);
  }

  const sk = palygintiPora(p), dideli = sk.filter((x) => x.dydis === 2), mazi = sk.filter((x) => x.dydis === 1), sut = sk.filter((x) => !x.dydis && x.a !== 'nesvarbu'), r0 = z[0].riba, r1 = z[1].riba;
  const eil = (x: Skirtumas) => <li key={x.k.id}><b>{x.k.pav}</b><p class="maza">{pav(0)}: {SV[x.a].toLowerCase()} · {pav(1)}: {SV[x.b].toLowerCase()}</p><p class="kalba">{x.k.klausimas}</p></li>;
  const tinka = bustai.filter((b) => !b.uzsakymas && !truksta(b).length);
  return (
    <div class="krastas-tarpai"><h1 ref={h} tabIndex={-1} class="tik-skaitytuvui">Kur nesutampate</h1>
      <div class="stulpeliai du lygus"><div class="krastas">
        <section class="rezultatas"><h2 class="kas" style="font:600 17px/1.3 Barlow">{pav(0)} ir {pav(1)}</h2><p class="didelis zodziai">{dideli.length ? `Nesutampa ${dideli.length} ${linksnis(dideli.length, 'dalykas', 'dalykai', 'dalykų')}` : r0 && r1 && r0 !== r1 ? 'Norai panašūs, biudžetas skiriasi' : mazi.length ? 'Rimtų nesutarimų nėra' : 'Viskas sutampa'}</p>
          <p>{dideli.length ? 'Vienam tai būtina, kitam nesvarbu. Sutarkite prieš važiuodami į apžiūras.' : 'Nėra nė vieno dalyko, kuris vienam būtinas, o kitam nesvarbus.'}</p></section>
        {dideli.length > 0 && <section class="blokas"><h2>Vienam būtina, kitam nesvarbu</h2><ul class="nesutarimai dideli">{dideli.map(eil)}</ul></section>}
        {r0 && r1 && r0 !== r1 ? <section class="blokas"><h2>Biudžetas skiriasi {euraiTiksliai(Math.abs(r0 - r1))}</h2><p>{pav(0)}: iki {euraiTiksliai(r0)}. {pav(1)}: iki {euraiTiksliai(r1)}.</p><p class="kalba" style="margin-top:6px">Kas nutiktų, jei sudėtumėte didesnę sumą, o vienas netektų darbo?</p></section> : null}
        {mazi.length > 0 && <section class="blokas"><details open={!dideli.length}><summary>Nedideli skirtumai: {mazi.length}</summary><ul class="nesutarimai">{mazi.map(eil)}</ul></details></section>}
        {sut.length > 0 && <section class="blokas"><h2>Abiem vienodai svarbu</h2><ul class="tarpai" style="margin-top:8px">{sut.map((x) => <li key={x.k.id}>{x.k.pav} <span class="zyma">{SV[x.a].toLowerCase()}</span></li>)}</ul></section>}
      </div><div class="krastas">
        {z[0].kodu !== z[1].kodu && (z[0].kodu || z[1].kodu) && <section class="blokas tarpai"><button class="nuoroda" aria-expanded={suKodu} onClick={() => nustS(!suKodu)}>Išsiųsti savo kodą kitam</button><p class="maza pilka">Tada ir kitas žmogus savo telefone matys, kur nesutampate.</p>{suKodu && kodoSiuntimas(z[0].kodu ? 1 : 0)}</section>}
        <section class="blokas"><h2>Jūsų būstai pagal būtinus dalykus</h2>
          {!tinka.length && <p style="margin-top:8px">Dar nėra būstų su kaina ir plotu. <a href="#/naujas">Pridėti būstą</a></p>}
          {tinka.map((b) => { const s = suvestine(b, finansai, ik), savi = { nuo: s.tk.isKarto.nuo - s.pg.suma, iki: s.tk.isKarto.iki - s.pg.suma }, q = bustasPorai(p, b, savi), nieko = q.zmones.every((x) => !x.length) && !q.ribos.some(Boolean); return (
            <div class="porai" key={b.id}><h3><a href={`#/b/${b.id}/kaina`}>{vardas(b)}</a></h3><p class="maza pilka">{finansai.suPaskola ? 'Savų pinigų su remontu' : 'Iš karto su remontu'}: {intervalas(savi)}</p>
              {nieko && <p>Būtinų dalykų nepažymėjote, todėl tinka abiem.</p>}
              <ul>{q.ribos.map((r, i) => r && <li key={`r${i}`}><span>{pav(i)}: savų pinigų iki {euraiTiksliai(z[i].riba!)}</span><span class={`zyma ${RIBA[r][1]}`}>{RIBA[r][0]}</span></li>)}
                {KRITERIJAI.map((k) => { const kam = [0, 1].filter((i) => q.zmones[i].some((x) => x.k.id === k.id)); if (!kam.length) return null; const y = q.zmones[kam[0]].find((x) => x.k.id === k.id)!; return (
                  <li key={k.id}><span>{k.pav}<br /><span class="maza pilka">būtina: {kam.length === 2 ? 'abiem' : pav(kam[0])}</span></span>{y.pats ? <span class="taip-ne" role="group" aria-label={`${vardas(b)}: ${k.pav}`}>{(['taip', 'ne'] as const).map((v) => <button aria-pressed={y.tinka === v} onClick={() => keistiPora((w) => { const c = { ...w.bustai[b.id] }; if (c[k.id] === v) delete c[k.id]; else c[k.id] = v; return { ...w, bustai: { ...w.bustai, [b.id]: c } }; })}>{v === 'taip' ? 'Taip' : 'Ne'}</button>)}</span> : <span class={`zyma ${y.tinka === 'taip' ? 'gerai' : 'blogai'}`}>{y.tinka}</span>}</li>); })}</ul>
            </div>); })}
          {tinka.length > 0 && <p class="maza pilka" style="margin-top:12px">Ko iš duomenų nežinome, pažymėkite patys. Laimėtojo neskelbiame: vienas „ne“ prie būtino gali nusverti viską.</p>}</section>
        <div class="eile"><button class="myg" onClick={() => { zm(0, { baigta: false }); nustP(0); }}>Keisti: {pav(0)}</button><button class="myg" onClick={() => { zm(1, { baigta: false }); nustP(1); }}>Keisti: {pav(1)}</button><button class="nuoroda" onClick={isNaujo}>Pradėti iš naujo</button></div>
      </div></div>
      <Atsakomybe papildomai="Programa tik sugretina atsakymus. Sprendžiate jūs." /></div>);
}
