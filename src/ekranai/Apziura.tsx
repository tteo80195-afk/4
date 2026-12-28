import { useEffect, useRef, useState } from 'preact/hooks';
import type { Apimtis, Atsakymas, Bustas, Elementas, Radinys } from '../tipai';
import { Piesinelis } from '../apziura/Piesiniai';
import { dokumentinis, neraCia, numatytasTipas, TIPAI, VIETOS, visiPunktai, type Punktas } from '../apziura/punktai';
import { klausiaApimties, type Rizika } from '../apziura/rizika';
import { gresia } from '../apziura/vardai';
import { BE_SALTINIO, teiginioSaltinis } from '../apziura/saltiniai';
import { pridetiNuotraukas, trintiNuotrauka, useNuotrauka } from '../duomenys/nuotraukos';
import { keistiBusta, useSaugykla } from '../duomenys/saugykla';
import { linksnis } from '../skaiciai/formatas';
import { irasytiZodi, KEISTA, klausiaSavininko, savininkoBusena } from '../skaiciai/savininkas';
import { Atsakomybe, Ikona, Lapas, Pasirinkimas, pranesti, SkLaukas } from '../ui/komponentai';

export type Rezimas = 'butini' | 'visi' | 'likusios';
/** Čia ir vietos, pažymėtos „Čia to nėra“: atsakymą turi būti galima pakeisti. Skaičiuose jų nėra. */
const sarasas = (b: Bustas, r: Rezimas) => visiPunktai(b).filter((p) => r !== 'butini' || p.butina);
const vietu = (n: number) => `${n} ${linksnis(n, 'vieta', 'vietos', 'vietų')}`;

export function rasyti(b: Bustas, id: string, p: Partial<Radinys>) {
  keistiBusta(b.id, (x) => ({ apziura: { ...x.apziura, [id]: { ...x.apziura[id], ...p } } }));
}

function Nuotrauka({ id, trinti }: { id: string; trinti: () => void }) {
  const u = useNuotrauka(id), [d, nust] = useState(false);
  return <>
    <button onClick={() => nust(true)} aria-label="Padidinti nuotrauką">{u && <img src={u} alt="Apžiūros nuotrauka" />}</button>
    {d && <Lapas pav="Nuotrauka" uzdaryti={() => nust(false)}>{u && <img src={u} alt="Apžiūros nuotrauka" style="max-width:100%;display:block;border-radius:8px" />}<button class="myg pavojus" onClick={() => { nust(false); trinti(); }}>Ištrinti nuotrauką</button></Lapas>}
  </>;
}

/** Meistras rašo savo sąmatą, pirkėjas perrašo gautą. */
export function Irodymai({ b, p, meistro }: { b: Bustas; p: Pick<Punktas, 'id'> & Partial<Punktas>; meistro?: boolean }) {
  const r = b.apziura[p.id] ?? {}, f = useRef<HTMLInputElement>(null), g = useRef<HTMLInputElement>(null), [dirba, nust] = useState(false);
  const deti = async (el: HTMLInputElement) => {
    if (!el.files?.length) return;
    nust(true);
    try { const n = await pridetiNuotraukas(b.id, p.id, el.files); if (n) pranesti(n === 1 ? 'Vieno failo perskaityti nepavyko.' : `Nepavyko perskaityti ${n} failų.`); } catch { pranesti('Nepavyko išsaugoti nuotraukos. Gal baigėsi vieta telefone?'); }
    nust(false); el.value = '';
  };
  return (
    <div class="tarpai">
      <input ref={f} type="file" accept="image/*" capture="environment" class="tik-skaitytuvui" tabIndex={-1} aria-label="Nufotografuoti" onChange={(e) => deti(e.currentTarget)} />
      <input ref={g} type="file" accept="image/*" multiple class="tik-skaitytuvui" tabIndex={-1} aria-label="Pridėti iš galerijos" onChange={(e) => deti(e.currentTarget)} />
      <div class="foto-eile"><button class="myg" disabled={dirba} onClick={() => f.current?.click()}><Ikona v="foto" /> {dirba ? 'Saugoma…' : 'Nufotografuoti'}</button><button class="myg" disabled={dirba} onClick={() => g.current?.click()}>Iš galerijos</button></div>
      {!!r.nuotraukos?.length && <div class="nuotraukos">{r.nuotraukos.map((n) => <Nuotrauka key={n} id={n} trinti={() => trintiNuotrauka(b.id, p.id, n)} />)}</div>}
      <div class="laukas"><label for={`p-${p.id}`}>Pastaba</label><textarea id={`p-${p.id}`} style="min-height:76px" maxLength={500} value={r.pastaba ?? ''} placeholder={meistro ? 'Pvz., drėgmė 60 cm nuo grindų, šiaurinis kampas' : 'Pvz., virš lango dėmė, savininkas sako, kad sena'} onInput={(e) => rasyti(b, p.id, { pastaba: e.currentTarget.value })} /></div>
      {r.atsakymas === 'blogai' && (meistro ? <SkLaukas key={`s-${p.id}`} pav="Jūsų sąmata, jei turite" vnt="€" v={r.samata ?? null} keisti={(samata) => rasyti(b, p.id, { samata })} pagalba="Klientas matys ją ataskaitoje." /> : <SkLaukas key={`s-${p.id}`} pav="Meistro sąmata, jei jau turite" vnt="€" v={r.samata ?? null} keisti={(samata) => rasyti(b, p.id, { samata })} pagalba={p.darbas || (p.elementas && p.svoris! < 3) ? 'Kol jos nėra, imame rinkos kainų ruožą.' : 'Patikimos kainos neturime, todėl be sąmatos į sumą neskaičiuosime.'} />)}
    </div>
  );
}

