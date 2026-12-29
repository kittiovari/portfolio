# Unit 1 – Going places (U1-01 … U1-15)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
I = INK
SW = f'stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"'
def gy(s, ground=244): return ground - 106 * s   # a figura tetejének y-ja, hogy a talpa a talajon legyen
def wheel(x, y, r=14, cls='wh'): return f'<g transform="translate({x} {y})"><g class="a {cls}"><circle r="{r}" fill="#4A3F55" stroke="{I}" stroke-width="2.6"/><circle r="{r*.4:.1f}" fill="#D9D3E0" stroke="{I}" stroke-width="2"/><path d="M0 -{r*.4:.1f}V{r*.4:.1f}" stroke="{I}" stroke-width="1.6"/></g></g>'
SPIN = '.wh{transform-box:fill-box;transform-origin:50% 50%;animation:rot .8s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}'
TW = '@keyframes tw{0%,100%{transform:scale(.4);opacity:.2}50%{transform:scale(1.1);opacity:1}}'
star = lambda x, y, s=1, c='s1': f'<g transform="translate({x} {y}) scale({s})"><path class="{c}" d="M0 -9l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#FFD25A" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"/></g>'
def house(x, y, w=110, h=80, wall='#FFF1D6', roof='#E58E73', door=True):
    d = f'<rect x="{x+w/2-13}" y="{y+h-40}" width="26" height="40" rx="4" fill="#B97A57"/>' if door else ''
    return f'<g {SW}><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{wall}"/><path d="M{x-12} {y+4}L{x+w/2} {y-44}L{x+w+12} {y+4}Z" fill="{roof}"/>{d}</g>'

# U1-01 hit the road
car = f'''<g {SW}><path d="M-70 0V-30Q-68 -40 -56 -40H-40L-26 -66H34L52 -40H66Q74 -38 74 -28V0Z" fill="#F28B82"/>
<path d="M-20 -60H4V-42H-32Z M10 -60H30L44 -42H10Z" fill="#CFE8F5"/></g>
{kid(-34,-78,.34,fill='#F7D774',hair=0,hc=0,eyes='happy',mouth='grin',arms=False,legs=False,slot=1)}
{kid(-2,-78,.34,fill='#A9D8C4',hair=2,hc=3,eyes='happy',mouth='smile',arms=False,legs=False,slot=2)}
<path d="M-70 -14H74" stroke="{I}" stroke-width="2"/>{wheel(-40,0)}{wheel(44,0)}'''
svg('U1-01', 'A car with students drives off from a house; a road sign says Lake Balaton 120 km', '#E6F2FB', f"""
{cloud(40,40,.8)}{cloud(260,26,.7,cls='cl')}
{house(28,150,100,90)}
<rect x="0" y="240" width="400" height="60" fill="#B8BEC9"/><path d="M0 240H400" stroke="{I}" stroke-width="2.6"/><path d="M0 270H400" stroke="#fff" stroke-width="4" stroke-dasharray="20 16"/>
<g {SW}><path d="M346 244V150" stroke-width="5"/><path d="M296 120H384L396 136L384 152H296Z" fill="#5FA46F"/></g>
<text x="340" y="134" text-anchor="middle" {FONT} font-size="13" fill="#fff">Lake Balaton</text><text x="340" y="148" text-anchor="middle" {FONT} font-size="11" fill="#fff">120 km</text>
<g class="a drive"><g transform="translate(0 266)"><g class="a dust" fill="#E6DCCB" stroke="{I}" stroke-width="2"><circle cx="-84" cy="-8" r="9"/><circle cx="-98" cy="-14" r="6"/></g>{car}</g></g>
""", """
.drive{animation:dv 4.5s ease-in infinite}
@keyframes dv{0%,12%{transform:translateX(170px)}85%{transform:translateX(560px)}86%,100%{transform:translateX(560px);opacity:0}}
.dust{transform-box:fill-box;transform-origin:100% 50%;animation:ds .6s ease-out infinite}@keyframes ds{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.4);opacity:0}}
""" + SPIN)

