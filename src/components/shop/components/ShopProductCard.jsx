import { useState } from 'react';
import { motion } from 'framer-motion';
import { ImageOff, Plus, Check, ArrowUpRight } from 'lucide-react';
import { formatShopPrice } from '../shopUtils';

export default function ShopProductCard({ product, lang, copy, onAdd, onOpen, added, motionDuration = 0.62 }) {
  const [imageFailed, setImageFailed] = useState(false);
  const addLabel = added ? copy.added : copy.add;

  return (
    <article className="shop-product-card">
      <button type="button" className="shop-product-media-button" onClick={() => onOpen?.(product)}
        aria-label={(copy.details || 'Details') + ': ' + product.name}>
        <motion.div
          className="shop-product-media"
          layoutId={'wathiq-product-media-' + product.id}
          transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
        >
          {product.imageUrl && !imageFailed ? (
            <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async" onError={() => setImageFailed(true)} />
          ) : (
            <div className="shop-product-image-fallback" aria-hidden="true"><ImageOff size={28} strokeWidth={1.4} /></div>
          )}
          {product.featured && <span className="shop-product-featured">{copy.featured}</span>}
          {!product.inStock && <span className="shop-product-stock">{copy.unavailable}</span>}
        </motion.div>
      </button>
      <div className="shop-product-copy">
        <div className="shop-product-meta">
          {product.brand && <span className="shop-product-brand">{product.brand}</span>}
          <span className="shop-product-category">{product.categoryLabel || copy.categoryFallback}</span>
        </div>
        <h2 className="shop-product-name">
          <button type="button" className="shop-product-name-button" onClick={() => onOpen?.(product)}>
            <motion.span
              layoutId={'wathiq-product-title-' + product.id}
              transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
            >{product.name}</motion.span>
          </button>
        </h2>
        {product.description && <p className="shop-product-description">{product.description}</p>}
        <div className="shop-product-purchase">
          <div className="shop-product-price-wrap">
            <span className="shop-product-price">{formatShopPrice(product.price, lang)}</span>
            {product.compareAtPrice > product.price && <del className="shop-product-old-price">{formatShopPrice(product.compareAtPrice, lang)}</del>}
          </div>
          <div className="shop-product-actions">
          <button type="button" className="shop-product-details-link" onClick={() => onOpen?.(product)}>
            <span>{copy.details}</span><ArrowUpRight size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={'shop-add-button' + (added ? ' is-added' : '')}
            onClick={() => onAdd(product)}
            disabled={!product.inStock}
            aria-label={product.name + ' — ' + addLabel}
          >
            {added ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />}
            <span>{product.inStock ? addLabel : copy.unavailable}</span>
          </button>
          </div>
        </div>
      </div>
    </article>
  );
}
