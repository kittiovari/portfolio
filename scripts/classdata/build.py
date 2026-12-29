# A classroom_data.zip TSV-fájljaiból (24, 25, 26, 29, 30, 31, 32) a szerveroldali adatmodulok: python3 scripts/classdata/build.py <kicsomagolt mappa>
# A tanári dossziék (27) és a sztoribank (28) NEM kerülnek ide (a repó nyilvános): azokat a tanár tölti fel a felületen.
import csv, json, os, re, sys
SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
LIB = os.path.join(ROOT, 'netlify/lib')
def rows(name):
    with open(os.path.join(SRC, name), encoding='utf-8-sig') as f:
        r = list(csv.reader(f, delimiter='\t'))
    head = [h.strip() for h in r[0]]
    bad = [i + 1 for i, x in enumerate(r) if len(x) != len(head)]
    if bad: sys.exit(f'{name}: eltérő oszlopszám a(z) {bad[:5]} sorban')
    return [{h: (v or '').strip() for h, v in zip(head, x)} for x in r[1:] if any(c.strip() for c in x)]
def write(fname, header, consts):
    out = header.rstrip() + '\n'
    for name, val in consts:
        out += f'export const {name} = ' + json.dumps(val, ensure_ascii=False, indent=1) + '\n'
    open(os.path.join(LIB, fname), 'w').write(out)
lessons = lambda s: [x.strip() for x in re.split(r'[,;]', s) if x.strip()]

# ── 26 Unit slides ──
S = []
for r in rows('26_unit_slides.tsv'):
    S.append({'unit': int(r['unit']), 'order': int(r['order']), 'section': r['section'], 'type': r['slide type'], 'title': r['title'],
              'body': [b.strip() for b in r["body (EN, ' / ' = new line)"].split(' / ') if b.strip()], 'hu': r['Hungarian support'],
              'note': r['teacher note (not shown to students)'], 'link': r['link'] or None, 'exam': r['exam badge'].lower() == 'yes', 'lesson': r['lesson']})
# a unit BuJo-feladata (30_bullet_journal.tsv, unit prompt) a unit diasorának végére is bekerül
for r in rows('30_bullet_journal.tsv'):
    if r['section'] != 'unit prompt' or not r['unit'].isdigit(): continue
    u = int(r['unit']); last = max([x['order'] for x in S if x['unit'] == u] or [0])
    S.append({'unit': u, 'order': last + 1, 'section': 'practice', 'type': 'bujo', 'title': r['title / symbol'], 'body': [b.strip() for b in r['content (EN, student-facing)'].split(' / ') if b.strip()],
              'hu': r['Hungarian support'], 'note': r['teacher note'], 'link': None, 'exam': False, 'lesson': r['lesson']})
S.sort(key=lambda x: (x['unit'], x['order']))
write('unitslides.mjs', """// Unit slides (26_unit_slides.tsv) – unitonként; a diák is látja (a 'note' nélkül: az a tanári jegyzet, diáknak soha nem megy ki).
// link: csak hivatkozás (új lapon nyílik) – a linkelt oldalak tartalmát nem másoljuk. GENERÁLT: scripts/classdata/build.py""", [('UNIT_SLIDES', S)])

# ── 24 Idiom of the day ──
old = {}
try:
    t = open(os.path.join(LIB, 'idioms.mjs')).read()
    for m in re.finditer(r'\{"id": "([^"]+)".*?\}(?=,?\n)', t): pass
