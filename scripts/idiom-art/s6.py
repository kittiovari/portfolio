import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
# U4-17 come rain or shine
wheel=lambda x: f'<g transform="translate({x} 222)"><g class="a wh"><circle r="26" fill="none" stroke="{I}" stroke-width="3"/><path d="M-26 0H26M0 -26V26M-18 -18L18 18M18 -18L-18 18" stroke="{I}" stroke-width="1.6"/></g></g>'
svg('U4-17','A student cycles to school; the picture is half rainy, half sunny','#FFF4D6',f"""
<rect x="0" y="0" width="200" height="300" fill="#C9D3E2"/>
<path d="M20 50C6 50 4 30 20 28C20 12 44 8 52 20C60 4 90 8 92 24C106 18 120 30 114 44C112 50 26 52 20 50Z" fill="#8A93A6" stroke="{I}" stroke-width="2.4"/>
<g class="a rain" stroke="#6E9CCB" stroke-width="3" stroke-linecap="round">{''.join(f'<path class="r{i%3}" d="M{x} {y}v10"/>' for i,(x,y) in enumerate([(30,70),(60,80),(90,66),(120,84),(150,70),(44,120),(100,124),(140,130),(170,110)]))}</g>
{sun(320,64,26)}<g class="a rays" stroke="#E0B33A" stroke-width="3" stroke-linecap="round"><path d="M320 24v-8M320 112v-8M280 64h-8M368 64h-8M292 36l-6-6M348 92l6 6M348 36l6-6M292 92l-6 6"/></g>
<path d="M200 0V300" stroke="{I}" stroke-width="2" stroke-dasharray="6 8" opacity=".4"/>
{GROUND('#B8BEC9',248)}
{wheel(140)}{wheel(260)}
<g stroke="{I}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M140 222L176 170H236L260 222M176 170L200 222H236L236 170M200 222l-4 -10M236 170l4 -20h14"/><path d="M168 166h18" stroke-width="5"/></g>
{kid(130,86,.9,fill='#F7D774',hair=3,hc=0,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C100 82 112 80 120 74"/>')}
""","""
.wh{transform-box:fill-box;transform-origin:50% 50%;animation:rot 1.4s linear infinite}@keyframes rot{to{transform:rotate(360deg)}}
.rain path{animation:rn 1s linear infinite;opacity:0}.r1{animation-delay:.33s!important}.r2{animation-delay:.66s!important}
@keyframes rn{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(40px);opacity:0}}
.rays{transform-box:fill-box;transform-origin:50% 50%;animation:spin 10s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
""")

# U4-18 a ray of sunshine
svg('U4-18','A student smiles and a ray of sunshine shines from them onto the mascot, who smiles back','#FFF7E6',f"""
{GROUND('#F3E6D2',244)}
<path class="ray" d="M140 160L270 140L280 220L140 190Z" fill="#FFE27A" opacity=".55"/>
<g class="a glow" fill="#FFD25A" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"><path d="M96 92l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M40 120l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
{kid(40,124,1.1,fill='#F7D774',hair=2,hc=3,eyes='happy',mouth='grin')}
{mascot(240,128,1.08,eyes='two',mouth='sad',arms=True,cls='frown')}
<g class="a turn">{mascot(240,128,1.08,eyes='happy',mouth='grin',arms='<path d="M18 80C8 70 6 60 10 50"/><path d="M82 80C92 70 94 60 90 50"/>')}</g>
""","""
.ray{animation:rb 4s ease-in-out infinite}@keyframes rb{0%,20%{opacity:.15}50%,100%{opacity:.7}}
.turn{animation:tn 4s ease-in-out infinite}@keyframes tn{0%,40%{opacity:0}55%,95%{opacity:1}100%{opacity:0}}
.frown{animation:fr 4s ease-in-out infinite}@keyframes fr{0%,40%{opacity:1}55%,95%{opacity:0}100%{opacity:1}}
.glow path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 2s ease-in-out infinite}@keyframes tw{0%,100%{transform:scale(.5)}50%{transform:scale(1.1)}}
""")

# U4-19 on cloud nine
svg('U4-19','A student relaxes on a fluffy cloud with a big number 9 on it','#E3EEFB',f"""
<g fill="#fff" opacity=".8"><ellipse cx="60" cy="60" rx="34" ry="12"/><ellipse cx="350" cy="250" rx="40" ry="12"/></g>
<g class="a float">
<g transform="translate(146 44)">{kid(0,0,1,fill='#C3E6B5',hair=0,hc=2,eyes='closed',mouth='grin',arms='<path d="M18 74C8 62 10 50 22 46"/><path d="M82 74C92 62 90 50 78 46"/>')}</g>
<path d="M90 210C60 210 54 176 84 170C82 140 120 128 140 146C152 118 210 118 222 146C240 128 290 136 286 170C318 170 320 210 290 212Z" fill="#fff" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<text x="196" y="204" text-anchor="middle" {FONT} font-size="44" fill="#6E9CCB">9</text>
</g>
""","""
.float{animation:fl 4s ease-in-out infinite}@keyframes fl{0%,100%{transform:translateY(4px)}50%{transform:translateY(-10px)}}
""")

# U4-20 go green
def binbox(x,c,label): return f'<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M{x} 170H{x+64}L{x+58} 242H{x+6}Z" fill="{c}"/><rect x="{x-4}" y="160" width="72" height="12" rx="4" fill="{c}"/><path d="M{x+20} 200l6 -10 6 10M{x+38} 196l-6 10h12" fill="none" stroke="#fff" stroke-width="2.4"/></g>'
plant=lambda x,i: f'<g transform="translate({x} 250)"><g class="a pl p{i}"><path d="M0 0V-18" stroke="#5E9A5E" stroke-width="3"/><path d="M0 -12C-10 -18 -14 -26 -8 -28C-2 -26 0 -18 0 -12ZM0 -16C10 -22 14 -30 8 -32C2 -30 0 -22 0 -16Z" fill="#A9D18E" stroke="{I}" stroke-width="1.8"/></g></g>'
svg('U4-20','Students put bottles into recycling bins; small plants grow around them','#EAF6EC',f"""
{GROUND('#CFE3C3',246)}
{binbox(170,'#6E9CCB','')}{binbox(256,'#7FA88A','')}
{plant(30,0)}{plant(150,1)}{plant(342,2)}{plant(380,3)}
{kid(30,126,1,fill='#F4AFC4',hair=2,hc=0,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C96 68 110 60 118 52"/>',slot=1)}
<g class="a bottle"><g transform="translate(150 150) rotate(30)" stroke="{I}" stroke-width="2.2"><rect x="-6" y="-4" width="12" height="28" rx="5" fill="#BFE7FA"/><rect x="-3" y="-10" width="6" height="7" rx="2" fill="#6E9CCB"/></g></g>
{kid(296,128,.95,fill='#9FD3E8',hair=1,hc=1,eyes='happy',mouth='smile',flip=True,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 70 98 64 104 56"/>',slot=2)}
""","""
.pl{transform-box:fill-box;transform-origin:50% 100%;animation:pop 4s ease-out infinite;transform:scale(0)}
.p1{animation-delay:.5s!important}.p2{animation-delay:1s!important}.p3{animation-delay:1.5s!important}
@keyframes pop{0%{transform:scale(0)}15%,85%{transform:scale(1.4)}100%{transform:scale(0)}}
.bottle{animation:drop 2s ease-in infinite}@keyframes drop{0%{transform:translate(0,0);opacity:1}60%{transform:translate(36px,10px);opacity:1}70%,100%{transform:translate(40px,30px);opacity:0}}
""")
