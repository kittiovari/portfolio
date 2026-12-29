import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
I = INK
# ── közös kellékek (Unit 8) ──
def coin(x, y, r=11, cls=''):
    return f'<g transform="translate({x} {y})"><g class="a {cls}"><circle r="{r}" fill="#FFD25A" stroke="{I}" stroke-width="2.2"/><circle r="{r*.6:.1f}" fill="none" stroke="#E0B33A" stroke-width="1.8"/></g></g>'
def piggy(x, y, s=1):
    return f'''<g transform="translate({x} {y}) scale({s})" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M-40 22v18h12v-12M22 28v12h12v-18" fill="#F4AFC4"/>
<ellipse cx="0" cy="0" rx="56" ry="40" fill="#F4AFC4"/><path d="M-30 -30L-22 -52L-6 -38Z" fill="#F4AFC4"/>
<ellipse cx="54" cy="4" rx="10" ry="13" fill="#F08A9B"/><circle cx="52" cy="0" r="1.8" fill="{I}"/><circle cx="56" cy="8" r="1.8" fill="{I}"/>
<circle cx="30" cy="-10" r="4" fill="{I}"/><path d="M-56 -4q-14 -6 -10 -16q6 -6 10 4" fill="none"/>
<path d="M-14 -38H10" stroke-width="4"/><circle cx="34" cy="8" r="4" fill="#F08A9B" stroke="none" opacity=".6"/></g>'''
def laptop(x, y, s=1, screen='#BFE7FA'):
    return f'<g transform="translate({x} {y}) scale({s})" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M-44 0L-36 -56H36L44 0Z" fill="#5C6377"/><path d="M-30 -48H30L35 -6H-35Z" fill="{screen}"/><path d="M-56 0H56L50 8H-50Z" fill="#B8BEC9"/></g>'
TYPE = '<path d="M18 78C30 88 40 94 50 96"/><path d="M82 78C70 88 60 94 50 96"/>'

# U8-01 money doesn't grow on trees
leaf = lambda x, y, i: f'<g transform="translate({x} {y})"><g class="a lf f{i}"><path d="M0 -8C8 -6 10 4 0 8C-10 4 -8 -6 0 -8Z" fill="#A9D18E" stroke="{I}" stroke-width="1.8"/></g></g>'
svg('U8-01', 'The mascot shakes a tree, but only leaves fall', '#EEF6EA', f"""
{GROUND('#CFE3C3', 246)}
<g class="a shake"><path d="M196 246C200 200 196 160 190 130H214C208 160 206 200 214 246Z" fill="#A97A44" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M120 120C90 120 86 80 116 72C112 36 160 20 186 40C200 14 250 18 262 46C296 40 318 74 300 98C318 120 290 146 262 136C244 156 150 150 140 132C130 134 124 128 120 120Z" fill="#9FCB8A" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/></g>
{leaf(150, 150, 0)}{leaf(250, 160, 1)}{leaf(200, 150, 2)}{leaf(280, 140, 3)}
{mas(240, 138, 1, eyes='wide', mouth='o', arms='<path d="M18 76C6 70 -10 68 -24 68"/><path d="M82 80C91 86 91 92 84 96"/>', flip=False)}
<g transform="translate(330 120)"><circle r="12" fill="#fff" stroke="{I}" stroke-width="2"/><text y="5" text-anchor="middle" {FONT} font-size="15" fill="{I}">?</text></g>
""", """
.shake{transform-box:fill-box;transform-origin:50% 100%;animation:sh 2s ease-in-out infinite}@keyframes sh{0%,40%,100%{transform:rotate(0)}10%,30%{transform:rotate(-2deg)}20%{transform:rotate(2deg)}}
.lf{animation:lf 4s ease-in infinite;opacity:0}.f1{animation-delay:1s!important}.f2{animation-delay:2s!important}.f3{animation-delay:3s!important}
@keyframes lf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(-20px,90px) rotate(160deg);opacity:0}}
""")

