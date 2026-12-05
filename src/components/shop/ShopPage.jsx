import { forwardRef, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { useShopReducedMotion } from './shopMotion';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Search, ShoppingBag, RotateCcw, SlidersHorizontal, Sparkles, CheckCircle2 } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import SEO from '../SEO';
import WathiqFooter from '../WathiqFooter';
import {
  ShopPurchaseDrawer, ShopProductCard, ShopSectionHeading, ShopProductDetails, ShopPrimaryButton,
} from './components';
import ShopDrawer from './components/ShopDrawer';
import ShopSuitabilityExperience, { hasSavedSuitabilityProfile } from './ShopSuitabilityExperience';
import ShopFilterControls from './components/ShopFilterControls';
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
const SUITABILITY_CTA_INTRO_KEY = 'wathiq-shop-suitability-cta-introduced:v1';
const readSavedShopFilters = () => {
  try {
    const saved = JSON.parse(readShopSessionValue('wathiq-shop-filters', '{}') || '{}');
    return {
      featured: saved.featured === true,
      discounted: saved.discounted === true,
      inStock: saved.inStock === true,
      minPrice: Number.isFinite(saved.minPrice) ? saved.minPrice : null,
      maxPrice: Number.isFinite(saved.maxPrice) ? saved.maxPrice : null,
    };
  } catch {
    return { featured: false, discounted: false, inStock: false, minPrice: null, maxPrice: null };
  }
};

const decodeProductId = (value) => {
  try { return decodeURIComponent(value); } catch { return value; }
};

