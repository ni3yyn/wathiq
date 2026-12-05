import { forwardRef, memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useShopReducedMotion } from '../shopMotion';
import { ImageOff } from 'lucide-react';
import ShopBagToggle from './ShopBagToggle';
import { formatShopPrice } from '../shopUtils';

function ShopProductCard({
  product, lang, copy, onAdd, onOpen, inCart, suitabilityScore = null, motionDuration = 0.62,
  revealIndex = 0, revealKey = '', revealEnabled = true, layoutDependency = false,
}, forwardedRef) {
  const [imageFailed, setImageFailed] = useState(false);
  const [longName, setLongName] = useState(false);
  const nameViewportRef = useRef(null);
  const nameTextRef = useRef(null);
  const previousRevealKeyRef = useRef(revealKey);
  const [revealActive, setRevealActive] = useState(true);
  const prefersReducedMotion = useShopReducedMotion();
  const layoutTransition = {
    duration: prefersReducedMotion ? 0 : 0.68,
    ease: [0.22, 1, 0.36, 1],
  };
  const marqueeEnabled = !prefersReducedMotion;
  const staggerDelay = revealEnabled && !prefersReducedMotion ? Math.min(Math.max(0, revealIndex), 8) * 0.055 : 0;

  useEffect(() => {
    const viewport = nameViewportRef.current;
    const text = nameTextRef.current;
    if (!viewport || !text) return undefined;

    let active = true;
    const measure = () => {
      if (!active) return;
      const trailingPadding = Number.parseFloat(window.getComputedStyle(text).paddingInlineEnd) || 0;
      const contentWidth = Math.max(0, text.scrollWidth - trailingPadding);
      const nextLongName = contentWidth > viewport.clientWidth + 2;
      setLongName((current) => current === nextLongName ? current : nextLongName);
    };

    measure();
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(viewport);
    } else {
      window.addEventListener('resize', measure, { passive: true });
    }
    if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => {});

    return () => {
      active = false;
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', measure);
    };
  }, [product.name]);

  useLayoutEffect(() => {
    if (previousRevealKeyRef.current === revealKey) return undefined;
    previousRevealKeyRef.current = revealKey;
    if (!revealEnabled || motionDuration <= 0) return undefined;

    setRevealActive(false);
    const frame = window.requestAnimationFrame(() => setRevealActive(true));
    return () => window.cancelAnimationFrame(frame);
  }, [revealKey, revealEnabled, motionDuration]);

  const isDiscounted = Number(product.compareAtPrice) > Number(product.price);
  const discountPercent = isDiscounted
    ? Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100)
    : 0;
  const discountLocale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  const priceLabel = formatShopPrice(product.price, lang);
  const productBadge = !product.inStock
    ? { type: 'unavailable', label: copy.unavailable }
    : isDiscounted
      ? { type: 'discount', label: `−${discountPercent.toLocaleString(discountLocale)}%` }
      : product.featured
        ? { type: 'featured', label: copy.featured }
        : null;

  return (
    <motion.article
      ref={forwardedRef}
      className={"shop-product-card" + (suitabilityScore !== null && suitabilityScore !== undefined ? " has-suitability-score" : "")}
      data-shop-product-card={product.id}
      layout
      layoutDependency={layoutDependency}
      transition={{ layout: layoutTransition }}
      initial={motionDuration > 0 && revealEnabled ? 'hidden' : false}
      animate={revealActive ? 'visible' : 'hidden'}
      variants={{
        hidden: { opacity: 0, y: 12, transition: { duration: 0 } },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            opacity: { duration: motionDuration > 0 ? 0.26 : 0, delay: staggerDelay },
            y: { duration: motionDuration > 0 ? 0.42 : 0, delay: staggerDelay, ease: [0.16, 1, 0.3, 1] },
          },
        },
      }}
      exit={{ opacity: 0, y: 0, transition: { duration: 0.14, ease: 'easeOut' } }}
    >
      <motion.div layout layoutDependency={layoutDependency} transition={{ layout: layoutTransition }}
        className="shop-product-media-shell shop-product-media-shell--satin">
        <button type="button" className="shop-product-media-button" data-shop-product-open={product.id}
          onClick={() => onOpen?.(product)}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
            const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
            event.currentTarget.style.setProperty('--shop-image-origin-x', x + '%');
            event.currentTarget.style.setProperty('--shop-image-origin-y', y + '%');
          }}
          aria-label={(copy.details || 'Details') + ': ' + product.name}>
          <div className="shop-product-media">
            {product.imageUrl && !imageFailed ? (
              <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async"
                onError={() => setImageFailed(true)} />
            ) : (
              <div className="shop-product-image-fallback" aria-hidden="true">
                <ImageOff size={28} strokeWidth={1.4} />
              </div>
            )}
          </div>
        </button>
        {suitabilityScore !== null && suitabilityScore !== undefined && Number.isFinite(Number(suitabilityScore)) ? (
          <span className="shop-product-suitability-score" dir="ltr" aria-label={lang === 'ar' ? 'درجة الملاءمة ' + Math.round(Number(suitabilityScore)) + '%' : lang === 'fr' ? 'Score de compatibilité ' + Math.round(Number(suitabilityScore)) + '%' : 'Suitability score ' + Math.round(Number(suitabilityScore)) + '%'}>
            <strong>{Math.round(Number(suitabilityScore))}</strong><small>%</small>
          </span>
        ) : null}
        {productBadge ? (
          <span className={`shop-product-image-badge shop-product-image-badge--${productBadge.type}`} dir="auto">
            {productBadge.type === 'discount' ? <bdi dir="ltr">{productBadge.label}</bdi> : productBadge.label}
          </span>
        ) : null}
        <span className="shop-product-image-price-badge">
          <span className="shop-product-image-price" dir="auto">{priceLabel}</span>
        </span>
        <ShopBagToggle
          className="shop-add-button shop-product-image-cart"
          active={inCart}
          bare
          disabled={!product.inStock}
          label={product.name + ' — ' + (product.inStock ? (inCart ? copy.remove : copy.add) : copy.unavailable)}
          onClick={(event) => onAdd(product, 1, event.currentTarget)}
        />
      </motion.div>

      <motion.div layout layoutDependency={layoutDependency} transition={{ layout: layoutTransition }}
        className="shop-product-copy">
        <h2 className={"shop-product-name" + (longName ? " is-long" : "")}>
          <button type="button" className={"shop-product-name-button" + (longName ? " is-long" : "")}
            onClick={() => onOpen?.(product)}
            aria-label={(copy.details || 'Details') + ': ' + product.name}>
            <span className="shop-product-name-motion">
              <span
                ref={nameViewportRef}
                className={'shop-product-name-viewport' +
                  (longName ? (marqueeEnabled ? ' is-overflowing' : ' is-static-long') : '')}
                dir="auto"
              >
                <span className="shop-product-name-track">
                  <bdi ref={nameTextRef} className="shop-product-name-text" data-shop-flight-target="name" data-shop-flight-text="true" dir="auto">{product.name}</bdi>
                  {longName && marqueeEnabled ? (
                    <bdi className="shop-product-name-text" aria-hidden="true" dir="auto">{product.name}</bdi>
                  ) : null}
                </span>
              </span>
            </span>
          </button>
        </h2>

      </motion.div>
    </motion.article>
  );
}

export default memo(forwardRef(ShopProductCard));
