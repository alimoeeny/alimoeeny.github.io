/* Landing: the inside door. Everything else on this page is CSS or shared. */
(function () {
  'use strict';
  const { $ } = R4;
  const bay = $('.t-inside'), door = $('.t-inside .arch'), msg = $('#knock');
  if (!bay) return;
  const lines = ['Not yet.', 'Still shut. Something is being built in there.', 'Knock again in spring.', 'Patience. You’ll be the first to know.'];
  let n = 0;
  function knock() {
    msg.textContent = lines[Math.min(n++, lines.length - 1)];
    bay.classList.add('knocked');
    bay.classList.remove('rattle'); void bay.offsetWidth; if (!R4.reduce) bay.classList.add('rattle');
    R4.sound.knock();
  }
  door.addEventListener('click', knock);
  door.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); knock(); } });
})();
