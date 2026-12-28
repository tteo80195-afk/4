export type Tipas = 'butas' | 'namas';
export type Sienos = 'blokinis' | 'murinis' | 'monolitinis' | 'karkasinis' | 'medinis' | 'nezinoma';
export type Sildymas = 'centrinis' | 'dujos' | 'elektra' | 'siurblys' | 'kietas' | 'nezinoma';
export type Klase = 'A++' | 'A+' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'nezinoma';
export type Priedas = 'virtuve' | 'parkavimas' | 'sandeliukas';
export type Bukle = 'naujas' | 'tvarkingas' | 'kosmetinis' | 'vidutinis' | 'kapitalinis' | 'daline' | 'nezinoma';
export type Taip = 'taip' | 'ne' | 'nezinoma';
export type Vanduo = 'miesto' | 'grezinys' | 'sulinys' | 'nezinoma';
export type Nuotekos = 'miesto' | 'valymo' | 'septikas' | 'duobe' | 'nezinoma';
export type Matavimai = 'kadastriniai' | 'preliminarus' | 'nezinoma';
export type Kelias = 'bendras' | 'servitutas' | 'privatus' | 'nezinoma';
export type Elementas = 'langai' | 'elektra' | 'vamzdynai' | 'vonia' | 'stogas' | 'katilas' | 'fasadas' | 'nuotekos' | 'vanduo';
/** „tvarkinga“ ir „gali“ (gal keisti, gal ne) ateina tik iš apžiūros */
export type ElementoBusena = 'pakeista' | 'sena' | 'nezinoma' | 'tvarkinga' | 'gali';
export type Apimtis = 'smulku' | 'viskas' | 'nezinau';
/** „nera“: tokios vietos būste nėra, todėl ji neskaičiuojama niekur (žr. punktaiBustui). */
export type Atsakymas = 'gerai' | 'blogai' | 'nematau' | 'nera';
export type ApziurosTipas = 'blokinis' | 'murinis' | 'karkasinis' | 'medinis' | 'naujas';

export interface Radinys {
  atsakymas?: Atsakymas;
  pastaba?: string;
  nuotraukos?: string[];
  /** Meistro sąmata, kurią žmogus įrašė pats, € */
  samata?: number | null;
  /** Ar taisyti smulkmeną, ar keisti viską; be atsakymo laikome, kad nežinia */
  apimtis?: Apimtis;
  /** Specialistas raštu patvirtino, kad sutvarkius bus saugu (tik pavojingiems radiniams) */
  saugu?: boolean;
  /** Meistro nustatyta svarba; be jos galioja sąrašo svoris */
  svarba?: 1 | 2 | 3;
}

/** Ką apie elementą vietoje pasakė savininkas: tai žodžiai, o ne įrodymas */
export interface SavininkoZodis { keista: 'taip' | 'ne' | 'nezino'; metai?: number | null; /** Kas duomenyse buvo įrašyta ranka iki savininko žodžio: atšaukus grąžiname */ buvo?: ElementoBusena | null }

/** Meistro apžiūra klientui: tokiam būstui kainos, paskolos ir derybų nėra. */
export interface Uzsakymas { klientas: string; data: string; isvada: string; /** Radiniai, kurių mūsų sąraše nėra; atsakymai laikomi apžiūroje tuo pačiu raktu */ savi: { id: string; pav: string }[] }
export interface Meistras { vardas: string; kontaktai: string; kvalifikacija: string }

