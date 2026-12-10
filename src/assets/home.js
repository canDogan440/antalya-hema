

(function(){
  var h=document.documentElement,img=document.querySelector('.plate>img'),proof=document.querySelector('.proof'),shade=document.querySelector('.plate .shade'),on=0,fx=[];
  if(!proof||!img)return;
  function end(){fx.forEach(function(a){a.cancel()});fx=[];h.classList.remove('proofing','proof-go');h.classList.add('proof-pulled')}
  proof.addEventListener('animationend',function(e){if(e.target===proof&&e.animationName==='out')end()});
  if(!h.classList.contains('proofing'))return;
  function op(el,pe){return +getComputedStyle(el,pe).opacity}
  function fade(){
    if(fx.length||!h.classList.contains('proofing'))return;
    if(!proof.animate)return end();
    var t={duration:180,fill:'forwards'};
    fx.push(proof.animate({opacity:[op(proof),0]},t),shade.animate({opacity:[op(shade),1]},t));
    try{fx.push(img.parentNode.animate({opacity:[op(img.parentNode,'::after'),1]},{duration:180,fill:'forwards',pseudoElement:'::after'}))}catch(e){}
    fx[0].onfinish=end;
  }
  function skip(){fade()}
  ['wheel','touchstart','pointerdown','keydown','scroll'].forEach(function(t){addEventListener(t,skip,{passive:true,once:true})});
  document.addEventListener('visibilitychange',function(){if(document.hidden&&h.classList.contains('proofing'))end()});
  function go(){if(on||!h.classList.contains('proofing'))return;on=1;if(img.getBoundingClientRect().bottom<=0)return end();h.classList.add('proof-go');try{sessionStorage.setItem('proofDone','1')}catch(e){}}
  function fail(){if(!on){on=1;fade()}}
  setTimeout(fail,700);
  (img.decode?img.decode():Promise.resolve()).then(go,fail);
})();
(function(){
  var s=document.getElementById('illum'),c=document.querySelector('.illum-cap');
  if(!s||!c)return;
  var els=[s,c];
  function play(){els.forEach(function(e){e.classList.remove('il-pre');e.classList.add('il-go')})}
  function arm(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
    var r=s.getBoundingClientRect();
    if(r.top<innerHeight&&r.bottom>0)return;
    els.forEach(function(e){e.classList.add('il-pre')});
    var io=new IntersectionObserver(function(en){
      if(!en[0].isIntersecting)return;
      io.disconnect();play();
    },{threshold:0,rootMargin:'0px 0px -25% 0px'});
    io.observe(s);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arm);else arm();
})();


