import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
BIGCLOUD='M30 58C14 58 10 34 30 30C30 10 58 4 70 18C80 0 120 2 126 22C140 6 176 10 178 30C192 18 226 22 228 40C244 26 284 30 286 48C300 38 336 40 340 56C362 52 378 64 372 76C364 84 40 84 30 76C22 70 22 62 30 58Z'
# U4-02 every cloud has a silver lining
svg('U4-02','A dark cloud with a shining silver edge; the mascot under it smiles','#B9C6DA',f"""
{GROUND('#CFE3C3',240)}
<g transform="translate(40 20) scale(.82 1.3)">
<path d="{BIGCLOUD}" fill="#7C869B" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/>
<path d="{BIGCLOUD}" fill="none" stroke="#D5DDE8" stroke-width="7" stroke-linejoin="round"/>
<path class="lining" d="{BIGCLOUD}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-dasharray="90 870"/>
<path d="{BIGCLOUD}" fill="none" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/>
</g>
{mas(144,126,1.12,eyes='up',mouth='smile')}
""","""
.lining{animation:shim 3s linear infinite}
@keyframes shim{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-960}}
""")

# U4-03 a storm in a teacup
svg('U4-03','A tiny storm with lightning inside a teacup on a table; the mascot looks at it with a magnifying glass','#F6EFE6',f"""
<rect x="0" y="226" width="400" height="74" fill="#C9A27E"/><path d="M0 226H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="270" cy="226" rx="70" ry="10" fill="#FBF6EC"/>
<path d="M220 160H320C320 200 300 220 270 220C240 220 220 200 220 160Z" fill="#9FD3E8"/><path d="M320 172c22 0 22 30 -4 30" fill="none"/>
<ellipse cx="270" cy="160" rx="50" ry="9" fill="#C9875A"/>
<g class="a splash" fill="#C9875A"><circle cx="234" cy="150" r="4"/><circle cx="306" cy="148" r="3.5"/></g>
</g>
<g class="a storm">
<path d="M236 120C226 120 224 106 236 104C236 92 252 88 258 96C262 86 282 88 284 98C296 94 306 104 300 114C298 118 240 120 236 120Z" fill="#7C869B" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M262 120l-8 16h10l-8 16" fill="none" stroke="#FFD25A" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>
<g stroke="#6E9CCB" stroke-width="2.4" stroke-linecap="round"><path d="M244 126v6M284 126v6"/></g>
</g>
{mas(40,124,1.12,eyes='wide',mouth='o',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C96 70 104 66 112 60"/>',extra='<g transform="translate(118 48)"><circle r="16" fill="rgba(191,231,250,.45)" stroke-width="3"/><path d="M-10 12l-8 10" stroke-width="5"/></g>')}
""","""
.storm{transform-box:fill-box;transform-origin:50% 100%;animation:wig 1.6s ease-in-out infinite}
@keyframes wig{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-2px)}}
.splash circle{transform-box:fill-box;animation:spl 1.6s ease-out infinite}
@keyframes spl{0%{transform:translateY(0);opacity:1}60%{transform:translateY(-12px);opacity:1}100%{transform:translateY(0);opacity:0}}
""")

