import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
I = INK
# ── közös kellékek (Unit 7) ──
STAR = 'M0 -20L6 -6L21 -6L9 3L13 18L0 9L-13 18L-9 3L-21 -6L-6 -6Z'
def star(x, y, s=1, fill='#FFD25A', cls=''):
    return f'<g transform="translate({x} {y}) scale({s})"><g class="a {cls}"><path d="{STAR}" fill="{fill}" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/></g></g>'
def bulb(x, y, s=1, cls=''):
    return f'''<g transform="translate({x} {y}) scale({s})"><g class="a {cls}" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<circle class="halo" r="40" fill="#FFF1A8" stroke="none" opacity=".0"/>
<path class="glass" d="M0 -30C18 -30 26 -16 24 -4C22 6 14 10 12 20H-12C-14 10 -22 6 -24 -4C-26 -16 -18 -30 0 -30Z" fill="#FFF6CF"/>
<path d="M-6 18V4L0 -4L6 4V18" fill="none" stroke-width="1.8"/>
<rect x="-12" y="20" width="24" height="12" rx="3" fill="#B8BEC9"/><path d="M-8 36H8" stroke-width="3"/></g></g>'''
BULB_CSS = """.bl .glass{animation:gl 2.4s ease-in-out infinite}.bl .halo{animation:ha 2.4s ease-in-out infinite}
@keyframes gl{0%,30%{fill:#FFF6CF}45%,90%{fill:#FFD25A}100%{fill:#FFF6CF}}@keyframes ha{0%,30%{opacity:0}45%,90%{opacity:.8}100%{opacity:0}}"""
SHADES = '<g fill="#241422" stroke-width="1.8"><rect x="29" y="51" width="19" height="13" rx="5"/><rect x="52" y="51" width="19" height="13" rx="5"/></g><path d="M48 56h4" stroke-width="2"/>'
UP_R = '<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 60 96 44 98 30"/>'
UP_BOTH = '<path d="M18 76C8 60 4 44 2 30"/><path d="M82 76C92 60 96 44 98 30"/>'
SPACE_DOTS = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff"/>' for x, y, r in [(40, 40, 2), (90, 120, 1.6), (150, 30, 2.2), (260, 50, 1.6), (360, 30, 2), (330, 140, 1.6), (30, 200, 2), (380, 220, 1.8), (210, 270, 1.6)])

# U7-01 reach for the stars
rungs = ''.join(f'<path d="M150 {y}H190"/>' for y in range(240, 120, -24))
svg('U7-01', 'The mascot on a ladder stretches towards a star', '#E4DDF6', f"""
<g fill="#fff" opacity=".7">{''.join(f'<circle cx="{x}" cy="{y}" r="2"/>' for x, y in [(40, 50), (90, 90), (330, 40), (370, 120), (60, 160)])}</g>
{GROUND('#CFE3C3', 252)}
<g stroke="{I}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M148 252L158 110M192 252L182 110"/>{rungs}</g>
{mascot(120, 46, .95, arms=UP_R)}
<g class="a reach">{star(300, 46, 1.1)}</g>
<g class="a tw" fill="#FFD25A" stroke="{I}" stroke-width="1.6"><path d="M330 100l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M262 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
""", """
.reach{animation:rc 4s ease-in-out infinite}@keyframes rc{0%,100%{transform:translate(0,0)}50%{transform:translate(-56px,8px)}}
.tw path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 1.8s ease-in-out infinite}@keyframes tw{0%,100%{transform:scale(.4)}50%{transform:scale(1.1)}}
""")

