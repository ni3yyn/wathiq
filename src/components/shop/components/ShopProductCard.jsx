import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useShopReducedMotion, finishShopProductFlight } from '../shopMotion';
import { ImageOff } from 'lucide-react';
import ShopBagToggle from './ShopBagToggle';
import { formatShopPrice } from '../shopUtils';

function ShopProductCard({
  product, lang, copy, onAdd, onOpen, inCart, isExiting = false, exitStyle,
  revealIndex = 0, revealKey = '', revealEnabled = true, selected = false,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [longName, setLongName] = useState(false);
  const cardRef = useRef(null);
  const mediaRef = useRef(null);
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
    if (!selected) finishShopProductFlight(product.id, cardRef.current);
  }, [selected, product.id]);

  useLayoutEffect(() => {
    if (previousRevealKeyRef.current === revealKey) return undefined;
    previousRevealKeyRef.current = revealKey;
    if (!revealEnabled || prefersReducedMotion) return undefined;

    setRevealActive(false);
    const frame = window.requestAnimationFrame(() => setRevealActive(true));
    return () => window.cancelAnimationFrame(frame);
  }, [revealKey, revealEnabled, prefersReducedMotion]);

  const isDiscounted = Number(product.compareAtPrice) > Number(product.price);

  return (
    <article
      ref={cardRef}
      className={'shop-product-card' + (selected ? ' is-detail-placeholder' : '') + (isExiting ? ' is-exiting' : revealActive ? ' is-reveal-active' : ' is-reveal-hidden')}
      data-shop-product-card={product.id}
      aria-hidden={isExiting}
      inert={isExiting}
      style={{ '--shop-reveal-delay': String(staggerDelay) + 's', ...(exitStyle || {}) }}
    >
      <button type="button" className="shop-product-media-button" data-shop-product-open={product.id}
        onClick={() => onOpen?.(product, { mediaElement: mediaRef.current, nameRoot: nameViewportRef.current, nameText: nameTextRef.current })}
        aria-label={(copy.details || 'Details') + ': ' + product.name}>
        <div
          ref={mediaRef}
          className="shop-product-media"
          data-shop-flight-target="media"
        >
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

      <div className="shop-product-copy">
        <h2 className="shop-product-name">
          <button type="button" className="shop-product-name-button"
            onClick={() => onOpen?.(product, { mediaElement: mediaRef.current, nameRoot: nameViewportRef.current, nameText: nameTextRef.current })}
            aria-label={(copy.details || 'Details') + ': ' + product.name}>
            <span
              className="shop-product-name-motion"
              style={{ viewTransitionName: selected ? 'none' : getShopViewTransitionName('title', product.id) }}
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
            </span>
          </button>
        </h2>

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
    </article>
  );
}

export default memo(ShopProductCard);
