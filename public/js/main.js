/* ── Navigation: highlight active page & mobile toggle ── */
(function () {
  const links  = document.querySelectorAll('.nav__links a');
  const burger = document.querySelector('.nav__burger');
  const menu   = document.querySelector('.nav__links');
  const current = location.pathname.split('/').pop() || 'index.html';

  links.forEach(link => {
    const href = link.getAttribute('href').replace('./', '');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  if (burger) {
    burger.addEventListener('click', () => menu.classList.toggle('open'));
    document.addEventListener('click', e => {
      if (!burger.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove('open');
      }
    });
  }

  /* Fade-in all .fade-in elements on scroll */
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.12 }
  );
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
})();
