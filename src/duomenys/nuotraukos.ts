import { useEffect, useState } from 'preact/hooks';
import { deti, gauti, trinti, type Nuotrauka } from './db';
import { keistiBusta, naujasId } from './saugykla';

const DYDIS = 1400;

/** Sumažina nuotrauką įrenginyje: telefono 5 MB virsta maždaug 200–300 KB. Vietos (GPS) žyma taip pat dingsta. */
export async function sumazinti(f: Blob): Promise<ArrayBuffer> {
  const v = await createImageBitmap(f, { imageOrientation: 'from-image' });
  const k = Math.min(1, DYDIS / Math.max(v.width, v.height));
  const c = document.createElement('canvas');
  c.width = Math.round(v.width * k); c.height = Math.round(v.height * k);
  c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
  v.close();
  const b = await new Promise<Blob | null>((g) => c.toBlob(g, 'image/jpeg', 0.75));
  if (!b) throw new Error('nepavyko paruošti nuotraukos');
  return b.arrayBuffer();
}

/** Grąžina, kiek failų perskaityti nepavyko: dėl vieno blogo kiti nedingsta. */
export async function pridetiNuotraukas(bustas: string, punktas: string, failai: Iterable<File>): Promise<number> {
  let blogi = 0;
  for (const f of [...failai]) {
    const duomenys = await sumazinti(f).catch(() => null);
    if (!duomenys) { blogi++; continue; }
    const n: Nuotrauka = { id: naujasId(), bustas, punktas, laikas: Date.now(), tipas: 'image/jpeg', duomenys };
    await deti('nuotraukos', n);
    let yra = false; // kol ruošėme, būstą galėjo ištrinti
    keistiBusta(bustas, (b) => { yra = true; return { apziura: { ...b.apziura, [punktas]: { ...b.apziura[punktas], nuotraukos: [...(b.apziura[punktas]?.nuotraukos ?? []), n.id] } } }; });
    if (!yra) await trinti('nuotraukos', n.id);
  }
  return blogi;
}
export async function trintiNuotrauka(bustas: string, punktas: string, id: string) {
  keistiBusta(bustas, (b) => ({ apziura: { ...b.apziura, [punktas]: { ...b.apziura[punktas], nuotraukos: (b.apziura[punktas]?.nuotraukos ?? []).filter((x) => x !== id) } } }));
  await trinti('nuotraukos', id);
}
export const nuotrauka = (id: string) => gauti<Nuotrauka>('nuotraukos', id);

export function useNuotrauka(id: string): string | null {
  const [u, nust] = useState<string | null>(null);
  useEffect(() => {
    let url: string | null = null, gyva = true;
    nuotrauka(id).then((n) => { if (n && gyva) { url = URL.createObjectURL(new Blob([n.duomenys], { type: n.tipas })); nust(url); } });
    return () => { gyva = false; if (url) URL.revokeObjectURL(url); };
  }, [id]);
  return u;
}
