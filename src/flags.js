/* ---------- 1c. FLAGS ----------
   What a flag is drawn with, in a space of 30 by 20. The colours go without their #
     h, v   stripes, lying down or standing up      r  x y wide high colour: a rectangle      o  x y radius colour: a disc      s  the same: a star
     p      colour x y x y…: a shape                l  colour thick x y x y…: a line          d  x y how many across and down, how far apart, radius colour: rows of dots
     k      three bars, from one place to another   u  the union jack in the corner */
const FLAG={
  h:(...c)=>c.map((k,i)=>FLAG.r(0,20*i/c.length,30,20-20*i/c.length,k)).join(''), v:(...c)=>c.map((k,i)=>FLAG.r(30*i/c.length,0,30-30*i/c.length,20,k)).join(''),          // each goes over the one before, so that no line is seen between them
  r:(x,y,w,h,c)=>`<path fill="#${c}" d="M${+(+x).toFixed(2)} ${+(+y).toFixed(2)}h${+(+w).toFixed(2)}v${+(+h).toFixed(2)}h${-(+w).toFixed(2)}z"/>`, o:(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#${c}"/>`,
  s:(x,y,r,c)=>FLAG.p(c,...Array.from({length:10},(_,i)=>{ const a=i*Math.PI/5, q=i%2?r*0.4:+r; return `${(+x+q*Math.sin(a)).toFixed(1)} ${(y-q*Math.cos(a)).toFixed(1)}`; })),
  p:(c,...l)=>`<path fill="#${c}" d="M${l.join(' ')}z"/>`, l:(c,w,...l)=>`<path fill="none" stroke="#${c}" stroke-width="${w}" d="M${l.join(' ')}"/>`,
  d:(x,y,n,m,a,b,r,c)=>Array.from({length:n*m},(_,i)=>FLAG.o((+x+i%n*a).toFixed(1),(+y+Math.floor(i/n)*b).toFixed(1),r,c)).join(''), k:(c,...l)=>`<path fill="none" stroke="#${c}" stroke-width="4.4" stroke-dasharray="1 .95" d="M${l.join(' ')}"/>`,
  u:()=>flagOf({flag:'r 0 0 15 10 012169;l fff 2 1 .7 14 9.3;l fff 2 1 9.3 14 .7;l c8102e .8 .5 .3 14.5 9.7;l c8102e .8 .5 9.7 14.5 .3;r 5.9 0 3.2 10 fff;r 0 3.4 15 3.2 fff;r 6.6 0 1.8 10 c8102e;r 0 4.1 15 1.8 c8102e'})
};
const flagOf=t=>t.flag.split(';').map(s=>{ const [k,...a]=s.split(' '); return FLAG[k](...a); }).join('');
