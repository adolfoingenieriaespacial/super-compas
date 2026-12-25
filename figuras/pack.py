"""Renders every frame, turns it into cells (material and light) and writes ../src/sprites.js"""
import os, zlib, base64, pickle, numpy as np
from poses import *
W=[90-22.5*k for k in range(9)]; D=(0,-45,-90,45,90); N=16      # moving: nine views from his back round to his front; standing: right, right and near, front, right and far, back; frames per stride
def moving(G): z=cycle(G,N); return [gait(y,k/N,z[k],G) for y in W for k in range(N)]
SETS=[("run",moving(RUN)), ("jog",moving(JOG)), ("walk",moving(WALK)), ("kick",[kick(y,k) for y in W for k in range(4)]), ("stand",[stand(y) for y in D]),
      ("slide",[slide(y) for y in D]), ("fall",[fall(0,0),fall(0,1)]), ("cheer",[cheer(-90,k) for k in range(4)]),
      ("nod",[nod(0,k) for k in range(3)]), ("volley",[volley(0,k) for k in range(4)]), ("fly",[fly(0,k) for k in range(4)]), ("over",[over(0,k) for k in range(5)])]      # the four finishes in the air
KEEPER=keeper(); SETS+=[(k,[p for p,_ in l]) for k,l in KEEPER.items()]; BALLS=[b for l in KEEPER.values() for _,b in l]          # and the goalkeeper, with the place of the ball in each drawing
BIG=(0.84,0.77,0.69); SEAT=50                          # the public: the size of the first rows, the middle ones and the last next to a player; cm they are lowered to sit
FANS=[("fan",[(p,2.55/k,12) for k in BIG for p in FRONT]), ("side",[(p,2.55/BIG[0],16) for p in SIDE])]                       # a pose, the cm of a cell and how much it is seen from above
CACHE=os.environ.get("CACHE",HERE+"/frames.pkl"); LV=8; SHIRT=3; CM=5.1; BALL=2.75                # cm in a view unit; the radius of the ball, in view units
def frames():                                          # only what changed is rendered again
    src=open(HERE+"/figura.c").read(); old={}
    if os.path.exists(CACHE):
        k,o=pickle.load(open(CACHE,"rb")); old=o if k==src else {}
    allp=[tuple(p) for _,l in SETS for p in l]; new=[p for p in dict.fromkeys(allp) if p not in old]
    for i in range(0,len(new),64): old.update(zip(new[i:i+64],render(new[i:i+64]))); pickle.dump((src,old),open(CACHE,"wb")); print(min(i+64,len(new)),"of",len(new),flush=True)
    return [old[p] for p in allp]
def seated(f,cm):                                      # nothing under the seat, and the grass of the drawing becomes the floor they have their feet on
    down=round(SEAT/cm); m=f["mat"].copy(); m[AY-down:]=0; return dict(f,mat=m,down=down)
def before(f,b):                                        # the cells that are nearer to us than a ball in b: his gloves go over it
    e=math.radians(21); x,y=np.meshgrid((np.arange(GW)-AX+0.5)*2.55,(AY-np.arange(GH)-0.5)*2.55); d2=(x-b[0])**2+(y-b[1]*math.sin(e)-b[2]*math.cos(e))**2; r=BALL*CM*1.12; return (f["mat"]>0)&(d2<r*r)&(f["dep"]<260+b[1]*math.cos(e)-b[2]*math.sin(e)-np.sqrt(np.maximum(0,(BALL*CM)**2-d2))*0.55)
def cells(f):
    m=f["mat"]; s=f["sh"]; H,W=m.shape; pad=np.pad(s,1); pm=np.pad(m,1); acc=np.zeros_like(s); cnt=np.zeros_like(s)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        same=(pm[1+dy:H+1+dy,1+dx:W+1+dx]==m)&(m>0); acc+=np.where(same,pad[1+dy:H+1+dy,1+dx:W+1+dx],0); cnt+=same
    s=np.where((cnt>0)&~np.isin(m,(1,8,9,10)),0.65*s+0.35*acc/np.maximum(cnt,1),s)      # cloth a little smoother; skin keeps eyes, brow and knees
    lv=np.clip(np.floor(s/1.04*LV),0,LV-1).astype(int); a=np.where(m>0,1+(m.astype(int)-1)*LV+lv,0).astype(np.uint8); a[f.get("front",np.zeros_like(m,bool))]|=128
    n=np.where(f["num"]<84,f["num"]+1,0).astype(np.uint8); ys,xs=np.nonzero(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    c=lambda z:z[y0:y1,x0:x1]; return x0-AX,y0-AY+f.get("down",0),c(a),c(f["pat"]),c(n),c(m)
def pack(fr):
    head=bytearray(); A=bytearray(); B=bytearray(); C=bytearray()
    for f in fr:
        ox,oy,a,b,n,m=cells(f); h,w=a.shape; head+=bytes([ox&255,oy&255,w,h]); A+=a.tobytes(); B+=b[m==SHIRT].tobytes(); C+=n[m==SHIRT].tobytes()
    raw=bytes(head+A+B+C); best=None
    for lvl in (9,):
        for mem in (8,9):
            for st in (zlib.Z_DEFAULT_STRATEGY,zlib.Z_FILTERED):
                z=zlib.compressobj(lvl,zlib.DEFLATED,-15,mem,st); d=z.compress(raw)+z.flush()
                if best is None or len(d)<len(best): best=d
    return raw,best,len(A)
if __name__=="__main__":
    fr=frames(); at=len(fr)-len(BALLS); fr=[dict(f,front=before(f,BALLS[i-at])) if i>=at and BALLS[i-at] else f for i,f in enumerate(fr)]+[seated(render([p],cm,el)[0],cm) if k=="fan" else render([p],cm,el)[0] for k,l in FANS for p,cm,el in l]; raw,d,na=pack(fr); at=0; idx=[]
    for k,l in SETS+FANS: idx.append(f"{k}:{at}"); at+=len(l)
    b=base64.b64encode(d).decode()
    feet=[[(0,*contact(d,1)) for d in dry([kick(0,k) for k in range(4)])]]+[planted(G,N) for G in (WALK,JOG,RUN)]; row=lambda f:'['+','.join('[-1,0,0]' if s<0 else '[%d,%.1f,%.1f]'%(s,u/CM,v/CM) for s,u,v in f)+']'
    open(HERE+"/../src/sprites.js","w").write("/* ---------- 14b. FIGURES: cells of every frame, made by figuras/pack.py ---------- */\n"
        f"const F={{{', '.join(idx)}}}, FRAMES={at}, CELLS={na}, ART_SIZE={len(raw)}, STEPS={N}, CM={CM};\n"
        "/* the foot on the grass in each drawing of a kick, a walk, a jog and a run: -1 none, 0 left, 1 right; how far ahead of the hips and how far to the left, in view units */\n"
        f"const FEET=[{','.join(row(f) for f in feet)}];\n"
        f"const GAIT=[0,{','.join('[%.0f,%.2f]'%(stride(G),G['off']) for G in (WALK,JOG,RUN))}];                   // cm of ground in a full cycle, and how much of it each foot is down\n"
        "/* where the ball is when the goalkeeper has it, or meets it, in each of his drawings: ahead of him and towards us, on the grass, and how high. 0: no ball */\n"
        f"const HANDS=[{','.join('0' if b is None else '[%.1f,%.1f,%.1f]'%(b[0]/4.28,-b[1]/4.28,b[2]*math.cos(math.radians(21))/CM) for b in BALLS)}];\n"
        f"const ART='{b}';\n")
    print(at,"frames",len(raw),"->",len(d),"base64",len(b))
