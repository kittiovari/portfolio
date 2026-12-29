# Az Idiom of the day jelenetei: a kabalafigura az avatarok stílusában (INK 2.6 vonal, pasztell, pír, talajárnyék)
import os
INK="#241422"; OUT=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"../../public/idioms/")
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



# ── további szereplők az avatarok stílusában ──
KID_BODY='M50 32C78 32 87 56 85 77C83 97 69 102 50 102C31 102 17 97 15 77C13 56 22 32 50 32Z'   # az avatarok ROUND teste
T_BODY='M24 100C20 64 24 26 50 22C76 26 80 64 76 100Z'                                          # az avatarok BEAN teste
def _eyes(kind,y):
    return {'two':eye(40,y)+eye(60,y),'side':eye(40,y,7.5,-.45,.05)+eye(60,y,7.5,-.45,.05),'right':eye(40,y,7.5,.45,.05)+eye(60,y,7.5,.45,.05),'up':eye(40,y,7.5,.1,-.4)+eye(60,y,7.5,.1,-.4),'wide':eye(39,y,9,.1,.1)+eye(61,y,9,.1,.1),
     'closed':f'<path d="M34 {y+1}Q40 {y+5} 46 {y+1}M54 {y+1}Q60 {y+5} 66 {y+1}" fill="none"/>','happy':f'<path d="M34 {y}Q40 {y-6} 46 {y}M54 {y}Q60 {y-6} 66 {y}" fill="none"/>',
     'sleepy':f'<path d="M34 {y+1}Q40 {y+5} 46 {y+1}M54 {y+1}Q60 {y+5} 66 {y+1}" fill="none"/><path d="M34 {y-7}l11 -4M66 {y-7}l-11 -4" stroke-width="2"/>'}[kind]
def _mouth(kind,my):
    return {'smile':f'<path d="M40 {my}Q50 {my+10} 60 {my}" fill="none"/>','o':f'<ellipse cx="50" cy="{my+3}" rx="3.2" ry="3.8" fill="{INK}"/>','puff':f'<path d="M43 {my+3}Q50 {my+6} 57 {my+3}" fill="none"/>',
     'grin':f'<path d="M38 {my}Q50 {my+14} 62 {my}Z" fill="{INK}"/><path d="M45 {my+.5}h4v4h-4z" fill="#fff" stroke="none"/>','open':f'<ellipse cx="50" cy="{my+5}" rx="9" ry="8" fill="{INK}"/><path d="M44 {my+9}q6 -4 12 0" fill="#F08A9B" stroke="none"/>',
     'sad':f'<path d="M42 {my+6}Q50 {my} 58 {my+6}" fill="none"/>','flat':f'<path d="M43 {my+3}H57" fill="none"/>','laugh':f'<path d="M38 {my}Q50 {my+16} 62 {my}Z" fill="{INK}"/><path d="M44 {my+8}q6 -4 12 0" fill="#F08A9B" stroke="none"/>'}[kind]
def _wrap(tx,ty,s,cls,flip,inner):
    tr=f'translate({tx} {ty}) scale({s})'+(' translate(100 0) scale(-1 1)' if flip else '')
    return f'<g class="m {cls}" transform="{tr}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="50" cy="106" rx="28" ry="3.5" fill="rgba(36,20,34,.12)" stroke="none"/>{inner}</g>'
HAIRS=['#6B4A3A','#2F2430','#E9C46A','#D9774F']
def kid(tx,ty,s,fill='#A9D8C4',hair=0,hc=0,eyes='two',mouth='smile',arms=True,cls='',extra='',flip=False,legs=True,slot=1):
    """diák-helyettes figura (ROUND test + haj); a data-slot helyére később valódi diák-avatar kerülhet"""
    y,my=58,75; hcol=HAIRS[hc]; t=32; L,R=24,76
    fringe=f'<path d="M{L} {t+13}C{L} {t-5} {R} {t-5} {R} {t+13}C{R-6} {t+5} 56 {t+11} 50 {t+5}C44 {t+11} {L+6} {t+5} {L} {t+13}Z" fill="{hcol}"/>'
    hairf={0:fringe,1:''.join(f'<circle cx="{50+k*26:.1f}" cy="{t+4+abs(k)*6:.1f}" r="{7.5-abs(k)*1.5:.1f}" fill="{hcol}"/>' for k in (-.85,-.45,0,.45,.85)),2:fringe+f'<circle cx="50" cy="{t-7}" r="7.5" fill="{hcol}"/>',
           3:f'<path d="M{L} {t+10}C{L} {t-9} {R} {t-9} {R} {t+10}Z" fill="#6E9CCB"/><path d="M{R-6} {t+10}H{R+12}" stroke-width="4.4"/>'}[hair]
    hairb=f'<path d="M{R-4} {t+2}C{R+14} {t-2} {R+16} {t+22} {R+8} {t+36}C{R+6} {t+24} {R+2} {t+14} {R-6} {t+10}Z" fill="{hcol}"/>' if hair==2 else ''
    ar='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 80C91 86 91 92 84 96"/>' if arms is True else (arms or '')
    lg=f'<path d="M36 100v5h9v-5" fill="{fill}"/><path d="M55 100v5h9v-5" fill="{fill}"/>' if legs else ''
    inner=f'<g class="body">{hairb}{lg}<path d="{KID_BODY}" fill="{fill}"/>{ar}{hairf}<circle cx="31" cy="{my-2}" r="4" fill="#F08A9B" stroke="none" opacity=".45"/><circle cx="69" cy="{my-2}" r="4" fill="#F08A9B" stroke="none" opacity=".45"/>{_eyes(eyes,y)}{_mouth(mouth,my)}{extra}</g>'
    return f'<g class="stu" data-slot="{slot}">'+_wrap(tx,ty,s,cls,flip,inner)+'</g>'
