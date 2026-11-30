// Antalfai Márta: Alkotás és kibontakozás – A Katarzisz Komplex Művészetterápia elmélete és gyakorlata
// 15–17. fejezet (az évkör, az évszakok és a hónapok jelentősége; foglalkozástervezetek).
// A könyv szerzői jog alatt áll: itt SAJÁT SZAVAKKAL összefoglalt kivonat szerepel, oldalszámmal.
// Művek, versek, zenék címei tényadatként, a könyv ajánlása szerint.

export const ANTALFAI = 'Antalfai Márta: Alkotás és kibontakozás – A Katarzisz Komplex Művészetterápia elmélete és gyakorlata'

// Az évkör-tematika alapgondolata (146–148., 157., 174. o.)
export const KKM_INTRO = [
  'A természet körforgására való ráhangolódás elevenen tartja a lelki életet: a változás és az állandóság egyszerre van jelen az évkörben, és a megrekedés gyakran betegségként jelentkezik. A módszer célja, hogy a résztvevők újra kapcsolatba kerüljenek a természettel, és a külső és a belső természet közötti áramlás az alkotásban teljesedjen ki.',
  'Minden foglalkozás az adott hónap bemutatásával indul (kb. 15 perc): a hónap szimbolikája, népi ünnepei, asztrológiai jellemzői, versek, zene és Molnár V. József Kalendáriumának felolvasott részlete. Az asztal közepén a hónap termése, virága vagy más jelképe (kő, kristály, kagyló) áll.',
  'Havonta két foglalkozás van: az első az évkör adott időszakára hangol és annak szimbolikus üzenetét dolgozza fel, a második az időszakkal analóg lelki történésekre és archetipikus személyközi kapcsolatokra helyezi a hangsúlyt. A javasolt kezdés az ősz – a számvetés ideje.',
  'Végigkísérő otthoni feladat: a természetben választott fa rendszeres lerajzolása (olajpasztell, porpasztell, ceruza vagy tus) a terápia teljes első évében. Ideális csoportlétszám 6–9 fő.',
]

// Évszakok (149–155. o.)
export const KKM_SEASONS = {
  autumn: {
    name: 'Ősz', page: '149–151',
    text: 'Az anyagi világtól a szellemiek felé fordulás ideje: a külső fény csökken, a belső növekszik. Átmenet a „káoszból a kozmoszba”, az életúton az érett felnőttkor új rendjének előhírnöke. A termés magjában benne van a halál és az újjászületés misztériuma. Kritikus időszak a kötődési problémákkal küzdőknek (depresszió, motivációhiány, pszichoszomatikus tünetek).',
    therapy: 'A veszteségek feldolgozása, az el- és leválás átélése, az értékek továbbörökítésének megjelenítése az alkotásban, a kozmikus változásokra való hangolódás.',
  },
  winter: {
    name: 'Tél', page: '152–153',
    text: 'A belső élet, az önmagunkra figyelés és a belső tartás megtalálásának időszaka. A természet lecsupaszodik, csak a fák váza marad meg; a külső kopárság mögött belül nagy energiák szunnyadnak. Az évszak a nagy egyesítő: összekapcsolja a fényt és az árnyékot, a tudatot és a tudattalant – ezt legteljesebben a karácsony jeleníti meg.',
    therapy: 'A befelé fordulás, a meditáció, az önismeret, a belső tartás és az önkontroll erősítése; formák, határok kijelölése (kövek, kristályok, kagylók természet utáni ábrázolása). Nehéz azoknak, akik menekülnek önmaguktól.',
  },
  spring: {
    name: 'Tavasz', page: '153–154',
    text: 'A mozgás, a változás, az új élet évszaka: a víz és a föld kapcsolatából születik a növényi élet, a nap melegével együtt. A tavasz az igazi halál is: a mag ekkor bomlik fel végleg, hogy új növény szülessen – az elengedés alkímiája.',
    therapy: 'A jelenben való lét, az „itt és most” átélése, a lelki dinamika aktiválása – leginkább akvarellfestéssel. Ajánlás: Smetana: Moldva, Juhász Gyula: Tavaszvárás; az áradás, egy tavaszi fa és egy nyíló virág megfestése.',
  },
  summer: {
    name: 'Nyár', page: '154–155',
    text: 'Az ifjúvá, majd szülővé válás évszaka: a meleg elmossa az én és a külvilág határait, legteljesebben a nyárban élhetjük meg a pillanat örömét. Nehéz lehet a kinyílástól, a felnőtté válástól szorongóknak – és azoknak is, akik túl gyorsan tárulkoznak fel.',
    therapy: 'Az érzelmek és hangulatok szabályozása, a felnőtt én és a nemi identitás vállalása, a szülőszerepre való felkészülés; a négy elem és a négy pszichés funkció megjelenítése alkotásban.',
  },
}

