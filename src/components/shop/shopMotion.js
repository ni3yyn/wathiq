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

export function getShopViewTransitionName(kind, productId) {
  const safeId = String(productId ?? 'product').replace(/[^a-zA-Z0-9_-]/g, '-');
  return 'wathiq-shop-' + kind + '-' + safeId;
}


/* Geometry-measured product handoff, following SearchHomePage's WAAPI flyer approach.
   This runs imperatively: no React state ticks while the product image/name are travelling. */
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
  if (activeProductFlight === flight) activeProductFlight = null;
}

function measureFlightText(element) {
  if (!element) return null;
  const range = document.createRange();
  range.selectNodeContents(element);
  const rect = range.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect : element.getBoundingClientRect();
}

function makeTextFlight(sourceText) {
  const rect = measureFlightText(sourceText);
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
    overflow: 'visible',
    whiteSpace: 'nowrap',
    textOverflow: 'clip',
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
  const name = makeTextFlight(nameText);
  if (!media && !name) return false;

  const flight = {
    productId: String(productId),
    mediaFlyer: media ? media.flyer : null,
    nameFlyer: name ? name.flyer : null,
    mediaSourceRect: media ? media.rect : null,
    nameSourceRect: name ? name.rect : null,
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
  flight.fallbackTimer = window.setTimeout(() => cleanupProductFlight(flight), 1600);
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

  const animateTo = (flyer, sourceRect, target, kind) => {
    if (!flyer || !sourceRect || !target) return;
    const targetRect = kind === 'name' ? measureFlightText(target) : target.getBoundingClientRect();
    if (!targetRect?.width || !targetRect?.height || !sourceRect.width || !sourceRect.height) return;

    flight.targets.push({ element: target, visibility: target.style.visibility });
    target.style.visibility = 'hidden';

    const dx = targetRect.left - sourceRect.left;
    const dy = targetRect.top - sourceRect.top;
    const sx = targetRect.width / sourceRect.width;
    const sy = targetRect.height / sourceRect.height;
    let frames;
    if (kind === 'media') {
      frames = [
        {
          transform: 'translate3d(0,0,0) scale(1,1)',
          borderRadius: getComputedStyle(flight.sources[0].element).borderRadius,
        },
        {
          transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + sx + ',' + sy + ')',
          borderRadius: getComputedStyle(target).borderRadius,
        },
      ];
    } else {
      frames = [
        { transform: 'translate3d(0,0,0) scale(1,1)' },
        { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + sx + ',' + sy + ')' },
      ];
    }

    const animation = flyer.animate(frames, {
      duration: 720,
      easing: 'cubic-bezier(.65,0,.25,1)',
      fill: 'forwards',
    });
    flight.animations.push(animation);
    jobs.push(animation.finished.catch(() => undefined));
  };

  animateTo(flight.mediaFlyer, flight.mediaSourceRect, targetMedia, 'media');
  animateTo(flight.nameFlyer, flight.nameSourceRect, targetName, 'name');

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
