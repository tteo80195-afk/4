import type { Punktas } from './punktai';

/** Ataskaitai klientui: ką meistras tikrino. Klausimai lieka vedlyje, o klientas skaito daiktų sąrašą. */
const VARDAI: Record<string, string> = {
  plysiai: 'Sienos: įstriži ir laiptuoti plyšiai', siules: 'Siūlės tarp plokščių', balkonas: 'Balkono kraštai ir armatūra', cokolis: 'Sienos apačia: drėgmė ir druskos',
  apatinis_tasas: 'Sienos apačia prie žemės', fasado_tarpas: 'Fasado vėdinimo tarpas', vainikas: 'Apatiniai rąstai', kinivarpos: 'Kinivarpų žymės', pamatas: 'Pamatas ir namo tiesumas',
  nuogrinda: 'Nuogrinda aplink namą', lietvamzdziai: 'Latakai ir lietvamzdžiai', stogas_lauke: 'Stogo danga iš lauko', naujas_fasadas: 'Fasadas: plyšiai ir varvėjimo žymės', uzbaigta: 'Kiemas ir bendros patalpos: ar baigta',
  laiptines_lubos: 'Viršutinio aukšto lubos laiptinėje', skelbimai: 'Skelbimų lenta: skolos ir ginčai', liftas: 'Liftas', skydelis: 'Elektros skydelis', nuotekio_rele: 'Nuotėkio relė', aliuminis: 'Elektros laidai',
  galia: 'Leistinoji elektros galia', karstas_vanduo: 'Karštas vanduo', po_plautuve: 'Vamzdžiai po plautuve', plyteles: 'Vonios plytelės ir siūlės', trauka: 'Vėdinimo trauka', stovai: 'Vandens ir nuotekų stovas',
  kampai: 'Lauko sienų kampai', langai: 'Langai: varstymas ir sandarumas', rasa: 'Rasa tarp stiklų', nuolydis: 'Grindų nuolydis', siena_isgriauta: 'Sienos ir durys pagal planą', siules_viduje: 'Drėgmė palei lubas prie lauko sienos',
  perdanga: 'Grindų spyruokliavimas', sandarumas: 'Skersvėjis prie lizdų ir grindjuosčių', gipso_bangos: 'Sienų lygumas ir kvapas prie grindų', grybas: 'Grybas po grindimis', naujo_lygumas: 'Apdailos kokybė', vedinimas: 'Rekuperatorius',
  garsas: 'Girdimumas iš kaimynų', radiatoriai: 'Radiatoriai ir reguliatoriai', kas_priklauso: 'Kas įeina į kainą', rusys: 'Rūsio drėgmė', rusio_vamzdziai: 'Vamzdžiai rūsyje', palepe: 'Palėpė ir stogas iš vidaus', kaminas: 'Kaminas',
  katilas: 'Šildymo įrenginys', kamino_oras: 'Katilinės oro anga ir smalkių jutiklis', vanduo_s: 'Šulinio arba gręžinio vanduo', nuotekos: 'Septikas arba valymo įrenginys', ribos: 'Statiniai ir sklypo ribos', kelias_t: 'Kelias iki sklypo',
  servitutas: 'Svetimos linijos ir takai sklype', uzbaigimas_n: 'Registro įrašas: baigtumas ir paskirtis', priestatai: 'Priestatai pagal planą', uzliejimas: 'Sklypo užliejimas', triuksmas: 'Triukšmas viduje', parkavimas: 'Vieta automobiliui', statybos: 'Statybos šalia',
};
/** Namui klausimas kartais kitas, todėl ir vardas kitas. */
const NAMUI: Record<string, string> = { uzbaigta: 'Įvažiavimas, tvora ir kiemas: ar baigta' };
export const daiktas = (p: Pick<Punktas, 'id' | 'klausimas'>, namas = false): string => (namas && NAMUI[p.id]) || VARDAI[p.id] || p.klausimas;
/** Paruoštas sakinys yra galimybė, o ne tai, ką žmogus matė: jo paties pastabą rodome atskirai. */
export const gresia = (p: Pick<Punktas, 'blogai'>): string => `Kuo gali grėsti: ${p.blogai.charAt(0).toLowerCase()}${p.blogai.slice(1)}`;
