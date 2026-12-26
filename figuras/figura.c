/* figura.c: an original articulated footballer, modelled in centimetres with adult proportions
   (180 cm, 7.6 heads) and rendered to small pixel sprites. Signed-distance body, soft shadows,
   ambient occlusion. Reads poses on stdin, writes one raw record per frame on stdout.
   gcc -O3 -march=native -ffast-math -fopenmp figura.c -o figura -lm                          */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct { float x,y,z; } v3;
static inline v3 V(float x,float y,float z){ v3 r={x,y,z}; return r; }
static inline v3 add(v3 a,v3 b){ return V(a.x+b.x,a.y+b.y,a.z+b.z); }
static inline v3 sub(v3 a,v3 b){ return V(a.x-b.x,a.y-b.y,a.z-b.z); }
static inline v3 mul(v3 a,float s){ return V(a.x*s,a.y*s,a.z*s); }
static inline v3 mad(v3 a,v3 b,float s){ return V(a.x+b.x*s,a.y+b.y*s,a.z+b.z*s); }
static inline float dot(v3 a,v3 b){ return a.x*b.x+a.y*b.y+a.z*b.z; }
static inline v3 cross(v3 a,v3 b){ return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x); }
static inline float len(v3 a){ return sqrtf(dot(a,a)); }
static inline v3 norm(v3 a){ float l=len(a); return l>0?mul(a,1/l):a; }
static inline v3 mix3(v3 a,v3 b,float t){ return V(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t); }
static inline float cl(float v,float a,float b){ return v<a?a:v>b?b:v; }
static inline float mixf(float a,float b,float t){ return a+(b-a)*t; }
static inline float sst(float a,float b,float x){ x=cl((x-a)/(b-a),0,1); return x*x*(3-2*x); }
static inline float smin(float a,float b,float k){ float h=cl(0.5f+0.5f*(b-a)/k,0,1); return mixf(b,a,h)-k*h*(1-h); }
static inline float smax(float a,float b,float k){ return -smin(-a,-b,k); }
#define D2R 0.01745329252f
typedef struct { v3 f,l,u; } fr;                       /* a body frame: forward, left, up */
static v3 loc(fr R,v3 a){ return add(add(mul(R.f,a.x),mul(R.l,a.y)),mul(R.u,a.z)); }
static fr mulf(fr R,fr S){ fr o={loc(R,S.f),loc(R,S.l),loc(R,S.u)}; return o; }
static fr rz(float d){ float c=cosf(d*D2R),s=sinf(d*D2R); fr r={{c,s,0},{-s,c,0},{0,0,1}}; return r; }
static fr ry(float d){ float c=cosf(d*D2R),s=sinf(d*D2R); fr r={{c,0,-s},{0,1,0},{s,0,c}}; return r; }   /* + leans forward */
static fr rx(float d){ float c=cosf(d*D2R),s=sinf(d*D2R); fr r={{1,0,0},{0,c,-s},{0,s,c}}; return r; }   /* + leans to the left */

#ifndef BULK
#define BULK 1.0f                                      /* cm of muscle on every limb */
#endif
static inline float capsule(v3 p,v3 a,v3 b,float r1,float r2){      /* thick limb between two joints */
  v3 pa=sub(p,a), ba=sub(b,a); float h=cl(dot(pa,ba)/dot(ba,ba),0,1); return len(mad(pa,ba,-h))-mixf(r1,r2,h)-BULK; }
static inline float ellip(v3 q,float rx,float ry,float rz){          /* q already in the local frame */
  float k0=sqrtf(q.x*q.x/(rx*rx)+q.y*q.y/(ry*ry)+q.z*q.z/(rz*rz)), k1=sqrtf(q.x*q.x/(rx*rx*rx*rx)+q.y*q.y/(ry*ry*ry*ry)+q.z*q.z/(rz*rz*rz*rz));
  return k1>1e-6f?k0*(k0-1)/k1:-rx; }
static inline v3 tol(fr R,v3 d){ return V(dot(d,R.f),dot(d,R.l),dot(d,R.u)); }

enum { SKIN=1,HAIR,SHIRT,SHORTS,SOCK,BOOT,TRIM,FOREARM,HAND,UPPER,CUFF,BEARD,SIDE,GREY,NM, STRIPE };          /* BEARD: where some have it; SIDE: the hair over the ears; GREY: from black to white, for eyes, soles and laces */
typedef struct { v3 hip,knee,ank,heel,ball,toe, d,fp,e,fp2,fd,dn,hem; fr T,S,F; } leg;
typedef struct { v3 sh,el,wr,ha, d,fp,e; fr U,A; } arm;
typedef struct { fr R0,pel,ch,hd; v3 P,A,W,C,N,Hc; leg L[2]; arm M[2]; float ph; int gk; float tl; } body;
static body B;

