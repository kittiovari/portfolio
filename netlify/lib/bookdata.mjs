// Life Vision Pre-Intermediate – a mappás (iskolai) chatből érkezett adatok, szerveroldalon (nem kerül a nyilvános kódba).
// toc: a leckék (a Student's Book tartalomjegyzéke) · words: unitonkénti szólista (a magyar jelentést Claude írta – tanári ellenőrzés javasolt)
// notes: felkészülési jegyzetek leckénként (t: pron / text / name / culture, ipa, en, hu) – Teacher's Guide + a Student's Book szövegei
// words[].d: angol definíció (ha a szólistában már van „English definition” oszlop)
// IRREGULAR: a Student's Book rendhagyóige-listája (p.148)
// grammar: helyes / hibás mondatpárok (Correct me, Sentence auction, mini tesztek) · x: booster / real (Real English)
// jeopardy: 5 kategória × 100/200/300 · topics: beszédtémák. Az 1–8. unit; a 0. unit az Introduction (0.1–0.4). 9. unit nincs.
export const BOOK_DATA = {
"0": {
"title": "Introduction",
"toc": [
{
"code": "0.1",
"skill": "Grammar & vocabulary",
"title": "Appearances",
"focus": "Grammar: Present simple and present continuous; Vocabulary: Words and phrases about appearance, clothes and fashion"
},
{
"code": "0.2",
"skill": "Grammar & vocabulary",
"title": "Art and culture",
"focus": "Grammar: Present perfect; Vocabulary: Words and phrases about different media"
},
{
"code": "0.3",
"skill": "Grammar & vocabulary",
"title": "Cities and the countryside",
"focus": "Grammar: Articles; Vocabulary: Words about the city and the countryside"
},
{
"code": "0.4",
"skill": "Grammar & vocabulary",
"title": "High streets",
"focus": "Grammar: there was / there were; Vocabulary: Words and phrases about shopping"
}
],
"words": [
{
"w": "weird",
"hu": "furcsa, fura",
"l": "0.1",
"c": "adj",
"d": "very strange or unusual"
},
{
"w": "formal",
"hu": "elegáns, hivatalos",
"l": "0.1",
"c": "adj",
"d": "smart and right for an important or official occasion"
},
{
"w": "baggy",
"hu": "bő (ruha)",
"l": "0.1",
"c": "adj",
"d": "big and loose, not tight on your body"
},
{
"w": "cardigan",
"hu": "kardigán",
"l": "0.1",
"c": "noun",
"d": "a knitted jumper that opens at the front, with buttons"
},
{
"w": "scarf",
"hu": "sál",
"l": "0.1",
"c": "noun",
"d": "a long piece of material you wear around your neck"
},
{
"w": "stripes",
"hu": "csíkok",
"l": "0.1",
"c": "noun",
"d": "long thin lines of colour"
},
{
"w": "spots",
"hu": "pöttyök",
"l": "0.1",
"c": "noun",
"d": "small round marks of colour"
},
{
"w": "pale",
"hu": "halvány",
"l": "0.1",
"c": "adj",
"d": "light in colour, not bright"
},
{
"w": "comfortable",
"hu": "kényelmes",
"l": "0.1",
"c": "adj",
"d": "nice to wear or sit in; it makes you feel relaxed"
},
{
"w": "beard",
"hu": "szakáll",
"l": "0.1",
"c": "noun",
"d": "hair on a man's chin and cheeks"
},
{
"w": "curly",
"hu": "göndör",
"l": "0.1",
"c": "adj",
"d": "(of hair) with lots of curls"
},
{
"w": "straight",
"hu": "egyenes (haj)",
"l": "0.1",
"c": "adj",
"d": "(of hair) without curls or waves"
},
{
"w": "slim",
"hu": "karcsú",
"l": "0.1",
"c": "adj",
"d": "thin in an attractive way"
},
{
"w": "lovely smile",
"hu": "kedves mosoly",
"l": "0.1",
"c": "phrase",
"d": "a nice, friendly smile"
},
{
"w": "perform",
"hu": "fellép, előad",
"l": "0.2",
"c": "verb",
"d": "to act, sing or play music for an audience"
},
{
"w": "author",
"hu": "szerző, író",
"l": "0.2",
"c": "noun",
"d": "a person who writes books"
},
{
"w": "musician",
"hu": "zenész",
"l": "0.2",
"c": "noun",
"d": "a person who plays music, often as a job"
},
{
"w": "celebrity",
"hu": "híresség",
"l": "0.2",
"c": "noun",
"d": "a famous person, for example on TV or in films"
},
{
"w": "novel",
"hu": "regény",
"l": "0.2",
"c": "noun",
"d": "a long story in a book"
},
{
"w": "fiction",
"hu": "szépirodalom, kitalált történet",
"l": "0.2",
"c": "noun",
"d": "stories about people and events that are not real"
},
{
"w": "street art",
"hu": "utcai művészet",
"l": "0.2",
"c": "noun",
"d": "paintings and pictures on walls in public places"
},
{
"w": "documentary",
"hu": "dokumentumfilm",
"l": "0.2",
"c": "noun",
"d": "a film or TV programme with facts about real life"
},
{
"w": "series",
"hu": "sorozat",
"l": "0.2",
"c": "noun",
"d": "a set of TV programmes about the same people or topic"
},
{
"w": "art gallery",
"hu": "képtár, galéria",
"l": "0.2",
"c": "noun",
"d": "a building where you can look at paintings"
},
{
"w": "live concert",
"hu": "élő koncert",
"l": "0.2",
"c": "noun",
"d": "music that people play in front of an audience"
},
{
"w": "painting",
"hu": "festmény",
"l": "0.2",
"c": "noun",
"d": "a picture made with paint"
},
{
"w": "drama",
"hu": "dráma",
"l": "0.2",
"c": "noun",
"d": "a serious play, film or TV programme"
},
{
"w": "street theatre",
"hu": "utcaszínház",
"l": "0.2",
"c": "noun",
"d": "plays performed outside in the street"
},
{
"w": "apartment building",
"hu": "társasház",
"l": "0.3",
"c": "noun",
"d": "a big building with many flats"
},
{
"w": "office block",
"hu": "irodaház",
"l": "0.3",
"c": "noun",
"d": "a big building with many offices"
},
{
"w": "island",
"hu": "sziget",
"l": "0.3",
"c": "noun",
"d": "a piece of land with water all around it"
},
{
"w": "bridge",
"hu": "híd",
"l": "0.3",
"c": "noun",
"d": "something built over a river or road so you can cross it"
},
{
"w": "railway",
"hu": "vasút",
"l": "0.3",
"c": "noun",
"d": "the track that trains travel on"
},
{
"w": "rubbish",
"hu": "szemét",
"l": "0.3",
"c": "noun",
"d": "things you throw away because you don't want them"
},
{
"w": "rainforest",
"hu": "esőerdő",
"l": "0.3",
"c": "noun",
"d": "a thick forest in a hot place where it rains a lot"
},
{
"w": "village",
"hu": "falu",
"l": "0.3",
"c": "noun",
"d": "a very small town in the countryside"
},
{
"w": "factory",
"hu": "gyár",
"l": "0.3",
"c": "noun",
"d": "a building where things are made by machines"
},
{
"w": "baker's",
"hu": "pékség",
"l": "0.4",
"c": "noun",
"d": "a shop that sells bread and cakes"
},
{
"w": "butcher's",
"hu": "hentes(üzlet)",
"l": "0.4",
"c": "noun",
"d": "a shop that sells meat"
},
{
"w": "department store",
"hu": "áruház",
"l": "0.4",
"c": "noun",
"d": "a very big shop that sells many different things"
},
{
"w": "shopping centre",
"hu": "bevásárlóközpont",
"l": "0.4",
"c": "noun",
"d": "a big building with lots of shops inside"
},
{
"w": "cash",
"hu": "készpénz",
"l": "0.4",
"c": "noun",
"d": "money in coins and notes"
},
{
"w": "customer",
"hu": "vásárló, ügyfél",
"l": "0.4",
"c": "noun",
"d": "a person who buys something from a shop"
},
{
"w": "item",
"hu": "tétel, áru",
"l": "0.4",
"c": "noun",
"d": "one thing, for example on a list or in a shop"
},
{
"w": "shop window",
"hu": "kirakat",
"l": "0.4",
"c": "noun",
"d": "the glass front of a shop where you can see products"
},
{
"w": "coin",
"hu": "pénzérme",
"l": "0.4",
"c": "noun",
"d": "a small round piece of metal money"
},
{
"w": "receipt",
"hu": "blokk, nyugta",
"l": "0.4",
"c": "noun",
"d": "a piece of paper that shows you have paid"
},
{
"w": "payment",
"hu": "fizetés, befizetés",
"l": "0.4",
"c": "noun",
"d": "an amount of money that you pay"
},
{
"w": "sale",
"hu": "leárazás",
"l": "0.4",
"c": "noun",
"d": "a time when shops sell things cheaper"
},
{
"w": "online shopping",
"hu": "online vásárlás",
"l": "0.4",
"c": "noun",
"d": "buying things on the internet"
},
{
"w": "town centre",
"hu": "városközpont",
"l": "0.4",
"c": "noun",
"d": "the main shopping area of a town"
}
],
"jeopardy": [],
"topics": [],
"grammar": [],
"notes": [
{
"l": "0.1",
"t": "text",
"w": "wavy hair",
"en": "hair that is not straight but has gentle curves",
"hu": "hullámos haj"
},
{
"l": "0.1",
"t": "text",
"w": "hankie (handkerchief)",
"en": "a small piece of cloth for your nose",
"hu": "zsebkendő"
},
{
"l": "0.1",
"t": "name",
"w": "Rundle Street, Fringe (Adelaide)",
"en": "the main street of the Adelaide Fringe festival in Australia, with street theatre and street art",
"hu": "Adelaide-i fesztivál főutcája"
},
{
"l": "0.1",
"t": "name",
"w": "Ophelia (Millais)",
"en": "a famous painting (1851–52) by the British artist John Everett Millais",
"hu": "Millais híres festménye"
},
{
"l": "0.2",
"t": "idiom",
"w": "culture vulture",
"en": "a person who loves art, theatre, museums and books",
"hu": "kultúrafaló, kultúrarajongó"
},
{
"l": "0.2",
"t": "name",
"w": "Pérez Galdós",
"en": "a famous 19th-century Spanish novelist",
"hu": "spanyol regényíró"
},
{
"l": "0.3",
"t": "name",
"w": "Afroz Shah, Versova Beach",
"en": "an Indian lawyer who started the world's biggest beach clean-up on Versova Beach, Mumbai (2015)",
"hu": "indiai ügyvéd, strandtakarítás Mumbaiban"
},
{
"l": "0.3",
"t": "name",
"w": "Tijuca National Park, Ipanema, Ilha do Governador",
"en": "a city forest, a famous beach and an island (with the airport) in Rio de Janeiro",
"hu": "Rio de Janeiró-i városerdő, strand, sziget"
},
{
"l": "0.4",
"t": "pron",
"w": "queue",
"en": "a line of people waiting",
"hu": "sor (várakozók)",
"ipa": "/kjuː/"
},
{
"l": "0.4",
"t": "pron",
"w": "receipt",
"en": "a piece of paper that shows you have paid",
"hu": "blokk, nyugta",
"ipa": "/rɪˈsiːt/"
},
{
"l": "0.4",
"t": "name",
"w": "Crickhowell",
"en": "a small town in Wales that won a prize for its high street",
"hu": "walesi kisváros"
}
]
},
"1": {
"title": "Going places",
"toc": [
{
"code": "1.1",
"skill": "Vocabulary",
"title": "A day out",
"focus": "Vocabulary: Words and phrases for a day out"
},
{
"code": "1.2",
"skill": "Grammar",
"title": "Past simple",
"focus": "Grammar: Past simple: affirmative and negative; pronunciation: pronouncing regular past simple forms"
},
{
"code": "1.3",
"skill": "Reading",
"title": "Holidays: past and present",
"focus": "Vocabulary: Matching words from the text to definitions; Strategy: Finding specific information"
},
{
"code": "1.4",
"skill": "Global skills",
"title": "Managing your time",
"focus": "Vocabulary: Words and phrases about itineraries"
},
{
"code": "1.5",
"skill": "Vocabulary",
"title": "Getting from A to B",
"focus": "Vocabulary: Words and phrases about different forms of transport"
},
{
"code": "1.6",
"skill": "Grammar",
"title": "Past simple subject and object questions",
"focus": "Grammar: Past simple questions; subject and object questions"
},
{
"code": "1.7",
"skill": "Listening",
"title": "The Greatest Adventure in the World",
"focus": "Grammar: Past simple questions; Strategy: Listening for gist"
},
{
"code": "1.8",
"skill": "Speaking",
"title": "Talking about your weekend",
"focus": "Strategy: Maintaining a conversation"
},
{
"code": "1.9",
"skill": "Writing",
"title": "A description of an attraction",
"focus": "Strategy: Using adjectives to make your writing interesting"
},
{
"code": "1.10",
"skill": "Review",
"title": "Unit 1 Review",
"focus": "Unit 1 grammar and vocabulary revision"
},
{
"code": "1.11",
"skill": "Exam skills",
"title": "Unit 1 Exam skills",
"focus": "Exam strategies: Reading: looking for helpful words before and after missing sentence gaps"
},
{
"code": "1.V360",
"skill": "Vision 360°",
"title": "Vision 360° – Unit 1",
"focus": "star: A tour guide talking about the Uros islands circle: A video about tourism and craft items on the Uros islands heart: An accommodation review diamond: An online article about responsible tourism"
},
{
"code": "1.C",
"skill": "Culture",
"title": "London with a difference",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "explore",
"hu": "felfedez, bejár",
"l": "1.1",
"c": "verb",
"d": "to travel around a place to learn about it"
},
{
"w": "go canoeing",
"hu": "kenuzni megy",
"l": "1.1",
"c": "phrase",
"d": "to travel on a river or lake in a small boat with a paddle"
},
{
"w": "go cycling",
"hu": "biciklizni megy",
"l": "1.1",
"c": "phrase",
"d": "to ride a bike for fun or sport"
},
{
"w": "look round",
"hu": "körülnéz, megtekint",
"l": "1.1",
"c": "phrasal verb",
"d": "to walk around a place and look at things"
},
{
"w": "go on a guided tour",
"hu": "idegenvezetéses túrán vesz részt",
"l": "1.1",
"c": "phrase",
"d": "to visit a place with a person who tells you about it"
},
{
"w": "cave",
"hu": "barlang",
"l": "1.1",
"c": "noun",
"d": "a large hole in the side of a hill or under the ground"
},
{
"w": "wildlife",
"hu": "vadvilág, élővilág",
"l": "1.1",
"c": "noun",
"d": "animals and plants that live in nature"
},
{
"w": "ruins",
"hu": "romok",
"l": "1.1",
"c": "noun",
"d": "what is left of old, broken buildings"
},
{
"w": "equipment",
"hu": "felszerelés",
"l": "1.1",
"c": "noun",
"d": "the things you need for an activity"
},
{
"w": "suncream",
"hu": "naptej",
"l": "1.1",
"c": "noun",
"d": "cream that protects your skin from the sun"
},
{
"w": "peaceful",
"hu": "békés, nyugodt",
"l": "1.1",
"c": "adj",
"d": "quiet and calm"
},
{
"w": "spectacular",
"hu": "látványos",
"l": "1.1",
"c": "adj",
"d": "very impressive and exciting to see"
},
{
"w": "attraction",
"hu": "látványosság",
"l": "1.1",
"c": "noun",
"d": "an interesting place that people visit"
},
{
"w": "exhibition",
"hu": "kiállítás",
"l": "1.1",
"c": "noun",
"d": "a show of art or objects in a museum or gallery"
},
{
"w": "audio guide",
"hu": "audio idegenvezetés",
"l": "1.1",
"c": "noun",
"d": "a device you listen to that gives information in a museum"
},
{
"w": "countryside",
"hu": "vidék, természet",
"l": "1.1",
"c": "noun",
"d": "land outside towns and cities, with fields and forests"
},
{
"w": "hike",
"hu": "túra; túrázik",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a long walk in the countryside"
},
{
"w": "seaside resort",
"hu": "tengerparti üdülőhely",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a town by the sea where people go on holiday"
},
{
"w": "amusement park",
"hu": "vidámpark",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a big park with rides and games"
},
{
"w": "backpacking",
"hu": "hátizsákos utazás",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "travelling cheaply with your things in a bag on your back"
},
{
"w": "road trip",
"hu": "autós körutazás",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a long journey by car for fun"
},
{
"w": "national park",
"hu": "nemzeti park",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a large area of nature protected by the government"
},
{
"w": "active",
"hu": "aktív",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "always busy doing things"
},
{
"w": "amazing",
"hu": "elképesztő, csodás",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very surprising and good"
},
{
"w": "awful",
"hu": "borzasztó",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very bad"
},
{
"w": "brilliant",
"hu": "nagyszerű",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "extremely good"
},
{
"w": "incredible",
"hu": "hihetetlen",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very surprising, hard to believe"
},
{
"w": "wonderful",
"hu": "csodálatos",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very good, beautiful"
},
{
"w": "go climbing",
"hu": "mászni megy",
"l": "1.1",
"c": "phrase",
"x": "booster",
"d": "to climb rocks or mountains as a sport"
},
{
"w": "Oh no!",
"hu": "Jaj, ne!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "something you say when something bad happens"
},
{
"w": "Look out!",
"hu": "Vigyázz!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "be careful – there's danger!"
},
{
"w": "At last!",
"hu": "Végre!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when something you waited for finally happens"
},
{
"w": "Don't be silly!",
"hu": "Ne butáskodj!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when someone says something that isn't sensible"
},
{
"w": "That sounds fun!",
"hu": "Jól hangzik!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when an idea seems enjoyable"
},
{
"w": "That's a shame.",
"hu": "Kár.",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when you are sorry about something"
},
{
"w": "That's really funny!",
"hu": "Ez nagyon vicces!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when something makes you laugh"
},
{
"w": "What a gorgeous day!",
"hu": "Milyen gyönyörű nap!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when the weather is beautiful"
},
{
"w": "border",
"hu": "határ",
"l": "1.3",
"c": "noun",
"d": "the line between two countries"
},
{
"w": "afford",
"hu": "megengedheti magának (anyagilag)",
"l": "1.3",
"c": "verb",
"d": "to have enough money to pay for something"
},
{
"w": "leisure time",
"hu": "szabadidő",
"l": "1.3",
"c": "noun",
"d": "free time when you are not working or studying"
},
{
"w": "abroad",
"hu": "külföldön, külföldre",
"l": "1.3",
"c": "adv",
"d": "in or to another country"
},
{
"w": "destination",
"hu": "úti cél",
"l": "1.3",
"c": "noun",
"d": "the place where you are going"
},
{
"w": "escape",
"hu": "elmenekül, kiszakad",
"l": "1.3",
"c": "verb",
"d": "to get away from a place or situation"
},
{
"w": "make a reservation",
"hu": "foglal (asztalt, jegyet)",
"l": "1.4",
"c": "phrase",
"d": "to book a table, room or ticket before you go"
},
{
"w": "depart",
"hu": "indul (jármű)",
"l": "1.4",
"c": "verb",
"d": "to leave, especially on a journey"
},
{
"w": "in advance",
"hu": "előre",
"l": "1.4",
"c": "phrase",
"d": "before the time something happens"
},
{
"w": "cruise",
"hu": "sétahajózás, hajóút",
"l": "1.4",
"c": "noun",
"d": "a holiday on a big ship"
},
{
"w": "platform",
"hu": "vágány, peron",
"l": "1.4",
"c": "noun",
"d": "the place at a station where you get on the train"
},
{
"w": "arrival",
"hu": "érkezés",
"l": "1.4",
"c": "noun",
"d": "the moment when you get to a place"
},
{
"w": "departures",
"hu": "indulási csarnok, indulás",
"l": "1.5",
"c": "noun",
"d": "the part of an airport where you go before your flight leaves"
},
{
"w": "delayed",
"hu": "késik, késést szenvedett",
"l": "1.5",
"c": "adj",
"d": "late; happening later than planned"
},
{
"w": "ferry",
"hu": "komp",
"l": "1.5",
"c": "noun",
"d": "a boat that carries people and cars across water"
},
{
"w": "catch (a train)",
"hu": "eléri (a vonatot)",
"l": "1.5",
"c": "verb",
"d": "to get on a train before it leaves"
},
{
"w": "miss (a train)",
"hu": "lekési (a vonatot)",
"l": "1.5",
"c": "verb",
"d": "to arrive too late to get on a train"
},
{
"w": "passenger",
"hu": "utas",
"l": "1.5",
"c": "noun",
"d": "a person who travels in a car, bus, train or plane but does not drive it"
},
{
"w": "long queue",
"hu": "hosszú sor",
"l": "1.5",
"c": "noun",
"d": "a long line of people waiting"
},
{
"w": "port",
"hu": "kikötő",
"l": "1.5",
"c": "noun",
"d": "a town or place where ships stop"
},
{
"w": "cross",
"hu": "átkel",
"l": "1.5",
"c": "verb",
"d": "to go from one side of something to the other"
},
{
"w": "luggage",
"hu": "poggyász, csomag",
"l": "1.5",
"c": "noun",
"d": "the bags and suitcases you take on a journey"
},
{
"w": "boot",
"hu": "csomagtartó",
"l": "1.5",
"c": "noun",
"d": "the space at the back of a car for bags"
},
{
"w": "reach",
"hu": "eljut, elér (helyre)",
"l": "1.5",
"c": "verb",
"d": "to arrive at a place"
},
{
"w": "convenient",
"hu": "kényelmes, alkalmas",
"l": "1.5",
"c": "adj",
"d": "easy, quick and useful for you"
},
{
"w": "board",
"hu": "felszáll (járműre)",
"l": "1.5",
"c": "verb",
"d": "to get on a plane, ship or train"
},
{
"w": "check in",
"hu": "bejelentkezik, becsekkol",
"l": "1.5",
"c": "phrasal verb",
"d": "to show your ticket and give your bags at the airport"
},
{
"w": "security",
"hu": "biztonsági ellenőrzés",
"l": "1.5",
"c": "noun",
"d": "the place at the airport where they check you and your bags"
},
{
"w": "gate",
"hu": "kapu (reptéren)",
"l": "1.5",
"c": "noun",
"d": "the place at the airport where you get on your plane"
},
{
"w": "tunnel",
"hu": "alagút",
"l": "1.5",
"c": "noun",
"d": "a long passage under the ground or through a mountain"
},
{
"w": "one-way ticket",
"hu": "egyirányú jegy",
"l": "1.5",
"c": "noun",
"x": "booster",
"d": "a ticket that only takes you to your destination"
},
{
"w": "return ticket",
"hu": "retúrjegy",
"l": "1.5",
"c": "noun",
"x": "booster",
"d": "a ticket to a place and back again"
},
{
"w": "non-stop flight",
"hu": "közvetlen járat",
"l": "1.5",
"c": "noun",
"x": "booster",
"d": "a flight that goes directly without stopping"
},
{
"w": "book a ticket",
"hu": "jegyet foglal",
"l": "1.5",
"c": "collocation",
"x": "booster",
"d": "to arrange to have a ticket before you travel"
},
{
"w": "commute",
"hu": "ingázik",
"l": "1.5",
"c": "verb",
"x": "booster",
"d": "to travel from home to work or school and back every day"
}
],
"jeopardy": [
{
"cat": "Past simple",
"pts": 100,
"q": "What is the past simple of \"go\"?",
"a": "went"
},
{
"cat": "Past simple",
"pts": 200,
"q": "Make it negative: \"We saw the castle.\"",
"a": "We didn't see the castle."
},
{
"cat": "Past simple",
"pts": 300,
"q": "How many syllables does \"wanted\" have, and why?",
"a": "Two – the verb ends in /t/, so -ed is an extra syllable."
},
{
"cat": "Questions",
"pts": 100,
"q": "Make a question: \"She visited Edinburgh.\" (Where…?)",
"a": "Where did she visit?"
},
{
"cat": "Questions",
"pts": 200,
"q": "Subject or object question? \"Who called you?\"",
"a": "Subject question (no did)."
},
{
"cat": "Questions",
"pts": 300,
"q": "Ask about the subject: \"Tom broke the window.\" (Who…?)",
"a": "Who broke the window?"
},
{
"cat": "A day out",
"pts": 100,
"q": "What do you put on your skin when it's sunny?",
"a": "suncream"
},
{
"cat": "A day out",
"pts": 200,
"q": "What do we call old, broken buildings from the past?",
"a": "ruins"
},
{
"cat": "A day out",
"pts": 300,
"q": "Name 3 things you can do or see on a day out in the countryside.",
"a": "e.g. explore, go cycling, go canoeing, see wildlife, visit a cave"
},
{
"cat": "Transport",
"pts": 100,
"q": "Where do you wait for your train at the station?",
"a": "on the platform"
},
{
"cat": "Transport",
"pts": 200,
"q": "The opposite of \"catch a train\".",
"a": "miss a train"
},
{
"cat": "Transport",
"pts": 300,
"q": "What is the \"boot\" of a car?",
"a": "the space at the back for luggage"
},
{
"cat": "Use it!",
"pts": 100,
"q": "Your friend says \"I failed my test.\" React with sympathy.",
"a": "Oh no! / That's a shame! / Poor you!"
},
{
"cat": "Use it!",
"pts": 200,
"q": "Ask a follow-up question to keep the conversation going: \"I went to London.\"",
"a": "e.g. Really? What did you do there? Who did you go with?"
},
{
"cat": "Use it!",
"pts": 300,
"q": "Name 3 adjectives that make a description of an attraction more interesting.",
"a": "e.g. spectacular, peaceful, ancient, breathtaking"
}
],
"topics": [
"The best day out you have ever had",
"A place in Hungary every tourist should visit",
"Train, bus, car or bike: your favourite way to travel",
"Your perfect school trip",
"A travel disaster (real or invented)",
"Would you rather visit a big city or the countryside?",
"What did you do last weekend?",
"A famous place you'd like to see one day",
"Holidays in the past vs holidays today",
"The most boring journey you have ever made"
],
"grammar": [
{
"l": "1.2",
"pt": "Past simple negative",
"ok": "Anna's parents weren't at home.",
"bad": "Anna's parents didn't be at home."
},
{
"l": "1.2",
"pt": "Past simple negative",
"ok": "Anna wasn't scared. She was worried.",
"bad": "Anna didn't was scared. She was worried."
},
{
"l": "1.2",
"pt": "Past simple negative",
"ok": "Anna didn't read about the monkey online.",
"bad": "Anna didn't readed about the monkey online."
},
{
"l": "1.2",
"pt": "Past simple negative",
"ok": "Anna didn't phone her parents. She phoned the zoo.",
"bad": "Anna didn't phoned her parents. She phoned the zoo."
},
{
"l": "1.2",
"pt": "Past simple negative",
"ok": "They didn't run out of the house.",
"bad": "They didn't ran out of the house."
},
{
"l": "1.2",
"pt": "Past simple irregular",
"ok": "She brought a cake and gave it to me.",
"bad": "She bringed a cake and gived it to me."
},
{
"l": "1.2",
"pt": "Past simple irregular",
"ok": "We ate lunch and spoke to the guide.",
"bad": "We eated lunch and speaked to the guide."
},
{
"l": "1.6",
"pt": "Past simple questions",
"ok": "Was Geeta ill yesterday?",
"bad": "Did Geeta be ill yesterday?"
},
{
"l": "1.6",
"pt": "Past simple questions",
"ok": "Could you ski when you were ten?",
"bad": "Did you could ski when you were ten?"
},
{
"l": "1.6",
"pt": "Past simple questions",
"ok": "Where did you go last Saturday?",
"bad": "Where you went last Saturday?"
},
{
"l": "1.6",
"pt": "Past simple questions",
"ok": "When did you do your homework?",
"bad": "When did you did your homework?"
},
{
"l": "1.6",
"pt": "Subject questions",
"ok": "Who got a good mark for her history test?",
"bad": "Who did get a good mark for her history test?"
},
{
"l": "1.6",
"pt": "Object questions",
"ok": "Who did you see at the park on Friday?",
"bad": "Who you saw at the park on Friday?"
},
{
"l": "1.6",
"pt": "Subject questions",
"ok": "Who was at football practice last Wednesday?",
"bad": "Who did be at football practice last Wednesday?"
},
{
"l": "1.6",
"pt": "Past simple questions",
"ok": "How was your weekend?",
"bad": "How did your weekend was?"
}
],
"notes": [
{
"l": "1.1",
"t": "pron",
"w": "spectacular",
"en": "very impressive to see",
"hu": "látványos",
"ipa": "/spekˈtækjələ/"
},
{
"l": "1.1",
"t": "text",
"w": "hide",
"en": "to put or keep something where people can't see it",
"hu": "elrejt, elbújik",
"ipa": "/haɪd/"
},
{
"l": "1.1",
"t": "text",
"w": "vlog",
"en": "a video blog",
"hu": "videóblog",
"ipa": "/vlɒɡ/"
},
{
"l": "1.1",
"t": "text",
"w": "peregrine falcon",
"en": "a fast bird of prey",
"hu": "vándorsólyom",
"ipa": "/ˈperɪɡrɪn ˈfɔːlkən/"
},
{
"l": "1.1",
"t": "culture",
"w": "River Wye, Symonds Yat Rock, Goodrich Castle",
"en": "The Wye Valley is on the border of England and Wales; a protected landscape and a film location (Harry Potter). Symonds Yat Rock is famous for birds of prey; Goodrich Castle is a medieval fortress (11th century).",
"hu": "Wye-völgy (Anglia–Wales határán), madárles, középkori vár"
},
{
"l": "1.1",
"t": "culture",
"w": "Sydney",
"en": "The largest city in Australia, on the south-east coast. Sydney Harbour Bridge, the Opera House, Bondi Beach.",
"hu": "Ausztrália legnagyobb városa"
},
{
"l": "1.1",
"t": "text",
"w": "coast",
"en": "the land next to the sea",
"hu": "tengerpart"
},
{
"l": "1.1",
"t": "text",
"w": "gaming",
"en": "playing computer games",
"hu": "videojátékozás"
},
{
"l": "1.1",
"t": "text",
"w": "in person",
"en": "physically there, not online or by phone",
"hu": "személyesen"
},
{
"l": "1.1",
"t": "name",
"w": "Isle of Arran",
"en": "an island off the west coast of Scotland",
"hu": "skót sziget"
},
{
"l": "1.1",
"t": "name",
"w": "Petřín Lookout Tower",
"en": "a tower on a hill in Prague with great views",
"hu": "kilátótorony Prágában"
},
{
"l": "1.2",
"t": "text",
"w": "staycation",
"en": "a holiday that you spend at home or in your home country",
"hu": "itthoni nyaralás"
},
{
"l": "1.2",
"t": "name",
"w": "Wawel Castle",
"en": "a royal castle in Kraków, Poland",
"hu": "krakkói királyi vár"
},
{
"l": "1.2",
"t": "name",
"w": "Croeso i Gymru",
"en": "Welcome to Wales in Welsh",
"hu": "„Isten hozott Walesben” (walesi nyelven)"
},
{
"l": "1.3",
"t": "pron",
"w": "specific",
"en": "connected with one particular thing only",
"hu": "konkrét, meghatározott",
"ipa": "/spəˈsɪfɪk/"
},
{
"l": "1.3",
"t": "culture",
"w": "MoMA, Broadway",
"en": "MoMA = the Museum of Modern Art in New York. Broadway = a street with many theatres.",
"hu": "New York-i modern művészeti múzeum; színházi utca"
},
{
"l": "1.3",
"t": "name",
"w": "Machu Picchu",
"en": "an ancient Inca city in the mountains of Peru",
"hu": "inka romváros, Peru"
},
{
"l": "1.4",
"t": "pron",
"w": "convenient",
"en": "easy and suitable for you",
"hu": "kényelmes, alkalmas",
"ipa": "/kənˈviːniənt/"
},
{
"l": "1.4",
"t": "culture",
"w": "Cardiff, Principality Stadium",
"en": "Cardiff is the capital of Wales; the Principality Stadium is where Wales plays rugby.",
"hu": "Wales fővárosa; rögbistadion"
},
{
"l": "1.4",
"t": "name",
"w": "Eurotunnel, Nausicaá",
"en": "the car train through the Channel Tunnel / a big aquarium in Boulogne, France",
"hu": "autós vonat a csalagúton / tengeri akvárium"
},
{
"l": "1.5",
"t": "name",
"w": "Eurostar, St Pancras Station",
"en": "the train from London (St Pancras) to Paris through the Channel Tunnel",
"hu": "London–Párizs vonat a csalagúton"
},
{
"l": "1.6",
"t": "name",
"w": "Phileas Fogg",
"en": "the hero of Jules Verne's Around the World in 80 Days (1873)",
"hu": "Phileas Fogg (80 nap alatt a Föld körül)",
"ipa": "/ˈfɪliəs fɒɡ/"
},
{
"l": "1.6",
"t": "name",
"w": "Passepartout",
"en": "Phileas Fogg's servant in the novel",
"hu": "Passepartout",
"ipa": "/pæspɑːˈtuː/"
},
{
"l": "1.6",
"t": "name",
"w": "Nellie Bly",
"en": "an American journalist who travelled around the world in 72 days (1889–90)",
"hu": "Nellie Bly, amerikai újságírónő",
"ipa": "/ˈneli blaɪ/"
},
{
"l": "1.6",
"t": "pron",
"w": "journalist",
"en": "a person who writes for newspapers or news websites",
"hu": "újságíró",
"ipa": "/ˈdʒɜːnəlɪst/"
},
{
"l": "1.6",
"t": "culture",
"w": "Bombay / Calcutta",
"en": "Indian city names changed since 1873: Bombay is now Mumbai, Calcutta is now Kolkata.",
"hu": "Bombay = Mumbai, Kalkutta = Kolkata"
},
{
"l": "1.6",
"t": "text",
"w": "reporter / editor",
"en": "a person who reports the news / a person who decides what goes into a newspaper",
"hu": "riporter / szerkesztő"
},
{
"l": "1.6",
"t": "name",
"w": "Elizabeth Bisland",
"en": "a reporter for Cosmopolitan who raced Nellie Bly around the world",
"hu": "Nellie Bly versenytársa"
},
{
"l": "1.7",
"t": "pron",
"w": "sympathy",
"en": "the feeling of being sorry for somebody",
"hu": "együttérzés",
"ipa": "/ˈsɪmpəθi/"
},
{
"l": "1.7",
"t": "name",
"w": "Mongol Rally, Ulan-Ude",
"en": "a car race from London through Europe and Asia; Ulan-Ude is the finish in Russia",
"hu": "autós rali Londonból Ázsiába"
},
{
"l": "1.7",
"t": "name",
"w": "Trastevere",
"en": "an old area of Rome famous for restaurants",
"hu": "római városrész"
},
{
"l": "1.8",
"t": "name",
"w": "Mostar",
"en": "a city in Bosnia and Herzegovina, famous for its old bridge",
"hu": "boszniai város (Öreg híd)"
},
{
"l": "1.9",
"t": "culture",
"w": "Statue of Liberty, Uluru, London Eye",
"en": "Statue of Liberty: a gift from France, made of copper, framework by Gustave Eiffel. Uluru: a large sacred rock in central Australia. London Eye: built for the millennium, opened 9 March 2000.",
"hu": "Szabadság-szobor; Uluru (Ausztrália); London Eye"
},
{
"l": "1.9",
"t": "name",
"w": "Cusco",
"en": "a city in Peru; trains go from there to Machu Picchu",
"hu": "perui város"
},
{
"l": "1.11",
"t": "pron",
"w": "island",
"en": "a piece of land completely surrounded by water",
"hu": "sziget (az s néma!)",
"ipa": "/ˈaɪlənd/"
},
{
"l": "1.V360",
"t": "culture",
"w": "Lake Titicaca, Uros islands",
"en": "The largest lake in South America (Bolivia–Peru), 3,812 m above sea level; the Uros people live on floating islands made of totora reeds and speak Quechua or Aymara.",
"hu": "Titicaca-tó; úszó nádszigetek"
}
]
},
"2": {
"title": "Home sweet home",
"toc": [
{
"code": "2.1",
"skill": "Vocabulary",
"title": "Jobs around the house",
"focus": "Vocabulary: Words and phrases for housework"
},
{
"code": "2.2",
"skill": "Grammar",
"title": "Past continuous",
"focus": "Grammar: Past continuous – affirmative, negative and questions"
},
{
"code": "2.3",
"skill": "Listening",
"title": "A change for the better?",
"focus": "Strategy: Understanding a speaker’s purpose"
},
{
"code": "2.4",
"skill": "Global skills",
"title": "Being a good neighbour",
"focus": "Vocabulary: Adjectives to describe feelings"
},
{
"code": "2.5",
"skill": "Vocabulary",
"title": "Traditional homes",
"focus": "Vocabulary: Words and phrases about traditional homes"
},
{
"code": "2.6",
"skill": "Grammar",
"title": "Past simple vs past continuous",
"focus": "Grammar: Past simple vs past continuous"
},
{
"code": "2.7",
"skill": "Reading",
"title": "Neighbourhood apps",
"focus": "Vocabulary: Phrasal verbs; Strategy: Skim reading for general idea"
},
{
"code": "2.8",
"skill": "Speaking",
"title": "Polite requests",
"focus": "Strategy: Using the correct register"
},
{
"code": "2.9",
"skill": "Writing",
"title": "A short forum post",
"focus": "Strategy: Choosing the right tense; Language focus: Sequencing expressions"
},
{
"code": "2.10",
"skill": "Review",
"title": "Unit 2 Review",
"focus": "Unit 2 grammar and vocabulary revision"
},
{
"code": "2.11",
"skill": "Exam skills",
"title": "Unit 2 Exam skills",
"focus": "Exam strategies: Listening: predicting what kind of word is missing in a gapfill task"
},
{
"code": "2.C",
"skill": "Culture",
"title": "Is it art?",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "load the washing machine",
"hu": "bepakolja a mosógépet",
"l": "2.1",
"c": "collocation",
"d": "to put dirty clothes into the washing machine"
},
{
"w": "dry the dishes",
"hu": "eltörölgeti az edényeket",
"l": "2.1",
"c": "collocation",
"d": "to make clean plates and cups dry with a towel"
},
{
"w": "clear the table",
"hu": "leszedi az asztalt",
"l": "2.1",
"c": "collocation",
"d": "to take plates and food off the table after a meal"
},
{
"w": "sweep the floor",
"hu": "felsöpri a padlót",
"l": "2.1",
"c": "collocation",
"d": "to clean the floor with a brush"
},
{
"w": "dust the shelves",
"hu": "leporolja a polcokat",
"l": "2.1",
"c": "collocation",
"d": "to clean the dust off the shelves"
},
{
"w": "take out the rubbish",
"hu": "kiviszi a szemetet",
"l": "2.1",
"c": "collocation",
"d": "to carry the bin bag outside"
},
{
"w": "fold the clothes",
"hu": "összehajtja a ruhákat",
"l": "2.1",
"c": "collocation",
"d": "to bend clean clothes neatly into a small shape"
},
{
"w": "clean the cooker",
"hu": "kitisztítja a tűzhelyet",
"l": "2.1",
"c": "collocation",
"d": "to clean the machine you cook food on"
},
{
"w": "lay the table",
"hu": "megteríti az asztalt",
"l": "2.1",
"c": "collocation",
"d": "to put plates, knives and forks on the table before a meal"
},
{
"w": "decorate a cake",
"hu": "feldíszít egy tortát",
"l": "2.1",
"c": "collocation",
"d": "to make a cake look nice with cream, fruit or sweets"
},
{
"w": "iron your clothes",
"hu": "kivasalja a ruháit",
"l": "2.1",
"c": "collocation",
"d": "to make clothes smooth with a hot iron"
},
{
"w": "wash the dishes",
"hu": "elmosogat",
"l": "2.1",
"c": "collocation",
"d": "to clean plates and cups with water and soap"
},
{
"w": "water the plants",
"hu": "meglocsolja a növényeket",
"l": "2.1",
"c": "collocation",
"d": "to give plants water"
},
{
"w": "make the bed",
"hu": "beágyaz",
"l": "2.1",
"c": "collocation",
"d": "to put the sheets and covers on the bed neatly"
},
{
"w": "tidy your room",
"hu": "rendet rak a szobájában",
"l": "2.1",
"c": "collocation",
"d": "to put things in the right place in your room"
},
{
"w": "empty the dishwasher",
"hu": "kipakolja a mosogatógépet",
"l": "2.1",
"c": "collocation",
"d": "to take clean dishes out of the dishwasher"
},
{
"w": "do the housework",
"hu": "elvégzi a házimunkát",
"l": "2.1",
"c": "collocation",
"d": "to do jobs like cleaning and washing at home"
},
{
"w": "vacuum cleaner",
"hu": "porszívó",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a machine that cleans floors by sucking up dirt"
},
{
"w": "ironing board",
"hu": "vasalódeszka",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a long narrow table you iron clothes on"
},
{
"w": "broom",
"hu": "seprű",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a brush with a long handle for cleaning floors"
},
{
"w": "washing line",
"hu": "ruhaszárító kötél",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a rope outside where you hang clothes to dry"
},
{
"w": "tumble dryer",
"hu": "szárítógép",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a machine that dries clothes"
},
{
"w": "mop",
"hu": "felmosó",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a tool with a long handle for washing floors"
},
{
"w": "duster",
"hu": "portörlő",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a cloth for removing dust"
},
{
"w": "bucket",
"hu": "vödör",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a round container with a handle for carrying water"
},
{
"w": "Honestly!",
"hu": "Komolyan!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when you are surprised or a little annoyed"
},
{
"w": "I nearly died.",
"hu": "Majdnem meghaltam (pl. a szégyentől).",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when something was very embarrassing or shocking"
},
{
"w": "It's not fair!",
"hu": "Ez nem igazság!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when you think something is unfair"
},
{
"w": "So rude!",
"hu": "Milyen bunkó!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when someone is very impolite"
},
{
"w": "Time for dinner!",
"hu": "Kész a vacsora!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when a meal is ready"
},
{
"w": "worried",
"hu": "aggódó",
"l": "2.4",
"c": "adj",
"d": "feeling that something bad might happen"
},
{
"w": "frightened",
"hu": "megrémült",
"l": "2.4",
"c": "adj",
"d": "afraid, scared"
},
{
"w": "annoyed",
"hu": "bosszús, ingerült",
"l": "2.4",
"c": "adj",
"d": "a little angry"
},
{
"w": "miserable",
"hu": "nyomorult, szerencsétlen (érzés)",
"l": "2.4",
"c": "adj",
"d": "very unhappy"
},
{
"w": "fed up",
"hu": "elege van",
"l": "2.4",
"c": "adj",
"d": "bored and unhappy because something has gone on too long"
},
{
"w": "disappointed",
"hu": "csalódott",
"l": "2.4",
"c": "adj",
"d": "sad because something was not as good as you hoped"
},
{
"w": "embarrassed",
"hu": "zavarban lévő, kínos",
"l": "2.4",
"c": "adj",
"d": "feeling silly or uncomfortable in front of other people"
},
{
"w": "confused",
"hu": "összezavarodott",
"l": "2.4",
"c": "adj",
"d": "not able to understand something"
},
{
"w": "running water",
"hu": "folyóvíz",
"l": "2.5",
"c": "noun",
"d": "water that comes from a tap in a house"
},
{
"w": "frame",
"hu": "váz, keret",
"l": "2.5",
"c": "noun",
"d": "the structure that holds something up, like a tent or a picture"
},
{
"w": "traditional",
"hu": "hagyományos",
"l": "2.5",
"c": "adj",
"d": "done in the same way for a very long time"
},
{
"w": "electricity",
"hu": "áram",
"l": "2.5",
"c": "noun",
"d": "the power used for lights, TVs and computers"
},
{
"w": "rug",
"hu": "szőnyeg (kisebb)",
"l": "2.5",
"c": "noun",
"d": "a small carpet"
},
{
"w": "fresh air",
"hu": "friss levegő",
"l": "2.5",
"c": "noun",
"d": "clean air outside"
},
{
"w": "entrance",
"hu": "bejárat",
"l": "2.5",
"c": "noun",
"d": "the door or way into a building"
},
{
"w": "wood stove",
"hu": "fatüzelésű kályha",
"l": "2.5",
"c": "noun",
"d": "a heater or cooker that burns wood"
},
{
"w": "basic",
"hu": "alapvető, egyszerű",
"l": "2.5",
"c": "adj",
"d": "simple, with only the things that are really necessary"
},
{
"w": "heating",
"hu": "fűtés",
"l": "2.5",
"c": "noun",
"d": "the system that keeps a building warm"
},
{
"w": "luxury",
"hu": "luxus",
"l": "2.5",
"c": "noun",
"d": "something expensive and nice that you don't really need"
},
{
"w": "animal skin",
"hu": "állatbőr",
"l": "2.5",
"c": "noun",
"d": "the skin and fur of an animal, used for clothes or rugs"
},
{
"w": "chimney",
"hu": "kémény",
"l": "2.5",
"c": "noun",
"d": "a pipe on the roof that takes smoke out of a house"
},
{
"w": "wardrobe",
"hu": "ruhásszekrény",
"l": "2.5",
"c": "noun",
"d": "a tall cupboard for clothes"
},
{
"w": "outhouse",
"hu": "kinti budi, melléképület",
"l": "2.5",
"c": "noun",
"d": "a small building outside a house, often with a toilet"
},
{
"w": "tent",
"hu": "sátor",
"l": "2.5",
"c": "noun",
"d": "a shelter made of cloth that you sleep in when camping"
},
{
"w": "terraced house",
"hu": "sorház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house in a row of houses joined together"
},
{
"w": "detached house",
"hu": "családi ház (különálló)",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house that is not joined to another house"
},
{
"w": "semi-detached house",
"hu": "ikerház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house joined to one other house by one wall"
},
{
"w": "new build house",
"hu": "újépítésű ház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house that was built very recently"
},
{
"w": "apartment block",
"hu": "lakóház, panelház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a large building with many flats"
},
{
"w": "basement flat",
"hu": "alagsori lakás",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a flat below the level of the street"
},
{
"w": "hall",
"hu": "előszoba",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the area inside the front door of a house"
},
{
"w": "dining room",
"hu": "ebédlő",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the room where you eat meals"
},
{
"w": "living room",
"hu": "nappali",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the room where you relax and watch TV"
},
{
"w": "balcony",
"hu": "erkély",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a small area outside an upstairs window where you can stand or sit"
},
{
"w": "houseboat",
"hu": "lakóhajó",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a boat that people live on"
},
{
"w": "roof",
"hu": "tető",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the top part of a building"
},
{
"w": "bring together",
"hu": "összehoz",
"l": "2.7",
"c": "phrasal verb",
"d": "to make people meet or do something together"
},
{
"w": "find out",
"hu": "kiderít, megtud",
"l": "2.7",
"c": "phrasal verb",
"d": "to learn information about something"
},
{
"w": "give away",
"hu": "elajándékoz",
"l": "2.7",
"c": "phrasal verb",
"d": "to give something to someone for free"
},
{
"w": "get on (with)",
"hu": "kijön (valakivel)",
"l": "2.7",
"c": "phrasal verb",
"d": "to have a friendly relationship with someone"
},
{
"w": "set up",
"hu": "létrehoz, elindít",
"l": "2.7",
"c": "phrasal verb",
"d": "to start a business, group or organisation"
},
{
"w": "go on",
"hu": "történik, zajlik",
"l": "2.7",
"c": "phrasal verb",
"d": "to happen"
}
],
"jeopardy": [
{
"cat": "Past continuous",
"pts": 100,
"q": "Complete: \"At 8 pm I ___ (watch) TV.\"",
"a": "was watching"
},
{
"cat": "Past continuous",
"pts": 200,
"q": "Make a question: \"They were cooking.\" (What…?)",
"a": "What were they cooking?"
},
{
"cat": "Past continuous",
"pts": 300,
"q": "Correct the mistake: \"Were you sleep when I called?\"",
"a": "Were you sleeping when I called?"
},
{
"cat": "Past simple vs continuous",
"pts": 100,
"q": "Choose: \"I ___ (cut) my finger while I was cooking.\"",
"a": "cut"
},
{
"cat": "Past simple vs continuous",
"pts": 200,
"q": "Which tense for a longer background action?",
"a": "past continuous"
},
{
"cat": "Past simple vs continuous",
"pts": 300,
"q": "Join with \"while\": I was sweeping the floor. / The phone rang.",
"a": "The phone rang while I was sweeping the floor."
},
{
"cat": "Housework",
"pts": 100,
"q": "Complete: ___ the bed.",
"a": "make"
},
{
"cat": "Housework",
"pts": 200,
"q": "Complete: ___ out the rubbish.",
"a": "take"
},
{
"cat": "Housework",
"pts": 300,
"q": "Name 4 jobs you do in the kitchen.",
"a": "e.g. wash/dry the dishes, clear/lay the table, clean the cooker, load the dishwasher"
},
{
"cat": "Feelings & homes",
"pts": 100,
"q": "How do you feel when everyone laughs at your mistake?",
"a": "embarrassed"
},
{
"cat": "Feelings & homes",
"pts": 200,
"q": "What takes the smoke out of a house?",
"a": "a chimney"
},
{
"cat": "Feelings & homes",
"pts": 300,
"q": "Explain \"fed up\" in English.",
"a": "bored and annoyed because something has gone on too long"
},
{
"cat": "Use it!",
"pts": 100,
"q": "Polite or informal? \"Would you mind opening the window?\"",
"a": "polite / formal"
},
{
"cat": "Use it!",
"pts": 200,
"q": "Phrasal verb: give things you don't need to other people.",
"a": "give away"
},
{
"cat": "Use it!",
"pts": 300,
"q": "Name 2 sequencing words for a story.",
"a": "e.g. first, then, after that, finally"
}
],
"topics": [
"Which housework do you hate most – and why?",
"Should teenagers get pocket money for doing housework?",
"Robots that do housework: yes or no?",
"What were you doing at 8 pm yesterday?",
"Describe your dream room",
"A good neighbour vs a bad neighbour",
"Could you live in a yurt or a tent for a month?",
"An embarrassing moment (only if you want to share!)",
"What makes you fed up?",
"An app that would make your neighbourhood better"
],
"grammar": [
{
"l": "2.2",
"pt": "Past continuous",
"ok": "What were you doing yesterday at around 6 p.m.?",
"bad": "What did you doing yesterday at around 6 p.m.?"
},
{
"l": "2.2",
"pt": "Past continuous",
"ok": "We were watching TV all day.",
"bad": "We was watching TV all day."
},
{
"l": "2.2",
"pt": "Past continuous",
"ok": "I wasn't lying in bed all morning.",
"bad": "I wasn't lie in bed all morning."
},
{
"l": "2.2",
"pt": "Past continuous",
"ok": "Was it snowing when you went for a walk?",
"bad": "Was it snow when you went for a walk?"
},
{
"l": "2.2",
"pt": "Past continuous",
"ok": "What projects were they working on yesterday?",
"bad": "What projects they were working on yesterday?"
},
{
"l": "2.2",
"pt": "Past continuous",
"ok": "Were they playing football in the park?",
"bad": "Did they playing football in the park?"
},
{
"l": "2.2",
"pt": "Past continuous",
"ok": "We weren't walking in the street when it started raining.",
"bad": "We didn't walking in the street when it started raining."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "It was raining when we were walking home.",
"bad": "It was raining when we walk home."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "I was studying when my friend got home.",
"bad": "I was study when my friend got home."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "I was reading when I saw the news.",
"bad": "I was reading when I seen the news."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "I was cooking when I heard a strange noise.",
"bad": "I was cook when I heard a strange noise."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "While we were waiting, a man gave us free tickets.",
"bad": "While we were wait, a man gave us free tickets."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "He wasn't listening, so he lost his way.",
"bad": "He didn't listening, so he lost his way."
},
{
"l": "2.6",
"pt": "Past simple vs past continuous",
"ok": "They were sitting in the café when the band started.",
"bad": "They were sit in the café when the band started."
},
{
"l": "2.6",
"pt": "Past simple irregular",
"ok": "We took the bus and went to the market.",
"bad": "We taked the bus and goed to the market."
}
],
"notes": [
{
"l": "2.1",
"t": "pron",
"w": "typical",
"en": "usual",
"hu": "szokásos, jellemző",
"ipa": "/ˈtɪpɪkl/"
},
{
"l": "2.1",
"t": "pron",
"w": "iron",
"en": "to make clothes smooth with an iron (the r is silent)",
"hu": "vasal; vasaló",
"ipa": "/ˈaɪən/"
},
{
"l": "2.1",
"t": "text",
"w": "ironing pile",
"en": "clothes piled up that need ironing",
"hu": "vasalnivaló kupac",
"ipa": "/ˈaɪənɪŋ paɪl/"
},
{
"l": "2.2",
"t": "text",
"w": "pyramids",
"en": "ancient stone buildings in Egypt",
"hu": "piramisok",
"ipa": "/ˈpɪrəmɪdz/"
},
{
"l": "2.3",
"t": "pron",
"w": "millennium",
"en": "the time when one period of 1,000 years ends and another begins",
"hu": "évezred(forduló)",
"ipa": "/mɪˈleniəm/"
},
{
"l": "2.3",
"t": "text",
"w": "pavement",
"en": "the path at the side of a road for people to walk on",
"hu": "járda",
"ipa": "/ˈpeɪvmənt/"
},
{
"l": "2.3",
"t": "text",
"w": "pothole",
"en": "a hole in the road",
"hu": "kátyú",
"ipa": "/ˈpɒthəʊl/"
},
{
"l": "2.3",
"t": "text",
"w": "tree stump",
"en": "the part of a tree left in the ground after it is cut down",
"hu": "fatönk",
"ipa": "/ˈtriː stʌmp/"
},
{
"l": "2.4",
"t": "pron",
"w": "purpose",
"en": "aim",
"hu": "cél",
"ipa": "/ˈpɜːpəs/"
},
{
"l": "2.4",
"t": "text",
"w": "entertain / entertainment",
"en": "to make people enjoy themselves / things like films, music, shows",
"hu": "szórakoztat / szórakozás"
},
{
"l": "2.5",
"t": "pron",
"w": "yurt",
"en": "a round tent used in Mongolia",
"hu": "jurta",
"ipa": "/jɜːt/"
},
{
"l": "2.5",
"t": "text",
"w": "igloo",
"en": "a round house made of blocks of snow",
"hu": "iglu"
},
{
"l": "2.6",
"t": "pron",
"w": "was / were (weak forms)",
"en": "In sentences, was and were are usually unstressed.",
"hu": "gyenge kiejtés mondatban",
"ipa": "/wəz/ /wə/"
},
{
"l": "2.6",
"t": "text",
"w": "stilt house",
"en": "a house built on tall poles above water or ground",
"hu": "cölöpház"
},
{
"l": "2.7",
"t": "name",
"w": "Nextdoor, Ring, ioby",
"en": "neighbourhood apps: Nextdoor (asking neighbours, giving things away), Ring (crime prevention), ioby (raising money for local projects)",
"hu": "szomszédsági appok"
},
{
"l": "2.8",
"t": "text",
"w": "headteacher",
"en": "the person in charge of a school",
"hu": "igazgató"
},
{
"l": "2.9",
"t": "text",
"w": "quoll",
"en": "a small Australian animal that looks a bit like a cat",
"hu": "erszényesnyest (ausztrál állat)"
},
{
"l": "2.11",
"t": "text",
"w": "voicemail",
"en": "a recorded phone message",
"hu": "hangposta",
"ipa": "/ˈvɔɪsmeɪl/"
},
{
"l": "2.C",
"t": "pron",
"w": "mural",
"en": "a large painting done on a wall",
"hu": "falfestmény",
"ipa": "/ˈmjʊərəl/"
}
]
},
"3": {
"title": "Staying healthy",
"toc": [
{
"code": "3.1",
"skill": "Vocabulary",
"title": "Healthy lifestyles",
"focus": "Vocabulary: Words and phrases about diet"
},
{
"code": "3.2",
"skill": "Grammar",
"title": "Quantifiers",
"focus": "Grammar: Quantifiers"
},
{
"code": "3.3",
"skill": "Listening",
"title": "Good for you! Good for all of us?",
"focus": "Strategy: Distinguishing fact from opinion"
},
{
"code": "3.4",
"skill": "Global skills",
"title": "Developing healthy habits",
"focus": "Vocabulary: Words and phrases about habits"
},
{
"code": "3.5",
"skill": "Vocabulary",
"title": "Sport and fitness",
"focus": "Vocabulary: Words and phrases about sports"
},
{
"code": "3.6",
"skill": "Grammar",
"title": "Modals of obligation",
"focus": "Grammar: Modals of obligation: have to, don’t have to, need to, needn’t, must, mustn’t"
},
{
"code": "3.7",
"skill": "Reading",
"title": "Let's walk",
"focus": "Vocabulary: Matching words from the article to definitions; Strategy: Predicting from subheadings"
},
{
"code": "3.8",
"skill": "Speaking",
"title": "Asking for and giving advice",
"focus": "Strategy: Using collocations"
},
{
"code": "3.9",
"skill": "Writing",
"title": "An opinion blog",
"focus": "Vocabulary: Phrases for giving opinions; Strategy: Expanding on main points"
},
{
"code": "3.10",
"skill": "Review",
"title": "Unit 3 Review",
"focus": "Unit 3 grammar and vocabulary revision"
},
{
"code": "3.11",
"skill": "Exam skills",
"title": "Unit 3 Exam skills",
"focus": "Exam strategies: Reading: looking for evidence in true / false tasks"
},
{
"code": "3.V360",
"skill": "Vision 360°",
"title": "Vision 360° – Unit 3",
"focus": "Circle: A man talking about sports experiences Triangle: An advert for a new leisure centre café Heart: A video about the importance of bowing Square: A quote about the belt system Star: A sign with g"
},
{
"code": "3.C",
"skill": "Culture",
"title": "Parks in Perth and London",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "diet",
"hu": "étrend, diéta",
"l": "3.1",
"c": "noun",
"d": "the food you usually eat"
},
{
"w": "variety",
"hu": "változatosság, választék",
"l": "3.1",
"c": "noun",
"d": "many different types of something"
},
{
"w": "portion",
"hu": "adag",
"l": "3.1",
"c": "noun",
"d": "the amount of food for one person"
},
{
"w": "spinach",
"hu": "spenót",
"l": "3.1",
"c": "noun",
"d": "a vegetable with dark green leaves"
},
{
"w": "broccoli",
"hu": "brokkoli",
"l": "3.1",
"c": "noun",
"d": "a green vegetable that looks like a little tree"
},
{
"w": "pineapple",
"hu": "ananász",
"l": "3.1",
"c": "noun",
"d": "a big tropical fruit, yellow inside, with a rough skin"
},
{
"w": "smoothie",
"hu": "turmix, smoothie",
"l": "3.1",
"c": "noun",
"d": "a thick drink made from fruit, milk or yoghurt"
},
{
"w": "recipe",
"hu": "recept",
"l": "3.1",
"c": "noun",
"d": "instructions for cooking a dish"
},
{
"w": "delicious",
"hu": "finom, ízletes",
"l": "3.1",
"c": "adj",
"d": "tasting very good"
},
{
"w": "unhealthy",
"hu": "egészségtelen",
"l": "3.1",
"c": "adj",
"d": "not good for your body"
},
{
"w": "heavy meal",
"hu": "nehéz étel",
"l": "3.1",
"c": "noun",
"d": "a big meal that makes you feel very full"
},
{
"w": "be on a diet",
"hu": "diétázik",
"l": "3.1",
"c": "phrase",
"d": "to eat less or eat special food to lose weight"
},
{
"w": "medium-sized",
"hu": "közepes méretű",
"l": "3.1",
"c": "adj",
"d": "not big and not small"
},
{
"w": "have a lot of energy",
"hu": "sok energiája van",
"l": "3.1",
"c": "phrase",
"d": "to feel strong and ready to be active"
},
{
"w": "healthy lifestyle",
"hu": "egészséges életmód",
"l": "3.1",
"c": "noun",
"d": "a way of living that is good for your body and mind"
},
{
"w": "veggie burger",
"hu": "zöldségburger",
"l": "3.1",
"c": "noun",
"d": "a burger made from vegetables, not meat"
},
{
"w": "snack",
"hu": "nassolnivaló, harapnivaló",
"l": "3.1",
"c": "noun",
"d": "a small amount of food between meals"
},
{
"w": "additives",
"hu": "adalékanyagok",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "chemicals added to food to make it last longer or taste better"
},
{
"w": "ingredients",
"hu": "hozzávalók",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "the foods you use to make a dish"
},
{
"w": "balanced diet",
"hu": "kiegyensúlyozott étrend",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "eating the right amounts of different kinds of food"
},
{
"w": "protein",
"hu": "fehérje",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "a substance in meat, fish and eggs that helps the body grow"
},
{
"w": "carbohydrates",
"hu": "szénhidrátok",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "substances in foods such as bread, potatoes and rice"
},
{
"w": "calories",
"hu": "kalóriák",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "units that measure the energy in food"
},
{
"w": "nutritious",
"hu": "tápláló",
"l": "3.1",
"c": "adj",
"x": "booster",
"d": "very good for your body"
},
{
"w": "vegetarian",
"hu": "vegetáriánus",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "a person who doesn't eat meat or fish"
},
{
"w": "Awesome!",
"hu": "Szuper!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said when something is great"
},
{
"w": "check out",
"hu": "megnéz, kipróbál",
"l": "3.1",
"c": "phrasal verb",
"x": "real",
"d": "to look at something because it is interesting"
},
{
"w": "Seriously?!",
"hu": "Komolyan?!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said when you are surprised and can't believe something"
},
{
"w": "Wait a minute!",
"hu": "Várj csak!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said when you want someone to stop or think"
},
{
"w": "Well done!",
"hu": "Szép munka!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said to praise someone"
},
{
"w": "develop (a habit)",
"hu": "kialakít (szokást)",
"l": "3.4",
"c": "verb",
"d": "to start doing something regularly"
},
{
"w": "give up",
"hu": "abbahagy, lemond róla",
"l": "3.4",
"c": "phrasal verb",
"d": "to stop doing or having something"
},
{
"w": "succeed (in)",
"hu": "sikerül, sikeres (valamiben)",
"l": "3.4",
"c": "verb",
"d": "to do what you wanted to do"
},
{
"w": "focus on",
"hu": "összpontosít valamire",
"l": "3.4",
"c": "phrasal verb",
"d": "to give all your attention to one thing"
},
{
"w": "keep track of",
"hu": "nyomon követ",
"l": "3.4",
"c": "phrase",
"d": "to check something regularly so you know what is happening"
},
{
"w": "patient",
"hu": "türelmes",
"l": "3.4",
"c": "adj",
"d": "able to wait calmly without getting angry"
},
{
"w": "make (a habit)",
"hu": "szokássá tesz",
"l": "3.4",
"c": "verb",
"d": "to start doing something so often that it becomes normal"
},
{
"w": "make a mistake",
"hu": "hibázik",
"l": "3.4",
"c": "collocation",
"d": "to do something wrong"
},
{
"w": "plan in advance",
"hu": "előre tervez",
"l": "3.4",
"c": "phrase",
"d": "to plan something before it happens"
},
{
"w": "do a warm-up",
"hu": "bemelegít",
"l": "3.5",
"c": "collocation",
"d": "to do easy exercises before sport"
},
{
"w": "do press-ups",
"hu": "fekvőtámaszozik",
"l": "3.5",
"c": "collocation",
"d": "to push your body up and down from the floor with your arms"
},
{
"w": "score a goal",
"hu": "gólt lő",
"l": "3.5",
"c": "collocation",
"d": "to get the ball into the goal"
},
{
"w": "score points",
"hu": "pontot szerez",
"l": "3.5",
"c": "collocation",
"d": "to win points in a game"
},
{
"w": "racket",
"hu": "ütő",
"l": "3.5",
"c": "noun",
"d": "a bat with strings, used in tennis or badminton"
},
{
"w": "badminton",
"hu": "tollaslabda",
"l": "3.5",
"c": "noun",
"d": "a game where you hit a light object over a high net with a racket"
},
{
"w": "volleyball",
"hu": "röplabda",
"l": "3.5",
"c": "noun",
"d": "a game where two teams hit a ball over a high net with their hands"
},
{
"w": "treadmill",
"hu": "futópad",
"l": "3.5",
"c": "noun",
"d": "a machine in a gym you walk or run on"
},
{
"w": "tracksuit",
"hu": "melegítő, tréningruha",
"l": "3.5",
"c": "noun",
"d": "loose, warm clothes for sport"
},
{
"w": "trainers",
"hu": "sportcipő",
"l": "3.5",
"c": "noun",
"d": "shoes for sport"
},
{
"w": "helmet",
"hu": "sisak",
"l": "3.5",
"c": "noun",
"d": "a hard hat that protects your head"
},
{
"w": "court",
"hu": "pálya (tenisz, kosár)",
"l": "3.5",
"c": "noun",
"d": "the area where you play tennis, basketball or volleyball"
},
{
"w": "support (a team)",
"hu": "szurkol (csapatnak)",
"l": "3.5",
"c": "verb",
"d": "to like a team and want them to win"
},
{
"w": "go jogging",
"hu": "kocogni megy",
"l": "3.5",
"c": "phrase",
"d": "to run slowly for exercise"
},
{
"w": "go hiking",
"hu": "túrázni megy",
"l": "3.5",
"c": "phrase",
"d": "to go for a long walk in the countryside or mountains"
},
{
"w": "running track",
"hu": "futópálya",
"l": "3.5",
"c": "noun",
"x": "booster",
"d": "a track where people run races"
},
{
"w": "do athletics",
"hu": "atletizál",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to do sports like running and jumping"
},
{
"w": "train",
"hu": "edz",
"l": "3.5",
"c": "verb",
"x": "booster",
"d": "to practise a sport to get better at it"
},
{
"w": "go ice skating",
"hu": "korcsolyázni megy",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to move on ice wearing special boots"
},
{
"w": "do yoga",
"hu": "jógázik",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to do exercises for the body and mind with slow movements"
},
{
"w": "do karate",
"hu": "karatézik",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to do a Japanese fighting sport"
},
{
"w": "go for a walk",
"hu": "sétálni megy",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to walk for pleasure"
},
{
"w": "go to a dance class",
"hu": "táncórára jár",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to have dance lessons"
},
{
"w": "go to the gym",
"hu": "edzőterembe jár",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to exercise in a gym"
},
{
"w": "play rugby",
"hu": "rögbizik",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to play a team sport with an oval ball"
},
{
"w": "shoot",
"hu": "lő (labdát)",
"l": "3.5",
"c": "verb",
"x": "booster",
"d": "to kick or throw the ball towards the goal"
},
{
"w": "employee",
"hu": "alkalmazott",
"l": "3.7",
"c": "noun",
"d": "a person who works for a company"
},
{
"w": "scientist",
"hu": "tudós",
"l": "3.7",
"c": "noun",
"d": "a person whose job is science"
},
{
"w": "notice",
"hu": "észrevesz",
"l": "3.7",
"c": "verb",
"d": "to see or become aware of something"
},
{
"w": "benefit",
"hu": "hasznot húz; előny",
"l": "3.7",
"c": "verb",
"d": "to get something good from something"
},
{
"w": "creative",
"hu": "kreatív",
"l": "3.7",
"c": "adj",
"d": "good at thinking of new ideas or making things"
},
{
"w": "solution",
"hu": "megoldás",
"l": "3.7",
"c": "noun",
"d": "a way to solve a problem"
},
{
"w": "in my opinion",
"hu": "véleményem szerint",
"l": "3.9",
"c": "phrase",
"d": "I think that…"
}
],
"jeopardy": [
{
"cat": "Quantifiers",
"pts": 100,
"q": "Choose: How ___ water do you drink? (much/many)",
"a": "much"
},
{
"cat": "Quantifiers",
"pts": 200,
"q": "Choose: I have ___ friends here – only two. (a few / a little)",
"a": "a few"
},
{
"cat": "Quantifiers",
"pts": 300,
"q": "Correct: \"There is too many sugar in this drink.\"",
"a": "There is too much sugar in this drink."
},
{
"cat": "Modals",
"pts": 100,
"q": "You ___ use your phone in the exam. (It's against the rules.)",
"a": "mustn't"
},
{
"cat": "Modals",
"pts": 200,
"q": "Same meaning as \"don't have to\"?",
"a": "needn't / don't need to"
},
{
"cat": "Modals",
"pts": 300,
"q": "Explain the difference: mustn't vs don't have to.",
"a": "mustn't = it's not allowed; don't have to = it's not necessary"
},
{
"cat": "Food & diet",
"pts": 100,
"q": "A green vegetable that looks like a small tree.",
"a": "broccoli"
},
{
"cat": "Food & diet",
"pts": 200,
"q": "What do we call one serving of food?",
"a": "a portion"
},
{
"cat": "Food & diet",
"pts": 300,
"q": "Explain \"heavy meal\".",
"a": "a big meal that makes you feel full and tired"
},
{
"cat": "Sport",
"pts": 100,
"q": "go, do or play? ___ volleyball",
"a": "play"
},
{
"cat": "Sport",
"pts": 200,
"q": "go, do or play? ___ press-ups",
"a": "do"
},
{
"cat": "Sport",
"pts": 300,
"q": "Name 4 pieces of sports clothing or equipment.",
"a": "e.g. racket, helmet, tracksuit, trainers, treadmill"
},
{
"cat": "Use it!",
"pts": 100,
"q": "Give advice: \"I'm always tired.\"",
"a": "e.g. You should go to bed earlier."
},
{
"cat": "Use it!",
"pts": 200,
"q": "Complete the habit phrase: keep ___ of",
"a": "track"
},
{
"cat": "Use it!",
"pts": 300,
"q": "Fact or opinion? \"Walking is the best sport in the world.\"",
"a": "opinion"
}
],
"topics": [
"Your favourite healthy snack",
"Junk food at school: ban it or not?",
"How many portions of fruit and veg did you eat yesterday?",
"A healthy habit you want to start",
"Your favourite sport to watch or to play",
"Rules in your family that you don't like",
"Walking or cycling to school: good idea?",
"What should a school canteen sell?",
"The best advice for someone who is always tired",
"Phones in PE lessons: helpful or not?"
],
"grammar": [
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "How much water do you drink every day?",
"bad": "How many water do you drink every day?"
},
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "There aren't many vegetables in the fridge.",
"bad": "There aren't much vegetables in the fridge."
},
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "I eat a lot of fruit.",
"bad": "I eat a lot fruit."
},
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "There's too much sugar in this drink.",
"bad": "There's too many sugar in this drink."
},
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "We need a few eggs and a little milk.",
"bad": "We need a little eggs and a few milk."
},
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "How many portions of vegetables did you eat?",
"bad": "How much portions of vegetables did you eat?"
},
{
"l": "3.2",
"pt": "Quantifiers",
"ok": "There are too many crisps in my bag.",
"bad": "There are too much crisps in my bag."
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "Mason and Will don't have to clear the table after dinner.",
"bad": "Mason and Will doesn't have to clear the table after dinner."
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "Does Mum have to do the shopping at the weekend?",
"bad": "Does Mum has to do the shopping at the weekend?"
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "My brother doesn't have to go to school on Monday.",
"bad": "My brother don't have to go to school on Monday."
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "Does Tom have to do the ironing this week?",
"bad": "Do Tom have to do the ironing this week?"
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "You mustn't use your phone during the test.",
"bad": "You don't must use your phone during the test."
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "You needn't bring a racket. We have some.",
"bad": "You needn't to bring a racket. We have some."
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "She has to wear a helmet when she cycles.",
"bad": "She have to wear a helmet when she cycles."
},
{
"l": "3.6",
"pt": "Modals of obligation",
"ok": "We must arrive on time.",
"bad": "We must to arrive on time."
}
],
"notes": [
{
"l": "3.1",
"t": "pron",
"w": "diet / variety / portion",
"en": "key words of the lesson",
"hu": "étrend / változatosság / adag",
"ipa": "/ˈdaɪət/ /vəˈraɪəti/ /ˈpɔːʃn/"
},
{
"l": "3.1",
"t": "pron",
"w": "spinach / recipe / lifestyle",
"en": "key words of the lesson (recipe has 3 syllables!)",
"hu": "spenót / recept / életmód",
"ipa": "/ˈspɪnɪtʃ/ /ˈresəpi/ /ˈlaɪfstaɪl/"
},
{
"l": "3.1",
"t": "text",
"w": "porridge",
"en": "hot oats cooked with milk or water",
"hu": "zabkása",
"ipa": "/ˈpɒrɪdʒ/"
},
{
"l": "3.1",
"t": "text",
"w": "yoghurt",
"en": "a thick milk product",
"hu": "joghurt",
"ipa": "/ˈjɒɡət/"
},
{
"l": "3.1",
"t": "text",
"w": "ingredients",
"en": "the foods you use to make a dish",
"hu": "hozzávalók"
},
{
"l": "3.1",
"t": "text",
"w": "fizzy drink",
"en": "a sweet drink with bubbles",
"hu": "szénsavas üdítő"
},
{
"l": "3.3",
"t": "text",
"w": "avocado",
"en": "a green fruit with a big stone",
"hu": "avokádó",
"ipa": "/ˌævəˈkɑːdəʊ/"
},
{
"l": "3.4",
"t": "text",
"w": "crisps",
"en": "thin fried potato slices in a packet (US: chips)",
"hu": "chips",
"ipa": "/krɪsps/"
},
{
"l": "3.5",
"t": "name",
"w": "Brockworth (cheese rolling)",
"en": "a village in England where people chase a big cheese down a steep hill every spring",
"hu": "angol falu, sajtgurító verseny"
},
{
"l": "3.6",
"t": "pron",
"w": "library / museum",
"en": "often mispronounced",
"hu": "könyvtár / múzeum",
"ipa": "/ˈlaɪbrəri/ /mjuˈziːəm/"
},
{
"l": "3.6",
"t": "text",
"w": "mask, snorkel, fins",
"en": "equipment for swimming underwater",
"hu": "búvármaszk, légzőcső, uszony"
},
{
"l": "3.6",
"t": "name",
"w": "Ludwig Guttmann, Stoke Mandeville",
"en": "a doctor who started sport for people with back injuries in 1944 – the beginning of the Paralympics",
"hu": "a paralimpia elindítója"
},
{
"l": "3.6",
"t": "text",
"w": "paralysed",
"en": "not able to move part of the body",
"hu": "lebénult"
},
{
"l": "3.7",
"t": "pron",
"w": "could, look, put, took vs do, fruit, school, smoothie",
"en": "short and long u sound",
"hu": "rövid és hosszú u",
"ipa": "/ʊ/ vs /uː/"
},
{
"l": "3.9",
"t": "text",
"w": "expand, main points, support, argument, develop",
"en": "words in the writing strategy: give more details to your main ideas",
"hu": "kifejt, fő gondolatok, alátámaszt, érv, kibont"
},
{
"l": "3.9",
"t": "text",
"w": "nigiri",
"en": "a simple kind of sushi: a ball of rice with fish on top",
"hu": "nigiri (szusi)"
},
{
"l": "3.10",
"t": "text",
"w": "persevere",
"en": "to keep trying even when it is difficult",
"hu": "kitart"
},
{
"l": "3.11",
"t": "text",
"w": "dyslexia",
"en": "a difficulty with reading and spelling",
"hu": "diszlexia"
},
{
"l": "3.V360",
"t": "text",
"w": "taekwondo dojo",
"en": "a room or hall where people practise martial arts",
"hu": "harcművészeti edzőterem"
}
]
},
"4": {
"title": "The world around us",
"toc": [
{
"code": "4.1",
"skill": "Vocabulary",
"title": "Weather",
"focus": "Vocabulary: Words and phrases about weather conditions"
},
{
"code": "4.2",
"skill": "Grammar",
"title": "Comparatives, as…as",
"focus": "Grammar: Comparatives; as … as"
},
{
"code": "4.3",
"skill": "Reading",
"title": "Getting water",
"focus": "Vocabulary: Choosing definitions for words in the article; Strategy: Previewing: focusing on title, photos and general knowledge"
},
{
"code": "4.4",
"skill": "Global skills",
"title": "Solving problems",
"focus": "Vocabulary: Words and phrases about problems"
},
{
"code": "4.5",
"skill": "Vocabulary",
"title": "Are you ready for the next disaster?",
"focus": "Vocabulary: Words and phrases about natural disasters"
},
{
"code": "4.6",
"skill": "Grammar",
"title": "Superlatives; too and enough",
"focus": "Grammar: Superlative adjectives; too and enough"
},
{
"code": "4.7",
"skill": "Listening",
"title": "What do cities smell like?",
"focus": "Vocabulary: Identifying key words; Strategy: Identifying key words to understand the topic"
},
{
"code": "4.8",
"skill": "Speaking",
"title": "Talking about good and bad news",
"focus": "Vocabulary: Useful language for reacting to news; Strategy: Using sentence stress"
},
{
"code": "4.9",
"skill": "Writing",
"title": "A reply to an online post",
"focus": "Strategy: Using pronouns to avoid repetition"
},
{
"code": "4.10",
"skill": "Review",
"title": "Unit 4 Review",
"focus": "Unit 4 grammar and vocabulary revision"
},
{
"code": "4.11",
"skill": "Exam skills",
"title": "Unit 4 Exam skills",
"focus": "Exam strategies: Listening: underlining key words to answer true, false, doesn’t say tasks"
},
{
"code": "4.C",
"skill": "Culture",
"title": "Helping the environment",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "lightning",
"hu": "villám",
"l": "4.1",
"c": "noun",
"d": "a flash of bright light in the sky during a storm"
},
{
"w": "thunder",
"hu": "mennydörgés",
"l": "4.1",
"c": "noun",
"d": "the loud noise in the sky during a storm"
},
{
"w": "storm",
"hu": "vihar",
"l": "4.1",
"c": "noun",
"d": "very bad weather with strong wind and rain"
},
{
"w": "wind",
"hu": "szél",
"l": "4.1",
"c": "noun",
"d": "moving air"
},
{
"w": "blow",
"hu": "fúj (szél)",
"l": "4.1",
"c": "verb",
"d": "(of the wind) to move air"
},
{
"w": "freezing",
"hu": "fagyos, nagyon hideg",
"l": "4.1",
"c": "adj",
"d": "very, very cold"
},
{
"w": "degrees",
"hu": "fok",
"l": "4.1",
"c": "noun",
"d": "the unit we use to measure temperature"
},
{
"w": "foggy",
"hu": "ködös",
"l": "4.1",
"c": "adj",
"d": "with thick cloud near the ground, so you can't see far"
},
{
"w": "shine",
"hu": "süt (nap)",
"l": "4.1",
"c": "verb",
"d": "(of the sun) to give light"
},
{
"w": "mild",
"hu": "enyhe",
"l": "4.1",
"c": "adj",
"d": "not too hot and not too cold"
},
{
"w": "sunny",
"hu": "napos",
"l": "4.1",
"c": "adj",
"d": "with a lot of sun"
},
{
"w": "snow",
"hu": "havazik; hó",
"l": "4.1",
"c": "verb",
"d": "soft white pieces of frozen water that fall from the sky"
},
{
"w": "wet",
"hu": "nedves, esős",
"l": "4.1",
"c": "adj",
"d": "rainy; covered in water"
},
{
"w": "windy",
"hu": "szeles",
"l": "4.1",
"c": "adj",
"d": "with a lot of wind"
},
{
"w": "cloudy",
"hu": "felhős",
"l": "4.1",
"c": "adj",
"d": "with a lot of clouds"
},
{
"w": "shower",
"hu": "zápor",
"l": "4.1",
"c": "noun",
"d": "a short period of rain"
},
{
"w": "monsoon",
"hu": "monszun",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "the season when it rains a lot in Southern Asia"
},
{
"w": "downpour",
"hu": "felhőszakadás",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a heavy, sudden fall of rain"
},
{
"w": "typhoon",
"hu": "tájfun",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a violent storm with very strong winds in the Pacific"
},
{
"w": "gale",
"hu": "viharos szél",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a very strong wind"
},
{
"w": "weather forecast",
"hu": "időjárás-előrejelzés",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "information about what the weather will be like"
},
{
"w": "blizzard",
"hu": "hóvihar",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a snowstorm with very strong wind"
},
{
"w": "gentle breeze",
"hu": "enyhe szellő",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a light, pleasant wind"
},
{
"w": "rainbow",
"hu": "szivárvány",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a curve of colours in the sky after rain"
},
{
"w": "Can you believe it?",
"hu": "El tudod hinni?",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when something is very surprising"
},
{
"w": "Here you go!",
"hu": "Tessék!",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when you give someone something"
},
{
"w": "I don't think so.",
"hu": "Nem hiszem.",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "a polite way to say no or disagree"
},
{
"w": "What on earth is happening?",
"hu": "Mi a csuda történik?",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when you are very surprised or confused"
},
{
"w": "Wish me luck!",
"hu": "Szoríts nekem!",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said before you do something difficult"
},
{
"w": "Yippee!",
"hu": "Hurrá!",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when you are very happy"
},
{
"w": "glacier",
"hu": "gleccser",
"l": "4.3",
"c": "noun",
"d": "a very large mass of ice that moves slowly"
},
{
"w": "melt",
"hu": "olvad",
"l": "4.3",
"c": "verb",
"d": "to change from ice to water because of heat"
},
{
"w": "stream",
"hu": "patak",
"l": "4.3",
"c": "noun",
"d": "a small river"
},
{
"w": "pipe",
"hu": "cső",
"l": "4.3",
"c": "noun",
"d": "a tube that carries water or gas"
},
{
"w": "container",
"hu": "tároló, edény",
"l": "4.3",
"c": "noun",
"d": "a box, bottle or bag you keep things in"
},
{
"w": "artificial",
"hu": "mesterséges",
"l": "4.3",
"c": "adj",
"d": "made by people, not natural"
},
{
"w": "water (v)",
"hu": "öntöz, locsol",
"l": "4.3",
"c": "verb",
"d": "to give water to plants or fields"
},
{
"w": "access",
"hu": "hozzáférés",
"l": "4.3",
"c": "noun",
"d": "the chance or right to use something"
},
{
"w": "shy",
"hu": "félénk",
"l": "4.4",
"c": "adj",
"d": "nervous and quiet with people you don't know"
},
{
"w": "make friends",
"hu": "barátokat szerez",
"l": "4.4",
"c": "phrase",
"d": "to meet people and become friends with them"
},
{
"w": "argue with",
"hu": "veszekszik valakivel",
"l": "4.4",
"c": "phrase",
"d": "to talk angrily with someone because you disagree"
},
{
"w": "addicted to",
"hu": "függ valamitől",
"l": "4.4",
"c": "adj",
"d": "unable to stop doing or using something"
},
{
"w": "criticise",
"hu": "kritizál",
"l": "4.4",
"c": "verb",
"d": "to say what is bad about someone or something"
},
{
"w": "hurt",
"hu": "megbánt, fáj",
"l": "4.4",
"c": "verb",
"d": "to make someone feel pain or feel sad"
},
{
"w": "anxious",
"hu": "szorongó, nyugtalan",
"l": "4.4",
"c": "adj",
"d": "worried and nervous"
},
{
"w": "achieve a goal",
"hu": "elér egy célt",
"l": "4.4",
"c": "collocation",
"d": "to do what you planned or wanted to do"
},
{
"w": "forest fire",
"hu": "erdőtűz",
"l": "4.5",
"c": "noun",
"d": "a big fire that burns trees in a forest"
},
{
"w": "volcanic eruption",
"hu": "vulkánkitörés",
"l": "4.5",
"c": "noun",
"d": "when hot rock and smoke come out of a volcano"
},
{
"w": "earthquake",
"hu": "földrengés",
"l": "4.5",
"c": "noun",
"d": "a sudden shaking of the ground"
},
{
"w": "drought",
"hu": "aszály",
"l": "4.5",
"c": "noun",
"d": "a long time with no rain"
},
{
"w": "avalanche",
"hu": "lavina",
"l": "4.5",
"c": "noun",
"d": "a large amount of snow falling down a mountain"
},
{
"w": "hurricane",
"hu": "hurrikán",
"l": "4.5",
"c": "noun",
"d": "a very strong storm with violent wind"
},
{
"w": "tornado",
"hu": "tornádó",
"l": "4.5",
"c": "noun",
"d": "a strong wind that turns very fast in a circle"
},
{
"w": "tsunami",
"hu": "cunami",
"l": "4.5",
"c": "noun",
"d": "a very big wave caused by an earthquake under the sea"
},
{
"w": "heatwave",
"hu": "hőség, kánikula",
"l": "4.5",
"c": "noun",
"d": "a period of very hot weather"
},
{
"w": "flood",
"hu": "árvíz",
"l": "4.5",
"c": "noun",
"d": "a lot of water covering land that is usually dry"
},
{
"w": "damage",
"hu": "megrongál; kár",
"l": "4.5",
"c": "verb",
"d": "to break or harm something"
},
{
"w": "survive",
"hu": "túlél",
"l": "4.5",
"c": "verb",
"d": "to stay alive after something dangerous"
},
{
"w": "rescue",
"hu": "kiment, megment",
"l": "4.5",
"c": "verb",
"d": "to save someone from danger"
},
{
"w": "warn",
"hu": "figyelmeztet",
"l": "4.5",
"c": "verb",
"d": "to tell someone about a danger"
},
{
"w": "predict",
"hu": "előre jelez, megjósol",
"l": "4.5",
"c": "verb",
"d": "to say what will happen in the future"
},
{
"w": "warning",
"hu": "figyelmeztetés",
"l": "4.5",
"c": "noun",
"d": "information that tells people about a danger"
},
{
"w": "tremor",
"hu": "(kisebb) földrengés, rengés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a small earthquake"
},
{
"w": "lava",
"hu": "láva",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "hot liquid rock that comes out of a volcano"
},
{
"w": "electrical storm",
"hu": "zivatar villámlással",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a storm with thunder and lightning"
},
{
"w": "emergency",
"hu": "vészhelyzet",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a serious situation that needs action immediately"
},
{
"w": "sandstorm",
"hu": "homokvihar",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a storm in a desert in which wind blows sand into the air"
},
{
"w": "global warming",
"hu": "globális felmelegedés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "the increase in the temperature of the Earth"
},
{
"w": "safety measure",
"hu": "biztonsági intézkedés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "something you do to protect people from danger"
},
{
"w": "landslide",
"hu": "földcsuszamlás",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a lot of earth and rock falling down a hill"
},
{
"w": "natural disaster",
"hu": "természeti katasztrófa",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a terrible event caused by nature, like a flood or earthquake"
},
{
"w": "pollution",
"hu": "szennyezés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "dirty air, water or land, caused by people"
},
{
"w": "protect",
"hu": "megvéd",
"l": "4.5",
"c": "verb",
"x": "booster",
"d": "to keep someone or something safe"
},
{
"w": "volcano",
"hu": "vulkán",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a mountain that hot rock and smoke can come out of"
}
],
"jeopardy": [
{
"cat": "Comparatives",
"pts": 100,
"q": "Comparative of \"hot\".",
"a": "hotter"
},
{
"cat": "Comparatives",
"pts": 200,
"q": "Comparative of \"good\".",
"a": "better"
},
{
"cat": "Comparatives",
"pts": 300,
"q": "Rewrite with as … as: \"Rome is warmer than London.\"",
"a": "London isn't as warm as Rome."
},
{
"cat": "Superlatives, too/enough",
"pts": 100,
"q": "Superlative of \"bad\".",
"a": "the worst"
},
{
"cat": "Superlatives, too/enough",
"pts": 200,
"q": "Superlative of \"frightening\".",
"a": "the most frightening"
},
{
"cat": "Superlatives, too/enough",
"pts": 300,
"q": "Complete: \"I'm not old ___ to drive.\" / \"The water is ___ cold to swim.\"",
"a": "enough / too"
},
{
"cat": "Weather",
"pts": 100,
"q": "What do you hear after lightning?",
"a": "thunder"
},
{
"cat": "Weather",
"pts": 200,
"q": "You can't see far because the air is grey and wet. It's …",
"a": "foggy"
},
{
"cat": "Weather",
"pts": 300,
"q": "Name 4 words for bad weather.",
"a": "e.g. storm, thunder, lightning, freezing, windy, shower"
},
{
"cat": "Natural disasters",
"pts": 100,
"q": "A very long time without rain.",
"a": "a drought"
},
{
"cat": "Natural disasters",
"pts": 200,
"q": "Snow falling down a mountain very fast.",
"a": "an avalanche"
},
{
"cat": "Natural disasters",
"pts": 300,
"q": "Name 3 verbs we use with natural disasters.",
"a": "e.g. survive, damage, rescue, warn, predict"
},
{
"cat": "Use it!",
"pts": 100,
"q": "React to good news: \"I passed my exam!\"",
"a": "e.g. That's great! / Congratulations! / Well done!"
},
{
"cat": "Use it!",
"pts": 200,
"q": "Which word is stressed? \"I can't BELIEVE it!\" – why do we stress words?",
"a": "to show the important information / feeling"
},
{
"cat": "Use it!",
"pts": 300,
"q": "Replace the repeated noun with a pronoun: \"My brother is shy. My brother doesn't talk much.\"",
"a": "He doesn't talk much."
}
],
"topics": [
"Your perfect weather",
"What do you wear when it's freezing?",
"Budapest or another city: which is better to live in?",
"The worst weather you have ever been in",
"What can teenagers do to save water?",
"Which natural disaster scares you most?",
"Hot summer or snowy winter?",
"A problem you solved recently",
"Social media: can people get addicted?",
"How to react when a friend gives bad news"
],
"grammar": [
{
"l": "4.2",
"pt": "Comparatives",
"ok": "The bus isn't as fast as the car.",
"bad": "The bus isn't as faster as the car."
},
{
"l": "4.2",
"pt": "Comparatives",
"ok": "These plane tickets are as expensive as those train tickets.",
"bad": "These plane tickets are as expensive than those train tickets."
},
{
"l": "4.2",
"pt": "Comparatives",
"ok": "Travelling alone isn't as safe as travelling in a group.",
"bad": "Travelling alone isn't so safe like travelling in a group."
},
{
"l": "4.2",
"pt": "Comparatives",
"ok": "Lightning is more exciting than thunder.",
"bad": "Lightning is more exciting as thunder."
},
{
"l": "4.2",
"pt": "Comparatives",
"ok": "A shopping centre is busier than an art gallery.",
"bad": "A shopping centre is more busy than an art gallery."
},
{
"l": "4.2",
"pt": "Comparatives",
"ok": "This test is easier than the last one.",
"bad": "This test is more easier than the last one."
},
{
"l": "4.2",
"pt": "Comparatives",
"ok": "My new phone is better than my old one.",
"bad": "My new phone is gooder than my old one."
},
{
"l": "4.6",
"pt": "Superlatives",
"ok": "Our school rugby team is the best in our city.",
"bad": "Our school rugby team is the better in our city."
},
{
"l": "4.6",
"pt": "Superlatives",
"ok": "My brother Alan is the laziest person in our family.",
"bad": "My brother Alan is the most lazy person of our family."
},
{
"l": "4.6",
"pt": "Superlatives",
"ok": "Who is the most famous football player these days?",
"bad": "Who is the famousest football player these days?"
},
{
"l": "4.6",
"pt": "Superlatives",
"ok": "Sarah is the nicest person I know.",
"bad": "Sarah is the most nicest person I know."
},
{
"l": "4.6",
"pt": "Superlatives",
"ok": "It was the wettest summer in ten years.",
"bad": "It was the most wet summer in ten years."
},
{
"l": "4.6",
"pt": "too / enough",
"ok": "The water is too cold to swim in.",
"bad": "The water is enough cold to swim in."
},
{
"l": "4.6",
"pt": "too / enough",
"ok": "I'm not old enough to drive.",
"bad": "I'm not enough old to drive."
},
{
"l": "4.6",
"pt": "too / enough",
"ok": "We didn't have enough water.",
"bad": "We didn't have water enough."
}
],
"notes": [
{
"l": "4.1",
"t": "text",
"w": "raincoat, windsurfing",
"en": "a coat for rain / a water sport with a board and a sail",
"hu": "esőkabát / szörfözés"
},
{
"l": "4.2",
"t": "pron",
"w": "worse",
"en": "comparative of bad",
"hu": "rosszabb",
"ipa": "/wɜːs/"
},
{
"l": "4.2",
"t": "name",
"w": "Namib Desert, Atacama Desert",
"en": "foggy deserts in Namibia and in Chile/Peru",
"hu": "ködös sivatagok"
},
{
"l": "4.3",
"t": "text",
"w": "ice stupa, Ladakh",
"en": "an artificial glacier shaped like a cone that stores winter water; Ladakh is a high, dry region in northern India",
"hu": "jégsztúpa (mesterséges gleccser), Ladakh (Észak-India)"
},
{
"l": "4.3",
"t": "text",
"w": "fog catcher",
"en": "a net that collects water from fog (used in the Anti-Atlas, Morocco)",
"hu": "ködfogó háló"
},
{
"l": "4.4",
"t": "name",
"w": "Valdivia earthquake (1960)",
"en": "the most powerful earthquake ever recorded, in Chile",
"hu": "a valdiviai földrengés"
},
{
"l": "4.5",
"t": "pron",
"w": "drought / earthquake / floods",
"en": "often mispronounced",
"hu": "aszály / földrengés / árvíz",
"ipa": "/draʊt/ /ˈɜːθkweɪk/ /flʌdz/"
},
{
"l": "4.5",
"t": "name",
"w": "Krakatoa",
"en": "a volcano in Indonesia (huge eruption in 1883)",
"hu": "indonéz vulkán"
},
{
"l": "4.7",
"t": "text",
"w": "polluted",
"en": "dirty and dangerous because of chemicals or rubbish",
"hu": "szennyezett",
"ipa": "/pəˈluːtɪd/"
},
{
"l": "4.7",
"t": "text",
"w": "dome",
"en": "a round roof",
"hu": "kupola",
"ipa": "/dəʊm/"
},
{
"l": "4.7",
"t": "text",
"w": "seed",
"en": "the small hard part of a plant from which a new plant grows",
"hu": "mag"
},
{
"l": "4.7",
"t": "text",
"w": "ozone",
"en": "a gas; at ground level it is a kind of air pollution",
"hu": "ózon"
},
{
"l": "4.9",
"t": "name",
"w": "Gardens by the Bay, Supertrees",
"en": "a park in Singapore with huge tree-like structures covered in plants",
"hu": "szingapúri park „szuperfákkal”"
},
{
"l": "4.9",
"t": "name",
"w": "Musée du Quai Branly, Patrick Blanc",
"en": "a museum in Paris with a garden growing on its wall, designed by botanist Patrick Blanc",
"hu": "párizsi múzeum zöldfallal"
},
{
"l": "4.C",
"t": "text",
"w": "find most appealing",
"en": "find most interesting or attractive",
"hu": "legvonzóbbnak talál"
}
]
},
"5": {
"title": "Time for school",
"toc": [
{
"code": "5.1",
"skill": "Vocabulary",
"title": "Talking about school",
"focus": "Vocabulary: Words and phrases about school"
},
{
"code": "5.2",
"skill": "Grammar",
"title": "Future tenses",
"focus": "Grammar: Future tenses"
},
{
"code": "5.3",
"skill": "Listening",
"title": "Schools of the future",
"focus": "Strategy: Taking notes"
},
{
"code": "5.4",
"skill": "Global skills",
"title": "Being an autonomous learner",
"focus": "Vocabulary: Phrases about learning English"
},
{
"code": "5.5",
"skill": "Vocabulary",
"title": "After-school",
"focus": "Vocabulary: Words and phrases for after-school activities"
},
{
"code": "5.6",
"skill": "Grammar",
"title": "Zero and first conditionals",
"focus": "Grammar: Zero and first conditionals"
},
{
"code": "5.7",
"skill": "Reading",
"title": "What's the best way to learn?",
"focus": "Vocabulary: Matching words from the text to definitions; Strategy: Guessing meaning from context"
},
{
"code": "5.8",
"skill": "Speaking",
"title": "What shall we do this afternoon?",
"focus": "Vocabulary: Useful phrases for suggestions; Strategy: Learning set phrases"
},
{
"code": "5.9",
"skill": "Writing",
"title": "A 'for and against' blog post",
"focus": "Strategy: Using linkers of contrast"
},
{
"code": "5.10",
"skill": "Review",
"title": "Unit 5 Review",
"focus": "Unit 5 grammar and vocabulary revision"
},
{
"code": "5.11",
"skill": "Exam skills",
"title": "Unit 5 Exam skills",
"focus": "Exam strategies: Reading: underlining key words to help match information"
},
{
"code": "5.V360",
"skill": "Vision 360°",
"title": "Vision 360° – Unit 5",
"focus": "diamond: A man talking about his move to the city semicircle: A volunteer talking about her work triangle: A phone call about volunteering at a community garden star: A quote about spending time in na"
},
{
"code": "5.C",
"skill": "Culture",
"title": "The Duke of Edinburgh's Award",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "term",
"hu": "félév, harmad (tanév része)",
"l": "5.1",
"c": "noun",
"d": "one of the parts the school year is divided into"
},
{
"w": "primary school",
"hu": "általános iskola (alsó)",
"l": "5.1",
"c": "noun",
"d": "the school for children from about 6 to 10 or 11"
},
{
"w": "secondary school",
"hu": "középiskola",
"l": "5.1",
"c": "noun",
"d": "the school for students from about 11 to 18"
},
{
"w": "attend",
"hu": "jár (iskolába), részt vesz",
"l": "5.1",
"c": "verb",
"d": "to go to a place regularly, for example school"
},
{
"w": "pass (an exam)",
"hu": "átmegy (vizsgán)",
"l": "5.1",
"c": "verb",
"d": "to be successful in an exam"
},
{
"w": "fail (an exam)",
"hu": "megbukik (vizsgán)",
"l": "5.1",
"c": "verb",
"d": "not to be successful in an exam"
},
{
"w": "grade",
"hu": "jegy, osztályzat",
"l": "5.1",
"c": "noun",
"d": "a mark for your work at school"
},
{
"w": "do a degree",
"hu": "diplomát szerez",
"l": "5.1",
"c": "phrase",
"d": "to study at university for a qualification"
},
{
"w": "qualification",
"hu": "képesítés",
"l": "5.1",
"c": "noun",
"d": "a certificate that shows you have finished a course"
},
{
"w": "progress",
"hu": "fejlődés, haladás",
"l": "5.1",
"c": "noun",
"d": "getting better at something over time"
},
{
"w": "concentrate",
"hu": "koncentrál",
"l": "5.1",
"c": "verb",
"d": "to think carefully about one thing only"
},
{
"w": "assignment",
"hu": "(beadandó) feladat",
"l": "5.1",
"c": "noun",
"d": "a piece of work that a teacher gives you"
},
{
"w": "essay",
"hu": "esszé, fogalmazás",
"l": "5.1",
"c": "noun",
"d": "a short piece of writing about a topic"
},
{
"w": "revise",
"hu": "ismétel, tanul (vizsgára)",
"l": "5.1",
"c": "verb",
"d": "to study again before a test"
},
{
"w": "technology",
"hu": "technológia",
"l": "5.1",
"c": "noun",
"d": "computers and machines, and the knowledge used to make them"
},
{
"w": "canteen",
"hu": "menza",
"l": "5.1",
"c": "noun",
"d": "a room where students eat at school"
},
{
"w": "make progress",
"hu": "fejlődik, halad",
"l": "5.1",
"c": "collocation",
"d": "to get better at something"
},
{
"w": "academic",
"hu": "tanulmányi, akadémiai",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "connected with studying and schools"
},
{
"w": "assessment",
"hu": "értékelés, felmérés",
"l": "5.1",
"c": "noun",
"x": "booster",
"d": "a test or a way of checking what students know"
},
{
"w": "compulsory",
"hu": "kötelező",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "something you must do"
},
{
"w": "graduate",
"hu": "diplomát szerez, végez",
"l": "5.1",
"c": "verb",
"x": "booster",
"d": "to finish university with a degree"
},
{
"w": "educational",
"hu": "oktatási, tanulságos",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "helping you to learn"
},
{
"w": "memorise",
"hu": "megjegyez, bemagol",
"l": "5.1",
"c": "verb",
"x": "booster",
"d": "to learn something so you can remember it exactly"
},
{
"w": "optional",
"hu": "választható",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "something you can choose to do"
},
{
"w": "revision",
"hu": "ismétlés (vizsgára)",
"l": "5.1",
"c": "noun",
"x": "booster",
"d": "studying again before a test"
},
{
"w": "By the way",
"hu": "Apropó",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when you start talking about something new"
},
{
"w": "Go ahead!",
"hu": "Csak nyugodtan!",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when you give someone permission"
},
{
"w": "Lucky them!",
"hu": "Szerencséjük van!",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when other people have something nice"
},
{
"w": "That reminds me…",
"hu": "Erről jut eszembe…",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when something makes you remember something"
},
{
"w": "What else?",
"hu": "Mi más?",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "asking for more information or ideas"
},
{
"w": "be good at",
"hu": "jó valamiben",
"l": "5.4",
"c": "phrase",
"d": "to be able to do something well"
},
{
"w": "have difficulty (doing)",
"hu": "nehezen megy neki",
"l": "5.4",
"c": "phrase",
"d": "to find something hard to do"
},
{
"w": "confident",
"hu": "magabiztos",
"l": "5.4",
"c": "adj",
"d": "sure that you can do things well"
},
{
"w": "challenge",
"hu": "kihívás",
"l": "5.4",
"c": "noun",
"d": "something new and difficult that tests you"
},
{
"w": "fairly",
"hu": "eléggé, meglehetősen",
"l": "5.4",
"c": "adv",
"d": "quite, rather"
},
{
"w": "work on",
"hu": "dolgozik valamin, fejleszt",
"l": "5.4",
"c": "phrasal verb",
"d": "to spend time improving something"
},
{
"w": "orchestra",
"hu": "zenekar",
"l": "5.5",
"c": "noun",
"d": "a large group of musicians who play together"
},
{
"w": "flute",
"hu": "fuvola",
"l": "5.5",
"c": "noun",
"d": "a musical instrument you blow into, held to the side"
},
{
"w": "choir",
"hu": "kórus",
"l": "5.5",
"c": "noun",
"d": "a group of people who sing together"
},
{
"w": "folk dancing",
"hu": "néptánc",
"l": "5.5",
"c": "noun",
"d": "traditional dancing from a country or region"
},
{
"w": "fitness training",
"hu": "fitneszedzés",
"l": "5.5",
"c": "noun",
"d": "exercises to make your body strong and healthy"
},
{
"w": "leisure centre",
"hu": "szabadidőközpont",
"l": "5.5",
"c": "noun",
"d": "a building with a pool and places for sport"
},
{
"w": "theatre group",
"hu": "színjátszókör",
"l": "5.5",
"c": "noun",
"d": "a group of people who act in plays together"
},
{
"w": "costume",
"hu": "jelmez",
"l": "5.5",
"c": "noun",
"d": "special clothes an actor wears"
},
{
"w": "stage",
"hu": "színpad",
"l": "5.5",
"c": "noun",
"d": "the area in a theatre where actors perform"
},
{
"w": "pottery",
"hu": "fazekasság, agyagozás",
"l": "5.5",
"c": "noun",
"d": "making plates and pots from clay"
},
{
"w": "robotics",
"hu": "robotika",
"l": "5.5",
"c": "noun",
"d": "designing and building robots"
},
{
"w": "coding",
"hu": "programozás, kódolás",
"l": "5.5",
"c": "noun",
"d": "writing computer programs"
},
{
"w": "multiplayer online game",
"hu": "többszereplős online játék",
"l": "5.5",
"c": "noun",
"d": "a computer game that many people play together on the internet"
},
{
"w": "community garden",
"hu": "közösségi kert",
"l": "5.5",
"c": "noun",
"d": "a garden that local people look after together"
},
{
"w": "tools",
"hu": "szerszámok",
"l": "5.5",
"c": "noun",
"d": "things you hold in your hand to make or repair something"
},
{
"w": "nature photography",
"hu": "természetfotózás",
"l": "5.5",
"c": "noun",
"d": "taking photos of animals, plants and landscapes"
},
{
"w": "take an interest in",
"hu": "érdeklődni kezd valami iránt",
"l": "5.5",
"c": "phrase",
"x": "booster",
"d": "to start wanting to know more about something"
},
{
"w": "join in",
"hu": "bekapcsolódik",
"l": "5.5",
"c": "phrasal verb",
"x": "booster",
"d": "to start taking part in an activity"
},
{
"w": "sign up for",
"hu": "jelentkezik, feliratkozik",
"l": "5.5",
"c": "phrasal verb",
"x": "booster",
"d": "to put your name on a list to do something"
},
{
"w": "do chores",
"hu": "házimunkát végez",
"l": "5.5",
"c": "collocation",
"x": "booster",
"d": "to do small jobs at home"
},
{
"w": "help out",
"hu": "besegít",
"l": "5.5",
"c": "phrasal verb",
"x": "booster",
"d": "to help someone, especially with work"
},
{
"w": "visual",
"hu": "vizuális",
"l": "5.7",
"c": "adj",
"d": "connected with seeing; learning best with pictures"
},
{
"w": "aural",
"hu": "auditív, hallás alapú",
"l": "5.7",
"c": "adj",
"d": "connected with hearing; learning best by listening"
},
{
"w": "verbal",
"hu": "verbális",
"l": "5.7",
"c": "adj",
"d": "connected with words; learning best by reading and writing"
},
{
"w": "logical",
"hu": "logikus",
"l": "5.7",
"c": "adj",
"d": "connected with clear thinking; learning best with systems and reasons"
},
{
"w": "physical",
"hu": "testi, mozgásos",
"l": "5.7",
"c": "adj",
"d": "connected with the body; learning best by moving and doing"
},
{
"w": "social",
"hu": "társas",
"l": "5.7",
"c": "adj",
"d": "connected with other people; learning best in a group"
},
{
"w": "solitary",
"hu": "magányos, egyéni",
"l": "5.7",
"c": "adj",
"d": "alone; learning best on your own"
}
],
"jeopardy": [
{
"cat": "Future",
"pts": 100,
"q": "Plan or prediction? \"I think it will rain.\"",
"a": "prediction"
},
{
"cat": "Future",
"pts": 200,
"q": "Which future form for an arrangement with a time? \"I ___ (meet) Anna at 5.\"",
"a": "am meeting"
},
{
"cat": "Future",
"pts": 300,
"q": "Correct: \"Look at the clouds! It will rain.\" (we can see evidence)",
"a": "It's going to rain."
},
{
"cat": "Conditionals",
"pts": 100,
"q": "Zero or first? \"If you heat ice, it melts.\"",
"a": "zero conditional"
},
{
"cat": "Conditionals",
"pts": 200,
"q": "Complete: \"If I ___ (study), I'll pass.\"",
"a": "study"
},
{
"cat": "Conditionals",
"pts": 300,
"q": "Correct: \"If it will rain, we will stay at home.\"",
"a": "If it rains, we will stay at home."
},
{
"cat": "School",
"pts": 100,
"q": "Where do you eat lunch at school?",
"a": "the canteen"
},
{
"cat": "School",
"pts": 200,
"q": "The opposite of \"pass an exam\".",
"a": "fail an exam"
},
{
"cat": "School",
"pts": 300,
"q": "Explain \"revise\" (British English) in English.",
"a": "study again before a test"
},
{
"cat": "After-school activities",
"pts": 100,
"q": "A group of people who sing together.",
"a": "a choir"
},
{
"cat": "After-school activities",
"pts": 200,
"q": "Making pots from clay is called …",
"a": "pottery"
},
{
"cat": "After-school activities",
"pts": 300,
"q": "Name 3 after-school activities for someone who likes IT or music.",
"a": "e.g. coding, robotics, orchestra, choir, flute"
},
{
"cat": "Use it!",
"pts": 100,
"q": "Make a suggestion: \"___ we meet on Friday?\"",
"a": "Shall / Why don't"
},
{
"cat": "Use it!",
"pts": 200,
"q": "Name a linker of contrast.",
"a": "however / although / on the other hand / but"
},
{
"cat": "Use it!",
"pts": 300,
"q": "You learn best with pictures and diagrams. Which learning style is it?",
"a": "visual"
}
],
"topics": [
"Your ideal school",
"Should there be school uniforms?",
"Homework: too much, too little or just right?",
"Your plans for next summer",
"After-school clubs you would like to try",
"Online lessons or classroom lessons?",
"How do you learn new English words best?",
"What will schools look like in 2050?",
"Laptops or tablets for school?",
"The most useful school subject"
],
"grammar": [
{
"l": "5.2",
"pt": "be going to",
"ok": "What are you going to do this weekend?",
"bad": "What are you going to doing this weekend?"
},
{
"l": "5.2",
"pt": "be going to",
"ok": "We aren't going to join the club.",
"bad": "We don't going to join the club."
},
{
"l": "5.2",
"pt": "will (prediction)",
"ok": "I think our team won't win the match.",
"bad": "I think our team doesn't will win the match."
},
{
"l": "5.2",
"pt": "will (prediction)",
"ok": "Don't worry, you won't fail the test.",
"bad": "Don't worry, you willn't fail the test."
},
{
"l": "5.2",
"pt": "Present continuous for arrangements",
"ok": "We're leaving at 7 a.m. tomorrow.",
"bad": "We are leave at 7 a.m. tomorrow."
},
{
"l": "5.2",
"pt": "Present continuous for arrangements",
"ok": "My aunt is coming to visit us on Sunday.",
"bad": "My aunt will coming to visit us on Sunday."
},
{
"l": "5.2",
"pt": "Future forms",
"ok": "Look at those clouds! It's going to rain.",
"bad": "Look at those clouds! It rains."
},
{
"l": "5.6",
"pt": "First conditional",
"ok": "If we recycle paper, plastic and glass, there will be less rubbish.",
"bad": "If we will recycle paper, plastic and glass, there will be less rubbish."
},
{
"l": "5.6",
"pt": "First conditional",
"ok": "I will miss my bus if I stay at school until 4 p.m.",
"bad": "I miss my bus if I will stay at school until 4 p.m."
},
{
"l": "5.6",
"pt": "First conditional",
"ok": "If you work hard, you will be successful.",
"bad": "If you will work hard, you are successful."
},
{
"l": "5.6",
"pt": "First conditional",
"ok": "If the students don't pay attention, they won't know what to study.",
"bad": "If the students won't pay attention, they don't know what to study."
},
{
"l": "5.6",
"pt": "First conditional + unless",
"ok": "We won't get to this cave unless we have a map.",
"bad": "We won't get to this cave unless we won't have a map."
},
{
"l": "5.6",
"pt": "Zero conditional",
"ok": "If you heat ice, it turns into water.",
"bad": "If you will heat ice, it turns into water."
},
{
"l": "5.6",
"pt": "Zero conditional",
"ok": "If you put water in the freezer, it freezes.",
"bad": "If you put water in the freezer, it will freezes."
}
],
"notes": [
{
"l": "5.3",
"t": "text",
"w": "utopia / dystopia",
"en": "an imaginary perfect society / an imaginary terrible society",
"hu": "utópia / disztópia"
},
{
"l": "5.4",
"t": "pron",
"w": "autonomous",
"en": "able to do things and make decisions without help",
"hu": "önálló",
"ipa": "/ɔːˈtɒnəməs/"
},
{
"l": "5.4",
"t": "text",
"w": "resource",
"en": "something you can use to help you learn (e.g. a dictionary, a graded reader)",
"hu": "forrás, segédanyag"
},
{
"l": "5.5",
"t": "pron",
"w": "choir",
"en": "a group of singers",
"hu": "kórus",
"ipa": "/ˈkwaɪə/"
},
{
"l": "5.5",
"t": "pron",
"w": "folk dancing / photography",
"en": "often mispronounced",
"hu": "néptánc / fotózás",
"ipa": "/ˈfəʊk dɑːnsɪŋ/ /fəˈtɒɡrəfi/"
},
{
"l": "5.7",
"t": "pron",
"w": "aural",
"en": "connected with hearing (sounds like oral)",
"hu": "hallás alapú",
"ipa": "/ˈɔːrəl/"
},
{
"l": "5.7",
"t": "name",
"w": "Clintondale High School",
"en": "an American school famous for the \"flipped classroom\" (lessons at home, homework at school)",
"hu": "„tükrözött osztálytermet” bevezető iskola"
},
{
"l": "5.9",
"t": "text",
"w": "homeschooling, abolishing grades",
"en": "learning at home instead of school / getting rid of marks",
"hu": "otthontanulás / a jegyek eltörlése"
},
{
"l": "5.V360",
"t": "culture",
"w": "community garden",
"en": "An area of land looked after by a group of local people: fresh vegetables, wildlife, an outdoor classroom.",
"hu": "közösségi kert"
},
{
"l": "5.V360",
"t": "text",
"w": "noticeboard",
"en": "a board on a wall for notices",
"hu": "hirdetőtábla"
}
]
},
"6": {
"title": "Living your own life",
"toc": [
{
"code": "6.1",
"skill": "Vocabulary",
"title": "Life experiences",
"focus": "Vocabulary: Phrases for life events around the age of eighteen; two-syllable word stress"
},
{
"code": "6.2",
"skill": "Grammar",
"title": "Present perfect",
"focus": "Grammar: Present perfect"
},
{
"code": "6.3",
"skill": "Reading",
"title": "Becoming an adult",
"focus": "Vocabulary: Matching words to definitions; Strategy: Identifying audience and purpose"
},
{
"code": "6.4",
"skill": "Global skills",
"title": "Understanding the customs of other cultures",
"focus": "Vocabulary: Phrases about customs in other cultures"
},
{
"code": "6.5",
"skill": "Vocabulary",
"title": "Getting together",
"focus": "Vocabulary: Words and phrases about age, family and stages of life"
},
{
"code": "6.6",
"skill": "Grammar",
"title": "Present perfect vs past simple",
"focus": "Grammar: Present perfect vs past simple"
},
{
"code": "6.7",
"skill": "Listening",
"title": "Side by side",
"focus": "Strategy: Understanding the main idea"
},
{
"code": "6.8",
"skill": "Speaking",
"title": "Describing a family photo",
"focus": "Vocabulary: Useful language for describing a photo and interpreting a picture; Strategy: Making notes for monologue tasks"
},
{
"code": "6.9",
"skill": "Writing",
"title": "An informal email: giving news",
"focus": "Vocabulary: Language for informal emails; Strategy: Using appropriate tenses"
},
{
"code": "6.10",
"skill": "Review",
"title": "Unit 6 Review",
"focus": "Unit 6 grammar and vocabulary revision"
},
{
"code": "6.11",
"skill": "Exam skills",
"title": "Unit 6 Exam skills",
"focus": "Exam strategies: Listening: identifying opinions and ideas before a listening task"
},
{
"code": "6.C",
"skill": "Culture",
"title": "Memoirs from the USA",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "turn eighteen",
"hu": "betölti a tizennyolcat",
"l": "6.1",
"c": "phrase",
"d": "to become eighteen years old"
},
{
"w": "take up (a hobby)",
"hu": "belekezd (hobbiba)",
"l": "6.1",
"c": "phrasal verb",
"d": "to start a new hobby"
},
{
"w": "take part in",
"hu": "részt vesz valamiben",
"l": "6.1",
"c": "phrase",
"d": "to be involved in an activity or event"
},
{
"w": "go abroad",
"hu": "külföldre megy",
"l": "6.1",
"c": "phrase",
"d": "to travel to another country"
},
{
"w": "do a bungee jump",
"hu": "bungee jumpingol",
"l": "6.1",
"c": "phrase",
"d": "to jump from a high place with a long elastic rope tied to your legs"
},
{
"w": "get a driving licence",
"hu": "jogosítványt szerez",
"l": "6.1",
"c": "phrase",
"d": "to get the document that allows you to drive"
},
{
"w": "apply for a job",
"hu": "állásra jelentkezik",
"l": "6.1",
"c": "phrase",
"d": "to ask officially for a job"
},
{
"w": "open a bank account",
"hu": "bankszámlát nyit",
"l": "6.1",
"c": "phrase",
"d": "to start keeping your money in a bank"
},
{
"w": "save money",
"hu": "pénzt takarít meg",
"l": "6.1",
"c": "phrase",
"d": "to keep money so you can use it later"
},
{
"w": "pay your own bills",
"hu": "maga fizeti a számláit",
"l": "6.1",
"c": "phrase",
"d": "to pay for things like rent, electricity and your phone yourself"
},
{
"w": "get a credit card",
"hu": "hitelkártyát szerez",
"l": "6.1",
"c": "phrase",
"d": "to get a plastic card from a bank that you use to pay"
},
{
"w": "be independent",
"hu": "önálló",
"l": "6.1",
"c": "phrase",
"d": "to do things for yourself without help"
},
{
"w": "pass your final exams",
"hu": "leteszi az érettségit",
"l": "6.1",
"c": "phrase",
"d": "to be successful in the exams at the end of school"
},
{
"w": "apply to a university",
"hu": "egyetemre jelentkezik",
"l": "6.1",
"c": "phrase",
"d": "to ask officially to study at a university"
},
{
"w": "leave home",
"hu": "elköltözik otthonról",
"l": "6.1",
"c": "phrase",
"d": "to stop living with your parents"
},
{
"w": "rent a flat",
"hu": "lakást bérel",
"l": "6.1",
"c": "phrase",
"d": "to pay money every month to live in a flat"
},
{
"w": "start your own business",
"hu": "saját vállalkozást indít",
"l": "6.1",
"c": "phrase",
"d": "to begin a company of your own"
},
{
"w": "drop out",
"hu": "kimarad (iskolából)",
"l": "6.1",
"c": "phrasal verb",
"x": "booster",
"d": "to leave school or a course before you have finished"
},
{
"w": "develop skills",
"hu": "készségeket fejleszt",
"l": "6.1",
"c": "collocation",
"x": "booster",
"d": "to learn how to do something and get better at it"
},
{
"w": "keep in touch",
"hu": "tartja a kapcsolatot",
"l": "6.1",
"c": "phrase",
"x": "booster",
"d": "to continue to talk or write to someone"
},
{
"w": "do an apprenticeship",
"hu": "tanoncként tanul ki egy szakmát",
"l": "6.1",
"c": "phrase",
"x": "booster",
"d": "to learn a job by working with an expert"
},
{
"w": "achieve success",
"hu": "sikert ér el",
"l": "6.1",
"c": "collocation",
"x": "booster",
"d": "to have the result you wanted"
},
{
"w": "volunteer",
"hu": "önkénteskedik",
"l": "6.1",
"c": "verb",
"x": "booster",
"d": "to offer to do something without being paid"
},
{
"w": "no pain, no gain",
"hu": "munka nélkül nincs eredmény",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "you have to work hard to get good results"
},
{
"w": "I can hardly wait",
"hu": "alig várom",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "I'm very excited about something in the future"
},
{
"w": "to be honest",
"hu": "őszintén szólva",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "said before you say what you really think"
},
{
"w": "no big deal",
"hu": "semmi különös",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "not important; not a problem"
},
{
"w": "get started",
"hu": "belekezd",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "to begin"
},
{
"w": "brave",
"hu": "bátor",
"l": "6.3",
"c": "adj",
"d": "not afraid of danger or difficult situations"
},
{
"w": "take risks",
"hu": "kockázatot vállal",
"l": "6.3",
"c": "phrase",
"d": "to do things that could be dangerous or go wrong"
},
{
"w": "celebrate",
"hu": "ünnepel",
"l": "6.3",
"c": "verb",
"d": "to do something enjoyable for a special occasion"
},
{
"w": "sensible",
"hu": "értelmes, megfontolt",
"l": "6.3",
"c": "adj",
"d": "practical and able to make good decisions"
},
{
"w": "ceremony",
"hu": "ünnepség, szertartás",
"l": "6.3",
"c": "noun",
"d": "a formal event to mark something important"
},
{
"w": "lecture",
"hu": "előadás",
"l": "6.3",
"c": "noun",
"d": "a talk about a subject, usually at a university"
},
{
"w": "lack of respect",
"hu": "tiszteletlenség",
"l": "6.4",
"c": "noun",
"d": "not showing that you value other people"
},
{
"w": "make eye contact",
"hu": "szemkontaktust teremt",
"l": "6.4",
"c": "phrase",
"d": "to look into someone's eyes"
},
{
"w": "customs",
"hu": "szokások",
"l": "6.4",
"c": "noun",
"d": "traditional ways of doing things in a country"
},
{
"w": "greet",
"hu": "üdvözöl",
"l": "6.4",
"c": "verb",
"d": "to say hello to someone"
},
{
"w": "behave",
"hu": "viselkedik",
"l": "6.4",
"c": "verb",
"d": "to act in a certain way"
},
{
"w": "queue",
"hu": "sorban áll",
"l": "6.4",
"c": "verb",
"d": "to wait in a line"
},
{
"w": "rude",
"hu": "udvariatlan, durva",
"l": "6.4",
"c": "adj",
"d": "not polite"
},
{
"w": "polite",
"hu": "udvarias",
"l": "6.4",
"c": "adj",
"d": "showing good manners"
},
{
"w": "show a lack of respect",
"hu": "tiszteletlenséget mutat",
"l": "6.4",
"c": "phrase",
"d": "to behave as if other people are not important"
},
{
"w": "greeting",
"hu": "üdvözlés",
"l": "6.4",
"c": "noun",
"d": "something you say or do when you meet someone"
},
{
"w": "be born",
"hu": "születik",
"l": "6.5",
"c": "phrase",
"d": "to come into the world as a baby"
},
{
"w": "grow up",
"hu": "felnő",
"l": "6.5",
"c": "phrasal verb",
"d": "to become an adult"
},
{
"w": "childhood",
"hu": "gyerekkor",
"l": "6.5",
"c": "noun",
"d": "the time when you are a child"
},
{
"w": "teenager",
"hu": "tinédzser",
"l": "6.5",
"c": "noun",
"d": "a person between 13 and 19 years old"
},
{
"w": "elderly",
"hu": "idős",
"l": "6.5",
"c": "adj",
"d": "old"
},
{
"w": "twin",
"hu": "iker",
"l": "6.5",
"c": "noun",
"d": "one of two children born at the same time to the same mother"
},
{
"w": "only child",
"hu": "egyke",
"l": "6.5",
"c": "noun",
"d": "a child with no brothers or sisters"
},
{
"w": "get married",
"hu": "összeházasodik",
"l": "6.5",
"c": "phrase",
"d": "to become husband and wife"
},
{
"w": "wedding anniversary",
"hu": "házassági évforduló",
"l": "6.5",
"c": "noun",
"d": "the same date as your wedding, in a later year"
},
{
"w": "start a family",
"hu": "családot alapít",
"l": "6.5",
"c": "phrase",
"d": "to have your first child"
},
{
"w": "middle-aged",
"hu": "középkorú",
"l": "6.5",
"c": "adj",
"d": "between about 45 and 65 years old"
},
{
"w": "in your mid-thirties",
"hu": "harmincas évei közepén",
"l": "6.5",
"c": "phrase",
"d": "about 34–36 years old"
},
{
"w": "in her late seventies",
"hu": "hetvenes évei végén",
"l": "6.5",
"c": "phrase",
"d": "about 77–79 years old"
},
{
"w": "relative",
"hu": "rokon",
"l": "6.5",
"c": "noun",
"d": "a member of your family"
},
{
"w": "depend on",
"hu": "függ valakitől, számít rá",
"l": "6.5",
"c": "phrasal verb",
"x": "booster",
"d": "to need someone's help or support"
},
{
"w": "retire",
"hu": "nyugdíjba megy",
"l": "6.5",
"c": "verb",
"x": "booster",
"d": "to stop working because you are old"
},
{
"w": "look up to",
"hu": "felnéz valakire",
"l": "6.5",
"c": "phrasal verb",
"x": "booster",
"d": "to admire and respect someone"
},
{
"w": "get engaged",
"hu": "eljegyzi egymást",
"l": "6.5",
"c": "phrase",
"x": "booster",
"d": "to agree to marry someone"
},
{
"w": "be expecting a baby",
"hu": "babát vár",
"l": "6.5",
"c": "phrase",
"x": "booster",
"d": "to be pregnant"
},
{
"w": "get along with",
"hu": "kijön valakivel",
"l": "6.5",
"c": "phrasal verb",
"x": "booster",
"d": "to have a friendly relationship with someone"
}
],
"jeopardy": [
{
"cat": "Present perfect",
"pts": 100,
"q": "Past participle of \"eat\".",
"a": "eaten"
},
{
"cat": "Present perfect",
"pts": 200,
"q": "Complete with for or since: \"I've lived here ___ 2020.\"",
"a": "since"
},
{
"cat": "Present perfect",
"pts": 300,
"q": "Put the word in the right place: \"Have you finished?\" (yet)",
"a": "Have you finished yet?"
},
{
"cat": "Perfect vs past simple",
"pts": 100,
"q": "Which tense with \"yesterday\"?",
"a": "past simple"
},
{
"cat": "Perfect vs past simple",
"pts": 200,
"q": "Choose: \"I ___ (never / be) to Spain.\"",
"a": "have never been"
},
{
"cat": "Perfect vs past simple",
"pts": 300,
"q": "Correct: \"I have seen him last week.\"",
"a": "I saw him last week."
},
{
"cat": "Life events",
"pts": 100,
"q": "Complete: ___ a driving licence",
"a": "get"
},
{
"cat": "Life events",
"pts": 200,
"q": "Complete: ___ a flat (live there and pay every month)",
"a": "rent"
},
{
"cat": "Life events",
"pts": 300,
"q": "Name 4 things people often do when they turn eighteen.",
"a": "e.g. get a driving licence, open a bank account, leave home, apply to university"
},
{
"cat": "Family & stages",
"pts": 100,
"q": "A person between 13 and 19.",
"a": "a teenager"
},
{
"cat": "Family & stages",
"pts": 200,
"q": "A child with no brothers or sisters.",
"a": "an only child"
},
{
"cat": "Family & stages",
"pts": 300,
"q": "Explain \"in her late seventies\".",
"a": "about 77–79 years old"
},
{
"cat": "Use it!",
"pts": 100,
"q": "Polite or rude? Pushing in front of people in a queue.",
"a": "rude"
},
{
"cat": "Use it!",
"pts": 200,
"q": "Describing a photo: say where something is. (Two phrases)",
"a": "e.g. in the background, in the foreground, on the left, in the middle"
},
{
"cat": "Use it!",
"pts": 300,
"q": "Start an informal email to a friend and ask about their news.",
"a": "e.g. Hi Tom, How are you? / How's it going?"
}
],
"topics": [
"What will you do when you turn eighteen?",
"Something you have never done but would like to try",
"Is eighteen too young to leave home?",
"A family tradition you like",
"Polite and rude behaviour in Hungary",
"Your favourite childhood memory",
"Being an only child vs having brothers and sisters",
"Should teenagers have a part-time job or a bank account?",
"Have you ever met someone famous?",
"The best age to be"
],
"grammar": [
{
"l": "6.2",
"pt": "Present perfect",
"ok": "Marissa and Ian have just started their own business.",
"bad": "Marissa and Ian have just start their own business."
},
{
"l": "6.2",
"pt": "Present perfect + yet",
"ok": "Have you been to the post office yet?",
"bad": "Have you been to the post office already yet?"
},
{
"l": "6.2",
"pt": "Present perfect + just",
"ok": "Hannah has just applied to university.",
"bad": "Hannah has applied just to university."
},
{
"l": "6.2",
"pt": "Present perfect + already",
"ok": "I have already done a bungee jump.",
"bad": "I have already did a bungee jump."
},
{
"l": "6.2",
"pt": "Present perfect + since",
"ok": "We haven't seen her since Friday.",
"bad": "We haven't seen her for Friday."
},
{
"l": "6.2",
"pt": "Present perfect + for",
"ok": "Jack hasn't played volleyball for three weeks.",
"bad": "Jack hasn't played volleyball since three weeks."
},
{
"l": "6.2",
"pt": "Present perfect + since",
"ok": "I have wanted to be a teacher since I was a child.",
"bad": "I want to be a teacher since I was a child."
},
{
"l": "6.2",
"pt": "Present perfect + ever",
"ok": "Have you ever done a bungee jump?",
"bad": "Did you ever done a bungee jump?"
},
{
"l": "6.6",
"pt": "Present perfect vs past simple",
"ok": "I've never eaten sushi.",
"bad": "I've never ate sushi."
},
{
"l": "6.6",
"pt": "Present perfect vs past simple",
"ok": "We went to Spain last summer.",
"bad": "We have gone to Spain last summer."
},
{
"l": "6.6",
"pt": "Present perfect vs past simple",
"ok": "Have you ever been to London? – Yes, I went there in 2024.",
"bad": "Have you ever been to London? – Yes, I have been there in 2024."
},
{
"l": "6.6",
"pt": "Present perfect vs past simple",
"ok": "Who did you play with yesterday?",
"bad": "Who have you played with yesterday?"
},
{
"l": "6.6",
"pt": "Present perfect vs past simple",
"ok": "I have always wanted to go to Japan.",
"bad": "I have always want to go to Japan."
},
{
"l": "6.6",
"pt": "Present perfect vs past simple",
"ok": "We met them two years ago.",
"bad": "We have met them two years ago."
}
],
"notes": [
{
"l": "6.1",
"t": "text",
"w": "electrician, plumber, carpenter",
"en": "people who fix electricity / water pipes / make things from wood",
"hu": "villanyszerelő, vízvezeték-szerelő, asztalos"
},
{
"l": "6.3",
"t": "text",
"w": "ceremony",
"en": "a public or religious occasion with formal or traditional actions",
"hu": "ünnepség, szertartás"
},
{
"l": "6.3",
"t": "text",
"w": "kimono",
"en": "a traditional Japanese long robe",
"hu": "kimonó"
},
{
"l": "6.3",
"t": "name",
"w": "Coming of Age Day, land diving (Vanuatu)",
"en": "Japanese ceremony for 20-year-olds / a ceremony on Vanuatu where young men jump from a tower with vines on their legs",
"hu": "japán nagykorúsági nap / vanuatui „földre ugrás”"
},
{
"l": "6.3",
"t": "text",
"w": "school leavers",
"en": "young people who have just finished school",
"hu": "frissen végzettek"
},
{
"l": "6.3",
"t": "name",
"w": "Sunrise Ceremony",
"en": "a coming-of-age ceremony for young Apache girls",
"hu": "apacs beavatási szertartás"
},
{
"l": "6.4",
"t": "pron",
"w": "reunion",
"en": "a party for people who have not seen each other for a long time",
"hu": "(családi) összejövetel, találkozó",
"ipa": "/riːˈjuːniən/"
},
{
"l": "6.4",
"t": "text",
"w": "guidebook",
"en": "a book for tourists about a place",
"hu": "útikönyv",
"ipa": "/ˈɡaɪdbʊk/"
},
{
"l": "6.7",
"t": "idiom",
"w": "side by side",
"en": "close together and facing the same direction",
"hu": "egymás mellett"
},
{
"l": "6.7",
"t": "name",
"w": "Humanitas",
"en": "a care home in the Netherlands where students live with elderly people",
"hu": "holland idősotthon diáklakókkal"
},
{
"l": "6.8",
"t": "pron",
"w": "interpret",
"en": "to explain the meaning of something",
"hu": "értelmez",
"ipa": "/ɪnˈtɜːprət/"
},
{
"l": "6.8",
"t": "name",
"w": "Loch Lomond",
"en": "a large lake in Scotland",
"hu": "skót tó"
},
{
"l": "6.9",
"t": "text",
"w": "appropriate",
"en": "suitable for the situation",
"hu": "megfelelő, helyénvaló"
},
{
"l": "6.9",
"t": "text",
"w": "cognates / false friends",
"en": "words that look similar in two languages and mean the same / look similar but mean something different",
"hu": "rokon szavak / hamis barátok"
},
{
"l": "6.9",
"t": "name",
"w": "Duomo, Ponte Vecchio",
"en": "the cathedral and the famous old bridge in Florence",
"hu": "firenzei dóm és Ponte Vecchio"
},
{
"l": "6.11",
"t": "text",
"w": "kayak",
"en": "a small narrow boat",
"hu": "kajak",
"ipa": "/ˈkaɪæk/"
}
]
},
"7": {
"title": "Out of this world",
"toc": [
{
"code": "7.1",
"skill": "Vocabulary",
"title": "Space exploration",
"focus": "Vocabulary: Words and phrases about space exploration"
},
{
"code": "7.2",
"skill": "Grammar",
"title": "Second conditional",
"focus": "Grammar: Second conditional; unless"
},
{
"code": "7.3",
"skill": "Listening",
"title": "The rise and fall of Mars One",
"focus": "Strategy: Distinguishing different speakers"
},
{
"code": "7.4",
"skill": "Global skills",
"title": "Successful teamwork",
"focus": "Vocabulary: Words and phrases about teamwork"
},
{
"code": "7.5",
"skill": "Vocabulary",
"title": "What a great idea!",
"focus": "Vocabulary: Nouns, verbs and verb phrases about inventions"
},
{
"code": "7.6",
"skill": "Grammar",
"title": "Present and past simple passive",
"focus": "Grammar: Present and past simple passive"
},
{
"code": "7.7",
"skill": "Reading",
"title": "Space scientists: past and present",
"focus": "Vocabulary: Matching adverbs from the text to definitions; Strategy: Recognising and understanding paraphrasing"
},
{
"code": "7.8",
"skill": "Speaking",
"title": "Talking about how things work",
"focus": "Vocabulary: Useful language for instructions; Strategy: Using imperatives"
},
{
"code": "7.9",
"skill": "Writing",
"title": "A report to make a recommendation",
"focus": "Vocabulary: Useful language for paragraphing reports; Strategy: Writing headings"
},
{
"code": "7.10",
"skill": "Review",
"title": "Unit 7 Review",
"focus": "Unit 7 grammar and vocabulary revision"
},
{
"code": "7.11",
"skill": "Exam skills",
"title": "Unit 7 Exam skills",
"focus": "Exam strategies: Reading: thinking about different aspects of a text to help choose multiple-choice answers"
},
{
"code": "7.V360",
"skill": "Vision 360°",
"title": "Vision 360° – Unit 7",
"focus": "square: A talk about the Skylab space station star: A video documentary about satellites circle: An article about the history of space exploration triangle: A web page about food in space semicircle:"
},
{
"code": "7.C",
"skill": "Culture",
"title": "Ada Lovelace",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "survive",
"hu": "túlél",
"l": "7.1",
"c": "verb",
"d": "to stay alive in difficult conditions"
},
{
"w": "atmosphere",
"hu": "légkör",
"l": "7.1",
"c": "noun",
"d": "the air around a planet"
},
{
"w": "conditions",
"hu": "körülmények",
"l": "7.1",
"c": "noun",
"d": "the situation or environment in a place"
},
{
"w": "surface",
"hu": "felszín",
"l": "7.1",
"c": "noun",
"d": "the outside or top part of something"
},
{
"w": "breathe",
"hu": "lélegzik",
"l": "7.1",
"c": "verb",
"d": "to take air into your body and let it out"
},
{
"w": "explore",
"hu": "felfedez",
"l": "7.1",
"c": "verb",
"d": "to travel around a place to find out about it"
},
{
"w": "water supply",
"hu": "vízellátás",
"l": "7.1",
"c": "noun",
"d": "the water that is available for people to use"
},
{
"w": "astronaut",
"hu": "űrhajós",
"l": "7.1",
"c": "noun",
"d": "a person who travels into space"
},
{
"w": "gravity",
"hu": "gravitáció",
"l": "7.1",
"c": "noun",
"d": "the force that pulls things towards the ground"
},
{
"w": "challenging",
"hu": "kihívást jelentő",
"l": "7.1",
"c": "adj",
"d": "difficult in an interesting way"
},
{
"w": "mission",
"hu": "küldetés",
"l": "7.1",
"c": "noun",
"d": "an important journey or job, for example into space"
},
{
"w": "crew",
"hu": "legénység",
"l": "7.1",
"c": "noun",
"d": "the people who work on a ship, plane or spaceship"
},
{
"w": "spaceship",
"hu": "űrhajó",
"l": "7.1",
"c": "noun",
"d": "a vehicle that travels into space"
},
{
"w": "spacesuit",
"hu": "űrruha",
"l": "7.1",
"c": "noun",
"d": "special clothes astronauts wear in space"
},
{
"w": "step onto",
"hu": "rálép",
"l": "7.1",
"c": "phrasal verb",
"d": "to put your foot on a surface"
},
{
"w": "float",
"hu": "lebeg",
"l": "7.1",
"c": "verb",
"d": "to move slowly in the air or on water without falling"
},
{
"w": "solar system",
"hu": "naprendszer",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "the sun and all the planets that move around it"
},
{
"w": "satellite",
"hu": "műhold",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a machine sent into space that moves around the Earth"
},
{
"w": "asteroid",
"hu": "kisbolygó, aszteroida",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a large rock that moves around the sun"
},
{
"w": "space station",
"hu": "űrállomás",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a large spacecraft where astronauts live and work"
},
{
"w": "universe",
"hu": "világegyetem",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "everything that exists, including all the stars and planets"
},
{
"w": "launch",
"hu": "fellő, felbocsát",
"l": "7.1",
"c": "verb",
"x": "booster",
"d": "to send a rocket or spaceship into space"
},
{
"w": "orbit",
"hu": "kering; pálya",
"l": "7.1",
"c": "verb",
"x": "booster",
"d": "to move in a circle around a planet or star"
},
{
"w": "space shuttle",
"hu": "űrsikló",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a spacecraft that can fly into space and come back many times"
},
{
"w": "and all that",
"hu": "meg ilyesmi",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "and other similar things"
},
{
"w": "I mean…",
"hu": "Úgy értem…",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said when you explain what you said"
},
{
"w": "Oops!",
"hu": "Hoppá!",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said when you make a small mistake"
},
{
"w": "What about you?",
"hu": "És te?",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "asking someone the same question"
},
{
"w": "You know what?",
"hu": "Tudod, mi van?",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said before you tell someone something interesting"
},
{
"w": "You'll never believe it!",
"hu": "El sem fogod hinni!",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said before surprising news"
},
{
"w": "have an argument (with)",
"hu": "összevész (valakivel)",
"l": "7.4",
"c": "phrase",
"d": "to disagree angrily with someone"
},
{
"w": "be responsible for",
"hu": "felelős valamiért",
"l": "7.4",
"c": "phrase",
"d": "to have the job of doing or looking after something"
},
{
"w": "pay attention to",
"hu": "figyel valamire",
"l": "7.4",
"c": "phrase",
"d": "to watch, listen or think carefully about something"
},
{
"w": "show interest in",
"hu": "érdeklődést mutat valami iránt",
"l": "7.4",
"c": "phrase",
"d": "to show that you want to know more about something"
},
{
"w": "admit (a mistake)",
"hu": "beismer (hibát)",
"l": "7.4",
"c": "verb",
"d": "to say that you did something wrong"
},
{
"w": "give someone a hand",
"hu": "segít valakinek",
"l": "7.4",
"c": "phrase",
"d": "to help someone"
},
{
"w": "valuable",
"hu": "értékes",
"l": "7.4",
"c": "adj",
"d": "very useful or important"
},
{
"w": "support someone",
"hu": "támogat valakit",
"l": "7.4",
"c": "verb",
"d": "to help and encourage someone"
},
{
"w": "thermometer",
"hu": "hőmérő",
"l": "7.5",
"c": "noun",
"d": "an instrument that measures temperature"
},
{
"w": "powder",
"hu": "por (anyag)",
"l": "7.5",
"c": "noun",
"d": "a dry substance made of very small pieces"
},
{
"w": "Velcro",
"hu": "tépőzár",
"l": "7.5",
"c": "noun",
"d": "a material with tiny hooks used to close shoes and bags"
},
{
"w": "foam",
"hu": "hab(anyag)",
"l": "7.5",
"c": "noun",
"d": "a soft light material full of air, used in mattresses"
},
{
"w": "system",
"hu": "rendszer",
"l": "7.5",
"c": "noun",
"d": "a set of parts or methods that work together"
},
{
"w": "material",
"hu": "anyag",
"l": "7.5",
"c": "noun",
"d": "what something is made of"
},
{
"w": "stick",
"hu": "ragaszt, ragad",
"l": "7.5",
"c": "verb",
"d": "to fix one thing to another, for example with glue"
},
{
"w": "do research into",
"hu": "kutatást végez",
"l": "7.5",
"c": "phrase",
"d": "to study something carefully to find new facts"
},
{
"w": "contain",
"hu": "tartalmaz",
"l": "7.5",
"c": "verb",
"d": "to have something inside"
},
{
"w": "develop",
"hu": "kifejleszt",
"l": "7.5",
"c": "verb",
"d": "to make a new product or idea"
},
{
"w": "mix",
"hu": "összekever",
"l": "7.5",
"c": "verb",
"d": "to put different things together"
},
{
"w": "produce",
"hu": "gyárt, előállít",
"l": "7.5",
"c": "verb",
"d": "to make something, often in large numbers"
},
{
"w": "run tests",
"hu": "teszteket végez",
"l": "7.5",
"c": "phrase",
"d": "to test something to see if it works"
},
{
"w": "weigh",
"hu": "nyom (súly), mér",
"l": "7.5",
"c": "verb",
"d": "to have a certain weight; to measure how heavy something is"
},
{
"w": "discover",
"hu": "felfedez",
"l": "7.5",
"c": "verb",
"d": "to find something for the first time"
},
{
"w": "invent",
"hu": "feltalál",
"l": "7.5",
"c": "verb",
"d": "to make or design something that did not exist before"
},
{
"w": "wearable",
"hu": "viselhető",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "that you can wear"
},
{
"w": "reliable",
"hu": "megbízható",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "that you can trust to work well"
},
{
"w": "innovative",
"hu": "újító, innovatív",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "new and original"
},
{
"w": "portable",
"hu": "hordozható",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "easy to carry"
},
{
"w": "effective",
"hu": "hatékony",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "producing the result you want"
},
{
"w": "convenient",
"hu": "kényelmes, praktikus",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "useful, easy or quick to do"
},
{
"w": "engineer",
"hu": "mérnök",
"l": "7.5",
"c": "noun",
"x": "booster",
"d": "a person who designs machines, roads or buildings"
},
{
"w": "experiment",
"hu": "kísérlet",
"l": "7.5",
"c": "noun",
"x": "booster",
"d": "a scientific test to find out something"
},
{
"w": "hard-working",
"hu": "szorgalmas",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "working with a lot of effort"
},
{
"w": "IT technician",
"hu": "informatikus, rendszergazda",
"l": "7.5",
"c": "noun",
"x": "booster",
"d": "a person whose job is to fix computers"
},
{
"w": "useful",
"hu": "hasznos",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "helping you to do something"
},
{
"w": "successfully",
"hu": "sikeresen",
"l": "7.7",
"c": "adv",
"d": "in a way that works well"
},
{
"w": "luckily",
"hu": "szerencsére",
"l": "7.7",
"c": "adv",
"d": "because of good luck"
},
{
"w": "sadly",
"hu": "sajnos",
"l": "7.7",
"c": "adv",
"d": "unfortunately; it makes me sad that…"
},
{
"w": "mainly",
"hu": "főleg",
"l": "7.7",
"c": "adv",
"d": "mostly"
},
{
"w": "hopefully",
"hu": "remélhetőleg",
"l": "7.7",
"c": "adv",
"d": "I hope that…"
},
{
"w": "completely",
"hu": "teljesen",
"l": "7.7",
"c": "adv",
"d": "totally"
},
{
"w": "scroll up / down",
"hu": "felfelé / lefelé görget",
"l": "7.8",
"c": "phrase",
"d": "to move a page on a screen up or down"
}
],
"jeopardy": [
{
"cat": "Second conditional",
"pts": 100,
"q": "Complete: \"If I ___ (be) an astronaut, I would go to Mars.\"",
"a": "were / was"
},
{
"cat": "Second conditional",
"pts": 200,
"q": "First or second? \"If I won a million, I would buy a house.\"",
"a": "second conditional"
},
{
"cat": "Second conditional",
"pts": 300,
"q": "Rewrite with unless: \"If you don't hurry, you'll miss the bus.\"",
"a": "Unless you hurry, you'll miss the bus."
},
{
"cat": "Passive",
"pts": 100,
"q": "Passive or active? \"The phone was invented in 1876.\"",
"a": "passive"
},
{
"cat": "Passive",
"pts": 200,
"q": "Make it passive: \"They sell tickets online.\"",
"a": "Tickets are sold online."
},
{
"cat": "Passive",
"pts": 300,
"q": "Make it passive (past): \"Scientists discovered a new planet.\"",
"a": "A new planet was discovered (by scientists)."
},
{
"cat": "Space",
"pts": 100,
"q": "What do astronauts wear in space?",
"a": "a spacesuit"
},
{
"cat": "Space",
"pts": 200,
"q": "The force that pulls things down to the ground.",
"a": "gravity"
},
{
"cat": "Space",
"pts": 300,
"q": "Name 3 things that make life on the moon challenging.",
"a": "e.g. no atmosphere, can't breathe, no water supply, rocky surface, low gravity"
},
{
"cat": "Inventions",
"pts": 100,
"q": "You use it to check your temperature.",
"a": "a thermometer"
},
{
"cat": "Inventions",
"pts": 200,
"q": "It closes your shoes or bag without laces or buttons.",
"a": "Velcro"
},
{
"cat": "Inventions",
"pts": 300,
"q": "Name 3 verbs about inventing or making new products.",
"a": "e.g. invent, discover, develop, produce, run tests, do research"
},
{
"cat": "Use it!",
"pts": 100,
"q": "Give an instruction with an imperative: how to turn on a speaker.",
"a": "e.g. Press the button. / Turn it on."
},
{
"cat": "Use it!",
"pts": 200,
"q": "Teamwork: what does \"give someone a hand\" mean?",
"a": "help someone"
},
{
"cat": "Use it!",
"pts": 300,
"q": "Name 3 adverbs from Unit 7 (e.g. luckily…).",
"a": "e.g. sadly, mainly, hopefully, completely, successfully"
}
],
"topics": [
"Would you go to Mars if you could?",
"If you could invent something, what would it be?",
"The most important invention ever",
"What makes a good team member?",
"Life in space: what would you miss most?",
"If you were invisible for a day…",
"A gadget you couldn't live without",
"Is space exploration a waste of money?",
"A TV show or website that teaches you something",
"An argument in a team: how do you solve it?"
],
"grammar": [
{
"l": "7.2",
"pt": "Second conditional",
"ok": "If I had more time, I would ask him.",
"bad": "If I would have more time, I would ask him."
},
{
"l": "7.2",
"pt": "Second conditional",
"ok": "If we moved to another city, I would miss my friends.",
"bad": "If we move to another city, I would miss my friends."
},
{
"l": "7.2",
"pt": "Second conditional",
"ok": "I could lend you some money if I had some.",
"bad": "I could lend you some money if I would have some."
},
{
"l": "7.2",
"pt": "Second conditional",
"ok": "If he had a licence, he could drive.",
"bad": "If he has a licence, he could drive."
},
{
"l": "7.2",
"pt": "Second conditional",
"ok": "If it weren't rainy and cold, we wouldn't stay at home.",
"bad": "If it isn't rainy and cold, we wouldn't stay at home."
},
{
"l": "7.2",
"pt": "Second conditional",
"ok": "He would get good grades if he worked hard.",
"bad": "He would get good grades if he would work hard."
},
{
"l": "7.2",
"pt": "Second conditional",
"ok": "If I were you, I would apply.",
"bad": "If I am you, I would apply."
},
{
"l": "7.2",
"pt": "unless",
"ok": "Unless you hurry, you'll miss the bus.",
"bad": "Unless you don't hurry, you'll miss the bus."
},
{
"l": "7.6",
"pt": "Past simple passive",
"ok": "Computers were first bought by our school in 2001.",
"bad": "Computers was first bought by our school in 2001."
},
{
"l": "7.6",
"pt": "Past simple passive",
"ok": "The whole pizza was eaten by my brother.",
"bad": "The whole pizza was ate by my brother."
},
{
"l": "7.6",
"pt": "Present simple passive",
"ok": "Wooden furniture is produced by my dad's company.",
"bad": "Wooden furniture is produce by my dad's company."
},
{
"l": "7.6",
"pt": "Present simple passive",
"ok": "Piano lessons are given by Mrs Brown every Monday.",
"bad": "Piano lessons are gave by Mrs Brown every Monday."
},
{
"l": "7.6",
"pt": "Past simple passive",
"ok": "These jeans were designed by a famous actor.",
"bad": "These jeans designed by a famous actor."
},
{
"l": "7.6",
"pt": "Past simple passive",
"ok": "A few new roads were built last year.",
"bad": "A few new roads were build last year."
},
{
"l": "7.6",
"pt": "Present simple passive",
"ok": "Data from lots of sources is looked at by scientists.",
"bad": "Data from lots of sources is looking at by scientists."
}
],
"notes": [
{
"l": "7.1",
"t": "pron",
"w": "astronaut / atmosphere",
"en": "key words of the lesson",
"hu": "űrhajós / légkör",
"ipa": "/ˈæstrənɔːt/ /ˈætməsfɪə/"
},
{
"l": "7.1",
"t": "pron",
"w": "breathe / surface",
"en": "breathe (verb) ≠ breath /breθ/ (noun)",
"hu": "lélegzik / felszín",
"ipa": "/briːð/ /ˈsɜːfɪs/"
},
{
"l": "7.1",
"t": "text",
"w": "moonwalk",
"en": "walking on the surface of the moon",
"hu": "holdséta"
},
{
"l": "7.2",
"t": "text",
"w": "imaginary",
"en": "not real, existing only in your mind",
"hu": "képzeletbeli"
},
{
"l": "7.4",
"t": "pron",
"w": "lettuce",
"en": "a green salad plant",
"hu": "saláta (fejes)",
"ipa": "/ˈletɪs/"
},
{
"l": "7.4",
"t": "text",
"w": "pinsetter",
"en": "a person (in the past) who put bowling pins back up",
"hu": "tekebábu-állító",
"ipa": "/ˈpɪnsetə/"
},
{
"l": "7.4",
"t": "name",
"w": "Traveleyes",
"en": "a travel company for blind and sighted people travelling together",
"hu": "vak és látó utazókat szervező iroda"
},
{
"l": "7.5",
"t": "name",
"w": "George de Mestral, Marie Curie, Percy Spencer",
"en": "inventor of Velcro / scientist who discovered radium / inventor of the microwave oven",
"hu": "a tépőzár feltalálója / rádium felfedezője / a mikrohullámú sütő feltalálója"
},
{
"l": "7.6",
"t": "pron",
"w": "auction",
"en": "a public sale where things go to the person who offers the most money",
"hu": "árverés",
"ipa": "/ˈɔːkʃn/"
},
{
"l": "7.7",
"t": "text",
"w": "synonym",
"en": "a word with the same meaning as another word",
"hu": "szinonima"
},
{
"l": "7.7",
"t": "text",
"w": "space junk",
"en": "old pieces of rockets and satellites that float around the Earth",
"hu": "űrszemét"
},
{
"l": "7.7",
"t": "name",
"w": "Jack Swigert, Apollo 13",
"en": "an astronaut on the 1970 Apollo 13 mission (\"Houston, we have a problem\")",
"hu": "az Apollo–13 űrhajósa"
},
{
"l": "7.8",
"t": "text",
"w": "passcode",
"en": "a secret number you enter to unlock a phone or tablet",
"hu": "feloldókód"
},
{
"l": "7.9",
"t": "name",
"w": "Interstellar",
"en": "a science fiction film (2014) about space travel",
"hu": "sci-fi film"
},
{
"l": "7.11",
"t": "pron",
"w": "persuade",
"en": "to make somebody do something by giving them good reasons",
"hu": "meggyőz",
"ipa": "/pəˈsweɪd/"
},
{
"l": "7.11",
"t": "text",
"w": "orbit",
"en": "to move in a curved path around a planet or star",
"hu": "kering (pálya)"
},
{
"l": "7.11",
"t": "text",
"w": "driverless car",
"en": "a car that drives itself",
"hu": "önvezető autó"
},
{
"l": "7.V360",
"t": "pron",
"w": "satellite",
"en": "an electronic device sent into space to travel around the Earth",
"hu": "műhold",
"ipa": "/ˈsætəlaɪt/"
},
{
"l": "7.C",
"t": "text",
"w": "host (v), be elected, vote, conduct",
"en": "to organise an event / to be chosen by voting / to choose in an election / to lead (music or an experiment)",
"hu": "házigazdaként rendez, megválasztják, szavaz, vezényel/végez"
}
]
},
"8": {
"title": "Making money",
"toc": [
{
"code": "8.1",
"skill": "Vocabulary",
"title": "Summer jobs",
"focus": "Vocabulary: Words and phrases about part-time jobs"
},
{
"code": "8.2",
"skill": "Grammar",
"title": "Past perfect",
"focus": "Grammar: Past perfect"
},
{
"code": "8.3",
"skill": "Listening",
"title": "Jobs of the past",
"focus": "Strategy: Use visual clues to help understanding"
},
{
"code": "8.4",
"skill": "Global skills",
"title": "Working to your strengths",
"focus": "Vocabulary: Words to describe personal strengths"
},
{
"code": "8.5",
"skill": "Vocabulary",
"title": "I'll do it later …",
"focus": "Vocabulary: Phrasal verbs"
},
{
"code": "8.6",
"skill": "Grammar",
"title": "Reported speech",
"focus": "Grammar: Reported speech"
},
{
"code": "8.7",
"skill": "Reading",
"title": "Dream job",
"focus": "Vocabulary: Matching words from the text to definitions; Strategy: Recognising audience"
},
{
"code": "8.8",
"skill": "Speaking",
"title": "Comparing photos",
"focus": "Vocabulary: Useful language for conversation fillers and comparing photos; Strategy: Paraphrasing unknown words"
},
{
"code": "8.9",
"skill": "Writing",
"title": "An application email for a summer job",
"focus": "Vocabulary: Useful phrases for writing a job application; Strategy: Selecting appropriate vocabulary for the context"
},
{
"code": "8.10",
"skill": "Review",
"title": "Unit 8 Review",
"focus": "Unit 8 grammar and vocabulary revision"
},
{
"code": "8.11",
"skill": "Exam skills",
"title": "Unit 8 Exam skills",
"focus": "Exam strategies: Listening: listening for gist"
},
{
"code": "8.C",
"skill": "Culture",
"title": "UK bank notes",
"focus": "Culture lesson"
}
],
"words": [
{
"w": "creative",
"hu": "kreatív",
"l": "8.1",
"c": "adj",
"d": "good at making new things or having new ideas"
},
{
"w": "stressful",
"hu": "stresszes",
"l": "8.1",
"c": "adj",
"d": "making you feel worried and under pressure"
},
{
"w": "shop assistant",
"hu": "eladó",
"l": "8.1",
"c": "noun",
"d": "a person who serves customers in a shop"
},
{
"w": "lifeguard",
"hu": "úszómester, vízimentő",
"l": "8.1",
"c": "noun",
"d": "a person whose job is to keep swimmers safe"
},
{
"w": "part-time job",
"hu": "részmunkaidős állás",
"l": "8.1",
"c": "noun",
"d": "a job you do for only some hours a week"
},
{
"w": "tiring",
"hu": "fárasztó",
"l": "8.1",
"c": "adj",
"d": "making you feel tired"
},
{
"w": "serve customers",
"hu": "vevőket szolgál ki",
"l": "8.1",
"c": "collocation",
"d": "to help people who buy things in a shop or café"
},
{
"w": "work in a team",
"hu": "csapatban dolgozik",
"l": "8.1",
"c": "collocation",
"d": "to work together with other people"
},
{
"w": "be on your feet",
"hu": "egész nap talpon van",
"l": "8.1",
"c": "phrase",
"d": "to stand or walk for a long time"
},
{
"w": "earn (money)",
"hu": "keres (pénzt)",
"l": "8.1",
"c": "verb",
"d": "to get money for work"
},
{
"w": "on the checkout",
"hu": "a kasszánál",
"l": "8.1",
"c": "phrase",
"d": "at the place in a shop where you pay"
},
{
"w": "look after",
"hu": "vigyáz valakire, gondoz",
"l": "8.1",
"c": "phrasal verb",
"d": "to take care of someone or something"
},
{
"w": "work from home",
"hu": "otthonról dolgozik",
"l": "8.1",
"c": "phrase",
"d": "to do your job at home, not in an office"
},
{
"w": "handmade goods",
"hu": "kézzel készült termékek",
"l": "8.1",
"c": "noun",
"d": "things made by hand, not by a machine"
},
{
"w": "take orders",
"hu": "rendelést felvesz",
"l": "8.1",
"c": "collocation",
"d": "to write down what customers want in a restaurant"
},
{
"w": "apply for a job vacancy",
"hu": "megpályáz egy állást",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to ask officially for a job that is available"
},
{
"w": "get work experience",
"hu": "munkatapasztalatot szerez",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to work for a short time to learn about a job"
},
{
"w": "write a CV",
"hu": "önéletrajzot ír",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to write a document about your education and experience"
},
{
"w": "look for a job",
"hu": "állást keres",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to try to find a job"
},
{
"w": "work long hours",
"hu": "sokat dolgozik, hosszú a munkaideje",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to work many hours a day"
},
{
"w": "sign a contract",
"hu": "szerződést aláír",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to write your name on an official work agreement"
},
{
"w": "get on well with colleagues",
"hu": "jól kijön a kollégákkal",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to have a friendly relationship with the people you work with"
},
{
"w": "get time off",
"hu": "szabadságot kap",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to have free days when you don't work"
},
{
"w": "accept a job offer",
"hu": "elfogad egy állásajánlatot",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to say yes when someone offers you a job"
},
{
"w": "employ someone",
"hu": "alkalmaz valakit",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to pay someone to work for you"
},
{
"w": "interview someone for a job",
"hu": "állásinterjút készít valakivel",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to ask someone questions to decide if they get a job"
},
{
"w": "lose your job",
"hu": "elveszíti az állását",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to stop having a job because your employer ends it"
},
{
"w": "offer someone a job",
"hu": "állást ajánl valakinek",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to say that you want someone to work for you"
},
{
"w": "prepare for a job interview",
"hu": "felkészül egy állásinterjúra",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to get ready for the questions in a job interview"
},
{
"w": "train someone to do a job",
"hu": "betanít valakit",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to teach someone the skills for a job"
},
{
"w": "I reckon",
"hu": "szerintem",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "I think"
},
{
"w": "give it a go",
"hu": "kipróbálja",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "to try something"
},
{
"w": "at the end of the day",
"hu": "végső soron",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "when everything is considered"
},
{
"w": "be such a pain",
"hu": "nagyon idegesítő",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "to be very annoying"
},
{
"w": "isn't really my thing",
"hu": "nem igazán az én világom",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "I don't really like it"
},
{
"w": "focused",
"hu": "fókuszált, összpontosító",
"l": "8.4",
"c": "adj",
"d": "giving all your attention to one thing"
},
{
"w": "organised",
"hu": "szervezett",
"l": "8.4",
"c": "adj",
"d": "good at planning things"
},
{
"w": "team leader",
"hu": "csapatvezető",
"l": "8.4",
"c": "noun",
"d": "a person who tells a team what to do"
},
{
"w": "sociable",
"hu": "társaságkedvelő",
"l": "8.4",
"c": "adj",
"d": "friendly and enjoying being with other people"
},
{
"w": "reliable",
"hu": "megbízható",
"l": "8.4",
"c": "adj",
"d": "a person you can always trust and depend on"
},
{
"w": "confident",
"hu": "magabiztos",
"l": "8.4",
"c": "adj",
"d": "sure of yourself and your abilities"
},
{
"w": "write down",
"hu": "leír, felír",
"l": "8.5",
"c": "phrasal verb",
"d": "to write something on paper"
},
{
"w": "hang up",
"hu": "leteszi (a telefont)",
"l": "8.5",
"c": "phrasal verb",
"d": "to end a phone call"
},
{
"w": "turn up",
"hu": "megjelenik, felbukkan",
"l": "8.5",
"c": "phrasal verb",
"d": "to arrive, often without planning"
},
{
"w": "give up",
"hu": "feladja, abbahagyja",
"l": "8.5",
"c": "phrasal verb",
"d": "to stop trying to do something"
},
{
"w": "go by",
"hu": "elmúlik (idő)",
"l": "8.5",
"c": "phrasal verb",
"d": "(of time) to pass"
},
{
"w": "run out of",
"hu": "kifogy valamiből",
"l": "8.5",
"c": "phrasal verb",
"d": "to have no more of something"
},
{
"w": "put off",
"hu": "elhalaszt",
"l": "8.5",
"c": "phrasal verb",
"d": "to change something to a later time"
},
{
"w": "work out",
"hu": "jól alakul, sikerül",
"l": "8.5",
"c": "phrasal verb",
"d": "to develop in a successful way"
},
{
"w": "come round",
"hu": "átjön, meglátogat",
"l": "8.5",
"c": "phrasal verb",
"d": "to visit someone at their home"
},
{
"w": "hear from",
"hu": "hírt kap valakitől",
"l": "8.5",
"c": "phrasal verb",
"d": "to get a message or call from someone"
},
{
"w": "get on with",
"hu": "halad valamivel",
"l": "8.5",
"c": "phrasal verb",
"d": "to make progress with something"
},
{
"w": "hand over",
"hu": "átad",
"l": "8.5",
"c": "phrasal verb",
"d": "to give something officially to someone"
},
{
"w": "carry out",
"hu": "elvégez, végrehajt",
"l": "8.5",
"c": "phrasal verb",
"d": "to do a task"
},
{
"w": "take on",
"hu": "elvállal",
"l": "8.5",
"c": "phrasal verb",
"d": "to agree to do a job or a responsibility"
},
{
"w": "last-minute",
"hu": "utolsó pillanatos",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "done at the latest possible time"
},
{
"w": "dull",
"hu": "unalmas",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "boring"
},
{
"w": "sensible",
"hu": "megfontolt, értelmes",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "practical and showing good judgement"
},
{
"w": "honest",
"hu": "őszinte",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "telling the truth"
},
{
"w": "well-organised",
"hu": "jól szervezett",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "good at planning and keeping things in order"
},
{
"w": "caretaker",
"hu": "gondnok",
"l": "8.7",
"c": "noun",
"d": "a person whose job is to look after a building"
},
{
"w": "remote",
"hu": "távoli, elszigetelt",
"l": "8.7",
"c": "adj",
"d": "far away from towns and other people"
},
{
"w": "rough",
"hu": "viharos, zord (tenger)",
"l": "8.7",
"c": "adj",
"d": "(of the sea) with big waves because of strong wind"
},
{
"w": "sandy",
"hu": "homokos",
"l": "8.7",
"c": "adj",
"d": "covered with sand"
},
{
"w": "be fed up with",
"hu": "elege van valamiből",
"l": "8.7",
"c": "phrase",
"d": "to be bored and unhappy with something"
}
],
"jeopardy": [
{
"cat": "Past perfect",
"pts": 100,
"q": "Form of the past perfect.",
"a": "had + past participle"
},
{
"cat": "Past perfect",
"pts": 200,
"q": "Complete: \"When I arrived, the film ___ (already / start).\"",
"a": "had already started"
},
{
"cat": "Past perfect",
"pts": 300,
"q": "Which happened first? \"When we got there, the bus had left.\"",
"a": "The bus left first."
},
{
"cat": "Reported speech",
"pts": 100,
"q": "Report: \"I'm tired,\" she said. → She said she …",
"a": "was tired"
},
{
"cat": "Reported speech",
"pts": 200,
"q": "Report: \"We will help,\" they said. → They said they …",
"a": "would help"
},
{
"cat": "Reported speech",
"pts": 300,
"q": "Report: \"I can't come today,\" he told me.",
"a": "He told me (that) he couldn't come that day."
},
{
"cat": "Jobs",
"pts": 100,
"q": "A person who watches swimmers and keeps them safe.",
"a": "a lifeguard"
},
{
"cat": "Jobs",
"pts": 200,
"q": "Explain \"part-time job\".",
"a": "a job you do for only some hours or days a week"
},
{
"cat": "Jobs",
"pts": 300,
"q": "Name 3 adjectives to describe a job.",
"a": "e.g. creative, stressful, tiring, interesting"
},
{
"cat": "Phrasal verbs",
"pts": 100,
"q": "End a phone call: hang ___",
"a": "up"
},
{
"cat": "Phrasal verbs",
"pts": 200,
"q": "Change something to a later time: put ___",
"a": "off"
},
{
"cat": "Phrasal verbs",
"pts": 300,
"q": "We've ___ milk. (We have none left.)",
"a": "run out of"
},
{
"cat": "Use it!",
"pts": 100,
"q": "A person you can always depend on is …",
"a": "reliable"
},
{
"cat": "Use it!",
"pts": 200,
"q": "You don't know the word \"ladder\". How can you paraphrase it?",
"a": "e.g. It's a thing you climb to reach high places."
},
{
"cat": "Use it!",
"pts": 300,
"q": "Start a job application email formally.",
"a": "Dear Sir or Madam, / Dear Mr/Ms …"
}
],
"topics": [
"Your dream part-time job",
"Would you rather work in a shop or a café?",
"A job you would never do",
"Your biggest strength",
"Should teenagers work in the summer?",
"Do you leave things to the last minute?",
"Jobs that won't exist in 20 years",
"Working from home: pros and cons",
"The best excuse you have ever heard (report it!)",
"An office you would love to work in"
],
"grammar": [
{
"l": "8.2",
"pt": "Past perfect",
"ok": "When we arrived, the train had left.",
"bad": "When we arrived, the train has left."
},
{
"l": "8.2",
"pt": "Past perfect",
"ok": "He didn't get a good mark because he hadn't studied.",
"bad": "He didn't get a good mark because he didn't studied."
},
{
"l": "8.2",
"pt": "Past perfect",
"ok": "When she called, I had already heard the news.",
"bad": "When she called, I had already hear the news."
},
{
"l": "8.2",
"pt": "Past perfect",
"ok": "She answered after he had already sent three messages.",
"bad": "She answered after he had already send three messages."
},
{
"l": "8.2",
"pt": "Past perfect",
"ok": "I missed the class because I had forgotten my alarm.",
"bad": "I missed the class because I have forgotten my alarm."
},
{
"l": "8.2",
"pt": "Past perfect",
"ok": "There was no milk because we'd drunk it all for breakfast.",
"bad": "There was no milk because we'd drank it all for breakfast."
},
{
"l": "8.2",
"pt": "Past perfect",
"ok": "We were tired because we hadn't slept much.",
"bad": "We were tired because we hadn't sleep much."
},
{
"l": "8.6",
"pt": "Reported speech",
"ok": "He said he was looking for a computer store.",
"bad": "He said he is looking for a computer store."
},
{
"l": "8.6",
"pt": "Reported speech",
"ok": "They said that they had never been abroad.",
"bad": "They said that they have never been abroad."
},
{
"l": "8.6",
"pt": "Reported speech",
"ok": "He told me he had saved £100 in March.",
"bad": "He said me he had saved £100 in March."
},
{
"l": "8.6",
"pt": "Reported speech",
"ok": "He said he hadn't tried a vegan pizza yet.",
"bad": "He said he didn't tried a vegan pizza yet."
},
{
"l": "8.6",
"pt": "Reported speech",
"ok": "He said that he had seen Brittany the day before.",
"bad": "He said that he had seen Brittany yesterday before."
},
{
"l": "8.6",
"pt": "Reported speech",
"ok": "She said they were going to the cinema that week.",
"bad": "She said they are going to the cinema this week."
},
{
"l": "8.6",
"pt": "said vs told",
"ok": "She told us that the test was easy.",
"bad": "She said us that the test was easy."
}
],
"notes": [
{
"l": "8.2",
"t": "text",
"w": "sunburned",
"en": "red and painful skin from too much sun",
"hu": "leégett"
},
{
"l": "8.3",
"t": "text",
"w": "lamplighter",
"en": "a person who lit the street lamps in the past",
"hu": "lámpagyújtogató",
"ipa": "/ˈlæmplaɪtə/"
},
{
"l": "8.3",
"t": "text",
"w": "tester",
"en": "a person whose job is to test products",
"hu": "tesztelő",
"ipa": "/ˈtestə/"
},
{
"l": "8.3",
"t": "text",
"w": "coracle",
"en": "a small round boat made of wood and animal skin",
"hu": "kerek csónak (coracle)"
},
{
"l": "8.4",
"t": "name",
"w": "Judith Viorst",
"en": "American writer and journalist (quote about self-control)",
"hu": "amerikai írónő"
},
{
"l": "8.5",
"t": "culture",
"w": "Frank Lloyd Wright",
"en": "An American architect (1867–1959); about 1,000 buildings, 8 on the UNESCO World Heritage list.",
"hu": "amerikai építész"
},
{
"l": "8.5",
"t": "text",
"w": "procrastinate",
"en": "to leave things you should do until later",
"hu": "halogat"
},
{
"l": "8.5",
"t": "name",
"w": "Fallingwater, Kaufmann",
"en": "a famous house over a waterfall designed by Frank Lloyd Wright for the Kaufmann family",
"hu": "Vízesésház (F. L. Wright)"
},
{
"l": "8.6",
"t": "text",
"w": "colleague / excuse",
"en": "a person you work with / a reason you give for not doing something",
"hu": "kolléga / kifogás"
},
{
"l": "8.6",
"t": "text",
"w": "multitasking",
"en": "doing several things at the same time",
"hu": "párhuzamos feladatvégzés"
},
{
"l": "8.7",
"t": "culture",
"w": "Bardsey Island, Hamilton Island",
"en": "Two island caretaker jobs: Bardsey (Wales) – rough climate, cold, strong winds; Hamilton (Australia) – sunny, tourist island with an airport and hotels.",
"hu": "két szigetgondnoki állás"
},
{
"l": "8.7",
"t": "text",
"w": "snorkelling",
"en": "swimming with a mask and a tube to look underwater",
"hu": "sznorkelezés"
},
{
"l": "8.7",
"t": "text",
"w": "postie",
"en": "(informal) a person who delivers letters",
"hu": "postás"
},
{
"l": "8.8",
"t": "idiom",
"w": "on the tip of your tongue",
"en": "you know a word but can't remember it right now",
"hu": "a nyelvem hegyén van"
},
{
"l": "8.10",
"t": "text",
"w": "town crier",
"en": "in the past, a man who walked through the streets shouting important news",
"hu": "kikiáltó"
},
{
"l": "8.11",
"t": "name",
"w": "Reykjavik",
"en": "the capital and largest city of Iceland",
"hu": "Reykjavík"
}
]
}
}

