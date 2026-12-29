# Unit 2 – Home (U2-01 … U2-15)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
I = INK
SW = f'stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"'
def gy(s, ground=244): return ground - 106 * s
HEART = 'M0 6C-10 -4 -14 -12 -7 -16C-3 -18 0 -14 0 -12C0 -14 3 -18 7 -16C14 -12 10 -4 0 6Z'
heart = lambda x, y, s=1, c='hh', fill='#F28B82': f'<g transform="translate({x} {y}) scale({s})"><path class="{c}" d="{HEART}" fill="{fill}" stroke="{I}" stroke-width="2" stroke-linejoin="round"/></g>'
star = lambda x, y, s=1, c='s1': f'<g transform="translate({x} {y}) scale({s})"><path class="{c}" d="M0 -9l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#FFD25A" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"/></g>'
def house(x, y, w=110, h=80, wall='#FFF1D6', roof='#E58E73', door=True, win=True):
    d = f'<rect x="{x+w/2-13}" y="{y+h-40}" width="26" height="40" rx="4" fill="#B97A57"/>' if door else ''
    wn = f'<rect x="{x+10}" y="{y+14}" width="20" height="20" rx="3" fill="#CFE8F5"/><rect x="{x+w-30}" y="{y+14}" width="20" height="20" rx="3" fill="#CFE8F5"/>' if win else ''
    return f'<g {SW}><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{wall}"/><path d="M{x-12} {y+4}L{x+w/2} {y-44}L{x+w+12} {y+4}Z" fill="{roof}"/>{d}{wn}</g>'
UP_ARMS = '<path d="M18 80C8 66 8 50 14 38"/><path d="M82 80C92 66 92 50 86 38"/>'
HUG_ARMS = '<path d="M18 80C24 92 40 96 50 94"/><path d="M82 80C76 92 60 96 50 94"/>'
face = lambda x, y, c: f'<g {SW}><circle cx="{x}" cy="{y}" r="10" fill="{c}"/><circle cx="{x-3.5}" cy="{y-1}" r="1.6" fill="{I}" stroke="none"/><circle cx="{x+3.5}" cy="{y-1}" r="1.6" fill="{I}" stroke="none"/><path d="M{x-4} {y+3}q4 4 8 0" fill="none" stroke-width="1.8"/></g>'
sofa = lambda x, y, w=200, c='#9FD3E8': f'<g {SW}><rect x="{x}" y="{y}" width="{w}" height="46" rx="12" fill="{c}"/><rect x="{x-14}" y="{y+10}" width="28" height="50" rx="10" fill="{c}"/><rect x="{x+w-14}" y="{y+10}" width="28" height="50" rx="10" fill="{c}"/><rect x="{x+6}" y="{y+30}" width="{w-12}" height="30" rx="8" fill="{c}"/><path d="M{x} {y+60}v10M{x+w} {y+60}v10" stroke-width="4"/></g>'
WALL = lambda c='#FBEFE6', fc='#E3CDB6', y=244: f'<rect width="400" height="300" fill="{c}"/><rect x="0" y="{y}" width="400" height="{300-y}" fill="{fc}"/><path d="M0 {y}H400" stroke="{I}" stroke-width="2.6"/>'

# U2-01 home sweet home
svg('U2-01', 'The mascot opens its front door and hugs a cushion; hearts float up', '#FFF0F3', f"""
{WALL('#FFF0F3','#E9D3C6')}
<g {SW}><rect x="236" y="90" width="100" height="154" fill="#FFF8EE"/><path d="M336 90L370 70V256L336 244Z" fill="#C98E6B"/><circle cx="360" cy="168" r="4" fill="#FFD25A"/></g>
<g class="a hug">{mas(110,gy(1.15),1.15,eyes='happy',mouth='smile',arms=HUG_ARMS,extra='<rect x="34" y="78" width="32" height="24" rx="8" fill="#F4AFC4"/><path d="M38 90h24" stroke="#fff" stroke-width="2"/>')}</g>
{heart(170,96,1,'hh h1')}{heart(150,110,.7,'hh h2')}{heart(198,112,.8,'hh h3')}
""", """
.hh{transform-box:fill-box;transform-origin:50% 50%;animation:hu 3s ease-out infinite}.h2{animation-delay:-1s}.h3{animation-delay:-2s}
@keyframes hu{0%{transform:translateY(20px) scale(.4);opacity:0}25%{opacity:1}100%{transform:translateY(-60px) scale(1.1);opacity:0}}
.hug{transform-box:fill-box;transform-origin:50% 100%;animation:sq 1.5s ease-in-out infinite}@keyframes sq{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.97)}}
""")

