"""Renders every frame, turns it into cells (material and light) and writes ../src/sprites.js. It needs node, for the packing: empaca.js"""
import os, struct, pickle, numpy as np
from poses import *
W=[90-22.5*k for k in range(9)]; D=(0,-45,-90,45,90); N=16      # moving: nine views from his back round to his front; standing: right, right and near, front, right and far, back; frames per stride
def moving(G): z=cycle(G,N); return [gait(y,k/N,z[k],G) for y in W for k in range(N)]
SETS=[("run",moving(RUN)), ("jog",moving(JOG)), ("walk",moving(WALK)), ("kick",[kick(y,k) for y in W for k in range(4)]), ("stand",[stand(y) for y in D]),
      ("slide",[slide(y) for y in D]), ("fall",[fall(0,0),fall(0,1)]), ("cheer",[cheer(-90,k) for k in range(4)]),
      ("nod",[nod(TV,k) for k in range(3)]), ("volley",[volley(TV,k) for k in range(4)]), ("fly",[fly(TV,k) for k in range(4)]), ("over",[over(-TV,k) for k in range(5)])]      # the four finishes in the air: towards the goal is always a little away from the camera
KEEPER=keeper(); SETS+=[(k,[p for p,_ in l]) for k,l in KEEPER.items()]; BALLS=[b for l in KEEPER.values() for _,b in l]          # and the goalkeeper, with the place of the ball in each drawing
BIG=(0.84,0.77,0.69); SEAT=50                          # the public: the size of the first rows, the middle ones and the last next to a player; cm they are lowered to sit
FANS=[("fan",[(p,CELL/k,12) for k in BIG for p in FRONT]), ("side",[(p,CELL,14) for p in SIDE])]          # a pose, the cm of a cell and how much it is seen from above. Those behind the goals are as big as a player, and the game makes each one as small as he is seen
CACHE=os.environ.get("CACHE",HERE+"/frames.pkl"); LV=12; SHIRT=3; CM=5.1; BALL=2.75                # cm in a view unit; the radius of the ball, in view units
def small(f):                                          # only the part of the sheet he is on, to keep every drawing in memory
    ys,xs=np.nonzero(f["mat"]); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return dict({k:v[y0:y1,x0:x1].astype(np.float32 if v.dtype==np.float32 else np.uint8) for k,v in f.items()},at=(x0-AX,y0-AY))
def frames():                                          # only what changed is rendered again
    src=open(HERE+"/figura.c").read(); old={}
    if os.path.exists(CACHE):
        k,o=pickle.load(open(CACHE,"rb")); old=o if k==src else {}
    allp=[(tuple(p),CELL,21) for _,l in SETS for p in l]+[(tuple(p),cm,el) for _,l in FANS for p,cm,el in l]; new=[p for p in dict.fromkeys(allp) if p not in old]
    for i in range(0,len(new),24):
        for p in new[i:i+24]: old[p]=small(render([p[0]],p[1],p[2])[0])
        pickle.dump((src,old),open(CACHE,"wb")); print(min(i+24,len(new)),"of",len(new),flush=True)
    return [old[p] for p in allp]
def seated(f,cm):                                      # nothing under the seat, and the grass of the drawing becomes the floor they have their feet on
    down=round(SEAT/cm); h=-down-f["at"][1]; return dict({k:v[:h] if k!="at" else v for k,v in f.items()},at=(f["at"][0],f["at"][1]+down))
def before(f,b):                                        # the cells that are nearer to us than a ball in b: his gloves go over it
    e=math.radians(21); H,W=f["mat"].shape; x,y=np.meshgrid((np.arange(W)+f["at"][0]+0.5)*CELL,-(np.arange(H)+f["at"][1]+0.5)*CELL); d2=(x-b[0])**2+(y-b[1]*math.sin(e)-b[2]*math.cos(e))**2; r=BALL*CM*1.12; return (f["mat"]>0)&(d2<r*r)&(f["dep"]<260+b[1]*math.cos(e)-b[2]*math.sin(e)-np.sqrt(np.maximum(0,(BALL*CM)**2-d2))*0.55)
