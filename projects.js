const library = document.querySelector('#project-library').content;
const detail = document.querySelector('#project-detail');
const nextProject = document.querySelector('#next-project');
const allProjects = document.querySelector('.project-actions a[href="#overview"]');
const grid = document.querySelector('.project-grid');
const filters = document.querySelector('.filters');
// The home carousel keeps Purrfect Catch to the left of Verdyn.
const featured = projects.find(project => project.id === 'secDuoDash');
const sliderProjects = [featured, ...projects.filter(project => project !== featured)];
const cards = sliderProjects.map(projectCard);
grid.append(...cards);

const [previous, next] = document.querySelectorAll('.project-strip > button');
const range = document.querySelector('.project-range');
const slider = range.querySelector('input');
let sliderTarget = null;
let draggingSlider = false;

function updateNavigation() {
  previous.disabled = grid.scrollLeft <= 1;
  next.disabled = grid.scrollWidth - grid.clientWidth - grid.scrollLeft <= 1;
  const total = grid.querySelectorAll('.card:not([hidden])').length;
  const count = Number(getComputedStyle(grid).getPropertyValue('--count'));
  range.hidden = total <= count;
  if (range.hidden) {
    sliderTarget = null;
    return;
  }

  const last = total - count;
  const distance = grid.scrollWidth - grid.clientWidth;
  // Keep the thumb at the requested position while the cards glide towards it.
  if (sliderTarget !== null && Math.abs(grid.scrollLeft - sliderTarget) <= 1) sliderTarget = null;
  const left = sliderTarget ?? grid.scrollLeft;
  const position = distance ? left / distance * last : 0;
  const first = Math.floor(position) + 1;
  const end = Math.min(total, Math.ceil(position) + count);
  const visible = first === end ? first : `${first}–${end}`;
  slider.max = distance;
  slider.value = left;
  slider.setAttribute('aria-valuetext', `${visible} of ${total}`);
}

// A track click glides to its destination. Dragging follows the pointer directly.
slider.addEventListener('pointermove', event => {
  if (event.buttons) draggingSlider = true;
});
slider.addEventListener('pointerdown', () => { draggingSlider = false; });
slider.addEventListener('pointerup', () => { draggingSlider = false; });
slider.addEventListener('pointercancel', () => { draggingSlider = false; });
slider.addEventListener('input', () => {
  sliderTarget = slider.valueAsNumber;
  grid.scrollTo({ left: sliderTarget, behavior: draggingSlider ? 'instant' : 'auto' });
  updateNavigation();
});

function cardStep() {
  const card = grid.querySelector('.card:not([hidden])');
  return card.getBoundingClientRect().width + parseFloat(getComputedStyle(grid).columnGap);
}

slider.addEventListener('keydown', event => {
  const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  slider.valueAsNumber += direction * cardStep();
  slider.dispatchEvent(new Event('input'));
});

function pageProjects(direction) {
  sliderTarget = null;
  const styles = getComputedStyle(grid);
  const count = Number(styles.getPropertyValue('--count'));
  grid.scrollBy({ left: direction * count * cardStep() });
  updateNavigation();
}

function revealSelection() {
  const selected = grid.querySelector('[aria-current]');
  if (!selected) return;
  const bounds = grid.getBoundingClientRect();
  const card = selected.getBoundingClientRect();
  const inset = parseFloat(getComputedStyle(grid).paddingLeft);
  const left = card.left - bounds.left - inset;
  const right = card.right - bounds.right + inset;
  if (left < -1 || right > 1) grid.scrollBy({ left: left < 0 ? left : right, behavior: 'instant' });
}

previous.onclick = () => pageProjects(-1);
next.onclick = () => pageProjects(1);
grid.addEventListener('scroll', updateNavigation);
function syncNavigation() {
  sliderTarget = null;
  updateNavigation();
}
grid.addEventListener('scrollend', syncNavigation);
new ResizeObserver(syncNavigation).observe(grid);

// Studio and production references are available only in the local working copy.
function addPreviewSlides(slides, files) {
  slides.querySelector('.studio-cover')?.remove();
  for (const [file, description] of files) {
    const image = new Image();
    image.alt = description;
    image.loading = 'lazy';
    image.src = '.local-preview/' + file;
    slides.append(image);
  }
}

if (localPreview) {
  const [overview, contribution] = library.querySelectorAll('#secSelina .divSlides');
  addPreviewSlides(contribution, [
    ['image(20261214-162922).webp', 'Pause menu in the VR environment'],
    ['image(20261214-161139).webp', 'Subtitles during dialogue']
  ]);
  addPreviewSlides(overview, [
    ['selina-atrium.png', 'A room turned sideways beneath a glass roof'],
    ['selina-courtyard.png', 'A courtyard with domed towers under a starry sky'],
    ['selina-music-room.png', 'A colourful dance floor beside giant piano keys'],
    ['selina-hall.png', 'A mechanical ring and a narrow walkway leading to a throne'],
    ['image(20261214-161223).webp', 'The team at Trotzkind']
  ]);
  addPreviewSlides(library.querySelector('#secPurrfect .contribution .divSlides'), [
    ['GeneralMiroBoardOverview.webp', 'Miro planning overview'],
    ['GeneralMiroPlanning.webp', 'Planning notes'],
    ['work-breakdown.jpg', 'Work breakdown structure'],
    ['MilestonGoalsPurrfect.webp', 'Milestone goals'],
    ['VerticalSliceToDosPurrfect.webp', 'Vertical slice tasks'],
    ['CalenderPurrfect.webp', 'Project calendar'],
    ['purrfectCatchTaiga - Kopie.webp', 'Taiga task board']
  ]);
}

