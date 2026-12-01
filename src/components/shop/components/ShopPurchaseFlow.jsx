import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ShopDrawer from './ShopDrawer';
import ShopPrimaryButton from './ShopPrimaryButton';
export { ShopDrawer };
import {
  AlertCircle, ArrowLeft, ArrowRight, Check, LoaderCircle, MapPin, Minus, PackageCheck, Plus,
  ShoppingBag, Trash2, Truck
} from 'lucide-react';
import { formatShopPrice, validateShopCheckout } from '../shopUtils';
import {
  getPackersDeliveryDuration, getPackersDeliveryRate, getPackersUnavailableLabel,
} from '../data/packersDeliveryRates';
import AlgeriaLocationFields from './AlgeriaLocationFields';
import ShopTextField from './ShopTextField';
import ShopCasinoPrice from './ShopCasinoPrice';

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

const ShopCartItem = memo(function ShopCartItem({
  product, quantity, index, lang, copy, isRemoving, onQuantityChange, onRemove,
}) {
  return (
    <article
      className={'shop-cart-item' + (isRemoving ? ' is-removing' : '')}
      data-cart-item-id={String(product.id)}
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
          <strong className="shop-cart-item-line-total"><ShopCasinoPrice amount={product.price * quantity} lang={lang} /></strong>
        </div>
        <div className="shop-cart-item-actions">
          <div className="shop-quantity-control" aria-label={product.name}>
            <button type="button"
              onClick={() => (quantity <= 1 ? onRemove(product.id) : onQuantityChange(product, quantity - 1))}
              aria-label={copy.decrease}>
              <Minus size={14} aria-hidden="true" />
            </button>
            <ShopQuantityReel value={quantity} />
            <button type="button" onClick={() => onQuantityChange(product, quantity + 1)}
              disabled={product.stock !== null && quantity >= product.stock} aria-label={copy.increase}>
              <Plus size={14} aria-hidden="true" />
            </button>
          </div>
          <button type="button" className="shop-remove-button"
            onClick={() => onRemove(product.id)} aria-label={copy.remove + ': ' + product.name}>
            <Trash2 size={14} aria-hidden="true" /><span>{copy.remove}</span>
          </button>
          <span className="shop-cart-item-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        </div>
      </div>
    </article>
  );
});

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

  const removeProduct = useCallback((productId) => {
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
  }, [dir, onRemove]);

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
        <ShopCartItem
          key={product.id}
          product={product}
          quantity={quantity}
          index={index}
          lang={lang}
          copy={copy}
          isRemoving={removingId === String(product.id)}
          onQuantityChange={onQuantityChange}
          onRemove={removeProduct}
        />
      ))}
    </div>
  );
}

const INITIAL_VALUES = {
  fullName: '', phone: '', wilaya: '', commune: '', address: '', deliveryMethod: 'home', notes: '',
};

function areErrorMapsEqual(left, right) {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  return leftKeys.length === rightKeys.length
    && leftKeys.every((key) => left[key] === right[key]);
}

const ShopCheckoutSummary = memo(function ShopCheckoutSummary({
  cart, itemCount, subtotal, lang, copy, dir, wilaya, deliveryMethod,
}) {
  const rate = getPackersDeliveryRate(wilaya);
  const fee = rate?.[deliveryMethod];
  const hasFee = typeof fee === 'number';
  const unavailable = Boolean(rate) && fee === null;
  const duration = rate && !unavailable ? getPackersDeliveryDuration(rate, lang) : '';
  const deliveryPrice = hasFee
    ? formatShopPrice(fee, lang)
    : unavailable
      ? getPackersUnavailableLabel(lang)
      : '—';

  return (
    <section className="shop-checkout-summary" aria-label={copy.cart}>
      <div className="shop-checkout-summary-items">
        {cart.map(({ product, quantity }) => (
          <div className="shop-checkout-summary-item" key={product.id}>
            <div className="shop-checkout-summary-product-copy" dir="ltr">
              {product.brand ? <span className="shop-checkout-summary-brand">{product.brand}</span> : null}
              <strong className="shop-checkout-summary-product-name" dir="auto">
                <bdi>{product.name}</bdi>
              </strong>
              <span className="shop-checkout-summary-product-meta">
                <bdi>{quantity}</bdi>
                <span aria-hidden="true"> × </span>
                <bdi>{formatShopPrice(product.price, lang)}</bdi>
              </span>
            </div>
            <div className="shop-checkout-summary-image" aria-hidden="true">
              {product.imageUrl
                ? <img src={product.imageUrl} alt="" loading="lazy" decoding="async" />
                : <ShoppingBag size={25} strokeWidth={1.4} />}
            </div>
          </div>
        ))}
      </div>
      <div className="shop-checkout-summary-details">
        <div className="shop-checkout-summary-total">
          <span>{itemCount + ' ' + copy.items}</span>
          <strong>{formatShopPrice(subtotal, lang)}</strong>
        </div>
        <div className="shop-checkout-summary-delivery" aria-live="polite">
          <div className="shop-checkout-summary-delivery-copy">
            <span>{copy.deliveryFee}</span>
            <small>{duration || (unavailable ? copy.deliveryUnavailable : copy.selectWilayaFirst)}</small>
          </div>
          <strong>{deliveryPrice}</strong>
        </div>
        <p>{copy.deliveryNote}</p>
      </div>
    </section>
  );
});

