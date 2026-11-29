import { useSyncExternalStore } from 'react';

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

export function getShopViewTransitionName(kind, productId) {
  const safeId = String(productId ?? 'product').replace(/[^a-zA-Z0-9_-]/g, '-');
  return 'wathiq-shop-' + kind + '-' + safeId;
}
