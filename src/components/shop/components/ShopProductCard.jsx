import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ImageOff, Plus, Check } from 'lucide-react';
import { formatShopPrice } from '../shopUtils';

export default function ShopProductCard({
  product, lang, copy, onAdd, onOpen, added, motionDuration = 0.62,
  revealIndex = 0, revealEnabled = true,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [longName, setLongName] = useState(false);
  const nameViewportRef = useRef(null);
  const nameTextRef = useRef(null);
  const addLabel = added ? copy.added : copy.add;
  const marqueeEnabled = motionDuration > 0;
  const staggerDelay = revealEnabled ? Math.min(Math.max(0, revealIndex), 8) * 0.055 : 0;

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

  const isDiscounted = Number(product.compareAtPrice) > Number(product.price);

  return (
    <motion.article
      className="shop-product-card"
      initial={motionDuration > 0 && revealEnabled ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 0, transition: { duration: 0.14, ease: 'easeOut' } }}
      transition={{
        opacity: { duration: motionDuration > 0 ? 0.26 : 0, delay: staggerDelay },
        y: { duration: motionDuration > 0 ? 0.42 : 0, delay: staggerDelay, ease: [0.16, 1, 0.3, 1] },
      }}
    >
      <button type="button" className="shop-product-media-button" onClick={() => onOpen?.(product)}
        aria-label={(copy.details || 'Details') + ': ' + product.name}>
        <motion.div
          className="shop-product-media"
          layoutId={'wathiq-product-media-' + product.id}
          transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
        >
          {product.imageUrl && !imageFailed ? (
            <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async"
              onError={() => setImageFailed(true)} />
          ) : (
            <div className="shop-product-image-fallback" aria-hidden="true">
              <ImageOff size={28} strokeWidth={1.4} />
            </div>
          )}
        </motion.div>
      </button>

      <div className="shop-product-copy">
        <h2 className="shop-product-name">
          <button type="button" className="shop-product-name-button" onClick={() => onOpen?.(product)}
            aria-label={(copy.details || 'Details') + ': ' + product.name}>
            <motion.span
              className="shop-product-name-motion"
              layoutId={'wathiq-product-title-' + product.id}
              transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
            >
              <span
                ref={nameViewportRef}
                className={'shop-product-name-viewport' +
                  (longName ? (marqueeEnabled ? ' is-overflowing' : ' is-static-long') : '')}
                dir="auto"
              >
                <span className="shop-product-name-track">
                  <span ref={nameTextRef} className="shop-product-name-text">{product.name}</span>
                  {longName && marqueeEnabled ? (
                    <span className="shop-product-name-text" aria-hidden="true">{product.name}</span>
                  ) : null}
                </span>
              </span>
            </motion.span>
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

          <button
            type="button"
            className={'shop-add-button' + (added ? ' is-added' : '')}
            onClick={() => onAdd(product)}
            disabled={!product.inStock}
            aria-label={product.name + ' — ' + (product.inStock ? addLabel : copy.unavailable)}
          >
            {added ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
            <span>{product.inStock ? addLabel : copy.unavailable}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
