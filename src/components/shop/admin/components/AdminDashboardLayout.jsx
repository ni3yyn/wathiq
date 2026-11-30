import React, { useEffect, useRef } from 'react';
import { Menu, RefreshCw } from 'lucide-react';
import AdminSidebar from './AdminSidebar';
import { formatAdminDate } from '../shopAdminUtils';

export default function AdminDashboardLayout({
  activeView, onNavigate, mobileOpen, onMobileOpen, onMobileClose,
  copy, counts, onSignOut, email, title, description, lang,
  onRefresh, refreshing, realtimeStatus, lastUpdated, children,
}) {
  const menuButtonRef = useRef(null);
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = window.requestAnimationFrame(() => {
      document.querySelector('.shop-admin-sidebar.is-mobile-open .shop-admin-nav-item')?.focus();
    });
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); onMobileClose(); return; }
      if (event.key !== 'Tab') return;
      const panel = document.querySelector('.shop-admin-sidebar.is-mobile-open');
      if (!panel) return;
      const focusable = Array.from(panel.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      menuButtonRef.current?.focus();
    };
  }, [mobileOpen, onMobileClose]);

  const syncTone = realtimeStatus === 'live' ? 'live'
    : realtimeStatus === 'reconnecting' || realtimeStatus === 'offline' ? 'warning' : 'connecting';
  const syncLabel = syncTone === 'live' ? copy.synced : syncTone === 'warning' ? copy.syncIssue : copy.syncing;
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  const now = new Date();
  const updatedAt = lastUpdated ? new Date(lastUpdated) : null;
  const updatedTime = updatedAt && !Number.isNaN(updatedAt.getTime())
    ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(updatedAt) : null;

  return (
    <div className="search-home-wrapper shop-admin" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="shop-admin-shell">
        <AdminSidebar activeView={activeView} onNavigate={onNavigate} mobileOpen={mobileOpen}
          onClose={onMobileClose} copy={copy} counts={counts} onSignOut={onSignOut} email={email} />
        <main className="shop-admin-main">
          <header className="shop-admin-topbar">
            <div className="shop-admin-header-utility">
              <button ref={menuButtonRef} type="button" className="shop-admin-menu-trigger"
                onClick={onMobileOpen} aria-label={copy.openMenu} aria-expanded={mobileOpen}
                aria-controls="shop-admin-navigation"><Menu size={20} aria-hidden="true" /></button>
              <div className="shop-admin-header-brandline">
                <strong>WATHIQ</strong><span aria-hidden="true">/</span><span>{copy.dashboard}</span>
              </div>
              <div className="shop-admin-topbar-side">
                <span className={'shop-admin-sync-status is-' + syncTone} aria-label={syncLabel}>{syncLabel}</span>
                <time className="shop-admin-today" dateTime={now.toISOString()}>{formatAdminDate(now, lang)}</time>
                <button type="button" className="shop-admin-refresh" onClick={onRefresh} disabled={refreshing}
                  aria-label={refreshing ? copy.refreshing : copy.refresh} title={refreshing ? copy.refreshing : copy.refresh}>
                  <RefreshCw size={16} className={refreshing ? 'is-spinning' : ''} aria-hidden="true" /><span>{copy.refresh}</span>
                </button>
              </div>
            </div>
            <div className="shop-admin-heading-row">
              <div className="shop-admin-page-heading">
                <p className="shop-admin-kicker">{copy.eyebrow}</p><h1>{title}</h1>
                {description ? <p>{description}</p> : null}
              </div>
              <div className="shop-admin-header-context">
                <span>{lastUpdated ? copy.lastUpdated : syncLabel}</span>
                <strong>{updatedTime || formatAdminDate(now, lang)}</strong>
              </div>
            </div>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
