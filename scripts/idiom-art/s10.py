import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
UP='<path d="M18 76C8 66 6 56 10 48"/><path d="M82 76C92 66 94 56 90 48"/>'
def spark(x,y,s=1,c='#FFD25A'):
    return f'<path transform="translate({x} {y}) scale({s})" d="M0 -10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="{c}" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"/>'
def birdy(x,y,s=1,c='#6E9CCB',extra='',flip=False,cls=''):
    tr=f'translate({x} {y}) scale({s})'+(' translate(100 0) scale(-1 1)' if flip else '')
    return f'''<g transform="{tr}"><g class="a {cls}" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M10 60C10 20 70 10 90 40C100 56 96 80 70 90C40 98 10 90 10 60Z" fill="{c}"/>{extra}
<circle cx="70" cy="42" r="7" fill="#fff"/><circle cx="72" cy="42" r="3.2" fill="{I}" stroke="none"/><path d="M90 46L112 52L92 58Z" fill="#FFB547"/></g></g>'''
CONF=''.join(f'<rect class="cf c{k%4}" x="{20+k*37%360}" y="{-10-(k*23)%60}" width="8" height="12" rx="2" fill="{["#F28B82","#F7D774","#A9D8C4","#6E9CCB","#C3B0EA"][k%5]}"/>' for k in range(14))
CONFCSS='.cf{animation:cfall 3s linear infinite}.c1{animation-delay:-.8s}.c2{animation-delay:-1.6s}.c3{animation-delay:-2.3s}@keyframes cfall{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(320px) rotate(220deg)}}'

# U6-01 come of age
svg('U6-01','Avatars in festive clothes walk through a gate with a sign 20','#FFF1EC',f"""
{GROUND('#E9D8CF',244)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="70" y="70" width="18" height="174" fill="#E05A4F"/><rect x="312" y="70" width="18" height="174" fill="#E05A4F"/>
<path d="M44 56Q200 40 356 56L352 74Q200 60 48 74Z" fill="#E05A4F"/><rect x="60" y="88" width="280" height="14" fill="#E05A4F"/>
<rect x="176" y="70" width="48" height="34" rx="4" fill="#FFF6E0"/></g>
<text x="200" y="94" text-anchor="middle" {FONT} font-size="20" fill="{I}">20</text>
<g class="a walk">
{kid(110,138,.95,fill='#F28BA8',hair=2,hc=1,eyes='happy',mouth='grin',slot=1,extra='<path d="M22 82L50 98L78 82" fill="none" stroke="#FFD25A" stroke-width="5"/>')}
{kid(200,138,.95,fill='#6E9CCB',hair=0,hc=0,eyes='happy',mouth='smile',slot=2,extra='<path d="M44 74L50 82L56 74Z" fill="#F28B82"/>')}
</g>
{CONF}
""",".walk{animation:wk 4s ease-in-out infinite}@keyframes wk{0%{transform:translateX(-30px)}100%{transform:translateX(30px)}}"+CONFCSS)

# U6-02 stand on your own two feet
svg('U6-02','The mascot lets go of a parent\'s hand and stands steady','#EEF5EA',f"""
{GROUND('#D3E6C9',244)}
{mascot(40,34,1.9,fill='#9E8BD0',eyes='happy',mouth='smile',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C96 82 104 86 110 92"/>')}
<g class="a wob">{mas(220,138,.98,eyes='wide',mouth='grin',arms=UP)}</g>
<g class="a wtxt" {FONT} font-size="18" fill="{I}"><text x="300" y="120">Wobble!</text></g>
""","""
.wob{transform-box:fill-box;transform-origin:50% 100%;animation:wb 3s ease-in-out infinite}
@keyframes wb{0%{transform:rotate(-9deg)}10%{transform:rotate(8deg)}20%{transform:rotate(-5deg)}30%{transform:rotate(3deg)}40%,100%{transform:rotate(0)}}
.wtxt{animation:wt 3s steps(1) infinite}@keyframes wt{0%{opacity:1}35%{opacity:0}}
""")

