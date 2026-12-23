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
# a walk: one foot always down, straight knee under the body, arms loose
WALK=dict(hip=[(0,30),(8,27),(20,15),(35,0),(48,-14),(56,-19),(62,-18),(70,-2),(80,20),(90,31),(96,32)],
          knee=[(0,4),(8,15),(20,15),(35,6),(48,8),(56,20),(62,36),(72,60),(82,44),(92,12),(97,4)],
          ank=[(0,4),(7,-5),(15,0),(35,8),(48,10),(56,-4),(62,-16),(72,-5),(85,2),(95,5)],
          toe=[(0,5),(8,0),(40,0),(50,-12),(58,-22),(64,-10),(70,0),(90,5)],off=0.62,hop=0,arm=(-4,20,28,9),lean=4,twist=7,flow=1.5)
def leg(t,G=RUN): return (curve(G["hip"],t),2+2*math.sin(2*math.pi*t),4,max(2,curve(G["knee"],t)),curve(G["ank"],t),curve(G["toe"],t))
def arm(t,G=RUN): c=math.cos(2*math.pi*(t-0.45)); a=G["arm"]; return (a[0]+a[1]*c,13-3*c,16+12*max(0,c),a[2]+a[3]*c)
def gait(yaw,t,z,G,gk=0):
    two=2*math.pi; c=math.cos(two*t); w=G["twist"]
    return pose(yaw,0,(0,0,z),(0.56*w*c,-3*math.cos(two*(t-0.14)),8),(G["lean"],-w*c,2.5*math.cos(two*(t-0.14))),(1,0,0),leg(t+0.5,G),leg(t,G),arm(t+0.5,G),arm(t,G),G["flow"],t*720,gk)
def dry(poses):
    txt=f"{len(poses)}\n"+"\n".join(" ".join(f"{v:.3f}" for v in p) for p in poses)
    raw=subprocess.run([HERE+"/figura","2.55","21","dry"],input=txt.encode(),stdout=subprocess.PIPE,check=True).stdout
    return [float(v) for v in np.frombuffer(raw,np.float32,len(poses),4)]
def height(t,G):                                       # hips: carried by the leg on the ground, then a short parabola
    s=t%0.5; off=G["off"]
    if s<=off: return dry([gait(0,t,-1,G)])[0]
    a,b=dry([gait(0,off,-1,G),gait(0,0.5,-1,G)]); k=(s-off)/(0.5-off); return a+(b-a)*k+4*G["hop"]*k*(1-k)
def cycle(G,n): return [height(k/n,G) for k in range(n)]
def stride(G):                                         # cm of ground one full cycle covers without the feet skating
    f=lambda t:(lambda l:43.5*math.sin(l[0]*math.pi/180)+42.5*math.sin((l[0]-l[3])*math.pi/180))(leg(t,G)); return (f(0)-f(G["off"]))/G["off"]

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
def kick(yaw,k):
    if k==0:                                           # the boot meets the ball: left foot planted, trunk over it, left arm out for balance
        return pose(yaw,0,(0,0,-1),(20,4,8),(6,-22,-6),(12,0,0),(2,6,4,24,22,0),(40,8,10,24,-32,0),(36,56,12,36),(-48,36,0,36),3,120)
    return pose(yaw,2,(0,0,-1),(26,6,-4),(-7,-24,-5),(10,0,0),(-10,4,4,10,-10,-24),(76,2,6,16,-30,0),(44,50,18,40),(-50,38,0,30),5,200)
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
