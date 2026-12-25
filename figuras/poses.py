"""Poses for figura.c. Angles in degrees, lengths in cm. Right leg leads the run phase; the left is half a cycle later."""
import math, subprocess, numpy as np, os
HERE=os.path.dirname(os.path.abspath(__file__)); GW,GH,AX,AY=120,100,60,86

def pose(yaw=0,lift=0,root=(0,0,-1),pel=(0,0,0),chest=(0,0,0),head=(0,0,0),L=(0,3,4,3,0,0),R=(0,3,4,3,0,0),l=(0,12,10,12),r=(0,12,10,12),flow=0,ph=0,gk=0):
    """root: pitch, roll, height (-1 = stand on the ground). pel: yaw, roll, tilt. chest: pitch, yaw, roll. head: pitch, yaw, roll.
       legs: hip flexion, abduction, outward turn, knee, ankle (+ toes up), toe bend. arms: shoulder flexion, abduction, inward turn, elbow."""
    return [yaw,lift,root[0],root[1],root[2],*pel,*chest,*head,*L,*R,*l,*r,flow,ph,gk]

def curve(keys,t):                                     # periodic Catmull-Rom through (phase %, value)
    t=(t%1)*100; n=len(keys)
    for i in range(n):
        a=keys[i]; b=keys[(i+1)%n]; bx=b[0]+(100 if i==n-1 else 0)
        if a[0]<=t<bx or (i==n-1 and t<keys[0][0]):
            if t<a[0]: t+=100
            p=keys[i-1]; px=p[0]-(100 if i==0 else 0); c=keys[(i+2)%n]; cx=c[0]+(100 if i+2>=n else 0)
            if cx<bx: cx+=100
            h=bx-a[0]; s=(t-a[0])/h; m0=(b[1]-p[1])/(bx-px)*h; m1=(c[1]-a[1])/(cx-a[0])*h
            return (2*s**3-3*s*s+1)*a[1]+(s**3-2*s*s+s)*m0+(-2*s**3+3*s*s)*b[1]+(s**3-s*s)*m1
    return keys[0][1]
# contact 0, middle of the stance 14, toes leave the ground 28, other foot lands 50
HIP=[(0,32),(7,25),(14,12),(21,-7),(28,-25),(35,-25),(42,-13),(50,8),(60,35),(70,55),(79,59),(88,50),(95,39)]
KNEE=[(0,17),(7,35),(14,44),(21,33),(28,15),(35,38),(42,78),(50,106),(58,113),(68,100),(78,68),(88,30),(95,15)]
ANK=[(0,2),(7,11),(14,22),(21,10),(28,-24),(35,-32),(42,-22),(50,-12),(60,-6),(70,0),(80,4),(95,5)]
TOE=[(0,8),(7,0),(14,0),(21,-12),(28,-28),(35,-6),(42,0),(50,0),(60,0),(70,0),(80,4),(95,10)]
RUN=dict(hip=HIP,knee=KNEE,ank=ANK,toe=TOE,off=0.28,hop=5.0,arm=(-6,44,92,16),lean=12,twist=16,flow=6.5)
# an easy jog: shorter stride, lower knees, a foot nearly always on the ground
JOG=dict(hip=[(0,27),(8,22),(17,11),(26,-5),(34,-20),(42,-18),(50,-5),(60,16),(70,33),(80,38),(89,34),(95,30)],
         knee=[(0,14),(8,29),(17,38),(26,28),(34,15),(42,36),(50,62),(60,80),(70,72),(80,48),(89,21),(95,13)],
         ank=[(0,3),(8,8),(17,17),(26,8),(34,-19),(42,-24),(50,-13),(60,-5),(70,0),(80,3),(95,5)],
         toe=[(0,7),(8,0),(17,0),(26,-12),(34,-26),(42,-4),(50,0),(60,0),(70,0),(80,3),(95,8)],off=0.34,hop=2.6,arm=(-8,27,84,12),lean=7,twist=10,flow=4)
