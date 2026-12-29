import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
UP='<path d="M18 76C8 66 6 56 10 48"/><path d="M82 76C92 66 94 56 90 48"/>'
WAVE='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 66 94 56 90 48"/>'
def book(x,y,w=70,h=16,c='#F28B82',cls=''):
    return f'<g class="a {cls}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="{c}" stroke="{I}" stroke-width="2.4"/><path d="M{x+6} {y+h/2}H{x+w-10}" stroke="#fff" stroke-width="2" opacity=".7"/></g>'
def bulb(x,y,s=1,cls=''):
    return f'''<g transform="translate({x} {y}) scale({s})"><g class="a {cls}"><path d="M0 -18C-12 -18 -16 -6 -12 2C-9 8 -6 10 -6 16H6C6 10 9 8 12 2C16 -6 12 -18 0 -18Z" fill="#FFE27A" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><rect x="-6" y="16" width="12" height="7" rx="2" fill="#B8BEC9" stroke="{I}" stroke-width="2"/></g></g>'''
def bulboff(x,y,s=1):
    return f'''<g transform="translate({x} {y}) scale({s})"><path d="M0 -18C-12 -18 -16 -6 -12 2C-9 8 -6 10 -6 16H6C6 10 9 8 12 2C16 -6 12 -18 0 -18Z" fill="#F4F1EA" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><rect x="-6" y="16" width="12" height="7" rx="2" fill="#B8BEC9" stroke="{I}" stroke-width="2"/></g>'''
def spark(x,y,s=1,c='#FFD25A'):
    return f'<path transform="translate({x} {y}) scale({s})" d="M0 -10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="{c}" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"/>'

# U5-01 hit the books
svg('U5-01','The mascot taps a pile of books with a pencil like a drummer','#EAF1FB',f"""
{GROUND('#D6DDEB',240)}
<g transform="translate(0 0)">
{book(200,222,96,18,'#6E9CCB','b1')}{book(206,204,84,18,'#F7D774','b2')}{book(198,186,92,18,'#F28B82','b3')}{book(210,168,74,18,'#A9D8C4','b4')}
</g>
<g {FONT} font-size="24" fill="{I}" class="a notes"><text x="300" y="120">♪</text><text x="180" y="110">♫</text></g>
{mas(70,124,1.08,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><g class="a stick"><path d="M82 78C96 74 108 66 118 60"/><path d="M116 62L150 52" stroke="#E0B33A" stroke-width="5"/><path d="M150 52l8 -2" stroke="#F28BA8" stroke-width="5"/></g>')}
""","""
.stick{transform-box:fill-box;transform-origin:0% 100%;animation:tap .5s ease-in-out infinite}
@keyframes tap{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(14deg)}}
.b4{transform-box:fill-box;animation:bb .5s ease-in-out infinite}.b3{transform-box:fill-box;animation:bb .5s ease-in-out infinite;animation-delay:.08s}
.b2{transform-box:fill-box;animation:bb .5s ease-in-out infinite;animation-delay:.16s}
@keyframes bb{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.notes{animation:nt 1s ease-in-out infinite}@keyframes nt{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
""")

