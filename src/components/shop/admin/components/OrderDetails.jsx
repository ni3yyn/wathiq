import React, { useState } from 'react';
import { CheckCircle2, MapPin, Package, Phone, Truck } from 'lucide-react';
import {
  formatAdminDate, formatAdminMoney, getOrderStatus, ORDER_STATUSES,
} from '../shopAdminUtils';

export default function OrderDetails({ order, lang, copy, onSave, onClose }) {
  const [status, setStatus] = useState(getOrderStatus(order));
  const [deliveryFeeDzd, setDeliveryFeeDzd] = useState(
    order.deliveryFeeDzd === null || order.deliveryFeeDzd === undefined ? '' : String(order.deliveryFeeDzd)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const customer = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];

  const handleSave = async () => {
    if (deliveryFeeDzd !== '' && (!Number.isFinite(Number(deliveryFeeDzd)) || Number(deliveryFeeDzd) < 0)) {
      setError(copy.priceRequired);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        orderId: order.id,
        status,
        deliveryFeeDzd,
        subtotalDzd: order.subtotalDzd,
      });
    } catch (saveError) {
      setError(copy.orderSaveError);
    } finally {
      setSaving(false);
    }
  };

  const amount = Number(order.subtotalDzd) || 0;
  const fee = deliveryFeeDzd === '' ? null : Number(deliveryFeeDzd);
  const total = fee === null ? null : amount + fee;

  return (
    <div className="shop-admin-order-details">
      <div className="shop-admin-order-detail-summary">
        <div><span>{copy.orderNumber}</span><strong>{order.orderNumber || order.id}</strong></div>
        <div><span>{copy.date}</span><strong>{formatAdminDate(order.createdAt, lang)}</strong></div>
      </div>

      <section className="shop-admin-detail-section">
        <h3><Phone size={16} />{copy.customerDetails}</h3>
        <div className="shop-admin-customer-card">
          <strong>{customer.fullName || '—'}</strong>
          {customer.phone ? <a href={'tel:' + customer.phone} dir="ltr">{customer.phone}</a> : <span>—</span>}
          <div className="shop-admin-customer-meta">
            <span><MapPin size={14} />{[customer.commune, customer.wilaya].filter(Boolean).join('، ') || '—'}</span>
            <span><Truck size={14} />{customer.deliveryMethod === 'office' ? copy.office : copy.home}</span>
          </div>
          {customer.address ? <p>{customer.address}</p> : null}
          {customer.notes ? <p className="shop-admin-customer-note">{copy.notes}: {customer.notes}</p> : null}
        </div>
      </section>

      <section className="shop-admin-detail-section">
        <h3><Package size={16} />{copy.items}</h3>
        <div className="shop-admin-order-lines">
          {items.map((item, index) => (
            <div className="shop-admin-order-line" key={item.productId || index}>
              <span className="shop-admin-order-line-image">
                {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <Package size={17} />}
              </span>
              <span className="shop-admin-order-line-copy"><strong>{item.name || '—'}</strong><small>{item.quantity || 1} × {formatAdminMoney(item.unitPrice, lang)}</small></span>
              <strong>{formatAdminMoney(item.lineTotal ?? (Number(item.unitPrice) * Number(item.quantity || 1)), lang)}</strong>
            </div>
          ))}
          {!items.length ? <p className="shop-admin-muted">{copy.noProducts}</p> : null}
        </div>
      </section>

      <section className="shop-admin-detail-section shop-admin-order-financials">
        <div><span>{copy.subtotal}</span><strong>{formatAdminMoney(amount, lang)}</strong></div>
        <label><span>{copy.deliveryFee}</span><input type="number" min="0" step="1" value={deliveryFeeDzd}
          onChange={(event) => setDeliveryFeeDzd(event.target.value)} placeholder="—" /></label>
        <div className="is-total"><span>{copy.total}</span><strong>{total === null ? '—' : formatAdminMoney(total, lang)}</strong></div>
        {total === null ? <small>{copy.delivery} · {copy.notTracked}</small> : null}
      </section>

      <section className="shop-admin-detail-section">
        <label className="shop-admin-field">
          <span>{copy.status}</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {ORDER_STATUSES.map((item) => <option value={item} key={item}>{copy[item]}</option>)}
          </select>
        </label>
      </section>

      {error ? <p className="shop-admin-form-error" role="alert">{error}</p> : null}
      <div className="shop-admin-form-actions">
        <button type="button" className="shop-admin-secondary-button" onClick={onClose} disabled={saving}>{copy.close}</button>
        <button type="button" className="shop-admin-primary-button" onClick={handleSave} disabled={saving}>
          <CheckCircle2 size={16} aria-hidden="true" /><span>{saving ? copy.loading : copy.updateOrder}</span>
        </button>
      </div>
    </div>
  );
}