# U7-02 it's not rocket science
rocket = lambda: f'''<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<path d="M200 40C236 70 244 130 236 196H164C156 130 164 70 200 40Z" fill="#F7F3EE"/>
<path d="M200 40C214 52 222 66 226 80H174C178 66 186 52 200 40Z" fill="#F08A9B"/>
<circle cx="200" cy="120" r="18" fill="#BFE7FA"/><circle cx="200" cy="120" r="10" fill="#fff" stroke-width="1.8"/>
<path d="M164 160L134 204L166 196Z" fill="#F08A9B"/><path d="M236 160L266 204L234 196Z" fill="#F08A9B"/>
<path d="M176 196H224L216 212H184Z" fill="#B8BEC9"/></g>'''
svg('U7-02', "A rocket with a simple 'Push here' button", '#E3EEFB', f"""
{cloud(30, 60, .9)}{cloud(300, 40, .8)}
{GROUND('#D7E8CF', 236)}
{rocket()}
<g class="a flame"><path d="M186 214C188 232 196 240 200 248C204 240 212 232 214 214Z" fill="#FFD25A" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/></g>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="280" y="196" width="70" height="40" rx="8" fill="#fff"/></g>
<g class="a push"><ellipse cx="315" cy="196" rx="20" ry="9" fill="#F25F5C" stroke="{I}" stroke-width="2.6"/></g>
<text x="315" y="226" text-anchor="middle" {FONT} font-size="12" fill="{I}">PUSH HERE</text>
<g class="a thumb" stroke="{I}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M236 132C252 132 258 126 260 112C262 104 270 106 270 114L268 128H284C292 128 292 140 284 140C292 142 290 152 282 152C288 156 284 164 276 164H246C240 164 236 160 236 156Z" fill="#FFE2B8"/></g>
""", """
.push{transform-box:fill-box;transform-origin:50% 100%;animation:ps 3s ease-in-out infinite}@keyframes ps{0%,20%,60%,100%{transform:scaleY(1)}30%,50%{transform:scaleY(.4)}}
.thumb{transform-box:fill-box;transform-origin:0% 100%;animation:th 3s ease-in-out infinite}@keyframes th{0%,30%{transform:scale(0);opacity:0}45%,85%{transform:scale(1);opacity:1}100%{transform:scale(0);opacity:0}}
.flame{transform-box:fill-box;transform-origin:50% 0%;animation:fl .4s ease-in-out infinite alternate}@keyframes fl{to{transform:scaleY(.6)}}
""")

# U7-03 out of this world
planet = lambda x, y, r, c, ring=False: f'<g stroke="{I}" stroke-width="2.4"><circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' + (f'<ellipse cx="{x}" cy="{y}" rx="{r*1.7}" ry="{r*.45}" fill="none" transform="rotate(-18 {x} {y})"/>' if ring else '') + '</g>'
svg('U7-03', 'A plate of cake floats in space with planets around it', '#3E3A6E', f"""
{SPACE_DOTS}
{planet(60, 70, 26, '#F4AFC4', True)}{planet(350, 230, 30, '#A9D8C4')}{planet(340, 60, 14, '#FFD25A')}
<g transform="translate(200 150)"><g class="a cake" stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<ellipse cx="0" cy="34" rx="62" ry="12" fill="#fff"/>
<path d="M-44 30V-6L44 -20V30Z" fill="#F7D774"/><path d="M-44 -6L44 -20L30 -34L-40 -20Z" fill="#FFF6EA"/>
<path d="M-44 10L44 0" stroke="#F08A9B" stroke-width="5"/><circle cx="-6" cy="-30" r="7" fill="#F25F5C"/><path d="M-6 -37q3 -6 8 -6" fill="none"/></g></g>
{mas(40, 168, .78, eyes='wide', mouth='open', arms=UP_BOTH)}
""", """
.cake{transform-origin:50% 50%;animation:ck 6s ease-in-out infinite}@keyframes ck{0%,100%{transform:rotate(-10deg) translateY(4px)}50%{transform:rotate(10deg) translateY(-6px)}}
""")

