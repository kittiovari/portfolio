import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
# U3-16 keep an eye on
svg('U3-16','A giant friendly eye on legs watches a pot of boiling pasta on a cooker','#FFF6E8',f"""
<rect x="0" y="244" width="400" height="56" fill="#E2C9A6"/><path d="M0 244H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="210" y="160" width="170" height="84" rx="8" fill="#F3F1EE"/><rect x="222" y="196" width="146" height="40" rx="5" fill="#D9DDE6"/><circle cx="236" cy="176" r="5" fill="#B8BEC9"/><circle cx="254" cy="176" r="5" fill="#B8BEC9"/>
<rect x="244" y="104" width="104" height="56" rx="8" fill="#9FA8BC"/><path d="M234 112h10M348 112h10" stroke-width="5"/>
<path d="M244 104c10 -8 94 -8 104 0" fill="#B8BEC9"/>
<path d="M262 104c0 -14 4 -22 10 -26M286 104c-2 -16 2 -26 8 -32M312 104c0 -14 -4 -22 -2 -28" fill="none" stroke="#F7D774" stroke-width="3"/>
</g>
<g class="a bubbles" fill="#fff" stroke="{I}" stroke-width="1.8"><circle class="b1" cx="264" cy="100" r="5"/><circle class="b2" cx="300" cy="98" r="6"/><circle class="b3" cx="330" cy="100" r="4"/></g>
<g transform="translate(70 70)" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="60" cy="174" rx="46" ry="5" fill="rgba(36,20,34,.12)" stroke="none"/>
<path d="M44 110L36 170H26M76 110L84 170H96" fill="none"/>
<ellipse cx="60" cy="64" rx="58" ry="52" fill="#fff"/>
<circle cx="80" cy="66" r="24" fill="#6E9CCB"/><circle cx="84" cy="66" r="12" fill="{I}"/><circle cx="90" cy="58" r="4" fill="#fff" stroke="none"/>
<g class="a lid"><path d="M2 64C2 24 30 10 60 10C90 10 118 24 118 64C100 62 90 60 60 60C30 60 20 62 2 64Z" fill="#F4AFC4" transform="scale(1 0)"/></g>
<path d="M14 30l-8 -8M34 16l-4 -10M60 10v-10M86 16l4 -10" fill="none"/>
<path d="M14 102C4 112 0 124 4 134" fill="none"/>
</g>
""","""
.bubbles circle{transform-box:fill-box;animation:bb 1.4s ease-out infinite;opacity:0}
.b2{animation-delay:.45s!important}.b3{animation-delay:.9s!important}
@keyframes bb{0%{transform:translateY(0) scale(.5);opacity:0}30%{opacity:1}100%{transform:translateY(-30px) scale(1.1);opacity:0}}
.lid path{transform-box:fill-box;transform-origin:50% 0;animation:blink 3.2s ease-in-out infinite}
@keyframes blink{0%,86%,100%{transform:scaleY(0)}92%{transform:scaleY(1.9)}}
""")