export const KKM_TRANSITIONS = {
  '2027-02': { name: 'Tél és tavasz határán', page: '153', text: 'Kritikus átmenet a krónikus és pszichoszomatikus betegséggel küzdőknek, a változástól félőknek. Cél az önreflexió fejlesztése, az énhatárok lazítása; alkotási téma: a „tél–tavasz” vagy „régi rend – új rend” küzdelme párban, akvarellel.' },
  '2027-05': { name: 'Tavasz és nyár határán', page: '154', text: 'A tavasz végét és a nyár elejét pünkösd jelzi: üzenete, hogy lépjünk ki önmagunkból és induljunk el egymás felé – találjuk meg a közös nyelvet. Bevezeti a kinyílás, kiteljesedés évszakát.' },
}

// A négy elem (155–156. o.)
export const KKM_ELEMENTS = {
  page: '155–156',
  intro: 'A négy elem – ugyanabban a sorrendben váltva egymást – végigkíséri az évkört; mindegyiknek van építő és romboló oldala, és a személyiségen belüli arányuk jellemző vonásokat ad.',
  víz: 'A változás, megújulás, megtisztulás eleme; lelki szinten a rugalmasság, lágyság, nyitottság, az empátia és a változásra való képesség. Általában női princípium.',
  tűz: 'A testi-lelki energia, az életadó melegség, a „megemésztés” képessége; az indulatok hordozója, de alakító, teremtő ereje folytán a kreativitásé is. Általában férfi princípium.',
  levegő: 'Az élet alapja, az univerzummal való összeköttetés, a szellemi-transzcendens dimenzió és a szabadság jelképe; túlzásban a légvárakban élés. Általában férfi princípium.',
  föld: 'A talaj, a biztonság, az otthonteremtés, a testi tartás és a szabályok eleme; az anyaföld, a megtartó, tápláló, anyai princípium – túlzásban merevség, visszatartás.',
}