// The detail pane owns its retained content locally. That prevents clearing the
// exiting product from re-rendering the entire catalog at the end of a sweep.
const ShopDetailPane = memo(forwardRef(function ShopDetailPane({
  productId, products, catalogState, lang, copy, dir, cart,
  onBack, onAddToCart, onBuyNow, onRetry, onCheckSuitability, onAnimationComplete,
}, ref) {
  const [renderedProductId, setRenderedProductId] = useState(productId);
  const renderedProductIdRef = useRef(renderedProductId);
  renderedProductIdRef.current = renderedProductId;
  const routeProductIdRef = useRef(productId);
  routeProductIdRef.current = productId;

  useLayoutEffect(() => {
    if (productId && renderedProductIdRef.current !== productId) {
      renderedProductIdRef.current = productId;
      setRenderedProductId(productId);
    }
  }, [productId]);

  const renderedProduct = renderedProductId
    ? products.find((product) => product.id === renderedProductId) || null
    : null;
  const cartQuantity = renderedProductId
    ? cart.find((item) => item.product.id === renderedProductId)?.quantity || 0
    : 0;

  const handleAnimationComplete = useCallback(() => {
    if (routeProductIdRef.current) {
      onAnimationComplete('detail-enter');
      return;
    }

    // Remove product content only after the persistent pane is fully off-screen.
    if (renderedProductIdRef.current) {
      renderedProductIdRef.current = null;
      setRenderedProductId(null);
      onAnimationComplete('detail-exit');
    }
  }, [onAnimationComplete]);

  const handleTransitionEnd = useCallback((event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    handleAnimationComplete();
  }, [handleAnimationComplete]);

  return (
    <div
      ref={ref}
      className="shop-detail-pane"
      onTransitionEnd={handleTransitionEnd}
      aria-hidden={!productId}
      inert={!productId}
    >
      {renderedProductId && (
        <div className="shop-container shop-detail-container">
          <ShopProductDetails
            key={renderedProductId}
            product={renderedProduct}
            state={catalogState}
            lang={lang}
            copy={copy}
            dir={dir}
            cartQuantity={cartQuantity}
            onBack={onBack}
            onAddToCart={onAddToCart}
            onBuyNow={onBuyNow}
            onRetry={onRetry}
            onCheckSuitability={onCheckSuitability}
          />
        </div>
      )}
    </div>
  );
}));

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
  // The full-page sweep is a compositor-only CSS transform transition.
  // Its timing/easing match the previous 680ms Motion transition exactly.
  const motionDuration = prefersReducedMotion ? 0 : 0.68;
  const isRtl = lang === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';
  const copy = useMemo(() => getShopCopy(lang), [lang]);
  const catalogRef = useRef(null);
  const browserLayoutRef = useRef(null);
  const filterPortalRef = useRef(null);
  const catalogPaneRef = useRef(null);
  const detailPaneRef = useRef(null);
  const viewStageRef = useRef(null);
  const pendingCatalogPaneYOffsetRef = useRef(null);
  const pendingDetailPaneYOffsetRef = useRef(null);
  const pendingPaneHandoffRef = useRef(null);
  const floatingCartRef = useRef(null);
  const floatingCartMarkRef = useRef(null);
  const floatingCartCountNumberRef = useRef(null);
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
  const [filters, setFilters] = useState(readSavedShopFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filterRailActive, setFilterRailActive] = useState(false);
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
  const checkoutSessionIdRef = useRef(location.state?.wathiqShopCheckoutSessionId || null);
  const checkoutSessionCounterRef = useRef(0);
  const checkoutItemsRef = useRef(null);
  const [skipCatalogReveal, setSkipCatalogReveal] = useState(false);
  const [cartNotice, setCartNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [orderError, setOrderError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [suitabilityOpen, setSuitabilityOpen] = useState(false);
  const [suitabilityMode, setSuitabilityMode] = useState('bulk');
  const [suitabilityStartFresh, setSuitabilityStartFresh] = useState(false);
  const [suitabilityResults, setSuitabilityResults] = useState(null);
  const [suitabilityProfileSaved, setSuitabilityProfileSaved] = useState(() => hasSavedSuitabilityProfile());
  const [showSuitabilityIntro, setShowSuitabilityIntro] = useState(false);
  const suitabilityIntroPlayedRef = useRef(false);
  const [suitabilityProduct, setSuitabilityProduct] = useState(null);
  const shopRootRef = useRef(null);
  const suitabilityTriggerRef = useRef(null);
  const pendingSuitabilityScrollRef = useRef(false);

  const products = useMemo(() => rawProducts
    .map((product) => normalizeShopProduct(product.id, product, lang))
    .filter(Boolean)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, lang)), [rawProducts, lang]);

  const selectedProduct = productId ? products.find((product) => product.id === productId) || null : null;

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
  // Give the suitability action one branded introduction, only after the
  // catalogue is ready. Persist the marker so it never keeps interrupting.
  useLayoutEffect(() => {
    if (productId || catalogState !== 'ready' || products.length === 0
      || suitabilityIntroPlayedRef.current) return;

    suitabilityIntroPlayedRef.current = true;
    try {
      if (window.localStorage.getItem(SUITABILITY_CTA_INTRO_KEY) === '1') return;
      window.localStorage.setItem(SUITABILITY_CTA_INTRO_KEY, '1');
    } catch (error) {
      console.warn('[Wathiq Shop] Suitability introduction could not be persisted:', error);
    }
    setShowSuitabilityIntro(true);
  }, [productId, catalogState, products.length]);

  useEffect(() => {
    if (!showSuitabilityIntro) return undefined;
    const timer = window.setTimeout(() => setShowSuitabilityIntro(false), 1180);
    return () => window.clearTimeout(timer);
  }, [showSuitabilityIntro]);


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
      window.sessionStorage.setItem('wathiq-shop-filters', JSON.stringify(filters));
    } catch (error) {
      console.warn('[Wathiq Shop] Browse preferences could not be persisted:', error);
    }
  }, [search, activeCategory, filters]);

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
  const scrollToY = useCallback((top, { smooth = false } = {}) => {
    const safeTop = Math.max(0, Number(top) || 0);
    const activeLenis = lenisRef.current;
    if (activeLenis?.scrollTo) {
      activeLenis.scrollTo(safeTop, smooth
        ? {
          duration: 1.15,
          easing: (time) => Math.min(1, 1.001 - Math.pow(2, -10 * time)),
          force: true,
        }
        : { immediate: true, force: true });
    } else if (smooth) {
      window.scrollTo({ top: safeTop, behavior: 'smooth' });
    } else {
      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, safeTop);
      root.style.scrollBehavior = previousBehavior;
    }
  }, []);

  // Freeze the measured stage height for the whole sweep. The active pane can change
  // immediately, but the document height must not change underneath the outgoing page.
  const preparePaneMotion = useCallback(() => {
    [catalogPaneRef.current, detailPaneRef.current].forEach((pane) => {
      if (pane) pane.style.willChange = 'transform';
    });
  }, []);

  const cleanupPaneMotion = useCallback(() => {
    [catalogPaneRef.current, detailPaneRef.current].forEach((pane) => {
      pane?.style.removeProperty('will-change');
    });
  }, []);

  const applyPaneYOffset = useCallback((paneRef, offset, pendingOffsetRef) => {
    const pane = paneRef.current;
    const safeOffset = Number.isFinite(Number(offset)) ? Number(offset) : 0;
    if (!pane) {
      pendingOffsetRef.current = safeOffset;
      return;
    }

    pendingOffsetRef.current = null;
    if (Math.abs(safeOffset) < 0.5) {
      pane.style.removeProperty('translate');
    } else {
      pane.style.translate = '0 ' + safeOffset + 'px';
    }
  }, []);

  const holdPaneStageHeight = useCallback(() => {
    const stage = viewStageRef.current;
    if (!stage) return;
    const stageHeight = Math.max(
      1,
      Math.ceil(stage.getBoundingClientRect().height || 0),
      Math.ceil(stage.scrollHeight || 0)
    );
    stage.style.height = stageHeight + 'px';
    stage.style.minHeight = stageHeight + 'px';
  }, []);

  // Keep the document at its current Y during the horizontal sweep. The incoming pane
  // receives the inverse Y offset, then we hand off the real scroll position at animation end.
  useLayoutEffect(() => {
    const previousProductId = previousProductIdRef.current;
    previousProductIdRef.current = productId;
    const isInitialView = initialViewRef.current;
    initialViewRef.current = false;

    if (productId) {
      if (isInitialView) {
        scrollToY(0);
        return undefined;
      }

      // Grid -> detail. Preserve the grid stage height so a shorter detail pane cannot
      // clamp document scrollY while the old grid is still visible during the sweep.
      if (!previousProductId) {
        lenisRef.current?.stop?.();
        const currentScroll = Number.isFinite(lenisRef.current?.scroll)
          ? lenisRef.current.scroll
          : window.scrollY;
        holdPaneStageHeight();
        preparePaneMotion();

        const pane = detailPaneRef.current;
        const alignmentTarget = pane?.querySelector('.shop-detail-toolbar, .shop-detail-state') || pane;
        const headerBottom = document.querySelector('.wathiq-header-nav')?.getBoundingClientRect().bottom || 0;
        const targetScroll = alignmentTarget
          ? Math.max(0, currentScroll + alignmentTarget.getBoundingClientRect().top - headerBottom - 12)
          : 0;

        applyPaneYOffset(catalogPaneRef, 0, pendingCatalogPaneYOffsetRef);
        applyPaneYOffset(detailPaneRef, currentScroll - targetScroll, pendingDetailPaneYOffsetRef);
        pendingPaneHandoffRef.current = {
          view: 'detail',
          scrollTop: targetScroll,
          catalogAnimationComplete: false,
          detailAnimationComplete: false,
        };
      }
      return undefined;
    }

    if (!previousProductId) return undefined;

    // Detail -> grid. Translate the incoming grid to the exact viewport it had before
    // opening the product. Do not move the detail page while it is still exiting.
    lenisRef.current?.stop?.();
    holdPaneStageHeight();
    preparePaneMotion();
    const currentScroll = Number.isFinite(lenisRef.current?.scroll)
      ? lenisRef.current.scroll
      : window.scrollY;
    const scrollKey = shopScrollKey(location.key, 'y');
    const savedScrollRaw = readShopSessionValue(scrollKey);
    const parsedSavedScroll = savedScrollRaw === null ? null : Number(savedScrollRaw);
    const targetScroll = parsedSavedScroll !== null && Number.isFinite(parsedSavedScroll) && parsedSavedScroll >= 0
      ? parsedSavedScroll
      : 0;

    try {
      window.sessionStorage.removeItem(scrollKey);
    } catch { /* session storage is optional */ }

    applyPaneYOffset(detailPaneRef, 0, pendingDetailPaneYOffsetRef);
    applyPaneYOffset(catalogPaneRef, currentScroll - targetScroll, pendingCatalogPaneYOffsetRef);
    pendingPaneHandoffRef.current = {
      view: 'catalog',
      scrollTop: targetScroll,
      returningProductId: previousProductId,
      // If browser Back is used on a directly opened product URL, the catalog
      // is mounted on the following layout pass already at x=0 (no entrance tween).
      catalogAnimationComplete: !catalogPaneRef.current,
      detailExitComplete: false,
    };
    return undefined;
  }, [productId, location.key, scrollToY, holdPaneStageHeight, applyPaneYOffset, preparePaneMotion]);

  const completePaneHandoff = useCallback((view) => {
    const pending = pendingPaneHandoffRef.current;
    if (!pending || pending.view !== view) return;

    // Scroll and remove the visual compensation in the same frame. Their values are
    // inverses, so the active pane remains in exactly the same viewport position.
    pendingPaneHandoffRef.current = null;
    scrollToY(pending.scrollTop);
    if (view === 'detail') {
      applyPaneYOffset(detailPaneRef, 0, pendingDetailPaneYOffsetRef);
    } else {
      applyPaneYOffset(catalogPaneRef, 0, pendingCatalogPaneYOffsetRef);
      if (pending.returningProductId) {
        const returnTarget = Array.from(document.querySelectorAll('[data-shop-product-open]'))
          .find((element) => element.dataset.shopProductOpen === pending.returningProductId);
        returnTarget?.focus({ preventScroll: true });
      }
    }

    cleanupPaneMotion();

    const stage = viewStageRef.current;
    const activePane = view === 'detail' ? detailPaneRef.current : catalogPaneRef.current;
    if (stage) {
      stage.style.removeProperty('min-height');
      if (activePane) stage.style.height = Math.max(1, Math.ceil(activePane.scrollHeight)) + 'px';
    }
    lenisRef.current?.start?.();
  }, [scrollToY, applyPaneYOffset, cleanupPaneMotion]);

  // Wait for both the incoming animation and the outgoing pane's actual lifecycle.
  // This prevents a retained exit layer from flashing above the new page at handoff.
  const markPaneTransitionComplete = useCallback((phase) => {
    const pending = pendingPaneHandoffRef.current;
    if (!pending) return;

    if (phase === 'catalog') pending.catalogAnimationComplete = true;
    if (phase === 'detail-enter' && pending.view === 'detail') pending.detailAnimationComplete = true;
    if (phase === 'detail-exit' && pending.view === 'catalog') pending.detailExitComplete = true;

    const isComplete = pending.catalogAnimationComplete && (
      pending.view === 'detail'
        ? pending.detailAnimationComplete
        : pending.detailExitComplete
    );
    if (isComplete) completePaneHandoff(pending.view);
  }, [completePaneHandoff]);

  const markCatalogPaneTransitionEnd = useCallback((event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    markPaneTransitionComplete('catalog');
  }, [markPaneTransitionComplete]);

  // CSS transitions have no transitionend event when duration is zero. Complete the
  // same handoff synchronously for reduced-motion users and when the setting changes.
  useLayoutEffect(() => {
    if (!prefersReducedMotion) return;
    const pending = pendingPaneHandoffRef.current;
    if (!pending) return;
    pending.catalogAnimationComplete = true;
    if (pending.view === 'detail') pending.detailAnimationComplete = true;
    else pending.detailExitComplete = true;
    completePaneHandoff(pending.view);
  }, [productId, prefersReducedMotion, completePaneHandoff]);

  // Never leave smooth scrolling paused if the shop unmounts mid-transition.
  useEffect(() => () => {
    if (pendingPaneHandoffRef.current) lenisRef.current?.start?.();
  }, []);

  useLayoutEffect(() => {
    const previousCategory = previousCategoryRef.current;
    previousCategoryRef.current = activeCategory;
    if (previousCategory === activeCategory || productId || filtersOpen) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const catalog = catalogRef.current;
      if (!catalog) return;
      const firstProduct = catalog.querySelector('.shop-product-card');
      const target = firstProduct || catalog;
      const headerBottom = document.querySelector('.wathiq-header-nav')?.getBoundingClientRect().bottom || 0;
      const targetTop = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerBottom - 16);
      window.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeCategory, productId, prefersReducedMotion, filtersOpen]);

  // Focus the detail toolbar without allowing focus to move the document scroller.
  useLayoutEffect(() => {
    if (!productId) return undefined;
    const toolbar = detailPaneRef.current?.querySelector('.shop-detail-toolbar');
    toolbar?.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
    return undefined;
  }, [productId, selectedProduct?.id, catalogState]);

  // Mount the catalog before paint on direct-product Back navigation so its incoming
  // pane receives the vertical compensation before the horizontal transition appears.
  useLayoutEffect(() => {
    if (!productId) setCatalogHasMounted(true);
  }, [productId]);

  useLayoutEffect(() => {
    const pendingOffset = pendingCatalogPaneYOffsetRef.current;
    if (pendingOffset === null || !catalogPaneRef.current) return;
    applyPaneYOffset(catalogPaneRef, pendingOffset, pendingCatalogPaneYOffsetRef);
  }, [catalogHasMounted, applyPaneYOffset]);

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

  const priceBounds = useMemo(() => {
    if (!products.length) return { min: 0, max: 100 };
    const prices = products.map((product) => product.price).filter(Number.isFinite);
    return prices.length
      ? { min: Math.min(...prices), max: Math.max(...prices) }
      : { min: 0, max: 100 };
  }, [products]);
  const minPrice = Math.min(
    priceBounds.max,
    Math.max(priceBounds.min, filters.minPrice ?? priceBounds.min)
  );
  const maxPrice = Math.max(
    minPrice,
    Math.min(priceBounds.max, filters.maxPrice ?? priceBounds.max)
  );
  const priceStep = Math.max(1, Math.round((priceBounds.max - priceBounds.min) / 100));
  const activeFilterCount = Number(activeCategory !== 'all') +
    Number(filters.featured) +
    Number(filters.discounted) +
    Number(filters.inStock) +
    Number(minPrice > priceBounds.min || maxPrice < priceBounds.max);
  const clearBrowseFilters = useCallback(() => {
    setActiveCategory('all');
    setFilters({ featured: false, discounted: false, inStock: false, minPrice: null, maxPrice: null });
  }, []);
  const openFiltersDrawer = useCallback(() => {
    const alreadyOnFilterEntry = location.hash === '#shop-filters' && location.state?.wathiqShopFilters;
    if (!alreadyOnFilterEntry) {
      navigate(
        { pathname: location.pathname, search: location.search, hash: '#shop-filters' },
        { state: { ...(location.state || {}), wathiqShopFilters: true } }
      );
    }
    setFiltersOpen(true);
  }, [location.hash, location.pathname, location.search, location.state, navigate]);

  const closeFiltersDrawer = useCallback(() => {
    setFiltersOpen(false);
    if (locationStateRef.current?.wathiqShopFilters && window.location.hash === '#shop-filters') {
      navigate(-1);
    }
  }, [navigate]);

  useLayoutEffect(() => {
    const shouldOpen = location.hash === '#shop-filters' && location.state?.wathiqShopFilters === true;
    setFiltersOpen((current) => current === shouldOpen ? current : shouldOpen);
  }, [location.hash, location.state]);

  // The filter rail enters when the catalog reaches the sticky header band.
  // Its live opacity follows the footer edge, so it fades away instead of covering
  // the footer as the page approaches the end of the catalog.
  useEffect(() => {
    if (productId || !catalogHasMounted) {
      setFilterRailActive(false);
      return undefined;
    }

    const container = browserLayoutRef.current;
    const portal = filterPortalRef.current;
    if (!container) return undefined;

    let frame = 0;
    const clamp01 = (value) => Math.max(0, Math.min(1, value));
    const updateVisibility = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const containerRect = container.getBoundingClientRect();
        const fixedTop = Math.min(112, Math.max(92, window.innerHeight * 0.118));
        const footer = document.querySelector('.wathiq-global-footer-wrapper');
        const footerTop = footer?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
        const portalBottom = portal?.getBoundingClientRect().bottom ?? window.innerHeight - 18;
        // Start fading just before the footer reaches the bottom edge of the
        // fixed rail, and finish before it can overlap the filter controls.
        const fadeDistance = 72;
        const fadeStart = portalBottom - fadeDistance;
        const footerOpacity = Number.isFinite(footerTop)
          ? clamp01((footerTop - fadeStart) / fadeDistance)
          : 1;

        portal?.style.setProperty('--shop-filter-footer-opacity', footerOpacity.toFixed(3));
        portal?.style.setProperty('--shop-filter-pointer-events', footerOpacity > 0.025 ? 'auto' : 'none');

        const isDesktop = window.matchMedia('(min-width: 961px)').matches;
        const visible = isDesktop &&
          containerRect.top <= fixedTop + 1 &&
          footerTop > fixedTop + 1;

        setFilterRailActive((current) => current === visible ? current : visible);
      });
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [catalogHasMounted, productId]);


  const visibleProducts = useMemo(() => {
    const queryText = search.trim().toLocaleLowerCase();
    const filtered = products.filter((product) => {
      const discounted = product.compareAtPrice !== null && product.compareAtPrice > product.price;
      return (
        (!suitabilityResults || suitabilityResults.scoreById.has(product.id)) &&
        (activeCategory === 'all' || product.categoryId === activeCategory) &&
        (!queryText || getProductSearchText(product).includes(queryText)) &&
        product.price >= minPrice &&
        product.price <= maxPrice &&
        (!filters.featured || product.featured) &&
        (!filters.discounted || discounted) &&
        (!filters.inStock || product.inStock)
      );
    });
    if (!suitabilityResults) return filtered;
    return filtered.sort((a, b) => (
      (suitabilityResults.scoreById.get(b.id) || 0) - (suitabilityResults.scoreById.get(a.id) || 0)
    ));
  }, [products, search, activeCategory, minPrice, maxPrice, filters, suitabilityResults]);

  // Only the active pane contributes height; keep the footer directly after its content.
  useLayoutEffect(() => {
    const stage = viewStageRef.current;
    const activePane = productId ? detailPaneRef.current : catalogPaneRef.current;
    if (!stage || !activePane) return undefined;

    const syncHeight = () => {
      // A pane handoff owns the stage height until its horizontal sweep completes.
      // Updating it mid-transition can cause the browser to clamp scroll and flash.
      if (pendingPaneHandoffRef.current) return;
      const nextHeight = Math.max(1, Math.ceil(activePane.scrollHeight));
      stage.style.height = nextHeight + 'px';
    };
    syncHeight();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(syncHeight);
    observer.observe(activePane);
    return () => observer.disconnect();
  }, [productId, catalogHasMounted, catalogState, visibleProducts.length, lang]);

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
    lenisRef.current?.stop?.();
    try {
      const currentScroll = Number.isFinite(lenisRef.current?.scroll) ? lenisRef.current.scroll : window.scrollY;
      window.sessionStorage.setItem(shopScrollKey(location.key, 'y'), String(currentScroll));
    } catch { /* session storage is optional */ }

    setCatalogHasMounted(true);
    setSkipCatalogReveal(true);
    // Move focus out of the catalog before it becomes aria-hidden.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

    navigate('/shop?product=' + encodeURIComponent(product.id), {
      state: { shopCatalogEntry: true },
    });
  }, [location.key, navigate]);

  const openBulkSuitability = useCallback((triggerElement, forceFresh = false) => {
    if (triggerElement) suitabilityTriggerRef.current = triggerElement;
    setSuitabilityMode('bulk');
    setSuitabilityProduct(null);
    setSuitabilityStartFresh(forceFresh);
    setSuitabilityOpen(true);
  }, []);

  const openSingleSuitability = useCallback((product, triggerElement) => {
    if (triggerElement) suitabilityTriggerRef.current = triggerElement;
    setSuitabilityMode('single');
    setSuitabilityProduct(product || null);
    setSuitabilityOpen(true);
  }, []);

  const closeSuitability = useCallback(() => {
    setSuitabilityOpen(false);
    setSuitabilityStartFresh(false);
  }, []);

  const openRecommendedProduct = useCallback((product) => {
    setSuitabilityOpen(false);
    openProduct(product);
  }, [openProduct]);

  const handleSuitabilityResultsReady = useCallback((payload) => {
    pendingSuitabilityScrollRef.current = true;
    const scoreById = new Map();
    (Array.isArray(payload?.recommendations) ? payload.recommendations : []).forEach((entry) => {
      const id = String(entry?.id || '').trim();
      const score = Number(entry?.score);
      if (id && Number.isFinite(score) && String(entry?.status || '').trim().toLowerCase() === 'good') {
        scoreById.set(id, Math.max(0, Math.min(100, score)));
      }
    });
    const totalCatalogProducts = Math.max(0, Number(payload?.totalCatalogProducts) || 0);
    const approvedCount = scoreById.size;
    setSuitabilityResults({
      scoreById,
      totalCatalogProducts,
      approvedCount,
      excludedCount: Math.max(0, totalCatalogProducts - approvedCount),
      activeCatalogProducts: Number(payload?.activeCatalogProducts) || 0,
      evaluatedCount: Number(payload?.evaluatedCount) || 0,
      fallback: payload?.fallback || null,
      recommendationCount: scoreById.size,
    });
    setSearch('');
    setActiveCategory('all');
    setFilters({ featured: false, discounted: false, inStock: false, minPrice: null, maxPrice: null });
  }, []);

  const clearSuitabilityResults = useCallback(() => {
    pendingSuitabilityScrollRef.current = false;
    setSuitabilityResults(null);
    setSearch('');
    setActiveCategory('all');
    setFilters({ featured: false, discounted: false, inStock: false, minPrice: null, maxPrice: null });
  }, []);

  useEffect(() => {
    if (suitabilityOpen || productId || !suitabilityResults || !pendingSuitabilityScrollRef.current) return undefined;
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.querySelector('.shop-suitability-results-summary') || catalogRef.current;
        if (target) {
          const headerBottom = document.querySelector('.wathiq-header-nav')?.getBoundingClientRect().bottom || 0;
          const targetTop = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerBottom - 12);
          scrollToY(targetTop, { smooth: !prefersReducedMotion });
        }
        pendingSuitabilityScrollRef.current = false;
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [suitabilityOpen, suitabilityResults, productId, scrollToY, prefersReducedMotion]);
  const backToCatalog = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setCatalogHasMounted(true);
    if (location.state?.shopCatalogEntry === true) {
      navigate(-1);
      return;
    }
    navigate('/shop', { replace: true });
  }, [location.state, navigate]);


  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const previousItemCountRef = useRef(itemCount);

  // Roll each digit independently, like a small mechanical slot reel.
  useLayoutEffect(() => {
    const previousCount = previousItemCountRef.current;
    previousItemCountRef.current = itemCount;
    if (itemCount <= previousCount || prefersReducedMotion) return undefined;

    const digits = Array.from(
      floatingCartCountNumberRef.current?.querySelectorAll('.shop-floating-cart-count-digit') || []
    );
    const animations = digits.map((digit, index) => digit.animate([
      { transform: 'translateY(105%) rotateX(-100deg)', opacity: 0 },
      { transform: 'translateY(-12%) rotateX(18deg)', opacity: 1, offset: 0.44 },
      { transform: 'translateY(3%) rotateX(-7deg)', opacity: 1, offset: 0.74 },
      { transform: 'translateY(0) rotateX(0)', opacity: 1 },
    ], {
      duration: 560,
      delay: index * 42,
      easing: 'cubic-bezier(.16,1,.3,1)',
      fill: 'both',
    }));

    return () => animations.forEach((animation) => animation.cancel());
  }, [itemCount, prefersReducedMotion]);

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

    const triggerCartFeedback = () => {
      if (!cartTarget.isConnected) return;
      const ring = document.createElement('span');
      ring.className = 'shop-cart-arrival-ring';
      ring.setAttribute('aria-hidden', 'true');
      cartTarget.appendChild(ring);

      if (typeof ring.animate === 'function') {
        const ringAnimation = ring.animate([
          { transform: 'scale(.88)', opacity: .68 },
          { transform: 'scale(1.36)', opacity: 0 },
        ], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
        ringAnimation.onfinish = () => ring.remove();
        ringAnimation.oncancel = () => ring.remove();
      } else {
        ring.remove();
      }

      const cartMark = floatingCartMarkRef.current;
      if (cartMark?.animate) {
        cartMark.animate([
          { transform: 'translateY(0) rotate(0) scale(1)' },
          { transform: 'translateY(-3px) rotate(-4deg) scale(1.055)' },
          { transform: 'translateY(1px) rotate(2deg) scale(.99)' },
          { transform: 'translateY(0) rotate(0) scale(1)' },
        ], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
      }

    };

    // Start the ring expansion and bag jump with the tap, not after the
    // staggered particle flight has finished.
    triggerCartFeedback();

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
        animation.onfinish = cleanup;
        animation.oncancel = cleanup;
      } catch {
        cleanup();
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
    checkoutItemsRef.current = null;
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

  const handleCheckout = useCallback((itemsOverride = null) => {
    checkoutItemsRef.current = Array.isArray(itemsOverride) ? itemsOverride : null;
    setOrderError('');
    checkoutSessionCounterRef.current += 1;
    const sessionId = `shop-checkout-${location.key || 'session'}-${checkoutSessionCounterRef.current}`;
    checkoutSessionIdRef.current = sessionId;
    navigate(
      { pathname: location.pathname, search: location.search, hash: '#shop-checkout' },
      {
        state: {
          ...(location.state || {}),
          wathiqShopDrawer: true,
          wathiqShopDrawerStep: 'checkout',
          wathiqShopCheckoutSessionId: sessionId,
        },
      }
    );
    setDrawerView('checkout');
  }, [location.key, location.pathname, location.search, location.state, navigate]);
  
  const handleBuyNow = useCallback((product) => {
    if (!product?.inStock || (product.stock !== null && product.stock < 1)) return;
    const existing = cartRef.current.find((item) => item.product.id === product.id);
    const quantity = existing?.quantity || 1;
    if (product.stock !== null && quantity > product.stock) {
      setCartNotice(copy.stockLimit);
      return;
    }

    // Buy now checks out only this product and leaves the existing bag untouched.
    openDrawer('cart');
    handleCheckout([{ product, quantity }]);
  }, [copy.stockLimit, handleCheckout, openDrawer]);

  const handleBackToCart = useCallback(() => {
    checkoutItemsRef.current = null;
    setOrderError('');
    navigate(-1);
  }, [navigate]);

  const handlePlaceOrder = useCallback(async (customer) => {
    const isDirectCheckout = Array.isArray(checkoutItemsRef.current);
    const orderItems = isDirectCheckout ? checkoutItemsRef.current : cartRef.current;
    if (isSubmittingRef.current || orderItems.length === 0) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setOrderError('');
    try {
      const result = await createShopOrder({ customer, items: orderItems });
      setCompletedOrder(result);
      if (isDirectCheckout) {
        const purchasedProductIds = new Set(orderItems.map((item) => item.product.id));
        const nextCart = cartRef.current.filter((item) => !purchasedProductIds.has(item.product.id));
        if (nextCart.length !== cartRef.current.length) {
          cartRef.current = nextCart;
          setCart(nextCart);
        }
      } else {
        cartRef.current = [];
        setCart([]);
      }
      checkoutItemsRef.current = null;
      setDrawerView('success');
    } catch (error) {
      console.error('[Wathiq Shop] Order submission failed:', error);
      setOrderError(copy.orderError);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [copy.orderError]);

  const retryCatalog = useCallback(() => {
    setCatalogState('loading');
    setRetryToken((value) => value + 1);
  }, []);

  const filteredEmpty = catalogState === 'ready'
    && visibleProducts.length === 0
    && !(suitabilityResults && suitabilityResults.recommendationCount === 0);

  // Do not replay card entrance motion when Back restores the catalog.
  useEffect(() => {
    if (productId || !skipCatalogReveal) return undefined;
    const frame = window.requestAnimationFrame(() => setSkipCatalogReveal(false));
    return () => window.cancelAnimationFrame(frame);
  }, [productId, skipCatalogReveal]);

  return (
    <div ref={shopRootRef} className={'search-home-wrapper wathiq-shop has-floating-cart' + (productId ? ' is-product-detail' : '')} dir={dir}>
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
        <div
          ref={viewStageRef}
          className={'shop-view-stage ' + (productId ? 'is-detail-active' : 'is-catalog-active')}
        >
          {catalogHasMounted && (
            <div
              ref={catalogPaneRef}
              className={'shop-catalog-pane' + (productId ? ' is-inactive' : '')}
              onTransitionEnd={markCatalogPaneTransitionEnd}
              aria-hidden={Boolean(productId)}
              inert={Boolean(productId)}
            >
              <div className="shop-container">
                {/* Keep the masthead outside the animated results column so the title stays centered. */}
                <div className="shop-masthead">
                  <ShopSectionHeading title={copy.title} />
                </div>

                <div className={"shop-browser-layout" + (filterRailActive ? " has-filter-rail" : "")} ref={browserLayoutRef}>
                  {!productId && typeof document !== 'undefined' ? createPortal(
                    <div ref={filterPortalRef} className={"wathiq-shop-filter-portal" + (filterRailActive ? " is-active" : "")} dir={dir}>
                      <aside className="shop-filter-sidebar" aria-label={copy.filters} data-lenis-prevent>
                          <div className="shop-filter-sidebar-heading">
                            <h2>{copy.filters}</h2>
                            <button type="button" onClick={clearBrowseFilters} disabled={activeFilterCount === 0}>
                              {copy.clearFilters}
                            </button>
                          </div>
                          <ShopFilterControls
                            categories={categories}
                            products={products}
                            activeCategory={activeCategory}
                            onCategoryChange={setActiveCategory}
                            filters={filters}
                            onFiltersChange={setFilters}
                            priceBounds={priceBounds}
                            minPrice={minPrice}
                            maxPrice={maxPrice}
                            priceStep={priceStep}
                            copy={copy}
                            lang={lang}
                          />
                      </aside>
                    </div>,
                    document.body
                  ) : null}

                  <div className="shop-filter-sidebar-spacer" aria-hidden="true" />

                  <motion.div className="shop-results-column" layout="position" layoutDependency={filterRailActive}
                    transition={{ layout: { duration: motionDuration, ease: [0.22, 1, 0.36, 1] } }}>
                    <LayoutGroup id="wathiq-shop-results-layout">
                    <div className="shop-toolbar">
                      <motion.div className="shop-search-combo" role="search"
                        layout layoutDependency={filterRailActive}
                        transition={{ layout: { duration: motionDuration, ease: [0.22, 1, 0.36, 1] } }}>
                        <div className="shop-search-field">
                          <Search className="shop-search-icon" size={19} strokeWidth={1.9} aria-hidden="true" />
                          <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={copy.search}
                            aria-label={copy.search}
                            autoComplete="off"
                            enterKeyHint="search"
                          />
                          {search.length > 0 ? (
                            <button
                              type="button"
                              className="shop-search-clear"
                              aria-label={lang === 'ar' ? 'مسح البحث' : lang === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                              title={lang === 'ar' ? 'مسح البحث' : lang === 'fr' ? 'Effacer la recherche' : 'Clear search'}
                              onClick={() => setSearch('')}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M7 7l10 10M17 7 7 17" />
                              </svg>
                            </button>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          className="shop-filter-open"
                          aria-label={copy.filters}
                          aria-haspopup="dialog"
                          aria-expanded={filtersOpen}
                          onClick={openFiltersDrawer}
                        >
                          <SlidersHorizontal size={20} strokeWidth={1.9} aria-hidden="true" />
                          {activeFilterCount > 0 ? <span>{activeFilterCount}</span> : null}
                        </button>
                      </motion.div>
                    </div>

                    {suitabilityResults ? (
                      <motion.section className="shop-suitability-results-summary" dir={dir} aria-live="polite"
                        layout layoutDependency={filterRailActive}
                        transition={{ layout: { duration: motionDuration, ease: [0.22, 1, 0.36, 1] } }}>
                        <div className="shop-suitability-results-summary-copy">
                          <h2>{lang === 'ar'
                            ? (suitabilityResults.approvedCount > 0 ? 'هذه المنتجات الأقرب لاحتياجاتك' : 'لم نجد منتجات مناسبة لك')
                            : lang === 'fr'
                              ? (suitabilityResults.approvedCount > 0 ? 'Les soins les plus adaptés à vos besoins' : 'Aucun produit adapté trouvé')
                              : (suitabilityResults.approvedCount > 0 ? 'Your closest matches' : 'No suitable products found')}</h2>
                          <p className="shop-suitability-results-counts">
                            <span className="shop-suitability-results-count">
                              <strong>{suitabilityResults.approvedCount.toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ')}</strong>
                              <span>{lang === 'ar' ? 'منتج مقبول' : lang === 'fr' ? 'produits approuvés' : 'products approved'}</span>
                            </span>
                            <span className="shop-suitability-results-count-divider" aria-hidden="true">·</span>
                            <span className="shop-suitability-results-count">
                              <strong>{suitabilityResults.excludedCount.toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ')}</strong>
                              <span>{lang === 'ar' ? 'منتج مستبعد' : lang === 'fr' ? 'produits exclus' : 'products excluded'}</span>
                            </span>
                          </p>
                        </div>
                        <div className="shop-suitability-results-actions">
                          <button type="button" onClick={(event) => openBulkSuitability(event.currentTarget, true)}>
                            {lang === 'ar' ? 'تعديل الإجابات' : lang === 'fr' ? 'Modifier mes réponses' : 'Edit answers'}
                          </button>
                        </div>
                      </motion.section>) : null}

                    <section className="shop-catalog" ref={catalogRef} aria-busy={catalogState === 'loading'}>
                  {catalogState === 'loading' && (
                    <div className="shop-product-grid shop-product-grid--skeleton" aria-label={copy.loading}>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <article className="shop-product-card shop-product-skeleton" key={index} aria-hidden="true">
                          <div className="shop-product-media-shell shop-skeleton-media-shell">
                            <div className="shop-product-media shop-skeleton-media" />
                            <span className="shop-product-image-badge shop-skeleton-badge" />
                            <span className="shop-product-image-price-badge shop-skeleton-price-badge">
                              <span className="shop-product-image-price shop-skeleton-price" />
                            </span>
                            <span className="shop-product-image-cart shop-skeleton-cart">
                              <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
                                <path d="M20 26H44L46.4 49.5C46.55 51.1 45.3 52.5 43.7 52.5H20.3C18.7 52.5 17.45 51.1 17.6 49.5L20 26Z"
                                  stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" />
                                <path d="M25 27V22.4C25 17.9 28.1 15 32 15C35.9 15 39 17.9 39 22.4V27"
                                  stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                                <path d="M32 35V44M27.5 39.5H36.5"
                                  stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                              </svg>
                            </span>
                          </div>
                          <div className="shop-product-copy shop-skeleton-copy">
                            <h2 className="shop-product-name shop-skeleton-name">
                              <span className="shop-skeleton-title-line shop-skeleton-title-line--primary" />
                              <span className="shop-skeleton-title-line shop-skeleton-title-line--secondary" />
                            </h2>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                  {catalogState === 'error' && (
                    <div className="shop-empty-state" role="alert">
                      <RotateCcw size={28} strokeWidth={1.3} aria-hidden="true" />
                      <h2>{copy.loadError}</h2><p>{copy.loadErrorDescription}</p>
                      <button type="button" className="shop-button shop-button--quiet" onClick={retryCatalog}>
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
                      <AnimatePresence mode="popLayout">
                        {visibleProducts.map((product, index) => (
                          <ShopProductCard key={product.id} product={product} lang={lang} copy={copy}
                            suitabilityScore={suitabilityResults?.scoreById.get(product.id) ?? null}
                            inCart={cart.some((item) => item.product.id === product.id)} onAdd={addToCart}
                            onOpen={openProduct} motionDuration={motionDuration}
                            revealIndex={index} revealKey={activeCategory}
                            revealEnabled={!skipCatalogReveal}
                            layoutDependency={filterRailActive} />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                  {filteredEmpty && (
                    <div className="shop-empty-state shop-empty-state--compact">
                      <Search size={26} strokeWidth={1.3} aria-hidden="true" />
                      <h2>{suitabilityResults
                        ? (lang === 'ar' ? 'لا توجد منتجات مطابقة لهذه التصفية' : lang === 'fr' ? 'Aucun résultat avec ces filtres' : 'No matches for these filters')
                        : copy.noResults}</h2>
                      <p>{suitabilityResults
                        ? (lang === 'ar' ? 'جرّبي تعديل الفلاتر أو إجابات التحليل.' : lang === 'fr' ? 'Modifiez les filtres ou vos réponses.' : 'Adjust the filters or update your answers.')
                        : copy.noResultsDescription}</p>
                      <button type="button" className="shop-button shop-button--quiet"
                        onClick={suitabilityResults ? clearSuitabilityResults : () => { setSearch(''); setActiveCategory('all'); }}>
                        {suitabilityResults
                          ? (lang === 'ar' ? 'عرض كل المنتجات' : lang === 'fr' ? 'Voir tous les produits' : 'Show all products')
                          : copy.all}
                      </button>
                    </div>
                  )}
                    </section>
                    </LayoutGroup>
                  </motion.div>
                </div>
              </div>
            </div>
          )}


          <ShopDetailPane
            ref={detailPaneRef}
            productId={productId}
            products={products}
            catalogState={catalogState}
            lang={lang}
            copy={copy}
            dir={dir}
            cart={cart}
            onBack={backToCatalog}
            onAddToCart={addToCart}
            onBuyNow={handleBuyNow}
            onRetry={retryCatalog}
            onCheckSuitability={openSingleSuitability}
            onAnimationComplete={markPaneTransitionComplete}
          />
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
        <span className={'shop-floating-cart-count' + (itemCount > 0 ? '' : ' is-empty')} aria-hidden={itemCount === 0}>
          {itemCount > 0 ? (
            <span ref={floatingCartCountNumberRef} className="shop-floating-cart-count-number">
              {String(itemCount > 99 ? '99+' : itemCount).split('').map((digit, index) => (
                <span key={itemCount + '-' + index} className="shop-floating-cart-count-digit">{digit}</span>
              ))}
            </span>
          ) : null}
        </span>
      </button>

      {!productId ? (
        <button
          type="button"
          className={
            'shop-suitability-floating-cta'
            + (showSuitabilityIntro && !suitabilityResults ? ' is-introducing' : '')
            + (suitabilityProfileSaved && !suitabilityResults ? ' has-saved-profile' : '')
            + (suitabilityResults ? ' is-show-all' : '')
          }
          onClick={(event) => {
            if (suitabilityResults) {
              clearSuitabilityResults();
              return;
            }
            openBulkSuitability(event.currentTarget);
          }}
        >
          {suitabilityResults
            ? <ShoppingBag size={19} strokeWidth={1.9} aria-hidden="true" />
            : suitabilityProfileSaved
              ? <CheckCircle2 size={19} strokeWidth={1.9} aria-hidden="true" />
              : <Sparkles size={19} strokeWidth={1.9} aria-hidden="true" />}
          <span>
            {suitabilityResults
              ? (lang === 'ar' ? 'عرض كل المنتجات' : lang === 'fr' ? 'Voir tous les produits' : 'Show all products')
              : suitabilityProfileSaved
                ? (lang === 'ar' ? 'نتيجتي' : lang === 'fr' ? 'Mes résultats' : 'My results')
                : (lang === 'ar' ? 'اكتشفي ما يناسب بشرتك' : lang === 'fr' ? 'Trouver les soins adaptés' : 'Find what suits your skin')}
          </span>
        </button>
      ) : null}

      <ShopSuitabilityExperience
        open={suitabilityOpen}
        onClose={closeSuitability}
        mode={suitabilityMode}
        productId={suitabilityProduct?.id || selectedProduct?.id || ''}
        productName={suitabilityProduct?.name || selectedProduct?.name || ''}
        products={products}
        lang={lang}
        dir={dir}
        onOpenProduct={openRecommendedProduct}
        portalTarget={typeof document !== 'undefined' ? document.body : null}
        pageRoot={shopRootRef.current}
        triggerElement={suitabilityTriggerRef.current}
        lenis={lenis}
        onProfileStatusChange={setSuitabilityProfileSaved}
        onResultsReady={handleSuitabilityResultsReady}
        startFresh={suitabilityStartFresh}
      />

      <ShopDrawer
        open={filtersOpen}
        prewarm
        compactHeader
        onClose={closeFiltersDrawer}
        title="تصفية المنتجات"
        dir="rtl"
        contentKey="filters"
        footer={{
          secondary: (
            <button
              type="button"
              className="shop-drawer-secondary-action"
              onClick={clearBrowseFilters}
              disabled={activeFilterCount === 0}
            >
              {copy.clearFilters}
            </button>
          ),
          primary: (
            <ShopPrimaryButton type="button" className="shop-primary-button--wide" onClick={closeFiltersDrawer}>
              {copy.filterShowResults.replace('{count}', visibleProducts.length.toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ'))}
            </ShopPrimaryButton>
          ),
        }}
      >
        <ShopFilterControls
          categories={categories}
          products={products}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          filters={filters}
          onFiltersChange={setFilters}
          priceBounds={priceBounds}
          minPrice={minPrice}
          maxPrice={maxPrice}
          priceStep={priceStep}
          copy={copy}
          lang={lang}
        />
      </ShopDrawer>

      <ShopPurchaseDrawer view={drawerView === 'closed' ? 'cart' : drawerView}
        open={drawerView !== 'closed'} onClose={closeDrawer}
        onBackToCart={handleBackToCart}
        onSubmit={handlePlaceOrder} isSubmitting={isSubmitting} error={orderError}
        cart={drawerView === 'checkout' && checkoutItemsRef.current ? checkoutItemsRef.current : cart}
        subtotal={drawerView === 'checkout' && checkoutItemsRef.current
          ? checkoutItemsRef.current.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
          : subtotal}
        lang={lang} copy={copy} dir={dir}
        onQuantityChange={updateQuantity} onRemove={removeFromCart}
        onCheckout={handleCheckout} order={completedOrder}
        checkoutSessionId={checkoutSessionIdRef.current || location.key} />
    </div>
  );
}