const APIMTYS: [Apimtis, string][] = [['smulku', 'Smulku'], ['viskas', 'Keisti viską'], ['nezinau', 'Nežinau']];
/** Viena smulkmena neturi virsti viso darbo kaina, todėl paklausiame. */
function ApimtiesKlausimas({ b, p }: { b: Bustas; p: Punktas }) {
  if (!klausiaApimties(p)) return null;
  const v = b.apziura[p.id]?.apimtis;
  return (
    <div role="group" aria-label="Kiek čia darbo?">
      <h3 style="margin-bottom:8px">Kiek čia darbo?</h3>
      <div class="trys">{APIMTYS.map(([k, t]) => <button class="myg" aria-pressed={v === k} onClick={() => rasyti(b, p.id, { apimtis: v === k ? undefined : k })}>{t}</button>)}</div>
      <p class="maza pilka" style="margin-top:8px">{v === 'smulku' ? 'Smulkaus darbo kainos neturime, todėl į sumą nieko nededame.' : v === 'viskas' ? 'Skaičiuosime viso darbo kainą.' : 'Skaičiuosime nuo nulio iki viso darbo kainos.'}</p>
    </div>
  );
}

/** Pardavėjas kalba, kol einate: jo žodis susiaurina ruožą, bet lieka žodžiu, kol nėra sąskaitos. */
function SavininkoZodis({ b, el }: { b: Bustas; el: Elementas }) {
  const z = b.savininkas?.[el], { ik } = useSaugykla(), k = KEISTA[el]!, rasyk = (x: typeof z) => keistiBusta(b.id, (y) => irasytiZodi(y, el, x ?? null, ik));
  const s = z && savininkoBusena(el, z, b, ik), r = useRef<HTMLDivElement>(null), blogai = sarasas(b, 'visi').some((p) => p.elementas === el && b.apziura[p.id]?.atsakymas === 'blogai');
  // Metų laukas atsiranda po atsakymų juosta, todėl pakeliame jį ir iškart leidžiame rašyti.
  const metai = () => setTimeout(() => { const i = r.current?.querySelector('input'); i?.focus({ preventScroll: true }); i?.closest('.laukas')?.scrollIntoView({ block: 'nearest' }); }, 40);
  return (
    <div ref={r} class="savininkas" role="group" aria-label={k.klausimas}>
      <p><b>{k.klausimas}</b> <span class="maza pilka">Ką sako savininkas</span></p>
      <div class="trys">{([['taip', 'Taip'], ['ne', 'Ne'], ['nezino', 'Nežino']] as const).map(([v, t]) => <button class="myg" aria-pressed={z?.keista === v} onClick={() => { if (v === 'taip' && z?.keista !== v) metai(); rasyk(z?.keista === v ? undefined : { keista: v, metai: v === 'taip' ? z?.metai ?? null : null }); }}>{t}</button>)}</div>
      {z?.keista === 'taip' && <SkLaukas pav="Kelintais metais" vnt="m." po={0} v={z.metai ?? null} keisti={(metai) => rasyk({ keista: 'taip', metai })} pvz="2019" pagalba={s === 'sena' ? 'Tiek metų jau daug: keitimas lieka kainoje.' : s === 'pakeista' && b.elementai[el] === 'pakeista' && blogai !== true && !['kapitalinis', 'nezinoma'].includes(b.bukle) ? 'Keitimo į kainą nedėsime. Paprašykite sąskaitos: tai tik žodžiai.' : z.metai ? 'Paprašykite sąskaitos: kol jos nėra, tai tik žodžiai.' : 'Įrašius metus kaina gali pasitikslinti.'} />}
    </div>
  );
}

