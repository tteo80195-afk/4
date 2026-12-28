import { useRef, useState } from 'preact/hooks';
import { eksportas, importuoti, KopijosKlaida, perskaityti, type Kopija as K } from '../duomenys/kopija';
import { useSaugykla } from '../duomenys/saugykla';
import { linksnis } from '../skaiciai/formatas';
import { atsisiusti, Atsakomybe, pranesti } from '../ui/komponentai';
import { vardas } from '../ui/zodynas';

const bustu = (n: number) => `${n} ${linksnis(n, 'būstas', 'būstai', 'būstų')}`;
export async function atsisiustiKopija(id?: string, pav = 'visi') {
  try {
    const v = pav.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    atsisiusti(new Blob([await eksportas(id)], { type: 'application/json' }), `ar-verta-pirkti-${v || 'bustas'}-${new Date().toLocaleDateString('sv')}.json`);
    pranesti('Kopija atsisiųsta.');
  } catch { pranesti('Kopijos padaryti nepavyko.'); }
}

export function Kopija() {
  const { bustai, meistras } = useSaugykla(), f = useRef<HTMLInputElement>(null);
  const [k, nust] = useState<K | null>(null), [kl, nustKl] = useState(''), [fin, nustFin] = useState(!bustai.length && !meistras.vardas);
  const jau = k ? k.bustai.filter((b) => bustai.some((x) => x.id === b.id)) : [];
  const skaityti = async (x: File | undefined) => {
    if (!x) return;
    nust(null); nustKl('');
    try { nust(perskaityti(await x.text())); } catch (e) { nustKl(`${e instanceof KopijosKlaida ? e.message : 'Failo perskaityti nepavyko.'} Jūsų duomenys nepakeisti.`); }
    if (f.current) f.current.value = '';
  };
  const deti = async (esami: 'keisti' | 'palikti') => {
    try { const n = await importuoti(k!, esami, fin); nust(null); pranesti(`Įkelta: ${bustu(n)}.`); location.hash = '#/'; } catch { nustKl('Įrašyti nepavyko, gal trūksta vietos įrenginyje. Jūsų duomenys nepakeisti.'); }
  };
  return (
    <div class="krastas-tarpai" style="max-width:760px">
      <h1>Atsarginė kopija</h1>
      <p>Duomenys yra tik šiame įrenginyje. Prieš keisdami telefoną ar valydami naršyklę atsisiųskite kopiją.</p>
      {location.protocol === 'file:' && <p class="pastaba">Programa atidaryta iš failo. Perkėlę arba pervadinę jį, kai kuriose naršyklėse duomenų neberasite, todėl prieš tai atsisiųskite kopiją.</p>}
      <section class="blokas tarpai"><h2>Atsisiųsti</h2>
        <p class="pilka">Faile bus būstai, apžiūros, nuotraukos, paskolos duomenys su pajamomis, poros atsakymai ir visi rezultatai. Laikykite jį sau.</p>
        <button class="myg pagr plotis" disabled={!bustai.length} onClick={() => atsisiustiKopija()}>Atsisiųsti viską ({bustu(bustai.length)})</button>
        {bustai.length > 0 && <details><summary>Tik vieną būstą</summary><p class="maza pilka">Tinka siųsti kitam žmogui: be pajamų ir kitų paskolų, bet su jūsų įnašu.</p>{bustai.map((b) => <button class="nuoroda" style="display:block" onClick={() => atsisiustiKopija(b.id, vardas(b))}>{vardas(b)}</button>)}</details>}
      </section>
      <section class="blokas tarpai"><h2>Įkelti</h2>
        <input ref={f} id="kop" type="file" accept=".json,application/json" class="tik-skaitytuvui" tabIndex={-1} aria-label="Kopijos failas" onChange={(e) => skaityti(e.currentTarget.files?.[0])} />
        <button class="myg plotis" onClick={() => f.current?.click()}>Pasirinkti failą</button>
        {kl && <p class="pastaba blogai" role="alert">{kl}</p>}
        {k && <div class="pastaba tarpai"><p><b>Faile {bustu(k.bustai.length)}{k.nuotraukos.length > 0 && `, ${k.nuotraukos.length} ${linksnis(k.nuotraukos.length, 'nuotrauka', 'nuotraukos', 'nuotraukų')}`}.</b> {k.bustai.map(vardas).join(', ')}</p>
          {(k.finansai || k.savi || (k.meistras && meistras.vardas)) && <label class="varnele"><input type="checkbox" checked={fin} onChange={(e) => nustFin(e.currentTarget.checked)} /><span>Pakeisti ir paskolos duomenis, poros atsakymus{k.meistras && meistras.vardas ? `, meistro vardą (${meistras.vardas} → ${k.meistras.vardas})` : ''} bei savus įkainius tais, kurie faile</span></label>}
          {jau.length > 0 && <p>{jau.length === k.bustai.length ? 'Visi jie čia jau yra. Jei failą gavote atgal iš kito žmogaus, imkite iš failo: jo apžiūra pakeis jūsiškę.' : `Čia jau yra: ${jau.map(vardas).join(', ')}.`}</p>}
          <div class="eile">{jau.length ? <><button class="myg pagr" onClick={() => deti('keisti')}>Imti iš failo</button><button class="myg" onClick={() => deti('palikti')}>Palikti savo, pridėti tik naujus</button></> : <button class="myg pagr" onClick={() => deti('keisti')}>Įkelti</button>}<button class="nuoroda" onClick={() => nust(null)}>Atšaukti</button></div>
        </div>}
      </section>
      <Atsakomybe />
    </div>
  );
}
