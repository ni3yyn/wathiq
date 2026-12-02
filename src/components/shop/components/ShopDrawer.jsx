import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useShopReducedMotion } from '../shopMotion';
import './ShopDrawer.css';

/**
 * Shared drawer footer contract:
 * - content: optional summary placed above the actions
 * - secondary: optional quiet action
 * - primary: optional main action
 *
 * The component owns the action order, widths, spacing and safe-area shell.
 */
function renderDrawerFooter(footer, dir) {
  if (!footer) return null;

  const content = footer.content ?? null;
  const secondary = footer.secondary ?? null;
  const primary = footer.primary ?? null;
  const hasTwoActions = Boolean(secondary && primary);
  const hasOneAction = Boolean(secondary || primary) && !hasTwoActions;
  const footerDir = footer.dir || dir;

  if (content === null && !secondary && !primary) return null;

  return (
    <div className="shop-drawer-footer-shell">
      <div className="shop-drawer-footer" dir={footerDir}>
        {content !== null ? (
          <div className="shop-drawer-footer-content">{content}</div>
        ) : null}
        {secondary || primary ? (
          <div
            className={'shop-drawer-footer-actions' + (hasTwoActions ? ' has-two-actions' : hasOneAction ? ' has-one-action' : '')}
            dir="ltr"
          >
            {secondary ? (
              <div className="shop-drawer-footer-action shop-drawer-footer-action--secondary" dir={footerDir}>
                {secondary}
              </div>
            ) : null}
            {primary ? (
              <div className="shop-drawer-footer-action shop-drawer-footer-action--primary" dir={footerDir}>
                {primary}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function ShopDrawer({
  open, onClose, title, eyebrow, description, children, footer, dir, closeLabel, contentKey,
  compactHeader = false,
  prewarm = false,
  motionPreset = 'default',
  showCloseButton = true,
}) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const titleId = useId();
  const prefersReducedMotion = useShopReducedMotion();
  const usesRightSwipe = compactHeader || motionPreset === 'right-swipe';
  const [isMounted, setIsMounted] = useState(() => Boolean(open || prewarm));
  const [isVisible, setIsVisible] = useState(false);
  const [previousContent, setPreviousContent] = useState(null);
  const [isSliding, setIsSliding] = useState(false);
  const transitionTimerRef = useRef(0);
  const transitionFramesRef = useRef([]);
  const openFramesRef = useRef([]);
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  const incomingContent = {
    title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader, showCloseButton,
  };
  const incomingContentRef = useRef(incomingContent);
  incomingContentRef.current = incomingContent;
  const lastOpenContentRef = useRef(incomingContent);
  const keepIncomingWhileClosed = prewarm && lastOpenContentRef.current.contentKey === contentKey;
  const displayedContent = open || keepIncomingWhileClosed ? incomingContent : lastOpenContentRef.current;

  // Refresh only when the parent changes this drawer's content props.
  // Local sweep state never reruns this snapshot update.
  useEffect(() => {
    if ((open || prewarm) && lastOpenContentRef.current.contentKey === contentKey) {
      lastOpenContentRef.current = incomingContentRef.current;
    }
  }, [open, prewarm, title, eyebrow, description, children, footer, dir, closeLabel, contentKey, compactHeader, showCloseButton]);

  // Once cart content exists, mount its drawer off-screen before the user opens it.
  // Keep that DOM subtree alive after close so the next swipe never pays its mount cost.
  useLayoutEffect(() => {
    if (prewarm && !isMounted) setIsMounted(true);
  }, [prewarm, isMounted]);

  // Only opening/closing or changing steps runs this layout lifecycle.
  useLayoutEffect(() => {
    if (!open) {
      if (isVisibleRef.current) setIsVisible(false);
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = 0;
      transitionFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
      transitionFramesRef.current = [];
      setPreviousContent(null);
      setIsSliding(false);
      // Keep the last visible snapshot intact until the off-screen panel is reused.
      return;
    }

    const previous = lastOpenContentRef.current;
    const next = incomingContentRef.current;
    const stepChanged = previous.contentKey !== next.contentKey;

    if (!isMounted) setIsMounted(true);

    if (stepChanged) {
      lastOpenContentRef.current = next;
      const canSweep = previous.compactHeader
        && next.compactHeader
        && isVisibleRef.current
        && !prefersReducedMotion;

      window.clearTimeout(transitionTimerRef.current);
      transitionFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
      transitionFramesRef.current = [];

      if (canSweep) {
        setPreviousContent(previous);
        setIsSliding(false);
        const firstFrame = window.requestAnimationFrame(() => {
          const secondFrame = window.requestAnimationFrame(() => setIsSliding(true));
          transitionFramesRef.current = [secondFrame];
        });
        transitionFramesRef.current = [firstFrame];

        transitionTimerRef.current = window.setTimeout(() => {
          setIsSliding(false);
          setPreviousContent(null);
          transitionTimerRef.current = 0;
        }, 520);
      } else {
        setPreviousContent(null);
        setIsSliding(false);
        transitionTimerRef.current = 0;
      }
    }

    if (!isVisibleRef.current) {
      openFramesRef.current.forEach((frame) => window.cancelAnimationFrame(frame));
      // One frame is enough: mount/layout commits the off-screen state, then this
      // toggles the active class on the next paint without a double-rAF stall.
      const frame = window.requestAnimationFrame(() => {
        setIsVisible(true);
        openFramesRef.current = [];
      });
      openFramesRef.current = [frame];
    }
  }, [open, contentKey, compactHeader, dir, prefersReducedMotion, isMounted]);

  useEffect(() => () => {
    window.clearTimeout(transitionTimerRef.current);
    [...transitionFramesRef.current, ...openFramesRef.current].forEach((frame) => window.cancelAnimationFrame(frame));
  }, []);

  useEffect(() => {
    if (!open || !isMounted) return undefined;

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
  }, [open, isMounted, onClose]);

  useEffect(() => {
    if (isVisible && contentRef.current) contentRef.current.scrollTop = 0;
  }, [isVisible, contentKey]);

  const drawerLayer = isMounted ? (
    <div
      className={'wathiq-shop shop-drawer-portal-root' + (isVisible ? ' is-drawer-open' : '')}
      dir={displayedContent.dir}
    >
      <div
        className={'shop-drawer-layer' + (isVisible ? ' is-open' : '') + (displayedContent.compactHeader ? ' shop-drawer-layer--compact' : '') + (usesRightSwipe ? ' shop-drawer-layer--right-swipe' : '')}
        dir={displayedContent.dir}
        style={{ direction: 'ltr' }}
        aria-hidden={!isVisible}
        inert={!isVisible ? true : undefined}
        onClick={() => { if (isVisibleRef.current) onClose(); }}
      >
        <aside
          ref={panelRef}
          className={'shop-drawer' + (displayedContent.compactHeader ? ' shop-drawer--compact' : '') + (usesRightSwipe ? ' shop-drawer--right-swipe' : '')}
          dir={displayedContent.dir}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(event) => event.stopPropagation()}
        >
          {displayedContent.compactHeader ? (() => {
            const renderPurchasePanel = (content, outgoing = false) => {
              const panelTitleId = outgoing ? `${titleId}-previous` : titleId;
              return (
                <section
                  key={content.contentKey || 'purchase'}
                  className="shop-drawer-flow-panel"
                  dir={content.dir}
                  aria-hidden={outgoing ? 'true' : undefined}
                  inert={outgoing ? true : undefined}
                >
                  <div className="shop-drawer-heading">
                    <h2 id={panelTitleId}>{content.title}</h2>
                  </div>
                  <div className="shop-drawer-stage">
                    <div
                      ref={outgoing ? undefined : contentRef}
                      className="shop-drawer-content"
                      data-lenis-prevent
                    >
                      <div className="shop-drawer-step">{content.children}</div>
                    </div>
                    {renderDrawerFooter(content.footer, content.dir)}
                  </div>
                </section>
              );
            };

            const isTransitioning = Boolean(previousContent);
            const isRtl = displayedContent.dir === 'rtl';
            const fromTransform = isRtl ? -50 : 0;
            const toTransform = isRtl ? 0 : -50;
            return (
              <div className={'shop-drawer-flow' + (isTransitioning ? ' is-transitioning' : '') + (isSliding ? ' is-sliding' : '')}>
                <div
                  className="shop-drawer-flow-track"
                  style={{
                    transform: isTransitioning
                      ? `translate3d(${isSliding ? toTransform : fromTransform}%,0,0)`
                      : 'translate3d(0,0,0)',
                  }}
                  onTransitionEnd={(event) => {
                    if (!isTransitioning || event.target !== event.currentTarget || event.propertyName !== 'transform') return;
                    window.clearTimeout(transitionTimerRef.current);
                    transitionTimerRef.current = 0;
                    setIsSliding(false);
                    setPreviousContent(null);
                  }}
                >
                  {isTransitioning ? (
                    isRtl ? (
                      <>
                        {renderPurchasePanel(displayedContent)}
                        {renderPurchasePanel(previousContent, true)}
                      </>
                    ) : (
                      <>
                        {renderPurchasePanel(previousContent, true)}
                        {renderPurchasePanel(displayedContent)}
                      </>
                    )
                  ) : renderPurchasePanel(displayedContent)}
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
                {displayedContent.showCloseButton !== false ? (
                  <button type="button" className="shop-drawer-close" onClick={onClose} aria-label={displayedContent.closeLabel}>
                    <X size={20} aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div
                key={displayedContent.contentKey || 'shop-drawer-content'}
                className="shop-drawer-stage"
              >
                <div ref={contentRef} className="shop-drawer-content" data-lenis-prevent>
                  <div className="shop-drawer-step">{displayedContent.children}</div>
                </div>
                {renderDrawerFooter(displayedContent.footer, displayedContent.dir)}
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
