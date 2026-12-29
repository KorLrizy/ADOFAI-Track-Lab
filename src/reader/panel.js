// Same ribbon geometry on the live board, its snapshot and the home previews.
function ribbonSnow(petals,map,width,ix=6){
  const render=(points,role,cap='round')=>`<polyline data-part="${role}" points="${points.map(map).join(' ')}" stroke="var(--rail-${role})" stroke-width="${width}" stroke-linecap="${cap}"/>`;
  const chain=petals.flatMap(p=>p.slice(0,-1));chain.push(petals[0][0]);
  let shape=render(chain,'base')+render(petals[0],'first');
  for(const p of petals) for(const j of [13-ix,14+ix]) shape+=render([p[j],p[j+1]],'link');
  // Follow both incident segments with the exact rail width, not a point on top.
  for(const p of petals){const t=p[14],portion=ix===0?.55:.91;
    shape+=render([lerp(t,p[13],portion),t,lerp(t,p[15],portion)],'tip','butt');}
  return `<g fill="none" stroke-linejoin="round">${shape}</g>`;
}
function bindRange(row,name,input){
  row.className='rangeRow';
  const value=document.createElement('div'),number=document.createElement('input');
  value.className='dial';number.className='number';number.type='text';number.inputMode='decimal';number.autocomplete='off';number.spellcheck=false;
  const move=dir=>{
    if(input.id==='seek')input.value=Number(input.value)+dir*Number(input.max)/100;
    else if(dir>0)input.stepUp();else input.stepDown();
    input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  function step(dir){const b=document.createElement('button');b.type='button';b.innerHTML=icon(dir===1?'plus':'minus');b.onclick=()=>move(dir);return b}
  const minus=step(-1),plus=step(1);
  value.append(minus,number,plus);row.append(name,input,value);
  function sync(){const seek=input.id==='seek',suffix=seek?'%':name.textContent==='向下夹角'?'°':'';
    const current=seek?Math.round(100*input.value/input.max):Number(input.value);
    if(document.activeElement!==number)number.value=current+suffix;
    const label=name.textContent;
    input.setAttribute('aria-label',label);number.setAttribute('aria-label',label+(seek?'百分比':suffix?'度数':'数值'));
    minus.setAttribute('aria-label','减小'+label);plus.setAttribute('aria-label','增大'+label);
    minus.disabled=input.valueAsNumber<=Number(input.min);plus.disabled=input.valueAsNumber>=Number(input.max);
    input.style.setProperty('--pct',100*(input.valueAsNumber-Number(input.min))/(Number(input.max)-Number(input.min))+'%');
  }
  input.sync=sync;
  let initial='';
  number.onfocus=()=>{halt();initial=number.value=number.value.replace(/[°%]/g,'');number.select()};
  number.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();number.blur()}if(e.key==='Escape'){number.value='';number.blur()}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();move(e.key==='ArrowUp'?1:-1);number.value=input.id==='seek'?Math.round(100*input.value/input.max):input.value}};
  number.onblur=()=>{const raw=number.value.trim().replace('−','-').replace(',','.').replace(/[°%]$/,'');
    if(raw===initial){sync();return}
    if(raw&&Number.isFinite(Number(raw))){const candidate=Number(raw)*(input.id==='seek'?Number(input.max)/100:1);input.value=candidate;input.dispatchEvent(new Event('input',{bubbles:true}))}
    else if(raw)notify('请输入数字，已保留原值');sync()};
}
function updatePanel(ctl,idLab,vals){
  ctl.querySelectorAll('input[type=range]').forEach(t=>t.sync());
  if(idLab==='snow'){
    const n=+ctl.querySelector('input').value;
    $('#closure').textContent=vals.at(-1);
    $('#status').innerHTML=[['总步数',n*28],['每瓣步数',28],['瓣间夹角',+(360/n).toFixed(2)+'°']].map(([k,v])=>`<span><small>${k}</small><strong>${v}</strong></span>`).join('');
  }
}
function preparePanel(i){
  Object.assign(paths,{plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M3.5 4v6h6 M4 10a8.3 8.3 0 1 1 1.8 8',tune:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',play:'M7 4v16l13-8Z',check:'M5 12l5 5L20 7',crystal:'M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9 4l3 3 3-3M9 20l3-3 3 3M3.6 10.7l4-1-1-4M17.4 18.3l-1-4 4-1M6.6 18.3l1-4-4-1M20.4 10.7l-4-1 1-4'});
  const lab=$('.lab');lab.dataset.mode=chapters[i][1];
  const art=document.createElement('div');art.className='stage';
  const tag=['等时对照','星形轨道','几何生成','双球换轴','十瓣雪花','霜翎'][i];
  art.innerHTML=`<div class="toolsTop"><span>${i>3?icon('crystal'):'<i></i>'}${tag}</span>${i===5?'<span class="closed">'+icon('check')+'<span id="closure"></span></span>':''}<button class="ico enlarge" title="放大当前轨道图" aria-label="放大当前轨道图">${icon('zoom')}</button></div>`;
  lab.prepend(art);art.append($('#board'),$('#status'));
  const params=document.createElement('section');params.className='params';
  params.innerHTML=`<div class="paramsTop">${icon('tune')}<h2>${i===5?'轨道参数':'实验控制'}</h2></div>`;
  art.after(params);params.append($('#controls'));
  if(i===5){$('.hint').innerHTML='<span>第一瓣</span><span>联动段</span><span>瓣尖</span>';$('.hint').classList.add('legend');art.append($('.hint'));}
  $('.enlarge').onclick=()=>{
    halt();const sheet=$('.sheet');const shot=$('#board').cloneNode(true);shot.removeAttribute('id');shot.classList.add('snapshot');sheet.replaceChildren(shot);$('#photo .dhead b').textContent=tag;$('#photo').showModal();zoom(1);
  };
}
function finishPanel(i){
 const ctl=$('#controls');const reset=i===5?ctl.querySelector(':scope>button'):Array.from(ctl.querySelectorAll('button')).find(b=>b.textContent==='重置');
 if(reset){reset.className='reset';reset.insertAdjacentHTML('afterbegin',icon('reset'));$('.paramsTop').append(reset)}
 if(i<5){const play=$('#play');play.parentElement.classList.add('transport');const options=ctl.querySelector('.row:not(.transport)');if(options)options.classList.add('options')}
 $('#photo').onclose=()=>{$('#photo .dhead b').textContent='图解'};
}
