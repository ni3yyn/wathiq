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
