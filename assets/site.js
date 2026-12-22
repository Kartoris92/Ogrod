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

/* Keep the contact section clear after navigating to it; restore on user scroll, not anchor animation. */
(() => {
 const actions=document.querySelector('.mobile-contact-actions');
 if(!actions)return;
 const mobile=matchMedia('(max-width:760px)');
 // Homepage: show quick contacts only between the start of scrolling and the contact phone.
 if(actions.hasAttribute('data-scroll-visibility')){
  const phone=document.querySelector('#kontakt .contact-links a[href^="tel:"]');
  let frame=0;
  function update(){
   frame=0;
   const viewport=window.visualViewport;
   const bottom=viewport?viewport.offsetTop+viewport.height:window.innerHeight;
   const nearPhone=phone&&phone.getBoundingClientRect().top<=bottom+24;
   actions.classList.toggle('is-visible',mobile.matches&&window.scrollY>24&&!nearPhone);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('load',schedule);
  mobile.addEventListener('change',schedule);
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  if('ResizeObserver' in window){
   const observer=new ResizeObserver(schedule);
   const main=document.querySelector('main');
   if(main)observer.observe(main);
   if(phone)observer.observe(phone);
  }
  document.fonts?.ready.then(schedule);
  update();
  return;
 }
 let hidden=false, start=null;
 function hide(){if(!mobile.matches)return;hidden=true;actions.style.display='none';}
 function reveal(){if(!hidden)return;hidden=false;actions.style.removeProperty('display');}
 function syncHash(){if(location.hash==='#kontakt')hide();else reveal();}
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const url=new URL(link.href,location.href);
  if(url.origin===location.origin&&url.hash==='#kontakt')hide();
 });
 window.addEventListener('hashchange',syncHash);
 window.addEventListener('pageshow',syncHash);
 mobile.addEventListener('change',()=>{if(!mobile.matches)reveal();});
 window.addEventListener('touchstart',event=>{
  start=hidden&&event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;
 },{passive:true});
 window.addEventListener('touchmove',event=>{
  if(!hidden||!start||event.touches.length!==1)return;
  const dx=event.touches[0].clientX-start.x,dy=event.touches[0].clientY-start.y;
  if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){reveal();start=null;}
 },{passive:true});
 window.addEventListener('touchend',()=>{start=null;},{passive:true});
 window.addEventListener('touchcancel',()=>{start=null;},{passive:true});
 window.addEventListener('wheel',event=>{if(Math.abs(event.deltaY)>Math.abs(event.deltaX))reveal();},{passive:true});
 window.addEventListener('keydown',event=>{
  if(!event.target.matches?.('input,textarea,select,button,[contenteditable]')&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))reveal();
 });
 syncHash();
})();