static float torsoW[7][3]={{0,18.9f,13.6f},{.14f,17.6f,12.6f},{.34f,15.0f,10.8f},{.58f,16.4f,11.6f},{.78f,17.6f,12.0f},{.92f,14.4f,10.0f},{1,9.6f,7.4f}};
typedef struct { float h,x,y,w,d,over; } tco;
static inline tco torsoCo(v3 p){                                    /* where a point sits around the trunk */
  tco o; v3 ba=sub(B.C,B.A); float L2=dot(ba,ba), t=dot(sub(p,B.A),ba)/L2; o.over=t>1?(t-1)*sqrtf(L2):t<0?-t*sqrtf(L2):0; o.h=cl(t,0,1);
  v3 c=mad(B.A,ba,o.h); c=mad(c,sub(B.W,mix3(B.A,B.C,0.34f)),4*o.h*(1-o.h)*0.9f);
  float s=sst(0.1f,0.9f,o.h); v3 l=norm(mix3(B.pel.l,B.ch.l,s)), a=norm(ba); l=norm(mad(l,a,-dot(l,a))); v3 f=cross(l,a);
  v3 q=sub(p,c); o.x=dot(q,f); o.y=dot(q,l); int i=0; while(i<5&&o.h>torsoW[i+1][0]) i++; float k=sst(torsoW[i][0],torsoW[i+1][0],o.h);
  o.w=mixf(torsoW[i][1],torsoW[i+1][1],k)+BULK; o.d=mixf(torsoW[i][2],torsoW[i+1][2],k)+BULK; return o; }
static inline float torso(v3 p){
  tco c=torsoCo(p); float k=powf(powf(fabsf(c.x)/c.d,2.3f)+powf(fabsf(c.y)/c.w,2.3f),1/2.3f), g=sqrtf(c.x*c.x/(c.d*c.d*c.d*c.d)+c.y*c.y/(c.w*c.w*c.w*c.w));
  float e=k<0.3f?-0.7f*c.d:k*(k-1)/(g+1e-5f)*1.0f; if(k<0.3f) e=(k-1)*c.d;
  float d=c.over<=0?e:c.h<=0?smax(e,c.over,0.8f):(e>0?sqrtf(e*e+c.over*c.over):fmaxf(e,c.over));
  /* folds: they come out of the armpits and die away; where the cloth hangs loose it gathers over the shorts */
  float z=c.h*B.tl, side=c.x>0?1:-1, a=atan2f(c.y/c.w,c.x/c.d), low=1-sst(0.10f,0.50f,c.h);
  for(int i=0;i<2;i++){ float k=i?-1:1, u=c.y*k-14.5f, w=z-B.tl*0.74f, far=sqrtf(u*u+w*w), th=atan2f(w,-u); d-=0.62f*sinf(7.0f*th+0.10f*far+B.ph*(1+0.3f*i)+side)*sst(3,8,far)*(1-sst(12,27,far)); }
  d-=0.40f*low*sinf(a*7+B.ph+0.22f*z+0.9f*sinf(0.3f*z+a*2))+0.26f*low*sinf(0.55f*z+0.8f*sinf(a*3+B.ph));
  return d*0.80f; }
static float dSleeve(v3 p,int i,float*s){
  arm*m=&B.M[i]; v3 ba=sub(m->el,m->sh); float L=len(ba); v3 a=mul(ba,1/L); float t=dot(sub(p,m->sh),a), end=B.gk?L:L*0.60f; *s=t;
  float r=mixf(6.5f,7.2f,cl(t/end,0,1)); if(B.gk) r=mixf(6.5f,6.0f,cl(t/end,0,1)); r+=BULK;
  v3 w=mad(sub(p,m->sh),a,-t); float an=atan2f(dot(w,cross(a,m->fp)),dot(w,m->fp));          /* the folds go round the arm */
  float d=len(mad(sub(p,m->sh),a,-cl(t,0,end+2)))-r-0.34f*sinf(0.55f*t+1.0f*an+B.ph+i*2)*sinf(0.23f*t-an+1.3f*sinf(0.19f*t+B.ph))*sst(3,9,t); return B.gk?d:smax(d,t-end,1.0f); }
static float dShirt(v3 p,int*mat){
  float d=torso(p),s0,s1,a=dSleeve(p,0,&s0),b=dSleeve(p,1,&s1);
  d=smin(d,capsule(p,mad(B.N,B.ch.u,-1.0f),B.M[0].sh,4.6f,6.2f),4.0f); d=smin(d,capsule(p,mad(B.N,B.ch.u,-1.0f),B.M[1].sh,4.6f,6.2f),4.0f);
  for(int i=0;i<2;i++){ float k=i?-1:1; v3 q=tol(B.ch,sub(p,add(B.C,loc(B.ch,V(5.6f,7.6f*k,-10.5f))))); d=smin(d,ellip(q,5.6f,7.6f,6.6f)-0.3f,5.0f);           /* chest */
    q=tol(B.ch,sub(p,add(B.C,loc(B.ch,V(-5.4f,8.2f*k,-10.0f))))); d=smin(d,ellip(q,5.2f,7.4f,9.0f)-0.2f,5.0f); }                                              /* shoulder blades */
  float al=B.gk?1e9f:B.M[0].sh.x; (void)al; float e0=len(sub(B.M[0].el,B.M[0].sh))*0.60f;
  d=smin(d,a,4.2f); d=smin(d,b,4.2f);
  if(mat){ *mat=SHIRT; if(!B.gk&&((a<b&&s0>e0-2.6f&&a<1.2f)||(b<=a&&s1>e0-2.6f&&b<1.2f))) *mat=CUFF; v3 q=tol(B.ch,sub(p,B.N)); if(q.z>-3.6f&&len(V(q.x,q.y,0))<8.4f) *mat=TRIM; }
  return d; }
