import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { AlertCircle, LayoutDashboard, Menu, Package, RefreshCw, ShoppingBag } from 'lucide-react';
import { useLang } from '../../../context/LangContext';
import { useAppContext } from '../../AppContext';
import { auth } from '../../../firebase';
import SEO from '../../SEO';
import { ShopDrawer } from '../components/ShopPurchaseFlow';
import {
  AdminOrders, AdminOverview, AdminProducts, AdminSidebar, OrderDetails, ProductEditor,
} from './components';
import {
  deleteShopProduct, saveShopProduct, setShopProductActive, subscribeToShopAdminData, updateShopOrder,
} from './shopAdminService';
import { formatAdminDate, getShopAdminCopy, timestampToDate } from './shopAdminUtils';
import './ShopAdminPage.css';

const getMillis = (value) => timestampToDate(value)?.getTime() || 0;

export default function ShopAdminPage() {
  const { lang = 'ar' } = useLang();
  const { user, userProfile } = useAppContext();
  const navigate = useNavigate();
  const copy = useMemo(() => getShopAdminCopy(lang), [lang]);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const account = user || userProfile;
  const [activeView, setActiveView] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopData, setShopData] = useState({ products: [], orders: [], loading: true, error: null });
  const [drawer, setDrawer] = useState(null);
  const [notice, setNotice] = useState(null);
  const [retryToken, setRetryToken] = useState(0);
  const noticeTimer = useRef(null);

  useEffect(() => {
    setShopData((current) => ({ ...current, loading: true, error: null }));
    return subscribeToShopAdminData(
      (next) => setShopData(next),
      (error) => console.error('[Wathiq Shop Admin] Live data subscription failed:', error)
    );
  }, [retryToken]);

  useEffect(() => () => {
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
  }, []);

  const announce = useCallback((message, tone = 'success') => {
    setNotice({ message, tone });
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4200);
  }, []);

  const products = useMemo(() => [...shopData.products].sort((a, b) => {
    const updated = getMillis(b.updatedAt || b.createdAt) - getMillis(a.updatedAt || a.createdAt);
    return updated || (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0);
  }), [shopData.products]);

  const orders = useMemo(() => [...shopData.orders].sort((a, b) =>
    getMillis(b.createdAt) - getMillis(a.createdAt)
  ), [shopData.orders]);

  const stats = useMemo(() => ({
    products: products.length,
    activeProducts: products.filter((product) => product.isActive === true).length,
    orders: orders.length,
    pendingOrders: orders.filter((order) => !order.status || order.status === 'awaiting_confirmation').length,
  }), [products, orders]);

  const handleSaveProduct = async ({ productId, payload, imageFile }) => {
    try {
      await saveShopProduct({ productId, payload, imageFile });
      setDrawer(null);
      announce(copy.saveSuccess);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Product save failed:', error);
      announce(copy.saveError, 'error');
      throw error;
    }
  };

  const handleToggleProduct = async (product, isActive) => {
    try {
      await setShopProductActive(product.id, isActive);
      announce(isActive ? copy.publish + ' ✓' : copy.hide + ' ✓');
    } catch (error) {
      console.error('[Wathiq Shop Admin] Product visibility update failed:', error);
      announce(copy.saveError, 'error');
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(copy.deleteConfirm)) return;
    try {
      await deleteShopProduct(product);
      announce(copy.deleteSuccess);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Product deletion failed:', error);
      announce(copy.saveError, 'error');
    }
  };

  const handleSaveOrder = async (update) => {
    try {
      await updateShopOrder(update);
      setDrawer(null);
      announce(copy.orderUpdated);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Order update failed:', error);
      announce(copy.orderSaveError, 'error');
      throw error;
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('[Wathiq Shop Admin] Sign-out failed:', error);
      announce(copy.saveError, 'error');
    }
  };

  const handleNavigate = (view) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const viewTitle = activeView === 'products' ? copy.products : activeView === 'orders' ? copy.orders : copy.overview;

  return (
    <div className="search-home-wrapper shop-admin" dir={dir}>
      <SEO title={copy.dashboard} description={copy.subtitle} lang={lang} />
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>

      <div className="shop-admin-shell">
        <AdminSidebar
          activeView={activeView}
          onNavigate={handleNavigate}
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          copy={copy}
          counts={{ pending: stats.pendingOrders }}
          onSignOut={handleSignOut}
          email={account?.email}
        />

        <main className="shop-admin-main">
          <header className="shop-admin-topbar">
            <button type="button" className="shop-admin-menu-trigger" onClick={() => setMobileMenuOpen(true)}
              aria-label={copy.dashboard} aria-expanded={mobileMenuOpen}>
              <Menu size={20} aria-hidden="true" />
            </button>
            <div className="shop-admin-page-heading">
              <p className="shop-admin-kicker">{copy.eyebrow}</p>
              <h1>{viewTitle}</h1>
              <p>{activeView === 'overview' ? copy.subtitle : copy.welcome}</p>
            </div>
            <div className="shop-admin-topbar-side">
              <span className="shop-admin-today">{formatAdminDate(new Date(), lang)}</span>
              <span className="shop-admin-topbar-avatar"><LayoutDashboard size={17} /></span>
            </div>
          </header>

          {notice ? (
            <div className={'shop-admin-notice shop-admin-notice--' + notice.tone} role="status">
              <span>{notice.message}</span>
              <button type="button" onClick={() => setNotice(null)} aria-label={copy.close}>×</button>
            </div>
          ) : null}

          {shopData.error ? (
            <div className="shop-admin-error-banner" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{copy.loadError}</span>
              <button type="button" onClick={() => setRetryToken((value) => value + 1)}>
                <RefreshCw size={15} aria-hidden="true" />{copy.reload}
              </button>
            </div>
          ) : null}

          {shopData.loading ? (
            <div className="shop-admin-loading">
              <span className="shop-admin-loading-mark"><ShoppingBag size={22} /></span>
              <strong>{copy.loading}</strong>
              <span className="shop-admin-loading-line" />
            </div>
          ) : (
            <>
              {activeView === 'overview' ? (
                <AdminOverview
                  products={products}
                  orders={orders}
                  stats={stats}
                  lang={lang}
                  copy={copy}
                  onViewProducts={() => handleNavigate('products')}
                  onViewOrders={() => handleNavigate('orders')}
                  onSelectOrder={(order) => setDrawer({ type: 'order', order })}
                />
              ) : null}

              {activeView === 'products' ? (
                <AdminProducts
                  products={products}
                  lang={lang}
                  copy={copy}
                  onCreate={() => setDrawer({ type: 'product', product: null })}
                  onEdit={(product) => setDrawer({ type: 'product', product })}
                  onToggle={handleToggleProduct}
                  onDelete={handleDeleteProduct}
                />
              ) : null}

              {activeView === 'orders' ? (
                <AdminOrders
                  orders={orders}
                  lang={lang}
                  copy={copy}
                  onSelect={(order) => setDrawer({ type: 'order', order })}
                />
              ) : null}
            </>
          )}
        </main>
      </div>

      <ShopDrawer
        open={drawer?.type === 'product'}
        onClose={() => setDrawer(null)}
        title={drawer?.product ? copy.update : copy.create}
        eyebrow={copy.products}
        description={drawer?.product ? copy.edit : copy.newProduct}
        dir={dir}
        closeLabel={copy.close}
      >
        {drawer?.type === 'product' ? (
          <ProductEditor key={drawer.product?.id || 'new-shop-product'} product={drawer.product}
            lang={lang} copy={copy} onSave={handleSaveProduct} onClose={() => setDrawer(null)} />
        ) : null}
      </ShopDrawer>

      <ShopDrawer
        open={drawer?.type === 'order'}
        onClose={() => setDrawer(null)}
        title={copy.orderDetails}
        eyebrow={drawer?.order?.orderNumber || copy.orders}
        description={copy.customerInfo}
        dir={dir}
        closeLabel={copy.close}
      >
        {drawer?.type === 'order' ? (
          <OrderDetails key={drawer.order.id} order={drawer.order} lang={lang} copy={copy}
            onSave={handleSaveOrder} onClose={() => setDrawer(null)} />
        ) : null}
      </ShopDrawer>
    </div>
  );
}
