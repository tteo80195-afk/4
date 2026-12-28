import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import './stilius.css';
import { ikelti, uzdarytiKlaida, useSaugykla } from './duomenys/saugykla';
import { truksta } from './skaiciai/kaina';
import { rizika } from './apziura/rizika';
import { suvestine } from './skaiciai/viskas';
import { Ikona, PaaiskinimoVieta, PranesimoVieta } from './ui/komponentai';
import { vardas } from './ui/zodynas';
import { Pradzia } from './ekranai/Pradzia';
import { Naujas } from './ekranai/Naujas';
import { Duomenys } from './ekranai/Duomenys';
import { Kaina } from './ekranai/Kaina';
import { Paskola } from './ekranai/Paskola';
import { Ikainiai } from './ekranai/Ikainiai';
import { Apziura, Vedlys, type Rezimas } from './ekranai/Apziura';
import { Klausimai } from './ekranai/Klausimai';

const MENIU: [string, string, string][] = [['kaina', 'Tikroji kaina', 'Kaina'], ['paskola', 'Paskola', 'Paskola'], ['apziura', 'Apžiūra', 'Apžiūra'], ['klausimai', 'Klausimai', 'Klausimai'], ['duomenys', 'Duomenys', 'Duomenys']];

function useKelias() {
  const [k, nust] = useState(location.hash);
  useEffect(() => { const f = () => { nust(location.hash); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return k.replace(/^#\/?/, '').split('/').filter(Boolean);
}

function Programa() {
  const s = useSaugykla(), [a, id, ek, p1, p2] = useKelias();
  const b = a === 'b' ? s.bustai.find((x) => x.id === id) : undefined;
  if (!s.ikelta) return null;
  let vidus, meniu = false;
  if (a === 'naujas') vidus = <Naujas />;
  else if (a === 'ikainiai') vidus = <Ikainiai ik={s.ik} rodyti={id} />;
  else if (a === 'b' && !b) vidus = <div class="tarpai"><h1>Tokio būsto nėra</h1><p>Gal jį ištrynėte arba atidarėte nuorodą kitame įrenginyje.</p><a class="myg" href="#/">Mano būstai</a></div>;
  else if (b) {
    if (ek === 'tekstas') vidus = <Naujas id={b.id} />;
    else if (ek === 'vedlys') vidus = <Vedlys key={p2} b={b} rezimas={(p1 === 'visi' ? 'visi' : 'butini') as Rezimas} id={p2} />;
    else {
      meniu = true;
      if (ek === 'klausimai') vidus = <Klausimai b={b} />;
      else if (ek === 'apziura') vidus = <Apziura b={b} riz={rizika(b)} />;
      else if (ek === 'duomenys' || truksta(b).length) vidus = <Duomenys key={b.id} b={b} />;
      else {
        const sv = suvestine(b, s.finansai, s.ik);
        vidus = ek === 'paskola' ? <Paskola s={sv} f={s.finansai} ik={s.ik} /> : <Kaina b={b} s={sv} ik={s.ik} />;
      }
    }
  } else vidus = <Pradzia />;
  const dabar = ek ?? 'kaina';
  return (
    <div class="karkasas">
      <header class="virsus"><div>
        {a ? <a class="atgal" href={ek === 'tekstas' ? `#/b/${id}/duomenys` : ek === 'vedlys' ? `#/b/${id}/apziura` : '#/'}><Ikona v="atgal" d={20} />{ek === 'tekstas' ? 'Duomenys' : ek === 'vedlys' ? 'Apžiūra' : 'Būstai'}</a> : null}
        <span class="vardas">{b ? vardas(b) : a ? '' : 'Ar verta pirkti?'}</span>
        <nav aria-label="Pagrindinis"><a href="#/">Būstai</a><a href="#/palyginti">Palyginti</a><a href="#/ikainiai">Įkainiai</a></nav>
      </div></header>
      <div class={`turinys ${meniu ? 'su-meniu' : 'be-meniu'}`}>
        {meniu && <nav class="meniu" aria-label="Būsto dalys"><ul>{MENIU.map(([k, p, t]) => <li><a href={`#/b/${id}/${k}`} aria-current={dabar === k ? 'page' : undefined}><Ikona v={k} d={22} /><span class="tik-telefone">{t}</span><span class="tik-placiai">{p}</span></a></li>)}</ul></nav>}
        <main>{s.klaida && <p class="pastaba blogai" role="alert">{s.klaida} <button class="nuoroda" onClick={uzdarytiKlaida}>Supratau</button></p>}{vidus}</main>
      </div>
      <PaaiskinimoVieta ik={s.ik} /><PranesimoVieta />
    </div>
  );
}

ikelti();
render(<Programa />, document.getElementById('app')!);
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch(() => {});
