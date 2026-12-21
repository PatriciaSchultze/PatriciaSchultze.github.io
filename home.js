const carousel = document.querySelector('.carousel');
const track = carousel.querySelector('.cards');
const announcement = carousel.querySelector('[role="status"]');
const cards = projects.map(project => {
  const card = projectCard(project, { deferImage: true });
  const role = document.createElement('strong');
  const tags = project.tags ?? project.phases[0].tags;
  role.textContent = project.role ?? tags.filter(tag => tag === 'Producing' || tag === 'Programming').join(' & ');
  card.querySelector('div').append(role);
  return card;
});
track.append(...cards);
const positions = carousel.querySelector('.project-position');
const dots = projects.map((project, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.title = project.title;
  dot.setAttribute('aria-label', project.title);
  dot.addEventListener('click', () => showProject(index));
  positions.append(dot);
  return dot;
});
let current = projects.findIndex(project => project.id === 'secDuoDash');

cards.forEach((card, index) => {
  const href = card.getAttribute('href');
  card.dataset.href = href;
  card.addEventListener('click', event => {
    if (index === current) return;
    event.preventDefault();
    showProject(index);
  });
  card.addEventListener('keydown', event => {
    if (index === current || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    showProject(index);
  });
});

function showProject(index) {
  current = (index + cards.length) % cards.length;
  announcement.textContent = projects[current].title + ", " + (current + 1) + " of " + cards.length;
  const left = (current + cards.length - 1) % cards.length;
  const right = (current + 1) % cards.length;
  cards.forEach((card, i) => {
    dots[i].tabIndex = i === current ? 0 : -1;
    dots[i].setAttribute('aria-pressed', i === current);
    let position = 2;
    if (i === current) position = 0;
    if (i === left) position = -1;
    if (i === right) position = 1;
    card.dataset.position = position;
    card.inert = Math.abs(position) > 1;
    const image = card.querySelector('img[data-src]');
    if (!card.inert && image) {
      image.src = image.dataset.src;
      delete image.dataset.src;
    }
    if (position === 0) {
      card.setAttribute('href', card.dataset.href);
      card.removeAttribute('role');
      card.removeAttribute('tabindex');
      card.removeAttribute('aria-label');
    } else {
      card.removeAttribute('href');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', 'Show ' + projects[i].title + ', ' + projects[i].info);
    }
  });
}

enableGalleryWheel(track, {
  move: direction => showProject(current + direction),
  canMove: () => cards.length > 1
});
carousel.querySelector('.previous').addEventListener('click', () => showProject(current - 1));
carousel.querySelector('.next').addEventListener('click', () => showProject(current + 1));
carousel.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const targets = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: cards.length - 1 };
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  showProject(targets[event.key]);
  if (positions.contains(event.target)) dots[current].focus({ preventScroll: true });
  if (event.target.closest('.card')) cards[current].focus({ preventScroll: true });
});

let start;
track.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
track.addEventListener('touchcancel', () => { start = null; });
track.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const distance = end.clientX - start.clientX;
  const vertical = end.clientY - start.clientY;
  if (Math.abs(distance) > Math.max(35, Math.abs(vertical) * 1.4)) {
    showProject(current + (distance < 0 ? 1 : -1));
  }
  start = null;
});
showProject(current);
