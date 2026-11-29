import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { useShopReducedMotion, useShopExitPresence } from './shopMotion';
import { Search, ShoppingBag, RotateCcw } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import SEO from '../SEO';
import WathiqFooter from '../WathiqFooter';
import {
  ShopPurchaseDrawer, ShopProductCard, ShopSectionHeading, ShopProductDetails,
} from './components';
import ShopBagArt from './components/ShopBagArt';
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

const shopScrollKey = (locationKey, suffix) => `wathiq-shop-scroll:${locationKey || 'default'}:${suffix}`;

const decodeProductId = (value) => {
  try { return decodeURIComponent(value); } catch { return value; }
};

export default function ShopPage() {
  const { lang = 'ar' } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const normalizedPath = location.pathname.replace(/\/+$/, '');
  const pathProductId = normalizedPath.startsWith('/shop/')
    ? decodeProductId(normalizedPath.slice('/shop/'.length).split('/')[0] || '')
    : '';
  const productId = new URLSearchParams(location.search).get('product') || pathProductId;
  const prefersReducedMotion = useShopReducedMotion();
  const isRtl = lang === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';
  const copy = getShopCopy(lang);
  const catalogRef = useRef(null);
  const categoryTabsRef = useRef(null);
  const detailPaneRef = useRef(null);
  const floatingCartRef = useRef(null);
  const floatingCartMarkRef = useRef(null);
  const floatingCartCountRef = useRef(null);
  const flightParticlesRef = useRef(new Set());
  const previousProductIdRef = useRef(productId);
  const initialViewRef = useRef(true);
  const locationStateRef = useRef(location.state);
  locationStateRef.current = location.state;
  const addedTimerRef = useRef(null);

  const [rawProducts, setRawProducts] = useState([]);
  const [catalogState, setCatalogState] = useState('loading');
  const [retryToken, setRetryToken] = useState(0);
  const [search, setSearch] = useState(() => readShopSessionValue('wathiq-shop-search', ''));
  const [activeCategory, setActiveCategory] = useState(() => readShopSessionValue('wathiq-shop-category', 'all'));
  const [catalogHasMounted, setCatalogHasMounted] = useState(() => !productId);
  const previousCategoryRef = useRef(activeCategory);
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
  const cartRef = useRef(cart);
  cartRef.current = cart;
  const [drawerView, setDrawerView] = useState('closed');
  const [skipCatalogReveal, setSkipCatalogReveal] = useState(false);
  const [cartNotice, setCartNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  const products = useMemo(() => rawProducts
    .map((product) => normalizeShopProduct(product.id, product, lang))
    .filter(Boolean)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, lang)), [rawProducts, lang]);

  const selectedProduct = productId ? products.find((product) => product.id === productId) || null : null;
  const [detailPanePresence, setDetailPanePresence] = useState(() => ({ productId: productId || null, exiting: false }));
  const detailPanePresenceRef = useRef(detailPanePresence);
  detailPanePresenceRef.current = detailPanePresence;
  const detailPaneExitTimerRef = useRef(null);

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

  useEffect(() => () => {
    flightParticlesRef.current.forEach((particle) => {
      particle.getAnimations?.().forEach((animation) => animation.cancel());
      particle.remove();
    });
    flightParticlesRef.current.clear();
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

  // The shop owns its own per-history-entry restoration while mounted. This prevents
  // browser auto-restoration racing the route's content-sized pane transition.
  useLayoutEffect(() => {
    if (!('scrollRestoration' in window.history)) return undefined;
    const previousMode = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previousMode;
    };
  }, []);

  // Scroll ownership is explicit: use Lenis when present, otherwise the native window.
  const scrollToY = useCallback((top) => {
    const safeTop = Math.max(0, Number(top) || 0);
    const activeLenis = lenisRef.current;
    if (activeLenis?.scrollTo) {
      activeLenis.scrollTo(safeTop, { immediate: true, force: true });
    } else {
      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, safeTop);
      root.style.scrollBehavior = previousBehavior;
    }
  }, []);

  // Product entry starts at the top; Back restores the exact history-entry viewport.
  useLayoutEffect(() => {
    const previousProductId = previousProductIdRef.current;
    previousProductIdRef.current = productId;
    const isInitialView = initialViewRef.current;
    initialViewRef.current = false;

    if (productId) {
      if (isInitialView || !previousProductId) scrollToY(0);
      return undefined;
    }
    if (!previousProductId) return undefined;

    const scrollKey = shopScrollKey(location.key, 'y');
    const categoryKey = shopScrollKey(location.key, 'category');
    const savedScrollRaw = readShopSessionValue(scrollKey);
    const savedCategoryRaw = readShopSessionValue(categoryKey);
    const savedScroll = savedScrollRaw === null ? null : Number(savedScrollRaw);
    const savedCategoryScroll = savedCategoryRaw === null ? null : Number(savedCategoryRaw);

    try {
      window.sessionStorage.removeItem(scrollKey);
      window.sessionStorage.removeItem(categoryKey);
    } catch { /* session storage is optional */ }

    const returningProductId = previousProductId;
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        if (savedScroll !== null && Number.isFinite(savedScroll) && savedScroll >= 0) {
          scrollToY(savedScroll);
        }
        if (categoryTabsRef.current && savedCategoryScroll !== null && Number.isFinite(savedCategoryScroll)) {
          categoryTabsRef.current.scrollLeft = savedCategoryScroll;
        }
        const returnTarget = Array.from(document.querySelectorAll('[data-shop-product-open]'))
          .find((element) => element.dataset.shopProductOpen === returningProductId);
        returnTarget?.focus({ preventScroll: true });
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [productId, location.key, scrollToY]);

  useLayoutEffect(() => {
    const previousCategory = previousCategoryRef.current;
    previousCategoryRef.current = activeCategory;
    if (previousCategory === activeCategory || productId) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const catalog = catalogRef.current;
      if (!catalog) return;
      const firstProduct = catalog.querySelector('.shop-product-card');
      const target = firstProduct || catalog;
      const headerBottom = document.querySelector('.wathiq-header-nav')?.getBoundingClientRect().bottom || 0;
      const targetTop = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerBottom - 16);
      window.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

      const rail = categoryTabsRef.current;
      const activeTab = rail?.querySelector('[aria-pressed="true"]');
      if (rail && activeTab) {
        const railRect = rail.getBoundingClientRect();
        const tabRect = activeTab.getBoundingClientRect();
        const horizontalDelta = tabRect.left + tabRect.width / 2 - (railRect.left + railRect.width / 2);
        rail.scrollBy({ left: horizontalDelta, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeCategory, productId, prefersReducedMotion]);

  // Align the detail toolbar below the real fixed header after the route has committed.
  // Two frames let the grid/absolute-pane switch and Motion projection settle first.
  useLayoutEffect(() => {
    if (!productId) return undefined;
    let firstFrame = 0;
    let secondFrame = 0;
    let cancelled = false;

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const pane = detailPaneRef.current;
        const toolbar = pane?.querySelector('.shop-detail-toolbar');
        if (!toolbar) return;

        const header = document.querySelector('.wathiq-header-nav');
        const headerBottom = header?.getBoundingClientRect().bottom || 0;
        const currentScroll = window.scrollY;
        const targetTop = Math.max(
          0,
          currentScroll + toolbar.getBoundingClientRect().top - headerBottom - 12
        );

        scrollToY(targetTop);
        toolbar.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [productId, selectedProduct?.id, catalogState, scrollToY]);

  // Retain the detail pane briefly after Back so its full-width CSS exit can finish.
  useLayoutEffect(() => {
    if (productId) {
      if (detailPaneExitTimerRef.current) window.clearTimeout(detailPaneExitTimerRef.current);
      setDetailPanePresence((current) => (
        current.productId === productId && !current.exiting
          ? current
          : { productId, exiting: false }
      ));
      return () => {
        if (detailPaneExitTimerRef.current) window.clearTimeout(detailPaneExitTimerRef.current);
      };
    }

    const previous = detailPanePresenceRef.current;
    if (!previous.productId) return undefined;
    setDetailPanePresence({ ...previous, exiting: true });
    detailPaneExitTimerRef.current = window.setTimeout(() => {
      detailPaneExitTimerRef.current = null;
      setDetailPanePresence({ productId: null, exiting: false });
    }, prefersReducedMotion ? 0 : 360);
    return () => {
      if (detailPaneExitTimerRef.current) window.clearTimeout(detailPaneExitTimerRef.current);
    };
  }, [productId, prefersReducedMotion]);

  // Keep the catalog mounted off-canvas after its first visit so cards and the selected
  // product's shared image/title anchors are ready for the reverse transition.
  useEffect(() => {
    if (!productId) setCatalogHasMounted(true);
  }, [productId]);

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

  const renderedProducts = useShopExitPresence(visibleProducts, catalogRef, prefersReducedMotion ? 0 : 150);

  const detailProduct = productId
    ? selectedProduct
    : products.find((product) => product.id === detailPanePresence.productId) || null;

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
    try {
      const currentScroll = window.scrollY;
      window.sessionStorage.setItem(shopScrollKey(location.key, 'y'), String(currentScroll));
      window.sessionStorage.setItem(shopScrollKey(location.key, 'category'), String(categoryTabsRef.current?.scrollLeft || 0));
    } catch { /* session storage is optional */ }

    setCatalogHasMounted(true);
    setSkipCatalogReveal(true);
    // Move focus out of the catalog before it becomes aria-hidden.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

    navigate('/shop?product=' + encodeURIComponent(product.id), {
      state: { shopCatalogEntry: true },
      viewTransition: !prefersReducedMotion,
    });
  }, [location.key, navigate, prefersReducedMotion]);

  const backToCatalog = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setCatalogHasMounted(true);
    if (location.state?.shopCatalogEntry === true) {
      navigate(-1, { viewTransition: !prefersReducedMotion });
      return;
    }
    navigate('/shop', { replace: true, viewTransition: !prefersReducedMotion });
  }, [location.state, navigate, prefersReducedMotion]);


  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const cancelCartFlight = useCallback(() => {
    flightParticlesRef.current.forEach((particle) => {
      particle.getAnimations?.().forEach((animation) => animation.cancel());
      particle.remove();
    });
    flightParticlesRef.current.clear();
  }, []);

  // A slower, legible stream of Wathiq-shaped motes travels into the floating bag.
  // The reward pulse is deliberately delayed until the final mote arrives.
  const animateCartFlight = useCallback((sourceElement) => {
    cancelCartFlight();
    const cartTarget = floatingCartRef.current;
    if (prefersReducedMotion || !sourceElement?.isConnected || !cartTarget?.isConnected || typeof document === 'undefined') return;

    const sourceRect = sourceElement.getBoundingClientRect();
    const targetRect = cartTarget.getBoundingClientRect();
    if (!sourceRect.width || !sourceRect.height || !targetRect.width || !targetRect.height) return;

    const startX = sourceRect.left + sourceRect.width / 2;
    const startY = sourceRect.top + sourceRect.height / 2;
    const deltaX = targetRect.left + targetRect.width / 2 - startX;
    const deltaY = targetRect.top + targetRect.height / 2 - startY;
    const arc = Math.max(42, Math.min(104, Math.hypot(deltaX, deltaY) * 0.13));
    const colors = ['#35b98d', '#f2c25b', '#8cb9a5', '#3d6759'];
    const marks = [
      'M16 3C16 3 7 13 7 19.4C7 25 11 29 16 29C21 29 25 25 25 19.4C25 13 16 3 16 3Z',
      'M16 2C18.2 10 22 13.8 30 16C22 18.2 18.2 22 16 30C13.8 22 10 18.2 2 16C10 13.8 13.8 10 16 2Z',
      'M16 3A13 13 0 1 0 16 29A13 13 0 1 0 16 3ZM9.5 16.5L14 21L23 11.5',
      'M5 8C9 12 11 18 16 25C21 18 23 12 27 8',
    ];

    const rewardCartArrival = () => {
      if (!cartTarget.isConnected) return;
      const ring = document.createElement('span');
      ring.className = 'shop-cart-arrival-ring';
      ring.setAttribute('aria-hidden', 'true');
      cartTarget.appendChild(ring);

      if (typeof ring.animate === 'function') {
        const ringAnimation = ring.animate([
          { transform: 'scale(.72)', opacity: .95 },
          { transform: 'scale(1.48)', opacity: 0 },
        ], { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)' });
        ringAnimation.onfinish = () => ring.remove();
        ringAnimation.oncancel = () => ring.remove();
      } else {
        ring.remove();
      }

      const cartMark = floatingCartMarkRef.current;
      if (cartMark?.animate) {
        cartMark.animate([
          { transform: 'translateY(0) rotate(0) scale(1)' },
          { transform: 'translateY(-5px) rotate(-8deg) scale(1.18)' },
          { transform: 'translateY(1px) rotate(5deg) scale(.96)' },
          { transform: 'translateY(0) rotate(0) scale(1)' },
        ], { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)' });
      }

      const countBadge = floatingCartCountRef.current;
      if (countBadge?.animate) {
        countBadge.animate([
          { transform: 'scale(.72)', filter: 'brightness(1)' },
          { transform: 'scale(1.34)', filter: 'brightness(1.18)' },
          { transform: 'scale(1)', filter: 'brightness(1)' },
        ], { duration: 680, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    };

    marks.forEach((path, index) => {
      const particle = document.createElement('span');
      particle.className = 'shop-flight-particle';
      particle.setAttribute('aria-hidden', 'true');
      particle.style.left = (startX - 15 + (index % 2) * 9) + 'px';
      particle.style.top = (startY - 15 + Math.floor(index / 2) * 8) + 'px';

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 32 32');
      svg.setAttribute('aria-hidden', 'true');
      const glyph = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      glyph.setAttribute('d', path);
      glyph.setAttribute('fill', index === 2 ? 'none' : colors[index]);
      glyph.setAttribute('stroke', '#163f33');
      glyph.setAttribute('stroke-width', index === 2 ? '2.2' : '1.8');
      glyph.setAttribute('stroke-linecap', 'round');
      glyph.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(glyph);
      particle.appendChild(svg);
      document.body.appendChild(particle);
      flightParticlesRef.current.add(particle);

      const cleanup = () => {
        flightParticlesRef.current.delete(particle);
        particle.remove();
      };
      if (typeof particle.animate !== 'function') {
        cleanup();
        if (index === marks.length - 1) rewardCartArrival();
        return;
      }

      try {
        const animation = particle.animate([
          { transform: 'translate3d(0,0,0) scale(.42) rotate(-22deg)', opacity: 0, offset: 0 },
          { transform: 'translate3d(0,-5px,0) scale(.8) rotate(-8deg)', opacity: .98, offset: .12 },
          { transform: `translate3d(${deltaX * .18}px,${deltaY * .13 - arc}px,0) scale(1.08) rotate(28deg)`, opacity: 1, offset: .32 },
          { transform: `translate3d(${deltaX * .49}px,${deltaY * .46 - arc * .86}px,0) scale(.96) rotate(84deg)`, opacity: .96, offset: .58 },
          { transform: `translate3d(${deltaX * .78}px,${deltaY * .78 - arc * .36}px,0) scale(.84) rotate(142deg)`, opacity: .94, offset: .8 },
          { transform: `translate3d(${deltaX}px,${deltaY}px,0) scale(.56) rotate(205deg)`, opacity: .82, offset: .94 },
          { transform: `translate3d(${deltaX}px,${deltaY}px,0) scale(.2) rotate(250deg)`, opacity: 0, offset: 1 },
        ], {
          duration: 1320 + index * 90,
          delay: index * 68,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'both',
        });
        animation.onfinish = () => {
          cleanup();
          if (index === marks.length - 1) rewardCartArrival();
        };
        animation.oncancel = cleanup;
      } catch {
        cleanup();
        if (index === marks.length - 1) rewardCartArrival();
      }
    });
  }, [cancelCartFlight, prefersReducedMotion]);

  const announceCartChange = useCallback((message) => {
    setCartNotice(message);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setCartNotice(''), 1800);
  }, []);

  // Product controls are toggles: one tap adds the selected quantity, the next removes it.
  const addToCart = useCallback((product, requestedQuantity = 1, sourceElement = null) => {
    if (!product?.inStock) return;
    const current = cartRef.current;
    const existing = current.find((item) => item.product.id === product.id);
    if (existing) {
      cancelCartFlight();
      const nextCart = current.filter((item) => item.product.id !== product.id);
      cartRef.current = nextCart;
      setCart(nextCart);
      announceCartChange(copy.removedNotice);
      return;
    }

    const quantityToAdd = Math.max(1, Math.min(99, Math.floor(Number(requestedQuantity) || 1)));
    if (product.stock !== null && quantityToAdd > product.stock) {
      setCartNotice(copy.stockLimit);
      return;
    }

    const nextCart = [...current, { product, quantity: quantityToAdd }];
    cartRef.current = nextCart;
    setCart(nextCart);
    animateCartFlight(sourceElement);
    announceCartChange(copy.addedNotice);
  }, [animateCartFlight, announceCartChange, cancelCartFlight, copy.addedNotice, copy.removedNotice, copy.stockLimit]);

  const updateQuantity = useCallback((product, quantity) => {
    const current = cartRef.current;
    if (quantity < 1) {
      const nextCart = current.filter((item) => item.product.id !== product.id);
      cartRef.current = nextCart;
      setCart(nextCart);
      return;
    }
    if (product.stock !== null && quantity > product.stock) {
      setCartNotice(copy.stockLimit);
      return;
    }
    const nextCart = current.map((item) => item.product.id === product.id ? { ...item, quantity } : item);
    cartRef.current = nextCart;
    setCart(nextCart);
  }, [copy.stockLimit]);

  const removeFromCart = useCallback((productId) => {
    const nextCart = cartRef.current.filter((item) => item.product.id !== productId);
    cartRef.current = nextCart;
    setCart(nextCart);
  }, []);

  const openDrawer = useCallback((view = 'cart') => {
    if (drawerView === 'closed' && !location.state?.wathiqShopDrawer) {
      navigate(
        { pathname: location.pathname, search: location.search, hash: '#shop-cart' },
        { state: { ...(location.state || {}), wathiqShopDrawer: true, wathiqShopDrawerStep: 'cart' } }
      );
    }
    setDrawerView(view);
  }, [drawerView, location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    const handleHeaderCartOpen = () => openDrawer('cart');
    window.addEventListener('wathiq:shop-open-cart', handleHeaderCartOpen);
    return () => window.removeEventListener('wathiq:shop-open-cart', handleHeaderCartOpen);
  }, [openDrawer]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('wathiq:shop-cart-update', { detail: { count: itemCount } }));
  }, [itemCount]);

  const closeDrawer = useCallback(() => {
    setDrawerView('closed');
    setOrderError('');
    const isCheckoutStep = locationStateRef.current?.wathiqShopDrawerStep === 'checkout';
    if (locationStateRef.current?.wathiqShopDrawer) navigate(isCheckoutStep ? -2 : -1);
  }, [navigate]);

  useLayoutEffect(() => {
    if (
      location.state?.wathiqShopDrawer &&
      (location.hash === '#shop-cart' || location.hash === '#shop-checkout')
    ) {
      const nextDrawerView = location.state.wathiqShopDrawerStep === 'checkout' ? 'checkout' : 'cart';
      setDrawerView((current) => current === nextDrawerView ? current : nextDrawerView);
    } else {
      setDrawerView('closed');
    }
  }, [location.state, location.hash]);

  const handleCheckout = useCallback(() => {
    setOrderError('');
    navigate(
      { pathname: location.pathname, search: location.search, hash: '#shop-checkout' },
      { state: { ...(location.state || {}), wathiqShopDrawer: true, wathiqShopDrawerStep: 'checkout' } }
    );
    setDrawerView('checkout');
  }, [location.pathname, location.search, location.state, navigate]);

  const handlePlaceOrder = useCallback(async (customer) => {
    if (isSubmitting || cart.length === 0) return;
    setIsSubmitting(true);
    setOrderError('');
    try {
      const result = await createShopOrder({ customer, items: cart });
      setCompletedOrder(result);
      cartRef.current = [];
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

  // Do not replay card entrance motion when Back restores the catalog.
  useEffect(() => {
    if (productId || !skipCatalogReveal) return undefined;
    const frame = window.requestAnimationFrame(() => setSkipCatalogReveal(false));
    return () => window.cancelAnimationFrame(frame);
  }, [productId, skipCatalogReveal]);

  return (
    <div className={'search-home-wrapper wathiq-shop has-floating-cart' + (productId ? ' is-product-detail' : '')} dir={dir}>
      <SEO
        title={selectedProduct
          ? selectedProduct.name + ' | ' + (isRtl ? 'المتجر' : lang === 'fr' ? 'Boutique' : 'Shop')
          : (isRtl ? 'المتجر' : lang === 'fr' ? 'Boutique' : 'Shop')}
        description={selectedProduct?.description || copy.description}
        image={selectedProduct?.imageUrl || undefined}
        schema={productSchema}
        lang={lang}
      />

      <main className={'shop-main' + (productId ? ' shop-main--detail' : '')}>
        <p className="shop-sr-only" role="status" aria-live="polite">{cartNotice}</p>
        <div className="shop-view-stage">
          {catalogHasMounted && (
            <div
              className={'shop-catalog-pane' + (productId ? ' is-inactive' : '')}
              aria-hidden={Boolean(productId)}
              inert={Boolean(productId)}
            >
              <div className="shop-container">
                <div className="shop-masthead">
                  <ShopSectionHeading eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
                </div>

                <div className="shop-toolbar">
                  <div className="shop-category-tabs" ref={categoryTabsRef} role="group" aria-label={copy.all}>
                    {categories.map((category) => (
                      <button key={category.id} type="button" data-category={category.id}
                        aria-pressed={activeCategory === category.id}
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

                <section className="shop-catalog" ref={catalogRef} aria-busy={catalogState === 'loading'}>
                  {catalogState === 'loading' && (
                    <div className="shop-product-grid" aria-label={copy.loading}>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <div className="shop-product-skeleton" key={index}>
                          <div className="shop-skeleton-media" />
                          <div className="shop-product-skeleton-copy">
                            <div className="shop-skeleton-line shop-skeleton-line--name" />
                            <div className="shop-skeleton-purchase">
                              <div className="shop-skeleton-line shop-skeleton-line--price" />
                              <div className="shop-skeleton-line shop-skeleton-line--action" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {catalogState === 'error' && (
                    <div className="shop-empty-state" role="alert">
                      <RotateCcw size={28} strokeWidth={1.3} aria-hidden="true" />
                      <h2>{copy.loadError}</h2><p>{copy.loadErrorDescription}</p>
                      <button type="button" className="shop-button shop-button--quiet" onClick={() => { setCatalogState('loading'); setRetryToken((value) => value + 1); }}>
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
                  {catalogState === 'ready' && (
                    <div className="shop-product-grid">
                      {renderedProducts.map(({ product, isExiting, exitStyle }, index) => (
                          <ShopProductCard key={product.id} product={product} lang={lang} copy={copy}
                            isExiting={isExiting} exitStyle={exitStyle}
                            inCart={cart.some((item) => item.product.id === product.id)} onAdd={addToCart}
                            onOpen={openProduct}
                            revealIndex={index} revealKey={activeCategory}
                            revealEnabled={!skipCatalogReveal}
                            selected={productId === product.id} />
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
              </div>
            </div>
          )}

          {(productId || detailPanePresence.productId) && (
              <div
                key={'shop-detail-pane-' + (productId || detailPanePresence.productId)}
                ref={detailPaneRef}
                className={'shop-detail-pane' + (detailPanePresence.exiting && !productId ? ' is-exiting' : '') + (initialViewRef.current ? ' is-initial-view' : '')}
                inert={!productId}
              >
                <div className="shop-container shop-detail-container">
                  <ShopProductDetails
                    product={detailProduct}
                    state={catalogState}
                    lang={lang}
                    copy={copy}
                    dir={dir}
                    cartQuantity={cart.find((item) => item.product.id === detailProduct?.id)?.quantity || 0}
                    onBack={backToCatalog}
                    onAdd={addToCart}
                    onRetry={() => { setCatalogState('loading'); setRetryToken((value) => value + 1); }}
                  />
                </div>
              </div>
            )}
        </div>
      </main>

      <WathiqFooter />

      <button
        ref={floatingCartRef}
        type="button"
        className="shop-floating-cart"
        aria-label={copy.cart + ' (' + itemCount + ')'}
        title={copy.cart}
        onClick={() => openDrawer('cart')}
      >
        <span ref={floatingCartMarkRef} className="shop-floating-cart-mark"><ShopBagArt active={itemCount > 0} className="shop-floating-cart-art" /></span>
        <span ref={floatingCartCountRef} className={'shop-floating-cart-count' + (itemCount > 0 ? '' : ' is-empty')} aria-hidden={itemCount === 0}>{itemCount > 0 ? (itemCount > 99 ? '99+' : itemCount) : ''}</span>
      </button>

      <ShopPurchaseDrawer view={drawerView} onClose={closeDrawer}
        onBackToCart={() => { setOrderError(''); navigate(-1); }}
        onSubmit={handlePlaceOrder} isSubmitting={isSubmitting} error={orderError}
        cart={cart} subtotal={subtotal} lang={lang} copy={copy} dir={dir}
        onQuantityChange={updateQuantity} onRemove={removeFromCart}
        onCheckout={handleCheckout} order={completedOrder} />
    </div>
  );
}
