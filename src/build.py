"""Joins everything in src/, the sheets of datos/ and the names of nombres/ into ../index.html, the only file the game needs: python3 src/build.py"""
import base64, glob, os, re, shutil, subprocess, sys
HERE=os.path.dirname(os.path.abspath(__file__)); path=lambda f: os.path.join(HERE,f)
rd=lambda f: open(path(f), encoding='utf-8').read()
if shutil.which('node'):                                  # one comma missing in a sheet would stop the whole game, so they are all looked at first
    r=subprocess.run(['node',path('../datos/_revisa.js')],capture_output=True,text=True)
    if r.returncode: sys.exit('No se armó el juego.\n'+(r.stdout+r.stderr).rstrip())
sheets=sorted(f for d in ('datos','nombres') for f in glob.glob(path('../%s/**/*.js'%d),recursive=True) if not os.path.basename(f).startswith('_'))
name=rd('../nombres/juego.js'); head=rd('head.html')
for mark,what in (('@JUEGO@','nombre'),('@APP@','icono')):          # what the game is called, and what it is called under its icon
    head=head.replace(mark,re.search(r"\b%s: *'([^']+)'"%what,name)[1])
if re.search(r'\boculta: *true',name): head=head.replace('<title>','<meta name="robots" content="noindex">\n<title>')      # it does not come out in searches
font=base64.b64encode(open(path('compas.woff2'),'rb').read()).decode()
player=base64.b64encode(open(path('jugador.png'),'rb').read()).decode()          # the one on the cover: figuras/logo.py
words=', '.join(re.findall(r'(?m)^  (\w+)\(',rd('sheets.js')))
js='"use strict";\n/* MEJENGA: an original arcade football game. Everything is in this one file. */\n\n'+rd('sheets.js')+'{ const {'+words+'}=WORDS;\n'+'\n'.join(rd(f) for f in sheets)+'}\n'
js+='\n'.join(rd(f) for f in ['teams.js','flags.js','core.js','engine.js','sprites.js','drawings.js','view.js','stadium.js','league.js','cup.js','world.js','rescues.js','ui.js']).replace('@JUGADOR@',player)
page=head+'<style>\n'+rd('style.css').replace('@FONT@',font)+'</style>\n</head>\n<body>\n'+rd('body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n'
open(path('../index.html'),'w',encoding='utf-8',newline='\n').write(page)
print('index.html', len(page.encode())//1024, 'KB')
