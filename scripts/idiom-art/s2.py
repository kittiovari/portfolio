import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
WIN='''<path d="M18 80C10 70 8 58 12 48"/><path d="M82 80C90 70 92 58 88 48"/>'''
# U3-09 back on your feet
svg('U3-09','The mascot jumps out of bed with a plaster on its arm, arms up like a winner','#EAF3FB',f"""
<rect x="0" y="236" width="400" height="64" fill="#DCCBB8"/><path d="M0 236H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="40" y="150" width="20" height="96" rx="6" fill="#C9A27E"/><rect x="300" y="186" width="16" height="60" rx="6" fill="#C9A27E"/>
<rect x="50" y="190" width="260" height="30" rx="8" fill="#9FD3E8"/><rect x="62" y="176" width="60" height="18" rx="9" fill="#fff"/>
</g>
<g class="a blanket"><path d="M150 188C190 176 250 178 300 190L304 214C250 206 200 206 150 212Z" fill="#F7D774" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/><path d="M180 196l10 10M220 192l10 10M260 194l10 10" stroke="#E0B33A" stroke-width="3"/></g>
<g class="a jumper">{mas(150,86,1.12,eyes='happy',mouth='grin',arms=WIN,extra='<path d="M84 58l8 -6 4 5 -8 6z" fill="#F7D08A" stroke-width="1.8"/>')}</g>
<g class="a stars" fill="#FFD25A" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"><path d="M136 80l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M290 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>
""","""
.jumper{transform-box:fill-box;animation:jump 3s ease-out infinite}
@keyframes jump{0%,15%{transform:translateY(60px)}40%{transform:translateY(-10px)}55%,100%{transform:translateY(0)}}
.blanket{transform-box:fill-box;transform-origin:100% 100%;animation:bl 3s ease-out infinite}
@keyframes bl{0%,15%{transform:translate(0,0) rotate(0)}45%,100%{transform:translate(40px,8px) rotate(8deg)}}
.stars{animation:st 3s ease-out infinite}@keyframes st{0%,35%{opacity:0}50%,90%{opacity:1}100%{opacity:0}}
""")

# U3-10 no pain, no gain
DB='<g stroke="#241422" stroke-width="2.4" stroke-linejoin="round"><rect x="-22" y="-3" width="44" height="6" rx="3" fill="#B8BEC9"/><rect x="-26" y="-11" width="9" height="22" rx="3" fill="#F28B82"/><rect x="17" y="-11" width="9" height="22" rx="3" fill="#F28B82"/></g>'
svg('U3-10','A student lifts small weights; a trophy waits on a shelf behind','#FFF4E2',f"""
{GROUND('#E9D7C2',240)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="250" y="120" width="120" height="12" rx="4" fill="#C9A27E"/>
<g class="a trophy"><path d="M290 70h40v10c0 18 -8 26 -20 28c-12 -2 -20 -10 -20 -28z" fill="#FFD25A"/><path d="M290 76c-12 0 -12 16 2 16M330 76c12 0 12 16 -2 16" fill="none"/><path d="M304 106h12v6h-12zM298 112h24v8h-24z" fill="#E0B33A"/></g>
</g>
<g class="a shine" stroke="#E0B33A" stroke-width="3" stroke-linecap="round"><path d="M276 60l-8 -8M344 60l8 -8M310 50v-12"/></g>
{kid(100,126,1.1,fill='#A9D8C4',hair=1,hc=1,eyes='closed',mouth='grin',arms=False,extra='<g class="a lift" stroke-width="2.6"><path d="M18 80C6 70 2 60 2 48"/><path d="M82 80C94 70 98 60 98 48"/><g transform="translate(2 46)">'+DB+'</g><g transform="translate(98 46)">'+DB+'</g></g><path d="M84 50q-4 6 0 8q4 -2 0 -8z" fill="#BFE7FA" stroke-width="1.6"/>')}
""","""
.lift{transform-box:fill-box;animation:lift 2s ease-in-out infinite}
@keyframes lift{0%,100%{transform:translateY(8px)}50%{transform:translateY(-6px)}}
.armL,.armR{transform-box:fill-box;transform-origin:0 100%;animation:arm 2s ease-in-out infinite}
.armR{transform-origin:0% 100%}
@keyframes arm{0%,100%{transform:scaleY(.6)}50%{transform:scaleY(1.05)}}
.shine{animation:sh 2s ease-in-out infinite}@keyframes sh{0%,30%,100%{opacity:0}50%,70%{opacity:1}}
""")