# U7-04 down to earth
flower = lambda: f'''<g transform="translate(290 236)"><path d="M0 0V-34" stroke="#5E9A5E" stroke-width="3"/><path d="M0 -14C-12 -20 -14 -28 -8 -30C-2 -28 0 -20 0 -14Z" fill="#A9D18E" stroke="{I}" stroke-width="1.8"/>
<g transform="translate(0 -40)"><g class="a bloom" stroke="{I}" stroke-width="2"><g fill="#F4AFC4">{''.join(f'<ellipse cx="0" cy="-11" rx="6" ry="10" transform="rotate({a})"/>' for a in range(0, 360, 60))}</g><circle r="6" fill="#FFD25A"/></g></g></g>'''
svg('U7-04', 'A famous student in sunglasses plants flowers in a garden', '#FFF4E3', f"""
{sun(340, 54, 22)}
{GROUND('#C9A27A', 236)}
<path d="M0 236C80 226 300 226 400 236" fill="#B08560" stroke="{I}" stroke-width="2.2"/>
<g fill="#A9D18E" stroke="{I}" stroke-width="1.8">{''.join(f'<path d="M{x} 236c-4 -10 0 -16 4 -18c4 2 8 8 4 18z"/>' for x in (40, 70, 340, 372))}</g>
{kid(130, 128, 1.02, fill='#F4AFC4', hair=2, hc=2, eyes='happy', mouth='smile', extra=SHADES, arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C100 90 116 100 128 104"/>')}
<g stroke="{I}" stroke-width="2.4" stroke-linejoin="round"><path d="M240 212L268 236" stroke-width="3"/><path d="M262 230l12 -6l8 12l-12 6z" fill="#B8BEC9"/></g>
{flower()}
<g class="a sp" fill="#FFD25A" stroke="{I}" stroke-width="1.6"><path d="M120 110l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M236 120l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
""", """
.bloom{transform-box:fill-box;transform-origin:50% 50%;animation:bl 4s ease-out infinite}@keyframes bl{0%,10%{transform:scale(0) rotate(-40deg)}40%,90%{transform:scale(1) rotate(0)}100%{transform:scale(0)}}
.sp path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 2s ease-in-out infinite}@keyframes tw{0%,100%{transform:scale(.4)}50%{transform:scale(1.1)}}
""")

# U7-05 a bright idea
svg('U7-05', 'A big light bulb lights up over the mascot', '#EEF3FB', f"""
{GROUND('#DCE6F2', 250)}
<g transform="translate(0 0)">{bulb(200, 66, 1.25, 'bl')}</g>
<g class="a rays" stroke="#E0B33A" stroke-width="3.4" stroke-linecap="round"><path d="M200 8v-10M140 30l-8 -6M260 30l8 -6M128 72h-12M272 72h12"/></g>
{mas(140, 138, 1.06, eyes='up', mouth='open')}
""", BULB_CSS + """
.rays{animation:ra 2.4s ease-in-out infinite}@keyframes ra{0%,30%{opacity:0}45%,90%{opacity:1}100%{opacity:0}}
""")

# U7-06 think outside the box
svg('U7-06', 'The mascot climbs out of a cardboard box holding a light bulb', '#FDF1E4', f"""
{GROUND('#EBD9C2', 246)}
<g class="a tip">
{mas(156, 56, 1, eyes='happy', mouth='grin', arms='<path d="M18 80C10 96 8 110 14 124"/><path d="M82 76C96 64 104 50 108 40"/>')}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M120 150H280V246H120Z" fill="#D9A56B"/><path d="M120 150L96 120L196 120L216 150Z" fill="#E8BD86"/><path d="M280 150L304 118L250 118L230 150Z" fill="#E8BD86"/>
<path d="M150 200h40M150 214h26" stroke="#A97A44" stroke-width="2"/></g>
</g>
{bulb(276, 40, .7, 'bl')}
""", BULB_CSS + """
.tip{transform-box:fill-box;transform-origin:100% 100%;animation:tp 4s ease-in-out infinite}@keyframes tp{0%,40%,100%{transform:rotate(0)}55%,80%{transform:rotate(8deg)}}
""")

# U7-07 back to the drawing board
sticks = ''.join(f'<path d="M{x} {y}l{dx} {dy}"/>' for x, y, dx, dy in [(40, 240, 60, -6), (60, 236, 50, 8), (80, 242, 40, -14), (50, 230, 66, 2), (100, 238, 30, -20)])
svg('U7-07', 'A spaghetti tower has collapsed; the students return to a big sketch board', '#EEF6F2', f"""
{GROUND('#D7E8CF', 246)}
<g stroke="#E0B33A" stroke-width="3" stroke-linecap="round">{sticks}</g>
<circle cx="88" cy="226" r="7" fill="#fff" stroke="{I}" stroke-width="2"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M226 246L240 70M350 246L336 70" fill="none" stroke-width="3"/>
<rect x="216" y="50" width="144" height="110" rx="6" fill="#fff"/></g>
<g class="a sketch" stroke="#6E9CCB" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M260 140L288 70L316 140ZM270 116H306M278 96H298"/><path d="M234 70l10 8M340 70l-8 8"/></g>
<g class="a page"><rect x="216" y="50" width="144" height="110" rx="6" fill="#fff" stroke="{I}" stroke-width="2.6"/></g>
{kid(112, 138, .95, fill='#9FD3E8', hair=1, hc=1, eyes='up', mouth='puff', slot=1, arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 78C96 72 106 64 112 56"/>')}
{kid(20, 152, .85, fill='#F7D774', hair=0, hc=3, eyes='right', mouth='smile', slot=2)}
""", """
.page{transform-box:fill-box;transform-origin:50% 0%;animation:pg 4s ease-in-out infinite}@keyframes pg{0%,35%{transform:scaleY(0)}50%,90%{transform:scaleY(1)}100%{transform:scaleY(0)}}
""")

