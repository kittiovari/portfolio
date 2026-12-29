import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
I=INK
# U3-02 a couch potato
pot=f'''<g transform="translate(118 112)"><g class="a potato">
<path d="M10 60C0 30 30 8 70 10C112 12 134 34 128 60C122 86 92 96 62 94C32 92 16 84 10 60Z" fill="#D9B07A" stroke="{I}" stroke-width="2.6"/>
<g fill="#B88B55"><circle cx="30" cy="40" r="3"/><circle cx="104" cy="74" r="3"/><circle cx="88" cy="24" r="2.5"/></g>
<path d="M66 10C64 1 70 -4 75 -1" fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round"/><circle cx="76" cy="-1" r="3.2" fill="#FFD25A" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M44 44Q50 48 56 44M74 44Q80 48 86 44"/></g>
<g class="a yawn"><ellipse cx="65" cy="64" rx="6" ry="7" fill="{I}"/></g>
<circle cx="38" cy="60" r="4" fill="#F08A9B" opacity=".45"/><circle cx="94" cy="60" r="4" fill="#F08A9B" opacity=".45"/>
<path d="M118 56C132 52 140 46 146 40" fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round"/>
<g transform="translate(140 22) rotate(30)"><rect x="0" y="0" width="12" height="28" rx="4" fill="#3A2B38" stroke="{I}" stroke-width="2"/><circle cx="6" cy="7" r="2.4" fill="#F28B82"/><g class="a click"><circle cx="6" cy="16" r="2" fill="#FFD25A"/></g></g>
</g></g>'''
svg('U3-02','A potato with the mascot\'s face lies on a sofa holding a remote control; the TV shows a sports programme','#F5EBDD',f"""
<rect x="0" y="240" width="400" height="60" fill="#E2C9A6"/><path d="M0 240H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round">
<rect x="292" y="120" width="96" height="70" rx="10" fill="#3A2B38"/><rect x="300" y="128" width="80" height="54" rx="5" fill="#9FD3E8"/>
<g class="a ch1"><rect x="300" y="128" width="80" height="54" rx="5" fill="#A9D18E"/><path d="M340 128V182" stroke="#fff" stroke-width="2"/><circle cx="340" cy="155" r="9" fill="none" stroke="#fff" stroke-width="2"/><circle cx="322" cy="162" r="5" fill="#fff" stroke-width="1.6"/></g>
<g class="a ch2"><rect x="300" y="128" width="80" height="54" rx="5" fill="#F7D774"/><path d="M314 172h52M320 160h40" stroke="#fff" stroke-width="3"/><circle cx="352" cy="146" r="7" fill="#F28B82" stroke-width="1.6"/></g>
<path d="M322 190l-10 14M358 190l10 14" fill="none"/><rect x="296" y="204" width="88" height="36" rx="6" fill="#C9A27E"/>
<path d="M20 230V150Q20 134 36 134H250Q266 134 266 150V230Z" fill="#E58F7B"/>
<path d="M8 240V180Q8 168 22 168Q36 168 36 182V200H250V182Q250 168 264 168Q278 168 278 180V240Z" fill="#F2A283"/>
<rect x="36" y="200" width="214" height="34" rx="8" fill="#F7B9A4"/><path d="M20 240v12M266 240v12" stroke-width="4"/>
</g>
{pot}
""","""
.potato{transform-box:fill-box;transform-origin:50% 100%;animation:breathe 3s ease-in-out infinite}
@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.02,.98)}}
.yawn{transform-box:fill-box;transform-origin:50% 50%;animation:yawn 3s ease-in-out infinite}
@keyframes yawn{0%,55%,100%{transform:scale(.45,.35)}68%,80%{transform:scale(1.15,1.3)}}
.ch1{animation:ch 3s steps(1) infinite}.ch2{animation:ch 3s steps(1) infinite;animation-delay:-1.5s}
@keyframes ch{0%{opacity:1}50%{opacity:0}}
.click{animation:ck 3s steps(1) infinite}@keyframes ck{0%,48%{opacity:0}50%,56%{opacity:1}58%,100%{opacity:0}}
""")