# U2-02 make yourself at home
svg('U2-02', 'A host student offers slippers and tea to a guest, who sinks happily into the sofa', '#EEF6F0', f"""
{WALL('#EEF6F0','#D9C7AE')}
<rect x="280" y="40" width="80" height="60" rx="6" fill="#FFE9A8" stroke="{I}" stroke-width="2.6"/><path d="M290 90l20 -24l14 14l10 -8l16 18" fill="none" stroke="#5FA46F" stroke-width="2.4"/>
{sofa(200,170,150,'#C3B0EA')}
<g class="a sink">{kid(232,gy(.78,204),.78,fill='#F7D774',hair=0,hc=1,eyes='happy',mouth='grin',slot=2)}</g>
{sofa(200,170,150,'#C3B0EA').replace(f'<rect x="200" y="170" width="150" height="46" rx="12" fill="#C3B0EA"/>','').replace('<g ','<g opacity="1" ',1) if False else ''}
<g {SW}><rect x="206" y="200" width="138" height="30" rx="8" fill="#C3B0EA"/></g>
{kid(50,gy(.95),.95,fill='#A9D8C4',hair=2,hc=3,eyes='right',mouth='smile',slot=1,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C96 80 110 78 118 74"/>')}
<g {SW}><rect x="160" y="150" width="22" height="22" rx="4" fill="#fff"/><path d="M182 156q8 0 6 7q-2 4 -6 4" fill="none"/></g>
<g class="a steam" fill="none" stroke="#B8A8C8" stroke-width="2.2" stroke-linecap="round"><path d="M166 144q-4 -6 0 -12q4 -6 0 -12"/><path d="M176 144q-4 -6 0 -12q4 -6 0 -12"/></g>
<g {SW}><path d="M140 244q-4 -10 10 -10h16q6 0 6 10Z" fill="#F4AFC4"/><path d="M176 244q-4 -10 10 -10h16q6 0 6 10Z" fill="#F4AFC4"/></g>
""", """
.sink{animation:sk 3s ease-in-out infinite}@keyframes sk{0%,20%{transform:translateY(-10px)}50%,100%{transform:translateY(2px)}}
.steam{animation:sm 2s ease-in-out infinite}@keyframes sm{0%{transform:translateY(4px);opacity:0}50%{opacity:1}100%{transform:translateY(-10px);opacity:0}}
""")

# U2-03 feel at home
frame = lambda x, y, c: f'<g {SW}><rect x="{x}" y="{y}" width="44" height="36" rx="4" fill="#fff"/><rect x="{x+6}" y="{y+6}" width="32" height="24" fill="{c}"/><circle cx="{x+22}" cy="{y+16}" r="5" fill="#FFF1D6" stroke-width="1.6"/></g>'
svg('U2-03', 'The mascot puts its own photos on the wall of a new room; the room slowly gets warmer colours', '#E7E9EE', f"""
<rect width="400" height="300" fill="#E7E9EE"/>
<rect class="a warm" width="400" height="300" fill="#FFE2C2"/>
<rect x="0" y="244" width="400" height="56" fill="#CDBBA8"/><path d="M0 244H400" stroke="{I}" stroke-width="2.6"/>
{frame(210,60,'#A9D18E')}{frame(270,90,'#9FD3E8')}<g class="a pic">{frame(220,130,'#F4AFC4')}</g>
<g {SW}><rect x="300" y="180" width="60" height="64" fill="#C9A27E"/><path d="M300 200h60"/><circle cx="330" cy="168" r="12" fill="#A9D18E"/><path d="M330 180v-2"/></g>
<g {SW}><rect x="40" y="200" width="40" height="44" fill="#E6DCCB"/><rect x="88" y="214" width="34" height="30" fill="#E6DCCB"/><path d="M40 212h40M88 224h34" stroke-width="1.8"/></g>
{mas(120,gy(1.05),1.05,eyes='up',mouth='smile',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 78C94 64 100 50 100 38"/>')}
""", """
.warm{animation:wm 6s ease-in-out infinite}@keyframes wm{0%,10%{opacity:0}70%,100%{opacity:1}}
.pic{transform-box:fill-box;transform-origin:50% 0;animation:pc 6s ease-in-out infinite}@keyframes pc{0%{transform:translateY(30px);opacity:0}20%,100%{transform:translateY(0);opacity:1}}
""")

