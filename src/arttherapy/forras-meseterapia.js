// Boldizsár Ildikó: Meseterápia – Mesék a gyógyításban és a mindennapokban (Magvető).
// A könyv nem hónapok szerint épül fel: a mesék hónaphoz rendelése SAJÁT JAVASLAT,
// az évkör lelki témái (Antalfai Márta, órai jegyzetek) és a mesei út szakaszai alapján.
// Az összefoglalók saját szavakkal készültek; a könyv szövegéből és esettanulmányaiból
// semmi nem került át szó szerint.

export const BOLDIZSAR = 'Boldizsár Ildikó: Meseterápia – Mesék a gyógyításban és a mindennapokban (Magvető)'

const T = [
  // hónap, cím, eredet, a könyv fejezete, összefoglaló, miért ebben a hónapban
  ['2026-09', 'Hamupipőke', 'Grimm-mese', '„Hol jársz itt, ahol a madár se jár?” – Konfliktusok és bonyodalmak',
    'A könyv szerint a mese nem arról szól, hogy a többiek nem fogadják el a hőst, hanem arról, hogyan lehet a hamuból egy belső úton át a királyi palotáig eljutni. A valódi kérdés: el tudja-e fogadni magát, és vállalja-e a neki járó helyet – vagy elmenekül a bálból.',
    'A Szűz hava a válogatásé: a hamuban válogatás, a „mit viszek tovább, mitől búcsúzom” kérdése.'],
  ['2026-09', 'A mesei út kezdete: útnak indulás', 'A könyv II. részének kiindulópontja', '„Elindult szerencsét próbálni” – Az útnak indulás jelentősége',
    'A mesével való munka azzal kezdődik, hogy megkeressük: kivel vagy mivel azonosulunk a mesében, melyik helyzet vonz vagy taszít. A mese jelentését nem fordítjuk le, hanem hagyjuk, hogy a saját ritmusunkban találjunk kapcsolatot a mese és a belső utunk között.',
    'Az évkör első hónapja: elindulás a belső világ felé.'],
  ['2026-10', 'Hófehérke', 'Grimm-mese', '„Hol jársz itt, ahol a madár se jár?” – Konfliktusok és bonyodalmak',
    'Az első olvasat a hiú, irigy mostohát hibáztatja, de a könyv két oldalt mutat meg: a mérgekkel átitatott királynőt és a külvilágtól érintetlen, ezért sebezhető ártatlanságot – „se nem élő, se nem holt” állapot az üvegkoporsóban. A tét a választás a lassú sorvadás és a virágzó élet között; a mérgezett almát a saját belső mostohánk akasztja meg.',
    'A Mérleg hava a mérlegelésé és a döntésé; a mese a két belső oldal egyensúlyáról szól.'],
  ['2026-10', 'Nő és férfi a mesékben', 'Népmesék a világ meséiből', '„Én a tiéd, te az enyém” – Az ezerarcú nő és az irányt adó férfi',
    'A mesék szerint nincsenek maguktól jól működő kapcsolatok: mindkét félnek sokat kell tennie, és a boldogság inkább kegyelmi állapot. Az első lépés, hogy a férfi megértse és elfogadja a nőt, a nő pedig a férfit – a féltékenység, a csalódás és a megbocsátás is része az útnak.',
    'A Mérleg a találkozás, a partnerség jegye.'],
  ['2026-11', 'Holle anyó', 'Grimm-mese', '„Hol jársz itt, ahol a madár se jár?” – Konfliktusok és bonyodalmak',
    'A lány beleejti az orsót a kútba, és utána kell ugrania. A könyv esetében a mese a saját életünkről való döntés képességéről szólt: miért nem találjuk a belső szabadságot, és ha megtaláltuk, miért nem tudunk élni vele. A tét, hogy milyen minőségben jövünk fel a kútból.',
    'November az alászállás, a mélybe merülés és az újjászületés előkészítése.'],
  ['2026-11', 'Világszép Vaszilisza (Baba Jaga)', 'Orosz népmese', 'Találkozás az Ősasszonnyal, Baba Jagával – Avagy hogyan lett Hófehérkéből Világszép Vaszilisza (esettanulmány)',
    'Az esettanulmány egy súlyosan levert, mások elvárásainak megfelelni akaró fiatal nő útját mutatja be a Hófehérkétől Vaszilisza meséjéig. A sötét erdei Ősasszonnyal, Baba Jagával való találkozás a belső női erő és ösztöntudás visszaszerzésének képe.',
    'A Skorpió hava a sötétség, az árnyék és az átalakulás ideje.'],
  ['2026-11', 'A próbatételek', 'A mesei út szakasza', '„Egy életem, egy halálom, megpróbálom” – A próbatételek',
    'A hősnek próbákat kell kiállnia; a meseterápiában a próbák a saját elakadásaink és félelmeink megnevezését, vállalását jelentik.',
    'November a nehéz próbák, a veszteségek feldolgozásának hónapja.'],
  ['2026-12', 'A csillagszemű juhász', 'Magyar népmese', 'A tiszta tudat meséje – A perfekcionista üzletember útja A csillagszemű juhászig (esettanulmány)',
    'Egy mindent kontrollálni akaró, szorongó, kimerült ember terápiájában a rosszul működő, mindenkit „egészségére” kényszerítő király és a félelem nélküli, tiszta tekintetű juhász állt szemben egymással. A mese a tiszta tudatról, a belső szabadságról és a bátor szembenézésről szól.',
    'Decemberben a belső fény születése: a csillag a szemben.'],
  ['2026-12', 'Találkozás a segítővel', 'A mesei út szakasza', '„Kívánj bármit, teljesítem!” – Találkozás a segítővel',
    'Nincs varázsmese, amelyben a hős segítő nélkül boldogulna. A könyv szerint a segítő végső soron bennünk van: a mese segítő alakját a saját belső segítőnkkel kell összekapcsolni – és a segítővel való találkozás mindig megelőzi a harcot.',
    'Advent a várakozásé, a belső segítő és a fény megérkezéséé.'],
  ['2026-12', 'A csoda', 'A mesei út szakasza', '„Mindennel, ami él, én beszélni tudjak!” – Látni a lehetségest – Élni a csodával',
    'A kérdés nem az, hogy hiszünk-e a csodában, hanem az, hogy élünk-e vele: lehetségesnek tartjuk-e. A mesék csodái a könyv szerint ugyanúgy működnek, mint az élet csodái.',
    'Karácsony a csoda és a születés ünnepe.'],
  ['2027-01', 'Megküzdés az ellenféllel', 'A mesei út szakasza', '„Hogyan küzdjünk? Karddal-é vagy birokkal?” – Megküzdés az ellenféllel',
    'A legnehezebb pillanat, amikor megnevezzük a mesebeli ellenfelünket, és eldöntjük, megküzdünk-e vele. Ellenfél lehet a hiány, a veszélyes energia, a mértékvesztettség vagy a kapcsolódási nehézség; a mesék nem az elfojtást, hanem a nyílt szembenézést ajánlják.',
    'A Bak hava a rend, a fegyelem és a szembenézés ideje.'],
  ['2027-02', 'Az átkelés és az újjászületés', 'A mesei út szakasza', '„Hétszerte szebb lett, mint volt annak előtte” – Az átkelés és az újjászületés',
    'A határátlépés a legnehezebb feladat: a régi bőr levetése és az új felvétele. A könyv táblázata szerint a „régi bőr” a túlélés, a láthatatlanság, az önleértékelés; az „új bőr” az élet öröme, a láthatóság, a saját helyünk vállalása a világban.',
    'Február a tél és a tavasz határa, a régi rend és az új rend küzdelme.'],
  ['2027-04', 'Családok a mesékben', 'Népmesék', '„Bárcsak lenne egy gyermekünk!” – Családok a mesékben – Mesék a családokban',
    'A mesék a lakodalom után is folytatódnak: szólnak a gyermekvárásról, a szülői felelősségről, a mostohaságról. A mese végén alapított új család azt jelenti, hogy a hősnek mások javára kell fordítania mindazt, amit útja során megszerzett.',
    'A tavasz a termékenység, a születés és a növekedés évszaka.'],
  ['2027-06', 'A kis hableány', 'H. C. Andersen', 'A nő, aki odaadta mindenét – H. C. Andersen: A kis hableány (esettanulmány)',
    'A könyv két nézőpontot ütköztet: a meg nem értett, mindent feláldozó hableányt, és a vágyaihoz mereven ragaszkodó, áldozatszerepben élő hősnőt. A megoldás a tengeri boszorkány átalakító erejében és abban rejlik, hogy a hableány eldobja a kést: képes elengedni és újrakezdeni – levegőlánnyá válik.',
    'A nyár a kinyílás, a szerelem és az elengedés évszaka.'],
]

export const MESE_COLLECTION = T.map(([month, title, creator, chapter, summary, why], i) => ({
  id: `kkm-mese-${String(i).padStart(2, '0')}`,
  builtin: true, suggested: true, month, type: 'prose', title, creator, when: '',
  text: `${summary}\n\nMiért ebben a hónapban (javaslat): ${why}\n\nForrás: ${BOLDIZSAR}, „${chapter}” fejezet.`,
  link: '', image: '', createdAt: 0,
}))
