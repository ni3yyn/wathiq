import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useShopReducedMotion } from '../shopMotion';

const panelSpring = {
  type: 'spring',
  stiffness: 330,
  damping: 34,
  mass: 0.86,
};

const overlayTransition = {
  duration: 0.24,
  ease: [0.22, 1, 0.36, 1],
};

const stepVariants = {
  enter: (direction) => ({
    x: direction * 28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction * -28,
    opacity: 0,
  }),
};

export default function ShopDrawer({
  open, onClose, title, eyebrow, description, children, footer, dir, closeLabel, contentKey,
}) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const titleId = useId();
  const prefersReducedMotion = useShopReducedMotion();
  const readingDirection = dir === 'rtl' ? -1 : 1;
  // The drawer is anchored to the right edge in both locales.
  const stepDirection = contentKey === 'checkout'
    ? readingDirection
    : contentKey === 'cart' ? -readingDirection : readingDirection;

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])'
      )?.focus();
    });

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
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open && contentRef.current) contentRef.current.scrollTop = 0;
  }, [open, contentKey]);

  const transition = prefersReducedMotion ? { duration: 0 } : panelSpring;
  const fadeTransition = prefersReducedMotion ? { duration: 0 } : overlayTransition;
  const stepMotion = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] };

  const drawerLayer = (
    <div className="wathiq-shop shop-drawer-portal-root" dir={dir}>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="wathiq-shop-drawer-layer"
            className="shop-drawer-layer"
            dir={dir}
            style={{ direction: 'ltr' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fadeTransition}
            onClick={onClose}
          >
            <motion.aside
              ref={panelRef}
              className="shop-drawer"
              dir={dir}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={transition}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="shop-drawer-heading">
                <div className="shop-drawer-heading-copy">
                  {eyebrow && <p className="shop-eyebrow">{eyebrow}</p>}
                  <h2 id={titleId}>{title}</h2>
                  {description && <p className="shop-drawer-description">{description}</p>}
                </div>
                <button type="button" className="shop-drawer-close" onClick={onClose} aria-label={closeLabel}>
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false} custom={stepDirection}>
                <motion.div
                  key={contentKey || 'shop-drawer-content'}
                  className="shop-drawer-stage"
                  custom={stepDirection}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={stepMotion}
                >
                  <div ref={contentRef} className="shop-drawer-content" data-lenis-prevent>
                    <div className="shop-drawer-step">{children}</div>
                  </div>

                  {footer ? <div className="shop-drawer-footer-shell">{footer}</div> : null}
                </motion.div>
              </AnimatePresence>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawerLayer, document.body) : drawerLayer;
}