# U2-04 there's no place like home
shoe = lambda x, cls: f'<g transform="translate({x} 236)"><g class="a {cls}"><path d="M0 0C0 -14 8 -16 14 -12L30 -8C40 -6 42 0 40 4H0Z" fill="#D9303A" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 -8l3 -3l3 3" stroke="#FFD25A" stroke-width="2" fill="none"/></g></g>'
svg('U2-04', 'A pair of red shoes clicks three times next to a little house; sparkles circle the house', '#EEF0FB', f"""
{GROUND('#D3E8C4',244)}
{house(150,150,100,94)}
<g transform="translate(200 170)"><g>{star(0,-100,1.2,'tw')}{star(87,50,1,'tw')}{star(-87,50,1,'tw')}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite"/></g></g>
{shoe(60,'sl')}{shoe(96,'sr')}
""", """
@keyframes ob{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.tw{transform-box:fill-box;transform-origin:50% 50%;animation:tw 1.2s ease-in-out infinite}@keyframes tw{0%,100%{transform:scale(.6)}50%{transform:scale(1.2)}}
.sl,.sr{transform-box:fill-box;transform-origin:100% 100%;animation:ck 2.4s ease-in-out infinite}.sr{transform-origin:0 100%;animation-name:ck2}
@keyframes ck{0%,10%,30%,50%,70%,100%{transform:rotate(0)}20%,40%,60%{transform:rotate(-14deg)}}
@keyframes ck2{0%,10%,30%,50%,70%,100%{transform:rotate(0)}20%,40%,60%{transform:rotate(14deg)}}
""")

# U2-05 home is where the heart is
svg('U2-05', 'A big heart is the roof of a tiny house with a family inside; the heart beats gently', '#FFF2F2', f"""
{GROUND('#F3DCD3',250)}
<g {SW}><rect x="140" y="150" width="120" height="100" fill="#FFF8EE"/><rect x="160" y="170" width="80" height="50" rx="6" fill="#FFE9A8"/></g>
{face(180,196,'#F7D774')}{face(220,196,'#C3B0EA')}{face(200,206,'#A9D8C4').replace('r="10"','r="7"')}
<g transform="translate(200 120)"><g class="a beat"><path d="M0 34C-50 6 -86 -18 -60 -52C-40 -76 -10 -64 0 -46C10 -64 40 -76 60 -52C86 -18 50 6 0 34Z" fill="#F28B82" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-50 -40q8 -12 20 -10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g></g>
""", """
.beat{transform-box:fill-box;transform-origin:50% 100%;animation:bt 1.4s ease-in-out infinite}@keyframes bt{0%,100%{transform:scale(1)}15%{transform:scale(1.08)}30%{transform:scale(1)}45%{transform:scale(1.05)}}
""")

