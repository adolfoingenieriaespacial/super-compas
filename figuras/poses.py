"""Poses for figura.c. Angles in degrees, lengths in cm. Right leg leads the run phase; the left is half a cycle later."""
import math, subprocess, numpy as np, os
HERE=os.path.dirname(os.path.abspath(__file__)); K=2; GW,GH,AX,AY=120*K,100*K,60*K,86*K; CELL=2.55/K
TV=33                                                  # from the camera, in the middle of the stand, the goals are seen this many degrees to one side: what only happens there is drawn turned by that much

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
    return np.frombuffer(raw,np.float32,len(poses)*27,4).reshape(-1,27)       # height of the hips; for the left and the right foot: ball x, y, z, heel x, z, toe x, z; and for each hand: where it is and which way the forearm points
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

def render(poses,cm=CELL,el=21):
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
# going to the ground for the ball: he sits back on his last stride, folds one leg under him and slides on that thigh, leaning on a hand, with the other leg stretched along the grass;
# he digs his heel in, and gets up over that foot: off the hand, on one knee, and away. The hands and the feet that touch the grass are on it, not under it
def slide(yaw,k):
    P=[((-16,5,60),(-12,0,6),(16,10,0),(4,2,-2),(24,17,2,116,24,-1),(53,-7,7,28,-5,3),(-34,48,0,30),(40,62,10,44)),
       ((-33,10,35),(-14,0,4),(20,14,-2),(14,4,-4),(40,62,23,140,24,0),(41,-10,-15,2,-18,8),(-27,30,-2,3),(44,66,8,40)),
       ((-47,15,17),(-10,0,2),(20,16,-2),(30,6,-6),(21,62,88,140,24,-1),(39,-10,-15,2,-19,-1),(-75,49,2,59),(52,78,6,34)),
       ((-30,10,18),(-6,0,2),(28,10,0),(12,4,-4),(34,62,88,140,24,2),(73,23,45,60,12,1),(-20,32,-1,13),(40,56,8,44)),
       ((-6,8,31),(-8,0,6),(40,2,0),(-4,2,-2),(25,62,7,140,-42,-6),(108,5,9,98,-10,3),(17,20,-4,2),(46,40,10,50)),
       ((12,5,48),(-8,0,8),(36,-4,0),(-8,0,0),(8,20,10,105,24,-21),(103,3,9,105,13,-6),(6,26,0,16),(20,34,10,60)),
       ((13,0,76),(-6,0,12),(30,8,0),(-10,0,0),(-4,4,5,53,9,-20),(61,4,7,72,24,1),(30,20,10,70),(-26,22,10,64))][k]
    r,pel,ch,hd,L,R,l,a=P; return pose(yaw,0,r,pel,ch,hd,L,R,l,a,3 if k<4 else 2,60+40*k)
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
# ---- one against one
def other_side(p): return [p[0],p[1],p[2],-p[3],p[4],-p[5],-p[6],p[7],p[8],-p[9],-p[10],p[11],-p[12],-p[13],*p[20:26],*p[14:20],*p[30:34],*p[26:30],*p[34:]]          # the same, as in a mirror
# a step and a half to one side, with the ball: the foot of the other side planted wide, as if he went that way; the push, with the near boot already behind the ball; and down on that foot. s: 1 to his left, -1 to his right
def cut(yaw,s,k):
    P=[((4,-9,-1),(-10,-3,6),(20,-16,-7),(-4,22,4),(12,8,10,44,0,0),(26,27,12,56,16,0),(14,62,10,34),(-22,48,10,52)),
       ((8,17,-1),(16,4,6),(18,14,5),(-6,-4,-10),(34,26,30,46,4,0),(-10,34,8,12,-30,-18),(-26,66,10,30),(38,42,20,56)),
       ((6,9,-1),(12,2,6),(18,8,2),(-8,-4,-6),(26,14,14,48,16,0),(-20,10,6,66,-28,0),(-34,46,10,44),(40,30,20,62))][k]
    r,pel,ch,hd,L,R,l,a=P; p=pose(yaw,0,r,pel,ch,hd,L,R,l,a,2,50+60*k); return p if s>0 else other_side(p)
