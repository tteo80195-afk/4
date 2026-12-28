import type { Punktas } from './punktai';

/** Naujame bute tas pats trūkumas reiškia statytojo broką, o ne seną daiktą. Kainos čia nėra: defektus nemokamai taiso statytojas. */
const T = (klausimas: string | null, radinys: string, blogai: string, klausti: string, kaip?: string): Partial<Punktas> => ({ ...(klausimas ? { klausimas } : {}), radinys, blogai, klausti, ...(kaip ? { kaip } : {}) });
export const NAUJAM: Record<string, Partial<Punktas>> = {
  skydelis: T('Ar skydelis tvarkingas ir jungikliai pažymėti?', 'Elektros skydelio defektas', 'Gali būti blogai prijungta ar nepažymėta.', 'Ar skydelį sutvarkysite iki perdavimo ir duosite elektros matavimų protokolą?', 'Atidarykite dureles ir tik pažiūrėkite: ar uždengta, ar aišku, kuris jungiklis kam.'),
  nuotekio_rele: T(null, 'Nėra nuotėkio relės', 'Vonioje ir virtuvėje gali nebūti apsaugos nuo srovės.', 'Ar įrengsite nuotėkio relę iki perdavimo?'),
  karstas_vanduo: T(null, 'Karšto vandens defektas', 'Gali būti neišbandyta ar blogai sureguliuota sistema.', 'Ar sistema išbandyta ir kada sutvarkysite karštą vandenį?'),
  plyteles: T(null, 'Vonios plytelių defektas', 'Po plytelėmis gali likti tuštumų arba nesandarių vietų.', 'Ar perklijuosite plyteles iki perdavimo ir ar yra hidroizoliacijos aktas?'),
  langai: T(null, 'Nesureguliuoti arba nesandarūs langai', 'Gali pūsti ir rasoti, dažnai užtenka sureguliuoti.', 'Ar sureguliuosite langus iki perdavimo?'),
  kampai: T(null, 'Drėgnas kampas', 'Gali būti šilumos tiltas arba dar nedžiūvęs namas.', 'Iš kur drėgmė ir kada bus sutvarkyta?'),
  liftas: T('Ar liftas veikia ir juo jau leidžiama naudotis?', 'Neveikia liftas', 'Gali būti, kad liftas dar nepriduotas.', 'Kada liftas bus priduotas?', 'Pavažiuokite iki viršaus. Paklauskite, ar jis jau priduotas.'),
  po_plautuve: T(null, 'Drėgna po plautuve', 'Gali lašėti sandūros.', 'Ar sutvarkysite sandūras iki perdavimo?'),
  trauka: T(null, 'Neveikia vėdinimas', 'Sistema gali būti nesureguliuota.', 'Ar vėdinimas sureguliuotas ir ar yra matavimų protokolas?'),
};
