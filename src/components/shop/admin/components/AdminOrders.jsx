import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, ArrowUpRight, Search, ShoppingBag, X } from 'lucide-react';
import {
  formatAdminDate, formatAdminMoney, getOrderStatus, orderSearchText, ORDER_STATUSES, timestampToDate,
} from '../shopAdminUtils';

export default function AdminOrders({ orders, lang, copy, onSelect }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const Arrow = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  const counts = useMemo(() => ({
    all: orders.length,
    ...Object.fromEntries(ORDER_STATUSES.map((status) => [
      status, orders.filter((order) => getOrderStatus(order) === status).length,
    ])),
  }), [orders]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return orders.filter((order) => (
      (filter === 'all' || getOrderStatus(order) === filter) &&
      (!query || orderSearchText(order).includes(query))
    )).sort((a, b) => {
      if (sort === 'oldest') return (timestampToDate(a.createdAt)?.getTime() || 0) - (timestampToDate(b.createdAt)?.getTime() || 0);
      if (sort === 'priceLow') return Number(a.subtotalDzd || 0) - Number(b.subtotalDzd || 0);
      if (sort === 'priceHigh') return Number(b.subtotalDzd || 0) - Number(a.subtotalDzd || 0);
      return (timestampToDate(b.createdAt)?.getTime() || 0) - (timestampToDate(a.createdAt)?.getTime() || 0);
    });
  }, [orders, filter, search, sort]);

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
    setSort('newest');
  };

  return (
    <section className="shop-admin-section">
      <div className="shop-admin-section-heading">
        <div><p className="shop-admin-kicker">{copy.orders}</p><h2>{copy.orders}</h2>
          <p>{filtered.length} {copy.searchResults} · {orders.length} {copy.orders.toLocaleLowerCase()}</p>
        </div>
      </div>

      <div className="shop-admin-toolbar shop-admin-orders-toolbar">
        <label className="shop-admin-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchOrders} aria-label={copy.searchOrders} />
          {search ? <button type="button" className="shop-admin-search-clear" onClick={() => setSearch('')} aria-label={copy.clear}>
            <X size={15} aria-hidden="true" />
          </button> : null}
        </label>
        <div className="shop-admin-toolbar-controls">
          <label className="shop-admin-sort">
            <span>{copy.sortBy}</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label={copy.sortBy}>
              <option value="newest">{copy.newest}</option>
              <option value="oldest">{copy.oldest}</option>
              <option value="priceLow">{copy.priceLow}</option>
              <option value="priceHigh">{copy.priceHigh}</option>
            </select>
          </label>
          {(search || filter !== 'all' || sort !== 'newest') ? (
            <button type="button" className="shop-admin-clear-filters" onClick={clearFilters}>{copy.resetFilters}</button>
          ) : null}
        </div>
      </div>

      <div className="shop-admin-list-tools">
        <div className="shop-admin-filters shop-admin-order-filters" role="group" aria-label={copy.filter}>
          <button type="button" className={'shop-admin-filter' + (filter === 'all' ? ' is-active' : '')}
            onClick={() => setFilter('all')} aria-pressed={filter === 'all'}>
            <span>{copy.all}</span><small>{counts.all}</small>
          </button>
          {ORDER_STATUSES.map((status) => (
            <button type="button" key={status} className={'shop-admin-filter' + (filter === status ? ' is-active' : '')}
              onClick={() => setFilter(status)} aria-pressed={filter === status}>
              <span>{copy[status]}</span><small>{counts[status]}</small>
            </button>
          ))}
        </div>
        <span className="shop-admin-list-count">{copy.showing} <strong>{filtered.length}</strong> {copy.of} {orders.length}</span>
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
                <button type="button" className={'shop-admin-table-row shop-admin-order-row' + (status === 'awaiting_confirmation' ? ' is-priority' : '')}
                  key={order.id} onClick={() => onSelect(order)}>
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
          {search || filter !== 'all' ? (
            <button type="button" className="shop-admin-text-action" onClick={clearFilters}>{copy.resetFilters}</button>
          ) : null}
        </div>
      )}
    </section>
  );
}
