import React, { useEffect, useRef, useState } from 'react';
import { Search, X, ChevronRight, FlaskConical, Camera, FileText, Scan } from 'lucide-react';
import './SearchBar.css';

export default function SearchHomepageSearchBar({
  isAr,
  popularProducts,
  searchQuery,
  setSearchQuery,
  isDropdownOpen,
  setIsDropdownOpen,
  filteredProducts,
  onSelectProduct,
  onPrimaryAction,
  onAction,
  activeProduct,
  analyzing
}) {
  const searchInputRef = useRef(null);
  const searchBoxRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleOutsideClick = (event) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isDropdownOpen, setIsDropdownOpen]);

  const handleSuggestionKeyDown = (event, product) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectProduct(product);
    }
  };

  const handlePrimaryAction = () => {
    if (filteredProducts?.length > 0) {
      onSelectProduct(filteredProducts[0]);
      return;
    }

    onPrimaryAction();
  };

  const isCompactMode = Boolean(analyzing);
  const loadingProductName = activeProduct?.name || (isAr ? 'المنتج' : 'Product');

  return (
    <div className="search-home-hero-stack">
      <div
        ref={searchBoxRef}
        className={`search-home-searchbar-shell ${isCompactMode ? 'is-loading' : ''}`}
      >
        <div
          className={`search-home-searchbar ${isCompactMode ? 'is-compact' : ''} ${isFocused && !isCompactMode ? 'is-focused' : ''}`}
          style={{ cursor: isCompactMode ? 'default' : 'text' }}
          onClick={(event) => {
            if (isCompactMode) return;
            if (!event.target.closest('button')) {
              searchInputRef.current?.focus();
            }
          }}
        >
          {isCompactMode ? (
            <div className="searchbar-loading-wrapper">
              <FlaskConical size={20} className="pulsing-icon" aria-hidden="true" />
              
              <div className="searchbar-loading-text" dir={isAr ? 'rtl' : 'ltr'}>
                <span className="loading-status">{isAr ? 'جارٍ الفحص' : 'Scanning'}</span>
                <span className="loading-divider">-</span>
                <strong className="loading-product-name">{loadingProductName}</strong>
              </div>

              <div className="elegant-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : (
            <>
              <Search size={22} className="search-icon-muted" aria-hidden="true" />
              <input
                id="wathiq-main-search"
                ref={searchInputRef}
                type="text"
                className="search-main-input"
                placeholder={isAr ? 'ابحثي عن أي منتج...' : 'Search any skincare or haircare product...'}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onFocus={() => {
                  setIsFocused(true);
                  setIsDropdownOpen(true);
                }}
                onBlur={() => setIsFocused(false)}
                role="combobox"
                aria-expanded={isDropdownOpen}
                aria-controls="wathiq-suggestions"
                aria-autocomplete="list"
                autoComplete="off"
                dir={isAr ? 'rtl' : 'ltr'}
              />

              {searchQuery.length > 0 && (
                <button
                  type="button"
                  className="sleek-clear-btn"
                  aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                  onClick={(event) => {
                    event.stopPropagation();
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                >
                  <X size={18} />
                </button>
              )}

              <button type="button" className="sleek-attached-btn" onClick={handlePrimaryAction}>
                {isAr ? 'فحص' : 'Scan'}
              </button>
            </>
          )}
        </div>

        {!isCompactMode && isDropdownOpen && (
          <div 
            id="wathiq-suggestions" 
            role="listbox" 
            className="sleek-autocomplete dropdown-pop"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {searchQuery.trim() === '' ? (
              <div className="trending-searches-state">
                <span className="sugg-category-header" style={{ padding: '16px 20px 8px', display: 'block', fontWeight: 'bold' }}>
                  🔥 {isAr ? 'عمليات البحث الشائعة' : 'Trending Searches'}
                </span>
                {popularProducts.slice(0, 3).map((product) => (
                  <div
                    key={`trend-${product.id}`}
                    className="sleek-suggestion"
                    onClick={() => onSelectProduct(product)}
                    onKeyDown={(event) => handleSuggestionKeyDown(event, product)}
                    role="option"
                    aria-selected="false"
                    tabIndex={0}
                  >
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="sugg-thumb" loading="lazy" />
                    ) : (
                      <div className="sugg-thumb placeholder">
                        <FlaskConical size={20} aria-hidden="true" />
                      </div>
                    )}
                    <div className="sugg-info">
                      <span className="sugg-brand">{product.brand}</span>
                      <span className="sugg-title">{product.name}</span>
                      <span className="sugg-category">{product.category?.label || 'منتج عناية'}</span>
                    </div>
                    <ChevronRight size={18} className="sugg-arrow" aria-hidden="true" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                {filteredProducts.map((product) => (
                  <div
                    key={product.id || product.name}
                    className="sleek-suggestion"
                    onClick={() => onSelectProduct(product)}
                    onKeyDown={(event) => handleSuggestionKeyDown(event, product)}
                    role="option"
                    aria-selected="false"
                    tabIndex={0}
                  >
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="sugg-thumb" loading="lazy" />
                    ) : (
                      <div className="sugg-thumb placeholder">
                        <FlaskConical size={20} aria-hidden="true" />
                      </div>
                    )}
                    <div className="sugg-info">
                      <span className="sugg-brand">{product.brand}</span>
                      <span className="sugg-title">{product.name}</span>
                      <span className="sugg-category">{product.category?.label || 'منتج عناية'}</span>
                    </div>
                    <ChevronRight size={18} className="sugg-arrow" aria-hidden="true" />
                  </div>
                ))}
              </>
            ) : (
              <div className="no-results-state animate-fade-in" style={{ padding: '30px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'rgba(16, 185, 129, 0.08)', padding: '16px', borderRadius: '50%' }}>
                  <Search size={24} color="#34d399" />
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '0.95rem', margin: 0, maxWidth: '280px', lineHeight: 1.5 }}>
                  {isAr ? 'لم نجد هذا المنتج في قاعدة البيانات. جربي تصوير المكونات للتحليل!' : 'Product not found. Try scanning the box or INCI list for instant analysis!'}
                </p>
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    setIsDropdownOpen(false);
                    onAction('scan');
                  }}
                  className="btn-glass mt-2 sleek-action-btn"
                  style={{ color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                >
                  <Camera size={16} />
                  <span>{isAr ? 'تصوير المكونات' : 'Scan Box'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="sleek-actions-grid animate-fade-in-up delay-300">
        <button className="sleek-action-btn" onClick={() => onAction('scan_inci')}>
          <Scan size={18} aria-hidden="true" />
          <span>{isAr ? 'تصوير المكونات' : 'Scan Ingredients'}</span>
        </button>

        <button className="sleek-action-btn" onClick={() => onAction('paste')}>
          <FileText size={18} aria-hidden="true" />
          <span>{isAr ? 'لصق المكونات' : 'Paste Text'}</span>
        </button>
      </div>
    </div>
  );
}