# U3-11 take it easy
svg('U3-11','A student relaxes in a hammock between two trees with headphones on','#E7F4F1',f"""
{GROUND('#CFE3C3',246)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="56" y="110" width="16" height="140" rx="5" fill="#C9A27E"/><rect x="328" y="110" width="16" height="140" rx="5" fill="#C9A27E"/>
<circle cx="64" cy="86" r="46" fill="#A9D18E"/><circle cx="30" cy="110" r="24" fill="#A9D18E"/><circle cx="336" cy="86" r="46" fill="#A9D18E"/><circle cx="370" cy="112" r="24" fill="#A9D18E"/>
</g>
<g class="a swing">
<path d="M72 150L120 196M328 150L280 196" stroke="{I}" stroke-width="2.4" fill="none"/>
<g transform="translate(152 122) rotate(-8)">{kid(0,0,.9,fill='#F4AFC4',hair=2,hc=3,eyes='closed',mouth='smile',arms=False,extra='<path d="M22 56C20 30 80 30 78 56" stroke-width="3.6" fill="none"/><rect x="14" y="50" width="11" height="17" rx="5" fill="#6E9CCB"/><rect x="75" y="50" width="11" height="17" rx="5" fill="#6E9CCB"/>')}</g>
<path d="M110 190C160 236 240 236 290 190C250 214 150 214 110 190Z" fill="#F28B82" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M130 204l10 12M170 214l4 14M220 216l-2 14M262 206l-8 12" stroke="#fff" stroke-width="2"/>
</g>
<g class="a notes" {FONT} font-size="24" fill="{I}"><text class="n1" x="250" y="110">♪</text><text class="n2" x="272" y="96">♫</text></g>
""","""
.swing{transform-box:view-box;transform-origin:200px 150px;animation:sw 4s ease-in-out infinite}
@keyframes sw{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
.notes text{animation:nt 4s ease-out infinite;opacity:0}.n2{animation-delay:-2s!important}
@keyframes nt{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(14px,-50px);opacity:0}}
""")

# U3-12 out of breath
svg('U3-12','The mascot leans on its knees after running past a finish line; little white puffs come from its mouth','#FFF0E0',f"""
<rect x="0" y="230" width="400" height="70" fill="#E58F7B"/><path d="M0 230H400" stroke="{I}" stroke-width="2.6"/>
<path d="M0 262H400" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<rect x="296" y="80" width="10" height="160" rx="4" fill="#fff"/><rect x="372" y="80" width="10" height="160" rx="4" fill="#fff"/>
<rect x="296" y="80" width="86" height="28" fill="#fff"/>
<g fill="{I}" stroke="none">{''.join(f'<rect x="{296+i*10.75:.1f}" y="{80+(i%2)*14}" width="10.75" height="14"/>' for i in range(8))}</g>
</g>
<g class="a pant">{mas(110,116,1.18,eyes='closed',mouth='open',arms='<path d="M20 84C18 94 24 100 30 102"/><path d="M80 84C82 94 76 100 70 102"/>',extra='<path d="M82 46q-4 6 0 8q4 -2 0 -8z" fill="#BFE7FA" stroke-width="1.6"/><path d="M16 52q-4 6 0 8q4 -2 0 -8z" fill="#BFE7FA" stroke-width="1.6"/>')}</g>
<g class="a puffs" fill="#fff" stroke="{I}" stroke-width="2"><circle class="p1" cx="192" cy="206" r="8"/><circle class="p2" cx="208" cy="194" r="6"/><circle class="p3" cx="222" cy="182" r="4.5"/></g>
""","""
.pant{transform-box:fill-box;transform-origin:50% 100%;animation:pa .8s ease-in-out infinite}
@keyframes pa{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.96)}}
.puffs circle{transform-box:fill-box;transform-origin:50% 50%;animation:pf 1.6s ease-out infinite;opacity:0}
.p2{animation-delay:.25s!important}.p3{animation-delay:.5s!important}
@keyframes pf{0%{transform:scale(.3);opacity:0}30%{opacity:1}100%{transform:scale(1.4) translate(6px,-6px);opacity:0}}
""")