# U5-02 learn by heart
words=''.join(f'<g class="a w{i}"><rect x="{x}" y="{y}" width="34" height="14" rx="5" fill="#fff" stroke="{I}" stroke-width="1.8"/><path d="M{x+6} {y+7}h22" stroke="{I}" stroke-width="2" stroke-linecap="round"/></g>' for i,(x,y) in enumerate([(120,92),(110,118),(126,144)]))
svg('U5-02','Words fly from a book into a heart drawn on the mascot\'s chest','#FDEEF1',f"""
{GROUND('#F5D9DE',240)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M40 200L90 186L140 200V230L90 216L40 230Z" fill="#fff"/><path d="M90 186V216"/><path d="M40 200L36 232L90 220L144 232L140 200" fill="#6E9CCB"/></g>
<g fill="none" stroke="{I}" stroke-width="1.6" opacity=".6"><path d="M50 204l32 -8M50 212l32 -8M98 196l32 8M98 204l32 8"/></g>
{words}
{mas(220,122,1.1,eyes='happy',mouth='smile')}
<g class="a heart"><path d="M275 214C262 204 256 196 262 189C267 184 273 186 275 191C277 186 283 184 288 189C294 196 288 204 275 214Z" fill="#F28BA8" stroke="{I}" stroke-width="2.2" stroke-linejoin="round"/></g>
""","""
.w0,.w1,.w2{animation:fly 3s ease-in infinite;opacity:0}.w1{animation-delay:1s}.w2{animation-delay:2s}
@keyframes fly{0%{transform:translate(0,40px) scale(.6);opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translate(140px,80px) scale(.2);opacity:0}}
.heart{transform-box:fill-box;transform-origin:50% 50%;animation:hb 3s ease-in-out infinite}
@keyframes hb{0%,100%{transform:scale(1);filter:none}50%{transform:scale(1.25);filter:drop-shadow(0 0 6px #FFD25A)}}
""")

# U5-03 pass with flying colours
rib=''.join(f'<path class="rb rb{i}" d="M{150+i*0} {60+i*12}q30 -8 60 0t60 0" fill="none" stroke="{c}" stroke-width="8" stroke-linecap="round"/>' for i,c in enumerate(['#F28B82','#F7D774','#A9D8C4','#6E9CCB','#C3B0EA']))
svg('U5-03','A certificate rises like a flag with rainbow colours','#EEF6FF',f"""
{GROUND('#CFE3C3',244)}
<path d="M140 240V40" stroke="{I}" stroke-width="4" stroke-linecap="round"/><circle cx="140" cy="38" r="5" fill="#FFD25A" stroke="{I}" stroke-width="2.4"/>
<g class="a rise"><g class="a wavef">{rib}
<rect x="144" y="48" width="96" height="60" rx="6" fill="#FFFDF5" stroke="{I}" stroke-width="2.6"/>
<path d="M158 64h60M158 74h44" stroke="{I}" stroke-width="2.2" stroke-linecap="round"/><circle cx="222" cy="92" r="8" fill="#F28B82" stroke="{I}" stroke-width="2"/><path d="M218 99l-3 8M226 99l3 8" stroke="{I}" stroke-width="2"/>
</g></g>
{kid(180,130,1.05,fill='#F7D774',hair=1,hc=1,eyes='happy',mouth='grin',arms=UP,slot=1)}
{kid(276,136,1,fill='#A9D8C4',hair=2,hc=3,eyes='happy',mouth='laugh',arms=UP,slot=2,flip=True)}
""","""
.rise{animation:rs 4s ease-in-out infinite}@keyframes rs{0%{transform:translateY(110px)}40%,100%{transform:translateY(0)}}
.rb{transform-box:fill-box;animation:wv 1.2s ease-in-out infinite}.rb1{animation-delay:-.2s}.rb2{animation-delay:-.4s}.rb3{animation-delay:-.6s}.rb4{animation-delay:-.8s}
@keyframes wv{0%,100%{transform:skewY(0)}50%{transform:skewY(4deg)}}
.rb{opacity:.9}
""")