# U6-03 fly the nest
nest=f'<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M40 200Q110 250 180 200Z" fill="#A9773E"/><path d="M50 206q30 10 60 4M70 218q30 8 70 -6" fill="none" stroke-width="1.6"/></g>'
svg('U6-03','A small bird with a backpack flies out of a nest; the parents wave','#E7F1FB',f"""
<path d="M0 214H240" stroke="#8A5A3B" stroke-width="14" stroke-linecap="round"/><path d="M0 214H240" stroke="{I}" stroke-width="1.6" opacity=".4"/>
{cloud(270,30,1.1,'#fff')}
{birdy(34,130,.7,'#6E9CCB',extra='<g class="a wv"><path d="M30 60C16 40 20 28 30 22" fill="#9FC3E6"/></g>')}
{birdy(96,136,.66,'#F28BA8',extra='<g class="a wv"><path d="M30 60C16 40 20 28 30 22" fill="#F7B6C6"/></g>')}
{nest}
<g class="a fly">{birdy(200,60,.6,'#F7D774',extra='<rect x="4" y="44" width="22" height="28" rx="5" fill="#9BCB7C"/><g class="a flap"><path d="M40 56C46 30 64 26 70 30C62 40 54 52 40 56Z" fill="#FBE7A2"/></g>')}</g>
""","""
.fly{animation:fy 4s ease-in-out infinite}@keyframes fy{0%{transform:translate(-120px,110px)}100%{transform:translate(100px,-30px)}}
.flap{transform-box:fill-box;transform-origin:0% 100%;animation:fp .35s ease-in-out infinite}@keyframes fp{50%{transform:scaleY(-.6)}}
.wv{transform-box:fill-box;transform-origin:50% 100%;animation:wv .8s ease-in-out infinite}@keyframes wv{50%{transform:rotate(-20deg)}}
""")

# U6-04 grow up
svg('U6-04','A plant in a pot grows into a tree with the mascot sitting on a branch','#F1F7EC',f"""
{GROUND('#D3E6C9',250)}
<g class="a grow">
<path d="M196 250V110M196 170C220 150 250 146 270 150M196 140C176 124 150 120 132 126" stroke="#8A5A3B" stroke-width="10" stroke-linecap="round" fill="none"/>
<g stroke="{I}" stroke-width="2.6"><circle cx="196" cy="80" r="56" fill="#9BCB7C"/><circle cx="140" cy="110" r="36" fill="#A9D8A0"/><circle cx="256" cy="116" r="38" fill="#A9D8A0"/></g>
<g fill="#F28B82" stroke="{I}" stroke-width="1.8"><circle cx="170" cy="70" r="6"/><circle cx="224" cy="96" r="6"/><circle cx="150" cy="118" r="5"/></g>
{mas(238,92,.62,eyes='happy',mouth='grin')}
</g>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M162 230H230L222 272H170Z" fill="#E58F7B"/><rect x="156" y="222" width="80" height="14" rx="4" fill="#F2A283"/></g>
""","""
.grow{transform-box:fill-box;transform-origin:50% 100%;animation:gr 5s ease-out infinite}
@keyframes gr{0%{transform:scale(.12)}60%,100%{transform:scale(1)}}
""")