static float dShorts(v3 p){
  v3 q=tol(B.pel,sub(p,mad(B.P,B.pel.u,2.5f))); float d=ellip(q,11.4f,15.4f,13.0f);
  for(int i=0;i<2;i++){ leg*g=&B.L[i]; v3 ba=sub(g->hem,g->hip); float L=len(ba); v3 a=mul(ba,1/L), r=sub(p,g->hip); float t=dot(r,a); v3 c=mad(r,a,-cl(t,0,L+3)); float rr=mixf(9.4f,11.9f,cl(t/L,0,1))+BULK;
    float an=atan2f(dot(c,g->T.l),dot(c,g->T.f)); float e=len(c)-rr-0.55f*sinf(an*6+B.ph+i*2)*sst(6,L,t)-0.35f*sinf(0.45f*t+an*2+B.ph)*sst(2,9,t);
    v3 r2=sub(p,mad(g->hip,g->fp,0.8f)); float t2=dot(r2,g->d); v3 c2=mad(r2,g->d,-cl(t2,0,28)); e=smin(e,len(c2)-BULK-mixf(10.0f,9.7f,cl(t2/25.5f,0,1))-0.3f*sinf(0.5f*t2+an+B.ph)*sst(4,12,t2),2.0f); d=smin(d,smax(e,fmaxf(t-L,t2-25.5f),0.8f),4.5f); }
  float over=dot(sub(p,B.P),B.pel.u); d=smax(d,over-12.5f,1.5f); return (d+1.1f*sst(-0.5f,5,over))*0.85f; }          /* thinner under the shirt, so that they never come through it */
static float calf(v3 p,leg*g){
  v3 e=g->e; float L=len(sub(g->ank,g->knee)); float d=capsule(p,g->knee,mad(g->knee,e,L*0.40f),5.2f,5.1f); d=smin(d,capsule(p,mad(g->knee,e,L*0.40f),g->ank,5.0f,3.5f),3);
  v3 q=tol(g->S,sub(p,mad(mad(g->knee,e,L*0.29f),g->fp2,-2.7f))); d=smin(d,ellip(q,4.5f,5.1f,11.0f),3.0f); return d; }
static float dLegs(v3 p){
  float d=1e9f; for(int i=0;i<2;i++){ leg*g=&B.L[i]; float L=len(sub(g->knee,g->hip)); float a=capsule(p,g->hip,g->knee,9.2f,5.7f);
    v3 q=tol(g->T,sub(p,mad(mad(g->hip,g->d,L*0.52f),g->fp,1.9f))); a=smin(a,ellip(q,6.6f,7.0f,15.5f),3.0f);
    q=tol(g->T,sub(p,mad(mad(g->hip,g->d,L*0.45f),g->fp,-2.4f))); a=smin(a,ellip(q,5.6f,6.0f,14.0f),3.0f);
    a=smin(a,len(sub(p,mad(mad(g->knee,g->fp,1.5f),g->e,1.0f)))-4.4f,4.2f); a=smin(a,calf(p,g),2.6f); d=fminf(d,a); }
  return d; }
static float dSocks(v3 p,int*mat){
  float d=1e9f; for(int i=0;i<2;i++){ leg*g=&B.L[i]; float t=dot(sub(p,g->knee),g->e), L=len(sub(g->ank,g->knee)); float a=calf(p,g)-0.85f; if(t>7.2f&&t<11.2f) a-=0.35f;
    a=smax(a,7.4f-t,0.6f); a=fmaxf(a,t-L-2); if(a<d){ d=a; if(mat) *mat=t<8.7f||(t>9.8f&&t<11.2f)?TRIM:SOCK; } }
  return d; }
static float dBoots(v3 p,float*sole){
  float d=1e9f; for(int i=0;i<2;i++){ leg*g=&B.L[i]; float a=capsule(p,g->heel,g->ball,3.7f,4.2f); a=smin(a,capsule(p,g->ball,g->toe,4.2f,2.9f),2.2f); a=smin(a,capsule(p,g->ank,mad(mad(g->ank,g->fd,6),g->dn,3.4f),4.1f,3.6f),2.6f);
    float s=dot(sub(p,g->ank),g->dn)-8.0f; v3 fwd=sub(p,g->ball); if(dot(fwd,g->fd)<1) a=smax(a,s,0.6f); if(a<d){ d=a; if(sole) *sole=s; } }
  return d; }