except FileNotFoundError: t = ''
I = []
for r in rows('24_idiom_of_the_day.tsv'):
    hs = r['Hungarian source']; huSource = None
    if hs:
        url = (re.search(r'https?://\S+', hs) or [None])[0]
        cite = hs.replace(url or '', '').strip()
        huSource = {'name': re.sub(r'\s*\(\d{4}\).*$', '', cite), 'cite': cite, 'url': url}
    x = {'id': r['id'], 'unit': int(r['unit']), 'unitTitle': r['unit title'], 'order': int(r['order']), 'expression': r['expression'], 'level': r['level'],
         'meaning': r['meaning (simple English)'], 'example': r['example'], 'hu': r['Hungarian equivalent'], 'literal': r['literal match'],
         'common': r['on common-idioms list'].lower() == 'yes', 'scene': r['scene description'], 'animation': r['animation idea'],
         'cast': [c.strip() for c in r['cast'].split(',') if c.strip()], 'source': r['source'], 'link': r['more info link'] or None}
    if huSource: x['huSource'] = huSource
    x['img'] = os.path.exists(os.path.join(ROOT, 'public/idioms', r['id'] + '.svg'))
    I.append(x)
write('idioms.mjs', """// Idiom of the day – a kártyabank (24_idiom_of_the_day.tsv). Csak tanári belépéssel érhető el; a diák csak a jóváhagyott kártyát látja.
// img: van-e már megrajzolt, animált kép (public/idioms/<id>.svg)
// link / huSource: csak hivatkozás – a linkelt oldalak szövegét soha nem másoljuk be és nem töltjük le. GENERÁLT: scripts/classdata/build.py""", [('IDIOMS', I)])

# ── 25 Teacher prep run ──
P = [{'l': r['lesson'], 'game': r['game'], 'q': r['prompt'], 'ok': r['correct answer'], 'bad': [d.strip() for d in r['distractors (separated by ||)'].split('||') if d.strip()], 'fb': r['feedback (Hungarian)']}
     for r in rows('25_teacher_prep_run.tsv')]
write('preprun.mjs', """// Tanári gyakorló kör (25_teacher_prep_run.tsv) – CSAK tanári nézet, a Prep lapon leckénként.
// game: aim / ccq / error / icq (feleletválasztós: ok + bad, keverve) · explain (szabad válasz, utána az ok a minta). fb: magyar visszajelzés. GENERÁLT""", [('PREP_RUN', P)])

# ── 29 Self tests ──
Q = {}
for r in rows('29_self_tests_items.tsv'):
    q = Q.setdefault(r['quiz id'], {'id': r['quiz id'], 'title': r['quiz title'], 'unit': int(r['unit']) if r['unit'].isdigit() else None, 'lesson': r['lesson'], 'kind': r['kind'], 'items': [], 'results': []})
    fmt = 'scale' if r['answer format'].startswith('scale') else 'choose'
    opts = [o.strip() for o in r['options'].split('|') if o.strip()]
    if fmt == 'choose':
        opts = [{'k': (re.match(r'^([A-Z])\s*=\s*', o) or [None, str(i)])[1], 't': re.sub(r'^[A-Z]\s*=\s*', '', o)} for i, o in enumerate(opts)]
    q['items'].append({'n': r['item'], 'q': r['statement or question (EN)'], 'hu': r['Hungarian support'], 'fmt': fmt, 'opts': opts, 'key': r['scoring key'], 'rev': r['reverse scored (R = 6 minus answer)'].upper().startswith('R')})
for r in rows('29_self_tests_results.tsv'):
    Q[r['quiz id']]['results'].append({'key': r['result key'], 'band': r['score band'], 'title': r['result title (EN)'], 'text': r['feedback (EN, student-friendly)'], 'hu': r['Hungarian support']})
write('selftests.mjs', """// Önismereti tesztbank (29_self_tests_items + _results). A diák a saját gépén tölti ki; az eredmény CSAK nála marad (localStorage), nem mentjük.
// kind: 'validated' (mini_ipip – Research-based) vagy játékos (For fun – not a scientific test). GENERÁLT""", [('SELF_TESTS', list(Q.values()))])

# ── 30 Bullet journal ──
B = [{'sec': r['section'], 'unit': int(r['unit']) if r['unit'].isdigit() else None, 'lesson': r['lesson'], 'order': int(r['order'] or 0), 'title': r['title / symbol'], 'text': r['content (EN, student-facing)'], 'hu': r['Hungarian support'], 'note': r['teacher note']}
     for r in rows('30_bullet_journal.tsv')]
