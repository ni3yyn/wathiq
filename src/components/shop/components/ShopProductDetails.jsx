import { memo, useLayoutEffect, useRef, useState } from 'react';
import { beginShopProductFlight, finishShopProductFlight } from '../shopMotion';
import {
  ArrowLeft, ArrowRight, ImageOff, Minus, Plus, ShoppingBag, Truck,
} from 'lucide-react';
import { formatShopPrice } from '../shopUtils';
import ShopBagToggle from './ShopBagToggle';

function ShopProductDetails({
  product, state, lang, copy, dir, cartQuantity = 0,
  onBack, onAdd, onRetry,
}) {
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const detailsRef = useRef(null);
  const mediaRef = useRef(null);
  const nameRef = useRef(null);
  const isRtl = dir === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const isInCart = cartQuantity > 0;
  const maxQuantity = product?.stock == null ? 99 : Math.max(1, product.stock);
  const canToggle = Boolean(product?.inStock && (isInCart || maxQuantity > 0));

  useLayoutEffect(() => {
    if (product?.id) finishShopProductFlight(product.id, detailsRef.current);
  }, [product?.id]);

  const handleBack = () => {
    if (product?.id) {
      beginShopProductFlight(product.id, {
        mediaElement: mediaRef.current,
        nameRoot: nameRef.current,
        nameText: nameRef.current,
      });
    }
    onBack?.();
  };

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
    <section ref={detailsRef} className="shop-product-details">
      <div className="shop-detail-toolbar">
        <button type="button" className="shop-detail-back" onClick={handleBack}>
          <BackIcon size={17} aria-hidden="true" /><span>{copy.backToShop}</span>
        </button>
      </div>

      <div className="shop-detail-layout">
        <div className="shop-detail-gallery">
          <div
            ref={mediaRef}
            className="shop-detail-image"
            data-shop-flight-target="media"
          >
            {product.imageUrl && !imageFailed
              ? <img src={product.imageUrl} alt={product.name} decoding="async" fetchPriority="high" onError={() => setImageFailed(true)} />
              : <div className="shop-product-image-fallback" aria-hidden="true"><ImageOff size={40} strokeWidth={1.3} /></div>}
            {product.featured ? <span className="shop-detail-featured">{copy.featured}</span> : null}
          </div>
        </div>

        <div className="shop-detail-information">
          <p className="shop-eyebrow">{copy.detailEyebrow}</p>
          <div className="shop-detail-taxonomy">
            {product.brand ? <span>{product.brand}</span> : null}
            <span>{product.categoryLabel}</span>
          </div>
          <h1 className="shop-detail-title" dir="auto">
            <bdi ref={nameRef} data-shop-flight-target="name" dir="auto">{product.name}</bdi>
          </h1>

          <div className="shop-detail-price-row">
            <strong>{formatShopPrice(product.price, lang)}</strong>
            {product.compareAtPrice > product.price
              ? <del>{formatShopPrice(product.compareAtPrice, lang)}</del>
              : <del className="shop-detail-price-placeholder" aria-hidden="true">&nbsp;</del>}
          </div>

          <div className={'shop-detail-availability' + (product.inStock ? ' is-available' : ' is-unavailable')}>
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
                  disabled={isInCart || quantity <= 1} aria-label={copy.decrease}>
                  <Minus size={15} aria-hidden="true" />
                </button>
                <output aria-live="polite">{isInCart ? cartQuantity : quantity}</output>
                <button type="button" onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                  disabled={isInCart || quantity >= maxQuantity || !product.inStock} aria-label={copy.increase}>
                  <Plus size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
            <ShopBagToggle
              className="shop-detail-add"
              variant="detail"
              active={isInCart}
              disabled={!canToggle}
              label={product.name + ' — ' + (isInCart ? copy.remove : product.inStock ? copy.add : copy.unavailable)}
              text={isInCart ? copy.remove : copy.add}
              onClick={(event) => onAdd(product, quantity, event.currentTarget)}
            />
          </div>

          <div className="shop-detail-delivery">
            <Truck size={18} aria-hidden="true" />
            <p>{copy.deliveryNote}</p>
          </div>
        </div>
      </div>

    </section>
  );
}

export default memo(ShopProductDetails);