const KUR: Record<Punktas['vieta'], string> = { kiemas: 'Kieme', laiptine: 'Laiptinėje', koridorius: 'Prie skydelio', virtuve: 'Virtuvėje', vonia: 'Vonioje', kambariai: 'Kambariuose', rusys: 'Rūsyje ir palėpėje', katiline: 'Katilinėje', sklypas: 'Sklype', aplinka: 'Aplinkoje' };
/** Kambariai ta tvarka, kokia einama, ir kiek juose atsakyta. */
const kambariai = (b: Bustas, s: Punktas[]) => VIETOS.map((v) => { const x = s.filter((p) => p.vieta === v.id), liko = x.filter((p) => !b.apziura[p.id]?.atsakymas); return { ...v, viso: x.filter((p) => !neraCia(b, p)).length, liko: liko.length, kur: (liko[0] ?? x[0])?.id }; }).filter((v) => v.kur);

/** Kol einama per namą, ekranas neužgęsta. */
function useNeuzmigti() {
  useEffect(() => {
    let l: WakeLockSentinel | undefined, gyva = true;
    const f = () => { if (!document.hidden) navigator.wakeLock?.request('screen').then((x) => { if (gyva) l = x; else x.release(); }).catch(() => {}); };
    f(); document.addEventListener('visibilitychange', f);
    return () => { gyva = false; document.removeEventListener('visibilitychange', f); l?.release(); };
  }, []);
}

