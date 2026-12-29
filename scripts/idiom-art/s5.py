import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
PUFF=lambda cls,x,y,r: f'<circle class="{cls}" cx="{x}" cy="{y}" r="{r}"/>'
# U4-09 hot under the collar
svg('U4-09','The mascot in a shirt and tie with red cheeks; steam rises from its collar','#FFF0E8',f"""
{GROUND('#F3D9CF',246)}
<g class="a fume">{mas(120,92,1.5,eyes='two',mouth='flat',cheeks=7,extra='<path d="M26 82L40 90L50 84L60 90L74 82L70 96H30Z" fill="#fff" stroke-width="2.2"/><path d="M46 88l4 4l4 -4l-1 4l3 14l-6 6l-6 -6l3 -14z" fill="#F28B82" stroke-width="2"/><path d="M32 48l12 4M68 48l-12 4" stroke-width="2.6"/>').replace('opacity=".45"','opacity=".85"')}</g>
<g class="a steam" fill="#fff" stroke="{I}" stroke-width="2">{PUFF('q1',172,212,8)}{PUFF('q2',228,212,8)}{PUFF('q3',166,200,5)}{PUFF('q4',234,200,5)}</g>
""","""
.fume{transform-box:fill-box;animation:sh .5s ease-in-out infinite alternate}
@keyframes sh{0%{transform:translateX(-1px)}100%{transform:translateX(1px)}}
.steam circle{transform-box:fill-box;transform-origin:50% 50%;animation:up 2s ease-out infinite;opacity:0}
.q2{animation-delay:-.5s!important}.q3{animation-delay:-1s!important}.q4{animation-delay:-1.5s!important}
@keyframes up{0%{transform:translateY(0) scale(.6);opacity:0}25%{opacity:1}100%{transform:translateY(-60px) scale(1.4);opacity:0}}
""")

# U4-10 get wind of something
svg('U4-10','A note flies on the wind right into the teacher’s ear; the mascot hides behind a balloon','#EAF3FB',f"""
{GROUND('#CFE3C3',246)}
<g stroke="#9FB4CC" stroke-width="3" stroke-linecap="round" fill="none"><path class="w1" d="M40 70q30 -14 60 0t60 0"/><path class="w2" d="M80 110q30 -14 60 0t60 0"/></g>
<path id="wind" d="M60 90C120 40 180 130 240 80C270 56 290 96 300 110" fill="none"/>
<g class="a note"><g transform="rotate(-10)"><rect x="-14" y="-10" width="28" height="20" rx="3" fill="#FFF3B0" stroke="{I}" stroke-width="2.2"/><path d="M-8 -3h16M-8 3h10" stroke="#C3B0EA" stroke-width="2"/></g></g>
{teacher(250,92,1.25,eyes='side',mouth='o',ear=True,flip=True)}
<g transform="translate(66 146)">{mas(0,0,.9,eyes='side',mouth='puff',arms=False)}</g>
<g transform="translate(30 140)"><path d="M40 70C14 70 6 40 18 22C30 4 52 4 62 22C74 40 66 70 40 70Z" fill="#F28B82" stroke="{I}" stroke-width="2.6"/><path d="M36 70l4 6l4 -6z" fill="#F28B82" stroke="{I}" stroke-width="2"/><path d="M40 76C36 90 46 100 40 130" fill="none" stroke="{I}" stroke-width="2"/><ellipse cx="28" cy="30" rx="5" ry="9" fill="#fff" opacity=".5"/></g>


""","""
.note{offset-path:path('M60 90C120 40 180 130 240 80C270 56 280 110 274 150');offset-rotate:0deg;animation:mv 3.6s ease-in-out infinite}
@keyframes mv{0%{offset-distance:0%;opacity:0}10%{opacity:1}85%{offset-distance:100%;opacity:1;transform:scale(1)}100%{offset-distance:100%;opacity:0;transform:scale(.4)}}
.w1,.w2{animation:wd 3.6s ease-in-out infinite}.w2{animation-delay:-1.8s}
@keyframes wd{0%,100%{transform:translateX(0);opacity:.4}50%{transform:translateX(16px);opacity:1}}
""")