static float dHand(v3 p,arm*m,int i){                                  /* the thumb goes ahead, the palm looks at the body; relaxed when he runs, a fist when it goes up, open in the gloves */
  v3 q=tol(m->A,sub(p,m->ha)); q.y*=i?1:-1; q.z=-q.z; float big=B.gk?1.22f:1.0f; q=mul(q,1/big);             /* x: to the thumb, y: to the palm, z: away from the elbow */
  if(dot(q,q)>400) return (sqrtf(dot(q,q))-14)*big;
  float d=ellip(V(q.x,q.y+0.2f,q.z+0.6f),4.1f,2.1f,5.0f); int fist=!B.gk&&m->e.z>0.55f; float c1=(B.gk?12:fist?72:34)*D2R, c2=(B.gk?26:fist?165:88)*D2R;
  for(int k=0;k<4;k++){ float x=3.05f-2.0f*k, l=k==3?0.80f:k==1?1.05f:1, sp=(1.5f-k)*(B.gk?0.09f:0.03f); v3 a=V(x,0,3.6f), b=V(x+sp*3.6f*l,sinf(c1)*3.6f*l,3.6f+cosf(c1)*3.6f*l), c=V(b.x+sp*3.2f,b.y+sinf(c2)*3.4f*l,b.z+cosf(c2)*3.4f*l); float t=smin(capsule(q,a,b,1.02f-BULK,0.98f-BULK),capsule(q,b,c,0.98f-BULK,0.86f-BULK),0.3f); d=smin(d,t,k?0.7f:0.9f); }
  v3 a=V(2.6f,0.6f,-2.4f), b=V(5.0f,1.6f,1.0f), c=fist?V(2.6f,3.9f,3.4f):V(B.gk?6.4f:4.9f,2.3f,3.9f); d=smin(d,smin(capsule(q,a,b,1.25f-BULK,1.1f-BULK),capsule(q,b,c,1.1f-BULK,0.95f-BULK),0.4f),0.9f);
  return (d-(B.gk?0.55f:0))*big; }
static float dArms(v3 p,int*mat){
  float d=1e9f; for(int i=0;i<2;i++){ arm*m=&B.M[i]; float a=capsule(p,m->sh,m->el,5.2f,4.1f); v3 q=tol(m->U,sub(p,mad(mad(m->sh,m->d,15),m->fp,1.1f))); a=smin(a,ellip(q,4.1f,4.2f,8.2f),2.2f);
    v3 mid=mad(m->el,m->e,7.5f); float f=smin(capsule(p,m->el,mid,4.0f,4.4f),capsule(p,mid,m->wr,4.3f,2.75f),2.0f); if(B.gk) f-=0.9f;
    float h=dHand(p,m,i);
    float b=smin(a,f,1.8f), c=smin(b,h,1.4f); if(c<d){ d=c; if(mat) *mat=h<b?HAND:f<a+0.4f?FOREARM:UPPER; } }
  return d; }
#define HK 0.94f
static float dHead(v3 p){
  v3 q=mul(tol(B.hd,sub(p,B.Hc)),1/HK); float ay=fabsf(q.y);
  float d=ellip(q,9.4f,7.4f,9.2f); d=smin(d,ellip(V(q.x-1.7f,q.y,q.z+7.0f),6.9f,5.5f,6.9f),4.0f); d=smin(d,len(V(q.x-6.3f,q.y*0.8f,q.z+11.6f))-2.2f,3.0f);
  d=smin(d,len(V(q.x-8.0f,cl(ay-4.6f,0,9),q.z-1.6f))-1.35f,1.8f);                                       /* brow */
  d=smin(d,len(V(q.x-6.4f,ay-4.7f,q.z+4.2f))-1.7f,2.0f);                                              /* cheekbones */
  d=smax(d,-(len(V(q.x-9.6f,ay-3.3f,q.z+0.9f))-1.9f),1.4f);                                           /* eye sockets */
  d=smin(d,capsule(q,V(8.4f,0,0.2f),V(10.9f,0,-4.3f),1.0f,1.5f),1.1f);                                /* nose */
  d=smin(d,ellip(V(q.x+0.6f,ay-7.7f,q.z+2.4f),1.9f,1.0f,3.0f),0.7f);                                  /* ears */
  d=smin(d,len(V(q.x-7.7f,cl(ay-1.9f,0,9),q.z+8.2f))-1.0f,0.9f);                                      /* lips */
  d*=HK; float neck=capsule(p,mad(B.N,B.ch.u,-5),add(B.Hc,loc(B.hd,V(-1.6f,0,-7.6f))),6.6f,5.7f); d=smin(d,neck,2.4f);
  return d; }
