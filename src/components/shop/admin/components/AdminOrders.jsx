import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, ArrowUpRight, Search, ShoppingBag } from 'lucide-react';
import {
  formatAdminDate, formatAdminMoney, getOrderStatus, orderSearchText, ORDER_STATUSES,
} from '../shopAdminUtils';

export default function AdminOrders({ orders, lang, copy, onSelect }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const Arrow = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return orders.filter((order) => (
      (filter === 'all' || getOrderStatus(order) === filter) &&
      (!query || orderSearchText(order).includes(query))
    ));
  }, [orders, filter, search]);

  return (
    <section className="shop-admin-section">
      <div className="shop-admin-section-heading">
        <div><p className="shop-admin-kicker">{copy.orders}</p><h2>{copy.orders}</h2><p>{orders.length} {copy.totalOrders.toLocaleLowerCase()}</p></div>
      </div>

      <div className="shop-admin-toolbar shop-admin-orders-toolbar">
        <label className="shop-admin-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchOrders} aria-label={copy.searchOrders} />
        </label>
        <div className="shop-admin-filters shop-admin-order-filters" role="group" aria-label={copy.filter}>
          <button type="button" className={'shop-admin-filter' + (filter === 'all' ? ' is-active' : '')}
            onClick={() => setFilter('all')} aria-pressed={filter === 'all'}>{copy.all}</button>
          {ORDER_STATUSES.map((status) => (
            <button type="button" key={status} className={'shop-admin-filter' + (filter === status ? ' is-active' : '')}
              onClick={() => setFilter(status)} aria-pressed={filter === status}>{copy[status]}</button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="shop-admin-table-wrap">
          <div className="shop-admin-table shop-admin-orders-table">
            <div className="shop-admin-table-head">
              <span>{copy.orderNumber}</span><span>{copy.customer}</span><span>{copy.date}</span><span>{copy.subtotal}</span><span>{copy.status}</span><span />
            </div>
            {filtered.map((order) => {
              const status = getOrderStatus(order);
              return (
                <button type="button" className="shop-admin-table-row shop-admin-order-row" key={order.id}
                  onClick={() => onSelect(order)}>
                  <span className="shop-admin-order-id">{order.orderNumber || order.id.slice(0, 9).toUpperCase()}</span>
                  <span className="shop-admin-order-customer"><strong>{order.customer?.fullName || '—'}</strong><small>{order.customer?.phone || '—'}</small></span>
                  <span className="shop-admin-order-date">{formatAdminDate(order.createdAt, lang)}</span>
                  <strong className="shop-admin-table-price">{formatAdminMoney(order.subtotalDzd, lang)}</strong>
                  <span className={'shop-admin-status shop-admin-status--' + status}>{copy[status]}</span>
                  <span className="shop-admin-order-open"><Arrow size={16} aria-hidden="true" /></span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="shop-admin-empty">
          <ShoppingBag size={30} strokeWidth={1.4} aria-hidden="true" />
          <strong>{search || filter !== 'all' ? copy.searchEmpty : copy.noOrders}</strong>
          <span>{search || filter !== 'all' ? '' : copy.noOrdersHint}</span>
        </div>
      )}
    </section>
  );
}