# U1-02 travel light
suit = lambda x, c: f'<g {SW}><rect x="{x}" y="174" width="54" height="66" rx="8" fill="{c}"/><path d="M{x+20} 174v-10h14v10" fill="none"/><circle cx="{x+10}" cy="242" r="4" fill="{I}"/><circle cx="{x+44}" cy="242" r="4" fill="{I}"/></g>'
blob = lambda x, c: f'<g {SW}><path d="M{x} 244V160Q{x} 140 {x+20} 140Q{x+40} 140 {x+40} 160V244Z" fill="{c}"/><circle cx="{x+14}" cy="160" r="2.6" fill="{I}"/><circle cx="{x+26}" cy="160" r="2.6" fill="{I}"/><path d="M{x+14} 172q6 -4 12 0" fill="none"/><path d="M{x+40} 190L{x+52} 196"/></g>'
svg('U1-02', 'The mascot skips along with a tiny backpack past people dragging huge suitcases', '#FFF4E3', f"""
{GROUND('#EADCC6',244)}
<g class="a puff">{blob(250,'#C9D3E2')}{suit(292,'#8E9BB8')}<g class="a sw1" fill="#BFE7FA" stroke="{I}" stroke-width="1.6"><path d="M246 140q-5 8 0 11q5 -3 0 -11z"/></g></g>
<g class="a puff2">{blob(310+30,'#E9C9B5')}</g>
<g class="a skip">{mas(60,gy(1.05),1.05,eyes='happy',mouth='grin',extra='<rect x="64" y="66" width="18" height="22" rx="5" fill="#F7D774"/><path d="M66 66q7 -8 14 0" fill="none"/>')}</g>
""", """
.skip{animation:sk .9s ease-in-out infinite}@keyframes sk{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
.puff{animation:pf 2.4s ease-in-out infinite}.puff2{animation:pf 2.4s ease-in-out infinite;animation-delay:-1.2s}
@keyframes pf{0%,100%{transform:translateX(0)}50%{transform:translateX(-6px)}}
.sw1{animation:sw 1.2s linear infinite}@keyframes sw{0%{transform:translateY(0);opacity:1}100%{transform:translateY(20px);opacity:0}}
""")

# U1-03 off the beaten track
crowd = ''.join(f'<g {SW}><circle cx="{x}" cy="{y}" r="9" fill="{c}"/><path d="M{x-9} {y+26}Q{x} {y+6} {x+9} {y+26}Z" fill="{c}"/></g>' for x, y, c in [(28,186,'#C9D3E2'),(48,180,'#E9C9B5'),(66,190,'#D9D3E0'),(86,182,'#C9D3E2'),(40,206,'#E9C9B5'),(76,208,'#D9D3E0')])
svg('U1-03', 'A crowded tourist path on one side; students take a small grassy path to a quiet waterfall', '#E3F1E6', f"""
<path d="M260 0H400V180Q360 170 330 182L300 170Z" fill="#9FBF8E" stroke="{I}" stroke-width="2.6"/>
<rect x="318" y="40" width="40" height="150" fill="#BFE7FA" stroke="{I}" stroke-width="2.6"/><g class="a fall" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M328 50v40M338 80v40M348 60v40"/></g>
<ellipse cx="338" cy="196" rx="54" ry="14" fill="#BFE7FA" stroke="{I}" stroke-width="2.6"/>
{GROUND('#CFE3C3',236)}
<path d="M0 236L110 236L90 300H0Z" fill="#D9C7AE" stroke="{I}" stroke-width="2.6"/>
{crowd}
<path d="M150 300Q170 260 230 250T330 214" fill="none" stroke="#B5D69F" stroke-width="16" stroke-linecap="round"/>
{kid(170,gy(.62,250),.62,fill='#F7D774',hair=1,hc=1,eyes='right',mouth='smile',slot=1)}
{kid(226,gy(.58,240),.58,fill='#C3B0EA',hair=0,hc=3,eyes='right',mouth='grin',slot=2)}
<g class="a birds" fill="none" stroke="{I}" stroke-width="2.2" stroke-linecap="round"><path class="b1" d="M300 120q6 -6 12 0q6 -6 12 0"/><path class="b2" d="M350 140q5 -5 10 0q5 -5 10 0"/></g>
""", """
.fall{animation:fl .8s linear infinite}@keyframes fl{0%{transform:translateY(-10px);opacity:0}50%{opacity:1}100%{transform:translateY(20px);opacity:0}}
.b1,.b2{transform-box:fill-box;animation:by 3s ease-out infinite}.b2{animation-delay:-1s}
@keyframes by{0%{transform:translate(0,40px);opacity:0}20%{opacity:1}100%{transform:translate(30px,-90px);opacity:0}}
""")