# U2-06 a roof over your head
svg('U2-06', 'The mascot stands under a little roof while rain falls all around it, but not under the roof', '#DDE4EE', f"""
{cloud(20,10,1.1,'#B4BCC9')}{cloud(220,4,1.2,'#B4BCC9')}
{GROUND('#B8C7B0',244)}
<g class="a rain" stroke="#6E9CCB" stroke-width="3" stroke-linecap="round">{''.join(f'<path class="r{i%3}" d="M{x} {y}v12"/>' for i,(x,y) in enumerate([(30,80),(70,100),(110,84),(280,90),(320,104),(360,82),(50,150),(96,170),(300,160),(350,150),(30,200),(370,200)]))}</g>
<g {SW}><path d="M130 110L200 70L270 110Z" fill="#E58E73"/><path d="M146 110V244M254 110V244" stroke-width="5"/></g>
{mas(150,gy(.95),.95,eyes='happy',mouth='smile')}
""", """
.rain path{animation:rn 1s linear infinite;opacity:0}.r1{animation-delay:.33s!important}.r2{animation-delay:.66s!important}
@keyframes rn{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(40px);opacity:0}}
""")

# U2-07 a full house
wins = [(126,106),(186,106),(246,106),(126,160),(186,160),(246,160)]
cols = ['#F7D774','#A9D8C4','#C3B0EA','#F4AFC4','#9FD3E8','#F2A25A']
svg('U2-07', 'A small house with faces popping up in every window until it is full', '#EDF4FB', f"""
{GROUND('#D3E8C4',244)}
<g {SW}><rect x="110" y="90" width="180" height="154" fill="#FFF1D6"/><path d="M96 94L200 30L304 94Z" fill="#E58E73"/>{''.join(f'<rect x="{x}" y="{y}" width="40" height="38" rx="5" fill="#CFE8F5"/>' for x,y in wins)}<rect x="186" y="210" width="28" height="34" rx="4" fill="#B97A57"/></g>
{''.join(f'<g class="a p{k}">{face(x+20,y+22,cols[k])}</g>' for k,(x,y) in enumerate(wins))}
<g {SW}>{''.join(f'<path d="M{x} {y+38}h40" />' for x,y in wins)}</g>
""", "".join(f".p{k}{{animation:pu 6s ease-out infinite;animation-delay:{k*.5}s;opacity:0}}" for k in range(6)) + """
@keyframes pu{0%{transform:translateY(14px);opacity:0}6%,85%{transform:translateY(0);opacity:1}100%{opacity:0}}
""")

# U2-08 the black sheep of the family
def sheep(x, y, c='#fff', face_c='#4A3F55', glasses=False, cls=''):
    g = f'<path d="M{x+30} {y-8}h20M{x+42} {y-8}h18" stroke="{I}" stroke-width="2"/><rect x="{x+28}" y="{y-13}" width="11" height="8" rx="3" fill="{I}"/><rect x="{x+44}" y="{y-13}" width="11" height="8" rx="3" fill="{I}"/>' if glasses else f'<circle cx="{x+34}" cy="{y-9}" r="2" fill="#fff"/><circle cx="{x+48}" cy="{y-9}" r="2" fill="#fff"/>'
    return f'<g class="{cls}"><g {SW}><path d="M{x-6} {y+30}C{x-20} {y+30} {x-22} {y+10} {x-10} {y+6}C{x-12} {y-10} {x+10} {y-16} {x+20} {y-6}C{x+30} {y-14} {x+46} {y+4} {x+40} {y+20}C{x+44} {y+34} {x+20} {y+36} {x-6} {y+30}Z" fill="{c}"/><ellipse cx="{x+40}" cy="{y-6}" rx="15" ry="13" fill="{face_c}"/></g>{g}</g>'
