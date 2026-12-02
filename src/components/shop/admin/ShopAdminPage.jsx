import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Save, ShoppingBag } from 'lucide-react';
import { useLang } from '../../../context/LangContext';
import { useLocation, useNavigate } from 'react-router-dom';
import SEO from '../../SEO';
import AdminDrawer from './components/AdminDrawer';
import ShopPrimaryButton from '../components/ShopPrimaryButton';
import {
  AdminOrders, AdminOverview, AdminProducts, AdminDashboardLayout, OrderDetails, ProductEditor,
} from './components';
import {
  deleteShopProduct, saveShopProduct, setShopProductActive, subscribeToShopAdminData, updateShopOrder,
} from './shopAdminService';
import { getShopAdminCopy, timestampToDate } from './shopAdminUtils';
import { supabase } from '../../../supabaseClient';
import './ShopAdminPage.css';

const getMillis = (value) => timestampToDate(value)?.getTime() || 0;

const SHOP_AUTH_COPY = {
  ar: {
    eyebrow: 'وثيق / إدارة المتجر',
    title: 'تسجيل الدخول',
    subtitle: 'هذه المساحة مخصصة لإدارة متجر وثيق فقط.',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    submit: 'دخول إلى لوحة المتجر',
    submitting: 'جارٍ التحقق...',
    invalid: 'تعذر تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور.',
    denied: 'هذا الحساب غير مخوّل لإدارة المتجر.',
    verification: 'تعذر التحقق من صلاحية الحساب. حاول مجدداً.',
  },
  fr: {
    eyebrow: 'WATHIQ / ADMIN BOUTIQUE',
    title: 'Connexion',
    subtitle: 'Espace réservé à la gestion de la boutique Wathiq.',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    submit: 'Ouvrir le tableau de bord',
    submitting: 'Vérification...',
    invalid: 'Connexion impossible. Vérifiez vos identifiants.',
    denied: 'Ce compte ne peut pas gérer la boutique.',
    verification: 'Impossible de vérifier les autorisations. Réessayez.',
  },
  en: {
    eyebrow: 'WATHIQ / SHOP CONTROL',
    title: 'Shop administrator sign in',
    subtitle: 'This area is exclusively for managing the Wathiq shop.',
    email: 'Email address',
    password: 'Password',
    submit: 'Open shop dashboard',
    submitting: 'Verifying...',
    invalid: 'Sign-in failed. Check your email and password.',
    denied: 'This account is not authorized to manage the shop.',
    verification: 'Could not verify administrator access. Please try again.',
  },
};

export default function ShopAdminPage() {
  const { lang = 'ar' } = useLang();
  const copy = SHOP_AUTH_COPY[lang] || SHOP_AUTH_COPY.ar;
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const [authState, setAuthState] = useState({
    loading: true, user: null, authorized: false, error: '',
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    let active = true;

    const verifySession = async (session) => {
      if (!session?.user) {
        if (active) setAuthState({ loading: false, user: null, authorized: false, error: '' });
        return;
      }

      const { data: allowed, error } = await supabase.rpc('is_shop_admin');
      if (!active) return;

      if (error || allowed !== true) {
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
        if (active) {
          setAuthState({
            loading: false, user: null, authorized: false,
            error: error ? copy.verification : copy.denied,
          });
        }
        return;
      }

      setLoginError('');
      setAuthState({ loading: false, user: session.user, authorized: true, error: '' });
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        if (active) void verifySession(session);
      }, 0);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setAuthState({ loading: false, user: null, authorized: false, error: copy.verification });
      } else {
        void verifySession(data.session);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [copy.verification, copy.denied]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error || !data?.user) {
        setLoginError(copy.invalid);
        return;
      }

      const { data: allowed, error: accessError } = await supabase.rpc('is_shop_admin');
      if (accessError || allowed !== true) {
        await supabase.auth.signOut({ scope: 'local' });
        setLoginError(accessError ? copy.verification : copy.denied);
        return;
      }

      setPassword('');
      setAuthState({ loading: false, user: data.user, authorized: true, error: '' });
    } catch (error) {
      console.error('[Wathiq Shop Admin] Supabase sign-in failed:', error);
      setLoginError(copy.invalid);
    } finally {
      setSubmitting(false);
    }
  };

  if (authState.loading) {
    return (
      <div className="search-home-wrapper shop-admin" dir={dir}>
        <div className="shop-admin-auth-loading">
          <span className="shop-admin-auth-mark"><ShoppingBag size={23} /></span>
          <strong>{copy.submitting}</strong>
        </div>
      </div>
    );
  }

  if (!authState.user || !authState.authorized) {
    return (
      <div className="search-home-wrapper shop-admin" dir={dir}>
        <main className="shop-admin-auth-screen">
          <form className="shop-admin-auth-card" onSubmit={handleLogin}>
            <span className="shop-admin-auth-mark"><ShoppingBag size={24} /></span>
            <p className="shop-admin-auth-eyebrow">{copy.eyebrow}</p>
            <h1>{copy.title}</h1>
            <p className="shop-admin-auth-subtitle">{copy.subtitle}</p>
            {loginError || authState.error ? (
              <p className="shop-admin-auth-error" role="alert">{loginError || authState.error}</p>
            ) : null}
            <label className="shop-admin-auth-field">
              <span>{copy.email}</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                dir="ltr"
              />
            </label>
            <label className="shop-admin-auth-field">
              <span>{copy.password}</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                dir="ltr"
              />
            </label>
            <ShopPrimaryButton type="submit" disabled={submitting}>
              {submitting ? copy.submitting : copy.submit}
            </ShopPrimaryButton>
          </form>
        </main>
      </div>
    );
  }

  return <ShopAdminDashboard lang={lang} shopAdminUser={authState.user} />;
}