write('bujo.mjs', """// Angolórás bullet journal (30_bullet_journal.tsv): key, setup, collection, unit prompt, weekly reflection. A 'note' tanári. GENERÁLT""", [('BUJO', B)])

# ── 31 Video tasks ──
def pairs(s, sep=';'):
    out = []
    for p in s.split(sep):
        if not p.strip(): continue
        a, _, b = p.partition(' – ')
        out.append({'w': a.strip(), 'hu': b.strip()})
    return out
def en_len(t):
    # a diák felülete angol: a 'length / what to show' magyar rövidítéseinek angol változata
    t = re.sub(r'kb\.\s*(\d+)\s*perc', r'about \1 min', t).replace('néhány perc', 'a few minutes')
    t = re.sub(r'\s*–\s*(\d+[–-]\d+) perces részlet', r' · show a \1-minute extract', t)
    t = t.replace(' – rövid részlet', ' · show a short extract').replace(' – részlet', ' · show an extract').replace(' – egész', ' · show it all')
    t = t.replace(' – csoportonként egy szereplő részletei', ' · each group watches one character')
    return t.replace('(részlet)', '(extract)').replace('(egész)', '(whole)')
V = [{'id': r['id'], 'unit': int(r['unit']), 'lessons': lessons(r['lesson']), 'title': r['title'], 'by': r['speaker / source'], 'link': r['link'], 'length': en_len(r['length / what to show']), 'level': en_len(r['level']),
      'words': pairs(r['key words (EN – HU)']), 'before': r['before watching'], 'while': r['while watching'], 'after': r['after watching'], 'extra': r['extra task (home)'], 'note': r['teacher note']}
     for r in rows('31_video_tasks.tsv')]
write('videotasks.mjs', """// Videófeladatok (31_video_tasks.tsv): a dossziék külső videóihoz. A link csak link; a 'note' tanári. GENERÁLT""", [('VIDEO_TASKS', V)])

# ── 32 Reading pack ──
R = []
for r in rows('32_reading_pack.tsv'):
    tf = []
    for p in r['true / false / not given (statement → answer)'].split(' | '):
        if '→' not in p: continue
        st, ans = p.rsplit('→', 1)
        tf.append({'s': re.sub(r'^\d+\.\s*', '', st.strip()), 'a': ans.strip().upper()[:2].replace('NO', 'NG').strip()})
    voc = []
    for p in r['vocabulary (word – definition)'].split(' | '):
        a, _, b = p.partition(' – ')
        if b: voc.append({'w': a.strip(), 'd': b.strip()})
    R.append({'id': r['id'], 'base': r['id'].rsplit('-', 1)[0], 'unit': int(r['unit']), 'lessons': lessons(r['lesson']), 'title': r['title'], 'level': r['level'],
              'text': r['text'], 'words': int(r['word count'] or 0), 'tf': tf, 'vocab': voc, 'discuss': [q.strip() for q in r['discussion questions'].split(' | ') if q.strip()],
              'use': r['suggested use'], 'sources': r['fact sources']})
write('readingpack.mjs', """// Olvasmánycsomag (32_reading_pack.tsv): unitonként 2 saját szöveg, B1 és B1–B2 szinten. tf.a: T / F / NG. GENERÁLT""", [('READING_PACK', R)])

from collections import Counter
print('slides (tsv)', dict(sorted(Counter(x['unit'] for x in S if x['type'] != 'bujo').items())), len([x for x in S if x['type'] != 'bujo']), '+ bujo slides', len([x for x in S if x['type'] == 'bujo']))
print('idioms', len(I), 'img', sum(x['img'] for x in I), '· prep run', len(P), '· tests', {q['id']: len(q['items']) for q in Q.values()}, '· bujo', len(B), '· videos', len(V), '· reading', len(R))
print('tf answers', Counter(t['a'] for x in R for t in x['tf']))
