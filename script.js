/* Shared behavior for every page. Runs after the whole page (including
   any per-page inline script that builds cards/photos) has parsed. */
window.addEventListener('DOMContentLoaded', function(){

  /* ---------- mobile nav toggle ---------- */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if(navToggle && navLinks){
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      navToggle.classList.toggle('active');
    });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
    }));
  }

  /* ---------- envelope intro (index page only) ---------- */
  const envelope = document.getElementById('envelope');
  const envelopeScreen = document.getElementById('envelope-screen');
  if(envelope && envelopeScreen){
    envelope.addEventListener('click', () => {
      if(envelope.classList.contains('open')) return;
      envelope.classList.add('open');
      setTimeout(() => {
        envelopeScreen.classList.add('hidden');
        document.body.classList.remove('locked');
      }, 1300);
    });
  }

  /* ---------- scroll reveal ---------- */
  const revealTargets = document.querySelectorAll('.reveal, .polaroid');
  if(revealTargets.length){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealTargets.forEach(el => io.observe(el));
  }

  /* ---------- gallery lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  if(lightbox){
    const lightboxImg = document.getElementById('lightbox-img');
    document.querySelectorAll('.polaroid[data-src]').forEach(card => {
      card.addEventListener('click', () => {
        const img = card.querySelector('img');
        if(img && img.complete && img.naturalWidth === 0) return; // placeholder, skip
        lightboxImg.src = card.dataset.src;
        lightboxImg.alt = card.dataset.caption || '';
        lightbox.classList.add('active');
      });
    });
    const closeBtn = document.getElementById('lightbox-close');
    if(closeBtn) closeBtn.addEventListener('click', () => lightbox.classList.remove('active'));
    lightbox.addEventListener('click', (e) => {
      if(e.target === lightbox) lightbox.classList.remove('active');
    });
  }

  /* ---------- ambient firefly canvas (every page) ---------- */
  const canvas = document.getElementById('fireflies');
  if(canvas){
    const ctx = canvas.getContext('2d');
    let w, h, flies = [];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize(){
      w = canvas.width = window.innerWidth;
      h = canvas.height = document.documentElement.scrollHeight;
    }
    window.addEventListener('resize', resize);
    window.addEventListener('load', resize);
    resize();

    const flyCount = Math.min(45, Math.floor((window.innerWidth * window.innerHeight) / 26000));
    for(let i = 0; i < flyCount; i++){
      flies.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 1.8,
        baseAlpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        speed: 0.15 + Math.random() * 0.35,
        driftX: (Math.random() - 0.5) * 0.4,
        hueGold: Math.random() > 0.5
      });
    }

    function animate(t){
      ctx.clearRect(0, 0, w, h);
      flies.forEach(f => {
        f.y -= f.speed * 0.3;
        f.x += Math.sin(t / 2000 + f.phase) * f.driftX;
        if(f.y < -10){ f.y = h + 10; f.x = Math.random() * w; }
        const twinkle = f.baseAlpha * (0.5 + 0.5 * Math.sin(t / 900 + f.phase * 3));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.hueGold
          ? `rgba(216,167,92,${twinkle})`
          : `rgba(226,143,160,${twinkle})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = f.hueGold ? 'rgba(216,167,92,0.8)' : 'rgba(226,143,160,0.8)';
        ctx.fill();
      });
      if(!reduceMotion) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

});