(()=>{
  const f=document.getElementById('segno');
  if(!f)return;
  const em=f.querySelector('.segno-em');
  const btns=[...f.querySelectorAll('.segno-b')];
  const sts=[...f.querySelectorAll('.st')];
  const marks=[...f.querySelectorAll('[data-g]')];
  const twin={f1:'f2',f2:'f1',s1:'s2',s2:'s1',m1:'m2',m2:'m1'};
  const SW=new Set(['f1','f2','s1','s2','m1','m2','p']);
  let picked='';
  const show=k=>{
    sts.forEach(s=>s.classList.toggle('cur',s.dataset.k===k));
    if(k)f.dataset.sel=SW.has(k)?'sw':'rd';else delete f.dataset.sel;
    marks.forEach(m=>{
      m.classList.toggle('is-sel',m.dataset.g===k);
      m.classList.toggle('is-twin',twin[k]===m.dataset.g);
    });
  };
  const say=f.querySelector('.segno-say');
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const flourish=k=>marks.forEach(m=>{
    if(m.dataset.g!==k)return;
    m.classList.remove('fx');
    void m.getBoundingClientRect();
    m.classList.add('fx');
  });
  marks.forEach(m=>m.addEventListener('animationend',e=>{if(!e.target.closest('.on'))m.classList.remove('fx')}));
  const pick=k=>{
    picked=k;
    btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===k)));
    show(k);
    const st=sts.find(s=>s.dataset.k===k);
    const parts=k&&st?[st.querySelector('h3'),st.querySelector('.gl')].map(x=>{const c=document.createElement('span');if(x.lang)c.lang=x.lang;c.append(...[...x.childNodes].map(n=>n.cloneNode(true)));return c}):[];
    say.replaceChildren(...parts);parts[1]?.before(': ');
    if(k&&motion.matches)flourish(k);
  };
  const rove=b=>btns.forEach(x=>{x.tabIndex=x===b?0:-1});
  btns.forEach((b,i)=>{
    b.addEventListener('click',e=>{
      rove(b);
      const again=picked===b.dataset.k;
      pick(again?'':b.dataset.k);
    });
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(b.dataset.k)});
    b.addEventListener('keydown',e=>{
      const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
      let j=-1;
      if(step)j=(i+step+btns.length)%btns.length;
      if(e.key==='Home')j=0;
      if(e.key==='End')j=btns.length-1;
      if(e.key==='Escape'){e.preventDefault();pick('');return}
      if(j<0)return;
      e.preventDefault();
      rove(btns[j]);
      btns[j].focus();
      pick(btns[j].dataset.k);
    });
  });
  f.querySelectorAll('.swg').forEach(g=>{
    const b=btns.find(x=>x.dataset.k===g.dataset.g);
    g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(b.dataset.k)});
    g.addEventListener('click',()=>{rove(b);pick(picked===b.dataset.k?'':b.dataset.k)});
  });
  em.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')show(picked)});
  if(!motion.matches||!matchMedia('(min-width:861px)').matches||!('IntersectionObserver' in window))return;
  const r=em.getBoundingClientRect();
  if(r.top<innerHeight&&r.bottom>0)return;
  f.classList.add('armed');
  const io=new IntersectionObserver(es=>{
    if(!es.some(e=>e.isIntersecting))return;
    io.disconnect();
    f.classList.add('on');
    setTimeout(()=>f.classList.remove('armed','on'),1300);
  },{rootMargin:'0px 0px 30% 0px'});
  io.observe(em);
})();