# U1-04 catch the travel bug
globe = lambda cx: f'<g class="a gl"><circle cx="{cx}" cy="58" r="7" fill="#9FD3E8" stroke="{I}" stroke-width="1.6"/><path d="M{cx-4} 54q3 2 2 5q-3 1 -3 4M{cx+3} 53q-2 4 2 6" stroke="#5FA46F" stroke-width="2" fill="none"/></g>'
svg('U1-04', 'A cute bug with a tiny suitcase lands on the mascot nose; the mascot eyes turn into globes', '#F2EEFB', f"""
{GROUND('#E2DAF1',244)}
<g transform="translate(110 {gy(1.4)}) scale(1.4)">
{mas(0,0,1,eyes='wide',mouth='o')}
<g class="glo">{globe(40)}{globe(60)}</g>
</g>
<g class="a fly"><g transform="translate(176 126)" {SW}>
<ellipse cx="0" cy="0" rx="13" ry="10" fill="#F28B82"/><path d="M0 -10V10" stroke-width="1.8"/><circle cx="-5" cy="-3" r="2" fill="{I}"/><circle cx="5" cy="3" r="2" fill="{I}"/>
<circle cx="14" cy="-4" r="6" fill="{I}"/><path d="M16 -10l4 -8M12 -10l0 -9" stroke-width="1.8"/>
<g class="a wing"><ellipse cx="-4" cy="-12" rx="9" ry="5" fill="#fff" opacity=".85"/></g>
<rect x="-14" y="8" width="12" height="9" rx="2" fill="#F7D774" stroke-width="1.8"/><path d="M-11 8v-3h6v3" fill="none" stroke-width="1.6"/></g></g>
""", """
.fly{animation:fy 4s ease-in-out infinite}
@keyframes fy{0%{transform:translate(160px,-110px)}40%,100%{transform:translate(0,0)}}
.wing{transform-box:fill-box;transform-origin:50% 100%;animation:wg .15s linear infinite alternate}@keyframes wg{to{transform:scaleY(.4)}}
.glo{animation:go 4s ease-in-out infinite}@keyframes go{0%,45%{opacity:0}55%,100%{opacity:1}}
.gl{transform-box:fill-box;transform-origin:50% 50%;animation:rot 3s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
""")

# U1-05 a home from home
svg('U1-05', 'The mascot lies in a hostel bed with its own slippers and teddy bear; tea steams on the bedside table', '#FBEFE6', f"""
<rect x="0" y="0" width="400" height="300" fill="#FBEFE6"/>
<rect x="40" y="34" width="80" height="60" rx="6" fill="#CFE8F5" stroke="{I}" stroke-width="2.6"/><path d="M80 34V94M40 64H120" stroke="{I}" stroke-width="2"/>
<rect x="0" y="250" width="400" height="50" fill="#E3CDB6"/><path d="M0 250H400" stroke="{I}" stroke-width="2.6"/>
<g {SW}><rect x="70" y="150" width="230" height="56" rx="10" fill="#9FD3E8"/><path d="M70 150V110M300 160V128" stroke-width="7"/><path d="M70 206V250M300 206V250" stroke-width="7"/></g>
<g transform="translate(96 88)">{mas(0,0,.9,eyes='sleepy',mouth='smile',arms=False)}</g>
<path d="M140 150Q200 128 300 150V206H140Z" fill="#F4AFC4" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/><path d="M160 164q20 -6 40 0M220 164q20 -6 40 0" stroke="#fff" stroke-width="2.4" fill="none"/>
<g transform="translate(232 112)" {SW}><circle r="12" fill="#C9A27E"/><circle cx="-10" cy="-10" r="5" fill="#C9A27E"/><circle cx="10" cy="-10" r="5" fill="#C9A27E"/><circle cx="-4" cy="-2" r="1.6" fill="{I}"/><circle cx="4" cy="-2" r="1.6" fill="{I}"/><ellipse cy="26" rx="14" ry="15" fill="#C9A27E"/></g>
<g {SW}><path d="M110 250q-4 -10 10 -10h16q6 0 6 10Z" fill="#F7D774"/><path d="M150 250q-4 -10 10 -10h16q6 0 6 10Z" fill="#F7D774"/></g>
<g {SW}><rect x="318" y="180" width="60" height="70" fill="#C9A27E"/><path d="M334 180v-18h20v18" fill="#fff"/><path d="M354 166q10 0 8 8q-2 4 -8 4" fill="none"/></g>
<g class="a steam" fill="none" stroke="#B8A8C8" stroke-width="2.6" stroke-linecap="round"><path class="st1" d="M340 154q-6 -8 0 -16q6 -8 0 -16"/><path class="st2" d="M350 156q-6 -8 0 -16q6 -8 0 -16"/></g>
""", """
.st1,.st2{transform-box:fill-box;animation:sm 2.6s ease-in-out infinite}.st2{animation-delay:-1.3s}
@keyframes sm{0%{transform:translateY(6px);opacity:0}40%{opacity:1}100%{transform:translateY(-14px);opacity:0}}
""")