# U3-13 an apple a day keeps the doctor away
doc=kid(0,0,1,fill='#FFFFFF',hair=0,hc=1,eyes='side',mouth='flat',arms='<path d="M18 80C8 74 6 66 10 60"/><path d="M82 80C92 74 94 66 90 60"/>',extra='<circle cx="50" cy="40" r="6" fill="#B8BEC9" stroke-width="2"/><path d="M40 86h20" stroke="#F28B82" stroke-width="3"/><path d="M50 80v12" stroke="#F28B82" stroke-width="3"/>').replace('class="stu" data-slot="1"','class="doc"')
svg('U3-13','A big friendly apple stands in a doorway; a cartoon doctor with a bag walks away, shrugging','#EEF6EA',f"""
{GROUND('#CFE3C3',240)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M40 240V60H180V240" fill="#F3E6D2"/><path d="M54 240V74H166V240" fill="#8A5A3B"/>
</g>
<g transform="translate(62 116)"><g class="a apple">
<path d="M48 14C20 0 -4 22 4 60C10 96 34 112 48 104C62 112 86 96 92 60C100 22 76 0 48 14Z" fill="#F28B82" stroke="{I}" stroke-width="2.6"/>
<path d="M48 14C48 4 52 -4 56 -8" stroke="{I}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M54 2C64 -8 78 -6 80 2C70 8 60 8 54 2Z" fill="#A9D18E" stroke="{I}" stroke-width="2.2"/>
<circle cx="36" cy="50" r="3.4" fill="{I}"/><circle cx="60" cy="50" r="3.4" fill="{I}"/><path d="M38 64q10 9 20 0" fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="26" cy="62" r="4" fill="#fff" opacity=".45"/><circle cx="70" cy="62" r="4" fill="#fff" opacity=".45"/>
<g class="a wave"><path d="M92 54C104 44 108 34 106 24" stroke="{I}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
</g></g>
<g class="a walker"><g transform="translate(230 130)">{doc.replace('<g class="doc">','<g class="doc">',1)}<g transform="translate(78 92)" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"><rect x="0" y="-4" width="30" height="20" rx="4" fill="#3A2B38"/><path d="M9 -4v-5h12v5" fill="none"/></g></g></g>
""","""
.walker{animation:walk 4s ease-in-out infinite}
@keyframes walk{0%{transform:translate(-20px,0)}50%{transform:translate(40px,-3px)}100%{transform:translate(110px,0)}}
.walker{animation-name:walk2}@keyframes walk2{0%{transform:translateX(0);opacity:1}80%{transform:translateX(70px);opacity:1}100%{transform:translateX(90px);opacity:0}}
.wave{transform-box:fill-box;transform-origin:0 100%;animation:wv 1s ease-in-out infinite alternate}
@keyframes wv{0%{transform:rotate(-12deg)}100%{transform:rotate(14deg)}}
.apple{transform-box:fill-box;transform-origin:50% 100%;animation:ap 2s ease-in-out infinite}
@keyframes ap{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.97)}}
""")