(()=>{
const R=document.getElementById('meyer-kare');if(!R||!R.animate)return;
const card=R.closest('.credit'),svg=R.querySelector('svg'),img=R.querySelector('img');
const cuts=[...svg.querySelectorAll('.cut')],bls=[...svg.querySelectorAll('.bl')],fls=[...svg.querySelectorAll('.fl')],mks=[...svg.querySelectorAll('.mk')];
const pen=[...svg.querySelectorAll('.fr,.bar')],gd=svg.querySelector('.gd'),gs=svg.querySelector('.gs'),gh=svg.querySelector('.gh'),trail=svg.querySelector('.trail');
const lis=[...card.querySelectorAll('.drill li')],btn=card.querySelector('.act .btn'),rule=card.querySelector('.rule'),tip=card.querySelector('.act .turn'),again=card.querySelector('.rule .again'),live=card.querySelector('.act .vh');
const act=card.querySelector('.act'),cell=rule.parentElement,wide=matchMedia('(min-width:1100px)');
const place=()=>{act.style.minHeight='';card.classList.toggle('rb',!wide.matches);(wide.matches?cell:act).append(rule)};
place();wide.addEventListener('change',place);
const zw='<span lang="de">Zwerch</span>';
const tx=document.documentElement.lang==='en'?{
  names:['Upper left','Lower right','Lower left','Upper right',zw],next:'Next cut: ',again:'Again',
  turn:'Your turn: cut the square yourself.',touch:'Drag your finger from the gold dot along the dashed line, or tap the dot or press the button.',
  m0:'Start at the gold dot and drag the mouse along the dashed line.',m1:'Drag the mouse along the next dashed line.',
  watch:"Watch first: Meyer's sequence is being drawn.",win:"Five cuts done. Meyer's rule: whoever cannot cut can do no useful fencing.",
  done:' done. Next: ',nx:'Next: '
}:{
  names:['Sol üst','Sağ alt','Sol alt','Sağ üst',zw],next:'Sıradaki <span lang="en">cut</span>: ',again:'Yeniden',
  turn:'Sıra sende: kareyi sen kes.',touch:'Altın noktadan başlayıp kesik çizgiyi parmağınla çek, ya da noktaya dokun veya düğmeye bas.',
  m0:'Altın noktadan başlayıp kesik çizgiyi fareyle çek.',m1:'Sıradaki kesik çizgiyi fareyle çek.',
  watch:"Önce izle: Meyer'in sırası çiziliyor.",win:'Beş <span lang="en">cut</span> tamam. Meyer\'in kuralı: <span lang="en">Cut</span> atamayan işe yarar eskrim yapamaz.',
  done:' tamam. Sırada: ',nx:'Sırada: '
};
const names=tx.names;
const ARM=[[45,34,110,108],[199,258,138,181],[49,255,112,176],[200,31,134,108],[186,141,62,141]];
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=matchMedia('(pointer: coarse)').matches;
const EIO='cubic-bezier(.45,.05,.55,.95)',ECUT='cubic-bezier(.7,0,.2,1)',BODY='#ddd0b8',GOLD='#E0C27A',INK='#efe3cc',T=4400;
let step=0,demo=[],running=false,vis=false;
const A=(el,kf,o,list,rate)=>{const a=el.animate(kf,Object.assign({fill:'both'},o));if(rate)a.playbackRate=rate;if(list)list.push(a);return a};
const DRAW=[{strokeDashoffset:1},{strokeDashoffset:0}];
const GLINT=[{strokeDashoffset:.12,opacity:0},{strokeDashoffset:-.05,opacity:1,offset:.15},{strokeDashoffset:-.78,opacity:1,offset:.8},{strokeDashoffset:-1,opacity:0}];
const strike=(i,t,list,rate)=>{
  const [k,u,c,gl]=cuts[i].children,d=i===4?400:340;
  A(k,DRAW,{delay:t,duration:d,easing:ECUT},list,rate);A(u,DRAW,{delay:t,duration:d,easing:ECUT},list,rate);A(c,DRAW,{delay:t,duration:d,easing:ECUT},list,rate);
  A(gl,GLINT,{delay:t+d*.7,duration:250,easing:'ease-in-out'},list,rate);
  A(bls[i],[{transform:'scale(.3)',opacity:1},{transform:'scale(1.25)',opacity:0}],{delay:t+d*.85,duration:400,easing:'cubic-bezier(.2,.6,.3,1)',fill:'none'},list,rate);
};
const live1=s=>{live.textContent='';live.innerHTML=s};
const guide=i=>{
  const a=ARM[i];gd.setAttribute('d','M'+a[0]+' '+a[1]+'L'+a[2]+' '+a[3]);
  gs.setAttribute('cx',a[0]);gs.setAttribute('cy',a[1]);gh.setAttribute('cx',a[0]);gh.setAttribute('cy',a[1]);
  gd.getAnimations().forEach(x=>x.cancel());gs.getAnimations().forEach(x=>x.cancel());
  if(!rm)gs.animate([{opacity:1},{opacity:.35},{opacity:1}],{duration:1200,iterations:2,easing:'ease-in-out',delay:200});
  if(!rm)gd.animate([{opacity:.8},{opacity:.22},{opacity:.8}],{duration:1200,iterations:2,easing:'ease-in-out',delay:200});
};
const setStep=n=>{
  step=n;
  lis.forEach((l,k)=>{l.classList.toggle('did',k<n);l.classList.toggle('now',k===n)});
  cuts.forEach((c,k)=>c.classList.toggle('done',k<n));
  btn.innerHTML=n<5?tx.next+names[n]:tx.again;
  btn.classList.toggle('quiet',n>=5);
  const how=n?tx.m1:tx.m0;
  if(n<5)tip.innerHTML='<b>'+tx.turn+'</b> '+(coarse?tx.touch:how);
  if(n<5)guide(n);
};
const rest=()=>{R.classList.add('turn');card.classList.add('turnon');setStep(0)};
const stopDemo=()=>{demo.forEach(a=>a.cancel());demo=[];running=false};
const toTurn=()=>{stopDemo();rest()};
const build=rate=>{
  const L=[];
  pen.forEach((p,k)=>A(p,DRAW,{delay:[0,140,360,500][k],duration:k<2?520:380,easing:EIO},L,rate));
  const at=[1050,1650,2250,2850,3550];
  cuts.forEach((c,i)=>{
    strike(i,at[i],L,rate);
    A(mks[i],[{opacity:0},{opacity:1}],{delay:at[i],duration:300},L,rate);
    const t=at[i];
    A(lis[i],[{color:BODY},{color:BODY,offset:t/T},{color:GOLD,offset:(t+120)/T},{color:GOLD,offset:(t+560)/T},{color:BODY,offset:(t+700)/T},{color:BODY}],{duration:T,fill:'none'},L,rate);
  });
  const end=A(R,[{opacity:1},{opacity:1}],{delay:T,duration:1},L,rate);
  end.finished.then(()=>{if(demo===L)toTurn()}).catch(()=>{});
  return L;
};
const play=rate=>{
  stopDemo();step=0;
  act.style.minHeight='';card.classList.remove('won','turnon');R.classList.remove('turn');rule.hidden=true;
  lis.forEach(l=>l.classList.remove('did','now'));cuts.forEach(c=>c.classList.remove('done','lit'));
  gd.getAnimations().forEach(x=>x.cancel());
  R.getAnimations().forEach(x=>x.cancel());
  cuts.forEach((c,k)=>{[...c.children,bls[k],fls[k]].forEach(e=>e.getAnimations().forEach(x=>x.cancel()))});
  btn.innerHTML=tx.next+names[0];btn.classList.add('quiet');
  tip.textContent=tx.watch;
  if(rm){rest();return}
  demo=build(rate);running=true;
  const r=R.getBoundingClientRect();vis=r.bottom>0&&r.top<innerHeight;
  if(!vis)demo.forEach(a=>a.pause());
};
const win=()=>{
  act.style.minHeight=wide.matches?act.offsetHeight+'px':'';card.classList.add('won');R.classList.remove('turn');rule.hidden=false;
  if(document.activeElement===btn)again.focus({preventScroll:true});
  live1(tx.win);
  if(rm)return;
  const W=380,SH=a=>'inset 0 0 26px rgba(154,118,49,.28),0 0 '+a;
  cuts.forEach((c,k)=>{
    const [,u,co,gl]=c.children,dl=W+k*60;
    u.animate([{stroke:GOLD,strokeWidth:4.4},{stroke:GOLD,strokeWidth:4.4,offset:.3},{stroke:'#9A7631',strokeWidth:4}],{duration:1400,delay:dl,easing:'ease-out',fill:'backwards'});
    co.animate([{stroke:INK,strokeWidth:2.6},{stroke:INK,strokeWidth:2.6,offset:.3},{stroke:GOLD,strokeWidth:1.7}],{duration:1400,delay:dl,easing:'ease-out',fill:'backwards'});
    gl.animate(GLINT,{duration:480,delay:dl,easing:'ease-in-out'});
    fls[k].animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1)',opacity:.9,offset:.22},{transform:'scale(1.45)',opacity:0}],{duration:1500,delay:dl,easing:'cubic-bezier(.2,.6,.3,1)',fill:'backwards'});
    bls[k].animate([{transform:'scale(.3)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:900,delay:dl,easing:'cubic-bezier(.2,.6,.3,1)',fill:'backwards'});
  });
  R.animate([{boxShadow:SH('40px rgba(255,178,92,.18)')},{boxShadow:SH('72px rgba(255,178,92,.44)'),offset:.3},{boxShadow:SH('52px rgba(255,178,92,.3)')}],{duration:1900,delay:W,easing:'ease-out',fill:'backwards'});
  rule.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:600,delay:420,easing:'ease-out',fill:'backwards'});
};
const accept=i=>{
  if(!rm)strike(i,0,null,1);
  setStep(i+1);
  if(i<4)live1(names[i]+tx.done+names[i+1]);else win();
};
const wrong=()=>{
  live1(tx.nx+names[step]);
  if(!rm)lis[step].animate([{transform:'none'},{transform:'translateX(2px)'},{transform:'translateX(-2px)'},{transform:'none'}],{duration:320,easing:'ease-in-out'});
};
const inZone=(i,x,y,s)=>{
  if(i===4)return y<152+s;
  const left=i===0||i===2,up=i===0||i===3;
  return (left?x<123+s:x>123-s)&&(up?y<143+s:y>143-s);
};
const fade=ms=>{trail.getAnimations().forEach(a=>a.cancel());if(rm){trail.setAttribute('points','');return}trail.animate([{opacity:.85},{opacity:0}],{duration:ms,fill:'forwards'})};
const judge=s=>{
  if(step>=5){fade(180);return}
  if(running)toTurn();
  const a=s[0],b=s[s.length-1],i=step;
  const len=s.reduce((L,p,k)=>k?L+Math.hypot(p[0]-s[k-1][0],p[1]-s[k-1][1]):0,0);
  let ok;
  if(len<8)ok=inZone(i,b[0],b[1],0);
  else{
    const m=ARM[i],th=Math.atan2(m[3]-m[1],m[2]-m[0]),sa=Math.atan2(b[1]-a[1],b[0]-a[0]);
    let d=Math.abs(sa-th)%Math.PI;d=Math.min(d,Math.PI-d);
    ok=len>=40&&d<=(i===4?25:30)*Math.PI/180&&inZone(i,(a[0]+b[0])/2,(a[1]+b[1])/2,20);
  }
  if(ok){fade(180);accept(i)}else{fade(250);wrong()}
};
let pts=null,pid=null,raf=0;
const P=e=>{const r=svg.getBoundingClientRect();return [(e.clientX-r.left)*244/r.width,(e.clientY-r.top)*299/r.height]};
const draw=()=>{raf=0;if(pts)trail.setAttribute('points',pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '))};
svg.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  pts=[P(e)];pid=e.pointerId;
  try{svg.setPointerCapture(e.pointerId)}catch(_){}
  trail.getAnimations().forEach(a=>a.cancel());trail.setAttribute('points','');
});
svg.addEventListener('pointermove',e=>{if(!pts||e.pointerId!==pid)return;pts.push(P(e));if(!raf)raf=requestAnimationFrame(draw)});
svg.addEventListener('pointerup',e=>{
  if(!pts||e.pointerId!==pid)return;
  pts.push(P(e));if(raf){cancelAnimationFrame(raf);raf=0}draw();
  const s=pts;pts=null;judge(s);
});
svg.addEventListener('pointercancel',()=>{pts=null;if(raf){cancelAnimationFrame(raf);raf=0}fade(180)});
btn.addEventListener('click',()=>{if(step>=5){play(1);return}if(running)toTurn();accept(step)});
again.addEventListener('click',()=>{play(1);btn.focus({preventScroll:true})});
lis.forEach((l,k)=>{
  l.addEventListener('pointerenter',()=>cuts[k].classList.add('lit'));
  l.addEventListener('pointerleave',()=>cuts[k].classList.remove('lit'));
});
if(rm){card.classList.add('won');rule.hidden=false;setStep(5);return}
new IntersectionObserver(es=>{vis=es[es.length-1].isIntersecting;if(running)demo.forEach(a=>vis?a.play():a.pause())},{threshold:.4}).observe(R);
demo=build(1);running=true;demo.forEach(a=>a.pause());
})();