# U1-06 get away from it all
phone = f'<rect x="-8" y="-14" width="16" height="28" rx="4" fill="#4A3F55" stroke="{I}" stroke-width="2.2"/><rect x="-5" y="-10" width="10" height="17" fill="#9FD3E8"/>'
book = f'<path d="M-14 -8L0 -4L14 -8V10L0 14L-14 10Z" fill="#F28B82" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -4V14" stroke="{I}" stroke-width="1.8"/>'
clock = f'<circle r="12" fill="#F7D774" stroke="{I}" stroke-width="2.2"/><path d="M0 -6V0L5 3" stroke="{I}" stroke-width="2" fill="none"/><circle cx="-10" cy="-11" r="4" fill="#F7D774" stroke="{I}" stroke-width="1.8"/><circle cx="10" cy="-11" r="4" fill="#F7D774" stroke="{I}" stroke-width="1.8"/>'
svg('U1-06', 'Phones, books and alarm clocks fly away while students stretch on a mountain top', '#E6F0FA', f"""
{sun(330,70,22)}
<path d="M0 300V250L60 210L110 236L200 130L300 236L340 214L400 250V300Z" fill="#A9C79A" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M182 150L200 130L218 150L208 146L200 152L192 146Z" fill="#fff" stroke="{I}" stroke-width="2"/>
<g class="a o1"><g transform="translate(150 100)">{phone}</g></g>
<g class="a o2"><g transform="translate(250 96)">{book}</g></g>
<g class="a o3"><g transform="translate(200 70)">{clock}</g></g>
<g class="a str1">{kid(146,gy(.62,156),.62,fill='#F7D774',hair=0,hc=1,eyes='closed',mouth='smile',arms='<path d="M18 80C8 66 8 50 14 38"/><path d="M82 80C92 66 92 50 86 38"/>',slot=1)}</g>
<g class="a str2">{kid(196,gy(.6,156),.6,fill='#A9D8C4',hair=2,hc=0,eyes='happy',mouth='grin',arms='<path d="M18 80C8 66 8 50 14 38"/><path d="M82 80C92 66 92 50 86 38"/>',slot=2)}</g>
""", """
.o1,.o2,.o3{transform-box:fill-box;transform-origin:50% 50%;animation:aw 4s ease-in infinite}
.o2{animation-delay:-1.3s}.o3{animation-delay:-2.6s}
@keyframes aw{0%{transform:translate(0,30px) scale(1);opacity:0}15%{opacity:1}100%{transform:translate(var(--x,0),-120px) scale(.2);opacity:0}}
.o1{--x:-120px}.o2{--x:120px}.o3{--x:20px}
.str1,.str2{transform-box:fill-box;transform-origin:50% 100%;animation:sr 2s ease-in-out infinite}
@keyframes sr{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.06)}}
""")

# U1-07 the middle of nowhere
svg('U1-07', 'A tiny tent with the mascot on a huge empty plain next to a blank sign; a tumbleweed rolls past', '#FFF2DC', f"""
<rect x="0" y="0" width="400" height="300" fill="#FFF2DC"/>{sun(70,60,18)}
<rect x="0" y="196" width="400" height="104" fill="#EAD7A8"/><path d="M0 196H400" stroke="{I}" stroke-width="2.6"/>
<g {SW}><path d="M210 200L240 160L270 200Z" fill="#F28B82"/><path d="M240 160V200" stroke-width="2"/><path d="M234 200L240 184L246 200Z" fill="#4A3F55"/></g>
{mas(278,gy(.42,202),.42,eyes='side',mouth='flat')}
<g {SW}><path d="M140 204V160" stroke-width="4"/><rect x="112" y="140" width="56" height="26" rx="4" fill="#C9A27E"/></g>
<text x="140" y="158" text-anchor="middle" {FONT} font-size="14" fill="#fff">???</text>
<g class="a tw"><g transform="translate(0 226)"><g class="a twr" fill="none" stroke="#9C7A4E" stroke-width="2.4" stroke-linecap="round"><circle r="16"/><path d="M-12 -8Q4 -2 10 10M-14 4Q0 -10 12 -6M-4 -14Q-2 2 6 14"/></g></g></g>
""", """
.tw{animation:tm 6s linear infinite}@keyframes tm{0%{transform:translateX(-30px)}100%{transform:translateX(440px)}}
.twr{transform-box:fill-box;transform-origin:50% 50%;animation:rot 1.2s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
""")

