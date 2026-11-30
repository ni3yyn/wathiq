import { forwardRef, memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useShopReducedMotion } from '../shopMotion';
import { ImageOff } from 'lucide-react';
import ShopBagToggle from './ShopBagToggle';
import { formatShopPrice } from '../shopUtils';

function ShopProductCard({
  product, lang, copy, onAdd, onOpen, inCart, motionDuration = 0.62,
  revealIndex = 0, revealKey = '', revealEnabled = true, selected = false,
}, forwardedRef) {
  const [imageFailed, setImageFailed] = useState(false);
  const [longName, setLongName] = useState(false);
  const nameViewportRef = useRef(null);
  const nameTextRef = useRef(null);
  const previousRevealKeyRef = useRef(revealKey);
  const [revealActive, setRevealActive] = useState(true);
  const prefersReducedMotion = useShopReducedMotion();
  const marqueeEnabled = !prefersReducedMotion;
  const staggerDelay = revealEnabled && !prefersReducedMotion ? Math.min(Math.max(0, revealIndex), 8) * 0.055 : 0;

  useEffect(() => {
    const viewport = nameViewportRef.current;
    const text = nameTextRef.current;
    if (!viewport || !text) return undefined;

    let active = true;
    const measure = () => {
      if (!active) return;
      const nextLongName = text.scrollWidth > viewport.clientWidth + 2;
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

  return (
    <motion.article
      ref={forwardedRef}
      className={'shop-product-card' + (selected ? ' is-detail-placeholder' : '')}
      data-shop-product-card={product.id}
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
      <button type="button" className="shop-product-media-button" data-shop-product-open={product.id}
        onClick={() => onOpen?.(product)}
        aria-label={(copy.details || 'Details') + ': ' + product.name}>
        <motion.div
          className="shop-product-media"
          layoutId={'wathiq-product-media-' + product.id}
          transition={{ layout: { duration: motionDuration > 0 ? Math.min(motionDuration, 0.38) : 0, ease: [0.16, 1, 0.3, 1] } }}
        >
          {product.imageUrl && !imageFailed ? (
            <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async"
              onError={() => setImageFailed(true)} />
          ) : (
            <div className="shop-product-image-fallback" aria-hidden="true">
              <ImageOff size={28} strokeWidth={1.4} />
            </div>
          )}
          {(product.featured || isDiscounted || !product.inStock) ? (
            <div className="shop-product-badges" aria-hidden="true">
              {product.featured ? <span className="shop-product-badge shop-product-badge--featured">{copy.featured}</span> : <span />}
              {!product.inStock ? (
                <span className="shop-product-badge shop-product-badge--unavailable">{copy.unavailable}</span>
              ) : isDiscounted ? (
                <span className="shop-product-badge shop-product-badge--discount">
                  −{Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100).toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ')}%
                </span>
              ) : null}
            </div>
          ) : null}
        </motion.div>
      </button>

      <div className="shop-product-copy">
        <div className="shop-product-meta">
          {product.brand ? (
            <span className="shop-product-brand" title={product.brand} dir="auto">{product.brand}</span>
          ) : (
            <span className="shop-product-brand is-empty" aria-hidden="true">&nbsp;</span>
          )}
          <span className="shop-product-category" title={product.categoryLabel} dir="auto">{product.categoryLabel}</span>
        </div>

        <h2 className="shop-product-name">
          <button type="button" className="shop-product-name-button"
            onClick={() => onOpen?.(product)}
            aria-label={(copy.details || 'Details') + ': ' + product.name}>
            <motion.span
              className="shop-product-name-motion"
              layoutId={'wathiq-product-title-' + product.id}
              transition={{ layout: { duration: motionDuration > 0 ? Math.min(motionDuration, 0.38) : 0, ease: [0.16, 1, 0.3, 1] } }}
            >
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
            </motion.span>
          </button>
        </h2>

        <p className={'shop-product-description' + (product.description ? '' : ' is-empty')}
          title={product.description || undefined}>
          {product.description || <span aria-hidden="true">&nbsp;</span>}
        </p>

        <div className="shop-product-purchase">
          <div className="shop-product-price-wrap">
            <span className="shop-product-price">{formatShopPrice(product.price, lang)}</span>
            {isDiscounted ? (
              <del className="shop-product-old-price">{formatShopPrice(product.compareAtPrice, lang)}</del>
            ) : (
              <span className="shop-product-old-price shop-product-old-price--placeholder" aria-hidden="true">&nbsp;</span>
            )}
          </div>

          <ShopBagToggle
            className="shop-add-button"
            active={inCart}
            disabled={!product.inStock}
            label={product.name + ' — ' + (product.inStock ? (inCart ? copy.remove : copy.add) : copy.unavailable)}
            onClick={(event) => onAdd(product, 1, event.currentTarget)}
          />
        </div>
      </div>
    </motion.article>
  );
}

export default memo(forwardRef(ShopProductCard));