svg('U2-08', 'White sheep sit at a family table with one black sheep in sunglasses, who waves', '#F2F6EC', f"""
{WALL('#F2F6EC','#D9C7AE',250)}
{sheep(40,170)}{sheep(110,160)}{sheep(296,166)}
<g {SW}><rect x="20" y="206" width="360" height="18" rx="6" fill="#C9A27E"/><path d="M40 224V250M360 224V250" stroke-width="6"/></g>
{sheep(186,150,'#4A3F55','#2F2430',True)}
<g class="a wave"><path d="M236 172C250 160 256 146 254 134" fill="none" stroke="{I}" stroke-width="4" stroke-linecap="round"/><circle cx="254" cy="130" r="6" fill="#2F2430" stroke="{I}" stroke-width="2"/></g>
<g {SW}><rect x="80" y="196" width="22" height="12" rx="3" fill="#fff"/><rect x="290" y="196" width="22" height="12" rx="3" fill="#fff"/><circle cx="200" cy="200" r="10" fill="#F7D774"/></g>
""", """
.wave{transform-box:fill-box;transform-origin:0 100%;animation:wv .5s ease-in-out infinite alternate}@keyframes wv{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
""")

# U2-09 do the chores
svg('U2-09', 'Students vacuum, wash up and water plants together; a chore chart gets ticks one by one', '#F0F4FA', f"""
{WALL('#F0F4FA','#E2D2C2')}
<g {SW}><rect x="160" y="26" width="90" height="86" rx="6" fill="#fff"/>{''.join(f'<rect x="172" y="{40+k*22}" width="14" height="14" rx="3" fill="#fff"/><path d="M194 {47+k*22}h44" stroke-width="2"/>' for k in range(3))}</g>
{''.join(f'<path class="a t{k}" d="M174 {47+k*22}l4 5l8 -10" fill="none" stroke="#5FA46F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' for k in range(3))}
{kid(16,gy(.8),.8,fill='#F7D774',hair=0,hc=1,eyes='happy',mouth='smile',slot=1,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C94 88 100 100 102 110"/>')}
<g {SW}><path d="M98 160L110 236" stroke-width="3"/><rect x="100" y="232" width="30" height="12" rx="4" fill="#9FD3E8"/></g>
<g {SW}><rect x="150" y="196" width="80" height="48" rx="4" fill="#CFE8F5"/><path d="M150 204h80" stroke-width="2"/></g>
{kid(154,gy(.66,200),.66,fill='#C3B0EA',hair=2,hc=3,eyes='two',mouth='grin',slot=2,arms=False)}
<g class="a bub" fill="#fff" stroke="{I}" stroke-width="1.6"><circle cx="176" cy="196" r="5"/><circle cx="196" cy="190" r="4"/><circle cx="214" cy="196" r="3"/></g>
{kid(270,gy(.8),.8,fill='#A9D8C4',hair=1,hc=0,eyes='side',mouth='smile',slot=3,arms='<path d="M18 80C8 76 2 70 0 62"/><path d="M82 80C91 86 91 92 84 96"/>')}
<g {SW}><path d="M244 186h26l4 12h-30z" fill="#9FD3E8"/><path d="M244 190l-12 -6" /></g><g class="a drops" fill="#BFE7FA" stroke="{I}" stroke-width="1.4"><circle cx="228" cy="196" r="2.6"/><circle cx="222" cy="204" r="2.2"/></g>
<g {SW}><path d="M206 244l6 -22h22l6 22z" fill="#E58E73"/><path d="M222 222C214 204 222 196 230 206C238 190 246 204 232 222" fill="#A9D18E"/></g>
""", "".join(f".t{k}{{animation:tk 6s ease-out infinite;animation-delay:{k*1.2}s;opacity:0}}" for k in range(3)) + """
@keyframes tk{0%{opacity:0}8%,85%{opacity:1}100%{opacity:0}}
.drops{animation:bb 1.2s linear infinite}.bub{animation:bb 1.4s ease-out infinite}@keyframes bb{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-24px);opacity:0}}
""")