# U3-03 fit as a fiddle
fid=f'''<g transform="translate(232 70)"><g class="a jj">
<g fill="none" stroke="{I}" stroke-width="2.6" stroke-linecap="round"><g class="a armsj"><path d="M20 70C6 58 0 46 -4 34"/><path d="M84 70C98 58 104 46 108 34"/></g><path d="M38 138l-8 26M66 138l8 26"/></g>
<path d="M52 10V40" stroke="{I}" stroke-width="6" stroke-linecap="round"/><rect x="44" y="0" width="16" height="16" rx="5" fill="#8A5A3B" stroke="{I}" stroke-width="2.4"/>
<path d="M52 40C30 40 22 52 30 66C18 72 16 96 26 110C34 124 44 140 52 140C60 140 70 124 78 110C88 96 86 72 74 66C82 52 74 40 52 40Z" fill="#D98A4E" stroke="{I}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M40 104q4 -8 0 -16M64 104q-4 -8 0 -16" fill="none" stroke="{I}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M50 44V132M54 44V132" stroke="#FBF6EC" stroke-width="1.2"/>
<circle cx="44" cy="62" r="3" fill="{I}"/><circle cx="60" cy="62" r="3" fill="{I}"/><path d="M44 72q8 7 16 0" fill="none" stroke="{I}" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="36" cy="70" r="3.5" fill="#F08A9B" opacity=".5"/><circle cx="68" cy="70" r="3.5" fill="#F08A9B" opacity=".5"/>
</g></g>'''
svg('U3-03','The mascot jumps happily next to a smiling violin that is doing jumping jacks','#E8F4EC',f"""
{GROUND('#CFE3C3',244)}
<g class="a notes" {FONT} font-size="26" fill="{I}"><text x="190" y="70">♪</text><text x="360" y="96">♫</text></g>
<g class="a bounce1">{mas(60,118,1.15,eyes='happy',mouth='grin',arms='<path d="M18 76C8 66 6 56 10 48"/><path d="M82 76C92 66 94 56 90 48"/>')}</g>
{fid}
""","""
.bounce1{transform-box:fill-box;animation:bnc 1.2s ease-in-out infinite}
.jj{transform-box:fill-box;animation:bnc 1.2s ease-in-out infinite;animation-delay:-.6s}
@keyframes bnc{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
.armsj{transform-box:fill-box;transform-origin:50% 100%;animation:arms 1.2s ease-in-out infinite;animation-delay:-.6s}
@keyframes arms{0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.6)}}
.notes{animation:nt 2.4s ease-in-out infinite}@keyframes nt{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
""")

# U3-04 a piece of cake
svg('U3-04','A student hands in a test with a big smile; on the desk there is a slice of cake with a tick on top','#FFF1E6',f"""
<rect x="0" y="236" width="400" height="64" fill="#E9D7C2"/><path d="M0 236H400" stroke="{I}" stroke-width="2.6"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="190" y="176" width="200" height="16" rx="5" fill="#C9A27E"/><path d="M206 192V250M374 192V250" stroke-width="6"/><path d="M206 192V250M374 192V250" stroke="#C9A27E" stroke-width="2.4"/>
<path d="M290 172L346 150V176H290Z" fill="#F7D08A"/><path d="M290 172L346 150V160L290 182Z" fill="#F4AFC4" opacity="0"/>
<path d="M290 176V164L346 142V150L290 172" fill="#F4AFC4"/><path d="M346 142L346 176" />
<circle cx="340" cy="136" r="7" fill="#F28B82"/><path d="M335 130l4 -6" stroke-width="2"/>
<g transform="translate(150 118) rotate(-8)"><rect x="0" y="0" width="56" height="70" rx="5" fill="#fff"/><path d="M10 16h30M10 28h36M10 40h26M10 52h32" stroke="#C3B0EA" stroke-width="2.4"/><path d="M30 44l8 8 16-20" stroke="#5FA46F" stroke-width="3.4" fill="none"/></g>
</g>
<g class="a sparkle" fill="#FFD25A" stroke="{I}" stroke-width="1.8" stroke-linejoin="round"><path class="s1" d="M300 120l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path class="s2" d="M366 126l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5z"/><path class="s3" d="M372 168l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g>
{kid(30,124,1.12,fill='#9FD3E8',hair=0,hc=0,eyes='happy',mouth='grin',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 76C96 70 104 64 110 56"/>')}
""","""
.sparkle path{transform-box:fill-box;transform-origin:50% 50%;animation:tw 2.4s ease-in-out infinite}
.s2{animation-delay:-.8s!important}.s3{animation-delay:-1.6s!important}
@keyframes tw{0%,100%{transform:scale(.4);opacity:.3}50%{transform:scale(1.1);opacity:1}}
""")