# a walk: heel first, a straight knee under the body, off the toes; one foot always down
WALK=dict(hip=[(0,25.5),(5,24),(10,21.7),(15,18.4),(20,13),(27,3.3),(34,-7),(41,-13),(48,-13.5),(55,-13.7),(62,-12.5),(69,5),(76,18),(83,26.6),(90,26),(95,24)],
          knee=[(0,12.7),(5,16.8),(10,20.4),(15,22.5),(20,20.6),(27,12.8),(34,4),(41,3),(48,14),(55,22),(62,32),(69,55),(76,58),(83,38),(90,13),(95,4)],
          ank=[(0,6),(5,-2.5),(10,-2.3),(15,2.6),(20,6.2),(27,9.2),(34,9.8),(41,12),(48,14),(55,-1),(62,-16),(69,-5.5),(76,1),(83,3.6),(90,1.5),(95,2)],
          toe=[(0,0),(10,1),(27,0),(34,0),(41,2.5),(48,13.5),(55,36),(62,34),(69,8),(76,4),(90,3)],off=0.62,hop=0,arm=(-4,20,28,9),lean=4,twist=8,flow=1.5)
def leg(t,G=RUN): return (curve(G["hip"],t),2+2*math.sin(2*math.pi*t),4,max(2,curve(G["knee"],t)),curve(G["ank"],t),curve(G["toe"],t))
def arm(t,G=RUN): c=math.cos(2*math.pi*(t-0.45)); a=G["arm"]; return (a[0]+a[1]*c,13-3*c,16+12*max(0,c),a[2]+a[3]*c)
def gait(yaw,t,z,G,gk=0):
    two=2*math.pi; c=math.cos(two*t); w=G["twist"]
    return pose(yaw,0,(0,0,z),(0.56*w*c,-3*math.cos(two*(t-0.14)),8),(G["lean"],-w*c,2.5*math.cos(two*(t-0.14))),(1,0,0),leg(t+0.5,G),leg(t,G),arm(t+0.5,G),arm(t,G),G["flow"],t*720,gk)