(function(){
  var S=document.getElementById('vv');
  if(!S)return;
  S.classList.add('js');
  var RM=matchMedia('(prefers-reduced-motion: reduce)');
  function wait(ms){return RM.matches?0:ms}
  var G=['ochs','pflug','alber','vomtag'];
  var KEY={ochs:'krump',pflug:'schiel',alber:'scheitel',vomtag:'zwerch'};
  var T={
    tr:{
      gd:{
        ochs:['Ochs','Öküz',128,'Kılıç baş hizasında, hilt (kabza) başın yanında, point (uç) rakibin yüzüne.',"Ochs'u Krumphau kırar."],
        pflug:['Pflug','Saban',129,'Hilt bel/kalça hizasında, point rakibin göğsüne ya da yüzüne.',"Pflug'u Schielhau kırar."],
        alber:['Alber','Ahmak',130,'Kollar uzanmış, point yere doğru indirilmiş davetkâr guard.',"Alber'i Scheitelhau kırar."],
        vomtag:['Vom Tag','Çatıdan',131,'Kılıç omuzda ya da başın üstünde, yukarıdan vuruşa hazır.',"Vom Tag'ı Zwerchhau kırar."]
      },
      line:{
        krump:'çapraz adımla ellere/kılıca inen eğri vuruş.',
        zwerch:'kabza başın üstünde, yatay gelen vuruş.',
        schiel:'kılıcın kısa ağzıyla atılan vuruş.',
        scheitel:'tepeden dikey vuruş.'
      },
      ok:'Doğru. ',
      zorn:"Zornhau ise yukarıdan gelen tüm vuruşları point'le (uçla) kırar. ",
      zwOchs:"Zwerchhau da Ochs'a, yani üst opening'e (açıklığa) vurulur. ",
      zwPflug:"Zettel: “Pflug'a zwerch”, ama Versetzen'de <strong>Pflug'u Schielhau kırar.</strong> ",
      tag:'“Zwerch, Vom Tag\'dan geleni alır.”',
      sr:function(d){return d[0]+' · '+d[1]},
      next:'Sıradaki guard →',
      last:'Dört Versetzen →',
      again:'Baştan',
      ask:"Hangi vuruş bu duruşu kırar?",
      sum:'Dört '+de('Versetzen')+' = dört&nbsp;cut.',
      pages:'128–131',
      key:"Krumphau Ochs'u, Zwerchhau Vom Tag'ı, Schielhau Pflug'u, Scheitelhau Alber'i kırar.",
      zettel:'“Dört '+de('Versetzen')+' vardır, guard\'ları da ağır yaralar.”'
    },
    en:{
      gd:{
        ochs:['Ochs','Ox','p. 128',"Sword at head height, hilt beside the head, point at the opponent's face.",de('Ochs')+' is broken by the '+de('Krumphau')+'.'],
        pflug:['Pflug','Plough','p. 129',"Hilt at waist or hip height, point at the opponent's chest or face.",de('Pflug')+' is broken by the '+de('Schielhau')+'.'],
        alber:['Alber','Fool','p. 130','An inviting guard: arms extended, point lowered towards the ground.',de('Alber')+' is broken by the '+de('Scheitelhau')+'.'],
        vomtag:['Vom Tag','From the Roof','p. 131','Sword on the shoulder or above the head, ready to strike from above.',de('Vom Tag')+' is broken by the '+de('Zwerchhau')+'.']
      },
      line:{
        krump:'a crooked strike that comes down on the hands or the sword with a crossing step.',
        zwerch:'a horizontal strike with the hilt above the head.',
        schiel:'a strike thrown with the short edge of the sword.',
        scheitel:'a vertical strike from above.'
      },
      ok:'Correct. ',
      zorn:'The '+de('Zornhau')+', on the other hand, breaks every strike from above with the point. ',
      zwOchs:'The '+de('Zwerchhau')+' also strikes at '+de('Ochs')+', that is, at the upper opening. ',
      zwPflug:'The '+de('Zettel')+' says “'+de('Zwerch')+' to the '+de('Pflug')+'”, but in the '+de('Versetzen')+' <strong>'+de('Pflug')+' is broken by the '+de('Schielhau')+'.</strong> ',
      tag:'“The '+de('Zwerch')+' takes away what comes from '+de('Vom Tag')+'.”',
      sr:function(d){return de(d[0])+' · '+d[1]},
      next:'Next guard →',
      last:'The four '+de('Versetzen')+' →',
      again:'Start again',
      ask:'Which strike breaks this guard?',
      sum:'Four '+de('Versetzen')+' = four&nbsp;cuts.',
      pages:'pp. 128–131',
      key:'The '+de('Krumphau')+' breaks '+de('Ochs')+', the '+de('Zwerchhau')+' breaks '+de('Vom Tag')+', the '+de('Schielhau')+' breaks '+de('Pflug')+' and the '+de('Scheitelhau')+' breaks '+de('Alber')+'.',
      zettel:'“There are four '+de('Versetzen')+', and they gravely wound the guards too.”'
    }
  }[document.documentElement.lang==='en'?'en':'tr'];
  var GD=T.gd;
  var NAME={zorn:'Zornhau',krump:'Krumphau',zwerch:'Zwerchhau',schiel:'Schielhau',scheitel:'Scheitelhau'};
  var LINE=T.line;
  var frame=S.querySelector('.vv-frame'),stage=S.querySelector('.vv-stage'),imgs=stage.querySelectorAll('img'),arcs=S.querySelectorAll('.vv-arc');
  var guard=S.querySelector('.vv-guard'),out=S.querySelector('.vv-out'),pg=S.querySelector('.vv-pg');
  var cuts=S.querySelector('.vv-cuts'),btns=[].slice.call(cuts.querySelectorAll('button'));
  var fin=S.querySelector('.vv-fin'),rp=S.querySelector('.vv-round'),key=S.querySelector('.vv-key'),h3=S.querySelector('#vv-t'),marks=S.querySelectorAll('.vv-prog li'),next=S.querySelector('.vv-next');
  var r=0,picked=false,finale=false;
  function de(s){return '<span lang="de">'+s+'</span>'}
  function guardHtml(g){var d=GD[g];return '<b lang="de">'+d[0]+'</b> <i>· '+d[1]+'</i><span>'+d[3]+'</span>'}
  function rove(i){btns.forEach(function(b,j){b.tabIndex=j===i?0:-1});return btns[i]}
  cuts.addEventListener('keydown',function(e){
    var i=btns.indexOf(document.activeElement),n=btns.length,k=e.key,t=-1;
    if(i<0)return;
    if(k==='ArrowRight'||k==='ArrowDown')t=(i+1)%n;
    else if(k==='ArrowLeft'||k==='ArrowUp')t=(i+n-1)%n;
    else if(k==='Home')t=0;
    else if(k==='End')t=n-1;
    if(t<0)return;
    e.preventDefault();
    rove(t).focus();
  });
  function say(g,c){
    var k=KEY[g],pair='<strong>'+GD[g][4]+'</strong> ',tail=de(NAME[k])+': '+LINE[k],html;
    if(c===k)html=T.ok+pair+tail;
    else if(c==='zorn')html=pair+T.zorn+tail;
    else if(c==='zwerch'&&g==='ochs')html=pair+T.zwOchs+tail;
    else if(c==='zwerch'&&g==='pflug')html=T.zwPflug+tail;
    else html=pair+tail;
    if(g==='vomtag')html+='<span class="vv-zettel">'+T.tag+'</span>';
    return html;
  }
  btns.forEach(function(b,i){
    b.addEventListener('click',function(){
      if(picked||finale)return;
      picked=true;
      var g=G[r],c=b.dataset.cut,k=KEY[g],ok=c===k,arc=arcs[r];
      rove(i);
      cuts.setAttribute('data-done','');
      btns.forEach(function(x){
        x.setAttribute('aria-disabled','true');
        x.setAttribute('aria-pressed',x===b?'true':'false');
        x.classList.toggle('ring',x.dataset.cut===k);
        x.classList.toggle('miss',x===b&&!ok);
      });
      arc.classList.toggle('ink',!ok);
      arc.classList.add('on');
      if(ok){stage.classList.remove('flash');frame.classList.remove('hit');void stage.offsetWidth;stage.classList.add('flash');frame.classList.add('hit')}
      out.innerHTML=say(g,c);
      marks[r].classList.add('done');
      next.innerHTML=r===3?T.last:T.next;
      next.classList.add('show');
      next.focus({preventScroll:true});
      var box=out.getBoundingClientRect(),how={block:'nearest',behavior:RM.matches?'instant':'smooth'};
      if(box.top<0)out.scrollIntoView(how);
      else if(next.getBoundingClientRect().bottom>innerHeight)next.scrollIntoView(how);
    });
  });
  function show(n,html,page){
    var a=arcs[r];
    a.classList.remove('on');
    setTimeout(function(){a.classList.remove('ink','faint')},wait(250));
    guard.classList.add('out');out.classList.add('out');
    setTimeout(function(){
      [].forEach.call(imgs,function(im,j){im.classList.toggle('on',j===n);im.setAttribute('aria-hidden',j===n?'false':'true')});
    },wait(120));
    setTimeout(function(){
      guard.innerHTML=html;pg.textContent=page;out.innerHTML='<span class="vv-sr">'+T.sr(GD[G[n]])+'</span>';
      guard.classList.remove('out');out.classList.remove('out');
    },wait(300));
    r=n;
  }
  function round(n){
    show(n,guardHtml(G[n]),GD[G[n]][2]);
    picked=false;finale=false;
    cuts.removeAttribute('data-done');
    btns.forEach(function(b){b.removeAttribute('aria-disabled');b.setAttribute('aria-pressed','false');b.classList.remove('ring','miss')});
    [].forEach.call(marks,function(m,j){if(n===0)m.classList.remove('done');m.classList.toggle('cur',j===n)});
    rp.classList.remove('off');fin.classList.add('off');key.innerHTML='';stage.classList.remove('fin');
    setTimeout(function(){h3.textContent=T.ask},wait(300));
    next.classList.remove('show');
    rove(0).focus({preventScroll:true});
  }
  function end(){
    finale=true;
    var a=arcs[r];a.classList.add('ink','faint');
    guard.classList.add('out');out.classList.add('out');
    setTimeout(function(){
      h3.innerHTML=T.sum;pg.textContent=T.pages;stage.classList.add('fin');
      guard.innerHTML='<span>'+T.key+'</span>';
      key.innerHTML='<span class="vv-sr">'+T.key+' </span><span class="vv-zettel">'+T.zettel+'</span>';
      rp.classList.add('off');fin.classList.remove('off');
      guard.classList.remove('out');out.classList.remove('out');
      [].forEach.call(marks,function(m){m.classList.remove('cur')});
    },wait(300));
    next.textContent=T.again;
    next.focus({preventScroll:true});
  }
  next.addEventListener('click',function(){
    if(finale)round(0);
    else if(r===3)end();
    else round(r+1);
  });
  function load(){[].forEach.call(S.querySelectorAll('[data-src]'),function(im){im.src=im.dataset.src;im.removeAttribute('data-src')})}
  if(!('IntersectionObserver' in window)){load();S.classList.add('in','settled');return}
  var lo=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){load();lo.disconnect()}},{rootMargin:'800px 0px'});
  lo.observe(S);
  var io=new IntersectionObserver(function(es){
    if(!es.some(function(e){return e.isIntersecting}))return;
    S.classList.add('in');io.disconnect();
    setTimeout(function(){S.classList.add('settled')},1000);
  },{threshold:.3});
  io.observe(S);
})();