def teacher(tx,ty,s,eyes='two',mouth='smile',arms=True,cls='',extra='',flip=False,ear=False):
    """a tanári avatar: róka (BEAN test narancsban, fehér pofa, farok), kerek szemüveg, rózsaszín masni a fülén"""
    fill='#F2A25A'; y,my=50,68; W='#FFF6EA'
    ar='<path d="M27 72C18 78 18 84 25 88"/><path d="M73 72C82 78 82 84 75 88"/>' if arms is True else (arms or '')
    tail=f'<path d="M70 96C96 98 104 66 90 50C92 66 86 80 72 84Z" fill="{fill}"/><path d="M90 50C98 58 99 68 97 74C93 70 90 62 90 50Z" fill="{W}"/>'
    ears=f'<path d="M29 38L30 6L48 26Z" fill="{fill}"/><path d="M33 30L33 15L42 25Z" fill="#7A4A3A" stroke="none"/><path d="M71 38L70 6L52 26Z" fill="{fill}"/><path d="M67 30L67 15L58 25Z" fill="#7A4A3A" stroke="none"/>'
    bow=f'<g transform="translate(70 16) rotate(18)"><path d="M0 0L-11 -7L-11 7Z" fill="#F28BA8"/><path d="M0 0L11 -7L11 7Z" fill="#F28BA8"/><circle r="3.4" fill="#F28BA8"/></g>'
    muzzle=f'<path d="M27 58C33 62 42 60 50 66C58 60 67 62 73 58C74 76 64 86 50 86C36 86 26 76 27 58Z" fill="{W}" stroke="none"/>'
    nose=f'<path d="M46 60h8l-4 4z" fill="{INK}" stroke-width="1.6"/>'
    glasses=f'<g stroke="#7A4A3A" stroke-width="1.8"><circle cx="39" cy="{y}" r="10.5" fill="none"/><circle cx="61" cy="{y}" r="10.5" fill="none"/><path d="M49.5 {y-2}q.5 -2 1 0M28.5 {y-2}l-4 -2M71.5 {y-2}l4 -2"/></g>'
    mo={'smile':f'<path d="M50 64v3M43 {my}Q46.5 {my+4} 50 {my-1}Q53.5 {my+4} 57 {my}" fill="none"/>'}.get(mouth) or _mouth(mouth,my+1)
    inner=f'<g class="body">{tail}<path d="M36 100v5h9v-5" fill="{fill}"/><path d="M55 100v5h9v-5" fill="{fill}"/>{ears}<path d="{T_BODY}" fill="{fill}"/>{muzzle}{bow}{ar}<circle cx="29" cy="{my-4}" r="3.6" fill="#F08A9B" stroke="none" opacity=".5"/><circle cx="71" cy="{my-4}" r="3.6" fill="#F08A9B" stroke="none" opacity=".5"/>{_eyes(eyes,y).replace('r="7.5"','r="6"')}{glasses}{nose}{mo}{extra}</g>'
    return '<g class="tch">'+_wrap(tx,ty,s,cls,flip,inner)+'</g>'
def mas(tx,ty,s,eyes='two',mouth='smile',**k):
    """a kabala a bővebb szem/száj készlettel"""
    ex=k.pop('extra','')
    return mascot(tx,ty,s,eyes='two',mouth='smile',extra='',**k).replace(_eyes('two',58)+_mouth('smile',75)+'', _eyes(eyes,58)+_mouth(mouth,75)+ex)
GROUND=lambda c='#CFE3C3',y=236: f'<rect x="0" y="{y}" width="400" height="{300-y}" fill="{c}"/><path d="M0 {y}H400" stroke="{INK}" stroke-width="2.6"/>'
def cloud(x,y,s=1,fill='#FFFFFF',cls=''):
    return f'<g transform="translate({x} {y}) scale({s})"><g class="a {cls}"><path d="M6 40C-6 40 -8 24 6 22C6 6 28 2 36 14C42 0 66 2 68 18C82 14 94 26 88 38C86 42 10 44 6 40Z" fill="{fill}" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"/></g></g>'
def sun(x,y,r=24):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFD25A" stroke="{INK}" stroke-width="2.6"/>'
FONT='font-family="Arial Rounded MT Bold,Nunito,Arial,sans-serif" font-weight="800"'