def dry(poses):
    txt=f"{len(poses)}\n"+"\n".join(" ".join(f"{v:.3f}" for v in p) for p in poses)
    raw=subprocess.run([HERE+"/figura","2.55","21","dry"],input=txt.encode(),stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(raw,np.float32,len(poses)*15,4).reshape(-1,15)       # height of the hips; then, for the left and the right foot: ball x, y, z, heel x, z, toe x, z
def height(t,G):                                       # hips: carried by the leg on the ground, then a short parabola
    s=t%0.5; off=G["off"]
    if s<=off: return float(dry([gait(0,t,-1,G)])[0][0])
    a,b=[float(v) for v in dry([gait(0,off,-1,G),gait(0,0.5,-1,G)])[:,0]]; k=(s-off)/(0.5-off); return a+(b-a)*k+4*G["hop"]*k*(1-k)
def cycle(G,n): return [height(k/n,G) for k in range(n)]
def contact(d,o):                                      # where a foot stands (o: 1 left, 8 right): the middle of the sole if it lay flat, judged by the part that touches the grass, heel, ball or toes
    h=np.array([d[o+4]-3.4,d[o+2]-3.4,d[o+6]-2.6]); x=np.array([d[o+3]+16.2,d[o],d[o+5]-7]); w=np.exp((h.min()-h)/0.8); return float((w*x).sum()/w.sum()), float(d[o+1])
def planted(G,n):                                      # the foot that carries him in each of n moments of a stride: -1 none, 0 left, 1 right; how far ahead of the hips, and how far to the left, in cm
    out=[]
    for k,d in enumerate(dry([gait(0,k/n,z,G) for k,z in enumerate(cycle(G,n))])):
        t=k/n; right=t<0.5; out.append((-1,0,0) if t%0.5>G["off"] else (int(right),*contact(d,8 if right else 1)))
    return out
def stride(G):                                         # cm of ground one full cycle covers without the feet skating
    a=[(k/200,u) for k,(s,u,v) in enumerate(planted(G,200)) if s==1 and k<=200*min(G["off"],0.5)]; return -np.polyfit(*zip(*a),1)[0]

def render(poses,cm=2.55,el=21):
    txt=f"{len(poses)}\n"+"\n".join(" ".join(f"{v:.3f}" for v in p) for p in poses)
    raw=subprocess.run([HERE+"/figura",str(cm),str(el)],input=txt.encode(),stdout=subprocess.PIPE,check=True).stdout
    n=int.from_bytes(raw[:4],"little"); o=4; out=[]; N=GW*GH
    for _ in range(n):
        f={}; o+=4
        for k,d,b in (("mat",np.uint8,1),("sh",np.float32,4),("pat",np.uint8,1),("num",np.uint8,1),("dep",np.float32,4)):
            f[k]=np.frombuffer(raw,d,N,o).reshape(GH,GW); o+=N*b
        out.append(f)
    return out

# ---- the other poses. A leg is (hip flexion, abduction, outward turn, knee, ankle, toes); an arm (shoulder flexion, abduction, inward turn, elbow)
def stand(yaw,gk=0):                                   # waiting for the ball: feet apart, knees soft, arms loose
    return pose(yaw,0,(0,0,-1),(4,0,8),(9,-6,0),(2,4,0),(24,8,10,26,4,0),(8,8,14,22,14,0),(4,17,18,38),(-8,16,16,30),0,40,gk)
def kick(yaw,k):                                       # 0 the boot meets the ball, 3 end of the follow-through. The left foot is planted, the trunk goes over it
    t=k/3; m=lambda a,b,c=0.5:tuple(x+(y-x)*t+4*t*(1-t)*z for x,y,z in zip(a,b,c)); o=(0,0,0,0,0,0)
    return pose(yaw,2*t*t,(0,0,-1),m((20,4,8),(26,6,-4),o),m((6,-22,-6),(-7,-24,-5),o),m((12,0,0),(10,0,0),o),m((2,6,4,24,22,0),(-10,4,4,10,-10,-24),(0,0,0,2,0,6)),
                m((40,8,10,24,-32,0),(76,2,6,16,-30,0),(4,0,0,-9,0,0)),m((36,56,12,36),(44,50,18,40),o),m((-48,36,0,36),(-50,38,0,30),o),3+2*t,120+80*t)
def slide(yaw):                                        # leading leg skims the turf, the other folded under, one hand down
    return pose(yaw,0,(-56,-14,20),(0,0,0),(22,8,0),(48,4,0),(48,12,30,104,-10,0),(38,6,4,8,-6,0),(-58,38,0,18),(20,52,10,46),0,80)
def fall(yaw,k):
    if k==0:                                           # tripped: pitching forward, hands reaching for the ground
        return pose(yaw,0,(58,8,44),(0,0,0),(-8,6,0),(-26,0,0),(-26,8,6,48,-24,0),(6,6,4,78,-10,0),(96,18,6,30),(84,22,6,42),0,140)
    return pose(yaw,0,(84,24,17),(0,0,0),(-12,8,-4),(-16,10,14),(20,10,10,64,-30,0),(-4,6,10,26,-34,0),(118,34,0,74),(70,36,20,96),0,300)
def cheer(yaw,k):
    if k==0:                                           # winding up for the leap
        return pose(yaw,0,(0,0,-1),(0,0,22),(26,0,0),(-6,0,0),(58,8,10,78,22,0),(50,8,10,76,24,0),(-30,20,0,60),(-24,20,0,64),0,20)
    if k==1:                                           # in the air, one fist up (the height of the leap is added by the game)
        return pose(yaw,0,(0,0,-1),(0,0,2),(-6,0,3),(-14,0,0),(20,6,8,72,-26,0),(-6,6,8,46,-30,0),(20,30,20,110),(168,14,0,18),2,160)
    if k==2:                                           # both arms to the sky
        return pose(yaw,0,(0,0,-1),(0,0,2),(-8,0,0),(-20,0,0),(8,12,12,14,6,0),(8,12,12,14,6,0),(150,34,0,22),(150,34,0,22),0,60)
    return pose(yaw,0,(0,0,-1),(5,0,8),(4,0,0),(-14,0,0),(24,14,14,42,16,0),(24,14,14,42,16,0),(118,48,0,48),(118,48,0,48),0,200)
def ready(yaw):                                        # goalkeeper on his toes
    return pose(yaw,0,(0,0,-1),(0,0,18),(28,0,0),(-14,0,0),(50,16,18,62,16,0),(50,16,18,62,16,0),(22,40,14,46),(22,40,14,46),0,30,1)
def hold(yaw):                                         # ball hugged to the chest
    return pose(yaw,0,(0,0,-1),(0,0,4),(8,0,0),(6,0,0),(12,8,10,16,6,0),(4,8,12,12,8,0),(40,10,34,92),(40,10,34,92),0,30,1)
def dive(side,k,yaw=-90):                              # goalkeeper; side +1 goes to his right
    s=side
    if k==0:                                           # push off
        return pose(yaw,0,(0,-s*34,-1),(0,0,10),(16,0,-s*8),(-8,0,s*14),*((( 60,14,10,84,10,0),(14,30,10,22,-10,-10)) if s>0 else ((14,30,10,22,-10,-10),(60,14,10,84,10,0))),
                    *(((40,112,0,20),(96,58,0,30)) if s>0 else ((96,58,0,30),(40,112,0,20))),2,50,1)
    z=62 if k==1 else 20                               # full stretch, high or along the ground
    return pose(yaw,0,(0,-s*(80 if k==1 else 88),z),(0,0,4),(6,0,-s*6),(-4,0,s*20),*(((34,2,8,58,-26,0),(-4,10,8,16,-34,0)) if s>0 else ((-4,10,8,16,-34,0),(34,2,8,58,-26,0))),
                *(((24,164,0,10),(38,146,0,16)) if s>0 else ((38,146,0,16),(24,164,0,10))),2,90,1)

# ---- finishing in the air, seen from the side and shooting to the right (the bicycle kick, to the left: his back is to the goal)
# he heads it (the height of the leap is added by the game): drawn back like a bow, then the forehead through the ball
def nod(yaw,k):
    if k==0: return pose(yaw,0,(-10,0,-1),(0,0,-8),(-22,-8,0),(-20,0,0),(-14,8,8,74,-30,0),(4,8,8,58,-28,0),(64,52,20,64),(52,56,20,70),2,40)
    if k==1: return pose(yaw,0,(4,0,-1),(0,0,10),(24,6,0),(16,0,0),(26,8,8,52,-26,0),(-6,8,8,40,-30,0),(-34,46,0,46),(-46,48,0,40),2,110)
    return pose(yaw,0,(2,0,-1),(0,0,14),(30,4,0),(26,0,0),(30,8,8,46,-10,0),(14,8,8,38,-14,0),(-20,50,0,34),(-30,52,0,30),1,170)
# on the volley: the left foot planted, the trunk leaning away, the right boot through the ball at the height of the waist
def volley(yaw,k):
    P=[((-6,6,-1),(-18,-4,-4),(2,24,4),(6,-10,0),(6,8,6,22,12,0),(-34,24,8,96,-24,0),(58,64,10,24),(-30,62,0,40)),
       ((-20,12,-1),(16,8,-10),(-6,-14,6),(20,0,-6),(-12,6,10,16,4,0),(84,20,10,26,-34,0),(30,78,0,18),(-20,74,0,30)),
       ((-26,14,-1),(28,10,-12),(-4,-26,8),(26,0,-8),(-20,6,10,14,-6,-6),(112,14,6,10,-32,0),(-20,82,0,16),(20,78,0,26)),
       ((-10,6,-1),(16,4,0),(4,-12,2),(10,0,0),(0,6,8,26,10,0),(70,8,6,56,-20,0),(-10,60,0,24),(24,60,0,34))][k]
    r,pel,ch,hd,L,R,l,a=P; return pose(yaw,0,r,pel,ch,hd,L,R,l,a,3,60+70*k)
# the diving header: off one leg, flat through the air, the forehead first, and down on the chest
def fly(yaw,k):
    if k==0: return pose(yaw,0,(46,0,70),(0,0,0),(4,0,0),(-30,0,0),(-22,4,4,14,-36,0),(38,6,6,84,-30,0),(70,36,0,30),(58,40,0,36),2,30)
    if k==1: return pose(yaw,0,(78,4,82),(0,0,0),(-8,0,0),(-46,0,0),(-16,6,4,26,-38,0),(2,8,4,44,-38,0),(-30,58,0,26),(-38,60,0,22),3,90)
    if k==2: return pose(yaw,0,(86,4,72),(0,0,0),(-2,0,0),(-24,0,0),(-14,8,4,40,-38,0),(-6,10,4,22,-38,0),(40,72,0,24),(34,74,0,26),3,150)
    return pose(yaw,0,(94,2,17),(0,0,-6),(-16,0,0),(-44,0,0),(-10,10,6,66,-36,0),(-4,10,6,44,-36,0),(128,40,0,62),(120,42,0,70),1,210)
# the bicycle kick: he faces away from the goal, throws himself back and hits it over his own head
def over(yaw,k):
    if k==0: return pose(yaw,0,(-34,0,92),(0,0,-6),(6,0,0),(16,0,0),(88,8,8,92,-10,0),(-18,6,6,18,-34,-10),(20,54,0,30),(-10,56,0,30),2,40)
    if k==1: return pose(yaw,0,(-72,0,114),(0,0,0),(14,0,0),(26,0,0),(104,8,6,30,-24,0),(30,8,6,92,-28,0),(-10,72,0,20),(-24,74,0,24),3,100)
    if k==2: return pose(yaw,0,(-94,0,116),(0,0,8),(20,0,0),(36,0,0),(40,10,6,40,-26,0),(128,6,4,5,-34,0),(-24,78,0,16),(-36,76,0,20),4,160)
    if k==3: return pose(yaw,0,(-90,0,56),(0,0,4),(14,0,0),(30,0,0),(52,10,8,66,-20,0),(112,8,6,26,-30,0),(-52,54,0,24),(-58,52,0,28),3,210)
    return pose(yaw,0,(-86,0,15),(0,0,4),(10,0,0),(22,0,0),(62,14,14,96,-10,0),(38,10,10,58,-14,0),(-30,62,0,40),(-24,60,0,46),1,260)

# ---- the public. Of those in front of the camera only what shows over the row before them is drawn, so they are standing men cut at the knees and brought down to the height of a seat
def fan(kind,turn=0):                                  # turn: how far he looks to one side
    A=dict(sit=((30,10,26,58),(24,12,24,66)),fold=((38,12,66,100),(44,10,62,104)),clap=((50,6,40,88),(54,4,38,84)),up=((160,19,0,18),(154,22,0,24)),fist=((172,12,0,16),(18,14,24,54)),wave=((156,30,-8,28),(150,32,-8,32)))[kind]
    ch,hd=dict(sit=((9,-turn*0.5,2),(6,-turn,0)),fold=((2,-turn*0.4,0),(3,-turn,2)),clap=((6,-turn*0.4,-2),(4,-turn,-3)),up=((-4,0,2),(-8,-turn,0)),fist=((-2,8,4),(-6,-turn,3)),wave=((-3,0,-2),(-5,-turn,-3)))[kind]
    return pose(-90+turn*0.2,0,(0,0,-1),(0,0,0),ch,hd,(4,4,6,4,0,0),(4,4,6,4,0,0),*A,0,40+len(kind)*20)
FRONT=[fan("sit"),fan("sit",26),fan("fold",10),fan("clap"),fan("up"),fan("fist"),fan("wave")]
def bench(ch,hd,l,r): return pose(0,0,(0,0,-1),(0,0,0),ch,hd,(86,7,6,84,0,0),(80,9,8,96,6,0),l,r,0,90)         # behind the goals they are seen from the side, from head to foot
SIDE=[bench((10,0,0),(4,0,0),(44,8,8,30),(40,8,8,36)),bench((4,-8,0),(2,-22,0),(30,10,62,98),(36,8,58,102)),bench((16,0,0),(-2,0,0),(66,8,30,62),(62,8,30,66)),
      pose(0,0,(0,0,-1),(0,0,0),(-4,-8,2),(-6,-14,0),(4,4,6,4,0,0),(8,5,8,10,0,0),(160,22,0,16),(150,24,0,26),0,90)]