# U6-05 a new chapter
svg('U6-05','A big book turns a page with a new picture','#FBF3E6',f"""
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<path d="M40 70Q120 50 200 76Q280 50 360 70V250Q280 232 200 256Q120 232 40 250Z" fill="#C3B0EA"/>
<path d="M50 72Q122 56 200 80V246Q122 226 50 240Z" fill="#fff"/><path d="M350 72Q278 56 200 80V246Q278 226 350 240Z" fill="#fff"/></g>
<g stroke="{I}" stroke-width="2.2" stroke-linecap="round" opacity=".6"><path d="M70 100h100M70 120h90M70 140h104M70 160h80"/></g>
<g transform="translate(270 150)"><circle r="40" fill="#FFE27A" stroke="{I}" stroke-width="2.4"/><path d="M-40 10Q-10 -10 10 10T40 6V20Q20 40 0 40Q-30 40 -40 20Z" fill="#9BCB7C" stroke="{I}" stroke-width="2.2"/>{spark(26,-24,.8,'#fff')}</g>
<text x="270" y="224" text-anchor="middle" {FONT} font-size="15" fill="{I}">Chapter 2</text>
<g class="a page"><path d="M200 80Q278 56 350 72V240Q278 226 200 246Z" fill="#FFFDF5" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<g stroke="{I}" stroke-width="2.2" stroke-linecap="round" opacity=".5"><path d="M226 104h96M226 124h80M226 144h90"/></g></g>
""","""
.page{transform-box:fill-box;transform-origin:0% 50%;animation:pg 4s ease-in-out infinite}
@keyframes pg{0%,25%{transform:scaleX(1)}60%,100%{transform:scaleX(-1)}}
""")

# U6-06 turn over a new leaf
svg('U6-06','The mascot turns a giant green leaf; the new side shows a tidy desk','#EEF6EA',f"""
{GROUND('#D3E6C9',246)}
<g transform="translate(250 140)">
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="-60" y="20" width="120" height="12" rx="3" fill="#C9A27E"/><path d="M-50 32V100M50 32V100" stroke-width="4"/>
<rect x="-44" y="-6" width="34" height="26" rx="3" fill="#6E9CCB"/><rect x="6" y="2" width="30" height="18" rx="2" fill="#F7D774"/><path d="M14 -6l18 -18" stroke="#F28B82" stroke-width="4"/>
</g>{spark(48,-30,.8)}</g>
<g class="a leaf"><g transform="translate(250 140)"><path d="M-90 100C-110 20 -40 -70 80 -80C92 20 40 100 -90 100Z" fill="#7DBB63" stroke="{I}" stroke-width="2.8" stroke-linejoin="round"/>
<path d="M-90 100C-30 40 20 -10 80 -80M-40 50l-10 -40M0 18l-6 -40M-40 50l40 8M0 18l44 2" fill="none" stroke="#3E7A3A" stroke-width="2.2" stroke-linecap="round"/>
<g fill="#5B4636" stroke="{I}" stroke-width="1.6"><circle cx="-20" cy="60" r="5"/><path d="M10 0l12 8-6 6z"/><circle cx="34" cy="-30" r="4"/></g></g></g>
{mas(40,126,1.05,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C100 70 112 70 124 74"/>')}
""","""
.leaf{transform-box:fill-box;transform-origin:0% 50%;animation:lf 4.4s ease-in-out infinite}
@keyframes lf{0%,20%{transform:scaleX(1)}55%,100%{transform:scaleX(0);opacity:0}}
""")

# U6-07 like father, like son
ball=f'<g class="a ball"><circle cx="200" cy="226" r="13" fill="#fff" stroke="{I}" stroke-width="2.4"/><path d="M193 220l7 -4 7 4-2 8h-10z" fill="{I}"/></g>'
KICK='<path d="M18 76C8 66 6 56 10 48"/><path d="M82 76C92 66 94 56 90 48"/>'
svg('U6-07','A big and a small avatar kick a ball in the same way','#EAF4EF',f"""
{GROUND('#B9D79E',240)}
<g class="a big">{kid(40,62,1.62,fill='#6E9CCB',hair=0,hc=0,eyes='happy',mouth='grin',arms=KICK,slot=1)}</g>
<g class="a small">{kid(250,150,.86,fill='#6E9CCB',hair=0,hc=0,eyes='happy',mouth='grin',arms=KICK,slot=2)}</g>
{ball}
""","""
.big,.small{transform-box:fill-box;transform-origin:50% 100%;animation:jp 2s ease-in-out infinite}
@keyframes jp{0%,40%,100%{transform:translateY(0)}55%{transform:translateY(-14px)}70%{transform:translateY(0)}}
.ball{transform-box:fill-box;animation:bl 2s ease-in-out infinite}@keyframes bl{0%,100%{transform:translate(0,0)}40%{transform:translate(0,-60px)}}
""")

