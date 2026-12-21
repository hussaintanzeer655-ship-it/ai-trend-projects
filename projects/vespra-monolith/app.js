(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MODES = {
    red: {
      kicker: 'SURFACE & COLLAGEN FOCUS',
      title: '660nm Crimson Band',
      desc: 'Absorbed efficiently in dermal layers for evening skin renewal and calm ambient warmth without harsh glare.',
      irradiance: '142 mW/cm²',
      session: '10 MIN',
      peakLabel: 'PEAK 660NM',
      stroke: '#ff5c2b',
      path: 'M 0 190 C 120 190, 170 40, 260 40 C 350 40, 410 190, 600 190',
    },
    nir: {
      kicker: 'DEEP RECOVERY & MUSCLE',
      title: '850nm Near-Infrared',
      desc: 'Penetrates beyond the surface to support post-training cellular recovery with minimal visible brightness.',
      irradiance: '168 mW/cm²',
      session: '12 MIN',
      peakLabel: 'PEAK 850NM',
      stroke: '#ff3314',
      path: 'M 0 192 C 210 192, 330 34, 430 34 C 505 34, 545 192, 600 192',
    },
    dusk: {
      kicker: 'CIRCADIAN WIND-DOWN',
      title: '2200K Ember Fade',
      desc: 'Ultra-warm zero-blue ambient dusk profile that tapers softly over 20 minutes to signal evening rest.',
      irradiance: '38 mW/cm²',
      session: '20 MIN',
      peakLabel: 'PEAK 2200K EMBER',
      stroke: '#ff9642',
      path: 'M 0 186 C 95 186, 155 78, 295 72 C 425 68, 495 170, 600 186',
    },
  };

  function setupSpectrumTabs() {
    const buttons = document.querySelectorAll('.mode-btn');
    const waveLine = document.getElementById('wave-line');
    const waveArea = document.getElementById('wave-area');
    const peakLabel = document.getElementById('wave-peak-label');
    const kicker = document.getElementById('mode-kicker');
    const title = document.getElementById('mode-title');
    const desc = document.getElementById('mode-desc');
    const irradiance = document.getElementById('mode-irradiance');
    const session = document.getElementById('mode-session');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = MODES[btn.dataset.mode];
        if (!preset) return;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        kicker.textContent = preset.kicker;
        title.textContent = preset.title;
        desc.textContent = preset.desc;
        irradiance.textContent = preset.irradiance;
        session.textContent = preset.session;
        peakLabel.textContent = preset.peakLabel;
        waveLine.setAttribute('d', preset.path);
        waveLine.setAttribute('stroke', preset.stroke);
        waveArea.setAttribute('d', `${preset.path} L 600 220 L 0 220 Z`);
      });
    });
  }

  function setupPhotonCanvas() {
    const canvas = document.getElementById('photon-canvas');
    if (!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.2,
      vy: 0.00018 + Math.random() * 0.00045,
      vx: (Math.random() - 0.5) * 0.0002,
      alpha: 0.18 + Math.random() * 0.45,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 96, 40, ${p.alpha})`;
        ctx.fill();
      }
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }

  function setupCinematicScroll() {
    if (prefersReduced || !window.gsap || !window.ScrollTrigger) return;
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-word-back', { y: 40, opacity: 0, duration: 0.95, ease: 'power3.out' });
    gsap.from('#hero-monolith', { y: 36, scale: 0.92, opacity: 0, duration: 1.05, delay: 0.12, ease: 'power3.out' });
    gsap.from('.hero-word-front', { y: 50, opacity: 0, duration: 0.95, delay: 0.22, ease: 'power3.out' });

    gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
    })
      .to('.hero-word-back', { xPercent: -14, yPercent: 18, ease: 'none' }, 0)
      .to('.hero-word-front', { xPercent: 14, yPercent: -12, ease: 'none' }, 0)
      .to('#hero-monolith', { rotation: 16, y: -56, scale: 1.08, ease: 'none' }, 0)
      .to('.hero-aura', { scale: 1.32, y: -40, ease: 'none' }, 0);

    const beats = gsap.utils.toArray('.story-beat');
    const maskWord = document.querySelector('.story-mask-word');
    const setActiveBeat = (idx) => {
      beats.forEach((beat, i) => {
        beat.classList.toggle('is-active', i === idx);
        beat.style.opacity = i === idx ? '1' : '0.45';
      });
      if (maskWord && beats[idx]) maskWord.textContent = beats[idx].dataset.word || 'PHOTONIC';
    };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 860px)', () => {
      setActiveBeat(0);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.story-pin',
          start: 'top 10%',
          end: '+=210%',
          pin: true,
          scrub: 1,
          onUpdate: (self) => {
            const idx = Math.min(beats.length - 1, Math.floor(self.progress * beats.length));
            setActiveBeat(idx);
          },
        },
      });
      tl.to('.monolith-body', { rotation: -16, scale: 1.06, ease: 'none' }, 0)
        .to('.chassis-ring', { rotation: 110, ease: 'none' }, 0)
        .to('.story-mask-word', { xPercent: -24, ease: 'none' }, 0)
        .to('.monolith-body', { rotation: 18, scale: 1.12, ease: 'none' }, 0.5)
        .to('.chassis-ring', { rotation: 240, ease: 'none' }, 0.5)
        .to('.emitter-core', { fill: '#ff8a3d', ease: 'none' }, 0.5)
        .to('.story-aura', { scale: 1.24, transformOrigin: '190px 210px', ease: 'none' }, 0.5);
    });

    mm.add('(max-width: 859px)', () => {
      gsap.to('.monolith-body', {
        rotation: 14,
        ease: 'none',
        scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });

    gsap.timeline({
      scrollTrigger: { trigger: '.spectrum', start: 'top 85%', end: 'bottom 30%', scrub: 1 },
    })
      .fromTo('.slide-left', { xPercent: -8 }, { xPercent: 5, ease: 'none' }, 0)
      .fromTo('.slide-right', { xPercent: 10 }, { xPercent: -6, ease: 'none' }, 0);

    gsap.from('.spec-card', {
      y: 34,
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.specs-grid', start: 'top 82%', once: true },
    });

    gsap.from('.footer-giant', {
      y: 44,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: 'footer', start: 'top 85%', once: true },
    });
  }

  setupSpectrumTabs();
  setupPhotonCanvas();
  window.addEventListener('load', setupCinematicScroll);
})();