const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.site-header nav');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}))}
const slides=[...document.querySelectorAll('.hero>img')], dots=[...document.querySelectorAll('[data-slide]')];
if(slides.length){
 let active=0, timer, request=0;
 const play=document.querySelector('[data-play]');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let paused=reduce;
 const loads=new WeakMap();
 function prepare(s){
  if(loads.has(s))return loads.get(s);
  const pending=new Promise(resolve=>{
   if(!s.dataset.src){resolve(s.complete&&s.naturalWidth>0);return;}
   s.addEventListener('load',()=>resolve(true),{once:true});
   s.addEventListener('error',()=>resolve(false),{once:true});
   if(s.dataset.sizes)s.sizes=s.dataset.sizes;
   if(s.dataset.srcset)s.srcset=s.dataset.srcset;
   s.src=s.dataset.src;
  });
  loads.set(s,pending);return pending;
 }
 function activate(i){
  active=i;slides.forEach((s,j)=>{s.classList.toggle('active',i===j);s.setAttribute('aria-hidden',String(i!==j))});
  dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(i===j)));
 }
 async function show(i){
  const token=++request;
  if(i===0){activate(0);return;}
  if(await prepare(slides[i])&&token===request)activate(i);
 }
 function schedule(){
  clearInterval(timer);if(!paused)timer=setInterval(()=>show((active+1)%slides.length),6500);
  play.textContent=paused?'Odtwórz':'Pauza';play.setAttribute('aria-pressed',String(paused));
 }
 dots.forEach((d,i)=>d.addEventListener('click',()=>{show(i);schedule()}));
 play.addEventListener('click',()=>{paused=!paused;schedule()});
 activate(0);
 if(slides[0].complete)schedule();else{
  slides[0].addEventListener('load',schedule,{once:true});
  slides[0].addEventListener('error',schedule,{once:true});
 }
}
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

/* Quick contact on every screen: hide at the top and near an in-page phone. */
(() => {
 const actions=document.querySelector('.mobile-contact-actions');
 if(!actions)return;
 const phones=[...document.querySelectorAll('main a[href^="tel:"]')];
 const finalPhone=phones.find(link=>link.closest('#kontakt,#wycena,.contact'));
 const otherPhones=phones.filter(link=>link!==finalPhone);
 let frame=0;
 function update(){
  frame=0;
  const viewport=window.visualViewport;
  const top=viewport?viewport.offsetTop:0;
  const bottom=top+(viewport?viewport.height:window.innerHeight);
  const atFinalPhone=finalPhone&&finalPhone.getBoundingClientRect().top<=bottom+24;
  const otherPhoneVisible=otherPhones.some(link=>{
   const rect=link.getBoundingClientRect();
   return rect.top<=bottom+24&&rect.bottom>=top-24;
  });
  actions.classList.toggle('is-visible',window.scrollY>24&&!atFinalPhone&&!otherPhoneVisible);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('pageshow',schedule);
 window.addEventListener('hashchange',schedule);
 window.addEventListener('load',schedule);
 window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
 if('ResizeObserver' in window){
  const observer=new ResizeObserver(schedule);
  const main=document.querySelector('main');
  if(main)observer.observe(main);
  phones.forEach(link=>observer.observe(link));
 }
 document.fonts?.ready.then(schedule);
 update();
})();
