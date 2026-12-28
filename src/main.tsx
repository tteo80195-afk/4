import { Kitam } from './ekranai/Kitam';
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import './stilius.css';
import { ikelti, uzdarytiKlaida, useSaugykla } from './duomenys/saugykla';
import { truksta } from './skaiciai/kaina';
import { rizika } from './apziura/rizika';
import { leistina } from './skaiciai/nuosprendis';
import { suvestine } from './skaiciai/viskas';
import { Ikona, PaaiskinimoVieta, PranesimoVieta } from './ui/komponentai';
import { vardas } from './ui/zodynas';
import { Pradzia } from './ekranai/Pradzia';
import { Naujas } from './ekranai/Naujas';
import { Greitai } from './ekranai/Greitai';
import { Duomenys } from './ekranai/Duomenys';
import { Gauta } from './ekranai/Gauta';
import { Kaina } from './ekranai/Kaina';
import { Paskola } from './ekranai/Paskola';
import { Ikainiai } from './ekranai/Ikainiai';
import { Apziura, Vedlys, type Rezimas } from './ekranai/Apziura';
import { Ataskaita } from './ekranai/Ataskaita';
import { Daugiau } from './ekranai/Daugiau';
import { Derybos } from './ekranai/Derybos';
import { Repeticija } from './ekranai/Repeticija';
import { Po } from './ekranai/Po';
import { Dviese } from './ekranai/Dviese';
import { Kopija } from './ekranai/Kopija';
import { Nuoma } from './ekranai/Nuoma';
import { Palyginti } from './ekranai/Palyginti';
import { Klausimai } from './ekranai/Klausimai';
import { KlientoAtaskaita, Meistras, MeistroApziura } from './ekranai/Meistras';

const MENIU: [string, string][] = [['kaina', 'Kaina'], ['paskola', 'Paskola'], ['apziura', 'Apžiūra'], ['klausimai', 'Klausimai'], ['derybos', 'Kiek siūlyti'], ['repeticija', 'Derybų repeticija'], ['po', 'Po pirkimo'], ['nuoma', 'Pirkti ar nuomotis'], ['ataskaita', 'PDF ataskaita'], ['duomenys', 'Duomenys'], ['daugiau', 'Daugiau']];
const MEISTRO: typeof MENIU = [['apziura', 'Apžiūra'], ['ataskaita', 'Ataskaita'], ['daugiau', 'Daugiau']];
const TELEFONE = ['kaina', 'paskola', 'apziura', 'klausimai', 'daugiau'];

let laukia: (() => void) | null = null, perpiesti = () => {};
const naujaVersija = (f: () => void) => { laukia = f; perpiesti(); };
function Atnaujinimas() {
  const [, nust] = useState(0), f = laukia;
  useEffect(() => { perpiesti = () => nust((x) => x + 1); perpiesti(); return () => { perpiesti = () => {}; }; }, []);
  return f && <p class="pastaba eile" style="justify-content:space-between;margin-bottom:16px">Yra nauja programos versija.<button class="myg" onClick={f}>Atnaujinti</button></p>;
}

