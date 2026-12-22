const search = document.querySelector('#search');
search?.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  const rows = Array.from(document.querySelectorAll('[data-name]'));
  for (const row of rows) row.hidden = !row.dataset.name.toLowerCase().includes(query);
  document.querySelector('#empty').hidden = rows.some(row => !row.hidden);
});

const form = document.querySelector('#inquiry');
form?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  const status = document.querySelector('#status');
  button.disabled = true;
  status.textContent = 'Submitting…';
  try {
    const response = await fetch(form.action, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (response.status === 400) {
      status.textContent = 'Check your email address and required fields.';
      return;
    }
    if (!response.ok) throw Error('Submission failed');
    status.textContent = 'Your inquiry was received. Thank you.';
    form.reset();
  } catch {
    status.textContent = 'We could not confirm receipt. Please try again or contact us on WhatsApp.';
  } finally {
    button.disabled = false;
  }
});

const carousel=document.querySelector('.review-carousel');
if (carousel) {
  const list=carousel.querySelector('ul');
  const slides=Array.from(list.children);
  const controls=carousel.querySelector('.review-controls');
  const toggle=controls.querySelector('.rotation');
  const position=controls.querySelector('.review-position');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, paused=motion.matches, visible=false, timer, start;
  function schedule() {
    clearTimeout(timer);
    toggle.textContent=paused?'Play':'Pause';
    toggle.setAttribute('aria-label',paused?'Play automatic reviews':'Pause automatic reviews');
    position.setAttribute('aria-live',paused?'polite':'off');
    if(visible && !paused && !document.hidden) timer=setTimeout(()=>move(1),9000);
  }
  function render() {
    slides.forEach((slide,i)=>{
      slide.classList.toggle('current',i===index);
      slide.setAttribute('aria-hidden',String(i!==index));
    });
    position.textContent=(index+1)+' of '+slides.length;
    schedule();
  }
  function move(step) {
    index=(index+step+slides.length)%slides.length;
    carousel.style.setProperty('--slide-entry',step>0?'100%':'-100%');
    carousel.classList.add('moving');
    render();
  }
  for(const button of controls.querySelectorAll('[data-step]')) button.addEventListener('click',()=>{
    paused=true;move(Number(button.dataset.step));
  });
  toggle.addEventListener('click',()=>{paused=!paused;schedule();});
  list.addEventListener('touchstart',event=>{start=event.touches.length===1?event.touches[0]:null;clearTimeout(timer);},{passive:true});
  list.addEventListener('touchend',event=>{
    if(start){
      const dx=event.changedTouches[0].clientX-start.clientX;
      const dy=event.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)){paused=true;move(dx<0?1:-1);}
    }
    start=null;schedule();
  },{passive:true});
  list.addEventListener('touchcancel',()=>{start=null;schedule();});
  motion.addEventListener('change',()=>{paused=motion.matches;schedule();});
  document.addEventListener('visibilitychange',schedule);
  carousel.classList.add('ready');
  render();
  controls.hidden=false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();},{threshold:.25}).observe(carousel);
  } else {visible=true;schedule();}
}
const menu=document.querySelector('header .menu');
if(menu){
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && menu.open){
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click',event=>{
    if(menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open=false;
  });
  menu.addEventListener('focusout',event=>{
    if(event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open=false;
  });
}
for(const img of document.querySelectorAll('.artist-image')){
  function useInitials(){
    const initials=document.createElement('span');
    initials.className='credit-initials';
    initials.setAttribute('aria-hidden','true');
    initials.textContent=img.closest('[data-name]').dataset.name.split(' ').map(word=>word[0]).join('');
    img.replaceWith(initials);
  }
  img.addEventListener('error',useInitials,{once:true});
  if(img.complete && !img.naturalWidth) useInitials();
}