# U3-17 a healthy mind in a healthy body
YOGA='<path d="M18 74C8 62 4 48 8 36"/><path d="M82 74C92 62 96 48 92 36"/>'
svg('U3-17','The mascot does a yoga pose on a mat; a calm smiling brain floats above it','#EEF7F1',f"""
{GROUND('#D7EADB',244)}
<rect x="90" y="238" width="220" height="12" rx="6" fill="#9FD3E8" stroke="{I}" stroke-width="2.6"/>
<g class="a breathe">{mas(146,130,1.05,eyes='closed',mouth='smile',arms=YOGA)}</g>
<g transform="translate(150 22)"><g class="a brain" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M50 8C36 0 18 6 16 20C2 24 0 44 10 52C6 66 20 78 34 74C40 84 60 86 66 76C80 80 96 70 92 56C102 48 100 28 86 24C84 10 64 2 50 8Z" fill="#F4AFC4"/>
<path d="M50 10V74M30 28q8 4 4 14M70 28q-8 4 -4 14M24 54q10 -2 14 6M76 54q-10 -2 -14 6" fill="none" stroke-width="2"/>
<path d="M36 46q4 4 8 0M56 46q4 4 8 0" fill="none"/><path d="M42 58q8 6 16 0" fill="none"/>
</g></g>
<g class="a sparks" stroke="#7FA88A" stroke-width="2.6" stroke-linecap="round"><path d="M136 70l-10 -4M136 92l-10 4M264 70l10 -4M264 92l10 4"/></g>
""","""
.breathe{transform-box:fill-box;transform-origin:50% 100%;animation:br 4s ease-in-out infinite}
@keyframes br{0%,100%{transform:scale(1)}50%{transform:scale(1.03,1.05)}}
.brain{transform-box:fill-box;animation:fb 4s ease-in-out infinite}
@keyframes fb{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.sparks{animation:sp 4s ease-in-out infinite}@keyframes sp{0%,100%{opacity:.3}50%{opacity:1}}
""")

# U3-18 kick a habit
svg('U3-18','The mascot kicks a giant alarm clock snooze button away like a football','#F1F3FB',f"""
{GROUND('#CFE3C3',244)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M262 236l-10 12M338 236l10 12" stroke-width="4"/>
<circle cx="300" cy="180" r="60" fill="#F28B82"/><circle cx="300" cy="180" r="46" fill="#FBF6EC"/>
<path d="M300 180V150M300 180l20 10" stroke-width="3.4"/><circle cx="300" cy="180" r="3" fill="{I}"/>
<circle cx="256" cy="116" r="16" fill="#F7D774"/><circle cx="344" cy="116" r="16" fill="#F7D774"/>
<rect x="290" y="112" width="20" height="10" rx="3" fill="#E0B33A"/>
</g>
<g class="a fly"><g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="250" y="70" width="70" height="30" rx="10" fill="#FFD25A"/><text x="285" y="91" text-anchor="middle" {FONT} font-size="13" fill="{I}" stroke="none">SNOOZE</text></g></g>
<g class="a speed" stroke="{I}" stroke-width="2.6" stroke-linecap="round"><path d="M236 70h-20M236 86h-30"/></g>
<g class="a kicker">{mas(60,128,1.1,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C92 70 96 62 94 54"/>').replace('<path d="M55 98v6h9v-8"','<path class="a leg" d="M55 96l20 -8l3 8l-16 8"')}</g>
""","""
.fly{transform-box:fill-box;animation:fly 3s ease-out infinite}
@keyframes fly{0%,20%{transform:translate(0,46px) rotate(0)}70%{transform:translate(110px,-90px) rotate(40deg);opacity:1}71%,100%{opacity:0}}
.fly{animation-name:fly2}@keyframes fly2{0%,25%{transform:translate(-110px,40px) rotate(0);opacity:1}75%{transform:translate(40px,-60px) rotate(40deg);opacity:1}85%,100%{transform:translate(70px,-90px) rotate(50deg);opacity:0}}
.speed{animation:spd 3s ease-out infinite}@keyframes spd{0%,25%{opacity:0}35%,60%{opacity:1}70%,100%{opacity:0}}
.kicker{transform-box:fill-box;animation:vj 3s ease-out infinite}
@keyframes vj{0%,55%,100%{transform:translateY(0)}65%{transform:translateY(-14px)}75%{transform:translateY(0)}}
""")