# U5-04 teacher's pet
svg('U5-04','A tiny cartoon pet sits on a desk next to an apple','#F3F7EA',f"""
<rect x="0" y="0" width="400" height="300" fill="#F3F7EA"/>
<rect x="30" y="30" width="150" height="90" rx="8" fill="#3F6F5A" stroke="{I}" stroke-width="2.6"/><path d="M46 56h70M46 74h96M46 92h50" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="60" y="196" width="290" height="20" rx="4" fill="#C9A27E"/><path d="M80 216V286M330 216V286" stroke-width="6" stroke-linecap="round"/></g>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><path d="M110 196C94 196 90 170 102 160C108 156 114 158 116 162C118 158 126 156 132 160C142 170 136 196 120 196Z" fill="#F28B82"/><path d="M116 160C116 152 120 148 124 146" fill="none" stroke-linecap="round"/><path d="M118 152C124 144 134 146 136 150C130 154 124 154 118 152Z" fill="#9BCB7C"/></g>
<g transform="translate(210 120)">
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M10 76C0 76 -4 64 4 58C-6 50 4 30 26 30C46 30 58 46 52 60C60 66 56 76 46 76Z" fill="#E9C9A2"/>
<path d="M6 40L0 18L18 30Z" fill="#E9C9A2"/><path d="M44 32L52 12L56 36Z" fill="#E9C9A2"/>
<circle cx="20" cy="48" r="4" fill="{I}"/><circle cx="36" cy="48" r="4" fill="{I}"/><path d="M24 58q4 4 8 0" fill="none"/>
<circle cx="14" cy="56" r="3.4" fill="#F08A9B" stroke="none" opacity=".5"/><circle cx="42" cy="56" r="3.4" fill="#F08A9B" stroke="none" opacity=".5"/>
<path d="M56 68C72 70 74 56 68 50" fill="none"/>
<g class="a flag"><path d="M52 60L70 20" stroke-width="2.4"/><path d="M70 20L96 26L72 36Z" fill="#F7D774"/></g>
</g></g>
""","""
.flag{transform-box:fill-box;transform-origin:0% 100%;animation:fl 1.4s ease-in-out infinite}
@keyframes fl{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(12deg)}}
""")

# U5-05 bite off more than you can chew
svg('U5-05','The mascot tries to eat a giant sandwich labelled homework','#FFF4E2',f"""
{GROUND('#F1DEC2',244)}
<g transform="translate(160 86)" stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<path d="M0 40Q110 10 220 40V58H0Z" fill="#E9B872"/>
<path d="M-6 58Q30 52 60 62Q100 52 140 62Q180 52 226 58L222 72H-2Z" fill="#9BCB7C"/>
<rect x="2" y="70" width="216" height="16" rx="6" fill="#F28B82"/>
<rect x="0" y="86" width="220" height="14" rx="5" fill="#F7D774"/>
<path d="M0 100H220V116Q110 132 0 116Z" fill="#E9B872"/>
<rect x="46" y="22" width="120" height="26" rx="8" fill="#fff"/>
<text x="106" y="41" text-anchor="middle" {FONT} font-size="17" fill="{I}" stroke="none">homework</text>
</g>
<g class="a puff">{mas(28,122,1.06,eyes='wide',mouth='puff',cheeks=9)}</g>
<g class="a sweat" fill="#BFE7FA" stroke="{I}" stroke-width="1.8"><path d="M46 132q-5 8 0 11q5 -3 0 -11z"/></g>
""","""
.puff{transform-box:fill-box;transform-origin:50% 100%;animation:pf 1.6s ease-in-out infinite}
@keyframes pf{0%,100%{transform:scale(1)}50%{transform:scale(1.08,1.04)}}
.sweat{animation:sw 1.6s ease-in infinite}@keyframes sw{0%{transform:translateY(0);opacity:1}100%{transform:translateY(20px);opacity:0}}
""")

