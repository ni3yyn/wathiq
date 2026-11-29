import { useState } from 'react';
import ShopDrawer from './ShopDrawer';
export { default as ShopDrawer } from './ShopDrawer';
import {
  ArrowLeft, ArrowRight, Check, LoaderCircle, MapPin, Minus, PackageCheck,
  Plus, ShoppingBag, Trash2, Truck
} from 'lucide-react';
import { formatShopPrice, validateShopCheckout } from '../shopUtils';
import AlgeriaLocationFields from './AlgeriaLocationFields';

function ShopCartContent({ onClose, cart, subtotal, lang, copy, onQuantityChange, onRemove, onCheckout }) {
  if (cart.length === 0) {
    return (
      <div className="shop-drawer-empty">
        <ShoppingBag size={34} strokeWidth={1.3} aria-hidden="true" />
        <h3>{copy.cartEmpty}</h3>
        <p>{copy.cartEmptyDescription}</p>
        <button type="button" className="shop-button shop-button--quiet" onClick={onClose}>{copy.continueShopping}</button>
      </div>
    );
  }
  return (
    <>
      <div className="shop-cart-list">
        {cart.map(({ product, quantity }) => (
          <article className="shop-cart-item" key={product.id}>
            <div className="shop-cart-image">
              {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : <ShoppingBag size={20} aria-hidden="true" />}
            </div>
            <div className="shop-cart-item-main">
              <p className="shop-cart-item-brand">{product.brand || product.categoryLabel}</p>
              <h3>{product.name}</h3>
              <strong>{formatShopPrice(product.price * quantity, lang)}</strong>
              <div className="shop-cart-item-actions">
                <div className="shop-quantity-control" aria-label={product.name}>
                  <button type="button" onClick={() => onQuantityChange(product, quantity - 1)} aria-label={copy.decrease}>
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button type="button" onClick={() => onQuantityChange(product, quantity + 1)}
                    disabled={product.stock !== null && quantity >= product.stock} aria-label={copy.increase}>
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
                <button type="button" className="shop-remove-button" onClick={() => onRemove(product.id)}>
                  <Trash2 size={14} aria-hidden="true" /><span>{copy.remove}</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="shop-cart-summary">
        <div className="shop-cart-subtotal"><span>{copy.subtotal}</span><strong>{formatShopPrice(subtotal, lang)}</strong></div>
        <p>{copy.deliveryNote}</p>
        <button type="button" className="shop-button shop-button--primary shop-button--wide" onClick={onCheckout}>{copy.checkout}</button>
      </div>
    </>
  );
}

const INITIAL_VALUES = {
  fullName: '', phone: '', wilaya: '', commune: '', address: '', deliveryMethod: 'home', notes: '',
};

function ShopCheckoutContent({ onBack, onSubmit, isSubmitting, error, cart, subtotal, lang, copy, dir }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validateShopCheckout(values, copy);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit(values);
  };

  const inputClass = (field) => 'shop-form-input' + (errors[field] ? ' has-error' : '');
  return (
    <form className="shop-checkout-form" onSubmit={handleSubmit} noValidate>
      <div className="shop-checkout-summary">
        <div>
          <span>{cart.reduce((sum, item) => sum + item.quantity, 0) + ' ' + copy.items}</span>
          <strong>{formatShopPrice(subtotal, lang)}</strong>
        </div>
        <p>{copy.deliveryNote}</p>
      </div>
      <label className="shop-form-field">
        <span>{copy.fullName}</span>
        <input className={inputClass('fullName')} name="name" autoComplete="name" value={values.fullName}
          onChange={(event) => updateField('fullName', event.target.value)} maxLength={120} required aria-invalid={!!errors.fullName} />
        {errors.fullName && <small className="shop-field-error">{errors.fullName}</small>}
      </label>
      <label className="shop-form-field">
        <span>{copy.phone}</span>
        <input className={inputClass('phone')} type="tel" name="tel" inputMode="tel" autoComplete="tel"
          placeholder="05 / 06 / 07" value={values.phone} onChange={(event) => updateField('phone', event.target.value)}
          maxLength={24} required aria-invalid={!!errors.phone} />
        {errors.phone && <small className="shop-field-error">{errors.phone}</small>}
      </label>
      <AlgeriaLocationFields values={values} errors={errors} onChange={updateField} lang={lang} copy={copy} />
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
      <label className="shop-form-field">
        <span>{values.deliveryMethod === 'home' ? copy.address : copy.addressOptional}</span>
        <textarea className={inputClass('address')} name="street-address" autoComplete="street-address" rows={2}
          value={values.address} onChange={(event) => updateField('address', event.target.value)}
          maxLength={500} required={values.deliveryMethod === 'home'} aria-invalid={!!errors.address} />
        {errors.address && <small className="shop-field-error">{errors.address}</small>}
      </label>
      <label className="shop-form-field">
        <span>{copy.notes}</span>
        <textarea className="shop-form-input" name="notes" rows={2} value={values.notes}
          onChange={(event) => updateField('notes', event.target.value)} placeholder={copy.notesPlaceholder} maxLength={500} />
      </label>
      {error && <p className="shop-submit-error" role="alert">{error}</p>}
      <div className="shop-checkout-actions">
        <button type="button" className="shop-button shop-button--quiet" onClick={onBack} disabled={isSubmitting}>
          <BackIcon size={16} aria-hidden="true" />{copy.backToCart}
        </button>
        <button type="submit" className="shop-button shop-button--primary" disabled={isSubmitting || cart.length === 0}>
          {isSubmitting ? <LoaderCircle size={17} className="shop-spinner" aria-hidden="true" /> : null}
          {isSubmitting ? copy.sending : copy.placeOrder}
        </button>
      </div>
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
      <button type="button" className="shop-button shop-button--primary shop-button--wide" onClick={onClose}>{copy.close}</button>
    </div>
  );
}

export function ShopPurchaseDrawer({
  view, onClose, onBackToCart, onSubmit, isSubmitting, error, cart, subtotal, lang, copy, dir,
  onQuantityChange, onRemove, onCheckout, order,
}) {
  const isOpen = view !== 'closed';
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const config = view === 'checkout'
    ? { title: copy.checkoutTitle, eyebrow: copy.cart, description: copy.checkoutDescription }
    : view === 'success'
      ? { title: copy.successTitle, eyebrow: copy.orderNumber, description: copy.successDescription }
      : { title: copy.cart, eyebrow: itemCount + ' ' + copy.items, description: copy.deliveryNote };

  return (
    <ShopDrawer open={isOpen} onClose={onClose} title={config.title} eyebrow={config.eyebrow}
      description={config.description} dir={dir} closeLabel={copy.close} contentKey={view}>
      {view === 'cart' && (
        <ShopCartContent onClose={onClose} cart={cart} subtotal={subtotal} lang={lang} copy={copy}
          onQuantityChange={onQuantityChange} onRemove={onRemove} onCheckout={onCheckout} />
      )}
      {view === 'checkout' && (
        <ShopCheckoutContent onBack={onBackToCart} onSubmit={onSubmit} isSubmitting={isSubmitting}
          error={error} cart={cart} subtotal={subtotal} lang={lang} copy={copy} dir={dir} />
      )}
      {view === 'success' && <ShopSuccessContent onClose={onClose} order={order} copy={copy} />}
    </ShopDrawer>
  );
}
