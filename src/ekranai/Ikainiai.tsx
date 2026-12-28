import { useEffect, useState } from 'preact/hooks';
import type { Ikainiai as I } from '../tipai';
import { IKAINIU_DATA, IKAINIU_GRUPES, NUMATYTIEJI, TIK_ZINIAI } from '../skaiciai/ikainiai';
import { intervalasTiksliai } from '../skaiciai/formatas';
import { keistiIkaini } from '../duomenys/saugykla';
import { Atsakomybe, Saltiniai, SkLaukas, TipoZyma } from '../ui/komponentai';

function Vienas({ id, ik, atidarytas }: { id: string; ik: I; atidarytas: boolean }) {
  const [keisti, nust] = useState(false);
  const i = ik[id];
  const [nuo, nN] = useState<number | null>(i.nuo), [iki, nI] = useState<number | null>(i.iki);
  const gerai = nuo !== null && iki !== null && nuo <= iki;
  return (
    <div class="ikainis" id={`ik-${id}`} style={atidarytas ? { background: 'var(--rulete-svelni)', margin: '0 -8px', padding: '12px 8px' } : undefined}>
      <div class="v"><b>{i.pavadinimas}</b><b class="sk">{intervalasTiksliai(i, '', 3)}</b></div>
      <p style="margin:4px 0"><TipoZyma i={i} /> {TIK_ZINIAI.has(id) && <span class="zyma">tik žiniai</span>} <span class="maza pilka">{i.vienetas}</span></p>
      <Saltiniai i={i} />
      {TIK_ZINIAI.has(id) ? null : keisti ? <div class="tarpai" style="margin-top:10px">
        <div class="pora"><SkLaukas pav="Nuo" nulis po={4} v={nuo} keisti={nN} /><SkLaukas pav="Iki" nulis po={4} v={iki} keisti={nI} klaida={!gerai && nuo !== null && iki !== null ? 'Turi būti ne mažiau už „nuo“.' : null} /></div>
        <div class="eile"><button class="myg pagr" disabled={!gerai} onClick={() => { keistiIkaini(id, { nuo: nuo!, iki: iki! }); nust(false); }}>Išsaugoti</button><button class="myg" onClick={() => nust(false)}>Atšaukti</button></div>
      </div> : <div class="eile" style="gap:20px"><button class="nuoroda" onClick={() => { nN(i.nuo); nI(i.iki); nust(true); }}>Įrašyti savo</button>
        {i.tipas === 'savas' && <button class="nuoroda" onClick={() => keistiIkaini(id, null)}>Grąžinti pradinį ({intervalasTiksliai(NUMATYTIEJI[id], '', 3)})</button>}</div>}
    </div>
  );
}

export function Ikainiai({ ik, rodyti }: { ik: I; rodyti?: string }) {
  useEffect(() => { if (rodyti) document.getElementById(`ik-${rodyti}`)?.scrollIntoView({ block: 'center' }); }, [rodyti]);
  const visi = Object.keys(ik), prielaidu = visi.filter((i) => ik[i].prielaida).length;
  return (
    <div class="krastas-tarpai" style="max-width:820px">
      <div><h1>Įkainiai ir šaltiniai</h1><p class="pilka">Iš šių skaičių skaičiuojama viskas, išskyrus pažymėtus „tik žiniai“. Tikrinta {IKAINIU_DATA}. Iš {visi.length} įkainių {prielaidu} yra prielaidos: jas pažymėjome. Jei turite meistro ar banko pasiūlymą, įrašykite savo skaičių.</p></div>
      {IKAINIU_GRUPES.map((g) => (
        <details class="blokas" open={!!rodyti && ik[rodyti]?.grupe === g.id}>
          <summary>{g.pav}</summary>
          {visi.filter((i) => ik[i].grupe === g.id).map((i) => <Vienas key={i} id={i} ik={ik} atidarytas={i === rodyti} />)}
        </details>
      ))}
      <Atsakomybe />
    </div>
  );
}
