import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import ShopDrawer from '../../components/ShopDrawer';
import '../../ShopPage.css';

export default function AdminDrawer({
  open, onClose, title, eyebrow, description, children, footer,
  dir = 'ltr', closeLabel, variant = 'default', contentKey = 'admin-order-details',
}) {
  const panelRef = useRef(null);
  const scrollRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    // The purchase variant delegates lifecycle, focus, scroll, header, footer,
    // close-button policy and sweep transitions to the shared ShopDrawer.
    if (variant === 'purchase' || !open) return undefined;

    const previousFocus = document.activeElement;
    const page = document.documentElement;
    const body = document.body;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const previousPageOverflow = page.style.overflow;
    const previousPageOverscroll = page.style.overscrollBehavior;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      overscrollBehavior: body.style.overscrollBehavior,
    };

    // Lock the document at its current position; body overflow alone does not
    // prevent the page from moving on iOS and other touch browsers.
    page.style.overflow = 'hidden';
    page.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = '-' + scrollY + 'px';
    body.style.left = '-' + scrollX + 'px';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    const focusFrame = window.requestAnimationFrame(() => {
      const firstControl = panelRef.current?.querySelector(
        'button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]'
      );
      (firstControl || panelRef.current)?.focus?.();
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      if (event.target?.closest?.('.shop-dropdown-menu')) return;
      const focusable = Array.from(panelRef.current.querySelectorAll(
        'button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      ));
      if (!focusable.length) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }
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
      document.removeEventListener('keydown', onKeyDown);
      page.style.overflow = previousPageOverflow;
      page.style.overscrollBehavior = previousPageOverscroll;
      Object.entries(previousBodyStyles).forEach(([key, value]) => {
        body.style[key] = value;
      });
      window.scrollTo(scrollX, scrollY);
      if (previousFocus?.isConnected) previousFocus.focus?.();
    };
  }, [open, onClose, variant]);

  if (variant === 'purchase') {
    return (
      <ShopDrawer
        open={open}
        onClose={onClose}
        title={title}
        dir={dir}
        closeLabel={closeLabel}
        contentKey={contentKey}
        footer={footer}
        compactHeader
      >
        {children}
      </ShopDrawer>
    );
  }

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className={'shop-admin-drawer-root' + (variant === 'purchase' ? ' is-purchase-style' : '')} dir="ltr">
      <div className="shop-admin-drawer-backdrop" onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}>
        <aside ref={panelRef} className="shop-admin-drawer-panel" dir={dir} role="dialog"
          aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
          <header className="shop-admin-drawer-heading">
            <div className="shop-admin-drawer-heading-copy">
              {eyebrow ? <p className="shop-admin-kicker">{eyebrow}</p> : null}
              <h2 id={titleId}>{title}</h2>
              {description ? <p>{description}</p> : null}
            </div>
            <button type="button" className="shop-admin-drawer-close" onClick={onClose} aria-label={closeLabel}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div ref={scrollRef} className="shop-admin-drawer-body" data-lenis-prevent>
            {children}
          </div>
          {footer ? <footer className="shop-admin-drawer-footer">{footer}</footer> : null}
        </aside>
      </div>
    </div>,
    document.body
  );
}