static float dHair(v3 p){
  v3 q=mul(tol(B.hd,sub(p,B.Hc)),1/HK); float d=ellip(V(q.x+0.7f,q.y,q.z-0.6f),10.2f,8.3f,10.1f)-0.30f*sinf(1.5f*q.y+0.5f*q.x)*sinf(0.9f*q.z+0.6f*q.x+1);
  float ay=fabsf(q.y), top=4.7f+0.05f*q.x+1.1f*sst(2.4f,5.2f,ay)*(1-sst(6.3f,7.6f,ay))-q.z, back=q.x+1.2f; float k=smin(top,back,1.5f); d=smax(d,k,0.8f); d=smax(d,-6.8f-0.25f*fmaxf(q.x,-1)+0.42f*fminf(q.x+1,0)-q.z,1.2f); float ear=len(V(q.x+0.6f,fabsf(q.y)-8.2f,q.z+2.4f))-3.3f; return smax(d,-ear,0.6f)*HK; }

static float noise3(v3 p){ v3 i=V(floorf(p.x),floorf(p.y),floorf(p.z)), f=sub(p,i); float r=0; f=V(f.x*f.x*(3-2*f.x),f.y*f.y*(3-2*f.y),f.z*f.z*(3-2*f.z));
  for(int k=0;k<8;k++){ float x=i.x+(k&1), y=i.y+(k>>1&1), z=i.z+(k>>2), h=sinf(x*127.1f+y*311.7f+z*74.7f)*43758.545f; h-=floorf(h); r+=h*((k&1)?f.x:1-f.x)*((k>>1&1)?f.y:1-f.y)*((k>>2)?f.z:1-f.z); } return r; }
static void face(v3 p,int*m,float*mu){                                 /* what there is on the skin of the head */
  v3 q=mul(tol(B.hd,sub(p,B.Hc)),1/HK); float ay=fabsf(q.y); if(q.z<-15) return;
  if(q.x<-2.6f-0.25f*(ay>5)*(ay-5)&&q.z>-10.2f+0.09f*q.y*q.y){ *m=SIDE; *mu=0.62f+0.5f*noise3(V(q.x*0.24f+3,q.y*0.62f+9,q.z*0.42f+5)); return; }                                            /* the hair comes down to the nape */
  if(q.x>4.6f){
    float ex=(ay-3.5f)/2.15f, ez=(q.z+0.8f+0.10f*(ay-3.5f))/1.25f; if(ex*ex+ez*ez<1){ *m=GREY; *mu=fabsf(ay-3.45f)<1.05f?0.10f:1.18f; return; }                                    /* eyes */
    float bz=q.z-2.15f+0.10f*(ay-3.2f)*(ay-3.2f); if(ay>1.3f&&ay<5.9f&&fabsf(bz)<0.72f){ *m=SIDE; *mu=0.62f; return; }                                                                 /* brows */
    if(fabsf(q.z+8.25f)<0.55f&&ay<2.9f){ *mu=0.40f; return; } if(fabsf(q.z+9.2f)<0.6f&&ay<2.0f){ *mu=0.84f; return; }                                                                 /* mouth */
    if(q.z<-4.9f&&q.z>-6.1f&&ay<1.7f&&q.x>7.6f){ *mu=0.60f; return; } }                                                                                                                 /* under the nose */
  if(q.x>-0.8f&&((q.z<-7.2f+0.45f*(ay>2.9f)*(ay-2.9f)&&!(ay<2.3f&&q.z>-10.0f&&q.x>6))||(q.x>5&&ay<3.4f&&q.z<-6.1f&&q.z>-7.7f)||(ay>5.6f&&q.x<4.2f&&q.x>0.6f&&q.z<-0.5f))) *m=BEARD; }
static void boot(v3 p,float sole,int*m,float*mu){
  leg*g=&B.L[0]; if(len(sub(p,B.L[1].ank))<len(sub(p,g->ank))) g=&B.L[1]; v3 r=sub(p,g->ank); float a=dot(r,g->fd), b=dot(r,g->dn), c=dot(r,g->F.l);
  if(sole>-1.5f){ *m=GREY; *mu=0.34f; return; } if(a>2.6f&&a<9.4f&&fabsf(c)<1.7f&&b<6.0f){ if(((int)floorf((a+20)/1.35f))&1){ *m=GREY; *mu=0.95f; } return; }                          /* laces */
  if(a<-4.6f&&b<2.4f){ *m=GREY; *mu=0.8f; return; } if(fabsf(c)>2.2f&&a>1.0f&&a<8.6f){ float s=a-0.9f*(6-b); if(s>1.2f&&s<2.9f) *mu=0.62f; } }                                                /* the heel, and a seam on the side */
typedef struct { float d; int m; } hit;
static inline float mapd(v3 p){
  float d=dShirt(p,NULL); float t=dShorts(p); if(t<d)d=t; t=dLegs(p); if(t<d)d=t; t=dSocks(p,NULL); if(t<d)d=t; t=dBoots(p,NULL); if(t<d)d=t; t=dArms(p,NULL); if(t<d)d=t; t=dHead(p); if(t<d)d=t; t=dHair(p); if(t<d)d=t; return d; }
static void shorts(v3 p,int*m,float*mu){                             /* a stripe down the side and the seam of the hem */
  for(int i=0;i<2;i++){ leg*g=&B.L[i]; v3 ba=sub(g->hem,g->hip); float L=len(ba); v3 a=mul(ba,1/L), r=sub(p,g->hip); float t=dot(r,a); v3 c=mad(r,a,-t); if(dot(c,g->T.l)*(i?-1:1)<=2) continue;
    if(t>L-1.7f) *mu=0.86f; if(fabsf(dot(c,g->T.f))<1.75f) *m=STRIPE; } }
