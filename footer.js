document.querySelector('.site-footer').innerHTML = `
  <a href="mailto:patricia.schultze@gmx.de">
    <span class="contact-icon">
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
        <rect x="2" y="4.5" width="20" height="15" rx="2"/>
        <path d="m3 6 9 7 9-7"/>
      </svg>
    </span>
    Email
  </a>
  <a href="https://www.linkedin.com/in/patricia-schultze">
    <span class="contact-icon">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="4" cy="4" r="2.4"/>
        <path d="M2 8h4v14H2zm7 0h4v2c1-1.6 2.4-2.4 4.4-2.4 3.6 0 4.6 2.4 4.6 6V22h-4v-7.8c0-2-.7-3-2.3-3-1.8 0-2.7 1.3-2.7 3.5V22H9z"/>
      </svg>
    </span>
    LinkedIn
  </a>
  <a class="legal-link" href="legal.html" lang="de">Impressum &amp; Datenschutz</a>`;
