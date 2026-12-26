/* Somebody who plays the penalties with the wheel and the button. Put it in the page with p.evaluate(require('./penal')) and call penBot() before every step. */
module.exports=()=>{ let b=null;
  window.penBot=()=>{ const P=pens; if(!P||M.phase!=='pens'||P.phase==='ready'||P.done){ if(b){ b=null; touch.jx=touch.jy=0; touch.A=false; } return; }
    const mine=penUserKicks(), k=P.phase==='anim'?P.anim-PEN.run:-9, side=Math.random()<.5?-1:1;
    if(!b) b=mine?{x:side*rnd(.5,.85),y:rnd(-.6,.6),hold:rnd(.15,.9),wait:rnd(5,40)}:{x:(P.plan.tells&&Math.abs(P.plan.x)>26&&Math.random()<.8?Math.sign(P.plan.x):side)*rnd(.5,.85),y:rnd(-.5,.5),at:rnd(-.12,.1)};
const paces=!mine&&walk, soon=paces&&k<-.25;          // your goalkeeper: a few steps near the middle, and when the kick comes the wheel and the button
    touch.jx=soon?Math.sin(clock*5)*.5:b.x; touch.jy=soon?0:b.y; touch.A=mine?(P.phase==='aim'?--b.wait<0:k<0&&P.load<b.hold):paces?k>=b.at:k>-.62&&k<b.at; };
};
