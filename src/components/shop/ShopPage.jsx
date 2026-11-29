import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, ShoppingBag, RotateCcw } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import SEO from '../SEO';
import WathiqFooter from '../WathiqFooter';
import {
  ShopCartPanel, ShopCheckoutForm, ShopOrderConfirmation,
  ShopProductCard, ShopSectionHeading, ShopProductDetails,
} from './components';
import { getShopCopy, formatShopPrice, getProductSearchText, normalizeShopProduct } from './shopUtils';
import { SHOP_PRODUCT_TYPES } from './shopCatalog';
import { createShopOrder, subscribeToShopProducts } from './shopService';
import './ShopPage.css';

const readShopSessionValue = (key, fallback = null) => {
  try {
    const value = window.sessionStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
};

const decodeProductId = (value) => {
  try { return decodeURIComponent(value); } catch { return value; }
};

export default function ShopPage() {
  const { lang = 'ar' } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const normalizedPath = location.pathname.replace(/\/+$/, '');
  const pathProductId = normalizedPath.startsWith('/shop/')
    ? decodeProductId(normalizedPath.slice('/shop/'.length).split('/')[0] || '')
    : '';
  const productId = new URLSearchParams(location.search).get('product') || pathProductId;
  const prefersReducedMotion = useReducedMotion();
  const motionDuration = prefersReducedMotion ? 0 : 0.62;
  const isRtl = lang === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';
  const copy = getShopCopy(lang);
  const pageRef = useRef(null);
  const viewStageRef = useRef(null);
  const addedTimerRef = useRef(null);

  const [rawProducts, setRawProducts] = useState([]);
  const [catalogState, setCatalogState] = useState('loading');
  const [retryToken, setRetryToken] = useState(0);
  const [search, setSearch] = useState(() => readShopSessionValue('wathiq-shop-search', ''));
  const [activeCategory, setActiveCategory] = useState(() => readShopSessionValue('wathiq-shop-category', 'all'));
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem('wathiq-shop-cart') || '[]');
      return Array.isArray(saved) ? saved
        .filter((item) => item?.product?.id && Number.isInteger(item.quantity) && item.quantity > 0)
        .slice(0, 50) : [];
    } catch {
      return [];
    }
  });
  const [drawerView, setDrawerView] = useState('closed');
  const [addedProductId, setAddedProductId] = useState(null);
  const [cartNotice, setCartNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  const products = useMemo(() => rawProducts
    .map((product) => normalizeShopProduct(product.id, product, lang))
    .filter(Boolean)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, lang)), [rawProducts, lang]);

  useEffect(() => {
    setCatalogState('loading');
    return subscribeToShopProducts(
      (nextProducts) => {
        setRawProducts(nextProducts);
        setCatalogState(nextProducts.length ? 'ready' : 'empty');
      },
      (error) => {
        console.error('[Wathiq Shop] Product subscription failed:', error);
        setCatalogState('error');
      }
    );
  }, [retryToken]);

  useEffect(() => () => {
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('wathiq-shop-cart', JSON.stringify(cart));
    } catch (error) {
      console.warn('[Wathiq Shop] Cart session could not be persisted:', error);
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('wathiq-shop-search', search);
      window.sessionStorage.setItem('wathiq-shop-category', activeCategory);
    } catch (error) {
      console.warn('[Wathiq Shop] Browse preferences could not be persisted:', error);
    }
  }, [search, activeCategory]);

  useEffect(() => {
    if (productId) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      return undefined;
    }
    if (catalogState !== 'ready' && catalogState !== 'empty') return undefined;
    const savedScrollValue = readShopSessionValue('wathiq-shop-scroll');
    if (savedScrollValue === null) return undefined;
    const savedScroll = Number(savedScrollValue);
    if (!Number.isFinite(savedScroll) || savedScroll < 0) return undefined;
    try { window.sessionStorage.removeItem('wathiq-shop-scroll'); } catch { /* storage is optional */ }
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: savedScroll, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [productId, catalogState, prefersReducedMotion]);

  // Refresh saved cart snapshots against the live catalog so prices, names and availability stay current.
  useEffect(() => {
    if (catalogState !== 'ready' && catalogState !== 'empty') return;
    const productsById = new Map(products.map((product) => [product.id, product]));
    setCart((current) => current.flatMap((item) => {
      const latest = productsById.get(item.product.id);
      if (!latest || !latest.inStock) return [];
      const quantity = latest.stock === null ? item.quantity : Math.min(item.quantity, latest.stock);
      return quantity > 0 ? [{ product: latest, quantity }] : [];
    }));
  }, [catalogState, products]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;
    root.classList.add('shop-reveal-ready');
    return () => root.classList.remove('shop-reveal-ready');
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;
    const cards = Array.from(root.querySelectorAll('.shop-product-card:not(.is-visible)'));
    if (!cards.length) return undefined;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cards.forEach((card) => card.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px 48px 0px' });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [products, activeCategory, search, catalogState, productId]);

  const categories = useMemo(() => {
    const availableTypes = new Set(products.map((product) => product.categoryId));
    return [
      { id: 'all', label: copy.all },
      ...SHOP_PRODUCT_TYPES
        .filter((type) => availableTypes.has(type.id))
        .map((type) => ({ id: type.id, label: type.label[lang] || type.label.ar })),
    ];
  }, [products, copy.all, lang]);

  const visibleProducts = useMemo(() => {
    const queryText = search.trim().toLocaleLowerCase();
    return products.filter((product) => (
      (activeCategory === 'all' || product.categoryId === activeCategory) &&
      (!queryText || getProductSearchText(product).includes(queryText))
    ));
  }, [products, search, activeCategory]);

  const selectedProduct = productId ? products.find((product) => product.id === productId) || null : null;
  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter((product) => product.id !== selectedProduct.id)
      .sort((a, b) => Number(b.categoryId === selectedProduct.categoryId) - Number(a.categoryId === selectedProduct.categoryId))
      .slice(0, 4);
  }, [products, selectedProduct]);

  const productSchema = useMemo(() => {
    if (!selectedProduct) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: selectedProduct.name,
      description: selectedProduct.description || undefined,
      image: selectedProduct.imageUrl ? [selectedProduct.imageUrl] : undefined,
      sku: selectedProduct.sku || undefined,
      brand: selectedProduct.brand ? { '@type': 'Brand', name: selectedProduct.brand } : undefined,
      offers: {
        '@type': 'Offer',
        priceCurrency: selectedProduct.currency || 'DZD',
        price: String(selectedProduct.price),
        availability: 'https://schema.org/' + (selectedProduct.inStock ? 'InStock' : 'OutOfStock'),
      },
    };
  }, [selectedProduct]);

  const openProduct = useCallback((product) => {
    const stage = viewStageRef.current;
    if (stage) {
      const currentHeight = Math.ceil(stage.getBoundingClientRect().height);
      if (currentHeight > 0) stage.style.minHeight = currentHeight + 'px';
    }
    if (!productId) {
      try { window.sessionStorage.setItem('wathiq-shop-scroll', String(window.scrollY)); } catch { /* storage is optional */ }
    }
    navigate('/shop?product=' + encodeURIComponent(product.id));
  }, [navigate, productId]);

  const releaseViewStageHeight = useCallback(() => {
    const stage = viewStageRef.current;
    if (!stage) return;

    let fallbackTimer = null;
    let released = false;
    let checkScrollPosition = () => {};
    const release = () => {
      if (released) return;
      released = true;
      stage.style.minHeight = '';
      window.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('scrollend', release);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
    checkScrollPosition = () => {
      if (window.scrollY <= 8) release();
    };

    if (window.scrollY <= 8) {
      release();
      return;
    }

    window.addEventListener('scroll', checkScrollPosition, { passive: true });
    if ('onscrollend' in window) window.addEventListener('scrollend', release, { once: true });
    fallbackTimer = window.setTimeout(release, 1800);
  }, []);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const addToCart = useCallback((product, requestedQuantity = 1) => {
    if (!product.inStock) return;
    const quantityToAdd = Math.max(1, Math.min(99, Math.floor(Number(requestedQuantity) || 1)));
    const existing = cart.find((item) => item.product.id === product.id);
    const nextQuantity = (existing?.quantity || 0) + quantityToAdd;
    if (product.stock !== null && nextQuantity > product.stock) {
      setCartNotice(copy.stockLimit);
      return;
    }
    setCart((current) => {
      const currentItem = current.find((item) => item.product.id === product.id);
      return currentItem
        ? current.map((item) => item.product.id === product.id
          ? { ...item, product, quantity: item.quantity + quantityToAdd } : item)
        : [...current, { product, quantity: quantityToAdd }];
    });
    setAddedProductId(product.id);
    setCartNotice(copy.addedNotice);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => {
      setAddedProductId(null);
      setCartNotice('');
    }, 1800);
  }, [cart, copy.addedNotice, copy.stockLimit]);

  const updateQuantity = useCallback((product, quantity) => {
    if (quantity < 1) {
      setCart((current) => current.filter((item) => item.product.id !== product.id));
      return;
    }
    if (product.stock !== null && quantity > product.stock) {
      setCartNotice(copy.stockLimit);
      return;
    }
    setCart((current) => current.map((item) => item.product.id === product.id ? { ...item, quantity } : item));
  }, [copy.stockLimit]);

  const removeFromCart = useCallback((productId) => {
    setCart((current) => current.filter((item) => item.product.id !== productId));
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerView('closed');
    setOrderError('');
  }, []);

  const handleCheckout = useCallback(() => {
    setOrderError('');
    setDrawerView('checkout');
  }, []);

  const handlePlaceOrder = useCallback(async (customer) => {
    if (isSubmitting || cart.length === 0) return;
    setIsSubmitting(true);
    setOrderError('');
    try {
      const result = await createShopOrder({ customer, items: cart });
      setCompletedOrder(result);
      setCart([]);
      setDrawerView('success');
    } catch (error) {
      console.error('[Wathiq Shop] Order submission failed:', error);
      setOrderError(copy.orderError);
    } finally {
      setIsSubmitting(false);
    }
  }, [cart, copy.orderError, isSubmitting]);

  const filteredEmpty = catalogState === 'ready' && visibleProducts.length === 0;

  return (
    <div className={'search-home-wrapper wathiq-shop' + (itemCount > 0 ? ' has-floating-cart' : '')} ref={pageRef} dir={dir}>
      <SEO
        title={selectedProduct
          ? selectedProduct.name + ' | ' + (isRtl ? 'المتجر' : lang === 'fr' ? 'Boutique' : 'Shop')
          : (isRtl ? 'المتجر' : lang === 'fr' ? 'Boutique' : 'Shop')}
        description={selectedProduct?.description || copy.description}
        image={selectedProduct?.imageUrl || undefined}
        schema={productSchema}
        lang={lang}
      />

      <main className="shop-main">
        <div className="shop-container">
          <motion.div
            ref={viewStageRef}
            className="shop-view-stage"
            layout="size"
            transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {productId ? (
                <motion.section
                  key={'shop-product-' + productId}
                  className="shop-view-transition shop-detail-transition"
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -10 }}
                  transition={{ duration: motionDuration, ease: [0.16, 1, 0.3, 1] }}
                  onAnimationComplete={releaseViewStageHeight}
                >
                  <ShopProductDetails
                    product={selectedProduct}
                    relatedProducts={relatedProducts}
                    state={catalogState}
                    lang={lang}
                    copy={copy}
                    dir={dir}
                    itemCount={itemCount}
                    cartQuantity={cart.find((item) => item.product.id === selectedProduct?.id)?.quantity || 0}
                    onBack={() => navigate('/shop')}
                    onOpen={openProduct}
                    onOpenCart={() => setDrawerView('cart')}
                    onAdd={addToCart}
                    onRetry={() => { setCatalogState('loading'); setRetryToken((value) => value + 1); }}
                    cartNotice={cartNotice}
                    addedProductId={addedProductId}
                    motionDuration={motionDuration}
                  />
                </motion.section>
              ) : (
                <motion.div
                  key="shop-catalog"
                  className="shop-view-transition shop-catalog-transition"
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="shop-masthead">
            <ShopSectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
            <button
              type="button"
              className="shop-cart-trigger"
              onClick={() => setDrawerView('cart')}
              aria-label={copy.cart + ' (' + itemCount + ')'}
              aria-haspopup="dialog"
            >
              <ShoppingBag size={19} strokeWidth={1.7} aria-hidden="true" />
              <span>{copy.cart}</span>
              <span className="shop-cart-count" aria-live="polite">{itemCount}</span>
            </button>
          </div>

          <div className="shop-toolbar">
            <div className="shop-category-tabs" role="tablist" aria-label={copy.all}>
              {categories.map((category) => (
                <button key={category.id} type="button" role="tab" aria-selected={activeCategory === category.id}
                  className={'shop-category-tab' + (activeCategory === category.id ? ' is-active' : '')}
                  onClick={() => setActiveCategory(category.id)}>
                  {category.label}
                </button>
              ))}
            </div>
            <label className="shop-search-field">
              <Search size={17} aria-hidden="true" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                placeholder={copy.search} aria-label={copy.search} />
            </label>
          </div>

          {cartNotice && <p className="shop-cart-notice" role="status">{cartNotice}</p>}

          <section className="shop-catalog" aria-live="polite" aria-busy={catalogState === 'loading'}>
            {catalogState === 'loading' && (
              <div className="shop-product-grid" aria-label={copy.loading}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="shop-product-skeleton" key={index}>
                    <div className="shop-skeleton-media" />
                    <div className="shop-skeleton-line shop-skeleton-line--short" />
                    <div className="shop-skeleton-line" />
                    <div className="shop-skeleton-line shop-skeleton-line--price" />
                  </div>
                ))}
              </div>
            )}
            {catalogState === 'error' && (
              <div className="shop-empty-state" role="alert">
                <RotateCcw size={28} strokeWidth={1.3} aria-hidden="true" />
                <h2>{copy.loadError}</h2><p>{copy.loadErrorDescription}</p>
                <button type="button" className="shop-button shop-button--quiet" onClick={() => { setCatalogState("loading"); setRetryToken((value) => value + 1); }}>
                  {copy.retry}
                </button>
              </div>
            )}
            {catalogState === 'empty' && (
              <div className="shop-empty-state">
                <ShoppingBag size={30} strokeWidth={1.3} aria-hidden="true" />
                <h2>{copy.noProducts}</h2><p>{copy.noProductsDescription}</p>
              </div>
            )}
            {catalogState === 'ready' && visibleProducts.length > 0 && (
              <div className="shop-product-grid">
                {visibleProducts.map((product) => (
                  <ShopProductCard key={product.id} product={product} lang={lang} copy={copy}
                    added={addedProductId === product.id} onAdd={addToCart}
                    onOpen={openProduct} motionDuration={motionDuration} />
                ))}
              </div>
            )}
            {filteredEmpty && (
              <div className="shop-empty-state shop-empty-state--compact">
                <Search size={26} strokeWidth={1.3} aria-hidden="true" />
                <h2>{copy.noResults}</h2><p>{copy.noResultsDescription}</p>
                <button type="button" className="shop-button shop-button--quiet"
                  onClick={() => { setSearch(''); setActiveCategory('all'); }}>{copy.all}</button>
              </div>
            )}
          </section>

          {products.length > 0 && (
            <div className="shop-bottom-note">
              <span>{products.length}</span><span>{copy.products}</span>
              <span className="shop-bottom-note-rule" />
              <span>{formatShopPrice(subtotal, lang)}</span><span>{copy.subtotal}</span>
            </div>
          )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      <WathiqFooter />

      <AnimatePresence initial={false}>
        {itemCount > 0 ? (
          <motion.button
            key="wathiq-floating-cart"
            type="button"
            className="shop-floating-cart"
            aria-label={copy.cart + ' (' + itemCount + ')'}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 34, scale: prefersReducedMotion ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 24, scale: prefersReducedMotion ? 1 : 0.985 }}
            transition={prefersReducedMotion
              ? { duration: 0.08 }
              : { type: 'spring', stiffness: 360, damping: 31, mass: 0.82 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            onClick={() => setDrawerView('cart')}
          >
            <span className="shop-floating-cart-image">
              {cart[cart.length - 1]?.product?.imageUrl
                ? <img src={cart[cart.length - 1].product.imageUrl} alt="" loading="lazy" />
                : <ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" />}
            </span>
            <span className="shop-floating-cart-copy">
              <strong>{copy.cart}</strong>
              <small>{itemCount} {itemCount === 1 ? copy.item : copy.items}</small>
            </span>
            <span className="shop-floating-cart-total">{formatShopPrice(subtotal, lang)}</span>
            <span className="shop-floating-cart-count" aria-hidden="true">{itemCount}</span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      <ShopCartPanel open={drawerView === 'cart'} onClose={closeDrawer} cart={cart} subtotal={subtotal}
        lang={lang} copy={copy} onQuantityChange={updateQuantity} onRemove={removeFromCart}
        onCheckout={handleCheckout} dir={dir} />
      <ShopCheckoutForm open={drawerView === 'checkout'} onClose={closeDrawer}
        onBack={() => { setOrderError(''); setDrawerView('cart'); }} onSubmit={handlePlaceOrder}
        isSubmitting={isSubmitting} error={orderError} cart={cart} subtotal={subtotal}
        lang={lang} copy={copy} dir={dir} />
      <ShopOrderConfirmation open={drawerView === 'success'} onClose={closeDrawer}
        order={completedOrder} copy={copy} dir={dir} />
    </div>
  );
}
