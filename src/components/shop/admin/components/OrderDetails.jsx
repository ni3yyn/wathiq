import React, { useState } from 'react';
import { MapPin, Package, Phone, Truck } from 'lucide-react';
import {
  formatAdminDate, formatAdminMoney, getOrderStatus, ORDER_STATUSES,
} from '../shopAdminUtils';
import ShopDropdown from '../../components/ShopDropdown';

export default function OrderDetails({ order, lang, copy, onSave, formId, onSavingChange }) {
  const [status, setStatus] = useState(getOrderStatus(order));
  const initialTotalDzd = order.totalDzd !== null && order.totalDzd !== undefined
    ? Number(order.totalDzd)
    : (Number(order.subtotalDzd) || 0) + (Number(order.deliveryFeeDzd) || 0);
  const [totalDzd, setTotalDzd] = useState(String(initialTotalDzd));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const customer = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];
  const totalUnits = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  const handleSave = async (event) => {
    event.preventDefault();
    if (totalDzd.trim() === '' || !Number.isFinite(Number(totalDzd)) || Number(totalDzd) < 0) {
      setError(copy.priceRequired);
      return;
    }
    setSaving(true);
    onSavingChange?.(true);
    setError('');
    try {
      await onSave({
        orderId: order.id,
        status,
        totalDzd: Number(totalDzd),
      });
    } catch (saveError) {
      setError(copy.orderSaveError);
    } finally {
      setSaving(false);
      onSavingChange?.(false);
    }
  };

  const amount = Number(order.subtotalDzd) || 0;
  const fee = order.deliveryFeeDzd === null || order.deliveryFeeDzd === undefined
    ? null : Number(order.deliveryFeeDzd);
  const deliveryMethod = customer.deliveryMethod === 'office'
    ? copy.office
    : customer.deliveryMethod === 'home' ? copy.home : '—';

  return (
    <form id={formId} className="shop-admin-order-details" onSubmit={handleSave}>
      <section className="shop-admin-order-detail-summary" aria-label={copy.orderDetails}>
        <div className="shop-admin-order-summary-cell">
          <span>{copy.orderNumber}</span>
          <strong dir="ltr">{order.orderNumber || order.id}</strong>
        </div>
        <div className="shop-admin-order-summary-cell">
          <span>{copy.date}</span>
          <strong>{formatAdminDate(order.createdAt, lang)}</strong>
        </div>
        <label className="shop-admin-order-status-field">
          <span>{copy.status}</span>
          <ShopDropdown
            value={status}
            onChange={setStatus}
            ariaLabel={copy.status}
            className="shop-dropdown--field"
            options={ORDER_STATUSES.map((item) => ({
              value: item,
              label: copy[item],
              tone: item,
              badge: item === 'awaiting_confirmation'
                ? (lang === 'ar' ? 'جديد' : lang === 'fr' ? 'Nouveau' : 'New')
                : null,
            }))}
          />
        </label>
      </section>

      <section className="shop-admin-detail-section">
        <h3><Phone size={18} aria-hidden="true" />{copy.customerDetails}</h3>
        <div className="shop-admin-customer-card">
          <div className="shop-admin-customer-identity">
            <div>
              <small>{copy.customer}</small>
              <strong>{customer.fullName || '—'}</strong>
            </div>
            <div className="shop-admin-customer-phone">
              <small>{copy.phone}</small>
              {customer.phone
                ? <a href={'tel:' + customer.phone} dir="ltr">{customer.phone}</a>
                : <strong>—</strong>}
            </div>
          </div>

          <div className="shop-admin-customer-data">
            <div>
              <small>{copy.wilaya}</small>
              <strong>{customer.wilaya || '—'}</strong>
            </div>
            <div>
              <small>{copy.commune}</small>
              <strong>{customer.commune || '—'}</strong>
            </div>
            <div>
              <small>{copy.deliveryMethod}</small>
              <strong className="shop-admin-customer-delivery"><Truck size={16} aria-hidden="true" />{deliveryMethod}</strong>
            </div>
          </div>

          {customer.address ? (
            <div className="shop-admin-customer-address">
              <small>{copy.address}</small>
              <p><MapPin size={16} aria-hidden="true" />{customer.address}</p>
            </div>
          ) : null}
          {customer.notes ? (
            <div className="shop-admin-customer-note">
              <small>{copy.notes}</small>
              <p>{customer.notes}</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="shop-admin-detail-section">
        <div className="shop-admin-order-section-heading">
          <h3><Package size={18} aria-hidden="true" />{copy.items}</h3>
          <span>{copy.totalItems} <strong>{totalUnits}</strong></span>
        </div>
        <div className="shop-admin-order-lines">
          {items.map((item, index) => (
            <div className="shop-admin-order-line" key={item.productId || item.id || index}>
              <span className="shop-admin-order-line-image">
                {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : <Package size={20} />}
              </span>
              <span className="shop-admin-order-line-copy">
                <strong>{item.name || '—'}</strong>
                <small>{item.quantity || 1} × {formatAdminMoney(item.unitPrice, lang)}</small>
              </span>
              <strong className="shop-admin-order-line-total">
                {formatAdminMoney(item.lineTotal ?? (Number(item.unitPrice) * Number(item.quantity || 1)), lang)}
              </strong>
            </div>
          ))}
          {!items.length ? <p className="shop-admin-muted">{copy.noProducts}</p> : null}
        </div>
      </section>

      <section className="shop-admin-detail-section shop-admin-order-financials">
        <div className="shop-admin-order-money-row">
          <span>{copy.subtotal}</span>
          <strong>{formatAdminMoney(amount, lang)}</strong>
        </div>
        {fee !== null ? (
          <div className="shop-admin-order-money-row">
            <span>{copy.deliveryFee}</span>
            <strong>{formatAdminMoney(fee, lang)}</strong>
          </div>
        ) : <small>{copy.delivery} · {copy.notTracked}</small>}
        <label className="shop-admin-order-money-row shop-admin-order-total-field is-total">
          <span>{copy.orderTotal}</span>
          <input
            type="number"
            min="0"
            step="1"
            value={totalDzd}
            onChange={(event) => setTotalDzd(event.target.value)}
            inputMode="numeric"
            aria-label={copy.orderTotal}
          />
        </label>
      </section>

      {error ? <p className="shop-admin-form-error" role="alert">{error}</p> : null}
    </form>
  );
}