# U4-04 break the ice
svg('U4-04','Two students stand on a frozen lake; the ice cracks between them and they shake hands, smiling','#E3F1FA',f"""
<path d="M0 150C60 140 120 146 200 142C280 138 340 146 400 144V300H0Z" fill="#CFE3C3" stroke="{I}" stroke-width="2.6"/>
<ellipse cx="200" cy="236" rx="196" ry="56" fill="#D6EEF8" stroke="{I}" stroke-width="2.6"/>
<g fill="#fff" opacity=".7"><ellipse cx="120" cy="250" rx="30" ry="4"/><ellipse cx="290" cy="222" rx="24" ry="3"/></g>
<path class="crack" d="M200 186L190 206L208 222L194 242L206 262L198 286" fill="none" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="120" />
{kid(90,118,1.05,fill='#F4AFC4',hair=2,hc=3,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C92 80 98 78 104 74"/>',slot=1)}
{kid(206,118,1.05,fill='#9FD3E8',hair=1,hc=1,eyes='happy',mouth='grin',flip=True,arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C92 80 98 78 104 74"/>',slot=2)}
<g class="a shake"><circle cx="200" cy="196" r="7" fill="#FFF6EA" stroke="{I}" stroke-width="2.4"/></g>
""","""
.crack{animation:cr 4s ease-out infinite}
@keyframes cr{0%{stroke-dashoffset:120}40%,100%{stroke-dashoffset:0}}
.shake{transform-box:fill-box;animation:sh 4s ease-in-out infinite}
@keyframes sh{0%,45%{transform:translateY(0)}52%{transform:translateY(-5px)}59%{transform:translateY(4px)}66%{transform:translateY(-5px)}73%,100%{transform:translateY(0)}}
""")

# U4-05 the calm before the storm
def house(x,c): return f'<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="{x}" y="170" width="60" height="70" fill="{c}"/><path d="M{x-6} 172L{x+30} 140L{x+66} 172Z" fill="#D9675F"/><rect x="{x+22}" y="206" width="16" height="34" fill="#8A5A3B"/><rect x="{x+8}" y="182" width="14" height="14" fill="#FFF3B0"/><rect x="{x+38}" y="182" width="14" height="14" fill="#FFF3B0"/></g>'
def tree(x): return f'<g stroke="{I}" stroke-width="2.6"><rect x="{x-4}" y="196" width="8" height="44" fill="#C9A27E"/><circle cx="{x}" cy="186" r="20" fill="#A9D18E"/></g>'
svg('U4-05','A quiet street with still trees; a huge dark cloud is coming from the edge of the picture','#EAF2FA',f"""
<rect x="0" y="240" width="400" height="60" fill="#B8BEC9"/><path d="M0 240H400" stroke="{I}" stroke-width="2.6"/><path d="M0 270H400" stroke="#fff" stroke-width="3" stroke-dasharray="20 16"/>
{house(40,'#F7D774')}{tree(130)}{house(170,'#9FD3E8')}{tree(258)}{house(290,'#F4AFC4')}
<g transform="translate(330 180)">{mas(0,0,.5,eyes='up',mouth='flat')}</g>
<g class="a incoming"><path d="M420 20C380 10 350 30 352 54C330 54 318 76 336 90C326 108 350 124 372 116C380 130 410 130 420 120Z" fill="#5E6678" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/></g>
""","""
.incoming{animation:inc 4s ease-in-out infinite alternate}
@keyframes inc{0%{transform:translateX(30px)}100%{transform:translateX(-90px) scale(1)}}
""")

# U4-06 once in a blue moon
svg('U4-06','A big blue moon in the night sky; the mascot on a roof stares at it with wide eyes','#25294A',f"""
<rect width="400" height="300" rx="28" fill="#2E3460"/>
<g class="a glow"><circle cx="290" cy="90" r="64" fill="#8FB8E0" opacity=".25"/></g>
<circle cx="290" cy="90" r="46" fill="#8FB8E0" stroke="{I}" stroke-width="2.6"/><g fill="#6E9CCB"><circle cx="276" cy="80" r="8"/><circle cx="304" cy="104" r="6"/><circle cx="300" cy="72" r="4"/></g>
<g class="a twinkle" fill="#FFE9A8" stroke="{I}" stroke-width="1.6" stroke-linejoin="round"><path d="M80 50l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
<g fill="#FFE9A8"><circle cx="160" cy="40" r="2"/><circle cx="200" cy="120" r="1.6"/><circle cx="370" cy="180" r="1.6"/><circle cx="40" cy="120" r="1.6"/></g>
<path d="M0 230L120 170L240 230Z" fill="#9A5B4E" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<rect x="20" y="226" width="200" height="74" fill="#C9875A" stroke="{I}" stroke-width="2.6"/><rect x="60" y="246" width="26" height="26" fill="#FFF3B0" stroke="{I}" stroke-width="2.4"/>
<rect x="150" y="150" width="20" height="40" fill="#9A5B4E" stroke="{I}" stroke-width="2.6"/>
<g transform="translate(78 108) rotate(-14)">{mas(0,0,.82,eyes='wide',mouth='o',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C92 74 96 66 96 60"/>')}</g>
""","""
.glow{transform-box:fill-box;transform-origin:50% 50%;animation:gl 4s ease-in-out infinite}
@keyframes gl{0%,100%{transform:scale(.95);opacity:.6}50%{transform:scale(1.08);opacity:1}}
.twinkle{transform-box:fill-box;transform-origin:50% 50%;animation:tw 3s ease-in-out infinite}
@keyframes tw{0%,100%{transform:scale(.6)}50%{transform:scale(1.15)}}
""")

