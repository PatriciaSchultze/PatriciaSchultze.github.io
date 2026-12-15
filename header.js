(() => {
  const header = document.querySelector('.site-header');
  header.innerHTML = `
    <div class="header-bar">
      <a class="header-logo" href="index.html" aria-label="Patricia Schultze – Home">
        <img src="images/LogoPS.jpg" width="56" height="56" alt="">
      </a>
      <button type="button" class="header-toggle" aria-label="Menu" aria-expanded="false" aria-controls="site-nav">
        <span></span>
      </button>
      <nav id="site-nav" aria-label="Main navigation">
        <a href="index.html">Home</a>
        <a href="projects.html">Projects</a>
        <a href="contact.html">Contact</a>
        <a href="about.html">About Me</a>
      </nav>
    </div>`;

  const currentPage = location.pathname.split('/').pop() || 'index.html';
  const hero = document.querySelector('.hero');
  if (hero) {
    let observer;
    function observeHero() {
      observer?.disconnect();
      const height = header.offsetHeight;
      header.classList.toggle('home-header', hero.getBoundingClientRect().bottom > height);
      observer = new IntersectionObserver(([entry]) => {
        header.classList.toggle('home-header', entry.isIntersecting);
      }, { rootMargin: `-${height}px 0px 0px` });
      observer.observe(hero);
    }
    observeHero();
    window.matchMedia('(max-width: 720px)').addEventListener('change', observeHero);
  }
  const navigation = header.querySelector('nav');
  for (const link of navigation.querySelectorAll('a')) {
    if (link.getAttribute('href') === currentPage) {
      link.setAttribute('aria-current', 'page');
    }
  }

  const toggle = header.querySelector('button');
  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) closeMenu();
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });
  window.matchMedia('(max-width: 720px)').addEventListener('change', closeMenu);
})();
