import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
let reducedMotionMedia;

function getReducedMotionMedia() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  if (!reducedMotionMedia) reducedMotionMedia = window.matchMedia(REDUCED_MOTION_QUERY);
  return reducedMotionMedia;
}

function subscribeToReducedMotion(onChange) {
  const media = getReducedMotionMedia();
  if (!media) return () => {};
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }
  media.addListener(onChange);
  return () => media.removeListener(onChange);
}

function getReducedMotionSnapshot() {
  return Boolean(getReducedMotionMedia()?.matches);
}

function getServerReducedMotionSnapshot() {
  return false;
}

export function useShopReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );
}


export function useShopExitPresence(items, containerRef, duration = 150) {
  const [renderedItems, setRenderedItems] = useState(() => (
    items.map((product) => ({ product, isExiting: false, exitStyle: undefined }))
  ));
  const previousItemsRef = useRef(items);

  useLayoutEffect(() => {
    const nextIds = new Set(items.map((product) => product.id));
    const removed = previousItemsRef.current.filter((product) => !nextIds.has(product.id));
    previousItemsRef.current = items;

    const grid = containerRef.current?.querySelector('.shop-product-grid');
    const gridRect = grid?.getBoundingClientRect();
    const exitEntries = removed.map((product) => {
      const card = grid
        ? Array.from(grid.querySelectorAll('[data-shop-product-card]'))
            .find((element) => element.getAttribute('data-shop-product-card') === String(product.id))
        : null;
      const rect = card?.getBoundingClientRect();
      const exitStyle = rect && gridRect ? {
        position: 'absolute',
        top: String(rect.top - gridRect.top + (grid.scrollTop || 0)) + 'px',
        left: String(rect.left - gridRect.left + (grid.scrollLeft || 0)) + 'px',
        width: String(rect.width) + 'px',
        height: String(rect.height) + 'px',
        zIndex: 3,
      } : undefined;
      return { product, isExiting: true, exitStyle };
    });

    setRenderedItems([
      ...items.map((product) => ({ product, isExiting: false, exitStyle: undefined })),
      ...exitEntries,
    ]);

    if (!exitEntries.length) return undefined;
    const timer = window.setTimeout(() => {
      setRenderedItems(items.map((product) => ({ product, isExiting: false, exitStyle: undefined })));
    }, duration);
    return () => window.clearTimeout(timer);
  }, [items, containerRef, duration]);

  return renderedItems;
}

/* Product card <-> detail handoff. Mirrors SearchHomePage's measured Web Animations:
   a fixed image clone and isolated BDI name travel from the source rect into the live target. */
let activeProductFlight = null;

function restoreFlightElement(entry) {
  if (entry?.element) entry.element.style.visibility = entry.visibility || '';
}

function cleanupProductFlight(flight) {
  if (!flight || flight.cleaned) return;
  flight.cleaned = true;
  if (flight.fallbackTimer) window.clearTimeout(flight.fallbackTimer);
  flight.animations.forEach((animation) => {
    try { animation.cancel(); } catch { /* already completed */ }
  });
  flight.flyers.forEach((flyer) => flyer.remove());
  flight.sources.forEach(restoreFlightElement);
  flight.targets.forEach(restoreFlightElement);
  if (activeProductFlight === flight) {
    activeProductFlight = null;
    delete document.documentElement.dataset.shopProductFlight;
  }
}

function measureFlightText(element) {
  if (!element) return null;
  const range = document.createRange();
  range.selectNodeContents(element);
  const rect = range.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect : element.getBoundingClientRect();
}