# U3-14 run out of steam
svg('U3-14','The mascot as a little steam train going up a hill, slowing down','#EAF3FB',f"""
<path d="M0 270L400 150V300H0Z" fill="#CFE3C3" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M0 262L400 142" stroke="#8A5A3B" stroke-width="3"/>
<g transform="translate(150 150) rotate(-16.7)"><g class="a train">
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="0" y="30" width="110" height="50" rx="10" fill="#C3B0EA"/><rect x="70" y="0" width="44" height="56" rx="8" fill="#B59CD9"/><rect x="78" y="10" width="28" height="20" rx="4" fill="#fff"/>
<rect x="18" y="12" width="16" height="20" rx="3" fill="#3A2B38"/>
<circle cx="24" cy="84" r="12" fill="#3A2B38"/><circle cx="58" cy="84" r="12" fill="#3A2B38"/><circle cx="92" cy="84" r="12" fill="#3A2B38"/>
<circle cx="24" cy="84" r="4" fill="#B8BEC9"/><circle cx="58" cy="84" r="4" fill="#B8BEC9"/><circle cx="92" cy="84" r="4" fill="#B8BEC9"/>
<path d="M-6 48Q-14 52 -6 60" fill="none"/>
</g>
<g fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round"><path d="M14 50Q20 54 26 50M36 50Q42 54 48 50"/><path d="M27 64q4 3 8 0"/></g>
<circle cx="12" cy="62" r="4" fill="#F08A9B" opacity=".45"/><circle cx="58" cy="62" r="4" fill="#F08A9B" opacity=".45"/>
<path d="M92 0C92 -10 98 -14 102 -12" fill="none" stroke="{I}" stroke-width="2.6"/><circle cx="104" cy="-12" r="3.4" fill="#FFD25A" stroke="{I}" stroke-width="2.4"/>
<g class="a steam" fill="#fff" stroke="{I}" stroke-width="2"><circle class="q1" cx="26" cy="0" r="12"/><circle class="q2" cx="16" cy="-24" r="8"/><circle class="q3" cx="8" cy="-42" r="4"/></g>
</g></g>
""","""
.train{animation:chug 4s ease-out infinite}
@keyframes chug{0%{transform:translateX(-50px)}100%{transform:translateX(0)}}
.steam circle{transform-box:fill-box;transform-origin:50% 50%;animation:shr 4s ease-out infinite}
@keyframes shr{0%{transform:scale(1.2)}100%{transform:scale(.35)}}
""")

# U3-15 without breaking a sweat
stairs=''.join(f'<rect x="{80+i*50}" y="{250-(i+1)*30}" width="{320-i*50}" height="30" fill="#E9D7C2" stroke="{I}" stroke-width="2.6"/>' for i in range(5))
svg('U3-15','A student carries a huge stack of books up stairs, smiling, while the mascot behind is sweating','#F3EEFA',f"""
{GROUND('#E9D7C2',250)}{stairs}
<g transform="translate(236 0)"><g class="a climb">
<g stroke="{I}" stroke-width="2.4" stroke-linejoin="round">{''.join(f'<rect x="{10+(i%2)*4}" y="{28+i*14}" width="68" height="14" rx="3" fill="{c}"/>' for i,c in enumerate(['#F28B82','#9FD3E8','#F7D774','#A9D18E','#C3B0EA','#F4AFC4']))}</g>
{kid(4,58,.95,fill='#F7D774',hair=0,hc=0,eyes='happy',mouth='grin',arms='<path d="M18 80C10 70 8 50 14 40"/><path d="M82 80C90 70 92 50 86 40"/>')}
</g></g>
<g class="a tired">{mas(30,148,1.05,eyes='closed',mouth='open',arms='<path d="M18 84C10 90 12 96 20 98"/><path d="M82 84C90 90 88 96 80 98"/>')}</g>
<g class="a sweat" fill="#BFE7FA" stroke="{I}" stroke-width="1.8">{''.join(f'<path class="w{i}" d="M{x} {y}q-5 8 0 11q5 -3 0 -11z"/>' for i,(x,y) in enumerate([(44,150),(128,154),(36,186)]))}</g>
""","""
.climb{animation:cl 3s ease-in-out infinite}@keyframes cl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.sweat path{transform-box:fill-box;animation:sw 1.5s ease-in infinite;opacity:0}
.w1{animation-delay:.5s!important}.w2{animation-delay:1s!important}
@keyframes sw{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(0,26px);opacity:0}}
.w0{animation-name:swl}@keyframes swl{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(-14px,20px);opacity:0}}
""")
