// Interface feedback is separate from experiment time. No easing is applied to a beat or to a slider's value.
function initMotion(){
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)')||{matches:false};
 const ease='cubic-bezier(.16,1,.3,1)',snap='cubic-bezier(.24,.92,.31,1.34)',soft='cubic-bezier(.22,.75,.28,1)';
 const active=new Set(), slots=new WeakMap();
 let light=false,scrollFrame=0,tintTimer,manual=load('quiet',false);
 function stopScroll(){cancelAnimationFrame(scrollFrame);scrollFrame=0}
 function refresh(){
   light=!!(manual||media.matches);root.dataset.motion=light?'quiet':'full';
   const switcher=$('#motion');switcher.setAttribute('aria-pressed',String(light));switcher.disabled=media.matches;
   switcher.lastChild.nodeValue=media.matches?'跟随系统 · 减少动效':'减少动效';
   if(light){for(const a of active)a.cancel();stopScroll();root.classList.remove('tinting')}
 }
 refresh();media.addEventListener?.('change',refresh);
 $('#motion').onclick=()=>{manual=!manual;const ok=save('quiet',manual);refresh();notify((light?'已减少动效':'已恢复动效')+(ok?'':' · 本次有效'))};
 function run(el,frames,duration=240,easing=ease,delay=0,channel='transform'){
   if(!el?.animate||!el.isConnected||document.hidden||light)return;
   let map=slots.get(el);if(!map){map=new Map();slots.set(el,map)}
   map.get(channel)?.cancel();const anim=el.animate(frames,{duration:duration*UI_TIME,easing,delay:delay*UI_TIME,fill:'backwards'});
   map.set(channel,anim);active.add(anim);const done=()=>{active.delete(anim);if(map.get(channel)===anim)map.delete(channel)};
   anim.oncancel=anim.onfinish=done;return anim;
 }
 function pulse(el,lo=.94,hi=1.045,ms=310){
   run(el,[{transform:`scale(${lo})`,easing:'cubic-bezier(.2,.65,.24,1)'},{transform:`scale(${hi})`,offset:.44,easing:'cubic-bezier(.42,0,.16,1)'},{transform:'scale(.992)',offset:.79,easing:soft},{transform:'scale(1)'}],ms,'linear');
 }
 function turn(el){run(el,[{transform:'rotate(-84deg) scale(.65)',opacity:.5},{transform:'rotate(0deg) scale(1)',opacity:1}],410,snap)}
 function theme(){if(light)return;clearTimeout(tintTimer);root.classList.add('tinting');void root.offsetWidth;tintTimer=setTimeout(()=>{root.classList.remove('tinting');$('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--background').trim()},360*UI_TIME)}
 function trace(direction,first=false){
   const ink=$('#drawing .rail-ink');if(light||!ink)return;
   const dur=first?740:525;
   run(ink,[{transform:`rotate(${direction*-10}deg) scale(.93)`,opacity:.76},{transform:'rotate(0) scale(1)',opacity:1}],dur*.86,'cubic-bezier(.18,.82,.27,1.14)');
   const lines=Array.from(ink.querySelectorAll('polyline'));
   const snow=lines[0]?.dataset.part==='base';
   const count=ink.querySelectorAll('[data-part=tip]').length;
   // Keep the full silhouette visible while tracing over it in the actual drawing order.
   for(const [i,line] of lines.entries()){
     if(line.dataset.part==='tip'||line.dataset.part==='link'){
       const j=line.dataset.part==='tip'?i-2-2*count:Math.floor((i-2)/2);
       run(line,[{opacity:0},{opacity:1}],165,soft,Math.round((.15+Math.max(0,j)*.53/count)*dur),'reveal');continue;
     }
     const length=line.getTotalLength?.();if(!(length>0))continue;
     const ghost=line.cloneNode(false);ghost.removeAttribute('data-part');ghost.setAttribute('stroke','var(--rail-base)');ghost.setAttribute('opacity','.15');
     ink.prepend(ghost);const delay=snow?0:Math.round(dur*.022*i);
     const a=run(line,[{strokeDasharray:`${length}px ${length}px`,strokeDashoffset:`${length}px`},{strokeDasharray:`${length}px ${length}px`,strokeDashoffset:'0px'}],dur*(snow&&i===1?.47:.9),'cubic-bezier(.32,.05,.18,1)',delay,'reveal');
     if(a)a.finished.then(()=>ghost.remove(),()=>ghost.remove());else ghost.remove();
   }
   if(!first)run($('.caption a'),[{transform:`translateX(${direction*9}px)`,opacity:.5},{transform:'none',opacity:1}],250);
 }
 function toast(el){run(el,[{opacity:0,transform:'translate(-50%,9px) scale(.93)',easing:snap},{opacity:1,transform:'translate(-50%,0) scale(1)',offset:.14},{opacity:1,transform:'translate(-50%,0)',offset:.9,easing:'ease-in'},{opacity:0,transform:'translate(-50%,4px)'}],2190,'linear')}
 function saved(btn,on){pulse(btn?.querySelector('svg'),.64,on?1.26:1.1,390);pulse($('#fav span'),.77,1.14);if(on)run(btn,[{boxShadow:'0 0 0 0px var(--flare)'},{boxShadow:'0 0 0 8px transparent'}],390,soft,0,'ring')}
 function positions(){if(light)return;const old=new Map();for(const a of all('.entry>a'))old.set(a.hash,a.getBoundingClientRect());const tab=$('.bar>button[aria-pressed=true]');old.tab=tab?.getBoundingClientRect().left;return old}
 function arrange(old){if(!old||light)return;
   const tab=$('.bar>button[aria-pressed=true]');if(tab&&Number.isFinite(old.tab)){
     tab.style.setProperty('--from-tab',`${old.tab-tab.getBoundingClientRect().left}px`);tab.classList.remove('tab-arrive');void tab.offsetWidth;tab.classList.add('tab-arrive');
   }
   const changes=all('.entry>a').map(a=>[a,old.get(a.hash),a.getBoundingClientRect()]);
   for(const [a,from,to] of changes){if(to.top>innerHeight+60||to.bottom<0)continue;
     if(!from){run(a.parentElement,[{transform:'translateY(9px) scale(.98)',opacity:.3},{transform:'none',opacity:1}],260);continue}
     const dx=from.left-to.left,dy=from.top-to.top;
     if(Math.abs(dx)+Math.abs(dy)+Math.abs(from.height-to.height)<1)continue;
     if(Math.abs(dx)>30||Math.abs(dy)>100||Math.abs(from.width-to.width)>40){
       run(a.parentElement,[{transform:`translateY(${Math.sign(dy)*12}px)`,opacity:.15},{transform:'none',opacity:1}],270,ease,Math.min(80,changes.findIndex(x=>x[0]===a)*18));
     }else run(a.parentElement,[{transform:`translate(${dx}px,${dy}px)`,opacity:.5},{transform:'none',opacity:1}],310,soft);
   }
   run($('#cards .blank'),[{opacity:.28,transform:'translateY(8px)'},{opacity:1,transform:'none'}],240);
 }
 function page(dir){
   const x=dir>0?14:-14;const header=$('.lesson main h1')||$('.introcopy');
   run(header,[{opacity:.18,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],300);
   for(const el of all('.stage,.params,article>p:first-child,.crumb')){
     run(el,[{opacity:.36,transform:`translateY(${el.matches('.params')?10:6}px)`},{opacity:1,transform:'none'}],300,ease,el.matches('.params')?46:12);
   }
 }
 function locate(el,delay){run(el,[{color:'var(--accent-text)'},{color:'var(--accent-text)',offset:.38},{color:'var(--text-primary)'}],1120,soft,delay,'locate')}
 function scaleArt(el,from){if(light)return;slots.get(el)?.get('transform')?.cancel();const to=el.getBoundingClientRect();if(!to.width||!from.width)return;
   const dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2;
   run(el,[{transform:`translate(${dx}px,${dy}px) scale(${from.width/to.width})`},{transform:'none'}],295,'cubic-bezier(.23,.76,.24,1)');
 }
 function scrollToY(target){stopScroll();const start=scrollY,delta=Math.min(Math.max(0,document.documentElement.scrollHeight-innerHeight),Math.max(0,target))-start;
   if(light||Math.abs(delta)<32||Math.abs(delta)>innerHeight*3.5){window.scrollTo(0,start+delta);return}
   const t0=performance.now(),duration=UI_TIME*Math.min(430,220+Math.abs(delta)*.13);
   function animate(t){const f=Math.max(0,Math.min(1,(t-t0)/duration));window.scrollTo(0,start+delta*(1-(1-f)**3));scrollFrame=f<1?requestAnimationFrame(animate):0}
   scrollFrame=requestAnimationFrame(animate);
 }
 for(const type of ['touchstart','pointerdown','wheel','keydown'])window.addEventListener(type,stopScroll,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopScroll();for(const a of active)a.cancel()}});
 function tune(t){if(!t||light)return;const row=t.closest('.rangeRow');pulse(row?.querySelector('.dial'),.963,1.04,280);
   const board=$('#board');if(!board)return;
   if(board.querySelector('[data-part=link]')){
     const key=t===document.querySelector('#controls input[type=range]')?'tip':'link';
     for(const line of board.querySelectorAll(`[data-part=${key}]`)){
       const w=Number(line.getAttribute('stroke-width'));run(line,[{strokeWidth:w},{strokeWidth:w*1.4,offset:.27},{strokeWidth:w}],375,soft,0,'weight');
     }
   }
 }
 document.addEventListener('change',e=>{if(e.target.matches('#controls [type=range]'))tune(e.target)});
 document.addEventListener('focusout',e=>{if(e.target.matches('#controls .number'))tune(e.target.closest('.rangeRow').querySelector('[type=range]'))});
 document.addEventListener('click',e=>{
   if(light)return;const b=e.target.closest('button,.cta');if(!b||b.matches('.bookmark,#theme,.expand,.close'))return;
   if(b.matches('.dial button')){pulse(b.querySelector('svg'),.75,1.15,240);tune(b.closest('.rangeRow').querySelector('[type=range]'));return}
   if(b.matches('.reset')){turn(b.querySelector('svg'));for(const el of all('.dial'))pulse(el,.95,1.025);tune($('#controls .rangeRow input'));return}
   if(b.matches('.options button,.transport button')){
     pulse(b,.946,1.035,300);
     if(!b.matches('#play'))run($('#status'),[{opacity:.45},{opacity:1}],230,soft,0,'value');
     if(b.matches('.options button'))run($('#board'),[{opacity:.64},{opacity:1}],240,soft,0,'value');
   }else if(b.matches('.bar>button'))pulse(b.querySelector('span'),.87,1.12);
   else pulse(b.querySelector('.ic')||b,.85,1.08,280);
 });
 return {theme,trace,toast,saved,positions,arrange,page,locate,turn,scaleArt,stopScroll,scrollToY};
}