# U6-08 run in the family
def gtr(x,y,c,i):
    return f'<g transform="translate({x} {y}) rotate(-20)"><g class="a g g{i}" stroke="{I}" stroke-width="2" stroke-linejoin="round"><path d="M0 0C-12 0 -14 10 -8 16C-14 24 -8 34 2 32C10 30 12 22 8 16C14 10 10 0 0 0Z" fill="{c}"/><circle cx="0" cy="18" r="3" fill="{I}"/><path d="M0 0V-22" stroke-width="3.6"/><rect x="-3" y="-28" width="6" height="7" rx="1.5" fill="#8A5A3B"/></g></g>'
svg('U6-08','A family tree with tiny guitars on every branch','#FBF6E9',f"""
{GROUND('#E7DCC3',250)}
<path d="M200 250V150M200 190L130 150M200 190L270 150M200 150L160 100M200 150L240 100M130 150L96 118M270 150L306 118" stroke="#8A5A3B" stroke-width="9" stroke-linecap="round" fill="none"/>
<g stroke="{I}" stroke-width="2.6"><ellipse cx="200" cy="86" rx="120" ry="60" fill="#9BCB7C" opacity=".55"/></g>
{gtr(160,90,'#F28B82',0)}{gtr(240,90,'#F7D774',1)}{gtr(96,112,'#C3B0EA',2)}{gtr(306,112,'#6E9CCB',3)}{gtr(130,144,'#F7B6C6',4)}{gtr(270,144,'#A9D8C4',5)}
<g class="a notes" {FONT} font-size="22" fill="{I}"><text x="60" y="60">♪</text><text x="330" y="54">♫</text><text x="196" y="30">♪</text></g>
""","""
.g{transform-box:fill-box;transform-origin:50% 100%;animation:st 2s ease-in-out infinite}
@keyframes st{0%,70%,100%{transform:rotate(0)}78%{transform:rotate(-8deg)}86%{transform:rotate(8deg)}}
.notes{animation:nt 2s ease-in-out infinite}@keyframes nt{0%,65%{opacity:0;transform:translateY(8px)}80%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}
""")

# U6-09 blood is thicker than water
HL='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C92 84 98 88 104 90"/>'
HR='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C92 84 98 88 104 90"/>'
svg('U6-09','Two avatars hold hands; a heart connects them','#FDEFF3',f"""
{GROUND('#F2D7DF',244)}
{kid(80,130,1.05,fill='#C3B0EA',hair=1,hc=1,eyes='happy',mouth='smile',arms=HL,slot=1)}
{kid(172,132,1.0,fill='#F7D774',hair=2,hc=3,eyes='happy',mouth='grin',arms=HR,slot=2,flip=True)}
<g class="a heart"><path transform="translate(-6 -20)" d="M200 150C180 136 172 124 180 114C187 106 196 109 200 116C204 109 213 106 220 114C228 124 220 136 200 150Z" fill="#F28BA8" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/></g>
""","""
.heart{transform-box:fill-box;transform-origin:50% 50%;animation:hb 1.2s ease-in-out infinite}
@keyframes hb{0%,100%{transform:scale(1)}20%{transform:scale(1.2)}40%{transform:scale(1)}55%{transform:scale(1.12)}}
""")