function ShopAdminDashboard({ lang, shopAdminUser }) {
  const copy = useMemo(() => getShopAdminCopy(lang), [lang]);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const location = useLocation();
  const navigate = useNavigate();
  const requestedView = new URLSearchParams(location.search).get('view');
  const activeView = requestedView === 'products' || requestedView === 'orders'
    ? requestedView : 'overview';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopData, setShopData] = useState({
    products: [], orders: [], loading: true, error: null,
    realtimeStatus: 'connecting', lastUpdated: null,
  });
  const shopDataRef = useRef(shopData);
  shopDataRef.current = shopData;
  const [drawer, setDrawer] = useState(null);
  const [drawerSaving, setDrawerSaving] = useState(false);
  const pendingDrawerRef = useRef(null);
  const locationRef = useRef(location);
  locationRef.current = location;
  const [notice, setNotice] = useState(null);
  const [retryToken, setRetryToken] = useState(0);
  const noticeTimer = useRef(null);
  const openMobileMenu = useCallback(() => setMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  useEffect(() => {
    setShopData((current) => ({ ...current, loading: true, error: null }));
    return subscribeToShopAdminData(
      (next) => setShopData(next),
      (error) => console.error('[Wathiq Shop Admin] Live data subscription failed:', error),
      shopDataRef.current
    );
  }, [retryToken]);

  useEffect(() => () => {
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
  }, []);

  // Each detail drawer gets a real history entry; Android's existing hash-first
  // back handler therefore closes the drawer before leaving the admin section.
  useEffect(() => {
    const hasDrawerHash = location.hash.startsWith('#admin-');
    if (hasDrawerHash) {
      if (pendingDrawerRef.current) {
        setDrawer(pendingDrawerRef.current);
        pendingDrawerRef.current = null;
      } else if (!drawer) {
        navigate({ pathname: location.pathname, search: location.search, hash: '' }, { replace: true });
      }
      return;
    }
    if (pendingDrawerRef.current) return;
    if (drawer) setDrawer(null);
  }, [location.hash, location.pathname, location.search, drawer, navigate]);

  const announce = useCallback((message, tone = 'success') => {
    setNotice({ message, tone });
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4600);
  }, []);

  const products = useMemo(() => [...shopData.products].sort((a, b) => {
    const updated = getMillis(b.updatedAt || b.createdAt) - getMillis(a.updatedAt || a.createdAt);
    return updated || (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0);
  }), [shopData.products]);

  const orders = useMemo(() => [...shopData.orders].sort((a, b) =>
    getMillis(b.createdAt) - getMillis(a.createdAt)
  ), [shopData.orders]);

  const inventory = useMemo(() => {
    const unavailable = products.filter((product) => product.inStock === false ||
      (typeof product.stock === 'number' && product.stock <= 0));
    const lowStock = products.filter((product) => product.inStock !== false &&
      typeof product.stock === 'number' && product.stock > 0 && product.stock <= 5);
    return { unavailable, lowStock };
  }, [products]);

  const stats = useMemo(() => ({
    products: products.length,
    activeProducts: products.filter((product) => product.isActive === true).length,
    orders: orders.length,
    pendingOrders: orders.filter((order) => !order.status || order.status === 'awaiting_confirmation').length,
    lowStock: inventory.lowStock.length,
    unavailable: inventory.unavailable.length,
    orderSubtotal: orders.reduce((sum, order) => sum + (Number(order.subtotalDzd) || 0), 0),
  }), [products, orders, inventory]);

  const openDrawer = useCallback((nextDrawer) => {
    setDrawerSaving(false);
    pendingDrawerRef.current = nextDrawer;
    setDrawer(nextDrawer);
    const currentLocation = locationRef.current;
    navigate({
      pathname: currentLocation.pathname,
      search: currentLocation.search,
      hash: '#admin-' + nextDrawer.type,
    }, { state: currentLocation.state });
  }, [navigate]);

  const closeDrawer = useCallback(() => {
    pendingDrawerRef.current = null;
    if (locationRef.current.hash.startsWith('#admin-')) navigate(-1);
    else setDrawer(null);
  }, [navigate]);

  const handleSaveProduct = async ({ productId, payload, imageFile }) => {
    try {
      await saveShopProduct({ productId, payload, imageFile });
      closeDrawer();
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

  const handleBulkToggle = async (productIds, isActive) => {
    const selected = products.filter((product) => productIds.includes(product.id));
    const results = await Promise.allSettled(selected.map((product) => setShopProductActive(product.id, isActive)));
    const failed = results.filter((result) => result.status === 'rejected').length;
    if (failed) {
      announce(failed === selected.length ? copy.saveError : copy.bulkPartial, 'error');
      return false;
    }
    announce(copy.bulkUpdated.replace('{count}', String(selected.length)));
    return true;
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
      closeDrawer();
      announce(copy.orderUpdated);
    } catch (error) {
      console.error('[Wathiq Shop Admin] Order update failed:', error);
      announce(copy.orderSaveError, 'error');
      throw error;
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
    } catch (error) {
      console.error('[Wathiq Shop Admin] Sign-out failed:', error);
      announce(copy.saveError, 'error');
    }
  };

  const handleNavigate = (view) => {
    setMobileMenuOpen(false);
    if (view === activeView) return;
    const params = new URLSearchParams(location.search);
    if (view === 'overview') params.delete('view');
    else params.set('view', view);
    const search = params.toString();
    navigate({
      pathname: location.pathname,
      search: search ? '?' + search : '',
      hash: '',
    });
  };

  const handleRefresh = () => {
    setShopData((current) => ({ ...current, loading: true, error: null }));
    setRetryToken((value) => value + 1);
  };

  const viewTitle = activeView === 'products' ? copy.products : activeView === 'orders' ? copy.orders : copy.overview;
  const viewDescription = activeView === 'overview' ? copy.subtitle
    : activeView === 'products' ? copy.productsDescription : copy.ordersDescription;

  return (
    <>
      <SEO title={copy.dashboard} description={copy.subtitle} lang={lang} />
      <Helmet><meta name="robots" content="noindex,nofollow" /></Helmet>

      <AdminDashboardLayout
        activeView={activeView}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onMobileOpen={openMobileMenu}
        onMobileClose={closeMobileMenu}
        copy={copy}
        counts={{ pending: stats.pendingOrders }}
        onSignOut={handleSignOut}
        email={shopAdminUser?.email}
        title={viewTitle}
        description={viewDescription}
        lang={lang}
        onRefresh={handleRefresh}
        refreshing={shopData.loading}
        realtimeStatus={shopData.realtimeStatus}
        lastUpdated={shopData.lastUpdated}
      >
        {notice ? (
          <div className={'shop-admin-notice shop-admin-notice--' + notice.tone} role="status" aria-live="polite">
            <span>{notice.message}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label={copy.close}>×</button>
          </div>
        ) : null}

        {shopData.error ? (
          <div className="shop-admin-error-banner" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{copy.loadError}</span>
            <button type="button" onClick={handleRefresh}>{copy.reload}</button>
          </div>
        ) : null}

        {shopData.loading && !shopData.lastUpdated ? (
          <div className="shop-admin-loading" aria-live="polite">
            <span className="shop-admin-loading-mark"><ShoppingBag size={22} /></span>
            <strong>{copy.loading}</strong>
            <span className="shop-admin-loading-line" />
          </div>
        ) : (
          <div className={shopData.loading ? 'shop-admin-view is-refreshing' : 'shop-admin-view'}>
            {activeView === 'overview' ? (
              <AdminOverview
                products={products}
                orders={orders}
                stats={stats}
                inventory={inventory}
                lang={lang}
                copy={copy}
                onViewProducts={() => handleNavigate('products')}
                onViewOrders={() => handleNavigate('orders')}
                onCreateProduct={() => openDrawer({ type: 'product', product: null })}
                onSelectOrder={(order) => openDrawer({ type: 'order', order })}
                onEditProduct={(product) => openDrawer({ type: 'product', product })}
              />
            ) : null}

            {activeView === 'products' ? (
              <AdminProducts
                products={products}
                lang={lang}
                copy={copy}
                onCreate={() => openDrawer({ type: 'product', product: null })}
                onEdit={(product) => openDrawer({ type: 'product', product })}
                onToggle={handleToggleProduct}
                onDelete={handleDeleteProduct}
                onBulkToggle={handleBulkToggle}
              />
            ) : null}

            {activeView === 'orders' ? (
              <AdminOrders
                orders={orders}
                lang={lang}
                copy={copy}
                onSelect={(order) => openDrawer({ type: 'order', order })}
              />
            ) : null}
          </div>
        )}
      </AdminDashboardLayout>

      <AdminDrawer
        open={drawer?.type === 'product'}
        onClose={closeDrawer}
        title={drawer?.product ? copy.update : copy.create}
        eyebrow={copy.products}
        description={drawer?.product ? copy.edit : copy.newProduct}
        dir={dir}
        closeLabel={copy.close}
        footer={
          <div className="shop-admin-drawer-footer-actions">
            <button type="button" className="shop-admin-secondary-button"
              onClick={closeDrawer} disabled={drawerSaving}>{copy.cancel}</button>
            <ShopPrimaryButton type="submit" form="wathiq-shop-admin-product-form"
               disabled={drawerSaving}>
              <Save size={16} aria-hidden="true" />
              <span>{drawerSaving ? copy.loading : drawer?.product ? copy.update : copy.create}</span>
            </ShopPrimaryButton>
          </div>
        }
      >
        {drawer?.type === 'product' ? (
          <ProductEditor key={drawer.product?.id || 'new-shop-product'} product={drawer.product}
            formId="wathiq-shop-admin-product-form" lang={lang} copy={copy}
            onSave={handleSaveProduct} onSavingChange={setDrawerSaving} />
        ) : null}
      </AdminDrawer>

      <AdminDrawer
        variant="purchase"
        contentKey={drawer?.order?.id || 'admin-order-details'}
        open={drawer?.type === 'order'}
        onClose={closeDrawer}
        title={copy.orderDetails}
        eyebrow={drawer?.order?.orderNumber || copy.orders}
        description={copy.customerInfo}
        dir={dir}
        closeLabel={copy.close}
        footer={
          <div className="shop-drawer-footer shop-checkout-footer">
            <ShopPrimaryButton type="submit" form="wathiq-shop-admin-order-form"
               className="shop-primary-button--wide" disabled={drawerSaving}>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{drawerSaving ? copy.loading : copy.updateOrder}</span>
            </ShopPrimaryButton>
            <button type="button" className="shop-button shop-button--quiet"
              onClick={closeDrawer} disabled={drawerSaving}>
              {dir === 'rtl' ? <ArrowRight size={16} aria-hidden="true" /> : <ArrowLeft size={16} aria-hidden="true" />}
              <span>{copy.close}</span>
            </button>
          </div>
        }
      >
        {drawer?.type === 'order' ? (
          <OrderDetails key={drawer.order.id} order={drawer.order} lang={lang} copy={copy}
            formId="wathiq-shop-admin-order-form" onSave={handleSaveOrder}
            onSavingChange={setDrawerSaving} />
        ) : null}
      </AdminDrawer>
    </>
  );
}