function getFlightTextLineBoxes(element) {
  const lines = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node;
  while ((node = walker.nextNode())) {
    const value = node.nodeValue || '';
    for (let index = 0; index < value.length; index += 1) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const rect = range.getClientRects()[0];
      if (!rect) continue;
      const blank = /\\s/.test(value[index]);
      let line = lines[lines.length - 1];
      if (!line || (!blank && rect.height > 0 && Math.abs(rect.top - line.top) > rect.height * 0.85)) {
        if (blank) {
          if (line) line.text += value[index];
          continue;
        }
        line = { text: '', left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
        lines.push(line);
      }
      line.text += value[index];
      if (!blank && rect.width > 0) {
        line.left = Math.min(line.left, rect.left);
        line.right = Math.max(line.right, rect.right);
        line.top = Math.min(line.top, rect.top);
        line.bottom = Math.max(line.bottom, rect.bottom);
      }
    }
  }
  return lines.map((line) => ({ ...line, text: line.text.trim() }))
    .filter((line) => line.text && line.right > line.left);
}

function makeTextFlight(sourceText, sourceRoot) {
  const rect = sourceRoot?.getBoundingClientRect() || measureFlightText(sourceText);
  if (!rect?.width || !rect?.height) return null;
  const computed = getComputedStyle(sourceText);
  const flyer = document.createElement('bdi');
  flyer.className = 'shop-product-flight-name';
  flyer.dir = 'auto';
  flyer.textContent = sourceText.textContent || '';
  Object.assign(flyer.style, {
    position: 'fixed',
    left: String(rect.left) + 'px',
    top: String(rect.top) + 'px',
    width: String(rect.width) + 'px',
    height: String(rect.height) + 'px',
    margin: '0',
    padding: '0',
    display: 'block',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    fontFamily: computed.fontFamily,
    fontSize: computed.fontSize,
    fontWeight: computed.fontWeight,
    fontStyle: computed.fontStyle,
    fontStretch: computed.fontStretch,
    fontVariant: computed.fontVariant,
    fontKerning: computed.fontKerning,
    fontFeatureSettings: computed.fontFeatureSettings,
    letterSpacing: computed.letterSpacing,
    lineHeight: computed.lineHeight,
    color: computed.color,
    textAlign: computed.textAlign,
    direction: computed.direction,
    unicodeBidi: 'isolate',
    fontSynthesis: 'none',
    textRendering: computed.textRendering,
    transformOrigin: '0 0',
    pointerEvents: 'none',
    userSelect: 'none',
    zIndex: '5602',
    willChange: 'transform',
  });
  return { flyer, rect };
}

function makeMediaFlight(sourceMedia) {
  const rect = sourceMedia.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const computed = getComputedStyle(sourceMedia);
  const flyer = sourceMedia.cloneNode(true);
  flyer.removeAttribute('data-shop-flight-target');
  flyer.removeAttribute('style');
  flyer.classList.add('shop-product-flight-media');
  Object.assign(flyer.style, {
    position: 'fixed',
    left: String(rect.left) + 'px',
    top: String(rect.top) + 'px',
    width: String(rect.width) + 'px',
    height: String(rect.height) + 'px',
    margin: '0',
    padding: computed.padding,
    display: computed.display,
    placeItems: computed.placeItems,
    overflow: 'hidden',
    borderRadius: computed.borderRadius,
    background: computed.background,
    boxShadow: computed.boxShadow,
    border: computed.border,
    transformOrigin: '0 0',
    pointerEvents: 'none',
    zIndex: '5601',
    willChange: 'transform',
  });
  return { flyer, rect };
}

function flyClippedText(flyer, { from, to, duration, easing }) {
  const fontSize = parseFloat(getComputedStyle(flyer).fontSize) || 16;
  const padX = fontSize * 0.12;
  const padY = fontSize * 0.15;
  flyer.style.padding = String(padY) + 'px ' + String(padX) + 'px';
  flyer.style.width = String(from.width) + 'px';
  const height = flyer.getBoundingClientRect().height;
  const frame = (point) => ({
    transform: 'translate(' + (point.left - padX * point.scale) + 'px,' +
      (point.midY - (height * point.scale) / 2) + 'px) scale(' + point.scale + ')',
    width: String(point.width) + 'px',
  });
  flyer.style.visibility = 'visible';
  return flyer.animate([frame(from), frame(to)], {
    duration,
    easing,
    fill: 'forwards',
  });
}

