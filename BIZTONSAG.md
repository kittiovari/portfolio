# Védett területek – működés és üzemeltetés

## Hogyan működik

- A területi oldalak (Nyelvoktatás csoportonként: NYEK9B, NYEK9D; Antalfai művészetterápia; UX/UI design) tartalma **nincs benne a letölthető kódban**.
- A védett szövegek és képek a `protected/` mappában vannak, **AES-256-GCM-mel titkosítva**. A repóba csak ez kerül. Kulcs nélkül olvashatatlan, és ha valaki módosítja, a szerver elutasítja.
- A jelszót a szerver ellenőrzi (`netlify/functions/unlock.mjs`). A jelszavak csak **scrypt-hash**ként léteznek, a Netlify környezeti változóiban.
- Helyes jelszó után a böngésző egy aláírt, 7 napig érvényes sütit kap: `HttpOnly`, `Secure`, `SameSite=Strict`, és csak az `/api` útvonalra szól. A tartalmat (`/api/content/:terület`) és a képeket (`/api/asset/:terület/:fájl`) a szerver csak ezzel a sütivel adja ki.
- Próbálkozáskorlát: 5 rossz jelszó után 15 perc tiltás (IP-címenként és területenként). Az IP-cím csak sózott hash-ként tárolódik, Netlify Blobsban.

## Titkok (soha ne kerüljenek a repóba)

| Változó | Mire való |
|---|---|
| `SESSION_SECRET` | a sütik aláírása |
| `CONTENT_KEY` | a `protected/` fájlok titkosítása (32 bájt, base64) |
| `PASS_HASH_LANGUAGE_9B` | Nyelvoktatás – NYEK9B csoport jelszó-hash |
| `PASS_HASH_LANGUAGE_9D` | Nyelvoktatás – NYEK9D csoport jelszó-hash |
| `PASS_HASH_ARTTHERAPY` | Antalfai művészetterápia jelszó-hash |
| `PASS_HASH_UX` | UX/UI design jelszó-hash |

- Helyben a `.env` fájlban vannak (gitignore-olt).
- Élesben: Netlify → Site configuration → Environment variables, **ugyanezekkel az értékekkel**. A „Secret” jelölőt kapcsold be.
- Ha bármelyik hiányzik, a terület zárva marad (biztonságos alapállapot).

## Teendők

**Tartalom szerkesztése**

1. A nyers forrás a `content-src/<terület>/content.json` fájlban és az `assets/` mappában van. Ez gitignore-olt, **csak a te gépeden létezik**, ezért legyen róla biztonsági mentésed.
2. Szerkesztés után futtasd: `npm run seal`. Ez újratitkosítja a fájlokat a `protected/` mappába.
3. Commit + push.

**Jelszócsere**

- `npm run jelszo -- language-9b` (vagy `language-9d` / `arttherapy` / `ux`): rejtetten bekéri az új jelszót, és a hash-t beírja a `.env`-be.
- Ugyanezt az értéket másold be a Netlify-on is, majd indíts egy új deployt.
- Legalább 6 karakter. Gépelés közben csak pöttyök látszanak, és a szkript kétszer kéri be a jelszót.
- Jól megjegyezhető és erős, ha több szót kötsz össze. A próbálkozáskorlát miatt egy rövidebb jelszót sem lehet gyorsan kitalálni.

**Minden látogató kiléptetése**

- Cseréld le a `SESSION_SECRET`-et (helyben és a Netlify-on). Az összes korábbi süti érvénytelen lesz.

**A `CONTENT_KEY` cseréje**

- Új kulcs a `.env`-be, utána `npm run seal`, majd a Netlify-on is frissíteni kell.

## Fontos tudnivalók

- **Ami már egyszer nyilvános volt, az nyilvános marad.** A régi UX-szövegek és ügyfélképek a git-történetben és a Netlify régi deployjaiban továbbra is elérhetők. Javaslat: a régi deployok törlése, vagy a repó privátra állítása.
- **A `/cv` oldal és a CV-PDF szándékosan nyilvános.** Ezek is felsorolnak projektneveket.
- **Diákadatok csak a 2–3. fázisban, Supabase-szel kerülhetnek ide**: egyéni hozzáféréssel, álnevekkel és az iskola jóváhagyásával. A `protected/` mappába ne tegyél személyes adatot.

## Netlify ingyenes keret (300 kredit/hó, kemény korlát)

