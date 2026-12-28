import type { jsPDF } from 'jspdf';
import type { Nuotrauka } from '../duomenys/db';
import type { Blokas, Ataskaita } from './modelis';

const ATS = 'Tai ne statinio ekspertizė, ne turto vertinimas ir ne finansinė konsultacija.';
export interface Priemones { sriftai: [string, string]; nuotrauka: (id: string) => Promise<Nuotrauka | undefined> }
const b64 = (d: ArrayBuffer) => { const u = new Uint8Array(d); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
export const iBase64 = b64;

const PAKAITALAI: Record<string, string> = { '≈': '~', '≤': '<=', '≥': '>=', '≠': '!=', '№': 'Nr.', '‰': ' promil.', '→': '->', '←': '<-', '½': '1/2', '¼': '1/4', '¾': '3/4', '‑': '-', '‐': '-', '‒': '–', '✓': '+', '✔': '+', '✗': 'x', '′': "'", '″': '"', '‘': "'", '‚': ',' };
const KIRILICA: Record<string, string> = Object.fromEntries('а:a б:b в:v г:g д:d е:e ё:io ж:ž з:z и:i й:j к:k л:l м:m н:n о:o п:p р:r с:s т:t у:u ф:f х:ch ц:c ч:č ш:š щ:šč ъ: ы:y ь: э:e ю:iu я:ia і:i ї:ji є:je ґ:g ў:u'.split(' ').map((x) => x.split(':') as [string, string]));
/** Ko šrifte nėra, pakeičiame artimiausiu; ko pakeisti nemokame, rodome „?“, kad niekas nedingtų tyliai. */
export function pakeistiZenklus(s: string, yra: (c: string) => boolean): string {
  let r = '';
  for (const c of s.normalize('NFC').replace(/[\u00a0\u2000-\u200a\u202f\t]/g, ' ')) {
    if (c === '\n' || c === ' ' || yra(c)) { r += c; continue; }
    if (/[\p{Cc}\p{Cf}\p{Mn}\ufe0f]/u.test(c)) continue;
    const k = KIRILICA[c.toLowerCase()], be = c.normalize('NFD').replace(/\p{Mn}/gu, '');
    r += PAKAITALAI[c] ?? (k !== undefined ? (c === c.toLowerCase() ? k : k.charAt(0).toUpperCase() + k.slice(1)) : be !== c && [...be].every(yra) ? be : '?');
  }
  return r;
}

export async function pdf(a: Ataskaita, p: Priemones): Promise<jsPDF> {
  const { jsPDF: PDF } = await import('jspdf');
  const d = new PDF({ unit: 'mm', format: 'a4', compress: true });
  d.addFileToVFS('b4.ttf', p.sriftai[0]); d.addFont('b4.ttf', 'Barlow', 'normal'); d.addFileToVFS('b6.ttf', p.sriftai[1]); d.addFont('b6.ttf', 'Barlow', 'bold');
  d.setProperties({ title: a.antraste, subject: a.po, creator: 'Ar verta pirkti?' }); d.setLanguage('lt');
  const K = 18, W = 210 - 2 * K, APACIA = 276;
  let y = 20;
  const R = '#171a1c', PILKA = '#5b6461', LIN = '#d3d8d5';
  const sr = (dydis: number, st: 'normal' | 'bold' = 'normal', sp = R) => { d.setFont('Barlow', st); d.setFontSize(dydis); d.setTextColor(sp); };
  // jsPDF ties ženklu, kurio šrifte nėra, nutraukia visą eilutę, todėl kiekvieną ženklą patikriname pačiame šrifte.
  d.setFont('Barlow', 'normal');
  const gl = (d.getFont() as unknown as { metadata: { characterToGlyph: (k: number) => number } }).metadata, yra = (c: string) => gl.characterToGlyph(c.codePointAt(0)!) > 0;
  const svarus = (s: string) => pakeistiZenklus(s, yra);
  /** Laužymas žodžiais; nedalomi tarpai lieka nedalomi. */
  const lauzyti = (s: string, w: number) => s.split('\n').flatMap((e) => {
    const eil: string[] = []; let dab = '';
    const zodziai = e.split(' ').flatMap((z) => { const t = svarus(z); if (d.getTextWidth(t) <= w) return [t]; const r: string[] = []; let q = ''; for (const c of t) { if (d.getTextWidth(q + c) > w) { r.push(q); q = ''; } q += c; } return [...r, q]; });
    for (const z of zodziai) { const n = dab ? `${dab} ${z}` : z; if (dab && d.getTextWidth(n) > w) { eil.push(dab); dab = z; } else dab = n; }
    return [...eil, dab];
  });
  const vieta = (h: number) => { if (y + h > APACIA) { d.addPage(); y = 20; } };
  /** Nedidelė lentelė per lapą nekeliama: kitaip lape liktų „Iš viso“ be antraštės. */
  const aukstis = (b: Extract<Blokas, { t: 'lentele' }>) => { const h = (b.eil.length + (b.suma ? 2 : 1)) * 7.3; return h > 130 ? 30 : h; };
  const tekstas = (s: string, dydis: number, st: 'normal' | 'bold' = 'normal', sp = R, x = K, w = W) => { sr(dydis, st, sp); const h = dydis * 0.47; for (const e of lauzyti(s, w)) { vieta(h); sr(dydis, st, sp); d.text(e, x, y + h * 0.75); y += h; } };
  const linija = (yy: number, sp = LIN, st = 0.2) => { d.setDrawColor(sp); d.setLineWidth(st); d.line(K, yy, K + W, yy); };

  d.setFillColor('#ffc627'); d.rect(0, 0, 210, 6, 'F'); d.setDrawColor(R); d.setLineWidth(0.3); for (let x = 5; x < 210; x += 5) d.line(x, 0, x, x % 25 ? 2 : 3.6);
  tekstas(a.antraste, 22, 'bold'); y += 1; tekstas(`${a.po} · ${a.data}`, 10.5, 'normal', PILKA); y += 5;
  let nuo: 0 | 1 | 2 = 0, virsus = 20;
  for (let i = 0; i < a.blokai.length; i++) {
    const b = a.blokai[i];
    if (b.t === 'skyrius') { y += 5; const kitas = a.blokai[i + 1]; vieta(kitas?.t === 'radinys' ? 60 : kitas?.t === 'lentele' ? 12 + aukstis(kitas) : kitas?.t === 'didelis' ? 44 : 26); tekstas(b.tekstas, 14, 'bold'); y += 1.5; }
    else if (b.t === 'didelis') { vieta(20); tekstas(b.pav, 10.5, 'normal', PILKA); y += 1; tekstas(b.tekstas, 24, 'bold'); y += 2; }
    else if (b.t === 'pastraipa') { const kitas = a.blokai[i + 1]; if (kitas?.t === 'lentele') vieta(8 + aukstis(kitas)); tekstas(b.tekstas, 10.5); y += 2; }
    else if (b.t === 'maza') { tekstas(b.tekstas, 9, 'normal', PILKA); y += 2; }
    else if (b.t === 'svarbu') { sr(10.5); const e = lauzyti(b.tekstas, W - 8), h = e.length * 5 + 5; vieta(h); d.setFillColor('#fbe6e4'); d.roundedRect(K, y, W, h, 1.5, 1.5, 'F'); e.forEach((x, k) => d.text(x, K + 4, y + 6.2 + k * 5)); y += h + 2; }
    else if (b.t === 'sarasas') {
      const zym = b.langeliai ? 6 : 4;
      for (const x of b.is) { sr(10.5); const h = 5; const e = lauzyti(x, W - zym); vieta(e.length * h + 1); if (b.langeliai) { d.setDrawColor(R); d.setLineWidth(0.25); d.rect(K, y + 0.7, 3.2, 3.2); } else { d.setFillColor(R); d.circle(K + 1, y + 2.4, 0.6, 'F'); } e.forEach((t) => { d.text(t, K + zym, y + 3.7); y += h; }); y += 1.2; }
      y += 1;
    } else if (b.t === 'poros') {
      for (const [k, v] of b.is) { sr(10.5, 'bold'); const e = lauzyti(v, W * 0.5), ke = (sr(10.5), lauzyti(k, W * 0.45)), n = Math.max(e.length, ke.length); vieta(n * 5 + 2); sr(10.5, 'normal', PILKA); ke.forEach((t, j) => d.text(t, K, y + 4.4 + j * 5)); sr(10.5, 'bold'); e.forEach((t, j) => d.text(t, K + W, y + 4.4 + j * 5, { align: 'right' })); y += n * 5 + 1.6; linija(y); }
      y += 3;
    } else if (b.t === 'lentele') {
      const st = [W - 72, 36, 36], galas = [K + W - 36, K + W];
      const eil = (c: string[], pav: 'bold' | 'normal', sp = R, dyd = 10.5) => { sr(dyd, pav, sp); const e = lauzyti(c[0], st[0] - 3), h = Math.max(1, e.length) * 4.8 + 2.4; vieta(h); sr(dyd, pav, sp); e.forEach((t, j) => d.text(t, K, y + 4.6 + j * 4.8)); c.slice(1).forEach((t, j) => d.text(svarus(t), galas[j], y + 4.6, { align: 'right' })); y += h; };
      vieta(aukstis(b)); eil(b.antraste, 'normal', PILKA, 9); linija(y);
      for (const e of b.eil) { eil(e, 'normal'); linija(y); }
      if (b.suma) { linija(y, R, 0.5); eil(b.suma, 'bold'); }
      y += 2;
    } else if (b.t === 'radinys') {
      const foto = (await Promise.all(b.nuotraukos.map(p.nuotrauka))).filter((x): x is Nuotrauka => !!x);
      vieta(foto.length ? 66 : 16); linija(y); y += 2;
      const zs = svarus(b.zyma); sr(9, b.rimta ? 'bold' : 'normal', b.rimta ? '#ffffff' : PILKA); const zw = d.getTextWidth(zs) + (b.rimta ? 5 : 0);
      if (b.rimta) { d.setFillColor('#b02a1c'); d.roundedRect(K + W - zw, y - 0.2, zw, 5.8, 1, 1, 'F'); }
      d.text(zs, K + W - (b.rimta ? 2.5 : 0), y + 3.8, { align: 'right' });
      tekstas(b.pav, 11.5, 'bold', R, K, W - zw - 4); y += 0.6; if (b.tekstas) tekstas(b.tekstas, 10.5); if (b.samata) tekstas(`Sąmata: ${b.samata}`, 10.5, 'bold');
      y += 1.5; let x = K, eilH = 0;
      for (const f of foto) {
        // Viena sugadinta nuotrauka neturi sustabdyti visos ataskaitos.
        let s: string, pr: ReturnType<typeof d.getImageProperties>; try { s = b64(f.duomenys); pr = d.getImageProperties(s); if (!(pr.width > 0 && pr.height > 0)) continue; } catch { continue; }
        const k = Math.min(56 / pr.width, 48 / pr.height), w = pr.width * k, h = pr.height * k;
        if (x + w > K + W + 0.1) { x = K; y += eilH + 3; eilH = 0; }
        if (y + h > APACIA) { d.addPage(); y = 20; x = K; eilH = 0; }
        d.addImage(s, pr.fileType, x, y, w, h, f.id, 'FAST'); x += w + 3; eilH = Math.max(eilH, h);
      }
      y += eilH + 2.5;
    } else if (b.t === 'saltinis') {
      // Šaltiniai dviem stulpeliais, kad ataskaita liktų trumpa.
      const sw = (W - 8) / 2;
      if (!nuo) { nuo = 1; virsus = y; }
      sr(8.5, 'bold'); const pv = lauzyti(b.pav, sw); sr(7.5); const nr = b.nuorodos.map((u) => [u, lauzyti(u, sw)] as const), tk = lauzyti(b.tekstas, sw);
      const h = pv.length * 3.9 + (tk.length + nr.reduce((s, [, e]) => s + e.length, 0)) * 3.5 + 2.4;
      if (y + h > APACIA) { if (nuo === 1) { nuo = 2; y = virsus; } else { d.addPage(); nuo = 1; y = virsus = 20; } }
      const x = nuo === 1 ? K : K + sw + 8;
      sr(8.5, 'bold'); for (const e of pv) { d.text(e, x, y + 3); y += 3.9; }
      sr(7.5, 'normal', PILKA); for (const e of tk) { d.text(e, x, y + 2.7); y += 3.5; }
      sr(7.5, 'normal', '#1d4f9c'); for (const [u, ee] of nr) for (const e of ee) { d.textWithLink(e, x, y + 2.7, { url: u }); y += 3.5; }
      y += 2.4;
    }
  }
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) { d.setPage(i); linija(284); sr(8.5, 'normal', PILKA); d.text(ATS, K, 289); if (a.parenge) d.text(lauzyti(a.parenge, W)[0], K, 281.5); d.text(`${i} iš ${n}`, K + W, 289, { align: 'right' }); }
  return d;
}
