// A page scroll that happens to pass under the pointer must stay a page scroll.
let lastPageScroll = -Infinity;
window.addEventListener('scroll', () => { lastPageScroll = performance.now(); }, { passive: true });

function enableGalleryWheel(element, { move, canMove, modal = false, nativeHorizontal = false }) {
  let entered = Infinity;
  let lastEvent = -Infinity;
  let lastStep = -Infinity;
  let previousDirection = 0;
  let distance = 0;
  let axis;
  let steps = 0;

  element.addEventListener('pointerenter', () => { entered = performance.now(); });
  element.addEventListener('pointerleave', () => { lastEvent = -Infinity; });
  element.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    const now = performance.now();
    const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (horizontal && nativeHorizontal) return;
    const delta = horizontal && event.deltaX ? event.deltaX : event.deltaY;
    const direction = Math.sign(delta);
    if (!direction) return;

    // Lock each gesture to one axis, including its momentum tail.
    if (now - lastEvent > 160) {
      axis = horizontal ? 'horizontal' : 'vertical';
      // Small pixel deltas usually start a vertical touchpad scroll.
      const fineScroll = event.deltaMode === 0 && Math.abs(delta) < 12;
      if (!modal && !horizontal && (fineScroll || now - entered < 180 || now - lastPageScroll < 180)) {
        axis = 'page';
      }
      distance = 0;
      steps = 0;
    }
    lastEvent = now;
    if (axis === 'page' || horizontal !== (axis === 'horizontal')) return;
    if (!canMove(direction, horizontal)) return;
    // A long vertical sweep can pass through the gallery, even in the middle.
    if (!modal && !horizontal && steps >= 3) {
      axis = 'page';
      return;
    }
    if (event.cancelable) event.preventDefault();
    if (direction !== previousDirection) {
      distance = 0;
      lastStep = -Infinity;
      previousDirection = direction;
    }
    if (steps && (now - lastStep < 190 || (event.deltaMode === 0 && Math.abs(delta) < 4))) return;
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? element.clientWidth : 1;
    distance += Math.abs(delta) * unit;
    if (distance < 32) return;
    distance = 0;
    lastStep = now;
    steps++;
    move(direction);
  }, { passive: false });
}