// Hónaponként (175–186. o.)
export const KKM_MONTHS = {
  '2026-09': {
    page: '175–178',
    archetype: 'Szűz', christian: 'Szent Mihály, Kisasszony', folkName: 'Földanya hava', element: 'föld', lifeStage: '40–50 éves kor („üres fészek”)',
    content: 'Érettség, bőség, színpompa – és átmenet a nyárból az őszbe, az elindulás a belső világ felé. Búcsú a nyár színétől, ízétől, szabadságától; az évszakváltást testi-lelki szinten is megéljük. Ideje a „jó és rossz” különválogatásának: mit használunk fel, mit integrálunk, mit távolítunk el.',
    symptoms: 'Hangulati mélypontok, labilitás, testi fáradtság és fájdalmak, pszichoszomatikus betegségek, a kifáradás veszélye.',
    goal: 'A nyárból az őszbe való átfordulás elősegítése; a lelki mozgás elindítása, az el- és leválás feldolgozása, a kötődések lazítása, felkészítés a belső utazásra.',
    artworks: 'Alkotások a szeptemberi témákhoz: „Nyárból az őszbe” – kötődések lazulása, befelé tekintés.',
    sessions: [],
  },
  '2026-10': {
    page: '178–181',
    archetype: 'Mérleg', christian: 'Szent Mihály, mindszentek', folkName: 'Magvető hava', element: 'levegő (aktív, férfias, jang)', lifeStage: '50–60 éves kor',
    content: 'A megmérettetés, a mérlegre tevés hónapja: bőség és érettség vesz körül, ugyanakkor érezzük az elmúlást is. Számot vetni azzal, mivé váltam, mi érett meg bennem, mit vetettem és mit arattam – és megtanulni elengedni, hogy tovább lehessen lépni.',
    symptoms: 'Pszichoszomatikus tünetképződés, hangulati labilitás, kötődési problémák, kapcsolati zavarok.',
    goal: 'Számba venni az év lelki gyümölcseit; foglalkozni azzal, amitől búcsúzni, válni kell, még ha fájdalommal jár is – és a ki nem nyílt lehetőségekkel.',
    sessions: [
      {
        title: 'Októberi I. foglalkozás', page: '179',
        decor: 'Az ősz gyümölcsei, termései, gyertya.',
        theory: 'A kötődések lazulása, elhagyás, csalódás; a függés és kötődés lélektana; a magány mint önmagunkra találás lehetősége. A szangvinikus temperamentum.',
        warmup: 'A végtelent jelképező fekvő nyolcas rajzolása olajpasztellel, folyamatosan, nyitott, majd csukott szemmel.',
        steps: ['Sajátélmény: relaxáció, imagináció – belső kép: „Szeptemberi hangulatom”.', 'Alkotás 1: akvarell „Szeptemberi hangulat” címmel vagy a felolvasott versre.', 'Sajátélmény: mit hozott ez az év számomra, mit kaptam az évtől?', 'Alkotás 2: milyen „gyümölcsöt” érlelt meg számomra ez az év – egy választott gyümölcs porpasztellel.', 'Címadás, az előző foglalkozás képeinek megbeszélése.'],
        poems: ['Juhász Gyula: Merengés', 'Ady Endre: Egyedül a tengerrel', 'Kosztolányi Dezső: Őszi reggel', 'Vajda János: A fa'],
        music: ['Vivaldi: Ősz', 'Szkrjabin: cisz-moll etűd, Op. 2, No. 1', 'Vivaldi: Adagio', 'Liszt Ferenc: Desz-dúr Consolation', 'Brahms: 3. szimfónia – Poco allegretto'],
        home: 'Megfigyelési rajz egy még nyíló és egy már hervadó virágról.',
      },
      {
        title: 'Októberi II. foglalkozás', page: '179–181',
        decor: 'Ágak, magok, termések, gyertya.',
        theory: 'Az őszi színek szimbolikája; kötődési problémák, gyász, búcsú, elmúlás, a saját halálunk; halottak napja – emlékezés.',
        warmup: 'Fekvő nyolcas olajpasztellel, ameddig jólesik.',
        steps: ['Sajátélmény: egy veszteségélmény belső képe versre és zenére.', 'Alkotás 1: tusrajz az elhagyás fájdalmáról szóló versre.', 'Alkotás 2: agyagból szimbolikus formában azt, amit szeretnék továbbadni az életemből.', 'Alkotás 3: megfigyelési rajz egy őszi levélről akvarellceruzával.', 'Montázs: bal oldalra, amit elengednék, jobb oldalra, amit továbbvinnék.'],
        poems: ['Juhász Gyula: Emlék', 'Takáts Gyula: Szüreti vers', 'Juhász Gyula: Október', 'Babits Mihály: Szüret előtt', 'Szabó Magda: Végül; Ha majd…'],
        music: ['Debussy: g-moll vonósnégyes, III. tétel', 'Mozart: 29. A-dúr szimfónia – Allegro moderato, Andante', 'Mozart: 30. szimfónia – Andante con moto', 'Csajkovszkij: Szerenád'],
        home: 'Írásban válaszolni: mitől kell megválnom, mit kell megtartanom? Hogyan békítem ki magamban az ellentéteket? Tudok-e adni az év terméséből? – és egy kérdésre montázzsal.',
      },
    ],
  },
  '2026-11': {
    page: '150–151, 181–184',
    archetype: 'Skorpió', christian: 'Szent András, mindszentek', folkName: 'Enyészet hava', element: 'víz',
    content: 'Az elválás, búcsúzás, elmúlás hónapja: a látható élet eltűnik, az energia befelé fordul, ami az anyagban élt, a földbe kerül. A Skorpió hava a zodiákus „temetője”, de mint a Főnix, előkészíti a belső élet újjászületését. A mag a belső fény, a megmaradó élet jelképe – meg kell tanulni élet és halál összefüggésében élni. A gesztenye burka: le kell dobni a tüskét, hogy a mag megszülethessen.',
    symptoms: 'A depresszió veszélye, indulatkezelési problémák, kapcsolati zavarok, dominanciára törekvés, introverzióra való hajlam.',
    goal: 'Az elválás, a gyász, a veszteségek feldolgozása a természet változásával párhuzamosan; a burkot elhagyni, megélni tüske nélkül.',
    questions: 'El tudom-e engedni a hozzám közel állókat, céljaimat, tárgyaimat? Bízom-e abban, hogy a veszteség bölcsesség felé terel? Hiszek-e abban, hogy bennem van a Fény, amely átvezet a nehéz időszakokon?',
    sessions: [
      {
        title: 'Novemberi foglalkozás (15. fejezet)', page: '151',
        decor: 'Magok, gesztenye, dió, héjak.',
        theory: 'Felvezető téma: búcsúzás, az elmúlás fájdalma, a megújulás lehetősége.',
        warmup: 'Zsírkrétával spirális mandalakörök: kintről befelé, majd bentről kifelé – út önmagunkhoz.',
        steps: ['Alkotás 1: őszi fa vagy őszi táj pasztellkrétával (Lamartine: Ősz; Mozart: Requiem).', 'Alkotás 2: mandala, középen a maggal, amely tovább él – kívül sötét, belül fény és mag, akvarellel (Beethoven: Holdfény-szonáta).', 'Alkotás 3: egy választott mag képzeletbeli belseje pasztellkrétával, körülötte, amit el kellene hagyni.'],
        poems: ['Alphonse de Lamartine: Ősz'],
        music: ['Mozart: Requiem (részlet)', 'Beethoven: Holdfény-szonáta (részlet)'],
      },
      {
        title: 'Novemberi I. foglalkozás', page: '182',
        decor: 'Földdarabok, avar, magok, üvegtálban úszó égő gyertya.',
        theory: 'Az agyagmunka pszichés hatásai; veszteségek, elválások; a mag mint a lényeg, a teljesség, a mandala és a mély-én jelképe.',
        warmup: 'Álló nyolcas rajzolása olajpasztellel, nyitott, majd csukott szemmel.',
        steps: ['Sajátélmény: egy veszteségélmény megjelenítése a vers és a zene hatására.', 'Alkotás 1: szabad rajz fekete krétával, szénnel.', 'Alkotás 2: agyaggömb – körbeadjuk, mindenki alakít rajta, majd visszatér a sajátja; ebből magot formázunk.'],
        poems: ['Szabó Lőrinc: A 26. év', 'Reményik Sándor: Mi mindig búcsúzunk', 'Nemes Nagy Ágnes: Halottak napja; Az őszi tarlón'],
        music: ['Albinoni: g-moll Adagio'],
        home: 'Mandala olajpasztellel vagy akvarellel.',
      },
      {
        title: 'Novemberi II. foglalkozás', page: '182–184',
        decor: 'Magok, faágak, gyertya.',
        theory: 'A melankolikus temperamentum; a mag mint ősi „mana”-erő; az élet lényegének továbbadása.',
        warmup: 'Fekvő nyolcas olajpasztellel.',
        steps: ['Alkotás 1: három mag agyagból – egy még burokban, egy félig kint, egy már levált a burkáról.', 'Alkotás 2: halotti maszk porpasztellel.', 'Alkotás 3: híd, kapu, rév akvarellel – átlépés a novemberi sötétségből a decemberi fény felé.', 'A választott mag képzeletbeli belseje olaj- vagy porpasztellel (Mahler: 8. szimfónia; Bach: 1. csellószvit – Prelude; Holst: A bolygók – Neptunusz).', 'Mi az, aminek szeretném, ha halálom után megmaradna belőlem? – szabadon választott technikával.'],
        poems: ['Nagy László: Ki viszi át a szerelmet?', 'Ady Endre: Az eltévedt lovas; Az Úr érkezése', 'Weöres Sándor: A halálról', 'Szabó Lőrinc: A 26. év', 'Reményik Sándor: Mi mindig búcsúzunk'],
        music: ['Albinoni: g-moll Adagio', 'Mahler: 8. szimfónia, II. rész', 'Mozart: Requiem', 'Rachmaninov: gisz-moll prelűd, Op. 32', 'J. S. Bach: 1. csellószvit – Prelude', 'Holst: A bolygók – Neptunusz, a misztikus'],
        home: 'Egy őszi falevél valósághű megfestése, egy mag megformálása agyagból, kétoldalas esszé a mandala szimbolikájáról.',
      },
    ],
  },
  '2026-12': {
    page: '151–152, 184–186',
    archetype: 'Nyilas', christian: 'Szent András, karácsony', folkName: 'Álom hava', element: 'tűz – a szellemiség, a spiritualitás, az összetartozás és a szeretet jelképe',
    content: 'A „fényfiú” születésének hónapja: a gyertya fénye a magban rejlő, új életet hordozó fényt jelképezi. Búcsú a földi, anyagi dimenziótól, fordulás a szellemiek felé. Advent a várakozás, a csend ideje: a vágyak tartalma csak a csendben, a mély-énben születhet meg. A Nyilas szárnyas kentaurja a saját ösztöneit szelídítő, szellemi felemelkedésre törekvő ember – mindig úton a lelki megújulás felé. Az isteni gyermek a hős archetípusa, a Selbst szimbóluma.',
    symptoms: 'A realitáskontroll elvesztése, légvárakban, fantáziában élés, túlzott befelé fordulás, elmagányosodás.',
    goal: 'Átélni a földi, anyagi dimenziótól való elszakadást; energiagyűjtés az újjászületéshez, új célok kitűzése: mire vágyom, mit szeretnék megvalósítani a következő évben? A bennünk várakozó lelki „fény”, a lelki gyermek megszületésének elősegítése; az ünnep megjelenítése az alkotásban.',
    feast: 'Az ünnep archetípusa: kilépés önmagunkból a kollektív, kozmikus tudat szintjére és az emberi közösség világába – egyszerre vagyunk halandók és halhatatlanok.',
    sessions: [
      {
        title: 'Decemberi foglalkozás (15. fejezet)', page: '151–152',
        decor: 'Adventi koszorú, gyertya.',
        theory: 'Felvezető téma: a szárnyas kentaur, a lovon ülő, földtől elszakadt ember, aki szellemi szintre emelkedik; kilépés a profán létből a szakrális világba. Felolvasás: Márai Sándor gondolatai az ünnepről.',
        warmup: 'Relaxáció alatt befelé figyelés, várakozás az új születésére, teret engedni a csendnek.',
        steps: ['Alkotás 1: téli éjszaka porpasztellel.', 'Téma 2: az anya–gyerek kapcsolat lélektani változatai.', 'Alkotás 2: Madonna a gyermekkel – az intimitás megjelenítése akvarellel.', 'Megbeszélés: asszociációk, sajátélmények, a saját anya–gyerek kapcsolat.'],
        poems: ['Nagy László: Ki viszi át a szerelmet?'],
        music: ['Massenet: Thaïs – Meditáció', 'Bizet: L’Arlésienne'],
      },
      {
        title: 'Decemberi I. foglalkozás', page: '185–186',
        decor: 'Magok, termések, örökzöldek, adventi koszorú, gyertya.',
        theory: 'A mandala szimbolikája.',
        steps: [],
        note: 'A foglalkozástervezet folytatása a könyv következő oldalain.',
      },
    ],
  },
}