# U4-11 steal someone's thunder
BOLT='<path d="M0 0L-26 46H-6L-20 90L28 30H8L22 0Z" fill="#FFD25A" stroke="#241422" stroke-width="2.6" stroke-linejoin="round"/>'
svg('U4-11','The mascot tiptoes away carrying a big lightning bolt, while the teacher holds an empty spotlight','#2F3557',f"""
<rect width="400" height="300" fill="#3B4270"/>
<rect x="0" y="236" width="400" height="64" fill="#8A5A3B"/><path d="M0 236H400" stroke="{I}" stroke-width="2.6"/>
<path d="M350 150L140 248H250Z" fill="#FFF3B0" opacity=".25"/>
<ellipse cx="196" cy="248" rx="56" ry="9" fill="#FFF3B0" opacity=".45"/>
{teacher(250,112,1.2,eyes='two',mouth='o',arms='<path d="M27 72C18 78 18 84 25 88"/><path d="M73 70C80 62 84 52 84 42"/>',extra='<g transform="translate(84 34) rotate(-140)"><path d="M-8 0h16l8 22h-32z" fill="#B8BEC9" stroke-width="2.4"/></g>')}
<g class="a sneak"><g transform="translate(40 118)">{mas(0,0,1.05,eyes='side',mouth='grin',arms='<path d="M18 76C10 66 12 54 20 48"/><path d="M82 76C90 66 88 54 80 48"/>').replace('<path d="M36 96v8h9v-6"','<path class="a t1" d="M36 96v8h9v-6"').replace('<path d="M55 98v6h9v-8"','<path class="a t2" d="M55 98v6h9v-8"')}<g transform="translate(52 -42) scale(.9)"><g class="a bolt">{BOLT}</g></g></g></g>
""","""
.sneak{animation:sn 3.6s ease-in-out infinite}
@keyframes sn{0%{transform:translateX(40px)}100%{transform:translateX(-10px)}}
.sneak>g>.m{animation:tip .45s ease-in-out infinite alternate}
@keyframes tip{0%{transform:translate(40px,118px) scale(1.05)}}
.bolt{transform-box:fill-box;transform-origin:50% 100%;animation:bl 1.2s ease-in-out infinite alternate}
@keyframes bl{0%{transform:rotate(-4deg)}100%{transform:rotate(4deg) scale(1.04)}}
""")

# U4-12 make headlines
svg('U4-12','A newspaper with the students’ photo under a big headline','#F6EFE6',f"""
<g transform="translate(200 150)"><g class="a paper"><g transform="translate(-150 -120)">
<rect x="0" y="0" width="300" height="240" rx="6" fill="#FBF8F2" stroke="{I}" stroke-width="2.6"/>
<text x="150" y="34" text-anchor="middle" {FONT} font-size="22" fill="{I}">THE SCHOOL TIMES</text>
<path d="M16 44H284" stroke="{I}" stroke-width="2"/>
<text x="150" y="74" text-anchor="middle" {FONT} font-size="26" fill="#D9675F">ROBOT TEAM WINS!</text>
<rect x="16" y="88" width="160" height="136" rx="4" fill="#DCEBF5" stroke="{I}" stroke-width="2.2"/>
<g transform="translate(18 124) scale(.72)">{kid(0,0,1,fill='#F4AFC4',hair=2,hc=3,eyes='happy',mouth='grin',slot=1)}</g>
<g transform="translate(88 124) scale(.72)">{kid(0,0,1,fill='#9FD3E8',hair=1,hc=1,eyes='happy',mouth='grin',slot=2)}</g>
<g stroke="#C9C2CF" stroke-width="5" stroke-linecap="round"><path d="M192 98H284M192 114H284M192 130H270M192 146H284M192 162H260M192 178H284M192 194H276M192 210H250"/></g>
</g></g></g>
""","""
.paper{animation:spin 4s ease-out infinite}
@keyframes spin{0%{transform:rotate(-540deg) scale(.1)}30%{transform:rotate(0) scale(1.05)}36%,100%{transform:rotate(0) scale(1)}}
""")