# U1-08 a round trip
svg('U1-08', 'A train goes from city A to city B and back on a circle-shaped track', '#EAF4EE', f"""
<ellipse cx="200" cy="158" rx="150" ry="96" fill="none" stroke="#8E7A66" stroke-width="12"/>
<ellipse cx="200" cy="158" rx="150" ry="96" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 10"/>
<g {SW}><rect x="24" y="118" width="26" height="40" fill="#C9D3E2"/><rect x="44" y="100" width="22" height="58" fill="#E9C9B5"/><rect x="16" y="140" width="16" height="18" fill="#D9D3E0"/></g>
<circle cx="42" cy="186" r="15" fill="#FFD25A" stroke="{I}" stroke-width="2.6"/><text x="42" y="192" text-anchor="middle" {FONT} font-size="16" fill="{I}">A</text>
<g {SW}><rect x="338" y="118" width="26" height="40" fill="#E9C9B5"/><rect x="356" y="104" width="22" height="54" fill="#C9D3E2"/><rect x="330" y="140" width="14" height="18" fill="#D9D3E0"/></g>
<circle cx="356" cy="186" r="15" fill="#FFD25A" stroke="{I}" stroke-width="2.6"/><text x="356" y="192" text-anchor="middle" {FONT} font-size="16" fill="{I}">B</text>
<g class="a orbit"><g transform="translate(200 62)" {SW}><rect x="-28" y="-14" width="40" height="26" rx="6" fill="#F28B82"/><rect x="-22" y="-9" width="10" height="9" fill="#CFE8F5"/><rect x="-8" y="-9" width="10" height="9" fill="#CFE8F5"/><path d="M12 12V-4H24Q30 -4 30 4V12Z" fill="#F28B82"/><rect x="16" y="-20" width="7" height="10" fill="#4A3F55"/><circle cx="-18" cy="14" r="4" fill="{I}"/><circle cx="2" cy="14" r="4" fill="{I}"/><circle cx="22" cy="14" r="4" fill="{I}"/></g></g>
""", """
.orbit{offset-path:path('M200 62A150 96 0 1 1 199.9 62');offset-rotate:auto;animation:or 6s linear infinite}
.orbit>g{transform:translate(0,0)!important}
@keyframes or{to{offset-distance:100%}}
""")

# U1-09 go sightseeing
svg('U1-09', 'Students with cameras in front of Big Ben and a red double-decker bus; camera flashes go off', '#E6F0FA', f"""
{cloud(260,30,.7)}
<g {SW}><rect x="60" y="40" width="54" height="196" fill="#E8C98C"/><path d="M56 40L87 0L118 40Z" fill="#9A8E74"/><circle cx="87" cy="74" r="18" fill="#FFF8E6"/><path d="M87 64V74L94 78" fill="none" stroke-width="2.2"/><path d="M70 110h34M70 140h34M70 170h34M70 200h34" stroke-width="2"/></g>
{GROUND('#B8BEC9',236)}
<g {SW}><rect x="150" y="150" width="140" height="80" rx="10" fill="#E04F4F"/><path d="M150 190H290" stroke-width="2"/>{''.join(f'<rect x="{x}" y="158" width="22" height="22" rx="3" fill="#CFE8F5"/><rect x="{x}" y="198" width="22" height="18" rx="3" fill="#CFE8F5"/>' for x in (160,190,220,250))}</g>
{wheel(178,232,12,'w0')}{wheel(266,232,12,'w0')}
{kid(282,gy(.62,250),.62,fill='#F7D774',hair=0,hc=1,eyes='two',mouth='grin',slot=1,extra='<rect x="56" y="70" width="26" height="18" rx="4" fill="#4A3F55"/><circle cx="69" cy="79" r="5" fill="#9FD3E8"/>')}
{kid(334,gy(.6,252),.6,fill='#C3B0EA',hair=2,hc=3,eyes='happy',mouth='smile',slot=2,extra='<rect x="56" y="70" width="26" height="18" rx="4" fill="#4A3F55"/><circle cx="69" cy="79" r="5" fill="#9FD3E8"/>')}
<g fill="#FFF7B0" stroke="#E0B33A" stroke-width="2"><path class="a f1" d="M318 120l6 10 12 2-10 6 2 12-10-6-10 6 2-12-10-6 12-2z"/><path class="a f2" d="M366 132l5 8 10 2-8 5 2 10-9-5-8 5 2-10-8-5 10-2z"/></g>
""", """
.f1,.f2{transform-box:fill-box;transform-origin:50% 50%;animation:fl 1.6s ease-out infinite;opacity:0}.f2{animation-delay:-.8s}
@keyframes fl{0%,60%{transform:scale(.2);opacity:0}70%{transform:scale(1.2);opacity:1}100%{transform:scale(1.5);opacity:0}}
""")