# U4-07 the tip of the iceberg
svg('U4-07','An iceberg in the sea: a small tip above the water with the mascot on top, and a giant part under the water','#E3F1FA',f"""
<rect x="0" y="110" width="400" height="190" fill="#4F86B8"/>
<path d="M150 116L180 76L222 70L250 116Z" fill="#fff" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M150 116L60 200L90 290L310 292L350 200L250 116Z" fill="#BFE0F2" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" opacity=".95"/>
<path d="M120 170l30 10M280 200l30 -6M200 240l40 10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
<g transform="translate(168 6)">{mas(0,0,.72,eyes='happy',mouth='smile',arms='<path d="M18 80C10 70 8 60 12 52"/><path d="M82 80C90 70 92 60 88 52"/>')}</g>
<g class="a waves"><path d="M-40 112q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
<path d="M0 110H400" stroke="{I}" stroke-width="2.2" opacity=".5"/>
""","""
.waves{animation:wv 2.4s linear infinite}@keyframes wv{0%{transform:translateX(0)}100%{transform:translateX(40px)}}
""")

# U4-08 a drop in the ocean
svg('U4-08','The mascot pours one drop from a tiny bucket into a huge ocean','#E3F1FA',f"""
<rect x="0" y="170" width="400" height="130" fill="#4F86B8"/><path d="M0 170H400" stroke="{I}" stroke-width="2.6"/>
<path d="M0 150H90Q110 150 116 170L140 300H0Z" fill="#F7D08A" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<g transform="translate(18 56)">{mas(0,0,.9,eyes='two',mouth='puff',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 72 100 70 108 72"/>',extra='<g transform="translate(108 64) rotate(40)"><path d="M-8 0h16l-3 14h-10z" fill="#F28B82" stroke-width="2"/><path d="M-8 0q8 -10 16 0" fill="none" stroke-width="1.6"/></g>')}</g>
<g class="a drop"><path d="M134 126q-5 8 0 11q5 -3 0 -11z" fill="#BFE7FA" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"/></g>
<g class="a ripple" fill="none" stroke="#fff" stroke-width="2"><ellipse cx="136" cy="176" rx="8" ry="2.5"/></g>
<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"><path d="M200 210q20 -6 40 0M300 240q20 -6 40 0M160 260q20 -6 40 0"/></g>
""","""
.drop{animation:dp 2.4s ease-in infinite}
@keyframes dp{0%{transform:translateY(0);opacity:0}10%{opacity:1}50%{transform:translateY(44px);opacity:1}55%,100%{transform:translateY(44px);opacity:0}}
.ripple ellipse{transform-box:fill-box;transform-origin:50% 50%;animation:rp 2.4s ease-out infinite}
@keyframes rp{0%,50%{transform:scale(.2);opacity:0}55%{opacity:1}100%{transform:scale(2.6);opacity:0}}
""")
