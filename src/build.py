"""Joins everything in src/, the sheets of estadios/ and the names of nombres.js into ../index.html, the only file the game needs: python3 src/build.py"""
import base64, glob, os, re, shutil, subprocess, sys
HERE=os.path.dirname(os.path.abspath(__file__)); path=lambda f: os.path.join(HERE,f)
rd=lambda f: open(path(f), encoding='utf-8').read()
sheets=sorted(f for f in glob.glob(path('../estadios/*.js')) if not os.path.basename(f).startswith('_'))      # one file for each stadium
if shutil.which('node'):                                  # a comma missing in one of them would stop the whole game
    for f in [path('../nombres.js')]+sheets:
        r=subprocess.run(['node','--check',f],capture_output=True,text=True)
        if r.returncode: sys.exit('No se armó el juego. Hay un error en '+'\n'.join(r.stderr.split('\n')[:5]))
names=rd('../nombres.js'); head=rd('head.html')
for k in ('JUEGO','APP'):                                 # what the game is called, and what it is called under its icon
    name=re.search(r"const %s='([^']+)'"%k,names)
    if not name: sys.exit("No se armó el juego. En nombres.js falta la línea const %s='…', el nombre del juego."%k)
    head=head.replace('@%s@'%k,name[1])
if 'const OCULTA=true' in names: head=head.replace('<title>','<meta name="robots" content="noindex">\n<title>')      # it does not come out in searches
font=base64.b64encode(open(path('compas.woff2'),'rb').read()).decode()
player=base64.b64encode(open(path('jugador.png'),'rb').read()).decode()          # the one on the cover: figuras/logo.py
js='"use strict";\n/* MEJENGA: an original arcade football game. Everything is in this one file. */\n\n'+names+'\n'+'\n'.join(rd(f) for f in ['teams.js','nations.js','core.js','engine.js','sprites.js','drawings.js','view.js','stadium.js']+sheets+['league.js','cup.js','world.js','rescues.js','ui.js']).replace('@JUGADOR@',player)
page=head+'<style>\n'+rd('style.css').replace('@FONT@',font)+'</style>\n</head>\n<body>\n'+rd('body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n'
open(path('../index.html'),'w',encoding='utf-8',newline='\n').write(page)
print('index.html', len(page.encode())//1024, 'KB')