function useKelias() {
  const [k, nust] = useState(location.hash);
  useEffect(() => { const f = () => { nust(location.hash); scrollTo(0, 0); }; addEventListener('hashchange', f);
    // Adresas galėjo pasikeisti dar prieš mums pradedant klausytis.
    nust(location.hash); return () => removeEventListener('hashchange', f); }, []);
  return k.replace(/^#\/?/, '').split('/').filter(Boolean);
}

function Programa() {
  const s = useSaugykla(), [a, id, ek, p1, p2] = useKelias();
  const b = a === 'b' ? s.bustai.find((x) => x.id === id) : undefined;
  if (!s.ikelta) return null;
  let vidus, meniu = false;
  if (a === 'naujas') vidus = <Naujas />;
  else if (a === 'greitai') vidus = <Greitai f={s.finansai} ik={s.ik} />;
  else if (a === 'ikainiai') vidus = <Ikainiai ik={s.ik} rodyti={id} />;
  else if (a === 'palyginti') vidus = <Palyginti />;
  else if (a === 'meistras') vidus = <Meistras />;
  else if (a === 'dviese') vidus = <Dviese />;
  else if (a === 'kopija') vidus = <Kopija />;
  else if (a === 'r') vidus = <Gauta key={id} kodas={id ?? ''} ik={s.ik} />;
  else if (a === 'b' && !b) vidus = <div class="tarpai"><h1>Tokio būsto nėra</h1><p>Gal jį ištrynėte arba atidarėte nuorodą kitame įrenginyje.</p><a class="myg" href="#/">Mano būstai</a></div>;
  else if (b) {
    if (b.uzsakymas) { meniu = true; vidus = ek === 'ataskaita' ? <KlientoAtaskaita key={b.id} b={b} /> : ek === 'daugiau' ? <Daugiau b={b} /> : <MeistroApziura key={b.id} b={b} />; }
    else if (ek === 'tekstas') vidus = <Naujas id={b.id} />;
    else if (ek === 'vedlys') vidus = <Vedlys key={p2} b={b} rezimas={(p1 === 'visi' || p1 === 'likusios' ? p1 : 'butini') as Rezimas} id={p2} />;
    else {
      meniu = true;
      if (ek === 'daugiau') vidus = <Daugiau b={b} />;
      else if (ek === 'klausimai') vidus = <Klausimai b={b} />;
      else if (ek === 'apziura') vidus = <Apziura b={b} riz={rizika(b)} />;
      else if (ek === 'duomenys') vidus = <Duomenys key={b.id} b={b} eiti={p1} />;
      else if (ek === 'kitam') vidus = <Kitam key={b.id} b={b} />;
      // Ne forma: kitaip įrašius pirmą skaitmenį ekranas peršoktų į rezultatą.
      else if (truksta(b).length) vidus = <div class="blokas tarpai"><h1>Dar trūksta duomenų</h1><p>Įrašykite: {truksta(b).join(' ir ')}. Tada bus galima skaičiuoti.</p><a class="myg pagr" href={`#/b/${b.id}/duomenys`}>Įrašyti duomenis</a></div>;
      else {
        const sv = suvestine(b, s.finansai, s.ik);
        vidus = ek === 'paskola' ? <Paskola s={sv} f={s.finansai} ik={s.ik} /> : ek === 'derybos' ? <Derybos key={b.id} b={b} f={s.finansai} s={sv} ik={s.ik} /> : ek === 'po' ? <Po b={b} f={s.finansai} ik={s.ik} s={sv} /> : ek === 'repeticija' ? <Repeticija key={b.id} b={b} f={s.finansai} s={leistina(b, s.finansai, s.ik, sv)} /> : ek === 'nuoma' ? <Nuoma b={b} f={s.finansai} s={sv} ik={s.ik} />
          : ek === 'ataskaita' ? <Ataskaita b={b} f={s.finansai} s={sv} ik={s.ik} /> : <Kaina key={b.id} b={b} f={s.finansai} s={sv} ik={s.ik} />;
      }
    }
  } else vidus = <Pradzia />;
  const dabar = b?.uzsakymas && !['ataskaita', 'daugiau'].includes(ek) || ek === 'kitam' ? 'apziura' : ek ?? 'kaina';
  // Telefone kiti įrankiai yra „Daugiau“ viduje, todėl ten pažymime jį.
  const aktyvus = (k: string) => (dabar === k ? 'page' : k === 'daugiau' && !b?.uzsakymas && !TELEFONE.includes(dabar) ? 'true' : undefined);
  return (
    <div class="karkasas">
      <header class="virsus"><div>
        {a ? <a class="atgal" href={ek === 'tekstas' ? `#/b/${id}/duomenys` : ek === 'vedlys' || ek === 'kitam' ? `#/b/${id}/apziura` : b?.uzsakymas ? '#/meistras' : '#/'}><Ikona v="atgal" d={20} />{ek === 'tekstas' ? 'Duomenys' : ek === 'vedlys' || ek === 'kitam' ? 'Apžiūra' : b?.uzsakymas ? 'Apžiūros' : !b && !s.bustai.length ? 'Pradžia' : 'Būstai'}</a> : null}
        <span class="vardas">{b ? vardas(b) : a ? '' : 'Ar verta pirkti?'}</span>
        <nav aria-label="Pagrindinis"><a href="#/">Būstai</a><a href="#/palyginti">Palyginti</a><a href="#/dviese">Dviese</a><a href="#/ikainiai">Įkainiai</a><a href="#/kopija">Kopija</a></nav>
      </div></header>
      <div class={`turinys ${meniu ? 'su-meniu' : 'be-meniu'}`}>
        {meniu && <nav class="meniu" aria-label="Būsto dalys"><ul class={b!.uzsakymas ? 'trumpas' : ''}>{(b!.uzsakymas ? MEISTRO : MENIU).map(([k, p]) => <li class={TELEFONE.includes(k) || b!.uzsakymas ? '' : 'tik-placiai'}><a href={`#/b/${id}/${k}`} aria-current={aktyvus(k)}><Ikona v={k} d={22} /><span>{p}</span></a></li>)}</ul></nav>}
        <main>{ek !== 'vedlys' && <Atnaujinimas />}{s.klaida && <p class="pastaba blogai" role="alert">{s.klaida} <button class="nuoroda" onClick={uzdarytiKlaida}>Supratau</button></p>}{vidus}</main>
      </div>
      <PaaiskinimoVieta ik={s.ik} /><PranesimoVieta />
    </div>
  );
}

ikelti();
render(<Programa />, document.getElementById('app')!);
if (location.protocol !== 'file:' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  const buvo = !!navigator.serviceWorker.controller; let paspausta = false;
  navigator.serviceWorker.register('./sw.js').then((r) => {
    const siulyti = (n: ServiceWorker) => naujaVersija(() => { paspausta = true; n.postMessage('atnaujinti'); });
    if (r.waiting && buvo) siulyti(r.waiting);
    r.addEventListener('updatefound', () => {
      const n = r.installing;
      n?.addEventListener('statechange', () => { if (n.state === 'installed' && buvo) siulyti(n); });
    });
  }).catch(() => {});
  // Kitame lange gali būti neįrašytas tekstas: ten tik pasiūlome perkrauti.
  if (buvo) navigator.serviceWorker.addEventListener('controllerchange', () => (paspausta ? location.reload() : naujaVersija(() => location.reload())), { once: true });
}