# U5-06 brainstorm
bulbs=''.join(bulb(x,y,.8,f'bl b{i}') for i,(x,y) in enumerate([(120,104),(190,120),(260,100),(320,124),(90,140)]))
svg('U5-06','Little lightning bolts and light bulbs rain from a cloud over a group','#EEF0FB',f"""
{GROUND('#D9DCEF',246)}
{cloud(110,10,2.2,'#fff')}
<g fill="#FFD25A" stroke="{I}" stroke-width="2" stroke-linejoin="round" class="a zap"><path d="M150 92l-8 16h8l-6 14 16 -20h-8l6 -10z"/><path d="M290 88l-8 16h8l-6 14 16 -20h-8l6 -10z"/></g>
{bulbs}
{kid(40,142,.95,fill='#A9D8C4',hair=0,hc=0,eyes='up',mouth='o',slot=1)}
{kid(150,146,.92,fill='#F7D774',hair=2,hc=3,eyes='up',mouth='smile',arms=UP,slot=2)}
{kid(260,142,.95,fill='#C3B0EA',hair=1,hc=1,eyes='up',mouth='grin',slot=3,flip=True)}
""","""
.bl path{fill:#F4F1EA;animation:on 3s steps(1) infinite}
.b1 path{animation-delay:.4s}.b2 path{animation-delay:.8s}.b3 path{animation-delay:1.2s}.b4 path{animation-delay:1.6s}
@keyframes on{0%{fill:#F4F1EA}30%,90%{fill:#FFE27A}}
.bl rect{fill:#B8BEC9!important}
.zap{animation:zp 1.5s steps(1) infinite}@keyframes zp{0%{opacity:1}50%{opacity:.2}}
""")

# U5-07 cut class
svg('U5-07','An empty chair with a note: Back soon!','#F4F0FA',f"""
<rect x="0" y="236" width="400" height="64" fill="#DCD3EA"/><path d="M0 236H400" stroke="{I}" stroke-width="2.6"/>
<rect x="260" y="40" width="110" height="80" rx="8" fill="#BFE0F2" stroke="{I}" stroke-width="2.6"/><path d="M315 40V120M260 80H370" stroke="{I}" stroke-width="2.4"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="210" y="150" width="140" height="16" rx="4" fill="#C9A27E"/><path d="M222 166V236M338 166V236" stroke-width="5"/>
<path d="M120 100V176" stroke-width="5"/><rect x="104" y="90" width="80" height="58" rx="10" fill="#6E9CCB"/>
<rect x="104" y="170" width="88" height="14" rx="5" fill="#6E9CCB"/><path d="M112 184V236M184 184V236" stroke-width="5"/>
</g>
<g transform="translate(144 104)"><g class="a note"><rect x="-26" y="-4" width="52" height="40" rx="4" fill="#FFE27A" stroke="{I}" stroke-width="2.2"/>
<text x="0" y="13" text-anchor="middle" {FONT} font-size="11" fill="{I}">Back</text><text x="0" y="27" text-anchor="middle" {FONT} font-size="11" fill="{I}">soon!</text>
<circle cx="0" cy="-2" r="3" fill="#F28B82" stroke="{I}" stroke-width="1.6"/></g></g>
""","""
.note{transform-box:fill-box;transform-origin:50% 0%;animation:fl 1.6s ease-in-out infinite}
@keyframes fl{0%,100%{transform:rotate(-6deg) skewX(0)}50%{transform:rotate(5deg) skewX(-4deg)}}
""")

# U5-08 show your work
steps=''.join(f'<g class="a st s{i}"><circle cx="70" cy="{70+i*38}" r="11" fill="#fff" stroke="#fff" stroke-width="2"/><text x="70" y="{75+i*38}" text-anchor="middle" {FONT} font-size="13" fill="#3F6F5A">{i+1}</text><path d="M94 {70+i*38}h{w}" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>' for i,w in enumerate([140,100,170]))
svg('U5-08','Steps appear one by one on a whiteboard before the answer','#F6F3EA',f"""
<rect x="30" y="34" width="340" height="200" rx="12" fill="#3F6F5A" stroke="{I}" stroke-width="2.6"/>
<rect x="30" y="234" width="340" height="12" rx="4" fill="#C9A27E" stroke="{I}" stroke-width="2.4"/>
{steps}
<g class="a st s3"><rect x="250" y="176" width="100" height="40" rx="10" fill="#FFD25A" stroke="{I}" stroke-width="2.4"/><path d="M270 196l10 10 18 -20" fill="none" stroke="{I}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><text x="322" y="202" text-anchor="middle" {FONT} font-size="15" fill="{I}">= 42</text></g>
""","""
.st{opacity:.15;animation:lt 4.8s steps(1) infinite}
.s0{animation-name:l0}.s1{animation-name:l1}.s2{animation-name:l2}.s3{animation-name:l3}
@keyframes l0{0%,10%{opacity:.15}12%,95%{opacity:1}}
@keyframes l1{0%,30%{opacity:.15}32%,95%{opacity:1}}
@keyframes l2{0%,50%{opacity:.15}52%,95%{opacity:1}}
@keyframes l3{0%,70%{opacity:.15}72%,95%{opacity:1}}
""")

