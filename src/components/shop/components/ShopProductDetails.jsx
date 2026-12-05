import { memo, useId, useState } from 'react';
import {
  ArrowLeft, ArrowRight, ChevronDown, ImageOff, ShieldCheck, ShoppingBag, Truck, Zap,
} from 'lucide-react';
import { formatShopPrice } from '../shopUtils';
import ShopPrimaryButton from './ShopPrimaryButton';
import ShopBagToggle from './ShopBagToggle';
import ShopImageViewer from './ShopImageViewer';

const formatTipStepNumber = (value, lang = 'ar') => {
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ';
  return new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }).format(value);
};

function ShopDetailAccordion({ title, children, dir }) {
  const [isOpen, setIsOpen] = useState(false);
  const reactId = useId();
  const triggerId = `shop-detail-accordion-trigger-${reactId}`;
  const panelId = `shop-detail-accordion-panel-${reactId}`;

  return (
    <div className={`shop-detail-accordion${isOpen ? ' is-open' : ''}`}>
      <button
        id={triggerId}
        type="button"
        className="shop-detail-accordion-trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((value) => !value)}
      >
        <span className="shop-detail-accordion-label">{title}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div
        id={panelId}
        className="shop-detail-accordion-panel"
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!isOpen}
      >
        <div className="shop-detail-accordion-inner" dir={dir}>
          {children}
        </div>
      </div>
    </div>
  );
}

function ShopProductTips({ steps, lang, copy }) {
  return (
    <ol className="shop-detail-tips-list">
      {steps.map((step, index) => (
        <li className="shop-detail-tip-step" key={index}>
          <span className="shop-detail-tip-number" aria-hidden="true">
            {formatTipStepNumber(index + 1, lang)}.
          </span>
          <div className="shop-detail-tip-content">
            {step.title ? <strong dir="auto">{step.title}</strong> : null}
            {step.description ? <p dir="auto">{step.description}</p> : null}
            {step.applyTime ? (
              <p className="shop-detail-tip-time" dir="auto">
                <span>{copy.applicationTime}: </span>
                <strong>{step.applyTime}</strong>
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function ShopProductDetails({
  product, state, lang, copy, dir, cartQuantity = 0,
  onBack, onAddToCart, onBuyNow, onRetry, onCheckSuitability,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const isRtl = dir === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const isInCart = cartQuantity > 0;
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
        <ShopPrimaryButton type="button" onClick={onBack}>{copy.backToShop}</ShopPrimaryButton>
      </section>
    );
  }

  return (
    <section className="shop-product-details">
      <div className="shop-detail-toolbar">
        <button type="button" className="shop-detail-back" onClick={onBack}>
          <BackIcon size={17} aria-hidden="true" /><span>{copy.backToShop}</span>
        </button>
      </div>

      <div className="shop-detail-layout">
        <div className="shop-detail-gallery">
          <div className="shop-detail-image shop-product-media-shell--satin">
            {product.imageUrl && !imageFailed
              ? <ShopImageViewer src={product.imageUrl} alt={product.name}
                  buttonClassName="shop-detail-image-trigger" loading="eager"
                  fetchPriority="high" onError={() => setImageFailed(true)} />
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
            <bdi dir="auto">{product.name}</bdi>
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

          {product.inciList ? (
            <ShopDetailAccordion
              key={`inci-${product.id || product.sku || product.name}`}
              title={copy.inciList}
              dir="ltr"
            >
              {product.inciList}
            </ShopDetailAccordion>
          ) : null}

          {Array.isArray(product.tips) && product.tips.length ? (
            <ShopDetailAccordion
              key={`tips-${product.id || product.sku || product.name}`}
              title={copy.tips}
              dir={dir}
            >
              <ShopProductTips steps={product.tips} lang={lang} copy={copy} />
            </ShopDetailAccordion>
          ) : null}

          {product.sku ? (
            <div className="shop-detail-code"><span>{copy.productCode}</span><strong dir="ltr">{product.sku}</strong></div>
          ) : null}

          <div className="shop-detail-actions">
            <ShopBagToggle
              className="shop-detail-action shop-detail-action--bag"
              active={isInCart}
              bare
              monochrome
              solid
              disabled={!product.inStock}
              label={product.name + ' — ' + (product.inStock ? (isInCart ? copy.remove : copy.add) : copy.unavailable)}
              text={
                <span className="shop-detail-action-label" aria-hidden="true">
                  {product.inStock ? (
                    <span className="shop-detail-action-label-track">
                      <span>{copy.add}</span>
                      <span>{copy.remove}</span>
                    </span>
                  ) : copy.unavailable}
                </span>
              }
              onClick={(event) => onAddToCart(product, 1, event.currentTarget)}
            />
            <ShopPrimaryButton
              type="button"
              className="shop-detail-action"
              disabled={!product.inStock}
              onClick={() => onBuyNow(product)}
            >
              <Zap size={17} strokeWidth={2} aria-hidden="true" />
              <span>{copy.buyNow}</span>
            </ShopPrimaryButton>
          </div>

          <button
            type="button"
            className="shop-detail-suitability"
            onClick={(event) => onCheckSuitability?.(product, event.currentTarget)}
          >
            <ShieldCheck size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{lang === 'ar' ? 'هل يناسب بشرتك؟' : lang === 'fr' ? 'Ce produit vous convient-il ?' : 'Is it suitable for you?'}</span>
          </button>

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