# U2-10 put your feet up
svg('U2-10', 'The mascot lies on a sofa with its feet on a cushion; a little zzz floats up', '#F4EEFB', f"""
{WALL('#F4EEFB','#E2D2C2')}
<rect x="280" y="40" width="80" height="60" rx="6" fill="#CFE8F5" stroke="{I}" stroke-width="2.6"/>
{sofa(80,170,240,'#A9D8C4')}
{mas(120,gy(.95,214),.95,eyes='sleepy',mouth='smile',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C91 86 91 92 84 96"/>')}
<g {SW}><rect x="216" y="226" width="70" height="18" rx="6" fill="#C9A27E"/><rect x="222" y="206" width="58" height="22" rx="9" fill="#F4AFC4"/></g>
<g class="a z" {FONT} fill="{I}"><text class="z1" x="150" y="120" font-size="22">z</text><text class="z2" x="166" y="100" font-size="18">z</text><text class="z3" x="180" y="82" font-size="14">z</text></g>
""", """
.z1,.z2,.z3{animation:zz 3s ease-in-out infinite;opacity:0}.z2{animation-delay:.6s}.z3{animation-delay:1.2s}
@keyframes zz{0%{transform:translateY(10px);opacity:0}30%,70%{opacity:1}100%{transform:translateY(-14px);opacity:0}}
""")

# U2-11 spring cleaning
svg('U2-11', 'A house with open windows; dust clouds puff out, flowers outside', '#EAF6EE', f"""
{GROUND('#CFE3C3',244)}
<g {SW}><rect x="110" y="96" width="180" height="148" fill="#FFF1D6"/><path d="M96 100L200 36L304 100Z" fill="#9FBF8E"/>
<rect x="130" y="120" width="44" height="40" rx="4" fill="#4A3F55"/><rect x="226" y="120" width="44" height="40" rx="4" fill="#4A3F55"/>
<path d="M130 120l-18 6v34l18 -0" fill="#CFE8F5"/><path d="M270 120l18 6v34l-18 0" fill="#CFE8F5"/><rect x="186" y="200" width="28" height="44" rx="4" fill="#B97A57"/></g>
<g class="a d1" fill="#E6DCCB" stroke="{I}" stroke-width="2"><circle cx="152" cy="140" r="12"/><circle cx="140" cy="130" r="8"/></g>
<g class="a d2" fill="#E6DCCB" stroke="{I}" stroke-width="2"><circle cx="248" cy="140" r="12"/><circle cx="262" cy="130" r="8"/></g>
{kid(140,gy(.42,170),.42,fill='#F7D774',hair=0,hc=3,eyes='happy',mouth='grin',arms=False,slot=1).replace('<g class="stu"','<g class="stu" opacity="0"') if False else ''}
{''.join(f'<g {SW}><path d="M{x} 244v-18" stroke="#5FA46F"/><circle cx="{x}" cy="222" r="7" fill="{c}"/><circle cx="{x}" cy="222" r="2.6" fill="#FFD25A" stroke="none"/></g>' for x,c in [(40,'#F4AFC4'),(70,'#F28B82'),(330,'#C3B0EA'),(360,'#F4AFC4')])}
""", """
.d1,.d2{transform-box:fill-box;transform-origin:50% 50%;animation:dp 2s ease-out infinite}.d2{animation-delay:-1s}
.d1{--dx:-60px}.d2{--dx:60px}
@keyframes dp{0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:1}100%{transform:translate(var(--dx),-40px) scale(1.6);opacity:0}}
""")