# U1-10 live out of a suitcase
svg('U1-10', 'The mascot takes a toothbrush out of an open suitcase in a hotel room; clothes pop out', '#F3ECF8', f"""
<rect x="270" y="40" width="90" height="70" rx="6" fill="#CFE8F5" stroke="{I}" stroke-width="2.6"/><path d="M315 40V110" stroke="{I}" stroke-width="2"/>
{GROUND('#E2D2C2',244)}
<g {SW}><path d="M160 210L150 150L270 150L260 210Z" fill="#8E9BB8" transform="rotate(-8 210 210)"/><rect x="150" y="206" width="120" height="38" rx="8" fill="#8E9BB8"/><path d="M160 214h100" stroke-width="2"/></g>
<g class="a c1" {SW}><path d="M180 200l-14 -10l10 -12h12l4 6l4 -6h12l10 12l-14 10v20h-24z" fill="#F7D774"/></g>
<g class="a c2" {SW}><path d="M222 204h28l4 34h-14l-4 -20l-4 20h-14z" fill="#9FD3E8"/></g>
<g class="a c3" {SW}><circle cx="244" cy="196" r="9" fill="#F4AFC4"/><circle cx="260" cy="196" r="9" fill="#F4AFC4"/></g>
{mas(36,gy(1.05),1.05,eyes='side',mouth='smile',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C96 72 104 64 108 54"/>',flip=False)}
<g transform="translate(150 150) rotate(30)" {SW}><rect x="-3" y="0" width="6" height="40" rx="3" fill="#9FD3E8"/><rect x="-5" y="-12" width="10" height="14" rx="2" fill="#fff"/></g>
""", """
.c1,.c2,.c3{transform-box:fill-box;transform-origin:50% 100%;animation:pp 2.4s ease-in-out infinite}
.c2{animation-delay:-.8s}.c3{animation-delay:-1.6s}
@keyframes pp{0%,60%,100%{transform:translateY(0) rotate(0)}75%{transform:translateY(-24px) rotate(-8deg)}}
""")

# U1-11 on the road
sticker = lambda x, y, c: f'<circle cx="{x}" cy="{y}" r="6" fill="{c}" stroke="{I}" stroke-width="1.6"/>'
svg('U1-11', 'A van covered in stickers drives along a long road at sunset', '#FCE1C8', f"""
<rect width="400" height="300" fill="#FCE1C8"/><rect width="400" height="120" fill="#F9C9A6"/>
<g class="a set"><circle cx="300" cy="150" r="40" fill="#FFB25A" stroke="{I}" stroke-width="2.6"/></g>
<rect x="0" y="170" width="400" height="130" fill="#C99A7B"/><path d="M0 170H400" stroke="{I}" stroke-width="2.6"/>
<path d="M150 300L196 170H204L250 300Z" fill="#7A6A78" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M200 180V196M200 214V236M200 256V290" stroke="#FFE27A" stroke-width="4"/>
<g class="a bob"><g transform="translate(80 210)" {SW}><path d="M0 40V0Q0 -12 12 -12H70L90 12Q96 18 96 26V40Z" fill="#8FC7B0"/><path d="M72 -6L88 14H72Z" fill="#CFE8F5"/>
{sticker(14,6,'#F7D774')}{sticker(32,14,'#F28B82')}{sticker(50,4,'#C3B0EA')}{sticker(22,26,'#9FD3E8')}{sticker(46,26,'#F4AFC4')}<path d="M58 14l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#FFD25A" stroke-width="1.4"/></g>
{wheel(100,252,11,'wh')}{wheel(162,252,11,'wh')}</g>
""", """
.set{animation:st 8s ease-in-out infinite}@keyframes st{0%{transform:translateY(-30px)}100%{transform:translateY(40px)}}
.bob{animation:bb .5s ease-in-out infinite alternate}@keyframes bb{to{transform:translateY(-2px)}}
""" + SPIN)