# U4-13 bad news travels fast
svg('U4-13','An envelope with wings speeds across the screen past phones and houses; the mascot runs after it','#EAF3FB',f"""
<rect x="0" y="236" width="400" height="64" fill="#B8BEC9"/><path d="M0 236H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<rect x="250" y="160" width="60" height="76" fill="#F7D774"/><path d="M244 162L280 132L316 162Z" fill="#D9675F"/><rect x="330" y="176" width="54" height="60" fill="#9FD3E8"/><path d="M324 178L357 150L390 178Z" fill="#D9675F"/>
<rect x="196" y="186" width="30" height="50" rx="6" fill="#3A2B38"/><rect x="200" y="192" width="22" height="34" rx="3" fill="#BFE7FA"/>
</g>
<g class="a env"><g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<path class="wing" d="M24 -2C10 -26 -14 -28 -20 -16C-8 -14 4 -8 14 0Z" fill="#fff"/>
<rect x="0" y="0" width="56" height="38" rx="4" fill="#FBF6EC"/><path d="M0 2L28 22L56 2" fill="none"/>
<text x="28" y="34" text-anchor="middle" {FONT} font-size="12" fill="#D9675F" stroke="none">!</text>
</g><g stroke="{I}" stroke-width="2.6" stroke-linecap="round"><path d="M-14 16h-26M-10 28h-20"/></g></g>
<g class="a runner">{mas(20,140,.95,eyes='right',mouth='open',arms='<path d="M18 80C8 84 6 90 10 96"/><path d="M82 76C92 70 98 66 104 60"/>')}</g>
""","""
.env{animation:zoom 2.6s ease-in infinite}
@keyframes zoom{0%{transform:translate(120px,100px)}100%{transform:translate(460px,60px)}}
.wing{transform-box:fill-box;transform-origin:100% 100%;animation:flap .25s ease-in-out infinite alternate}
@keyframes flap{0%{transform:scaleY(1)}100%{transform:scaleY(.4)}}
.runner{transform-box:fill-box;animation:run .35s ease-in-out infinite alternate}
@keyframes run{0%{transform:translateY(0)}100%{transform:translateY(-6px)}}
""")

# U4-14 a concrete jungle
def tower(x,w,h,c): return f'<rect x="{x}" y="{240-h}" width="{w}" height="{h}" fill="{c}" stroke="{I}" stroke-width="2.6"/>'+''.join(f'<rect x="{x+8+j*18}" y="{240-h+12+i*24}" width="10" height="12" fill="#E8EEF6" stroke="none"/>' for i in range(int((h-20)/24)) for j in range(int((w-8)/18)))
svg('U4-14','Grey skyscrapers with jungle vines; the mascot swings between buildings on a vine','#E6EEF2',f"""
{GROUND('#9AA3B0',240)}
{tower(10,80,200,'#A3ABB8')}{tower(150,70,150,'#8E97A6')}{tower(300,90,220,'#A3ABB8')}
<g fill="none" stroke="#5E9A5E" stroke-width="4" stroke-linecap="round"><path d="M30 40q10 30 0 60q-10 30 4 60"/><path d="M330 20q-12 40 4 70q12 30 -2 70"/><path d="M180 90q8 20 0 40"/></g>
<g fill="#A9D18E" stroke="{I}" stroke-width="1.8">{''.join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="4" transform="rotate({r} {x} {y})"/>' for x,y,r in [(34,64,30),(26,110,-30),(36,150,30),(326,50,-30),(340,100,30),(330,150,-30),(186,108,30)])}</g>
<g class="a swing"><path d="M200 0V120" stroke="#5E9A5E" stroke-width="4"/><g transform="translate(150 100)">{mas(0,0,1,eyes='happy',mouth='grin',arms='<path d="M18 76C24 50 40 30 48 22"/><path d="M82 76C76 50 60 30 52 22"/>')}</g></g>
""","""
.swing{transform-box:view-box;transform-origin:200px 0;animation:sw 3s ease-in-out infinite alternate}
@keyframes sw{0%{transform:rotate(22deg)}100%{transform:rotate(-22deg)}}
""")