const ShopDeliveryOptions = memo(function ShopDeliveryOptions({
  value, onChange, copy, wilaya, lang, error,
}) {
  const rate = getPackersDeliveryRate(wilaya);

  const renderOption = (method, label, Icon) => {
    const unavailable = Boolean(rate) && rate[method] === null;
    return (
      <label
        className={[
          'shop-delivery-choice',
          value === method ? 'is-selected' : '',
          unavailable ? 'is-unavailable' : '',
        ].filter(Boolean).join(' ')}
        key={method}
      >
        <input
          type="radio"
          name="deliveryMethod"
          value={method}
          checked={value === method}
          disabled={unavailable}
          onChange={onChange}
        />
        <span className="shop-delivery-choice-content">
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
          <span>{label}</span>
        </span>
      </label>
    );
  };

  return (
    <fieldset className="shop-delivery-options" data-field="deliveryMethod"
      aria-describedby={error ? 'shop-delivery-method-error' : undefined}>
      <legend>{copy.deliveryMethod}</legend>
      <div className="shop-delivery-selector" data-selected={value}>
        <span className="shop-delivery-selector-indicator" aria-hidden="true" />
        {renderOption('home', copy.homeDeliveryShort, Truck)}
        {renderOption('office', copy.officePickupShort, MapPin)}
      </div>
      {error ? (
        <span id="shop-delivery-method-error" className="shop-field-error" role="alert">
          {error}
        </span>
      ) : null}
    </fieldset>
  );
});