static hit mapm(v3 p,float*mulv){
  hit h; int m=SHIRT; float x; *mulv=1; h.d=dShirt(p,&m); h.m=m; float t=dShorts(p); if(t<h.d){h.d=t;h.m=SHORTS;*mulv=1;shorts(p,&h.m,mulv);} t=dLegs(p); if(t<h.d){h.d=t;h.m=SKIN;} t=dSocks(p,&m); if(t<h.d){h.d=t;h.m=m;}
  t=dBoots(p,&x); if(t<h.d){h.d=t;h.m=BOOT; boot(p,x,&h.m,mulv); } t=dArms(p,&m); if(t<h.d){h.d=t;h.m=m;*mulv=1;} t=dHead(p); if(t<h.d){h.d=t;h.m=SKIN;*mulv=1;face(p,&h.m,mulv);} t=dHair(p); if(t<h.d){ v3 q=mul(tol(B.hd,sub(p,B.Hc)),1/HK); h.d=t; h.m=q.z<2.2f+0.10f*q.x?SIDE:HAIR; *mulv=0.70f+0.75f*noise3(V(q.x*0.24f+3,q.y*0.62f+9,q.z*0.42f+5)); } return h; }
static v3 grad(v3 p){ const float e=0.12f; float a=mapd(V(p.x+e,p.y-e,p.z-e)),b=mapd(V(p.x-e,p.y-e,p.z+e)),c=mapd(V(p.x-e,p.y+e,p.z-e)),d=mapd(V(p.x+e,p.y+e,p.z+e)); return norm(V(a-b-c+d,-a-b+c+d,-a+b-c+d)); }

