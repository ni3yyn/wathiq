import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, ImageOff, Minus, Plus, ShoppingBag, Truck,
} from 'lucide-react';
import { formatShopPrice } from '../shopUtils';
import ShopProductCard from './ShopProductCard';

export default function ShopProductDetails({
  product, relatedProducts = [], state, lang, copy, dir, itemCount, cartQuantity = 0, motionDuration = 0.62,
  onBack, onOpen, onOpenCart, onAdd, onRetry, addedProductId,
}) {
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const isRtl = dir === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  useEffect(() => {
    setQuantity(1);
    setImageFailed(false);
  }, [product?.id]);

  const remainingQuantity = product?.stock == null ? 99 : Math.max(0, product.stock - cartQuantity);
  const maxQuantity = Math.max(1, remainingQuantity);
  const canAdd = Boolean(product?.inStock && remainingQuantity > 0);

  if (state === 'loading') {
    return (
      <section className="shop-detail-state" aria-busy="true">
        <div className="shop-detail-skeleton-media" />
        <div className="shop-detail-skeleton-copy">
          <span /><span /><span /><span />
        </div>
      </section>
    );
  }

  if (state === 'error') {
    return (
      <section className="shop-detail-state" role="alert">
        <h1>{copy.loadError}</h1>
        <p>{copy.loadErrorDescription}</p>
        <button type="button" className="shop-button shop-button--quiet" onClick={onRetry}>{copy.retry}</button>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="shop-detail-state" role="status">
        <ShoppingBag size={30} strokeWidth={1.4} />
        <h1>{copy.productNotFound}</h1>
        <p>{copy.productNotFoundDescription}</p>
        <button type="button" className="shop-button shop-button--primary" onClick={onBack}>{copy.backToShop}</button>
      </section>
    );
  }

  return (
    <section className="shop-product-details">
      <div className="shop-detail-toolbar">
        <button type="button" className="shop-detail-back" onClick={onBack}>
          <BackIcon size={17} aria-hidden="true" /><span>{copy.backToShop}</span>
        </button>
        <button type="button" className="shop-detail-cart" onClick={onOpenCart} aria-label={copy.cart + ' (' + itemCount + ')'}>
          <ShoppingBag size={18} aria-hidden="true" /><span>{copy.cart}</span>
          <span className="shop-cart-count">{itemCount}</span>
        </button>
      </div>

      <div className="shop-detail-layout">
        <div className="shop-detail-gallery">
          <motion.div
            className="shop-detail-image"
            layoutId={'wathiq-product-media-' + product.id}
            transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
          >
            {product.imageUrl && !imageFailed
              ? <img src={product.imageUrl} alt={product.name} decoding="async" fetchPriority="high" onError={() => setImageFailed(true)} />
              : <div className="shop-product-image-fallback" aria-hidden="true"><ImageOff size={40} strokeWidth={1.3} /></div>}
            {product.featured ? <span className="shop-detail-featured">{copy.featured}</span> : null}
          </motion.div>
        </div>

        <div className="shop-detail-information">
          <p className="shop-eyebrow">{copy.detailEyebrow}</p>
          <div className="shop-detail-taxonomy">
            {product.brand ? <span>{product.brand}</span> : null}
            <span>{product.categoryLabel}</span>
          </div>
          <h1 className="shop-detail-title" dir="auto">
            <motion.span
              layoutId={'wathiq-product-title-' + product.id}
              transition={{ layout: { duration: motionDuration, ease: [0.16, 1, 0.3, 1] } }}
            >{product.name}</motion.span>
          </h1>

          <div className="shop-detail-price-row">
            <strong>{formatShopPrice(product.price, lang)}</strong>
            {product.compareAtPrice > product.price
              ? <del>{formatShopPrice(product.compareAtPrice, lang)}</del>
              : <del className="shop-detail-price-placeholder" aria-hidden="true">&nbsp;</del>}
          </div>

          <div className={'shop-detail-availability' + (canAdd ? ' is-available' : ' is-unavailable')}>
            <span className="shop-detail-availability-dot" />
            <span>{copy.availability}: {product.inStock ? copy.available : copy.unavailable}</span>
          </div>

          <div className="shop-detail-description">
            {product.description
              ? <p>{product.description}</p>
              : <p className="is-muted">{copy.noDescription}</p>}
          </div>

          {product.sku ? (
            <div className="shop-detail-code"><span>{copy.productCode}</span><strong dir="ltr">{product.sku}</strong></div>
          ) : null}

          <div className="shop-detail-buy">
            <div className="shop-detail-quantity">
              <span>{copy.quantity}</span>
              <div className="shop-detail-quantity-control">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1} aria-label={copy.decrease}>
                  <Minus size={15} aria-hidden="true" />
                </button>
                <output aria-live="polite">{quantity}</output>
                <button type="button" onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                  disabled={quantity >= maxQuantity || !canAdd} aria-label={copy.increase}>
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
            <button type="button" className="shop-button shop-button--primary shop-detail-add"
              disabled={!canAdd} onClick={() => onAdd(product, quantity)}>
              <ShoppingBag size={17} aria-hidden="true" />
              <span>{!product.inStock ? copy.unavailable : remainingQuantity === 0 ? copy.stockLimit : addedProductId === product.id ? copy.added : copy.add}</span>
            </button>
          </div>

          <div className="shop-detail-delivery">
            <Truck size={18} aria-hidden="true" />
            <p>{copy.deliveryNote}</p>
          </div>
        </div>
      </div>

      {relatedProducts.length ? (
        <section className="shop-related-section" aria-label={copy.relatedProducts}>
          <div className="shop-related-heading">
            <p className="shop-eyebrow">{copy.eyebrow}</p>
            <h2>{copy.relatedProducts}</h2>
          </div>
          <div className="shop-product-grid shop-related-grid">
            {relatedProducts.map((item, index) => (
              <ShopProductCard key={item.id} product={item} lang={lang} copy={copy}
                added={addedProductId === item.id} onAdd={onAdd} onOpen={onOpen}
                motionDuration={motionDuration} revealIndex={index} />
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