# U8-02 save for a rainy day
svg('U8-02', 'A piggy bank with an umbrella under a rain cloud', '#E7EEF6', f"""
<path d="M110 60C90 60 88 36 110 34C110 14 140 8 152 24C162 4 204 8 206 28C226 22 244 40 234 56C230 62 116 64 110 60Z" fill="#B8BEC9" stroke="{I}" stroke-width="2.6"/>
<g class="a rain" stroke="#6E9CCB" stroke-width="3" stroke-linecap="round">{''.join(f'<path class="r{i % 3}" d="M{x} 74v10"/>' for i, x in enumerate([120, 145, 170, 195, 220, 132, 208]))}</g>
{GROUND('#D7E0EA', 246)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M100 132C110 92 230 92 240 132C226 124 212 124 198 132C184 124 156 124 142 132C128 124 114 124 100 132Z" fill="#F25F5C"/><path d="M170 100V200" fill="none" stroke-width="3"/></g>
{piggy(186, 204, .95)}
{coin(176, 150, 10, 'cn')}
""", """
.rain path{animation:rn 1s linear infinite;opacity:0}.r1{animation-delay:.33s!important}.r2{animation-delay:.66s!important}
@keyframes rn{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(30px);opacity:0}}
.cn{animation:cn 2.4s ease-in infinite}@keyframes cn{0%{transform:translateY(-40px);opacity:0}20%{opacity:1}70%{transform:translateY(20px);opacity:1}80%,100%{transform:translateY(24px);opacity:0}}
""")

# U8-03 break the bank
svg('U8-03', 'A piggy bank cracks after a giant price tag lands on it', '#FDF1E4', f"""
{GROUND('#EBD9C2', 246)}
{piggy(200, 200, 1.1)}
<g class="a crack" fill="none" stroke="{I}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M196 160L204 178L192 192L206 210L198 226"/><path d="M204 178L222 184M192 192L176 196"/></g>
<g class="a tag"><g transform="translate(200 116) rotate(-8)" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M-80 -26H70L94 0L70 26H-80Z" fill="#FFF6CF"/><circle cx="72" cy="0" r="6" fill="#fff"/></g>
<text x="190" y="128" text-anchor="middle" {FONT} font-size="30" fill="#F25F5C" transform="rotate(-8 200 116)">€999</text></g>
<g class="a bits" fill="#F4AFC4" stroke="{I}" stroke-width="1.6"><path d="M150 236l6 -6 4 6z"/><path d="M250 238l6 -8 5 7z"/></g>
""", """
.tag{animation:tg 3s ease-in infinite}@keyframes tg{0%{transform:translateY(-120px)}25%,100%{transform:translateY(0)}}
.crack path{stroke-dasharray:80;stroke-dashoffset:80;animation:ck 3s ease-out infinite}@keyframes ck{0%,25%{stroke-dashoffset:80}50%,100%{stroke-dashoffset:0}}
.bits{animation:bt 3s ease-out infinite}@keyframes bt{0%,30%{opacity:0}50%,100%{opacity:1}}
""")

# U8-04 cost an arm and a leg
svg('U8-04', 'A price tag is so long it unrolls across the floor', '#F4EEFB', f"""
{GROUND('#E4DAF1', 240)}
{mas(30, 132, 1, eyes='wide', mouth='open', arms='<path d="M18 76C8 66 6 56 10 46"/><path d="M82 76C92 66 94 56 90 46"/>')}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M150 140H200L214 160L200 180H150Z" fill="#FFF6CF"/><circle cx="200" cy="160" r="5" fill="#fff"/></g>
<text x="174" y="166" text-anchor="middle" {FONT} font-size="16" fill="#F25F5C">€€€</text>
<g class="a roll"><path d="M160 180C160 210 170 232 186 240H390" fill="none" stroke="#E8D9A8" stroke-width="16"/><path d="M160 180C160 210 170 232 186 240H390" fill="none" stroke="{I}" stroke-width="1.8" stroke-dasharray="6 10"/></g>
""", """
.roll{transform-box:fill-box;transform-origin:0% 50%;animation:rl 3s ease-out infinite}@keyframes rl{0%{transform:scaleX(.1)}70%,100%{transform:scaleX(1)}}
""")