# over a slide: the toe under the ball, the flick, both knees up while it passes underneath, and down again (the height of the jump is added by the game)
def lift(yaw,k):
    P=[((2,-3,-1),(-6,-2,6),(16,4,0),(8,0,0),(12,6,8,40,20,0),(36,4,6,30,12,16),(26,44,12,40),(-24,44,8,40)),
       ((-4,-2,-1),(-8,0,0),(4,8,0),(12,0,0),(-10,6,8,14,-30,-20),(64,4,6,52,0,10),(34,66,10,30),(-8,66,8,34)),
       ((4,0,-1),(-4,0,0),(18,4,0),(2,0,0),(62,10,10,100,-20,0),(84,8,8,92,-10,0),(20,82,10,28),(6,80,8,32)),
       ((6,0,-1),(6,0,4),(20,-4,0),(-6,0,0),(-6,6,8,58,-22,0),(34,8,8,46,12,0),(28,52,12,46),(-14,54,10,46))][k]
    r,pel,ch,hd,L,R,l,a=P; return pose(yaw,0,r,pel,ch,hd,L,R,l,a,2,20+70*k)
# going for the ball on his feet: the leg stretched, the boot open and low; and past it, when the ball was no longer there
def stab(yaw,k):
    if k==0: return pose(yaw,0,(-2,-5,-1),(-14,0,2),(12,16,-2),(6,-4,2),(-24,8,8,42,-32,-10),(54,5,42,12,10,8),(44,52,14,30),(-30,54,8,36),4,70)
    return pose(yaw,0,(16,6,-1),(-10,3,10),(34,14,8),(-26,-8,-4),(-14,10,8,72,-26,0),(48,10,14,58,18,0),(62,58,10,24),(10,66,8,30),4,150)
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

# ---- the goalkeeper. Every drawing in which he has the ball, or meets it, says where the ball is: in cm, to the right of the screen, away from the camera and up.
# The arms of those are solved so that his hands are there, one on each side of it
UP=(0,0,-1)
def gkp(yaw,root,pel,ch,hd,L,R,l,r,flow=0,ph=30,lift=0): return pose(yaw,lift,root,pel,ch,hd,L,R,l,r,flow,ph,1)
def face(p,yaw): return [yaw]+list(p[1:])              # the same, turned
def spot(yaw,b): y=math.radians(yaw); return (b[0]*math.cos(y)-b[1]*math.sin(y),b[0]*math.sin(y)+b[1]*math.cos(y),b[2])           # from his own axes, ahead and to his left, to those of the screen
def leg_to(out,h,fwd=0):                               # a leg whose ankle ends out cm to the side of the hip, h below it and fwd ahead; the knee bends whatever it has to
    L=min(85.5,math.sqrt(out*out+h*h+fwd*fwd)); k=math.acos(max(-1,min(1,(L*L-43.5**2-42.5**2)/(2*43.5*42.5)))); a=math.asin(max(-1,min(1,42.5*math.sin(k)/L)))+math.atan2(fwd,h)
    return (math.degrees(a),math.degrees(math.atan2(out,math.hypot(h,fwd))),8,math.degrees(k),math.degrees(k-a),0)
def grab(p,ball,span=10,back=(5,0,0),only=None):       # the arms of pose p with the hands on the ball. span: how far to each side of it, or a function of the side; back: how far behind it; only: 0 just the left one, 1 just the right one
    rng=np.random.default_rng(1); p=list(p); y=math.radians(p[0]); l=np.array([-math.sin(y),math.cos(y),0]); c=np.array(ball,float)-np.array(back,float); at=[c+(span(i) if callable(span) else l*span*i) for i in (1,-1)]
    best=[np.array(p[26:30],float),np.array(p[30:34],float)]; first=[v.copy() for v in best]; lo=np.array([-90,-55,-60,2]); hi=np.array([185,170,100,140]); size=26.0
    for _ in range(34):
        c4=[np.clip(np.vstack([best[i]]+[best[i]+rng.normal(0,size,4) for _ in range(47)]),lo,hi) for i in (0,1)]; d=dry([p[:26]+list(a)+list(b)+p[34:] for a,b in zip(*c4)]); size*=0.86
        for i in (0,1): best[i]=c4[i][int(np.argmin(((d[:,15+6*i:18+6*i]-at[i])**2).sum(1)+0.004*((c4[i]-first[i])**2).sum(1)))]
    for i in (0,1):
        if only is None or only==i: p[26+4*i:30+4*i]=[round(float(v),1) for v in best[i]]
    return p
