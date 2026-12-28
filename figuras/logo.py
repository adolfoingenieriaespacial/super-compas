"""The player on the cover and on the icons: the same footballer as in the match, in a neutral kit and larger, with a ball. Writes ../src/jugador.png and the four ../icono-*.png.
python3 logo.py makes the blue icons; python3 logo.py '#ffc72c' '#f6b912', others with those two colours. It needs gcc, numpy and Pillow, and takes about two minutes."""
import math, os, subprocess, sys, tempfile, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import poses as P
HERE=P.HERE; EL=5; TMP=tempfile.mkdtemp()                # EL: how much he is seen from above; in the match it is 21
VOLLEY=P.pose(-18,0,(-22,12,-1),(18,9,-10),(-4,-18,6),(16,6,-6),(-10,6,10,20,8,0),(94,18,8,16,-36,0),(36,84,0,16),(-34,72,0,26),4,130)
KIT={'SKIN':'#c98a5e','HAIR':'#17120f','SHIRT':'#f6f6f3','SHORTS':'#17181d','SOCK':'#f6f6f3','BOOT':'#17181d','TRIM':'#17181d'}
MAT=[None,'SKIN','HAIR','SHIRT','SHORTS','SOCK','BOOT','TRIM','SKIN','SKIN','SKIN','TRIM','BEARD','HAIR','GREY']          # as in figura.c
rgb=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float); NIGHT=np.array([10,14,34.])

def figure(*a,K):                              # figura.c, with K cells in 2.55 cm
    exe=f"{TMP}/f{K}"
    if not os.path.exists(exe): subprocess.run(["gcc","-O3","-march=native","-ffast-math","-fopenmp",f"-DK={K}","-DSS=2",HERE+"/figura.c","-o",exe,"-lm"],check=True)
    return subprocess.run([exe,str(2.55/K),str(EL),*a],input=("1\n"+" ".join(f"{v:.3f}" for v in VOLLEY)).encode(),stdout=subprocess.PIPE,check=True).stdout
def tone(c,v):                                           # from the shade to the light
    v=v[...,None]; k=np.clip(v/0.74,0,1); cool=(1-k)*(0.16+0.16*np.asarray(c@[.3,.59,.11])[...,None]/255); c=c*(0.30+0.73*k)*(1-cool)+NIGHT*cool*1.6; return c+(255-c)*np.clip((v-0.74)/0.36,0,1)*0.2
def player(K):
    W,H=120*K,100*K; raw=figure(K=K); m=np.frombuffer(raw,np.uint8,W*H,8).reshape(H,W); v=np.frombuffer(raw,np.float32,W*H,8+W*H).reshape(H,W).astype(float)
    r=max(1,round(K/4)); pv=np.pad(v,r,mode="edge"); pm=np.pad(m,r); near=[(pv[r+j:H+r+j,r+i:W+r+i],pm[r+j:H+r+j,r+i:W+r+i]) for j in range(-r,r+1) for i in range(-r,r+1)]; w=m==3; v[w]=np.nanmedian([np.where(b==3,a,np.nan)[w] for a,b in near],0)          # no creases of a single cell in the shirt
    v=np.clip(np.round(v*12)/12,0,1.1); im=np.zeros((H,W,4)); im[...,3]=(m>0)*255
    for i,k in enumerate(MAT):
        if k: im[...,:3]=np.where((m==i)[...,None],(14+236*np.clip(v,0,1)**1.1)[...,None] if k=='GREY' else 0.45*tone(rgb(KIT['HAIR']),v)+0.55*tone(rgb(KIT['SKIN']),v) if k=='BEARD' else tone(rgb(KIT[k]),v),im[...,:3])
    return im
