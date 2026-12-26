/* ---------- 14a. THE DRAWINGS, UNPACKED ----------
   Every drawing is packed on its own (figuras/empaca.js), and it is unpacked the first time somebody needs it. Each cell is guessed from
   the ones to the left and above, and only how wrong the guess was is kept: a chain of yes and no, each with the chance it had of being so. */
const LIGHTS=12, SHIRT=3;                                // steps of light; the material that is a shirt
const PARTS={same:512, up:64, diag:16, mat:256, zero:64, sign:16, more:128, first:256, weave:64, knit:80, num:64, digit:256, fore:8};      // the chances: how many there are of each kind
function unfold(bit, T, w, h, front, o){                 // bit(chances, which, value) reads the value, or writes it when it is the packer who calls. o: material, light, weave, number, and in front of the ball or not
  const {M,L,P,N,O}=o, at=(x,y)=>x<0||y<0||x>=w?0:M[y*w+x];
  for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++){
    const W=at(x-1,y), U=at(x,y-1), D=at(x-1,y-1), E=at(x+1,y-1); let m=M[i];
    if(!bit(T.same,(W===U?1:0)|(W===D?2:0)|(W===E?4:0)|(U===D?8:0)|(U===E?16:0)|(at(x-2,y)===W?32:0)|(at(x,y-2)===U?64:0)|(W?128:0)|(U?256:0),m!==W)) m=W;
    else if(U!==W&&!bit(T.up,(U===E?1:0)|(U===D?2:0)|(D===W?4:0)|(at(x,y-2)===U?8:0)|(U?16:0)|(W?32:0),m!==U)) m=U;
    else if(E!==W&&E!==U&&!bit(T.diag,(E?1:0)|(D===W?2:0)|(U===W?4:0)|(W?8:0),m!==E)) m=E;
    else { let k=1; for(let b=3;b>=0;b--) k=k<<1|bit(T.mat,(W<<4)+k,m>>b&1); m=k&15; }
    M[i]=m; if(!m) continue;
    if(front) O[i]=bit(T.fore,(W?O[i-1]:0)|(U?O[i-w]*2:0)|(E?O[i-w+1]*4:0),O[i]);
    const sw=W===m, su=U===m, sd=D===m, se=E===m, a=sw?L[i-1]:0, b=su?L[i-w]:0, c=sd?L[i-w-1]:0, e=se?L[i-w+1]:0, g=m===SHIRT?0:m===1||m>7&&m<11?1:m===2||m>11?3:2; let v=L[i];
    if(sw||su||sd||se){                                  // the light: what the cells of the same stuff around it say
      let p, r, far; if(sw&&su&&sd){ const lo=Math.min(a,b), hi=Math.max(a,b); p=c>=hi?lo:c<=lo?hi:a+b-c; far=Math.abs(a-c)+Math.abs(b-c)+(se?Math.abs(b-e):1); } else if(sw&&su){ p=(a+b+1)>>1; far=Math.abs(a-b)+2; } else if(sw){ p=a; far=3; } else if(su){ p=b; far=se?Math.abs(b-e)+2:3; } else { p=sd?c:e; far=5; }
      if(far>7) far=7;
      if(!bit(T.zero,far+g*8+(sw&&su&&sd?0:32),v!==p)) v=p;
      else { const down=p===0?0:p===LIGHTS-1?1:bit(T.sign,(sw&&su?(a>b?1:a<b?2:0):3)*4+g,v<p), top=down?p:LIGHTS-1-p; r=1; while(r<top&&bit(T.more,(r>6?5:r-1)*8+far+(g?64:0),Math.abs(v-p)>r)) r++; v=down?p-r:p+r; }
    } else { let k=1; for(let b=3;b>=0;b--) k=k<<1|bit(T.first,(m<<4)+k,v>>b&1); v=k&15; }
    L[i]=v; if(m!==SHIRT) continue;
    const pw=sw?P[i-1]:su?P[i-w]:0, pu=su?P[i-w]:pw, pd=sd?P[i-w-1]:pw, guess=pd===pw?pu:pw; let q=P[i];                // the weave: which patterns have their second colour here
    if(!bit(T.weave,(sw?1:0)|(su?2:0)|(pw===pu?4:0)|(pw===pd?8:0)|(pu===pd?16:0)|(sw&&at(x-2,y)===m&&P[i-2]===pw?32:0),q!==guess)) q=guess;
    else { let l=0; for(let b=0;b<5;b++){ const z=guess>>b&1; l|=(bit(T.knit,b*16+((pw>>b&1)===z?1:0)+((pu>>b&1)===z?2:0)+((pd>>b&1)===z?4:0)+(l!==(guess&((1<<b)-1))?8:0),(q>>b&1)!==z)?1-z:z)<<b; } q=l; }
    P[i]=q;
    const nw=sw?N[i-1]:0, nu=su?N[i-w]:0, back=nw&&nu&&nw<241&&nu<241, from=back?(nw-1)-(nw-1)%20+(nu-1)%20+1:nw||nu, k0=(back?1:nw?2:nu?3:0)+(nw===nu?4:0); let n=N[i];         // the place in the number, or in the crest
    if(!bit(T.num,k0,n!==from)) n=from;
    else { const l=[nw,nw+1,nw+2,nu,nu+20,0,nw+20], hit=l.findIndex((v,k)=>!bit(T.num,16+k+(nw?8:0)+(nu?16:0),n!==v)); if(hit>=0) n=l[hit]; else { let k=1; for(let b=7;b>=0;b--) k=k<<1|bit(T.digit,k,n>>b&1); n=k&255; } }
    N[i]=n;
  }
}
const chances=f=>Object.fromEntries(Object.entries(PARTS).map(([k,n])=>[k,f(n)]));
