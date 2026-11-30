// A hóráskönyv kalendáriumának adatai – forrásokból, saját szavakkal összefoglalva.
// (A forrásszövegek szerzői jog alatt állnak: itt csak tömör kivonat szerepel,
// forrásmegjelöléssel; a teljes szöveg a jegyzetekben.)
//
// Hónaponként:
//   oldName: régi magyar hónapnév
//   intro:   a hónap/időszak rövid jellemzése
//   zodiac:  [{ name, glyph, from, to, element, east, rulers: { exalted, domicile, exile }, decans, note, source }]
//   days:    [{ day, kinds: ['religious' | 'folk' | 'astro'], name, summary, customs, source }]

import { hamannSign, HAMANN } from './archetipus-data.js'

const MVJ = 'Molnár V. József: Kalendárium'

// Molnár V. József kalendáriumának általános irodalma
export const LITERATURE = [
  'Bálint Sándor: Ünnepi kalendárium II. Szent István Társulat, 1977.',
  'A magyarság néprajza IV. (A magyarság szellemi néprajza – Jeles napok). Királyi Magyar Egyetemi Nyomda, é. n.',
  'Dömötör Tekla: Naptári ünnepek, népi színjátszás. Akadémiai Kiadó, 1983.',
  'Horváth István: Magyarózdi toronyalja. Magyar Helikon, 1980.',
  'Csízió. Mezőgazdasági Kiadó, 1986.',
  'Lammel Annamária – Nagy Ilona: Parasztbiblia. Magyar népi bibliai történetek. Gondolat, 1985.',
  'Tarján Gábor: Mindennapi hagyomány. Mezőgazdasági Kiadó, 1984.',
  'Erdélyi Zsuzsanna: Hegyet hágék, lőtőt lépék. Archaikus népi imádságok. Magvető, 1976.',
  'Újváry Zoltán: Játék és alakoskodás a szüreti felvonulásban. Játék és maszk III. Debrecen, 1983.',
  'Vértessy György: Egy ősi hiedelem nyomai Magyarországon. Forrás, 1981/XI.',
]

const LIBRA = {
  name: 'Mérleg',
  glyph: 'libra',
  element: 'levegős jegy',
  east: 'sárkány, páva',
  rulers: { exalted: 'Szaturnusz', domicile: 'Vénusz', exile: 'Nap' },
  decans: ['Mérleg', 'Vízöntő', 'Ikrek'],
  note: 'A népi hit szerint szeptember 21-től október 21-ig, Orsolya napjáig tart. Ebben az időszakban az ember egész évi cselekvése megmérettetik.',
  source: MVJ,
}

const SCORPIO = {
  name: 'Skorpió',
  glyph: 'scorpio',
  element: 'vizes jegy',
  east: 'kígyó (sas)',
  rulers: { exalted: 'Uránusz', domicile: 'Mars', exile: 'Hold' },
  decans: ['Skorpió', 'Halak', 'Rák'],
  source: MVJ,
}

const SAGITTARIUS = {
  name: 'Nyilas',
  glyph: 'sagittarius',
  element: 'tüzes jegy',
  east: 'ló; teve, szamár',
  rulers: { exalted: 'Sárkányfej (felszálló holdcsomó)', domicile: 'Jupiter', exile: 'Sárkányfarok (leszálló holdcsomó)' },
  decans: ['Nyilas', 'Kos', 'Oroszlán'],
  source: MVJ,
}

const CAPRICORN = {
  name: 'Bak',
  glyph: 'capricorn',
  element: 'földes jegy',
  east: 'kecske, juh',
  rulers: { exalted: 'Mars', domicile: 'Szaturnusz', exile: 'Jupiter' },
  decans: ['Bak', 'Bika', 'Szűz'],
  source: MVJ,
}

