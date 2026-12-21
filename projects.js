const library = document.querySelector('#project-library').content;
const detail = document.querySelector('#project-detail');
const nextProject = document.querySelector('#next-project');
const allProjects = document.querySelector('.project-actions a[href="#overview"]');
const grid = document.querySelector('.project-grid');
const filters = document.querySelector('.filters');
// The home carousel keeps Purrfect Catch to the left of Verdyn.
const featured = projects.find(project => project.id === 'secDuoDash');
const sliderProjects = [featured, ...projects.filter(project => project !== featured)];
const cards = sliderProjects.map(project => projectCard(project));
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

enableGalleryWheel(grid, {
  nativeHorizontal: true,
  canMove(direction) {
    const left = sliderTarget ?? grid.scrollLeft;
    return direction < 0 ? left > 1 : left < grid.scrollWidth - grid.clientWidth - 1;
  },
  move(direction) {
    slider.valueAsNumber = (sliderTarget ?? grid.scrollLeft) + direction * cardStep();
    slider.dispatchEvent(new Event('input'));
  }
});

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

const resetFilter = filters.querySelector('[data-reset]');
const filterStatus = document.querySelector('.filter-status');
const fieldGroup = filters.querySelector('.filter-field');
const teamGroup = filters.querySelector('.filter-team');
const teamNote = teamGroup.querySelector('.team-note');
const toolsGroup = document.querySelector('#programming-tools');
const programmingButton = fieldGroup.querySelector('[aria-controls]');
const technologies = new Set();
const selection = new Map();

function matchingPhase(project, field, team) {
  // Any selected technology qualifies within Programming.
  if (field === 'Programming' && technologies.size && !technologies.has(project.technology)) return false;
  // The first matching phase supplies the card. Verdyn takes priority when both match.
  return (project.phases ?? [project]).find(({ tags }) =>
    (!field || tags.includes(field)) && (!team || tags.includes(team))
  );
}

function filterProjects() {
  sliderTarget = null;
  const field = selection.get(fieldGroup)?.textContent;
  toolsGroup.hidden = field !== 'Programming';
  programmingButton.setAttribute('aria-expanded', !toolsGroup.hidden);
  if (toolsGroup.hidden) technologies.clear();
  for (const button of toolsGroup.children) {
    button.setAttribute('aria-pressed', technologies.has(button.textContent));
  }
  const sizes = [...teamGroup.querySelectorAll('button')].filter(button =>
    sliderProjects.some(project => matchingPhase(project, field, button.textContent))
  );
  // A single available team size is a property of the results, not a filter.
  if (sizes.length < 2) selection.delete(teamGroup);
  teamNote.hidden = sizes.length !== 1;
  teamNote.textContent = teamNote.hidden ? '' : sizes[0].textContent + ' projects only';
  const team = selection.get(teamGroup)?.textContent;
  resetFilter.setAttribute('aria-pressed', selection.size === 0);
  for (const button of filters.querySelectorAll('.filter-field button, .filter-team button')) {
    button.setAttribute('aria-pressed', selection.get(button.parentElement) === button);
    button.disabled = button.parentElement === fieldGroup &&
      !sliderProjects.some(project => matchingPhase(project, button.textContent));
  }
  cards.forEach((card, i) => {
    const project = sliderProjects[i];
    const phase = matchingPhase(project, field, team);
    card.hidden = !phase;
    if (phase && project.phases) updateProjectCard(card, { ...project, ...phase });
  });
  const count = cards.filter(card => !card.hidden).length;
  filterStatus.textContent = count + (count === 1 ? ' project' : ' projects') + '. ' + teamNote.textContent;
  if (grid.querySelector('[aria-current]')?.hidden) {
    selectProject(sliderProjects[cards.findIndex(card => !card.hidden)], false);
  }
  grid.scrollTo({ left: 0, behavior: 'instant' });
  revealSelection();
  updateNavigation();
  updateNextProject();
}

function resetProjects() {
  selection.clear();
  filterProjects();
}

// Filters reuse #overview, so returning there may not trigger a hash change.
document.querySelector('.content').addEventListener('click', event => {
  if (location.hash === '#overview' && event.target.closest('a[href="#overview"]')) {
    resetProjects();
  }
});

filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  history.replaceState(null, '', '#overview');
  const group = button.parentElement;
  if (group === toolsGroup) {
    const technology = button.textContent;
    if (technologies.has(technology)) technologies.delete(technology);
    else technologies.add(technology);
  } else if (button === resetFilter) selection.clear();
  else if (selection.get(group) === button) selection.delete(group);
  else selection.set(group, button);
  filterProjects();
});

function followLink() {
  if (location.hash === '#duo-dash') {
    if (cards[0].hidden) resetProjects();
    if (!detail.querySelector('#duo-dash')) {
      selectProject(featured, false);
    }
    const prototype = detail.querySelector('#duo-dash');
    prototype.focus({ preventScroll: true });
    prototype.scrollIntoView();
    return;
  }
  const index = sliderProjects.findIndex(project => '#' + project.id === location.hash);
  if (index === -1) {
    resetProjects();
    if (!detail.firstElementChild || !location.hash) selectProject(featured, false);
    return;
  }
  if (cards[index].hidden) resetProjects();
  if (detail.firstElementChild?.id === sliderProjects[index].id) {
    detail.firstElementChild.scrollIntoView();
    return;
  }
  selectProject(sliderProjects[index], true);
}

if (location.hash) resetProjects();
window.addEventListener('hashchange', followLink);
followLink();