# U5-09 learn the ropes
svg('U5-09','The mascot learns to climb a rope in a gym class and waves at the top','#FFF1E6',f"""
<rect x="0" y="0" width="400" height="20" fill="#C9A27E" stroke="{I}" stroke-width="2.4"/>
<rect x="0" y="250" width="400" height="50" fill="#E8C38F"/><path d="M0 250H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2"><rect x="30" y="226" width="110" height="24" rx="6" fill="#6E9CCB"/><rect x="290" y="226" width="80" height="24" rx="6" fill="#6E9CCB"/></g>
<path d="M200 20V240" stroke="#A9773E" stroke-width="10" stroke-linecap="round"/><path d="M200 20V240" stroke="{I}" stroke-width="1.4" stroke-dasharray="4 6"/>
<g fill="#F7D774" stroke="{I}" stroke-width="2"><path d="M60 40l60 10v24l-60 -10Z"/></g>
<g class="a climb">{mas(150,90,.95,eyes='happy',mouth='grin',arms='<path d="M18 74C26 60 40 46 52 40"/><g class="a wv"><path d="M82 74C92 64 96 52 94 42"/></g>')}</g>
""","""
.climb{animation:cl 4s ease-in-out infinite}@keyframes cl{0%{transform:translateY(120px)}60%,100%{transform:translateY(0)}}
.wv{transform-box:fill-box;transform-origin:0% 100%;animation:wv 4s ease-in-out infinite}
@keyframes wv{0%,60%{transform:rotate(0)}70%,90%{transform:rotate(-25deg)}80%,100%{transform:rotate(10deg)}}
""")

# U5-10 drop out (neutral: an avatar walks out to a new path)
svg('U5-10','An avatar walks out of a door marked Course','#EEF4F8',f"""
{GROUND('#D6E3EC',240)}
<rect x="60" y="40" width="150" height="200" fill="#E7DCCF" stroke="{I}" stroke-width="2.6"/>
<rect x="90" y="90" width="80" height="150" fill="#3A2B38" stroke="{I}" stroke-width="2.6"/>
<g class="a door"><rect x="90" y="90" width="80" height="150" fill="#6E9CCB" stroke="{I}" stroke-width="2.6"/><circle cx="160" cy="168" r="4" fill="#FFD25A" stroke="{I}" stroke-width="1.6"/></g>
<rect x="88" y="56" width="84" height="24" rx="6" fill="#fff" stroke="{I}" stroke-width="2.2"/><text x="130" y="73" text-anchor="middle" {FONT} font-size="14" fill="{I}">Course</text>
<path d="M260 240q40 -14 80 0" fill="none" stroke="{I}" stroke-width="2" stroke-dasharray="6 6" opacity=".5"/>
<g class="a walk">{kid(200,128,1,fill='#F7D774',hair=0,hc=1,eyes='right',mouth='smile',slot=1)}</g>
""","""
.door{transform-box:fill-box;transform-origin:0% 50%;animation:dr 4s ease-in-out infinite}
@keyframes dr{0%,10%{transform:scaleX(.15)}70%,100%{transform:scaleX(1)}}
.walk{animation:wk 4s ease-in-out infinite}@keyframes wk{0%{transform:translateX(-80px)}60%,100%{transform:translateX(60px)}}
""")

# U5-11 put your thinking cap on
def cap(x,y,c,i):
    return f'<g transform="translate({x} {y})"><path d="M-30 0Q0 -40 30 0Z" fill="{c}" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 -20V-34" stroke="{I}" stroke-width="2.2"/>{bulb(0,-46,.7,f"cb c{i}")}</g>'
