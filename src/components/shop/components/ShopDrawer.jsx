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
  const [previousContent, setPreviousContent] = useState(null);
  const [isSliding, setIsSliding] = useState(false);
  const displayedContentRef = useRef(displayedContent);
  displayedContentRef.current = displayedContent;
  const transitionTimerRef = useRef(0);
  const transitionFramesRef = useRef([]);
  const openFramesRef = useRef([]);
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  const readingDirection = displayedContent.dir === 'rtl' ? -1 : 1;
  // The drawer keeps its original locale-aware step direction.
  const stepDirection = displayedContent.contentKey === 'checkout'
    ? readingDirection
    : displayedContent.contentKey === 'cart' ? -readingDirection : readingDirection;

  // Purchase steps keep both panels mounted for one full-width, full-height
  // sweep. Header, scroll body and footer all belong to the same moving panel.
  useLayoutEffect(() => {
    const nextContent = {
      title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader,
    };
    const currentContent = displayedContentRef.current;

    if (!open) {
      setIsVisible(false);
      setDisplayedContent(nextContent);
      setPreviousContent(null);
      setIsSliding(false);
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
      transitionFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
      transitionFramesRef.current = [];
      return;
    }

    setIsMounted(true);

    const stepChanged = currentContent.contentKey !== contentKey;
    const canSweep = stepChanged
      && currentContent.compactHeader
      && compactHeader
      && isVisibleRef.current
      && !prefersReducedMotion;

    if (canSweep) {
      setPreviousContent(currentContent);
      setDisplayedContent(nextContent);
      setIsSliding(false);

      window.clearTimeout(transitionTimerRef.current);
      transitionFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
      transitionFramesRef.current = [];

      const firstFrame = window.requestAnimationFrame(() => {
        const secondFrame = window.requestAnimationFrame(() => setIsSliding(true));
        transitionFramesRef.current = [secondFrame];
      });
      transitionFramesRef.current = [firstFrame];

      // A fallback covers interrupted / non-firing transitionend events.
      transitionTimerRef.current = window.setTimeout(() => {
        setIsSliding(false);
        setPreviousContent(null);
        transitionTimerRef.current = 0;
      }, 620);
    } else {
      setDisplayedContent(nextContent);
      if (stepChanged) {
        setPreviousContent(null);
        setIsSliding(false);
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = 0;
      }
    }

    if (!isVisibleRef.current) {
      openFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
      const firstFrame = window.requestAnimationFrame(() => {
        const secondFrame = window.requestAnimationFrame(() => setIsVisible(true));
        openFramesRef.current = [secondFrame];
      });
      openFramesRef.current = [firstFrame];
    }
  }, [open, title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader, prefersReducedMotion]);

  useEffect(() => () => {
    window.clearTimeout(transitionTimerRef.current);
    [...transitionFramesRef.current, ...openFramesRef.current].forEach((frame) => window.cancelAnimationFrame(frame));
  }, []);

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
      )).filter((element) => !element.closest('[inert]'));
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
          {displayedContent.compactHeader ? (() => {
            const renderPurchasePanel = (content, outgoing = false) => {
              const panelTitleId = outgoing ? `${titleId}-previous` : titleId;
              const panelDirection = content.dir === 'rtl' ? -1 : 1;
              const panelStepDirection = content.contentKey === 'checkout'
                ? panelDirection
                : content.contentKey === 'cart' ? -panelDirection : panelDirection;
              return (
                <section
                  key={`${content.contentKey || 'purchase'}-${outgoing ? 'outgoing' : 'current'}`}
                  className="shop-purchase-flow-panel"
                  dir={content.dir}
                  aria-hidden={outgoing ? 'true' : undefined}
                  inert={outgoing ? true : undefined}
                >
                  <div className="shop-drawer-heading">
                    <h2 id={panelTitleId}>{content.title}</h2>
                  </div>
                  <div
                    className="shop-drawer-stage"
                    style={{ '--shop-drawer-step-offset': `${panelStepDirection * 28}px` }}
                  >
                    <div
                      ref={outgoing ? undefined : contentRef}
                      className="shop-drawer-content"
                      data-lenis-prevent
                    >
                      <div className="shop-drawer-step">{content.children}</div>
                    </div>
                    {content.footer ? (
                      <div className="shop-drawer-footer-shell">{content.footer}</div>
                    ) : null}
                  </div>
                </section>
              );
            };

            if (!previousContent) {
              return (
                <div className="shop-purchase-flow">
                  {renderPurchasePanel(displayedContent)}
                </div>
              );
            }

            const isRtl = displayedContent.dir === 'rtl';
            const fromTransform = isRtl ? -50 : 0;
            const toTransform = isRtl ? 0 : -50;
            return (
              <div className={'shop-purchase-flow is-transitioning' + (isSliding ? ' is-sliding' : '')}>
                <div
                  className="shop-purchase-flow-track"
                  style={{ transform: `translate3d(${isSliding ? toTransform : fromTransform}%,0,0)` }}
                  onTransitionEnd={(event) => {
                    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
                    window.clearTimeout(transitionTimerRef.current);
                    transitionTimerRef.current = 0;
                    setIsSliding(false);
                    setPreviousContent(null);
                  }}
                >
                  {isRtl ? (
                    <>
                      {renderPurchasePanel(displayedContent)}
                      {renderPurchasePanel(previousContent, true)}
                    </>
                  ) : (
                    <>
                      {renderPurchasePanel(previousContent, true)}
                      {renderPurchasePanel(displayedContent)}
                    </>
                  )}
                </div>
              </div>
            );
          })() : (
            <>
              <div className="shop-drawer-heading">
                <div className="shop-drawer-heading-copy">
                  {displayedContent.eyebrow && <p className="shop-eyebrow">{displayedContent.eyebrow}</p>}
                  <h2 id={titleId}>{displayedContent.title}</h2>
                  {displayedContent.description && <p className="shop-drawer-description">{displayedContent.description}</p>}
                </div>
                <button type="button" className="shop-drawer-close" onClick={onClose} aria-label={displayedContent.closeLabel}>
                  <X size={20} aria-hidden="true" />
                </button>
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
            </>
          )}
        </aside>
      </div>
    </div>
  ) : null;

  return typeof document !== 'undefined' && drawerLayer
    ? createPortal(drawerLayer, document.body)
    : drawerLayer;
}