// Melyik hónaphoz melyik évszak-leírás tartozik
export const SEASON_OF = { '2026-09': 'autumn', '2026-10': 'autumn', '2026-11': 'autumn', '2026-12': 'winter', '2027-01': 'winter', '2027-02': 'winter', '2027-03': 'spring', '2027-04': 'spring', '2027-05': 'spring', '2027-06': 'summer', '2027-07': 'summer', '2027-08': 'summer' }

// ── A gyűjtemény ajánlott elemei (versek, zenék, prózai részletek) a könyv havi ajánlásai szerint ──
const REC = {
  '2026-09': {
    prose: [['Kalendárium – szeptemberi felvezetés', 'Molnár V. József', 'Kalendárium, 113. o.', 'A szeptemberi foglalkozások felvezető szövege: az élet magba, gumóba sűrűsödik, a „bent” nyitja kapuját, a Nap először ad hírt haláláról.']],
    poem: [['Párizsban járt az Ősz', 'Ady Endre', '', 'A mulandóság szele: a szeptemberi hónap lelki tartalmának példája.']],
  },
  '2026-10': {
    prose: [['Kalendárium – októberi felvezetés', 'Molnár V. József', 'Kalendárium, 21. o.', 'Az októberi foglalkozások felvezető szövege: az ember Szent Mihály mérlegére lép, számot vet és számot ad – az esztendő estéje.']],
    poem: ['Juhász Gyula: Merengés', 'Ady Endre: Egyedül a tengerrel', 'Kosztolányi Dezső: Őszi reggel', 'Vajda János: A fa', 'Juhász Gyula: Emlék', 'Takáts Gyula: Szüreti vers', 'Juhász Gyula: Október', 'Babits Mihály: Szüret előtt', 'Szabó Magda: Végül', 'Szabó Magda: Ha majd…'],
    music: ['Vivaldi: Ősz (A négy évszak)', 'Szkrjabin: cisz-moll etűd, Op. 2, No. 1', 'Vivaldi: Adagio', 'Liszt Ferenc: Desz-dúr Consolation', 'Brahms: 3. szimfónia – Poco allegretto', 'Debussy: g-moll vonósnégyes, III. tétel', 'Mozart: 29. A-dúr szimfónia – Allegro moderato, Andante', 'Mozart: 30. szimfónia – Andante con moto', 'Csajkovszkij: Szerenád vonószenekarra'],
  },
  '2026-11': {
    prose: [['Kalendárium – novemberi felvezetés', 'Molnár V. József', 'Kalendárium, 133. o.', 'A novemberi foglalkozások felvezető szövege: halálba fordul a földi mindenek; halottak napján félúton találkozik az élő az eltávozottal.']],
    poem: ['Alphonse de Lamartine: Ősz', 'Szabó Lőrinc: A 26. év', 'Reményik Sándor: Mi mindig búcsúzunk', 'Nemes Nagy Ágnes: Halottak napja', 'Nemes Nagy Ágnes: Az őszi tarlón', 'Nagy László: Ki viszi át a szerelmet?', 'Ady Endre: Az eltévedt lovas', 'Ady Endre: Az Úr érkezése', 'Weöres Sándor: A halálról'],
    music: ['Mozart: Requiem', 'Beethoven: Holdfény-szonáta', 'Albinoni: g-moll Adagio', 'Mahler: 8. szimfónia, II. rész', 'Rachmaninov: gisz-moll prelűd, Op. 32', 'J. S. Bach: 1. csellószvit – Prelude', 'Holst: A bolygók – Neptunusz, a misztikus'],
  },
  '2026-12': {
    prose: [
      ['Kalendárium – decemberi felvezetés', 'Molnár V. József', 'Kalendárium, 19. o.', 'A decemberi foglalkozások felvezető szövege: az esztendő adventtel kezdődött; a karácsonyi ünnepkör rítusait a „zárt” és „nyitott” kettőssége jellemezte.'],
      ['Az ünnepről', 'Márai Sándor', '1977', 'Felolvasott részlet a decemberi foglalkozáson: ha az ünnep elérkezik, ünnepelj egészen – az ünnep az élet rangja, felsőbb értelme.'],
      ['Advent – a várakozás ideje', 'Anselm Grün', '2000', 'Advent mint a csend ideje: figyeljünk befelé – mire vágyom, mi jelentené életem beteljesedését?'],
    ],
    poem: ['Nagy László: Ki viszi át a szerelmet?'],
    music: ['Massenet: Thaïs – Meditáció', 'Bizet: L’Arlésienne'],
  },
  '2027-03': {
    poem: ['Juhász Gyula: Tavaszvárás'],
    music: ['Smetana: Moldva (Hazám)'],
  },
}
export const KKM_COLLECTION = Object.entries(REC).flatMap(([month, groups]) =>
  Object.entries(groups).flatMap(([type, list]) => list.map((x, i) => {
    const [title, creator, when, text] = Array.isArray(x) ? x : [x.split(': ').slice(1).join(': '), x.split(': ')[0], '', '']
    return {
      id: `kkm-${month}-${type}-${i}`, builtin: true, month, type, title, creator, when: when || '',
      text: (text ? text + '\n\n' : '') + `Ajánlás: ${ANTALFAI}.`,
      link: '', image: '', createdAt: 0,
    }
  })))
