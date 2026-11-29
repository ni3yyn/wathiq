import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useShopReducedMotion } from '../shopMotion';

export default function ShopDrawer({
  open, onClose, title, eyebrow, description, children, footer, dir, closeLabel, contentKey,
}) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const titleId = useId();
  const prefersReducedMotion = useShopReducedMotion();
  const readingDirection = dir === 'rtl' ? -1 : 1;
  const stepDirection = contentKey === 'checkout'
    ? readingDirection
    : contentKey === 'cart' ? -readingDirection : readingDirection;
  const currentStepRef = useRef({ key: contentKey, children, direction: stepDirection });
  const pendingStepRef = useRef({ key: contentKey, children, direction: stepDirection });
  const wasOpenRef = useRef(open);
  const [stepPresentation, setStepPresentation] = useState(() => ({
    key: contentKey, children, direction: stepDirection, phase: 'enter',
  }));
  pendingStepRef.current = { key: contentKey, children, direction: stepDirection };
  if (stepPresentation.key === contentKey && stepPresentation.phase === 'enter') {
    currentStepRef.current = { key: contentKey, children, direction: stepDirection };
  }

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.querySelector('button:not([disabled]), input:not([disabled]), textarea:not([disabled])')?.focus();
    }, 40);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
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
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  useLayoutEffect(() => {
    if (open && contentRef.current) contentRef.current.scrollTop = 0;
  }, [open, contentKey]);

  useLayoutEffect(() => {
    if (stepPresentation.key === contentKey) {
      wasOpenRef.current = open;
      return undefined;
    }

    const outgoing = currentStepRef.current;
    const shouldAnimateExit = open && wasOpenRef.current && Boolean(outgoing.children) && !prefersReducedMotion;
    wasOpenRef.current = open;

    if (!shouldAnimateExit) {
      const incoming = pendingStepRef.current;
      const nextStep = { ...incoming, phase: 'enter' };
      currentStepRef.current = nextStep;
      setStepPresentation(nextStep);
      return undefined;
    }

    setStepPresentation({ ...outgoing, direction: stepDirection, phase: 'exit' });
    const timer = window.setTimeout(() => {
      const incoming = pendingStepRef.current;
      const nextStep = { ...incoming, phase: 'enter' };
      currentStepRef.current = nextStep;
      setStepPresentation(nextStep);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [contentKey, open, stepDirection, prefersReducedMotion, stepPresentation.key]);

  const drawerLayer = (
    <div className="wathiq-shop shop-drawer-portal-root" dir={dir}>
      <div
        className={'shop-drawer-layer' + (open ? ' is-open' : '')}
        dir={dir}
        aria-hidden={!open}
        inert={!open}
        onClick={open ? onClose : undefined}
      >
        <aside
          ref={panelRef}
          className="shop-drawer"
          role="dialog"
          aria-modal={open ? 'true' : undefined}
          aria-labelledby={titleId}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="shop-drawer-heading">
            <div>
              {eyebrow && <p className="shop-eyebrow">{eyebrow}</p>}
              <h2 id={titleId}>{title}</h2>
              {description && <p className="shop-drawer-description">{description}</p>}
            </div>
            <button type="button" className="shop-drawer-close" onClick={onClose} aria-label={closeLabel}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div ref={contentRef} className="shop-drawer-content" data-lenis-prevent>
            <div
              key={stepPresentation.key || 'shop-drawer-content'}
              className={'shop-drawer-step' + (stepPresentation.phase === 'exit' ? ' is-exiting' : ' is-entering')}
              style={{
                '--shop-step-direction': String(stepPresentation.direction),
                '--shop-step-motion': prefersReducedMotion ? '0ms' : '300ms',
              }}
            >
              {stepPresentation.children}
            </div>
          </div>
          {footer ? <div className="shop-drawer-footer-shell">{footer}</div> : null}
        </aside>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawerLayer, document.body) : drawerLayer;
}