# on his toes: upright, down, and the little hop with which he waits for the shot
def ready(yaw,k):
    if k==0: return gkp(yaw,UP,(0,0,8),(15,0,0),(-7,0,0),(26,13,16,34,8,0),(26,13,16,34,8,0),(20,30,12,58),(20,30,12,58))
    if k==1: return gkp(yaw,UP,(0,0,18),(28,0,0),(-14,0,0),(50,16,18,62,16,0),(50,16,18,62,16,0),(22,40,14,46),(22,40,14,46))
    return gkp(yaw,UP,(0,0,12),(22,0,0),(-11,0,0),(34,22,18,44,-14,0),(34,22,18,44,-14,0),(26,52,12,40),(26,52,12,40),0,30,5)
# side steps that never cross, facing the ball. In this order he goes to his right; backwards, to his left
SIDE_STEP=90                                           # cm of ground in a cycle of six
def step(yaw,k):
    t=(k+0.5)/6; h=71
    def foot(on,lead):                                 # how far it is from the middle of his body, outwards, and how high
        u=(t-on)%1
        if u<0.42: return (46-SIDE_STEP*u if lead else 8.2+SIDE_STEP*u), 0
        v=(u-0.42)/0.58; e=v*v*(3-2*v); return (8.2+37.8*e if lead else 46-37.8*e), 7*math.sin(math.pi*v)
    (yr,zr),(yl,zl)=foot(0,True),foot(0.5,False); hop=2.2*math.sin(2*math.pi*(2*t-0.42)); sw=5*math.sin(2*math.pi*t)
    return gkp(yaw,UP,(0,0,14),(24,0,-3),(-12,0,2),leg_to(yl-8.8,h-zl+hop,-2),leg_to(yr-8.8,h-zr+hop,-2),(22+sw,36+sw,12,50),(22-sw,36-sw,12,50),1,30+60*k)
# straight at him: along the grass, at the waist, at the chest and over his head
def scoop(k):
    if k==0: return gkp(0,UP,(0,0,30),(48,0,0),(-26,0,0),(74,12,12,96,18,0),(52,10,8,82,22,0),(60,-3,8,16),(60,-3,8,16))
    if k==1: return gkp(0,UP,(0,0,48),(82,0,0),(-34,0,0),(116,18,16,130,12,0),(70,10,4,130,30,-20),(86,-6,6,8),(86,-6,6,8),0,60)
    return gkp(0,UP,(0,0,24),(36,0,0),(2,0,0),(66,12,12,82,14,0),(44,10,8,70,20,0),(44,10,34,96),(44,10,34,96))
def catch(k):
    if k==0: return gkp(0,UP,(0,0,24),(38,0,0),(-12,0,0),(54,12,12,64,12,0),(40,10,10,56,14,0),(50,-5,10,22),(50,-5,10,22))
    return gkp(0,UP,(0,0,8),(8,0,0),(-4,0,0),(24,10,12,32,8,0),(8,8,12,20,12,0),(66,-3,18,32),(66,-3,18,32))
def high(k):
    if k==0: return gkp(0,UP,(0,0,18),(20,0,0),(-26,0,0),(58,10,10,78,18,0),(42,10,10,64,20,0),(104,16,10,62),(104,16,10,62))
    if k==1: return gkp(0,UP,(0,0,-2),(-6,0,0),(-30,0,0),(62,6,6,96,-20,0),(-4,5,6,8,-28,-10),(168,-6,8,10),(168,-6,8,10),2)
    return gkp(0,UP,(0,0,14),(16,0,0),(-4,0,0),(46,12,12,60,14,0),(34,12,12,52,16,0),(84,0,22,92),(84,0,22,92),1)
