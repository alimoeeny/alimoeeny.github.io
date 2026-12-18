/* Concept 3 shared: EN/FA toggle (text, direction, numerals), Persian date, tazhib corners. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  window.Z = { $, $$, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };

  // tazhib corner ornament, injected into every .illum frame
  const corner = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 38V14C2 7 7 2 14 2h24" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 38V18c0-6 4-10 10-10h20" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M14 14l5-9 5 9-5 4z M14 14l-9 5 9 5 4-5z" fill="currentColor"/></svg>';
  $$('.illum').forEach(el => { ['tl', 'tr', 'bl', 'br'].forEach(c => { const s = document.createElement('span'); s.className = 'cn ' + c; s.innerHTML = corner; el.appendChild(s); }); });

  // Persian date
  $$('[data-fadate]').forEach(el => el.textContent = Girih.persianDate(new Date(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

  // numerals
  const toFa = s => Girih.fa(s);
  const toEn = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

  function setLang(lang, save) {
    const fa = lang === 'fa';
    document.documentElement.lang = fa ? 'fa' : 'en';
    document.documentElement.dir = fa ? 'rtl' : 'ltr';
    document.body.classList.toggle('is-fa', fa);
    $$('[data-fa]').forEach(el => {
      if (el.dataset.en == null) el.dataset.en = el.innerHTML;
      el.innerHTML = fa ? el.dataset.fa : el.dataset.en;
    });
    $$('[data-num]').forEach(el => { el.textContent = fa ? toFa(el.dataset.num) : toEn(el.dataset.num); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    if (save) try { localStorage.setItem('z-lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }
  Z.setLang = setLang;
  Z.lang = () => document.documentElement.lang;
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));
  const q = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('z-lang'); } catch (e) {}
  setLang(q || saved || 'en', false);
})();