svg('U5-11','The avatars put on funny caps with light bulbs','#F2F0FB',f"""
{GROUND('#E1DCF0',244)}
{kid(50,134,1,fill='#A9D8C4',hair=0,hc=0,eyes='up',mouth='smile',slot=1)}
{kid(150,130,1.02,fill='#F7D774',hair=1,hc=1,eyes='up',mouth='o',slot=2)}
{kid(252,134,1,fill='#C3B0EA',hair=2,hc=3,eyes='up',mouth='grin',slot=3,flip=True)}
{cap(100,174,'#F28B82',0)}{cap(201,170,'#6E9CCB',1)}{cap(302,174,'#9BCB7C',2)}
""","""
.cb path{fill:#F4F1EA;animation:on 2.4s steps(1) infinite}.c1 path{animation-delay:.3s}.c2 path{animation-delay:.6s}
@keyframes on{0%{fill:#F4F1EA}25%,35%{fill:#FFE27A}40%{fill:#F4F1EA}48%,95%{fill:#FFE27A}}
""")

# U5-12 read between the lines
svg('U5-12','A magnifying glass shows hidden words between printed lines','#FBF7EC',f"""
<rect x="50" y="30" width="230" height="240" rx="8" fill="#fff" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="3" stroke-linecap="round" opacity=".75">{''.join(f'<path d="M74 {60+k*28}H{250-((k*37)%60)}"/>' for k in range(8))}</g>
<g class="a hid" {FONT} font-size="11" fill="#D4A017">{''.join(f'<text x="{90+(k%2)*30}" y="{78+k*28}">{t}</text>' for k,t in enumerate(['she is sad','he likes you','not true!','a secret']))}</g>
<g class="a glass"><circle cx="150" cy="120" r="40" fill="rgba(255,226,122,.25)" stroke="{I}" stroke-width="5"/><path d="M178 148L214 184" stroke="{I}" stroke-width="10" stroke-linecap="round"/><path d="M180 150L212 182" stroke="#A9773E" stroke-width="5" stroke-linecap="round"/></g>
{mas(276,128,1.0,eyes='side',mouth='smile',flip=True)}
""","""
.glass{animation:gl 4s ease-in-out infinite}@keyframes gl{0%,100%{transform:translate(0,0)}50%{transform:translate(10px,60px)}}
.hid{animation:hd 4s ease-in-out infinite}@keyframes hd{0%,15%{opacity:0}40%,85%{opacity:1}100%{opacity:0}}
""")

# U5-13 practice makes perfect
def star(cx,cy,r,fill,lw,wob):
    import math
    pts=[]
    for k in range(10):
        a=-math.pi/2+k*math.pi/5; rr=r if k%2==0 else r*.45
        j=wob*((k*7)%5-2)
        pts.append(f'{cx+(rr+j)*math.cos(a):.1f},{cy+(rr+j)*math.sin(a):.1f}')
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{I}" stroke-width="{lw}" stroke-linejoin="round"/>'
pages=''.join(f'<rect x="{30+k*90}" y="50" width="76" height="90" rx="6" fill="#fff" stroke="{I}" stroke-width="2.4"/>' for k in range(4))
svg('U5-13','The mascot\'s drawings get better from left to right','#EEF6EE',f"""
{GROUND('#D3E6D3',244)}
{pages}
{star(68,96,22,'none',2.4,3)}{star(158,96,24,'#FBE7A2',2.4,2)}{star(248,96,26,'#F7D774',2.6,1)}
<g class="a best">{star(338,96,28,'#FFD25A',2.8,0)}</g>
<g class="a sp">{spark(372,58,.9)}{spark(300,140,.7)}</g>
{mas(150,126,1.0,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C96 70 104 64 110 56"/><path d="M108 58L120 40" stroke="#F28B82" stroke-width="5"/>')}
""","""
.best{transform-box:fill-box;transform-origin:50% 50%;animation:bs 2s ease-in-out infinite}
@keyframes bs{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.sp path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 1.6s ease-in-out infinite}.sp path+path{animation-delay:.8s}
@keyframes tw{0%,100%{transform:scale(.4)}50%{transform:scale(1.2)}}
""")