static float rd(void){ float v=0; if(scanf("%f",&v)!=1) exit(0); return v; }
static float setup(void){                                             /* joints from angles; returns the yaw */
  float yaw=rd(), lift=rd(), rp=rd(), rr=rd(), rootz=rd(); float py=rd(),pr=rd(),pt=rd(), cp=rd(),cy=rd(),cr=rd(), hp=rd(),hy=rd(),hr=rd();
  B.R0=mulf(rz(yaw),mulf(ry(rp),rx(rr))); B.pel=mulf(B.R0,mulf(rz(py),mulf(rx(pr),ry(pt)))); B.ch=mulf(B.R0,mulf(rz(cy),mulf(ry(cp),rx(cr)))); B.hd=mulf(B.R0,mulf(rz(hy),mulf(ry(hp),rx(hr))));
  B.P=V(0,0,0); fr mid=mulf(B.R0,mulf(rz((py+cy)/2),mulf(ry(cp*0.6f+pt*0.4f),rx(cr*0.6f+pr*0.4f))));
  B.W=add(mad(B.P,B.pel.u,9),mul(mid.u,6)); B.A=mad(B.P,B.pel.u,-1.5f); v3 cb=mad(B.W,mid.u,8); B.C=mad(cb,B.ch.u,28.5f); B.N=mad(B.C,B.ch.u,6.5f); B.tl=len(sub(B.C,B.A));
  B.Hc=add(mad(B.N,B.ch.u,3.0f),loc(B.hd,V(2.6f,0,14.4f)));
  for(int i=0;i<2;i++){ leg*g=&B.L[i]; float s=i?-1:1, a=rd()*D2R,b=rd()*D2R,r=rd()*D2R,k=rd()*D2R,an=rd()*D2R,to=rd()*D2R;    /* 0 left, 1 right */
    v3 d=V(sinf(a),s*sinf(b)*cosf(a),-cosf(a)*cosf(b)), f=V(cosf(a),0,sinf(a)); f=norm(mad(f,d,-dot(f,d))); v3 lat=cross(d,f); f=norm(add(mul(f,cosf(r)),mul(lat,-s*sinf(r)))); v3 fp2=add(mul(f,cosf(k)),mul(d,sinf(k))), e=sub(mul(d,cosf(k)),mul(f,sinf(k)));
    v3 fd=add(mul(fp2,cosf(an)),mul(e,-sinf(an))), dn=add(mul(e,cosf(an)),mul(fp2,sinf(an))), td=add(mul(fd,cosf(to)),mul(dn,-sinf(to)));
    g->d=loc(B.R0,d); g->fp=loc(B.R0,f); g->e=loc(B.R0,e); g->fp2=loc(B.R0,fp2); g->fd=loc(B.R0,fd); g->dn=loc(B.R0,dn);
    g->hip=mad(B.P,B.pel.l,s*8.8f); g->knee=mad(g->hip,g->d,43.5f); g->ank=mad(g->knee,g->e,42.5f); g->heel=mad(mad(g->ank,g->fd,-4.2f),g->dn,4.6f); g->ball=mad(mad(g->ank,g->fd,12.0f),g->dn,4.6f); g->toe=mad(mad(g->ball,loc(B.R0,td),7.0f),g->dn,0.7f);
    g->T.f=g->fp; g->T.u=mul(g->d,-1); g->T.l=cross(g->T.u,g->T.f); g->S.f=g->fp2; g->S.u=mul(g->e,-1); g->S.l=cross(g->S.u,g->S.f); g->F.f=g->fd; g->F.u=mul(g->dn,-1); g->F.l=cross(g->F.u,g->F.f); }
  for(int i=0;i<2;i++){ arm*m=&B.M[i]; float s=i?-1:1, a=rd()*D2R,b=rd()*D2R,t=rd()*D2R,k=rd()*D2R; m->sh=add(B.C,loc(B.ch,V(0,s*16.4f,-5.0f+fabsf(sinf(b))*4.0f)));
    v3 d=V(sinf(a)*cosf(b),s*sinf(b),-cosf(a)*cosf(b)), f=V(cosf(a),0,sinf(a)); f=norm(mad(f,d,-dot(f,d))); v3 in=norm(cross(d,f)); if(in.y*s>0) in=mul(in,-1); f=norm(add(mul(f,cosf(t)),mul(in,sinf(t)))); v3 e=add(mul(d,cosf(k)),mul(f,sinf(k))), ff=sub(mul(f,cosf(k)),mul(d,sinf(k)));
    m->d=loc(B.ch,d); m->fp=loc(B.ch,f); m->e=loc(B.ch,e); m->el=mad(m->sh,m->d,29); m->wr=mad(m->el,m->e,24.5f); m->ha=mad(m->wr,m->e,5.2f); m->U.f=m->fp; m->U.u=mul(m->d,-1); m->U.l=cross(m->U.u,m->U.f); m->A.f=loc(B.ch,ff); m->A.u=mul(m->e,-1); m->A.l=cross(m->A.u,m->A.f); }
  float fl=rd(); B.ph=rd()*D2R; B.gk=rd()>0.5f;
  v3 back=mul(rz(yaw).f,-fl); for(int i=0;i<2;i++) B.L[i].hem=add(mad(B.L[i].hip,B.L[i].d,25.5f),back);
  float lo=1e9f; for(int i=0;i<2;i++){ leg*g=&B.L[i]; v3 c[4]={mad(mad(g->ank,g->fd,-7),g->dn,8),mad(mad(g->ank,g->fd,12),g->dn,8),mad(g->toe,V(0,0,-1),2.6f),mad(g->knee,V(0,0,-1),6)}; for(int j=0;j<4;j++) lo=fminf(lo,c[j].z); }
  float z=rootz>0?rootz:-lo+lift; v3 o=V(0,0,z);
  #define MV(q) q=add(q,o)
  MV(B.P);MV(B.A);MV(B.W);MV(B.C);MV(B.N);MV(B.Hc); for(int i=0;i<2;i++){ leg*g=&B.L[i]; MV(g->hip);MV(g->knee);MV(g->ank);MV(g->heel);MV(g->ball);MV(g->toe);MV(g->hem); arm*m=&B.M[i]; MV(m->sh);MV(m->el);MV(m->wr);MV(m->ha); }
  return z; }