# U7-08 put your heads together
svg('U7-08', 'Four students lean their heads together; one light bulb appears above them', '#F4EEFB', f"""
{GROUND('#E4DAF1', 250)}
{bulb(200, 52, .95, 'bl')}
{kid(70, 148, .9, fill='#9FD3E8', hair=1, hc=1, eyes='right', mouth='smile', slot=1, cls='l1')}
{kid(140, 140, .95, fill='#F4AFC4', hair=2, hc=0, eyes='closed', mouth='grin', slot=2)}
{kid(170, 140, .95, fill='#C3E6B5', hair=0, hc=2, eyes='closed', mouth='grin', flip=True, slot=3)}
{kid(240, 148, .9, fill='#F7D774', hair=3, hc=3, eyes='side', mouth='smile', flip=True, slot=4)}
""", BULB_CSS + """
.l1{transform-origin:100% 100%}
""")

# U7-09 pull your weight
pull = '<path d="M18 80C30 78 40 74 50 72"/><path d="M82 80C94 78 104 76 114 74"/>'
svg('U7-09', 'A team pulls a rope with a rocket; everyone pulls equally', '#E7F1FA', f"""
{GROUND('#D7E8CF', 240)}
<g class="a fwd">
<path d="M40 208H286" stroke="#A97A44" stroke-width="4"/>
<g transform="translate(330 196) rotate(90) scale(.5) translate(-200 -120)">{rocket()}</g>
<g stroke="{I}" stroke-width="2.4" fill="#fff"><circle cx="306" cy="232" r="8"/><circle cx="352" cy="232" r="8"/></g>
</g>
{kid(30, 138, .9, fill='#9FD3E8', hair=1, hc=1, eyes='happy', mouth='flat', arms=pull, slot=1)}
{kid(100, 138, .9, fill='#F4AFC4', hair=2, hc=0, eyes='happy', mouth='flat', arms=pull, slot=2)}
{kid(170, 138, .9, fill='#C3E6B5', hair=0, hc=2, eyes='happy', mouth='flat', arms=pull, slot=3)}
""", """
.fwd{animation:fw 3s ease-in-out infinite}@keyframes fw{0%,100%{transform:translateX(0)}50%{transform:translateX(-24px)}}
.stu{animation:lean 3s ease-in-out infinite}@keyframes lean{0%,100%{transform:translateX(0)}50%{transform:translateX(-14px)}}
""")