# U1-12 itchy feet
svg('U1-12', 'The mascot scratches its feet while looking at a world map on the wall; sparkles jump from its feet', '#EEF3FB', f"""
<g {SW}><rect x="190" y="34" width="180" height="120" rx="6" fill="#CFE8F5"/>
<path d="M206 60q20 -10 38 4q8 18 -6 30q-20 4 -30 -10z" fill="#A9D18E"/><path d="M262 54q30 -8 48 6q10 16 -6 24q-30 8 -42 -10z" fill="#A9D18E"/><path d="M300 96q20 -2 30 12q-4 20 -22 22q-12 -14 -8 -34z" fill="#A9D18E"/><path d="M240 104q10 6 8 22q-10 8 -16 -4z" fill="#A9D18E"/></g>
<g fill="#F28B82" stroke="{I}" stroke-width="1.6"><circle cx="226" cy="74" r="4"/><circle cx="284" cy="66" r="4"/><circle cx="318" cy="112" r="4"/></g>
{GROUND('#E2DAF1',244)}
<g class="a wig">{mas(60,gy(1.1),1.1,eyes='up',mouth='smile',arms='<path d="M18 80C9 86 9 96 30 100"/><path d="M82 80C91 86 92 96 72 100"/>')}</g>
<g transform="translate(0 238)">{star(66,0,.9,'sp sp1')}{star(150,-4,.8,'sp sp2')}{star(110,-14,.7,'sp sp3')}</g>
""", """
.wig{transform-box:fill-box;transform-origin:50% 100%;animation:wg .25s ease-in-out infinite alternate}@keyframes wg{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
.sp{transform-box:fill-box;transform-origin:50% 50%;animation:jp 1.2s ease-out infinite}.sp2{animation-delay:-.4s}.sp3{animation-delay:-.8s}
@keyframes jp{0%{transform:translateY(0) scale(.3);opacity:0}30%{opacity:1}100%{transform:translateY(-40px) scale(1);opacity:0}}
""")

# U1-13 a change of scenery
city = f'<g {SW}><rect x="0" y="0" width="400" height="300" fill="#D3D6DE"/>{"".join(f"<rect x={chr(34)}{x}{chr(34)} y={chr(34)}{y}{chr(34)} width={chr(34)}{w}{chr(34)} height={chr(34)}{244-y}{chr(34)} fill={chr(34)}#A7ADBA{chr(34)}/>" for x,y,w in [(10,80,60),(80,40,50),(140,110,50),(250,60,60),(320,100,70)])}<rect x="0" y="244" width="400" height="56" fill="#9097A4"/></g>'
lake = f'<g {SW}><rect x="0" y="0" width="400" height="300" fill="#DFF1F8"/><path d="M0 200L80 120L150 190L230 100L320 180L400 130V244H0Z" fill="#A9D18E"/><rect x="0" y="244" width="400" height="56" fill="#9FD3E8"/></g>'
svg('U1-13', 'The background behind the mascot slides from a grey city to a green lake like a theatre set', '#DFF1F8', f"""
{lake}
<g class="a slide">{city}</g>
<path d="M0 0H400V22Q300 40 200 22Q100 40 0 22Z" fill="#C94B5B" stroke="{I}" stroke-width="2.6"/>
<rect x="120" y="230" width="160" height="22" rx="6" fill="#C9A27E" stroke="{I}" stroke-width="2.6"/>
{mas(150,gy(1,232),1,eyes='happy',mouth='grin')}
""", """
.slide{animation:sl 6s ease-in-out infinite}
@keyframes sl{0%,25%{transform:translateX(0)}50%,80%{transform:translateX(-410px)}100%{transform:translateX(0)}}
""")