# U3-06 have a sweet tooth
sweets=''.join(f'<g transform="translate({x} {y}) rotate({r})"><path d="M-12 0L-20 -7V7Z M12 0L20 -7V7Z" fill="{c}"/><ellipse rx="12" ry="9" fill="{c}"/><path d="M-4 -8q4 8 0 16" stroke="#fff" stroke-width="2" fill="none"/></g>' for x,y,r,c in [(196,236,-10,'#F28B82'),(240,240,8,'#A9D18E'),(286,238,-4,'#9FD3E8'),(332,240,12,'#F7D774'),(216,214,6,'#C3B0EA'),(264,212,-8,'#F4AFC4'),(310,214,4,'#F28B82'),(240,192,-6,'#F7D774'),(288,190,10,'#A9D18E')])
svg('U3-06','A cartoon tooth wearing a crown sits on a pile of sweets; the mascot laughs next to it','#FDEFF4',f"""
{GROUND('#F3D9E3',250)}
<g stroke="{I}" stroke-width="2.2" stroke-linejoin="round">{sweets}</g>
<g transform="translate(232 90)" stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M6 30C0 4 26 0 36 10C46 0 72 4 66 30C62 48 60 70 54 92C50 104 44 100 42 86C40 74 32 74 30 86C28 100 22 104 18 92C12 70 10 48 6 30Z" fill="#fff"/>
<circle cx="26" cy="40" r="3" fill="{I}"/><circle cx="46" cy="40" r="3" fill="{I}"/><path d="M28 52q8 7 16 0" fill="none"/><circle cx="18" cy="50" r="3.5" fill="#F08A9B" stroke="none" opacity=".5"/><circle cx="54" cy="50" r="3.5" fill="#F08A9B" stroke="none" opacity=".5"/>
<g class="a crown"><path d="M12 8L10 -16L24 -4L36 -20L48 -4L62 -16L60 8Z" fill="#FFD25A"/><circle cx="36" cy="-1" r="3" fill="#F28B82" stroke-width="1.6"/></g>
</g>
<g class="a shine" fill="#fff" stroke="{I}" stroke-width="1.6"><path d="M300 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>
<g transform="translate(330 40)"><g class="a drop">{'<g stroke="'+I+'" stroke-width="2.2"><path d="M-10 0L-17 -6V6Z M10 0L17 -6V6Z" fill="#9FD3E8"/><ellipse rx="10" ry="8" fill="#9FD3E8"/></g>'}</g></g>
{mas(40,126,1.12,eyes='happy',mouth='laugh')}
""","""
.crown{transform-box:fill-box;transform-origin:50% 100%;animation:cr 2.4s ease-in-out infinite}
@keyframes cr{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.shine{transform-box:fill-box;transform-origin:50% 50%;animation:tw 2.4s ease-in-out infinite}
@keyframes tw{0%,100%{transform:scale(.3);opacity:0}50%{transform:scale(1.2);opacity:1}}
.drop{animation:dr 3s ease-in infinite}
@keyframes dr{0%{transform:translateY(0);opacity:0}10%{opacity:1}70%{transform:translateY(150px);opacity:1}80%,100%{transform:translateY(150px);opacity:0}}
""")

