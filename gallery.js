const viewer = document.querySelector('.viewer');
const stage = viewer.querySelector('.viewer-stage');
const [smaller, reset, larger] = viewer.querySelectorAll('.viewer-zoom button');
const [back, forward] = viewer.querySelectorAll('.viewer-nav button');
const closeViewer = viewer.querySelector('.viewer-close');
let activeGallery;
let zoom = 1;

function slideText(slide) {
  return slide.dataset.caption || slide.alt || slide.getAttribute('aria-label') || slide.title;
}

// Some mobile players leave the native poster blank until playback starts.
function showVideoPreview(video) {
  if (!video.poster || video.currentTime > 0 || !video.paused) return;
  const preview = document.createElement('button');
  preview.type = 'button';
  preview.className = 'video-preview';
  preview.setAttribute('aria-label', 'Play video – ' + slideText(video));
  const image = new Image();
  image.alt = '';
  image.src = video.poster;
  preview.append(image);
  video.after(preview);
  video.inert = true;
  function revealPlayer() {
    video.inert = false;
    if (preview === document.activeElement) video.focus({ preventScroll: true });
    preview.remove();
    video.removeEventListener('play', revealPlayer);
  }
  image.onerror = revealPlayer;
  video.addEventListener('play', revealPlayer);
  preview.onclick = () => {
    revealPlayer();
    video.play().catch(() => { /* Keep native controls available for a retry. */ });
  };
}

function setZoom(value) {
  if (!stage.firstElementChild?.matches('img')) return;
  const scale = Math.min(5, Math.max(1, value));
  const x = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
  const y = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
  zoom = scale;
  stage.style.setProperty('--scale', zoom);
  stage.classList.toggle('magnified', zoom > 1);
  stage.scrollLeft = x * stage.scrollWidth - stage.clientWidth / 2;
  stage.scrollTop = y * stage.scrollHeight - stage.clientHeight / 2;
  reset.textContent = Math.round(zoom * 100) + '%';
  smaller.disabled = zoom === 1;
  larger.disabled = zoom === 5;
}

function showLarge(slide, index, total) {
  stage.querySelector('video')?.pause();
  const copy = slide.cloneNode(true);
  copy.hidden = false;
  copy.removeAttribute('loading');
  stage.replaceChildren(copy);
  zoom = 1;
  stage.classList.remove('magnified');
  stage.style.removeProperty('--scale');
  viewer.querySelector('.viewer-zoom').hidden = !copy.matches('img');
  viewer.querySelector('.viewer-count').textContent = (index + 1) + ' / ' + total;
  viewer.querySelector('.viewer-nav p').textContent = slideText(slide);
  back.hidden = forward.hidden = total === 1;
  if (copy.matches('img')) {
    copy.draggable = false;
    const fit = () => {
      if (copy.naturalHeight) copy.style.setProperty('--ratio', copy.naturalWidth / copy.naturalHeight);
    };
    copy.onload = fit;
    fit();
    setZoom(1);
  } else if (copy.matches('video')) {
    copy.inert = false;
    if (slide.currentTime > 0) copy.currentTime = slide.currentTime;
    else showVideoPreview(copy);
  }
}

function dismissGallery() {
  stage.querySelector('video')?.pause();
  stage.replaceChildren();
  activeGallery = null;
  viewer.close();
}

closeViewer.onclick = dismissGallery;
viewer.oncancel = event => {
  event.preventDefault();
  dismissGallery();
};
window.addEventListener('hashchange', () => {
  if (viewer.open) dismissGallery();
});
back.onclick = () => activeGallery(-1);
forward.onclick = () => activeGallery(1);
smaller.onclick = () => setZoom(zoom - .5);
larger.onclick = () => setZoom(zoom + .5);
reset.onclick = () => setZoom(1);
stage.ondblclick = event => {
  if (event.target === stage.firstElementChild) setZoom(zoom === 1 ? 2 : 1);
};
viewer.onkeydown = event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches('video')) return;
  if (zoom > 1 && event.shiftKey && event.key.startsWith('Arrow')) {
    event.preventDefault();
    const dx = (event.key === 'ArrowRight') - (event.key === 'ArrowLeft');
    const dy = (event.key === 'ArrowDown') - (event.key === 'ArrowUp');
    stage.scrollBy(dx * stage.clientWidth / 5, dy * stage.clientHeight / 5);
    return;
  }
  const action = {
    ArrowLeft: back.onclick, ArrowRight: forward.onclick,
    '+': larger.onclick, '=': larger.onclick, '-': smaller.onclick, '0': reset.onclick
  }[event.key];
  if (action) {
    event.preventDefault();
    action();
  }
};