def hold(look): return gkp(0,UP,(0,0,4),(8,0,0),(4,look,0),(12,8,10,16,6,0),(4,8,12,12,8,0),(40,10,34,92),(40,10,34,92))
# to one side. s: 1 to his right, -1 to his left; near is the limb of that side
def two(s,near,far): return (far,near) if s>0 else (near,far)
def side(s,k,yaw):                                     # a step and both hands after it. k: 0 along the grass, 1 at half height
    if k==0: near,far,ch,hd=(98,30,20,122,14,0),(14,56,8,16,2,0),(66,24),(-26,16)
    else: near,far,ch,hd=(44,30,16,52,8,0),(6,28,8,12,6,0),(18,20),(-8,14)
    return gkp(yaw,(0,-s*8,-1),(0,0,16),(ch[0],-s*14,-s*ch[1]),(hd[0],-s*20,s*hd[1]),*two(s,near,far),(60,30,10,20),(60,30,10,20),1,70)
def dive(s,k,yaw):                                     # 0 push off; 1 2 along the grass, 3 4 at half height, 5 6 to the corner of the bar: on the way and at full stretch; 7 down with it, 8 curled round it
    def P(roll,z,pit,ch,hd,near,far,an,af,flow=2,ph=90): return gkp(yaw,(pit,-s*roll,z),(0,0,4),(ch[0],s*ch[1],-s*ch[2]),(hd[0],s*hd[1],s*hd[2]),*two(s,near,far),*two(s,an,af),flow,ph)
    if k==0: return P(32,-1,6,(18,0,10),(-10,-20,14),(62,14,10,86,8,0),(12,34,10,24,-10,-10),(70,40,6,40),(92,14,14,44),1,50)
    if k==1: return P(62,46,10,(14,0,8),(-8,-10,20),(40,4,8,60,-20,0),(-2,14,8,30,-30,0),(122,14,4,24),(116,-4,14,26))
    if k==2: return P(86,20,6,(10,0,4),(-6,-6,22),(20,0,8,34,-26,0),(24,16,8,48,-30,0),(148,-2,4,8),(140,2,10,18))
    if k==3: return P(54,74,4,(10,0,8),(-8,-8,18),(12,2,8,30,-32,0),(48,10,8,78,-22,0),(134,10,4,20),(128,-2,12,22))
    if k==4: return P(80,66,2,(6,0,4),(-6,-4,20),(-6,0,8,16,-34,0),(34,8,8,64,-26,0),(164,-4,4,8),(158,-6,8,10))
    if k==5: return P(34,92,0,(4,0,8),(-14,-6,12),(-4,2,8,20,-34,-10),(56,8,8,88,-20,0),(146,6,4,18),(140,-4,12,20))
    if k==6: return P(56,98,0,(0,0,6),(-14,-4,14),(-10,2,8,14,-36,0),(40,8,8,76,-24,0),(168,-4,4,8),(162,-8,8,8))
    if k==7: return P(86,20,6,(22,0,2),(-2,0,10),(46,2,8,66,-20,0),(54,12,8,84,-20,0),(72,0,24,84),(66,4,30,88),1)
    return P(74,20,16,(38,0,0),(22,0,4),(84,2,10,104,-14,0),(76,12,10,108,-14,0),(62,4,30,96),(58,6,32,96),0)
def rise(s,k,yaw):                                     # and up again, with the ball in the other arm: on his hip and a hand, then on one knee
    if k==0: return gkp(yaw,(4,-s*34,19),(0,0,6),(24,0,s*10),(-10,0,s*14),*two(s,(82,16,86,104,-20,0),(112,16,4,116,4,0)),*two(s,(-6,34,0,8),(50,8,34,98)),0)
    return gkp(yaw,(8,0,-1),(0,0,12),(22,0,0),(-4,0,0),*two(s,(18,8,6,112,-20,0),(92,8,10,94,2,0)),*two(s,(44,12,34,96),(44,10,34,94)),0)
# giving it back: along the ground with the hand, and off his right foot
def bowl(k):
    if k==0: return gkp(0,UP,(-14,0,14),(26,-24,0),(-12,20,0),(44,6,8,46,4,0),(-22,8,8,34,-20,0),(46,30,10,36),(-58,8,0,8),1)
    if k==1: return gkp(0,UP,(8,0,34),(74,14,0),(-42,-10,0),(108,10,10,112,6,0),(-26,8,8,78,-4,-26),(26,48,10,30),(78,0,0,6),2)
    return gkp(0,UP,(8,0,14),(28,22,0),(-14,-16,0),(56,6,8,60,6,0),(-24,8,8,44,-10,-20),(-14,38,10,34),(112,4,0,16),2)