# U5-14 a quick learner
svg('U5-14','An avatar on skis zooms past a Beginners sign','#EAF3FB',f"""
<path d="M0 150L400 250V300H0Z" fill="#fff" stroke="{I}" stroke-width="2.6"/>
<path d="M240 40L300 0H400V60Z" fill="#DDE8F3"/><path d="M0 120L80 60L160 110Z" fill="#DDE8F3" stroke="{I}" stroke-width="2" stroke-linejoin="round"/>
<g stroke="{I}" stroke-width="2.4"><path d="M330 236V176" stroke-width="4"/><rect x="290" y="150" width="84" height="28" rx="6" fill="#9BCB7C"/></g>
<text x="332" y="169" text-anchor="middle" {FONT} font-size="13" fill="{I}">Beginners</text>
<g class="a ski"><g transform="rotate(14 200 200)">
<g class="a lines" stroke="#9FB9D6" stroke-width="4" stroke-linecap="round"><path d="M60 170h-40M64 190h-56M62 210h-34"/></g>
{kid(90,104,1,fill='#F28B82',hair=3,hc=0,eyes='happy',mouth='grin',arms='<path d="M18 80C6 84 0 92 -4 100"/><path d="M82 80C94 84 100 92 104 100"/>',slot=1)}
<path d="M70 212H210q10 0 14 -8" fill="none" stroke="#6E9CCB" stroke-width="6" stroke-linecap="round"/>
</g></g>
""","""
.ski{animation:zm 2.6s ease-in infinite}@keyframes zm{0%{transform:translate(-160px,-40px)}100%{transform:translate(260px,70px)}}
.lines{animation:ln .3s linear infinite}@keyframes ln{50%{opacity:.4}}
""")

# U5-15 the early bird catches the worm
svg('U5-15','A bird with a school bag catches a worm at sunrise','#FFE9D6',f"""
<g class="a sunr"><circle cx="300" cy="230" r="46" fill="#FFD25A" stroke="{I}" stroke-width="2.6"/></g>
{GROUND('#B9D79E',230)}
<path d="M0 230Q100 214 200 230T400 230" fill="#9BCB7C" stroke="{I}" stroke-width="2.4"/>
<g transform="translate(130 120)" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M10 60C10 20 70 10 90 40C100 56 96 80 70 90C40 98 10 90 10 60Z" fill="#6E9CCB"/>
<path d="M30 52C40 70 62 72 70 60" fill="#9FC3E6"/>
<rect x="-8" y="40" width="28" height="34" rx="6" fill="#F28B82"/><path d="M-2 46h16" />
<circle cx="70" cy="42" r="7" fill="#fff"/><circle cx="72" cy="42" r="3.2" fill="{I}" stroke="none"/>
<path d="M90 46L118 52L92 60Z" fill="#FFB547"/>
<path d="M40 92v14M60 92v14M36 106h10M56 106h10"/>
</g>
<g class="a worm"><path d="M246 182q6 -10 12 0t12 0t12 0" fill="none" stroke="#F08A9B" stroke-width="7" stroke-linecap="round"/><path d="M246 182q6 -10 12 0t12 0t12 0" fill="none" stroke="{I}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/></g>
""","""
.sunr{animation:sr 5s ease-out infinite}@keyframes sr{0%{transform:translateY(60px)}70%,100%{transform:translateY(0)}}
.worm{transform-box:fill-box;animation:wm 1.2s ease-in-out infinite}@keyframes wm{0%,100%{transform:translateX(0) scaleX(1)}50%{transform:translateX(-4px) scaleX(.85)}}
""")