# U4-15 weather the storm
svg('U4-15','The mascot steers a small boat on big waves, holding the wheel bravely','#5E6678',f"""
<path d="M10 40C0 20 30 6 50 20C60 0 100 4 104 26C120 14 150 24 146 44Z" fill="#7C869B" stroke="{I}" stroke-width="2.4"/>
<path d="M260 50C250 30 280 16 300 30C310 10 350 14 354 36C370 24 400 34 396 54Z" fill="#7C869B" stroke="{I}" stroke-width="2.4"/>
<g stroke="#9FB4CC" stroke-width="2.4" stroke-linecap="round"><path d="M60 70l-6 14M120 80l-6 14M300 80l-6 14M350 66l-6 14M220 60l-6 14"/></g>
<g class="a boat">
<path d="M90 190H310L280 240H120Z" fill="#F28B82" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/><path d="M110 206H294" stroke="#fff" stroke-width="3"/>
<g transform="translate(104 96)">{mas(0,0,1,eyes='right',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 76 100 76 108 78"/>',extra='<path d="M32 46l12 4M68 46l-12 4" stroke-width="2.6"/>')}</g>
<g transform="translate(222 176)" stroke="{I}" stroke-width="2.6"><path d="M0 0V16" stroke="#8A5A3B" stroke-width="5"/><circle r="14" fill="none" stroke="#8A5A3B" stroke-width="4"/><path d="M-18 0H18M0 -18V18" stroke="#8A5A3B" stroke-width="3"/><circle r="4" fill="#8A5A3B"/></g>
</g>
<path class="wave" d="M-40 230q25 -26 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V300H-40Z" fill="#4F86B8" stroke="{I}" stroke-width="2.6"/>
""","""
.boat{transform-box:fill-box;transform-origin:50% 100%;animation:rock 2.4s ease-in-out infinite}
@keyframes rock{0%,100%{transform:rotate(-6deg) translateY(4px)}50%{transform:rotate(6deg) translateY(-6px)}}
.wave{animation:wv 2.4s linear infinite}@keyframes wv{0%{transform:translateX(0)}100%{transform:translateX(50px)}}
""")

# U4-16 in hot water
svg('U4-16','The mascot sits in a big cooking pot with bubbles, looking worried','#FFF4E6',f"""
<rect x="0" y="246" width="400" height="54" fill="#E2C9A6"/><path d="M0 246H400" stroke="{I}" stroke-width="2.6"/>
<g transform="translate(140 72)">{mas(0,0,1.2,eyes='side',mouth='sad',arms=False,cls='worried',extra='<path d="M32 46l12 -4M68 46l-12 -4" stroke-width="2.4"/>')}</g>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<path d="M90 160H310L296 242H104Z" fill="#9FA8BC"/><path d="M76 168h14M310 168h14" stroke-width="7"/><path d="M84 160H316" stroke-width="3"/>
<path d="M96 160C120 146 150 164 176 154C200 146 230 164 254 154C278 146 296 158 306 160" fill="#BFE7FA"/>
</g>
<g class="a bubbles" fill="#fff" stroke="{I}" stroke-width="1.8"><circle class="b1" cx="118" cy="154" r="6"/><circle class="b2" cx="276" cy="152" r="7"/><circle class="b3" cx="230" cy="156" r="4"/></g>
""","""
.worried path,.worried circle{animation:none}
.bubbles circle{transform-box:fill-box;animation:bb 1.6s ease-out infinite;opacity:0}
.b2{animation-delay:.5s!important}.b3{animation-delay:1s!important}
@keyframes bb{0%{transform:translateY(0) scale(.5);opacity:0}30%{opacity:1}100%{transform:translateY(-36px) scale(1.1);opacity:0}}
.worried .body circle[fill="#241422"]{animation:look 2.4s ease-in-out infinite}
@keyframes look{0%,100%{transform:translateX(-3px)}50%{transform:translateX(5px)}}
""")
