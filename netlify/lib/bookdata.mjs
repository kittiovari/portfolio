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
"d": "very strange or unusual",
"e": "My brother wears really [weird] clothes – yesterday he wore a pink hat and orange shoes."
},
{
"w": "formal",
"hu": "elegáns, hivatalos",
"l": "0.1",
"c": "adj",
"d": "smart and right for an important or official occasion",
"e": "You need [formal] clothes for the school prom.",
"s": "Oo"
},
{
"w": "baggy",
"hu": "bő (ruha)",
"l": "0.1",
"c": "adj",
"d": "big and loose, not tight on your body",
"e": "I like [baggy] jeans because they're comfortable.",
"s": "Oo"
},
{
"w": "cardigan",
"hu": "kardigán",
"l": "0.1",
"c": "noun",
"d": "a knitted jumper that opens at the front, with buttons",
"e": "It's a bit cold, so I'm wearing a [cardigan] over my T-shirt.",
"s": "Ooo"
},
{
"w": "scarf",
"hu": "sál",
"l": "0.1",
"c": "noun",
"d": "a long piece of material you wear around your neck",
"e": "Take a [scarf] – it's windy outside."
},
{
"w": "stripes",
"hu": "csíkok",
"l": "0.1",
"c": "noun",
"d": "long thin lines of colour",
"e": "My new top has black and white [stripes]."
},
{
"w": "spots",
"hu": "pöttyök",
"l": "0.1",
"c": "noun",
"d": "small round marks of colour",
"e": "She's wearing a red dress with white [spots]."
},
{
"w": "pale",
"hu": "halvány",
"l": "0.1",
"c": "adj",
"d": "light in colour, not bright",
"e": "He looks [pale]. Is he ill?"
},
{
"w": "comfortable",
"hu": "kényelmes",
"l": "0.1",
"c": "adj",
"d": "nice to wear or sit in; it makes you feel relaxed",
"e": "These trainers are really [comfortable]."
},
{
"w": "beard",
"hu": "szakáll",
"l": "0.1",
"c": "noun",
"d": "hair on a man's chin and cheeks",
"e": "My dad has a long grey [beard]."
},
{
"w": "curly",
"hu": "göndör",
"l": "0.1",
"c": "adj",
"d": "(of hair) with lots of curls",
"e": "Anna has long [curly] hair.",
"s": "Oo"
},
{
"w": "straight",
"hu": "egyenes (haj)",
"l": "0.1",
"c": "adj",
"d": "(of hair) without curls or waves",
"e": "I want [straight] hair, but mine is wavy."
},
{
"w": "slim",
"hu": "karcsú",
"l": "0.1",
"c": "adj",
"d": "thin in an attractive way",
"e": "The actor is tall and [slim]."
},
{
"w": "lovely smile",
"hu": "kedves mosoly",
"l": "0.1",
"c": "phrase",
"d": "a nice, friendly smile",
"e": "Our new teacher has a [lovely smile]."
},
{
"w": "perform",
"hu": "fellép, előad",
"l": "0.2",
"c": "verb",
"d": "to act, sing or play music for an audience",
"e": "The band will [perform] at the school festival.",
"s": "oO"
},
{
"w": "author",
"hu": "szerző, író",
"l": "0.2",
"c": "noun",
"d": "a person who writes books",
"e": "J. K. Rowling is my favourite [author].",
"s": "Oo"
},
{
"w": "musician",
"hu": "zenész",
"l": "0.2",
"c": "noun",
"d": "a person who plays music, often as a job",
"e": "My uncle is a [musician] – he plays the guitar in a band.",
"s": "oOo"
},
{
"w": "celebrity",
"hu": "híresség",
"l": "0.2",
"c": "noun",
"d": "a famous person, for example on TV or in films",
"e": "I saw a [celebrity] at the airport!"
},
{
"w": "novel",
"hu": "regény",
"l": "0.2",
"c": "noun",
"d": "a long story in a book",
"e": "I'm reading a long [novel] about a family in London.",
"s": "Oo"
},
{
"w": "fiction",
"hu": "szépirodalom, kitalált történet",
"l": "0.2",
"c": "noun",
"d": "stories about people and events that are not real",
"e": "I prefer [fiction] to books about real life.",
"s": "Oo"
},
{
"w": "street art",
"hu": "utcai művészet",
"l": "0.2",
"c": "noun",
"d": "paintings and pictures on walls in public places",
"e": "There's a lot of colourful [street art] on the walls in our city."
},
{
"w": "documentary",
"hu": "dokumentumfilm",
"l": "0.2",
"c": "noun",
"d": "a film or TV programme with facts about real life",
"e": "We watched a [documentary] about sharks."
},
{
"w": "series",
"hu": "sorozat",
"l": "0.2",
"c": "noun",
"d": "a set of TV programmes about the same people or topic",
"e": "Have you seen the new [series] on Netflix?",
"s": "Oo"
},
{
"w": "art gallery",
"hu": "képtár, galéria",
"l": "0.2",
"c": "noun",
"d": "a building where you can look at paintings",
"e": "We visited an [art gallery] with paintings by Picasso."
},
{
"w": "live concert",
"hu": "élő koncert",
"l": "0.2",
"c": "noun",
"d": "music that people play in front of an audience",
"e": "I went to my first [live concert] last summer."
},
{
"w": "painting",
"hu": "festmény",
"l": "0.2",
"c": "noun",
"d": "a picture made with paint",
"e": "The Mona Lisa is a famous [painting].",
"s": "Oo"
},
{
"w": "drama",
"hu": "dráma",
"l": "0.2",
"c": "noun",
"d": "a serious play, film or TV programme",
"e": "Our school's [drama] club is putting on a play.",
"s": "Oo"
},
{
"w": "street theatre",
"hu": "utcaszínház",
"l": "0.2",
"c": "noun",
"d": "plays performed outside in the street",
"e": "There was [street theatre] in the main square during the festival."
},
{
"w": "apartment building",
"hu": "társasház",
"l": "0.3",
"c": "noun",
"d": "a big building with many flats",
"e": "We live on the fifth floor of an [apartment building]."
},
{
"w": "office block",
"hu": "irodaház",
"l": "0.3",
"c": "noun",
"d": "a big building with many offices",
"e": "My mum works in a tall [office block] in the city centre."
},
{
"w": "island",
"hu": "sziget",
"l": "0.3",
"c": "noun",
"d": "a piece of land with water all around it",
"e": "Margaret Island is an [island] in the Danube.",
"s": "Oo"
},
{
"w": "bridge",
"hu": "híd",
"l": "0.3",
"c": "noun",
"d": "something built over a river or road so you can cross it",
"e": "You can walk across the [bridge] to the other side of the river."
},
{
"w": "railway",
"hu": "vasút",
"l": "0.3",
"c": "noun",
"d": "the track that trains travel on",
"e": "There's a [railway] near our house, so we hear the trains.",
"s": "Oo"
},
{
"w": "rubbish",
"hu": "szemét",
"l": "0.3",
"c": "noun",
"d": "things you throw away because you don't want them",
"e": "Please don't leave [rubbish] in the classroom.",
"s": "Oo"
},
{
"w": "rainforest",
"hu": "esőerdő",
"l": "0.3",
"c": "noun",
"d": "a thick forest in a hot place where it rains a lot",
"e": "Many animals live in the Amazon [rainforest].",
"s": "Ooo"
},
{
"w": "village",
"hu": "falu",
"l": "0.3",
"c": "noun",
"d": "a very small town in the countryside",
"e": "My grandparents live in a small [village].",
"s": "Oo"
},
{
"w": "factory",
"hu": "gyár",
"l": "0.3",
"c": "noun",
"d": "a building where things are made by machines",
"e": "They make cars in this [factory].",
"s": "Ooo"
},
{
"w": "baker's",
"hu": "pékség",
"l": "0.4",
"c": "noun",
"d": "a shop that sells bread and cakes",
"e": "I buy fresh bread at the [baker's] every morning.",
"s": "Oo"
},
{
"w": "butcher's",
"hu": "hentes(üzlet)",
"l": "0.4",
"c": "noun",
"d": "a shop that sells meat",
"e": "You can buy chicken at the [butcher's].",
"s": "Oo"
},
{
"w": "department store",
"hu": "áruház",
"l": "0.4",
"c": "noun",
"d": "a very big shop that sells many different things",
"e": "You can buy clothes, toys and furniture in a [department store]."
},
{
"w": "shopping centre",
"hu": "bevásárlóközpont",
"l": "0.4",
"c": "noun",
"d": "a big building with lots of shops inside",
"e": "Let's meet at the [shopping centre] after school."
},
{
"w": "cash",
"hu": "készpénz",
"l": "0.4",
"c": "noun",
"d": "money in coins and notes",
"e": "Can I pay by card or do you only take [cash]?"
},
{
"w": "customer",
"hu": "vásárló, ügyfél",
"l": "0.4",
"c": "noun",
"d": "a person who buys something from a shop",
"e": "The shop assistant helped the [customer] find a jacket.",
"s": "Ooo"
},
{
"w": "item",
"hu": "tétel, áru",
"l": "0.4",
"c": "noun",
"d": "one thing, for example on a list or in a shop",
"e": "This [item] is not in stock at the moment.",
"s": "Oo"
},
{
"w": "shop window",
"hu": "kirakat",
"l": "0.4",
"c": "noun",
"d": "the glass front of a shop where you can see products",
"e": "I saw a great jacket in the [shop window]."
},
{
"w": "coin",
"hu": "pénzérme",
"l": "0.4",
"c": "noun",
"d": "a small round piece of metal money",
"e": "I found a 100-forint [coin] on the floor."
},
{
"w": "receipt",
"hu": "blokk, nyugta",
"l": "0.4",
"c": "noun",
"d": "a piece of paper that shows you have paid",
"e": "Keep the [receipt] if you want to return the shoes.",
"s": "oO"
},
{
"w": "payment",
"hu": "fizetés, befizetés",
"l": "0.4",
"c": "noun",
"d": "an amount of money that you pay",
"e": "You can make the [payment] online.",
"s": "Oo"
},
{
"w": "sale",
"hu": "leárazás",
"l": "0.4",
"c": "noun",
"d": "a time when shops sell things cheaper",
"e": "These jeans were cheap because there was a [sale]."
},
{
"w": "online shopping",
"hu": "online vásárlás",
"l": "0.4",
"c": "noun",
"d": "buying things on the internet",
"e": "[Online shopping] is fast, but sometimes the clothes don't fit."
},
{
"w": "town centre",
"hu": "városközpont",
"l": "0.4",
"c": "noun",
"d": "the main shopping area of a town",
"e": "There are lots of cafés in the [town centre]."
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
],
"texts": [
{
"l": "0.1",
"title": "What are you wearing today?",
"v": 1,
"text": "Today I'm wearing my favourite baggy jeans and a striped cardigan. I usually wear trainers, but today I'm wearing boots because it's raining. My best friend has curly hair and she always wears a colourful scarf. Our teacher looks very formal today – he's wearing a suit. Maybe he's going to a meeting after school."
},
{
"l": "0.1",
"title": "Message: How will I recognise you?",
"v": 2,
"text": "Hi Lena! I'm meeting you at the station tomorrow, so here's how to find me. I've got long dark hair and I usually wear it in a ponytail. Tomorrow I'm wearing a yellow raincoat and white trainers, and I'm carrying a big blue umbrella. My brother is coming too – he's tall, with short curly hair, and he's always wearing headphones. See you at 10!"
},
{
"l": "0.2",
"title": "Culture lovers",
"v": 1,
"text": "My aunt is a real culture lover. She has been to every art gallery in Budapest, and she has read hundreds of novels. Last year she saw a live concert in Vienna. I have never been to the opera, but I have watched lots of documentaries about famous painters. Have you ever seen street art in your town?"
},
{
"l": "0.2",
"title": "Survey: Have you ever…?",
"v": 2,
"text": "We asked 20 students in our class about culture. 15 of them have been to the cinema this month, but only 3 have ever been to an opera. Most of us have watched a documentary at school, and 12 people have read a novel in English. Nobody has visited the National Gallery yet, so we're going there on our next class trip!"
},
{
"l": "0.3",
"title": "City or village?",
"v": 1,
"text": "I live in an apartment building in the city, but my grandparents live in a small village. In the city there are office blocks, a railway station and a big bridge over the river. In the village there's a forest, a lake and a farm. The city is exciting, but the countryside is quiet and the air is fresh."
},
{
"l": "0.3",
"title": "A postcard from the countryside",
"v": 2,
"text": "Dear Grandma, We're staying in a small village near a lake. There's a farm next to our house, and the farmer has got a horse and some cows. The air is fresh and it's very quiet. There isn't a cinema or a shopping centre, but there's a forest with a river. I miss the city a little, but I love it here! Love, Dóra"
},
{
"l": "0.4",
"title": "Our high street fifty years ago",
"v": 1,
"text": "Fifty years ago, there was a baker's and a butcher's on our high street. There were no shopping centres, and people paid in cash. There wasn't any online shopping, of course! Today there are two cafés, a phone shop and a supermarket. My grandma says the shop windows were more interesting in the past."
},
{
"l": "0.4",
"title": "Interview with a shop owner",
"v": 2,
"text": "When I opened my shop in 1985, there were three bakeries on this street. There was a toy shop and a big bookshop, too. There weren't any phone shops, of course! People paid in cash and they knew each other's names. Today there are more cafés than shops. Some things are better now, but I miss the old high street."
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
"d": "to travel around a place to learn about it",
"e": "We spent the day [exploring] the old town.",
"s": "oO"
},
{
"w": "go canoeing",
"hu": "kenuzni megy",
"l": "1.1",
"c": "phrase",
"d": "to travel on a river or lake in a small boat with a paddle",
"e": "In the summer we [go canoeing] on the Tisza."
},
{
"w": "go cycling",
"hu": "biciklizni megy",
"l": "1.1",
"c": "phrase",
"d": "to ride a bike for fun or sport",
"e": "Let's [go cycling] in the park on Saturday."
},
{
"w": "look round",
"hu": "körülnéz, megtekint",
"l": "1.1",
"c": "phrasal verb",
"d": "to walk around a place and look at things",
"e": "We had an hour to [look round] the museum."
},
{
"w": "go on a guided tour",
"hu": "idegenvezetéses túrán vesz részt",
"l": "1.1",
"c": "phrase",
"d": "to visit a place with a person who tells you about it",
"e": "We [went on a guided tour] of the castle."
},
{
"w": "cave",
"hu": "barlang",
"l": "1.1",
"c": "noun",
"d": "a large hole in the side of a hill or under the ground",
"e": "It was dark and cold inside the [cave]."
},
{
"w": "wildlife",
"hu": "vadvilág, élővilág",
"l": "1.1",
"c": "noun",
"d": "animals and plants that live in nature",
"e": "You can see a lot of [wildlife] in the national park, like deer and eagles.",
"s": "Oo"
},
{
"w": "ruins",
"hu": "romok",
"l": "1.1",
"c": "noun",
"d": "what is left of old, broken buildings",
"e": "We visited the [ruins] of a Roman town.",
"s": "Oo"
},
{
"w": "equipment",
"hu": "felszerelés",
"l": "1.1",
"c": "noun",
"d": "the things you need for an activity",
"e": "You don't need any special [equipment] to go running.",
"s": "oOo"
},
{
"w": "suncream",
"hu": "naptej",
"l": "1.1",
"c": "noun",
"d": "cream that protects your skin from the sun",
"e": "Don't forget to put on [suncream] at the beach.",
"s": "Oo"
},
{
"w": "peaceful",
"hu": "békés, nyugodt",
"l": "1.1",
"c": "adj",
"d": "quiet and calm",
"e": "The lake is very quiet and [peaceful] in the morning.",
"s": "Oo"
},
{
"w": "spectacular",
"hu": "látványos",
"l": "1.1",
"c": "adj",
"d": "very impressive and exciting to see",
"e": "The view from the top of the mountain was [spectacular]."
},
{
"w": "attraction",
"hu": "látványosság",
"l": "1.1",
"c": "noun",
"d": "an interesting place that people visit",
"e": "The Parliament is the most popular tourist [attraction] in Budapest.",
"s": "oOo"
},
{
"w": "exhibition",
"hu": "kiállítás",
"l": "1.1",
"c": "noun",
"d": "a show of art or objects in a museum or gallery",
"e": "There's a new [exhibition] about dinosaurs at the museum."
},
{
"w": "audio guide",
"hu": "audio idegenvezetés",
"l": "1.1",
"c": "noun",
"d": "a device you listen to that gives information in a museum",
"e": "The [audio guide] told us about each painting."
},
{
"w": "countryside",
"hu": "vidék, természet",
"l": "1.1",
"c": "noun",
"d": "land outside towns and cities, with fields and forests",
"e": "At weekends we often go for walks in the [countryside].",
"s": "Ooo"
},
{
"w": "hike",
"hu": "túra; túrázik",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a long walk in the countryside",
"e": "We went on a ten-kilometre [hike] in the mountains."
},
{
"w": "seaside resort",
"hu": "tengerparti üdülőhely",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a town by the sea where people go on holiday",
"e": "Siófok is a popular [seaside resort] on Lake Balaton."
},
{
"w": "amusement park",
"hu": "vidámpark",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a big park with rides and games",
"e": "We went on lots of rides at the [amusement park]."
},
{
"w": "backpacking",
"hu": "hátizsákos utazás",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "travelling cheaply with your things in a bag on your back",
"e": "After school I want to go [backpacking] around Europe.",
"s": "Ooo"
},
{
"w": "road trip",
"hu": "autós körutazás",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a long journey by car for fun",
"e": "Last summer we went on a [road trip] across Croatia."
},
{
"w": "national park",
"hu": "nemzeti park",
"l": "1.1",
"c": "noun",
"x": "booster",
"d": "a large area of nature protected by the government",
"e": "Hortobágy is a [national park] in Hungary."
},
{
"w": "active",
"hu": "aktív",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "always busy doing things",
"e": "My grandma is very [active] – she swims every day.",
"s": "Oo"
},
{
"w": "amazing",
"hu": "elképesztő, csodás",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very surprising and good",
"e": "The concert was [amazing]!",
"s": "oOo"
},
{
"w": "awful",
"hu": "borzasztó",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very bad",
"e": "The food at the hotel was [awful].",
"s": "Oo"
},
{
"w": "brilliant",
"hu": "nagyszerű",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "extremely good",
"e": "That's a [brilliant] idea!",
"s": "Oo"
},
{
"w": "incredible",
"hu": "hihetetlen",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very surprising, hard to believe",
"e": "He told us an [incredible] story – I couldn't believe it."
},
{
"w": "wonderful",
"hu": "csodálatos",
"l": "1.1",
"c": "adj",
"x": "booster",
"d": "very good, beautiful",
"e": "We had a [wonderful] time on holiday.",
"s": "Ooo"
},
{
"w": "go climbing",
"hu": "mászni megy",
"l": "1.1",
"c": "phrase",
"x": "booster",
"d": "to climb rocks or mountains as a sport",
"e": "I want to [go climbing] at the indoor climbing wall."
},
{
"w": "Oh no!",
"hu": "Jaj, ne!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "something you say when something bad happens",
"e": "[Oh no!] I've left my phone on the bus."
},
{
"w": "Look out!",
"hu": "Vigyázz!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "be careful – there's danger!",
"e": "[Look out!] There's a car coming!"
},
{
"w": "At last!",
"hu": "Végre!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when something you waited for finally happens",
"e": "The bus is here. [At last!]"
},
{
"w": "Don't be silly!",
"hu": "Ne butáskodj!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when someone says something that isn't sensible",
"e": "A: I can't do it, I'm useless. B: [Don't be silly!] You're great at it."
},
{
"w": "That sounds fun!",
"hu": "Jól hangzik!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when an idea seems enjoyable",
"e": "A: Let's go to the amusement park on Saturday. B: [That sounds fun!]"
},
{
"w": "That's a shame.",
"hu": "Kár.",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when you are sorry about something",
"e": "A: I can't come to the party. B: [That's a shame.]"
},
{
"w": "That's really funny!",
"hu": "Ez nagyon vicces!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when something makes you laugh",
"e": "A: My dog ate my homework – really! B: [That's really funny!]"
},
{
"w": "What a gorgeous day!",
"hu": "Milyen gyönyörű nap!",
"l": "1.1",
"c": "phrase",
"x": "real",
"d": "said when the weather is beautiful",
"e": "The sun is shining and it's warm. [What a gorgeous day!]"
},
{
"w": "border",
"hu": "határ",
"l": "1.3",
"c": "noun",
"d": "the line between two countries",
"e": "We showed our passports at the [border].",
"s": "Oo"
},
{
"w": "afford",
"hu": "megengedheti magának (anyagilag)",
"l": "1.3",
"c": "verb",
"d": "to have enough money to pay for something",
"e": "I can't [afford] a new phone right now.",
"s": "oO"
},
{
"w": "leisure time",
"hu": "szabadidő",
"l": "1.3",
"c": "noun",
"d": "free time when you are not working or studying",
"e": "What do you do in your [leisure time]?"
},
{
"w": "abroad",
"hu": "külföldön, külföldre",
"l": "1.3",
"c": "adv",
"d": "in or to another country",
"e": "Have you ever been [abroad]?",
"s": "oO"
},
{
"w": "destination",
"hu": "úti cél",
"l": "1.3",
"c": "noun",
"d": "the place where you are going",
"e": "Our final [destination] was Rome."
},
{
"w": "escape",
"hu": "elmenekül, kiszakad",
"l": "1.3",
"c": "verb",
"d": "to get away from a place or situation",
"e": "We went to the mountains to [escape] the heat in the city.",
"s": "oO"
},
{
"w": "make a reservation",
"hu": "foglal (asztalt, jegyet)",
"l": "1.4",
"c": "phrase",
"d": "to book a table, room or ticket before you go",
"e": "Let's [make a reservation] at the restaurant for Saturday."
},
{
"w": "depart",
"hu": "indul (jármű)",
"l": "1.4",
"c": "verb",
"d": "to leave, especially on a journey",
"e": "The train [departs] at 8.15.",
"s": "oO"
},
{
"w": "in advance",
"hu": "előre",
"l": "1.4",
"c": "phrase",
"d": "before the time something happens",
"e": "It's cheaper if you buy your tickets [in advance]."
},
{
"w": "cruise",
"hu": "sétahajózás, hajóút",
"l": "1.4",
"c": "noun",
"d": "a holiday on a big ship",
"e": "My grandparents went on a [cruise] around the Mediterranean."
},
{
"w": "platform",
"hu": "vágány, peron",
"l": "1.4",
"c": "noun",
"d": "the place at a station where you get on the train",
"e": "The train to Szeged leaves from [platform] 5.",
"s": "Oo"
},
{
"w": "arrival",
"hu": "érkezés",
"l": "1.4",
"c": "noun",
"d": "the moment when you get to a place",
"e": "Our [arrival] time is 6 p.m.",
"s": "oOo"
},
{
"w": "departures",
"hu": "indulási csarnok, indulás",
"l": "1.5",
"c": "noun",
"d": "the part of an airport where you go before your flight leaves",
"e": "After security, we went to [departures] to wait for our flight.",
"s": "oOo"
},
{
"w": "delayed",
"hu": "késik, késést szenvedett",
"l": "1.5",
"c": "adj",
"d": "late; happening later than planned",
"e": "Our flight was [delayed] by two hours.",
"s": "oO"
},
{
"w": "ferry",
"hu": "komp",
"l": "1.5",
"c": "noun",
"d": "a boat that carries people and cars across water",
"e": "We took the [ferry] across the lake.",
"s": "Oo"
},
{
"w": "catch (a train)",
"hu": "eléri (a vonatot)",
"l": "1.5",
"c": "verb",
"d": "to get on a train before it leaves",
"e": "We ran to [catch] the train."
},
{
"w": "miss (a train)",
"hu": "lekési (a vonatot)",
"l": "1.5",
"c": "verb",
"d": "to arrive too late to get on a train",
"e": "Hurry up or we'll [miss] the train!"
},
{
"w": "passenger",
"hu": "utas",
"l": "1.5",
"c": "noun",
"d": "a person who travels in a car, bus, train or plane but does not drive it",
"e": "There were only three [passengers] on the bus.",
"s": "Ooo"
},
{
"w": "long queue",
"hu": "hosszú sor",
"l": "1.5",
"c": "noun",
"d": "a long line of people waiting",
"e": "There was a [long queue] at the ticket office."
},
{
"w": "port",
"hu": "kikötő",
"l": "1.5",
"c": "noun",
"d": "a town or place where ships stop",
"e": "Ships arrive at the [port] every morning."
},
{
"w": "cross",
"hu": "átkel",
"l": "1.5",
"c": "verb",
"d": "to go from one side of something to the other",
"e": "We [crossed] the river by boat."
},
{
"w": "luggage",
"hu": "poggyász, csomag",
"l": "1.5",
"c": "noun",
"d": "the bags and suitcases you take on a journey",
"e": "Don't leave your [luggage] alone at the airport.",
"s": "Oo"
},
{
"w": "boot",
"hu": "csomagtartó",
"l": "1.5",
"c": "noun",
"d": "the space at the back of a car for bags",
"e": "Put the suitcases in the [boot] of the car."
},
{
"w": "reach",
"hu": "eljut, elér (helyre)",
"l": "1.5",
"c": "verb",
"d": "to arrive at a place",
"e": "We [reached] the top of the hill at noon."
},
{
"w": "convenient",
"hu": "kényelmes, alkalmas",
"l": "1.5",
"c": "adj",
"d": "easy, quick and useful for you",
"e": "The metro is the most [convenient] way to get to school.",
"s": "oOo"
},
{
"w": "board",
"hu": "felszáll (járműre)",
"l": "1.5",
"c": "verb",
"d": "to get on a plane, ship or train",
"e": "Passengers can now [board] the plane."
},
{
"w": "check in",
"hu": "bejelentkezik, becsekkol",
"l": "1.5",
"c": "phrasal verb",
"d": "to show your ticket and give your bags at the airport",
"e": "We have to [check in] two hours before the flight."
},
{
"w": "security",
"hu": "biztonsági ellenőrzés",
"l": "1.5",
"c": "noun",
"d": "the place at the airport where they check you and your bags",
"e": "They checked our bags at [security]."
},
{
"w": "gate",
"hu": "kapu (reptéren)",
"l": "1.5",
"c": "noun",
"d": "the place at the airport where you get on your plane",
"e": "Our flight leaves from [gate] 12."
},
{
"w": "tunnel",
"hu": "alagút",
"l": "1.5",
"c": "noun",
"d": "a long passage under the ground or through a mountain",
"e": "The train goes through a long [tunnel] under the mountain.",
"s": "Oo"
},
{
"w": "one-way ticket",
"hu": "egyirányú jegy",
"l": "1.5",
"c": "noun",
"x": "booster",
"d": "a ticket that only takes you to your destination",
"e": "I bought a [one-way ticket] because I'm coming back by car."
},
{
"w": "return ticket",
"hu": "retúrjegy",
"l": "1.5",
"c": "noun",
"x": "booster",
"d": "a ticket to a place and back again",
"e": "A [return ticket] to Vienna, please."
},
{
"w": "non-stop flight",
"hu": "közvetlen járat",
"l": "1.5",
"c": "noun",
"x": "booster",
"d": "a flight that goes directly without stopping",
"e": "There's a [non-stop flight] from Budapest to New York."
},
{
"w": "book a ticket",
"hu": "jegyet foglal",
"l": "1.5",
"c": "collocation",
"x": "booster",
"d": "to arrange to have a ticket before you travel",
"e": "You can [book a ticket] online."
},
{
"w": "commute",
"hu": "ingázik",
"l": "1.5",
"c": "verb",
"x": "booster",
"d": "to travel from home to work or school and back every day",
"e": "My dad [commutes] to Budapest every day.",
"s": "oO"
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
],
"texts": [
{
"l": "1.1",
"title": "A day out by the river",
"v": 1,
"text": "Last Saturday we had a day out by the river. In the morning we went canoeing, and we saw lots of wildlife – ducks, fish and even a heron. After lunch we explored an old castle and looked round the exhibition. The views from the tower were spectacular. Don't forget suncream if you go – it was very sunny!"
},
{
"l": "1.1",
"title": "Advert: Lake Day Adventure",
"v": 2,
"text": "Looking for a fun day out? Join our Lake Day Adventure! In the morning, you can go kayaking or try paddleboarding. At lunchtime, have a picnic on the beach. In the afternoon, explore the old castle or walk to the waterfall – the views are amazing. Don't forget your swimsuit and suncream. Tickets are cheaper for students!"
},
{
"l": "1.2",
"title": "My worst holiday",
"v": 1,
"text": "Last summer we went camping, but everything went wrong. It rained for three days and our tent fell down. We didn't have dry clothes, and my brother lost his phone in the lake. On the fourth day the sun came out, we swam in the lake and ate pizza. In the end, it wasn't so bad!"
},
{
"l": "1.2",
"title": "A diary: my first day at secondary school",
"v": 2,
"text": "Dear Diary, Today was my first day at the new school. I woke up at six because I was nervous. I didn't eat much breakfast. I took the bus with my sister, but she didn't sit with me! At school I met my new classmates. We had seven lessons and I didn't understand everything in maths. In the afternoon I felt tired but happy."
},
{
"l": "1.3",
"title": "Holidays in the past",
"v": 1,
"text": "A hundred years ago, most people couldn't afford a holiday abroad. Only rich families travelled to other countries. Ordinary people had less leisure time, and they usually stayed near home. Today, travelling is much cheaper. Many families escape the city every summer, and popular destinations are often full of tourists."
},
{
"l": "1.3",
"title": "Grandpa remembers",
"v": 2,
"text": "When I was young, we didn't fly anywhere. Every summer we took the train to Lake Balaton. We stayed in a small tent for two weeks and cooked on a fire. There weren't any mobile phones, so we wrote postcards to our friends. Holidays were simple, but we laughed a lot. Now my grandchildren fly to Spain for four days!"
},
{
"l": "1.4",
"title": "A day trip plan",
"v": 1,
"text": "8.15: The train departs from platform 3 – buy tickets in advance! 10.30: Arrival in the city. 11.00: Guided tour of the old town. 13.00: Lunch – make a reservation at the restaurant by the river. 15.00: Boat cruise. 18.20: Train home. If we're late, we'll miss the train!"
},
{
"l": "1.4",
"title": "My time-saving tips",
"v": 2,
"text": "Here are my best tips for a busy school trip. First, write your itinerary on your phone the night before. Second, check the departure times and arrive ten minutes early. Third, don't try to see everything – choose three places and enjoy them. Finally, leave some free time for food and rest. Then you won't feel stressed!"
},
{
"l": "1.5",
"title": "A long journey",
"v": 1,
"text": "Last summer we travelled to Croatia. First, we drove to the port, but there was a long queue and our ferry was delayed by an hour. The passengers waited patiently. Finally, we boarded the ship and crossed to the island. It wasn't the most convenient way to travel, but the trip was amazing."
},
{
"l": "1.5",
"title": "How I get to school",
"v": 2,
"text": "I live in a village, so getting to school is an adventure. First, I cycle to the station – it takes ten minutes. Then I catch the 7.15 train. In winter the train is sometimes delayed, so I take the bus instead. The bus is crowded, but it's cheap. On sunny days my dad gives me a lift. I'd love to have a scooter one day!"
},
{
"l": "1.6",
"title": "A quiz about famous travellers",
"v": 1,
"text": "Who travelled around the world in 72 days? Nellie Bly did. What did she take with her? Only one small bag! Who wrote the novel Around the World in Eighty Days? Jules Verne wrote it. Which country did Marco Polo visit? He visited China. Who helped him? The emperor's people helped him."
},
{
"l": "1.6",
"title": "Interview with a young traveller",
"v": 2,
"text": "Who taught you to travel alone? My aunt did – she took me to Italy when I was twelve. What did you see first? The Colosseum in Rome. What happened on your worst day? Someone stole my bag! Who helped you? A kind waiter helped me call my parents. What did you learn? That most people are friendly."
},
{
"l": "1.7",
"title": "A race across two continents",
"v": 1,
"text": "Every summer, teams drive old, small cars from London to Mongolia. The journey is about sixteen thousand kilometres. The drivers cross deserts and mountains, and there is no help on the way. Some cars break down, and the teams have to fix them themselves. Why do they do it? For the adventure – and for charity."
},
{
"l": "1.7",
"title": "Blog: Cycling to the sea",
"v": 2,
"text": "Last summer my brother and I cycled from Budapest to the Adriatic Sea. It took us twelve days. We slept in campsites and once in a farmer's barn. On the fifth day it rained all day and my bike broke down. A mechanic in a small town fixed it for free. When we finally saw the sea, we jumped in with our clothes on!"
},
{
"l": "1.8",
"title": "How was your weekend?",
"v": 1,
"text": "A: How was your weekend? B: It was great, thanks! I went to a festival with my cousins. A: Really? What was it like? B: The music was amazing, but it rained on Sunday. A: Oh no! What did you do? B: We danced in the rain! What about you? A: I just stayed at home and relaxed."
},
{
"l": "1.8",
"title": "Chat messages: Monday morning",
"v": 2,
"text": "Ana: Hey! How was your weekend? Marco: Not bad! I went to my cousin's birthday party. Ana: Oh really? Was it fun? Marco: Yes, we played games and ate too much cake. What about you? Ana: I just stayed at home and watched a series. Marco: Which one? Ana: A detective series. It was so exciting – I watched six episodes!"
},
{
"l": "1.9",
"title": "Visit the Fisherman's Bastion!",
"v": 1,
"text": "If you visit Budapest, you should go to the Fisherman's Bastion. It's a beautiful white building on Castle Hill with seven small towers. From the top, the view of the Danube and the Parliament is spectacular, especially at sunset. It's free in the evening. Don't miss it!"
},
{
"l": "1.9",
"title": "Review: the zoo",
"v": 2,
"text": "★★★★☆ I visited the city zoo with my family last Sunday. It's a huge, modern zoo near the city centre. The best part was the tropical house – it was warm and full of colourful birds. The baby elephant was really cute. However, the restaurant was expensive and crowded. Overall, it's a great place for a family day out."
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
"d": "to put dirty clothes into the washing machine",
"e": "Can you [load the washing machine]? Your clothes are dirty."
},
{
"w": "dry the dishes",
"hu": "eltörölgeti az edényeket",
"l": "2.1",
"c": "collocation",
"d": "to make clean plates and cups dry with a towel",
"e": "I wash and my sister [dries the dishes]."
},
{
"w": "clear the table",
"hu": "leszedi az asztalt",
"l": "2.1",
"c": "collocation",
"d": "to take plates and food off the table after a meal",
"e": "After dinner, please [clear the table]."
},
{
"w": "sweep the floor",
"hu": "felsöpri a padlót",
"l": "2.1",
"c": "collocation",
"d": "to clean the floor with a brush",
"e": "There's sand everywhere – I need to [sweep the floor]."
},
{
"w": "dust the shelves",
"hu": "leporolja a polcokat",
"l": "2.1",
"c": "collocation",
"d": "to clean the dust off the shelves",
"e": "I [dust the shelves] in my room once a week."
},
{
"w": "take out the rubbish",
"hu": "kiviszi a szemetet",
"l": "2.1",
"c": "collocation",
"d": "to carry the bin bag outside",
"e": "It's your turn to [take out the rubbish]."
},
{
"w": "fold the clothes",
"hu": "összehajtja a ruhákat",
"l": "2.1",
"c": "collocation",
"d": "to bend clean clothes neatly into a small shape",
"e": "Please [fold the clothes] and put them in the wardrobe."
},
{
"w": "clean the cooker",
"hu": "kitisztítja a tűzhelyet",
"l": "2.1",
"c": "collocation",
"d": "to clean the machine you cook food on",
"e": "Mum always [cleans the cooker] after she cooks."
},
{
"w": "lay the table",
"hu": "megteríti az asztalt",
"l": "2.1",
"c": "collocation",
"d": "to put plates, knives and forks on the table before a meal",
"e": "Can you [lay the table]? Dinner is almost ready."
},
{
"w": "decorate a cake",
"hu": "feldíszít egy tortát",
"l": "2.1",
"c": "collocation",
"d": "to make a cake look nice with cream, fruit or sweets",
"e": "We [decorated a cake] for Grandma's birthday."
},
{
"w": "iron your clothes",
"hu": "kivasalja a ruháit",
"l": "2.1",
"c": "collocation",
"d": "to make clothes smooth with a hot iron",
"e": "Do you [iron your clothes] yourself?"
},
{
"w": "wash the dishes",
"hu": "elmosogat",
"l": "2.1",
"c": "collocation",
"d": "to clean plates and cups with water and soap",
"e": "I hate [washing the dishes]."
},
{
"w": "water the plants",
"hu": "meglocsolja a növényeket",
"l": "2.1",
"c": "collocation",
"d": "to give plants water",
"e": "Don't forget to [water the plants] while we're away."
},
{
"w": "make the bed",
"hu": "beágyaz",
"l": "2.1",
"c": "collocation",
"d": "to put the sheets and covers on the bed neatly",
"e": "I [make the bed] every morning."
},
{
"w": "tidy your room",
"hu": "rendet rak a szobájában",
"l": "2.1",
"c": "collocation",
"d": "to put things in the right place in your room",
"e": "You can't go out until you [tidy your room]."
},
{
"w": "empty the dishwasher",
"hu": "kipakolja a mosogatógépet",
"l": "2.1",
"c": "collocation",
"d": "to take clean dishes out of the dishwasher",
"e": "Could you [empty the dishwasher] and put the plates away?"
},
{
"w": "do the housework",
"hu": "elvégzi a házimunkát",
"l": "2.1",
"c": "collocation",
"d": "to do jobs like cleaning and washing at home",
"e": "We all help to [do the housework] at the weekend."
},
{
"w": "vacuum cleaner",
"hu": "porszívó",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a machine that cleans floors by sucking up dirt",
"e": "The [vacuum cleaner] is very loud."
},
{
"w": "ironing board",
"hu": "vasalódeszka",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a long narrow table you iron clothes on",
"e": "Put the shirt on the [ironing board]."
},
{
"w": "broom",
"hu": "seprű",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a brush with a long handle for cleaning floors",
"e": "Use the [broom] to clean the kitchen floor."
},
{
"w": "washing line",
"hu": "ruhaszárító kötél",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a rope outside where you hang clothes to dry",
"e": "Hang the wet towels on the [washing line]."
},
{
"w": "tumble dryer",
"hu": "szárítógép",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a machine that dries clothes",
"e": "It's raining, so put the clothes in the [tumble dryer]."
},
{
"w": "mop",
"hu": "felmosó",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a tool with a long handle for washing floors",
"e": "I cleaned the bathroom floor with a [mop]."
},
{
"w": "duster",
"hu": "portörlő",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a cloth for removing dust",
"e": "Take a [duster] and clean the TV.",
"s": "Oo"
},
{
"w": "bucket",
"hu": "vödör",
"l": "2.1",
"c": "noun",
"x": "booster",
"d": "a round container with a handle for carrying water",
"e": "Fill the [bucket] with warm water.",
"s": "Oo"
},
{
"w": "Honestly!",
"hu": "Komolyan!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when you are surprised or a little annoyed",
"e": "[Honestly!] Why do you always leave your socks on the floor?"
},
{
"w": "I nearly died.",
"hu": "Majdnem meghaltam (pl. a szégyentől).",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when something was very embarrassing or shocking",
"e": "I fell over in front of the whole class. [I nearly died.]"
},
{
"w": "It's not fair!",
"hu": "Ez nem igazság!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when you think something is unfair",
"e": "My brother never has to do the dishes. [It's not fair!]"
},
{
"w": "So rude!",
"hu": "Milyen bunkó!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when someone is very impolite",
"e": "He didn't say thank you. [So rude!]"
},
{
"w": "Time for dinner!",
"hu": "Kész a vacsora!",
"l": "2.1",
"c": "phrase",
"x": "real",
"d": "said when a meal is ready",
"e": "Put your phones away, everyone. [Time for dinner!]"
},
{
"w": "worried",
"hu": "aggódó",
"l": "2.4",
"c": "adj",
"d": "feeling that something bad might happen",
"e": "I'm [worried] about the maths test tomorrow.",
"s": "Oo"
},
{
"w": "frightened",
"hu": "megrémült",
"l": "2.4",
"c": "adj",
"d": "afraid, scared",
"e": "The little boy was [frightened] of the dog.",
"s": "Oo"
},
{
"w": "annoyed",
"hu": "bosszús, ingerült",
"l": "2.4",
"c": "adj",
"d": "a little angry",
"e": "I was [annoyed] because my sister used my headphones again.",
"s": "oO"
},
{
"w": "miserable",
"hu": "nyomorult, szerencsétlen (érzés)",
"l": "2.4",
"c": "adj",
"d": "very unhappy",
"e": "I felt [miserable] when I was ill and couldn't go out."
},
{
"w": "fed up",
"hu": "elege van",
"l": "2.4",
"c": "adj",
"d": "bored and unhappy because something has gone on too long",
"e": "I'm [fed up] with this rainy weather."
},
{
"w": "disappointed",
"hu": "csalódott",
"l": "2.4",
"c": "adj",
"d": "sad because something was not as good as you hoped",
"e": "I was [disappointed] with my grade – I studied so hard."
},
{
"w": "embarrassed",
"hu": "zavarban lévő, kínos",
"l": "2.4",
"c": "adj",
"d": "feeling silly or uncomfortable in front of other people",
"e": "I was so [embarrassed] when my phone rang in class.",
"s": "oOo"
},
{
"w": "confused",
"hu": "összezavarodott",
"l": "2.4",
"c": "adj",
"d": "not able to understand something",
"e": "I'm [confused] – I don't understand the homework.",
"s": "oO"
},
{
"w": "running water",
"hu": "folyóvíz",
"l": "2.5",
"c": "noun",
"d": "water that comes from a tap in a house",
"e": "In the past, many houses didn't have [running water]."
},
{
"w": "frame",
"hu": "váz, keret",
"l": "2.5",
"c": "noun",
"d": "the structure that holds something up, like a tent or a picture",
"e": "The tent has a metal [frame]."
},
{
"w": "traditional",
"hu": "hagyományos",
"l": "2.5",
"c": "adj",
"d": "done in the same way for a very long time",
"e": "Goulash is a [traditional] Hungarian dish."
},
{
"w": "electricity",
"hu": "áram",
"l": "2.5",
"c": "noun",
"d": "the power used for lights, TVs and computers",
"e": "There was no [electricity] during the storm."
},
{
"w": "rug",
"hu": "szőnyeg (kisebb)",
"l": "2.5",
"c": "noun",
"d": "a small carpet",
"e": "There's a soft [rug] next to my bed."
},
{
"w": "fresh air",
"hu": "friss levegő",
"l": "2.5",
"c": "noun",
"d": "clean air outside",
"e": "Open the window and let some [fresh air] in."
},
{
"w": "entrance",
"hu": "bejárat",
"l": "2.5",
"c": "noun",
"d": "the door or way into a building",
"e": "Meet me at the main [entrance] of the school.",
"s": "Oo"
},
{
"w": "wood stove",
"hu": "fatüzelésű kályha",
"l": "2.5",
"c": "noun",
"d": "a heater or cooker that burns wood",
"e": "They cook on a [wood stove] in their cottage."
},
{
"w": "basic",
"hu": "alapvető, egyszerű",
"l": "2.5",
"c": "adj",
"d": "simple, with only the things that are really necessary",
"e": "The hut is very [basic] – there's no TV or Wi-Fi.",
"s": "Oo"
},
{
"w": "heating",
"hu": "fűtés",
"l": "2.5",
"c": "noun",
"d": "the system that keeps a building warm",
"e": "It's freezing in here. Is the [heating] on?",
"s": "Oo"
},
{
"w": "luxury",
"hu": "luxus",
"l": "2.5",
"c": "noun",
"d": "something expensive and nice that you don't really need",
"e": "A swimming pool in your garden is a real [luxury].",
"s": "Ooo"
},
{
"w": "animal skin",
"hu": "állatbőr",
"l": "2.5",
"c": "noun",
"d": "the skin and fur of an animal, used for clothes or rugs",
"e": "In the past, people made clothes from [animal skin]."
},
{
"w": "chimney",
"hu": "kémény",
"l": "2.5",
"c": "noun",
"d": "a pipe on the roof that takes smoke out of a house",
"e": "Smoke was coming out of the [chimney].",
"s": "Oo"
},
{
"w": "wardrobe",
"hu": "ruhásszekrény",
"l": "2.5",
"c": "noun",
"d": "a tall cupboard for clothes",
"e": "My [wardrobe] is full of clothes I never wear.",
"s": "Oo"
},
{
"w": "outhouse",
"hu": "kinti budi, melléképület",
"l": "2.5",
"c": "noun",
"d": "a small building outside a house, often with a toilet",
"e": "The cottage has no bathroom – the toilet is in an [outhouse].",
"s": "Oo"
},
{
"w": "tent",
"hu": "sátor",
"l": "2.5",
"c": "noun",
"d": "a shelter made of cloth that you sleep in when camping",
"e": "We slept in a [tent] at the festival."
},
{
"w": "terraced house",
"hu": "sorház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house in a row of houses joined together",
"e": "They live in a [terraced house] in the middle of a row."
},
{
"w": "detached house",
"hu": "családi ház (különálló)",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house that is not joined to another house",
"e": "We have a [detached house] with a big garden."
},
{
"w": "semi-detached house",
"hu": "ikerház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house joined to one other house by one wall",
"e": "Our [semi-detached house] shares one wall with our neighbours' house."
},
{
"w": "new build house",
"hu": "újépítésű ház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a house that was built very recently",
"e": "They moved into a [new build house] last year."
},
{
"w": "apartment block",
"hu": "lakóház, panelház",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a large building with many flats",
"e": "We live in a big [apartment block] with ten floors."
},
{
"w": "basement flat",
"hu": "alagsori lakás",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a flat below the level of the street",
"e": "Their [basement flat] is a bit dark."
},
{
"w": "hall",
"hu": "előszoba",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the area inside the front door of a house",
"e": "Leave your shoes in the [hall]."
},
{
"w": "dining room",
"hu": "ebédlő",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the room where you eat meals",
"e": "We eat in the [dining room] on Sundays."
},
{
"w": "living room",
"hu": "nappali",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the room where you relax and watch TV",
"e": "We watch TV in the [living room]."
},
{
"w": "balcony",
"hu": "erkély",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a small area outside an upstairs window where you can stand or sit",
"e": "We have breakfast on the [balcony] in summer.",
"s": "Ooo"
},
{
"w": "houseboat",
"hu": "lakóhajó",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "a boat that people live on",
"e": "They live on a [houseboat] on the river.",
"s": "Oo"
},
{
"w": "roof",
"hu": "tető",
"l": "2.5",
"c": "noun",
"x": "booster",
"d": "the top part of a building",
"e": "There's a hole in the [roof] and the rain comes in."
},
{
"w": "bring together",
"hu": "összehoz",
"l": "2.7",
"c": "phrasal verb",
"d": "to make people meet or do something together",
"e": "The festival [brings together] people from all over the town."
},
{
"w": "find out",
"hu": "kiderít, megtud",
"l": "2.7",
"c": "phrasal verb",
"d": "to learn information about something",
"e": "I want to [find out] more about this app."
},
{
"w": "give away",
"hu": "elajándékoz",
"l": "2.7",
"c": "phrasal verb",
"d": "to give something to someone for free",
"e": "I [gave away] my old books to a library."
},
{
"w": "get on (with)",
"hu": "kijön (valakivel)",
"l": "2.7",
"c": "phrasal verb",
"d": "to have a friendly relationship with someone",
"e": "I [get on] well [with] my neighbours."
},
{
"w": "set up",
"hu": "létrehoz, elindít",
"l": "2.7",
"c": "phrasal verb",
"d": "to start a business, group or organisation",
"e": "My cousin [set up] a small online business."
},
{
"w": "go on",
"hu": "történik, zajlik",
"l": "2.7",
"c": "phrasal verb",
"d": "to happen",
"e": "What's [going on] in town this weekend?"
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
],
"texts": [
{
"l": "2.1",
"title": "Who does what?",
"v": 1,
"text": "In my family everyone helps with the housework. My dad cooks and cleans the cooker. My mum does the washing and irons the clothes. My sister lays the table and clears it after dinner. I take out the rubbish, water the plants and empty the dishwasher. On Saturdays we all tidy our rooms."
},
{
"l": "2.1",
"title": "The family rota",
"v": 2,
"text": "Here's our new family rota. Monday: Dad cooks, Emma lays the table. Tuesday: Mum does the shopping, Tom takes out the rubbish. Wednesday: everyone tidies their room. Thursday: Emma loads the dishwasher, Tom feeds the cat. Friday: pizza night – nobody cooks! Saturday: we all clean the house together. Sunday: rest day!"
},
{
"l": "2.2",
"title": "What were you doing?",
"v": 1,
"text": "At eight o'clock last night, my family was very busy. My mum was cooking dinner and my dad was washing the dishes. My little brother was playing a computer game. My sister wasn't doing her homework – she was chatting with her friends on her phone. And what was I doing? I was reading a book in bed."
},
{
"l": "2.2",
"title": "The moment the lights went out",
"v": 2,
"text": "At nine o'clock last night there was a power cut in our block. My dad was watching football, and my mum was talking to Grandma on the phone. My little sister was having a bath and she screamed! I was doing my homework on the computer, and I lost everything. Our neighbours were having a party, but suddenly it was very quiet."
},
{
"l": "2.3",
"title": "A better street",
"v": 1,
"text": "Two years ago our street was a mess. There was rubbish everywhere and the pavements were broken. Then some neighbours decided to change things. They organised a clean-up day and planted trees. The local council repaired the potholes. Now the street is clean and green, and people stop to chat with each other."
},
{
"l": "2.3",
"title": "Letter to the local newspaper",
"v": 2,
"text": "Dear Editor, Last year the council turned the old car park in our street into a small park. Some people were angry because they lost their parking spaces. But now children play there after school, and older people sit on the benches and chat. The street is quieter and cleaner. I think it was a change for the better. Yours, a neighbour"
},
{
"l": "2.4",
"title": "A noisy neighbour",
"v": 1,
"text": "My new neighbour plays loud music every night. At first I was annoyed, then I was fed up. I was worried that he would be angry if I complained. Finally, I knocked on his door and explained the problem. He was embarrassed – he didn't know the walls were so thin! Now he turns the music down after ten."
},
{
"l": "2.4",
"title": "Five rules for good neighbours",
"v": 2,
"text": "1. Say hello when you meet your neighbours. 2. Keep the music down after ten o'clock. 3. Offer help – carry shopping or water plants when someone is on holiday. 4. If there's a problem, talk about it politely before you complain to anyone. 5. Don't forget to say thank you. Small things make people feel happy, not annoyed."
},
{
"l": "2.5",
"title": "Life in a yurt",
"v": 1,
"text": "A yurt is a traditional round tent from Mongolia. It has a wooden frame covered with thick material. Inside, there's a wood stove in the middle and a chimney in the roof. The floor is covered with colourful rugs. Many yurts don't have electricity or running water. Life there is basic, but the yurt is warm and comfortable."
},
{
"l": "2.5",
"title": "A night in a cave house",
"v": 2,
"text": "In some parts of Hungary and Spain, people still live in cave houses. Last summer we stayed in one. The rooms are cut into the rock, so it's cool in summer and warm in winter. There aren't many windows, but the walls are painted white, so it's quite bright. The kitchen had an old wood stove. It was the most unusual home I've ever slept in!"
},
{
"l": "2.6",
"title": "An accident in the kitchen",
"v": 1,
"text": "I was making pancakes when the phone rang. While I was talking to my friend, the pan started to smoke. I ran back to the kitchen, but the pancake was already black. My dad came in when I was opening the window. We were laughing about it when the smoke alarm went off!"
},
{
"l": "2.6",
"title": "An embarrassing story",
"v": 2,
"text": "Last week I was walking to school when I saw my favourite singer. She was standing outside a café. I was so excited that I ran to her, but while I was running, I fell over a dog! Everyone was looking at me. The singer helped me up and laughed. While she was signing my notebook, the dog's owner was saying sorry again and again."
},
{
"l": "2.7",
"title": "An app for our street",
"v": 1,
"text": "Our street has a neighbourhood app. People use it to find out what's going on in the area. Last month someone set up a group for parents, and another neighbour gave away an old sofa. The app brings together people who never talked before. Now I get on well with neighbours I didn't know."
},
{
"l": "2.7",
"title": "Post on a neighbourhood app",
"v": 2,
"text": "Hi neighbours! I'm moving out next week, so I'm giving away some things for free: a desk, a lamp and lots of books. If you want them, message me and pick them up on Saturday. Also, does anyone want to set up a book club in our street? I'd love to stay in touch with people here. I've really got on well with my neighbours!"
},
{
"l": "2.8",
"title": "Can you help me?",
"v": 1,
"text": "A: Excuse me, could you help me, please? B: Of course. What's the problem? A: Would you mind carrying this box to the third floor? It's very heavy. B: No problem. A: Thank you so much! Could you also open the door for me? B: Sure. Here you are."
},
{
"l": "2.8",
"title": "Messages to a neighbour",
"v": 2,
"text": "Hello Mrs Kovács, I'm sorry to bother you, but could you water our plants this weekend? We're going away on Friday. Would you mind keeping our key? We'll be back on Sunday evening. Thank you so much! Reply: Of course, no problem! Could you leave the key under the mat? Have a lovely trip!"
},
{
"l": "2.9",
"title": "A strange night",
"v": 1,
"text": "Last weekend something strange happened. I was sleeping when I heard a noise in the garden. First, I thought it was a burglar. I looked out of the window and saw two little eyes. After that, I went downstairs with a torch. Finally, I saw it – a hedgehog was eating our cat's food!"
},
{
"l": "2.9",
"title": "Forum: The day our dog escaped",
"v": 2,
"text": "Last Sunday something crazy happened. First of all, we were having lunch in the garden when our dog, Bobo, saw a cat. Then he jumped over the fence and ran down the street! After that, we looked for him for two hours. Later, a neighbour called us – Bobo was sleeping on her sofa! In the end, she gave him a biscuit and we took him home."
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
"d": "the food you usually eat",
"e": "A healthy [diet] includes lots of fruit and vegetables.",
"s": "Oo"
},
{
"w": "variety",
"hu": "változatosság, választék",
"l": "3.1",
"c": "noun",
"d": "many different types of something",
"e": "The canteen offers a [variety] of salads."
},
{
"w": "portion",
"hu": "adag",
"l": "3.1",
"c": "noun",
"d": "the amount of food for one person",
"e": "Try to eat five [portions] of fruit and vegetables a day.",
"s": "Oo"
},
{
"w": "spinach",
"hu": "spenót",
"l": "3.1",
"c": "noun",
"d": "a vegetable with dark green leaves",
"e": "[Spinach] is full of vitamins.",
"s": "Oo"
},
{
"w": "broccoli",
"hu": "brokkoli",
"l": "3.1",
"c": "noun",
"d": "a green vegetable that looks like a little tree",
"e": "I don't like [broccoli], but I eat it because it's healthy.",
"s": "Ooo"
},
{
"w": "pineapple",
"hu": "ananász",
"l": "3.1",
"c": "noun",
"d": "a big tropical fruit, yellow inside, with a rough skin",
"e": "I put [pineapple] in my smoothie.",
"s": "Ooo"
},
{
"w": "smoothie",
"hu": "turmix, smoothie",
"l": "3.1",
"c": "noun",
"d": "a thick drink made from fruit, milk or yoghurt",
"e": "I have a banana [smoothie] for breakfast.",
"s": "Oo"
},
{
"w": "recipe",
"hu": "recept",
"l": "3.1",
"c": "noun",
"d": "instructions for cooking a dish",
"e": "Can you give me the [recipe] for this cake?",
"s": "Ooo"
},
{
"w": "delicious",
"hu": "finom, ízletes",
"l": "3.1",
"c": "adj",
"d": "tasting very good",
"e": "Grandma's soup is [delicious].",
"s": "oOo"
},
{
"w": "unhealthy",
"hu": "egészségtelen",
"l": "3.1",
"c": "adj",
"d": "not good for your body",
"e": "Eating crisps every day is [unhealthy].",
"s": "oOo"
},
{
"w": "heavy meal",
"hu": "nehéz étel",
"l": "3.1",
"c": "noun",
"d": "a big meal that makes you feel very full",
"e": "Don't eat a [heavy meal] before you go swimming."
},
{
"w": "be on a diet",
"hu": "diétázik",
"l": "3.1",
"c": "phrase",
"d": "to eat less or eat special food to lose weight",
"e": "My sister [is on a diet], so she doesn't eat sweets."
},
{
"w": "medium-sized",
"hu": "közepes méretű",
"l": "3.1",
"c": "adj",
"d": "not big and not small",
"e": "Can I have a [medium-sized] pizza, please?"
},
{
"w": "have a lot of energy",
"hu": "sok energiája van",
"l": "3.1",
"c": "phrase",
"d": "to feel strong and ready to be active",
"e": "After a good breakfast, I [have a lot of energy]."
},
{
"w": "healthy lifestyle",
"hu": "egészséges életmód",
"l": "3.1",
"c": "noun",
"d": "a way of living that is good for your body and mind",
"e": "Sleep and exercise are part of a [healthy lifestyle]."
},
{
"w": "veggie burger",
"hu": "zöldségburger",
"l": "3.1",
"c": "noun",
"d": "a burger made from vegetables, not meat",
"e": "I don't eat meat, so I ordered a [veggie burger]."
},
{
"w": "snack",
"hu": "nassolnivaló, harapnivaló",
"l": "3.1",
"c": "noun",
"d": "a small amount of food between meals",
"e": "An apple is a good [snack] between lessons."
},
{
"w": "additives",
"hu": "adalékanyagok",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "chemicals added to food to make it last longer or taste better",
"e": "This drink is full of [additives] and sugar.",
"s": "Ooo"
},
{
"w": "ingredients",
"hu": "hozzávalók",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "the foods you use to make a dish",
"e": "What [ingredients] do we need for pancakes?"
},
{
"w": "balanced diet",
"hu": "kiegyensúlyozott étrend",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "eating the right amounts of different kinds of food",
"e": "A [balanced diet] has the right amount of protein, carbohydrates and vitamins."
},
{
"w": "protein",
"hu": "fehérje",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "a substance in meat, fish and eggs that helps the body grow",
"e": "Eggs and fish are full of [protein].",
"s": "Oo"
},
{
"w": "carbohydrates",
"hu": "szénhidrátok",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "substances in foods such as bread, potatoes and rice",
"e": "Bread, rice and pasta contain [carbohydrates]."
},
{
"w": "calories",
"hu": "kalóriák",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "units that measure the energy in food",
"e": "A can of cola has about 140 [calories].",
"s": "Ooo"
},
{
"w": "nutritious",
"hu": "tápláló",
"l": "3.1",
"c": "adj",
"x": "booster",
"d": "very good for your body",
"e": "Beans are cheap and very [nutritious].",
"s": "oOo"
},
{
"w": "vegetarian",
"hu": "vegetáriánus",
"l": "3.1",
"c": "noun",
"x": "booster",
"d": "a person who doesn't eat meat or fish",
"e": "She's a [vegetarian], so she doesn't eat meat or fish."
},
{
"w": "Awesome!",
"hu": "Szuper!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said when something is great",
"e": "A: I've got tickets for the concert! B: [Awesome!]"
},
{
"w": "check out",
"hu": "megnéz, kipróbál",
"l": "3.1",
"c": "phrasal verb",
"x": "real",
"d": "to look at something because it is interesting",
"e": "You should [check out] this new café – it's great."
},
{
"w": "Seriously?!",
"hu": "Komolyan?!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said when you are surprised and can't believe something",
"e": "A: I've just won a new phone. B: [Seriously?!]"
},
{
"w": "Wait a minute!",
"hu": "Várj csak!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said when you want someone to stop or think",
"e": "[Wait a minute!] I've forgotten my bag."
},
{
"w": "Well done!",
"hu": "Szép munka!",
"l": "3.1",
"c": "phrase",
"x": "real",
"d": "said to praise someone",
"e": "You got 100% on the test. [Well done!]"
},
{
"w": "develop (a habit)",
"hu": "kialakít (szokást)",
"l": "3.4",
"c": "verb",
"d": "to start doing something regularly",
"e": "I'm trying to [develop] a habit of going to bed earlier."
},
{
"w": "give up",
"hu": "abbahagy, lemond róla",
"l": "3.4",
"c": "phrasal verb",
"d": "to stop doing or having something",
"e": "My dad [gave up] sugar in his coffee."
},
{
"w": "succeed (in)",
"hu": "sikerül, sikeres (valamiben)",
"l": "3.4",
"c": "verb",
"d": "to do what you wanted to do",
"e": "She [succeeded in] running five kilometres without stopping."
},
{
"w": "focus on",
"hu": "összpontosít valamire",
"l": "3.4",
"c": "phrasal verb",
"d": "to give all your attention to one thing",
"e": "Turn off your phone and [focus on] your homework."
},
{
"w": "keep track of",
"hu": "nyomon követ",
"l": "3.4",
"c": "phrase",
"d": "to check something regularly so you know what is happening",
"e": "I use an app to [keep track of] how much water I drink."
},
{
"w": "patient",
"hu": "türelmes",
"l": "3.4",
"c": "adj",
"d": "able to wait calmly without getting angry",
"e": "Be [patient] – new habits take time.",
"s": "Oo"
},
{
"w": "make (a habit)",
"hu": "szokássá tesz",
"l": "3.4",
"c": "verb",
"d": "to start doing something so often that it becomes normal",
"e": "I want to [make] reading before bed a habit."
},
{
"w": "make a mistake",
"hu": "hibázik",
"l": "3.4",
"c": "collocation",
"d": "to do something wrong",
"e": "Don't worry if you [make a mistake] – everyone does."
},
{
"w": "plan in advance",
"hu": "előre tervez",
"l": "3.4",
"c": "phrase",
"d": "to plan something before it happens",
"e": "If you [plan] your meals [in advance], you eat better."
},
{
"w": "do a warm-up",
"hu": "bemelegít",
"l": "3.5",
"c": "collocation",
"d": "to do easy exercises before sport",
"e": "Always [do a warm-up] before you play football."
},
{
"w": "do press-ups",
"hu": "fekvőtámaszozik",
"l": "3.5",
"c": "collocation",
"d": "to push your body up and down from the floor with your arms",
"e": "I [do] twenty [press-ups] every morning."
},
{
"w": "score a goal",
"hu": "gólt lő",
"l": "3.5",
"c": "collocation",
"d": "to get the ball into the goal",
"e": "Our best player [scored a goal] in the last minute."
},
{
"w": "score points",
"hu": "pontot szerez",
"l": "3.5",
"c": "collocation",
"d": "to win points in a game",
"e": "You [score points] when the ball hits the floor on the other side."
},
{
"w": "racket",
"hu": "ütő",
"l": "3.5",
"c": "noun",
"d": "a bat with strings, used in tennis or badminton",
"e": "I need a new tennis [racket].",
"s": "Oo"
},
{
"w": "badminton",
"hu": "tollaslabda",
"l": "3.5",
"c": "noun",
"d": "a game where you hit a light object over a high net with a racket",
"e": "We play [badminton] in PE.",
"s": "Ooo"
},
{
"w": "volleyball",
"hu": "röplabda",
"l": "3.5",
"c": "noun",
"d": "a game where two teams hit a ball over a high net with their hands",
"e": "Our class [volleyball] team won the tournament.",
"s": "Ooo"
},
{
"w": "treadmill",
"hu": "futópad",
"l": "3.5",
"c": "noun",
"d": "a machine in a gym you walk or run on",
"e": "I run on the [treadmill] when it's raining.",
"s": "Oo"
},
{
"w": "tracksuit",
"hu": "melegítő, tréningruha",
"l": "3.5",
"c": "noun",
"d": "loose, warm clothes for sport",
"e": "Wear a [tracksuit] and trainers for PE.",
"s": "Oo"
},
{
"w": "trainers",
"hu": "sportcipő",
"l": "3.5",
"c": "noun",
"d": "shoes for sport",
"e": "My [trainers] are dirty after the football match.",
"s": "Oo"
},
{
"w": "helmet",
"hu": "sisak",
"l": "3.5",
"c": "noun",
"d": "a hard hat that protects your head",
"e": "Always wear a [helmet] when you ride a bike.",
"s": "Oo"
},
{
"w": "court",
"hu": "pálya (tenisz, kosár)",
"l": "3.5",
"c": "noun",
"d": "the area where you play tennis, basketball or volleyball",
"e": "The basketball [court] is behind the school."
},
{
"w": "support (a team)",
"hu": "szurkol (csapatnak)",
"l": "3.5",
"c": "verb",
"d": "to like a team and want them to win",
"e": "Which football team do you [support]?"
},
{
"w": "go jogging",
"hu": "kocogni megy",
"l": "3.5",
"c": "phrase",
"d": "to run slowly for exercise",
"e": "My mum [goes jogging] in the park before work."
},
{
"w": "go hiking",
"hu": "túrázni megy",
"l": "3.5",
"c": "phrase",
"d": "to go for a long walk in the countryside or mountains",
"e": "We [go hiking] in the Mátra every autumn."
},
{
"w": "running track",
"hu": "futópálya",
"l": "3.5",
"c": "noun",
"x": "booster",
"d": "a track where people run races",
"e": "The school has a new [running track]."
},
{
"w": "do athletics",
"hu": "atletizál",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to do sports like running and jumping",
"e": "She [does athletics] – she's great at the long jump."
},
{
"w": "train",
"hu": "edz",
"l": "3.5",
"c": "verb",
"x": "booster",
"d": "to practise a sport to get better at it",
"e": "The team [trains] three times a week."
},
{
"w": "go ice skating",
"hu": "korcsolyázni megy",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to move on ice wearing special boots",
"e": "In winter we [go ice skating] in the City Park."
},
{
"w": "do yoga",
"hu": "jógázik",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to do exercises for the body and mind with slow movements",
"e": "My aunt [does yoga] to relax."
},
{
"w": "do karate",
"hu": "karatézik",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to do a Japanese fighting sport",
"e": "My little brother [does karate] after school."
},
{
"w": "go for a walk",
"hu": "sétálni megy",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to walk for pleasure",
"e": "Let's [go for a walk] after lunch."
},
{
"w": "go to a dance class",
"hu": "táncórára jár",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to have dance lessons",
"e": "I [go to a dance class] on Thursdays."
},
{
"w": "go to the gym",
"hu": "edzőterembe jár",
"l": "3.5",
"c": "phrase",
"x": "booster",
"d": "to exercise in a gym",
"e": "My brother [goes to the gym] every day."
},
{
"w": "play rugby",
"hu": "rögbizik",
"l": "3.5",
"c": "collocation",
"x": "booster",
"d": "to play a team sport with an oval ball",
"e": "In the UK many students [play rugby] at school."
},
{
"w": "shoot",
"hu": "lő (labdát)",
"l": "3.5",
"c": "verb",
"x": "booster",
"d": "to kick or throw the ball towards the goal",
"e": "He [shot] but the goalkeeper caught the ball."
},
{
"w": "employee",
"hu": "alkalmazott",
"l": "3.7",
"c": "noun",
"d": "a person who works for a company",
"e": "The company has 200 [employees].",
"s": "oOo"
},
{
"w": "scientist",
"hu": "tudós",
"l": "3.7",
"c": "noun",
"d": "a person whose job is science",
"e": "A [scientist] studied how walking helps our brain.",
"s": "Ooo"
},
{
"w": "notice",
"hu": "észrevesz",
"l": "3.7",
"c": "verb",
"d": "to see or become aware of something",
"e": "Did you [notice] the new posters in the corridor?",
"s": "Oo"
},
{
"w": "benefit",
"hu": "hasznot húz; előny",
"l": "3.7",
"c": "verb",
"d": "to get something good from something",
"e": "Walking to school has many health [benefits].",
"s": "Ooo"
},
{
"w": "creative",
"hu": "kreatív",
"l": "3.7",
"c": "adj",
"d": "good at thinking of new ideas or making things",
"e": "Walking helps me to be more [creative].",
"s": "oOo"
},
{
"w": "solution",
"hu": "megoldás",
"l": "3.7",
"c": "noun",
"d": "a way to solve a problem",
"e": "We need a [solution] to the traffic problem near our school.",
"s": "oOo"
},
{
"w": "in my opinion",
"hu": "véleményem szerint",
"l": "3.9",
"c": "phrase",
"d": "I think that…",
"e": "[In my opinion], schools should start later."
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
],
"texts": [
{
"l": "3.1",
"title": "My week of healthy eating",
"v": 1,
"text": "Last week I tried to have a healthy lifestyle. Every morning I made a smoothie with spinach and pineapple. For lunch I had a veggie burger and a big portion of salad. I didn't eat any unhealthy snacks, and I didn't have a heavy meal in the evening. By Friday I had a lot of energy and I felt great."
},
{
"l": "3.1",
"title": "A recipe for a green smoothie",
"v": 2,
"text": "You need: a handful of spinach, half a pineapple, one banana and a glass of water. Put everything in a blender and mix for one minute. It's delicious and it gives you a lot of energy. It's a great snack, and it's much healthier than fizzy drinks or crisps."
},
{
"l": "3.2",
"title": "What's in my fridge?",
"v": 1,
"text": "There isn't much food in my fridge today. There are a few eggs and a little cheese, but there aren't many vegetables. There's a lot of milk because my mum bought too much yesterday. How much juice is there? Not enough for breakfast! I think we need to go shopping, and we shouldn't buy too many sweets."
},
{
"l": "3.2",
"title": "A shopping list conversation",
"v": 2,
"text": "A: How much milk do we need? B: Not much – just one bottle. A: And how many apples? B: A few – maybe six. A: Is there any rice? B: There's a little, but not enough for dinner. A: OK, rice too. B: And don't buy too many biscuits this time!"
},
{
"l": "3.3",
"title": "Is it healthy for the planet too?",
"v": 1,
"text": "Avocados are delicious and full of vitamins. But is avocado toast good for the planet? Farmers need a lot of water to grow avocados, and planes carry them thousands of kilometres. Some scientists say we should eat more local food. In my opinion, that's a good idea, but it isn't always easy in winter."
},
{
"l": "3.3",
"title": "Fact or opinion? A school canteen survey",
"v": 2,
"text": "Our class did a survey about the school canteen. Fact: 60% of students eat there every day. Fact: the canteen serves vegetables three times a week. Opinion: most students think the food is boring. Opinion: some teachers think the portions are too big. In my opinion, the canteen should ask students for ideas."
},
{
"l": "3.4",
"title": "Small steps",
"v": 1,
"text": "It's hard to develop a new habit. Last month I decided to drink more water. First, I put a bottle on my desk. Then I used an app to keep track of how many glasses I drank. Some days I forgot, but I was patient. Now it's a normal part of my day. Focus on one small habit at a time!"
},
{
"l": "3.4",
"title": "Three tips for new habits",
"v": 2,
"text": "1. Start small: do five press-ups, not fifty. 2. Keep track of your progress with an app or a calendar. 3. Be patient – it takes about two months to make something a habit. And if you make a mistake, don't give up. Just start again tomorrow!"
},
{
"l": "3.5",
"title": "Our school sports day",
"v": 1,
"text": "On sports day everyone wears a tracksuit and trainers. First, we do a warm-up together. Then the competitions start. Some students play volleyball or badminton on the courts. Others go jogging around the running track. Last year my class scored the most points, and our best player scored three goals in the football match."
},
{
"l": "3.5",
"title": "My sports week",
"v": 2,
"text": "On Monday I go jogging in the park. On Wednesday I play badminton with my sister – I need a new racket! On Friday I go to the gym and run on the treadmill. At the weekend I support my local football team. Last Saturday they scored three goals!"
},
{
"l": "3.6",
"title": "Pool rules",
"v": 1,
"text": "At our swimming pool you must have a shower before you swim. You mustn't run near the water, and you mustn't eat in the pool. You don't have to bring a towel because they give you one. Children under ten have to swim with an adult. You needn't book in advance – just come and enjoy it!"
},
{
"l": "3.6",
"title": "Rules at home",
"v": 2,
"text": "At home I have to make my bed every morning, and I must be home by nine on school days. I don't have to cook – my parents do it. I mustn't use my phone at dinner. At weekends I needn't get up early, but I have to help with the shopping. What rules do you have?"
},
{
"l": "3.7",
"title": "Why I walk to school",
"v": 1,
"text": "I walk to school every day. It takes twenty minutes, but I love it. Scientists say walking is good for our body and our brain. When I walk, I notice things – new shops, birds, the weather. I arrive at school awake and creative. Walking has another benefit too: it's free, and it doesn't pollute the air."
},
{
"l": "3.7",
"title": "Walking meetings",
"v": 2,
"text": "Some companies have a new idea: walking meetings. Instead of sitting in an office, employees walk in a park while they discuss their work. Scientists noticed that people are more creative when they walk. Walking also helps people feel less stressed. One manager says, \"We find better solutions outside than in the meeting room.\""
},
{
"l": "3.8",
"title": "I can't sleep!",
"v": 1,
"text": "A: I'm always tired. I can't sleep at night. B: Why don't you turn off your phone an hour before bed? A: That's a good idea. What else should I do? B: You should go for a walk in the evening. And don't drink cola after six. A: OK, I'll try that. Thanks!"
},
{
"l": "3.8",
"title": "Problem page",
"v": 2,
"text": "Dear Ask Amy, I want to get fit, but I hate running. What should I do? – Leo. Dear Leo, You don't have to run! Why don't you try swimming or dancing? You could also cycle to school. If I were you, I'd ask a friend to join you – it's more fun. – Amy"
},
{
"l": "3.9",
"title": "Should schools sell junk food?",
"v": 1,
"text": "In my opinion, schools shouldn't sell junk food. Firstly, students need healthy food to concentrate in lessons. Secondly, if crisps and sweets are easy to buy, many students won't choose fruit. Some people think students should decide for themselves. However, I believe schools should help young people develop healthy habits."
},
{
"l": "3.9",
"title": "Should PE be every day?",
"v": 2,
"text": "I think students should have PE every day. Firstly, many teenagers sit for hours in front of screens. Secondly, sport helps us concentrate better in lessons. Some people say there isn't enough time in the timetable. However, even twenty minutes of exercise a day can make a big difference."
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
"d": "a flash of bright light in the sky during a storm",
"e": "The tree was hit by [lightning].",
"s": "Oo"
},
{
"w": "thunder",
"hu": "mennydörgés",
"l": "4.1",
"c": "noun",
"d": "the loud noise in the sky during a storm",
"e": "I heard [thunder] in the middle of the night.",
"s": "Oo"
},
{
"w": "storm",
"hu": "vihar",
"l": "4.1",
"c": "noun",
"d": "very bad weather with strong wind and rain",
"e": "A big [storm] knocked down trees in our street."
},
{
"w": "wind",
"hu": "szél",
"l": "4.1",
"c": "noun",
"d": "moving air",
"e": "The [wind] was so strong that my umbrella broke."
},
{
"w": "blow",
"hu": "fúj (szél)",
"l": "4.1",
"c": "verb",
"d": "(of the wind) to move air",
"e": "The wind is [blowing] hard today."
},
{
"w": "freezing",
"hu": "fagyos, nagyon hideg",
"l": "4.1",
"c": "adj",
"d": "very, very cold",
"e": "It's [freezing] outside – wear a hat and gloves.",
"s": "Oo"
},
{
"w": "degrees",
"hu": "fok",
"l": "4.1",
"c": "noun",
"d": "the unit we use to measure temperature",
"e": "It's 35 [degrees] today!",
"s": "oO"
},
{
"w": "foggy",
"hu": "ködös",
"l": "4.1",
"c": "adj",
"d": "with thick cloud near the ground, so you can't see far",
"e": "It was so [foggy] that I couldn't see the end of the street.",
"s": "Oo"
},
{
"w": "shine",
"hu": "süt (nap)",
"l": "4.1",
"c": "verb",
"d": "(of the sun) to give light",
"e": "The sun is [shining] – let's go outside."
},
{
"w": "mild",
"hu": "enyhe",
"l": "4.1",
"c": "adj",
"d": "not too hot and not too cold",
"e": "Winters here are quite [mild]."
},
{
"w": "sunny",
"hu": "napos",
"l": "4.1",
"c": "adj",
"d": "with a lot of sun",
"e": "It was [sunny] all week at Lake Balaton.",
"s": "Oo"
},
{
"w": "snow",
"hu": "havazik; hó",
"l": "4.1",
"c": "verb",
"d": "soft white pieces of frozen water that fall from the sky",
"e": "It [snowed] all night and the roads were white."
},
{
"w": "wet",
"hu": "nedves, esős",
"l": "4.1",
"c": "adj",
"d": "rainy; covered in water",
"e": "Take an umbrella – it's very [wet] today."
},
{
"w": "windy",
"hu": "szeles",
"l": "4.1",
"c": "adj",
"d": "with a lot of wind",
"e": "It's too [windy] to play badminton outside.",
"s": "Oo"
},
{
"w": "cloudy",
"hu": "felhős",
"l": "4.1",
"c": "adj",
"d": "with a lot of clouds",
"e": "It's [cloudy] but it isn't raining.",
"s": "Oo"
},
{
"w": "shower",
"hu": "zápor",
"l": "4.1",
"c": "noun",
"d": "a short period of rain",
"e": "There will be a few [showers] in the afternoon.",
"s": "Oo"
},
{
"w": "monsoon",
"hu": "monszun",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "the season when it rains a lot in Southern Asia",
"e": "In India, the [monsoon] brings heavy rain in summer.",
"s": "oO"
},
{
"w": "downpour",
"hu": "felhőszakadás",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a heavy, sudden fall of rain",
"e": "We got completely wet in the sudden [downpour].",
"s": "Oo"
},
{
"w": "typhoon",
"hu": "tájfun",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a violent storm with very strong winds in the Pacific",
"e": "A [typhoon] hit the coast of Japan.",
"s": "oO"
},
{
"w": "gale",
"hu": "viharos szél",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a very strong wind",
"e": "The [gale] damaged roofs in our village."
},
{
"w": "weather forecast",
"hu": "időjárás-előrejelzés",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "information about what the weather will be like",
"e": "The [weather forecast] says it will rain tomorrow."
},
{
"w": "blizzard",
"hu": "hóvihar",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a snowstorm with very strong wind",
"e": "The roads were closed because of the [blizzard].",
"s": "Oo"
},
{
"w": "gentle breeze",
"hu": "enyhe szellő",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a light, pleasant wind",
"e": "There was a [gentle breeze] at the beach."
},
{
"w": "rainbow",
"hu": "szivárvány",
"l": "4.1",
"c": "noun",
"x": "booster",
"d": "a curve of colours in the sky after rain",
"e": "Look! There's a [rainbow] over the lake.",
"s": "Oo"
},
{
"w": "Can you believe it?",
"hu": "El tudod hinni?",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when something is very surprising",
"e": "We got a day off school because of the snow. [Can you believe it?]"
},
{
"w": "Here you go!",
"hu": "Tessék!",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when you give someone something",
"e": "A: Can I borrow a pen? B: Sure. [Here you go!]"
},
{
"w": "I don't think so.",
"hu": "Nem hiszem.",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "a polite way to say no or disagree",
"e": "A: Will it rain today? B: [I don't think so.]"
},
{
"w": "What on earth is happening?",
"hu": "Mi a csuda történik?",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when you are very surprised or confused",
"e": "There are police cars everywhere. [What on earth is happening?]"
},
{
"w": "Wish me luck!",
"hu": "Szoríts nekem!",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said before you do something difficult",
"e": "My exam starts in five minutes. [Wish me luck!]"
},
{
"w": "Yippee!",
"hu": "Hurrá!",
"l": "4.1",
"c": "phrase",
"x": "real",
"d": "said when you are very happy",
"e": "[Yippee!] No school tomorrow!"
},
{
"w": "glacier",
"hu": "gleccser",
"l": "4.3",
"c": "noun",
"d": "a very large mass of ice that moves slowly",
"e": "The [glacier] is getting smaller every year.",
"s": "Ooo"
},
{
"w": "melt",
"hu": "olvad",
"l": "4.3",
"c": "verb",
"d": "to change from ice to water because of heat",
"e": "The ice cream [melted] in the sun."
},
{
"w": "stream",
"hu": "patak",
"l": "4.3",
"c": "noun",
"d": "a small river",
"e": "We drank water from a mountain [stream]."
},
{
"w": "pipe",
"hu": "cső",
"l": "4.3",
"c": "noun",
"d": "a tube that carries water or gas",
"e": "A water [pipe] broke under the street."
},
{
"w": "container",
"hu": "tároló, edény",
"l": "4.3",
"c": "noun",
"d": "a box, bottle or bag you keep things in",
"e": "Keep the water in a plastic [container].",
"s": "oOo"
},
{
"w": "artificial",
"hu": "mesterséges",
"l": "4.3",
"c": "adj",
"d": "made by people, not natural",
"e": "They built an [artificial] lake to store water."
},
{
"w": "water (v)",
"hu": "öntöz, locsol",
"l": "4.3",
"c": "verb",
"d": "to give water to plants or fields",
"e": "Farmers [water] their fields when there's no rain."
},
{
"w": "access",
"hu": "hozzáférés",
"l": "4.3",
"c": "noun",
"d": "the chance or right to use something",
"e": "Millions of people don't have [access] to clean water.",
"s": "Oo"
},
{
"w": "shy",
"hu": "félénk",
"l": "4.4",
"c": "adj",
"d": "nervous and quiet with people you don't know",
"e": "I was very [shy] when I started secondary school."
},
{
"w": "make friends",
"hu": "barátokat szerez",
"l": "4.4",
"c": "phrase",
"d": "to meet people and become friends with them",
"e": "It's easy to [make friends] at summer camp."
},
{
"w": "argue with",
"hu": "veszekszik valakivel",
"l": "4.4",
"c": "phrase",
"d": "to talk angrily with someone because you disagree",
"e": "I often [argue with] my brother about the TV."
},
{
"w": "addicted to",
"hu": "függ valamitől",
"l": "4.4",
"c": "adj",
"d": "unable to stop doing or using something",
"e": "Some teenagers are [addicted to] their phones."
},
{
"w": "criticise",
"hu": "kritizál",
"l": "4.4",
"c": "verb",
"d": "to say what is bad about someone or something",
"e": "Don't [criticise] your friends in front of others.",
"s": "Ooo"
},
{
"w": "hurt",
"hu": "megbánt, fáj",
"l": "4.4",
"c": "verb",
"d": "to make someone feel pain or feel sad",
"e": "What she said really [hurt] me."
},
{
"w": "anxious",
"hu": "szorongó, nyugtalan",
"l": "4.4",
"c": "adj",
"d": "worried and nervous",
"e": "I always feel [anxious] before a test.",
"s": "Oo"
},
{
"w": "achieve a goal",
"hu": "elér egy célt",
"l": "4.4",
"c": "collocation",
"d": "to do what you planned or wanted to do",
"e": "If you work hard, you can [achieve your goal]."
},
{
"w": "forest fire",
"hu": "erdőtűz",
"l": "4.5",
"c": "noun",
"d": "a big fire that burns trees in a forest",
"e": "The [forest fire] destroyed thousands of trees."
},
{
"w": "volcanic eruption",
"hu": "vulkánkitörés",
"l": "4.5",
"c": "noun",
"d": "when hot rock and smoke come out of a volcano",
"e": "The [volcanic eruption] covered the town in ash."
},
{
"w": "earthquake",
"hu": "földrengés",
"l": "4.5",
"c": "noun",
"d": "a sudden shaking of the ground",
"e": "The [earthquake] damaged many buildings.",
"s": "Oo"
},
{
"w": "drought",
"hu": "aszály",
"l": "4.5",
"c": "noun",
"d": "a long time with no rain",
"e": "There was a [drought] and the crops died."
},
{
"w": "avalanche",
"hu": "lavina",
"l": "4.5",
"c": "noun",
"d": "a large amount of snow falling down a mountain",
"e": "Skiers must be careful because of the danger of an [avalanche].",
"s": "Ooo"
},
{
"w": "hurricane",
"hu": "hurrikán",
"l": "4.5",
"c": "noun",
"d": "a very strong storm with violent wind",
"e": "The [hurricane] destroyed many houses in Florida.",
"s": "Ooo"
},
{
"w": "tornado",
"hu": "tornádó",
"l": "4.5",
"c": "noun",
"d": "a strong wind that turns very fast in a circle",
"e": "A [tornado] picked up cars and trees.",
"s": "oOo"
},
{
"w": "tsunami",
"hu": "cunami",
"l": "4.5",
"c": "noun",
"d": "a very big wave caused by an earthquake under the sea",
"e": "The [tsunami] hit the coast after the earthquake.",
"s": "oOo"
},
{
"w": "heatwave",
"hu": "hőség, kánikula",
"l": "4.5",
"c": "noun",
"d": "a period of very hot weather",
"e": "During the [heatwave] it was over 40 degrees.",
"s": "Oo"
},
{
"w": "flood",
"hu": "árvíz",
"l": "4.5",
"c": "noun",
"d": "a lot of water covering land that is usually dry",
"e": "After the heavy rain there was a [flood] in the village."
},
{
"w": "damage",
"hu": "megrongál; kár",
"l": "4.5",
"c": "verb",
"d": "to break or harm something",
"e": "The storm [damaged] our roof.",
"s": "Oo"
},
{
"w": "survive",
"hu": "túlél",
"l": "4.5",
"c": "verb",
"d": "to stay alive after something dangerous",
"e": "Everyone [survived] the earthquake.",
"s": "oO"
},
{
"w": "rescue",
"hu": "kiment, megment",
"l": "4.5",
"c": "verb",
"d": "to save someone from danger",
"e": "Firefighters [rescued] a family from the burning house.",
"s": "Oo"
},
{
"w": "warn",
"hu": "figyelmeztet",
"l": "4.5",
"c": "verb",
"d": "to tell someone about a danger",
"e": "Scientists [warned] people about the hurricane."
},
{
"w": "predict",
"hu": "előre jelez, megjósol",
"l": "4.5",
"c": "verb",
"d": "to say what will happen in the future",
"e": "It's difficult to [predict] earthquakes.",
"s": "oO"
},
{
"w": "warning",
"hu": "figyelmeztetés",
"l": "4.5",
"c": "noun",
"d": "information that tells people about a danger",
"e": "We got a storm [warning] on our phones.",
"s": "Oo"
},
{
"w": "tremor",
"hu": "(kisebb) földrengés, rengés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a small earthquake",
"e": "We felt a small [tremor], but nothing was damaged.",
"s": "Oo"
},
{
"w": "lava",
"hu": "láva",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "hot liquid rock that comes out of a volcano",
"e": "Hot [lava] came down the side of the volcano.",
"s": "Oo"
},
{
"w": "electrical storm",
"hu": "zivatar villámlással",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a storm with thunder and lightning",
"e": "There was an [electrical storm] with lots of lightning."
},
{
"w": "emergency",
"hu": "vészhelyzet",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a serious situation that needs action immediately",
"e": "In an [emergency], call 112."
},
{
"w": "sandstorm",
"hu": "homokvihar",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a storm in a desert in which wind blows sand into the air",
"e": "The [sandstorm] made it impossible to see.",
"s": "Oo"
},
{
"w": "global warming",
"hu": "globális felmelegedés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "the increase in the temperature of the Earth",
"e": "[Global warming] is causing more heatwaves."
},
{
"w": "safety measure",
"hu": "biztonsági intézkedés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "something you do to protect people from danger",
"e": "Wearing a seatbelt is an important [safety measure]."
},
{
"w": "landslide",
"hu": "földcsuszamlás",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a lot of earth and rock falling down a hill",
"e": "A [landslide] blocked the mountain road.",
"s": "Oo"
},
{
"w": "natural disaster",
"hu": "természeti katasztrófa",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a terrible event caused by nature, like a flood or earthquake",
"e": "Floods and earthquakes are [natural disasters]."
},
{
"w": "pollution",
"hu": "szennyezés",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "dirty air, water or land, caused by people",
"e": "Air [pollution] is a big problem in many cities.",
"s": "oOo"
},
{
"w": "protect",
"hu": "megvéd",
"l": "4.5",
"c": "verb",
"x": "booster",
"d": "to keep someone or something safe",
"e": "Sunglasses [protect] your eyes from the sun.",
"s": "oO"
},
{
"w": "volcano",
"hu": "vulkán",
"l": "4.5",
"c": "noun",
"x": "booster",
"d": "a mountain that hot rock and smoke can come out of",
"e": "Etna is an active [volcano] in Italy.",
"s": "oOo"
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
],
"texts": [
{
"l": "4.1",
"title": "A crazy weather week",
"v": 1,
"text": "What a week! On Monday it was sunny and mild. On Tuesday it was foggy and I couldn't see the end of my street. On Wednesday there was a storm with thunder and lightning. On Thursday it was freezing – minus five degrees! And on Friday? It snowed. I never know what to wear."
},
{
"l": "4.1",
"title": "The weather forecast",
"v": 2,
"text": "Here's the weather forecast for tomorrow. In the morning it will be cloudy and foggy in the north. In the afternoon there will be showers and a strong wind. In the south it will stay sunny and mild, about eighteen degrees. At night it will be freezing, so wear a warm coat!"
},
{
"l": "4.2",
"title": "Summer or winter?",
"v": 1,
"text": "My sister thinks winter is better than summer, but I don't agree. Summer days are longer and warmer, and the holidays are much more fun. Winter isn't as bad as I say, though – skiing is more exciting than swimming. But the weather in winter is colder and wetter, so for me summer is the winner."
},
{
"l": "4.2",
"title": "Train or plane?",
"v": 2,
"text": "Is it better to travel from Budapest to Vienna by train or by plane? The plane is faster, but the train isn't as expensive. The train station is closer to the city centre than the airport, and the train is more comfortable. Flying is worse for the environment, too. For me, the train is the best choice."
},
{
"l": "4.3",
"title": "Ice for the summer",
"v": 1,
"text": "In some mountain villages there isn't enough water in spring because there's very little rain. The glaciers are melting and the streams are getting smaller. Some engineers had a clever idea: they use pipes to bring water from streams in winter and make tall artificial glaciers. In spring, the ice melts slowly and farmers can water their fields."
},
{
"l": "4.3",
"title": "Catching water from fog",
"v": 2,
"text": "In some dry places it almost never rains, but there's a lot of fog. People there catch water from fog with big nets. The tiny drops of water stick to the nets and run down into containers. A single net can collect hundreds of litres a day. This water is used for drinking and for watering plants."
},
{
"l": "4.4",
"title": "Shy at a new school",
"v": 1,
"text": "Lena was shy at her new school and didn't make any friends. She was anxious every morning. Then she decided to solve the problem step by step. First, she joined the drama club. Next, she asked a classmate to help her with maths. Two months later, she had three good friends and she was much happier."
},
{
"l": "4.4",
"title": "Five steps to solve a problem",
"v": 2,
"text": "Step 1: Say what the problem is. Step 2: Think of different solutions. Step 3: Choose the best one. Step 4: Try it. Step 5: Check if it worked. Last month I argued with my brother about the computer. We used these steps and made a timetable. Now we don't argue anymore!"
},
{
"l": "4.5",
"title": "What to do in an earthquake",
"v": 1,
"text": "Earthquakes can happen without any warning. If you feel the ground shaking, don't run outside. Get under a strong table and protect your head. Stay away from windows. After the earthquake, check if anyone is hurt and listen to the radio for information. Rescue teams will come, so stay calm. These safety measures help people survive."
},
{
"l": "4.5",
"title": "A news report",
"v": 2,
"text": "Yesterday a powerful hurricane hit the coast. Strong winds damaged hundreds of houses, and heavy rain caused floods in several villages. Rescue teams worked all night. Luckily, scientists had predicted the storm, so most people left their homes in time. Everyone survived, but the clean-up will take weeks."
},
{
"l": "4.6",
"title": "The most extreme places",
"v": 1,
"text": "Antarctica is the coldest and windiest place on Earth. The Atacama Desert is the driest. The hottest temperature ever was in Death Valley in the USA – it's too hot to go there in summer! Is any place warm enough and wet enough for everyone? Maybe Hungary isn't the most exciting country, but its weather is quite comfortable."
},
{
"l": "4.6",
"title": "My town's records",
"v": 2,
"text": "The oldest building in my town is the church. It's over five hundred years old. The tallest building is a hotel, but it isn't tall enough to see the whole town. The busiest street is the main road – it's too noisy to live there. And the best place? The park by the river, of course."
},
{
"l": "4.7",
"title": "The smells of my city",
"v": 1,
"text": "Every city has its own smell. In my town, the mornings smell of fresh bread from the baker's. In summer, the streets smell of hot pavement and ice cream. When it rains, the park smells of wet grass. In winter there's the smell of wood smoke from chimneys. What does your city smell like?"
},
{
"l": "4.7",
"title": "A smell map",
"v": 2,
"text": "A scientist walks around cities with groups of people and asks them to notice smells. They make a \"smell map\" of the city. Some smells are pleasant, like flowers, coffee or fresh bread. Others are not, like traffic or rubbish. The scientist thinks smells can help us understand a city and its history better."
},
{
"l": "4.8",
"title": "Good news, bad news",
"v": 1,
"text": "A: Guess what? I passed my driving test! B: That's fantastic! Congratulations! A: But I have some bad news too. The car broke down on the way home. B: Oh no! That's awful. What happened? A: I don't know. My dad is fixing it now. B: Well, at least you passed!"
},
{
"l": "4.8",
"title": "Reacting to news",
"v": 2,
"text": "A: I've got some bad news. Our trip is cancelled. B: Oh no! What a shame. Why? A: There's a storm warning for the weekend. B: That's terrible. But maybe we can go next month? A: Yes, actually, that's the good news – the teacher said we can go in March! B: Brilliant!"
},
{
"l": "4.9",
"title": "Re: Best place for a winter weekend?",
"v": 1,
"text": "Hi Tom! I think you should go to the Mátra mountains. It's the highest part of Hungary, so there's usually snow in January. You can go skiing or hiking. It isn't too expensive, and the views are amazing. Take warm clothes, because it can be freezing at night! Have a great time."
},
{
"l": "4.9",
"title": "Re: Too hot to sleep!",
"v": 2,
"text": "Hi Mia, I know how you feel – it's been so hot this week! Here are my tips. Keep your curtains closed during the day. At night, open the windows to let fresh air in. Put a wet towel near the fan – it really helps! Also, drink lots of water. Hope you sleep better!"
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
"d": "one of the parts the school year is divided into",
"e": "The autumn [term] ends in December."
},
{
"w": "primary school",
"hu": "általános iskola (alsó)",
"l": "5.1",
"c": "noun",
"d": "the school for children from about 6 to 10 or 11",
"e": "My little sister is still in [primary school]."
},
{
"w": "secondary school",
"hu": "középiskola",
"l": "5.1",
"c": "noun",
"d": "the school for students from about 11 to 18",
"e": "I started [secondary school] in September."
},
{
"w": "attend",
"hu": "jár (iskolába), részt vesz",
"l": "5.1",
"c": "verb",
"d": "to go to a place regularly, for example school",
"e": "I [attend] a gymnasium in Dunakeszi.",
"s": "oO"
},
{
"w": "pass (an exam)",
"hu": "átmegy (vizsgán)",
"l": "5.1",
"c": "verb",
"d": "to be successful in an exam",
"e": "I hope I [pass] the English exam."
},
{
"w": "fail (an exam)",
"hu": "megbukik (vizsgán)",
"l": "5.1",
"c": "verb",
"d": "not to be successful in an exam",
"e": "He didn't study, so he [failed] the test."
},
{
"w": "grade",
"hu": "jegy, osztályzat",
"l": "5.1",
"c": "noun",
"d": "a mark for your work at school",
"e": "I got a good [grade] in maths."
},
{
"w": "do a degree",
"hu": "diplomát szerez",
"l": "5.1",
"c": "phrase",
"d": "to study at university for a qualification",
"e": "My cousin wants to [do a degree] in medicine."
},
{
"w": "qualification",
"hu": "képesítés",
"l": "5.1",
"c": "noun",
"d": "a certificate that shows you have finished a course",
"e": "You need a [qualification] to work as a teacher."
},
{
"w": "progress",
"hu": "fejlődés, haladás",
"l": "5.1",
"c": "noun",
"d": "getting better at something over time",
"e": "Your English is making great [progress]!",
"s": "Oo"
},
{
"w": "concentrate",
"hu": "koncentrál",
"l": "5.1",
"c": "verb",
"d": "to think carefully about one thing only",
"e": "I can't [concentrate] when it's noisy.",
"s": "Ooo"
},
{
"w": "assignment",
"hu": "(beadandó) feladat",
"l": "5.1",
"c": "noun",
"d": "a piece of work that a teacher gives you",
"e": "We have to finish this [assignment] by Friday.",
"s": "oOo"
},
{
"w": "essay",
"hu": "esszé, fogalmazás",
"l": "5.1",
"c": "noun",
"d": "a short piece of writing about a topic",
"e": "Write an [essay] about your favourite book.",
"s": "Oo"
},
{
"w": "revise",
"hu": "ismétel, tanul (vizsgára)",
"l": "5.1",
"c": "verb",
"d": "to study again before a test",
"e": "I need to [revise] for the history test.",
"s": "oO"
},
{
"w": "technology",
"hu": "technológia",
"l": "5.1",
"c": "noun",
"d": "computers and machines, and the knowledge used to make them",
"e": "[Technology] is changing the way we learn."
},
{
"w": "canteen",
"hu": "menza",
"l": "5.1",
"c": "noun",
"d": "a room where students eat at school",
"e": "We have lunch in the school [canteen].",
"s": "oO"
},
{
"w": "make progress",
"hu": "fejlődik, halad",
"l": "5.1",
"c": "collocation",
"d": "to get better at something",
"e": "You'll [make progress] if you practise every day."
},
{
"w": "academic",
"hu": "tanulmányi, akadémiai",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "connected with studying and schools",
"e": "The [academic] year starts in September."
},
{
"w": "assessment",
"hu": "értékelés, felmérés",
"l": "5.1",
"c": "noun",
"x": "booster",
"d": "a test or a way of checking what students know",
"e": "The teacher uses different types of [assessment], not only tests.",
"s": "oOo"
},
{
"w": "compulsory",
"hu": "kötelező",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "something you must do",
"e": "PE is [compulsory] at our school."
},
{
"w": "graduate",
"hu": "diplomát szerez, végez",
"l": "5.1",
"c": "verb",
"x": "booster",
"d": "to finish university with a degree",
"e": "My brother will [graduate] from university next year.",
"s": "Ooo"
},
{
"w": "educational",
"hu": "oktatási, tanulságos",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "helping you to learn",
"e": "This game is fun and [educational]."
},
{
"w": "memorise",
"hu": "megjegyez, bemagol",
"l": "5.1",
"c": "verb",
"x": "booster",
"d": "to learn something so you can remember it exactly",
"e": "Try to [memorise] ten new words a day.",
"s": "Ooo"
},
{
"w": "optional",
"hu": "választható",
"l": "5.1",
"c": "adj",
"x": "booster",
"d": "something you can choose to do",
"e": "Drama is an [optional] subject.",
"s": "Ooo"
},
{
"w": "revision",
"hu": "ismétlés (vizsgára)",
"l": "5.1",
"c": "noun",
"x": "booster",
"d": "studying again before a test",
"e": "I'm doing some [revision] for the exam.",
"s": "oOo"
},
{
"w": "By the way",
"hu": "Apropó",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when you start talking about something new",
"e": "[By the way], have you seen my calculator?"
},
{
"w": "Go ahead!",
"hu": "Csak nyugodtan!",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when you give someone permission",
"e": "A: Can I use your phone? B: [Go ahead!]"
},
{
"w": "Lucky them!",
"hu": "Szerencséjük van!",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when other people have something nice",
"e": "They don't have school tomorrow. [Lucky them!]"
},
{
"w": "That reminds me…",
"hu": "Erről jut eszembe…",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "said when something makes you remember something",
"e": "[That reminds me…] I need to buy a birthday present for Anna."
},
{
"w": "What else?",
"hu": "Mi más?",
"l": "5.1",
"c": "phrase",
"x": "real",
"d": "asking for more information or ideas",
"e": "We need pens and paper. [What else?]"
},
{
"w": "be good at",
"hu": "jó valamiben",
"l": "5.4",
"c": "phrase",
"d": "to be able to do something well",
"e": "I [am good at] maths but bad at art."
},
{
"w": "have difficulty (doing)",
"hu": "nehezen megy neki",
"l": "5.4",
"c": "phrase",
"d": "to find something hard to do",
"e": "I [have difficulty] remembering new words."
},
{
"w": "confident",
"hu": "magabiztos",
"l": "5.4",
"c": "adj",
"d": "sure that you can do things well",
"e": "I feel more [confident] when I prepare well.",
"s": "Ooo"
},
{
"w": "challenge",
"hu": "kihívás",
"l": "5.4",
"c": "noun",
"d": "something new and difficult that tests you",
"e": "Speaking in front of the class is a real [challenge] for me.",
"s": "Oo"
},
{
"w": "fairly",
"hu": "eléggé, meglehetősen",
"l": "5.4",
"c": "adv",
"d": "quite, rather",
"e": "I'm [fairly] good at English.",
"s": "Oo"
},
{
"w": "work on",
"hu": "dolgozik valamin, fejleszt",
"l": "5.4",
"c": "phrasal verb",
"d": "to spend time improving something",
"e": "I need to [work on] my pronunciation."
},
{
"w": "orchestra",
"hu": "zenekar",
"l": "5.5",
"c": "noun",
"d": "a large group of musicians who play together",
"e": "She plays the violin in the school [orchestra].",
"s": "Ooo"
},
{
"w": "flute",
"hu": "fuvola",
"l": "5.5",
"c": "noun",
"d": "a musical instrument you blow into, held to the side",
"e": "He plays the [flute] beautifully."
},
{
"w": "choir",
"hu": "kórus",
"l": "5.5",
"c": "noun",
"d": "a group of people who sing together",
"e": "I sing in the school [choir]."
},
{
"w": "folk dancing",
"hu": "néptánc",
"l": "5.5",
"c": "noun",
"d": "traditional dancing from a country or region",
"e": "We learned Hungarian [folk dancing] in primary school."
},
{
"w": "fitness training",
"hu": "fitneszedzés",
"l": "5.5",
"c": "noun",
"d": "exercises to make your body strong and healthy",
"e": "I do [fitness training] twice a week."
},
{
"w": "leisure centre",
"hu": "szabadidőközpont",
"l": "5.5",
"c": "noun",
"d": "a building with a pool and places for sport",
"e": "There's a swimming pool at the [leisure centre]."
},
{
"w": "theatre group",
"hu": "színjátszókör",
"l": "5.5",
"c": "noun",
"d": "a group of people who act in plays together",
"e": "I joined the [theatre group] and now I'm in a play."
},
{
"w": "costume",
"hu": "jelmez",
"l": "5.5",
"c": "noun",
"d": "special clothes an actor wears",
"e": "She made her own [costume] for the play.",
"s": "Oo"
},
{
"w": "stage",
"hu": "színpad",
"l": "5.5",
"c": "noun",
"d": "the area in a theatre where actors perform",
"e": "I was nervous when I walked onto the [stage]."
},
{
"w": "pottery",
"hu": "fazekasság, agyagozás",
"l": "5.5",
"c": "noun",
"d": "making plates and pots from clay",
"e": "In [pottery] class we made mugs.",
"s": "Ooo"
},
{
"w": "robotics",
"hu": "robotika",
"l": "5.5",
"c": "noun",
"d": "designing and building robots",
"e": "In the [robotics] club we built a small robot.",
"s": "oOo"
},
{
"w": "coding",
"hu": "programozás, kódolás",
"l": "5.5",
"c": "noun",
"d": "writing computer programs",
"e": "[Coding] is a useful skill for the future.",
"s": "Oo"
},
{
"w": "multiplayer online game",
"hu": "többszereplős online játék",
"l": "5.5",
"c": "noun",
"d": "a computer game that many people play together on the internet",
"e": "I play a [multiplayer online game] with my friends at weekends."
},
{
"w": "community garden",
"hu": "közösségi kert",
"l": "5.5",
"c": "noun",
"d": "a garden that local people look after together",
"e": "We grow tomatoes in the [community garden]."
},
{
"w": "tools",
"hu": "szerszámok",
"l": "5.5",
"c": "noun",
"d": "things you hold in your hand to make or repair something",
"e": "Put the garden [tools] back in the shed."
},
{
"w": "nature photography",
"hu": "természetfotózás",
"l": "5.5",
"c": "noun",
"d": "taking photos of animals, plants and landscapes",
"e": "She loves [nature photography] and takes photos of birds."
},
{
"w": "take an interest in",
"hu": "érdeklődni kezd valami iránt",
"l": "5.5",
"c": "phrase",
"x": "booster",
"d": "to start wanting to know more about something",
"e": "He started to [take an interest in] astronomy."
},
{
"w": "join in",
"hu": "bekapcsolódik",
"l": "5.5",
"c": "phrasal verb",
"x": "booster",
"d": "to start taking part in an activity",
"e": "Come on, [join in] the game!"
},
{
"w": "sign up for",
"hu": "jelentkezik, feliratkozik",
"l": "5.5",
"c": "phrasal verb",
"x": "booster",
"d": "to put your name on a list to do something",
"e": "I [signed up for] the coding club."
},
{
"w": "do chores",
"hu": "házimunkát végez",
"l": "5.5",
"c": "collocation",
"x": "booster",
"d": "to do small jobs at home",
"e": "I [do chores] at home to get pocket money."
},
{
"w": "help out",
"hu": "besegít",
"l": "5.5",
"c": "phrasal verb",
"x": "booster",
"d": "to help someone, especially with work",
"e": "I sometimes [help out] at my aunt's café."
},
{
"w": "visual",
"hu": "vizuális",
"l": "5.7",
"c": "adj",
"d": "connected with seeing; learning best with pictures",
"e": "I'm a [visual] learner – I remember pictures and diagrams.",
"s": "Ooo"
},
{
"w": "aural",
"hu": "auditív, hallás alapú",
"l": "5.7",
"c": "adj",
"d": "connected with hearing; learning best by listening",
"e": "[Aural] learners remember what they hear.",
"s": "Oo"
},
{
"w": "verbal",
"hu": "verbális",
"l": "5.7",
"c": "adj",
"d": "connected with words; learning best by reading and writing",
"e": "[Verbal] learners like reading and writing notes.",
"s": "Oo"
},
{
"w": "logical",
"hu": "logikus",
"l": "5.7",
"c": "adj",
"d": "connected with clear thinking; learning best with systems and reasons",
"e": "[Logical] learners like solving problems step by step.",
"s": "Ooo"
},
{
"w": "physical",
"hu": "testi, mozgásos",
"l": "5.7",
"c": "adj",
"d": "connected with the body; learning best by moving and doing",
"e": "[Physical] learners learn best by moving and doing things.",
"s": "Ooo"
},
{
"w": "social",
"hu": "társas",
"l": "5.7",
"c": "adj",
"d": "connected with other people; learning best in a group",
"e": "[Social] learners prefer studying in groups.",
"s": "Oo"
},
{
"w": "solitary",
"hu": "magányos, egyéni",
"l": "5.7",
"c": "adj",
"d": "alone; learning best on your own",
"e": "[Solitary] learners prefer to study alone."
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
],
"texts": [
{
"l": "5.1",
"title": "My school year",
"v": 1,
"text": "I attend a secondary school near Budapest. This term is busy: we have lots of assignments and essays. I'm making good progress in English, but maths is hard for me. Before tests I revise in the library because I can concentrate better there. I hope I'll get good grades and pass all my exams."
},
{
"l": "5.1",
"title": "A day in my school",
"v": 2,
"text": "My school day starts at eight. We have six or seven lessons, and the breaks are short. I have lunch in the canteen at half past one. After school I usually go to an extra English class. Compulsory subjects are maths, Hungarian and history, but drama is optional. My favourite is English, of course!"
},
{
"l": "5.2",
"title": "My plans for the weekend",
"v": 1,
"text": "This weekend is going to be busy. On Saturday morning I'm meeting my friends at the leisure centre – we've already booked a badminton court. In the afternoon I'm going to revise for my history test. I think it will rain on Sunday, so I'll probably stay at home and watch a film."
},
{
"l": "5.2",
"title": "Messages about the weekend",
"v": 2,
"text": "Hi Ben! What are you doing on Saturday? I'm playing football in the morning, but I'm free in the afternoon. Are you going to watch the match? I think our team will win! Maybe we'll go for pizza after it. Text me – I'm going to be at home all evening."
},
{
"l": "5.3",
"title": "School in 2050",
"v": 1,
"text": "What will schools be like in 2050? Maybe students won't carry heavy bags because everything will be on tablets. Robots might help teachers in class. Some lessons will happen online, so students can study from home. But I think people will still need real teachers and real friends. School will be different, but not completely different."
},
{
"l": "5.3",
"title": "A school without classrooms",
"v": 2,
"text": "Imagine a school with no classrooms and no bells. Students choose what they want to learn and when. Some study in the garden, some in a workshop, and some in a quiet library. Teachers help them when they need it. Would you like to go to a school like this, or do you prefer a normal timetable?"
},
{
"l": "5.4",
"title": "How I learn new words",
"v": 1,
"text": "I'm fairly good at English, but I have difficulty remembering new words. Last month I made a plan. I write five new words in a notebook every day and test myself on the bus. At the weekend I watch a series with English subtitles. It's a challenge, but I feel more confident now."
},
{
"l": "5.4",
"title": "My learning goals",
"v": 2,
"text": "This term I want to work on my speaking. I'm fairly confident when I write, but I have difficulty speaking quickly. My plan: I'll talk to myself in English for five minutes every day and record it. Speaking in front of the class is still a challenge, but I'm getting better."
},
{
"l": "5.5",
"title": "After school in our town",
"v": 1,
"text": "There are lots of things to do after school in our town. My friend sings in a choir and plays the flute in the orchestra. My brother goes to a robotics club and learns coding. I prefer pottery – last week I made a mug for my mum. On Saturdays I help out in the community garden."
},
{
"l": "5.5",
"title": "A new club at school",
"v": 2,
"text": "Our school is starting a new robotics club! You will build and program small robots, learn coding and take part in competitions. The club meets on Tuesdays after school in room 12. No experience is needed – just bring your ideas. If you want to join in, sign up with Mr Tóth by Friday."
},
{
"l": "5.6",
"title": "If…",
"v": 1,
"text": "If you heat ice, it melts. If you mix blue and yellow, you get green. These things always happen. But what about tomorrow? If it's sunny, we'll have our lesson outside. If I finish my homework early, I'll go to the cinema. If you don't revise, you won't pass the test!"
},
{
"l": "5.6",
"title": "If you want to learn faster…",
"v": 2,
"text": "If you sleep well, your brain remembers more. If you study a little every day, it's easier than studying all night before a test. So, if you start revising today, you'll feel more relaxed on Friday. And if you need help, ask me – I'll explain it again!"
},
{
"l": "5.7",
"title": "Different learners",
"v": 1,
"text": "Not everyone learns in the same way. Visual learners remember pictures and diagrams. Aural learners prefer listening to explanations. Physical learners learn best when they move or do things with their hands. Some students are social and like working in groups, while others are solitary and prefer to study alone. Which kind of learner are you?"
},
{
"l": "5.7",
"title": "My learning diary",
"v": 2,
"text": "Monday: I tried learning words with pictures – it worked! Maybe I'm a visual learner. Wednesday: I listened to a podcast about history and remembered almost everything. Thursday: I studied with friends, but we talked too much. Friday: I studied alone and finished quickly. I think I need a mix of different methods."
},
{
"l": "5.8",
"title": "Making plans",
"v": 1,
"text": "A: What shall we do this afternoon? B: How about going to the cinema? A: Hmm, I'm not sure. It's sunny outside. Why don't we go cycling? B: Good idea! Shall we ask Anna too? A: Yes, let's. We could have a picnic in the park after that. B: Perfect!"
},
{
"l": "5.8",
"title": "Planning a class party",
"v": 2,
"text": "A: What shall we do for the end-of-year party? B: How about a picnic in the park? A: Good idea, but what if it rains? B: Why don't we book a room at the leisure centre too? A: Great. Shall we play some games? B: Yes, let's! I'll bring my speaker."
},
{
"l": "5.9",
"title": "Should homework be banned?",
"v": 1,
"text": "Some people think homework should be banned. On the one hand, students are tired after school and need time for hobbies and family. On the other hand, homework helps students practise and remember what they learned. In my opinion, a little homework is useful, but teachers shouldn't give too much."
},
{
"l": "5.9",
"title": "Mobile phones in lessons",
"v": 2,
"text": "Should students be allowed to use phones in lessons? On the one hand, phones are useful for looking up words and doing online quizzes. On the other hand, many students use them for social media instead of learning. In my opinion, phones are fine for short tasks, but they should stay in bags most of the time."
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
"d": "to become eighteen years old",
"e": "I'm having a big party when I [turn eighteen]."
},
{
"w": "take up (a hobby)",
"hu": "belekezd (hobbiba)",
"l": "6.1",
"c": "phrasal verb",
"d": "to start a new hobby",
"e": "I want to [take up] photography this year."
},
{
"w": "take part in",
"hu": "részt vesz valamiben",
"l": "6.1",
"c": "phrase",
"d": "to be involved in an activity or event",
"e": "Our class [took part in] a charity run."
},
{
"w": "go abroad",
"hu": "külföldre megy",
"l": "6.1",
"c": "phrase",
"d": "to travel to another country",
"e": "After school, she wants to [go abroad] to study."
},
{
"w": "do a bungee jump",
"hu": "bungee jumpingol",
"l": "6.1",
"c": "phrase",
"d": "to jump from a high place with a long elastic rope tied to your legs",
"e": "I would never [do a bungee jump] – it's too scary!"
},
{
"w": "get a driving licence",
"hu": "jogosítványt szerez",
"l": "6.1",
"c": "phrase",
"d": "to get the document that allows you to drive",
"e": "My brother [got his driving licence] last month."
},
{
"w": "apply for a job",
"hu": "állásra jelentkezik",
"l": "6.1",
"c": "phrase",
"d": "to ask officially for a job",
"e": "She [applied for a job] at a café."
},
{
"w": "open a bank account",
"hu": "bankszámlát nyit",
"l": "6.1",
"c": "phrase",
"d": "to start keeping your money in a bank",
"e": "You can [open a bank account] when you're 14."
},
{
"w": "save money",
"hu": "pénzt takarít meg",
"l": "6.1",
"c": "phrase",
"d": "to keep money so you can use it later",
"e": "I'm [saving money] for a new laptop."
},
{
"w": "pay your own bills",
"hu": "maga fizeti a számláit",
"l": "6.1",
"c": "phrase",
"d": "to pay for things like rent, electricity and your phone yourself",
"e": "When you leave home, you have to [pay your own bills]."
},
{
"w": "get a credit card",
"hu": "hitelkártyát szerez",
"l": "6.1",
"c": "phrase",
"d": "to get a plastic card from a bank that you use to pay",
"e": "My parents say I'm too young to [get a credit card]."
},
{
"w": "be independent",
"hu": "önálló",
"l": "6.1",
"c": "phrase",
"d": "to do things for yourself without help",
"e": "I want to [be independent] and live on my own."
},
{
"w": "pass your final exams",
"hu": "leteszi az érettségit",
"l": "6.1",
"c": "phrase",
"d": "to be successful in the exams at the end of school",
"e": "You need to [pass your final exams] to go to university."
},
{
"w": "apply to a university",
"hu": "egyetemre jelentkezik",
"l": "6.1",
"c": "phrase",
"d": "to ask officially to study at a university",
"e": "Next year I'll [apply to a university] in Budapest."
},
{
"w": "leave home",
"hu": "elköltözik otthonról",
"l": "6.1",
"c": "phrase",
"d": "to stop living with your parents",
"e": "Most young people [leave home] in their twenties."
},
{
"w": "rent a flat",
"hu": "lakást bérel",
"l": "6.1",
"c": "phrase",
"d": "to pay money every month to live in a flat",
"e": "They [rented a flat] near the university."
},
{
"w": "start your own business",
"hu": "saját vállalkozást indít",
"l": "6.1",
"c": "phrase",
"d": "to begin a company of your own",
"e": "One day I want to [start my own business]."
},
{
"w": "drop out",
"hu": "kimarad (iskolából)",
"l": "6.1",
"c": "phrasal verb",
"x": "booster",
"d": "to leave school or a course before you have finished",
"e": "He [dropped out] of university after one year."
},
{
"w": "develop skills",
"hu": "készségeket fejleszt",
"l": "6.1",
"c": "collocation",
"x": "booster",
"d": "to learn how to do something and get better at it",
"e": "Volunteering helps you [develop skills] like teamwork."
},
{
"w": "keep in touch",
"hu": "tartja a kapcsolatot",
"l": "6.1",
"c": "phrase",
"x": "booster",
"d": "to continue to talk or write to someone",
"e": "Let's [keep in touch] after you move to Germany."
},
{
"w": "do an apprenticeship",
"hu": "tanoncként tanul ki egy szakmát",
"l": "6.1",
"c": "phrase",
"x": "booster",
"d": "to learn a job by working with an expert",
"e": "He's [doing an apprenticeship] to become a chef."
},
{
"w": "achieve success",
"hu": "sikert ér el",
"l": "6.1",
"c": "collocation",
"x": "booster",
"d": "to have the result you wanted",
"e": "You can [achieve success] if you work hard."
},
{
"w": "volunteer",
"hu": "önkénteskedik",
"l": "6.1",
"c": "verb",
"x": "booster",
"d": "to offer to do something without being paid",
"e": "I [volunteer] at an animal shelter at weekends.",
"s": "ooO"
},
{
"w": "no pain, no gain",
"hu": "munka nélkül nincs eredmény",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "you have to work hard to get good results",
"e": "Training is hard, but [no pain, no gain]!"
},
{
"w": "I can hardly wait",
"hu": "alig várom",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "I'm very excited about something in the future",
"e": "We're going to London next week. [I can hardly wait]!"
},
{
"w": "to be honest",
"hu": "őszintén szólva",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "said before you say what you really think",
"e": "[To be honest], I didn't like the film."
},
{
"w": "no big deal",
"hu": "semmi különös",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "not important; not a problem",
"e": "A: Sorry I'm late! B: Don't worry, it's [no big deal]."
},
{
"w": "get started",
"hu": "belekezd",
"l": "6.1",
"c": "phrase",
"x": "real",
"d": "to begin",
"e": "Let's [get started] on our project."
},
{
"w": "brave",
"hu": "bátor",
"l": "6.3",
"c": "adj",
"d": "not afraid of danger or difficult situations",
"e": "It was very [brave] of you to sing in front of the whole school."
},
{
"w": "take risks",
"hu": "kockázatot vállal",
"l": "6.3",
"c": "phrase",
"d": "to do things that could be dangerous or go wrong",
"e": "Some teenagers like to [take risks]."
},
{
"w": "celebrate",
"hu": "ünnepel",
"l": "6.3",
"c": "verb",
"d": "to do something enjoyable for a special occasion",
"e": "We [celebrated] my birthday at a restaurant.",
"s": "Ooo"
},
{
"w": "sensible",
"hu": "értelmes, megfontolt",
"l": "6.3",
"c": "adj",
"d": "practical and able to make good decisions",
"e": "It's [sensible] to wear a helmet when you ride a bike.",
"s": "Ooo"
},
{
"w": "ceremony",
"hu": "ünnepség, szertartás",
"l": "6.3",
"c": "noun",
"d": "a formal event to mark something important",
"e": "There was a big [ceremony] at the end of the school year."
},
{
"w": "lecture",
"hu": "előadás",
"l": "6.3",
"c": "noun",
"d": "a talk about a subject, usually at a university",
"e": "We listened to a [lecture] about climate change.",
"s": "Oo"
},
{
"w": "lack of respect",
"hu": "tiszteletlenség",
"l": "6.4",
"c": "noun",
"d": "not showing that you value other people",
"e": "Using your phone while someone is talking shows a [lack of respect]."
},
{
"w": "make eye contact",
"hu": "szemkontaktust teremt",
"l": "6.4",
"c": "phrase",
"d": "to look into someone's eyes",
"e": "[Make eye contact] when you talk to someone."
},
{
"w": "customs",
"hu": "szokások",
"l": "6.4",
"c": "noun",
"d": "traditional ways of doing things in a country",
"e": "It's interesting to learn about the [customs] of other countries.",
"s": "Oo"
},
{
"w": "greet",
"hu": "üdvözöl",
"l": "6.4",
"c": "verb",
"d": "to say hello to someone",
"e": "In Japan people [greet] each other with a bow."
},
{
"w": "behave",
"hu": "viselkedik",
"l": "6.4",
"c": "verb",
"d": "to act in a certain way",
"e": "The children [behaved] very well on the school trip.",
"s": "oO"
},
{
"w": "queue",
"hu": "sorban áll",
"l": "6.4",
"c": "verb",
"d": "to wait in a line",
"e": "We had to [queue] for an hour to get tickets."
},
{
"w": "rude",
"hu": "udvariatlan, durva",
"l": "6.4",
"c": "adj",
"d": "not polite",
"e": "It's [rude] to interrupt people."
},
{
"w": "polite",
"hu": "udvarias",
"l": "6.4",
"c": "adj",
"d": "showing good manners",
"e": "Always be [polite] to your teachers.",
"s": "oO"
},
{
"w": "show a lack of respect",
"hu": "tiszteletlenséget mutat",
"l": "6.4",
"c": "phrase",
"d": "to behave as if other people are not important",
"e": "Don't [show a lack of respect] to older people."
},
{
"w": "greeting",
"hu": "üdvözlés",
"l": "6.4",
"c": "noun",
"d": "something you say or do when you meet someone",
"e": "A handshake is a common [greeting] in Hungary.",
"s": "Oo"
},
{
"w": "be born",
"hu": "születik",
"l": "6.5",
"c": "phrase",
"d": "to come into the world as a baby",
"e": "I [was born] in 2011."
},
{
"w": "grow up",
"hu": "felnő",
"l": "6.5",
"c": "phrasal verb",
"d": "to become an adult",
"e": "I [grew up] in a small village."
},
{
"w": "childhood",
"hu": "gyerekkor",
"l": "6.5",
"c": "noun",
"d": "the time when you are a child",
"e": "I had a happy [childhood].",
"s": "Oo"
},
{
"w": "teenager",
"hu": "tinédzser",
"l": "6.5",
"c": "noun",
"d": "a person between 13 and 19 years old",
"e": "As a [teenager], I spent a lot of time with my friends.",
"s": "Ooo"
},
{
"w": "elderly",
"hu": "idős",
"l": "6.5",
"c": "adj",
"d": "old",
"e": "My [elderly] neighbour lives alone.",
"s": "Ooo"
},
{
"w": "twin",
"hu": "iker",
"l": "6.5",
"c": "noun",
"d": "one of two children born at the same time to the same mother",
"e": "My [twin] sister and I look exactly the same."
},
{
"w": "only child",
"hu": "egyke",
"l": "6.5",
"c": "noun",
"d": "a child with no brothers or sisters",
"e": "I'm an [only child] – I don't have any brothers or sisters."
},
{
"w": "get married",
"hu": "összeházasodik",
"l": "6.5",
"c": "phrase",
"d": "to become husband and wife",
"e": "My cousin is [getting married] in June."
},
{
"w": "wedding anniversary",
"hu": "házassági évforduló",
"l": "6.5",
"c": "noun",
"d": "the same date as your wedding, in a later year",
"e": "My parents celebrated their 20th [wedding anniversary]."
},
{
"w": "start a family",
"hu": "családot alapít",
"l": "6.5",
"c": "phrase",
"d": "to have your first child",
"e": "They want to [start a family] after they buy a house."
},
{
"w": "middle-aged",
"hu": "középkorú",
"l": "6.5",
"c": "adj",
"d": "between about 45 and 65 years old",
"e": "A [middle-aged] man helped me find the station.",
"s": "ooO"
},
{
"w": "in your mid-thirties",
"hu": "harmincas évei közepén",
"l": "6.5",
"c": "phrase",
"d": "about 34–36 years old",
"e": "My aunt is [in her mid-thirties]."
},
{
"w": "in her late seventies",
"hu": "hetvenes évei végén",
"l": "6.5",
"c": "phrase",
"d": "about 77–79 years old",
"e": "My grandma is [in her late seventies], but she's very active."
},
{
"w": "relative",
"hu": "rokon",
"l": "6.5",
"c": "noun",
"d": "a member of your family",
"e": "All our [relatives] came to the wedding.",
"s": "Ooo"
},
{
"w": "depend on",
"hu": "függ valakitől, számít rá",
"l": "6.5",
"c": "phrasal verb",
"x": "booster",
"d": "to need someone's help or support",
"e": "Little children [depend on] their parents."
},
{
"w": "retire",
"hu": "nyugdíjba megy",
"l": "6.5",
"c": "verb",
"x": "booster",
"d": "to stop working because you are old",
"e": "My grandad [retired] when he was 65.",
"s": "oO"
},
{
"w": "look up to",
"hu": "felnéz valakire",
"l": "6.5",
"c": "phrasal verb",
"x": "booster",
"d": "to admire and respect someone",
"e": "I really [look up to] my older sister."
},
{
"w": "get engaged",
"hu": "eljegyzi egymást",
"l": "6.5",
"c": "phrase",
"x": "booster",
"d": "to agree to marry someone",
"e": "They [got engaged] last summer."
},
{
"w": "be expecting a baby",
"hu": "babát vár",
"l": "6.5",
"c": "phrase",
"x": "booster",
"d": "to be pregnant",
"e": "My aunt [is expecting a baby] in May."
},
{
"w": "get along with",
"hu": "kijön valakivel",
"l": "6.5",
"c": "phrasal verb",
"x": "booster",
"d": "to have a friendly relationship with someone",
"e": "I [get along with] everyone in my class."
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
],
"texts": [
{
"l": "6.1",
"title": "Turning eighteen",
"v": 1,
"text": "My cousin Dani turned eighteen last month. He has a long list of plans. He wants to get a driving licence and open a bank account. He's also saving money because he wants to go abroad next summer. In a few years he'd like to rent a flat, pay his own bills and be independent. Maybe one day he'll start his own business."
},
{
"l": "6.1",
"title": "Things I want to do before I'm 20",
"v": 2,
"text": "Before I'm twenty, I want to take part in a music festival and take up a new hobby, maybe climbing. I'd like to go abroad on my own and get a summer job to save money. My parents want me to pass my final exams first – and I agree!"
},
{
"l": "6.2",
"title": "Things I've done",
"v": 1,
"text": "I've been to six countries, but I've never flown on a plane – we always travel by car or train. I've just started learning the guitar, and I've already learned three songs. I haven't done a bungee jump yet, and I'm not sure I ever will! Have you ever tried something really scary?"
},
{
"l": "6.2",
"title": "My bucket list",
"v": 2,
"text": "Here are some things I want to do before I'm thirty. I've already been to Italy and I've learned to ski. I haven't run a marathon yet, but I've started training. I've never seen the Northern Lights – that's number one on my list. Have you ever made a list like this?"
},
{
"l": "6.3",
"title": "Becoming an adult around the world",
"v": 1,
"text": "In many countries there is a special ceremony when young people become adults. In Japan, twenty-year-olds celebrate Coming of Age Day in traditional clothes. On an island in the Pacific, young men show they are brave by jumping from a tall wooden tower. In Hungary there isn't a special ceremony, but many teenagers celebrate their eighteenth birthday with a big party."
},
{
"l": "6.3",
"title": "At what age?",
"v": 2,
"text": "In Hungary you can get a driving licence at seventeen and vote at eighteen. In some countries you can drive at sixteen, but you can't vote until you are twenty. Some people think eighteen is too young to be an adult. Others think teenagers are sensible enough to make big decisions. What do you think?"
},
{
"l": "6.4",
"title": "Different customs",
"v": 1,
"text": "Customs are different around the world. In Japan people greet each other with a bow, but in Hungary we usually shake hands. In the UK it's rude to push in when people queue for a bus. In some countries it's polite to make eye contact, but in others it can show a lack of respect. It's good to learn before you travel."
},
{
"l": "6.4",
"title": "Tips for visitors to Hungary",
"v": 2,
"text": "When you visit a Hungarian family, take flowers or a small present. Greet people with a handshake, or with two kisses if you know them well. Don't start eating before everyone has their food – it's polite to say \"Jó étvágyat!\" first. And be ready: Hungarians love giving guests lots of food!"
},
{
"l": "6.5",
"title": "My family",
"v": 1,
"text": "I'm an only child, but I have a big family. My mum's sister has twins, and they're in their early twenties. My grandparents are in their late seventies, and they celebrated their fiftieth wedding anniversary last year. All our relatives came to the party. My grandma says her childhood was very different from mine."
},
{
"l": "6.5",
"title": "A family reunion",
"v": 2,
"text": "Last summer we had a big family reunion. More than forty relatives came, from babies to my great-grandmother, who is in her late nineties. Some cousins I had never met before. My uncle, who is middle-aged now, told funny stories about his childhood. We took a photo of everyone together."
},
{
"l": "6.6",
"title": "Have you ever…?",
"v": 1,
"text": "A: Have you ever been to London? B: Yes, I have. I went there two years ago with my school. A: What did you do? B: We visited the British Museum and went on the London Eye. A: I've never been to the UK. B: You should go – I loved it!"
},
{
"l": "6.6",
"title": "A message from a camp",
"v": 2,
"text": "Hi Mum! I've been at the camp for three days now. On the first day we went canoeing, and yesterday we climbed a mountain. I've made lots of new friends. I haven't called you because there's no signal here! I lost my hat on Tuesday, but I've found another one. See you on Sunday!"
},
{
"l": "6.7",
"title": "Young and old together",
"v": 1,
"text": "In some towns, young people and elderly people spend time side by side. Students visit a care home once a week. They play board games, cook together and talk about the past. The elderly people tell stories about their childhood, and the students teach them how to use smartphones. Both groups say they have learned a lot."
},
{
"l": "6.7",
"title": "Learning from grandparents",
"v": 2,
"text": "Many teenagers spend time side by side with their grandparents. They learn traditional recipes, old songs and family stories. At the same time, grandparents learn new things from teenagers, like how to send photos or make video calls. Both generations say these moments make their relationship stronger."
},
{
"l": "6.8",
"title": "A photo from the lake",
"v": 1,
"text": "In this photo you can see my family at Lake Balaton. It was taken about five years ago. In the foreground, my little brother is holding a big ice cream. In the background, there are some boats on the water. My dad is on the left, and he's laughing. I think it was a really happy day."
},
{
"l": "6.8",
"title": "My grandparents' wedding photo",
"v": 2,
"text": "This is a black and white photo of my grandparents on their wedding day. It was taken in 1975. My grandma is wearing a long white dress, and my grandpa has a big moustache! In the background you can see a small church. They both look young and a little nervous."
},
{
"l": "6.9",
"title": "Hi Sam!",
"v": 1,
"text": "Hi Sam, How are you? I've got lots of news! I've joined a new basketball team, and we've already won two matches. Last week I passed my piano exam – I was so nervous! And guess what? My cousin got married on Saturday. It was a great party. Write soon and tell me your news! Love, Eszter"
},
{
"l": "6.9",
"title": "Hi Kata!",
"v": 2,
"text": "Hi Kata, Thanks for your email! Sorry I haven't written for so long. I've been really busy – I've started a new part-time job at a bookshop. I've also just got my first guitar. My parents aren't so happy about the noise! How are things with you? Have you finished your exams yet? Write soon! Love, Lili"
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
"d": "to stay alive in difficult conditions",
"e": "Plants can't [survive] without water.",
"s": "oO"
},
{
"w": "atmosphere",
"hu": "légkör",
"l": "7.1",
"c": "noun",
"d": "the air around a planet",
"e": "Mars has a very thin [atmosphere].",
"s": "Ooo"
},
{
"w": "conditions",
"hu": "körülmények",
"l": "7.1",
"c": "noun",
"d": "the situation or environment in a place",
"e": "[Conditions] on Mars are very difficult for humans.",
"s": "oOo"
},
{
"w": "surface",
"hu": "felszín",
"l": "7.1",
"c": "noun",
"d": "the outside or top part of something",
"e": "The [surface] of the moon is covered in dust.",
"s": "Oo"
},
{
"w": "breathe",
"hu": "lélegzik",
"l": "7.1",
"c": "verb",
"d": "to take air into your body and let it out",
"e": "Astronauts can't [breathe] in space without a spacesuit."
},
{
"w": "explore",
"hu": "felfedez",
"l": "7.1",
"c": "verb",
"d": "to travel around a place to find out about it",
"e": "Scientists want to [explore] other planets.",
"s": "oO"
},
{
"w": "water supply",
"hu": "vízellátás",
"l": "7.1",
"c": "noun",
"d": "the water that is available for people to use",
"e": "The space station has a small [water supply]."
},
{
"w": "astronaut",
"hu": "űrhajós",
"l": "7.1",
"c": "noun",
"d": "a person who travels into space",
"e": "She wants to become an [astronaut].",
"s": "Ooo"
},
{
"w": "gravity",
"hu": "gravitáció",
"l": "7.1",
"c": "noun",
"d": "the force that pulls things towards the ground",
"e": "There's no [gravity] in space, so things float.",
"s": "Ooo"
},
{
"w": "challenging",
"hu": "kihívást jelentő",
"l": "7.1",
"c": "adj",
"d": "difficult in an interesting way",
"e": "Living in space is very [challenging].",
"s": "Ooo"
},
{
"w": "mission",
"hu": "küldetés",
"l": "7.1",
"c": "noun",
"d": "an important journey or job, for example into space",
"e": "The [mission] to Mars will take many months.",
"s": "Oo"
},
{
"w": "crew",
"hu": "legénység",
"l": "7.1",
"c": "noun",
"d": "the people who work on a ship, plane or spaceship",
"e": "The [crew] of the spaceship had six members."
},
{
"w": "spaceship",
"hu": "űrhajó",
"l": "7.1",
"c": "noun",
"d": "a vehicle that travels into space",
"e": "The [spaceship] landed safely.",
"s": "Oo"
},
{
"w": "spacesuit",
"hu": "űrruha",
"l": "7.1",
"c": "noun",
"d": "special clothes astronauts wear in space",
"e": "A [spacesuit] protects astronauts outside the station.",
"s": "Oo"
},
{
"w": "step onto",
"hu": "rálép",
"l": "7.1",
"c": "phrasal verb",
"d": "to put your foot on a surface",
"e": "Neil Armstrong was the first person to [step onto] the moon."
},
{
"w": "float",
"hu": "lebeg",
"l": "7.1",
"c": "verb",
"d": "to move slowly in the air or on water without falling",
"e": "Astronauts [float] around inside the space station."
},
{
"w": "solar system",
"hu": "naprendszer",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "the sun and all the planets that move around it",
"e": "There are eight planets in our [solar system]."
},
{
"w": "satellite",
"hu": "műhold",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a machine sent into space that moves around the Earth",
"e": "We use [satellites] for TV and GPS.",
"s": "Ooo"
},
{
"w": "asteroid",
"hu": "kisbolygó, aszteroida",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a large rock that moves around the sun",
"e": "An [asteroid] passed close to the Earth last year.",
"s": "Ooo"
},
{
"w": "space station",
"hu": "űrállomás",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a large spacecraft where astronauts live and work",
"e": "Astronauts live and work on the International [Space Station]."
},
{
"w": "universe",
"hu": "világegyetem",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "everything that exists, including all the stars and planets",
"e": "The [universe] is bigger than we can imagine.",
"s": "Ooo"
},
{
"w": "launch",
"hu": "fellő, felbocsát",
"l": "7.1",
"c": "verb",
"x": "booster",
"d": "to send a rocket or spaceship into space",
"e": "They [launched] the rocket at 6 a.m."
},
{
"w": "orbit",
"hu": "kering; pálya",
"l": "7.1",
"c": "verb",
"x": "booster",
"d": "to move in a circle around a planet or star",
"e": "The moon [orbits] the Earth.",
"s": "Oo"
},
{
"w": "space shuttle",
"hu": "űrsikló",
"l": "7.1",
"c": "noun",
"x": "booster",
"d": "a spacecraft that can fly into space and come back many times",
"e": "The [space shuttle] could fly into space many times."
},
{
"w": "and all that",
"hu": "meg ilyesmi",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "and other similar things",
"e": "I love science fiction – aliens, spaceships [and all that]."
},
{
"w": "I mean…",
"hu": "Úgy értem…",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said when you explain what you said",
"e": "It was a good film. [I mean…], the ending was a bit strange."
},
{
"w": "Oops!",
"hu": "Hoppá!",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said when you make a small mistake",
"e": "[Oops!] I've spilled my water."
},
{
"w": "What about you?",
"hu": "És te?",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "asking someone the same question",
"e": "I love pizza. [What about you?]"
},
{
"w": "You know what?",
"hu": "Tudod, mi van?",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said before you tell someone something interesting",
"e": "[You know what?] I've decided to join the robotics club."
},
{
"w": "You'll never believe it!",
"hu": "El sem fogod hinni!",
"l": "7.1",
"c": "phrase",
"x": "real",
"d": "said before surprising news",
"e": "[You'll never believe it!] I met a real astronaut!"
},
{
"w": "have an argument (with)",
"hu": "összevész (valakivel)",
"l": "7.4",
"c": "phrase",
"d": "to disagree angrily with someone",
"e": "I [had an argument with] my best friend yesterday."
},
{
"w": "be responsible for",
"hu": "felelős valamiért",
"l": "7.4",
"c": "phrase",
"d": "to have the job of doing or looking after something",
"e": "I [am responsible for] feeding the cat."
},
{
"w": "pay attention to",
"hu": "figyel valamire",
"l": "7.4",
"c": "phrase",
"d": "to watch, listen or think carefully about something",
"e": "Please [pay attention to] the instructions."
},
{
"w": "show interest in",
"hu": "érdeklődést mutat valami iránt",
"l": "7.4",
"c": "phrase",
"d": "to show that you want to know more about something",
"e": "The teacher [showed interest in] my project."
},
{
"w": "admit (a mistake)",
"hu": "beismer (hibát)",
"l": "7.4",
"c": "verb",
"d": "to say that you did something wrong",
"e": "He [admitted] that he made a mistake."
},
{
"w": "give someone a hand",
"hu": "segít valakinek",
"l": "7.4",
"c": "phrase",
"d": "to help someone",
"e": "Can you [give me a hand] with these bags?"
},
{
"w": "valuable",
"hu": "értékes",
"l": "7.4",
"c": "adj",
"d": "very useful or important",
"e": "She's a [valuable] member of the team.",
"s": "Ooo"
},
{
"w": "support someone",
"hu": "támogat valakit",
"l": "7.4",
"c": "verb",
"d": "to help and encourage someone",
"e": "Good friends [support] each other."
},
{
"w": "thermometer",
"hu": "hőmérő",
"l": "7.5",
"c": "noun",
"d": "an instrument that measures temperature",
"e": "The [thermometer] shows 38 degrees – you have a fever."
},
{
"w": "powder",
"hu": "por (anyag)",
"l": "7.5",
"c": "noun",
"d": "a dry substance made of very small pieces",
"e": "Mix the [powder] with water.",
"s": "Oo"
},
{
"w": "Velcro",
"hu": "tépőzár",
"l": "7.5",
"c": "noun",
"d": "a material with tiny hooks used to close shoes and bags",
"e": "My little brother's shoes have [Velcro] instead of laces.",
"s": "Oo"
},
{
"w": "foam",
"hu": "hab(anyag)",
"l": "7.5",
"c": "noun",
"d": "a soft light material full of air, used in mattresses",
"e": "The mattress is made of [foam]."
},
{
"w": "system",
"hu": "rendszer",
"l": "7.5",
"c": "noun",
"d": "a set of parts or methods that work together",
"e": "The school has a new security [system].",
"s": "Oo"
},
{
"w": "material",
"hu": "anyag",
"l": "7.5",
"c": "noun",
"d": "what something is made of",
"e": "What [material] is your jacket made of?"
},
{
"w": "stick",
"hu": "ragaszt, ragad",
"l": "7.5",
"c": "verb",
"d": "to fix one thing to another, for example with glue",
"e": "[Stick] the photo in your notebook."
},
{
"w": "do research into",
"hu": "kutatást végez",
"l": "7.5",
"c": "phrase",
"d": "to study something carefully to find new facts",
"e": "Scientists are [doing research into] new medicines."
},
{
"w": "contain",
"hu": "tartalmaz",
"l": "7.5",
"c": "verb",
"d": "to have something inside",
"e": "This drink [contains] a lot of sugar.",
"s": "oO"
},
{
"w": "develop",
"hu": "kifejleszt",
"l": "7.5",
"c": "verb",
"d": "to make a new product or idea",
"e": "The company [developed] a new app.",
"s": "oOo"
},
{
"w": "mix",
"hu": "összekever",
"l": "7.5",
"c": "verb",
"d": "to put different things together",
"e": "[Mix] the flour and the eggs."
},
{
"w": "produce",
"hu": "gyárt, előállít",
"l": "7.5",
"c": "verb",
"d": "to make something, often in large numbers",
"e": "This factory [produces] chocolate.",
"s": "oO"
},
{
"w": "run tests",
"hu": "teszteket végez",
"l": "7.5",
"c": "phrase",
"d": "to test something to see if it works",
"e": "They [ran tests] on the new car."
},
{
"w": "weigh",
"hu": "nyom (súly), mér",
"l": "7.5",
"c": "verb",
"d": "to have a certain weight; to measure how heavy something is",
"e": "My bag [weighs] five kilos."
},
{
"w": "discover",
"hu": "felfedez",
"l": "7.5",
"c": "verb",
"d": "to find something for the first time",
"e": "Marie Curie [discovered] radium.",
"s": "oOo"
},
{
"w": "invent",
"hu": "feltalál",
"l": "7.5",
"c": "verb",
"d": "to make or design something that did not exist before",
"e": "Who [invented] the telephone?",
"s": "oO"
},
{
"w": "wearable",
"hu": "viselhető",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "that you can wear",
"e": "A smartwatch is a [wearable] device.",
"s": "Ooo"
},
{
"w": "reliable",
"hu": "megbízható",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "that you can trust to work well",
"e": "My old phone isn't very [reliable] – it often stops working."
},
{
"w": "innovative",
"hu": "újító, innovatív",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "new and original",
"e": "They had an [innovative] idea for cleaning the ocean."
},
{
"w": "portable",
"hu": "hordozható",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "easy to carry",
"e": "A [portable] speaker is easy to take to the beach.",
"s": "Ooo"
},
{
"w": "effective",
"hu": "hatékony",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "producing the result you want",
"e": "This is an [effective] way to learn new words.",
"s": "oOo"
},
{
"w": "convenient",
"hu": "kényelmes, praktikus",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "useful, easy or quick to do",
"e": "Online shopping is very [convenient].",
"s": "oOo"
},
{
"w": "engineer",
"hu": "mérnök",
"l": "7.5",
"c": "noun",
"x": "booster",
"d": "a person who designs machines, roads or buildings",
"e": "My uncle is an [engineer] – he designs bridges.",
"s": "ooO"
},
{
"w": "experiment",
"hu": "kísérlet",
"l": "7.5",
"c": "noun",
"x": "booster",
"d": "a scientific test to find out something",
"e": "We did an [experiment] in chemistry class."
},
{
"w": "hard-working",
"hu": "szorgalmas",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "working with a lot of effort",
"e": "She's a very [hard-working] student.",
"s": "oOo"
},
{
"w": "IT technician",
"hu": "informatikus, rendszergazda",
"l": "7.5",
"c": "noun",
"x": "booster",
"d": "a person whose job is to fix computers",
"e": "The [IT technician] fixed my laptop."
},
{
"w": "useful",
"hu": "hasznos",
"l": "7.5",
"c": "adj",
"x": "booster",
"d": "helping you to do something",
"e": "This app is really [useful] for learning English.",
"s": "Oo"
},
{
"w": "successfully",
"hu": "sikeresen",
"l": "7.7",
"c": "adv",
"d": "in a way that works well",
"e": "The rocket landed [successfully]."
},
{
"w": "luckily",
"hu": "szerencsére",
"l": "7.7",
"c": "adv",
"d": "because of good luck",
"e": "I missed the bus, but [luckily] my dad drove me to school.",
"s": "Ooo"
},
{
"w": "sadly",
"hu": "sajnos",
"l": "7.7",
"c": "adv",
"d": "unfortunately; it makes me sad that…",
"e": "[Sadly], the concert was cancelled.",
"s": "Oo"
},
{
"w": "mainly",
"hu": "főleg",
"l": "7.7",
"c": "adv",
"d": "mostly",
"e": "The space station is [mainly] used for science experiments.",
"s": "Oo"
},
{
"w": "hopefully",
"hu": "remélhetőleg",
"l": "7.7",
"c": "adv",
"d": "I hope that…",
"e": "[Hopefully], it won't rain tomorrow.",
"s": "Ooo"
},
{
"w": "completely",
"hu": "teljesen",
"l": "7.7",
"c": "adv",
"d": "totally",
"e": "I [completely] forgot about the test!",
"s": "oOo"
},
{
"w": "scroll up / down",
"hu": "felfelé / lefelé görget",
"l": "7.8",
"c": "phrase",
"d": "to move a page on a screen up or down",
"e": "[Scroll down] to see the comments."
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
],
"texts": [
{
"l": "7.1",
"title": "Life on the space station",
"v": 1,
"text": "Life on the International Space Station is very challenging. There is no gravity, so astronauts float around inside. They can't go outside without a spacesuit because they can't breathe in space. The crew do experiments and look after the water supply. Some astronauts stay for six months. Would you like to go on a mission like this?"
},
{
"l": "7.1",
"title": "A day in space",
"v": 2,
"text": "Astronauts on the space station see sixteen sunrises every day. They sleep in sleeping bags fixed to the wall so they don't float away. They exercise for two hours a day because without gravity their muscles get weak. Food is often dry, and water is recycled. It's a challenging but exciting life."
},
{
"l": "7.2",
"title": "If I were an astronaut…",
"v": 1,
"text": "If I were an astronaut, I would go to Mars. I would take photos of the red surface and look for water. If I had a spaceship, I would take my best friend with me. But I wouldn't stay there for a long time – I would miss my family and pizza! Unless they built a pizza restaurant on Mars, of course."
},
{
"l": "7.2",
"title": "What would you do?",
"v": 2,
"text": "What would you do if you found a wallet in the street? I would take it to the police. If there was a phone number inside, I would call the owner. If I were the owner, I would be very happy. And if someone gave me a reward, I would buy ice cream for all my friends!"
},
{
"l": "7.3",
"title": "A one-way ticket to Mars?",
"v": 1,
"text": "A few years ago, a company had a crazy idea: to send people to live on Mars, and they would never come back. Thousands of people applied. But the plan was very expensive, and many scientists said it was too dangerous. The company never launched a rocket. Would you buy a one-way ticket to Mars?"
},
{
"l": "7.3",
"title": "Living on Mars – the problems",
"v": 2,
"text": "Living on Mars would be very difficult. There's no oxygen, so people would need special buildings and spacesuits. The temperature is often minus sixty degrees. Food would have to grow inside. And the journey takes about seven months. Scientists say we will probably visit Mars one day, but living there is a different story."
},
{
"l": "7.4",
"title": "A good team member",
"v": 1,
"text": "Our class project was a big success because we were a good team. Everyone was responsible for one part. When someone had a problem, the others gave them a hand. We had one argument, but we talked about it and found a solution. The most important thing? We paid attention to each other's ideas."
},
{
"l": "7.4",
"title": "Teamwork tips",
"v": 2,
"text": "Here's how to be a valuable team member. Listen to everyone and show interest in their ideas. Be responsible for your part of the work. Admit it when you make a mistake. Give your teammates a hand when they need it. And if you have an argument, talk about it calmly."
},
{
"l": "7.5",
"title": "Clever inventions",
"v": 1,
"text": "Some inventions started by accident. A Swiss engineer noticed that seeds stuck to his dog's fur after a walk. He studied them and invented Velcro. Another scientist was doing research into radar when a chocolate bar in his pocket melted. This gave him the idea for the microwave oven. Many great ideas come from simple observations."
},
{
"l": "7.5",
"title": "Inventions that changed my life",
"v": 2,
"text": "My favourite invention is the smartphone. It contains a camera, a map, a music player and a dictionary. Before smartphones, people needed a different device for each thing. Another great invention is the portable charger – it's small, convenient and reliable. What would we do without them?"
},
{
"l": "7.6",
"title": "How is chocolate made?",
"v": 1,
"text": "Chocolate is made from cocoa beans. The beans are grown in hot countries like Ghana. They are dried in the sun and then sent to factories. There, they are cleaned, roasted and mixed with sugar and milk. The first chocolate bar was produced in England in 1847. Today, millions of bars are eaten every day."
},
{
"l": "7.6",
"title": "Facts about the internet",
"v": 2,
"text": "The World Wide Web was invented by Tim Berners-Lee in 1989. The first website was created in 1991. Today, millions of photos are uploaded every hour, and billions of messages are sent every day. Most smartphones are made in Asia. Many people say their lives were changed by the internet."
},
{
"l": "7.7",
"title": "A woman who changed space travel",
"v": 1,
"text": "Katherine Johnson was a mathematician who worked for NASA. In the 1960s, computers were new and not always reliable, so astronauts wanted her to check the numbers. Sadly, for many years nobody knew her name. Luckily, her story became famous later, and a film was made about her. Hopefully, more girls will become scientists because of her."
},
{
"l": "7.7",
"title": "Young space scientists",
"v": 2,
"text": "Some space scientists start very young. One student designed a small satellite at university, and it was successfully launched into space. Another young scientist studies space junk – old pieces of rockets that float around the Earth. Sadly, there is more and more of it. Hopefully, their ideas will mainly help keep space clean."
},
{
"l": "7.8",
"title": "How to use the coffee machine",
"v": 1,
"text": "A: How does this coffee machine work? B: It's easy. First, put a cup under here. Then, press the green button. A: Like this? B: Yes. Now choose the size – small or large. A: And then? B: Wait about thirty seconds. Don't take the cup out before the light goes off. A: Great, thanks!"
},
{
"l": "7.8",
"title": "Instructions: a wireless speaker",
"v": 2,
"text": "First, press and hold the power button for three seconds. When the blue light flashes, open the Bluetooth settings on your phone. Choose the speaker from the list. Then play your music. To turn up the volume, press the plus button. Don't forget to charge the speaker after use!"
},
{
"l": "7.9",
"title": "Report: a TV show for our class",
"v": 1,
"text": "The aim of this report is to recommend a TV show for our English lessons. I recommend a nature documentary series. The episodes are short, so they are easy to watch in class. The language is clear and the pictures are amazing. Students can learn useful words about animals and the environment. I strongly recommend it."
},
{
"l": "7.9",
"title": "Report: a website for learning English",
"v": 2,
"text": "The aim of this report is to recommend a website for students who want to practise English. I recommend a site with short videos and quizzes. The videos are interesting and not too long. You can check your answers immediately. My only criticism is that some adverts are annoying. Overall, I recommend it."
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
"d": "good at making new things or having new ideas",
"e": "You need to be [creative] to design T-shirts.",
"s": "oOo"
},
{
"w": "stressful",
"hu": "stresszes",
"l": "8.1",
"c": "adj",
"d": "making you feel worried and under pressure",
"e": "Working in a busy restaurant is very [stressful].",
"s": "Oo"
},
{
"w": "shop assistant",
"hu": "eladó",
"l": "8.1",
"c": "noun",
"d": "a person who serves customers in a shop",
"e": "My sister works as a [shop assistant] in a clothes shop."
},
{
"w": "lifeguard",
"hu": "úszómester, vízimentő",
"l": "8.1",
"c": "noun",
"d": "a person whose job is to keep swimmers safe",
"e": "The [lifeguard] watched the children in the pool.",
"s": "Oo"
},
{
"w": "part-time job",
"hu": "részmunkaidős állás",
"l": "8.1",
"c": "noun",
"d": "a job you do for only some hours a week",
"e": "I have a [part-time job] at the weekend."
},
{
"w": "tiring",
"hu": "fárasztó",
"l": "8.1",
"c": "adj",
"d": "making you feel tired",
"e": "Working in a shop all day is [tiring].",
"s": "Oo"
},
{
"w": "serve customers",
"hu": "vevőket szolgál ki",
"l": "8.1",
"c": "collocation",
"d": "to help people who buy things in a shop or café",
"e": "In a café you [serve customers] and make coffee."
},
{
"w": "work in a team",
"hu": "csapatban dolgozik",
"l": "8.1",
"c": "collocation",
"d": "to work together with other people",
"e": "I like to [work in a team]."
},
{
"w": "be on your feet",
"hu": "egész nap talpon van",
"l": "8.1",
"c": "phrase",
"d": "to stand or walk for a long time",
"e": "Waiters [are on their feet] all day."
},
{
"w": "earn (money)",
"hu": "keres (pénzt)",
"l": "8.1",
"c": "verb",
"d": "to get money for work",
"e": "How much do you [earn] per hour?"
},
{
"w": "on the checkout",
"hu": "a kasszánál",
"l": "8.1",
"c": "phrase",
"d": "at the place in a shop where you pay",
"e": "She works [on the checkout] at the supermarket."
},
{
"w": "look after",
"hu": "vigyáz valakire, gondoz",
"l": "8.1",
"c": "phrasal verb",
"d": "to take care of someone or something",
"e": "I [look after] my neighbour's dog when she's away."
},
{
"w": "work from home",
"hu": "otthonról dolgozik",
"l": "8.1",
"c": "phrase",
"d": "to do your job at home, not in an office",
"e": "My mum [works from home] two days a week."
},
{
"w": "handmade goods",
"hu": "kézzel készült termékek",
"l": "8.1",
"c": "noun",
"d": "things made by hand, not by a machine",
"e": "She sells [handmade goods] like bags and jewellery online."
},
{
"w": "take orders",
"hu": "rendelést felvesz",
"l": "8.1",
"c": "collocation",
"d": "to write down what customers want in a restaurant",
"e": "The waiter [took our orders]."
},
{
"w": "apply for a job vacancy",
"hu": "megpályáz egy állást",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to ask officially for a job that is available",
"e": "I saw an advert and [applied for the job vacancy]."
},
{
"w": "get work experience",
"hu": "munkatapasztalatot szerez",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to work for a short time to learn about a job",
"e": "Students can [get work experience] in the summer."
},
{
"w": "write a CV",
"hu": "önéletrajzot ír",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to write a document about your education and experience",
"e": "You need to [write a CV] when you look for a job."
},
{
"w": "look for a job",
"hu": "állást keres",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to try to find a job",
"e": "My brother is [looking for a job] in IT."
},
{
"w": "work long hours",
"hu": "sokat dolgozik, hosszú a munkaideje",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to work many hours a day",
"e": "Doctors often [work long hours]."
},
{
"w": "sign a contract",
"hu": "szerződést aláír",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to write your name on an official work agreement",
"e": "Read everything carefully before you [sign a contract]."
},
{
"w": "get on well with colleagues",
"hu": "jól kijön a kollégákkal",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to have a friendly relationship with the people you work with",
"e": "It's important to [get on well with] your [colleagues]."
},
{
"w": "get time off",
"hu": "szabadságot kap",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to have free days when you don't work",
"e": "I [got time off] work to go on holiday."
},
{
"w": "accept a job offer",
"hu": "elfogad egy állásajánlatot",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to say yes when someone offers you a job",
"e": "She [accepted the job offer] immediately."
},
{
"w": "employ someone",
"hu": "alkalmaz valakit",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to pay someone to work for you",
"e": "The café [employs] students in the summer."
},
{
"w": "interview someone for a job",
"hu": "állásinterjút készít valakivel",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to ask someone questions to decide if they get a job",
"e": "They [interviewed] me [for the job] on Monday."
},
{
"w": "lose your job",
"hu": "elveszíti az állását",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to stop having a job because your employer ends it",
"e": "He [lost his job] when the shop closed."
},
{
"w": "offer someone a job",
"hu": "állást ajánl valakinek",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to say that you want someone to work for you",
"e": "They [offered] me [a job] as a lifeguard!"
},
{
"w": "prepare for a job interview",
"hu": "felkészül egy állásinterjúra",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to get ready for the questions in a job interview",
"e": "I [prepared for the job interview] with my mum."
},
{
"w": "train someone to do a job",
"hu": "betanít valakit",
"l": "8.1",
"c": "phrase",
"x": "booster",
"d": "to teach someone the skills for a job",
"e": "The manager [trained] me [to do the job]."
},
{
"w": "I reckon",
"hu": "szerintem",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "I think",
"e": "[I reckon] it will rain later."
},
{
"w": "give it a go",
"hu": "kipróbálja",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "to try something",
"e": "I've never tried skiing, but I'll [give it a go]."
},
{
"w": "at the end of the day",
"hu": "végső soron",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "when everything is considered",
"e": "[At the end of the day], it's your decision."
},
{
"w": "be such a pain",
"hu": "nagyon idegesítő",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "to be very annoying",
"e": "Homework on Fridays [is such a pain]!"
},
{
"w": "isn't really my thing",
"hu": "nem igazán az én világom",
"l": "8.1",
"c": "phrase",
"x": "real",
"d": "I don't really like it",
"e": "Football [isn't really my thing]."
},
{
"w": "focused",
"hu": "fókuszált, összpontosító",
"l": "8.4",
"c": "adj",
"d": "giving all your attention to one thing",
"e": "She's very [focused] when she studies.",
"s": "Oo"
},
{
"w": "organised",
"hu": "szervezett",
"l": "8.4",
"c": "adj",
"d": "good at planning things",
"e": "He's very [organised] – he never forgets his homework.",
"s": "Ooo"
},
{
"w": "team leader",
"hu": "csapatvezető",
"l": "8.4",
"c": "noun",
"d": "a person who tells a team what to do",
"e": "Our [team leader] helps everyone make decisions."
},
{
"w": "sociable",
"hu": "társaságkedvelő",
"l": "8.4",
"c": "adj",
"d": "friendly and enjoying being with other people",
"e": "He's [sociable] and loves parties.",
"s": "Ooo"
},
{
"w": "reliable",
"hu": "megbízható",
"l": "8.4",
"c": "adj",
"d": "a person you can always trust and depend on",
"e": "You can always count on her – she's very [reliable]."
},
{
"w": "confident",
"hu": "magabiztos",
"l": "8.4",
"c": "adj",
"d": "sure of yourself and your abilities",
"e": "She's [confident] when she speaks English.",
"s": "Ooo"
},
{
"w": "write down",
"hu": "leír, felír",
"l": "8.5",
"c": "phrasal verb",
"d": "to write something on paper",
"e": "[Write down] the new words in your notebook."
},
{
"w": "hang up",
"hu": "leteszi (a telefont)",
"l": "8.5",
"c": "phrasal verb",
"d": "to end a phone call",
"e": "She was angry and [hung up] on me."
},
{
"w": "turn up",
"hu": "megjelenik, felbukkan",
"l": "8.5",
"c": "phrasal verb",
"d": "to arrive, often without planning",
"e": "He [turned up] at the party without an invitation."
},
{
"w": "give up",
"hu": "feladja, abbahagyja",
"l": "8.5",
"c": "phrasal verb",
"d": "to stop trying to do something",
"e": "Don't [give up] – you can do it!"
},
{
"w": "go by",
"hu": "elmúlik (idő)",
"l": "8.5",
"c": "phrasal verb",
"d": "(of time) to pass",
"e": "Three weeks [went by] and I didn't hear anything."
},
{
"w": "run out of",
"hu": "kifogy valamiből",
"l": "8.5",
"c": "phrasal verb",
"d": "to have no more of something",
"e": "We've [run out of] milk."
},
{
"w": "put off",
"hu": "elhalaszt",
"l": "8.5",
"c": "phrasal verb",
"d": "to change something to a later time",
"e": "I always [put off] my homework until Sunday evening."
},
{
"w": "work out",
"hu": "jól alakul, sikerül",
"l": "8.5",
"c": "phrasal verb",
"d": "to develop in a successful way",
"e": "Everything [worked out] well in the end."
},
{
"w": "come round",
"hu": "átjön, meglátogat",
"l": "8.5",
"c": "phrasal verb",
"d": "to visit someone at their home",
"e": "My friends [came round] to watch a film."
},
{
"w": "hear from",
"hu": "hírt kap valakitől",
"l": "8.5",
"c": "phrasal verb",
"d": "to get a message or call from someone",
"e": "Have you [heard from] Anna recently?"
},
{
"w": "get on with",
"hu": "halad valamivel",
"l": "8.5",
"c": "phrasal verb",
"d": "to make progress with something",
"e": "How are you [getting on with] your project?"
},
{
"w": "hand over",
"hu": "átad",
"l": "8.5",
"c": "phrasal verb",
"d": "to give something officially to someone",
"e": "Please [hand over] your phones before the test."
},
{
"w": "carry out",
"hu": "elvégez, végrehajt",
"l": "8.5",
"c": "phrasal verb",
"d": "to do a task",
"e": "The students [carried out] an experiment."
},
{
"w": "take on",
"hu": "elvállal",
"l": "8.5",
"c": "phrasal verb",
"d": "to agree to do a job or a responsibility",
"e": "I [took on] too much work this week."
},
{
"w": "last-minute",
"hu": "utolsó pillanatos",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "done at the latest possible time",
"e": "I did a [last-minute] revision before the test.",
"s": "oOo"
},
{
"w": "dull",
"hu": "unalmas",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "boring",
"e": "The lesson was so [dull] that I nearly fell asleep."
},
{
"w": "sensible",
"hu": "megfontolt, értelmes",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "practical and showing good judgement",
"e": "That's a [sensible] idea.",
"s": "Ooo"
},
{
"w": "honest",
"hu": "őszinte",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "telling the truth",
"e": "Thank you for being [honest] with me.",
"s": "Oo"
},
{
"w": "well-organised",
"hu": "jól szervezett",
"l": "8.5",
"c": "adj",
"x": "booster",
"d": "good at planning and keeping things in order",
"e": "The school trip was very [well-organised]."
},
{
"w": "caretaker",
"hu": "gondnok",
"l": "8.7",
"c": "noun",
"d": "a person whose job is to look after a building",
"e": "The school [caretaker] fixed the broken window.",
"s": "Ooo"
},
{
"w": "remote",
"hu": "távoli, elszigetelt",
"l": "8.7",
"c": "adj",
"d": "far away from towns and other people",
"e": "They live on a [remote] island with only fifty people.",
"s": "oO"
},
{
"w": "rough",
"hu": "viharos, zord (tenger)",
"l": "8.7",
"c": "adj",
"d": "(of the sea) with big waves because of strong wind",
"e": "The sea was too [rough] for the boat to sail."
},
{
"w": "sandy",
"hu": "homokos",
"l": "8.7",
"c": "adj",
"d": "covered with sand",
"e": "We walked along a long [sandy] beach.",
"s": "Oo"
},
{
"w": "be fed up with",
"hu": "elege van valamiből",
"l": "8.7",
"c": "phrase",
"d": "to be bored and unhappy with something",
"e": "I [am fed up with] all this homework!"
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
],
"texts": [
{
"l": "8.1",
"title": "My summer job",
"v": 1,
"text": "Last summer I had a part-time job in a café. I served customers, took orders and worked on the checkout. It was tiring because I was on my feet all day, and sometimes it was stressful when the café was busy. But I earned some money, I worked in a team, and I learned a lot."
},
{
"l": "8.1",
"title": "Summer job adverts",
"v": 2,
"text": "Lifeguard wanted – July and August. You must be a strong swimmer. Shop assistant needed – part-time, weekends only. Friendly and creative people welcome. Dog walker – look after two friendly dogs, mornings. Café staff – serve customers and take orders; be ready to be on your feet all day!"
},
{
"l": "8.2",
"title": "A bad first day",
"v": 1,
"text": "When I arrived at the café on my first day, the other waiters had already started work. I realised I had forgotten my uniform at home! Then I dropped a cup because I had never carried so many plates before. By the end of the day, I was tired, but the manager said I had done well."
},
{
"l": "8.2",
"title": "The lost key",
"v": 2,
"text": "When I got home, I realised I had lost my key. I had put it in my bag in the morning, but now it wasn't there. I called my mum, but she had already left for work. Then I remembered: I had taken my bag out at the café. I ran back, and the waiter had kept it for me!"
},
{
"l": "8.3",
"title": "Lost jobs",
"v": 1,
"text": "Many jobs from the past don't exist anymore. Before electric street lights, lamplighters walked around the city every evening and lit the lamps. Before alarm clocks, some people's job was to knock on windows in the morning to wake people up. Today, machines do many of these jobs. Which jobs will disappear in the future?"
},
{
"l": "8.3",
"title": "The town crier",
"v": 2,
"text": "Before newspapers and radio, many towns had a town crier. He walked through the streets ringing a bell and shouting the news. People came out of their houses to listen. He told them about new laws, markets and important events. Today, some towns still have a town crier, but only for festivals."
},
{
"l": "8.4",
"title": "What are your strengths?",
"v": 1,
"text": "Everyone has different strengths. Mia is very organised – she always knows where everything is. Ben is sociable and loves working with people. Lili is reliable: if she promises to do something, she does it. Tom is focused and can work for hours without stopping. What are your strengths, and which job would suit you?"
},
{
"l": "8.4",
"title": "Which job is right for you?",
"v": 2,
"text": "If you're creative, you might enjoy a job in design or photography. If you're sociable, you could work in a shop or a hotel. Reliable and organised people often make great team leaders. And if you're focused and enjoy solving problems, maybe you'll become an engineer or a programmer."
},
{
"l": "8.5",
"title": "Stop putting it off!",
"v": 1,
"text": "I always put off my homework. I say, \"I'll do it later,\" but then time goes by and I run out of time. Last week I took on too much and couldn't finish everything. So I made a new plan: I write down my tasks every morning and get on with the most difficult one first. It's working out well!"
},
{
"l": "8.5",
"title": "A procrastinator's diary",
"v": 2,
"text": "Monday: I'll start my project later. Tuesday: I put it off again – I watched a series instead. Wednesday: A friend came round, so no work. Thursday: Time went by so fast! Friday: I ran out of time and finished it at midnight. Next time I'll get on with it on Monday!"
},
{
"l": "8.6",
"title": "What did they say?",
"v": 1,
"text": "Yesterday my teacher said that the test was on Friday. She told us that we had to revise chapter eight. My friend said she didn't understand the passive. I told her that I would help her after school. Then my mum called and said she was going to be late, so I made dinner."
},
{
"l": "8.6",
"title": "An interview with a lifeguard",
"v": 2,
"text": "We asked a lifeguard about her job. She said she loved working outside. She told us that she had worked at the pool for three years. She said the job was sometimes stressful because she had to watch hundreds of swimmers. She said that she was going to study medicine next year."
},
{
"l": "8.7",
"title": "A job on an island",
"v": 1,
"text": "Imagine a job as a caretaker on a remote island. You live in a small house near a sandy beach. Your job is to look after the island, help visitors and write a blog about the wildlife. Sounds perfect? But the sea is often rough, and sometimes no boats arrive for weeks. Some caretakers get fed up with being alone."
},
{
"l": "8.7",
"title": "A job testing water slides",
"v": 2,
"text": "Some people have unusual dream jobs. One young man travels around the world and tests water slides in holiday parks. He checks if they're safe and fun, and writes reports. He says it sounds easy, but it's hard work – he goes down the slides many times a day, in rain or sun!"
},
{
"l": "8.8",
"title": "Two places to study",
"v": 1,
"text": "Both photos show places to study. In the first photo, a student is working alone in a quiet library. In the second one, a group of students are studying together in a café. The library looks calmer, but the café looks more fun. Personally, I prefer studying with friends, because we can help each other."
},
{
"l": "8.8",
"title": "Two summer jobs",
"v": 2,
"text": "Both photos show teenagers working in the summer. In the first picture, a boy is working in a busy café. In the second one, a girl is looking after children at a camp. The café job looks more stressful, but the camp looks tiring too. I'd prefer the camp because I love working with children."
},
{
"l": "8.9",
"title": "Application: lifeguard",
"v": 1,
"text": "Dear Sir or Madam, I am writing to apply for the job of lifeguard at your swimming pool, which I saw on your website. I am sixteen years old and I am an excellent swimmer. Last summer I worked at a children's camp, so I am used to working with young people. I am reliable and well-organised. I look forward to hearing from you. Yours faithfully, Anna Kovács"
},
{
"l": "8.9",
"title": "Application: shop assistant",
"v": 2,
"text": "Dear Sir or Madam, I am writing to apply for the part-time shop assistant job I saw in your shop window. I am seventeen and I am a student at a secondary school. I am sociable, reliable and I enjoy working with people. I am available at weekends. I look forward to hearing from you. Yours faithfully, Bence Szabó"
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

// Sound Code: fonetikus átírás 7 szinten (wrong: két hibás átírás) és minimálpárok
export const PHONEMIC = [
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "bed",
"ipa": "/bed/",
"hu": "ágy",
"x": [
"/bæd/",
"/bɪd/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "pen",
"ipa": "/pen/",
"hu": "toll",
"x": [
"/pɪn/",
"/pæn/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "desk",
"ipa": "/desk/",
"hu": "íróasztal",
"x": [
"/dæsk/",
"/dɪsk/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "red",
"ipa": "/red/",
"hu": "piros",
"x": [
"/rɪd/",
"/ræd/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "sit",
"ipa": "/sɪt/",
"hu": "ül",
"x": [
"/set/",
"/siːt/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "big",
"ipa": "/bɪɡ/",
"hu": "nagy",
"x": [
"/bɪdʒ/",
"/bɪk/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "film",
"ipa": "/fɪlm/",
"hu": "film",
"x": [
"/felm/",
"/fiːlm/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "milk",
"ipa": "/mɪlk/",
"hu": "tej",
"x": [
"/melk/",
"/miːlk/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "hot",
"ipa": "/hɒt/",
"hu": "forró",
"x": [
"/hʌt/",
"/hɔːt/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "dog",
"ipa": "/dɒɡ/",
"hu": "kutya",
"x": [
"/dɒdʒ/",
"/dɔːɡ/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "clock",
"ipa": "/klɒk/",
"hu": "óra (fali)",
"x": [
"/klʌk/",
"/klɔːk/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "put",
"ipa": "/pʊt/",
"hu": "tesz",
"x": [
"/pʌt/",
"/puːt/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "book",
"ipa": "/bʊk/",
"hu": "könyv",
"x": [
"/buːk/",
"/bʌk/"
]
},
{
"lv": 1,
"name": "Short vowels and familiar consonants",
"new": "e ɪ ɒ ʊ ɡ",
"w": "foot",
"ipa": "/fʊt/",
"hu": "lábfej",
"x": [
"/fʌt/",
"/fuːt/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "see",
"ipa": "/siː/",
"hu": "lát",
"x": [
"/seɪ/",
"/sɪ/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "seat",
"ipa": "/siːt/",
"hu": "ülés",
"x": [
"/seɪt/",
"/sɪt/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "tree",
"ipa": "/triː/",
"hu": "fa",
"x": [
"/treɪ/",
"/trɪ/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "car",
"ipa": "/kɑː/",
"hu": "autó",
"x": [
"/kæ/",
"/kʌ/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "park",
"ipa": "/pɑːk/",
"hu": "park",
"x": [
"/pʌk/",
"/pæk/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "horse",
"ipa": "/hɔːs/",
"hu": "ló",
"x": [
"/həʊs/",
"/hɒs/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "door",
"ipa": "/dɔː/",
"hu": "ajtó",
"x": [
"/dəʊ/",
"/dɒ/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "food",
"ipa": "/fuːd/",
"hu": "étel",
"x": [
"/fjuːd/",
"/fʊd/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "school",
"ipa": "/skuːl/",
"hu": "iskola",
"x": [
"/skʊl/",
"/skjuːl/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "bird",
"ipa": "/bɜːd/",
"hu": "madár",
"x": [
"/bed/",
"/bɔːd/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "girl",
"ipa": "/ɡɜːl/",
"hu": "lány",
"x": [
"/ɡɔːl/",
"/ɡel/"
]
},
{
"lv": 2,
"name": "Long vowels (ː)",
"new": "iː ɑː ɔː uː ɜː",
"w": "first",
"ipa": "/fɜːst/",
"hu": "első",
"x": [
"/fɔːst/",
"/fest/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "ship",
"ipa": "/ʃɪp/",
"hu": "hajó",
"x": [
"/sɪp/",
"/tʃɪp/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "shop",
"ipa": "/ʃɒp/",
"hu": "bolt",
"x": [
"/tʃɒp/",
"/sɒp/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "fish",
"ipa": "/fɪʃ/",
"hu": "hal",
"x": [
"/fɪtʃ/",
"/fɪs/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "chips",
"ipa": "/tʃɪps/",
"hu": "sült krumpli",
"x": [
"/dʒɪps/",
"/ʃɪps/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "cheese",
"ipa": "/tʃiːz/",
"hu": "sajt",
"x": [
"/ʃiːz/",
"/dʒiːz/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "jeans",
"ipa": "/dʒiːnz/",
"hu": "farmer",
"x": [
"/tʃiːnz/",
"/ʒiːnz/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "job",
"ipa": "/dʒɒb/",
"hu": "munka",
"x": [
"/tʃɒb/",
"/ʒɒb/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "bridge",
"ipa": "/brɪdʒ/",
"hu": "híd",
"x": [
"/brɪtʃ/",
"/brɪʒ/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "sing",
"ipa": "/sɪŋ/",
"hu": "énekel",
"x": [
"/sɪŋɡ/",
"/sɪn/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "long",
"ipa": "/lɒŋ/",
"hu": "hosszú",
"x": [
"/lɒn/",
"/lɒŋɡ/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "yes",
"ipa": "/jes/",
"hu": "igen",
"x": [
"/dʒes/",
"/ʒes/"
]
},
{
"lv": 3,
"name": "New consonant symbols",
"new": "ʃ tʃ dʒ ŋ j",
"w": "use",
"ipa": "/juːz/",
"hu": "használ",
"x": [
"/dʒuːz/",
"/ʒuːz/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "think",
"ipa": "/θɪŋk/",
"hu": "gondol",
"x": [
"/sɪŋk/",
"/tɪŋk/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "three",
"ipa": "/θriː/",
"hu": "három",
"x": [
"/sriː/",
"/triː/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "bath",
"ipa": "/bɑːθ/",
"hu": "fürdés, kád",
"x": [
"/bɑːs/",
"/bɑːt/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "this",
"ipa": "/ðɪs/",
"hu": "ez",
"x": [
"/dɪs/",
"/zɪs/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "then",
"ipa": "/ðen/",
"hu": "akkor",
"x": [
"/zen/",
"/den/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "wet",
"ipa": "/wet/",
"hu": "nedves",
"x": [
"/fet/",
"/vet/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "week",
"ipa": "/wiːk/",
"hu": "hét",
"x": [
"/fiːk/",
"/viːk/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "walk",
"ipa": "/wɔːk/",
"hu": "sétál",
"x": [
"/fɔːk/",
"/vɔːk/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "bad",
"ipa": "/bæd/",
"hu": "rossz",
"x": [
"/bed/",
"/bʌd/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "cat",
"ipa": "/kæt/",
"hu": "macska",
"x": [
"/ket/",
"/kʌt/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "map",
"ipa": "/mæp/",
"hu": "térkép",
"x": [
"/mep/",
"/mʌp/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "cup",
"ipa": "/kʌp/",
"hu": "csésze",
"x": [
"/kæp/",
"/kɑːp/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "bus",
"ipa": "/bʌs/",
"hu": "busz",
"x": [
"/bæs/",
"/bɑːs/"
]
},
{
"lv": 4,
"name": "The tricky ones for Hungarians",
"new": "θ ð w æ ʌ",
"w": "much",
"ipa": "/mʌtʃ/",
"hu": "sok",
"x": [
"/mɑːtʃ/",
"/mætʃ/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "teacher",
"ipa": "/ˈtiːtʃə/",
"hu": "tanár",
"x": [
"/tiːˈtʃə/",
"/ˈtiːtʃʌ/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "doctor",
"ipa": "/ˈdɒktə/",
"hu": "orvos",
"x": [
"/dɒkˈtə/",
"/ˈdɒkte/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "sister",
"ipa": "/ˈsɪstə/",
"hu": "lánytestvér",
"x": [
"/sɪsˈtə/",
"/ˈsɪstʌ/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "banana",
"ipa": "/bəˈnɑːnə/",
"hu": "banán",
"x": [
"/ˈbænɑːnə/",
"/bəˈnɑːnʌ/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "again",
"ipa": "/əˈɡen/",
"hu": "újra",
"x": [
"/ˈeɡen/",
"/eˈɡen/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "collect",
"ipa": "/kəˈlekt/",
"hu": "gyűjt",
"x": [
"/ˈkɒlekt/",
"/kʌˈlekt/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "computer",
"ipa": "/kəmˈpjuːtə/",
"hu": "számítógép",
"x": [
"/ˈkɒmpjuːtə/",
"/kəmˈpjuːtʌ/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "canteen",
"ipa": "/kænˈtiːn/",
"hu": "menza",
"x": [
"/ˈkæntiːn/",
"/kenˈtiːn/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "pottery",
"ipa": "/ˈpɒtəri/",
"hu": "fazekasság",
"x": [
"/pɒˈteri/",
"/ˈpɒteri/"
]
},
{
"lv": 5,
"name": "Schwa (ə) and stress (ˈ)",
"new": "ə ˈ",
"w": "salad",
"ipa": "/ˈsæləd/",
"hu": "saláta",
"x": [
"/səˈlæd/",
"/ˈsæled/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "day",
"ipa": "/deɪ/",
"hu": "nap",
"x": [
"/daɪ/",
"/de/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "rain",
"ipa": "/reɪn/",
"hu": "eső",
"x": [
"/raɪn/",
"/ren/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "my",
"ipa": "/maɪ/",
"hu": "az én …-m",
"x": [
"/meɪ/",
"/mɔɪ/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "bike",
"ipa": "/baɪk/",
"hu": "bicikli",
"x": [
"/beɪk/",
"/bɔɪk/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "boy",
"ipa": "/bɔɪ/",
"hu": "fiú",
"x": [
"/baɪ/",
"/bɔː/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "now",
"ipa": "/naʊ/",
"hu": "most",
"x": [
"/nɔː/",
"/nəʊ/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "house",
"ipa": "/haʊs/",
"hu": "ház",
"x": [
"/həʊs/",
"/hɔːs/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "go",
"ipa": "/ɡəʊ/",
"hu": "megy",
"x": [
"/ɡɔː/",
"/ɡaʊ/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "phone",
"ipa": "/fəʊn/",
"hu": "telefon",
"x": [
"/fɔːn/",
"/faʊn/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "here",
"ipa": "/hɪə/",
"hu": "itt",
"x": [
"/heə/",
"/hiː/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "hair",
"ipa": "/heə/",
"hu": "haj",
"x": [
"/hɪə/",
"/he/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "chair",
"ipa": "/tʃeə/",
"hu": "szék",
"x": [
"/tʃe/",
"/tʃɪə/"
]
},
{
"lv": 6,
"name": "Diphthongs (two sounds together)",
"new": "eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə",
"w": "tour",
"ipa": "/tʊə/",
"hu": "túra",
"x": [
"/tɔː/",
"/tuː/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "weather",
"ipa": "/ˈweðə/",
"hu": "időjárás",
"x": [
"/ˈfeðə/",
"/ˈwɪðə/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "healthy",
"ipa": "/ˈhelθi/",
"hu": "egészséges",
"x": [
"/ˈhelθaɪ/",
"/ˈhelθe/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "through",
"ipa": "/θruː/",
"hu": "át, keresztül",
"x": [
"/θrʊ/",
"/truː/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "thought",
"ipa": "/θɔːt/",
"hu": "gondolt",
"x": [
"/θəʊt/",
"/sɔːt/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "journey",
"ipa": "/ˈdʒɜːni/",
"hu": "utazás",
"x": [
"/ˈdʒɜːnaɪ/",
"/ˈdʒɜːne/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "neighbour",
"ipa": "/ˈneɪbə/",
"hu": "szomszéd",
"x": [
"/ˈneɪbe/",
"/ˈnebə/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "mountain",
"ipa": "/ˈmaʊntən/",
"hu": "hegy",
"x": [
"/ˈməʊntən/",
"/ˈmaʊnten/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "smoothie",
"ipa": "/ˈsmuːði/",
"hu": "smoothie",
"x": [
"/ˈsmuːðaɪ/",
"/ˈsmuːðe/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "costume",
"ipa": "/ˈkɒstjuːm/",
"hu": "jelmez",
"x": [
"/ˈkɔːstjuːm/",
"/ˈkɒstdʒuːm/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "glacier",
"ipa": "/ˈɡlæsiə/",
"hu": "gleccser",
"x": [
"/ˈɡlæsaɪə/",
"/ˈɡlæseə/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "earthquake",
"ipa": "/ˈɜːθkweɪk/",
"hu": "földrengés",
"x": [
"/ˈeθkweɪk/",
"/ˈɔːθkweɪk/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "television",
"ipa": "/ˈtelɪvɪʒn/",
"hu": "televízió",
"x": [
"/ˈtelɪvɪʃn/",
"/ˈtelɪvɪdʒn/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "usually",
"ipa": "/ˈjuːʒuəli/",
"hu": "általában",
"x": [
"/ˈjuːʒuəle/",
"/ˈjuːʒuəlaɪ/"
]
},
{
"lv": 7,
"name": "Mixed: words from the units",
"new": "ʒ i (all symbols)",
"w": "vegetables",
"ipa": "/ˈvedʒtəblz/",
"hu": "zöldségek",
"x": [
"/ˈvetʃtəblz/",
"/ˈveʒtəblz/"
]
}
]

export const MINIMAL_PAIRS = [
{
"lv": 2,
"a": "ship",
"ia": "/ʃɪp/",
"b": "sheep",
"ib": "/ʃiːp/",
"c": "ɪ – iː"
},
{
"lv": 2,
"a": "sit",
"ia": "/sɪt/",
"b": "seat",
"ib": "/siːt/",
"c": "ɪ – iː"
},
{
"lv": 2,
"a": "full",
"ia": "/fʊl/",
"b": "fool",
"ib": "/fuːl/",
"c": "ʊ – uː"
},
{
"lv": 2,
"a": "pull",
"ia": "/pʊl/",
"b": "pool",
"ib": "/puːl/",
"c": "ʊ – uː"
},
{
"lv": 2,
"a": "shop",
"ia": "/ʃɒp/",
"b": "sport",
"ib": "/spɔːt/",
"c": "ɒ – ɔː"
},
{
"lv": 3,
"a": "sip",
"ia": "/sɪp/",
"b": "ship",
"ib": "/ʃɪp/",
"c": "s – ʃ"
},
{
"lv": 3,
"a": "sea",
"ia": "/siː/",
"b": "she",
"ib": "/ʃiː/",
"c": "s – ʃ"
},
{
"lv": 3,
"a": "ship",
"ia": "/ʃɪp/",
"b": "chip",
"ib": "/tʃɪp/",
"c": "ʃ – tʃ"
},
{
"lv": 3,
"a": "thin",
"ia": "/θɪn/",
"b": "thing",
"ib": "/θɪŋ/",
"c": "n – ŋ"
},
{
"lv": 4,
"a": "think",
"ia": "/θɪŋk/",
"b": "sink",
"ib": "/sɪŋk/",
"c": "θ – s"
},
{
"lv": 4,
"a": "three",
"ia": "/θriː/",
"b": "tree",
"ib": "/triː/",
"c": "θ – t"
},
{
"lv": 4,
"a": "thank",
"ia": "/θæŋk/",
"b": "tank",
"ib": "/tæŋk/",
"c": "θ – t"
},
{
"lv": 4,
"a": "mouth",
"ia": "/maʊθ/",
"b": "mouse",
"ib": "/maʊs/",
"c": "θ – s"
},
{
"lv": 4,
"a": "they",
"ia": "/ðeɪ/",
"b": "day",
"ib": "/deɪ/",
"c": "ð – d"
},
{
"lv": 4,
"a": "wet",
"ia": "/wet/",
"b": "vet",
"ib": "/vet/",
"c": "w – v"
},
{
"lv": 4,
"a": "west",
"ia": "/west/",
"b": "vest",
"ib": "/vest/",
"c": "w – v"
},
{
"lv": 4,
"a": "wine",
"ia": "/waɪn/",
"b": "vine",
"ib": "/vaɪn/",
"c": "w – v"
},
{
"lv": 4,
"a": "bad",
"ia": "/bæd/",
"b": "bed",
"ib": "/bed/",
"c": "æ – e"
},
{
"lv": 4,
"a": "man",
"ia": "/mæn/",
"b": "men",
"ib": "/men/",
"c": "æ – e"
},
{
"lv": 4,
"a": "cat",
"ia": "/kæt/",
"b": "cut",
"ib": "/kʌt/",
"c": "æ – ʌ"
},
{
"lv": 4,
"a": "cap",
"ia": "/kæp/",
"b": "cup",
"ib": "/kʌp/",
"c": "æ – ʌ"
},
{
"lv": 4,
"a": "hat",
"ia": "/hæt/",
"b": "hut",
"ib": "/hʌt/",
"c": "æ – ʌ"
},
{
"lv": 6,
"a": "walk",
"ia": "/wɔːk/",
"b": "work",
"ib": "/wɜːk/",
"c": "ɔː – ɜː"
},
{
"lv": 6,
"a": "bird",
"ia": "/bɜːd/",
"b": "bed",
"ib": "/bed/",
"c": "ɜː – e"
},
{
"lv": 6,
"a": "coat",
"ia": "/kəʊt/",
"b": "caught",
"ib": "/kɔːt/",
"c": "əʊ – ɔː"
},
{
"lv": 6,
"a": "here",
"ia": "/hɪə/",
"b": "hair",
"ib": "/heə/",
"c": "ɪə – eə"
},
{
"lv": 6,
"a": "pen",
"ia": "/pen/",
"b": "pain",
"ib": "/peɪn/",
"c": "e – eɪ"
}
]

// Writing Challenge: unitonként egy műfaj (a Student’s Book x.9 Writing leckéje alapján)
export const WRITING_CHALLENGES = [
{
"unit": 1,
"l": "1.9",
"page": "SB p. 17",
"genre": "A description of an attraction",
"style": "neutral",
"plan": [
"1 general description",
"2 positive points",
"3 negative points",
"4 conclusion"
],
"linkers": [
{
"label": "Positive",
"items": [
"amazing",
"spectacular",
"ancient",
"beautiful",
"exciting",
"famous"
]
},
{
"label": "Negative",
"items": [
"crowded",
"boring",
"expensive",
"noisy"
]
},
{
"label": "Linkers",
"items": [
"and",
"but",
"also",
"because",
"so"
]
}
],
"grammar": "past simple (your visit) + present simple (the place)",
"topics": [
"a castle you visited",
"a museum or exhibition",
"a national park or lake",
"a theme park or zoo",
"an attraction in your town",
"the best place you visited on a school trip"
],
"check": [
"four paragraphs",
"a title",
"positive and negative adjectives (at least two in each paragraph)",
"correct verb forms"
]
},
{
"unit": 2,
"l": "2.9",
"page": "SB p. 31",
"genre": "A short forum post about an event",
"style": "informal",
"plan": [
"1 set the scene",
"2 what happened",
"3 what happened in the end"
],
"linkers": [
{
"label": "Sequencing",
"items": [
"first of all",
"then",
"next",
"after that",
"later",
"finally",
"in the end"
]
},
{
"label": "Time",
"items": [
"one evening",
"while",
"when",
"suddenly"
]
}
],
"grammar": "past simple + past continuous",
"topics": [
"a surprising visitor in your garden",
"a noisy party next door",
"an ambulance or fire engine in your street",
"a neighbours' clean-up day",
"a power cut in your block",
"a lost pet in your neighbourhood"
],
"check": [
"three paragraphs",
"a title",
"past simple for actions, past continuous for the scene",
"a variety of sequencing expressions"
]
},
{
"unit": 3,
"l": "3.9",
"page": "SB p. 43",
"genre": "An opinion blog",
"style": "neutral",
"plan": [
"1 your opinion",
"2 argument 1 + explanation/example",
"3 argument 2 + explanation/example",
"4 argument 3 + explanation/example",
"5 personal comment and opinion again"
],
"linkers": [
{
"label": "Opinion",
"items": [
"I believe",
"In my opinion",
"It seems to me that",
"Personally, I think",
"I'm sure that"
]
},
{
"label": "Adding",
"items": [
"Firstly",
"Secondly",
"Also",
"What's more",
"For example"
]
}
],
"grammar": "quantifiers (much, many, a lot of, a few, a little) + modals of obligation (have to, must, don't have to)",
"topics": [
"Should teenagers do their own food shopping?",
"Should PE be every day?",
"Should schools ban fizzy drinks?",
"Is it OK to eat fast food once a week?",
"Should students have a nap at school?",
"Is walking to school better than taking the bus?"
],
"check": [
"opinion in paragraph 1",
"one main point in each argument paragraph",
"each main point explained (why? example? result?)",
"personal comment and opinion at the end"
]
},
{
"unit": 4,
"l": "4.9",
"page": "SB p. 57",
"genre": "A reply to an online post",
"style": "informal",
"plan": [
"1 greet and react to the post",
"2 idea 1: why + what to do there",
"3 idea 2: why + what to do there",
"4 friendly ending"
],
"linkers": [
{
"label": "Advice",
"items": [
"You should",
"Why don't you … ?",
"I'd recommend",
"Don't miss …"
]
},
{
"label": "Opinion / experience",
"items": [
"I think",
"I loved",
"It's worth visiting"
]
},
{
"label": "Pronouns",
"items": [
"it",
"they",
"them",
"there"
]
}
],
"grammar": "comparatives and superlatives ; too / enough",
"topics": [
"@Evie: I moved here last month. What can I do when it rains?",
"@Tom: Where can I go to see nature near here?",
"@Lara: It's too hot this week! Any cool places to go?",
"@Max: What's the best place for a winter weekend near here?",
"@Zsófi: My cousin is visiting. What should we see in our town?"
],
"check": [
"reply to the person directly",
"advice on a few places",
"your opinion or experience",
"informal style",
"pronouns instead of repeating nouns"
]
},
{
"unit": 5,
"l": "5.9",
"page": "SB p. 69",
"genre": "A 'for and against' blog post",
"style": "neutral",
"plan": [
"1 introduce the topic",
"2 arguments for",
"3 arguments against",
"4 your opinion"
],
"linkers": [
{
"label": "Contrast",
"items": [
"although",
"but",
"however",
"on the one hand",
"on the other hand"
]
},
{
"label": "Opinion",
"items": [
"In my opinion",
"I think"
]
},
{
"label": "Concluding",
"items": [
"All in all",
"To sum up"
]
}
],
"grammar": "future tenses (will, going to, present continuous) + zero and first conditionals",
"topics": [
"abolishing grades",
"allowing mobiles in lessons",
"study-from-home days",
"homeschooling",
"a four-day school week",
"no homework at weekends"
],
"check": [
"four clear paragraphs",
"arguments for and against",
"future forms and conditionals",
"linkers of contrast with correct commas"
]
},
{
"unit": 6,
"l": "6.9",
"page": "SB p. 83",
"genre": "An informal email: giving news",
"style": "informal",
"plan": [
"1 opening + why you're writing",
"2 the news: what happened, when",
"3 how you feel and what will happen next",
"4 closing"
],
"linkers": [
{
"label": "Opening",
"items": [
"How are you?",
"It was great to hear from you.",
"Sorry I haven't written for so long, but …"
]
},
{
"label": "Closing",
"items": [
"Well, that's all for now.",
"Write back soon.",
"Hope to hear from you soon!",
"All the best / Take care"
]
}
],
"grammar": "present perfect (just, already, yet, ever, never) + past simple",
"topics": [
"you've got a new pet",
"your family is hosting an exchange student",
"you've passed an important exam",
"you've joined a new club or team",
"you've moved house",
"something funny happened at a family celebration"
],
"check": [
"the news and how you feel about it",
"informal style",
"correct tenses (present perfect vs past simple)",
"phrases for starting and finishing an email"
]
},
{
"unit": 7,
"l": "7.9",
"page": "SB p. 95",
"genre": "A report making a recommendation",
"style": "formal",
"plan": [
"1 Introduction: the aim",
"2 what it is like",
"3 why it is useful",
"4 Conclusion: recommendation (each paragraph with a heading)"
],
"linkers": [
{
"label": "Introduction",
"items": [
"The aim of this report is to …"
]
},
{
"label": "Description",
"items": [
"The show / website I would like to recommend is …"
]
},
{
"label": "Reasons",
"items": [
"One of the best things about it is …",
"It is useful because …"
]
},
{
"label": "Conclusion",
"items": [
"Overall, I would recommend …",
"I strongly recommend it to …"
]
}
],
"grammar": "present simple passive (is made, are used) + second conditional",
"topics": [
"a TV show you learned something from",
"a useful website for students",
"an app for learning English",
"a science YouTube channel",
"a podcast for teenagers",
"a useful invention for your classroom"
],
"check": [
"four clear paragraphs",
"a heading for each paragraph",
"the aim in the introduction",
"a recommendation in the conclusion",
"formal style"
]
},
{
"unit": 8,
"l": "8.9",
"page": "SB p. 109",
"genre": "An application email for a summer job",
"style": "formal",
"plan": [
"1 Dear Sir or Madam + which job, where you saw it",
"2 your experience",
"3 your personal qualities and interests",
"4 when you're available + closing"
],
"linkers": [
{
"label": "Formal",
"items": [
"I am writing to apply for …",
"I have experience in …",
"I am confident that I will be able to …",
"I am available for an interview …",
"I look forward to hearing from you.",
"Yours faithfully"
]
}
],
"grammar": "past perfect / past simple for experience ; formal vocabulary (no contractions)",
"topics": [
"activity leader at a summer camp",
"lifeguard at a swimming pool",
"shop assistant in a bookshop",
"café staff at a festival",
"dog walker for a family",
"tour guide for young tourists"
],
"check": [
"experience, qualities and interests",
"formal style, no short forms (I'm → I am)",
"email layout (greeting, paragraphs, closing)",
"appropriate vocabulary"
]
}
]

// Szorgalmi-bank: unitonként és készségenként kész otthoni feladatok (a tanár választ belőlük)
export const EXTRA_BANK = [
{
"unit": 1,
"skill": "vocabulary",
"title": "Travel word map",
"task": "Make a mind map with at least 30 travel and transport words and collocations from Unit 1 (e.g. catch a ferry, miss a connection). For 10 of them, write your own example sentence about a real trip.",
"hand": "photo of the mind map",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 1,
"skill": "vocabulary",
"title": "My Quizlet set",
"task": "Create a Quizlet set of 25 Unit 1 words and phrases you find hard: English, a short English definition (not Hungarian) and an example sentence for each.",
"hand": "Quizlet link",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 1,
"skill": "vocabulary",
"title": "Transport riddles",
"task": "Write 10 riddles about transport or tourist attractions using only English definitions, without the key word. Test them on someone at home and note which were hardest.",
"hand": "riddles + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 1,
"skill": "grammar",
"title": "My worst journey",
"task": "Write a 120–150-word story about a journey that went wrong. Use at least 8 irregular past simple verbs and 3 time expressions (as soon as, later that day, in the end). Underline the verbs.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "grammar",
"title": "Interview a grandparent",
"task": "Write 10 past simple questions (subject and object questions) for an older relative about a holiday when they were young. Interview them and write a 100-word report in English.",
"hand": "questions + report",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "grammar",
"title": "Who did it? quiz",
"task": "Make a 12-question quiz about explorers and travellers with subject and object questions (Who reached…? What did … discover?). Add answers and the sources you used.",
"hand": "quiz + sources",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "reading",
"title": "A city guide",
"task": "Read an English travel article (at least 500 words) about a city you would like to visit. Write a 100-word summary and explain in 3–4 sentences whether the article made you want to go and why.",
"hand": "link + summary",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "reading",
"title": "Graded reader",
"task": "Read the first two chapters of a B1 graded reader about a journey or adventure. Write a 120-word summary and predict what will happen next.",
"hand": "title + summary",
"type": "pragmatic",
"size": "L",
"gain": 1
},
{
"unit": 1,
"skill": "reading",
"title": "Brochure language",
"task": "Compare two English tourist websites about Hungarian sights. List 8 persuasive adjectives or phrases they use and explain which website is more convincing and why (80 words).",
"hand": "links + list + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "listening",
"title": "Travel vlog",
"task": "Watch a 6–10-minute English travel vlog. Note where the vlogger went, what they did and what they criticised. Then write 80 words: would you follow their route? Why or why not?",
"hand": "link + notes + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "listening",
"title": "Travel podcast",
"task": "Listen to an English travel podcast episode or segment (at least 8 minutes). Write down 5 main points and 5 new expressions with their meaning.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "listening",
"title": "Song detective",
"task": "Choose an English song about travelling. Write down all the past simple verbs you hear and explain the story of the song in 60 words.",
"hand": "song title + text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 1,
"skill": "speaking",
"title": "My best day out",
"task": "Record a 2-minute talk about your best day out: where, how you travelled, what happened and what you would do differently. Speak from notes, don't read.",
"hand": "audio file",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "speaking",
"title": "Tour guide",
"task": "Record a 2–3-minute guided tour of your town or a place you know, as if for foreign tourists. Include history, tips and recommendations (voice only is fine).",
"hand": "audio or video",
"type": "fun",
"size": "L",
"gain": 1
},
{
"unit": 1,
"skill": "speaking",
"title": "Weekend news",
"task": "Record 90 seconds answering: What did you do last weekend? What was the best and worst part? What did you learn? No reading.",
"hand": "audio file",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 1,
"skill": "writing",
"title": "Attraction review",
"task": "Write a 120–150-word online review of an attraction you visited: general description, positive and negative points and a recommendation. Use at least 8 different adjectives.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "writing",
"title": "Postcard from 1925",
"task": "You are travelling across Europe in 1925. Write a 120-word letter home describing the journey, the people you met and something that went wrong.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 1,
"skill": "writing",
"title": "Travel blog post",
"task": "Write a 120–150-word blog post: \"The most overrated tourist attraction I know\". Give reasons and suggest a better alternative.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "vocabulary",
"title": "Chore chart",
"task": "Make a family chore chart in English with at least 15 housework phrases, and write 5 sentences comparing who does what in your home.",
"hand": "photo + sentences",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 2,
"skill": "vocabulary",
"title": "Phrasal verb comic",
"task": "Draw a 6–8-picture comic about neighbours. Use at least six phrasal verbs from Unit 2 correctly in the speech bubbles.",
"hand": "photo",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "vocabulary",
"title": "Feelings scale",
"task": "Put 12 feelings adjectives from Unit 2 on a scale from mildly to extremely negative or positive (annoyed → furious). Write a situation for each.",
"hand": "photo or text",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 2,
"skill": "grammar",
"title": "What were they doing?",
"task": "Find or take a photo of a busy place (no faces needed). Write a 120-word description of what people were doing, and one surprising thing that happened, using past continuous and past simple.",
"hand": "photo + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "grammar",
"title": "Interrupted story",
"task": "Write a 120–150-word story where an action is interrupted. Use the past simple, the past continuous, while and when at least three times each.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "grammar",
"title": "Alibi",
"task": "The police ask: What were you doing last Saturday at 10 am, 3 pm and 9 pm? Write a detailed 100-word alibi, then one sentence that shows a hole in it.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 2,
"skill": "reading",
"title": "Homes around the world",
"task": "Read an English article about an unusual home or way of living. Write a 100-word summary and a 60-word opinion: Could you live there?",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "reading",
"title": "Property adverts",
"task": "Read three English property adverts. Compare them in 100 words (price, size, location) and choose one, giving reasons.",
"hand": "links + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "reading",
"title": "Community news",
"task": "Read an English news story about neighbours or a local community project. Answer who, what, where, why, and write how a similar project could work in your town (60 words).",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "listening",
"title": "House tour video",
"task": "Watch an English house tour video (at least 5 minutes). Write down 10 rooms, objects or features, then describe in 60 words what you would change and why.",
"hand": "link + notes + text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 2,
"skill": "listening",
"title": "Podcast on communities",
"task": "Listen to an English podcast or radio piece about neighbours or community life (at least 8 minutes). Write 5 main points and your opinion in 60 words.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "listening",
"title": "Sitcom scene",
"task": "Watch a scene from an English sitcom set at home. Write down 5 requests, complaints or apologies and say how polite each one is.",
"hand": "scene title + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 2,
"skill": "speaking",
"title": "My room tour",
"task": "Record a 90-second tour of your room: what's in it, what you were doing there yesterday evening and what you would like to change.",
"hand": "audio file",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 2,
"skill": "speaking",
"title": "Polite requests",
"task": "Record a role play where you play both people: you ask a neighbour three favours of increasing difficulty, using different polite forms; the neighbour refuses one politely.",
"hand": "audio file",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "speaking",
"title": "Housework debate",
"task": "Record 2 minutes: Should teenagers be paid for doing housework? Give arguments for and against and your opinion.",
"hand": "audio file",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "writing",
"title": "Forum post",
"task": "Write a 120–150-word forum post about something unusual that happened in your street. Use past simple, past continuous and at least four sequencing expressions.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "writing",
"title": "Complaint to a neighbour",
"task": "Write a polite but firm 100–120-word message to a noisy neighbour: describe the problem, its effect on you and suggest a solution.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 2,
"skill": "writing",
"title": "Dream home",
"task": "Describe your dream home in 120–150 words: location, rooms, who lives there and how the housework is shared.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "vocabulary",
"title": "Healthy menu",
"task": "Design a one-day menu for a teenage athlete with at least 20 food words, and explain your choices in 5 sentences.",
"hand": "photo + text",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 3,
"skill": "vocabulary",
"title": "Sports alphabet",
"task": "Write a sport or fitness word for at least 20 letters of the alphabet and an English definition for 10 of them.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 3,
"skill": "vocabulary",
"title": "Quizlet: healthy life",
"task": "Make a Quizlet set of 25 Unit 3 words with pictures and English definitions.",
"hand": "Quizlet link",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 3,
"skill": "grammar",
"title": "Fridge check",
"task": "Check your kitchen and write a 100-word report with quantifiers (a lot of, much, many, a few, a little, too much, not enough) and say what you should change.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 3,
"skill": "grammar",
"title": "Rules of my sport",
"task": "Explain the rules of a sport or game in 120 words with have to, don't have to, must, mustn't and can't.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "grammar",
"title": "School rules: fair or not?",
"task": "Write 8 real school rules with modals of obligation, then argue in 80 words which two are unfair and why.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "reading",
"title": "Food labels",
"task": "Compare the English labels of three food products (sugar, fat, salt, additives). Write a 100-word recommendation: which one is healthiest and why?",
"hand": "photos + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "reading",
"title": "Habits article",
"task": "Read an English article about healthy habits or sleep for teenagers. Summarise it in 100 words and say which tip is the most realistic for you.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "reading",
"title": "Recipe in English",
"task": "Follow an English recipe for a healthy dish and cook it (with help if needed). Write a 100-word review of the recipe: clear or confusing? What would you change?",
"hand": "photo + text",
"type": "fun",
"size": "L",
"gain": 1
},
{
"unit": 3,
"skill": "listening",
"title": "Workout video",
"task": "Do a 10–15-minute English workout. Write down 10 instructions the trainer used and 3 phrases of encouragement.",
"hand": "link + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 3,
"skill": "listening",
"title": "Sports commentary",
"task": "Watch 5–10 minutes of English sports commentary. Write 8 sports expressions and summarise what happened in 60 words.",
"hand": "link + notes + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "listening",
"title": "TED-Ed health video",
"task": "Watch a TED-Ed video about the body or health. Write the main idea, 4 facts and one question you would ask the speaker.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "speaking",
"title": "Advice message",
"task": "A friend wants to get fit but hates sport. Record a 90-second message with at least 4 pieces of advice using different structures (should, why don't you, if I were you).",
"hand": "audio file",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 3,
"skill": "speaking",
"title": "My healthy week",
"task": "Record 2 minutes: How healthy is your lifestyle? Talk about food, sleep, sport and screen time, and one thing you want to change.",
"hand": "audio file",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "speaking",
"title": "Cooking show",
"task": "Record a 2–3-minute cooking show in English while you prepare a snack: ingredients, steps and tips (voice or hands only is fine).",
"hand": "audio or video",
"type": "fun",
"size": "L",
"gain": 1
},
{
"unit": 3,
"skill": "writing",
"title": "Opinion blog",
"task": "Write a 120–150-word opinion blog: Should junk food be banned in schools? State your opinion, give two arguments with examples and conclude.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "writing",
"title": "Habit tracker",
"task": "Keep an English habit tracker for 7 days (sleep, water, sport, screen time) and write a 120-word reflection on what you learned.",
"hand": "photo + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 3,
"skill": "writing",
"title": "Problem page",
"task": "Write a letter to a problem page about a health or fitness problem (invented) and the reply with advice, 70–80 words each.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "vocabulary",
"title": "Weather map",
"task": "Draw a weather map of Europe for tomorrow, label it with 12 weather words and write a 60-word forecast.",
"hand": "photo + text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 4,
"skill": "vocabulary",
"title": "Disaster word bank",
"task": "Make a word bank of 20 words about natural disasters and protection with English definitions and example sentences.",
"hand": "text",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 4,
"skill": "vocabulary",
"title": "Nature captions",
"task": "Take 6 photos of nature or the weather (no people needed) and write a caption of 2 sentences for each, using Unit 4 vocabulary.",
"hand": "photos + captions",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 4,
"skill": "grammar",
"title": "Compare two cities",
"task": "Compare your town with a big city in 120 words using comparatives, superlatives, as…as and not as…as.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "grammar",
"title": "Record breakers",
"task": "Find 10 world records about nature and write them as superlative sentences with a source for each.",
"hand": "text + sources",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "grammar",
"title": "Too or enough?",
"task": "Write a 100-word letter to your mayor about your town using too, too much/many and (not) enough at least 6 times, with suggestions.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "reading",
"title": "Extreme weather news",
"task": "Read an English news article about extreme weather. Write a 100-word summary and explain how people could have been better prepared.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "reading",
"title": "Survival tips",
"task": "Compare two English pages with safety tips for an earthquake, flood or storm. Make a list of the 8 most useful tips and say which page is clearer and why.",
"hand": "links + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "reading",
"title": "Strange nature facts",
"task": "Read an English article about an unusual natural phenomenon. Make a 6-question quiz with answers and a 60-word summary.",
"hand": "link + quiz",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "listening",
"title": "Weather forecast",
"task": "Watch two English weather forecasts (e.g. UK and US). Compare them: words they use, style, length (80 words).",
"hand": "links + text",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 4,
"skill": "listening",
"title": "Nature documentary",
"task": "Watch 10 minutes of an English nature documentary. Note 8 facts and 4 comparatives or superlatives you hear.",
"hand": "link + notes",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "listening",
"title": "Good news, bad news",
"task": "Watch an English news report with good and bad news. Retell both in your own words (100 words).",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "speaking",
"title": "Weather presenter",
"task": "Record a 90-second weather forecast for Hungary in English, with advice for people.",
"hand": "audio or video",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "speaking",
"title": "Problems and solutions",
"task": "Record 2 minutes: What is the biggest environmental problem in your area? What should local people and the government do?",
"hand": "audio file",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "speaking",
"title": "Reacting to news",
"task": "Record yourself reading 5 invented headlines and reacting to each one naturally with a follow-up question.",
"hand": "audio file",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 4,
"skill": "writing",
"title": "Reply to a post",
"task": "Someone wrote online: \"I'm moving to Hungary in winter. What can I do when it's cold and dark?\" Write a 120–150-word reply with advice, opinions and experience. Use pronouns to avoid repetition.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "writing",
"title": "Safety leaflet",
"task": "Write a 120-word leaflet in English: What to do before, during and after a storm. Use imperatives and headings.",
"hand": "photo or text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 4,
"skill": "writing",
"title": "Climate diary 2050",
"task": "Write a 120–150-word diary entry from the year 2050 about the weather, nature and how life has changed.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "vocabulary",
"title": "Dream timetable",
"task": "Design your dream school timetable with at least 12 subjects and activities and justify three choices in 60 words.",
"hand": "photo + text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 5,
"skill": "vocabulary",
"title": "Learning words",
"task": "Make a list of 20 words and phrases about school and learning with English definitions and example sentences about your own studies.",
"hand": "text",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 5,
"skill": "vocabulary",
"title": "Picture quiz",
"task": "Make a 12-question picture quiz about school and learning vocabulary in a quiz app for your classmates.",
"hand": "link",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "grammar",
"title": "Future plans",
"task": "Write 120 words about your plans for next summer and your predictions for next school year using will, going to, the present continuous and might.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "grammar",
"title": "If… chain",
"task": "Write a chain of 10 conditional sentences (zero and first) that tells a funny story from one small decision.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 5,
"skill": "grammar",
"title": "Schools in 2040",
"task": "Write 10 predictions about schools in 2040 and explain in 60 words which one you hope will come true.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "reading",
"title": "Schools around the world",
"task": "Read an English article about schools in another country. Write a 120-word comparison with your school and your opinion.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "reading",
"title": "Study tips test",
"task": "Read an English article with study tips, try three of them for a week and write a 120-word report on the results.",
"hand": "link + text",
"type": "pragmatic",
"size": "L",
"gain": 1
},
{
"unit": 5,
"skill": "reading",
"title": "Famous dropouts",
"task": "Read about a famous person who left school early. Write a 100-word profile and argue: Is school necessary for success? (60 words)",
"hand": "link + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "listening",
"title": "School vlog",
"task": "Watch an English \"day in my life at school\" vlog from another country. Write 6 differences and say which system you prefer and why.",
"hand": "link + notes",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "listening",
"title": "Learning languages talk",
"task": "Watch a TED or TEDx talk about learning languages (or part of it, 10 minutes). Write the main idea, 3 tips and your opinion.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "listening",
"title": "Song about school",
"task": "Find an English song about school or growing up. Write down the future and conditional forms and explain the message in 60 words.",
"hand": "song + text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 5,
"skill": "speaking",
"title": "My learning style",
"task": "Record 2 minutes: How do you learn best? Give examples and compare with how your friends learn.",
"hand": "audio file",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 5,
"skill": "speaking",
"title": "Club advert",
"task": "Record a 60-second radio advert for a new after-school club: what, when, why join, how to sign up.",
"hand": "audio file",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "speaking",
"title": "For and against",
"task": "Record 2 minutes: Should homework be banned? Arguments for, against and your opinion with linkers of contrast.",
"hand": "audio file",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "writing",
"title": "For and against blog",
"task": "Write a 120–150-word 'for and against' blog post: study-from-home days. Use although, however, on the one hand, on the other hand.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "writing",
"title": "Letter to my future self",
"task": "Write a 120–150-word letter to yourself at the end of 12th grade: predictions, plans and advice.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 5,
"skill": "writing",
"title": "School of the future",
"task": "Write a 120–150-word proposal for a school of the future: building, subjects, timetable, rules. Use future forms and conditionals.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "vocabulary",
"title": "Life events timeline",
"task": "Make a life timeline (real or invented) with at least 15 Unit 6 phrases and the age for each event.",
"hand": "photo",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "vocabulary",
"title": "Family tree",
"task": "Draw a family tree (real or invented) with relationship words and write 6 sentences about family connections (my mum's cousin is…).",
"hand": "photo + sentences",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "vocabulary",
"title": "Quizlet: life experiences",
"task": "Make a Quizlet set of 25 Unit 6 words and phrases with English definitions and examples.",
"hand": "Quizlet link",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "grammar",
"title": "Bucket list",
"task": "Write a bucket list of 12 things with already, yet, never and ever, and explain the top three in 60 words.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "grammar",
"title": "Have you ever? survey",
"task": "Ask three people 8 Have you ever…? questions with a follow-up question in the past simple. Write a 100-word report of the results.",
"hand": "survey + report",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "grammar",
"title": "My year so far",
"task": "Write 120 words about this school year so far, contrasting the present perfect (so far, already, yet) and the past simple (in September, last month).",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "reading",
"title": "Customs around the world",
"task": "Read about a custom in another country. Write a 100-word summary and compare it with Hungarian customs.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "reading",
"title": "Teen achievements",
"task": "Read an English article about a teenager who has achieved something special. Write a 120-word summary and what you can learn from them.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "reading",
"title": "Old photos, old stories",
"task": "Choose an old family photo, ask a relative about it and read about that time or place online. Write a 120-word story about the photo.",
"hand": "photo + text",
"type": "fun",
"size": "L",
"gain": 1
},
{
"unit": 6,
"skill": "listening",
"title": "Generations video",
"task": "Watch an English video where young and old people talk about life. Write 4 things they agree on, 2 they disagree on and your opinion.",
"hand": "link + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "listening",
"title": "Growing up podcast",
"task": "Listen to an English podcast about becoming an adult (at least 10 minutes). Write 5 main points and your opinion in 60 words.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "listening",
"title": "Speeches",
"task": "Watch a short English speech for a wedding, birthday or graduation. Write 4 present perfect sentences and describe the tone in 40 words.",
"hand": "link + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "speaking",
"title": "Describe a photo",
"task": "Record a 90-second description of an old family photo: who, where, when, what they are wearing and how they feel.",
"hand": "audio file",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "speaking",
"title": "Interview a relative",
"task": "Interview an older relative about a big life event and record a 2-minute summary in English.",
"hand": "audio file",
"type": "fun",
"size": "L",
"gain": 1
},
{
"unit": 6,
"skill": "speaking",
"title": "Things I've never done",
"task": "Record 90 seconds about three things you have never done, why, and which you will try first.",
"hand": "audio file",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 6,
"skill": "writing",
"title": "News email",
"task": "Write a 120–150-word informal email giving news to a friend. Use the present perfect and past simple correctly and phrases for opening and closing.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "writing",
"title": "Guide for a visitor",
"task": "Write a 120–150-word guide for an exchange student: customs and manners in Hungary and mistakes to avoid.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 6,
"skill": "writing",
"title": "Time capsule letter",
"task": "Write a 120–150-word letter for a time capsule to be opened in 10 years: what you have done, what you hope will have changed.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "vocabulary",
"title": "Space glossary",
"task": "Make an illustrated glossary of 20 space and science words with English definitions.",
"hand": "photo",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "vocabulary",
"title": "Invention cards",
"task": "Make 10 cards: invention + 3 adjectives (portable, reliable…) + one sentence about its impact.",
"hand": "photo",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "vocabulary",
"title": "Teamwork poster",
"task": "Make a poster with 12 teamwork words and phrases and a practical tip for each.",
"hand": "photo",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "grammar",
"title": "If I lived on Mars",
"task": "Write 120 words about life on Mars using at least 8 second conditional sentences.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "grammar",
"title": "Made in…",
"task": "Check 10 objects at home and write passive sentences about where, when and by whom they were made or invented.",
"hand": "text",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "grammar",
"title": "Inventions quiz",
"task": "Make a 12-question quiz in the present and past passive (Who was the telephone invented by?) with answers and sources.",
"hand": "quiz + sources",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "reading",
"title": "Space news",
"task": "Read an English news article about space. Write a 100-word summary and one question you still have, then try to find the answer.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "reading",
"title": "Inventor biography",
"task": "Read a biography of an inventor and write a 120-word profile: life, invention, impact, one surprising fact.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "reading",
"title": "Science fiction",
"task": "Read the first chapter of an English science fiction story or B1 graded reader. Write a 100-word summary and your prediction.",
"hand": "title + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "listening",
"title": "Astronaut life",
"task": "Watch an English video about daily life on the space station. Write 8 differences from life on Earth.",
"hand": "link + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "listening",
"title": "How it works",
"task": "Watch an English \"how it works\" video about a technology. Write the process in 8 steps using the passive.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "listening",
"title": "Space podcast",
"task": "Listen to an English podcast episode about space (10 minutes). Write 5 main points and 3 passive sentences.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "speaking",
"title": "Invention pitch",
"task": "Record a 2-minute pitch for your own invention: problem, solution, how it works, why people should buy it.",
"hand": "audio or video",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "speaking",
"title": "How to use it",
"task": "Record 90 seconds explaining how a device works, using sequencing words and the passive.",
"hand": "audio file",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "speaking",
"title": "What would you do?",
"task": "Record 2 minutes: What would you do if you were offered a one-way ticket to Mars?",
"hand": "audio file",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 7,
"skill": "writing",
"title": "Report: an app",
"task": "Write a 120–150-word report recommending an app or website for learning English, with headings and a clear recommendation.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "writing",
"title": "Message from space",
"task": "Write a 120-word message from an astronaut to Earth after their first month in space.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 7,
"skill": "writing",
"title": "Instructions leaflet",
"task": "Write a 120-word instruction leaflet for an invented machine, with a labelled drawing.",
"hand": "photo + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "vocabulary",
"title": "Jobs A–Z",
"task": "Write a job for at least 20 letters of the alphabet and two qualities each job needs.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "vocabulary",
"title": "Strengths poster",
"task": "Make a poster about your strengths with 12 adjectives from Unit 8 and an example from your life for each.",
"hand": "photo",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "vocabulary",
"title": "Phrasal verb story",
"task": "Write a 120-word story with at least seven phrasal verbs from Unit 8 (put off, run out of, get on with…).",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "grammar",
"title": "Before and after",
"task": "Write a 120-word story about a day when everything went wrong, using the past perfect at least 6 times.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "grammar",
"title": "Reported interview",
"task": "Ask a family member 8 questions about their first job and write their answers in reported speech (100 words).",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "grammar",
"title": "Gossip chain",
"task": "Write an 8-line dialogue, then report it in reported speech with different reporting verbs (said, told, asked, explained).",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "reading",
"title": "Real job adverts",
"task": "Read three English summer job adverts. Compare them in 100 words and say which one you would apply for and why.",
"hand": "links + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "reading",
"title": "Teen entrepreneurs",
"task": "Read about a teenager who started a business. Write a 120-word summary and 3 lessons you learned.",
"hand": "link + text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "reading",
"title": "Strange jobs",
"task": "Read about three unusual jobs, rank them and justify your ranking in 100 words.",
"hand": "links + text",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "listening",
"title": "Job interview tips",
"task": "Watch an English video about job interviews. Write 6 do's and don'ts and one tip you disagree with.",
"hand": "link + notes",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "listening",
"title": "Day in the life",
"task": "Watch an English \"day in the life of a…\" job video. Write 8 tasks and whether you would like the job (60 words).",
"hand": "link + notes",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "listening",
"title": "Money podcast",
"task": "Listen to an English podcast about teenagers and money (10 minutes). Write 5 main points and your opinion.",
"hand": "link + notes",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "speaking",
"title": "Mock interview",
"task": "Record your answers to 5 job interview questions in a formal style (strengths, weaknesses, experience, why this job, questions for them).",
"hand": "audio file",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "speaking",
"title": "Compare two jobs",
"task": "Find two photos of people at work. Record 2 minutes comparing them and saying which job you'd prefer and why.",
"hand": "photos + audio",
"type": "pragmatic",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "speaking",
"title": "Dream job vlog",
"task": "Record a 2-minute vlog about your dream job and the steps to get there.",
"hand": "audio or video",
"type": "fun",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "writing",
"title": "Application email",
"task": "Write a 120–150-word application email for a summer job of your choice. Use formal language and appropriate vocabulary.",
"hand": "text",
"type": "pragmatic",
"size": "M",
"gain": 1
},
{
"unit": 8,
"skill": "writing",
"title": "Job advert",
"task": "Write a 100–120-word job advert for an unusual summer job: duties, qualities, pay, how to apply.",
"hand": "text",
"type": "fun",
"size": "S",
"gain": 0.5
},
{
"unit": 8,
"skill": "writing",
"title": "Story: the lost wallet",
"task": "Write a 120–150-word story: someone found a wallet that had been lost for years. Use the past perfect and reported speech.",
"hand": "text",
"type": "fun",
"size": "M",
"gain": 1
}
]

// Writing Challenge: szintek, értékelési szempontok, pipálható listák, társértékelés, twist kártyák
export const WRITING_RUBRIC = {
"levels": [
{
"name": "Bronze",
"text": "50–70 words · 3 must-use words · 2 linkers · 12 minutes",
"hu": "alapszint, gyengébbeknek vagy első alkalommal"
},
{
"name": "Silver",
"text": "80–100 words · 4 must-use words · 3 linkers · 15 minutes",
"hu": "az alapértelmezett"
},
{
"name": "Gold",
"text": "100–120 words · 5 must-use words · 3 linkers · 1 twist card · 20 minutes",
"hu": "a vállalkozóknak"
}
],
"rubric": [
{
"name": "Task",
"text": "0 – the task is missing or off topic | 1 – the main points are there, some are short | 2 – all points from the plan are there and developed",
"hu": "tartalom: a feladat minden pontja megvan-e"
},
{
"name": "Organisation",
"text": "0 – no paragraphs | 1 – paragraphs, but the order is not clear | 2 – follows the paragraph plan, linkers join the ideas",
"hu": "szerkezet: bekezdésterv, kötőszavak"
},
{
"name": "Language",
"text": "0 – very simple words only | 1 – some words from the unit | 2 – all must-use words used correctly + the unit's grammar",
"hu": "szókincs és a unit nyelvtana"
},
{
"name": "Accuracy",
"text": "0 – many mistakes, hard to understand | 1 – some mistakes, but easy to understand | 2 – very few mistakes in grammar, spelling and punctuation",
"hu": "pontosság"
},
{
"name": "Style",
"text": "0 – wrong style (e.g. 'Hi!' in a formal email) | 1 – mostly the right style | 2 – the right style all the way through",
"hu": "stílus: formális / informális"
}
],
"challenge": [
{
"name": "Must-use words",
"text": "Tick each word you used correctly.",
"hu": "a játékkártya szavai, pipálható"
},
{
"name": "Linkers",
"text": "Tick each linker you used correctly.",
"hu": "a játékkártya kötőszavai"
},
{
"name": "Twist",
"text": "Did you complete the twist card?",
"hu": "csak Gold szinten"
}
],
"peer": [
{
"name": "Two stars and a wish",
"text": "Star 1: I liked … | Star 2: A great word or sentence was … | Wish: Next time you could …",
"hu": "páros értékeléshez, a rubrika után"
}
],
"twists": [
"Write it from the point of view of an animal or an object.",
"Include a surprise at the end.",
"Ask the reader a question somewhere in your text.",
"Use a number in every paragraph.",
"Include a sentence with exactly seven words.",
"Mention a famous person or a character from a film.",
"Use a colour in every paragraph.",
"Include something that happened in the year 2050.",
"Start every paragraph with a different letter of your name.",
"Use one word from the previous unit's wordlist.",
"Include a piece of advice for the teacher.",
"Your text must include the weather."
]
}
