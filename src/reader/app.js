const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const paths={search:'M20.5 20.5 16 16 M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0',menu:'M3 5h18M3 12h18M3 19h18', moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',right:'M4 12h16m-6-6 6 6-6 6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',bookmark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 11v5M12 7.5v.1',x:'M6 6l12 12M6 18 18 6',link:'M5 19 19 5M7 5h12v12',down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',up:'M6 15l6-6 6 6',zoom:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'};
const icon=n=>`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
paths.motion='M2 7h8M5 12h4M2 17h8M22 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0';
all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const root=document.documentElement, main=$('#page');
function load(k,d){try{return JSON.parse(localStorage.getItem('tl.paper.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('tl.paper.'+k,JSON.stringify(v));return true}catch{return false}}
let timer;
function notify(text){clearTimeout(timer);const n=$('#notice');n.textContent=text;motion.toast(n);timer=setTimeout(()=>n.textContent='',2200*(root.dataset.motion==='quiet'?1:UI_TIME))}
function theme(d){root.dataset.theme=d?'dark':'light';const t=$('#theme');t.innerHTML=icon(d?'sun':'moon');t.title=d?'切换浅色模式':'切换深色模式';t.setAttribute('aria-label',t.title);$('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--background').trim()}
const motion=initMotion();
theme(load('dark',false));$('#theme').onclick=()=>{motion.theme();theme(root.dataset.theme!=='dark');save('dark',root.dataset.theme==='dark');motion.turn($('#theme .ic'))};
const rowNum=i=>i===6?'附录':'0'+(i+1), url=i=>i<0?'#home':'#'+chapters[i][0];
const stars=new Set([0,1,2,3,4,5].filter(i=>load('saved'+i,false)));
let lastPage=load('last',-1), view=load('list',false), fav=false, current=-1, halt=()=>{}, sample=0;
if(!Number.isInteger(lastPage)||lastPage<0||lastPage>5)lastPage=-1;
const mark=i=>`<button class="bookmark ico" data-save="${i}" aria-pressed="${stars.has(i)}" aria-label="${stars.has(i)?'取消收藏':'收藏'}${chapters[i][3]}" title="${stars.has(i)?'取消收藏':'收藏本章'}">${icon('bookmark')}</button>`;
const rhythmTerm=s=>s.replace(/\bBPM\b/g,'<span class="term">BPM</span>');
const form=snow(8,[22.5,22.5,-22.5,-45,-45,-150,-157.5,-30,15,45,45,22.5,45,45]).petals;
const diagrams=[[[[-4,-.65],[-1.2,-.65],[-1.2,.65],[-4,.65],[-4,-.65]],triangle.concat([triangle[0]]).map(([x,y])=>[x*.48+1.6,y*.48])],[stairs(216).pts],[equal(2,24).pts],[triangle.concat([triangle[0]])],Array.from({length:10},(_,i)=>petal.map(p=>rotate(p,i*36))),form];
function graphic(i,big=false){
 const ps=diagrams[i],pts=ps.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),w=big?470:132,h=big?320:88;
 const scale=Math.min((big?260:108)/(Math.max(...xs)-Math.min(...xs)),(big?260:68)/(Math.max(...ys)-Math.min(...ys)));
 const map=([x,y])=>[(w/2+(x-(Math.max(...xs)+Math.min(...xs))/2)*scale).toFixed(2),(h/2-(y-(Math.max(...ys)+Math.min(...ys))/2)*scale).toFixed(2)];
 let g=`<svg class="plot" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`;
 if(big){g+='<g transform="translate(235 160)" stroke="var(--rule)" stroke-width=".8"><path d="M-211 0H211M0 -158V158" stroke-dasharray="5 5"/>';
 for(let r of [40,92,130,148])g+=`<circle r="${r}" stroke-dasharray="${r===148?'2 5':'none'}"/>`;
 for(let j=0;j<72;j++)g+=`<path transform="rotate(${5*j})" d="M0 -148v${j%9===0?10:3}"/>`;
 for(let j=0;j<8;j++)g+=`<path transform="rotate(${45*j})" d="M0 -12V-141" stroke-dasharray="2 5"/>`;
 g+='<path d="M-7 0H7M0 -7V7 M-177 -113h10m-5 -5v10 M167 113h10m-5 -5v10" stroke="var(--accent)"/><path d="M110 -64L151 -105H209 M-115 63L-158 106H-211"/><circle cx="110" cy="-64" r="2" fill="var(--hot)"/><circle cx="-115" cy="63" r="2" fill="var(--hot)"/></g>';
 g+=`<g fill="var(--accent-text)" font-size="12" font-family="monospace"><text x="397" y="48">${['45°','36°','72°'][sample]}</text><text x="24" y="259">${['224','200','10'][sample]} 步</text></g>`}
 g+='<g class="rail-ink">';
 const poly=(path,color,weight)=>`<polyline points="${path.map(map).join(' ')}" stroke="${color}" stroke-width="${weight}"/>`;
 const dot=(p,r,color,stroke='var(--background)',sw=1.4)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
 if(i===5)g+=ribbonSnow(ps,map,big?7.45:2.15);
 else {
   const w=i===4?(big?8:2.45):big?15:5;
   for(const p of ps)g+=poly(p,'var(--rail-base)',w);
   const p=ps[0];g+=poly(i===4?p:i===2?p.slice(9,22):p.slice(0,i===0?3:5),'var(--rail-first)',w);
   if(i===4)for(const a of ps)g+=`<polyline points="${a.slice(4,7).map(map).join(' ')}" stroke="var(--rail-tip)" stroke-width="${w}" stroke-linecap="butt"/>`;
   if(i===3){const [x,y]=map(p[0]);g+=`<circle cx="${x}" cy="${y}" r="14" stroke="var(--text-muted)" stroke-dasharray="3 3"/>`+dot([x,y-14],4,'var(--text-primary)')+dot([x,y],4,'var(--rail-link)')}
 }
 return g+'</g></svg>'
}
function sampleArt(){const i=[5,4,1][sample];$('#drawing').innerHTML=`<a href="${url(i)}" aria-label="前往${chapters[i][3]}">${graphic(i,true)}</a><div class="caption"><button class="ico" data-step="-1" aria-label="上一张轨道图">${icon('prev')}</button><a href="${url(i)}">${['霜翎 · 八瓣镜像','十瓣雪花 · 八组循环','五角星 · 等时变换'][sample]}${icon('link')}</a><button class="ico" data-step="1" aria-label="下一张轨道图">${icon('next')}</button></div>`}
function home(){const start=lastPage<0?0:lastPage;
 main.innerHTML=`<section class="intro"><div class="introcopy"><h1>同一段<span>节奏</span>，<br>可以画出什么？</h1><p>从一条楼梯出发，把它折成星形。再让球穿过旋转的雪花，看看每一个落点是怎么算出来的。</p><a class="cta" href="${url(start)}">${lastPage<0?'从等时变换开始':'继续阅读 · '+rowNum(start)}${icon('right')}</a></div><div id="drawing" aria-live="polite"></div></section>
 <section aria-label="实验目录"><div class="bar"><button id="all">全部实验 <span>6</span></button><button id="fav">我的收藏 <span></span></button><div class="seg"><button class="ico" data-view="grid" title="图文视图" aria-label="图文视图">${icon('grid')}</button><button class="ico" data-view="list" title="列表视图" aria-label="列表视图">${icon('list')}</button></div></div><div id="cards"></div></section><a class="guide" href="#guide">${icon('book')}<strong>事件速查与进阶练习</strong><span>坐标系、曲线、投影与检查清单</span>${icon('right')}</a>`;
 sampleArt();list();motion.trace(1,true);
 function filter(next){if(fav===next)return;const prev=motion.positions();fav=next;list();motion.arrange(prev)}
 $('#all').onclick=()=>filter(false);$('#fav').onclick=()=>filter(true);
}
function list(){ $('#fav span').textContent=stars.size;$('#all').setAttribute('aria-pressed',!fav);$('#fav').setAttribute('aria-pressed',fav);all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',view===(b.dataset.view==='list')));
 $('#cards').className=view?'compact':'';$('#cards').innerHTML=chapters.slice(0,6).map((c,i)=>fav&&!stars.has(i)?'':`<div class="entry"><a href="${url(i)}"><div class="mini">${graphic(i)}</div><div class="summary"><div class="meta"><b>${rowNum(i)}</b><span>${c[2]}</span></div><h2>${c[3]}</h2><p>${rhythmTerm(c[4])}</p></div></a>${mark(i)}</div>`).join('')||`<div class="blank">还没有收藏。点章节旁的书签，即可留在这里。<button onclick="document.getElementById('all').click()">浏览全部实验</button></div>`}
function lesson(i){const c=chapters[i],guide=i===6;
 main.innerHTML=`<nav class="crumb"><a href="#home">${icon('home')}全部实验</a>${icon('next')}<span>${guide?'附录　事件速查':rowNum(i)+'　'+c[2]}</span><div>${guide?'':mark(i)}<button class="ico" id="export" title="保存本章原版 HTML" aria-label="保存本章原版 HTML">${icon('down')}</button></div></nav><h1>${c[6]}</h1>
 <div class="split">${guide?'':`<section class="lab" aria-label="互动实验"><div id="board" role="img" aria-label="${c[3]}交互图"></div><div id="status"></div><div id="controls"></div><p class="hint">${c[5]}</p></section>`}<article>${c[7]}<nav class="paging"><a href="${url(i-1)}">${icon('prev')}${i?'上一章':'目录'}</a><a href="${i===6?'#home':url(i+1)}">${i===6?'全部实验':i===5?'事件速查':'下一章：'+chapters[i+1][3]}${icon('next')}</a></nav></article></div><button id="up" class="ico" title="回到顶部" aria-label="回到顶部" hidden>${icon('up')}</button>`;
 const headline=$('main h1');
 if([0,3,4].includes(i))headline.innerHTML=c[6].replace('，','，<br class="phrase">');
 all('article h2').forEach((h,j)=>h.id='part'+j);
 if(!guide){
   $('.hint').innerHTML=rhythmTerm(c[5]);
   preparePanel(i);
   halt=experiment(c[1]);
   finishPanel(i);
   lastPage=i;save('last',i)
 }
 $('#up').onclick=()=>motion.scrollToY(0);
 $('#export').onclick=()=>{const a=document.createElement('a');a.download=c[0]+'.html';a.href=URL.createObjectURL(new Blob([originals[i]],{type:'text/html;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
}
function menus(){let out=`<a href="#home">${icon('home')}全部实验</a>`;chapters.forEach((c,i)=>{out+=`<a href="${url(i)}" ${i===current?'aria-current="page"':''}><span>${rowNum(i)}</span>${c[3]}</a>`;if(i===current)out+=all('article h2').map((h,j)=>`<a class="inner" href="${url(i)}/part${j}">${h.textContent}</a>`).join('')});$('#contents nav').innerHTML=out}
function progress(){const max=document.documentElement.scrollHeight-innerHeight;$('.progress').style.transform=`scaleX(${current<0||!max?0:Math.min(1,Math.max(0,scrollY/max))})`;if($('#up'))$('#up').hidden=scrollY<innerHeight*.65}
function closeAll(){all('dialog[open]').forEach(d=>d.close())}
function render(){
 const prev=current,existing=!!main.querySelector('h1');motion.stopScroll();closeAll();clearTimeout(timer);$('#notice').textContent='';
 const [slug,hash]=location.hash.slice(1).split('/'),i=chapters.findIndex(c=>c[0]===slug),changed=prev!==i||!existing;
 if(changed){halt();halt=()=>{};current=i;document.body.className=i<0?'home':i===6?'lesson guidepage':'lesson';document.title=(i<0?'ADOFAI':chapters[i][3])+' · 轨道研究室';if(i<0)home();else lesson(i);menus();main.focus({preventScroll:true})}
 const part=i>=0&&/^part\d+$/.test(hash)&&document.getElementById(hash);
 if(changed){if(part)part.scrollIntoView();else window.scrollTo(0,0);if(existing&&!part)motion.page(i-prev)}
 else motion.scrollToY(part?scrollY+part.getBoundingClientRect().top-parseFloat(getComputedStyle(part).scrollMarginTop):0);
 if(part)motion.locate(part,changed?40:290);progress()
}
const searchData=chapters.flatMap((c,i)=>{const d=document.createElement('div');d.innerHTML=c[7];let j=-1,items=[{title:c[3],body:[c[2],c[6],c[4],c[5]].join(' '),i,j}];for(let el of d.children){if(el.tagName==='H2')items.push({title:el.textContent,body:'',i,j:++j});else items.at(-1).body+=' '+(el.querySelector('svg')?.getAttribute('aria-label')||el.textContent)}return items});
const quick=['换轴','216 BPM','半瓣','angleData','曲线','闭合'];
function search(){const keyword=$('#query').value.trim().toLowerCase(),box=$('#results');box.replaceChildren();const matches=keyword?searchData.filter(v=>(v.title+' '+v.body).toLowerCase().includes(keyword)).sort((a,b)=>+b.title.toLowerCase().includes(keyword)-Number(a.title.toLowerCase().includes(keyword))):searchData.filter(v=>v.j<0);$('#count').textContent=keyword?`找到 ${matches.length} 个匹配小节`:'常用关键词';
 if(!keyword)box.innerHTML='<div class="quick">'+quick.map(t=>`<button class="${t==='angleData'?'keyWord':''}">${rhythmTerm(t)}</button>`).join('')+'</div>';
 if(!matches.length){box.innerHTML='<div class="blank">没有匹配内容，试试更短的词。<button id="clear">清空搜索</button></div>';$('#clear').onclick=()=>{$('#query').value='';search();$('#query').focus()}}
 for(const v of matches){const a=document.createElement('a'),label=document.createElement('b'),p=document.createElement('span');a.href=url(v.i)+(v.j<0?'':'/part'+v.j);label.textContent=rowNum(v.i)+'　'+v.title;const text=v.body.trim().replace(/\s+/g,' '),pos=keyword?text.toLowerCase().indexOf(keyword):-1,from=Math.max(0,pos-15);p.textContent=(from?'…':'')+text.slice(from,from+75);if(pos>=0){const m=document.createElement('mark');m.textContent=text.slice(pos,pos+keyword.length);p.replaceChildren((from?'…':'')+text.slice(from,pos),m,text.slice(pos+keyword.length,pos+keyword.length+46))}a.append(label,p);box.append(a)}box.scrollTop=0}
$('#find').onclick=()=>{halt();$('#finder').showModal();$('#query').value='';search();$('#query').focus()};$('#query').oninput=search;
$('#menu').onclick=()=>{$('#contents').showModal();$('#contents [aria-current]')?.scrollIntoView({block:'nearest'})};$('#about').onclick=()=>$('#credits').showModal();
function zoom(v){const sheet=$('.sheet'),art=sheet.firstElementChild,old=art.style.width&&art.getBoundingClientRect();art.style.width=100*v+'%';sheet.scrollLeft=(sheet.scrollWidth-sheet.clientWidth)/2;sheet.scrollTop=(sheet.scrollHeight-sheet.clientHeight)/2;all('[data-scale]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.scale===v));if(old)motion.scaleArt(art,old)}
document.addEventListener('click',e=>{const el=e.target.closest('a,button,dialog');if(!el)return;
 if(el.matches('a[href^="#"]')){closeAll();if(location.hash===el.hash){e.preventDefault();render()}}
 else if(el.matches('.close'))el.closest('dialog').close();
 else if(el.matches('dialog')&&e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}
  else if(el.matches('[data-save]')){const i=+el.dataset.save;stars.has(i)?stars.delete(i):stars.add(i);const ok=save('saved'+i,stars.has(i));notify((stars.has(i)?'已收藏':'已取消收藏')+(ok?'':' · 仅本次打开有效'));if(current<0&&fav){const prev=motion.positions();list();motion.arrange(prev)}else{el.outerHTML=mark(i);if(current<0)$('#fav span').textContent=stars.size}const next=$(`[data-save="${i}"]`);motion.saved(next,stars.has(i));if(e.detail===0)(next||$('#fav'))?.focus()}
  else if(el.matches('[data-step]')){const n=+el.dataset.step;sample=(sample+n+3)%3;sampleArt();motion.trace(n);if(!e.detail)$(`[data-step="${n}"]`).focus()}
  else if(el.matches('[data-view]')){const next=el.dataset.view==='list';if(next!==view){const prev=motion.positions();view=next;save('list',view);list();motion.arrange(prev)}}
 else if(el.matches('.quick button')){$('#query').value=el.textContent;search();$('#query').focus()}
 else if(el.matches('.expand')){halt();$('.sheet').replaceChildren(el.querySelector('svg').cloneNode(true));$('#photo').showModal();zoom(1)}
 else if(el.matches('[data-scale]'))zoom(+el.dataset.scale)
});
document.addEventListener('keydown',e=>{if(e.isComposing||e.target.matches('.number'))return;if($('#finder').open){const links=all('#results a'),ix=links.indexOf(document.activeElement);if(e.key==='Enter'&&e.target===$('#query'))links[0]?.click();if(links.length&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const target=ix+(e.key==='ArrowDown'?1:-1);(links[target]||$('#query')).focus()}return}if($('dialog[open]'))return;if((e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))||e.key==='/'){e.preventDefault();$('#find').click()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});addEventListener('hashchange',render);addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);if('scrollRestoration'in history)history.scrollRestoration='manual';render();