export const KALENDARIUM = {
  '2026-09': {
    oldName: 'Szent Mihály hava',
    intro: 'Őszi jeles napok: a Mérleg időszaka a megmérettetésé – az emberé és a földbe vetett magé is, amelynek át kell vészelnie a telet. Ekkor kezdődik a kisfarsang is, amely az adventi böjt előtti testi-lelki tisztulás előfeltétele volt.',
    zodiac: [hamannSign('virgo', null, 20), { ...LIBRA, from: 21 }],
    days: [
      {
        day: 21, kinds: ['astro'], name: 'A Mérleg időszakának kezdete',
        summary: 'A népi hit szerint ettől a naptól Orsolya napjáig (okt. 21.) tart a Mérleg ideje.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['religious', 'folk'], name: 'Máté',
        summary: 'Apostol és evangélista; Jézushoz csatlakozása előtt vámszedő volt. Ábrázolásain ifjú alak (angyal) áll mellette, kezében könyv vagy alabárd – a tudás, a megmérettetés és az ítélet jelei.',
        customs: 'Máté hete a búzavetés első időszaka (búzahét még Mihály, Ferenc és Gál hete). Vetés előtt szentelt búzát, virágvasárnapi barkát kevertek a vetőmag közé; vetés napján nem sütöttek kenyeret; karácsonyi abroszból vetettek. Göcsejben „pelyvahét”: aki ilyenkor vet, pelyvás gabonát arat. Magyarózdon azon a napon kezdték a vetést, amikor először látták meg a Fiastyúkot.',
        source: MVJ,
      },
      {
        day: 22, kinds: ['religious'], name: 'Móric',
        summary: 'Római katonatiszt, 300 körül szenvedett vértanúhalált a Rajna vidékén. A lovagi erények – kötelességteljesítés, önfeláldozó hűség – példája; katonák, fegyverkovácsok, késesek védőszentje. Szent István a bakonybéli kolostort az ő tiszteletére alapította.',
        source: MVJ,
      },
      {
        day: 23, kinds: ['religious'], name: 'Tekla',
        summary: 'Ókeresztény vértanú, a legenda szerint Pál tanítványa és térítőtársa. Tűzre vetik, majd oroszlánok elé, de egyik sem árt neki. Több országban a teklakenyeret ember és jószág oltalmazójának tartották.',
        source: MVJ,
      },
      {
        day: 25, kinds: ['religious', 'folk'], name: 'Gellért',
        summary: 'Csanád első püspöke (†1046), velencei család sarja, bencés szerzetes. Szent István tanácsadója, Imre herceg nevelője, később bakonybéli remete. István halála után a lázadók a Kelenföld feletti hegyről taszították le – azóta Gellért-hegy.',
        customs: 'Bakonybéli remeteségét a falvak népe Nagyboldogasszony napján búcsújárással tiszteli. A Gellért-hegy gyógyforrásaihoz nyomorékok zarándokoltak; a hagyomány szerint a török fürdők is erre a kultikus hagyományra épültek.',
        source: MVJ,
      },
      {
        day: 26, kinds: ['religious', 'folk'], name: 'Jusztina',
        summary: 'Diocletianus idején vőlegényével, Ciprianusszal együtt szenvedett vértanúhalált. Jelképe az egyszarvú (a középkorban Jézus jelképe, aki „vőlegénye” volt).',
        customs: 'Hódmezővásárhelyen sok lány kapta a Jusztina nevet, hogy hűséges menyasszony legyen.',
        source: MVJ,
      },
      {
        day: 27, kinds: ['religious', 'folk'], name: 'Kozma és Damján',
        summary: 'Vértanú testvérpár (†303), akik ingyen gyógyítottak embert és állatot. Kozma az orvosok, Damján a patikusok védőszentje; zománcképük a Szent Koronán is szerepel.',
        customs: 'Bihari hagyomány szerint a magyarok és székelyek csatájában is szerepet kaptak. Moldvában, Szentfalva közelében kápolnájukhoz pünkösdkor betegek zarándokoltak gyógyulásért; nevük ráolvasásokban is fennmaradt.',
        source: MVJ,
      },
      {
        day: 28, kinds: ['religious', 'folk'], name: 'Vencel',
        summary: 'Cseh király és nemzeti szent, vértanú (†929). Az oltáriszentség gabonáját maga aratta, a misebort maga szüretelte.',
        customs: 'A szőlőhegyek védőszentje. Tállyán a Vencel-oltárhoz égő fáklyával és gyertyával zarándokoltak a gazdák, az oltárképet szőlőfürtökkel és venyigével díszítették.',
        source: MVJ,
      },
      {
        day: 29, kinds: ['religious', 'folk'], name: 'Mihály',
        summary: 'Főangyal, a mennyei seregek fejedelme, a lélek túlvilági útjának kísérője és bírája: mérleget és kardot tart, ő teszi mérlegre a jó és rossz cselekedeteket. Hegyeket, várakat, templomokat, városkapukat, a középkorban temetőket és csontkamrákat neveztek el róla, hogy távol tartsa a gonoszt, a járványt és az ellenséget.',
        customs: 'Napja a gazdasági év fordulója: behajtják a jószágot (Csíkmenaságon a pásztorok „számba adják”, a számadót megkoszorúzzák), Székesfehérváron ekkor volt a juhászfogadás, Gyergyóban farkasünnepet tartottak. Ekkor forr ki az újbor („borszűrő” Mihály), országszerte vásárokat tartanak; a bányászok hálaadással ünnepeltek. A kisfarsang kezdete – a lakodalmazás Katalin napjáig tart. Időjóslás: ha a fecskék itt érik Mihályt, enyhe tél lesz. A Göncölszekér „Szent Mihály szekere”; a halottat „Szent Mihály lován” viszik utolsó útjára. Arcsán magyar dolmányban, sárga csizmában, nagy bajusszal ábrázolják.',
        source: `${MVJ}; Vértessy György: Egy ősi hiedelem nyomai Magyarországon (Forrás, 1981/XI.)`,
      },
      {
        day: 30, kinds: ['religious'], name: 'Jeromos',
        summary: 'Egyházatya (†420), Stridonban született. Betlehemi remeteségében latinra fordította a Szentírást (Vulgata). A legenda szerint egy sebzett oroszlán talpából kihúzta a tövist, és az állat a kísérője lett. Híres látomása az utolsó ítélet tizenöt jeléről szól.',
        source: MVJ,
      },
    ],
  },
  '2026-10': {
    oldName: 'Mindszent hava',
    intro: 'A Mérleg ideje Orsolya napjáig (okt. 21.) tart, utána a Skorpióé. A szüret és a szüreti mulatságok hónapja: a megmérettetés, az áldomás és a hálaadás ünnepei; a hónap végén a juhok behajtása és a pásztorok ünnepei.',
    zodiac: [{ ...LIBRA, to: 21 }, { ...SCORPIO, from: 22 }],
    days: [
      {
        day: 2, kinds: ['religious', 'folk'], name: 'Őrangyalok',
        summary: 'Ünnepüket a 16. században kezdték ülni Spanyolországban. Az angyalok megoltalmaznak, vezetnek az úton, és Isten elé viszik könyörgéseinket; archaikus népi imádságaink szinte kivétel nélkül szólnak róluk.',
        customs: 'Szegeden úgy tartották, hogy a halott őrangyala a temetésig a koporsón ül. Zalában és Sármelléken az utcán jobb felől helyet hagytak az őrangyalnak. Főként kiszakadt, elvándorolt közösségek választották patrónusul.',
        source: `${MVJ}; Erdélyi Zsuzsanna: Hegyet hágék, lőtőt lépék (Magvető, 1976)`,
      },
      {
        day: 4, kinds: ['folk'], name: 'Szüreti mulatság',
        summary: 'Általában a Szent Mihályt követő első vasárnapon tartották (2026-ban október 4.). A megmérettetés, az áldomás, a hálaadás és a féktelen jókedv ősi ünnepe – az őszi napéjegyenlőség megszentelése.',
        customs: 'Szüreti felvonulás: a választott bíró és bíróné díszes hintón, előttük szőlőkoszorút visznek, a menetben alakoskodók és állatmaszkosok. Esti mulatság: a mesterséges szőlőlugasról lopni lehet, a „tolvajoktól” zálogot szednek; a falu tréfás bíróság előtt ítél a bűnbak fölött, aki aztán „kísértetként” riogatja a mulatozókat. Másnap a verekedők látványosan kibékülnek.',
        source: `${MVJ}; Újváry Zoltán: Játék és alakoskodás a szüreti felvonulásban (1983)`,
      },
      {
        day: 4, kinds: ['religious', 'folk'], name: 'Assisi Szent Ferenc',
        summary: '(1182–1226) Isten szegénykéje: békességet hirdet, prédikál a madaraknak, megszelídíti a gubbiói farkast, a Naphimnuszban a természet csodáit magasztalja, a halált testvérének nevezi. Lelkét kedvenc madarai, a fecskék viszik a mennybe.',
        customs: 'Göcsejben Ferenc hetét tartották a legalkalmasabb búzahétnek. Városmiskén szüretkezdő nap: a kanász ostorral durrogtat a szőlőhegyen, hogy elűzze a gonoszt.',
        source: MVJ,
      },
      {
        day: 6, kinds: ['religious', 'folk'], name: 'Ábrahám',
        summary: 'A középkori misekönyvekben Ábrahám, Izsák és Jákob pátriárkák ünnepe. Ábrahám a népek atyja, áldozata Jézus kereszthalálának előképe; népi hímzéseinken is felbukkan.',
        customs: 'Az öcsényi reformátusok a halott szemfödelét kereszt alakban behasítják, hogy Ábrahám minél hamarabb meglássa és kebelére ölelje az eltávozót.',
        source: MVJ,
      },
      {
        day: 7, kinds: ['religious'], name: 'Olvasós Boldogasszony',
        summary: 'A Rózsafüzér Királynéja. Az olvasóájtatosság a 15. században nyerte el mai formáját; a lepantói tengeri győzelmet (1571. október 7.) e buzgalomnak tulajdonították. Október a lorettói litánia kiemelt hónapja.',
        source: MVJ,
      },
      {
        day: 8, kinds: ['religious'], name: 'Magyarok Nagyasszonya',
        summary: 'Ünnepét Vaszary Kolos kérésére 1896-ban, a millennium évében engedélyezte a pápa. Mária patrónusként való tisztelete Szent István felajánlásával kezdődött. A Patrona Hungariae-ábrázolásokon a Szűzanya fején Szent István koronája látható.',
        source: MVJ,
      },
      {
        day: 9, kinds: ['religious'], name: 'Dénes',
        summary: 'Párizs vértanú püspöke (3. sz.); a legenda szerint lefejezése után fejét kezében tartva ment a sírjáig. A Tizennégy segítőszent egyike, a fejfájósok oltalmazója. Magyar legendájában egy Dénes nevű ifjú a karthauzi szerzetesek juhásza lesz, és engedelmességből jó útra téríti a nyájra támadó medvét.',
        source: MVJ,
      },
      {
        day: 13, kinds: ['religious'], name: 'Kálmán',
        summary: 'Ír zarándok, aki a Szentföldre indult; Ausztriában kémnek nézték és felakasztották. Ausztria egyik patrónusa; ereklyéit Szent István hozatta Magyarországra.',
        source: MVJ,
      },
      {
        day: 15, kinds: ['religious', 'folk'], name: 'Teréz',
        summary: 'Avilai Nagy Szent Teréz (1515–1582), a világirodalom egyik legnagyobb női szerzője; a hagyomány szerint szeráf döfte át szívét az isteni szeretet lándzsájával. A Teréz név Mária Terézia nyomán lett kedvelt, később parasztnév is.',
        customs: 'Szegeden az öregasszonyok ezen a napon nem mostak és nem sütöttek kenyeret. A Balaton-vidéken Teréz hetén kezdődött a szüret; Egerben „Teréz-szedést” tartottak.',
        source: MVJ,
      },
      {
        day: 16, kinds: ['religious', 'folk'], name: 'Gál',
        summary: 'Gallus, ír származású remete, Sankt Gallen megalapítója, aki állatokkal barátkozott – egy medve segített neki fát hordani a kolostor építéséhez. Neve a kakasra utal; a diákok egyik védőszentje lett.',
        customs: 'Brassóban ezen a napon választották meg a kakasünnep királyát. Az 1844-es székely naptár szerint ekkor érik be a makk, és ez az utolsó halászat napja. Makón a búzavetés napjának tartották, Szamosháton viszont gálhéten nem vetettek búzát, mert „megüszkösödik”.',
        source: MVJ,
      },
      {
        day: 17, kinds: ['religious'], name: 'Hedvig',
        summary: 'Középkori magyar nevén Adviga (1174–1243), a meráni grófok családjából; rokonságban állt az Árpád-házzal – II. András feleségének, Gertrúdnak a testvére, Szent Erzsébet nagynénje. Betegeket gyógyított, a foglyokat vigasztalta és ellátta.',
        source: MVJ,
      },
      {
        day: 18, kinds: ['religious'], name: 'Lukács',
        summary: 'Evangélista, Pál apostol útitársa; jelképe az ökör. Megtérése előtt orvos volt: az orvosok, kórházak és fürdők védőszentje. A legenda szerint festő is volt, aki megörökítette a Szűzanya képét, ezért a festők, asztalosok, képfaragók és üvegesek is patrónusuknak tekintették.',
        source: MVJ,
      },
      {
        day: 20, kinds: ['religious', 'folk'], name: 'Vendel',
        summary: 'A jószágtartó gazdák és a pásztorok, főként a juhászok védőszentje. Tisztelete a 18. században terjedt el nálunk Padányi Bíró Márton veszprémi püspök kezdeményezésére.',
        customs: 'Vendel napján a gazdák a kápolna elé hajtották lovaikat, marháikat, juhaikat, hogy megáldják őket; vendelbúcsúkat és -vásárokat tartottak. A Jászság és a Kiskunság Vendel-szobrai magyar juhászt ábrázolnak. Régen a jószág ünnepe is volt: ezen a napon nem fogták be, és vásárra sem hajtották.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['astro'], name: 'A Mérleg időszakának vége',
        summary: 'Orsolya napja: a népi hit szerint eddig tart a Mérleg ideje, utána a Skorpió következik.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['religious', 'folk'], name: 'Orsolya',
        summary: 'A tizenegyezer szűz vértanúhalálának napja. A legenda szerint Britannia keresztény királyának leánya, aki a házasság elől tízezer-egynéhány szűz kíséretében Rómába zarándokolt, majd hazafelé Kölnnél társaival együtt vértanúhalált halt. A legenda magyar változatában Orsolya magyar királylány. Köln egyik védőszentje; ereklyéiből hazánkba is jutott (Pozsony, Eger, Nagyszombat).',
        customs: 'A szabók és takácsok védőszentje. Somló vidékén régen Orsolya napján kezdődött a szüret.',
        source: MVJ,
      },
      {
        day: 22, kinds: ['religious', 'folk'], name: 'Kordula',
        summary: 'Orsolya egyik társa, a hajóba rejtőzött szűz; hajóval a kezében ábrázolják.',
        customs: 'Zalaszentbalázson Orsolya vagy Kordula napján fűtöttek be először a cserépkályhába, pozdorjával.',
        source: MVJ,
      },
      {
        day: 22, kinds: ['religious'], name: 'Szevérus',
        summary: 'A 4. században Ravennában élt takács. Amikor a püspök meghalt, galamb szállt a fejére, és őt választották püspökké. A takácsok, kendő- és harisnyakötők védőszentje.',
        source: MVJ,
      },
      {
        day: 24, kinds: ['religious', 'folk'], name: 'Ráfael',
        summary: 'Főangyal, neve „Isten orvossága”; az ifjú Tóbiás útitársa. Az utasok, útonjárók és a messzi, másvilági útra készülő betegek védőszentje.',
        customs: 'Egy 1610-es szlovák feljegyzés szerint az ellenséget le lehet győzni, ha bükkfalevélre írják Gábriel és Ráfael nevét, és eldobják. A vándorló cigányok kedvelt keresztneve volt, de a csanádapácai és újkígyósi dohánykertészek között is.',
        source: MVJ,
      },
      {
        day: 25, kinds: ['religious'], name: 'Krispin',
        summary: 'Ókeresztény vértanú Diocletianus idejéből; cipész volt, aki a szegényeknek ingyen dolgozott. A vargák, cipészek, csizmadiák védőszentje.',
        source: MVJ,
      },
      {
        day: 26, kinds: ['religious', 'folk'], name: 'Dömötör',
        summary: 'A keleti egyház kedvelt harcos szentje, katonatisztként szenvedett vértanúhalált. Legendája szerint barátja, Nestor legyőzi a keresztényeket gyilkoló óriást, mire a császár mindkettőjüket halálra ítéli. A Szent Koronán György társaként szerepel; ereklyéje Szávaszentdemeterre került.',
        customs: 'A juhászok védőszentje. Dömötörözés: a juhok behajtása a legelőről és pásztoráldomás. Palánkon nagy pásztorünnepet tartottak közös misével és reggelig tartó mulatsággal; Szakmáron a juhászok bárányt szenteltettek a templom előtt.',
        source: MVJ,
      },
      {
        day: 28, kinds: ['religious', 'folk'], name: 'Simon és Júdás',
        summary: 'Júdás Tádé (középkori magyar nevén Tágyás) – az iskarióti Júdástól megkülönböztetve. Legendájában Abgarus edesszai király gyógyulásért hívja Jézust; vándorbottal, Krisztus képmásával ábrázolják, és kilátástalan helyzetekben kérik a segítségét. Buzgó Simon jelképe a fűrész, vértanúságának eszköze; a favágók védőszentje.',
        customs: 'Régen az ősz egyik fordulónapja: a hideg beköszöntét jelző mondások kötődnek hozzá. Egyes vidékeken ezen a napon számolták el a juhokat és fogadták fel a juhászokat; Hegyalján szőlőpatrónusok, ünnepükön kezdték a szüretelést. Az erdélyi szászoknál a házasodás kezdőnapja volt.',
        source: MVJ,
      },
      {
        day: 31, kinds: ['religious', 'folk'], name: 'Farkas (Wolfgang)',
        summary: 'Bencés szerzetes, Regensburg püspöke; 971 táján misszionáriusként hazánkban is járt, és ő nevelte Boldog Gizellát, Szent István feleségét. Kultusza a felső-ausztriai Sankt Wolfgang apátságból terjedt; ahol megpihent, ott a kő megőrizte lába nyomát.',
        customs: 'Lábnyomaihoz fájós lábúak zarándokoltak. Az erdőirtók, famunkások, ácsok és a farkastól óvakodó pásztorok védőszentje. Sopronban Farkasról elnevezett pálos monostor állt. A Farkas név oltalmazó név volt: akinek korábbi gyermekei meghaltak, az újszülöttnek ezt adta. Eleken ezen a napon ültették a fákat.',
        source: MVJ,
      },
    ],
  },
  '2026-11': {
    oldName: 'Szent András hava',
    intro: 'A halottakra emlékezés hónapja: Mindenszentek és Halottak napja a szentek és a holtak közösségét ünnepli. Márton a gazdasági év zárónapja, Katalinnal véget ér a kisfarsang, András napjával kezdődik a téli napforduló időszaka. November 21-től a Nyilas ideje.',
    zodiac: [{ ...SCORPIO, to: 20 }, { ...SAGITTARIUS, from: 21 }],
    days: [
      {
        day: 1, kinds: ['religious', 'folk'], name: 'Mindenszentek',
        summary: 'A szentek egységének ünnepe: az élő és elhunyt hívek titokzatos közösséget alkotnak – a küzdő (földi), a szenvedő (tisztítóhelyen lévő) és a diadalmas (üdvözült) egyház. Az összes megdicsőült lélek ünnepe, akikről a kalendárium külön nem emlékezik meg. A bencés Cluny kezdeményezte; nálunk a középkortól terjedt, később a halottak napjának vigíliája lett.',
        customs: 'Göcsejben „mincien napja”.',
        source: MVJ,
      },
      {
        day: 2, kinds: ['religious', 'folk'], name: 'Halottak napja',
        summary: 'Régen „lölkök napja”: a küzdő egyház megemlékezése a szenvedő egyházról. Általános dologtiltó nap volt – tilos volt a földmunka, a varrás, a mosás, a sütés; néhol az egész halottak hetében.',
        customs: 'Alamizsnát osztottak (kenyér, kalács, bor, szalonna, bab), előbb a templomban felállított katafalk mellől, később a temető kapujánál. Göcsejben éjszakára terítenek az elhunytaknak; Szeged környékén mindenszentek estéjén órákig szóltak a harangok, Pórszombaton annyi „verset” harangoztak, ahány halottja volt a családnak. Égő gyertyát tettek a sírra és otthon is – a lámpát nem volt szabad eloltani, mert a gyertya ilyenkor a halottaknak világít. A sírok virágozása, koszorúzása későbbi, német eredetű szokás.',
        source: MVJ,
      },
      {
        day: 3, kinds: ['religious', 'folk'], name: 'Hubert',
        summary: 'Püspök (†727), a vadászok, erdészek és lövészcéhek védőszentje. A legenda szerint világi életet élő hercegi sarj volt, akinek nagypénteki vadászaton szarvas tűnt fel, agancsai között kereszttel – ettől megtért, később Lüttich első püspöke lett.',
        customs: 'Nyugaton névünnepén kenyeret szentelnek ebmarás ellen, és nagy vadászatot tartanak. Szegeden úgy tartották, hogy annak a vadásznak nem lesz szerencséje, aki a napján otthon ül.',
        source: MVJ,
      },
      {
        day: 4, kinds: ['religious'], name: 'Károly',
        summary: 'Borromei Szent Károly (1538–1584), milánói érsek, aki a pestisjárványban önfeláldozóan ápolta a betegeket. Rozália, Sebestyén és Rókus mellett pestispatrónus; a Károly keresztnév a Habsburg-dinasztia nyomán terjedt el.',
        source: MVJ,
      },
      {
        day: 5, kinds: ['religious', 'folk'], name: 'Imre',
        summary: 'Szent István és Boldog Gizella fia. Ifjúként Veszprémben égi szózatot hallott, hogy testi-lelki tisztaságban éljen; vadászaton halt meg. Évszázadokon át az ifjúság példaképe; barokk templomainkban úri magyar viseletben látható.',
        customs: 'A csizmadiacéh patrónusa volt. Felsőőrön régen Imre-búcsút tartottak, ahová Ausztriából is sokan elzarándokoltak.',
        source: MVJ,
      },
      {
        day: 6, kinds: ['religious', 'folk'], name: 'Lénárd',
        summary: 'A kora középkor egyik legnépszerűbb szentje, a 6. században remeteként élt Limoges környékén. A beteg emberek és állatok orvosa; a rabok, orvosok és pásztorok védőszentje. Vasláncal ábrázolják.',
        customs: 'Tiszteletére vastárgyakat ajánlottak fel. Kultusza főként a nyugati határvidéken él: a soproni Lénárd-kápolna a marhalegelő mellett épült; a kőszegi kápolna ott áll, ahol 1532-ben Ibrahim nagyvezír sátra – Lénárd közbenjárása mentette meg a várost. Óbudán a lovak patrónusaként tisztelték.',
        source: MVJ,
      },
      {
        day: 8, kinds: ['religious'], name: 'Négy megkoronázott',
        summary: 'Ókeresztény vértanúk (Severus, Severianus, Carpophorus, Victor – más felsorolás szerint Sempronianus, Claudius, Nicostratus, Castor), akik Pannóniában, a mai Szerémségben kőfaragók voltak. Mivel megtagadták, hogy Diocletianusnak bálványszobrokat faragjanak, kivégezték őket. A kőfaragók és építőmesterek patrónusai.',
        source: MVJ,
      },
      {
        day: 11, kinds: ['religious', 'folk'], name: 'Márton',
        summary: 'Toursi püspök, a kora középkor egyik legnépszerűbb szentje; Pannóniában (Savaria) született 316 táján, 397-ben halt meg. Ifjú katonaként egy téli napon köpenye felét a didergő koldusnak adta, aki Krisztus volt; a köpeny (cappa) őrzési helyéről kapta nevét a kápolna. Szűz Mária után az ország társpatrónusa; a pannonhalmi apátság az ő tiszteletére épült, és legtöbb templomunk névadója.',
        customs: 'Régen a gazdasági év kiemelkedő zárónapja: jószágtartozások, tisztújítás ideje, a jószág istállóba kerülésének napja. A pásztorok Márton-vesszővel (gonoszűző nyírfaággal) járták a falut, ezzel hajtották ki tavasszal először a disznókat. Ludat ettek, újbort ittak; a Márton-lúd melle csontjából jósoltak (ha fehér, havas, ha barna, esős tél jön). Ha Márton fehér lovon jön, enyhe tél, ha barnán, kemény tél várható. A holló Szent Márton madara. Göcsejben Márton hetén nem volt szabad mosni.',
        source: MVJ,
      },
      {
        day: 13, kinds: ['religious'], name: 'Bereck',
        summary: 'Brictius, Márton püspök diakónusa, majd utóda. Legendája szerint hamisan apasággal vádolták, de a harmincnapos csecsemő maga tagadta a rágalmat; izzó szenet vitt Márton koporsójához, és sem a keze, sem a köpenye nem égett meg.',
        source: MVJ,
      },
      {
        day: 14, kinds: ['religious'], name: 'Hideggel háló Szent Pál',
        summary: 'A várbeli virrasztók ezen a napon kapták meg a vártafát. Velencéből hozott ereklyéit 1381-ben e napon vitték át a budai várból a budaszentlőrinci pálos monostorba; emlékünnepe a török időkig messze földön híres búcsúnap volt.',
        source: MVJ,
      },
      {
        day: 15, kinds: ['religious'], name: 'Lipót',
        summary: 'A Babenberg-ház sarja, Ausztria őrgrófja (1073–1136), jámbor középkori uralkodó, Ausztria patrónusa. Kultusza a Habsburgokkal érkezett hozzánk: barokk Szentháromság-szobrokon Szent István mellett jelenik meg, az újonnan települt német falvak templomaik védőszentjéül választották. A palócoknál: Lépót.',
        source: MVJ,
      },
      {
        day: 17, kinds: ['religious'], name: 'Ányos',
        summary: 'Anianus, Orléans püspöke (†453); a város az ő imádságára szabadult meg Attila ostromától. A francia királyok szerződés- és szövetségkötéskor ereklyéi fölött tettek esküt; nyugaton a királyok mennyei pártfogója.',
        source: MVJ,
      },
      {
        day: 19, kinds: ['religious', 'folk'], name: 'Erzsébet',
        summary: 'Árpád-házi Szent Erzsébet (1207–1231), II. András és Gertrúd leánya, Sárospatakon született. Négyévesen eljegyezték Türingia őrgrófjának fiával, Lajossal. Egész életét a szegényeknek és betegeknek szentelte; a rózsalegenda szerint a kötényében vitt kenyér rózsává változott. Férje halála után Marburgban kórházat épített; 1235 pünkösdjén szentté avatták. A szegények, betegek, árvák és özvegyek patrónája.',
        customs: 'A régi magyar egyház piros betűs ünnepként ülte. Gyermekjátékaink, pünkösdölőink is emlegetik „Szent Erzsébet asszonyt”. Mezőkövesden a halotti tor egyik ősi formája a „mennyei lakoma”: tizenkét koldust látnak vendégül, és a vezető koldusasszony Erzsébet cselekedeteiről beszél.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['astro'], name: 'A Nyilas időszakának kezdete',
        summary: 'A forrás kalendáriumlapja szerint ettől a naptól a Nyilas ideje.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['religious', 'folk'], name: 'Mária bemutatása',
        summary: 'Mária templomba vitelének ünnepe, előbb a keleti, majd a nyugati egyházban; hazánk már az Árpád-korban átvette Bizáncból. Az Érdy-kódex szerint szülei a templomba vitték, hogy a szüzek között nevelkedjen és megtanulja a Szentírást.',
        customs: 'A nagyszombati szlovákság fogadalmi ünnepe: vigíliabőjtöt és virrasztást tartottak az 1709-es pestisjárvány emlékére, amikor a Szent Miklós-templom Mária-képe könnyezett.',
        source: MVJ,
      },
      {
        day: 22, kinds: ['religious', 'folk'], name: 'Cecília',
        summary: 'Ókeresztény vértanú (†230), az egyházi zene patrónája; orgonával, muzsikáló angyalokkal ábrázolják, Liszt oratóriumot írt tiszteletére. Legendája szerint szüzességet fogadott, vőlegényét, Valerianust is megtérítette; angyaltól hervadhatatlan rózsakoszorút kaptak.',
        customs: 'Régi nevén Cicelle. A szegedi néphit szerint Dávid királlyal együtt a Holdban él: Dávid hegedül, Cecília táncol, és amikor a Hold megújul, Cecília is megújul.',
        source: MVJ,
      },
      {
        day: 23, kinds: ['religious', 'folk'], name: 'Kelemen',
        summary: 'Szent pápa (†101), Péter tanítványa és harmadik utóda, a bányászok egyik patrónusa. Legendája szerint a Fekete-tenger partjára száműzték márványbányába; imájára egy fehér bárány mutatott forrást a szomjazó raboknak. Horgonnyal a nyakán a tengerbe vetették, de a hívek imájára a tenger visszahúzódott sírjától.',
        customs: 'Rozsnyón búcsút tartottak tiszteletére: a díszruhás bányászok égő gyertyával vonultak fel. Szentkúton forrásfakasztóként tisztelik.',
        source: MVJ,
      },
      {
        day: 24, kinds: ['religious', 'folk'], name: 'Huszonnégy vén',
        summary: 'A Jelenések könyvének alakjai; a középkori magyarázat szerint Izrael tizenkét törzsét és a tizenkét apostolt – az Ó- és Újszövetség egységét – jelképezik. A középkorban úgy tartották, hogy az Úr kántorböjt csütörtökén tanácskozik velük arról, mi történjék a következő negyedévben a földön.',
        customs: 'Csíksomlyón viharűzéskor őket hívták segítségül.',
        source: MVJ,
      },
      {
        day: 25, kinds: ['religious', 'folk'], name: 'Katalin',
        summary: 'Alexandriai Szent Katalin vértanú (†305 táján), a Tizennégy segítőszent egyike; neve „tiszta, szeplőtelen”. A legenda szerint bölcsességéről híres királylány, aki Jézus jegyese lett, ötven pogány bölcset megtérített; kerékbe akarták törni, de angyalok zúzták szét a kereket. Teste a Sínai-hegyre került.',
        customs: 'Okossága miatt a diákok és tudósok, a kerék miatt a fuvarosok, kerékgyártók, molnárok, fazekasok védőszentje. Újkígyóson meggyfaágat tesznek vízbe: ha karácsonyra kizöldül, a lány hamarosan férjhez megy. Katalin napja az újborral kezdődő kisfarsang utolsó napja – ezután nagyfarsangig nem tartottak lakodalmat. Időjóslás: ha Katalin kopog, karácsony locsog.',
        source: MVJ,
      },
      {
        day: 30, kinds: ['religious', 'folk'], name: 'András',
        summary: 'Apostol, Péter bátyja; X alakú (andráskereszt) kereszten szenvedett vértanúhalált. Napja az advent és az egyházi év kezdetéhez esik, a téli napforduló időszakába. Az 1042-ben Abasáron alapított bencés apátság patrónusa; kultusza a legrégebbiek közé tartozik nálunk.',
        customs: 'Házasságszerző szent: a lányok andrásolnak – böjtölnek, párnájuk alá férfiruhát, tükröt tesznek, hogy megálmodják jövendőbelijüket. „András zárja a hegedűt”: a muzsika nagyfarsangig elhallgat, kezdődnek a disznótorok. Moldvában összekötötték az ollót, hogy a farkas száját is összekössék; a juhászoknál dologtiltó nap volt. Érsekvadkerten ekkor szedték az aprószentek-vesszőket.',
        source: MVJ,
      },
    ],
  },
  '2026-12': {
    oldName: 'Karácsony hava',
    intro: 'Advent, a fény várásának ideje, majd a téli napforduló ünnepköre: Luca, Karácsony, István, János, Aprószentek. Karácsonytól a Bak ideje.',
    zodiac: [{ ...SAGITTARIUS, to: 24 }, { ...CAPRICORN, from: 25 }],
    days: [
      {
        day: 1, kinds: ['religious'], name: 'Eligius',
        summary: 'Noyon püspöke (†660 táján). Patkolókovács, majd ékszerész, ötvös és a király tekintélyes tanácsosa volt. A beteg lovak orvosa, az aranyművesek védőszentje; kalapáccsal és csipesszel ábrázolják. A hódoltság után a budai, pécsi és pesti ötvösök patrónusa lett.',
        source: MVJ,
      },
      {
        day: 3, kinds: ['religious', 'folk'], name: 'Xavéri Ferenc',
        summary: 'Előkelő navarrai család sarja, a Jézus Társaság egyik leghíresebb tagja (1506–1552); életét a Távol-Keleten, főleg Indiában és Japánban töltötte, Goában temették el. Pestis idején, tengeri utazáskor, a halál óráján fohászkodtak hozzá; Buda 1709-ben a pestis idején védőszentjévé választotta.',
        customs: 'Népszerű szentelmény volt a Xavér-kép, a Xavér-olaj és a Xavér-gyűrű (ezt főleg vajúdó asszonyok húzták az ujjukra). Tíz pénteki ájtatosságot tartottak tiszteletére. Névünnepe a disznóölések idejére esik: Szigetközben „Disznóölő”, Székesfehérváron „Disznóvágó Szent Ferenc”.',
        source: MVJ,
      },
      {
        day: 4, kinds: ['religious', 'folk'], name: 'Borbála',
        summary: 'Ókeresztény vértanú (†306), a magyar középkor és a barokk egyik legtiszteltebb szentje. Pogány apja toronyba zárta, mert keresztény lett, majd maga hajtotta végre rajta a halálos ítéletet. A jó halál védőszentje, a Tizennégy segítőszent egyike; toronnyal, kehellyel jelölik. A tüzérek, ágyú- és harangöntők, Közép-Európában a bányászok védőszentje; villámcsapás ellen hívták.',
        customs: 'Borbála-ág: cseresznyeágat tesznek vízbe – ha karácsonyra kivirágzik, a lány hamarosan férjhez megy (Somogysámsonban kilencféle ágat, férfinevekkel). A zöld ág a megújuló élet jele. Tésen búzát csíráztatnak; a hetési vidéken ezen a napon (és Lucakor) csak férfi gyújthatott tüzet. Nagykanizsán és Légrádon ez a nap volt a „kiskarácsony”.',
        source: MVJ,
      },
      {
        day: 6, kinds: ['religious', 'folk'], name: 'Miklós',
        summary: 'A kis-ázsiai Myra püspöke (4. sz.), a keleti és nyugati egyház közös nagy szentje. Legendája szerint egy elszegényedett nemesember három lányát mentette meg: éjjel aranyat dobott be nekik az ablakon. Vihart csendesített, éhínségben gabonát szerzett. A házasság és anyaság oltalmazója, a gyermekek nagy barátja; a hajósok, molnárok, kereskedők, diákok patrónusa.',
        customs: 'Miklós-járás: a gyermekpüspök vizsgáztat, imádkoztat, jutalmaz vagy virgáccsal fenyít, mellette a láncos, ijesztő krampusz. A Dunántúlon a láncos Miklós nagy zajjal vonult végig a falun, hogy elűzze a gonoszt. A lábbelibe tett ajándék szokása alig másfél száz éves. „Szent Miklós pénze”: a vásárban adott foglaló, amelyet áldomásra költöttek.',
        source: MVJ,
      },
      {
        day: 7, kinds: ['religious'], name: 'Ambrus',
        summary: 'Ágoston mellett a leghíresebb egyházatya, nagy szónok (†397). Legendája szerint csecsemőként méhraj szállt a szájára, majd az ég felé emelkedett – „nagy ember lesz belőle”. Méhkassal jelölik, ami szavai és himnuszai édességére is utal; a méhészek és mézeskalácsosok védőszentje.',
        source: MVJ,
      },
      {
        day: 8, kinds: ['religious', 'folk'], name: 'Szeplőtelen fogantatás',
        summary: 'Mária fogantatásának ünnepe: kiválasztottsága folytán nem terhelte az eredeti bűn. Göcsejben „Életillető Boldogasszony”, országszerte a legnagyobb Mária-ünnepek egyike; Mátyás király Bécsre is kiterjesztette. Mária a Jelenések könyvének Napba öltözött Asszonya, akit a török elleni küzdelem jelképeként a magyar vitézek kardjára is rávéstek.',
        customs: 'A palóc házak mestergerendáját tartó oszlop a „boldogasszony fája”. A Szeplőtelen Fogantatás-oszlopok barokk városképeink meghatározó elemei. A matyó cselédek régen gyalog, hajadonfővel tették meg az utat Mezőkövesdről Mátraverebélyig ezen az ünnepen.',
        source: MVJ,
      },
      {
        day: 13, kinds: ['religious', 'folk', 'astro'], name: 'Luca',
        summary: 'Ókeresztény szűz vértanú (†310) Syracusából; a szemfájósok védőszentje. A Gergely-naptár (1582) előtt december 13. volt az év legrövidebb, legsötétebb napja, a téli napforduló kezdete. A magyar néphagyomány egyik legjelesebb napja: a gonoszok, boszorkányok ideje, tele asszonyi kezdeményezésekkel és tilalmakkal, amelyek következménye egész évre kihat.',
        customs: 'Ekkor kezdték a lucaszéket (kilencféle fából), a lucakalendáriumot (időjóslás), a lucabúza csíráztatását, és lucapogácsát sütöttek, amelyből szerencsére, halálra jósoltak. Asszonyt nem engedtek be a házba, nem adtak kölcsön semmit. A szárnyasokat abroncsba szórt kölessel etették; Örségben fűzfavesszőből „kupát” fontak, és azzal űzték ki a rossz szellemet.',
        source: MVJ,
      },
      {
        day: 13, kinds: ['religious'], name: 'Otília',
        summary: 'A német középkor egyik legkedveltebb női szentje (†720), Elzász patrónája. Vakon született, a kereszteléskor visszanyerte látását; apja üldözése elől menekült, egy sziklában forrás fakadt előtte. A szemfájósok védőszentje; könyvre helyezett két szemmel jelölik.',
        source: MVJ,
      },
      {
        day: 13, kinds: ['religious'], name: 'Jodok',
        summary: 'Bretagne szülötte (†669?), királyfi, majd pap, később remete; Rómába zarándokolt, ezért Jakab mellett a búcsújárók védőszentje. A háztartás és a parasztélet ügyeiben, pestis ellen hívták segítségül.',
        source: MVJ,
      },
      {
        day: 14, kinds: ['religious'], name: 'Nicasius',
        summary: 'Reims vértanú érseke, akit a hunok fejeztek le (†451). Nevével a középkorban egereket, patkányokat űztek.',
        source: MVJ,
      },
      {
        day: 17, kinds: ['religious', 'folk'], name: 'Lázár',
        summary: 'Neve „segít az Isten”. Mária és Márta testvére, Jézus feltámasztott barátja; a gazdagról és a szegény Lázárról szóló példabeszéd alakja a hagyományban egybeolvadt vele. A Képes Krónika szerint a Taksony idején megcsonkítva hazatért kalandozókat „lázároknak” nevezték.',
        customs: 'Kondorfán a nyomorékokat, rokkantakat ma is „lázárnak” mondják. „Szent Lázár szőlője” egy budai szőlő volt, amelynek gazdája egész termését a szegényeknek osztotta. A csíki székelyeknél farsangkor „dúsgazdagolást” játszottak.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['religious', 'folk', 'astro'], name: 'Tamás',
        summary: 'A hitetlen Tamás apostol, aki próbával akart meggyőződni a feltámadásról; Indiában térített. Az ácsok és építészek védőszentje, régen házasságszerzőként is tisztelték. Az év legsötétebb napja – a Luca-napi szokások egy része is átkerült ide.',
        customs: 'Körmenden a szerelmi varázslás ideje. Békéscsabán a szlovák lányok a vállukkal rázzák a sövénykerítést: amerről kutyaugatást hallanak, onnan jön a kérő. Göcsejben úgy tartják, aki ezen a napon disznót öl, annak minden évben ezt kell tennie; a Tamás-disznó hája gyógyszer. A karácsonyi ételeket ezen a napon szentelik meg.',
        source: MVJ,
      },
      {
        day: 24, kinds: ['religious'], name: 'Ádám és Éva',
        summary: 'A szakrális év legsötétebb napja; bűnbánat és szigorú böjt jellemezte. Előkészület a legnagyobb misztériumra, az éjféli misére, amelyben eljön az új fény – Jézus, a Messiás.',
        source: MVJ,
      },
      {
        day: 25, kinds: ['astro'], name: 'A Bak időszakának kezdete',
        summary: 'A forrás kalendáriumlapja szerint karácsonytól a Bak ideje.',
        source: MVJ,
      },
      {
        day: 25, kinds: ['religious', 'folk', 'astro'], name: 'Karácsony',
        summary: 'A téli napforduló ősi ünnepe, a keresztény műveltségben a Megváltó születésnapja: a világosság győzelme a sötétség, az élet győzelme a halál fölött. Más kultúrákban is a „legyőzhetetlen Nap” ünnepe. A napforduló éjszakái a régiségben az emberfeletti lények földönjárásának idejét jelentették – megnyerő, távoltartó, varázsló és jövendölő szokások sokasága kapcsolódik hozzá.',
        customs: 'Vigíliáján kezdődött a kántálás, kolindálás, az ostyahordás; betlehemezés és szent család-járás vezette be az ünnepet. Az éjféli mise alatt a lucaszékre állva látni vélték a boszorkányokat; úgy tartották, az állatok ekkor megszólalnak, a kutak vize egy pillanatra borrá válik. A karácsonyi asztal a hálaadás helye: alá és rá termésvarázsló tárgyakat tettek, a morzsát gyógyításra, gonoszűzésre tették el. Másnap regösök járták a falut. A karácsonyfa a 19. században érkezett német jövevény.',
        source: MVJ,
      },
      {
        day: 26, kinds: ['religious', 'folk'], name: 'István vértanú',
        summary: 'Protomártír, az első vértanú, a mindenható Isten igaz követe – a pogányok kövekkel agyonverték. Szent István király névadója.',
        customs: 'Napján zabot és sót szenteltek, regösök járták a házakat. Istentisztelet után országszerte „istvánolás” volt: zenével, rigmusokkal köszöntötték az István nevű gazdákat.',
        source: MVJ,
      },
      {
        day: 27, kinds: ['religious', 'folk'], name: 'János evangélista',
        summary: 'Apostol és evangélista, a Jelenések könyvének prófétája; jelképe a sas. Az ő szava: „Isten a szeretet.” Jézus kedves tanítványa; a hagyomány szerint méregtől sem árt neki semmi. Evangéliumának kezdetét a néphit varázserejűnek tartotta.',
        customs: 'Szent János áldása: napján bort szentelnek a templomban. A szentelt bort hordóba öntik, beteg jószágnak, embernek adják, vetőmagot, szőlőt hintenek meg vele; Pannonhalmán régóta megáldják az új bort. Lakodalmakban is „Szent János áldása” a bor és a kalács; a lakodalmi „szerelemkalács” a szeretetet idézi. Eger címerében a könyvet tartó sas is János jele.',
        source: MVJ,
      },
      {
        day: 28, kinds: ['religious', 'folk'], name: 'Aprószentek',
        summary: 'A Heródes parancsára legyilkolt csecsemőkre emlékezés napja.',
        customs: 'Suprikáló pásztorok jártak a régi falu utcáin: a rügyező vesszővel való megcsapkodás (aprószentekelés, korbácsolás) termékenységet, egészséget, bőséget hozott. A gazda a pásztorok vesszőnyalábjából húzott egy szálat – tavasszal ezzel hajtották először legelőre az állatokat.',
        source: MVJ,
      },
      {
        day: 29, kinds: ['religious', 'folk'], name: 'Dávid',
        summary: 'Jézus királyi őse Jesse fájából. Legendájában hegedűjével enyhítette Saul gyötrelmét; a zsoltárokban Krisztus emberré levéséről, szenvedéséről és feltámadásáról emlékezik.',
        customs: 'Neve az aprószentek-vesszőzés köszöntőibe is bekerült (Gyergyóalfalu). Az országszerte ismert néphit szerint a Holdban Dávid király hegedül, Cecília táncol. Ha valami elveszett, a szegediek azt mondják: „elhegedülte Szent Dávid”.',
        source: MVJ,
      },
      {
        day: 29, kinds: ['religious', 'folk'], name: 'Becket Tamás',
        summary: 'Becket Tamás (1118–1170), II. Henrik angol király lordkancellárja, majd canterburyi érsek; az egyház jogainak törhetetlen harcosa. A király tudtával az oltár előtt ölték meg; sírja a középkor híres búcsújáróhelye lett.',
        customs: 'A szőregi lányok „Szerelmes Tamásnak” hívják: aki napján böjtöl és tükröt tesz a feje alá, megálmodja, ki veszi el.',
        source: MVJ,
      },
      {
        day: 31, kinds: ['religious', 'folk'], name: 'Szilveszter',
        summary: 'Szent Szilveszter pápa (314–335) ünnepe. Estéjéhez – főleg református vidékeken – számos évkezdő hagyomány fűződik, amelyeket a katolikusok inkább karácsony böjtjén tartanak.',
        customs: 'A magyarózdi néphit szerint a jószág ilyenkor emberi nyelven szól; ruhát nem volt szabad kötélre teregetni. Az óév-temetés szokása Erdélytől Beregig élt: éjfélkor harangzúgással, zsoltárral búcsúztatták az óévet. Tápén „bérösök vecsernyéje”, Nyárádmentén szalmabábot ásnak el, Somló vidékén „télkiverés”.',
        source: MVJ,
      },
    ],
  },
  '2027-01': {
    oldName: 'Boldogasszony hava',
    intro: 'Az év kezdete: újév, Jézus nevenapja, vízkereszt – a karácsonyi ünnepkör zárása és a farsang kezdete. A Bak ideje.',
    zodiac: [{ ...CAPRICORN, to: 19 }, hamannSign('aquarius', 20)],
    days: [
      {
        day: 1, kinds: ['folk'], name: 'Újév',
        summary: 'Mint minden negyedévkezdő nap, gonoszjáró nap is, ezért sokféle módon űzték a gonoszt. A kezdetvarázslás és kezdetjóslás napja: ami először történik az emberrel újév napján, az fog vele történni egész évben.',
        customs: 'A pásztorok, legények „kongóztak”, zajt keltettek; reggel kántáltak, köszöntöttek. Tilos volt a kiadás, az eladás és az asszonyi bontó munka – ezért jellemezte a napot jókedv, bőséges evés-ivás, ajándékozás. Újévi szokás volt a galuskafőzés, az almahéjdobás, a papírcsillagvágás.',
        source: MVJ,
      },
      {
        day: 2, kinds: ['religious', 'folk'], name: 'Jézus nevenapja',
        summary: 'Más liturgikus hagyomány szerint az újév és vízkereszt közé eső vasárnap; a református egyház újév napján ünnepli. A régi katolikus magyar nép legkedvesebb archaikus köszöntése: „Dicsértessék a Jézus Krisztus!” Kapisztrán János a Jézus-monogramot festette a nándorfehérvári zászlókra (1456).',
        customs: 'Vásárhelyen úgy tartják, ha Jézus nevenapján hideg van, az állatok megszólalnak. A szegedi tanyák népe máig dicsértességgel köszön. Szeged tájon, Bácskában, Bánátban Jézus nevenapján fogadták a cselédeket („szegődés”).',
        source: MVJ,
      },
      {
        day: 3, kinds: ['religious', 'folk'], name: 'Genovéva',
        summary: 'Párizs védőszentje (422–502), népének vigasztalója a hun kalandozások idején. Népszerűségét egy másik Genovéva, a brabanti grófné legendája hozta: hamisan házasságtöréssel vádolták, hat évig élt fiával az erdőben, ahol egy szarvasünő táplálta őket, míg férje vízkereszt napján rájuk nem talált.',
        customs: 'Német népi színjátékokban („Genofevaspiel”) még a 20. század elején is szerepelt. Vasi szólás a sovány asszonyra: „Sovány, mint Genovéva.”',
        source: MVJ,
      },
      {
        day: 6, kinds: ['religious', 'folk'], name: 'Vízkereszt',
        summary: 'Jézus megkeresztelésének ünnepe; a néphagyományban a Háromkirályok napja, a karácsonyi ünnepkör zárónapja – és vele kezdődik a farsang.',
        customs: 'Estéje a vidám lakmározás és vendégeskedés alkalma volt; a kántálás, a csillagjárás vagy „háromkirály-járás” tette elevenné a falut. A katolikusoknál víz-, só-, kréta- és házszentelés napja: szentelt vízzel viharkor meghintik a házat, krétával G+M+B-t írnak az ajtóra. Időjárásából a tél hosszára, a termésre, főként a bortermésre jósoltak.',
        source: MVJ,
      },
      {
        day: 8, kinds: ['religious'], name: 'Erhard',
        summary: 'Talán Bonifác térítőtársa, Regensburg püspöke (700 táján). A jószág egyik ófelnémet védőszentje, pestis ellen is hívták. A barokk német betelepüléssel céhpatrónusként bukkant fel nálunk: a tatai és szegedi cipészek választották védőszentjükül.',
        source: MVJ,
      },
      {
        day: 15, kinds: ['religious'], name: 'Remete Szent Pál',
        summary: 'Sivatagi remete (†340), akit a magyar pálos rend szellemi őseként és példaképeként tisztelt, és névadójául választott; Nagy Lajos az ország védőszentjei közé sorolta. Legendája szerint gazdag egyiptomi szülők gyermeke volt, aki a pusztába menekült, és hatvan évig élt egy barlangban; egy holló hozta neki naponta a kenyeret. Antal remete álmában kapott jelt, hogy felkeresse; Pál halála után Antal két oroszlán segítségével temette el, és pálmalevél köntösét ereklyeként magával vitte. Ereklyéit Nagy Lajos a Velencével kötött békében (1381) szerezte meg a pálosoknak, és Budaszentlőrincre kerültek; 1480-ban a pálosok ereklyehordozó körmenete vetett véget az éhínséggel fenyegető szárazságnak.',
        source: MVJ,
      },
      {
        day: 17, kinds: ['religious', 'folk'], name: 'Remete Szent Antal',
        summary: 'Antal apát (†356), a beteg ember és a beteg jószág nagy tiszteletben álló patrónusa. Legendája szerint vagyonát szétosztotta, a pusztába vonult, ahol böjttel és a kereszt jelével győzte le az ördög kísértéseit; száztöbb évesen halt meg. A „Szent Antal tüze” elsősorban az orbáncot, jelképesen minden ártalmat és kísértést jelenti. Jele a disznó és a T alakú „antalkereszt”, amelyet járvány, bőrbetegség és kígyómarás ellen viseltek.',
        customs: 'Ősidőktől a háziállatok védőszentje: névünnepén megszentelték az istállót és a jószágot. Hercegszántón „Tüzes Antalnak” hívják; asszonyi dologtiltó nap volt – tojást nem volt szabad kiadni a házból. A Csepel-szigeti Tökölön jószágszentelést tartottak: a pap megáldotta a hívek sóját, almáját, fokhagymáját, amelyet aztán a család elfogyasztott, illetve a jószág eledelébe tett. Tűzvész és kísértések ellen is hozzá imádkoztak.',
        source: MVJ,
      },
      {
        day: 18, kinds: ['religious', 'folk'], name: 'Piroska',
        summary: 'Ókeresztény vértanú, a legenda szerint egy római nemesember keresztény lánya. Claudius császár bálványáldozatra akarta kényszeríteni; oroszlánok elé vetették, de azok a lábához heveredtek, a máglyát eső és szél oltotta el, végül lefejezték. A névnek Szent László leánya, Piroska (a bizánci egyház Iréné néven tisztelt szentje) adott hazai tekintélyt.',
        customs: 'Kiszomborban úgy tartják, aki a szent tiszteletére piros kendőt köt a nyakába, még abban az évben férjhez megy. Szegedi időjárási regula: ha Piroska napján fagy, negyven napig el nem hagy.',
        source: MVJ,
      },
      {
        day: 18, kinds: ['religious'], name: 'Árpád-házi Szent Margit',
        summary: 'IV. Béla királyunk leánya (1242–1271), Szent Erzsébet unokahúga; a tatárjárás idején fogant, és apja engesztelésül Istennek ajánlotta. Háromévesen a veszprémi klastromba, tízévesen a Nyulak szigetén emelt Boldogasszony-kolostorba került. Alázatból a legszennyesebb munkát is vállalta, boldog volt, ha betegeket ápolhatott. Csillagos fátyollal, liliommal, a földön heverő koronával ábrázolják. Csak 1943-ban avatták szentté; számos regény hőse (Gárdonyi, Krúdy, Kodolányi), de a néphagyomány nem tartja számon.',
        source: MVJ,
      },
      {
        day: 20, kinds: ['religious', 'folk'], name: 'Sebestyén',
        summary: 'Az egyik leghíresebb ókeresztény vértanú (†298), császári testőrparancsnok, akit keresztény hitvallása miatt nyilakkal végeztek ki – felépült, de végül halálra botozták. Mivel a betegséget, halált az archaikus hiedelemvilág a nyíl művének tulajdonította, a pestis ellen kérték oltalmát; tisztelete a „fekete halál” (1348) után vált általánossá. A polgári lövészegyesületek védőszentje.',
        customs: 'Néhol e nap reggelén nem mentek be az istállóba, hogy a patrónus „álljon helyt”: a jószágot nem etették, nem fogták be. Székesfehérvár-Felsővárosban áll az ország leghíresebb Sebestyén-temploma, búcsúnapján Sebestyén-bált tartottak. A régi hit szerint ezen a napon kezd újra megindulni az életnedv a fában – a tavaszi megújulás jele. Sárosban a köd magasságából jósoltak a betegségekre.',
        source: MVJ,
      },
      {
        day: 21, kinds: ['religious', 'folk'], name: 'Ágnes',
        summary: 'Már a középkorban számon tartott ünnep és kedvelt keresztnév. Ágnes tizenhárom évesen lett vértanú: elutasította a fejedelem fiának kérését, és Isten angyala oltalmazta meg a gyalázattól. A képírók báránnyal jelölik.',
        customs: 'Jászladány öregjei fejzúgás ellen fohászkodtak hozzá. Ismert regula: ha Ágnes napja hideg, Vince engesztel, hogy teljen a pince.',
        source: MVJ,
      },
      {
        day: 22, kinds: ['religious', 'folk'], name: 'Vince',
        summary: 'Hispániai vértanú (†304). Legendája nem magyarázza napjának szőlővel, borral való kapcsolatát; tiszteletét nemesi származása is előmozdította. Már a koronázási paláston feltűnik (1031); Sárospatakon Szentvince-hegy emelkedik. Neve jelentése „győzedelmes”: legyőzi a tél sötét hatalmait, és előkészíti a közeledő tavasz útját.',
        customs: 'A szőlőből vesszőt metszenek („vincevessző”), vízbe teszik, és a hajtásából jósolnak az új termésre. Országszerte ismert regula: „Ha megcsordul Vince, tele lesz a pince.” A pécsi szőlősgazdák pincéről pincére jártak áldomásozni; Gyükésen hurkát, disznógömböcöt akasztottak a szőlőkaróra, hogy akkora fürtök teremjenek. Ezen a napon nem dolgoztak, áldomást ittak, báloztak. A fraknói németek szerint a madarak Vince napján házasodnak, ezért nem szabad az erdőben fát dönteni.',
        source: MVJ,
      },
      {
        day: 23, kinds: ['religious'], name: 'Alamizsnás Szent János',
        summary: 'Alexandria pátriárkája (†616). Legendájában az irgalmasság égi szépségű leány képében jelent meg neki; ettől kezdve mindenét a szegények között osztotta szét. Ereklyéit a szultán Mátyás királynak ajándékozta, Budán őrizték; Mátyás ezeknél eskette meg főurait, hogy halála után Corvin Jánost választják királlyá. A mohácsi csata után a menekülő pálosok vitték magukkal.',
        source: MVJ,
      },
      {
        day: 23, kinds: ['religious', 'folk'], name: 'Mária eljegyzése',
        summary: 'Más néven Mária menyegzője. Kultuszát a ferencesek terjesztették (16. sz.), a Habsburg-monarchiában vált különösen népszerűvé: Mária menyasszonyságának ünnepe, az asszonyi sors megdicsőülése, a parasztlakodalom égi mása. A legenda szerint a házasulandó férfiak közül annak kellett Mária jegyesévé lennie, akinek a vesszeje kizöldül – ez József volt. Fogadalmi ünnepként először Somlóvásárhely ülte meg (1714).',
        customs: 'Főként jámbor közösségek (olvasótársulat, harmadrend) ünnepelték. Gután lakodalomszerűen terítettek: Szűz Máriának „kertet” készítettek papírrózsákkal, József vesszejével; papírrózsa-koszorús lányok játszották el az eljegyzést, majd a kánai menyegző énekét énekelték. Perugiában a mai napig őrzik Mária jegygyűrűjét.',
        source: MVJ,
      },
    ],
  },
}

