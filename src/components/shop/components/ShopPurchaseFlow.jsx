import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ShopDrawer from './ShopDrawer';
import ShopPrimaryButton from './ShopPrimaryButton';
export { ShopDrawer };
import {
  AlertCircle, ArrowLeft, ArrowRight, Check, LoaderCircle, MapPin, Minus, PackageCheck, Plus,
  ShoppingBag, Trash2, Truck
} from 'lucide-react';
import { formatShopPrice, validateShopCheckout } from '../shopUtils';
import AlgeriaLocationFields from './AlgeriaLocationFields';
import ShopTextField from './ShopTextField';

function ShopQuantityReel({ value }) {
  const digits = String(value).split('');
  return (
    <span className="shop-quantity-value" aria-label={String(value)} aria-live="polite">
      <span className="shop-quantity-value-reels" aria-hidden="true">
        {digits.map((digit, index) => (
          <span className="shop-quantity-digit-window" key={digits.length - index - 1}>
            <span
              className="shop-quantity-digit-reel"
              style={{ transform: `translate3d(0, -${Number(digit) * 1.05}em, 0)` }}
            >
              {Array.from({ length: 10 }, (_, number) => (
                <span key={number}>{number}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

function ShopCartContent({ onClose, cart, lang, copy, onQuantityChange, onRemove, dir }) {
  const listRef = useRef(null);
  const removalInFlightRef = useRef(null);
  const liftAnimationsRef = useRef([]);
  const [removingId, setRemovingId] = useState(null);

  useLayoutEffect(() => {
    const removingIdValue = removalInFlightRef.current;
    if (removingIdValue === null || cart.some((item) => String(item.product.id) === removingIdValue)) return;

    // The list has reflowed without the removed item. Cancelling the filled
    // lift animations now preserves each sibling's final position without a snap.
    liftAnimationsRef.current.forEach((animation) => animation.cancel());
    liftAnimationsRef.current = [];
    removalInFlightRef.current = null;
    setRemovingId(null);
  }, [cart]);

  useEffect(() => () => {
    liftAnimationsRef.current.forEach((animation) => animation.cancel());
  }, []);

  const removeProduct = (productId) => {
    if (removalInFlightRef.current !== null) return;

    const items = Array.from(listRef.current?.querySelectorAll('.shop-cart-item') || []);
    const item = items.find((node) => node.dataset.cartItemId === String(productId));
    const reducedMotion = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!item || reducedMotion || typeof item.animate !== 'function') {
      onRemove(productId);
      return;
    }

    const itemHeight = item.getBoundingClientRect().height;
    if (!itemHeight) {
      onRemove(productId);
      return;
    }

    const itemIndex = items.indexOf(item);
    const sweepDirection = dir === 'rtl' ? -1 : 1;
    const duration = 360;
    removalInFlightRef.current = String(productId);
    setRemovingId(String(productId));

    // Move following rows into the outgoing row's footprint using transforms
    // only. Their transforms are cleared after React commits the removal.
    liftAnimationsRef.current = items.slice(itemIndex + 1).map((followingItem) => (
      followingItem.animate(
        [
          { transform: 'translate3d(0, 0, 0)' },
          { transform: `translate3d(0, -${itemHeight}px, 0)` },
        ],
        { duration, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'forwards' }
      )
    ));

    const exitAnimation = item.animate(
      [
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' },
        { opacity: .48, offset: .58, transform: `translate3d(${sweepDirection * 20}%, -2px, 0) scale(.985)`, filter: 'blur(.4px)' },
        { opacity: 0, transform: `translate3d(${sweepDirection * 42}%, -4px, 0) scale(.96)`, filter: 'blur(1.2px)' },
      ],
      { duration, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' }
    );
    exitAnimation.onfinish = () => onRemove(productId);
  };

  if (cart.length === 0) {
    return (
      <div className="shop-drawer-empty">
        <div className="shop-drawer-empty-art"><ShoppingBag size={34} strokeWidth={1.35} aria-hidden="true" /></div>
        <h3>{copy.cartEmpty}</h3>
        <p>{copy.cartEmptyDescription}</p>
        <button type="button" className="shop-button shop-button--quiet" onClick={onClose}>{copy.continueShopping}</button>
      </div>
    );
  }

  return (
    <div ref={listRef} className="shop-cart-list" aria-label={copy.cart}>
      {cart.map(({ product, quantity }, index) => (
        <article
          className={'shop-cart-item' + (removingId === String(product.id) ? ' is-removing' : '')}
          data-cart-item-id={String(product.id)}
          key={product.id}
        >
          <div className="shop-cart-image">
            {product.imageUrl
              ? <img src={product.imageUrl} alt="" loading="lazy" decoding="async" />
              : <ShoppingBag size={24} strokeWidth={1.3} aria-hidden="true" />}
          </div>

          <div className="shop-cart-item-main">
            <div className="shop-cart-item-heading">
              <div className="shop-cart-item-identity">
                <p className="shop-cart-item-brand">{product.brand || product.categoryLabel}</p>
                <h3 dir="auto"><bdi>{product.name}</bdi></h3>
                <span className="shop-cart-item-unit-price">{formatShopPrice(product.price, lang)}</span>
              </div>
              <strong className="shop-cart-item-line-total">{formatShopPrice(product.price * quantity, lang)}</strong>
            </div>

            <div className="shop-cart-item-actions">
              <div className="shop-quantity-control" aria-label={product.name}>
                <button type="button" onClick={() => (quantity <= 1 ? removeProduct(product.id) : onQuantityChange(product, quantity - 1))} aria-label={copy.decrease}>
                  <Minus size={14} aria-hidden="true" />
                </button>
                <ShopQuantityReel value={quantity} />
                <button type="button" onClick={() => onQuantityChange(product, quantity + 1)}
                  disabled={product.stock !== null && quantity >= product.stock} aria-label={copy.increase}>
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
              <button type="button" className="shop-remove-button"
                onClick={() => removeProduct(product.id)} aria-label={copy.remove + ': ' + product.name}>
                <Trash2 size={14} aria-hidden="true" /><span>{copy.remove}</span>
              </button>
              <span className="shop-cart-item-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

const INITIAL_VALUES = {
  fullName: '', phone: '', wilaya: '', commune: '', address: '', deliveryMethod: 'home', notes: '',
};

function ShopCheckoutContent({
  onSubmit, error, cart, subtotal, lang, copy, formId, dir,
  validationErrors, onValidationResult, onFieldChange,
}) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const formRef = useRef(null);
  const errors = validationErrors || {};

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    onFieldChange(field);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateShopCheckout(values, copy);
    const invalidFields = Object.keys(nextErrors);
    onValidationResult(nextErrors);

    if (invalidFields.length) {
      const firstInvalidField = invalidFields[0];
      window.requestAnimationFrame(() => {
        const field = formRef.current?.querySelector(`[data-field="${firstInvalidField}"]`);
        const control = field?.querySelector('.shop-dropdown-trigger, input:not([type="hidden"]), textarea');
        field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        control?.focus({ preventScroll: true });
      });
      return;
    }

    onSubmit(values);
  };

  return (
    <form ref={formRef} id={formId} className="shop-checkout-form" onSubmit={handleSubmit} noValidate>
      {Object.keys(errors).length > 0 ? (
        <div className="shop-validation-summary" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{copy.validationSummary}</span>
        </div>
      ) : null}
      <div className="shop-checkout-summary">
        <div>
          <span>{cart.reduce((sum, item) => sum + item.quantity, 0) + ' ' + copy.items}</span>
          <strong>{formatShopPrice(subtotal, lang)}</strong>
        </div>
        <p>{copy.deliveryNote}</p>
      </div>
      <div className="shop-form-grid shop-checkout-contact">
        <ShopTextField fieldKey="fullName" label={copy.fullName} name="name" autoComplete="name"
          value={values.fullName} onChange={(event) => updateField('fullName', event.target.value)}
          maxLength={120} required error={errors.fullName} />
        <ShopTextField fieldKey="phone" label={copy.phone} type="tel" name="tel" inputMode="tel" autoComplete="tel"
          placeholder="05 / 06 / 07" value={values.phone}
          onChange={(event) => updateField('phone', event.target.value)}
          maxLength={24} required error={errors.phone} />
      </div>
      <AlgeriaLocationFields values={values} errors={errors} onChange={updateField} lang={lang} copy={copy} dir={dir} />
      <fieldset className="shop-delivery-options">
        <legend>{copy.deliveryMethod}</legend>
        <label className={'shop-delivery-option' + (values.deliveryMethod === 'home' ? ' is-selected' : '')}>
          <input type="radio" name="deliveryMethod" value="home" checked={values.deliveryMethod === 'home'}
            onChange={(event) => updateField('deliveryMethod', event.target.value)} />
          <Truck size={19} aria-hidden="true" /><span>{copy.homeDelivery}</span>
        </label>
        <label className={'shop-delivery-option' + (values.deliveryMethod === 'office' ? ' is-selected' : '')}>
          <input type="radio" name="deliveryMethod" value="office" checked={values.deliveryMethod === 'office'}
            onChange={(event) => updateField('deliveryMethod', event.target.value)} />
          <MapPin size={19} aria-hidden="true" /><span>{copy.officePickup}</span>
        </label>
      </fieldset>
      <ShopTextField fieldKey="address" label={values.deliveryMethod === 'home' ? copy.address : copy.addressOptional}
        as="textarea" name="street-address" autoComplete="street-address" rows={2}
        value={values.address} onChange={(event) => updateField('address', event.target.value)}
        maxLength={500} required={values.deliveryMethod === 'home'} error={errors.address} />
      <ShopTextField label={copy.notes} as="textarea" name="notes" rows={2}
        value={values.notes} onChange={(event) => updateField('notes', event.target.value)}
        placeholder={copy.notesPlaceholder} maxLength={500} />
      {error ? <p className="shop-submit-error" role="alert" aria-live="polite">{error}</p> : null}
      <span className="shop-checkout-end-spacer" aria-hidden="true" />
    </form>
  );
}

function ShopSuccessContent({ onClose, order, copy }) {
  return (
    <div className="shop-order-success">
      <div className="shop-success-mark"><Check size={28} strokeWidth={2} aria-hidden="true" /></div>
      <div className="shop-order-reference">
        <span>{copy.orderNumber}</span><strong>{order?.orderNumber || '—'}</strong>
      </div>
      <PackageCheck size={42} strokeWidth={1.2} aria-hidden="true" />
      <p>{copy.confirmationNote}</p>
      <ShopPrimaryButton type="button" className="shop-primary-button--wide" onClick={onClose}>{copy.close}</ShopPrimaryButton>
    </div>
  );
}

export function ShopPurchaseDrawer({
  view, onClose, onBackToCart, onSubmit, isSubmitting, error, cart, subtotal, lang, copy, dir,
  onQuantityChange, onRemove, onCheckout, order,
}) {
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const [validationShakeKey, setValidationShakeKey] = useState(0);
  const isOpen = view !== 'closed';

  useEffect(() => {
    if (view !== 'checkout') setCheckoutErrors({});
  }, [view]);

  const handleValidationResult = (nextErrors) => {
    setCheckoutErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setValidationShakeKey((current) => current + 1);
    }
  };

  const clearCheckoutError = (field) => {
    setCheckoutErrors((current) => {
      const next = { ...current };
      delete next[field];
      if (field === 'wilaya') delete next.commune;
      if (field === 'deliveryMethod') delete next.address;
      return next;
    });
  };

  const hasCheckoutErrors = Object.keys(checkoutErrors).length > 0;
  const submitButtonState = isSubmitting ? 'sending' : hasCheckoutErrors ? 'invalid' : 'ready';
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const formId = 'wathiq-shop-checkout-form';
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const config = view === 'checkout'
    ? { title: copy.checkoutTitle }
    : view === 'success'
      ? { title: copy.successTitle }
      : { title: copy.cart };

  const footer = view === 'cart' && cart.length > 0 ? (
    <div className="shop-drawer-footer shop-cart-footer">
      <div className="shop-cart-footer-total">
        <div className="shop-cart-footer-total-copy">
          <span>{copy.subtotal}</span>
          <small><ShopQuantityReel value={itemCount} />{' '}{copy.items}</small>
        </div>
        <strong>{formatShopPrice(subtotal, lang)}</strong>
      </div>
      <p>{copy.deliveryNote}</p>
      <ShopPrimaryButton type="button" className="shop-primary-button--wide" onClick={onCheckout}>{copy.checkout}</ShopPrimaryButton>
    </div>
  ) : view === 'checkout' ? (
    <div className="shop-drawer-footer shop-checkout-footer">
      <ShopPrimaryButton
        type="submit"
        form={formId}
        className={[
          'shop-primary-button--wide',
          hasCheckoutErrors ? 'is-invalid' : '',
          validationShakeKey > 0
            ? (validationShakeKey % 2 ? 'shop-checkout-submit-shake-a' : 'shop-checkout-submit-shake-b')
            : '',
        ].filter(Boolean).join(' ')}
        disabled={isSubmitting || cart.length === 0}
      >
        <span key={submitButtonState} className="shop-submit-button-content">
          {isSubmitting ? <LoaderCircle size={17} className="shop-spinner" aria-hidden="true" /> : null}
          {!isSubmitting && hasCheckoutErrors ? <AlertCircle size={17} aria-hidden="true" /> : null}
          <span>{isSubmitting ? copy.sending : hasCheckoutErrors ? copy.reviewFields : copy.placeOrder}</span>
        </span>
      </ShopPrimaryButton>
      <button type="button" className="shop-button shop-button--quiet" onClick={onBackToCart} disabled={isSubmitting}>
        <BackIcon size={16} aria-hidden="true" /><span>{copy.backToCart}</span>
      </button>
    </div>
  ) : null;

  return (
    <ShopDrawer open={isOpen} onClose={onClose} title={config.title}
      dir={dir} closeLabel={copy.close} contentKey={view} footer={footer} compactHeader>
      {view === 'cart' && <ShopCartContent onClose={onClose} cart={cart} lang={lang} copy={copy}
        onQuantityChange={onQuantityChange} onRemove={onRemove} dir={dir} />}
      {view === 'checkout' && <ShopCheckoutContent formId={formId} onSubmit={onSubmit} error={error}
        cart={cart} subtotal={subtotal} lang={lang} copy={copy} dir={dir}
        validationErrors={checkoutErrors} onValidationResult={handleValidationResult}
        onFieldChange={clearCheckoutError} />}
      {view === 'success' && <ShopSuccessContent onClose={onClose} order={order} copy={copy} />}
    </ShopDrawer>
  );
}