# U8-05 make ends meet
svg('U8-05', "The mascot pulls two ends of a rope labelled 'money' to tie them", '#EEF6F2', f"""
{GROUND('#D7E8CF', 246)}
{mas(150, 138, 1, eyes='closed', mouth='flat', arms='<path d="M18 80C2 84 -14 86 -26 84"/><path d="M82 80C98 84 114 86 126 84"/>')}
<g class="a el"><path d="M40 210C70 180 110 220 128 222" fill="none" stroke="#A97A44" stroke-width="5" stroke-linecap="round"/></g>
<g class="a er"><path d="M360 210C330 180 290 220 272 222" fill="none" stroke="#A97A44" stroke-width="5" stroke-linecap="round"/></g>
<g stroke="{I}" stroke-width="2" stroke-linejoin="round"><rect x="40" y="168" width="64" height="22" rx="8" fill="#fff"/><rect x="296" y="168" width="64" height="22" rx="8" fill="#fff"/></g>
<text x="72" y="184" text-anchor="middle" {FONT} font-size="13" fill="{I}">money</text><text x="328" y="184" text-anchor="middle" {FONT} font-size="13" fill="{I}">money</text>
""", """
.el{animation:el 3s ease-in-out infinite}.er{animation:er 3s ease-in-out infinite}
@keyframes el{0%,100%{transform:translateX(0)}50%{transform:translateX(16px)}}@keyframes er{0%,100%{transform:translateX(0)}50%{transform:translateX(-16px)}}
""")

# U8-06 a penny for your thoughts
svg('U8-06', 'A student offers a coin to a thoughtful friend; a thought bubble appears', '#FFF4E3', f"""
{GROUND('#F0E0C6', 246)}
{kid(40, 138, 1, fill='#9FD3E8', hair=1, hc=1, eyes='right', mouth='smile', slot=1, arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C96 80 108 76 118 70"/>')}
{coin(162, 210, 10)}
{kid(240, 138, 1, fill='#F4AFC4', hair=2, hc=3, eyes='up', mouth='puff', flip=True, slot=2, arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 82C70 78 62 74 60 68"/>')}
<g fill="#fff" stroke="{I}" stroke-width="2.4"><circle cx="268" cy="118" r="5"/><circle cx="256" cy="100" r="8"/></g>
<g transform="translate(232 62)"><g class="a bub"><path d="M-50 10C-66 10 -66 -12 -50 -12C-50 -30 -20 -36 -10 -24C0 -40 34 -36 36 -18C54 -20 62 4 46 10Z" fill="#fff" stroke="{I}" stroke-width="2.4"/>
<g stroke="{I}" stroke-width="2" fill="#FFD25A"><circle cx="-24" cy="-6" r="5"/></g><path d="M-10 -6h20M-10 2h30" stroke="#C3B0EA" stroke-width="3" stroke-linecap="round"/></g></g>
""", """
.bub{transform-box:fill-box;transform-origin:20% 100%;animation:bp 3.5s ease-out infinite}@keyframes bp{0%,15%{transform:scale(0)}35%,90%{transform:scale(1)}100%{transform:scale(0)}}
""")

# U8-07 time is money
cpos = [(200 + 70 * __import__('math').sin(a * 3.14159 / 6), 140 - 70 * __import__('math').cos(a * 3.14159 / 6)) for a in range(12)]
svg('U8-07', 'A clock with coins instead of numbers', '#F6F1E7', f"""
{GROUND('#E6D9C3', 256)}
<circle cx="200" cy="140" r="96" fill="#fff" stroke="{I}" stroke-width="3"/>
{''.join(coin(round(x), round(y), 9) for x, y in cpos)}
<g transform="translate(200 140)"><g class="a hm"><path d="M0 0V-44" stroke="{I}" stroke-width="5" stroke-linecap="round"/></g><g class="a hh"><path d="M0 0V-62" stroke="#F25F5C" stroke-width="3" stroke-linecap="round"/></g><circle r="6" fill="{I}"/></g>
{coin(330, 180, 10, 'dr d0')}{coin(76, 196, 10, 'dr d1')}
""", """
.hh{transform-origin:0 0;transform-box:view-box;animation:rot 6s linear infinite}.hm{transform-origin:0 0;transform-box:view-box;animation:rot 72s linear infinite}
@keyframes rot{to{transform:rotate(360deg)}}
.dr{animation:dr 3s ease-in infinite;opacity:0}.d1{animation-delay:1.5s!important}
@keyframes dr{0%{transform:translateY(-30px);opacity:0}15%{opacity:1}80%{transform:translateY(50px);opacity:1}100%{transform:translateY(54px);opacity:0}}
""")

