import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';

const normalizeSearch = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase()
  .trim();

function LocationCombobox({ label, value, options, lang, placeholder, disabled = false, error, onSelect, emptyLabel }) {
  const rootRef = useRef(null);
  const listId = React.useId();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selected = options.find((option) => option.name === value);
  const selectedLabel = selected ? (lang === 'ar' ? selected.nameAr : selected.name) : '';

  useEffect(() => {
    if (!isOpen) setQuery(selectedLabel);
  }, [selectedLabel, isOpen]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const needle = normalizeSearch(query);
    if (!needle) return options.slice(0, 60);
    return options.filter((option) => (
      normalizeSearch(option.name).includes(needle)
      || normalizeSearch(option.nameAr).includes(needle)
    )).slice(0, 60);
  }, [options, query]);

  const choose = (option) => {
    onSelect(option.name);
    setQuery(lang === 'ar' ? option.nameAr : option.name);
    setIsOpen(false);
    setActiveIndex(0);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) => Math.min(current + 1, Math.max(filteredOptions.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && isOpen && filteredOptions[activeIndex]) {
      event.preventDefault();
      choose(filteredOptions[activeIndex]);
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setQuery(selectedLabel);
    }
  };

  return (
    <label className={'shop-form-field shop-location-field' + (error ? ' has-error' : '')}>
      <span>{label}</span>
      <div className="shop-location-control" ref={rootRef}>
        <MapPin size={16} className="shop-location-icon" aria-hidden="true" />
        <input
          className={'shop-form-input shop-location-input' + (error ? ' has-error' : '')}
          type="text"
          value={query}
          placeholder={placeholder}
          autoComplete="off"
          disabled={disabled}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen && !disabled}
          aria-controls={listId}
          aria-invalid={!!error}
          onFocus={() => !disabled && setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setIsOpen(true);
            onSelect('');
          }}
          onKeyDown={handleKeyDown}
        />
        <ChevronDown size={15} className="shop-location-chevron" aria-hidden="true" />
        {isOpen && !disabled && (
          <div className="shop-location-menu" id={listId} role="listbox" aria-label={label}>
            {filteredOptions.length ? filteredOptions.map((option, index) => (
              <button
                type="button"
                role="option"
                aria-selected={option.name === value}
                className={'shop-location-option' + (index === activeIndex ? ' is-active' : '')}
                key={option.id}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(option)}
              >
                <span>{lang === 'ar' ? option.nameAr : option.name}</span>
                <small>{lang === 'ar' ? option.name : option.nameAr}</small>
              </button>
            )) : <p className="shop-location-empty">{emptyLabel}</p>}
          </div>
        )}
      </div>
      {error ? <small className="shop-field-error">{error}</small> : null}
    </label>
  );
}

export default function AlgeriaLocationFields({ values, errors, onChange, lang, copy }) {
  const [dataset, setDataset] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    import('../data/algeriaLocations.json')
      .then((module) => { if (mounted) setDataset(module.default); })
      .catch(() => { if (mounted) setLoadFailed(true); });
    return () => { mounted = false; };
  }, []);

  const wilayas = dataset?.wilayas || [];
  const selectedWilaya = wilayas.find((wilaya) => wilaya.name === values.wilaya);
  const communes = useMemo(() => selectedWilaya?.communes || [], [selectedWilaya]);

  return (
    <div className="shop-form-grid shop-checkout-locations">
      <LocationCombobox
        label={copy.wilaya}
        value={values.wilaya}
        options={wilayas}
        lang={lang}
        placeholder={dataset ? copy.selectWilaya : copy.loadingLocations}
        disabled={!dataset}
        error={errors.wilaya}
        emptyLabel={copy.noLocationResults}
        onSelect={(value) => {
          if (value !== values.wilaya) {
            onChange('wilaya', value);
            onChange('commune', '');
          }
        }}
      />
      <LocationCombobox
        label={copy.commune}
        value={values.commune}
        options={communes}
        lang={lang}
        placeholder={!dataset ? copy.loadingLocations : selectedWilaya ? copy.selectCommune : copy.selectWilayaFirst}
        disabled={!dataset || !selectedWilaya}
        error={errors.commune}
        emptyLabel={copy.noLocationResults}
        onSelect={(value) => onChange('commune', value)}
      />
      {loadFailed ? <p className="shop-location-load-error" role="alert">{copy.locationsLoadError}</p> : null}
    </div>
  );
}