Ha a keret elfogy, a Netlify a hónap végéig **leállítja az oldalt**, ezért ezekre figyelünk:

| Tétel | Ár | Tipikus havi fogyasztás |
|---|---|---|
| Éles deploy (push a `master`-re) | 15 kredit / db | **ez a fő tétel**: legfeljebb kb. 15 deploy egy hónapban |
| Sávszélesség | 20 kredit / GB | 0,4–0,9 GB → 8–18 kredit |
| Kérések | 2 kredit / 10 000 | kb. 40 000 → 8 kredit |
| Függvények (jelszó, védett tartalom) | 10 kredit / GB-óra | 1 kredit alatt |
| Előnézeti deployok (PR-ok) | ingyenes | – |

Szabályok:
- **Gyűjtsd össze a változásokat**, és egyszerre élesíts. Helyben (`npm run dev`) a zár és a védett tartalom is működik, így élesítés nélkül is kipróbálható minden.
- **Ami nem érinti az oldalt, az nem buildel.** A `scripts/netlify-ignore.sh` kihagyja a buildet, ha egy push csak leírást, Dependabot-beállítást vagy helyi szkriptet módosít.
- **Dependabot havonta egyszer** nyit összevont PR-t (a biztonsági javítások azonnal jönnek). Az előnézete ingyenes; bevonni a következő tervezett élesítéssel együtt érdemes.
- A Netlify felületén lévő **„Work with an AI agent”** funkció is kreditet fogyaszt, ezért ne használd.
- A fogyasztás itt követhető: Netlify → Team → Usage & billing → Account usage insights → Credits.

## Osztályterem (tanári felület, /classroom; a régi /osztalyterem címek átirányítanak, a Spotify-visszatérés marad /osztalyterem/spotify)
- Külön tanári jelszó: `npm run jelszo -- teacher` → a kiírt `PASS_HASH_TEACHER` értéket a Netlify-on is be kell állítani (Production), majd deploy.
- Az adatok (diáknevek, pontok, jelenlét) osztályonként egy dokumentumban, a Netlify Blobs `classroom` tárolóban, AES-256-GCM-mel titkosítva (CONTENT_KEY). Helyben: `.netlify/classroom-dev/` (gitignore-olt).
- Csak a `kp_teacher` sütivel olvasható/írható (`/api/classroom/:cls`), a diákok csoportjelszava ehhez NEM ad hozzáférést.
- Adattakarékosság: elég keresztnév + vezetéknév-kezdőbetű.

## Osztályoldal és óraterv-források
- `/api/classview/:cls`: a diákok csak olvasható nézete – a szerver szűr: pozitív pontok, csoportok, óraterv, utasítások. Fejlesztendő bejegyzés, jelenlét, „ne kerüljenek egy csoportba” párok NEM kerülnek ki.
- `/api/classfile/:cls[/:id]`: óraterv-fájlok (kép, hang, videó, dokumentum, max. 5,5 MB). Feltöltés/törlés csak tanárként; letöltés az adott osztály jelszavával vagy tanárként. Titkosítva a Blobs `classroom` tárolóban, engedélyezett típuslistával, sandbox CSP-vel kiszolgálva.
- Kredit: a fájlletöltés sávszélesség (20 kredit/GB). A böngésző 7 napig gyorsítótárazza; nagy videókhoz inkább linket érdemes használni.

## Hóráskönyv (/muveszetterapia)
- `/api/hours[/:id]`: a gyűjtemény elemei (hónap, típus, cím, alkotó, idő, jegyzet, link, kép) egy titkosított dokumentumban (Blobs `classroom` tároló, kulcs: `hours-items`; helyben `.netlify/classroom-dev/`).
- `/api/hoursfile[/:id]`: a képek titkosítva (max. 5,5 MB; a böngésző feltöltés előtt 2000 px-re kicsinyíti a nagy fotókat).
- Olvasás: a művészetterápia jelszavával (`kp_arttherapy`) vagy tanárként. Hozzáadás, szerkesztés, törlés: **csak a tanári jelszóval** (`kp_teacher`) – a művészetterápiás jelszó megosztása így nem ad írási jogot.
- Útvonal: `/muveszetterapia/horaskonyv/<ÉÉÉÉ-HH>` (évkör: 2026-09 … 2027-08). A hónapok naptáradatai (jeles napok, csillagjegyek) a kódban vannak: `src/arttherapy/calendarium.js` – forrásokból töltendők fel.