# U8-08 put off
days = ['MON', 'TUE', 'WED', 'THU', 'FRI']
svg('U8-08', 'The mascot pushes a homework sheet to the next day of a calendar', '#EEF3FB', f"""
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="30" y="40" width="340" height="120" rx="12" fill="#fff"/><path d="M30 70H370" /></g>
{''.join(f'<path d="M{30 + 68 * i} 70V160" stroke="{I}" stroke-width="2"/>' for i in range(1, 5))}
{''.join(f'<text x="{64 + 68 * i}" y="62" text-anchor="middle" {FONT} font-size="15" fill="{I}">{d}</text>' for i, d in enumerate(days))}
<g class="a sheet"><g transform="translate(64 116) rotate(-6)" stroke="{I}" stroke-width="2.2"><rect x="-22" y="-30" width="44" height="56" rx="4" fill="#FFF6CF"/><path d="M-14 -18H14M-14 -8H14M-14 2H8" stroke="#C3B0EA" stroke-width="2.4"/></g></g>
{GROUND('#DCE6F2', 250)}
{mas(40, 144, .98, eyes='sleepy', mouth='smile', arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 74C98 62 108 50 114 40"/>', cls='pm')}
""", """
.sheet{animation:sl 6s ease-in-out infinite}@keyframes sl{0%,10%{transform:translateX(0)}25%,35%{transform:translateX(68px)}50%,60%{transform:translateX(136px)}75%,85%{transform:translateX(204px)}100%{transform:translateX(272px)}}
.pm{animation:pm 6s ease-in-out infinite}@keyframes pm{0%,10%{transform:translate(40px,144px) scale(.98)}25%,35%{transform:translate(108px,144px) scale(.98)}50%,60%{transform:translate(176px,144px) scale(.98)}75%,85%{transform:translate(244px,144px) scale(.98)}100%{transform:translate(312px,144px) scale(.98)}}
""")

# U8-09 leave it to the last minute
svg('U8-09', 'A clock shows 23:59; the mascot types very fast', '#2F3150', f"""
<rect x="0" y="230" width="400" height="70" fill="#4A4D72"/><path d="M0 230H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6"><rect x="250" y="30" width="124" height="56" rx="10" fill="#241422"/></g>
<text x="312" y="70" text-anchor="middle" {FONT} font-size="32" fill="#F25F5C" class="blink">23:59</text>
{mas(70, 120, 1, eyes='wide', mouth='grin', arms=TYPE)}
{laptop(196, 230, 1.1, '#FFF6CF')}
<g class="a sp" fill="#FFD25A" stroke="{I}" stroke-width="1.6">{''.join(f'<path class="s{i}" d="M{x} {y}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>' for i, (x, y) in enumerate([(150, 200), (240, 206), (196, 186), (130, 220)]))}</g>
""", """
.blink{animation:bk 1s steps(2) infinite}@keyframes bk{50%{opacity:.35}}
.sp path{transform-box:fill-box;transform-origin:50% 50%;animation:sp .6s ease-out infinite}.s1{animation-delay:.15s!important}.s2{animation-delay:.3s!important}.s3{animation-delay:.45s!important}
@keyframes sp{0%{transform:scale(.2) translateY(0);opacity:1}100%{transform:scale(1.2) translateY(-14px);opacity:0}}
.m{animation:jit .18s linear infinite alternate}@keyframes jit{from{transform:translate(70px,120px)}to{transform:translate(70px,118px)}}
""")