function setupGallery(container) {
  const slides = [...container.querySelector('.divSlides').children];
  for (const image of container.querySelectorAll('.divSlides > img')) {
    image.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else image.requestFullscreen?.();
    });
  }
  if (slides.length < 2) return;

  const controls = document.createElement('div');
  controls.className = 'gallery-controls';
  controls.innerHTML = '<button aria-label="Previous slide">‹</button><button aria-label="Next slide">›</button>';
  const positions = document.createElement('div');
  positions.className = 'project-position';
  positions.setAttribute('role', 'group');
  positions.setAttribute('aria-label', 'Choose a slide');
  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    const description = slide.alt || slide.getAttribute('aria-label') || slide.title;
    const number = `Slide ${index + 1} of ${slides.length}`;
    dot.title = description ? `${number} – ${description}` : number;
    dot.setAttribute('aria-label', dot.title);
    dot.addEventListener('click', () => show(index));
    positions.append(dot);
    return dot;
  });
  container.prepend(positions);
  container.append(controls);
  let current = 0;
  function show(index) {
    slides[current].pause?.();
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      dots[i].setAttribute('aria-pressed', i === current);
    });
  }
  controls.firstElementChild.onclick = () => show(current - 1);
  controls.lastElementChild.onclick = () => show(current + 1);
  show(0);
}

function updateNextProject() {
  const visible = cards.filter(card => !card.hidden);
  const current = visible.findIndex(card => card.hasAttribute('aria-current'));
  nextProject.hidden = current < 0 || visible.length < 2;
  if (nextProject.hidden) return;
  const target = visible[(current + 1) % visible.length];
  nextProject.href = target.hash;
  nextProject.title = target.querySelector('h3').textContent;
  nextProject.setAttribute('aria-label', 'Next project – ' + nextProject.title);
}

function selectProject(project, scroll) {
  const section = library.getElementById(project.id).cloneNode(true);
  section.tabIndex = -1;
  section.setAttribute('aria-label', project.title);
  section.prepend(allProjects.cloneNode(true));
  section.querySelectorAll('.divSlideshowProject').forEach(setupGallery);
  detail.replaceChildren(section);
  cards.forEach((card, i) => {
    if (sliderProjects[i] === project) card.setAttribute('aria-current', 'true');
    else card.removeAttribute('aria-current');
  });
  revealSelection();
  updateNextProject();
  if (scroll) {
    section.focus({ preventScroll: true });
    section.scrollIntoView();
  }
}

function filterProjects(tag) {
  sliderTarget = null;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.textContent === tag);
  }
  cards.forEach((card, i) => {
    card.hidden = tag !== 'All' && !sliderProjects[i].tags.includes(tag);
  });
  if (grid.querySelector('[aria-current]')?.hidden) {
    selectProject(sliderProjects[cards.findIndex(card => !card.hidden)], false);
  }
  grid.scrollTo({ left: 0, behavior: 'instant' });
  revealSelection();
  updateNavigation();
  updateNextProject();
}

// Filters reuse #overview, so returning there may not trigger a hash change.
document.querySelector('.content').addEventListener('click', event => {
  if (location.hash === '#overview' && event.target.closest('a[href="#overview"]')) {
    filterProjects('All');
  }
});

for (const tag of ['All', 'Programming', 'Producing', 'Other', 'Web', 'Solo', 'Team']) {
  const button = document.createElement('button');
  button.textContent = tag;
  button.addEventListener('click', () => {
    history.replaceState(null, '', '#overview');
    filterProjects(tag);
  });
  filters.append(button);
}

function followLink() {
  if (location.hash === '#duo-dash') {
    if (!detail.querySelector('#duo-dash')) {
      if (cards[0].hidden) filterProjects('All');
      selectProject(featured, false);
    }
    const prototype = detail.querySelector('#duo-dash');
    prototype.focus({ preventScroll: true });
    prototype.scrollIntoView();
    return;
  }
  const index = sliderProjects.findIndex(project => '#' + project.id === location.hash);
  if (index === -1) {
    filterProjects('All');
    if (!detail.firstElementChild || !location.hash) selectProject(featured, false);
    return;
  }
  if (cards[index].hidden) filterProjects('All');
  if (detail.firstElementChild?.id === sliderProjects[index].id) {
    detail.firstElementChild.scrollIntoView();
    return;
  }
  selectProject(sliderProjects[index], true);
}

filterProjects('All');
window.addEventListener('hashchange', followLink);
followLink();
