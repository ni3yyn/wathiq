import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useShopReducedMotion } from '../shopMotion';

const DRAWER_EXIT_DURATION_MS = 380;

export default function ShopDrawer({
  open, onClose, title, eyebrow, description, children, footer, dir, closeLabel, contentKey,
  compactHeader = false,
}) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const titleId = useId();
  const prefersReducedMotion = useShopReducedMotion();
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [displayedContent, setDisplayedContent] = useState({
    title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader,
  });
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  const readingDirection = displayedContent.dir === 'rtl' ? -1 : 1;
  // The drawer keeps its original locale-aware step direction.
  const stepDirection = displayedContent.contentKey === 'checkout'
    ? readingDirection
    : displayedContent.contentKey === 'cart' ? -readingDirection : readingDirection;

  // Keep the last visible content mounted while the CSS close transition runs.
  useLayoutEffect(() => {
    if (!open) {
      setIsVisible(false);
      return undefined;
    }

    setDisplayedContent({ title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader });
    setIsMounted(true);

    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setIsVisible(true));
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [open, title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader]);

  useEffect(() => {
    if (open || !isMounted) return undefined;
    const timeout = window.setTimeout(
      () => setIsMounted(false),
      prefersReducedMotion ? 0 : DRAWER_EXIT_DURATION_MS + 60
    );
    return () => window.clearTimeout(timeout);
  }, [open, isMounted, prefersReducedMotion]);

  useEffect(() => {
    if (!isMounted) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      if (!isVisibleRef.current) return;
      panelRef.current?.querySelector(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])'
      )?.focus();
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && isVisibleRef.current) {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current || !isVisibleRef.current) return;

      const focusable = Array.from(panelRef.current.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      ));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [isMounted, onClose]);

  useEffect(() => {
    if (isVisible && contentRef.current) contentRef.current.scrollTop = 0;
  }, [isVisible, displayedContent.contentKey]);

  const drawerLayer = isMounted ? (
    <div
      className={'wathiq-shop shop-drawer-portal-root' + (isVisible ? ' is-drawer-open' : '')}
      dir={displayedContent.dir}
    >
      <div
        className={'shop-drawer-layer' + (isVisible ? ' is-open' : '')}
        dir={displayedContent.dir}
        style={{ direction: 'ltr' }}
        aria-hidden={!isVisible}
        onClick={() => { if (isVisibleRef.current) onClose(); }}
      >
        <aside
          ref={panelRef}
          className={'shop-drawer' + (displayedContent.compactHeader ? ' shop-drawer--purchase' : '')}
          dir={displayedContent.dir}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="shop-drawer-heading">
            {displayedContent.compactHeader ? (
              <h2 id={titleId}>{displayedContent.title}</h2>
            ) : (
              <>
                <div className="shop-drawer-heading-copy">
                  {displayedContent.eyebrow && <p className="shop-eyebrow">{displayedContent.eyebrow}</p>}
                  <h2 id={titleId}>{displayedContent.title}</h2>
                  {displayedContent.description && <p className="shop-drawer-description">{displayedContent.description}</p>}
                </div>
                <button type="button" className="shop-drawer-close" onClick={onClose} aria-label={displayedContent.closeLabel}>
                  <X size={20} aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div
            key={displayedContent.contentKey || 'shop-drawer-content'}
            className="shop-drawer-stage"
            style={{ '--shop-drawer-step-offset': `${stepDirection * 28}px` }}
          >
            <div ref={contentRef} className="shop-drawer-content" data-lenis-prevent>
              <div className="shop-drawer-step">{displayedContent.children}</div>
            </div>
            {displayedContent.footer ? (
              <div className="shop-drawer-footer-shell">{displayedContent.footer}</div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  ) : null;

  return typeof document !== 'undefined' && drawerLayer
    ? createPortal(drawerLayer, document.body)
    : drawerLayer;
}