# U8-10 get down to business
nb = lambda x, i: f'''<g transform="translate({x} 212)"><g stroke="{I}" stroke-width="2.2" stroke-linejoin="round"><rect x="-22" y="-4" width="44" height="30" rx="3" fill="#fff"/><path d="M0 -4V26"/><path d="M-16 6H-4M-16 14H-4M4 6H16M4 14H16" stroke="#C3B0EA" stroke-width="2"/></g>
<g class="a cover"><rect x="0" y="-4" width="22" height="30" rx="3" fill="#6E9CCB" stroke="{I}" stroke-width="2.2"/></g>
<g transform="translate(-34 20) rotate(-80)" stroke="{I}" stroke-width="2" ><rect x="-7" y="-12" width="14" height="24" rx="3" fill="#5C6377"/></g></g>'''
svg('U8-10', 'The students close their phones and open notebooks', '#F4EEFB', f"""
<rect x="0" y="236" width="400" height="64" fill="#E4DAF1"/>
<path d="M20 240H380" stroke="{I}" stroke-width="3"/>
{kid(30, 120, .9, fill='#9FD3E8', hair=1, hc=1, eyes='closed', mouth='smile', slot=1, arms=TYPE)}
{kid(155, 120, .9, fill='#F4AFC4', hair=2, hc=0, eyes='closed', mouth='smile', slot=2, arms=TYPE)}
{kid(280, 120, .9, fill='#C3E6B5', hair=0, hc=2, eyes='closed', mouth='smile', slot=3, arms=TYPE)}
<rect x="0" y="200" width="400" height="40" fill="#C9A27A" stroke="{I}" stroke-width="2.6"/>
{nb(75, 0)}{nb(200, 1)}{nb(325, 2)}
""", """
.cover{transform-box:fill-box;transform-origin:0% 50%;animation:cv 3s ease-in-out infinite}@keyframes cv{0%,20%{transform:scaleX(-1)}45%,90%{transform:scaleX(0)}100%{transform:scaleX(-1)}}
""")

# U8-11 learn the hard way
svg('U8-11', "A laptop screen goes black; the mascot sighs", '#EEF3FB', f"""
{GROUND('#DCE6F2', 240)}
<rect x="180" y="204" width="200" height="36" fill="#C9A27A" stroke="{I}" stroke-width="2.6"/>
{laptop(282, 204, 1.2, '#241422')}
<g class="a saved"><g transform="translate(282 160)"><rect x="-36" y="-14" width="72" height="26" rx="8" fill="#FFF6CF" stroke="{I}" stroke-width="2"/></g><text x="282" y="167" text-anchor="middle" {FONT} font-size="15" fill="#F25F5C">Saved?</text></g>
{mas(50, 132, 1, eyes='closed', mouth='sad')}
<g class="a sigh" stroke="#9FB4C7" stroke-width="3" stroke-linecap="round" fill="none"><path d="M140 200q10 -6 22 0"/><path d="M146 186q10 -6 22 0"/></g>
""", """
.saved{animation:bk 1.4s steps(2) infinite}@keyframes bk{50%{opacity:0}}
.sigh{animation:sg 3s ease-out infinite}@keyframes sg{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(20px,-14px);opacity:0}}
.m{transform-box:fill-box;transform-origin:50% 100%;animation:sl 3s ease-in-out infinite}@keyframes sl{0%,100%{transform:translate(50px,132px)}50%{transform:translate(50px,138px)}}
""")

# U8-12 strike while the iron is hot
svg('U8-12', 'A blacksmith hammers a glowing iron', '#FDEFE4', f"""
{GROUND('#D9C2A6', 250)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M110 170H290C280 186 250 190 240 194V222H270V250H130V222H160V194C140 190 116 186 110 170Z" fill="#5C6377"/></g>
<rect x="170" y="158" width="80" height="12" rx="5" fill="#FF9A4A" stroke="{I}" stroke-width="2.2" class="glow"/>
<g transform="translate(236 160)"><g class="a ham"><path d="M0 0L60 -70" stroke="#A97A44" stroke-width="7" stroke-linecap="round"/><rect x="-18" y="-14" width="36" height="22" rx="4" fill="#8A93A6" stroke="{I}" stroke-width="2.4" transform="rotate(-40)"/></g></g>
<g class="a sp" fill="#FFD25A" stroke="{I}" stroke-width="1.4">{''.join(f'<circle class="s{i}" cx="{x}" cy="{y}" r="3.4"/>' for i, (x, y) in enumerate([(200, 150), (214, 144), (190, 146), (226, 150)]))}</g>
""", """
.ham{transform-box:view-box;transform-origin:0 0;animation:hm 1.2s ease-in infinite}
@keyframes hm{0%{transform:rotate(-40deg)}60%{transform:rotate(0)}100%{transform:rotate(-40deg)}}
.glow{animation:gw 1.2s ease-in-out infinite}@keyframes gw{50%{fill:#FFD25A}}
.sp circle{transform-box:fill-box;animation:sp 1.2s ease-out infinite;opacity:0}
.s0{--x:-30px}.s1{--x:30px}.s2{--x:-14px}.s3{--x:20px}
@keyframes sp{0%,55%{transform:translate(0,0);opacity:0}60%{opacity:1}100%{transform:translate(var(--x),-40px);opacity:0}}
""")