/** Kur jau buvome šioje apžiūroje: „Atgal“ grąžina į paskutinę matytą vietą, o ne į ankstesnę sąraše. */
const takas: { raktas: string; ids: string[] } = { raktas: '', ids: [] };
export function Vedlys({ b, rezimas, id }: { b: Bustas; rezimas: Rezimas; id?: string }) {
  useNeuzmigti();
  const s = sarasas(b, rezimas);
  // Be vietos adrese pradžią parenkame vieną kartą: kitaip kas atsakymą ji pasislinktų pati.
  const pradzia = useRef<string | undefined>(undefined), laikas = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  let i = s.findIndex((p) => p.id === (id ?? pradzia.current));
  if (i < 0) {
    const vieta = b.apziurosVieta?.rezimas === rezimas ? s.findIndex((p) => p.id === b.apziurosVieta!.id) : -1;
    i = vieta >= 0 ? vieta : Math.max(0, s.findIndex((p) => !b.apziura[p.id]?.atsakymas));
  }
  if (!id) pradzia.current = s[i].id;
  const p = s[i], r = b.apziura[p.id] ?? {}, v = VIETOS.find((x) => x.id === p.vieta)!;
  // Eilės numeris be vietų, kurių čia nėra; pati tokia vieta numerio neturi.
  const nera = neraCia(b, p), sk = s.filter((x) => !neraCia(b, x)), nr = s.slice(0, i + 1).filter((x) => !neraCia(b, x)).length;
  const nauja = i === 0 || s[i - 1].vieta !== p.vieta;
  if (takas.raktas !== `${b.id}/${rezimas}`) { takas.raktas = `${b.id}/${rezimas}`; takas.ids = []; }
  const atgal = () => { const j = s.findIndex((x) => x.id === takas.ids[takas.ids.length - 1]); eiti(j >= 0 ? j : i - 1, true); };
  const eiti = (n: number, grizta?: boolean) => {
    if (grizta) takas.ids.pop(); else takas.ids.push(p.id);
    clearTimeout(laikas.current); // „Atgal“ iškart po „Gerai“ neturi permesti į priekį
    const k = s[n];
    keistiBusta(b.id, { apziurosVieta: k ? { rezimas, id: k.id } : null });
    location.replace(k ? `#/b/${b.id}/vedlys/${rezimas}/${k.id}` : `#/b/${b.id}/apziura`);
  };
  /** Pardavėjas veda savo tvarka, todėl einame prie kitos neatsakytos vietos: atsakytos antrą kartą neklausiame, praleistos primenamos pabaigoje. */
  const toliau = () => eiti(s.findIndex((x, k) => k > i && !b.apziura[x.id]?.atsakymas));
  const yraKitas = s.some((x, k) => k > i && !b.apziura[x.id]?.atsakymas), [renkasi, nustRenkasi] = useState(false);
  useEffect(() => () => { clearTimeout(laikas.current); if (!location.hash.includes('/vedlys/')) takas.raktas = ''; }, []); // baigus ar išėjus kelias užmirštamas
  const klausimas = useRef<HTMLHeadingElement>(null), blogai = useRef<HTMLDivElement>(null);
  useEffect(() => klausimas.current?.focus({ preventScroll: true }), [p.id]);
  const atsakyti = (a: Atsakymas) => {
    rasyti(b, p.id, { atsakymas: a });
    clearTimeout(laikas.current); // greitai spaudant senas laikmatis nebegrąžina atgal
    if (a !== 'blogai') laikas.current = setTimeout(() => { if (location.hash.includes('/vedlys/')) toliau(); }, 140) /* jei per tą laiką išėjo kitur, negrąžiname */;
    else {
      keistiBusta(b.id, { apziurosVieta: { rezimas, id: p.id } });
      // Atsakymų juosta dengia apačią, todėl klausimą „Kiek čia darbo?“ pakeliame į matomą vietą.
      setTimeout(() => blogai.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60);
    }
  };
  return (
    <div class="vedlys">
      <div>
        <div class="eile" style="justify-content:space-between;flex-wrap:nowrap;margin-bottom:6px"><button class="kambarys" aria-haspopup="dialog" aria-label={`${v.pav}. Eiti į kitą kambarį`} onClick={() => nustRenkasi(true)}>{v.pav}</button><span class="pilka sk">{nera ? 'neskaičiuojama' : `${nr} iš ${sk.length}`}</span></div>
        <div class="eiga" role="progressbar" aria-valuemin={0} aria-valuemax={sk.length} aria-valuenow={nr} aria-label="Apžiūros eiga"><i style={{ width: `${(nr / Math.max(1, sk.length)) * 100}%` }} /></div>
        {renkasi && <Lapas pav="Kur einate?" uzdaryti={() => nustRenkasi(false)}><div class="kiti">{kambariai(b, s).map((k) => <button key={k.id} aria-current={k.id === p.vieta ? 'true' : undefined} onClick={() => { nustRenkasi(false); eiti(s.findIndex((x) => x.id === k.kur)); }}><span>{k.pav}</span><span class="pilka sk">{k.viso ? `${k.viso - k.liko} iš ${k.viso}` : 'nėra'}</span></button>)}</div></Lapas>}
      </div>
      <div class="piesinys"><Piesinelis v={p.piesinys} zyma={p.zyma} apie={p.klausimas} /></div>
      <div class="kl-dalis"><h1 ref={klausimas} tabIndex={-1} style="font-size:28px;outline:none">{p.klausimas}</h1><p style="margin-top:6px">{p.kaip}</p>{nauja && <p class="pilka maza" style="margin-top:6px">{v.patarimas}</p>}</div>
      {p.elementas && !p.darbas && KEISTA[p.elementas] && klausiaSavininko(b).includes(p.elementas) && <SavininkoZodis key={p.elementas} b={b} el={p.elementas} />}
      {r.atsakymas === 'blogai' && <div class="blokas tarpai" ref={blogai} style="scroll-margin-top:64px">
        <p class={`pastaba ${p.svoris === 3 ? 'blogai' : ''}`}><b>{p.svoris === 3 ? (dokumentinis(p) ? 'Sustokite: pirma dokumentai. ' : 'Sustokite: reikia specialisto. ') : p.svoris === 2 ? 'Tai gali kainuoti. ' : 'Verta žinoti. '}</b>{gresia(p)}</p>
        <ApimtiesKlausimas b={b} p={p} />
        <Irodymai b={b} p={p} />
      </div>}
      <div class="atsakymu-juosta">
        <div class="atsakymai">
          <button class="ats g" aria-pressed={r.atsakymas === 'gerai'} onClick={() => atsakyti('gerai')}>Gerai</button>
          <button class="ats b" aria-pressed={r.atsakymas === 'blogai'} onClick={() => atsakyti('blogai')}>Blogai</button>
          <button class="ats n" aria-pressed={r.atsakymas === 'nematau'} onClick={() => atsakyti('nematau')}>Nematau</button>
          {r.atsakymas === 'blogai' ? <button class="ats" style="background:var(--rulete);border-color:var(--rulete)" onClick={toliau}>{yraKitas ? 'Toliau' : 'Baigti'}</button> : <button class="ats n" onClick={toliau}>Praleisti</button>}
        </div>
        <div class="eile" style="justify-content:space-between;flex-wrap:nowrap"><button class="nuoroda" disabled={i === 0 && !takas.ids.length} style={i === 0 && !takas.ids.length ? 'visibility:hidden' : ''} onClick={atgal}>Atgal</button>{p.galiNebuti && <button class="nuoroda nera" aria-pressed={nera} onClick={() => atsakyti('nera')}>Čia to nėra</button>}<a class="nuoroda" style="display:flex;align-items:center" href={`#/b/${b.id}/apziura`}>Baigti dabar</a></div>
      </div>
    </div>
  );
}

