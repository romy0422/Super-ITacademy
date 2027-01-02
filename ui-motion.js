'use strict';
// Delegated decorative feedback: no changes to navigation, answers or stored progress.
(()=>{
  const targets='button, a[href].btn, a[href].account-link, a[href].nav-link, .nav-group summary, .skill-fold-summary, a[href].guide-stage, a[href].guide-method, a[href].guide-lesson-row, a[href].lesson-row, a[href].module-card, a[href].quick, a[href].path-card, a[href].play-activity, a[href].play-exam';
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let activeWave=null;
  document.addEventListener('click',event=>{
    if(reduced?.matches||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    const target=event.target?.closest?.(targets);
    if(!target||target.closest('[disabled], [aria-disabled="true"]'))return;
    const rect=target.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0)return;
    // Keyboard activation radiates from the centre; pointer activation starts at the click.
    const x=event.detail===0?rect.width/2:Math.max(0,Math.min(rect.width,event.clientX-rect.left));
    const y=event.detail===0?rect.height/2:Math.max(0,Math.min(rect.height,event.clientY-rect.top));
    const size=2*Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y));
    activeWave?.remove();
    const wave=document.createElement('span'),ring=document.createElement('span');
    wave.className='it-click-wave';wave.setAttribute('aria-hidden','true');
    Object.assign(wave.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:getComputedStyle(target).borderRadius});
    wave.style.setProperty('--wave-x',x+'px');
    wave.style.setProperty('--wave-y',y+'px');
    wave.style.setProperty('--wave-size',Math.ceil(size)+'px');
    wave.appendChild(ring);
    document.body.appendChild(wave);
    activeWave=wave;
    const cleanup=()=>{wave.remove();if(activeWave===wave)activeWave=null;};
    ring.addEventListener('animationend',cleanup,{once:true});
    setTimeout(cleanup,500);
  },true);
})();
