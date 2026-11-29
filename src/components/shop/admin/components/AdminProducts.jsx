import React, { useMemo, useState } from 'react';
import {
  Eye, EyeOff, ImageOff, Package, Pencil, Plus, Search, Trash2,
} from 'lucide-react';
import { formatAdminMoney, productName } from '../shopAdminUtils';

const productUnavailable = (product) => product.inStock === false ||
  (typeof product.stock === 'number' && product.stock <= 0);

export default function AdminProducts({ products, lang, copy, onCreate, onEdit, onToggle, onDelete }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const name = productName(product, lang);
      const searchable = [name, product.brand, product.sku, product.category].filter(Boolean).join(' ').toLocaleLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesFilter = filter === 'all' ||
        (filter === 'active' && product.isActive === true) ||
        (filter === 'hidden' && product.isActive !== true) ||
        (filter === 'out' && productUnavailable(product));
      return matchesSearch && matchesFilter;
    });
  }, [products, lang, search, filter]);

  const filters = [
    ['all', copy.all], ['active', copy.active], ['hidden', copy.hidden], ['out', copy.outOfStock],
  ];

  return (
    <section className="shop-admin-section">
      <div className="shop-admin-section-heading">
        <div><p className="shop-admin-kicker">{copy.catalog || copy.products}</p><h2>{copy.products}</h2><p>{products.length} {copy.products.toLocaleLowerCase()}</p></div>
        <button type="button" className="shop-admin-primary-button" onClick={onCreate}>
          <Plus size={17} aria-hidden="true" /><span>{copy.newProduct}</span>
        </button>
      </div>

      <div className="shop-admin-toolbar">
        <label className="shop-admin-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchProducts} aria-label={copy.searchProducts} />
        </label>
        <div className="shop-admin-filters" role="group" aria-label={copy.filter}>
          {filters.map(([id, label]) => (
            <button type="button" key={id} className={'shop-admin-filter' + (filter === id ? ' is-active' : '')}
              onClick={() => setFilter(id)} aria-pressed={filter === id}>{label}</button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="shop-admin-table-wrap">
          <div className="shop-admin-table shop-admin-products-table">
            <div className="shop-admin-table-head">
              <span>{copy.product}</span><span>{copy.price}</span><span>{copy.stock}</span><span>{copy.status}</span><span>{copy.actions}</span>
            </div>
            {filtered.map((product) => {
              const unavailable = productUnavailable(product);
              return (
                <article className="shop-admin-table-row shop-admin-product-row" key={product.id}>
                  <div className="shop-admin-product-identity">
                    <span className="shop-admin-product-thumb">
                      {product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : <ImageOff size={19} aria-hidden="true" />}
                    </span>
                    <span className="shop-admin-product-name">
                      <strong>{productName(product, lang)}</strong>
                      <small>{[product.brand, product.sku].filter(Boolean).join(' · ') || product.category || '—'}</small>
                    </span>
                  </div>
                  <strong className="shop-admin-table-price">{formatAdminMoney(product.price, lang)}</strong>
                  <span className="shop-admin-stock-value">
                    {product.stock === null || product.stock === undefined ? copy.notTracked : product.stock}
                    {product.stock === null || product.stock === undefined ? '' : ' ' + copy.stock.toLocaleLowerCase()}
                  </span>
                  <span className="shop-admin-status-cell">
                    <span className={'shop-admin-product-state' + (product.isActive === true ? ' is-live' : ' is-hidden')}>
                      {product.isActive === true ? copy.active : copy.hidden}
                    </span>
                    {unavailable ? <small className="shop-admin-out-label">{copy.outOfStock}</small> : null}
                  </span>
                  <div className="shop-admin-row-actions">
                    <button type="button" onClick={() => onEdit(product)} aria-label={copy.edit + ' ' + productName(product, lang)} title={copy.edit}>
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => onToggle(product, product.isActive !== true)}
                      aria-label={(product.isActive === true ? copy.hide : copy.publish) + ' ' + productName(product, lang)}
                      title={product.isActive === true ? copy.hide : copy.publish}>
                      {product.isActive === true ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button type="button" className="is-danger" onClick={() => onDelete(product)}
                      aria-label={copy.delete + ' ' + productName(product, lang)} title={copy.delete}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="shop-admin-empty">
          <Package size={30} strokeWidth={1.4} aria-hidden="true" />
          <strong>{search || filter !== 'all' ? copy.searchEmpty : copy.noProducts}</strong>
          <span>{search || filter !== 'all' ? '' : copy.noProductsHint}</span>
          {!search && filter === 'all' ? <button type="button" className="shop-admin-text-action" onClick={onCreate}>{copy.newProduct}</button> : null}
        </div>
      )}
    </section>
  );
}