// At normal size, horizontal swipes change slides. Zoomed images scroll natively on touchscreens.
function enableSwipe(element, move) {
  let start;
  element.addEventListener('pointerdown', event => {
    start = null;
    if (!event.isPrimary || event.button || event.target.closest('video')) return;
    if (element === stage && zoom > 1) return;
    start = { x: event.clientX, y: event.clientY };
  });
  element.addEventListener('pointercancel', () => { start = null; });
  element.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    move(dx < 0 ? 1 : -1);
    // Suppress the click generated by the same gesture.
    const suppress = e => { e.preventDefault(); e.stopPropagation(); };
    element.addEventListener('click', suppress, { capture: true, once: true });
    setTimeout(() => element.removeEventListener('click', suppress, true), 250);
  });
}
enableSwipe(stage, direction => activeGallery(direction));
enableGalleryWheel(stage, {
  modal: true,
  canMove: () => zoom === 1 && !forward.hidden,
  move: direction => activeGallery(direction)
});
stage.onpointerdown = event => {
  if (zoom === 1 || event.pointerType !== 'mouse' || event.button) return;
  stage.setPointerCapture(event.pointerId);
  const x = stage.scrollLeft + event.clientX;
  const y = stage.scrollTop + event.clientY;
  stage.onpointermove = move => {
    stage.scrollLeft = x - move.clientX;
    stage.scrollTop = y - move.clientY;
  };
};
stage.onlostpointercapture = () => { stage.onpointermove = null; };

function setupGallery(container) {
  const frame = container.querySelector('.divSlides');
  const slides = [...frame.children];
  let current = 0;
  // Stack captions in one grid cell so the longest one reserves space for every slide.
  const captions = document.createElement('div');
  captions.className = 'gallery-captions';
  captions.setAttribute('aria-live', 'polite');
  for (const slide of slides) {
    const caption = document.createElement('div');
    caption.textContent = slide.dataset.caption || '';
    captions.append(caption);
  }
  const expand = document.createElement('button');
  expand.className = 'gallery-expand';
  expand.title = 'Open gallery';
  expand.setAttribute('aria-haspopup', 'dialog');
  expand.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/></svg>';
  expand.onclick = () => {
    slides[current].pause?.();
    expand.focus({ preventScroll: true });
    activeGallery = move;
    viewer.setAttribute('aria-label', container.getAttribute('aria-label'));
    viewer.showModal();
    showLarge(slides[current], current, slides.length);
  };
  frame.onclick = event => {
    if (event.target.matches('.divSlides > img')) expand.click();
  };
  for (const img of frame.querySelectorAll('img')) img.draggable = false;
  enableSwipe(frame, move);
  container.append(expand);
  if (captions.textContent) container.append(captions);

  const controls = document.createElement('div');
  controls.className = 'gallery-controls';
  controls.innerHTML = '<button aria-label="Previous slide">‹</button><button aria-label="Next slide">›</button>';
  const positions = document.createElement('div');
  positions.className = 'project-position';
  positions.setAttribute('role', 'group');
  positions.setAttribute('aria-label', 'Choose a slide');
  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.title = 'Slide ' + (index + 1) + ' of ' + slides.length + ' – ' + slideText(slide);
    dot.setAttribute('aria-label', dot.title);
    dot.onclick = () => show(index);
    positions.append(dot);
    return dot;
  });
  if (slides.length > 1) {
    container.prepend(positions);
    container.append(controls);
  }
  function show(index) {
    slides[current].pause?.();
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      captions.children[i].style.visibility = i === current ? 'visible' : 'hidden';
      dots[i].tabIndex = i === current ? 0 : -1;
      dots[i].setAttribute('aria-pressed', i === current);
    });
    const slide = slides[current];
    if (slide.matches('video') && !slide.inert) showVideoPreview(slide);
    expand.setAttribute('aria-label', 'Open gallery – ' + slideText(slide));
    if (viewer.open) showLarge(slide, current, slides.length);
  }
  function move(direction) { show(current + direction); }
  controls.firstElementChild.onclick = () => move(-1);
  controls.lastElementChild.onclick = () => move(1);
  container.onkeydown = event => {
    if (event.target.matches('video') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    if (positions.contains(event.target)) dots[current].focus({ preventScroll: true });
  };
  show(0);
}
