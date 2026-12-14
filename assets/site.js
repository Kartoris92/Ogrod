const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.site-header nav');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}))}
const slides=[...document.querySelectorAll('.hero>img')], dots=[...document.querySelectorAll('[data-slide]')];
if(slides.length){let active=0, timer;const play=document.querySelector('[data-play]');const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let paused=reduce;function show(i){active=i;slides.forEach((s,j)=>{s.classList.toggle('active',i===j);s.setAttribute('aria-hidden',String(i!==j))});dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(i===j)))}function schedule(){clearInterval(timer);if(!paused)timer=setInterval(()=>show((active+1)%slides.length),6500);play.textContent=paused?'Odtwórz':'Pauza';play.setAttribute('aria-pressed',String(paused))}dots.forEach((d,i)=>d.addEventListener('click',()=>{show(i);schedule()}));play.addEventListener('click',()=>{paused=!paused;schedule()});show(0);schedule()}
const dialog=document.querySelector('dialog');
if(dialog&&dialog.showModal){
 const image=dialog.querySelector('img'), close=dialog.querySelector('button');
 const selector='a[data-lightbox],.gallery a,.project-mosaic a,.project-gallery a';
 let items=[], index=0, start=null, opener=null;
 const controls=document.createElement('div');
 controls.style.cssText='display:flex;align-items:center;justify-content:center;gap:16px;margin-top:10px';
 const prev=document.createElement('button'), next=document.createElement('button'), count=document.createElement('span');
 for(const [button,label,symbol] of [[prev,'Poprzednie zdjęcie','←'],[next,'Następne zdjęcie','→']]){
  button.type='button';button.textContent=symbol;button.setAttribute('aria-label',label);button.style.cssText='margin:0;min-width:48px;min-height:44px;font-size:24px';
 }
 count.setAttribute('aria-live','polite');controls.append(prev,count,next);dialog.append(controls);
 image.style.maxHeight='72vh';image.style.touchAction='pan-y';
 function show(i){index=(i+items.length)%items.length;const a=items[index];image.src=a.href;image.alt=a.querySelector('img')?.alt||'';count.textContent=(index+1)+' / '+items.length;controls.hidden=items.length<2;controls.style.display=items.length<2?'none':'flex';}
 function move(n){if(items.length>1)show(index+n)}
 document.querySelectorAll(selector).forEach(a=>a.addEventListener('click',e=>{
  if(!a.querySelector('img'))return;
  e.preventDefault();opener=a;
  const group=a.closest('.project-mosaic,.project-gallery,.gallery')||a.closest('section')||document;
  items=[...group.querySelectorAll(selector)].filter(x=>x.querySelector('img'));
  if(!items.includes(a))items=[a];
  show(items.indexOf(a));dialog.showModal();
 }));
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}});
 image.addEventListener('touchstart',e=>{start=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
 image.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)},{passive:true});
 image.addEventListener('touchcancel',()=>{start=null});
 dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus();start=null});
}
