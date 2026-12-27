/* Somebody who plays the penalties with the wheel and the button. Put it in the page with p.evaluate(require('./penal')) and call penBot() before every step.
   And thumbTo(x,y): the wheel so that he runs that way on the pitch, wherever he is: from the camera the pitch is seen at an angle near the goals. */
module.exports=()=>{ let b=null;
  window.thumbTo=(x,y)=>{ const t=bearing(M.control), v=x/Math.cos(t), u=v*Math.sin(t)-y, l=Math.hypot(u,v)||1, d=Math.min(1,Math.hypot(x,y)); touch.jx=u/l*d; touch.jy=v/l*d; };
  window.penBot=()=>{ const P=pens; if(!P||M.phase!=='pens'||P.phase==='ready'||P.done){ if(b){ b=null; touch.jx=touch.jy=0; touch.A=false; } return; }
    const mine=penUserKicks(), k=P.phase==='anim'?P.anim-PEN.run:-9, side=Math.random()<.5?-1:1;
    if(!b) b=mine?{x:side*rnd(.5,.85),y:rnd(-.6,.6),hold:rnd(.15,.9),wait:rnd(5,40)}:{x:(P.plan.tells&&Math.abs(P.plan.x)>26&&Math.random()<.8?Math.sign(P.plan.x):side)*rnd(.5,.85),y:rnd(-.5,.5),at:rnd(-.12,.1)};
    const soon=!mine&&k<-.25;          // your goalkeeper: a few steps near the middle, and when the kick comes the wheel and the button
    touch.jx=soon?Math.sin(clock*5)*.5:b.x; touch.jy=soon?0:b.y; touch.A=mine?(P.phase==='aim'?--b.wait<0:k<0&&P.load<b.hold):k>=b.at; };
};
