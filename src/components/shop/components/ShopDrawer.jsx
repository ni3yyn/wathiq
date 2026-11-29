import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export default function ShopDrawer({
  open, onClose, title, eyebrow, description, children, footer, dir, closeLabel, contentKey,
}) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const titleId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches);
  const offset = prefersReducedMotion ? 0 : (dir === 'rtl' ? -28 : 28);
  const enterOffset = isMobile ? { x: 0, y: prefersReducedMotion ? 0 : 24 } : { x: offset, y: 0 };
  const readingDirection = dir === 'rtl' ? -1 : 1;
  const stepDirection = contentKey === 'checkout'
    ? readingDirection
    : contentKey === 'cart' ? -readingDirection : 0;
  const stepVariants = {
    enter: (direction) => ({
      x: direction * (prefersReducedMotion ? 0 : 34),
      opacity: prefersReducedMotion ? 1 : 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (direction) => ({
      x: direction * (prefersReducedMotion ? 0 : -34),
      opacity: prefersReducedMotion ? 1 : 0,
    }),
  };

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

  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)');
    const update = (event) => setIsMobile(event.matches);
    setIsMobile(media.matches);
    if (media.addEventListener) media.addEventListener('change', update);
    else media.addListener(update);
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', update);
      else media.removeListener(update);
    };
  }, []);

  useLayoutEffect(() => {
    if (open && contentRef.current) contentRef.current.scrollTop = 0;
  }, [open, contentKey]);

  const drawerLayer = (
    <div className="wathiq-shop shop-drawer-portal-root" dir={dir}>
    <AnimatePresence>
      {open && (
        <motion.div
          key="wathiq-shop-drawer-layer"
          className="shop-drawer-layer"
          dir={dir}
          initial={{ opacity: 0, backgroundColor: 'rgba(16,32,26,0)' }}
          animate={{ opacity: 1, backgroundColor: 'rgba(16,32,26,.24)' }}
          exit={{ opacity: 0, backgroundColor: 'rgba(16,32,26,0)' }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
          onClick={onClose}
        >
          <motion.aside
            ref={panelRef}
            className="shop-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={enterOffset}
            animate={{ x: 0, y: 0 }}
            exit={enterOffset}
            transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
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
              <AnimatePresence mode="wait" initial={false} custom={stepDirection}>
                <motion.div
                  key={contentKey || 'shop-drawer-content'}
                  className="shop-drawer-step"
                  custom={stepDirection}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.3,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </div>
            {footer ? <div className="shop-drawer-footer-shell">{footer}</div> : null}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawerLayer, document.body) : drawerLayer;
}