def cells(f):                                          # what the packer gets of each drawing: size and place, material, light (0 to 255), weave, number, and what goes in front of the ball
    m=f["mat"]; s=f["sh"]; H,W=m.shape; pad=np.pad(s,1); pm=np.pad(m,1); acc=np.zeros_like(s); cnt=np.zeros_like(s)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        same=(pm[1+dy:H+1+dy,1+dx:W+1+dx]==m)&(m>0); acc+=np.where(same,pad[1+dy:H+1+dy,1+dx:W+1+dx],0); cnt+=same
    s=np.where((cnt>0)&np.isin(m,(3,4,5,6,7,11)),0.7*s+0.3*acc/np.maximum(cnt,1),s)      # cloth a little smoother; faces and hands keep all they have
    ys,xs=np.nonzero(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; c=lambda z:np.where(m>0,z,0)[y0:y1,x0:x1].astype(np.uint8).tobytes(); front=f.get("front")
    return struct.pack("<hhHHB",f["at"][0]+x0,f["at"][1]+y0,x1-x0,y1-y0,front is not None)+c(m)+c(np.clip(s/1.04*255,0,255))+c(f["pat"]*(m==SHIRT))+c(np.where((m==SHIRT)&(f["num"]<252),f["num"]+1,0))+(c(front) if front is not None else b"")
if __name__=="__main__":
    fr=frames(); n0=sum(len(l) for _,l in SETS); at=n0-len(BALLS); public=[(k,cm) for k,l in FANS for _,cm,_ in l]
    fr=[dict(f,front=before(f,BALLS[i-at])) if at<=i<n0 and BALLS[i-at] else seated(f,public[i-n0][1]) if i>=n0 and public[i-n0][0]=="fan" else f for i,f in enumerate(fr)]; at=0; idx=[]
    for k,l in SETS+FANS: idx.append(f"{k}:{at}"); at+=len(l)
    art=subprocess.run(["node",HERE+"/empaca.js",str(LV)],input=b"".join(cells(f) for f in fr),stdout=subprocess.PIPE,check=True).stdout.decode()
    feet=[[(0,*contact(d,1)) for d in dry([kick(0,k) for k in range(4)])]]+[planted(G,N) for G in (WALK,JOG,RUN)]; row=lambda f:'['+','.join('[-1,0,0]' if s<0 else '[%d,%.1f,%.1f]'%(s,u/CM,v/CM) for s,u,v in f)+']'
    open(HERE+"/../src/sprites.js","w").write("/* ---------- 14b. FIGURES: cells of every frame, made by figuras/pack.py ---------- */\n"
        f"const F={{{', '.join(idx)}}}, FRAMES={at}, STEPS={N}, CM={CM};\n"
        "/* the foot on the grass in each drawing of a kick, a walk, a jog and a run: -1 none, 0 left, 1 right; how far ahead of the hips and how far to the left, in view units */\n"
        f"const FEET=[{','.join(row(f) for f in feet)}];\n"
        f"const GAIT=[0,{','.join('[%.0f,%.2f]'%(stride(G),G['off']) for G in (WALK,JOG,RUN))}];                   // cm of ground in a full cycle, and how much of it each foot is down\n"
        "/* where the ball is when the goalkeeper has it, or meets it, in each of his drawings: ahead of him and towards us, on the grass, and how high. 0: no ball */\n"
        f"const HANDS=[{','.join('0' if b is None else '[%.1f,%.1f,%.1f]'%(b[0]/4.28,-b[1]/4.28,b[2]*math.cos(math.radians(21))/CM) for b in BALLS)}];\n"
        f"const ART='{art}';\n")
    print(at,"frames, packed in",len(art)//1024,"KB")