const PatarimoSaltinis = ({ p }: { p: Punktas }) => { const x = teiginioSaltinis(p); return <p class="maza pilka">{x ? <a href={x.url} target="_blank" rel="noopener">Šaltinis: {x.pav}</a> : BE_SALTINIO}</p>; };
const ATS = { gerai: ['Gerai', 'gerai'], blogai: ['Blogai', 'blogai'], nematau: ['Nematau', ''], nera: ['Čia to nėra', ''] } as const;

export function Apziura({ b, riz }: { b: Bustas; riz: Rizika }) {
  const t = numatytasTipas(b), but = sarasas(b, 'butini'), visi = sarasas(b, 'visi');
  const pradeta = Object.values(b.apziura).some((r) => r.atsakymas), viet = b.apziurosVieta;
  const kitas = <p><a href={`#/b/${b.id}/kitam`}>{b.siusta ? 'Įrašyti kito žmogaus atsakymą' : 'Negalite nuvažiuoti? Paprašykite kito apžiūrėti'}</a></p>;
  const nezinia = !b.apziurosTipas && b.sienos === 'nezinoma' && t === 'murinis';
  const koks = <Pasirinkimas pav="Koks tai pastatas?" v={nezinia ? '' : t} keisti={(apziurosTipas) => apziurosTipas && keistiBusta(b.id, { apziurosTipas, apziurosVieta: null })} is={TIPAI.map((x) => [x.id, x.pav] as [string, string]) as [typeof t | '', string][]} pagalba={nezinia ? 'Nuo to priklauso klausimai. Nežinote? Pradėkite taip: klausime kaip mūriniame.' : undefined} />;
  const liko = pradeta && !viet ? kambariai(b, but).filter((k) => k.liko) : [], sav = klausiaSavininko(b);
  const zyma = riz.spalva;
  return (
    <div class="stulpeliai du">
      <div class="krastas">
        {pradeta ? <section class="blokas tarpai">
          <h1>{riz.pav}</h1>
          <p class={`pastaba ${zyma || 'pilk'}`}>{riz.kodel}</p>
          <p class="pilka">Vietų pamatėte {riz.patikrinta} iš {riz.viso}, būtiniausių {riz.butinuPatikrinta} iš {riz.butinu}.</p>
          <div class="eile">
            {viet ? <a class="myg pagr" href={`#/b/${b.id}/vedlys/${viet.rezimas}/${viet.id}`}>Tęsti apžiūrą</a> : riz.neatsakyti.length > 0 && <a class="myg pagr" href={`#/b/${b.id}/vedlys/likusios/${visi.find((p) => !b.apziura[p.id]?.atsakymas)!.id}`}>Tikrinti likusias ({riz.neatsakyti.length})</a>}
            <a class="myg" href={`#/b/${b.id}/klausimai`}>Klausimai pardavėjui</a>
          </div>
          {liko.length > 0 && <div><h2>Dar pažiūrėkite išeidami</h2><div class="kiti">{liko.map((k) => <a href={`#/b/${b.id}/vedlys/butini/${k.kur}`}>{KUR[k.id]} liko {vietu(k.liko)}</a>)}</div></div>}
          {kitas}
        </section> : <section class="blokas tarpai">
          <h1>Apžiūra vietoje</h1>
          {koks}
          <p>Einate per būstą ir spaudžiate „Gerai“, „Blogai“ arba „Nematau“. Jei, pvz., rūsio nėra, spauskite „Čia to nėra“. Pasiimkite žibintuvėlį, popieriaus lapą ir rutuliuką.</p>
          <div class="eile"><a class="myg pagr" href={`#/b/${b.id}/vedlys/butini`}>Pradėti apžiūrą ({vietu(but.length)})</a><a class="myg" href={`#/b/${b.id}/vedlys/visi`}>Pilna apžiūra ({vietu(visi.length)})</a></div>
          <p class="maza pilka">Trumpa užtrunka apie {Math.round(but.length * 0.7)} min. Galite sustoti bet kada: tęsite nuo tos pačios vietos.</p>
          {kitas}
        </section>}
        {riz.blogi.length > 0 && <section class="blokas"><h2>Rasti trūkumai</h2>
          {riz.blogi.map((p) => <div class="radinys tarpai" key={p.id}>
            <div class="eile" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><h3>{p.radinys}</h3><span class={`zyma ${p.svoris === 3 ? 'blogai' : p.svoris === 2 ? 'prielaida' : ''}`}>{p.svoris === 3 ? 'rimta' : p.svoris === 2 ? 'gali kainuoti' : 'žinoti'}</span></div>
            {b.apziura[p.id]?.pastaba?.trim() && <p style="white-space:pre-line"><b>Jūsų pastaba:</b> {b.apziura[p.id].pastaba}</p>}
            <p>{gresia(p)}</p>
            <PatarimoSaltinis p={p} />
            <ApimtiesKlausimas b={b} p={p} />
            <details><summary>Nuotraukos, pastaba, sąmata{b.apziura[p.id]?.nuotraukos?.length ? ` (${b.apziura[p.id].nuotraukos!.length})` : ''}</summary><Irodymai b={b} p={p} /></details>
          </div>)}
        </section>}
        {riz.nematyti.length > 0 && <section class="blokas"><h2>Nepavyko pamatyti</h2><p class="pilka">Tai nereiškia „gerai“. Įtraukėme į klausimus pardavėjui.</p>
          <ul class="tarpai" style="margin-top:12px">{riz.nematyti.map((p) => <li><a href={`#/b/${b.id}/vedlys/visi/${p.id}`}>{p.klausimas}</a></li>)}</ul></section>}
      </div>
      <div class="krastas">
        {pradeta && <details class="blokas"><summary>Ką jau keitė savininkas</summary><div class="tarpai" style="margin-top:12px">{sav.map((el) => <SavininkoZodis key={el} b={b} el={el} />)}</div></details>}
        {pradeta && <section class="blokas tarpai">
          {koks}
          {!nezinia && <p class="pastaba">{TIPAI.find((x) => x.id === t)!.apie}</p>}
        </section>}
        <section class="blokas"><h2>Visos vietos</h2>
          {VIETOS.map((v) => { const s = visi.filter((p) => p.vieta === v.id); return s.length > 0 && (
            <details><summary>{v.pav} <span class="pilka" style="font-weight:400">{s.every((p) => neraCia(b, p)) ? 'čia to nėra' : `${s.filter((p) => b.apziura[p.id]?.atsakymas && !neraCia(b, p)).length} iš ${s.filter((p) => !neraCia(b, p)).length}`}</span></summary>
              <ul>{s.map((p) => { const a = b.apziura[p.id]?.atsakymas; return <li style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--linija)"><a href={`#/b/${b.id}/vedlys/visi/${p.id}`}>{p.klausimas}</a>{a && <span class={`zyma ${ATS[a][1]}`} style="align-self:start">{ATS[a][0]}</span>}</li>; })}</ul>
            </details>); })}
        </section>
        <details class="blokas"><summary>Iš kur šie patarimai</summary><p class="pilka" style="margin-top:12px">Šaltinį turi tik dalis patarimų. Kiti yra bendra statybų praktika, jų meistras dar nepatvirtino.</p>
          <ul>{visi.map((p) => <li key={p.id} class="sal"><span>{p.radinys}</span><PatarimoSaltinis p={p} /></li>)}</ul></details>
      </div>
      <Atsakomybe papildomai="Apžiūros patarimai yra bendra statybų praktika, ne ekspertizė." />
    </div>
  );
}