# U3-07 food for thought
svg('U3-07','The mascot with a thought bubble; inside the bubble there is a plate with a knife and fork and a light bulb on it','#EEF0FA',f"""
{GROUND('#D9DDF0',246)}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<circle cx="138" cy="146" r="6" fill="#fff"/><circle cx="156" cy="124" r="9" fill="#fff"/>
<g class="a bubble"><path d="M170 108C150 104 150 70 172 66C168 38 202 24 222 40C236 18 276 20 286 40C310 30 340 50 332 74C354 82 350 116 326 116C320 132 290 136 276 124C262 138 228 136 220 122C200 130 172 124 170 108Z" fill="#fff"/></g>
<ellipse cx="252" cy="96" rx="48" ry="14" fill="#F3EFE6"/><ellipse cx="252" cy="94" rx="30" ry="8" fill="#fff" stroke-width="2"/>
<path d="M194 70V110M190 70v10M198 70v10M190 80q4 4 8 0" fill="none" stroke-width="2.4"/>
<path d="M310 70V110M310 70q8 6 0 22" fill="#E6E6EE" stroke-width="2.4"/>
<g class="a bulbg"><circle cx="252" cy="72" r="20" fill="#FFF3B0" stroke="none" opacity=".0" class="glow"/></g>
<path d="M240 78C234 66 238 50 252 50C266 50 270 66 264 78C262 82 260 84 260 88H244C244 84 242 82 240 78Z" fill="#FFE27A" class="bulb"/>
<path d="M245 88h14v4h-14zM247 92h10" fill="#B8BEC9" stroke-width="2"/>
<path d="M248 78l4 -8 4 8" fill="none" stroke-width="1.8"/>
</g>
{mas(40,128,1.12,eyes='up',mouth='puff',arms='<path d="M18 80C9 86 9 92 16 96"/><path d="M82 82C88 76 88 70 80 66"/>')}
""","""
.bubble{transform-box:fill-box;transform-origin:30% 90%;animation:pul 3s ease-in-out infinite}
@keyframes pul{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
.bulb{animation:lit 3s ease-in-out infinite}
@keyframes lit{0%,40%{fill:#F3EFE6}55%,100%{fill:#FFD25A}}
.glow{animation:gl 3s ease-in-out infinite}@keyframes gl{0%,40%{opacity:0}60%,100%{opacity:.8}}
""")

# U3-08 burn the midnight oil
svg('U3-08','The mascot studies at a desk lit by an old oil lamp; a moon and a clock showing midnight in the window','#2F3557',f"""
<rect x="0" y="0" width="400" height="300" rx="28" fill="#3B4270"/>
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<rect x="40" y="34" width="130" height="100" rx="8" fill="#1F2445"/><path d="M105 34V134M40 84H170" stroke="#5A6194"/>
<path d="M150 56a16 16 0 1 1-18 -16a12 12 0 0 0 18 16z" fill="#FFE9A8" stroke-width="2"/>
<g fill="#FFE9A8" stroke="none"><circle cx="62" cy="54" r="2"/><circle cx="82" cy="104" r="1.6"/><circle cx="150" cy="112" r="1.6"/></g>
<circle cx="300" cy="70" r="34" fill="#FBF6EC"/><path d="M300 44v4M300 92v4M274 70h4M322 70h4" stroke-width="2"/>
<path d="M300 70V46" stroke-width="3.4"/><g class="a hand"><path d="M300 70V50" stroke="#D9675F" stroke-width="2"/></g><circle cx="300" cy="70" r="3" fill="{I}"/>
<ellipse cx="270" cy="196" rx="120" ry="50" fill="#FFD25A" opacity=".18" stroke="none" class="lampglow"/>

</g>
{mas(150,138,1.05,eyes='sleepy',mouth='puff',arms='<path d="M18 84C10 88 12 94 20 96"/><path d="M82 84C90 88 88 94 80 96"/>')}
<g stroke="{I}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><rect x="30" y="226" width="340" height="40" rx="4" fill="#6E4630"/><rect x="20" y="214" width="360" height="18" rx="6" fill="#8A5A3B"/><path d="M40 232V300M360 232V300" stroke-width="6"/><path d="M40 232V300M360 232V300" stroke="#8A5A3B" stroke-width="2.4"/>
<path d="M140 210l40 -6v8l-40 6z M180 204l40 6v8l-40 -6z" fill="#fff" stroke-width="2"/>
<path d="M290 214h44l-6 -16h-32z" fill="#C9A27E"/><path d="M300 198c-4 -10 -4 -24 12 -32c16 8 16 22 12 32" fill="rgba(255,255,255,.55)"/>
<g class="a flame"><path d="M312 186c-6 -6 -4 -14 0 -20c4 6 6 14 0 20z" fill="#FFB347" stroke-width="1.8"/></g></g>
""","""
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:fl .9s ease-in-out infinite alternate}
@keyframes fl{0%{transform:scale(1,1) rotate(-3deg)}100%{transform:scale(.9,1.12) rotate(3deg)}}
.lampglow{animation:lg .9s ease-in-out infinite alternate}@keyframes lg{0%{opacity:.14}100%{opacity:.22}}
.hand{transform-origin:300px 70px;animation:tick 4s steps(4) infinite}
@keyframes tick{0%{transform:rotate(0)}100%{transform:rotate(24deg)}}
""")
