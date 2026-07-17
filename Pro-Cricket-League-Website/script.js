/* ============================================================
   PRO CRICKET LEAGUE — Behavior
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* teams list doubled up for seamless infinite marquees */
  const MARQUEE_TEAMS = TEAMS.concat(TEAMS);

  /* ---------------- preloader ---------------- */
  window.addEventListener('load', () => {
    setTimeout(() => document.getElementById('preloader').classList.add('hide'), 500);
  });
  setTimeout(() => document.getElementById('preloader')?.classList.add('hide'), 2500);

  /* ---------------- custom cursor ---------------- */
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  const glow = document.querySelector('.mouse-glow');
  let mx = window.innerWidth/2, my = window.innerHeight/2, rx = mx, ry = my;
  const isTouch = matchMedia('(hover:none), (pointer:coarse)').matches;

  if(!isTouch){
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx+'px'; dot.style.top = my+'px';
      glow.style.setProperty('--mx', mx+'px');
      glow.style.setProperty('--my', my+'px');
    });
    (function loop(){
      rx += (mx-rx)*0.15; ry += (my-ry)*0.15;
      ring.style.left = rx+'px'; ring.style.top = ry+'px';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, .team-card, .logo-orb, .jersey-card, .flip-card, .reel-card').forEach(el=>{
      el.addEventListener('mouseenter', ()=> ring.classList.add('hover'));
      el.addEventListener('mouseleave', ()=> ring.classList.remove('hover'));
    });
  } else {
    document.body.classList.add('no-cursor-support');
  }

  /* ---------------- mobile menu ---------------- */
  const navBurger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');
  navBurger.addEventListener('click', ()=>{
    navBurger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{ navBurger.classList.remove('open'); mobileMenu.classList.remove('open'); });
  });
  document.getElementById('openRegisterMobile').addEventListener('click', ()=>{
    navBurger.classList.remove('open'); mobileMenu.classList.remove('open');
    document.getElementById('registerModal').classList.add('open');
  });

  /* ---------------- navbar scroll state ---------------- */
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  /* ---------------- scroll reveal ---------------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold:0.15 });
  revealEls.forEach(el=>io.observe(el));

  /* ---------------- hero particles (canvas) ---------------- */
  const pCanvas = document.getElementById('hero-particles');
  const pCtx = pCanvas.getContext('2d');
  let particles = [];
  function sizeCanvas(){
    pCanvas.width = pCanvas.offsetWidth * devicePixelRatio;
    pCanvas.height = pCanvas.offsetHeight * devicePixelRatio;
  }
  function initParticles(){
    sizeCanvas();
    const count = Math.min(90, Math.floor(pCanvas.offsetWidth/14));
    particles = Array.from({length:count}, () => ({
      x: Math.random()*pCanvas.width,
      y: Math.random()*pCanvas.height,
      r: (Math.random()*1.6+0.4) * devicePixelRatio,
      vy: (Math.random()*0.35+0.1) * devicePixelRatio,
      vx: (Math.random()-0.5)*0.15 * devicePixelRatio,
      a: Math.random()*0.5+0.15,
      hue: Math.random()>0.6 ? '212,175,55' : (Math.random()>0.5 ? '0,183,168':'0,200,255')
    }));
  }
  function animateParticles(){
    pCtx.clearRect(0,0,pCanvas.width,pCanvas.height);
    particles.forEach(p=>{
      p.y -= p.vy; p.x += p.vx;
      if(p.y < -10) p.y = pCanvas.height+10;
      if(p.x < -10) p.x = pCanvas.width+10;
      if(p.x > pCanvas.width+10) p.x = -10;
      pCtx.beginPath();
      pCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
      pCtx.fillStyle = `rgba(${p.hue},${p.a})`;
      pCtx.fill();
    });
    requestAnimationFrame(animateParticles);
  }
  initParticles(); animateParticles();
  window.addEventListener('resize', initParticles);

  /* ---------------- trophy float + tilt ---------------- */
  (function initTrophy(){
    const trophy = document.getElementById('trophy-img');
    const bgVid  = document.querySelector('.hero-bg-video');
    bgVid?.play?.().catch(()=>{});
    if(!trophy) return;
    let targetRotY = 0, curRotY = 0;
    window.addEventListener('mousemove', (e)=>{
      targetRotY = ((e.clientX / window.innerWidth) - 0.5) * 18;
    });
    function tick(t){
      curRotY += (targetRotY - curRotY) * 0.06;
      const floatY = Math.sin(t*0.0009) * 14;
      const tiltZ = Math.sin(t*0.0009) * 1.2;
      trophy.style.transform = `translateY(${floatY}px) rotateY(${curRotY}deg) rotate(${tiltZ}deg)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* ---------------- helpers ---------------- */
  function swatchesHTML(colors){
    return colors.map(c=>`<span class="swatch" style="background:${c}"></span>`).join('');
  }
  function hexToRgba(hex, a){
    const h = hex.replace('#','');
    const r = parseInt(h.substring(0,2),16), g = parseInt(h.substring(2,4),16), b = parseInt(h.substring(4,6),16);
    return `rgba(${r},${g},${b},${a})`;
  }

  /* ---------------- render team grid ---------------- */
  const teamGrid = document.getElementById('teamGrid');
  TEAMS.forEach(team=>{
    const card = document.createElement('div');
    card.className = 'team-card reveal';
    card.style.setProperty('--team-a', team.colors[0]);
    card.style.setProperty('--team-b', team.colors[2] || team.colors[1]);
    card.innerHTML = `
      <div class="team-card-logo"><img src="${team.logo}" alt="${team.name} crest" loading="lazy"></div>
      <h3>${team.name}</h3>
      <div class="team-city">${team.city}</div>
      <div class="team-motto">"${team.motto}"</div>
      <div class="team-captain">${team.captain}</div>
      <div class="swatches">${swatchesHTML(team.colors)}</div>
      <button class="btn btn-ghost view-details" data-id="${team.id}">View Details</button>
    `;
    teamGrid.appendChild(card);
    io.observe(card);
  });

  /* ---------------- jersey reveal films ---------------- */
  const reelTrack = document.getElementById('reelTrack');
  const videoModal = document.getElementById('videoModal');
  const videoModalPlayer = document.getElementById('videoModalPlayer');
  const videoModalLogo = document.getElementById('videoModalLogo');
  const videoModalName = document.getElementById('videoModalName');
  const videoModalCity = document.getElementById('videoModalCity');
  const playIconSVG = `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`;

  MARQUEE_TEAMS.forEach(team=>{
    const card = document.createElement('div');
    card.className = 'reel-card';
    card.dataset.id = team.id;
    card.innerHTML = `
      <img class="reel-poster" src="${team.poster}" alt="${team.name} jersey reveal" loading="lazy">
      <video muted loop playsinline preload="none" src="${team.video}"></video>
      <div class="reel-badge"><img src="${team.logo}" alt="">${team.short}</div>
      <div class="reel-play">${playIconSVG}</div>
      <div class="reel-info">
        <h4>${team.name}</h4>
        <span>Reveal Film</span>
      </div>
    `;
    reelTrack.appendChild(card);

    const vid = card.querySelector('video');
    if(!isTouch){
      card.addEventListener('mouseenter', ()=>{
        card.classList.add('previewing');
        vid.currentTime = 0;
        vid.play().catch(()=>{});
      });
      card.addEventListener('mouseleave', ()=>{
        card.classList.remove('previewing');
        vid.pause();
      });
    }
    card.addEventListener('click', ()=> openVideoModal(team));
  });

  function openVideoModal(team){
    videoModalPlayer.src = team.video;
    videoModalPlayer.poster = team.poster;
    videoModalLogo.src = team.logo;
    videoModalLogo.alt = team.name;
    videoModalName.textContent = team.name;
    videoModalCity.textContent = team.city + ' \u00B7 Jersey Reveal';
    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    videoModalPlayer.currentTime = 0;
    videoModalPlayer.play().catch(()=>{});
  }
  function closeVideoModal(){
    videoModal.classList.remove('open');
    document.body.style.overflow = '';
    videoModalPlayer.pause();
    videoModalPlayer.removeAttribute('src');
    videoModalPlayer.load();
  }
  document.getElementById('videoModalClose').addEventListener('click', closeVideoModal);
  videoModal.addEventListener('click', (e)=>{ if(e.target === videoModal) closeVideoModal(); });

  /* ---------------- jersey gallery ---------------- */
  const jerseyGrid = document.getElementById('jerseyGrid');
  MARQUEE_TEAMS.forEach(team=>{
    const card = document.createElement('div');
    card.className = 'jersey-card';
    card.innerHTML = `
      <div class="jersey-spot"></div>
      <div class="jersey-frame">
        <img src="${team.jersey}" alt="${team.name} jersey" loading="lazy">
        <div class="jersey-reflect" style="background-image:url('${team.jersey}'); background-size:cover; background-position:center;"></div>
      </div>
      <div class="jersey-team-row"><img src="${team.logo}" alt=""><h4>${team.short}</h4></div>
      <div class="jersey-city">${team.city}</div>
      <a class="btn btn-gold btn-sm" href="${team.jersey}" download="${team.id}-jersey.webp">Download Poster</a>
    `;
    jerseyGrid.appendChild(card);
  });

  /* ---------------- logo gallery ---------------- */
  const logoGrid = document.getElementById('logoGrid');
  const logoModal = document.getElementById('logoModal');
  const logoModalImg = document.getElementById('logoModalImg');
  MARQUEE_TEAMS.forEach(team=>{
    const wrap = document.createElement('div');
    wrap.className = 'logo-item';
    wrap.innerHTML = `
      <div class="logo-orb" data-src="${team.logo}" data-name="${team.name}">
        <img src="${team.logo}" alt="${team.name} crest" loading="lazy">
      </div>
      <div class="logo-orb-label">${team.short}</div>
    `;
    logoGrid.appendChild(wrap);
  });
  logoGrid.addEventListener('click', (e)=>{
    const orb = e.target.closest('.logo-orb');
    if(!orb) return;
    logoModalImg.src = orb.dataset.src;
    logoModalImg.alt = orb.dataset.name;
    logoModal.classList.add('open');
  });
  document.getElementById('logoModalClose').addEventListener('click', ()=> logoModal.classList.remove('open'));
  logoModal.addEventListener('click', (e)=>{ if(e.target === logoModal) logoModal.classList.remove('open'); });

  /* ---------------- teams slider ---------------- */
  const sliderTrack = document.getElementById('sliderTrack');
  const sliderHTML = TEAMS.map(team=>`
    <div class="slide-card">
      <div class="sc-logo"><img src="${team.logo}" alt="${team.name}" loading="lazy"></div>
      <div class="sc-jersey"><img src="${team.jersey}" alt="" loading="lazy"></div>
      <h5>${team.short}</h5>
    </div>
  `).join('');
  sliderTrack.innerHTML = sliderHTML + sliderHTML; // duplicate for seamless loop

  /* ---------------- sponsors ---------------- */
  const sponsorTrack = document.getElementById('sponsorTrack');
  const sponsorHTML = SPONSORS.map(name=>`<div class="sponsor-badge">${name}</div>`).join('');
  sponsorTrack.innerHTML = sponsorHTML + sponsorHTML;

  /* ---------------- featured team ---------------- */
  const featuredTabs = document.getElementById('featuredTabs');
  const featuredContent = document.getElementById('featuredContent');
  const featuredPanel = document.getElementById('featuredPanel');

  function renderFeatured(team){
    featuredPanel.style.background = `radial-gradient(1200px 600px at 15% 10%, ${hexToRgba(team.colors[0],0.35)}, transparent 60%), radial-gradient(900px 600px at 90% 90%, ${hexToRgba(team.colors[2]||team.colors[1],0.28)}, transparent 60%)`;
    featuredContent.innerHTML = `
      <div class="featured-visual" style="--fx-glow:${hexToRgba(team.colors[1]||team.colors[0],0.4)}">
        <img class="f-jersey" src="${team.jersey}" alt="${team.name} jersey">
        <div class="f-logo-badge"><img src="${team.logo}" alt="${team.name} crest"></div>
      </div>
      <div class="featured-body">
        <span class="eyebrow">${team.city}</span>
        <h3>${team.name}</h3>
        <div class="f-motto">"${team.motto}"</div>
        <p>${team.description}</p>
        <div class="swatches">${swatchesHTML(team.colors)}</div>
        <button class="btn btn-gold view-details" data-id="${team.id}">View Full Profile</button>
      </div>
    `;
    [...featuredTabs.children].forEach(t=> t.classList.toggle('active', t.dataset.id===team.id));
  }

  TEAMS.forEach((team,i)=>{
    const tab = document.createElement('button');
    tab.className = 'featured-tab' + (i===0 ? ' active':'');
    tab.textContent = team.short;
    tab.dataset.id = team.id;
    tab.addEventListener('click', ()=>{ renderFeatured(team); resetAutoRotate(); });
    featuredTabs.appendChild(tab);
  });
  renderFeatured(TEAMS[0]);

  let featuredIdx = 0, autoRotateTimer;
  function autoRotate(){
    featuredIdx = (featuredIdx+1) % TEAMS.length;
    renderFeatured(TEAMS[featuredIdx]);
  }
  function startAutoRotate(){ autoRotateTimer = setInterval(autoRotate, 6500); }
  function resetAutoRotate(){ clearInterval(autoRotateTimer); featuredIdx = TEAMS.findIndex(t=>t.id===[...featuredTabs.children].find(c=>c.classList.contains('active'))?.dataset.id); startAutoRotate(); }
  startAutoRotate();
  featuredPanel.addEventListener('mouseenter', ()=>clearInterval(autoRotateTimer));
  featuredPanel.addEventListener('mouseleave', startAutoRotate);

  /* ---------------- team detail overlay ---------------- */
  const detailOverlay = document.getElementById('detailOverlay');
  const detailInner = document.getElementById('detailInner');

  function openDetail(id){
    const team = TEAMS.find(t=>t.id===id);
    if(!team) return;
    detailOverlay.style.setProperty('--dt-a', hexToRgba(team.colors[0], 0.32));
    detailOverlay.style.setProperty('--dt-b', hexToRgba(team.colors[2]||team.colors[1], 0.24));
    detailOverlay.style.setProperty('--dt-glow', hexToRgba(team.colors[1]||team.colors[0], 0.45));
    detailInner.innerHTML = `
      <div class="detail-top">
        <div class="detail-logo-wrap">
          <div class="detail-logo-glow"></div>
          <img src="${team.logo}" alt="${team.name} crest">
        </div>
        <div class="detail-title">
          <span class="eyebrow">${team.city} · Franchise</span>
          <h2>${team.name}</h2>
          <div class="d-city">Home Ground — ${team.ground}</div>
          <div class="d-motto">"${team.motto}"</div>
          <p>${team.description}</p>
          <div class="swatches">${swatchesHTML(team.colors)}</div>
        </div>
      </div>

      <div class="jersey-flip-zone">
        <div class="section-head" style="margin-bottom:30px;">
          <span class="eyebrow">Official Jersey</span>
        </div>
        <div class="flip-wrap">
          <div class="flip-card" id="flipCard">
            <div class="flip-inner">
              <div class="flip-face flip-front"><img src="${team.jersey}" alt="${team.name} jersey"></div>
              <div class="flip-face flip-back">
                <div class="fb-crest"><img src="${team.logo}" alt=""></div>
                <h4>${team.short}</h4>
                <p>${team.captain}<br>${team.ground}</p>
                <p style="color:var(--gold); font-style:italic;">"${team.motto}"</p>
              </div>
            </div>
          </div>
          <span class="flip-hint">Tap jersey to view crest details</span>
        </div>
      </div>

      <div class="detail-grid-2">
        <div class="detail-block">
          <h4>Franchise Info</h4>
          <div class="info-row"><span>Captain</span><span>${team.captain}</span></div>
          <div class="info-row"><span>City</span><span>${team.city}</span></div>
          <div class="info-row"><span>Home Ground</span><span>${team.ground}</span></div>
          <div class="info-row"><span>Founded</span><span>2026</span></div>
        </div>
        <div class="detail-block">
          <h4>Franchise Highlights</h4>
          <ul class="highlight-list">
            ${team.highlights.map(h=>`<li>${h}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="detail-block detail-sponsors">
        <h4>Franchise Partners</h4>
        <div class="sponsor-row">
          ${SPONSORS.slice(0,4).map(s=>`<div class="sponsor-mini">${s}</div>`).join('')}
        </div>
      </div>
    `;
    document.getElementById('flipCard').addEventListener('click', function(){ this.classList.toggle('flipped'); });
    detailOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    detailOverlay.scrollTop = 0;
  }

  document.addEventListener('click', (e)=>{
    const btn = e.target.closest('.view-details');
    if(btn) openDetail(btn.dataset.id);
  });
  document.getElementById('detailClose').addEventListener('click', ()=>{
    detailOverlay.classList.remove('open');
    document.body.style.overflow = '';
  });

  /* ---------------- register modal ---------------- */
  const registerModal = document.getElementById('registerModal');
  const regTeamSelect = document.getElementById('regTeam');
  TEAMS.forEach(t=>{
    const opt = document.createElement('option');
    opt.value = t.id; opt.textContent = t.name;
    regTeamSelect.appendChild(opt);
  });
  function openRegister(){ registerModal.classList.add('open'); }
  function closeRegister(){ registerModal.classList.remove('open'); }
  document.getElementById('openRegisterTop').addEventListener('click', openRegister);
  document.getElementById('openRegisterHero').addEventListener('click', openRegister);
  document.getElementById('registerClose').addEventListener('click', closeRegister);
  registerModal.addEventListener('click', (e)=>{ if(e.target===registerModal) closeRegister(); });
  document.getElementById('regForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    document.getElementById('registerForm').style.display='none';
    document.getElementById('regSuccess').classList.add('show');
  });
  document.getElementById('regDone').addEventListener('click', ()=>{
    closeRegister();
    setTimeout(()=>{
      document.getElementById('registerForm').style.display='';
      document.getElementById('regSuccess').classList.remove('show');
      document.getElementById('regForm').reset();
    }, 400);
  });

  /* ---------------- privacy modal ---------------- */
  const privacyModal = document.getElementById('privacyModal');
  document.getElementById('privacyLink').addEventListener('click', (e)=>{ e.preventDefault(); privacyModal.classList.add('open'); });
  document.getElementById('privacyClose').addEventListener('click', ()=> privacyModal.classList.remove('open'));
  privacyModal.addEventListener('click', (e)=>{ if(e.target===privacyModal) privacyModal.classList.remove('open'); });

  /* ---------------- esc key closes overlays ---------------- */
  window.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape'){
      detailOverlay.classList.remove('open'); document.body.style.overflow='';
      logoModal.classList.remove('open');
      registerModal.classList.remove('open');
      privacyModal.classList.remove('open');
      if(videoModal.classList.contains('open')) closeVideoModal();
    }
  });

  /* ---------------- GSAP scroll parallax (progressive enhancement) ---------------- */
  if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    gsap.to('.smoke-blob', {
      y: -60, ease:'none',
      scrollTrigger: { trigger:'.hero', start:'top top', end:'bottom top', scrub:true }
    });
    gsap.utils.toArray('.jersey-card, .team-card').forEach((el, i)=>{
      gsap.fromTo(el, { y: 30 }, {
        y:0, ease:'power2.out', duration:1,
        scrollTrigger:{ trigger: el, start:'top 92%' }
      });
    });
  }

});
