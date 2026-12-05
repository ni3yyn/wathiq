import { formatShopPrice } from '../shopUtils';

const toggleFilters = [
  { key: 'featured', label: 'featuredOnly', description: 'featuredDescription' },
  { key: 'discounted', label: 'discountedOnly', description: 'discountedDescription' },
  { key: 'inStock', label: 'inStockOnly', description: 'inStockDescription' },
];

export default function ShopFilterControls({
  categories,
  products,
  activeCategory,
  onCategoryChange,
  filters,
  onFiltersChange,
  priceBounds,
  minPrice,
  maxPrice,
  priceStep,
  copy,
  lang,
}) {
  const categoryCounts = products.reduce((counts, product) => {
    counts[product.categoryId] = (counts[product.categoryId] || 0) + 1;
    return counts;
  }, {});
  const rangeSpan = Math.max(1, priceBounds.max - priceBounds.min);
  const rangeStart = ((minPrice - priceBounds.min) / rangeSpan) * 100;
  const rangeEnd = ((maxPrice - priceBounds.min) / rangeSpan) * 100;
  const rangeStyle = {
    '--shop-price-start': rangeStart + '%',
    '--shop-price-end': rangeEnd + '%',
  };
  const canAdjustPrice = priceBounds.max > priceBounds.min;
  const hasPricedProducts = products.some((product) => Number(product.price) > 0);
  const numberStep = Math.max(1, priceStep || 1);
  const changeFilter = (key, value) => {
    onFiltersChange((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="shop-filter-controls">
      <section className="shop-filter-section">
        <h3 className="shop-filter-section-title">{copy.categories}</h3>
        <div className="shop-filter-category-list" role="group" aria-label={copy.categories}>
          {categories.map((category) => {
            const count = category.id === 'all'
              ? products.length
              : categoryCounts[category.id] || 0;
            const selected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                className={'shop-filter-category' + (selected ? ' is-active' : '')}
                aria-pressed={selected}
                onClick={() => onCategoryChange(category.id)}
              >
                <span>{category.label}</span>
                <small>{count.toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-DZ' : 'en-DZ')}</small>
              </button>
            );
          })}
        </div>
      </section>

      {hasPricedProducts ? (
        <section className="shop-filter-section">
          <h3 className="shop-filter-section-title">{copy.priceRange}</h3>
          <div className="shop-price-range" dir="ltr" style={rangeStyle}>
            <span className="shop-price-range-track" aria-hidden="true" />
            <input
              className="shop-price-range-input shop-price-range-input--minimum"
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              step={numberStep}
              value={minPrice}
              disabled={!canAdjustPrice}
              aria-label={copy.minimumPrice}
              aria-valuetext={formatShopPrice(minPrice, lang)}
              onChange={(event) => changeFilter('minPrice', Math.min(Number(event.target.value), maxPrice - numberStep))}
            />
            <input
              className="shop-price-range-input shop-price-range-input--maximum"
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              step={numberStep}
              value={maxPrice}
              disabled={!canAdjustPrice}
              aria-label={copy.maximumPrice}
              aria-valuetext={formatShopPrice(maxPrice, lang)}
              onChange={(event) => changeFilter('maxPrice', Math.max(Number(event.target.value), minPrice + numberStep))}
            />
          </div>
          <div className="shop-price-range-values" dir="ltr">
            <div><small>{copy.minimumPrice}</small><strong>{formatShopPrice(minPrice, lang)}</strong></div>
            <div><small>{copy.maximumPrice}</small><strong>{formatShopPrice(maxPrice, lang)}</strong></div>
          </div>
        </section>
      ) : null}

      <section className="shop-filter-section">
        <h3 className="shop-filter-section-title">{copy.specialPicks}</h3>
        <div className="shop-filter-toggles">
          {toggleFilters.map((item) => {
            const active = Boolean(filters[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                className={'shop-filter-toggle' + (active ? ' is-active' : '')}
                aria-pressed={active}
                onClick={() => changeFilter(item.key, !active)}
              >
                <span className="shop-filter-toggle-copy">
                  <strong>{copy[item.label]}</strong>
                  <small>{copy[item.description]}</small>
                </span>
                <span className="shop-filter-switch" aria-hidden="true"><i /></span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
