# Az Idiom of the day jelenetei: a kabalafigura az avatarok stílusában (INK 2.6 vonal, pasztell, pír, talajárnyék)
import os
INK='#241422'; OUT=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../public/idioms/')
BODY='M50 26C76 26 86 44 85 64C84 86 70 98 50 98C42 98 36 97 30 95L18 104L22 90C16 84 14 74 15 64C16 44 24 26 50 26Z'
def eye(cx,cy,r=7.5,dx=0.12,dy=0.1):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#fff"/><circle cx="{cx+r*dx:.1f}" cy="{cy+r*dy:.1f}" r="{r*.45:.1f}" fill="{INK}" stroke="none"/><circle cx="{cx+r*.3:.1f}" cy="{cy-r*.15:.1f}" r="{r*.14:.1f}" fill="#fff" stroke="none"/>'
def mascot(tx,ty,s,fill='#C3B0EA',eyes='two',mouth='smile',arms=True,cls='',extra='',cheeks=4,flip=False):
    y=58
    ey={'two':eye(40,y)+eye(60,y),'side':eye(40,y,7.5,-.45,.05)+eye(60,y,7.5,-.45,.05),'up':eye(40,y,7.5,.1,-.4)+eye(60,y,7.5,.1,-.4),'wide':eye(39,y,9,.1,.1)+eye(61,y,9,.1,.1),'sleepy':f'<path d="M34 {y+1}Q40 {y+5} 46 {y+1}M54 {y+1}Q60 {y+5} 66 {y+1}" fill="none"/><path d="M34 {y-7}l11 -4M66 {y-7}l-11 -4" stroke-width="2"/>','happy':f'<path d="M34 {y}Q40 {y-6} 46 {y}M54 {y}Q60 {y-6} 66 {y}" fill="none"/>'}[eyes]
    my=y+17
    mo={'smile':f'<path d="M40 {my}Q50 {my+10} 60 {my}" fill="none"/>','o':f'<ellipse cx="44" cy="{my+3}" rx="3.2" ry="3.8" fill="{INK}"/>','puff':f'<path d="M43 {my+3}Q50 {my+6} 57 {my+3}" fill="none"/>','grin':f'<path d="M38 {my}Q50 {my+14} 62 {my}Z" fill="{INK}"/><path d="M45 {my+.5}h4v4h-4z" fill="#fff" stroke="none"/>','open':f'<ellipse cx="50" cy="{my+5}" rx="9" ry="8" fill="{INK}"/><path d="M44 {my+9}q6 -4 12 0" fill="#F08A9B" stroke="none"/>','sad':f'<path d="M42 {my+6}Q50 {my} 58 {my+6}" fill="none"/>'}[mouth]
    ar=f'<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C91 86 91 92 84 96"/>' if arms is True else (arms or '')
    tr=f'translate({tx} {ty}) scale({s})'+(' translate(100 0) scale(-1 1)' if flip else '')
    return f'''<g class="m {cls}" transform="{tr}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="50" cy="106" rx="28" ry="3.5" fill="rgba(36,20,34,.12)" stroke="none"/>
<g class="body"><path d="M36 96v8h9v-6" fill="{fill}"/><path d="M55 98v6h9v-8" fill="{fill}"/>
<path d="{BODY}" fill="{fill}"/><path d="M50 26C48 17 54 12 59 15" /><circle cx="60" cy="15" r="3.2" fill="#FFD25A"/>
{ar}<circle cx="31" cy="{my-2}" r="{cheeks}" fill="#F08A9B" stroke="none" opacity=".45"/><circle cx="69" cy="{my-2}" r="{cheeks}" fill="#F08A9B" stroke="none" opacity=".45"/>
{ey}{mo}{extra}</g></g>'''
def svg(name,title,bg,body,css):
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="{title}">
<style>
.m,.body,.a{{transform-box:fill-box}}
{css}
@media (prefers-reduced-motion: reduce){{*{{animation:none!important}}}}
</style>
<clipPath id="card"><rect width="400" height="300" rx="28"/></clipPath>
<g clip-path="url(#card)">
<rect width="400" height="300" fill="{bg}"/>
{body}
</g>
</svg>
'''
    open(OUT+name+'.svg','w').write(s)
DROP='<path d="M0 -7q-5 8 0 11q5 -3 0 -11z" fill="#BFE7FA" stroke="#241422" stroke-width="1.8" stroke-linejoin="round"/>'


# U3-01 under the weather
svg('U3-01','A sunny park: the mascot walks with its own little grey rain cloud above its head, holding a tissue','#E7F0FA',f"""
<circle cx="340" cy="56" r="26" fill="#FFD25A" stroke="{INK}" stroke-width="2.6"/>
<g class="a rays" stroke="#E0B33A" stroke-width="3" stroke-linecap="round"><path d="M340 16v-8M340 104v-8M300 56h-8M388 56h-8M312 28l-6-6M368 84l6 6M368 28l6-6M312 84l-6 6"/></g>
<path d="M0 214C80 196 160 204 240 198C310 194 360 204 400 200V300H0Z" fill="#CFE3C3" stroke="{INK}" stroke-width="2.6"/>
<g stroke="{INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M330 214V150" stroke-width="6"/><path d="M330 214V150" stroke="#C9A27E" stroke-width="2.4"/><circle cx="330" cy="132" r="34" fill="#A9D18E"/><circle cx="306" cy="150" r="18" fill="#A9D18E"/><circle cx="356" cy="148" r="18" fill="#A9D18E"/></g>
<g fill="#F4AFC4" stroke="{INK}" stroke-width="1.6">{''.join(f'<circle cx="{x}" cy="{y}" r="4"/>' for x,y in [(40,240),(70,256),(270,236),(300,258),(360,244)])}</g>
<g transform="translate(-6 30)"><g class="a cloudgrp">
 <g class="a drops" stroke="#6E9CCB" stroke-width="3" stroke-linecap="round"><path class="d1" d="M118 86v8"/><path class="d2" d="M136 90v8"/><path class="d3" d="M154 86v8"/><path class="d4" d="M172 90v8"/></g>
 <path d="M106 80C96 80 92 64 104 60C102 46 120 40 128 50C134 36 158 38 160 52C174 48 186 60 178 72C188 76 184 90 172 88H110Q104 86 106 80Z" fill="#B8BEC9" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"/>
</g></g>
<g class="sneezer">{mascot(92,110,1.15,eyes='sleepy',mouth='sad',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 74C90 70 96 66 98 60"/>',extra='<path d="M92 48l10-4 4 12-10 4z" fill="#fff" stroke-width="2"/><path d="M47 70q3 2 6 0" stroke-width="1.6"/>')}</g>
<g class="a achoo" font-family="Arial Rounded MT Bold,Nunito,Arial,sans-serif" font-weight="800" font-size="18" fill="{INK}"><text x="214" y="150">Achoo!</text></g>
""","""
.rays{transform-origin:50% 50%;animation:spin 12s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.drops path{animation:rain 1s linear infinite;opacity:0}
.drops .d2{animation-delay:.3s}.drops .d3{animation-delay:.55s}.drops .d4{animation-delay:.8s}
@keyframes rain{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(46px);opacity:0}}
.sneezer{transform-box:fill-box;transform-origin:50% 100%;animation:sneeze 3.6s ease-in-out infinite}
@keyframes sneeze{0%,70%,100%{transform:rotate(0)}76%{transform:rotate(-4deg) translateY(-3px)}82%{transform:rotate(5deg)}88%{transform:rotate(0)}}
.achoo{opacity:0;animation:achoo 3.6s ease-out infinite}
@keyframes achoo{0%,76%{opacity:0;transform:translate(0,0)}80%{opacity:1}96%{opacity:1;transform:translate(6px,-6px)}100%{opacity:0}}
""")

# U3-05 bite off more than you can chew
SAND=f"""<g class="a sandwich" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M186 250H354Q366 250 366 238Q366 226 354 226H186Q174 226 174 238Q174 250 186 250Z" fill="#F7D08A"/>
<path d="M180 226Q196 214 208 226Q222 214 236 226Q250 214 264 226Q278 214 292 226Q306 214 320 226Q334 214 348 226Q360 216 362 226" fill="#A9D18E"/>
<rect x="184" y="196" width="174" height="24" rx="8" fill="#C9A27E"/>
<path d="M182 196H360V184H182Z" fill="#F7D774"/><path d="M206 196l10 12 10-12M300 196l10 12 10-12" fill="#F7D774"/>
<ellipse cx="218" cy="176" rx="26" ry="9" fill="#F28B82"/><ellipse cx="286" cy="176" rx="26" ry="9" fill="#F28B82"/><ellipse cx="342" cy="176" rx="18" ry="9" fill="#F28B82"/>
<path d="M180 160Q196 148 208 160Q222 148 236 160Q250 148 264 160Q278 148 292 160Q306 148 320 160Q334 148 348 160Q360 150 362 160" fill="#A9D18E"/>
<path d="M182 160H360V146H182Z" fill="#F7D08A"/>
<rect x="186" y="118" width="170" height="26" rx="8" fill="#C9A27E"/>
<path d="M182 118H360V106H182Z" fill="#F7D774"/>
<ellipse cx="240" cy="98" rx="30" ry="9" fill="#F28B82"/><ellipse cx="310" cy="98" rx="30" ry="9" fill="#F28B82"/>
<path d="M180 88Q196 76 208 88Q222 76 236 88Q250 76 264 88Q278 76 292 88Q306 76 320 88Q334 76 348 88Q360 78 362 88" fill="#A9D18E"/>
<path d="M176 88C176 40 220 28 270 28C320 28 366 40 366 88Z" fill="#F7D08A"/>
<g fill="#FBF6EC" stroke="none"><ellipse cx="236" cy="52" rx="3" ry="2"/><ellipse cx="282" cy="44" rx="3" ry="2"/><ellipse cx="322" cy="56" rx="3" ry="2"/><ellipse cx="262" cy="66" rx="3" ry="2"/></g>
<path d="M270 28V14" stroke-width="2.4"/><path d="M262 16h16" stroke="#D9675F" stroke-width="5"/>
</g>"""
svg('U3-05','The mascot tries to bite an enormous sandwich that is taller than itself','#FFF4D6',f"""
<rect x="0" y="252" width="400" height="48" fill="#E9B872"/><path d="M0 252H400" stroke="{INK}" stroke-width="2.6"/>
<ellipse cx="270" cy="252" rx="100" ry="6" fill="rgba(36,20,34,.12)"/>
{SAND}
{mascot(52,130,1.08,eyes='wide',mouth='open',cls='reach',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 72C94 66 104 62 112 62"/>')}
""","""
.sandwich{transform-box:fill-box;transform-origin:50% 100%;animation:wobble 2.4s ease-in-out infinite}
@keyframes wobble{0%,100%{transform:rotate(0)}25%{transform:rotate(2.2deg)}75%{transform:rotate(-2.2deg)}}
.reach .body{transform-origin:50% 100%;animation:reach 2.4s ease-in-out infinite}
@keyframes reach{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.04)}}
""")

# U4-01 it's raining cats and dogs
def pet(kind,c):
    um=f'<path d="M-14 -18Q0 -34 14 -18Z" fill="{c}"/><path d="M0 -18V-4" stroke-width="1.8"/><path d="M0 -34v-3" stroke-width="1.8"/>'
    if kind=='cat':
        b=f'<path d="M-8 -6L-9 -13L-3 -9ZM8 -6L9 -13L3 -9Z" fill="#F7C873"/><circle cx="0" cy="0" r="9" fill="#F7C873"/><path d="M-6 9Q0 18 6 9" fill="#F7C873"/><circle cx="-3" cy="-1" r="1.3" fill="#241422" stroke="none"/><circle cx="3" cy="-1" r="1.3" fill="#241422" stroke="none"/><path d="M-1.5 3q1.5 1.5 3 0" stroke-width="1.4"/>'
    else:
        b=f'<circle cx="0" cy="0" r="9" fill="#F6D2B5"/><path d="M-8 -5C-14 -4 -14 6 -9 6ZM8 -5C14 -4 14 6 9 6Z" fill="#C9A27E"/><path d="M-6 9Q0 18 6 9" fill="#F6D2B5"/><circle cx="-3" cy="-1" r="1.3" fill="#241422" stroke="none"/><circle cx="3" cy="-1" r="1.3" fill="#241422" stroke="none"/><ellipse cx="0" cy="3" rx="2" ry="1.4" fill="#241422" stroke="none"/>'
    return f'<g stroke="#241422" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{um}{b}</g>'
PETS=''.join(f'<g transform="translate({x} 0) scale(1.5)"><g class="a pet p{i}">{pet(k,c)}</g></g>' for i,(x,k,c) in enumerate([(70,'cat','#F28B82'),(150,'dog','#9FD3E8'),(230,'cat','#A9D18E'),(305,'dog','#FFD25A'),(360,'cat','#C3B0EA')]))
svg('U4-01','Cute cats and dogs with tiny umbrellas float down from a dark cloud; the mascot looks up, surprised','#DDE3EE',f"""
<rect x="0" y="236" width="400" height="64" fill="#CFE3C3"/><path d="M0 236H400" stroke="{INK}" stroke-width="2.6"/>
<g fill="#B5C7D9" opacity=".7"><ellipse cx="80" cy="262" rx="40" ry="6"/><ellipse cx="300" cy="270" rx="50" ry="6"/></g>
{PETS}
<path d="M30 58C14 58 10 34 30 30C30 10 58 4 70 18C80 0 120 2 126 22C140 6 176 10 178 30C192 18 226 22 228 40C244 26 284 30 286 48C300 38 336 40 340 56C362 52 378 64 372 76C364 84 40 84 30 76C22 70 22 62 30 58Z" fill="#8A93A6" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M90 50q20 -10 40 0M220 52q16 -8 32 0" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".5"/>
{mascot(150,128,1.1,eyes='up',mouth='o',arms='<path d="M18 76C8 70 6 62 10 56"/><path d="M82 76C92 70 94 62 90 56"/>')}
""","""
.pet{transform-box:fill-box;animation:float 4s linear infinite;opacity:0}
.p0{animation-delay:0s}.p1{animation-delay:-1.6s}.p2{animation-delay:-3.1s}.p3{animation-delay:-.8s}.p4{animation-delay:-2.4s}
@keyframes float{0%{transform:translate(0,60px) rotate(-6deg);opacity:0}12%{opacity:1}50%{transform:translate(6px,105px) rotate(6deg)}88%{opacity:1}100%{transform:translate(0,150px) rotate(-6deg);opacity:0}}
""")
print('ok')
