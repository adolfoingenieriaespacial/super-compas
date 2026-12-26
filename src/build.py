"""Joins everything in src/ and the sheets of estadios/ into ../index.html, the only file the game needs: python3 src/build.py"""
import base64, glob, os, shutil, subprocess, sys
HERE=os.path.dirname(os.path.abspath(__file__)); path=lambda f: os.path.join(HERE,f)
rd=lambda f: open(path(f), encoding='utf-8').read()
sheets=sorted(f for f in glob.glob(path('../estadios/*.js')) if not os.path.basename(f).startswith('_'))      # one file for each stadium
if shutil.which('node'):                                  # a comma missing in one of them would stop the whole game
    for f in sheets:
        r=subprocess.run(['node','--check',f],capture_output=True,text=True)
        if r.returncode: sys.exit('No se armó el juego. Hay un error en '+'\n'.join(r.stderr.split('\n')[:5]))
font=base64.b64encode(open(path('compas.woff2'),'rb').read()).decode()
js='"use strict";\n/* SÚPER COMPAS ’26: an original arcade football game. Everything is in this one file. */\n\n'+'\n'.join(rd(f) for f in ['teams.js','core.js','engine.js','sprites.js','drawings.js','view.js','stadium.js']+sheets+['league.js','cup.js','ui.js'])
page=rd('head.html')+'<style>\n'+rd('style.css').replace('@FONT@',font)+'</style>\n</head>\n<body>\n'+rd('body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n'
open(path('../index.html'),'w',encoding='utf-8',newline='\n').write(page)
print('index.html', len(page.encode())//1024, 'KB')
