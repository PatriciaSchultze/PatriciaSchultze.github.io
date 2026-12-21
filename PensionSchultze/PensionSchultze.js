const menu = document.querySelector('#menu');
const nav = menu.closest('nav');
menu.hidden = false;
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget)) toggleMenu(false);
});
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

function setupGallery(gallery) {
  const images = [...gallery.querySelectorAll('img')];
  const controls = gallery.querySelector('.controls');
  const dots = gallery.querySelector('.dots');
  let current = 0;
  let timer;

  function show(index) {
    current = (index + images.length) % images.length;
    images.forEach((image, i) => {
      image.setAttribute('aria-hidden', String(i !== current));
      dots.children[i].setAttribute('aria-pressed', String(i === current));
    });
  }

  images.forEach((image, i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', image.alt);
    button.addEventListener('click', () => show(i));
    dots.append(button);
  });
  gallery.querySelector('#prev').addEventListener('click', () => show(current - 1));
  gallery.querySelector('#next').addEventListener('click', () => show(current + 1));
  const play = document.createElement('button');
  function autoplay(enabled) {
    clearInterval(timer);
    timer = enabled ? setInterval(() => show(current + 1), 5500) : null;
    play.textContent = enabled ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label', enabled ? 'Bildwechsel pausieren' : 'Bildwechsel starten');
  }
  play.addEventListener('click', () => autoplay(!timer));
  dots.append(play);
  controls.addEventListener('click', event => {
    if (event.target !== play) autoplay(false);
  });
  show(0);
  controls.hidden = false;
  autoplay(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function setupInquiry(form) {
  const { arrival, departure, adults, childrenCount, guest, notes } = form.elements;
  const type = form.elements.namedItem('type');
  const choice = new URLSearchParams(location.search).get('typ');
  if (['Apartment', 'Zimmer'].includes(choice)) type.value = choice;
  const draft = form.querySelector('#draft');
  const message = draft.querySelector('textarea');
  const email = document.querySelector('#email').href;
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  arrival.min = today.toISOString().slice(0, 10);
  function updateDates() {
    const first = new Date(arrival.value || arrival.min);
    first.setUTCDate(first.getUTCDate() + 1);
    departure.min = first.toISOString().slice(0, 10);
  }
  updateDates();
  form.addEventListener('input', () => {
    draft.hidden = true;
    updateDates();
  });
  const date = input => input.value.split('-').reverse().join('.');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const subject = 'Anfrage vom ' + date(arrival) + ' bis ' + date(departure);
    message.value = [
      'Liebes Team der Pension Schultze,', '',
      'bitte senden Sie mir ein Angebot für folgenden Aufenthalt.', '',
      'Anreise: ' + date(arrival), 'Abreise: ' + date(departure),
      'Unterkunft: ' + type.value, 'Erwachsene: ' + adults.value,
      'Kinder: ' + childrenCount.value, notes.value.trim(), '',
      'Viele Grüße', guest.value.trim()
    ].join('\n');
    draft.querySelector('a').href = email + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(message.value.replaceAll('\n', '\r\n'));
    draft.hidden = false;
    message.focus();
    message.select();
  });
  form.hidden = false;
}

const gallery = document.querySelector('.gallery');
if (gallery) setupGallery(gallery);
const inquiry = document.querySelector('form');
if (inquiry) setupInquiry(inquiry);
