(() => {
  const button = document.querySelector('.menu-toggle');
  const menu = document.getElementById('navigation');
  const header = document.querySelector('.header');
  const progress = document.getElementById('reading-progress-fill');
  const mobile = window.matchMedia('(max-width: 760px)');
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean);
  function closeMenu() {
    menu.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Open navigation');
  }
  button.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    const wasOpen = menu.classList.contains('open');
    closeMenu();
    if(wasOpen && link.getAttribute('href').startsWith('#')){
      const target = document.querySelector(link.hash);
      if (target) {target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
    }
  }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {closeMenu();button.focus();}
  });
  document.addEventListener('click', e => {
    if (menu.classList.contains('open') && !header.contains(e.target)) closeMenu();
  });
  if(mobile.addEventListener)mobile.addEventListener('change',closeMenu);
  document.getElementById('year').textContent = new Date().getFullYear();

  let scheduled = false;
  function updateNavigation() {
    scheduled = false;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const top = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
    if(progress)progress.style.transform = 'scaleX(' + (max ? Math.min(1,top/max) : 0) + ')';
    const threshold = Math.min(210,window.innerHeight*.28);
    let active = sections[0];
    for(const section of sections){if(section.getBoundingClientRect().top<=threshold)active=section;else break;}
    if(max>0&&top>=max-4)active=sections[sections.length-1];
    links.forEach(link=>{if(active&&link.hash==='#'+active.id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
  }
  function scheduleNavigation() {
    if(scheduled)return;scheduled=true;requestAnimationFrame(updateNavigation);
  }
  window.addEventListener('scroll',scheduleNavigation,{passive:true});
  window.addEventListener('resize',scheduleNavigation,{passive:true});
  window.addEventListener('load',scheduleNavigation,{once:true});
  updateNavigation();
})();

/* Skill network — show a selected area without arbitrary proficiency ratings. */
(() => {
  const nodes = [...document.querySelectorAll('.skill-node')];
  const panels = [...document.querySelectorAll('.skill-panel')];
  const wires = [...document.querySelectorAll('.network-wire')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  nodes.forEach(node => node.addEventListener('click', () => {
    const selected = node.getAttribute('aria-controls');
    nodes.forEach(n => n.setAttribute('aria-pressed', String(n === node)));
    wires.forEach(wire => wire.classList.toggle('active-wire', wire.dataset.skillWire === node.dataset.skill));
    panels.forEach(panel => panel.hidden = panel.id !== selected);
    const visible = panels.find(panel => panel.id === selected);
    if(visible && !reduce.matches && typeof visible.animate === 'function')
      visible.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'});
  }));
})();

/* Certificate carousel — genuine PDFs supplied by Rayan, no invented credentials. */
(() => {
  const source = document.getElementById('certificate-data');
  if (!source) return;
  const entries = [...source.children].map(element => ({
    ...element.dataset,
    image: element.querySelector('img').getAttribute('src'),
    pdf: element.querySelector('a').getAttribute('href'),
    filename: element.querySelector('a').getAttribute('download')
  }));
  const byId = id => document.getElementById(id);
  const dots = [...document.querySelectorAll('.certificate-dot')];
  const dialog = byId('cert-dialog');
  let active = 2;
  let previousFocus = null;
  const index = i => (i + entries.length) % entries.length;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function show(i, transition = true) {
    active = index(i);
    const before = entries[index(active - 1)];
    const current = entries[active];
    const after = entries[index(active + 1)];
    byId('cert-prev-img').src = before.image;
    byId('cert-prev-title').textContent = before.title;
    byId('cert-prev-card').setAttribute('aria-label', 'Show ' + before.title);
    byId('cert-center-img').src = current.image;
    byId('cert-center-img').alt = current.title + ' certificate';
    byId('cert-open-image').setAttribute('aria-label','Enlarge ' + current.title + ' certificate');
    byId('cert-next-img').src = after.image;
    byId('cert-next-title').textContent = after.title;
    byId('cert-next-card').setAttribute('aria-label', 'Show ' + after.title);
    byId('cert-current-title').textContent = current.title;
    byId('cert-current-meta').textContent = '365 Data Science · ' + current.date + ' · ' + current.credits + ' CPE credits';
    dots.forEach((dot,j) => { if(j===active) dot.setAttribute('aria-current','true'); else dot.removeAttribute('aria-current'); });
    const featured=byId('cert-open-image');
    if(transition && !reduce.matches && typeof featured.animate === 'function'){
      featured.getAnimations().forEach(animation=>animation.cancel());
      featured.animate([{opacity:.6,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:260,easing:'ease-out'});
    }
  }
  function openCertificate() {
    const current = entries[active];
    previousFocus = document.activeElement;
    byId('cert-dialog-title').textContent = current.title;
    byId('cert-dialog-meta').textContent = '365 Data Science · ' + current.date + ' · ' + current.credits + ' CPE credits';
    byId('cert-dialog-img').src = current.image;
    byId('cert-dialog-img').alt = 'Original ' + current.title + ' certificate awarded to Rayan Fatnassi';
    byId('cert-dialog-id').textContent = 'Certificate ID: ' + current.id;
    byId('cert-download').href = current.pdf;
    byId('cert-download').download = current.filename;
    dialog.showModal();
  }
  byId('cert-prev').addEventListener('click', () => show(active - 1));
  byId('cert-next').addEventListener('click', () => show(active + 1));
  byId('cert-prev-card').addEventListener('click', () => show(active - 1));
  byId('cert-next-card').addEventListener('click', () => show(active + 1));
  byId('cert-open-image').addEventListener('click', openCertificate);
  byId('cert-open-caption').addEventListener('click', openCertificate);
  byId('cert-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (previousFocus) previousFocus.focus(); });
  dialog.addEventListener('click', event => { if(event.target===dialog) { const rect=dialog.getBoundingClientRect(); if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) dialog.close(); }});
  dots.forEach(dot => dot.addEventListener('click', () => show(Number(dot.dataset.certIndex))));
  document.querySelector('.certificate-gallery').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(active + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  show(active,false);
})();

/* Decorative signal streams. Pause when off-screen; respect reduced motion. */
(() => {
  const canvas = document.getElementById('signal-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, frame = 0, visible = true;
  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1,box.width); height = Math.max(1,box.height);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    draw(0);
  }
  function position(t,i,phase) {
    const mid = height * .5;
    const envelope = Math.sin(Math.PI * t) * 0.42 + t * .45;
    const oscillation = Math.sin(t * (6.2 + i * .15) + i * .44 + phase) * height * .23 * envelope;
    const destination = ((i - 5.5) / 5.5) * height * .30 * Math.pow(t,1.75);
    return {x: 10 + t * (width - 20), y: mid + oscillation + destination};
  }
  function draw(time) {
    context.clearRect(0,0,width,height);
    const phase = reduce.matches ? 0 : time * .00055;
    const gradient = context.createLinearGradient(0,0,width,0);
    gradient.addColorStop(0,'rgba(63,147,226,.25)');
    gradient.addColorStop(.28,'rgba(99,191,255,.82)');
    gradient.addColorStop(.68,'rgba(132,127,255,.70)');
    gradient.addColorStop(1,'rgba(194,114,255,.82)');
    context.lineWidth = 1.2;
    for (let i=0;i<12;i++){
      context.beginPath();
      for(let j=0;j<=90;j++){
        const point=position(j/90,i,phase);
        if(j===0)context.moveTo(point.x,point.y);else context.lineTo(point.x,point.y);
      }
      context.strokeStyle=gradient;context.globalAlpha=.5+.4*((i%4)/3);context.stroke();
      const last=position(1,i,phase);
      context.beginPath();context.arc(last.x,last.y,2,0,Math.PI*2);context.fillStyle='#bba0ff';context.fill();
      if(!reduce.matches){
        const t=((time*.00012+i*.081)%1);
        const point=position(t,i,phase);
        context.beginPath();context.arc(point.x,point.y,1.7,0,Math.PI*2);context.fillStyle='#9ee5ff';context.globalAlpha=.9;context.fill();
      }
    }
    context.globalAlpha=1;
  }
  function animate(time){ if(!visible||reduce.matches){frame=0;return;}draw(time);frame=requestAnimationFrame(animate); }
  function sync(){if(visible&&!reduce.matches){if(!frame)frame=requestAnimationFrame(animate);}else{if(frame)cancelAnimationFrame(frame);frame=0;draw(0);}}
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window)new IntersectionObserver(items=>{visible=items[0].isIntersecting;sync();}).observe(canvas);
  if(reduce.addEventListener)reduce.addEventListener('change',sync);
  resize();sync();
})();

/* Progressive scroll reveals: no content is hidden unless the observer works. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...document.querySelectorAll([
    '.credentials','.about-heading','.terminal','.section-heading','.project-card',
    '.other-heading','.other-card','.timeline-item','.experience-card',
    '.skills-network','.skills-detail','.certificate-gallery','.closing-content','.closing-links'
  ].join(','))];
  let observer = null;
  const reveal = el => el.classList.add('is-revealed');
  function activate(){
    if (reduce.matches || !('IntersectionObserver' in window)) {
      if(observer)observer.disconnect();
      items.forEach(el=>{el.classList.remove('reveal-ready');reveal(el);});
      return;
    }
    if(observer)observer.disconnect();
    observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },{rootMargin:'0px 0px -24px 0px',threshold:.04});
    items.forEach((el,i)=>{
      const rect = el.getBoundingClientRect();
      if(rect.top<window.innerHeight-24 || el.classList.contains('is-revealed')) {reveal(el);return;}
      el.style.setProperty('--reveal-delay',(i%2===0?0:55)+'ms');
      el.classList.add('reveal-ready');
      observer.observe(el);
    });
  }
  // Focus navigation must never leave a pending reveal invisible.
  document.addEventListener('focusin',event=>{
    const item=items.find(el=>el.contains(event.target) && el.classList.contains('reveal-ready'));
    if(item)reveal(item);
  });
  if(reduce.addEventListener)reduce.addEventListener('change',activate);
  activate();
})();