def ball(n):                                             # the classic one, of twelve black pieces and twenty white ones, in the same light
    g=(1+5**.5)/2; V=np.array([p for s in (1,-1) for t in (g,-g) for p in ((0,s,t),(s,t,0),(t,0,s))])/math.hypot(1,g); F=np.array([V[i]+V[j]+V[k] for i in range(12) for j in range(i) for k in range(j) if min(V[i]@V[j],V[i]@V[k],V[j]@V[k])>0.4]); F/=np.linalg.norm(F,axis=1)[:,None]
    y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1; r2=x*x+y*y; N=np.stack([x,-np.sqrt(np.maximum(0,1-r2)),-y],-1); a,b,c=0.35,0.5,0.2; R=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]])@np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]])@np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]])
    q=N@R.T; A,B=q@V.T/0.9393,q@F.T/0.9149; s=np.sort(np.concatenate([A,B],-1),-1); unit=lambda *p:np.array(p)/np.linalg.norm(p); L=unit(-.4,-.58,.86); v=0.70*np.clip(N@L*0.8+0.2,0,1)+0.26*(0.5+0.5*N[...,2])+0.16*np.clip(N@unit(.75,-.45,.25),0,1)+0.05
    c=tone(np.where((A.max(-1)>B.max(-1))[...,None],[24,25,31.],[246,246,243.]),v); c+=(255-c)*(np.clip(N@unit(*(L+[0,-1,0])),0,1)**40*0.35)[...,None]; return np.concatenate([np.clip(c,0,255)*(0.45+0.55*np.clip((s[...,-1]-s[...,-2])/0.022,0,1))[...,None],(r2<1)[...,None]*255.],-1)
def scene(K):                                            # the two of them: the ball has just left his right boot
    img=lambda a:Image.fromarray(np.clip(a,0,255).astype(np.uint8),"RGBA"); pad=30*K; im=Image.new("RGBA",(120*K+2*pad,100*K+2*pad)); im.alpha_composite(img(player(K)),(pad,pad)); toe=np.frombuffer(figure("dry",K=K),np.float32,2,8+4*12); r=19.5; n=round(2*r*K/2.55)
    im.alpha_composite(img(ball(n)),(int(pad+60*K+(toe[0]+r+7)*K/2.55-n/2),int(pad+86*K-(toe[1]+12)*math.cos(math.radians(EL))*K/2.55-n/2))); return im.crop(im.getbbox())
def icon(n,art,size,a,b,round_=0):                       # on wide stripes, like those of the grass
    y,x=(np.mgrid[0:2*n,0:2*n]+.5)/(2*n)-0.5; t=x*math.cos(-0.49)-y*math.sin(-0.49); c=np.where((np.floor(t/0.17)%2)[...,None],rgb(b),rgb(a)); c=c+(255-c)*np.clip(1-np.hypot(x-0.12,y+0.18)/0.75,0,1)[...,None]*0.16; c*=1-0.35*np.clip(np.hypot(x,y)-0.38,0,1)[...,None]
    im=Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((n,n),Image.LANCZOS).convert("RGBA"); k=size*n/max(art.size); f=art.resize((round(art.width*k),round(art.height*k)),Image.LANCZOS); p=(round((n-f.width)/2),round((n-f.height)/2+0.005*n))
    dark=Image.new("RGBA",(n,n)); dark.paste((6,14,44,150),(p[0]+round(n*0.012),p[1]+round(n*0.022)),f.getchannel("A")); im.alpha_composite(dark.filter(ImageFilter.GaussianBlur(n*0.018))); im.alpha_composite(f,p)
    if round_: m=Image.new("L",(4*n,4*n)); ImageDraw.Draw(m).rounded_rectangle((0,0,4*n-1,4*n-1),round_*4*n,fill=255); im.putalpha(m.resize((n,n),Image.LANCZOS))
    return im
if __name__=="__main__":
    colours=sys.argv[1:3] or ['#1d63d1','#1757bd']; scene(4).save(HERE+"/../src/jugador.png",optimize=True); art=scene(12)          # on the cover, in cells twice as fine as those of the match
    for name,n,size,round_ in (("192",192,0.90,.22),("512",512,0.90,.22),("apple",180,0.88,0),("mask",512,0.62,0)): icon(n,art,size,*colours,round_).save(f"{HERE}/../icono-{name}.png",optimize=True)          # mask: what counts, inside the circle that Android cuts
