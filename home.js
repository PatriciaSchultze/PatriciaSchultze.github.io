const compact = window.matchMedia('(max-width: 720px)');
const carousel = document.querySelector('.carousel');
const track = carousel.querySelector('.cards');
const cards = projects.map(projectCard);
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
  const left = (current + cards.length - 1) % cards.length;
  const right = (current + 1) % cards.length;
  cards.forEach((card, i) => {
    dots[i].setAttribute('aria-pressed', i === current);
    let position = 2;
    if (i === current) position = 0;
    if (i === left) position = -1;
    if (i === right) position = 1;
    card.dataset.position = position;
    card.inert = Math.abs(position) > 1 || (compact.matches && position !== 0);
    if (position === 0) {
      card.setAttribute('href', card.dataset.href);
      card.removeAttribute('role');
      card.removeAttribute('tabindex');
      card.removeAttribute('aria-label');
    } else {
      card.removeAttribute('href');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', 'Show ' + projects[i].title);
    }
  });
}

enableGalleryWheel(track, {
  move: direction => showProject(current + direction),
  canMove: (direction, horizontal) => horizontal || Boolean(cards[current + direction])
});
carousel.querySelector('.previous').addEventListener('click', () => showProject(current - 1));
carousel.querySelector('.next').addEventListener('click', () => showProject(current + 1));
carousel.addEventListener('keydown', event => {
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
track.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const distance = end.clientX - start.clientX;
  if (Math.abs(distance) > Math.max(40, Math.abs(end.clientY))) {
    showProject(current + (distance < 0 ? 1 : -1));
  }
  start = null;
});
compact.addEventListener('change', () => showProject(current));
showProject(current);