# U2-12 like a bull in a china shop
cup = lambda x, y, c: f'<g {SW}><path d="M{x} {y}h22l-3 18h-16z" fill="{c}"/><path d="M{x+22} {y+4}q7 0 5 7q-2 3 -6 3" fill="none" stroke-width="2"/></g>'
svg('U2-12', 'A big bull tiptoes carefully between shelves of cups; one cup wobbles and is caught', '#FBF3EA', f"""
{WALL('#FBF3EA','#E3CDB6')}
<g {SW}><rect x="20" y="70" width="120" height="10" fill="#C9A27E"/><rect x="20" y="140" width="120" height="10" fill="#C9A27E"/><rect x="270" y="80" width="120" height="10" fill="#C9A27E"/><rect x="270" y="150" width="120" height="10" fill="#C9A27E"/></g>
{''.join(cup(x,y,c) for x,y,c in [(30,52,'#9FD3E8'),(70,52,'#F4AFC4'),(108,52,'#F7D774'),(30,122,'#C3B0EA'),(70,122,'#A9D8C4'),(108,122,'#9FD3E8'),(280,62,'#F7D774'),(318,62,'#9FD3E8'),(280,132,'#F4AFC4'),(356,132,'#A9D8C4')])}
<g class="a wob">{cup(356,62,'#F28B82')}</g>
<g {SW}>
<ellipse cx="200" cy="190" rx="62" ry="38" fill="#8E6A55"/>
<path d="M156 220v24M178 224v20M222 224v20M244 220v24" stroke-width="7"/>
<ellipse cx="150" cy="160" rx="30" ry="26" fill="#8E6A55"/><ellipse cx="138" cy="172" rx="16" ry="11" fill="#E9C9B5"/>
<path d="M128 140q-18 -6 -16 -22M170 140q18 -6 16 -22" fill="none" stroke="#FFF8EE" stroke-width="5"/>
<circle cx="142" cy="154" r="3" fill="{I}"/><circle cx="160" cy="154" r="3" fill="{I}"/><circle cx="134" cy="172" r="2" fill="{I}"/><circle cx="142" cy="172" r="2" fill="{I}"/>
<path d="M262 180q14 10 6 26" fill="none"/></g>
<g class="a hand"><path d="M346 110q8 -10 20 -8l8 4" fill="#8E6A55" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/></g>
""", """
.wob{transform-box:fill-box;transform-origin:50% 100%;animation:wb 3s ease-in-out infinite}
@keyframes wb{0%,20%{transform:rotate(0)}30%{transform:rotate(-14deg)}40%{transform:rotate(12deg)}50%{transform:rotate(-18deg)}60%,100%{transform:rotate(0)}}
.hand{animation:hd 3s ease-in-out infinite;opacity:0}@keyframes hd{0%,45%{opacity:0;transform:translateY(16px)}55%,80%{opacity:1;transform:translateY(0)}100%{opacity:0}}
""")

# U2-13 get on like a house on fire
flame = lambda x, cls: f'<g transform="translate({x} 70)"><g class="a {cls}"><path d="M0 18C-14 10 -10 -6 0 -18C2 -8 12 -6 10 6C10 14 6 18 0 18Z" fill="#FFB25A" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/></g></g>'
svg('U2-13', 'Two students laugh together; little friendly flames above them turn into hearts', '#FFF3E6', f"""
{GROUND('#F3DCC3',244)}
{kid(80,gy(1.05),1.05,fill='#F7D774',hair=0,hc=1,eyes='happy',mouth='laugh',slot=1)}
{kid(210,gy(1.05),1.05,fill='#A9D8C4',hair=2,hc=3,eyes='happy',mouth='laugh',slot=2,flip=True)}
{flame(150,'fl f1')}{flame(200,'fl f2')}{flame(250,'fl f3')}
{''.join(f'<g transform="translate({x} 70)"><g class="a ht h{k}"><path d="{HEART}" transform="scale(1.4)" fill="#F28B82" stroke="{I}" stroke-width="1.6" stroke-linejoin="round"/></g></g>' for k,x in enumerate([150,200,250]))}
""", """
.fl{transform-box:fill-box;transform-origin:50% 100%;animation:fl 4s ease-in-out infinite}
.ht{transform-box:fill-box;transform-origin:50% 50%;animation:ht 4s ease-in-out infinite}
@keyframes fl{0%,40%{transform:scale(1,1);opacity:1}10%,30%{transform:scale(1.1,.9)}50%,95%{transform:scale(.2);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes ht{0%,40%{transform:scale(.2);opacity:0}55%,90%{transform:scale(1);opacity:1}100%{transform:scale(.2);opacity:0}}
""")