export const IRREGULAR = [
{
"v": "be",
"ps": "was / were",
"pp": "been",
"hu": "van"
},
{
"v": "become",
"ps": "became",
"pp": "become",
"hu": "válik valamivé"
},
{
"v": "begin",
"ps": "began",
"pp": "begun",
"hu": "kezd"
},
{
"v": "bend",
"ps": "bent",
"pp": "bent",
"hu": "hajlít"
},
{
"v": "bite",
"ps": "bit",
"pp": "bitten",
"hu": "harap"
},
{
"v": "blow",
"ps": "blew",
"pp": "blown",
"hu": "fúj"
},
{
"v": "break",
"ps": "broke",
"pp": "broken",
"hu": "tör"
},
{
"v": "bring",
"ps": "brought",
"pp": "brought",
"hu": "hoz"
},
{
"v": "build",
"ps": "built",
"pp": "built",
"hu": "épít"
},
{
"v": "burn",
"ps": "burned / burnt",
"pp": "burned / burnt",
"hu": "ég, éget"
},
{
"v": "buy",
"ps": "bought",
"pp": "bought",
"hu": "vesz"
},
{
"v": "can",
"ps": "could",
"pp": "been able to",
"hu": "tud (képes)"
},
{
"v": "catch",
"ps": "caught",
"pp": "caught",
"hu": "elkap, elér"
},
{
"v": "choose",
"ps": "chose",
"pp": "chosen",
"hu": "választ"
},
{
"v": "come",
"ps": "came",
"pp": "come",
"hu": "jön"
},
{
"v": "cost",
"ps": "cost",
"pp": "cost",
"hu": "kerül (pénzbe)"
},
{
"v": "cut",
"ps": "cut",
"pp": "cut",
"hu": "vág"
},
{
"v": "do",
"ps": "did",
"pp": "done",
"hu": "csinál"
},
{
"v": "draw",
"ps": "drew",
"pp": "drawn",
"hu": "rajzol"
},
{
"v": "drink",
"ps": "drank",
"pp": "drunk",
"hu": "iszik"
},
{
"v": "drive",
"ps": "drove",
"pp": "driven",
"hu": "vezet (autót)"
},
{
"v": "eat",
"ps": "ate",
"pp": "eaten",
"hu": "eszik"
},
{
"v": "fall",
"ps": "fell",
"pp": "fallen",
"hu": "esik"
},
{
"v": "feel",
"ps": "felt",
"pp": "felt",
"hu": "érez"
},
{
"v": "fight",
"ps": "fought",
"pp": "fought",
"hu": "harcol, verekszik"
},
{
"v": "find",
"ps": "found",
"pp": "found",
"hu": "talál"
},
{
"v": "fly",
"ps": "flew",
"pp": "flown",
"hu": "repül"
},
{
"v": "forget",
"ps": "forgot",
"pp": "forgotten",
"hu": "elfelejt"
},
{
"v": "get",
"ps": "got",
"pp": "got",
"hu": "kap, lesz"
},
{
"v": "give",
"ps": "gave",
"pp": "given",
"hu": "ad"
},
{
"v": "grow",
"ps": "grew",
"pp": "grown",
"hu": "nő, termeszt"
},
{
"v": "hang",
"ps": "hung",
"pp": "hung",
"hu": "akaszt, lóg"
},
{
"v": "have",
"ps": "had",
"pp": "had",
"hu": "van neki"
},
{
"v": "hear",
"ps": "heard",
"pp": "heard",
"hu": "hall"
},
{
"v": "hide",
"ps": "hid",
"pp": "hidden",
"hu": "elrejt, elbújik"
},
{
"v": "hit",
"ps": "hit",
"pp": "hit",
"hu": "üt"
},
{
"v": "keep",
"ps": "kept",
"pp": "kept",
"hu": "tart, megtart"
},
{
"v": "know",
"ps": "knew",
"pp": "known",
"hu": "tud, ismer"
},
{
"v": "lay",
"ps": "laid",
"pp": "laid",
"hu": "lefektet, megterít"
},
{
"v": "lead",
"ps": "led",
"pp": "led",
"hu": "vezet"
},
{
"v": "learn",
"ps": "learned / learnt",
"pp": "learned / learnt",
"hu": "tanul"
},
{
"v": "leave",
"ps": "left",
"pp": "left",
"hu": "elhagy, elmegy"
},
{
"v": "lend",
"ps": "lent",
"pp": "lent",
"hu": "kölcsönad"
},
{
"v": "lose",
"ps": "lost",
"pp": "lost",
"hu": "elveszít"
},
{
"v": "make",
"ps": "made",
"pp": "made",
"hu": "csinál, készít"
},
{
"v": "mean",
"ps": "meant",
"pp": "meant",
"hu": "jelent"
},
{
"v": "meet",
"ps": "met",
"pp": "met",
"hu": "találkozik"
},
{
"v": "pay",
"ps": "paid",
"pp": "paid",
"hu": "fizet"
},
{
"v": "put",
"ps": "put",
"pp": "put",
"hu": "tesz"
},
{
"v": "read",
"ps": "read",
"pp": "read",
"hu": "olvas"
},
{
"v": "ride",
"ps": "rode",
"pp": "ridden",
"hu": "lovagol, biciklizik"
},
{
"v": "ring",
"ps": "rang",
"pp": "rung",
"hu": "cseng, felhív"
},
{
"v": "run",
"ps": "ran",
"pp": "run",
"hu": "fut"
},
{
"v": "say",
"ps": "said",
"pp": "said",
"hu": "mond"
},
{
"v": "see",
"ps": "saw",
"pp": "seen",
"hu": "lát"
},
{
"v": "sell",
"ps": "sold",
"pp": "sold",
"hu": "elad"
},
{
"v": "send",
"ps": "sent",
"pp": "sent",
"hu": "küld"
},
{
"v": "set",
"ps": "set",
"pp": "set",
"hu": "beállít, lenyugszik"
},
{
"v": "shake",
"ps": "shook",
"pp": "shaken",
"hu": "ráz"
},
{
"v": "shine",
"ps": "shone",
"pp": "shone",
"hu": "ragyog, süt"
},
{
"v": "shoot",
"ps": "shot",
"pp": "shot",
"hu": "lő"
},
{
"v": "show",
"ps": "showed",
"pp": "shown / showed",
"hu": "mutat"
},
{
"v": "shut",
"ps": "shut",
"pp": "shut",
"hu": "becsuk"
},
{
"v": "sing",
"ps": "sang",
"pp": "sung",
"hu": "énekel"
},
{
"v": "sink",
"ps": "sank",
"pp": "sunk",
"hu": "elsüllyed"
},
{
"v": "sit",
"ps": "sat",
"pp": "sat",
"hu": "ül"
},
{
"v": "sleep",
"ps": "slept",
"pp": "slept",
"hu": "alszik"
},
{
"v": "smell",
"ps": "smelled / smelt",
"pp": "smelled / smelt",
"hu": "szagol, illatozik"
},
{
"v": "speak",
"ps": "spoke",
"pp": "spoken",
"hu": "beszél"
},
{
"v": "spell",
"ps": "spelled / spelt",
"pp": "spelled / spelt",
"hu": "betűz"
},
{
"v": "spend",
"ps": "spent",
"pp": "spent",
"hu": "költ, tölt (időt)"
},
{
"v": "spill",
"ps": "spilled / spilt",
"pp": "spilled / spilt",
"hu": "kiönt"
},
{
"v": "stand",
"ps": "stood",
"pp": "stood",
"hu": "áll"
},
{
"v": "steal",
"ps": "stole",
"pp": "stolen",
"hu": "lop"
},
{
"v": "swim",
"ps": "swam",
"pp": "swum",
"hu": "úszik"
},
{
"v": "take",
"ps": "took",
"pp": "taken",
"hu": "visz, vesz"
},
{
"v": "teach",
"ps": "taught",
"pp": "taught",
"hu": "tanít"
},
{
"v": "tell",
"ps": "told",
"pp": "told",
"hu": "elmond"
},
{
"v": "think",
"ps": "thought",
"pp": "thought",
"hu": "gondol"
},
{
"v": "throw",
"ps": "threw",
"pp": "thrown",
"hu": "dob"
},
{
"v": "understand",
"ps": "understood",
"pp": "understood",
"hu": "megért"
},
{
"v": "wake",
"ps": "woke",
"pp": "woken",
"hu": "felébred"
},
{
"v": "wear",
"ps": "wore",
"pp": "worn",
"hu": "visel"
},
{
"v": "win",
"ps": "won",
"pp": "won",
"hu": "nyer"
},
{
"v": "write",
"ps": "wrote",
"pp": "written",
"hu": "ír"
}
]
