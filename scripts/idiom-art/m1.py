# A módszerbank kártyáinak illusztrációi (public/methods/<id>.svg) – ugyanazzal a kabalával és diák-figurákkal, mint az idióma-képek
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
MOUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/methods/')
def msvg(name,title,bg,body):
    open(MOUT+name+'.svg','w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" role="img" aria-label="{title}">
<clipPath id="c"><rect width="320" height="160" rx="18"/></clipPath><g clip-path="url(#c)"><rect width="320" height="160" fill="{bg}"/>
{body}
</g></svg>
''')
FLOOR=lambda c='#EAD9C4',y=142: f'<rect x="0" y="{y}" width="320" height="{160-y}" fill="{c}"/><path d="M0 {y}H320" stroke="{I}" stroke-width="2.2"/>'
def board(x,y,w,h,inner=''):
    return f'<g stroke="{I}" stroke-width="2.4" stroke-linejoin="round"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#fff"/><path d="M{x+8} {y+h+5}H{x+w-8}" stroke-width="4"/></g>{inner}'
T=lambda x,y,t,sz=14,c=I,anchor='middle': f'<text x="{x}" y="{y}" text-anchor="{anchor}" {FONT} font-size="{sz}" fill="{c}">{t}</text>'
APPLE=lambda x,y,c='#F28B82': f'<g transform="translate({x} {y})" stroke="{I}" stroke-width="2"><path d="M0 -12C-8 -18 -18 -10 -16 2C-14 14 -4 18 0 15C4 18 14 14 16 2C18 -10 8 -18 0 -12Z" fill="{c}"/><path d="M0 -12C0 -16 2 -20 4 -21" fill="none"/></g>'
SOCK=lambda x,y: f'<g transform="translate({x} {y})" stroke="{I}" stroke-width="2" stroke-linejoin="round"><path d="M-6 -18H6V4C6 10 12 10 14 14C16 20 8 22 2 19L-6 14Z" fill="#9FD3E8"/><path d="M-6 -12H6" stroke="#fff" stroke-width="3"/></g>'
SPK=lambda x,y,s=1: f'<path transform="translate({x} {y}) scale({s})" d="M0 -8l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FFD25A" stroke="{I}" stroke-width="1.6" stroke-linejoin="round"/>'
RAISE='<path d="M18 80C10 70 8 58 12 48"/><path d="M82 80C90 70 92 58 88 48"/>'
POINT='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C94 68 102 60 108 52"/>'

# Odd one out
msvg('odd-one-out','Four things on the board; one does not belong and gets circled','#FFF4E2',FLOOR()+board(110,14,190,86,
  APPLE(140,58)+APPLE(178,58,'#A9D18E')+APPLE(216,58,'#F7D774')+SOCK(258,60)+f'<ellipse cx="258" cy="60" rx="22" ry="26" fill="none" stroke="#D9675F" stroke-width="3" stroke-dasharray="4 0"/>')
  +mas(8,64,.74,eyes='right',mouth='grin',arms=POINT)+SPK(296,120))

# This or that (two sides)
msvg('this-or-that-two-sides','Two sides of the room: summer or winter? Students move to one side','#FFF8EC',
  '<rect x="0" y="0" width="160" height="160" fill="#FFF0C9"/><rect x="160" y="0" width="160" height="160" fill="#E3EEFB"/>'+FLOOR('#EAD9C4')
  +sun(40,34,15)+f'<g stroke="#E0B33A" stroke-width="2.6" stroke-linecap="round"><path d="M40 12v-6M62 34h6M18 34h-6M56 18l4-4M24 18l-4-4"/></g>'
  +f'<g transform="translate(282 34)" stroke="#6E9CCB" stroke-width="3" stroke-linecap="round"><path d="M0 -16V16M-14 -8L14 8M-14 8L14 -8"/></g>'
  +T(100,40,'summer',15)+T(220,40,'winter',15)+f'<path d="M160 0V142" stroke="{I}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>'
  +kid(36,70,.66,fill='#F4AFC4',hair=2,hc=3,eyes='happy',mouth='grin',slot=1)+kid(92,74,.62,fill='#C3E6B5',hair=0,hc=0,eyes='happy',mouth='smile',slot=2)
  +kid(200,72,.64,fill='#9FD3E8',hair=1,hc=1,eyes='happy',mouth='grin',slot=3)+mas(250,74,.62,eyes='happy',mouth='smile'))

# Stand up if...
CHAIR=lambda x: f'<g stroke="{I}" stroke-width="2.2" stroke-linejoin="round"><rect x="{x}" y="112" width="50" height="8" rx="3" fill="#C9A27E"/><path d="M{x+6} 120v22M{x+44} 120v22" stroke-width="3"/></g>'
msvg('stand-up-if','“Stand up if you have ever…” – one student stands up, the others stay seated','#F1F3FB',FLOOR()
  +CHAIR(20)+CHAIR(92)+CHAIR(236)
  +kid(18,56,.56,fill='#9FD3E8',hair=1,hc=1,eyes='two',mouth='smile',arms=False,legs=False,slot=1)
  +kid(90,56,.56,fill='#F4AFC4',hair=2,hc=3,eyes='two',mouth='smile',arms=False,legs=False,slot=2)
  +kid(150,40,.7,fill='#F7D774',hair=0,hc=0,eyes='happy',mouth='grin',arms=RAISE,slot=3)
  +kid(234,56,.56,fill='#C3E6B5',hair=3,hc=0,eyes='two',mouth='smile',arms=False,legs=False,slot=4)
  +f'<g stroke="{I}" stroke-width="2.2"><path d="M206 10H310Q316 10 316 16V34Q316 40 310 40H232L222 48L224 40H206Q200 40 200 34V16Q200 10 206 10Z" fill="#fff"/></g>'+T(258,30,'Stand up if…',13))

# Would you rather...?
msvg('would-you-rather','Two options on the board: would you rather A or B? Pairs choose and explain','#FDEFF4',FLOOR('#F3D9E3')+board(70,12,180,84,
  f'<g stroke="{I}" stroke-width="2.2" stroke-linejoin="round"><rect x="84" y="24" width="64" height="58" rx="8" fill="#FFF3B0"/><rect x="172" y="24" width="64" height="58" rx="8" fill="#BFE7FA"/></g>'
  +T(116,62,'A',28)+T(204,62,'B',28)+T(160,60,'or',13,'#6B5A69'))
  +kid(6,70,.66,fill='#F4AFC4',hair=2,hc=0,eyes='right',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 72C92 64 98 56 100 48"/>',slot=1)
  +kid(254,70,.66,fill='#9FD3E8',hair=1,hc=1,eyes='side',mouth='smile',flip=True,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 72C92 64 98 56 100 48"/>',slot=2))

# Brainstorm mind map
NODES=[(150,30),(250,32),(140,84),(262,84)]
msvg('brainstorm-mind-map','A topic in the middle of the board with ideas branching out','#EEF7F1',FLOOR('#D7EADB')+board(110,8,196,100,
  ''.join(f'<path d="M208 58L{x} {y}" stroke="{I}" stroke-width="2"/>' for x,y in NODES)
  +''.join(f'<ellipse cx="{x}" cy="{y}" rx="22" ry="12" fill="{c}" stroke="{I}" stroke-width="2"/>' for (x,y),c in zip(NODES,['#FFF3B0','#BFE7FA','#F4AFC4','#C3E6B5']))
  +f'<ellipse cx="208" cy="58" rx="30" ry="16" fill="#C3B0EA" stroke="{I}" stroke-width="2.4"/>'+T(208,63,'TOPIC',12))
  +mas(8,62,.76,eyes='happy',mouth='grin',arms=POINT,extra='<path d="M106 50l10 -10" stroke="#D9675F" stroke-width="5"/>')+SPK(96,24,1.1))

# Backs to the board / Hot seat
msvg('backs-to-the-board-hot-seat','One student sits with their back to the board; the team describes the word without saying it','#FFF4E2',FLOOR()+board(10,12,110,70,T(65,54,'GIRAFFE',18,'#D9675F'))
  +f'<g stroke="{I}" stroke-width="2.2" stroke-linejoin="round"><rect x="40" y="112" width="56" height="8" rx="3" fill="#D9675F"/><path d="M46 120v22M90 120v22" stroke-width="3"/><rect x="40" y="84" width="8" height="30" rx="3" fill="#D9675F"/></g>'
  +kid(40,56,.58,fill='#F7D774',hair=0,hc=0,eyes='right',mouth='o',arms=False,legs=False,slot=1)
  +f'<g transform="translate(118 104)">'+T(0,0,'?',22)+'</g>'
  +kid(164,62,.64,fill='#F4AFC4',hair=2,hc=3,eyes='side',mouth='grin',arms='<path d="M18 80C8 72 4 62 6 52"/><path d="M82 80C92 86 92 92 84 96"/>',slot=2)
  +kid(236,62,.64,fill='#9FD3E8',hair=1,hc=1,eyes='side',mouth='open',arms='<path d="M18 80C8 76 2 70 0 62"/><path d="M82 80C92 72 96 62 94 52"/>',slot=3)
  +f'<g stroke="{I}" stroke-width="2"><path d="M196 18H300Q306 18 306 24V40Q306 46 300 46H226L218 54L218 46H196Q190 46 190 40V24Q190 18 196 18Z" fill="#fff"/></g>'+T(248,37,'long neck, Africa…',11))