const ShopCheckoutContent = memo(function ShopCheckoutContent({
  onSubmit, error, cart, subtotal, lang, copy, formId, dir, checkoutValuesRef,
  onValidationStatusChange, onValidationAttempt,
}) {
  const [values, setValues] = useState(() => ({ ...checkoutValuesRef.current }));
  const valuesRef = useRef(values);
  const [validationErrors, setValidationErrors] = useState({});
  const validationErrorsRef = useRef({});
  const formRef = useRef(null);

  const commitValidationErrors = useCallback((nextErrors) => {
    const previousErrors = validationErrorsRef.current;
    if (areErrorMapsEqual(previousErrors, nextErrors)) return;

    const hadErrors = Object.keys(previousErrors).length > 0;
    const hasErrors = Object.keys(nextErrors).length > 0;
    validationErrorsRef.current = nextErrors;
    setValidationErrors(nextErrors);

    if (hadErrors !== hasErrors) onValidationStatusChange(hasErrors);
  }, [onValidationStatusChange]);

  const updateField = useCallback((field, value) => {
    const previousValues = valuesRef.current;
    if (previousValues[field] === value) return;

    const nextValues = { ...previousValues, [field]: value };
    if (field === 'wilaya') {
      const nextRate = getPackersDeliveryRate(value);
      if (nextRate && nextRate[nextValues.deliveryMethod] === null) {
        nextValues.deliveryMethod = nextRate.home !== null ? 'home'
          : nextRate.office !== null ? 'office'
            : nextValues.deliveryMethod;
      }
    }

    valuesRef.current = nextValues;
    checkoutValuesRef.current = nextValues;
    setValues(nextValues);

    const previousErrors = validationErrorsRef.current;
    if (!Object.prototype.hasOwnProperty.call(previousErrors, field)
      && !(field === 'wilaya' && (
        Object.prototype.hasOwnProperty.call(previousErrors, 'commune')
        || Object.prototype.hasOwnProperty.call(previousErrors, 'deliveryMethod')
      ))
      && !(field === 'deliveryMethod' && Object.prototype.hasOwnProperty.call(previousErrors, 'address'))) {
      return;
    }

    const nextErrors = { ...previousErrors };
    delete nextErrors[field];
    if (field === 'wilaya') {
      delete nextErrors.commune;
      delete nextErrors.deliveryMethod;
    }
    if (field === 'deliveryMethod') delete nextErrors.address;
    commitValidationErrors(nextErrors);
  }, [checkoutValuesRef, commitValidationErrors]);

  const handleSubmit = useCallback((event) => {
    event.preventDefault();
    const currentValues = valuesRef.current;
    const nextErrors = validateShopCheckout(currentValues, copy);
    const selectedRate = getPackersDeliveryRate(currentValues.wilaya);
    if (selectedRate && selectedRate[currentValues.deliveryMethod] === null) {
      nextErrors.deliveryMethod = copy.deliveryUnavailable;
    }
    commitValidationErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      onValidationAttempt();
      const firstInvalidField = Object.keys(nextErrors)[0];
      window.requestAnimationFrame(() => {
        const field = formRef.current?.querySelector(`[data-field="${firstInvalidField}"]`);
        field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    const selectedDeliveryFee = selectedRate?.[currentValues.deliveryMethod];
    onSubmit({
      ...currentValues,
      deliveryFeeDzd: typeof selectedDeliveryFee === 'number' ? selectedDeliveryFee : null,
    });
  }, [commitValidationErrors, copy, onSubmit, onValidationAttempt]);

  const onFullNameChange = useCallback((event) => updateField('fullName', event.target.value), [updateField]);
  const onPhoneChange = useCallback((event) => updateField('phone', event.target.value), [updateField]);
  const onAddressChange = useCallback((event) => updateField('address', event.target.value), [updateField]);
  const onNotesChange = useCallback((event) => updateField('notes', event.target.value), [updateField]);
  const onDeliveryMethodChange = useCallback((event) => updateField('deliveryMethod', event.target.value), [updateField]);

  return (
    <form ref={formRef} id={formId} className="shop-checkout-form" onSubmit={handleSubmit} noValidate>
      <div className="shop-form-grid shop-checkout-contact">
        <ShopTextField fieldKey="fullName" label={copy.fullName} name="name" autoComplete="name"
          value={values.fullName} onChange={onFullNameChange}
          maxLength={120} required error={validationErrors.fullName} />
        <ShopTextField fieldKey="phone" label={copy.phone} type="tel" name="tel" inputMode="tel" autoComplete="tel"
          placeholder="05 / 06 / 07" value={values.phone}
          onChange={onPhoneChange}
          maxLength={24} required error={validationErrors.phone} />
      </div>
      <AlgeriaLocationFields
        values={values}
        errors={validationErrors}
        onChange={updateField}
        lang={lang}
        copy={copy}
        dir={dir}
      />
      <ShopDeliveryOptions
        value={values.deliveryMethod}
        onChange={onDeliveryMethodChange}
        copy={copy}
        wilaya={values.wilaya}
        lang={lang}
        error={validationErrors.deliveryMethod}
      />
      <ShopTextField fieldKey="address" label={values.deliveryMethod === 'home' ? copy.address : copy.addressOptional}
        as="textarea" name="street-address" autoComplete="street-address" rows={2}
        value={values.address} onChange={onAddressChange}
        maxLength={500} required={values.deliveryMethod === 'home'} error={validationErrors.address} />
      <ShopTextField label={copy.notes} as="textarea" name="notes" rows={2}
        value={values.notes} onChange={onNotesChange}
        placeholder={copy.notesPlaceholder} maxLength={500} />
      {error ? <p className="shop-submit-error" role="alert" aria-live="polite">{error}</p> : null}
      <ShopCheckoutSummary
        cart={cart}
        itemCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        subtotal={subtotal}
        lang={lang}
        copy={copy}
        dir={dir}
        wilaya={values.wilaya}
        deliveryMethod={values.deliveryMethod}
      />
      <span className="shop-checkout-end-spacer" aria-hidden="true" />
    </form>
  );
});

const ShopCheckoutFooter = memo(function ShopCheckoutFooter({
  formId, isSubmitting, hasCheckoutErrors, validationShakeKey, hasItems, copy, onBackToCart, dir,
}) {
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const buttonState = isSubmitting ? 'sending' : hasCheckoutErrors ? 'invalid' : 'ready';
  return (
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
        disabled={isSubmitting || !hasItems}
      >
        <span key={buttonState} className="shop-submit-button-content">
          {isSubmitting ? <LoaderCircle size={17} className="shop-spinner" aria-hidden="true" /> : null}
          {!isSubmitting && hasCheckoutErrors ? <AlertCircle size={17} aria-hidden="true" /> : null}
          <span>{isSubmitting ? copy.sending : hasCheckoutErrors ? copy.reviewFields : copy.placeOrder}</span>
        </span>
      </ShopPrimaryButton>
      <button type="button" className="shop-button shop-button--quiet" onClick={onBackToCart} disabled={isSubmitting}>
        <BackIcon size={16} aria-hidden="true" /><span>{copy.backToCart}</span>
      </button>
    </div>
  );
});

const ShopCartFooter = memo(function ShopCartFooter({ itemCount, subtotal, lang, copy, onCheckout }) {
  return (
    <div className="shop-drawer-footer shop-cart-footer">
      <div className="shop-cart-footer-total">
        <div className="shop-cart-footer-total-copy">
          <span>{copy.subtotal}</span>
          <small><ShopQuantityReel value={itemCount} />{' '}{copy.items}</small>
        </div>
        <strong><ShopCasinoPrice amount={subtotal} lang={lang} /></strong>
      </div>
      <p>{copy.deliveryNote}</p>
      <ShopPrimaryButton type="button" className="shop-primary-button--wide" onClick={onCheckout}>{copy.checkout}</ShopPrimaryButton>
    </div>
  );
});

const ShopSuccessContent = memo(function ShopSuccessContent({ onClose, order, copy }) {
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
});

export const ShopPurchaseDrawer = memo(function ShopPurchaseDrawer({
  view, open, onClose, onBackToCart, onSubmit, isSubmitting, error, cart, subtotal, lang, copy, dir,
  onQuantityChange, onRemove, onCheckout, order, checkoutSessionId,
}) {
  const [checkoutStatus, setCheckoutStatus] = useState({
    sessionId: null,
    hasErrors: false,
    shakeKey: 0,
  });
  const checkoutValuesRef = useRef({ ...INITIAL_VALUES });
  const isOpen = typeof open === 'boolean' ? open : view !== 'closed';
  const hasItems = cart.length > 0;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const formId = 'wathiq-shop-checkout-form';
  const isCurrentSession = checkoutStatus.sessionId === checkoutSessionId;
  const hasCheckoutErrors = isCurrentSession && checkoutStatus.hasErrors;
  const validationShakeKey = isCurrentSession ? checkoutStatus.shakeKey : 0;
  const title = view === 'checkout'
    ? copy.checkoutTitle
    : view === 'success'
      ? copy.successTitle
      : copy.cart;

  const handleValidationStatusChange = useCallback((sessionId, hasErrors) => {
    setCheckoutStatus((current) => {
      const currentHasErrors = current.sessionId === sessionId && current.hasErrors;
      if (current.sessionId === sessionId && currentHasErrors === hasErrors) return current;
      return {
        sessionId,
        hasErrors,
        shakeKey: current.sessionId === sessionId ? current.shakeKey : 0,
      };
    });
  }, []);

  const handleValidationAttempt = useCallback((sessionId) => {
    setCheckoutStatus((current) => ({
      sessionId,
      hasErrors: true,
      shakeKey: (current.sessionId === sessionId ? current.shakeKey : 0) + 1,
    }));
  }, []);

  const reportValidationStatus = useCallback(
    (hasErrors) => handleValidationStatusChange(checkoutSessionId, hasErrors),
    [checkoutSessionId, handleValidationStatusChange]
  );
  const reportValidationAttempt = useCallback(
    () => handleValidationAttempt(checkoutSessionId),
    [checkoutSessionId, handleValidationAttempt]
  );

  let footer = null;
  if (view === 'cart' && hasItems) {
    footer = (
      <ShopCartFooter itemCount={itemCount} subtotal={subtotal} lang={lang}
        copy={copy} onCheckout={onCheckout} />
    );
  } else if (view === 'checkout') {
    footer = (
      <ShopCheckoutFooter formId={formId} isSubmitting={isSubmitting}
        hasCheckoutErrors={hasCheckoutErrors} validationShakeKey={validationShakeKey}
        hasItems={hasItems} copy={copy} onBackToCart={onBackToCart} dir={dir} />
    );
  }

  return (
    <ShopDrawer open={isOpen} prewarm={hasItems} onClose={onClose} title={title}
      dir={dir} closeLabel={copy.close} contentKey={view} footer={footer} compactHeader>
      {view === 'cart' && (
        <ShopCartContent onClose={onClose} cart={cart} lang={lang} copy={copy}
          onQuantityChange={onQuantityChange} onRemove={onRemove} dir={dir} />
      )}
      {view === 'checkout' && (
        <ShopCheckoutContent formId={formId} onSubmit={onSubmit} error={error}
          cart={cart} subtotal={subtotal} lang={lang} copy={copy} dir={dir}
          checkoutValuesRef={checkoutValuesRef}
          onValidationStatusChange={reportValidationStatus}
          onValidationAttempt={reportValidationAttempt} />
      )}
      {view === 'success' && <ShopSuccessContent onClose={onClose} order={order} copy={copy} />}
    </ShopDrawer>
  );
});