# U7-10 too many cooks spoil the broth
hat = lambda x, y, r: f'<g transform="translate({x} {y}) rotate({r})" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"><path d="M-12 0V-14C-22 -16 -22 -32 -10 -30C-8 -40 8 -40 10 -30C22 -32 22 -16 12 -14V0Z" fill="#fff"/></g>'
ladle = lambda x, y, r: f'<g transform="translate({x} {y}) rotate({r})"><g class="a st" stroke="{I}" stroke-width="2.4" stroke-linecap="round"><path d="M0 0V-60" stroke-width="4"/><ellipse cx="0" cy="4" rx="9" ry="6" fill="#B8BEC9"/></g></g>'
svg('U7-10', 'Five chefs add things to one pot; the soup turns purple', '#FDF1E4', f"""
{GROUND('#EBD9C2', 250)}
{ladle(150, 150, -30)}{ladle(185, 146, -10)}{ladle(215, 146, 10)}{ladle(250, 150, 30)}{ladle(200, 150, 0)}
{hat(70, 90, -20)}{hat(120, 50, -8)}{hat(200, 34, 0)}{hat(280, 50, 8)}{hat(330, 90, 20)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M110 160H290L276 244H124Z" fill="#8A93A6"/><path d="M96 168h14M290 168h14" stroke-width="5"/>
<ellipse cx="200" cy="160" rx="90" ry="14" fill="#9B6FD0"/></g>
<g class="a bub" fill="#C3B0EA" stroke="{I}" stroke-width="1.8">{''.join(f'<circle class="b{i}" cx="{x}" cy="150" r="{r}"/>' for i, (x, r) in enumerate([(150, 8), (190, 11), (230, 7), (260, 9), (170, 6)]))}</g>
""", """
.bub circle{transform-box:fill-box;transform-origin:50% 100%;animation:bb .9s ease-in-out infinite}
.b1{animation-delay:.2s!important}.b2{animation-delay:.45s!important}.b3{animation-delay:.6s!important}.b4{animation-delay:.3s!important}
@keyframes bb{0%{transform:translateY(0) scale(.4);opacity:0}40%{opacity:1}100%{transform:translateY(-34px) scale(1.2);opacity:0}}
.st{transform-box:fill-box;transform-origin:50% 0%;animation:sw .6s ease-in-out infinite alternate}@keyframes sw{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
""")

# U7-11 on the same wavelength
wave = lambda x: f'<path d="M{x} 0q10 -14 20 0t20 0t20 0t20 0" fill="none" stroke="#9B6FD0" stroke-width="3.4" stroke-linecap="round"/>'
svg('U7-11', 'Two students with matching radio waves above their heads', '#EEF3FB', f"""
{GROUND('#DCE6F2', 248)}
<g transform="translate(0 74)"><g class="a wv">{wave(70)}{wave(250)}</g></g>
<g transform="translate(0 96)"><g class="a wv w2">{wave(70)}{wave(250)}</g></g>
{kid(60, 136, 1.02, fill='#9FD3E8', hair=1, hc=1, eyes='right', mouth='grin', slot=1)}
{kid(240, 136, 1.02, fill='#F4AFC4', hair=2, hc=3, eyes='side', mouth='grin', flip=True, slot=2)}
""", """
.wv{animation:wv 1.4s linear infinite}.w2{animation-delay:.2s}@keyframes wv{0%{transform:translateX(0)}50%{transform:translateX(10px)}100%{transform:translateX(0)}}
""")

# U7-12 ahead of your time
svg('U7-12', 'A Victorian lady types on a laptop at an old desk', '#F6EEE2', f"""
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="40" y="40" width="80" height="100" rx="40" fill="#F3E6D2"/><path d="M80 40V140M40 90H120" stroke-width="2"/></g>
{GROUND('#D9C2A6', 252)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M110 168C96 168 92 250 100 252H170C176 230 164 168 150 168Z" fill="#7B5EA7"/>
<path d="M118 168C118 152 142 152 142 168Z" fill="#fff"/>
<circle cx="130" cy="132" r="20" fill="#FFE2C6"/><circle cx="122" cy="104" r="12" fill="#6B4A3A"/><path d="M110 128C110 108 150 108 150 128C144 120 116 120 110 128Z" fill="#6B4A3A"/>
<path d="M136 130h0" stroke-width="4"/><path d="M146 184C166 190 186 190 204 182" fill="none"/>
<path d="M190 182H340V196H190Z" fill="#A97A44"/><path d="M200 196V252M330 196V252" stroke-width="5"/>
<path d="M220 180L230 140H300L300 180Z" fill="#5C6377"/><rect x="236" y="146" width="58" height="30" rx="3" fill="#BFE7FA"/><path d="M210 182H310" stroke-width="4"/>
</g>
<g transform="translate(265 161)"><g class="a load"><circle r="9" fill="none" stroke="#fff" stroke-width="3.4" stroke-dasharray="14 8"/></g></g>
""", """
.load{transform-box:fill-box;transform-origin:50% 50%;animation:ld 1.2s linear infinite}@keyframes ld{to{transform:rotate(360deg)}}
""")