def punt(k):
    if k==0: return gkp(0,UP,(0,0,8),(14,0,0),(4,0,0),(26,6,8,18,10,0),(-24,6,6,30,-22,-10),(58,-2,16,34),(58,-2,16,34),1)
    if k==1: return gkp(0,UP,(-16,0,6),(6,16,0),(10,-8,0),(6,8,8,22,14,0),(-34,10,8,84,-30,0),(40,58,10,30),(-10,30,0,30),2)
    if k==2: return gkp(0,UP,(14,0,-10),(4,-16,0),(12,10,0),(-2,8,8,14,10,0),(52,6,6,26,-30,0),(66,46,10,30),(-34,40,0,26),2)
    return gkp(0,(-8,0,-1),(24,0,-20),(8,-22,0),(8,14,0),(-12,8,8,8,-20,-16),(112,4,6,8,-26,0),(74,40,10,30),(-46,48,0,20),3)
def sad(k):                                            # it went in
    if k==0: return gkp(0,UP,(0,0,4),(30,0,0),(30,0,0),(4,8,4,104,-34,0),(8,12,4,108,-34,0),(28,14,14,40),(28,14,14,40),0)
    return gkp(0,UP,(0,0,4),(-4,0,0),(-16,0,0),(6,6,10,10,6,0),(10,10,12,16,8,0),(128,64,0,128),(128,64,0,128),0)
def wide(k):                                           # waiting for a penalty, facing the kicker: arms wide, down and up again, and gathering himself to fly
    if k==0: return gkp(-90,UP,(0,0,16),(24,0,0),(-14,0,0),(46,20,18,58,16,0),(46,20,18,58,16,0),(24,46,10,34),(24,46,10,34))
    if k==1: return gkp(-90,UP,(0,0,8),(14,0,0),(-8,0,0),(26,20,18,34,8,0),(26,20,18,34,8,0),(20,62,8,26),(20,62,8,26))
    return gkp(-90,UP,(0,0,26),(40,0,0),(-24,0,0),(72,20,18,92,20,0),(72,20,18,92,20,0),(-14,46,8,34),(-14,46,8,34))
