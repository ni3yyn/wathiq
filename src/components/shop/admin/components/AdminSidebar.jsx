import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, Boxes, LayoutDashboard, Package, ShoppingBag, X, LogOut, ShieldCheck,
} from 'lucide-react';

const NAV = [
  { id: 'overview', icon: LayoutDashboard, key: 'overview' },
  { id: 'products', icon: Package, key: 'products' },
  { id: 'orders', icon: ShoppingBag, key: 'orders' },
];

export default function AdminSidebar({
  activeView, onNavigate, mobileOpen, onClose, copy, counts, onSignOut, email,
}) {
  return (
    <>
      {mobileOpen ? <button type="button" className="shop-admin-scrim" onClick={onClose} aria-label={copy.close} /> : null}
      <aside id="shop-admin-navigation" aria-label={copy.dashboard}
        className={'shop-admin-sidebar' + (mobileOpen ? ' is-mobile-open' : '')}>
        <div className="shop-admin-brand">
          <span className="shop-admin-brand-mark"><ShieldCheck size={20} strokeWidth={1.7} /></span>
          <span><strong>وثيق</strong><small>SHOP CONTROL</small></span>
          <button type="button" className="shop-admin-mobile-close" onClick={onClose} aria-label={copy.close} title={copy.close}>
            <X size={19} />
          </button>
        </div>

        <p className="shop-admin-nav-caption">{copy.dashboard}</p>
        <nav className="shop-admin-nav" aria-label={copy.dashboard}>
          {NAV.map(({ id, icon: Icon, key }) => (
            <button
              type="button"
              key={id}
              className={'shop-admin-nav-item' + (activeView === id ? ' is-active' : '')}
              onClick={() => onNavigate(id)}
              aria-current={activeView === id ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
              <span>{copy[key]}</span>
              {id === 'orders' && counts.pending > 0 ? <small>{counts.pending}</small> : null}
            </button>
          ))}
        </nav>

        <div className="shop-admin-sidebar-bottom">
          <Link to="/shop" className="shop-admin-store-link" target="_blank" rel="noreferrer">
            <span>{copy.viewStore}</span><ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <div className="shop-admin-account">
            <span className="shop-admin-account-avatar"><Boxes size={17} /></span>
            <span className="shop-admin-account-copy"><strong>{email || 'Wathiq Admin'}</strong><small>ADMINISTRATOR</small></span>
          </div>
          <button type="button" className="shop-admin-signout" onClick={onSignOut}>
            <LogOut size={16} aria-hidden="true" /><span>{copy.signOut}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