# U6-10 over the moon
stars=''.join(f'<g class="a tw t{k%3}">{spark(x,y,.8,"#FFF4C2")}</g>' for k,(x,y) in enumerate([(40,50),(110,30),(330,40),(370,120),(60,160),(300,200),(180,24)]))
svg('U6-10','The mascot jumps over a smiling moon holding a licence card','#2F3A6B',f"""
{stars}
<g transform="translate(200 210)"><path d="M-60 0A60 60 0 1 0 50 -34A46 46 0 1 1 -60 0Z" fill="#FFE27A" stroke="{I}" stroke-width="2.6"/>
<path d="M-28 20q8 8 16 0" fill="none" stroke="{I}" stroke-width="2.4" stroke-linecap="round"/><circle cx="-34" cy="4" r="3" fill="{I}"/><circle cx="-12" cy="6" r="3" fill="{I}"/></g>
<g class="a jump">{mas(150,40,.9,eyes='happy',mouth='grin',arms='<path d="M18 76C8 66 6 56 10 48"/><path d="M82 76C92 66 94 56 90 48"/>',extra='<g transform="translate(78 26) rotate(12)"><rect width="34" height="22" rx="3" fill="#fff" stroke="#241422" stroke-width="2"/><circle cx="9" cy="11" r="5" fill="#F7B6C6" stroke="#241422" stroke-width="1.4"/><path d="M18 8h11M18 14h8" stroke="#241422" stroke-width="1.6"/></g>')}</g>
""","""
.jump{animation:jm 3s ease-in-out infinite}@keyframes jm{0%{transform:translate(-130px,120px)}50%{transform:translate(0,-10px)}100%{transform:translate(130px,120px)}}
.tw path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 1.8s ease-in-out infinite}.t1 path{animation-delay:.6s}.t2 path{animation-delay:1.2s}
@keyframes tw{0%,100%{transform:scale(.4)}50%{transform:scale(1.1)}}
""")

# U6-11 tie the knot
svg('U6-11','Two ropes tie into a heart-shaped knot','#FFF3EE',f"""
<path d="M0 150H130" stroke="#C99A5B" stroke-width="10" stroke-linecap="round"/><path d="M270 150H400" stroke="#C99A5B" stroke-width="10" stroke-linecap="round"/>
<path d="M0 150H130M270 150H400" stroke="{I}" stroke-width="1.4" stroke-dasharray="5 6" opacity=".5"/>
<g class="a knot"><path d="M130 150C150 150 170 120 200 190C230 120 250 150 270 150" fill="none" stroke="#C99A5B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M200 190C150 150 150 96 180 96C192 96 198 106 200 114C202 106 208 96 220 96C250 96 250 150 200 190Z" fill="none" stroke="#C99A5B" stroke-width="10" stroke-linejoin="round"/>
<path d="M200 190C150 150 150 96 180 96C192 96 198 106 200 114C202 106 208 96 220 96C250 96 250 150 200 190Z" fill="none" stroke="{I}" stroke-width="1.4" stroke-dasharray="5 6" opacity=".5"/></g>
<g class="a hs">{spark(150,80,.9,'#F28BA8')}{spark(258,84,.8,'#F28BA8')}</g>
""","""
.knot{transform-box:fill-box;transform-origin:50% 60%;animation:kn 3s ease-in-out infinite}
@keyframes kn{0%{transform:scale(1.35,.6)}50%,100%{transform:scale(1)}}
.hs{animation:hs 3s ease-in-out infinite}@keyframes hs{0%,45%{opacity:0}60%,100%{opacity:1}}
""")

