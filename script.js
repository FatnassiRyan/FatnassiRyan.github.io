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
  const stage = document.querySelector('.certificate-gallery-stage');
  const cards = [byId('cert-prev-card'), document.querySelector('.certificate-center'), byId('cert-next-card')];
  let animations = [], ghost = null, serial = 0;
  function clearMotion() {
    animations.forEach(a => a.cancel()); animations = [];
    if(ghost) { ghost.remove(); ghost = null; }
    stage.classList.remove('is-sliding');
  }
  function show(i, transition = true) {
    const next = index(i);
    if(transition && next === active) return;
    clearMotion();
    const forward = index(next - active) <= entries.length / 2;
    const direction = forward ? 1 : -1;
    const adjacent = index(active + direction) === next;
    const run = transition && !reduce.matches && typeof cards[1].animate === 'function';
    const old = run ? cards.map(card => card.getBoundingClientRect()) : [];
    const mobile = run && old[0].width === 0;
    const outgoing = mobile || !adjacent ? 1 : forward ? 0 : 2;
    const oldImg = run ? cards[outgoing].querySelector('img') : null;
    const imgRect = oldImg?.getBoundingClientRect();
    const outgoingSrc = oldImg?.getAttribute('src');
    active = next;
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
    if(!run) return;
    const token = ++serial;
    const timing = {duration:520, easing:'cubic-bezier(.22,.75,.22,1)'};
    stage.classList.add('is-sliding');
    const animate = (element, frames) => { const a=element.animate(frames,timing); animations.push(a); return a; };
    const position = cards.map(card => card.getBoundingClientRect());
    // Move the existing side/centre certificates to their next positions.
    cards.forEach((card,j) => {
      const now=position[j];
      if(!now.width) return;
      const previousIndex=adjacent && !mobile ? j + direction : -1;
      const prior=old[previousIndex];
      let dx, scale, opacity;
      if(prior && prior.width) {
        dx=(prior.left+prior.width/2)-(now.left+now.width/2);
        scale=prior.width/now.width;
        opacity=previousIndex===1?1:.73;
      } else {
        dx=direction*(mobile?now.width*.78:now.width*.8);
        scale=mobile? .90:.82; opacity=0;
      }
      animate(card,[{transform:'translateX('+dx+'px) scale('+scale+')',opacity},{transform:'translateX(0) scale(1)',opacity:j===1?1:.73}]);
    });
    if(imgRect && imgRect.width && outgoingSrc) {
      const bounds=stage.getBoundingClientRect();
      ghost=document.createElement('img'); ghost.className='certificate-ghost';
      ghost.alt=''; ghost.setAttribute('aria-hidden','true'); ghost.src=outgoingSrc;
      Object.assign(ghost.style,{left:(imgRect.left-bounds.left)+'px',top:(imgRect.top-bounds.top)+'px',width:imgRect.width+'px',height:imgRect.height+'px'});
      stage.append(ghost);
      animate(ghost,[{transform:'translateX(0) scale(1)',opacity:outgoing===1?1:.73},{transform:'translateX('+(-direction*imgRect.width*.9)+'px) scale(.8)',opacity:0}]);
    }
    const done=animations.slice();
    Promise.allSettled(done.map(a=>a.finished)).then(()=>{if(token===serial)clearMotion();});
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
  // Touch navigation does not interfere with ordinary vertical page scrolling.
  let startTouch = null, suppressClickUntil = 0;
  stage.addEventListener('touchstart', event => {
    if(event.touches.length===1) startTouch={x:event.touches[0].clientX,y:event.touches[0].clientY};
    else startTouch=null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{startTouch=null;},{passive:true});
  stage.addEventListener('touchend', event => {
    if(!startTouch) return;
    const touch=event.changedTouches[0], dx=touch.clientX-startTouch.x, dy=touch.clientY-startTouch.y;
    startTouch=null;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3) {
      suppressClickUntil=Date.now()+500;
      show(active+(dx<0?1:-1));
    }
  },{passive:true});
  stage.addEventListener('click', event => {
    if(Date.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();}
  },true);
  if(reduce.addEventListener) reduce.addEventListener('change',()=>{if(reduce.matches){serial++;clearMotion();}});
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

/* Original, illustrative project workflows — canvas only, no video downloads.
   No project outputs or private data are represented by these decorative diagrams. */
(() => {
  const covers=[...document.querySelectorAll('.project-cover')];
  if(!covers.length)return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const W=600,H=400, cyan='#78d9ff', violet='#af94ff', ice='#e4efff';
  const rgb=(hex,alpha)=>'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+alpha+')';
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  function round(c,x,y,w,h,r=10){c.beginPath();c.roundRect(x,y,w,h,r);}
  function label(c,x,y,value,size=17,color=ice,align='center',weight=600){
    c.fillStyle=color;c.font=weight+' '+size+'px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(value,x,y);
  }
  function line(c,points,color='#43618d',width=1.5){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function pointOn(points,progress){
    const lens=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
    let distance=clamp(progress)*lens.reduce((a,b)=>a+b,0);
    for(let i=0;i<lens.length;i++){
      if(distance<=lens[i]||i===lens.length-1){const f=lens[i]?distance/lens[i]:0;return [points[i][0]+(points[i+1][0]-points[i][0])*f,points[i][1]+(points[i+1][1]-points[i][1])*f];}
      distance-=lens[i];
    }
    return points[0];
  }
  function dot(c,x,y,r,color,glow=12){
    c.save();c.shadowBlur=glow;c.shadowColor=color;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore();
  }
  function packet(c,points,t,color=cyan,offset=0){
    const phase=((t+offset)%1+1)%1;
    const [x,y]=pointOn(points,phase);
    dot(c,x,y,3.8,color,16);
  }
  function box(c,x,y,w,h,title,sub,accent=cyan,highlight=0){
    const glow=c.createLinearGradient(x,y,x+w,y+h);
    glow.addColorStop(0,rgb(accent,.11+highlight*.10));glow.addColorStop(1,'#0c182e');
    round(c,x,y,w,h,11);c.fillStyle=glow;c.fill();
    c.strokeStyle=rgb(accent,.32+highlight*.42);c.lineWidth=1.3;c.stroke();
    if(sub){label(c,x+w/2,y+h*.39,title,17,ice);label(c,x+w/2,y+h*.70,sub,13,rgb(accent,.93), 'center',500);}
    else label(c,x+w/2,y+h/2,title,17,ice);
  }
  function backdrop(c,accent,t){
    const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0c1a31');bg.addColorStop(.64,'#0b1428');bg.addColorStop(1,'#111731');
    c.fillStyle=bg;c.fillRect(0,0,W,H);
    const halo=c.createRadialGradient(300,185,20,300,185,310);
    halo.addColorStop(0,rgb(accent,.11));halo.addColorStop(1,rgb(accent,0));c.fillStyle=halo;c.fillRect(0,0,W,H);
    c.fillStyle='#809ac52a';
    for(let x=18;x<W;x+=24)for(let y=18;y<H;y+=24){c.beginPath();c.arc(x,y,.8,0,Math.PI*2);c.fill();}
    // A restrained inner frame, consistent across the four illustrations.
    round(c,15,15,W-30,H-30,15);c.strokeStyle='#7898cc23';c.lineWidth=1;c.stroke();
  }
  function business(c,t){
    backdrop(c,cyan,t);
    const xs=[88,230,370,512], names=['Market','Legal','Technical','Strategy'], colors=[cyan,violet,cyan,violet];
    const phase=t/4.5;
    for(let i=0;i<4;i++){
      const upper=[[300,91],[300,125],[xs[i],125],[xs[i],166]];
      const lower=[[xs[i],225],[xs[i],267],[300,267],[300,308]];
      line(c,upper,rgb(colors[i],.43));line(c,lower,rgb(colors[i],.40));
      packet(c,upper,phase,colors[i],i*.105);
      packet(c,lower,phase,colors[i],.54+i*.12);
      box(c,xs[i]-58,166,116,59,names[i],null,colors[i],.5+.5*Math.sin(t*1.6+i));
    }
    box(c,205,39,190,52,'Business idea',null,cyan,.45);
    dot(c,300,125,4.5,cyan);
    dot(c,300,267,4.7,violet);
    box(c,194,308,212,59,'Structured report','Synthesis',violet,.55+.35*Math.sin(t*1.5));
  }
  function rag(c,t){
    backdrop(c,violet,t);
    const graph=[[70,156],[107,135],[144,156],[144,200],[107,221],[70,200],[181,135],[218,156],[218,200],[181,221]];
    const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[7,8],[8,9],[9,3]];
    edges.forEach(([a,b])=>line(c,[graph[a],graph[b]],'#6c9cce9b',2.2));
    graph.forEach(([x,y],i)=>{dot(c,x,y,i===6||i===8?6.6:5.2,i===6||i===8?violet:cyan,7+5*Math.sin(t*1.4+i));});
    label(c,144,102,'Molecular graph',17);
    label(c,144,254,'Atoms & bonds',14,'#9db4d4','center',500);
    const route=[[231,177],[264,177],[264,177],[290,177]];
    line(c,route,'#7fa8f4a8',1.8);packet(c,route,t/2.3,cyan);
    for(let k=0;k<4;k++){
      const y=114+k*44;
      const selected=k===Math.floor((t/1.5)%4);
      round(c,290,y,100,34,8);c.fillStyle=selected?'#59478b55':'#162741';c.fill();c.strokeStyle=selected?violet:'#47608a';c.lineWidth=1.2;c.stroke();
      for(let j=0;j<6;j++){const h=5+((k*13+j*7)%17);round(c,300+j*12,y+17-h/2,6,h,2);c.fillStyle=selected?'#c6adff':'#708dc1';c.fill();}
    }
    label(c,340,86,'FAISS index',17);
    label(c,340,310,'Similar examples',14,'#b4a1ef','center',500);
    const retr=[[395,187],[420,187],[420,187],[440,187]];
    line(c,retr,'#a394e5a5',1.8);packet(c,retr,t/2.3,violet,.5);
    round(c,440,120,125,137,12);c.fillStyle='#172745';c.fill();c.strokeStyle='#8c8ed1';c.lineWidth=1.3;c.stroke();
    label(c,502,146,'Caption',18);
    for(let i=0;i<5;i++){
      const w=[87,72,86,57,76][i], pulse=.45+.45*Math.sin(t*1.1-i*.52);
      round(c,458,173+i*14,w,5,2);c.fillStyle=rgb(i%2?violet:cyan,.28+clamp(pulse)*.62);c.fill();
    }
    label(c,502,278,'Generation',14,'#a4b9e8','center',500);
    line(c,[[110,340],[490,340]],'#33496e',1);
    packet(c,[[110,340],[490,340]],t/4,cyan);
    label(c,300,362,'Retrieve context  →  Generate text',14,'#b3c9e8','center',500);
  }
  function sae(c,t){
    backdrop(c,violet,t);
    label(c,122,77,'Hidden states',17);
    label(c,300,77,'Sparse features',17);
    label(c,478,77,'Steered state',17);
    const active=[1,4,7], leftX=122, rightX=478, cy=193;
    for(let r=0;r<6;r++){
      for(let j=0;j<5;j++){
        const f=.24+.64*(.5+.5*Math.sin(r*.8+j*.9+t*1.8));
        round(c,66+j*24,130+r*24,15,15,3);c.fillStyle=rgb(cyan,f);c.fill();
        round(c,426+j*24,130+r*24,15,15,3);c.fillStyle=rgb(violet,f*.85+.12);c.fill();
      }
    }
    for(let i=0;i<9;i++){
      const y=112+i*23, lit=active.includes(i);
      if(lit){
        const p1=[[184,cy],[222,cy],[262,y]];
        const p2=[[338,y],[378,cy],[416,cy]];
        line(c,p1,rgb(cyan,.45),1.5);line(c,p2,rgb(violet,.45),1.5);
        packet(c,p1,t/3,cyan,i*.07);packet(c,p2,t/3,violet,i*.07+.4);
      }
      round(c,262,y-7,76,14,4);c.fillStyle=lit?rgb(violet,.13):'#263351';c.fill();
      c.strokeStyle=lit?'#a48bea88':'#61739335';c.lineWidth=1;c.stroke();
      if(lit){
        const level=42+17*Math.sin(t*1.75+i);
        round(c,265,y-4,level,8,2);c.fillStyle=i===4?cyan:violet;c.fill();dot(c,344,y,3.2,i===4?cyan:violet);
      }
    }
    label(c,leftX,304,'Encoder input',14,'#99c5e7','center',500);
    label(c,300,336,'Selected latent activations',15,'#c7b9ff','center',500);
    label(c,rightX,304,'Decoder output',14,'#bcb2ee','center',500);
    line(c,[[205,352],[395,352]],'#54659778',1);
  }
  function mcp(c,t){
    backdrop(c,cyan,t);
    label(c,164,50,'Environment map',17);
    const rooms=[[75,104],[165,104],[255,104],[75,192],[165,192],[255,192],[75,280],[165,280],[255,280]];
    const edges=[[0,1],[1,2],[0,3],[1,4],[3,4],[4,5],[3,6],[4,7],[7,8],[5,8]];
    const route=[0,1,4,3,6,3,4,7,8,5,4,1,0].map(i=>rooms[i]);
    edges.forEach(([a,b])=>line(c,[rooms[a],rooms[b]],'#4b6c92',2));
    rooms.forEach(([x,y],i)=>{round(c,x-23,y-20,46,40,9);c.fillStyle=i===8?'#61448358':'#182b42';c.fill();c.strokeStyle=i===8?violet:'#719ac4a2';c.lineWidth=1.4;c.stroke();if(i===8)dot(c,x,y,4.5,violet);});
    const p=(t/11)%1, trail=pointOn(route,p);
    for(let j=8;j>=1;j--){const a=Math.max(0,p-j*.004);const q=pointOn(route,a);dot(c,q[0],q[1],3.2,rgb(cyan,(9-j)*.08),5);}
    dot(c,trail[0],trail[1],7,cyan,20);dot(c,trail[0],trail[1],2.7,'#eafaff',2);
    label(c,165,337,'Agent exploration',14,'#a7cae8','center',500);
    line(c,[[306,71],[306,329]],'#40577888',1);
    label(c,448,50,'ReAct + MCP',17);
    const steps=['Reason','Act via MCP','Observe','Update memory'];
    const stepNow=Math.floor(t/1.6)%4;
    for(let i=0;i<steps.length;i++){
      const y=85+i*65;
      if(i<3){const p=[[448,y+44],[448,y+65]];line(c,p,'#577bb8',1.6);if(i===stepNow)packet(c,p,t/1.6,cyan);}
      box(c,347,y,202,44,steps[i],null,i===1||i===3?violet:cyan,i===stepNow?1:0);
      if(i===stepNow)dot(c,360,y+22,3.5,cyan,12);
    }
    line(c,[[549,302],[571,302],[571,107],[549,107]],'#987fce77',1.4);
    packet(c,[[549,302],[571,302],[571,107],[549,107]],t/6.4,violet);
    label(c,448,337,'Reason and act repeatedly',14,'#aebbe2','center',500);
  }
  const scenes=[business,rag,sae,mcp];
  const items=[];
  let frame=0,last=0;
  function paint(item,time){
    if(!item.width||!item.height)return;
    const {ctx,canvas}=item;
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    item.scene(ctx,time);
  }
  function resize(item){
    const box=item.cover.getBoundingClientRect();
    const dpr=Math.min(window.devicePixelRatio||1,2);
    item.width=box.width;item.height=box.height;
    item.canvas.width=Math.max(1,Math.round(box.width*dpr));
    item.canvas.height=Math.max(1,Math.round(box.height*dpr));
    paint(item,item.elapsed);
  }
  function tick(now){
    frame=0;
    if(document.hidden||reduce.matches)return;
    const dt=last?Math.min((now-last)/1000,.1):0;last=now;
    let any=false;
    for(const item of items)if(item.visible){any=true;item.elapsed+=dt;paint(item,item.elapsed);}
    if(any)frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(frame){cancelAnimationFrame(frame);frame=0;}
    last=0;
    if(reduce.matches){items.forEach(item=>{item.elapsed=.9;paint(item,item.elapsed);});return;}
    if(!document.hidden&&items.some(item=>item.visible))frame=requestAnimationFrame(tick);
  }
  covers.forEach((cover,i)=>{
    const scene=scenes[i];if(!scene)return;
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    if(!ctx||typeof ctx.roundRect!=='function')return; // preserve the still illustration on older browsers
    canvas.setAttribute('aria-hidden','true');cover.append(canvas);
    const item={cover,canvas,ctx,scene,visible:!('IntersectionObserver' in window),elapsed:.9+i*.35,width:0,height:0};
    items.push(item);resize(item);
    if('ResizeObserver' in window)new ResizeObserver(()=>resize(item)).observe(cover);
    else window.addEventListener('resize',()=>resize(item),{passive:true});
  });
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{const item=items.find(item=>item.cover===entry.target);if(item)item.visible=entry.isIntersecting;});sync();
    },{threshold:.04});
    items.forEach(item=>observer.observe(item.cover));
  }
  document.addEventListener('visibilitychange',sync);
  if(reduce.addEventListener)reduce.addEventListener('change',sync);
  sync();
})();