// Időszakok – a naptárban sávként jelennek meg (a váltás nem a hónaphatáron van).
//   kind: 'astro' | 'folk' | 'religious'; from/to: 'ÉÉÉÉ-HH-NN' (mindkettő benne van)
// A 2026/27-es naptárból számolt határok: advent 1. vasárnapja nov. 29.,
// húsvét 2027. márc. 28. → hamvazószerda febr. 10., a farsang febr. 9-ig tart.
export const PERIODS = [
  { id: 'virgo-2026', kind: 'astro', sign: 'virgo', name: 'Szűz', from: '2026-08-23', to: '2026-09-20', note: 'Hamann szerint szept. 22-ig; a népi kalendárium szerint 21-én már a Mérleg kezdődik.', source: HAMANN },
  { id: 'libra', kind: 'astro', sign: 'libra', name: 'Mérleg', from: '2026-09-21', to: '2026-10-21', note: 'A népi hit szerint Orsolya napjáig: a megmérettetés ideje.', source: MVJ },
  { id: 'scorpio', kind: 'astro', sign: 'scorpio', name: 'Skorpió', from: '2026-10-22', to: '2026-11-20', source: MVJ },
  { id: 'sagittarius', kind: 'astro', sign: 'sagittarius', name: 'Nyilas', from: '2026-11-21', to: '2026-12-24', source: MVJ },
  { id: 'capricorn', kind: 'astro', sign: 'capricorn', name: 'Bak', from: '2026-12-25', to: '2027-01-19', note: 'Kezdete a népi kalendárium szerint karácsony, vége Hamann szerint jan. 19.', source: `${MVJ}; ${HAMANN}` },
  // Februártól Hamann időszakai szerint
  { id: 'aquarius', kind: 'astro', sign: 'aquarius', name: 'Vízöntő', from: '2027-01-20', to: '2027-02-18', source: HAMANN },
  { id: 'pisces', kind: 'astro', sign: 'pisces', name: 'Halak', from: '2027-02-19', to: '2027-03-20', source: HAMANN },
  { id: 'aries', kind: 'astro', sign: 'aries', name: 'Kos', from: '2027-03-21', to: '2027-04-20', source: HAMANN },
  { id: 'taurus', kind: 'astro', sign: 'taurus', name: 'Bika', from: '2027-04-21', to: '2027-05-21', source: HAMANN },
  { id: 'gemini', kind: 'astro', sign: 'gemini', name: 'Ikrek', from: '2027-05-22', to: '2027-06-21', source: HAMANN },
  { id: 'cancer', kind: 'astro', sign: 'cancer', name: 'Rák', from: '2027-06-22', to: '2027-07-22', source: HAMANN },
  { id: 'leo', kind: 'astro', sign: 'leo', name: 'Oroszlán', from: '2027-07-23', to: '2027-08-22', source: HAMANN },
  { id: 'virgo', kind: 'astro', sign: 'virgo', name: 'Szűz', from: '2027-08-23', to: '2027-09-22', source: HAMANN },
  { id: 'wheat', kind: 'folk', name: 'Búzavetés hetei', from: '2026-09-21', to: '2026-10-22', note: 'Máté, Mihály, Ferenc és Gál hete – a vetésre legalkalmasabb hetek.', source: MVJ },
  { id: 'kisfarsang', kind: 'folk', name: 'Kisfarsang', from: '2026-09-29', to: '2026-11-25', note: 'Szent Mihálytól Katalin napjáig: a lakodalmak ideje, az újborral kezdődik.', source: MVJ },
  { id: 'halottak-hete', kind: 'folk', name: 'Halottak hete', from: '2026-11-01', to: '2026-11-07', note: 'Néhol az egész héten tilos volt a földmunka, a varrás, a mosás.', source: MVJ },
  { id: 'advent', kind: 'religious', name: 'Advent', from: '2026-11-29', to: '2026-12-24', note: 'A karácsonyt megelőző böjt, a fény várása (András napjához legközelebbi vasárnaptól).', source: MVJ },
  { id: 'csend', kind: 'folk', name: '„András zárja a hegedűt”', from: '2026-11-30', to: '2027-01-06', note: 'András napjától a muzsika elhallgat nagyfarsangig; kezdődnek a disznótorok.', source: MVJ },
  { id: 'lucaszek', kind: 'folk', name: 'A lucaszék készítése', from: '2026-12-13', to: '2026-12-24', note: 'Lucától karácsonyig, kilencféle fából; az éjféli misén ráállva látni a boszorkányokat.', source: MVJ },
  { id: 'karacsony', kind: 'religious', name: 'Karácsonyi ünnepkör', from: '2026-12-24', to: '2027-01-06', note: 'Szentestétől vízkeresztig, a téli napforduló ünnepköre.', source: MVJ },
  { id: 'farsang', kind: 'folk', name: 'Farsang', from: '2027-01-07', to: '2027-02-09', note: 'Vízkereszttől húshagyókeddig (2027-ben febr. 9.).', source: MVJ },
]

// Februártól augusztusig: csillagjegyek Hamann időszakai szerint (a népi kalendárium adatai később jönnek)
const LATER = {
  '2027-02': [hamannSign('aquarius', null, 18), hamannSign('pisces', 19)],
  '2027-03': [hamannSign('pisces', null, 20), hamannSign('aries', 21)],
  '2027-04': [hamannSign('aries', null, 20), hamannSign('taurus', 21)],
  '2027-05': [hamannSign('taurus', null, 21), hamannSign('gemini', 22)],
  '2027-06': [hamannSign('gemini', null, 21), hamannSign('cancer', 22)],
  '2027-07': [hamannSign('cancer', null, 22), hamannSign('leo', 23)],
  '2027-08': [hamannSign('leo', null, 22), hamannSign('virgo', 23)],
}
for (const [id, zodiac] of Object.entries(LATER)) KALENDARIUM[id] = { ...(KALENDARIUM[id] || {}), zodiac }
