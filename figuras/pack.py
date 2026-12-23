"""Renders every frame, turns it into cells (material and light) and writes ../src/sprites.js"""
import os, zlib, base64, pickle, numpy as np
from poses import *
D=(0,-45,-90,45,90); N=10                              # right, right and near, front, right and far, back; frames per stride
def moving(G): z=cycle(G,N); return [gait(y,k/N,z[k],G) for y in D for k in range(N)]
SETS=[("run",moving(RUN)), ("jog",moving(JOG)), ("walk",moving(WALK)), ("stand",[stand(y) for y in D]), ("kick",[kick(y,k) for y in D for k in (0,1)]),
      ("slide",[slide(y) for y in D]), ("fall",[fall(0,0),fall(0,1)]), ("cheer",[cheer(-90,k) for k in range(4)]),
      ("ready",[ready(y) for y in D[:4]]), ("hold",[hold(y) for y in D[:4]]),
      ("dive",[dive(1,1,42),dive(1,2,42),dive(-1,1,-42),dive(-1,2,-42)]),              # match: towards the camera, then away from it
      ("pen",[dive(1,k) for k in range(3)])]                                           # penalties: from the front, to the left of the screen
CACHE=os.environ.get("CACHE",HERE+"/frames.pkl"); LV=8; SHIRT=3
def frames():                                          # only what changed is rendered again
    src=open(HERE+"/figura.c").read(); old={}
    if os.path.exists(CACHE):
        k,o=pickle.load(open(CACHE,"rb")); old=o if k==src else {}
    allp=[tuple(p) for _,l in SETS for p in l]; new=[p for p in dict.fromkeys(allp) if p not in old]
    if new: old.update(zip(new,render(new)))
    pickle.dump((src,old),open(CACHE,"wb")); return [old[p] for p in allp]
def cells(f):
    m=f["mat"]; s=f["sh"]; H,W=m.shape; pad=np.pad(s,1); pm=np.pad(m,1); acc=np.zeros_like(s); cnt=np.zeros_like(s)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        same=(pm[1+dy:H+1+dy,1+dx:W+1+dx]==m)&(m>0); acc+=np.where(same,pad[1+dy:H+1+dy,1+dx:W+1+dx],0); cnt+=same
    s=np.where((cnt>0)&~np.isin(m,(1,8,9,10)),0.65*s+0.35*acc/np.maximum(cnt,1),s)      # cloth a little smoother; skin keeps eyes, brow and knees
    lv=np.clip(np.floor(s/1.04*LV),0,LV-1).astype(int); a=np.where(m>0,1+(m.astype(int)-1)*LV+lv,0).astype(np.uint8)
    n=np.where(f["num"]<84,f["num"]+1,0).astype(np.uint8); ys,xs=np.nonzero(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    c=lambda z:z[y0:y1,x0:x1]; return x0-AX,y0-AY,c(a),c(f["pat"]),c(n),c(m)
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
    fr=frames(); raw,d,na=pack(fr); at=0; idx=[]
    for k,l in SETS: idx.append(f"{k}:{at}"); at+=len(l)
    b=base64.b64encode(d).decode()
    open(HERE+"/../src/sprites.js","w").write("/* ---------- 14b. FIGURES: cells of every frame, made by figuras/pack.py ---------- */\n"
        f"const F={{{', '.join(idx)}}}, FRAMES={at}, CELLS={na}, ART_SIZE={len(raw)};\nconst ART='{b}';\n")
    print(at,"frames",len(raw),"->",len(d),"base64",len(b))
