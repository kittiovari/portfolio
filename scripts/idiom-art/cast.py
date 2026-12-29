import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
body=GROUND('#F3E6D2',240)+teacher(10,50,1.75)+mascot(215,100,1.25)+kid(300,100,1.25,fill='#9FD3E8',hair=0,hc=0)
body+=f'<g {FONT} font-size="15" fill="{INK}" text-anchor="middle"><text x="115" y="286">teacher</text><text x="278" y="286">mascot</text><text x="355" y="286">student</text></g>'
svg('_cast','Cast','#FFF8EC',body,'')