# U6-12 a once-in-a-lifetime experience
svg('U6-12','A shooting star passes over the avatars at a ceremony','#2E3466',f"""
<g fill="#FFF4C2">{''.join(f'<circle cx="{x}" cy="{y}" r="2"/>' for x,y in [(30,30),(90,70),(160,20),(250,50),(330,30),(380,80),(210,100)])}</g>
<g class="a star"><path d="M-120 -40L0 0" stroke="url(#tr)" stroke-width="6" stroke-linecap="round"/>{spark(0,0,1.4,'#FFE27A')}</g>
<defs><linearGradient id="tr" x1="0" x2="1"><stop offset="0" stop-color="#FFE27A" stop-opacity="0"/><stop offset="1" stop-color="#FFE27A"/></linearGradient></defs>
{GROUND('#5C6596',244)}
{kid(60,140,.95,fill='#F7D774',hair=0,hc=0,eyes='up',mouth='o',slot=1)}
{kid(160,136,.98,fill='#A9D8C4',hair=2,hc=3,eyes='up',mouth='grin',arms=UP,slot=2)}
{kid(260,140,.95,fill='#F28BA8',hair=1,hc=1,eyes='up',mouth='smile',slot=3,flip=True)}
""","""
.star{animation:ss 3s ease-in infinite}@keyframes ss{0%{transform:translate(40px,10px);opacity:0}10%{opacity:1}70%{transform:translate(420px,120px);opacity:1}71%,100%{opacity:0}}
""")

# U6-13 bring someone up
hand=lambda flip: f'<g transform="{"translate(400 0) scale(-1 1)" if flip else ""}"><path d="M60 300C70 250 100 222 130 214C146 210 158 214 160 222C150 228 140 232 134 240L170 236C178 236 180 248 170 252" fill="#F4C8A6" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></g>'
svg('U6-13','Big hands lift a small plant towards the sun','#FFF6E2',f"""
{sun(330,56,30)}<g class="a rays" stroke="#E0B33A" stroke-width="3" stroke-linecap="round"><path d="M330 10v-8M330 110v-8M284 56h-8M384 56h-8M298 24l-6-6M362 88l6 6M362 24l6-6M298 88l-6 6"/></g>
<g class="a lift">
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M170 214H230L224 250H176Z" fill="#E58F7B"/><rect x="164" y="206" width="72" height="12" rx="4" fill="#F2A283"/></g>
<g class="a plant"><path d="M200 206V150" stroke="#3E7A3A" stroke-width="4" stroke-linecap="round"/>
<path d="M200 176C184 160 168 164 164 170C172 180 188 182 200 176Z" fill="#9BCB7C" stroke="{I}" stroke-width="2.2"/><path d="M200 160C216 144 232 148 236 154C228 164 212 166 200 160Z" fill="#9BCB7C" stroke="{I}" stroke-width="2.2"/></g>
{hand(False)}{hand(True)}
</g>
""","""
.lift{animation:lt 4s ease-in-out infinite}@keyframes lt{0%,100%{transform:translateY(20px)}50%{transform:translateY(-6px)}}
.plant{transform-box:fill-box;transform-origin:50% 100%;animation:pl 4s ease-in-out infinite}@keyframes pl{0%,100%{transform:scale(.7)}50%{transform:scale(1.15)}}
.rays{transform-box:fill-box;transform-origin:50% 50%;animation:spin 10s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
""")