def keeper():                                          # name: the drawings, each with the place of the ball, if there is one
    D4=(0,-45,-90,45); D3=(0,-45,45); V=lambda s,z=9.0,f=0:(lambda i:np.array([f,0,i*s*z])); o={}          # facing right, towards us, straight at us and away from us
    turn=lambda ys,l:[(face(p,y),b and spot(y,b)) for y in ys for p,b in l]; got=lambda p,b,**k:(grab(p,b,**k),b); foot=dry([punt(2)])[0]
    o["ready"]=[(ready(y,k),None) for y in D4 for k in range(3)]; o["step"]=[(step(y,k),None) for y in D4 for k in range(6)]
    o["scoop"]=turn(D4,[(scoop(0),None),got(scoop(1),(56,0,12)),got(scoop(2),(34,0,92),back=(-6,0,2),span=8)])
    o["waist"]=turn(D4,[got(catch(0),(52,0,68))]); o["chest"]=turn(D4,[got(catch(1),(50,0,122))])
    o["high"]=turn(D4,[(high(0),None),got(high(1),(18,0,216),back=(6,0,4)),got(high(2),(32,0,140),back=(-4,0,2),span=9)])
    hug=grab(hold(0),(29,0,116),back=(-6,0,3),span=8); o["hold"]=turn(D4,[(hug,(29,0,116)),(hug[:12]+[38]+hug[13:],(29,0,116))])
    def lunge(s,y): return [got(side(s,k,y),spot(y,b),back=(0,0,0),span=V(s)) for k,b in ((0,(36,-64*s,14)),(1,(30,-66*s,96)))]
    def flight(s,y):
        l=[(dive(s,k,y),None) for k in range(9)]
        for k,b in ((2,(14,-110*s,13)),(4,(10,-116*s,78)),(6,(4,-98*s,165))): l[k]=got(dive(s,k,y),spot(y,b),back=(0,0,0),span=V(s))
        for k,b in ((7,(36,-52*s,14)),(8,(33,-44*s,13))): l[k]=got(dive(s,k,y),spot(y,b),back=(0,0,0),span=V(s,8.5,5))
        return l
    def getup(s,y): return [got(rise(s,0,y),spot(y,(26,6*s,44)),only=0 if s>0 else 1,back=(-8,0,2),span=0),got(rise(s,1,y),spot(y,(30,0,84)),back=(-6,0,3),span=8)]
    o["lunge"]=lunge(1,14-TV)+lunge(-1,-14-TV); o["dive"]=flight(1,22-TV)+flight(-1,-22-TV); o["rise"]=getup(1,22-TV)+getup(-1,-22-TV)
    run=[(p[:26]+hug[26:34]+p[34:]) for p in (gait(-TV,k/8,z,JOG,1) for k,z in enumerate(cycle(JOG,8)))]; o["carry"]=[(p,tuple((d[15:18]+d[21:24])/2+np.array((-6,0,3)))) for p,d in zip(run,dry(run))]
    o["bowl"]=turn(D3,[got(bowl(0),(-58,-26,104),only=1,back=(-6,0,0),span=0),got(bowl(1),(52,-18,15),only=1,back=(7,0,3),span=0),(bowl(2),None)])
    o["punt"]=turn(D3,[got(punt(0),(52,0,104)),(punt(1),(48,-8,58)),(punt(2),(float(foot[8])+9,float(foot[9]),float(foot[10])+9)),(punt(3),None)]); o["sad"]=[(sad(k),None) for k in (0,1)]
    o["wide"]=[(wide(k),None) for k in range(3)]; o["flunge"]=lunge(1,-90); o["fdive"]=flight(1,-90); o["frise"]=getup(1,-90); return o          # penalties: facing us, and to his right, which is the left of the screen

# ---- the public. Whoever sits on the far side is seen from the front, and the further along the pitch he is, the more to one side: three views, that the game mirrors. They look at the pitch, so their heads turn back towards its middle
VIEWS=(4,13,22)
SEAT=((85,15,-2,82,0,0),(81,18,-5,90,6,0)); FEET=((4,4,6,4,0,0),(8,5,8,10,0,0))
def fan(v,legs,ch,hd,l,r): return pose(-90+v,0,(0,0,-1),(0,0,0),ch,(hd[0],hd[1]-v*0.9,hd[2]),*legs,l,r,0,90)
def front(v): return [fan(v,SEAT,(10,0,0),(6,0,0),(44,8,8,34),(40,8,8,40)), fan(v,SEAT,(3,-6,0),(2,-20,2),(30,10,62,98),(36,8,58,102)), fan(v,SEAT,(30,0,0),(-14,10,0),(62,2,30,58),(58,4,32,62)), fan(v,SEAT,(14,0,-2),(-2,8,-3),(66,8,30,62),(62,8,30,66)),
      fan(v,FEET,(-4,0,2),(-8,-6,0),(160,19,0,18),(154,22,0,24)), fan(v,FEET,(-2,8,4),(-6,-10,3),(172,12,0,16),(18,14,24,54)), fan(v,FEET,(-3,0,-2),(-5,6,-3),(156,30,-8,28),(150,32,-8,32))]
FRONT=[p for v in VIEWS for p in front(v)]
def bench(ch,hd,l,r): return pose(-TV-5,0,(0,0,-1),(0,0,0),ch,hd,(86,7,6,84,0,0),(80,9,8,96,6,0),l,r,0,90)         # behind the goals they are seen from one side, from head to foot
SIDE=[bench((10,0,0),(4,0,0),(44,8,8,30),(40,8,8,36)),bench((4,-8,0),(2,-22,0),(30,10,62,98),(36,8,58,102)),bench((16,0,0),(-2,0,0),(66,8,30,62),(62,8,30,66)),
      pose(-TV-5,0,(0,0,-1),(0,0,0),(-4,-8,2),(-6,-14,0),(4,4,6,4,0,0),(8,5,8,10,0,0),(160,22,0,16),(150,24,0,26),0,90)]