# U3-19 the early bird catches the worm
svg('U3-19','At sunrise a small bird pulls a worm out of the grass; behind, the mascot is still asleep in bed by the window','#FFE9D6',f"""
<g class="a rise"><circle cx="300" cy="200" r="40" fill="#FFB86B" stroke="{I}" stroke-width="2.6"/></g>
<path d="M0 200C80 186 160 192 240 188C310 184 360 192 400 190V300H0Z" fill="#CFE3C3" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="20" y="40" width="150" height="130" rx="6" fill="#F3E6D2"/><rect x="34" y="54" width="122" height="102" rx="4" fill="#3B4270"/>
<rect x="42" y="118" width="106" height="30" rx="6" fill="#9FD3E8"/>
</g>
<g transform="translate(46 74)">{mas(0,0,.62,eyes='closed',mouth='puff',arms=False)}</g>
<path d="M60 130C80 114 140 114 148 130V148H52Z" fill="#F7D774" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<g class="a zz" {FONT} font-size="16" fill="#FBF6EC"><text x="110" y="84">z</text><text x="122" y="72" font-size="12">z</text></g>
<g transform="translate(250 200)"><g class="a tug" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M0 30C-10 18 -6 -4 16 -6C30 -8 40 4 38 18C36 32 22 38 0 30Z" fill="#9FD3E8"/><path d="M8 4C2 -4 4 -12 10 -12" fill="none"/>
<path d="M36 10l14 4l-14 4z" fill="#FFD25A"/><circle cx="26" cy="8" r="2.6" fill="{I}"/>
<path d="M14 22q8 6 14 0" fill="none"/><path d="M8 32l-2 8M18 33l0 8" />
<path class="worm" d="M50 16C56 26 46 32 54 42C60 50 52 54 56 60" fill="none" stroke="#F28B82" stroke-width="5"/>
</g></g>
""","""
.rise{animation:rise 4s ease-out infinite alternate}@keyframes rise{0%{transform:translateY(30px)}100%{transform:translateY(-14px)}}
.tug{transform-box:fill-box;transform-origin:20% 100%;animation:tug 1s ease-in-out infinite alternate}
@keyframes tug{0%{transform:rotate(0)}100%{transform:rotate(-10deg) translateX(-4px)}}
.zz{animation:zz 2s ease-in-out infinite}@keyframes zz{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-6px);opacity:1}}
""")

# U3-20 in good shape
FLEX='<path d="M18 80C6 80 2 70 6 60C10 56 14 58 14 62"/><path d="M82 80C94 80 98 70 94 60C90 56 86 58 86 62"/>'
svg('U3-20','A student stands on a podium flexing; a heart with a smile floats next to them','#FFF0F0',f"""
{GROUND('#F3D9E3',250)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round"><rect x="110" y="190" width="100" height="60" rx="4" fill="#FFD25A"/><rect x="30" y="214" width="80" height="36" rx="4" fill="#E6E6EE"/><rect x="210" y="224" width="80" height="26" rx="4" fill="#F2A283"/>
<text x="160" y="232" text-anchor="middle" {FONT} font-size="26" fill="{I}" stroke="none">1</text></g>
{kid(104,78,1.05,fill='#C3E6B5',hair=3,hc=0,eyes='happy',mouth='grin',arms=FLEX,cls='flex')}
<g transform="translate(270 80)"><g class="a heart" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M40 70C10 50 0 32 4 18C8 4 28 0 40 16C52 0 72 4 76 18C80 32 70 50 40 70Z" fill="#F28B82"/>
<circle cx="30" cy="30" r="3" fill="{I}"/><circle cx="50" cy="30" r="3" fill="{I}"/><path d="M32 40q8 7 16 0" fill="none"/>
</g></g>
""","""
.heart{transform-box:fill-box;transform-origin:50% 50%;animation:beat 1.2s ease-in-out infinite}
@keyframes beat{0%,100%{transform:scale(1)}15%{transform:scale(1.12)}30%{transform:scale(1)}45%{transform:scale(1.08)}}
.flex .body{transform-box:fill-box;transform-origin:50% 100%;animation:fx 1.2s ease-in-out infinite}
@keyframes fx{0%,100%{transform:scale(1)}50%{transform:scale(1.04,.98)}}
""")