function measureFlightTextWidth(reference, text) {
  const clone = reference.cloneNode(false);
  clone.textContent = text;
  Object.assign(clone.style, {
    position: 'fixed',
    left: '-10000px',
    top: '0',
    width: 'max-content',
    height: 'auto',
    padding: '0',
    margin: '0',
    overflow: 'visible',
    transform: 'none',
    visibility: 'hidden',
    whiteSpace: 'nowrap',
  });
  document.body.appendChild(clone);
  const width = clone.getBoundingClientRect().width;
  clone.remove();
  return width;
}

function animateNameFlight(flight, target) {
  const flyer = flight.nameFlyer;
  const source = flight.nameSourceRect;
  if (!flyer || !source || !target) return [];
  const lines = getFlightTextLineBoxes(target);
  if (!lines.length) return [];

  const lineWidths = lines.map((line) => line.right - line.left);
  const naturalWidths = lines.map((line) => measureFlightTextWidth(flyer, line.text));
  const targetBox = target.getBoundingClientRect();
  const sourceFont = parseFloat(getComputedStyle(flyer).fontSize);
  const targetFont = parseFloat(getComputedStyle(target).fontSize);
  const wholeLine = lines.length === 1 && (targetBox.width <= 0 || targetBox.width >= lineWidths[0] - 1);
  const visibleWidth = !wholeLine && lines.length === 1 && targetBox.width > 0
    ? Math.min(lineWidths[0], targetBox.width)
    : lineWidths[0];
  const scales = lines.map((line, index) => (
    lines.length > 1 || wholeLine
      ? lineWidths[index] / (naturalWidths[index] || 1)
      : (sourceFont && targetFont ? targetFont / sourceFont : 0)
  ));
  if (scales.some((scale) => !Number.isFinite(scale) || scale < 0.2 || scale > 1.6)) return [];

  const mid = (line) => (line.top + line.bottom) / 2;
  const sourceMid = source.top + source.height / 2;
  const endWidth = (index) => (lines.length > 1 || wholeLine)
    ? naturalWidths[index]
    : visibleWidth / scales[0];
  const duration = 720;
  const easing = 'cubic-bezier(.65,0,.25,1)';
  const animations = [
    flyClippedText(flyer, {
      from: { left: source.left, midY: sourceMid, scale: 1, width: source.width },
      to: { left: lines[0].left, midY: mid(lines[0]), scale: scales[0], width: endWidth(0) },
      duration, easing,
    }),
  ];

  if (lines.length > 1) {
    flyer.style.textOverflow = 'clip';
    lines.slice(1).forEach((line, index) => {
      const lineFlyer = flyer.cloneNode(false);
      lineFlyer.textContent = line.text;
      lineFlyer.style.opacity = '0';
      document.body.appendChild(lineFlyer);
      flight.flyers.push(lineFlyer);
      animations.push(flyClippedText(lineFlyer, {
        from: { left: source.left, midY: sourceMid, scale: 1, width: 0 },
        to: {
          left: line.left,
          midY: mid(line),
          scale: scales[index + 1],
          width: naturalWidths[index + 1],
        },
        duration, easing,
      }));
      animations.push(lineFlyer.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: duration * 0.4, easing: 'linear', fill: 'forwards' }
      ));
    });
  }
  return animations;
}

export function cancelShopProductFlight() {
  if (activeProductFlight) cleanupProductFlight(activeProductFlight);
}