# U2-14 hit the sack
svg('U2-14', 'The mascot jumps onto a bed shaped like a big soft sack; feathers puff up', '#EEF0FB', f"""
{WALL('#EEF0FB','#D9CDE8')}
<circle cx="330" cy="70" r="26" fill="#FFF1B0" stroke="{I}" stroke-width="2.6"/><circle cx="342" cy="62" r="22" fill="#EEF0FB"/>
<g {SW}><path d="M90 244C70 244 66 200 92 186C120 172 280 172 308 186C334 200 330 244 310 244Z" fill="#E6DCCB"/><path d="M290 180l16 -14l6 12z" fill="#E6DCCB"/><path d="M130 200q70 -10 140 0" fill="none" stroke-width="2"/></g>
<g class="a jump">{mas(150,60,1,eyes='happy',mouth='grin',arms='<path d="M18 76C8 66 6 56 10 48"/><path d="M82 76C92 66 94 56 90 48"/>')}</g>
<g class="a fe">{''.join(f'<g transform="translate({x} 180) rotate({r})"><path class="f{k}" d="M0 0q6 -12 0 -24q-6 12 0 24z" fill="#fff" stroke="{I}" stroke-width="1.6"/></g>' for k,(x,r) in enumerate([(120,-30),(170,-10),(240,15),(290,35)]))}</g>
""", """
.jump{animation:jp 2.4s ease-in infinite}@keyframes jp{0%{transform:translateY(-40px)}40%{transform:translateY(40px)}50%{transform:translateY(46px)}100%{transform:translateY(-40px)}}
.fe path{transform-box:fill-box;animation:fe 2.4s ease-out infinite;opacity:0}
@keyframes fe{0%,40%{transform:translate(0,0);opacity:0}50%{opacity:1}100%{transform:translate(0,-70px) rotate(90deg);opacity:0}}
""")

# U2-15 a house-warming party
balloon = lambda x, y, c, cls: f'<g transform="translate({x} {y})"><g class="a {cls}"><path d="M0 40q-4 20 4 40" fill="none" stroke="{I}" stroke-width="1.6"/><ellipse cx="0" cy="18" rx="16" ry="20" fill="{c}" stroke="{I}" stroke-width="2.4"/><path d="M-3 38h6l-3 4z" fill="{c}" stroke="{I}" stroke-width="1.6"/></g></g>'
svg('U2-15', 'Friends bring a plant and a cake to a new flat with boxes; balloons rise', '#FFF6E6', f"""
{WALL('#FFF6E6','#E3CDB6')}
<g {SW}><rect x="162" y="190" width="64" height="54" fill="#E6DCCB"/><rect x="172" y="150" width="46" height="40" fill="#E6DCCB"/><path d="M162 204h64M172 162h46" stroke-width="1.8"/></g>
{kid(30,gy(.95),.95,fill='#F7D774',hair=0,hc=1,eyes='happy',mouth='grin',slot=1,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C94 80 104 78 110 74"/>')}
<g transform="translate(0 132)" {SW}><path d="M112 74l4 24h20l4 -24z" fill="#E58E73"/><path d="M126 74C116 54 126 46 132 58C140 42 148 56 132 74" fill="#A9D18E"/></g>
{kid(290,gy(.95),.95,fill='#C3B0EA',hair=2,hc=3,eyes='happy',mouth='smile',slot=2,flip=True,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C94 80 104 78 110 74"/>')}
<g transform="translate(-6 46)" {SW}><rect x="236" y="154" width="44" height="22" rx="4" fill="#F4AFC4"/><path d="M236 164h44" stroke="#fff" stroke-width="2"/><path d="M258 154v-10" stroke-width="2"/><circle cx="258" cy="140" r="3" fill="#FFD25A"/></g>
{balloon(110,120,'#F28B82','b1')}{balloon(200,90,'#9FD3E8','b2')}{balloon(330,110,'#F7D774','b3')}
""", """
.b1,.b2,.b3{animation:br 5s ease-in infinite}.b2{animation-delay:-1.6s}.b3{animation-delay:-3.2s}
@keyframes br{0%{transform:translateY(60px);opacity:0}15%{opacity:1}100%{transform:translateY(-200px);opacity:0}}
""")
print('U2 done')