#ifndef K
#define K 2                                            /* cells in two and a half centimetres */
#endif
#define GW (120*K)
#define GH (100*K)
#define AX (60*K)
#define AY (86*K)
#ifndef SS
#define SS 3                                           /* rays in a cell, each way */
#endif
int main(int argc,char**argv){
  float CM=argc>1?atof(argv[1]):2.55f/K; float el=(argc>2?atof(argv[2]):21)*D2R; int dry=argc>3; int n=(int)rd(); fwrite(&n,4,1,stdout);
  static unsigned char mat[GH][GW], pat[GH][GW], num[GH][GW]; static float sh[GH][GW], dep[GH][GW];
  v3 dir=V(0,cosf(el),-sinf(el)), up=V(0,sinf(el),cosf(el)), lt=norm(V(-0.40f,-0.58f,0.86f)), fill=norm(V(0.75f,-0.45f,0.25f));
  for(int f=0;f<n;f++){ float z0=setup(); fwrite(&z0,4,1,stdout); if(dry){ for(int i=0;i<2;i++){ leg*g=&B.L[i]; float o[7]={g->ball.x,g->ball.y,g->ball.z,g->heel.x,g->heel.z,g->toe.x,g->toe.z}; fwrite(o,4,7,stdout); }
    for(int i=0;i<2;i++){ arm*m=&B.M[i]; float o[6]={m->ha.x,m->ha.y,m->ha.z,m->e.x,m->e.y,m->e.z}; fwrite(o,4,6,stdout); } continue; } v3 cen=mad(B.P,V(0,0,1),4);
    #pragma omp parallel for schedule(dynamic,2)
    for(int y=0;y<GH;y++) for(int x=0;x<GW;x++){
      int cnt[NM]={0}, tot=0; float sum[NM]={0}, dsum=0; v3 pa=V(0,0,0); int pm=0; float dmin=1e9f;
      for(int j=0;j<SS;j++) for(int i=0;i<SS;i++){
        float sx=(x-AX+(i+0.5f)/SS)*CM, sy=-(y-AY+(j+0.5f)/SS)*CM; v3 ro=add(add(V(sx,0,0),mul(up,sy)),mul(dir,-260)); v3 oc=sub(ro,cen); float b=dot(oc,dir), c=dot(oc,oc)-165.f*165.f, q=b*b-c; if(q<0) continue; float t=-b-sqrtf(q), te=-b+sqrtf(q); float d=0; int ok=0;
        for(int s=0;s<110&&t<te;s++){ d=mapd(mad(ro,dir,t)); if(d<0.06f){ ok=1; break; } t+=d*0.82f; }
        if(!ok) continue; v3 p=mad(ro,dir,t); float mu; hit h=mapm(p,&mu); v3 nn=grad(p); if(h.m==STRIPE) h.m=-dot(nn,dir)>0.40f?TRIM:SHORTS;          /* seen from the edge it would be a loose cell */
        float sd=1, u=1.2f; v3 so=mad(p,nn,0.5f); for(int s=0;s<34&&u<110;s++){ float e=mapd(mad(so,lt,u)); if(e<0.03f){ sd=0; break; } sd=fminf(sd,9*e/u); u+=cl(e,0.8f,9); }
        float ao=0, w=1; for(int s=1;s<=5;s++){ float r=s*2.1f; ao+=w*(r-mapd(mad(p,nn,r)))/r; w*=0.62f; } ao=cl(1-0.62f*ao,0,1); float ground=0.62f+0.38f*sst(-2,34,p.z);
        float df=dot(nn,lt), key=cl(df*0.80f+0.20f,0,1)*mixf(0.18f,1,sd), sky=0.5f+0.5f*nn.z, fi=cl(dot(nn,fill),0,1), rim=powf(1-cl(-dot(nn,dir),0,1),2.4f);
        v3 hv=norm(sub(lt,dir)); float sp=powf(cl(dot(nn,hv),0,1),h.m==BOOT?30:h.m==HAIR?18:14)*sd*(h.m==BOOT?0.35f:h.m==HAIR?0.22f:h.m==SKIN||h.m==FOREARM||h.m==HAND||h.m==UPPER?0.08f:0.05f);
        float v=(0.68f*key+0.30f*sky*ao+0.18f*fi*ao+0.05f)*mixf(0.66f,1,ao)*ground+sp-0.14f*rim; v*=mu; v=cl(v,0,1.15f);
        cnt[h.m]++; sum[h.m]+=v; tot++; float dd=t; if(dd<dmin) dmin=dd; dsum+=dd; if(h.m==SHIRT){ pa=add(pa,p); pm++; } }
      mat[y][x]=0; sh[y][x]=0; pat[y][x]=0; num[y][x]=255; dep[y][x]=1e9f; if(tot*2<SS*SS) continue; int bm=1; for(int m=2;m<NM;m++) if(cnt[m]>cnt[bm]) bm=m; mat[y][x]=bm; sh[y][x]=sum[bm]/cnt[bm]; dep[y][x]=dsum/tot;
      if(bm==SHIRT&&pm){ v3 p=mul(pa,1.f/pm); float s0,s1,a=dSleeve(p,0,&s0),b=dSleeve(p,1,&s1),tt=torso(p); int bits=0; tco c=torsoCo(p); float zz=c.h*B.tl;
        if(fminf(a,b)<tt-0.6f){ float s=a<b?s0:s1; if(((int)floorf((s+20)/7.2f))&1) bits|=2; if(a<b) bits|=4; }
        else { float th=atan2f(c.y/c.w,c.x/c.d); if(((int)floorf(th/(2*3.14159265f)*14+20.5f))&1) bits|=1; if(((int)floorf((zz+3)/7.2f))&1) bits|=2; if(c.y>0) bits|=4; float diag=c.y*(c.x>0?1:-1)*0.92f-(zz-27)*0.72f; if(fabsf(diag)<5.4f) bits|=8; diag=-c.y*(c.x>0?1:-1)*0.92f-(zz-27)*0.72f; if(fabsf(diag)<5.4f) bits|=16;
          if(c.x<0){ float nx=(15.0f-c.y)/1.5f, ny=(45.2f-zz)/2.7f; if(nx>=0&&nx<20&&ny>=0&&ny<12) num[y][x]=(int)ny*20+(int)nx; } else { float nx=(12.0f-c.y)/1.7f, ny=(40.0f-zz)/1.75f; if(nx>=0&&nx<3&&ny>=0&&ny<4) num[y][x]=240+(int)ny*3+(int)nx; } }
        pat[y][x]=bits; } }
    fwrite(mat,1,sizeof mat,stdout); fwrite(sh,1,sizeof sh,stdout); fwrite(pat,1,sizeof pat,stdout); fwrite(num,1,sizeof num,stdout); fwrite(dep,1,sizeof dep,stdout); fflush(stdout); }
  return 0; }