export function beginShopProductFlight(productId, sourceElements) {
  if (typeof document === 'undefined' || !sourceElements || getReducedMotionSnapshot()) return false;
  cancelShopProductFlight();

  const mediaElement = sourceElements.mediaElement;
  const nameRoot = sourceElements.nameRoot || sourceElements.nameText;
  const nameText = sourceElements.nameText || nameRoot;
  if (!mediaElement?.isConnected || !nameRoot?.isConnected || !nameText?.isConnected) return false;

  const media = makeMediaFlight(mediaElement);
  const name = makeTextFlight(nameText, nameRoot);
  if (!media && !name) return false;

  const flight = {
    productId: String(productId),
    mediaFlyer: media?.flyer || null,
    nameFlyer: name?.flyer || null,
    mediaSourceRect: media?.rect || null,
    nameSourceRect: name?.rect || null,
    flyers: [media?.flyer, name?.flyer].filter(Boolean),
    sources: [
      { element: mediaElement, visibility: mediaElement.style.visibility },
      { element: nameRoot, visibility: nameRoot.style.visibility },
    ],
    targets: [],
    animations: [],
    fallbackTimer: null,
    cleaned: false,
  };

  flight.flyers.forEach((flyer) => document.body.appendChild(flyer));
  mediaElement.style.visibility = 'hidden';
  nameRoot.style.visibility = 'hidden';
  activeProductFlight = flight;
  document.documentElement.dataset.shopProductFlight = 'active';
  flight.fallbackTimer = window.setTimeout(() => cleanupProductFlight(flight), 1800);
  return true;
}

export function finishShopProductFlight(productId, targetRoot) {
  const flight = activeProductFlight;
  if (!flight || flight.cleaned || flight.productId !== String(productId)) return false;
  if (!targetRoot?.isConnected || typeof Element.prototype.animate !== 'function') {
    cleanupProductFlight(flight);
    return false;
  }

  const targetMedia = targetRoot.querySelector('[data-shop-flight-target="media"]');
  const targetName = targetRoot.querySelector('[data-shop-flight-target="name"]');
  const jobs = [];

  if (flight.mediaFlyer && flight.mediaSourceRect && targetMedia) {
    const targetRect = targetMedia.getBoundingClientRect();
    const sourceRect = flight.mediaSourceRect;
    if (targetRect.width && targetRect.height && sourceRect.width && sourceRect.height) {
      flight.targets.push({ element: targetMedia, visibility: targetMedia.style.visibility });
      targetMedia.style.visibility = 'hidden';
      const dx = targetRect.left - sourceRect.left;
      const dy = targetRect.top - sourceRect.top;
      const sx = targetRect.width / sourceRect.width;
      const sy = targetRect.height / sourceRect.height;
      const animation = flight.mediaFlyer.animate([
        {
          transform: 'translate3d(0,0,0) scale(1,1)',
          borderRadius: getComputedStyle(flight.sources[0].element).borderRadius,
        },
        {
          transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + sx + ',' + sy + ')',
          borderRadius: getComputedStyle(targetMedia).borderRadius,
        },
      ], {
        duration: 720,
        easing: 'cubic-bezier(.65,0,.25,1)',
        fill: 'forwards',
      });
      flight.animations.push(animation);
      jobs.push(animation.finished.catch(() => undefined));
    } else {
      restoreFlightElement(flight.sources[0]);
      flight.mediaFlyer.remove();
    }
  } else if (flight.mediaFlyer) {
    restoreFlightElement(flight.sources[0]);
    flight.mediaFlyer.remove();
  }

  if (flight.nameFlyer && targetName) {
    const nameAnimations = animateNameFlight(flight, targetName);
    if (nameAnimations.length) {
      flight.targets.push({ element: targetName, visibility: targetName.style.visibility });
      targetName.style.visibility = 'hidden';
      nameAnimations.forEach((animation) => {
        flight.animations.push(animation);
        jobs.push(animation.finished.catch(() => undefined));
      });
    } else {
      // Never leave the source or destination text hidden when its measured geometry is unsuitable.
      restoreFlightElement(flight.sources[1]);
      flight.nameFlyer.remove();
    }
  } else if (flight.nameFlyer) {
    restoreFlightElement(flight.sources[1]);
    flight.nameFlyer.remove();
  }

  if (!jobs.length) {
    cleanupProductFlight(flight);
    return false;
  }
  if (flight.fallbackTimer) {
    window.clearTimeout(flight.fallbackTimer);
    flight.fallbackTimer = null;
  }
  Promise.all(jobs).then(() => cleanupProductFlight(flight));
  return true;
}
