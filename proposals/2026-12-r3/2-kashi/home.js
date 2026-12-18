/* Concept 2 landing: GSAP intro, arch hovers, scroll-driven tiles and posters. */
(function () {
  'use strict';
  const { $, $$, reduce } = K;
  const arcade = $('#arcade');

  // mobile: the arcade is a snap carousel; keep the dots in sync
  const dots = $$('#dots button');
  dots.forEach((d, k) => d.addEventListener('click', () => arcade.scrollTo({ left: arcade.children[k].offsetLeft - 16, behavior: 'smooth' })));
  arcade.addEventListener('scroll', () => {
    const i = Math.round(arcade.scrollLeft / (arcade.scrollWidth / 3));
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  }, { passive: true });

  // inside: the door rattles but stays shut
  const inside = $('.arch-wrap.inside');
  const knock = () => { inside.classList.remove('rattle'); void inside.offsetWidth; inside.classList.add('rattle'); };
  inside.addEventListener('click', knock);
  inside.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); knock(); } });

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  // ---- intro: arches rise out of the floor, the name stamps in, tiles spin into place
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.name .en', { yPercent: 60, opacity: 0, duration: .9 })
    .from('.name .fa', { x: 80, opacity: 0, duration: .9 }, '<.15')
    .from('.tag', { opacity: 0, y: 10, duration: .5 }, '<.3')
    .from('.arch-wrap', { yPercent: 40, opacity: 0, duration: 1, stagger: .12, ease: 'expo.out' }, '<-.1')
    .from('.frame svg', { scale: 1.6, rotate: 22, opacity: 0, duration: 1.6, stagger: .12, ease: 'expo.out' }, '<');

  // ---- arch hover: the inner panel lifts, the tile frame turns
  $$('.arch-wrap').forEach(a => {
    const inn = $('.arch-in', a), fr = $('.frame svg', a);
    a.addEventListener('pointerenter', () => { gsap.to(inn, { y: -16, duration: .5, ease: 'back.out(2)' }); gsap.to(fr, { rotate: 15, scale: 1.12, duration: 1.4, ease: 'expo.out' }); });
    a.addEventListener('pointerleave', () => { gsap.to(inn, { y: 0, duration: .6, ease: 'power3.out' }); gsap.to(fr, { rotate: 0, scale: 1, duration: 1.2, ease: 'expo.out' }); });
  });

  // ---- tile marquee, scrubbed by scroll
  gsap.to('#track', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: .6 } });

  // ---- shipped apps: tiles set into the wall one by one
  gsap.from('#apps li', { scale: .3, rotate: 45, opacity: 0, duration: .7, ease: 'back.out(1.8)', stagger: .08, scrollTrigger: { trigger: '#apps', start: 'top 80%' } });
  gsap.from('.flip', { y: 60, opacity: 0, duration: .8, stagger: .15, scrollTrigger: { trigger: '.flips', start: 'top 85%' } });

  // ---- posters: pinned, horizontal on wide screens
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = $('#posterTrack'); track.style.overflow = 'visible';
    const dist = () => track.scrollWidth - innerWidth + 80;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#posters', pin: '.posters-pin', start: 'top top', end: () => '+=' + dist(), scrub: .5, invalidateOnRefresh: true } });
  });
  gsap.from('.about .portrait', { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.about', start: 'top 80%' } });
})();
