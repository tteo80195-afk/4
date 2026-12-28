/** Plona IndexedDB apvalkalėlė. Viskas lieka šiame įrenginyje. */
let atidaryta: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  atidaryta ??= new Promise((gerai, blogai) => {
    const r = indexedDB.open('ar-verta-pirkti', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('bustai', { keyPath: 'id' });
      r.result.createObjectStore('nuotraukos', { keyPath: 'id' });
      r.result.createObjectStore('kita');
    };
    r.onsuccess = () => { r.result.onclose = () => { atidaryta = null; }; gerai(r.result); };
    r.onerror = () => { atidaryta = null; blogai(r.error); };
  });
  return atidaryta;
}
/** Telefonas gali nutraukti ryšį, kai programa pabūna fone: tada atidarome iš naujo ir bandome dar kartą. */
async function operacija(s: Saugykla | Saugykla[], rezimas: IDBTransactionMode): Promise<IDBTransaction> {
  try { return (await db()).transaction(s, rezimas); } catch (e) { if ((e as Error).name !== 'InvalidStateError') throw e; atidaryta = null; return (await db()).transaction(s, rezimas); }
}
type Saugykla = 'bustai' | 'nuotraukos' | 'kita';

async function veiksmas<T>(s: Saugykla, rezimas: IDBTransactionMode, f: (o: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = await operacija(s, rezimas);
  const r = f(t.objectStore(s));
  return new Promise((gerai, blogai) => {
    if (rezimas === 'readonly') r.onsuccess = () => gerai(r.result);
    else t.oncomplete = () => gerai(r.result);
    t.onerror = t.onabort = () => blogai(t.error ?? r.error);
  });
}
export const gauti = <T>(s: Saugykla, k: string) => veiksmas<T | undefined>(s, 'readonly', (o) => o.get(k));
export const visi = <T>(s: Saugykla) => veiksmas<T[]>(s, 'readonly', (o) => o.getAll());
export const deti = (s: Saugykla, v: unknown, k?: string) => veiksmas(s, 'readwrite', (o) => (k === undefined ? o.put(v) : o.put(v, k)));
export const trinti = (s: Saugykla, k: string) => veiksmas(s, 'readwrite', (o) => o.delete(k));

/** Importas viena operacija: arba įrašoma viskas, arba nieko. */
export async function irasytiVisa(bustai: { id: string }[], nuotraukos: Nuotrauka[], kita: [string, unknown][], trintiNuotraukas: string[]) {
  const t = await operacija(['bustai', 'nuotraukos', 'kita'], 'readwrite');
  for (const id of trintiNuotraukas) t.objectStore('nuotraukos').delete(id);
  for (const b of bustai) t.objectStore('bustai').put(b);
  for (const n of nuotraukos) t.objectStore('nuotraukos').put(n);
  for (const [k, v] of kita) t.objectStore('kita').put(v, k);
  return new Promise<void>((gerai, blogai) => { t.oncomplete = () => gerai(); t.onerror = t.onabort = () => blogai(t.error); });
}

export interface Nuotrauka { id: string; bustas: string; punktas: string; laikas: number; tipas: string; duomenys: ArrayBuffer }