# U6-14 get on with someone
gran=f'''<g class="m" transform="translate(230 118) scale(1.08)" fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="50" cy="106" rx="28" ry="3.5" fill="rgba(36,20,34,.12)" stroke="none"/>
<path d="M36 100v5h9v-5" fill="#C3B0EA"/><path d="M55 100v5h9v-5" fill="#C3B0EA"/>
<path d="M50 32C78 32 87 56 85 77C83 97 69 102 50 102C31 102 17 97 15 77C13 56 22 32 50 32Z" fill="#C3B0EA"/>
<path d="M24 48C24 26 76 26 76 48C70 40 30 40 24 48Z" fill="#E7E3EE"/><circle cx="50" cy="24" r="10" fill="#E7E3EE"/>
<path d="M30 86C40 80 60 80 70 86V100H30Z" fill="#fff" stroke-width="2"/>
<circle cx="40" cy="58" r="8" fill="none" stroke="#7A4A3A" stroke-width="1.8"/><circle cx="60" cy="58" r="8" fill="none" stroke="#7A4A3A" stroke-width="1.8"/>
<path d="M35 58Q40 54 45 58M55 58Q60 54 65 58" fill="none"/>
<path d="M38 72Q50 86 62 72Z" fill="{I}"/>
<circle cx="31" cy="73" r="4" fill="#F08A9B" stroke="none" opacity=".45"/><circle cx="69" cy="73" r="4" fill="#F08A9B" stroke="none" opacity=".45"/>
<path d="M18 80C9 86 9 92 16 96"/><path d="M18 80C9 86 9 92 16 96" transform="translate(100 0) scale(-1 1)"/>
</g>'''
svg('U6-14','An avatar and a grandma bake together and laugh','#FFF4EA',f"""
<rect x="0" y="0" width="400" height="300" fill="#FFF4EA"/>
<g stroke="{I}" stroke-width="2.4"><rect x="30" y="40" width="90" height="70" rx="8" fill="#BFE0F2"/><path d="M75 40V110M30 75H120"/></g>
{kid(70,118,1.08,fill='#F7D774',hair=0,hc=3,eyes='happy',mouth='laugh',slot=1)}
{gran}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="0" y="232" width="400" height="68" fill="#C9A27E"/>
<path d="M170 232C170 206 236 206 236 232Z" fill="#fff"/><ellipse cx="203" cy="232" rx="40" ry="8" fill="#F4F1EA"/></g>
<g class="a flour" fill="#fff" stroke="{I}" stroke-width="1.6">{''.join(f'<circle class="fl f{k%3}" cx="{186+k*9}" cy="214" r="{5-k%3}"/>' for k in range(5))}</g>
""","""
.fl{animation:fp 2s ease-out infinite;opacity:0}.f1{animation-delay:.4s}.f2{animation-delay:.8s}
@keyframes fp{0%{transform:translateY(0) scale(.5);opacity:0}20%{opacity:1}100%{transform:translateY(-70px) scale(1.6);opacity:0}}
""")

# U6-15 time flies
svg('U6-15','A clock with wings flies across the sky','#E5F0FB',f"""
{cloud(30,200,1.1,'#fff')}{cloud(280,30,.9,'#fff')}
<g class="a fly"><g transform="translate(200 140)">
<g class="a wl"><path d="M-40 -6C-80 -40 -110 -30 -118 -10C-100 -12 -90 0 -96 10C-80 6 -64 12 -40 6Z" fill="#fff" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/></g>
<g class="a wr"><path d="M40 -6C80 -40 110 -30 118 -10C100 -12 90 0 96 10C80 6 64 12 40 6Z" fill="#fff" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/></g>
<circle r="48" fill="#F7D774" stroke="{I}" stroke-width="2.8"/><circle r="38" fill="#fff" stroke="{I}" stroke-width="2.2"/>
<g stroke="{I}" stroke-width="2.4" stroke-linecap="round"><path d="M0 -32v6M0 32v-6M-32 0h6M32 0h-6"/></g>
<g class="a hh"><path d="M0 0V-20" stroke="{I}" stroke-width="3.6" stroke-linecap="round"/></g>
<g class="a mh"><path d="M0 0V-30" stroke="#E05A4F" stroke-width="2.4" stroke-linecap="round"/></g>
<circle r="3.5" fill="{I}"/>
<path d="M-20 -46l-8 -10M20 -46l8 -10" stroke="{I}" stroke-width="3" stroke-linecap="round"/>
</g></g>
""","""
.fly{animation:fy 5s ease-in-out infinite}@keyframes fy{0%{transform:translate(-120px,30px)}50%{transform:translate(0,-20px)}100%{transform:translate(120px,30px)}}
.wl{transform-box:fill-box;transform-origin:100% 50%;animation:fl .5s ease-in-out infinite}.wr{transform-box:fill-box;transform-origin:0% 50%;animation:fr .5s ease-in-out infinite}
@keyframes fl{50%{transform:rotate(18deg)}}@keyframes fr{50%{transform:rotate(-18deg)}}
.mh,.hh{transform-box:fill-box;transform-origin:50% 100%}
.mh{animation:rot .8s linear infinite}.hh{animation:rot 6s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
""")