export interface Bustas {
  id: string;
  sukurta: number;
  pakeista: number;
  pavadinimas: string;
  tipas: Tipas;
  kaina: number | null;
  plotas: number | null;
  metai: number | null;
  kambariai: number | null;
  aukstas: number | null;
  aukstu: number | null;
  sienos: Sienos;
  sildymas: Sildymas;
  klase: Klase;
  bukle: Bukle;
  vieta: string;
  /** Ar namas jau modernizuotas (renovuotas) */
  renovuotas: Taip;
  /** Ar bendrija yra nusprendusi modernizuoti */
  renovacijaPlanuojama: Taip;
  /** Likusi modernizavimo įmoka, €/mėn., ir kiek metų dar mokėti */
  renovImoka: number | null;
  renovMetai: number | null;
  /** Žinoma šiam būstui tenkanti bendrijos ar kaupimo skola, € */
  bendrijosSkola: number | null;
  /** Mokesčiai bendrijai ar administratoriui, €/mėn. */
  bendrijosMokestis: number | null;
  /** Pardavėjo parodyta metinė šildymo suma, € */
  sildymasMetams: number | null;
  /** kWh/m² per metus iš energinio sertifikato */
  kwhM2: number | null;
  /** Kiek atskirų registro objektų perkama (butas, sandėliukas, garažas, sklypas) */
  objektai: number | null;
  /** Tik namui: sklypas arais, perkama dalis („1/2“), tinklai, matavimai, privažiavimas, užbaigimas, rūsys */
  sklypas: number | null;
  dalis: string;
  vanduo: Vanduo;
  nuoteku: Nuotekos;
  matavimai: Matavimai;
  kelias: Kelias;
  uzbaigta: Taip;
  rusys: Taip;
  /** Meistro sąmata bendram remontui pagal būklę, €: pakeičia m² ruožą */
  remontoSamata: number | null;
  /** Banko vertintojo nustatyta vertė, € */
  vertinimas: number | null;
  notaras: 'per_puse' | 'pirkejas';
  /** Ar pirkėjas čia deklaruos gyvenamąją vietą (nuo to priklauso NT mokestis) */
  gyvens: Taip;
  /** Registrų centro mokestinė vertė, € */
  mokestineVerte: number | null;
  elementai: Partial<Record<Elementas, ElementoBusena>>;
  skelbimas: string;
  apziurosTipas: ApziurosTipas | null;
  apziura: Record<string, Radinys>;
  /** Kur sustota vedlyje */
  /** Kokius klausimus ir kokia tvarka nusiuntėme kitam žmogui: jo atsakymo numeriai galioja šiam sąrašui */
  siusta?: string[];
  savininkas?: Partial<Record<Elementas, SavininkoZodis>>;
  apziurosVieta: { rezimas: 'butini' | 'visi' | 'likusios'; id: string } | null;
  /** Klausimų ir dokumentų būsena */
  klausimai: Record<string, { gauta?: boolean; atsakymas?: string; /** Tik stabdantiems skelbimo dalykams: ar jau išspręsta. Teksto nespėliojame. */ isvada?: Isvada }>;
  /** Panašių būstų kainos už m², kurias žmogus surado pats */
  panasus: number[];
  nuoma: number | null;
  /** Naujas butas: kas įeina į kainą, o ką dar pirksite; suma, jei statytojas ją pasakė */
  priedai: Partial<Record<Priedas, { kas: 'yra' | 'reikia' | 'nereikia'; suma: number | null }>>;
  /** Ankstesnė prašoma kaina ir kada ji pasikeitė; nuo kada galioja dabartinė */
  buvusiKaina: { kaina: number; data: number } | null;
  kainaNuo: number | null;
  /** Po pirkimo: perdavimo diena, padaryti darbai ir skaitiklių rodmenys */
  po: { data: string | null; atlikta: Record<string, boolean>; rodmenys: Record<string, string> } | null;
  uzsakymas: Uzsakymas | null;
}

export interface Finansai {
  pradinis: number | null;
  terminas: number;
  euribor: number | null;
  marza: number | null;
  budas: 'anuitetas' | 'linijinis';
  eile: 'pirmas' | 'turi' | 'antra';
  /** Jauna šeima pagal įstatymą: už pirmo būsto hipoteką notarui nemoka */
  jaunaSeima: boolean;
  pajamos: number | null;
  kitosImokos: number | null;
  /** Kiek iš viso turi savų pinigų: įnašui, notarui ir remontui */
  turiu: number | null;
  gyvenimas: number | null;
  asmenys: number;
  suPaskola: boolean;
  /** Kiek metų planuojama gyventi (nuomos palyginimui) */
  metai: number;
  /** Žmogaus pasirinktos vidurinės nuomos palyginimo prielaidos, % per metus */
  spejimai: Partial<Record<'bustoAug' | 'nuomosAug' | 'graza', number>>;
}

export interface Ikainis {
  grupe: string;
  pavadinimas: string;
  vienetas: string;
  nuo: number;
  iki: number;
  /** faktas: teisės aktas ar įstaiga; apklausa: rinkos kainos; prielaida: šaltinio nėra */
  tipas: 'faktas' | 'apklausa' | 'prielaida' | 'savas';
  saltiniai: string[];
  patikrinta: string;
  prielaida: boolean;
  pastaba?: string;
  /** Galiojimo laikas, jei kaina keičiasi iš anksto žinomą dieną (metai-mėnuo-diena, įskaitytinai) */
  galiojaNuo?: string;
  galiojaIki?: string;
  /** Kurį bendrą įkainį pakeičia tuo metu, kai galioja */
  vietoj?: string;
  /** Po kiek mėnesių prašome pasitikslinti; jei nenurodyta, po 6 */
  senstaMen?: number;
  /** Tikrasis numeris, kai siandien() įstato jį vietoj bendro */
  id?: string;
}
export type Ikainiai = Record<string, Ikainis>;

export interface Intervalas { nuo: number; iki: number }

/** Viena suskaičiuota eilutė su viskuo, ko reikia paaiškinimui paspaudus. */
export interface Eilute extends Intervalas {
  id: string;
  pav: string;
  vnt: string;
  formule: string;
  zingsniai: { pav: string; reiksme: string }[];
  ikainiai: string[];
  pastaba?: string;
  /** Kai didesnis skaičius geriau (likutis) arba nei geriau, nei blogiau (nuoma) */
  kryptis?: 'daugiau' | 'jokia';
}
export interface Grupe extends Intervalas { id: string; pav: string; eilutes: Eilute[] }
export type Isvada = 'taip' | 'ne' | 'hipoteka';
