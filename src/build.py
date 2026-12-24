"""Joins everything in src/ into ../index.html, the only file the game needs: python3 src/build.py"""
import base64, os
HERE=os.path.dirname(os.path.abspath(__file__)); path=lambda f: os.path.join(HERE,f)
rd=lambda f: open(path(f), encoding='utf-8').read()
font=base64.b64encode(open(path('compas.woff2'),'rb').read()).decode()
js='"use strict";\n/* SÚPER COMPAS ’26: an original arcade football game. Everything is in this one file. */\n\n'+'\n'.join(rd(f) for f in ['teams.js','core.js','engine.js','sprites.js','ground.js','view.js','league.js','cup.js','ui.js'])
page=rd('head.html')+'<style>\n'+rd('style.css').replace('@FONT@',font)+'</style>\n</head>\n<body>\n'+rd('body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n'
open(path('../index.html'),'w',encoding='utf-8',newline='\n').write(page)
print('index.html', len(page.encode())//1024, 'KB')
