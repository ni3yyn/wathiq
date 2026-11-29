import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AlertCircle, LayoutDashboard, Menu, Package, RefreshCw, ShoppingBag } from 'lucide-react';
import { useLang } from '../../../context/LangContext';
import SEO from '../../SEO';
import { ShopDrawer } from '../components/ShopPurchaseFlow';
import {
  AdminOrders, AdminOverview, AdminProducts, AdminSidebar, OrderDetails, ProductEditor,
} from './components';
import {
  deleteShopProduct, saveShopProduct, setShopProductActive, subscribeToShopAdminData, updateShopOrder,
} from './shopAdminService';
import { formatAdminDate, getShopAdminCopy, timestampToDate } from './shopAdminUtils';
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
            <button className="shop-admin-auth-submit" type="submit" disabled={submitting}>
              {submitting ? copy.submitting : copy.submit}
            </button>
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
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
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
          email={shopAdminUser?.email}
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
