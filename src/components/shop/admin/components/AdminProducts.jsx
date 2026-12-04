import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare, Eye, EyeOff, ImageOff, ImagePlus, Package, Pencil, Plus, Search, Trash2, X,
} from 'lucide-react';
import { formatAdminMoney, productName, timestampToDate } from '../shopAdminUtils';
import ShopPrimaryButton from '../../components/ShopPrimaryButton';
import ShopDropdown from '../../components/ShopDropdown';

const productUnavailable = (product) => product.inStock === false ||
  (typeof product.stock === 'number' && product.stock <= 0);

export default function AdminProducts({
  products, lang, copy, onCreate, onEdit, onToggle, onDelete, onBulkToggle,
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [workingIds, setWorkingIds] = useState(() => new Set());
  const [bulkSaving, setBulkSaving] = useState(false);

  const counts = useMemo(() => ({
    all: products.length,
    active: products.filter((product) => product.isActive === true).length,
    hidden: products.filter((product) => product.isActive !== true).length,
    out: products.filter(productUnavailable).length,
  }), [products]);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const result = products.filter((product) => {
      const name = productName(product, lang);
      const searchable = [name, product.brand, product.sku, product.category].filter(Boolean).join(' ').toLocaleLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesFilter = filter === 'all' ||
        (filter === 'active' && product.isActive === true) ||
        (filter === 'hidden' && product.isActive !== true) ||
        (filter === 'out' && productUnavailable(product));
      return matchesSearch && matchesFilter;
    });

    return result.sort((a, b) => {
      if (sort === 'nameAZ') return productName(a, lang).localeCompare(productName(b, lang), lang);
      if (sort === 'nameZA') return productName(b, lang).localeCompare(productName(a, lang), lang);
      if (sort === 'priceLow') return Number(a.price || 0) - Number(b.price || 0);
      if (sort === 'priceHigh') return Number(b.price || 0) - Number(a.price || 0);
      const aTime = timestampToDate(a.updatedAt || a.createdAt)?.getTime() || 0;
      const bTime = timestampToDate(b.updatedAt || b.createdAt)?.getTime() || 0;
      return sort === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }, [products, lang, search, filter, sort]);

  const allVisibleSelected = filtered.length > 0 && filtered.every((product) => selectedIds.has(product.id));
  const selectedCount = selectedIds.size;

  const setVisibleSelection = (checked) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      filtered.forEach((product) => {
        if (checked) next.add(product.id);
        else next.delete(product.id);
      });
      return next;
    });
  };

  const toggleRow = (id, checked) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleToggle = async (product, nextActive) => {
    setWorkingIds((current) => new Set(current).add(product.id));
    try {
      await onToggle(product, nextActive);
    } finally {
      setWorkingIds((current) => {
        const next = new Set(current);
        next.delete(product.id);
        return next;
      });
    }
  };

  const handleBulkToggle = async (nextActive) => {
    const ids = [...selectedIds];
    if (!ids.length) return;
    setBulkSaving(true);
    setWorkingIds((current) => new Set([...current, ...ids]));
    try {
      const succeeded = await onBulkToggle(ids, nextActive);
      if (succeeded !== false) setSelectedIds(new Set());
    } finally {
      setBulkSaving(false);
      setWorkingIds((current) => {
        const next = new Set(current);
        ids.forEach((id) => next.delete(id));
        return next;
      });
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
    setSort('recent');
  };

  return (
    <section className="shop-admin-section">
      <div className="shop-admin-section-heading shop-admin-products-heading">
        <p className="shop-admin-results-summary">
          <strong>{filtered.length}</strong> {copy.searchResults} · {products.length} {copy.products.toLocaleLowerCase()}
        </p>
        <div className="shop-admin-products-heading-actions">
          <Link to="/admin/shop/images" className="shop-admin-image-queue-link">
            <ImagePlus size={16} aria-hidden="true" />
            <span>{lang === 'ar' ? 'إضافة الصور بسرعة' : lang === 'fr' ? 'Ajout rapide des images' : 'Quick image upload'}</span>
          </Link>
          <ShopPrimaryButton type="button" onClick={onCreate}>
            <Plus size={17} aria-hidden="true" /><span>{copy.newProduct}</span>
          </ShopPrimaryButton>
        </div>
      </div>

      <div className="shop-admin-toolbar">
        <label className="shop-admin-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder={copy.searchProducts} aria-label={copy.searchProducts} />
          {search ? <button type="button" className="shop-admin-search-clear" onClick={() => setSearch('')} aria-label={copy.clear}>
            <X size={15} aria-hidden="true" />
          </button> : null}
        </label>
        <div className="shop-admin-toolbar-controls">
          <label className="shop-admin-sort shop-admin-filter-select">
            <span>{copy.filter}</span>
            <ShopDropdown
              value={filter}
              onChange={setFilter}
              ariaLabel={copy.filter}
              className="shop-dropdown--compact"
              options={[
                { value: 'all', label: copy.all, badge: counts.all },
                { value: 'active', label: copy.active, tone: 'active', badge: counts.active },
                { value: 'hidden', label: copy.hidden, tone: 'hidden', badge: counts.hidden },
                { value: 'out', label: copy.outOfStock, tone: 'out', badge: counts.out },
              ]}
            />
          </label>
          <label className="shop-admin-sort">
            <span>{copy.sortBy}</span>
            <ShopDropdown
              value={sort}
              onChange={setSort}
              ariaLabel={copy.sortBy}
              className="shop-dropdown--compact shop-admin-sort-dropdown"
              options={[
                { value: 'recent', label: copy.newest },
                { value: 'oldest', label: copy.oldest },
                { value: 'priceLow', label: copy.priceLow },
                { value: 'priceHigh', label: copy.priceHigh },
                { value: 'nameAZ', label: copy.nameAZ },
                { value: 'nameZA', label: copy.nameZA },
              ]}
            />
          </label>
          {(search || filter !== 'all' || sort !== 'recent') ? (
            <button type="button" className="shop-admin-clear-filters" onClick={clearFilters}>{copy.resetFilters}</button>
          ) : null}
        </div>
      </div>

      <div className="shop-admin-list-tools">
        <span className="shop-admin-list-count">{copy.showing} <strong>{filtered.length}</strong> {copy.of} {products.length}</span>
      </div>

      {selectedCount > 0 ? (
        <div className="shop-admin-bulk-bar" role="region" aria-label={copy.selectedCount}>
          <span><CheckSquare size={16} aria-hidden="true" /><strong>{selectedCount}</strong> {copy.selectedCount}</span>
          <div>
            <button type="button" onClick={() => handleBulkToggle(true)} disabled={bulkSaving}>
              <Eye size={15} aria-hidden="true" />{copy.publishSelected}
            </button>
            <button type="button" onClick={() => handleBulkToggle(false)} disabled={bulkSaving}>
              <EyeOff size={15} aria-hidden="true" />{copy.hideSelected}
            </button>
            <button type="button" className="shop-admin-bulk-clear" onClick={() => setSelectedIds(new Set())}
              disabled={bulkSaving}>{copy.clearSelection}</button>
          </div>
        </div>
      ) : null}

      {filtered.length ? (
        <div className="shop-admin-table-wrap">
          <div className="shop-admin-table shop-admin-products-table">
            <div className="shop-admin-table-head">
              <span className="shop-admin-select-cell">
                <input type="checkbox" checked={allVisibleSelected} onChange={(event) => setVisibleSelection(event.target.checked)}
                  aria-label={copy.selectedCount} />
              </span>
              <span>{copy.product}</span><span>{copy.price}</span><span>{copy.stock}</span><span>{copy.status}</span><span>{copy.actions}</span>
            </div>
            {filtered.map((product) => {
              const unavailable = productUnavailable(product);
              const selected = selectedIds.has(product.id);
              const busy = workingIds.has(product.id) || bulkSaving;
              return (
                <article className={'shop-admin-table-row shop-admin-product-row' + (selected ? ' is-selected' : '')}
                  key={product.id}>
                  <span className="shop-admin-select-cell">
                    <input type="checkbox" checked={selected} onChange={(event) => toggleRow(product.id, event.target.checked)}
                      aria-label={copy.productName + ': ' + productName(product, lang)} />
                  </span>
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
                    <button type="button" onClick={() => onEdit(product)} disabled={busy}
                      aria-label={copy.edit + ' ' + productName(product, lang)} title={copy.edit}>
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => handleToggle(product, product.isActive !== true)} disabled={busy}
                      aria-label={(product.isActive === true ? copy.hide : copy.publish) + ' ' + productName(product, lang)}
                      title={product.isActive === true ? copy.hide : copy.publish}>
                      {product.isActive === true ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button type="button" className="is-danger" onClick={() => onDelete(product)} disabled={busy}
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
          {search || filter !== 'all' ? (
            <button type="button" className="shop-admin-text-action" onClick={clearFilters}>{copy.resetFilters}</button>
          ) : (
            <ShopPrimaryButton type="button" onClick={onCreate}>
            <Plus size={17} aria-hidden="true" /><span>{copy.createFirstProduct}</span>
          </ShopPrimaryButton>
          )}
        </div>
      )}
    </section>
  );
}