# U1-15 go the extra mile
runner = f'''<g {SW}><circle cx="0" cy="0" r="10" fill="#E9C9B5"/><path d="M0 10V38M0 18L-14 30M0 18L14 24M0 38L-12 56M0 38L12 54" fill="none" stroke-width="4"/></g>'''
svg('U1-15', 'A runner crosses the finish line and keeps running to help another runner; a +1 mile sign appears', '#EAF6EC', f"""
{GROUND('#CFE3C3',244)}
<g {SW}><path d="M120 244V120M180 244V120" stroke-width="5"/><rect x="116" y="110" width="68" height="20" fill="#fff"/></g>
<text x="150" y="125" text-anchor="middle" {FONT} font-size="12" fill="{I}">FINISH</text>
<g class="a tired">{mas(290,gy(.75),.75,fill='#F4AFC4',eyes='sleepy',mouth='o',extra='<path d="M80 40q-5 8 0 11q5 -3 0 -11z" fill="#BFE7FA"/>')}</g>
<g class="a run">{mas(0,gy(.9),.9,eyes='right',mouth='grin',arms='<path d="M18 80C6 74 2 66 4 58"/><path d="M82 80C94 86 98 92 96 98"/>')}</g>
<g class="a plus"><rect x="300" y="60" width="86" height="34" rx="17" fill="#FFD25A" stroke="{I}" stroke-width="2.6"/><text x="343" y="83" text-anchor="middle" {FONT} font-size="16" fill="{I}">+1 mile</text></g>
""", """
.run{animation:rn 5s ease-in-out infinite}@keyframes rn{0%{transform:translateX(20px)}60%,100%{transform:translateX(200px)}}
.tired{transform-box:fill-box;transform-origin:50% 100%;animation:td 5s ease-in-out infinite}@keyframes td{0%,55%{transform:rotate(12deg)}70%,100%{transform:rotate(0)}}
.plus{transform-box:fill-box;transform-origin:50% 50%;animation:pl 5s ease-in-out infinite}@keyframes pl{0%,60%{transform:scale(0);opacity:0}70%{transform:scale(1.15);opacity:1}80%,100%{transform:scale(1);opacity:1}}
""")

# U1-14 bon voyage
svg('U1-14', 'Students wave at a ship leaving the harbour; paper hats fly into the air', '#E3F0FB', f"""
{cloud(30,30,.7)}
<rect x="0" y="170" width="400" height="130" fill="#9FD3E8"/><path d="M0 170H400" stroke="{I}" stroke-width="2.6"/>
<g class="a ship"><g {SW}><path d="M200 170L210 196H330L344 170Z" fill="#fff"/><rect x="226" y="144" width="80" height="26" fill="#F28B82"/><rect x="252" y="118" width="22" height="26" fill="#F7D774"/><circle cx="244" cy="157" r="4" fill="#CFE8F5"/><circle cx="264" cy="157" r="4" fill="#CFE8F5"/><circle cx="284" cy="157" r="4" fill="#CFE8F5"/></g></g>
<path d="M0 230H170V300H0Z" fill="#C9A27E" stroke="{I}" stroke-width="2.6"/>
<g class="a wave1">{kid(14,gy(.6,236),.6,fill='#F7D774',hair=0,hc=1,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 64 96 52 94 40"/>',slot=1)}</g>
<g class="a wave2">{kid(84,gy(.6,236),.6,fill='#A9D8C4',hair=2,hc=3,eyes='happy',mouth='smile',arms='<path d="M18 76C8 64 4 52 6 40"/><path d="M82 80C91 86 91 92 84 96"/>',slot=2)}</g>
<g class="a hat1"><path d="M60 120L74 100L88 120Z" fill="#fff" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/></g>
<g class="a hat2"><path d="M110 110L124 90L138 110Z" fill="#F4AFC4" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/></g>
""", """
.ship{animation:sh 7s linear infinite}@keyframes sh{0%{transform:translateX(0)}100%{transform:translateX(220px)}}
.wave1,.wave2{transform-box:fill-box;transform-origin:50% 100%;animation:wv .6s ease-in-out infinite alternate}.wave2{animation-delay:-.3s}
@keyframes wv{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.hat1,.hat2{transform-box:fill-box;transform-origin:50% 50%;animation:ht 2.4s ease-out infinite}.hat2{animation-delay:-1.2s}
@keyframes ht{0%{transform:translateY(40px) rotate(0);opacity:0}20%{opacity:1}100%{transform:translateY(-60px) rotate(220deg);opacity:0}}
""")
print('U1 done')