# U7-13 by accident
svg('U7-13', 'A petri dish near an open window; a mould appears', '#EEF6F2', f"""
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="220" y="30" width="150" height="130" fill="#BFE7FA"/><path d="M220 30L180 50V178L220 160Z" fill="#fff"/><path d="M295 30V160M220 95H370" stroke-width="2"/></g>
{cloud(240, 60, .7)}
<g class="a breeze" stroke="#9FB4C7" stroke-width="3" stroke-linecap="round" fill="none"><path d="M170 100q-20 -6 -40 0M170 122q-26 -6 -50 2"/></g>
<rect x="0" y="210" width="400" height="90" fill="#E8DCC8"/><path d="M0 210H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6"><ellipse cx="140" cy="212" rx="70" ry="18" fill="#F7F3EE"/><ellipse cx="140" cy="208" rx="62" ry="13" fill="#FFF6CF"/></g>
<g transform="translate(150 208)"><g class="a mould"><ellipse rx="28" ry="7" fill="#A9D18E" stroke="#5E9A5E" stroke-width="1.8"/><ellipse cx="-6" rx="10" ry="3" fill="#7FA88A"/></g></g>
""", """
.mould{transform-box:fill-box;transform-origin:50% 50%;animation:ml 4s ease-out infinite}@keyframes ml{0%{transform:scale(0)}70%,90%{transform:scale(1)}100%{transform:scale(0)}}
.breeze{animation:bz 2s ease-in-out infinite}@keyframes bz{0%,100%{transform:translateX(0);opacity:.3}50%{transform:translateX(-12px);opacity:1}}
""")

# U7-14 the sky's the limit
svg('U7-14', 'A rocket flies higher and higher past the clouds', '#DCEBFA', f"""
{cloud(30, 160, 1)}{cloud(270, 200, .9)}{cloud(250, 50, .7)}{cloud(40, 30, .6)}
<g class="a fly"><g transform="translate(200 160) scale(.55) translate(-200 -130)">{rocket()}<path d="M186 214C188 240 196 252 200 264C204 252 212 240 214 214Z" fill="#FFD25A" stroke="{I}" stroke-width="2.4"/></g></g>
""", """
.fly{animation:fy 3.5s ease-in infinite}@keyframes fy{0%{transform:translateY(160px)}100%{transform:translateY(-260px)}}
""")

# U7-15 light years ahead
phone = lambda c, old=False: (f'<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="-18" y="-34" width="36" height="68" rx="8" fill="{c}"/><rect x="-13" y="-26" width="26" height="46" rx="3" fill="#BFE7FA"/><circle cy="27" r="2.4" fill="#fff"/></g>' if not old else
    f'<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M8 -34V-50" stroke-width="3"/><rect x="-18" y="-34" width="36" height="68" rx="6" fill="{c}"/><rect x="-12" y="-26" width="24" height="16" fill="#C9D3A6"/>' + ''.join(f'<rect x="{-12 + (i % 3) * 9}" y="{-4 + (i // 3) * 9}" width="6" height="5" rx="1" fill="#fff" stroke-width="1.4"/>' for i in range(9)) + '</g>')
svg('U7-15', 'A new phone zooms past an old phone on a racetrack', '#F2F2F6', f"""
<rect x="0" y="150" width="400" height="150" fill="#8A93A6"/><path d="M0 150H400" stroke="{I}" stroke-width="2.6"/>
<path d="M0 224H400" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/>
<g transform="translate(120 190)">{phone('#B8BEC9', True)}</g>
<g class="a zoom"><g transform="translate(280 254)">{phone('#9B6FD0')}</g>
<g stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M230 236h-40M230 254h-60M230 272h-36"/></g></g>
<g stroke="{I}" stroke-width="2.6"><path d="M360 60V140" stroke-width="3"/></g>
<g fill="{I}">{''.join(f'<rect x="{362 + (i % 2) * 10}" y="{60 + (i // 2) * 10}" width="10" height="10" fill="{I if (i + i // 2) % 2 == 0 else "#fff"}"/>' for i in range(6))}</g>
""", """
.zoom{animation:zm 1.6s ease-in-out infinite alternate}@keyframes zm{from{transform:translateX(-30px)}to{transform:translateX(16px)}}
""")
print('U7 done')