# U8-13 a dead-end job
svg('U8-13', 'A path in a maze ends at a wall with a desk', '#EEF6EA', f"""
<rect x="20" y="20" width="360" height="260" rx="10" fill="#DCEBD2" stroke="{I}" stroke-width="2.6"/>
<g stroke="#7FA88A" stroke-width="16" stroke-linecap="round" fill="none"><path d="M60 60H200V120H100V200M280 60V160H180M340 120V240H240"/></g>
<path d="M40 260H140V220" fill="none" stroke="#F3E6D2" stroke-width="22" stroke-linecap="round"/>
<path d="M40 260H140V220" fill="none" stroke="#C9A27A" stroke-width="2" stroke-dasharray="6 6"/>
<g class="a wall"><rect x="120" y="150" width="60" height="44" rx="3" fill="#C98C7A" stroke="{I}" stroke-width="2.4"/><path d="M120 165H180M120 180H180M140 150V165M160 165V180M140 180V194" stroke="{I}" stroke-width="1.6"/></g>
<g stroke="{I}" stroke-width="2.2" stroke-linejoin="round"><path d="M122 206H158V212H122Z" fill="#A97A44"/><path d="M126 212V226M154 212V226" /><rect x="132" y="196" width="16" height="10" fill="#BFE7FA"/></g>
""", """
.wall{transform-box:fill-box;transform-origin:50% 100%;animation:wb 2s ease-in-out infinite}@keyframes wb{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-2deg)}80%{transform:rotate(2deg)}90%{transform:rotate(-1deg)}}
""")

# U8-14 work your way up
steps = [('Intern', 40, 236), ('Junior', 110, 206), ('Senior', 180, 176), ('Lead', 250, 146), ('Boss', 320, 116)]
svg('U8-14', 'The mascot climbs stairs labelled with job titles', '#F6F1E7', f"""
<rect x="0" y="266" width="400" height="34" fill="#E6D9C3"/>
{''.join(f'<rect class="st s{i}" x="{x}" y="{y}" width="70" height="{266 - y}" fill="#fff" stroke="{I}" stroke-width="2.6"/>' for i, (t, x, y) in enumerate(steps))}
{''.join(f'<text x="{x + 35}" y="{y + min(46, 266 - y - 10)}" text-anchor="middle" {FONT} font-size="13" fill="{I}">{t}</text>' for t, x, y in steps)}
{mas(108, 127, .75, eyes='up', mouth='grin', arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 66 96 56 98 46"/>')}
<g transform="translate(355 92)">{coin(0, 0, 12)}</g>
""", """
.st{animation:lt 5s ease-in-out infinite}.s1{animation-delay:1s}.s2{animation-delay:2s}.s3{animation-delay:3s}.s4{animation-delay:4s}
@keyframes lt{0%,30%,100%{fill:#fff}10%,20%{fill:#FFD25A}}
""")

# U8-15 be your own boss
svg('U8-15', "A student sits at a desk with a sign: 'Boss: me'", '#EAF2FB', f"""
{GROUND('#DCE6F2', 250)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="40" y="40" width="110" height="80" rx="6" fill="#fff"/><path d="M56 104L80 80L100 92L132 60" fill="none" stroke="#7FA88A" stroke-width="3"/></g>
{kid(150, 96, 1, fill='#F7D774', hair=2, hc=0, eyes='happy', mouth='grin', slot=1, arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 66 96 56 98 46"/>')}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M110 200H330V214H110Z" fill="#A97A44"/><path d="M124 214V250M316 214V250" stroke-width="5"/>
<rect x="150" y="190" width="40" height="10" rx="2" fill="#fff"/></g>
<g stroke="{I}" stroke-width="2.4" stroke-linejoin="round"><path d="M260 200L268 176H328L336 200Z" fill="#FFF6CF"/></g>
<text x="298" y="194" text-anchor="middle" {FONT} font-size="14" fill="{I}">Boss: me</text>
<g class="a sp" fill="#FFD25A" stroke="{I}" stroke-width="1.6"><path d="M342 168l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M262 166l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
""", """
.sp path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 1.6s ease-in-out infinite}.sp path+path{animation-delay:.8s}@keyframes tw{0%,100%{transform:scale(.3)}50%{transform:scale(1.2)}}
""")
print('U8 done')
